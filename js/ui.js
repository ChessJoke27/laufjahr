import './alt.js';
import * as C from './core.js';
import { ALL, BY, CATS, MANUAL, evaluate, count } from './challenges.js';
import * as DB from './store.js';
import * as ST from './stats.js';
import * as SC from './scene.js';
import * as UP from './update.js';
import * as T from './team.js';
import * as A from './ausflug.js';
import * as U from './unterwegs.js';
import * as RE from './recht.js';
import * as FB from './feedback.js';
import * as D from './duelle.js';
import * as L from './lohn.js';
import * as I from './import.js';
import * as M from './missionen.js';
import * as B from './banner.js';
import * as FO from './fotos.js';
import * as V2 from './vitrine.js';
import * as ST2 from './sticker.js';
import { beleben } from './effekte.js';
import * as K from './kisten.js';
import * as G from './garten.js';
import { auspacken, buehne, kBild, laut, vorladen, zu } from './auspacken.js';
import * as RB from './rueckblick.js';
import { TIPPS } from './geheim.js';
import { INFO } from './hinweise.js';
import { VERSION, NEWS } from './version.js';

const { esc, fmt, fmt2, SPORTS, MOVE, MONTHS } = C;
const $ = (s, r = document) => r.querySelector(s);
if (window.top !== window.self) { document.body.textContent = 'Bitte Laufjahr direkt öffnen.'; throw new Error('Einbettung nicht erlaubt'); }

const thisYear = () => new Date().getFullYear();
const S = { user: null, role: null, me: null, tab: 'start', year: thisYear(), month: new Date().getMonth(), friends: [], P: {}, Y: {}, cst: 'offen', cth: '', lim: 10, auf: {}, cmpA: 'run', cmpT: 'jahr', ct: 'mein', shop: 'begl', fu: '', ft: 'profil', fbf: 'offen', K: {}, FF: {}, FZ: {}, VS: {}, VW: {}, VI: undefined, viNein: false, X: null, XF: {}, XL: false, G: [], per: 'woche', act: 'all', at: C.today(), ready: false };
let subs = {}, dirty = false;
const COL = ['var(--run)', 'var(--bike)', 'var(--walk)', 'var(--gold)', 'var(--lila)', 'var(--teal)', 'var(--rest)'];

/* ---------- Daten ---------- */
const mine = () => S.user.uid;
const memo = new Map();
function year(u, y = S.year) {
  const raw = S.Y[u + y], k = u + y, m = memo.get(k), Z = u === mine() ? extras(u).mi.Z[y] : S.VS[u] && S.VS[u].e === false ? 0 : null;       // Z: verborgene eigene Ziele; 0: Trainings nicht freigegeben
  if (m && m.raw === raw && m.Z === Z) return m.v;
  const v = C.cleanYear(Z === 0 ? null : Z && !Object.values((raw && raw.goals) || {}).some(x => x > 0) ? { ...raw, goals: Z } : raw, y); memo.set(k, { raw, Z, v }); return v;
}
const okFriends = () => S.friends.filter(f => f.status === 'ok').map(f => f.other);
const prof = u => C.cleanProfile(u === mine() ? S.me : S.P[u]);
/* Zusatzdaten, Konto und gemeinsame Challenges */
const once = f => { let k = [], v; return (...a) => { if (a.length !== k.length || a.some((x, i) => x !== k[i])) { k = a; v = f(...a); } return v; }; };
const xMemo = new Map(), NOX = {};
const extras = u => { const raw = (u === mine() ? S.X : S.XF[u]) || NOX, m = xMemo.get(u); if (m && m.raw === raw) return m.v; const v = L.cleanExtras(raw); xMemo.set(u, { raw, v }); return v; };
const allYears = () => { const o = []; for (let y = 2026; y <= thisYear(); y++) o.push(y); return o; };
const ever = () => allYears().flatMap(y => year(mine(), y).list);          // eigene Einträge aller Jahre
const calcBal = once((x, ...ys) => L.balance(ys.map((v, i) => ({ y: 2026 + i, ...v })), x)), bal = () => calcBal(extras(mine()), ...allYears().map(y => year(mine(), y)));
const gewonnen = (g, j, s) => (s && s.w && !j.done ? { ...j, done: s.d, win: j.M, settled: true } : j);      // Abgerechnetes bleibt geschafft
const calcG = once((raw, d, siege) => raw.map(g => T.cleanGroup(g.id, g)).filter(g => g && g.users.includes(mine())).map(g => ({ ...g, j: gewonnen(g, T.judge(g, d), siege[g.id]) })).sort((a, b) => (a.ende < b.ende ? -1 : 1))), teams = () => calcG(S.G, C.today(), extras(mine()).siege);
const invited = () => teams().filter(g => !g.p[mine()] && !g.j.over);
const isBday = (b, d) => !!b && (b === d.slice(5) || (b === '02-29' && d.slice(5) === '02-28' && C.daysIn(+d.slice(0, 4)) === 365));
const untilBday = b => { for (let i = 0; i < 366; i++) if (isBday(b, C.addDays(C.today(), i))) return i; return 999; };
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
const ring = u => ({ lv: u === mine() ? bal().level.nr : extras(u).lvl, z: extras(u).an.rahmen || '' }), title = u => { const t = extras(u).an.titel; return t ? L.item(t).t : ''; };
/* 3D-Bilder: bewegt, bei reduzierter Bewegung als Standbild */
const pic3 = (f, cls = '', still, small) => `<picture class="${cls}">${still ? '' : `<source media="(prefers-reduced-motion:reduce)" srcset="${f}-f.webp">`}<img src="${f}${still ? '-f' : small ? '-s' : ''}.webp" alt="" loading="lazy" decoding="async"></picture>`;
/* innen der Levelrahmen, außen auf Wunsch ein Zierrahmen */
const framed = ({ lv, z }, inner, cls = '', big) => (lv || z ? `<span class="ava rg ${lv && z ? 'rz' : ''} ${cls}"><span class="fc">${inner}</span>${lv ? pic3('rahmen/' + L.LEVEL[lv - 1][0], 'ri', false, !big) : ''}${z ? pic3('rahmen/' + z, lv ? 'ro' : 'ri', false, !big) : ''}${lv && !/\b(sm|xs)\b/.test(cls) ? `<span class="lvn np" style="--pl:${L.LEVEL[lv - 1][2]}">${lv}</span>` : ''}</span>` : `<span class="ava ${cls}">${inner}</span>`);
const ava = (u, cls = '') => framed(ring(u), face(u), cls, cls === 'big');
const petImg = (id, still) => pic3('tiere/' + id, 'pi', still), petName = (u, id) => extras(u).an.tn[id] || L.item(id).t;
/* Begleiter samt Fell und Effekt aus der Sammlung */
const skin = (id, [a, b]) => `<span class="skw"><span class="${a}">${petImg(id)}</span>${b ? `<span class="funk ${b}" aria-hidden="true">${`<i>${L.item(b).i}</i>`.repeat(5)}</span>` : ''}</span>`;
const petPic = (u, id) => { const X = extras(u); return skin(id, (X.mi.s[id] || ['', '']).map(x => (X.kauf[x] ? x : ''))); };
const svgFace = u => (x, y, r) => { const p = prof(u), id = 'f' + u.replace(/\W/g, ''); return p.pic ? `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><image href="${p.pic}" x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>` : `<text x="${x}" y="${y + r * .38}" text-anchor="middle" fill="#20243f" style="font-size:${r * 1.1}px">${p.icon}</text>`; };
const usual = () => (isBday(extras(mine()).bday, C.today()) ? 'geburtstag' : extras(mine()).an.szene || SC.sceneOf(C.today())), scene = () => S.scene || usual();   // S.scene: Vorschau aus der Galerie
const look = (o = {}) => { const an = { ...extras(mine()).an, ...o }, id = an.begl; return { spur: an.spur, html: framed({ lv: bal().level.nr, z: an.rahmen || '' }, face(mine()), 'mka', true), pet: id ? { id, lvl: bal().tiere[id] ? bal().tiere[id].lvl : 1, name: esc(petName(mine(), id)), img: petPic(mine(), id) } : null }; };
function landscape() {
  const W = innerWidth >= 880 ? 848 : Math.max(320, innerWidth), Y = year(mine()), T = S.year === thisYear() ? C.doy(C.today()) / C.daysIn(S.year) : 1;
  const part = u => { const q = year(u); return q.goals.run ? C.km(q.list, 'run') / q.goals.run : null; }, p = Math.min(1, part(mine()) || 0);
  const friends = okFriends().slice(0, 8).map(u => ({ p: part(u), name: esc(prof(u).name), face: svgFace(u) })).filter(f => f.p !== null);
  return SC.hero(scene(), W, { me: { p, ...look(), knopf: true }, plan: Y.goals.run ? T : null, friends, label: `Dein Weg durchs Jahr: ${Math.round(p * 100)} Prozent vom Laufziel` });
}
const gallery = () => { const cur = usual(); open('Alle Landschaften', `<p class="mute">Die Startseite wechselt von selbst mit Jahreszeit und Feiertag. Tippe auf ein Bild, um es bewegt anzusehen.</p>${SC.SCENES.map(k => `<button class="scn" data-scene="${k}"><img src="${SC.picture(k)}" alt="" width="1600" height="720" loading="lazy" decoding="async"><span>${SC.sceneName(k)}${k === cur ? ' <b>(heute)</b>' : ''}</span></button>`).join('')}`); };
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
/* Auswahlmenü und einklappbarer Abschnitt; der Zustand bleibt beim Neuzeichnen erhalten */
const drop = (key, opts, label) => `<label class="drop"><span class="vh">${label}</span><select data-set="${key}">${opts.map(([v, t]) => `<option value="${v}" ${String(S[key]) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
const fold = (key, title, html, info = '') => `<details class="fold" data-fold="${key}" ${S.auf[key] ? 'open' : ''}><summary><span class="g">${title}</span>${info ? `<span class="mute">${info}</span>` : ''}</summary><div class="fb">${html}</div></details>`;
const pct = (v, z) => (z ? Math.min(100, v / z * 100) : 0);
function entryLine(e, u) {
  const s = SPORTS[e.a], sub = [e.s && C.dur(e.s), e.s && e.a === 'run' && C.dur(e.s / e.k) + ' /km', e.s && e.a !== 'run' && fmt(e.k / e.s * 3600) + ' km/h', e.t && e.t + ' Uhr', e.w && `${C.wx(e.w[0])[0]} ${e.w[1]} °C`, e.q && e.q.filter(q => BY[q] && !BY[q].auto).map(q => BY[q].i).join(' ')].filter(Boolean).join(' · ');
  return `${u ? ava(u) : `<span class="ava">${s.i}</span>`}<span class="g"><b>${u ? esc(prof(u).name) + ': ' : ''}${s.t}</b><span class="mute">${C.dateDE(e.d, true)}${sub ? ' · ' + sub : ''}</span></span>${e.k ? `<span class="num">${fmt2(e.k)} km</span>` : ''}`;
}
const V = {
  garten: gartenSeite, feedback: fbSeite,
  start() {
    const Y = year(mine()), R = results(mine()), wk = C.weekOf(now()), run = ever().filter(e => e.d <= now()), st = C.streaks(run, now()), g = Y.goals.run, r = C.km(Y.list, 'run'), T = C.doy(now()) / C.daysIn(S.year), diff = r - g * T;
    const lead = !g ? 'Setz dir ein Jahresziel, dann läufst du durch die Landschaft.' : r >= g ? `Jahresziel geschafft: ${fmt(r)} von ${fmt(g)} km!` : Math.abs(diff) < .5 ? 'Du bist genau im Plan.' : diff > 0 ? `Du bist ${fmt(diff)} km vor deinem Jahresplan.` : `${fmt(-diff)} km bis zu deinem Jahresplan. Schritt für Schritt!`;
    const near = ALL.filter(c => c.auto && !c.hidden && !R[c.id].d && R[c.id].v > 0 && R[c.id].z > 1).sort((a, b) => R[b.id].v / R[b.id].z - R[a.id].v / R[a.id].z).slice(0, 2);
    const feed = okFriends().flatMap(u => year(u).list.filter(e => e.a !== 'rest').slice(-4).map(e => ({ u, e }))).sort((a, b) => (a.e.d < b.e.d ? 1 : -1)).slice(0, 3);
    return landscape() + (S.scene ? `<div class="card row" style="margin-top:12px"><span class="grow">Vorschau: <b>${SC.sceneName(S.scene)}</b></span><button class="btn small" data-scene="${usual()}">Zurück zu heute</button></div>` : '') + `<div class="lead"><h1>${SC.greeting(scene(), C.today()) || 'Hallo'}, ${esc(prof(mine()).name)}!</h1><p>${lead}</p></div>
    <div class="trio"><div><b>${fmt(C.km(run.filter(e => e.d >= wk)))}</b><span>km diese Woche</span></div><div><b>${st.now}</b><span>${st.now === 1 ? 'Tag' : 'Tage'} am Stück</span></div><div><b>${count(R)}</b><span>Challenges</span></div></div>
    ${losKarte()}${rbKarte()}${missionen()}${forYou()}${gartenKarte()}
    <h2>Deine Jahresziele</h2><div class="card">${MOVE.filter(a => Y.goals[a]).map(a => { const v = C.km(Y.list, a), z = Y.goals[a]; return `<div class="goal"><div><span>${SPORTS[a].t}</span><span>${fmt(v)} / ${fmt(z)} km</span></div><div class="bar"><i style="width:${pct(v, z)}%;--c:${SPORTS[a].c}"></i></div></div>`; }).join('') || '<p class="mute">Noch kein Ziel gesetzt.</p>'}<button class="more" data-act="goals">${MOVE.some(a => Y.goals[a]) ? 'Ziele ändern' : 'Ziel setzen'}</button></div>
    ${near.length ? `<h2>Fast geschafft</h2><div class="card list">${near.map(c => chRow(c, R[c.id])).join('')}<button class="more" data-tab="challenges">Alle Challenges</button></div>` : ''}
    ${feed.length ? `<h2>Neues von Freunden</h2><div class="card list">${feed.map(({ u, e }) => `<div class="li">${ava(u, 'sm')}<span class="g"><b>${esc(prof(u).name)}</b><span class="mute">${SPORTS[e.a].t}, ${C.dateDE(e.d, true)}</span></span><span class="num">${fmt2(e.k)} km</span></div>`).join('')}</div>` : ''}`;
  },
  kalender() {
    const Y = year(mine()), by = {}, flags = new Set(extras(mine()).races.map(x => x.d)), pl = {}; plaene().forEach(x => (pl[x.d] = pl[x.d] || []).push(x)); Y.list.forEach(e => (by[e.d] = by[e.d] || []).push(e));
    const m = S.month, first = `${S.year}-${C.pad(m + 1)}-01`, len = new Date(S.year, m + 1, 0).getDate(), t = C.today(), ml = Y.list.filter(e => e.d.startsWith(first.slice(0, 7)));
    const cells = Array.from({ length: C.wday(first) }, () => '<span></span>').join('') + Array.from({ length: len }, (_, i) => {
      const d = `${S.year}-${C.pad(m + 1)}-${C.pad(i + 1)}`, es = by[d] || [], k = C.km(es);
      return `<button class="day ${d === t ? 'now' : ''}" data-day="${d}" ${d > C.addDays(t, U.VORAUS) ? 'disabled' : ''} aria-label="${C.dateDE(d, true)}${pl[d] ? ', geplant' : ''}${k ? ', ' + fmt(k) + ' km' : es.length ? ', Rasttag' : ''}"><span>${i + 1}${flags.has(d) ? ' 🏁' : ''}</span><span class="k">${k ? fmt(k) : ''}</span><span class="dots">${[...new Set(es.map(e => e.a))].map(a => `<i style="--c:${SPORTS[a].c}"></i>`).join('')}${(pl[d] || []).slice(0, 3).map(x => `<i class="pl" style="--c:${SPORTS[x.a].c}"></i>`).join('')}</span></button>`;
    }).join('');
    const mx = Math.max(8, ...Object.values(by).map(es => C.km(es)));
    return `<div class="row" style="justify-content:space-between;margin:10px 0 14px"><button class="btn sec small" data-act="mprev" aria-label="Voriger Monat" ${m || S.year > 2026 ? '' : 'disabled'}>‹</button><h1>${MONTHS[m]}</h1><button class="btn sec small" data-act="mnext" aria-label="Nächster Monat" ${m < 11 || S.year < thisYear() ? '' : 'disabled'}>›</button></div>
    <div class="cal">${C.WD.map(w => `<span class="wd">${w}</span>`).join('')}${cells}</div>
    <div class="key">${Object.values(SPORTS).map(s => `<span><i style="background:${s.c};border-radius:50%"></i>${s.t}</span>`).join('')}<span><i class="plk"></i>Geplant</span></div>
    <p style="margin-top:12px"><b>${fmt(C.km(ml))} km</b> an ${C.activeDays(ml)} ${C.activeDays(ml) === 1 ? 'Tag' : 'Tagen'} im ${MONTHS[m]}</p>
    <h2>Das ganze Jahr</h2><div class="heat">${MONTHS.map((n, i) => `<span>${n.slice(0, 3)}</span><div>${Array.from({ length: new Date(S.year, i + 1, 0).getDate() }, (_, j) => { const es = by[`${S.year}-${C.pad(i + 1)}-${C.pad(j + 1)}`], k = es ? C.km(es) : 0; return `<i${es ? ` style="background:${k ? `color-mix(in srgb,var(--run) ${Math.round(30 + 70 * Math.min(1, k / mx))}%,var(--panel))` : 'var(--rest)'}"` : ''}></i>`; }).join('')}</div>`).join('')}</div><p class="mute" style="margin-top:8px">Je kräftiger das Rot, desto mehr Kilometer. Braun ist ein Rasttag.</p>`;
  },
  statistik() {
    return ST.view({ list: ever(), per: S.per, act: S.act, at: S.at, today: C.today(), goals: year(mine()).goals, seg, drop, fold }) + rbListe();
  },
  challenges() {
    const n = invited().length;
    return `${seg('ct', [['mein', 'Meine'], ['team', 'Gemeinsam' + (n ? ` (${n})` : '')], ['lauf', 'Läufe']])}${{ mein: () => V.meine(), team: teamView, lauf: raceView }[S.ct]()}`;
  },
  meine() {
    const R = results(mine()), done = c => !!R[c.id].d, th = S.cth, frac = c => R[c.id].v / R[c.id].z, hid = ALL.filter(c => c.hidden && !done(c)).length;
    const list = ALL.filter(c => (S.cst === 'alle' || (S.cst === 'fertig') === done(c)) && (th ? c.c === th : !c.hidden || done(c)));
    if (S.cst === 'fertig') list.sort((a, b) => (R[a.id].d < R[b.id].d ? 1 : -1)); else list.sort((a, b) => done(a) - done(b) || frac(b) - frac(a));
    const lk = th === 'hid' ? list.filter(c => !done(c)) : [], vis = list.filter(c => !lk.includes(c));
    const locks = lk.length ? `<p class="mute" style="padding:12px 0 4px">Noch ${lk.length} geheim. Tippe auf ein Schloss, wenn du einen Tipp möchtest.</p><div class="locks">${lk.map(c => `<button data-ch="${c.id}" aria-label="Geheime Challenge">🔒</button>`).join('')}</div>` : '';
    const secret = !th && S.cst !== 'fertig' && hid ? `<button class="li" data-hidden="1"><span class="ci">🔒</span><span class="g"><b>${hid} versteckte Challenges</b><span class="mute">Zeigen sich erst, wenn du sie erfüllst</span></span><span class="chev">›</span></button>` : '';
    return `<div class="card prog"><div><b class="num">${count(R)}</b><span class="mute">von 200 geschafft</span></div><div class="bar"><i style="width:${count(R) / 2}%;--c:var(--gold)"></i></div></div>
    <div class="flt">${drop('cst', [['offen', 'Offen'], ['fertig', 'Geschafft'], ['alle', 'Alle']], 'Status')}${drop('cth', [['', 'Alle Themen'], ...Object.entries(CATS).map(([k, v]) => [k, v[1]])], 'Thema')}</div>
    <div class="card list">${locks}${vis.slice(0, S.lim).map(c => chRow(c, R[c.id])).join('') || (locks ? '' : '<p class="mute" style="padding:14px 0">Hier ist noch nichts.</p>')}${vis.length > S.lim ? `<button class="more" data-more="1">Mehr anzeigen (${vis.length - S.lim})</button>` : secret}</div>`;
  },
  freunde() {
    const ok = okFriends(), inn = S.friends.filter(f => f.status !== 'ok' && f.from !== mine()), out = S.friends.filter(f => f.status !== 'ok' && f.from === mine()), all = [mine(), ...ok];
    const t = now(), from = S.cmpT === 'woche' ? C.weekOf(t) : S.cmpT === 'monat' ? t.slice(0, 7) : S.year + '-', a = S.cmpA;
    const val = u => a === 'chal' ? count(results(u)) : C.km(year(u).list.filter(e => S.cmpT === 'jahr' ? true : e.d >= from), a === 'all' ? '' : a);
    const rank = all.map(u => ({ u, v: val(u) })).sort((x, y) => y.v - x.v), mx = Math.max(1e-9, rank[0].v);
    return `<h1>Freunde</h1>
    ${inn.map(f => `<div class="card row" style="margin-bottom:10px">${ava(f.other)}<b class="grow">${esc(prof(f.other).name)} möchte sich mit dir vergleichen</b><button class="btn small" data-acc="${f.other}">Annehmen</button><button class="btn sec small" data-rem="${f.other}">Ablehnen</button></div>`).join('')}
    ${ok.length ? `<div class="flt">${drop('cmpA', [['run', 'Laufen'], ['walk', 'Gehen'], ['bike', 'Rad'], ['all', 'Alle Sportarten'], ['chal', 'Challenges']], 'Was')}${a === 'chal' ? '' : drop('cmpT', [['woche', 'Diese Woche'], ['monat', 'Dieser Monat'], ['jahr', 'Dieses Jahr']], 'Zeitraum')}</div>
    <div class="card list">${rank.map((r, i) => `<button class="li" ${r.u === mine() ? 'data-tab="profil"' : `data-duel="${r.u}"`}><span class="pos">${i + 1}</span>${ava(r.u)}<span class="g"><b>${r.u === mine() ? 'Du' : esc(prof(r.u).name)}${title(r.u) ? ` <span class="ttl">${title(r.u)}</span>` : ''}</b><span class="bar" style="display:block"><i style="width:${r.v / mx * 100}%;--c:${COL[all.indexOf(r.u) % 7]}"></i></span></span><span class="num">${privat(r.u) ? '🔒' : `${fmt(r.v)}${a === 'chal' ? '' : ' km'}`}</span></button>`).join('')}</div><p class="mute" style="margin:8px 0 0">Tippe auf jemanden für Profil, Vergleich und Pinnwand.</p>${(b => b.length ? `<div class="card" style="margin-top:12px">${b.map(x => `<div class="li">${ava(x.u)}<span class="g"><b>${esc(prof(x.u).name)}</b><span class="mute">${x.n ? `hat in ${x.n} ${x.n === 1 ? 'Tag' : 'Tagen'} Geburtstag` : 'hat heute Geburtstag!'}</span></span><span style="font-size:26px">🎂</span></div>`).join('')}</div>` : '')(ok.map(u => ({ u, n: untilBday(extras(u).bday) })).filter(x => x.n <= 30).sort((x, y) => x.n - y.n))}
    ${a === 'chal' ? '' : fold('verl', 'Verlauf im Jahr', lines(all.slice(0, 7), a))}` : '<div class="card"><h3>Noch keine Freunde</h3><p style="margin-top:6px">Schick jemandem deinen Freundescode oder gib unten einen ein. Verglichen wird erst, wenn beide zugestimmt haben.</p></div>'}
    <button class="btn wide" data-act="addfr" style="margin-top:20px">Freund hinzufügen</button>
    ${out.length ? `<h2>Wartet auf Antwort</h2><div class="card">${out.map(f => `<div class="li">${ava(f.other)}<b class="g">${esc(prof(f.other).name)}</b><button class="btn sec small" data-rem="${f.other}">Zurückziehen</button></div>`).join('')}</div>` : ''}`;
  },
  profil() {
    if (neuKomm()) setTimeout(() => { if (S.tab === 'profil') merken(); }, 4000);
    const p = prof(mine()), b = bal(), g = year(mine()).goals, n = b.medals.length;
    return `${pfKarte(meinBanner(), `<div class="row">${ava(mine(), 'big')}<div class="grow"><h1>${esc(p.name)}</h1><span class="mute">Stufe ${b.level.nr}, ${b.level.t}</span>${title(mine()) ? `<span class="ttl">${title(mine())}</span>` : ''}</div></div>
    <div id="level" class="lv"><span class="bar"><i style="width:${b.level.next ? pct(b.earned - b.level.from, b.level.next - b.level.from) : 100}%;--c:var(--gold)"></i></span><span class="mute">${b.level.next ? `Noch ${C.fmt(b.level.next - b.earned)} Taler bis Stufe ${b.level.nr + 1}` : 'Höchste Stufe erreicht'}</span></div>`)}
    <div class="two pk"><button class="btn sec" data-act="editme">Bearbeiten</button><button class="btn sec" data-mi="bshop">Banner</button></div>
    <h2>Medaillen</h2>${n ? `<div class="medals">${b.medals.slice(0, S.auf.med ? 999 : 3).map(medalTile).join('')}</div>${n > 3 ? `<button class="more" data-med3="1">${S.auf.med ? 'Weniger anzeigen' : `Alle ${n} ansehen`}</button>` : ''}` : '<div class="card"><p class="mute">Deine erste gibt es zum Beispiel für 8 aktive Tage in einem Monat.</p></div>'}
    <h2>Pinnwand${neuKomm() ? ` <span class="mute">${neuKomm()} neu</span>` : ''}</h2>${pinnwand(mine(), 3)}
    <h2>Erinnerungen</h2>${erinnerung()}
    ${fbKarte()}
    <h2>Einstellungen</h2><div class="card folds">
    ${fold('lvl', 'Levelrahmen', `<p class="mute">Den bekommst du geschenkt, er wechselt mit deiner Stufe.</p>${levelRow(b)}`)}
    ${fold('sicht', 'Privatsphäre', sichtListe())}
    ${fold('ziel', 'Jahresziele', `<p>${MOVE.map(a => `${SPORTS[a].t}: <b>${g[a] ? fmt(g[a]) + ' km' : 'kein Ziel'}</b>`).join('<br>')}</p><button class="btn sec small" data-act="goals">Ändern</button>`, String(S.year))}
    ${S.role === 'admin' ? fold('inv', 'Einladungen', `<p class="mute">Jede gilt für eine Person und 14 Tage.</p>${inviteForm()}<div id="inv"></div>`) : ''}
    ${fold('land', 'Landschaften', '<p class="mute">Die Startseite wechselt mit Jahreszeit und Feiertag.</p><button class="btn sec small" data-act="gallery">Alle ansehen</button>')}
    ${fold('ver', 'App-Version', `<p class="mute" id="upinfo">${upText()}</p><p><b>Neu dabei:</b> ${NEWS.join('. ')}.</p><button class="btn small ${UP.state.next ? '' : 'sec'}" data-act="${UP.state.next ? 'update' : 'upcheck'}">${UP.state.next ? 'Jetzt aktualisieren' : 'Nach Updates suchen'}</button>`, UP.state.next ? 'Update da' : VERSION)}
    ${fold('kto', 'Konto und Daten', `<p class="mute" style="overflow-wrap:anywhere">${esc(S.user.email)}</p><div class="stack"><button class="btn sec" data-act="logout">Abmelden</button><button class="btn sec" data-act="export">Meine Daten herunterladen</button><button class="btn warn" data-act="wipe">Konto löschen</button></div>${RE.links()}`)}</div>`;
  }
};
function chRow(c, r) {
  if (c.hidden && !r.d) return `<button class="li" data-ch="${c.id}"><span class="ci">🔒</span><span class="g"><b>Noch geheim</b><span class="mute">Zeigt sich, wenn du sie erfüllst</span></span><span class="chev">›</span></button>`;
  const p = !r.d && r.z > 1 && r.v > 0; return `<button class="li" data-ch="${c.id}"><span class="ci">${c.i}</span><span class="g"><b>${c.t}</b><span class="mute">${c.x}</span>${p ? `<span class="bar"><i style="width:${pct(r.v, r.z)}%;--c:var(--gold)"></i></span>` : ''}</span>${r.d ? '<span class="ok" aria-label="Geschafft">✓</span>' : p ? `<span class="pc">${Math.floor(Math.min(99, pct(r.v, r.z)))} %</span>` : '<span class="chev">›</span>'}</button>`;
}
/* Erst eine kleine Auswahl, der Rest klappt auf. Kein eigener Scrollbereich: der hielt auf Android den Finger fest. */
const iconBtns = (l, cur) => `<div class="icons">${l.map(i => `<button type="button" data-icon="${i}" aria-pressed="${i === cur}" aria-label="Icon ${i}">${i}</button>`).join('')}</div>`;
const iconGrid = cur => `<div class="iconbox" role="group" aria-label="Icon wählen"><div class="kurz">${iconBtns([...new Set([cur, ...C.ICON_SETS.flatMap(([, l]) => l.slice(0, 2))])].filter(Boolean).slice(0, 12), cur)}<button type="button" class="more" data-moreic="1">Alle Icons zeigen</button></div><div class="alle" hidden>${C.ICON_SETS.map(([t, l]) => `<h4>${t}</h4>${iconBtns(l, cur)}`).join('')}</div></div>`;

/* ---------- Fenster ---------- */
let back = null;
const top0 = () => { $('#page').scrollTop = 0; };
const isOpen = () => $('#modal').classList.contains('open');
function open(title, html) { if (!isOpen()) back = document.activeElement; $('#sheet').innerHTML = `<div class="shead"><h2 id="mT" style="margin:6px 0 0">${title}</h2><button class="x" data-act="close" aria-label="Schließen">✕</button></div>${html}`; $('#modal').classList.add('open'); $('#sheet').scrollTop = 0; beleben(); verlauf(); }
function close() { $('#modal').classList.remove('open'); $('#sheet').innerHTML = ''; if (back && document.contains(back)) back.focus(); render(); }

let E = null;                                                                // Eintrag in Bearbeitung
/* Fotos zum Eintrag: schon gespeicherte beginnen mit seiner Kennung, neue warten bis zum Speichern */
const zumEintrag = id => FO.liste().filter(f => f.id.startsWith(id + 'f'));
const eFotos = () => { const da = zumEintrag(E.id), neu = E.neuF || [], n = da.length + neu.length; return `<b style="font-size:14px">Fotos (optional)</b><div class="fos" style="margin-top:6px">${da.map(f => `<span class="fo"><img src="${f.t}" alt=""></span>`).join('')}${neu.map((f, i) => `<span class="fo"><img src="${f.t}" alt=""><button type="button" class="x" data-mi="enicht" data-v="${i}" aria-label="Foto entfernen">✕</button></span>`).join('')}${n < 4 ? '<label class="fo neu file" aria-label="Foto hinzufügen">📷<input type="file" accept="image/*" multiple data-efoto="1"></label>' : ''}</div>${neu.length ? `<button type="button" class="li schalt" role="switch" aria-checked="${!!E.offen}" data-mi="eoffen"><span class="g"><b>Freunde dürfen es sehen</b><span class="mute">Sonst siehst nur du es.</span></span><i aria-hidden="true"></i></button>` : ''}`; };
let Q = [], QN = [];                                                          // weitere Dateien und schon geschaffte Challenges beim Import
function entrySheet(e, d, imp, los) {
  if (!imp) { Q = []; QN = []; }
  E = imp || (e ? { ...e, q: [...(e.q || [])], old: true, was: e.d } : { id: nid(), d: d || C.today(), a: 'run', q: [], ...los });
  const s = E.s || 0, R = results(mine());
  open(imp ? (Q.length ? `Import, danach noch ${Q.length}` : 'Import prüfen') : e ? 'Eintrag ändern' : los ? 'Geschafft! Kurz eintragen' : 'Aktivität eintragen', `<form class="stack" data-form="entry" novalidate>
    ${imp ? `<p>${E.old ? 'Zu diesem Lauf gibt es schon einen Eintrag. Er wird ergänzt, nicht doppelt angelegt.' : 'Aus der Datei übernommen. Schau kurz drüber und speichere.'}</p>` : ''}
    <div class="seg fill" role="group" aria-label="Sportart">${Object.entries(SPORTS).map(([k, v]) => `<button type="button" data-sport="${k}" aria-pressed="${k === E.a}">${v.t}</button>`).join('')}</div>
    <label>Datum<input type="date" name="d" value="${E.d}" min="2026-01-01" max="${C.today()}" required></label>
    <div id="move" class="stack" ${E.a === 'rest' ? 'hidden' : ''}>
      <label>Strecke in km<input name="k" inputmode="decimal" autocomplete="off" placeholder="${E.plan ? `Geplant: ${fmt(E.plan)}` : 'z. B. 5,2'}" value="${E.k ? String(E.k).replace('.', ',') : ''}"></label>
      <div class="two"><label>Startzeit<input type="time" name="t" value="${E.t || ''}"></label><label>Fertig um<input type="time" name="f" value="${E.bis || ''}"></label></div>
      <div><b style="font-size:14px">Dauer</b> <span class="mute">${E.pause >= 6e4 ? `ohne ${Math.round(E.pause / 6e4)} Min. Pause` : 'wird aus Start und Ende berechnet, alles optional'}</span><div class="three" style="margin-top:4px"><label>Std.<input name="h" inputmode="numeric" value="${s >= 3600 ? Math.floor(s / 3600) : ''}"></label><label>Min.<input name="m" inputmode="numeric" value="${s ? Math.floor(s % 3600 / 60) : ''}"></label><label>Sek.<input name="s" inputmode="numeric" value="${s ? s % 60 : ''}"></label></div><p class="mute" id="pace" style="margin-top:6px"></p></div>
      <div><b style="font-size:14px">Wetter</b><p id="wx" class="mute" aria-live="polite">${wxText()}</p>${imp ? '' : '<button type="button" class="btn sec small" data-act="wx" style="margin-top:6px">Wetter holen</button>'}</div>
      <details class="fold inf" id="was" ${E.q.length ? 'open' : ''}><summary><span class="g">Was war dabei?</span><span class="mute">${E.q.length || 'optional'}</span></summary><div class="fb"><p class="mute">Hak ab, was auf deine Runde zutrifft. Tippe auf das i, wenn du wissen willst, wann es genau zählt.</p>
      ${['wet', 'ort', 'nat', 'soc', 'fun'].map(c => { const l = MANUAL.filter(x => x.c === c); return `<details ${l.some(x => E.q.includes(x.id)) ? 'open' : ''}><summary>${CATS[c][0]} ${CATS[c][1]} <span class="mute">${l.filter(x => R[x.id].d).length} / ${l.length}</span></summary><div class="hks">${l.map(x => `<div class="hk"><button type="button" class="hq" data-q="${x.id}" aria-pressed="${E.q.includes(x.id)}"><span class="ci">${x.i}</span><span class="g"><b>${x.t}</b><span class="mute">${x.x}</span>${R[x.id].d ? '<span class="mute">Dieses Jahr schon geschafft</span>' : ''}</span><i class="hh" aria-hidden="true"></i></button><button type="button" class="hi" data-info="${x.id}" aria-expanded="false" aria-label="Erklärung zu ${x.t}">i</button><p hidden>${INFO[x.id]}</p></div>`).join('')}</div></details>`; }).join('')}</div></details>
    </div>
    <div id="efs">${eFotos()}</div>
    <p class="err" role="alert"></p><button class="btn wide">Speichern</button>${e ? '<button type="button" class="btn warn wide" data-act="del">Eintrag löschen</button>' : imp ? '' : los ? '<button type="button" class="btn sec wide" data-mi="rweiter">Doch noch nicht fertig, Uhr weiterlaufen lassen</button><button type="button" class="more" data-mi="rweg">Verwerfen, nichts eintragen</button>' : '<button type="button" class="btn sec wide" data-act="gpxhelp">Aus Datei übernehmen</button>'}</form>`);
  paceHint(); if (imp && E.pos) getWx();
}
/* Import und Wetter */
const wxText = () => (E.w ? `${C.wx(E.w[0])[0]} ${E.w[1]} °C, ${C.wx(E.w[0])[1]}${E.wind ? `, Wind ${E.wind} km/h` : ''}` : 'Nach Startzeit und Standort');
async function getWx() {
  const me = E, say = m => { if (E === me && $('#wx')) $('#wx').textContent = m; }; say('Wetter wird geholt …');
  try {
    const r = await I.weather(me.pos, me.ms, me.end, C.today()); me.w = r.w; me.wind = r.wind; me.q = [...new Set([...me.q.filter(x => !(me.wq || []).includes(x)), ...r.q])]; me.wq = r.q; if (E !== me || !$('#wx')) return;
    say(wxText() + (r.q.length ? `. Angehakt: ${r.q.map(x => BY[x].t).join(', ')}` : '') + '. Wetterdaten: Open-Meteo.com');
    $('#sheet').querySelectorAll('[data-q]').forEach(b => { const on = me.q.includes(b.dataset.q); b.setAttribute('aria-pressed', on); if (on) { b.closest('details').open = true; $('#was').open = true; } });
  } catch (_) { say('Das Wetter ließ sich gerade nicht holen. Du kannst trotzdem speichern.'); }
}
function hereWx() {                                                          // Standort nur auf Knopfdruck
  const f = $('[data-form=entry]'), t = f.t.value, d = f.d.value, s = secs(f) || 1800; if (!t || !C.validDate(d)) return void ($('#wx').textContent = 'Trag zuerst Datum und Startzeit ein.');
  const ms = new Date(`${d}T${t}`).getTime(); if (ms > Date.now()) return void ($('#wx').textContent = 'Die Startzeit liegt noch in der Zukunft.');
  const me = E, bad = m => { if (E === me && $('#wx')) $('#wx').textContent = m; }; if (!navigator.geolocation) return bad('Dein Gerät gibt keinen Standort frei.'); bad('Standort wird bestimmt …');
  navigator.geolocation.getCurrentPosition(p => { if (E !== me) return; me.pos = { la: p.coords.latitude, lo: p.coords.longitude }; me.ms = ms; me.end = Math.min(Date.now(), ms + s * 1000); getWx(); }, () => bad('Ohne Standort geht es nicht. Du kannst ihn in den Einstellungen deines Handys erlauben.'), { maximumAge: 6e5, timeout: 15000 });
}
async function importFiles(files) {
  const ok = [], bad = [];
  for (const f of [...files].slice(0, 40)) try { if (/\.zip$/i.test(f.name)) throw new Error('zip'); if (f.size > 4e7) throw new Error('groß'); ok.push(I.parse(await f.text(), f.name)); } catch (e) { bad.push([f.name, e.message]); }
  const say = { zip: 'Das ist eine ZIP-Datei. Tippe sie in der App „Dateien“ an, dann wird sie entpackt.', leer: 'In der Datei steckt keine Strecke.', 'groß': 'Die Datei ist zu groß.' };
  if (!ok.length) return open('Das hat nicht geklappt', `<p>${say[bad[0] && bad[0][1]] || 'Diese Datei kann ich nicht lesen. Ich brauche eine GPX- oder TCX-Datei.'}</p><button class="btn wide" data-act="gpxhelp">So bekommst du eine GPX-Datei</button>`);
  if (bad.length) toast(`${bad.length} ${bad.length === 1 ? 'Datei' : 'Dateien'} übersprungen.`); Q = ok.sort((a, b) => a.ms - b.ms); QN = []; nextImport();
}
function nextImport() {
  const x = Q.shift(), min = t => +t.slice(0, 2) * 60 + +t.slice(3), y = +x.d.slice(0, 4), was = x.d && y >= 2026 && y <= thisYear() && year(mine(), y).list.find(e => e.d === x.d && e.a === x.a && (e.t && x.t ? Math.abs(min(e.t) - min(x.t)) <= 10 : Math.abs(e.k - x.k) / x.k < .12));
  entrySheet(null, null, { ...x, d: x.d || C.today(), ...(was ? { id: was.id, old: true, was: was.d, q: [...(was.q || [])], w: was.w } : { id: nid(), q: [] }) });
}
const gpxHelp = () => open('Läufe aus Apple Fitness', `<div class="stack"><p>Die Fitness-App selbst kann keine Strecken ausgeben. Eine kleine Zusatz-App holt sie aus Apple Health.</p><ol class="steps"><li>Lade im App Store zum Beispiel <b>GPX Export</b> (kostenlos) und erlaube den Zugriff auf deine Trainings.</li><li>Wähle dort deinen Lauf, tippe auf Teilen und dann auf <b>In Dateien sichern</b>.</li><li>Tippe hier auf <b>Datei auswählen</b>. Du kannst auch mehrere Läufe auf einmal nehmen.</li></ol><p>Laufjahr übernimmt Datum, Startzeit, Dauer und Strecke und holt das Wetter dazu. Die Strecke selbst wird nicht gespeichert. Pausen zählen nicht mit, kleine Abweichungen zur Fitness-App sind normal.</p><p class="mute">Läufe ohne GPS, etwa auf dem Laufband, haben keine Datei. Trag sie von Hand ein.</p><label class="btn wide file">Datei auswählen<input type="file" id="gpx" multiple></label></div>`);
const num = v => { const x = parseFloat(String(v).replace(',', '.')); return x > 0 && isFinite(x) ? x : 0; };
const secs = f => Math.round(num(f.h.value)) * 3600 + Math.round(num(f.m.value)) * 60 + Math.round(num(f.s.value));
function paceHint() { const f = $('[data-form=entry]'); if (!f) return; const k = num(f.k.value), s = secs(f); $('#pace').textContent = k && s ? (E.a === 'run' ? `Pace ${C.dur(s / k)} min/km · ` : '') + `${fmt(k / s * 3600)} km/h` : ''; }
function daySheet(d) {
  if (d > C.today()) { const x = extras(mine()).races.find(q => q.d === d); if (x) return raceSheet(x); const l = plaene().filter(q => q.d === d); return l.length ? open(C.dateDE(d, true), `<div class="card list">${l.map(pRow).join('')}</div><button class="btn wide" data-mi="plneu" data-v="${d}">Noch etwas planen</button>`) : planSheet('', d); }
  const es = year(mine()).list.filter(e => e.d === d);
  if (!es.length) return d === C.today() ? losSheet() : entrySheet(null, d);
  open(C.dateDE(d, true), `<div>${es.map(e => `<button class="li" data-edit="${e.id}">${entryLine(e)}</button>`).join('')}</div>${fotoReihe(FO.liste().filter(f => f.d === d))}<button class="btn wide" data-new="${d}">Weitere Aktivität eintragen</button>`);
}
async function saveEntry(f) {
  const err = $('.err', f), d = f.d.value; let e = { d, a: E.a };
  if (!C.validDate(d) || d > C.today() || d < '2026-01-01') return (err.textContent = 'Bitte ein gültiges Datum wählen, das nicht in der Zukunft liegt.');
  if (E.a !== 'rest') {
    const k = Math.round(num(f.k.value) * 100) / 100, s = secs(f), v = k && s ? k / s * 3600 : 0;
    if (!k || k > 1000) return (err.textContent = 'Bitte gib die Strecke in Kilometern ein.');
    if (s >= 172800) return (err.textContent = 'Die Dauer ist zu lang. Bitte prüfe Stunden und Minuten.');
    if (v > { run: 30, walk: 15, bike: 90 }[E.a]) return (err.textContent = `Das wären ${fmt(v)} km/h. Bitte prüfe Strecke und Dauer.`);
    e.k = k; if (s) e.s = s; if (f.t.value) e.t = f.t.value.slice(0, 5); if (E.q.length) e.q = E.q; if (E.w) e.w = E.w;
  }
  const y = +d.slice(0, 4), oldY = E.old ? +E.was.slice(0, 4) : y, cur = y === S.year, before = cur && results(mine());
  (E.neuF || []).forEach((x, i) => FO.dazu({ id: `${E.id}f${(Date.now() + i).toString(36)}`, d, m: SPORTS[E.a].t, l: '', o: !!E.offen }, x.f).catch(() => toast('Ein Foto ließ sich nicht speichern.')));
  const fail = x => toast(say(x)); DB.saveEntry(y, E.id, e).catch(fail); erledigt({ ...e, lauf: E.lauf, old: E.old }); if (oldY !== y) DB.dropEntry(oldY, E.id).catch(fail);
  if (!cur) { close(); toast(`Gespeichert im Jahr ${y}.`); return Q.length ? nextImport() : undefined; }
  const list = C.cleanYear({ e: Object.fromEntries([...year(mine()).list.filter(x => x.id !== E.id).map(x => [x.id, x]), [E.id, e]]) }, y).list, after = evaluate(list, y, okFriends().map(u => year(u).list));
  let neu = ALL.filter(c => after[c.id].d && !before[c.id].d); close(); if (Q.length) { QN.push(...neu); toast(`Gespeichert. Noch ${Q.length}.`); return nextImport(); } neu = [...QN, ...neu]; QN = [];
  if (!neu.length) return toast(E.a === 'rest' ? 'Rasttag eingetragen. Gute Erholung!' : 'Gespeichert. Stark!');
  confetti(neu.map(c => c.i)); open(neu.length === 1 ? 'Challenge geschafft!' : `${neu.length} Challenges geschafft!`, `<div class="stack">${neu.slice(0, 12).map((c, i) => `<div class="card row won" style="animation-delay:${i * .12}s"><span class="medal">${c.i}</span><span class="grow"><b class="num" style="font-size:18px">${c.t}</b><br><span class="mute">${c.hidden ? 'Versteckte Challenge entdeckt! ' : ''}${c.x}</span><br><span class="coin">🪙 +${L.worth(c)} Taler</span></span></div>`).join('')}${neu.length > 12 ? `<p class="mute">und ${neu.length - 12} weitere</p>` : ''}</div><button class="btn wide" data-act="close">Weiter</button>`);
}
function chSheet(id) {
  const c = BY[id], r = results(mine())[id], secret = c.hidden && !r.d;
  const who = okFriends().filter(u => results(u)[id].d);
  open(secret ? 'Noch geheim' : c.t, `<div class="stack mid"><span class="e">${secret ? '❔' : c.i}</span><p>${secret ? 'Diese Challenge zeigt sich erst, wenn du sie erfüllst. Probier einfach mal etwas Neues aus: andere Tage, andere Zeiten, andere Strecken.' : c.x}</p>${r.d ? `<b>Geschafft am ${C.dateDE(r.d, true)}</b>` : secret ? (extras(mine()).kauf[id] ? `<p><b>Tipp:</b> ${TIPPS[id]}</p>` : `<button class="btn sec small" data-hint="${id}">Tipp für ${L.TIPP} Taler (du hast ${bal().left})</button>`) : `<b>${r.z > 1 ? `${fmt(r.v)} von ${fmt(r.z)}` : 'Noch offen'}</b>`}${secret ? '' : `<p class="mute">${c.auto ? 'Wird automatisch aus deinen Einträgen erkannt.' : INFO[id] ? `<b>Wann zählt es?</b> ${INFO[id]}</p><p class="mute">Zum Abhaken: beim Eintragen unter „Was war dabei?“ antippen.` : 'Zum Abhaken: beim Eintragen unter „Was war dabei?“ antippen.'}</p>`}${who.length ? `<p>${secret ? 'Schon entdeckt von' : 'Schon geschafft von'} ${who.map(u => `<span class="fi">${face(u)}</span> ` + esc(prof(u).name)).join(', ')}</p>` : ''}<p class="coin">🪙 ${L.worth(c)} Taler${r.d ? ' erhalten' : ''}</p></div>${!r.d && !c.hidden && okFriends().length ? `<button class="btn wide" data-tpl="chal" data-chal="${id}">Freunde herausfordern</button>` : ''}<button class="btn sec wide" data-act="close">Schließen</button>`);
}
const addFrSheet = () => open('Freund hinzufügen', `<div class="stack"><b>Dein Freundescode</b><div class="card row"><span class="code grow">${pretty(prof(mine()).code)}</span><button class="btn small" data-act="sharecode">Teilen</button></div><b style="margin-top:8px">Code von jemandem eingeben</b><form class="row" data-form="friend"><input class="grow" name="code" aria-label="Freundescode" placeholder="ABCD-EFGH" autocomplete="off" autocapitalize="characters" value="${esc(link.f ? pretty(link.f) : '')}" style="width:auto"><button class="btn">Anfragen</button></form>${S.role === 'admin' ? `<b style="margin-top:8px">Noch nicht in der App?</b><p class="mute">Erstelle einen Einladungslink. Er gilt für eine Person und 14 Tage.</p>${inviteForm()}` : ''}</div>`);
const goalSheet = () => open(`Jahresziele ${S.year}`, `<form class="stack" data-form="goals"><p class="mute">Leer lassen heißt: kein Ziel. Du kannst sie jederzeit ändern.</p>${MOVE.map(a => `<label>${SPORTS[a].i} ${SPORTS[a].t} in km<input name="${a}" inputmode="numeric" value="${year(mine()).goals[a] || (S.year > 2026 && !MOVE.some(x => year(mine()).goals[x]) && year(mine(), S.year - 1).goals[a]) || ''}" placeholder="${{ run: 500, walk: 300, bike: 1000 }[a]}"></label>`).join('')}<button class="btn wide">Speichern</button></form>`);
/* Rechtstexte liegen über dem Rahmen, damit halb ausgefüllte Formulare darunter erhalten bleiben */
function rechtZeigen(k) { const [t, f] = RE.TEXTE[k], d = document.createElement('dialog'); d.className = 'rdlg'; d.innerHTML = `<div class="shead"><h2 style="margin:6px 0 0">${t}</h2><button type="button" class="x" data-rzu="1" aria-label="Schließen">✕</button></div>${f()}<button type="button" class="btn wide" data-rzu="1">Schließen</button>`; d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); d.scrollTop = 0; }
/* fragt einmal je Start, bis der aktuelle Stand bestätigt ist */
let gefragt = false;
function zustimmung() {
  if (gefragt || !S.XL || S.year !== thisYear() || isOpen() || mi().E.v >= RE.STAND) return false; gefragt = true;
  open('Kurz zum Datenschutz', `<form class="stack" data-form="recht"><p>Laufjahr hat jetzt Nutzungsbedingungen und ausführliche Hinweise zum Datenschutz. Bitte lies sie und stimme zu.</p>${RE.haken()}<p class="err" role="alert"></p><button class="btn wide">Zustimmen</button><button type="button" class="btn sec wide" data-act="close">Später entscheiden</button><p class="mute">Du möchtest nicht zustimmen? Im Profil unter „Konto und Daten“ kannst du alles herunterladen und dein Konto löschen.</p></form>`); return true;
}

/* ---------- Gemeinsame Challenges ---------- */
const unit = g => T.MODES[g.art].e, wert = (g, v) => (g.art === 'vspace' ? (!v ? 'noch nichts' : g.sport === 'bike' ? `${fmt(3600 / v)} km/h` : `${C.dur(Math.round(v))} /km`) : g.art === 'vsmin' ? (v >= 60 ? `${Math.floor(v / 60)} Std. ${Math.round(v % 60)} Min.` : `${Math.round(v)} Min.`) : ['vscount', 'racecnt'].includes(g.art) ? `${v} ${T.einheiten(g.sport, v)}` : `${fmt(v)} ${unit(g) === 'Tage' && v === 1 ? 'Tag' : unit(g)}`), SP = { all: 'alle Sportarten', run: 'Laufen', walk: 'Gehen', bike: 'Rad' };
const gIcon = g => (A.idee(g.vor) ? A.idee(g.vor).i : T.info(g.vor) ? T.info(g.vor).i : T.VBY[g.vor] ? T.VBY[g.vor].i : g.art === 'chal' && BY[g.vor] ? BY[g.vor].i : T.MODES[g.art].m ? '🤝' : '⚔️');
const gName = (g, u) => (u === mine() ? 'Du' : esc(okFriends().includes(u) && S.P[u] ? prof(u).name : g.p[u] ? g.p[u].n : S.P[u] ? prof(u).name : 'Eingeladen'));
const gAva = (g, u) => (u === mine() || (okFriends().includes(u) && S.P[u]) ? ava(u, 'sm') : `<span class="ava sm">${g.p[u] ? g.p[u].i : '👟'}</span>`);
const inDays = (n, a = 'Noch ') => (n === 0 ? (a ? 'Letzter Tag' : 'heute') : n === 1 ? (a ? 'Noch 1 Tag' : 'morgen') : `${a || 'in '}${n} ${a ? 'Tage' : 'Tagen'}`);
const gWhen = g => (C.today() < g.start ? `Startet ${inDays(C.diffDays(C.today(), g.start), '')}` : g.j.done && T.MODES[g.art].m ? `Geschafft am ${C.dateDE(g.j.done)}` : g.j.over ? (g.j.settled ? 'Beendet' : 'Beendet, letzte Ergebnisse fehlen noch') : !g.j.ready ? 'Wartet auf Zusagen' : inDays(C.diffDays(C.today(), g.ende)));
const gDot = x => (/[?!)]$/.test(x) ? x : x + '.');
const gText = g => (T.MODES[g.art].a ? A.text(g) : T.info(g.vor) ? T.duelText({ ...T.info(g.vor), art: g.art, sport: g.sport, ziel: g.ziel }) : T.VBY[g.vor] ? T.VBY[g.vor].x : g.art === 'chal' && BY[g.vor] ? `Wer schafft zuerst: ${BY[g.vor].x}` : `${T.MODES[g.art].t}${g.ziel && g.art !== 'chal' ? ` Ziel: ${fmt(g.ziel)} ${unit(g)}` : ''} (${SP[g.sport]})`);
/* Duelle mit verdecktem Stand: bis zum Schluss bleibt offen, wer vorn liegt */
const blind = (g, u) => { const q = T.info(g.vor); return !!q && !!q.blind && !g.j.settled && !(q.blind === 2 && u === mine()); };
const gHeute = g => { const q = T.info(g.vor), t = C.today(), x = !q ? '' : q.heute && t >= g.start && t <= g.ende ? q.heute(g, t) : q.ende && g.j.settled ? q.ende(g) : q.joker && g.p[mine()] && g.p[mine()].f ? `Dein Joker: ${C.dateDE(g.p[mine()].f, true)}` : ''; return x ? `<span class="heute">${x}</span>` : ''; };
function gBars(g) {
  if (T.MODES[g.art].a) return auBalken(g);
  if (['hoch', 'tief', 'spez', 'zuerst'].includes(g.art)) {
    const l = g.j.rank.some(x => blind(g, x.u)) ? [...g.j.rank].sort((a, b) => g.users.indexOf(a.u) - g.users.indexOf(b.u)) : g.j.rank;
    return l.map(x => { const zu = blind(g, x.u), b = zu ? 0 : x.at ? 1 : g.art === 'zuerst' ? x.v / g.ziel : x.b; return `<div class="gr">${gAva(g, x.u)}<span class="g"><span class="grn"><b>${gName(g, x.u)}${g.j.settled && g.j.win.includes(x.u) ? ' 👑' : ''}</b><span>${zu ? '🤫 verdeckt' : x.at ? `Ziel am ${C.dateDE(x.at)}` : T.stand(g, x)}</span></span><span class="bar" style="display:block"><i style="width:${Math.min(100, b * 100)}%;--c:${COL[Math.max(0, g.users.indexOf(x.u)) % 7]}"></i></span></span></div>`; }).join('');
  }
  const m = T.MODES[g.art].m, mx = Math.max(1e-9, ...g.j.rank.map(x => x.v), g.art === 'each' || T.MODES[g.art].r ? g.ziel : 0), low = g.art === 'vspace' && g.j.rank[0] ? g.j.rank[0].v : 0;
  return (m && g.art !== 'each' ? `<div class="goal" style="margin-top:8px"><div><span>Zusammen</span><span>${fmt(g.j.v)} / ${fmt(g.ziel)} ${unit(g)}</span></div><div class="bar"><i style="width:${pct(g.j.v, g.ziel)}%;--c:var(--gold)"></i></div></div>` : '') +
    g.j.rank.map(x => `<div class="gr">${gAva(g, x.u)}<span class="g"><span class="grn"><b>${gName(g, x.u)}${g.j.settled && !m && g.j.win.includes(x.u) ? ' 👑' : ''}</b><span>${g.art === 'chal' ? (x.at ? 'geschafft am ' + C.dateDE(x.at) : 'noch offen') : g.art === 'union' || g.art === 'same' ? `${x.v} ${x.v === 1 ? 'Tag' : 'Tage'} aktiv` : x.at ? `Ziel am ${C.dateDE(x.at)}` : wert(g, x.v)}</span></span>${g.art === 'chal' ? '' : `<span class="bar" style="display:block"><i style="width:${low ? (x.v ? low / x.v * 100 : 0) : Math.min(100, x.v / mx * 100)}%;--c:${COL[Math.max(0, g.users.indexOf(x.u)) % 7]}"></i></span>`}</span></div>`).join('');
}
const gCard = g => `<button class="card grp" data-grp="${g.id}"><span class="gh"><span class="gi">${gIcon(g)}</span><span class="g"><b>${esc(g.titel)}</b>${T.MODES[g.art].m ? '' : `<span class="duq">${gText(g)}</span>`}${gHeute(g)}<span class="mute">${gWhen(g)}</span></span></span>${g.j.M.length ? gBars(g) : ''}</button>`;
const gInvite = g => `<div class="card grp"><span class="gh"><span class="gi">${gIcon(g)}</span><span class="g"><b>${esc(g.titel)}</b><span class="mute">${gName(g, g.von)} ${T.MODES[g.art].m ? 'lädt dich ein' : 'fordert dich heraus'}${T.info(g.vor) && T.info(g.vor).rad ? ', gezogen aus der Duellkiste' : ''}</span></span></span><p style="margin:8px 0">${gDot(gText(g))} ${g.start === g.ende ? `Gilt ${g.start === C.today() ? 'nur heute' : `am ${C.dateDE(g.start)}`}.` : `${C.dateDE(g.start)} bis ${C.dateDE(g.ende)}`}${T.info(g.vor) && T.needs(T.info(g.vor)) ? `<br><span class="mute">${T.needs(T.info(g.vor))}</span>` : ''}</p><div class="row"><button class="btn small" data-gacc="${g.id}">${T.MODES[g.art].m ? 'Mitmachen' : 'Annehmen'}</button><button class="btn sec small" data-gdec="${g.id}">Ablehnen</button></div></div>`;
function teamView() {
  const all = teams(), inv = invited(), mineG = all.filter(g => g.p[mine()]), run = mineG.filter(g => !g.j.settled), old = mineG.filter(g => g.j.settled).reverse().slice(0, 12);
  return `<button class="card row lm" data-mi="auneu" data-v="" style="width:100%;margin-top:14px"><span class="e" style="font-size:32px">🧭</span><span class="g"><b>Zusammen unterwegs</b><span class="mute">Eine gemeinsame Aufgabe für heute</span></span><span class="chev">›</span></button>
  ${inv.length ? `<h2>Einladungen</h2><div class="stack">${inv.map(gInvite).join('')}</div>` : ''}
  ${run.length ? `<h2>Läuft gerade</h2><div class="stack">${run.map(gCard).join('')}</div>` : ''}
  ${!run.length && !inv.length ? '<div class="card mid"><p>Gerade läuft nichts. Fordere jemanden heraus oder schafft zusammen ein Ziel.</p></div>' : ''}
  <button class="btn wide" data-act="newteam" style="margin-top:16px">Neue Challenge</button>
  ${old.length ? `<div class="card folds" style="margin-top:20px">${fold('old', 'Beendet', `<div class="stack">${old.map(gCard).join('')}</div>`, old.length)}</div>` : ''}`;
}
const opt = (at, i, t, x) => `<button class="li" ${at}><span class="ci">${i}</span><span class="g"><b>${t}</b><span class="mute">${x}</span></span><span class="chev">›</span></button>`;
function newTeam() {
  if (!okFriends().length) return open('Neue Challenge', '<p>Verbinde dich zuerst mit einem Freund, dann könnt ihr loslegen.</p><button class="btn wide" data-act="addfr">Freund hinzufügen</button>');
  open('Neue Challenge', `<h3 style="margin-top:4px">Zusammen</h3><p class="mute">Was ihr schaffen sollt, entscheidet der Zufall.</p><div class="list">${opt('data-mi="auneu" data-v=""', '🧭', 'Zusammen unterwegs', 'Eine Aufgabe für den Spaziergang oder Lauf heute')}${opt('data-kind="paar"', '🤝', 'Ziel zu zweit', 'Gemeinsam etwas über mehrere Tage schaffen')}${opt('data-kind="gruppe"', '👥', 'Ziel für die Gruppe', 'Ab drei Personen')}</div><h3>Gegeneinander</h3><div class="list">${opt('data-dstart="rad"', '🎁', 'Zufallsduell', 'Eine von 125 Ideen, von gewöhnlich bis mythisch')}${opt('data-dstart="wahl"', '⚔️', 'Duell aussuchen', 'Du bestimmst, worum es geht')}</div>`);
}
let Zug = null;                                                              // gezogenes gemeinsames Ziel
function kindSheet(k, n = 0) {
  if (k === 'gruppe' && okFriends().length < 2) return open(T.KINDS[k], '<p>Dafür brauchst du mindestens zwei Freunde in der App.</p><button class="btn wide" data-act="addfr">Freund hinzufügen</button>');
  const pick = Zug && Zug.k === k && n ? N.pick : null, key = `${mine()}|ZI${C.today()}|${heuteVon()}|`, l = U.gemischt(T.VOR.filter(v => v.g === k), id => M.los(key + id)); Zug = { k, n: Math.min(n, zuege) }; newGroup(l[Zug.n % l.length].id, '', '', pick);
}
function jokerWahl(g) {                                                      // Joker nur im Voraus und nur für kommende Tage
  const q = T.info(g.vor), me = g.p[mine()], t = C.today(); if (!q || !q.joker || !me || t >= g.ende || (me.f && me.f <= t)) return '';
  const l = []; for (let d = t < g.start ? g.start : C.addDays(t, 1); d <= g.ende; d = C.addDays(d, 1)) l.push(d);
  return `<label>Welcher Tag soll doppelt zählen?<select data-joker="${g.id}"><option value="">Noch offen</option>${l.map(d => `<option value="${d}" ${me.f === d ? 'selected' : ''}>${C.dateDE(d, true)}</option>`).join('')}</select></label><p class="mute">Ändern geht bis zum Vortag.</p>`;
}
function groupSheet(id) {
  const g = teams().find(x => x.id === id); if (!g) return; const wait = g.users.filter(u => !g.p[u]), me = g.p[mine()], w = T.worth(g), q = T.info(g.vor); if (T.MODES[g.art].a) return auSheet(g);
  open(esc(g.titel), `<div class="mid"><span class="e" style="font-size:60px">${gIcon(g)}</span></div><p>${gDot(gText(g))}${q && T.needs(q) ? ' ' + T.needs(q) : ''}</p>${q && (!q.nr || T.MODES[g.art].r) ? `<p class="mute">${T.MODES[g.art].r ? 'Wer das Ziel am frühesten Tag erreicht, gewinnt. Am selben Tag ist es unentschieden.' : 'Am Ende zählt der bessere Stand. Eure Einträge zählen automatisch.'}</p>` : ''}<p class="mute">${C.dateDE(g.start, true)} bis ${C.dateDE(g.ende, true)} · ${gWhen(g)}</p>${gHeute(g)}${gBars(g)}${jokerWahl(g)}${wait.length ? `<p class="mute">Noch keine Antwort: ${wait.map(u => gName(g, u)).join(', ')}</p>` : ''}<p class="coin">🪙 ${T.MODES[g.art].m ? `${w} Taler für jeden, wenn ihr es schafft` : `${w} Taler für den Sieg, ${q && q.nix ? 'sonst nichts' : '10 fürs Mitmachen'}`}</p>${me ? '' : `<button class="btn wide" data-gacc="${g.id}">Mitmachen</button>`}${g.von === mine() ? `<button class="btn warn wide" data-gdel="${g.id}">Challenge löschen</button>` : `<button class="btn warn wide" data-gdec="${g.id}">${me ? 'Aussteigen' : 'Ablehnen'}</button>`}`);
}
let N = null;                                                                // neue gemeinsame Challenge
function newGroup(id, chal, withU, pick) {
  const v = T.VBY[id]; N = v ? { vor: id, g: v.g, titel: v.t, art: v.art, sport: v.sport, ziel: v.ziel, tage: v.tage } : id === 'chal' ? { vor: chal, g: 'duell', titel: BY[chal].t, art: 'chal', sport: 'all', ziel: 1, tage: 30 } : null; if (!N) return;
  N.pick = pick || new Set(withU ? [withU] : okFriends().length === 1 ? okFriends() : []); const fr = okFriends().filter(u => id !== 'chal' || !results(u)[chal].d), max = C.addDays(C.today(), 60);
  open(v ? v.t : `Herausforderung: ${BY[chal].t}`, `<form class="stack" data-form="group"><div class="mid"><span class="e" style="font-size:60px">${v ? v.i : BY[chal].i}</span></div><p>${v ? v.x : `Wer schafft es zuerst? ${BY[chal].x}. Ihr habt 30 Tage Zeit`}.</p>
  <div><b style="font-size:14px">${N.g === 'paar' ? 'Mit wem?' : 'Wen lädst du ein?'}</b><div class="chips" style="margin-top:6px">${fr.map(u => `<button type="button" class="chip who" data-pick="${u}" aria-pressed="${N.pick.has(u)}">${ava(u, 'xs')} ${esc(prof(u).name)}</button>`).join('') || '<p class="mute">Deine Freunde haben diese Challenge alle schon geschafft.</p>'}</div></div>
  <label>Start<input type="date" name="start" value="${C.today()}" min="${C.today()}" max="${max}" required></label><p class="err" role="alert"></p><button class="btn wide">Einladung schicken</button>${v ? Zug.n < zuege ? `<button type="button" class="btn sec wide" data-mi="zugneu">🎲 Anderes Ziel ziehen (noch ${zuege - Zug.n}-mal)</button>` : '<p class="mute mid">Alle Züge sind verbraucht. Dieses Ziel bleibt.</p>' : ''}</form>`);
}
/* Duelle: frei gewählt oder aus der Duellkiste */
let Du = null;
const duelCards = u => `<div class="two dcs"><button class="card dc" data-dstart="rad" data-with="${u}">${kBild('duell', 'mittel')}<b>Zufallsduell</b><small>Öffne eine Kiste und lass dich überraschen</small></button><button class="card dc" data-dstart="wahl" data-with="${u}"><span class="e">⚔️</span><b>Duell aussuchen</b><small>Du bestimmst Aufgabe, Ziel und Dauer</small></button></div>`;
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
const chipset = (k, l, v) => `<div class="chips" style="margin-top:6px">${l.map(([x, t]) => `<button type="button" class="chip" data-dset="${k}" data-v="${x}" aria-pressed="${String(v) === String(x)}">${t}</button>`).join('')}</div>`;
const field = (t, h) => `<div><b style="font-size:14px">${t}</b>${h}</div>`, SPN = { all: 'Egal was', run: 'Laufen', walk: 'Gehen', bike: 'Rad' };
function duelStart(art, u) {
  const fr = okFriends(); if (!fr.length) return toast('Verbinde dich zuerst mit jemandem unter „Freunde“.');
  Du = { art, id: '', sport: 'run', tage: 7, start: C.today(), cm: C.today().slice(0, 7), ziel: 0, min: 0, pick: new Set(u ? [u] : fr.length === 1 ? fr : []) }; if (art === 'rad') Du.sport = 'all'; duelSheet();
}
const eintag = () => !T.DBY[Du.id].nr && !['tag', 'ser', 'ztg'].includes(Du.id);      // nur an einem Tag sinnvoll
function duelSet(k, v) {
  if (k === 'id') { Du.id = v; const q = T.DBY[v], s = q.sports; if (!s.includes(Du.sport)) Du.sport = s[0]; if (Du.tage < q.ab) Du.tage = q.ab; if (Du.tage === 1 && !eintag()) Du.tage = 3; } else Du[k] = ['sport', 'start', 'cm'].includes(k) ? v : +v;
  if (Du.art !== 'rad' && ['id', 'sport', 'tage'].includes(k)) { const o = T.options(Du.id, Du.sport, Du.tage); Du.ziel = o.z; Du.min = o.m; }
}
const whoChips = () => field('Wen forderst du heraus?', `<div class="chips" style="margin-top:6px">${okFriends().map(u => `<button type="button" class="chip who" data-dwho="${u}" aria-pressed="${Du.pick.has(u)}">${ava(u, 'xs')} ${esc(prof(u).name)}</button>`).join('')}</div>`);
const dKarte = f => ({ ...f, sub: SPN[f.sport] === 'Egal was' ? 'Alles zählt' : SPN[f.sport] });
const chancen = (K = T.kiste(Du.sport, Du.tage, Du.start, rnd)) => `<details class="fold inf"><summary><span class="g">Chancen und Bonus</span></summary><div class="fb"><table><tbody>${T.SELTEN.map((x, r) => `<tr><td><i class="dot" style="background:${x.c}"></i> ${x.t}</td><td>${fmt(K.chance(r))} %</td><td>+${x.taler} 🪙</td></tr>`).join('')}</tbody></table><p class="mute">${K.n} Duelle passen zu deiner Auswahl, längere Zeiträume bringen mehr. Erst wird das Duell gezogen, dann seine Stufe: Schwere sind oft legendär oder mythisch. Mit viel Glück ist aber auch eine ganz leichte Aufgabe mythisch.</p></div></details>`;
const won = (f, extra) => `<div class="mid won" style="--k:${T.SELTEN[f.r].c}"><span class="sel">${T.SELTEN[f.r].t}</span><h3 style="font-size:24px">${f.t}</h3><p>${T.duelText(f)}</p>${T.needs(f) ? `<p class="mute">${T.needs(f)}</p>` : ''}${extra}</div>`;
/* Start im Kalender antippen, dann die Dauer; der Zeitraum ist markiert */
const VORLAUF = 60;                                                          // so viele Tage im Voraus
function when() {
  const t = C.today(), max = C.addDays(t, VORLAUF), ende = C.addDays(Du.start, Du.tage - 1), [y, m] = Du.cm.split('-').map(Number), first = Du.cm + '-01', mon = n => C.iso(new Date(y, m - 1 + n, 1)).slice(0, 7);
  const nav = (n, z, l) => `<button type="button" class="btn sec small" data-dset="cm" data-v="${mon(n)}" aria-label="${l}" ${(n < 0 ? mon(n) < t.slice(0, 7) : mon(n) > C.addDays(max, 30).slice(0, 7)) ? 'disabled' : ''}>${z}</button>`;
  const days = Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => { const d = C.addDays(first, i); return `<button type="button" data-dset="start" data-v="${d}" class="${d === Du.start ? 'von' : d === ende ? 'bis' : d > Du.start && d < ende ? 'drin' : ''} ${d === t ? 'heut' : ''}" aria-label="Start am ${C.dateDE(d, true)}" aria-pressed="${d === Du.start}" ${d < t || d > max ? 'disabled' : ''}>${i + 1}</button>`; }).join('');
  return field('Wann soll es losgehen?', `<div class="kw"><div class="kwh">${nav(-1, '‹', 'Voriger Monat')}<b>${MONTHS[m - 1]} ${y}</b>${nav(1, '›', 'Nächster Monat')}</div><div class="kwt">${C.WD.map(w => `<span>${w}</span>`).join('')}${'<i></i>'.repeat(C.wday(first))}${days}</div></div>`) + field('Wie lange?', chipset('tage', Du.id ? T.TAGE.filter(x => (x[0] > 1 || eintag()) && !(x[0] < T.DBY[Du.id].ab)) : T.TAGE.slice(1), Du.tage)) + `<p class="zeit"><b>${C.dateDE(Du.start, true)}</b> bis <b>${C.dateDE(ende, true)}</b></p>`;
}
function duelBody() {
  if (Du.art === 'rad') return `<div id="box">${buehne('duell')}</div><div id="dres" class="stack">${whoChips()}${field('Sportart', chipset('sport', Object.entries(SPN), Du.sport))}${when()}${chancen()}<p class="mute">Was du ziehst, das gilt: Die Herausforderung geht direkt raus. Ein Sieg bringt ${T.duelWorth(Du.tage)} Taler plus Bonus.</p><p class="err" role="alert"></p><button class="btn wide" data-dgo="1">Kiste öffnen und herausfordern</button><button type="button" class="more" data-ton="1">${laut() ? '🔊 Ton an' : '🔇 Ton aus'}</button></div>`;
  if (!Du.id) return `<div class="stack">${Object.entries(T.DKAT).map(([k, t]) => `<div><h3 style="margin:4px 0 6px">${t}</h3><div class="card">${T.DUELL.filter(q => q.k === k).map(q => { const s = q.sports.includes('run') ? 'run' : 'all', o = T.options(q.id, s, 7); return `<button class="li" data-dset="id" data-v="${q.id}"><span class="ava">${q.i}</span><span class="g"><b>${q.t}</b><span class="mute">${T.duelText({ ...q, sport: s, ziel: o.z, min: o.m })}</span></span></button>`; }).join('')}</div></div>`).join('')}<h3 style="margin:10px 0 -4px">Alle weiteren Ideen</h3><div class="card folds">${D.THEMA.map((th, i) => { const l = T.WEITERE.filter(q => q.th === th); return fold('dt' + i, th, l.map(q => `<button class="li" data-dset="id" data-v="${q.id}"><span class="ava">${q.i}</span><span class="g"><b>${q.t}</b><span class="mute">${T.duelText({ ...T.DBY[q.id], sport: T.DBY[q.id].sports[0], ziel: T.options(q.id, T.DBY[q.id].sports[0], 7).z })}</span></span></button>`).join(''), l.length); }).join('')}</div></div>`;
  const q = T.DBY[Du.id], o = T.options(Du.id, Du.sport, Du.tage), f = { ...q, sport: Du.sport, ziel: Du.ziel, min: Du.min };
  return `<div class="stack"><div class="mid duw"><span class="e" style="font-size:52px">${q.i}</span><p><b>${T.duelText(f)}</b></p>${T.needs(q) ? `<p class="mute">${T.needs(q)}</p>` : ''}</div>${whoChips()}${q.sports.length > 1 ? field('Sportart', chipset('sport', q.sports.map(s => [s, SPN[s]]), Du.sport)) : ''}${o.ziel.length ? field('Ziel', chipset('ziel', o.ziel.map(x => [x, q.art === 'race' ? x + ' km' : q.art === 'racedays' ? x + ' Tage' : x + '-mal']), Du.ziel)) : ''}${o.min.length ? field('Mindeststrecke', chipset('min', o.min.map(x => [x, `ab ${x} km`]), Du.min)) : ''}${when()}<p class="mute">Der Sieg bringt ${T.duelWorth(Du.tage) * (q.mal || 1)} Taler, ${q.nix ? 'sonst gibt es nichts' : 'Mitmachen 10'}.</p><p class="err" role="alert"></p><button class="btn wide" data-dgo="1">Herausforderung schicken</button><button class="btn sec wide" data-dset="id" data-v="">Anderes Duell wählen</button></div>`;
}
const duelSheet = () => open(Du.art === 'rad' ? 'Zufallsduell' : Du.id ? T.DBY[Du.id].t : 'Worum geht es?', `<div id="duell">${duelBody()}</div>`);
function duelGo(b) {
  const err = $('#sheet .err'), R = Du.art === 'rad', k = Du.pick.size; if (!k) return (err.textContent = 'Wähle aus, wen du herausforderst.'); if (k > 7) return (err.textContent = 'Höchstens acht Leute insgesamt.');
  const Q = R && T.kiste(Du.sport, Du.tage, Du.start, rnd), f = R ? Q.zieh() : { ...T.DBY[Du.id], sport: Du.sport, ziel: Du.ziel, min: Du.min }, start = Du.start < C.today() ? C.today() : Du.start, g = { art: f.art, sport: f.sport, ziel: f.ziel || 0, start, ende: C.addDays(start, Du.tage - 1), vor: T.code(f.id, f.min, R, f.r), von: mine(), titel: f.t, users: [...Du.pick] }, names = g.users.map(u => esc(prof(u).name)).join(', '); b.disabled = true;
  const p = DB.createGroup(g, start <= C.today() ? partOf(g) : { ...partOf(g), d: {}, f: '' }), fail = e => { const x = $('#sheet .err'); b.disabled = false; if (x) x.textContent = say(e); else toast(say(e)); };
  if (!R) return p.then(() => { S.tab = 'challenges'; S.ct = 'team'; close(); top0(); toast(`${g.users.length > 1 ? 'Deine Freunde sehen' : `${prof(g.users[0]).name} sieht`} die Herausforderung jetzt in der App.`); }, fail);
  let bad = false; p.catch(e => { bad = true; fail(e); }); spannung('Die Kiste öffnet sich …'); $('#sheet').scrollTop = 0;
  auspacken($('#box'), 'duell', dKarte(f), () => dKarte(Q.zieh()), () => { if (!$('#dres')) return; if (bad) { duelSheet(); return ($('#sheet .err').textContent = 'Das hat nicht geklappt. Bitte noch einmal versuchen.'); } S.tab = 'challenges'; S.ct = 'team'; confetti([f.i, '✨']); $('#dres').innerHTML = won(f, `<p class="mute">${C.dateDE(g.start, true)} bis ${C.dateDE(g.ende, true)}, gegen ${names}. Sieg: ${T.worth(g)} 🪙</p>`) + '<button class="btn wide" data-act="close">Los geht’s</button>'; });
}
function duelReplay(g) {                                                     // Eingeladene sehen dieselbe Ziehung
  const q = T.info(g.vor), f = { ...q, art: g.art, sport: g.sport, ziel: g.ziel }; if (!q.nr) f.r = T.rang(f);
  const Q = T.kiste('all', 30, g.start, rnd); open('Zufallsduell', `<div id="box">${buehne('duell')}</div><div id="dres"><p class="mid mute" style="padding:12px 0">Das kam aus der Kiste …</p></div>`); auspacken($('#box'), 'duell', dKarte(f), () => dKarte(Q.zieh()), () => { if (!$('#dres')) return; confetti([f.i, '✨']); $('#dres').innerHTML = won(f, `<p class="mute">${C.dateDE(g.start, true)} bis ${C.dateDE(g.ende, true)}, gegen ${gName(g, g.von)}. Sieg: ${T.worth(g)} 🪙</p>`) + '<button class="btn wide" data-act="close">Bin dabei!</button>'; });
}
const partOf = (g, joker) => { const me = { n: prof(mine()).name, i: prof(mine()).icon, s: C.today() }; if (T.MODES[g.art].a) return { ...me, d: ((g.p || {})[mine()] || {}).d || {}, f: ((g.p || {})[mine()] || {}).f || '' }; const q0 = T.info(g.vor); if (q0 && q0.nr) return { ...me, ...D.beitrag(q0, g, ever(), me.s, g.von === mine() ? 0 : 1, joker === undefined ? ((g.p || {})[mine()] || {}).f || '' : joker) }; const y = +g.start.slice(0, 4), l = allYears().filter(q => q >= y && q <= +g.ende.slice(0, 4)).flatMap(q => year(mine(), q).list); let f = ''; if (g.art === 'chal') { for (const q of allYears()) { if (q < y) continue; const c = evaluate(year(mine(), q).list, q, [])[g.vor]; if (c && c.d && c.d >= g.start && c.d <= g.ende) { f = c.d; break; } } } return { ...me, d: g.art === 'chal' ? {} : T.share(l, g), f }; };
async function createGroup(f) {
  const err = $('.err', f), me = N.g, k = N.pick.size, start = f.start.value;
  if (!k) return (err.textContent = 'Wähle mindestens einen Freund aus.'); if (me === 'paar' && k !== 1) return (err.textContent = 'Diese Challenge ist genau für zwei. Wähle einen Freund aus.'); if (me === 'gruppe' && k < 2) return (err.textContent = 'Für eine Gruppe brauchst du mindestens zwei Freunde.'); if (k > 7) return (err.textContent = 'Höchstens acht Leute insgesamt.');
  if (!C.validDate(start) || start < C.today()) return (err.textContent = 'Der Start darf nicht in der Vergangenheit liegen.');
  const o = N;
  const g = { art: o.art, sport: o.sport, ziel: ['vs', 'vsdays'].includes(o.art) ? 0 : o.ziel, start, ende: C.addDays(start, o.tage - 1), vor: o.vor, titel: o.titel, users: [...N.pick] }, b = $('button:not([type=button])', f); b.disabled = true;
  try { await DB.createGroup(g, start <= C.today() ? partOf(g) : { ...partOf(g), d: {}, f: '' }); S.tab = 'challenges'; S.ct = 'team'; close(); top0(); toast('Einladung ist raus. Deine Freunde sehen sie unter „Challenges“.'); } catch (e) { err.textContent = say(e); b.disabled = false; }
}
/* ---------- Ausflug: gemeinsame Aufgaben für unterwegs ---------- */
let Au = null;                                                               // neue Aufgabe
const auFertig = g => T.MODES[g.art].a && !!g.j.done, auOffen = g => C.today() >= g.start && C.today() <= g.ende && !!g.p[mine()] && !auFertig(g), auFoto = (g, k) => `ausflug${g.id.toLowerCase()}${k}`;
const auMAX = 30;                                                            // Fotos je Person und Aufgabe
const auZeit = g => C.today() >= g.start && C.today() <= g.ende && !!g.p[mine()];     // Fotos gehen auch noch, wenn es schon geschafft ist
const auBilder = (g, u, k = '') => (u === mine() ? FO.liste() : S.FF[u] || []).filter(f => f.id.startsWith(auFoto(g, k))).sort((a, b) => (a.id < b.id ? -1 : 1));
const auZeige = (g, u, k) => auBilder(g, u, k).map(f => `<button type="button" class="fo" ${u === mine() ? `data-mi="foto" data-v="${f.id}"` : `data-mi="ffoto" data-v="${u}|${f.id}"`} aria-label="Foto ansehen"><img src="${f.t}" alt=""></button>`).join('');
const auDatei = (g, k, plus) => `<input type="file" accept="image/*" multiple data-afoto="${g.id}|${k}|${plus}">`;
function auBalken(g) {
  const q = A.idee(g.vor), z = g.art === 'zaehl', soll = z ? g.users.reduce((a, u) => a + A.anteil(g, u), 0) : A.aufgaben(g).length;
  return `<div class="goal" style="margin-top:8px"><div><span>Zusammen</span><span>${fmt(g.j.v)} / ${fmt(soll)}</span></div><div class="bar"><i style="width:${pct(g.j.v, soll)}%;--c:var(--gold)"></i></div></div>${g.j.rank.map(x => `<div class="gr">${gAva(g, x.u)}<span class="g"><span class="grn"><b>${gName(g, x.u)}</b><span>${z ? `${fmt(x.v)} von ${x.z}${x.at ? ' ✓' : ''}` : x.v >= q.je ? 'erledigt ✓' : `${x.v} von ${q.je}`}</span></span>${z ? `<span class="bar" style="display:block"><i style="width:${pct(x.v, x.z)}%;--c:${COL[Math.max(0, g.users.indexOf(x.u)) % 7]}"></i></span>` : ''}</span></div>`).join('')}`;
}
function auInhalt(g) {
  const q = A.idee(g.vor), me = mine(), los = auOffen(g), platz = auZeit(g) && auBilder(g, me).length < auMAX, wait = g.users.filter(u => !g.p[u]); let h;
  const reihe = (u, k, neu) => { const b = auZeige(g, u, k); return b || neu ? `<div class="fos" style="margin-top:8px">${b}${neu ? `<label class="fo neu file" aria-label="Weitere Fotos hinzufügen">📷${auDatei(g, k, 0)}</label>` : ''}</div>` : ''; };
  if (g.art === 'zaehl') h = `<div class="auz"><button type="button" class="btn sec" data-mi="auzahl" data-v="${g.id}|-1" aria-label="Eins weniger" ${los && g.j.rank.some(x => x.u === me && x.v > 0) ? '' : 'disabled'}>−</button><span class="auz-n"><small>Dein Zähler</small><b>${fmt((g.j.rank.find(x => x.u === me) || { v: 0 }).v)}</b><small>von ${A.anteil(g, me)}</small></span><button type="button" class="btn" data-mi="auzahl" data-v="${g.id}|1" aria-label="Eins mehr" ${los ? '' : 'disabled'}>+1</button></div>${los && platz ? `<label class="btn wide file">📷 Gefunden! Foto machen (+1)${auDatei(g, '0', 1)}</label>` : ''}${auBalken(g)}${g.users.map(u => { const n = auBilder(g, u, '0').length, neu = u === me && platz; return n || neu ? `<p style="margin:14px 0 0"><b>${u === me ? 'Deine Fotos' : `Fotos von ${gName(g, u)}`}</b>${neu ? ' <span class="mute">Das Kamerafeld fügt nur Fotos hinzu, ohne mitzuzählen.</span>' : ''}</p>${reihe(u, '0', neu)}` : ''; }).join('')}`;
  else h = `<div class="aul">${A.aufgaben(g).map(x => { const da = g.p[x.u] && g.p[x.u].d[x.k], ich = x.u === me, hat = auBilder(g, x.u, x.k).length > 0; return `<div class="aua ${da ? 'da' : ''}">${gAva(g, x.u)}<span class="g"><small>${gName(g, x.u)}</small><b>${esc(x.t[0].toUpperCase() + x.t.slice(1))}</b>${da ? '<span class="aok">✓ Erledigt</span>' : ich ? '' : '<span class="mute">Noch offen</span>'}${ich && los ? `<span class="row aub">${q.foto && !hat && platz ? `<label class="btn small file">📷 Foto${auDatei(g, x.k, 0)}</label>` : ''}<button type="button" class="btn sec small" data-mi="auhak" data-v="${g.id}|${x.k}">${da ? 'Doch nicht' : q.foto ? 'Ohne Foto abhaken' : 'Geschafft!'}</button></span>` : ''}${reihe(x.u, x.k, ich && q.foto && platz && (hat || !los))}</span></div>`; }).join('')}</div>`;
  return `${auFertig(g) ? '<p class="mid"><b>Gemeinsam geschafft! 🎉</b></p>' : C.today() < g.start ? `<p class="mid mute">${gWhen(g)}</p>` : ''}${h}${wait.length ? `<p class="mute">Noch keine Antwort: ${wait.map(u => gName(g, u)).join(', ')}. Ihr könnt trotzdem schon loslegen.</p>` : ''}${platz && (g.art === 'zaehl' || q.foto) ? '<p class="mute">Du kannst auch mehrere Fotos auf einmal auswählen. Deine anderen Freunde sehen sie ebenfalls in deinem Profil. Bitte keine fremden Gesichter.</p>' : ''}`;
}
/* Fotos der anderen nur nachladen, wenn laut Feld f welche fehlen; je Stand höchstens sechs Versuche */
const auVers = {}, auHol = (g, pause = 15e3) => g.users.forEach(u => { const n = g.p[u] ? +g.p[u].f || 0 : 0, k = `${g.id}${u}${n}`; if (u === mine() || !okFriends().includes(u) || auBilder(g, u).length >= Math.max(1, n) || (auVers[k] || 0) >= (n ? 6 : 1) || Date.now() - (S.FZ[u] || 0) < pause) return; auVers[k] = (auVers[k] || 0) + 1; fremdeFotos(u, 0); });
function auFrisch() { const x = $('#auf'); if (!x) return; const g = teams().find(y => y.id === x.dataset.g); if (!g) return; const h = auInhalt(g); if (x._h !== h && !$('.laedt', x)) { x.innerHTML = h; x._h = h; auHol(g, 4e3); } }
setInterval(() => { const x = $('#auf'), g = x && !document.hidden && teams().find(y => y.id === x.dataset.g); if (g) auHol(g); }, 1e4);
function auSheet(g) {
  const h = auInhalt(g), me = g.p[mine()], n = T.worth(g); open(esc(g.titel), `<div class="mid"><span class="e" style="font-size:52px">${gIcon(g)}</span><p>${gDot(gText(g))}</p><p class="mute">${g.start === g.ende ? (g.start === C.today() ? 'Gilt nur heute' : `Galt am ${C.dateDE(g.start, true)}`) : `${C.dateDE(g.start, true)} bis ${C.dateDE(g.ende, true)}`}</p></div>${me ? '' : `<button class="btn wide" data-gacc="${g.id}">Mitmachen</button>`}<div id="auf" data-g="${g.id}">${h}</div><p class="coin">🪙 ${n} Taler für jeden, wenn ihr es schafft</p><p class="mute">Taler gibt es für zwei solche Aufgaben am Tag.</p>${g.von === mine() ? `<button class="btn warn wide" data-gdel="${g.id}">Aufgabe löschen</button>` : `<button class="btn warn wide" data-gdec="${g.id}">${me ? 'Aussteigen' : 'Ablehnen'}</button>`}`); $('#auf')._h = h; auHol(g);
}
/* eigenen Beitrag sofort anzeigen, im Hintergrund melden (klappt auch bei kurzem Funkloch) */
function auMelden(id, f, nurFoto) {
  const g = teams().find(x => x.id === id); if (!g || !(nurFoto ? auZeit(g) : auOffen(g))) return; const d = f({ ...g.p[mine()].d }), n = auBilder(g, mine()).length; if (!d) return; const P = { ...partOf(g), d, f: n ? String(n) : '' }, vorher = auFertig(g);
  S.G = S.G.map(x => (x.id === id ? { ...x, p: { ...x.p, [mine()]: P } } : x)); DB.syncGroup(id, P).catch(meld); const neu = teams().find(x => x.id === id); if (!vorher && auFertig(neu)) return close(); auFrisch();
  const at = x => ((x.j.rank.find(y => y.u === mine()) || {}).at), rest = neu.users.filter(u => u !== mine() && !(neu.j.rank.find(y => y.u === u) || {}).at); if (g.art === 'zaehl' && !at(g) && at(neu) && rest.length) { confetti([gIcon(g)]); toast(`Dein Anteil ist geschafft! Jetzt ${rest.length > 1 ? 'fehlen' : 'fehlt'} noch ${rest.map(u => (S.P[u] ? prof(u).name : (g.p[u] || { n: 'jemand' }).n)).join(' und ')}.`); }
}
const auTag = g => C.diffDays(g.start, C.today()) + 1;
/* die Aufgabe wird gezogen; die Reihenfolge steht für den Tag fest, bis eine verschickt ist */
const zuege = 3, heuteVon = () => S.G.filter(g => g.von === mine() && g.start === C.today()).length;
function auNeu(u) { const fr = okFriends(); if (!fr.length) return newTeam(); Au = { zug: 0, tage: 1, pick: new Set(u ? [u] : fr.length === 1 ? fr : []) }; auZieh(0); }
function auZieh(n) { const key = `${mine()}|AU${C.today()}|${heuteVon()}|`, l = U.gemischt(A.passend(C.today()), id => M.los(key + id)), q = l[n % l.length]; Au.zug = n; Au.id = q.id; Au.ziel = q.wahl ? q.wahl[Math.floor(M.los(key + q.id + 'z') * q.wahl.length)] : 0; auDetail(); }
function auDetail() {
  const q = A.idee(Au.id), us = [mine(), ...Au.pick], z = q.art === 'zaehl', teil = us.length < 2 ? [] : z ? us.map(u => [u, A.anteil({ users: us, ziel: Au.ziel }, u)]) : us.map(u => [u, A.aufgaben({ vor: q.id, users: us, titel: '' }).filter(x => x.u === u).map(x => x.t).join(', ')]), rest = zuege - Au.zug;
  open('Zusammen unterwegs', `<div class="stack"><div class="mid"><span class="e" style="font-size:56px">${q.i}</span><h3 style="font-size:24px;margin:4px 0">${q.t}</h3><p>${q.x.replace('{z}', Au.ziel)}.</p></div>${teil.length ? `<div class="card">${teil.map(([u, x]) => `<p><b>${u === mine() ? 'Du' : esc(prof(u).name)}:</b> ${x}</p>`).join('')}</div>` : ''}
  ${field('Mit wem?', `<div class="chips" style="margin-top:6px">${okFriends().map(u => `<button type="button" class="chip who" data-mi="auwer" data-v="${u}" aria-pressed="${Au.pick.has(u)}">${ava(u, 'xs')} ${esc(prof(u).name)}</button>`).join('')}</div>`)}${field('Wie lange?', `<div class="chips" style="margin-top:6px">${[[1, 'Nur heute'], [3, '3 Tage'], [7, '1 Woche']].map(([x, t]) => `<button type="button" class="chip" data-mi="autage" data-v="${x}" aria-pressed="${x === Au.tage}">${t}</button>`).join('')}</div>`)}<p class="err" role="alert"></p><button class="btn wide" data-mi="aulos">Los geht’s</button>${rest > 0 ? `<button class="btn sec wide" data-mi="auzug">🎲 Andere Aufgabe ziehen (noch ${rest}-mal)</button>` : '<p class="mute mid">Alle Züge sind verbraucht. Diese Aufgabe bleibt.</p>'}</div>`);
}
function auLos(b) {
  const q = A.idee(Au.id), err = $('#sheet .err'), t = C.today(), k = Au.pick.size; if (!k) return (err.textContent = 'Wähle aus, wer mitmacht.'); if (k > 7) return (err.textContent = 'Höchstens acht Leute insgesamt.');
  const g = { art: q.art, sport: 'all', ziel: q.art === 'zaehl' ? Math.max(Au.ziel, k + 1) : 1, start: t, ende: C.addDays(t, Au.tage - 1), vor: q.id, titel: q.t, users: [...Au.pick] }, vorher = new Set(S.G.map(x => x.id)); b.disabled = true;
  DB.createGroup(g, { ...partOf(g), d: {}, f: '' }).then(() => { S.tab = 'challenges'; S.ct = 'team'; close(); top0(); toast('Los geht’s! Die Einladung steht schon in der App.'); const n = teams().find(x => !vorher.has(x.id) && x.vor === g.vor); if (n) auSheet(n); }, e => { b.disabled = false; const x = $('#sheet .err'); if (x) x.textContent = say(e); else toast(say(e)); });
}

/* ---------- Missionen, Lauf-Mission, Ereignisse, Kisten und Sammlung ---------- */
const mi = () => extras(mine()).mi, saveM = (p, mehr) => DB.saveExtras({ an: { tn: { _m: p } }, ...mehr }), am = d => ever().filter(e => e.d === d), offen = () => M.SAMMLUNG.filter(x => !extras(mine()).kauf[x.id]);
const evs = d => { const X = extras(mine()), g = X.mi.T[C.addDays(d, -1)]; return M.ereignisse(d, { bday: X.bday, fr: okFriends().map(u => [prof(u).name, extras(u).bday, u]), races: X.races, klee: !!g && !!g.v }); };
const plus = (p, f) => `<span class="coin plusm">+${p * f} 🪙</span>`, tausche = r => [r.x0 || 0, r.x1 || 0, r.x2 || 0], getauscht = r => tausche(r).reduce((a, b) => a + b, 0);
function tagStand(d) { const r = mi().T[d] || {}, E = am(d), ev = evs(d), b = r.b || M.basisTag(ever(), d), l = M.tagesPlan(mine(), d, b, tausche(r), E), fertig = l.filter(m => m.ok || r['p' + m.nr]).length; return { r, E, ev, b, l, fertig, f: M.faktor(ev, E), kiste: fertig >= 2 && r.k === undefined, frei: Math.max(0, (M.hat(ev, 'tausch') ? 5 : 1) - getauscht(r)) }; }
function wocheStand(w) { const r = mi().W[w] || {}, ende = C.addDays(w, 6), E = ever().filter(e => e.d >= w && e.d <= ende), b = r.b || M.basisWoche(ever(), w), l = M.wochenPlan(mine(), w, b, tausche(r), E), fertig = l.filter(m => m.ok || r['p' + m.nr]).length; return { r, E, b, l, fertig, f: 1, kiste: fertig === 3 && r.k === undefined, frei: 1 - getauscht(r) }; }
/* Freunde zählen erst mit, wenn ihre Einträge geladen sind */
const kreisDa = () => S.year === thisYear() && okFriends().every(u => S.Y[u + S.year] !== undefined), feind = w => M.gegner(w, [ever(), ...okFriends().map(u => [...year(u, S.year - 1).list, ...year(u, S.year).list])]);
const mRow = (m, s, art, key) => { const ok = m.ok || s.r['p' + m.nr]; return `<div class="li mi ${ok ? 'fertig' : ''}"><span class="ci">${ok ? '✅' : m.i}</span><span class="g"><b>${m.t}</b>${!ok && m.h ? `<small class="mute">${m.h}${m.v > 0 ? `. Bisher ${fmt(m.v)} von ${fmt(m.z)}` : ''}</small>` : ''}${!ok && m.z > 1 ? `<span class="bar"><i style="width:${pct(m.v, m.z)}%;--c:var(--gold)"></i></span>` : ''}</span>${ok || s.frei < 1 ? '' : `<button class="tau" data-mi="tausch" data-v="${art}|${key}|${m.nr}" aria-label="Diese Mission tauschen">🔄</button>`}${ok ? '' : plus(M.LOHN[art][m.nr], s.f)}</div>`; };
const kRow = (s, art, key, name, n, brauch) => (s.kiste ? `<button class="btn wide kauf" data-mi="kiste" data-v="${art}|${key}">${kBild(art === 'T' ? 'tag' : 'woche', 'mini')} ${name} öffnen</button>` : s.r.k === undefined ? `<p class="kz">${kBild(art === 'T' ? 'tag' : 'woche', 'mini')} ${name}: ${n} von ${brauch} Missionen</p>` : `<p class="kz">🎁 ${name} geöffnet${s.r.k ? `, +${s.r.k} Taler` : ''}</p>`);
const evRow = (e, E) => { const an = !e.wenn || e.wenn(E.filter(x => x.a !== 'rest')); return `<div class="evt"><span class="e">${e.i}</span><span class="g"><b>${esc(e.t)}</b><span>${e.x}</span>${e.u && e.d === C.today() ? `<button class="btn small" data-grat="${e.u}">Gratulieren 🎂</button>` : ''}</span>${e.f ? `<span class="fak ${an ? 'an' : ''}">×${e.f}</span>` : ''}</div>`; };
const wartet = (L = mi().L) => !!L && L.d === C.today() && !L.ok && !L.ende;        // gezogen, noch nicht angenommen
const laufAktiv = (L = mi().L) => !!L && !!L.ok && !L.ende && C.today() <= C.addDays(L.d, 1);
/* Abschnitt der Startseite: Titel, wann es Neues gibt, worum es geht */
const kopf = (t, wann, x) => `<div class="sek"><h2>${t}</h2>${wann ? `<span class="wann">${wann}</span>` : ''}</div><p class="mute sekx">${x}</p>`;
/* einmalige Wiedergutmachung: durch einen Fehler in 1.35 bis 1.37 verlorene Mission, nur am 28. und 29.12.2026 */
const R1 = '2026-12-28';
function zurueck() {
  const t = C.today(), m = ((((S.X || {}).an || {}).tn || {})._m) || {}, L = mi().L, q = L && !L.ende && M.lauf(L.h[L.i]); if ((t !== R1 && t !== C.addDays(R1, 1)) || m.r1 || (mi().T[R1] || {}).y || (q && q.id === 'pali' && q.r === 4)) return '';
  if (S.role !== 'admin' && M.los('zurueck|' + prof(mine()).name.trim().toLowerCase().slice(0, 3)).toFixed(9) !== '0.446854774') return '';
  return `<div class="card" style="margin-top:24px;box-shadow:inset 0 0 0 2px ${T.SELTEN[4].c}"><b>🦋 Deine Palindrom-Mission ist wieder da</b><p class="mute">Sie war durch einen Fehler verschwunden. Wofür möchtest du sie? Auch heute schon eingetragene Strecken zählen.${L && !L.ende && L.ok && laufAktiv() ? ` Sie ersetzt „${q.t}“.` : ''}</p><div class="two" style="margin-top:10px"><button class="btn" data-mi="rzur" data-v="run">Laufen</button><button class="btn" data-mi="rzur" data-v="walk">Gehen</button></div></div>`;
}
function missionen() {
  if (S.year !== thisYear() || !S.XL || !allYears().every(y => S.Y[mine() + y] !== undefined)) return '';
  const t = C.today(), g = C.addDays(t, -1), w = C.weekOf(t), s = tagStand(t), alt = tagStand(g), W = wocheStand(w), vw = C.addDays(w, -7), VW = wocheStand(vw), L0 = mi().L, an = laufAktiv(), q = an && M.lauf(L0.h[L0.i]), B = kreisDa() && feind(w), da = an && M.laufPasst(L0, ever()).length, rest = 6 - C.diffDays(w, t);
  const row = an ? `<button class="card row lm" data-mi="lauf" style="--k:${T.SELTEN[q.r].c}"><span class="e">${q.i}</span><span class="g"><b>${q.t}</b><span class="mute">${q.x}</span><span class="tipp">${q.fotos.length && beweisZahl(L0, q) < q.fotos.length ? 'Antippen und Fotos hinzufügen' : da && q.ehre ? 'Geschafft? Antippen und bestätigen' : q.ehre ? 'Trag dein Training ein' : `Zählt nur bei ${M.LSPORT[L0.s]}`}</span></span>${plus(q.p, s.f)}</button>` : wartet() ? `<button class="card row lm" data-mi="lauf" style="--k:${T.SELTEN[M.lauf(L0.h[L0.i]).r].c}"><span class="e">${M.lauf(L0.h[L0.i]).i}</span><span class="g"><b>${M.lauf(L0.h[L0.i]).t}</b><span class="mute">${M.lauf(L0.h[L0.i]).x}</span><span class="tipp">Gezogen, aber noch nicht angenommen. Antippen!</span></span>${plus(M.lauf(L0.h[L0.i]).p, s.f)}</button>` : s.r.l !== undefined || (L0 && L0.d === t && L0.ende) ? '' : `<button class="card row lm" data-mi="lauf"><span class="e">🎲</span><span class="g"><b>Mission ziehen</b><span class="mute">Du hast gerade keine</span></span><span class="chev">›</span></button>`;
  return `${s.ev.map(e => evRow({ ...e, d: t }, s.E)).join('')}
    ${kopf('Tägliche Missionen', 'Jeden Tag neu', 'Kleine Aufgaben für heute. Zwei davon füllen die Tageskiste.')}${alt.r.b && alt.kiste ? `<button class="btn wide" style="margin-bottom:10px" data-mi="kiste" data-v="T|${g}">${kBild('tag', 'mini')} Kiste von gestern öffnen</button>` : ''}<div class="card list">${s.l.map(m => mRow(m, s, 'T', t)).join('')}${kRow(s, 'T', t, 'Tageskiste', Math.min(2, s.fertig), 2)}</div>
    ${zurueck()}${row && `${kopf('Trainingsmission', 'Pro Training', 'Eine Zufallsaufgabe nur für dich, für dein nächstes Training.')}${row}`}
    ${kopf('Diese Woche', rest ? `Noch ${rest} ${rest === 1 ? 'Tag' : 'Tage'}` : 'Letzter Tag', 'Größere Aufgaben, jeden Montag neu.')}${VW.r.b && VW.kiste ? `<button class="btn wide" style="margin-bottom:10px" data-mi="kiste" data-v="W|${vw}">${kBild('woche', 'mini')} Wochenkiste von letzter Woche öffnen</button>` : ''}<button class="card row lm" data-mi="woche"><span class="e">📆</span><span class="g"><b>Wochenmissionen</b><span class="mute">${W.kiste ? 'Deine Wochenkiste ist bereit!' : `${W.fertig} von 3 geschafft`}</span><span class="bar"><i style="width:${pct(W.fertig, 3)}%;--c:var(--gold)"></i></span></span><span class="chev">›</span></button>${B ? `<button class="card row lm" data-mi="woche" data-v="g"><span class="e">${B.i}</span><span class="g"><b>Wochengegner: ${B.t}</b><span class="mute">${B.ok ? 'Besiegt! Stark gemacht.' : `Noch ${fmt(B.hp - B.v)} km, dann habt ihr ihn zusammen besiegt`}</span><span class="bar"><i style="width:${pct(B.v, B.hp)}%;--c:var(--run)"></i></span></span><span class="chev">›</span></button>` : ''}`;
}
function wocheSheet(teil) {
  const t = C.today(), w = C.weekOf(t), W = wocheStand(w), B = kreisDa() && feind(w), us = [mine(), ...okFriends()], rest = 6 - C.diffDays(w, t);
  const plan = Array.from({ length: 7 }, (_, i) => C.addDays(t, i + 1)).flatMap(d => evs(d).map(e => `<div class="li"><span class="ci">${e.fest ? e.i : '❓'}</span><span class="g"><b>${e.fest ? esc(e.t) : 'Überraschungstag'}</b><span class="mute">${C.dateDE(d, true)}</span></span>${e.fest ? `<span class="fak">×${e.f}</span>` : ''}</div>`));
  if (teil === 'g' && B) return open('Wochengegner', `<div class="card mid geg ${B.ok ? 'tot' : ''}"><span class="e">${B.i}</span><b class="num" style="font-size:20px">${B.t}</b><span class="bar"><i style="width:${100 - pct(B.v, B.hp)}%;--c:var(--run)"></i></span><p>${B.ok ? 'Besiegt! Stark gemacht.' : `Noch ${fmt(B.hp - B.v)} von ${B.hp} Lebenspunkten`}</p>${B.P.map(p => `<div class="row" style="justify-content:space-between"><span>${us[p.j] === mine() ? 'Du' : esc(prof(us[p.j]).name)}</span><b>${fmt(p.km)} km</b></div>`).join('')}<p class="mute">Jeder Kilometer von dir und deinen Freunden trifft, Rad zu 30 %. Wer mithilft, bekommt ${M.LOHN.G} Taler.</p></div><button class="btn wide" data-act="close" style="margin-top:14px">Schließen</button>`);
  open('Wochenmissionen', `<p class="mute">${rest ? `Noch ${rest} ${rest === 1 ? 'Tag' : 'Tage'}, dann` : 'Heute ist der letzte Tag, dann'} gibt es neue Aufgaben. Vier aktive Tage reichen für alles, Pausen gehören dazu.</p><div class="card list">${W.l.map(m => mRow(m, W, 'W', w)).join('')}${kRow(W, 'W', w, 'Wochenkiste', W.fertig, 3)}</div>
  ${plan.length ? `<h3>Kommt bald</h3><div class="card list">${plan.join('')}</div>` : ''}<button class="btn wide" data-act="close">Schließen</button>`);
}
/* Lauf-Mission: ziehen, bis zu dreimal neu, einmal zurück, dann annehmen */
let Lw = { s: 'run', w: 'normal' };
const lKarte = (code, s = Lw.s) => { const q = M.lauf(code); return { i: q.i, t: q.t, r: q.r, sub: M.LSPORT[s] }; };
const lWahl = (k, o) => `<div class="chips" style="margin-top:6px">${o.map(([v, t]) => `<button type="button" class="chip" data-mi="lw" data-v="${k}|${v}" aria-pressed="${Lw[k] === v}">${t}</button>`).join('')}</div>`;
const lMax = () => (M.hat(evs(C.today()), 'tausch') ? 6 : 3), tonKnopf = () => `<button type="button" class="more" data-ton="1">${laut() ? '🔊 Ton an' : '🔇 Ton aus'}</button>`;
function lText(q, knopf) { const f = tagStand(C.today()).f; return `<div class="mid won" style="--k:${T.SELTEN[q.r].c}"><span class="sel">${T.SELTEN[q.r].t}</span><h3 style="font-size:24px">${q.t}</h3><p>${q.x}</p>${q.h ? `<p class="mute">${q.h}</p>` : ''}<p class="coin">🪙 ${q.p * f} Taler${f > 1 ? ` (${q.p} × ${f}, weil heute ×${f} gilt)` : ''}</p></div>${knopf}`; }
function lKnopf(L) { const rest = lMax() - (L.h.length - 1); return `<div class="stack"><button class="btn wide" data-mi="ltake">Annehmen</button>${rest > 0 ? `<button class="btn sec wide" data-mi="lzieh">🎲 Neu ziehen (noch ${rest}-mal)</button>` : ''}${L.i > 0 && !L.z ? `<button class="btn sec wide" data-mi="lback">↩ Zurück zu „${M.lauf(L.h[L.i - 1]).t}“</button>` : ''}${rest > 0 || (L.i > 0 && !L.z) ? '' : '<p class="mute mid">Alle Züge sind verbraucht. Diese Mission bleibt.</p>'}</div>`; }
function laufSheet() {
  const L = mi().L, t = C.today(), an = laufAktiv(), q = L && M.lauf(L.h[L.i]);
  if (an) { const da = M.laufPasst(L, ever()); return open('Deine Mission', `<div class="mid"><span class="e" style="font-size:60px">${q.i}</span></div>${lText(q, `<p class="mute mid">${q.ehre ? 'Zählt bei jeder Aktivität' : `Zählt bei ${M.LSPORT[L.s]}, auch mit mehreren Versuchen,`} bis ${L.d === t ? 'morgen' : 'heute'} Abend.</p>${beweise(L, q)}<div class="stack">${q.fotos.length && beweisZahl(L, q) < q.fotos.length ? '<button class="btn wide" data-act="close">Schließen</button>' : q.fotos.length && da.length ? '<button class="btn wide" data-mi="lja">Mission abschließen</button>' : q.ehre && da.length ? '<p class="mid"><b>Hat es geklappt?</b></p><button class="btn wide" data-mi="lja">Ja, geschafft!</button><button class="btn sec wide" data-act="close">Noch nicht</button>' : `<p class="mid">${q.ehre ? 'Trag zuerst deinen Spaziergang oder dein Training ein. Danach kannst du die Mission hier bestätigen.' : 'Sobald du dein Training einträgst, prüft die App von selbst, ob es geklappt hat.'}</p><button class="btn wide" data-act="add">Aktivität eintragen</button><button class="btn sec wide" data-act="close">Später</button>`}${L.d < t ? '<button class="btn sec wide" data-mi="lneu">Lieber eine neue ziehen</button>' : ''}</div>`)}`); }
  if (L && L.d === t && !L.ok) { Lw = { s: L.s, w: L.w }; return open('Mission ziehen', `<div id="box"><div class="mid"><div class="kk eins" style="--k:${T.SELTEN[q.r].c}"><span class="e">${q.i}</span><b>${q.t}</b><small>${M.LSPORT[L.s]}</small></div></div></div><div id="dres">${lText(q, lKnopf(L))}</div>`); }
  if (L && L.d === t) return open('Trainingsmission', '<p>Für heute hast du deine Mission schon gehabt. Morgen gibt es die nächste.</p><button class="btn wide" data-act="close">Alles klar</button>');
  open('Mission ziehen', `<div id="box">${zu()}</div><div id="dres" class="stack"><p>Eine Zufallsaufgabe für dein nächstes Training. Du kannst dreimal neu ziehen und einmal zurück.</p>${field('Was hast du vor?', lWahl('s', Object.entries(M.LSPORT)))}${field('Wie weit?', lWahl('w', Object.entries(M.WEITE).map(([k, x]) => [k, x[0]])))}<button class="btn wide" data-mi="lzieh">Mission ziehen</button>${tonKnopf()}</div>`);
}
const jetzt = () => { const d = new Date(); return `${C.pad(d.getHours())}:${C.pad(d.getMinutes())}`; }, meld = e => toast(say(e));
/* öffnet das Band mit einem Ergebnis und Füllkarten */
/* Fenster behält beim Öffnen ungefähr seine Höhe */
function spannung(t = 'Mal sehen …') { const d = $('#dres'), h = Math.min(280, d.offsetHeight); d.innerHTML = `<div style="min-height:${h}px"><p class="mid mute" style="padding:12px 0">${t}</p></div>`; }
function band(f, fuell, danach, D, art = '', stufen) { spannung(); $('#sheet').scrollTop = 0; auspacken($('#box'), art, f, fuell, () => { if ($('#dres')) danach(); }, { D, stufen }); }
const tKarte = (art, x) => (x.st ? stKarte(L.item(x.st)) : x.klee ? { i: '🍀', t: 'Glücksklee', r: x.r, sub: 'Morgen doppelt' } : { i: ['🪙', '👛', '💰', '💎', '👑'][x.r], t: `${x.p} Taler`, r: x.r, sub: art === 'W' ? 'Wochenkiste' : 'Tageskiste' });
const WAS = { skin: 'Fell', fx: 'Effekt', titel: 'Titel', banner: 'Banner', rahmen: 'Zierrahmen', spur: 'Spur', begl: 'Begleiter' };
/* Karte für ein Stück: mit Bild, wo es eines gibt */
function stKarte(x) {
  const tier = extras(mine()).an.begl || 'b_hund', bild = x.k === 'skin' ? `<span class="${x.id}">${petImg(tier, true)}</span>` : x.k === 'banner' ? `<img class="kbn" src="${x.klein}" alt="">` : x.k === 'rahmen' ? pic3('rahmen/' + x.id, 'krz', true, true) : x.k === 'spur' ? `<span class="spv ${x.id}"></span>` : x.k === 'begl' ? petImg(x.id, true) : '';
  return { i: x.i || '🏷️', bild, t: x.t, r: K.rang(x), sub: WAS[x.k] };
}
const stBild = (x, id = extras(mine()).an.begl || 'b_hund') => (x.k === 'titel' ? `<span class="ttl">${x.t}</span>` : x.k === 'banner' ? `<span class="bf gr2">${bnBild(x, true)}</span>` : ['rahmen', 'spur', 'begl'].includes(x.k) ? shopView(x, true) : skin(id, x.k === 'skin' ? [x.id, ''] : ['', x.id]));
const FREUDE = { skin: 'Ein neues Fell für deine Begleiter.', fx: 'Ein neuer Effekt für deine Begleiter.', titel: 'Ein neuer Titel für dein Profil.', banner: 'Ein neuer Banner für dein Profil.', rahmen: 'Ein Zierrahmen, der sich um deinen Levelrahmen legt.', spur: 'Eine neue Spur für deinen Weg.', begl: 'Ein neuer Begleiter möchte mit dir laufen!' };
const wonBox = (r, t, html) => `<div class="mid won r${r}" style="--k:${T.SELTEN[r].c}"><span class="sel">${T.SELTEN[r].t}</span><h3 style="font-size:24px">${t}</h3>${html}</div>`;
const stWon = (x, mehr = '') => `${wonBox(K.rang(x), x.t, `${x.k === 'titel' ? '' : `<div class="stb s-${x.k}">${stBild(x)}</div>`}<p>${FREUDE[x.k]}</p>`)}<div class="stack">${x.k === 'banner' ? `<button class="btn wide" data-mi="bwahl" data-v="${x.id}">Gleich anlegen</button>` : ['rahmen', 'spur', 'begl'].includes(x.k) ? `<button class="btn wide" data-wear="${x.id}" data-k="${x.k}">${x.k === 'begl' ? 'Komm mit!' : 'Gleich anlegen'}</button>` : `<button class="btn wide" data-mi="trag" data-v="${x.id}">Gleich anlegen</button>`}${mehr}<button class="btn sec wide" data-act="close">Später</button></div>`;
const odds = (f, z) => `<details class="fold inf"><summary><span class="g">Grundchancen</span></summary><div class="fb"><table><tbody>${T.SELTEN.map((x, r) => `<tr><td><i class="dot" style="background:${x.c}"></i> ${x.t}</td><td>${fmt(f(r))} %</td></tr>`).join('')}</tbody></table><p class="mute">${z}</p></div></details>`;
/* ---------- Garten ---------- */
/* eigenen Stand sofort weiterrechnen, damit schnelles Tippen nichts doppelt zählt; gespeichert wird im Hintergrund */
const tief = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = v && typeof v === 'object' && !Array.isArray(v) ? tief(o[k] && typeof o[k] === 'object' ? o[k] : {}, v) : v; return o; };
function gartenSichern(H, mehr) { const P = { H, ...mehr }; S.X = tief(S.X || {}, { an: { tn: { _m: P } } }); render(); return saveM(P).catch(meld); }
/* Tagesform: verschiebt Gewichte beim Ziehen */
function form() { const b = extras(mine()).bday, t = C.today(), n = +b.replace('-', ''), g = (mi().J[t.slice(0, 4)] || {}).gb; if (!isBday(b, t) || (g && g !== n)) return w => w; if (!g) { const P = { J: { [t.slice(0, 4)]: { gb: n } } }; S.X = tief(S.X || {}, { an: { tn: { _m: P } } }); saveM(P).catch(() => {}); } return w => w.map((x, i) => x * [.35, .8, 1.6, 4, 6][Math.round(i / (w.length - 1) * 4)]); }
const gH = () => mi().H, gKm = () => G.kmVon(am(C.today())), gBild = (id, cls = '') => `<img class="gb ${cls}" src="garten/${id}.webp" alt="" loading="lazy">`, spanne = ms => (ms > 1728e5 ? `${Math.ceil(ms / 864e5)} Tage` : ms > 36e5 ? `${Math.ceil(ms / 36e5)} Std.` : `${Math.max(1, Math.ceil(ms / 6e4))} Min.`);
function gartenKarte() {
  if (S.year !== thisYear() || !S.XL) return ''; const L = G.lage(gH(), C.today(), gKm(), Date.now()), n = [L.reif && (L.reif === 1 ? '1 Beet ist reif' : `${L.reif} Beete sind reif`), L.post && 'Post ist da', L.honig && 'Honig wartet', L.durst && 'Pflanzen haben Durst', L.leer && 'Platz zum Säen'].filter(Boolean);
  return `${kopf('Dein Garten', '', 'Ohne Aufgaben und Zeitdruck. Hier wachsen deine Taler.')}<button class="card row lm gkarte" data-tab="garten"><span class="gkb">${gBild(L.reif ? 'moehre1' : L.post ? 'post0' : 'kanne')}</span><span class="g"><b>Zum Garten</b><span class="mute">${n.slice(0, 2).join(', ') || (L.naechste < Infinity ? `Nächste Ernte in ${spanne(L.naechste)}` : 'Schau mal vorbei')}</span></span>${L.reif || L.post ? '<i class="punkt"></i>' : ''}<span class="chev">›</span></button>`;
}
const beetKarte = (H, b, i, W) => {
  if (!b) return `<button class="beet" data-mi="gsaat" data-v="${i}">${gBild('leer')}<span class="bt">Säen</span></button>`;
  const s = G.stand(H, b, Date.now()), t = G.PFLANZEN[b.p]; return `<button class="beet ${s.reif ? 'reif' : ''}" data-mi="gbeet" data-v="${i}" aria-label="${t[0]}">${gBild(s.bild ? b.p + (s.bild - 1) : 'keim')}<span class="bt">${s.reif ? 'Ernten!' : s.durst && W.da ? `💧 Gießen (${b.w}/${t[3]})` : s.durst ? `💧 ${b.w}/${t[3]}${s.rest ? `, ${spanne(s.rest)}` : ''}` : `⏳ ${spanne(s.rest)}`}</span>${s.reif ? '' : `<span class="bar"><i style="width:${Math.min(s.zeit, s.nass) * 100}%;--c:#7ed957"></i></span>`}</button>`;
};
function gartenSeite() {
  const H = gH(), t = C.today(), W = G.wasser(H, t, gKm()), ho = G.honig(H, Date.now()), po = G.paeckchen(H, t), reif = H.f.filter(b => b && G.stand(H, b, Date.now()).reif).length, durst = H.f.some(b => b && G.stand(H, b, Date.now()).durst), nb = G.beetPreis(H.n);
  return `<div class="gar"><div class="gkopf" style="background-image:url(${SC.picture(scene())})"><button class="x" data-tab="start" aria-label="Zurück">‹</button><h1>Dein Garten</h1></div>
  <div class="grasen"><div class="ghof">${Object.keys(G.BAUTEN).map(k => `<button class="gbau ${H.g[k] ? '' : 'fehlt'}" data-mi="gbau" data-v="${k}">${gBild(k + Math.max(0, H.g[k] - 1))}<b>${G.BAUTEN[k][0]}</b><small>${k === 'bienen' && ho ? `🍯 ${ho} Taler` : H.g[k] ? `Stufe ${H.g[k]}` : 'Bauen'}</small></button>`).join('')}<button class="gbau ${po.da ? 'winkt' : 'ruht'}" data-mi="gpost">${gBild('post0')}<b>Post</b><small>${po.da ? 'Für dich!' : 'Morgen wieder'}</small></button></div>
  <div class="gwas">${gBild('kanne')}<span class="g"><b>${W.da} von ${W.voll} Wasser</b><span class="tropf">${Array.from({ length: W.voll }, (_, i) => `<i class="${i < W.da ? 'an' : ''}"></i>`).join('')}</span></span>${reif > 1 ? '<button class="btn small" data-mi="galle">Alles ernten</button>' : durst && W.da ? '<button class="btn small" data-mi="ggiess">Alle gießen</button>' : ''}</div>
  <div class="beete">${H.f.map((b, i) => beetKarte(H, b, i, W)).join('')}${nb ? `<button class="beet neu" data-mi="gneu">${gBild('brach')}<span class="bt">Neues Beet: ${nb} 🪙</span></button>` : ''}</div></div>
  <div class="card" style="margin-top:14px"><p><b>So wächst dein Garten</b></p><p class="mute">Jede Pflanze braucht Zeit und Wasser. Jeden Tag bekommst du ${G.GRUND + H.g.brunnen} Wasser und für jeden Kilometer eins dazu, höchstens ${G.KMWASSER}. Mit dem Rad zählen vier Kilometer. Nichts verwelkt, du kannst also ruhig Pause machen.</p>${H.e ? `<p class="mute">Bisher hat dir der Garten ${C.fmt(H.e)} Taler gebracht. Gesät und gebaut hast du für ${C.fmt(H.a)}.</p>` : ''}</div></div>`;
}
function saatSheet(i) {
  const H = gH(), left = bal().left; open('Was möchtest du säen?', `<p class="mute">Du hast ${C.fmt(left)} Taler.</p><div class="saat">${Object.entries(G.PFLANZEN).map(([p, [t, preis, , w, , x]]) => { const zu = !G.offen(H, p), e = p === 'klee' ? '6 bis 220' : G.ertrag(H, p); return `<button data-mi="gsaen" data-v="${i}|${p}" ${zu || left < preis ? 'disabled' : ''}>${gBild(p + '1')}<span class="g"><b>${t}</b><small>${zu ? `Ab ${G.braucht(p)} Beeten` : x}</small><small>⏳ ${spanne(G.dauer(H, p))} · 💧 ${w} · bringt ${e} 🪙</small></span><span class="kp">🪙 ${preis}</span></button>`; }).join('')}</div>`);
}
function gartenErnte(liste) {
  const H = gH(), f = {}, jetzt = Date.now(), d = form(); let sum = 0, klee = null; for (const i of liste) { const b = H.f[i]; if (!b || !G.stand(H, b, jetzt).reif) continue; f[i] = ''; if (b.p === 'klee') { const k = G.kleeErnte(H, rnd, d); sum += k.p; if (!klee || k.p > klee.p) klee = k; } else sum += G.ertrag(H, b.p); }
  const n = Object.keys(f).length; if (!n) return; zaehl('gt', n); gartenSichern({ f, e: H.e + sum }); confetti(klee && klee.r > 1 ? ['🍀', '🪙'] : ['🪙']); if (klee && klee.r > 1) open('Glücksklee!', `${wonBox(klee.r, `${klee.p} Taler`, `<div class="gross">${gBild('klee1')}</div><p>Da steckte richtig Glück drin.${n > 1 ? ` Insgesamt hast du ${sum} Taler geerntet.` : ''}</p>`)}<button class="btn wide" data-act="close">Weiter</button>`); else toast(`Geerntet: +${sum} Taler`);
}
function gartenGiessen(liste) {
  const H = gH(), t = C.today(), W = G.wasser(H, t, gKm()), f = {}, w = H.f.map(b => (b ? b.w : 0)); let da = W.da, n = 0; for (let los = true; los && da;) { los = false; for (const i of liste) { const b = H.f[i]; if (!da || !b || w[i] >= G.PFLANZEN[b.p][3]) continue; w[i]++; da--; n++; los = liste.length > 1; f[i] = `${b.p}|${b.ts}|${w[i]}`; } }
  if (!n) return toast('Kein Wasser mehr. Beim nächsten Lauf gibt es neues, oder morgen.'); gartenSichern({ f, w: `${t}|${(H.w.d === t ? H.w.n : 0) + n}` });
}
function gebaeudeSheet(k) {
  const H = gH(), n = H.g[k], [t, preise, x] = G.BAUTEN[k], p = preise[n], left = bal().left, ho = k === 'bienen' ? G.honig(H, Date.now()) : 0;
  open(t, `<div class="gstufen">${[0, 1, 2].map(i => `<span class="${i < n ? 'da' : i === n ? 'als' : ''}">${gBild(k + i)}<small>${x(i + 1)}</small></span>`).join('')}</div><div class="stack">${ho ? `<button class="btn wide" data-mi="ghonig">🍯 ${ho} Taler Honig abholen</button>` : k === 'bienen' && n ? '<p class="mute mid">Der Honig sammelt sich bis zu drei Tage lang.</p>' : ''}${p ? `<button class="btn ${ho ? 'sec' : ''} wide" data-mi="gkauf" data-v="${k}" ${left < p ? 'disabled' : ''}>${left < p ? `Dir fehlen noch ${C.fmt(p - left)} Taler` : `${n ? 'Ausbauen' : 'Bauen'} für ${p} Taler`}</button>` : '<p class="mid"><b>Fertig ausgebaut!</b></p>'}</div>`);
}
async function postSheet() {
  const H = gH(), t = C.today(), q = G.paeckchen(H, t); if (!q.da) return toast(q.bis === 7 ? 'Morgen kommt neue Post.' : `Morgen kommt neue Post. Noch ${q.bis === 1 ? 'einmal' : `${q.bis}-mal`} bis zum großen Paket.`);
  const x = G.oeffne(H, t, rnd, form()); gartenSichern({ p: `${t}|${H.p.n + 1}`, e: H.e + x.p }); open(q.gross ? 'Das große Paket!' : 'Post für dich', `<div class="gross winkt">${gBild('post0')}</div><div id="dres" class="mid"><p class="mute">Was ist wohl drin?</p></div>`);
  await new Promise(r => setTimeout(r, calm() ? 50 : 900)); if (!$('#dres') || !$('#sheet .gross')) return; $('#sheet .gross').className = 'gross auf'; $('#sheet .gross').innerHTML = gBild('post1'); confetti(['✉️', '🪙']);
  const nach = G.paeckchen(gH(), t).bis; $('#dres').innerHTML = `${wonBox(x.r, `${x.p} Taler`, `<p>${q.gross ? 'Dreifach, weil es dein siebtes Päckchen ist!' : `Noch ${nach === 1 ? 'ein Päckchen' : `${nach} Päckchen`} bis zum großen Paket. Auslassen macht nichts, es zählt nur, wie oft du da warst.`}</p>`)}<button class="btn wide" style="margin-top:14px" data-act="close">Danke!</button>`;
}
setInterval(() => { if (S.tab === 'garten' && !document.hidden) later(); }, 3e4);

/* ---------- Losgehen, stoppen, planen ---------- */
/* sofort anzeigen, im Hintergrund speichern (klappt auch bei kurzem Funkloch) */
function sofort(P) { S.X = tief(S.X || {}, { an: { tn: { _m: P } } }); render(); return saveM(P).catch(meld); }
const uhrAn = () => { const L = mi().R; if (L) document.querySelectorAll('[data-uhr]').forEach(x => (x.textContent = C.dur(U.dauer(L, Date.now())))); };
setInterval(() => { if (S.X && !document.hidden) uhrAn(); }, 1000); document.addEventListener('visibilitychange', () => { if (S.X) uhrAn(); });
const plaene = () => mi().PL.filter(x => x.d >= C.today()), pText = x => [x.d === C.today() ? 'Heute' : x.d === C.addDays(C.today(), 1) ? 'Morgen' : C.dateDE(x.d, true), x.t && `${x.t} Uhr`, x.k && `${fmt(x.k)} km`, x.n && esc(x.n)].filter(Boolean).join(' · ');
const pRow = x => `<div class="li"><span class="ci">${SPORTS[x.a].i}</span><button class="g plb" data-mi="plan" data-v="${x.id}"><b>${SPORTS[x.a].t} geplant</b><span class="mute">${pText(x)}</span></button>${x.d === C.today() && !mi().R ? `<button class="btn small" data-mi="rplan" data-v="${x.id}">Los</button>` : ''}</div>`;
function losKarte() {
  if (S.year !== thisYear() || !S.XL) return ''; const L = mi().R, l = plaene().slice(0, 3); setTimeout(uhrAn);
  const h = L ? `<button class="card row lm lauft" data-mi="rauf"><span class="e">${SPORTS[L.a].i}</span><span class="g"><b>${L.e ? 'Fertig! Noch kurz eintragen' : L.ps ? 'Pause' : 'Du bist unterwegs'}</b><span class="mute">Gestartet um ${U.uhr(L.ts)} Uhr</span></span><b class="uhr" data-uhr></b></button>` : '<button class="btn wide los" data-mi="rwahl">▶︎ Jetzt loslegen</button>';
  return h + (l.length ? `<div class="card list" style="margin-top:10px">${l.map(pRow).join('')}</div>` : '');
}
function losSheet() {
  if (mi().R) return unterwegs(); open('Was hast du vor?', `<h3 style="margin-top:4px">Jetzt loslegen</h3><div class="three losw">${MOVE.map(a => `<button class="card" data-mi="rstart" data-v="${a}"><span class="e">${SPORTS[a].i}</span><b>${SPORTS[a].t}</b></button>`).join('')}</div><p class="mute">Datum und Startzeit trägt die App ein, die Zeit läuft sofort mit.</p><div class="list">${opt('data-mi="rnach"', '✍️', 'Nachtragen', 'Du bist schon fertig oder machst Rasttag')}${opt('data-mi="plan" data-v=""', '🗓️', 'Planen', 'Trag ein, wann du loswillst')}</div>`);
}
/* höchstens drei gezogene Missionen am Tag, eine je Aktivität */
const nochEine = L => !L || L.d !== C.today() || (!!L.ende && L.n < 3);
function rZieh() {
  const L = mi().L, akt = mi().R, t = C.today(); if (!akt || laufAktiv()) return; const da = L && L.d === t && !L.ok && !L.ende; if (da ? L.h.length > lMax() : !nochEine(L)) return;
  const b = M.basisLauf(ever(), akt.a, 'normal', t); if (akt.k) b.k = akt.k; const alt = da ? L.h : [], neu = () => M.ziehLauf(b, akt.a, rnd, M.hat(evs(t), 'legende'), form()); let code = neu(); for (let i = 0; i < 20 && alt.some(h => h.split('.')[0] === code.split('.')[0]); i++) code = neu();
  const h = [...alt, code]; zaehl('zi'); sofort({ L: { d: t, s: akt.a, w: 'normal', h, i: h.length - 1, z: 1, ok: 0, ende: 0, n: da ? L.n : L && L.d === t ? L.n + 1 : 1, u: U.uhr(akt.ts), ts: akt.ts } });
}
const nieRad = L => mi().R.a === 'bike' && ['gleich', 'schn', 'pali'].includes(M.lauf(L.h[L.i]).id);
function rStart(a, k = 0) {
  if (mi().R) return unterwegs(); sofort({ R: { a, ts: Date.now(), p: 0, ps: 0, e: 0, k } });
  if (!laufAktiv() && !wartet()) rZieh();                                     // eine gezogene oder angenommene Mission bleibt immer erhalten
  unterwegs();
}
function rMission() {
  const L = mi().L, akt = mi().R; if (!L) return ''; const q = M.lauf(L.h[L.i]);
  if (laufAktiv()) return `<button class="card row lm" data-mi="lauf" style="--k:${T.SELTEN[q.r].c}"><span class="e">${q.i}</span><span class="g"><small class="mute">Deine Mission</small><b>${q.t}</b><span class="mute">${q.x}${q.ehre || L.s === akt.a ? '' : ` Gilt nur für ${M.LSPORT[L.s]}.`}</span></span><span class="chev">›</span></button>${!q.ehre && M.laufPasst(L, ever()).length ? '<button class="more" data-mi="rtausch">Hat bisher nicht geklappt. Lieber eine neue ziehen?</button>' : ''}`;
  if (L.d !== C.today() || L.ok || L.ende) return ''; const rest = lMax() - (L.h.length - 1);
  return `<div class="card rmi"><p class="mid mute">Dein Vorschlag für unterwegs</p><div class="mid"><span class="e" style="font-size:44px">${q.i}</span></div>${lText(q, '')}<div class="stack"><button class="btn wide" data-mi="rann">Annehmen</button><div class="two">${rest > 0 ? `<button class="btn sec" data-mi="rneu">🎲 Neu (${rest})</button>` : ''}<button class="btn sec" data-mi="rohne">Ohne</button></div></div></div>`;
}
function unterwegs() {
  const L = mi().R; if (!L) return losSheet(); if (L.e) return rEintrag();
  open(`${SPORTS[L.a].i} ${SPORTS[L.a].t}`, `<div class="mid"><b class="uhr gr" data-uhr></b><p class="mute">${L.ps ? `Pause seit ${U.uhr(L.ps)} Uhr` : `Gestartet um ${U.uhr(L.ts)} Uhr`}${L.k ? `, geplant ${fmt(L.k)} km` : ''}</p></div>${Date.now() - L.ts > 216e5 ? '<p class="card">Schon sehr lange unterwegs. Falls du das Stoppen vergessen hast: Tippe auf Fertig und trag ein, wann du wirklich fertig warst.</p>' : ''}<div class="two" style="margin:12px 0"><button class="btn sec" data-mi="rpause">${L.ps ? '▶︎ Weiter' : 'Pause'}</button><button class="btn" data-mi="rstop">Fertig</button></div>${rMission()}${okFriends().length ? '<button class="more" data-mi="auneu" data-v="">🧭 Mit jemandem unterwegs? Gemeinsame Aufgabe ziehen</button>' : ''}<p class="mute">Du kannst die App schließen, die Zeit läuft weiter. Die Strecke trägst du am Ende ein.</p><button class="more" data-mi="rweg">Abbrechen, nichts eintragen</button>`); uhrAn();
}
function rEintrag() {
  const L = mi().R; if (!L) return; entrySheet(null, null, null, { d: U.tag(L.ts), a: L.a, t: U.uhr(L.ts), s: U.dauer(L, L.e), bis: U.uhr(L.e), pause: L.p, lauf: 1, plan: L.k });
}
let Pl = null;
function planSheet(id, d) {
  const x = plaene().find(y => y.id === id); Pl = x ? { ...x } : { id: '', a: 'run' };
  open(x ? 'Plan ändern' : 'Aktivität planen', `<form class="stack" data-form="plan" novalidate><div class="seg fill" role="group" aria-label="Sportart">${MOVE.map(a => `<button type="button" data-mi="plart" data-v="${a}" aria-pressed="${a === Pl.a}">${SPORTS[a].t}</button>`).join('')}</div><div class="two"><label>Datum<input type="date" name="d" value="${x ? x.d : d || C.today()}" min="${C.today()}" max="${C.addDays(C.today(), U.VORAUS)}" required></label><label>Uhrzeit (optional)<input type="time" name="t" value="${x ? x.t : ''}"></label></div><label>Strecke in km (optional)<input name="k" inputmode="decimal" autocomplete="off" placeholder="z. B. 5" value="${x && x.k ? String(x.k).replace('.', ',') : ''}"></label><label>Notiz (optional)<input name="n" maxlength="60" placeholder="z. B. mit Anna am Strand" value="${x ? esc(x.n) : ''}"></label><p class="err" role="alert"></p><button class="btn wide">Speichern</button>${x ? '<button type="button" class="btn warn wide" data-mi="plweg">Plan löschen</button>' : ''}<p class="mute">Der Plan steht auf der Startseite und im Kalender. Eine Erinnerung aufs Handy kann die App nicht schicken.</p></form>`);
}
function planSpeichern(f) {
  const err = $('.err', f), d = f.d.value; if (!C.validDate(d) || d < C.today() || d > C.addDays(C.today(), U.VORAUS)) return (err.textContent = 'Bitte wähle heute oder einen Tag im nächsten Jahr.');
  const id = Pl.id || U.freierPlatz(mi().PL, C.today()); if (!id) return (err.textContent = 'Mehr als 20 Pläne gehen nicht. Lösch zuerst einen alten.');
  sofort({ PL: { [id]: { d, t: f.t.value.slice(0, 5), a: Pl.a, k: Math.min(1000, Math.round(num(f.k.value) * 100) / 100), n: f.n.value.trim().slice(0, 60) } } }); close(); toast('Geplant. Viel Vorfreude!');
}
/* nach dem Speichern eines Eintrags: Uhr zurücksetzen und den passenden Plan abhaken */
function erledigt(e) { const P = {}, x = mi().PL.find(y => y.d === e.d && y.a === e.a); if (e.lauf) P.R = ''; if (x && !e.old) P.PL = { [x.id]: '' }; if (Object.keys(P).length) sofort(P); }

/* ---------- Feedback ---------- */
let Fb = { l: null, z: 0, aus: false, neu: null };                           // l: Beiträge, aus: Regeln noch nicht eingerichtet
const fbAdmin = () => S.role === 'admin', fbIst = () => S.tab === 'feedback';
function fbLade(pause = 3e5) {
  if (!S.ready || Date.now() - Fb.z < pause) return; Fb.z = Date.now(); const wer = mine();
  DB.feedback(fbAdmin()).then(l => { if (!S.user || mine() !== wer) return; Fb.l = FB.sortiert(l.map(FB.sauber).filter(Boolean)); Fb.aus = false; later(); }, e => { if (e.code === 'permission-denied') Fb.aus = true; console.warn(e.code); later(); });
}
/* Was hat sich seit dem letzten Besuch getan? Für den Admin neue Beiträge, sonst Antworten auf eigene */
const fbKey = () => 'feedback' + mine(), fbAlt = () => { try { return JSON.parse(localStorage.getItem(fbKey()) || '{}') || {}; } catch (_) { return {}; } }, fbMarke = x => `${x.s}|${x.r.length}`;
const fbNeu = () => { const a = fbAlt(); return (Fb.l || []).filter(x => (fbAdmin() && x.s === 'neu' && x.u !== mine() && !a[x.id]) || (x.u === mine() && (x.s !== 'neu' || x.r) && a[x.id] !== fbMarke(x))); };
const fbMerk = x => { try { localStorage.setItem(fbKey(), JSON.stringify({ ...Object.fromEntries(Object.entries(fbAlt()).filter(([id]) => (Fb.l || []).some(y => y.id === id))), [x.id]: fbMarke(x) })); } catch (_) { /* nur Komfort */ } };
function fbKarte() { setTimeout(fbLade); const n = fbNeu().length; return `<h2>Mitgestalten</h2><button class="card row lm" data-tab="feedback" style="width:100%;margin-top:0"><span class="e" style="font-size:30px">💬</span><span class="g"><b>Feedback und Wünsche</b><span class="mute">${Fb.aus ? 'Wird gerade eingerichtet' : n ? fbAdmin() ? `${n} ${n === 1 ? 'neuer Beitrag' : 'neue Beiträge'}` : 'Es gibt eine Antwort für dich' : 'Melde ein Problem oder wünsch dir etwas'}</span></span>${n ? '<i class="punkt"></i>' : ''}<span class="chev">›</span></button>`; }
const fbStand = x => `<span class="fst ${x.s}">${FB.STAND[x.s]}</span>`, fbStimme = x => (x.p ? '' : `<button class="fbv" data-mi="fbv" data-v="${x.id}" aria-pressed="${x.v.includes(mine())}" aria-label="Dafür stimmen, bisher ${x.v.length}">👍 ${x.v.length}</button>`);
function fbSeite() {
  setTimeout(() => fbLade(6e4)); const neu = new Set(fbNeu().map(x => x.id)), a = S.fbf, l = (Fb.l || []).filter(x => (a === 'mein' ? x.u === mine() : a === 'zu' ? !FB.offen(x) : FB.offen(x)));
  return `<div class="row" style="margin-top:6px"><button class="x" data-tab="profil" aria-label="Zurück">‹</button><h1 class="grow">Feedback</h1></div><p class="mute" style="margin:8px 0 14px">Etwas klappt nicht oder fehlt dir? Schreib es auf. Gute Ideen der anderen kannst du mit 👍 nach oben bringen.</p>
  <button class="btn wide" data-mi="fbform">Feedback geben</button><div style="margin-top:18px">${seg('fbf', [['offen', 'Offen'], ['mein', 'Von mir'], ['zu', 'Erledigt']])}</div>
  ${Fb.aus ? '<div class="card"><p>Dieser Bereich wird gerade eingerichtet. Schau bald wieder vorbei.</p></div>' : !Fb.l ? '<div class="card"><p class="mute">Wird geladen …</p></div>' : l.length ? `<div class="card list">${l.map(x => `<div class="li"><span class="ci">${FB.ARTEN[x.a][0]}</span><button class="g plb" data-mi="fbzeig" data-v="${x.id}"><b>${esc(x.t)}${neu.has(x.id) ? ' <i class="punkt" style="display:inline-block"></i>' : ''}</b><span class="mute">${fbStand(x)}${x.p ? ' 🔒 Privat' : ''}${x.r ? ' Mit Antwort' : ''}</span></button>${fbStimme(x)}</div>`).join('')}</div>` : `<div class="card"><p class="mute">${a === 'mein' ? 'Du hast noch nichts geschrieben.' : a === 'zu' ? 'Noch nichts erledigt.' : 'Gerade ist nichts offen.'}</p></div>`}
  ${fbAdmin() && Fb.l && Fb.l.some(FB.offen) ? '<button class="btn sec wide" style="margin-top:14px" data-mi="fbkopie">Alles Offene als Text kopieren</button><p class="mute" style="margin-top:6px">Nur für dich als Betreiber: So kannst du die Liste gesammelt durchgehen. Namen sind nicht dabei.</p>' : ''}`;
}
function fbForm() {
  if (Fb.aus) return toast('Dieser Bereich wird gerade eingerichtet.'); Fb.neu = { a: 'problem', bild: null };
  open('Feedback geben', `<form class="stack" data-form="feedback" novalidate><div class="chips" role="group" aria-label="Art" style="padding:0">${Object.entries(FB.ARTEN).map(([k, [i, t]]) => `<button type="button" class="chip" data-mi="fbart" data-v="${k}" aria-pressed="${k === 'problem'}">${i} ${t}</button>`).join('')}</div><label>Kurz gesagt<input name="t" maxlength="80" autocomplete="off" placeholder="z. B. Uhr bleibt nach Pause stehen"></label><label>Genauer (optional)<textarea name="x" maxlength="1500" rows="5" placeholder="Was hast du gemacht, was ist passiert, was hättest du erwartet?"></textarea></label>
  <div id="fbb"></div><label class="hak"><input type="checkbox" name="p"><span>Nur der Betreiber soll das sehen</span></label><p class="mute">Sonst können es alle in der App lesen. Dein Name wird dort nicht angezeigt, der Betreiber kann ihn aber zuordnen. Mitgeschickt werden App-Version und Gerät (${esc(fbGeraet())}).</p><p class="err" role="alert"></p><button class="btn wide">Abschicken</button></form>`); fbBildFeld();
}
const fbGeraet = () => `${VERSION}, ${FB.geraet(navigator.userAgent, matchMedia('(display-mode: standalone)').matches || navigator.standalone === true)}`.slice(0, 120);
const fbBildFeld = () => { const x = $('#fbb'); if (x) x.innerHTML = Fb.neu.bild ? `<div class="row"><img src="${Fb.neu.bild}" alt="Dein Bild" style="width:84px;border-radius:12px"><button type="button" class="btn sec small" data-mi="fbbweg">Bild entfernen</button></div>` : '<label class="btn sec wide file">📷 Bild anhängen (optional)<input type="file" accept="image/*" data-fbbild="1"></label>'; };
async function fbSenden(f, b, err) {
  const t = f.elements.t.value.trim(), x = f.elements.x.value.trim(); if (t.length < 3) return (err.textContent = 'Schreib kurz, worum es geht.'); err.textContent = '';
  if (!navigator.onLine) return (err.textContent = 'Du bist gerade offline. Versuch es gleich noch einmal, dein Text bleibt stehen.'); b.disabled = true;
  try { const k = { a: Fb.neu.a, t: t.slice(0, 80), x: x.slice(0, 1500), p: f.elements.p.checked, g: fbGeraet() }; await DB.saveFeedback(k, Fb.neu.bild); close(); S.tab = 'feedback'; S.fbf = 'mein'; fbLade(0); render(); top0(); toast('Danke! Dein Feedback ist angekommen.'); } catch (e) { err.textContent = say(e); b.disabled = false; }
}
function fbZeig(id) {
  const x = (Fb.l || []).find(y => y.id === id); if (!x) return; fbMerk(x); const ich = x.u === mine(), ad = fbAdmin();
  open(esc(x.t), `<div class="stack"><p class="mute">${FB.ARTEN[x.a][0]} ${FB.ARTEN[x.a][1]}, ${wann(x.at)} ${fbStand(x)}${x.p ? ' 🔒 Privat' : ''}</p>${x.x ? `<p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.x)}</p>` : ''}${x.b ? '<div id="fbgross"><p class="mute">Bild wird geladen …</p></div>' : ''}${x.r ? `<div class="card fba"><b>Antwort</b><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.r)}</p></div>` : ''}${ad || ich ? `<p class="mute">${ad && !ich ? `Von ${S.P[x.u] ? esc(prof(x.u).name) : 'jemandem, mit dem du nicht befreundet bist'}. ` : ''}${esc(x.g)}</p>` : ''}
  ${ad ? `<form class="stack" data-form="fbantwort" data-id="${x.id}"><label>Stand<select name="s">${Object.entries(FB.STAND).map(([k, t]) => `<option value="${k}" ${k === x.s ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Antwort (optional)<textarea name="r" maxlength="1000" rows="3">${esc(x.r)}</textarea></label><p class="err" role="alert"></p><button class="btn wide">Speichern</button></form>` : ''}${ich || ad ? `<button class="btn warn wide" data-mi="fbweg" data-v="${x.id}">Löschen</button>` : ''}</div>`);
  if (x.b) DB.fullFeedback(x.id).then(b => { const g = $('#fbgross'); if (g) g.innerHTML = FO.istBild(b) ? `<img src="${b}" alt="Bild zum Beitrag" style="width:100%;border-radius:14px">` : '<p class="mute">Das Bild ist nicht verfügbar.</p>'; }, () => { const g = $('#fbgross'); if (g) g.innerHTML = '<p class="mute">Das Bild ließ sich nicht laden.</p>'; });
}
document.addEventListener('change', async ev => {
  const x = ev.target; if (!x.dataset || !x.dataset.fbbild || !x.files.length) return; const w = x.closest('label'), N = Fb.neu; w.classList.add('laedt');
  try { const b = (await FO.lesen(x.files[0])).b; if (Fb.neu === N) N.bild = b; } catch (_) { toast('Dieses Bild lässt sich nicht verwenden. Bitte nimm ein anderes.'); } fbBildFeld();
});

/* ---------- Kisten im Laden ---------- */
const kInhalt = k => K.inhalt(k, extras(mine()), bal().level.nr), kHeute = () => mi().K[C.today()] || {}, sterne = g => `<span class="kgrad g${g}">${K.GRAD[g]}</span>`;
function kistenSeite() {
  const X = extras(mine()), n = M.SAMMLUNG.length - offen().length;
  return `<p class="mute">Kisten öffnest du mit Talern, die du dir mit Bewegung verdienst. Echtes Geld kostet hier nichts. Doppelte Stücke gibt es nicht.</p>${Object.entries(K.ARTEN).map(([art, [t, x]]) => { const l = K.KISTEN.filter(k => k.art === art), ges = K.gesamt(l[0]), fehlt = art === 'taler' ? 0 : ges - M.SAMMLUNG.concat(L.LADEN, B.BANNER).filter(q => X.kauf[q.id] && q.p && (art === 'mix' ? q.k !== 'extra' : art === 'fell' ? q.k === 'skin' || q.k === 'fx' : q.k === art)).length; return `<h2>${t}</h2><p class="mute">${x}${art === 'taler' ? '' : ` Du hast ${ges - fehlt} von ${ges}.`}</p><div class="kreg">${l.map(k => `<button class="kka g${k.g}" data-mi="kbox" data-v="${k.id}">${kBild(k.id)}<b>${k.t}</b><small>${K.GRAD[k.g]}</small><span class="kp">${K.leer(k, kInhalt(k)) ? 'Alles gesammelt' : `🪙 ${k.p}`}</span></button>`).join('')}</div>`; }).join('')}<button class="btn sec wide" style="margin-top:18px" data-mi="album">Deine Sammlung ansehen (${n} von ${M.SAMMLUNG.length})</button>`;
}
function kistenSheet(id) {
  const k = K.KBY[id]; if (!k) return; const P = kInhalt(k), leer = K.leer(k, P), left = bal().left, zuviel = k.art === 'taler' && (kHeute().n || 0) >= K.TAGESLIMIT, fehlt = k.p - left;
  open(k.t, `<div id="box">${buehne(id)}</div><div id="dres" class="stack"><p class="mid">${sterne(k.g)}</p><p>${k.x}${k.g === 2 ? ' In der königlichen Stufe ist mindestens etwas Seltenes drin.' : ''}</p>${leer ? '<p class="mid"><b>Du hast schon alles, was hier drin ist!</b></p>' : zuviel ? `<button class="btn wide" disabled>Morgen wieder</button><p class="mute mid">Talerkisten gibt es ${K.TAGESLIMIT}-mal am Tag.</p>` : `<button class="btn wide" data-mi="kopen" data-v="${id}" ${fehlt > 0 ? 'disabled' : ''}>${fehlt > 0 ? `Dir fehlen noch ${C.fmt(fehlt)} Taler` : `Öffnen für ${k.p} Taler`}</button><p class="mute mid">Du hast ${C.fmt(left)} Taler.${k.art === 'taler' ? ` Heute noch ${K.TAGESLIMIT - (kHeute().n || 0)}-mal.` : ''}</p>`}${leer ? '' : `<details class="fold inf"><summary><span class="g">Grundchancen</span></summary><div class="fb"><table><tbody>${T.SELTEN.map((x, r) => `<tr><td><i class="dot" style="background:${x.c}"></i> ${x.t}</td><td>${fmt(K.chance(k, P, r))} %</td>${k.art === 'taler' || k.art === 'mix' ? `<td>${K.betrag(k, r) ? `${K.betrag(k, r)} 🪙` : ''}</td>` : `<td>${P.filter(q => q.r === r).length} übrig</td>`}</tr>`).join('')}</tbody></table><p class="mute">${k.art === 'taler' ? 'Auf Dauer bekommst du etwas weniger zurück, als du einsetzt. Gewonnene Taler zählen nicht für deine Stufe.' : k.art === 'mix' ? 'Erst wird die Seltenheit gezogen, dann, ob es ein Stück oder der Talerbetrag daneben ist. Gezogen wird nur, was dir noch fehlt und was zu deiner Stufe passt.' : 'Gezogen wird nur, was dir noch fehlt. Je mehr du hast, desto öfter kommt der Rest.'}</p></div></details>`}${tonKnopf()}</div>`);
  vorladen();
}
function kistenKauf(id, b) {
  const k = K.KBY[id], P = k && kInhalt(k); if (!k || K.leer(k, P) || bal().left < k.p || (k.art === 'taler' && (kHeute().n || 0) >= K.TAGESLIMIT)) return; b.disabled = true;
  const t = C.today(), x = K.ziehe(k, P, rnd, form()), taler = y => ({ i: ['🪙', '👛', '💰', '💎', '👑'][y.r], t: `${y.p} Taler`, r: y.r, p: y.p, sub: 'Taler' }), zeig = y => (y.q ? stKarte(y.q) : taler(y));
  zaehl('sk'); zaehl('k' + x.r);
  saveM({ ['K' + t]: K.buche(k, x, kHeute()), ...(x.q && { G: { [x.q.id]: t } }) }).then(() => band(zeig(x), () => zeig(K.ziehe(k, P, rnd)), () => {
    if (x.r > 0 || k.art !== 'taler') confetti(x.q ? ['✨', '🎉'] : ['🪙', '✨']); const noch = !K.leer(k, kInhalt(k)) && bal().left >= k.p && !(k.art === 'taler' && (kHeute().n || 0) >= K.TAGESLIMIT) ? `<button class="btn sec wide" data-mi="kbox" data-v="${id}">Noch einmal: ${k.t} für ${k.p} Taler</button>` : '';
    $('#dres').innerHTML = x.q ? stWon(x.q, noch) : `${wonBox(x.r, `${x.p} Taler`, `<p>${k.art !== 'taler' ? 'Schon auf deinem Konto.' : x.p > k.p ? `Das sind ${x.p - k.p} mehr, als du eingesetzt hast!` : x.p === k.p ? 'Genau dein Einsatz.' : `Du hattest ${k.p} eingesetzt.`}</p>`)}<div class="stack"><button class="btn wide" data-act="close">Einsammeln</button>${noch}</div>`;
  }, 0, k.art, k.art === 'taler' ? [0, 1, 2, 3, 4].map(r => K.betrag(k, r)) : null), e => { b.disabled = false; meld(e); });
}

/* ---------- Banner ---------- */
const meineLage = once((x, b, n, ...ys) => B.lage(ys.map((v, i) => ({ y: 2026 + i, ...v })), b, x, n, M.SAMMLUNG.every(s => x.kauf[s.id]))), lageJetzt = () => meineLage(extras(mine()), bal(), FO.liste().length, ...allYears().map(y => year(mine(), y)));
const stufenBanner = lv => B.BANNER.find(b => b.lv === Math.max(1, lv)), meinBanner = () => B.BBY[mi().bn] || stufenBanner(bal().level.nr);
const bnBild = (b, gross) => `<span class="bnr ${gross ? 'weit' : ''} s-${b.st}" style="background-color:${b.c};background-image:url(${gross ? b.bild : b.klein})">${gross && b.fx ? `<canvas data-fx="${b.fx}" aria-hidden="true"></canvas>` : ''}</span>`;
const bnStil = b => B.STILE[b.st] + (b.fx ? ', bewegt' : '');
const pfKarte = (b, html) => `<div class="card pf bn">${bnBild(b, true)}${html}</div>`;
const bnHat = b => B.besitzt(b, extras(mine()), bal().level.nr), bnZu = b => b.art === 'geheim' && !bnHat(b);
function bnKachel(b) {
  const hat = bnHat(b), an = meinBanner().id === b.id, zu = bnZu(b), [v, z] = b.r && !hat && !zu ? b.r(lageJetzt()) : [0, 1];
  return `<button class="bk ${an ? 'on' : ''} ${hat ? '' : 'zu'}" data-mi="banner" data-v="${b.id}"><span class="bf">${zu ? '<span class="bnr leer"><b>?</b></span>' : bnBild(b)}</span><b>${zu ? 'Noch versteckt' : b.t}</b>${zu ? '' : `<small>${bnStil(b)}</small>`}<small class="bp">${an ? 'Angelegt' : hat ? 'Gehört dir' : zu ? 'Finde heraus, wie' : b.lv ? `Ab Stufe ${b.lv}` : b.k ? `🪙 ${b.p}` : z > 1 ? `${fmt(v)} von ${fmt(z)}` : 'Noch offen'}</small></button>`;
}
function bannerSeite() {
  const n = B.BANNER.filter(bnHat).length;
  return `<p class="mute">Das Bild hinter deinem Profil. Freunde sehen es, wenn sie dich antippen. Du hast ${n} von ${B.BANNER.length}.</p><div class="card folds" style="margin-top:10px">${Object.entries(B.ARTEN).map(([k, t], i) => { const l = B.BANNER.filter(b => b.art === k); if (!i && S.auf['bn' + k] === undefined) S.auf['bn' + k] = true; return fold('bn' + k, t, `${k === 'level' ? '<p class="mute">Kostenlos mit deiner Stufe.</p>' : k === 'ziel' ? '<p class="mute">Nicht käuflich. Du bekommst sie, sobald du die Aufgabe geschafft hast, und behältst sie für immer.</p>' : k === 'geheim' ? '<p class="mute">Niemand verrät dir, wofür es sie gibt.</p>' : ''}<div class="bks">${l.map(bnKachel).join('')}</div>`, `${l.filter(bnHat).length} von ${l.length}`); }).join('')}</div>`;
}
function bannerSheet(id) {
  const b = B.BBY[id]; if (!b) return; const hat = bnHat(b), zu = bnZu(b), an = meinBanner().id === id, p = prof(mine()), [v, z] = b.r && !hat && !zu ? b.r(lageJetzt()) : [0, 1], fehlt = b.k && !hat ? b.p - bal().left : 0;
  open(zu ? 'Versteckter Banner' : b.t, zu ? '<p>Den gibt es für etwas Besonderes, das du unterwegs erlebst. Probier verschiedene Tage, Zeiten, Strecken und Wetterlagen aus.</p><button class="btn wide" data-act="close">Ich finde es heraus</button>' : `${pfKarte(b, `<div class="row">${ava(mine(), 'big')}<div class="grow"><h1>${esc(p.name)}</h1><span class="mute">Stufe ${bal().level.nr}, ${bal().level.t}</span></div></div>`)}<p class="mute">${bnStil(b)}</p>${b.x ? `<p><b>${hat ? 'Verdient' : 'Aufgabe'}:</b> ${b.x}${hat && mi().B[id] ? `, am ${C.dateDE(mi().B[id], true)} ${mi().B[id].slice(0, 4)}` : ''}</p>` : ''}${!hat && b.r && z > 1 ? `<span class="bar" style="display:block"><i style="width:${pct(v, z)}%;--c:var(--gold)"></i></span><p class="mute">${fmt(v)} von ${fmt(z)}</p>` : ''}${hat ? (an ? (mi().bn ? '<button class="btn sec wide" data-mi="bwahl" data-v="">Ablegen</button>' : '<p class="mute mid">Das ist dein aktueller Banner.</p>') : `<button class="btn wide" data-mi="bwahl" data-v="${id}">Anlegen</button>`) : b.k ? `<button class="btn wide" data-mi="bkauf" data-v="${id}" ${fehlt > 0 ? 'disabled' : ''}>${fehlt > 0 ? `Dir fehlen noch ${C.fmt(fehlt)} Taler` : `Kaufen für ${b.p} Taler`}</button><p class="mute mid">Du hast ${C.fmt(bal().left)} Taler.</p>` : b.lv ? `<p class="mute mid">Den bekommst du auf Stufe ${b.lv} geschenkt.</p>` : ''}<button class="btn sec wide" data-act="close">Schließen</button>`);
}
function bannerKauf(id, knopf) { const b = B.BBY[id]; if (!b || !b.k || bnHat(b) || bal().left < b.p) return; knopf.disabled = true; DB.saveExtras({ kauf: { [id]: true }, an: { tn: { _m: { bn: id } } } }).then(() => { confetti(['🪙', '✨']); close(); toast(`„${b.t}“ gehört dir und ist angelegt.`); }, e => { knopf.disabled = false; meld(e); }); }
function bannerTick() {                                                     // verdiente Banner festhalten und zeigen
  const l = B.neueBanner(lageJetzt(), extras(mine())); if (!l.length || isOpen() || sent.bn === l.map(b => b.id).join()) return false; sent.bn = l.map(b => b.id).join();
  saveM({ B: Object.fromEntries(l.map(b => [b.id, C.today()])) }).catch(e => console.warn(e && e.code)); confetti(['🎉', '✨']);
  open(l.length === 1 ? 'Neuer Banner!' : `${l.length} neue Banner!`, `<div class="stack">${l.slice(0, 6).map(b => `<div class="won"><span class="bf gr2">${bnBild(b)}</span><b>${b.t}</b><br><span class="mute">${b.art === 'geheim' ? 'Versteckter Banner entdeckt! ' : ''}${b.x}</span></div>`).join('')}${l.length > 6 ? `<p class="mute">und ${l.length - 6} weitere</p>` : ''}</div>${l.length === 1 ? `<button class="btn wide" data-mi="bwahl" data-v="${l[0].id}">Gleich anlegen</button>` : '<button class="btn wide" data-mi="bshop2">Alle ansehen</button>'}<button class="btn sec wide" data-act="close">Weiter</button>`); return true;
}

/* ---------- Profilseite: eigene Vorschau und Freunde, nur zum Ansehen ---------- */
const recht = u => (u === mine() ? V2.rechte(mi().sicht) : V2.rechte(S.VS[u])), privat = u => u !== mine() && !recht(u).e;
/* Vorschau der eigenen Seite benutzt denselben Auszug, den Freunde bekommen */
const meinAuszug = once((x, b, l) => V2.auszug(x, b, l, V2.rechte(x.mi.sicht))), auszugJetzt = () => meinAuszug(extras(mine()), bal(), lageJetzt());
const vorschau = once(a => ({ X: L.cleanExtras(a.x), w: V2.werte(a.w) })), fremd = u => (u === mine() ? vorschau(auszugJetzt()) : { X: extras(u), w: S.VW[u] ? V2.werte(S.VW[u]) : null });
const zuInfo = (p, t) => `<div class="card"><p class="mute">🔒 ${esc(p.name)} zeigt ${t} nicht.</p></div>`;
const fFotos = u => { const l = u === mine() ? FO.liste().filter(f => f.o) : S.FF[u] || []; return l.length ? `<h2>Fotos</h2><div class="card"><div class="fos">${l.slice(0, 12).map(f => `<button class="fo" ${u === mine() ? `data-mi="foto" data-v="${f.id}"` : `data-mi="ffoto" data-v="${u}|${f.id}"`} aria-label="Foto vom ${C.dateDE(f.d, true)}"><img src="${f.t}" alt="" loading="lazy"></button>`).join('')}</div></div>` : ''; };
function fProfil(u) {
  const p = prof(u), R = recht(u), { X, w } = fremd(u), g = year(u).goals, pets = L.LADEN.filter(q => q.k === 'begl' && X.kauf[q.id]), zier = L.LADEN.filter(q => q.k === 'rahmen' && X.kauf[q.id]), bn = B.BANNER.filter(b => B.besitzt(b, X, X.lvl)), tit = [...L.LADEN, ...M.SAMMLUNG].filter(q => q.k === 'titel' && X.kauf[q.id]);
  const fell = id => skin(id, (X.mi.s[id] || ['', '']).map(x => (X.kauf[x] ? x : ''))), name = id => X.an.tn[id] || L.item(id).t, st = id => (w && w.t[id] ? `Stufe ${w.t[id].lvl}, ${fmt(w.t[id].km)} km` : '');
  return `<h2>Begleiter</h2>${!R.b ? zuInfo(p, 'Begleiter') : pets.length ? `<div class="card">${X.an.begl ? `<div class="stage" style="background-image:url(${SC.picture(scene())})"><span class="say">Ich bin ${esc(name(X.an.begl))}!</span><span class="pet l${w && w.t[X.an.begl] ? w.t[X.an.begl].lvl : 1}">${fell(X.an.begl)}</span></div>` : ''}<div class="shop begl nur">${pets.map(q => `<div class="si ${X.an.begl === q.id ? 'on' : 'own'}"><span class="sp">${fell(q.id)}</span><b>${esc(name(q.id))}</b><small>${st(q.id) || (name(q.id) === q.t ? '' : q.t)}</small></div>`).join('')}</div></div>` : '<div class="card"><p class="mute">Noch kein Begleiter.</p></div>'}
  <h2>Jahresziele ${S.year}</h2>${!R.z ? zuInfo(p, 'die Jahresziele') : MOVE.some(a => g[a]) ? `<div class="card">${MOVE.filter(a => g[a]).map(a => { const v = C.km(year(u).list, a); return `<div class="goal"><div><span>${SPORTS[a].t}</span><span>${R.e ? `${fmt(v)} / ` : ''}${fmt(g[a])} km</span></div>${R.e ? `<div class="bar"><i style="width:${pct(v, g[a])}%;--c:${SPORTS[a].c}"></i></div>` : ''}</div>`; }).join('')}</div>` : '<div class="card"><p class="mute">Noch kein Ziel gesetzt.</p></div>'}
  ${fFotos(u)}<h2>Medaillen</h2>${!R.m ? zuInfo(p, 'Medaillen und Erfolge') : w && w.md.length ? `<div class="medals">${w.md.slice(0, S.auf.fmed ? 12 : 3).map(m => `<div class="mt">${L.medal(m)}<b>${esc(m.t)}</b></div>`).join('')}</div>${w.md.length > 3 ? `<button class="more" data-mi="fmed">${S.auf.fmed ? 'Weniger anzeigen' : `Mehr anzeigen (${w.me} insgesamt)`}</button>` : ''}` : `<div class="card"><p class="mute">${w ? 'Noch keine Medaille.' : 'Wird sichtbar, sobald die App dort aktualisiert ist.'}</p></div>`}
  <h2>Sammlung</h2>${!R.r ? zuInfo(p, 'Rahmen, Banner und Titel') : `<div class="card folds">${fold('frah', 'Rahmen', `<div class="leiter lvs">${L.LEVEL.slice(0, Math.max(1, X.lvl)).map(([, t], i) => `<div class="si own"><span class="sp">${framed({ lv: i + 1, z: '' }, face(u), 'mid2')}</span><b>${t}</b></div>`).join('')}${zier.map(q => `<div class="si ${X.an.rahmen === q.id ? 'on' : 'own'}"><span class="sp">${framed({ lv: 0, z: q.id }, face(u), 'mid2')}</span><b>${q.t}</b></div>`).join('')}</div>`, Math.max(1, X.lvl) + zier.length)}${fold('fban', 'Banner', `<div class="bks">${bn.map(b => `<div class="bk"><span class="bf">${bnBild(b)}</span><b>${b.t}</b></div>`).join('')}</div>`, `${bn.length} von ${B.BANNER.length}`)}${tit.length ? fold('ftit', 'Titel', `<p>${tit.map(q => `<span class="ttl">${q.t}</span>`).join(' ')}</p>`, tit.length) : ''}</div>`}
  ${X.races.length ? `<h2>Offizielle Läufe</h2><div class="card list">${X.races.slice(-5).reverse().map(x => `<div class="li"><span class="ci">🏁</span><span class="g"><b>${esc(x.n)}</b><span class="mute">${C.dateDE(x.d, true)} ${x.d.slice(0, 4)}, ${fmt2(x.k)} km${x.ok && x.s ? `, ${C.dur(x.s)}` : ''}${x.pl ? `, Platz ${esc(x.pl)}` : ''}</span></span></div>`).join('')}</div>` : ''}`;
}
function fVergleich(u) {
  const p = prof(u), a = year(mine()).list, b = year(u).list, pa = C.pace(a), pb = C.pace(b), mxr = l => Math.max(0, ...l.filter(e => e.a === 'run').map(e => e.k)), t = l => C.sum(l, e => e.s || 0), I = V2.werte(auszugAlles().w), F = fremd(u), km = v => fmt(v) + ' km';
  const jahr = privat(u) ? [] : [['Laufen', C.km(a, 'run'), C.km(b, 'run'), km], ['Gehen', C.km(a, 'walk'), C.km(b, 'walk'), km], ['Rad', C.km(a, 'bike'), C.km(b, 'bike'), km], ['Aktive Tage', C.activeDays(a), C.activeDays(b), String], ['Längster Lauf', mxr(a), mxr(b), km], ['Pace im Schnitt', pa ? -pa : -1e9, pb ? -pb : -1e9, v => (v < -1e8 ? 'keine' : C.dur(-v) + ' /km')], ['Beste Serie', C.streaks(a, now()).best, C.streaks(b, now()).best, v => v + (v === 1 ? ' Tag' : ' Tage')], ['Zeit unterwegs', t(a), t(b), v => Math.floor(v / 3600) + ' Std. ' + Math.floor(v % 3600 / 60)], ['Challenges', count(results(mine())), count(results(u)), String]];
  const X = extras(mine()), R = recht(u), z = (l, k) => l.filter(q => q.k === k), hat = (l, Y) => l.filter(q => Y.kauf[q.id]).length;
  const immer = [['Stufe', bal().level.nr, Math.max(1, F.X.lvl), String], ...(R.b ? [['Begleiter', hat(z(L.LADEN, 'begl'), X), hat(z(L.LADEN, 'begl'), F.X), String]] : []), ...(R.r ? [['Zierrahmen', hat(z(L.LADEN, 'rahmen'), X), hat(z(L.LADEN, 'rahmen'), F.X), String], ['Banner', B.BANNER.filter(bnHat).length, B.BANNER.filter(q => B.besitzt(q, F.X, F.X.lvl)).length, String]] : []), ...(R.m && F.w ? [['Medaillen', 'me'], ['Duellsiege', 'du'], ['Gemeinsam geschafft', 'te'], ['Missionen', 'mi'], ['Wochengegner', 'bo'], ['Offizielle Läufe', 'ra'], ['Sammelstücke', 'sa']].map(([n, k]) => [n, I[k], F.w[k], fmt]) : [])];
  const tab = (kopf, l) => `<table><thead><tr><th>${kopf}</th><th><span class="fi">${face(mine())}</span> Du</th><th><span class="fi">${face(u)}</span> ${esc(p.name)}</th></tr></thead><tbody>${l.map(([n, x, y, f]) => `<tr><td>${n}</td><td class="${x > y ? 'win' : ''}">${f(x)}</td><td class="${y > x ? 'win' : ''}">${f(y)}</td></tr>`).join('')}</tbody></table>`;
  return `<div style="margin-top:14px">${jahr.length ? tab(S.year, jahr) : zuInfo(p, 'Trainings und Kilometer')}</div><div style="margin-top:18px">${tab('Insgesamt', immer)}</div>`;
}
const auszugAlles = () => V2.auszug(extras(mine()), bal(), lageJetzt(), V2.rechte({}));
/* Pinnwand; Kb = angehängtes Bild { u, t, b } */
let Kb = null;
/* bewegte Sticker: erst das Standbild, dann einmal das Original holen */
const bewegt = new Map();
function sticker(u, k) { const w = u + k.id, b = bewegt.get(w); if (k.a && b === undefined && !calm()) { bewegt.set(w, ''); DB.fullKomm(u, k.id).then(x => { if (!ST2.istSticker(x)) return; bewegt.set(w, x); const im = $(`[data-stk="${k.id}"]`); if (im) im.src = x; }, () => {}); } return `<img class="stk" data-stk="${k.id}" src="${b || k.s}" alt="Sticker">`; }
function stickerSheet(u) {
  const l = ST2.liste(), fest = S.stw; open(fest ? 'Sticker aufräumen' : 'Meine Sticker', `${fest ? '<p class="mute">Tippe an, was weg soll.</p>' : `<div class="stfeld" contenteditable="true" role="textbox" aria-label="Sticker aus der Tastatur einfügen" data-ph="Hier tippen und einen Sticker aus deiner Tastatur wählen oder einfügen"></div>`}
  ${l.length ? `<div class="stis">${l.map(x => `<button class="sti" data-mi="${fest ? 'stweg' : 'ksend'}" data-v="${u}|${x.k}" aria-label="${fest ? 'Sticker löschen' : 'Sticker schicken'}"><img src="${x.b || x.s}" alt="">${fest ? '<i>✕</i>' : ''}</button>`).join('')}</div>` : '<p class="mute">Noch leer. Jeder Sticker, den du schickst, bleibt hier zum Wiederverwenden.</p>'}
  <div class="stack" style="margin-top:14px">${fest ? '' : `<label class="btn sec wide file">Sticker aus Fotos oder Dateien<input type="file" accept="image/*" multiple data-stneu="${u}"></label><details class="fold inf"><summary><span class="g">Wie kommen meine Sticker hierher?</span></summary><div class="fb"><p><b>Tastatur:</b> Tippe oben ins Feld, öffne die Emoji-Tastatur und wähle dort deinen Sticker.</p><p><b>Kopieren:</b> Kopiere einen Sticker in einer anderen App, halte das Feld gedrückt und tippe auf „Einsetzen“.</p><p><b>WhatsApp:</b> Sichere den Sticker als Bild oder kopiere ihn, falls dein Handy das anbietet. Danach hier aus den Fotos hinzufügen.</p><p class="mute">Deine Sammlung liegt nur auf diesem Gerät. Durchsichtige Hintergründe bleiben erhalten.</p></div></details>`}${l.length ? `<button class="btn sec wide" data-mi="stauf" data-v="${u}">${fest ? 'Fertig' : 'Sticker aufräumen'}</button>` : ''}</div>`);
  const f = $('.stfeld'); if (f) ST2.lauschen(f, async q => { f.classList.add('laedt'); try { stickerSenden(u, await ST2.dazu(mine(), q)); } catch (_) { f.classList.remove('laedt'); toast('Diesen Sticker kann ich nicht lesen. Versuch es über „Aus Fotos“.'); } });
}
function stickerSenden(u, x) { ST2.benutzt(x.k); return schreibe(u, { t: '', s: x.s, ...(x.b && { a: true }) }, x.b).then(() => { close(); toast('Sticker ist auf der Pinnwand.'); }, e => { kFehler(e); stickerSheet(u); }); }
const schreibe = (u, k, bild) => { const p = prof(mine()); return DB.saveKomm(u, { ...k, n: p.name, i: p.icon }, bild).then(() => { if (u !== mine()) zaehl('ko'); }); };
const kFehler = e => (e && e.code === 'permission-denied' ? toast('Das geht hier gerade nicht. Bilder und Sticker müssen in der Datenbank erst freigeschaltet werden.') : meld(e));
async function bildSheet(titel, t, html, holen) { open(titel, `<img class="fgr" src="${t}" alt="">${html}<button class="btn sec wide" data-act="close">Schließen</button>`); try { const b = await holen(), im = $('.fgr'); if (FO.istBild(b) && im && im.src === t) im.src = b; } catch (_) { /* Vorschau bleibt stehen */ } }
const komm = u => (S.K[u] || []).map(k => V2.kommentar(k.id, k, T.uidOk, FO.istBild, ST2.istSticker)).filter(Boolean).sort((a, b) => b.at - a.at);
const wann = t => { const d = C.iso(new Date(t)), n = C.diffDays(d, C.today()); return n <= 0 ? `heute, ${new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr` : n === 1 ? 'gestern' : `${C.dateDE(d)}${d.slice(0, 4)}`; };
function pinnwand(u, max = 60) {
  const p = prof(u), R = recht(u), l = komm(u), ich = u === mine(), wer = k => (k.von === mine() || (okFriends().includes(k.von) && S.P[k.von]));
  if (S.K[u] === null) return '<div class="card"><p class="mute">Die Pinnwand ist noch nicht freigeschaltet.</p></div>';
  return `${R.k || ich ? `<form class="card kform" data-form="komm"><input type="hidden" name="u" value="${u}"><textarea name="t" maxlength="200" rows="2" placeholder="${ich ? 'Schreib etwas auf deine Pinnwand' : `Schreib ${esc(p.name)} etwas Nettes`}" aria-label="Kommentar"></textarea>${Kb && Kb.u === u ? `<div class="kvor"><img src="${Kb.t}" alt="Dein Bild"><button type="button" class="x" data-mi="kbweg" aria-label="Bild entfernen">✕</button></div>` : ''}<div class="kleiste"><label class="btn sec file" aria-label="Bild anhängen">📷<input type="file" accept="image/*" data-kbild="${u}"></label><button type="button" class="btn sec" data-mi="kstick" data-v="${u}" aria-label="Sticker schicken">🧸</button><button class="btn grow">Schreiben</button></div></form>` : zuInfo(p, 'eine Pinnwand zum Schreiben')}
  ${l.length ? `<div class="card list">${l.slice(0, max).map(k => `<div class="li kom">${wer(k) ? ava(k.von, 'sm') : `<span class="ava sm">${C.ICONS.includes(k.i) ? k.i : '👟'}</span>`}<span class="g"><b>${k.von === mine() ? 'Du' : esc(wer(k) ? prof(k.von).name : k.n)}</b> <span class="mute">${wann(k.at)}</span>${k.t ? `<span class="kt">${esc(k.t)}</span>` : ''}${k.s ? sticker(u, k) : ''}${k.v ? `<button type="button" class="kfoto" data-mi="kfoto" data-v="${u}|${k.id}" aria-label="Bild ansehen"><img src="${k.v}" alt=""></button>` : ''}</span>${ich || k.von === mine() ? `<button class="x kx" data-mi="kweg" data-v="${u}|${k.id}|${k.v || k.a ? 1 : ''}" aria-label="Kommentar löschen">✕</button>` : ''}</div>`).join('')}${l.length > max ? `<button class="more" data-mi="pinn">Alle ${l.length} ansehen</button>` : ''}</div>` : '<p class="mute" style="padding:12px 4px">Noch keine Kommentare.</p>'}`;
}
const gelesen = () => { try { return +localStorage.getItem('pinnwand' + mine()) || 0; } catch (_) { return 0; } }, neuKomm = () => komm(mine()).filter(k => k.von !== mine() && k.at > gelesen()).length;
const merken = () => { const l = komm(mine()); if (l.length) try { localStorage.setItem('pinnwand' + mine(), l[0].at); } catch (_) { /* nur Komfort */ } };
V.freund = () => {
  const u = S.fu, ich = u === mine(); if (!u || (!ich && !okFriends().includes(u))) return '<h1>Profil</h1><p class="mute">Dieses Profil ist nicht verfügbar.</p><button class="btn sec wide" data-tab="freunde">Zu den Freunden</button>';
  const p = prof(u), { X } = fremd(u), t = X.an.titel ? L.item(X.an.titel).t : '', seite = ich && S.ft === 'vergleich' ? 'profil' : S.ft;
  if (!ich) { kommAn(u); fremdeFotos(u); } else if (seite === 'pinn') merken();
  return `<button class="zur" data-tab="${ich ? 'profil' : 'freunde'}">‹ ${ich ? 'Mein Profil' : 'Freunde'}</button>${ich ? '<p class="mute">So sehen dich deine Freunde.</p>' : ''}
  ${pfKarte(B.BBY[X.mi.bn] || stufenBanner(X.lvl), `<div class="row">${framed({ lv: Math.max(1, X.lvl), z: X.an.rahmen || '' }, face(u), 'big', true)}<div class="grow"><h1>${esc(p.name)}</h1><span class="mute">Stufe ${Math.max(1, X.lvl)}, ${L.STUFEN[Math.max(1, X.lvl) - 1][1]}</span>${t ? `<span class="ttl">${t}</span>` : ''}</div></div>`)}
  <div style="margin-top:14px">${seg('ft', ich ? [['profil', 'Profil'], ['pinn', 'Pinnwand']] : [['profil', 'Profil'], ['vergleich', 'Vergleich'], ['pinn', 'Pinnwand']])}</div>
  ${seite === 'pinn' ? pinnwand(u) : seite === 'vergleich' ? fVergleich(u) : fProfil(u)}
  ${ich || seite === 'pinn' ? '' : `<h2>${esc(p.name)} herausfordern</h2><div class="stack">${teams().filter(g => !T.MODES[g.art].m && !g.j.settled && g.p[mine()] && g.users.includes(u)).map(gCard).join('')}${duelCards(u)}</div><button class="btn warn wide" style="margin-top:20px" data-rem="${u}">Freundschaft beenden</button>`}`;
};
const sichtListe = () => { const R = V2.rechte(mi().sicht); return `<p class="mute">Was dürfen bestätigte Freunde sehen? Name, Bild, Stufe und was du gerade trägst, sind immer sichtbar. In gemeinsamen Duellen sehen die anderen deinen Stand.</p>${S.viNein ? '<p><b>Noch nicht wirksam:</b> Die Datenbank muss dafür erst freigeschaltet werden.</p>' : ''}${V2.SICHT.map(([k, t, x]) => `<button class="li schalt" role="switch" aria-checked="${R[k]}" data-mi="sicht" data-v="${k}"><span class="g"><b>${t}</b><span class="mute">${x}</span></span><i aria-hidden="true"></i></button>`).join('')}<button class="btn sec small" style="margin:14px 0 4px" data-mi="ichsicht">So sehen dich andere</button>`; };
/* Jahresziele liegen bei den Einträgen; verborgene ziehen in die eigenen Zusatzdaten um */
function sichtSetzen(k) {
  const an = !V2.rechte(mi().sicht)[k], P = { sicht: { [k]: an } };
  if (k === 'z') for (const y of allYears()) { const g = year(mine(), y).goals; if (!MOVE.some(a => g[a])) continue; if (!an) { P.Z = { ...P.Z, [y]: g }; DB.saveGoals(y, {}).catch(meld); } else { P.Z = { ...P.Z, [y]: {} }; DB.saveGoals(y, g).catch(meld); } }
  saveM(P).catch(meld);
}
function vitrineTick() { if (S.viNein || S.VI === undefined) return; const a = auszugJetzt(), sortiert = x => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sortiert(x[k])])) : Array.isArray(x) ? x.map(sortiert) : x), j = JSON.stringify(sortiert(a)); if (j === JSON.stringify(sortiert(S.VI)) || sent.vi === j) return; sent.vi = j; DB.saveVitrine(a).catch(e => { if (e && e.code === 'permission-denied') { S.viNein = true; later(); } }); }
/* freigegebene Fotos eines Freundes, höchstens alle zwei Minuten neu */
function fremdeFotos(u, pause = 12e4) { if (Date.now() - (S.FZ[u] || 0) < pause) return; S.FZ[u] = Date.now(); DB.fremdeFotos(u).then(l => { S.FF[u] = l.map(f => FO.sauber(f.id, f)).filter(Boolean).sort((a, b) => (a.d < b.d ? 1 : -1)).slice(0, 200); later(); }, () => {}); }
function kommAn(u) { const k = 'k' + u; for (const x of Object.keys(subs)) if (x[0] === 'k' && x !== k && x !== 'k' + mine()) { subs[x](); delete subs[x]; } if (!subs[k]) subs[k] = DB.watchKomm(u, l => { S.K[u] = l; later(); }, () => { S.K[u] = null; later(); }); }

/* ---------- Jahresrückblick ---------- */
/* Kleinigkeiten zählen: gesammelt und mit Abstand gespeichert */
let zP = {}, zT; const zaehl = (k, n = 1) => { zP[k] = (zP[k] || 0) + n; clearTimeout(zT); zT = setTimeout(zSichern, 5000); };
function zSichern() { clearTimeout(zT); if (!S.ready || !S.XL || !Object.keys(zP).length) return; const y = thisYear(), j = mi().J[y] || {}, P = Object.fromEntries(Object.entries(zP).map(([k, n]) => [k, (j[k] || 0) + n])); zP = {}; saveM({ J: { [y]: P } }).catch(() => {}); }
document.addEventListener('visibilitychange', () => { if (document.hidden) zSichern(); });
function rbDaten(y) {
  const X = extras(mine()), Y = year(mine(), y), da = d => d.slice(0, 4) === String(y), R = evaluate(Y.list, y, []), tl = Object.entries(X.an.tl).sort(), pets = {};
  for (const e of Y.list) if (e.a !== 'rest') { let id = ''; for (const [d, v] of tl) { if (d > e.d) break; id = v; } if (id && X.kauf[id]) { pets[id] = pets[id] || { id, km: 0, n: 0 }; pets[id].km += e.k; pets[id].n++; } }
  const tier = Object.values(pets).sort((a, b) => b.km - a.km)[0], geg = {}; for (const g of teams()) if (da(g.ende) && !T.MODES[g.art].m && g.p[mine()]) for (const u of g.users) if (u !== mine()) geg[gName(g, u)] = (geg[gName(g, u)] || 0) + 1;
  const vor = y > 2026 ? L.balance([{ y, list: Y.list, goals: Y.goals }], { ...X, races: X.races.filter(r => da(r.d)), siege: Object.fromEntries(Object.entries(X.siege).filter(([, s]) => da(s.d))), mi: { ...X.mi, taler: [...Object.entries(X.mi.T), ...Object.entries(X.mi.W)].filter(([d]) => da(d)).reduce((a, [, r]) => a + ['p0', 'p1', 'p2', 'k', 'f', 'l', 'g'].reduce((q, k) => q + (r[k] || 0), 0), 0) } }).earned : 0;
  return { name: prof(mine()).name, list: Y.list, vor: y > 2026 ? year(mine(), y - 1).list : [], J: X.mi.J[y], T: Object.fromEntries(Object.entries(X.mi.T).filter(([d]) => da(d))), siege: X.siege, taler: vor, tier: tier && { ...tier, name: petName(mine(), tier.id) }, rivale: (Object.entries(geg).sort((a, b) => b[1] - a[1])[0] || [''])[0],
    fotos: FO.liste().filter(f => da(f.d)), freunde: okFriends().filter(u => !privat(u)).map(u => ({ name: prof(u).name, km: C.km(year(u, y).list) })).filter(x => x.km), neu: ALL.filter(c => R[c.id].d).sort((a, b) => L.worth(b) - L.worth(a) || (R[a.id].d < R[b.id].d ? 1 : -1)).map(c => [c.i, `${c.t}: ${c.x}`]) };
}
let Rb = null;
function rbAuf(y) {
  if (!RB.offen(y, C.today())) return toast(`Dein Rückblick ${y} öffnet am 27. Dezember.`); const s = RB.rueckblick(y, rbDaten(y)); if (!s) return toast('Für einen Rückblick braucht es mindestens drei Aktivitäten.');
  Rb = { y, s, i: 0 }; const d = document.createElement('div'); d.id = 'rb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', `Rückblick ${y}`); document.body.append(d); rbZeig(0); verlauf();
}
function rbZu() { const d = $('#rb'); if (d) d.remove(); Rb = null; }
function rbZeig(i) {
  if (!Rb) return; if (i >= Rb.s.length) return rbZu(); Rb.i = i = Math.max(0, i); const p = Rb.s[i], mx = p.balken && Math.max(1, ...p.balken), n = p.balken && p.balken.indexOf(Math.max(...p.balken));
  $('#rb').innerHTML = `<div class="rbf f${p.f}"><div class="rbp">${Rb.s.map((_, j) => `<i class="${j <= i ? 'an' : ''}"></i>`).join('')}</div><button class="x" data-mi="rbzu" aria-label="Schließen">✕</button>
  <div class="rbs">${p.tier ? `<div class="rbt">${petPic(mine(), p.tier)}</div>` : `<span class="e">${p.i}</span>`}<p class="kl">${esc(p.klein)}</p>${p.gross ? `<h2 class="${p.gross.length > 16 ? 'lg' : ''}">${esc(p.gross)}</h2>` : ''}${p.text ? `<p>${esc(p.text)}</p>` : ''}
  ${p.balken ? `<div class="rbb">${p.balken.map((v, j) => `<span class="${j === n ? 'top' : ''}"><i style="height:${Math.max(3, v / mx * 100)}%"></i><b>${p.namen ? p.namen[j] : MONTHS[j][0]}</b></span>`).join('')}</div>` : ''}${p.liste ? `<ul>${p.liste.map(([a, b], j) => `<li style="animation-delay:${.25 + j * .16}s"><span>${esc(a)}</span>${esc(b)}</li>`).join('')}</ul>` : ''}
  ${p.fotos ? `<div class="rbo n${Math.min(6, p.fotos.length)}">${p.fotos.slice(0, 6).map(f => `<img src="${f.t}" alt="${esc(f.l || f.m)}">`).join('')}</div>` : ''}</div>
  <button class="rbl" data-mi="rbs" data-v="-1" aria-label="Zurück" ${i ? '' : 'disabled'}></button><button class="rbr" data-mi="rbs" data-v="1" aria-label="Weiter"></button>${p.teilen ? '<div class="rbk"><button class="btn" data-mi="rbteil">Als Bild teilen</button><button class="btn sec" data-mi="rbzu">Fertig</button></div>' : i ? '' : '<p class="rbh">Tippe rechts für weiter, links für zurück</p>'}</div>`;
  if (p.teilen) confetti(['🥂', '✨']);
}
async function rbBild() {                                                    // Zusammenfassung als Bild, 1080 × 1920
  const p = Rb.s.at(-1).teilen, y = Rb.y, cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const x = cv.getContext('2d'); try { await Promise.all([document.fonts.load('700 80px Fredoka'), document.fonts.load('600 40px "Nunito Sans"')]); } catch (_) { /* Ersatzschrift */ }
  const g = x.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, '#5b2fa8'); g.addColorStop(.55, '#c0386f'); g.addColorStop(1, '#f08a3c'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920); x.fillStyle = '#ffffff1c'; for (const [a, b, r] of [[930, 210, 330], [90, 1040, 260], [980, 1650, 380]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
  const t = (s, X, Y, f, c = '#fff', al = 'left') => { x.font = f; x.fillStyle = c; x.textAlign = al; let q = s; while (x.measureText(q).width > 900 && q.length > 4) q = q.slice(0, -2) + '…'; x.fillText(q, X, Y); };
  t('Laufjahr', 90, 170, '700 56px Fredoka', '#ffe9c0'); t(`${prof(mine()).name} ${y}`, 90, 300, '700 104px Fredoka'); t(`${p.km} km`, 90, 560, '700 190px Fredoka', '#ffe07a');
  [[`${p.runden}`, 'Runden'], [`${p.tage}`, 'aktive Tage'], [`${p.serie}`, 'Tage am Stück'], [p.lang ? `${p.lang} km` : '', 'weiteste Strecke zu Fuß'], [p.monat, 'stärkster Monat']].filter(q => q[0]).forEach(([a, b], i) => { const Y = 740 + i * 170; t(a, 90, Y, '700 92px Fredoka'); t(b, 90, Y + 52, '600 40px "Nunito Sans"', '#ffffffd0'); });
  t(p.typ, 90, 1740, '700 72px Fredoka', '#ffe9c0'); t('Mein Lauftyp', 90, 1800, '600 38px "Nunito Sans"', '#ffffffd0');
  cv.toBlob(async b => { const f = new File([b], `laufjahr-${y}.png`, { type: 'image/png' }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }, 'image/png');
}
const rbKarte = () => { const y = RB.aktuell(C.today()); return y && year(mine(), y).list.length > 2 ? `<button class="evt rbe" data-mi="rb" data-v="${y}"><span class="e">🎬</span><span class="g"><b>Dein Rückblick ${y} ist da!</b><span>Rekorde, Kurioses und deine besten Momente</span></span><span class="fak an">▶</span></button>` : ''; };
const rbListe = () => { const l = allYears().filter(y => RB.offen(y, C.today()) && year(mine(), y).list.length > 2).reverse(), n = Math.max(RB.AB, thisYear()); return `<h2>Jahresrückblick</h2><div class="card">${l.map(y => `<button class="btn wide" style="margin-bottom:8px" data-mi="rb" data-v="${y}">🎬 Rückblick ${y} ansehen</button>`).join('')}${l.includes(n) ? '' : `<p class="mute">🎬 Dein Rückblick ${n} öffnet am 27. Dezember ${n}. Die App sammelt dafür das ganze Jahr Rekorde und kuriose Momente.</p>`}</div>`; };

/* ---------- Beweisfotos und Erinnerungen ---------- */
const bwId = (L0, q, i) => `m${L0.d.replace(/-/g, '')}${q.id}${i}`, beweisZahl = (L0, q) => q.fotos.filter((_, i) => FO.eins(bwId(L0, q, i))).length;
function beweise(L0, q) {
  if (!q.fotos.length) return ''; const n = beweisZahl(L0, q), t = C.today();
  return `<div class="bws">${q.fotos.map((l, i) => { const id = bwId(L0, q, i), f = FO.eins(id); return `<label class="bw ${f ? 'da' : ''}">${f ? `<img src="${f.t}" alt="">` : '<span class="e">📷</span>'}<b>${f ? '✓ ' : ''}${l}</b><input type="file" accept="image/*" data-foto="${id}|${t}|${q.t}|${l}"></label>`; }).join('')}</div><p class="mute mid">${n < q.fotos.length ? 'Tippe auf ein Feld, um ein Foto zu machen oder auszuwählen. Bitte keine fremden Gesichter.' : M.laufPasst(L0, ever()).length ? 'Alle Fotos sind da!' : 'Alle Fotos sind da! Trag jetzt noch dein Training ein.'}</p>`;
}
const fotoTile = f => `<button class="fo" data-mi="foto" data-v="${f.id}" aria-label="${esc(f.m || 'Foto')} vom ${C.dateDE(f.d, true)}"><img src="${f.t}" alt="" loading="lazy">${f.o ? '<i class="offen" title="Für Freunde sichtbar">👥</i>' : ''}</button>`, fotoReihe = l => (l.length ? `<div class="fos">${l.map(fotoTile).join('')}</div>` : '');
const fotoNeu = cls => `<label class="btn ${cls} file">Foto hinzufügen<input type="file" accept="image/*" data-foto="|${C.today()}||"></label>`;
function erinnerung() { const l = FO.liste(); return l.length ? `<div class="card">${fotoReihe(l.slice(0, 4))}<button class="more" data-mi="fotos">Alle ${l.length} ansehen</button></div>` : `<div class="card"><p class="mute" style="margin-bottom:12px">Hier sammeln sich die Beweisfotos deiner Missionen und alles, was du unterwegs festhalten willst. Nur du siehst sie, außer du gibst ein Foto für Freunde frei.</p>${fotoNeu('sec small')}</div>`; }
function fotoAlbum() {
  const l = FO.liste(), g = {}; for (const f of l) (g[f.d.slice(0, 7)] = g[f.d.slice(0, 7)] || []).push(f);
  open('Erinnerungen', `${FO.stand() === 'nein' ? '<p class="mute">Deine Fotos liegen gerade nur auf diesem Gerät. Die Sicherung im Konto ist noch nicht freigeschaltet.</p>' : ''}${Object.entries(g).map(([m, x]) => `<h3>${MONTHS[+m.slice(5) - 1]} ${m.slice(0, 4)}</h3>${fotoReihe(x)}`).join('') || '<p class="mute">Noch keine Fotos.</p>'}${fotoNeu('wide')}<button class="btn sec wide" data-act="close">Schließen</button>`);
}
async function fotoSheet(id) {
  const f = FO.eins(id); if (!f) return; const e = ever().filter(x => x.d === f.d && x.a !== 'rest');
  open(esc(f.m || f.l || 'Erinnerung'), `<img class="fgr" src="${f.t}" alt=""><p>${f.m && f.l ? `<b>${esc(f.l)}</b><br>` : ''}${C.dateDE(f.d, true)} ${f.d.slice(0, 4)}${e.length ? `, ${e.map(x => `${fmt2(x.k)} km ${SPORTS[x.a].t}`).join(', ')}` : ''}</p><form class="row" data-form="ftext"><input type="hidden" name="id" value="${id}"><input class="grow" name="l" maxlength="60" value="${esc(f.l)}" placeholder="Beschriftung" aria-label="Beschriftung" style="width:auto"><button class="btn sec">Speichern</button></form><button class="li schalt" role="switch" aria-checked="${f.o}" data-mi="frei" data-v="${id}"><span class="g"><b>Freunde dürfen es sehen</b><span class="mute">Dann steht es in deinem Profil.</span></span><i aria-hidden="true"></i></button><button class="btn wide" data-mi="fteil" data-v="${id}">Teilen oder sichern</button><button class="btn warn wide" data-mi="fweg" data-v="${id}">Löschen</button><button class="btn sec wide" data-mi="fotos">Alle Erinnerungen</button>`);
  try { const b = await FO.gross(id), im = $('.fgr'); if (b && im && im.src === f.t) im.src = b; } catch (_) { /* Vorschau bleibt stehen */ }
}
async function fotoTeilen(id) {
  try {
    const f = FO.eins(id), b = await FO.gross(id) || f.t, r = atob(b.split(',')[1]), d = new File([Uint8Array.from(r, c => c.charCodeAt(0))], `laufjahr-${f.d}.jpg`, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [d] })) return await navigator.share({ files: [d] }); const a = document.createElement('a'); a.href = URL.createObjectURL(d); a.download = d.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  } catch (e) { if (e.name !== 'AbortError') toast('Das Foto ließ sich nicht öffnen.'); }
}
const MI = {
  fbform: fbForm, fbzeig: fbZeig, fbbweg: () => { Fb.neu.bild = null; fbBildFeld(); }, fbart: (v, b) => { Fb.neu.a = v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); },
  fbv: id => { const x = (Fb.l || []).find(y => y.id === id); if (!x) return; const an = !x.v.includes(mine()); x.v = an ? [...x.v, mine()] : x.v.filter(u => u !== mine()); render(); DB.voteFeedback(id, an).catch(e => { x.v = an ? x.v.filter(u => u !== mine()) : [...x.v, mine()]; render(); meld(e); }); },
  fbweg: (id, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Wirklich löschen?'; return; } const x = Fb.l.find(y => y.id === id); DB.dropFeedback(id, x.b).then(() => { Fb.l = Fb.l.filter(y => y.id !== id); close(); render(); toast('Gelöscht.'); }, meld); },
  fbkopie: async () => { const t = FB.alsText(Fb.l.filter(FB.offen), d => C.dateDE(C.iso(new Date(d))) + C.iso(new Date(d)).slice(0, 4)); try { await navigator.clipboard.writeText(t); toast('Kopiert. Du kannst die Liste jetzt einfügen.'); } catch (_) { open('Offenes Feedback', `<textarea rows="16" readonly style="width:100%">${esc(t)}</textarea>`); } },
  rwahl: losSheet, rauf: unterwegs, rstart: a => rStart(a), rnach: () => entrySheet(null, C.today()), rplan: id => { const x = plaene().find(y => y.id === id); if (x) rStart(x.a, x.k); },
  rpause: () => { const L = mi().R; if (!L) return; sofort({ R: U.pause(L, Date.now()) }); unterwegs(); }, rstop: () => { const L = mi().R; if (!L) return; sofort({ R: U.stopp(L, Date.now()) }); rEintrag(); }, rweiter: () => { const L = mi().R; if (!L) return; sofort({ R: { ...L, e: 0 } }); unterwegs(); },
  rweg: (v, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Wirklich verwerfen?'; return; } sofort({ R: '' }); close(); toast('Verworfen.'); }, rneu: () => { rZieh(); unterwegs(); }, rtausch: (v, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Sicher? Die alte Mission ist dann weg.'; return; } const L = mi().L; sofort({ L: { ...L, ende: 1 } }); rZieh(); unterwegs(); }, rzur: a => { sofort({ r1: 1, L: { d: R1, s: a, w: 'normal', h: ['pali.0.4'], i: 0, z: 1, ok: 1, ende: 0, n: 1, u: '00:00', ts: 0 } }); confetti(['🦋', '✨']); laufSheet(); }, rohne: () => { const L = mi().L; sofort({ L: { ...L, ende: 1 } }); unterwegs(); },
  rann: () => { const L = mi().L, akt = mi().R; if (!L || !akt) return; sofort({ L: { ...L, s: nieRad(L) ? L.s : akt.a, ok: 1, u: U.uhr(akt.ts), ts: akt.ts } }); unterwegs(); toast('Mission angenommen. Viel Spaß!'); },
  plan: id => planSheet(id), plart: (a, b) => { Pl.a = a; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }, plweg: () => { sofort({ PL: { [Pl.id]: '' } }); close(); toast('Plan gelöscht.'); }, plneu: d => planSheet('', d), zugneu: () => kindSheet(Zug.k, Zug.n + 1),
  auzug: () => { if (Au.zug < zuege) auZieh(Au.zug + 1); }, aulos: (v, b) => auLos(b), autage: v => { Au.tage = +v; auDetail(); }, auwer: u => { if (Au.pick.has(u)) Au.pick.delete(u); else Au.pick.add(u); auDetail(); }, auneu: u => auNeu(u),
  auzahl: v => { const [id, n] = v.split('|'), t = C.today(); auMelden(id, d => { const tag = +n > 0 || d[t] ? t : Object.keys(d).sort().pop(); if (!tag) return null; const x = (d[tag] || 0) + +n; if (x > 0) d[tag] = Math.min(2000, x); else delete d[tag]; return d; }); },
  auhak: v => { const [id, k] = v.split('|'), g = teams().find(x => x.id === id); if (g) auMelden(id, d => { if (d[k]) delete d[k]; else d[k] = auTag(g); return d; }); },
  gsaat: v => saatSheet(+v), gsaen: v => { const [i, p] = v.split('|'), H = gH(), c = G.PFLANZEN[p][1]; if (H.f[i] || bal().left < c || !G.offen(H, p)) return; close(); gartenSichern({ f: { [i]: `${p}|${Date.now()}|0` }, a: H.a + c }); }, gbeet: v => { const H = gH(), b = H.f[v]; if (!b) return saatSheet(+v); const s = G.stand(H, b, Date.now()); if (s.reif) gartenErnte([+v]); else if (s.durst) gartenGiessen([+v]); else toast(`${G.PFLANZEN[b.p][0]}: noch ${spanne(s.rest)}, dann kannst du ernten.`); },
  galle: () => gartenErnte(gH().f.map((_, i) => i)), ggiess: () => gartenGiessen(gH().f.map((_, i) => i)), gbau: gebaeudeSheet, gpost: postSheet, gneu: (v, b) => { const H = gH(), p = G.beetPreis(H.n); if (bal().left < p) return toast(`Dir fehlen noch ${C.fmt(p - bal().left)} Taler.`); if (!b.dataset.sure) { b.dataset.sure = 1; $('.bt', b).textContent = `Für ${p} 🪙 anlegen?`; return; } gartenSichern({ n: H.n + 1, a: H.a + p }); confetti(['🌱']); },
  gkauf: k => { const H = gH(), p = G.BAUTEN[k][1][H.g[k]]; if (!p || bal().left < p) return; const ho = G.honig(H, Date.now()); gartenSichern({ g: { [k]: H.g[k] + 1 }, a: H.a + p, ...(k === 'bienen' && { h: Date.now(), e: H.e + ho }) }); confetti(['🔨', '✨']); gebaeudeSheet(k); }, ghonig: () => { const H = gH(), ho = G.honig(H, Date.now()); if (!ho) return; close(); gartenSichern({ h: Date.now(), e: H.e + ho }); confetti(['🍯', '🐝']); toast(`Honig: +${ho} Taler`); },
  rb: v => rbAuf(+v), rbzu: rbZu, rbs: v => rbZeig(Rb.i + +v), rbteil: rbBild,
  sicht: sichtSetzen, fmed: () => { S.auf.fmed = !S.auf.fmed; render(); }, ichsicht: () => { S.fu = mine(); S.ft = 'profil'; S.tab = 'freund'; render(); top0(); }, pinn: () => { S.fu = mine(); S.ft = 'pinn'; S.tab = 'freund'; render(); top0(); },
  kweg: (v, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Löschen?'; b.classList.add('sicher'); return; } const [u, id, bild] = v.split('|'); DB.dropKomm(u, id, !!bild).catch(meld); },
  kbweg: () => { Kb = null; render(); }, kstick: u => { S.stw = false; stickerSheet(u); }, stauf: u => { S.stw = !S.stw; stickerSheet(u); }, stweg: v => { const [u, k] = v.split('|'); ST2.weg(k).then(() => { if (!ST2.liste().length) S.stw = false; stickerSheet(u); }, meld); }, ksend: (v, b) => { const [u, k] = v.split('|'), x = ST2.eins(k); if (!x) return; b.disabled = true; stickerSenden(u, x); }, kfoto: v => { const [u, id] = v.split('|'), k = komm(u).find(x => x.id === id); if (k) bildSheet(k.von === mine() ? 'Dein Bild' : `Bild von ${esc(k.n)}`, k.v, k.t ? `<p>${esc(k.t)}</p>` : '', () => DB.fullKomm(u, id)); },
  ffoto: v => { const [u, id] = v.split('|'), f = (S.FF[u] || []).find(x => x.id === id); if (f) bildSheet(esc(prof(u).name), f.t, `<p>${f.l ? `<b>${esc(f.l)}</b><br>` : ''}${C.dateDE(f.d, true)} ${f.d.slice(0, 4)}</p>`, () => DB.fullFoto(id, u)); }, frei: id => { const f = FO.eins(id); FO.aendern(id, { o: !f.o }).catch(() => false).then(ok => { if (!FO.eins(id)) return; if (isOpen()) fotoSheet(id); toast(f.o ? 'Nur noch du siehst das Foto.' : ok ? 'Deine Freunde sehen das Foto jetzt in deinem Profil.' : 'Freigeben klappt gerade nicht. Das muss in der Datenbank erst freigeschaltet werden.'); }); },
  eoffen: (v, b) => { E.offen = !E.offen; b.setAttribute('aria-checked', E.offen); }, enicht: i => { E.neuF.splice(+i, 1); $('#efs').innerHTML = eFotos(); },
  bshop2: () => { S.auf.bnziel = S.auf.bngeheim = true; S.shop = 'banner'; S.tab = 'laden'; close(); top0(); },
  bshop: () => { S.shop = 'banner'; S.tab = 'laden'; render(); top0(); }, banner: bannerSheet, bkauf: bannerKauf, bwahl: v => { saveM({ bn: v }).catch(meld); close(); toast(v ? `„${B.BBY[v].t}“ ist angelegt.` : 'Du trägst wieder deinen Stufenbanner.'); },
  fotos: fotoAlbum, foto: fotoSheet,
  fweg: (v, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Wirklich löschen?'; return; } FO.weg(v).then(() => { toast('Foto gelöscht.'); fotoAlbum(); }, meld); }, fteil: fotoTeilen,
  woche: wocheSheet, lauf: laufSheet,
  lw: v => { const [k, x] = v.split('|'); Lw[k] = x; $('#sheet').querySelectorAll('[data-mi=lw]').forEach(c => { const [a, b] = c.dataset.v.split('|'); c.setAttribute('aria-pressed', Lw[a] === b); }); },
  lneu: () => { open('Mission ziehen', `<div id="box">${zu()}</div><div id="dres" class="stack">${field('Was hast du vor?', lWahl('s', Object.entries(M.LSPORT)))}${field('Wie weit?', lWahl('w', Object.entries(M.WEITE).map(([k, x]) => [k, x[0]])))}<button class="btn wide" data-mi="lzieh">Mission ziehen</button></div>`); },
  lzieh: () => {
    const t = C.today(), A = mi().L, da = A && A.d === t && !A.ok; if (A && A.d === t && !da) return laufSheet(); if (da && A.h.length > lMax()) return; if (da) Lw = { s: A.s, w: A.w };
    const b = M.basisLauf(ever(), Lw.s, Lw.w, t), g = M.hat(evs(t), 'legende'), neu = () => M.ziehLauf(b, Lw.s, rnd, g, form()); let code = neu(); for (let i = 0; da && i < 20 && A.h.some(h => h.split('.')[0] === code.split('.')[0]); i++) code = neu();
    const h = [...(da ? A.h : []), code], N = { d: t, s: Lw.s, w: Lw.w, h, i: h.length - 1, z: da ? A.z : 0, ok: 0, ende: 0, u: jetzt(), ts: Date.now() }; zaehl('zi'); saveM({ L: N }).catch(meld);
    band(lKarte(code), () => lKarte(neu()), () => { const q = M.lauf(code); if (q.r > 2) confetti([q.i, '✨']); $('#dres').innerHTML = lText(q, lKnopf(N)); }, da ? 3800 : 5600);
  },
  lback: () => { const A = mi().L; if (!A || A.z || A.i < 1) return; saveM({ L: { ...A, i: A.i - 1, z: 1 } }).then(laufSheet, meld); },
  ltake: () => { const A = mi().L, akt = mi().R; if (!A) return; saveM({ L: { ...A, ok: 1, u: akt ? U.uhr(akt.ts) : jetzt(), ts: akt ? akt.ts : Date.now() } }).catch(meld); close(); toast('Mission angenommen. Viel Spaß!'); },
  lja: () => { const A = mi().L, q = laufAktiv() && M.lauf(A.h[A.i]); if (q && M.laufPasst(A, ever()).length && beweisZahl(A, q) === q.fotos.length) laufZahl(A); },
  tausch: v => { const [art, key, nr] = v.split('|'), s = art === 'T' ? tagStand(key) : wocheStand(key); if (s.frei < 1) return; saveM({ [art + key]: { b: s.b, ['x' + nr]: (s.r['x' + nr] || 0) + 1 } }, zaehl('tt')).then(() => { if (art === 'W' && isOpen()) wocheSheet(); }, meld); toast('Neue Mission gezogen.'); },
  kiste: v => { const [art, key] = v.split('|'); open(art === 'T' ? 'Tageskiste' : 'Wochenkiste', `<div id="box">${buehne(art === 'T' ? 'tag' : 'woche')}</div><div id="dres" class="stack"><p class="mid">Gut gemacht! Mal sehen, was drin ist.</p><button class="btn wide" data-mi="kauf" data-v="${v}">Kiste öffnen</button>${odds(r => M.chance(art, r), `Drin sind Taler, manchmal ein Glücksklee für einen doppelten Tag oder ein Stück für deine Sammlung.${art === 'T' && M.hat(evs(key), 'kiste') ? ' Beim Kistenregen wird zweimal gezogen, dadurch sind deine Chancen besser.' : ''}`)}${tonKnopf()}</div>`); },
  kauf: v => {
    const [art, key] = v.split('|'), s = art === 'T' ? tagStand(key) : wocheStand(key); if (!s.kiste) return close(); const t = C.today(), x = M.ziehKiste(art, rnd, offen(), art === 'T' && M.hat(s.ev, 'kiste'), form()), p = x.p * s.f;
    const P = { [art + key]: { b: s.b, k: p } }; if (x.klee) P['T' + t] = { ...P['T' + t], v: 1 }; if (x.st) P.G = { [x.st]: t }; zaehl('k' + x.r); saveM(P).catch(meld);
    band(tKarte(art, { ...x, p }), () => { const y = M.ziehKiste(art, rnd, offen()); return tKarte(art, { ...y, p: y.p * s.f }); }, () => { confetti(['🪙', '✨']); if (x.st) return void ($('#dres').innerHTML = stWon(L.item(x.st))); $('#dres').innerHTML = `<div class="mid won" style="--k:${T.SELTEN[x.r].c}"><span class="sel">${T.SELTEN[x.r].t}</span><h3 style="font-size:24px">${x.klee ? 'Glücksklee' : `${p} Taler`}</h3><p>${x.klee ? `Morgen bringen Missionen und Funde doppelte Taler. Dazu gibt es ${p} Taler sofort.` : s.f > 1 ? `Mit ×${s.f} vom heutigen Ereignis.` : 'Schon auf deinem Konto.'}</p></div><button class="btn wide" data-act="close">Einsammeln</button>`; }, 5200, art === 'T' ? 'tag' : 'woche');
  },
  kshop: () => { S.shop = 'kisten'; S.tab = 'laden'; close(); render(); top0(); }, kbox: id => kistenSheet(id), kopen: kistenKauf,
  album: v => {
    const X = extras(mine()), id = v && L.item(v) ? v : X.an.begl || 'b_hund', s = X.mi.s[id] || ['', ''], hatPet = !!X.kauf[id];
    open('Deine Sammlung', `${hatPet ? `<p class="mute">Tippe auf ein Fell oder einen Effekt, um ${esc(petName(mine(), id))} damit anzuziehen. Noch einmal tippen zieht es aus.</p>` : '<p class="mute">Felle und Effekte trägt dein Begleiter. Such dir im Laden zuerst einen aus.</p>'}${[['skin', 'Felle'], ['fx', 'Effekte'], ['titel', 'Titel']].map(([k, t]) => `<h3>${t}</h3><div class="shop alb">${M.SAMMLUNG.filter(x => x.k === k).map(x => { const own = X.kauf[x.id], on = own && (k === 'titel' ? X.an.titel === x.id : s.includes(x.id)); return `<button class="si ${on ? 'on' : own ? 'own' : 'zu'}" style="--k:${T.SELTEN[x.r].c}" ${own ? `data-mi="trag" data-v="${x.id}|${id}"` : 'disabled'}><span class="sp">${own ? stBild(x, id) : '<span class="q">?</span>'}</span><b>${own ? x.t : 'Noch nicht gefunden'}</b><small><i class="dot" style="background:var(--k)"></i> ${T.SELTEN[x.r].t}</small></button>`; }).join('')}</div>`).join('')}<button class="btn wide" data-mi="kshop">Zu den Kisten</button>`);
  },
  trag: v => {
    const [st, pet] = v.split('|'), x = L.item(st), X = extras(mine()), id = pet || X.an.begl; if (!x || !X.kauf[st]) return;
    if (x.k === 'titel') { const an = X.an.titel === st ? '' : st; DB.saveExtras({ an: { titel: an } }).then(() => (pet ? MI.album(pet) : close()), meld); return toast(an ? `Dein Titel: ${x.t}` : 'Titel abgelegt.'); }
    if (!id || !X.kauf[id]) { toast('Such dir im Laden zuerst einen Begleiter aus. Das Stück bleibt in deiner Sammlung.'); return close(); }
    const s = [...(X.mi.s[id] || ['', ''])], i = x.k === 'skin' ? 0 : 1; s[i] = pet && s[i] === st ? '' : st; saveM({ s: { [id]: s.join('|') } }).then(() => (pet ? MI.album(pet) : close()), meld);
  }
};
function laufZahl(A) {
  const q = M.lauf(A.h[A.i]), d = M.laufPasst(A, ever()).at(-1).d, p = q.p * tagStand(d).f; saveM({ L: { ...A, ende: 1 }, ['T' + A.d]: { b: tagStand(A.d).b, l: Math.min(250, (tagStand(A.d).r.l || 0) + p), ...(q.r === 4 && { y: 1 }) } }).catch(meld);
  confetti([q.i, '🪙']); open('Mission geschafft!', `<div class="mid won" style="--k:${T.SELTEN[q.r].c}"><span class="e" style="font-size:60px">${q.i}</span><br><span class="sel">${T.SELTEN[q.r].t}</span><h3 style="font-size:24px">${q.t}</h3><p class="coin">🪙 +${p} Taler</p></div>${q.fotos.length ? '<p class="mute mid">Deine Fotos findest du im Profil unter „Erinnerungen“.</p>' : ''}<button class="btn wide" data-act="close">Weiter</button>`);
}
/* rechnet Erfülltes ab; jeder Posten wird nur einmal geschrieben */
function missionTick() {
  if (S.year !== thisYear()) return; const t = C.today(), P = {}, txt = []; let sum = 0, gross = null; const gut = (k, f, p) => { P[k] = { ...P[k], [f]: p }; sum += p; };
  for (const d of [C.addDays(t, -1), t]) {
    const s = tagStand(d), k = 'T' + d; if (!s.r.b) { if (d !== t) continue; P[k] = { b: s.b }; }
    for (const m of s.l) if (m.ok && s.r['p' + m.nr] === undefined) { gut(k, 'p' + m.nr, M.LOHN.T[m.nr] * s.f); txt.push(m.t); }
    if (s.r.f === undefined && s.E.some(e => e.a !== 'rest')) { const f = M.fund(mine(), d, M.hat(s.ev, 'schatz') || isBday(extras(mine()).bday, d)); if (f) { gut(k, 'f', f.p * s.f); gross = ['Unterwegs gefunden!', f.i, `Du hast ${f.t} entdeckt.`, f.p * s.f]; } }
    if (d === t && M.hat(s.ev, 'ich') && !s.r.a) { const o = offen(), x = M.ziehSammlung(o, rnd); P[k] = { ...P[k], a: 1 }; if (x) { P.G = { [x.id]: t }; gross = ['Alles Gute zum Geburtstag!', '🎁', `Dein Geschenk: ${{ skin: 'das Fell', fx: 'der Effekt', titel: 'der Titel' }[x.k]} „${x.t}“ für deine Sammlung.`, 0]; } }
  }
  const w = C.weekOf(t); for (const v of [C.addDays(w, -7), w]) {
    const s = wocheStand(v), k = 'W' + v; if (!s.r.b) { if (v !== w) continue; P[k] = { b: s.b }; }
    for (const m of s.l) if (m.ok && s.r['p' + m.nr] === undefined) { gut(k, 'p' + m.nr, M.LOHN.W[m.nr]); txt.push(m.t); }
    if (s.r.g === undefined && kreisDa()) { const B = feind(v); if (B.ok && B.ich) { gut(k, 'g', M.LOHN.G); gross = [`${B.t} besiegt!`, B.i, B.P.length > 1 ? `Zusammen habt ihr ${B.hp} Lebenspunkte geschafft.` : 'Das hast du ganz allein geschafft.', M.LOHN.G]; } }
  }
  const j = JSON.stringify(P); if (j !== '{}' && sent.mi !== j) {
    sent.mi = j; saveM(P).catch(e => console.warn(e && e.code));
    if (gross && !isOpen()) { confetti([gross[1], '🪙']); open(gross[0], `<div class="mid won"><span class="e" style="font-size:72px">${gross[1]}</span><p>${gross[2]}</p>${gross[3] ? `<p class="coin">🪙 +${gross[3]} Taler</p>` : ''}${txt.length ? `<p class="mute">Dazu ${txt.length === 1 ? 'eine Mission' : `${txt.length} Missionen`} geschafft: +${sum - gross[3]} Taler</p>` : ''}</div><button class="btn wide" data-act="close">Weiter</button>`); } else if (sum) toast(`${txt.length === 1 ? 'Mission geschafft' : txt.length ? `${txt.length} Missionen geschafft` : 'Unterwegs etwas gefunden'}: +${sum} Taler`);
    return;
  }
  if (bannerTick()) return;
  const A = mi().L; if (isOpen() || !laufAktiv(A)) return; const q = M.lauf(A.h[A.i]), da = M.laufPasst(A, ever()); if (!da.length) return;
  if (da.some(e => q.ok(e))) return laufZahl(A); if (q.ehre && sent.ehre !== da.at(-1).id && parseInt(da.at(-1).id.slice(1, 9), 36) >= A.ts) { sent.ehre = da.at(-1).id; laufSheet(); }
}
/* eigenen Stand melden und fertige Challenges abrechnen */
const sent = {}; let busyTick = false;
function tick() {
  if (!S.ready || busyTick) return; busyTick = true;
  try {
    const t = C.today(), loaded = y => S.Y[mine() + y] !== undefined, srt = d => JSON.stringify(Object.entries(d).sort());
    for (const g of teams()) {
      const me = g.p[mine()]; if (!me || t < g.start || t > C.addDays(g.ende, 6) || !allYears().every(loaded)) continue;
      const q = partOf(g), late = t > g.ende && me.s <= g.ende; if (srt(q.d) === srt(me.d) && q.f === me.f && q.n === me.n && q.i === me.i && !late) continue;
      const k = JSON.stringify(q); if (sent[g.id] === k) continue; sent[g.id] = k; DB.syncGroup(g.id, q).catch(e => console.warn(e && e.code));
    }
    if (S.XL && allYears().every(loaded)) {                                // Stufe für Freunde sichtbar machen, Aufstieg feiern
      const nr = bal().level.nr, alt = extras(mine()).lvl;
      if (nr !== alt && !(nr > alt && alt && isOpen()) && sent.lvl !== nr) { sent.lvl = nr; DB.saveExtras({ an: { tn: { _lvl: nr } } }).catch(e => console.warn(e && e.code)); if (alt && nr > alt) { confetti(['⭐']); levelSheet(nr, true); } }
    }
    if (S.XL && allYears().every(loaded)) { if (!zustimmung()) missionTick(); vitrineTick(); }
    if (S.XL && !isOpen()) for (const g of teams()) {
      if (!g.p[mine()] || !g.j.settled || extras(mine()).siege[g.id] || sent['x' + g.id]) continue; sent['x' + g.id] = 1;
      const m = T.MODES[g.art].m, w = g.j.win.includes(mine()), v = (g.j.rank.find(x => x.u === mine()) || {}).v, q = T.info(g.vor), p = w ? (T.MODES[g.art].a ? A.lohn(extras(mine()).siege, g.j.done) : T.worth(g)) : !m && !(q && q.nix) && v > 0 ? 10 : 0;
      DB.saveExtras({ siege: { [g.id]: { t: g.titel, a: g.art, d: g.j.done || g.ende, w, p } } }).catch(e => console.warn(e && e.code));
      if (w) { confetti([gIcon(g)]); open(m ? 'Gemeinsam geschafft!' : g.j.win.length > 1 ? 'Unentschieden, beide gewinnen!' : 'Du hast gewonnen!', `<div class="mid won">${L.medal({ i: m ? '🤝' : '⚔️', tone: p >= 80 ? 'gold' : p >= 40 ? 'silber' : 'bronze', k: 'team' }, 130)}<h3>${esc(g.titel)}</h3>${p ? `<p class="coin">🪙 +${p} Taler</p>` : '<p class="mute">Die Taler für heute habt ihr schon, der Ruhm bleibt.</p>'}</div>${gBars(g)}<button class="btn wide" data-act="close">Weiter</button>`); } else toast(`„${g.titel}“ ist beendet.${p ? ` Du bekommst ${p} Taler.` : ''}`);
      break;
    }
  } finally { busyTick = false; }
}

/* ---------- Offizielle Läufe ---------- */
const rCard = (x, extra = '') => { const n = C.diffDays(C.today(), x.d); return `<span class="cal-d"><b>${+x.d.slice(8)}</b>${MONTHS[+x.d.slice(5, 7) - 1].slice(0, 3)}</span><span class="g"><b>${esc(x.n)}</b><span class="mute">${fmt2(x.k)} km${x.o ? ' · ' + esc(x.o) : ''}${extra}</span></span>${n >= 0 && !x.ok ? `<span class="num" style="font-size:15px">${inDays(n, '')}</span>` : ''}`; };
function raceView() {
  const R = extras(mine()).races, t = C.today(), next = R.filter(x => !x.ok && x.d >= t), due = R.filter(x => !x.ok && x.d < t), done = R.filter(x => x.ok).reverse(), has = (n, d) => R.some(x => x.n === n && (!d || x.d === d));
  const fr = okFriends().flatMap(u => extras(u).races.filter(x => !x.ok && x.d >= t && !has(x.n, x.d)).map(x => ({ u, x }))).sort((a, b) => (a.x.d < b.x.d ? -1 : 1)).slice(0, 8), reg = L.REGION.map((x, i) => ({ ...x, idx: i, ...(x.d && x.d < t && { d: '', x: `meist im ${MONTHS[+x.d.slice(5, 7) - 1]}` }) })).filter(x => !has(x.n, x.d) && !next.some(q => q.n === x.n));
  return `${R.length ? '' : '<div class="card mid"><p>Trag Stadtläufe und andere Veranstaltungen ein. Für jeden geschafften Lauf gibt es eine Medaille.</p></div>'}
  ${due.length ? `<h2>Wie ist es gelaufen?</h2><div class="card">${due.map(x => `<div class="li">${rCard(x)}<button class="btn small" data-rres="${x.id}">Ergebnis</button></div>`).join('')}</div>` : ''}
  ${next.length ? `<h2>Deine nächsten Läufe</h2><div class="card">${next.map(x => `<button class="li" data-race="${x.id}">${rCard(x, x.z ? ` · Ziel ${C.dur(x.z)}` : '')}</button>`).join('')}</div>` : ''}
  ${fr.length ? `<h2>Hier starten deine Freunde</h2><div class="card">${fr.map(({ u, x }) => `<div class="li">${rCard({ ...x, ok: true }, ' · ' + esc(prof(u).name))}<button class="btn sec small" data-rcopy="${u}|${x.id}">Auch dabei</button></div>`).join('')}</div>` : ''}
  ${done.length ? `<h2>Geschafft</h2><div class="medals">${done.map(x => medalTile(bal().medals.find(m => m.race === x.id))).join('')}</div>` : ''}
  <button class="btn wide" data-act="race" style="margin-top:16px">Lauf eintragen</button>
  ${reg.length ? `<div class="card folds" style="margin-top:20px">${fold('reg', 'Vorschläge aus der Region', `${reg.map(x => `<button class="li" data-radd="${x.idx}"><span class="cal-d">${x.d ? `<b>${+x.d.slice(8)}</b>${MONTHS[+x.d.slice(5, 7) - 1].slice(0, 3)}` : '<b>?</b>Termin'}</span><span class="g"><b>${x.n}</b><span class="mute">${x.o}${x.d ? ' · ' + x.d.slice(0, 4) : ' · ' + x.x}</span></span><span class="num" style="font-size:22px">+</span></button>`).join('')}<p class="mute" style="margin-top:8px">Termine ohne Gewähr, Stand Dezember 2026. Prüfe sie vor der Anmeldung beim Veranstalter.</p>`, reg.length)}</div>` : ''}`;
}
let RC = null;
const hms = s => ({ h: s >= 3600 ? Math.floor(s / 3600) : '', m: s ? Math.floor(s % 3600 / 60) : '', s: s ? s % 60 : '' }), timeIn = (v, t) => `<div><b style="font-size:14px">${t}</b><div class="three" style="margin-top:4px"><label>Std.<input name="h" inputmode="numeric" value="${v.h}"></label><label>Min.<input name="m" inputmode="numeric" value="${v.m}"></label><label>Sek.<input name="s" inputmode="numeric" value="${v.s}"></label></div></div>`;
function raceSheet(x) {
  RC = x && x.id ? x : { ...(x || {}), id: 'r' + nid(), neu: true };
  open(RC.neu ? 'Lauf eintragen' : 'Lauf bearbeiten', `<form class="stack" data-form="race" novalidate><label>Name<input name="n" maxlength="60" required value="${esc(RC.n || '')}" placeholder="z. B. Stadtlauf" list="rl"></label><datalist id="rl">${L.REGION.map(q => `<option value="${q.n}">`).join('')}</datalist><label>Datum<input type="date" name="d" required value="${RC.d || ''}" min="2026-01-01"></label><label>Ort (optional)<input name="o" maxlength="40" value="${esc(RC.o || '')}"></label><div><label>Strecke in km<input name="k" inputmode="decimal" required value="${RC.k ? String(RC.k).replace('.', ',') : ''}"></label><div class="chips" style="padding:8px 0 0">${[['5', 5], ['10', 10], ['Halbmarathon', 21.1], ['Marathon', 42.2]].map(([t, k]) => `<button type="button" class="chip" data-km="${k}">${t}</button>`).join('')}</div></div>${timeIn(hms(RC.z || 0), 'Zielzeit (optional)')}<label>Startnummer (optional)<input name="nr" maxlength="12" value="${esc(RC.nr || '')}"></label><p class="err" role="alert"></p><button class="btn wide">Speichern</button>${RC.neu ? '' : `${RC.d <= C.today() ? `<button type="button" class="btn sec wide" data-rres="${RC.id}">${RC.ok ? 'Ergebnis ändern' : 'Ergebnis eintragen'}</button>` : ''}<button type="button" class="btn warn wide" data-rdel="${RC.id}">Lauf löschen</button>`}</form>`);
}
function resultSheet(id) {
  const x = extras(mine()).races.find(q => q.id === id); if (!x) return; RC = x; const e = !x.s && year(mine(), +x.d.slice(0, 4)).list.find(q => q.d === x.d && q.a === 'run' && q.s);
  open(esc(x.n), `<form class="stack" data-form="result" novalidate><p>Glückwunsch zum Zieleinlauf! Der Lauf kommt auch gleich in deinen Kalender.</p>${timeIn(hms(x.s || (e ? e.s : 0)), 'Deine Zeit')}<label>Platzierung (optional)<input name="pl" maxlength="20" value="${esc(x.pl)}" placeholder="z. B. 42 von 310"></label><p class="err" role="alert"></p><button class="btn wide">Medaille abholen</button></form>`);
}
function saveRace(f) {
  const err = $('.err', f), n = f.n.value.trim(), d = f.d.value, k = Math.round(num(f.k.value) * 100) / 100, z = secs(f);
  if (!n) return (err.textContent = 'Wie heißt der Lauf?'); if (!C.validDate(d) || d < '2026-01-01') return (err.textContent = 'Bitte wähle ein gültiges Datum.'); if (!k || k > 300) return (err.textContent = 'Bitte gib die Strecke in Kilometern ein.'); if (z >= 172800) return (err.textContent = 'Bitte prüfe die Zielzeit.');
  DB.saveExtras({ races: { [RC.id]: { n, d, o: f.o.value.trim(), k, z, nr: f.nr.value.trim(), s: RC.s || 0, pl: RC.pl || '', ok: RC.ok === true } } }).catch(e => toast(say(e)));
  close(); toast(d >= C.today() ? `Eingetragen. Noch ${C.diffDays(C.today(), d)} Tage!` : 'Eingetragen. Jetzt fehlt noch dein Ergebnis.');
}
function saveResult(f) {
  const x = RC, s = secs(f), v = s ? x.k / s * 3600 : 0, y = +x.d.slice(0, 4), first = !x.ok; if (v > 26 || s >= 172800) return ($('.err', f).textContent = 'Bitte prüfe deine Zeit.');
  DB.saveExtras({ races: { [x.id]: { s, pl: f.pl.value.trim(), ok: true } } }).catch(e => toast(say(e)));
  const old = year(mine(), y).list.find(e => e.d === x.d && e.a === 'run' && Math.abs(e.k - x.k) / x.k < .15), q = [...new Set([...((old && old.q) || []), 'event'])], e = { d: x.d, a: 'run', k: old ? old.k : x.k, q }; if (s) e.s = s; else if (old && old.s) e.s = old.s; if (old && old.t) e.t = old.t; if (old && old.w) e.w = old.w;
  DB.saveEntry(y, old ? old.id : nid(), e).catch(er => toast(say(er))); close();
  if (first) { confetti(['🏅', '🎉']); open('Im Ziel!', `<div class="mid won">${L.medal({ i: fmt(x.k), tone: x.k >= 21 ? 'gold' : x.k >= 10 ? 'silber' : 'bronze', k: 'lauf' }, 150)}<h3>${esc(x.n)}</h3><p>${fmt2(x.k)} km${s ? ` in ${C.dur(s)}, Pace ${C.dur(s / x.k)} min/km` : ''}</p>${s && x.z ? `<p>${s <= x.z ? `Zielzeit geschafft, ${C.dur(x.z - s)} schneller!` : `${C.dur(s - x.z)} über deiner Zielzeit. Nächstes Mal!`}</p>` : ''}<p class="coin">🪙 +${L.raceWorth(x.k)} Taler</p></div><button class="btn wide" data-act="close">Weiter</button>`); } else toast('Ergebnis gespeichert.');
}

/* ---------- Belohnungen ---------- */
function levelSheet(n, neu) {
  const b = bal(), [, t] = L.LEVEL[n - 1], [need, name] = L.STUFEN[n - 1], has = b.level.nr >= n;
  open(neu ? `Stufe ${n} erreicht!` : `Stufe ${n}: ${name}`, `<div class="mid ${neu ? 'won' : ''}" style="padding:26px 0 18px">${framed({ lv: n, z: extras(mine()).an.rahmen || '' }, face(mine()), 'huge', true)}</div><div class="mid"><h3>Levelrahmen ${t}</h3><p>${neu ? `Du bist jetzt ${name}. Dein neuer Rahmen ist schon angelegt.` : has ? (b.level.nr === n ? 'Das ist dein aktueller Rahmen. Beim nächsten Aufstieg wechselt er von selbst.' : 'Diese Stufe hast du schon hinter dir.') : `Du brauchst insgesamt ${C.fmt(need)} verdiente Taler. Es fehlen noch ${C.fmt(need - b.earned)}.`}</p></div><button class="btn wide" data-act="close">${neu ? 'Weiter' : 'Schließen'}</button>`);
}
const levelRow = b => `<div class="leiter lvs">${L.LEVEL.map(([, t], i) => { const n = i + 1, has = b.level.nr >= n; return `<button class="si ${has ? 'own' : 'lk'} ${b.level.nr === n ? 'on' : ''}" data-lvl="${n}"><span class="sp">${framed({ lv: n, z: '' }, face(mine()), 'mid2')}</span><b>${t}</b><small>${b.level.nr === n ? 'Deine Stufe' : has ? 'Erreicht' : `ab ${C.fmt(L.STUFEN[i][0])} 🪙`}</small></button>`; }).join('')}</div>`;
const medalTile = m => (m ? `<button class="mt" data-med="${m.id}">${L.medal(m)}<b>${esc(m.t)}</b></button>` : '');
const shopView = (x, big) => (x.k === 'rahmen' ? framed({ lv: big ? bal().level.nr : 0, z: x.id }, face(mine()), big ? 'huge' : 'mid2', big) : x.k === 'spur' ? `<span class="spv ${x.id}"></span>` : x.k === 'begl' ? petImg(x.id, !big) : x.k === 'titel' ? `<span class="ttl">${x.t}</span>` : `<img class="szp" src="${SC.picture('herbst')}" alt="" loading="lazy">`);
function shopItem(q, X, lvl) { const own = X.kauf[q.id], on = X.an[q.k] === q.id, lk = !own && L.locked(q, X, lvl); return `<button class="si ${on ? 'on' : ''} ${lk ? 'lk' : own ? 'own' : ''}" data-shop="${q.id}"><span class="sp">${shopView(q)}</span><b>${q.t}</b><small>${on ? 'Angelegt' : own ? 'Gehört dir' : lk ? '🔒 ' + lk : `🪙 ${q.p}`}</small></button>`; }
/* Begleiter */
const SPRUCH = { heute: ['Das hat Spaß gemacht!', 'Was für eine Runde!', 'Ich bin stolz auf uns.'], bereit: ['Wann geht es wieder los?', 'Ich habe die Schuhe schon gesehen.', 'Heute noch eine Runde?'], fern: ['Ich vermisse unsere Runden.', 'Eine kleine Runde reicht mir schon.', 'Kommst du mit raus?'] };
function petStage(id, big) {
  const P = bal().tiere[id] || { lvl: 1 }, l = ever().filter(e => e.a !== 'rest').at(-1), n = l ? C.diffDays(l.d, C.today()) : 99, m = n <= 0 ? 'heute' : n <= 3 ? 'bereit' : 'fern';
  return `<div class="stage ${big ? 'big' : ''}" style="background-image:url(${SC.picture(scene())})"><span class="say">${SPRUCH[m][new Date().getDate() % 3]}</span><button type="button" class="pet l${P.lvl}" data-pat="${id}" aria-label="${esc(petName(mine(), id))} streicheln">${petPic(mine(), id)}</button></div>`;
}
const petBar = P => { const a = L.TSTUFEN[P.lvl - 1], z = L.TSTUFEN[P.lvl]; return `<span class="bar" style="display:block;margin-top:5px"><i style="width:${z ? pct(P.xp - a, z - a) : 100}%;--c:var(--gold)"></i></span><span class="mute">${z ? `Noch ${fmt(z - P.xp)} km bis Stufe ${P.lvl + 1}` : 'Höchste Stufe erreicht'}</span>`; };
const perk = (q, l = 1) => `+${q.g * L.petFactor(l)} Taler ${q.x}`;
function petCard() { const id = extras(mine()).an.begl; if (!id) return '<div class="card"><p>Noch läuft niemand mit dir. Such dir unten einen Begleiter aus: Er sammelt mit dir Kilometer, steigt in sechs Stufen auf und findet Taler für dich.</p></div>'; const P = bal().tiere[id]; return `<div class="card">${petStage(id)}<div class="row" style="margin-top:12px"><span class="grow"><b class="num" style="font-size:20px">${esc(petName(mine(), id))}</b> <span class="mute">Stufe ${P.lvl}</span>${petBar(P)}</span><button class="btn small" data-pet="${id}">Ansehen</button></div></div>`; }
function petSheet(id) {
  const q = L.item(id), X = extras(mine()), P = bal().tiere[id], on = X.an.begl === id, fed = X.an.tf[id] && X.an.tf[id].d === C.today(), poor = bal().left < L.SNACK; if (!P) return shopSheet(id);
  open(esc(petName(mine(), id)), `${petStage(id, true)}<div><b>${q.t}, Stufe ${P.lvl} von 6</b>${petBar(P)}</div><table><tbody><tr><td>Zusammen unterwegs</td><td>${fmt(P.km)} km</td></tr><tr><td>Gemeinsame Runden</td><td>${P.n}</td></tr><tr><td>Für dich gefunden</td><td>🪙 ${P.taler}</td></tr></tbody></table><p><b>Vorteil:</b> ${perk(q, P.lvl)}. ${P.lvl < 3 ? 'Ab Stufe 3 doppelt, ab Stufe 5 dreifach.' : P.lvl < 5 ? 'Ab Stufe 5 dreifach.' : ''}</p>
  ${on ? `<button class="btn wide" data-snack="${id}" ${fed || poor ? 'disabled' : ''}>${fed ? 'Heute schon satt' : `Leckerli geben (${L.SNACK} Taler, bringt so viel wie 5 km)`}</button>` : ''}<button class="btn sec wide" data-mi="album" data-v="${id}">Fell und Effekt ändern</button><form class="row" data-form="pet"><input type="hidden" name="id" value="${id}"><input class="grow" name="n" maxlength="16" value="${esc(X.an.tn[id] || '')}" placeholder="Gib mir einen Namen" aria-label="Name" style="width:auto"><button class="btn sec">Umbenennen</button></form><button class="btn sec wide" data-wear="${on ? '' : id}" data-k="begl">${on ? 'Zu Hause lassen' : 'Mitnehmen'}</button><p class="mute">Kilometer zählen für den, der gerade mitläuft. Rad zählt zu 30 %.</p>`);
}
function editMe() {
  const p = prof(mine()), bd = extras(mine()).bday;
  open('Profil bearbeiten', `<div class="row">${ava(mine(), 'big')}<div class="grow row"><label class="btn small sec file">Foto wählen<input type="file" id="pic" accept="image/*"></label>${p.pic ? '<button class="btn sec small" data-act="nopic">Entfernen</button>' : ''}</div></div>
  <form class="stack" data-form="profile"><label>Name<input name="name" maxlength="24" required value="${esc(p.name)}"></label><div><b style="font-size:14px">Icon</b>${iconGrid(p.icon)}</div><div class="fest"><button class="btn wide">Speichern</button></div></form>
  <div><b style="font-size:14px">Geburtstag (freiwillig, ohne Jahr)</b><div class="row" style="margin-top:4px;flex-wrap:nowrap"><select id="bd" aria-label="Tag"><option value="">Tag</option>${Array.from({ length: 31 }, (_, i) => `<option ${+bd.slice(3) === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select><select id="bm" aria-label="Monat"><option value="">Monat</option>${MONTHS.map((m, i) => `<option value="${i + 1}" ${+bd.slice(0, 2) === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select></div></div>`);
}
/* Laden: eigene Seite, von überall über den Taler-Knopf oben erreichbar */
V.laden = () => {
  const b = bal(), X = extras(mine()), lv = b.level.nr, k = L.RUBRIK[S.shop] || ['banner', 'kisten'].includes(S.shop) ? S.shop : 'begl', x = L.RUBRIK[k] ? L.RUBRIK[k][1] : '';
  const R = k === 'banner' ? bannerSeite() : k === 'kisten' ? kistenSeite() : L.REIHEN[k] ? L.REIHEN[k].map(([n, q]) => `<div class="rh"><b>${n}</b><span class="mute">${q.filter(i => X.kauf[i[0]]).length} von ${q.length}</span></div><div class="leiter">${q.map(i => shopItem(L.item(i[0]), X, lv)).join('')}</div>`).join('') : `<div class="shop ${k}">${L.LADEN.filter(q => q.k === k || (k === 'titel' && q.k === 'extra')).map(q => shopItem(q, X, lv)).join('')}</div>`;
  return `<h1>Laden</h1>
  ${seg('shop', [['begl', 'Begleiter'], ['rahmen', 'Rahmen'], ['spur', 'Spuren'], ['titel', 'Titel'], ['banner', 'Banner'], ['kisten', 'Kisten']], 'eng sechs')}
  ${k === 'kisten' ? '' : `<button class="card row sammel kwerb" data-mi="kshop"><span class="g"><b>Kisten</b><span class="mute">Titel, Banner, Felle, Taler oder alles gemischt</span></span><span class="kreihe">${['titel2', 'taler2', 'mix2'].map(q => kBild(q)).join('')}</span></button>`}
  ${k === 'begl' ? `<div style="margin-top:14px">${petCard()}</div>` : ''}${x ? `<p class="mute" style="margin-top:14px">${x}</p>` : '<p style="margin-top:14px"></p>'}${R}
  <div class="card folds" style="margin-top:20px">${fold('taler', 'So bekommst du Taler', `<table><tbody>${Object.entries(b.src).map(([k, v]) => `<tr><td>${k}</td><td>${C.fmt(v)}</td></tr>`).join('')}${mi().ein ? `<tr><td>Aus Kisten und Garten</td><td>${C.fmt(mi().ein)}</td></tr>` : ''}<tr><td>Ausgegeben</td><td>−${C.fmt(b.spent)}</td></tr></tbody></table><p class="mute" style="padding:10px 0">Missionen bringen jeden Tag und jede Woche Taler. Challenges bringen 10 bis 60 Taler, jeder aktive Tag 2, offizielle Läufe je nach Strecke ab 20. Deine Stufe richtet sich nach allem, was du je verdient hast. Ausgeben kostet dich keine Stufe.</p>`)}</div>
`;
};
function shopSheet(id) {
  const q = L.item(id), X = extras(mine()), b = bal(), own = X.kauf[id], on = X.an[q.k] === id, lk = !own && L.locked(q, X, b.level.nr); if (own && q.k === 'begl') return petSheet(id);
  const W = Math.min(560, innerWidth) - 36, demo = ['rahmen', 'spur', 'begl'].includes(q.k) ? SC.hero(scene(), W, { me: { p: .62, ...look({ [q.k]: id }) }, plan: null, label: 'Anprobe' }, 210) : `<div class="mid" style="padding:14px 0"><span class="sp big">${shopView(q, true)}</span></div>`;
  open(q.t, `${q.k === 'rahmen' ? `<div class="mid" style="padding:22px 0 10px">${shopView(q, true)}</div>` : ''}<div class="demo">${demo}</div><p>${q.k === 'extra' ? 'Such dir aus, welche Landschaft auf deiner Startseite bleibt. An deinem Geburtstag gibt es trotzdem Kuchen.' : q.k === 'begl' ? `<b>Vorteil:</b> ${perk(q)}. Der Vorteil wächst mit der Stufe deines Begleiters.` : L.RUBRIK[q.k][1]}</p>${own ? (q.k === 'extra' ? `<div class="chips"><button class="chip" data-szene="" aria-pressed="${!X.an.szene}">Automatisch</button>${SC.SCENES.map(k => `<button class="chip" data-szene="${k}" aria-pressed="${X.an.szene === k}">${SC.sceneName(k)}</button>`).join('')}</div>` : `<button class="btn wide" data-wear="${on ? '' : id}" data-k="${q.k}">${on ? 'Ablegen' : 'Anlegen'}</button>`) : lk ? `<button class="btn wide" disabled>🔒 ${q.v && !X.kauf[q.v] ? `Kaufe zuerst „${L.item(q.v).t}“` : `Ab deiner Stufe ${q.ab}, du bist auf Stufe ${b.level.nr}`}</button><p class="mute mid">Kostet dann ${q.p} Taler.</p>` : b.left >= q.p ? `<button class="btn wide" data-buy="${id}">${q.v ? 'Aufsteigen' : 'Kaufen'} für ${q.p} Taler</button><p class="mute mid">Du hast ${C.fmt(b.left)} Taler.</p>` : `<button class="btn wide" disabled>Dir fehlen noch ${C.fmt(q.p - b.left)} Taler</button>`}`);
  SC.start($('#sheet canvas'), true);
}
function pat(b) {                                                          // streicheln
  zaehl('st');
  if (calm()) return; const im = $('img', b), id = b.dataset.pat || b.dataset.pet; if (im && !b.dataset.j) { const s = im.src; b.dataset.j = 1; im.src = `tiere/${id}-j.webp`; setTimeout(() => { im.src = s; delete b.dataset.j; }, 1900); }
  for (let i = 0; i < 5; i++) { const h = document.createElement('i'); h.className = 'herz'; h.textContent = ['❤️', '💛', '✨'][i % 3]; h.style.cssText = `left:${25 + Math.random() * 50}%;--dx:${Math.random() * 50 - 25}px;animation-delay:${i * .09}s`; b.append(h); setTimeout(() => h.remove(), 1600); }
}
const wearPet = id => ({ begl: id, tl: { [C.today()]: id } });
/* Start: was gerade ansteht */
function forYou() {
  const X = extras(mine()), t = C.today(), o = [];
  invited().forEach(g => o.push(gInvite(g)));
  const due = X.races.find(x => !x.ok && x.d <= t), nx = X.races.find(x => !x.ok && x.d > t && C.diffDays(t, x.d) <= 90);
  const L = []; if (due) L.push(`<div class="card"><div class="li">${rCard(due)}<button class="btn small" data-rres="${due.id}">Ergebnis</button></div></div>`); if (nx) L.push(`<div class="card"><button class="li" data-race="${nx.id}">${rCard(nx)}</button></div>`);
  teams().filter(g => g.p[mine()] && !g.j.settled).slice(0, 2).forEach(g => o.push(gCard(g)));
  const teil = (l, k) => (l.length ? `${k}<div class="stack">${l.join('')}</div>` : '');
  return teil(o, kopf('Mit Freunden', '', 'Einladungen, gemeinsame Aufgaben und Duelle.')) + teil(L, kopf('Offizielle Läufe', '', 'Veranstaltungen, die du dir eingetragen hast.'));
}

/* ---------- Anmeldung ---------- */
let mode = 'login', pick = '👟';
function authView() {
  const reg = mode === 'register', res = mode === 'reset';
  alt = {}; $('#top').innerHTML = '<span class="brand">Laufjahr</span>'; $('#nav').hidden = true;
  $('#main').innerHTML = `<div class="auth"><h1>${reg ? 'Konto erstellen' : res ? 'Passwort vergessen' : 'Willkommen zurück'}</h1><p style="margin-top:6px">${reg ? 'Dein Sportjahr mit 200 Challenges, gemeinsam mit Freunden. Du brauchst dafür eine Einladung.' : res ? 'Wir schicken dir einen Link zum Zurücksetzen.' : 'Dein Sportjahr mit 200 Challenges, gemeinsam mit Freunden.'}</p>
  <form data-form="auth"><label>E-Mail<input type="email" name="mail" autocomplete="email" required></label>${res ? '' : `<label>Passwort${reg ? ' (mindestens 10 Zeichen)' : ''}<input type="password" name="pw" autocomplete="${reg ? 'new-password' : 'current-password'}" ${reg ? 'minlength="10"' : ''} required></label>`}<p class="err" role="alert"></p><button class="btn wide">${reg ? 'Konto erstellen' : res ? 'Link schicken' : 'Anmelden'}</button></form>
  ${res ? '' : '<div class="or">oder</div><button class="btn sec wide" data-act="google">Mit Google anmelden</button>'}
  <div class="row" style="justify-content:space-between;margin-top:14px"><button class="link" data-mode="${reg || res ? 'login' : 'register'}">${reg || res ? 'Zur Anmeldung' : 'Neu hier? Konto erstellen'}</button>${reg || res ? '' : '<button class="link" data-mode="reset">Passwort vergessen</button>'}</div>${reg ? '<p class="mute" style="margin-top:10px">Mit dem Konto speichert Google deine E-Mail-Adresse und dein Passwort. Den Rest entscheidest du im nächsten Schritt.</p>' : ''}${RE.links()}</div>`;
}
function joinView(onlyProfile) {
  alt = {}; $('#top').innerHTML = '<span class="brand">Laufjahr</span><button class="btn sec small" data-act="logout">Abmelden</button>'; $('#nav').hidden = true;
  $('#main').innerHTML = `<div class="auth"><h1>Fast geschafft</h1><p style="margin-top:6px">Wie sollen dich deine Freunde sehen?</p><form data-form="${onlyProfile ? 'first' : 'join'}">${onlyProfile ? '' : `<label>Einladungscode<input name="inv" required autocomplete="off" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX-XXXX" value="${link.e ? pretty(link.e) : ''}"></label>`}<label>Dein Name<input name="name" maxlength="24" required autocomplete="nickname"></label><div><b style="font-size:14px">Dein Icon</b>${iconGrid(pick)}</div>${RE.haken()}<p class="err" role="alert"></p><div class="fest"><button class="btn wide">Los geht’s</button></div></form>${RE.links()}</div>`;
}

/* ---------- Rahmen ---------- */
const NAV = [['start', 'Start', '<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>'], ['kalender', 'Kalender', '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'], ['statistik', 'Statistik', '<path d="M4 20V11M10 20V4M16 20v-6M21 20H3"/>'], ['challenges', 'Challenges', '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5"/>'], ['freunde', 'Freunde', '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7s7 3 7 7M16 4.500a4 4 0 0 1 0 7M18 14.500c2.500.8 4 3.200 4 6.500"/>']];
/* leise = durch neue Daten ausgelöst: nur anfassen, was sich geändert hat, sonst flackern Bilder und Emojis */
let alt = {};
function setze(sel, html, leise) { if (leise && alt[sel] === html && $(sel).childElementCount) return false; alt[sel] = html; $(sel).innerHTML = html; return true; }
function render(leise = false) {
  if (!S.ready) return; auFrisch();
  if (isOpen() || (document.activeElement && $('#main').contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) { dirty = true; return; }
  dirty = false;
  const req = S.friends.filter(f => f.status !== 'ok' && f.from !== mine()).length, gi = invited().length, ys = allYears().reverse();
  setze('#top', `<span class="brand">Laufjahr</span>${ys.length > 1 && (['kalender', 'challenges', 'freunde', 'freund'].includes(S.tab) || S.year !== thisYear()) ? `<select id="year" aria-label="Jahr">${ys.map(y => `<option ${y === S.year ? 'selected' : ''}>${y}</option>`).join('')}</select>` : ''}<button class="tal" data-tab="laden" aria-label="Zum Laden, du hast ${C.fmt(bal().left)} Taler" ${S.tab === 'laden' ? 'aria-current="page"' : ''}><span class="marki" aria-hidden="true"></span><b>Laden</b><span>🪙 ${C.fmt(bal().left)}</span></button><button class="avb" data-tab="profil" aria-label="Dein Profil">${ava(mine())}${neuKomm() ? `<span class="badge">${neuKomm()}</span>` : ''}</button>`, leise);
  $('#nav').hidden = false;
  setze('#nav', NAV.map(n => `<button data-tab="${n[0]}" ${S.tab === n[0] || (n[0] === 'freunde' && S.tab === 'freund' && S.fu !== mine()) ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${n[2]}</svg>${n[1]}${n[0] === 'freunde' && req ? `<span class="badge">${req}</span>` : n[0] === 'challenges' && gi ? `<span class="badge">${gi}</span>` : ''}</button>`).join('') + '<button class="plus" data-act="add" aria-label="Aktivität eintragen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>', leise);
  const sl = [...document.querySelectorAll('#main .leiter')].map(x => x.scrollLeft);
  const sc = [...document.querySelectorAll('#main .seg')].map(x => x.scrollLeft);
  const view = [S.tab, S.per, S.act, S.at, S.month, S.year, S.cmpA, S.cmpT, S.ct, S.shop, S.fu, S.ft, S.fbf].join(), fresh = view !== shown, page = S.tab !== shown.split(',')[0]; shown = view;
  const html = V[S.tab](); if (leise && !fresh && alt['#main'] === html && $('#main').childElementCount) { setTimeout(tick, 30); return; }
  $('#main').className = fresh ? 'fresh' + (page ? ' page' : '') : ''; clearTimeout(fT); if (fresh) fT = setTimeout(() => { $('#main').className = ''; }, 1500);
  const entwurf = !fresh && $('.kform textarea') ? $('.kform textarea').value : '';
  setze('#main', html); if (entwurf && $('.kform textarea')) $('.kform textarea').value = entwurf; if (fresh) countUp(); SC.start($('#main .hero canvas')); beleben(); setTimeout(tick, 30);
  document.querySelectorAll('#main .seg').forEach((x, i) => { x.scrollLeft = sc[i] || 0; });
  document.querySelectorAll('#main .leiter').forEach((x, i) => { const own = [...x.querySelectorAll('.own')].at(-1); x.scrollLeft = sl.length ? sl[i] : own ? own.offsetLeft - x.offsetLeft - 60 : 0; });
  if (S.tab === 'profil' && S.role === 'admin') listInvites();
  verlauf();
}
let fT; let shown = '';
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function countUp() {                                                        // Kennzahlen zählen beim Öffnen hoch
  if (calm()) return; const l = [...document.querySelectorAll('.trio b,.quad b')].filter(b => /^[\d.]+(,\d)?$/.test(b.textContent)).map(b => ({ b, end: b.textContent, v: parseFloat(b.textContent.replace(/\./g, '').replace(',', '.')) })), t0 = performance.now();
  const go = t => { const q = Math.min(1, (t - t0) / 700), k = 1 - (1 - q) ** 3; l.forEach(o => { o.b.textContent = q < 1 ? (o.end.includes(',') ? fmt(o.v * k) : Math.round(o.v * k).toLocaleString('de-DE')) : o.end; }); if (q < 1) requestAnimationFrame(go); }; requestAnimationFrame(go);
}
let rT; const later = () => { clearTimeout(rT); rT = setTimeout(() => render(true), 60); };
async function listInvites() {
  try { const l = await DB.invites(), b = $('#inv'); if (!b) return; b.innerHTML = l.sort((x, y) => y.exp - x.exp).map(i => `<div class="li"><span class="g"><b>${esc(i.note || 'Ohne Namen')}</b><span class="mute">${i.used ? 'eingelöst' : i.exp < Date.now() ? 'abgelaufen' : 'offen bis ' + new Date(i.exp).toLocaleDateString('de-DE')}</span></span>${i.used ? '' : `${i.exp > Date.now() ? `<button class="btn small" data-sinv="${i.code}">Teilen</button>` : ''}<button class="btn sec small" data-dinv="${i.code}">Löschen</button>`}</div>`).join(''); } catch (e) { say(e); }
}
/* Der Freundescode kommt nur auf ausdrücklichen Wunsch in den Link: Eingeladene muss man nicht kennen */
const inviteUrl = c => `${home()}#einladung=${c}${$('#mitcode')?.checked ? `&freund=${prof(mine()).code}` : ''}`;
const INVITE = `Mach mit bei Laufjahr!

1. Öffne den Link in Safari (Android: Chrome) und erstelle dein Konto. Dein Einladungscode ist schon eingetragen.
2. Tippe auf „Teilen“ und dann auf „Zum Home-Bildschirm“ (Android: Menü, „App installieren“).
3. Öffne Laufjahr dort und melde dich an.

Der Link gilt nur für dich, einmal und 14 Tage lang:`;
const inviteForm = () => `<form class="row" data-form="invite"><input class="grow" name="note" maxlength="40" placeholder="Für wen? (nur du siehst das)" aria-label="Für wen" style="width:auto"><button class="btn">Einladung erstellen</button></form>`;
function shareInvite(c, note) { open(note ? `Einladung für ${esc(note)}` : 'Einladung', `<div class="stack"><p>Mit diesem Link kann eine Person ein Konto erstellen. Dein Freundescode ist nur dabei, wenn du es ankreuzt.</p><label class="hak"><input type="checkbox" id="mitcode"><span>Freundescode mitschicken. Du bekommst dann nach der Anmeldung automatisch eine Freundschaftsanfrage.</span></label><button class="btn wide" data-send="${c}">Link verschicken</button><button class="btn sec wide" data-copy="${c}">Link kopieren</button><p class="mute">Falls jemand den Code eintippen möchte: <b class="num" style="white-space:nowrap;user-select:all">${pretty(c)}</b></p><p class="mute">Jede Person braucht eine eigene Einladung.</p></div>`); }

/* ---------- Live-Verbindungen ---------- */
const stopAll = () => { Object.values(subs).forEach(f => f()); subs = {}; };
const vierWochen = () => C.addDays(C.weekOf(C.today()), -35);
function watch(u) {
  const alt = +vierWochen().slice(0, 4), ys = S.year === thisYear() && alt < S.year ? [S.year, alt] : [S.year], ks = ys.map(y => 'y' + u + y);          // im Januar auch das alte Jahr, für den Wochengegner
  for (const x of Object.keys(subs)) if (x.startsWith('y' + u) && !ks.includes(x)) { subs[x](); delete subs[x]; }
  ys.forEach((y, i) => { if (!subs[ks[i]]) subs[ks[i]] = DB.watchYear(u, y, d => { S.Y[u + y] = d; later(); }, () => { S.Y[u + y] = null; later(); }); });
}
function sync() {
  const ids = S.friends.map(f => f.other), ok = okFriends();
  for (const y of allYears()) if (!subs['h' + y]) subs['h' + y] = DB.watchYear(mine(), y, (d, cached) => { if (!d && cached) return; S.Y[mine() + y] = d; later(); }, () => {});
  /* Freunde: der freigegebene Auszug; nur bei älteren App-Versionen ohne Auszug die Zusatzdaten */
  const alt = u => { if (!subs['x' + u]) subs['x' + u] = DB.watchExtras(u, x => { if (!S.VW[u]) { S.XF[u] = x; later(); } }); };
  for (const u of ok) if (!subs['v' + u]) subs['v' + u] = DB.watchVitrine(u, (v, cached) => { if (!v) { if (!cached) alt(u); return; } S.XF[u] = v.x; S.VW[u] = v.w || {}; S.VS[u] = v.s && typeof v.s === 'object' ? v.s : {}; later(); }, () => alt(u));
  for (const u of ids) if (!subs['p' + u]) subs['p' + u] = DB.watchProfile(u, p => { S.P[u] = p; later(); });
  ok.forEach(watch);
  for (const k of Object.keys(subs)) { const u = ['p', 'x', 'v', 'k'].includes(k[0]) ? k.slice(1) : k[0] === 'y' ? k.slice(1, -4) : null; if (!u || u === mine()) continue; if (k[0] === 'p' ? !ids.includes(u) : !ok.includes(u)) { subs[k](); delete subs[k]; if (k[0] === 'y') delete S.Y[u + k.slice(-4)]; if (k[0] === 'x' || k[0] === 'v') { delete S.XF[u]; delete S.VW[u]; delete S.VS[u]; } } }
}
async function enter() {
  let m; try { m = await DB.member(); } catch (e) { $('#main').innerHTML = `<p class="load">${say(e)}<br><button class="btn sec" data-act="reload" style="margin-top:14px">Neu laden</button></p>`; return; }
  if (!m) return joinView();
  S.role = m.role; stopAll();
  subs.me = DB.watchProfile(mine(), (p, cached) => { if (!p) { if (!cached) { S.ready = false; joinView(true); } return; } S.me = p; const first = !S.ready; S.ready = true; first ? render() : later(); if (first && link.f) addFriend(link.f, true); });
  subs.ex = DB.watchExtras(mine(), (x, cached) => { if (!x && cached) return; S.X = x; S.XL = true; later(); });
  S.VI = undefined; S.viNein = false; subs.vi = DB.watchVitrine(mine(), (v, cached) => { if (!v && cached) return; S.VI = v; later(); }, () => { S.viNein = true; later(); });
  kommAn(mine());
  ST2.start(mine());
  FO.start(mine(), { watch: DB.watchFotos, save: DB.saveFoto, full: DB.fullFoto, drop: DB.dropFoto }, later).then(f => { subs.fo = f || (() => {}); }, () => {});
  subs.gr = DB.watchGroups(l => { S.G = l; later(); });
  subs.fr = DB.watchFriends(l => { S.friends = l.filter(f => Array.isArray(f.users) && f.users.includes(mine())).map(f => ({ ...f, other: f.users.find(u => u !== mine()) })).filter(f => T.uidOk(f.other)); sync(); later(); });
  sync();
}
async function addFriend(raw, auto) {
  const c = String(raw).toUpperCase().replace(/[^A-Z2-9]/g, ''); if (c.length !== 8) { toast('Ein Freundescode hat 8 Zeichen.'); return; }
  try { await DB.befriend(c); toast('Anfrage gesendet.'); clearLink(); } catch (e) { if (auto) clearLink(); toast(say(e, { 'permission-denied': 'Ihr seid schon verbunden oder die Anfrage läuft noch.' })); }
}
DB.onUser(u => { const same = S.user && u && S.user.uid === u.uid; S.user = u; if (same) return; stopAll(); S.ready = false; S.role = S.me = null; S.friends = []; Fb = { l: null, z: 0, aus: false, neu: null }; S.P = {}; S.Y = {}; S.X = null; S.XF = {}; S.FF = {}; S.FZ = {}; S.XL = false; S.G = []; xMemo.clear(); memo.clear(); evMemo = {}; if (u) enter(); else { if (link.e) mode = 'register'; authView(); } });

/* ---------- Updates ---------- */
const upText = () => UP.state.next ? `Version ${UP.state.next} ist da.` : UP.state.at ? `Du hast die neueste Version. Zuletzt geprüft um ${UP.state.at.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr.` : 'Die App sucht beim Öffnen selbst nach Updates.';
const changed = () => [...document.querySelectorAll('#main input')].some(x => x.value !== x.defaultValue);
const busy = () => !!Kb || (!!$('.kform textarea') && !!$('.kform textarea').value) || !S.ready && !!$('[data-form]') && (document.activeElement.tagName === 'INPUT' || changed() || performance.now() > 15e3) || isOpen() || S.tab === 'profil' || changed();
function banner() { if ($('#upd')) return; const d = document.createElement('div'); d.id = 'upd'; d.setAttribute('role', 'status'); d.innerHTML = '<span>Neue Version verfügbar</span><button class="btn small" data-act="update">Aktualisieren</button>'; document.body.append(d); if (S.tab === 'profil') later(); }

/* ---------- Bedienung ---------- */
function blaettern(n) {                                                      // Kalendermonat, auch über den Jahreswechsel
  const d = new Date(S.year, S.month + n, 1), y = d.getFullYear(); if (y < 2026 || y > thisYear()) return;
  S.month = d.getMonth(); if (y !== S.year) { S.year = y; S.at = now(); sync(); } render();
}
function move(n) { S.at = ST.step(S.per, S.at, n); if (S.at > C.today()) S.at = C.today(); if (S.at < ST.FIRST) S.at = ST.FIRST; const y = +S.at.slice(0, 4); if (y !== S.year) { S.year = y; sync(); } render(); }
function tip(ev) {                                                          // Werte beim Antippen oder Überfahren eines Diagramms
  const h = ev.target.closest && ev.target.closest('.hit'); document.querySelectorAll('.hit.on').forEach(x => x !== h && x.classList.remove('on')); document.querySelectorAll('.tip').forEach(t => { if (!h || !h.closest('.sfig').contains(t)) t.hidden = true; });
  if (!h) return; h.classList.add('on'); const f = h.closest('.sfig'), t = $('.tip', f), a = f.getBoundingClientRect(), b = h.getBoundingClientRect();
  t.replaceChildren(...h.dataset.tip.split('|').map((x, i) => { const e = document.createElement(i ? 'span' : 'b'); e.textContent = x; return e; })); t.hidden = false;
  t.style.left = Math.max(0, Math.min(a.width - t.offsetWidth, b.left - a.left + b.width / 2 - t.offsetWidth / 2)) + 'px';
}
document.addEventListener('pointerover', tip); document.addEventListener('pointerdown', tip);
const ACT = {
  race: () => raceSheet(), newteam: newTeam, addfr: addFrSheet, editme: editMe, gpxhelp: gpxHelp, wx: hereWx,
  update: async b => { const t = b.textContent; b.disabled = true; b.textContent = 'Wird aktualisiert …'; try { await UP.apply(); } catch (e) { b.disabled = false; b.textContent = t; toast(e.message === 'unvollständig' ? 'Das Update wird gerade noch verteilt. Versuch es in ein paar Minuten.' : 'Keine Verbindung. Bitte später noch einmal versuchen.'); } },
  upcheck: async b => { b.disabled = true; b.textContent = 'Suche …'; try { const neu = await UP.check() === 'neu'; toast(neu ? `Version ${UP.state.next} ist da.` : 'Du hast schon die neueste Version.'); } catch (_) { toast('Keine Verbindung. Bitte später noch einmal versuchen.'); } b.blur(); render(); },
  close, add: () => (S.year === thisYear() && (S.tab !== 'kalender' || S.month === new Date().getMonth())) ? losSheet() : entrySheet(null, S.tab === 'kalender' && S.year === thisYear() && S.month !== new Date().getMonth() && `${S.year}-${C.pad(S.month + 1)}-01` < C.today() ? `${S.year}-${C.pad(S.month + 1)}-01` : S.year === thisYear() ? C.today() : `${S.year}-12-31`), goals: goalSheet, reload: () => location.reload(),
  gallery, nopic: async () => { const p = prof(mine()); try { await DB.saveProfile({ name: p.name, icon: p.icon, code: p.code }); toast('Foto entfernt.'); if (isOpen()) close(); } catch (e) { toast(say(e)); } },
  pprev: () => move(-1), pnext: () => move(1),
  mprev: () => blaettern(-1), mnext: () => blaettern(1), logout: async () => { zSichern(); await FO.raeumen(); DB.logout(); },
  sharecode: () => share(`Vergleich dich mit mir bei Laufjahr! Mein Freundescode: ${pretty(prof(mine()).code)}`, `${home()}#freund=${prof(mine()).code}`),
  google: async b => { b.disabled = true; try { await DB.google(); } catch (e) { $('.err').textContent = say(e); } b.disabled = false; },
  del: b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Wirklich löschen?'; return; } DB.dropEntry(+E.was.slice(0, 4), E.id).catch(e => toast(say(e))); close(); toast('Eintrag gelöscht.'); },
  export: async () => { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(await DB.exportAll(), null, 2)], { type: 'application/json' })); a.download = 'laufjahr-daten.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); } catch (e) { toast(say(e)); } },
  wipe: () => open('Konto löschen', `<form class="stack" data-form="wipe"><p>Dein Konto, alle Einträge aller Jahre und deine Freundschaften werden sofort und endgültig gelöscht. Lade deine Daten vorher herunter, wenn du sie behalten willst.</p>${S.user.google ? '<p class="mute">Zur Sicherheit meldest du dich gleich noch einmal bei Google an.</p>' : '<label>Dein Passwort zur Bestätigung<input type="password" name="pw" autocomplete="current-password" required></label>'}<p class="err" role="alert"></p><button class="btn warn wide">Endgültig löschen</button></form>`)
};
document.addEventListener('click', async ev => {
  if (ev.target.id === 'modal') return close();
  const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.recht) return rechtZeigen(d.recht); if (d.rzu) return b.closest('dialog').close();
  if (d.act) return ACT[d.act](b);
  if (d.tab) { S.tab = d.tab; if (isOpen()) close(); else render(); top0(); return; }
  if (d.set) { S[d.set] = d.v; return render(); }
  if (d.more) { S.lim += 20; return render(); }
  if (d.hidden) { S.cth = 'hid'; S.lim = 10; render(); top0(); return; }
  if (d.med3) { S.auf.med = !S.auf.med; return render(); }
  if (d.kind) return kindSheet(d.kind);
  if (d.scene) { S.scene = d.scene === usual() ? null : d.scene; S.tab = 'start'; close(); top0(); return; }
  if (d.day) return daySheet(d.day);
  if (d.new) return entrySheet(null, d.new);
  if (d.edit) return entrySheet(year(mine()).list.find(e => e.id === d.edit));
  if (d.ch) return chSheet(d.ch);
  if (d.duel) { S.fu = d.duel; S.ft = 'profil'; S.tab = 'freund'; if (isOpen()) close(); else render(); top0(); return; }
  if (d.grp) return groupSheet(d.grp);
  if (d.dstart) return duelStart(d.dstart, d.with);
  if (d.dset) { if (d.dset === 'id' && !d.v) Du.id = ''; else duelSet(d.dset, d.v); if (d.dset === 'id') { duelSheet(); $('#sheet').scrollTop = 0; return; } $('#duell').innerHTML = duelBody(); return; }
  if (d.dwho) { Du.pick.has(d.dwho) ? Du.pick.delete(d.dwho) : Du.pick.add(d.dwho); return b.setAttribute('aria-pressed', Du.pick.has(d.dwho)); }
  if (d.dgo) return duelGo(b);
  if (d.ton) { try { localStorage.setItem('ton', laut() ? 'aus' : 'an'); } catch (_) { /* nur Komfort */ } b.textContent = laut() ? '🔊 Ton an' : '🔇 Ton aus'; return; }
  if (d.mi) return MI[d.mi](d.v, b);
  if (d.lvl) return levelSheet(+d.lvl);
  if (d.tpl) return newGroup(d.tpl, d.chal, d.with);
  if (d.pick) { if (N.pick.has(d.pick)) N.pick.delete(d.pick); else { if (N.g === 'paar') { N.pick.clear(); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false')); } N.pick.add(d.pick); } return b.setAttribute('aria-pressed', N.pick.has(d.pick)); }
  if (d.race) return raceSheet(extras(mine()).races.find(x => x.id === d.race));
  if (d.rres) return resultSheet(d.rres);
  if (d.km) { $('[name=k]', b.form).value = d.km.replace('.', ','); return; }
  if (d.radd) { const x = L.REGION[d.radd]; return raceSheet({ n: x.n, o: x.o, d: x.d >= C.today() ? x.d : '', k: x.k }); }
  if (d.rcopy) { const [u, i] = d.rcopy.split('|'), x = extras(u).races.find(q => q.id === i); return x && raceSheet({ n: x.n, o: x.o, d: x.d, k: x.k }); }
  if (d.shop) return shopSheet(d.shop);
  if (d.pet) return b.closest('.demo') ? pat(b) : petSheet(d.pet);
  if (d.pat) return pat(b);
  if (d.med) { const m = bal().medals.find(x => x.id === d.med); if (m) open(esc(m.t), `<div class="mid won">${L.medal(m, 150)}<p>${esc(m.x)}</p><p class="mute">${C.dateDE(m.d, true)} ${m.d.slice(0, 4)}</p></div>${m.race ? `<button class="btn sec wide" data-race="${m.race}">Lauf ansehen</button>` : ''}<button class="btn wide" data-act="close">Schließen</button>`); return; }
  if (d.mode) { mode = d.mode; return authView(); }
  if (d.icon) { pick = d.icon; b.closest('.iconbox').querySelectorAll('[data-icon]').forEach(x => x.setAttribute('aria-pressed', x.dataset.icon === pick)); return; }
  if (d.moreic) { const x = b.closest('.iconbox'); $('.kurz', x).hidden = true; $('.alle', x).hidden = false; return; }
  if (d.sport) { E.a = d.sport; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#move').hidden = E.a === 'rest'; return paceHint(); }
  if (d.info) { const p = b.nextElementSibling; p.hidden = !p.hidden; return b.setAttribute('aria-expanded', !p.hidden); }
  if (d.q) { const on = E.q.includes(d.q); E.q = on ? E.q.filter(x => x !== d.q) : [...E.q, d.q]; return b.setAttribute('aria-pressed', !on); }
  try {
    if (d.acc) { await DB.accept(d.acc); toast('Ihr seid jetzt verbunden!'); }
    if (d.rem) { if (S.friends.find(f => f.other === d.rem && f.status === 'ok') && !d.sure) { d.sure = 1; b.textContent = 'Wirklich beenden?'; return; } await DB.unfriend(d.rem); if (isOpen()) close(); toast('Entfernt.'); }
    if (d.gacc) { const g = teams().find(x => x.id === d.gacc); b.disabled = true; await DB.syncGroup(d.gacc, partOf(g)); const rad = T.info(g.vor) && T.info(g.vor).rad; if (rad) duelReplay(g); else { if (isOpen()) close(); toast('Du bist dabei!'); } }
    if (d.gdec || d.gdel) { const id = d.gdec || d.gdel, g = teams().find(x => x.id === id); if (!d.sure && (d.gdel || g.p[mine()])) { d.sure = 1; b.textContent = d.gdel ? 'Wirklich für alle löschen?' : 'Wirklich aussteigen?'; return; } if (d.gdel) await DB.dropGroup(id); else await DB.leaveGroup(id, g.users); if (isOpen()) close(); toast('Erledigt.'); }
    if (d.rdel) { if (!d.sure) { d.sure = 1; b.textContent = 'Wirklich löschen?'; return; } await DB.dropRace(d.rdel); close(); toast('Lauf gelöscht. Der Eintrag im Kalender bleibt.'); }
    if (d.buy && L.item(d.buy) && bal().left >= L.item(d.buy).p && !extras(mine()).kauf[d.buy] && !L.locked(L.item(d.buy), extras(mine()), bal().level.nr)) { const q = L.item(d.buy); b.disabled = true; await DB.saveExtras({ kauf: { [q.id]: true }, ...(q.k === 'extra' ? {} : { an: q.k === 'begl' ? wearPet(q.id) : { [q.k]: q.id } }) }); confetti(['🪙']); close(); toast(q.k === 'begl' ? `${q.t} läuft ab jetzt mit dir!` : q.k === 'extra' ? 'Gekauft! Tippe noch einmal darauf, um eine Landschaft zu wählen.' : `${q.t} gehört dir und ist angelegt.`); }
    if (d.hint && bal().left >= L.TIPP) { b.disabled = true; await DB.saveExtras({ kauf: { [d.hint]: true } }); close(); chSheet(d.hint); } else if (d.hint) toast(`Dafür brauchst du ${L.TIPP} Taler.`);
    if (d.wear !== undefined) { await DB.saveExtras({ an: d.k === 'begl' ? wearPet(d.wear) : { [d.k]: d.wear } }); close(); }
    if (d.snack && bal().left >= L.SNACK) { const f = extras(mine()).an.tf[d.snack]; if (f && f.d === C.today()) return; b.disabled = true; await DB.saveExtras({ an: { tf: { [d.snack]: { n: (f ? f.n : 0) + 1, d: C.today() } } } }); petSheet(d.snack); pat($('#sheet .pet')); }
    if (d.szene !== undefined) { await DB.saveExtras({ an: { szene: d.szene } }); S.scene = null; close(); toast('Landschaft gespeichert.'); }
    if (d.grat) await share(`Alles Gute zum Geburtstag, ${prof(d.grat).name}! 🎂🎉`);
    if (d.sinv) shareInvite(d.sinv);
    if (d.send) await share(INVITE, inviteUrl(d.send));
    if (d.copy) { await navigator.clipboard.writeText(`${INVITE} ${inviteUrl(d.copy)}`); toast('Einladung kopiert.'); }
    if (d.dinv) { await DB.dropInvite(d.dinv); listInvites(); }
  } catch (e) { toast(say(e)); }
});
document.addEventListener('submit', async ev => {
  ev.preventDefault(); const f = ev.target, k = f.dataset.form, b = $('button:not([type=button])', f), err = $('.err', f); if (k === 'entry') return saveEntry(f); if (k === 'feedback') return fbSenden(f, b, err); if (k === 'plan') return planSpeichern(f); if (k === 'recht') { if (!f.agb.checked || !f.einw.checked) return (err.textContent = 'Bitte setz beide Haken.'); sofort({ E: { v: RE.STAND, d: C.today() } }); close(); return toast('Danke!'); } if (k === 'race') return saveRace(f); if (k === 'result') return saveResult(f); if (k === 'group') return createGroup(f); if (k === 'komm') { const u = f.elements.u.value, t = f.elements.t.value.trim().slice(0, 200), bild = Kb && Kb.u === u ? Kb : null; if (!t && !bild) return toast('Schreib etwas oder häng ein Bild an.'); b.disabled = true; document.activeElement.blur(); return schreibe(u, { t, ...(bild && { v: bild.t }) }, bild && bild.b).then(() => { Kb = null; f.reset(); toast('Steht auf der Pinnwand.'); b.disabled = false; render(); }, e => { b.disabled = false; if (bild) kFehler(e); else meld(e); }); } if (k === 'ftext') { FO.aendern(f.elements.id.value, { l: f.elements.l.value.trim() }).catch(() => {}); fotoAlbum(); return toast('Gespeichert.'); } if (k === 'pet') { DB.saveExtras({ an: { tn: { [f.elements.id.value]: f.elements.n.value.trim().slice(0, 16) } } }).catch(e => toast(say(e))); close(); return toast('Name gespeichert.'); }
  if (err) err.textContent = ''; b.disabled = true;
  try {
    if (k === 'auth') { const m = f.mail.value.trim(); if (mode === 'register') await DB.register(m, f.pw.value); else if (mode === 'login') await DB.login(m, f.pw.value); else { await DB.reset(m).catch(e => { if (e.code !== 'auth/user-not-found') throw e; }); mode = 'login'; authView(); toast('Falls es ein Konto gibt, ist der Link unterwegs. Schau auch im Spam nach.'); } }
    if (k === 'join' || k === 'first') { const name = f.elements.name.value.trim(); if (!name) throw { code: 'x' }; if (!f.agb.checked || !f.einw.checked) { err.textContent = 'Bitte setz beide Haken.'; b.disabled = false; return; } if (k === 'join') { const c = f.inv.value.toUpperCase().replace(/[^A-Z2-9]/g, ''); if (c.length !== 16) { err.textContent = 'Der Einladungscode hat 16 Zeichen.'; b.disabled = false; return; } await DB.join(c, name, pick); link.e = ''; } else await DB.createProfile(name, pick); await saveM({ E: { v: RE.STAND, d: C.today() } }).catch(() => {}); gefragt = true; document.activeElement.blur(); await enter(); }
    if (k === 'friend') { document.activeElement.blur(); await addFriend(f.code.value); if (isOpen()) close(); }
    if (k === 'profile') { const p = prof(mine()), ic = $('[data-icon][aria-pressed=true]', f); await DB.saveProfile({ name: f.elements.name.value.trim().slice(0, 24) || p.name, icon: ic ? ic.dataset.icon : p.icon, code: p.code, ...(p.pic && { pic: p.pic }) }); toast('Gespeichert.'); if (isOpen()) close(); }
    if (k === 'fbantwort') { const x = Fb.l.find(y => y.id === f.dataset.id), s = f.elements.s.value, r = f.elements.r.value.trim().slice(0, 1000); await DB.replyFeedback(x.id, s, r); Object.assign(x, { s, r }); fbMerk(x); Fb.l = FB.sortiert(Fb.l); close(); render(); toast('Gespeichert.'); }
    if (k === 'goals') { const g = {}; for (const a of MOVE) g[a] = Math.min(50000, Math.round(num(f[a].value.replace(/\.(?=\d{3}\b)/g, '')))); if (V2.rechte(mi().sicht).z) DB.saveGoals(S.year, g).catch(e => toast(say(e))); else saveM({ Z: { [S.year]: g } }).catch(meld); close(); toast('Ziele gespeichert.'); }
    if (k === 'invite') { const n = f.note.value.trim(), c = await DB.invite(n); f.reset(); listInvites(); shareInvite(c, n); }
    if (k === 'wipe') { await DB.wipe(S.user.google ? null : f.pw.value, () => Promise.all([FO.raeumen(true), ST2.raeumen(S.user.uid)])); }
  } catch (e) { const m = say(e, k === 'join' ? { 'permission-denied': 'Dieser Einladungscode ist ungültig, abgelaufen oder schon benutzt.' } : null); if (err) err.textContent = m; else toast(m); }
  b.disabled = false;
});
document.addEventListener('input', ev => {
  const f = ev.target.closest('[data-form=entry]'), n = ev.target.name; if (!f) return;
  if (n === 'f' || n === 't') { const s = U.zwischen(f.t.value, f.f.value, E.pause); if (s) { f.h.value = s >= 3600 ? Math.floor(s / 3600) : ''; f.m.value = Math.floor(s % 3600 / 60); f.s.value = s % 60; } } else if ('hms'.includes(n)) f.f.value = '';
  paceHint();
});
document.addEventListener('change', ev => { if (ev.target.id === 'year') { S.year = +ev.target.value; S.at = now(); ev.target.blur(); sync(); render(); } });
document.addEventListener('change', async ev => {
  const x = ev.target, D = x.dataset || {}; if (!x.files || !x.files.length || !(D.kbild || D.efoto || D.stneu)) return; const w = x.closest('label'), me = E, kein = () => toast('Dieses Bild lässt sich nicht verwenden. Bitte nimm ein anderes.'); w.classList.add('laedt');
  if (D.kbild) { try { Kb = { u: D.kbild, ...await FO.lesen(x.files[0]) }; } catch (_) { kein(); } if (document.activeElement) document.activeElement.blur(); return render(); }
  if (D.stneu) { for (const f of [...x.files].slice(0, 30)) try { await ST2.dazu(mine(), f); } catch (_) { kein(); } return isOpen() ? stickerSheet(D.stneu) : undefined; }
  for (const f of [...x.files]) { if (E !== me || zumEintrag(E.id).length + (E.neuF || []).length > 3) break; try { const { t } = await FO.lesen(f); if (E === me) (E.neuF = E.neuF || []).push({ f, t }); } catch (_) { kein(); } }
  if (E === me && $('#efs')) $('#efs').innerHTML = eFotos();
});
document.addEventListener('change', async ev => {
  const x = ev.target, k = x.dataset && x.dataset.foto; if (!k || !x.files.length) return; const [id, d, m, l] = k.split('|'), w = x.closest('label'); w.classList.add('laedt');
  try { await FO.dazu({ id: id || 'f' + Date.now().toString(36) + '0', d, m, l }, x.files[0]); if (!id) { toast('Foto gespeichert.'); MI.fotos(); } else laufSheet(); } catch (_) { w.classList.remove('laedt'); toast('Dieses Bild lässt sich nicht speichern. Bitte nimm ein anderes.'); }
});
document.addEventListener('change', async ev => {
  const x = ev.target, D = x.dataset || {}; if (!D.afoto || !x.files.length) return; const [id, k, plus] = D.afoto.split('|'), g = teams().find(y => y.id === id), w = x.closest('label'); if (!g) return; w.classList.add('laedt');
  const q = A.aufgaben(g).find(y => y.k === k), frei = auMAX - auBilder(g, mine()).length, l = [...x.files].slice(0, frei), zeit = Date.now(); let n = 0;
  for (const [i, f] of l.entries()) try { await FO.dazu({ id: auFoto(g, k) + (zeit + i).toString(36).slice(-6), d: C.today(), m: g.titel, l: q && q.t !== g.titel ? q.t : '', o: true }, f); n++; } catch (_) { /* unten gemeldet */ }
  w.classList.remove('laedt'); if (n < x.files.length) toast(l.length < x.files.length ? `Mehr als ${auMAX} Fotos gehen hier nicht.` : n ? 'Ein Bild ließ sich nicht verwenden.' : 'Dieses Bild lässt sich nicht verwenden. Bitte nimm ein anderes.'); if (!n) return;
  const jetzt = teams().find(y => y.id === id), zaehlt = jetzt && auOffen(jetzt) && (q || plus === '1'), t = C.today(); auMelden(id, d => { if (zaehlt && q) d[k] = d[k] || auTag(g); else if (zaehlt) d[t] = Math.min(2000, (d[t] || 0) + n); return d; }, !zaehlt); auFrisch();
});
/* Foto: quadratisch zuschneiden, verkleinern und neu kodieren; dabei fallen Standort und Kameradaten weg */
async function setPic(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const s = Math.min(im.naturalWidth, im.naturalHeight), cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
    x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 256, 256);
    let q = .86, pic; do { pic = cv.toDataURL('image/jpeg', q); q -= .12; } while (pic.length > 40000 && q > .1);
    const p = prof(mine()); await DB.saveProfile({ name: p.name, icon: p.icon, code: p.code, pic }); toast('Foto gespeichert.'); if (isOpen()) close();
  } catch (e) { toast(e && e.code ? say(e) : 'Dieses Bild lässt sich nicht öffnen. Bitte nimm ein anderes.'); } finally { URL.revokeObjectURL(url); }
}
document.addEventListener('change', ev => { if (ev.target.id !== 'bd' && ev.target.id !== 'bm') return; const d = +$('#bd').value, m = +$('#bm').value; if (!!d !== !!m) return; const v = d ? `${C.pad(m)}-${C.pad(d)}` : ''; if (v && !C.validDate(`2028-${v}`)) return toast('Diesen Tag gibt es nicht.'); ev.target.blur(); DB.saveExtras({ bday: v }).then(() => toast(v ? 'Geburtstag gespeichert.' : 'Geburtstag entfernt.')).catch(e => toast(say(e))); });
document.addEventListener('change', ev => { const id = ev.target.dataset && ev.target.dataset.joker, g = id && teams().find(x => x.id === id); if (g) DB.syncGroup(id, partOf(g, ev.target.value)).then(() => { toast(ev.target.value ? 'Joker gesetzt.' : 'Joker zurückgenommen.'); if (isOpen()) groupSheet(id); }, e => toast(say(e))); });
document.addEventListener('change', ev => { if (ev.target.id === 'gpx' && ev.target.files.length) importFiles(ev.target.files); });
document.addEventListener('change', ev => { if (ev.target.id === 'pic' && ev.target.files[0]) { const f = ev.target.files[0]; ev.target.blur(); setPic(f); } });
document.addEventListener('change', ev => { const k = ev.target.dataset && ev.target.dataset.set; if (!k) return; S[k] = ev.target.value; S.lim = 10; ev.target.blur(); render(); });
document.addEventListener('toggle', ev => { const k = ev.target.dataset && ev.target.dataset.fold; if (!k) return; S.auf[k] = ev.target.open; if (k === 'lvl' && ev.target.open) { const l = $('.leiter', ev.target), o = $('.on', l); if (o) l.scrollLeft = o.offsetLeft - l.offsetLeft - 90; } }, true);
document.addEventListener('focusout', () => setTimeout(() => { if (dirty) render(); }, 150));
document.addEventListener('keydown', ev => { if (Rb) { if (ev.key === 'Escape') rbZu(); if (ev.key === 'ArrowRight') rbZeig(Rb.i + 1); if (ev.key === 'ArrowLeft') rbZeig(Rb.i - 1); return; } if (ev.key === 'Escape' && isOpen()) close(); if (ev.key === 'Tab' && isOpen()) { const l = [...$('#sheet').querySelectorAll('button,input,select,summary,a[href]')].filter(x => x.offsetParent && !x.disabled), a = l[0], z = l.at(-1); if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); } } });
/* Bleibt die App über Mitternacht oder Neujahr offen, geht sie mit */
let tag = C.today();
document.addEventListener('visibilitychange', () => {
  const t = C.today(); if (document.hidden || t === tag) return;
  if (S.at === tag) S.at = t; if (S.year === +tag.slice(0, 4) && S.year !== thisYear()) { S.year = thisYear(); S.month = new Date().getMonth(); } tag = t; if (S.ready) { sync(); render(); }
});
/* Kein Zoomen mit zwei Fingern (Safari beachtet die Angabe im Seitenkopf nicht) und keine verschobene Seite nach der Tastatur */
for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, ev => ev.preventDefault(), { passive: false });
document.addEventListener('focusout', () => setTimeout(() => { if (scrollY && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) scrollTo(0, 0); }, 80));
/* Echte Fensterhöhe. Als iPhone-App meldet iOS teils die volle Bildschirmhöhe, obwohl die Seite erst unter der Statusleiste beginnt; dann rutscht die Leiste unten aus dem Bild. */
/* Zurück-Taste (Android): schließt erst Rückblick und Fenster, geht dann zurück zu Freunde und Start, erst danach aus der App.
   Jede Ebene bekommt einen Eintrag im Verlauf; überzählige Einträge überspringt popstate von selbst. */
const APPLE = 'standalone' in navigator; let ebene = (history.state && history.state.n) || 0;
const tiefe = () => (Rb ? 1 : 0) + (isOpen() ? 1 : 0) + (!S.ready || S.tab === 'start' ? 0 : S.tab === 'freund' && S.fu !== mine() ? 2 : 1);
function verlauf() { if (!APPLE) while (ebene < tiefe()) history.pushState({ n: ++ebene }, ''); }
if (!APPLE) addEventListener('popstate', ev => {
  ebene = (ev.state && ev.state.n) || 0; if (tiefe() <= ebene) { if (ebene || !S.ready) history.back(); return; }
  if (Rb) rbZu(); else if (isOpen()) close(); else { S.tab = S.tab === 'freund' && S.fu !== mine() ? 'freunde' : 'start'; if (document.activeElement) document.activeElement.blur(); render(); top0(); }
});
const STATUS = { 812: 50, 844: 47, 926: 47, 852: 59, 932: 59, 874: 62, 912: 68, 956: 62 };
function hoehe() {
  const el = document.activeElement, da = parseFloat(document.documentElement.style.getPropertyValue('--h')) || 0, frei = document.documentElement.clientHeight;
  if ((/INPUT|SELECT|TEXTAREA/.test(el.tagName) || el.isContentEditable) && da) {                                    // Tastatur offen: iPhone nichts verschieben, Android rückt die Seite zusammen
    if (frei < da - 80) { document.documentElement.classList.add('tast'); document.documentElement.style.setProperty('--h', frei + 'px'); setTimeout(() => el.scrollIntoView({ block: 'center' }), 60); } else if (frei > da + 80) { document.documentElement.classList.remove('tast'); document.documentElement.style.setProperty('--h', frei + 'px'); }
    return;
  }
  document.documentElement.classList.remove('tast');
  const v = window.visualViewport, sh = screen.height, unter = navigator.standalone === true && innerHeight > innerWidth && !parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--oben'));
  document.documentElement.style.setProperty('--h', Math.min(innerHeight, v ? Math.round(v.height * v.scale) : 1e5, unter ? sh - (STATUS[sh] || (sh < 812 ? 20 : 62)) : 1e5) + 'px');
}
hoehe(); addEventListener('resize', hoehe); addEventListener('pageshow', hoehe); if (window.visualViewport) visualViewport.addEventListener('resize', hoehe);
document.addEventListener('visibilitychange', hoehe); document.addEventListener('focusout', () => setTimeout(hoehe, 350));
let wT, lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(wT); wT = setTimeout(render, 200); });
UP.auto({ busy, found: banner });
if (UP.justUpdated()) setTimeout(() => toast(`Aktualisiert auf Version ${VERSION}.`), 900);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
