/* Landschaft auf der Startseite: vorab in 3D gerenderte Bilder je Jahreszeit und Feiertag, davor bewegte Teilchen auf einer Zeichenfläche. */
import { easter, addDays } from './core.js';
import { ANKER } from './szenen.js';

/* t0: Name, f: Grundfarbe bis das Bild da ist, p: was sich bewegt, g: Gruß */
const P = {
  winter: { t0: 'Winter', f: '#c3d2e2', p: ['snow', 'birds'] },
  vorfr: { t0: 'Vorfrühling', f: '#c5d0d4', p: ['birds', 'dust'] },
  fruehling: { t0: 'Frühling', f: '#bcd3dc', p: ['petal', 'birds', 'butterfly'], c: ['#f3c9d4', '#fbe6ea', '#e9afc0'] },
  sommer: { t0: 'Sommer', f: '#a9c8d4', p: ['birds', 'butterfly', 'dust'] },
  herbst: { t0: 'Herbst', f: '#d6bf9c', p: ['leaf', 'birds'], c: ['#b5561f', '#d19a30', '#8e3520', '#c98436'] },
  nebel: { t0: 'November', f: '#a9afb1', p: ['fog', 'leaf'], n: 7, c: ['#6b4a2c', '#8d6b40'] },
  advent: { t0: 'Advent', f: '#7a7198', p: ['snow', 'glow', 'smoke'] },
  weihnachten: { t0: 'Weihnachten', f: '#23375c', p: ['snow', 'glow', 'smoke', 'star'], g: 'Frohe Weihnachten' },
  silvester: { t0: 'Silvester und Neujahr', f: '#161f3d', p: ['fireworks'], g: 'Guten Rutsch' },
  valentin: { t0: 'Valentinstag', f: '#d3a2a6', p: ['petal'], c: ['#c2455f', '#d4637a', '#e9a3b0'], g: 'Alles Liebe zum Valentinstag' },
  karneval: { t0: 'Karneval', f: '#b9cbd2', p: ['confetti'], c: ['#a8463c', '#d6a53e', '#3f7299', '#5b8a5d', '#efe8d8'], g: 'Viel Spaß beim Karneval' },
  ostern: { t0: 'Ostern', f: '#bcd3dc', p: ['petal', 'butterfly', 'birds'], n: 12, c: ['#f3c9d4', '#fbe6ea'], g: 'Frohe Ostern' },
  mai: { t0: 'Maifeiertag', f: '#b0cfda', p: ['petal', 'birds', 'butterfly'], n: 12, c: ['#fbf4f2', '#f3d3da'], g: 'Schönen 1. Mai' },
  mittsommer: { t0: 'Mittsommer', f: '#a58779', p: ['fire', 'firefly'], g: 'Schönen Sommeranfang' },
  geburtstag: { t0: 'Geburtstag', f: '#c9b7a4', p: ['confetti', 'glow', 'butterfly'], n: 34, c: ['#a8463c', '#d6a53e', '#3f7299', '#5b8a5d', '#efe8d8'], g: 'Alles Gute zum Geburtstag' },
  halloween: { t0: 'Halloween', f: '#54395a', p: ['glow', 'fog', 'bats'], g: 'Happy Halloween' },
  martin: { t0: 'Sankt Martin', f: '#272d50', p: ['lantern', 'star'], g: 'Schönen Martinstag' }
};
export const SCENES = Object.keys(P), sceneName = k => P[k].t0, greeting = (k, d) => (k === 'silvester' && d.slice(5) === '01-01' ? 'Frohes neues Jahr' : P[k].g || '');
export const picture = k => `szenen/${k}.webp`;

export function sceneOf(d) {                                                  // d = JJJJ-MM-TT
  const y = +d.slice(0, 4), md = d.slice(5), e = easter(y), is = (a, b) => d >= addDays(e, a) && d <= addDays(e, b), m = +md.slice(0, 2);
  if (md >= '12-24' && md <= '12-26') return 'weihnachten';
  if (md === '12-31' || md === '01-01') return 'silvester';
  if (is(-2, 1)) return 'ostern';
  if (is(-52, -47)) return 'karneval';
  if (md === '02-14') return 'valentin';
  if (md === '05-01') return 'mai';
  if (md >= '06-20' && md <= '06-22') return 'mittsommer';
  if (md >= '10-30' && md <= '10-31') return 'halloween';
  if (md === '11-11') return 'martin';
  if (m === 12 && md < '12-24') return 'advent';
  return ['winter', 'winter', 'vorfr', 'fruehling', 'fruehling', 'sommer', 'sommer', 'sommer', 'herbst', 'herbst', 'nebel', 'winter'][m - 1];
}

/* Bild, Zeichenfläche und Weg; o = { me: {p, face}, plan, friends, label }, Anteile 0..1; face(x, y, r) liefert SVG */
export const heightFor = W => (W < 700 ? 310 : 350);
export function hero(key, W, o) {
  const H = heightFor(W), X = t => 28 + (W - 58) * Math.min(1, Math.max(0, t)), y = x => H - 44 - Math.sin(x / W * 3.1 + .2) * 11 + Math.sin(x / W * 9) * 3;
  const line = (a, b) => { let d = `M${X(a).toFixed(1)} ${y(X(a)).toFixed(1)}`; for (let x = X(a) + 6; x < X(b); x += 6) d += `L${x.toFixed(1)} ${y(x).toFixed(1)}`; return d + `L${X(b).toFixed(1)} ${y(X(b)).toFixed(1)}`; };
  const F = { s_gold: '#f2c14e', s_eis: '#a9dcf5', s_stern: '#fff3c4', s_bogen: 'url(#spur)' }[o.me.spur] || '#fff';
  let g = `<defs><linearGradient id="spur" gradientUnits="userSpaceOnUse" x1="0" x2="${W}" y1="0" y2="0"><stop stop-color="#f6c98a"/><stop offset=".5" stop-color="#e58f86"/><stop offset="1" stop-color="#a98ac9"/></linearGradient></defs><path d="${line(0, 1)}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 10" opacity=".75"/>`;
  if (o.me.p > 0 && o.me.spur === 's_pfote') for (let q = X(0); q < X(o.me.p) - 14; q += 17) g += `<text x="${q}" y="${y(q) + 5}" text-anchor="middle" transform="rotate(80 ${q} ${y(q)})" style="font-size:13px">🐾</text>`;
  else if (o.me.p > 0) { g += `<path class="way" pathLength="1" d="${line(0, o.me.p)}" fill="none" stroke="${F}" stroke-width="5" stroke-linecap="round"/>`; if (o.me.spur === 's_stern') for (let q = X(0) + 6, i = 0; q < X(o.me.p) - 20; q += 15, i++) g += `<path class="blink" style="animation-delay:-${i * .37 % 2}s" transform="translate(${q} ${y(q) - 9 + (i % 3) * 8}) scale(${.7 + i % 2 * .4})" d="M0 -5Q.8 -.8 5 0Q.8 .8 0 5Q-.8 .8 -5 0Q-.8 -.8 0 -5z" fill="#fff3c4"/>`; }
  const fx = X(1) + 4, fy = y(X(1)); g += `<path d="M${fx} ${fy + 4}v-42" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path class="sway" d="M${fx} ${fy - 38}h-22l5 8l-5 8h22z" fill="#fff"/>`;
  if (o.plan !== null && o.plan < 1) { const x = X(o.plan), a = Math.min(W - 40, Math.max(40, x)); g += `<path d="M${x} ${y(x) - 7}v14" stroke="#fff" stroke-width="3" stroke-linecap="round"/><text x="${a}" y="${y(x) + 26}" text-anchor="middle" fill="#fff" style="font:800 13px 'Nunito Sans',sans-serif">Plan heute</text>`; }
  (o.friends || []).forEach(f => { const x = X(f.p); g += `<g><title>${f.name}: ${Math.round(f.p * 100)} % vom Jahresziel</title><circle cx="${x}" cy="${y(x) - 14}" r="14" fill="#fff"/>${f.face(x, y(x) - 14, 12.5)}</g>`; });
  const x = X(o.me.p), q = y(x) - 24; if (o.me.begl) { const bx = x - 41; if (bx > 6) g += `<g class="hop" style="animation-delay:-.45s"><g transform="translate(${bx} ${y(bx) - 2}) scale(-1 1)"><text text-anchor="middle" style="font-size:25px">${o.me.begl}</text></g></g>`; }
  g += `<g class="hop"><circle cx="${x}" cy="${q}" r="23" fill="${o.me.ring || '#fff'}"/>${o.me.face(x, q, 21)}</g>`;
  return `<div class="hero" style="height:${H}px;background-color:${P[key].f}"><img src="${picture(key)}" alt="" width="1600" height="720" decoding="async"><canvas data-scene="${key}" aria-hidden="true"></canvas><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${o.label}">${g}</svg></div>`;
}

/* ---------- Bewegung ---------- */
const R = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)], sprites = {};
function soft(col) {                                                          // weicher Lichtfleck
  if (sprites[col]) return sprites[col]; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(.35, `rgba(${col},.45)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return sprites[col] = c;
}
const dot = (x, s, px, py, r, a) => { x.globalAlpha = Math.max(0, Math.min(1, a)); x.drawImage(s, px - r, py - r, 2 * r, 2 * r); };
let world = null;                                                             // bleibt beim Neuzeichnen der Seite erhalten, damit nichts springt
function build(key, W, H) {
  const p = P[key], w = { key, W, H, t: Math.random() * 50, wind: 0, next: .3 }, area = W * H / 120900, many = (n, f) => Array.from({ length: Math.round(n * area) }, f);
  if (p.p.includes('snow')) w.snow = many(120, () => ({ x: R(-20, W + 20), y: R(-10, H), z: Math.random() ** 1.7, s: R(0, 6.3), v: R(.8, 1.2) }));
  const kind = p.p.find(k => ['petal', 'leaf', 'confetti'].includes(k)); if (kind) w.flat = many(p.n || { petal: 24, leaf: 24, confetti: 46 }[kind], () => ({ k: kind, x: R(0, W), y: R(-20, H), z: R(.45, 1), a: R(0, 6.3), f: R(0, 6.3), va: R(-1.6, 1.6), vf: R(1.5, 4), s: R(0, 6.3), c: pick(p.c) }));
  if (p.p.includes('dust')) w.dust = many(26, () => ({ x: R(0, W), y: R(H * .35, H), s: R(0, 6.3), r: R(.6, 1.5) }));
  if (p.p.includes('firefly')) w.fly = many(22, () => ({ x: R(0, W), y: R(H * .52, H * .95), s: R(0, 6.3), v: R(.5, 1.2) }));
  if (p.p.includes('fog')) w.fog = many(7, () => ({ x: R(-80, W), y: R(H * .48, H * .8), r: R(90, 190), v: R(3, 9), a: R(.1, .2) }));
  if (p.p.includes('birds')) w.birds = Array.from({ length: 6 }, (_, i) => ({ dx: -i * 9 - R(0, 4), dy: (i % 2 ? 1 : -1) * i * 2.6 + R(-1, 1), s: R(0, 6.3), v: R(7, 9) }));
  if (p.p.includes('bats')) w.bats = Array.from({ length: 5 }, () => ({ x: R(0, W), y: R(H * .1, H * .4), s: R(0, 6.3), v: R(16, 30), z: R(.6, 1.2) }));
  if (p.p.includes('butterfly')) w.fal = Array.from({ length: 2 }, () => ({ x: R(W * .2, W * .8), y: R(H * .6, H * .75), s: R(0, 6.3), c: pick(['#f2b544', '#f7f2e6', '#e07b3c']) }));
  w.smoke = []; w.flame = []; w.ember = []; w.rockets = []; w.sparks = []; w.flash = 0; return w;
}
function wing(x, px, py, s, f, col) { x.globalAlpha = 1; x.strokeStyle = col; x.lineWidth = Math.max(1, s * .28); x.lineCap = 'round'; x.beginPath(); x.moveTo(px - s, py - f * s * .7); x.quadraticCurveTo(px - s * .45, py - f * s * .5 - s * .1, px, py); x.quadraticCurveTo(px + s * .45, py - f * s * .5 - s * .1, px + s, py - f * s * .7); x.stroke(); }
function frame(x, w, dt, at) {
  const { W, H } = w, p = P[w.key], A = ANKER[w.key] || {}, t = w.t += dt; w.wind = Math.sin(t * .23) * 9 + Math.sin(t * .61) * 5; x.clearRect(0, 0, W, H);
  if (w.fog) { const s = soft('214,210,220'); w.fog.forEach(f => { f.x += f.v * dt; if (f.x > W + f.r) f.x = -f.r; x.globalAlpha = f.a; x.drawImage(s, f.x - f.r, f.y - f.r * .28, 2 * f.r, f.r * .56); }); }
  if (w.birds) { const cyc = 48, u = (t % cyc) / cyc, bx = -30 + u * (W + 130), by = H * .2 + Math.sin(u * 5) * 12; w.birds.forEach(b => wing(x, bx + b.dx, by + b.dy, 3.4, Math.sin(t * b.v + b.s), 'rgba(40,48,60,.7)')); }
  if (w.bats) w.bats.forEach(b => {
    b.x += b.v * dt; if (b.x > W + 20) { b.x = -20; b.y = R(H * .1, H * .4); } const py = b.y + Math.sin(t * 1.3 + b.s) * 9, f = Math.sin(t * 15 + b.s), s = 8 * b.z; x.globalAlpha = .92; x.fillStyle = '#140f1c'; x.beginPath(); x.moveTo(b.x, py - s * .15);
    for (const q of [1, -1]) { x.moveTo(b.x, py - s * .2); x.quadraticCurveTo(b.x + q * s * .5, py - s * .7 * f - s * .2, b.x + q * s * 1.3, py - s * .5 * f); x.quadraticCurveTo(b.x + q * s * .9, py - s * .1 * f + s * .12, b.x + q * s * .55, py + s * .22); x.quadraticCurveTo(b.x + q * s * .3, py + s * .05, b.x, py + s * .38); } x.fill();
  });
  x.globalCompositeOperation = 'lighter';
  if (p.p.includes('glow') && A.lights) A.lights.forEach(([ax, ay, k], i) => { const [px, py] = at(ax, ay), f = k === 1 ? .5 + .5 * Math.sin(t * 1.7 + i * 2.4) ** 2 : .75 + .15 * Math.sin(t * 7.3 + i) * Math.sin(t * 3.1 + i * 2) + .1 * Math.sin(t * 13 + i); if (k === 4) { const h = 5 + Math.sin(t * 9 + i * 2) * .7 + Math.sin(t * 17 + i) * .5; dot(x, soft('255,176,92'), px, py, 15, .5 * f); x.globalAlpha = .95; x.fillStyle = '#ffd98a'; x.beginPath(); x.moveTo(px + Math.sin(t * 5 + i) * 1.2, py - h); x.quadraticCurveTo(px + 2.6, py + .5, px, py + 2.6); x.quadraticCurveTo(px - 2.6, py + .5, px + Math.sin(t * 5 + i) * 1.2, py - h); x.fill(); return; } dot(x, soft('255,188,105'), px, py, k === 1 ? 6.5 : k === 3 ? 20 + 3 * f : 24, f * (k === 1 ? .75 : .4)); });
  if (p.p.includes('lantern') && A.lanterns) A.lanterns.forEach(([ax, ay], i) => { const [px, py] = at(ax, ay), f = .8 + .12 * Math.sin(t * 6 + i * 2) + .08 * Math.sin(t * 11 + i); dot(x, soft('255,176,92'), px, py, 44, f * .42); });
  if (w.fly) w.fly.forEach(f => { f.x += Math.sin(t * f.v + f.s) * 9 * dt; f.y += Math.cos(t * f.v * 1.3 + f.s) * 6 * dt; dot(x, soft('236,240,130'), f.x, f.y, 5, Math.max(0, Math.sin(t * f.v * 1.9 + f.s)) ** 2 * .95); });
  if (w.dust) w.dust.forEach(d => { d.x += (5 + w.wind * .5) * dt; d.y += Math.sin(t * .8 + d.s) * 4 * dt; if (d.x > W) d.x = 0; if (d.x < 0) d.x = W; dot(x, soft('255,246,214'), d.x, d.y, d.r * 2, .35 + .25 * Math.sin(t + d.s)); });
  if (p.p.includes('fire') && A.fire && A.fire.length > 1) {                    // Flammen aus vielen aufsteigenden Lichtflecken
    const [bx, by] = at(...A.fire[0]), [, ty] = at(...A.fire[1]), h = by - ty; w.acc = (w.acc || 0) + dt * 70;
    while (w.acc > 1) { w.acc--; const o = R(-1, 1); w.flame.push({ x: bx + o * h * .24, y: by, o, l: 0, m: R(.45, .95) * (1.15 - Math.abs(o) * .5), r: h * R(.16, .27) }); if (Math.random() < .09) w.ember.push({ x: bx + R(-8, 8), y: by - h * .5, l: 0, m: R(1.4, 3), s: R(0, 6) }); }
    w.flame = w.flame.filter(f => (f.l += dt) < f.m); w.flame.forEach(f => { const q = f.l / f.m; f.y -= h * 1.55 * dt; f.x += (Math.sin(t * 6 + f.o * 5) * 5 - f.o * h * .3 + w.wind * .3) * dt; dot(x, soft(q < .3 ? '255,214,120' : q < .65 ? '255,140,46' : '205,62,22'), f.x, f.y, f.r * (1 - q * .65), (1 - q) * .5); });
    w.ember = w.ember.filter(e => (e.l += dt) < e.m); w.ember.forEach(e => { e.y -= (26 + 10 * Math.sin(e.s)) * dt; e.x += (Math.sin(t * 3 + e.s) * 12 + w.wind) * dt; dot(x, soft('255,160,70'), e.x, e.y, 2.2, 1 - e.l / e.m); });
    dot(x, soft('255,140,60'), bx, by - h * .3, h * 1.5, .2 + .05 * Math.sin(t * 9) + .03 * Math.sin(t * 17));
  }
  if (p.p.includes('star')) { const u = (t % 13) / .9; if (u < 1) { const k = Math.floor(t / 13) * 37 % 100 / 100, sx = W * (.15 + k * .6) + u * 90, sy = H * .07 + u * 30, g = x.createLinearGradient(sx - 46, sy - 15, sx, sy); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.9)'); x.globalAlpha = Math.sin(u * Math.PI); x.strokeStyle = g; x.lineWidth = 1.6; x.beginPath(); x.moveTo(sx - 46, sy - 15); x.lineTo(sx, sy); x.stroke(); } }
  if (p.p.includes('fireworks')) {
    if ((w.next -= dt) < 0) { w.next = R(.35, 1.3); w.rockets.push({ x: R(W * .1, W * .9), y: H * .5, vx: R(-9, 9), vy: -R(150, 205), to: R(H * .08, H * .3), c: pick(['255,214,140', '255,120,105', '150,200,255', '170,235,180', '235,170,255', '255,240,220']), k: Math.random() }); }
    w.rockets = w.rockets.filter(r => { r.vy += 62 * dt; r.x += r.vx * dt; r.y += r.vy * dt; dot(x, soft('255,220,160'), r.x, r.y, 3.4, .95); w.sparks.push({ x: r.x, y: r.y, vx: R(-5, 5), vy: R(5, 20), l: 0, m: .45, c: '255,190,110', w: .8 });
      if (r.y > r.to && r.vy < -18) return true; const n = 110, sp = R(62, 105); w.flash = .13; w.fc = r.c;
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, q = r.k < .3 ? 1 : Math.sqrt(Math.random()), e = Math.acos(R(-1, 1)), v = sp * (r.k < .3 ? Math.sin(e) : q) * R(.92, 1.06); w.sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0, m: R(1.1, r.k > .75 ? 2.7 : 1.9), c: r.k > .5 && i % 3 === 0 ? '255,250,235' : r.c, w: r.k > .75 ? 1.1 : 1.5, tw: Math.random() < .3 }); } return false; });
    if (w.flash > .004) { x.globalAlpha = w.flash; x.fillStyle = `rgb(${w.fc})`; x.fillRect(0, 0, W, H); w.flash *= Math.exp(-dt * 5); }
    x.lineCap = 'round'; w.sparks = w.sparks.filter(s => (s.l += dt) < s.m); w.sparks.forEach(s => { const d = Math.exp(-dt * 1.5); s.vx *= d; s.vy = s.vy * d + 24 * dt; s.x += s.vx * dt; s.y += s.vy * dt; const q = 1 - s.l / s.m, a = q * (s.tw && q < .5 ? (Math.random() < .5 ? .15 : 1) : 1); x.globalAlpha = a; x.strokeStyle = `rgb(${s.c})`; x.lineWidth = s.w; x.beginPath(); x.moveTo(s.x - s.vx * .075, s.y - s.vy * .075); x.lineTo(s.x, s.y); x.stroke(); if (q > .75) dot(x, soft(s.c), s.x, s.y, 4, a * .5); });
  }
  x.globalCompositeOperation = 'source-over';
  if (p.p.includes('smoke') && A.smoke) { w.sa = (w.sa || 0) + dt * 5; const [bx, by] = at(...A.smoke[0]); while (w.sa > 1) { w.sa--; w.smoke.push({ x: bx, y: by, l: 0, m: R(4, 6.5), s: R(0, 6) }); } w.smoke = w.smoke.filter(s => (s.l += dt) < s.m); w.smoke.forEach(s => { const q = s.l / s.m; s.y -= (11 - q * 5) * dt; s.x += (3 + w.wind * .55 * q + Math.sin(t + s.s) * 2) * dt; dot(x, soft('196,202,218'), s.x, s.y, 3 + q * 15, .3 * (1 - q) * Math.min(1, q * 6)); }); }
  if (w.fal) w.fal.forEach(b => { b.x += (Math.sin(t * .5 + b.s) * 20 + Math.sin(t * 2.1 + b.s) * 9) * dt; b.y += Math.cos(t * 1.7 + b.s) * 11 * dt; b.x = Math.max(8, Math.min(W - 8, b.x)); const f = Math.abs(Math.sin(t * 11 + b.s)) * .85 + .15; x.globalAlpha = 1; x.fillStyle = b.c; for (const q of [-1, 1]) { x.beginPath(); x.ellipse(b.x + q * 2.7 * f, b.y - 1.4, 2.9 * f, 3.1, q * .4, 0, 7); x.ellipse(b.x + q * 2 * f, b.y + 1.9, 2 * f, 2.1, 0, 0, 7); x.fill(); } x.fillStyle = '#2a211c'; x.fillRect(b.x - .5, b.y - 3, 1, 6.5); });
  if (w.flat) w.flat.forEach(l => {
    const z = l.z; l.a += l.va * dt; l.f += l.vf * dt; l.x += (w.wind * 1.7 * z + Math.sin(t * 1.4 + l.s) * 16 * z + 7) * dt; l.y += (17 + 13 * Math.abs(Math.cos(l.f))) * z * dt * (l.k === 'confetti' ? 1.5 : 1); if (l.y > H + 10) { l.y = -10; l.x = R(-30, W); } if (l.x > W + 20) l.x = -18;
    const k = Math.cos(l.f), s = 4.6 * z * (l.k === 'leaf' ? 1.25 : 1); x.save(); x.translate(l.x, l.y); x.rotate(l.a); x.scale(1, k * .9 + (k < 0 ? -.1 : .1)); x.globalAlpha = .95; x.fillStyle = l.c; x.beginPath();
    if (l.k === 'confetti') x.rect(-s * .55, -s * .8, s * 1.1, s * 1.6); else if (l.k === 'petal') { x.moveTo(-s, 0); x.bezierCurveTo(-s * .5, -s * .95, s * .8, -s * .85, s * .92, -s * .12); x.lineTo(s * .72, 0); x.lineTo(s * .92, s * .12); x.bezierCurveTo(s * .8, s * .85, -s * .5, s * .95, -s, 0); } else { x.moveTo(-s * 1.2, 0); x.bezierCurveTo(-s * .6, -s * .8, s * .3, -s * .85, s * 1.25, 0); x.bezierCurveTo(s * .3, s * .85, -s * .6, s * .8, -s * 1.2, 0); }
    x.fill(); x.globalAlpha = k > 0 ? .16 : .24; x.fillStyle = k > 0 ? '#fff' : '#1c1420'; x.fill(); if (l.k === 'leaf') { x.globalAlpha = .4; x.strokeStyle = '#3b2415'; x.lineWidth = .6; x.beginPath(); x.moveTo(-s * 1.6, 0); x.lineTo(s, 0); x.stroke(); } x.restore();
  });
  if (w.snow) { const s = soft('255,255,255'); w.snow.forEach(f => { const z = .25 + f.z * .75; f.x += (w.wind * z + Math.sin(t * 1.1 * f.v + f.s) * 8 * z) * dt; f.y += (13 + 40 * z) * f.v * dt; if (f.y > H + 6) { f.y = -6; f.x = R(-20, W + 20); } if (f.x > W + 22) f.x = -20; if (f.x < -22) f.x = W + 20; dot(x, s, f.x, f.y, .9 + 3.9 * z * z, .45 + .5 * z); }); }
  x.globalAlpha = 1;
}
let loop = 0;
export function start(cv) {
  cancelAnimationFrame(loop); if (!cv) return; const key = cv.dataset.scene, W = cv.clientWidth, H = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!W) return; cv.width = W * d; cv.height = H * d; const x = cv.getContext('2d'); x.scale(d, d);
  const s = Math.max(W / 1600, H / 720), ox = (W - 1600 * s) / 2, oy = H - 720 * s, at = (a, b) => [ox + a * 1600 * s, oy + b * 720 * s];
  if (!world || world.key !== key || world.W !== W) world = build(key, W, H);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { if (!P[key].p.includes('fireworks')) frame(x, { ...world, snow: null, flat: null, birds: null, bats: null }, 0, at); return; }
  let last = 0; const go = n => { if (!cv.isConnected) return; loop = requestAnimationFrame(go); if (n - last < 30 || document.hidden || scrollY > H + 80 || document.body.style.overflow === 'hidden') return; const dt = Math.min(.05, (n - (last || n)) / 1000); last = n; frame(x, world, dt, at); }; loop = requestAnimationFrame(go);
}
