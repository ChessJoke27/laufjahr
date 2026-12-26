/* Jahresrückblick: baut aus einem Jahr Einträgen die Seiten der Geschichte. Nur Rechnen, keine Oberfläche, kein Netz.
   Neben den Einträgen zählt die App ab 2027 Kleinigkeiten mit (Streicheln, Züge, Kisten), siehe ZAEHLER. */
import { MONTHS, WD, diffDays, wday, moon, streaks, wx, dur, fmt, fmt2, dateDE, daysIn, easter } from './core.js';
export const AB = 2027, ZAEHLER = ['st', 'zi', 'tt', 'k0', 'k1', 'k2', 'k3', 'k4', 'sk', 'au', 'ei', 'ko', 'gt', 'gb'];
/* offen ab 27. Dezember, auf der Startseite bis Ende Januar */
export const offen = (y, t) => y >= AB && t >= `${y}-12-27`, aktuell = t => { const y = +t.slice(0, 4), v = t.slice(5) >= '12-27' ? y : t.slice(5) <= '01-31' ? y - 1 : 0; return v >= AB ? v : 0; };
export function zaehler(j) { const o = {}; for (const [y, z] of Object.entries(j && typeof j === 'object' ? j : {})) if (/^20\d\d$/.test(y) && z && typeof z === 'object') { o[y] = {}; for (const k of ZAEHLER) { const v = Math.round(Number(z[k])); if (v > 0 && v < 1e7) o[y][k] = v; } } return o; }

const sum = (l, f) => l.reduce((a, e) => a + f(e), 0), viel = (l, f) => { const n = {}; for (const e of l) { const k = f(e); if (k !== null && k !== undefined) n[k] = (n[k] || 0) + 1; } return Object.entries(n).sort((a, b) => b[1] - a[1])[0]; };
const std = e => +e.t.slice(0, 2), mal = (n, a, b) => `${fmt(n)} ${n === 1 ? a : b}`, langTag = d => `${dateDE(d, true).replace(/^\w+, /, '')}`, hat = (e, q) => (e.q || []).includes(q), min = e => +e.t.slice(0, 2) * 60 + +e.t.slice(3);
const malig = n => (n === 1 ? 'Einmal' : `${n}-mal`);
const TAG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

/* Lauftyp: der auffälligste Zug gewinnt */
function typ(L, c) {
  const n = L.length, T = L.filter(e => e.t), an = (l, f) => (l.length ? l.filter(f).length / l.length : 0), ks = L.map(e => Math.round(e.k)), gleich = (viel(ks, k => k) || [0, 0])[1] / n;
  return [
    ['🦉', 'Die Nachteule', 'Wenn andere aufs Sofa gehen, ziehst du die Schuhe an.', an(T, e => std(e) >= 20) * 1.6], ['🐓', 'Der Frühaufsteher', 'Die Sonne ist noch müde, du nicht mehr.', an(T, e => std(e) < 8) * 1.5],
    ['🦆', 'Der Wetterfeste', 'Regen ist für dich nur flüssiger Sonnenschein.', an(L, e => hat(e, 'rain') || hat(e, 'snow')) * 2.2], ['🧭', 'Der Entdecker', 'Zweimal dieselbe Strecke? Nicht mit dir.', an(L, e => hat(e, 'neu')) * 2.4],
    ['🚴', 'Der Freiläufer', 'Hauptsache, es rollt.', an(L, e => e.a === 'bike') * 1.25], ['🥾', 'Der Genießer', 'Du weißt, dass man zu Fuß mehr sieht.', an(L, e => e.a === 'walk') * 1.2], ['🏖️', 'Der Wochenendheld', 'Unter der Woche sammelst du Kräfte, am Wochenende gibst du sie aus.', (an(L, e => wday(e.d) > 4) - .28) * 2],
    ['⏰', 'Das Uhrwerk', 'Du bist so regelmäßig unterwegs, dass man die Uhr nach dir stellen kann.', c.tage / 150], ['🎯', 'Das Gewohnheitstier', 'Deine Lieblingsstrecke kennt dich mit Namen.', gleich * 1.5], ['🎢', 'Der Spontane', 'Mal so, mal so. Hauptsache, es macht Spaß.', .42]
  ].sort((a, b) => b[3] - a[3])[0];
}
/* Verrücktes: [Symbol, Text, Gewicht] */
function kurios(L, y, c) {
  const o = [], T = L.filter(e => e.t), W = L.filter(e => e.w), da = d => L.some(e => e.d === d), push = (i, t, g) => o.push([i, t, g]); let e;
  if (T.length) { e = T.reduce((a, b) => ((min(b) < 180 ? 9999 : min(b)) < (min(a) < 180 ? 9999 : min(a)) ? b : a)); if (min(e) >= 180 && min(e) < 420) push('🥱', `Dein frühester Start: ${e.t} Uhr am ${langTag(e.d)}. Freiwillig?`, 5); e = T.reduce((a, b) => (min(b) > min(a) ? b : a)); if (min(e) >= 1260) push('🌃', `Dein spätester Start: ${e.t} Uhr am ${langTag(e.d)}.`, 5); const g = T.filter(x => x.t.slice(0, 2) === x.t.slice(3)); if (g.length) push('🎰', `${mal(g.length, 'Start', 'Starts')} zur Schnapsuhrzeit, zum Beispiel um ${g[0].t} Uhr.`, 4); }
  if (W.length) { e = W.reduce((a, b) => (b.w[1] < a.w[1] ? b : a)); if (e.w[1] < 3) push('🥶', `Am kältesten war es am ${langTag(e.d)}: ${e.w[1]} °C.`, 6); e = W.reduce((a, b) => (b.w[1] > a.w[1] ? b : a)); if (e.w[1] > 24) push('🥵', `Am heißesten war es am ${langTag(e.d)}: ${e.w[1]} °C.`, 6); }
  for (let m = 1; m <= 12; m++) { const d = `${y}-${String(m).padStart(2, '0')}-13`; if (wday(d) === 4 && da(d)) { push('🐈‍⬛', `Du warst an einem Freitag, dem 13., unterwegs und hast es überlebt.`, 7); break; } }
  const v = L.filter(x => Math.abs(moon(x.d) - .5) < .02 && x.t && std(x) >= 18); if (v.length) push('🌕', `${mal(v.length, 'Runde', 'Runden')} bei Vollmond. Heulen inklusive?`, 6);
  if (L.some(x => Math.round(x.k * 100) === 314)) push('🥧', 'Mindestens einmal genau 3,14 km. Das war doch kein Zufall.', 7); if (L.some(x => Math.round(x.k * 100) === 420)) push('🌌', 'Genau 4,20 km: ein Zehntel Marathon und ein Hauch von 42.', 5);
  const z = viel(L, x => fmt2(x.k)); if (z && z[1] > 2) push('🔁', `Deine Zahl des Jahres: ${z[0]} km. ${z[1]}-mal exakt gleich weit.`, 4 + z[1] / 6);
  const p = L.filter(x => { const s = String(Math.round(x.k * 100)); return s.length === 3 && s[0] === s[2]; }); if (p.length > 1) push('🦋', `${p.length} Strecken waren Palindrome, etwa ${fmt2(p[0].k)} km.`, 3);
  if (da(`${y}-01-01`)) push('🎆', 'Schon am 1. Januar unterwegs. Vorsatz direkt eingelöst.', 5); if (da(easter(y))) push('🐣', 'Am Ostersonntag hast du nicht nur Eier gesucht.', 3); if (['24', '25', '26'].some(d => da(`${y}-12-${d}`))) push('🎄', 'Sogar an Weihnachten warst du draußen.', 3);
  const eis = L.filter(x => hat(x, 'eis')).length, hund = L.filter(x => hat(x, 'hund')).length, kost = L.filter(x => hat(x, 'kost')).length; if (eis) push('🍦', `${mal(eis, 'verdientes Eis', 'verdiente Eis')} danach. Mindestens.`, 5); if (hund) push('🐕', `${mal(hund, 'Runde', 'Runden')} mit Hund. Wer hat wen ausgeführt?`, 4); if (kost) push('🥸', `${malig(kost)} in Verkleidung. Wir haben keine Fragen.`, 8);
  if (c.pause > 9) push('🛋️', `Deine längste Pause: ${c.pause} Tage. Das Sofa vermisst dich.`, 5); if (L.filter(x => hat(x, 'horn')).length > 1) push('🐿️', `${L.filter(x => hat(x, 'horn')).length} Eichhörnchen gesichtet.`, 4);
  if (c.ernte > 9) push('🥕', `${c.ernte}-mal hast du in deinem Garten geerntet.`, 4);
  return o.sort((a, b) => b[2] - a[2]).slice(0, 5);
}

/* D = { list, vor (Einträge im Vorjahr), J (Zähler), T (Missionstage), siege, tier: { name, km, n, id }, fotos, freunde: [{ name, km }], rivale, neu (Challenges), taler, name } */
export function rueckblick(y, D) {
  const L = D.list.filter(e => e.a !== 'rest'); if (L.length < 3) return null;
  const R = L.filter(e => e.a === 'run'), km = sum(L, e => e.k), kr = sum(R, e => e.k), s = sum(L, e => e.s || 0), dt = [...new Set(L.map(e => e.d))].sort(), J = D.J || {}, S = [], tage = dt.length, serie = streaks(D.list, dt.at(-1)).best;
  const pause = Math.max(0, ...dt.slice(1).map((d, i) => diffDays(dt[i], d) - 1)), monat = Array.from({ length: 12 }, (_, m) => sum(L.filter(e => +e.d.slice(5, 7) === m + 1), e => e.k)), top = monat.indexOf(Math.max(...monat)), c = { tage, pause, ernte: J.gt || 0 };
  const seite = (id, f, i, klein, gross, text, mehr = {}) => S.push({ id, f, i, klein, gross, text, ...mehr });
  seite('start', 0, '🎬', `${D.name}, hier kommt`, `Dein Laufjahr ${y}`, `${mal(L.length, 'Runde', 'Runden')} an ${mal(tage, 'Tag', 'Tagen')}. Schauen wir mal, was da alles los war.`);
  const v = km / 42.195; seite('km', 1, '🛣️', 'Zusammen warst du unterwegs', `${fmt(km)} km`, v >= 1 ? `Das sind ${fmt(v)} Marathons oder ${Math.round(km / .4).toLocaleString('de-DE')} Stadionrunden.` : `Das sind ${Math.round(km / .4).toLocaleString('de-DE')} Stadionrunden.`, { liste: [['🏃', 'Laufen', kr], ['🥾', 'Gehen', sum(L.filter(e => e.a === 'walk'), e => e.k)], ['🚴', 'Rad', sum(L.filter(e => e.a === 'bike'), e => e.k)]].filter(x => x[2]).map(([a, b, k]) => [a, `${b}: ${fmt(k)} km`]) });
  const schritte = Math.round((kr * 1000 + sum(L.filter(e => e.a === 'walk'), e => e.k) * 1350) / 1000) * 1000; if (schritte > 4000) seite('schritte', 2, '👣', 'Grob geschätzt sind das', `${schritte.toLocaleString('de-DE')} Schritte`, 'Deine Schuhe hätten gern eine Dankeskarte.');
  if (s > 7200) seite('zeit', 3, '⏳', 'So lange warst du in Bewegung', `${fmt(s / 3600)} Stunden`, `In der Zeit hättest du ${mal(Math.round(s / 7200), 'Film', 'Filme')} schauen können. Gute Entscheidung.`);
  seite('monat', 4, '📈', 'Dein stärkster Monat', MONTHS[top], `${fmt(monat[top])} km in einem Monat.`, { balken: monat });
  const w = viel(L, e => wday(e.d)), T = L.filter(e => e.t), h = viel(T, std); seite('tag', 5, '📅', 'Dein Lieblingstag', TAG[w[0]], `${w[1]} deiner Runden waren an diesem Tag.${h ? ` Am liebsten gegen ${h[0]} Uhr.` : ''}`, { balken: WD.map((_, i) => L.filter(e => wday(e.d) === i).length), namen: WD });
  const [ti, tn, tx] = typ(L, c); seite('typ', 6, ti, 'Du bist', tn, tx);
  const lang = L.filter(e => e.a !== 'bike').reduce((a, b) => (b.k > (a ? a.k : 0) ? b : a), null), schnell = R.filter(e => e.s && e.k >= 1).reduce((a, b) => (!a || b.s / b.k < a.s / a.k ? b : a), null);
  seite('best', 7, '🏆', 'Darauf darfst du stolz sein', lang ? `${fmt2(lang.k)} km am Stück` : mal(serie, 'Tag am Stück', 'Tage am Stück'), lang ? `Am ${langTag(lang.d)}, zu Fuß.` : '', { liste: [['🔥', `Längste Serie: ${mal(serie, 'Tag', 'Tage')}`], schnell && ['⚡', `Schnellste Pace: ${dur(schnell.s / schnell.k)} pro Kilometer`], D.taler && ['🪙', `${D.taler.toLocaleString('de-DE')} Taler verdient`]].filter(Boolean) });
  const nass = L.filter(e => hat(e, 'rain') || (e.w && wx(e.w[0])[1] === 'Regen')); if (nass.length > 1) seite('regen', 3, '🌧️', 'Nass geworden bist du', `${nass.length}-mal`, `${fmt(sum(nass, e => e.k))} km im Regen. Die Ente ist beeindruckt.`);
  const k = kurios(L, y, c); if (k.length) seite('kurios', 2, '🤪', 'Kurioses aus deinem Jahr', '', '', { liste: k });
  if (D.neu && D.neu.length) seite('chal', 5, '🎖️', 'Challenges geschafft', String(D.neu.length), 'Die besonderen darunter:', { liste: D.neu.slice(0, 5) });
  const M = Object.entries(D.T || {}), miss = sum(M, ([, r]) => ['p0', 'p1', 'p2', 'l'].filter(q => r[q] > 0).length), kisten = sum(['k0', 'k1', 'k2', 'k3', 'k4'], q => J[q] || 0), fund = M.filter(([, r]) => r.f > 0).length;
  if (miss) seite('miss', 1, '📋', 'Missionen erledigt', String(miss), J.tt > 2 ? `${J.tt}-mal hast du getauscht, weil dir eine nicht passte. Wir haben es gesehen.` : 'Pflichtbewusst, sehr pflichtbewusst.', { liste: [kisten && ['🎁', `${mal(kisten, 'Kiste', 'Kisten')} geöffnet${J.k4 ? `, ${J.k4} davon mythisch` : J.k3 ? `, ${J.k3} davon legendär` : ''}`], fund && ['🍀', `${malig(fund)} unterwegs etwas gefunden`], J.zi && ['🎲', `${J.zi}-mal eine Lauf-Mission gezogen`]].filter(Boolean) });
  if (D.tier && D.tier.n) seite('tier', 6, '🐾', 'Dein treuester Begleiter', D.tier.name, `${fmt(D.tier.km)} km an deiner Seite.${J.st > 4 ? ` Du hast deine Begleiter ${J.st}-mal gestreichelt.` : ''}`, { tier: D.tier.id });
  const duell = Object.values(D.siege || {}).filter(x => x.d.slice(0, 4) === String(y)); if (duell.length) { const g = duell.filter(x => x.w).length; seite('duell', 7, '⚔️', 'Duelle und gemeinsame Ziele', `${g} von ${duell.length} geschafft`, D.rivale ? `Am häufigsten ging es gegen ${D.rivale}.` : g > duell.length / 2 ? 'Mit dir legt man sich besser nicht an.' : 'Dabei sein ist alles.'); }
  if (D.freunde && D.freunde.length) { const alle = [...D.freunde, { name: 'Du', km }].sort((a, b) => b.km - a.km); seite('freunde', 4, '👯', 'Du und deine Freunde', `${fmt(sum(alle, x => x.km))} km`, 'habt ihr zusammen gesammelt.', { liste: alle.slice(0, 6).map((x, i) => [['🥇', '🥈', '🥉'][i] || '🏅', `${x.name}: ${fmt(x.km)} km`]) }); }
  if (D.fotos && D.fotos.length) seite('fotos', 0, '📸', 'Deine Erinnerungen', D.fotos.length === 1 ? 'Ein Foto' : `${D.fotos.length} Fotos`, '', { fotos: D.fotos });
  const alt = sum((D.vor || []).filter(e => e.a !== 'rest'), e => e.k); if (alt > 50) seite('vor', 5, '🔭', `Im Vergleich zu ${y - 1}`, km >= alt ? `${fmt(km - alt)} km mehr` : `${fmt(alt - km)} km weniger`, km >= alt ? 'Da geht was. Und zwar nach vorn.' : 'Qualität zählt auch. Das nächste Jahr gehört dir.');
  const fr = daysIn(y) - tage; seite('ende', 1, '🥂', 'Danke für', `${mal(tage, 'aktiven Tag', 'aktive Tage')}`, `und ${mal(fr, 'Tag', 'Tage')} Pause, die gehören dazu. Auf ${y + 1}!`, { teilen: { km: fmt(km), runden: L.length, tage, serie, typ: `${ti} ${tn}`, monat: MONTHS[top], lang: lang ? fmt2(lang.k) : '' } });
  return S;
}
