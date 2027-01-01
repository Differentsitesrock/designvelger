globalThis.ANNONSE={"bobohome.no": "https://www.partner-ads.com/no/klikbanner.php?partnerid=58469&bannerid=111035&htmlurl="};
/* Designvelger. To veier inn: «jeg har en ledig plass» (plassen er spørsmålet, møbelet er svaret) og «jeg leter etter et møbel» (typen og kravene først, målene er frivillige).
   Hard regel: et møbel vises bare når bredde, dybde og høyde alle er innenfor målene som er skrevet inn. guard.js prøver dette mot alle varer før publisering. */
const IKON = {
  vegg: `<path d="M2 42h68"></path><rect x="14" y="20" width="44" height="22" stroke-dasharray="3 3"></rect>`,
  nisje: `<path d="M2 42h22V6h24v36h22"></path><path d="M24 6l4 4h16l4-4M28 10v32M44 10v32" opacity=".45"></path>`,
  vindu: `<path d="M2 42h68"></path><rect x="18" y="4" width="36" height="18"></rect><rect x="16" y="27" width="40" height="15" stroke-dasharray="3 3"></rect>`,
  skratak: `<path d="M2 42h68M20 2l50 32"></path><rect x="8" y="25" width="42" height="17" stroke-dasharray="3 3"></rect>`,
  klesskap: `<path d="M2 42h68"></path><rect x="22" y="5" width="28" height="34"></rect><path d="M36 5v34M33 21v4M39 21v4M25 39v3M47 39v3"></path>`,
  designstol: `<path d="M2 42h68"></path><path d="M26 8c0 9 1 15 3 18h16c4 0 5-3 5-5M29 26l-4 16M45 26l4 16M26 8c4-2 7 0 8 5l2 13"></path>`,
};
const TYPER = ['Klesskap', 'Skjenk', 'Kommode', 'Hylle', 'TV-benk', 'Skap', 'Benk', 'Skoskap', 'Konsollbord', 'Skrivebord', 'Sofa', 'Lenestol', 'Spisestol', 'Spisebord'];
const FLERE = ['klesskap', 'skjenker', 'kommoder', 'hyller', 'TV-benker', 'skap', 'benker', 'skoskap', 'konsollbord', 'skrivebord', 'sofaer', 'lenestoler', 'danske spisestoler', 'spisebord'];
const BORD = 13;
/* Av spisestoler har vi bare de danske designstolene, og det skal stå. */
const typenavn = t => t === 12 ? 'Dansk spisestol' : TYPER[t];
/* maal: bredde, dybde, høyde i cm. En blank vegg har ingen grense for dybden (utenDybde, 999): der spør vi ikke, men viser hvor langt møbelet stikker ut. z: hvor mye stedet forstørres i toppen. typer: det som naturlig står der. */
const STEDER = {
  vegg: { navn: 'Blank vegg', her: 'langs veggen', utenDybde: true, maal: [220, 999, 100], z: 1.24, typer: [1, 4, 2, 9, 3, 5, 8, 6, 7] },
  nisje: { navn: 'Nisje', her: 'i nisjen', maal: [104, 45, 205], z: 1.02, typer: [3, 5, 9, 2, 7, 1, 8, 6] },
  vindu: { navn: 'Under vindu', her: 'under vinduet', maal: [180, 50, 90], z: 1.12, typer: [1, 9, 6, 2, 4, 8, 3, 7] },
  skratak: { navn: 'Skråtak', her: 'under skråtaket', maal: [190, 45, 90], z: 1.24, typer: [1, 2, 9, 4, 6, 3, 8, 7] },
  klesskap: { navn: 'Klesskap', maal: [120, 65, 200], z: 1.04, typer: [0] },
  designstol: { navn: 'Designstol', maal: [100, 90, 110], z: 1.32, typer: [11, 12] },
  /* Den andre veien: ingen plass er oppgitt, så målene er fri (999) til noen skriver dem inn. */
  mobel: { navn: 'Et møbel', maal: [999, 999, 999], z: 1.32, typer: [1, 13, 4, 5, 3, 2, 0, 9, 8, 6, 7, 10, 11, 12] } };
/* Klesskap er et møbel, ikke et sted, og velges som type. Det står igjen i STEDER for gamle adresser. */
const NOKLER = ['vegg', 'nisje', 'vindu', 'skratak', 'designstol'];
const typeneI = t => [t];
const FIL = { 0: ['klesskap'], 3: ['hoy'], 5: ['hoy'], 7: ['hoy'], 10: ['sofa'], 11: ['stol'], 12: ['dansk'], 13: ['bord'] };
const GRENSER = [['Bredden', 20, 600], ['Dybden', 10, 200], ['Høyden', 20, 320]];
/* Ønskene. Alle er frivillige. Flere valg i samme rad betyr «eller», ulike rader betyr «og». Tallene er plasser i om.json sin fargeliste. */
const VALG = {
  tre: [['Eik', [15], '#C9A06C'], ['Valnøtt', [16], '#6A4631'], ['Ask', [17], '#D8C39E'], ['Bjørk', [18], '#E6D2AC'], ['Furu', [19], '#DDB074'], ['Teak', [20], '#A5673A'], ['Bøk', [21], '#D9AE84'], ['Alt lyst tre', [0], 'linear-gradient(90deg,#E6D2AC,#C9A06C)'], ['Alt mørkt tre', [1], 'linear-gradient(90deg,#8A5A3C,#4B3124)']],
  farge: [['Hvit', [2], '#FFFFFF'], ['Beige', [5], '#DCCBB0'], ['Grå', [4], '#A3A49F'], ['Sort', [3], '#262726'], ['Brun', [6], '#7A5540'], ['Grønn', [7], '#6E8466'], ['Blå', [8], '#5C7A92'], ['Rød og rosa', [9, 11], '#B8655C'], ['Gul og oransje', [10, 12], '#D9A441']],
  /* Hva bordplaten er laget av. Bare på spisebord, og bare når butikken sier det (engine/mobler/bord.py). */
  plate: [['Heltre', [22]], ['Trefiner', [23]], ['Laminat og malte plater', [24]], ['Marmor og stein', [25]], ['Keramikk', [26]], ['Glass', [27]], ['Metall', [28]]],
  stil: [['Lys nordisk', 1], ['Japandi', 2], ['Landlig nordisk', 4], ['Moderne', 8]],
  krav: [['Ekte tre', 'ekte'], ['Nordisk merke', 'nordisk'], ['Kjent designer', 'kjent'], ['Kan forlenges', 'uttrekk']] };
/* Kravene som vises for en type: på spisebord svarer «Bordplate» på om det er ekte tre, og bare der gir uttrekk mening. */
const kravFor = (sted, t) => VALG.krav.filter(v => sted === 'mobel' && t === BORD ? v[1] !== 'ekte' : v[1] !== 'uttrekk');
/* f.form: flisene under møbeltypene. Spisebord og sofa: formen. Lenestol: størrelsen, etter bredden. '' = alle, og møbler der vi ikke vet formen, står bare der. [kode, flis, flertall, adresse, entall, liten tekst] */
const FORMER = {
  13: [['', 'Alle'], ['r', 'Rundt', 'runde spisebord', 'rundt', 'rundt spisebord'], ['o', 'Ovalt', 'ovale spisebord', 'ovalt', 'ovalt spisebord'], ['f', 'Firkantet', 'firkantede spisebord', 'firkantet', 'firkantet spisebord']],
  10: [['', 'Alle'], ['s', 'Rett', 'rette sofaer', 'rett', 'rett sofa'], ['h', 'Hjørne', 'hjørnesofaer', 'hjorne', 'hjørnesofa'], ['j', 'Sjeselong', 'sofaer med sjeselong', 'sjeselong', 'sofa med sjeselong']],
  11: [['', 'Alle', '', '', '', 'alle bredder'], ['l', 'Liten', 'små lenestoler', 'liten', 'liten lenestol', 'under 70 cm'], ['v', 'Vanlig', 'vanlige lenestoler', 'vanlig', 'vanlig lenestol', '70 til 85 cm'], ['s', 'Romslig', 'romslige lenestoler', 'romslig', 'romslig lenestol', 'over 85 cm']] };
const stolform = b => b < 70 ? 'l' : b <= 85 ? 'v' : 's';
/* f.lik: lengden på spisebordet er en bestemt lengde, ikke en øvre grense. */
const TOM = () => ({ lik: false, form: '', plate: [], tre: [], farge: [], stil: [], type: [], krav: [], designer: '', pris: 0, sorter: 'best' });
/* f.pris er høyeste pris i kroner, 0 = ingen grense. PRISER er stegene: én søyle og ett sted på drageren for hvert, og den siste er alt over. */
const PRISER = [500, 750, 1000, 1250, 1500, 1750, 2000, 2500, 3000, 3500, 4000, 4500, 5000, 6000, 7000, 8000, 10000, 12500, 15000, 17500, 20000, 25000, 30000, 35000, 40000, 0];
const pristekst = f => f.pris ? 'Høyst ' + kr(f.pris) : 'Alle priser';
const SORT = [['best', 'Passer best'], ['pris', 'Lavest pris'], ['bredde', 'Bredest']];
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const kr = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0kr';
const cm = n => String(Math.round(n * 10) / 10).replace('.', ',');
const storBokstav = s => s[0].toUpperCase() + s.slice(1);

/* ---- Utvalget. Rene funksjoner, brukt både av siden og av guard.js. ---- */
const lesRad = r => ({ id: r[0], t: r[1], navn: r[2], merke: r[3], land: r[4], designer: r[5], b: r[6], d: r[7], h: r[8], ekte: r[9], mat: r[10], stil: r[11] | (r[5] ? 16 : 0), tilbud: r[12], ant: r[13] || 1, maks: r[14] || 0, form: r[1] === 11 ? stolform(r[6]) : r[15] || '' });
/* Klesskap, sofa og lenestol er med når plassen er stor nok til at de er et naturlig svar. */
function typerFor(sted, m) {
  const T = STEDER[sted].typer; if (sted === 'klesskap' || sted === 'designstol' || sted === 'mobel') return T;
  return T.concat(m[1] >= 35 && m[2] >= 150 ? [0] : [], m[1] >= 75 && m[0] >= 60 ? [10, 11] : []);
}
/* type brukes bare når man leter etter et møbel: da hentes bare filen med den typen. */
const filerFor = (sted, m, type) => sted === 'mobel' ? FIL[type] || ['lav'] : sted === 'designstol' ? ['dansk'] : sted === 'klesskap' ? ['klesskap'] : ['lav', 'hoy'].concat(typerFor(sted, m).includes(0) ? ['klesskap'] : [], typerFor(sted, m).includes(10) ? ['sofa', 'stol'] : []);
/* En bestemt lengde gir også bord som er opptil to centimeter kortere eller lengre, for butikkene runder av ulikt. */
const SLINGRING = .5; /* bare avrunding: 219,5 cm er 220 cm */
/* Når bare lengden på sofaen er oppgitt, gjelder den også siden som går ut i rommet på en hjørnesofa. */
const passer = (q, m, f) => !(f?.form && FORMER[q.t] && q.form !== f.form) && (f?.lik && q.t === BORD && m[0] !== 999 ? Math.abs(q.b - m[0]) <= SLINGRING : (q.t === 10 && m[1] === 999 && m[2] === 999 ? Math.max(q.b, q.d) : q.b) <= m[0]) && q.d <= m[1] && q.h <= m[2];
/* Fargene det er spurt om, som tall. Tre og farge er samme spørsmål: «eik eller beige». */
const kodeneI = f => f.tre.flatMap(i => VALG.tre[i][1]).concat(f.farge.flatMap(i => VALG.farge[i][1]));
/* Billigste tilbud i en av fargene og innenfor prisen. */
const tilbudFor = (q, koder, pris, plater = []) => q.tilbud.find(o => (!koder.length || o[0].some(x => koder.includes(x))) && (!plater.length || o[0].some(x => plater.includes(x))) && (!pris || o[1] <= pris));
const platene = f => f.plate.flatMap(i => VALG.plate[i][1]);
/* Er fargen det er spurt om, den møbelet er mest av? En hvit skjenk med eikebein er med når noen velger eik, men etter dem som er i eik. */
const hoved = (o, K) => K.includes(o[0][0]) || K.some(x => [15, 17, 18, 19, 21].includes(x) ? o[0][0] === 0 : [16, 20].includes(x) && [1, 6].includes(o[0][0]));
const KRAV = { ekte: q => q.ekte === 1 || q.ekte === 2, nordisk: q => !!q.land, kjent: q => !!q.designer, uttrekk: q => q.maks > 0 };
const stilOk = (q, f) => !f.stil.length || f.stil.some(i => q.stil & VALG.stil[i][1]), kravOk = (q, f) => f.krav.every(k => KRAV[k](q));
function poeng(q, o, sted, m) {
  const fyll = Math.min(1, q.b / m[0] / .92), hoyt = Math.min(1, q.h / m[2] / .92);
  if (sted === 'designstol') return .3 * fyll + .25 * Math.min(1, q.ant / 8) + (q.t === 11 ? .15 : 0) - .1 * Math.max(0, Math.log10(o[1] / 40000));
  if (m[0] === 999) return .5 + (q.land ? .13 : 0) + (q.designer ? .08 : 0) + (q.ekte === 1 || q.ekte === 2 ? .12 : 0) + (q.stil & 7 ? .05 : 0) + (q.merke ? 0 : -.1) - .15 * Math.max(0, Math.log10(o[1] / 20000));
  return (sted === 'nisje' || sted === 'klesskap' ? .6 * fyll + .4 * hoyt : .85 * fyll + .15 * hoyt) + (q.land ? .13 : 0) + (q.designer ? .05 : 0) + (q.ekte === 1 || q.ekte === 2 ? .08 : 0) + (q.stil & 7 ? .04 : 0) + (q.merke ? 0 : -.05) - (sted !== 'vegg' && m[0] - q.b < 1 ? .1 : 0) - .12 * Math.max(0, Math.log10(o[1] / 20000));
}
const navnet = (q, sted) => (q.merke + '|' + q.navn + (sted === 'designstol' ? q.b : '')).toLowerCase();
/* f er ønskene (se TOM). Gir [{ q: varen, o: tilbudet som vises }]. */
/* o[6]: butikken bruker samme bilde på flere farger. Da kommer møbelet etter dem der bildet viser fargen det er spurt om, og kortet sier fra. */
function finn(varer, sted, m, f) {
  const T = typerFor(sted, m), sett = new Set(), K = kodeneI(f), P = platene(f); let L = [];
  for (const q of varer) {
    if (!T.includes(q.t) || !passer(q, m, f) || (f.type.length && !f.type.includes(q.t)) || !stilOk(q, f) || !kravOk(q, f) || (f.designer && q.designer !== f.designer)) continue;
    const o = tilbudFor(q, K, f.pris, P); if (o) L.push({ q, o, p: poeng(q, o, sted, m) - (!K.length ? 0 : !hoved(o, K) ? 2 : o[6] ? 1.5 : 0) });
  }
  L.sort((a, b) => b.p - a.p || a.o[1] - b.o[1] || a.q.id - b.q.id);
  /* Samme modell i flere bredder: bare den som passer best. */
  L = L.filter(x => { const n = navnet(x.q, sted); return sett.has(n) ? false : sett.add(n); });
  if (f.sorter === 'pris') return L.sort((a, b) => a.o[1] - b.o[1]);
  if (f.sorter === 'bredde') return L.sort((a, b) => b.q.b - a.q.b || b.p - a.p);
  /* Bland typer og merker, så de første svarene viser ulike måter å bruke plassen på. */
  const nT = {}, nM = {}; for (const x of L) { const k = x.q.merke || x.q.navn; nT[x.q.t] = (nT[x.q.t] || 0) + 1; nM[k] = (nM[k] || 0) + 1; x.p -= (f.type.length === 1 || sted === 'klesskap' ? 0 : Math.min(.5, .05 * (nT[x.q.t] - 1))) + Math.min(.4, .05 * (nM[k] - 1)); }
  return L.sort((a, b) => b.p - a.p || a.o[1] - b.o[1]);
}
/* Hvor mange møbler hvert valg gir, når de andre radene står som nå. Samme regler som finn(), i én runde gjennom varene. */
function tell(varer, sted, m, f) {
  const T = typerFor(sted, m), K = kodeneI(f), P = platene(f), N = {}, inn = (k, n) => (N[k] ||= new Set()).add(n);
  for (const q of varer) {
    if (!T.includes(q.t) || !passer(q, m, f)) continue;
    const ty = !f.type.length || f.type.includes(q.t), st = stilOk(q, f), kr = kravOk(q, f), de = !f.designer || q.designer === f.designer, bill = tilbudFor(q, K, 0, P), o = !!tilbudFor(q, K, f.pris, P), n = navnet(q, sted);
    if (ty && st && kr && de) for (const rad of ['tre', 'farge']) VALG[rad].forEach((v, i) => { if (tilbudFor(q, v[1], f.pris, P)) inn(rad + i, n); });
    if (ty && st && kr && de && q.t === BORD) VALG.plate.forEach((v, i) => { if (tilbudFor(q, K, f.pris, v[1])) inn('plate' + i, n); });
    if (bill && ty && st && kr && de) inn('pris' + PRISER.findIndex(x => !x || bill[1] <= x), n);
    if (!o) continue;
    if (ty && kr && de) VALG.stil.forEach((v, i) => { if (q.stil & v[1]) inn('stil' + i, n); });
    if (st && kr && de) inn('type' + q.t, n);
    if (ty && st && kr && q.designer) inn('designer' + q.designer, n);
    if (ty && st && de) for (const k in KRAV) if (KRAV[k](q) && f.krav.every(x => x === k || KRAV[x](q))) inn('krav' + k, n);
  }
  return Object.fromEntries(Object.entries(N).map(([k, v]) => [k, v.size]));
}

/* ---- Tilstand ---- */
const $ = id => document.getElementById(id);
const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const S = { sted: 'vegg', plass: 'vegg', type: 1, mine: [null, null, null], egne: { 10: [null, null, null], 11: [null, null, null], 12: [null, null, null], 13: [null, null, null] }, side: 0, apen: '', demo: !rolig, vis: 9, om: null, treff: null, filer: {}, f: TOM() };
/* S.mine er målene brukeren selv har skrevet. De gjelder overalt, også når stedet byttes. Et felt som ikke er skrevet, viser stedets eksempel. */
/* Spisebord har sine egne mål (lengde og bredde), så dybden på en skjenk ikke blir med over til bordet. */
/* Flisen som er valgt, eller undefined når det er «Alle». */
const formen = () => S.sted === 'mobel' && S.f.form ? FORMER[S.type]?.find(x => x[0] === S.f.form) : undefined;
const rundt = () => S.type === BORD && S.f.form === 'r';
/* Spisebord og sofa har knapper for lengden. Stoler har ingen mål: lenestolen velges etter størrelse, og spisestoler er nesten like store. */
const SOFA = 10, harLengde = k => k === 'mobel' && (S.type === BORD || S.type === SOFA);
const erBord = k => k === 'mobel' && S.type === BORD, mineFor = k => k === 'mobel' && S.egne[S.type] || S.mine;
const maalFor = k => STEDER[k].maal.map((e, i) => i === 1 && STEDER[k].utenDybde ? 999 : mineFor(k)[i] ?? e);
const hent = n => S.filer[n] || (S.filer[n] = fetch('data/' + n + '.json').then(r => { if (!r.ok) throw Error(n); return r.json(); }).then(L => (S.filer[n].klar = L.map(r => ({ ...lesRad(r), fil: n })))).catch(e => { delete S.filer[n]; throw e; }));

/* ---- Toppen ---- */
/* Møbelet øverst er en egen tegning (tegn.js) av en type som passer stedet, aldri en bestemt vare. TEGN: hva vi tegner hvor. TEGNING: vanlig bredde og høyde, minste dybde for typen, og fargen når ingen er valgt. */
const TEGN = { vegg: [1, 10, 4], nisje: [3, 0, 5], vindu: [1, 6, 9], skratak: [2, 1, 4], klesskap: [0], designstol: [11, 12] };
const TEGNING = { 0: [240, 205, 45, '#F3F0EA'], 1: [200, 84, 35, '#D2B083'], 2: [130, 85, 35, '#D2B083'], 3: [100, 200, 22, '#D2B083'], 4: [190, 50, 30, '#80593F'], 5: [100, 195, 30, '#7D9274'], 6: [120, 45, 28, '#D2B083'], 7: [75, 125, 16, '#F3F0EA'], 8: [130, 78, 28, '#80593F'], 9: [140, 75, 45, '#D2B083'], 10: [215, 82, 80, '#DCCBB0'], 11: [80, 80, 65, '#7D9274'], 12: [52, 82, 45, '#80593F'], 13: [200, 75, 60, '#D2B083'] };
const STREKFARGE = { tre: ['#D2B083', '#80593F', '#D8C39E', '#E3D0AB', '#DDB074', '#A5673A', '#D9AE84', '#D2B083', '#80593F'], farge: ['#F3F0EA', '#DCCBB0', '#B3B4AF', '#3A3B3A', '#7A5540', '#7D9274', '#7C96AB', '#B8655C', '#D9A441'] };
const farge = t => { const i = S.f.tre[0], j = S.f.farge[0]; return i !== undefined && t !== 10 ? STREKFARGE.tre[i] : j !== undefined ? STREKFARGE.farge[j] : TEGNING[t][3]; };
/* Bredde og høyde på tegningen, eller null når typen ikke hører hjemme på så liten plass. */
function maalTegning(t, m) {
  const [b, h, d] = TEGNING[t]; if (m[1] < d || m[0] < b * .4 || m[2] < h * .55) return null;
  return [Math.min(b, m[0] === 999 ? b : m[0] - 4), Math.min(h, m[2] === 999 ? h : m[2] - 4)];
}
/* Typene som kan tegnes nå: bare slike vi også har treff på. Har noen valgt type selv, er det den som vises. */
function tegnbare(k) {
  const m = maalFor(k), mulig = k === 'mobel' ? [S.type] : S.f.type.length ? S.f.type : TEGN[k];
  return mulig.filter(t => maalTegning(t, m) && (S.treff?.k !== k || S.treff.T.has(t)));
}
globalThis.__GUARD__?.register('design', { STEDER, NOKLER, PRISER, VALG, TOM, KRAV, tell, lesRad, typerFor, filerFor, finn, FORMER, BORD, SLINGRING, kravFor, TEGN, TEGNING, maalTegning });
function tegnSted(k, bytte) {
  const el = $('sted-' + k), m = maalFor(k), T = tegnbare(k), t = T.length ? T[S.sted === k ? S.side % T.length : 0] : null, [b, h] = t === null ? [0, 0] : maalTegning(t, m), st = STEDER[k], fri = m[0] === 999 || m[2] === 999, W = fri ? b || 100 : m[0], Hc = fri ? h || 100 : m[2];
  el.style.cssText = `--z:${Math.min(st.z, 273 / W, (k === 'vindu' ? 116 : 209) / Hc)};--W:${W};--Hc:${Hc};--b:${b}`;
  el.innerHTML = (k === 'skratak' ? '<div class="tak"><i></i></div>' : k === 'nisje' ? '<div class="hull"></div>' : k === 'vindu' ? '<div class="vindu"></div>' : '') + (fri ? '' : '<div class="ramme"></div>') +
    (t === null ? '' : `<div class="mobel${bytte ? ' bytte' : ''}"><div class="skygge"></div>${tegning(t, b, h, farge(t))}</div>`) + (fri ? '' : `<div class="strekb"><span>${m[0]} cm</span></div><div class="strekh"><span>${m[2]} cm</span></div>`);
}
/* Møbelet man leter etter, kommer opp bak boksen. Det løfter seg bare når typen er ny, ikke når man velger farge eller pris. */
function tegnTitt() {
  const e = $('titt'), t = S.type, fo = S.f.form, id = t + fo, ny = e.dataset.t !== id; if (S.sted !== 'mobel') { e.dataset.t = ''; e.classList.remove('opp'); return; }
  const m = maalFor('mobel'), [b, h] = t === 11 ? [{ l: 64, s: 100 }[fo] || 80, 80] : fo === 'r' ? [m[0] === 999 ? 120 : Math.max(60, Math.min(200, m[0])), 75] : maalTegning(t, m) || TEGNING[t]; e.style.cssText = `--b:${b};--ho:${h}`;
  if (ny) { e.classList.remove('opp'); void e.offsetWidth; e.classList.add('opp'); e.dataset.t = id; } else e.classList.remove('opp');
  e.innerHTML = tegning(t, b, h, farge(t), fo);
}
const enEt = t => ([0, 5, 7, 8, 9, 13].includes(t) ? 'et ' : 'en ') + (t === 4 ? 'TV-benk' : TYPER[t].toLowerCase());
function tegnTopp(bytte) {
  tegnTitt(); tegnSted(S.sted, bytte); NOKLER.concat('mobel').forEach(k => $('sted-' + k).classList.toggle('pa', k === S.sted));
  const T = tegnbare(S.sted), t = T[S.side % (T.length || 1)];
  $('bytt').innerHTML = !T.length ? '<p>Du finner møblene som passer, lenger ned.</p>' : `<p>${S.sted === 'mobel' ? 'Tegning av' : 'For eksempel'} <strong>${enEt(t)}</strong></p>`;
  document.querySelectorAll('#steder button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.sted));
  $('steder').classList.toggle('gaar', S.demo);  $('antall').setAttribute('aria-live', S.demo ? 'off' : 'polite');
  $('spill').innerHTML = `<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="${S.demo ? 'M6 4v10M12 4v10' : 'M6 3.500v11l8.500-5.500z'}" ${S.demo ? 'stroke="#2E3631" stroke-width="2" stroke-linecap="round"' : 'fill="#2E3631"'}/></svg>`;
  $('spill').setAttribute('aria-label', S.demo ? 'Stopp visningen' : 'Vis stedene etter tur');
}
/* Hva siden spør om, følger bryteren. */
function visVei() {
  const mo = S.sted === 'mobel'; document.querySelectorAll('#bryter button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.vei === 'mobel') === mo));
  $('tittel').innerHTML = mo ? 'Finn møbelet du<br>har sett for deg' : 'Finn møbelet som passer<br>plassen du har ledig'; $('skjema').hidden = mo; $('topp').classList.toggle('uten', mo);
  $('hvor').textContent = mo ? 'Hva leter du etter?' : 'Hvor skal det stå?'; $('typer').hidden = !mo; ['spill', 'steder'].forEach(i => { $(i).hidden = mo; }); $('plassrad').hidden = !mo || !!S.egne[S.type]; $('bordrad').hidden = !harLengde(S.sted); $('formrad').hidden = !mo || !FORMER[S.type]; $('formspor').textContent = S.type === 11 ? 'Hvor stor skal den være?' : 'Hvilken form?'; $('maalspor').hidden = mo && S.type > 10 && S.type < 13; $('maalspor').textContent = S.type === SOFA ? 'Hvor lang kan den være?' : S.type === BORD ? rundt() ? 'Hvor stort tverrmål?' : 'Hvor langt skal det være?' : 'Hvor stort kan det være?'; $('onskedel').classList.toggle('alene', mo); $('onskedel').hidden = !mo || S.type === 12; $('endre').textContent = mo && (S.type === 11 || S.type === 12) ? 'Endre valgene' : 'Endre målene';
}
function visFelt() {
  visVei(); if (S.sted === 'mobel') { visTyper(); visFormer(); if (harLengde('mobel')) visLik(); maalFor('mobel').forEach((n, i) => { const e = feltId(i) && $(feltId(i)); if (!e) return; if (e !== document.activeElement) e.value = n === 999 ? '' : n; }); return; }
  $('maal-d').closest('label').hidden = !!STEDER[S.sted].utenDybde; maalFor(S.sted).forEach((n, i) => { const e = $('maal-' + 'bdh'[i]); if (e !== document.activeElement) e.value = n; });  }
/* Møbeltypene som fliser med ikon: alle synlige på én gang. Strektegningene er våre egne, på et felt på 48 x 40 med gulvet på 37. */
const TYPEIKON = {
  0: 'M12 4h24v30H12zM24 4v30M21.500 18v4M26.500 18v4M15 34v3M33 34v3', 1: 'M4 15h40v15H4zM17.300 15v15M30.700 15v15M14.500 21.500v2M33.500 21.500v2M20.500 21.500v2M8 30l-1 7M40 30l1 7',
  2: 'M10 9h28v24H10zM10 17h28M10 25h28M22 13h4M22 21h4M22 29h4M13 33v4M35 33v4', 3: 'M13 3v34M35 3v34M13 5h22M13 15h22M13 25h22M13 34h22M17 15V8M20 15V9M23 15V8M31 25v-7M28 25v-6M17 34v-5h7v5',
  4: 'M3 25h42v8H3zM17 25v8M31 25v8M8 33v4M40 33v4M12 6h24v14H12zM24 20v5', 5: 'M12 3h24v31H12zM24 3v19M12 22h24M12 28h24M15 9h6M15 15h6M27 9h6M27 15h6M15 34v3M33 34v3',
  6: 'M5 22h38v5H5zM10 27l-1.500 10M38 27l1.500 10', 7: 'M15 4h18v30H15zM15 14h18M15 24h18M22 7h4M22 17h4M22 27h4M17.500 34v3M30.500 34v3',
  8: 'M6 11h36v3.500H6zM10 14.500V37M38 14.500V37M10 30h28M21 11V6h6v5', 9: 'M5 13h38v3.500H5zM8 16.500L7 37M40 16.500L41 37M27 16.500h13v6.500H27.300zM33.500 19v1.500M12 13l3-7M12 13H9M15 6l5 2',
  10: 'M9 20v-7q0-3 3-3h24q3 0 3 3v7M24 10v13M4 22q0-3 2.500-3t2.500 3v2h30v-2q0-3 2.500-3t2.500 3v11H4zM8 33v4M40 33v4', 11: 'M15 19v-8q0-4 4-4h10q4 0 4 4v8M10 21q0-3 2.500-3t2.500 3v3h18v-3q0-3 2.500-3t2.500 3v11H10zM14 32l-1 5M34 32l1 5',
  12: 'M16 5h16v6H16zM17.500 11v12M30.500 11v12M24 11v12M14.500 23h19v3.500h-19zM17 26.500L15.500 37M31 26.500l1.500 10.500', 13: 'M4 14h40v4H4zM8 18v4.500h32V18M7.500 18L6 37h3l2-14.500M40.500 18L42 37h-3l-2-14.500' };
$('typer').innerHTML = STEDER.mobel.typer.map(t => `<button type="button" data-t="${t}"><svg viewBox="0 0 48 40" aria-hidden="true"><path d="${TYPEIKON[t]}"/></svg>${typenavn(t)}</button>`).join('');
function visTyper() { document.querySelectorAll('#typer button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.t === S.type)); }
/* Formen på spisebordet og sofaen, sett ovenfra. Lenestolen er den samme tegningen i tre størrelser. */
const stolikon = (x, sx, sy) => `<path vector-effect="non-scaling-stroke" transform="translate(${x} 36) scale(${sx} ${sy}) translate(-24 -37)" d="${TYPEIKON[11]}"/>`;
const FORMIKON = { 13: { '': '<rect x="4" y="6" width="17" height="12" rx="1.5"/><circle cx="33" cy="12" r="7"/><ellipse cx="22" cy="28" rx="13" ry="6"/>', r: '<circle cx="24" cy="19" r="14"/>', o: '<ellipse cx="24" cy="19" rx="20" ry="12"/>', f: '<rect x="4" y="8" width="40" height="22" rx="2"/>' },
  10: { '': '<path d="M3 4h24v10H3zM3 7.500h24M6.500 7.500V14M23.500 7.500V14M20 20h25v8H29v8h-9zM24 23.500h21M24 23.500V36"/>', s: '<path d="M4 11h40v17H4zM4 16.500h40M9.500 16.500V28M38.500 16.500V28M24 16.500V28"/>', h: '<path d="M6 3h36v14H20v18H6zM11 8h31M11 8v27M6 30.500h14M37.500 8v9"/>', j: '<path d="M4 7h40v14H19v11H4zM4 12h40M39.500 12v9M19 12v9M29 12v9"/>' },
  11: { '': stolikon(15, .72, .78) + stolikon(36, .8, .95), l: stolikon(24, .8, .88), v: stolikon(24, 1.05, .95), s: stolikon(24, 1.4, .97) } };
function visFormer() {
  const e = $('former'), F = FORMER[S.type]; if (!F) return;
  if (e.dataset.t !== String(S.type)) { e.dataset.t = S.type; e.style.setProperty('--n', F.length); e.innerHTML = F.map(x => `<button type="button" data-f="${x[0]}"><svg viewBox="0 0 48 38" aria-hidden="true">${FORMIKON[S.type][x[0]]}</svg>${x[1]}${x[5] ? `<small>${x[5]}</small>` : ''}</button>`).join(''); }
  e.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === S.f.form));
  $('annet').textContent = rundt() || S.type === SOFA ? 'Annet mål' : 'Annen lengde'; $('bord-b').closest('label').hidden = rundt() || S.type === SOFA; $('lengder').setAttribute('aria-label', rundt() ? 'Tverrmål' : 'Lengde');
}
/* Ny form: lengden står når vi har bord i den, ellers går den tilbake til «Alle». Et rundt bord har ingen egen bredde. */
function tilForm(k) {
  stopp(); S.f.form = k; const L = S.filer[FIL[S.type][0]]?.klar, E = S.egne[S.type]; if (rundt()) E[1] = null;
  if (E[0] !== null && !(L && finn(L, 'mobel', maalFor('mobel'), { ...TOM(), lik: S.f.lik, form: k, type: [S.type] }).length)) E[0] = null;
  $('bordfeil').textContent = ''; S.side = 0; S.vis = 9; adresse(); visFelt(); tegnTopp(true); return tegnSvar();
}
/* På smale skjermer følger raden med steder etter, så stedet som vises alltid er synlig. */
function rull() { const r = $('steder'), b = r.children[NOKLER.indexOf(S.sted)]; if (b && r.scrollWidth > r.clientWidth + 4) r.scrollTo({ left: b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2, behavior: rolig ? 'auto' : 'smooth' }); }
/* Prisvelgeren: tynne søyler på en strek, og en drager for høyeste pris. Søylene viser antallet i hvert steg når de andre valgene står som nå. */
function settPris(i) { stopp(); S.f.pris = PRISER[i]; S.side = 0; S.vis = 9; tegnTopp(true); tegnSvar(); }
function visPris(N) {
  const til = PRISER.indexOf(S.f.pris), T = PRISER.map((_, i) => N['pris' + i] || 0), mest = Math.max(1, ...T); $('pristekst').textContent = pristekst(S.f); $('prisvalg').textContent = S.f.pris ? pristekst(S.f).toLowerCase() : ''; $('hode-pris').classList.toggle('paa', !!S.f.pris); $('tom-pris').hidden = !S.f.pris; document.querySelectorAll('.vis').forEach(x => { x.textContent = visTekst(); }); { const n = antallValg(S.f) - (S.sted === 'mobel' ? 0 : S.f.type.length); $('tom-alle').hidden = !n; $('filtertekst').textContent = 'Filtrer og sorter' + (n ? ` (${n})` : ''); } $('pris').value = til; $('pris').style.cssText = `--andel:${til / (PRISER.length - 1)}`; $('pris').setAttribute('aria-valuetext', pristekst(S.f));
  PRISER.forEach((p, i) => { const e = $('soyler').children[i]; e.classList.toggle('inne', i <= til); e.querySelector('i').style.height = T[i] ? Math.max(3, 52 * T[i] / mest) + 'px' : '0'; e.title = `${T[i]} ${i ? p ? `fra ${kr(PRISER[i - 1])} til ${kr(p)}` : `over ${kr(PRISER[i - 1])}` : `under ${kr(p)}`}`; e.setAttribute('aria-label', `${p ? 'Høyst ' + kr(p) : 'Alle priser'} (${e.title})`); });
}
const rullTil = id => $(id).scrollIntoView({ behavior: rolig ? 'auto' : 'smooth' });
function stopp() { if (S.demo) { S.demo = false; tegnTopp(true); } }
function tilSted(k, demo) {
  const fra = S.sted; S.sted = k; if (k !== 'mobel') S.plass = k; S.side = 0; S.vis = 9; /* Valgt type følger med mellom stedene når den kan stå der. */ if (k === 'mobel') { if (fra !== 'mobel' && S.f.type.length) S.type = S.f.type[0]; S.f.type = typeneI(S.type); } else S.f.type = fra === 'mobel' ? [] : S.f.type.filter(t => typerFor(k, maalFor(k)).includes(t)); S.f.designer = ''; S.f.form = ''; if (k === 'designstol') { S.f.type = []; S.f.stil = []; S.f.krav = []; } rydd(); if (!demo) { S.demo = false; adresse(); }
  $('feil').textContent = ''; tegnTopp(); visFelt(); rull(); tegnSvar();
}
/* Adressen kan deles: #nisje-104x45x205, #vegg-220x100 uten dybde, og #mobel-skjenk eller #mobel-skjenk-160x0x90, der 0 betyr fritt. */
const kortnavn = t => TYPER[t].toLowerCase();
function adresse() { try { if (S.sted === 'mobel') { const m = maalFor('mobel'); history.replaceState(null, '', '#mobel-' + kortnavn(S.type) + (formen() ? '-' + formen()[3] : '') + (m.some(n => n !== 999) ? '-' + m.map(n => n === 999 ? 0 : n).join('x') : '')); return; } history.replaceState(null, '', '#' + S.sted + '-' + maalFor(S.sted).filter(n => n !== 999).join('x')); } catch (e) { /* uten adresse virker siden like godt */ } }
/* Klesskap var et sted før. Gamle lenker går til møbelet i stedet. */
const GAMLE = { klesskap: 0 };
function tilMobel(t, m) { if (S.egne[t]) { S.sted = 'mobel'; S.type = t; S.f.type = typeneI(t); S.demo = false; rydd(); if (harLengde('mobel') && !sjekkBord(m)) S.egne[t] = [m[0], t === BORD && !rundt() ? m[1] : 999, 999].map(n => n === 999 ? null : n); return; } S.sted = 'mobel'; S.type = t; S.f.type = typeneI(t); S.demo = false; rydd(); if (!sjekk(m)) S.mine = m.map(n => n === 999 ? null : n); }
function lesAdresse() {
  const fo = location.hash.match(/^#mobel-(?:spisebord|sofa|lenestol)-([a-z]+)\b/), b = location.hash.replace(fo ? '-' + fo[1] : '', '').match(/^#mobel-([a-z-]+?)(?:-(\d+)x(\d+)x(\d+))?$/), t = b ? TYPER.findIndex((_, i) => kortnavn(i) === b[1]) : -1;
  if (t >= 0) S.f.form = fo && FORMER[t]?.find(x => x[3] === fo[1])?.[0] || '';
  if (t >= 0) return tilMobel(t, b.slice(2, 5).map(n => +n || 999));
  const a = location.hash.match(/^#([a-z]+)(?:-(\d+)x(\d+)(?:x(\d+))?)?$/); if (!a || !(NOKLER.includes(a[1]) || GAMLE[a[1]] >= 0)) return;
  if (GAMLE[a[1]] >= 0) return tilMobel(GAMLE[a[1]], a[4] ? a.slice(2).map(Number) : [999, 999, 999]);
  if (S.sted === 'mobel') S.f.type = []; S.sted = S.plass = a[1]; S.demo = false; rydd(); const n = a.slice(2).filter(Boolean).map(Number), m = STEDER[S.sted].utenDybde ? [n[0], 999, n[n.length - 1]] : n; if (n.length && m.length === 3 && !sjekk(m)) S.mine = m.map(n => n === 999 ? null : n);
}
const sjekk = m => { const i = m.findIndex((n, j) => n !== 999 && !(n >= GRENSER[j][1] && n <= GRENSER[j][2])); return i < 0 ? '' : `${GRENSER[i][0]} må være mellom ${GRENSER[i][1]} og ${GRENSER[i][2]} cm.`; };
/* Feltene for spisebord: lengde og bredde. Høyden er 72 til 76 cm på nesten alle, og spørres det ikke om. */
const feltId = i => S.egne[S.type] ? harLengde('mobel') ? ['bord-l', S.type === BORD ? 'bord-b' : ''][i] : '' : 'krav-' + 'bdh'[i];
const lesFelt = () => S.sted === 'mobel' ? [0, 1, 2].map(i => feltId(i) ? Math.min(998, +$(feltId(i)).value.replace(/\D/g, '')) || 999 : 999) : ['b', 'd', 'h'].map(x => x === 'd' && STEDER[S.sted].utenDybde ? 999 : Math.min(998, +$('maal-' + x).value.replace(/\D/g, '')));
const sjekkBord = m => S.type === SOFA ? m[0] !== 999 && !(m[0] >= 100 && m[0] <= 450) ? 'Lengden må være mellom 100 og 450 cm.' : '' : m[0] !== 999 && !(m[0] >= 60 && m[0] <= 450) ? `${rundt() ? 'Tverrmålet' : 'Lengden'} må være mellom 60 og 450 cm.` : m[1] !== 999 && !(m[1] >= 50 && m[1] <= 200) ? 'Bredden må være mellom 50 og 200 cm.' : '';
function skrivMaal(ferdig, alle) {
  const m = lesFelt(), egne = harLengde(S.sted), feil = egne ? sjekkBord(m) : sjekk(m); $(egne ? 'bordfeil' : S.sted === 'mobel' ? 'kravfeil' : 'feil').textContent = ferdig ? feil : ''; if (feil) return false;
  const foer = maalFor(S.sted), ny = m.map((n, i) => n === 999 ? (S.sted === 'mobel' ? null : S.mine[i]) : n !== foer[i] || alle || egne ? n : S.mine[i]), endret = m.join() !== foer.join(); if (egne) S.egne[S.type] = ny; else S.mine = ny; if (S.sted !== 'mobel') visFelt();
  if (endret) { S.side = 0; S.vis = 9; adresse(); tegnTopp(true); tegnSvar(); } return true;
}

/* ---- Svarene ---- */
const HAKE = '<svg viewBox="0 0 18 22" aria-hidden="true"><path d="M3 11.5l4 4 8-9" stroke="#4F6154"/></svg>', NEI = '<svg viewBox="0 0 18 22" aria-hidden="true"><path d="M4 11.5h10" stroke="#A08C78"/></svg>';
function plass(q, m) {
  const luft = [m[0] - q.b, m[1] - q.d, m[2] - q.h], i = luft.indexOf(Math.min(...luft)); 
  if (luft[i] < 2) return [0, `Får akkurat plass i ${['bredden', 'dybden', 'høyden'][i]}, mål nøye`];
  if (m[0] === 999 || (S.sted === 'mobel' && m.includes(999))) return [1, 'Får plass i målene du skrev inn'];
  if (m[1] === 999) return [1, `Får plass, og stikker ${cm(q.d)} cm ut fra veggen`];
  return [1, `Får plass, med ${cm(luft[0])} cm til overs i bredden`];
}
const TRE = { 15: 'eik', 16: 'valnøtt', 17: 'ask', 18: 'bjørk', 19: 'furu', 20: 'teak', 21: 'bøk' };
const PLATE = { 22: [1, 'Bordplate i heltre'], 23: [1, 'Bordplate med ekte trefiner'], 24: [0, 'Bordplate i laminat eller plater, ikke heltre'], 25: [1, 'Bordplate i marmor eller annen stein'], 26: [1, 'Bordplate i keramikk'], 27: [1, 'Bordplate i glass'], 28: [1, 'Bordplate i metall'] };
/* Hva platen er av, og hvor langt bordet blir. Vet vi bare treslaget, sier vi at resten mangler. */
function bordbevis(q, o) { const p = PLATE[o[0].find(x => x > 21)], slag = TRE[o[0].find(x => x > 14 && x < 22)]; return [p || [0, slag ? `${storBokstav(slag)}, men butikken sier ikke om platen er heltre` : 'Butikken sier ikke hva platen er laget av']].concat(q.maks ? [[1, `Kan forlenges til ${cm(q.maks)} cm`]] : []); }
function bevis(q, m, o) {
  const slag = TRE[o[0].find(x => x > 14 && x < 22)];
  const L = [q.land ? [1, `${q.land} merke, ${q.merke}`] : [0, q.merke ? `${q.merke} er ikke på listen vår over nordiske merker` : 'Butikken oppgir ikke merket']];
  if (o[6] && kodeneI(S.f).length) L.unshift([0, 'Finnes i fargen du valgte, men bildet kan vise en annen']);
  if (q.designer) L.push([1, 'Tegnet av ' + q.designer]);
  if (q.t === BORD) { const n = q.land ? 1 : 0; L.splice(n, 0, ...bordbevis(q, o)); return tilListe(L); }
  if (!(S.sted === 'designstol')) L.push([[1, 'Har heltre'], [1, 'Ekte trefiner'], [0, slag ? `Plater som ser ut som ${slag}, ikke heltre` : 'Laget av plater, ikke heltre']][q.t < 10 ? q.ekte - 1 : -1] || (q.mat ? [1, 'Materiale: ' + q.mat] : [0, 'Butikken oppgir ikke materialet']));
  if (m.some(n => n !== 999)) L.push(plass(q, m)); return tilListe(L);
}
const tilListe = L => L.map(([ja, t]) => `<li>${ja ? HAKE : NEI}<span>${esc(t)}</span></li>`).join('');
const bildeAv = o => o[4];
/* Annonselenker (annonse.json, lagt inn av build_dist.py): byttes først når lenken skrives ut. Rangeringen ser bare butikkens egen adresse. Merkingen ligger i felles/pris.css. */
const til = u => { const l = (globalThis.ANNONSE || {})[new URL(u).host.replace(/^www\./, '')]; return l ? l + u : u; };
/* Følg prisen: samme møbel i samme farge. Filen huskes, så listen kan hentes uten å laste hele utvalget. */
const folgId = (q, o) => q.id + '|' + o[0].join('-');
function fulgt(id) {
  const [nr, kode] = id.split('|');
  for (const [fil, p] of Object.entries(S.filer)) { const q = p.klar?.find(q => q.id === +nr), o = q?.tilbud.find(o => o[0].join('-') === kode); if (o && S.om) return { navn: q.navn, pris: o[1], url: til(o[3]), butikk: S.om.butikker[o[2]], husk: { fil } }; }
  return null;
}
async function visFulgte() {
  Pris.start({ nokkel: 'design', finn: fulgt, sted: () => S.om && $('folger') });
  const F = [...new Set(Object.values(Pris.liste()).map(v => v.fil))].filter(Boolean); if (!F.length) return;
  try { S.om ||= await fetch('data/om.json').then(r => r.json()); await Promise.all(F.map(hent)); Pris.tegn(); } catch (e) { /* listen vises når dataene er på plass */ }
}
/* Bilde og navn går rett til butikken i ny fane. Bare prisen med ikonet åpner prisvinduet, på alle møbler: graf, andre butikker og «Følg prisen». Historikken ligger i små filer som hentes først da. */
const PF = {}, prisfil = n => PF[n] ||= fetch(`data/pris/${n}.json`).then(r => { if (!r.ok) throw Error(n); return r.json(); }).catch(e => { delete PF[n]; throw e; });
function apnePris(id, bilde) {
  const [nr, kode] = id.split('|'); let q, o; for (const p of Object.values(S.filer)) for (const x of p.klar || []) if (x.id === +nr && (o = x.tilbud.find(o => o[0].join('-') === kode && o[3] === S.lenke))) { q = x; break; }
  if (!q) return; const B = S.om.butikker;
  Pris.vis({ id, navn: q.navn, under: `${TYPER[q.t]}, ${cm(q.b)} × ${cm(q.d)} × ${cm(q.h)} cm`, bilde, pris: o[1], butikk: B[o[2]], url: til(o[3]), pd: o[7], andreTittel: 'Andre butikker med samme møbel', andreNote: 'I lignende farge. Sjekk at stoff og utgave er lik før du sammenligner.', historikk: prisfil(`${q.fil}-${q.id % 40}`).then(f => ({ h: f[id][0], andre: f[id][1].map(x => ({ butikk: B[x[0]], pris: x[1], url: til(x[2]) })) })) });
}
function kort({ q, o }, i, m) {
  const farger = new Set(q.tilbud.map(x => x[0].join())).size, hos = S.om.butikker[o[2]];
  return `<article data-id="${esc(folgId(q, o))}" data-u="${esc(o[3])}"><a class="bilde" href="${esc(til(o[3]))}" target="_blank" rel="sponsored noopener" tabindex="-1" aria-hidden="true"><img src="${esc((globalThis.BILDE || bildeAv)(o, q))}" alt="" loading="lazy" decoding="async">${i === 0 && S.f.sorter === 'best' ? `<span>${S.sted === 'mobel' && !m.some(n => n !== 999) ? 'Beste treff' : 'Passer best'}</span>` : ''}</a>
<h3 class="navn"><a href="${esc(til(o[3]))}" target="_blank" rel="sponsored noopener">${esc(q.navn)}</a>${Pris.prisknapp(folgId(q, o), o[1])}</h3><p class="dempet">${TYPER[q.t]}, ${q.form === 'r' ? `${cm(q.b)} cm i tverrmål, ${cm(q.h)} cm høyt` : `${cm(q.b)} × ${cm(q.d)} × ${cm(q.h)} cm`}${farger > 1 ? `, ${farger} ${q.t === BORD ? 'utgaver' : 'farger'}` : ''}</p><ul>${bevis(q, m, o)}</ul>
${Pris.dom(o[7] && { ...o[7], h: 0 })}
<div class="valg"><a href="${esc(til(o[3]))}" target="_blank" rel="sponsored noopener">Se hos ${esc(hos)}</a></div></article>`;
}
/* ---- Ønskene ---- */
const antallValg = f => f.plate.length + f.tre.length + f.farge.length + f.stil.length + (S.sted === 'mobel' ? 0 : f.type.length) + f.krav.length + (f.designer ? 1 : 0) + (f.pris ? 1 : 0);
function endre(rad, v) { stopp(); const f = S.f; if (rad === 'type' && S.sted === 'mobel') return tilType(v); if (rad === 'alt') f.type = []; else if (rad === 'pris') f.pris = 0; else if (rad === 'designer') f.designer = ''; else f[rad] = f[rad].includes(v) ? f[rad].filter(x => x !== v) : f[rad].concat(v); S.side = 0; S.vis = 9; if (S.sted === 'mobel') visTyper(); tegnTopp(true); return tegnSvar(); }
/* Valg som ikke vises for typen, skal heller ikke virke i det skjulte. */
function rydd() { const f = S.f; f.lik = erBord(S.sted); if (!f.lik) f.plate = []; const K = kravFor(S.sted, S.type).map(v => v[1]); f.krav = f.krav.filter(x => K.includes(x)); }
/* Ny type: ønskene står, men en designer hører til typen. */
function tilType(t) { S.type = t; S.f.type = typeneI(t); S.f.designer = ''; S.f.form = ''; rydd(); S.side = 0; S.vis = 9; adresse(); visFelt(); tegnTopp(true); return tegnSvar(); }
/* Uten tall (n er null) vises valget alltid. */
const brikke = (rad, v, navn, n, sve) => { const pa = rad === 'type' && S.sted === 'mobel' ? v === S.type : S.f[rad].includes(v); return `<button type="button" data-rad="${rad}" data-v="${v}" aria-pressed="${pa}"${!n && n !== null && !pa ? ' disabled' : ''}>${sve ? `<i style="background:${sve}"></i>` : ''}${esc(navn)}${n === null ? '' : `<small>${n || 0}</small>`}</button>`; };
function tegnOnsker(N, k, m) {
  const mo = k === 'mobel', stol = k === 'designstol', medDesigner = stol || (mo && S.type > 10), T = mo ? STEDER.mobel.typer : [...new Set(STEDER[k].typer.concat(0, 10, 11))], aktiv = document.activeElement?.closest?.('#onsker button, #typevalg button'), fokus = aktiv && (aktiv.dataset.apne ? `[data-apne="${aktiv.dataset.apne}"]` : `[data-rad="${aktiv.dataset.rad}"][data-v="${aktiv.dataset.v}"]`);
  const rad = (navn, inn, vis = true) => vis ? `<div class="onske" role="group" aria-label="${navn}"><span>${navn}</span><div>${inn}</div></div>` : '';
  /* Treslag vi ikke har her, tar ikke plass. */
  const fargerad = n => VALG[n].map((v, i) => N[n + i] || S.f[n].includes(i) ? brikke(n, i, v[0], N[n + i], v[2]) : '').join('');
  const f = S.f, valgt = r => f[r].map(i => VALG[r][i][0]), mulig = typerFor(k, m), grunn = t => mulig.includes(t) ? '' : t === 0 ? 'Klesskap krever minst 150 cm høyde' + (m[1] < 35 ? ' og 35 cm dybde' : '') : t === 10 || t === 11 ? 'Sofa og lenestol krever ' + (m[1] < 75 ? 'minst 75 cm dybde' : 'minst 60 cm bredde') : '';
  /* Møbeltypen har sin egen rad under stedet. Typer som ikke får plass, er grå og sier hvorfor. */
  $('typerad').hidden = mo || stol; if (!mo && !stol) $('typevalg').innerHTML = `<button type="button" data-rad="alt" data-v="" aria-pressed="${!f.type.length}">Alt som får plass</button>${[...T].sort((a, b) => !N['type' + a] - !N['type' + b]).map(t => brikke('type', t, TYPER[t], N['type' + t] || 0).replace('>', grunn(t) ? ` title="${grunn(t)}">` : '>')).join('')}`;
  /* Filterraden: [nøkkel, navn, det som er valgt, innhold]. Bare én boks er åpen om gangen, og det som er valgt, står på knappen også når den er lukket. Prisen står fast i index.html, så drageren ikke tegnes på nytt mens man drar. */
  const DELER = [
    mo && S.type === BORD ? ['plate', 'Bordplate', valgt('plate'), `<div class="onske typene">${VALG.plate.map((v, i) => N['plate' + i] || f.plate.includes(i) ? brikke('plate', i, v[0], N['plate' + i]) : '').join('')}</div><p class="dempet">Bord der butikken ikke sier hva platen er laget av, er ikke med når du velger her.</p>`] : null,
    ['tre', mo && S.type === 10 ? 'Treslag i beina' : 'Treslag', valgt('tre'), `<div class="onske typene">${fargerad('tre') || '<p class="dempet">Ingen av disse er merket med treslag.</p>'}</div>`],
    ['farge', 'Farge', valgt('farge'), `<div class="onske typene">${fargerad('farge')}</div>`],
    stol ? null : ['stil', 'Stil', valgt('stil'), `<div class="onske typene">${VALG.stil.map((v, i) => brikke('stil', i, v[0], N['stil' + i])).join('')}</div>`],
    stol ? ['krav', 'Designer', f.designer ? [f.designer] : [], rad('Designer', '<select id="f-designer" aria-label="Designer"></select>')] : ['krav', medDesigner ? 'Krav og designer' : 'Krav', f.krav.map(x => VALG.krav.find(v => v[1] === x)[0]).concat(f.designer || []), `<div class="onske typene">${kravFor(k, S.type).map(v => brikke('krav', v[1], v[0], N['krav' + v[1]])).join('')}</div>` + rad('Designer', '<select id="f-designer" aria-label="Designer"></select>', medDesigner)]].filter(Boolean);
  $('onsker').innerHTML = `${DELER.map(([n, navn, v, inn]) => { const pa = S.apen === n; return `<div class="fp"><button type="button" class="hode${v.length ? ' paa' : ''}" data-apne="${n}" aria-expanded="${pa}" aria-controls="felt-${n}"><span>${navn}<b>${esc(v.join(', '))}</b></span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.500 5l4.500 4.500L11.500 5" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${v.length ? kryss(n, navn) : ''}<div class="felt" id="felt-${n}"${pa ? '' : ' hidden'}>${inn}<button type="button" class="vis" data-lukk>${visTekst()}</button></div></div>`; }).join('')}`;
  if (medDesigner) { liste('f-designer', [['', 'Alle designere']].concat(Object.keys(N).filter(x => x.startsWith('designer')).sort((a, b) => N[b] - N[a] || a.localeCompare(b)).map(d => [d.slice(8), `${d.slice(8)} (${N[d]})`])), S.f.designer); $('f-designer').onchange = e => { stopp(); S.f.designer = e.target.value; S.vis = 9; tegnSvar(); }; }
  if (fokus) document.querySelector(`#onsker ${fokus}, #typevalg ${fokus}`)?.focus({ preventScroll: true });
}
function tegnValgte() {
  const f = S.f, L = [...['plate', 'tre', 'farge', 'stil'].flatMap(r => f[r].map(i => [r, i, VALG[r][i][0]])), ...(S.sted === 'mobel' ? [] : f.type).map(t => ['type', t, TYPER[t]]), ...f.krav.map(k => ['krav', k, VALG.krav.find(v => v[1] === k)[0]]), ...(f.designer ? [['designer', '', f.designer]] : []), ...(f.pris ? [['pris', '', pristekst(f)]] : [])];
  $('valgte').innerHTML = L.map(([r, v, t]) => `<button type="button" data-rad="${r}" data-v="${v}" aria-label="Ta bort ${esc(t)}">${esc(t)}<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>`).join('') + (L.length > 1 ? '<button type="button" class="lenke" id="nullstill">Ta bort alle</button>' : '');
  if ($('nullstill')) $('nullstill').onclick = nullstill;
}
const liste = (id, L, valgt) => { $(id).innerHTML = L.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(valgt) ? ' selected' : ''}>${esc(t)}</option>`).join(''); };
const kryss = (n, navn) => `<button type="button" class="tom" data-tom="${n}" aria-label="Fjern ${navn.toLowerCase()}"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>`;
/* Krysset på et filter tømmer hele filteret. Uten navn tømmes alle i raden, men stedet, målene og møbeltypen står. */
function tom(n) { stopp(); const f = S.f; (n ? [n] : ['pris', 'plate', 'tre', 'farge', 'stil', 'krav']).forEach(x => { if (x === 'pris') f.pris = 0; else f[x] = []; if (x === 'krav') f.designer = ''; }); S.side = 0; S.vis = 9; if (S.sted === 'mobel') visTyper(); tegnTopp(true); return tegnSvar(); }
const visTekst = () => S.tall ? `Vis ${S.tall} ${S.tall === 1 ? 'treff' : S.sted === 'mobel' ? FLERE[S.type] : S.sted === 'designstol' ? 'stoler' : 'møbler'}` : 'Ingen treff';
function apne(n) { S.apen = n; document.querySelectorAll('.hode').forEach(x => { const pa = x.dataset.apne === n; x.setAttribute('aria-expanded', pa); $('felt-' + x.dataset.apne).hidden = !pa; }); }
/* På mobil ligger filtrene og sorteringen i en skuff nederfra. */
function skuff(pa) { if (document.body.classList.contains('skuff') === pa) return; document.body.classList.toggle('skuff', pa); $('filterknapp').setAttribute('aria-expanded', pa); ['role', 'aria-modal'].forEach((n, i) => pa ? $('filterrad').setAttribute(n, ['dialog', 'true'][i]) : i ? $('filterrad').removeAttribute(n) : $('filterrad').setAttribute(n, 'group')); (pa ? $('lukk') : $('filterknapp')).focus({ preventScroll: true }); }
const klikk = e => { const h = e.target.closest('[data-apne]'); if (h) { stopp(); return apne(S.apen === h.dataset.apne ? '' : h.dataset.apne); } const x = e.target.closest('[data-tom]'); if (x) { const n = x.dataset.tom; apne(document.body.classList.contains('skuff') ? S.apen : ''); document.querySelector(`[data-apne="${n || 'pris'}"]`)?.focus({ preventScroll: true }); return tom(n); } if (e.target.closest('[data-lukk]')) { const n = S.apen, mob = document.body.classList.contains('skuff'); apne(''); skuff(false); if (mob) rullTil('overskrift'); else document.querySelector(`[data-apne="${n}"]`)?.focus({ preventScroll: true }); return; } const b = e.target.closest('[data-rad]'); if (b) endre(b.dataset.rad, /^\d+$/.test(b.dataset.v) ? +b.dataset.v : b.dataset.v); };
let runde = 0;
async function tegnSvar() {
  const k = S.sted, m = maalFor(k), f = S.f, stol = k === 'designstol', mo = k === 'mobel', ord = mo ? formen()?.[2] || FLERE[S.type] : stol ? 'stoler' : 'møbler', nr = ++runde;
  $('overskrift').textContent = mo ? storBokstav(ord) + (m.some(n => n !== 999) ? erBord(k) ? rundt() ? ' i størrelsen du vil ha' : ' i lengden du vil ha' : ' du har plass til' : antallValg(f) ? ' med det du ba om' : ' å velge mellom') : stol ? 'Danske designstoler du har plass til' : k === 'klesskap' ? 'Klesskap du har plass til' : 'Dette har du plass til ' + STEDER[k].her;
  const filer = filerFor(k, m, S.type); let varer = [];
  if (!filer.every(n => S.filer[n]?.klar)) $('antall').textContent = 'Henter møblene …';
  try { S.om ||= await fetch('data/om.json').then(r => r.json()); varer = (await Promise.all(filer.map(hent))).flat(); }
  catch (e) { if (nr === runde) { $('antall').textContent = 'Vi fikk ikke hentet møblene.'; $('kort').innerHTML = '<div class="tomt"><p>Sjekk nettet ditt og prøv en gang til.</p><button type="button" class="lenke" id="igjen">Prøv igjen</button></div>'; $('igjen').onclick = tegnSvar; } return; }
  if (nr !== runde) return;
  const L = finn(varer, k, m, f), N = tell(varer, k, m, f), foer = tegnbare(k).join(); S.tall = L.length; tegnOnsker(N, k, m); if (harLengde(k)) { const fo = document.activeElement?.dataset?.l; visLik(varer, m, f); if (fo) document.querySelector(`#lengder [data-l="${fo}"]`)?.focus({ preventScroll: true }); } visPris(N);
  S.treff = { k, T: new Set(TYPER.map((_, t) => t).filter(t => N['type' + t])) }; if (tegnbare(k).join() !== foer) tegnTopp(true);
  tegnValgte(); liste('f-sorter', harLengde(k) ? SORT.map(x => x[0] === 'bredde' ? ['bredde', 'Lengst'] : x) : SORT, f.sorter);
  const grense = erBord(k) ? [m[0] === 999 ? '' : rundt() ? `${m[0]} cm i tverrmål` : f.lik ? `${m[0]} cm ${L.length === 1 ? 'langt' : 'lange'}` : `høyst ${m[0]} cm lange`, m[1] === 999 ? '' : `høyst ${m[1]} cm ${L.length === 1 ? 'bredt' : 'brede'}`].filter(Boolean).join(' og ') : S.type === SOFA && mo ? m[0] === 999 ? '' : `${m[0]} cm ${L.length === 1 ? 'lang' : 'lange'}` : m.map((n, i) => n === 999 ? '' : `${n} cm ${['bred', 'dyp', 'høy'][i]}`).filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' og $1');
  $('antall').textContent = mo ? `${L.length || 'Ingen'} ${L.length === 1 && formen()?.[4] || ord}${grense ? (erBord(k) ? ', ' : ', høyst ') + grense : ''}${f.pris ? `, ${pristekst(f).replace(/^[HF]/, c => c.toLowerCase())}` : ''}.` : `${L.length ? `${L.length} ${ord} får plass på` : 'Ingen møbler får plass på'} ${m[0]} cm bredde${m[1] === 999 ? '' : `, ${m[1]} cm dybde`} og ${m[2]} cm høyde${f.pris ? `, ${pristekst(f).replace(/^[HF]/, c => c.toLowerCase())}` : ''}.`;
  $('kort').innerHTML = L.slice(0, S.vis).map((x, i) => kort(x, i, m)).join('') || tomt(varer, m);
  document.querySelectorAll('.bilde img').forEach(i => { i.onerror = () => i.parentNode.classList.add('uten'); });
  if ($('uten-valg')) $('uten-valg').onclick = nullstill;
  $('flere').hidden = L.length <= S.vis;
}
function tomt(varer, m) {
  const valgt = antallValg(S.f) > 0; if (harLengde(S.sted) && !valgt) return `<div class="tomt"><p>Vi har ingen ${formen()?.[2] || FLERE[S.type]} ${S.type === SOFA ? 'som er så korte' : 'med akkurat de målene'}. Prøv en av størrelsene som har et tall ved siden av seg.</p></div>`;
  return `<div class="tomt"><p>${valgt ? S.sted === 'mobel' ? 'Vi har ingen som oppfyller alle kravene dine samtidig. Prøv å ta bort et av dem.' : 'Ingenting passer med alle valgene dine samtidig. Målene rører vi ikke, men du kan ta bort de andre valgene.' : 'Vi har ingen møbler som er så små. Sjekk at bredde, dybde og høyde står i riktig felt.'}</p>${valgt ? '<button type="button" class="lenke" id="uten-valg">Ta bort valgene</button>' : ''}</div>`;
}
function nullstill() { stopp(); S.f = { ...TOM(), sorter: S.f.sorter, lik: S.f.lik, form: S.f.form, type: S.sted === 'mobel' ? typeneI(S.type) : [] }; if (S.sted === 'mobel') visTyper(); S.side = 0; S.vis = 9; tegnTopp(true); tegnSvar(); }

/* ---- Oppstart ---- */
if (globalThis.localStorage) visFulgte();
$('kort').addEventListener('click', e => { const b = e.target.closest('[data-pris]'), a = b?.closest('article'); if (a) { S.lenke = a.dataset.u; apnePris(a.dataset.id, a.querySelector('img')?.src); } });
$('steder').innerHTML = NOKLER.map(k => `<button type="button" data-k="${k}"><svg viewBox="0 0 72 46" aria-hidden="true">${IKON[k]}</svg>${STEDER[k].navn}<i></i></button>`).join('');
NOKLER.concat('mobel').forEach(k => { const d = document.createElement('div'); d.className = 'sted-i'; d.id = 'sted-' + k; $('scene').append(d); });
document.querySelectorAll('#steder button').forEach(b => { b.onclick = () => tilSted(b.dataset.k); });
document.querySelectorAll('#bryter button').forEach(b => { b.onclick = () => tilSted(b.dataset.vei === 'mobel' ? 'mobel' : S.plass); });
/* Lengden man vil ha: «Alle» er valgt fra start, de vanlige lengdene er knapper med antall, og feltet er for alt annet. Guidene bruker maal som høyeste lengde (lik = false). Plass til: 60 cm per person, vanlig tommelfingerregel. */
const LENGDER = [999, ...[...Array(19).keys()].map(i => 80 + i * 10)], SOFALENGDER = [999, 160, 180, 200, 220, 240, 260, 280, 300], TALLORD = { 2: 'to', 4: 'fire', 6: 'seks', 8: 'åtte', 10: 'ti', 12: 'tolv' };
const settLengde = n => { stopp(); S.egne[S.type][0] = n === 999 ? null : n; $('bord-l').value = n === 999 ? '' : n; $('bordfeil').textContent = ''; S.side = 0; S.vis = 9; adresse(); tegnTopp(true); tegnSvar(); };
function visLik(varer, m, f) {
  const l = maalFor('mobel')[0], n = 2 * Math.floor(l / 60);
  $('bordhjelp').textContent = S.type === SOFA ? l === 999 ? 'Velg den største lengden du har plass til.' : `Viser sofaer der den lengste siden er høyst ${l} cm.` : rundt() ? 'Tverrmålet er målt uten ileggsplater.' : l === 999 ? 'Lengden er målt uten uttrekk. På runde bord er det tverrmålet.' : `Viser bare bord som er ${l} cm.` + (l >= 120 && TALLORD[n] ? ` Et avlangt bord på ${l} cm har plass til ${TALLORD[n]} på langsidene.` : '');
  const rad = $('lengder'), sto = rad.scrollLeft; if (varer) rad.innerHTML = (S.type === SOFA ? SOFALENGDER : LENGDER).filter(x => x === 999 || !rundt() || x <= 160).map(x => { const t = finn(varer, 'mobel', [x, m[1], m[2]], f).length, pa = x === l; return `<button type="button" data-l="${x}" aria-pressed="${pa}"${t || pa ? '' : ' disabled'}>${x === 999 ? 'Alle' : x + ' cm'}<small>${t}</small></button>`; }).join('');
  rad.scrollLeft = sto; const p = rad.querySelector('[aria-pressed=true]'); if (p && (p.offsetLeft < rad.scrollLeft || p.offsetLeft + p.offsetWidth > rad.scrollLeft + rad.clientWidth)) rad.scrollLeft = p.offsetLeft - (rad.clientWidth - p.offsetWidth) / 2;
}
$('former').onclick = e => { const b = e.target.closest('button'); if (b) tilForm(b.dataset.f); };
$('lengder').onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = +b.dataset.l; settLengde(v); };
document.querySelectorAll('#typer button').forEach(b => { b.onclick = () => tilType(+b.dataset.t); });
$('spill').onclick = () => { S.demo = !S.demo; tegnTopp(true); };
$('skjema').onsubmit = e => { e.preventDefault(); stopp(); if (skrivMaal(true, true)) { document.activeElement.blur(); rullTil('hvor'); } };
['maal-b', 'maal-d', 'maal-h', 'krav-b', 'krav-d', 'krav-h', 'bord-l', 'bord-b'].forEach(x => { const e = $(x); e.onfocus = () => { stopp(); e.select(); }; e.oninput = () => { const r = e.value.replace(/\D/g, ''); if (r !== e.value) e.value = r; skrivMaal(false); }; e.onblur = () => skrivMaal(true); });
$('f-sorter').onchange = e => { stopp(); S.f.sorter = e.target.value; S.vis = 9; tegnSvar(); };
$('filterrad').onclick = klikk; $('typevalg').onclick = klikk; $('valgte').onclick = klikk; $('endre').onclick = () => rullTil(S.sted === 'mobel' ? 'hvor' : 'topp');
$('soyler').innerHTML = PRISER.map(() => '<button type="button" tabindex="-1"><i></i></button>').join(''); [...$('soyler').children].forEach((e, i) => { e.onclick = () => settPris(S.f.pris === PRISER[i] ? PRISER.length - 1 : i); }); $('pris').max = PRISER.length - 1; $('pris').oninput = e => settPris(+e.target.value);
$('filterknapp').onclick = () => { stopp(); apne('tre'); skuff(true); }; $('lukk').onclick = $('slor').onclick = () => { skuff(false); apne(''); };
if (document.addEventListener) {
  document.addEventListener('pointerdown', e => { if (S.apen && !document.body.classList.contains('skuff') && !e.target.closest('.fp')) apne(''); });
  document.addEventListener('keydown', e => { const n = S.apen, i = document.body.classList.contains('skuff'); if (e.key === 'Escape' && (n || i)) { apne(''); i ? skuff(false) : document.querySelector(`[data-apne="${n}"]`)?.focus({ preventScroll: true }); } });
  const smal = matchMedia('(max-width:760px)'), flytt = () => { $(smal.matches ? 'sortplass' : 'linje').append($('sorter')); if (!smal.matches) skuff(false); }; smal.addEventListener('change', flytt); flytt();
}
$('flere').onclick = () => { stopp(); S.vis += 12; tegnSvar(); };
addEventListener('hashchange', () => { lesAdresse(); tegnTopp(); visFelt(); tegnSvar(); });
/* Visningen går videre bare mens toppen er synlig, og stopper ved første valg. */
setInterval(() => { if (!S.demo || document.hidden || $('topp').getBoundingClientRect().bottom < 60) return; const n = tegnbare(S.sted).length; if (!S.side && n > 1) { S.side = 1; tegnTopp(true); } else tilSted(NOKLER[(NOKLER.indexOf(S.sted) + 1) % NOKLER.length], true); }, 3600);
lesAdresse(); NOKLER.forEach(k => tegnSted(k)); visFelt(); tegnTopp(); rull(); tegnSvar();
fetch('data/om.json').then(r => r.json()).then(o => { const d = new Date(o.dato + 'T12:00'); $('bunn').innerHTML = `<p>Prisene ble sist lest ${d.toLocaleDateString('nb-NO', { day: 'numeric', month: 'long', year: 'numeric' })}. Sjekk alltid mål og pris hos butikken før du bestiller.</p><p>Noen lenker kan gi oss provisjon når du handler. Det koster deg ingenting, og det påvirker aldri hva vi viser eller rekkefølgen.</p>`; }).catch(() => {});
