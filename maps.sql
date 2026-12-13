-- maps.sql: community maps + owner review queue + official maps for Vapor Frenzy
-- Run AFTER online.sql (uses is_owner(), bans, banned_words, profiles).
-- Your own custom maps already follow you between devices inside your cloud save (saves table).
-- This file adds sharing: anyone logged in can upload a map, it waits for the owner's review,
-- approved maps are public with play counts and likes/dislikes, and the owner can make any
-- approved map "official" so it shows in that game's built-in list for everyone.

-- 1. Tables
create table if not exists public.community_maps (
  id bigint generated always as identity primary key,
  author uuid not null references auth.users on delete cascade,
  game text not null check (game ~ '^[a-z0-9_]{2,20}$'),
  name text not null check (char_length(name) between 1 and 24),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 16000),
  status text not null default 'pending' check (status in ('pending','approved','rejected','unpublished')),
  reason text check (reason is null or char_length(reason) <= 200),
  official boolean not null default false,
  plays int not null default 0,
  likes int not null default 0,
  dislikes int not null default 0,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists community_maps_game on public.community_maps (game, status);
create index if not exists community_maps_author on public.community_maps (author);

create table if not exists public.map_votes (
  map_id bigint not null references public.community_maps on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  v smallint not null check (v in (-1, 1)),
  primary key (map_id, user_id)
);

create table if not exists public.map_plays (
  map_id bigint not null references public.community_maps on delete cascade,
  who text not null,
  at timestamptz not null default now()
);
create index if not exists map_plays_recent on public.map_plays (map_id, who, at);

-- 2. Row level security: read-only from the site; every change goes through the functions below.
alter table public.community_maps enable row level security;
alter table public.map_votes enable row level security;
alter table public.map_plays enable row level security;
drop policy if exists "approved maps are public" on public.community_maps;
create policy "approved maps are public" on public.community_maps for select to anon, authenticated
  using (status = 'approved' or author = auth.uid() or public.is_owner());
drop policy if exists "see your votes" on public.map_votes;
create policy "see your votes" on public.map_votes for select to authenticated using (user_id = auth.uid());
-- map_plays: no policies = nobody reads or writes it directly.
revoke insert, update, delete on public.community_maps, public.map_votes, public.map_plays from anon, authenticated;

-- 3. Upload (goes to the review queue; the owner's own uploads are approved right away)
create or replace function public.upload_map(p_game text, p_name text, p_data jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); nid bigint; n text := btrim(coalesce(p_name, ''));
begin
  if uid is null then raise exception 'log in to upload maps'; end if;
  if p_game is null or p_game !~ '^[a-z0-9_]{2,20}$' then raise exception 'unknown game'; end if;
  if char_length(n) < 1 or char_length(n) > 24 then raise exception 'map names are 1-24 characters'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 16000 then raise exception 'that map is too big'; end if;
  if exists (select 1 from bans where user_id = uid and (until is null or until > now())) then raise exception 'you are banned'; end if;
  if exists (select 1 from banned_words w where lower(n) like '%' || w.word || '%') then raise exception 'pick a different map name'; end if;
  if not is_owner() then
    if (select count(*) from community_maps where author = uid and created_at > now() - interval '1 day') >= 5 then raise exception 'you can upload 5 maps a day'; end if;
    if (select count(*) from community_maps where author = uid and status = 'pending') >= 10 then raise exception 'you already have 10 maps waiting for review'; end if;
  end if;
  insert into community_maps (author, game, name, data, status, reviewed_at)
  values (uid, p_game, n, p_data, case when is_owner() then 'approved' else 'pending' end, case when is_owner() then now() end)
  returning id into nid;
  return nid;
end $$;

-- 4. Owner review
create or replace function public.review_map(p_id bigint, p_approve boolean, p_reason text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_owner() then raise exception 'owner only'; end if;
  update community_maps set status = case when p_approve then 'approved' else 'rejected' end,
    reason = case when p_approve then null else left(nullif(btrim(p_reason), ''), 200) end,
    official = case when p_approve then official else false end, reviewed_at = now()
  where id = p_id;
end $$;

create or replace function public.unpublish_map(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_owner() then raise exception 'owner only'; end if;
  update community_maps set status = 'unpublished', official = false, reviewed_at = now() where id = p_id;
end $$;

create or replace function public.set_official(p_id bigint, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_owner() then raise exception 'owner only'; end if;
  update community_maps set official = p_on where id = p_id and status = 'approved';
  if not found then raise exception 'only approved maps can be official'; end if;
end $$;

create or replace function public.delete_my_map(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from community_maps where id = p_id and (author = auth.uid() or is_owner());
end $$;

-- 5. Votes and plays
create or replace function public.vote_map(p_id bigint, p_v int) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'log in to vote'; end if;
  if not exists (select 1 from community_maps where id = p_id and status = 'approved') then raise exception 'map not found'; end if;
  if p_v = 0 then delete from map_votes where map_id = p_id and user_id = uid;
  elsif p_v in (-1, 1) then
    insert into map_votes (map_id, user_id, v) values (p_id, uid, p_v)
    on conflict (map_id, user_id) do update set v = excluded.v;
  else raise exception 'bad vote'; end if;
  update community_maps set likes = (select count(*) from map_votes where map_id = p_id and v = 1),
    dislikes = (select count(*) from map_votes where map_id = p_id and v = -1) where id = p_id;
end $$;

-- one play per account per map every 30 minutes; logged-out plays: one per map every 20 seconds
create or replace function public.play_map(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
declare w text := coalesce(auth.uid()::text, 'anon');
begin
  if not exists (select 1 from community_maps where id = p_id and status = 'approved') then return; end if;
  if exists (select 1 from map_plays where map_id = p_id and who = w
      and at > now() - case when w = 'anon' then interval '20 seconds' else interval '30 minutes' end) then return; end if;
  insert into map_plays (map_id, who) values (p_id, w);
  delete from map_plays where at < now() - interval '1 day';
  update community_maps set plays = plays + 1 where id = p_id;
end $$;

-- 6. Lists
create or replace function public.community_list(p_game text, p_sort text default 'top')
returns table (id bigint, game text, name text, data jsonb, author text, plays int, likes int, dislikes int, official boolean, created_at timestamptz, my_vote int)
language sql stable security definer set search_path = public as $$
  select m.id, m.game, m.name, m.data, coalesce(p.display_name, 'player'), m.plays, m.likes, m.dislikes, m.official, m.created_at,
    coalesce((select v.v from map_votes v where v.map_id = m.id and v.user_id = auth.uid()), 0)::int
  from community_maps m left join profiles p on p.id = m.author
  where m.status = 'approved' and (p_game is null or m.game = p_game)
  order by case when p_sort = 'new' then extract(epoch from m.created_at) when p_sort = 'plays' then m.plays else m.likes - m.dislikes end desc, m.id desc
  limit 60 $$;

create or replace function public.official_maps(p_game text)
returns table (id bigint, name text, data jsonb, author text)
language sql stable security definer set search_path = public as $$
  select m.id, m.name, m.data, coalesce(p.display_name, 'player') from community_maps m left join profiles p on p.id = m.author
  where m.status = 'approved' and m.official and m.game = p_game order by m.id limit 30 $$;

create or replace function public.my_maps()
returns table (id bigint, game text, name text, status text, reason text, official boolean, plays int, likes int, dislikes int, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select id, game, name, status, reason, official, plays, likes, dislikes, created_at from community_maps
  where author = auth.uid() order by created_at desc limit 50 $$;

create or replace function public.review_queue(p_status text default 'pending')
returns table (id bigint, game text, name text, data jsonb, author text, status text, official boolean, plays int, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_owner() then raise exception 'owner only'; end if;
  return query select m.id, m.game, m.name, m.data, coalesce(p.display_name, 'player'), m.status, m.official, m.plays, m.created_at
    from community_maps m left join profiles p on p.id = m.author
    where m.status = p_status order by m.created_at limit 100;
end $$;

revoke execute on function public.upload_map(text, text, jsonb), public.review_map(bigint, boolean, text), public.unpublish_map(bigint),
  public.set_official(bigint, boolean), public.delete_my_map(bigint), public.vote_map(bigint, int), public.my_maps(), public.review_queue(text) from public, anon;
grant execute on function public.community_list(text, text), public.official_maps(text), public.play_map(bigint) to anon, authenticated;
grant execute on function public.upload_map(text, text, jsonb), public.review_map(bigint, boolean, text), public.unpublish_map(bigint),
  public.set_official(bigint, boolean), public.delete_my_map(bigint), public.vote_map(bigint, int), public.my_maps(), public.review_queue(text) to authenticated;
