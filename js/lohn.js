/* Belohnungen: Taler, Stufen, Medaillen, Laden und offizielle Läufe. Nur Rechnen und Säubern, keine Oberfläche, kein Netz. */
import * as C from './core.js';
import { ALL, evaluate, count } from './challenges.js';
import { MODES } from './team.js';
import { SCENES } from './scene.js';

/* ---------- Taler je Challenge ---------- */
const set = s => new Set(s.split(' '));
const HART = set('dr21 dr30 dr42 dw30 db100 tr650 tr800 tr1000 tr1500 nr150 nr200 tw500 tb1000 tb2000 sk14 sk21 ma20 mk100 all12 w12 hr50 hr100 pa300 f25 z50 du180'), MITTEL = set('dr12 dr15 dr18 dw15 dw20 db50 db75 tr300 tr400 tr500 nr50 nr75 nr100 tw250 tb500 sk10 ma15 mk75 wk30 so10 mo10 hr25 pa330 pa360 f30 z60 du120 se4');
export const worth = c => (c.hidden ? 40 : HART.has(c.id) ? 60 : MITTEL.has(c.id) ? 25 : 10);
export const raceWorth = k => Math.round(20 + k * 2.4);

/* ---------- Laden ---------- */
export const RUBRIK = { rahmen: ['Rahmen', 'Ein Ring um dein Bild, den auch deine Freunde sehen.'], spur: ['Spur', 'So sieht dein Weg in der Landschaft aus.'], begl: ['Begleiter', 'Läuft auf der Startseite hinter dir her.'], titel: ['Titel', 'Steht bei deinen Freunden unter deinem Namen.'], extra: ['Besonderes', ''] };
export const LADEN = [
  ['r_holz', 'rahmen', 'Holz', 30], ['r_bronze', 'rahmen', 'Bronze', 50], ['r_silber', 'rahmen', 'Silber', 90], ['r_gold', 'rahmen', 'Gold', 260], ['r_lorbeer', 'rahmen', 'Lorbeer', 190], ['r_polar', 'rahmen', 'Polarlicht', 350], ['r_glut', 'rahmen', 'Glut', 350],
  ['s_gold', 'spur', 'Goldspur', 60], ['s_eis', 'spur', 'Eisspur', 60], ['s_pfote', 'spur', 'Pfoten', 160], ['s_stern', 'spur', 'Sternenstaub', 210], ['s_bogen', 'spur', 'Abendrot', 260],
  ['b_schnecke', 'begl', 'Schnecke', 40, '🐌'], ['b_ente', 'begl', 'Ente', 60, '🦆'], ['b_hund', 'begl', 'Hund', 80, '🐕'], ['b_katze', 'begl', 'Katze', 80, '🐈'], ['b_igel', 'begl', 'Igel', 80, '🦔'], ['b_hase', 'begl', 'Hase', 90, '🐇'], ['b_pinguin', 'begl', 'Pinguin', 180, '🐧'], ['b_hirsch', 'begl', 'Hirsch', 190, '🦌'], ['b_roboter', 'begl', 'Roboter', 260, '🤖'], ['b_hubi', 'begl', 'Hubschrauber', 290, '🚁'], ['b_ufo', 'begl', 'Ufo', 320, '🛸'], ['b_drache', 'begl', 'Drache', 450, '🐉'],
  ['t_sofa', 'titel', 'Sofabezwinger', 20], ['t_frueh', 'titel', 'Frühaufsteher', 30], ['t_eule', 'titel', 'Nachteule', 30], ['t_regen', 'titel', 'Regenläufer', 30], ['t_tempo', 'titel', 'Tempomacher', 50], ['t_marsch', 'titel', 'Marschierer', 50], ['t_stern', 'titel', 'Sterngucker', 60], ['t_pi', 'titel', 'Pi-Läufer', 60], ['t_berg', 'titel', 'Bergziege', 60], ['t_km', 'titel', 'Kilometerfresser', 90], ['t_eisern', 'titel', 'Unaufhaltsam', 240], ['t_legende', 'titel', 'Legende', 560],
  ['x_szene', 'extra', 'Landschaft frei wählen', 400]
].map(([id, k, t, p, i]) => ({ id, k, t, p, i: i || '' }));
const BYID = Object.fromEntries(LADEN.map(x => [x.id, x]));
export const item = id => BYID[id];
export const TIPP = 30;
const price = id => (BYID[id] ? BYID[id].p : /^h\d\d$/.test(id) ? TIPP : 0);

/* ---------- Zusatzdaten (Geburtstag, Käufe, Läufe, Ergebnisse) säubern ---------- */
const txt = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n), num = (v, hi) => { const x = Number(v); return x > 0 && x <= hi ? x : 0; };
export const BDAY = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
export function cleanExtras(x) {
  x = x && typeof x === 'object' ? x : {}; const o = { bday: BDAY.test(x.bday) ? x.bday : '', kauf: {}, an: {}, races: [], siege: {} };
  for (const id of Object.keys(x.kauf || {})) if (price(id)) o.kauf[id] = true;
  const a = x.an || {}; for (const k of ['rahmen', 'spur', 'begl', 'titel']) if (BYID[a[k]] && BYID[a[k]].k === k && o.kauf[a[k]]) o.an[k] = a[k];
  if (o.kauf.x_szene && SCENES.includes(a.szene)) o.an.szene = a.szene;
  for (const [id, r] of Object.entries(x.races || {}).slice(0, 200)) if (/^r[a-z0-9]{5,24}$/.test(id) && r && C.validDate(String(r.d)) && num(r.k, 300)) o.races.push({ id, n: txt(r.n, 60) || 'Lauf', o: txt(r.o, 40), d: r.d, k: Math.round(num(r.k, 300) * 100) / 100, z: Math.round(num(r.z, 172800)), nr: txt(r.nr, 12), s: Math.round(num(r.s, 172800)), pl: txt(r.pl, 20), ok: r.ok === true });
  o.races.sort((p, q) => (p.d < q.d ? -1 : 1));
  for (const [id, s] of Object.entries(x.siege || {}).slice(0, 500)) if (s && Object.hasOwn(MODES, s.a) && C.validDate(String(s.d))) o.siege[id] = { t: txt(s.t, 40), a: s.a, d: s.d, w: s.w === true, p: Math.round(num(s.p, 200)) };
  return o;
}

/* ---------- Taler, Stufe, Medaillen ---------- */
export const STUFEN = [[0, 'Spaziergänger'], [100, 'Einsteiger'], [250, 'Jogger'], [500, 'Läufer'], [900, 'Langstreckler'], [1400, 'Ausdauertalent'], [2100, 'Marathoni'], [3000, 'Ultraläufer'], [4200, 'Laufwunder'], [6000, 'Jahreslegende']];
export function level(p) { let i = 0; while (i + 1 < STUFEN.length && p >= STUFEN[i + 1][0]) i++; const n = STUFEN[i + 1]; return { nr: i + 1, t: STUFEN[i][1], next: n ? n[0] : null, from: STUFEN[i][0] }; }

/* years: [{y, list, goals}]; Challenges zählen hier ohne Freundesdaten, damit der Kontostand nicht schwankt */
export function balance(years, X) {
  const M = [], src = { Challenges: 0, 'Aktive Tage': 0, Monatsmedaillen: 0, Jahresziele: 0, 'Offizielle Läufe': 0, 'Mit Freunden': 0 };
  for (const { y, list, goals } of years) {
    const R = evaluate(list, y, []), n = count(R); for (const c of ALL) if (R[c.id].d) src.Challenges += worth(c);
    src['Aktive Tage'] += C.activeDays(list) * 2;
    const ds = ALL.filter(c => R[c.id].d).map(c => R[c.id].d).sort();
    for (const [z, tone] of [[25, 'bronze'], [50, 'bronze'], [100, 'silber'], [150, 'gold'], [200, 'gold']]) if (n >= z) M.push({ id: `c${y}${z}`, i: '🏆', t: `${z} Challenges`, x: `${z} von 200 Challenges ${y} geschafft`, d: ds[z - 1], tone, k: 'chal' });
    for (let m = 1; m <= 12; m++) {
      const l = list.filter(e => +e.d.slice(5, 7) === m && e.a !== 'rest'), a = C.activeDays(l), tone = a >= 16 ? 'gold' : a >= 12 ? 'silber' : a >= 8 ? 'bronze' : ''; if (!tone) continue;
      src.Monatsmedaillen += { gold: 40, silber: 20, bronze: 10 }[tone]; const days = [...new Set(l.map(e => e.d))]; M.push({ id: `m${y}${m}`, i: String(a), t: `${C.MONTHS[m - 1]} ${y}`, x: `An ${a} Tagen aktiv`, d: days[{ gold: 15, silber: 11, bronze: 7 }[tone]], tone, k: 'monat' });
    }
    for (const a of C.MOVE) if (goals[a]) { let v = 0; const e = list.find(q => q.a === a && (v += q.k) >= goals[a] - 1e-6); if (e) { src.Jahresziele += 50; M.push({ id: `z${y}${a}`, i: C.SPORTS[a].i, t: `Jahresziel ${C.SPORTS[a].t}`, x: `${C.fmt(goals[a])} km im Jahr ${y}`, d: e.d, tone: 'gold', k: 'ziel' }); } }
  }
  for (const r of X.races) if (r.ok) { src['Offizielle Läufe'] += raceWorth(r.k); M.push({ id: r.id, i: C.fmt(r.k), t: r.n, x: `${C.fmt2(r.k)} km${r.s ? ' in ' + C.dur(r.s) : ''}${r.pl ? ', Platz ' + r.pl : ''}`, d: r.d, tone: r.k >= 21 ? 'gold' : r.k >= 10 ? 'silber' : 'bronze', k: 'lauf', race: r.id }); }
  for (const [id, s] of Object.entries(X.siege)) { src['Mit Freunden'] += s.p; if (s.w) M.push({ id, i: MODES[s.a].m ? '🤝' : '⚔️', t: s.t, x: MODES[s.a].m ? 'Gemeinsam geschafft' : 'Duell gewonnen', d: s.d, tone: s.p >= 80 ? 'gold' : s.p >= 40 ? 'silber' : 'bronze', k: 'team' }); }
  const earned = Object.values(src).reduce((a, b) => a + b, 0), spent = Object.keys(X.kauf).reduce((a, id) => a + price(id), 0);
  return { earned, spent, left: Math.max(0, earned - spent), src, medals: M.sort((a, b) => (a.d < b.d ? 1 : -1)), level: level(earned) };
}
/* Medaille als Zeichnung */
const TON = { gold: ['#fbe7a8', '#d9a93a', '#8f6414'], silber: ['#f5f7fa', '#b4bcc8', '#6d7684'], bronze: ['#f0c8a2', '#b9743f', '#6e3d1b'] }, BAND = { lauf: ['#2f5d8a', '#e9e4d8'], monat: ['#4f7a5c', '#e9e4d8'], chal: ['#8a5a2f', '#e9d9b4'], ziel: ['#7a3f4a', '#ecd6c6'], team: ['#5a4f86', '#d9d3ea'] };
export function medal(m, size = 84) {
  const [a, b, c] = TON[m.tone], [p, q] = BAND[m.k], id = 'md' + m.tone, t = C.esc(m.i), long = [...m.i].length > 3;
  return `<svg class="med" viewBox="0 0 100 126" width="${size}" height="${size * 1.26}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><path d="M22 0h26l12 46l-20 8z" fill="${p}"/><path d="M31 0h8l12 48l-8 3z" fill="${q}"/><path d="M78 0h-26l-12 46l20 8z" fill="${p}"/><path d="M69 0h-8l-12 48l8 3z" fill="${q}"/><circle cx="50" cy="84" r="40" fill="url(#${id})"/><circle cx="50" cy="84" r="40" fill="none" stroke="${c}" stroke-opacity=".55" stroke-width="1.5"/><circle cx="50" cy="84" r="32" fill="none" stroke="${a}" stroke-width="2"/><circle cx="50" cy="84" r="31" fill="${b}" fill-opacity=".45"/><text x="50" y="${long ? 91 : 95}" text-anchor="middle" fill="#2b1d0c" style="font:700 ${long ? 19 : 29}px Fredoka,sans-serif">${t}</text><path class="shine" d="M22 60L46 48L70 118L52 123z" fill="#fff" opacity=".22"/></svg>`;
}

/* Vorschläge: Termine nur, wo sie für 2027 veröffentlicht sind (Stand 25.12.2026) */
export const REGION = [
  { n: 'Darß-Marathon', o: 'Born auf dem Darß', d: '2027-04-24', k: 21.1 }, { n: 'Rostocker Citylauf', o: 'Rostock', d: '2027-05-23', k: 10 }, { n: 'Stralsunder Hospizlauf', o: 'Stralsund', d: '2027-05-29', k: 5 },
  { n: 'Marathon Nacht Rostock', o: 'Rostock', d: '2027-07-31', k: 21.1 }, { n: 'Kap-Arkona-Lauf', o: 'Altenkirchen, Rügen', d: '2027-10-02', k: 10 }, { n: 'Rügenbrücken-Marathon', o: 'Stralsund', d: '', k: 10, x: 'meist im Oktober' }
];
