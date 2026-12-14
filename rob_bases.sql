-- robbery.exe online raids: players' bases, readable by others only when raids are on
create table if not exists public.rob_bases(
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  name text not null default 'Base' check (char_length(name) between 1 and 24),
  layout jsonb not null default '[]'::jsonb check (jsonb_typeof(layout)='array' and jsonb_array_length(layout)<=120 and pg_column_size(layout)<16000),
  defense int not null default 0 check (defense between 0 and 200),
  raid_ok boolean not null default false,
  raided_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.rob_bases enable row level security;
drop policy if exists rob_bases_read on public.rob_bases;
create policy rob_bases_read on public.rob_bases for select using (raid_ok or user_id=auth.uid());
drop policy if exists rob_bases_ins on public.rob_bases;
create policy rob_bases_ins on public.rob_bases for insert with check (user_id=auth.uid());
drop policy if exists rob_bases_upd on public.rob_bases;
create policy rob_bases_upd on public.rob_bases for update using (user_id=auth.uid()) with check (user_id=auth.uid());
drop policy if exists rob_bases_del on public.rob_bases;
create policy rob_bases_del on public.rob_bases for delete using (user_id=auth.uid());
-- owners can't fake a raid time; stamping it goes through rob_mark_raided only
create or replace function public.rob_bases_guard() returns trigger language plpgsql as $$
begin
  if current_setting('rob.mark',true)='1' then return new; end if;
  new.updated_at:=now();
  if tg_op='UPDATE' then new.raided_at:=old.raided_at; else new.raided_at:=null; end if;
  return new;
end $$;
drop trigger if exists rob_bases_guard on public.rob_bases;
create trigger rob_bases_guard before insert or update on public.rob_bases for each row execute function public.rob_bases_guard();
-- a raider marks a base raided (30-min cooldown); returns false if it's on cooldown, off, or their own
create or replace function public.rob_mark_raided(target uuid) returns boolean language plpgsql security definer set search_path=public as $$
declare n int;
begin
  if auth.uid() is null or target=auth.uid() then return false; end if;
  perform set_config('rob.mark','1',true);
  update public.rob_bases set raided_at=now() where user_id=target and raid_ok and (raided_at is null or raided_at<now()-interval '30 minutes');
  get diagnostics n=row_count;
  perform set_config('rob.mark','0',true);
  return n=1;
end $$;
revoke all on function public.rob_mark_raided(uuid) from public;
grant execute on function public.rob_mark_raided(uuid) to authenticated;
grant select,insert,update,delete on public.rob_bases to authenticated;
grant select on public.rob_bases to anon;
