// Mundo da Maria: liga tudo. Planeta-mapa -> lugar -> provador, um laço só, tudo salvo no aparelho.
import { THREE, U, anima, espera, curva, passoFilmes, paraFilmes, lim, mix, amortece, sorte, descarta } from './base.js';
import { Motor } from './motor.js';
import { Efeitos } from './efeitos.js';
import { Planeta, LUGARES } from './planeta.js';
import { letreiro3D } from './letras.js';
import { Boneco, sorteia, QTD } from './boneco.js';
import { Mundo } from './mundo.js';
import { Editor } from './editor.js';
import { fazTela } from './tela.js';
import { figura } from './icones.js';
import { S, carrega, lugar, salva, salvaJa, aoSalvar, album, guardaFoto } from './salvo.js';
import * as som from './audio.js';

const $ = id => document.getElementById(id), jogo = $('jogo'), tela = $('c'), medidas = $('medidas'), IDS = LUGARES.map(l => l.id), dorme = ms => new Promise(r => setTimeout(r, ms)), quadros = n => new Promise(r => { const f = () => n-- > 0 ? requestAnimationFrame(f) : r(); f() });
const TEC = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }, teclas = new Set();
let M, fx, P, letra, mundo, ed, T, modo = '', volta = null, ocupado = false, em = false, topo = 0, ant = 0, tMapa = 0, tDica = 0, alt = 8.2, cy = 1.5, altA = 8.2, cyA = 1.5, tio = null, dedoMapa = null, dedoEd = null; const trab = [], _v = new THREE.Vector3(), _n = new THREE.Vector3();

/* ---------- a ponte entre os cenários e o jogo ---------- */
const J = {
  W: 0, H: 0, seg: { l: 0, r: 0, t: 0, b: 0 }, local: e => em ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY - topo }, naTela: p => { _n.copy(p).project(M.cam); return { x: (_n.x + 1) / 2 * M.w, y: (1 - _n.y) / 2 * M.h } }, u: 1, centro: () => (J.seg.l + J.W * .47 - J.seg.r * .5 - 14 * J.u) / 2 / J.W,
  estado: id => lugar(id).v, salva, som: n => som.toca(n), efeito: (t, p, n, o) => fx.solta(t, p, n, o), nasce: (...a) => mundo.nasce(...a), clima: (n, d) => M.clima(n, d), anima, curva, depois: espera, ponto(x, y, z, c, i) { M.ponto.position.set(x, y, z); M.ponto.color.set(c); M.ponto.intensity = i },
  quem: s => mundo.gente.filter(p => p.sup === s && p.est === 'sup' && !p.tr).map(p => ({ b: p.b, vaga: p.vaga || 0 })), gente: () => mundo.gente.map(p => p.b), principal: () => mundo.principal().b, voz(b, n) { const d = som.voz(n, b.v.voz); if (n !== 'tio') b.fala(d ? Math.min(d, 1.4) : .5); return d },
  semChapeu(b, s) { mundo.semChapeu(b.p, s) }, musica: () => som.tocando(), radio() { som.musica(!som.tocando()) }, balada(v) { if (!!v !== som.tocando()) som.musica(!!v) }, batida: () => som.batida(), nota: f => som.tecla(f), cabeloNovo(b) { mundo.cabelo(b.p, { cab: (b.v.cab + 1 + Math.floor(Math.random() * (QTD.cab - 2))) % (QTD.cab - 1), cabCor: Math.floor(Math.random() * QTD.cabCor), ponta: Math.random() < .5 ? 1 + Math.floor(Math.random() * QTD.cabCor) : 0 }) },
  foto: () => album()[album().length - 1], verFoto() { if (!T.foto()) { J.fotografa() } }, fotoMudou() { mundo.L && mundo.L.fotoNova && mundo.L.fotoNova() },
  editar(b, fim) { abreEditor(b.p.pid, { deLugar: 1 }, fim) },
  /* vindo do mundo */
  pegou() { S.dica = 1; T.dica(null); T.fechaBolsa() }, mudouEu() { T.poeEu() }, andou() { if (!S.anda) { S.anda = 1; tDica = -6; salva() } },
  pula() { if (modo !== 'lugar' || ocupado || T.aberto()) return; const p = mundo.ult || mundo.principal(); if (p) mundo.pula(p); J.andou() }, levando(d) { if (d.e.tipo === 'coisa') T.brilhaBolsa(T.naBolsa(d.x, d.y)) }, tocou(p) { T.vista(p) }, naBolsa(x, y) { T.brilhaBolsa(false); return T.naBolsa(x, y) },
  guardaNaBolsa(o) { if (S.bolsa.length >= 10) { som.toca('fecha'); return mundo.cai(o, 1.5, 5) } S.bolsa.push(o.id); som.toca('guarda'); mundo.some(o, null); T.pulaBolsa(); salva() },
  tiraDaBolsa(i, e) { const id = S.bolsa.splice(i, 1)[0]; if (!id) return; T.conta(); const p = J.local(e), q = mundo.emZ(p.x, p.y, .6), o = mundo.nasce(id, { x: q.x, y: Math.max(.2, q.y), z: .6 }); if (!o) return; o.est = 'solto'; const d = { id: e.pointerId, x: p.x, y: p.y, x0: p.x, y0: p.y, t: 0, modo: 'quase', e: o }; mundo.dedos.set(e.pointerId, d); mundo.pega(d); salva() },
  comeu(p) { if (mundo.id !== 'casa') return; const v = lugar('casa').v; v.comeu = (v.comeu || 0) + 1; if (v.comeu >= 3) J.estrela(1) },
  estrela(i) { // missão cumprida
    const L = mundo.L; if (!L || modo !== 'lugar') return; const est = lugar(L.id).est; if (est[i]) return; est[i] = 1; salvaJa(); som.toca('estrela'); mundo.gente.forEach(p => { if (p.est === 'solto') p.b.faz('comemora'); p.b.sente('feliz', 2) }); fx.solta('confete', { x: mundo.cx, y: 4.6, z: 1 }, 40, { v: 4.5, raio: 2.4 }); T.estrela(i, L.estrelas[i].d, est); const todas = est.every(Boolean); if (!todas) return;
    espera(2.7, () => { if (mundo.L !== L) return; som.toca('vitoria'); for (let k = 0; k < 4; k++) espera(k * .28, () => fx.solta(sorte(['confete', 'estrela']), { x: mundo.cx + (k - 1.5) * 2.4, y: 3.6, z: 1 }, 26, { v: 5.5 })); mundo.gente.forEach(p => { p.b.sente('amor', 2.4); if (p.est === 'solto') p.b.faz('comemora', 2.2) }); espera(1.25, () => J.tio()); espera(8, premio) });
  },
  tio() { // as 3 estrelas do lugar: a personagem lembra do tio
    if (!mundo.L) return; const p = mundo.principal(), cama = p.est === 'sup' && p.sup.tipo === 'cama'; if (cama) { p.sup = p.tr = null; mundo.cai(p, 0, 7); p.vz = 2.7; som.toca('boing'); p.b.sente('uau', 1) } const perto = mundo.ak < 1.18; mundo.ax = mundo.lx(p.x); mundo.ak = Math.max(mundo.ak, 1.18); mundo.ay = mundo.ly(1.9); espera(cama ? 1.15 : .35, () => { if (!mundo.gente.includes(p)) return; tio = { p, t: 5.4, h: 0, perto }; const d = som.voz('tio', p.b.v.voz) || 1.9; T.balao(true); p.b.fala(d); p.b.sente('amor', 5); p.b.olhaPara(M.cam.position, 5); if (p.b.pose === 'pe') p.b.faz('acena', 2.6) });
  },
  placa() { const L = mundo.L, e = lugar(L.id).est; T.missoes(L, e) }, arruma() { const id = mundo.id; troca(() => { mundo.fecha(); const s = lugar(id); delete s.obj; s.v = {}; s.gente = {}; mundo.abre(id, S.ultima); T.placa(s.est) }, 'p' + IDS.indexOf(id), () => mundo.entra()) },
  fotografa() { // clique! guarda uma foto pequena só neste aparelho
    if (modo !== 'lugar') return; som.toca('foto'); mundo.gente.forEach(p => { p.b.sente('feliz', 1.5); p.b.olhaPara(M.cam.position, 1.5) }); espera(.35, () => { const marcas = mundo.marcas.map(m => [m.a.visible, m.s.visible]); mundo.marcas.forEach(m => m.a.visible = m.s.visible = false); M.quadro(0); const c = document.createElement('canvas'), h = 330; c.width = Math.min(560, Math.round(h * M.w / M.h)); c.height = h; const a = tela.width / tela.height, b = c.width / c.height, w = a > b ? tela.height * b : tela.width; c.getContext('2d').drawImage(tela, (tela.width - w) / 2, 0, w, tela.height, 0, 0, c.width, h); mundo.marcas.forEach((m, i) => [m.a.visible, m.s.visible] = marcas[i]); T.flash(); try { guardaFoto(c.toDataURL('image/jpeg', .82)) } catch { /* sem foto, sem problema */ } J.fotoMudou(); espera(.45, () => { T.foto(); som.toca('brilho') }) });
  },
  /* botões */
  comeca() { if (modo !== 'inicio') return; som.toca('magia'); letra.userData.pula(); P.quem.faz('comemora'); J.voz(P.quem, 'uhu'); espera(.5, () => irMapa()) }, mudo() { S.mudo = S.mudo ? 0 : 1; som.silencia(!!S.mudo); T.som(); salva() }, mapa: () => troca(() => { mundo.fecha(); noMapa(IDS.indexOf(J.ult || 'casa')) }, 'p' + IDS.indexOf(mundo.id)),
  entrar(i) { if (ocupado || modo !== 'mapa') return; ocupado = true; som.toca('gira'); P.vai(i, 1.5, () => { ocupado = false; P.quem.faz('pula'); J.voz(P.quem, 'uhu'); altA = 3.4; cyA = 1.5; entra(IDS[i]) }) },
  escolhe(pid) { if (modo === 'lugar') { mundo.foi(mundo.traz(pid)); S.ultima = pid; T.poeEu(); salva(); return } S.ultima = pid; P.veste(S.gente[pid].v); P.quem.faz('comemora'); J.voz(P.quem, 'uhu'); som.toca('chega'); brilhaEm(P.quem, 18); T.poeEu(); salva() },
  editarAtual() { const p = T.vp || mundo.ult; if (p) abreEditor(p.pid, {}) }, editarPid(pid) { abreEditor(pid, {}) }, criaPid() { const id = 'p' + S.prox++; abreEditor(id, { novo: { ...sorteia(), oculos: 0, costas: 0, extra: 0 } }) }, brilha: (b, n) => brilhaEm(b, n || 7),
  /* figurinhas dos botões, uma por quadro */
  figs: new Map(), figura(id) { if (!J.figs.has(id)) J.figs.set(id, new Promise(r => trab.push(() => { const f = figura(id); if (!f) return r(''); const u = M.retrato(f[0], f[1]).toDataURL(); descarta(f[0]); r(u) }))); return J.figs.get(id) },
  caras: new Map(), retrato(v) { const k = JSON.stringify(v); if (!J.caras.has(k)) { if (J.caras.size > 40) J.caras.clear(); J.caras.set(k, new Promise(r => trab.push(() => { const b = new Boneco(v, { res: .6 }); b.quieta = true; b.som.visible = false; for (let i = 0; i < 30; i++) b.passo(.03); b.sente('feliz', 9); b.passo(.03); const u = M.retrato(b.g, { cy: 1.4, alt: 1.72, ry: .16 }).toDataURL(); b.solta(); r(u) }))) } return J.caras.get(k) }
};
function premio() { if (S.premio || ocupado || !IDS.every(l => lugar(l).est.every(Boolean))) return; S.premio = 1; for (const k of ['unicornio', 'coroa']) if (S.bolsa.length < 10) S.bolsa.push(k); T.pulaBolsa(); som.toca('vitoria'); T.premio(); salvaJa() }
function brilhaEm(b, n) { b.tronco.getWorldPosition(_v); const p = { x: _v.x, y: _v.y + .3, z: _v.z + .5 }; fx.solta('brilho', p, n, { raio: .6 }); fx.solta('estrela', p, n >> 1, { raio: .5 }) }

/* ---------- trocar de tela ---------- */
function poeModo(m) { modo = m; T.modo(m); const map = m === 'inicio' || m === 'mapa'; P.g.visible = P.ceu.visible = map; letra.visible = map && letra.escala > .01; mundo.g.visible = m === 'lugar'; ed.g.visible = m === 'editor'; if (m !== 'lugar') T.balao(false) }
async function troca(fn, ic, depois) { if (ocupado) return; ocupado = true; T.nuvens(true, ic); som.toca('nuvem'); await dorme(620); await quadros(2); try { fn(); M.quadro(0); await quadros(2); M.quadro(.016) } finally { await quadros(2); T.nuvens(false); ocupado = false } som.toca('nuvem'); await dorme(260); depois && depois() }
function noMapa(i) { paraFilmes(); fx.limpa(); M.clima('dia', 0); J.ponto(0, 0, 0, '#ffffff', 0); P.ang = i * Math.PI * .4; P.vel = 0; P.indo = 0; P.veste(S.gente[S.ultima].v); T.atualizaMapa(); T.at = -1; alt = altA = 6.7; cy = cyA = 1.22; poeModo('mapa'); tMapa = 0; som.ambiente('mapa'); espera(2, premio) }
function irMapa() { T.atualizaMapa(); T.at = -1; poeModo('mapa'); altA = 6.7; cyA = 1.22; tMapa = 0; som.ambiente('mapa'); anima(.45, k => { letra.escala = 1 - k * .5; letra.sobe = k * 3.4 }, curva.entra, () => { letra.visible = false }) }
function entra(id) { J.ult = id; troca(() => { paraFilmes(); mundo.abre(id); lugar(id).visto = 1; T.placa(lugar(id).est); T.poeEu(); T.conta(); poeModo('lugar'); tDica = 0; som.ambiente({ praia: 'mar', feira: 'passaro' }[id]) }, 'p' + IDS.indexOf(id), () => mundo.L && mundo.entra()) }
function abreEditor(pid, o, fim) {
  if (ocupado) return; const g = S.gente[pid], v = o.novo || (g && g.v); if (!v) return; const de = modo; volta = de; troca(() => { const clima = M.nomeClima, pi = M.ponto.intensity; ed.luz = [clima, pi]; M.ponto.intensity = 0; M.clima('provador', 0); fx.limpa(); mundo.dedos.clear(); poeModo('editor'); ed.abre(v, { apaga: !o.novo && pid !== 'p1' && S.ordem.length > 1 }, n => {
    troca(() => { ed.limpa(); M.clima(ed.luz[0], 0); M.ponto.intensity = ed.luz[1]; fx.limpa(); if (n) { if (g) g.v = n; else { S.gente[pid] = { v: n, lug: IDS.includes(mundo.id) && de === 'lugar' ? mundo.id : 'casa' }; S.ordem.push(pid) } S.ultima = pid } else if (g) { mundo.L && mundo.tira(pid); S.ordem = S.ordem.filter(k => k !== pid); delete S.gente[pid]; for (const l in S.lug) if (S.lug[l].gente) delete S.lug[l].gente[pid]; if (S.ultima === pid) S.ultima = mundo.ult ? mundo.ult.pid : S.ordem[0] } if (de === 'lugar') { const q = mundo.gente.find(p => p.pid === pid); if (q && n) { q.b.veste(n); if (q.cab) mundo.chapeu(q); mundo.ult = q } mundo.L && mundo.L.aplica && !o.deLugar && mundo.L.aplica(0) } else { P.veste(S.gente[S.ultima].v); T.atualizaMapa(); T.at = -1; if (de === 'inicio') letra.visible = true } poeModo(de); T.poeEu(); salvaJa() }, undefined, () => { if (de === 'lugar' && n) { const q = mundo.gente.find(p => p.pid === pid) || mundo.traz(pid); q.b.faz('gira'); q.b.sente('uau', 1.6); J.voz(q.b, 'uau'); brilhaEm(q.b, 16) } else if (n) { P.quem.faz('comemora'); J.voz(P.quem, 'uhu'); brilhaEm(P.quem, 14) } fim && fim() });
  }) }, undefined);
}

/* ---------- tamanho: sempre deitado, mesmo com o celular em pé (no computador, janela alta deixa o jogo no meio) ---------- */
function mede() {
  const w = innerWidth, h = innerHeight, alta = h > w * 1.02; em = alta && matchMedia('(pointer: coarse)').matches; const meio = alta && !em, H = meio ? Math.round(w * .62) : h; topo = meio ? Math.round((h - H) / 2) : 0; jogo.classList.toggle('meio', meio); J.W = em ? h : w; J.H = em ? w : H; const cs = getComputedStyle(medidas), q = n => parseFloat(cs['padding' + n]) || 0; J.seg = em ? { l: q('Top'), r: q('Bottom'), t: q('Right'), b: q('Left') } : { l: q('Left'), r: q('Right'), t: q('Top'), b: q('Bottom') };
  const s = jogo.style, u = lim(Math.min(J.H / 390, J.W / 790), meio ? .42 : .66, 1.75); s.width = J.W + 'px'; s.height = J.H + 'px'; s.transform = em ? `translate(${w}px,0) rotate(90deg)` : topo ? `translate(0,${topo}px)` : 'none'; J.u = u; s.setProperty('--u', u.toFixed(3) + 'px'); for (const k of 'lrtb') s.setProperty('--s' + k, J.seg[k] + 'px'); M.tamanho(J.W, J.H); mundo && (mundo.aw = 0);
}

/* ---------- dedos ---------- */
function toques() {
  const acorda = () => { som.iniciar(); if (S.mudo) som.silencia(true) }; for (const n of ['pointerdown', 'pointerup', 'touchend', 'click']) addEventListener(n, acorda, { capture: true, passive: true });
  tela.addEventListener('pointerdown', e => {
    e.preventDefault(); if (ocupado) return; const p = J.local(e); T.fechaBolsa(); if (modo === 'inicio' || modo === 'mapa') { if (!dedoMapa) dedoMapa = { id: e.pointerId, x: p.x, y: p.y, x0: p.x, y0: p.y, m: 0 } } else if (modo === 'lugar') mundo.baixo(e.pointerId, p.x, p.y); else if (modo === 'editor' && !dedoEd) dedoEd = { id: e.pointerId, x: p.x, x0: p.x };
  });
  addEventListener('pointermove', e => { const p = J.local(e); if (dedoMapa && e.pointerId === dedoMapa.id) { const d = dedoMapa, dx = p.x - d.x; d.x = p.x; if (Math.abs(p.x - d.x0) > 9) d.m = 1; if (d.m) P.puxa(dx / M.h * alt * 1.05) } else if (dedoEd && e.pointerId === dedoEd.id) { ed.arrasta(p.x - dedoEd.x); dedoEd.x = p.x } else if (modo === 'lugar') mundo.move(e.pointerId, p.x, p.y) });
  const sobe = (e, c) => {
    const p = J.local(e); if (dedoMapa && e.pointerId === dedoMapa.id) { const d = dedoMapa; dedoMapa = null; P.solta(); if (d.m || c || ocupado) return; mundo.raioT.setFromCamera({ x: p.x / M.w * 2 - 1, y: 1 - p.y / M.h * 2 }, M.cam); const q = P.pega(mundo.raioT.ray); if (q === 'eu') { P.quem.faz(sorte(['pula', 'acena', 'gira', 'ri', 'palma'])); J.voz(P.quem, sorte(['oi', 'uhu', 'la', 'ri'])); brilhaEm(P.quem, 5) } else if (modo === 'inicio') J.comeca(); else if (q >= 0) J.entrar(q) }
    else if (dedoEd && e.pointerId === dedoEd.id) { const t = Math.abs(p.x - dedoEd.x0) < 8; dedoEd = null; ed.soltou(); if (t && ed.b) { ed.b.faz(sorte(['pula', 'acena', 'ri', 'palma', 'gira'])); J.voz(ed.b, sorte(['oi', 'uhu', 'la', 'ri'])) } } else if (mundo.dedos.has(e.pointerId)) mundo.cima(e.pointerId, p.x, p.y, c);
  }; addEventListener('pointerup', e => sobe(e, false)); addEventListener('pointercancel', e => sobe(e, true));
  addEventListener('keydown', e => { if (modo !== 'lugar' || T.aberto()) return; if (TEC[e.code]) { e.preventDefault(); if (!teclas.has(e.code)) J.andou(); teclas.add(e.code) } else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) J.pula() } }); addEventListener('keyup', e => { teclas.delete(e.code); if (e.code === 'Space' && modo === 'lugar') e.preventDefault() }); addEventListener('blur', () => teclas.clear()); // setas ou WASD andam, espaço pula
  for (const n of ['contextmenu', 'gesturestart', 'dblclick', 'selectstart', 'dragstart']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { teclas.clear(); T.soltaDir(); salvaJa(); som.dorme(); M.r.setAnimationLoop(null) } else { ant = 0; M.r.setAnimationLoop(quadro); som.acorda(); if (modo === 'mapa') som.ambiente('mapa'); if (modo === 'lugar') som.ambiente({ praia: 'mar', feira: 'passaro' }[mundo.id]) } }); addEventListener('pagehide', salvaJa); addEventListener('resize', mede); addEventListener('orientationchange', () => setTimeout(mede, 250)); tela.addEventListener('webglcontextlost', e => { e.preventDefault(); salvaJa() }); tela.addEventListener('webglcontextrestored', () => location.reload());
}

function direcao() { if (T.dir.on) return T.dir; let x = 0, y = 0; for (const k of teclas) { x += TEC[k][0]; y += TEC[k][1] } const n = Math.hypot(x, y); return n ? { x: x / n, y: y / n } : null }

/* ---------- o laço ---------- */
function quadro(t) {
  const real = ant ? (t - ant) / 1000 : 1 / 60; ant = t; const dt = Math.min(.05, Math.max(.001, real)); U.t.value += dt; passoFilmes(dt); passa(dt); fx.passo(dt, M.h * M.pr); if (trab.length && !(modo === 'lugar' && mundo.dedos.size)) trab.shift()(); M.quadro(dt); if (!ocupado) M.mede(real);
}
function passa(dt) {
  if (modo === 'inicio' || modo === 'mapa') {
    tMapa += dt; P.passo(dt); alt = amortece(alt, altA, 3.2, dt); cy = amortece(cy, cyA, 3.2, dt); const c = M.cam, k = Math.max(1, 1.42 / (M.w / M.h)), a = alt * k, i = .13, d = a / 2 / Math.tan(c.fov * Math.PI / 360), dx = Math.sin(tMapa * .35) * .12; c.position.set(dx, cy + d * i, d * Math.sqrt(1 - i * i)); c.lookAt(0, cy, 0); c.updateMatrixWorld(); M.foco.set(0, .6, 0); M.alcance(Math.min(8, a / 2 * M.w / M.h + .6), 5.2); if (letra.visible) { letra.userData.passo(U.t.value, dt); letra.scale.setScalar(Math.max(.001, .74 * letra.escala)); letra.position.y = 3.02 + letra.sobe }
    if (Math.abs(P.vel) > .4) { P.cp = (P.cp || 0) - dt * lim(Math.abs(P.vel), .6, 2); if (P.cp < 0) { P.cp = .24; som.toca('corre') } } if (modo === 'mapa') T.rotulos(P);
  } else if (modo === 'lugar') {
    const d = T.aberto() ? null : direcao(); mundo.dir = d; mundo.dirOn = !!d; mundo.passo(dt); if (T.vp) { const p = T.vp; if (mundo.gente.includes(p) && p.est !== 'mao') { p.b.cab.getWorldPosition(_v); _v.x += .78; _v.y += .42; T.poeVista(J.naTela(_v)) } else T.vp = null } if (!S.dica || !S.anda) { tDica += dt; const p = mundo.ult, livre = tDica > 3 && !T.aberto() && !tio; if (livre && !S.anda) T.dica(T.ondeDir(), 'dir'); else if (livre && !S.dica && p && p.est !== 'mao') { p.b.tronco.getWorldPosition(_v); T.dica(J.naTela(_v)) } else T.dica(null) }
    if (tio) { tio.t -= dt; tio.h -= dt; const b = tio.p.b; if (tio.t <= 0 || !mundo.gente.includes(tio.p)) { if (tio.perto && mundo.ak === 1.18) mundo.ak = 1; tio = null; T.balao(false) } else { b.cab.getWorldPosition(_v); _v.y += (b.cabelo.topo + (tio.p.cab ? .35 : .12)) * .95; T.poeBalao(J.naTela(_v)); if (tio.h < 0) { tio.h = .5; fx.solta('coracao', { x: _v.x, y: _v.y - .3, z: _v.z + .3 }, 2, { raio: .5 }) } } }
  } else if (modo === 'editor') ed.passo(dt);
}

/* ---------- começar ---------- */
async function inicia() {
  carrega(); if (document.fonts && document.fonts.load) document.fonts.load('700 20px Fredoka').catch(() => { }); await quadros(2);
  M = new Motor(tela); fx = new Efeitos(520); M.cena.add(fx.pts); P = new Planeta(J, S.gente[S.ultima].v); M.cena.add(P.g, P.ceu); letra = letreiro3D(); letra.escala = 1; letra.sobe = 0; letra.position.set(0, 3.2, 1.2); M.cena.add(letra); mundo = new Mundo(J, M, fx); T = fazTela(J, $('ui')); ed = new Editor(J, M, T, $('ui')); aoSalvar(() => mundo.guarda()); mede(); toques(); M.clima('dia', 0); T.atualizaMapa(); poeModo('inicio'); P.ang = Math.PI * .4 * Math.max(0, IDS.indexOf(S.gente[S.ultima].lug)); M.quadro(0); M.r.setAnimationLoop(quadro);
  await quadros(3); $('abertura').classList.add('sai'); letra.userData.entra(); setTimeout(() => $('abertura').remove(), 700); if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => { });
}
function semGL(e) { console.error(e); $('abertura').classList.add('erro'); $('abertura').querySelector('p').textContent = 'Este aparelho não conseguiu abrir o jogo em 3D. Tente atualizar o navegador.' }
inicia().then(() => { if (location.hash === '#teste') window.JOGO = { J, M, fx, P, get mundo() { return mundo }, ed, T, get S() { return S }, avanca(s) { for (let k = Math.round(s * 30); k-- > 0;) { const dt = 1 / 30; U.t.value += dt; passoFilmes(dt); passa(dt); fx.passo(dt, M.h * M.pr) } }, laco(v) { ant = 0; M.r.setAnimationLoop(v ? quadro : null) }, get modo() { return modo }, get ocupado() { return ocupado }, letra, som } }).catch(semGL);
