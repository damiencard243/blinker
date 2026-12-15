-- robbery.exe testing build: who can open /blinker/testing/.
-- Run once in Supabase > SQL Editor (after online.sql, which makes is_mod()). Safe to run again.
-- The owner and every mod can always open the testing build; this table adds testers on top.
-- Mods add or remove testers from the TESTERS button on the testing build's banner.
-- Note: this gate runs in the browser. It keeps the public out of the testing build's menus,
-- but the page's code is still public on GitHub, like the rest of the site.

create table if not exists public.testers (
  user_id uuid primary key references auth.users on delete cascade,
  added_by uuid default auth.uid(),
  added_at timestamptz not null default now()
);
alter table public.testers enable row level security;

drop policy if exists "testers see themselves, mods see all" on public.testers;
drop policy if exists "mods add testers" on public.testers;
drop policy if exists "mods remove testers" on public.testers;
create policy "testers see themselves, mods see all" on public.testers for select to authenticated using (user_id = auth.uid() or public.is_mod());
create policy "mods add testers" on public.testers for insert to authenticated with check (public.is_mod());
create policy "mods remove testers" on public.testers for delete to authenticated using (public.is_mod());
