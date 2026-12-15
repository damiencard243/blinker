# robbery.exe online protocol (testing build)

This is how the testing build talks to a dedicated game server. The client is
`testing/robbery-client.js`. A small server that follows this protocol is in
`testing/dev-server/` (for testing on your own computer only).

The client is **off** unless a server address is set. Set it with
`?server=wss://your.server` in the testing page's address (it is remembered in
`localStorage` as `rob-server-url`). Clear it with
`localStorage.removeItem('rob-server-url')`.

## Connecting

- Library: Colyseus **0.15** (client loaded from unpkg when needed). The server
  must run the same major version.
- Before joining, the client calls `GET /health` (3 s timeout). If that fails, it
  shows **Server Offline — Play vs Bots** and the game carries on with bots.
- Room name: `robbery`. Join options:

| field | meaning |
|---|---|
| `name` | display name |
| `accountId` | Supabase user id, or empty when logged out |
| `role` | `criminal` or `cop` |
| `city` | city key (`vc`, `nb`, `cc`, `gh`, `mx`, `cp`, `mega`); rooms are split by city |
| `area` | current area id (`''` is the street; buildings have their own id) |
| `build` | always `testing` for now |

- If the connection drops, the client tries `reconnect()` for 15 s. The dev
  server keeps the seat for 20 s.

## Room state (sent by the server about 20 times a second)

`state.players` is a map of session id → player:

| field | type | meaning |
|---|---|---|
| `id` | string | session id |
| `name` | string | |
| `role` | string | `criminal` / `cop` |
| `area` | string | area the player is in; other players only see people in their own area |
| `x`, `y`, `a` | number | position and aim angle |
| `hp` | number | |
| `car` | int16 | car index, `-1` on foot |
| `bag` | number | cash carried |
| `stars` | uint8 | wanted level |
| `seq` | uint32 | last input the server applied |
| `dead` | boolean | |

`state.city` (string) and `state.tick` (uint32) are also sent.

Remote players are drawn 100 ms in the past, between the two snapshots around
that time, so movement looks smooth even when snapshots arrive unevenly.

## Client → server messages

| type | data | when |
|---|---|---|
| `input` | `seq, t, mx, my, a, sprint, x, y, area, car, bag, stars, hp, dead` | 30 times a second |
| `shot` | `x, y, a, cl, g, s, tm, r` | every shot the local player fires |
| `reload` / `tool` / `vehicle` / `cart` / `phone` | anything | reserved; the dev server passes them on to players in the same area |
| `req` | `rid, kind, data` | a request that wants an answer (`res` with the same `rid`) |

The game still moves the local player itself (client-side prediction). The
server checks each `input`. When a position looks impossible it answers with
`corr`, and the client eases the player to the server's position.

## Server → client messages

| type | data | meaning |
|---|---|---|
| `shot` | `by, x, y, a, cl, g, s, tm, r` | another player's shot. Drawn only: it can't hurt anyone, so damage is never counted twice |
| `hit` | `target, dmg, by, kind` | the server decided this player was hit. The client applies the damage to its own player |
| `corr` | `seq, x, y` | the server's position for input `seq`. The client corrects if it is off by 24 px or more |
| `notice` | `text` | short message shown in the game |
| `res` | `rid, ok, data` | answer to a `req` |

Requests the dev server knows: `ping`, `who`.

## HTTP

| path | returns |
|---|---|
| `GET /health` | `{ ok, version, players }` |
| `GET /leaderboard` | `[{ name, money }]`, most money first (dev server: in memory only) |

## What the dev server does not do yet

It trusts what players send, ignores walls when it checks hits, has no cops AI,
heists or saves, and forgets the leaderboard when it stops. The real server on
your Linux PC should load `vapor-city-map.json` (made by
`tools/export-vapor-city-map.mjs`) for walls and doors.
