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
const TYPER = ['Klesskap', 'Skjenk', 'Kommode', 'Hylle', 'TV-benk', 'Skap', 'Benk', 'Skoskap', 'Konsollbord', 'Skrivebord', 'Sofa', 'Lenestol', 'Spisestol'];
const FLERE = ['klesskap', 'skjenker', 'kommoder', 'hyller', 'TV-benker', 'skap', 'benker', 'skoskap', 'konsollbord', 'skrivebord', 'sofaer', 'lenestoler', 'danske spisestoler'];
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
  mobel: { navn: 'Et møbel', maal: [999, 999, 999], z: 1.32, typer: [1, 4, 5, 3, 2, 0, 9, 8, 6, 7, 10, 11, 12] } };
const NOKLER = Object.keys(STEDER).filter(k => k !== 'mobel');
const FIL = { 0: ['klesskap'], 3: ['hoy'], 5: ['hoy'], 7: ['hoy'], 10: ['sofa'], 11: ['stol'], 12: ['dansk'] };
const GRENSER = [['Bredden', 20, 600], ['Dybden', 10, 200], ['Høyden', 20, 320]];
/* Ønskene. Alle er frivillige. Flere valg i samme rad betyr «eller», ulike rader betyr «og». Tallene er plasser i om.json sin fargeliste. */
const VALG = {
  tre: [['Eik', [15], '#C9A06C'], ['Valnøtt', [16], '#6A4631'], ['Ask', [17], '#D8C39E'], ['Bjørk', [18], '#E6D2AC'], ['Furu', [19], '#DDB074'], ['Teak', [20], '#A5673A'], ['Bøk', [21], '#D9AE84'], ['Alt lyst tre', [0], 'linear-gradient(90deg,#E6D2AC,#C9A06C)'], ['Alt mørkt tre', [1], 'linear-gradient(90deg,#8A5A3C,#4B3124)']],
  farge: [['Hvit', [2], '#FFFFFF'], ['Beige', [5], '#DCCBB0'], ['Grå', [4], '#A3A49F'], ['Sort', [3], '#262726'], ['Brun', [6], '#7A5540'], ['Grønn', [7], '#6E8466'], ['Blå', [8], '#5C7A92'], ['Rød og rosa', [9, 11], '#B8655C'], ['Gul og oransje', [10, 12], '#D9A441']],
  stil: [['Lys nordisk', 1], ['Japandi', 2], ['Landlig nordisk', 4], ['Moderne', 8]],
  krav: [['Ekte tre', 'ekte'], ['Nordisk merke', 'nordisk'], ['Kjent designer', 'kjent']] };
const TOM = () => ({ tre: [], farge: [], stil: [], type: [], krav: [], designer: '', pris: 0, sorter: 'best' });
const PRISER = [1000, 1500, 2000, 3000, 4000, 5000, 7500, 10000, 15000, 20000, 30000, 40000, 60000, 0]; /* 0 = ingen grense */
const SORT = [['best', 'Passer best'], ['pris', 'Lavest pris'], ['bredde', 'Bredest']];
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const kr = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0kr';
const cm = n => String(Math.round(n * 10) / 10).replace('.', ',');
const storBokstav = s => s[0].toUpperCase() + s.slice(1);

/* ---- Utvalget. Rene funksjoner, brukt både av siden og av guard.js. ---- */
const lesRad = r => ({ id: r[0], t: r[1], navn: r[2], merke: r[3], land: r[4], designer: r[5], b: r[6], d: r[7], h: r[8], ekte: r[9], mat: r[10], stil: r[11] | (r[5] ? 16 : 0), tilbud: r[12], ant: r[13] || 1 });
/* Klesskap, sofa og lenestol er med når plassen er stor nok til at de er et naturlig svar. */
function typerFor(sted, m) {
  const T = STEDER[sted].typer; if (sted === 'klesskap' || sted === 'designstol' || sted === 'mobel') return T;
  return T.concat(m[1] >= 55 && m[2] >= 180 ? [0] : [], sted !== 'nisje' && m[1] >= 75 && m[0] >= 60 ? [10, 11] : []);
}
/* type brukes bare når man leter etter et møbel: da hentes bare filen med den typen. */
const filerFor = (sted, m, type) => sted === 'mobel' ? FIL[type] || ['lav'] : sted === 'designstol' ? ['dansk'] : sted === 'klesskap' ? ['klesskap'] : ['lav', 'hoy'].concat(typerFor(sted, m).includes(0) ? ['klesskap'] : [], typerFor(sted, m).includes(10) ? ['sofa', 'stol'] : []);
const passer = (q, m) => q.b <= m[0] && q.d <= m[1] && q.h <= m[2];
/* Fargene det er spurt om, som tall. Tre og farge er samme spørsmål: «eik eller beige». */
const kodeneI = f => f.tre.flatMap(i => VALG.tre[i][1]).concat(f.farge.flatMap(i => VALG.farge[i][1]));
/* Billigste tilbud i en av fargene og innenfor prisen. */
const tilbudFor = (q, koder, pris) => q.tilbud.find(o => (!koder.length || o[0].some(x => koder.includes(x))) && (!pris || o[1] <= pris));
/* Er fargen det er spurt om, den møbelet er mest av? En hvit skjenk med eikebein er med når noen velger eik, men etter dem som er i eik. */
const hoved = (o, K) => K.includes(o[0][0]) || K.some(x => [15, 17, 18, 19, 21].includes(x) ? o[0][0] === 0 : [16, 20].includes(x) && [1, 6].includes(o[0][0]));
const KRAV = { ekte: q => q.ekte === 1 || q.ekte === 2, nordisk: q => !!q.land, kjent: q => !!q.designer };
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
  const T = typerFor(sted, m), sett = new Set(), K = kodeneI(f); let L = [];
  for (const q of varer) {
    if (!T.includes(q.t) || !passer(q, m) || (f.type.length && !f.type.includes(q.t)) || !stilOk(q, f) || !kravOk(q, f) || (f.designer && q.designer !== f.designer)) continue;
    const o = tilbudFor(q, K, f.pris); if (o) L.push({ q, o, p: poeng(q, o, sted, m) - (!K.length ? 0 : !hoved(o, K) ? 2 : o[6] ? 1.5 : 0) });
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
  const T = typerFor(sted, m), K = kodeneI(f), N = {}, inn = (k, n) => (N[k] ||= new Set()).add(n);
  for (const q of varer) {
    if (!T.includes(q.t) || !passer(q, m)) continue;
    const ty = !f.type.length || f.type.includes(q.t), st = stilOk(q, f), kr = kravOk(q, f), de = !f.designer || q.designer === f.designer, o = !!tilbudFor(q, K, f.pris), n = navnet(q, sted);
    if (ty && st && kr && de) for (const rad of ['tre', 'farge']) VALG[rad].forEach((v, i) => { if (tilbudFor(q, v[1], f.pris)) inn(rad + i, n); });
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
const S = { sted: 'vegg', plass: 'vegg', type: 1, maal: {}, side: 0, demo: !rolig, vis: 9, om: null, treff: null, filer: {}, f: TOM() };
const maalFor = k => S.maal[k] || STEDER[k].maal;
const hent = n => S.filer[n] || (S.filer[n] = fetch('data/' + n + '.json').then(r => { if (!r.ok) throw Error(n); return r.json(); }).then(L => (S.filer[n].klar = L.map(r => ({ ...lesRad(r), fil: n })))).catch(e => { delete S.filer[n]; throw e; }));

/* ---- Toppen ---- */
/* Møbelet øverst er en egen tegning (tegn.js) av en type som passer stedet, aldri en bestemt vare. TEGN: hva vi tegner hvor. TEGNING: vanlig bredde og høyde, minste dybde for typen, og fargen når ingen er valgt. */
const TEGN = { vegg: [1, 10, 4], nisje: [3, 5, 9], vindu: [1, 6, 9], skratak: [2, 1, 4], klesskap: [0], designstol: [11, 12] };
const TEGNING = { 0: [240, 205, 45, '#F3F0EA'], 1: [200, 84, 35, '#D2B083'], 2: [130, 85, 35, '#D2B083'], 3: [100, 200, 22, '#D2B083'], 4: [190, 50, 30, '#80593F'], 5: [100, 195, 30, '#7D9274'], 6: [120, 45, 28, '#D2B083'], 7: [75, 125, 16, '#F3F0EA'], 8: [130, 78, 28, '#80593F'], 9: [140, 75, 45, '#D2B083'], 10: [215, 82, 80, '#DCCBB0'], 11: [80, 80, 65, '#7D9274'], 12: [52, 82, 45, '#80593F'] };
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
globalThis.__GUARD__?.register('design', { STEDER, VALG, TOM, KRAV, tell, lesRad, typerFor, filerFor, finn, TEGN, TEGNING, maalTegning });
function tegnSted(k, bytte) {
  const el = $('sted-' + k), m = maalFor(k), T = tegnbare(k), t = T.length ? T[S.sted === k ? S.side % T.length : 0] : null, [b, h] = t === null ? [0, 0] : maalTegning(t, m), st = STEDER[k], fri = m[0] === 999 || m[2] === 999, W = fri ? b || 100 : m[0], Hc = fri ? h || 100 : m[2];
  el.style.cssText = `--z:${Math.min(st.z, 273 / W, (k === 'vindu' ? 116 : 209) / Hc)};--W:${W};--Hc:${Hc};--b:${b}`;
  el.innerHTML = (k === 'skratak' ? '<div class="tak"><i></i></div>' : k === 'nisje' ? '<div class="hull"></div>' : k === 'vindu' ? '<div class="vindu"></div>' : '') + (fri ? '' : '<div class="ramme"></div>') +
    (t === null ? '' : `<div class="mobel${bytte ? ' bytte' : ''}"><div class="skygge"></div>${tegning(t, b, h, farge(t))}</div>`) + (fri ? '' : `<div class="strekb"><span>${m[0]} cm</span></div><div class="strekh"><span>${m[2]} cm</span></div>`);
}
const enEt = t => ([0, 5, 7, 8, 9].includes(t) ? 'et ' : 'en ') + (t === 4 ? 'TV-benk' : TYPER[t].toLowerCase());
function tegnTopp(bytte) {
  tegnSted(S.sted, bytte); NOKLER.concat('mobel').forEach(k => $('sted-' + k).classList.toggle('pa', k === S.sted));
  const T = tegnbare(S.sted), t = T[S.side % (T.length || 1)];
  $('bytt').innerHTML = !T.length ? '<p>Du finner møblene som passer, lenger ned.</p>' : `<p>${S.sted === 'mobel' ? 'Tegning av' : 'For eksempel'} <strong>${enEt(t)}</strong></p>` + (T.length > 1 ? '<button type="button" id="annet">Vis noe annet</button>' : '');
  if (T.length > 1) $('annet').onclick = () => { stopp(); S.side++; tegnTopp(true); $('annet').focus({ preventScroll: true }); };
  document.querySelectorAll('#steder button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.sted));
  $('steder').classList.toggle('gaar', S.demo);  $('antall').setAttribute('aria-live', S.demo ? 'off' : 'polite');
  $('spill').innerHTML = `<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="${S.demo ? 'M6 4v10M12 4v10' : 'M6 3.500v11l8.500-5.500z'}" ${S.demo ? 'stroke="#2E3631" stroke-width="2" stroke-linecap="round"' : 'fill="#2E3631"'}/></svg>`;
  $('spill').setAttribute('aria-label', S.demo ? 'Stopp visningen' : 'Vis stedene etter tur');
}
/* Hva siden spør om, følger bryteren. */
function visVei() {
  const mo = S.sted === 'mobel'; document.querySelectorAll('#bryter button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.vei === 'mobel') === mo));
  $('tittel').innerHTML = mo ? 'Finn møbelet du<br>har sett for deg' : 'Finn møbelet som passer<br>plassen du har ledig'; $('sporsmal').textContent = mo ? 'Hva slags møbel leter du etter?' : 'Hvor stor er din ledige plass?';
  $('sokplass').hidden = $('sokmobel').hidden = false; (mo ? $('sokplass') : $('sokmobel')).hidden = true;
  $('hvor').textContent = mo ? 'Hva må møbelet ha?' : 'Hvor skal det stå?'; ['spill', 'steder', 'onsketittel'].forEach(i => { $(i).hidden = mo; }); $('plassrad').hidden = !mo; $('onskedel').classList.toggle('alene', mo);
}
function visFelt() {
  visVei(); if (S.sted === 'mobel') { visSok(); maalFor('mobel').forEach((n, i) => { const e = $('krav-' + 'bdh'[i]); if (e !== document.activeElement) e.value = n === 999 ? '' : n; }); return; }
  $('maal-d').closest('label').hidden = !!STEDER[S.sted].utenDybde; maalFor(S.sted).forEach((n, i) => { const e = $('maal-' + 'bdh'[i]); if (e !== document.activeElement) e.value = n; }); }
/* Søkefeltet viser det samme som er valgt under: ett treslag eller én farge, eller «Flere valgt». */
function visSok() {
  const f = S.f, v = f.tre.map(i => 'tre' + i).concat(f.farge.map(i => 'farge' + i)), gr = (n, r) => `<optgroup label="${n}">${VALG[r].map((x, i) => `<option value="${r + i}"${v.length === 1 && v[0] === r + i ? ' selected' : ''}>${x[0]}</option>`).join('')}</optgroup>`;
  liste('sok-type', STEDER.mobel.typer.map(t => [t, typenavn(t)]), S.type);
  $('sok-farge').innerHTML = '<option value="">Alle</option>' + (v.length > 1 ? '<option value="flere" selected>Flere valgt</option>' : '') + gr('Tre', 'tre') + gr('Farge', 'farge');
}
/* På smale skjermer følger raden med steder etter, så stedet som vises alltid er synlig. */
function rull() { const r = $('steder'), b = r.children[NOKLER.indexOf(S.sted)]; if (b && r.scrollWidth > r.clientWidth + 4) r.scrollTo({ left: b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2, behavior: rolig ? 'auto' : 'smooth' }); }
function visPris() { const i = PRISER.indexOf(S.f.pris), t = S.f.pris ? 'Høyst ' + kr(S.f.pris) : 'Alle priser'; $('pris').max = PRISER.length - 1; $('pris').value = i; $('pris').style.cssText = '--andel:' + i / (PRISER.length - 1); $('pris').setAttribute('aria-valuetext', t); $('pristekst').textContent = t; }
const rullTil = id => $(id).scrollIntoView({ behavior: rolig ? 'auto' : 'smooth' });
function stopp() { if (S.demo) { S.demo = false; tegnTopp(true); } }
function tilSted(k, demo) {
  S.sted = k; if (k !== 'mobel') S.plass = k; S.side = 0; S.vis = 9; S.f.type = k === 'mobel' ? [S.type] : []; S.f.designer = ''; if (k === 'designstol') { S.f.stil = []; S.f.krav = []; } if (!demo) { S.demo = false; adresse(); }
  $('feil').textContent = ''; tegnTopp(); visFelt(); rull(); tegnSvar();
}
/* Adressen kan deles: #nisje-104x45x205, #vegg-220x100 uten dybde, og #mobel-skjenk eller #mobel-skjenk-160x0x90, der 0 betyr fritt. */
const kortnavn = t => TYPER[t].toLowerCase();
function adresse() { try { if (S.sted === 'mobel') { const m = maalFor('mobel'); history.replaceState(null, '', '#mobel-' + kortnavn(S.type) + (m.some(n => n !== 999) ? '-' + m.map(n => n === 999 ? 0 : n).join('x') : '')); return; } history.replaceState(null, '', '#' + S.sted + '-' + maalFor(S.sted).filter(n => n !== 999).join('x')); } catch (e) { /* uten adresse virker siden like godt */ } }
function lesAdresse() {
  const b = location.hash.match(/^#mobel-([a-z-]+?)(?:-(\d+)x(\d+)x(\d+))?$/), t = b ? TYPER.findIndex((_, i) => kortnavn(i) === b[1]) : -1;
  if (t >= 0) { S.sted = 'mobel'; S.type = t; S.f.type = [t]; S.demo = false; const m = b.slice(2).map(n => +n || 999); if (!sjekk(m)) S.maal.mobel = m; return; }
  const a = location.hash.match(/^#([a-z]+)(?:-(\d+)x(\d+)(?:x(\d+))?)?$/); if (!a || !NOKLER.includes(a[1])) return;
  if (S.sted === 'mobel') S.f.type = []; S.sted = S.plass = a[1]; S.demo = false; const n = a.slice(2).filter(Boolean).map(Number), m = STEDER[S.sted].utenDybde ? [n[0], 999, n[n.length - 1]] : n; if (n.length && m.length === 3 && !sjekk(m)) S.maal[S.sted] = m;
}
const sjekk = m => { const i = m.findIndex((n, j) => n !== 999 && !(n >= GRENSER[j][1] && n <= GRENSER[j][2])); return i < 0 ? '' : `${GRENSER[i][0]} må være mellom ${GRENSER[i][1]} og ${GRENSER[i][2]} cm.`; };
const lesFelt = () => S.sted === 'mobel' ? ['b', 'd', 'h'].map(x => Math.min(998, +$('krav-' + x).value.replace(/\D/g, '')) || 999) : ['b', 'd', 'h'].map(x => x === 'd' && STEDER[S.sted].utenDybde ? 999 : Math.min(998, +$('maal-' + x).value.replace(/\D/g, '')));
function skrivMaal(ferdig) {
  const m = lesFelt(), feil = sjekk(m); $(S.sted === 'mobel' ? 'kravfeil' : 'feil').textContent = ferdig ? feil : ''; if (feil) return false;
  if (m.join() !== maalFor(S.sted).join()) { S.maal[S.sted] = m; S.side = 0; S.vis = 9; adresse(); tegnTopp(true); tegnSvar(); } return true;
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
function bevis(q, m, o) {
  const slag = TRE[o[0].find(x => x > 14)];
  const L = [q.land ? [1, `${q.land} merke, ${q.merke}`] : [0, q.merke ? `${q.merke} er ikke på listen vår over nordiske merker` : 'Butikken oppgir ikke merket']];
  if (o[6] && kodeneI(S.f).length) L.unshift([0, 'Finnes i fargen du valgte, men bildet kan vise en annen']);
  if (q.designer) L.push([1, 'Tegnet av ' + q.designer]);
  if (!(S.sted === 'designstol')) L.push([[1, 'Har heltre'], [1, 'Ekte trefiner'], [0, slag ? `Plater som ser ut som ${slag}, ikke heltre` : 'Laget av plater, ikke heltre']][q.t < 10 ? q.ekte - 1 : -1] || (q.mat ? [1, 'Materiale: ' + q.mat] : [0, 'Butikken oppgir ikke materialet']));
  if (m.some(n => n !== 999)) L.push(plass(q, m)); return L.map(([ja, t]) => `<li>${ja ? HAKE : NEI}<span>${esc(t)}</span></li>`).join('');
}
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
<h3 class="navn"><a href="${esc(til(o[3]))}" target="_blank" rel="sponsored noopener">${esc(q.navn)}</a>${Pris.prisknapp(folgId(q, o), o[1])}</h3><p class="dempet">${TYPER[q.t]}, ${cm(q.b)} × ${cm(q.d)} × ${cm(q.h)} cm${farger > 1 ? `, ${farger} farger` : ''}</p><ul>${bevis(q, m, o)}</ul>
${Pris.dom(o[7] && { ...o[7], h: 0 })}
<div class="valg"><a href="${esc(til(o[3]))}" target="_blank" rel="sponsored noopener">Se hos ${esc(hos)}</a></div></article>`;
}
/* ---- Ønskene ---- */
const antallValg = f => f.tre.length + f.farge.length + f.stil.length + (S.sted === 'mobel' ? 0 : f.type.length) + f.krav.length + (f.designer ? 1 : 0) + (f.pris ? 1 : 0);
function endre(rad, v) { stopp(); const f = S.f; if (rad === 'type' && S.sted === 'mobel') return tilType(v); if (rad === 'pris') f.pris = 0; else if (rad === 'designer') f.designer = ''; else f[rad] = f[rad].includes(v) ? f[rad].filter(x => x !== v) : f[rad].concat(v); S.side = 0; S.vis = 9; visPris(); if (S.sted === 'mobel') visSok(); tegnTopp(true); return tegnSvar(); }
/* Ny type: ønskene står, men en designer hører til typen. */
function tilType(t) { S.type = t; S.f.type = [t]; S.f.designer = ''; S.side = 0; S.vis = 9; adresse(); visSok(); tegnTopp(true); return tegnSvar(); }
/* Uten tall (n er null) vises valget alltid. */
const brikke = (rad, v, navn, n, sve) => { const pa = S.f[rad].includes(v); return `<button type="button" data-rad="${rad}" data-v="${v}" aria-pressed="${pa}"${!n && n !== null && !pa ? ' disabled' : ''}>${sve ? `<i style="background:${sve}"></i>` : ''}${esc(navn)}${n === null ? '' : `<small>${n || 0}</small>`}</button>`; };
function tegnOnsker(N, k, m) {
  const mo = k === 'mobel', stol = k === 'designstol', medDesigner = stol || (mo && S.type > 10), T = typerFor(k, m).filter(t => mo || N['type' + t] || S.f.type.includes(t)), aktiv = document.activeElement?.closest?.('#onsker button'), fokus = aktiv && `[data-rad="${aktiv.dataset.rad}"][data-v="${aktiv.dataset.v}"]`;
  const rad = (navn, inn, vis = true) => vis ? `<div class="onske" role="group" aria-label="${navn}"><span>${navn}</span><div>${inn}</div></div>` : '';
  /* Treslag vi ikke har her, tar ikke plass. */
  const fargerad = n => VALG[n].map((v, i) => N[n + i] || S.f[n].includes(i) ? brikke(n, i, v[0], N[n + i], v[2]) : '').join('');
  const typerad = rad('Type', T.map(t => brikke('type', t, mo ? typenavn(t) : TYPER[t], mo ? null : N['type' + t])).join(''), !stol && T.length > 1);
  $('onsker').innerHTML = (mo ? typerad : '') + rad(mo && S.type === 10 ? 'Tre i beina' : 'Tre', fargerad('tre')) + rad('Farge', fargerad('farge')) + rad('Stil', VALG.stil.map((v, i) => brikke('stil', i, v[0], N['stil' + i])).join(''), !stol) +
    (mo ? '' : typerad) + rad(mo ? 'Må ha' : 'Krav', VALG.krav.map(v => brikke('krav', v[1], v[0], N['krav' + v[1]])).join(''), !stol) + rad('Designer', '<select id="f-designer" aria-label="Designer"></select>', medDesigner);
  if (medDesigner) { liste('f-designer', [['', 'Alle designere']].concat(Object.keys(N).filter(x => x.startsWith('designer')).sort((a, b) => N[b] - N[a] || a.localeCompare(b)).map(d => [d.slice(8), `${d.slice(8)} (${N[d]})`])), S.f.designer); $('f-designer').onchange = e => { stopp(); S.f.designer = e.target.value; S.vis = 9; tegnSvar(); }; }
  if (fokus) document.querySelector('#onsker ' + fokus)?.focus({ preventScroll: true });
}
function tegnValgte() {
  const f = S.f, L = [...['tre', 'farge', 'stil'].flatMap(r => f[r].map(i => [r, i, VALG[r][i][0]])), ...(S.sted === 'mobel' ? [] : f.type).map(t => ['type', t, TYPER[t]]), ...f.krav.map(k => ['krav', k, VALG.krav.find(v => v[1] === k)[0]]), ...(f.designer ? [['designer', '', f.designer]] : []), ...(f.pris ? [['pris', '', 'Høyst ' + kr(f.pris)]] : [])];
  $('valgte').innerHTML = L.map(([r, v, t]) => `<button type="button" data-rad="${r}" data-v="${v}" aria-label="Ta bort ${esc(t)}">${esc(t)}<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>`).join('') + (L.length > 1 ? '<button type="button" class="lenke" id="nullstill">Ta bort alle</button>' : '');
  if ($('nullstill')) $('nullstill').onclick = nullstill;
}
const liste = (id, L, valgt) => { $(id).innerHTML = L.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(valgt) ? ' selected' : ''}>${esc(t)}</option>`).join(''); };
const klikk = e => { const b = e.target.closest('[data-rad]'); if (b) endre(b.dataset.rad, /^\d+$/.test(b.dataset.v) ? +b.dataset.v : b.dataset.v); };
let runde = 0;
async function tegnSvar() {
  const k = S.sted, m = maalFor(k), f = S.f, stol = k === 'designstol', mo = k === 'mobel', ord = mo ? FLERE[S.type] : stol ? 'stoler' : 'møbler', nr = ++runde;
  $('overskrift').textContent = mo ? storBokstav(ord) + (m.some(n => n !== 999) ? ' du har plass til' : antallValg(f) ? ' med det du ba om' : ' å velge mellom') : stol ? 'Danske designstoler du har plass til' : k === 'klesskap' ? 'Klesskap du har plass til' : 'Dette har du plass til ' + STEDER[k].her;
  const filer = filerFor(k, m, S.type); let varer = [];
  if (!filer.every(n => S.filer[n]?.klar)) $('antall').textContent = 'Henter møblene …';
  try { S.om ||= await fetch('data/om.json').then(r => r.json()); varer = (await Promise.all(filer.map(hent))).flat(); }
  catch (e) { if (nr === runde) { $('antall').textContent = 'Vi fikk ikke hentet møblene.'; $('kort').innerHTML = '<div class="tomt"><p>Sjekk nettet ditt og prøv en gang til.</p><button type="button" class="lenke" id="igjen">Prøv igjen</button></div>'; $('igjen').onclick = tegnSvar; } return; }
  if (nr !== runde) return;
  const L = finn(varer, k, m, f), N = tell(varer, k, m, f), foer = tegnbare(k).join(); tegnOnsker(N, k, m);
  S.treff = { k, T: new Set(TYPER.map((_, t) => t).filter(t => N['type' + t])) }; if (tegnbare(k).join() !== foer) tegnTopp(true);
  tegnValgte(); liste('f-sorter', SORT, f.sorter);
  $('vis').textContent = L.length ? `Vis ${L.length} ${ord}` : 'Ingen treff'; $('vetikke').hidden = antallValg(f) > 0;
  const grense = m.map((n, i) => n === 999 ? '' : `${n} cm ${['bred', 'dyp', 'høy'][i]}`).filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' og $1');
  $('antall').textContent = mo ? `${L.length || 'Ingen'} ${ord}${grense ? ', høyst ' + grense : ''}${f.pris ? `${grense ? ' og' : ','} til høyst ` + kr(f.pris) : ''}.` : `${L.length ? `${L.length} ${ord} får plass på` : 'Ingen møbler får plass på'} ${m[0]} cm bredde${m[1] === 999 ? '' : `, ${m[1]} cm dybde`} og ${m[2]} cm høyde${f.pris ? ', til høyst ' + kr(f.pris) : ''}.`;
  $('kort').innerHTML = L.slice(0, S.vis).map((x, i) => kort(x, i, m)).join('') || tomt(varer, m);
  document.querySelectorAll('.bilde img').forEach(i => { i.onerror = () => i.parentNode.classList.add('uten'); });
  if ($('uten-valg')) $('uten-valg').onclick = nullstill;
  $('flere').hidden = L.length <= S.vis;
}
function tomt(varer, m) {
  const valgt = antallValg(S.f) > 0;
  return `<div class="tomt"><p>${valgt ? S.sted === 'mobel' ? 'Vi har ingen som oppfyller alle kravene dine samtidig. Prøv å ta bort et av dem.' : 'Ingenting passer med alle valgene dine samtidig. Målene rører vi ikke, men du kan ta bort de andre valgene.' : 'Vi har ingen møbler som er så små. Sjekk at bredde, dybde og høyde står i riktig felt.'}</p>${valgt ? '<button type="button" class="lenke" id="uten-valg">Ta bort valgene</button>' : ''}</div>`;
}
function nullstill() { stopp(); S.f = { ...TOM(), sorter: S.f.sorter, type: S.sted === 'mobel' ? [S.type] : [] }; if (S.sted === 'mobel') visSok(); S.side = 0; S.vis = 9; visPris(); tegnTopp(true); tegnSvar(); }

/* ---- Oppstart ---- */
if (globalThis.localStorage) visFulgte();
$('kort').addEventListener('click', e => { const b = e.target.closest('[data-pris]'), a = b?.closest('article'); if (a) { S.lenke = a.dataset.u; apnePris(a.dataset.id, a.querySelector('img')?.src); } });
$('steder').innerHTML = NOKLER.map(k => `<button type="button" data-k="${k}"><svg viewBox="0 0 72 46" aria-hidden="true">${IKON[k]}</svg>${STEDER[k].navn}<i></i></button>`).join('');
NOKLER.concat('mobel').forEach(k => { const d = document.createElement('div'); d.className = 'sted-i'; d.id = 'sted-' + k; $('scene').append(d); });
document.querySelectorAll('#steder button').forEach(b => { b.onclick = () => tilSted(b.dataset.k); });
document.querySelectorAll('#bryter button').forEach(b => { b.onclick = () => tilSted(b.dataset.vei === 'mobel' ? 'mobel' : S.plass); });
$('sok-type').onchange = e => tilType(+e.target.value);
$('sok-farge').onchange = e => { const v = e.target.value; if (v === 'flere') return; S.f.tre = v.startsWith('tre') ? [+v.slice(3)] : []; S.f.farge = v.startsWith('farge') ? [+v.slice(5)] : []; S.side = 0; S.vis = 9; visSok(); tegnTopp(true); tegnSvar(); };
$('spill').onclick = () => { S.demo = !S.demo; tegnTopp(true); };
$('skjema').onsubmit = e => { e.preventDefault(); stopp(); if (skrivMaal(true)) { document.activeElement.blur(); rullTil(S.sted === 'mobel' ? 'hvor' : 'onskedel'); } };
['maal-b', 'maal-d', 'maal-h', 'krav-b', 'krav-d', 'krav-h'].forEach(x => { const e = $(x); e.onfocus = () => { stopp(); e.select(); }; e.oninput = () => { const r = e.value.replace(/\D/g, ''); if (r !== e.value) e.value = r; skrivMaal(false); }; e.onblur = () => skrivMaal(true); });
$('f-sorter').onchange = e => { stopp(); S.f.sorter = e.target.value; S.vis = 9; tegnSvar(); };
$('onsker').onclick = klikk; $('valgte').onclick = klikk; $('vis').onclick = () => { stopp(); rullTil('svar'); }; $('endre').onclick = () => rullTil(S.sted === 'mobel' ? 'hvor' : 'onskedel');
$('pris').oninput = e => { stopp(); S.f.pris = PRISER[e.target.value]; S.side = 0; S.vis = 9; visPris(); tegnTopp(true); tegnSvar(); };
$('flere').onclick = () => { stopp(); S.vis += 12; tegnSvar(); };
addEventListener('hashchange', () => { lesAdresse(); tegnTopp(); visFelt(); tegnSvar(); });
/* Visningen går videre bare mens toppen er synlig, og stopper ved første valg. */
setInterval(() => { if (!S.demo || document.hidden || $('topp').getBoundingClientRect().bottom < 60) return; const n = tegnbare(S.sted).length; if (!S.side && n > 1) { S.side = 1; tegnTopp(true); } else tilSted(NOKLER[(NOKLER.indexOf(S.sted) + 1) % NOKLER.length], true); }, 3600);
lesAdresse(); NOKLER.forEach(k => tegnSted(k)); visFelt(); visPris(); tegnTopp(); rull(); tegnSvar();
fetch('data/om.json').then(r => r.json()).then(o => { const d = new Date(o.dato + 'T12:00'); $('bunn').innerHTML = `<p>Prisene ble sist lest ${d.toLocaleDateString('nb-NO', { day: 'numeric', month: 'long', year: 'numeric' })}. Sjekk alltid mål og pris hos butikken før du bestiller.</p><p>Noen lenker kan gi oss provisjon når du handler. Det koster deg ingenting, og det påvirker aldri hva vi viser eller rekkefølgen.</p>`; }).catch(() => {});
