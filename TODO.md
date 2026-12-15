# dclol's blinker counter: to-do


## Dec 15: robbery.exe testing build (branch robbery-0.2-testing, not live)
- [x] Private testing build at /blinker/testing/: own save, own online rooms, no cloud sync or leaderboard writes; only mods and approved testers get in (run testers.sql)
- [x] Crate pickups and their labels show the city's risk price
- [x] Menu quick travel starts the game like Play solo does (check in a browser)
- [x] Every city map exported to vapor-city-map.json (tools/export-vapor-city-map.mjs)
- [x] Dedicated-server client: server address, prediction with corrections, smooth remote players, offline fallback to bots (testing/robbery-client.js, PROTOCOL.md, dev-server/)
- [x] Release name: 1.0 early alpha (testing build labels updated)
- [ ] UI and graphics overhaul (preview first): canvas GUI preview approved Dec 15 ("thats nice")
  - [x] Testing build: robbery.exe menus, phone and inventory restyled to the 1.0 look (title font everywhere, vaporwave Win95 windows, pop-open and press animations, click sounds)
  - [ ] Move the menus into the canvas GUI (in-game windows, drag-drop inventory, NPC dialogue menu)
  - [x] Testing build: inventory (I) is now an in-game window drawn in the game: springs open, drag items to sort, click to use or store, quick gun switch
  - [x] Testing build: Esc / L open MENU.EXE, an in-game menu with a tile for every robbery.exe screen
  - [x] Testing build: the page opens as the game (DCLOL boot, ROBBERY.EXE main menu, full-screen play) instead of the website
  - [ ] Still to move in-game: phone apps, shop, base storage, travel map, settings, and the screens the menu tiles open
- [x] Real gunshot sounds per gun type, bullet hits, ricochets, explosions (robbery.exe only)
- [x] Named updates in the changelog (robbery.exe … crews.exe, 1.0 = mechs.exe) plus a Coming next box (drugrunning.exe, clans.exe)
- [x] Bug list (bugs.txt): every item was already fixed on Dec 14; boxes ticked
- [x] NPC talk menu like BotW (testing build): civilians, clerks, mercs, dealers, fences, arms buyers, luxury dealer and base staff; services open from the menu
- [x] mechs.exe Armored Core mechs (testing build)
  - [x] Movement: thruster skating, Quick Boost (Shift), Assault Boost (hold Shift), flight (Space), EN bar with overheat, plumes, landing shake, sparks, incoming heavy-shot warning
  - [x] Four weapon slots (LMB, RMB, Q, R/G), soft lock, impact/stagger (testing build; loadouts are per mech until the terminal)
  - [x] Mech terminal at the base: parts, weapons, upgrades by level, regular vehicle upgrades (testing build)
- [ ] Talk menu for cops (as a cop), guards and the Hideout counter; dialogue trees and quests
- [ ] Separate robbery.exe from Vapor Frenzy and move it to the robbery-exe repo (made, private, empty); mobile
- [ ] Real game server on the Ubuntu PC (PM2, cloudflared, ufw)
- [ ] Rest of todo_list_claude_project.txt and todo_list_robbery.exe.md

## Dec 14, 10:49 AM (part 52)
- [x] Changelog in robbery.exe

## Dec 14, 10:37-10:48 AM (parts 50-51)
- [x] Gun given to one dealer goes to all dealers
- [x] Only leave houses/buildings through the entrance

## Dec 14, 10:23-10:25 AM (part 49)
- [x] More dealer + NPC upgrades
- [x] NPC craft + equip station (armory): all NPCs, low → high level gear, guns, vehicles for combat NPCs and dealers
- [x] Separate crew vehicles you buy for NPCs
- [x] Combat NPCs, dealers and civilians drive cars in the world
- [ ] Idea: per-NPC (not per-crew) loadouts; NPC traffic that follows lanes

## Dec 14, 10:21 AM (part 48)
- [x] Base NPCs walk too far from their spawns when not working

## Dec 14, 10:18 AM (part 47)
- [x] Separate maps inside houses, player bases and buildings (not the city map)

## Dec 14, 10:12 AM (part 46)
- [x] Mechs

## Dec 14, 10:02-10:07 AM (part 45)
- [x] Lots of high-level content (cap $1B): editor money makers, defenses, guard posts, staff, furniture; new stores, NPCs, vehicles; high-level upgrades
- [x] Cargo plane + truck with 400 cargo space
- [x] Steal-only high-level cars from special high-level (MEGA) raids
- [x] Coupe car class

## Dec 14, 9:59 AM (part 44)
- [x] Attack drones that fly around the base and kill enemies ($100k)

## Dec 14, 9:52 AM (part 43)
- [x] Base spawn point placeable: always spawn on the spot you choose

## Dec 14, 9:44-9:50 AM requests (parts 41-42)
- [x] Talk to the staff NPCs (not their placeables) to use + upgrade them
- [x] In-game inventory (I) with character stats, gun, items + base storage; in-game travel map (J); every robbery.exe menu runs in-game
- [x] Park owned vehicles in the base via the editor; drive in and out freely
- [x] Base editor works in-game (menu panel + phone app)

## Dec 14, 9:37-9:40 AM requests (part 40)
- [x] Base storage: 64 per crate, more crates = more room; separate weed / coke / gun / cargo / special item / item crates
- [x] Home fence (half price) + several fences in every city (full price)
- [x] More levels on all upgrades + more character upgrades
- [x] Editor dropdowns (money makers, defense, furniture, utilities), more placeables, Security team upgrade for more guards
- [x] Arms dealer in the base editor

## Dec 14, 9:22-9:30 AM requests (part 39)
- [x] All NPCs look like players and keep doing their jobs, in the base and outside
- [x] Test raid text showing during non-test raids at the base
- [x] Gunrunning dealer: sells crates + gunrunning gear, pries crates open for loot worth more
- [x] Base NPCs work constantly; guards guard outside raids too

## Chat moderation (code done: run online.sql)
- [x] `moderators` table: `user_id` (Discord account's Supabase user id), `added_by`, `added_at`
- [x] Only dclol's account can add/remove mods (RLS: owner id hard-coded in the policy)
- [x] Mod panel on the site (only shows for mods): add a mod by Discord username, remove a mod
- [x] `hidden` column on `messages`; mods can hide any message (RLS update policy: `exists (select 1 from moderators where user_id = auth.uid())`)
- [x] `bans` table; the chat insert policy refuses banned users; mods can ban/unban
- [x] Timeout (mute for X minutes) as a ban with an end time
- [x] Word filter in the `chat_guard` trigger
- [x] Report button for everyone; reports show in the mod panel

## Wednesday (Dec 16): re-check these (all patched Dec 14, 4 AM, part 35; verify on the live site)
- [x] Bug: Hideout button on the robbery.exe menu goes to shooter.exe. Fully separate shooter.exe from robbery.exe (part 39: Esc/☰ Menu → robbery menu, Leave button)
- [x] Bug: City map button does the same
- [x] Bug: Go to my base button does the same
- [x] Base caps: defenses max 1,000 units (each defense = 1 unit); furniture + money makers a separate cap of 100,000 units (each item = 1 unit); dealers + auto-harvesters don't count; dealers help defend the base
- [x] Show whether each vehicle works in a base
- [x] Vehicle storage room in the base: pick which vehicle to leave with or use inside the base
- [x] Bug: HUD says HIT CART even when the joint is selected (part 39: joint drawn in hand too)
- [x] Bug: crates are $5k in every zone; scale with zone risk, MAX RISK crates = $250k
- [x] Feature: teleporter in your base to travel to cities
- [x] Feature: small cars + motorcycles work inside the base
- [x] Bug: NPCs and items in your base still look like blocks in game and don't move around, harvest, deal or guard while you're there. Make Rosa/dealers/guards walk around, do their jobs and defend
- [x] Bug/feature: players must NOT share bases; every player in a session loads their own base
- [x] Feature: COKA, an auto-harvester for coke (does what Rosa does, but for coca → bricks → coke dealer)
- [x] Editor: hold-and-drag to place precisely, collision with walls and other furniture, copy + paste
- [x] Test raid: watch a practice raid on your own base with bots, keep sending more bots, end it whenever you want
- [x] Animations: carrying crates, Rosa/COKA harvesting, dealers doing deals
- [x] Lawyer NPC in your base
- [x] Hireable mercenaries: follow you, get in your vehicle, their gear + stats save, they level up and can be upgraded
- [x] Casino character: passive bonus for slot machines
- [x] Crypto character: passive bonus for crypto miners
- [x] Bug: Cargo Port map has no cargo and no buildings. Add port buildings (warehouses, cranes, offices, customs, fuel depot…) and lots of cargo zones
- [x] Bug: the minimap in Mega City takes up too much of the screen. Make it smaller, show where you are, and follow you
- [x] Feature: "Cargo dealer" NPC: goes out to find cargo, stores it, pries crates open, stores weapons/items it finds, sells low-value stuff, keeps crates in storage to sell later
- [x] **Gunrunning (planned update)**: make guns and sell them to special NPCs (big money) or other players; gunrunning menu, NPC and station; military base guards + military-style guards for player bases; gunrunning-only cargo; gunrunning-only vehicles kept in the base with your regular vehicles

## robbery.exe big list (Dec 14, 2:50 AM) — night build
- [x] In-game blinker counter dropdown in the game menu (quick blinkers mid-session) + a blinker lite mode (Dec 13, 11:57 PM)
- [x] Inventory on I: switch weapon, repair armor, see bag loot, carts + cargo, health status; Resident Evil style grid inventories
- [x] Car trunk inventory: stand by your car, press a key to open its cargo grid
- [x] More loot types with rarities (common to legendary, worth more)
- [x] Special rooms in houses/apartments with better loot (alarmed or locked, needs a lockpick)
- [x] Crafting: special carts (buffs) and special weapons (lost if dropped)
- [x] No gun while you're a civilian
- [x] Base guards don't see you unless you're in front of them; smoke bomb makes them forget you
- [x] More base defenses, more base items, more ways to make money, more cargo types
- [x] Motorcycles
- [x] Clans/gangs and gang warfare
- [x] More stores on the map
- [x] Multiple cities (different maps) + one giant map; leaving the map edge opens an interactive map selector (big city in the middle); cops get a 1-minute-cooldown button that blocks people from leaving
- [x] Hideout shop for special gear and raid items
- [x] Gun stats by gun/rarity/type/level: range + accuracy; gun levels 1-30 with fast XP for guns you can lose
- [x] Vehicle special abilities for escaping (speed boost, invisibility, stop other cars, oil slick…), better car = better ability
- [x] Safe cracking/house robbing only raises wanted level if a civilian sees you; civilians spawn in houses; killing a civilian in a house with the alarm off = cash bonus, alarm on = cops called
- [x] Cops can enter alarmed houses and the military base freely
- [x] Killing cops pays cash but raises wanted level
- [x] $10,000 upgrade: bag weight no longer slows you
- [x] Furniture in generated buildings by type + loot; more detailed 8-bit textures for all furniture and loot
- [x] Prestige after level 100: reset for a prestige tag + prestige skin; start with special upgrades/base items
- [ ] Update the capstone PDF
- [x] Placeable cover with HP (buy in shop, use indoors)
- [x] Every building bigger inside than outside (own map), keeping the building idea
- [x] Security guards never arrest; they kick you out of the house/raid
- [x] Police always spawn inside the police station
- [x] Cargo yards level 20+, own buildings; cargo is a physical item you carry to your trunk; rare cargo in houses; house cargo storage upgrade ($20k); pry cargo open for loot
- [x] House expansions into raidable map-size homes ($10k/20k/30k/40k/50k)
- [x] Slower basic cars + walk speed; cars faster by rarity
- [x] Endgame content past $100k: high-level raids, guns, skins
- [x] Grenades and throwables
- [x] Menu: jump straight to the interactive map; go straight home; leaving home lets you pick a map or raid (or back to the map you came from)
- [x] Vape Jet: add missiles, much more HP, 75% less damage from non-rocket guns (nothing else changed); cart / Geek Bar / regular jet skins
- [x] All aircraft expensive, 75% less damage from normal guns, faster than land vehicles, more cargo, can fly over the military base
- [x] Big cargo area map (enter from city) with 40+ crates worth $60-100k; regular cargo yards 15-20 crates at $5k each
- [x] Police station armory you can raid for good loot
- [x] Vehicle skins
- [x] A-10 (owner has it by default, $10M): untouchable up high, can go invisible, off radar
- [x] Lambo: fast, aircraft-level damage reduction incl. rockets, more trunk
- [x] Small houses stay small (no vehicles inside); big map-like houses allow small slow vehicles (Vespa, clown car)
- [x] Clown car (mini-Cooper-like, a bit faster than the Vespa, bigger trunk)
- [x] Balance every vehicle by rarity (common/uncommon/rare/epic/legendary/mythic/SUPER): trunk, speed, damage resistance
- [x] 50+ new land vehicles, 20 air, 10 sea (sea hidden from everyone until sea maps exist)
- [x] Armored truck ($10M): immune to damage, huge trunk
- [x] Police-only cars, guns and tools
- [x] Seamless city-to-city transitions
- [x] Weed grows while offline; carts in packs of 5/10/20 worth $5k/$10k/$20k; raw weed sells for 10% more; growing costs 5% of the price
- [x] $1M vaults: Cart Factory, bank, art gallery (all three become map-like)
- [x] Map-like buildings: apartments, big grocery stores, police station (smaller), art gallery, player homes via upgrades
- [x] Better base editor: exact grid placement, real textures on the grid, arrow keys to move/rotate (removing items refunds 100%: done)
- [x] Updated textures for base defenses, building contents and map to match the new style
- [x] Base guards always active (not just in raids), never shoot the owner, defend against cops (cops can enter player homes if you're criminal)
- [x] NPC raids on online players with raids on; menu indicator for raided / being raided now
- [x] Raiders can steal carts/weed (stations stay); random loot + low-to-high crates in raids
- [x] Dealers earn while offline; can be killed for an hour in raids; dealers walk the maps selling, can wear legendary gear they never lose, hardest bots; can't attack your own dealers; dealers travel to riskier maps for more money
- [x] Map risk levels: 4 main maps + the cargo area + a MAX RISK zone next to it (low any level / medium 10+ / high 20+ / max 50+), loot and buildings generated by risk; max risk can pay millions, mostly legendary, lots of hostile NPCs
- [x] Auto-harvester NPC (a woman character): harvests weed, packs carts, hands them to your home dealer; invulnerable, ignores raids; harvester + dealer upgrades
- [x] Cocaine dealing: pricier, much higher returns, its own dealers and harvesters
- [x] Dealer menu (pick which cart brand to sell) + harvester menu (weed strains that make better carts)
- [x] Christmas skins + limited-time Christmas map theme through New Year's; switch back Jan 2 (reminder set)
- [x] Loadout option: replace the cart with a joint (shorter cooldown, restores 100 HP, 2 s longer slowdown)
- [ ] Later: mobile app + standalone (Steam) versions of robbery.exe with crossplay + cross-save; game-style menus (start, loadout, editor, settings) with no shooter.exe; log in with website/Steam/Apple/Google accounts; browser version uses the same game + menu

## Later
- [x] Leaderboard (weekly + all-time, opt-in)
- [x] Website accounts (email + password sign up, log in, forgot/change password) as a no-Discord option
- [ ] Google login
- [x] Geek Bar / cart power-ups in Vapor Frenzy games (car modes, Pixel Duel modes, Snake Royale)
- [x] Advanced options in every editor
- [x] In-game moderation for the owner and mods (kick/ban from rooms, hide players) + in-game chat in Vapor Frenzy rooms
- [x] Music: favorite songs in VaporAmp; game soundtracks that play during Vapor Frenzy games
- [ ] Stream hub: OBS overlay + !blinkers bot
- [ ] Puffco Link: read and mirror a real device
- [ ] Donation links (Ko-fi / Cash App)
- [x] Track Racer: post lap times to an online leaderboard (laps.sql)
- [x] Track Racer: custom map editor (draw street/snow tracks, save and share them)
- [x] Pixel Duel: 2-player fencing platformer (sword/spear, 3 weapon heights, duck/jump, 5 maps, vs CPU + online rooms, PC/keyboard only)
- [x] **Track Racer: Bumper cars mode** (done: 5 arenas, W/S drive, Space boost, shrinking arena, first to 3) — arena maps, vs AI and online, goal is knocking each other off the map (last car standing / most knock-offs)
- [x] Pixel Duel v2: throwable swords (deflect + pick up), spears deflect, gun matches (slow shots, ricochet off the other gun), E shield, 3 armor, ←/→ to face
- [x] Bumper cars: "Bumper cars online" in the mode menu; optional auto-restart when you fall off (vs AI)
- [x] **Bumper cars leaderboard** (bump.sql): total points (round wins), bumps landed, and longest survival time; online board like the lap board
- [x] **Vapor Frenzy**: one game window for the multiplayer games (Racing, Bumper Cars, Pixel Duel, Track Editor) with tabs + mode buttons. Minesweeper and Neon Racer stay separate. Old version saved: branch backup-2026-12-13-before-vapor-frenzy and versions/2026-12-13/
- [x] Pixel Duel: map editor (blocks, platforms, spawns, background + colors, save 20, share codes, play vs CPU / online) and Endless mode on any map (auto-scroll, generated ground, fall behind = out)
- [x] Bumper cars: parked cars now get knocked back (less than moving ones); Arena editor (shape, size, grip, shrink on/off + start/time/smallest, colors, stars, posts + walls, save 20, share codes, vs AI + online)
- [x] **Vapor Frenzy full-screen tab** (done Dec 13): its own taskbar tab, whole screen, all controls moved into in-game menus, with a separate **Multiplayer** tab (online rooms for every mode) and **Custom** tab (editors + custom maps for every mode)
- [x] **Bump Royale** (done Dec 13): 16-player bumper cars vs AI or online, no shrinking arena, power-ups that spawn, random small obstacles that slow / block / freeze you for a few seconds
- [x] **Server map saving** (done Dec 13; your maps sync in your cloud save, official maps via maps.sql): custom tracks / arenas / duel maps saved to Supabase per account (sync across devices); owner-only "official maps" you can add to any game's built-in list for everyone
- [x] **Community maps** (done Dec 13, run maps.sql): anyone logged in can upload a map; it waits in a review queue until the owner approves it; then everyone can browse, play, see play counts and like/dislike; authors see pending/approved/rejected
- [ ] **New Vapor Frenzy modes** (after the 4:10 jobs), each with vs AI/CPU, online multiplayer and its own custom editor:
  - [x] Car Soccer (push a big ball into goals, 1v1 to 4v4)
  - [x] Tag / "It" (bump to pass It; whoever is It at time-up loses)
  - [x] King of the Hill (hold a moving zone for points)
  - [x] Pizza Delivery Rush (grab orders, deliver to houses, bump others to steal pizzas)
  - [x] Pixel Brawl (Pixel Duel with up to 4 fighters, free-for-all or teams)
  - [x] Capture the Flag (Pixel Duel, two bases)
  - [x] Lava Rise (Pixel Duel, vertical scroll, rising lava, last alive wins)
  - [x] Vapor Tron (neon light-cycles, trails, crash = out)
  - [x] Snake Royale (8–16 snakes, pellets, cut each other off)
  - [x] Pixel Tanks (top-down tanks, bouncing shots)
- [x] **shooter.exe** (done Dec 13; online leaderboard via sx.sql; bots don't drive cars): Vertix.io-style top-down shooter and the MAIN Vapor Frenzy game mode
  - Its own highlighted section in Vapor Frenzy (featured at the top of the menu, styled as the headline game)
  - WASD move + mouse aim/shoot (twin sticks on phones); ~6 classes (Sniper, Shotgun, SMG, Rocket, Pistol, bouncing Vapor Blaster) with different damage / fire rate / spread / range / reload
  - **Cars you can drive and shoot out of** (hop in/out with a key; drive with the bumper-car physics while aiming and shooting from the window; cars can be blown up)
  - **V = hit the cart**: plays a character-hitting-a-cart animation (vapor cloud), works while moving
  - Quick respawns, kill feed, kill streaks; modes: Free-for-All, Team Deathmatch, Zone + custom modes (host-set rules: score limit, time, classes allowed, health, speed, etc.)
  - ~20 hand-made/generated interesting maps, bigger maps with a follow camera
  - Same as the other games: bots, online rooms, custom map editor (incl. advanced options), community maps + official maps, account sync (stats saved to Discord/website accounts), chatroom integration (in-game chat), owner/mod moderation in rooms
  - [x] Loadout update (Dec 13): class / loadout / mode start screen, 2-3 guns + 3 tools per class, specials on Q, 3 unlockable classes (50 kills, 10 wins, 100 blinkers on Rip), 8 gun skins, detailed pixel guns
  - [ ] Idea: more skins, special for bots' cars, ranked mode
- [x] **shooter.exe round 3** (requested Dec 13, 5:49 PM; done Dec 13 night)
  - [x] Big team modes: 50v50 and 100v100 (bigger maps, bots fill; lighter drawing/network for that many players)
  - [x] Fill bots for online: when a match can't fill, add bots that look like real players named "unknown" (same name shown for players who aren't logged in)
  - [x] Sword class: fast melee, Q = dash that's faster than other dashes
  - [x] Hammer class: melee, more health than other classes, Q = shockwave
  - [x] Class info screen when you select a class: health, shield, speed, and each gun's damage / fire rate / range / mag / reload
  - [x] Rebalance the classes (not Owner Aimbot or the melee classes) so each one plays more differently and is fun
  - [x] Juggernaut mode: one giant Juggernaut with a huge health bar across the top of the screen; everyone else gets Vapor Blasters and 5 lives. 100,000 HP is far too much (the team would need thousands of hits), so scale it with the number of hunters (about 1,500 HP per hunter, e.g. 15,000 vs 10)
  - [x] Better pixel art for characters + selectable character skins for each class
  - [x] Random online matchmaking (Quick match) for every Vapor Frenzy mode, not just room codes
  - [x] Zombie mode: players team up against a horde of bot zombies
  - [x] Infection mode: players vs zombies (bot zombies, or players who get infected and join the zombie side)
- [x] **Lava Rise: Endless round 2** (done)
  - [x] Double jump
  - [x] No cooldown on the vape (Q smoke)
  - [x] Jump pads on the platforms
  - [x] Rare boss enemies with a lot more health
- [x] **Also done Dec 13 night**: online player count (everyone actively playing, logged in or not), run-over damage + SPLAT effect, car skins, owner-only Cart Car, cart smoke shows for other players, smoke bombs hide players, 2 classes unlocked by playing other games (Speed Demon, Neon Viper)
- [x] **Vapor Hell** bullet hell (Touhou-style) on the Games page: 5 stages, bosses with spell cards
- [x] PDFs: docs/Capstone guide - Dec 13 update.pdf, docs/shooter.exe class guide.pdf
- [x] Done already (Dec 13, 5:28 PM list): Pixel Duel punch when your sword is gone + Q vape smoke that slows enemies (shows you hitting the vape, moving or not); King of the Hill moving hill + easier knock-outs; Lava Rise Endless (gun vs endless sword enemies, healing, shield and other power-ups)
- [ ] **Blinker Showdown** (idea only): party mini-game, everyone holds a button for exactly 10.0 s without seeing the timer; closest wins
- [ ] **Webcam rip detector**: a camera pop-up that spots when you take a hit and logs it (start/stop timing, then count it like a normal rip). All processing stays in the browser; video is never uploaded. Plan: MediaPipe face + hand tracking (device near lips = rip timer runs) + a vapor-cloud check, or a Teachable Machine model trained on your own clips. Ask before saving anything.
- [ ] More games

## Added Dec 13 (round 3) — done
- [x] Leaderboard has its own page (taskbar), out of Concepts
- [x] Track Racer modes: Time trial · Race vs AI · Online race · Track editor
- [x] Race vs AI: 3 bots, 3 laps, countdown, positions, bumping; 10 wide Race tracks (win to unlock the next) + random tracks
- [x] Online race: 4-letter room codes, up to 8 players, host picks the track (levels, random, or their own), live ghost cars, results (Supabase Realtime, no tables)
- [x] Track editor: place/drag corners, road width, corner size, snow, live checks, autopilot test drive, save (30), share codes, play in any mode

## Added Dec 13 (round 2) — code done, run online.sql
- [x] Public profiles: click a name in chat or on the leaderboard (avatar, bio, blinker stats if they opted in)
- [x] Edit profile: display name, bio, "show my stats" (saved in the cloud, same on every device)
- [x] Settings sync: background, skins etc. already ride along with the stats save
- [x] Blinker leaderboard: Preset (10 s) vs Custom length, all-time vs this week, most blinkers vs longest rip
- [x] Anti-spam: +1 / quick-hit cooldown on the site AND a server time check (rips can't overlap, 400/day cap)
- [x] Custom blinker length range 5–20 s
- [x] About Me: bi pride flag + Switch 2 friend code slot (fill in `ABOUT.switchCode` in index.html)
- [x] 🖼 taskbar button hides all windows to look at the background (Esc or "Show windows" to come back)
- [x] Fill in the About Me section (intro + Switch 2 friend code)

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

- [x] **robbery.exe** (Dec 13 night): free-roam robbing mode in Vapor City (see CHANGELOG). Online leaderboard: rob.sql (run in Supabase Dec 13).
  - [ ] Ideas: heists with friends (bank vault needs 2 players), cop dispatch radio, more interiors, a garage to store vehicles, visiting other players' bases
- [x] Drift / handbrake (Space) for cars in every shooter.exe mode

- [ ] **robbery.exe raidable bases** (requested Dec 13, 11:25 PM)
  - [x] Raid toggle on your base (Raids tab: allow / block); [x] real players can raid it (rob_bases table, Dec 13)
  - [x] Base defenses you buy + place: Defense turret, Camera alarm, Reinforced wall, Guard post (they fight once online raids exist)
  - [x] Bigger inside than outside: the base is now 1280×960 with rooms behind a small garage door
  - [x] Raid board in the Hideout: 3 random rival gang bases (change every 10 min) with turrets + guards + an alarmed stash room; [x] real players' raid-enabled bases show on the board (Dec 13)
  - [ ] Rewards + protection rules: raiders steal part of the stash (cash, weed, carts), owner gets a warning, cooldown between raids on the same base

- [x] **robbery.exe character progression** (requested Dec 13, 11:27 PM; done 11:30 PM)
  - [x] Level cap of 100 (rebalance the XP curve so 100 is reachable with cargo / grow-op money)
  - [x] Bag limit starts at $20,000 and upgrades in steps up to $1,000,000
  - [x] More upgrades for characters (more levels for health / armor / speed / lockpick, plus new ones: e.g. stamina sprint, faster reload, more trunk space, cheaper seeds, faster grow time, better dealer prices, shorter jail time, cop: longer siren / bigger arrest bonus)
  - [x] Many more character skins for both criminals and cops (outfits, hats, masks, police uniforms), unlocked by level and money

- [x] **robbery.exe: robbable special guns** (Dec 13, 11:43 PM): 50 special guns with their own tiers (separate from the 100 shop guns), found in display cases / safes / the armory / rival bases; rarer tiers in more secure places; once stolen they're yours to equip
- [x] **robbery.exe: exotic car dealership**: a dealership building with exotic cars (supercars, hypercars, limited editions) you can steal off the showroom floor or lot; alarm + tracker, sell to a chop shop or keep them in your garage
- [x] **robbery.exe: security panels**: a hackable panel on the side of alarmed buildings (bank, gallery, jewelry, club, mall, mansion, casino, Cart Factory); hacking minigame (hold E / quick puzzle) disables that building's alarm zones + lasers for a while; failing trips the alarm; Hacker upgrade makes it faster
- [x] **robbery.exe: expandable base** (Dec 13, 11:45 PM): buy base expansions for more room (bigger map + more item slots, extra rooms/floors)
- [x] **robbery.exe: more base defense upgrades**: higher-tier turrets, laser grids, shock floors, steel doors that need breaching, more guard posts, a defense level for the whole base
- [x] **robbery.exe: more player health upgrades**: more max HP tiers, regen, armor plates, a revive kit
- [x] **robbery.exe: raiding tools**: breaching charges, lockpick/drill for steel doors, EMP to knock out turrets and cameras, a decoy, a hacking tool for base security
- [x] **robbery.exe: trading between players**: send money and items to another player (trade window where both sides confirm); needs server-side checks so nobody can fake items or cash (new SQL, run past Damien first)
- [x] **robbery.exe: special items + base storage**: rare, high-value items (special op guns, special loot, armor, health upgrades, etc.) that you store in a base storage locker. Carried ones drop when you die, so others can pick them up; stored ones are safe unless your base gets raided
- [x] **robbery.exe: ways to lose your wanted level** (Dec 13, 11:46 PM): e.g. hide in your base / the hideout, change outfit, a paint shop for your car, lie low out of sight until stars fade, or pay a fee on the phone
- [x] **robbery.exe: in-game phone (press Z)**: a popup phone menu with apps to buy things, sell things, lose your wanted level for a small fee, message other players, and open a full-screen map
- [x] **robbery.exe: sprint on Q** (Dec 13, 11:47 PM): hold Q to sprint (faster run, stamina bar); Q's current special needs a new key
- [x] **robbery.exe: arrest penalty by wanted level** (Dec 13, 11:50 PM): when arrested, a criminal loses a share of their bag based on stars. 1 star loses little to nothing, 5 stars loses the whole bag at once, and higher stars also bring bigger extra penalties (longer jail, a fine from saved cash, losing XP)
- [x] **robbery.exe: Most Wanted player**: the player who has killed the most civilians is marked Most Wanted, and every player sees them (on the map + a banner). While Most Wanted they can't go back to being a civilian, and safe zones don't protect them
- [x] **Clans**: basic clan system (create/join/leave, clan name + tag, members list, roles)
- [x] **Clans: shared clan base**: one base the whole clan can build, store items in and defend
- [x] **Clans: clan vehicles**: vehicles bought for the clan that any member can call
- [x] **robbery.exe: owner test panel** (Dec 13, 11:55 PM): owner-only (Damien's account, same owner check as chat moderation) dev menu with aim assist / aimbot toggles and a picker to give yourself any special item, gun, vehicle or cash for testing. Hidden and disabled for everyone else, and test-spawned items/cash don't count toward leaderboards
- [x] **robbery.exe: raid lives** (Dec 13, 11:56 PM): in raids, base guards and turrets don't arrest you; you just die and respawn at the raid entrance, with 3 lives to finish the raid (show lives on the HUD; lose all 3 and the raid fails, back to the city, no jail)
- [x] **Auto-updating changelog popup** (done Dec 13): new entries go in rob/clog.json with a game tag; popup only shows games you've opened; first visit to a game stays quiet

## At the end (after everything else)
- [ ] **My own game server** for online play, so big battles aren't limited to 10 real players. Right now online games run through Supabase Realtime (free plan: about 100 messages a second and 200 connections for the whole site), which is why 50 v 50 / 100 v 100 are capped at 10 real players. Plan: a small Node.js + WebSocket server (Fly.io / Railway / a VPS) that runs the match itself (server-authoritative), sends each player only what's near them, and packs updates into binary; keep Supabase for accounts, saves and leaderboards. Then raise the cap to 100 / 200.

