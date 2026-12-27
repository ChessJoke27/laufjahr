/* Gemeinsame Challenges: Vorlagen, Säubern fremder Daten und Auswertung. Kennt weder Netz noch Oberfläche. */
import { addDays, diffDays, fmt, validDate, dict, ICONS, MOVE } from './core.js';
import { idee, aufgaben, anteil, LOHN } from './ausflug.js';
import { IDEEN, passt, zielVon, zeig, hinweis } from './duelle.js';

/* Arten: m = miteinander (alle gewinnen zusammen), sonst gegeneinander */
export const MODES = {
  sum: { m: 1, t: 'Zusammen Kilometer sammeln', e: 'km' }, each: { m: 1, t: 'Jeder schafft das Ziel', e: 'km' }, union: { m: 1, t: 'Jeden Tag ist jemand aktiv', e: 'Tage' }, same: { m: 1, t: 'Alle am selben Tag aktiv', e: 'Tage' },
  zaehl: { m: 1, a: 1, t: 'Zusammen zählen', e: '' }, teil: { m: 1, a: 1, t: 'Jeder erfüllt seine Aufgabe', e: '' },      // a = selbst gemeldet, siehe ausflug.js
  vs: { t: 'Wer sammelt mehr Kilometer?', e: 'km' }, vsdays: { t: 'Wer ist an mehr Tagen aktiv?', e: 'Tage' }, vscount: { t: 'Wer ist öfter unterwegs?', e: 'mal' }, vsmax: { t: 'Wer schafft die weiteste Runde?', e: 'km' }, vsmin: { t: 'Wer ist länger unterwegs?', e: 'min' }, vspace: { t: 'Wer ist schneller?', e: '/km' }, vsstreak: { t: 'Wer schafft die längste Serie?', e: 'Tage' },
  race: { r: 1, t: 'Wer erreicht das Ziel zuerst?', e: 'km' }, racedays: { r: 1, t: 'Wer ist zuerst an so vielen Tagen aktiv?', e: 'Tage' }, racecnt: { r: 1, t: 'Wer war zuerst so oft unterwegs?', e: 'mal' }, chal: { r: 1, t: 'Wer schafft die Challenge zuerst?', e: '' },
  hoch: { t: 'Der höchste Wert gewinnt', e: '' }, tief: { t: 'Die kleinste Abweichung gewinnt', e: '' }, zuerst: { r: 1, t: 'Wer ist zuerst fertig?', e: '' }, spez: { t: 'Punkt für Punkt', e: '' }
};
/* [id, Gruppe, Symbol, Titel, Text, Art, Sport, Ziel, Tage, Taler] */
export const VOR = [
  ['p10', 'paar', '👟', 'Erste gemeinsame Zehn', 'Lauft in einer Woche zusammen 10 km', 'sum', 'run', 10, 7, 25],
  ['p42', 'paar', '🏅', 'Marathon zu zweit', 'Teilt euch einen Marathon: 42,2 km in 14 Tagen', 'sum', 'run', 42.2, 14, 50],
  ['p100', 'paar', '💯', 'Hunderterduo', 'Lauft in einem Monat zusammen 100 km', 'sum', 'run', 100, 30, 80],
  ['pstaf', 'paar', '🔥', 'Staffelstab', 'Sieben Tage lang ist jeden Tag mindestens einer von euch aktiv', 'union', 'all', 7, 7, 40],
  ['pstaf2', 'paar', '🌋', 'Große Staffel', 'Drei Wochen lang ist jeden Tag mindestens einer aktiv', 'union', 'all', 21, 21, 90],
  ['psync', 'paar', '🪞', 'Im Gleichschritt', 'Seid in zwei Wochen an 5 Tagen beide aktiv', 'same', 'all', 5, 14, 40],
  ['pfair', 'paar', '⚖️', 'Halbe-halbe', 'Jeder von euch läuft in einer Woche 15 km', 'each', 'run', 15, 7, 50],
  ['prad', 'paar', '🚲', 'Tandem', 'Radelt in einem Monat zusammen 200 km', 'sum', 'bike', 200, 30, 60],
  ['pgeh', 'paar', '🥾', 'Spaziergangsfreunde', 'Geht in zwei Wochen zusammen 40 km', 'sum', 'walk', 40, 14, 40],
  ['pwe', 'paar', '🏕️', 'Wochenendtrip', 'Schafft an einem Wochenende zusammen 25 km, egal wie', 'sum', 'all', 25, 2, 40],
  ['g75', 'gruppe', '🐺', 'Das Rudel', 'Lauft in zwei Wochen zusammen 75 km', 'sum', 'run', 75, 14, 50],
  ['ghst', 'gruppe', '⚓', 'Von Rostock nach Stralsund', 'Sammelt in zwei Wochen zusammen 80 km, etwa die Strecke zwischen beiden Städten', 'sum', 'all', 80, 14, 50],
  ['gber', 'gruppe', '🐻', 'Von Rostock nach Berlin', 'Sammelt in einem Monat zusammen 230 km', 'sum', 'all', 230, 30, 90],
  ['g500', 'gruppe', '🦅', 'Fünfhundert', 'Schafft in einem Monat zusammen 500 km', 'sum', 'all', 500, 30, 120],
  ['gkett', 'gruppe', '⛓️', 'Eiserne Kette', 'Zwei Wochen lang ist jeden Tag mindestens einer aktiv', 'union', 'all', 14, 14, 60],
  ['gsync', 'gruppe', '🎯', 'Alle auf einmal', 'Seid an 3 Tagen im Monat alle aktiv', 'same', 'all', 3, 30, 60],
  ['g10', 'gruppe', '🎖️', 'Keiner bleibt zurück', 'Jeder läuft in zwei Wochen mindestens 10 km', 'each', 'run', 10, 14, 50],
  ['gmar', 'gruppe', '🪖', 'Marschkompanie', 'Jeder geht in einer Woche mindestens 20 km', 'each', 'walk', 20, 7, 70],
  ['gtour', 'gruppe', '🚴', 'Peloton', 'Radelt in einem Monat zusammen 600 km', 'sum', 'bike', 600, 30, 90]
].map(vor);
function vor([id, g, i, t, x, art, sport, ziel, tage, taler]) { return { id, g, i, t, x, art, sport, ziel, tage, taler }; }
/* Duelle aus Version 1.7 und 1.8: nur noch zum Anzeigen laufender Duelle */
const ALT = [
  ['dwo', 'duell', '⚔️', 'Wochenduell', 'Wer läuft in 7 Tagen mehr?', 'vs', 'run', 0, 7, 30],
  ['dmo', 'duell', '👑', 'Monatskrone', 'Wer läuft in 30 Tagen mehr?', 'vs', 'run', 0, 30, 70],
  ['dall', 'duell', '🌪️', 'Alles zählt', 'Wer sammelt in 14 Tagen mehr Kilometer, egal wie?', 'vs', 'all', 0, 14, 40],
  ['dtag', 'duell', '📆', 'Dauerbrenner', 'Wer ist in 14 Tagen an mehr Tagen aktiv?', 'vsdays', 'all', 0, 14, 40],
  ['d20', 'duell', '🚀', 'Wer zuerst 20 läuft', 'Der Erste mit 20 km gewinnt', 'race', 'run', 20, 30, 40],
  ['d50', 'duell', '🏁', 'Rennen bis fünfzig', 'Der Erste mit 50 km gewinnt', 'race', 'run', 50, 60, 70],
  ['drad', 'duell', '🚵', 'Kettenduell', 'Wer radelt in 14 Tagen mehr?', 'vs', 'bike', 0, 14, 40],
  ['dgeh', 'duell', '🐢', 'Schrittmacher', 'Wer geht in 7 Tagen mehr?', 'vs', 'walk', 0, 7, 30]
].map(vor);
export const VBY = dict([...VOR, ...ALT]);
export const KINDS = { paar: 'Zu zweit', gruppe: 'In der Gruppe' };

/* ---------- Duelle ---------- */
/* [id, Gruppe, Symbol, Titel, Art, Sportarten, Bedingung] */
export const DKAT = { weit: 'So weit wie möglich', oft: 'So oft wie möglich', tempo: 'So schnell wie möglich', zuerst: 'Wer ist zuerst fertig?' };
const RWB = ['run', 'walk', 'bike'], ALLE = ['all', ...RWB];
export const DUELL = [
  ['km', 'weit', '📏', 'Kilometerjagd', 'vs', ALLE], ['max', 'weit', '🗺️', 'Weiteste Runde', 'vsmax', RWB], ['min', 'weit', '⏳', 'Langer Atem', 'vsmin', ALLE],
  ['oft', 'oft', '🔁', 'Immer wieder raus', 'vscount', RWB], ['tag', 'oft', '📆', 'Dauerbrenner', 'vsdays', ['all']], ['ser', 'oft', '🔥', 'Längste Serie', 'vsstreak', ['all']], ['fru', 'oft', '🌅', 'Frühe Vögel', 'vscount', ['all'], 'fru'], ['spa', 'oft', '🌙', 'Abendschicht', 'vscount', ['all'], 'spa'],
  ['pac', 'tempo', '⚡', 'Tempoduell', 'vspace', RWB],
  ['zkm', 'zuerst', '🚀', 'Kilometerrennen', 'race', ALLE], ['ztg', 'zuerst', '🏁', 'Tagerennen', 'racedays', ['all']], ['zof', 'zuerst', '🎯', 'Volle Strichliste', 'racecnt', RWB], ['zei', 'zuerst', '🏔️', 'Das große Ding', 'racecnt', RWB]
].map(([id, k, i, t, art, sports, cond]) => ({ id, k, i, t, art, sports, cond: cond || '' }));
/* dazu die 125 Ideen aus duelle.js, Kennung k001 bis k125 */
const kid = q => 'k' + String(q.nr).padStart(3, '0');
export const WEITERE = IDEEN.filter(q => !DUELL.some(x => x.t === q.t)).map(q => ({ id: kid(q), th: q.th, i: q.i, t: q.t }));   // ohne die, die es oben mit eigenen Einstellungen gibt
export const DBY = dict([...DUELL, ...IDEEN.map(q => ({ ...q, id: kid(q), frei: !q.sport, sports: q.sport ? [q.sport] : ALLE }))]);
export const TAGE = [[1, '1 Tag'], [3, '3 Tage'], [7, '1 Woche'], [14, '2 Wochen'], [30, '1 Monat']];
const byT = (tage, l) => l[tage <= 3 ? 0 : tage <= 7 ? 1 : tage <= 14 ? 2 : 3];
/* Auswahl und Vorgabe für Ziel und Mindeststrecke, passend zu Sportart und Dauer */
export function options(id, sport, tage) {
  const S = sport, o = { ziel: [], min: [], z: 0, m: 0 }; if (DBY[id].nr) return { ...o, z: zielVon(DBY[id], sport, tage) };
  if (id === 'zkm') { o.ziel = { all: [10, 20, 50, 100], run: [5, 10, 20, 50], walk: [5, 10, 25, 50], bike: [20, 50, 100, 200] }[S]; o.z = byT(tage, o.ziel); }
  if (id === 'ztg') { o.ziel = [2, 3, 5, 8, 15].filter(x => x <= tage); o.z = byT(tage, [2, 3, 8, 15]); }
  if (id === 'zof') { o.ziel = [2, 3, 5, 10]; o.z = byT(tage, o.ziel); }
  if (id === 'zei') { o.z = 1; o.min = { run: [5, 10, 15, 21], walk: [5, 10, 15, 25], bike: [20, 40, 60, 100] }[S]; o.m = byT(tage, o.min); }
  if (id === 'oft' || id === 'zof') { o.min = { run: [1, 2, 3, 5], walk: [1, 2, 3, 5], bike: [3, 5, 10, 20] }[S]; o.m = o.min[1]; }
  if (id === 'pac') { o.min = { run: [1, 3, 5, 10], walk: [1, 2, 5, 10], bike: [5, 10, 20, 40] }[S]; o.m = o.min[1]; }
  return o;
}
/* Kennung im Feld „vor“: q + Duell + Mindeststrecke, z davor heißt aus der Duellkiste */
export const code = (id, min, rad, r) => (DBY[id].nr ? id + (rad ? 'r' + r : '') : `q${id}${min || ''}`);
export function info(v) {
  const n = /^(k\d{3})(?:r([0-4]))?$/.exec(v || ''); if (n) return DBY[n[1]] ? { ...DBY[n[1]], rad: n[2] !== undefined, r: +n[2] || 0 } : null;
  const m = /^(z?)q([a-z]{2,3})(\d{0,3})$/.exec(v || ''), q = m && DBY[m[2]]; return q ? { ...q, min: +m[3] || 0, rad: !!m[1] } : null;
}
const WAS = { all: ['eine Einheit', 'Einheiten'], run: ['einen Lauf', 'Läufe'], walk: ['einen Spaziergang', 'Spaziergänge'], bike: ['eine Radtour', 'Radtouren'] }, TUT = { all: 'sammelt', run: 'läuft', walk: 'geht', bike: 'radelt' };
export const einheiten = (s, n) => (n === 1 ? { all: 'Einheit', run: 'Lauf', walk: 'Spaziergang', bike: 'Radtour' }[s] : WAS[s][1]);
const NUR = { run: 'nur Laufen', walk: 'nur Gehen', bike: 'nur Rad' };
export function duelText({ art, sport: s, ziel: z, min, cond, x, frei }) {
  if (x) return x.replace('{z}', fmt(z)).replace(/([.?])$/, (_, p) => (frei && NUR[s] ? ` (${NUR[s]})` : '') + p);
  const ab = min ? ` ab ${min} km` : '', b = { fru: ' mit Start vor 8 Uhr', spa: ' mit Start nach 19 Uhr' }[cond] || '';
  switch (art) {
    case 'vs': return `Wer ${TUT[s]} mehr Kilometer${s === 'all' ? ', egal wie' : ''}?`;
    case 'vsdays': return 'Wer ist an mehr Tagen aktiv?';
    case 'vsstreak': return 'Wer ist die meisten Tage am Stück aktiv?';
    case 'vscount': return `Wer schafft mehr ${WAS[s][1]}${ab}${b}?`;
    case 'vsmax': return `Wer schafft ${{ run: 'den weitesten Lauf', walk: 'den weitesten Spaziergang', bike: 'die weiteste Radtour' }[s] || 'die weiteste Runde'} am Stück?`;
    case 'vsmin': return `Wer ist insgesamt länger ${{ all: 'aktiv, egal wie', run: 'laufend unterwegs', walk: 'zu Fuß unterwegs', bike: 'mit dem Rad unterwegs' }[s]}?`;
    case 'vspace': return s === 'bike' ? `Wer fährt den schnellsten Schnitt auf einer Radtour${ab}?` : `Wer hat die schnellste Pace auf ${s === 'walk' ? 'einem Spaziergang' : 'einem Lauf'}${ab}?`;
    case 'race': return s === 'all' ? `Wer sammelt zuerst ${z} km, egal wie?` : `Wer ${TUT[s]} zuerst insgesamt ${z} km?`;
    case 'racedays': return `Wer ist zuerst an ${z} Tagen aktiv?`;
    case 'racecnt': return `Wer schafft zuerst ${z === 1 ? WAS[s][0] : z + ' ' + WAS[s][1]}${ab}?`;
  } return '';
}
export const needs = q => (q.nr ? hinweis(q) : q.id === 'zei' && q.min >= 15 && q.min < 30 ? 'Mach das nur, wenn du für diese Strecke trainiert bist.' : q.art === 'vsmin' || q.art === 'vspace' ? 'Zählt nur mit eingetragener Dauer.' : q.cond ? 'Zählt nur mit eingetragener Startzeit.' : '');
/* ---------- Duellkiste ---------- */
export const SELTEN = [['Gewöhnlich', '#7d92b5', 10], ['Selten', '#3f83f0', 20], ['Episch', '#a855e8', 40], ['Legendär', '#f0a51e', 80], ['Mythisch', '#ee3d4e', 200]].map(([t, c, taler]) => ({ t, c, taler }));
/* Ziehungen aus Version 1.15 bis 1.18: nur noch für laufende Duelle */
const GRUND = { km: 0, oft: 0, tag: 0, min: 0, zkm: 0, max: 1, pac: 1, ztg: 1, fru: 1, spa: 1, zof: 1, ser: 2, zei: 1 };
export function rang({ id, sport, ziel, min }) {                             // je härter Ziel oder Mindeststrecke, desto seltener
  const o = options(id, sport, 14), k = Math.max(o.ziel.indexOf(ziel), o.min.indexOf(min), 0);
  return Math.min(4, (GRUND[id] || 0) + (id === 'zei' ? k : k > 2 ? k - 1 : 0));
}
/* Erst wird das Duell gezogen, dann unabhängig davon die Seltenheit. Schweres ist öfter kostbar, aber auch Leichtes kann mythisch sein. */
const SCHWER = [34, 30, 22, 10, 4], CHANCE = [[64, 26.6, 7, 2, .4], [50, 32, 13.2, 4, .8], [30, 36, 24, 8, 2], [6, 28, 38, 22, 6], [0, 12, 28, 40, 20]];   // je Schwierigkeit 0 bis 4
const los = (l, w, rnd) => { let x = rnd() * l.reduce((a, y) => a + w(y), 0); for (const y of l) if ((x -= w(y)) < 0) return y; return l.at(-1); };
export function kiste(sport, tage, start, rnd) {
  const P = IDEEN.filter(q => passt(q, sport, tage, start)), S = [0, 1, 2, 3, 4].filter(s => P.some(q => q.s === s)), sum = S.reduce((a, s) => a + SCHWER[s], 0);
  const zieh = () => {
    const s = los(S, x => SCHWER[x], rnd), l = P.filter(q => q.s === s), q = l[Math.floor(rnd() * l.length)], a = q.sport || (sport !== 'all' ? sport : ['run', 'run', 'all', 'all', 'walk', 'bike'][Math.floor(rnd() * 6)]);
    return { ...DBY[kid(q)], sport: a, ziel: zielVon(q, a, tage), r: los([0, 1, 2, 3, 4], r => CHANCE[s][r], rnd) };
  };
  return { zieh, n: P.length, chance: r => S.reduce((a, s) => a + SCHWER[s] / sum * CHANCE[s][r], 0) };
}

export const uidOk = u => typeof u === 'string' && /^[A-Za-z0-9]{1,128}$/.test(u);
export function cleanGroup(id, g) {
  if (!g || !uidOk(id) || !Array.isArray(g.users) || !Object.hasOwn(MODES, g.art) || !['all', ...MOVE].includes(g.sport) || !validDate(String(g.start)) || !validDate(String(g.ende)) || g.ende < g.start || diffDays(g.start, g.ende) > 92) return null;
  const users = [...new Set(g.users.filter(uidOk))].slice(0, 8), p = {}, neu = ['hoch', 'tief', 'zuerst', 'spez'].includes(g.art), q0 = info(g.vor); if (neu && !(q0 && q0.nr && q0.art === g.art)) return null; if (MODES[g.art].a && (idee(g.vor) || {}).art !== g.art) return null;
  for (const u of users) {
    const q = g.p && Object.hasOwn(g.p, u) ? g.p[u] : null; if (!q || typeof q !== 'object') continue; const d = {};
    for (const [k, v] of Object.entries(q.d || {})) if (((validDate(k) && k >= g.start && k <= g.ende && g.art !== 'teil') || (g.art === 'teil' && /^[a-z]$/.test(k)) || (g.art === 'spez' && /^[a-e]$/.test(k))) && v > 0 && v <= 2000) d[k] = Math.round(v * 100) / 100;
    p[u] = { n: String(q.n || 'Unbekannt').slice(0, 24), i: ICONS.includes(q.i) ? q.i : '👟', d, f: validDate(String(q.f)) || (MODES[g.art].a && /^\d{1,3}$/.test(q.f)) ? q.f : '', s: validDate(String(q.s)) ? q.s : '' };
  }
  return { id, von: String(g.von), users, art: g.art, sport: g.sport, ziel: Math.min(20000, Math.max(0, Number(g.ziel) || 0)), start: g.start, ende: g.ende, vor: /^[a-z0-9]{1,12}$/.test(g.vor) ? g.vor : '', titel: String(g.titel || 'Challenge').slice(0, 40), p };
}
/* eigener Beitrag je Tag im Zeitraum: Kilometer, bei manchen Duellen Anzahl, Minuten oder Pace */
export function share(list, g) {
  const d = {}, q = info(g.vor) || { min: 0, cond: '' }, r = x => Math.round(x * 100) / 100;
  for (const e of list) {
    if (!(e.d >= g.start && e.d <= g.ende && e.a !== 'rest' && (g.sport === 'all' || e.a === g.sport)) || e.k < q.min) continue;
    if (q.cond && (!e.t || (q.cond === 'fru' ? e.t >= '08:00' : e.t < '19:00'))) continue;
    const v = d[e.d] || 0;
    if (g.art === 'vscount' || g.art === 'racecnt') d[e.d] = v + 1; else if (g.art === 'vsmax') d[e.d] = Math.max(v, e.k); else if (g.art === 'vsmin') { if (e.s) d[e.d] = r(v + e.s / 60); }
    else if (g.art === 'vspace') { if (e.s && e.k) d[e.d] = r(Math.min(v || 1e9, e.s / e.k)); } else d[e.d] = r(v + e.k);
  }
  return d;
}

/* Stand als Text, bei „zuerst“ mit Ziel */
export function stand(g, x) {
  const q = info(g.vor); if (g.art !== 'zuerst') return x.da ? zeig(q, x.v) : 'noch nichts';
  return x.v > 0 && g.ziel > 1 ? (q.e === 'min' ? `${zeig(q, x.v)} von 10 Std.` : `${fmt(x.v)} von ${fmt(g.ziel)}${q.e === 'km' ? ' km' : ''}`) : 'noch offen';
}

const total = d => Object.values(d).reduce((a, b) => a + b, 0);
export function judge(g, today) {
  const M = Object.keys(g.p), mode = MODES[g.art], days = [...new Set(M.flatMap(u => Object.keys(g.p[u].d)))].sort(), over = today > g.ende, r = { M, over, v: 0, done: null, rank: [], win: [], ready: M.length > 1, settled: false };
  const run = {}, q = info(g.vor); M.forEach(u => (run[u] = 0));
  if (['hoch', 'tief', 'spez'].includes(g.art)) {
    const tief = g.art === 'tief', S = g.art === 'spez' ? q.w(Object.fromEntries(M.map(u => [u, g.p[u].d])), g) : null, da = u => Object.keys(g.p[u].d).length > 0;
    r.rank = M.map(u => ({ u, v: S ? S.r[u] : total(g.p[u].d) - (tief && da(u) ? 1 : 0), da: da(u) })).sort((a, b) => (tief ? b.da - a.da || a.v - b.v : b.v - a.v));
    const b0 = r.rank.length ? r.rank[0].v : 0; r.rank.forEach(x => (x.b = tief ? (x.da ? (1 + b0) / (1 + x.v) : 0) : b0 > 0 ? x.v / b0 : 0));
    if (S && S.done && r.ready) { r.done = S.done; r.win = S.win; r.frueh = true; } else if (over && r.ready && r.rank[0].da && (tief || b0 > 0)) { r.done = g.ende; r.win = r.rank.filter(x => x.da && Math.abs(x.v - b0) < .005).map(x => x.u); }
  } else if (g.art === 'zaehl') {
    const fertig = u => { let s = 0; for (const d of days) if (g.p[u] && (s += g.p[u].d[d] || 0) >= anteil(g, u)) return d; return ''; }, F = g.users.map(fertig);
    r.rank = M.map(u => ({ u, v: total(g.p[u].d), z: anteil(g, u), at: fertig(u) })); r.v = r.rank.reduce((a, x) => a + Math.min(x.v, x.z), 0);
    if (r.ready && F.every(Boolean)) { r.done = F.sort().pop(); r.win = M; }
  } else if (g.art === 'teil') {
    const l = aufgaben(g), ok = x => g.p[x.u] && g.p[x.u].d[x.k]; r.v = l.filter(ok).length; r.rank = M.map(u => ({ u, v: l.filter(x => x.u === u && ok(x)).length }));
    if (r.ready && r.v >= l.length) { r.done = addDays(g.start, Math.min(diffDays(g.start, g.ende), Math.max(...l.map(x => Math.round(ok(x)))) - 1)); r.win = M; }
  } else if (mode.m) {
    for (const d of days) {
      M.forEach(u => (run[u] += g.p[u].d[d] || 0)); const act = M.filter(u => g.p[u].d[d]).length;
      if (g.art === 'sum') r.v = total(run); else if (g.art === 'each') r.v = Math.min(...Object.values(run)); else if (g.art === 'union') r.v += act ? 1 : 0; else r.v += act === M.length ? 1 : 0;
      if (!r.done && r.ready && r.v >= g.ziel - 1e-6) r.done = d;
    }
    r.rank = M.map(u => ({ u, v: g.art === 'union' || g.art === 'same' ? Object.keys(g.p[u].d).length : run[u] })).sort((a, b) => b.v - a.v);
    if (r.done) r.win = M;
  } else {
    const val = u => { const d = g.p[u].d, k = Object.keys(d).sort(), v = Object.values(d); switch (g.art) { case 'vsdays': case 'racedays': return k.length; case 'vsmax': return Math.max(0, ...v); case 'vspace': return v.length ? Math.min(...v) : 0; case 'vsstreak': { let b = 0, n = 0, p = ''; for (const x of k) { n = p && addDays(p, 1) === x ? n + 1 : 1; b = Math.max(b, n); p = x; } return b; } default: return total(d); } };
    const at = u => { if (g.art === 'chal' || g.art === 'zuerst') return g.p[u].f && g.p[u].f >= g.start && g.p[u].f <= g.ende ? g.p[u].f : ''; let s = 0; for (const d of Object.keys(g.p[u].d).sort()) { s += g.art === 'racedays' ? 1 : g.p[u].d[d]; if (g.ziel > 0 && s >= g.ziel - 1e-6) return d; } return ''; };
    if (mode.r) { r.rank = M.map(u => ({ u, v: g.art === 'chal' ? (at(u) ? 1 : 0) : val(u), at: at(u) })).sort((a, b) => (a.at || '9').localeCompare(b.at || '9') || b.v - a.v); if (r.ready && r.rank[0].at) { r.done = r.rank[0].at; r.win = r.rank.filter(x => x.at === r.done).map(x => x.u); } }
    else { const low = g.art === 'vspace'; r.rank = M.map(u => ({ u, v: val(u) })).sort((a, b) => (low ? (a.v || 1e9) - (b.v || 1e9) : b.v - a.v)); if (over && r.ready && r.rank[0].v > 0) { r.done = g.ende; r.win = r.rank.filter(x => x.v > 0 && Math.abs(x.v - r.rank[0].v) < .005).map(x => x.u); } }
    r.v = r.rank.length ? r.rank[0].v : 0;
  }
  /* abgerechnet wird erst, wenn alle ihren Stand nachgemeldet haben, spätestens drei Tage nach Ende */
  const all = M.every(u => g.p[u].s > g.ende), late = today >= addDays(g.ende, 3);
  r.settled = r.ready && (mode.m ? !!r.done || (over && (all || late)) : mode.r || r.frueh ? (!!r.done && today > r.done) || (over && (all || late)) : over && (all || late));
  return r;
}
export const duelWorth = (tage, rad) => (tage <= 3 ? 15 : tage <= 7 ? 30 : tage <= 14 ? 45 : 70) + (rad === undefined ? 0 : SELTEN[rad].taler);
export const worth = g => { if (MODES[g.art].a) return LOHN; const q = info(g.vor); if (q && q.nr) return duelWorth(diffDays(g.start, g.ende) + 1, q.rad ? q.r : undefined) * (q.mal || 1); return VBY[g.vor] ? VBY[g.vor].taler : q ? duelWorth(diffDays(g.start, g.ende) + 1, q.rad ? rang({ id: q.id, sport: g.sport, ziel: g.ziel, min: q.min }) : undefined) : 30; };
