/* Ausflugs-Aufgaben: gemeinsam unterwegs zählen oder suchen, ab einem Tag. Nur Vorlagen und Rechnen.
   Gespeichert wird wie bei jeder gemeinsamen Challenge im eigenen Beitrag p[u].d:
   Art zaehl: { Datum: Anzahl }, Art teil: { Buchstabe der Aufgabe: Tag nach dem Start + 1 }. Im Feld f steht die Zahl der eigenen Fotos,
   damit die anderen wissen, wann es etwas nachzuladen gibt. ages (ein Gesicht je Person) gibt es nur noch für laufende Aufgaben. */
import { dict } from './core.js';
/* zählen: [Kennung, Symbol, Titel, was gezählt wird, Ziele zur Auswahl, Monate] */
const ZAEHL = [
  ['ahund', '🐶', 'Hunde entdecken', 'Hunde', [5, 10, 20]], ['avogl', '🐦', 'Vogelkundler', 'verschiedene Vogelarten', [3, 5, 8]], ['akatz', '🐱', 'Katzenpatrouille', 'Katzen', [2, 3, 5]],
  ['arota', '🚗', 'Rot sehen', 'rote Autos', [10, 20, 40]], ['akenn', '🔤', 'Kennzeichenjagd', 'Autokennzeichen aus verschiedenen Orten', [5, 10, 15]], ['agrus', '👋', 'Moin!', 'Leute, die zurückgrüßen', [3, 5, 10]],
  ['agesz', '👀', 'Versteckte Gesichter', 'Gesichter in Gegenständen', [3, 6, 10]],
  ['abank', '🪑', 'Bankgeheimnis', 'Sitzbänke', [5, 10, 20]], ['ajogg', '🏃', 'Gleichgesinnte', 'andere Läufer', [3, 5, 10]], ['aradl', '🚲', 'Klingeling', 'Fahrräder, die gerade fahren', [5, 10, 20]],
  ['amull', '♻️', 'Saubere Runde', 'Stück Müll, die ihr aufhebt und wegwerft', [5, 10, 20]], ['adeko', '🎄', 'Lichterspaziergang', 'weihnachtlich geschmückte Fenster', [10, 25, 50], [12, 1]], ['aschn', '⛄', 'Schneemannsuche', 'Schneemänner', [2, 4, 6], [12, 1, 2]]
];
/* suchen: [Kennung, Symbol, Titel, Text, Aufgaben je Person, Aufgaben (der Reihe nach verteilt), ohne Foto, Monate] */
const TEIL = [
  ['afarb', '🎨', 'Farbenjagd', 'Jeder sucht eine andere Farbe und macht ein Foto davon', 1, ['etwas Gelbes', 'etwas Blaues', 'etwas Rotes', 'etwas Grünes', 'etwas Weißes', 'etwas Oranges', 'etwas Lilafarbenes', 'etwas Braunes']],
  ['arege', '🌈', 'Regenbogenjagd', 'Findet zusammen alle Farben des Regenbogens', 3, ['etwas Rotes', 'etwas Oranges', 'etwas Gelbes', 'etwas Grünes', 'etwas Blaues', 'etwas Lilafarbenes']],
  ['aform', '🔺', 'Formensucher', 'Findet Formen, die zufällig in der Umgebung stecken', 2, ['ein Herz', 'einen Kreis', 'ein Dreieck', 'einen Stern', 'ein Quadrat', 'eine Spirale']],
  ['abuch', '🔠', 'Buchstabensuppe', 'Findet Dinge, die zufällig wie ein Buchstabe aussehen', 2, ['ein O', 'ein X', 'ein T', 'ein Y', 'ein A', 'ein H']],
  ['agegn', '🐘', 'Gegensätze', 'Jeder findet das Gegenteil vom anderen', 1, ['etwas Winziges', 'etwas Riesiges', 'etwas Uraltes', 'etwas Nagelneues', 'etwas Rundes', 'etwas Eckiges', 'etwas Weiches', 'etwas Stacheliges']],
  ['anatu', '🍃', 'Naturschatz', 'Sammelt Naturfunde als Foto', 2, ['ein besonderes Blatt', 'einen schönen Stein', 'Moos oder Flechten', 'eine Baumrinde mit Muster', 'eine Feder oder Spur', 'eine Wurzel']],
  ['ages', '👀', 'Versteckte Gesichter', 'Jeder findet ein Gesicht in einem Gegenstand', 1, ['ein Gesicht in einem Gegenstand']],
  ['aspie', '🪞', 'Licht und Schatten', 'Jeder fängt ein besonderes Bild ein', 1, ['eine Spiegelung', 'einen lustigen Schatten']],
  ['anumm', '🔢', 'Hausnummernduo', 'Findet zusammen ganz besondere Hausnummern', 1, ['eine Hausnummer unter 5', 'eine Hausnummer über 50', 'eine Hausnummer mit Buchstaben', 'eine Hausnummer mit zwei gleichen Ziffern']],
  ['ahimm', '☁️', 'Kopf in den Wolken', 'Jeder fotografiert das schönste Stück Himmel', 1, ['dein schönstes Stück Himmel']],
  ['aneu', '🧭', 'Neuland', 'Geht einen Weg, den ihr noch nie gegangen seid, und haltet ihn fest', 1, ['einen Weg, den du noch nicht kanntest']],
  ['akomp', '💛', 'Drei nette Dinge', 'Jeder sagt dem anderen drei Dinge, die er an ihm mag', 1, ['drei nette Dinge sagen'], 1],
  ['ahand', '📵', 'Funkstille', 'Bleibt beide 30 Minuten ohne Handy unterwegs', 1, ['30 Minuten ohne Handy'], 1],
  ['aeis', '❄️', 'Winterzauber', 'Haltet den Winter fest', 1, ['etwas Gefrorenes oder Frostiges', 'einen kahlen Baum, der dir gefällt'], 0, [12, 1, 2]],
  ['abluh', '🌼', 'Blütenlese', 'Findet zusammen verschiedene Blüten', 2, ['eine gelbe Blüte', 'eine weiße Blüte', 'eine blaue oder lila Blüte', 'eine rosa oder rote Blüte'], 0, [3, 4, 5, 6, 7, 8, 9]]
];
export const AUSFLUG = [
  ...ZAEHL.map(([id, i, t, was, wahl, mon]) => ({ id, i, t, was, wahl, mon, art: 'zaehl', x: `Entdeckt zusammen {z} ${was}` })),
  ...TEIL.map(([id, i, t, x, je, l, ohne, mon]) => ({ id, i, t, x, je, l, mon, foto: !ohne, art: 'teil' }))
];
AUSFLUG.find(q => q.id === 'amull').x = 'Hebt unterwegs zusammen {z} Stück Müll auf und werft sie weg'; AUSFLUG.find(q => q.id === 'agrus').x = 'Grüßt unterwegs, bis zusammen {z} Leute zurückgrüßen';
/* selbst ausgedacht: der Titel ist die Aufgabe */
export const EIGEN = [{ id: 'aeigz', i: '✏️', t: '', art: 'zaehl', x: 'Zählt zusammen bis {z}', was: '' }, { id: 'aeigf', i: '✏️', t: '', art: 'teil', je: 1, l: [], foto: true, x: 'Jeder erfüllt die Aufgabe und macht am besten ein Foto' }];
const BY = dict([...AUSFLUG, ...EIGEN]);
export const idee = v => (Object.hasOwn(BY, v) ? BY[v] : null);
export const passend = t => AUSFLUG.filter(q => q.id !== 'ages' && (!q.mon || q.mon.includes(+t.slice(5, 7))));
/* wer was erledigt: { k: Buchstabe, u: Person, t: Aufgabe }, reihum nach der Teilnehmerliste */
export function aufgaben(g) { const q = idee(g.vor); if (!q || q.art !== 'teil') return []; const l = q.l.length ? q.l : [g.titel]; return Array.from({ length: q.je * g.users.length }, (_, i) => ({ k: String.fromCharCode(97 + i), u: g.users[i % g.users.length], t: l[i % l.length] })); }
/* beim Zählen hat jeder seinen Anteil, der Rest geht an die Ersten in der Liste */
export const anteil = (g, u) => { const n = g.users.length, i = g.users.indexOf(u); return Math.max(1, Math.floor(g.ziel / n) + (i < g.ziel % n ? 1 : 0)); };
export const text = g => { const q = idee(g.vor); return q ? q.x.replace('{z}', g.ziel) : ''; };
export const LOHN = 25, GRENZE = 2;                                           // Taler gibt es für höchstens zwei Aufgaben am Tag
export const lohn = (siege, d) => (Object.values(siege).filter(s => (s.a === 'zaehl' || s.a === 'teil') && s.d === d && s.p > 0).length < GRENZE ? LOHN : 0);
