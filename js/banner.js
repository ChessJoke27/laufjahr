/* Banner für die Profilkarte: Stufen, Landschaften, Laden, Challenges und versteckte. Nur Daten und Rechnen.
   Jeder hat ein großes Bild banner/<id>.webp und ein kleines banner/<id>-s.webp; die Landschaften nutzen szenen/. Die Farbe steht dort, bis das Bild geladen ist. */
import { diffDays, moon, streaks } from './core.js';
import { MODES } from './team.js';

/* [Kennung, Name, Farbe] */
const STUFE = [
  ['bl_holz', 'Holzpfad', '#4a240c'], ['bl_kupfer', 'Kupferschmiede', '#4f2015'], ['bl_bronze', 'Bronzetor', '#40300f'], ['bl_eisen', 'Eiserne Wacht', '#1c2026'],
  ['bl_silber', 'Silberschwingen', '#3b4452'], ['bl_gold', 'Goldene Halle', '#6a4305'], ['bl_platin', 'Platinhimmel', '#1d4b55'], ['bl_saphir', 'Saphirgrotte', '#101f5c'],
  ['bl_smaragd', 'Smaragdwald', '#0a3f24'], ['bl_rubin', 'Rubinflammen', '#4d0a17'], ['bl_diamant', 'Diamantpalast', '#2a5583'], ['bl_sonne', 'Sonnenthron', '#8a3a08']
];
/* Landschaften der App: [Kennung, Bild, Preis] */
const LAND = [['bs_fruehling', 'fruehling', 40], ['bs_sommer', 'sommer', 40], ['bs_herbst', 'herbst', 40], ['bs_winter', 'winter', 40], ['bs_nebel', 'nebel', 60], ['bs_mai', 'mai', 60], ['bs_mittsommer', 'mittsommer', 80], ['bs_ostern', 'ostern', 80], ['bs_halloween', 'halloween', 90], ['bs_karneval', 'karneval', 90], ['bs_advent', 'advent', 100], ['bs_silvester', 'silvester', 120]];
const LTITEL = { fruehling: 'Frühlingswiese', sommer: 'Sommerweg', herbst: 'Herbstwald', winter: 'Winterruhe', nebel: 'Nebelmorgen', mai: 'Maiblüte', mittsommer: 'Mittsommernacht', ostern: 'Osterwiese', halloween: 'Kürbisnacht', karneval: 'Konfettistraße', advent: 'Adventsabend', silvester: 'Feuerwerk' };
const LADEN = [
  ['bk_kreide', 'Straßenkreide', '#2b4a7a', 50], ['bk_karo', 'Rechenheft', '#35507a', 50], ['bk_wiese', 'Gänseblümchen', '#2b6b2b', 60], ['bk_wolken', 'Wolkenmeer', '#3a78b8', 60],
  ['bk_kaffee', 'Kaffeepause', '#3f2415', 80], ['bk_papier', 'Papierflieger', '#b0503f', 80], ['bk_strand', 'Dünenweg', '#d8a860', 90], ['bk_leucht', 'Leuchtturm', '#142c4e', 110],
  ['bk_bambus', 'Bambuswald', '#17452c', 120], ['bk_retro', 'Arcade', '#1c0f45', 140], ['bk_neon', 'Neonstadt', '#1a0f3f', 160], ['bk_koi', 'Koiteich', '#0c3b4a', 160],
  ['bk_kirsch', 'Kirschblütenallee', '#9a4070', 180], ['bk_oase', 'Wüstenoase', '#a0552a', 180], ['bk_tiefsee', 'Tiefsee', '#061a3a', 220], ['bk_vulkan', 'Vulkaninsel', '#2a0d0a', 240],
  ['bk_wal', 'Himmelswal', '#252a6a', 260], ['bk_biblio', 'Zauberbibliothek', '#24140f', 280], ['bk_polar', 'Polarlicht', '#0a1a45', 300], ['bk_insel', 'Schwebende Inseln', '#3a5fa8', 340],
  ['bk_drache', 'Drachenhort', '#2f0f1a', 420], ['bk_stern', 'Sternwarte', '#0c1030', 480], ['bk_galaxie', 'Galaxienkern', '#0f0a35', 600], ['bk_phoenix', 'Phönixschwingen', '#5a0f1a', 750],
  ['bk_schach', 'Königsgambit', '#120c0a', 200], ['bk_zug', 'Nachtexpress', '#0d1528', 200], ['bk_candy', 'Zuckerland', '#7a3a8a', 130], ['bk_werkstatt', 'Roboterwerkstatt', '#1a2a38', 170],
  ['bk_western', 'Letzte Kutsche', '#4a1f1a', 170], ['bk_dino', 'Urzeit', '#14281c', 210], ['bk_pirat', 'Sturm auf See', '#0a1a26', 260], ['bk_tempel', 'Dschungeltempel', '#0c2418', 250],
  ['bk_wikinger', 'Drachenboot', '#141f30', 270], ['bk_pharao', 'Pharaonengrab', '#2f1c10', 290], ['bk_samurai', 'Der letzte Samurai', '#2a1020', 320], ['bk_spuk', 'Spukschloss', '#100c24', 230],
  ['bk_dampf', 'Dampfstadt', '#2a1a12', 310], ['bk_atlantis', 'Atlantis', '#06243a', 380], ['bk_station', 'Raumstation', '#080e20', 360], ['bk_mondland', 'Erdaufgang', '#07080c', 280],
  ['bk_cyber', 'Cyber-Ronin', '#140a2a', 440], ['bk_markt', 'Laternenmarkt', '#2a1430', 190], ['bk_titan', 'Der schlafende Titan', '#10221f', 650], ['bk_weltenbaum', 'Weltenbaum', '#0c1f38', 900]
];
const Z = (v, z) => [Math.min(v, z), z], ja = b => [b ? 1 : 0, 1], sum = (l, f) => l.reduce((a, e) => a + f(e), 0);
/* Für Challenges: [.., Aufgabe, Rechnung(c) => [Stand, Ziel]] */
const ZIEL = [
  ['bc_c25', 'Erste Seiten', '#2a4668', '25 Challenges in einem Jahr', c => Z(c.ch, 25)], ['bc_c50', 'Halbe Karte', '#5a3a1a', '50 Challenges in einem Jahr', c => Z(c.ch, 50)], ['bc_c100', 'Hundert Siegel', '#4a1420', '100 Challenges in einem Jahr', c => Z(c.ch, 100)], ['bc_c150', 'Trophäensaal', '#33240a', '150 Challenges in einem Jahr', c => Z(c.ch, 150)], ['bc_c200', 'Gipfel der Zweihundert', '#1a2f6a', '200 Challenges in einem Jahr', c => Z(c.ch, 200)],
  ['bc_r50', 'Warmgelaufen', '#7a2f1a', '50 km insgesamt gelaufen', c => Z(c.run, 50)], ['bc_r250', 'Landstraße', '#2f5528', '250 km insgesamt gelaufen', c => Z(c.run, 250)], ['bc_r1000', 'Tausend Kilometer', '#161f4f', '1000 km insgesamt gelaufen', c => Z(c.run, 1000)], ['bc_w200', 'Wanderlust', '#1f4030', '200 km insgesamt gegangen', c => Z(c.walk, 200)], ['bc_b1000', 'Freilauf', '#144454', '1000 km insgesamt geradelt', c => Z(c.bike, 1000)],
  ['bc_l10', 'Zweistellig', '#1f2f78', 'Ein Lauf ab 10 km', c => ja(c.max >= 10)], ['bc_l21', 'Halbmarathon', '#4f1a3f', 'Ein Lauf ab 21,1 km', c => ja(c.max >= 21.09)], ['bc_l42', 'Marathon', '#5f3a0a', 'Ein Lauf ab 42,2 km', c => ja(c.max >= 42.19)],
  ['bc_s7', 'Sieben Funken', '#6a1f14', '7 aktive Tage am Stück', c => Z(c.serie, 7)], ['bc_t100', 'Hundert Sonnen', '#a0481f', '100 aktive Tage in einem Jahr', c => Z(c.tage, 100)], ['bc_ziel', 'Versprechen gehalten', '#14483a', 'Ein Jahresziel erreicht', c => Z(c.ziele, 1)],
  ['bc_d1', 'Erster Sieg', '#45141f', '1 Duell gewonnen', c => Z(c.duell, 1)], ['bc_d10', 'Arena', '#4a2412', '10 Duelle gewonnen', c => Z(c.duell, 10)], ['bc_d30', 'Kolosseum', '#2a0c14', '30 Duelle gewonnen', c => Z(c.duell, 30)], ['bc_team', 'Hand in Hand', '#274a80', '5 gemeinsame Ziele geschafft', c => Z(c.team, 5)],
  ['bc_race', 'Startblock', '#5a1420', 'Ein offizieller Lauf mit Ergebnis', c => Z(c.race, 1)], ['bc_race5', 'Medaillenwand', '#17243a', '5 offizielle Läufe mit Ergebnis', c => Z(c.race, 5)],
  ['bc_m50', 'Schwarzes Brett', '#452a14', '50 Missionen geschafft', c => Z(c.miss, 50)], ['bc_m300', 'Geheimagentur', '#10161f', '300 Missionen geschafft', c => Z(c.miss, 300)], ['bc_g5', 'Monsterjäger', '#20301a', '5 Wochengegner besiegt', c => Z(c.boss, 5)], ['bc_g20', 'Legendäre Jagd', '#1f1038', '20 Wochengegner besiegt', c => Z(c.boss, 20)],
  ['bc_tier', 'Beste Freunde', '#8a4a35', 'Ein Begleiter auf Stufe 6', c => Z(c.tier, 6)], ['bc_foto', 'Fotowand', '#6a4a3a', '20 Fotos unter Erinnerungen', c => Z(c.foto, 20)]
];
/* Versteckte: Bedingung bleibt geheim, bis der Banner da ist */
const GEHEIM = [
  ['bh_mond', 'Mondsüchtig', '#0c0f2f', 'Bei Vollmond abends gelaufen', c => c.L.some(e => e.a === 'run' && e.t >= '19:00' && Math.abs(moon(e.d) - .5) < .02)], ['bh_neu', 'Erster Schritt des Jahres', '#2a1450', 'Am 1. Januar aktiv', c => c.L.some(e => e.d.slice(5) === '01-01')],
  ['bh_schalt', 'Schalttag', '#1a3a5a', 'Am 29. Februar aktiv', c => c.L.some(e => e.d.slice(5) === '02-29')], ['bh_pi', 'Kreiszahl', '#102a45', 'Genau 3,14 km', c => c.L.some(e => Math.round(e.k * 100) === 314)],
  ['bh_antwort', 'Die Antwort', '#0a1f2a', 'Genau 4,20 oder 42 km', c => c.L.some(e => [420, 4200].includes(Math.round(e.k * 100)))], ['bh_elf', 'Elf Uhr elf', '#6a2f7a', 'Start genau um 11:11 Uhr', c => c.L.some(e => e.t === '11:11')],
  ['bh_sturm', 'Sturmfest', '#151b2a', 'Regen, Wind und Dunkelheit in einer Runde', c => c.L.some(e => ['rain', 'wind', 'dark'].every(q => (e.q || []).includes(q)))], ['bh_drei', 'Dreikampftag', '#1f3f7a', 'Laufen, Gehen und Rad an einem Tag', c => c.drei],
  ['bh_fest', 'Bratenläufer', '#1f4a2f', 'Vom 24. bis 26. Dezember jeden Tag aktiv', c => c.J.some(y => ['24', '25', '26'].every(d => c.D.has(`${y}-12-${d}`)))], ['bh_eis', 'Eiszapfen', '#2a4a80', 'Bei −8 °C oder kälter unterwegs', c => c.L.some(e => e.w && e.w[1] <= -8)],
  ['bh_zurueck', 'Wieder da', '#5a3a2a', 'Nach vier Wochen Pause zurückgekommen', c => c.tageL.some((d, i) => i && diffDays(c.tageL[i - 1], d) > 28)], ['bh_geb', 'Kuchenrunde', '#7a3a80', 'Am eigenen Geburtstag aktiv', c => !!c.bday && c.L.some(e => e.d.slice(5) === c.bday)],
  ['bh_mythos', 'Mythos', '#2a0a3a', 'Eine mythische Lauf-Mission geschafft', c => c.mythos], ['bh_klee', 'Vierblättrig', '#12401f', 'Einen Glücksklee gezogen', c => c.klee],
  ['bh_splitter', 'Sternsplitter', '#150f45', 'Einen Sternsplitter gefunden', c => c.splitter], ['bh_alles', 'Sammlerkabinett', '#2f1a10', 'Die ganze Sammlung vollständig', c => c.alles]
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

export const ARTEN = { level: 'Stufen', land: 'Landschaften', laden: 'Zum Kaufen', ziel: 'Für Challenges', geheim: 'Versteckt' };
export const BANNER = [
  ...STUFE.map(([id, t, c], i) => ({ id, t, c, art: 'level', lv: i + 1 })),
  ...LAND.map(([id, s, p]) => ({ id, t: LTITEL[s], bild: `szenen/${s}.webp`, klein: `szenen/${s}.webp`, c: '#2a3040', art: 'land', k: 'banner', p })),
  ...[...LADEN].sort((a, b) => a[3] - b[3]).map(([id, t, c, p]) => ({ id, t, c, art: 'laden', k: 'banner', p })),
  ...ZIEL.map(([id, t, c, x, r]) => ({ id, t, c, x, r, art: 'ziel' })),
  ...GEHEIM.map(([id, t, c, x, r]) => ({ id, t, c, x, r, art: 'geheim' }))
].map(b => ({ bild: `banner/${b.id}.webp`, klein: `banner/${b.id}-s.webp`, ...b, ...WIE[b.id] }));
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
