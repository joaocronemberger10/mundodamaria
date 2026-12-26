// O provador: a personagem num palquinho que gira e as opções com miniaturas de verdade.
import { THREE, TAU, GR, lim, amortece, tela, tom, malha, matTex, MAT, sorte, cCoracao, cEstrela } from './base.js';
import { Boneco, QTD, sorteia, completa } from './boneco.js';
import { PELE, CABCOR, CORES, OLHOCOR } from './roupas.js';
import { SVG } from './icones.js';

const ABAS = [
  ['rosto', [['pele', PELE], ['olho', 'rosto'], ['olhoCor', OLHOCOR], ['boca', 'rosto'], ['extra', 'rosto'], ['voz', 'voz']]],
  ['cabelo', [['cab', 'cabeca'], ['cabCor', CABCOR], ['ponta', ['', ...CABCOR]]]],
  ['blusa', [['blusa', 'tronco'], ['blusaCor', CORES], ['blusaCor2', CORES], ['estampa', 'peito']]],
  ['baixo', [['baixo', 'pernas'], ['baixoCor', CORES]]], ['sapato', [['sap', 'pes'], ['sapCor', CORES]]],
  ['chapeu', [['cabeca', 'cabeca'], ['cabecaCor', CORES]]], ['oculos', [['oculos', 'rosto'], ['oculosCor', CORES]]], ['costas', [['costas', 'costas'], ['costasCor', CORES]]]
], NOME = { rosto: 'Rosto', cabelo: 'Cabelo', blusa: 'Blusa', baixo: 'Saia e calça', sapato: 'Sapatos', chapeu: 'Enfeites', oculos: 'Óculos', costas: 'Asas e mochilas' };
const QUADRO = { rosto: { cy: 1.33, alt: 1.0 }, cabeca: { cy: 1.42, alt: 1.62 }, tronco: { cy: .66, alt: .92 }, peito: { cy: .68, alt: .56 }, pernas: { cy: .36, alt: .82 }, pes: { cy: .1, alt: .5, ry: .5, incl: .35 }, costas: { cy: .85, alt: 1.75, ry: 2.6 } };

export class Editor {
  constructor(J, M, T, raiz) {
    this.J = J; this.M = M; this.T = T; this.aberto = false; this.giro = 0; this.vg = 0; const g = this.g = new THREE.Group(); g.visible = false; M.cena.add(g); this.montaPalco(g);
    const e = this.ui = T.el('div', 'cam editor', '', raiz); this.pal = T.el('div', 'ped', '', e); T.fig('dado', T.bt('dado roxo fg', '', 'Surpresa', () => this.surpresa(), e)); T.bt('pronto verde', 'certo', 'Pronto', () => this.fecha(), e); this.bl = T.bt('lixo cinza', 'lixo', 'Apagar personagem', () => T.pergunta('Dizer tchau para este personagem?', () => { this.apagou = 1; this.fecha() }), e);
    const p = T.el('div', 'ficha', '', e); this.abas = T.el('div', 'abas', '', p); this.corpo = T.rola(T.el('div', 'corpo', '', p)); this.bt = ABAS.map(([id], i) => T.bt('aba', id, NOME[id], () => this.aba(i), this.abas)); this.man = null; this.fila = []; this.cache = new Map();
  }
  montaPalco(g) {
    const parede = matTex(tela(1024, 512, (x, W, H) => { const q = x.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#ff9fd0'); q.addColorStop(.55, '#ffc6e2'); q.addColorStop(1, '#ffe3ee'); x.fillStyle = q; x.fillRect(0, 0, W, H); const F = (f, k, X, Y, r) => { x.save(); x.translate(X, Y); x.rotate(r); x.beginPath(); for (let i = 0; i < 50; i++) { const p = f(i / 50); x[i ? 'lineTo' : 'moveTo'](p[0] * k, -p[1] * k) } x.fill(); x.restore() }; for (let j = 0; j < 6; j++) for (let i = 0; i < 13; i++) { x.fillStyle = 'rgba(255,255,255,.34)'; F((i + j) % 2 ? cCoracao(1) : cEstrela(1, .52), (i + j) % 2 ? 17 : 19, i * 82 + (j % 2 ? 41 : 0), j * 84 + 34, ((i * 7 + j * 3) % 5 - 2) * .14) } }), { roughness: .95 }); parede.proprio = true; const w = new THREE.Mesh(new THREE.PlaneGeometry(22, 9), parede); w.position.set(0, 3.6, -3.4); w.receiveShadow = true; g.add(w);
    const chao = matTex(tela(512, 512, x => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#fff4fa' : '#ffd9ea'; x.fillRect(i * 64, j * 64, 64, 64) } }, { rep: [5, 2.4] }), { roughness: .5 }); chao.proprio = true; const c = new THREE.Mesh(new THREE.PlaneGeometry(22, 9), chao); c.rotation.x = -Math.PI / 2; c.position.set(0, -.36, 1); c.receiveShadow = true; g.add(c);
    this.disco = new THREE.Group(); g.add(this.disco); this.disco.add(malha(P => { P.cil(1.02, 1.1, .2, { cor: '#ff6fb0', y: -.26, q: 60, bri: .35 }); P.cil(.84, .9, .16, { cor: '#ffffff', y: -.08, q: 60, bri: .3 }); P.cil(.74, .74, .02, { cor: '#ffe14d', y: .0, q: 50, bri: .3 }); P.cil(.68, .68, .02, { cor: '#fff3fa', y: .006, q: 50, bri: .4 }); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; P.esf(.055, { cor: i % 2 ? '#fff6c0' : '#ffffff', x: 1.06 * Math.sin(a), y: -.24, z: 1.06 * Math.cos(a), luz: .7, q: 10 }) } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; P.em({ x: .88 * Math.sin(a), y: -.08, z: .88 * Math.cos(a), ry: a }, q => q.coracao(.075, .03, { cor: '#ff4f9a' })) } }));
    g.add(malha(P => { ['#ff5f8f', '#ffd23f', '#5fd0f5', '#a77bff'].forEach((c, i) => P.anel(1.75 - i * .13, .072, { cor: c, y: .1, z: -1.5, arco: Math.PI, q: 60, bri: .35 })); for (const s of [-1, 1]) { P.nuvem(.5, { cor: '#ffffff', x: s * 1.62, y: -.05, z: -1.42, sy: .72, n: 24, bri: .95, luz: .08 }); P.nuvem(.32, { cor: '#ffffff', x: s * 1.18, y: -.18, z: -1.3, sy: .75, n: 18, bri: .95, luz: .08 }) } }, MAT.uni, true, true));
    this.voa = Array.from({ length: 7 }, (_, i) => { const m = malha(P => i % 2 ? P.coracao(.17, .08, { cor: '#ff4f9a', bri: .15 }) : P.estrela(.17, .07, { cor: '#ffe14d', bri: .2, luz: .1 }), MAT.uni, false, false); m.position.set([-1.5, 1.5, -2.3, 2.2, -1.1, 1.2, 0][i], [2.35, 2.5, 1.5, 1.4, 2.95, 3.0, 2.75][i], -1.6); g.add(m); return m });
  }
  abre(v, o, fim) { // o: { apaga: mostra a lixeira }
    this.v = completa(v); this.o = o || {}; this.fim = fim; this.apagou = 0; this.aberto = true; this.g.visible = true; if (this.b) this.b.solta(); const b = this.b = new Boneco(this.v); b.quieta = true; this.disco.add(b.g); this.giro = -.35; this.vg = 2.4; this.t = 0; this.man = new Boneco(this.v, { res: .6 }); this.man.quieta = true; this.man.som.visible = false; this.assenta(this.man); this.bl.style.display = this.o.apaga ? '' : 'none'; this.aba(this.o.aba || 0, true); b.faz('acena'); this.J.voz(b, 'oi');
  }
  assenta(b) { for (let i = 0; i < 40; i++) b.passo(.03) }
  fecha() { if (!this.aberto) return; this.aberto = false; const v = this.v; this.fila = []; this.fim && this.fim(this.apagou ? null : v) }
  limpa() { this.g.visible = false; if (this.b) { this.b.solta(); this.b = null } if (this.man) { this.man.solta(); this.man = null } this.corpo.innerHTML = '' }
  aba(i, calado) {
    this.ia = i; this.bt.forEach((b, k) => b.classList.toggle('aqui', k === i)); this.corpo.innerHTML = ''; this.corpo.scrollTop = 0; this.fila = []; if (!calado) this.J.som('toque'); const T = this.T; for (const [k, t] of ABAS[i][1]) {
      if (Array.isArray(t)) { const l = T.el('div', 'cores', '', this.corpo); t.forEach((c, n) => { const b = T.el('button', 'cor' + (c ? '' : ' nada'), '', l); b.type = 'button'; b.style.setProperty('--c', c || '#fff'); b.setAttribute('aria-label', 'Cor ' + (n + 1)); b.classList.toggle('aqui', this.v[k] === n); b.addEventListener('click', () => this.poe(k, n, l, b)) }); continue }
      const l = T.el('div', t === 'voz' ? 'opcoes vozes' : 'opcoes', '', this.corpo); for (let n = 0; n < QTD[k]; n++) { const b = T.el('button', 'op' + (this.v[k] === n ? ' aqui' : ''), t === 'voz' ? SVG.voz : '', l); b.type = 'button'; b.setAttribute('aria-label', NOME[ABAS[i][0]] + ' ' + (n + 1)); b.addEventListener('click', () => this.poe(k, n, l, b)); if (t !== 'voz') { const im = T.el('img', '', undefined, b); im.alt = ''; im.draggable = false; this.fila.push([k, n, t, im]) } }
    }
  }
  poe(k, n, l, b) {
    this.v = { ...this.v, [k]: n }; l.querySelectorAll('.aqui').forEach(e => e.classList.remove('aqui')); b.classList.add('aqui'); this.b.veste(this.v); this.b.amassa(3.5); if (k === 'voz') { this.J.voz(this.b, 'oi'); this.b.faz('acena'); return } this.J.som(k.endsWith('Cor') || k.endsWith('Cor2') || k === 'pele' || k === 'ponta' ? 'toque' : 'veste'); this.b.sente('feliz', .9); this.J.brilha(this.b); if (['costas'].includes(k)) this.vg = 7; else if (Math.random() < .3) this.b.faz(sorte(['pula', 'gira', 'palma'])); clearTimeout(this.tm); this.tm = setTimeout(() => this.refaz(k), 260);
  }
  refaz(k) { // as miniaturas acompanham as cores escolhidas
    if (!this.aberto || !/Cor2?$|pele|ponta/.test(k)) return; this.fila = []; const im = [...this.corpo.querySelectorAll('.op img')]; let j = 0; for (const [q, t] of ABAS[this.ia][1]) if (typeof t === 'string' && t !== 'voz') for (let n = 0; n < QTD[q]; n++) this.fila.push([q, n, t, im[j++]]);
  }
  surpresa() { const v = sorteia(), q = { ...v, voz: this.v.voz }; this.v = completa(q); this.b.veste(this.v); this.b.faz('gira'); this.b.sente('uau', 1.3); this.J.voz(this.b, 'uau'); this.J.som('magia'); this.J.brilha(this.b, 26); this.aba(this.ia, true) }
  miniatura() { // uma por quadro, para não travar
    const f = this.fila.shift(); if (!f || !this.man) return; const [k, n, t, im] = f, v = { ...this.v, [k]: n }; if (t === 'rosto' && k !== 'oculos') { v.oculos = 0 } if (['rosto'].includes(t) || k === 'cab') { v.cabeca = 0 } if (t === 'tronco' || t === 'peito') v.costas = 0; if (k === 'extra' || k === 'boca' || k === 'olho') v.extra = k === 'extra' ? n : 0; const ch = t + JSON.stringify(v); let u = this.cache.get(ch); if (!u) { this.man.veste(v); this.man.pisca = 99; this.man.piscaT = 0; this.man.passo(.016); u = this.M.retrato(this.man.g, { w: 144, ...QUADRO[t] }).toDataURL(); if (this.cache.size > 260) this.cache.clear(); this.cache.set(ch, u) } im.src = u; im.classList.add('ok');
  }
  arrasta(dx) { this.vg = dx * 60 * .012; this.giro += dx * .012; this.preso = 1 } soltou() { this.preso = 0 }
  passo(dt) {
    if (!this.b) return; this.t += dt; if (!this.preso) { this.giro += this.vg * dt; this.vg = amortece(this.vg, 0, 2.2, dt); if (Math.abs(this.vg) < .5) { const a = Math.atan2(Math.sin(this.giro), Math.cos(this.giro)); this.giro += -a * Math.min(1, dt * .9) } } else this.vg *= Math.exp(-dt * 6); this.disco.rotation.y = this.giro; this.b.passo(dt); this.voa.forEach((m, i) => { m.position.y += Math.sin(this.t * 1.3 + i * 2) * dt * .1; m.rotation.y = Math.sin(this.t * .9 + i) * .7; m.rotation.z = Math.sin(this.t * .7 + i * 2) * .2 });
    const M = this.M, alt = 3.15, cy = 1.12, larg = alt * M.w / M.h, dx = larg * (.5 - this.J.centro()), i = .1, d = alt / 2 / Math.tan(M.cam.fov * GR / 2); M.cam.position.set(dx, cy + d * i, d * Math.sqrt(1 - i * i)); M.cam.lookAt(dx, cy, 0); M.cam.updateMatrixWorld(); M.foco.set(0, 1, 0); M.alcance(larg / 2 + 1, 3.4); if (this.fila.length) this.miniatura();
  }
}
