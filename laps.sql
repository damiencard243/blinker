-- dclol's blinker counter: Track Racer online best laps.
-- Run once in Supabase > SQL Editor (after online.sql). Safe to run again.

-- One row per player per track per difficulty: only your best lap is kept.
create table if not exists public.laps (
  user_id uuid not null references auth.users on delete cascade,
  track text not null check (track ~ '^(street|snow|race):[0-9]{1,2}$|^mine:[0-9a-f]{8}$'),
  spd numeric not null check (spd in (0.7, 1, 1.3, 1.65)),
  lap numeric not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, track, spd)
);
create index if not exists laps_board on public.laps (track, spd, lap);
alter table public.laps enable row level security;
-- nobody writes to the table directly: laps only go in through submit_lap() below
drop policy if exists "anyone can read laps" on public.laps;
create policy "anyone can read laps" on public.laps for select using (true);

-- Anti-cheat floor: no lap can be faster than 60% of the autopilot's lap on Normal
-- (scaled for difficulty). Custom tracks only get the basic 2-second floor.
create table if not exists public.lap_floor (track text primary key, bot_secs numeric not null);
alter table public.lap_floor enable row level security;
drop policy if exists "anyone can read floors" on public.lap_floor;
create policy "anyone can read floors" on public.lap_floor for select using (true);
insert into public.lap_floor (track, bot_secs) values
  ('street:1',9.75),('street:2',11.77),('street:3',12.72),('street:4',12.98),('street:5',15.38),
  ('street:6',16.98),('street:7',17.45),('street:8',13.93),('street:9',15.37),('street:10',17.77),
  ('snow:1',9.98),('snow:2',14.88),('snow:3',10.2),('snow:4',13.43),('snow:5',13.83),
  ('snow:6',14.72),('snow:7',19.95),('snow:8',18.02),('snow:9',20.88),('snow:10',22.5),
  ('race:1',8.93),('race:2',11.22),('race:3',11.77),('race:4',8.95),('race:5',10.53),
  ('race:6',15.8),('race:7',13.88),('race:8',16.2),('race:9',14.58),('race:10',16.72)
on conflict (track) do update set bot_secs = excluded.bot_secs;

-- Submit a lap. Returns 'best' (new personal best), 'slower' (kept your old best), or raises an error.
create or replace function public.submit_lap(p_track text, p_spd numeric, p_lap numeric) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); fl numeric; old numeric; last_at timestamptz;
begin
  if uid is null then raise exception 'log in first'; end if;
  if p_spd not in (0.7, 1, 1.3, 1.65) then raise exception 'bad difficulty'; end if;
  if p_track !~ '^(street|snow|race):[0-9]{1,2}$|^mine:[0-9a-f]{8}$' then raise exception 'bad track'; end if;
  if p_track !~ '^mine:' and not exists (select 1 from lap_floor where track = p_track) then raise exception 'unknown track'; end if;
  p_lap := round(p_lap, 2);
  select bot_secs * 0.6 / p_spd into fl from lap_floor where track = p_track;
  if p_lap < greatest(2, coalesce(fl, 0)) or p_lap > 600 then raise exception 'lap time not possible'; end if;
  perform pg_advisory_xact_lock(hashtext(uid::text || 'laps'));
  select max(updated_at) into last_at from laps where user_id = uid;
  if last_at is not null and now() - last_at < interval '2 seconds' then raise exception 'too fast'; end if;
  select lap into old from laps where user_id = uid and track = p_track and spd = p_spd;
  if old is not null and old <= p_lap then
    update laps set updated_at = now() where user_id = uid and track = p_track and spd = p_spd;
    return 'slower';
  end if;
  insert into laps (user_id, track, spd, lap, updated_at) values (uid, p_track, p_spd, p_lap, now())
    on conflict (user_id, track, spd) do update set lap = excluded.lap, updated_at = now();
  return 'best';
end $$;

-- Top 10 for one track + difficulty, with names and avatars
create or replace function public.lap_board(p_track text, p_spd numeric)
returns table (user_id uuid, name text, avatar text, lap numeric, at timestamptz)
language sql stable security definer set search_path = public as $$
  select l.user_id, p.display_name, u.raw_user_meta_data->>'avatar_url', l.lap, l.updated_at
  from laps l join profiles p on p.id = l.user_id join auth.users u on u.id = l.user_id
  where l.track = p_track and l.spd = p_spd
  order by l.lap, l.updated_at limit 10 $$;
