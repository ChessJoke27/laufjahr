/* Belohnungen: Taler, Stufen, Medaillen, Laden und offizielle Läufe. Nur Rechnen und Säubern, keine Oberfläche, kein Netz. */
import * as C from './core.js';
import { ALL, evaluate, count } from './challenges.js';
import { MODES } from './team.js';
import { SCENES } from './scene.js';
import { SAMMLUNG, saeubern } from './missionen.js';
import { BANNER, BBY, besitzt } from './banner.js';
import { zaehler } from './rueckblick.js';
import { sauber } from './garten.js';

/* ---------- Taler je Challenge ---------- */
const set = s => new Set(s.split(' '));
const HART = set('dr21 dr30 dr42 dw30 db100 tr650 tr800 tr1000 tr1500 nr150 nr200 tw500 tb1000 tb2000 sk14 sk21 ma20 mk100 all12 w12 hr50 hr100 pa300 f25 z50 du180'), MITTEL = set('dr12 dr15 dr18 dw15 dw20 db50 db75 tr300 tr400 tr500 nr50 nr75 nr100 tw250 tb500 sk10 ma15 mk75 wk30 so10 mo10 hr25 pa330 pa360 f30 z60 du120 se4');
export const worth = c => (c.hidden ? 40 : HART.has(c.id) ? 60 : MITTEL.has(c.id) ? 25 : 10);
export const raceWorth = k => Math.round(20 + k * 2.4);

/* ---------- Laden ---------- */
export const RUBRIK = { rahmen: ['Zierrahmen', 'Schmuck, der zusätzlich außen um deinen Levelrahmen liegt. Such dir aus, was dir gefällt.'], spur: ['Spur', 'So leuchtet dein Weg in der Landschaft.'], begl: ['Begleiter', 'Läuft mit dir mit, steigt mit euren Kilometern auf und bringt dir Taler.'], titel: ['Titel', 'Steht bei deinen Freunden neben deinem Namen.'], extra: ['Besonderes', ''] };
/* Zierrahmen: frei kaufbar, liegen außen um den Levelrahmen */
const ZIER = [['r_ranke', 'Efeuranke', 80], ['r_frost', 'Raureif', 120], ['r_morgen', 'Morgenrot', 180], ['r_lorbeer', 'Goldlorbeer', 190], ['r_bluete', 'Blütenkranz', 260], ['r_kristall', 'Eiskristall', 260], ['r_glut', 'Glut', 350], ['r_polar', 'Polarlicht', 350], ['r_gletscher', 'Gletscher', 450], ['r_lava', 'Lava', 450], ['r_galaxie', 'Galaxie', 700], ['r_phoenix', 'Phönix', 750]].map(([id, t, p]) => ({ id, k: 'rahmen', t, p }));
/* Levelrahmen: gehören zur Stufe, nicht käuflich. Die Zahl ist die Höhe der Plakette im Bild. */
export const LEVEL = [['r_holz', 'Holz', .85], ['r_kupfer', 'Kupfer', .865], ['r_bronze', 'Bronze', .85], ['r_eisen', 'Eisen', .857], ['r_silber', 'Silber', .85], ['r_gold', 'Gold', .85], ['r_platin', 'Platin', .845], ['r_saphir', 'Saphir', .845], ['r_smaragd', 'Smaragd', .84], ['r_rubin', 'Rubin', .843], ['r_diamant', 'Diamant', .845], ['r_sonne', 'Sonnenkrone', .84]];
/* Reihen: Jede Stufe setzt die vorige voraus. [Name, [[id, Titel, Preis], …]] */
export const REIHEN = { spur: [
  ['Licht', [['s_gold', 'Goldspur', 60], ['s_stern', 'Sternenstaub', 210], ['s_komet', 'Komet', 420]]],
  ['Kälte', [['s_eis', 'Eisspur', 60], ['s_polar', 'Nordlicht', 300]]],
  ['Wärme', [['s_bogen', 'Abendrot', 260], ['s_glut', 'Feuerspur', 380]]],
  ['Spuren', [['s_pfote', 'Pfoten', 160]]]
] };
/* Begleiter: [id, Name, Preis, ab Stufe, Vorteil, Taler, Bedingung(Eintrag, Serie)] */
const T0 = (e, a, b) => !!e.t && e.t >= a && e.t < b, act = e => e.a !== 'rest';
const TIERE = [
  ['b_schnecke', 'Schnecke', 40, 1, 'für jeden Spaziergang', 2, e => e.a === 'walk'], ['b_ente', 'Ente', 60, 1, 'bei Regen (abgehakt unter „Was war dabei?“)', 6, e => (e.q || []).includes('rain')],
  ['b_igel', 'Igel', 80, 1, 'für Starts nach 19 Uhr', 3, e => T0(e, '19:00', '24')], ['b_katze', 'Katze', 80, 1, 'für jeden Rasttag', 2, e => e.a === 'rest'], ['b_hund', 'Hund', 80, 1, 'für jeden Lauf', 2, e => e.a === 'run'], ['b_hase', 'Hase', 90, 1, 'für Läufe ab 3 km mit Pace unter 6:00', 4, e => e.a === 'run' && e.k >= 3 && e.s && e.s / e.k < 360],
  ['b_schildi', 'Schildkröte', 100, 2, 'ab einer Stunde am Stück', 5, e => act(e) && e.s >= 3600], ['b_pinguin', 'Pinguin', 180, 2, 'im Dezember, Januar und Februar', 3, e => act(e) && ['12', '01', '02'].includes(e.d.slice(5, 7))], ['b_fuchs', 'Fuchs', 180, 2, 'für Starts zwischen 4 und 8 Uhr', 4, e => T0(e, '04:00', '08:00')], ['b_eule', 'Eule', 180, 3, 'für Starts nach 21 Uhr', 5, e => T0(e, '21:00', '24')],
  ['b_hirsch', 'Hirsch', 190, 3, 'im Wald (abgehakt unter „Was war dabei?“)', 4, e => (e.q || []).includes('wald')], ['b_wolf', 'Wolf', 240, 4, 'für Läufe ab 10 km', 8, e => e.a === 'run' && e.k >= 10], ['b_roboter', 'Roboter', 260, 4, 'für Einträge mit Dauer und Startzeit', 3, e => act(e) && e.s && e.t],
  ['b_hubi', 'Hubschrauber', 290, 5, 'für Radtouren ab 20 km', 8, e => e.a === 'bike' && e.k >= 20], ['b_ufo', 'Ufo', 320, 6, 'rund um Vollmond und Neumond', 10, e => { const m = C.moon(e.d); return act(e) && (m < .04 || m > .96 || Math.abs(m - .5) < .04); }], ['b_drache', 'Drache', 450, 7, 'ab drei aktiven Tagen am Stück', 4, (e, st) => act(e) && st >= 3]
].map(([id, t, p, ab, x, g, f]) => ({ id, k: 'begl', t, p, ab, x, g, f }));
export const LADEN = [...ZIER, ...Object.entries(REIHEN).flatMap(([k, l]) => l.flatMap(([, q]) => q.map(([id, t, p], i) => ({ id, k, t, p, v: i ? q[i - 1][0] : '' })))), ...TIERE,
  ...[['t_sofa', 'Sofabezwinger', 20], ['t_frueh', 'Frühaufsteher', 30], ['t_eule', 'Nachteule', 30], ['t_regen', 'Regenläufer', 30], ['t_tempo', 'Tempomacher', 50], ['t_marsch', 'Marschierer', 50], ['t_stern', 'Sterngucker', 60], ['t_pi', 'Pi-Läufer', 60], ['t_berg', 'Bergziege', 60], ['t_km', 'Kilometerfresser', 90], ['t_eisern', 'Unaufhaltsam', 240], ['t_legende', 'Legende', 560]].map(([id, t, p]) => ({ id, k: 'titel', t, p })),
  { id: 'x_szene', k: 'extra', t: 'Landschaft frei wählen', p: 400 }];
/* Was fehlt noch zum Kauf? '' = kaufbar */
export const locked = (q, X, lvl) => (q.v && !X.kauf[q.v] ? `Erst ${BYID[q.v].t}` : q.ab > lvl ? `Ab Stufe ${q.ab}` : '');

/* ---------- Begleiter: Kilometer, Stufen, Vorteile ---------- */
export const TSTUFEN = [0, 15, 45, 100, 180, 300], SNACK = 5;
const petLevel = xp => { let i = 0; while (i + 1 < TSTUFEN.length && xp >= TSTUFEN[i + 1]) i++; return i + 1; };
const FAKTOR = [1, 1, 2, 2, 3, 3];
export const petFactor = l => FAKTOR[l - 1];
function pets(years, X) {
  const tl = Object.entries(X.an.tl).sort((a, b) => (a[0] < b[0] ? -1 : 1)), P = {}, at = d => { let id = ''; for (const [k, v] of tl) { if (k > d) break; id = v; } return id; };
  const get = id => (P[id] = P[id] || { xp: (X.an.tf[id] ? X.an.tf[id].n : 0) * SNACK, km: 0, n: 0, taler: 0 });
  for (const t of TIERE) if (X.kauf[t.id]) get(t.id);
  for (const { y, list } of years) { const st = C.streaks(list, y + '-01-01'); for (const e of list) { const id = at(e.d), t = id && BYID[id]; if (!t || !X.kauf[id]) continue; const q = get(id); if (t.f(e, st.at[e.d] || 0)) q.taler += t.g * FAKTOR[petLevel(q.xp) - 1]; if (e.a !== 'rest') { q.n++; q.km += e.k; q.xp += e.a === 'bike' ? e.k * .3 : e.k; } } }
  for (const q of Object.values(P)) q.lvl = petLevel(q.xp); return P;
}
const BYID = C.dict([...LADEN, ...SAMMLUNG, ...BANNER.filter(b => b.k)]);
export const item = id => BYID[id];
export const TIPP = 30;
const price = id => (BYID[id] ? BYID[id].p : /^h\d\d$/.test(id) ? TIPP : 0);

/* ---------- Zusatzdaten (Geburtstag, Käufe, Läufe, Ergebnisse) säubern ---------- */
const txt = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n), num = (v, hi) => { const x = Number(v); return x > 0 && x <= hi ? x : 0; };
const BDAY = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
export function cleanExtras(x) {
  x = x && typeof x === 'object' ? x : {}; const o = { lvl: 0, bday: BDAY.test(x.bday) ? x.bday : '', kauf: {}, an: {}, races: [], siege: {} };
  for (const id of Object.keys(x.kauf || {})) if (price(id)) o.kauf[id] = true;
  const a = x.an && typeof x.an === 'object' ? x.an : {}; o.mi = saeubern(a.tn && a.tn._m, sauber); for (const id of Object.keys(o.mi.G)) if (BYID[id]) o.kauf[id] = true; else delete o.mi.G[id];   // Geschenktes aus Kisten
  for (const k of ['rahmen', 'spur', 'begl', 'titel']) if (BYID[a[k]] && BYID[a[k]].k === k && o.kauf[a[k]]) o.an[k] = a[k];
  o.an.tl = {}; o.an.tn = {}; o.an.tf = {}; const mine = id => BYID[id] && BYID[id].k === 'begl' && o.kauf[id];
  for (const [d, id] of Object.entries(a.tl || {}).slice(0, 5000)) if (C.validDate(d) && (id === '' || mine(id))) o.an.tl[d] = id;
  if (o.an.begl && !Object.keys(o.an.tl).length) o.an.tl['2026-12-25'] = o.an.begl;                // vor Version 1.8 gekauft
  o.lvl = Math.min(LEVEL.length, Math.floor(num(a.tn && a.tn._lvl, 99)));                       // eigene Stufe, damit Freunde den Levelrahmen sehen
  const M = (a.tn && a.tn._m) || {}; o.mi.B = {}; for (const b of BANNER) if (b.r && M.B && C.validDate(String(M.B[b.id]))) o.mi.B[b.id] = M.B[b.id];
  o.mi.Z = {}; for (const [y, g] of Object.entries(M.Z || {})) if (/^20\d\d$/.test(y) && g && typeof g === 'object') o.mi.Z[y] = g;                 // verborgene Jahresziele
  o.mi.J = zaehler(M.J);
  o.mi.sicht = M.sicht && typeof M.sicht === 'object' ? M.sicht : {};
  o.mi.bn = typeof M.bn === 'string' && besitzt(BBY[M.bn], o, o.lvl) ? M.bn : '';
  for (const [id, n] of Object.entries(a.tn || {})) if (mine(id) && txt(n, 16)) o.an.tn[id] = txt(n, 16);
  for (const [id, f] of Object.entries(a.tf || {})) if (mine(id) && f && C.validDate(String(f.d))) o.an.tf[id] = { n: Math.round(num(f.n, 3000)), d: f.d };
  if (o.kauf.x_szene && SCENES.includes(a.szene)) o.an.szene = a.szene;
  for (const [id, r] of Object.entries(x.races || {}).slice(0, 200)) if (/^r[a-z0-9]{5,24}$/.test(id) && r && C.validDate(String(r.d)) && num(r.k, 300)) o.races.push({ id, n: txt(r.n, 60) || 'Lauf', o: txt(r.o, 40), d: r.d, k: Math.round(num(r.k, 300) * 100) / 100, z: Math.round(num(r.z, 172800)), nr: txt(r.nr, 12), s: Math.round(num(r.s, 172800)), pl: txt(r.pl, 20), ok: r.ok === true });
  o.races.sort((p, q) => (p.d < q.d ? -1 : 1));
  for (const [id, s] of Object.entries(x.siege || {}).slice(0, 500)) if (/^[A-Za-z0-9]{1,40}$/.test(id) && s && Object.hasOwn(MODES, s.a) && C.validDate(String(s.d))) o.siege[id] = { t: txt(s.t, 40), a: s.a, d: s.d, w: s.w === true, p: Math.round(num(s.p, 1100)) };
  return o;
}

/* ---------- Taler, Stufe, Medaillen ---------- */
export const STUFEN = [[0, 'Spaziergänger'], [100, 'Einsteiger'], [250, 'Jogger'], [500, 'Läufer'], [900, 'Langstreckler'], [1400, 'Ausdauertalent'], [2100, 'Marathoni'], [3000, 'Ultraläufer'], [4200, 'Laufwunder'], [6000, 'Jahreslegende'], [8000, 'Unaufhaltbar'], [10500, 'Sonnenläufer']];
export function level(p) { let i = 0; while (i + 1 < STUFEN.length && p >= STUFEN[i + 1][0]) i++; const n = STUFEN[i + 1]; return { nr: i + 1, t: STUFEN[i][1], next: n ? n[0] : null, from: STUFEN[i][0] }; }

/* years: [{y, list, goals}]; Challenges zählen hier ohne Freundesdaten, damit der Kontostand nicht schwankt */
export function balance(years, X) {
  const M = [], src = { Challenges: 0, 'Aktive Tage': 0, Monatsmedaillen: 0, Jahresziele: 0, 'Offizielle Läufe': 0, 'Mit Freunden': 0, Begleiter: 0, 'Missionen und Funde': X.mi.taler }, tiere = pets(years, X);
  const jahre = []; for (const q of Object.values(tiere)) src.Begleiter += q.taler;
  for (const { y, list, goals } of years) {
    const R = evaluate(list, y, []), n = count(R); jahre.push(n); for (const c of ALL) if (R[c.id].d) src.Challenges += worth(c);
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
  const earned = Object.values(src).reduce((a, b) => a + b, 0), spent = Object.keys(X.kauf).reduce((a, id) => a + (X.mi.G[id] ? 0 : price(id)), 0) + Object.values(X.an.tf).reduce((a, f) => a + f.n * SNACK, 0) + X.mi.aus;
  return { tiere, jahre, earned, spent, left: Math.max(0, earned - spent + X.mi.ein), src, medals: M.sort((a, b) => (a.d < b.d ? 1 : -1)), level: level(earned) };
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
