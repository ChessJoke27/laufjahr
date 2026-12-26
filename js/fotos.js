/* Erinnerungsfotos: verkleinert und ohne Standortdaten. Sie liegen zuerst auf dem Gerät (IndexedDB) und, sobald die Datenbank es erlaubt,
   zusätzlich im eigenen Konto. Freunde sehen nur, was du mit o = true ausdrücklich freigibst. */
import { validDate } from './core.js';
const BILD = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/, ID = /^[a-z0-9]{8,30}$/;
let u = '', db = null, cloud = null, melde = () => {}, L = new Map(), wolke = 'offen';     // wolke: offen, ja, nein
const txt = v => String(v ?? '').slice(0, 60), warte = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
export const sauber = (id, x) => (ID.test(id) && x && validDate(String(x.d)) && BILD.test(x.t) ? { id, d: x.d, m: txt(x.m), l: txt(x.l), t: x.t, o: x.o === true } : null);
const lager = m => db.transaction('f', m).objectStore('f');
async function auf() {
  if (db || !window.indexedDB) return; const r = indexedDB.open('laufjahr-fotos', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'k' }); db = await warte(r);
}
const lokal = async () => (db ? (await warte(lager('readonly').getAll())).filter(x => x.u === u) : []);
export const liste = () => [...L.values()].sort((a, b) => (a.d === b.d ? (a.id < b.id ? 1 : -1) : a.d < b.d ? 1 : -1)), stand = () => wolke, eins = id => L.get(id);

/* cl = { watch(cb, err), save(id, kopf, bild), full(id), drop(id) } */
export async function start(uid, cl, cb) {
  u = uid; cloud = cl; melde = cb; L = new Map(); wolke = 'offen'; abgelehnt.clear(); try { await auf(); } catch (_) { db = null; }
  if (u !== uid) return () => {}; for (const x of await lokal()) { const f = sauber(x.id, x); if (f) L.set(x.id, f); } melde();
  return cloud.watch(async (docs, cached) => {
    if (u !== uid) return; const da = new Set(docs.map(d => d.id)); for (const d of docs) { const f = sauber(d.id, d); if (f) L.set(d.id, f); }
    if (!cached) {                                                          // Abgleich: Fehlendes hochladen, anderswo Gelöschtes entfernen
      wolke = 'ja'; for (const x of await lokal()) { if (da.has(x.id) || unterwegs.has(x.id) || abgelehnt.has(x.id)) continue; if (x.c) { L.delete(x.id); lager('readwrite').delete(x.k); } else hoch(x); }
    }
    melde();
  }, () => { wolke = 'nein'; melde(); });
}
/* Hochladen, je Foto nur einmal gleichzeitig. Lehnt die Datenbank ab, erst beim nächsten Start wieder versuchen: Firestore meldet jede Ablehnung
   als Änderung, sofortiges Wiederholen wäre eine Endlosschleife. Liefert true, wenn das Foto gesichert ist. */
const unterwegs = new Set(), abgelehnt = new Set();
async function hoch(x) {
  if (unterwegs.has(x.id)) return false; unterwegs.add(x.id);
  try { await cloud.save(x.id, { d: x.d, m: x.m, l: x.l, t: x.t, ...(x.o && { o: true }) }, x.b); abgelehnt.delete(x.id); if (db) lager('readwrite').put({ ...x, c: 1 }); return true; }
  catch (e) { abgelehnt.add(x.id); if (e && e.code === 'permission-denied' && !x.o) wolke = 'nein'; return false; } finally { unterwegs.delete(x.id); }
}

async function klein(im, seite, grenze) {
  const f = Math.min(1, seite / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(im.naturalWidth * f)); cv.height = Math.max(1, Math.round(im.naturalHeight * f));
  const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0, cv.width, cv.height);
  let q = .82, b; do { b = cv.toDataURL('image/jpeg', q); q -= .1; } while (b.length > grenze && q > .2); if (b.length > grenze) return klein(im, seite * .7, grenze); return b;
}
/* Vorschau und Bild aus einer Datei, neu gezeichnet und damit ohne Standort- und Kameradaten */
export async function lesen(datei) { const url = URL.createObjectURL(datei); try { const im = new Image(); im.src = url; await im.decode(); return { t: await klein(im, 260, 24000), b: await klein(im, 1280, 380000) }; } finally { URL.revokeObjectURL(url); } }
export const istBild = x => typeof x === 'string' && BILD.test(x);
export async function dazu(kopf, datei) {
  const x = { ...kopf, m: txt(kopf.m), l: txt(kopf.l), o: kopf.o === true, ...await lesen(datei), u, k: u + kopf.id, c: 0 };
  if (db) await warte(lager('readwrite').put(x)); else if (wolke !== 'ja') throw new Error('kein Speicher'); L.set(x.id, sauber(x.id, x)); if (wolke === 'ja' || !db) hoch(x); melde(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
export async function gross(id) { const x = db && await warte(lager('readonly').get(u + id)); if (x && BILD.test(x.b)) return x.b; const b = await cloud.full(id); return BILD.test(b) ? b : ''; }
/* P = { l: Beschriftung, o: für Freunde sichtbar }; false, wenn die Datenbank es nicht angenommen hat */
export async function aendern(id, P) { const x = L.get(id); if (!x) return false; const N = { ...x, ...P }; N.l = txt(N.l); L.set(id, N); melde(); const y = db && await warte(lager('readwrite').get(u + id)); if (y) await warte(lager('readwrite').put({ ...y, l: N.l, o: N.o, c: 0 })); if (wolke === 'ja') { const b = y ? y.b : await gross(id); if (await hoch({ ...(y || {}), ...N, b, u, k: u + id })) return true; if (P.o) { L.set(id, { ...N, o: false }); if (y) await warte(lager('readwrite').put({ ...y, l: N.l, o: false })); melde(); } return false; } return !P.o; }
export async function weg(id) { L.delete(id); if (db) await warte(lager('readwrite').delete(u + id)); if (wolke === 'ja') await cloud.drop(id); melde(); }
/* beim Abmelden: Gesichertes vom Gerät nehmen, nur lokal Vorhandenes behalten; beim Löschen des Kontos alles */
export async function raeumen(alles) { try { for (const x of await lokal()) if (alles || x.c) await warte(lager('readwrite').delete(x.k)); } catch (_) { /* Speicher nicht verfügbar */ } }
