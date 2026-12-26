/* Was Freunde von deinem Profil sehen: Aus den eigenen Daten entsteht ein Auszug, der nur Freigegebenes enthält.
   Freunde lesen nur diesen Auszug, nicht die vollständigen Zusatzdaten. Nur Rechnen und Säubern. */
import { validDate } from './core.js';
import { SAMMLUNG } from './missionen.js';
import { BBY } from './banner.js';

/* [Kennung, Titel, Erklärung] */
export const SICHT = [
  ['e', 'Trainings und Kilometer', 'Kalender, Kilometer, Zeiten und Challenges. Ohne sie fehlst du in der Rangliste und beim Wochengegner.'], ['z', 'Jahresziele', 'Deine Ziele und wie weit du bist.'], ['b', 'Begleiter', 'Wer mit dir läuft, Stufen und Felle.'], ['r', 'Rahmen, Banner und Titel', 'Deine ganze Sammlung. Was du gerade trägst, sehen Freunde immer.'],
  ['m', 'Medaillen und Erfolge', 'Medaillen, Siege, Missionen und Serien.'], ['l', 'Offizielle Läufe', 'Geplante Starts und Ergebnisse.'], ['g', 'Geburtstag', 'Damit Freunde gratulieren können und doppelte Taler bekommen.'], ['k', 'Kommentare', 'Freunde dürfen dir etwas auf die Pinnwand schreiben.']
];
export const rechte = s => Object.fromEntries(SICHT.map(([k]) => [k, !(s && s[k] === false)]));

/* X = gesäuberte Zusatzdaten, B = Kontostand, c = Lage aus banner.js, R = Rechte */
export function auszug(X, B, c, R) {
  const an = X.an, pet = R.b && an.begl ? an.begl : '', kauf = {}, m = X.mi, nimm = id => { if (id && X.kauf[id]) kauf[id] = true; }, tn = { _lvl: B.level.nr }, s = {}, w = {};
  [an.rahmen, an.spur, an.titel, m.bn].forEach(nimm);
  for (const id of Object.keys(X.kauf)) if ((R.b && id.startsWith('b_')) || (R.r && /^(r|t|bs|bk)_/.test(id))) kauf[id] = true;
  if (R.b) for (const [id, v] of Object.entries(m.s)) { v.forEach(nimm); s[id] = v.join('|'); }
  if (R.b) Object.assign(tn, an.tn);
  tn._m = { s, B: R.r ? m.B : BBY[m.bn] && m.B[m.bn] ? { [m.bn]: m.B[m.bn] } : {}, ...(m.bn && { bn: m.bn }) };
  if (R.b) w.t = Object.fromEntries(Object.entries(B.tiere).map(([id, t]) => [id, [t.lvl, Math.round(t.km)]]));
  if (R.m) Object.assign(w, { me: B.medals.length, md: B.medals.slice(0, 12).map(({ i, t, tone, k, d }) => ({ i, t, tone, k, d })), ser: c.serie, du: c.duell, te: c.team, mi: c.miss, bo: c.boss, ra: c.race, sa: SAMMLUNG.filter(q => X.kauf[q.id]).length, ta: c.D.size });
  return {
    x: { ...(R.g && X.bday && { bday: X.bday }), kauf, an: { ...Object.fromEntries(['rahmen', 'spur', 'titel'].filter(k => an[k]).map(k => [k, an[k]])), ...(pet && { begl: pet, tl: { '2026-12-25': pet } }), tn }, races: R.l ? Object.fromEntries(X.races.map(r => [r.id, { n: r.n, o: r.o, d: r.d, k: r.k, s: r.s, pl: r.pl, ok: r.ok }])) : {} },
    w, s: Object.fromEntries(Object.entries(R).filter(([, v]) => !v))
  };
}
const n = (v, hi = 1e6) => { const x = Math.round(Number(v)); return x > 0 && x <= hi ? x : 0; }, txt = (v, l) => String(v ?? '').slice(0, l);
export function werte(w) {
  w = w && typeof w === 'object' ? w : {}; const o = { t: {}, md: [] }; for (const k of ['me', 'ser', 'du', 'te', 'mi', 'bo', 'ra', 'sa', 'ta']) o[k] = n(w[k]);
  for (const [id, v] of Object.entries(w.t || {}).slice(0, 40)) if (/^b_[a-z]+$/.test(id) && Array.isArray(v)) o.t[id] = { lvl: Math.min(6, Math.max(1, n(v[0], 6))), km: n(v[1]) };
  if (Array.isArray(w.md)) o.md = w.md.slice(0, 12).filter(m => m && validDate(String(m.d)) && ['gold', 'silber', 'bronze'].includes(m.tone) && ['lauf', 'monat', 'chal', 'ziel', 'team'].includes(m.k)).map((m, i) => ({ id: 'v' + i, i: txt(m.i, 8), t: txt(m.t, 60), tone: m.tone, k: m.k, d: m.d }));
  return o;
}
/* s = eigener Sticker des Schreibers, a = bewegt (Original liegt daneben), v = Vorschau eines Bildes */
export const kommentar = (id, k, uidOk, istBild, istSticker) => (k && uidOk(k.von) && typeof k.t === 'string' && (k.t.trim() || istSticker(k.s) || istBild(k.v)) ? { id, von: k.von, n: txt(k.n, 24), i: k.i, t: txt(k.t, 200), s: istSticker(k.s) ? k.s : '', a: k.a === true, v: istBild(k.v) ? k.v : '', at: k.at && k.at.toMillis ? k.at.toMillis() : Date.now() } : null);
