# dclol's blinker counter: what's built (as of Dec 13, 2026)
Live: https://damiencard243.github.io/blinker/ · Repo: damiencard243/blinker · Single file: index.html (HTML + CSS + JS)

## Core
- Win95 / vaporwave look, taskbar pages (Home, Rip, Stats, Shelf, Geek Bar, Puffco, Extras, Settings, Concepts, Games), maximize/fullscreen windows.
- Cart counter: heating cart, hold-to-rip, 2s/5s presets, auto-rip timer, smoke tiers at 5/10/15/20s, Ultra Haze full-screen pixel smoke, 500-hit oil level.
- Cart skins: Vapor, Classic 510, Gold, White AIO. Geek Bar page. Puffco page: profiles, temps, session timer, boost, stealth, lantern; Peak Pro skins (Onyx, Plasma, Glacier, Daybreak) and Core (Black, Pine).
- Background themes in Settings: Vapor sunset, Midnight purple, Teal grid, Mall pink, Win95 teal (saved with your other settings).
- Pixel dancing man, Concepts page (About Me in progress: bi flag + Switch 2 friend code slot), 🖼 show-background button, Homepage with Chat / Account / Stream / Donate boxes.

## shooter.exe (the main Vapor Frenzy mode)
- Its own highlighted **🔫 SHOOTER.EXE · MAIN MODE** tab, first in the Vapor Frenzy menu (quick play buttons, stats), plus entries in Play / Multiplayer / Custom.
- Top-down arena shooter: WASD move, mouse aim, click/hold to shoot, R reload, 1-6 pick a class (changes on your next life); phones: left side moves, right side aims + shoots, buttons for reload / hit cart / car.
- 6 classes: Triggerman (rifle), Shotgun (8 pellets), Sniper, Spray N' Pray (SMG), Rocketeer (splash), Vapor Blaster (bouncing shots).
- **V = hit your cart**: your character lifts a cart and blows a vapor cloud (works while moving, heals a little).
- **Cars**: E to get in/out, W/S/A/D drive, keep aiming + shooting out the window, run people over, cars take damage and explode, respawn after 12 s.
- Modes: Free-for-All, Team Deathmatch, Zone; **custom rules** (score to win, time limit, health %, move speed, cars on/off, power-ups on/off, friendly fire, which classes are allowed).
- 20 generated maps (Neon Arena, Mall Rats, Rooftops, Vapor Maze, Crossfire, Ring Road, Islands, Parking Lot, Food Court, Arcade, Dead Mall, Glitch City, Neon Labyrinth, Sunset Pillars, Bowl, Chrome Yard, Synth Highway, Pixel Garden, Blinker Bunker, Vaporwave Plaza), follow camera.
- Respawns, kill feed, kill streaks (Killing Spree → Blinker Legend), health regen, Geek Bar (speed) + cart (+40 HP) power-ups.
- 0-11 bots (easy/normal/hard) that path around walls, aim and use the zone; online rooms up to 12 (host fills with bots, picks the map/mode/rules; everyone decides hits on themselves); room chat + moderation work here too.
- Map editor: walls, spawns, cars, zone, 4 sizes, colors, remix a generated map, advanced options, save 20, share codes, community upload + official maps.
- **V hits your cart: +30 HP** (6 s cooldown, shown in the HUD; bots use it when hurt). Cart power-ups give +40 HP.
- Characters are now little top-down pixel men (hair, shirt in your color, arms holding your gun, walking legs); the owner wears a gold crown.
- **Owner Aimbot** class (key 7), only for the site owner's account: Spray N' Pray stats, but every bullet homes straight into the nearest enemy. Hitting your cart (V) or grabbing a cart as Owner Aimbot: +100 HP and a +100 shield (cyan ring, soaks damage first). Other players' games only accept it from the owner's account.
- **Online shooter.exe leaderboard**: your kills in each match post automatically when you're logged in (best match per player, top 10) under Leaderboards and on the shooter.exe tab, plus the High Scores window (sx.sql).
- Your kills / deaths / wins / best streak and class choice save to your account. Own soundtrack: Trigger Happy FM.
- **Loadout screen** (Dec 13): opening shooter.exe (▶ PLAY: CLASS, LOADOUT + MODES, or L / the LOADOUT button in game) shows one screen with 3 columns: class, loadout (gun with a big preview + stat bars, tool, special, gun skin) and mode (vs bots / online / map editor, FFA / TDM / Zone, map, bots, custom rules, PLAY). Changing it mid-match applies on your next life.
- **Several guns per class** (2-3 each, 26 total; e.g. Triggerman: Vapor AR / Burst Carbine / Mall Marksman; Sniper: Bolt / Pixel Pierce (goes through players) / Quick Scope; Rocketeer: Rocket Tube / Grenade Launcher / Mini Rockets) and **more detailed pixel guns** (stocks, mags, drums, scopes, launcher tubes, glowing parts; dual pistols/uzis).
- **Tools (F or right-click, 3 per class, pick 1)**: Vape Grenade, Med Cart (+50 HP), Pop-up Wall (6 s), Dash, Smoke Bomb (slows enemies), Blinker Mine, Juice Cloud (heals you + team).
- **Specials (Q when the meter is full; fills over time and +25 per kill)**, Splatoon-style, one per class: Bullet Storm, Rush, Railgun (3 shots through walls), Vapor Fog, Airstrike, Bounce Nova, Juice Rain, Glitch Out (teleport + invisible), Hotbox, Lockdown (owner).
- **Unlockable classes**: Juicer (50 kills), Glitch (10 wins), and **Blinker Master** for taking 100 blinkers on the Rip tab. **Gun skins**: Stock, Gold (25 kills), Vaporwave (50), Chrome (100), Galaxy (200), Toxic (5 wins), Diamond (25 wins), Blinker (100 blinkers). The owner has everything. Unlock pop-ups in game; loadouts per class save to your account.
- Online: everyone sees your class, gun, skin, tools and specials (grenades, walls, clouds, mines, airstrikes, nova, lockdown, ghosting). Bots use their tools and specials too.
- **Round 3 (Dec 13 night)**: melee classes **Blade Runner** (Neon Katana / Twin Daggers, slashes cut bullets, Q Zip Dash every 2.5 s) and **Hammer Time** (180 HP, knockback hammers, Q Shockwave every 6 s); **Speed Demon** (unlock: 10 min of car games; Q Turbo) and **Neon Viper** (unlock: 10 min of Tron / Snake; Q Neon Trail). Every class rebalanced with its own health + passive (see docs/shooter.exe class guide.pdf). Class info panel with health / shield / speed / DPS and full gun stats. Redrawn pixel men, 8 character skins, 7 car skins incl. the owner-only **Cart Car**.
- New modes: **Juggernaut** (1,500 HP per hunter, giant health bar, hunters get Vapor Blasters + 5 lives), **Zombies** (waves), **Infection**, **50 v 50** and **100 v 100** on generated battlefields. Online rooms fill with bots named "unknown"; logged-out players show as "unknown".
- Run-overs do up to ~95 damage with knockback + SPLAT; cart (V) smoke shows for everyone; smoke bombs hide players inside them.
- **Big online battles**: 50 v 50 and 100 v 100 online are capped at **10 real players** (bots fill the other 90 / 190 spots). The room and the mode info explain why: the free real-time service allows about 100 messages a second for the whole site and every player sends several a second. If more than 10 are in the room, the first 10 play and the rest get the explanation. Quick match buttons for both big modes (starts after 45 s or at 10 players).
- Vapor Frenzy menu: **⚡ Quick match** (random matchmaking) for every online mode and a live "N playing now" counter (Supabase presence). Time played in each game type is saved (for unlocks).
- Performance: 200-player matches went from ~25 to ~47 fps (rules lookup no longer copies an object, reused pathfinding buffers, culling, batched shots, packed bot updates).

## robbery.exe (new special shooter.exe mode, Dec 13 night)
- Its own highlighted **💰 ROBBERY.EXE · NEW SPECIAL MODE** tab in the Vapor Frenzy menu (and a button on the loadout screen).
- Free-roam **Vapor City**: roads, parks, parking lots, a residential area (houses), downtown (Bank, Art Gallery, Jewelry Store, Nightclub, Electronics Mall, Vape Shop, Gas Station, Pawn Shop), the Police Station, the Criminal Hideout, the Your Base garage and a fenced **Military Base** (soldiers, tanks, a helicopter, the Military Armory). Minimap.
- Small maps: Hideout, Police Station and Your Base lead into the city when you walk off the edge; every building door (E) loads its own small map with loot, guards, safes, the bank vault, the gallery's laser alarm and the armory crates. Loot restocks after 3 minutes.
- **Criminal** and **Cop** classes with 10 guns each, unlocked with money + levels (the Military Minigun is stolen from the armory).
- Money + XP + levels per side, separate from the other shooter.exe modes. Criminals fill a bag and cash in at the Hideout or a base Vault; wanted stars bring NPC police. Cops get NPC robbers to chase.
- **Arrests**: when the law shoots a criminal they go DOWN for 7 s; a cop (or NPC police) cuffs them: 15 s in jail, bag lost, stars reset; the cop gets $150 + $100 per star + half the loot. Tasers stun.
- Upgrades: Health, Armor, Bag size / Cuff speed, Sneakers, Lockpick / Taser time.
- Vehicles: Street Car, Sports Car, Vespa, Getaway Van, Police Car, SWAT Truck, Tank (cannon), Helicopter (flies over buildings, minigun). Buy your own and press C to have it delivered.
- **Home base editor**: buy + place walls, crates, sofas, plants, rugs, neon signs, arcade machines, beds, TVs, a hot tub, a gold statue, a Vault (cash in at home) and a Gun rack (refill + heal).
- The robbery.exe menu shows your character, money, level / XP bar, equipped loadout (gun, tool, special, vehicle) and upgrade levels.
- Online: free-roam rooms (up to 10 players, quick match); real players see each other in the same area; cuffs, arrests, loot and called vehicles are shared. Police, guards, soldiers, civilians and NPC robbers are local to each player.
- Leaderboard: your totals per side, the people in your room, and an online board (rob.sql, run Dec 13).
- **robbery.exe update**: criminals now spawn as a **civilian** on the street by the hideout (police ignore you) and press **E** (or start robbing / shooting) to become a criminal; jail or death makes you a civilian again. Fewer police bots (1 per wanted star, max 5), and police **and guards walk over and cuff you** when you're down. Cops no longer see criminals on their map: **H = siren** shows every criminal out on the street for 5 s (not ones inside buildings; 30 s cooldown; criminals get warned). **Alarms**: red alarm zones in the bank vault, jewelry displays, gallery, armory, nightclub + mall safes, plus the whole military base; stepping in or cracking a safe / vault / painting sets off a 30 s alarm (siren sound, red flashing, guards attack, wanted stars up) and the building flashes on every cop's map. Half the civilians are armed and shoot criminals who come close. Soldiers stay inside the military base.
- **Drift / handbrake for every shooter.exe car: hold Space while driving** (tighter turns, the car slides, tire marks + smoke). Phone: DRIFT button.

## Vapor Hell (Games page)
- Touhou-style bullet hell: 5 stages (Mall Rats, Neon Highway, Geek Bar Garden, Puffco Peak, Vapor Void), fairy waves, bosses with 3-4 named spell cards each, focus mode (Shift) with a 2 px hitbox, vape bombs, power-ups, grazing, stage unlocks + best score saved. Phone: drag to move.
- Lava Rise Endless: double jump, no vape cooldown, jump pads, rare Lava Bosses (6+ HP, +60 points).

## Vapor Frenzy tab (full screen)
- Vapor Frenzy has its own taskbar tab and fills the whole screen. In-game menu (☰ Menu or Esc): Play (time trial, race vs AI, bumper cars vs AI, Pixel Duel vs CPU), Multiplayer (online race, bumper cars, Pixel Duel rooms), Custom (track, arena and duel map editors, play your own maps), Leaderboards. ⚙ Options (or O) opens a side panel with every setting for the current mode (track/level/arena/map, difficulty, weapon, endless, auto-restart, room codes, editor tools). The menu pauses offline games. Minesweeper and Neon Racer stay on the Games page.
- **Bump Royale** (Bumper Cars): 16 cars on big zoomed-out arenas (Royale Bowl, Mega Plaza, Donut XL, Ice Rink XL), no shrinking. Power-ups spawn over time: Speed, Giant (bigger, heavier, hits harder), Shield, Shockwave (blasts nearby cars away), +3 Boosts. Traps pop up after a 1 s blink: oil (slow + slippery), ice (freezes you 1.3 s), barriers (block you for a few seconds). Last car standing wins the round, first to 2; after 100 s the car closest to the middle wins. vs 15 bots, or online rooms of up to 16 where the host can fill empty spots with bots (host spawns power-ups/traps and runs the bots for everyone).
- **Community maps** (maps.sql): Vapor Frenzy menu → Community. Logged-in players upload their tracks, bumper arenas and Pixel Duel maps; uploads wait in the owner's review queue (Try it / Approve / Reject with a reason / Unpublish). Approved maps: browse per game (top rated, newest, most played), Play (copies it into your maps so it also works in online rooms), 👍/👎 one vote per account, play counts (rate-limited). Authors see pending / approved / rejected + reason. The owner can make any approved map ✪ official: it shows in that game's built-in list for everyone. Your own custom maps already sync between devices in your cloud save.
- **Party car modes** (same W/S/A/D + Space boost controls, walled fields so nobody falls off; each has vs AI, online rooms up to 8 with bots filling, a field editor, share codes and community upload):
  - **Car Soccer**: push a giant ball into the other goal, 1v1 to 4v4, first to 5 or most after 3:00. Pitches: Neon Pitch, Pillar Park, Ice Cup.
  - **Tag**: bump someone to pass IT; whoever is IT when the 45 s round ends loses it; 3 rounds, fewest losses wins (IT is a little faster; no tag-backs for 1.6 s).
  - **King of the Hill**: the hill physically glides around the field between the hill points (speeding up over time), so you have to keep driving to stay in it alone and score (contested = nobody scores); cars get knocked about twice as far in this mode, so ram them out; first to 30.
  - **Pizza Delivery Rush**: grab up to 3 pizzas at the shop, deliver them to your green houses (arrow points the way), ram other cars hard to steal one; first to 8 or most after 2:30.
  - Field editor (Custom tab): posts, walls, grip, colors, plus goal size (soccer), up to 6 hills (KOTH), shop + up to 8 houses (pizza); save 20 per mode.
- **Vapor Tron** (light-cycles; your trail is a wall; last rider wins, first to 3) and **Snake Royale** (up to 16 snakes, pellets make you grow, dead snakes turn into food, last alive or longest after 2:00 wins, first to 2): 80×60 neon grid, 1–15 bots (easy/normal/hard), online rooms up to 16 (host runs the game, bots fill), arrow keys/WASD or swipe/buttons, grid map editor (paint walls, brush size, colors, save 20, share codes, community upload). Maps: Open Grid, Pillars, Crossroads / Open Pit, Islands, Four Rooms.
- **Pixel Tanks**: top-down tanks (W/S drive, A/D turn, Space or FIRE shoots a shell that bounces off walls twice), 3 hits and you're out, last tank wins the round, first to 3. Arenas: Bunker, Maze Yard, Ice Base. vs bots, online up to 8 (host decides hits), arena editor + community upload.
- **Lava Rise: Endless** (vs CPU, PC): you get a fast gun and 5 armor and climb forever while the lava rises; endless sword/spear "lava goons" keep spawning on the platforms above (more and tougher over time); armor slowly heals when you aren't hit; power-ups: Geek Bar (speed + higher jumps), cart (+1 armor), shield (+2 extra armor), heart (full heal). Score = height climbed + 10 per kill; your best is saved.
- **Pixel Duel: punch + vape smoke**: threw your sword? you punch instead (works like the sword, shorter reach). **Q** = hit your vape (animation plays while you move or stand still) and blow a smoke cloud in front of you for 4.5 s that slows enemies inside it (run + jump); 7 s cooldown. CPUs use it too; synced online.
- **Pixel Duel modes** (PC, all use the Pixel Duel map editor maps): **Pixel Brawl** (3-4 fighters free-for-all or 2v2 teams, last team standing wins the round, first to 3), **Lava Rise** (2-4 fighters, the lava keeps rising faster, climb generated platforms, last alive wins, first to 3), **Capture the Flag** (1v1 or 2v2 on a map 3 screens wide with a follow camera, grab their flag and bring it home while yours is home, dropped flags can be returned, respawn after 2.5 s, first to 3). vs CPU and online rooms of 2-4 players.
- **Geek Bar + cart power-ups** across Vapor Frenzy: in bumper cars, Bump Royale and all party car modes a Geek Bar (speed rush with a pink vapor trail, refills boost) or a cart (heavy + short shield; in Pixel Tanks: rapid fire) spawns every few seconds; in Pixel Duel / Brawl / Lava Rise / CTF a Geek Bar gives speed + higher jumps for 5 s and a cart repairs 1 armor; in Snake Royale golden cart pellets are worth +6. Synced in online rooms (the host spawns them).
- **⚙ Advanced options in every editor** (saved with the map, shared with codes, community uploads and online rooms): track editor (laps per race, grip, speed), arena editor (rounds to win, car speed, boost cooldown, knock-back, number of bots, power-ups on/off), party field editor (score to win, time limit, car speed, knock-back, power-ups), Pixel Duel map editor (gravity, jump height, run speed, points to win, lava speed, power-ups), grid editor (game speed, rounds to win, snake start length, pellet amount). Reset to defaults button.
- **In-game chat + moderation** in Vapor Frenzy: 💬 Chat button (or T) opens a chat panel over the game with a **Room** tab (talk to everyone in your online room; messages also pop up over the game when the panel is closed; Mute button) and a **Site chatroom** tab (the homepage chatroom, with all its mod tools). Owner and mods see **Kick** (removes a player from the room; they can't rejoin it for 10 min) and **Ban…** (opens their profile for timeouts and bans) next to players in every room list and on room chat lines. Banned players can't join online rooms or use room chat. (Kicks are checked against the mod list on each player's screen; bans are enforced by the server.)

## Accounts
- Log in with Discord OR a website account (email + password: sign up with a display name, confirm by email, log in, forgot password reset link, change password). Both save your whole save (stats, game progress, unlocks, custom tracks/arenas/duel maps, settings, Twitch channel) to the cloud.

## Lite mode
- First visit asks: Full site or Lite (recommends Lite on Kindle/Silk and low-memory devices). Lite = cart + Geek Bar only, flat background, no music autoplay, screensaver, dancer or desktop icons. Switch back with "Full site" on the taskbar, or Settings > Lite mode.
- Older-browser safety: removed ?. and ?? syntax, CSS fallbacks for inset / aspect-ratio / overflow clip.

## Music
- ☆/★ favorite any song in VaporAmp (saved to your account); "Shuffle my ★ favorites only" makes next/previous and the random song on startup use only your favorites.
- 6 new Vapor Frenzy game soundtracks (Frenzy Menu, Turbo Lap, Bumper Brawl, Pixel Steel, Neon Grid, Party Rush): each game plays its own track while you're in the Vapor Frenzy tab, then your song comes back when you leave. Toggle: "Game soundtracks in Vapor Frenzy" in VaporAmp.
- VaporAmp: 18 chiptune / vaporwave songs synthesized live with the Web Audio API.
- Autoplays after the first click, loops, Music on/off; picks a random song every time the site opens.

## Accounts & online (Supabase + Discord login)
- Discord OAuth login, cloud save sync (saves table), profiles with display names.
- Live chatroom (messages table, realtime, 3 s slow mode, server-set names).
- Leaderboard page in the taskbar (blinkers: preset vs custom, all-time/week).
- Online games leaderboard (scores table, server-set names, RLS). SQL in scores.sql.
- Public profiles + Edit profile (name, bio, opt-in stats). Blinker leaderboard (Preset 10 s vs Custom, all-time/week, blinkers/longest) from a `rips` table.
- Anti-spam: site cooldown on +1 / quick hits, plus a server trigger that refuses overlapping rips (400/day cap). Blinker length 5–20 s.
- Chat moderation: owner + mods (MOD/OWNER badges), hide messages, timeouts and bans, word filter, report button, Mod panel. SQL in online.sql.

## Games
- Minesweeper (pixel art) and Neon Racer (dodger): single-player, their own windows.
- **Vapor Frenzy**: one window for the multiplayer games, with tabs: Racing (Time trial / vs AI / Online), Bumper Cars (vs AI / Online), Pixel Duel (vs CPU / Online), Track Editor. Switching tabs pauses the other game and leaves any online room.
- Bumper cars: every hit shoves the other car even if it was parked (a knock-back that fades, slower on ice). Arena editor: pick shape, size, grip, whether/when/how fast/how small the arena shrinks, floor/edge/space colors, stars; place round posts and draw walls that cars bounce off; save up to 20, share codes, play vs AI or online (the host's arena is sent to everyone).
- Bumper cars leaderboard: points (round wins), bumps landed, longest survival; vs AI and online boards, under the game and on the Leaderboard page (bump.sql).
- Pixel Duel map editor (draw blocks and jump-through platforms, erase, place P1/P2 spawns, pick background + sky/ground/scenery colors, save up to 20, share codes) and Endless mode for every map (screen auto-scrolls and speeds up, new ground with pits, crates and platforms keeps generating in the map's style, fall behind the left edge = out). Custom maps and Endless work vs CPU and online (the host's map is sent to the guest; both get the same generated ground).
- Pixel Duel v2: Space throws your sword (bounces off blades and shields, then walk over it to pick it up; a sword lost in a pit respawns at your spawn), spears deflect thrown swords, Gun option makes a gun match for both players (slow shots; a bullet hitting the other gun at its height ricochets back), E = shield (front only, 1.5 s), 3 armor each, ←/→ choose which way you face. Works vs CPU and online.
- Pixel Duel: two pixel fencers, WASD to move/jump/duck, ↑/↓ for weapon height (high/mid/low; same height = parry), sword (quick) or spear (long), 5 maps (Dojo, Rooftops, Vapor Bridge, Mall, Neon Tower) with pits, first to 5. vs CPU (Easy/Normal/Hard) or online 2-player rooms. PC with keyboard only.
- Track Racer: two-key steering, auto cornering slowdown, walls, lap times, Street & Snow maps, Random track generator, difficulty (Chill 0.7× / Normal / Fast 1.3× / Insane 1.65×), Space / BRK brake, best laps per map + difficulty.
- Track Racer levels: 10 Street + 10 Snow hand-made tracks, level picker, par time per level (beat it to unlock the next), best lap per level + difficulty. Snow gets slipperier as you go.
- Track Racer random tracks: corners joined by straights, smooth curves, a straight at the start line; every track is test-driven by an autopilot before you get it.
- Track Racer modes: Time trial, Race vs AI (3 bots, 3 laps, 10 Race tracks that unlock by winning, random races), Online race (room codes, up to 8, live cars via Supabase Realtime), Track editor (draw, test, save, share codes). Online best laps per track + difficulty (Time trial laps post automatically when logged in; top 10 under the track and on the Leaderboard page; server floor = 60% of the autopilot lap, so impossible times are refused; SQL in laps.sql). Bumper cars mode (5 arenas: Pit Stop, Ice Disc, Crossroads, Donut, Twin Pads; W forward / S reverse / A-D steer / Space boost; last car on the arena wins the round, first to 3; arena shrinks after 25 s; vs 3 bots or "Bumper cars online"; optional auto-restart when you fall off vs AI). Car collisions in AI and online races: bumps trade momentum, side hits twist you, sparks.
- High Scores window: local top 5 + online top 10 per game (best run per Discord player).
- The keyboard goes only to the game window you last clicked (yellow outline).

## Learning material
- PDFs: How it was made, HTML tutorial, Python tutorial, 25-page Capstone guide; tutorial code (mini-blinker.html, pygame version + tests).

## Plan
Old version kept at versions/2026-12-13/ and branch backup-2026-12-13-before-vapor-frenzy.
See TODO.md (moderation, Patreon, Discord server bot, skill roadmap).
