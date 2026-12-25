// Câmera, luz e desenho na tela. Ajusta a qualidade sozinho se o celular não acompanhar.
import { THREE, U, cor, mix, lim, estudio } from './base.js';

export const CLIMAS = {
  dia: { sol: '#fff1d6', solF: 2.5, ceu: '#d6ecff', chao: '#ffd8c4', hemi: 1.15, contra: '#ffd0e6', contraF: .8, fundo: '#a9dcff', env: .42, rim: .42, dir: [-4.5, 9, 7.5] },
  interior: { sol: '#ffeed8', solF: 2.25, ceu: '#fff4ec', chao: '#ffcfc0', hemi: 1.3, contra: '#ffc9e4', contraF: .7, fundo: '#ffd9e6', env: .45, rim: .42, dir: [-4, 8.5, 8] },
  noite: { sol: '#9db4ff', solF: 1.15, ceu: '#7f8fe0', chao: '#6d4a86', hemi: .95, contra: '#ff9be0', contraF: .9, fundo: '#28306e', env: .3, rim: .6, dir: [4, 9, 6] },
  poente: { sol: '#ffb070', solF: 2.6, ceu: '#ffc7d6', chao: '#c98ab8', hemi: 1.05, contra: '#ff8fc0', contraF: 1.1, fundo: '#ffb199', env: .4, rim: .55, dir: [6.5, 5.2, 6] },
  palco: { sol: '#fff0e0', solF: 1.75, ceu: '#d9c6ff', chao: '#a45a9a', hemi: .95, contra: '#ff8fe0', contraF: 1.5, fundo: '#3a2468', env: .36, rim: .7, dir: [-3, 9, 8] },
  provador: { sol: '#fff2e2', solF: 2.4, ceu: '#fff', chao: '#ffcfe2', hemi: 1.25, contra: '#ffc2f0', contraF: 1.2, fundo: '#ffc4dd', env: .5, rim: .5, dir: [-4, 7, 8] }
};
const N = ['solF', 'hemi', 'contraF', 'env', 'rim'], C1 = ['sol', 'ceu', 'chao', 'contra', 'fundo'];
export class Motor {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.cena = new THREE.Scene(); this.cena.environment = estudio(r); this.cena.background = new THREE.Color('#ffd9e6'); this.cam = new THREE.PerspectiveCamera(27, 2, .5, 120);
    this.sol = new THREE.DirectionalLight('#fff', 2); this.sol.castShadow = true; const s = this.sol.shadow; s.mapSize.set(2048, 2048); s.camera.near = 1; s.camera.far = 32; s.bias = -.0006; s.normalBias = .028; s.radius = 3.2; this.alcance(9, 6);
    this.hemi = new THREE.HemisphereLight('#fff', '#fcc', 1); this.contra = new THREE.DirectionalLight('#fff', 1); this.contra.position.set(3, 4, -7); this.ponto = new THREE.PointLight('#ffd9a0', 0, 7, 1.6); this.cena.add(this.sol, this.sol.target, this.hemi, this.contra, this.ponto); // o ponto é a luz de abajur, forno, neon...
    this.foco = new THREE.Vector3(); this.nivel = 0; this.lento = 0; this.ms = 16; this.agora = {}; this.clima('interior', 0);
  }
  alcance(w, h) { const c = this.sol.shadow.camera; c.left = -w; c.right = w; c.top = h; c.bottom = -h; c.updateProjectionMatrix() }
  tamanho(w, h) { this.w = w; this.h = h; this.pr = Math.min(window.devicePixelRatio || 1, [2, 1.6, 1.25, 1][this.nivel]); this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix() }
  clima(nome, dur = 1) { const a = CLIMAS[nome] || nome, d = {}; for (const k of N) d[k] = [this.agora[k] ?? a[k], a[k]]; for (const k of C1) d[k] = [(this.agora[k] || cor(a[k])).clone(), cor(a[k])]; d.dir = [(this.agora.dir || new THREE.Vector3(...a.dir)).clone(), new THREE.Vector3(...a.dir)]; this.tr = { d, t: 0, dur: dur || .0001 }; this.nomeClima = nome; this.luz(0) }
  luz(dt) {
    const T = this.tr; if (!T) return; T.t = Math.min(1, T.t + dt / T.dur); if (T.dur < .001) T.t = 1; const k = T.t * T.t * (3 - 2 * T.t), a = this.agora; for (const n of N) a[n] = mix(T.d[n][0], T.d[n][1], k); for (const n of C1) a[n] = (a[n] || new THREE.Color()).copy(T.d[n][0]).lerp(T.d[n][1], k); a.dir = (a.dir || new THREE.Vector3()).copy(T.d.dir[0]).lerp(T.d.dir[1], k);
    if (T.t >= 1) this.tr = null; this.poeLuz()
  }
  poeLuz() {
    const a = this.agora; this.sol.color.copy(a.sol); this.sol.intensity = a.solF; this.hemi.color.copy(a.ceu); this.hemi.groundColor.copy(a.chao); this.hemi.intensity = a.hemi; this.contra.color.copy(a.contra); this.contra.intensity = a.contraF; this.cena.environmentIntensity = a.env; U.rimF.value = a.rim; U.rim.value.copy(a.contra).lerp(cor('#ffffff'), .55); if (this.cena.background) this.cena.background.copy(a.fundo);
  }
  poeSol() { const d = this.agora.dir; this.sol.target.position.copy(this.foco); this.sol.position.copy(this.foco).add(d).addScaledVector(d, .35); this.contra.position.set(this.foco.x + 3, 4.5, -7); this.contra.target = this.sol.target }
  quadro(dt) { this.luz(dt); this.poeSol(); this.r.render(this.cena, this.cam) }
  // fotografa uma peça sozinha num cantinho da tela e copia para um botão; o quadro seguinte cobre o canto, ninguém vê
  retrato(o, { w = 168, cx = 0, cy = 1, alt = 2, ry = 0, incl = .1, clima = 'provador', canvas } = {}) {
    const r = this.r, C = this.cena, a = this.agora, tr = this.tr, g = {}, nome = this.nomeClima, fundo = C.background, foco = this.foco.clone(), s = this.sol.shadow.camera, al = [s.right, s.top], pi = this.ponto.intensity, some = C.children.filter(c => c.visible && !c.isLight && c !== this.sol.target); for (const n of N) g[n] = a[n]; for (const n of C1) g[n] = a[n].clone(); g.dir = a.dir.clone();
    some.forEach(c => c.visible = false); C.background = null; this.ponto.intensity = 0; this.clima(clima, 0); C.add(o); o.updateMatrixWorld(true); this.foco.set(cx, cy, 0); this.alcance(alt * 1.2 + .4, alt * 1.2 + .6); const c = this.camR || (this.camR = new THREE.PerspectiveCamera(18, 1, .1, 60)), d = alt / 2 / Math.tan(c.fov * Math.PI / 360); c.position.set(cx + Math.sin(ry) * d, cy + d * incl, Math.cos(ry) * d); c.lookAt(cx, cy, 0); c.updateMatrixWorld(); this.poeSol();
    const p = r.getPixelRatio(), T = r.domElement; w = Math.min(w, T.width, T.height); r.setViewport(0, 0, w / p, w / p); r.setScissor(0, 0, w / p, w / p); r.setScissorTest(true); r.setClearColor(0, 0); r.clear(); r.render(C, c); const q = canvas || document.createElement('canvas'); q.width = q.height = w; q.getContext('2d').drawImage(T, 0, T.height - w, w, w, 0, 0, w, w);
    r.setScissorTest(false); r.setViewport(0, 0, this.w, this.h); C.remove(o); some.forEach(c => c.visible = true); C.background = fundo; this.ponto.intensity = pi; this.foco.copy(foco); this.alcance(...al); for (const n of N) a[n] = g[n]; for (const n of C1) a[n].copy(g[n]); a.dir.copy(g.dir); this.tr = tr; this.nomeClima = nome; this.poeLuz(); return q;
  }
  mede(dt) { // média do tempo por quadro; se ficar pesado, baixa um degrau
    if (dt > .2) return; this.ms = mix(this.ms, dt * 1000, .04); if (this.ms > 27) this.lento += dt; else this.lento = Math.max(0, this.lento - dt * 2);
    if (this.lento > 2.5 && this.nivel < 3) { this.nivel++; this.lento = 0; this.ms = 18; const s = this.sol.shadow; if (this.nivel === 2) { s.mapSize.set(1024, 1024); s.map && s.map.dispose(); s.map = null } if (this.nivel === 3) this.sol.castShadow = false; this.tamanho(this.w, this.h) }
  }
}
