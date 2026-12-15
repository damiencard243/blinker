// Exports every robbery.exe city map (walls, buildings, spawns, vehicles, cargo, robbery targets)
// from the game's own generator into vapor-city-map.json, so the multiplayer server can run the
// same collision checks as the browser.
//
// Run from the repo root:  node tools/export-vapor-city-map.mjs [path/to/index.html]
// Default source is testing/index.html. Re-run it whenever the city generator changes.
import { readFileSync, writeFileSync } from 'node:fs';

const src = process.argv[2] || 'testing/index.html';
const html = readFileSync(src, 'utf8');

// Pull one function (or const) out of the page by matching braces from its first "{".
function grab(startPattern) {
  const i = html.search(startPattern);
  if (i < 0) throw new Error('not found in ' + src + ': ' + startPattern);
  const open = html.indexOf('{', i);
  let depth = 0, j = open, q = null;
  for (; j < html.length; j++) {
    const ch = html[j];
    if (q) { if (ch === '\\') { j++; continue } if (ch === q) q = null; continue }
    if (ch === "'" || ch === '"' || ch === '`') { q = ch; continue }
    if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) break }
  }
  return html.slice(i, j + 1);
}
function grabArray(startPattern) {
  const i = html.search(startPattern);
  if (i < 0) throw new Error('not found: ' + startPattern);
  const end = html.indexOf('];', i);
  return html.slice(i, end + 2);
}

const rngSrc = grab(/rng\(seed\)\{/);              // TR.rng: the seeded random the game uses
const citiesSrc = grabArray(/const CITIES=\[/);
const portSrc = grab(/function portGen\(\)\{/);
const citySrc = grab(/function cityGen\(\)\{/);
const city0Src = grab(/function cityGen0\(CY,raw\)\{/);
const btypesSrc = grab(/const BTYPES=\{/);

// Run the game's generator with tiny stand-ins for the parts of the game it touches.
const run = new Function(`
  const TR={${rngSrc}};
  const RNG=s=>TR.rng(s*7919+13);
  const finishMap=m=>m;
  ${citiesSrc}
  ${btypesSrc};
  let CUR=CITIES[0];
  const curCity=()=>CUR;
  ${portSrc}
  ${citySrc}
  ${city0Src}
  return {CITIES,BTYPES,gen:k=>{CUR=CITIES.find(c=>c.k===k);return cityGen()}};
`);
const { CITIES, BTYPES, gen } = run();

// What kind of robbery target each building is, in the server protocol's words.
const STORE = new Set(['gas', 'vape', 'pawn', 'liquor', 'arcade', 'tattoo', 'grocery', 'club', 'mall', 'jewel', 'cardeal']);
const SAFE = new Set(['bank', 'gallery', 'casino', 'mansion', 'factory', 'armory', 'house', 'apts', 'warehouse', 'customs', 'portoffice', 'fuel']);
const targetType = t => t === 'base' ? 'home_base' : STORE.has(t) ? 'store' : SAFE.has(t) ? 'safe' : null;

const out = {
  format: 'robbery.exe city maps v1',
  source: src,
  note: 'Coordinates are game pixels, origin top-left. walls are [x,y,w,h] boxes that block players and cars. ' +
    'Each building door is at (dx,dy): the middle of the bottom wall. vehicles with x=-999 are empty slots for called cars. ' +
    'Building interiors are their own small maps (built from the building type + id) and are not in this file.',
  cities: {}
};
for (const C of CITIES) {
  const m = gen(C.k);
  out.cities[C.k] = {
    name: C.n, risk: C.risk, minLevel: C.lvl, width: m.w, height: m.h,
    walls: m.walls.map(w => w.map(Math.round)),
    buildings: m.bld.map(b => ({ id: b.id, type: b.t, name: (BTYPES[b.t] || {}).n || b.t, x: b.x, y: b.y, w: b.w, h: b.h, door: [b.dx, b.dy], security: (BTYPES[b.t] || {}).st || 0 })),
    robberyTargets: m.bld.filter(b => targetType(b.t)).map(b => ({ id: `${C.k}-b${b.id}`, type: targetType(b.t), building: b.t, x: b.dx, y: b.dy - 8 })),
    spawns: m.spawns,
    vehicles: m.cars.filter(c => c[0] > -999).map(c => ({ x: c[0], y: c[1], type: c[2] })),
    calledVehicleSlots: m.cars.filter(c => c[0] <= -999).length,
    cargoZones: (m.cargo || []).map(c => ({ x: c[0], y: c[1], name: c[2] })),
    military: m.mil || null,
    zone: m.zone,
    special: { hideout: pick(m, 'hide'), policeStation: pick(m, 'station'), homeBase: pick(m, 'base'), portDock: m.pdock || null }
  };
}
function pick(m, t) { const b = m.bld.find(q => q.t === t); return b ? [b.dx, b.dy] : null }

writeFileSync('vapor-city-map.json', JSON.stringify(out));
for (const [k, c] of Object.entries(out.cities)) console.log(k.padEnd(5), c.name.padEnd(26), `${c.width}x${c.height}`, c.walls.length, 'walls', c.buildings.length, 'buildings', c.robberyTargets.length, 'targets');
