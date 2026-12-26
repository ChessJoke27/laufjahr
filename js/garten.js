/* Garten: säen, gießen, ernten, ausbauen. Nur Rechnen, keine Oberfläche, kein Netz.
   Wasser gibt es jeden Tag ein wenig und mehr mit jedem Kilometer. Nichts verwelkt: Wer Pause macht, verliert nichts.
   Gespeichert unter mi.H = { f: { 0: 'pflanze|gesät (ms)|Wasser' }, g: { gebäude: Stufe }, n: Beete, a: ausgegeben, e: eingenommen,
   w: 'Tag|verbrauchtes Wasser', p: 'Tag|Zahl der Päckchen', h: Zeitpunkt der letzten Honigernte }. Einnahmen zählen nicht für die Stufe. */
import { validDate } from './core.js';
import { gewichtet } from './missionen.js';

/* Kennung: [Name, Saatgut, Stunden, Wasser, Ertrag, Text]; beim Klee ist der Ertrag Glückssache */
export const PFLANZEN = {
  moehre: ['Möhren', 2, 4, 1, 5, 'Schnell und genügsam.'], beere: ['Erdbeeren', 5, 10, 2, 11, 'Über Nacht reif.'], sonne: ['Sonnenblumen', 8, 20, 3, 17, 'Ein Tag Geduld.'], klee: ['Glücksklee', 10, 24, 4, 0, 'Bringt mal wenig, mal ein Vermögen.'],
  kuerbis: ['Kürbisse', 15, 48, 6, 33, 'Zwei Tage, dafür kräftig.'], wein: ['Weintrauben', 25, 72, 9, 53, 'Gut Ding will Weile haben.'], kristall: ['Kristallblume', 50, 120, 13, 96, 'Selten und kostbar.'], baum: ['Talerbaum', 100, 168, 18, 165, 'Wächst eine Woche lang.']
};
const AB_BEET = { moehre: 0, beere: 0, sonne: 0, klee: 3, kuerbis: 3, wein: 4, kristall: 5, baum: 6 };          // so viele Beete braucht man dafür
export const KLEE = [[44, 6], [30, 15], [17, 30], [7, 70], [2, 220]];
/* Kennung: [Name, Preise, Wirkung je Stufe als Text] */
export const BAUTEN = {
  brunnen: ['Brunnen', [80, 240, 520], n => `${n} Wasser mehr am Tag`], kompost: ['Kompost', [90, 260, 560], n => `${n * 10} % mehr Ertrag`],
  haus: ['Glashaus', [70, 210, 450], n => `Alles wächst ${n * 15} % schneller`], bienen: ['Bienen', [110, 300, 640], n => `${n * 2} Taler Honig am Tag`]
};
const BEETE = [30, 70, 130, 220, 340, 500]; export const MAXBEETE = 2 + BEETE.length, GRUND = 2, KMWASSER = 6;
export const beetPreis = n => BEETE[n - 2] || 0;
const PAKET = [[58, 4], [28, 7], [11, 13], [2.6, 35], [.4, 100]];

const ganz = (v, hi) => { const x = Math.round(Number(v)); return x > 0 && x <= hi ? x : 0; }, paar = v => { const [d, n] = String(v || '').split('|'); return validDate(d) ? { d, n: ganz(n, 1e5) } : { d: '', n: 0 }; };
export function sauber(h) {
  h = h && typeof h === 'object' ? h : {}; const n = Math.min(MAXBEETE, Math.max(2, ganz(h.n, 99))), f = [], g = {};
  for (let i = 0; i < n; i++) { const [p, ts, w] = String((h.f || {})[i] || '').split('|'); f.push(Object.hasOwn(PFLANZEN, p) && ganz(ts, 1e14) ? { p, ts: +ts, w: Math.min(ganz(w, 99), PFLANZEN[p][3]) } : null); }
  for (const k of Object.keys(BAUTEN)) g[k] = Math.min(3, ganz((h.g || {})[k], 3));
  return { f, g, n, a: ganz(h.a, 1e7), e: ganz(h.e, 1e7), w: paar(h.w), p: paar(h.p), h: ganz(h.h, 1e14) };
}
/* Wasser heute: Grundmenge + Brunnen + 1 je Kilometer (Rad: je 4 km) */
export const wasser = (H, tag, km) => { const voll = GRUND + H.g.brunnen + Math.min(KMWASSER, Math.floor(km + 1e-6)); return { voll, da: Math.max(0, voll - (H.w.d === tag ? H.w.n : 0)) }; };
export const kmVon = l => l.reduce((a, e) => a + (e.a === 'bike' ? e.k / 4 : e.a === 'rest' ? 0 : e.k), 0);
export const dauer = (H, p) => PFLANZEN[p][2] * 36e5 * (1 - H.g.haus * .15), ertrag = (H, p) => Math.round(PFLANZEN[p][4] * (1 + H.g.kompost * .1));
/* Stand eines Beetes: zeit und wasser je 0…1, bild 0 Keim, 1 halb, 2 reif */
export function stand(H, b, jetzt) {
  const d = dauer(H, b.p), rest = Math.max(0, b.ts + d - jetzt), durst = PFLANZEN[b.p][3] - b.w, zeit = 1 - rest / d, nass = b.w / PFLANZEN[b.p][3], reif = !rest && !durst; return { rest, durst, zeit, nass, reif, bild: reif ? 2 : Math.min(zeit, nass) >= .4 ? 1 : 0 };
}
export const honig = (H, jetzt) => (H.g.bienen && H.h ? Math.min(3, Math.floor((jetzt - H.h) / 864e5 * 4) / 4) * H.g.bienen * 2 | 0 : 0);     // sammelt höchstens drei Tage
export const offen = (H, p) => H.n >= AB_BEET[p], braucht = p => AB_BEET[p];
/* dreh = Funktion, die Gewichte verändert (siehe ui.js) */
export const kleeErnte = (H, rnd, dreh = w => w) => { const r = gewichtet(dreh(KLEE.map(x => x[0])), rnd()); return { r, p: Math.round(KLEE[r][1] * (1 + H.g.kompost * .1)) }; };
export const paeckchen = (H, tag) => ({ da: H.p.d !== tag, nr: H.p.n + 1, gross: (H.p.n + 1) % 7 === 0, bis: 7 - H.p.n % 7 });
export const oeffne = (H, tag, rnd, dreh = w => w) => { const r = gewichtet(dreh(PAKET.map(x => x[0])), rnd()), q = paeckchen(H, tag); return { r, p: PAKET[r][1] * (q.gross ? 3 : 1), gross: q.gross }; };
/* Kurzstand für die Startseite */
export const lage = (H, tag, km, jetzt) => { const s = H.f.filter(Boolean).map(b => stand(H, b, jetzt)); return { reif: s.filter(x => x.reif).length, durst: s.some(x => x.durst) && wasser(H, tag, km).da > 0, leer: H.f.some(b => !b), post: paeckchen(H, tag).da, honig: honig(H, jetzt), naechste: Math.min(...s.filter(x => !x.reif && !x.durst).map(x => x.rest), Infinity) }; };
