# dclol's blinker counter: to-do

## Next up: chat moderation (mods = dclol + Discord accounts dclol adds)
- [ ] `moderators` table: `user_id` (Discord account's Supabase user id), `added_by`, `added_at`
- [ ] Only dclol's account can add/remove mods (RLS: owner id hard-coded in the policy)
- [ ] Mod panel on the site (only shows for mods): add a mod by Discord username, remove a mod
- [ ] `hidden` column on `messages`; mods can hide any message (RLS update policy: `exists (select 1 from moderators where user_id = auth.uid())`)
- [ ] `bans` table; the chat insert policy refuses banned users; mods can ban/unban
- [ ] Timeout (mute for X minutes) as a ban with an end time
- [ ] Word filter in the `chat_guard` trigger
- [ ] Report button for everyone; reports show in the mod panel

## Later
- [ ] Leaderboard (weekly + all-time, opt-in)
- [ ] Google login
- [ ] Stream hub: OBS overlay + !blinkers bot
- [ ] Puffco Link: read and mirror a real device
- [ ] Donation links (Ko-fi / Cash App)
- [ ] Track Racer: post lap times to an online leaderboard (needs a `laps` table)
- [ ] Track Racer: custom map editor (draw street/snow tracks, save and share them)
- [ ] More games

## Added Dec 13
- [x] **Online games leaderboard** (code done; run scores.sql): a Supabase `scores` table (game, value, label, user_id), with RLS so you can only insert your own rows. Top 10 per game in the High Scores window (the local top 5 is already done).
- [x] **Background themes** (done: Settings > Background): several colour backgrounds that fit the vaporwave look (sunset, midnight purple, teal grid, mall pink, Win95 teal), plus a dropdown in Settings. Save the choice in `S.bg`.
- [ ] **Patreon link** in the Donate/support box on the homepage (needs the Patreon page URL).
- [x] Music picks a random song each time you open the site.

## When the Discord server is set up
- [ ] **Connect the website to the Discord server**: add a Discord bot (plugin) to the server and link it to the site. Ideas:
  - post new leaderboard records to a #high-scores channel
  - mirror the site chatroom with a Discord channel (both ways)
  - give a Discord role to site moderators, and use it for chat mod powers
  - "now live" pings when the Stream Hub goes live
  - Needs: a bot token kept server-side (a Supabase Edge Function), never in the website code.

## Track Racer levels
- [x] **Better random track generation** (done): random tracks look weird and don't play well. Make them flow better: no tiny zig-zags, a smoother mix of straights and corners, a decent straight at the start line, and corners that are always wide enough to take.
- [x] **10 levels each for Street and Snow** (done) (20 hand-made tracks total), with a level picker, a best lap saved for each level, and levels that unlock as you beat the one before.

## Skill-building roadmap (build here, show the pieces separately)
Recommended order: 3 → 2 → 5.
- [ ] 1. **TypeScript + React/Svelte**: rebuild the Stats page; spin the Win95 UI kit into an npm component library.
- [ ] 2. **Own backend API** (FastAPI or Express) between the site and Supabase: auth checks, validation, rate limits. Portfolio: documented REST API.
- [ ] 3. **Testing + CI/CD**: Jest/pytest unit tests, Playwright browser tests, GitHub Actions that test before deploy.
- [ ] 4. **Docker + cloud**: containerize the API and deploy (AWS/GCP/Fly.io); pair it with a WGU AWS cert.
- [ ] 5. **Discord bot** (Python or Node): webhooks, background jobs, token kept server-side. Standalone repo with setup docs.
- [ ] 6. **Own WebSocket chat server**: presence, typing indicators, moderation.
- [ ] 7. **Analytics dashboard**: SQL trends + pandas, charts; generic habit-tracker version for the portfolio.
- [ ] 8. **Web Bluetooth (Puffco Link)**: BLE/IoT; generic "BLE device dashboard" for the portfolio.
- [ ] 9. **Security**: leaderboard anti-cheat, CSP headers, mod permissions, short security write-up.
- [ ] 10. **Accessibility + performance**: keyboard/screen reader support, Lighthouse score.
- Write a README for every portfolio piece (what, why, how).
