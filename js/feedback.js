/* Feedback: Wünsche, Probleme und Lob. Nur Prüfen, Sortieren und Texte, keine Oberfläche, kein Netz.
   Ein Beitrag: { u: wer, a: Art, t: Titel, x: Text, p: nur für den Betreiber, g: Version und Gerät, b: Bild dabei, s: Stand, r: Antwort, v: { uid: true }, at } */
export const ARTEN = { problem: ['🐞', 'Problem'], wunsch: ['💡', 'Wunsch'], lob: ['💛', 'Lob und Sonstiges'] };
export const STAND = { neu: 'Neu', geplant: 'Geplant', arbeit: 'In Arbeit', fertig: 'Erledigt', nein: 'Kommt nicht' };
const txt = (v, n) => String(v === undefined || v === null ? '' : v).slice(0, n), hat = (o, k) => Object.hasOwn(o, k);
export function sauber(d) {
  if (!d || !hat(ARTEN, d.a) || !txt(d.t, 80).trim()) return null; const v = d.v && typeof d.v === 'object' ? Object.keys(d.v) : [];
  return { id: d.id, u: txt(d.u, 128), a: d.a, t: txt(d.t, 80), x: txt(d.x, 1500), p: d.p !== false, g: txt(d.g, 120), b: d.b === true, s: hat(STAND, d.s) ? d.s : 'neu', r: txt(d.r, 1000), v, at: d.at && d.at.toMillis ? d.at.toMillis() : Number(d.at) || Date.now() };
}
export const offen = x => x.s !== 'fertig' && x.s !== 'nein';
/* Offenes zuerst, dann nach Stimmen, dann das Neueste */
export const sortiert = l => [...l].sort((a, b) => offen(b) - offen(a) || b.v.length - a.v.length || b.at - a.at);
export function geraet(ua, app) { const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android ' + ((/Android (\d+)/.exec(ua) || [])[1] || '') : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : 'anderes Gerät', m = /(SamsungBrowser|Firefox|FxiOS|CriOS|Edg|Chrome)\/(\d+)/.exec(ua), n = m ? `${{ SamsungBrowser: 'Samsung Internet', FxiOS: 'Firefox', CriOS: 'Chrome', Edg: 'Edge' }[m[1]] || m[1]} ${m[2]}` : 'Safari' + ((/Version\/(\d+)/.exec(ua) || [])[1] ? ' ' + /Version\/(\d+)/.exec(ua)[1] : ''); return `${os.trim()}, ${n}${app ? ', als App' : ''}`; }
/* Textliste zum Weitergeben, ohne Namen */
export const alsText = (l, tag) => l.map((x, i) => `${i + 1}. [${ARTEN[x.a][1]}, ${STAND[x.s]}, ${x.v.length} Stimmen${x.p ? ', privat' : ''}] ${x.t}\n${x.x ? `   ${x.x.replace(/\n/g, '\n   ')}\n` : ''}   ${tag(x.at)}${x.g ? `, ${x.g}` : ''}${x.b ? ', mit Bild' : ''}${x.r ? `\n   Antwort: ${x.r.replace(/\n/g, '\n   ')}` : ''}`).join('\n\n');
