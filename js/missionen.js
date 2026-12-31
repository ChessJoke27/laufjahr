/* Missionen, Lauf-Mission, Ereignisse, Funde, Wochengegner und Kisten. Nur Rechnen, keine Oberfläche, kein Netz.
   Was heute dran ist, folgt aus Datum und Person. Neu laden ändert also nichts. Gespeichert werden nur Ausgangswert, Tausch und Abholung. */
import { addDays, diffDays, wday, weekOf, validDate, easter, fmt, fmt2, dur } from './core.js';
import { BY } from './challenges.js';
import { sauberLauf, sauberPlan } from './unterwegs.js';

/* ---------- Zufall aus Text ---------- */
export function los(s) { let x = 2166136261; for (const c of String(s)) x = Math.imul(x ^ c.codePointAt(0), 16777619); x ^= x >>> 15; x = Math.imul(x, 2246822507); x ^= x >>> 13; x = Math.imul(x, 3266489909); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
const aus = (l, s) => l[Math.floor(los(s) * l.length)];
export const gewichtet = (w, r) => { let x = r * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((x -= w[i]) < 0) return i; return w.findLastIndex(y => y > 0); };

/* ---------- Bausteine ---------- */
const act = e => e.a !== 'rest', kreis = e => (e.a === 'bike' ? e.k * .3 : act(e) ? e.k : 0), summe = (l, f) => l.reduce((a, e) => a + f(e), 0), cent = e => Math.round(e.k * 100);
const halb = v => Math.max(1, Math.round(v * 2) / 2), mitte = l => { const s = [...l].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; }, klemm = (v, a, b) => Math.min(b, Math.max(a, v));
const haken = e => (e.q || []).filter(q => BY[q] && !BY[q].auto).length, minuten = e => (e.s || 0) / 60, tage = l => new Set(l.filter(act).map(e => e.d)).size;
/* Ausgangswerte aus den letzten vier Wochen, damit die Missionen zu dir passen */
export const basisTag = (alle, d) => halb(klemm(mitte(alle.filter(e => act(e) && e.d < d && e.d >= addDays(d, -28)).map(kreis)) || 3, 1.5, 12));
export const basisWoche = (alle, w) => Math.round(klemm(summe(alle.filter(e => e.d < w && e.d >= addDays(w, -28)), kreis) / 4 || 8, 6, 60));

/* ---------- Tagesmissionen: [Kennung, Symbol, Text, Rechnung(Einträge des Tages, Ausgangswert) => [Stand, Ziel]] ---------- */
const ja = b => [b ? 1 : 0, 1];
const TAG = [[
  ['a1', '👟', b => `Leg ${fmt(halb(b * .4))} km zurück`, (l, b) => [summe(l, kreis), halb(b * .4)]],
  ['a2', '⏲️', () => 'Sei 10 Minuten draußen unterwegs', l => [summe(l, minuten), 10]],
  ['a3', '🥾', () => 'Mach einen Spaziergang, egal wie weit', l => ja(l.some(e => e.a === 'walk'))],
  ['a4', '🕰️', () => 'Trag eine Aktivität mit Startzeit ein', l => ja(l.some(e => e.t))],
  ['a5', '🔖', () => 'Hak etwas unter „Was war dabei?“ ab', l => ja(l.some(haken))],
  ['a6', '🌤️', () => 'Hol das Wetter zu einer Aktivität dazu', l => ja(l.some(e => e.w))]
], [
  ['b1', '🛣️', b => `Schaff ${fmt(halb(b * .8))} km`, (l, b) => [summe(l, kreis), halb(b * .8)]],
  ['b2', '⏳', () => 'Bleib 30 Minuten in Bewegung', l => [summe(l, minuten), 30]],
  ['b3', '🌅', () => 'Starte vor 10 Uhr', l => ja(l.some(e => e.t && e.t < '10:00'))],
  ['b4', '🏡', () => 'Starte zwischen 16 und 19 Uhr', l => ja(l.some(e => e.t >= '16:00' && e.t < '19:00'))],
  ['b5', '7️⃣', () => 'Bring eine 7 in deine Strecke, etwa 3,70 km', l => ja(l.some(e => fmt2(e.k).includes('7')))],
  ['b6', '🚶', () => 'Geh 2,5 km spazieren', l => [summe(l.filter(e => e.a === 'walk'), e => e.k), 2.5]],
  ['b7', '🔖', () => 'Hak zwei Dinge unter „Was war dabei?“ ab', l => [summe(l, haken), 2]],
  ['b8', '🏃', () => 'Lauf mindestens 2 km am Stück', l => ja(l.some(e => e.a === 'run' && e.k >= 2))]
], [
  ['c1', '🚀', b => `Schaff ${fmt(halb(b * 1.2))} km`, (l, b) => [summe(l, kreis), halb(b * 1.2)]],
  ['c2', '🎯', b => `Triff ${fmt(halb(b))} km auf 100 Meter genau`, (l, b) => ja(l.some(e => Math.abs(e.k - halb(b)) < .1001))],
  ['c3', '👯', () => 'Mach zwei Einheiten an einem Tag', l => [l.length, 2]],
  ['c4', '⌛', () => 'Bleib 45 Minuten in Bewegung', l => [summe(l, minuten), 45]],
  ['c5', '🦋', () => 'Schaff ein Palindrom wie 3,43 oder 5,25 km', l => ja(l.some(e => { const s = String(cent(e)); return s.length === 3 && s[0] === s[2]; }))],
  ['c6', '🧊', () => 'Triff einen vollen Kilometer auf 20 Meter genau', l => ja(l.some(e => e.k >= 1 && Math.abs(e.k - Math.round(e.k)) < .0201))],
  ['c7', '🔀', () => 'Mach zwei verschiedene Sportarten', l => [new Set(l.map(e => e.a)).size, 2]],
  ['c8', '🏅', b => `Lauf ${fmt(halb(b * .9))} km am Stück`, (l, b) => ja(l.some(e => e.a === 'run' && e.k >= halb(b * .9)))]
]];
/* Wochenmissionen verlangen nie mehr als fünf aktive Tage */
const WOCHE = [[
  ['w1', '📅', () => 'Sei an 2 Tagen aktiv', l => [tage(l), 2]], ['w2', '👟', w => `Sammle ${Math.round(w * .6)} km`, (l, w) => [summe(l, kreis), Math.round(w * .6)]],
  ['w3', '🔖', () => 'Hak 3 verschiedene Dinge unter „Was war dabei?“ ab', l => [new Set(l.flatMap(e => (e.q || []).filter(q => BY[q] && !BY[q].auto))).size, 3]], ['w4', '⏲️', () => 'Sei 60 Minuten in Bewegung', l => [summe(l, minuten), 60]]
], [
  ['x1', '📆', () => 'Sei an 3 Tagen aktiv', l => [tage(l), 3]], ['x2', '🛣️', w => `Sammle ${Math.round(w * .9)} km`, (l, w) => [summe(l, kreis), Math.round(w * .9)]],
  ['x3', '🔀', () => 'Mach zwei verschiedene Sportarten', l => [new Set(l.filter(act).map(e => e.a)).size, 2]], ['x4', '🌅', () => 'Starte zweimal vor 10 Uhr', l => [l.filter(e => e.t && e.t < '10:00').length, 2]], ['x5', '🏖️', () => 'Sei am Wochenende aktiv', l => ja(l.some(e => act(e) && wday(e.d) > 4))]
], [
  ['y1', '🔥', () => 'Sei an 4 Tagen aktiv', l => [tage(l), 4]], ['y2', '🚀', w => `Sammle ${Math.round(w * 1.1)} km`, (l, w) => [summe(l, kreis), Math.round(w * 1.1)]],
  ['y3', '⚖️', () => '3 aktive Tage und 1 eingetragener Rasttag', l => [Math.min(3, tage(l)) + (l.some(e => !act(e)) ? 1 : 0), 4]], ['y4', '🧭', () => 'Mach 3 verschieden lange Runden, je 1 km Unterschied', l => { let n = 0, p = -9; for (const k of l.filter(act).map(e => e.k).sort((a, b) => a - b)) if (k - p >= .995) { n++; p = k; } return [n, 3]; }],
  ['y5', '⌛', () => 'Sei 2 Stunden in Bewegung', l => [summe(l, minuten), 120]]
]];
export const LOHN = { T: [4, 6, 10], W: [15, 22, 32], G: 25 };
/* Missionen, bei denen Kilometer gesammelt werden: Rad zählt zu 30 % */
const KM = new Set(['a1', 'b1', 'c1', 'w2', 'x2', 'y2']), radKm = z => Math.ceil(z / .3 * 10 - 1e-6) / 10;
const plan = (P, key, b, tausch, l, ruhe) => P.map((pool, i) => {
  const n = Math.floor(los(`${key}|${i}`) * pool.length), [id, ic, t, f] = pool[(n + (tausch[i] || 0)) % pool.length], [v, z] = f(l, b), frei = ruhe && i === 0;
  return { nr: i, id, i: ic, t: t(b), h: KM.has(id) ? `zu Fuß, oder ${fmt(radKm(z))} km mit dem Rad` : '', km: KM.has(id), v: frei ? z : Math.min(v, z), z, ok: frei || v >= z - 1e-6 };
});
/* An einem eingetragenen Rasttag gilt die leichte Mission als geschafft */
export const tagesPlan = (uid, d, b, tausch, E) => plan(TAG, `${uid}|T${d}`, b, tausch, E.filter(act), E.some(e => !act(e)));
export const wochenPlan = (uid, w, b, tausch, E) => plan(WOCHE, `${uid}|W${w}`, b, tausch, E, false);

/* ---------- Ereignisse: für alle am selben Tag gleich ---------- */
const FEST = { '01-01': ['🎆', 'Neujahr'], '02-14': ['💘', 'Valentinstag'], '05-01': ['🌷', 'Maifeiertag'], '10-31': ['🎃', 'Halloween'], '12-06': ['🎅', 'Nikolaus'], '12-24': ['🎄', 'Heiligabend'], '12-25': ['🎁', 'Weihnachten'], '12-26': ['🎁', 'Weihnachten'], '12-31': ['🥂', 'Silvester'] };
const ZUFALL = [
  { id: 'doppel', i: '✨', t: 'Doppeltag', x: 'Alle Missionen und Funde bringen doppelte Taler.', f: 2 },
  { id: 'stunde', i: '⏰', t: 'Glücksstunde', x: h => `Wer zwischen ${h} und ${h + 2} Uhr startet, bekommt heute dreifache Taler.`, f: 3, wenn: (E, h) => E.some(e => e.t && +e.t.slice(0, 2) >= h && +e.t.slice(0, 2) < h + 2) },
  { id: 'kiste', i: '🎁', t: 'Kistenregen', x: 'Deine Tageskiste wird zweimal gezogen, der bessere Fund zählt.' },
  { id: 'tausch', i: '🔄', t: 'Tauschtag', x: 'Heute darfst du fünf Missionen tauschen und deine Lauf-Mission sechsmal neu ziehen.' },
  { id: 'schatz', i: '🗺️', t: 'Schatzsuche', x: 'Wer heute aktiv ist, findet unterwegs garantiert etwas.' },
  { id: 'spazier', i: '🥾', t: 'Tag des Spaziergangs', x: 'Mit einem Spaziergang bekommst du heute doppelte Taler.', f: 2, wenn: E => E.some(e => e.a === 'walk') },
  { id: 'rad', i: '🚴', t: 'Radlertag', x: 'Mit einer Radtour bekommst du heute doppelte Taler.', f: 2, wenn: E => E.some(e => e.a === 'bike') },
  { id: 'legende', i: '🌠', t: 'Sternschnuppennacht', x: 'Lauf-Missionen sind heute dreimal so oft legendär oder mythisch.' }
];
/* jede Woche ein Zufallstag, in jeder zweiten ungefähr noch einer */
function zufallsTag(d) { const w = weekOf(d), i = wday(d), a = Math.floor(los('E1' + w) * 7), b = (a + 2 + Math.floor(los('E2' + w) * 4)) % 7; return i === a ? aus(ZUFALL, 'E3' + w) : i === b && los('E4' + w) < .5 ? aus(ZUFALL, 'E5' + w) : null; }
const jahrtag = (b, d) => !!b && (b === d.slice(5) || (b === '02-29' && d.slice(5) === '02-28' && !validDate(d.slice(0, 4) + '-02-29')));
/* o = { bday, fr: [[Name, Geburtstag, Kennung]], races: [{ d, n }], klee: morgen doppelt aus einer Kiste } */
export function ereignisse(d, o) {
  const r = [], y = +d.slice(0, 4), os = easter(y), fest = FEST[d.slice(5)] || (d === os || d === addDays(os, 1) ? ['🐣', 'Ostern'] : null), z = zufallsTag(d);
  const race = (o.races || []).find(x => x.d === d); if (race) r.push({ id: 'race', i: '🏁', t: race.n, x: 'Wettkampftag: dreifache Taler für Missionen und Funde.', f: 3, fest: 1 });
  if (jahrtag(o.bday, d)) r.push({ id: 'ich', i: '🎂', t: 'Du hast Geburtstag!', x: 'Doppelte Taler und ein Geschenk aus der Sammlung.', f: 2, fest: 1 });
  for (const [n, b, u] of o.fr || []) if (jahrtag(b, d)) r.push({ id: 'fr', u, i: '🎈', t: `${n} hat Geburtstag`, x: 'Zur Feier des Tages gibt es doppelte Taler.', f: 2, fest: 1 });
  if (fest) r.push({ id: 'fest', i: fest[0], t: fest[1], x: 'Feiertag: doppelte Taler für Missionen und Funde.', f: 2, fest: 1 });
  if (o.klee) r.push({ id: 'klee', i: '🍀', t: 'Glücksklee', x: 'Aus deiner Kiste von gestern: heute doppelte Taler.', f: 2, fest: 1 });
  if (z) { const h = 7 + Math.floor(los('E6' + d) * 12); r.push({ ...z, x: typeof z.x === 'function' ? z.x(h) : z.x, wenn: z.wenn && (E => z.wenn(E, h)) }); }
  return r;
}
export const hat = (l, id) => l.some(e => e.id === id);
/* es zählt der höchste Faktor, sie werden nicht miteinander malgenommen */
export const faktor = (l, E) => Math.max(1, ...l.filter(e => e.f && (!e.wenn || e.wenn(E.filter(act)))).map(e => e.f));

/* ---------- Funde unterwegs: höchstens einer am Tag ---------- */
const FUND = [['🪙', 'eine Münze', 2, 46], ['👛', 'einen kleinen Beutel', 5, 30], ['💎', 'einen funkelnden Stein', 10, 16], ['🧰', 'eine Schatztruhe', 25, 7], ['🌟', 'einen Sternsplitter', 60, 1]];
export function fund(uid, d, sicher) { if (!sicher && los(`${uid}|F${d}`) >= .25) return null; const [i, t, p] = FUND[gewichtet(FUND.map(x => x[3]), los(`${uid}|G${d}`))]; return { i, t, p }; }

/* ---------- Wochengegner: alle Kilometer aus deinem Freundeskreis zählen als Treffer ---------- */
const GEGNER = [['🐷', 'Innerer Schweinehund'], ['🐙', 'Ausreden-Krake'], ['🦖', 'Sofasaurus'], ['👻', 'Nebelgeist'], ['🐈‍⬛', 'Muskelkater'], ['🧌', 'Fernseh-Troll'], ['🌪️', 'Gegenwind'], ['🍪', 'Keks-Golem'], ['🐉', 'Müdigkeitsdrache'], ['🧊', 'Frostriese'], ['🦥', 'Morgen-vielleicht-Faultier'], ['🕸️', 'Netz der Gemütlichkeit']];
export function gegner(w, listen) {                                          // listen: Einträge je Person, ich zuerst
  const n = Math.round(diffDays('2024-01-01', w) / 7), [i, t] = GEGNER[n % GEGNER.length], ende = addDays(w, 6);
  const P = listen.map((l, j) => { const vor = l.filter(e => e.d < w && e.d >= addDays(w, -28)), km = summe(l.filter(e => e.d >= w && e.d <= ende), kreis); return { j, km, hp: vor.some(act) || km || !j ? klemm(summe(vor, kreis) / 4 || 6, 5, 40) : 0 }; });
  const hp = Math.round(summe(P, p => p.hp)), v = summe(P, p => p.km); return { i, t, hp, v: Math.min(v, hp), ok: v >= hp - 1e-6, ich: P[0].km > 0, P: P.filter(p => p.km > 0) };
}

/* ---------- Lauf-Mission: Kennung.Zahl.Seltenheit ---------- */
export const SEL_TALER = [0, 3, 8, 20, 60], STUFE_TALER = [4, 6, 8, 11, 15];
const DREH = [[64, 26.6, 7, 2, .4], [50, 32, 13.2, 4, .8], [30, 36, 24, 8, 2], [6, 28, 38, 22, 6], [0, 12, 28, 40, 20]], SCHWER = [30, 30, 24, 11, 5];
const k2 = z => fmt2(z / 100) + ' km';
/* [Kennung, Schwierigkeit, Symbol, Titel, Aufgabe(z), Ziel(b, r), Prüfung(e, z) oder null = Ehrensache, Hinweis] ; b = { k: übliche Strecke, p: Sekunden pro km } */
const LAUF = [
  ['weit', 0, '📏', 'Einfach los', z => `Schaff mindestens ${k2(z)}.`, b => halb(b.k * .9) * 100, (e, z) => cent(e) >= z],
  ['zeit', 0, '⏳', 'Auf Zeit', z => `Sei mindestens ${z} Minuten unterwegs.`, b => Math.max(10, Math.round(b.k * b.p / 300) * 5), (e, z) => e.s >= z * 60, 'd'],
  ['abb', 0, '↪️', 'Links, rechts, links', () => 'Bieg an jeder Kreuzung abwechselnd links und rechts ab, solange es sicher ist.'],
  ['gruss', 0, '👋', 'Gute Laune', () => 'Grüß unterwegs drei Leute.'],
  ['farb', 0, '🌈', 'Farbenjagd', () => 'Finde etwas Rotes, etwas Gelbes und etwas Blaues.'],
  ['musik', 0, '🎧', 'Neuer Sound', () => 'Hör etwas, das du noch nie beim Sport gehört hast. Oder lass die Musik ganz weg.'],
  ['neu', 1, '🧭', 'Neuland', () => 'Nimm mindestens eine Straße oder einen Weg, den du noch nie genommen hast.'],
  ['foto', 1, '📸', 'Motivjäger', () => 'Mach unterwegs ein Foto, das deine Runde am besten zeigt.'],
  ['hund', 1, '🐕', 'Hundezähler', () => 'Begegne mindestens drei Hunden.'],
  ['ende', 1, '🏁', 'Endspurt', () => 'Werde auf den letzten 500 Metern noch einmal schneller.'],
  ['nah', 1, '🎯', 'Zielstrebig', z => `Triff ${k2(z)} auf 150 Meter genau.`, b => halb(b.k) * 100, (e, z) => Math.abs(cent(e) - z) <= 15],
  ['ziff', 1, '🔢', 'Endziffer', z => `Die letzte Stelle deiner Strecke soll eine ${z} sein, etwa 3,4${z} km.`, (b, r) => 1 + Math.floor(r * 9), (e, z) => cent(e) % 10 === z],
  ['dau', 1, '⏱️', 'Stoppuhr', z => `Sei ${z} Minuten unterwegs, höchstens eine Minute daneben.`, b => Math.max(10, Math.round(b.k * b.p / 300) * 5), (e, z) => !!e.s && Math.abs(e.s - z * 60) <= 60, 'd'],
  ['form', 2, '✏️', 'Kartenkünstler', () => 'Lauf eine Form oder einen Buchstaben, der auf der Karte zu erkennen ist.'],
  ['berg', 2, '⛰️', 'Zweimal hoch', () => 'Nimm denselben Hügel oder dieselbe Treppe zweimal.'],
  ['tief', 2, '🎯', 'Scharf gezielt', z => `Triff ${k2(z)} auf 50 Meter genau.`, (b, r) => Math.max(100, Math.round((b.k * (.8 + r * .4)) * 10) * 10), (e, z) => Math.abs(cent(e) - z) <= 5],
  ['quer', 2, '➕', 'Quersumme', z => `Die Ziffern deiner Strecke sollen zusammen ${z} ergeben. Bei 5,23 km sind es 10.`, (b, r) => 8 + Math.floor(r * 7), (e, z) => [...String(cent(e))].reduce((a, x) => a + +x, 0) === z],
  ['tempo', 2, '🎚️', 'Tempomat', z => `Halte im Schnitt ${dur(z)} pro Kilometer, höchstens 8 Sekunden daneben.`, b => Math.round(b.p / 5) * 5, (e, z) => !!e.s && Math.abs(e.s / e.k - z) <= 8, 'd'],
  ['prim', 2, '🔍', 'Primzahlminuten', () => 'Sei 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53 oder 59 Minuten unterwegs. Sekunden zählen nicht.', null, e => [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59].includes(Math.floor((e.s || 0) / 60)), 'd'],
  ['pali', 3, '🦋', 'Palindrom', () => 'Schaff eine Strecke, die sich rückwärts gleich liest, etwa 4,24 oder 12,21 km.', null, e => { const s = String(cent(e)); return s.length > 2 && s === [...s].reverse().join(''); }],
  ['uhr', 3, '⌚', 'Auf die Sekunde', z => `Sei ${z}:00 Minuten unterwegs, höchstens 15 Sekunden daneben.`, b => Math.max(10, Math.round(b.k * b.p / 300) * 5), (e, z) => !!e.s && Math.abs(e.s - z * 60) <= 15, 'd'],
  ['plus', 3, '🚀', 'Etwas mehr', z => `Schaff ${k2(z)}, das ist ein Stück mehr als sonst.`, b => halb(b.k * 1.2) * 100, (e, z) => cent(e) >= z],
  ['zwei', 3, '👥', 'Zu zweit', () => 'Mach die Runde mit jemandem zusammen, auch telefonieren zählt.'],
  ['schn', 3, '🎱', 'Schnapszahl', () => 'Schaff eine Strecke wie 3,33 oder 5,55 km.', null, e => cent(e) < 1000 && cent(e) % 111 === 0],
  ['punkt', 4, '💎', 'Auf den Punkt', z => `Triff genau ${k2(z)}, auf 10 Meter.`, (b, r) => Math.max(100, Math.round((b.k * (.8 + r * .4)) * 10) * 10), (e, z) => Math.abs(cent(e) - z) <= 1],
  ['doppl', 4, '🪞', 'Spiegelbild', () => 'Die Nachkommastellen deiner Strecke sind gleich der Startminute: um 17:35 Uhr also zum Beispiel 4,35 km.', null, e => !!e.t && cent(e) % 100 === +e.t.slice(3), 't'],
  ['gleich', 4, '🧘', 'Pi mal Schuh', () => 'Schaff genau 3,14 km, auf 10 Meter.', null, e => Math.abs(cent(e) - 314) <= 1]
];
/* Diese Lauf-Missionen brauchen Beweisfotos */
const FOTOS = { farb: ['Etwas Rotes', 'Etwas Gelbes', 'Etwas Blaues'], foto: ['Dein Motiv'], neu: ['Der neue Weg'], berg: ['Der Blick von oben'], form: ['Bild von der Karte'] };
const LBY = Object.assign(Object.create(null), Object.fromEntries(LAUF.map(x => [x[0], x])));
export const WEITE = { kurz: ['Kurz', .65], normal: ['Normal', 1], lang: ['Lang', 1.35] }, LSPORT = { run: 'Laufen', walk: 'Gehen', bike: 'Rad' };
export function basisLauf(alle, sport, weite, d) {
  const l = alle.filter(e => e.a === sport && e.d < d && e.d >= addDays(d, -60)), p = mitte(l.filter(e => e.s).map(e => e.s / e.k));
  return { k: klemm((mitte(l.map(e => e.k)) || { run: 4, walk: 3, bike: 12 }[sport]) * WEITE[weite][1], 1, { run: 16, walk: 14, bike: 60 }[sport]), p: p || { run: 400, walk: 720, bike: 200 }[sport] };
}
export function ziehLauf(b, sport, rnd, glanz, dreh = w => w) {
  const x = LAUF.filter(q => sport !== 'bike' || !['gleich', 'schn', 'foto', 'pali'].includes(q[0])), s = gewichtet(SCHWER, rnd()), l = x.filter(q => q[1] === s), q = l[Math.floor(rnd() * l.length)];
  return `${q[0]}.${q[5] ? Math.round(q[5](b, rnd())) : 0}.${gewichtet(dreh(DREH[s].map((w, i) => (glanz && i > 2 ? w * 3 : w))), rnd())}`;
}
const LCODE = /^([a-z]{2,6})\.(\d{1,5})\.([0-4])$/;
export function lauf(code) {
  const m = LCODE.exec(String(code || '')), q = m && LBY[m[1]]; if (!q) return null; const z = +m[2], r = +m[3];
  return { code, i: q[2], t: q[3], x: q[4](z), s: q[1], r, id: q[0], fotos: FOTOS[q[0]] || [], ehre: !q[6], ok: e => !!q[6] && q[6](e, z), h: q[7] === 'd' ? 'Zählt nur mit eingetragener Dauer.' : q[7] === 't' ? 'Zählt nur mit eingetragener Startzeit.' : FOTOS[q[0]] ? (FOTOS[q[0]].length > 1 ? `Dafür brauchst du ${FOTOS[q[0]].length} Beweisfotos.` : 'Dafür brauchst du ein Beweisfoto.') : !q[6] ? 'Ehrensache: Du bestätigst selbst, dass es geklappt hat.' : '', p: STUFE_TALER[q[1]] + SEL_TALER[r] };
}
/* Einträge, mit denen die angenommene Mission erfüllt werden kann: danach angelegt, heute oder am Folgetag.
   Bei Ehrensachen (Hunde zählen, Leute grüßen) zählt jede Aktivität dieser Tage, egal welche Sportart und wann eingetragen */
export const laufPasst = (L, alle) => ((lauf((L.h || [])[L.i]) || {}).ehre ? alle.filter(e => act(e) && e.d >= L.d && e.d <= addDays(L.d, 1)) : alle.filter(e => e.a === L.s && e.d >= L.d && e.d <= addDays(L.d, 1) && parseInt(e.id.slice(1, 9), 36) >= L.ts && !(e.d === L.d && e.t && e.t < L.u)));

/* ---------- Kisten ---------- */
const KISTE = { T: { w: [58, 27, 11, 3.4, .6], p: [4, 8, 16, 40, 120] }, W: { w: [40, 34, 18, 6.5, 1.5], p: [15, 25, 45, 90, 220] } };
export const chance = (art, r) => KISTE[art].w[r];
/* art T = Tag, W = Woche; offen: noch nicht gesammelte Stücke. Ergebnis: Taler, Glücksklee oder Sammelstück */
export function ziehKiste(art, rnd, offen, zweimal, dreh = w => w) {
  const K = KISTE[art], eins = () => gewichtet(dreh(K.w), rnd()), r = zweimal ? Math.max(eins(), eins()) : eins(), q = rnd();
  if (offen.length && r > 0 && q < (art === 'W' ? .35 : .12)) { const l = offen.filter(x => x.r <= r).sort((a, b) => b.r - a.r), g = l.filter(x => x.r === (l[0] || {}).r); if (g.length) return { r, st: g[Math.floor(rnd() * g.length)].id, p: 0 }; }
  if (r === 2 && q > .7) return { r, klee: 1, p: K.p[1] };
  return { r, p: K.p[r] };
}

/* ---------- Sammlung: gibt es nur aus Kisten, nie doppelt ---------- */
const WERT = 60;                                                             // so viel kosteten Stücke bis Version 1.25
export const SAMMLUNG = [
  ...[['k_rose', 'Rosenquarz', 0], ['k_minze', 'Minze', 0], ['k_kakao', 'Kakao', 0], ['k_ozean', 'Ozean', 0], ['k_film', 'Stummfilm', 1], ['k_pflaume', 'Pflaume', 1], ['k_frost', 'Frostfell', 1], ['k_glut', 'Glutfell', 2], ['k_gift', 'Giftgrün', 2], ['k_schatten', 'Schattenwesen', 3], ['k_geist', 'Geisterstunde', 3], ['k_gold', 'Pures Gold', 3], ['k_bogen', 'Regenbogen', 4], ['k_galaxie', 'Sternennebel', 4]].map(([id, t, r]) => ({ id, t, r, k: 'skin' })),
  ...[['f_blatt', 'Blätterwirbel', 0, '🍃'], ['f_note', 'Ohrwurm', 0, '🎵'], ['f_herz', 'Herzchen', 1, '💗'], ['f_blase', 'Seifenblasen', 1, '🫧'], ['f_flocke', 'Schneegestöber', 2, '❄️'], ['f_blitz', 'Unter Strom', 2, '⚡'], ['f_stern', 'Sternenregen', 3, '⭐'], ['f_krone', 'Königlich', 4, '👑']].map(([id, t, r, i]) => ({ id, t, r, i, k: 'fx' })),
  ...[['t_pilz', 'Glückspilz', 0], ['t_schatz', 'Schatzsucher', 1], ['t_profi', 'Missionsprofi', 1], ['t_kiste', 'Kistenkönig', 2], ['t_held', 'Wochenheld', 3], ['t_mythos', 'Lebender Mythos', 4],
    ['t_pfuetze', 'Pfützenhüpfer', 0], ['t_schnur', 'Schnürsenkelprofi', 0], ['t_snack', 'Snackbeauftragt', 0], ['t_bank', 'Parkbankkenner', 0], ['t_troedel', 'Trödelmeister', 0], ['t_kaffee', 'Kaffeeläufer', 0], ['t_umweg', 'Umwegfreund', 0], ['t_asphalt', 'Asphaltflüsterer', 1], ['t_wolke', 'Wolkenjäger', 1], ['t_kurve', 'Kurvenkünstler', 1], ['t_mond', 'Mondspaziergänger', 1], ['t_treppe', 'Treppenheld', 1], ['t_wind', 'Windbezwinger', 1], ['t_ampel', 'Ampelsprinter', 1], ['t_gipfel', 'Gipfelstürmer', 2], ['t_sohle', 'Sohlenschreck', 2], ['t_nebel', 'Nebelwanderer', 2], ['t_blitz', 'Blitzschuh', 2], ['t_takt', 'Taktgeber', 2], ['t_donner', 'Donnerwade', 3], ['t_zeit', 'Zeitreisender', 3], ['t_koenig', 'Königsetappe', 3], ['t_welt', 'Weltenläufer', 4], ['t_schwer', 'Schwerelos', 4]].map(([id, t, r]) => ({ id, t, r, k: 'titel' }))
].map(x => ({ ...x, p: WERT, samm: true }));
const SAMMELN = [50, 28, 14, 6, 2];
export function ziehSammlung(offen, rnd) { if (!offen.length) return null; const r = gewichtet(SAMMELN.map((x, i) => (offen.some(q => q.r === i) ? x : 0)), rnd()), l = offen.filter(q => q.r === r); return l[Math.floor(rnd() * l.length)]; }

/* ---------- Gespeicherter Stand: säubern und zusammenzählen ---------- */
const zahl = (v, hi) => { const x = Math.round(Number(v) * 10) / 10; return x > 0 && x <= hi ? x : 0; };
const HOECHST = { b: 60, p0: 60, p1: 60, p2: 60, k: 800, f: 200, l: 250, g: 60, v: 1, a: 1, y: 1, x0: 99, x1: 99, x2: 99 }, GELD = ['p0', 'p1', 'p2', 'k', 'f', 'l', 'g'];
export function saeubern(m, gartenStand = () => ({ a: 0, e: 0 })) {
  m = m && typeof m === 'object' ? m : {}; const o = { T: {}, W: {}, G: {}, K: {}, L: null, s: {}, taler: 0, aus: 0, ein: 0, H: gartenStand(m.H), R: sauberLauf(m.R), PL: sauberPlan(m.PL), E: m.E && validDate(String(m.E.d)) ? { v: zahl(m.E.v, 999), d: m.E.d } : { v: 0, d: '' } };
  o.aus += o.H.a; o.ein += o.H.e;
  for (const [k, d] of Object.entries(m)) {
    const t = /^([TW])(\d{4}-\d\d-\d\d)$/.exec(k); if (!t || !validDate(t[2]) || (t[1] === 'W' && wday(t[2])) || !d || typeof d !== 'object') continue; const r = o[t[1]][t[2]] = {};
    for (const [q, hi] of Object.entries(HOECHST)) if (d[q] !== undefined) r[q] = zahl(d[q], hi); for (const q of GELD) o.taler += r[q] || 0;
  }
  for (const [id, d] of Object.entries(m.G || {})) if (/^[a-z]{1,2}_[a-z]+$/.test(id) && validDate(String(d))) o.G[id] = d;      // ob es das Stück gibt, prüft lohn.js
  for (const [k, d] of Object.entries(m)) if (/^K\d{4}-\d\d-\d\d$/.test(k) && validDate(k.slice(1)) && d && typeof d === 'object') { const r = o.K[k.slice(1)] = { a: zahl(d.a, 1e5), g: zahl(d.g, 1e5), n: zahl(d.n, 999) }; o.aus += r.a; o.ein += r.g; }
  const L = m.L; if (L && validDate(String(L.d)) && LSPORT[L.s] && WEITE[L.w] && Array.isArray(L.h)) { const h = L.h.slice(0, 8).filter(lauf); if (h.length) o.L = { d: L.d, s: L.s, w: L.w, h, i: klemm(Math.round(Number(L.i)) || 0, 0, h.length - 1), z: L.z ? 1 : 0, ok: L.ok ? 1 : 0, ende: L.ende ? 1 : 0, n: klemm(Math.round(Number(L.n)) || 1, 1, 9), u: /^\d\d:\d\d$/.test(L.u) ? L.u : '00:00', ts: Number(L.ts) || 0 }; }
  for (const [p, v] of Object.entries(m.s || {})) if (/^b_[a-z]+$/.test(p)) { const [a, b] = String(v).split('|'); o.s[p] = [SAMMLUNG.some(x => x.id === a && x.k === 'skin') ? a : '', SAMMLUNG.some(x => x.id === b && x.k === 'fx') ? b : '']; }
  return o;
}
