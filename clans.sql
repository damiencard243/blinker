-- robbery.exe clans: clans + members, shared clan base, clan vehicles. All writes go through checked functions.
create extension if not exists pgcrypto;
create table if not exists public.clans(
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 3 and 24),
  tag text not null unique check (tag ~ '^[A-Z0-9]{2,5}$'),
  owner uuid not null references auth.users(id) on delete cascade,
  base jsonb not null default '[]'::jsonb check (jsonb_typeof(base)='array' and jsonb_array_length(base)<=200 and pg_column_size(base)<24000),
  vehicles text[] not null default '{}' check (coalesce(array_length(vehicles,1),0)<=40),
  created_at timestamptz not null default now()
);
create table if not exists public.clan_members(
  user_id uuid primary key references auth.users(id) on delete cascade,
  clan_id uuid not null references public.clans(id) on delete cascade,
  name text not null default 'player' check (char_length(name) between 1 and 24),
  role text not null default 'member' check (role in ('owner','officer','member')),
  joined_at timestamptz not null default now()
);
create index if not exists clan_members_clan on public.clan_members(clan_id);
alter table public.clans enable row level security;
alter table public.clan_members enable row level security;
drop policy if exists clans_read on public.clans;
create policy clans_read on public.clans for select using (true);
drop policy if exists clan_members_read on public.clan_members;
create policy clan_members_read on public.clan_members for select using (true);
grant select on public.clans, public.clan_members to anon, authenticated;
revoke insert, update, delete on public.clans, public.clan_members from anon, authenticated;

create or replace function public.clan_create(p_name text, p_tag text, p_me text) returns uuid language plpgsql security definer set search_path=public as $$
declare cid uuid; me uuid:=auth.uid();
begin
  if me is null then raise exception 'log in first'; end if;
  if exists(select 1 from clan_members where user_id=me) then raise exception 'leave your clan first'; end if;
  insert into clans(name,tag,owner) values (trim(p_name),upper(trim(p_tag)),me) returning id into cid;
  insert into clan_members(user_id,clan_id,name,role) values (me,cid,left(coalesce(nullif(trim(p_me),''),'player'),24),'owner');
  return cid;
end $$;
create or replace function public.clan_join(p_clan uuid, p_me text) returns void language plpgsql security definer set search_path=public as $$
declare me uuid:=auth.uid();
begin
  if me is null then raise exception 'log in first'; end if;
  if exists(select 1 from clan_members where user_id=me) then raise exception 'leave your clan first'; end if;
  if not exists(select 1 from clans where id=p_clan) then raise exception 'no such clan'; end if;
  if (select count(*) from clan_members where clan_id=p_clan)>=30 then raise exception 'clan is full (30)'; end if;
  insert into clan_members(user_id,clan_id,name) values (me,p_clan,left(coalesce(nullif(trim(p_me),''),'player'),24));
end $$;
create or replace function public.clan_leave() returns void language plpgsql security definer set search_path=public as $$
declare me uuid:=auth.uid(); m clan_members; nxt uuid;
begin
  select * into m from clan_members where user_id=me;
  if not found then return; end if;
  delete from clan_members where user_id=me;
  if m.role='owner' then
    select user_id into nxt from clan_members where clan_id=m.clan_id order by (role='officer') desc, joined_at limit 1;
    if nxt is null then delete from clans where id=m.clan_id;
    else update clan_members set role='owner' where user_id=nxt; update clans set owner=nxt where id=m.clan_id; end if;
  end if;
end $$;
create or replace function public.clan_set_role(p_user uuid, p_role text) returns void language plpgsql security definer set search_path=public as $$
declare me clan_members; t clan_members;
begin
  select * into me from clan_members where user_id=auth.uid(); select * into t from clan_members where user_id=p_user;
  if me.role is distinct from 'owner' or t.clan_id is distinct from me.clan_id or p_user=auth.uid() then raise exception 'not allowed'; end if;
  if p_role='kick' then delete from clan_members where user_id=p_user;
  elsif p_role in ('officer','member') then update clan_members set role=p_role where user_id=p_user;
  else raise exception 'bad role'; end if;
end $$;
create or replace function public.clan_kick(p_user uuid) returns void language plpgsql security definer set search_path=public as $$
declare me clan_members; t clan_members;
begin
  select * into me from clan_members where user_id=auth.uid(); select * into t from clan_members where user_id=p_user;
  if me.role not in ('owner','officer') or t.clan_id is distinct from me.clan_id or t.role<>'member' then raise exception 'not allowed'; end if;
  delete from clan_members where user_id=p_user;
end $$;
create or replace function public.clan_set_base(p_base jsonb) returns void language plpgsql security definer set search_path=public as $$
declare me clan_members;
begin
  select * into me from clan_members where user_id=auth.uid();
  if me.role is null or me.role not in ('owner','officer') then raise exception 'officers only'; end if;
  update clans set base=p_base where id=me.clan_id;
end $$;
create or replace function public.clan_add_vehicle(p_key text) returns void language plpgsql security definer set search_path=public as $$
declare me clan_members;
begin
  select * into me from clan_members where user_id=auth.uid();
  if me.role is null then raise exception 'join a clan first'; end if;
  if p_key !~ '^[a-z0-9]{1,16}$' then raise exception 'bad vehicle'; end if;
  update clans set vehicles=array_append(vehicles,p_key) where id=me.clan_id and not (p_key=any(vehicles));
end $$;
revoke all on function public.clan_create(text,text,text), public.clan_join(uuid,text), public.clan_leave(), public.clan_set_role(uuid,text), public.clan_kick(uuid), public.clan_set_base(jsonb), public.clan_add_vehicle(text) from public;
grant execute on function public.clan_create(text,text,text), public.clan_join(uuid,text), public.clan_leave(), public.clan_set_role(uuid,text), public.clan_kick(uuid), public.clan_set_base(jsonb), public.clan_add_vehicle(text) to authenticated;
