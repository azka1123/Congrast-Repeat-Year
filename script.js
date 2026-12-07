(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const EASE='cubic-bezier(.65,0,.2,1)',sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* ===== EDIT ME ===== */
const PHOTOS=['assets/photo1.jpg','assets/photo2.jpg','assets/photo3.jpg','assets/photo4.jpg','assets/photo5.jpg','assets/photo6.jpg'];
const LETTER=`Dear Viona,

Selamat ulang tahun.

Terima kasih sudah jadi orang yang hangat, tulus, dan selalu bikin hari-hari di sekitarmu terasa lebih ringan.

Semoga di usia yang baru ini kamu makin yakin sama dirimu sendiri, dikelilingi orang-orang baik, dan pelan-pelan sampai ke semua yang kamu impikan.

Hari ini sepenuhnya milikmu. Nikmati ya.

— dari temanmu`;
/* =================== */
const bgm=$('#bgm'),root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let ac,tok=0,cur=-1,busy=false,muted=false;
const live=t=>t===tok;

/* ---------- audio, beat & sfx ---------- */
let an,data;
function initAudio(){try{ac=new (window.AudioContext||window.webkitAudioContext)();
 const s=ac.createMediaElementSource(bgm);an=ac.createAnalyser();an.fftSize=256;data=new Uint8Array(an.frequencyBinCount);s.connect(an);an.connect(ac.destination);}catch(e){an=null}}
function sfx(kind){if(!ac||muted)return;try{const t=ac.currentTime,g=ac.createGain();g.connect(ac.destination);
 if(kind==='whoosh'){const b=ac.createBuffer(1,ac.sampleRate*.8,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
  const n=ac.createBufferSource();n.buffer=b;const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=2;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(3500,t+.6);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+.8);n.connect(f);f.connect(g);n.start(t);}
 else{[0,.07,.14].forEach((o,i)=>{const x=ac.createOscillator(),y=ac.createGain();x.frequency.value=1800+i*600;y.gain.setValueAtTime(.08,t+o);y.gain.exponentialRampToValueAtTime(.0001,t+o+.4);x.connect(y);y.connect(ac.destination);x.start(t+o);x.stop(t+o+.5);});}
}catch(e){}}
let beat=0,bt=0;
function beatTick(now){
 if(an&&!bgm.paused){an.getByteFrequencyData(data);let s=0;for(let i=0;i<6;i++)s+=data[i];const v=s/6/255;if(v>0)beat=Math.max(beat*.9,v>.55?v:0);else beat*=.9;}
 else{beat=Math.max(0,.7-((now-bt)%520)/400)*(bgm.paused?0:1);} /* fallback pulse ~115 bpm */
 root.style.setProperty('--beat',beat.toFixed(2));
}
$('#vol').oninput=e=>{bgm.volume=+e.target.value};
$('#mute').onclick=()=>{muted=!muted;bgm.muted=muted;$('#mute').style.opacity=muted?.4:1};

/* ---------- particles ---------- */
const cv=$('#fx'),cx=cv.getContext('2d');let W,H,P=[];
function size(){const d=Math.min(devicePixelRatio||1,2);W=cv.width=innerWidth*d;H=cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)}
addEventListener('resize',size);size();
const COL=['#f8c8dc','#e8799f','#cdb8f0','#e9cf9b','#fff8f5'];
const rnd=(a,b)=>a+Math.random()*(b-a);
function petal(){P.push({t:'p',x:rnd(0,innerWidth),y:-20,vx:rnd(-.3,.6),vy:rnd(.4,1.1),r:rnd(5,11),a:rnd(0,6),va:rnd(-.03,.03),c:COL[~~rnd(0,3)],life:1e9})}
function burst(x,y,n=40,sp=5){for(let i=0;i<n;i++){const a=rnd(0,6.28),s=rnd(.5,sp);P.push({t:'s',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:rnd(1,3),c:COL[~~rnd(0,5)],life:rnd(50,90),max:90,g:.04})}}
let petals=false,fire=false;
function loop(now){beatTick(now);cx.clearRect(0,0,innerWidth,innerHeight);
 if(petals&&P.length<(reduce?15:70)&&Math.random()<.2)petal();
 if(fire&&Math.random()<.025)burst(rnd(.15,.85)*innerWidth,rnd(.12,.5)*innerHeight,60,6);
 if(Math.random()<.15&&P.length<150)P.push({t:'s',x:rnd(0,innerWidth),y:rnd(0,innerHeight),vx:0,vy:-.2,r:rnd(.8,2),c:'#fff8f5',life:60,max:60,g:0});
 cx.globalCompositeOperation='lighter';
 for(let i=P.length-1;i>=0;i--){const p=P[i];p.x+=p.vx;p.y+=p.vy;
  if(p.t==='p'){p.a+=p.va;p.x+=Math.sin(p.a*2)*.6;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;cx.globalAlpha=.55;cx.beginPath();cx.ellipse(0,0,p.r,p.r*.55,0,0,6.28);cx.fill();cx.restore();if(p.y>innerHeight+20)P.splice(i,1);}
  else{p.vy+=p.g;p.life--;cx.globalAlpha=Math.max(0,p.life/p.max)*(.6+beat*.4);cx.fillStyle=p.c;cx.shadowBlur=10;cx.shadowColor=p.c;cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.28);cx.fill();cx.shadowBlur=0;if(p.life<=0)P.splice(i,1);}}
 cx.globalAlpha=1;cx.globalCompositeOperation='source-over';requestAnimationFrame(loop)}
requestAnimationFrame(loop);

/* ---------- helpers ---------- */
const A=(el,kf,o={})=>el.animate(kf,{duration:1000,easing:EASE,fill:'both',...o}).finished;
const maskReveal=(el,d=1400)=>A(el,[{clipPath:'inset(0 100% 0 0)',opacity:.2,filter:'blur(8px)'},{clipPath:'inset(0 0 0 0)',opacity:1,filter:'blur(0)'}],{duration:d});
function flare(){const f=$('#flare');A(f,[{left:'-30vmax',opacity:0},{opacity:1,offset:.5},{left:'110vw',opacity:0}],{duration:2600});sfx('whoosh')}
function flash(){return A($('#flash'),[{opacity:0},{opacity:.85,offset:.3},{opacity:0}],{duration:700})}
function split(el,txt){el.innerHTML='';[...txt].forEach(c=>{const s=document.createElement('span');s.className='ch';s.textContent=c===' '?'\u00a0':c;el.appendChild(s)});return [...el.children]}
async function letters(chs,t,{gap=70,d=900,from=1.8}={}){chs.forEach((c,i)=>{if(!live(t))return;A(c,[{opacity:0,transform:`scale(${from}) translateY(20px)`,filter:'blur(14px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:d,delay:i*gap})});await sleep(chs.length*gap+d)}
function camera(sc,from,to,d){return A(sc,[{transform:`scale(${from})`},{transform:`scale(${to})`}],{duration:d,easing:'linear'})}

/* ---------- scene scripts ---------- */
const scenes=[
async t=>{const c=$('#introText');c.textContent='';petals=false;
 const sc=$('#s0');camera(sc,1,1.25,12000);await sleep(900);if(!live(t))return;
 A($('#stage'),[{background:'#050003'},{background:'radial-gradient(ellipse at 50% 60%,#5a1838,#12030b 70%)'}],{duration:4000});
 await sleep(1200);flare();c.textContent='THIS IS A SPECIAL DAY...';await maskReveal(c,1800);if(!live(t))return;await sleep(1500);
 await A(c,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.5)',filter:'blur(14px)'}],{duration:700});if(!live(t))return;
 c.textContent='AND THIS STORY IS FOR YOU.';sfx('sparkle');await maskReveal(c,1600);await sleep(2200);if(live(t))go(1)},
async t=>{petals=true;const [a,b]=[$('#s1 .l1'),$('#s1 .l2')];const ch=split(a,'VIONA'),ch2=split(b,'MALEKHA NUGRAHANI');
 camera($('#s1'),.9,1.18,9000);A($('#s1 .title'),[{letterSpacing:'-.05em'},{letterSpacing:'.02em'}],{duration:5000});
 await letters(ch,t,{gap:160,d:1100});sfx('sparkle');letters(ch2,t,{gap:55,d:800,from:1.3});await sleep(5200);if(live(t))go(2)},
async t=>{petals=true;$('#flame').classList.remove('out');$('#cake').classList.remove('zoom');$('#cake').style.animation='';
 const q=[$('#s2 .cap'),$('#cake'),$('#blow')];q.forEach(e=>e.style.opacity=0);
 for(const e of q){if(!live(t))return;A(e,[{opacity:0,transform:'translateY(30px)',filter:'blur(10px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:1200});await sleep(700)}
 const iv=setInterval(()=>{if(!live(t))return clearInterval(iv);const r=$('#flame').getBoundingClientRect();P.push({t:'s',x:r.x+8,y:r.y,vx:rnd(-.5,.5),vy:rnd(-1.2,-.4),r:rnd(1,2.2),c:'#ffe08a',life:50,max:50,g:0})},120)},
async t=>{petals=true;const reel=$('#reel');reel.innerHTML='';
 const kfs=[(r,s)=>[{transform:`translateX(${s*110}vw) rotate(${s*18}deg) scale(1.1)`,filter:'blur(14px)'},{transform:'translateX(0) rotate(-3deg) scale(1)',filter:'blur(0)',offset:.25},{transform:'translateX(0) rotate(2deg) scale(1.12)',offset:1}],
 (r,s)=>[{transform:'scale(2.4)',filter:'blur(18px)'},{transform:'scale(1) rotate(3deg)',filter:'blur(0)',offset:.25},{transform:'scale(1.15) rotate(-2deg)'}],
 (r,s)=>[{transform:`translateY(${s*100}vh) rotateX(40deg)`},{transform:'translateY(0) rotateX(0) rotate(-4deg)',offset:.25},{transform:'translateY(-4vh) rotate(1deg) scale(1.1)'}]];
 for(let i=0;i<PHOTOS.length;i++){if(!live(t))return;const d=document.createElement('div');d.className='ph';d.dataset.n='Viona · '+(i+1);
  const im=new Image();im.src=PHOTOS[i];im.alt='';im.onerror=()=>im.remove();d.appendChild(im);reel.appendChild(d);
  const s=i%2?1:-1,k=kfs[i%3](0,s);if(i)flash();sfx(i%2?'whoosh':'sparkle');
  const pr=A(d,[{opacity:0},{opacity:1}],{duration:200});
  const an=A(d,k,{duration:2800,easing:'cubic-bezier(.2,.8,.2,1)'});await sleep(2300);
  A(d,[{opacity:1},{opacity:0}],{duration:500});await an}
 if(live(t))go(4)},
async t=>{petals=true;const e=$('#env');e.className='env';$('#letterText').textContent='';const b=$('#open');b.style.display='';b.style.opacity=1;
 A(e,[{opacity:0,transform:'scale(.5) translateY(60px)',filter:'blur(12px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:1800})},
async t=>{petals=true;fire=false;const T=$('#finalTitle'),a=$('#s5 .l1'),b=$('#s5 .l2'),f=$('#s5 .final');
 T.style.opacity=0;f.style.opacity=0;$('#stage').style.background='#050003';
 await sleep(1800);if(!live(t))return;const cxp=innerWidth/2,cyp=innerHeight/2;
 for(let i=0;i<30;i++)P.push({t:'s',x:cxp,y:cyp,vx:rnd(-.3,.3),vy:rnd(-.3,.3),r:rnd(1,3),c:'#e9cf9b',life:80,max:80,g:0});
 await sleep(1500);if(!live(t))return;A($('#stage'),[{background:'#050003'},{background:'radial-gradient(ellipse at 50% 55%,#6a1c42,#12030b 70%)'}],{duration:3000});
 T.style.opacity=1;flash();sfx('whoosh');fire=true;camera($('#s5'),1.35,1,9000);
 const c1=split(a,'HAPPY BIRTHDAY'),c2=split(b,'VIONA MALEKHA NUGRAHANI');letters(c1,t,{gap:70,d:1200,from:2.2});await sleep(1400);letters(c2,t,{gap:40,d:900,from:1.3});
 await sleep(2000);A(f,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:2200})}
];

/* ---------- navigation & transitions ---------- */
const TR=[
 (o,n,d)=>[[{opacity:1},{opacity:0}],[{opacity:0},{opacity:1}]],
 (o,n,d)=>[[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(2.2)'}],[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)'}]],
 (o,n,d)=>[[{opacity:1,filter:'blur(0)'},{opacity:0,filter:'blur(30px)'}],[{opacity:0,filter:'blur(30px)'},{opacity:1,filter:'blur(0)'}]],
 (o,n,d)=>[[{transform:'translateX(0)',filter:'blur(0)'},{transform:`translateX(${-110*d}vw)`,filter:'blur(24px)'}],[{transform:`translateX(${110*d}vw)`,filter:'blur(24px)'},{transform:'translateX(0)',filter:'blur(0)'}]],
 (o,n,d)=>[[{opacity:1,filter:'brightness(1)'},{opacity:0,filter:'brightness(3) saturate(1.6)'}],[{opacity:0,filter:'brightness(3)'},{opacity:1,filter:'brightness(1)'}]],
 (o,n,d)=>[[{transform:'rotateY(0)',opacity:1},{transform:`rotateY(${-90*d}deg)`,opacity:0}],[{transform:`rotateY(${90*d}deg)`,opacity:0},{transform:'rotateY(0)',opacity:1}]]
];
const NAMES=['Intro','Name','Cake','Photos','Letter','Finale'];
async function go(n){if(busy||n<0||n>5||n===cur)return;busy=true;const t=++tok,o=cur>=0?$$('.scene')[cur]:null,nw=$$('.scene')[n],dir=n>cur?1:-1;
 if(o){const [ko,kn]=TR[(n)%6](o,nw,dir);if(n%6===0||n===4)flare();if(n%6===1)flash();sfx('whoosh');
  nw.classList.add('on');const d={duration:reduce?1:1000};
  await Promise.all([A(o,ko,{...d,fill:'forwards'}),A(nw,kn,d)]);o.classList.remove('on');o.getAnimations().forEach(a=>a.cancel());nw.getAnimations().forEach(a=>a.cancel());}
 else nw.classList.add('on');
 cur=n;$$('#dots i').forEach((d,i)=>d.classList.toggle('on',i===n));busy=false;scenes[n](t)}
const dots=$('#dots');NAMES.forEach((nm,i)=>{const d=document.createElement('i');d.title=nm;d.onclick=()=>go(i);dots.appendChild(d)});
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);
addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(cur+1);if(e.key==='ArrowLeft')go(cur-1)});

/* ---------- interactions ---------- */
$('#blow').onclick=async()=>{const t=tok,b=$('#blow');b.style.pointerEvents='none';
 A(b,[{opacity:1},{opacity:0}],{duration:500});$('#cake').classList.add('zoom');await sleep(900);
 const r=$('#flame').getBoundingClientRect();$('#flame').classList.add('out');
 for(let i=0;i<5;i++)setTimeout(()=>burst(r.x+8,r.y+10,18,3),i*140);sfx('sparkle');await sleep(1200);
 A($('#flash'),[{opacity:0,background:'#f8c8dc'},{opacity:.9,background:'#f8c8dc',offset:.4},{opacity:0,background:'#f8c8dc'}],{duration:1800});
 await sleep(1600);$('#flash').style.background='#fff';if(live(t)){b.style.pointerEvents='';go(3)}};
$('#open').onclick=async()=>{const t=tok,e=$('#env');A($('#open'),[{opacity:1},{opacity:0}],{duration:400}).then(()=>$('#open').style.display='none');
 e.classList.add('near');await sleep(900);e.classList.add('open');sfx('sparkle');await sleep(2400);if(!live(t))return;
 e.classList.add('read');const el=$('#letterText');for(const ch of LETTER){if(!live(t))return;el.textContent+=ch;await sleep(ch==='\n'?260:48)}
 await sleep(6000);if(live(t))go(5)};
$('#begin').onclick=async()=>{initAudio();if(ac&&ac.state==='suspended')ac.resume();bgm.volume=0;try{await bgm.play()}catch(e){}
 let v=0;const iv=setInterval(()=>{v=Math.min(+$('#vol').value,v+.03);bgm.volume=v;if(v>=+$('#vol').value)clearInterval(iv)},100);
 bt=performance.now();const s=$('#start');await A(s,[{opacity:1},{opacity:0}],{duration:1200});s.remove();go(0)};
})();
