-- sx.sql: lets shooter.exe post to the online games leaderboard (scores table from scores.sql).
-- Value = kills in one match. The server caps it at 150 and allows one shooter.exe post per minute per player.
alter table public.scores drop constraint if exists scores_game_check;
alter table public.scores add constraint scores_game_check check (game in ('ms','rc','tr','sx'));
alter table public.scores drop constraint if exists scores_sx_cap;
alter table public.scores add constraint scores_sx_cap check (game <> 'sx' or value <= 150);

create or replace function public.sx_score_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.game = 'sx' and exists (select 1 from scores where user_id = auth.uid() and game = 'sx' and created_at > now() - interval '60 seconds') then
    raise exception 'one shooter.exe score per minute';
  end if;
  return new;
end $$;
drop trigger if exists sx_score_guard on public.scores;
create trigger sx_score_guard before insert on public.scores for each row execute function public.sx_score_guard();
