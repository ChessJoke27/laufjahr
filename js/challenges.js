/* 200 Challenges: 170 sichtbare und 30 versteckte. auto = wird aus den Einträgen erkannt, sonst selbst abhaken. */
import { MOVE, sum, addDays, diffDays, wday, weekOf, easter, moon, streaks } from './core.js';
import { HIDDEN } from './geheim.js';

export const CATS = { dist: ['📏', 'Strecke'], total: ['🗺️', 'Jahreskilometer'], reg: ['🔥', 'Dranbleiben'], time: ['⏱️', 'Zeit und Tempo'], day: ['📅', 'Besondere Tage'], wet: ['🌦️', 'Wetter und Licht'], ort: ['📍', 'Orte'], nat: ['🌿', 'Natur'], soc: ['🧑‍🤝‍🧑', 'Gemeinsam'], fun: ['🎈', 'Spaß'], hid: ['🔒', 'Versteckt'] };
const L = [];
const add = (id, c, i, t, x, f) => L.push({ id, c, i, t, x, f, auto: !!f, hidden: c === 'hid' });

/* Bausteine liefern {v: Stand, z: Ziel, d: Datum geschafft|null} */
const hit = (l, p) => { const e = l.find(p); return { v: e ? 1 : 0, z: 1, d: e ? e.d : null }; };
const reach = (l, f, z) => { let v = 0, d = null; for (const e of l) { v += f(e); if (!d && v >= z - 1e-6) d = e.d; } return { v, z, d }; };
const maxOf = (l, f, z) => { let v = 0, d = null; for (const e of l) { const x = f(e); if (x > v) v = x; if (!d && x >= z) d = e.d; } return { v, z, d }; };
const groups = (l, key) => { const m = new Map(); for (const e of l) { const k = key(e); m.has(k) ? m.get(k).push(e) : m.set(k, [e]); } return [...m.values()]; };
const best = (l, key, f, z) => { let b = { v: 0, z, d: null }; for (const g of groups(l, key)) { const r = f(g, z); if (r.d && (!b.d || r.d < b.d)) b = { ...r, v: Math.max(r.v, b.v) }; else if (r.v > b.v) b.v = r.v; } return b; };
const uniq = (l, key, z) => { const s = new Set(); let d = null; for (const e of l) { s.add(key(e)); if (!d && s.size >= z) d = e.d; } return { v: s.size, z, d }; };
const days = (l, z) => uniq(l, e => e.d, z);
const month = e => e.d.slice(0, 7), week = e => weekOf(e.d);
const kmf = e => e.k, one = () => 1;
const n = v => String(v).replace('.', ',');

/* Strecke am Stück (21) */
for (const [k, i, t] of [[1, '🐣', 'Der erste Kilometer'], [3, '👟', 'Warmgelaufen'], [5, '🖐️', 'Die ersten fünf'], [8, '🎱', 'Achter'], [10, '🔟', 'Zweistellig'], [12, '🕐', 'Das Dutzend'], [15, '💪', 'Fünfzehn'], [18, '🚂', 'Läuft und läuft'], [21.1, '🥈', 'Halbmarathon'], [30, '🐎', 'Dreißig'], [42.2, '🏅', 'Marathon']])
  add('dr' + Math.floor(k), 'dist', i, t, `${n(k)} km am Stück laufen`, X => maxOf(X.run, kmf, k));
for (const [k, i, t] of [[5, '🚶', 'Spaziergang'], [10, '🥾', 'Wanderung'], [15, '🧭', 'Tagestour'], [20, '⛰️', 'Weitwanderung'], [30, '🏔️', 'Megamarsch']]) add('dw' + k, 'dist', i, t, `${k} km am Stück gehen`, X => maxOf(X.walk, kmf, k));
for (const [k, i, t] of [[10, '🚲', 'Kleine Runde'], [25, '🚴', 'Radausflug'], [50, '🧺', 'Halber Hunderter'], [75, '🛣️', 'Langstrecke'], [100, '🚀', 'Hundert auf dem Rad']]) add('db' + k, 'dist', i, t, `${k} km am Stück radeln`, X => maxOf(X.bike, kmf, k));

/* Jahreskilometer und Anzahl (33) */
for (const [k, i, t] of [[10, '🌱', 'Aller Anfang'], [25, '🌿', 'Es wächst'], [50, '🌳', 'Fest verwurzelt'], [100, '💯', 'Hundert'], [150, '🎒', 'Unterwegs'], [200, '🚉', 'Zweihundert'], [300, '🌉', 'Dreihundert'], [400, '🗻', 'Vierhundert'], [500, '🎖️', 'Halber Tausender'], [650, '🛤️', 'Fernstrecke'], [800, '🦬', 'Ausdauertier'], [1000, '👑', 'Tausend'], [1500, '🌍', 'Weltenläufer'], [2000, '🌠', 'Legende']])
  add('tr' + k, 'total', i, t, `${k.toLocaleString('de-DE')} km im Jahr laufen`, X => reach(X.run, kmf, k));
for (const [k, i, t] of [[5, '🥉', 'Fünf Läufe'], [10, '🥈', 'Zehn Läufe'], [25, '🥇', '25 Läufe'], [50, '🏵️', '50 Läufe'], [75, '🎗️', '75 Läufe'], [100, '🏆', '100 Läufe'], [150, '⚡', '150 Läufe'], [200, '🌋', '200 Läufe']]) add('nr' + k, 'total', i, t, `${k} Läufe im Jahr eintragen`, X => reach(X.run, one, k));
for (const [k, i, t] of [[25, '🍂', 'Losgegangen'], [50, '🌾', 'Weit gegangen'], [100, '🗿', 'Hundert zu Fuß'], [250, '🐫', 'Karawane'], [500, '🧙', 'Der Wanderer']]) add('tw' + k, 'total', i, t, `${k} km im Jahr gehen`, X => reach(X.walk, kmf, k));
for (const [k, i, t] of [[50, '🔔', 'Klingel klar'], [100, '🔧', 'Eingefahren'], [250, '💨', 'Rückenwind'], [500, '🗺️', 'Quer durchs Land'], [1000, '🦾', 'Tausend Radkilometer'], [2000, '🛰️', 'Umlaufbahn']]) add('tb' + k, 'total', i, t, `${k.toLocaleString('de-DE')} km im Jahr radeln`, X => reach(X.bike, kmf, k));

/* Dranbleiben (25) */
for (const [k, i, t] of [[3, '✨', 'Drei Tage am Stück'], [5, '🔥', 'Fünf Tage am Stück'], [7, '🌞', 'Ganze Woche'], [10, '🧨', 'Zehn Tage'], [14, '🌟', 'Zwei Wochen'], [21, '☄️', 'Gewohnheit']]) add('sk' + k, 'reg', i, t, `${k} Tage hintereinander aktiv sein (Rasttag beendet die Serie)`, X => maxOf(X.act, e => X.st.at[e.d], k));
add('rast10', 'reg', '🛋️', 'Clever pausiert', '10 Rasttage eintragen', X => days(X.rest, 10));
for (const [k, i, t] of [[8, '📆', 'Acht im Monat'], [12, '🗓️', 'Zwölf im Monat'], [15, '📌', 'Jeden zweiten Tag'], [20, '🧲', 'Zwanzig im Monat']]) add('ma' + k, 'reg', i, t, `${k} aktive Tage in einem Monat`, X => best(X.act, month, days, k));
for (const [k, i, t] of [[25, '🥕', 'Monatsziel 25'], [50, '🍎', 'Monatsziel 50'], [75, '🍇', 'Monatsziel 75'], [100, '🍍', 'Monatsziel 100']]) add('mk' + k, 'reg', i, t, `${k} km in einem Monat laufen`, X => best(X.run, month, (g, z) => reach(g, kmf, z), k));
add('wr3', 'reg', '3️⃣', 'Dreierwoche', '3 Läufe in einer Woche', X => best(X.run, week, (g, z) => reach(g, one, z), 3));
add('wa5', 'reg', '5️⃣', 'Fünf-Tage-Woche', '5 aktive Tage in einer Woche', X => best(X.act, week, days, 5));
add('wk20', 'reg', '🍀', 'Starke Woche', '20 km in einer Woche laufen', X => best(X.run, week, (g, z) => reach(g, kmf, z), 20));
add('wk30', 'reg', '🌶️', 'Scharfe Woche', '30 km in einer Woche laufen', X => best(X.run, week, (g, z) => reach(g, kmf, z), 30));
add('all12', 'reg', '🎡', 'Das ganze Jahr', 'In jedem der 12 Monate aktiv sein', X => uniq(X.act, month, 12));
add('w12', 'reg', '⛓️', 'Zwölf Wochen', '12 Wochen in Folge mindestens einmal aktiv sein', X => { let c = 0, p = null, v = 0, d = null; for (const e of X.act) { const w = week(e); if (w === p) continue; c = p && addDays(p, 7) === w ? c + 1 : 1; p = w; v = Math.max(v, c); if (!d && c >= 12) d = e.d; } return { v, z: 12, d }; });
add('wd7', 'reg', '🌈', 'Alle Wochentage', 'An jedem Wochentag mindestens einmal laufen', X => uniq(X.run, e => wday(e.d), 7));
add('se4', 'reg', '🍁', 'Vier Jahreszeiten', 'In allen vier Jahreszeiten laufen', X => uniq(X.run, e => Math.floor(+e.d.slice(5, 7) % 12 / 3), 4));
add('so10', 'reg', '🥐', 'Sonntagsrunde', 'An 10 Sonntagen aktiv sein', X => days(X.act.filter(e => wday(e.d) === 6), 10));
add('mo10', 'reg', '🙌', 'Montagsheld', 'An 10 Montagen aktiv sein', X => days(X.act.filter(e => wday(e.d) === 0), 10));

/* Zeit und Tempo (30) */
for (const [k, i, t] of [[30, '🕧', 'Halbe Stunde'], [60, '🕐', 'Ganze Stunde'], [90, '🎬', 'Spielfilmlänge'], [120, '🕑', 'Zwei Stunden'], [180, '🕒', 'Drei Stunden']]) add('du' + k, 'time', i, t, `${k} Minuten am Stück unterwegs sein`, X => maxOf(X.act, e => (e.s || 0) / 60, k));
for (const [k, i, t] of [[10, '⌛', 'Zehn Stunden'], [25, '🌗', 'Ein Tag und mehr'], [50, '🧘', 'Fünfzig Stunden'], [100, '🏛️', 'Hundert Stunden']]) add('hr' + k, 'time', i, t, `Insgesamt ${k} Stunden aktiv sein`, X => reach(X.act, e => (e.s || 0) / 3600, k));
for (const [k, i, t] of [[480, '🐢', 'In Schwung'], [420, '🐇', 'Flott'], [390, '🦊', 'Zügig'], [360, '🦌', 'Sechser-Pace'], [330, '🐎', 'Rasant'], [300, '🐆', 'Blitzschnell']]) add('pa' + k, 'time', i, t, `Mindestens 3 km mit einer Pace unter ${k / 60 | 0}:${String(k % 60).padStart(2, '0')} min/km laufen`, X => hit(X.run, e => e.k >= 3 && e.s && e.s / e.k < k));
const under = (lo, hi, k, sec) => X => hit(X.run, e => e.k >= lo && e.k <= hi && e.s && e.s / e.k * k < sec);
for (const [k, i] of [[35, '🥉'], [30, '🥈'], [25, '🥇']]) add('f' + k, 'time', i, `5 km unter ${k}`, `5 km in weniger als ${k} Minuten laufen`, under(5, 6, 5, k * 60));
for (const [k, i] of [[70, '🥉'], [60, '🥈'], [50, '🥇']]) add('z' + k, 'time', i, `10 km unter ${k}`, `10 km in weniger als ${k} Minuten laufen`, under(10, 11.5, 10, k * 60));
add('t6', 'time', '🌄', 'Vor sechs', 'Zwischen 4 und 6 Uhr starten', X => hit(X.act, e => e.t >= '04:00' && e.t < '06:00'));
add('t7', 'time', '🐓', 'Frühaufsteher', '5-mal vor 7 Uhr starten', X => reach(X.act.filter(e => e.t >= '04:00' && e.t < '07:00'), one, 5));
add('t12', 'time', '🥪', 'Mittagspause', 'Zwischen 12 und 13 Uhr starten', X => hit(X.act, e => e.t >= '12:00' && e.t < '13:00'));
add('t21', 'time', '🦉', 'Nachteule', '3-mal nach 21 Uhr starten', X => reach(X.act.filter(e => e.t >= '21:00'), one, 3));
add('t18', 'time', '🌇', 'Feierabend', '10-mal zwischen 17 und 20 Uhr starten', X => reach(X.act.filter(e => e.t >= '17:00' && e.t < '20:00'), one, 10));
add('al3', 'time', '🎽', 'Vielseitig', 'Laufen, Gehen und Radfahren je einmal eintragen', X => uniq(X.act, e => e.a, 3));
add('al3w', 'time', '🎨', 'Bunte Woche', 'Alle drei Sportarten in einer Woche', X => best(X.act, week, (g, z) => uniq(g, e => e.a, z), 3));
add('duo', 'time', '🔀', 'Duathlon', 'An einem Tag laufen und Rad fahren', X => best(X.act.filter(e => e.a !== 'walk'), e => e.d, (g, z) => uniq(g, e => e.a, z), 2));
add('two', 'time', '✌️', 'Doppelt hält besser', 'Zwei Aktivitäten an einem Tag', X => best(X.act, e => e.d, (g, z) => reach(g, one, z), 2));

/* Besondere Tage (20) */
const onDay = f => X => { const ds = [].concat(f(X.year)); return hit(X.act, e => ds.includes(e.d)); };
const fix = md => y => `${y}-${md}`, est = o => y => addDays(easter(y), o);
for (const [id, i, t, f] of [['neuj', '🎆', 'Neujahr', fix('01-01')], ['koen', '👑', 'Heilige Drei Könige', fix('01-06')], ['vale', '💘', 'Valentinstag', fix('02-14')], ['rose', '🎭', 'Rosenmontag', est(-48)], ['frau', '💐', 'Weltfrauentag', fix('03-08')], ['frue', '🌷', 'Frühlingsanfang', fix('03-20')], ['karf', '🕊️', 'Karfreitag', est(-2)], ['oste', '🐰', 'Ostern', y => [easter(y), addDays(easter(y), 1)]], ['mai1', '🎏', 'Tag der Arbeit', fix('05-01')], ['himm', '☁️', 'Christi Himmelfahrt', est(39)], ['pfin', '🌼', 'Pfingsten', y => [addDays(easter(y), 49), addDays(easter(y), 50)]], ['somm', '☀️', 'Sommeranfang', fix('06-21')], ['einh', '🎪', 'Tag der Deutschen Einheit', fix('10-03')], ['herb', '🍄', 'Herbstanfang', fix('09-23')], ['hall', '🎃', 'Halloween', fix('10-31')], ['mart', '🏮', 'Martinstag', fix('11-11')], ['niko', '🍊', 'Nikolaus', fix('12-06')], ['wint', '❄️', 'Winteranfang', fix('12-21')], ['heil', '🎄', 'Heiligabend', fix('12-24')], ['silv', '🥂', 'Silvester', fix('12-31')]])
  add(id, 'day', i, t, `Am Tag „${t}“ aktiv sein`, onDay(f));

/* Selbst abhaken (41) */
for (const [c, id, i, t, x] of [
  ['wet', 'rain', '🌧️', 'Regenlauf', 'Bei Regen unterwegs sein'], ['wet', 'snow', '☃️', 'Spuren im Schnee', 'Durch Schnee laufen oder gehen'], ['wet', 'frost', '🥶', 'Frostnase', 'Bei Minusgraden draußen sein'], ['wet', 'fog', '🌫️', 'Im Nebel', 'Bei Nebel unterwegs sein'], ['wet', 'wind', '🌬️', 'Gegenwind', 'Dich gegen starken Wind stemmen'], ['wet', 'bogen', '🌈', 'Regenbogen', 'Unterwegs einen Regenbogen sehen'], ['wet', 'auf', '🌅', 'Sonnenaufgang', 'Den Sonnenaufgang unterwegs erleben'], ['wet', 'unter', '🌇', 'Sonnenuntergang', 'Den Sonnenuntergang unterwegs erleben'], ['wet', 'dark', '🔦', 'Im Dunkeln', 'Im Dunkeln mit Licht unterwegs sein'], ['wet', 'laub', '🍂', 'Laubrascheln', 'Durch buntes Herbstlaub laufen'],
  ['ort', 'bridge', '🌉', 'Brücke', 'Eine Brücke überqueren'], ['ort', 'wald', '🌲', 'Waldluft', 'Durch einen Wald laufen'], ['ort', 'park', '🌳', 'Parkrunde', 'Eine Runde im Park drehen'], ['ort', 'meer', '🏖️', 'Meeresrauschen', 'Am Meer oder Strand entlang'], ['ort', 'see', '🦆', 'Einmal herum', 'Einen See umrunden'], ['ort', 'fluss', '🏞️', 'Am Fluss', 'Einem Fluss folgen'], ['ort', 'hill', '⛰️', 'Gipfelstürmer', 'Einen richtigen Hügel hinauf'], ['ort', 'feld', '🌾', 'Feldweg', 'Zwischen Feldern unterwegs sein'], ['ort', 'neu', '🧩', 'Neuland', 'Eine ganz neue Strecke ausprobieren'], ['ort', 'stadt', '🏙️', 'Fremde Stadt', 'In einer anderen Stadt laufen'], ['ort', 'land', '🛂', 'Über die Grenze', 'In einem anderen Land laufen'], ['ort', 'seh', '🗼', 'Sightseeing', 'An einer Sehenswürdigkeit vorbei'], ['ort', 'bahn', '🏟️', 'Bahnrunden', 'Auf einer Laufbahn trainieren'], ['ort', 'trepp', '🪜', 'Treppenhaus', 'Mindestens 100 Stufen einbauen'], ['ort', 'burg', '🏰', 'Burgherr', 'Zu einer Burg, Ruine oder einem Schloss'],
  ['nat', 'wild', '🦌', 'Wildwechsel', 'Ein Reh, einen Hasen oder Fuchs sehen'], ['nat', 'horn', '🐿️', 'Eichhörnchen', 'Ein Eichhörnchen entdecken'], ['nat', 'vogel', '🐦', 'Vogelkonzert', 'Einen Vogel am Gesang erkennen'], ['nat', 'hund', '🐕', 'Vierbeiner', 'Mit einem Hund unterwegs sein'], ['nat', 'blume', '🌸', 'Blütezeit', 'Blühende Bäume oder Wiesen sehen'],
  ['soc', 'freund', '🧑‍🤝‍🧑', 'Zu zweit', 'Mit einem Freund gemeinsam laufen'], ['soc', 'mitn', '🫴', 'Angesteckt', 'Jemanden mitnehmen, der sonst nicht läuft'], ['soc', 'grupp', '👥', 'Rudel', 'In einer Gruppe ab 4 Leuten'], ['soc', 'fam', '👨‍👩‍👧', 'Familienrunde', 'Mit der Familie unterwegs sein'], ['soc', 'event', '🎫', 'Startnummer', 'Bei einer Laufveranstaltung mitmachen'], ['soc', 'spend', '💝', 'Für den guten Zweck', 'Bei einem Spendenlauf mitmachen'],
  ['fun', 'still', '🤫', 'Ganz ohne', 'Ohne Musik und Handygucken laufen'], ['fun', 'musik', '🎧', 'Neue Playlist', 'Mit neuer Musik oder neuem Podcast laufen'], ['fun', 'kost', '🥸', 'Verkleidet', 'In Verkleidung oder verrücktem Outfit'], ['fun', 'plog', '🗑️', 'Plogging', 'Unterwegs Müll aufsammeln'], ['fun', 'eis', '🍦', 'Verdientes Eis', 'Danach ein Eis oder Stück Kuchen']
]) add(id, c, i, t, x);

/* Versteckt (30): Texte stehen verschlüsselt in geheim.js, damit niemand sich aus Versehen etwas verrät */
const r1 = v => Math.round(v * 10), exact = (l, k) => hit(l, e => Math.abs(e.k - k) < .001);
const lastSunday = (y, m) => { let d = `${y}-${m}-31`; while (wday(d) !== 6) d = addDays(d, -1); return d; };
const seq = (l, len, ok) => { for (let i = len - 1; i < l.length; i++) if (ok(l.slice(i - len + 1, i + 1))) return { v: 1, z: 1, d: l[i].d }; return { v: 0, z: 1, d: null }; };
const HF = {
  h01: X => hit(X.act, e => e.d.endsWith('-13') && wday(e.d) === 4), h02: X => exact(X.act, 3.14), h03: X => exact(X.act, 4.2),
  h04: X => hit(X.run, e => { const a = r1(e.k); return Math.abs(a / 10 - e.k) < .001 && e.k >= 1 && e.k < 10 && a % 11 === 0; }), h05: X => exact(X.run, 10),
  h06: onDay(fix('03-14')), h07: onDay(fix('05-04')), h08: onDay(fix('04-01')),
  h09: X => hit(X.act, e => Math.abs(moon(e.d) - .5) < .02), h10: X => hit(X.act, e => { const m = moon(e.d); return m < .02 || m > .98; }),
  h11: X => hit(X.act, e => e.t && e.t < '01:00'), h12: X => hit(X.act, e => e.t === '12:00'), h13: X => hit(X.act, e => e.t === '13:37'),
  h14: X => hit(X.act, e => X.act.some(o => o.a === e.a && o.k === e.k && addDays(o.d, 1) === e.d)),
  h15: X => seq(X.run, 4, w => w.every((e, i) => !i || e.k > w[i - 1].k)), h16: X => seq(X.run, 3, w => w.every((e, i) => Math.round(e.k) === 3 - i)),
  h17: X => seq(X.act, 2, w => diffDays(w[0].d, w[1].d) > 14), h18: onDay(fix('07-02')),
  h19: onDay(y => lastSunday(y, '03')), h20: onDay(y => lastSunday(y, '10')),
  h21: X => hit(X.run, e => e.k >= 2 && e.s && e.s / e.k > 600), h22: X => hit(X.act, e => e.s === 1800),
  h23: X => uniq(X.run.filter(e => [1, 2, 3, 5, 8].includes(Math.round(e.k))), e => Math.round(e.k), 5), h24: X => uniq(X.act, e => r1(e.k) % 10, 10), h25: X => reach(X.run, kmf, 111),
  h26: X => { const w = new Map(); for (const e of X.act) if (wday(e.d) > 4) { const k = week(e); w.set(k, (w.get(k) || new Set()).add(e.d)); } let c = 0, p = null; for (const [k, s] of w) { if (s.size < 2) continue; c = p && addDays(p, 7) === k ? c + 1 : 1; p = k; if (c >= 4) return { v: 1, z: 1, d: addDays(k, 6) }; } return { v: 0, z: 1, d: null }; },
  h27: X => hit(X.run, e => X.friends.some(f => f.some(o => o.a === 'run' && o.d === e.d && r1(o.k) === r1(e.k)))),
  h28: X => { let r = { v: 0, z: 500, d: null }; for (const f of X.friends) { const m = [...X.run, ...f.filter(e => e.a === 'run')].sort((a, b) => a.d < b.d ? -1 : 1), q = reach(m, kmf, 500); if (X.run.length && (q.d ? !r.d || q.d < r.d : !r.d && q.v > r.v)) r = q; } return r; },
  h29: X => best(X.act, e => e.d, (g, z) => reach(g, one, z), 3), h30: () => ({ v: 0, z: 100, d: null })
};
for (const [id, [i, t, x]] of Object.entries(HIDDEN)) add(id, 'hid', i, t, x, HF[id]);

export const ALL = L, BY = Object.fromEntries(L.map(c => [c.id, c]));
export const MANUAL = L.filter(c => !c.auto);

/* Alles auswerten: id -> {v, z, d} */
export function evaluate(list, year, friends = []) {
  const act = list.filter(e => MOVE.includes(e.a)), X = { year, act, run: act.filter(e => e.a === 'run'), walk: act.filter(e => e.a === 'walk'), bike: act.filter(e => e.a === 'bike'), rest: list.filter(e => e.a === 'rest'), friends, st: streaks(list, year + '-01-01') };
  const R = {};
  for (const c of L) R[c.id] = c.auto ? c.f(X) : hit(act, e => e.q && e.q.includes(c.id));
  const done = L.filter(c => c.id !== 'h30' && R[c.id].d).map(c => R[c.id].d).sort();
  R.h30 = { v: done.length, z: 100, d: done[99] || null };
  return R;
}
export const count = R => Object.values(R).filter(r => r.d).length;
