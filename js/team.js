/* Gemeinsame Challenges: Vorlagen, Säubern fremder Daten und Auswertung. Kennt weder Netz noch Oberfläche. */
import { addDays, diffDays, validDate, ICONS, MOVE } from './core.js';

/* Arten: m = miteinander (alle gewinnen zusammen), sonst gegeneinander */
export const MODES = {
  sum: { m: 1, t: 'Zusammen Kilometer sammeln', e: 'km' }, each: { m: 1, t: 'Jeder schafft das Ziel', e: 'km' }, union: { m: 1, t: 'Jeden Tag ist jemand aktiv', e: 'Tage' }, same: { m: 1, t: 'Alle am selben Tag aktiv', e: 'Tage' },
  vs: { t: 'Wer sammelt mehr Kilometer?', e: 'km' }, vsdays: { t: 'Wer ist an mehr Tagen aktiv?', e: 'Tage' }, race: { t: 'Wer erreicht das Ziel zuerst?', e: 'km' }, chal: { t: 'Wer schafft die Challenge zuerst?', e: '' }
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
  ['gtour', 'gruppe', '🚴', 'Peloton', 'Radelt in einem Monat zusammen 600 km', 'sum', 'bike', 600, 30, 90],
  ['dwo', 'duell', '⚔️', 'Wochenduell', 'Wer läuft in 7 Tagen mehr?', 'vs', 'run', 0, 7, 30],
  ['dmo', 'duell', '👑', 'Monatskrone', 'Wer läuft in 30 Tagen mehr?', 'vs', 'run', 0, 30, 70],
  ['dall', 'duell', '🌪️', 'Alles zählt', 'Wer sammelt in 14 Tagen mehr Kilometer, egal wie?', 'vs', 'all', 0, 14, 40],
  ['dtag', 'duell', '📆', 'Dauerbrenner', 'Wer ist in 14 Tagen an mehr Tagen aktiv?', 'vsdays', 'all', 0, 14, 40],
  ['d20', 'duell', '🚀', 'Wer zuerst 20 läuft', 'Der Erste mit 20 km gewinnt', 'race', 'run', 20, 30, 40],
  ['d50', 'duell', '🏁', 'Rennen bis fünfzig', 'Der Erste mit 50 km gewinnt', 'race', 'run', 50, 60, 70],
  ['drad', 'duell', '🚵', 'Kettenduell', 'Wer radelt in 14 Tagen mehr?', 'vs', 'bike', 0, 14, 40],
  ['dgeh', 'duell', '🐢', 'Schrittmacher', 'Wer geht in 7 Tagen mehr?', 'vs', 'walk', 0, 7, 30]
].map(([id, g, i, t, x, art, sport, ziel, tage, taler]) => ({ id, g, i, t, x, art, sport, ziel, tage, taler }));
export const VBY = Object.fromEntries(VOR.map(v => [v.id, v]));
export const KINDS = { paar: 'Zu zweit', gruppe: 'In der Gruppe', duell: 'Gegeneinander' };

const uidOk = u => typeof u === 'string' && /^[A-Za-z0-9]{1,128}$/.test(u);
export function cleanGroup(id, g) {
  if (!g || !uidOk(id) || !Array.isArray(g.users) || !Object.hasOwn(MODES, g.art) || !['all', ...MOVE].includes(g.sport) || !validDate(String(g.start)) || !validDate(String(g.ende)) || g.ende < g.start || diffDays(g.start, g.ende) > 92) return null;
  const users = [...new Set(g.users.filter(uidOk))].slice(0, 8), p = {};
  for (const u of users) {
    const q = g.p && Object.hasOwn(g.p, u) ? g.p[u] : null; if (!q || typeof q !== 'object') continue; const d = {};
    for (const [k, v] of Object.entries(q.d || {})) if (validDate(k) && k >= g.start && k <= g.ende && v > 0 && v <= 2000) d[k] = Math.round(v * 100) / 100;
    p[u] = { n: String(q.n || 'Unbekannt').slice(0, 24), i: ICONS.includes(q.i) ? q.i : '👟', d, f: validDate(String(q.f)) ? q.f : '', s: validDate(String(q.s)) ? q.s : '' };
  }
  return { id, von: String(g.von), users, art: g.art, sport: g.sport, ziel: Math.min(20000, Math.max(0, Number(g.ziel) || 0)), start: g.start, ende: g.ende, vor: /^[a-z0-9]{1,12}$/.test(g.vor) ? g.vor : '', titel: String(g.titel || 'Challenge').slice(0, 40), p };
}
/* eigener Beitrag: Kilometer je Tag im Zeitraum */
export function share(list, g) { const d = {}; for (const e of list) if (e.d >= g.start && e.d <= g.ende && e.a !== 'rest' && (g.sport === 'all' || e.a === g.sport)) d[e.d] = Math.round(((d[e.d] || 0) + e.k) * 100) / 100; return d; }

const total = d => Object.values(d).reduce((a, b) => a + b, 0);
export function judge(g, today) {
  const M = Object.keys(g.p), mode = MODES[g.art], days = [...new Set(M.flatMap(u => Object.keys(g.p[u].d)))].sort(), over = today > g.ende, r = { M, over, live: today >= g.start && !over, v: 0, z: g.ziel, done: null, rank: [], win: [], ready: M.length > 1, settled: false };
  const run = {}; M.forEach(u => (run[u] = 0));
  if (mode.m) {
    for (const d of days) {
      M.forEach(u => (run[u] += g.p[u].d[d] || 0)); const act = M.filter(u => g.p[u].d[d]).length;
      if (g.art === 'sum') r.v = total(run); else if (g.art === 'each') r.v = Math.min(...Object.values(run)); else if (g.art === 'union') r.v += act ? 1 : 0; else r.v += act === M.length ? 1 : 0;
      if (!r.done && r.ready && r.v >= g.ziel - 1e-6) r.done = d;
    }
    r.rank = M.map(u => ({ u, v: g.art === 'union' || g.art === 'same' ? Object.keys(g.p[u].d).length : run[u] })).sort((a, b) => b.v - a.v);
    if (r.done) r.win = M;
  } else {
    const val = u => (g.art === 'vsdays' ? Object.keys(g.p[u].d).length : total(g.p[u].d));
    const at = u => { if (g.art === 'chal') return g.p[u].f && g.p[u].f >= g.start && g.p[u].f <= g.ende ? g.p[u].f : ''; let s = 0; for (const d of Object.keys(g.p[u].d).sort()) { s += g.p[u].d[d]; if (s >= g.ziel - 1e-6) return d; } return ''; };
    if (g.art === 'race' || g.art === 'chal') { r.rank = M.map(u => ({ u, v: g.art === 'chal' ? (at(u) ? 1 : 0) : val(u), at: at(u) })).sort((a, b) => (a.at || '9').localeCompare(b.at || '9') || b.v - a.v); if (r.ready && r.rank[0].at) { r.done = r.rank[0].at; r.win = r.rank.filter(x => x.at === r.done).map(x => x.u); } }
    else { r.rank = M.map(u => ({ u, v: val(u) })).sort((a, b) => b.v - a.v); if (over && r.ready && r.rank[0].v > 0) { r.done = g.ende; r.win = r.rank.filter(x => Math.abs(x.v - r.rank[0].v) < .005).map(x => x.u); } }
    r.v = r.rank.length ? r.rank[0].v : 0;
  }
  /* abgerechnet wird erst, wenn alle ihren Stand nachgemeldet haben, spätestens drei Tage nach Ende */
  const all = M.every(u => g.p[u].s > g.ende), late = today >= addDays(g.ende, 3);
  r.settled = r.ready && (mode.m ? !!r.done || (over && (all || late)) : g.art === 'race' || g.art === 'chal' ? (!!r.done && today > r.done) || (over && (all || late)) : over && (all || late));
  return r;
}
export const worth = g => (VBY[g.vor] ? VBY[g.vor].taler : g.art === 'chal' ? 30 : 30);
