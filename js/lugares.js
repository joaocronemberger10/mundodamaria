// Cada lugar tem 1600 x 600. Chão entre CHAO e 590.
// sup = superfícies onde as coisas param {x1,x2,y, senta?, cama?}
// fx  = coisas do cenário que reagem ao toque {id, n: nº de estados, d(estado), da: itens que solta, sai:[x,y], ate: x, y}
const LARG=1600,CHAO=445;
const piso=(f,l)=>ret(0,430,LARG,170,0,f,0)+rep(12,i=>lin(`M${i*150} 430L${i*150-50} 600`,l,3))+lin(`M0 485H${LARG}M0 545H${LARG}`,l,3);
const arvore=(x,y,k=1)=>g(`translate(${x} ${y}) scale(${k})`,path('M-10 0L-7-60H7L10 0Z','#a8714a')+circ(-28,-78,30,'#6fc46a')+circ(28,-78,30,'#6fc46a')+circ(0,-108,36,'#7ed47a'));
const nuvem=(x,y,k=1)=>g(`translate(${x} ${y}) scale(${k})`,'<path d="M-50 0a22 22 0 0 1 8-42a34 34 0 0 1 62-6a26 26 0 0 1 30 48Z" fill="#fff" opacity=".9"/>');
const caixote=(x,y,w,it,n=3)=>ret(x,y,w,64,6,'#e0a262')+lin(`M${x+4} ${y+32}H${x+w-4}`,'#b87a42')+rep(n,i=>g(`translate(${x+w*(i+.5)/n} ${y+8}) scale(.95)`,OBJ[it].d()))+ret(x,y,w,64,6,'none')+ret(x,y+16,w,48,6,'#e9b06a')+lin(`M${x+6} ${y+40}H${x+w-6}`,'#b87a42');
const planetinha=(x,y,r,f)=>circ(x,y,r,f)+elip(x,y,r*1.7,r*.35,'none','#ffd84d',6);
const caixaReg=st=>ret(-38,-50,76,50,6,'#7f8bb5')+ret(-30,-84,60,30,5,'#3a3350')+txt(0,-61,20,['0,00','2,00','5,00','8,50','9,99'][st],'#7dffb0')+rep(6,i=>ret(-28+(i%3)*20,-42+(i>2?16:0),15,11,3,i===5?'#7ccf5a':'#fff',TR,1.5));

const LUGARES={
casa:{nome:'Casa',cor:'#ff8fbd',
  fundo:()=>ret(0,0,800,440,0,'#ffd9e6',0)+rep(16,i=>ret(i*52,0,24,440,0,'#ffcfe0',0))+ret(800,0,800,440,0,'#cdf0e6',0)+ret(1130,190,470,150,0,'#e9fbf5',0)
    +rep(8,i=>lin(`M${1130+i*60} 190V340`,'#bfe6da',2))+lin('M1130 240H1600M1130 290H1600','#bfe6da',2)
    +piso('#eab884','#d9a068')+ret(0,424,LARG,14,0,'#fff',0)
    +elip(420,530,210,42,'#c7a4ff',0)+elip(420,530,170,31,'#dcc6ff',0)
    // cama
    +ret(28,280,20,190,8,'#b87a42')+ret(290,350,18,120,8,'#b87a42')+ret(40,395,256,56,10,'#fff')+path('M130 392H296V446H130Q118 420 130 392Z','#8fc7ff')+[160,200,240,275].map((x,i)=>estrela(x,414+i%2*16,8,'#fff',0)).join('')+ret(50,372,74,28,12,'#ffe98a')
    // prateleira, quadro e cômoda
    +ret(495,190,210,14,4,'#b87a42')+ret(500,345,190,105,8,'#ffb75a')+ret(512,356,166,38,6,'#ffd08a')+ret(512,402,166,38,6,'#ffd08a')+circ(595,375,5,'#fff')+circ(595,421,5,'#fff')
    +ret(130,80,110,90,8,'#fff')+path('M140 160L170 115L190 140L205 122L230 160Z','#7ed47a')+circ(210,104,9,'#ffd84d')
    +ret(788,0,24,440,0,'#fff')
    // sofá
    +ret(850,335,280,90,24,'#7a86e8')+ret(868,398,244,40,12,'#97a2f5')+ret(838,372,36,80,16,'#7a86e8')+ret(1106,372,36,80,16,'#7a86e8')
    // bancada
    +ret(1180,345,240,105,6,'#fff')+ret(1170,332,260,16,6,'#ff9f43')+lin('M1260 348V448M1340 348V448')+circ(1248,395,4,TR)+circ(1328,395,4,TR)+circ(1354,395,4,TR)
    +ret(1180,150,230,14,4,'#b87a42'),
  sup:[{x1:45,x2:290,y:397,cama:1},{x1:495,x2:705,y:190},{x1:500,x2:690,y:345},{x1:870,x2:1110,y:400,senta:1},{x1:1172,x2:1428,y:333},{x1:1180,x2:1410,y:150}],
  fx:[
    {id:'janela',n:2,x:310,y:70,som:'brilho',d:s=>ret(0,0,150,150,10,s?'#2f3a78':'#a9e4fb')+(s?circ(105,42,19,'#fff3b8',0)+circ(97,37,17,'#2f3a78',0)+[[30,30],[60,60],[35,100],[120,95]].map(p=>estrela(p[0],p[1],6,'#fff3b8',0)).join(''):circ(108,42,19,'#ffd84d',0)+nuvem(55,100,.7))+lin('M75 0V150M0 75H150','#fff',6)+ret(0,0,150,150,10,'none','#fff',8)+path('M-14-10H45Q40 80-14 150Z','#ff9fc4')+path('M164-10H105Q110 80 164 150Z','#ff9fc4')},
    {id:'luz',n:2,x:740,y:0,som:'toque',d:s=>(s?'<path d="M-30 78L-110 430H110L30 78Z" fill="#fff6b0" opacity=".45"/>':'')+lin('M0 0V50',TR,4)+path('M-34 82Q-30 46 0 46Q30 46 34 82Z','#35c4b5')+circ(0,84,9,s?'#fff3a0':'#d9d3e6')},
    {id:'tv',n:4,x:930,y:120,som:'toque',d:s=>ret(0,0,190,118,10,'#443a5c')+ret(9,9,172,100,5,['#2c2540','#8fd8ff','#ffd0e4','#26305e'][s],0)+(s===1?g('translate(95 104) scale(.9)',OBJ.gato.d()):s===2?g('translate(60 104) scale(.8)',OBJ.coelho.d())+g('translate(130 104) scale(.8)',OBJ.ursinho.d()):s===3?planetinha(95,60,20,'#ff8fbd')+estrela(35,35,7,'#fff',0)+estrela(155,85,7,'#fff',0):lin('M25 30L45 15','#6a5f85',4))},
    {id:'geladeira',n:2,x:1455,y:165,som:'toque',da:COMIDAS,quando:1,sai:[45,250],d:s=>ret(0,0,125,285,12,'#8fd8ef')+(s?ret(8,96,109,180,6,'#f4fdff')+lin('M10 155H115M10 215H115','#a9cfe0',4)+g('translate(38 153) scale(.7)',OBJ.suco.d())+g('translate(82 153) scale(.8)',OBJ.maca.d())+g('translate(40 213) scale(.7)',OBJ.bolo.d())+g('translate(86 213) scale(.7)',OBJ.melancia.d())+path('M0 92L-46 108V292L0 280Z','#a9e4f5'):lin('M0 90H125')+ret(12,110,8,60,4,'#fff'))+ret(12,34,8,40,4,'#fff')+coracao(75,45,1.200)}
  ],
  noite:'janela',
  obj:[['ursinho',210,395],['livro',540,190],['planta',590,190],['camera',655,190],['radio',595,345],['almofada',905,400],['gato',420,540],['bolo',1210,333],['suco',1270,333],['pizza',1370,333],['planta',1220,150],['coroa',1290,150],['presente',1360,150],['bola',700,550],['balao',780,480]],
  estrelas:[[272,462],[1118,362],[718,178]],inicio:[[350,545],[1000,540]]},

salao:{nome:'Salão',cor:'#a865d8',
  fundo:()=>ret(0,0,LARG,440,0,'#e8dcff',0)+rep(20,i=>coracao(45+i*84,40+(i%2)*46,.9,'#d9c6ff'))+piso('#f7d9e3','#ecc2d1')+ret(0,424,LARG,14,0,'#fff',0)
    +[150,430].map(x=>elip(x,210,72,98,'#ffd84d')+elip(x,210,60,86,'#d7f4ff')+lin(`M${x-30} 235L${x+15} 165M${x-5} 250L${x+32} 192`,'#fff',7)+ret(x-95,325,190,16,6,'#fff')
      +ret(x-8,440,16,55,3,'#b9b3c6')+elip(x,498,42,10,'#8f88a3')+ret(x-48,408,96,32,12,'#ff6f9f')).join('')
    +ret(642,408,96,32,12,'#35c4b5')+ret(682,440,16,55,3,'#b9b3c6')+elip(690,498,42,10,'#8f88a3')
    +ret(850,175,300,14,4,'#b87a42')+ret(850,280,300,14,4,'#b87a42')
    +ret(1190,358,220,95,10,'#ff9fc4')+ret(1180,345,240,16,6,'#fff')+rep(5,i=>lin(`M${1220+i*40} 366V448`,'#f07fae'))
    +ret(1440,350,150,75,18,'#ffb75a')+ret(1440,402,150,38,12,'#ffd08a')+txt(1300,130,46,'Salão','#a865d8','stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"'),
  sup:[{x1:104,x2:196,y:411,senta:1},{x1:384,x2:476,y:411,senta:1},{x1:642,x2:738,y:411,senta:1},{x1:55,x2:103,y:325},{x1:197,x2:245,y:325},{x1:335,x2:383,y:325},{x1:477,x2:525,y:325},{x1:850,x2:1150,y:175},{x1:850,x2:1150,y:280},{x1:1180,x2:1420,y:345},{x1:1445,x2:1585,y:405,senta:1}],
  fx:[{id:'maquina',n:2,x:690,y:60,som:'boing',maluca:[690,411],d:s=>lin('M0-60V20',TR,12)+lin('M0-60V20','#b9b3c6',6)+path('M-72 110C-80-10 80-10 72 110Q0 88-72 110Z','#ff6f9f')+[-34,0,34].map((x,i)=>circ(x,62-(i===1?14:0),9,['#ffd84d','#35c4b5','#fff'][(i+s)%3])).join('')+estrela(0,18,11)},
    {id:'caixa',n:5,x:1360,y:345,som:'caixa',d:caixaReg},
    {id:'lustre',n:3,x:1000,y:0,som:'toque',d:s=>lin('M0 0V60',TR,4)+circ(0,84,28,['#fff3a0','#ff9fc4','#9fe8f0'][s])+circ(-9,76,6,'#fff',0)}],
  obj:[...[0,1,2,3].map(i=>['spray'+i,885+i*70,175]),...[4,5,6,7].map(i=>['spray'+i,885+(i-4)*70,280]),['tesoura',80,325],['tesoura',500,325],['camera',1230,345],['chapeu',360,325],['planta',222,325],['celular',1290,345],['cachorro',900,545],['festa',980,560]],
  estrelas:[[575,470],[1160,268],[1430,470]],inicio:[[430,411],[800,535]]},

feira:{nome:'Feirinha',cor:'#7ccf5a',
  fundo:()=>ret(0,0,LARG,440,0,'#c8efff',0)+nuvem(250,120)+nuvem(900,90,1.2)+nuvem(1450,130)+path('M0 330Q200 260 420 320T860 300T1300 320T1600 290V440H0Z','#b4e59a','#8fcf78')
    +arvore(610,420,1.5)+arvore(1035,415,1.3)+piso('#f5dfae','#e6c988')
    +ret(40,150,16,300,3,'#b87a42')+ret(544,150,16,300,3,'#b87a42')+rep(9,i=>path(`M${20+i*62} 90H${82+i*62}V160Q${51+i*62} 188 ${20+i*62} 160Z`,i%2?'#fff':'#ff6f6f'))
    +ret(56,262,488,12,3,'#c98544')+ret(56,362,488,12,3,'#c98544')+ret(56,374,488,72,4,'#d99a5c')
    +ret(690,365,290,90,8,'#ffd84d')+ret(680,350,310,18,6,'#fff')+rep(6,i=>circ(730+i*42,410,10,'#ff9f43',0))
    +ret(1330,120,240,330,8,'#d99a5c')+ret(1342,132,216,306,4,'#f7dcb4')+[220,320].map(y=>ret(1342,y,216,12,0,'#d99a5c')).join('')+path('M1315 122L1340 70H1560L1585 122Z','#35c4b5')+txt(1450,109,30,'Padaria','#fff'),
  sup:[{x1:680,x2:990,y:350},{x1:1345,x2:1555,y:220},{x1:1345,x2:1555,y:320},{x1:1345,x2:1555,y:436},{x1:1090,x2:1270,y:365}],
  fx:[...[['maca',68,200],['banana',228,200],['laranja',388,200],['cenoura',68,300],['melancia',228,300],['coco',388,300]].map(([t,x,y],i)=>({id:'cx'+t,n:1,x,y,som:'pega',da:[t],sai:[72,i<3?245:145],d:()=>caixote(0,0,145,t)})),
    {id:'caixa',n:5,x:930,y:350,som:'caixa',d:caixaReg},
    {id:'freezer',n:1,x:1080,y:365,som:'pega',da:['sorvete'],sai:[100,130],d:()=>ret(0,0,200,90,10,'#9fe8f0')+ret(0,0,200,16,6,'#fff')+g('translate(100 82) scale(.75)',OBJ.sorvete.d())+[35,165].map(x=>lin(`M${x-14} 50H${x+14}M${x-7} 38L${x+7} 62M${x+7} 38L${x-7} 62`,'#fff',4)).join('')},
    {id:'sol',n:1,x:1240,y:75,som:'brilho',d:()=>`<g class="gira">${rep(12,i=>g(`rotate(${i*30})`,path('M-7-38L0-54L7-38Z','#ffb03a',0)))}</g>`+circ(0,0,36,'#ffd84d')+olhinhos(0,-4,20)}],
  obj:[['cesta',740,350],['cesta',620,555],['pao',1385,220],['pao',1460,220],['bolo',1525,220],['pizza',1385,320],['suco',1450,320],['suco',1500,320],['pipoca',1400,436],['bolo',1490,436],['cachorro',1040,550],['chapeu',840,350],['balao',1310,480]],
  estrelas:[[575,150],[1300,440],[665,460]],inicio:[[840,420],[480,540]]},

praia:{nome:'Praia',cor:'#35c4b5',
  fundo:s=>ret(0,0,LARG,360,0,s?'#ffb38a':'#aee9ff',0)+(s?ret(0,180,LARG,180,0,'#ffd39a',0):'')+nuvem(420,110)+nuvem(1000,80,1.3)+path('M1040 300Q1160 210 1300 300Z','#8fcf8a',0)+path('M1240 300Q1360 235 1500 300Z','#7abf80',0)
    +ret(0,300,LARG,300,0,s?'#6f9fd8':'#58c7ea',0)+rep(9,i=>lin(`M${900+i*83} ${330+i%3*24}q14-9 28 0t28 0`,'#ffffff99',4))
    +path('M0 345Q500 320 800 380Q960 420 930 600H0Z','#fbe3a6','#f0cf83',6)+lin('M812 378Q985 430 952 600','#fff',12)
    +rep(14,i=>circ(40+i*60,470+(i*53)%110,3,'#e6c272',0))
    // guarda-sol e espreguiçadeira
    +lin('M560 200V470',TR,12)+lin('M560 200V470','#fff',6)+path('M420 235C430 130 690 130 700 235Q665 215 630 235Q595 215 560 235Q525 215 490 235Q455 215 420 235Z','#ff6f9f')+path('M490 235C495 170 520 156 560 156C600 156 625 170 630 235Q595 215 560 235Q525 215 490 235Z','#fff')
    +lin('M455 462V436M660 462V436',TR,10)+ret(440,412,240,28,12,'#ffd84d')+lin('M500 414V438M560 414V438M620 414V438','#ff9f43',5),
  fundoFx:'sol',
  sup:[{x1:445,x2:675,y:414,senta:1}],agua:{x1:955,y1:360},
  fx:[{id:'sol',n:2,x:800,y:90,som:'brilho',muda:1,d:s=>g(s?'translate(0 130)':'',`<g class="gira">${rep(12,i=>g(`rotate(${i*30})`,path('M-7-44L0-62L7-44Z',s?'#ff7a4d':'#ffb03a',0)))}</g>`+circ(0,0,42,s?'#ff9f5a':'#ffd84d')+olhinhos(0,-4,24))},
    {id:'coqueiro',n:1,x:190,y:470,som:'boing',da:['coco','coco','banana'],sai:[45,-170],d:()=>path('M-16 0Q-20-160 20-300L40-296Q10-150 20 0Z','#b87a42')+rep(5,i=>lin(`M${-14+i*4} ${-40-i*50}q16 6 32 2`,'#8c5a3a'))+[[-130,-250],[-100,-345],[20,-385],[150,-345],[170,-250]].map(p=>path(`M30-298Q${(30+p[0])/2-10} ${p[1]-40} ${p[0]} ${p[1]}Q${(30+p[0])/2+10} ${p[1]+25} 30-298Z`,'#58b34a')).join('')+circ(14,-284,15,'#8c5a3a')+circ(44,-280,15,'#8c5a3a')},
    {id:'castelo',n:5,x:800,y:540,som:'solta',d:s=>elip(0,0,85,16,'#eac97e')+(s>0?ret(-55,-50,110,50,4,'#f3d48c'):'')+(s>1?rep(2,i=>ret(-72+i*100,-84,44,84,4,'#f3d48c')):'')+(s>2?ret(-24,-108,48,70,4,'#f3d48c')+path('M-12 0V-22Q0-38 12-22V0Z','#b98d4a'):'')+(s>3?lin('M0-108V-150')+path('M0-150L34-138L0-126Z','#ff6f9f')+circ(-50,-60,6,'#ffc6d9')+circ(50,-60,6,'#ffc6d9'):'')}],
  obj:[['boia',360,535],['balde',700,560],['prancha',90,520],['prancha',330,480],['concha',620,570],['concha',880,575],['caranguejo',480,565],['bola',260,565],['peixe',1130,470],['peixe',1420,505],['boia',1270,440],['chapeu',480,414],['sorvete',640,414],['radio',60,575],['camera',400,565]],
  estrelas:[[245,455],[1540,400],[715,452]],inicio:[[560,414],[760,470]]},

palco:{nome:'Palco',cor:'#ff9f43',
  fundo:()=>ret(0,0,LARG,440,0,'#bfeeff',0)+nuvem(130,90)+nuvem(1480,100)+arvore(70,400,1.5)+arvore(1540,400,1.6)+arvore(215,405,1.1)+ret(0,395,LARG,205,0,'#a8e08a',0)+path('M0 395Q400 375 800 395T1600 395V420H0Z','#a8e08a',0)
    +ret(290,60,1020,400,8,'#8c5a3a')+path('M290 455H1310L1350 520H250Z','#d99a5c')+ret(250,520,1100,40,4,'#b87a42')+rep(9,i=>lin(`M${360+i*110} 456L${345+i*113} 520`,'#b87a42'))
    +ret(50,440,170,24,8,'#c98544')+lin('M72 464V500M198 464V500',TR,10),
  sup:[{x1:52,x2:218,y:441,senta:1}],
  fx:[{id:'cenario',n:4,x:310,y:80,som:'brilho',d:s=>ret(0,0,980,376,0,['#ffe0f0','#d2f5c8','#2b2a5e','#8fdcf2'][s])+[
      ()=>nuvem(150,90)+nuvem(820,110)+[[380,110],[600,110]].map(p=>ret(p[0]-45,p[1]+30,90,236,0,'#e6d6ff')+path(`M${p[0]-58} ${p[1]+32}L${p[0]}  ${p[1]-70}L${p[0]+58} ${p[1]+32}Z`,'#a865d8')+path(`M${p[0]-14} ${p[1]+110}V${p[1]+80}Q${p[0]} ${p[1]+60} ${p[0]+14} ${p[1]+80}V${p[1]+110}Z`,'#ffd84d')).join('')+ret(415,215,150,161,0,'#f1e6ff')+path('M455 376V310Q490 260 525 310V376Z','#8c5a3a')+path('M0 376Q120 300 240 376ZM740 376Q860 300 980 376Z','#a8e08a'),
      ()=>[60,190,330,470,620,760,900].map((x,i)=>arvore(x,370,1.6+i%3*.3)).join('')+[[130,350],[400,355],[700,350]].map(p=>path(`M${p[0]-9} ${p[1]+15}V${p[1]-14}H${p[0]+9}V${p[1]+15}Z`,'#fff')+path(`M${p[0]-28} ${p[1]-12}Q${p[0]} ${p[1]-56} ${p[0]+28} ${p[1]-12}Z`,'#f0584a')).join(''),
      ()=>rep(26,i=>estrela(30+(i*173)%920,25+(i*97)%300,4+i%3*2,'#fff3b8',0))+planetinha(210,120,42,'#ff8fbd')+circ(780,100,34,'#9fe8f0')+path('M480 290C450 200 480 130 500 100C520 130 550 200 520 290Z','#fff')+circ(500,180,15,'#58b3f0')+path('M474 250L445 300L482 288ZM526 250L555 300L518 288Z','#f0584a')+path('M0 376Q490 310 980 376Z','#8f88b8'),
      ()=>rep(14,i=>circ(40+(i*151)%900,40+(i*83)%260,6+i%4*3,'#ffffff66','#fff',2))+[90,250,720,880].map((x,i)=>lin(`M${x} 376q-22-40 0-80t0-80`,i%2?'#58b34a':'#ff8fbd',16)).join('')+g('translate(480 220) scale(2)',OBJ.peixe.d())+g('translate(640 140)',OBJ.peixe.d())+path('M0 376Q490 330 980 376Z','#fbe3a6')][s]()},
    {id:'cortina',n:2,x:310,y:62,som:'solta',d:s=>[0,1].map(l=>{const w=s?488:95;return g(l?'translate(980 0) scale(-1 1)':'',path(`M0 0H${w}V${s?394:380}Q${w/2} ${s?404:396} 0 394Z`,'#e64b6b')+rep(s?7:2,i=>lin(`M${(i+1)*w/(s?8:3)} 12V385`,'#b9304f',4))+(s?'':ret(0,240,97,16,6,'#ffd84d')))}).join('')+rep(10,i=>path(`M${i*98}-2H${i*98+98}V34Q${i*98+49} 66 ${i*98} 34Z`,'#e64b6b'))+lin('M0 0H980','#ffd84d',8)},
    {id:'luzes',n:4,x:800,y:34,som:'toque',d:s=>[-330,-110,110,330].map((x,i)=>{const k=['#d9d3e6','#ffe98a','#ff9fc4','#9fe8f0'][s?(s+i)%3+1:0];return(s?`<path d="M${x-18} 24L${x-85} 430H${x+85}L${x+18} 24Z" fill="${k}" opacity=".3" pointer-events="none"/>`:'')+path(`M${x-14}-18H${x+14}L${x+24} 22H${x-24}Z`,'#443a5c')+elip(x,22,24,8,k)}).join('')}],
  obj:[['violao',400,500],['microfone',800,512],['tambor',1120,505],['maraca',1220,500],['espada',470,512],['varinha',900,512],['coroa',560,508],['cartola',1020,505],['dragao',1200,585],['pipoca',85,441],['coelho',160,575],['camera',800,588],['radio',1420,512],['festa',185,441]],
  estrelas:[[232,425],[1372,505],[1500,455]],inicio:[[680,500],[960,500]]}
};
