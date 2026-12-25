-- logs-2.sql: room for the short logs of plays where nothing went wrong (SEND LOGS: ALWAYS).
-- NOT LIVE. Run once in the blinker project, after the owner's yes; logs.sql stays as it was before it.
-- Quiet logs are kept 14 days, up to 40,000 of them and 5,000 a day (about 2.2 KB each: 90 MB when full), apart from
-- the 1,500 and 1,000 a day of crashes, bug reports and logs sent by hand, which stay as they are. Who can read what doesn't change.
alter table public.game_logs add column if not exists quiet boolean not null default false;
alter table public.game_log_gate add column if not exists quiet boolean not null default false;
create index if not exists game_logs_quiet on public.game_logs (quiet, at);

create or replace function public.send_game_log(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  h jsonb := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  addr text; w text; r text; c text; sg text; b text; e text; ls text; pl text; ver text; en text; st timestamptz; sc int; q boolean;
begin
  if p is null or jsonb_typeof(p) <> 'object' or octet_length(p::text) > 260000 then
    return jsonb_build_object('ok', false, 'why', 'TOO BIG', 'later', false); end if;
  r := coalesce(p->>'run', '');
  b := coalesce(p->>'body', '');
  if r !~ '^[a-z0-9-]{12,60}$' or char_length(b) not between 20 and 120000 then
    return jsonb_build_object('ok', false, 'why', 'NOT A LOG', 'later', false); end if;
  -- a play where nothing went wrong (LogKeep.short): room and a day's limit of its own, so it can never push a crash out
  q := coalesce(p->>'ended', '') in ('closed', 'away') and coalesce(p->>'error', '') = '' and coalesce(p->>'by_hand', '') <> 'true' and b like '%(NOTHING WENT WRONG: %' and char_length(b) < 8000;
  select g.code into c from public.game_logs g where g.run = r;
  if c is not null then return jsonb_build_object('ok', true, 'code', c); end if;

  -- the address: Cloudflare's own header, else the last hop (the first one is whatever the sender claims)
  addr := coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', trim(split_part(coalesce(h->>'x-forwarded-for', ''), ',', -1)), '');
  select encode(sha256(convert_to(k.key || addr, 'UTF8')), 'hex') into w from public.game_log_key k;
  delete from public.game_log_gate g where g.at < now() - interval '1 day';
  if (select count(*) from public.game_log_gate g where g.who = w and g.at > now() - interval '1 hour') >= 10
    or (select count(*) from public.game_log_gate g where g.who = w) >= 30
    or (select count(*) from public.game_log_gate g where g.quiet = q) >= (case when q then 5000 else 1000 end) then
    return jsonb_build_object('ok', false, 'why', 'ENOUGH FOR NOW', 'later', true); end if;
  insert into public.game_log_gate (who, quiet) values (w, q);

  -- room: gone after 90 days; when it's full the oldest over two weeks make place
  delete from public.game_logs g where g.at < now() - interval '90 days' or (g.quiet and g.note = '' and g.at < now() - interval '14 days');
  if q then
    if (select count(*) from public.game_logs g where g.quiet) >= 40000 then
      return jsonb_build_object('ok', false, 'why', 'FULL', 'later', true); end if;
  elsif (select count(*) from public.game_logs g where not g.quiet) >= 1500 then
    delete from public.game_logs g where g.id in (select x.id from public.game_logs x where not x.quiet and x.at < now() - interval '14 days' order by x.id limit 50);
    if (select count(*) from public.game_logs g where not g.quiet) >= 1500 then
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
  if not q and (select count(*) from public.game_logs g where g.sig = sg and g.version = ver and g.body <> '') >= 40 then b := ''; end if;
  c := left(translate(upper(encode(sha256(convert_to(gen_random_uuid()::text, 'UTF8')), 'base64')), '+/=0O1IL', ''), 7);
  insert into public.game_logs (code, run, played_at, device_id, version, plat, device, os, gpu, renderer, ended, exit_code, last_step, error, secs, by_hand, sig, body, quiet)
  values (c, r, st, public.game_log_text(p->>'device_id', 40), ver, pl, public.game_log_text(p->>'device', 80), public.game_log_text(p->>'os', 80),
    public.game_log_text(p->>'gpu', 120), public.game_log_text(p->>'renderer', 20), en, public.game_log_text(p->>'exit_code', 20), ls, e, sc,
    coalesce(p->>'by_hand', '') = 'true', sg, public.game_log_text(b, 120000), q);
  return jsonb_build_object('ok', true, 'code', c);
exception when unique_violation then
  return jsonb_build_object('ok', false, 'why', 'TRY AGAIN', 'later', true);
end $$;
