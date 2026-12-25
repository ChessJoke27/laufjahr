/* Bewegung über den Bannern: Teilchen auf einer Zeichenfläche. beleben() startet alle neuen Flächen, eine Schleife bedient alle.
   Ruht, wenn die Seite verdeckt oder die Fläche nicht zu sehen ist; bei „Bewegung reduzieren“ bleibt ein stilles Bild. */
const zufall = (a, b) => a + Math.random() * (b - a), wahl = l => l[Math.floor(Math.random() * l.length)], ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
/* [Anzahl, vx von/bis, vy von/bis (Punkte je Sekunde), Größe von/bis, Farben, Form] */
const ART = {
  funken: [34, -6, 14, -46, -14, .7, 2.2, ['#ffd98a', '#ff9a3c', '#ff6a2a'], 'glut'], staub: [26, 2, 9, -5, 4, .6, 1.9, ['#ffe9b8', '#fff4d8'], 'glut'], gluehen: [18, -7, 7, -7, 7, 1.1, 2.4, ['#fff0a0', '#c8ff9a', '#ffd98a'], 'puls'], pollen: [22, 5, 14, -7, 3, .7, 1.8, ['#fff8d0', '#ffffff'], 'glut'],
  schnee: [46, -9, 5, 14, 40, .8, 2.5, ['#ffffff', '#e8f4ff'], 'punkt'], regen: [60, -46, -34, 330, 460, 7, 15, ['#d8ecff'], 'strich'], sterne: [40, 0, 0, 0, 0, .6, 1.7, ['#ffffff', '#cfe0ff', '#ffe9c8'], 'stern'], blasen: [20, -3, 3, -30, -11, 1.2, 4, ['#d8fbff'], 'ring'],
  blueten: [20, -28, -10, 13, 28, 2.6, 4.8, ['#ffc8dc', '#ffe3ee', '#ff9fc0'], 'blatt'], blaetter: [14, -26, -9, 13, 29, 3.2, 5.6, ['#e0882a', '#c8501e', '#e8b84a'], 'blatt'], federn: [10, -12, 7, 7, 16, 4, 7, ['#f4f8ff', '#cfd9ea'], 'blatt'], konfetti: [24, -9, 9, 18, 40, 2.4, 4.2, ['#ff5a7a', '#ffd35a', '#5ad0ff', '#8affa0'], 'blatt'],
  pixel: [30, 0, 0, -26, -8, 2, 4, ['#35f0ff', '#ff4fd0', '#ffe35a'], 'block'], nebel: [6, 5, 12, 0, 0, 50, 95, ['#ffffff'], 'wolke'], glanz: [12, 0, 0, 0, 0, 2.2, 4.6, ['#ffffff'], 'blitz']
};
export const EFFEKTE = Object.keys(ART);
const flaechen = new Map(); let laeuft = 0, zuletzt = 0;
function teil(a, w, h) { return { x: zufall(0, w), y: zufall(0, h), vx: zufall(a[1], a[2]), vy: zufall(a[3], a[4]), r: zufall(a[5], a[6]), c: wahl(a[7]), p: zufall(0, 7), s: zufall(.6, 1.7) }; }
const FORM = {
  punkt: (x, q) => { x.globalAlpha = .8; kreis(x, q, q.r); }, glut: (x, q, t) => { const a = .45 + .4 * Math.sin(t * 2.2 * q.s + q.p); x.globalAlpha = a * .22; kreis(x, q, q.r * 3.2); x.globalAlpha = a; kreis(x, q, q.r); },
  puls: (x, q, t) => { const a = Math.max(0, Math.sin(t * 1.1 * q.s + q.p)); x.globalAlpha = a * .2; kreis(x, q, q.r * 4); x.globalAlpha = a * .95; kreis(x, q, q.r); }, stern: (x, q, t) => { x.globalAlpha = .25 + .7 * Math.abs(Math.sin(t * .9 * q.s + q.p)); kreis(x, q, q.r); },
  strich: (x, q) => { x.globalAlpha = .5; x.lineWidth = 1.2; x.strokeStyle = q.c; x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(q.x + q.r * .1, q.y - q.r); x.stroke(); }, ring: (x, q, t) => { x.globalAlpha = .55; x.lineWidth = .9; x.strokeStyle = q.c; x.beginPath(); x.arc(q.x + Math.sin(t * q.s + q.p) * 4, q.y, q.r, 0, 7); x.stroke(); },
  blatt: (x, q, t) => { x.save(); x.globalAlpha = .88; x.translate(q.x, q.y); x.rotate(t * q.s + q.p); x.scale(1, .35 + .6 * Math.abs(Math.sin(t * 1.6 * q.s + q.p))); x.beginPath(); x.ellipse(0, 0, q.r, q.r * .6, 0, 0, 7); x.fill(); x.restore(); }, block: (x, q, t) => { x.globalAlpha = .4 + .5 * Math.abs(Math.sin(t * 2 * q.s + q.p)); const g = Math.round(q.r); x.fillRect(Math.round(q.x / g) * g, Math.round(q.y / g) * g, g, g); },
  wolke: (x, q) => { const g = x.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r); g.addColorStop(0, '#ffffff2e'); g.addColorStop(1, '#ffffff00'); x.globalAlpha = 1; x.fillStyle = g; x.save(); x.translate(0, q.y * .5); x.scale(1, .5); x.fillRect(q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); x.restore(); },
  blitz: (x, q, t) => { const a = Math.max(0, Math.sin(t * .8 * q.s + q.p)) ** 6, r = q.r * (1 + a); x.globalAlpha = a; x.beginPath(); for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, d = i % 2 ? r * .22 : r * 1.5; x.lineTo(q.x + Math.cos(w) * d, q.y + Math.sin(w) * d); } x.fill(); }
};
function kreis(x, q, r) { x.beginPath(); x.arc(q.x, q.y, r, 0, 7); x.fill(); }
function male(cv, f, t, dt) {
  const { x, w, h, a, l } = f, rand = a[8] === 'wolke' ? a[6] : 14; x.clearRect(0, 0, w, h);
  for (const q of l) { q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < -rand) q.x = w + rand; if (q.x > w + rand) q.x = -rand; if (q.y < -rand) { q.y = h + rand; q.x = zufall(0, w); } if (q.y > h + rand) { q.y = -rand; q.x = zufall(0, w); } x.fillStyle = q.c; FORM[a[8]](x, q, t); }
}
function schritt(z) {
  laeuft = 0; for (const cv of flaechen.keys()) if (!cv.isConnected) flaechen.delete(cv); if (!flaechen.size) return; laeuft = requestAnimationFrame(schritt); if (z - zuletzt < 30) return;
  const dt = Math.min(.1, (z - zuletzt) / 1000); zuletzt = z; for (const [cv, f] of flaechen) { const r = cv.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) male(cv, f, z / 1000, dt); }
}
export function beleben() {
  for (const cv of document.querySelectorAll('canvas[data-fx]')) {
    if (flaechen.has(cv)) continue; const a = ART[cv.dataset.fx], w = cv.clientWidth, h = cv.clientHeight; if (!a || !w || !h) continue; const d = Math.min(2, devicePixelRatio || 1); cv.width = w * d; cv.height = h * d; const x = cv.getContext('2d'); x.scale(d, d);
    const f = { x, w, h, a, l: Array.from({ length: Math.round(a[0] * 1.6 * Math.min(2.2, Math.max(1, w / 360))) }, () => teil(a, w, h)) }; if (ruhig()) male(cv, f, 1, 0); else flaechen.set(cv, f);
  }
  if (flaechen.size && !laeuft) laeuft = requestAnimationFrame(schritt);
}
