/* Kisten aus dem Laden: fünf Arten in drei Preisstufen. Nur Rechnen, keine Oberfläche, kein Netz.
   Erst wird die Seltenheit gezogen, dann ein Stück daraus, das dir noch fehlt. Doppelte gibt es nicht.
   Was gezogen ist, steht unter Geschenke (mi.G), der Preis im Kistenbuch (mi.K). Gewonnene Taler zählen nicht für die Stufe. */
import { SAMMLUNG, gewichtet } from './missionen.js';
import { LADEN, locked } from './lohn.js';
import { BANNER } from './banner.js';

export const ARTEN = {
  titel: ['Titel', 'Für den Platz neben deinem Namen. 30 der 42 Titel gibt es nur aus Kisten.', ['Lederetui', 'Silberetui', 'Kronetui'], [40, 75, 140]],
  banner: ['Banner', 'Banner für dein Profil, vom Straßenkreidebild bis zum Weltenbaum.', ['Bilderköcher', 'Galerieköcher', 'Königsköcher'], [80, 150, 260]],
  fell: ['Felle und Effekte', 'Für deine Begleiter. Beides gibt es nirgends zu kaufen.', ['Nestei', 'Frostei', 'Sternenei'], [50, 100, 180]],
  taler: ['Taler', 'Du setzt Taler ein und bekommst mal mehr, mal weniger zurück.', ['Holztruhe', 'Silbertruhe', 'Drachentruhe'], [20, 50, 120]],
  mix: ['Gemischt', 'Alles ist möglich: Titel, Banner, Felle, Effekte, Rahmen, Spuren, Begleiter oder Taler.', ['Rätselwürfel', 'Kristallwürfel', 'Chaoswürfel'], [70, 140, 250]]
};
export const GRAD = ['Einfach', 'Edel', 'Königlich'];
/* Gewichte je Seltenheit: gewöhnlich, selten, episch, legendär, mythisch */
const GEWICHT = [[58, 28, 11, 2.6, .4], [25, 38, 25, 9.5, 2.5], [0, 22, 44, 25, 9]];
const TALER = [[10, 20, 40, 100, 300], [20, 35, 55, 110, 250], [0, 60, 95, 150, 280]], TROST = [[20, 35, 70, 150, 400], [30, 50, 90, 200, 500], [0, 80, 140, 280, 700]];
export const TAGESLIMIT = 3;                                                  // Talerkisten je Tag
export const KISTEN = Object.entries(ARTEN).flatMap(([art, [, x, namen, preise]]) => namen.map((t, g) => ({ id: art + g, art, g, t, p: preise[g], x })));
export const KBY = Object.assign(Object.create(null), Object.fromEntries(KISTEN.map(k => [k.id, k])));
/* Seltenheit: Stücke aus der Sammlung haben eine eigene, alles andere richtet sich nach dem Ladenpreis */
const GRENZEN = { titel: [30, 60, 90, 240], sonst: [80, 180, 300, 480] };
export const rang = q => { if (q.r !== undefined && q.samm) return q.r; const i = (GRENZEN[q.k] || GRENZEN.sonst).findIndex(z => q.p <= z); return i < 0 ? 4 : i; };
const ALLES = [...SAMMLUNG, ...LADEN.filter(q => q.k !== 'extra'), ...BANNER.filter(b => b.k)];
const PASST = { titel: q => q.k === 'titel', banner: q => q.k === 'banner', fell: q => q.k === 'skin' || q.k === 'fx', taler: () => false, mix: () => true };
/* was noch drin sein kann: alles, was dir fehlt und was du schon tragen darfst */
export const inhalt = (K, X, lvl) => ALLES.filter(q => PASST[K.art](q) && !X.kauf[q.id] && !locked(q, X, lvl)).map(q => ({ q, r: rang(q) }));
export const gesamt = K => ALLES.filter(PASST[K.art]).length;
const mitTalern = K => K.art === 'taler' || K.art === 'mix';
const gewichte = (K, P) => GEWICHT[K.g].map((w, r) => (mitTalern(K) || P.some(x => x.r === r) ? w : 0));
/* In der königlichen Kiste gibt es nichts Gewöhnliches. Fehlt dir nur noch das, zählt es trotzdem. */
const gueltig = (K, P) => { const w = gewichte(K, P); return w.some(x => x) || !P.length ? w : [1, 0, 0, 0, 0]; };
export const leer = (K, P) => !mitTalern(K) && !P.length;
export const chance = (K, P, r) => { const w = gueltig(K, P), s = w.reduce((a, b) => a + b, 0); return s ? w[r] / s * 100 : 0; };
export const betrag = (K, r) => (K.art === 'taler' ? TALER : TROST)[K.g][r];
/* Ergebnis: { r, q } für ein Stück, { r, p } für Taler */
export function ziehe(K, P, rnd, dreh = w => w) {
  if (leer(K, P)) return null; const r = gewichtet(dreh(gueltig(K, P)), rnd()), l = P.filter(x => x.r === r); if (K.art === 'taler') return { r, p: betrag(K, r) };
  if (K.art !== 'mix') return { r, q: l[Math.floor(rnd() * l.length)].q };
  const g = [...new Set(l.map(x => x.q.k)), 'taler'], k = g[Math.floor(rnd() * g.length)]; if (k === 'taler') return { r, p: betrag(K, r) };
  const m = l.filter(x => x.q.k === k); return { r, q: m[Math.floor(rnd() * m.length)].q };
}
/* Eintrag für das Kistenbuch; alt = Stand des Tages */
export const buche = (K, x, alt = {}) => ({ a: (alt.a || 0) + K.p, g: (alt.g || 0) + (x.p || 0), n: (alt.n || 0) + (K.art === 'taler' ? 1 : 0) });
