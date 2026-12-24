/* Landschaft auf der Startseite: passt sich Jahreszeit und Feiertagen an. Wenige, ruhige Farben je Bild. */
import { easter, addDays, pad } from './core.js';

const H = 250;
/* s: Himmel oben/unten, h: Hügel hinten/mitte/vorn, t: Baumfarben, w: Weg, n: Nacht, f: was fällt oder schwebt */
const P = {
  winter: { t0: 'Winter', s: ['#b9cbdb', '#e9eff4'], h: ['#a9bccb', '#cbd8e2', '#f3f7fa'], t: ['#54707a'], w: '#3f5a6b', f: 'snow', k: 'fir' },
  vorfr: { t0: 'Vorfrühling', s: ['#c3d3d9', '#f0eee4'], h: ['#a8bbb2', '#94aa98', '#7f9a83'], t: ['#6f8a74'], w: '#fff', f: '', k: 'bud' },
  fruehling: { t0: 'Frühling', s: ['#bcd6df', '#f6f0e6'], h: ['#a5c2b4', '#8bb197', '#739f80'], t: ['#e3b4bd', '#d79fab', '#edd0d4'], w: '#fff', f: 'petal', k: 'round' },
  sommer: { t0: 'Sommer', s: ['#9cc4d6', '#f3ead2'], h: ['#8db09f', '#6d9a80', '#54826a'], t: ['#3e6b57', '#4a7862'], w: '#fff', f: 'cloud', k: 'round' },
  herbst: { t0: 'Herbst', s: ['#d8c3ac', '#f5eadb'], h: ['#c4a98e', '#ab8464', '#87654a'], t: ['#b2683f', '#c58d52', '#8d4f38'], w: '#fff', f: 'leaf', k: 'round' },
  nebel: { t0: 'November', s: ['#b4babf', '#e2e1dd'], h: ['#a9afb1', '#8f9797', '#747d7b'], t: ['#525b5b'], w: '#fff', f: 'fog', k: 'bare' },
  advent: { t0: 'Advent', s: ['#3a4a68', '#a58f98'], h: ['#6d7a93', '#9aa5b8', '#dfe5ec'], t: ['#33505a'], w: '#33415c', n: 1, f: 'snow', k: 'fir', x: 'lights' },
  weihnachten: { t0: 'Weihnachten', s: ['#141f38', '#41577a'], h: ['#4d6382', '#8296b0', '#d9e2ec'], t: ['#25454a'], w: '#33415c', n: 1, f: 'snow', k: 'fir', x: 'xmas', g: 'Frohe Weihnachten' },
  silvester: { t0: 'Silvester und Neujahr', s: ['#10172c', '#38446b'], h: ['#29345a', '#5d6b8c', '#cdd6e3'], t: ['#25454a'], w: '#33415c', n: 1, f: '', k: 'fir', x: 'fire', g: 'Guten Rutsch' },
  valentin: { t0: 'Valentinstag', s: ['#c9a7b2', '#f3e2dd'], h: ['#b795a2', '#d3b6be', '#f4e9ea'], t: ['#7d5a69'], w: '#7d5a69', f: 'heart', k: 'round', g: 'Alles Liebe zum Valentinstag' },
  karneval: { t0: 'Karneval', s: ['#b8c9d6', '#f1ece0'], h: ['#a9b8b4', '#94a89a', '#7c947f'], t: ['#6b8470'], w: '#fff', f: 'confetti', k: 'bud', x: 'bunting', g: 'Viel Spaß beim Karneval' },
  ostern: { t0: 'Ostern', s: ['#bfd8de', '#f8f1e2'], h: ['#abc6b4', '#90b598', '#78a480'], t: ['#e3b4bd', '#edd0d4', '#d79fab'], w: '#fff', f: 'petal', k: 'round', x: 'eggs', g: 'Frohe Ostern' },
  mai: { t0: 'Maifeiertag', s: ['#b3d2de', '#f5efdf'], h: ['#9fc0ae', '#82ad8f', '#699877'], t: ['#5d8d6e', '#e3b4bd'], w: '#fff', f: 'petal', k: 'round', x: 'pole', g: 'Schönen 1. Mai' },
  mittsommer: { t0: 'Mittsommer', s: ['#54658a', '#e3b18f'], h: ['#6b7788', '#4b655f', '#33504a'], t: ['#263f3b'], w: '#f0dcc0', n: 1, f: 'glow', k: 'round', x: 'bonfire', g: 'Schönen Sommeranfang' },
  halloween: { t0: 'Halloween', s: ['#2b2740', '#a8674f'], h: ['#5a4358', '#3f3148', '#2a2236'], t: ['#1a1524'], w: '#e0b48a', n: 1, f: '', k: 'bare', x: 'spook', g: 'Happy Halloween' },
  martin: { t0: 'Sankt Martin', s: ['#1f2742', '#5f5a78'], h: ['#474a68', '#383b56', '#282b42'], t: ['#1b1e30'], w: '#e8cfa0', n: 1, f: '', k: 'bare', x: 'lantern', g: 'Schönen Martinstag' }
};
export const SCENES = Object.keys(P), sceneName = k => P[k].t0, greeting = (k, d) => (k === 'silvester' && d.slice(5) === '01-01' ? 'Frohes neues Jahr' : P[k].g || '');

export function sceneOf(d) {                                                  // d = JJJJ-MM-TT
  const y = +d.slice(0, 4), md = d.slice(5), e = easter(y), is = (a, b) => d >= addDays(e, a) && d <= addDays(e, b), m = +md.slice(0, 2);
  if (md >= '12-24' && md <= '12-26') return 'weihnachten';
  if (md === '12-31' || md === '01-01') return 'silvester';
  if (is(-2, 1)) return 'ostern';
  if (is(-52, -47)) return 'karneval';
  if (md === '02-14') return 'valentin';
  if (md === '05-01') return 'mai';
  if (md >= '06-20' && md <= '06-22') return 'mittsommer';
  if (md >= '10-30' && md <= '10-31') return 'halloween';
  if (md === '11-11') return 'martin';
  if (m === 12 && md < '12-24') return 'advent';
  return ['winter', 'winter', 'vorfr', 'fruehling', 'fruehling', 'sommer', 'sommer', 'sommer', 'herbst', 'herbst', 'nebel', 'winter'][m - 1];
}

/* W = Breite; o = { me: {p, face}, plan, friends: [{p, face, name}] } mit Anteilen 0..1; face(x, y, r) liefert SVG */
export function draw(key, W, o = {}) {
  const c = P[key], id = 's' + key + W, y = x => 178 + Math.sin(x / W * 5.2 + .5) * 12, y2 = x => 146 + Math.sin(x / W * 7 + 2) * 13, y3 = x => 118 + Math.sin(x / W * 6 + 4.2) * 16;
  let r = key.length * 7 + key.charCodeAt(0); const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const hill = (f, col) => { let d = `M0 ${H}V${f(0).toFixed(1)}`; for (let x = 8; x <= W + 8; x += 8) d += `L${x} ${f(x).toFixed(1)}`; return `<path d="${d}V${H}z" fill="${col}"/>`; };
  const snow = c.f === 'snow' || key === 'silvester';
  const tree = (x, b, h, col, k = c.k) => k === 'fir' ? `<path d="M${x} ${b - h}l${h * .3} ${h * .92}h${-h * .6}z" fill="${col}"/>${snow ? `<path d="M${x} ${b - h}l${h * .13} ${h * .4}l${-h * .07} ${-h * .05}l${-h * .06} ${h * .08}l${-h * .06} ${-h * .08}l${-h * .07} ${h * .05}z" fill="#fff" opacity=".85"/>` : ''}`
    : k === 'round' ? `<path d="M${x} ${b}v${-h * .5}" stroke="#5b4a40" stroke-width="2.5"/><circle cx="${x}" cy="${b - h * .68}" r="${h * .32}" fill="${col}"/>`
    : `<g stroke="${k === 'bud' ? '#6a5a4e' : col}" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M${x} ${b}v${-h * .9}M${x} ${b - h * .4}l${h * .22} ${-h * .28}M${x} ${b - h * .5}l${-h * .2} ${-h * .26}M${x} ${b - h * .68}l${h * .13} ${-h * .2}"/></g>${k === 'bud' ? [[.22, .7], [-.2, .78], [.13, .9], [0, .95]].map(([a, q]) => `<circle cx="${x + h * a}" cy="${b - h * q}" r="2.6" fill="#a9bd8c"/>`).join('') : ''}`;
  let g = `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${c.s[0]}"/><stop offset=".72" stop-color="${c.s[1]}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
  if (c.n) for (let i = 0; i < 26; i++) g += `<circle class="tw" style="animation-delay:-${(rnd() * 4).toFixed(1)}s" cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * 96).toFixed(0)}" r="${(.7 + rnd()).toFixed(1)}" fill="#fff"/>`;
  const sx = W * .74;
  if (!['silvester', 'nebel', 'advent'].includes(key)) g += c.n ? `<circle cx="${sx}" cy="${key === 'mittsommer' ? 112 : 54}" r="${key === 'halloween' ? 30 : 21}" fill="${key === 'mittsommer' ? '#f6d5a6' : '#f1ead6'}"/>` : `<circle cx="${sx}" cy="58" r="42" fill="#fff" opacity=".28"/><circle cx="${sx}" cy="58" r="23" fill="${key === 'winter' ? '#fbf7ea' : '#f7e3ae'}"/>`;
  const cloud = (x, q, s, d) => `<g class="drift" style="animation-duration:${d}s" fill="#fff" opacity=".6"><ellipse cx="${x}" cy="${q}" rx="${30 * s}" ry="${8 * s}"/><circle cx="${x - 7 * s}" cy="${q - 6 * s}" r="${10 * s}"/><circle cx="${x + 9 * s}" cy="${q - 4 * s}" r="${7 * s}"/></g>`;
  if (!c.n && key !== 'nebel') g += cloud(W * .2, 48, 1, 17) + cloud(W * .5, 80, .75, 23) + (c.f === 'cloud' ? cloud(W * .9, 92, .8, 20) : '');
  if (c.x === 'fire') { const F = [[.17, 62, 34], [.42, 40, 26], [.62, 76, 30], [.86, 50, 36]]; F.forEach(([a, q, s], i) => { const col = ['#e9cf9a', '#c9d6ea', '#e0aaa5', '#e9cf9a'][i]; g += `<g transform="translate(${W * a} ${q})"><g class="fw" style="animation-delay:${-i * .85}s">${Array.from({ length: 14 }, (_, j) => { const w = j / 14 * 6.283, u = Math.cos(w), v = Math.sin(w); return `<path d="M${u * s * .4} ${v * s * .4}L${u * s} ${v * s}" stroke="${col}" stroke-width="2" stroke-linecap="round"/><circle cx="${u * s * 1.18}" cy="${v * s * 1.18}" r="1.6" fill="${col}"/>`; }).join('')}</g></g>`; }); }
  if (c.x === 'xmas') g += `<g class="sleigh" fill="#0f1729"><path d="M0 0q3 9 14 9h10q7 0 7 -8l-5 0q-2 4 -8 3q-3 -6 -10 -5z"/><circle cx="17" cy="-4" r="4"/>${[42, 58, 74].map(x => `<path d="M${x} 1h9l3 -5l3 1l-2 5v8h-2v-6h-8v6h-2z"/>`).join('')}<path d="M31 1H86" stroke="#0f1729" stroke-width=".8"/></g>`;
  g += hill(y3, c.h[0]);
  if (c.x === 'fire') for (let x = 6, i = 0; x < W; i++) { const w = 14 + rnd() * 16, h = 14 + rnd() * 30, b = y2(x) + 14; g += `<rect x="${x}" y="${b - h}" width="${w}" height="${h + 10}" fill="#1c2542"/>`; for (let q = 0; q < 3; q++) if (rnd() > .4) g += `<rect x="${x + 4 + (q % 2) * 6}" y="${b - h + 6 + q * 8}" width="3" height="4" fill="#ecd29a" opacity=".85"/>`; x += w + 2; }
  for (let i = 0; i < W / 34; i++) { const x = i * 34 + rnd() * 20; if (c.x !== 'fire') g += tree(x, y2(x) + 5, 15 + rnd() * 9, c.h[1] === '#f4e9ea' ? c.t[0] : c.t[i % c.t.length]).replace(/^/, '<g opacity=".45">') + '</g>'; }
  g += hill(y2, c.h[1]);
  if (c.f === 'fog') g += [104, 138, 166].map((q, i) => `<rect class="drift" style="animation-duration:${14 + i * 5}s" x="-60" y="${q}" width="${W + 120}" height="17" rx="8" fill="#fff" opacity=".22"/>`).join('');
  const n = Math.round(W / 46); for (let i = 0; i < n; i++) { const x = (i + .3 + rnd() * .5) * W / n; g += tree(x, y(x) + 3, 30 + rnd() * 20, c.t[i % c.t.length]); }
  if (c.x === 'xmas' || c.x === 'lights') {
    const x = W * .22, b = y(x) + 6, h = 84;
    if (c.x === 'xmas') { g += tree(x, b, h, '#1d3c3d'); for (let i = 0; i < 15; i++) { const q = .2 + i / 15 * .7, u = (rnd() - .5) * h * .55 * q; g += `<circle class="tw" style="animation-delay:-${(i * .37).toFixed(2)}s" cx="${x + u}" cy="${b - h + h * .92 * q}" r="2.3" fill="${i % 3 ? '#f2d79b' : '#cf8078'}"/>`; } g += `<path d="M${x} ${b - h - 11}l3 7l7.500.6l-5.700 5l1.800 7.400l-6.600-4l-6.600 4l1.800-7.400l-5.700-5l7.500-.6z" fill="#f2d79b"/>`; }
    const hx = W * .57, hb = y(hx) + 6; g += `<g transform="translate(${hx} ${hb})"><path d="M-21 0V-24H21V0z" fill="#5b4038"/><path d="M-28 -22L0 -46L28 -22z" fill="#eef3f8"/><path d="M12 -46h7v14h-7z" fill="#5b4038"/><rect class="tw" x="-13" y="-17" width="9" height="9" fill="#f2d79b"/><rect x="4" y="-16" width="9" height="16" fill="#3c2a26"/></g>`;
    if (c.x === 'lights') { let d = 'M0 14', L = ''; const k = Math.max(3, Math.round(W / 130)), w = W / k; for (let i = 0; i < k; i++) { d += `q${w / 2} 34 ${w} 0`; for (let j = 1; j < 7; j++) { const t = j / 7; L += `<circle class="tw" style="animation-delay:-${((i * 6 + j) * .43 % 4).toFixed(2)}s" cx="${i * w + w * t}" cy="${14 + 68 * t * (1 - t) + 4}" r="3" fill="#f2d79b"/>`; } } g += `<path d="${d}" fill="none" stroke="#24304a" stroke-width="1.5"/>${L}`; }
  }
  if (c.x === 'bunting') { const k = Math.round(W / 26); let d = 'M0 10', f = ''; for (let i = 0; i < k; i++) { const x = i * 26 + 5, q = 10 + Math.sin(i / k * Math.PI) * 24; d += `L${x + 8} ${q}`; f += `<path class="sway" style="animation-delay:-${i * .3}s" d="M${x} ${q}h16l-8 15z" fill="${['#b9776a', '#d5b06e', '#6f93a8', '#7f9f86'][i % 4]}"/>`; } g += `<path d="${d}L${W} 10" fill="none" stroke="#6b6f7c"/>${f}`; }
  if (c.x === 'pole') { const x = W * .3, b = y(x) + 5; g += `<path d="M${x} ${b}V${b - 122}" stroke="#f4efe4" stroke-width="5"/><path d="M${x} ${b}V${b - 122}" stroke="#5f86a0" stroke-width="5" stroke-dasharray="9 9"/><g fill="none" stroke="#4f7d60" stroke-width="5"><ellipse cx="${x}" cy="${b - 92}" rx="22" ry="6"/></g><path d="M${x} ${b - 142}l9 24h-18z" fill="#4f7d60"/>${[-18, -7, 7, 18].map((u, i) => `<path class="sway" style="animation-delay:-${i * .5}s" d="M${x + u} ${b - 88}q4 14 0 30" stroke="${i % 2 ? '#c98f86' : '#f4efe4'}" stroke-width="3" fill="none"/>`).join('')}`; }
  if (c.x === 'spook') { g += [.12, .46, .9].map((a, i) => { const x = W * a, b = y(x) + 2, s = [13, 10, 12][i]; return `<ellipse cx="${x}" cy="${b - s * .8}" rx="${s * 1.25}" ry="${s}" fill="#b96b3c"/><path d="M${x} ${b - s * 1.75}v${-s * .45}" stroke="#4f5a3c" stroke-width="3"/><path class="tw" d="M${x - s * .7} ${b - s * .95}l${s * .25} ${-s * .4}l${s * .25} ${s * .4}zM${x + s * .2} ${b - s * .95}l${s * .25} ${-s * .4}l${s * .25} ${s * .4}zM${x - s * .7} ${b - s * .6}q${s * .7} ${s * .6} ${s * 1.4} 0z" fill="#f4d694"/>`; }).join('') + [[.2, 46], [.42, 78], [.6, 36]].map(([a, q], i) => `<g class="drift" style="animation-duration:${7 + i * 3}s"><g transform="translate(${W * a} ${q})"><path class="flap" d="M0 0q-5 -7 -9 -2q-5 -5 -10 0q5 0 7 5q5 -3 9 1l3 3l3 -3q4 -4 9 -1q2 -5 7 -5q-5 -5 -10 0q-4 -5 -9 2z" fill="#191423"/></g></g>`).join(''); }
  if (c.x === 'lantern') g += [.1, .24, .38, .62, .78, .92].map((a, i) => { const x = W * a, b = y(x) - 4, col = ['#e2b66c', '#c98573', '#8ea6bd'][i % 3]; return `<g class="sway" style="animation-delay:-${i * .6}s"><path d="M${x - 12} ${b + 6}L${x} ${b - 30}V${b - 24}" stroke="#8b7a68" stroke-width="2" fill="none"/><circle cx="${x}" cy="${b - 14}" r="19" fill="${col}" opacity=".22"/><circle cx="${x}" cy="${b - 14}" r="9.500" fill="${col}"/><path d="M${x - 9} ${b - 14}h18M${x} ${b - 23}v18" stroke="#fff" opacity=".35"/></g>`; }).join('');
  if (c.x === 'bonfire') { const x = W * .27, b = y(x) + 8; g += `<circle cx="${x}" cy="${b - 12}" r="38" fill="#eeb87a" opacity=".25"/><g class="flame"><path d="M${x} ${b - 42}q18 20 11 36q-11 8 -22 0q-6 -16 11 -36z" fill="#d98a53"/><path d="M${x} ${b - 24}q9 11 5 19q-5 4 -10 0q-3 -9 5 -19z" fill="#f6dda6"/></g><path d="M${x - 16} ${b}L${x + 16} ${b - 7}M${x - 16} ${b - 7}L${x + 16} ${b}" stroke="#4b362c" stroke-width="5" stroke-linecap="round"/>`; }
  g += hill(y, c.h[2]);
  /* Weg mit Fortschritt */
  const X = t => 26 + (W - 52) * Math.min(1, Math.max(0, t)), yw = x => y(x) + 30, line = (a, b) => { let d = `M${X(a).toFixed(1)} ${yw(X(a)).toFixed(1)}`; for (let x = X(a) + 6; x < X(b); x += 6) d += `L${x.toFixed(1)} ${yw(x).toFixed(1)}`; return d + `L${X(b).toFixed(1)} ${yw(X(b)).toFixed(1)}`; };
  if (c.x === 'eggs') g += [.08, .19, .44, .57, .7, .95].map((a, i) => { const x = W * a, b = y(x) + 12, col = ['#d9a5a0', '#e3c98e', '#9db8c9'][i % 3]; return `<g transform="rotate(${i % 2 ? 12 : -10} ${x} ${b})"><ellipse cx="${x}" cy="${b}" rx="7" ry="9.500" fill="${col}"/><path d="M${x - 6.500} ${b}q3 -4 6.500 0t6.500 0" fill="none" stroke="#fff" stroke-width="2"/></g><path d="M${x - 11} ${b + 11}l3 -8l3 7l4 -8l3 8l4 -7l3 8z" fill="#5f8c69"/>`; }).join('') + (() => { const x = W * .32, b = y(x) + 10; return `<g class="bunny" fill="#f4eee4"><ellipse cx="${x - 4}" cy="${b - 24}" rx="3.500" ry="12"/><ellipse cx="${x + 5}" cy="${b - 24}" rx="3.500" ry="12"/><ellipse cx="${x}" cy="${b + 1}" rx="13" ry="12"/><circle cx="${x}" cy="${b - 11}" r="9"/><circle cx="${x - 3}" cy="${b - 12}" r="1.300" fill="#5b4a48"/><circle cx="${x + 3}" cy="${b - 12}" r="1.300" fill="#5b4a48"/><path d="M${x - 1.500} ${b - 8.500}h3l-1.500 2z" fill="#d08f8b"/></g>`; })();
  if (o.me) {
    g += `<path d="${line(0, 1)}" fill="none" stroke="${c.w}" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 10" opacity=".6"/>${o.me.p > 0 ? `<path class="way" pathLength="1" d="${line(0, o.me.p)}" fill="none" stroke="${c.w}" stroke-width="4.500" stroke-linecap="round"/>` : ''}`;
    const fx = X(1) + 6, fy = yw(X(1)); g += `<path d="M${fx} ${fy + 4}v-42" stroke="${c.w}" stroke-width="3" stroke-linecap="round"/><path class="sway" d="M${fx} ${fy - 38}h-22l5 8l-5 8h22z" fill="${c.w}"/>`;
    if (o.plan !== null && o.plan < 1) { const x = X(o.plan), q = yw(x), a = Math.min(W - 34, Math.max(34, x)); g += `<path d="M${x} ${q - 7}v14" stroke="${c.w}" stroke-width="3" stroke-linecap="round"/><text x="${a}" y="${q + 24}" text-anchor="middle" fill="${c.w}" style="font:800 13px 'Nunito Sans',sans-serif">Plan heute</text>`; }
    (o.friends || []).forEach(f => { const x = X(f.p); g += `<g><title>${f.name}: ${Math.round(f.p * 100)} % vom Jahresziel</title><circle cx="${x}" cy="${yw(x) - 14}" r="14" fill="#fff"/>${f.face(x, yw(x) - 14, 12.5)}</g>`; });
    const x = X(o.me.p), q = yw(x) - 24; g += `<g class="hop"><circle cx="${x}" cy="${q}" r="23" fill="#fff"/>${o.me.face(x, q, 21)}</g>`;
  }
  const N = { snow: 34, petal: 14, leaf: 16, heart: 9, confetti: 26, glow: 16 }[c.f] || 0;
  for (let i = 0; i < N; i++) {
    const x = (rnd() * W).toFixed(0), s = rnd(), T = (c.f === 'snow' ? 9 : 11) + rnd() * 8, st = `style="--x:${(rnd() * 70 - 25).toFixed(0)}px;animation-duration:${T.toFixed(1)}s;animation-delay:-${(rnd() * T).toFixed(1)}s"`;
    g += c.f === 'snow' ? `<circle class="fall" ${st} cx="${x}" cy="0" r="${(1.2 + s * 2).toFixed(1)}" fill="#fff" opacity="${(.55 + s * .4).toFixed(2)}"/>`
      : c.f === 'glow' ? `<circle class="tw" style="animation-delay:-${(s * 4).toFixed(1)}s" cx="${x}" cy="${120 + rnd() * 100}" r="2" fill="#f7e2a4"/>`
      : c.f === 'heart' ? `<g class="rise" ${st}><path transform="translate(${x} 0) scale(${.7 + s * .6})" d="M0 5C-9 -2 -6 -10 0 -5C6 -10 9 -2 0 5z" fill="${i % 2 ? '#b97886' : '#fff'}" opacity=".8"/></g>`
      : `<g class="fall" ${st}><g transform="translate(${x} 0)">${c.f === 'confetti' ? `<rect class="spin" width="5" height="7" rx="1" fill="${['#b9776a', '#d5b06e', '#6f93a8', '#7f9f86'][i % 4]}"/>` : `<path class="spin" d="M0 0q6 -5 11 0q-5 5 -11 0z" fill="${c.f === 'petal' ? '#efcfd4' : c.t[i % 3]}"/>`}</g></g>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${o.label || P[key].t0}">${g}</svg>`;
}
