/* Rechenlogik: Daten säubern, Datum, Summen. Keine Oberfläche, kein Netz. */
export const SPORTS = { run: { t: 'Laufen', i: '🏃', c: 'var(--run)' }, walk: { t: 'Gehen', i: '🥾', c: 'var(--walk)' }, bike: { t: 'Rad', i: '🚴', c: 'var(--bike)' }, rest: { t: 'Rasttag', i: '☕', c: 'var(--rest)' } };
export const MOVE = ['run', 'walk', 'bike'];
export const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export const ICON_SETS = [["Weltall", ["🪐", "🌍", "🌕", "🌙", "🌒", "🌑", "☀️", "⭐", "🌟", "🌠", "☄️", "🌌", "🔭", "🛰️", "🚀", "🛸", "👨‍🚀", "👩‍🚀", "👽"]], ["Mathe und Wissenschaft", ["π", "∑", "√", "∞", "∫", "🧮", "📐", "📏", "➗", "🔢", "🎲", "🧩", "♟️", "📈", "⚛️", "🧬", "🔬", "🧪", "🧲", "💡", "💻", "🤖", "🧠"]], ["Musik und Kunst", ["🎸", "🎹", "🥁", "🎻", "🎺", "🎷", "🪕", "🪗", "📯", "🎤", "🎧", "🎵", "🎼", "🎨", "🎭", "🎬", "📷", "📚"]], ["Truppe und Abenteuer", ["🪖", "🎖️", "🫡", "🛡️", "🦅", "🧭", "🗺️", "🎯", "🪂", "🚁", "✈️", "⚓", "🚢", "📡", "🔦", "🥾", "⛺", "🏕️"]], ["Sport", ["👟", "🏃", "🏃‍♀️", "🚴", "🚴‍♀️", "🚶", "🏊", "🧗", "⛷️", "🏂", "🏋️", "🥋", "⚽", "🏀", "🏐", "🎾", "🏓", "🏹", "🏅", "🏆"]], ["Tiere", ["🦊", "🐧", "🦌", "🐻", "🐼", "🐨", "🐯", "🦁", "🐺", "🦉", "🐸", "🐢", "🐇", "🐆", "🦔", "🦦", "🦥", "🐿️", "🐴", "🐝", "🦋", "🐞", "🐙", "🐬", "🦈", "🐳", "🦖", "🦕", "🐕", "🐈", "🐈‍⬛"]], ["Natur und Wetter", ["🌻", "🌵", "🍄", "🍀", "🌸", "🌲", "🌴", "🍁", "🌈", "🔥", "❄️", "⚡", "🌊", "🏔️", "🌋", "🏝️"]], ["Fantasie", ["🦄", "🐉", "🧙", "🧝", "🧜‍♀️", "🧚", "🦸", "🥷", "🧛", "👻", "🎃", "🏴‍☠️", "👑", "💎", "🔮", "🎩"]], ["Essen und Spaß", ["🍩", "🍕", "🥨", "🥐", "🍓", "🥑", "🍉", "🍪", "🍦", "☕", "🧋", "🎈", "🧦", "🎮", "🎁", "🕶️", "❤️"]]];
export const ICONS = ICON_SETS.flatMap(x => x[1]);

export const pad = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => iso(new Date());
const utc = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
export const addDays = (s, n) => new Date(utc(s) + n * 864e5).toISOString().slice(0, 10);
export const diffDays = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
export const wday = s => (new Date(utc(s)).getUTCDay() + 6) % 7;             // 0 = Montag
export const weekOf = s => addDays(s, -wday(s));                              // Montag der Woche
export const daysIn = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
export const doy = s => diffDays(s.slice(0, 4) + '-01-01', s) + 1;
export const validDate = s => /^20[2-9]\d-\d\d-\d\d$/.test(s) && addDays(s, 0) === s;
export const dateDE = (s, long) => `${long ? WD[wday(s)] + ', ' : ''}${+s.slice(8)}. ${long ? MONTHS[+s.slice(5, 7) - 1] : +s.slice(5, 7) + '.'}`;
export const fmt = v => (Math.round(v * 10) / 10).toLocaleString('de-DE');
export const fmt2 = v => (Math.round(v * 100) / 100).toLocaleString('de-DE');
export const dur = sec => { sec = Math.round(sec); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`; };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* Nachschlagen nach id; ohne Prototyp, damit fremde Kennungen wie „constructor“ nichts finden */
export const dict = l => Object.assign(Object.create(null), Object.fromEntries(l.map(x => [x.id, x])));

/* Alles aus der Datenbank gilt als fremd: nur bekannte Felder in erlaubten Grenzen übernehmen */
function cleanEntry(id, e, year) {
  if (!e || typeof e !== 'object' || !/^[a-z][a-z0-9]{5,24}$/.test(id)) return null;
  if (!validDate(String(e.d)) || +String(e.d).slice(0, 4) !== year || !Object.hasOwn(SPORTS, e.a)) return null;
  const o = { id, d: e.d, a: e.a };
  if (e.a === 'rest') return o;
  const k = Number(e.k); if (!(k > 0 && k <= 1000)) return null;
  o.k = Math.round(k * 100) / 100;
  const s = Number(e.s); if (s > 0 && s < 172800) o.s = Math.round(s);
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(e.t)) o.t = e.t;
  if (Array.isArray(e.w) && Number.isInteger(e.w[0]) && e.w[0] >= 0 && e.w[0] < 100 && Number.isInteger(e.w[1]) && Math.abs(e.w[1]) < 70) o.w = [e.w[0], e.w[1]];
  if (Array.isArray(e.q)) o.q = [...new Set(e.q.filter(x => typeof x === 'string' && /^[a-z0-9]{2,12}$/.test(x)))].slice(0, 60);
  return o;
}
/* Wettercode der WMO in Symbol und Wort */
export const wx = c => (c >= 95 ? ['⛈️', 'Gewitter'] : (c >= 71 && c <= 77) || c === 85 || c === 86 ? ['🌨️', 'Schnee'] : c >= 51 ? ['🌧️', 'Regen'] : c === 45 || c === 48 ? ['🌫️', 'Nebel'] : c === 3 ? ['☁️', 'bedeckt'] : c >= 1 ? ['⛅', 'leicht bewölkt'] : ['☀️', 'klar']);
export function cleanYear(doc, year) {
  const g = (doc && doc.goals) || {}, goals = {};
  for (const a of MOVE) goals[a] = Math.min(50000, Math.max(0, Math.round(Number(g[a]) || 0)));
  const list = Object.entries((doc && doc.e) || {}).map(([id, e]) => cleanEntry(id, e, year)).filter(Boolean)
    .sort((a, b) => (a.d + (a.t || '99') + a.id < b.d + (b.t || '99') + b.id ? -1 : 1));
  return { goals, list };
}
export function cleanProfile(p) {
  return { name: String((p && p.name) || 'Unbekannt').slice(0, 24), icon: ICONS.includes(p && p.icon) ? p.icon : '👟', code: /^[A-Z2-9]{8}$/.test(p && p.code) ? p.code : '', pic: p && typeof p.pic === 'string' && p.pic.length <= 40000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.pic) ? p.pic : '' };
}

export const sum = (l, f) => l.reduce((s, e) => s + f(e), 0);
export const km = (l, a) => sum(l, e => (a ? e.a === a : e.a !== 'rest') ? e.k || 0 : 0);
export const activeDays = l => new Set(l.filter(e => e.a !== 'rest').map(e => e.d)).size;
export function pace(l) { const t = l.filter(e => e.a === 'run' && e.s); const k = sum(t, e => e.k); return k ? sum(t, e => e.s) / k : 0; }
export function streaks(l, now) {                                              // Tage am Stück aktiv; Rasttag oder Lücke beendet
  const ds = [...new Set(l.filter(e => e.a !== 'rest').map(e => e.d))].sort(); let best = 0, cur = 0, prev = null; const at = {};
  for (const d of ds) { cur = prev && addDays(prev, 1) === d ? cur + 1 : 1; if (cur > best) best = cur; at[d] = cur; prev = d; }
  const rested = l.some(e => e.d === now && e.a === 'rest');
  return { best, now: at[now] || (rested ? 0 : at[addDays(now, -1)] || 0), at };
}
export function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return `${y}-${pad(Math.floor((h + l - 7 * m + 114) / 31))}-${pad((h + l - 7 * m + 114) % 31 + 1)}`;
}
/* Mondphase 0..1 (0 = Neumond, 0.5 = Vollmond), mittags; genau auf etwa einen halben Tag */
export const moon = s => { const p = ((utc(s) + 432e5 - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1; return p < 0 ? p + 1 : p; };
