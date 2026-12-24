/* Updates: vergleicht die laufende Version mit der veröffentlichten und lädt bei Bedarf alles frisch */
import { VERSION } from './version.js';
let last = 0, running = false;
export const state = { next: null, at: null };

/* liefert 'neu', 'aktuell' oder wirft bei fehlender Verbindung */
export async function check() {
  last = Date.now();
  const r = await fetch(`js/version.js?check=${last}`, { cache: 'no-store' }); if (!r.ok) throw new Error('offline');
  const m = /VERSION = '([\d.]{1,12})'/.exec(await r.text()); if (!m) throw new Error('offline');
  state.at = new Date(); state.next = m[1] !== VERSION ? m[1] : null; return state.next ? 'neu' : 'aktuell';
}
/* Alle App-Dateien am Zwischenspeicher vorbei holen, dann neu starten. Ohne Netz bleibt alles, wie es ist. */
export async function apply() {
  if (running) return; running = true;
  try {
    await check();                                                          // meldet sich ohne Netz sofort
    const own = performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(new URL('.', location.href).href) && !u.includes('check='));
    const rs = await Promise.all([...new Set([location.pathname, new URL('js/version.js', location.href).href, ...own])].map(u => fetch(u, { cache: 'reload' }))); if (rs.some(r => !r.ok)) throw new Error('offline');
    if (state.next && !(await rs[1].text()).includes(`'${state.next}'`)) throw new Error('unvollständig');   // Verteilung läuft noch
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg) await reg.update().catch(() => {});
    location.reload();
  } catch (e) { running = false; throw e; }
}
/* Selbst starten: höchstens ein Versuch je neuer Version in zehn Minuten, damit nie eine Schleife entsteht */
function mayAuto() {
  try { const o = JSON.parse(sessionStorage.getItem('update') || '{}'); if (o.v === state.next && Date.now() - o.t < 6e5) return false; sessionStorage.setItem('update', JSON.stringify({ v: state.next, t: Date.now() })); return true; } catch (_) { return false; }
}
export function auto({ busy, found }) {
  const go = async calm => { try { if (await check() !== 'neu') return; if (calm && !busy() && mayAuto()) await apply(); else found(); } catch (_) { /* offline: später wieder */ } };
  go(true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - last > 12e4) go(true); });
  setInterval(() => { if (!document.hidden) go(false); }, 18e5);
}
/* einmalig nach einem Update: true */
export function justUpdated() { try { const o = localStorage.getItem('version'); localStorage.setItem('version', VERSION); return !!o && o !== VERSION; } catch (_) { return false; } }
