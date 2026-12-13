-- dclol's blinker counter: profiles, blinker leaderboard, anti-spam and chat moderation.
-- Run once in Supabase > SQL Editor (after scores.sql). Safe to run again.
--
-- BEFORE RUNNING: the site owner is set to the FIRST account that ever logged in (that should be you).
-- Check with:  select id, created_at, raw_user_meta_data->>'full_name' from auth.users order by created_at limit 3;
-- If it's someone else, change the insert in section 1 to your id.

---------------------------------------------------------------------------
-- 1. Owner + moderators
---------------------------------------------------------------------------
create table if not exists public.site_owner (only_row boolean primary key default true check (only_row), user_id uuid not null references auth.users on delete cascade);
insert into public.site_owner (user_id) select id from auth.users order by created_at limit 1 on conflict do nothing;
alter table public.site_owner enable row level security;
drop policy if exists "anyone can see the owner" on public.site_owner;
create policy "anyone can see the owner" on public.site_owner for select using (true);

create table if not exists public.moderators (
  user_id uuid primary key references auth.users on delete cascade,
  added_by uuid default auth.uid() references auth.users on delete set null,
  added_at timestamptz not null default now()
);
alter table public.moderators enable row level security;

create or replace function public.is_owner() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from site_owner where user_id = auth.uid()) $$;
create or replace function public.is_mod() returns boolean language sql stable security definer set search_path = public as $$
  select is_owner() or exists (select 1 from moderators where user_id = auth.uid()) $$;

drop policy if exists "anyone can see mods" on public.moderators;
drop policy if exists "owner adds mods" on public.moderators;
drop policy if exists "owner removes mods" on public.moderators;
create policy "anyone can see mods" on public.moderators for select using (true);
create policy "owner adds mods" on public.moderators for insert to authenticated with check (public.is_owner());
create policy "owner removes mods" on public.moderators for delete to authenticated using (public.is_owner());

---------------------------------------------------------------------------
-- 2. Profiles: bio + "show my stats" (opt-in)
---------------------------------------------------------------------------
alter table public.profiles add column if not exists bio text not null default '';
alter table public.profiles add column if not exists show_stats boolean not null default false;
do $$ begin
  alter table public.profiles add constraint profiles_bio_len check (char_length(bio) <= 200);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.profiles add constraint profiles_name_len check (char_length(display_name) between 2 and 20);
exception when duplicate_object or check_violation then null; end $$;

---------------------------------------------------------------------------
-- 3. Rips (every cart rip while logged in) + anti-spam time check
---------------------------------------------------------------------------
create table if not exists public.rips (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  secs numeric not null,
  len numeric not null,           -- the player's blinker length setting
  blinker boolean not null default false,
  preset boolean not null default false,   -- true = standard 10 s setting
  created_at timestamptz not null default now()
);
create index if not exists rips_user_time on public.rips (user_id, created_at desc);
create index if not exists rips_board on public.rips (preset, created_at);
alter table public.rips enable row level security;
drop policy if exists "see your own rips" on public.rips;
drop policy if exists "log your own rips" on public.rips;
drop policy if exists "undo a recent rip" on public.rips;
create policy "see your own rips" on public.rips for select to authenticated using (user_id = auth.uid());
create policy "log your own rips" on public.rips for insert to authenticated with check (user_id = auth.uid());
create policy "undo a recent rip" on public.rips for delete to authenticated using (user_id = auth.uid() and created_at > now() - interval '5 minutes');

-- The server decides everything that matters. A rip of N seconds can only be logged if your last rip
-- ended at least N seconds ago (rips can't overlap), so spamming the +1 button gets refused.
create or replace function public.rip_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare last_at timestamptz; today int;
begin
  new.user_id := auth.uid();
  if new.user_id is null then raise exception 'log in first'; end if;
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));
  new.created_at := now();
  if new.secs is null or new.secs < 0.25 or new.secs > 60 then raise exception 'rip length must be 0.25–60 s'; end if;
  if new.len is null or new.len < 5 or new.len > 20 then raise exception 'blinker length must be 5–20 s'; end if;
  new.secs := round(new.secs, 1);
  new.blinker := new.secs >= new.len;
  new.preset := new.len = 10;
  select max(created_at) into last_at from rips where user_id = new.user_id;
  if last_at is not null and extract(epoch from now() - last_at) < new.secs - 1 then
    raise exception 'too fast: wait % s', ceil(new.secs - 1 - extract(epoch from now() - last_at));
  end if;
  select count(*) into today from rips where user_id = new.user_id and created_at > now() - interval '24 hours';
  if today >= 400 then raise exception 'daily limit reached (400 rips)'; end if;
  return new;
end $$;
drop trigger if exists rip_guard on public.rips;
create trigger rip_guard before insert on public.rips for each row execute function public.rip_guard();

---------------------------------------------------------------------------
-- 4. Leaderboard + public profiles (functions, so nobody can read raw rip times)
---------------------------------------------------------------------------
-- board: 'preset' or 'custom' · period: 'all' or 'week' · metric: 'blinkers' or 'longest'
create or replace function public.leaderboard(board text, period text default 'all', metric text default 'blinkers')
returns table (user_id uuid, name text, avatar text, blinkers bigint, longest numeric)
language sql stable security definer set search_path = public as $$
  select r.user_id, p.display_name, u.raw_user_meta_data->>'avatar_url',
         count(*) filter (where r.blinker), max(r.secs)
  from rips r join profiles p on p.id = r.user_id join auth.users u on u.id = r.user_id
  where p.show_stats and r.preset = (board = 'preset')
    and (period = 'all' or r.created_at > now() - interval '7 days')
  group by r.user_id, p.display_name, u.raw_user_meta_data->>'avatar_url'
  order by case when metric = 'longest' then max(r.secs) else count(*) filter (where r.blinker) end desc, max(r.secs) desc
  limit 25 $$;

create or replace function public.public_profile(uid uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'id', p.id, 'name', p.display_name, 'bio', p.bio, 'avatar', u.raw_user_meta_data->>'avatar_url',
    'joined', u.created_at, 'show_stats', p.show_stats,
    'mod', exists (select 1 from moderators m where m.user_id = p.id), 'owner', exists (select 1 from site_owner o where o.user_id = p.id),
    'stats', case when p.show_stats or p.id = auth.uid() then (
      select json_build_object(
        'preset_blinkers', count(*) filter (where blinker and preset), 'custom_blinkers', count(*) filter (where blinker and not preset),
        'hits', count(*) filter (where not blinker), 'longest', max(secs),
        'week_blinkers', count(*) filter (where blinker and created_at > now() - interval '7 days'))
      from rips where user_id = p.id) end)
  from profiles p join auth.users u on u.id = p.id where p.id = uid $$;

-- for the mod panel: find people by display name
create or replace function public.find_profiles(q text) returns table (id uuid, name text, avatar text)
language sql stable security definer set search_path = public as $$
  select p.id, p.display_name, u.raw_user_meta_data->>'avatar_url' from profiles p join auth.users u on u.id = p.id
  where public.is_mod() and p.display_name ilike '%' || q || '%' order by p.display_name limit 10 $$;

---------------------------------------------------------------------------
-- 5. Chat moderation: hide messages, bans + timeouts, word filter, reports
---------------------------------------------------------------------------
alter table public.messages add column if not exists hidden boolean not null default false;
alter table public.messages add column if not exists user_id uuid default auth.uid();

-- hidden messages disappear for everyone except mods
do $$ declare pol record; begin
  for pol in select policyname from pg_policies where schemaname = 'public' and tablename = 'messages' and cmd = 'SELECT' loop
    execute format('drop policy %I on public.messages', pol.policyname);
  end loop; end $$;
create policy "read visible messages" on public.messages for select using (not hidden or public.is_mod());
-- mods can change ONLY the hidden flag
revoke update on public.messages from anon, authenticated;
grant update (hidden) on public.messages to authenticated;
drop policy if exists "mods hide messages" on public.messages;
create policy "mods hide messages" on public.messages for update to authenticated using (public.is_mod()) with check (public.is_mod());

create table if not exists public.bans (
  user_id uuid primary key references auth.users on delete cascade,
  until timestamptz,              -- null = permanent ban, a time = timeout
  reason text check (char_length(reason) <= 100),
  by_user uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now()
);
alter table public.bans enable row level security;
drop policy if exists "mods and the banned person see bans" on public.bans;
drop policy if exists "mods ban" on public.bans;
drop policy if exists "mods edit bans" on public.bans;
drop policy if exists "mods unban" on public.bans;
create policy "mods and the banned person see bans" on public.bans for select to authenticated using (public.is_mod() or user_id = auth.uid());
create policy "mods ban" on public.bans for insert to authenticated with check (public.is_mod());
create policy "mods edit bans" on public.bans for update to authenticated using (public.is_mod());
create policy "mods unban" on public.bans for delete to authenticated using (public.is_mod());
create or replace function public.ban_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from site_owner where user_id = new.user_id) then raise exception 'the owner can''t be banned'; end if;
  if exists (select 1 from moderators where user_id = new.user_id) and not public.is_owner() then raise exception 'only the owner can ban a mod'; end if;
  new.by_user := auth.uid(); new.created_at := now(); return new;
end $$;
drop trigger if exists ban_guard on public.bans;
create trigger ban_guard before insert or update on public.bans for each row execute function public.ban_guard();

create table if not exists public.banned_words (word text primary key check (word ~ '^[a-z0-9 ]{2,30}$'));
alter table public.banned_words enable row level security;
drop policy if exists "mods see the word list" on public.banned_words;
drop policy if exists "mods add words" on public.banned_words;
drop policy if exists "mods remove words" on public.banned_words;
create policy "mods see the word list" on public.banned_words for select to authenticated using (public.is_mod());
create policy "mods add words" on public.banned_words for insert to authenticated with check (public.is_mod());
create policy "mods remove words" on public.banned_words for delete to authenticated using (public.is_mod());

-- runs after your existing chat_guard (triggers run in name order): refuses banned users, stars out filtered words
create or replace function public.chat_mod_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare b record; w text;
begin
  new.user_id := auth.uid();
  new.hidden := false;
  select * into b from bans where user_id = auth.uid() and (until is null or until > now());
  if found then
    if b.until is null then raise exception 'you are banned from chat';
    else raise exception 'timed out for % more min', ceil(extract(epoch from b.until - now()) / 60); end if;
  end if;
  for w in select word from banned_words loop
    new.body := regexp_replace(new.body, '\m' || w || '\M', repeat('*', char_length(w)), 'gi');
  end loop;
  return new;
end $$;
drop trigger if exists chat_mod_guard on public.messages;
create trigger chat_mod_guard before insert on public.messages for each row execute function public.chat_mod_guard();

create table if not exists public.reports (
  id bigint generated always as identity primary key,
  message_id text not null,
  reported_user uuid references auth.users on delete cascade,
  body text,
  reason text check (char_length(reason) <= 100),
  reporter uuid default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  unique (message_id, reporter)
);
alter table public.reports enable row level security;
drop policy if exists "anyone logged in can report" on public.reports;
drop policy if exists "mods read reports" on public.reports;
drop policy if exists "mods clear reports" on public.reports;
create policy "anyone logged in can report" on public.reports for insert to authenticated with check (reporter = auth.uid());
create policy "mods read reports" on public.reports for select to authenticated using (public.is_mod());
create policy "mods clear reports" on public.reports for delete to authenticated using (public.is_mod());
-- the server copies the message text and author, so a report can't be faked
create or replace function public.report_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.reporter := auth.uid(); new.created_at := now();
  select m.user_id, m.body into new.reported_user, new.body from messages m where m.id::text = new.message_id;
  if not found then raise exception 'message not found'; end if;
  return new;
end $$;
drop trigger if exists report_guard on public.reports;
create trigger report_guard before insert on public.reports for each row execute function public.report_guard();
