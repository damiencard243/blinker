-- rob.sql: lets robbery.exe post to the online leaderboard (scores table from scores.sql + sx.sql).
-- 'robc' = money a criminal earned in one session, 'robp' = money a cop earned in one session (posted every 10 min + when you leave).
-- The server allows one robbery.exe post per minute per player; values stay under the scores table's 100,000 cap.
alter table public.scores drop constraint if exists scores_game_check;
alter table public.scores add constraint scores_game_check check (game in ('ms','rc','tr','sx','robc','robp'));

create or replace function public.rob_score_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.game in ('robc','robp') and exists (select 1 from scores where user_id = auth.uid() and game in ('robc','robp') and created_at > now() - interval '60 seconds') then
    raise exception 'one robbery.exe score per minute';
  end if;
  return new;
end $$;
drop trigger if exists rob_score_guard on public.scores;
create trigger rob_score_guard before insert on public.scores for each row execute function public.rob_score_guard();
