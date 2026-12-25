// Roupas, estampas e sapatos. Corpo com os pés em y=0; quadril em .44, ombros em .845, pescoço em .93.
import { THREE, TAU, lim, mix, suave, tom, mistura, grade, hermite, Peca, cCoracao, cEstrela, comRim } from './base.js';

export const PELE = ['#ffe6d6', '#fdd3b5', '#f4bd95', '#e4a274', '#c98553', '#a5683d', '#824e2c', '#5e3721', '#a9d4ff', '#b4ecbc', '#d8c0ff', '#ffbfdc'];
export const CABCOR = ['#2b1d1f', '#4a2c20', '#7a4526', '#a9652f', '#d99a4e', '#ffd97a', '#fff0c9', '#e8552d', '#ff5f8f', '#ff9fd0', '#9a5cf0', '#5b7cfa', '#37c2e8', '#2fc78f', '#ff3d4f', '#c9ccda'];
export const CORES = ['#ff5f8f', '#ff9ec4', '#ff4b4b', '#ff8a3c', '#ffd23f', '#7ed957', '#1fbf8f', '#39c6f0', '#3d7bff', '#8a5cf6', '#c89bff', '#ffffff', '#3a3550', '#b0774a'];
export const OLHOCOR = ['#6b3d1e', '#2f8f5b', '#2f7fe0', '#8a55d9', '#e0962a', '#3b3644', '#e0457b', '#16b5b0'];

/* ---------- estampas: desenhadas numa folha que veste o corpo inteiro ---------- */
export const FOLHA = { tronco: [0, 0, 512, 192], saia: [0, 192, 512, 128], manga: [0, 320, 192, 128], perna: [192, 320, 192, 128], costas: [384, 320, 128, 128] };
const MUNDO = { tronco: [1.5, .5625], saia: [2.4, .6], manga: [.6, .4], perna: [.6, .4], costas: [.6, .6] };
const forma = (x, f, cx, cy, c, n = 40) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < n; i++) { const p = f(i / n); x[i ? 'lineTo' : 'moveTo'](cx + p[0], cy - p[1]) } x.closePath(); x.fill() };
const bola = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill() };
const flor = (x, cx, cy, r, c, m = '#ffd23f') => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; bola(x, cx + Math.sin(a) * r, cy - Math.cos(a) * r, r * .72, c) } bola(x, cx, cy, r * .55, m) };
const repete = (W, H, c, fn) => { const n = Math.max(2, Math.round(W / c)), d = W / n; for (let j = 0, y = c * .35; y < H + c; j++, y += c * .84) for (let i = 0; i <= n; i++) fn((i + (j & 1 ? .5 : 0)) * d, y, i + j) };
const contraste = (a, b) => a === b ? (a === '#ffffff' ? '#ff9ec4' : '#ffffff') : b;
const IRIS = ['#ff5a6e', '#ff9d3c', '#ffd93d', '#6fd86a', '#3fb6f2', '#9a6bf0'];
export const ESTAMPAS = [
  { n: 'lisa', f() { } },
  { n: 'listras', f(x, W, H, a, b) { x.fillStyle = b; for (let y = .045; y < H; y += .1) x.fillRect(0, y, W, .048) } },
  { n: 'bolinhas', f(x, W, H, a, b) { repete(W, H, .13, (X, Y) => bola(x, X, Y, .031, b)) } },
  { n: 'corações', f(x, W, H, a, b) { repete(W, H, .15, (X, Y) => forma(x, cCoracao(.042), X, Y, b, 24)) } },
  { n: 'estrelas', f(x, W, H, a, b) { repete(W, H, .15, (X, Y) => forma(x, cEstrela(.05, .5), X, Y, b, 30)) } },
  { n: 'flores', f(x, W, H, a, b) { repete(W, H, .17, (X, Y) => flor(x, X, Y, .031, b)) } },
  { n: 'xadrez', f(x, W, H, a, b) { x.globalAlpha = .5; x.fillStyle = b; const n = Math.round(W / .13), d = W / n; for (let i = 0; i < n; i++) x.fillRect(i * d, 0, d / 2, H); for (let y = 0; y < H; y += d) x.fillRect(0, y, W, d / 2); x.globalAlpha = 1 } },
  { n: 'arco-íris', f(x, W, H) { const h = H / 6.4; IRIS.forEach((c, i) => { x.fillStyle = c; x.fillRect(0, i * h, W, h * 1.6) }) } },
  { n: 'frutinhas', f(x, W, H, a, b) { repete(W, H, .19, (X, Y, k) => { if (k % 2) { x.fillStyle = '#ff4b5c'; x.beginPath(); x.moveTo(X, Y + .055); x.bezierCurveTo(X - .06, Y + .01, X - .05, Y - .04, X, Y - .028); x.bezierCurveTo(X + .05, Y - .04, X + .06, Y + .01, X, Y + .055); x.fill(); x.fillStyle = '#4fbf5b'; x.fillRect(X - .02, Y - .046, .04, .018); for (const [p, q] of [[-.018, 0], [.016, -.004], [0, .022]]) bola(x, X + p, Y + q, .0045, '#ffe9a8') } else { x.fillStyle = '#42b05a'; x.beginPath(); x.arc(X, Y - .02, .056, 0, Math.PI); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y - .02, .046, 0, Math.PI); x.fill(); x.fillStyle = '#ff5a6e'; x.beginPath(); x.arc(X, Y - .02, .04, 0, Math.PI); x.fill(); for (const p of [-.018, 0, .018]) bola(x, X + p, Y - .003, .004, '#3a2030') } }) } },
  { n: 'galáxia', f(x, W, H, a, b) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b2a78'); g.addColorStop(.55, '#7a3fb8'); g.addColorStop(1, '#ff6fae'); x.fillStyle = g; x.fillRect(0, 0, W, H); repete(W, H, .09, (X, Y, k) => bola(x, X + Math.sin(k * 7 + Y * 40) * .03, Y + Math.cos(k * 5 + X * 30) * .025, .005 + (k % 3) * .003, '#fff')); repete(W, H, .3, (X, Y, k) => k % 2 ? forma(x, cEstrela(.034, .45), X + .04, Y, '#ffe27a', 30) : bola(x, X, Y, .024, '#ffb3d9')) } },
  { n: 'coração', c(x, X, Y, a, b) { forma(x, cCoracao(.115), X, Y, b, 60); x.globalAlpha = .55; x.save(); x.translate(X - .05, Y - .045); x.rotate(-.6); x.scale(1, .55); bola(x, 0, 0, .022, '#fff'); x.restore(); x.globalAlpha = 1 } },
  { n: 'estrela', c(x, X, Y, a, b) { forma(x, cEstrela(.125, .52), X, Y, b, 60); for (const s of [-1, 1]) bola(x, X + s * .028, Y - .005, .011, '#3a2030'); x.strokeStyle = '#3a2030'; x.lineWidth = .008; x.lineCap = 'round'; x.beginPath(); x.arc(X, Y + .012, .018, .3, Math.PI - .3); x.stroke() } },
  { n: 'gatinho', c(x, X, Y, a, b) { x.fillStyle = b; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X + s * .1, Y - .125); x.lineTo(X + s * .1, Y - .02); x.lineTo(X + s * .02, Y - .07); x.fill() } x.beginPath(); x.ellipse(X, Y, .108, .085, 0, 0, TAU); x.fill(); for (const s of [-1, 1]) { bola(x, X + s * .045, Y - .008, .013, '#3a2030'); bola(x, X + s * .072, Y + .022, .015, '#ff9ec4') } bola(x, X, Y + .012, .009, '#ff6f9f'); x.strokeStyle = '#3a2030'; x.lineWidth = .007; x.lineCap = 'round'; for (const s of [-1, 1]) { x.beginPath(); x.arc(X + s * .014, Y + .022, .014, 0, Math.PI); x.stroke() } } },
  { n: 'número 10', c(x, X, Y, a, b) { x.fillStyle = b; x.font = '900 .23px "Arial Rounded MT Bold","Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.scale(.01, .01); x.font = '900 22px "Arial Rounded MT Bold","Trebuchet MS",sans-serif'; x.fillText('10', X * 100, Y * 100 + 1); x.restore() }, borda: 1 },
  { n: 'raio', c(x, X, Y, a, b) { x.fillStyle = b; x.beginPath(); [[.03, -.13], [-.075, .02], [-.01, .02], [-.035, .13], [.08, -.035], [.012, -.035]].forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](X + p[0], Y + p[1])); x.closePath(); x.lineJoin = 'round'; x.lineWidth = .02; x.strokeStyle = b; x.stroke(); x.fill() } },
  { n: 'letra M', c(x, X, Y, a, b) { x.strokeStyle = b; x.lineWidth = .04; x.lineJoin = x.lineCap = 'round'; x.beginPath(); [[-.085, .075], [-.065, -.07], [0, .03], [.065, -.07], [.085, .075]].forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](X + p[0], Y + p[1])); x.stroke() } }
];
const branco = '#ffffff';
export function pintaRoupa(x, v) {
  const a = CORES[v.blusaCor], b = contraste(a, CORES[v.blusaCor2]), e = ESTAMPAS[v.estampa] || ESTAMPAS[0], bx = CORES[v.baixoCor], jard = v.blusa === 5;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512);
  const area = (r, fundo, fn) => { const [X, Y, w, h] = FOLHA[r], [W, H] = MUNDO[r]; x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.fillStyle = fundo; x.fillRect(X, Y, w, h); x.setTransform(w / W, 0, 0, h / H, X, Y); fn && fn(W, H); x.restore() };
  const estampa = (W, H, meio) => { if (e.f) e.f(x, W, H, jard ? branco : a, jard ? (b === branco ? a : b) : b); else if (meio) e.c(x, W / 2, .225, a, b) };
  const fundo = jard ? branco : a;
  area('tronco', fundo, (W, H) => estampa(W, H, !jard && v.blusa !== 6 && v.blusa !== 8)); area('saia', fundo, (W, H) => estampa(W, H)); area('manga', fundo, (W, H) => estampa(W, H));
  area('perna', bx, (W, H) => { if (v.baixo === 4) { x.fillStyle = tom(bx, bx === branco ? -.18 : .5); for (let y = .02; y < H; y += .085) x.fillRect(0, y, W, .042) } if (v.baixo === 1) { x.strokeStyle = tom(bx, .4); x.lineWidth = .008; x.setLineDash([.022, .014]); for (const q of [.24, .74]) { x.beginPath(); x.moveTo(W * q, 0); x.lineTo(W * q, H); x.stroke() } } if (v.baixo === 6) repete(W, H, .1, (X, Y) => { x.strokeStyle = tom(bx, .45); x.lineWidth = .012; x.beginPath(); x.arc(X, Y, .048, .1, Math.PI - .1); x.stroke() }) });
}

/* ---------- corpo ---------- */
const raio = hermite([[.38, .17], [.42, .205], [.48, .226], [.56, .218], [.66, .198], [.76, .2], [.83, .188], [.88, .155], [.915, .108], [.95, .088], [1.02, .088]]);
export const noCorpo = (y, a, f = 0) => { const r = raio(y) + f; return [r * Math.sin(a), y, r * .86 * Math.cos(a) + .012 * suave(.4, .52, y) * suave(.72, .58, y)] };
// tecido em volta do corpo, com bainha de verdade em cima e embaixo
function pano(P, y0, y1, f0, f1, o = {}) {
  const nv = o.nv || 14, L = [[y0 - .012, f0 - .03], [y0 + .005, f0 - .008], [y0, f0 + .004]];
  for (let i = 1; i <= nv; i++) { const t = i / nv; L.push([mix(y0, y1, t), mix(f0, f1, t ** 1.5) + (o.bojo || 0) * Math.sin(t * Math.PI)]) }
  L.push([y1 - .01, f1 - .012], [y1 + .012, f1 - .04]); const A = o.vao || 0;
  P.grade(o.nu || 40, L.length - 1, (u, v, i, j) => { const a = mix(-Math.PI + 0, Math.PI, u), b = A ? Math.PI + mix(-Math.PI + A, Math.PI - A, u) : a; const [y, f] = L[j]; return noCorpo(y + (o.bico || 0) * Math.cos(b) * suave(.5, 1, j / L.length), b, f) }, { fu: !A, bri: .78, ...o });
}
function pernaPano(P, y0, y1, r0, r1, o = {}) {
  const L = [[y0 + r0 * .9, r0 * .35], [y0 + r0 * .55, r0 * .84], [y0, r0]]; for (let i = 1; i <= 7; i++) { const t = i / 7; L.push([mix(y0, y1, t), mix(r0, r1, (o.exp ? t ** o.exp : t))]) } L.push([y1 - .008, r1 - .012], [y1 + .012, r1 - .035]);
  P.grade(26, L.length - 1, (u, v, i, j) => { const a = (u - .5) * TAU; return [L[j][1] * Math.sin(a), L[j][0], L[j][1] * Math.cos(a) * .98] }, { fu: 1, bri: .8, ...o });
}
function rodado(P, o) { // saias: y0,y1 altura; r0,r1 raio; n pregas; amp profundidade
  const nv = 12, n = o.n || 11, amp = o.amp ?? .03, f = (a, s) => { const r = mix(o.r0, o.r1, s ** (o.exp || .75)) + amp * s * Math.cos(n * a + (o.fase || 0)); return [r * Math.sin(a), mix(o.y0, o.y1, s) + (o.onda || .012) * s * Math.cos(n * a + (o.fase || 0)), r * .92 * Math.cos(a)] };
  P.grade(o.nu || 84, nv + 5, (u, v, i, j) => { const a = (u - .5) * TAU; if (j <= nv) return f(a, j / nv); const k = (j - nv) / 5, p = f(a, 1 - k * .85), q = 1 - .03 - .05 * k; return [p[0] * q, p[1] - (j === nv + 1 ? .012 : 0) * 1 + .004 * k, p[2] * q] }, { fu: 1, bri: .78, ...o.mat });
}

const LIMAO = '#dcf04e';
export const BLUSAS = ['camiseta', 'manga longa', 'regata', 'vestido', 'princesa', 'jardineira', 'jaqueta', 'moletom', 'casaco de zíper'];
export const BAIXOS = ['shorts', 'calça', 'saia', 'tutu', 'legging', 'boca de sino', 'sereia'];
export const SAPATOS = ['tênis', 'bota', 'sapatilha', 'sandália', 'patins', 'pantufa', 'descalço'];

export function fazTronco(v) {
  const P = new Peca(true), S = new Peca(true), a = CORES[v.blusaCor], b = contraste(a, CORES[v.blusaCor2]), pele = PELE[v.pele], bx = CORES[v.baixoCor], t = v.blusa, w = { cor: branco, uv: FOLHA.tronco };
  P.grade(30, 16, (u, vv) => noCorpo(mix(1.0, .40, vv), (u - .5) * TAU), { fu: 1, cor: pele, bri: .55, pe: 0 });
  const gola = (y, r, c, e = .017) => P.anel(r, e, { cor: c, y, rx: Math.PI / 2 + .08, sy: .88, z: .004, bri: .7 });
  const e = ESTAMPAS[v.estampa] || ESTAMPAS[0], bord = e.f && v.estampa ? tom(a, -.12) : b;
  let saia = false;
  if (t === 0) { pano(P, .905, .5, .012, .034, w); gola(.905, .132, v.estampa === 0 ? tom(a, -.1) : bord) }
  if (t === 1) { pano(P, .905, .49, .014, .036, w); gola(.905, .132, bord) }
  if (t === 2) { pano(P, .84, .5, .012, .036, w); for (const s of [-1, 1]) P.tubo([[s * .105, .835, .155], [s * .115, .9, .08], [s * .115, .905, -.05], [s * .105, .84, -.155]], .02, { cor: bord === a ? tom(a, -.1) : bord, bri: .75, seg: 14, rad: 8 }) }
  if (t === 3) { saia = true; pano(P, .905, .6, .012, .012, { ...w, uv: [0, 0, 512, 144] }); gola(.905, .132, bord); rodado(S, { y0: .625, y1: .33, r0: .2, r1: .405, n: 10, amp: .034, mat: { cor: branco, uv: FOLHA.saia } }); P.anel(.215, .021, { cor: b, y: .62, rx: Math.PI / 2, sy: .88, bri: .6 }); P.em({ y: .62, z: .2 }, p => { for (const s of [-1, 1]) p.fofo(cCoracao(.06), .02, { cor: b, x: s * .045, rz: -s * 1.4, bri: .6 }); p.esf(.02, { cor: tom(b, -.14), z: .01 }) }) }
  if (t === 4) { saia = true; pano(P, .87, .6, .012, .01, { ...w, uv: [0, 0, 512, 132] }); rodado(S, { y0: .63, y1: .1, r0: .2, r1: .47, exp: .62, n: 9, amp: .03, mat: { cor: branco, uv: FOLHA.saia } }); rodado(S, { y0: .165, y1: .045, r0: .487, r1: .54, n: 9, amp: .034, onda: .018, mat: { cor: b, bri: .7 } }); P.anel(.214, .018, { cor: b, y: .615, rx: Math.PI / 2, sy: .88, bri: .4 }); P.esf(.036, { cor: '#ffe27a', y: .615, z: .2, bri: .2, met: .3, sz: .6 }); for (let i = 0; i < 9; i++) { const q = (i / 8 - .5) * 2.3, p = noCorpo(.875, q, .02); P.esf(.024, { cor: b, x: p[0], y: p[1], z: p[2], bri: .6 }) } }
  if (t === 5) { pano(P, .905, .52, .01, .012, w); gola(.905, .132, '#ffffff'); const q = { cor: a, bri: .82 }; pano(P, .64, .4, .024, .03, q); P.grade(14, 12, (u, vv) => { const A = (u - .5) * 1.75, y = mix(.79, .6, vv), p = noCorpo(y, A * (1 + .12 * vv), .03 * Math.sin(Math.min(1, Math.min(u, 1 - u) * 8, Math.min(vv * 8, 1)) * Math.PI / 2)); return p }, q); for (const s of [-1, 1]) { P.tubo([[s * .125, .775, .165], [s * .125, .885, .1], [s * .1, .915, -.03], [s * .06, .8, -.17], [s * .05, .64, -.19]], .021, { ...q, cor: tom(a, -.08), seg: 20, rad: 8 }); P.cil(.026, .026, .016, { cor: '#ffd76a', x: s * .122, y: .768, z: .185, rx: Math.PI / 2, bri: .25, met: .5 }) } P.caixa(.15, .09, .02, .02, { cor: tom(a, .12), y: .685, z: .193, bri: .8 }); if (e.c) P.coracao(.038, .012, { cor: b === branco ? '#ffd23f' : b, y: .685, z: .208 }) }
  if (t === 6) { pano(P, .905, .52, .008, .014, { cor: b, bri: .75 }); pano(P, .91, .47, .03, .05, { cor: a, vao: .42, bri: .62 }); pano(P, .5, .455, .052, .046, { cor: tom(a, -.16), vao: .42, nv: 4 }); P.tubo([[.06, .9, .13], [.115, .935, .05], [.1, .945, -.07], [0, .945, -.115], [-.1, .945, -.07], [-.115, .935, .05], [-.06, .9, .13]], t => .034, { cor: tom(a, -.12), bri: .65, seg: 26 }); for (const s of [-1, 1]) { P.caixa(.075, .016, .012, .006, { cor: tom(a, -.25), x: s * .15, y: .575, z: .182, ry: s * .62, rz: s * .25 }) } }
  if (t === 7) { pano(P, .905, .46, .024, .046, { ...w, bojo: .02 }); pano(P, .5, .452, .042, .03, { cor: tom(a, -.12), nv: 4 }); P.tubo([[.05, .885, .15], [.14, .93, .09], [.17, .95, -.04], [.1, .955, -.17], [0, .95, -.21], [-.1, .955, -.17], [-.17, .95, -.04], [-.14, .93, .09], [-.05, .885, .15]], t => .036 + .03 * Math.sin(t * Math.PI), { cor: tom(a, -.06), bri: .85, seg: 34 }); P.caixa(.23, .1, .03, .03, { cor: tom(a, -.09), y: .565, z: .212, bri: .85 }); for (const s of [-1, 1]) { P.tubo([[s * .05, .885, .165], [s * .055, .83, .2], [s * .05, .775, .212]], .0085, { cor: branco, seg: 8, rad: 6 }); P.esf(.014, { cor: branco, x: s * .05, y: .768, z: .214 }) } }
  if (t === 8) { // casaco com zíper de estrela: ombros na cor das mangas
    pano(P, .905, .478, .02, .036, w); pano(P, .908, .79, .03, .024, { cor: b, bri: .72, nv: 6 }); P.tubo([[0, .925, .118], [.085, .93, .085], [.118, .935, 0], [.085, .94, -.09], [0, .942, -.118], [-.085, .94, -.09], [-.118, .935, 0], [-.085, .93, .085], [0, .925, .118]], .034, { cor: LIMAO, bri: .7, seg: 40, rad: 9 }); pano(P, .5, .468, .044, .036, { cor: LIMAO, nv: 3 });
    P.tubo(Array.from({ length: 12 }, (_, i) => noCorpo(mix(.915, .487, i / 11), 0, .034 + .008 * (i / 11))), .017, { cor: LIMAO, bri: .6, seg: 26, rad: 8, achata: .7 }); for (let i = 0; i < 12; i++) { const p = noCorpo(mix(.885, .505, i / 11), 0, .046 + .006 * i / 11); P.caixa(.02, .01, .01, .003, { cor: '#a8c22c', x: p[0], y: p[1], z: p[2], bri: .4, q: 1 }) } const p = noCorpo(.79, 0, .062); P.esf(.017, { cor: '#ffe27a', x: 0, y: .83, z: noCorpo(.83, 0, .058)[2], bri: .25, met: .3 }); P.em({ y: p[1] - .012, z: p[2] + .012, rx: -.1 }, q => q.estrela(.058, .024, { cor: '#fff05a', bri: .35, luz: .15 }));
  }
  // parte de baixo presa ao tronco
  const vest = t === 3 || t === 4;
  if (vest) pano(P, .56, .4, .006, .008, { cor: tom(a, .5), nv: 5 });
  else if (t !== 5) {
    const q = { cor: branco, uv: FOLHA.perna, bri: .8 };
    if (v.baixo <= 1 || v.baixo >= 4) { pano(P, .6, .4, .014, .022, { ...q, nv: 7 }); if (v.baixo < 2 || v.baixo === 5) pano(P, .6, .565, .02, .022, { cor: tom(bx, -.14), nv: 3 }) }
    if (v.baixo === 2) { saia = true; pano(P, .56, .4, .004, .006, { cor: tom(bx, -.2), nv: 5 }); rodado(S, { y0: .585, y1: .36, r0: .215, r1: .375, n: 13, amp: .024, mat: { cor: bx } }); S.anel(.222, .022, { cor: tom(bx, -.14), y: .582, rx: Math.PI / 2, sy: .88 }) }
    if (v.baixo === 3) { saia = true; pano(P, .56, .4, .004, .006, { cor: tom(bx, .2), nv: 5 });[[.5, .4, .0], [.46, .37, .9], [.42, .345, 2]].forEach(([y, r, f], i) => rodado(S, { y0: .59 - i * .012, y1: y, r0: .2, r1: r + .05, n: 15, amp: .036, onda: .03, fase: f, exp: .9, mat: { cor: tom(bx, [.0, .22, .45][i]), bri: .6 } })); S.anel(.215, .026, { cor: tom(bx, -.12), y: .59, rx: Math.PI / 2, sy: .88, bri: .4 }) }
  }
  return { tronco: P.geo(), saia: saia ? S.geo() : null, longa: t === 4 };
}

// braço: pivô no ombro, pendurado para baixo (-y). s = lado (-1 esquerda da tela, 1 direita)
export function fazBraco(v, s) {
  const P = new Peca(true), pele = PELE[v.pele], a = CORES[v.blusaCor], b = contraste(a, CORES[v.blusaCor2]), t = v.blusa, k = { cor: pele, bri: .55, pe: 0 };
  P.tubo([[0, .02, 0], [s * .012, -.14, 0], [s * .008, -.32, .02]], t => mix(.066, .053, t), { ...k, seg: 10, rad: 14 });
  P.esf(.066, { ...k, y: -.365, z: .025, sy: 1.12, sz: .88 }); P.cap(.022, .035, { ...k, x: -s * .048, y: -.345, z: .062, rx: -.5, rz: s * .55, q: 10 });
  const manga = (y1, r0, r1, o = {}) => { const L = [[.088, .0], [.082, r0 * .42], [.05, r0 * .85], [0, r0]]; for (let i = 1; i <= 6; i++) { const q = i / 6; L.push([mix(0, y1, q), mix(r0, r1, q) + (o.bojo || 0) * Math.sin(q * Math.PI)]) } L.push([y1 - .007, r1 - .011], [y1 + .01, r1 - .034]); P.grade(24, L.length - 1, (u, vv, i, j) => { const A = (u - .5) * TAU; return [L[j][1] * Math.sin(A) + s * .008, L[j][0], L[j][1] * Math.cos(A)] }, { fu: 1, pa: 1, bri: .78, cor: branco, uv: FOLHA.manga, ...o }) };
  const punho = (y, r, c) => P.anel(r, .017, { cor: c, y, x: s * .009, z: .012, rx: Math.PI / 2, bri: .7 });
  if (t === 0 || t === 5) manga(-.145, .084, .094);
  if (t === 3) manga(-.1, .088, .1, { bojo: .012 });
  if (t === 1) { manga(-.3, .084, .073); punho(-.3, .062, tom(a, -.12)) }
  if (t === 4) { P.grade(36, 16, (u, vv) => { const A = u * TAU, B = vv * Math.PI, r = .118 * (1 + .05 * Math.cos(9 * A) * Math.sin(B)); return [r * Math.sin(B) * Math.sin(A) + s * .01, -.035 + r * .92 * Math.cos(B), r * Math.sin(B) * Math.cos(A)] }, { fu: 1, pa: 1, pb: 1, cor: a, bri: .7 }); punho(-.135, .064, b) }
  if (t === 6) { manga(-.29, .096, .084, { cor: a, uv: null, bri: .62 }); punho(-.292, .068, tom(a, -.18)) }
  if (t === 8) { manga(-.3, .09, .076, { cor: b, uv: null, bri: .72 }); punho(-.3, .064, LIMAO) }
  if (t === 7) { manga(-.29, .098, .088, { bojo: .012 }); punho(-.292, .068, tom(a, -.12)) }
  return P.geo();
}

/* ---------- sapatos: origem no chão, ponta para +z ---------- */
const domo = (P, w, l, h, z, o) => P.grade(26, 12, (u, v) => { const a = u * TAU, b = v * Math.PI * .5, r = Math.sin(b), y = Math.cos(b), c = Math.cos(a) * r; return [w * Math.sin(a) * r * (1 + .1 * c), h * y * (1 - .28 * c), z + l * c] }, { fu: 1, pa: 1, ...o });
const sola = (P, w, l, h, z, o) => P.torno([[0, h], [1, h], [1.03, h * .5], [1, 0], [0, 0]], { sx: w, sz: l, z, q: 26, ch: .02, ...o });
export function sapato(P, t, c, pele, s = 1) {
  const c2 = c === branco ? '#ff7fae' : branco;
  if (t === 0) { sola(P, .092, .145, .036, .035, { cor: branco, bri: .6 }); P.em({ y: .03 }, p => { domo(p, .087, .138, .1, .035, { cor: c, bri: .6 }); domo(p, .072, .06, .062, .115, { cor: c2, bri: .55 }); p.cil(.074, .078, .1, { cor: c, y: .075, z: -.022, bri: .7 }); p.anel(.068, .014, { cor: tom(c, -.14), y: .125, z: -.022, rx: Math.PI / 2 }); for (const [y, z, r] of [[.092, .062, .5], [.072, .09, .62]]) p.cap(.0085, .06, { cor: branco, y, z, rz: Math.PI / 2, rx: r, q: 8 }) }) }
  if (t === 1) { sola(P, .09, .14, .034, .035, { cor: tom(c, -.4), bri: .7 }); P.em({ y: .03 }, p => { domo(p, .086, .135, .1, .035, { cor: c, bri: .32 }); p.torno([[.0, .2], [.1, .2], [.088, .1], [.082, 0]], { cor: c, z: -.018, bri: .32 }); p.anel(.096, .017, { cor: tom(c, .35), y: .2, z: -.018, rx: Math.PI / 2 }); p.esf(.02, { cor: '#ffd76a', x: s * .09, y: .13, z: 0, bri: .2, met: .5, sx: .5 }) }) }
  if (t === 2) { P.em({}, p => { domo(p, .07, .12, .07, .03, { cor: pele, bri: .55, pe: 0 }); domo(p, .082, .135, .068, .034, { cor: c, bri: .28 }); p.cil(.056, .058, .07, { cor: pele, y: .075, z: -.02, bri: .55, pe: 0 }); p.anel(.06, .012, { cor: c, y: .07, z: -.02, rx: Math.PI / 2 + .1, bri: .3 }); for (const k of [-1, 1]) p.fofo(cCoracao(.03), .012, { cor: c2, x: k * .022, y: .066, z: .1, rz: -k * 1.35, rx: -.7 }); p.esf(.011, { cor: tom(c2, -.1), y: .067, z: .106 }) }) }
  if (t === 3) { sola(P, .088, .145, .03, .032, { cor: tom(c, -.1), bri: .7 }); P.em({ y: .028 }, p => { domo(p, .07, .12, .064, .034, { cor: pele, bri: .55, pe: 0 }); for (let i = 0; i < 4; i++) p.esf(.019, { cor: pele, x: s * (-.042 + i * .028), y: .018, z: .145 - Math.abs(i - 1) * .009, pe: 0, bri: .55 }); for (const [z, h, w] of [[.085, .058, .08], [.02, .078, .078]]) p.tubo([[-w, 0, z], [-w * .7, h * .8, z], [0, h, z], [w * .7, h * .8, z], [w, 0, z]], .015, { cor: c, seg: 14, rad: 8, bri: .5, achata: .6 }); p.esf(.02, { cor: '#ffd23f', y: .068, z: .092 }) }) }
  if (t === 4) { for (const [x, z] of [[-.045, .12], [.045, .12], [-.045, -.05], [.045, -.05]]) P.cil(.036, .036, .034, { cor: '#ffd23f', x, y: .036, z, rz: Math.PI / 2, bri: .35, ch: .01 }); P.caixa(.06, .03, .23, .012, { cor: '#b9bfd0', y: .07, z: .035, bri: .3, met: .5 }); P.em({ y: .08 }, p => { sola(p, .088, .14, .024, .035, { cor: tom(c, -.3) }); domo(p, .086, .135, .105, .035, { cor: c, bri: .4 }); p.torno([[0, .17], [.092, .17], [.086, .09], [.08, .01]], { cor: c, z: -.018, bri: .4 }); p.anel(.088, .016, { cor: c2, y: .168, z: -.018, rx: Math.PI / 2 }); for (const [y, z] of [[.1, .055], [.078, .09]]) p.cap(.009, .06, { cor: c2, y, z, rz: Math.PI / 2, rx: .5, q: 8 }); p.cap(.02, .012, { cor: '#ff6f7d', y: .02, z: .175, rx: 1.4, q: 8 }) }) }
  if (t === 5) { sola(P, .1, .15, .03, .04, { cor: tom(c, -.12), bri: .95 }); P.em({ y: .02 }, p => { domo(p, .102, .15, .115, .045, { cor: c, bri: .95 }); p.anel(.074, .032, { cor: tom(c, .4), y: .105, z: -.03, rx: Math.PI / 2, bri: .98 }); for (const k of [-1, 1]) { p.cap(.02, .075, { cor: c, x: k * .038, y: .15, z: .07, rz: -k * .25, rx: -.35, bri: .95 }); p.cap(.01, .055, { cor: '#ffb3cf', x: k * .04, y: .155, z: .088, rz: -k * .25, rx: -.35, q: 8 }); p.esf(.012, { cor: '#3a2030', x: k * .034, y: .085, z: .152, bri: .2 }) } p.esf(.013, { cor: '#ff7fa6', y: .064, z: .186 }) }) }
  if (t === 6) { domo(P, .074, .125, .075, .03, { cor: pele, bri: .55, pe: 0 }); for (let i = 0; i < 4; i++) P.esf(.022 - i * .0015, { cor: pele, x: s * (-.045 + i * .03), y: .02, z: .142 - i * .006, pe: 0, bri: .55 }) }
}
export const ALTO = [0, 0, 0, 0, .075, 0, 0]; // patins deixam mais alta
export function fazPerna(v, s) {
  const P = new Peca(true), pele = PELE[v.pele], bx = CORES[v.baixoCor], jard = v.blusa === 5, vest = v.blusa === 3 || v.blusa === 4, b = vest ? -1 : jard ? 1 : v.baixo, w = jard ? { cor: CORES[v.blusaCor], bri: .82 } : { cor: branco, uv: FOLHA.perna };
  P.tubo([[0, .0, 0], [0, -.2, .004], [0, -.37, -.012]], t => mix(.08, .062, t), { cor: pele, bri: .55, pe: 0, seg: 10, rad: 16 });
  if (b === 0) pernaPano(P, 0, -.13, .112, .125, w);
  if (b === 1) { pernaPano(P, 0, v.sap === 1 ? -.25 : -.33, .112, .095, w); if (v.sap !== 1) P.anel(.086, .014, { cor: jard ? tom(CORES[v.blusaCor], .3) : tom(bx, .3), y: -.325, z: -.008, rx: Math.PI / 2 }) }
  if (b === 4) pernaPano(P, 0, -.35, .098, .074, w);
  if (b === 5) pernaPano(P, 0, -.375, .108, .155, { ...w, exp: 2.6 });
  if (b < 0 || b === 2 || b === 3) { P.tubo([[0, -.24, .004], [0, -.37, -.012]], .072, { cor: branco, bri: .85, seg: 6, rad: 14, ponta: .3 }); P.anel(.07, .013, { cor: tom(vest ? CORES[v.blusaCor] : bx, .1), y: -.235, z: .003, rx: Math.PI / 2 }) }
  P.em({ y: -.44 - ALTO[v.sap], rx: 0 }, p => sapato(p, v.sap, CORES[v.sapCor], pele, s));
  return P.geo();
}
export function fazCauda(v) { // cauda de sereia: pivô no quadril
  const P = new Peca(true), c = CORES[v.baixoCor], L = [[.1, .2], [.03, .238], [-.08, .225], [-.2, .165], [-.3, .105], [-.37, .062], [-.41, .05]];
  P.grade(34, L.length * 2 - 2, (u, vv, i, j) => { const a = (u - .5) * TAU, q = j / 2, k = Math.floor(q), A = L[k], B = L[Math.min(L.length - 1, k + 1)], t = q - k, r = mix(A[1], B[1], t), y = mix(A[0], B[0], t); return [r * Math.sin(a), y, r * .88 * Math.cos(a) + .1 * suave(-.15, -.42, y)] }, { fu: 1, cor: branco, uv: FOLHA.perna, bri: .3 });
  const nad = (s) => P.fofo(t => { const a = t * TAU; const q = Math.cos(a); return [.12 * Math.sin(a) * (1 + .3 * q), .2 * q + .17 - .05 * Math.max(0, q) * Math.cos(a * 6)] }, .026, { cor: tom(c, .3), cor2: c, x: s * .015, y: -.405, z: .1, rx: .95, rz: s * -.95, bri: .3, ordem: 'XYZ' }); nad(1); nad(-1);
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; P.esf(.03, { cor: tom(c, .4), x: .225 * Math.sin(a), y: .085, z: .2 * Math.cos(a), bri: .3 }) }
  return P.geo();
}
