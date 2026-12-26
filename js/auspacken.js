/* Kisten auf der Bühne: wackeln, öffnen, Inhalt zeigen. Jede Art hat ihre eigene Ziehung:
   Laufband (Felle, Tages-, Wochen- und Duellkiste), Bildergalerie (Banner), Walze (Titel), Zählwerk (Taler), Karten (Gemischt).
   Was herauskommt, steht vorher fest. Hier wird nur gezeigt. */
import { SELTEN } from './team.js';
import { beleben } from './effekte.js';

const $ = (s, r = document) => r.querySelector(s), rnd = Math.random, warte = ms => new Promise(r => setTimeout(r, ms)), ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const BILDER = 13, TEILCHEN = { titel: 'staub', banner: 'konfetti', fell: 'federn', taler: 'funken', mix: 'gluehen', tag: 'konfetti', woche: 'staub', duell: 'funken' };
const artVon = id => id.replace(/\d$/, ''), gradVon = id => +(/\d$/.exec(id) || [1])[0];

/* ---------- Ton ---------- */
let AC = null;
export const laut = () => { try { return localStorage.getItem('ton') !== 'aus'; } catch (_) { return true; } };
function ton(hz, len = .03, vol = .05, art = 'triangle', bis = 0) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = art; o.frequency.setValueAtTime(hz, t); if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len); }
function tonAn() { try { AC = laut() ? AC || new (window.AudioContext || window.webkitAudioContext)() : null; if (AC) AC.resume(); } catch (_) { AC = null; } }
const fanfare = r => [523, 659, 784, 1047, 1319, 1568].slice(0, r + 2).forEach((h, i) => setTimeout(() => ton(h, .35, .06), i * 90));

/* ---------- Bühne mit Kiste ---------- */
export const kBild = (id, cls = '') => `<img class="kbi ${cls}" src="kisten/${id}-s.webp" alt="" loading="lazy">`;
export const buehne = id => `<div class="kst g${gradVon(id)} a-${artVon(id)}" data-kiste="${id}"><i class="strahl"></i><canvas class="kfx" data-fx="${TEILCHEN[artVon(id)]}" aria-hidden="true"></canvas><i class="kboden"></i><span class="kbox"><img src="kisten/${id}.webp" alt=""></span></div>`;
const vorrat = new Map(), hole = id => { if (!vorrat.has(id)) { const b = new Image(); b.src = `kisten/${id}-o.webp`; vorrat.set(id, b.decode().then(() => b, () => { vorrat.delete(id); return null; })); } return vorrat.get(id); };
export function vorladen() { const s = $('#sheet .kst'); if (s) hole(s.dataset.kiste); }
/* spielt die Öffnung ab; true, wenn die Bühne danach noch da ist */
async function auf(box) {
  const st = $('.kst', box); if (!st) return true; const id = st.dataset.kiste, bild = await hole(id), kb = $('.kbox', st); if (!st.isConnected) return false; if (!bild || ruhig()) return true;
  st.classList.add('ruettelt'); for (let i = 0; i < 5; i++) { ton(150 + i * 28, .09, .09, 'sine', 70); await warte(175); if (!st.isConnected) return false; }
  const cv = document.createElement('canvas'), n = bild.naturalWidth / BILDER; cv.width = cv.height = n; const x = cv.getContext('2d'), male = i => { x.clearRect(0, 0, n, n); x.drawImage(bild, i * n, 0, n, n, 0, 0, n, n); }; male(0); kb.replaceChildren(cv); st.classList.remove('ruettelt'); st.classList.add('auf'); ton(220, .5, .08, 'sine', 880);
  for (let i = 1; i < BILDER; i++) { await warte(i < 4 ? 60 : 48); if (!st.isConnected) return false; male(i); }
  ton(1175, .4, .04); await warte(520); return st.isConnected;
}

/* ---------- Laufband: Mitte gewinnt. breit = Bilderkarten ---------- */
const ZIEL = 42, karte = f => `<div class="kk ${f.cls || ''}" style="--k:${SELTEN[f.r].c}"><span class="e">${f.bild || f.i}</span><b>${f.t}</b><small>${f.sub || ''}</small></div>`;
export const zu = () => `<div class="band ruhe" aria-hidden="true"><div class="zug">${Array.from({ length: 14 }, (_, i) => `<div class="kk zu" style="--k:${SELTEN[[0, 1, 0, 2, 0, 3, 1][i % 7]].c}"><span class="e">?</span></div>`).join('')}</div></div>`;
function laufband(box, f, fuell, done, D, breit) {
  const KW = breit ? 208 : 128, Z = breit ? 30 : ZIEL; box.innerHTML = `<div class="band ${breit ? 'breit' : ''}"><div class="zug">${Array.from({ length: Z + 6 }, (_, i) => karte(i === Z ? f : fuell())).join('')}</div><i class="mitte"></i></div>`;
  const band = $('.band', box), zug = $('.zug', box), w = band.clientWidth, genau = -(Z * KW + KW / 2 - w / 2), x = genau + (rnd() - .5) * (KW - 34);
  const fertig = () => { if (!zug.isConnected) return; band.classList.add('aus'); zug.children[Z].classList.add('sieg'); zug.style.transition = 'transform .35s ease-out'; zug.style.transform = `translate3d(${genau}px,0,0)`; fanfare(f.r); setTimeout(done, 750); };
  if (ruhig()) { zug.style.transform = `translate3d(${x}px,0,0)`; return fertig(); }
  rollen(zug, D, e => { zug.style.transform = `translate3d(${x * e}px,0,0)`; return Math.floor((w / 2 - x * e) / KW); }, fertig);
}
/* gemeinsame Bremskurve: setze(0…1) liefert die Nummer unter dem Zeiger, jeder Wechsel tickt */
function rollen(el, D, setze, fertig) {
  const t0 = performance.now(); let last = -1;
  const lauf = t => { if (!el.isConnected) return; const p = Math.min(1, Math.max(0, (t - t0) / D)), i = setze(1 - (1 - p) ** 4.2); if (i !== last) { if (last >= 0) ton(900 + (i % 2) * 120); last = i; } if (p < 1) requestAnimationFrame(lauf); else setTimeout(fertig, 250); };
  requestAnimationFrame(lauf);
}
/* ---------- Walze mit Schriftbändern ---------- */
function walze(box, f, fuell, done, D) {
  const H = 62, Z = 34; box.innerHTML = `<div class="walze"><div class="wz">${Array.from({ length: Z + 4 }, (_, i) => { const q = i === Z ? f : fuell(); return `<div class="wb" style="--k:${SELTEN[q.r].c}"><b>${q.t}</b></div>`; }).join('')}</div><i class="wm"></i></div>`;
  const w = $('.walze', box), z = $('.wz', box), h = w.clientHeight, y = -(Z * H + H / 2 - h / 2), stelle = v => { z.style.transform = `translate3d(0,${v}px,0)`; const m = (h / 2 - v) / H - .5; [...z.children].forEach((c, i) => { const d = i - m; c.style.transform = Math.abs(d) < 3 ? `perspective(420px) rotateX(${-d * 28}deg) scale(${1.06 - Math.abs(d) * .1})` : 'scale(0)'; c.style.opacity = Math.max(0, 1 - Math.abs(d) * .36); }); return Math.round(m); };
  const fertig = () => { if (!z.isConnected) return; stelle(y); w.classList.add('aus'); z.children[Z].classList.add('sieg'); fanfare(f.r); setTimeout(done, 750); };
  if (ruhig()) return fertig(); rollen(z, D, e => stelle(y * e), fertig);
}
/* ---------- Zählwerk über der offenen Truhe: die Farbe steigt mit dem Betrag ---------- */
function zaehlwerk(box, f, stufen, done, D) {
  const st = $('.kst', box) || box, el = document.createElement('div'); el.className = 'zw'; el.innerHTML = '<b>0</b><span>Taler</span>'; st.append(el); const b = $('b', el), farbe = r => { el.style.setProperty('--k', SELTEN[r].c); st.style.setProperty('--licht', SELTEN[r].c); };
  const fertig = () => { if (!el.isConnected) return; b.textContent = f.p; farbe(f.r); el.classList.add('sieg'); fanfare(f.r); setTimeout(done, 900); }; farbe(0); if (ruhig()) return fertig();
  let r = -1; muenzen(st, D); rollen(el, D, e => { const v = Math.round(f.p * e), n = Math.max(0, stufen.findLastIndex(s => s && v >= s)), j = Math.min(f.r, n); b.textContent = v; if (j !== r) { if (r >= 0) { ton(660 + j * 160, .25, .07); el.classList.remove('hoch'); void el.offsetWidth; el.classList.add('hoch'); } r = j; farbe(j); } return Math.floor(e * 46); }, fertig);
}
function muenzen(st, D) { for (let i = 0; i < 34; i++) setTimeout(() => { if (!st.isConnected) return; const m = document.createElement('i'); m.className = 'mz'; m.style.cssText = `--x:${(rnd() - .5) * 260}px;--y:${-90 - rnd() * 90}px;--w:${rnd() * 900 - 450}deg`; st.append(m); setTimeout(() => m.remove(), 1300); }, i / 34 * D * .8); }
/* ---------- Neun Karten: das Licht springt und bleibt stehen, dann dreht sich die Karte um ---------- */
function karten(box, f, fuell, done, D) {
  const Z = Math.floor(rnd() * 9), l = Array.from({ length: 9 }, (_, i) => (i === Z ? f : fuell())); box.innerHTML = `<div class="kgr">${l.map(q => `<div class="kd"><div class="ki"><span class="kr">?</span>${karte(q)}</div></div>`).join('')}</div>`;
  const g = $('.kgr', box), k = [...g.children], n = 27 + Z, weg = []; for (let i = 0, a = -1; i <= n; i++) { let b = i === n ? Z : Math.floor(rnd() * 9); if (i < n) while (b === a || (i === n - 1 && b === Z)) b = Math.floor(rnd() * 9); weg.push(b); a = b; }
  const an = i => k.forEach((c, j) => c.classList.toggle('an', j === i)), fertig = async () => { if (!g.isConnected) return; an(Z); k[Z].classList.add('um', 'sieg'); fanfare(f.r); await warte(ruhig() ? 100 : 900); if (!g.isConnected) return; g.classList.add('aus'); k.forEach(c => c.classList.add('um')); setTimeout(done, 600); };
  if (ruhig()) return fertig(); rollen(g, D, e => { const i = Math.min(n, Math.floor(e * n + 1e-6)); an(weg[i]); return i; }, fertig);
}

/* f = Ergebnis { r, t, i oder bild, sub, p }, fuell = Füllkarten, stufen = Beträge je Seltenheit */
export async function auspacken(box, art, f, fuell, done, { D, stufen } = {}) {
  tonAn(); if (!await auf(box) || !box.isConnected) return;
  if (art === 'taler') zaehlwerk(box, f, stufen, done, D || 3600); else if (art === 'titel') walze(box, f, fuell, done, D || 5200); else if (art === 'mix') karten(box, f, fuell, done, D || 5000); else laufband(box, f, fuell, done, D || 5600, art === 'banner');
  beleben();
}
