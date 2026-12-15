/* robbery.exe dedicated-server client (testing build only).
   Off unless a server address is set, so the game plays exactly as before.
   Turn it on with  ?server=wss://your.server  in the page address, or
   localStorage 'rob-server-url'. The messages are described in PROTOCOL.md. */
(function () {
  'use strict';
  const COLYSEUS_VERSION = '0.15';            // must match the server's major version
  const COLYSEUS_CDN = 'https://unpkg.com/colyseus.js@' + COLYSEUS_VERSION + '/dist/colyseus.js';
  const ROOM = 'robbery';
  const SEND_HZ = 30, INTERP_MS = 100, SNAP_ERR = 24, KEEP_HIST = 90;
  const W = typeof window !== 'undefined' ? window : globalThis;

  function serverUrl() {
    try {
      const q = new URLSearchParams(W.location ? W.location.search : '').get('server');
      if (q) { W.localStorage && W.localStorage.setItem('rob-server-url', q); return q; }
      return (W.localStorage && W.localStorage.getItem('rob-server-url')) || '';
    } catch (e) { return ''; }
  }
  const httpOf = u => u.replace(/^ws(s?):/, 'http$1:').replace(/\/$/, '');
  function loadScript(src) {
    return new Promise((ok, no) => {
      if (W.Colyseus) return ok();
      if (typeof document === 'undefined') return no(new Error('no document'));
      const s = document.createElement('script'); s.src = src; s.onload = () => ok(); s.onerror = () => no(new Error('could not load ' + src));
      document.head.appendChild(s);
    });
  }
  function withTimeout(p, ms) { return Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]); }

  const RobNet = {
    on: false, state: 'off', url: '', room: null, client: null, err: '',
    seq: 0, sendT: 0, hist: [], fix: { x: 0, y: 0 }, snaps: new Map(), rid: 0, waiting: new Map(), joining: false,
    bridge() { return W.__robBridge; },

    async health(url) {
      const r = await withTimeout(fetch(httpOf(url || this.url) + '/health'), 3000);
      if (!r.ok) throw new Error('health ' + r.status); return r.json();
    },
    async leaderboard(url) {
      const r = await withTimeout(fetch(httpOf(url || this.url) + '/leaderboard'), 4000);
      if (!r.ok) throw new Error('leaderboard ' + r.status); return r.json();
    },

    /* join the server for the current robbery.exe session */
    async connect(opts) {
      const b = this.bridge(); this.url = serverUrl();
      if (!this.url || !b || this.joining || this.room) return false;
      this.joining = true; this.setState('connecting');
      try {
        await this.health();
        await loadScript(COLYSEUS_CDN);
        this.client = new W.Colyseus.Client(this.url);
        const m = b.me() || {};
        this.room = await withTimeout(this.client.joinOrCreate(ROOM, Object.assign({
          name: b.name(), accountId: b.accountId(), role: b.role(), city: b.city(), area: b.area(), build: 'testing'
        }, opts || {})), 8000);
        this.wire(this.room); this.on = true; this.setState('online');
        return true;
      } catch (e) { this.err = String(e && e.message || e); this.offline(); return false; }
      finally { this.joining = false; }
    },
    wire(room) {
      const b = this.bridge();
      room.onMessage('shot', m => { if (b.robOn()) b.fire(m); });
      room.onMessage('hit', m => { if (m.target === room.sessionId) b.hurtMe(+m.dmg || 0, m.by, m.kind); });
      room.onMessage('corr', m => this.correct(m));
      room.onMessage('notice', m => b.toast(String(m && m.text || '')));
      room.onMessage('res', m => { const w = this.waiting.get(m.rid); if (w) { this.waiting.delete(m.rid); (m.ok ? w.ok : w.no)(m.data); } });
      for (const k of ['reload', 'tool', 'vehicle', 'cart', 'phone']) room.onMessage(k, () => {});
      room.onStateChange(st => this.snapshot(st));
      room.onLeave(async code => {
        this.room = null; this.on = false;
        if (code === 1000) { this.setState('off'); this.dropAll(); return; }
        this.setState('reconnecting');
        try {
          const token = room.reconnectionToken;
          const r = await withTimeout(this.client.reconnect(token), 15000);
          this.room = r; this.wire(r); this.on = true; this.setState('online');
        } catch (e) { this.err = 'lost connection'; this.offline(); }
      });
    },
    /* the server snapshot: keep a short history per player for interpolation */
    snapshot(st) {
      const now = performance.now(), seen = new Set();
      st.players.forEach((p, id) => {
        if (id === (this.room && this.room.sessionId)) return; seen.add(id);
        let q = this.snaps.get(id); if (!q) this.snaps.set(id, q = []);
        q.push({ t: now, x: p.x, y: p.y, a: p.a, hp: p.hp, dead: p.dead, area: p.area, name: p.name, role: p.role, car: p.car });
        while (q.length > 20) q.shift();
      });
      for (const id of [...this.snaps.keys()]) if (!seen.has(id)) { this.snaps.delete(id); this.bridge().dropRemote('srv-' + id); }
    },
    /* called every frame by the game loop */
    frame(dt) {
      const b = this.bridge(); if (!b) return;
      if (!this.on) { if (b.robOn() && this.state === 'off' && !this.joining && serverUrl()) this.connect(); return; }
      if (!this.room) return;
      if (!b.robOn()) { this.leave(); return; }
      const m = b.me();
      // ease any server correction into the local player over about 0.1s
      if (m && (this.fix.x || this.fix.y)) { const k = Math.min(1, dt * 10); m.x += this.fix.x * k; m.y += this.fix.y * k; this.fix.x *= 1 - k; this.fix.y *= 1 - k; if (Math.abs(this.fix.x) + Math.abs(this.fix.y) < .5) this.fix.x = this.fix.y = 0; }
      this.sendT -= dt;
      if (m && this.sendT <= 0) {
        this.sendT = 1 / SEND_HZ; const k = b.keys(); this.seq++;
        const inp = { seq: this.seq, t: Date.now(), mx: (k.d ? 1 : 0) - (k.a ? 1 : 0), my: (k.s ? 1 : 0) - (k.w ? 1 : 0), a: +m.a.toFixed(3), sprint: b.sprint() ? 1 : 0,
          x: +m.x.toFixed(1), y: +m.y.toFixed(1), area: b.area(), car: m.car | 0, bag: b.bag(), stars: b.stars(), hp: Math.round(m.hp), dead: !!m.dead };
        this.hist.push({ seq: inp.seq, x: inp.x + this.fix.x, y: inp.y + this.fix.y }); // where we will be once any pending correction is applied if (this.hist.length > KEEP_HIST) this.hist.shift();
        this.room.send('input', inp);
      }
      // remote players: show them 100ms in the past, between the two snapshots around that time
      const rt = performance.now() - INTERP_MS, area = b.area();
      for (const [id, q] of this.snaps) {
        const last = q[q.length - 1]; const pid = 'srv-' + id;
        if (!last || last.area !== area) { b.dropRemote(pid); continue; }
        const p = b.addRemote(pid, last.name, last.role === 'cop' ? 1 : 0);
        let A = q[0], B = last;
        for (let i = q.length - 1; i > 0; i--) if (q[i - 1].t <= rt) { A = q[i - 1]; B = q[i]; break; }
        const f = B.t > A.t ? Math.max(0, Math.min(1, (rt - A.t) / (B.t - A.t))) : 1;
        let da = B.a - A.a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        p.x = p.tx = A.x + (B.x - A.x) * f; p.y = p.ty = A.y + (B.y - A.y) * f; p.a = p.ta = A.a + da * f;
        p.hp = last.hp; p.dead = !!last.dead;
      }
    },
    /* server says our position at input seq was wrong: move by the difference if it is big enough */
    correct(m) {
      const h = this.hist.find(e => e.seq === m.seq); if (!h) return;
      const ex = m.x - h.x, ey = m.y - h.y; if (Math.hypot(ex, ey) < SNAP_ERR) return;
      this.fix.x += ex; this.fix.y += ey;
      this.hist = this.hist.filter(e => e.seq > m.seq).map(e => ({ seq: e.seq, x: e.x + ex, y: e.y + ey }));
    },
    shot(o) { if (this.on && this.room) this.room.send('shot', { x: +o.x.toFixed(1), y: +o.y.toFixed(1), a: +o.a.toFixed(3), cl: o.cl, g: o.g, s: o.s, tm: o.tm, r: o.r ? 1 : 0 }); },
    send(kind, data) { if (this.on && this.room) this.room.send(kind, data || {}); },
    request(kind, data, ms) {
      if (!this.on || !this.room) return Promise.reject(new Error('offline'));
      const rid = ++this.rid; this.room.send('req', { rid, kind, data });
      return withTimeout(new Promise((ok, no) => this.waiting.set(rid, { ok, no })), ms || 5000).finally(() => this.waiting.delete(rid));
    },
    leave() { const r = this.room; this.room = null; this.on = false; this.dropAll(); this.setState('off'); if (r) try { r.leave(true); } catch (e) {} },
    dropAll() { const b = this.bridge(); for (const id of this.snaps.keys()) b && b.dropRemote('srv-' + id); this.snaps.clear(); },
    offline() { this.on = false; this.room = null; this.dropAll(); this.setState('offline'); },
    setState(s) { this.state = s; this.banner(); },
    banner() {
      if (typeof document === 'undefined') return;
      let el = document.getElementById('rob-srv'); 
      if (!el) { el = document.createElement('div'); el.id = 'rob-srv'; el.style.cssText = 'position:fixed;left:50%;top:34px;transform:translateX(-50%);z-index:99998;padding:4px 12px;border-radius:6px;font:12px monospace;pointer-events:none'; document.body.appendChild(el); }
      const T = { connecting: ['Connecting to the game server…', '#333'], online: ['Online: dedicated server', '#0a5'], reconnecting: ['Reconnecting…', '#a70'], offline: ['Server Offline — Play vs Bots', '#a22'] };
      const t = T[this.state]; el.hidden = !t; if (t) { el.textContent = t[0]; el.style.background = t[1]; el.style.color = '#fff'; }
      if (this.state === 'offline') setTimeout(() => { if (this.state === 'offline') el.hidden = true; }, 6000);
    }
  };
  W.RobNet = RobNet;
})();
