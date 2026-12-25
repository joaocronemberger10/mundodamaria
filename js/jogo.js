'use strict';
const svg=document.getElementById('jogo');
svg.innerHTML='<g id="raiz"><g id="mundo"></g><g id="ui"></g></g>';
const $=i=>document.getElementById(i),raiz=$('raiz'),mundo=$('mundo'),ui=$('ui');
const CHAVE='mundo-da-maria-1',MAXC=10,MAXB=10,MAXO=36;

/* ---------- estado e salvamento ---------- */
let S,tela='mapa',lugar=null,cam=0,W=1200,H=600,M,ins={e:0,d:0},gaveta=null,ed=null,sel=null,confirma=null;
const novoId=()=>'o'+(S.seq++);
const objsIniciais=l=>LUGARES[l].obj.map(([t,x,y])=>({id:novoId(),t,x,y}));
function estadoNovo(){
  S={seq:1,chars:[],obj:{},fx:{},bolsa:[],est:[],premio:false,mudo:false};
  for(const l in LUGARES)S.obj[l]=objsIniciais(l);
  const v=(o,l,i,p)=>S.chars.push({id:novoId(),...novoVisual(),extra:1,...o,lugar:l,x:LUGARES[l].inicio[i][0],y:LUGARES[l].inicio[i][1],pose:p||null});
  v({pele:'#fbd0ae',cab:3,cabCor:'#5a3426',olho:1,olhoCor:'#5a3426',boca:1,blusa:5,blusaCor:'#ff6f9f',sap:2,sapCor:'#a865d8',cabeca:1,cabecaCor:'#ffd84d',oculos:0},'casa',0);
  v({pele:'#7a4a2e',cab:6,cabCor:'#2b2130',olho:0,olhoCor:'#5a3426',boca:0,blusa:3,blusaCor:'#35c4b5',baixo:1,baixoCor:'#5b6fe0',sap:0,sapCor:'#ff9f43',cabeca:0,oculos:0},'casa',1);
  v({pele:'#dba274',cab:1,cabCor:'#a865d8',olho:4,olhoCor:'#8a5bd1',boca:2,blusa:7,blusaCor:'#58b3f0',baixo:2,baixoCor:'#58b3f0',sap:1,sapCor:'#ffd84d',cabeca:5,cabecaCor:'#ff6f9f',oculos:0},'salao',0,'senta');
  v({pele:'#ffe0cc',cab:0,cabCor:'#e0602f',olho:0,olhoCor:'#2f8f5b',boca:0,extra:2,blusa:1,blusaCor:'#7ccf5a',baixo:0,baixoCor:'#c49a6c',sap:0,sapCor:'#e64b4b',cabeca:0,oculos:1,oculosCor:'#5b6fe0'},'praia',1);
}
function carregar(){
  try{S=JSON.parse(localStorage.getItem(CHAVE))}catch(e){S=null}
  if(!S||!Array.isArray(S.chars)||!S.chars.length||!S.obj)return estadoNovo();
  for(const l in LUGARES)S.obj[l]=(S.obj[l]||objsIniciais(l)).filter(o=>OBJ[o.t]);
  S.bolsa=(S.bolsa||[]).filter(t=>OBJ[t]);S.fx=S.fx||{};S.est=S.est||[];
  for(const c of S.chars){delete c.ex;for(const p of['hat','hand','waist'])if(c[p]&&!OBJ[c[p]])delete c[p]}
}
let tSalva;
const gravar=()=>{try{localStorage.setItem(CHAVE,JSON.stringify(S,(k,v)=>k==='ex'||k==='anim'?undefined:v))}catch(e){}};
const salvar=()=>{clearTimeout(tSalva);tSalva=setTimeout(gravar,300)};

/* ---------- tela: em pé, o jogo gira sozinho para ficar deitado ---------- */
function ajustar(){
  const vw=svg.clientWidth||innerWidth,vh=svg.clientHeight||innerHeight,pe=vh>vw,L=pe?vh:vw,A=pe?vw:vh;
  const cs=getComputedStyle($('margens')),q=n=>parseFloat(cs['padding'+n])||0,k=A/H;
  let off=0;W=L/k;if(W>LARG){off=(W-LARG)/2;W=LARG}
  M={vw,pe,k,off};ins={e:(pe?q('Top'):q('Left'))/k,d:(pe?q('Bottom'):q('Right'))/k};
  raiz.setAttribute('transform',(pe?`translate(${vw} 0) rotate(90) `:'')+`scale(${k}) translate(${off} 0)`);
  desenhar();
}
function ponto(e){const x=M.pe?e.clientY:e.clientX,y=M.pe?M.vw-e.clientX:e.clientY;return{x:x/M.k-M.off,y:y/M.k}}

/* ---------- botões ---------- */
const ICO={
  casa:path('M-20 2L0-18L20 2M-14-2V17H14V-2','none','#fff',6),
  bolsa:path('M-10-10V-14Q0-26 10-14V-10','none','#fff',5)+path('M-17-9H17L15 18H-15Z','#fff',0)+ret(-8,0,16,9,3,'#ff9f43',0),
  gente:circ(0,-9,9,'#fff',0)+path('M-17 18Q-16 2 0 2Q16 2 17 18Z','#fff',0),
  som:path('M-17-6H-8L3-15V15L-8 6H-17Z','#fff',0)+path('M9-8Q15 0 9 8M15-14Q25 0 15 14','none','#fff',4),
  mudo:path('M-17-6H-8L3-15V15L-8 6H-17Z','#fff',0)+path('M10-7L22 7M22-7L10 7','none','#fff',4),
  ok:path('M-15 1L-4 12L16-11','none','#fff',8),x:path('M-11-11L11 11M11-11L-11 11','none','#fff',7),
  mais:path('M0-15V15M-15 0H15','none','#fff',8),
  dado:ret(-16,-16,32,32,7,'#fff',0)+[[-8,-8],[8,8],[0,0],[8,-8],[-8,8]].map(p=>circ(p[0],p[1],3.5,'#a865d8',0)).join(''),
  lixo:path('M-13-9H13L10 18H-10Z','#fff',0)+path('M-17-12H17M-6-17H6','none','#fff',5),
  lapis:path('M-14 14L-11 2L6-15L15-6L-2 11Z','#fff',0),
  arruma:path('M14-9A17 17 0 1 0 17 4','none','#fff',6)+path('M18-20V-5H3Z','#fff',0)
};
const botao=(id,x,y,ic,cor,r=32,rot='')=>`<g data-ui="${id}" role="button" aria-label="${rot||id}" transform="translate(${x} ${y})">${circ(0,4,r,tom(cor,-.25),0)}${circ(0,0,r,cor,'#fff',4)}${ICO[ic]}</g>`;

/* ---------- mapa ---------- */
const MAPA={casa:[190,300],salao:[455,205],feira:[690,385],praia:[1100,430],palco:[960,200]};
function predio(l){
  return{
    casa:ret(-70,-90,140,90,6,'#ffd9e6')+path('M-88-86L0-160L88-86Z','#ff6f9f')+ret(-18,-52,36,52,6,'#a8714a')+circ(10,-26,3,'#ffd84d',0)+ret(-58,-70,32,30,4,'#aee9ff')+ret(28,-70,32,30,4,'#aee9ff')+coracao(0,-112,1.300,'#fff'),
    salao:ret(-75,-110,150,110,10,'#e8dcff')+ret(-85,-128,170,26,10,'#a865d8')+ret(-60,-80,60,58,6,'#aee9ff')+ret(18,-74,38,74,6,'#ff8fbd')+g('translate(0 -128) scale(.95)',OBJ.tesoura.d()),
    feira:ret(-80,-60,160,60,5,'#e9b06a')+lin('M-76-60V-110M76-60V-110',TR,8)+rep(6,i=>path(`M${-90+i*30}-150H${-60+i*30}V-112Q${-75+i*30}-96 ${-90+i*30}-112Z`,i%2?'#fff':'#ff6f6f'))+['maca','laranja','melancia','banana'].map((t,i)=>g(`translate(${-54+i*36} -58) scale(.8)`,OBJ[t].d())).join(''),
    praia:elip(0,-6,110,26,'#fbe3a6')+lin('M0-6V-130',TR,9)+path('M-75-92C-70-170 70-170 75-92Q50-108 25-92Q0-108-25-92Q-50-108-75-92Z','#35c4b5')+path('M-25-92C-22-140 22-140 25-92Q0-108-25-92Z','#fff')+g('translate(58 0) scale(.8)',OBJ.bola.d())+g('translate(-62 2) scale(.8)',OBJ.caranguejo.d()),
    palco:ret(-90,-24,180,26,5,'#d99a5c')+ret(-82,-130,164,108,5,'#2b2a5e')+path('M-82-130H-30Q-34-60-82-24Z','#e64b6b')+path('M82-130H30Q34-60 82-24Z','#e64b6b')+ret(-92,-146,184,22,6,'#ff9f43')+estrela(0,-74,22)
  }[l];
}
function desenharMapa(){
  const k=Math.min(1,(W-ins.e-ins.d)/1250),dx=ins.e+(W-ins.e-ins.d-1250*k)/2,dy=(H-600*k)/2;
  let s=ret(0,0,W,H,0,'#8fd8ef',0)+path(`M0 170Q${W*.25} 90 ${W*.5} 160T${W} 130V600H0Z`,'#c3ec9f',0)+path(`M0 330Q${W*.3} 250 ${W*.55} 380T${W} 300V600H0Z`,'#a8e08a',0)+path(`M${W*.7} 600Q${W*.72} 470 ${W} 400V600Z`,'#58c7ea',0)
    +nuvem(W*.42,75)+nuvem(W*.9,80,1.2);
  let t=lin('M190 320Q330 330 455 230T690 400Q880 470 1090 440M690 400Q800 260 960 225','#f7e3b0',30)+lin('M190 320Q330 330 455 230T690 400Q880 470 1090 440M690 400Q800 260 960 225','#fff',4).replace('/>',' stroke-dasharray="2 18"/>')
    +arvore(330,480,1)+arvore(395,510,.8)+arvore(615,215,.8)+arvore(820,560,.9)+arvore(60,420,1)+arvore(1190,240,.9);
  for(const l in MAPA){const[x,y]=MAPA[l],n=S.est.filter(e=>e.startsWith(l+':')).length;
    t+=`<g data-ui="ir:${l}" role="button" aria-label="${LUGARES[l].nome}" transform="translate(${x} ${y})">${elip(0,4,105,18,'#00000018',0)}${predio(l)}${ret(-70,10,140,38,19,LUGARES[l].cor,'#fff',4)}${txt(0,37,22,LUGARES[l].nome,'#fff')}${rep(3,i=>estrela(-22+i*22,60,10,i<n?'#ffd23f':'#ffffffaa',i<n?'#d98a00':'#9cc884',2))}</g>`}
  t+=txt(205,76,46,'Mundo da Maria','#ff5d9a','stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"');
  t+=`<g data-ui="gente" role="button" aria-label="Personagens" transform="translate(190 520)">${ret(-125,-34,250,72,36,'#c94c80',0)}${ret(-125,-38,250,72,36,'#ff6f9f','#fff',5)}<svg x="-118" y="-66" width="92" height="98" viewBox="-85 -235 170 170">${personagem(S.chars[0],{semItens:1})}</svg>${txt(38,7,24,'Personagens','#fff','textLength="140" lengthAdjust="spacingAndGlyphs"')}</g>`;
  mundo.removeAttribute('transform');
  mundo.innerHTML=s+g(`translate(${dx} ${dy}) scale(${k})`,t);
  ui.innerHTML=botao('som',W-ins.d-46,44,S.mudo?'mudo':'som','#5b6fe0',28,'Som')+g(`translate(${W-ins.d-170} 46)`,ret(-62,-24,124,48,24,'#fff',0)+estrela(-32,1,17)+txt(18,9,24,S.est.length+'/15'));
}

/* ---------- lugar ---------- */
const chars=()=>S.chars.filter(c=>c.lugar===lugar),tudo=()=>[...S.obj[lugar],...chars()];
const acha=id=>S.chars.find(c=>c.id===id)||S.obj[lugar].find(o=>o.id===id);
const eChar=o=>!o.t,fxEst=id=>S.fx[lugar+':'+id]||0;
const elObj=o=>mundo.querySelector(`[data-o="${o.id}"]`);
const camMax=()=>Math.max(0,LARG-W);
function mover(){cam=Math.max(0,Math.min(camMax(),cam));mundo.setAttribute('transform',`translate(${-cam} 0)`)}
function dentro(o){
  if(!eChar(o)){const m=o.agua?'<ellipse cy="-2" rx="38" ry="9" fill="#fff" opacity=".7"/>':'';return`<circle cy="-24" r="38" fill="#000" opacity="0"/>`+OBJ[o.t].d()+m}
  if(o.pose==='cama')return g('translate(0 -44) rotate(-90) translate(0 85)',personagem(o,{ex:'dorme'}))+txt(-85,-110,30,'z','#5b6fe0')+txt(-62,-138,40,'Z','#5b6fe0');
  if(o.pose==='agua')return`<g clip-path="url(#agua)">${g('translate(0 40)',personagem(o,{ex:o.ex,cima:1}))}</g>`+elip(0,0,62,11,'#ffffffaa','#fff',3);
  return elip(0,0,o.pose?0:40,7,'#00000022',0)+personagem(o,{ex:o.ex,cima:o.cima,sent:o.pose==='senta'});
}
function pintar(o,anima){
  let el=elObj(o);
  if(!el){el=document.createElementNS('http://www.w3.org/2000/svg','g');el.dataset.o=o.id;$('objs').append(el)}
  el.setAttribute('transform',`translate(${o.x} ${o.y})`);
  el.innerHTML=`<g class="${anima?'pula':''}">${dentro(o)}</g>`;
  return el;
}
function ordenar(){
  const pega=new Set([...toques.values()].map(t=>t.o&&t.o.id));
  tudo().sort((a,b)=>(pega.has(a.id)-pega.has(b.id))||a.y-b.y).forEach(o=>{const e=elObj(o);if(e)$('objs').append(e)});
}
const htmlFx=f=>`<g data-fx="${f.id}" transform="translate(${f.x} ${f.y})">${f.d(fxEst(f.id))}</g>`;
function desenharLugar(){
  const L=LUGARES[lugar];
  mundo.innerHTML='<defs><clipPath id="agua"><rect x="-200" y="-400" width="400" height="400"/></clipPath></defs>'
    +`<g id="fundo">${L.fundo(L.fundoFx?fxEst(L.fundoFx):0)}</g><g id="fxs">${L.fx.map(htmlFx).join('')}</g>`
    +L.estrelas.map((p,i)=>S.est.includes(lugar+':'+i)?'':`<g data-estrela="${i}" class="brilha">${circ(p[0],p[1],30,'#fff0',0)}${estrela(p[0],p[1],14)}</g>`).join('')
    +'<g id="objs"></g><rect id="noite" width="1600" height="600" fill="#1b1f5c" pointer-events="none"/><g id="fest" pointer-events="none"></g>';
  noite();tudo().sort((a,b)=>a.y-b.y).forEach(o=>pintar(o));mover();desenharUi();
}
function noite(){const L=LUGARES[lugar];$('noite').setAttribute('opacity',L.noite&&fxEst(L.noite)?.32:0)}
const bolsaPos=()=>({x:W-ins.d-52,y:H-54}),gentePos=()=>({x:W-ins.d-132,y:H-54});
function desenharUi(){
  if(tela!=='lugar')return;
  const b=bolsaPos(),p=gentePos();
  let s=botao('mapa',ins.e+48,48,'casa','#ff9f43',32,'Voltar ao mapa')+botao('som',W-ins.d-46,46,S.mudo?'mudo':'som','#5b6fe0',26,'Som')+botao('arrumar',W-ins.d-112,46,'arruma','#35c4b5',26,'Arrumar o lugar');
  if(gaveta){
    const n=gaveta==='bolsa'?MAXB:S.chars.length+(S.chars.length<MAXC?1:0),tw=Math.min(82,(W-ins.e-ins.d-250)/n),w=n*tw+24,x0=W-ins.d-190-w,y=H-104;
    s+=ret(x0,y,w,92,24,'#fffaf0','#fff',4)+`<rect data-ui="nada" x="${x0}" y="${y}" width="${w}" height="92" fill="#000" opacity="0"/>`;
    for(let i=0;i<n;i++){
      const x=x0+12+tw*(i+.5);
      if(gaveta==='bolsa'){const t=S.bolsa[i];s+=`<g ${t?`data-ui="tira:${i}"`:''} transform="translate(${x} ${y+46})">${circ(0,0,tw*.44,'#f1e6d4',0)}${t?`<svg x="${-tw*.4}" y="${-tw*.4}" width="${tw*.8}" height="${tw*.8}" viewBox="-60 -118 120 122">${OBJ[t].d()}</svg>`:''}</g>`}
      else if(i<S.chars.length){const c=S.chars[i];s+=`<g data-ui="traz:${c.id}" transform="translate(${x} ${y+46})">${circ(0,0,tw*.44,c.lugar===lugar?'#ffe0ec':'#e3f2ff',0)}<svg x="${-tw*.46}" y="${-tw*.5}" width="${tw*.92}" height="${tw*.92}" viewBox="-90 -245 180 180">${personagem(c)}</svg></g>`}
      else s+=botao('novo',x,y+46,'mais','#7ccf5a',tw*.36,'Criar personagem');
    }
  }
  s+=botao('gente',p.x,p.y,'gente','#ff6f9f',34,'Personagens')+botao('bolsa',b.x,b.y,'bolsa','#ff9f43',34,'Bolsa');
  if(S.bolsa.length)s+=circ(b.x+26,b.y-26,14,'#e64b4b','#fff',3)+txt(b.x+26,b.y-20,16,S.bolsa.length,'#fff');
  ui.innerHTML=s;marcarSel();if(confirma)desenharConfirma();
}
function marcarSel(){
  $('lapis')&&$('lapis').remove();const o=sel&&S.chars.find(c=>c.id===sel&&c.lugar===lugar);
  if(!o||tela!=='lugar')return;
  mundo.insertAdjacentHTML('beforeend',`<g id="lapis">${botao('editar:'+o.id,o.x+(o.x>1500?-85:85),Math.max(60,o.y-205),'lapis','#a865d8',28,'Mudar visual')}</g>`);
}

/* ---------- física e interações ---------- */
function chaoDe(o){
  const L=LUGARES[lugar],bx=o.x,by=bx>LARG-210?Math.min(512,o.y):o.y; // canto direito: não esconder atrás dos botões
  if(o.t&&OBJ[o.t].flutua)return{y:Math.max(140,Math.min(580,by))};
  if(L.agua&&bx>L.agua.x1&&by>L.agua.y1-60)return{y:Math.max(L.agua.y1+45,Math.min(580,by)),agua:1};
  if(by>=CHAO+10)return{y:Math.min(588,by)};
  const s=L.sup.filter(s=>bx>=s.x1&&bx<=s.x2&&s.y>=by-(eChar(o)?65:30)&&(!eChar(o)||s.senta||s.cama)).sort((a,b)=>a.y-b.y)[0];
  if(s)return{y:s.y,sup:s};
  if(L.agua&&bx>L.agua.x1)return{y:L.agua.y1+60,agua:1};
  return{y:CHAO+25};
}
function cair(o){
  const al=chaoDe(o),y0=o.y,d=al.y-y0,ini=performance.now(),dur=Math.sqrt(Math.max(0,d))*22,tk=o.anim={};
  const onde=lugar;
  o.agua=!!al.agua;if(eChar(o))o.pose=null;
  const fim=()=>{
    o.y=al.y;
    if(eChar(o))o.pose=al.agua?'agua':al.sup?(al.sup.cama?'cama':'senta'):null;
    pintar(o,1);ordenar();Som.toca(al.agua?'agua':!eChar(o)&&OBJ[o.t].quica?'boing':'solta');if(sel===o.id)marcarSel();salvar();
  };
  if(d<=0)return fim();
  const passo=t=>{
    if(o.anim!==tk)return;
    if(tela!=='lugar'||lugar!==onde){o.y=al.y;return}
    const p=Math.min(1,(t-ini)/dur);o.y=y0+d*p*p;
    const el=elObj(o);if(!el)return;el.setAttribute('transform',`translate(${o.x} ${o.y})`);
    p<1?requestAnimationFrame(passo):fim();
  };
  requestAnimationFrame(passo);
}
function festa(x,y,cores=['#ff6f9f','#ffd84d','#7ccf5a','#58b3f0','#a865d8'],n=14){
  const cx=$('fest');if(!cx)return;
  const ps=Array.from({length:n},(_,i)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','circle');e.setAttribute('r',4+Math.random()*6);e.setAttribute('fill',cores[i%cores.length]);cx.append(e);
    const a=Math.random()*6.28,v=80+Math.random()*190;return{e,vx:Math.cos(a)*v,vy:Math.sin(a)*v-130}});
  const t0=performance.now();
  (function f(t){const s=Math.max(0,(t-t0)/1000);for(const p of ps){p.e.setAttribute('cx',x+p.vx*s);p.e.setAttribute('cy',y+p.vy*s+260*s*s);p.e.setAttribute('opacity',Math.max(0,1-s))}
    s<1?requestAnimationFrame(f):ps.forEach(p=>p.e.remove())})(t0);
}
function reagir(c,ex,ms=1300){
  const k=c.ex_={};c.ex=ex;c.cima=ex==='feliz'||ex==='uau';pintar(c,1);ordenar();
  setTimeout(()=>{if(c.ex_!==k)return;c.ex=null;c.cima=false;if(tela==='lugar'&&c.lugar===lugar&&elObj(c))pintar(c)},ms);
}
const topoY=c=>c.y+(c.pose==='senta'?34:c.pose==='agua'?40:0);
function novoObj(t,x,y){const o={id:novoId(),t,x,y};S.obj[lugar].push(o);pintar(o);return o}
const some=o=>{o.anim=null;S.obj[lugar]=S.obj[lugar].filter(i=>i!==o);const e=elObj(o);e&&e.remove();salvar()};
function usarEm(o){ // solta objeto sobre personagem
  const I=OBJ[o.t],perto=(x,y,r)=>Math.hypot(o.x-x,o.y-24-y)<r;
  const cs=chars().filter(c=>c.pose!=='cama').sort((a,b)=>b.y-a.y);
  const poe=(c,slot)=>{const v=c[slot];c[slot]=o.t;some(o);pintar(c,1);ordenar();Som.toca(I.som||'pega');if(v)cair(novoObj(v,c.x+75,topoY(c)-60));reagir(c,'feliz',900);salvar();return true};
  for(const c of cs){
    const cy=topoY(c),cab=[c.x,cy-140];
    if(I.tipo==='come'&&perto(...cab,62)){some(o);Som.toca('come');reagir(c,'comendo',1000);festa(c.x,cy-104,['#ffd36b','#e9b06a','#ff8fbd'],7);setTimeout(()=>{if(c.lugar===lugar&&tela==='lugar'&&c.ex===null)reagir(c,'feliz',800)},1050);return true}
    if(I.tipo==='tinta'&&perto(...cab,95)){c.cabCor=I.cor;Som.toca('spray');festa(c.x,cy-190,[I.cor,tom(I.cor,.4)],16);reagir(c,'uau');o.x=c.x+95;salvar();return false}
    if(I.tipo==='corta'&&perto(...cab,95)){c.cab=(c.cab+1)%9;Som.toca('corta');festa(c.x,cy-160,[c.cabCor],12);reagir(c,'uau');o.x=c.x+95;salvar();return false}
    if(I.tipo==='hat'&&perto(c.x,cy-165,75))return poe(c,'hat');
    if(I.tipo==='waist'&&perto(c.x,cy-50,70))return poe(c,'waist');
    if(!I.tipo||I.tipo==='come'){if(!I.bicho&&!I.flutua&&perto(c.x+38,cy-62,42))return poe(c,'hand')}
  }
  return false;
}
let musicaDe=null;
function parar(){Som.musica(false);musicaDe=null}
function tocarObj(o){
  const I=OBJ[o.t];
  if(I.musica){const liga=musicaDe!==o.id;musicaDe=liga?o.id:null;Som.musica(liga);if(liga)chars().filter(c=>c.pose!=='cama').forEach(c=>reagir(c,'feliz',1800))}
  else Som.toca(I.som||'toque');
  if(I.surpresa){const{x,y}=o;some(o);festa(x,y-40);const t=sorte(['coroa','ursinho','bola','varinha','coelho','cartola','violao','bolo']);cair(novoObj(t,x,y-90));return}
  if(I.magia){festa(o.x,o.y-50,['#ffd84d','#fff','#c7a4ff'],20)}
  if(I.flash){const f=$('noite'),a=f.getAttribute('opacity');f.setAttribute('fill','#fff');f.setAttribute('opacity',.85);chars().filter(c=>c.pose!=='cama').forEach(c=>reagir(c,'feliz',1200));setTimeout(()=>{if($('noite')===f){f.setAttribute('fill','#1b1f5c');noite()}},140)}
  if(I.quica&&!o.agua){o.y-=90;cair(o)}else pintar(o,1);
}
function tocarFx(id){
  const f=LUGARES[lugar].fx.find(f=>f.id===id),n=(fxEst(id)+1)%f.n;
  S.fx[lugar+':'+id]=n;Som.toca(f.som);
  mundo.querySelector(`[data-fx="${id}"]`).innerHTML=f.d(n);
  if(f.muda)$('fundo').innerHTML=LUGARES[lugar].fundo(n);
  noite();
  if(f.da&&(f.quando===undefined||f.quando===n)){
    if(S.obj[lugar].length>=MAXO){Som.nota(180,0,.2,'sine',.3)}
    else{const o=novoObj(sorte(f.da),f.x+f.sai[0]+(Math.random()*70-35),f.y+f.sai[1]);
      o.y=Math.max(o.y,CHAO-60);o.x=Math.max(40,Math.min(1560,o.x));
      // cai no chão, à frente do móvel
      const sup=LUGARES[lugar].sup;if(sup.some(s=>o.x>=s.x1&&o.x<=s.x2&&s.y>=o.y-30&&s.y<CHAO))o.y=CHAO+12+Math.random()*40;cair(o)}
  }
  if(f.maluca){const c=chars().find(c=>c.pose==='senta'&&Math.abs(c.x-f.maluca[0])<60);
    if(c){const v=novoVisual();c.cab=(c.cab+1+dado(8))%9;c.cabCor=v.cabCor;c.cabeca=dado(10);c.cabecaCor=v.cabecaCor;festa(c.x,c.y-110,undefined,24);Som.toca('brilho');reagir(c,'uau')}}
  salvar();
}
function pegarEstrela(i){
  const p=LUGARES[lugar].estrelas[i];if(S.est.includes(lugar+':'+i))return;
  S.est.push(lugar+':'+i);mundo.querySelector(`[data-estrela="${i}"]`).remove();Som.toca('brilho');festa(p[0],p[1],['#ffd84d','#fff3b8','#ff9f43'],18);
  if(S.est.length===15&&!S.premio){S.premio=true;setTimeout(()=>{if(tela!=='lugar')return;const x=cam+W/2;Som.toca('festa');festa(x,220,undefined,50);cair(novoObj('unicornio',x,230));cair(novoObj('coroa',x+100,230));salvar()},900)}
  salvar();
}

/* ---------- editor ---------- */
const cabecinha=c=>`<svg x="-46" y="-46" width="92" height="92" viewBox="-88 -245 176 176">${personagem(c,{semItens:1})}</svg>`;
const corpinho=(c,v)=>`<svg x="-46" y="-42" width="92" height="84" viewBox="${v}">${personagem(c,{semItens:1})}</svg>`;
const ABAS=[
  ['pele',null,'pele',()=>circ(0,0,17,'#f0b98d')+olhinhos(0,-2,14)],
  ['cab','cab','cabCor',()=>g('translate(0 50) scale(.33)',cabeloTras({cab:1,cabCor:'#a865d8'})+circ(0,-140,54,'#ffe0cc')+cabeloFrente({cab:1,cabCor:'#a865d8'}))],
  ['olho','olho','olhoCor',()=>elip(0,0,18,14,'#fff')+circ(0,0,9,'#3a86d6',0)+circ(0,0,4.500,'#2b1b2e',0)],
  ['boca','boca',null,()=>path('M-17-5Q0-1 17-5Q12 14 0 14Q-12 14-17-5Z','#e8436f')],
  ['extra','extra',null,()=>circ(0,0,17,'#ffe0cc')+circ(-9,4,5,'#ff7f8f',0)+circ(9,4,5,'#ff7f8f',0)],
  ['blusa','blusa','blusaCor',()=>path('M-9-15Q0-8 9-15L21-6L14 4L10 1V16H-10V1L-14 4L-21-6Z','#35c4b5')],
  ['baixo','baixo','baixoCor',()=>path('M-12-15H12L15 16H4L0-3L-4 16H-15Z','#5b6fe0')],
  ['sap','sap','sapCor',()=>path('M-17 10V-10H-5Q0 0 14 1Q20 4 18 10Z','#ff9f43')],
  ['cabeca','cabeca','cabecaCor',()=>g('translate(0 14) scale(.55)',OBJ.coroa.d())],
  ['oculos','oculos','oculosCor',()=>circ(-10,0,9,'#aee9ff',TR,4)+circ(10,0,9,'#aee9ff',TR,4)]
];
function abrirEditor(c,volta){parar();ed={c,aba:1,volta};tela='editor';gaveta=null;sel=null;desenhar()}
function desenharEditor(){
  const c=ed.c,kk=Math.min(1,(W-ins.e-ins.d)/1120),dx=ins.e+(W-ins.e-ins.d-1120*kk)/2,dy=(H-600*kk)/2;
  const[id,op,cor]=ABAS[ed.aba];
  let s=ret(0,0,W,H,0,'#ffe3ee',0)+rep(40,i=>coracao(40+(i*173)%W,40+(i*97)%560,.9,'#ffd3e3'));
  let t=elip(245,535,140,26,'#ff9fc4',0)+elip(245,528,140,26,'#fff')+`<g data-ui="oi" transform="translate(245 530) scale(1.7)">${personagem(c,{ex:ed.ex,cima:ed.ex==='feliz'})}</g>`;
  t+=botao('sorteio',48,130,'dado','#a865d8',36,'Sortear visual');
  if(S.chars.length>1)t+=botao('apagar',48,225,'lixo','#8f88a3',30,'Apagar personagem');
  t+=ret(410,14,690,572,30,'#fff','#ffc6d9',5);
  ABAS.forEach((a,i)=>{const x=455+i*66.500;t+=`<g data-ui="aba:${i}" transform="translate(${x} 58)">${ret(-31,-31,62,62,18,i===ed.aba?'#ffc6d9':'#fff5f9',i===ed.aba?'#ff6f9f':'#ffe3ee',3)}${a[3]()}</g>`});
  const cel=(q,sel,x,y,w,h,dentro)=>`<g data-ui="${q}" transform="translate(${x} ${y})">${ret(-w/2,-h/2,w,h,20,sel?'#fff0c9':'#f8f3ff',sel?'#ff9f43':'#ece3f7',sel?6:3)}${dentro}</g>`;
  if(!op)OP.pele.forEach((k2,i)=>t+=cel('v:pele:'+i,c.pele===k2,500+(i%4)*170,205+(i>>2)*175,150,150,circ(0,0,54,k2)+olhinhos(0,-4,36)));
  else{
    const n=OP.n[op],cols=n>6?5:3,cw=cols===5?128:200,lin2=Math.ceil(n/cols),ch=lin2>1?148:200;
    for(let i=0;i<n;i++){const v={...c,[op]:i};if(op==='baixo'&&v.blusa===5)v.blusa=0;if(op==='cab'){v.cabeca=0;v.oculos=0}if(op==='boca'||op==='olho'||op==='extra')v.oculos=0;
      const y=180+Math.floor(i/cols)*(ch+8)+(ch-148)/2,x=(cols===5?499:555)+(i%cols)*cw;
      const m=op==='blusa'?corpinho(v,'-62 -100 124 104'):op==='baixo'?corpinho(v,'-56 -64 112 68'):op==='sap'?corpinho(v,'-42 -36 84 40'):op==='olho'||op==='boca'||op==='extra'?corpinho(v,'-62 -186 124 104'):cabecinha(v);
      t+=cel(`v:${op}:${i}`,c[op]===i,x,y,cw-10,ch-6,g(`scale(${cols===5?1.2:1.5})`,m))}
    if(cor){const cs=OP[cor]||OP.cor,p=Math.min(54,640/cs.length);cs.forEach((q,i)=>{const x=755+(i-(cs.length-1)/2)*p,s2=c[cor]===q;t+=`<g data-ui="c:${cor}:${i}">${circ(x,532,27,'#fff0',0)}${circ(x,532,s2?25:20,q,s2?'#ff9f43':'#d9cfe6',s2?6:3)}</g>`})}
  }
  t+=botao('pronto',48,40,'ok','#58b34a',34,'Pronto');
  mundo.removeAttribute('transform');mundo.innerHTML=s+g(`translate(${dx} ${dy}) scale(${kk})`,t);ui.innerHTML='';
  if(confirma)desenharConfirma();
}
function desenharConfirma(){
  const x=W/2,y=H/2;
  ui.insertAdjacentHTML('beforeend',`<g><rect data-ui="nao" x="-1000" y="-100" width="4000" height="900" fill="#3a2040" opacity=".5"/>${ret(x-210,y-140,420,280,36,'#fff','#ffc6d9',6)}${txt(x,y-72,30,confirma.t)}${txt(x,y-34,20,confirma.s,'#8a6f86')}${botao('nao',x-85,y+58,'x','#e64b4b',48,'Não')}${botao('sim',x+85,y+58,'ok','#58b34a',48,'Sim')}</g>`);
}

/* ---------- personagens (tela a partir do mapa) ---------- */
function desenharGente(){
  const n=S.chars.length+(S.chars.length<MAXC?1:0),cols=Math.min(6,Math.max(4,Math.ceil(n/2))),cw=Math.min(190,(W-ins.e-ins.d-60)/cols),x0=ins.e+(W-ins.e-ins.d-cw*cols)/2;
  let s=ret(0,0,W,H,0,'#d9f3ff',0)+rep(30,i=>estrela(30+(i*211)%W,30+(i*113)%580,8,'#ffffff',0))+txt(W/2,66,38,'Personagens','#ff5d9a','stroke="#fff" stroke-width="10" paint-order="stroke"');
  for(let i=0;i<n;i++){const x=x0+cw*(i%cols+.5),y=n>cols?210+Math.floor(i/cols)*240:320;
    s+=i<S.chars.length?`<g data-ui="editar:${S.chars[i].id}" transform="translate(${x} ${y})">${ret(-cw/2+8,-108,cw-16,222,28,'#fff','#bfe6f7',5)}<svg x="${-cw/2+12}" y="-102" width="${cw-24}" height="208" viewBox="-90 -262 180 272">${personagem(S.chars[i])}</svg></g>`
      :`<g data-ui="novo" transform="translate(${x} ${y})">${ret(-cw/2+8,-108,cw-16,222,28,'#ffffff88','#7ccf5a',5)}${botao('novo',0,0,'mais','#7ccf5a',44,'Criar personagem')}</g>`}
  mundo.removeAttribute('transform');mundo.innerHTML=s;ui.innerHTML=botao('mapa',ins.e+48,48,'casa','#ff9f43',32,'Voltar ao mapa');
}
function desenhar(){({mapa:desenharMapa,lugar:desenharLugar,editor:desenharEditor,gente:desenharGente})[tela]()}

/* ---------- ações dos botões ---------- */
function acao(a){
  const[n,p,q]=a.split(':');if(n==='nada')return;
  if(n!=='v'&&n!=='c')Som.toca('toque');
  if(n==='ir'){lugar=p;tela='lugar';gaveta=null;sel=null;cam=0;const c=chars()[0];if(c)cam=c.x-W/2;desenhar()}
  else if(n==='mapa'){parar();tela='mapa';sel=null;gaveta=null;desenhar()}
  else if(n==='som'){S.mudo=!S.mudo;Som.mudo(S.mudo);tela==='mapa'?desenharMapa():desenharUi();salvar()}
  else if(n==='gente'&&tela==='mapa'){tela='gente';desenhar()}
  else if(n==='gente'||n==='bolsa'){gaveta=gaveta===n?null:n;desenharUi()}
  else if(n==='traz')trazer(p,cam+W/2,480);
  else if(n==='tira'){const t=S.bolsa.splice(+p,1)[0];if(t){desenharUi();cair(novoObj(t,cam+W/2,470))}}
  else if(n==='editar'){const c=S.chars.find(c=>c.id===p);c&&abrirEditor(c,tela)}
  else if(n==='novo'){if(S.chars.length>=MAXC)return;const v=tela,c={id:novoId(),...novoVisual(),lugar:v==='lugar'?lugar:'casa',x:v==='lugar'?cam+W/2:500+dado(250),y:520,pose:null};S.chars.push(c);salvar();abrirEditor(c,v)}
  else if(n==='aba'){ed.aba=+p;desenhar()}
  else if(n==='v'){ed.c[p]=p==='pele'?OP.pele[+q]:+q;if(p==='baixo'&&ed.c.blusa===5)ed.c.blusa=0;Som.toca('pega');salvar();desenhar()}
  else if(n==='c'){ed.c[p]=(OP[p]||OP.cor)[+q];Som.toca('pega');salvar();desenhar()}
  else if(n==='sorteio'){Object.assign(ed.c,novoVisual());Som.toca('brilho');salvar();desenhar()}
  else if(n==='oi'){ed.ex='feliz';Som.toca('boing');desenhar();const e=ed;setTimeout(()=>{e.ex='';if(tela==='editor'&&ed===e)desenhar()},900)}
  else if(n==='pronto'){Som.toca('brilho');tela=ed.volta;ed=null;desenhar()}
  else if(n==='apagar'){const c=ed.c;pergunta('Apagar personagem?','Não dá para desfazer.',()=>{S.chars=S.chars.filter(x=>x!==c);tela=ed.volta;ed=null})}
  else if(n==='arrumar'){const l=lugar;pergunta('Arrumar tudo?','Os objetos daqui voltam para o lugar.',()=>{parar();S.obj[l].forEach(o=>o.anim=null);S.obj[l]=objsIniciais(l);if(S.premio&&l==='palco')S.obj[l].push({id:novoId(),t:'unicornio',x:330,y:580})})}
  else if(n==='nao'){confirma=null;desenhar()}
  else if(n==='sim'&&confirma){const f=confirma.f;confirma=null;f();salvar();desenhar()}
}
function pergunta(t,s,f){confirma={t,s,f};desenharConfirma()}
function trazer(id,x,y){
  const c=S.chars.find(c=>c.id===id);if(!c)return null;const e=c.lugar===lugar&&elObj(c);e&&e.remove();
  c.anim=null;c.lugar=lugar;c.x=x;c.y=y;c.pose=null;pintar(c);cair(c);desenharUi();return c;
}

/* ---------- toque (vários dedos ao mesmo tempo) ---------- */
const toques=new Map();
const preso=o=>[...toques.values()].some(t=>t.o===o);
svg.addEventListener('pointerdown',e=>{
  e.preventDefault();Som.iniciar();if(e.button>0||toques.size>4)return;
  try{svg.setPointerCapture(e.pointerId)}catch(_){}
  const q=ponto(e),t={x0:q.x,y0:q.y,x:q.x,y:q.y,cam0:cam,mov:false},el=e.target.closest?e.target:null,f=s=>el&&el.closest(s);
  let n;
  if(n=f('[data-ui]'))t.ui=n.dataset.ui;
  else if(confirma||tela!=='lugar')return;
  else if(n=f('[data-o]')){const o=acha(n.dataset.o);if(!o||preso(o))return;t.alvo=o;const p=f('[data-p]');if(p)t.parte=p.dataset.p}
  else if(n=f('[data-estrela]'))t.est=n.dataset.estrela;
  else if(n=f('[data-fx]'))t.fx=n.dataset.fx;
  toques.set(e.pointerId,t);
});
function comecar(t){
  t.mov=true;const wx=t.x+cam;
  if(t.ui){
    const[n,p]=t.ui.split(':');if(tela!=='lugar'||confirma)return;
    if(n==='tira'&&S.bolsa[+p]){t.o=novoObj(S.bolsa.splice(+p,1)[0],wx,t.y+25);desenharUi()}
    else if(n==='traz'){const c=S.chars.find(c=>c.id===p);if(!c||preso(c))return;t.o=trazer(p,wx,t.y+110)}
    else return;
    t.dx=0;t.dy=n==='tira'?25:110;
  }else if(t.alvo){
    let o=t.alvo;if(preso(o)||!acha(o.id))return;
    if(t.parte&&o[t.parte]){const c=o,k=c[t.parte];delete c[t.parte];pintar(c);t.o=novoObj(k,wx,t.y+25);t.dx=0;t.dy=25}
    else{t.o=o;const deitado=o.pose==='cama';t.dx=deitado?0:o.x-(t.x0+t.cam0);t.dy=deitado?100:topoY(o)-t.y0}
  }else return;
  const o=t.o;o.anim=null;o.agua=false;sel=null;marcarSel();
  if(eChar(o)){o.pose=null;o.ex_=null;o.ex='uau';o.cima=true}
  pintar(o);ordenar();Som.toca('pega');
}
function levar(t){
  const o=t.o;o.x=Math.max(20,Math.min(LARG-20,t.x+cam+t.dx));o.y=Math.max(70,Math.min(640,t.y+t.dy));
  const e=elObj(o);e&&e.setAttribute('transform',`translate(${o.x} ${o.y})`);
}
svg.addEventListener('pointermove',e=>{
  const t=toques.get(e.pointerId);if(!t)return;const q=ponto(e);t.x=q.x;t.y=q.y;
  if(!t.mov&&Math.hypot(q.x-t.x0,q.y-t.y0)>10)comecar(t);
  if(t.o)levar(t);
  else if(t.mov&&!t.ui&&!t.alvo&&tela==='lugar'){cam=t.cam0-(q.x-t.x0);mover()}
});
function soltar(e,cancelou){
  const t=toques.get(e.pointerId);if(!t)return;toques.delete(e.pointerId);
  if(t.o){
    const o=t.o;if(tela!=='lugar'||!acha(o.id))return;
    if(eChar(o)){o.ex=null;o.cima=false}
    const b=bolsaPos();
    if(!cancelou&&Math.hypot(t.x-b.x,t.y-b.y)<62){
      if(!eChar(o)&&S.bolsa.length<MAXB){S.bolsa.push(o.t);if(musicaDe===o.id)parar();some(o);Som.toca('brilho');desenharUi();return}
      o.x-=120;
    }
    if(!eChar(o)&&usarEm(o)){if(musicaDe===o.id)parar();return}
    pintar(o);return cair(o);
  }
  if(cancelou||t.mov)return;
  if(t.ui)return acao(t.ui);
  if(tela!=='lugar')return;
  if(t.est!==undefined)pegarEstrela(+t.est);
  else if(t.fx)tocarFx(t.fx);
  else if(t.alvo&&acha(t.alvo.id)){
    const o=t.alvo;
    if(!eChar(o))tocarObj(o);
    else if(t.parte&&o[t.parte]){Som.toca(OBJ[o[t.parte]].som||'toque');reagir(o,'feliz')}
    else if(o.pose==='cama'){Som.toca('boing');pintar(o,1);ordenar();sel=o.id;marcarSel()}
    else{Som.toca('boing');sel=o.id;reagir(o,sorte(['feliz','feliz','uau']));marcarSel()}
  }else{sel=null;marcarSel();if(gaveta){gaveta=null;desenharUi()}}
}
svg.addEventListener('pointerup',e=>soltar(e));
svg.addEventListener('pointercancel',e=>soltar(e,true));
// arrastar até a borda faz o cenário andar
setInterval(()=>{for(const t of toques.values())if(t.o&&tela==='lugar'){
  const m=70,v=t.x<ins.e+m?-1:t.x>W-ins.d-m&&t.y<H-130?1:0;if(v){cam+=v*9;mover();levar(t)}}},16);
for(const n of['touchstart','touchmove','gesturestart','contextmenu','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
addEventListener('resize',ajustar);addEventListener('orientationchange',()=>setTimeout(ajustar,250));
document.addEventListener('visibilitychange',()=>{if(document.hidden){gravar();parar();Som.dormir()}});
addEventListener('pagehide',gravar);

carregar();Som.mudo(S.mudo);ajustar();
if('serviceWorker'in navigator&&location.protocol==='https:'&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('sw.js').catch(()=>{});
