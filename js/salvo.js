// O que fica guardado no celular: personagens, objetos, estrelas e fotos. Nada sai do aparelho.
import { completa } from './boneco.js';
import { OBJ } from './objetos.js';

const CHAVE = 'mundo-da-maria-2', FOTOS = CHAVE + '-fotos';
export const MARIA = { cab: 7, cabCor: 1, pele: 1, olho: 1, olhoCor: 0, boca: 1, blusa: 8, estampa: 0, blusaCor: 0, blusaCor2: 10, cabeca: 14, cabecaCor: 10, baixo: 2, baixoCor: 10, sap: 0, sapCor: 0, voz: 3 };
const TURMA = {
  p1: { v: MARIA, lug: 'casa' },
  p2: { v: { cab: 6, pele: 5, cabCor: 0, estampa: 11, blusaCor: 5, blusaCor2: 4, baixoCor: 8, olho: 0, voz: 0 }, lug: 'casa' },
  p3: { v: { cab: 1, cabCor: 10, pele: 0, cabeca: 5, cabecaCor: 9, blusa: 4, blusaCor: 9, blusaCor2: 4, olho: 4, olhoCor: 3, voz: 1 }, lug: 'salao' },
  p4: { v: { cab: 0, cabCor: 7, pele: 0, oculos: 1, oculosCor: 8, blusa: 5, blusaCor: 8, extra: 1, olhoCor: 1, boca: 3, voz: 2 }, lug: 'praia' }
};
const novo = () => ({ v: 2, mudo: 0, ultima: 'p1', prox: 5, gente: JSON.parse(JSON.stringify(TURMA)), ordem: ['p1', 'p2', 'p3', 'p4'], lug: {}, bolsa: [], premio: 0, dica: 0, anda: 0 });
const IDS = ['casa', 'salao', 'feira', 'praia', 'palco'], num = (x, p = 0) => Number.isFinite(x) ? x : p;
function confere(j) { // arruma qualquer coisa estranha que tenha ficado guardada
  const s = { ...novo(), ...j }; for (const p in s.gente) { const g = s.gente[p]; if (!g || !g.v) delete s.gente[p]; else { g.v = completa(g.v); if (!IDS.includes(g.lug)) g.lug = 'casa' } }
  s.ordem = (Array.isArray(s.ordem) ? s.ordem : []).filter((p, i, l) => s.gente[p] && l.indexOf(p) === i); for (const p in s.gente) if (!s.ordem.includes(p)) s.ordem.push(p);
  if (!s.ordem.length) { s.gente = novo().gente; s.ordem = novo().ordem } if (!s.gente[s.ultima]) s.ultima = s.ordem[0]; s.bolsa = (Array.isArray(s.bolsa) ? s.bolsa : []).filter(i => OBJ[i]).slice(0, 10);
  for (const l of IDS) { const q = s.lug[l]; if (!q) continue; q.v = q.v || {}; q.est = [0, 1, 2].map(i => q.est && q.est[i] ? 1 : 0); if (Array.isArray(q.obj)) q.obj = q.obj.filter(o => Array.isArray(o) && OBJ[o[0]]).slice(0, 40).map(o => [o[0], num(o[1]), num(o[2]), num(o[3]), o[4] || 0, o[5] || 0]); else delete q.obj; q.gente = q.gente && typeof q.gente === 'object' ? q.gente : {} } return s;
}
export let S = novo();
export function carrega() { try { const j = JSON.parse(localStorage.getItem(CHAVE)); if (j && j.v === 2) S = confere(j) } catch { S = novo() } return S }
export const lugar = id => S.lug[id] || (S.lug[id] = { v: {}, est: [0, 0, 0], gente: {} });
let timer = 0, antes = () => { };
export const aoSalvar = fn => { antes = fn };
export function salvaJa() { clearTimeout(timer); timer = 0; try { antes(); localStorage.setItem(CHAVE, JSON.stringify(S)) } catch { /* sem espaço ou navegação privada: o jogo segue normal */ } }
export function salva() { if (!timer) timer = setTimeout(salvaJa, 700) }
let fotos; export function album() { if (!fotos) { try { fotos = JSON.parse(localStorage.getItem(FOTOS)) || [] } catch { fotos = [] } if (!Array.isArray(fotos)) fotos = []; fotos = fotos.filter(f => typeof f === 'string' && f.startsWith('data:image/')) } return fotos }
export function guardaFoto(url) { const a = album(); a.push(url); while (a.length > 8) a.shift(); for (; a.length;) { try { localStorage.setItem(FOTOS, JSON.stringify(a)); break } catch { if (a.length < 2) break; a.shift() } } }
export function apagaFoto(i) { const a = album(); a.splice(i, 1); try { localStorage.setItem(FOTOS, JSON.stringify(a)) } catch { /* tudo bem */ } }
