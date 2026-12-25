import * as C from './core.js';
import { ALL, BY, CATS, MANUAL, evaluate, count } from './challenges.js';
import * as DB from './store.js';
import * as ST from './stats.js';
import * as SC from './scene.js';
import * as UP from './update.js';
import { VERSION, NEWS } from './version.js';

const { esc, fmt, fmt2, SPORTS, MOVE, MONTHS } = C;
const $ = (s, r = document) => r.querySelector(s);
if (window.top !== window.self) { document.body.textContent = 'Bitte Laufjahr direkt öffnen.'; throw new Error('Einbettung nicht erlaubt'); }

const thisYear = () => new Date().getFullYear();
const S = { user: null, role: null, me: null, tab: 'start', year: thisYear(), month: new Date().getMonth(), friends: [], P: {}, Y: {}, cat: 'offen', cmpA: 'run', cmpT: 'jahr', bars: 'run', per: 'woche', act: 'all', at: C.today(), ready: false };
let subs = {}, dirty = false;
const COL = ['var(--run)', 'var(--bike)', 'var(--walk)', 'var(--gold)', 'light-dark(#8a3fc0,#c993f2)', 'light-dark(#0b7f86,#5fd3d8)', 'var(--rest)'];

/* ---------- Daten ---------- */
const mine = () => S.user.uid;
const memo = new Map();
function year(u, y = S.year) {
  const raw = S.Y[u + y], k = u + y, m = memo.get(k);
  if (m && m.raw === raw) return m.v;
  const v = C.cleanYear(raw, y); memo.set(k, { raw, v }); return v;
}
const okFriends = () => S.friends.filter(f => f.status === 'ok').map(f => f.other);
const prof = u => C.cleanProfile(u === mine() ? S.me : S.P[u]);
let evMemo = {};
function results(u) {
  const others = [mine(), ...okFriends()].filter(x => x !== u).map(x => year(x).list), key = [year(u).list, ...(u === mine() ? others : [year(mine()).list])];
  const m = evMemo[u + S.year]; if (m && m.key.length === key.length && m.key.every((x, i) => x === key[i])) return m.v;
  const v = evaluate(year(u).list, S.year, key.slice(1)); evMemo[u + S.year] = { key, v }; return v;
}
const now = () => (S.year === thisYear() ? C.today() : S.year + '-12-31');
const nid = () => 'e' + Date.now().toString(36) + Array.from(crypto.getRandomValues(new Uint8Array(3)), b => (b % 36).toString(36)).join('');

/* ---------- Meldungen ---------- */
let tT; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('show'), 3600); };
const ERR = { 'auth/invalid-credential': 'E-Mail oder Passwort stimmt nicht.', 'auth/wrong-password': 'Das Passwort stimmt nicht.', 'auth/user-not-found': 'E-Mail oder Passwort stimmt nicht.', 'auth/invalid-email': 'Diese E-Mail-Adresse ist ungültig.', 'auth/email-already-in-use': 'Zu dieser E-Mail gibt es schon ein Konto. Melde dich an.', 'auth/weak-password': 'Bitte ein längeres Passwort wählen.', 'auth/password-does-not-meet-requirements': 'Das Passwort braucht mindestens 10 Zeichen.', 'auth/too-many-requests': 'Zu viele Versuche. Bitte warte ein paar Minuten.', 'auth/network-request-failed': 'Keine Verbindung. Bitte prüfe dein Internet.', 'auth/popup-blocked': 'Das Google-Fenster wurde blockiert. Bitte Pop-ups erlauben oder E-Mail nutzen.', 'auth/popup-closed-by-user': 'Die Google-Anmeldung wurde abgebrochen.', 'auth/cancelled-popup-request': 'Die Google-Anmeldung wurde abgebrochen.', 'auth/user-mismatch': 'Das ist ein anderes Google-Konto.', 'app/kein-code': 'Diesen Freundescode gibt es nicht.', 'app/selbst': 'Das ist dein eigener Code.', unavailable: 'Keine Verbindung. Bitte später noch einmal versuchen.', 'permission-denied': 'Das ist nicht erlaubt.' };
const say = (e, over) => { console.warn(e && e.code); return (over && over[e.code]) || ERR[e && e.code] || 'Das hat nicht geklappt. Bitte noch einmal versuchen.'; };
function confetti(icons = []) {
  if (calm()) return;
  for (let i = 0; i < 60; i++) { const e = document.createElement('i'); e.style.cssText = `left:${Math.random() * 100}%;top:-20px;${icons.length && i % 4 === 0 ? '' : `background:${['#c9776b', '#dcb86c', '#7ea58a', '#7d9fc2', '#c7cbe0'][i % 5]};`}animation-delay:${Math.random() * .5}s;--dx:${Math.random() * 120 - 60}px;--r:${Math.random() * 900 - 450}deg`; if (icons.length && i % 4 === 0) { e.className = 'em'; e.textContent = icons[i / 4 % icons.length]; } $('#fx').append(e); setTimeout(() => e.remove(), 2400); }
}
async function share(text, url) {
  if (matchMedia('(pointer:coarse)').matches && navigator.share) { try { await navigator.share({ text: url ? `${text} ${url}` : text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url ? `${text} ${url}` : text); toast('In die Zwischenablage kopiert.'); } catch (_) { toast('Kopieren ging nicht. Bitte den Code markieren.'); }
}

/* ---------- Einladung aus dem Link (steht hinter #, wird nicht an Server gesendet) ---------- */
const link = (() => {
  const h = new URLSearchParams(location.hash.slice(1)); let v = {}; try { v = JSON.parse(sessionStorage.getItem('einladung') || '{}'); } catch (_) {}
  const norm = x => String(x || '').toUpperCase().replace(/[^A-Z2-9]/g, '');
  if (h.has('einladung') || h.has('freund')) { v = { e: norm(h.get('einladung')), f: norm(h.get('freund')) }; try { sessionStorage.setItem('einladung', JSON.stringify(v)); } catch (_) {} history.replaceState(null, '', location.pathname); }
  return v;
})();
const clearLink = () => { link.e = link.f = ''; try { sessionStorage.removeItem('einladung'); } catch (_) {} };
const home = () => location.origin + location.pathname;
const pretty = c => c.replace(/(.{4})(?=.)/g, '$1-');

/* ---------- Bilder ---------- */
const face = u => { const p = prof(u); return p.pic ? `<img class="face" src="${p.pic}" alt="">` : p.icon; };
const svgFace = u => (x, y, r) => { const p = prof(u), id = 'f' + u.replace(/\W/g, ''); return p.pic ? `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><image href="${p.pic}" x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>` : `<text x="${x}" y="${y + r * .38}" text-anchor="middle" fill="#20243f" style="font-size:${r * 1.1}px">${p.icon}</text>`; };
const scene = () => S.scene || SC.sceneOf(C.today());                       // S.scene: Vorschau aus der Galerie
function landscape() {
  const W = innerWidth >= 880 ? 848 : Math.max(320, innerWidth), Y = year(mine()), T = S.year === thisYear() ? C.doy(C.today()) / C.daysIn(S.year) : 1;
  const part = u => { const q = year(u); return q.goals.run ? C.km(q.list, 'run') / q.goals.run : null; }, p = Math.min(1, part(mine()) || 0);
  const friends = okFriends().slice(0, 8).map(u => ({ p: part(u), name: esc(prof(u).name), face: svgFace(u) })).filter(f => f.p !== null);
  return SC.hero(scene(), W, { me: { p, face: svgFace(mine()) }, plan: Y.goals.run ? T : null, friends, label: `Dein Weg durchs Jahr: ${Math.round(p * 100)} Prozent vom Laufziel` });
}
const gallery = () => { const cur = SC.sceneOf(C.today()); open('Alle Landschaften', `<p class="mute">Die Startseite wechselt von selbst mit Jahreszeit und Feiertag. Tippe auf ein Bild, um es bewegt anzusehen.</p>${SC.SCENES.map(k => `<button class="scn" data-scene="${k}"><img src="${SC.picture(k)}" alt="" width="1600" height="720" loading="lazy" decoding="async"><span>${SC.sceneName(k)}${k === cur ? ' <b>(heute)</b>' : ''}</span></button>`).join('')}`); };
function lines(us, a) {
  const W = Math.min(848, innerWidth - 64), H = 250, m = { l: 40, r: 10, t: 12, b: 26 }, end = C.daysIn(S.year), stop = C.doy(now());
  const se = us.map(u => { const v = new Array(stop + 1).fill(0); for (const e of year(u).list) if (a === 'all' ? e.a !== 'rest' : e.a === a) { const i = C.doy(e.d); if (i <= stop) v[i] += e.k; } for (let i = 1; i <= stop; i++) v[i] += v[i - 1]; return v; });
  const mx = Math.max(10, ...se.map(v => v[stop])) * 1.08, X = d => m.l + (W - m.l - m.r) * d / end, Yy = v => H - m.b - (H - m.t - m.b) * v / mx;
  const st = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000].find(s => mx / s <= 5) || 10000; let g = '';
  for (let v = 0; v <= mx; v += st) g += `<path d="M${m.l} ${Yy(v)}H${W - m.r}" style="stroke:var(--line)"/><text x="${m.l - 6}" y="${Yy(v) + 4}" text-anchor="end">${v}</text>`;
  for (let i = 0; i < 12; i += W < 520 ? 2 : 1) g += `<text x="${X(C.doy(`${S.year}-${C.pad(i + 1)}-15`))}" y="${H - 6}" text-anchor="middle">${MONTHS[i].slice(0, 3)}</text>`;
  se.forEach((v, i) => { let d = `M${X(0)} ${Yy(0)}`; v.forEach((q, j) => { if (j && (q !== v[j - 1] || j === stop)) d += `L${X(j - 1).toFixed(1)} ${Yy(v[j - 1]).toFixed(1)}L${X(j).toFixed(1)} ${Yy(q).toFixed(1)}`; }); g += `<path d="${d}" fill="none" style="stroke:${COL[i % 7]};stroke-width:${i ? 2.5 : 3.5};stroke-linejoin:round"/><circle cx="${X(stop)}" cy="${Yy(v[stop])}" r="4.5" style="fill:${COL[i % 7]}"/>`; });
  return `<div class="fig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Kilometer im Jahresverlauf">${g}</svg></div><div class="key">${us.map((u, i) => `<span><i style="background:${COL[i % 7]}"></i>${esc(u === mine() ? 'Du' : prof(u).name)}</span>`).join('')}</div>`;
}

/* ---------- Seiten ---------- */
const seg = (key, opts, cls = '') => `<div class="seg ${cls}" role="group">${opts.map(([v, t]) => `<button type="button" data-set="${key}" data-v="${v}" aria-pressed="${String(S[key]) === String(v)}">${t}</button>`).join('')}</div>`;
const sportSeg = key => seg(key, MOVE.map(a => [a, SPORTS[a].t]));
const pct = (v, z) => (z ? Math.min(100, v / z * 100) : 0);
function entryLine(e, u) {
  const s = SPORTS[e.a], sub = [e.s && C.dur(e.s), e.s && e.a === 'run' && C.dur(e.s / e.k) + ' /km', e.s && e.a !== 'run' && fmt(e.k / e.s * 3600) + ' km/h', e.t && e.t + ' Uhr', e.q && e.q.filter(q => BY[q] && !BY[q].auto).map(q => BY[q].i).join(' ')].filter(Boolean).join(' · ');
  return `<span class="ava">${u ? face(u) : s.i}</span><span class="g"><b>${u ? esc(prof(u).name) + ': ' : ''}${s.t}</b><span class="mute">${C.dateDE(e.d, true)}${sub ? ' · ' + sub : ''}</span></span>${e.k ? `<span class="num">${fmt2(e.k)} km</span>` : ''}`;
}
const V = {
  start() {
    const Y = year(mine()), R = results(mine()), wk = C.weekOf(now()), st = C.streaks(Y.list, now()), g = Y.goals.run, r = C.km(Y.list, 'run'), T = C.doy(now()) / C.daysIn(S.year), diff = r - g * T;
    const lead = !g ? 'Setz dir ein Jahresziel, dann läufst du durch die Landschaft.' : r >= g ? `Jahresziel geschafft: ${fmt(r)} von ${fmt(g)} km!` : Math.abs(diff) < .5 ? 'Du bist genau im Plan.' : diff > 0 ? `Du bist ${fmt(diff)} km vor deinem Jahresplan.` : `${fmt(-diff)} km bis zu deinem Jahresplan. Schritt für Schritt!`;
    const near = ALL.filter(c => c.auto && !c.hidden && !R[c.id].d && R[c.id].v > 0 && R[c.id].z > 1).sort((a, b) => R[b.id].v / R[b.id].z - R[a.id].v / R[a.id].z).slice(0, 4);
    const feed = okFriends().flatMap(u => year(u).list.filter(e => e.a !== 'rest').slice(-4).map(e => ({ u, e }))).sort((a, b) => (a.e.d < b.e.d ? 1 : -1)).slice(0, 5);
    const mk = MONTHS.map((_, i) => C.km(Y.list.filter(e => +e.d.slice(5, 7) === i + 1), S.bars)), mx = Math.max(1, ...mk);
    return landscape() + (S.scene ? `<div class="card row" style="margin-top:12px"><span class="grow">Vorschau: <b>${SC.sceneName(S.scene)}</b></span><button class="btn small" data-scene="${SC.sceneOf(C.today())}">Zurück zu heute</button></div>` : '') + `<div class="lead"><h1>${SC.greeting(scene(), C.today()) || 'Hallo'}, ${esc(prof(mine()).name)}!</h1><p>${lead}</p></div>
    <div class="trio"><div><b>${fmt(C.km(Y.list.filter(e => e.d >= wk)))}</b><span>km diese Woche</span></div><div><b>${st.now}</b><span>${st.now > 2 ? '<i class="fire">🔥</i> ' : ''}${st.now === 1 ? 'Tag' : 'Tage'} am Stück</span></div><div><b>${count(R)}</b><span>von 200 Challenges</span></div></div>
    <h2>Deine Jahresziele</h2><div class="card">${MOVE.map(a => { const v = C.km(Y.list, a), z = Y.goals[a]; return `<div class="goal"><div><span>${SPORTS[a].i} ${SPORTS[a].t}</span><span>${fmt(v)}${z ? ' / ' + fmt(z) : ''} km</span></div>${z ? `<div class="bar"><i style="width:${pct(v, z)}%;--c:${SPORTS[a].c}"></i></div>` : ''}</div>`; }).join('')}<button class="link" data-act="goals">Ziele ändern</button></div>
    ${near.length ? `<h2>Fast geschafft</h2><div class="card">${near.map(c => `<button class="li" data-ch="${c.id}"><span class="ava">${c.i}</span><span class="g"><b>${c.t}</b><span class="mute">${fmt(R[c.id].v)} von ${fmt(R[c.id].z)}</span><span class="bar" style="display:block;margin-top:4px"><i style="width:${pct(R[c.id].v, R[c.id].z)}%;--c:var(--gold)"></i></span></span></button>`).join('')}</div>` : ''}
    <h2>Kilometer pro Monat</h2>${sportSeg('bars')}<div class="card" style="margin-top:10px"><div class="months">${mk.map((v, i) => `<div><b>${v ? Math.round(v) : ''}</b><i style="height:${v / mx * 100}%;--c:${SPORTS[S.bars].c}"></i><span>${MONTHS[i][0]}</span></div>`).join('')}</div><button class="link" data-tab="statistik">Alle Statistiken ansehen</button></div>
    ${feed.length ? `<h2>Neues von Freunden</h2><div class="card">${feed.map(f => `<div class="li">${entryLine(f.e, f.u)}</div>`).join('')}</div>` : ''}`;
  },
  kalender() {
    const Y = year(mine()), by = {}; Y.list.forEach(e => (by[e.d] = by[e.d] || []).push(e));
    const m = S.month, first = `${S.year}-${C.pad(m + 1)}-01`, len = new Date(S.year, m + 1, 0).getDate(), t = C.today(), ml = Y.list.filter(e => e.d.startsWith(first.slice(0, 7)));
    const cells = Array.from({ length: C.wday(first) }, () => '<span></span>').join('') + Array.from({ length: len }, (_, i) => {
      const d = `${S.year}-${C.pad(m + 1)}-${C.pad(i + 1)}`, es = by[d] || [], k = C.km(es);
      return `<button class="day ${d === t ? 'now' : ''}" data-day="${d}" ${d > t ? 'disabled' : ''} aria-label="${C.dateDE(d, true)}${k ? ', ' + fmt(k) + ' km' : es.length ? ', Rasttag' : ''}"><span>${i + 1}</span><span class="k">${k ? fmt(k) : ''}</span><span class="dots">${[...new Set(es.map(e => e.a))].map(a => `<i style="--c:${SPORTS[a].c}"></i>`).join('')}</span></button>`;
    }).join('');
    const mx = Math.max(8, ...Object.values(by).map(es => C.km(es)));
    return `<div class="row" style="justify-content:space-between;margin:10px 0 14px"><button class="btn sec small" data-act="mprev" aria-label="Voriger Monat" ${m ? '' : 'disabled'}>‹</button><h1>${MONTHS[m]}</h1><button class="btn sec small" data-act="mnext" aria-label="Nächster Monat" ${m < 11 ? '' : 'disabled'}>›</button></div>
    <div class="cal">${C.WD.map(w => `<span class="wd">${w}</span>`).join('')}${cells}</div>
    <div class="key">${Object.values(SPORTS).map(s => `<span><i style="background:${s.c};border-radius:50%"></i>${s.t}</span>`).join('')}</div>
    <p style="margin-top:12px"><b>${fmt(C.km(ml))} km</b> an ${C.activeDays(ml)} Tagen im ${MONTHS[m]}</p>
    <h2>Das ganze Jahr</h2><div class="heat">${MONTHS.map((n, i) => `<span>${n.slice(0, 3)}</span><div>${Array.from({ length: new Date(S.year, i + 1, 0).getDate() }, (_, j) => { const es = by[`${S.year}-${C.pad(i + 1)}-${C.pad(j + 1)}`], k = es ? C.km(es) : 0; return `<i${es ? ` style="background:${k ? `color-mix(in srgb,var(--run) ${Math.round(30 + 70 * Math.min(1, k / mx))}%,var(--panel))` : 'var(--rest)'}"` : ''}></i>`; }).join('')}</div>`).join('')}</div><p class="mute" style="margin-top:8px">Je kräftiger das Rot, desto mehr Kilometer. Braun ist ein Rasttag.</p>`;
  },
  statistik() {
    const ys = []; for (let y = 2026; y <= thisYear(); y++) ys.push(...year(mine(), y).list);
    return ST.view({ list: ys, per: S.per, act: S.act, at: S.at, today: C.today(), goals: year(mine()).goals, seg });
  },
  challenges() {
    const R = results(mine()), h = ALL.filter(c => c.hidden), hd = h.filter(c => R[c.id].d).length, f = S.cat;
    const list = ALL.filter(c => f === 'alle' || (f === 'offen' ? !R[c.id].d && !c.hidden : f === 'fertig' ? R[c.id].d : c.c === f));
    if (f === 'fertig') list.sort((a, b) => (R[a.id].d < R[b.id].d ? 1 : -1));
    if (f === 'offen') list.sort((a, b) => R[b.id].v / R[b.id].z - R[a.id].v / R[a.id].z);
    return `<h1 style="margin-top:8px">${count(R)} von 200 geschafft</h1><p class="mute" style="margin:4px 0 12px">Davon ${hd} von 30 versteckten. Die verraten sich erst, wenn du sie erfüllst.</p><div class="bar" style="margin-bottom:14px"><i style="width:${count(R) / 2}%;--c:var(--gold)"></i></div>
    ${seg('cat', [['offen', 'Offen'], ['fertig', 'Geschafft'], ['alle', 'Alle'], ...Object.entries(CATS).map(([k, v]) => [k, v[0] + ' ' + v[1]])])}
    <div class="tiles">${list.map(c => tile(c, R[c.id])).join('') || '<p class="mute">Hier ist noch nichts. Trag deine erste Aktivität ein!</p>'}</div>`;
  },
  freunde() {
    const ok = okFriends(), inn = S.friends.filter(f => f.status !== 'ok' && f.from !== mine()), out = S.friends.filter(f => f.status !== 'ok' && f.from === mine()), all = [mine(), ...ok];
    const t = now(), from = S.cmpT === 'woche' ? C.weekOf(t) : S.cmpT === 'monat' ? t.slice(0, 7) : S.year + '-', a = S.cmpA;
    const val = u => a === 'chal' ? count(results(u)) : C.km(year(u).list.filter(e => S.cmpT === 'jahr' ? true : e.d >= from), a === 'all' ? '' : a);
    const rank = all.map(u => ({ u, v: val(u) })).sort((x, y) => y.v - x.v), mx = Math.max(1e-9, rank[0].v);
    return `<h1 style="margin:8px 0 12px">Freunde</h1>
    ${inn.map(f => `<div class="card row" style="margin-bottom:10px"><span class="ava">${face(f.other)}</span><b class="grow">${esc(prof(f.other).name)} möchte sich mit dir vergleichen</b><button class="btn small" data-acc="${f.other}">Annehmen</button><button class="btn sec small" data-rem="${f.other}">Ablehnen</button></div>`).join('')}
    ${ok.length ? `${seg('cmpA', [['run', 'Laufen'], ['walk', 'Gehen'], ['bike', 'Rad'], ['all', 'Alles'], ['chal', 'Challenges']])}${a === 'chal' ? '' : `<div style="margin-top:8px">${seg('cmpT', [['woche', 'Woche'], ['monat', 'Monat'], ['jahr', 'Jahr']], 'fill')}</div>`}
    <div class="card" style="margin-top:12px">${rank.map((r, i) => `<button class="li" ${r.u === mine() ? 'data-tab="profil"' : `data-duel="${r.u}"`}><span class="pos">${i + 1}</span><span class="ava">${face(r.u)}</span><span class="g"><b>${r.u === mine() ? 'Du' : esc(prof(r.u).name)}</b><span class="bar" style="display:block"><i style="width:${r.v / mx * 100}%;--c:${COL[all.indexOf(r.u) % 7]}"></i></span></span><span class="num">${fmt(r.v)}${a === 'chal' ? '' : ' km'}</span></button>`).join('')}</div><p class="mute" style="margin-top:8px">Tippe auf jemanden für das direkte Duell.</p>
    ${a === 'chal' ? '' : `<h2>Verlauf im Jahr</h2><div class="card">${lines(all.slice(0, 7), a)}</div>`}` : '<div class="card"><h3>Noch keine Freunde</h3><p style="margin-top:6px">Schick jemandem deinen Freundescode oder gib unten einen ein. Verglichen wird erst, wenn beide zugestimmt haben.</p></div>'}
    ${S.role === 'admin' ? `<h2>Jemanden in die App einladen</h2><div class="card stack"><p class="mute">Für alle, die Laufjahr noch nicht haben. Du bekommst einen Link zum Verschicken.</p>${inviteForm()}</div>` : ''}
    <h2>Dein Freundescode</h2><div class="card row"><span class="code grow">${pretty(prof(mine()).code)}</span><button class="btn small" data-act="sharecode">Teilen</button></div><p class="mute" style="margin-top:8px">Für alle, die schon ein Konto haben.</p>
    <h2>Freund hinzufügen</h2><form class="card row" data-form="friend"><input class="grow" name="code" aria-label="Freundescode" placeholder="ABCD-EFGH" autocomplete="off" autocapitalize="characters" value="${esc(link.f ? pretty(link.f) : '')}" style="width:auto"><button class="btn">Anfragen</button></form>
    ${out.length ? `<h2>Wartet auf Antwort</h2><div class="card">${out.map(f => `<div class="li"><span class="ava">${face(f.other)}</span><b class="g">${esc(prof(f.other).name)}</b><button class="btn sec small" data-rem="${f.other}">Zurückziehen</button></div>`).join('')}</div>` : ''}`;
  },
  profil() {
    const p = prof(mine());
    return `<h1 style="margin:8px 0 12px">Dein Profil</h1><div class="card row" style="margin-bottom:12px"><span class="ava big">${face(mine())}</span><div class="grow"><b>Profilbild</b><p class="mute">${p.pic ? 'Freunde sehen dein Foto statt des Icons.' : 'Nimm ein eigenes Foto oder unten ein Icon.'}</p><div class="row" style="margin-top:8px"><label class="btn small file">Foto wählen<input type="file" id="pic" accept="image/*"></label>${p.pic ? '<button class="btn sec small" data-act="nopic">Entfernen</button>' : ''}</div></div></div><form class="card stack" data-form="profile"><label>Name<input name="name" maxlength="24" required value="${esc(p.name)}"></label><div><b>Icon</b>${iconGrid(p.icon)}</div><button class="btn">Speichern</button></form>
    <h2>Jahresziele ${S.year}</h2><div class="card"><p>${MOVE.map(a => `${SPORTS[a].t}: <b>${year(mine()).goals[a] ? fmt(year(mine()).goals[a]) + ' km' : 'kein Ziel'}</b>`).join(' · ')}</p><button class="link" data-act="goals">Ziele ändern</button></div>
    ${S.role === 'admin' ? `<h2>Einladungen</h2><div class="card stack"><p class="mute">Nur mit einer Einladung kommt jemand in die App. Jede gilt einmal und 14 Tage lang.</p>${inviteForm()}<div id="inv"></div></div>` : ''}
    <h2>Landschaften</h2><div class="card"><p>Die Startseite wechselt mit Jahreszeit und Feiertag.</p><button class="link" data-act="gallery">Alle ansehen</button></div>
    <h2>App-Version</h2><div class="card"><p><b>Laufjahr ${VERSION}</b></p><p class="mute" id="upinfo">${upText()}</p><p style="margin-top:8px"><b>Neu dabei:</b> ${NEWS.join('. ')}.</p><button class="btn ${UP.state.next ? '' : 'sec'}" data-act="${UP.state.next ? 'update' : 'upcheck'}" style="margin-top:12px">${UP.state.next ? 'Jetzt aktualisieren' : 'Nach Updates suchen'}</button></div>
    <h2>Konto und Daten</h2><div class="card"><p>Angemeldet als <b style="overflow-wrap:anywhere">${esc(S.user.email)}</b></p><div class="row" style="margin-top:12px"><button class="btn sec" data-act="logout">Abmelden</button><button class="btn sec" data-act="export">Meine Daten herunterladen</button><button class="btn warn" data-act="wipe">Konto löschen</button></div><button class="link" data-act="privacy">Datenschutz</button></div>`;
  }
};
function tile(c, r) {
  if (c.hidden && !r.d) return `<button class="tile hid" data-ch="${c.id}"><span class="e">?</span><b>Noch geheim</b><small>Eine versteckte Challenge</small></button>`;
  return `<button class="tile ${r.d ? 'done' : ''}" data-ch="${c.id}"><span class="e">${c.i}</span><b>${c.t}</b><small>${r.d ? 'Geschafft am ' + C.dateDE(r.d) : c.x}</small>${!r.d && r.z > 1 ? `<span class="bar"><i style="width:${pct(r.v, r.z)}%;--c:var(--gold)"></i></span>` : ''}</button>`;
}
const iconGrid = cur => `<div class="iconbox" tabindex="0" role="group" aria-label="Icon wählen">${C.ICON_SETS.map(([t, l]) => `<h4>${t}</h4><div class="icons">${l.map(i => `<button type="button" data-icon="${i}" aria-pressed="${i === cur}" aria-label="Icon ${i}">${i}</button>`).join('')}</div>`).join('')}</div>`;

/* ---------- Fenster ---------- */
let back = null;
const isOpen = () => $('#modal').classList.contains('open');
function open(title, html) { if (!isOpen()) back = document.activeElement; $('#sheet').innerHTML = `<div class="shead"><h2 id="mT" style="margin:6px 0 0">${title}</h2><button class="x" data-act="close" aria-label="Schließen">✕</button></div>${html}`; $('#modal').classList.add('open'); $('#sheet').scrollTop = 0; document.body.style.overflow = 'hidden'; }
function close() { $('#modal').classList.remove('open'); $('#sheet').innerHTML = ''; document.body.style.overflow = ''; if (back && document.contains(back)) back.focus(); render(); }

let E = null;                                                                // Eintrag in Bearbeitung
function entrySheet(e, d) {
  E = e ? { ...e, q: [...(e.q || [])], old: true } : { id: nid(), d: d || C.today(), a: 'run', q: [] };
  const s = E.s || 0, R = results(mine());
  open(e ? 'Eintrag ändern' : 'Aktivität eintragen', `<form class="stack" data-form="entry" novalidate>
    <div class="seg fill" role="group" aria-label="Sportart">${Object.entries(SPORTS).map(([k, v]) => `<button type="button" data-sport="${k}" aria-pressed="${k === E.a}">${v.i} ${v.t}</button>`).join('')}</div>
    <label>Datum<input type="date" name="d" value="${E.d}" min="2026-01-01" max="${C.today()}" required></label>
    <div id="move" class="stack" ${E.a === 'rest' ? 'hidden' : ''}>
      <label>Strecke in km<input name="k" inputmode="decimal" autocomplete="off" placeholder="z. B. 5,2" value="${E.k ? String(E.k).replace('.', ',') : ''}"></label>
      <div><b style="font-size:14px">Dauer (optional)</b><div class="three" style="margin-top:4px"><label>Std.<input name="h" inputmode="numeric" value="${s >= 3600 ? Math.floor(s / 3600) : ''}"></label><label>Min.<input name="m" inputmode="numeric" value="${s ? Math.floor(s % 3600 / 60) : ''}"></label><label>Sek.<input name="s" inputmode="numeric" value="${s ? s % 60 : ''}"></label></div><p class="mute" id="pace" style="margin-top:6px"></p></div>
      <label>Startzeit (optional)<input type="time" name="t" value="${E.t || ''}"></label>
      <div><b style="font-size:14px">Was war dabei?</b><p class="mute">Hier hakst du Challenges ab, die die App nicht selbst erkennt.</p>
      ${['wet', 'ort', 'nat', 'soc', 'fun'].map(c => { const l = MANUAL.filter(x => x.c === c); return `<details ${l.some(x => E.q.includes(x.id)) ? 'open' : ''}><summary>${CATS[c][0]} ${CATS[c][1]} <span class="mute">${l.filter(x => R[x.id].d).length} / ${l.length}</span></summary><div class="chips">${l.map(x => `<button type="button" class="chip" data-q="${x.id}" aria-pressed="${E.q.includes(x.id)}" title="${x.x}">${x.i} ${x.t}${R[x.id].d ? ' ✓' : ''}</button>`).join('')}</div></details>`; }).join('')}</div>
    </div>
    <p class="err" role="alert"></p><button class="btn wide">Speichern</button>${e ? '<button type="button" class="btn warn wide" data-act="del">Eintrag löschen</button>' : ''}</form>`);
  paceHint();
}
const num = v => { const x = parseFloat(String(v).replace(',', '.')); return x > 0 && isFinite(x) ? x : 0; };
const secs = f => Math.round(num(f.h.value)) * 3600 + Math.round(num(f.m.value)) * 60 + Math.round(num(f.s.value));
function paceHint() { const f = $('[data-form=entry]'); if (!f) return; const k = num(f.k.value), s = secs(f); $('#pace').textContent = k && s ? (E.a === 'run' ? `Pace ${C.dur(s / k)} min/km · ` : '') + `${fmt(k / s * 3600)} km/h` : ''; }
function daySheet(d) {
  const es = year(mine()).list.filter(e => e.d === d);
  if (!es.length) return entrySheet(null, d);
  open(C.dateDE(d, true), `<div>${es.map(e => `<button class="li" data-edit="${e.id}">${entryLine(e)}</button>`).join('')}</div><button class="btn wide" data-new="${d}">Weitere Aktivität eintragen</button>`);
}
async function saveEntry(f) {
  const err = $('.err', f), d = f.d.value; let e = { d, a: E.a };
  if (!C.validDate(d) || d > C.today() || d < '2026-01-01') return (err.textContent = 'Bitte ein gültiges Datum wählen, das nicht in der Zukunft liegt.');
  if (E.a !== 'rest') {
    const k = Math.round(num(f.k.value) * 100) / 100, s = secs(f), v = k && s ? k / s * 3600 : 0;
    if (!k || k > 1000) return (err.textContent = 'Bitte gib die Strecke in Kilometern ein.');
    if (s >= 172800) return (err.textContent = 'Die Dauer ist zu lang. Bitte prüfe Stunden und Minuten.');
    if (v > { run: 30, walk: 15, bike: 90 }[E.a]) return (err.textContent = `Das wären ${fmt(v)} km/h. Bitte prüfe Strecke und Dauer.`);
    e.k = k; if (s) e.s = s; if (f.t.value) e.t = f.t.value.slice(0, 5); if (E.q.length) e.q = E.q;
  }
  const y = +d.slice(0, 4), oldY = E.old ? +year(mine()).list.find(x => x.id === E.id).d.slice(0, 4) : y, cur = y === S.year, before = cur && results(mine());
  const fail = x => toast(say(x)); DB.saveEntry(y, E.id, e).catch(fail); if (oldY !== y) DB.dropEntry(oldY, E.id).catch(fail);
  if (!cur) { close(); return toast(`Gespeichert im Jahr ${y}.`); }
  const list = C.cleanYear({ e: Object.fromEntries([...year(mine()).list.filter(x => x.id !== E.id).map(x => [x.id, x]), [E.id, e]]) }, y).list, after = evaluate(list, y, okFriends().map(u => year(u).list));
  const neu = ALL.filter(c => after[c.id].d && !before[c.id].d); close();
  if (!neu.length) return toast(E.a === 'rest' ? 'Rasttag eingetragen. Gute Erholung!' : 'Gespeichert. Stark!');
  confetti(neu.map(c => c.i)); open(neu.length === 1 ? 'Challenge geschafft!' : `${neu.length} Challenges geschafft!`, `<div class="stack">${neu.slice(0, 12).map((c, i) => `<div class="card row won" style="animation-delay:${i * .12}s"><span class="medal">${c.i}</span><span class="grow"><b class="num" style="font-size:18px">${c.t}</b><br><span class="mute">${c.hidden ? 'Versteckte Challenge entdeckt! ' : ''}${c.x}</span></span></div>`).join('')}${neu.length > 12 ? `<p class="mute">und ${neu.length - 12} weitere</p>` : ''}</div><button class="btn wide" data-act="close">Weiter</button>`);
}
function chSheet(id) {
  const c = BY[id], r = results(mine())[id], secret = c.hidden && !r.d;
  const who = okFriends().filter(u => results(u)[id].d);
  open(secret ? 'Noch geheim' : c.t, `<div class="stack mid"><span class="e">${secret ? '❔' : c.i}</span><p>${secret ? 'Diese Challenge zeigt sich erst, wenn du sie erfüllst. Probier einfach mal etwas Neues aus: andere Tage, andere Zeiten, andere Strecken.' : c.x}</p>${r.d ? `<b>Geschafft am ${C.dateDE(r.d, true)}</b>` : secret ? '' : `<b>${r.z > 1 ? `${fmt(r.v)} von ${fmt(r.z)}` : 'Noch offen'}</b>`}${secret ? '' : `<p class="mute">${c.auto ? 'Wird automatisch aus deinen Einträgen erkannt.' : 'Zum Abhaken: beim Eintragen unter „Was war dabei?“ antippen.'}</p>`}${who.length ? `<p>${secret ? 'Schon entdeckt von' : 'Schon geschafft von'} ${who.map(u => `<span class="fi">${face(u)}</span> ` + esc(prof(u).name)).join(', ')}</p>` : ''}</div><button class="btn wide" data-act="close">Schließen</button>`);
}
function duel(u) {
  const a = year(mine()).list, b = year(u).list, p = prof(u), pa = C.pace(a), pb = C.pace(b), mxr = l => Math.max(0, ...l.filter(e => e.a === 'run').map(e => e.k)), t = l => C.sum(l, e => e.s || 0);
  const rows = [['Laufen', C.km(a, 'run'), C.km(b, 'run'), v => fmt(v) + ' km'], ['Gehen', C.km(a, 'walk'), C.km(b, 'walk'), v => fmt(v) + ' km'], ['Rad', C.km(a, 'bike'), C.km(b, 'bike'), v => fmt(v) + ' km'], ['Aktive Tage', C.activeDays(a), C.activeDays(b), String], ['Längster Lauf', mxr(a), mxr(b), v => fmt(v) + ' km'], ['Pace im Schnitt', pa ? -pa : -1e9, pb ? -pb : -1e9, v => (v < -1e8 ? 'keine' : C.dur(-v) + ' /km')], ['Beste Serie', C.streaks(a, now()).best, C.streaks(b, now()).best, v => v + (v === 1 ? ' Tag' : ' Tage')], ['Zeit unterwegs', t(a), t(b), v => Math.floor(v / 3600) + ' Std. ' + Math.floor(v % 3600 / 60)], ['Challenges', count(results(mine())), count(results(u)), String]];
  open(`Du gegen ${esc(p.name)}`, `<table><thead><tr><th>${S.year}</th><th><span class="fi">${face(mine())}</span> Du</th><th><span class="fi">${face(u)}</span> ${esc(p.name)}</th></tr></thead><tbody>${rows.map(([n, x, y, f]) => `<tr><td>${n}</td><td class="${x > y ? 'win' : ''}">${f(x)}</td><td class="${y > x ? 'win' : ''}">${f(y)}</td></tr>`).join('')}</tbody></table><button class="btn warn" data-rem="${u}">Freundschaft beenden</button>`);
}
const goalSheet = () => open(`Jahresziele ${S.year}`, `<form class="stack" data-form="goals"><p class="mute">Leer lassen heißt: kein Ziel. Du kannst sie jederzeit ändern.</p>${MOVE.map(a => `<label>${SPORTS[a].i} ${SPORTS[a].t} in km<input name="${a}" inputmode="numeric" value="${year(mine()).goals[a] || ''}" placeholder="${{ run: 500, walk: 300, bike: 1000 }[a]}"></label>`).join('')}<button class="btn wide">Speichern</button></form>`);
const privacy = () => open('Datenschutz', `<div class="stack"><p><b>Gespeichert wird:</b> deine E-Mail-Adresse für die Anmeldung, dein Name, Icon und (falls du willst) Profilbild, deine Ziele und deine Einträge (Datum, Sportart, Strecke, Dauer, Startzeit, abgehakte Challenges). Kein Standort, keine Werbung, keine Auswertung durch Dritte.</p><p><b>Wo:</b> bei Google Firebase. Die Trainingsdaten liegen in Frankfurt, die Anmeldung kann Google auch in den USA verarbeiten. Dein Passwort sieht nur die Anmeldung von Google, niemals diese App-Datenbank.</p><p><b>Wer sieht was:</b> Deine Einträge sehen nur du und Freunde, die ihr beide bestätigt habt. Name, Icon und Profilbild sehen auch Leute mit offener Anfrage. Wer das Firebase-Projekt verwaltet, kann technisch auf die Datenbank zugreifen.</p><p><b>Deine Rechte:</b> Im Profil kannst du alles herunterladen oder dein Konto mit allen Daten sofort löschen.</p></div>`);

/* ---------- Anmeldung ---------- */
let mode = 'login', pick = '👟';
function authView() {
  const reg = mode === 'register', res = mode === 'reset';
  $('#top').innerHTML = '<span class="brand">Laufjahr</span>'; $('#nav').hidden = true;
  $('#main').innerHTML = `<div class="auth"><h1>${reg ? 'Konto erstellen' : res ? 'Passwort vergessen' : 'Willkommen zurück'}</h1><p style="margin-top:6px">${reg ? 'Dein Sportjahr mit 200 Challenges, gemeinsam mit Freunden. Du brauchst dafür eine Einladung.' : res ? 'Wir schicken dir einen Link zum Zurücksetzen.' : 'Dein Sportjahr mit 200 Challenges, gemeinsam mit Freunden.'}</p>
  <form data-form="auth"><label>E-Mail<input type="email" name="mail" autocomplete="email" required></label>${res ? '' : `<label>Passwort${reg ? ' (mindestens 10 Zeichen)' : ''}<input type="password" name="pw" autocomplete="${reg ? 'new-password' : 'current-password'}" ${reg ? 'minlength="10"' : ''} required></label>`}<p class="err" role="alert"></p><button class="btn wide">${reg ? 'Konto erstellen' : res ? 'Link schicken' : 'Anmelden'}</button></form>
  ${res ? '' : '<div class="or">oder</div><button class="btn sec wide" data-act="google">Mit Google anmelden</button>'}
  <div class="row" style="justify-content:space-between;margin-top:14px"><button class="link" data-mode="${reg || res ? 'login' : 'register'}">${reg || res ? 'Zur Anmeldung' : 'Neu hier? Konto erstellen'}</button>${reg || res ? '' : '<button class="link" data-mode="reset">Passwort vergessen</button>'}</div><button class="link" data-act="privacy">Datenschutz</button></div>`;
}
function joinView(onlyProfile) {
  $('#top').innerHTML = '<span class="brand">Laufjahr</span><button class="btn sec small" data-act="logout">Abmelden</button>'; $('#nav').hidden = true;
  $('#main').innerHTML = `<div class="auth"><h1>Fast geschafft</h1><p style="margin-top:6px">Wie sollen dich deine Freunde sehen?</p><form data-form="${onlyProfile ? 'first' : 'join'}">${onlyProfile ? '' : `<label>Einladungscode<input name="inv" required autocomplete="off" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX-XXXX" value="${link.e ? pretty(link.e) : ''}"></label>`}<label>Dein Name<input name="name" maxlength="24" required autocomplete="nickname"></label><div><b style="font-size:14px">Dein Icon</b>${iconGrid(pick)}</div><p class="err" role="alert"></p><button class="btn wide">Los geht’s</button></form></div>`;
}

/* ---------- Rahmen ---------- */
const NAV = [['start', 'Start', '<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>'], ['kalender', 'Kalender', '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'], ['statistik', 'Statistik', '<path d="M4 20V11M10 20V4M16 20v-6M21 20H3"/>'], ['challenges', 'Challenges', '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5"/>'], ['freunde', 'Freunde', '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7s7 3 7 7M16 4.500a4 4 0 0 1 0 7M18 14.500c2.500.8 4 3.200 4 6.500"/>']];
function render() {
  if (!S.ready) return;
  if (isOpen() || (document.activeElement && $('#main').contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName))) { dirty = true; return; }
  dirty = false;
  const req = S.friends.filter(f => f.status !== 'ok' && f.from !== mine()).length, ys = []; for (let y = thisYear(); y >= 2026; y--) ys.push(y);
  $('#top').innerHTML = `<span class="brand">Laufjahr</span>${ys.length > 1 ? `<select id="year" aria-label="Jahr">${ys.map(y => `<option ${y === S.year ? 'selected' : ''}>${y}</option>`).join('')}</select>` : `<b class="num" style="font-size:20px">${S.year}</b>`}<button class="ava" data-tab="profil" aria-label="Dein Profil">${face(mine())}</button>`;
  $('#nav').hidden = false;
  $('#nav').innerHTML = NAV.map(n => `<button data-tab="${n[0]}" ${S.tab === n[0] ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${n[2]}</svg>${n[1]}${n[0] === 'freunde' && req ? `<span class="badge">${req}</span>` : ''}</button>`).join('') + '<button class="plus" data-act="add" aria-label="Aktivität eintragen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>';
  const sc = [...document.querySelectorAll('#main .seg')].map(x => x.scrollLeft);
  const view = [S.tab, S.per, S.act, S.at, S.month, S.year, S.cmpA, S.cmpT, S.bars].join(), fresh = view !== shown, page = S.tab !== shown.split(',')[0]; shown = view;
  $('#main').className = fresh ? 'fresh' + (page ? ' page' : '') : ''; clearTimeout(fT); if (fresh) fT = setTimeout(() => { $('#main').className = ''; }, 1500);
  $('#main').innerHTML = V[S.tab](); if (fresh) countUp(); SC.start($('.hero canvas'));
  document.querySelectorAll('#main .seg').forEach((x, i) => { x.scrollLeft = sc[i] || 0; });
  if (S.tab === 'profil' && S.role === 'admin') listInvites();
}
let fT; let shown = '';
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function countUp() {                                                        // Kennzahlen zählen beim Öffnen hoch
  if (calm()) return; const l = [...document.querySelectorAll('.trio b,.quad b')].filter(b => /^[\d.]+(,\d)?$/.test(b.textContent)).map(b => ({ b, end: b.textContent, v: parseFloat(b.textContent.replace(/\./g, '').replace(',', '.')) })), t0 = performance.now();
  const go = t => { const q = Math.min(1, (t - t0) / 700), k = 1 - (1 - q) ** 3; l.forEach(o => { o.b.textContent = q < 1 ? (o.end.includes(',') ? fmt(o.v * k) : Math.round(o.v * k).toLocaleString('de-DE')) : o.end; }); if (q < 1) requestAnimationFrame(go); }; requestAnimationFrame(go);
}
let rT; const later = () => { clearTimeout(rT); rT = setTimeout(render, 60); };
async function listInvites() {
  try { const l = await DB.invites(), b = $('#inv'); if (!b) return; b.innerHTML = l.sort((x, y) => y.exp - x.exp).map(i => `<div class="li"><span class="g"><b>${esc(i.note || 'Ohne Namen')}</b><span class="mute">${i.used ? 'eingelöst' : i.exp < Date.now() ? 'abgelaufen' : 'offen bis ' + new Date(i.exp).toLocaleDateString('de-DE')}</span></span>${i.used ? '' : `${i.exp > Date.now() ? `<button class="btn small" data-sinv="${i.code}">Teilen</button>` : ''}<button class="btn sec small" data-dinv="${i.code}">Löschen</button>`}</div>`).join(''); } catch (e) { say(e); }
}
const inviteUrl = c => `${home()}#einladung=${c}&freund=${prof(mine()).code}`;
const INVITE = `Mach mit bei Laufjahr!

1. Öffne den Link in Safari (Android: Chrome) und erstelle dein Konto. Dein Einladungscode ist schon eingetragen.
2. Tippe auf „Teilen“ und dann auf „Zum Home-Bildschirm“ (Android: Menü, „App installieren“).
3. Öffne Laufjahr dort und melde dich an.

Der Link gilt nur für dich, einmal und 14 Tage lang:`;
const inviteForm = () => `<form class="row" data-form="invite"><input class="grow" name="note" maxlength="40" placeholder="Für wen? (nur du siehst das)" aria-label="Für wen" style="width:auto"><button class="btn">Einladung erstellen</button></form>`;
function shareInvite(c, note) { open(note ? `Einladung für ${esc(note)}` : 'Einladung', `<div class="stack"><p>In diesem Link stecken der Einladungscode und dein Freundescode. Nach der Anmeldung bekommst du automatisch eine Freundschaftsanfrage.</p><button class="btn wide" data-send="${c}">Link verschicken</button><button class="btn sec wide" data-copy="${c}">Link kopieren</button><p class="mute">Falls jemand den Code eintippen möchte: <b class="num" style="white-space:nowrap;user-select:all">${pretty(c)}</b></p><p class="mute">Jede Person braucht eine eigene Einladung.</p></div>`); }

/* ---------- Live-Verbindungen ---------- */
const stopAll = () => { Object.values(subs).forEach(f => f()); subs = {}; };
function watch(u) {
  const k = 'y' + u + S.year; for (const x of Object.keys(subs)) if (x.startsWith('y' + u) && x !== k) { subs[x](); delete subs[x]; }
  if (!subs[k]) subs[k] = DB.watchYear(u, S.year, d => { S.Y[u + k.slice(-4)] = d; later(); }, () => { delete S.Y[u + k.slice(-4)]; later(); });
}
function sync() {
  const ids = S.friends.map(f => f.other), ok = okFriends();
  for (let y = 2026; y <= thisYear(); y++) if (!subs['h' + y]) subs['h' + y] = DB.watchYear(mine(), y, d => { S.Y[mine() + y] = d; later(); }, () => {});
  for (const u of ids) if (!subs['p' + u]) subs['p' + u] = DB.watchProfile(u, p => { S.P[u] = p; later(); });
  ok.forEach(watch);
  for (const k of Object.keys(subs)) { const u = k[0] === 'p' ? k.slice(1) : k[0] === 'y' ? k.slice(1, -4) : null; if (!u || u === mine()) continue; if (k[0] === 'p' ? !ids.includes(u) : !ok.includes(u)) { subs[k](); delete subs[k]; if (k[0] === 'y') delete S.Y[u + k.slice(-4)]; } }
}
async function enter() {
  let m; try { m = await DB.member(); } catch (e) { $('#main').innerHTML = `<p class="load">${say(e)}<br><button class="btn sec" data-act="reload" style="margin-top:14px">Neu laden</button></p>`; return; }
  if (!m) return joinView();
  S.role = m.role; stopAll();
  subs.me = DB.watchProfile(mine(), (p, cached) => { if (!p) { if (!cached) { S.ready = false; joinView(true); } return; } S.me = p; const first = !S.ready; S.ready = true; first ? render() : later(); if (first && link.f) addFriend(link.f, true); });
  subs.fr = DB.watchFriends(l => { S.friends = l.filter(f => Array.isArray(f.users) && f.users.includes(mine())).map(f => ({ ...f, other: f.users.find(u => u !== mine()) })); sync(); later(); });
  sync();
}
async function addFriend(raw, auto) {
  const c = String(raw).toUpperCase().replace(/[^A-Z2-9]/g, ''); if (c.length !== 8) { toast('Ein Freundescode hat 8 Zeichen.'); return; }
  try { await DB.befriend(c); toast('Anfrage gesendet.'); clearLink(); } catch (e) { if (auto) clearLink(); toast(say(e, { 'permission-denied': 'Ihr seid schon verbunden oder die Anfrage läuft noch.' })); }
}
DB.onUser(u => { const same = S.user && u && S.user.uid === u.uid; S.user = u; if (same) return; stopAll(); S.ready = false; S.me = null; S.friends = []; S.P = {}; S.Y = {}; memo.clear(); evMemo = {}; if (u) enter(); else { if (link.e) mode = 'register'; authView(); } });

/* ---------- Updates ---------- */
const upText = () => UP.state.next ? `Version ${UP.state.next} ist da.` : UP.state.at ? `Du hast die neueste Version. Zuletzt geprüft um ${UP.state.at.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr.` : 'Die App sucht beim Öffnen selbst nach Updates.';
const changed = () => [...document.querySelectorAll('#main input')].some(x => x.value !== x.defaultValue);
const busy = () => !S.ready && !!$('[data-form]') && (document.activeElement.tagName === 'INPUT' || changed() || performance.now() > 15e3) || isOpen() || S.tab === 'profil' || changed();
function banner() { if ($('#upd')) return; const d = document.createElement('div'); d.id = 'upd'; d.setAttribute('role', 'status'); d.innerHTML = '<span>Neue Version verfügbar</span><button class="btn small" data-act="update">Aktualisieren</button>'; document.body.append(d); if (S.tab === 'profil') later(); }

/* ---------- Bedienung ---------- */
function move(n) { S.at = ST.step(S.per, S.at, n); if (S.at > C.today()) S.at = C.today(); if (S.at < ST.FIRST) S.at = ST.FIRST; const y = +S.at.slice(0, 4); if (y !== S.year) { S.year = y; sync(); } render(); }
function tip(ev) {                                                          // Werte beim Antippen oder Überfahren eines Diagramms
  const h = ev.target.closest && ev.target.closest('.hit'); document.querySelectorAll('.hit.on').forEach(x => x !== h && x.classList.remove('on')); document.querySelectorAll('.tip').forEach(t => { if (!h || !h.closest('.sfig').contains(t)) t.hidden = true; });
  if (!h) return; h.classList.add('on'); const f = h.closest('.sfig'), t = $('.tip', f), a = f.getBoundingClientRect(), b = h.getBoundingClientRect();
  t.replaceChildren(...h.dataset.tip.split('|').map((x, i) => { const e = document.createElement(i ? 'span' : 'b'); e.textContent = x; return e; })); t.hidden = false;
  t.style.left = Math.max(0, Math.min(a.width - t.offsetWidth, b.left - a.left + b.width / 2 - t.offsetWidth / 2)) + 'px';
}
document.addEventListener('pointerover', tip); document.addEventListener('pointerdown', tip);
const ACT = {
  update: async b => { const t = b.textContent; b.disabled = true; b.textContent = 'Wird aktualisiert …'; try { await UP.apply(); } catch (e) { b.disabled = false; b.textContent = t; toast(e.message === 'unvollständig' ? 'Das Update wird gerade noch verteilt. Versuch es in ein paar Minuten.' : 'Keine Verbindung. Bitte später noch einmal versuchen.'); } },
  upcheck: async b => { b.disabled = true; b.textContent = 'Suche …'; try { const neu = await UP.check() === 'neu'; toast(neu ? `Version ${UP.state.next} ist da.` : 'Du hast schon die neueste Version.'); } catch (_) { toast('Keine Verbindung. Bitte später noch einmal versuchen.'); } b.blur(); render(); },
  close, add: () => entrySheet(null, S.tab === 'kalender' && S.year === thisYear() && S.month !== new Date().getMonth() && `${S.year}-${C.pad(S.month + 1)}-01` < C.today() ? `${S.year}-${C.pad(S.month + 1)}-01` : S.year === thisYear() ? C.today() : `${S.year}-12-31`), goals: goalSheet, privacy, reload: () => location.reload(),
  gallery, nopic: async () => { const p = prof(mine()); try { await DB.saveProfile({ name: p.name, icon: p.icon, code: p.code }); toast('Foto entfernt.'); } catch (e) { toast(say(e)); } },
  pprev: () => move(-1), pnext: () => move(1),
  mprev: () => { S.month--; render(); }, mnext: () => { S.month++; render(); }, logout: () => DB.logout(),
  sharecode: () => share(`Vergleich dich mit mir bei Laufjahr! Mein Freundescode: ${pretty(prof(mine()).code)}`, `${home()}#freund=${prof(mine()).code}`),
  google: async b => { b.disabled = true; try { await DB.google(); } catch (e) { $('.err').textContent = say(e); } b.disabled = false; },
  del: b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Wirklich löschen?'; return; } DB.dropEntry(S.year, E.id).catch(e => toast(say(e))); close(); toast('Eintrag gelöscht.'); },
  export: async () => { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(await DB.exportAll(), null, 2)], { type: 'application/json' })); a.download = 'laufjahr-daten.json'; a.click(); } catch (e) { toast(say(e)); } },
  wipe: () => open('Konto löschen', `<form class="stack" data-form="wipe"><p>Dein Konto, alle Einträge aller Jahre und deine Freundschaften werden sofort und endgültig gelöscht. Lade deine Daten vorher herunter, wenn du sie behalten willst.</p>${S.user.google ? '<p class="mute">Zur Sicherheit meldest du dich gleich noch einmal bei Google an.</p>' : '<label>Dein Passwort zur Bestätigung<input type="password" name="pw" autocomplete="current-password" required></label>'}<p class="err" role="alert"></p><button class="btn warn wide">Endgültig löschen</button></form>`)
};
document.addEventListener('click', async ev => {
  if (ev.target.id === 'modal') return close();
  const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.act) return ACT[d.act](b);
  if (d.tab) { S.tab = d.tab; if (isOpen()) close(); else render(); scrollTo(0, 0); return; }
  if (d.set) { S[d.set] = d.v; return render(); }
  if (d.scene) { S.scene = d.scene === SC.sceneOf(C.today()) ? null : d.scene; S.tab = 'start'; close(); scrollTo(0, 0); return; }
  if (d.day) return daySheet(d.day);
  if (d.new) return entrySheet(null, d.new);
  if (d.edit) return entrySheet(year(mine()).list.find(e => e.id === d.edit));
  if (d.ch) return chSheet(d.ch);
  if (d.duel) return duel(d.duel);
  if (d.mode) { mode = d.mode; return authView(); }
  if (d.icon) { pick = d.icon; b.closest('.iconbox').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
  if (d.sport) { E.a = d.sport; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#move').hidden = E.a === 'rest'; return paceHint(); }
  if (d.q) { const on = E.q.includes(d.q); E.q = on ? E.q.filter(x => x !== d.q) : [...E.q, d.q]; return b.setAttribute('aria-pressed', !on); }
  try {
    if (d.acc) { await DB.accept(d.acc); toast('Ihr seid jetzt verbunden!'); }
    if (d.rem) { if (S.friends.find(f => f.other === d.rem && f.status === 'ok') && !d.sure) { d.sure = 1; b.textContent = 'Wirklich beenden?'; return; } await DB.unfriend(d.rem); if (isOpen()) close(); toast('Entfernt.'); }
    if (d.sinv) shareInvite(d.sinv);
    if (d.send) await share(INVITE, inviteUrl(d.send));
    if (d.copy) { await navigator.clipboard.writeText(`${INVITE} ${inviteUrl(d.copy)}`); toast('Einladung kopiert.'); }
    if (d.dinv) { await DB.dropInvite(d.dinv); listInvites(); }
  } catch (e) { toast(say(e)); }
});
document.addEventListener('submit', async ev => {
  ev.preventDefault(); const f = ev.target, k = f.dataset.form, b = $('button:not([type=button])', f), err = $('.err', f); if (k === 'entry') return saveEntry(f);
  if (err) err.textContent = ''; b.disabled = true;
  try {
    if (k === 'auth') { const m = f.mail.value.trim(); if (mode === 'register') await DB.register(m, f.pw.value); else if (mode === 'login') await DB.login(m, f.pw.value); else { await DB.reset(m).catch(e => { if (e.code !== 'auth/user-not-found') throw e; }); mode = 'login'; authView(); toast('Falls es ein Konto gibt, ist der Link unterwegs. Schau auch im Spam nach.'); } }
    if (k === 'join' || k === 'first') { const name = f.elements.name.value.trim(); if (!name) throw { code: 'x' }; if (k === 'join') { const c = f.inv.value.toUpperCase().replace(/[^A-Z2-9]/g, ''); if (c.length !== 16) { err.textContent = 'Der Einladungscode hat 16 Zeichen.'; b.disabled = false; return; } await DB.join(c, name, pick); link.e = ''; } else await DB.createProfile(name, pick); document.activeElement.blur(); await enter(); }
    if (k === 'friend') { document.activeElement.blur(); await addFriend(f.code.value); }
    if (k === 'profile') { const p = prof(mine()), ic = $('[data-icon][aria-pressed=true]', f); await DB.saveProfile({ name: f.elements.name.value.trim().slice(0, 24) || p.name, icon: ic ? ic.dataset.icon : p.icon, code: p.code, ...(p.pic && { pic: p.pic }) }); toast('Gespeichert.'); }
    if (k === 'goals') { const g = {}; for (const a of MOVE) g[a] = Math.min(50000, Math.round(num(f[a].value))); DB.saveGoals(S.year, g).catch(e => toast(say(e))); close(); toast('Ziele gespeichert.'); }
    if (k === 'invite') { const n = f.note.value.trim(), c = await DB.invite(n); f.reset(); listInvites(); shareInvite(c, n); }
    if (k === 'wipe') { await DB.wipe(S.user.google ? null : f.pw.value); location.reload(); }
  } catch (e) { const m = say(e, k === 'join' ? { 'permission-denied': 'Dieser Einladungscode ist ungültig, abgelaufen oder schon benutzt.' } : null); if (err) err.textContent = m; else toast(m); }
  b.disabled = false;
});
document.addEventListener('input', ev => { if (ev.target.closest('[data-form=entry]')) paceHint(); });
document.addEventListener('change', ev => { if (ev.target.id === 'year') { S.year = +ev.target.value; S.at = now(); ev.target.blur(); sync(); render(); } });
/* Foto: quadratisch zuschneiden, verkleinern und neu kodieren; dabei fallen Standort und Kameradaten weg */
async function setPic(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const s = Math.min(im.naturalWidth, im.naturalHeight), cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
    x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 256, 256);
    let q = .86, pic; do { pic = cv.toDataURL('image/jpeg', q); q -= .12; } while (pic.length > 40000 && q > .1);
    const p = prof(mine()); await DB.saveProfile({ name: p.name, icon: p.icon, code: p.code, pic }); toast('Foto gespeichert.');
  } catch (e) { toast(e && e.code ? say(e) : 'Dieses Bild lässt sich nicht öffnen. Bitte nimm ein anderes.'); } finally { URL.revokeObjectURL(url); }
}
document.addEventListener('change', ev => { if (ev.target.id === 'pic' && ev.target.files[0]) { const f = ev.target.files[0]; ev.target.blur(); setPic(f); } });
document.addEventListener('focusout', () => setTimeout(() => { if (dirty) render(); }, 150));
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && isOpen()) close(); if (ev.key === 'Tab' && isOpen()) { const l = [...$('#sheet').querySelectorAll('button,input,summary')].filter(x => x.offsetParent && !x.disabled), a = l[0], z = l.at(-1); if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); } } });
let wT, lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(wT); wT = setTimeout(render, 200); });
UP.auto({ busy, found: banner });
if (UP.justUpdated()) setTimeout(() => toast(`Aktualisiert auf Version ${VERSION}.`), 900);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
