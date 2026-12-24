-- robbery.exe logs: players' games send their logs here, only the site owner can read them.
-- Run once, after online.sql (uses is_owner()). Safe to run again. Adds three tables and two functions,
-- and changes nothing that is already there.
--
-- Who can do what:
--   anybody's game   calls send_game_log(), and gets back a short code. It can't read anything.
--   the site owner   reads, marks and deletes logs (blinker/logs/). Checked here, by the database.
--   everybody else   gets nothing, whatever the page shows.

create table if not exists public.game_logs (
  id bigint generated always as identity primary key,
  code text not null unique,                       -- what the player sees: "SENT: K7QM2X"
  run text not null unique,                        -- one play; the same log sent twice is kept once
  at timestamptz not null default now(),           -- when it came in
  played_at timestamptz,                           -- when that play started, by the device's clock
  device_id text not null default '',              -- a random number the game made up: not an account
  version text not null default '', plat text not null default '', device text not null default '', os text not null default '',
  gpu text not null default '', renderer text not null default '',
  ended text not null default '',                  -- crash, start (never got going), closed, away, now (sent while playing)
  exit_code text not null default '',
  last_step text not null default '', error text not null default '',
  secs int not null default 0, by_hand boolean not null default false,
  sig text not null default '',                    -- the same crash gets the same one
  body text not null default '',
  state text not null default 'new' check (state in ('new', 'looking', 'fixed')),
  note text not null default '' check (char_length(note) <= 2000)
);
create index if not exists game_logs_at on public.game_logs (at desc);
create index if not exists game_logs_sig on public.game_logs (sig, version);
alter table public.game_logs enable row level security;
revoke all on public.game_logs from anon, authenticated;
grant select, delete on public.game_logs to authenticated;
grant update (state, note) on public.game_logs to authenticated;
drop policy if exists "owner reads logs" on public.game_logs;
drop policy if exists "owner marks logs" on public.game_logs;
drop policy if exists "owner deletes logs" on public.game_logs;
create policy "owner reads logs" on public.game_logs for select to authenticated using ((select public.is_owner()));
create policy "owner marks logs" on public.game_logs for update to authenticated using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "owner deletes logs" on public.game_logs for delete to authenticated using ((select public.is_owner()));

-- How often one address has sent. The address itself is never written down, only a hash that can't
-- be turned back without the key, and the rows go after a day. No policies: nobody reads these.
create table if not exists public.game_log_gate (who text not null, at timestamptz not null default now());
create index if not exists game_log_gate_who on public.game_log_gate (who, at);
create table if not exists public.game_log_key (only_row boolean primary key default true check (only_row), key text not null default gen_random_uuid()::text || gen_random_uuid()::text);
insert into public.game_log_key default values on conflict do nothing;
alter table public.game_log_gate enable row level security;
alter table public.game_log_key enable row level security;
revoke all on public.game_log_gate, public.game_log_key from anon, authenticated;

-- Plain text only, cut to size, and once more without email addresses and sign-in tokens (the game
-- takes them out before sending; this is for a game that didn't).
create or replace function public.game_log_text(t text, n int) returns text language sql immutable set search_path = '' as $$
  select left(regexp_replace(regexp_replace(regexp_replace(coalesce(t, ''),
    '[\x01-\x08\x0b-\x1f\x7f]', '', 'g'),
    '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}', '(EMAIL)', 'g'),
    'eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)?', '(TOKEN)', 'g'), n) $$;
revoke all on function public.game_log_text(text, int) from public, anon, authenticated;

-- One log. Answers {ok, code} or {ok: false, why, later}: later says whether trying again can help.
create or replace function public.send_game_log(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  h jsonb := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  addr text; w text; r text; c text; sg text; b text; e text; ls text; pl text; ver text; en text; st timestamptz; sc int;
begin
  if p is null or jsonb_typeof(p) <> 'object' or octet_length(p::text) > 260000 then
    return jsonb_build_object('ok', false, 'why', 'TOO BIG', 'later', false); end if;
  r := coalesce(p->>'run', '');
  b := coalesce(p->>'body', '');
  if r !~ '^[a-z0-9-]{12,60}$' or char_length(b) not between 20 and 120000 then
    return jsonb_build_object('ok', false, 'why', 'NOT A LOG', 'later', false); end if;
  select g.code into c from public.game_logs g where g.run = r;
  if c is not null then return jsonb_build_object('ok', true, 'code', c); end if;

  -- the address: Cloudflare's own header, else the last hop (the first one is whatever the sender claims)
  addr := coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', trim(split_part(coalesce(h->>'x-forwarded-for', ''), ',', -1)), '');
  select encode(sha256(convert_to(k.key || addr, 'UTF8')), 'hex') into w from public.game_log_key k;
  delete from public.game_log_gate g where g.at < now() - interval '1 day';
  if (select count(*) from public.game_log_gate g where g.who = w and g.at > now() - interval '1 hour') >= 10
    or (select count(*) from public.game_log_gate g where g.who = w) >= 30
    or (select count(*) from public.game_log_gate) >= 1000 then
    return jsonb_build_object('ok', false, 'why', 'ENOUGH FOR NOW', 'later', true); end if;
  insert into public.game_log_gate (who) values (w);

  -- room: gone after 90 days; when it's full the oldest over two weeks make place
  delete from public.game_logs g where g.at < now() - interval '90 days';
  if (select count(*) from public.game_logs) >= 1500 then
    delete from public.game_logs g where g.id in (select x.id from public.game_logs x where x.at < now() - interval '14 days' order by x.id limit 50);
    if (select count(*) from public.game_logs) >= 1500 then
      return jsonb_build_object('ok', false, 'why', 'FULL', 'later', true); end if;
  end if;

  pl := public.game_log_text(p->>'plat', 20);
  ver := public.game_log_text(p->>'version', 20);
  ls := public.game_log_text(p->>'last', 200);
  e := public.game_log_text(p->>'error', 300);
  en := case when p->>'ended' in ('crash', 'start', 'closed', 'away', 'now') then p->>'ended' else '' end;
  begin st := (p->>'started')::timestamptz; exception when others then st := null; end;
  begin sc := greatest(0, least(604800, (p->>'secs')::numeric::int)); exception when others then sc := 0; end;
  -- the same crash: the same kind of device, the same error (else the same last step), numbers aside
  sg := left(md5(pl || '|' || (en in ('crash', 'start'))::text || '|' || trim(regexp_replace(regexp_replace(upper(case when e <> '' then e else ls end), '[0-9]+', '#', 'g'), '\s+', ' ', 'g'))), 12);
  -- forty whole logs of one crash in one version say it all; past that only the line is kept
  if (select count(*) from public.game_logs g where g.sig = sg and g.version = ver and g.body <> '') >= 40 then b := ''; end if;
  c := left(translate(upper(encode(sha256(convert_to(gen_random_uuid()::text, 'UTF8')), 'base64')), '+/=0O1IL', ''), 7);
  insert into public.game_logs (code, run, played_at, device_id, version, plat, device, os, gpu, renderer, ended, exit_code, last_step, error, secs, by_hand, sig, body)
  values (c, r, st, public.game_log_text(p->>'device_id', 40), ver, pl, public.game_log_text(p->>'device', 80), public.game_log_text(p->>'os', 80),
    public.game_log_text(p->>'gpu', 120), public.game_log_text(p->>'renderer', 20), en, public.game_log_text(p->>'exit_code', 20), ls, e, sc,
    coalesce(p->>'by_hand', '') = 'true', sg, public.game_log_text(b, 120000));
  return jsonb_build_object('ok', true, 'code', c);
exception when unique_violation then
  return jsonb_build_object('ok', false, 'why', 'TRY AGAIN', 'later', true);
end $$;
revoke all on function public.send_game_log(jsonb) from public;
grant execute on function public.send_game_log(jsonb) to anon, authenticated;
