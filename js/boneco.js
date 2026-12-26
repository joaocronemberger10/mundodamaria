// Os personagens: rosto desenhado, corpo em peças e movimento por molas (nada é animação gravada).
import { THREE, TAU, GR, lim, mix, suave, dado, entre, tom, mistura, cor, amortece, Mola, Peca, malha, comRim, cCoracao, cEstrela, sombra, MAT } from './base.js';
import { RX, RY, RZ, gCabeca, gAdesivo, frente, fazCabelo, CABELOS, TAMPA_ORELHA } from './cabelos.js';
import { PELE, CABCOR, CORES, OLHOCOR, ESTAMPAS, BLUSAS, BAIXOS, SAPATOS, ALTO, pintaRoupa, fazTronco, fazBraco, fazPerna, fazCauda } from './roupas.js';
import { CABECAS, ENVOLVE, OCULOS, COSTAS, fazCabeca, fazOculos, fazCostas } from './adornos.js';

/* ---------- opções do provador ---------- */
export const OLHOS = 8, BOCAS = 8, EXTRAS = 9;
export const QTD = { pele: PELE.length, cab: CABELOS.length, cabCor: CABCOR.length, ponta: CABCOR.length + 1, olho: OLHOS, olhoCor: OLHOCOR.length, boca: BOCAS, extra: EXTRAS, blusa: BLUSAS.length, estampa: ESTAMPAS.length, blusaCor: CORES.length, blusaCor2: CORES.length, baixo: BAIXOS.length, baixoCor: CORES.length, sap: SAPATOS.length, sapCor: CORES.length, cabeca: CABECAS.length, cabecaCor: CORES.length, oculos: OCULOS.length, oculosCor: CORES.length, costas: COSTAS.length, costasCor: CORES.length, voz: 5 };
export function sorteia() {
  const v = {}; for (const k in QTD) v[k] = dado(QTD[k]);
  v.pele = dado(Math.random() < .88 ? 8 : 12); if (Math.random() < .6) v.ponta = 0; if (Math.random() < .5) v.cabeca = 0; if (Math.random() < .72) v.oculos = 0; if (Math.random() < .7) v.costas = 0; if (Math.random() < .6) v.extra = 0; if (v.cab === 13 && Math.random() < .8) v.cab = dado(12); if (v.baixo === 6 && Math.random() < .5) v.baixo = 2; if (v.blusaCor === v.blusaCor2) v.blusaCor2 = 11; return v;
}
export function completa(v) { const r = { pele: 1, cab: 0, cabCor: 1, ponta: 0, olho: 0, olhoCor: 0, boca: 0, extra: 0, blusa: 0, estampa: 0, blusaCor: 0, blusaCor2: 11, baixo: 0, baixoCor: 8, sap: 0, sapCor: 11, cabeca: 0, cabecaCor: 0, oculos: 0, oculosCor: 0, costas: 0, costasCor: 0, voz: 2 }; for (const k in QTD) if (v && Number.isInteger(v[k]) && v[k] >= 0 && v[k] < QTD[k]) r[k] = v[k]; return r }

/* ---------- rosto ---------- */
const X0 = .5, Y0 = -.44, Y1 = .32, EX = .205, EY = -.05, TRACO = '#3b2233';
const sombraTesta = y => .5 * suave(.06, .34, y);
class Rosto {
  constructor(res) {
    this.w = 288 * res; this.h = Math.round(this.w * (Y1 - Y0) / (2 * X0)); this.px = this.w / (2 * X0);
    const nova = () => { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; return c };
    this.c = nova(); this.fundo = nova(); this.x = this.c.getContext('2d', { willReadFrequently: true });
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter; this.tex.anisotropy = 2;
    this.chave = '';
  }
  unidade(x) { x.setTransform(this.px, 0, 0, -this.px, this.w / 2, Y1 * this.px); x.lineCap = x.lineJoin = 'round' }
  base(v) { // o que não se mexe: pele, bochecha, sardas, pinturas
    this.v = v; const x = this.fundo.getContext('2d'), p = PELE[v.pele], esc = mistura(tom(p, -.42), '#8a3b52', .3); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = p; x.fillRect(0, 0, this.w, this.h); this.unidade(x);
    if (v.cab !== 13) { const g = x.createLinearGradient(0, 0, 0, Y1); for (let i = 0; i <= 8; i++) { const y = i / 8 * Y1; g.addColorStop(i / 8, mistura(p, esc, sombraTesta(y))) } x.fillStyle = g; x.fillRect(-X0, 0, X0 * 2, Y1) }
    const blush = mistura(p, v.pele > 7 ? '#ff5fa8' : '#ff4a68', [.5, .5, .48, .44, .36, .3, .28, .26][v.pele] || .5);
    for (const s of [-1, 1]) { x.save(); x.translate(s * .335, -.2); x.scale(1.25, .8); const g = x.createRadialGradient(0, 0, 0, 0, 0, .092); g.addColorStop(0, blush); g.addColorStop(.45, blush + 'b8'); g.addColorStop(1, blush + '00'); x.fillStyle = g; x.fillRect(-.12, -.12, .24, .24); x.restore() }
    const F = (f, cx, cy, c, n = 40, r = 0) => { x.save(); x.translate(cx, cy); x.rotate(r); x.fillStyle = c; x.beginPath(); for (let i = 0; i < n; i++) { const q = f(i / n); x[i ? 'lineTo' : 'moveTo'](q[0], q[1]) } x.closePath(); x.fill(); x.restore() }, B = (cx, cy, r, c, e = 1) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, r, r * e, 0, 0, TAU); x.fill() };
    const e = v.extra;
    if (e === 1) for (const s of [-1, 1]) for (const [a, b] of [[.29, -.165], [.335, -.185], [.38, -.17], [.31, -.205], [.355, -.215]]) B(s * a, b, .0095, tom(p, -.36));
    if (e === 2) for (const s of [-1, 1]) F(cCoracao(.05), s * .335, -.2, '#ff5b87');
    if (e === 3) { for (const s of [-1, 1]) { x.strokeStyle = TRACO; x.lineWidth = .012; for (const [a, b] of [[-.165, .02], [-.2, 0], [-.235, -.02]]) { x.beginPath(); x.moveTo(s * .285, a); x.lineTo(s * .43, a + b + .012); x.stroke() } } }
    if (e === 4) { F(cEstrela(.062, .5), .34, -.19, '#ffd23f'); F(cEstrela(.032, .5), .425, -.115, '#ff7fb0'); F(cEstrela(.026, .5), .265, -.265, '#5fd0ff') }
    if (e === 5) { for (const s of [-1, 1]) { F(t => [.055 * Math.sin(t * TAU) * (1 + .3 * Math.cos(t * TAU)), .05 * Math.cos(t * TAU)], .335 + s * .048, -.165, '#a77bff', 30, -s * .5); F(t => [.036 * Math.sin(t * TAU), .036 * Math.cos(t * TAU)], .335 + s * .036, -.222, '#ff8fc5', 24); B(.335 + s * .05, -.162, .014, '#fff') } x.strokeStyle = TRACO; x.lineWidth = .013; x.beginPath(); x.moveTo(.335, -.14); x.lineTo(.335, -.24); x.stroke() }
    if (e === 6) { const c = CORES[v.oculosCor]; x.fillStyle = c; x.beginPath(); x.moveTo(-.5, .02); x.bezierCurveTo(-.42, .16, -.15, .13, 0, .055); x.bezierCurveTo(.15, .13, .42, .16, .5, .02); x.bezierCurveTo(.44, -.2, .13, -.24, 0, -.115); x.bezierCurveTo(-.13, -.24, -.44, -.2, -.5, .02); x.fill(); x.strokeStyle = tom(c, -.25); x.lineWidth = .012; x.stroke() }
    if (e === 7) { ['#ff5a6e', '#ffb03c', '#ffe14d', '#5fd36a', '#4aa8ff', '#a06bff'].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = .0165; x.beginPath(); x.arc(.335, -.245, .098 - i * .0155, 0, Math.PI); x.stroke() }); for (const s of [-1, 1]) for (const [a, b, r] of [[0, 0, .026], [-.022, -.004, .02], [.022, -.004, .02]]) B(.335 + s * .062 + a, -.245 + b, r, '#fff') }
    if (e === 8) { x.save(); x.translate(-.33, -.17); x.rotate(.5); x.fillStyle = '#ffb27d'; x.beginPath(); x.roundRect(-.075, -.028, .15, .056, .028); x.fill(); x.fillStyle = '#ffe3cf'; x.fillRect(-.026, -.022, .052, .044); for (const a of [-.012, .012]) for (const b of [-.01, .01]) B(a, b, .0042, '#e39a6b'); x.restore() }
    this.chave = '';
  }
  olho(x, s, d) { // s: lado; d: {f fechado 0..1, ox, oy, ex expressão}
    const v = this.v, t = v.olho, ic = OLHOCOR[v.olhoCor], pele = PELE[v.pele], ex = d.ex; x.save(); x.translate(s * EX, EY); x.scale(1.17, 1.17);
    const risco = (pts, w, c = TRACO) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.stroke() }, arco = (y, h, w = .024, r = .082) => risco(Array.from({ length: 13 }, (_, i) => { const q = (i / 12 - .5) * 2; return [q * r, y + h * (1 - q * q)] }), w);
    if (ex === 'feliz' || (t === 7 && !ex && d.f < .5)) { arco(-.022, .062); if (t === 1 || t === 5) risco([[s * .078, -.012], [s * .112, .008]], .013); x.restore(); return }
    if (ex === 'dorme' || d.f > .93) { arco(-.018, -.036, .021); for (const q of [.45, .95]) risco([[s * .082 * q, -.018 - .036 * (1 - q * q) + .004], [s * (.082 * q + .022), -.046 - .02 * (1 - q)]], .012); x.restore(); return }
    if (ex === 'amor') { const F = cCoracao(.115); x.fillStyle = '#ff3f6f'; x.beginPath(); for (let i = 0; i < 44; i++) { const q = F(i / 44); x[i ? 'lineTo' : 'moveTo'](q[0], q[1]) } x.fill(); x.fillStyle = '#ffffffcc'; x.beginPath(); x.ellipse(-.045, .04, .024, .016, .6, 0, TAU); x.fill(); x.restore(); return }
    const uau = ex === 'uau', bt = t === 3, rx = bt ? .054 : t === 4 ? .094 : .087, ry = (bt ? .076 : t === 4 ? .118 : t === 5 ? .096 : .112) * (uau ? 1.12 : 1), g = t === 5;
    const forma = (k = 0) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, c = Math.cos(a), q = Math.sin(a); let X = (rx + k) * c, Y = (ry + k) * (q < 0 ? q * .94 : q); if (g) { Y += .032 * suave(.2, 1, c * s) - .008; if (q < 0) Y *= .92 } x[i ? 'lineTo' : 'moveTo'](X, Y) } x.closePath() };
    const bx = d.ox * (bt ? .02 : .026), by = d.oy * .026;
    x.save(); forma(); x.clip();
    if (bt) { x.fillStyle = mistura(TRACO, ic, .22); x.fillRect(-.2, -.2, .4, .4); x.fillStyle = '#fff'; x.beginPath(); x.arc(bx - .017, by + .032, .02, 0, TAU); x.fill(); x.beginPath(); x.arc(bx + .02, by - .03, .009, 0, TAU); x.fill() }
    else {
      x.fillStyle = '#fffdfb'; x.fillRect(-.2, -.2, .4, .4);
      const r = (uau ? .064 : t === 4 ? .084 : .075), I = x.createLinearGradient(0, by + r, 0, by - r); I.addColorStop(0, tom(ic, -.55)); I.addColorStop(.45, ic); I.addColorStop(1, tom(ic, .5)); x.fillStyle = tom(ic, -.6); x.beginPath(); x.ellipse(bx, by, r + .006, r * 1.08 + .006, 0, 0, TAU); x.fill(); x.fillStyle = I; x.beginPath(); x.ellipse(bx, by, r, r * 1.08, 0, 0, TAU); x.fill();
      x.fillStyle = '#23131f'; x.beginPath(); x.ellipse(bx, by + .004, r * (g ? .3 : .55), r * (g ? .82 : .6), 0, 0, TAU); x.fill();
      x.fillStyle = '#ffffff'; if (t === 4 || uau) { const F = cEstrela(.036, .42); x.beginPath(); for (let i = 0; i < 30; i++) { const q = F(i / 30); x[i ? 'lineTo' : 'moveTo'](bx - .026 + q[0], by + .034 + q[1]) } x.fill() } else { x.beginPath(); x.ellipse(bx - .027, by + .036, .024, .027, 0, 0, TAU); x.fill() }
      x.globalAlpha = .9; x.beginPath(); x.arc(bx + .028, by - .034, .0115, 0, TAU); x.fill(); x.globalAlpha = 1;
      const S = x.createLinearGradient(0, ry, 0, ry * .1); S.addColorStop(0, 'rgba(70,25,60,.42)'); S.addColorStop(1, 'rgba(70,25,60,0)'); x.fillStyle = S; x.fillRect(-.2, -.2, .4, .4);
    }
    const f = Math.max(d.f, t === 2 && !uau ? .27 : 0), pal = q => mix(ry * Math.sqrt(Math.max(0, 1 - q * q)), -ry * .5 * Math.sqrt(Math.max(0, 1 - q * q)) - .01, f) + (g ? .032 * suave(.2, 1, q * s) - .008 : 0);
    if (f > .01) { x.fillStyle = tom(mistura(pele, '#c2577a', .16), -.03); x.beginPath(); x.moveTo(-.2, .2); for (let i = 0; i <= 20; i++) { const q = (i / 20 - .5) * 2; x.lineTo(q * rx * 1.02, pal(q)) } x.lineTo(.2, .2); x.fill() }
    x.restore();
    if (!bt || f > .05) { // cílio de cima em meia-lua, mais grosso para fora
      x.fillStyle = TRACO; x.beginPath(); const n = 20; for (let i = 0; i <= n; i++) { const q = (i / n - .5) * 2.04, Q = lim(q, -1, 1); x[i ? 'lineTo' : 'moveTo'](q * rx, pal(Q) + (.0145 + .011 * suave(-1, 1, q * s)) * (1 - Math.abs(Q) ** 5 * .5)) } for (let i = n; i >= 0; i--) { const q = (i / n - .5) * 2.04, Q = lim(q, -1, 1); x.lineTo(q * rx * .97, pal(Q) - .006) } x.fill();
      if (t === 1 || t === 2 || t === 5) for (const [q, l, w] of t === 5 ? [[.97, .058, .018]] : [[.62, .042, .011], [.84, .046, .012], [1, .042, .012]]) { const X = q * rx * s, Y = pal(q * s) + .012, a = mix(1.25, .3, (q - .55) / .45); risco([[X, Y], [X + s * Math.cos(a) * l * .55, Y + Math.sin(a) * l * .5], [X + s * Math.cos(a) * l, Y + Math.sin(a) * l + .006]], w) }
      if (!bt) { x.globalAlpha = .28; risco(Array.from({ length: 9 }, (_, i) => { const a = -.5 - i / 8 * 2.14; return [rx * Math.cos(a), ry * .95 * Math.sin(a) + (g ? .02 * suave(.2, 1, Math.cos(a) * s) : 0)] }), .009); x.globalAlpha = 1 }
    }
    x.restore();
  }
  boca(x, b) {
    const v = this.v, p = PELE[v.pele], lab = mistura(tom(p, -.3), '#e0325a', .62), t = b || ['sorriso', 'aberto', 'gato', 'janelinha', 'biquinho', 'batom', 'dentes', 'lingua'][v.boca]; x.save(); x.translate(0, -.268); x.strokeStyle = TRACO; x.lineWidth = .0145;
    const D = (w, h, y = .012, dentes, ling = true) => { x.beginPath(); x.moveTo(-w, y); x.quadraticCurveTo(0, y - .016, w, y); x.bezierCurveTo(w * .95, y - h * 1.12, -w * .95, y - h * 1.12, -w, y); x.closePath(); x.save(); x.fillStyle = '#7d1f38'; x.fill(); x.clip(); if (ling) { x.fillStyle = '#ff7d92'; x.beginPath(); x.ellipse(0, y - h * .92, w * .62, h * .42, 0, 0, TAU); x.fill() } if (dentes) { x.fillStyle = '#fff'; x.fillRect(-w * .8, y - h * .24, w * 1.6, h * .3) } x.restore(); x.strokeStyle = '#5c1a30'; x.lineWidth = .009; x.stroke() }, arco = (w, h, y = 0) => { x.beginPath(); x.moveTo(-w, y); x.quadraticCurveTo(0, y - h * 2, w, y); x.stroke() };
    if (t === 'sorriso') { arco(.062, .03, .008); x.lineWidth = .011; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .054, .017); x.lineTo(s * .071, .004); x.stroke() } }
    if (t === 'aberto') D(.075, .085, .016, 1);
    if (t === 'gato') for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, .016); x.bezierCurveTo(0, -.03, s * .06, -.032, s * .066, .008); x.stroke() }
    if (t === 'janelinha') { D(.072, .08, .016, 0); x.fillStyle = '#fff'; for (const s of [-1, 1]) { x.beginPath(); x.roundRect(s > 0 ? .008 : -.034, -.012, .026, .026, .006); x.fill() } }
    if (t === 'biquinho') { x.fillStyle = lab; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * .014, .008, .02, .013, s * -.35, 0, TAU); x.fill() } x.beginPath(); x.ellipse(0, -.009, .022, .014, 0, 0, TAU); x.fill() }
    if (t === 'batom') { const c = '#e8285a'; x.fillStyle = c; x.beginPath(); x.moveTo(-.066, .006); x.bezierCurveTo(-.03, .034, -.012, .03, 0, .02); x.bezierCurveTo(.012, .03, .03, .034, .066, .006); x.bezierCurveTo(.03, -.042, -.03, -.042, -.066, .006); x.fill(); x.strokeStyle = tom(c, -.42); x.lineWidth = .008; x.beginPath(); x.moveTo(-.056, .006); x.quadraticCurveTo(0, -.012, .056, .006); x.stroke(); x.fillStyle = '#ffffff99'; x.beginPath(); x.ellipse(-.014, -.019, .014, .005, 0, 0, TAU); x.fill() }
    if (t === 'dentes') { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-.078, .018); x.quadraticCurveTo(0, -.004, .078, .018); x.bezierCurveTo(.072, -.056, -.072, -.056, -.078, .018); x.closePath(); x.fill(); x.lineWidth = .012; x.stroke(); x.globalAlpha = .22; x.lineWidth = .006; for (const q of [-.04, 0, .04]) { x.beginPath(); x.moveTo(q, .006); x.lineTo(q * .92, -.034); x.stroke() } x.globalAlpha = 1 }
    if (t === 'lingua') { x.fillStyle = '#ff7d92'; x.beginPath(); x.moveTo(-.014, -.018); x.lineTo(-.012, -.056); x.arc(.016, -.056, .028, Math.PI, 0, false); x.lineTo(.046, -.016); x.closePath(); x.fill(); x.strokeStyle = '#d9486a'; x.lineWidth = .007; x.beginPath(); x.moveTo(.016, -.022); x.lineTo(.016, -.052); x.stroke(); x.strokeStyle = TRACO; x.lineWidth = .0145; arco(.064, .03, .01) }
    if (t === 'risada') D(.1, .125, .036, 1);
    if (t === 'bocao') { x.save(); x.translate(0, -.012); x.beginPath(); x.ellipse(0, 0, .068, .078, 0, 0, TAU); x.fillStyle = '#7d1f38'; x.fill(); x.clip(); x.fillStyle = '#ff7d92'; x.beginPath(); x.ellipse(0, -.062, .05, .036, 0, 0, TAU); x.fill(); x.restore(); x.strokeStyle = '#5c1a30'; x.lineWidth = .009; x.beginPath(); x.ellipse(0, -.012, .068, .078, 0, 0, TAU); x.stroke() }
    if (t === 'o' || t === 'zz') { const r = t === 'o' ? .034 : .022; x.fillStyle = '#7d1f38'; x.beginPath(); x.ellipse(0, -.004, r * .85, r, 0, 0, TAU); x.fill(); x.strokeStyle = '#5c1a30'; x.lineWidth = .009; x.stroke() }
    if (t === 'm1') { x.beginPath(); x.moveTo(-.036, 0); x.quadraticCurveTo(-.01, .02, .008, .002); x.quadraticCurveTo(.022, -.014, .04, .002); x.stroke() }
    if (t === 'm2') { x.fillStyle = '#7d1f38'; x.beginPath(); x.ellipse(.004, -.002, .034, .019, 0, 0, TAU); x.fill() }
    x.restore();
  }
  desenha(d) {
    const k = d.f.toFixed(1) + d.ox.toFixed(1) + d.oy.toFixed(1) + d.ex + d.boca + d.br.toFixed(1); if (k === this.chave) return false; this.chave = k;
    const x = this.x, v = this.v; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.fundo, 0, 0); this.unidade(x); this.olho(x, -1, d); this.olho(x, 1, d); this.boca(x, d.boca);
    x.strokeStyle = v.cab === 13 ? tom(PELE[v.pele], -.5) : mistura(CABCOR[v.cabCor], TRACO, v.cabCor === 0 ? .1 : .4); x.lineWidth = .021; for (const s of [-1, 1]) { const y = EY + .19 + d.br * .036; x.beginPath(); x.moveTo(s * .135, y - .004 + d.br * .008); x.quadraticCurveTo(s * .2, y + .03, s * .272, y - .008 - d.br * .004); x.stroke() }
    this.tex.needsUpdate = true; return true;
  }
}

/* ---------- personagem ---------- */
const JUNTAS = { tx: [150, 15], tz: [130, 11], ty: [120, 14], cx: [130, 12], cy: [120, 13], cz: [110, 10], aEx: [130, 11], aEz: [120, 9.5], aDx: [130, 11], aDz: [120, 9.5], pEx: [150, 12], pEz: [150, 12], pDx: [150, 12], pDz: [150, 12], sq: [330, 15], alt: [220, 22], dt: [90, 17], bx: [70, 6], bz: [70, 6], vira: [90, 15], gira: [60, 14] };
const Q0 = new THREE.Quaternion(), QD = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, .82, -.572), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, .572, .82))), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion();
const PIV = 1.45;
export class Boneco {
  constructor(v, o = {}) {
    this.res = o.res || 1; this.t = entre(0, 50); this.j = {}; for (const k in JUNTAS) this.j[k] = new Mola(...JUNTAS[k]);
    const G = () => new THREE.Group(); this.g = G(); this.bal = G(); this.bal.position.y = PIV; this.corpo = G(); this.corpo.position.y = -PIV; this.g.add(this.bal); this.bal.add(this.corpo);
    this.quadril = G(); this.quadril.position.y = .44; this.tronco = G(); this.tronco.position.y = .44; this.corpo.add(this.quadril, this.tronco);
    this.br = [-1, 1].map(s => { const g = G(); g.position.set(s * .188, .405, -.005); g.rotation.order = 'ZXY'; this.tronco.add(g); return g }); this.pn = [-1, 1].map(s => { const g = G(); g.position.set(s * .1, 0, 0); this.quadril.add(g); return g });
    this.pesc = G(); this.pesc.position.y = .49; this.pesc.rotation.order = 'YXZ'; this.tronco.add(this.pesc); this.cab = G(); this.cab.scale.setScalar(.95); this.cab.position.y = .45; this.pesc.add(this.cab);
    this.mao = this.br.map(b => { const g = G(); g.position.set(0, -.37, .04); b.add(g); return g }); this.costas = G(); this.costas.position.set(0, .3, -.17); this.tronco.add(this.costas); this.cintura = G(); this.cintura.position.y = .12; this.tronco.add(this.cintura);
    this.som = sombra(.36, .27); this.g.add(this.som);
    this.rosto = new Rosto(this.res); this.matRosto = comRim(new THREE.MeshStandardMaterial({ map: this.rosto.tex, roughness: .55 })); this.matRosto.proprio = true;
    this.folha = document.createElement('canvas'); this.folha.width = this.folha.height = 512; this.texRoupa = new THREE.CanvasTexture(this.folha); this.texRoupa.colorSpace = THREE.SRGBColorSpace; this.texRoupa.anisotropy = 4; this.matRoupa = comRim(new THREE.MeshStandardMaterial({ vertexColors: true, map: this.texRoupa }), true); this.matRoupa.proprio = true;
    this.f = 0; this.ox = this.oy = 0; this.px = this.py = 0; this.pisca = entre(1, 4); this.ex = ''; this.exT = 0; this.bocaT = 0; this.br2 = 0; this.pose = 'pe'; this.ag = 0; this.vx = this.vy = 0; this.olharT = 0; this.gestoT = entre(3, 9); this.gesto = null; this.partes = {}; this.ult = new THREE.Vector3(); this.velC = new THREE.Vector3();
    this.veste(v);
  }
  peca(nome, pai, m) { const a = this.partes[nome]; if (a) { a.parent && a.parent.remove(a); a.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.proprio && o.material !== this.matRoupa && o.material !== this.matRosto) o.material.dispose() } }) } if (m) pai.add(m); this.partes[nome] = m }
  veste(v) { // refaz só o que mudou
    v = completa(v); const a = this.v || {}, mudou = (...k) => k.some(q => a[q] !== v[q]); this.v = v; const T = (g, m = this.matRoupa) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q };
    if (mudou('pele', 'cab')) { const p = PELE[v.pele], esc = mistura(tom(p, -.42), '#8a3b52', .3), P = new Peca(); P.add(gCabeca(), { bri: .55, pe: 0, cor: (x, y, z) => v.cab === 13 || z < .05 ? p : mistura(p, esc, sombraTesta(Math.min(y, .34))) }); for (const s of TAMPA_ORELHA[v.cab] ? [] : [-1, 1]) { P.esf(.115, { cor: p, x: s * (RX + .012), y: -.09, z: -.03, sx: .5, sy: 1.08, ry: s * .3, pe: 0, bri: .55 }); P.esf(.07, { cor: mistura(p, '#ff4a68', .3), x: s * (RX + .053), y: -.09, z: -.012, sx: .4, sy: 1.1, ry: s * .3, pe: 0, bri: .6 }) } const n = frente(0, -.155); P.esf(.036, { cor: mistura(p, '#ff6a6a', .12), y: n[1], z: n[2] + .006, sy: .82, sz: .8, pe: 0, bri: .45 }); this.peca('cabeca', this.cab, P.malha()) }
    if (!this.partes.rosto) this.peca('rosto', this.cab, (() => { const m = new THREE.Mesh(gAdesivo(-X0, X0, Y0, Y1, .0025), this.matRosto); m.receiveShadow = true; return m })());
    if (mudou('cab', 'cabCor', 'ponta') || ENVOLVE[a.cabeca] !== ENVOLVE[v.cabeca] || this.chapeuObj !== this._co) { const env = !!ENVOLVE[v.cabeca] || !!this.chapeuObj; this._co = this.chapeuObj; this.cabelo = fazCabelo(v.cab, CABCOR[v.cabCor], v.ponta ? CABCOR[v.ponta - 1] : CABCOR[v.cabCor], env); this.peca('cabelo', this.cab, this.cabelo.grupo); a.cabeca = -1 }
    if (mudou('cabeca', 'cabecaCor') || a.cabeca === -1) { this.adC = fazCabeca(this.semAdorno ? 0 : v.cabeca, v.cabecaCor, this.cabelo); this.peca('adorno', this.cab, this.adC) }
    if (mudou('oculos', 'oculosCor')) this.peca('oculos', this.cab, fazOculos(v.oculos, v.oculosCor));
    if (mudou('costas', 'costasCor')) { this.adB = fazCostas(v.costas, v.costasCor); this.peca('asas', this.costas, this.adB) }
    if (mudou('blusa', 'estampa', 'blusaCor', 'blusaCor2', 'baixo', 'baixoCor', 'sap', 'sapCor', 'pele')) { // roupa inteira numa folha só
      pintaRoupa(this.folha.getContext('2d'), v); this.texRoupa.needsUpdate = true; const t = fazTronco(v); this.peca('tronco', this.tronco, (() => { const m = T(t.tronco); m.position.y = -.44; return m })());
      this.saia = null; if (t.saia) { const g = new THREE.Group(), m = T(t.saia); m.position.y = -.6; g.position.y = .16; g.add(m); this.saia = g; this.saiaLonga = t.longa } this.peca('saia', this.tronco, this.saia);
      const vest = v.blusa === 3 || v.blusa === 4 || v.blusa === 5; this.sereia = v.baixo === 6 && !vest; [0, 1].forEach(i => { this.peca('br' + i, this.br[i], T(fazBraco(v, i ? 1 : -1))); this.peca('pn' + i, this.pn[i], this.sereia ? null : T(fazPerna(v, i ? 1 : -1))) }); this.peca('cauda', this.quadril, this.sereia ? T(fazCauda(v)) : null); this.alto = this.sereia ? 0 : ALTO[v.sap];
    }
    if (mudou('pele', 'olho', 'olhoCor', 'boca', 'extra', 'cab', 'cabCor', 'oculosCor')) this.rosto.base(v);
    this.pinta();
  }
  pinta() { this.rosto.desenha({ f: this.f, ox: this.ox, oy: this.oy, ex: this.ex, boca: this.bocaAgora || '', br: this.br2 }) }
  topo() { return .44 + .49 + .45 + this.alto + (this.cabelo ? this.cabelo.topo : .6) * .95 } // altura total
  // reações
  sente(ex, dur = 1.6, boca) { this.ex = ex; this.exT = dur; this.exBoca = boca || { feliz: 'risada', uau: 'o', dorme: 'zz', amor: 'risada' }[ex] || '' }
  fala(dur = .8) { this.falaT = dur }
  come(dur = 1.4) { this.comeT = dur; this.gesto = null }
  faz(g, dur) { this.gesto = g; this.gestoD = this.gestoF = dur || { pula: .62, gira: .9, acena: 1.5, comemora: 1.8, ri: 1.3, palma: 1.5 }[g] || 1; if (g === 'gira') { this.j.gira.x = -TAU; this.j.gira.v = 6 } if (g === 'pula' || g === 'comemora') this.j.sq.v = -7 }
  amassa(f = 5) { this.j.sq.v -= f }
  olhaPara(p, dur = 1.2) { this.alvoOlhar = p; this.olharT = dur }
  passo(dt) {
    const T = (this.t += dt), J = this.j, A = {}, t = T, p = this.pose, dorm = p === 'deita'; for (const k in J) A[k] = 0;
    /* pose alvo */
    const res = Math.sin(t * 2.1); A.aEz = -.3 - res * .025; A.aDz = .3 + res * .025; A.cx = .012 * res; A.vira = this.lado || 0;
    if (p === 'pe') { const m = Math.sin(t * .9); A.tz = m * .025; A.cz = -m * .035; A.aEx = Math.sin(t * 1.3) * .06; A.aDx = -A.aEx }
    if (p === 'segura') { const k = 1 + Math.min(1.5, Math.abs(this.vx) * .12); A.aEz = -2.05 - .28 * Math.sin(t * 9 * k); A.aDz = 2.05 + .28 * Math.cos(t * 8.6 * k); A.pEx = -.3 + .55 * Math.sin(t * 9 * k); A.pDx = -.3 - .55 * Math.sin(t * 9 * k); A.pEz = -.12; A.pDz = .12; A.cx = -.08; A.bz = lim(-this.vx * .075, -.75, .75); A.bx = lim(-this.vy * .012, -.2, .2); this.ag = Math.max(this.ag, Math.min(1, Math.hypot(this.vx, this.vy) * .12)) }
    if (p === 'cai') { A.aEz = -2.5; A.aDz = 2.5; A.pEz = -.35; A.pDz = .35; A.pEx = -.25; A.pDx = .2; A.bz = lim(-this.vx * .04, -.4, .4); this.ag = Math.max(this.ag, .6) }
    if (p === 'senta') { A.alt = -.335; A.pEx = A.pDx = -1.46; A.pEz = -.13; A.pDz = .13; A.pEx += .09 * Math.sin(t * 2.6); A.pDx -= .09 * Math.sin(t * 2.6 + .7); A.aEz = -.36; A.aDz = .36; A.aEx = A.aDx = -.32; A.tx = .03; A.cx = -.07; A.cz = Math.sin(t * .8) * .05 }
    if (p === 'balanco') { A.alt = -.335; const s = this.balancoV || 0; A.pEx = A.pDx = -1.35 + s * .55; A.aEz = -1.72; A.aDz = 1.72; A.aEx = A.aDx = -.35; A.tx = -s * .22; A.cx = lim(-this.g.rotation.x * .85, -.55, .3) - .13 }
    if (p === 'boia') { A.alt = -.62 + Math.sin(t * 1.9) * .035; A.aEz = -1.35 + Math.sin(t * 1.7) * .15; A.aDz = 1.35 - Math.sin(t * 1.7 + 1) * .15; A.pEx = -.5 + Math.sin(t * 3) * .3; A.pDx = -.5 - Math.sin(t * 3) * .3; A.tz = Math.sin(t * 1.3) * .07 }
    if (p === 'corre') { const w = t * (this.ritmo || 11); A.pEx = Math.sin(w) * .95; A.pDx = -A.pEx; A.aEx = -Math.sin(w) * .9; A.aDx = -A.aEx; A.tx = .16; A.cx = -.1; A.alt = Math.abs(Math.sin(w)) * .075 }
    if (p === 'danca') { const b = (this.batida ?? t * 2.1) + 0, k = b * Math.PI, n = this.danca | 0, s = Math.sin(k), d = Math.abs(Math.sin(k)); A.alt = d * .07; A.sq = -.05 * Math.cos(k * 2); A.cz = s * .13; A.vira = (this.lado || 0) + Math.sin(k / 4) * .35; if (n === 0) { A.aEz = -1.6 - s * 1.1; A.aDz = 1.6 - s * 1.1; A.tz = s * .1; A.pEx = Math.max(0, s) * -.5; A.pDx = Math.max(0, -s) * -.5 } if (n === 1) { A.aEx = -1.35 + s * .5; A.aDx = -1.35 - s * .5; A.aEz = -.35; A.aDz = .35; A.tz = s * .15; A.ty = s * .35; A.pEz = -.15; A.pDz = .15 } if (n === 2) { A.aEz = -2.6 + d * .5; A.aDz = 2.6 - d * .5; A.tz = -s * .13; A.pEz = Math.max(0, s) * -.5; A.pDz = Math.max(0, -s) * .5; A.vira = b * .8 } if (n === 3) { A.aDz = 2.5 + s * .25; A.aDx = -.2; A.aEz = -.85; A.aEx = .5; A.tx = -.06 + d * .1; A.tz = s * .09; A.pEx = -d * .35 } this.ag = Math.max(this.ag, .35) }
    if (dorm) { A.dt = 1; A.aEz = -.2; A.aDz = .2; A.aEx = -.25; A.aDx = -.25; A.cz = .1; A.sq = res * .02 }
    if (this.item && p !== 'segura' && p !== 'danca') { A.aDx = -1.0; A.aDz = .34 } if (this.item2 && p !== 'segura' && p !== 'danca') { A.aEx = -1.0; A.aEz = -.34 }
    if (this.tocaItem > 0) { this.tocaItem -= dt; const s = Math.sin(t * 22); if (this.item) A.aDx = -1.15 + s * .4; if (this.item2) A.aEx = -1.15 - s * .4 }
    /* gestos curtos */
    if (this.gesto) { this.gestoF -= dt; const g = this.gesto, r = 1 - Math.max(0, this.gestoF) / this.gestoD; if (g === 'acena') { A.aDz = 2.45 + Math.sin(t * 13) * .38; A.aDx = -.15; A.cz = -.12; A.tz = -.05 } if (g === 'pula') { A.alt += Math.sin(Math.PI * lim(r * 1.15 - .1, 0, 1)) * .42; A.aEz = -1.9; A.aDz = 1.9; A.pEx = -.3; A.pDx = .3 } if (g === 'comemora') { A.alt += Math.abs(Math.sin(r * Math.PI * 4)) * .3; A.aEz = -2.6 + Math.sin(t * 16) * .2; A.aDz = 2.6 - Math.sin(t * 16) * .2 } if (g === 'gira') { A.aEz = -1.5; A.aDz = 1.5; this.ag = .8 } if (g === 'ri') { A.tx = .1 + Math.sin(t * 26) * .05; A.cx = -.16 + Math.sin(t * 26) * .05; A.aEx = A.aDx = -.9; A.aEz = -.12; A.aDz = .12 } if (g === 'palma') { const s = Math.abs(Math.sin(t * 11)); A.aEx = A.aDx = -1.45; A.aEz = .12 + s * -.3; A.aDz = -.12 + s * .3 } if (this.gestoF <= 0) { this.gesto = null; if (g === 'pula' || g === 'comemora') J.sq.v = -5 } }
    if (this.comeT > 0) { this.comeT -= dt; A.aDx = -2.1; A.aDz = -.12; A.cx = .04 + Math.sin(t * 20) * .025 }
    if (this.abreBoca) { A.cx = -.14; A.tx = .04 }
    /* de vez em quando faz alguma coisa sozinha */
    if (p === 'pe' && !this.quieta) { this.gestoT -= dt; if (this.gestoT < 0) { this.gestoT = entre(5, 13); const n = Math.random(); if (n < .25) this.faz('acena'); else if (n < .4) this.faz('pula'); else { this.px = entre(-1, 1); this.py = entre(-.4, .5); this.espiaT = entre(1, 2.2); if (n > .75) this.lado0 = entre(-.4, .4) } } }
    /* olhar */
    let gx = 0, gy = 0; if (this.olharT > 0 && this.alvoOlhar) { this.olharT -= dt; this.cab.getWorldPosition(_v); _w.copy(this.alvoOlhar).sub(_v); this.g.getWorldQuaternion(_q).invert(); _w.applyQuaternion(_q); const h = Math.hypot(_w.x, _w.z + 1.6) || 1; gx = lim(_w.x / (h * .9), -1, 1); gy = lim(_w.y / (h * .9 + .6), -1, 1) } else if (this.espiaT > 0) { this.espiaT -= dt; gx = this.px * .7; gy = this.py * .7 }
    if (dorm) gx = gy = 0; A.cy += gx * .42; A.cx -= gy * .3; const ox = lim(gx * 1.1, -1, 1), oy = lim(gy * 1.1, -1, 1); this.ox = amortece(this.ox, ox, 14, dt); this.oy = amortece(this.oy, oy, 14, dt);
    /* molas */
    const n = dt > .02 ? 2 : 1, h = dt / n; for (const k in J) { const m = J[k]; m.alvo = A[k]; for (let i = 0; i < n; i++)m.passo(h) }
    this.ag = Math.max(0, this.ag - dt * 1.6);
    const q = 1 + lim(J.sq.x, -.45, .45), la = 1 / Math.sqrt(q); this.corpo.scale.set(la, q, la);
    this.g.rotation.y = (this.giro || 0) + J.vira.x + J.gira.x; this.bal.rotation.set(J.bx.x, 0, J.bz.x);
    const d = lim(J.dt.x, 0, 1.05); this.corpo.quaternion.slerpQuaternions(Q0, QD, d); this.corpo.position.set(d * .95, -PIV + (J.alt.x + this.alto) * (1 - d) + d * .4, 0);
    this.tronco.rotation.set(J.tx.x, J.ty.x, J.tz.x); this.pesc.rotation.set(J.cx.x, J.cy.x, J.cz.x);
    this.br[0].rotation.set(J.aEx.x, 0, J.aEz.x); this.br[1].rotation.set(J.aDx.x, 0, J.aDz.x); this.pn[0].rotation.set(J.pEx.x, 0, J.pEz.x); this.pn[1].rotation.set(J.pDx.x, 0, J.pDz.x);
    if (this.sereia && this.partes.cauda) this.partes.cauda.rotation.set((J.pEx.x + J.pDx.x) / 2 * .85, 0, (J.pEz.x + J.pDz.x) / 2 + Math.sin(t * 3) * .04);
    if (this.saia) { const s = lim(-(J.pEx.x + J.pDx.x) / 2 / 1.46, 0, 1); this.saia.scale.set(1 + s * .04, 1 - s * (this.saiaLonga ? .62 : .42), 1 + s * .2 + Math.abs(J.pEx.x - J.pDx.x) * .08); this.saia.rotation.set(-s * .3, 0, lim(-J.bz.x * .3 - J.tz.x * .5, -.3, .3)); this.saia.position.z = s * .07 }
    /* cabelo e enfeites sentem o movimento da cabeça */
    this.cab.getWorldPosition(_v); if (this.novo !== false) { this.ult.copy(_v); this.novo = false } _w.copy(_v).sub(this.ult).divideScalar(Math.max(dt, .001)); if (_w.lengthSq() > 900) _w.set(0, 0, 0); this.ult.copy(_v); this.velC.lerp(_w, 1 - Math.exp(-18 * dt)); this.g.getWorldQuaternion(_q).invert(); _w.copy(this.velC).applyQuaternion(_q);
    const gz = J.bz.x + J.tz.x + J.cz.x, gX = J.bx.x + J.tx.x + J.cx.x; for (const s of this.cabelo.soltos) { s.z.alvo = lim(-_w.x * .13 * s.ganho - gz * .55, -s.lim, s.lim); s.x.alvo = lim(_w.z * .11 * s.ganho + Math.max(0, -_w.y) * .05 * s.ganho - gX * .5 + (J.gira.v * .0), -s.lim, s.lim); for (let i = 0; i < n; i++) { s.z.passo(h); s.x.passo(h) } s.g.rotation.x = (s.g.rotation.order === 'ZYX' ? 0 : 0) + s.x.x + (s.base || (s.base = s.g.rotation.x || 0)); s.g.rotation.z = s.z.x + Math.sin(t * 1.6 + s.g.position.x * 3) * .012 }
    if (this.adC && this.adC.anima) this.adC.anima(t, _w.x * .02); if (this.adB && this.adB.anima) this.adB.anima(t, lim(this.ag + Math.hypot(_w.x, _w.y) * .06, 0, 1), lim(_w.x * .1, -1, 1));
    /* rosto */
    this.pisca -= dt; if (this.pisca < 0) { this.pisca = Math.random() < .2 ? .28 : entre(2, 5); this.piscaT = .17 } let f = 0; if (this.piscaT > 0) { this.piscaT -= dt; f = Math.sin(lim(1 - this.piscaT / .17, 0, 1) * Math.PI) } this.f = Math.round(f * 4) / 4;
    if (this.exT > 0) { this.exT -= dt; if (this.exT <= 0) { this.ex = ''; this.exBoca = '' } } const ex0 = this.ex; if (dorm) { this.ex = 'dorme' }
    let b = this.exBoca || ''; if (dorm) b = 'zz'; else if (p === 'segura' && !b) b = Math.hypot(this.vx, this.vy) > 5 ? 'risada' : 'aberto'; else if (p === 'cai' && !b) b = 'o'; else if ((p === 'danca' || p === 'balanco') && !b) b = 'aberto'; if (this.abreBoca) b = 'bocao'; if (this.comeT > 0) b = Math.floor(t * 8) % 2 ? 'm1' : 'm2'; if (this.falaT > 0) { this.falaT -= dt; b = ['aberto', 'o', 'm2', 'bocao'][Math.floor(t * 10) % 4 === 3 && Math.sin(t * 7) > 0 ? 3 : Math.floor(t * 10) % 3] }
    this.bocaAgora = b; this.br2 = amortece(this.br2, this.ex === 'uau' || this.abreBoca ? 1 : this.ex === 'feliz' || p === 'segura' ? .6 : 0, 14, dt); if (Math.abs(this.br2) < .05) this.br2 = 0; this.ox = Math.round(this.ox * 8) / 8 || (Math.abs(ox) < .06 ? 0 : this.ox); this.pinta(); this.ex = ex0;
  }
  solta() { for (const k in this.partes) this.peca(k, null, null); this.rosto.tex.dispose(); this.matRosto.dispose(); this.texRoupa.dispose(); this.matRoupa.dispose(); this.g.parent && this.g.parent.remove(this.g) }
}
