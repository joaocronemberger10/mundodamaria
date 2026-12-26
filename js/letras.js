// Letreiro "Mundo da Maria" em 3D, no estilo do ícone. As letras são traços gordinhos: não depende de fonte instalada.
import { THREE, tom, Peca, Mola, curva, anima, espera, cCoracao } from './base.js';

const arco = (cx, cy, rx, ry, a0, a1, n = 16) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] });
// r: reto (cantos), c: curva, o: bola aberta [cx, cy, rx, ry]; b: riscos de brilho
const LETRA = {
  M: { w: 1.26, r: [[[0, 0], [.1, 1.1], [.63, .36], [1.16, 1.1], [1.26, 0]]], b: [[[.0, .62], [.035, .98]], [[1.02, .8], [1.1, .95]]] },
  a: { w: .78, o: [[.36, .38, .35, .37]], r: [[[.74, .74], [.77, 0]]], b: [arco(.34, .4, .36, .37, 118, 172, 7)] },
  r: { w: .46, r: [[[0, 0], [0, .76]]], c: [[[.01, .4], [.1, .64], [.27, .75], [.46, .74]]], b: [[[-.045, .42], [-.045, .7]]] },
  i: { w: .02, r: [[[0, 0], [0, .72]]], pingo: 1, b: [[[-.045, .36], [-.045, .64]]] },
  u: { w: .7, c: [[[0, .74], [0, .34], [.1, .08], [.32, 0], [.55, .08], [.68, .32]]], r: [[[.7, .74], [.7, 0]]], b: [[[-.045, .4], [-.045, .68]]] },
  n: { w: .68, r: [[[0, 0], [0, .74]]], c: [[[0, .44], [.12, .67], [.36, .75], [.6, .64], [.68, .38], [.68, 0]]], b: [[[-.045, .4], [-.045, .68]]] },
  d: { w: .74, o: [[.35, .37, .34, .36]], r: [[[.72, 1.12], [.74, 0]]], b: [arco(.33, .39, .35, .36, 118, 172, 7)] },
  o: { w: .76, o: [[.38, .37, .38, .37]], b: [arco(.36, .39, .38, .37, 118, 172, 7)] },
  ' ': { w: .1 }
};
// desenha uma letra com o traço de raio r
function traca(P, L, r, o, fino) {
  const q = { rad: fino ? 10 : 16 }, bola = (x, y) => P.esf(r, { ...o, x, y, q: fino ? 14 : 20 });
  for (const l of L.r || []) l.forEach((p, i) => { bola(...p); if (i) { const a = l[i - 1], dx = p[0] - a[0], dy = p[1] - a[1], c = Math.hypot(dx, dy); P.em({ x: (p[0] + a[0]) / 2, y: (p[1] + a[1]) / 2, rz: -Math.atan2(dx, dy) }, k => k.add(new THREE.CylinderGeometry(r, r, c, q.rad, 1, true), { ...o, pe: 0 })) } });
  for (const l of L.c || []) { P.tubo(l.map(p => [p[0], p[1], 0]), () => r, { ...o, seg: 22, rad: q.rad }); bola(...l[0]); bola(...l[l.length - 1]) }
  for (const [cx, cy, rx, ry] of L.o || []) P.anel(1, r / ((rx + ry) / 2), { ...o, x: cx, y: cy, sx: rx, sy: ry, sz: (rx + ry) / 2, q: fino ? 30 : 40, q1: q.rad });
  if (L.pingo) P.fofo(cCoracao(.2 + r * .72), r * 1.7, { ...o, y: 1.12 - r * .15, nu: 40 });
}
function palavra(t, esp, E) { // devolve um grupo por letra
  let x = 0; const G = [...t].map(c => { const L = LETRA[c], g = new THREE.Group(); if (L.w > .1 || c === 'i') { const P = new Peca(); for (const [r, { y = 0, z = 0, sz = 1, ...o }, f] of E.camadas) P.em({ y, z, sz }, k => traca(k, L, r, o, f)); for (const b of L.b || []) P.tubo(b.map(p => [p[0] + .0, p[1] + .04, E.r * .82]), () => .03, { cor: '#ffffff', luz: .7, bri: .2, seg: 8, rad: 7 }); const m = P.malha(); m.receiveShadow = false; g.add(m); m.position.x = -L.w / 2 } g.position.x = x + L.w / 2; x += L.w + esp; return g });
  const w = x - esp; G.forEach(g => g.position.x -= w / 2); G.w = w; return G;
}
export function letreiro3D() {
  const g = new THREE.Group(), maria = palavra('Maria', .47, { r: .165, camadas: [[.345, { cor: '#8f0d47', z: -.27, y: -.085, sz: .75, bri: .5 }, 1], [.255, { cor: '#fff6e2', cor2: '#ffe9cc', z: -.1, sz: .55, bri: .45, pe: 0 }, 1], [.165, { cor: '#ff3c96', cor2: '#f0157c', bri: .16, pe: 0 }]] }), mundo = palavra('Mundo da', .4, { r: .15, camadas: [[.33, { cor: '#8f0d47', z: -.27, y: -.09, sz: .75, bri: .5 }, 1], [.27, { cor: '#d81b6e', z: -.12, sz: .5, bri: .4 }, 1], [.15, { cor: '#ffffff', cor2: '#ffe6f2', bri: .2, pe: 0 }]] });
  const A = new THREE.Group(), B = new THREE.Group(); A.add(...maria); B.add(...mundo); B.scale.setScalar(.5); B.position.set(-.72, 1.62, -.02); B.rotation.z = .03; g.add(A, B);
  const est = new Peca(); est.estrela(.56, .1, { cor: '#ffb21e', z: -.12 }); est.estrela(.47, .2, { cor: '#ffd93a', cor2: '#ffc21e', bri: .25 }); for (const s of [-1, 1]) { est.tubo([[s * .15 - .055, .04, .185], [s * .15, .085, .19], [s * .15 + .055, .04, .185]], () => .018, { cor: '#6b3410', seg: 8, rad: 7 }); est.esf(.05, { cor: '#ff8f6a', x: s * .235, y: -.06, z: .15, sz: .4, bri: .8 }) } est.fofo(t => { const a = t * Math.PI * 2; return [.085 * Math.sin(a), Math.min(.0, .1 * Math.cos(a))] }, .03, { cor: '#7a1f2c', y: -.0, z: .19, nu: 24 }); const e = est.malha(); e.position.set(1.72, 1.5, .1); e.rotation.z = -.22; g.add(e);
  const partes = [...maria, ...mundo], M = [...partes, e].map(() => new Mola(150, 9, 0)); [...partes, e].forEach(p => p.scale.setScalar(.001));
  g.userData = {
    entra() { [...partes, e].forEach((p, i) => { p.scale.setScalar(.001); const j = i < 5 ? i * .09 : i < partes.length ? .35 + (i - 5) * .04 : .85; espera(j, () => anima(.62, k => p.scale.setScalar(Math.max(.001, k)), curva.elastica)) }) },
    pula() { M.forEach((m, i) => espera((i % 5) * .05, () => { m.v += 3.2 })) },
    passo(t, dt) { [...partes, e].forEach((p, i) => { const m = M[i]; m.alvo = 0; m.passo(Math.min(dt, .03)); p.position.y = (i < partes.length ? 0 : 1.5) + Math.sin(t * 1.9 - i * .55) * .035 + m.x * .22; p.rotation.z = (i < partes.length ? 0 : -.22) + Math.sin(t * 1.5 - i * .7) * .022 + (i === partes.length ? Math.sin(t * 2.4) * .08 : 0); p.rotation.y = Math.sin(t * 1.1 - i * .3) * .1 }) }
  }; return g;
}
