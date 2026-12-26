/* Eigene Sticker: aus der Tastatur, der Zwischenablage oder den Fotos. Sie behalten ihren durchsichtigen Hintergrund.
   Die Sammlung liegt nur auf diesem Gerät (IndexedDB); verschickt wird der einzelne Sticker mit dem Kommentar. */
const GUT = /^data:image\/(png|webp|gif);base64,[A-Za-z0-9+/=]+$/, KLEIN = 90000, GROSS = 380000, MAX = 60;
export const istSticker = x => typeof x === 'string' && x.length <= GROSS && GUT.test(x);
const warte = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let db = null, L = [];                                                       // [{ k, u, s: Bild, b: bewegtes Original oder '', z: zuletzt benutzt }]
const lager = m => db.transaction('s', m).objectStore('s');
export async function start(u) {
  L = []; try { if (!db) { const r = indexedDB.open('laufjahr-sticker', 1); r.onupgradeneeded = () => r.result.createObjectStore('s', { keyPath: 'k' }); db = await warte(r); } L = (await warte(lager('readonly').getAll())).filter(x => x.u === u && istSticker(x.s)); } catch (_) { db = null; }
}
export const liste = () => [...L].sort((a, b) => b.z - a.z), eins = k => L.find(x => x.k === k);
async function sichern(x) { L = [...L.filter(y => y.k !== x.k), x]; if (!db) return; try { await warte(lager('readwrite').put(x)); for (const alt of liste().slice(MAX)) await weg(alt.k); } catch (_) { /* Speicher voll: gilt dann nur bis zum Schließen */ } }
export const benutzt = k => { const x = eins(k); return x ? sichern({ ...x, z: Date.now() }) : null; };
export async function weg(k) { L = L.filter(x => x.k !== k); if (db) await warte(lager('readwrite').delete(k)); }
export async function raeumen(u) { try { for (const x of db ? await warte(lager('readonly').getAll()) : []) if (x.u === u) await warte(lager('readwrite').delete(x.k)); } catch (_) { /* Speicher nicht verfügbar */ } L = []; }

/* bewegte Sticker (WebP mit ANIM oder GIF mit mehreren Bildern) im Original behalten, wenn sie klein genug sind */
async function bewegt(datei) {
  if (!/^image\/(webp|gif)$/.test(datei.type) || datei.size > GROSS * .74) return ''; const b = new Uint8Array(await datei.arrayBuffer()), t = String.fromCharCode(...b.slice(0, 64)); let n = 0;
  if (datei.type === 'image/gif') for (let i = 0; i < b.length - 2 && n < 2; i++) if (b[i] === 0x21 && b[i + 1] === 0xf9 && b[i + 2] === 4) n++; if (!(n > 1 || (t.startsWith('RIFF') && t.includes('ANIM')))) return '';
  const s = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(datei); }); return istSticker(s) ? s : '';
}
function zeichnen(im) {
  const w = im.naturalWidth, h = im.naturalHeight; if (!w || !h) throw new Error('leer');
  for (let z = 256; z > 40; z *= .82) { const f = Math.min(1, z / Math.max(w, h)), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w * f)); cv.height = Math.max(1, Math.round(h * f)); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); const s = cv.toDataURL('image/webp', .9); if (s.length <= KLEIN) return s; } throw new Error('zu groß');
}
/* quelle = Datei oder schon eingefügtes Bild; legt den Sticker in die Sammlung und gibt ihn zurück */
export async function dazu(u, quelle) {
  let s, b = ''; if (quelle instanceof Blob) { const url = URL.createObjectURL(quelle); try { const im = new Image(); im.src = url; await im.decode(); s = zeichnen(im); b = await bewegt(quelle); } finally { URL.revokeObjectURL(url); } } else { await quelle.decode(); s = zeichnen(quelle); }
  const da = L.find(x => x.s === s), x = { k: da ? da.k : u + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), u, s, b, z: Date.now() }; await sichern(x); return x;
}
/* Eingabefeld für die Sticker-Tastatur und zum Einfügen: ruft nimm(Datei oder Bild) auf */
export function lauschen(feld, nimm) {
  const aus = (ev, dt) => { const f = dt && [...dt.files].find(x => x.type.startsWith('image/')); if (!f) return; ev.preventDefault(); nimm(f); };
  feld.addEventListener('paste', ev => aus(ev, ev.clipboardData)); feld.addEventListener('drop', ev => aus(ev, ev.dataTransfer)); feld.addEventListener('beforeinput', ev => aus(ev, ev.dataTransfer));
  feld.addEventListener('input', () => { const im = feld.querySelector('img'); if (im) nimm(im); feld.replaceChildren(); });
}
