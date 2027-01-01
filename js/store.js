/* Einzige Stelle, die mit Firebase spricht. */
import * as F from '../vendor/firebase.js';
import { FIREBASE } from './config.js';

const app = F.initializeApp(FIREBASE);
const auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence], popupRedirectResolver: F.browserPopupRedirectResolver });
auth.languageCode = 'de';
const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
const ref = (...p) => F.doc(db, ...p), uid = () => auth.currentUser.uid;
const pair = (a, b) => (a < b ? a + '_' + b : b + '_' + a);
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';                 // 32 Zeichen, ohne 0/O und 1/I
export const code = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => ABC[b & 31]).join('');

export const onUser = cb => F.onAuthStateChanged(auth, u => cb(u && { uid: u.uid, email: u.email, google: u.providerData.some(p => p.providerId === 'google.com') }));
export const register = (m, p) => F.createUserWithEmailAndPassword(auth, m, p);
export const login = (m, p) => F.signInWithEmailAndPassword(auth, m, p);
export const google = () => F.signInWithPopup(auth, new F.GoogleAuthProvider());
export const reset = m => F.sendPasswordResetEmail(auth, m);
async function forget() { await F.terminate(db).catch(() => {}); await F.clearIndexedDbPersistence(db).catch(() => {}); location.reload(); }   // lokalen Zwischenspeicher löschen
export async function logout() { await F.signOut(auth); await forget(); }

export async function member() { const s = await F.getDoc(ref('members', uid())); return s.exists() ? s.data() : null; }
export async function join(inv, name, icon) {
  let role = 'member';
  const attempt = r => { const b = F.writeBatch(db); b.update(ref('invites', inv), { usedBy: uid() }); b.set(ref('members', uid()), { invite: inv, role: r, at: F.serverTimestamp() }); return b.commit(); };
  try { await attempt(role); } catch (e) { if (e.code !== 'permission-denied') throw e; role = 'admin'; await attempt(role); }
  await createProfile(name, icon); return role;
}
export function createProfile(name, icon) { const c = code(8), b = F.writeBatch(db); b.set(ref('codes', c), { uid: uid() }); b.set(ref('profiles', uid()), { name, icon, code: c }); return b.commit(); }
export const saveProfile = p => F.setDoc(ref('profiles', uid()), p);

/* cb(Daten oder null, stammt aus dem Zwischenspeicher). Fehlt ein Dokument schon im Zwischenspeicher, meldet Firestore die Bestätigung
   vom Server nicht von selbst. Dann fragt ein zweiter Zuhörer nach, sonst wartet die App bei neuen Konten für immer. */
function sub(r, cb, err = () => {}) {
  let zwei = null, da = false; const ende = () => { if (zwei) { zwei(); zwei = null; } };
  const eins = F.onSnapshot(r, s => {
    da = s.exists(); const cache = s.metadata.fromCache; if (da || !cache) ende();
    else if (!zwei) zwei = F.onSnapshot(r, { includeMetadataChanges: true }, q => { if (q.metadata.fromCache) return; setTimeout(ende); if (!q.exists() && !da) cb(null, false); }, () => ende());
    cb(da ? s.data() : null, cache);
  }, err);
  return () => { ende(); eins(); };
}
export const watchProfile = (u, cb, err) => sub(ref('profiles', u), cb, err);
export const watchYear = (u, y, cb, err) => sub(ref('years', u, 'y', String(y)), cb, err);
const mineIn = c => F.query(F.collection(db, c), F.where('users', 'array-contains', uid()));
export const watchFriends = (cb, err) => F.onSnapshot(mineIn('friends'), s => cb(s.docs.map(d => d.data())), err || (() => {}));

/* Zusatzdaten: Geburtstag, Käufe, Läufe, Ergebnisse; lesbar nur für bestätigte Freunde */
export const watchExtras = (u, cb, err) => sub(ref('extras', u), cb, err);
export const saveExtras = patch => F.setDoc(ref('extras', uid()), patch, { merge: true });
export const dropRace = id => F.updateDoc(ref('extras', uid()), { [`races.${id}`]: F.deleteField() });

/* Vitrine: der Auszug, den Freunde sehen; Pinnwand: Kommentare am Profil */
export const watchVitrine = (u, cb, err) => sub(ref('vitrine', u), cb, err);
export const saveVitrine = v => F.setDoc(ref('vitrine', uid()), v);
const wand = u => F.collection(db, 'kommentare', u, 'k');
export const watchKomm = (u, cb, err) => F.onSnapshot(wand(u), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), err);
const wandBild = (u, id) => F.doc(db, 'kommentare', u, 'g', id);
export function saveKomm(u, k, bild) { const id = code(16), b = F.writeBatch(db); b.set(F.doc(wand(u), id), { ...k, von: uid(), at: F.serverTimestamp() }); if (bild) b.set(wandBild(u, id), { b: bild, von: uid() }); return b.commit(); }
export function dropKomm(u, id, bild) { const b = F.writeBatch(db); b.delete(F.doc(wand(u), id)); if (bild) b.delete(wandBild(u, id)); return b.commit(); }
export const fullKomm = async (u, id) => { const d = await F.getDoc(wandBild(u, id)); return d.exists() ? d.data().b : ''; };

/* Fotos: für einen selbst, mit o = true auch für Freunde; f = Vorschau mit Beschriftung, g = Bild */
const fotos = (art, u = uid()) => F.collection(db, 'fotos', u, art);
export const watchFotos = (cb, err) => F.onSnapshot(fotos('f'), { includeMetadataChanges: true }, s => cb(s.docs.map(d => ({ id: d.id, ...d.data() })), s.metadata.fromCache), err);
export function saveFoto(id, kopf, bild) { const b = F.writeBatch(db); b.set(F.doc(fotos('f'), id), kopf); b.set(F.doc(fotos('g'), id), { b: bild, ...(kopf.o && { o: true }) }); return b.commit(); }
export const fremdeFotos = async u => (await F.getDocs(F.query(fotos('f', u), F.where('o', '==', true)))).docs.map(d => ({ id: d.id, ...d.data() }));
export const fullFoto = async (id, u) => { const d = await F.getDoc(F.doc(fotos('g', u), id)); return d.exists() ? d.data().b : ''; };
export const dropFoto = id => { const b = F.writeBatch(db); b.delete(F.doc(fotos('f'), id)); b.delete(F.doc(fotos('g'), id)); return b.commit(); };

/* Gemeinsame Challenges: jeder schreibt nur seinen eigenen Beitrag unter p.<uid> */
export const watchGroups = (cb, err) => F.onSnapshot(mineIn('gruppen'), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), err || (() => {}));
export const createGroup = (g, me) => F.setDoc(ref('gruppen', code(16)), { ...g, von: uid(), users: [uid(), ...g.users.filter(u => u !== uid())], at: F.serverTimestamp(), p: { [uid()]: me } });
export const syncGroup = (id, me) => F.updateDoc(ref('gruppen', id), { [`p.${uid()}`]: me });
export const leaveGroup = (id, users) => F.updateDoc(ref('gruppen', id), { users: users.filter(u => u !== uid()), [`p.${uid()}`]: F.deleteField() });
export const dropGroup = id => F.deleteDoc(ref('gruppen', id));

/* Feedback: öffentliche Beiträge und die eigenen, als Admin alle */
const fb = F.collection(db, 'feedback'), fbBild = id => F.doc(db, 'feedback', id, 'bild', '1');
export async function feedback(alle) {
  const l = await Promise.all((alle ? [fb] : [F.query(fb, F.where('p', '==', false)), F.query(fb, F.where('u', '==', uid()))]).map(q => F.getDocs(q))), m = new Map();
  for (const s of l) s.forEach(d => m.set(d.id, { id: d.id, ...d.data() })); return [...m.values()];
}
export async function saveFeedback(x, bild) { const id = code(16), b = F.writeBatch(db); b.set(F.doc(fb, id), { ...x, u: uid(), b: !!bild, s: 'neu', r: '', v: {}, at: F.serverTimestamp() }); if (bild) b.set(fbBild(id), { b: bild }); await b.commit(); return id; }
export const voteFeedback = (id, an) => F.updateDoc(F.doc(fb, id), { [`v.${uid()}`]: an ? true : F.deleteField() });
export const replyFeedback = (id, s, r) => F.updateDoc(F.doc(fb, id), { s, r });
export const fullFeedback = async id => { const d = await F.getDoc(fbBild(id)); return d.exists() ? d.data().b : ''; };
export function dropFeedback(id, bild) { const b = F.writeBatch(db); if (bild) b.delete(fbBild(id)); b.delete(F.doc(fb, id)); return b.commit(); }

export const saveEntry = (y, id, e) => F.setDoc(ref('years', uid(), 'y', String(y)), { e: { [id]: e } }, { mergeFields: [`e.${id}`] });
export const dropEntry = (y, id) => F.updateDoc(ref('years', uid(), 'y', String(y)), { [`e.${id}`]: F.deleteField() });
export const saveGoals = (y, goals) => F.setDoc(ref('years', uid(), 'y', String(y)), { goals }, { mergeFields: ['goals'] });

export async function befriend(c) {
  const s = await F.getDocFromServer(ref('codes', c)); if (!s.exists()) throw { code: 'app/kein-code' };
  const o = s.data().uid; if (o === uid()) throw { code: 'app/selbst' };
  await F.setDoc(ref('friends', pair(uid(), o)), { users: [uid(), o].sort(), from: uid(), status: 'offen', at: F.serverTimestamp() });
}
export const accept = o => F.updateDoc(ref('friends', pair(uid(), o)), { status: 'ok' });
export const unfriend = o => F.deleteDoc(ref('friends', pair(uid(), o)));

export async function invite(note) { const c = code(16); await F.setDoc(ref('invites', c), { role: 'member', by: uid(), at: F.serverTimestamp(), exp: F.Timestamp.fromMillis(Date.now() + 14 * 864e5), usedBy: null, note }); return c; }
export const invites = async () => (await F.getDocs(F.collection(db, 'invites'))).docs.map(d => ({ code: d.id, note: d.data().note || '', used: !!d.data().usedBy, exp: d.data().exp.toMillis() }));
export const dropInvite = c => F.deleteDoc(ref('invites', c));

export async function exportAll() {
  const ys = await F.getDocs(F.collection(db, 'years', uid(), 'y')), p = await F.getDoc(ref('profiles', uid())), x = await F.getDoc(ref('extras', uid())), gs = await F.getDocs(mineIn('gruppen')), fbs = await F.getDocs(F.query(fb, F.where('u', '==', uid()))).catch(() => ({ docs: [] }));
  return { exportiert: new Date().toISOString(), email: auth.currentUser.email, profil: p.data() || null, extras: x.data() || null, feedback: fbs.docs.map(d => { const q = d.data(); return { art: q.a, titel: q.t, text: q.x, geraet: q.g, stand: q.s, antwort: q.r }; }), gemeinsam: gs.docs.map(d => ({ titel: d.data().titel, start: d.data().start, ende: d.data().ende, beitrag: (d.data().p || {})[uid()] || null })), jahre: Object.fromEntries(ys.docs.map(d => [d.id, d.data()])) };
}
/* Konto samt allen Daten löschen; vorher neu ausweisen */
export async function wipe(password, danach) {
  const u = auth.currentUser;
  if (password) await F.reauthenticateWithCredential(u, F.EmailAuthProvider.credential(u.email, password)); else await F.reauthenticateWithPopup(u, new F.GoogleAuthProvider());
  const refs = [], ys = await F.getDocs(F.collection(db, 'years', u.uid, 'y')); ys.forEach(d => refs.push(d.ref));
  const fr = await F.getDocs(mineIn('friends')); fr.forEach(d => refs.push(d.ref));
  const still = async f => { try { await f(); } catch (e) { if (e.code !== 'permission-denied') throw e; } };                   // Regeln dafür noch nicht eingerichtet
  await still(async () => (await F.getDocs(wand(u.uid))).forEach(d => { refs.push(d.ref); if (d.data().v) refs.push(wandBild(u.uid, d.id)); }));
  for (const d of fr.docs) { const o = d.data().users.find(x => x !== u.uid); await still(async () => (await F.getDocs(F.query(wand(o), F.where('von', '==', u.uid)))).forEach(k => { refs.push(k.ref); if (k.data().v) refs.push(wandBild(o, k.id)); })); }
  await still(async () => { if ((await F.getDoc(ref('vitrine', u.uid))).exists()) refs.push(ref('vitrine', u.uid)); });
  for (const d of (await F.getDocs(mineIn('gruppen'))).docs) { if (d.data().von === u.uid) refs.push(d.ref); else await leaveGroup(d.id, d.data().users); }
  await still(async () => (await F.getDocs(fotos('f'))).forEach(d => refs.push(d.ref, F.doc(fotos('g'), d.id))));
  await still(async () => { for (const x of await feedback(false)) if (x.u === u.uid) { if (x.b) refs.push(fbBild(x.id)); refs.push(F.doc(fb, x.id)); } else if (x.v && x.v[u.uid]) await voteFeedback(x.id, false); });
  refs.push(ref('extras', u.uid));
  const p = await F.getDoc(ref('profiles', u.uid));
  if (p.exists()) { refs.push(ref('codes', p.data().code)); refs.push(p.ref); }
  refs.push(ref('members', u.uid));
  for (let i = 0; i < refs.length; i += 400) { const b = F.writeBatch(db); refs.slice(i, i + 400).forEach(r => b.delete(r)); await b.commit(); }
  await F.deleteUser(u); if (danach) await danach(); await forget();
}
