// Todos os sons são sintetizados na hora: nenhum arquivo de áudio.
const Som=(()=>{
  let ac,mestre,mudo=false,musica=null;
  function iniciar(){
    if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
      ac=new A();mestre=ac.createGain();mestre.gain.value=mudo?0:.5;mestre.connect(ac.destination)}
    if(ac.state!=='running')ac.resume().catch(()=>{});
  }
  function nota(f,t=0,d=.15,tipo='sine',v=.3,f2){
    if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),i=ac.currentTime+t;
    o.type=tipo;o.frequency.setValueAtTime(f,i);if(f2)o.frequency.exponentialRampToValueAtTime(f2,i+d);
    g.gain.setValueAtTime(.0001,i);g.gain.exponentialRampToValueAtTime(v,i+.012);g.gain.exponentialRampToValueAtTime(.0001,i+d);
    o.connect(g).connect(mestre);o.start(i);o.stop(i+d+.02);
  }
  function chiado(t=0,d=.1,f=1500,v=.25){
    if(!ac)return;const n=Math.ceil(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),x=b.getChannelData(0);
    for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);
    const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();
    q.type='bandpass';q.frequency.value=f;g.gain.value=v;s.buffer=b;s.connect(q).connect(g).connect(mestre);s.start(ac.currentTime+t);
  }
  const tocar={
    pega:()=>nota(420,0,.09,'sine',.25,700),
    solta:()=>nota(300,0,.1,'sine',.3,160),
    toque:()=>nota(620,0,.08,'triangle',.25,820),
    boing:()=>nota(200,0,.3,'sine',.35,620),
    come:()=>[0,.16,.32].forEach(t=>chiado(t,.09,1100,.6)),
    brilho:()=>[784,988,1175,1568].forEach((f,i)=>nota(f,i*.07,.25,'sine',.2)),
    festa:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>nota(f,i*.12,.3,'triangle',.25)),
    agua:()=>{chiado(0,.35,900,.5);nota(700,.05,.2,'sine',.12,250)},
    spray:()=>chiado(0,.4,5000,.35),
    corta:()=>{chiado(0,.05,4000,.5);chiado(.13,.05,4000,.5)},
    gato:()=>{nota(520,0,.16,'triangle',.25,820);nota(820,.15,.3,'triangle',.25,430)},
    cao:()=>{nota(330,0,.1,'sawtooth',.16,180);nota(330,.2,.1,'sawtooth',.16,180)},
    bicho:()=>{nota(900,0,.09,'sine',.2,1300);nota(1100,.12,.1,'sine',.2,1500)},
    dragao:()=>nota(150,0,.45,'sawtooth',.16,75),
    caixa:()=>{nota(1319,0,.1,'square',.09);nota(1760,.1,.3,'square',.09)},
    violao:()=>[196,247,294,392].forEach((f,i)=>nota(f,i*.06,.7,'triangle',.25)),
    tambor:()=>{nota(140,0,.2,'sine',.6,55);chiado(0,.06,700,.3)},
    maraca:()=>{chiado(0,.06,6000,.4);chiado(.14,.06,6000,.4)},
    microfone:()=>[523,587,659,784].forEach((f,i)=>nota(f,i*.15,.2,'sine',.25)),
    foto:()=>{chiado(0,.04,3000,.6);chiado(.1,.05,2000,.5)}
  };
  function ligarMusica(liga){
    clearInterval(musica);musica=null;if(!liga)return;
    const m=[523,0,659,784,0,659,880,784,698,0,587,698,0,587,784,659],b=[131,131,175,196];let i=0;
    const passo=()=>{const f=m[i%16];if(f)nota(f,0,.2,'triangle',.13);if(i%2===0)nota(b[(i>>2)%4],0,.18,'sine',.22);i++};
    passo();musica=setInterval(passo,190);
  }
  return{iniciar,nota,toca:n=>tocar[n]&&tocar[n](),musica:ligarMusica,
    mudo(v){mudo=v;if(mestre)mestre.gain.value=v?0:.5},
    dormir(){ligarMusica(false);if(ac)ac.suspend().catch(()=>{})}};
})();
