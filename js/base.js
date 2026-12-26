// Ferramentas de modelagem: tudo no jogo é construído em código com estas peças.
import * as THREE from './lib/three.module.min.js';
export { THREE };

// iPhones com iOS mais antigo ainda não desenham retângulo arredondado sozinhos
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(r || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath() };

/* ---------- contas ---------- */
export const TAU = Math.PI * 2, GR = Math.PI / 180;
export const lim = (x, a, b) => x < a ? a : x > b ? b : x;
export const mix = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) };
export const sorte = a => a[Math.floor(Math.random() * a.length)];
export const dado = n => Math.floor(Math.random() * n);
export const entre = (a, b) => a + Math.random() * (b - a);
export const amortece = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt)); // aproxima a de b, igual em qualquer fps
export function hermite(P) { // P = [[x, y], ...] em ordem crescente de x
  const n = P.length, d = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0] || 1) });
  return x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 1; while (x > P[i][0]) i++; const [x0, y0] = P[i - 1], [x1, y1] = P[i], h = x1 - x0, t = (x - x0) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * d[i - 1] + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * h * d[i] };
}
export function semente(n) { // aleatório que se repete (para cenários sempre iguais)
  return () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296 };
}
export function tom(h, k) { // k<0 escurece, k>0 clareia
  const n = parseInt(h.slice(1), 16), m = k < 0 ? 0 : 255, a = Math.abs(k);
  return '#' + [16, 8, 0].map(s => { const v = n >> s & 255; return Math.round(v + (m - v) * a).toString(16).padStart(2, '0') }).join('');
}
export function mistura(a, b, t) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  return '#' + [16, 8, 0].map(s => Math.round(mix(x >> s & 255, y >> s & 255, t)).toString(16).padStart(2, '0')).join('');
}
const cores = new Map();
export function cor(h) { let c = cores.get(h); if (!c) cores.set(h, c = new THREE.Color(h)); return c }

/* ---------- molas: dão peso e balanço a tudo ---------- */
export class Mola {
  constructor(k = 120, c = 12, x = 0) { this.k = k; this.c = c; this.x = x; this.v = 0; this.alvo = x }
  passo(dt) { this.v += (-(this.x - this.alvo) * this.k - this.v * this.c) * dt; this.x += this.v * dt; return this.x }
  poe(x) { this.x = this.alvo = x; this.v = 0 }
}

/* ---------- animações com começo e fim ---------- */
export const curva = {
  linear: t => t, sai: t => 1 - (1 - t) ** 3, entra: t => t * t * t,
  vai: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
  passa: t => { const c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2 },
  elastica: t => t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1,
  quica: t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375 }
};
let filmes = [];
export function anima(dur, fn, ease = curva.sai, fim) {
  const f = { t: 0, dur, fn, ease, fim, vivo: true, para() { this.vivo = false } };
  fn(ease(0)); filmes.push(f); return f;
}
export const espera = (s, fn) => anima(s, () => { }, curva.linear, fn);
export function passoFilmes(dt) {
  const ativos = filmes; filmes = [];
  for (const f of ativos) {
    if (!f.vivo) continue;
    f.t += dt; const p = Math.min(1, f.t / f.dur); f.fn(f.ease(p), p);
    if (p < 1) { if (f.vivo) filmes.push(f) } else f.fim && f.fim();
  }
}
export const paraFilmes = () => { filmes.forEach(f => f.vivo = false); filmes = [] };

/* ---------- materiais ---------- */
// Um só material serve para quase tudo: cor, brilho, metal e luz própria vão em cada vértice.
export const U = { rim: { value: new THREE.Color(1, .94, .92) }, rimF: { value: .42 }, t: { value: 0 } };
export function comRim(m, uni = false, extra) {
  m.onBeforeCompile = s => {
    s.uniforms.uRim = U.rim; s.uniforms.uRimF = U.rimF; s.uniforms.uT = U.t;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uRim;uniform float uRimF;uniform float uT;' + (uni ? 'varying vec3 vM;' : ''))
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float fr = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.6);
          totalEmissiveRadiance += (diffuseColor.rgb * .85 + .15) * uRim * fr * uRimF; }` + (uni ? '\ntotalEmissiveRadiance += diffuseColor.rgb * vM.z;' : ''));
    if (uni) {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aM;varying vec3 vM;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = aM;');
      s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vM.x;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vM.y;');
    }
    if (extra) extra(s);
  };
  m.customProgramCacheKey = () => (uni ? 'uni' : 'rim') + (extra ? extra.nome || extra.toString().length : '');
  return m;
}
const nMat = (o, uni) => comRim(new THREE.MeshStandardMaterial(o), uni);
export const MAT = {
  uni: nMat({ vertexColors: true }, true),
  uni2: nMat({ vertexColors: true, side: THREE.DoubleSide }, true),
  vidro: new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: .28, roughness: .04, depthWrite: false }),
  bolha: new THREE.MeshStandardMaterial({ color: '#ff8fc0', transparent: true, opacity: .72, roughness: .08 })
};
export const matTex = (map, o = {}) => nMat({ map, roughness: .8, ...o });
export const brilhante = (corLuz, op = .5, map = null) => new THREE.MeshBasicMaterial({ color: corLuz, map, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });

/* ---------- texturas desenhadas na hora ---------- */
export function tela(w, h, fn, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); fn(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (o.rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.rep[0], o.rep[1]) }
  t.pincel = x; return t;
}
let texMancha;
export function mancha() { // sombra macia de contato
  return texMancha || (texMancha = tela(64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(70,30,80,.62)'); g.addColorStop(.5, 'rgba(70,30,80,.3)'); g.addColorStop(1, 'rgba(70,30,80,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  }));
}
let matMancha, geoMancha;
export function sombra(rx = .5, rz = .35, op = 1) {
  matMancha = matMancha || new THREE.MeshBasicMaterial({ map: mancha(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false });
  geoMancha = geoMancha || new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geoMancha, op === 1 ? matMancha : Object.assign(matMancha.clone(), { opacity: op }));
  m.scale.set(rx, 1, rz); m.position.y = .012; m.renderOrder = 1; return m;
}

/* ---------- geometrias ---------- */
// Superfície a partir de uma função (u,v) -> [x,y,z]. fu: fecha em volta; pa/pb: polos nas pontas.
export function grade(nu, nv, f, o = {}) {
  const N = (nu + 1) * (nv + 1), pos = new Float32Array(N * 3), uv = new Float32Array(N * 2), idx = [];
  let k = 0;
  for (let j = 0; j <= nv; j++)for (let i = 0; i <= nu; i++, k++) {
    const p = f(i / nu, j / nv, i, j); pos[k * 3] = p[0]; pos[k * 3 + 1] = p[1]; pos[k * 3 + 2] = p[2]; uv[k * 2] = i / nu; uv[k * 2 + 1] = 1 - j / nv;
  }
  const L = nu + 1;
  for (let j = 0; j < nv; j++)for (let i = 0; i < nu; i++) { const a = j * L + i, b = a + 1, c = a + L, d = c + 1; idx.push(a, c, b, b, c, d) }
  // orientação automática: normais para fora
  let cx = 0, cy = 0, cz = 0; for (let i = 0; i < N; i++) { cx += pos[i * 3]; cy += pos[i * 3 + 1]; cz += pos[i * 3 + 2] } cx /= N; cy /= N; cz /= N;
  let vol = 0;
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ax = pos[a] - cx, ay = pos[a + 1] - cy, az = pos[a + 2] - cz, bx = pos[b] - cx, by = pos[b + 1] - cy, bz = pos[b + 2] - cz, dx = pos[c] - cx, dy = pos[c + 1] - cy, dz = pos[c + 2] - cz;
    vol += ax * (by * dz - bz * dy) + ay * (bz * dx - bx * dz) + az * (bx * dy - by * dx);
  }
  let virar = (vol < 0) !== !!o.inv;
  if (o.para) { // superfície aberta (pano, bandeira): diz para que lado fica a frente
    let s = 0; for (let i = 0; i < idx.length; i += 3) { const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]; s += (uy * vz - uz * vy) * o.para[0] + (uz * vx - ux * vz) * o.para[1] + (ux * vy - uy * vx) * o.para[2] } virar = s < 0;
  }
  if (virar) for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal.array;
  const junta = l => { let x = 0, y = 0, z = 0; for (const i of l) { x += n[i * 3]; y += n[i * 3 + 1]; z += n[i * 3 + 2] } const m = Math.hypot(x, y, z) || 1; for (const i of l) { n[i * 3] = x / m; n[i * 3 + 1] = y / m; n[i * 3 + 2] = z / m } };
  if (o.normal) for (let i = 0; i < N; i++) { const q = o.normal(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), m = Math.hypot(...q) || 1; n[i * 3] = q[0] / m; n[i * 3 + 1] = q[1] / m; n[i * 3 + 2] = q[2] / m }
  else if (o.fu) for (let j = 0; j <= nv; j++)junta([j * L, j * L + nu]);
  if (o.fv && !o.normal) for (let i = 0; i <= nu; i++)junta([i, nv * L + i]);
  if (o.pa && !o.normal) junta(Array.from({ length: L }, (_, i) => i));
  if (o.pb && !o.normal) junta(Array.from({ length: L }, (_, i) => nv * L + i));
  return g;
}
// Caixa de cantos arredondados
export function gCaixa(w, h, d, r = .05, q = 2) {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const g = new THREE.BoxGeometry(1, 1, 1, 2 * q + 1, 2 * q + 1, 2 * q + 1), p = g.attributes.position, n = g.attributes.normal, M = [w / 2, h / 2, d / 2];
  const eixo = (t, m) => { const i = Math.round((t + .5) * (2 * q + 1)); return i <= q ? -m + r - r * Math.tan((q - i) / q * Math.PI / 4) : m - r + r * Math.tan((i - q - 1) / q * Math.PI / 4) };
  for (let i = 0; i < p.count; i++) {
    const v = [eixo(p.getX(i), M[0]), eixo(p.getY(i), M[1]), eixo(p.getZ(i), M[2])], c = v.map((x, k) => lim(x, -M[k] + r, M[k] - r)), e = v.map((x, k) => x - c[k]), l = Math.hypot(...e) || 1;
    p.setXYZ(i, c[0] + e[0] / l * r, c[1] + e[1] / l * r, c[2] + e[2] / l * r); n.setXYZ(i, e[0] / l, e[1] / l, e[2] / l);
  }
  return g;
}
// Torno: gira um perfil [raio,altura]. cantos recebem chanfro automático
export function gTorno(pts, seg = 28, chanfro = .02) {
  const P = [];
  pts.forEach((p, i) => {
    const a = pts[i - 1], b = pts[i + 1];
    if (!a || !b || p[2] === 0) return P.push([p[0], p[1]]);
    const c = p[2] ?? chanfro, da = Math.hypot(p[0] - a[0], p[1] - a[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]), ca = Math.min(c, da * .45), cb = Math.min(c, db * .45);
    if (ca < 1e-4 || cb < 1e-4) return P.push([p[0], p[1]]);
    const A = [mix(p[0], a[0], ca / da), mix(p[1], a[1], ca / da)], B = [mix(p[0], b[0], cb / db), mix(p[1], b[1], cb / db)];
    for (let k = 0; k <= 3; k++) { const t = k / 3; P.push([(1 - t) ** 2 * A[0] + 2 * t * (1 - t) * p[0] + t * t * B[0], (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * p[1] + t * t * B[1]]) }
  });
  // anel extra perto dos polos deixa as tampas planas de verdade
  if (P[0][0] === 0 && P[1][1] === P[0][1]) P.splice(1, 0, [P[1][0] * .5, P[0][1]]);
  return grade(seg, P.length - 1, (u, v, i, j) => { const a = u * TAU; return [P[j][0] * Math.sin(a), P[j][1], P[j][0] * Math.cos(a)] }, { fu: 1, pa: P[0][0] === 0, pb: P[P.length - 1][0] === 0 });
}
// Tubo com raio variável e pontas redondas. sulco: riscos ao longo (mechas); achata: seção oval
export function gTubo(pts, r, o = {}) {
  const C = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), !!o.fecha, 'catmullrom', .5), seg = o.seg || 20, rad = o.rad || 10;
  const R = typeof r === 'function' ? r : () => r, F = C.computeFrenetFrames(seg, !!o.fecha), A = [], pt = 3;
  const base = (t, i) => { const p = C.getPointAt(t), T = C.getTangentAt(t); let N, B; if (o.cima) { N = o.cima(p, t).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); B = T.clone().cross(N) } else { N = F.normals[i]; B = F.binormals[i] } return { p, T, N, B } };
  if (o.fecha) for (let i = 0; i <= seg; i++)A.push([base(i / seg, i), R(i / seg), 0]);
  else {
    const r0 = R(0), r1 = R(1);
    if (r0 > .004) for (let k = 0; k < pt; k++) { const a = k / pt * Math.PI / 2; A.push([base(0, 0), r0 * Math.sin(a), -r0 * Math.cos(a) * (o.ponta ?? 1)]) }
    for (let i = 0; i <= seg; i++)A.push([base(i / seg, i), R(i / seg), 0]);
    if (r1 > .004) for (let k = pt - 1; k >= 0; k--) { const a = k / pt * Math.PI / 2; A.push([base(1, seg), r1 * Math.sin(a), r1 * Math.cos(a) * (o.ponta ?? 1)]) }
  }
  const S = o.sulco, ac = o.achata || 1;
  return grade(rad, A.length - 1, (u, v, i, j) => {
    const [b, rr, z] = A[j], a = u * TAU, q = rr * (S ? 1 + S[1] * Math.cos(S[0] * a) : 1), c = Math.cos(a) * q * ac, s = Math.sin(a) * q;
    return [b.p.x + b.N.x * c + b.B.x * s + b.T.x * z, b.p.y + b.N.y * c + b.B.y * s + b.T.y * z, b.p.z + b.N.z * c + b.B.z * s + b.T.z * z];
  }, { fu: 1, pa: !o.fecha, pb: !o.fecha });
}
// Forma fofinha: infla um contorno (coração, estrela, folha...). quina menor = mais chapado
export function gFofo(contorno, h, nu = 40, quina = .55, nv = 12) {
  const P = Array.from({ length: nu + 1 }, (_, i) => contorno(i / nu));
  return grade(nu, nv, (u, v, i) => { const a = v * Math.PI, q = Math.sin(a) ** quina; return [P[i][0] * q, P[i][1] * q, h * Math.cos(a)] }, { fu: 1, pa: 1, pb: 1 });
}
export const cCoracao = (s = 1) => t => { const a = t * TAU; return [s * .0625 * 16 * Math.sin(a) ** 3, s * (.0625 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + .12)] };
export const cEstrela = (r = 1, dentro = .56, n = 5) => t => { const a = t * TAU, f = (Math.cos(a * n) + 1) / 2, q = r * mix(dentro, 1, f ** 1.5); return [q * Math.sin(a), q * Math.cos(a)] };
export const cOval = (a, b) => t => [a * Math.sin(t * TAU), b * Math.cos(t * TAU)];
export const cFolha = (w, h) => t => { const a = t * TAU, s = Math.sin(a), c = Math.cos(a); return [w * s * (1 - .35 * Math.abs(c) ** 3) * Math.abs(s) ** .3, h * c] };
// Esfera com caroços arredondados (cabelo crespo, copa de árvore, nuvem, ovelha...)
export function pontosEsfera(n) { return Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [r * Math.cos(a), y, r * Math.sin(a)] }) }
export function caroco(P, d, raio) { let m = 0; for (const p of P) { const q = 1 - ((p[0] - d[0]) ** 2 + (p[1] - d[1]) ** 2 + (p[2] - d[2]) ** 2) / (raio * raio); if (q > m) m = q } return Math.sqrt(m) }
export function gNuvem(r, n = 40, amp = .16, q = 28, raio) {
  const P = pontosEsfera(n), rr = raio || 2.6 / Math.sqrt(n) * 1.15;
  return grade(q, Math.round(q * .7), (u, v) => { const a = u * TAU, b = v * Math.PI, d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)], k = r * (1 - amp + amp * caroco(P, d, rr)); return d.map(x => x * k) }, { fu: 1, pa: 1, pb: 1 });
}

/* ---------- Peca: junta várias formas coloridas numa malha só ---------- */
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
function matriz(o, m) {
  return m.compose(_p.set(o.x || 0, o.y || 0, o.z || 0), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0, o.ordem || 'XYZ')), _s.set((o.sx ?? 1) * (o.s ?? 1), (o.sy ?? 1) * (o.s ?? 1), (o.sz ?? 1) * (o.s ?? 1)));
}
export class Peca {
  constructor(comUV) { this.l = []; this.pilha = []; this.comUV = !!comUV }
  em(o, fn) { const m = matriz(o, new THREE.Matrix4()); if (this.pilha.length) m.premultiply(this.pilha[this.pilha.length - 1]); this.pilha.push(m); fn(this); this.pilha.pop(); return this }
  // o: posição x,y,z, giro rx,ry,rz, escala s,sx,sy,sz, cor, cor2 (embaixo), bri (0 brilhante..1 fosco), met, luz
  add(geo, o = {}) {
    const n = geo.attributes.position.count, P = geo.attributes.position.array, col = new Float32Array(n * 3), mt = new Float32Array(n * 3);
    let a = 1e9, b = -1e9; for (let i = 0; i < n; i++) { const y = P[i * 3 + 1]; if (y < a) a = y; if (y > b) b = y }
    const alt = b - a || 1, c1 = cor(typeof o.cor === 'string' ? o.cor : '#ffffff'), c2 = o.cor2 ? cor(o.cor2) : null, pe = o.pe ?? .1, f = typeof o.cor === 'function' ? o.cor : null;
    for (let i = 0; i < n; i++) {
      const y = (P[i * 3 + 1] - a) / alt;
      if (f) { const q = f(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], i); _c.copy(q.isColor ? q : cor(q)) } else if (c2) _c.lerpColors(c2, c1, y); else _c.copy(c1);
      const k = 1 - pe * (1 - y) + pe * .3 * y;
      col[i * 3] = _c.r * k; col[i * 3 + 1] = _c.g * k; col[i * 3 + 2] = _c.b * k; mt[i * 3] = o.bri ?? .62; mt[i * 3 + 1] = o.met ?? 0; mt[i * 3 + 2] = o.luz ?? 0;
    }
    matriz(o, _m); if (this.pilha.length) _m.premultiply(this.pilha[this.pilha.length - 1]);
    const vira = _m.determinant() < 0; geo.applyMatrix4(_m);
    let uv = null;
    if (o.uv) this.comUV = true;
    if (this.comUV) { uv = new Float32Array(n * 2); const q = geo.attributes.uv, [X, Y, W, H] = o.uv || []; for (let i = 0; i < n; i++) { uv[i * 2] = o.uv ? (X + 1.5 + q.getX(i) * (W - 3)) / 512 : .992; uv[i * 2 + 1] = o.uv ? 1 - (Y + 1.5 + (1 - q.getY(i)) * (H - 3)) / 512 : .008 } }
    let I = geo.index ? Array.from(geo.index.array) : Array.from({ length: n }, (_, i) => i);
    if (vira) for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t }
    this.l.push({ n, p: geo.attributes.position.array, nn: geo.attributes.normal.array, col, mt, I, uv }); return this;
  }
  caixa(w, h, d, r, o = {}) { return this.add(gCaixa(w, h, d, r, o.q || 2), o) }
  esf(r, o = {}) { const q = o.q || (r > .4 ? 30 : r > .12 ? 20 : 12); return this.add(new THREE.SphereGeometry(r, q, Math.round(q * .7)), o) }
  meia(r, o = {}) { const q = o.q || 24; return this.add(gTorno([[0, 0], [r, 0, .02], ...Array.from({ length: 9 }, (_, i) => [r * Math.cos((i + 1) / 9 * Math.PI / 2), r * Math.sin((i + 1) / 9 * Math.PI / 2), 0])], q), o) }
  cap(r, l, o = {}) { return this.add(new THREE.CapsuleGeometry(r, l, 5, o.q || 14), o) }
  cil(r1, r2, h, o = {}) { return this.add(gTorno([[0, h / 2], [r1, h / 2], [r2, -h / 2], [0, -h / 2]], o.q || 26, o.ch ?? .025), o) }
  torno(p, o = {}) { return this.add(gTorno(p, o.q || 28, o.ch ?? .02), o) }
  tubo(p, r, o = {}) { return this.add(gTubo(p, r, o), o) }
  anel(R, r, o = {}) { return this.add(new THREE.TorusGeometry(R, r, o.q1 || 12, o.q || 32, o.arco || TAU), o) }
  fofo(c, h, o = {}) { return this.add(gFofo(c, h, o.nu || 40, o.quina ?? .55), o) }
  coracao(s, h, o = {}) { return this.fofo(cCoracao(s), h ?? s * .4, { nu: 48, ...o }) }
  estrela(r, h, o = {}) { return this.fofo(cEstrela(r, o.dentro || .56, o.n || 5), h ?? r * .4, { nu: 50, ...o }) }
  grade(nu, nv, f, o = {}) { return this.add(grade(nu, nv, f, o), o) }
  nuvem(r, o = {}) { return this.add(gNuvem(r, o.n || 40, o.amp ?? .16, o.q || 28, o.raio), o) }
  junta(p, o = {}) { // inclui outra Peca inteira
    matriz(o, _m); const m = _m.clone(); if (this.pilha.length) m.premultiply(this.pilha[this.pilha.length - 1]); const nm = new THREE.Matrix3().getNormalMatrix(m), v = new THREE.Vector3(), vira = m.determinant() < 0;
    for (const k of p.l) {
      const P = new Float32Array(k.p.length), N = new Float32Array(k.p.length);
      for (let i = 0; i < k.n; i++) { v.fromArray(k.p, i * 3).applyMatrix4(m).toArray(P, i * 3); v.fromArray(k.nn, i * 3).applyMatrix3(nm).normalize().toArray(N, i * 3) }
      const I = k.I.slice(); if (vira) for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t }
      this.l.push({ ...k, p: P, nn: N, I });
    }
    return this;
  }
  geo() {
    let n = 0, ni = 0; for (const k of this.l) { n += k.n; ni += k.I.length }
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), M = new Float32Array(n * 3), I = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    const T = this.comUV ? new Float32Array(n * 2).fill(.992) : null;
    let a = 0, b = 0; for (const k of this.l) { if (T) k.uv ? T.set(k.uv, a * 2) : T.forEach((_, i) => { if (i >= a * 2 && i < (a + k.n) * 2 && i % 2) T[i] = .008 }); P.set(k.p, a * 3); N.set(k.nn, a * 3); C.set(k.col, a * 3); M.set(k.mt, a * 3); for (let i = 0; i < k.I.length; i++)I[b + i] = k.I[i] + a; a += k.n; b += k.I.length }
    const g = new THREE.BufferGeometry();
    if (T) g.setAttribute('uv', new THREE.BufferAttribute(T, 2));
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aM', new THREE.BufferAttribute(M, 3)); g.setIndex(new THREE.BufferAttribute(I, 1));
    this.l = []; return g;
  }
  malha(mat = MAT.uni, projeta = true, recebe = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = projeta; m.receiveShadow = recebe; return m }
}
export const nova = fn => { const p = new Peca(); fn(p); return p };
export const malha = (fn, mat, a, b) => nova(fn).malha(mat, a, b);
export function grupo(...f) { const g = new THREE.Group(); f.forEach(x => x && g.add(x)); return g }
export function pos(o, x, y, z) { o.position.set(x, y, z); return o }
export function descarta(raiz) { // libera memória da placa de vídeo
  raiz.traverse(o => { if (o.isMesh || o.isPoints || o.isInstancedMesh) { if (!o.geometry.fixa) o.geometry.dispose(); for (const m of [].concat(o.material)) if (m.proprio) { m.map && m.map.dispose(); m.dispose() } } });
}

/* ---------- luz de estúdio para os reflexos ---------- */
export function estudio(renderer) {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 16), c = new Float32Array(g.attributes.position.count * 3), a = cor('#cfe6ff'), b = cor('#fff3e6'), d = cor('#e9b9b0'), k = new THREE.Color();
  for (let i = 0; i < c.length / 3; i++) { const y = g.attributes.position.getY(i) / 10; y > 0 ? k.lerpColors(b, a, y) : k.lerpColors(b, d, -y); k.toArray(c, i * 3) }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  for (const [x, y, z, w, h, f] of [[-5, 6, 4, 4, 3, 7], [6, 4, 3, 2, 4, 4], [0, 7, -4, 5, 2, 3]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(f, f, f * .97), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m) }
  const p = new THREE.PMREMGenerator(renderer), r = p.fromScene(s, .03).texture; p.dispose(); return r;
}
