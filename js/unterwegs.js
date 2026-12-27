/* Losgehen, stoppen und planen. Nur Rechnen, keine Oberfläche, kein Netz.
   Gespeichert unter mi.R = { a: Sportart, ts: Start (ms), p: Pausen gesamt (ms), ps: Beginn der laufenden Pause, e: Ende } und
   mi.PL = { p0…p19: { d, t, a, k, n } }. Ein leerer Text heißt: gibt es nicht. Ein Standort wird nie gespeichert. */
import { validDate, pad, iso } from './core.js';
const ART = ['run', 'walk', 'bike'], zahl = v => { const x = Math.round(Number(v)); return x > 0 && x < 1e14 ? x : 0; }, UHR = /^([01]\d|2[0-3]):[0-5]\d$/;
export const PLAETZE = 20, VORAUS = 365;
export function sauberLauf(r) { return r && typeof r === 'object' && ART.includes(r.a) && zahl(r.ts) ? { a: r.a, ts: zahl(r.ts), p: zahl(r.p), ps: zahl(r.ps), e: zahl(r.e), k: Math.min(1000, Math.max(0, Number(r.k) || 0)) } : null; }
export function sauberPlan(m) {
  return Object.entries(m && typeof m === 'object' ? m : {}).filter(([id, x]) => /^p1?\d$/.test(id) && x && typeof x === 'object' && validDate(String(x.d)) && ART.includes(x.a))
    .map(([id, x]) => ({ id, d: x.d, a: x.a, t: UHR.test(x.t) ? x.t : '', k: Math.min(1000, Math.max(0, Number(x.k) || 0)), n: String(x.n || '').slice(0, 60) })).sort((a, b) => (a.d + (a.t || '99') < b.d + (b.t || '99') ? -1 : 1));
}
/* Plätze vergangener Pläne werden wieder frei */
export const freierPlatz = (l, heute) => { const voll = new Set(l.filter(x => x.d >= heute).map(x => x.id)); for (let i = 0; i < PLAETZE; i++) if (!voll.has('p' + i)) return 'p' + i; return ''; };
/* reine Bewegungszeit in Sekunden, Pausen abgezogen */
export const dauer = (R, jetzt) => Math.max(0, Math.round(((R.e || R.ps || jetzt) - R.ts - R.p) / 1000));
export const stopp = (R, jetzt) => ({ ...R, e: R.ps || jetzt, ps: 0 });
export const pause = (R, jetzt) => (R.ps ? { ...R, p: R.p + Math.max(0, jetzt - R.ps), ps: 0 } : { ...R, ps: jetzt });
export const uhr = ms => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; }, tag = ms => iso(new Date(ms));
/* Dauer aus Start und Ende, auch über Mitternacht; pause in ms */
export const zwischen = (von, bis, p = 0) => { if (!UHR.test(von) || !UHR.test(bis)) return 0; const m = t => +t.slice(0, 2) * 60 + +t.slice(3); return Math.max(0, ((m(bis) - m(von) + 1440) % 1440) * 60 - Math.round(p / 1000)); };
/* zufällige, aber feste Reihenfolge: Schließen und neu Öffnen ändert nichts */
export const gemischt = (l, los) => l.map(x => [los(x.id), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
