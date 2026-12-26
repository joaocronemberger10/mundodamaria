// O lugar aberto: quem está nele, as coisas, o dedo que arrasta, a física e a câmera.
import { THREE, TAU, lim, mix, sorte, dado, entre, amortece, curva, anima, espera, Mola, descarta, malha, sombra, pos } from './base.js';
import { Boneco, QTD, sorteia } from './boneco.js';
import { CABCOR } from './roupas.js';
import { OBJ, fazObjeto } from './objetos.js';
import { FUNDO, FRENTE } from './lugares/comum.js';
import { S, lugar, salva } from './salvo.js';
import * as som from './audio.js';
import casa from './lugares/casa.js'; import salao from './lugares/salao.js'; import feira from './lugares/feira.js'; import praia from './lugares/praia.js'; import palco from './lugares/palco.js';

const FAZ = { casa, salao, feira, praia, palco }, GRAV = 22, MAX = 36, LX = 11.3, ZF = FUNDO + .5;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), UM = new THREE.Vector3(1, 1, 1);
const SURPRESA = ['coroa', 'ursinho', 'bola', 'varinha', 'cartola', 'dino', 'coelho', 'foguete', 'cupcake', 'pirulito', 'patinho', 'camera', 'almofada', 'dragao', 'balao', 'espada', 'maraca'];

export class Mundo {
  constructor(J, M, fx) {
    this.J = J; this.M = M; this.fx = fx; this.g = new THREE.Group(); M.cena.add(this.g); this.gente = []; this.coisas = []; this.dedos = new Map(); this.raioT = new THREE.Raycaster(); this.t = 0; this.cx = this.ax = 0; this.vx = 0; this.k = this.ak = 1; this.cy = this.ay = 2.3; this.L = null; this.ligado = false;
    this.marcas = [0, 1, 2, 3].map(() => { const a = malha(p => { p.anel(.4, .035, { cor: '#f4ff7a', rx: Math.PI / 2, luz: .8 }); for (let i = 0; i < 3; i++) p.em({ ry: i / 3 * TAU }, q => q.torno([[0, 0], [.07, .1], [0, .1]], { cor: '#ffffff', y: .04, z: .4, luz: .5 })) }, undefined, false, false); a.visible = false; this.g.add(a); const s = sombra(.42, .32, .9); s.visible = false; this.g.add(s); return { a, s } });
  }

  /* ---------- abrir e fechar ---------- */
  abre(id, chega = S.ultima) {
    this.fecha(); this.id = id; const L = this.L = FAZ[id](this.J), sv = this.sv = lugar(id); this.g.add(L.g); this.cont = 0; this.zz = 0;
    const novos = S.ordem.filter(p => S.gente[p].lug === id); if (chega && !novos.includes(chega)) { S.gente[chega].lug = id; delete sv.gente[chega] } const ch = chega && !novos.includes(chega);
    if (ch) for (const l in S.lug) if (l !== id && S.lug[l].gente) delete S.lug[l].gente[chega];
    for (const p of novos) this.poePessoa(p, sv.gente[p]);
    if (sv.obj) for (const [i, x, y, z, d, onde] of sv.obj) { const o = this.nova(i, x, y, z), q = d && this.gente.find(p => p.pid === d); if (q && onde) this.veste(q, o, onde, true) } else for (const [i, x, y, z] of L.comeco || []) this.nova(i, x, y, z);
    const pr = this.gente.find(p => p.pid === chega) || this.gente[0]; this.ult = pr; this.cx = this.ax = this.lx(ch || !pr ? L.inicio || 0 : pr.x); this.vx = 0; this.k = this.ak = 1; this.cy = this.ay = 2.3; if (ch) this.chega = chega; L.aplica && L.aplica(0); this.ligado = true; salva();
  }
  entra() { if (this.chega) { this.traz(this.chega, this.cx + (this.id === 'palco' ? 0 : 1.2)); this.chega = null } else if (this.ult) { this.ult.b.faz('acena'); this.J.voz(this.ult.b, 'oi') } } // depois que a cortina abre
  fecha() {
    if (!this.L) return; this.guarda(); this.L.sai && this.L.sai(); this.dedos.clear(); this.marcas.forEach(m => m.a.visible = m.s.visible = false); for (const p of this.gente) p.b.solta(); for (const o of this.coisas) { this.g.remove(o.g); descarta(o.g) } this.gente = []; this.coisas = []; this.L.solta(); this.L = null; this.ult = null; this.ligado = false; this.fx.limpa(); som.ambiente();
  }
  guarda() { // anota onde cada coisa ficou
    if (!this.L || !this.sv) return; const r = x => Math.round(x * 100) / 100; this.sv.obj = this.coisas.filter(o => !o.fim).map(o => { const q = o.est === 'mao' || o.est === 'cai' ? this.pouso(o.x, o.y, o.z) : o; return [o.id, r(o.x), r(Math.max(q.y, -.2)), r(q.z), o.dono ? o.dono.pid : 0, o.dono ? o.onde : 0] });
    const G = {}; for (const p of this.gente) { const q = p.est === 'sup' || p.est === 'solto' ? p : this.pouso(p.x, p.y, p.z); G[p.pid] = [r(p.x), r(q.y), r(q.z), p.est === 'sup' ? this.L.sup.indexOf(p.sup) : -1, p.vaga || 0] } this.sv.gente = G;
  }

  /* ---------- gente ---------- */
  poePessoa(pid, onde) {
    const b = new Boneco(S.gente[pid].v), p = { tipo: 'gente', pid, b, g: b.g, x: 0, y: 0, z: .5, vx: 0, vy: 0, vz: 0, est: 'solto', sup: null, vaga: 0, it: [null, null], cab: null, cint: null, hx: 0, hy: 0, olho: new THREE.Vector3(), n: 0, ladoT: 0 }; b.p = p; b.danca = dado(4); this.g.add(b.g); this.gente.push(p);
    if (onde) { [p.x, p.y, p.z] = onde; const s = this.L.sup[onde[3]]; if (s) { p.sup = s; p.vaga = onde[4]; p.est = 'sup'; p.sx = p.x; p.sz = p.z } } else Object.assign(p, this.vago(this.L.inicio + this.cont++ * 1.35 - .6)); this.poePe(p); return p;
  }
  vago(x) { // um cantinho livre no chão perto de x
    for (let i = 0; i < 24; i++) { const X = lim(x + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .55, -10.5, 10.5), z = [.55, .95, .2][i % 3]; if (!this.preso(X, z) && !this.gente.some(p => Math.abs(p.x - X) < .85 && Math.abs(p.z - z) < .6 && p.est !== 'sup') && this.pouso(X, .1, z).y === 0) return { x: X, y: 0, z } } return { x, y: 0, z: .9 };
  }
  traz(pid, x) { // chega caindo do céu, de braços abertos
    let p = this.gente.find(q => q.pid === pid); if (p) { this.ult = p; this.ax = this.lx(p.x); p.b.faz('pula'); this.J.voz(p.b, 'oi'); return p }
    const l = S.gente[pid].lug; if (S.lug[l] && S.lug[l].gente) delete S.lug[l].gente[pid]; S.gente[pid].lug = this.id; p = this.poePessoa(pid, null); Object.assign(p, this.vago(x ?? this.cx)); p.y = 6.4; this.cai(p, 0, -1); this.ult = p; S.ultima = pid; this.ax = this.lx(mix(this.ax, p.x, .7)); this.J.som('chega'); this.J.voz(p.b, 'uhu'); salva(); return p;
  }
  tira(pid) { const p = this.gente.find(q => q.pid === pid); if (!p) return; for (const o of [...p.it, p.cab, p.cint]) o && this.larga(o); this.fx.solta('fumaca', { x: p.x, y: p.y + .8, z: p.z + .3 }, 10, { raio: .4 }); p.b.solta(); this.gente = this.gente.filter(q => q !== p); if (this.ult === p) this.ult = this.gente[0] || null }
  principal() { return this.ult || this.gente[0] || this.traz(S.ultima) }
  poePe(p) { p.g.position.set(p.x, p.y, p.z) }
  ocupada(s, i, p) { return this.gente.some(q => q !== p && q.sup === s && q.est === 'sup' && (q.vaga || 0) === i) }
  assentos(p) { // lugares livres para sentar ou deitar
    const R = []; for (const s of this.L.sup) {
      if (s.tipo !== 'senta' && s.tipo !== 'cama' && !(s.tipo === 'pe' && s.px !== undefined)) continue;
      if (s.vagas) s.vagas.forEach((v, i) => { if (!this.ocupada(s, i, p)) { const q = s.ponto ? s.ponto(i) : { x: v[0], y: s.y, z: v[1] }; R.push({ s, i, ...q }) } });
      else if (s.px !== undefined) { if (!this.ocupada(s, 0, p)) R.push({ s, i: 0, x: s.px, y: s.y, z: s.pz }) }
      else { const o = this.gente.filter(q => q !== p && q.sup === s && q.est === 'sup').map(q => q.x); let x = lim(p.x, s.x0 + .42, s.x1 - .42); for (const X of o) if (Math.abs(X - x) < .82) x = x >= X ? X + .84 : X - .84; if (x > s.x0 + .3 && x < s.x1 - .3 && !o.some(X => Math.abs(X - x) < .8)) R.push({ s, i: 0, x, y: s.y, z: s.pz ?? (s.z0 + s.z1) / 2 }) }
    } return R;
  }
  senta(p, a) { p.sup = a.s; p.vaga = a.i; p.sx = a.x; p.sz = a.z; p.est = 'sup'; p.tr = { x: p.x, y: p.y, z: p.z, t: 0 }; p.vx = p.vy = 0; salva() }
  lugarDe(p) { // onde o corpo fica neste instante (balanço, carrossel, barco e cama se mexem)
    const s = p.sup, q = { x: s.px ?? p.sx, y: s.y, z: s.pz ?? p.sz, giro: 0, incl: 0, pose: { cama: 'deita', agua: 'boia', pe: 'pe' }[s.tipo] || 'senta' }; if (s.tipo === 'pe' && s.px === undefined) { q.x = p.sx; q.z = p.sz } if (s.vagas && !s.ponto) { const v = s.vagas[p.vaga] || s.vagas[0]; q.x = v[0]; q.z = v[1] }
    if (s.ponto) Object.assign(q, s.ponto(p.vaga)); if (s.segue) Object.assign(q, s.segue(p.b, p.vaga)); if (s.tipo === 'agua') { q.x = p.sx; q.z = p.sz; q.y = s.onda ? s.onda(q.x, q.z) : s.y; if (p.cint) q.y += .14 } return q;
  }

  /* ---------- coisas ---------- */
  nova(id, x, y, z) { const g = fazObjeto(id); if (!g) return null; const o = { tipo: 'coisa', id, d: OBJ[id], g, x, y, z, vx: 0, vy: 0, vz: 0, est: 'solto', dono: null, onde: '', rz: new Mola(130, 8), esc: new Mola(230, 11, 1), ry: 0, rol: 0, hx: 0, hy: 0, st: {}, olho: new THREE.Vector3(), pt: entre(1, 5), fx: 0, tam: 1 }; g.position.set(x, y, z); this.g.add(g); this.coisas.push(o); if (y < 0) o.agua = this.L.sup.find(s => s.tipo === 'agua'); return o }
  nasce(id, p, v = {}) { // brota de algum lugar, pulando
    while (this.coisas.length >= MAX) { const livre = o => !o.dono && !o.comido && (o.est === 'solto' || (o.est === 'cai' && o.d.flutua)), v = this.coisas.find(o => o.nasceu && livre(o)) || this.coisas.find(livre); if (!v) break; this.some(v) }
    const o = this.nova(id, p.x, p.y, p.z); if (!o) return null; o.nasceu = 1; o.esc.x = .15; o.vx = v.vx || 0; o.vy = v.vy || 0; o.vz = v.vz || 0; o.est = 'cai'; this.J.som('pop'); salva(); return o;
  }
  some(o, efeito = 'fumaca') { if (o.fim) return; o.fim = 1; if (o.dono) this.larga(o, true); this.coisas = this.coisas.filter(q => q !== o); for (const d of this.dedos.values()) if (d.e === o) { d.e = null; d.modo = 'nada' } if (efeito) this.fx.solta(efeito, { x: o.x, y: o.y + o.d.h / 2, z: o.z + .1 }, 5, { esc: .7 }); this.g.remove(o.g); descarta(o.g); salva() }
  veste(p, o, onde, calado) { // põe na mão (m0, m1), na cabeça ou na cintura
    if (o.dono) this.larga(o, true); const k = onde === 'cab' || onde === 'cint' ? onde : null, i = onde === 'm0' ? 0 : 1, a = k ? p[k] : p.it[i]; if (a && a !== o) { this.larga(a); a.vx = entre(-1.5, 1.5); a.vy = 2.6 }
    o.dono = p; o.onde = onde; o.est = 'vest'; o.agua = null; o.anda = null; if (k) p[k] = o; else p.it[i] = o; p.b.item = !!p.it[1]; p.b.item2 = !!p.it[0]; if (k === 'cab') this.chapeu(p); if (!calado) { this.J.som(k ? 'veste' : 'pop'); p.b.sente('feliz', 1); p.b.amassa(2.5); o.esc.v = 4 } salva();
  }
  larga(o, some) { const p = o.dono; if (!p) return; const k = o.onde; o.dono = null; o.onde = ''; if (k === 'cab') { p.cab = null; this.chapeu(p) } else if (k === 'cint') p.cint = null; else p.it[k === 'm0' ? 0 : 1] = null; p.b.item = !!p.it[1]; p.b.item2 = !!p.it[0]; if (!some) this.cai(o, 0, 0) }
  chapeu(p) { const b = p.b, o = p.cab, v = { ...b.v }; b.chapeuObj = o && o.d.env ? 1 : 0; b.semAdorno = o || p.nu > 0 ? 1 : 0; b.v.cabeca = -1; b.veste(v) } // o enfeite do cabelo dá lugar ao chapéu
  semChapeu(p, s) { p.nu = s; this.chapeu(p); if (p.cab) p.cab.g.visible = false } // banho e máquina de cabelo: guarda o chapéu um pouquinho
  segueDono(o) {
    const p = o.dono, b = p.b, d = o.d, g = o.g; let q;
    if (o.onde === 'cab') { const r = d.por || [0, 0, 0, 0, 0]; b.cab.updateWorldMatrix(true, false); _m2.compose(_a.set(r[0], (d.env ? 0 : b.cabelo.topo) + r[1], r[2]), _q.setFromEuler(_e.set(r[3] || 0, 0, r[4] || 0)), UM); _m.multiplyMatrices(b.cab.matrixWorld, _m2); _m.decompose(g.position, g.quaternion, g.scale) }
    else if (o.onde === 'cint') { b.cintura.updateWorldMatrix(true, false); _m2.makeTranslation(0, -.13, .02); _m.multiplyMatrices(b.cintura.matrixWorld, _m2); _m.decompose(g.position, g.quaternion, g.scale) }
    else { // na mão: sempre em pé, balançando de leve
      const i = o.onde === 'm0' ? 0 : 1, m = b.mao[i], s = i ? 1 : -1, bi = d.t === 'bicho', pg = d.pega || [0, bi ? .12 : Math.min(.3, d.h * .4), -d.r * .55]; m.updateWorldMatrix(true, false); m.getWorldPosition(_a); const comendo = b.comeT > 0 && i; b.g.getWorldQuaternion(_q); const mex = b.tocaItem > 0 ? Math.sin(this.t * 22) * .28 : 0; _q2.setFromEuler(_e.set(comendo ? -.35 : .06, 0, -s * .1 + mex + o.rz.x * .5)); _q.multiply(_q2); const e = (d.flutua ? 1 : .92) * o.tam; _b.set(pg[0], pg[1], pg[2]).multiplyScalar(-e).applyQuaternion(_q); g.position.copy(_a).add(_b); g.quaternion.copy(_q); g.scale.setScalar(e * lim(o.esc.x, .5, 1.5));
    } o.x = g.position.x; o.y = g.position.y; o.z = g.position.z; q = o.tam; if (o.onde === 'cab' || o.onde === 'cint') g.scale.multiplyScalar(lim(o.esc.x, .5, 1.4) * q);
  }

  /* ---------- tela e espaço ---------- */
  u(z = 0) { const c = this.M.cam; _c.set(this.cx, this.cy, z); return this.M.h / (2 * Math.tan(c.fov * Math.PI / 360) * Math.max(1, _c.sub(c.position).dot(c.getWorldDirection(_b)))) } // quantos pixels tem uma unidade
  naTela(x, y, z) { _c.set(x, y, z).project(this.M.cam); return { x: (_c.x + 1) / 2 * this.M.w, y: (1 - _c.y) / 2 * this.M.h } }
  raio(px, py) { this.raioT.setFromCamera({ x: px / this.M.w * 2 - 1, y: 1 - py / this.M.h * 2 }, this.M.cam); return this.raioT.ray }
  emZ(px, py, z) { const r = this.raio(px, py), t = (z - r.origin.z) / r.direction.z; return { x: r.origin.x + r.direction.x * t, y: r.origin.y + r.direction.y * t } }
  preso(x, z) { return this.L.bloco.find(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) }
  lx(x) { const M = this.M, hw = 3.05 / this.ak * M.w / M.h, m = Math.max(0, Math.min(13.9 - hw * 1.2, 11.9 - hw * .9)); return lim(x, -m, m) }
  ly(y) { const h = 3.05 / this.ak; return lim(y, h - .75, 5.35 - h) }
  pouso(x, y, z) { // o que tem embaixo
    const L = this.L, a = L.sup.find(s => s.tipo === 'agua'); let m = { y: 0, z: lim(z, ZF, FRENTE), s: null }; for (const s of L.sup) if (!s.movel && s.tipo !== 'agua' && x > s.x0 - .05 && x < s.x1 + .05 && z > s.z0 - .2 && z < s.z1 + .2 && s.y <= y + .14 && (s.y > m.y || (!m.s && s.y >= m.y))) m = { y: s.y, z: lim(z, s.z0 + .14, s.z1 - .14), s };
    if (!m.s && a && x > a.x0 && x < a.x1 && a.dentro(x, m.z)) return { y: a.onda(x, m.z), z: m.z, s: a }; if (!m.s) { const b = this.preso(x, m.z); if (b) m.z = Math.min(FRENTE, b.z1 + .22) } return m;
  }
  mira(px, py) { // para onde vai o que está na ponta do dedo
    const r = this.raio(px, py), O = r.origin, D = r.direction, L = this.L; let m = null; const em = y => { const t = (y - O.y) / D.y; return t > 0 ? [O.x + D.x * t, O.z + D.z * t] : [0, -99] };
    for (const s of L.sup) { if (s.movel) continue; const [x, z] = em(s.y); if (x > s.x0 - .08 && x < s.x1 + .08 && z > s.z0 - .3 && z < s.z1 + .16 && (!s.dentro || s.dentro(x, z))) { const Z = lim(z, s.z0 + .14, s.z1 - .14); if (!m || Z > m.z) m = { x, y: s.y, z: Z, s } } }
    const [fx, fz] = em(0); if (fz > ZF - .15 && (!m || fz > m.z)) { const z = lim(fz, ZF, FRENTE), b = this.preso(fx, z); if (!b) m = { x: fx, y: 0, z, s: null }; else if (!m) m = { x: fx, y: 0, z: Math.min(FRENTE, b.z1 + .22), s: null, ar: 1 } }
    if (!m) { let q = null; for (const s of L.sup) { if (s.movel || s.tipo === 'agua') continue; const z = lim((s.z0 + s.z1) / 2, -2.2, 1), p = this.emZ(px, py, z); if (p.x > s.x0 && p.x < s.x1 && p.y > s.y && (!q || s.y > q.y)) q = { x: p.x, y: s.y, z, s, ar: 1 } } if (!q) { const p = this.emZ(px, py, -.6), b = this.preso(p.x, -.6); q = { x: p.x, y: 0, z: b ? Math.min(FRENTE, b.z1 + .22) : -.6, s: null, ar: 1 } } m = q } return m;
  }

  /* ---------- o dedo ---------- */
  distancia(e, x, y) { // em unidades: negativo = dentro
    const u = this.u(e.z), seg = (a, b, r) => { const dx = b.x - a.x, dy = b.y - a.y, t = lim(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a.x - dx * t, y - a.y - dy * t) / u - r };
    if (e.tipo === 'gente') { e.b.cab.getWorldPosition(_a); const c = this.naTela(_a.x, _a.y + .08, _a.z); e.b.quadril.getWorldPosition(_a); const q = this.naTela(_a.x, _a.y, _a.z); e.b.pn[0].getWorldPosition(_a); const deit = e.b.pose === 'deita', p = this.naTela(_a.x - (deit ? .4 : 0), _a.y - (deit ? 0 : .35), _a.z); return Math.min(Math.hypot(x - c.x, y - c.y) / u - .56, seg(q, c, .3), seg(p, q, .24)) }
    const g = e.g.position, b = this.naTela(g.x, g.y, g.z); _a.set(0, e.d.h * e.tam, 0).applyQuaternion(e.g.quaternion).add(g); const t = this.naTela(_a.x, _a.y, _a.z), r = Math.min(e.d.r, e.d.h * .5); return seg({ x: mix(b.x, t.x, .25), y: mix(b.y, t.y, .25) }, { x: mix(b.x, t.x, .8), y: mix(b.y, t.y, .8) }, r * .95) + Math.max(0, 0);
  }
  acha(x, y) {
    let m = null, ms = 1e9; const tol = Math.max(24, this.M.h * .055); for (const e of [...this.gente, ...this.coisas]) { if (e.est === 'mao' || e.fim || e.comido) continue; const d = this.distancia(e, x, y); let s; if (d <= 0) s = -1000 - e.z * 10 - (e.dono ? 12 : 0) - (e.tipo === 'coisa' ? 1 : 0); else if (d * this.u(e.z) < tol) s = d; else continue; if (s < ms) { ms = s; m = e } } return { e: m, dentro: ms < 0 };
  }
  achaFx(x, y, longe) { const r = this.raio(x, y); let m = null, md = 1e9; for (const f of this.L.fx) { if (!!f.longe !== !!longe || f.off) continue; const p = r.intersectBox(f.box, _a); if (p) { const d = p.distanceTo(r.origin); if (d < md) { md = d; m = f; f.p = p.clone() } } } return m }
  baixo(id, x, y) {
    if (!this.ligado) return; const d = { id, x, y, x0: x, y0: y, t: 0, modo: 'cam', vx: 0, vy: 0 }; this.dedos.set(id, d); const a = this.acha(x, y); if (a.e && a.dentro) return this.encosta(d, a.e); const f = this.achaFx(x, y); if (f) { d.fx = f; d.modo = 'fx'; if (f.desliza) { d.modo = 'desl'; f.toca() } return } if (a.e) return this.encosta(d, a.e); const l = this.achaFx(x, y, true); if (l) { d.fx = l; d.modo = 'fx' } else d.modo = 'cam';
  }
  encosta(d, e) { d.e = e; d.modo = 'quase'; if (e.tipo === 'gente') { this.foi(e); e.b.amassa(1.6) } else e.esc.v += 2.2; this.J.som('toque') }
  foi(p) { this.ult = p; if (S.ultima !== p.pid) { S.ultima = p.pid; salva(); this.J.mudouEu && this.J.mudouEu() } }
  move(id, x, y) {
    const d = this.dedos.get(id); if (!d) return; const ox = d.x, oy = d.y; d.x = x; d.y = y; const andou = Math.hypot(x - d.x0, y - d.y0);
    if (d.modo === 'quase' && andou > 7) this.pega(d); else if (d.modo === 'fx' && andou > 12) d.modo = 'cam'; else if (d.modo === 'desl') { const f = this.achaFx(x, y); if (f && f.desliza && f !== d.fx) { d.fx = f; f.toca() } }
    if (d.modo === 'cam') { const c = [...this.dedos.values()].filter(q => q.modo === 'cam'); if (c.length >= 2) { const o = c.find(q => q !== d), a = Math.hypot(ox - o.x, oy - o.y), b = Math.hypot(x - o.x, y - o.y); if (a > 20) this.ak = lim(this.ak * b / a, 1, 1.9) } const u = this.u(0) * c.length; this.ax = this.lx(this.ax - (x - ox) / u); this.ay = this.ly(this.ay + (y - oy) / u); this.vx = mix(this.vx, -(x - ox) / u * 60, .4) }
  }
  pega(d) { // tira do lugar e leva junto com o dedo
    const e = d.e; if (!e || e.fim || e.est === 'mao') { d.modo = 'nada'; return } d.modo = 'leva'; if (e.tipo === 'gente') { e.sup = null; e.tr = null; e.g.rotation.x = 0 } else if (e.dono) this.larga(e, true); const u = this.u(e.z), p = this.naTela(e.x, e.y, e.z); e.hx = (p.x - d.x) / u; e.hy = (p.y - d.y) / u; e.est = 'mao'; e.agua = null; e.anda = null; e.st && (e.st.pego = 1); e.vx = e.vy = 0; e.d1 = d; e.g.quaternion.identity(); if (e.tipo === 'gente') this.J.voz(e.b, sorte(['uhu', 'uau', 'la'])); else if (e.d.t === 'bicho') this.J.som(e.d.voz); this.J.som('pega'); this.J.pegou && this.J.pegou(e);
  }
  leva(d, dt) {
    const e = d.e, gente = e.tipo === 'gente'; if (e.fim) { d.modo = 'nada'; return } const M = this.M; // chegando na beirada a câmera acompanha
    d.x = lim(d.x, 0, M.w); d.y = lim(d.y, 0, M.h); const m = M.w * .11, k = d.x < m ? -(1 - d.x / m) : d.x > M.w - m ? 1 - (M.w - d.x) / m : 0; if (k) this.ax = this.lx(this.ax + k * 7.5 * dt); const u = this.u(e.z); e.hx = amortece(e.hx, 0, 13, dt); e.hy = amortece(e.hy, gente ? 1.02 : e.d.h / 2 - .27, 13, dt); const px = d.x + e.hx * u, py = d.y + e.hy * u, q = this.mira(px, py); let alvo = null;
    if (gente) { const ux = d.x, h = this.naTela(e.x, e.y + .55, e.z); let md = 1; for (const a of this.assentos(e)) { const t = this.naTela(a.x + (a.s.tipo === 'cama' ? .35 : 0), a.y + (a.s.tipo === 'pe' ? .55 : .3), a.z), w = a.s.tipo === 'cama' ? 1.15 : .72, D = Math.hypot((h.x - t.x) / w, (h.y - t.y) / .66) / u; if (D < md && ux) { md = D; alvo = a } } }
    let zf = alvo ? Math.max(alvo.z, q.z) : q.z; if (!alvo) for (const o of this.gente) if (o !== e && o.est !== 'mao') { o.b.tronco.getWorldPosition(_a); const h = this.naTela(_a.x, _a.y + .35, _a.z); if (Math.hypot(d.x - h.x, (d.y - h.y) * .8) < (gente ? .75 : 1.25) * u) zf = Math.max(zf, Math.min(o.z + (gente ? .4 : .66), gente ? FRENTE : 2.3)) } // perto de alguém passa pela frente, nunca por trás
    e.z = amortece(e.z, zf, 13, dt); const p = this.emZ(px, py, e.z), nx = lim(p.x, -LX, LX), ny = Math.min(7, Math.max(p.y, q.y - .02)), i = Math.max(dt, .004); e.vx = mix(e.vx, (nx - e.x) / i, .3); e.vy = mix(e.vy, (ny - e.y) / i, .3); e.x = nx; e.y = ny + .06; e.alvo = alvo; e.q = q; d.t2 = (d.t2 || 0) + dt;
    const mk = this.marcas[[...this.dedos.values()].indexOf(d) % 3]; if (mk) { mk.a.visible = !!alvo; if (alvo) { mk.a.position.set(alvo.x + (alvo.s.tipo === 'cama' ? .5 : 0), alvo.y + .12 + Math.sin(this.t * 6) * .03, alvo.z); mk.a.scale.setScalar(1 + Math.sin(this.t * 6) * .08) } mk.s.visible = !gente && !alvo; if (!gente) { mk.s.position.set(e.x, q.y + .015, q.z); mk.s.scale.setScalar(.6 + e.d.r * 1.2) } }
    if (gente) { e.b.pose = 'segura'; e.b.vx = e.vx; e.b.vy = e.vy } else { e.rz.alvo = lim(-e.vx * .05, -.7, .7); this.usaLevando(e, d, dt) }
    e.olho.set(e.x, e.y + (gente ? 1.3 : e.d.h / 2), e.z + .3); for (const o of this.gente) if (o !== e && Math.abs(o.x - e.x) < 4.5) o.b.olhaPara(e.olho, .25); this.J.levando && this.J.levando(d);
  }
  cima(id, x, y, cancelou) { // toque no vazio com zoom volta ao normal; toque em alguém ou em algo faz reagir
    const d = this.dedos.get(id); if (!d) return; if (!cancelou) { d.x = x; d.y = y } this.marcas.forEach(m => m.a.visible = m.s.visible = false); this.dedos.delete(id); if (cancelou && d.modo !== 'leva') return; if (d.modo === 'cam' && this.ak > 1.02 && !this.dedos.size && d.t < .35 && Math.hypot(x - d.x0, y - d.y0) < 8) { this.ak = 1; this.J.som('toque'); return } if (d.modo === 'quase') return this.toca(d.e); if (d.modo === 'fx') { this.fx.solta('brilho', d.fx.p || d.fx.c, 4, { esc: .8 }); d.fx.toca(); return }
    if (d.modo !== 'leva' || !d.e || d.e.fim) return; const e = d.e; if (e.st) e.st.pego = 0; e.d1 = null; this.gente.forEach(p => p.b.abreBoca = false); if (e.tipo === 'gente') return this.soltaPessoa(e); this.soltaCoisa(e, d);
  }
  soltaPessoa(p) { if (p.alvo) return this.senta(p, p.alvo); this.cai(p, lim(p.vx * .35, -5, 5), lim(p.vy * .3, -2, 5)) }
  cai(e, vx = 0, vy = 0) { e.est = 'cai'; e.vx = vx; e.vy = vy; e.vz = 0; e.alto = e.y; e.nq = 0; e.t0 = 0 }

  /* ---------- soltar coisas em cima de gente, bichos e lugares ---------- */
  alvoGente(o) { // quem está perto e onde: boca, cabeça, corpo
    const u = this.u(o.z), c = this.naTela(o.x, o.y + o.d.h / 2, o.z), D = (x, y, z) => { const t = this.naTela(x, y, z); return Math.hypot(c.x - t.x, c.y - t.y) / u }; let m = null; for (const p of this.gente) { if (p.est === 'mao') continue; p.b.cab.updateWorldMatrix(true, false); _a.set(0, -.2, .45).applyMatrix4(p.b.cab.matrixWorld); const boca = D(_a.x, _a.y, _a.z); _a.set(0, .42, .1).applyMatrix4(p.b.cab.matrixWorld); const topo = D(_a.x, _a.y, _a.z); _a.set(0, .05, 0).applyMatrix4(p.b.cab.matrixWorld); const cab = D(_a.x, _a.y, _a.z), Y = _a.y; p.b.tronco.getWorldPosition(_b); const cor = D(_b.x, _b.y + .15, _b.z), k = Math.min(boca, topo, cab, cor); if (!m || k < m.k) m = { p, boca, topo, cab, corpo: cor, k, cimaCab: o.y + o.d.h / 2 > Y - .1, lado: c.x < this.naTela(_b.x, _b.y, _b.z).x ? 0 : 1 } } return m;
  }
  soltaCoisa(o, d) {
    if (this.J.naBolsa && this.J.naBolsa(d.x, d.y)) return this.J.guardaNaBolsa(o); const u = this.u(o.z), c = this.naTela(o.x, o.y + o.d.h / 2, o.z);
    for (const a of this.L.alvos || []) { const t = this.naTela(a.x, a.y, a.z); if (Math.hypot(c.x - t.x, c.y - t.y) / u < a.r + .15 && a.aceita(o.id)) { a.faz(o.id); if (a.volta) { this.cai(o, entre(-1, 1), 3.2) } else this.some(o, null); return } }
    const m = this.alvoGente(o), T = o.d.t; if (m) {
      if (T === 'come' && m.boca < .62) return this.come(m.p, o); if (T === 'chapeu' && (m.topo < .85 || m.cab < .6)) { this.veste(m.p, o, 'cab'); this.J.voz(m.p.b, 'uau'); this.fx.solta('brilho', { x: o.x, y: o.y + .3, z: o.z + .4 }, 8); return } if (T === 'cintura' && Math.min(m.corpo, m.cab) < .85) { this.veste(m.p, o, 'cint'); this.J.voz(m.p.b, 'uhu'); return }
      if (m.corpo < .78 && T !== 'surpresa' && !o.d.musica) { let i = m.lado; if (m.p.it[i] && !m.p.it[1 - i]) i = 1 - i; this.veste(m.p, o, 'm' + i); if (T === 'bicho') { this.fx.solta('coracao', { x: o.x, y: o.y + .5, z: o.z + .3 }, 4); this.J.som(o.d.voz) } return }
    }
    if (T === 'come') { const b = this.coisas.find(q => q.d.t === 'bicho' && q !== o && !q.dono && Math.hypot(q.x - o.x, q.y + .2 - o.y) < .75); if (b) return this.alimenta(b, o) }
    const k = o.d.quica ? .85 : .4; this.cai(o, lim(o.vx * k, -11, 11), lim(o.vy * k, -6, o.d.quica ? 11 : 6));
  }
  usaLevando(o, d, dt) { // tesoura, spray, secador, pincel e comida agem perto da cabeça
    const T = o.d.t, util = ['corta', 'vento', 'tinta', 'pinta'].includes(T); if (!util && T !== 'come' && T !== 'chapeu') return; const m = this.alvoGente(o); for (const p of this.gente) p.b.abreBoca = false; if (!m) return; const b = m.p.b; if (T === 'come') { if (m.boca < .8) b.abreBoca = true; return } if (!util) return;
    if (Math.min(m.cab, m.topo, m.boca) > (T === 'vento' ? .95 : .68)) { o.st.ligado = 0; return } o.st.ligado = 1; o.st.usando = 1; o.fx -= dt; d.uso = (d.uso || 0) + dt; b.cab.getWorldPosition(_a); const c = { x: _a.x, y: _a.y + .3, z: _a.z + .35 }, v = { ...b.v };
    if (T === 'corta' && o.fx < 0) { o.fx = .3; this.J.som('corta'); this.fx.solta('confete', c, 6, { cores: [CABCOR[v.cabCor]], raio: .4, v: 2, esc: .9 }); d.n = (d.n || 0) + 1; if (d.n % 4 === 0) { const op = [0, 2, 8, 11, 12, 1, 4, 3, 7, 5, 9, 10, 6].filter(i => i !== v.cab); this.cabelo(m.p, { cab: sorte(op) }) } }
    if (T === 'tinta') { if (o.fx < 0) { o.fx = .07; const g = o.g.position; this.fx.solta('fumaca', { x: g.x, y: g.y + .4, z: g.z + .2 }, 1, { cores: [o.d.c], s: .3, v: .6, d: .6 }); this.fx.solta('brilho', c, 1, { cores: [o.d.c, '#ffffff'], raio: .5 }); if ((o.sm = (o.sm || 0) + 1) % 4 === 1) this.J.som('spray') } if (d.uso > .55) { d.uso = 0; const baixo = !m.cimaCab, q = baixo ? { ponta: o.d.cab + 1 } : { cabCor: o.d.cab, ponta: 0 }; if (v[baixo ? 'ponta' : 'cabCor'] !== q[baixo ? 'ponta' : 'cabCor']) this.cabelo(m.p, q) } }
    if (T === 'vento') { if (o.fx < 0) { o.fx = .09; this.fx.solta('vento', { x: o.x + (o.x < _a.x ? .3 : -.3), y: o.y + .3, z: o.z + .3 }, 1, { dir: [Math.sign(_a.x - o.x) || 1, .15, .1] }); if ((o.sm = (o.sm || 0) + 1) % 6 === 1) this.J.som('vento') } const f = Math.sign(_a.x - o.x) || 1; for (const s of b.cabelo.soltos) { s.z.v += f * (16 + Math.sin(this.t * 31 + s.z.k) * 14) * dt * 6; s.x.v += Math.sin(this.t * 27 + s.x.k) * dt * 40 } b.sente('feliz', .3) }
    if (T === 'pinta' && (o.fx < 0 || d.novo === undefined)) { o.fx = .95; d.novo = 1; let e = v.extra; while (e === v.extra) e = 1 + dado(QTD.extra - 1); this.muda(m.p, { extra: e }); this.J.som('brilho'); this.fx.solta('brilho', c, 8, { raio: .4 }); b.sente('feliz', 1.2) }
  }
  muda(p, q) { S.gente[p.pid].v = { ...p.b.v, ...q }; p.b.veste(S.gente[p.pid].v); if (p.cab) this.chapeu(p); salva() }
  cabelo(p, q) { this.muda(p, q); p.b.sente('uau', 1.3); this.J.voz(p.b, 'uau'); this.J.som('magia'); p.b.cab.getWorldPosition(_a); this.fx.solta('brilho', { x: _a.x, y: _a.y + .3, z: _a.z + .4 }, 14, { raio: .5 }) }
  come(p, o) {
    const b = p.b; if (p.it[1] && p.it[1] !== o) { const a = p.it[1]; if (!p.it[0]) { this.larga(a, true); this.veste(p, a, 'm0', true) } } if (o.onde !== 'm1' || o.dono !== p) this.veste(p, o, 'm1', true); o.comido = 1; b.abreBoca = false; b.come(1.5); const suco = o.id.startsWith('suco') || o.id === 'coco', c = o.d.c || '#ffd9a0';
    [.28, .72, 1.12].forEach((s, i) => espera(s, () => { if (o.fim || o.dono !== p) return; this.J.som(suco ? 'gole' : 'nham'); if (!suco) this.J.voz(b, 'nham'); o.tam = [.78, .55, .3][i]; b.cab.updateWorldMatrix(true, false); _a.set(0, -.22, .5).applyMatrix4(b.cab.matrixWorld); this.fx.solta(suco ? 'gota' : 'migalha', _a, 6, { cores: [c, '#ffe9c4'] }) }));
    espera(1.5, () => { if (o.fim) return; this.some(o, null); if (!this.L || p.b !== b) return; b.sente('feliz', 1.8); b.faz(sorte(['pula', 'palma', 'comemora'])); this.J.voz(b, sorte(['uhu', 'la', 'uau'])); b.cab.getWorldPosition(_a); this.fx.solta('coracao', { x: _a.x, y: _a.y + .5, z: _a.z + .3 }, 5, { raio: .3 }); this.J.comeu && this.J.comeu(p) });
  }
  alimenta(b, o) { b.st.alegre = 1; o.comido = 1; o.est = 'solto'; o.x = b.x + .05; o.y = b.y + .05; o.z = b.z + .32; [.2, .6, 1].forEach((s, i) => espera(s, () => { if (o.fim) return; this.J.som('nham'); o.tam = [.7, .45, .2][i]; b.esc.v += 2; this.fx.solta('migalha', { x: o.x, y: o.y + .15, z: o.z }, 5, { cores: [o.d.c || '#ffd9a0'] }) })); espera(1.2, () => { this.some(o, null); if (b.fim) return; this.J.som(b.d.voz); this.fx.solta('coracao', { x: b.x, y: b.y + b.d.h, z: b.z + .2 }, 6); this.cai(b, 0, 4.5); espera(1.6, () => { b.st.alegre = 0 }) }) }

  /* ---------- tocar (sem arrastar) ---------- */
  toca(e) { if (!e || e.fim) return; if (e.tipo === 'gente') this.tocaPessoa(e); else this.usa(e) }
  tocaPessoa(p) {
    const b = p.b; b.olhaPara(this.M.cam.position, 1.6); p.n++; b.cab.getWorldPosition(_a); this.fx.solta('coracao', { x: _a.x, y: _a.y + .5, z: _a.z + .3 }, 2, { raio: .2 }); this.J.tocou && this.J.tocou(p); if (b.pose === 'danca') { b.danca = (b.danca + 1) % 4; this.J.voz(b, 'uhu'); return } if (b.pose === 'deita') { b.sente('uau', 1.2); this.J.voz(b, 'bla'); return }
    const i = p.n % 6; if (b.pose !== 'pe') { b.sente(['feliz', 'uau', 'amor'][i % 3], 1.5); this.J.voz(b, ['uhu', 'uau', 'la'][i % 3]); if (b.pose === 'senta') b.faz(['acena', 'palma', 'ri'][i % 3]); return }
    [() => { b.faz('acena'); this.J.voz(b, 'oi') }, () => { b.faz('pula'); this.J.voz(b, 'uhu') }, () => { b.faz('ri'); b.sente('feliz', 1.4); this.J.voz(b, 'ri') }, () => { b.faz('gira'); b.sente('uau', 1.2); this.J.voz(b, 'uau'); this.J.som('gira') }, () => { b.faz('palma'); b.sente('feliz', 1.5); this.J.voz(b, 'la') }, () => { b.faz('comemora'); b.sente('amor', 1.8); this.J.voz(b, 'uhu'); this.fx.solta('estrela', { x: _a.x, y: _a.y + .4, z: _a.z + .3 }, 8) }][i]();
  }
  perto(o, d = 3.2) { let m = null, md = d; for (const p of this.gente) { const k = Math.hypot(p.x - o.x, p.z - o.z); if (k < md && p.est !== 'mao') { md = k; m = p } } return m }
  usa(o) {
    const d = o.d, p = o.dono, b = p && p.b, c = { x: o.x, y: o.y + d.h * .7, z: o.z + .25 }, solto = o.est === 'solto'; o.rz.v += entre(3, 5) * sorte([-1, 1]); o.esc.v += 3; if (p) this.foi(p);
    if (d.t === 'come') { if (p) return this.come(p, o); this.J.som('pop'); if (solto) this.cai(o, 0, 3); return }
    if (d.t === 'surpresa') { this.J.som('presente'); this.fx.solta('confete', c, 34, { v: 6 }); this.fx.solta('estrela', c, 8); const q = { x: o.x, y: o.y + .2, z: o.z }; this.some(o, null); this.nasce(sorte(SURPRESA), q, { vx: entre(-.6, .6), vy: 6 }); this.gente.forEach(g => { if (Math.abs(g.x - q.x) < 4) g.b.sente('uau', 1.4) }); return }
    if (d.toca) { const n = d.toca === 'piano' ? 0 : 1; if (n) this.J.som(d.toca); else [0, 1, 2].forEach(i => som.tecla([262, 330, 392, 523, 440, 587, 494][o.nt = ((o.nt || 0) + 1) % 7], i * .13)); this.fx.solta('nota', c, 3); if (b) { b.tocaItem = 1.1; b.sente('feliz', 1.2); if (d.toca === 'microfone') { this.J.voz(b, 'la'); b.fala(1.1) } } return }
    if (d.musica) { this.J.som('clique'); this.J.radio(); return } if (d.flash) { this.J.fotografa(); return }
    if (d.magia) return this.magia(o, p);
    if (d.bolhas) { this.J.som('bolha'); for (let i = 0; i < 4; i++) espera(i * .13, () => this.fx.solta('bolha', { x: o.x, y: o.y + d.h, z: o.z + .2 }, 4, { raio: .15 })); if (b) b.come(.9); return }
    if (d.fogo) { this.J.som('dragao'); o.st.alegre = 1; espera(1, () => o.st.alegre = 0); for (let i = 0; i < 7; i++) espera(i * .06, () => this.fx.solta('fogo', { x: o.x, y: o.y + .4, z: o.z + .35 }, 3, { dir: [Math.sin(o.ry), .15, 1.1], v: 2.4 })); return }
    if (d.t === 'bicho') { this.J.som(d.voz); o.st.alegre = 1; espera(1.4, () => o.st.alegre = 0); this.fx.solta('coracao', c, 3); if (solto && !o.agua) { this.cai(o, 0, d.voa ? 5.5 : 4); o.pt = 1.4 } return }
    if (d.flutua) { this.J.som('estoura'); this.fx.solta('confete', { ...c, y: o.y + .9 }, 16, { v: 3.6, cores: ['#ff5f8f', '#ffd23f', '#ffffff'] }); this.some(o, null); return }
    if (o.id === 'foguete' && !p) { this.J.som('foguete'); this.cai(o, entre(-.6, .6), 13); o.fogo = .7; return } if (o.id === 'espada') { this.J.som('espada'); this.fx.solta('brilho', c, 6); if (b) b.tocaItem = .7; return }
    if (d.quica && !p) { this.J.som('chuta'); this.cai(o, entre(2.5, 5) * sorte([-1, 1]), entre(6.5, 9)); return } if (d.danca) { o.st.ligado = o.st.ligado ? 0 : 1; this.J.som('folha'); this.fx.solta('folha', c, 4); return }
    if (d.t === 'chapeu' && p) { this.J.som('fofo'); b.sente('feliz', 1); return } this.J.som(d.som || 'pop'); if (d.som === 'cel') { this.fx.solta('nota', c, 2); if (b) { b.fala(1.4); espera(.4, () => this.J.voz(b, 'bla')) } } if (d.areia) this.fx.solta('areia', c, 10); if (d.som === 'folha') this.fx.solta('folha', c, 5); if (solto) this.cai(o, 0, 3.2); if (b) b.sente('feliz', .8);
  }
  magia(o, p) { // varinha, cartola e unicórnio
    this.J.som('magia'); const c = { x: o.x, y: o.y + o.d.h, z: o.z + .3 }; this.fx.solta('brilho', c, 14, { raio: .3 }); this.fx.solta('estrela', c, 6); if (p) p.b.tocaItem = .8;
    if (o.id === 'cartola') { const id = sorte(['coelho', 'passaro', 'pirulito', 'balao', 'girassol', 'patinho', 'bola']); espera(.25, () => this.L && !o.fim && this.nasce(id, { x: o.x, y: o.y + .3, z: o.z + .25 }, { vx: entre(-1.8, 1.8), vy: 6.4, vz: 1 })); return }
    if (o.id === 'unicornio') { o.st.alegre = 1; espera(1.6, () => o.st.alegre = 0);['#ff5f6f', '#ffb03c', '#ffe14d', '#6fd86a', '#4aa8ff', '#a06bff'].forEach((k, i) => espera(i * .05, () => this.fx.solta('coracao', { x: c.x, y: c.y + .1, z: c.z }, 3, { cores: [k], v: 1.6 }))); const q = this.perto(o); if (q) espera(.35, () => this.cabelo(q, { cabCor: 8 + dado(6), ponta: 9 + dado(6) })); else if (o.est === 'solto') this.cai(o, 0, 4); return }
    const q = p && this.gente.length > 1 ? this.gente.filter(g => g !== p).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0] : p || this.perto(o, 9); if (!q) return; q.b.faz('gira'); q.b.olhaPara(o.olho.set(o.x, o.y + .5, o.z), 1); espera(.42, () => { if (!this.L || !this.gente.includes(q)) return; const r = sorteia(), v = q.b.v, n = {}; for (const k of ['blusa', 'estampa', 'blusaCor', 'blusaCor2', 'baixo', 'baixoCor', 'sap', 'sapCor', 'cabeca', 'cabecaCor', 'costas', 'costasCor']) n[k] = r[k]; this.muda(q, n); q.b.sente('uau', 1.6); this.J.voz(q.b, 'uau'); this.fx.solta('brilho', { x: q.x, y: q.y + 1, z: q.z + .5 }, 22, { raio: .7 }); this.fx.solta('estrela', { x: q.x, y: q.y + 1, z: q.z + .5 }, 10) });
  }
  todosDancam(v) { this.balada = v }

  /* ---------- andar com o direcional (arrastar com o dedo continua valendo) ---------- */
  bloqueia(x, z, y) { return this.L.bloco.find(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y < b.y - .005) } // em cima do móvel dá para andar
  degrau(x, z, y) { for (const s of this.L.sup) if (!s.movel && s.x0 !== undefined && !['agua', 'senta', 'cama'].includes(s.tipo) && s.px === undefined && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && s.y > y + .14 && s.y <= y + .75) return s; return null }
  assentoPerto(p, d) { // assento livre para onde o direcional aponta
    const n = Math.hypot(d.x, d.y) || 1; let m = null, md = 1e9; for (const a of this.assentos(p)) { const s = a.s, dx = a.x + (s.tipo === 'cama' ? .35 : 0) - p.x, dz = a.z - p.z, k = Math.hypot(dx, dz), perto = s.x0 !== undefined && !s.movel ? p.x > s.x0 - .35 && p.x < s.x1 + .35 && p.z > s.z0 - .35 && p.z < s.z1 + .5 : k < 1.3; if (!perto || Math.abs(a.y - p.y) > 1.3) continue; if (k > .35 && (dx * d.x + dz * d.y) / (k * n) < .35) continue; if (k < md) { md = k; m = a } } return m;
  }
  vira(a, b, k, dt) { const d = ((b - a) % TAU + TAU * 1.5) % TAU - Math.PI; return a + d * (1 - Math.exp(-k * dt)) }
  pula(p) { // botão de pular: pula, levanta do assento, sai da água ou dá um giro no ar
    if (!p || !this.gente.includes(p)) return false; const d = this.dir || { x: 0, y: 0 };
    if (p.est === 'solto') { p.sup = null; this.cai(p, p.wx || d.x * 4.2, 7.4); p.vz = p.wz || d.y * 2.2; p.pulo = 1; p.b.amassa(2); this.J.som('boing'); this.fx.solta('poeira', { x: p.x, y: p.y + .06, z: p.z + .1 }, 4, { esc: .8 }); return true }
    if (p.est === 'sup') return this.levanta(p, 7.4);
    if (p.est === 'cai' && p.pulo === 1) { p.pulo = 2; p.vy = Math.max(p.vy, 0) + 5.2; p.b.faz('gira'); this.J.som('gira'); p.b.sente('uau', 1); this.fx.solta('brilho', { x: p.x, y: p.y + 1, z: p.z + .3 }, 10, { raio: .5 }); return true } return false;
  }
  levanta(p, vy) {
    const d = this.dir || { x: 0, y: 0 }, agua = p.sup && p.sup.tipo === 'agua'; p.sup = null; p.tr = null; p.b.g.rotation.x = 0; this.cai(p, d.x * 3.5, vy); p.vz = agua ? d.y * 1.6 : Math.max(1.6, d.y * 2.4 + 1.6); p.pulo = 1; p.semSentar = 1.3;
    if (agua) { p.b.faz('gira'); this.J.som('agua'); this.fx.solta('gota', { x: p.x, y: p.y + .15, z: p.z + .2 }, 14, { v: 3.6, raio: .3 }) } else { this.J.som('boing'); p.b.amassa(2.5) } return true;
  }
  anda(dt) {
    const p = this.ult, d = this.dir || { x: 0, y: 0 }, n = Math.hypot(d.x, d.y), mk = this.marcas[3]; mk.a.visible = false; if (this.ultA && this.ultA !== p) { this.ultA.vel = this.ultA.wx = this.ultA.wz = 0 } this.ultA = p; if (!p || !this.gente.includes(p)) return;
    p.semSentar = Math.max(0, (p.semSentar || 0) - dt); p.semSair = Math.max(0, (p.semSair || 0) - dt); if (p.est !== 'cai') p.pulo = 0; const tx = d.x * 4.2, tz = d.y * 2.2; let anda = false;
    if (p.est === 'sup' && !p.tr && p.sup.tipo === 'pe' && p.sup.px === undefined && n > .05) { p.est = 'solto'; p.x = p.sx; p.z = p.sz } // em pé no palco: é só sair andando
    if (p.est === 'solto') {
      p.wx = amortece(p.wx || 0, tx, 10, dt); p.wz = amortece(p.wz || 0, tz, 10, dt); if (!n && Math.abs(p.wx) < .06 && Math.abs(p.wz) < .06) p.wx = p.wz = 0; const v = Math.hypot(p.wx, p.wz); p.vel = v;
      if (n > .3 && !p.semSentar) { const a = this.assentoPerto(p, d); if (a) { p.quer = (p.quer || 0) + dt; if (p.quer > .28) { p.quer = 0; p.wx = p.wz = p.vel = 0; this.senta(p, a); return } } else p.quer = 0 } else p.quer = 0;
      if (v > .01) {
        anda = true; let nx = lim(p.x + p.wx * dt, -10.4, 10.4), nz = lim(p.z + p.wz * dt, ZF + .25, FRENTE - .05);
        if (this.degrau(nx, nz, p.y)) { if (n > .3) { this.pula(p); p.vy = 6.4 } return } // pulinho para subir no palco
        if (this.bloqueia(nx, nz, p.y)) { if (!this.bloqueia(nx, p.z, p.y)) nz = p.z; else if (!this.bloqueia(p.x, nz, p.y)) nx = p.x; else { nx = p.x; nz = p.z } }
        const q = this.pouso(nx, p.y, nz); if (q.s && q.s.tipo === 'agua' && !p.semSair) { p.x = nx; p.z = nz; p.wx = p.wz = p.vel = 0; this.molha(p, q.s, 0); p.semSair = .5; return }
        p.x = nx; p.z = nz; if (q.y < p.y - .12) { p.sup = null; this.cai(p, p.wx, 1.2); p.vz = p.wz; p.pulo = 1 } else { p.y = q.y; p.sup = q.s && q.s.tipo === 'pe' ? q.s : null }
        p.passoT = (p.passoT || 0) - dt * v; if (p.passoT < 0) { p.passoT = 1.3; this.J.som('corre'); this.fx.solta('poeira', { x: p.x, y: p.y + .04, z: p.z }, 1, { esc: .5 }) }
        const tc = Math.round((p.x + 4.02) / 1.15) + (p.z > .38 ? 100 : 0); if (this.L.pisa && p.y < .1 && tc !== p.tecla) this.L.pisa(p.x, p.z); p.tecla = tc;
        if (v > 1) for (const o of this.coisas) if (o.d.quica && !o.dono && o.est === 'solto' && !o.agua && !(o.chute > this.t) && Math.abs(o.y - p.y) < .4 && Math.hypot(o.x - p.x, (o.z - p.z) * 1.4) < .45 + o.d.r) { o.chute = this.t + .6; this.cai(o, p.wx / v * 4 + p.wx * .5, 5.5); o.vz = p.wz / v * 1.2; this.J.som('chuta') } // chuta a bola
        p.andou = 1;
      } else if (p.andou) { p.andou = 0; if (!(p.abT > this.t)) { p.abT = this.t + 4; this.abraco(p) } }
    } else if (p.est === 'sup' && !p.tr) {
      p.vel = 0; const s = p.sup;
      if (s.tipo === 'agua') { if (n > .05) { const nx = Math.min(p.sx + d.x * 2 * dt, s.x1 - .2, LX - .3), nz = lim(p.sz + d.y * 1.3 * dt, ZF + .25, FRENTE - .05); if (nx > s.x0 && s.dentro(nx, nz)) { p.sx = nx; p.sz = nz; anda = true; p.passoT = (p.passoT || 0) - dt; if (p.passoT < 0) { p.passoT = .45; this.fx.solta('gota', { x: p.x, y: p.y + .1, z: p.z + .2 }, 3, { v: 1.6, raio: .2 }) } } else if (!p.semSair) { p.semSair = .6; this.levanta(p, 5.6); p.vx = d.x * 3 } } } // nadando; na beirada, pulinho para sair
      else if (n > .45 && (d.y > .35 || Math.abs(d.x) > .55)) { p.lev = (p.lev || 0) + dt; if (p.lev > .12) { p.lev = 0; this.levanta(p, 6) } } else p.lev = 0; // direcional para baixo ou para o lado: levanta
    } else if (p.est === 'cai' && p.pulo && n > .05) { p.vx = amortece(p.vx, tx, 5, dt); p.vz = tz; anda = true } else p.vel = 0;
    if (anda) { p.mv = .6; const v = Math.hypot(p.est === 'solto' ? p.wx : d.x, p.est === 'solto' ? p.wz : d.y) || 1, wx = p.est === 'solto' ? p.wx : d.x, wz = p.est === 'solto' ? p.wz : d.y; p.gA = this.vira(p.gA || 0, Math.atan2(wx, wz + .5 * v), 12, dt); if (Math.abs(p.gA) > Math.PI) p.gA -= Math.sign(p.gA) * TAU } else if (p.mv > 0) p.mv -= dt; else if (p.gA) { p.gA = this.vira(p.gA, 0, 5, dt); if (Math.abs(p.gA) < .01) p.gA = 0 }
    if (anda && p.est !== 'cai' && !this.segura()) this.ax = this.lx(mix(this.ax, p.x + (p.wx || 0) * .35, 1 - Math.exp(-6 * dt))); // a câmera vai junto
    if (this.dirOn && (p.est === 'solto' || p.est === 'cai')) { const y = p.est === 'cai' ? this.pouso(p.x, p.y, p.z).y : p.y; mk.a.visible = true; mk.a.position.set(p.x, y + .03, p.z); mk.a.scale.setScalar(1.05 + Math.sin(this.t * 6) * .06) }
  }
  segura() { for (const q of this.dedos.values()) if (q.modo === 'cam' || q.modo === 'leva') return true; return false }

  /* ---------- quadro a quadro ---------- */
  passo(dt) {
    if (!this.L) return; this.t += dt; for (const d of this.dedos.values()) { d.t += dt; if (d.modo === 'quase' && d.t > .24) this.pega(d) } this.camera(dt); for (const d of [...this.dedos.values()]) if (d.modo === 'leva') this.leva(d, dt); this.L.passo(dt); this.anda(dt);
    const mus = som.tocando(), bat = som.batida(); for (const p of this.gente) this.passoPessoa(p, dt, mus, bat); this.empurra(dt); for (const o of [...this.coisas]) this.passoCoisa(o, dt, mus, bat); this.regras(dt);
  }
  empurra(dt) { const G = this.gente.filter(p => p.est === 'solto'); for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const a = G[i], b = G[j], dx = b.x - a.x, f = .98 - Math.abs(dx); if (f > 0 && Math.abs(a.z - b.z) < .42 && Math.abs(a.y - b.y) < .2) { const s = (dx < 0 ? -1 : 1) * Math.min(f, 1.2 * dt); if (!this.preso(b.x + s, b.z)) b.x += s / 2; if (!this.preso(a.x - s, a.z)) a.x -= s / 2 } } }
  passoPessoa(p, dt, mus, bat) {
    if (p.nu > 0) { p.nu -= dt; if (p.nu <= 0) { this.chapeu(p); if (p.cab) p.cab.g.visible = true } }
    const b = p.b; let pose = 'pe', giro = 0, incl = 0; if (p.est === 'cai') { this.queda(p, dt); pose = p.est === 'cai' ? 'cai' : 'pe'; b.vx = p.vx } else if (p.est === 'mao') pose = 'segura';
    if (p.est === 'sup') { const q = this.lugarDe(p); pose = q.pose; giro = q.giro || 0; incl = q.incl || 0; b.balancoV = q.balancoV || 0; if (p.tr) { const T = p.tr; T.t = Math.min(1, T.t + dt / .3); const e = curva.vai(T.t); p.x = mix(T.x, q.x, e); p.y = mix(T.y, q.y, e) + Math.sin(e * Math.PI) * .32; p.z = mix(T.z, q.z, e); incl *= e; if (T.t >= 1) { p.tr = null; b.amassa(4.5); this.J.som(p.sup.tipo === 'agua' ? 'agua' : 'fofo'); this.fx.solta('poeira', { x: p.x, y: p.y + .1, z: p.z + .3 }, 4); p.sup.ao && p.sup.ao(); if (pose === 'deita') this.J.voz(b, 'bla'); else this.J.voz(b, sorte(['uhu', 'la', 'oi'])); b.sente('feliz', 1.2) } } else { p.x = q.x; p.y = q.y; p.z = q.z } if (pose === 'pe' && p.sup.px === undefined && p.sup.tipo === 'pe') p.est = 'sup' }
    if (p.est === 'solto' && p.vel > .3) { pose = 'corre'; b.ritmo = 8 + p.vel * 2.2 } if (p.gA && (p.est === 'solto' || p.est === 'cai' || (p.est === 'sup' && p.sup.tipo === 'agua'))) giro = p.gA;
    if (pose === 'pe' && mus) { pose = 'danca'; b.batida = bat + (p.pid.charCodeAt(1) % 2) } b.pose = pose; b.giro = amortece(b.giro || 0, giro, 14, dt); if (Math.abs(giro - (b.giro || 0)) > 3) b.giro = giro; if (p.ladoT > 0) { p.ladoT -= dt; b.lado = p.ladoV } else b.lado = b.lado0 || 0; b.g.rotation.x = incl; this.poePe(p); b.passo(dt);
    const q = p.est === 'mao' ? p.q : p.est === 'cai' ? this.pouso(p.x, p.y, p.z) : null; if (q) { b.som.position.set(0, q.y - p.y + .014, q.z - p.z); const h = lim((p.y - q.y) / 3, 0, .7); b.som.scale.set(1 - h * .5, 1 - h * .5, 1); b.som.visible = true } else { b.som.position.set(0, .014, 0); b.som.scale.set(1, 1, 1); b.som.visible = pose === 'pe' || pose === 'danca' || pose === 'corre' }
    if (pose === 'deita' && !p.tr) { p.zz = (p.zz || 0) - dt; if (p.zz < 0) { p.zz = 1.05; b.cab.getWorldPosition(_a); this.fx.solta('zz', { x: _a.x + .2, y: _a.y + .45, z: _a.z + .3 }, 1) } }
  }
  queda(e, dt) { // gravidade, quique e chegada
    const gente = e.tipo === 'gente', d = e.d; e.t0 += dt; if (!gente && d.flutua) { e.vy = amortece(e.vy, e.y < 2.35 ? .9 : (2.55 - e.y) * .8, 2.2, dt); e.vx *= Math.exp(-1.3 * dt); e.x = lim(e.x + (e.vx + Math.sin(this.t * .9 + e.pt) * .12) * dt, -LX, LX); e.y += e.vy * dt; e.z = amortece(e.z, lim(e.z, -1.2, 1), 2, dt); e.rz.alvo = Math.sin(this.t * 1.1 + e.pt) * .09; return }
    e.vy -= (e.fogo > 0 ? -2 : GRAV) * dt; if (e.fogo > 0) { e.fogo -= dt; this.fx.solta('fogo', { x: e.x, y: e.y, z: e.z }, 2, { dir: [0, -1, 0] }) } e.x += e.vx * dt; e.y += e.vy * dt; if (Math.abs(e.x) > LX) { e.x = Math.sign(e.x) * LX; e.vx *= -.7 }
    if (e.vz) { e.z = Math.min(FRENTE, e.z + e.vz * dt); if (e.vy < 0 && e.y < 1.2) e.vz *= Math.exp(-4 * dt) } const q = this.pouso(e.x, e.y - Math.min(0, e.vy * dt), e.z); if (!e.vz || e.vy < 0) e.z = amortece(e.z, q.z, e.vz ? 5 : 9, dt); if (!gente && d.quica) e.rol -= e.vx * dt / d.r;
    if (e.y > q.y || e.vy > 0) return; const v = -e.vy; e.y = q.y; if (q.s && q.s.tipo === 'agua') return this.molha(e, q.s, v);
    if (!gente && d.quica && v > 1.7) { e.vy = v * d.quica; e.vx *= .86; e.esc.v -= Math.min(9, v * .9); if (v > 2.4) this.J.som(d.som || 'boing'); return } if (!gente && v > 5 && !e.nq) { e.nq = 1; e.vy = v * .26; e.vx *= .5; e.esc.v -= 5; this.J.som('pum'); return }
    e.vx = e.vy = e.vz = 0; e.z = q.z; e.est = 'solto'; this.fx.solta('poeira', { x: e.x, y: e.y + .06, z: e.z + .1 }, gente ? 7 : 3, { esc: gente ? 1 : .7 });
    if (!gente) { e.esc.v -= Math.min(5, 1.5 + v * .5); if (v > 1.5) this.J.som(d.t === 'bicho' ? 'fofo' : 'pum'); salva(); return }
    e.b.amassa(Math.min(9, 3 + v * .55)); this.J.som('pum'); if (q.s && ['senta', 'cama'].includes(q.s.tipo) && !(e.semSentar > 0)) { const a = this.assentos(e).filter(a => a.s === q.s).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0]; if (a) return this.senta(e, a) } if (q.s && q.s.tipo === 'pe') { if (q.s.px !== undefined && !this.ocupada(q.s, 0, e)) return this.senta(e, { s: q.s, i: 0, x: q.s.px, y: q.s.y, z: q.s.pz }); e.sup = q.s; e.vaga = 0 }
    if (v > 9) { this.J.voz(e.b, sorte(['uhu', 'ri', 'uau'])); e.b.sente('feliz', 1.2) } if (this.L.pisa && e.y < .1) this.L.pisa(e.x, e.z); this.abraco(e); salva();
  }
  abraco(e) { // chegou pertinho de alguém: abraço de olhar
    const o = this.gente.find(p => p !== e && p.est === 'solto' && Math.abs(p.x - e.x) < 1.15 && Math.abs(p.z - e.z) < .7 && Math.abs(p.y - e.y) < .2); if (!o) return false; const s = o.x > e.x ? 1 : -1; e.ladoV = s * .75; o.ladoV = -s * .75; e.ladoT = o.ladoT = 2.2; e.b.sente('amor', 1.8); o.b.sente('feliz', 1.8); o.b.faz('acena'); this.fx.solta('coracao', { x: (e.x + o.x) / 2, y: e.y + 1.5, z: e.z + .4 }, 5, { raio: .25 }); espera(.35, () => this.J.voz(o.b, 'oi')); return true
  }
  molha(e, s, v) { this.J.som('agua'); this.fx.solta('gota', { x: e.x, y: s.y + .15, z: e.z + .2 }, 16, { v: 3.6, raio: .3 }); this.fx.solta('anel', { x: e.x, y: s.y + .1, z: e.z }, 1, { s: .7 }); e.vx = e.vy = e.vz = 0; if (e.tipo === 'gente') { e.sup = s; e.vaga = 0; e.sx = e.x; e.sz = e.z; e.est = 'sup'; e.tr = null; this.J.voz(e.b, 'uhu'); e.b.sente('feliz', 1.6) } else { e.est = 'solto'; e.agua = s } salva() }
  passoCoisa(o, dt, mus, bat) {
    if (o.fim) return; const g = o.g; if (o.est === 'cai') this.queda(o, dt); o.rz.alvo = o.est === 'mao' || o.d.flutua ? o.rz.alvo : 0; o.rz.passo(dt); o.esc.passo(dt); const st = o.st; st.batida = bat; st.festa = mus ? 1 : 0; st.vy = o.vy; if (o.d.musica) st.ligado = mus; if (o.est !== 'mao') st.usando = 0;
    if (o.est === 'solto' && o.d.t === 'bicho' && !o.comido) this.bicho(o, dt); if (o.agua && o.est === 'solto') { o.y = o.agua.onda(o.x, o.z) - (o.d.boia ? .06 : o.d.h * .3); o.rz.x = Math.sin(this.t * 1.4 + o.pt) * .1 }
    if (o.d.mini) { const c = g.userData.corpo.scale, a = o.onde === 'cab' ? 1 : o.d.mini; if (c.x !== a) c.setScalar(Math.abs(c.x - a) < .004 ? a : amortece(c.x, a, 16, dt)) } // no chão é miudinho; na cabeça, do tamanho certo
    if (o.est === 'vest') this.segueDono(o); else { const e = lim(o.esc.x, .1, 1.6), l = 1 / Math.sqrt(Math.max(.3, e)); g.position.set(o.x, o.y + (o.d.quica ? o.d.r * (1 - 1) : 0), o.z); g.rotation.set(0, o.ry, o.rz.x); if (e < .9 && o.nasceu && o.t1 === undefined) g.scale.setScalar(e * o.tam); else { o.t1 = 1; g.scale.set(l * o.tam, e * o.tam, l * o.tam) } if (o.d.quica) { const c = g.userData.corpo; c.rotation.z = o.rol; c.position.set(Math.sin(o.rol) * o.d.h / 2, o.d.h / 2 - Math.cos(o.rol) * o.d.h / 2, 0) } }
    if (g.userData.anima) g.userData.anima(this.t, st, dt);
  }
  bicho(o, dt) { // passeia, segue quem está brincando e volta a olhar para a gente
    const d = o.d; o.pt -= dt; if (o.anda) {
      const a = o.anda, dx = a.x - o.x, dz = a.z - o.z, k = Math.hypot(dx, dz), v = (d.pulo ? 1.5 : d.lado ? .8 : o.agua ? .5 : .95) * dt; o.st.andando = 1; o.ry = amortece(o.ry, d.lado ? 0 : lim(Math.atan2(dx, dz), -1.45, 1.45), 9, dt); if (k < .06 || o.pt < -6) { o.anda = null; o.pt = entre(2, 6); o.st.andando = o.st.voando = 0; o.y = o.agua ? o.y : a.y } else { const nx = o.x + dx / k * v, nz = o.z + dz / k * v; if (!o.agua && this.preso(nx, nz)) o.anda = null; else { o.x = nx; o.z = nz } if (!o.agua) { o.st.voando = d.voa ? 1 : 0; const p = 1 - k / a.k; o.y = a.y + (d.voa ? Math.sin(p * Math.PI) * .7 : d.pulo ? Math.abs(Math.sin(this.t * 7)) * .22 : 0) } } return
    } o.ry = amortece(o.ry, 0, 3, dt); if (o.pt > 0) return; o.pt = entre(2.5, 7); if (o.y > .05 && !o.agua) return; const r = Math.random(); if (r < .18) { o.st.alegre = 1; espera(.7, () => o.st.alegre = 0); return } const s = r < .5 && this.ult && this.ult.est !== 'mao' ? this.ult : null, x = lim(s ? s.x + sorte([-.8, .8]) : o.x + entre(-1.8, 1.8), -10.6, 10.6), z = lim(s ? s.z + .25 : o.z + entre(-.7, .7), -1.2, 1.35); if (Math.abs(x - o.x) > 5) return; if (o.agua ? !o.agua.dentro(x, z) || x > o.agua.x1 - .4 : this.preso(x, z) || this.pouso(x, .05, z).y !== 0) return; o.anda = { x, y: o.agua ? o.y : 0, z, k: Math.max(.1, Math.hypot(x - o.x, z - o.z)) }; o.pt = 0;
  }
  camera(dt) {
    const M = this.M, solto = ![...this.dedos.values()].some(d => d.modo === 'cam'); this.folga = this.dedos.size ? 0 : (this.folga || 0) + dt; if (this.folga > 10 && this.ak > 1) this.ak = Math.max(1, amortece(this.ak, .98, .7, dt)); if (solto) { this.ax = this.lx(this.ax + this.vx * dt); this.vx *= Math.exp(-4.2 * dt) } this.ax = this.lx(this.ax); this.ay = this.ly(this.ay); const ox = this.cx; this.cx = amortece(this.cx, this.ax, 11, dt); this.cy = amortece(this.cy, this.ay, 11, dt); this.k = amortece(this.k, this.ak, 11, dt); this.vc = amortece(this.vc || 0, (this.cx - ox) / Math.max(dt, .004), 6, dt);
    const alt = 6.1 / this.k, i = this.L.incl || .285, d = alt / 2 / Math.tan(M.cam.fov * Math.PI / 360); M.cam.position.set(this.cx, this.cy + d * i, d * Math.sqrt(1 - i * i)); M.cam.up.set(0, 1, 0); M.cam.lookAt(this.cx * .97 + this.vc * .045, this.cy, 0); M.cam.updateMatrixWorld(); M.foco.set(this.cx, 1.5, 0); const w = Math.min(12, alt / 2 * M.w / M.h * 1.25 + 1.2); if (Math.abs((this.aw || 0) - w) > .3) { this.aw = w; M.alcance(w, 6.4) }
  }
  regras(dt) { // estrelas que dependem de gente
    const q = n => this.gente.some(n); if (this.id === 'casa') { if (q(p => p.est === 'sup' && !p.tr && p.sup.tipo === 'cama')) { this.zz += dt; if (this.zz > 1.3) this.J.estrela(0) } else this.zz = 0 } if (this.id === 'praia') { if (q(p => p.est === 'sup' && p.sup.tipo === 'agua')) { this.zz += dt; if (this.zz > 1) this.J.estrela(1) } else this.zz = 0 }
  }
}
