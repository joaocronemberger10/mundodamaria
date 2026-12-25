// Desenhos em SVG. Personagens e objetos têm origem (0,0) no chão, ao centro.
const TR='#5b2e52';
const attr=(s,w)=>s?`stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:'';
const path=(d,f,s=TR,w=3)=>`<path d="${d}" fill="${f}" ${attr(s,w)}/>`;
const circ=(x,y,r,f,s=TR,w=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${attr(s,w)}/>`;
const elip=(x,y,a,b,f,s=TR,w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${attr(s,w)}/>`;
const ret=(x,y,w,h,r,f,s=TR,g=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${attr(s,g)}/>`;
const lin=(d,s=TR,w=3)=>path(d,'none',s,w);
const txt=(x,y,s,t,f=TR,extra='')=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" fill="${f}" ${extra}>${t}</text>`;
const g=(t,s)=>`<g transform="${t}">${s}</g>`;
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
function tom(h,k){ // k<0 escurece, k>0 clareia
  const n=parseInt(h.slice(1),16),m=k<0?0:255,a=Math.abs(k);
  return'#'+[16,8,0].map(s=>{const v=n>>s&255;return Math.round(v+(m-v)*a).toString(16).padStart(2,'0')}).join('');
}
const estrela=(x,y,r,f='#ffd23f',s='#d98a00',w=3)=>path(rep(10,i=>{
  const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r;return(i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)})+'Z',f,s,w);
const coracao=(x,y,k,f='#ff5d8f',s=0,w=2)=>g(`translate(${x} ${y}) scale(${k})`,path('M0 9C-16-2-9-13 0-5C9-13 16-2 0 9Z',f,s,w));

/* ---------- opções do personagem ---------- */
const OP={
  pele:['#ffe0cc','#fbd0ae','#f0b98d','#dba274','#c08457','#9c6540','#7a4a2e','#573322'],
  cabCor:['#2b2130','#5a3426','#8c5230','#c98544','#f3cc6b','#e0602f','#ff7eb6','#a865d8','#4d7fe0','#35c4b5','#7ccf5a','#e9e4f0'],
  olhoCor:['#5a3426','#2f8f5b','#3a86d6','#8a5bd1','#d9862e','#44505e'],
  cor:['#ff6f9f','#ff9f43','#ffd84d','#7ccf5a','#35c4b5','#58b3f0','#5b6fe0','#a865d8','#ffffff','#5a5168','#e64b4b','#c49a6c'],
  n:{cab:10,olho:6,boca:6,extra:5,blusa:9,baixo:5,sap:4,cabeca:10,oculos:5}
};
const sorte=a=>a[Math.floor(Math.random()*a.length)],dado=n=>Math.floor(Math.random()*n);
const novoVisual=()=>({pele:sorte(OP.pele),cab:dado(9),cabCor:sorte(OP.cabCor),olho:sorte([0,0,1,3]),olhoCor:sorte(OP.olhoCor),boca:dado(6),extra:dado(5),
  blusa:dado(9),blusaCor:sorte(OP.cor),baixo:dado(5),baixoCor:sorte(OP.cor),sap:dado(4),sapCor:sorte(OP.cor),
  cabeca:Math.random()<.5?0:dado(10),cabecaCor:sorte(OP.cor),oculos:Math.random()<.6?0:dado(5),oculosCor:sorte(OP.cor)});

function cabeloTras(c){
  const k=c.cabCor,d=tom(k,-.15);
  return[
    '',
    path('M-62-142C-76-66-64-48-42-52L42-52C64-48 76-66 62-142Z',d),
    [[-62,-92],[62,-92],[-68,-122],[68,-122],[-62,-154],[62,-154],[-50,-70],[50,-70]].map(p=>circ(p[0],p[1],21,d)).join(''),
    [-1,1].map(s=>elip(s*76,-122,20,36,d)+circ(s*60,-150,7,'#ffd84d')).join(''),
    circ(0,-206,24,d)+lin('M-11-210Q0-222 12-208',tom(k,.25)),
    path('M30-188C106-204 112-108 80-70C80-108 68-138 38-150Z',d)+circ(42,-178,8,'#ff6f9f'),
    circ(0,-158,84,d),
    [-1,1].map(s=>elip(s*60,-98,14,15,d)+elip(s*63,-76,13,14,d)+elip(s*63,-55,11,13,d)+circ(s*63,-44,5,'#ff6f9f')).join(''),
    path('M-63-145C-76-92-64-80-44-84L44-84C64-80 76-92 63-145Z',d),
    ''][c.cab];
}
function cabeloFrente(c){
  const k=c.cabCor,luz=tom(k,.28);
  const lado=path('M-60-132C-68-214 68-214 60-132C52-156 40-168 20-174C4-158-28-154-44-160C-53-152-56-146-60-132Z',k)+lin('M-34-186Q-14-197 8-194',luz,5);
  const franja=path('M-61-124C-70-214 70-214 61-124C59-140 55-148 50-153Q0-166-50-153C-55-148-59-140-61-124Z',k)+lin('M-34-184Q-12-195 12-192',luz,5)+lin('M-18-158L-15-170M16-158L13-170',tom(k,-.2),2.5);
  if(c.cab===9)return'';
  if(c.cab===2)return[[-46,-168],[46,-168],[-26,-186],[26,-186],[0,-192],[-14,-172],[14,-174]].map(p=>circ(p[0],p[1],19,k)).join('')+lin('M-8-200Q2-205 10-199',luz,4);
  if(c.cab===6)return path('M-59-138C-62-206 62-206 59-138C48-162 30-170 0-170C-30-170-48-162-59-138Z',k,k,2)+[[-40,-200],[-10,-216],[26,-206],[54,-180],[-60,-168]].map(p=>lin(`M${p[0]} ${p[1]}q6-7 12 0`,luz,3)).join('');
  return[1,7,8].includes(c.cab)?franja:lado;
}
function rosto(c,ex){
  let o=c.olho,b=c.boca;const y=-132;
  if(ex==='feliz'){o=2;b=1}if(ex==='comendo'){o=2;b=6}if(ex==='dorme'){o=7;b=3}if(ex==='uau'){o=0;b=3}
  const aberto=(x,m=1)=>elip(x,y,13,16*m,'#fff',TR,2.5)+circ(x+(x<0?1.5:-1.5),y+2,9,c.olhoCor,0)+circ(x+(x<0?1.5:-1.5),y+2,5,'#2b1b2e',0)+circ(x-3,y-4,4,'#fff',0);
  const riso=x=>lin(`M${x-12} ${y+4}Q${x} ${y-12} ${x+12} ${y+4}`,TR,4.5),fecha=x=>lin(`M${x-12} ${y}Q${x} ${y+11} ${x+12} ${y}`,TR,4);
  const cil=[-1,1].map(s=>lin(`M${s*35} ${y-9}l${s*8}-6M${s*37} ${y-2}l${s*8}-2`,TR,3)).join('');
  const olhos=[
    aberto(-23)+aberto(23),aberto(-23)+aberto(23)+cil,riso(-23)+riso(23),aberto(-23)+riso(23),
    [-23,23].map(x=>elip(x,y,13,16,'#fff',TR,2.5)+estrela(x,y+1,10,c.olhoCor,0)).join(''),
    [-23,23].map(x=>elip(x,y,13,16,'#fff',TR,2.5)+coracao(x,y+1,.8)).join(''),'',fecha(-23)+fecha(23)][o];
  const boca=[
    lin('M-11-108Q0-96 11-108',TR,3.5),path('M-14-110Q0-107 14-110Q11-91 0-91Q-11-91-14-110Z','#a02c50')+path('M-7-95Q0-101 7-95Q0-90-7-95Z','#ff8fa8',0),
    lin('M-11-108Q0-98 11-108',TR,3.5)+path('M0-103h9v5a4.500 4.500 0 0 1-9 0Z','#ff7d9c',TR,2.5),
    elip(0,-103,6,7,'#a02c50'),lin('M-7-104Q4-98 11-109',TR,3.5),
    path('M-10-105Q-5-111 0-107Q5-111 10-105Q0-94-10-105Z','#e8436f',TR,2),elip(0,-104,12,6,'#a02c50')+circ(20,-106,3,'#ffd84d',0)][b];
  const bl=c.extra;
  const mais=(bl===1||bl===2||bl===4?elip(-40,-113,9,6,'#ff7f8f',0)+elip(40,-113,9,6,'#ff7f8f',0):'')
    +(bl===2||bl===3?[[-41,-116],[-34,-112],[-28,-117],[41,-116],[34,-112],[28,-117]].map(p=>circ(p[0],p[1],1.8,tom(c.pele,-.4),0)).join(''):'')
    +(bl===4?estrela(-41,-114,7,'#ffd84d',0)+coracao(41,-114,.55):'');
  const cej=[-1,1].map(s=>lin(`M${s*14} ${y-22}Q${s*24} ${y-29} ${s*33} ${y-22}`,tom(c.cabCor,-.35),4)).join('');
  return mais+cej+`<g class="${ex?'':'pisca'}">${olhos}</g>`+lin('M-3-117Q0-114 3-117',tom(c.pele,-.4),3)+boca;
}
function enfeite(c){
  const k=c.cabecaCor||'#ff6f9f',d=tom(k,-.18);
  return['',
    path('M38-184L62-200V-168Z',k)+path('M38-184L14-200V-168Z',k)+circ(38,-184,7,d),
    path('M-34-182L-40-222L-17-204L0-230L17-204L40-222L34-182Q0-192-34-182Z','#ffd84d')+circ(0,-201,5,k)+circ(-21,-194,3.5,k)+circ(21,-194,3.5,k),
    path('M-60-160C-58-218 58-218 60-160Q0-178-60-160Z',k)+path('M0-172Q60-178 88-152Q50-158 14-158Z',d)+circ(0,-203,5,d),
    rep(5,i=>{const a=i*1.256;return circ(+(38+11*Math.cos(a)).toFixed(1),+(-184+11*Math.sin(a)).toFixed(1),8,k)})+circ(38,-184,7,'#ffd84d'),
    [-1,1].map(s=>path(`M${s*20}-190L${s*50}-222L${s*56}-168Z`,k)+path(`M${s*32}-190L${s*47}-207L${s*50}-178Z`,tom(k,.5),0)).join(''),
    lin('M-60-146C-60-218 60-218 60-146',TR,13)+lin('M-60-146C-60-218 60-218 60-146',k,7)+[-1,1].map(s=>ret(s*62-11,-154,22,34,10,k)).join(''),
    path('M-62-156C-62-222 62-222 62-156Z',k)+ret(-65,-168,130,20,10,d)+circ(0,-214,13,tom(k,.4)),
    [-1,1].map(s=>elip(s*24,-222,13,34,k)+elip(s*24,-218,6,22,tom(k,.55),0)).join('')+lin('M-52-172Q0-206 52-172',d,7),
    path('M0-186L-13-196L0-250L13-196Z','#ffe98a')+lin('M-9-206L8-212M-6-222L5-226',k,4)+lin('M-50-172Q0-204 50-172',k,8)][c.cabeca];
}
function oculos(c){
  const k=c.oculosCor||'#ff6f9f',h=lin('M-9-133Q0-139 9-133M-38-134L-57-138M38-134L57-138',k,4);
  return['',h+circ(-23,-132,17,'#ffffff55',k,4.5)+circ(23,-132,17,'#ffffff55',k,4.5),
    h+coracao(-23,-130,1.75,tom(k,-.1),TR,1.5)+coracao(23,-130,1.75,tom(k,-.1),TR,1.5)+lin('M-33-137l5-5M13-137l5-5','#fff',3),
    h+ret(-41,-146,34,26,9,'#3a3350',k,4)+ret(7,-146,34,26,9,'#3a3350',k,4)+lin('M-33-128l10-11M15-128l10-11','#ffffff99',3),
    h+estrela(-23,-132,23,'#ffffff66',k,4.5)+estrela(23,-132,23,'#ffffff66',k,4.5)][c.oculos];
}
function blusa(c){
  const k=c.blusaCor,d=tom(k,-.22),m=k==='#ffffff'?'#ff6f9f':'#ffffff',base=path('M-23-92Q0-84 23-92L31-42Q0-35-31-42Z',k);
  return[base,
    base+lin('M-25-77Q0-70 25-77M-27-64Q0-57 27-64M-29-51Q0-44 29-51',m,5),
    base+coracao(0,-63,1.2,m),base+estrela(0,-63,14,m,0),
    base+[[-15,-76],[4,-70],[18,-60],[-18,-57],[-2,-52],[14,-46]].map(p=>circ(p[0],p[1],3.5,m,0)).join(''),
    path('M-23-92Q0-84 23-92L48-22Q0-8-48-22Z',k)+lin('M-28-58Q0-51 28-58',d,5)+lin('M-46-27Q0-13 46-27',m,4),
    base+txt(0,-52,24,'10',m),
    base+path('M-15-72H15L18-42Q0-37-18-42Z',d)+lin('M-13-72L-17-90M13-72L17-90',d,6)+circ(-12,-69,2.5,'#ffd84d',0)+circ(12,-69,2.5,'#ffd84d',0),
    path('M-24-92L-4-86L-6-39Q-20-39-32-42Z',k)+path('M24-92L4-86L6-39Q20-39 32-42Z',k)+path('M-4-86H4L6-39H-6Z','#fff')][c.blusa];
}
function parteBaixo(c,sent){
  const k=c.baixoCor,d=tom(k,-.2),pe=c.pele,a=sent?-24:0; // sentado: pernas mais curtas
  const perna=(s,cor,y1=-44,y2=-8+a)=>lin(`M${s*14} ${y1}V${y2}`,TR,21)+lin(`M${s*14} ${y1}V${y2}`,cor,15);
  let r=perna(-1,pe)+perna(1,pe);
  if(c.baixo===1)r+=perna(-1,k,-44,-13+a)+perna(1,k,-44,-13+a);
  if(c.baixo===4)r+=perna(-1,k,-44,-13+a)+perna(1,k,-44,-13+a)+[-1,1].map(s=>lin(`M${s*14-6} -26h12M${s*14-6} -36h12`,'#fff',3)).join('');
  r+=[-1,1].map(s=>sapato(c,s,a)).join('');
  if(c.baixo===0)r+=path('M-29-48H29L31-24Q16-20 3-24L0-33L-3-24Q-16-20-31-24Z',k);
  if(c.baixo===1||c.baixo===4)r+=path('M-28-48H28L27-33Q0-26-27-33Z',k);
  if(c.baixo===2)r+=path('M-27-50H27L43-21Q0-9-43-21Z',k)+lin('M-12-42L-17-20M12-42L17-20',d);
  if(c.baixo===3)r+=path('M-27-50H27L52-28Q44-14 34-22Q26-10 16-19Q8-8 0-18Q-8-8-16-19Q-26-10-34-22Q-44-14-52-28Z',tom(k,.35))+path('M-27-52H27L36-34Q0-24-36-34Z',k);
  return r;
}
function sapato(c,s,a){
  const k=c.sapCor,x=s*17;
  return g(`translate(0 ${a})`,[
    path(`M${x-12}-1Q${x-14}-17 ${x}-16Q${x+15}-15 ${x+13}-1Z`,k)+lin(`M${x-11}-2H${x+12}`,'#fff',4),
    path(`M${x-11}-1V-25H${x+10}V-14Q${x+15}-9 ${x+13}-1Z`,k)+lin(`M${x-9}-20H${x+8}`,tom(k,.45),4),
    path(`M${x-13}-1Q${x-12}-12 ${x}-11Q${x+13}-12 ${x+13}-1Z`,k)+circ(x,-9,3.5,'#fff',0),
    ret(x-13,-5,26,5,2,k)+lin(`M${x-9}-5Q${x}-16 ${x+9}-5`,k,4)][c.sap]);
}
function personagem(c,o={}){
  const ex=o.ex||'',cima=o.cima,m=cima?-112:-58,man=c.blusa===7?tom(c.blusaCor,.15):c.blusaCor;
  const braco=s=>{const d=cima?`M${s*22}-82Q${s*46}-84 ${s*54} ${m}`:`M${s*22}-82Q${s*38}-76 ${s*44} ${m}`;
    const e=cima?`M${s*22}-82L${s*36}-85`:`M${s*22}-82L${s*32}-73`;
    return lin(d,TR,19)+lin(d,c.pele,13)+lin(e,TR,23)+lin(e,man,17)};
  const tem=(slot,t,s)=>c[slot]&&!o.semItens?`<g data-p="${slot}" transform="${t}">${OBJ[c[slot]].d()}${s||''}</g>`:'';
  let s=cabeloTras(c)+parteBaixo(c,o.sent)+braco(-1)+braco(1)+blusa(c)
    +tem('waist','translate(0 -22)')
    +circ(-57,-132,10,c.pele)+circ(57,-132,10,c.pele)+elip(0,-140,58,53,c.pele)+rosto(c,ex)+cabeloFrente(c)
    +oculos(c)+(c.hat&&!o.semItens?'':enfeite(c))
    +tem('hat','translate(0 -174) scale(1.35)')
    +tem('hand',`translate(50 ${m+14})`)+(c.hand&&!o.semItens?circ(46,m,8,c.pele):'');
  if(o.sent)s=g('translate(0 34)',s);
  return s;
}

/* ---------- objetos ---------- */
const lata=k=>ret(-11,-42,22,42,4,'#f4f1f8')+ret(-11,-32,22,20,0,k)+path('M-9-42Q0-54 9-42Z','#b9b3c6')+ret(-4,-57,8,9,2,k);
const olhinhos=(x,y,d=14)=>circ(x-d/2,y,3.4,'#2b1b2e',0)+circ(x+d/2,y,3.4,'#2b1b2e',0)+circ(x-d/2-1,y-1.200,1.2,'#fff',0)+circ(x+d/2-1,y-1.200,1.2,'#fff',0)+lin(`M${x-3} ${y+5}q3 3 6 0`,TR,2);
const OBJ={
  maca:{tipo:'come',d:()=>path('M0-34C-26-44-28 0-8 0Q0-3 8 0C28 0 26-44 0-34Z','#f0474f')+lin('M0-34Q0-42 5-46')+path('M4-41Q16-50 20-40Q11-34 4-41Z','#7ccf5a')},
  banana:{tipo:'come',d:()=>path('M-24-32C-20-2 14 6 28-18C10-10-6-18-13-36Z','#ffd84d')+lin('M-19-36L-22-42',TR,6)},
  laranja:{tipo:'come',d:()=>circ(0,-19,19,'#ff9f43')+path('M0-37Q12-48 17-38Q9-32 0-37Z','#7ccf5a')+circ(-7,-24,2,'#fff8',0)},
  melancia:{tipo:'come',d:()=>path('M-34-34H34A34 34 0 0 1-34-34Z','#4fb35a')+path('M-27-33H27A27 27 0 0 1-27-33Z','#ff5d6c',0)+[-14,0,14].map(x=>elip(x,-24,2,3.500,'#3a2030',0)).join('')},
  cenoura:{tipo:'come',d:()=>lin('M0-38L-8-52M0-38V-56M0-38L9-52','#58b34a',7)+path('M-12-36Q0-44 12-36L1 0Z','#ff8a34')+lin('M-7-27H0M1-17H5',tom('#ff8a34',-.25),2.5)},
  sorvete:{tipo:'come',d:()=>path('M-15-32H15L0 0Z','#e9b06a')+lin('M-8-30L4-11M8-30L-4-11','#c98544',2)+circ(0,-41,18,'#ff9fc4')+circ(0,-60,12,'#fff3d6')+circ(3,-74,5,'#e64b4b')},
  bolo:{tipo:'come',d:()=>path('M-28-4V-32H28V-4Q0 3-28-4Z','#ffe2a8')+path('M-30-38Q0-46 30-38V-24Q22-16 15-25Q7-14 0-24Q-8-14-15-25Q-22-16-30-24Z','#ff8fbd')+circ(0,-46,6,'#e64b4b')},
  pao:{tipo:'come',d:()=>path('M-30 0Q-38-32 0-32Q38-32 30 0Z','#dfa05a')+lin('M-14-25L-8-13M0-27L5-14M14-25L19-13','#ffe2a8',4)},
  pizza:{tipo:'come',d:()=>path('M-26-44Q0-56 26-44L0 0Z','#ffd36b')+lin('M-26-45Q0-57 26-45','#c98544',8)+circ(-7,-33,5,'#e64b4b',0)+circ(8,-29,5,'#e64b4b',0)+circ(0,-16,4,'#e64b4b',0)},
  pipoca:{tipo:'come',d:()=>[-13,0,13,-7,8].map((x,i)=>circ(x,i>2?-52:-42,10,'#fff6d8')).join('')+path('M-22-40H22L16 0H-16Z','#fff')+path('M-14-40H-6L-6 0H-11ZM4-40H13L10 0H4Z','#f0474f',0)+lin('M-22-40H22L16 0H-16Z')},
  suco:{tipo:'come',d:()=>path('M-15-44H15L11 0H-11Z','#ffb03a')+path('M-15-44H15L14-34H-14Z','#ffffff99',0)+lin('M4-40L12-64H20','#ff6f9f',5)},
  coco:{tipo:'come',d:()=>circ(0,-22,22,'#8c5a3a')+elip(0,-38,14,6,'#fff')+lin('M3-38L12-60','#35c4b5',5)},
  ursinho:{som:'bicho',d:()=>circ(-15,-52,8,'#c98a5a')+circ(15,-52,8,'#c98a5a')+elip(0,-15,19,16,'#c98a5a')+circ(0,-40,20,'#d99b69')+elip(0,-34,9,7,'#f6d3ae',0)+olhinhos(0,-42)+elip(-17,-4,9,6,'#d99b69')+elip(17,-4,9,6,'#d99b69')+coracao(0,-14,.8)},
  bola:{som:'boing',quica:1,d:()=>circ(0,-22,22,'#fff')+path('M0-22L-8-43A22 22 0 0 1 14-39Z','#ff6f9f',0)+path('M0-22L21-16A22 22 0 0 1 6-1Z','#58b3f0',0)+path('M0-22L-14-5A22 22 0 0 1-22-24Z','#ffd84d',0)+circ(0,-22,22,'none')},
  basquete:{som:'boing',quica:1,d:()=>circ(0,-22,22,'#f08a3c')+lin('M-22-22H22M0-44V0M-15-38Q-2-22-15-6M15-38Q2-22 15-6',TR,2.5)},
  livro:{som:'toque',d:()=>ret(-20,-48,40,48,4,'#5b6fe0')+ret(-20,-48,9,48,3,'#4253b8')+estrela(5,-27,10,'#ffd84d',0)},
  celular:{som:'caixa',d:()=>ret(-13,-46,26,46,6,'#5a5168')+ret(-9,-41,18,33,3,'#9fe8f0',0)+rep(4,i=>circ(i%2?4:-4,i>1?-22:-33,3,['#ff6f9f','#ffd84d','#7ccf5a','#a865d8'][i],0))},
  balao:{som:'boing',flutua:1,d:()=>lin('M0-52Q8-28 0 0',TR,2)+path('M0-52C-34-66-30-116 0-116C30-116 34-66 0-52Z','#ff6f9f')+path('M-5-46L0-53L5-46Z','#ff6f9f')+elip(-11,-95,5,10,'#ffffff88',0)},
  varinha:{som:'brilho',magia:1,d:()=>lin('M0 0V-40',TR,9)+lin('M0 0V-40','#a865d8',4)+estrela(0,-52,18)},
  espada:{som:'corta',d:()=>path('M-5-18V-66L0-76L5-66V-18Z','#d9e3ee')+ret(-14,-20,28,6,3,'#ffd84d')+ret(-4,-14,8,14,3,'#8c5230')},
  violao:{som:'violao',d:()=>ret(-4,-92,8,46,2,'#8c5230')+ret(-7,-100,14,13,3,'#5a3426')+path('M0-54C-18-56-18-38-14-34C-30-24-22 0 0 0C22 0 30-24 14-34C18-38 18-56 0-54Z','#f0a552')+circ(0,-30,7,'#5a3426')+lin('M-2-90V-14M2-90V-14','#fff',1)},
  tambor:{som:'tambor',topo:1,d:()=>ret(-28,-38,56,36,5,'#e64b4b')+lin('M-26-32L-13-6L0-32L13-6L26-32','#ffd84d',3)+elip(0,-38,28,9,'#fff6e2')},
  maraca:{som:'maraca',d:()=>lin('M0 0V-26',TR,10)+lin('M0 0V-26','#c98544',5)+elip(0,-42,15,18,'#7ccf5a')+lin('M-14-42Q0-35 14-42','#ffd84d',5)},
  microfone:{som:'microfone',d:()=>path('M-5-32H5L3 0H-3Z','#5a5168')+circ(0,-40,12,'#c9c4d6')+lin('M-9-44H9M-10-37H10',TR,1.5)},
  radio:{som:'toque',musica:1,d:()=>lin('M-18-44V-56H18V-44',TR,4)+ret(-36,-46,72,46,8,'#a865d8')+circ(-19,-21,12,'#3a3350')+circ(19,-21,12,'#3a3350')+circ(-19,-21,4,'#ffd84d',0)+circ(19,-21,4,'#ffd84d',0)+ret(-9,-40,18,8,2,'#9fe8f0',TR,2)},
  camera:{som:'foto',flash:1,d:()=>ret(-13,-45,26,12,3,'#5a5168')+ret(-25,-37,50,37,6,'#ff8fbd')+circ(0,-18,13,'#fff')+circ(0,-18,8,'#3a3350')+circ(-3,-21,2.5,'#fff',0)+circ(18,-30,3,'#ffd84d',0)},
  chapeu:{tipo:'hat',d:()=>elip(0,-6,50,11,'#f3cc6b')+path('M-28-7C-28-42 28-42 28-7Q0 1-28-7Z','#f3cc6b')+lin('M-27-12Q0-3 27-12','#ff6f9f',7)},
  coroa:{tipo:'hat',d:()=>path('M-27 0L-32-32L-14-18L0-40L14-18L32-32L27 0Q0-7-27 0Z','#ffd84d')+circ(0,-14,5,'#e64b4b')+circ(-17,-10,3.500,'#58b3f0')+circ(17,-10,3.500,'#58b3f0')},
  cartola:{tipo:'hat',d:()=>ret(-23,-46,46,44,4,'#443a5c')+ret(-23,-19,46,10,0,'#e64b4b')+elip(0,-3,38,8,'#443a5c')},
  festa:{tipo:'hat',d:()=>path('M-23 0L0-52L23 0Q0-8-23 0Z','#35c4b5')+circ(-7,-13,4,'#ffd84d',0)+circ(6,-24,4,'#ff6f9f',0)+circ(11,-8,3,'#fff',0)+circ(0,-54,8,'#ff6f9f')},
  boia:{tipo:'waist',som:'agua',d:()=>path('M-50-12A50 17 0 1 0 50-12A50 17 0 1 0-50-12ZM-26-16A26 7 0 1 1 26-16A26 7 0 1 1-26-16Z','#ff9fc4').replace('<path','<path fill-rule="evenodd"')+path('M36-20C48-34 30-48 40-62C48-74 64-66 60-52L68-46L58-44C56-32 62-20 48-12Z','#ff9fc4')+circ(51,-58,2.500,'#2b1b2e',0)},
  balde:{som:'toque',d:()=>lin('M-20-36Q0-62 20-36',TR,4)+path('M-22-38H22L16 0H-16Z','#58b3f0')+estrela(0,-19,9,'#ffd84d',0)},
  prancha:{som:'agua',d:()=>path('M0-120C24-92 22-26 8 0H-8C-22-26-24-92 0-120Z','#35c4b5')+lin('M0-108V-8','#fff',5)+path('M-15-72H15V-58H-15Z','#ffd84d',0)},
  concha:{som:'brilho',d:()=>path('M0 0L-22-20C-20-40 20-40 22-20Z','#ffc6d9')+lin('M0-3L-12-28M0-3V-33M0-3L12-28','#e88aad',2.5)},
  planta:{som:'toque',d:()=>path('M0-28C-30-34-26-62-22-66C-8-58 0-48 0-28C0-52 8-70 20-74C30-58 20-34 0-28Z','#58b34a')+path('M-18-30H18L13 0H-13Z','#ff9f43')},
  almofada:{som:'solta',d:()=>path('M-32-2Q-28-20-32-38Q0-32 32-38Q28-20 32-2Q0-8-32-2Z','#c7a4ff')+coracao(0,-19,1,'#fff')},
  presente:{som:'brilho',surpresa:1,d:()=>ret(-24,-36,48,36,4,'#ff6f9f')+ret(-5,-36,10,36,0,'#ffd84d',0)+ret(-28,-46,56,13,4,'#ff8fbd')+path('M0-46C-24-70-28-46 0-46C28-46 24-70 0-46Z','#ffd84d')},
  cesta:{som:'toque',d:()=>lin('M-24-32Q0-70 24-32',TR,8)+lin('M-24-32Q0-70 24-32','#c98544',4)+path('M-32-34H32L25 0H-25Z','#e9b06a')+lin('M-29-22H29M-27-11H27','#c98544',3)},
  tesoura:{tipo:'corta',som:'corta',d:()=>lin('M-10-58L6-20M10-58L-6-20',TR,9)+lin('M-10-58L6-20M10-58L-6-20','#d9e3ee',4)+circ(-10,-10,9,'none','#ff6f9f',6)+circ(10,-10,9,'none','#ff6f9f',6)},
  gato:{bicho:1,som:'gato',d:()=>lin('M20-10Q44-14 36-42',TR,12)+lin('M20-10Q44-14 36-42','#f6a04d',7)+elip(0,-15,24,15,'#f6a04d')+path('M-26-58L-22-34H22L26-58L10-50H-10Z','#f6a04d')+elip(0,-38,25,20,'#f6a04d')+lin('M-5-57V-49M5-57V-49','#c96f22',3)+olhinhos(0,-40,20)+elip(-10,-2,7,4,'#fff')+elip(10,-2,7,4,'#fff')},
  cachorro:{bicho:1,som:'cao',d:()=>lin('M22-16Q36-22 34-36',TR,11)+lin('M22-16Q36-22 34-36','#fff3e0',6)+elip(0,-15,24,15,'#fff3e0')+elip(0,-42,25,22,'#fff3e0')+path('M-20-58C-42-60-38-26-26-28Q-20-40-14-54Z','#8c5a3a')+path('M20-58C42-60 38-26 26-28Q20-40 14-54Z','#8c5a3a')+olhinhos(0,-42,18)+elip(0,-38,4,3,TR,0)+lin('M-16-21Q0-14 16-21','#e64b4b',6)+elip(-10,-2,7,4,'#fff')+elip(10,-2,7,4,'#fff')},
  coelho:{bicho:1,som:'bicho',d:()=>[-1,1].map(s=>elip(s*10,-70,7,22,'#fff')+elip(s*10,-68,3,14,'#ffc6d9',0)).join('')+elip(0,-15,22,15,'#fff')+elip(0,-40,22,19,'#fff')+olhinhos(0,-41,17)+circ(-15,-35,4,'#ffc6d9',0)+circ(15,-35,4,'#ffc6d9',0)},
  caranguejo:{bicho:1,som:'bicho',d:()=>lin('M-20-10L-32-2M-22-16L-36-12M20-10L32-2M22-16L36-12',TR,5)+[-1,1].map(s=>lin(`M${s*18}-22L${s*32}-34`,TR,6)+circ(s*34,-40,9,'#f0584a')).join('')+elip(0,-16,24,16,'#f0584a')+olhinhos(0,-19,16)},
  peixe:{bicho:1,som:'agua',d:()=>path('M18-20L40-36V-4Z','#ff9f43')+elip(0,-20,27,18,'#ffb75a')+lin('M4-35Q-4-20 4-5','#fff',6)+circ(-13,-24,5,'#fff',TR,2)+circ(-14,-24,2.500,'#2b1b2e',0)+lin('M-24-13q5 3 8-1',TR,2)},
  dragao:{bicho:1,som:'dragao',d:()=>path('M14-26L44-52L42-14Z','#ffd84d')+path('M-14-26L-44-52L-42-14Z','#ffd84d')+elip(0,-16,22,16,'#6cc36a')+elip(0,-12,12,11,'#fff0b8',0)+path('M-14-58L-17-72L-5-62ZM14-58L17-72L5-62Z','#fff0b8')+elip(0,-44,24,20,'#7ed47a')+olhinhos(0,-46,20)+elip(-11,-2,8,4,'#7ed47a')+elip(11,-2,8,4,'#7ed47a')},
  unicornio:{bicho:1,som:'brilho',d:()=>path('M24-34C46-40 48-10 38-4C40-18 32-22 24-24Z','#ff9fc4')+[-15,-5,9,19].map(x=>ret(x-5,-18,10,18,4,'#fff')).join('')+elip(2,-28,27,16,'#fff')+elip(-19,-56,17,18,'#fff')+elip(-28,-48,12,9,'#ffe3ee')+path('M-20-72L-26-98L-13-76Z','#ffd84d')+path('M-14-76C10-80 14-46 2-34C0-50-4-60-14-66Z','#c7a4ff')+circ(-23,-58,3.500,'#2b1b2e',0)+estrela(10,-26,7,'#ffd84d',0)}
};
['#ff7eb6','#4d7fe0','#7ccf5a','#a865d8','#f3cc6b','#e0602f','#2b2130','#35c4b5'].forEach((k,i)=>OBJ['spray'+i]={tipo:'tinta',cor:k,som:'spray',d:()=>lata(k)});
const COMIDAS=Object.keys(OBJ).filter(k=>OBJ[k].tipo==='come');
