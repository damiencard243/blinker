/* robbery.exe dev server: a small Colyseus 0.15 server for testing online play
   on your own computer. It follows testing/PROTOCOL.md. It is NOT the real game
   server: it trusts what players send, ignores walls when checking hits, and
   keeps the leaderboard in memory only.
   Run:  npm install  then  npm start   (listens on PORT, default 2567) */
const http = require('http');
const express = require('express');
const { Server, Room } = require('colyseus');
const { WebSocketTransport } = require('@colyseus/ws-transport');
const { Schema, MapSchema, defineTypes } = require('@colyseus/schema');

const VERSION = 'dev-0.1';
const PORT = +process.env.PORT || 2567;

class RobPlayer extends Schema {}
defineTypes(RobPlayer, {
  id: 'string', name: 'string', role: 'string', area: 'string',
  x: 'number', y: 'number', a: 'number', hp: 'number', car: 'int16',
  bag: 'number', stars: 'uint8', seq: 'uint32', dead: 'boolean'
});
class RobState extends Schema {
  constructor() { super(); this.players = new MapSchema(); this.city = 'vc'; this.tick = 0; }
}
defineTypes(RobState, { players: { map: RobPlayer }, city: 'string', tick: 'uint32' });

const best = new Map(); // accountId or name -> { name, money }
const clean = (v, n = 24) => String(v == null ? '' : v).replace(/[^\w .\-]/g, '').slice(0, n);
const num = (v, lo, hi, d = 0) => { v = +v; return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
const MAXSTEP = 40; // px a player may move between two inputs before the server corrects them

class RobberyRoom extends Room {
  onCreate(opt) {
    this.maxClients = 32;
    this.setState(new RobState());
    this.state.city = clean(opt.city || 'vc', 8);
    this.setPatchRate(50); // 20 snapshots a second
    this.setSimulationInterval(() => { this.state.tick++; }, 50);

    this.onMessage('input', (client, m) => {
      const p = this.state.players.get(client.sessionId); if (!p || !m) return;
      const x = num(m.x, -50, 7000, p.x), y = num(m.y, -50, 5000, p.y);
      const sameArea = clean(m.area, 32) === p.area;
      const jump = Math.hypot(x - p.x, y - p.y);
      if (sameArea && p.seq && jump > MAXSTEP * Math.max(1, (num(m.seq, 0, 4e9) - p.seq))) {
        client.send('corr', { seq: m.seq | 0, x: p.x, y: p.y });
      } else { p.x = x; p.y = y; }
      p.seq = num(m.seq, 0, 4e9) >>> 0;
      p.area = clean(m.area, 32); p.a = num(m.a, -7, 7);
      p.car = num(m.car, -1, 999, -1) | 0; p.hp = num(m.hp, 0, 9999, 100);
      p.stars = num(m.stars, 0, 6) | 0; p.dead = !!m.dead;
      p.bag = num(m.bag, 0, 1e12);
      const key = p.acct || p.name, b = best.get(key);
      if (!b || p.bag > b.money) best.set(key, { name: p.name, money: Math.floor(p.bag) });
    });

    this.onMessage('shot', (client, m) => {
      const p = this.state.players.get(client.sessionId); if (!p || !m || p.dead) return;
      const shot = { by: client.sessionId, x: num(m.x, -50, 7000), y: num(m.y, -50, 5000), a: num(m.a, -7, 7),
        cl: num(m.cl, 0, 99) | 0, g: num(m.g, 0, 99) | 0, s: num(m.s, 0, 4e9) >>> 0, tm: num(m.tm, 0, 9) | 0, r: m.r ? 1 : 0 };
      this.broadcastToArea(p.area, 'shot', shot, client);
      // rough hit check: first player of the other side within 12px of the shot line, up to 700px away
      const dx = Math.cos(shot.a), dy = Math.sin(shot.a); let hit = null, hd = 700;
      this.state.players.forEach((q, id) => {
        if (id === client.sessionId || q.dead || q.area !== p.area || q.role === p.role) return;
        const t = (q.x - shot.x) * dx + (q.y - shot.y) * dy; if (t < 0 || t > hd) return;
        const off = Math.abs((q.x - shot.x) * dy - (q.y - shot.y) * dx); if (off < 12) { hit = id; hd = t; }
      });
      if (hit) { const c = this.clients.find(c => c.sessionId === hit); if (c) c.send('hit', { target: hit, dmg: shot.r ? 110 : 20, by: client.sessionId, kind: 'gun' }); }
    });

    for (const k of ['reload', 'tool', 'vehicle', 'cart', 'phone']) this.onMessage(k, (client, m) => {
      const p = this.state.players.get(client.sessionId); if (!p) return;
      this.broadcastToArea(p.area, k, Object.assign({}, m && typeof m === 'object' ? m : {}, { by: client.sessionId }), client);
    });

    this.onMessage('req', (client, m) => {
      const rid = m && m.rid; if (rid == null) return;
      if (m.kind === 'ping') return client.send('res', { rid, ok: true, data: { t: Date.now() } });
      if (m.kind === 'who') return client.send('res', { rid, ok: true, data: [...this.state.players.values()].map(p => ({ id: p.id, name: p.name, role: p.role, area: p.area })) });
      client.send('res', { rid, ok: false, data: { error: 'unknown request' } });
    });
  }
  broadcastToArea(area, type, msg, except) {
    for (const c of this.clients) { if (c === except) continue; const q = this.state.players.get(c.sessionId); if (q && q.area === area) c.send(type, msg); }
  }
  onJoin(client, opt = {}) {
    const p = new RobPlayer();
    Object.assign(p, { id: client.sessionId, name: clean(opt.name) || 'player', role: opt.role === 'cop' ? 'cop' : 'criminal',
      area: clean(opt.area, 32), x: 0, y: 0, a: 0, hp: 100, car: -1, bag: 0, stars: 0, seq: 0, dead: false });
    p.acct = clean(opt.accountId, 64);
    this.state.players.set(client.sessionId, p);
    client.send('notice', { text: 'Connected to the robbery.exe dev server (' + VERSION + ').' });
  }
  async onLeave(client, consented) {
    const p = this.state.players.get(client.sessionId);
    if (!consented && p) { try { await this.allowReconnection(client, 20); return; } catch (e) {} }
    this.state.players.delete(client.sessionId);
  }
}

const app = express();
app.use((req, res, next) => { res.set('Access-Control-Allow-Origin', '*'); next(); });
app.get('/health', (req, res) => {
  res.json({ ok: true, version: VERSION, players: countPlayers() });
});
app.get('/leaderboard', (req, res) => {
  res.json([...best.values()].sort((a, b) => b.money - a.money).slice(0, 50));
});
const server = http.createServer(app);
const gameServer = new Server({ transport: new WebSocketTransport({ server }) });
gameServer.define('robbery', RobberyRoom).filterBy(['city']);
function countPlayers() { let n = 0; for (const c of rooms) n += c.state.players.size; return n; }
const rooms = new Set();
const _c = RobberyRoom.prototype.onCreate, _d = RobberyRoom.prototype.onDispose;
RobberyRoom.prototype.onCreate = function (o) { rooms.add(this); return _c.call(this, o); };
RobberyRoom.prototype.onDispose = function () { rooms.delete(this); return _d && _d.call(this); };
gameServer.listen(PORT).then(() => console.log('robbery.exe dev server on ws://localhost:' + PORT + '  (health: http://localhost:' + PORT + '/health)'));
