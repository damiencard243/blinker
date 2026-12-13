-- Online game leaderboard. Run once in Supabase > SQL Editor.
create table if not exists public.scores (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text,
  game text not null check (game in ('ms','rc','tr')),
  value numeric not null check (value > 0 and value < 100000),
  label text check (char_length(label) <= 30),
  created_at timestamptz not null default now()
);
alter table public.scores enable row level security;
create policy "anyone can read scores" on public.scores for select using (true);
create policy "players insert their own scores" on public.scores for insert to authenticated with check (auth.uid() = user_id);

-- the server fills in who posted it (from the Discord login) so nobody can post as someone else
create or replace function public.score_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  select coalesce(display_name, 'player') into new.name from public.profiles where id = auth.uid();
  new.created_at := now();
  return new;
end $$;
create trigger score_guard before insert on public.scores for each row execute function public.score_guard();
create index if not exists scores_game_value on public.scores (game, value);
