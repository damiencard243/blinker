-- dclol's blinker counter: Vapor Frenzy bumper cars leaderboard.
-- Run once in Supabase > SQL Editor (after online.sql). Safe to run again.

-- One row per player per kind (vs AI / online): round wins, rounds played, bumps landed, longest survival.
create table if not exists public.bump_stats (
  user_id uuid not null references auth.users on delete cascade,
  kind text not null check (kind in ('ai','online')),
  points int not null default 0,
  rounds int not null default 0,
  bumps int not null default 0,
  best_survive numeric not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind)
);
alter table public.bump_stats enable row level security;
-- read-only for everyone; rounds only go in through submit_bump() below
drop policy if exists "anyone can read bump stats" on public.bump_stats;
create policy "anyone can read bump stats" on public.bump_stats for select using (true);

-- Called once per finished round. Sanity limits: max 30 bumps and 180 s survival per round, one round every 3 s.
create or replace function public.submit_bump(p_kind text, p_win boolean, p_bumps int, p_survive numeric) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); last_at timestamptz;
begin
  if uid is null then raise exception 'log in first'; end if;
  if p_kind not in ('ai','online') then raise exception 'bad kind'; end if;
  if p_bumps < 0 or p_bumps > 30 then raise exception 'bump count not possible'; end if;
  if p_survive < 0 or p_survive > 180 then raise exception 'survival time not possible'; end if;
  perform pg_advisory_xact_lock(hashtext(uid::text || 'bump'));
  select updated_at into last_at from bump_stats where user_id = uid and kind = p_kind;
  if last_at is not null and now() - last_at < interval '3 seconds' then raise exception 'too fast'; end if;
  insert into bump_stats (user_id, kind, points, rounds, bumps, best_survive, updated_at)
    values (uid, p_kind, case when p_win then 1 else 0 end, 1, p_bumps, round(p_survive, 1), now())
  on conflict (user_id, kind) do update set
    points = bump_stats.points + case when p_win then 1 else 0 end,
    rounds = bump_stats.rounds + 1,
    bumps = bump_stats.bumps + p_bumps,
    best_survive = greatest(bump_stats.best_survive, round(p_survive, 1)),
    updated_at = now();
end $$;

-- Top 10 for vs AI or online, ranked by points, bumps or survival
create or replace function public.bump_board(p_kind text, p_metric text default 'points')
returns table (user_id uuid, name text, avatar text, points int, rounds int, bumps int, best_survive numeric)
language sql stable security definer set search_path = public as $$
  select b.user_id, p.display_name, u.raw_user_meta_data->>'avatar_url', b.points, b.rounds, b.bumps, b.best_survive
  from bump_stats b join profiles p on p.id = b.user_id join auth.users u on u.id = b.user_id
  where b.kind = p_kind
  order by case p_metric when 'bumps' then b.bumps::numeric when 'survive' then b.best_survive else b.points::numeric end desc, b.rounds
  limit 10 $$;
