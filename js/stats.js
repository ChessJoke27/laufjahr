/* Statistik: Zeiträume, Kennzahlen und Diagramme. Bekommt nur gesäuberte Einträge, kennt weder Netz noch Nutzer. */
import * as C from './core.js';
const { SPORTS, MOVE, MONTHS, WD, fmt, fmt2, pad } = C;

export const FIRST = '2026-01-01';
const PREV = { woche: 'Vorwoche', monat: 'Vormonat', jahr: 'Vorjahr' };

/* Zeitraum um ein Datum: Anfang, Ende, Beschriftung */
export function range(per, at) {
  if (per === 'woche') { const a = C.weekOf(at), b = C.addDays(a, 6), m = MONTHS[+b.slice(5, 7) - 1]; return { a, b, t: a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8)}. bis ${+b.slice(8)}. ${m}` : `${+a.slice(8)}. ${MONTHS[+a.slice(5, 7) - 1].slice(0, 3)} bis ${+b.slice(8)}. ${m.slice(0, 3)}` }; }
  if (per === 'monat') { const y = +at.slice(0, 4), m = +at.slice(5, 7); return { a: at.slice(0, 8) + '01', b: at.slice(0, 8) + pad(new Date(y, m, 0).getDate()), t: MONTHS[m - 1] }; }
  return { a: at.slice(0, 4) + '-01-01', b: at.slice(0, 4) + '-12-31', t: at.slice(0, 4) };
}
export const step = (per, at, n) => { const r = range(per, at); return n < 0 ? C.addDays(r.a, -1) : C.addDays(r.b, 1); };
const within = (l, a, b) => l.filter(e => e.d >= a && e.d <= b);

export function numbers(l) {
  const m = l.filter(e => e.a !== 'rest'), days = {}; m.forEach(e => (days[e.d] = (days[e.d] || 0) + e.k));
  const top = (f, x) => x.reduce((p, e) => (!p || f(e) > f(p) ? e : p), null), best = Object.entries(days).sort((x, y) => y[1] - x[1])[0];
  return { km: C.km(m), n: m.length, sec: C.sum(m, e => e.s || 0), days: Object.keys(days).length, long: top(e => e.k, m), fast: top(e => e.k / e.s, m.filter(e => e.a === 'run' && e.s && e.k >= 1)), best: best && { d: best[0], k: best[1] }, streak: m.length ? C.streaks(m, m.at(-1).d).best : 0 };
}
/* Vergleich mit dem Zeitraum davor; ein laufender Zeitraum wird nur bis zum gleichen Tag verglichen */
export function compare(list, per, at, today) {
  const r = range(per, at), p = range(per, step(per, at, -1)), live = today >= r.a && today < r.b;
  const end = live ? C.addDays(p.a, C.diffDays(r.a, today)) : p.b, cut = end < p.b ? end : p.b;
  return { r, p, live, now: within(list, r.a, r.b), all: within(list, p.a, p.b), before: within(list, p.a, cut) };
}
/* Balken: Tage (Woche, Monat) oder Monate (Jahr) */
export function buckets(l, per, r) {
  const n = per === 'jahr' ? 12 : C.diffDays(r.a, r.b) + 1, o = Array.from({ length: n }, (_, i) => {
    if (per === 'jahr') return { t: MONTHS[i][0], long: MONTHS[i], run: 0, walk: 0, bike: 0 };
    const d = C.addDays(r.a, i); return { t: per === 'woche' ? WD[i] : i % 5 === 0 && i < 30 ? String(i + 1) : '', long: C.dateDE(d, true), run: 0, walk: 0, bike: 0 };
  });
  for (const e of l) if (e.a !== 'rest') o[per === 'jahr' ? +e.d.slice(5, 7) - 1 : C.diffDays(r.a, e.d)][e.a] += e.k;
  return o;
}
export const hm = s => { const m = Math.round(s / 60); return m >= 60 ? `${Math.floor(m / 60)}:${pad(m % 60)} Std.` : `${m} Min.`; };

/* ---------- Diagramme ---------- */
const H = 230, M = { l: 40, r: 10, t: 14, b: 26 };
const wide = () => Math.min(848, innerWidth - 64);
const nice = mx => [.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000].find(s => mx / s <= 4.5) || 10000;
function grid(W, mx) {
  const s = nice(mx), top = Math.max(s, Math.ceil(mx / s - 1e-9) * s), y = v => H - M.b - (H - M.t - M.b) * v / top; let g = '';
  for (let v = 0; v <= top + 1e-9; v += s) g += `<path d="M${M.l} ${y(v)}H${W - M.r}" style="stroke:var(--line)"/><text x="${M.l - 6}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
  return { g, y };
}
const hit = (x, w, tip) => `<rect class="hit" x="${x.toFixed(1)}" y="${M.t}" width="${w.toFixed(1)}" height="${H - M.t - M.b}" data-tip="${tip}"/>`;
const fig = (W, g, label) => `<div class="fig sfig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${g}</svg><div class="tip" hidden></div></div>`;
const legend = l => `<div class="key">${l.map(([c, t, dash]) => `<span><i style="${dash ? `height:0;border-top:3px dashed ${c};border-radius:0;vertical-align:4px;width:16px` : `background:${c}`}"></i>${t}</span>`).join('')}</div>`;

function bars(bs, acts) {
  const W = wide(), tot = b => acts.reduce((s, a) => s + b[a], 0), { g: gr, y } = grid(W, Math.max(1, ...bs.map(tot))), sw = (W - M.l - M.r) / bs.length, bw = Math.min(46, sw - Math.max(2, sw * .18)); let g = gr, h = '';
  bs.forEach((b, i) => {
    const x = M.l + sw * i + (sw - bw) / 2, seg = acts.filter(a => b[a] > 0); let v = 0;
    seg.forEach((a, j) => {
      const y0 = y(v) - (j ? 2 : 0), y1 = y(v += b[a]), hh = Math.max(1, y0 - y1), r = j === seg.length - 1 ? Math.min(4, hh, bw / 2) : 0;
      g += `<path d="M${x} ${y0}V${y0 - hh + r}q0 ${-r} ${r} ${-r}H${x + bw - r}q${r} 0 ${r} ${r}V${y0}z" class="grow" style="fill:${SPORTS[a].c};animation-delay:${i * (bs.length > 12 ? .012 : .04)}s"/>`;
    });
    if (b.t) g += `<text x="${x + bw / 2}" y="${H - 7}" text-anchor="middle">${b.t}</text>`;
    h += hit(M.l + sw * i, sw, [b.long, ...(seg.length ? seg.map(a => `${SPORTS[a].t}: ${fmt2(b[a])} km`) : ['nichts eingetragen']), ...(seg.length > 1 ? [`Zusammen: ${fmt2(v)} km`] : [])].join('|'));
  });
  return fig(W, g + h, 'Kilometer als Balken') + (acts.length > 1 ? legend(acts.map(a => [SPORTS[a].c, SPORTS[a].t])) : '');
}
function curve(c, per, today, goal, color) {
  const W = wide(), n = Math.max(C.diffDays(c.r.a, c.r.b), C.diffDays(c.p.a, c.p.b)) + 1, len = C.diffDays(c.r.a, c.r.b) + 1;
  const cum = (l, a, m) => { const v = new Array(m + 1).fill(0); l.forEach(e => { if (e.a !== 'rest') v[C.diffDays(a, e.d) + 1] += e.k; }); for (let i = 1; i <= m; i++) v[i] += v[i - 1]; return v; };
  const stop = today < c.r.b ? Math.max(1, C.diffDays(c.r.a, today) + 1) : len, A = cum(c.now, c.r.a, len).slice(0, stop + 1), hasB = c.all.some(e => e.a !== 'rest'), B = hasB ? cum(c.all, c.p.a, C.diffDays(c.p.a, c.p.b) + 1) : [];
  const { g: gr, y } = grid(W, Math.max(1, goal || 0, ...A, ...B)), X = i => M.l + (W - M.l - M.r) * i / n, path = v => v.map((q, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${y(q).toFixed(1)}`).join(''); let g = gr;
  if (per === 'jahr') for (let i = 0; i < 12; i += W < 520 ? 2 : 1) g += `<text x="${X((i + .5) * n / 12)}" y="${H - 7}" text-anchor="middle">${MONTHS[i].slice(0, 3)}</text>`;
  else for (let i = 0; i < n; i++) if (per === 'woche' || (i % 5 === 0 && i < 30)) g += `<text x="${X(i + (per === 'woche' ? .5 : 1))}" y="${H - 7}" text-anchor="middle">${per === 'woche' ? WD[i] : i + 1}</text>`;
  if (goal) g += `<path d="M${X(0)} ${y(0)}L${X(len)} ${y(goal)}" fill="none" style="stroke:var(--gold);stroke-width:2;stroke-dasharray:6 5"/>`;
  if (hasB) g += `<path d="${path(B)}" fill="none" style="stroke:var(--mute);stroke-width:2;opacity:.75;stroke-linejoin:round"/>`;
  g += `<path d="${path(A)}L${X(stop)} ${y(0)}L${X(0)} ${y(0)}z" style="fill:${color};opacity:.12"/><path class="draw" pathLength="1" d="${path(A)}" fill="none" style="stroke:${color};stroke-width:2.5;stroke-linejoin:round"/><circle cx="${X(stop)}" cy="${y(A[stop])}" r="5" style="fill:${color};stroke:var(--panel);stroke-width:2"/>`;
  const sw = per === 'jahr' ? 7 : 1; let h = '';
  for (let i = 0; i < n; i += sw) { const e = Math.min(n, i + sw), at = Math.min(e, len), cur = at <= stop ? A[at] : i < stop ? A[stop] : null; h += hit(X(i), X(e) - X(i), [`Bis ${C.dateDE(C.addDays(c.r.a, Math.min(at, i < stop ? stop : at) - 1), true)}`, ...(cur === null ? [] : [`Jetzt: ${fmt(cur)} km`]), ...(hasB ? [`${PREV[per]}: ${fmt(B[Math.min(e, B.length - 1)])} km`] : []), ...(goal ? [`Plan: ${fmt(goal * at / len)} km`] : [])].join('|')); }
  return fig(W, g + h, 'Gesammelte Kilometer im Zeitraum') + (hasB || goal ? legend([[color, per === 'jahr' ? c.r.t : 'Jetzt'], ...(hasB ? [['var(--mute)', per === 'jahr' ? c.p.t : PREV[per]]] : []), ...(goal ? [['var(--gold)', 'Plan fürs Jahresziel', true]] : [])]) : '');
}
/* Tempo: Laufen als Pace (schneller = weiter oben), sonst km/h */
function speed(c, per, a) {
  const l = c.now.filter(e => e.a === a && e.s), run = a === 'run'; let p;
  const val = x => { const k = C.sum(x, e => e.k), s = C.sum(x, e => e.s); return run ? s / k : k / s * 3600; };
  const n = per === 'jahr' ? 12 : C.diffDays(c.r.a, c.r.b) + 1, ix = e => (per === 'jahr' ? +e.d.slice(5, 7) - 1 : C.diffDays(c.r.a, e.d)), by = {}; l.forEach(e => (by[ix(e)] = by[ix(e)] || []).push(e));
  p = Object.keys(by).map(Number).sort((x, y) => x - y).map(i => ({ i, v: val(by[i]), k: C.sum(by[i], e => e.k) })); if (p.length < 2) return '';
  const W = wide(), vs = p.map(q => q.v), lo = Math.min(...vs), hi = Math.max(...vs), st = run ? [5, 10, 15, 30, 60, 120, 300].find(s => (hi - lo) / s <= 3) || 600 : [.5, 1, 2, 5, 10].find(s => (hi - lo) / s <= 3) || 20;
  const a0 = Math.floor(lo / st) * st, b0 = Math.max(a0 + st, Math.ceil(hi / st) * st), y = v => { const t = (v - a0) / (b0 - a0); return M.t + (H - M.t - M.b) * (run ? t : 1 - t); }, sw = (W - M.l - M.r) / n, X = i => M.l + sw * (i + .5), f = v => (run ? C.dur(v) : fmt(v)); let g = '', h = '';
  for (let v = a0; v <= b0 + 1e-9; v += st) g += `<path d="M${M.l} ${y(v)}H${W - M.r}" style="stroke:var(--line)"/><text x="${M.l - 6}" y="${y(v) + 4}" text-anchor="end">${f(v)}</text>`;
  for (let i = 0; i < n; i++) { const t = per === 'jahr' ? MONTHS[i][0] : per === 'woche' ? WD[i] : i % 5 === 0 && i < 30 ? i + 1 : ''; if (t) g += `<text x="${X(i)}" y="${H - 7}" text-anchor="middle">${t}</text>`; }
  g += `<path d="${p.map((q, j) => `${j ? 'L' : 'M'}${X(q.i).toFixed(1)} ${y(q.v).toFixed(1)}`).join('')}" fill="none" style="stroke:${SPORTS[a].c};stroke-width:2;stroke-linejoin:round"/>` + p.map(q => `<circle cx="${X(q.i)}" cy="${y(q.v)}" r="4.5" style="fill:${SPORTS[a].c};stroke:var(--panel);stroke-width:2"/>`).join('');
  p.forEach((q, j) => { const x0 = j ? (X(p[j - 1].i) + X(q.i)) / 2 : M.l, x1 = j < p.length - 1 ? (X(q.i) + X(p[j + 1].i)) / 2 : W - M.r; h += hit(x0, x1 - x0, [per === 'jahr' ? MONTHS[q.i] : C.dateDE(C.addDays(c.r.a, q.i), true), `${f(q.v)} ${run ? 'min/km' : 'km/h'}`, `auf ${fmt2(q.k)} km`].join('|')); });
  return `<h2>${run ? 'Deine Pace' : 'Dein Tempo'} beim ${{ run: 'Laufen', walk: 'Gehen', bike: 'Radfahren' }[a]}</h2><div class="card"><p class="mute">${run ? 'Minuten pro Kilometer. Je höher der Punkt, desto schneller.' : 'Kilometer pro Stunde.'}${per === 'jahr' ? ' Schnitt je Monat.' : ''}</p>${fig(W, g + h, 'Tempo im Verlauf')}</div>`;
}

/* ---------- Seite ---------- */
export function view({ list, per, act, at, today, goals, seg, drop, fold }) {
  const L = act === 'all' ? list : list.filter(e => e.a === act), c = compare(L, per, at, today), n = numbers(c.now), b = numbers(c.before), hasPrev = b.n > 0, acts = act === 'all' ? MOVE : [act], color = act === 'all' ? 'var(--btn)' : SPORTS[act].c;
  const delta = (x, y, f = String) => { if (!hasPrev) return ''; const d = x - y; return `<small>${Math.abs(d) < .05 ? '= gleich' : `${d > 0 ? '▲' : '▼'} ${f(Math.abs(d))}`}</small>`; };
  const tile = (v, t, d) => `<div><b>${v}</b><span>${t}</span>${d}</div>`;
  const head = `<div class="row hd"><h1>Statistik</h1>${drop('act', [['all', 'Alles'], ...MOVE.map(a => [a, SPORTS[a].t])], 'Sportart')}</div>${seg('per', [['woche', 'Woche'], ['monat', 'Monat'], ['jahr', 'Jahr']], 'fill')}
  <div class="row pnav"><button class="btn sec small" data-act="pprev" aria-label="Früher" ${c.r.a <= FIRST ? 'disabled' : ''}>‹</button><h2>${c.r.t}</h2><button class="btn sec small" data-act="pnext" aria-label="Später" ${c.r.b >= today ? 'disabled' : ''}>›</button></div>`;
  if (!n.n) return head + `<div class="card" style="margin-top:14px"><h3>Hier ist noch nichts eingetragen</h3><p style="margin-top:6px">${act === 'all' ? 'Mit dem Plus-Knopf trägst du eine Aktivität ein. Oder blättere zu einem anderen Zeitraum.' : `In diesem Zeitraum gibt es keinen Eintrag für ${SPORTS[act].t}.`}</p></div>`;
  const bs = buckets(c.now, per, c.r), wd = WD.map((_, i) => C.km(c.now.filter(e => C.wday(e.d) === i))), wm = Math.max(1, ...wd), split = MOVE.map(a => ({ a, k: C.km(c.now, a), s: C.sum(c.now.filter(e => e.a === a), e => e.s || 0) })).filter(x => x.k).sort((x, y) => y.k - x.k);
  const rec = [n.long && ['Längste Strecke', `${fmt2(n.long.k)} km`, `${SPORTS[n.long.a].t}, ${C.dateDE(n.long.d, true)}`], n.fast && ['Schnellste Pace', `${C.dur(n.fast.s / n.fast.k)} /km`, `${fmt2(n.fast.k)} km, ${C.dateDE(n.fast.d, true)}`], ['Stärkster Tag', `${fmt2(n.best.k)} km`, C.dateDE(n.best.d, true)], ['Längste Serie', `${n.streak} ${n.streak === 1 ? 'Tag' : 'Tage'}`, 'am Stück aktiv'], ['Im Schnitt', `${fmt(n.km / n.n)} km`, 'pro Aktivität']].filter(Boolean);
  const goal = per === 'jahr' && act !== 'all' ? goals[act] : 0;
  return `${head}
  <div class="quad">${tile(fmt(n.km), 'Kilometer', delta(n.km, b.km, fmt))}${tile(n.sec ? hm(n.sec) : 'offen', 'Zeit unterwegs', n.sec && b.sec ? delta(n.sec / 60, b.sec / 60, v => hm(v * 60)) : '')}${tile(n.n, n.n === 1 ? 'Aktivität' : 'Aktivitäten', delta(n.n, b.n))}${tile(n.days, n.days === 1 ? 'aktiver Tag' : 'aktive Tage', delta(n.days, b.days))}</div>
  ${hasPrev ? `<p class="mute" style="margin-top:8px">Verglichen mit ${per === 'woche' ? 'der Vorwoche' : 'dem ' + PREV[per]}${c.live ? ' bis zum gleichen Tag' : ''}</p>` : ''}
  <h2>Kilometer ${per === 'jahr' ? 'pro Monat' : 'pro Tag'}</h2><div class="card">${bars(bs, acts)}</div>
  <h2>Verlauf</h2><div class="card">${curve(c, per, today, goal, color)}</div>
  <h2>Mehr Details</h2><div class="card folds">
  ${(x => (x ? fold('pace', (/<h2>(.*?)<\/h2>/.exec(x) || [])[1] || 'Tempo', x.replace(/<h2>.*?<\/h2>/, '').replace('<div class="card">', '<div>')) : ''))(speed(c, per, act === 'all' ? 'run' : act))}
  ${split.length > 1 ? fold('auft', 'Aufteilung', `${split.map(x => `<div class="goal"><div><span>${SPORTS[x.a].i} ${SPORTS[x.a].t}</span><span>${fmt(x.k)} km · ${Math.round(x.k / n.km * 100)} %</span></div><div class="bar"><i style="width:${x.k / n.km * 100}%;--c:${SPORTS[x.a].c}"></i></div>${x.s ? `<span class="mute">${hm(x.s)} unterwegs</span>` : ''}</div>`).join('')}`) : ''}
  ${per === 'woche' ? '' : fold('wt', 'Wochentage', `<div class="wdays">${wd.map((k, i) => `<span>${WD[i]}</span><div class="bar"><i style="width:${k / wm * 100}%;--c:${color}"></i></div><b class="num">${fmt(k)} km</b>`).join('')}</div>`)}
  ${fold('best', 'Bestwerte', `${rec.map(([t, v, s]) => `<div class="li"><span class="g"><b>${t}</b><span class="mute">${s}</span></span><span class="num">${v}</span></div>`).join('')}`)}
  ${fold('tab', 'Zahlen als Tabelle', `<table><thead><tr><th>${per === 'jahr' ? 'Monat' : 'Tag'}</th>${acts.map(a => `<th>${SPORTS[a].t}</th>`).join('')}</tr></thead><tbody>${bs.filter(x => acts.some(a => x[a])).map(x => `<tr><td>${x.long}</td>${acts.map(a => `<td>${x[a] ? fmt2(x[a]) + ' km' : '–'}</td>`).join('')}</tr>`).join('')}</tbody></table>`)}</div>`;
}
