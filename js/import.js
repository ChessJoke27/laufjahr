/* Aktivitäten aus GPX- und TCX-Dateien lesen und das Wetter dazu holen. Die Strecke bleibt auf dem Gerät und wird nicht gespeichert. */
import { pad, diffDays } from './core.js';

const rad = Math.PI / 180, all = (n, t) => [...n.getElementsByTagNameNS('*', t)], txt = (n, t) => { const e = all(n, t)[0]; return e ? e.textContent.trim() : ''; };
export function meters(a, b) { const p = (b.la - a.la) * rad, l = (b.lo - a.lo) * rad, h = Math.sin(p / 2) ** 2 + Math.cos(a.la * rad) * Math.cos(b.la * rad) * Math.sin(l / 2) ** 2; return 12742000 * Math.asin(Math.min(1, Math.sqrt(h))); }
const okPos = (la, lo) => Number.isFinite(la) && Number.isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180 && !(la === 0 && lo === 0);
const local = ms => { const d = new Date(ms); return { d: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, t: `${pad(d.getHours())}:${pad(d.getMinutes())}` }; };
function sport(hint, k, s) {
  if (/cycl|bik|biking|\brad|radfahr|ride/i.test(hint)) return 'bike'; if (/run|lauf|jog/i.test(hint)) return 'run'; if (/walk|geh|spazier|hik|wander/i.test(hint)) return 'walk';
  const v = s ? k / s * 3600 : 9; return v < 7.2 ? 'walk' : v < 18 ? 'run' : 'bike';
}
/* Strecke und Bewegungszeit; Pausen und Sprünge im GPS zählen nicht */
export function measure(segs) {
  let m = 0, s = 0;
  for (const g of segs) for (let i = 1; i < g.length; i++) {
    const a = g[i - 1], b = g[i], d = meters(a, b), dt = a.ms && b.ms ? (b.ms - a.ms) / 1000 : 0;
    if (dt > 0) { if (d / dt > 28) continue; if (dt > 30 && d / dt < .4) continue; s += dt; } else if (a.ms && b.ms) continue;
    m += d;
  }
  return { k: Math.round(m / 10) / 100, s: Math.round(s) };
}
export function parse(text, name = '') {
  if (/<!ENTITY/i.test(text.slice(0, 5000))) throw new Error('unlesbar');
  const x = new DOMParser().parseFromString(text, 'text/xml'); if (x.getElementsByTagName('parsererror').length) throw new Error('unlesbar');
  const time = v => { const t = Date.parse(v); return Number.isFinite(t) ? t : 0; }; let pts, r, hint;
  if (all(x, 'trkpt').length) {
    const segs = all(x, 'trkseg').map(g => all(g, 'trkpt').map(p => ({ la: parseFloat(p.getAttribute('lat')), lo: parseFloat(p.getAttribute('lon')), ms: time(txt(p, 'time')) })).filter(p => okPos(p.la, p.lo)));
    pts = segs.flat(); r = measure(segs); const tr = all(x, 'trk')[0]; hint = `${txt(tr, 'type')} ${txt(tr, 'name')} ${name}`;
  } else if (all(x, 'Lap').length) {
    const sum = t => all(x, 'Lap').reduce((a, l) => a + (parseFloat(([...l.children].find(c => c.localName === t) || {}).textContent) || 0), 0), p = all(x, 'Position')[0];
    r = { k: Math.round(sum('DistanceMeters') / 10) / 100, s: Math.round(sum('TotalTimeSeconds')) }; pts = [{ la: p ? parseFloat(txt(p, 'LatitudeDegrees')) : NaN, lo: p ? parseFloat(txt(p, 'LongitudeDegrees')) : NaN, ms: time(all(x, 'Lap')[0].getAttribute('StartTime')) }];
    const a = all(x, 'Activity')[0]; hint = `${a ? a.getAttribute('Sport') : ''} ${name}`;
  } else throw new Error('leer');
  if (!pts.length || !(r.k > .05)) throw new Error('leer');
  const f = pts.find(p => p.ms) || {}, p0 = pts.find(p => okPos(p.la, p.lo)), l = pts.at(-1);
  return { ...r, a: sport(hint, r.k, r.s), ...(f.ms ? local(f.ms) : { d: '', t: '' }), ms: f.ms || 0, end: Math.max(l.ms || 0, (f.ms || 0) + r.s * 1000), pos: p0 ? { la: p0.la, lo: p0.lo } : null };
}

/* ---------- Wetter (Open-Meteo, CC BY 4.0) ---------- */
const HOST = { neu: 'https://api.open-meteo.com/v1/forecast', alt: 'https://archive-api.open-meteo.com/v1/archive' };
export async function weather(pos, ms, end, today) {
  const u = t => new Date(t).toISOString().slice(0, 10), a = u(ms - 864e5), b = u(end) > today ? today : u(end), g = x => (Math.round(x * 10) / 10).toFixed(1);    // auf etwa 10 km gerundet
  const q = new URLSearchParams({ latitude: g(pos.la), longitude: g(pos.lo), hourly: 'temperature_2m,precipitation,snowfall,snow_depth,weather_code,wind_speed_10m,wind_gusts_10m', daily: 'sunrise,sunset', timeformat: 'unixtime', timezone: 'GMT', start_date: a, end_date: b });
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try { const r = await fetch(`${HOST[diffDays(u(ms), today) > 80 ? 'alt' : 'neu']}?${q}`, { signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error('wetter'); return read(await r.json(), ms, end); } finally { clearTimeout(t); }
}
export function read(j, ms, end) {
  const h = j && j.hourly, T = h && h.time; if (!Array.isArray(T)) throw new Error('wetter');
  const A = ms / 1000, B = Math.max(end / 1000, A + 60), n = v => (Number.isFinite(v) ? v : null), col = (k, i) => n(h[k] && h[k][i]);
  let near = -1; T.forEach((t, i) => { if (col('temperature_2m', i) !== null && (near < 0 || Math.abs(t - (A + B) / 2) < Math.abs(T[near] - (A + B) / 2))) near = i; });
  if (near < 0 || Math.abs(T[near] - (A + B) / 2) > 5400) throw new Error('wetter');
  const I = T.map((t, i) => i).filter(i => i === near || (T[i] >= A && T[i] <= B)), P = T.map((t, i) => i).filter(i => T[i] > A && T[i] - 3600 < B), mx = (l, k) => Math.max(0, ...l.map(i => col(k, i) || 0));   // Niederschlag gilt für die Stunde davor
  const codes = I.map(i => col('weather_code', i) || 0), temp = Math.round(Math.min(...I.map(i => col('temperature_2m', i) ?? 99))), wind = mx(I, 'wind_speed_10m'), rainy = c => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95, rain = codes.some(rainy) || (mx(P, 'precipitation') >= .2 && temp > 1), q = [];
  if (rain) q.push('rain'); if (mx(I, 'snow_depth') >= .02 || mx(P, 'snowfall') >= .3) q.push('snow'); if (Math.min(...I.map(i => col('temperature_2m', i) ?? 99)) < 0) q.push('frost'); if (codes.some(c => c === 45 || c === 48)) q.push('fog'); if (wind >= 38 || mx(I, 'wind_gusts_10m') >= 62) q.push('wind');
  const D = j.daily || {}, up = (D.sunrise || []).filter(Number.isFinite), dn = (D.sunset || []).filter(Number.isFinite);
  if (up.some(t => t >= A && t <= B)) q.push('auf'); if (dn.some(t => t >= A && t <= B)) q.push('unter');
  const dark = t => { const S = [...up.map(x => [x, 1]), ...dn.map(x => [x, 0])].sort((x, y) => x[0] - y[0]), v = S.filter(x => x[0] <= t).at(-1), w = S.find(x => x[0] > t); return !!v && v[1] === 0 && t - v[0] > 2400 && (!w || w[0] - t > 2400); }; if (dark(A) || dark(B)) q.push('dark');
  const c = rain && !codes.some(rainy) ? 61 : codes.includes(col('weather_code', near)) ? col('weather_code', near) || 0 : 0;
  return { w: [c, temp], wind: Math.round(wind), q };
}
