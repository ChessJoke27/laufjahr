/* Die 125 Duelle der Duellkiste. Jedes rechnet nur mit den eigenen Einträgen; verglichen wird in team.js.
   art: hoch = höchster Wert gewinnt, tief = kleinste Abweichung, zuerst = frühester Tag, spez = Vergleich Tag für Tag */
import { addDays, diffDays, wday, weekOf, wx, dur, fmt, fmt2 } from './core.js';

/* ---------- Bausteine; c = { L: Bewegung im Zeitraum, R: auch Rasttage, A: alles bisher, g, z: Ziel, t: heute, nr: Platz in der Runde } ---------- */
const je = (l, f) => { const d = {}; for (const e of l) { const v = f(e); if (v > 0) d[e.d] = (d[e.d] || 0) + v; } return d; };
const km = e => e.k, minuten = e => (e.s || 0) / 60, eins = () => 1, gesamt = (l, f) => l.reduce((a, e) => a + f(e), 0), pace = e => e.s / e.k;
const max = (l, f) => Math.max(0, ...l.map(f)), nah = (l, f) => (l.length ? Math.min(...l.map(f)) : null), cent = e => Math.round(e.k * 100);
const h = e => +e.t.slice(0, 2), uhr = e => h(e) * 60 + +e.t.slice(3), von = (a, b) => c => je(c.L, e => (e.t && e.t >= a && e.t < b ? 1 : 0)), hat = (e, ...q) => !!e.q && q.some(x => e.q.includes(x));
const bis = (l, f, z) => { let v = 0; for (const e of l) { v += f(e); if (v >= z - 1e-6) return { v: z, f: e.d }; } return { v }; };
const sammle = (l, f, z) => { const s = new Set(); for (const e of l) { for (const x of [f(e)].flat()) if (x !== null && x !== undefined && x !== false) s.add(x); if (s.size >= z) return { v: z, f: e.d }; } return { v: s.size }; };
const reihe = (l, ok, z) => { let i = 0; for (const e of l) if (ok(e, i) && ++i === z) return { v: z, f: e.d }; return { v: i }; };
const tage = c => { const o = []; for (let d = c.g.start; d <= c.g.ende && d <= c.t; d = addDays(d, 1)) o.push(d); return o; };
const aktiv = c => new Set(c.L.map(e => e.d)), kreis = e => (e.a === 'bike' ? e.k * .3 : e.k);
const vorher = (c, n) => c.A.filter(e => e.a !== 'rest' && (c.g.sport === 'all' || e.a === c.g.sport) && e.d < c.g.start && e.d >= addDays(c.g.start, -n));
const lang = c => diffDays(c.g.start, c.g.ende) + 1, tempo = l => { const q = l.filter(e => e.s && e.k >= 1); return max(q, e => e.k / e.s * 3600); };
const serie = c => { let b = 0, n = 0; const S = aktiv(c); for (const d of tage(c)) { n = S.has(d) ? n + 1 : 0; b = Math.max(b, n); } return b; };
const beste = (l, k) => nah(l.filter(e => e.a === 'run' && e.s && e.k >= k), pace);
const WASSER = ['meer', 'see', 'fluss'], TIER = ['wild', 'horn', 'vogel', 'hund'], WETTER = ['rain', 'snow', 'frost', 'fog', 'wind', 'auf', 'unter', 'dark'], PRIM = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]);
const klar = e => !!e.w && e.w[0] <= 1, truebe = e => !!e.w && e.w[0] === 3, nass = e => hat(e, 'rain') || (!!e.w && wx(e.w[0])[1] === 'Regen');

/* Zufall, der für alle in der Runde gleich ausfällt */
export function wurf(g, n, salz = '') { let x = 2166136261; for (const c of `${g.von}|${g.start}|${g.ende}|${g.vor.slice(0, 4)}|${salz}`) x = Math.imul(x ^ c.charCodeAt(0), 16777619); x ^= x >>> 15; x = Math.imul(x, 2246822507); x ^= x >>> 13; return (x >>> 0) % n; }
const wuerfel = (g, d) => wurf(g, 6, d) + 1, muenze = (g, d) => (wurf(g, 2, d) ? 'run' : 'walk'), glueck = g => addDays(g.start, wurf(g, diffDays(g.start, g.ende) + 1)), geheim = g => (300 + wurf(g, 600)) / 100;
const TUETE = [['Laufen: 1 Punkt je Kilometer', e => (e.a === 'run' ? e.k : 0)], ['Gehen: 1 Punkt je Kilometer', e => (e.a === 'walk' ? e.k : 0)], ['Alles zählt: 4 Punkte je halbe Stunde', e => Math.floor(minuten(e) / 30) * 4], ['Alles zählt: 5 Punkte je Einheit ab 2 km', e => (e.k >= 2 ? 5 : 0)]];
const tuete = (g, d) => TUETE[(wurf(g, 4) + Math.round(diffDays(weekOf(g.start), weekOf(d)) / 7)) % 4];
const FUENF = [['meiste Kilometer', kreis, 1], ['längste Zeit', minuten], ['weiteste Strecke am Stück', kreis, 2], ['meiste Einheiten ab 1 km', e => (e.k >= 1 ? 1 : 0)], ['meiste Kilometer', kreis, 1]];

/* ---------- Vergleich für spez: P = { Teilnehmer: Werte }, liefert Punkte je Teilnehmer, manchmal ein sofortiges Ende ---------- */
const alleTage = (P, g) => [...new Set(Object.values(P).flatMap(d => Object.keys(d).filter(k => k >= g.start)))].sort(), null0 = P => Object.fromEntries(Object.keys(P).map(u => [u, 0]));
const siegt = (P, k, r, tief) => { const l = Object.entries(P).filter(([, d]) => d[k] > 0).sort((a, b) => (tief ? a[1][k] - b[1][k] : b[1][k] - a[1][k])); if (l.length && (l.length === 1 || l[0][1][k] !== l[1][1][k])) r[l[0][0]]++; };
const tagesPunkte = (P, g) => { const r = null0(P); for (const d of alleTage(P, g)) siegt(P, d, r); return { r }; };
const disziplin = l => P => { const r = null0(P); for (const [k, tief] of l) siegt(P, k, r, tief); return { r }; };
const summe = d => Object.entries(d).reduce((a, [k, v]) => a + (k.length > 1 ? v : 0), 0);
function tauziehen(P, g) {
  const r = null0(P), us = Object.keys(P); for (const d of alleTage(P, g)) { for (const u of us) r[u] += P[u][d] || 0; const l = [...us].sort((a, b) => r[b] - r[a]); if (l.length > 1 && r[l[0]] - r[l[1]] >= 10 - 1e-6) return { r, done: d, win: [l[0]] }; }
  return { r };
}
function vorsprung(P) { const r = {}, a = Object.values(P).map(d => d.a || 0), lo = Math.min(...a), hi = Math.max(...a); for (const [u, d] of Object.entries(P)) r[u] = summe(d) && summe(d) + (hi > lo && (d.a || 0) === lo ? 5 : 0); return { r }; }
function aufholjagd(P, g) { const r = null0(P), us = Object.keys(P); for (const d of alleTage(P, g)) { const hi = Math.max(...Object.values(r)), w = { ...r }; for (const u of us) r[u] += (P[u][d] || 0) * (w[u] < hi ? 1.2 : 1); } return { r }; }
function schere(P, g) { const r = null0(P), us = Object.keys(P); for (const d of alleTage(P, g)) for (const u of us) for (const v of us) if (P[u][d] && P[v][d] && P[u][d] % 3 + 1 === P[v][d]) r[u]++; return { r }; }

/* ---------- Anzeige der Werte ---------- */
const einh = (a, b) => v => `${fmt(v)} ${v === 1 ? a : b}`;
const E = { km: v => `${fmt2(v)} km`, mal: v => `${fmt(v)}-mal`, tage: einh('Tag', 'Tage'), punkte: einh('Punkt', 'Punkte'), min: v => (v >= 60 ? `${Math.floor(Math.round(v) / 60)} Std. ${Math.round(v) % 60} Min.` : `${fmt(v)} Min.`), pace: v => `${dur(v)} /km`, kmh: v => `${fmt(v)} km/h`, proz: v => `${Math.round(v)} %`, st: v => String(v), laeufe: einh('Lauf', 'Läufe'), ab_km: v => `${fmt2(v)} km daneben`, ab_sek: v => `${dur(v)} daneben`, ab_min: v => `${fmt(v)} Min. daneben`, ab_phi: v => `${(v / 1000).toLocaleString('de-DE', { maximumFractionDigits: 3 })} daneben`, spanne: v => `${fmt(v)} Sek. Spanne` };

/* ---------- Hinweise ---------- */
const HINT = { d: 'Zählt nur mit eingetragener Dauer.', t: 'Zählt nur mit eingetragener Startzeit.', w: 'Zählt nur mit Wetter am Eintrag oder passendem Haken unter „Was war dabei?“.', h: 'Hak beim Eintragen unter „Was war dabei?“ ab, was passt.', g: 'Nur, wenn du für diese Strecke trainiert bist. Hör auf deinen Körper.' };
const KALT = [11, 12, 1, 2, 3], NEBEL = [9, 10, 11, 12, 1, 2, 3];

/* [Thema, [[Symbol, Titel, Aufgabe, Schwierigkeit 0..4, Art, Sportart ('' = wählbar), Einheit, Rechnung, Extras], …]]
   Extras: z Ziel, ab Mindestdauer in Tagen, h Hinweis, mon nur in diesen Monaten, blind Stand bleibt geheim, viel braucht mehrere Sportarten, mal Taler-Faktor */
const THEMEN = [
['Strecke', [
  ['📏', 'Kilometerjagd', 'Wer sammelt mehr Kilometer?', 0, 'hoch', '', 'km', c => je(c.L, km)],
  ['🗺️', 'Weiteste Runde', 'Wer schafft die längste Strecke am Stück?', 0, 'hoch', '', 'km', c => max(c.L, km)],
  ['🚀', 'Kilometerrennen', 'Wer hat zuerst {z} km zusammen?', 0, 'zuerst', '', 'km', c => bis(c.L, km, c.z), { z: (s, n) => ({ all: [10, 20, 40, 80], run: [5, 15, 25, 50], walk: [5, 15, 25, 50], bike: [20, 50, 100, 200] }[s][n]) }],
  ['🖐️', 'Fünfer-Sammler', 'Wer schafft mehr Läufe ab 5 km?', 1, 'hoch', 'run', 'laeufe', c => je(c.L, e => (e.k >= 5 ? 1 : 0))],
  ['🍔', 'Doppelschicht', 'Wer schafft an einem einzigen Tag die meisten Kilometer?', 1, 'hoch', '', 'km', c => Math.max(0, ...Object.values(je(c.L, km)))],
  ['🏁', 'Endspurt', 'Mehr Kilometer gewinnen, der letzte Tag zählt doppelt.', 1, 'hoch', '', 'km', c => je(c.L, e => e.k * (e.d === c.g.ende ? 2 : 1))],
  ['🧨', 'Raketenstart', 'Mehr Kilometer gewinnen, der erste Tag zählt dreifach.', 1, 'hoch', '', 'km', c => je(c.L, e => e.k * (e.d === c.g.start ? 3 : 1))],
  ['🪜', 'Treppchen', 'Wer schafft die längste Kette, bei der jeder Lauf weiter ist als der davor?', 2, 'hoch', 'run', 'laeufe', c => { let b = 0, n = 0, p = 0; for (const e of c.L) { n = e.k > p ? n + 1 : 1; p = e.k; b = Math.max(b, n); } return b; }, { ab: 7 }],
  ['🧱', 'Marathon auf Raten', 'Wer hat zuerst 42,2 km zusammen?', 2, 'zuerst', 'run', 'km', c => bis(c.L, km, 42.2), { z: 42.2, ab: 14 }],
  ['🔟', 'Zehner am Stück', 'Wer läuft zuerst 10 km am Stück?', 2, 'zuerst', 'run', 'st', c => reihe(c.L, e => e.k >= 10, 1), { z: 1, ab: 7, h: 'g' }],
  ['🏔️', 'Halbmarathon-Showdown', 'Wer läuft zuerst 21,1 km am Stück?', 4, 'zuerst', 'run', 'st', c => reihe(c.L, e => e.k >= 21.09, 1), { z: 1, ab: 14, h: 'g' }]]],
['Tempo', [
  ...[[1, 'Schnellster Kilometer', '⚡', 0], [3, 'Tempoduell 3', '🏎️', 1], [5, 'Tempoduell 5', '🛵', 1], [10, 'Tempoduell 10', '🚄', 3]].map(([k, t, i, s]) => [i, t, `Wer hat die beste Pace auf einem Lauf ab ${k} km?`, s, 'tief', 'run', 'pace', c => beste(c.L, k), { h: 'd', ab: k === 10 ? 7 : 0 }]),
  ['💨', 'Windschatten', 'Wer fährt den schnellsten Schnitt auf einer Radtour ab 20 km?', 1, 'hoch', 'bike', 'kmh', c => max(c.L.filter(e => e.s && e.k >= 20), e => e.k / e.s * 3600), { h: 'd' }],
  ['🐌', 'Schneckenrennen', 'Die langsamste Pace gewinnt, bei einem Spaziergang ab 3 km und höchstens 30 Minuten pro Kilometer.', 1, 'hoch', 'walk', 'pace', c => max(c.L.filter(e => e.s && e.k >= 3 && pace(e) <= 1800), pace), { h: 'd' }],
  ['⚙️', 'Uhrwerk', 'Drei Läufe mit möglichst gleicher Pace: Wer schwankt am wenigsten?', 2, 'tief', 'run', 'spanne', c => { const p = c.L.filter(e => e.s && e.k >= 1).map(pace).sort((a, b) => a - b); return p.length < 3 ? null : Math.min(...p.slice(2).map((x, i) => x - p[i])); }, { h: 'd', ab: 7 }],
  ['🕕', 'Punkt sechs', 'Wessen Pace liegt am nächsten an genau 6:00 pro Kilometer?', 2, 'tief', 'run', 'ab_sek', c => nah(c.L.filter(e => e.s && e.k >= 1), e => Math.abs(pace(e) - 360)), { h: 'd' }],
  ['📈', 'Bestzeitjäger', 'Wer verbessert die eigene beste Pace der letzten zwei Monate am meisten (Läufe ab 2 km)?', 3, 'hoch', 'run', 'ab', c => { const a = beste(vorher(c, 60), 2), b = beste(c.L, 2); return a && b ? Math.max(0, a - b) : 0; }, { h: 'd', ab: 7 }],
  ['🎛️', 'Drei Gänge', 'Laufen, Gehen und Rad: Wer hat zusammengerechnet das höchste Tempo?', 3, 'hoch', 'all', 'kmh', c => ['run', 'walk', 'bike'].reduce((s, a) => s + tempo(c.L.filter(e => e.a === a)), 0), { h: 'd', ab: 7, viel: 1 }]]],
['Zeit und Ausdauer', [
  ['⏳', 'Langer Atem', 'Wer ist insgesamt länger unterwegs?', 0, 'hoch', '', 'min', c => je(c.L, minuten), { h: 'd' }],
  ['🥨', 'Kurz und knackig', 'Wer schafft mehr Einheiten zwischen 5 und 20 Minuten?', 0, 'hoch', '', 'mal', c => je(c.L, e => (e.s >= 300 && e.s < 1200 ? 1 : 0)), { h: 'd' }],
  ['🕐', 'Die volle Stunde', 'Wer ist zuerst 60 Minuten am Stück unterwegs?', 1, 'zuerst', '', 'st', c => reihe(c.L, e => e.s >= 3600, 1), { h: 'd', z: 1 }],
  ['⏱️', 'Punktgenau 30', 'Wessen Einheit dauert am ehesten genau 30:00 Minuten?', 1, 'tief', '', 'ab_sek', c => nah(c.L.filter(e => e.s), e => Math.abs(e.s - 1800)), { h: 'd' }],
  ['🎒', 'Zwei-Stunden-Tour', 'Wer ist zuerst 120 Minuten am Stück unterwegs, egal wie?', 2, 'zuerst', 'all', 'st', c => reihe(c.L, e => e.s >= 7200, 1), { h: 'd', z: 1, ab: 7 }],
  ['🔋', 'Zehn Stunden', 'Wer hat zuerst 10 Stunden zusammen, egal wie?', 3, 'zuerst', 'all', 'min', c => bis(c.L, minuten, 600), { h: 'd', z: 600, ab: 14 }],
  ['🗓️', 'Stechuhr', 'Wessen Gesamtzeit liegt am Ende am nächsten an vollen Stunden? Mindestens eine Stunde.', 2, 'tief', '', 'ab_min', c => { const m = gesamt(c.L, minuten); return m < 60 ? null : Math.abs(m - Math.round(m / 60) * 60); }, { h: 'd' }],
  ['🦥', 'Zeitlupe', 'Wer ist auf 5 km zu Fuß am längsten unterwegs? Höchstens 30 Minuten pro Kilometer.', 2, 'hoch', 'all', 'min', c => max(c.L.filter(e => e.a !== 'bike' && e.s && e.k >= 4.8 && e.k <= 5.2 && pace(e) <= 1800), minuten), { h: 'd' }]]],
['Dranbleiben', [
  ['🔁', 'Immer wieder raus', 'Wer schafft mehr Einheiten ab 1 km?', 0, 'hoch', '', 'mal', c => je(c.L, e => (e.k >= 1 ? 1 : 0))],
  ['📆', 'Dauerbrenner', 'Wer ist an mehr Tagen aktiv?', 0, 'hoch', 'all', 'tage', c => aktiv(c).size],
  ['🏃', 'Tagerennen', 'Wer ist zuerst an {z} Tagen aktiv?', 0, 'zuerst', 'all', 'tage', c => sammle(c.L, e => e.d, c.z), { z: (s, n) => [2, 4, 7, 14][n] }],
  ['✅', 'Volle Strichliste', 'Wer schafft zuerst {z} Läufe ab 2 km?', 1, 'zuerst', 'run', 'laeufe', c => reihe(c.L, e => e.k >= 2, c.z), { z: (s, n) => [2, 3, 5, 8][n] }],
  ['🔥', 'Längste Serie', 'Wer ist die meisten Tage am Stück aktiv?', 2, 'hoch', 'all', 'tage', serie],
  ['👯', 'Doppelpack', 'Wer hat mehr Tage mit zwei Einheiten?', 2, 'hoch', 'all', 'tage', c => Object.values(je(c.L, eins)).filter(n => n > 1).length],
  ['🥁', 'Perfekter Rhythmus', 'Aktiv, Pause, aktiv, Pause: Wer hält den Wechsel am längsten durch?', 2, 'hoch', 'all', 'tage', c => { const S = aktiv(c); let b = 0, n = 0, p = null; for (const d of tage(c)) { const a = S.has(d); if (d === c.t && !a) break; n = p === null || a === p ? 1 : n + 1; p = a; if (n > 1 || a) b = Math.max(b, n); } return b; }, { ab: 7 }],
  ['🛋️', 'Kluge Pause', 'Drei aktive Tage, dann ein Pausentag: Wer schafft diesen Block zuerst zweimal?', 2, 'zuerst', 'all', 'mal', c => { const S = aktiv(c); let n = 0, v = 0; for (const d of tage(c)) { if (S.has(d)) n++; else { if (d === c.t && !c.R.some(e => e.d === d)) break; if (n >= 3 && ++v === 2) return { v, f: d }; n = 0; } } return { v }; }, { z: 2, ab: 14 }],
  ['⛓️', 'Lückenlos', 'Jeden Tag ein Eintrag, Rasttage zählen mit: Wer hält ab dem ersten Tag am längsten durch?', 1, 'hoch', 'all', 'tage', c => { const S = new Set(c.R.map(e => e.d)); let n = 0; for (const d of tage(c)) { if (!S.has(d)) break; n++; } return n; }],
  ['🦾', 'Eiserner Wille', 'Wer schafft zuerst 10 aktive Tage und dazu mindestens 4 Pausentage?', 3, 'zuerst', 'all', 'tage', c => { const S = aktiv(c); let a = 0, r = 0; for (const d of tage(c)) { if (S.has(d)) a++; else if (d < c.t || c.R.some(e => e.d === d)) r++; if (a >= 10 && r >= 4) return { v: 10, f: d }; } return { v: Math.min(10, a) }; }, { z: 10, ab: 14 }]]],
['Uhrzeit', [
  ['🌅', 'Frühe Vögel', 'Wer startet öfter zwischen 4 und 8 Uhr?', 1, 'hoch', 'all', 'mal', von('04:00', '08:00'), { h: 't' }],
  ['⏰', 'Vor dem Wecker', 'Wer startet öfter zwischen 4 und 6:30 Uhr?', 3, 'hoch', 'all', 'mal', von('04:00', '06:30'), { h: 't' }],
  ['🥪', 'Mittagspause', 'Wer startet öfter zwischen 11 und 14 Uhr?', 0, 'hoch', 'all', 'mal', von('11:00', '14:00'), { h: 't' }],
  ['🏡', 'Feierabendrunde', 'Wer startet öfter zwischen 16 und 19 Uhr?', 0, 'hoch', 'all', 'mal', von('16:00', '19:00'), { h: 't' }],
  ['🌙', 'Abendschicht', 'Wer startet öfter nach 19 Uhr?', 1, 'hoch', 'all', 'mal', von('19:00', '24:00'), { h: 't' }],
  ['🌇', 'Goldene Stunde', 'Wer erlebt mehr Sonnenuntergänge unterwegs?', 2, 'hoch', 'all', 'mal', c => je(c.L, e => +hat(e, 'unter')), { h: 'w' }],
  ['🌄', 'Sonnenaufgang', 'Wer ist zuerst bei Sonnenaufgang unterwegs?', 2, 'zuerst', 'all', 'st', c => reihe(c.L, e => hat(e, 'auf'), 1), { z: 1, h: 'w' }],
  ['🌍', 'Rund um die Uhr', 'Wer startet in den meisten verschiedenen Stunden?', 2, 'hoch', 'all', 'st', c => new Set(c.L.filter(e => e.t).map(h)).size, { h: 't' }],
  ['🚉', 'Pünktlich', 'Wer startet am öftesten in derselben Stunde?', 1, 'hoch', 'all', 'mal', c => { const n = {}; c.L.forEach(e => { if (e.t) n[h(e)] = (n[h(e)] || 0) + 1; }); return Math.max(0, ...Object.values(n)); }, { h: 't' }],
  ['🕛', 'Zwölf Uhr mittags', 'Wer startet am nächsten an genau 12:00 Uhr?', 2, 'tief', 'all', 'ab_min', c => nah(c.L.filter(e => e.t), e => Math.abs(uhr(e) - 720)), { h: 't' }],
  ['🎰', 'Schnapsuhr', 'Wer startet zuerst genau um 10:10, 11:11, 12:12 oder ähnlich?', 3, 'zuerst', 'all', 'st', c => reihe(c.L, e => !!e.t && e.t.slice(0, 2) === e.t.slice(3), 1), { z: 1, h: 't' }]]],
['Wochentage und Kalender', [
  ['🏕️', 'Wochenendkrieger', 'Nur Kilometer von Samstag und Sonntag zählen.', 0, 'hoch', '', 'km', c => je(c.L, e => (wday(e.d) > 4 ? e.k : 0)), { ab: 7 }],
  ['🥱', 'Montagsheld', 'Wer schafft montags mehr Kilometer?', 1, 'hoch', '', 'km', c => je(c.L, e => (wday(e.d) === 0 ? e.k : 0)), { ab: 7 }],
  ['💼', 'Werktagsmeister', 'Nur Kilometer von Montag bis Freitag zählen.', 0, 'hoch', '', 'km', c => je(c.L, e => (wday(e.d) < 5 ? e.k : 0)), { ab: 7 }],
  ['🥐', 'Sonntagsrunde', 'Wer macht die längste Sonntagsrunde?', 1, 'hoch', '', 'km', c => max(c.L.filter(e => wday(e.d) === 6), km), { ab: 7 }],
  ['🎱', 'Wochentags-Bingo', 'Wer war zuerst an jedem Wochentag einmal aktiv?', 2, 'zuerst', 'all', 'tage', c => sammle(c.L, e => wday(e.d), 7), { z: 7, ab: 14 }],
  ['🔢', 'Primzahltage', 'Nur Kilometer an Tagen zählen, deren Datum eine Primzahl ist.', 2, 'hoch', '', 'km', c => je(c.L, e => (PRIM.has(+e.d.slice(8)) ? e.k : 0)), { ab: 14 }],
  ['☯️', 'Gerade gegen Ungerade', 'Für den Herausforderer zählen Kilometer nur an geraden Kalendertagen, für alle anderen nur an ungeraden.', 2, 'hoch', '', 'km', c => je(c.L, e => (+e.d.slice(8) % 2 === (c.nr ? 1 : 0) ? e.k : 0)), { ab: 14 }],
  ['🎂', 'Datumslauf', 'Nimm das Datum als Strecke: am 7.1. genau 7,1 km. Wer trifft am genauesten?', 3, 'tief', '', 'ab_km', c => nah(c.L, e => { const m = +e.d.slice(5, 7); return Math.abs(e.k - +e.d.slice(8) - m / (m < 10 ? 10 : 100)); }), { ab: 30 }],
  ['🧮', 'Countdown', 'Erst 5 km, dann 4, 3, 2, 1, gerundet und in dieser Reihenfolge: Wer ist zuerst durch?', 3, 'zuerst', 'all', 'st', c => reihe(c.L.filter(e => e.a !== 'bike'), (e, i) => Math.round(e.k) === 5 - i, 5), { z: 5, ab: 14 }]]],
['Wetter', [
  ['🌧️', 'Regenläufer', 'Wer ist öfter im Regen unterwegs?', 1, 'hoch', 'all', 'mal', c => je(c.L, e => +nass(e)), { h: 'w', ab: 7 }],
  ['😎', 'Sonnenkind', 'Nur Kilometer bei klarem Himmel zählen.', 0, 'hoch', '', 'km', c => je(c.L, e => (klar(e) ? e.k : 0)), { h: 'w', ab: 7 }],
  ['☁️', 'Grauer Himmel', 'Nur Kilometer bei bedecktem Himmel zählen.', 0, 'hoch', '', 'km', c => je(c.L, e => (truebe(e) ? e.k : 0)), { h: 'w', ab: 7 }],
  ['🥶', 'Frostbeulen', 'Wer ist öfter unter 0 °C unterwegs?', 2, 'hoch', 'all', 'mal', c => je(c.L, e => +(hat(e, 'frost') || (!!e.w && e.w[1] < 0))), { h: 'w', ab: 7, mon: KALT }],
  ['🌫️', 'Nebelgänger', 'Wer ist zuerst im Nebel unterwegs?', 2, 'zuerst', 'all', 'st', c => reihe(c.L, e => hat(e, 'fog') || (!!e.w && [45, 48].includes(e.w[0])), 1), { z: 1, h: 'w', ab: 7, mon: NEBEL }],
  ['☃️', 'Schneespur', 'Wer sammelt mehr Kilometer im Schnee?', 2, 'hoch', 'all', 'km', c => je(c.L, e => (hat(e, 'snow') ? e.k : 0)), { h: 'w', ab: 14, mon: [12, 1, 2] }],
  ['🐸', 'Wetterfrosch', 'Wer erlebt die meisten verschiedenen Wetterlagen?', 2, 'hoch', 'all', 'st', c => new Set(c.L.flatMap(e => [e.w && wx(e.w[0])[1], hat(e, 'wind') && 'Wind', hat(e, 'frost') && 'Frost', nass(e) && 'Regen', hat(e, 'snow') && 'Schnee', hat(e, 'fog') && 'Nebel'].filter(Boolean))).size, { h: 'w', ab: 7 }],
  ['🌦️', 'Aprilwetter', 'Wer hat zuerst klaren Himmel, Wolken und Regen zusammen?', 2, 'zuerst', 'all', 'st', c => sammle(c.L, e => [klar(e) && 'klar', !!e.w && (e.w[0] === 2 || e.w[0] === 3) && 'Wolken', nass(e) && 'Regen'].filter(Boolean), 3), { z: 3, h: 'w', ab: 7 }],
  ['🌡️', 'Thermometerlauf', 'So viele Kilometer wie Grad: Bei 6 °C sind es 6 km. Wer trifft am genauesten?', 4, 'tief', 'all', 'ab_km', c => nah(c.L.filter(e => e.w && e.w[1] >= 1), e => Math.abs(e.k - e.w[1])), { h: 'w', ab: 7 }]]],
['Zahlen und Mathe', [
  ['🎯', 'Punktlandung', 'Wer kommt am nächsten an genau 5,00 km?', 1, 'tief', '', 'ab_km', c => nah(c.L, e => Math.abs(e.k - 5))],
  ['🧊', 'Glatte Sache', 'Wer kommt am nächsten an volle Kilometer?', 1, 'tief', '', 'ab_km', c => nah(c.L.filter(e => e.k >= 1), e => Math.abs(e.k - Math.round(e.k)))],
  ['🪞', 'Schnapszahl', 'Wer schafft mehr Strecken wie 2,22, 3,33 oder 5,55 km?', 2, 'hoch', '', 'mal', c => je(c.L, e => (cent(e) < 1000 && cent(e) % 111 === 0 ? 1 : 0))],
  ['🥧', 'Pi-Lauf', 'Wer kommt am nächsten an 3,14 km?', 2, 'tief', '', 'ab_km', c => nah(c.L, e => Math.abs(e.k - 3.14))],
  ['🐚', 'Eulers Runde', 'Wer kommt am nächsten an 2,72 km?', 2, 'tief', '', 'ab_km', c => nah(c.L, e => Math.abs(e.k - 2.72))],
  ['🦋', 'Palindrom', 'Wer schafft zuerst eine Strecke wie 4,24 oder 6,16 km?', 2, 'zuerst', '', 'st', c => reihe(c.L, e => { const s = String(cent(e)); return s.length === 3 && s[0] === s[2]; }, 1), { z: 1 }],
  ['➕', 'Quersumme', 'Wessen Strecke hat die höchste Quersumme? 5,99 km bringt 23.', 2, 'hoch', '', 'st', c => max(c.L, e => [...String(cent(e))].reduce((a, x) => a + +x, 0))],
  ['🔍', 'Primzahljäger', 'Wer schafft mehr Strecken mit 2, 3, 5, 7 oder 11 vollen Kilometern?', 2, 'hoch', '', 'mal', c => je(c.L, e => ([2, 3, 5, 7, 11].includes(Math.floor(e.k)) ? 1 : 0))],
  ['🌻', 'Goldener Schnitt', 'Zwei Läufe, deren Längen möglichst genau im Verhältnis 1,618 stehen: Wer ist am nächsten dran?', 3, 'tief', 'run', 'ab_phi', c => { let b = null; const l = c.L.filter(e => e.k >= 1); l.forEach((x, i) => l.slice(i + 1).forEach(y => { const v = Math.abs(Math.max(x.k, y.k) / Math.min(x.k, y.k) - 1.618) * 1000; if (b === null || v < b) b = v; })); return b === null ? null : Math.min(1900, b); }, { ab: 7 }],
  ['🐇', 'Fibonacci', 'Wer schafft zuerst 1, 1, 2, 3 und 5 km (gerundet) als einzelne Einheiten?', 3, 'zuerst', 'all', 'st', c => { const r = [1, 1, 2, 3, 5]; return reihe(c.L, e => { const i = r.indexOf(Math.round(e.k)); if (i < 0) return false; r.splice(i, 1); return true; }, 5); }, { z: 5, ab: 14 }],
  ['💾', 'Zweierpotenzen', 'Wer schafft zuerst 1, 2, 4 und 8 km (gerundet)?', 3, 'zuerst', 'all', 'st', c => sammle(c.L, e => ([1, 2, 4, 8].includes(Math.round(e.k)) ? Math.round(e.k) : null), 4), { z: 4, ab: 14 }],
  ['🌌', 'Die Antwort', 'Wessen Summe liegt am Ende am nächsten an genau 42 km?', 3, 'tief', 'all', 'ab_km', c => (c.L.length ? Math.abs(gesamt(c.L, km) - 42) : null), { ab: 14 }],
  ['🤖', 'Binärlauf', 'Wer schafft zuerst eine Strecke nur aus Nullen und Einsen, etwa 1,10 oder 10,01 km?', 4, 'zuerst', '', 'st', c => reihe(c.L, e => e.k > 1 && /^[01]+$/.test(cent(e)) && cent(e) % 1000 > 0, 1), { z: 1 }]]],
['Vielfalt', [
  ['⚖️', 'Faire Kilometer', 'Alles zählt, Radkilometer zu 30 %: Wer sammelt mehr?', 0, 'hoch', 'all', 'km', c => je(c.L, kreis)],
  ['🥾', 'Spaziergangsduell', 'Wer geht mehr Kilometer?', 0, 'hoch', 'walk', 'km', c => je(c.L, km)],
  ['🚴', 'Radlerduell', 'Wer radelt mehr Kilometer?', 0, 'hoch', 'bike', 'km', c => je(c.L, km)],
  ['🔺', 'Dreiklang', 'Wer hat zuerst Laufen, Gehen und Rad je einmal geschafft?', 1, 'zuerst', 'all', 'st', c => sammle(c.L, e => e.a, 3), { z: 3, viel: 1 }],
  ['🔀', 'Duathlon-Tage', 'Wer hat mehr Tage mit zwei Sportarten?', 2, 'hoch', 'all', 'tage', c => { const m = {}; c.L.forEach(e => (m[e.d] = m[e.d] || new Set()).add(e.a)); return Object.values(m).filter(s => s.size > 1).length; }, { viel: 1 }],
  ['🎭', 'Rollentausch', 'Es zählt nur die Sportart, die du in den letzten drei Monaten am seltensten gemacht hast. Rad zu 30 %.', 2, 'hoch', 'all', 'km', c => { const v = vorher(c, 90), n = a => v.filter(e => e.a === a).length, s = ['walk', 'run', 'bike'].sort((a, b) => n(a) - n(b))[0]; return je(c.L, e => (e.a === s ? kreis(e) : 0)); }, { ab: 7, viel: 1 }],
  ['🎚️', 'Gleichgewicht', 'Wer verteilt die aktive Zeit am gleichmäßigsten auf Laufen, Gehen und Rad? Mindestens eine Stunde.', 3, 'hoch', 'all', 'proz', c => { const m = ['run', 'walk', 'bike'].map(a => gesamt(c.L.filter(e => e.a === a), minuten)), s = m[0] + m[1] + m[2]; return s < 60 ? 0 : Math.min(...m) / s * 300; }, { h: 'd', ab: 7, viel: 1 }],
  ['🧭', 'Nie dasselbe', 'Wer schafft mehr Strecken, die sich um mindestens 1 km unterscheiden?', 2, 'hoch', '', 'st', c => { let n = 0, p = -9; for (const k of c.L.map(km).sort((a, b) => a - b)) if (k - p >= .995) { n++; p = k; } return n; }]]],
['Orte und Natur', [
  ['🌲', 'Waldläufer', 'Wer ist öfter im Wald?', 0, 'hoch', 'all', 'mal', c => je(c.L, e => +hat(e, 'wald')), { h: 'h' }],
  ['🌊', 'Wasserblick', 'Wer ist öfter am Meer, an einem See oder Fluss unterwegs?', 0, 'hoch', 'all', 'mal', c => je(c.L, e => +hat(e, ...WASSER)), { h: 'h' }],
  ['🧳', 'Neuland', 'Wer macht mehr neue Strecken?', 1, 'hoch', 'all', 'mal', c => je(c.L, e => +hat(e, 'neu')), { h: 'h' }],
  ['🌉', 'Brückentage', 'Wer überquert an mehr Tagen eine Brücke?', 1, 'hoch', 'all', 'tage', c => new Set(c.L.filter(e => hat(e, 'bridge')).map(e => e.d)).size, { h: 'h' }],
  ['🐐', 'Bergziege', 'Wer schafft öfter einen Hügel hinauf?', 1, 'hoch', 'all', 'mal', c => je(c.L, e => +hat(e, 'hill')), { h: 'h' }],
  ['🦌', 'Tierfreund', 'Wer begegnet mehr Arten: Wild, Eichhörnchen, singender Vogel oder Hund?', 2, 'hoch', 'all', 'st', c => new Set(c.L.flatMap(e => (e.q || []).filter(q => TIER.includes(q)))).size, { h: 'h' }],
  ['📒', 'Sammelalbum', 'Wer hakt die meisten verschiedenen Orte und Erlebnisse ab?', 2, 'hoch', 'all', 'st', c => new Set(c.L.flatMap(e => (e.q || []).filter(q => !WETTER.includes(q)))).size, { h: 'h' }],
  ['🗾', 'Entdecker-Bingo', 'Wer hat zuerst Wald, Wasser, Brücke, Hügel, Park und eine neue Strecke?', 3, 'zuerst', 'all', 'st', c => sammle(c.L, e => [...['wald', 'bridge', 'hill', 'park', 'neu'].filter(q => hat(e, q)), ...(hat(e, ...WASSER) ? ['wasser'] : [])], 6), { z: 6, h: 'h', ab: 7 }],
  ['🏖️', 'Strandgut', 'Wer macht mehr Kilometer am Strand?', 2, 'hoch', 'all', 'km', c => je(c.L, e => (e.a !== 'bike' && hat(e, 'meer') ? e.k : 0)), { h: 'h' }]]],
['Glück und Überraschung', [
  ['🎲', 'Würfelwurf', 'Jeden Tag würfelt die App 1 bis 6 km. Wer trifft öfter (gerundet)?', 1, 'hoch', 'all', 'mal', c => new Set(c.L.filter(e => e.a !== 'bike' && Math.round(e.k) === wuerfel(c.g, e.d)).map(e => e.d)).size, { heute: (g, d) => `Heute gewürfelt: ${wuerfel(g, d)} km` }],
  ['🪙', 'Münzwurf', 'Jeden Tag entscheidet eine Münze, ob Kilometer beim Laufen oder beim Gehen zählen.', 1, 'hoch', 'all', 'km', c => je(c.L, e => (e.a === muenze(c.g, e.d) ? e.k : 0)), { heute: (g, d) => `Heute zählt ${muenze(g, d) === 'run' ? 'Laufen' : 'Gehen'}` }],
  ['🍀', 'Glückstag', 'Mehr Kilometer gewinnen, aber ein geheimer Tag zählt fünffach. Welcher, seht ihr erst am Ende.', 2, 'hoch', '', 'km', c => je(c.L, e => e.k * (e.d === glueck(c.g) ? 5 : 1)), { blind: 1, ende: g => `Der Glückstag war der ${+glueck(g).slice(8)}.${+glueck(g).slice(5, 7)}.` }],
  ['🔮', 'Geheimziel', 'Die App denkt sich eine Strecke zwischen 3 und 9 km. Wer war am Ende am nächsten dran?', 2, 'tief', '', 'ab_km', c => nah(c.L, e => Math.abs(e.k - geheim(c.g))), { blind: 1, ende: g => `Gesucht waren ${fmt2(geheim(g))} km` }],
  ['🃏', '17 und 4', 'Wer kommt mit der Summe am nächsten an 21 km, ohne drüber zu sein?', 2, 'hoch', 'all', 'km', c => { const s = gesamt(c.L, km); return s > 21.004 ? 0 : s; }],
  ['🙈', 'Blindflug', 'Wer sammelt mehr Kilometer? Den Stand der anderen seht ihr erst am Ende.', 2, 'hoch', '', 'km', c => je(c.L, km), { blind: 2 }],
  ['🛍️', 'Wundertüte', 'Jeden Montag wechselt die Aufgabe. Wer sammelt mehr Punkte?', 3, 'hoch', 'all', 'punkte', c => je(c.L, e => tuete(c.g, e.d)[1](e)), { ab: 14, heute: (g, d) => `Diese Woche: ${tuete(g, d)[0]}` }],
  ['🙃', 'Verkehrte Welt', 'Nicht der beste, sondern der zweitbeste Tag zählt: Wer hat dort mehr Kilometer?', 2, 'hoch', '', 'km', c => Object.values(je(c.L, km)).sort((a, b) => b - a)[1] || 0],
  ['💰', 'Jackpot', 'Einfach mehr Kilometer, aber der Sieg bringt dreifache Taler.', 4, 'hoch', '', 'km', c => je(c.L, km), { mal: 3 }]]],
['Taktik und Handicap', [
  ['🥇', 'Tagessieger', 'Jeder Tag bringt einen Punkt für die meisten Kilometer. Wer gewinnt mehr Tage?', 0, 'spez', '', 'punkte', c => je(c.L, km), { w: tagesPunkte }],
  ['🪢', 'Tauziehen', 'Wer zuerst 10 km Vorsprung hat, gewinnt sofort. Sonst zählt am Ende der bessere Stand.', 1, 'spez', '', 'km', c => je(c.L, km), { w: tauziehen }],
  ['📐', 'Eigener Maßstab', 'Verglichen wird mit dem eigenen Schnitt der letzten 30 Tage. Wer liegt weiter darüber?', 1, 'hoch', '', 'proz', c => gesamt(c.L, km) / lang(c) / (Math.max(10, gesamt(vorher(c, 30), km)) / 30) * 100, { ab: 7 }],
  ['🎈', 'Vorsprung', 'Wer dieses Jahr weniger Kilometer hat, startet mit 5 km. Wer sammelt mehr?', 1, 'spez', '', 'km', c => ({ ...je(c.L, km), a: Math.min(1999, gesamt(c.A.filter(e => e.a !== 'rest' && e.d < c.g.start && e.d.slice(0, 4) === c.g.start.slice(0, 4) && (c.g.sport === 'all' || e.a === c.g.sport)), km)) }), { w: vorsprung }],
  ['🏹', 'Aufholjagd', 'Mehr Kilometer gewinnen, wer hinten liegt, bekommt 20 % extra auf neue Kilometer.', 2, 'spez', '', 'km', c => je(c.L, km), { w: aufholjagd }],
  ['🦘', 'Sprung nach vorn', 'Wer steigert die Kilometer pro Woche gegenüber den letzten 30 Tagen am meisten?', 2, 'hoch', '', 'km', c => Math.max(0, gesamt(c.L, km) / lang(c) * 7 - gesamt(vorher(c, 30), km) / 30 * 7), { ab: 7 }],
  ['✂️', 'Schere, Stein, Papier', 'Laufen schlägt Gehen, Gehen schlägt Rad, Rad schlägt Laufen. Deine längste Einheit am Tag entscheidet, jeder Tag bringt einen Punkt.', 3, 'spez', 'all', 'punkte', c => { const m = {}; for (const e of c.L) if (!m[e.d] || kreis(e) > kreis(m[e.d])) m[e.d] = e; return Object.fromEntries(Object.entries(m).map(([d, e]) => [d, { run: 1, walk: 2, bike: 3 }[e.a]])); }, { w: schere, viel: 1 }],
  ['🤡', 'Joker', 'Mehr Kilometer gewinnen. Jeder darf einen Tag verdoppeln, muss ihn aber vorher ansagen.', 2, 'hoch', '', 'km', c => je(c.L, e => e.k * (e.d === c.f ? 2 : 1)), { joker: 1 }],
  ['👤', 'Schattenlauf', 'Jeder tritt gegen die eigenen letzten zwei Wochen an. Wer schlägt seinen Schatten am deutlichsten?', 3, 'hoch', '', 'proz', c => gesamt(c.L, km) / lang(c) / (Math.max(5, gesamt(vorher(c, 14), km)) / 14) * 100, { ab: 7 }],
  ['🖖', 'Best of Five', 'An den ersten fünf Tagen läuft je ein Mini-Duell. Wer gewinnt die meisten?', 3, 'spez', 'all', 'punkte', c => { const d = {}; for (const e of c.L) { const f = FUENF[diffDays(c.g.start, e.d)]; if (f) d[e.d] = f[2] === 2 ? Math.max(d[e.d] || 0, f[1](e)) : (d[e.d] || 0) + f[1](e); } return d; }, { ab: 7, w: tagesPunkte, heute: (g, d) => { const f = FUENF[diffDays(g.start, d)]; return f ? `Heute zählt: ${f[0]}` : 'Alle fünf Mini-Duelle sind vorbei'; } }]]],
['Endgegner', [
  ['🔱', 'Dreikampf', 'Weitester Lauf, beste Pace ab 2 km und meiste Tage: Wer gewinnt die meisten Wertungen?', 3, 'spez', 'run', 'punkte', c => ({ a: max(c.L, km), b: beste(c.L, 2) || 0, c: aktiv(c).size }), { h: 'd', ab: 7, w: disziplin([['a'], ['b', 1], ['c']]) }],
  ['🏛️', 'Fünfkampf', 'Strecke, Pace, Zeit, Tage und Serie: Wer gewinnt die meisten Wertungen?', 4, 'spez', 'run', 'punkte', c => ({ a: gesamt(c.L, km), b: beste(c.L, 2) || 0, c: Math.min(1999, gesamt(c.L, minuten)), d: aktiv(c).size, e: serie(c) }), { h: 'd', ab: 7, w: disziplin([['a'], ['b', 1], ['c'], ['d'], ['e']]) }],
  ['🃁', 'Alles oder nichts', 'Mehr Kilometer gewinnen. Der Sieg bringt vierfache Taler, sonst gibt es gar keine.', 4, 'hoch', '', 'km', c => je(c.L, km), { mal: 4, nix: 1 }],
  ['👑', 'Königsetappe', 'Lauf ab 8 km, Radtour ab 30 km, Spaziergang ab 8 km: Wer schafft zuerst alle drei?', 4, 'zuerst', 'all', 'st', c => sammle(c.L, e => (e.k >= { run: 8, bike: 30, walk: 8 }[e.a] ? e.a : null), 3), { z: 3, h: 'g', ab: 14, viel: 1 }],
  ['💯', 'Hundert!', 'Wer sammelt zuerst 100 km, egal wie?', 3, 'zuerst', 'all', 'km', c => bis(c.L, km, 100), { z: 100, h: 'g', ab: 30 }],
  ['🌋', 'Vier Elemente', 'Wer erlebt zuerst Regen, klaren Himmel, Wald und Wasser?', 3, 'zuerst', 'all', 'st', c => sammle(c.L, e => [nass(e) && 'r', klar(e) && 's', hat(e, 'wald') && 'w', hat(e, ...WASSER) && 'm'].filter(Boolean), 4), { z: 4, h: 'w', ab: 7 }],
  ['🐋', 'Der lange Atem', 'Einen ganzen Monat lang: Wer sammelt mehr aktive Zeit?', 3, 'hoch', 'all', 'min', c => je(c.L, minuten), { h: 'd', ab: 30 }],
  ['🌟', 'Perfekte Woche', 'Drei Läufe, ein Spaziergang, eine Radtour und zwei Pausentage von Montag bis Sonntag: Wer schafft es zuerst?', 4, 'zuerst', 'all', 'st', c => { let b = 0; for (let m = weekOf(c.g.start); m <= c.t; m = addDays(m, 7)) { const so = addDays(m, 6); if (m < c.g.start || so > c.g.ende) continue; const l = c.L.filter(e => e.d >= m && e.d <= so), n = a => l.filter(e => e.a === a).length, frei = 7 - new Set(l.map(e => e.d)).size, v = Math.min(3, n('run')) + Math.min(1, n('walk')) + Math.min(1, n('bike')); if (v === 5 && frei >= 2 && (so < c.t || c.R.some(e => e.d === so))) return { v: 6, f: so }; b = Math.max(b, v); } return { v: b }; }, { z: 6, ab: 14, viel: 1 }]]]
];
E.ab = v => (v ? `${dur(v)} schneller` : 'noch nicht schneller');

let nr = 0;
export const IDEEN = THEMEN.flatMap(([th, l]) => l.map(([i, t, x, s, art, sport, e, f, o = {}]) => ({ nr: ++nr, th, i, t, x, s, art, sport, e, f, ab: 0, ...o })));
export const THEMA = THEMEN.map(x => x[0]);
const stufe = tage => (tage <= 3 ? 0 : tage <= 7 ? 1 : tage <= 14 ? 2 : 3);
export const zielVon = (q, sport, tage) => (typeof q.z === 'function' ? q.z(sport, stufe(tage)) : q.z || 0);
export const zeig = (q, v) => (E[q.e] || String)(v), hinweis = q => (q.h ? HINT[q.h] : '');
/* passt das Duell zu Dauer, Jahreszeit und Sportart? */
export const passt = (q, sport, tage, start) => tage >= q.ab && (!q.mon || q.mon.includes(+start.slice(5, 7))) && (sport === 'all' || !q.sport || q.sport === sport || (q.sport === 'all' && !q.viel));

/* eigener Beitrag: d = Werte je Tag (oder ein Gesamtwert), f = Tag, an dem das Ziel erreicht war */
export function beitrag(q, g, alle, t, nrIch, joker) {
  const im = alle.filter(e => e.d >= g.start && e.d <= g.ende).sort((a, b) => (a.d + (a.t || '99') < b.d + (b.t || '99') ? -1 : 1)), L = im.filter(e => e.a !== 'rest' && (g.sport === 'all' || e.a === g.sport)), rund = v => Math.round(Math.min(2000, v) * 100) / 100;
  const r = q.f({ L, R: im, A: alle, g, z: g.ziel, t, nr: nrIch, f: joker }), tag = L.length ? L.at(-1).d : g.start;
  if (q.art === 'zuerst') return { d: r.v > 0 ? { [tag]: rund(r.v) } : {}, f: r.f || '' };
  if (q.art === 'tief') return { d: r === null ? {} : { [tag]: rund(r + 1) }, f: '' };          // plus 1, damit auch „genau getroffen“ ein Wert ist
  return { d: typeof r === 'number' ? (r > 0 ? { [tag]: rund(r) } : {}) : Object.fromEntries(Object.entries(r).filter(([, v]) => v > 0).map(([k, v]) => [k, rund(v)])), f: q.joker ? joker || '' : '' };
}
