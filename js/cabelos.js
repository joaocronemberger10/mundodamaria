// Cabeça e penteados em 3D. Coordenadas com origem no centro da cabeça, rosto virado para +z.
import { THREE, TAU, GR, lim, mix, suave, cor, tom, grade, gTubo, Peca, Mola, pontosEsfera, caroco, cCoracao } from './base.js';

export const RX = .585, RY = .565, RZ = .545;
const bochecha = y => 1 + .065 * suave(.14, -.26, y);
// ponto da superfície da cabeça na direção d, afastado "off" para fora
export function naCabeca(d, off = 0) {
  let x = RX * d[0], y = RY * d[1], z = RZ * d[2]; if (y < 0) y *= .95; x *= bochecha(y);
  const n = [x / (RX * RX), y / (RY * RY), z / (RZ * RZ)], m = Math.hypot(...n) || 1;
  return [x + n[0] / m * off, y + n[1] / m * off, z + n[2] / m * off];
}
export function frente(x, y, off = 0) { // ponto do rosto visto de frente em (x,y)
  const e = y < 0 ? y / .95 : y, q = x / bochecha(y), z = RZ * Math.sqrt(Math.max(.0004, 1 - (q / RX) ** 2 - (e / RY) ** 2));
  const n = [x / (RX * RX), y / (RY * RY), z / (RZ * RZ)], m = Math.hypot(...n); return [x + n[0] / m * off, y + n[1] / m * off, z + n[2] / m * off];
}
const normalCab = (x, y, z) => [x / (RX * RX), y / (RY * RY), z / (RZ * RZ)];
export const gCabeca = () => grade(48, 32, (u, v) => { const a = u * TAU, b = v * Math.PI; return naCabeca([Math.sin(b) * Math.sin(a), Math.cos(b), Math.sin(b) * Math.cos(a)]) }, { fu: 1, pa: 1, pb: 1, normal: normalCab });
export function gAdesivo(x0, x1, y0, y1, off) { // folha do rosto: acompanha a cabeça sem passar da beirada
  const g = grade(30, 24, (u, v) => { let x = mix(x0, x1, u), y = mix(y1, y0, v); const m = Math.hypot(x / RX, y / RY); if (m > .9) { x *= .9 / m; y *= .9 / m } return frente(x, y, off) }, { normal: normalCab }), p = g.attributes.position, t = g.attributes.uv;
  for (let i = 0; i < p.count; i++) t.setXY(i, (p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0)); return g;
}

// interpola uma tabela [[graus, valor],...]; só ângulos positivos = simétrico
function tabela(p) {
  const sim = p[0][0] >= 0;
  return a => {
    let d = a / GR; if (sim) d = Math.abs(d); let i = 1; while (i < p.length - 1 && d > p[i][0]) i++;
    const [x0, y0] = p[i - 1], [x1, y1] = p[i]; return mix(y0, y1, suave(x0, x1, d));
  };
}
const _c = new THREE.Color();

// Construtor de penteado: junta as partes fixas e as que balançam
class Penteado {
  constructor(c1, c2, chapeu) { this.chapeu = chapeu; this.c1 = cor(c1); this.c2 = cor(c2 || c1); this.temPonta = !!c2 && c2 !== c1; this.h1 = c1; this.h2 = c2 || c1; this.P = new Peca(); this.grupo = new THREE.Group(); this.soltos = []; this.topo = .64; this.lado = .665 }
  pinta(geo, t, s, P = this.P, o = {}) { // t: 0 raiz..1 ponta, s: sombra do sulco -1..1
    const { c1, c2 } = this; P.add(geo, { bri: .42, pe: 0, ...o, cor: (x, y, z, i) => { _c.lerpColors(c1, c2, this.temPonta ? suave(.35, .95, t[i]) : 0); const k = 1 + .17 * s[i]; return _c.multiplyScalar(k) } }); return this;
  }
  // casco: a parte que cobre a cabeça. fim(a)=até onde desce em cada direção (0 = frente)
  casco({ fim, esp = .075, borda = .05, n = 15, amp = .011, tilt = .22, torce = .7, risca, nu = 90, nv = 20, ponta = 0, mult = 0, cresp, bola }) {
    const ct = Math.cos(tilt), st = Math.sin(tilt), R = 4, T = [], S = [], E = typeof esp === 'function' ? esp : () => esp;
    const g = grade(nu, nv + R, (u, v, i, j) => {
      const a = (u - .5) * TAU, s = Math.min(1, j / nv), k = Math.max(0, j - nv) / R;
      let f = fim(a) * GR; if (mult) f += mult * (Math.abs(Math.sin(a * n / 2 + .4)) ** .7 - .5) * suave(.6, 1, s);
      const ph = s * f + k * .045, x = Math.sin(ph) * Math.sin(a), y = Math.cos(ph), z = Math.sin(ph) * Math.cos(a), d = [x, y * ct + z * st, -y * st + z * ct];
      const onda = Math.cos(n * a + torce * s * 4), vai = suave(.1, .5, s); let e = mix(E(a, s), borda, suave(.72, 1, s) * (cresp ? .35 : 1)) + amp * onda * vai;
      if (risca !== undefined) { let q = a - risca; e -= .034 * Math.exp(-((q / .075) ** 2)) * suave(.02, .2, s) * (Math.cos(q) > 0 ? 1 : 0) }
      if (cresp) e += cresp(d) * suave(0, .12, E(a, s) - .04);
      if (this.chapeu) e = mix(e, Math.min(e, .035), suave(-.02, .2, RY * d[1]));
      if (k) e = e * Math.cos(k * Math.PI / 2) - .025 * k;
      T.push(ponta * suave(.3, 1, s));
      if (bola && !this.chapeu) { const [by, bz, br] = bola, w = k ? 0 : s < .66 ? 1 : Math.sqrt(Math.max(0, 1 - ((s - .66) / .34) ** 2)), q = br * (1 + cresp(d)), b = naCabeca(d, k ? -.02 : .03); S.push(w < .75 ? -1 + w * .6 : (cresp(d) / .05 - .55) * .9); return [mix(b[0], d[0] * q, w), mix(b[1], by + d[1] * q, w), mix(b[2], bz + d[2] * q, w)] }
      S.push(k ? -.6 : onda * vai * .8 + (risca !== undefined && Math.abs(a - risca) < .05 ? -.8 * vai : 0)); return naCabeca(d, e);
    }, { fu: 1, pa: 1 });
    return this.pinta(g, T, S);
  }
  // cortina: cabelo comprido caindo por trás e pelos lados
  cortina({ b = 124, comp, y0 = .2, abre = 0, junta = .03, onda = 0, freq = 9, n = 17, amp = .013, esp = .075, nu = 70, nv = 24, ponta = 1 }) {
    const T = [], S = [], g = grade(nu, nv * 2 + 1, (u, v, i, j) => {
      const q = (u - .5) * 2, a = Math.PI + q * b * GR, dentro = j > nv, s = Math.min(1, (dentro ? nv * 2 + 1 - j : j) / nv), L = comp(Math.abs(q)) * (1 - .09 * Math.abs(Math.sin(n * q * .75 + .3)));
      const y = y0 - s * L, yy = Math.max(y, -.14), rr = Math.sqrt(1 - (yy / RY) ** 2), lat = 1 - Math.abs(q) ** 8, w = Math.cos(n * q * 1.6 + s * 1.3), gordo = esp * lat * Math.sqrt(Math.max(0, 1 - s ** 3));
      const ab = 1 + abre * s * s - junta * s, ond = onda * Math.sin(s * freq + q * 2.2) * s, off = dentro ? -.012 : mix(-.02, gordo + .012 * lat + amp * w * lat * (1 - s * .4), suave(0, .3, s));
      T.push(ponta * s); S.push(dentro ? -.9 : w * .8);
      return [(RX * rr * ab + off + ond) * Math.sin(a), y, (RZ * rr * ab + off + ond) * Math.cos(a)];
    });
    return [g, T, S];
  }
  // mecha: tubo com sulcos (rabos, cachos, franjas)
  mecha(pts, r, o = {}) {
    const seg = o.seg || 18, rad = o.rad || 12, n = o.n || 5, g = gTubo(pts, r, { seg, rad, sulco: [n, o.amp ?? .1], ...o }), P = g.attributes.uv, T = [], S = [];
    for (let i = 0; i < P.count; i++) { T.push(mix(o.t0 ?? 0, o.t1 ?? 1, 1 - P.getY(i))); S.push(Math.cos(n * P.getX(i) * TAU) * .8) } return [g, T, S];
  }
  solto(x, y, z, k = 60, c = 5, ganho = 1, lim = .7) { const g = new THREE.Group(); g.position.set(x, y, z); this.grupo.add(g); this.soltos.push({ g, x: new Mola(k, c), z: new Mola(k, c), ganho, lim, rx: 0, rz: 0 }); return g }
  prende(g, fn) { const P = new Peca(); fn(P, (r, o) => this.pinta(...r, P, o)); g.add(P.malha()); return g }
  laco(P, o, c = '#ff6f9f') { P.em(o, p => { for (const s of [-1, 1]) p.fofo(cCoracao(.13), .045, { cor: c, x: s * .1, rz: -s * 1.35, bri: .45 }); p.esf(.045, { cor: tom(c, -.14), bri: .45 }) }) }
  pronto() { if (this.P.l.length) { this.fixo = this.P.malha(); this.grupo.add(this.fixo) } return this }
}

/* linhas do cabelo (graus a partir do topo, em volta da cabeça; 0 = testa) */
const L_LADO = tabela([[-180, 128], [-120, 122], [-92, 104], [-62, 88], [-34, 84], [6, 70], [40, 72], [66, 84], [92, 104], [120, 122], [180, 128]]);
const L_FRANJA = tabela([[0, 85], [34, 87], [56, 93], [80, 104], [112, 122], [180, 128]]);
const L_MEIO = tabela([[0, 66], [16, 70], [44, 80], [68, 90], [92, 101], [120, 121], [180, 128]]);
const L_PRESO = tabela([[0, 68], [40, 73], [70, 84], [90, 98], [118, 119], [180, 126]]);
const ELAST = ['#ff6f9f', '#ffd84d', '#58b3f0'];

export const CABELOS = [
  // 0 curtinho de lado
  h => { h.casco({ fim: L_LADO, esp: (a, s) => .085 + .03 * suave(.2, .8, s) * suave(80, 10, Math.abs(a / GR + 25)), mult: .1, n: 13, amp: .014, torce: 1.6, ponta: 1 }); if (!h.chapeu) h.pinta(...h.mecha([[.02, .55, -.12], [.05, .68, -.1], [.14, .72, -.04]], t => .045 * (1 - t) + .004, { t0: .6 })) },
  // 1 comprido com franja
  h => { h.casco({ fim: L_FRANJA, mult: .055, n: 17, ponta: .25 }); const g = h.solto(0, .1, 0, 46, 6, .5, .22); h.prende(g, (P, p) => p(h.cortina({ comp: q => 1.16 - .12 * q, y0: .24, esp: .085 }))) },
  // 2 cachinhos
  h => {
    const B = pontosEsfera(150), cr = d => .06 * caroco(B, d, .21); h.casco({ fim: tabela([[0, 72], [35, 78], [60, 92], [90, 110], [120, 126], [180, 130]]), esp: .1, borda: .07, n: 9, amp: .004, nu: 110, nv: 30, cresp: cr, ponta: .3 });
    const cacho = (P, p, a, y, r, len, R, vira) => { const n = 30; p(h.mecha(Array.from({ length: n }, (_, i) => { const t = i / (n - 1), w = vira * t * TAU * 2.35 + a, q = R * suave(-.12, .22, t) * (1 - .35 * t); return [Math.sin(a) * r + q * Math.cos(w), y - t * len, Math.cos(a) * r * .94 + q * Math.sin(w)] }), t => .088 * Math.min(1, .55 + t * 2.4) * Math.sqrt(Math.max(0, 1 - Math.max(0, t - .72) / .28)) + .004, { seg: 46, rad: 9, n: 3, amp: .05 })) };
    for (const s of [-1, 1]) { const g = h.solto(0, 0, 0, 80, 5, .45, .2); h.prende(g, (P, p) => [74, 99, 124, 149, 172].forEach((d, i) => cacho(P, p, s * d * GR, .02 - .03 * i, .585, .56 + .07 * (i % 2) - .02 * i, .06, s))) } h.topo = .7;
  },
  // 3 maria-chiquinha
  h => {
    h.casco({ fim: L_MEIO, risca: 0, n: 15 });
    for (const s of [-1, 1]) { const g = h.solto(s * .53, .24, -.12, 52, 4.2, 1.5); h.prende(g, (P, p) => { p(h.mecha([[-s * .03, -.01, 0], [s * .14, .05, 0], [s * .27, -.1, .01], [s * .3, -.36, .02], [s * .2, -.66, .04]], t => mix(.085, .165, suave(0, .3, t)) * Math.sqrt(Math.max(0, 1 - Math.max(0, t - .35) / .65)) + .004, { rad: 16, n: 6, amp: .09, seg: 22 })); P.anel(.075, .036, { cor: ELAST[0], x: s * .03, y: .015, rz: s * .3, ry: Math.PI / 2, bri: .35 }) }) }
  },
  // 4 coque
  h => { h.casco({ fim: L_PRESO, n: 19, amp: .01, torce: .2 }); const g = h.chapeu ? h.solto(0, -.02, -.62, 170, 11, .5, .3) : h.solto(0, .56, -.16, 170, 11, .5, .3); h.prende(g, (P, p) => { const T = [], S = []; p([grade(30, 20, (u, v) => { const a = u * TAU, b = v * Math.PI, w = Math.cos(4 * a + b * 5), r = .215 * (1 + .05 * w * Math.sin(b)); T.push(1 - v); S.push(w); return [r * Math.sin(b) * Math.cos(a), .15 + r * .88 * Math.cos(b), r * Math.sin(b) * Math.sin(a)] }, { fu: 1, pa: 1, pb: 1 }), T, S]); P.anel(.14, .035, { cor: ELAST[1], rx: Math.PI / 2, y: .02, bri: .35 }) }); if (h.chapeu) g.rotation.x = -1.7; else h.topo = .98 },
  // 5 rabo de cavalo alto
  h => { h.casco({ fim: L_PRESO, n: 19, amp: .01, torce: .2 }); const g = h.chapeu ? h.solto(0, .02, -.6, 44, 3.6, 1.6, .9) : h.solto(0, .46, -.36, 44, 3.6, 1.6, .9); h.prende(g, (P, p) => { p(h.mecha([[0, 0, 0], [.02, .17, -.14], [.1, .16, -.34], [.2, -.14, -.46], [.24, -.5, -.42], [.16, -.84, -.34]], t => mix(.08, .175, suave(0, .3, t)) * Math.sqrt(Math.max(0, 1 - Math.max(0, t - .4) / .6)) + .004, { rad: 16, n: 6, amp: .09, seg: 26 })); P.anel(.085, .04, { cor: ELAST[0], rx: 1, y: .05, z: -.03, bri: .35 }) }); h.topo = .7 },
  // 6 black power
  h => { const B = pontosEsfera(230), cr = d => .075 * caroco(B, d, .175); h.casco({ bola: [.2, -.07, .775], fim: tabela([[0, 66], [38, 72], [64, 86], [90, 104], [120, 124], [180, 132]]), esp: (a, s) => { const d = Math.abs(a / GR), y = Math.cos(s * mix(1.2, 2.3, suave(40, 130, d))); return mix(.05, .34, suave(-.62, .3, y)) * mix(1, .55, suave(.6, 1, s) * suave(80, 30, d)) }, borda: .05, n: 7, amp: 0, tilt: .12, nu: 128, nv: 48, cresp: cr, ponta: .9 }); if (!h.chapeu) { h.topo = 1; h.lado = .86 } },
  // 7 tranças
  h => {
    h.casco({ fim: L_MEIO, risca: 0, n: 15 });
    for (const s of [-1, 1]) { const g = h.solto(s * .475, -.06, .1, 40, 3.4, 1.4); h.prende(g, (P, p) => { for (let i = 0; i < 6; i++) { const r = .118 - i * .008, y = -.05 - i * .125; for (const l of [-1, 1]) { const m = h.mecha([[l * .055, y + .1, 0], [l * .06, y + .02, .035], [-l * .018, y - .09, .02]], t => r * .72 * Math.sin((t * .86 + .1) * Math.PI) ** .6, { seg: 8, rad: 8, n: 3, amp: .07, t0: i / 6, t1: (i + 1) / 6 }); p(m, { x: s * (.1 + .012 * i) }) } } const y = -.82; P.anel(.05, .03, { cor: ELAST[2], rx: Math.PI / 2, x: s * .17, y, bri: .35 }); p(h.mecha([[s * .17, y, .02], [s * .18, y - .07, .02], [s * .17, y - .16, .03]], t => .066 * Math.sin(Math.min(1, t * .8 + .3) * Math.PI) ** .7 + .003, { t0: 1, seg: 8, n: 4 })) }) }
  },
  // 8 chanel
  h => { h.casco({ fim: L_FRANJA, mult: .05, n: 17, ponta: .25 }); const g = h.solto(0, .1, 0, 90, 8, .4, .16); h.prende(g, (P, p) => p(h.cortina({ b: 126, comp: q => .64 + .16 * q * q, y0: .24, junta: .05, esp: .115 }))) },
  // 9 dois coquinhos
  h => {
    h.casco({ fim: L_FRANJA, risca: 0, mult: .05, n: 17 });
    for (const s of [-1, 1]) { const g = h.chapeu ? h.solto(s * .6, -.12, -.12, 190, 11, .5, .3) : h.solto(s * .36, .5, -.06, 190, 11, .5, .3); g.rotation.order = 'ZYX'; h.prende(g, (P, p) => { const T = [], S = []; p([grade(28, 18, (u, v) => { const a = u * TAU, b = v * Math.PI, w = Math.cos(4 * a + s * b * 5), r = .18 * (1 + .05 * w * Math.sin(b)); T.push(1 - v); S.push(w); return [r * Math.sin(b) * Math.cos(a) + s * .05, .12 + r * .9 * Math.cos(b), r * Math.sin(b) * Math.sin(a)] }, { fu: 1, pa: 1, pb: 1 }), T, S]); P.anel(.105, .03, { cor: ELAST[s > 0 ? 0 : 1], rx: Math.PI / 2, rz: 0, x: s * .03, y: .015, bri: .35 }) }) } h.topo = .8;
  },
  // 10 ondulado de princesa
  h => {
    h.casco({ fim: tabela([[-180, 128], [-120, 122], [-90, 108], [-60, 94], [-30, 86], [14, 66], [24, 66], [52, 84], [74, 95], [92, 106], [120, 122], [180, 128]]), risca: 19 * GR, n: 14, amp: .015, torce: 1.8, esp: .085, ponta: .2 });
    const g = h.solto(0, .1, 0, 40, 5, .55, .24); h.prende(g, (P, p) => p(h.cortina({ b: 130, comp: q => 1.38 - .3 * q, y0: .24, onda: .075, freq: 11, abre: .12, junta: 0, n: 13, amp: .02, esp: .09, nv: 34 })));
    for (const s of [-1, 1]) { const m = h.solto(s * .5, -.02, .26, 46, 4.5, .8, .4); h.prende(m, (P, p) => p(h.mecha([[0, .1, 0], [s * .07, -.1, .05], [s * .01, -.32, .08], [s * .08, -.54, .06], [s * .02, -.74, .08]], t => .1 * Math.sin((t * .9 + .1) * Math.PI) ** .55 + .003, { seg: 22, n: 4, achata: .75 }))) }
  },
  // 11 espetado
  h => { h.casco({ fim: L_LADO, mult: .12, n: 11, amp: .01, esp: .06 }); const E = [[0, 62, .3], [-32, 58, .3], [32, 58, .28], [-66, 60, .24], [66, 60, .24], [0, 30, .34], [-60, 28, .3], [60, 28, .3], [0, 4, .32], [-120, 30, .3], [120, 30, .3], [180, 34, .3], [-100, 62, .24], [100, 62, .24], [-145, 66, .26], [145, 66, .26], [180, 72, .26]]; for (let [a, b, l] of E) { if (h.chapeu && (b < 60 || Math.abs(a) < 60)) continue; if (h.chapeu) l *= .75; const A = a * GR, B = (h.chapeu ? b + 17 : b) * GR, d = [Math.sin(B) * Math.sin(A), Math.cos(B), Math.sin(B) * Math.cos(A)], p0 = naCabeca(d, .0), p1 = naCabeca(d, l * .55), p2 = naCabeca(d, l); h.pinta(...h.mecha([p0, p1, [p2[0] + .05, p2[1] + .06 * (1 - d[1]) + .02, p2[2] + .04]], t => .15 * (1 - t) ** .8 + .004, { seg: 8, rad: 9, n: 3, amp: .08 })) } h.topo = .8 },
  // 12 raspadinho
  h => { h.casco({ fim: tabela([[0, 70], [30, 72], [52, 80], [66, 92], [90, 104], [120, 122], [180, 128]]), esp: .022, borda: .012, n: 40, amp: .002, nv: 14 }); h.topo = .58; h.lado = .64 },
  // 13 careca
  h => { h.topo = .555; h.lado = .62 }
];
export const TAMPA_ORELHA = [0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0];
export function fazCabelo(i, c1, c2, chapeu) { const h = new Penteado(c1, c2, chapeu); (CABELOS[i] || CABELOS[0])(h); return h.pronto() }
