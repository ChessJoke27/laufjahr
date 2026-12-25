/* Banner für die Profilkarte: Stufen, Landschaften, Laden, Challenges und versteckte. Nur Daten und Rechnen.
   Gibt es das Bild banner/<id>.webp, steht die Kennung in BILDER; sonst zeigt die App einen ruhigen Farbverlauf. */
import { diffDays, moon, streaks } from './core.js';
import { MODES } from './team.js';
const BILDER = new Set([]);

/* [Kennung, Name, Farben, Symbole] */
const STUFE = [
  ['bl_holz', 'Holzpfad', '#8a4a1c #4a240c #d98a45'], ['bl_kupfer', 'Kupferschmiede', '#a4553a #4f2015 #f0a07c'], ['bl_bronze', 'Bronzetor', '#8a6a2e #40300f #dcb765'], ['bl_eisen', 'Eiserne Wacht', '#4d5560 #1c2026 #9aa6b5'],
  ['bl_silber', 'Silberschwingen', '#7f8a9b #3b4452 #dde5ef'], ['bl_gold', 'Goldene Halle', '#c08a1a #6a4305 #ffe08a'], ['bl_platin', 'Platinhimmel', '#4f9ca3 #1d4b55 #d5f7f5'], ['bl_saphir', 'Saphirgrotte', '#2b4fb8 #101f5c #8fb4ff'],
  ['bl_smaragd', 'Smaragdwald', '#1e8a52 #0a3f24 #8ff0b4'], ['bl_rubin', 'Rubinflammen', '#b3243a #4d0a17 #ff9a7a'], ['bl_diamant', 'Diamantpalast', '#6fa9d8 #2a5583 #f2fbff'], ['bl_sonne', 'Sonnenthron', '#e08a1e #8a3a08 #fff0b0']
];
/* Landschaften der App: [Kennung, Bild, Preis] */
const LAND = [['bs_fruehling', 'fruehling', 40], ['bs_sommer', 'sommer', 40], ['bs_herbst', 'herbst', 40], ['bs_winter', 'winter', 40], ['bs_nebel', 'nebel', 60], ['bs_mai', 'mai', 60], ['bs_mittsommer', 'mittsommer', 80], ['bs_ostern', 'ostern', 80], ['bs_halloween', 'halloween', 90], ['bs_karneval', 'karneval', 90], ['bs_advent', 'advent', 100], ['bs_silvester', 'silvester', 120]];
const LTITEL = { fruehling: 'Frühlingswiese', sommer: 'Sommerweg', herbst: 'Herbstwald', winter: 'Winterruhe', nebel: 'Nebelmorgen', mai: 'Maiblüte', mittsommer: 'Mittsommernacht', ostern: 'Osterwiese', halloween: 'Kürbisnacht', karneval: 'Konfettistraße', advent: 'Adventsabend', silvester: 'Feuerwerk' };
const LADEN = [
  ['bk_kreide', 'Straßenkreide', '#3d6fb0 #2b4a7a #ffd1e8', 50], ['bk_karo', 'Rechenheft', '#5a7fb5 #35507a #ffffff', 50], ['bk_wiese', 'Gänseblümchen', '#5aa84a #2b6b2b #fff6b0', 60], ['bk_wolken', 'Wolkenmeer', '#6fb3e6 #3a78b8 #ffffff', 60],
  ['bk_kaffee', 'Kaffeepause', '#8a5a3a #3f2415 #f1d3ae', 80], ['bk_papier', 'Papierflieger', '#e58f6a #b0503f #fff0dc', 80], ['bk_strand', 'Dünenweg', '#3f9fc0 #d8a860 #fff2c8', 90], ['bk_leucht', 'Leuchtturm', '#2f5f94 #142c4e #ffd98a', 110],
  ['bk_bambus', 'Bambuswald', '#4c9a63 #17452c #d6f5b0', 120], ['bk_retro', 'Arcade', '#7a2fb5 #1c0f45 #35f0ff', 140], ['bk_neon', 'Neonstadt', '#c0278a #1a0f3f #3fe0ff', 160], ['bk_koi', 'Koiteich', '#1f7f8a #0c3b4a #ff9a5a', 160],
  ['bk_kirsch', 'Kirschblütenallee', '#e58ab0 #9a4070 #fff0f6', 180], ['bk_oase', 'Wüstenoase', '#e0a04a #a0552a #7fe0d0', 180], ['bk_tiefsee', 'Tiefsee', '#0f4f8a #061a3a #5ff0e0', 220], ['bk_vulkan', 'Vulkaninsel', '#b8401a #2a0d0a #ffb04a', 240],
  ['bk_wal', 'Himmelswal', '#5a6fd0 #252a6a #ffd6f0', 260], ['bk_biblio', 'Zauberbibliothek', '#6a4530 #24140f #ffd27a', 280], ['bk_polar', 'Polarlicht', '#1f8f7a #0a1a45 #b06aff', 300], ['bk_insel', 'Schwebende Inseln', '#5ab0d8 #3a5fa8 #c8f59a', 340],
  ['bk_drache', 'Drachenhort', '#9a2f2a #2f0f1a #ffcf5a', 420], ['bk_stern', 'Sternwarte', '#2f3f94 #0c1030 #ffe9a0', 480], ['bk_galaxie', 'Galaxienkern', '#7a2fc0 #0f0a35 #ff8ad8', 600], ['bk_phoenix', 'Phönixschwingen', '#e0501a #5a0f1a #ffe07a', 750],
  ['bk_schach', 'Königsgambit', '#4a3524 #120c0a #f0d09a', 200], ['bk_zug', 'Nachtexpress', '#2f4f7a #0d1528 #ffc56a', 200], ['bk_candy', 'Zuckerland', '#e07ab0 #7a3a8a #fff0c0', 130], ['bk_werkstatt', 'Roboterwerkstatt', '#4a7a8a #1a2a38 #ffb45a', 170],
  ['bk_western', 'Letzte Kutsche', '#c0683a #4a1f1a #ffd08a', 170], ['bk_dino', 'Urzeit', '#4a7a3a #14281c #ffd98a', 210], ['bk_pirat', 'Sturm auf See', '#2a5a6a #0a1a26 #ffb85a', 260], ['bk_tempel', 'Dschungeltempel', '#2f7a4a #0c2418 #ffe08a', 250],
  ['bk_wikinger', 'Drachenboot', '#4a6a8a #141f30 #ffd6a0', 270], ['bk_pharao', 'Pharaonengrab', '#b0843a #2f1c10 #5fe0d8', 290], ['bk_samurai', 'Der letzte Samurai', '#b03a3a #2a1020 #ffd6b0', 320], ['bk_spuk', 'Spukschloss', '#4a3f7a #100c24 #9affa0', 230],
  ['bk_dampf', 'Dampfstadt', '#94683a #2a1a12 #ffcf7a', 310], ['bk_atlantis', 'Atlantis', '#1f7a94 #06243a #9affee', 380], ['bk_station', 'Raumstation', '#3a5a94 #080e20 #9ad8ff', 360], ['bk_mondland', 'Erdaufgang', '#3a3f4a #07080c #7ab8ff', 280],
  ['bk_cyber', 'Cyber-Ronin', '#d02a6a #140a2a #3ff0ff', 440], ['bk_markt', 'Laternenmarkt', '#c0602a #2a1430 #ffd98a', 190], ['bk_titan', 'Der schlafende Titan', '#4a7a6a #10221f #ffe9b0', 650], ['bk_weltenbaum', 'Weltenbaum', '#3a8a7a #0c1f38 #ffe89a', 900]
];
const Z = (v, z) => [Math.min(v, z), z], ja = b => [b ? 1 : 0, 1], sum = (l, f) => l.reduce((a, e) => a + f(e), 0);
/* Für Challenges: [.., Aufgabe, Rechnung(c) => [Stand, Ziel]] */
const ZIEL = [
  ['bc_c25', 'Erste Seiten', '#5a86b0 #2a4668 #ffe3a0', '25 Challenges in einem Jahr', c => Z(c.ch, 25)], ['bc_c50', 'Halbe Karte', '#a8804a #5a3a1a #ffe9b8', '50 Challenges in einem Jahr', c => Z(c.ch, 50)], ['bc_c100', 'Hundert Siegel', '#a03a3a #4a1420 #ffd98a', '100 Challenges in einem Jahr', c => Z(c.ch, 100)], ['bc_c150', 'Trophäensaal', '#8a6a1e #33240a #fff0a8', '150 Challenges in einem Jahr', c => Z(c.ch, 150)], ['bc_c200', 'Gipfel der Zweihundert', '#4a7fc8 #1a2f6a #fff6c8', '200 Challenges in einem Jahr', c => Z(c.ch, 200)],
  ['bc_r50', 'Warmgelaufen', '#d8743a #7a2f1a #ffe0b8', '50 km insgesamt gelaufen', c => Z(c.run, 50)], ['bc_r250', 'Landstraße', '#6a9a4a #2f5528 #ffe9a0', '250 km insgesamt gelaufen', c => Z(c.run, 250)], ['bc_r1000', 'Tausend Kilometer', '#3f5fb0 #161f4f #ffcf7a', '1000 km insgesamt gelaufen', c => Z(c.run, 1000)], ['bc_w200', 'Wanderlust', '#4f8a5f #1f4030 #ffe7b0', '200 km insgesamt gegangen', c => Z(c.walk, 200)], ['bc_b1000', 'Freilauf', '#3a94a8 #144454 #fff0b8', '1000 km insgesamt geradelt', c => Z(c.bike, 1000)],
  ['bc_l10', 'Zweistellig', '#4a6fd0 #1f2f78 #ffe08a', 'Ein Lauf ab 10 km', c => ja(c.max >= 10)], ['bc_l21', 'Halbmarathon', '#b04a7a #4f1a3f #ffd6c0', 'Ein Lauf ab 21,1 km', c => ja(c.max >= 21.09)], ['bc_l42', 'Marathon', '#d0a02a #5f3a0a #ffffff', 'Ein Lauf ab 42,2 km', c => ja(c.max >= 42.19)],
  ['bc_s7', 'Sieben Funken', '#d86a2a #6a1f14 #ffe07a', '7 aktive Tage am Stück', c => Z(c.serie, 7)], ['bc_t100', 'Hundert Sonnen', '#e0a03a #a0481f #fff3b8', '100 aktive Tage in einem Jahr', c => Z(c.tage, 100)], ['bc_ziel', 'Versprechen gehalten', '#3f9a7a #14483a #ffe9a0', 'Ein Jahresziel erreicht', c => Z(c.ziele, 1)],
  ['bc_d1', 'Erster Sieg', '#a83a4a #45141f #ffd6a0', '1 Duell gewonnen', c => Z(c.duell, 1)], ['bc_d10', 'Arena', '#b0713a #4a2412 #ffe9b0', '10 Duelle gewonnen', c => Z(c.duell, 10)], ['bc_d30', 'Kolosseum', '#8a2f3a #2a0c14 #ffd05a', '30 Duelle gewonnen', c => Z(c.duell, 30)], ['bc_team', 'Hand in Hand', '#4a8fc0 #274a80 #ffe3f0', '5 gemeinsame Ziele geschafft', c => Z(c.team, 5)],
  ['bc_race', 'Startblock', '#d0444a #5a1420 #ffffff', 'Ein offizieller Lauf mit Ergebnis', c => Z(c.race, 1)], ['bc_race5', 'Medaillenwand', '#3f5a80 #17243a #ffd98a', '5 offizielle Läufe mit Ergebnis', c => Z(c.race, 5)],
  ['bc_m50', 'Schwarzes Brett', '#94683a #452a14 #fff0cc', '50 Missionen geschafft', c => Z(c.miss, 50)], ['bc_m300', 'Geheimagentur', '#3a4a5a #10161f #6af0c0', '300 Missionen geschafft', c => Z(c.miss, 300)], ['bc_g5', 'Monsterjäger', '#5a7a3a #20301a #ffd0a0', '5 Wochengegner besiegt', c => Z(c.boss, 5)], ['bc_g20', 'Legendäre Jagd', '#6a3a94 #1f1038 #ffb8f0', '20 Wochengegner besiegt', c => Z(c.boss, 20)],
  ['bc_tier', 'Beste Freunde', '#e09a5a #8a4a35 #fff3d6', 'Ein Begleiter auf Stufe 6', c => Z(c.tier, 6)], ['bc_foto', 'Fotowand', '#c8a27a #6a4a3a #ffffff', '20 Fotos unter Erinnerungen', c => Z(c.foto, 20)]
];
/* Versteckte: Bedingung bleibt geheim, bis der Banner da ist */
const GEHEIM = [
  ['bh_mond', 'Mondsüchtig', '#3a3f80 #0c0f2f #fff6d0', 'Bei Vollmond abends gelaufen', c => c.L.some(e => e.a === 'run' && e.t >= '19:00' && Math.abs(moon(e.d) - .5) < .02)], ['bh_neu', 'Erster Schritt des Jahres', '#c84a7a #2a1450 #ffe07a', 'Am 1. Januar aktiv', c => c.L.some(e => e.d.slice(5) === '01-01')],
  ['bh_schalt', 'Schalttag', '#4a9a8a #1a3a5a #ffe9ff', 'Am 29. Februar aktiv', c => c.L.some(e => e.d.slice(5) === '02-29')], ['bh_pi', 'Kreiszahl', '#2f6a94 #102a45 #ffd27a', 'Genau 3,14 km', c => c.L.some(e => Math.round(e.k * 100) === 314)],
  ['bh_antwort', 'Die Antwort', '#2a6a5a #0a1f2a #b8ff9a', 'Genau 4,20 oder 42 km', c => c.L.some(e => [420, 4200].includes(Math.round(e.k * 100)))], ['bh_elf', 'Elf Uhr elf', '#d07a2a #6a2f7a #fff0a0', 'Start genau um 11:11 Uhr', c => c.L.some(e => e.t === '11:11')],
  ['bh_sturm', 'Sturmfest', '#4a5a78 #151b2a #bfe6ff', 'Regen, Wind und Dunkelheit in einer Runde', c => c.L.some(e => ['rain', 'wind', 'dark'].every(q => (e.q || []).includes(q)))], ['bh_drei', 'Dreikampftag', '#2f94a8 #1f3f7a #ffcf6a', 'Laufen, Gehen und Rad an einem Tag', c => c.drei],
  ['bh_fest', 'Bratenläufer', '#b02f3a #1f4a2f #ffe3a0', 'Vom 24. bis 26. Dezember jeden Tag aktiv', c => c.J.some(y => ['24', '25', '26'].every(d => c.D.has(`${y}-12-${d}`)))], ['bh_eis', 'Eiszapfen', '#7ab8e0 #2a4a80 #ffffff', 'Bei −8 °C oder kälter unterwegs', c => c.L.some(e => e.w && e.w[1] <= -8)],
  ['bh_zurueck', 'Wieder da', '#6aa84a #5a3a2a #fff3b0', 'Nach vier Wochen Pause zurückgekommen', c => c.tageL.some((d, i) => i && diffDays(c.tageL[i - 1], d) > 28)], ['bh_geb', 'Kuchenrunde', '#e07a9a #7a3a80 #fff0c0', 'Am eigenen Geburtstag aktiv', c => !!c.bday && c.L.some(e => e.d.slice(5) === c.bday)],
  ['bh_mythos', 'Mythos', '#b8283a #2a0a3a #ffd86a', 'Eine mythische Lauf-Mission geschafft', c => c.mythos], ['bh_klee', 'Vierblättrig', '#3f9a4a #12401f #f0ffb0', 'Einen Glücksklee gezogen', c => c.klee],
  ['bh_splitter', 'Sternsplitter', '#5a4ac8 #150f45 #ffffff', 'Einen Sternsplitter gefunden', c => c.splitter], ['bh_alles', 'Sammlerkabinett', '#8a5a2f #2f1a10 #ffe9b8', 'Die ganze Sammlung vollständig', c => c.alles]
].map(x => [...x.slice(0, 4), c => ja(x[4](c))]);

/* Stil jedes Banners und die Bewegung darüber (Kennung:Effekt, siehe effekte.js) */
export const STILE = { real: 'Realistisch', pixel: 'Pixelkunst', anime: 'Anime', comic: 'Comic', leg: 'Legendär', neon: 'Neon', papier: 'Papierkunst', mini: 'Miniaturwelt', plakat: 'Reiseplakat', schnitt: 'Holzschnitt', glas: 'Buntglas', oel: 'Ölgemälde', karte: 'Alte Karte', kosmos: 'Kosmos' };
const ART_VON = {
  real: 'bl_holz:blaetter bl_bronze:staub bl_saphir:glanz bk_wiese:pollen bk_leucht:regen bk_koi:glanz bk_tiefsee:blasen bk_polar:schnee bk_schach:staub bk_dino:gluehen bk_pharao:staub bc_b1000:nebel bc_l42:staub bc_team:schnee bc_g5:nebel bh_neu:konfetti bh_eis:schnee bh_klee:gluehen',
  oel: 'bl_kupfer:funken bk_strand:nebel bk_pirat:regen bc_c100:staub bc_r250:pollen bc_d1:blueten bh_sturm:regen bh_alles:staub',
  leg: 'bl_eisen:regen bl_silber:federn bl_gold:staub bl_platin:glanz bl_smaragd:gluehen bl_rubin:funken bl_diamant:schnee bl_sonne:funken bk_vulkan:funken bk_biblio:gluehen bk_drache:funken bk_phoenix:funken bk_dampf:nebel bk_atlantis:blasen bk_titan:nebel bk_weltenbaum:gluehen bc_c200:schnee bc_s7:funken bc_d30:funken bc_g20:funken bh_mythos:regen',
  mini: 'bk_kreide:staub bk_candy:konfetti bk_werkstatt:funken bc_race5:glanz bc_m50:gluehen bc_foto:gluehen bh_elf:konfetti bh_fest:schnee',
  papier: 'bk_karo bk_papier bc_c25 bh_schalt:konfetti bh_geb:konfetti',
  anime: 'bk_wolken:nebel bk_kirsch:blueten bk_wal:sterne bk_insel:blaetter bk_markt:gluehen bc_w200:gluehen bc_tier:blueten bh_zurueck:regen',
  pixel: 'bk_kaffee:regen bk_retro:pixel bk_tempel:gluehen bc_l10:sterne bc_d10:konfetti',
  schnitt: 'bk_bambus:blaetter bk_wikinger:schnee bk_samurai:blueten bc_t100:glanz bh_mond:gluehen',
  neon: 'bk_neon:regen bk_cyber:regen bc_m300:regen',
  plakat: 'bk_oase:staub bk_stern:sterne bk_zug:schnee bc_r1000:staub bc_l21:konfetti bh_drei',
  kosmos: 'bk_galaxie:sterne bk_station:sterne bk_mondland:sterne bh_pi:sterne bh_splitter:sterne',
  comic: 'bk_western:staub bk_spuk:nebel bc_r50:staub bc_race:konfetti bh_antwort:sterne',
  karte: 'bc_c50:staub',
  glas: 'bc_c150:glanz bc_ziel:glanz',
  real_: 'bs_fruehling:pollen bs_sommer:pollen bs_herbst:blaetter bs_winter:schnee bs_nebel:nebel bs_mai:blueten bs_mittsommer:gluehen bs_ostern:pollen bs_halloween:gluehen bs_karneval:konfetti bs_advent:schnee bs_silvester:konfetti'
};
const WIE = Object.fromEntries(Object.entries(ART_VON).flatMap(([st, l]) => l.split(' ').map(q => { const [id, fx] = q.split(':'); return [id, { st: st.replace('_', ''), fx: fx || '' }]; })));

const f = c => c.split(' ');
export const ARTEN = { level: 'Stufen', land: 'Landschaften', laden: 'Zum Kaufen', ziel: 'Für Challenges', geheim: 'Versteckt' };
export const BANNER = [
  ...STUFE.map(([id, t, c], i) => ({ id, t, c: f(c), art: 'level', lv: i + 1 })),
  ...LAND.map(([id, s, p]) => ({ id, t: LTITEL[s], bild: `szenen/${s}.webp`, art: 'land', k: 'banner', p })),
  ...[...LADEN].sort((a, b) => a[3] - b[3]).map(([id, t, c, p]) => ({ id, t, c: f(c), art: 'laden', k: 'banner', p })),
  ...ZIEL.map(([id, t, c, x, r]) => ({ id, t, c: f(c), x, r, art: 'ziel' })),
  ...GEHEIM.map(([id, t, c, x, r]) => ({ id, t, c: f(c), x, r, art: 'geheim' }))
].map(b => ({ ...b, ...WIE[b.id], ...(BILDER.has(b.id) && { bild: `banner/${b.id}.webp`, klein: `banner/${b.id}-s.webp` }) }));
export const BBY = Object.assign(Object.create(null), Object.fromEntries(BANNER.map(b => [b.id, b])));
/* X = gesäuberte Zusatzdaten (kauf, mi.B), lvl = Stufe */
export const besitzt = (b, X, lvl) => !!b && (b.art === 'level' ? lvl >= b.lv : b.k ? !!X.kauf[b.id] : !!X.mi.B[b.id]);

/* alles, was die Bedingungen brauchen; years = [{ y, list, goals }], B = Kontostand, X = Zusatzdaten */
export function lage(years, B, X, fotos, sammlung) {
  const L = years.flatMap(y => y.list).filter(e => e.a !== 'rest'), km = a => sum(L.filter(e => e.a === a), e => e.k), D = new Set(L.map(e => e.d)), S = Object.values(X.siege), T = Object.entries(X.mi.T), W = Object.values(X.mi.W), sp = {};
  for (const e of L) (sp[e.d] = sp[e.d] || new Set()).add(e.a);
  const med = (k, z) => B.medals.filter(m => m.k === k && (!z || m.id.endsWith(z))).length, posten = r => ['p0', 'p1', 'p2', 'l'].filter(q => r[q] > 0).length;
  return {
    L, D, J: years.map(y => y.y), tageL: [...D].sort(), ch: Math.max(0, ...B.jahre), run: km('run'), walk: km('walk'), bike: km('bike'), max: Math.max(0, ...L.filter(e => e.a === 'run').map(e => e.k)), serie: L.length ? streaks(years.flatMap(y => y.list), L.at(-1).d).best : 0,
    tage: Math.max(0, ...years.map(y => new Set(y.list.filter(e => e.a !== 'rest').map(e => e.d)).size)), ziele: med('ziel'), duell: S.filter(s => s.w && !gemeinsam(s.a)).length, team: S.filter(s => s.w && gemeinsam(s.a)).length, race: X.races.filter(r => r.ok).length,
    miss: sum(T, ([, r]) => posten(r)) + sum(W, posten), boss: W.filter(r => r.g > 0).length, tier: Math.max(0, ...Object.values(B.tiere).map(t => t.lvl)), foto: fotos, drei: Object.values(sp).some(s => s.size === 3), bday: X.bday,
    mythos: T.some(([, r]) => r.y > 0), klee: T.some(([, r]) => r.v > 0), splitter: T.some(([, r]) => r.f >= 60 && r.f % 60 === 0), alles: sammlung
  };
}
const gemeinsam = a => !!MODES[a] && !!MODES[a].m;
export const neueBanner = (c, X) => BANNER.filter(b => b.r && !X.mi.B[b.id] && (([v, z]) => v >= z - 1e-6)(b.r(c)));
