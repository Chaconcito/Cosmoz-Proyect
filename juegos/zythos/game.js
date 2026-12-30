{
'use strict';
// ───────────────────────── utilidades ─────────────────────────
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const R0=Math.round;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TS=32;let MW=120, MH=90;
let S={music:0.5,sfx:0.7,lang:'es'};
try{Object.assign(S,JSON.parse(localStorage.getItem('cosmoz_settings')||'{}'))}catch(e){}
const saveSettings=()=>{try{localStorage.setItem('cosmoz_settings',JSON.stringify(S))}catch(e){}};
const L=()=>T[S.lang];
const tr=o=>o[S.lang]||o.es;
const MALT=Object.fromEntries(MALTS.map(m=>[m.id,m]));
const HOP=Object.fromEntries(HOPS.map(h=>[h.id,h]));
const BEER=Object.fromEntries(BEERS.map(b=>[b.id,b]));
const ORE=Object.fromEntries(ORES.map(o=>[o.id,o]));
const beerGroup=b=>MALT[b.malt].g;
const fmt=n=>Math.floor(n).toLocaleString(S.lang==='es'?'es-CO':'en-US');
const PF='"VT323", monospace';const PF8='"Press Start 2P", monospace';

// ───────────────────────── audio (chiptune) ─────────────────────────
let AC=null,mG=null,sG=null,musicOn=false;
function audioInit(){
 if(AC)return;
 try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return}
 mG=AC.createGain();sG=AC.createGain();mG.connect(AC.destination);sG.connect(AC.destination);
 const dl=AC.createDelay();dl.delayTime.value=.375;const fb=AC.createGain();fb.gain.value=.3;
 window._dl=dl;dl.connect(fb);fb.connect(dl);dl.connect(mG);
 setVol();startMusic();
}
function setVol(){if(!AC)return;mG.gain.value=S.music*0.5;sG.gain.value=S.sfx*0.5}
function tone(f,t0,dur,type,vol,dest,attack){
 const o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.value=f;
 g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+(attack||0.005));g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
 o.connect(g);g.connect(dest||sG);o.start(t0);o.stop(t0+dur+0.05);return g;
}
const CHORDS=[[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,62]];
const mf=n=>440*Math.pow(2,(n-69)/12);
let mStep=0,mNext=0;
function startMusic(){if(musicOn)return;musicOn=true;mNext=AC.currentTime+0.1;setInterval(musicTick,100)}
function musicTick(){
 if(!AC||S.music<=0.001)return;
 const st=0.1875;
 while(mNext<AC.currentTime+0.35){
  const bar=Math.floor(mStep/32)%4,ch=CHORDS[bar],s=mStep%32;
  if(s%2===0){const n=ch[(s/2)%4]+12;tone(mf(n),mNext,0.16,'square',0.022,mG)}
  if(s%8===0)tone(mf(ch[0]-12),mNext,0.6,'triangle',0.09,mG);
  if(s%8===4)tone(mf(ch[1]-12),mNext,0.4,'triangle',0.07,mG);
  if(s%4===2&&Math.random()<0.5){const g=tone(mf(ch[(Math.random()*4)|0]+24),mNext,0.25,'square',0.018,mG);g.connect(window._dl)}
  mNext+=st;mStep++;
 }
}
const SFX={
 click(){const t=AC.currentTime;tone(880,t,.05,'square',.05)},
 coin(){const t=AC.currentTime;tone(988,t,.08,'square',.06);tone(1319,t+.07,.22,'square',.06)},
 plant(){const t=AC.currentTime;tone(196,t,.12,'triangle',.18);tone(294,t+.05,.1,'square',.04)},
 harvest(){const t=AC.currentTime;[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.05,.12,'square',.05))},
 brew(){const t=AC.currentTime;for(let i=0;i<7;i++)tone(200+Math.random()*300,t+i*.06,.06,'square',.04)},
 level(){const t=AC.currentTime;[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,t+i*.09,.25,'square',.06))},
 err(){const t=AC.currentTime;tone(110,t,.2,'square',.07)},
 mine(){const t=AC.currentTime;tone(1568,t,.04,'square',.05);tone(784,t+.02,.08,'triangle',.12)},
 door(){const t=AC.currentTime;tone(392,t,.07,'square',.05);tone(523,t+.07,.1,'square',.05)},
};
const sfx=n=>{if(AC&&S.sfx>0)try{SFX[n]()}catch(e){}};

// ───────────────────────── píxeles ─────────────────────────
function mkCanvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c}
const pr=(c,x,y,w,h,col)=>{if(col)c.fillStyle=col;c.fillRect(R0(x),R0(y),R0(w),R0(h))};
function pcirc(c,x,y,r,col){if(col)c.fillStyle=col;x=R0(x);y=R0(y);for(let dy=-r;dy<=r;dy++){const w=Math.floor(Math.sqrt(r*r-dy*dy+r*.8));c.fillRect(x-w,y+dy,w*2+1,1)}}
function pell(c,x,y,rx,ry,col){if(col)c.fillStyle=col;x=R0(x);y=R0(y);for(let dy=-ry;dy<=ry;dy++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(dy*dy)/((ry+.5)*(ry+.5)))));c.fillRect(x-w,y+dy,w*2+1,1)}}
function spark(c,x,y,col,big){x=R0(x);y=R0(y);c.fillStyle=col;c.fillRect(x,y-2,1,5);c.fillRect(x-2,y,5,1);if(big){c.fillRect(x,y-3,1,7);c.fillRect(x-3,y,7,1);c.fillStyle='#fff';c.fillRect(x,y,1,1)}}
// cuantiza a 15 bits (5 por canal), recorta el alfa y añade contorno oscuro
function crisp(cv,outline,olc){
 const c=cv.getContext('2d'),W=cv.width,H=cv.height,d=c.getImageData(0,0,W,H),p=d.data;
 for(let i=0;i<p.length;i+=4){if(p[i+3]<128){p[i+3]=0;continue}p[i+3]=255;p[i]=(p[i]>>3)*8.2|0;p[i+1]=(p[i+1]>>3)*8.2|0;p[i+2]=(p[i+2]>>3)*8.2|0}
 if(outline){const o=olc||[27,22,38];const a=new Uint8Array(W*H);for(let i=0;i<W*H;i++)a[i]=p[i*4+3]?1:0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(a[i])continue;if((x>0&&a[i-1])||(x<W-1&&a[i+1])||(y>0&&a[i-W])||(y<H-1&&a[i+W])){p[i*4]=o[0];p[i*4+1]=o[1];p[i*4+2]=o[2];p[i*4+3]=255}}}
 c.putImageData(d,0,0);return cv;
}
function bake(w,h,fn,outline){const cv=mkCanvas(w,h),c=cv.getContext('2d');fn(c);return crisp(cv,outline)}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16);

// ───────────────────────── imágenes ─────────────────────────
const IMG={};let CHM={},MLM={},ENVM={};
function loadImg(k,src){return new Promise(r=>{const i=new Image();i.onload=()=>{IMG[k]=i;r()};i.onerror=()=>r();i.src=src})}
async function loadAll(){
 const [a,b]=await Promise.all([fetch('img/meta_chars.json').then(r=>r.json()),fetch('img/meta_malt.json').then(r=>r.json())]);
 CHM=a;MLM=b;const keys=[...Object.keys(a),...Object.keys(b)];let done=0;
 await Promise.all(keys.map(k=>loadImg(k,'img/'+k+'.png').then(()=>{done++;$('#loadbar').style.width=(done/keys.length*100)+'%'})));
 ENVM=await fetch('img/env/meta_env.json').then(r=>r.json());await Promise.all(Object.keys(ENVM).map(k=>loadImg(k,'img/env/'+k+'.png')));
 await loadImg('logo','img/logo16.png');
 try{await Promise.race([Promise.all([document.fonts.load('20px "VT323"'),document.fonts.load('8px "Press Start 2P"'),document.fonts.load('24px "Cosmoz Display"')]),new Promise(r=>setTimeout(r,3000))])}catch(e){}
}
const meta=k=>CHM[k]||MLM[k]||ENVM[k];
function drawFrame(c,k,row,col,x,y,flip,src){
 const m=meta(k);if(!m)return;const im=src||IMG[k];if(!im)return;
 const n=m.rows[row]||m.rows[0];col=col%n;x=R0(x);y=R0(y);
 if(flip){c.save();c.translate(x,0);c.scale(-1,1);c.drawImage(im,col*m.w,row*m.h,m.w,m.h,-(m.w>>1),y-m.h,m.w,m.h);c.restore()}
 else c.drawImage(im,col*m.w,row*m.h,m.w,m.h,x-(m.w>>1),y-m.h,m.w,m.h);
}
const tintCache={};
function tinted(k,hex){
 if(!hex)return IMG[k];const key=k+hex;if(tintCache[key])return tintCache[key];
 const im=IMG[k],cv=mkCanvas(im.width,im.height);const c=cv.getContext('2d');c.drawImage(im,0,0);
 const d=c.getImageData(0,0,cv.width,cv.height),p=d.data;
 const tr_=parseInt(hex.slice(1,3),16),tg=parseInt(hex.slice(3,5),16),tb=parseInt(hex.slice(5,7),16);
 for(let i=0;i<p.length;i+=4){if(p[i+3]<10)continue;const r=p[i],g=p[i+1],b=p[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/510,s=(mx-mn)/255;
  if(s<0.2&&l>0.42&&!(r>g+18&&r>b+25)){const f=l*1.18;p[i]=clamp(tr_*f,0,255);p[i+1]=clamp(tg*f,0,255);p[i+2]=clamp(tb*f,0,255)}}
 c.putImageData(d,0,0);return tintCache[key]=cv;
}
// íconos pixel
const ICON={};
function srmRGB(ebc){const s=ebc*0.508;return [255*Math.pow(.975,s),255*Math.pow(.88,s),255*Math.pow(.7,s)].map(v=>Math.round(clamp(v,8,255)))}
const ebcCss=e=>{const [r,g,b]=srmRGB(e);return `rgb(${r},${g},${b})`};
function shade(hex,f){const n=parseInt(hex.slice(1),16);const r=clamp(((n>>16)&255)*f,0,255),g=clamp(((n>>8)&255)*f,0,255),b=clamp((n&255)*f,0,255);return `rgb(${r|0},${g|0},${b|0})`}
function hopCone(c,x,y,col){ // 7x9
 const d=shade(col,.62),l=shade(col,1.2);
 pr(c,x+3,y,1,1,'#4f7a2c');pr(c,x+2,y+1,3,1,col);pr(c,x+1,y+2,5,2,col);pr(c,x,y+4,7,2,col);pr(c,x+1,y+6,5,2,col);pr(c,x+2,y+8,3,1,col);
 pr(c,x+1,y+3,5,1,d);pr(c,x,y+5,7,1,d);pr(c,x+1,y+7,5,1,d);pr(c,x+2,y+2,1,1,l);pr(c,x+1,y+4,1,1,l);pr(c,x+2,y+6,1,1,l);
}
// ícono de la lámina con otro color: rampa oscuro, color y claro según el brillo de cada píxel
function recolIcon(k,ok,col){const b=AT(k),o=mkCanvas(b.width,b.height),c=o.getContext('2d');c.drawImage(b,0,0);const d=c.getImageData(0,0,o.width,o.height),p=d.data;
 for(let i=0;i<p.length;i+=4){if(!p[i+3]||!ok(p[i],p[i+1],p[i+2]))continue;const l=(p[i]*.35+p[i+1]*.5+p[i+2]*.15)/160;for(let q=0;q<3;q++)p[i+q]=l<1?col[q]*(.25+.75*l):Math.min(255,col[q]+(255-col[q])*(l-1)*.9)}
 c.putImageData(d,0,0);return o}
const hexRGB=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));
const hopIcon=id=>recolIcon('i_hop',(r,g,b)=>g>r&&g>b+10,hexRGB(HOP[id].col));
const beerIcon=ebc=>recolIcon('i_mug',(r,g,b)=>r>g+18&&g>b+18&&r>120,srmRGB(ebc));
function maltIcon(id){const m=MALT[id],mm=MLM[m.img];const cv=mkCanvas(mm.w,mm.h);cv.getContext('2d').drawImage(IMG[m.img],3*mm.w,0,mm.w,mm.h,0,0,mm.w,mm.h);return cv}
function packet(kind,col,glyph){return bake(24,26,c=>{
 pr(c,4,2,16,22,col);pr(c,4,2,16,3,shade(col,.7));pr(c,4,22,16,2,shade(col,.7));pr(c,5,3,2,18,shade(col,1.25));
 pr(c,7,7,10,12,'#F6F6F6');pr(c,7,18,10,1,'#c9c4d4');glyph(c);
},true)}
function buildIcons(){
 const gcol=['#8a6212','#7a2a22','#3a2a20'];
 MALTS.forEach(m=>{ICON['m'+m.id]=maltIcon(m.id).toDataURL();
  const gc=['#e8c56a','#b2452f','#3a2a20'][m.g];
  ICON['sm'+m.id]=packet('m',gcol[m.g],c=>{for(const [x,y] of [[9,10],[13,9],[10,14],[14,13]]){pr(c,x,y,2,3,gc);pr(c,x,y,1,1,shade('#ffffff',.9))}}).toDataURL()});
 HOPS.forEach(h=>{ICON['h'+h.id]=hopIcon(h.id).toDataURL();ICON['sh'+h.id]=packet('h','#2D6B37',c=>hopCone(c,9,8,h.col)).toDataURL()});
 BEERS.forEach(b=>{ICON['b'+b.id]=beerIcon(b.ebc).toDataURL()});
 ORES.forEach(o=>{const m=ENVM[o.a];if(!m)return;const c=mkCanvas(m.w,m.h);drawFrame(c.getContext('2d'),o.a,o.row,o.col,m.w/2,m.h);ICON['o'+o.id]=c.toDataURL()});
 ICON.unknown=bake(24,26,c=>{pr(c,5,5,14,19,'#2a2735');pr(c,6,6,12,17,'#1d1b26');c.fillStyle='#6a6578';[[10,9,4,2],[14,11,2,3],[12,14,2,2],[12,18,2,2]].forEach(([x,y,w,h])=>c.fillRect(x,y,w,h))},true).toDataURL();
 ICON.bag=AT('i_bag').toDataURL();
 ICON.gear=AT('i_gear').toDataURL();
 const ac={};ALIENS.forEach(k=>{const m=CHM[k];const c=mkCanvas(m.w,m.h);drawFrame(c.getContext('2d'),k,0,0,m.w/2,m.h);ac[k]=c.toDataURL()});ICON.alien=ac;
}
const charURL={};

// ───────────────────────── guardado ─────────────────────────
let DB=null,UID=null;
(async()=>{try{if(!window.claude||!window.claude.use)return;const db=await window.claude.use('db');const u=await window.claude.use('user');if(db&&u){UID=await u.id();DB=db}}catch(e){DB=null}})();
const slotPath=i=>'data/users/'+UID+'/village'+i;
const Store={
 // partidas del mundo abierto (versión anterior): solo se leen
 async old(i){let l=null;try{l=JSON.parse(localStorage.getItem('cosmoz_slot'+i)||'null')}catch(e){}
  if(!l&&DB&&UID){try{const s=await Promise.race([DB.doc('data/users/'+UID+'/slot'+i).get(),new Promise((_,j)=>setTimeout(()=>j('t'),5000))]);if(s.exists)l=JSON.parse(s.data().json)}catch(e){}}return l},
 async get(i){
  let loc=null;try{loc=JSON.parse(localStorage.getItem('cosmoz_village'+i)||'null')}catch(e){}
  if(DB&&UID){try{const s=await Promise.race([DB.doc(slotPath(i)).get(),new Promise((_,j)=>setTimeout(()=>j('t'),5000))]);if(s.exists){const d=JSON.parse(s.data().json);if(!loc||(d.saved||0)>=(loc.saved||0))return d}}catch(e){}}
  return loc;
 },
 async set(i,data){
  const js=JSON.stringify(data);try{localStorage.setItem('cosmoz_village'+i,js)}catch(e){}
  if(DB&&UID){try{await DB.doc(slotPath(i)).set({json:js,saved:data.saved})}catch(e){}}
 },
 async del(i){try{localStorage.removeItem('cosmoz_village'+i)}catch(e){};if(DB&&UID){try{await DB.doc(slotPath(i)).delete()}catch(e){}}}
};

// ───────────────────────── canvas en baja resolución ─────────────────────────
const cv=$('#cv'),ctx=cv.getContext('2d');
const lo=mkCanvas(320,200),lc=lo.getContext('2d');
let ZOOM=0,VW=0,VH=0,DPR=1,PXS=2,LW=320,LH=200,LS=1; // LS<1: vista alejada, se dibuja reducido
const isTouch=('ontouchstart' in window)||navigator.maxTouchPoints>0;let ROT=false;
function resize(){DPR=Math.min(window.devicePixelRatio||1,3);
 // en celular vertical se gira la vista para jugar siempre en horizontal
 ROT=isTouch&&innerHeight>innerWidth;const de=document.documentElement;de.classList.toggle('rot',ROT);
 VW=ROT?innerHeight:innerWidth;VH=ROT?innerWidth:innerHeight;
 de.style.setProperty('--rw',VW+'px');de.style.setProperty('--rh',VH+'px');de.style.setProperty('--vw',VW/100+'px');de.style.setProperty('--vh',VH/100+'px');
 de.classList.toggle('compact',Math.min(VW,VH)<520);cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);
 const zd=clamp(Math.min(VW/600,VH/380),0.6,2.6);const lv=z=>{const n=Math.round(zd*DPR)+z;return n>=1?n:1/(2-n)};
 // el tope para alejar es ver el mapa completo
 let fit=Math.min(cv.width/(MW*TS),cv.height/(MH*TS));if(fit>=1)fit=Math.floor(fit);while(lv(ZOOM+1)<=fit)ZOOM++;PXS=Math.max(lv(ZOOM),fit);
 LS=Math.min(1,PXS);LW=Math.ceil(cv.width/PXS);LH=Math.ceil(cv.height/PXS);lo.width=Math.ceil(LW*LS);lo.height=Math.ceil(LH*LS);lc.imageSmoothingEnabled=LS<1}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,250));resize();
// Android: al primer toque intenta pantalla completa y bloquear en horizontal (si el navegador lo permite)
if(isTouch)addEventListener('pointerdown',function fs(){removeEventListener('pointerdown',fs,true);const d=document.documentElement;
 try{if(document.fullscreenEnabled&&!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{}).finally(()=>setTimeout(resize,300))}catch(e){}},true);
function present(){ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;if(LS<1)ctx.drawImage(lo,0,0);else ctx.drawImage(lo,0,0,LW*PXS,LH*PXS)}
// estrellas pixel
const STARS=Array.from({length:220},()=>({x:Math.random(),y:Math.random(),b:Math.random(),p:Math.random()*6,g:Math.random()<.07}));
const nebCache={};
function nebula(w,h){const k=w+'x'+h;if(nebCache[k])return nebCache[k];
 const cvn=mkCanvas(w,h),c=cvn.getContext('2d'),d=c.createImageData(w,h),p=d.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,b=BAYER[(y&3)*4+(x&3)];
  const a1=1-Math.hypot(x/w-.78,y/h-.22)/.55,a2=1-Math.hypot(x/w-.15,y/h-.85)/.45;
  let r=11,g=11,bl=15;const s1=Math.floor(clamp(a1,0,1)*3+b)/3,s2=Math.floor(clamp(a2,0,1)*3+b)/3;
  r+=s1*34+s2*30;g+=s1*18+s2*14;bl+=s1*52+s2*0;p[i]=r;p[i+1]=g;p[i+2]=bl;p[i+3]=255}
 c.putImageData(d,0,0);return nebCache[k]=cvn}
function drawStars(c,w,h,t,par){
 c.drawImage(nebula(w,h),0,0);
 for(const s of STARS){const x=R0(((s.x*w-(par||0)*(0.3+s.b))%w+w)%w),y=R0(s.y*h);const on=Math.sin(t*1.6+s.p)>-.3;
  if(s.g){if(on)spark(c,x,y,'#D7AC53',s.b>.6)}else{c.fillStyle=s.b>.7?(on?'#F6F6F6':'#8a86a0'):s.b>.35?'#a7a3b3':'#5d5870';c.fillRect(x,y,1,1)}}
}
// viaje espacial (pantalla inicial)
const WARP=Array.from({length:260},()=>({x:(Math.random()-.5)*2,y:(Math.random()-.5)*2,z:Math.random()*4+.1,g:Math.random()<.06}));
function drawWarp(c,W,H,dt,t){
 c.drawImage(nebula(W,H),0,0);
 const cx=W/2+R0(Math.sin(t*.3)*W*.04),cy=H*.45+R0(Math.cos(t*.23)*H*.03),f=Math.max(W,H)*.5,sp=1.1;
 for(const s of WARP){const pz=s.z;s.z-=dt*sp;if(s.z<.06){s.x=(Math.random()-.5)*2;s.y=(Math.random()-.5)*2;s.z=4;s.g=Math.random()<.06;continue}
  const x1=cx+s.x/pz*f,y1=cy+s.y/pz*f,x2=cx+s.x/s.z*f,y2=cy+s.y/s.z*f;if(x2<-4||x2>W+4||y2<-4||y2>H+4)continue;
  const b=1-s.z/4,col=s.g?'#D7AC53':b>.75?'#F6F6F6':b>.45?'#a7a3b3':'#5d5870';c.fillStyle=col;
  const n=Math.max(1,Math.min(24,Math.ceil(Math.hypot(x2-x1,y2-y1))));for(let i=0;i<=n;i++){c.fillRect(R0(x1+(x2-x1)*i/n),R0(y1+(y2-y1)*i/n),1,1)}
  if(b>.85)c.fillRect(R0(x2)-1,R0(y2),3,1)}
}
// planetas pixel con difuminado ordenado
const planetCache={};
const PKP={p1:[[['#3a2410','#7a5220','#b9853a','#dcb95a','#f6e3a0']],[['#4a2c10','#94602a','#cf9440','#eccb70','#fff3c4']]],
 p2:[[['#2c1016','#5e2426','#944036','#c4735a','#eaa584']],[['#3a0f14','#8a2a22','#cf4a2c','#f08a3c','#ffd08a']]],
 p3:[[['#150f28','#2f2250','#4c3a78','#6d579e','#a48fd6']],[['#1d1038','#4a2470','#7a3fa8','#a862d8','#dba6ff']]]};
function planetCv(r,kind){
 r=Math.max(8,Math.round(r/4)*4);const key=kind+r;if(planetCache[key])return planetCache[key];
 const ring=kind==='zythos',pad=ring?Math.ceil(r*.75):2,W=2*(r+pad),cvp=mkCanvas(W,W),c=cvp.getContext('2d'),d=c.createImageData(W,W),p=d.data,cx=W/2,cy=W/2;
 const PAL=PKP[kind]?PKP[kind]:kind==='zythos'?[[['#0f2128','#173a3c','#22585a','#2f7a72','#5fbfa3'],['#132a2a','#1e4a44','#2c6a5e','#3f8f78','#78d4b0']],[['#2a2210','#4a3a18','#7a5f24','#b58c48','#D7AC53']]]:
  [[['#1e1610','#3a2a1c','#5a4330','#7d6146','#a08560']],[['#22252e','#3b4150','#59616f','#7d8592','#a3aab4']]];
 const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
 const PP=PAL.map(g=>g.map(s=>s.map(hex)));
 const ca=Math.cos(-.25),sa=Math.sin(-.25);
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){
  const dx=(x+.5-cx)/r,dy=(y+.5-cy)/r,d2=dx*dx+dy*dy,i=(y*W+x)*4,b=BAYER[(y&3)*4+(x&3)];
  let col=null;
  const rx=dx*ca+dy*sa,ry=-dx*sa+dy*ca,e=(rx/1.65)**2+(ry/.3)**2;const onRing=ring&&e>.72&&e<1&&!(e>.84&&e<.87);
  if(d2<=1){
   if(onRing&&ry>0)col=(e>.9?PP[1][0][4]:PP[1][0][3]);
   else{const dz=Math.sqrt(1-d2),li=clamp(-.55*dx-.6*dy+.58*dz,0,1);
    let band;if(kind==='zythos'){const v=Math.sin(dy*10+Math.sin(dx*4)*.8);band=v>.55?1:0}else{const v=Math.sin(dy*7+Math.sin(dx*5+dy*3)*1.2);band=v>.6?1:0}
    let idx=Math.floor(li*4.6+b*.9);idx=clamp(idx,0,4);const set=kind==='zythos'?(band?PP[0][1]:PP[0][0]):(band?PP[1][0]:PP[0][0]);col=set[idx];}
  }else if(onRing&&!(ry<0&&d2<=1))col=(e>.9?PP[1][0][4]:PP[1][0][2+(b>.5?1:0)]);
  if(col){p[i]=col[0];p[i+1]=col[1];p[i+2]=col[2];p[i+3]=255}
 }
 c.putImageData(d,0,0);return planetCache[key]={cv:cvp,off:W/2};
}
function drawPlanet(c,x,y,r,kind){const pc=planetCv(r,kind);c.drawImage(pc.cv,R0(x-pc.off),R0(y-pc.off));if(kind==='zythos'){pcirc(c,x+r*1.45,y-r*.95,Math.max(2,R0(r*.08)),'#cfc8dc');pcirc(c,x-r*1.35,y-r*1.1,Math.max(1,R0(r*.05)),'#9a8fb0')}}
// la nave en vuelo (diseño original, tres cuadros con llama) o posada en otro planeta
function drawRocket(c,x,y,flame,t){if(flame)drawFrame(c,'shipfly',0,((t*9)|0)%3,x,y+34);else{const im=AT('shipmini');c.drawImage(im,R0(x-im.width/2),R0(y+30-im.height))}}

const Q=[];let modalOpen=false,modalFn=null;
function queue(o){Q.push(o);if(!modalOpen)nextQ()}
function nextQ(){const o=Q.shift();if(!o){return false}
 if(o.nv){const v=allV().find(v=>v.id===o.nv);if(!v||!v.nw)return nextQ();openWelcome(v)}
 else if(o.portal){if(G.portal)return nextQ();portalTalk()}
 else if(o.note)openNote(o.note);
 else if(o.story)storyModal(o.story,o.id);else if(o.html&&!o.lvl)openModal(o.html+`<div class="row"><button class="gold" data-a="_x">${L().continue}</button></div>`);else if(o.lvl)openModal(`<h2>${esc(o.title)}</h2>${o.html}<div class="chips"><span class="chip">${L().lvl} ${o.lvl}</span></div><div class="row" style="justify-content:flex-end"><button class="gold" data-a="ok">${L().continue}</button></div>`,{ok:closeModal});
 return true}
function storyModal(kind,id){
 const Lx=L();let title,img,body,chips='';
 if(kind==='malt'){const m=MALT[id];title=Lx.newMalt;img=ICON['m'+id];body=`<h3>${esc(tr(m.name))}</h3><p>${esc(tr(m.story))}</p>`;chips=`<span class="chip">${tr(GROUPS[m.g].name)}</span><span class="chip">${m.ebc} EBC <span class="swatch" style="background:${ebcCss(m.ebc)}"></span></span>`}
 else if(kind==='hop'){const h=HOP[id];title=Lx.newHop;img=ICON['h'+id];body=`<h3>${esc(tr(h.name))}</h3><p>${esc(tr(h.story))}</p>`;chips=`<span class="chip">α ${h.aa}%</span>`}
 else{const b=BEER[id];title=Lx.newBeer;img=ICON['b'+id];body=`<h3>${esc(tr(b.name))}</h3><p>${esc(tr(b.story))}</p>`;chips=beerChips(b)+(G.best?.[id]?`<span class="chip">${u('bestN')}: <b>${G.best[id]}/10</b></span>`:'')}
 openModal(`<h2>${esc(title)}</h2><div class="story"><div class="pic"><img src="${img}" alt=""></div><div>${body}<div class="chips">${chips}</div></div></div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="gold" data-a="ok">${Lx.continue}</button></div>`,{ok:closeModal});
}
function beerChips(b){const Lx=L();return `<span class="chip">${esc(tr(GROUPS[beerGroup(b)].name))}</span><span class="chip">${Lx.abv} ${b.abv}%</span><span class="chip">${b.ibu} IBU</span><span class="chip">${b.ebc} EBC <span class="swatch" style="background:${ebcCss(b.ebc)}"></span></span><span class="chip">${b.ferm==='L'?Lx.lager:Lx.ale}</span><span class="chip">${esc(tr(MALT[b.malt].name))} + ${esc(tr(HOP[b.hop].name))}</span>`}
let curBanner=null;
function openModal(html,acts,onRender){
 if(curBanner)html=`<img class="banner" src="img/env/${curBanner}.png" alt="">`+html;modalOpen=true;$('#mcard').innerHTML=`<button class="x sm" data-a="_x" aria-label="${L().close}">✕</button>`+html;$('#modal').classList.add('on');modalFn=acts||{};if(onRender)onRender();
}
function closeModal(){curBanner=null;modalOpen=false;$('#modal').classList.remove('on');modalFn=null;$('#mcard').innerHTML='';if(!nextQ()){hud();putNow()}}
$('#modal').addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b){if(e.target.id==='modal')closeModal();return}
 const a=b.dataset.a;sfx('click');if(a==='_x'){closeModal();return}
 if(modalFn&&modalFn[a])modalFn[a](b.dataset.v,b);
});
function toast(msg){const tc=$('#toasts');for(const x of tc.children)if(x.textContent===msg)return;while(tc.children.length>=3)tc.firstChild.remove();const d=document.createElement('div');d.className='toast';d.textContent=msg;tc.appendChild(d);setTimeout(()=>d.remove(),2600)}


// ───────────────────────── pantallas de menú ─────────────────────────
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));if(id!=='intro')$('#intro').style.display='none'}
function textTitle(){const Lx=L();$('#bNew').textContent=Lx.newGame;$('#bLoad').textContent=Lx.loadGame;$('#bSet').textContent=Lx.settings;$('#tTag').textContent=S.lang==='es'?'— CERVEZA ARTESANAL · ZYTHOS —':'— CRAFT BEER · ZYTHOS —';document.documentElement.lang=S.lang}
function goTitle(){ZOOM=0;resize();mode='title';G=null;document.body.classList.remove('play');$('#hud').classList.remove('on');textTitle();show('title')}
$('#bNew').onclick=()=>{audioInit();sfx('click');slotScreen('new')};
$('#bLoad').onclick=()=>{audioInit();sfx('click');slotScreen('load')};
$('#bSet').onclick=()=>{audioInit();sfx('click');settingsScreen('title')};
$('#slotsBack').onclick=()=>{sfx('click');goTitle()};
async function slotScreen(kind){
 const Lx=L();show('slots');$('#slotsT').textContent=kind==='new'?Lx.chooseSlot:Lx.loadGame;$('#slotsBack').textContent=Lx.back;
 const list=$('#slotList');list.innerHTML='<p class="mut">…</p>';
 const data=await Promise.all([0,1,2].map(i=>Store.get(i))),old=await Promise.all([0,1,2].map(i=>data[i]?null:Store.old(i)));
 const render=()=>{list.innerHTML=data.map((d,i)=>{
  const info=d?`<b>${esc(d.name)}</b><div class="slotstats"><span class="chip">${Lx.lvl} ${d.lvl}</span><span class="chip price">✦ ${fmt(d.money)} ${Lx.credits}</span></div><div class="mut">${u('day')+' '+d.day+' · '+(d.vs||[]).length+' '+u('villagers').toLowerCase()} · ${new Date(d.saved).toLocaleDateString(S.lang==='es'?'es-CO':'en-US')}</div>`:`<b>${Lx.slot} ${i+1}</b><div class="mut">${Lx.empty}</div>`;
  const img=d?`<img src="${charURL[d.gender]}" width="40" height="56" alt="">`:`<div class="emptyslot"></div>`;
  if(!d&&old[i]&&kind==='load'){const o=old[i];return `<div class="slot"><img src="${charURL[o.gender]||charURL.f}" width="40" height="56" alt=""><div class="info"><b>${esc(o.name)}</b><div class="mut">${u('old')} · ${Lx.lvl} ${o.lvl}</div><div class="mut">${u('conv')}</div></div><div class="row"><button class="gold sm" data-s="${i}" data-k="conv">${u('convert')}</button></div></div>`}
  let btns='';
  if(kind==='new')btns=`<button class="gold sm" data-s="${i}" data-k="new">${Lx.newGame}</button>`+(d?`<button class="sm danger" data-s="${i}" data-k="del">🗑 ${Lx.del}</button>`:'');
  else btns=d?`<button class="gold sm" data-s="${i}" data-k="load">${Lx.load}</button><button class="sm danger" data-s="${i}" data-k="del">🗑 ${Lx.del}</button>`:'';
  return `<div class="slot">${img}<div class="info">${info}</div><div class="row">${btns}</div></div>`}).join('')};
 render();
 list.onclick=async e=>{const b=e.target.closest('button');if(!b)return;sfx('click');const i=+b.dataset.s,k=b.dataset.k;
  if(k==='conv'){slot=i;G=convertOld(old[i]);startWorld(true)}
  else if(k==='load'){slot=i;G=data[i];startWorld(false)}
  else if(k==='del'){confirmIn(list,Lx.confirmDel,async()=>{await Store.del(i);data[i]=null;render();slotScreen(kind)},()=>slotScreen(kind))}
  else if(k==='new'){if(data[i])confirmIn(list,Lx.overwrite,()=>{slot=i;createScreen()},()=>slotScreen(kind));else{slot=i;createScreen()}}
 };
}
function confirmIn(el,msg,yes,no){const Lx=L();el.innerHTML=`<p>${esc(msg)}</p><div class="row"><button class="gold" id="cfY">${Lx.yes}</button><button id="cfN">${Lx.no}</button></div>`;el.onclick=null;$('#cfY').onclick=()=>{sfx('click');yes()};$('#cfN').onclick=()=>{sfx('click');no();}}
function settingsScreen(from){
 const Lx=L();if(from==='title')show('settings');
 const html=`<label class="rng">${Lx.music}: <b id="vmv">${Math.round(S.music*100)}%</b><input type="range" id="vm" min="0" max="100" value="${Math.round(S.music*100)}"></label>
 <label class="rng">${Lx.sfx}: <b id="vsv">${Math.round(S.sfx*100)}%</b><input type="range" id="vs" min="0" max="100" value="${Math.round(S.sfx*100)}"></label>
 <div class="mut" style="margin:10px 0 6px">${Lx.lang}</div><div class="seg"><button data-l="es" class="${S.lang==='es'?'on':''}">Español</button><button data-l="en" class="${S.lang==='en'?'on':''}">English</button></div>
 <p class="mut" style="margin-top:14px">${u('controls')}</p>`;
 const bind=()=>{
  $('#vm').oninput=e=>{S.music=e.target.value/100;$('#vmv').textContent=e.target.value+'%';setVol();saveSettings()};
  $('#vs').oninput=e=>{S.sfx=e.target.value/100;$('#vsv').textContent=e.target.value+'%';setVol();saveSettings()};
  document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{S.lang=b.dataset.l;saveSettings();sfx('click');if(from==='title'){textTitle();settingsScreen('title')}else{settingsScreen('game');hud()}});
 };
 if(from==='title'){$('#setT').textContent=Lx.settings;$('#setBack').textContent=Lx.back;$('#setBody').innerHTML=html;bind()}
 else openModal(`<h2>${Lx.settings}</h2>${html}<div class="row" style="justify-content:flex-end;margin-top:10px"><button data-a="back">${Lx.back}</button></div>`,{back:pauseMenu},bind);
}
$('#setBack').onclick=()=>{sfx('click');goTitle()};
let gender='f';
function createScreen(){
 const Lx=L();show('create');$('#crT').textContent=Lx.whoAreYou;$('#gFl').textContent=Lx.female;$('#gMl').textContent=Lx.male;$('#nmL').textContent=Lx.name;$('#nmIn').placeholder=Lx.namePh;$('#crBack').textContent=Lx.back;$('#crGo').textContent=Lx.start;
 const pv=(id,k)=>{const m=CHM[k],c=$(id);c.width=m.w;c.height=m.h;drawFrame(c.getContext('2d'),k,0,0,m.w/2,m.h)};pv('#pvF','c3');pv('#pvM','c1');
 setG(gender);setTimeout(()=>$('#nmIn').focus(),50);
}
function setG(g){gender=g;$('#gF').classList.toggle('on',g==='f');$('#gM').classList.toggle('on',g==='m')}
$('#gF').onclick=()=>{sfx('click');setG('f')};$('#gM').onclick=()=>{sfx('click');setG('m')};
$('#crBack').onclick=()=>{sfx('click');slotScreen('new')};
$('#crGo').onclick=()=>{const n=$('#nmIn').value.trim();if(!n){sfx('err');$('#nmIn').focus();return}sfx('click');G=newState(n.slice(0,14),gender);startIntro()};
$('#nmIn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('#crGo').click()});

// ───────────────────────── Orión habla (cuadro de diálogo sobre el mapa) ─────────────────────────
let TALK=null;
function owlTalk(pages,done){TALK={pages,i:0,done};modalOpen=true;$('#talk').classList.add('on');talkPage()}
function talkPage(){const T=TALK,last=T.i===T.pages.length-1;$('#talkT').textContent=T.pages[T.i];$('#talkN').textContent=(T.i+1)+' / '+T.pages.length;$('#talkGo').textContent=last?u('letsGo'):L().continue;$('#talkSkip').textContent=L().skip;$('#talkSkip').style.display=last?'none':'';paintOwl()}
function talkNext(){if(!TALK)return;sfx('click');if(++TALK.i>=TALK.pages.length)talkEnd();else talkPage()}
function talkEnd(){const f=TALK&&TALK.done;TALK=null;modalOpen=false;$('#talk').classList.remove('on');if(f)f();if(!modalOpen&&!nextQ())hud()}
$('#talk').addEventListener('click',e=>{if(e.target.id==='talkSkip'){sfx('click');talkEnd()}else talkNext()});
const owlIntro=()=>owlTalk(u('owlIntro').map(s=>s.replace('{n}',G.name)),()=>{G.intro=1;doSave(false)});

// ───────────────────────── intro ─────────────────────────
let introP=0,introT=0,landT=0;
function startIntro(){mode='intro';introP=0;introT=0;show('intro');$('#intro').style.display='flex';introText()}
function introText(){const Lx=L();const el=$('#introTxt');el.style.opacity=0;setTimeout(()=>{el.textContent=Lx.intro[introP]||'';el.style.opacity=1},introP?250:10);$('#introHint').textContent=Lx.tap;$('#introSkip').textContent=Lx.skip}
function introNext(){if(mode!=='intro')return;sfx('click');introP++;introT=0;if(introP>=L().intro.length){beginLanding();return}introText()}
$('#intro').addEventListener('click',e=>{if(e.target.id==='introSkip')return;introNext()});
$('#introSkip').onclick=e=>{e.stopPropagation();sfx('click');beginLanding()};
function beginLanding(){$('#intro').style.display='none';show('none');startWorld(true)}
function drawIntro(t){
 const c=lc,W=LW,H=LH,m=Math.min(W,H);
 // vista desde la cabina de la nave (arte del usuario): el espacio se ve a través del cristal
 drawStars(c,W,H,t,introP>=2?t*30:0);
 if(introP<2)drawPlanet(c,W*.5,H*.36,R0(m*.2),'earth');
 else if(introP<4){ // salto: estelas que salen del centro del cristal
  const cx=W/2,cy=H*.34;for(let i=0;i<70;i++){const a=i*2.399,sp=((t*.9+i*.137)%1),r0=sp*sp*W*.8,r1=r0+4+sp*28;
   c.fillStyle=i%5?'#a7a3b3':'#bff4ff';const n=Math.max(2,R0(r1-r0));for(let k=0;k<n;k+=1)c.fillRect(R0(cx+Math.cos(a)*(r0+k)),R0(cy+Math.sin(a)*(r0+k)*.7),1,1)}
  if(introP===3)drawPlanet(c,W*.5,H*.34,R0(Math.min(introT*6,m*.16)),'zythos')}
 else drawPlanet(c,W*.5,H*.3+R0(introT*3),R0(m*.22+Math.min(introT*5,m*.18)),'zythos');
 const im=IMG.cabin,cm=ENVM.cabin;
 if(im&&cm){const s=Math.max(W/cm.w,H/cm.h),dw=Math.ceil(cm.w*s),dh=Math.ceil(cm.h*s),f=((t*4)|0)%4,sh=introP>=2?R0(Math.sin(t*23)*.8):0;
  c.drawImage(im,f*cm.w,0,cm.w,cm.h,R0((W-dw)/2)+sh,R0((H-dh)/2),dw,dh)}
 if(introP===1&&IMG.logo){const lw=Math.min(IMG.logo.width,W*.6|0),lh=R0(IMG.logo.height*lw/IMG.logo.width);c.drawImage(IMG.logo,R0(W/2-lw/2),R0(H*.1),lw,lh)}
}


// precio según la nota, de 1 a 10; el 6 paga el valor normal
const qMult=[0,.4,.5,.6,.72,.86,1,1.16,1.35,1.6,2];
function beerPrice(id,q,mult){return Math.round(GROUPS[beerGroup(BEER[id])].price*qMult[q]*(mult||1)*1)}
function newCustomer(){
 const avail=BEERS.filter(b=>MALT[b.malt].lv<=G.lvl&&HOP[b.hop].lv<=G.lvl);const disc=avail.filter(b=>G.disc[b.id]);
 const groups=[...new Set(avail.map(beerGroup))];const r=Math.random();let want;
 if(disc.length&&r<0.5)want={t:'s',id:disc[(Math.random()*disc.length)|0].id,mult:1.5};
 else if(r<0.8)want={t:'g',g:groups[(Math.random()*groups.length)|0],mult:1.25};
 else want={t:'a',mult:1};
 const ai=(Math.random()*ALIENS.length)|0;
 return {a:ALIENS[ai],nm:ALIEN_NAMES[ai],...want};
}
const u=k=>U[S.lang][k];
// ───────────────────────── mapa plano ─────────────────────────
// Cada mundo (el pueblo y el planeta que se visita) guarda su propio mapa; use() en d.js los intercambia.
let NC=MW*MH;
const ci=(x,y)=>y*MW+x, inMap=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
const BKEY=['green','gold','red','black'];
const BLV=[1,5,7,9];                       // nivel que abre cada planeta (0 = Zythos, el pueblo)
const GCOL=[ // base, manchas claras, manchas oscuras, brizna oscura, brizna clara
 ['#98cf66','#a5d873','#8bc45c','#6cab4c','#c3ea8e'],
 ['#ecca78','#f3d78a','#e3bd68','#c99a48','#fdeab0'],
 ['#e3a085','#ecae93','#d99379','#bb7060','#f9cfb4'],
 ['#9a8bcd','#a79ad8','#8d7dc1','#6d5ea4','#c9bdf2'],
];
const LAGO=[['#4aa9d6','#5bb8e0','#78cbea','#d8f5fc'],['#e0a033','#ebb245','#f5c766','#fff3cb'],['#ea7148','#f28656','#f9a56c','#ffe2ac'],['#8259c6','#956cd6','#b18cea','#ecd8ff']]; // agua del pueblo y líquido de cada planeta: cerveza, lava y néctar
const LAGOC=[];
function lagoIm(b){if(LAGOC[b])return LAGOC[b];const im=IMG.ground_water,o=mkCanvas(im.width,im.height),c=o.getContext('2d');c.drawImage(im,0,0);const d=c.getImageData(0,0,o.width,o.height),p=d.data;let lo=255,hi=0;
 for(let i=0;i<p.length;i+=4){const l=(p[i]*3+p[i+1]*6+p[i+2])/10;p[i]=l;if(l<lo)lo=l;if(l>hi)hi=l}
 const P=LAGO[b].map(h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)));for(let i=0;i<p.length;i+=4){const v=(p[i]-lo)/(hi-lo||1),k=v<.22?0:v<.5?1:v<.82?2:3;[p[i],p[i+1],p[i+2]]=P[k]}
 c.putImageData(d,0,0);return LAGOC[b]=o}
const PW0=56,PH0=42;                       // tamaño de los planetas
let SHIPC={x:57,y:41,w:5,h:3};             // casillas que ocupa la nave (o la cápsula, en un planeta)
let BIO=new Uint8Array(NC),WAT=new Uint8Array(NC);
let OB=new Array(NC).fill(null),FL=new Array(NC).fill(null);
let groundCv=null;
const HOME={b:0,cx:59,cy:46};let W=HOME;
function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function hash(x,y){let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296}
function noise(x,y){const xi=Math.floor(x),yi=Math.floor(y),f=x-xi,g=y-yi,s=f*f*(3-2*f),r=g*g*(3-2*g);
 return (hash(xi,yi)*(1-s)+hash(xi+1,yi)*s)*(1-r)+(hash(xi,yi+1)*(1-s)+hash(xi+1,yi+1)*s)*r}
// zonas del mapa anterior de 80x60: solo se usan al convertir partidas guardadas
function oldBiome(x,y){const n=(noise(x/7,y/7)-.5)*9+(noise(x/2.2+40,y/2.2)-.5)*2;
 if(y+n>45)return 3;if(x+n>58)return 1;if(x-n<21)return 2;return 0}
const OX=20,OY=15; // el mapa anterior quedó en el centro del nuevo
function waterOld(x,y){const n=(noise(x/4+90,y/4)-.5)*3.4;
 return Math.hypot((x-31)/1.5,y-10)+n<5.2||Math.hypot((x-68)/1.2,y-37)+n<3.8||Math.hypot((x-10)/1.4,y-14)+n<3||Math.hypot((x-46)/1.8,y-54)+n<3.2}
function waterHome(x,y){if(waterOld(x-OX,y-OY))return true;const n=(noise(x/4+30,y/4+11)-.5)*3.4;
 return Math.hypot((x-10)/1.2,y-22)+n<4.2||Math.hypot((x-110)/1.1,y-24)+n<4||Math.hypot((x-109)/1.2,y-73)+n<4.4||Math.hypot((x-10)/1.1,y-66)+n<4||Math.hypot((x-80)/1.7,y-6)+n<3.4||Math.hypot((x-36)/1.6,y-83)+n<3.6}
function waterPlanet(seed){const R=rng(seed+5),l=[];for(let k=0;k<60&&l.length<4;k++){const x=5+R()*(PW0-10),y=5+R()*(PH0-10),r=2.6+R()*2.2;if(Math.hypot(x-28,y-21)<r*1.4+8||l.some(a=>Math.hypot(a[0]-x,a[1]-y)<a[2]+r+6))continue;l.push([x,y,r])}
 return (x,y)=>{const n=(noise(x/4+seed%50,y/4)-.5)*3;return l.some(a=>Math.hypot((x-a[0])/1.35,y-a[1])+n<a[2])}}
function genStatic(b0,waterAt,off){
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){BIO[ci(x,y)]=b0;WAT[ci(x,y)]=waterAt(x+.5,y+.5)?1:0}
 // suelo: color plano por bioma con bordes orgánicos en bloques de 4 px
 groundCv=mkCanvas(MW*TS,MH*TS);const c=groundCv.getContext('2d'),q=8,p=TS/q;
 for(let y=0;y<MH*q;y++)for(let x=0;x<MW*q;){const wx=(x+.5)/q,wy=(y+.5)/q,b=b0,k=v=>v>.64?1:v<.3?2:0,m=k(noise(wx/5+7+off,wy/5+3));let n=1;
  while(x+n<MW*q){const w2=(x+n+.5)/q;if(k(noise(w2/5+7+off,wy/5+3))!==m)break;n++}
  c.fillStyle=GCOL[b][m];c.fillRect(x*p,y*p,n*p,p);x+=n}
 const R=rng(77+off),dk='decor_'+BKEY[b0],dm=ENVM[dk];
 for(let k=0;k<NC*.5;k++){const x=R()*MW*TS|0,y=R()*MH*TS|0,tx=x/TS|0,ty=y/TS|0;if(WAT[ci(tx,ty)])continue;const g=GCOL[b0];
  if(R()<.6){pr(c,x,y+1,2,4,g[3]);pr(c,x-3,y+2,2,3,g[3]);pr(c,x+3,y+2,2,3,g[3]);pr(c,x,y,1,2,g[4]);pr(c,x-3,y+1,1,1,g[4]);pr(c,x+4,y+1,1,1,g[4])}else{pr(c,x,y,2,1,g[4]);pr(c,x+3,y+2,1,1,g[4])}}
 // cada planeta tiene su textura: panal, brasas o polvo de estrellas
 if(b0)for(let k=0;k<NC*.16;k++){const x=R()*MW*TS|0,y=R()*MH*TS|0;if(WAT[ci(x/TS|0,y/TS|0)])continue;const g=GCOL[b0];
  if(b0===1){const n=1+(R()*4|0);for(let i=0;i<n;i++){const a=x+(i%2)*9,b=y+i*6;pr(c,a+2,b,5,1,g[3]);pr(c,a+1,b+1,1,2,g[3]);pr(c,a+7,b+1,1,2,g[3]);pr(c,a,b+3,1,3,g[3]);pr(c,a+8,b+3,1,3,g[3]);pr(c,a+1,b+6,1,2,g[3]);pr(c,a+7,b+6,1,2,g[3]);pr(c,a+2,b+8,5,1,g[3]);pr(c,a+3,b+2,3,4,g[4])}}
  else if(b0===2){let a=x,b=y;for(let i=0;i<9;i++){pr(c,a,b,3,2,'#9c4a48');if(i%3===1)pr(c,a+1,b,2,1,'#ffb066');a+=2+(R()*2|0);b+=(R()*5|0)-2}}
  else{pr(c,x,y,1,1,'#fff');pr(c,x+5,y+3,1,1,'#bff4ff');if(R()<.35){pcirc(c,x+2,y+8,2,'#7f74c4');pr(c,x+1,y+7,2,1,'#b9f0ff')}if(R()<.2)spark(c,x+10,y+4,'#e9e2ff')}}
 // praditos: flores, tréboles y piedritas en grupos, no regados por todo lado
 for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){if(WAT[ci(x,y)])continue;const f=noise(x/4+13+off,y/4+71),q=R();let n=q<.05?0:q<.075?1:-1;
  if(f>.62&&q<.42)n=2+((noise(x/9+5,y/9+off)*9|0)+(R()<.2?1:0))%3;else if(f<.27&&q>.9)n=5;
  if(n>=0)c.drawImage(IMG[dk],n*dm.w,0,dm.w,dm.h,x*TS+(R()*(TS-dm.w)|0),y*TS+(R()*(TS-dm.h)|0),dm.w,dm.h)}
 // agua: se recorta del suelo y se dibuja animada debajo
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const w=(a,b)=>!inMap(a,b)||WAT[ci(a,b)];if(!w(x,y))continue;
  const X=x*TS,Y=y*TS,N=!w(x,y-1),Sx=!w(x,y+1),W=!w(x-1,y),E=!w(x+1,y),g=GCOL[BIO[ci(x,y)]];
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const corner=(N&&W&&i+j<3)||(N&&E&&7-i+j<3)||(Sx&&W&&i+7-j<3)||(Sx&&E&&14-i-j<3);if(!corner)c.clearRect(X+i*4,Y+j*4,4,4)}
  if(N){const a=W?12:0,b=E?12:0;pr(c,X+a,Y,32-a-b,4,g[3]);pr(c,X+a,Y+4,32-a-b,3,shade(g[3],.74));pr(c,X+a,Y+9,32-a-b,2,'rgba(255,255,255,.55)')}
  if(W)pr(c,X,Y+(N?12:0),2,32-(N?12:0)-(Sx?12:0),g[3]);if(E)pr(c,X+30,Y+(N?12:0),2,32-(N?12:0)-(Sx?12:0),g[3]);if(Sx)pr(c,X+(W?12:0),Y+30,32-(W?12:0)-(E?12:0),2,g[3]);
  if(!N&&!Sx&&!W&&!E&&b0!==2&&R()<.13){const m=ENVM.lily,n=R()*2.3|0;c.drawImage(IMG.lily,n*m.w,0,m.w,m.h,X+16-(m.w>>1),Y+26-m.h,m.w,m.h)}}
}
const nearShip=(x,y,p)=>x>=SHIPC.x-p&&x<SHIPC.x+SHIPC.w+p&&y>=SHIPC.y-p&&y<SHIPC.y+SHIPC.h+p;
function natAt(t,x,y,R){const b=BIO[ci(x,y)];return {t,x,y,b,v:(R()*100)|0,ph:R()*8}}
// inside=true en las casillas que ya tenía el mapa anterior: ahí no se genera nada
function genNature(seed,inside){const R=rng(seed),out=[];
 for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const i=ci(x,y);if(WAT[i]||OB[i])continue;if(nearShip(x,y,3)||(inside&&inside(x,y)))continue;
  const center=Math.hypot((x-59)/1.5,y-45)<10.5,f=noise(x/5+20,y/5+60),r=R();let t=null;
  const tr=(center?.012:f>.55?.2:.045),rk=center?.006:(f<.34?.09:.012),cr=center?.002:(f<.3?.05:.007),bu=.022;
  if(r<tr){let ok=1;for(let a=-1;a<=1;a++)for(let b=-1;b<=0;b++){const o=OB[ci(x+a,y+b)];if(o&&o.t==='tree')ok=0}if(ok)t='tree'}
  else if(r<tr+rk)t='rock';else if(r<tr+rk+cr)t='crys';else if(r<tr+rk+cr+bu)t='bush';
  if(t){const o=natAt(t,x,y,R);OB[i]=o;out.push(o)}}
 // arboleda inicial, siempre a la vista
 if(!inside)for(const [x0,y0,t] of [[31,28,'tree'],[30,31,'tree'],[33,33,'tree'],[29,34,'tree'],[32,36,'tree'],[45,33,'tree'],[47,29,'tree'],[48,32,'tree'],[46,36,'rock'],[48,35,'rock'],[45,25,'tree'],[34,25,'crys']]){const x=x0+OX,y=y0+OY,i=ci(x,y);if(OB[i]||WAT[i])continue;const o=natAt(t,x,y,R);OB[i]=o;out.push(o)}
 return out}
// planeta: menos árboles y muchas más rocas y cristales que en casa
function genWild(seed){const R=rng(seed),out=[],q=seed%83;
 for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const i=ci(x,y);if(WAT[i]||nearShip(x,y,2))continue;
  const f=noise(x/4+q,y/4+60),g=noise(x/3+90,y/3+q),r=R(),tr=f>.6?.13:.025,rk=f<.36?.13:.02,cr=g>.66?.16:.014,bu=f>.45&&f<.6?.08:.02;let t=null;
  if(r<tr){let ok=1;for(let a=-1;a<=1;a++)for(let b=-1;b<=0;b++){const o=OB[ci(x+a,y+b)];if(o&&o.t==='tree')ok=0}if(ok)t='tree'}
  else if(r<tr+rk)t='rock';else if(r<tr+rk+cr)t='crys';else if(r<tr+rk+cr+bu)t='bush';
  if(t){const o=natAt(t,x,y,R);OB[i]=o;out.push(o)}}
 return out}
// maltas silvestres que se encuentran en cada planeta (según el nivel)
const wildM=b=>MALTS.filter(m=>m.g===b-1&&m.lv<=G.lvl);
// lo que da cada recurso natural
const CRY=['cteal','cdor','cfuego','cmor'];
function yieldOf(o){return o.t==='tree'?[['wood',4]]:o.t==='rock'?[['stone',3]]:o.t==='crys'?[[CRY[o.b],2]]:o.b?(l=>l.length?[['m:'+l[o.v%l.length].id,2]]:[['food',2]])(wildM(o.b)):[['food',2]]}
const NTIME={tree:4,rock:4.5,crys:5,bush:1.5};

// ───────────────────────── arte de las piezas ─────────────────────────
// lámina de sprites cozy (scripts/arte4.py): AT(clave) devuelve el dibujo recortado
const ATC={};function AT(k){if(ATC[k])return ATC[k];const m=ENVM.atlas.map[k];if(!m)return ATC[k]=mkCanvas(1,1);const cv=mkCanvas(m[2],m[3]);cv.getContext('2d').drawImage(IMG.atlas,m[0],m[1],m[2],m[3],0,0,m[2],m[3]);return ATC[k]=cv}
const hasAT=k=>!!ENVM.atlas.map[k];
const WD={o:'#4a2836',c:'#d59a5c',l:'#efc286',d:'#b0733f',f:'#a8683e',f2:'#86502f'};
const ART={};
const art=(k,w,h,fn,ol)=>ART[k]||(ART[k]=bake(w,h,fn,ol));
// muros: tapa delgada arriba y cara alta al frente; [contorno, tapa, luz, sombra, cara, cara clara, junta]
const WALLS={wood_wall:['#4a2836','#d59a5c','#efc286','#b0733f','#b9773f','#cf8f55','#8e5732'],plaster_wall:['#4a2836','#9c6238','#bf8350','#7c4a2c','#f6e4c0','#fff5dc','#dcc194'],stone_wall:['#3c3346','#b9b3c4','#d9d4e0','#938ca3','#9d97ae','#b8b2c6','#79738c'],
 brick_wall:['#4a2836','#d98a68','#eeb08e','#b5674c','#c46a4f','#d98468','#98493a'],metal_wall:['#3a2a50','#f0cd78','#fdeeb4','#c89a4c','#8a68bd','#a988d6','#67489a'],window:['#4a2836','#d59a5c','#efc286','#b0733f','#b9773f','#cf8f55','#8e5732']};
function wallArt(kind,n,e,s,w){return art('w'+kind+n+e+s+w,32,32,c=>{const [o,cp,cl,cd,f,fl,fj]=WALLS[kind];
 pr(c,0,0,32,32,o);const l=w?0:1,r=e?32:31,t=n?0:1,b=s?32:10;
 pr(c,l,t,r-l,b-t,cp);if(!n)pr(c,l,t,r-l,2,cl);if(!w)pr(c,l,t,2,b-t,cl);if(!e)pr(c,r-2,t,2,b-t,cd);
 if(s){if(kind==='stone_wall'||kind==='brick_wall'){for(const [x,y] of [[6,7],[17,14],[8,22],[20,27]])pr(c,x,y,7,1,cd)}else{pr(c,9,n?0:6,1,14,cd);pr(c,21,12,1,14,cd);pr(c,10,16,1,2,cl)}}
 else pr(c,l,8,r-l,2,cd);
 if(s){if(kind==='window'){pr(c,9,7,14,18,o);pr(c,10,8,12,16,'#9adcf0');pr(c,10,8,4,16,'#d2f4fb');pr(c,10,15,12,1,o)}return}
 // cara
 pr(c,l,10,r-l,1,o);pr(c,l,11,r-l,20,f);pr(c,l,11,r-l,1,fj);pr(c,l,12,r-l,1,fl);pr(c,l,28,r-l,3,fj);
 if(kind==='wood_wall'||kind==='window'){for(let x=7;x<32;x+=8){pr(c,x,12,1,16,fj);pr(c,x+1,12,1,16,fl)}for(const [x,y] of [[3,16],[12,22],[19,15],[27,20]])pr(c,x,y,1,3,fj);pr(c,l,26,r-l,2,'#9a6036');pr(c,l,26,r-l,1,cl)}
 else if(kind==='plaster_wall'){for(const [x,y,q] of [[5,15,4],[20,18,5],[11,23,4],[24,24,3]])pr(c,x,y,q,1,fj);pr(c,l,26,r-l,3,cp);pr(c,l,26,r-l,1,cl);if(!w||(!e&&!w)){pr(c,l,11,4,17,cp);pr(c,l,11,1,17,cl)}if(!e){pr(c,r-4,11,4,17,cp);pr(c,r-4,11,1,17,cl)}if(e&&w){pr(c,14,11,4,17,cp);pr(c,14,11,1,17,cl);pr(c,17,11,1,17,cd)}}
 else if(kind==='stone_wall'){for(const [x,y,a,h] of [[0,12,9,7],[10,12,12,7],[23,12,9,7],[0,20,5,8],[6,20,11,8],[18,20,13,8]]){pr(c,Math.max(l,x),y,Math.min(r,x+a)-Math.max(l,x),h,f);pr(c,Math.max(l,x),y,Math.min(r,x+a)-Math.max(l,x),1,fl);pr(c,Math.max(l,x),y+h-1,Math.min(r,x+a)-Math.max(l,x),1,fj);if(x+a<r)pr(c,x+a,y,1,h,'#6a647c')}pr(c,l,28,r-l,3,'#6d9a55');for(let x=2;x<30;x+=5)pr(c,x,26+(x%2),3,2,'#86b866')}
 else if(kind==='brick_wall'){for(let q=0;q<4;q++){pr(c,l,12+q*4+3,r-l,1,fj);for(let x=(q%2)*5;x<32;x+=10){pr(c,x+9,12+q*4,1,3,fj);pr(c,x+1,12+q*4,6,1,fl)}}pr(c,3,16,8,3,'#b25a44');pr(c,20,20,8,3,'#d27a5e')}
 else{pr(c,l,17,r-l,4,'#f0cd78');pr(c,l,17,r-l,1,'#fdeeb4');for(const x of [7,23]){pcirc(c,x,18,2,'#3a2a50');pcirc(c,x,18,1,'#8ff0ff')}pr(c,15,12,2,16,fj)}
 if(!w)pr(c,l,11,1,20,fl);if(!e)pr(c,r-1,11,1,20,fj);
 if(kind==='window'){pr(c,6,11,20,15,o);pr(c,7,12,18,13,'#efc286');pr(c,8,13,16,11,'#8fd6ee');pr(c,8,13,16,3,'#d2f4fb');pr(c,15,13,2,11,'#efc286');pr(c,8,18,16,1,'#efc286');pr(c,8,13,3,8,'#f08c78');pr(c,21,13,3,8,'#f08c78');pr(c,8,13,16,2,'#f7a893');
  pr(c,5,25,22,5,o);pr(c,6,26,20,3,'#9a6036');for(const [x,k] of [[7,'#ff9fb8'],[12,'#ffe08a'],[17,'#ff9fb8'],[22,'#fff']]){pr(c,x-1,25,4,1,'#5da046');pr(c,x,23,2,2,k)}}
})}
function doorArt(vert,open){return art('door'+vert+open,32,34,c=>{const o=WD.o;
 if(!vert){pr(c,0,2,32,10,o);pr(c,0,3,32,7,WD.c);pr(c,0,3,32,2,WD.l);pr(c,0,9,32,2,WD.d);
  pr(c,2,11,28,23,o);if(open){pr(c,5,13,22,21,'#3b2230');pr(c,3,12,3,22,WD.d);pr(c,26,12,3,22,WD.d);pr(c,6,14,6,19,'#a8573f');pr(c,6,14,1,19,'#d07c58');pr(c,10,23,1,2,'#ffe08a')}
  else{pr(c,3,12,26,21,WD.d);pr(c,5,13,22,20,'#b5593f');for(const x of [10,16,22])pr(c,x,13,1,20,'#8e4232');pr(c,5,13,22,1,'#e08a66');pr(c,5,17,22,2,'#6b5a66');pr(c,5,28,22,2,'#6b5a66');pr(c,11,15,10,9,o);pr(c,12,16,8,7,'#ffe08a');pr(c,12,16,8,2,'#fff6cf');pr(c,15,16,1,7,o);pr(c,23,24,2,3,'#ffe08a')}}
 else{pr(c,10,2,12,32,o);if(open){pr(c,11,3,10,5,WD.c);pr(c,11,28,10,5,WD.c);c.clearRect(10,9,12,19)}else{pr(c,11,3,10,30,'#b5593f');pr(c,11,3,2,30,'#e08a66');pr(c,11,9,10,2,'#6b5a66');pr(c,11,24,10,2,'#6b5a66');pr(c,18,16,2,3,'#ffe08a')}}
})}
function floorArt(k,v){return art('fl'+k+v,32,32,c=>{const R=rng(v*97+5);
 if(k==='wood_floor'){pr(c,0,0,32,32,'#c58a55');for(let r=0;r<4;r++){const y=r*8,o=((r*11+v*7)%4)*8+3;pr(c,0,y,32,8,['#c98f59','#c08450','#cd9560','#bf8650'][(r+v)%4]);pr(c,0,y,32,1,'#deaa74');pr(c,0,y+7,32,1,'#966038');pr(c,o,y,1,8,'#966038');pr(c,(o+8)%26,y+3,6,1,'#b07a49');pr(c,(o+18)%28,y+5,4,1,'#dba671')}}
 else if(k==='parquet'){pr(c,0,0,32,32,'#a86a3c');for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let i=0;i<4;i++){const h=(a+b)%2,cl=['#d9a066','#cc9058','#e2ad74','#c98c54'][(i+a+b*2+v)%4];if(h){pr(c,a*16+i*4,b*16,3,15,cl);pr(c,a*16+i*4,b*16,1,15,'#efc48e')}else{pr(c,a*16,b*16+i*4,15,3,cl);pr(c,a*16,b*16+i*4,15,1,'#efc48e')}}}
 else if(k==='checker'){for(let a=0;a<2;a++)for(let b=0;b<2;b++){const d=(a+b)%2;pr(c,a*16,b*16,16,16,d?'#6db3a8':'#f7ead0');pr(c,a*16,b*16,16,1,d?'#8fcfc2':'#fffaf0');pr(c,a*16,b*16+15,16,1,d?'#4d8f88':'#d9c39c');pr(c,a*16+15,b*16,1,16,d?'#4d8f88':'#d9c39c');pr(c,a*16+4,b*16+5,3,1,d?'#8fcfc2':'#fffaf0')}}
 else if(k==='stone_floor'){pr(c,0,0,32,32,'#8f889d');for(const [x,y,w,h,q] of [[0,0,19,11,0],[20,0,12,11,1],[0,12,12,10,1],[13,12,19,10,2],[0,23,17,9,2],[18,23,14,9,0]]){pr(c,x,y,w,h,['#bab4c6','#aea8bc','#c5bfd0'][(q+v)%3]);pr(c,x,y,w,1,'#dcd7e4');pr(c,x,y+h-1,w,1,'#9b94aa');pr(c,x+w-1,y,1,h,'#9b94aa')}}
 else if(k==='moss_floor'){pr(c,0,0,32,32,'#7fb75a');for(let i=0;i<14;i++)pr(c,R()*30|0,R()*30|0,2,2,'#96cc6c');for(const [x,y,w,h] of [[2,2,13,12],[18,3,12,11],[3,18,12,11],[18,17,12,13]]){pr(c,x+1,y,w-2,h,'#a8a2b6');pr(c,x,y+1,w,h-2,'#a8a2b6');pr(c,x+1,y,w-2,1,'#cfcad9');pr(c,x+1,y+h-1,w-2,1,'#857f96');if((x+y+v)%3===0)pr(c,x+w-5,y+h-4,5,3,'#8cc263')}}
 else{pr(c,0,0,32,32,'#cdb089');for(let i=0;i<34;i++){const x=R()*29|0,y=R()*29|0;pcirc(c,x+1,y+1,1,['#b3946c','#e4cda8','#bfa078','#d8bd96'][i%4])}}
})}
// alfombras con fleco: el borde aparece solo donde termina la alfombra
const RUGS={rug:['#7a5aa8','#9a7cc8','#ffd98a','#5b3f86'],rug_teal:['#4f9f97','#79c4b6','#fff0c8','#357a76'],rug_coral:['#e07a66','#f5a288','#fff0c8','#b4523f']};
const rugArt=(k,n,e,s,w)=>art(k+n+e+s+w,32,32,c=>{const [a,b,g,d]=RUGS[k];pr(c,0,0,32,32,a);for(const [x,y] of [[8,8],[24,24]]){pr(c,x-1,y-4,2,8,b);pr(c,x-4,y-1,8,2,b);pr(c,x-1,y-1,2,2,g)}for(const [x,y] of [[24,8],[8,24]]){pr(c,x-3,y-3,6,6,d);pr(c,x-2,y-2,4,4,b)}
 if(!n){pr(c,0,0,32,2,d);pr(c,0,2,32,2,g)}if(!s){pr(c,0,26,32,2,g);pr(c,0,28,32,1,d);c.clearRect(0,29,32,3);for(let x=1;x<32;x+=4)pr(c,x,29,2,3,g)}if(!w){pr(c,0,n?0:0,2,s?32:29,d);pr(c,2,n?0:2,2,s?32:26,g)}if(!e){pr(c,30,0,2,s?32:29,d);pr(c,28,n?0:2,2,s?32:26,g)}});
const fenceArt=(e,w,n,s)=>art('fence'+e+w+n+s,32,32,c=>{const o=WD.o,b=(x,y,a,h)=>{pr(c,x,y-1,a,h+2,o);pr(c,x,y,a,h,WD.c);pr(c,x,y,a,1,WD.l)};
 if(n){pr(c,12,0,8,20,o);pr(c,13,0,2,20,WD.l);pr(c,15,0,4,20,WD.c)}if(s){pr(c,12,18,8,14,o);pr(c,13,18,2,14,WD.l);pr(c,15,18,4,14,WD.c)}
 if(w){b(0,12,14,4);b(0,20,14,4)}if(e){b(18,12,14,4);b(18,20,14,4)}
 pr(c,10,6,12,24,o);pr(c,11,5,10,1,o);pr(c,11,6,10,23,WD.c);pr(c,11,6,3,23,WD.l);pr(c,18,8,3,21,WD.d);pr(c,11,6,10,2,WD.l)},!1);
// tierra de los cultivos: se une con las casillas vecinas; si es una zona, lleva marco de troncos
const isSoil=(x,y,z)=>{if(!inMap(x,y))return 0;const o=OB[ci(x,y)],p=o&&PIECES[o.t];return p&&(p.crop||p.zone)&&(!z||o.z===z)?1:0};
const soilArt=(n,e,s,w,wet,z)=>art('soil'+n+e+s+w+wet+z,32,32,c=>{const [a,b,d,l]=wet?['#7a4a35','#69402f','#553327','#8d5a40']:['#a8704a','#96603e','#7d4c33','#c08860'];
 pr(c,0,0,32,32,a);for(let r=0;r<4;r++){pr(c,0,r*8+5,32,3,b);pr(c,0,r*8+7,32,1,d);pr(c,0,r*8,32,1,l)}for(const [x,y] of [[5,3],[19,2],[27,10],[11,11],[4,19],[22,18],[14,27],[28,26]])pr(c,x,y,2,1,(x+y)%2?d:l);
 if(z){const lg=(x,y,w,h)=>{pr(c,x,y,w,h,WD.o);if(w>h){pr(c,x,y+1,w,h-2,WD.c);pr(c,x,y+1,w,1,WD.l)}else{pr(c,x+1,y,w-2,h,WD.c);pr(c,x+1,y,1,h,WD.l)}};if(!w)lg(0,0,5,32);if(!e)lg(27,0,5,32);if(!n)lg(0,0,32,5);if(!s)lg(0,27,32,5);
  for(const [q,x,y] of [[!n||!w,0,0],[!n||!e,26,0],[!s||!w,0,26],[!s||!e,26,26]])if(q&&((x?!e:!w)&&(y?!s:!n))){pr(c,x,y,6,6,WD.o);pr(c,x+1,y+1,4,4,WD.l)}}
 else{for(const [q,x,y] of [[!n&&!w,0,0],[!n&&!e,29,0],[!s&&!w,0,29],[!s&&!e,29,29]])if(q)c.clearRect(x,y,3,3);if(!n)pr(c,w?0:3,0,32-(w?0:3)-(e?0:3),1,d);if(!s)pr(c,w?0:3,31,32-(w?0:3)-(e?0:3),1,d);if(!w)pr(c,0,n?0:3,1,32-(n?0:3)-(s?0:3),d);if(!e)pr(c,31,n?0:3,1,32-(n?0:3)-(s?0:3),d)}});
function drawSoil(c,o,X,Y){const z=o.z||0,f=o.icon?[0,0,0,0]:[isSoil(o.x,o.y-1,z),isSoil(o.x+1,o.y,z),isSoil(o.x,o.y+1,z),isSoil(o.x-1,o.y,z)];c.drawImage(soilArt(...f,o.wet>0?1:0,z?1:0),X,Y)}
// luces: [x, y del foco en casillas, radio, color]
const LIGHTS={lamp:[.5,-.3,88,'#7fe8f0'],floorlamp:[.5,-.2,104,'#ffd27a'],candles:[.5,.3,62,'#ffbe6a'],lantern:[.7,-.1,92,'#ff9c86'],garden:[.5,-.5,120,'#ffe09a'],fireplace:[1,.4,118,'#ff9a4a'],mushlamp:[.5,.1,72,'#ff8f7a'],jar:[.5,.5,58,'#a6f07a'],starlamp:[.5,.1,84,'#ffe27a'],p_wood:[.7,-.5,104,'#ffd27a'],p_iron:[.5,-1.1,140,'#fff0c0'],p_string:[.5,-.5,96,'#ffc0a0'],p_hop:[.8,-.6,108,'#ffdf8a'],p_beer:[.5,-1.1,120,'#ffc24a'],p_moon:[.5,-1.1,136,'#ffeeb0'],cherry:[.8,-.4,60,'#ffc8a0'],crysflower:[.5,-.2,78,'#d8b0ff'],greenhouse:[1.5,.4,96,'#ffe8b0'],
 ...Object.fromEntries(ACH.map(a=>['g_'+a.id,[.5,-.3,52,'#ffdc7a']])),
 stove:[.5,.5,46,'#ff9a4a'],ship:[2.6,1.4,110,'#7fd8f0'],bar:[1,0,70,'#ffd27a'],fountain:[1,.6,54,'#ffd98a'],obelisk:[.5,-.3,64,'#c89bff'],portal:[1.5,-.5,120,'#a58cff'],window:[.5,.6,40,'#ffd98a'],brew2:[1,.6,50,'#c07bff']};
// árboles: seis formas por planeta, cuatro cuadros de brisa
const TREEC={};
function treeArt(b,row,f){row%=ENVM['tree_'+BKEY[b]].rows.length;const k=b*100+row*10+f;if(TREEC[k])return TREEC[k];const a='tree_'+BKEY[b],m=ENVM[a],cv=mkCanvas(m.w,m.h);
 cv.getContext('2d').drawImage(IMG[a],f*m.w,row*m.h,m.w,m.h,0,0,m.w,m.h);return TREEC[k]=cv}
const foodPlant=(id,st)=>AT(id+st);
// herramientas que se ven al trabajar
const TOOL={axe:()=>AT('t_axe'),pick:()=>AT('t_pick'),hammer:()=>AT('t_ham'),can:()=>AT('t_can'),spoon:()=>AT('t_spo')};
const TBYT={tree:'axe',rock:'pick',crys:'pick',bush:'axe'};
// íconos de recursos y piezas para la interfaz
const RIC={};
function resIcon(k){if(RIC[k])return RIC[k];const [a,id]=k.split(':');
 if(a==='m')return ICON['m'+id];if(a==='h')return ICON['h'+id];if(a==='b')return ICON['b'+id];
 if(ICON['o'+k]&&k!=='stone')return ICON['o'+k];
 return RIC[k]=AT('i_'+k).toDataURL()}
const PIC={};
function pieceIcon(id){if(PIC[id])return PIC[id];const p=PIECES[id];const cv=mkCanvas(130,130),c=cv.getContext('2d');const w=(p.w||1)*32,h=(p.h||1)*32;
 if(p.crop){const im=p.ck==='f'?foodPlant(p.crop,3):p.ck==='h'?AT('hop3'+p.crop):null;if(im)c.drawImage(im,10,10);else drawFrame(c,MALT[p.crop].img,0,3,50,80)}
 else if(p.zone){for(let y=0;y<2;y++)for(let x=0;x<2;x++){c.drawImage(soilArt(y,x?0:1,y?0:1,x,0,1),x*32+10,y*32+20);}for(const [x,y] of [[26,46],[58,46],[26,76],[58,76]]){const im=AT('papa1');c.drawImage(im,x-(im.width>>1),y-im.height)}}
 else if(p.kit)c.drawImage(AT('i_home'),10,10);
 else if(p.nat!==undefined){const im=treeArt(p.nat,0,0);c.drawImage(im,0,5)}
 else drawPiece(c,{t:id,x:0,y:0,icon:1},R0(65-w/2),124-h,0);
 // recorta al contenido
 const d=c.getImageData(0,0,130,130).data;let a=130,b=130,e=0,f=0;for(let y=0;y<130;y++)for(let x=0;x<130;x++)if(d[(y*130+x)*4+3]){a=Math.min(a,x);b=Math.min(b,y);e=Math.max(e,x);f=Math.max(f,y)}
 const s=Math.max(e-a,f-b)+1,o=mkCanvas(s,s);o.getContext('2d').drawImage(cv,a,b,e-a+1,f-b+1,(s-(e-a+1))>>1,(s-(f-b+1))>>1,e-a+1,f-b+1);return PIC[id]=o.toDataURL()}
const isWall=(x,y)=>{if(!inMap(x,y))return 0;const o=OB[ci(x,y)];return o&&PIECES[o.t]&&(PIECES[o.t].wall||PIECES[o.t].door)?1:0};
// la nave está siempre quieta: el diseño original, sin la llama del motor
const shipStill=()=>AT('ship');
// casa lista: 5x5 con muros, puerta, piso y una cama (queda lugar para otra)
const kitCells=()=>{const l=[];for(let y=1;y<4;y++)for(let x=1;x<4;x++)l.push(['wood_floor',x,y]);for(let y=0;y<5;y++)for(let x=0;x<5;x++)if(x%4===0||y%4===0)l.push([x===2&&y===4?'door':'wood_wall',x,y]);l.push(['bed',1,1]);return l};
// dibuja una pieza con su esquina superior izquierda en X,Y
function drawPiece(c,o,X,Y,t){const p=PIECES[o.t],k=o.t;if(k==='ship'){const im=shipStill();c.drawImage(im,X+80-(im.width>>1),Y+106-im.height);return}
 if(p.kit){for(const [id,a,b] of kitCells()){if(id==='wood_wall'){const w=(q,r)=>q>=0&&r>=0&&q<5&&r<5&&(q%4===0||r%4===0)?1:0;c.drawImage(wallArt(id,w(a,b-1),w(a+1,b),w(a,b+1),w(a-1,b)),X+a*32,Y+b*32)}else drawPiece(c,{t:id,x:a,y:b,icon:1},X+a*32,Y+b*32,t)}return}
 if(p.wall){const f=o.icon?[0,1,0,1]:[isWall(o.x,o.y-1),isWall(o.x+1,o.y),isWall(o.x,o.y+1),isWall(o.x-1,o.y)];c.drawImage(wallArt(k,...f),X,Y);return}
 if(p.door){const v=!o.icon&&(isWall(o.x,o.y-1)||isWall(o.x,o.y+1))&&!(isWall(o.x-1,o.y)||isWall(o.x+1,o.y));c.drawImage(doorArt(v?1:0,o.open?1:0),X,Y-2);return}
 if(p.fl){if(RUGS[k]){const g=(x,y)=>!o.icon&&inMap(x,y)&&FL[ci(x,y)]?.t===k?1:0;c.drawImage(rugArt(k,g(o.x,o.y-1),g(o.x+1,o.y),g(o.x,o.y+1),g(o.x-1,o.y)),X,Y)}else c.drawImage(floorArt(k,(o.x*7+o.y*3)&3),X,Y);return}
 if(p.crop||p.zone){drawSoil(c,o,X,Y);return}
 if(k==='fence'){const g=(x,y)=>{if(o.icon||!inMap(x,y))return o.icon?1:0;const q=OB[ci(x,y)];return q&&(q.t==='fence'||PIECES[q.t]?.wall||PIECES[q.t]?.door)?1:0};c.drawImage(fenceArt(g(o.x+1,o.y),g(o.x-1,o.y),o.icon?0:g(o.x,o.y-1),o.icon?0:g(o.x,o.y+1)),X,Y);return}
 if(p.nat!==undefined){const im=treeArt(p.nat,0,0);c.drawImage(im,X+16-(im.width>>1),Y+30-im.height);return}
 if(k==='portal'||k==='mk_gate'){const m=ENVM.portal,cx=X+(p.w||1)*16,by=Y+34,gr=o.born?clamp((T0-o.born)/1.6,0,1):1,f=((t*7)|0)%8;pell(c,cx,Y+30,R0(44*gr),5,'rgba(30,20,50,.28)');const w=R0(m.w*gr),h=R0(m.h*gr);if(w>1)c.drawImage(IMG.portal,f*m.w,0,m.w,m.h,cx-(w>>1),by-h,w,h);
  for(let i=0;i<(gr<1?14:5);i++){const a=(t*.35+i*.21)%1;spark(c,cx-34+((i*37+((t*.35+i*.21)|0)*23)%70),by-14-a*70,['#ffe08a','#b9f0ff','#d9b8ff'][i%3],a<.5)}return}
 const im=AT(k);c.drawImage(im,X+R0(((p.w||1)*32-im.width)/2),Y+(p.h||1)*32-im.height+(k==='bed'?2:0));
 if(k==='stove'&&o.on||k==='fireplace'){const q=k==='stove'?X+25:X+30,h=Y-(k==='stove'?20:42);pr(c,q+((t*3)|0)%3*2,h-((t*9)|0)%8,3,3,'#f3eefb');pr(c,q-3,h+4-((t*7)|0)%9,2,2,'#d8d0e2')}
 if(k==='fireplace'){const f=((t*8)|0)%3;pr(c,X+26+f*2,Y+12-f*2,5,8+f*2,'#ffb347');pr(c,X+29,Y+14-f,4,6+f,'#fff0a8')}
 if(k==='candles'&&((t*6)|0)%3===0)pr(c,X+15,Y-1,2,2,'#fff6cf');
 if(k==='jar')for(let i=0;i<4;i++)if(Math.sin(t*3+i*2+o.x)>.2)pr(c,X+11+((i*7+((t*2)|0)*3)%10),Y+13+((i*5+((t*1.5)|0)*2)%12),2,2,'#eaff9a');
 if(o.fm){const n=((t*3)|0)%3;for(let i=0;i<3;i++)pcirc(c,X+20+i*11,Y-14+((i+n)%3)*-3,2,'#fff6da')}
 if(o.icon)return;
 if(p.gold){const a=(t*.45+o.x*.31+o.y*.17)%1,i=((t*.45+o.x*.31+o.y*.17)|0)%4;if(a<.5)spark(c,X+[6,25,15,22][i],Y-[18,8,24,-2][i],'#fffbe0',a>.12&&a<.38)}
 if(k==='cherry')for(let i=0;i<5;i++){const a=(t*.16+i*.2)%1;pr(c,R0(X-14+i*14+Math.sin(t*1.3+i*2)*5),R0(Y-24+a*52),2,2,i%2?'#ffd3e2':'#f7a8c4')}
 if(k==='p_string')for(let i=0;i<5;i++)if(Math.sin(t*3+i*1.9+o.x)>.1)pr(c,X+(i%2?20:10),Y-38+i*12,2,2,['#ffe27a','#8ff0d8','#ff9c8a'][i%3]);
 if(k==='pond')for(let i=0;i<3;i++)if(Math.sin(t*1.6+i*2.1)>.55)pr(c,X+30+i*15,Y+22+(i%2)*13,4,1,'#d9f6ff');
 if(k==='crysflower'&&Math.sin(t*2)>.4)spark(c,X+20,Y-14,'#fff');
 if(k==='mk_fount'){for(let i=0;i<5;i++)if(Math.sin(t*3+i*1.7)>.1)pr(c,X+26+i*18,Y+34+(i%2)*9,6,1,'#eaffff');for(let i=0;i<4;i++){const a=(t*1.5+i*.25)%1;pr(c,X+[30,36,90,96][i],Y+2+a*28,2,4,'#dffcff')}if(Math.sin(t*2)>0)spark(c,X+64,Y-40,'#fff')}
 if(k==='mk_tree'){for(let i=0;i<3;i++)if(Math.sin(t*2+i*2.1+o.x)>0)pr(c,X-20+i*30,Y-20+(i%2)*14,2,2,'#fff8d0')}
 if(k==='brew2')for(let i=0;i<4;i++){const a=(t*.6+i*.27)%1;pr(c,X+20+((i*9)%22),Y+38-a*22,2,2,'#f0d2ff')}
 if(k==='fountain'){for(let i=0;i<4;i++){const a=((t*1.4+i*.25)%1);pr(c,X+18+i*9+(i<2?-a*6:a*6),Y+14+a*a*26,2,3,'#fff6da')}}
}
function drawNat(c,o,X,Y,t){
 if(o.shake>0)X+=R0(Math.sin(t*70)*2);
 if(o.t==='tree'){const im=treeArt(o.b,o.v%6,((t*1.1+o.ph)|0)%4);if(LS>.5)pell(c,X+16,Y+28,14,4,GCOL[BIO[ci(o.x,o.y)]][3]);c.drawImage(im,X+16-(im.width>>1),Y+30-im.height)}
 else if(o.t==='bush'){if(LS>.5)pell(c,X+16,Y+28,13,3,GCOL[o.b][3]);drawFrame(c,'bush_'+BKEY[o.b],o.v%(o.b?2:4),((t*1.3+o.ph)|0)%4,X+16,Y+30)}
 else if(o.t==='rock'){if(LS>.5)pell(c,X+16,Y+28,15,3,GCOL[o.b][3]);drawFrame(c,'rocky_'+BKEY[o.b],o.v%4,0,X+16,Y+30)}
 else{if(LS>.5)pell(c,X+16,Y+28,13,3,GCOL[o.b][3]);drawFrame(c,'crysn',0,o.b,X+16,Y+30);if(Math.sin(t*2.3+o.ph*3)>.8)spark(c,X+20,Y+4,'#fff')}
}
// planta sola (la tierra se dibuja antes, con el suelo)
function plantIm(p,st){return p.ck==='f'?foodPlant(p.crop,st):p.ck==='h'?AT(st===3?'hop3'+p.crop:'hop'+st):null}
function drawPlant(c,o,X,Y,t){const p=PIECES[o.t];if(!p.crop)return;const st=o.g>=1?3:o.g>.6?2:o.g>.25?1:0,im=plantIm(p,st),sw=Math.sin(t*1.6+o.x*.9+o.y*.5)>.75?1:0;
 if(im)c.drawImage(im,X+16-(im.width>>1)+sw,Y+30-im.height);else drawFrame(c,MALT[p.crop].img,0,st,X+16+sw,Y+30);
 if(o.g>=1&&Math.sin(t*3+o.x)>.6)spark(c,X+25,Y-4,'#fff3c4',true)}
function drawCrop(c,o,X,Y,t){drawSoil(c,{...o,icon:1},X,Y);drawPlant(c,o,X,Y,t)}
// ───────────────────────── estado del pueblo ─────────────────────────
// ── mundos: el pueblo (HOME) y, durante un viaje, el planeta (EXP) ──
let VIEW=HOME,EXP=null;
const MAXH=[40,70,110],PODUP=[null,{money:150,k:'cdor',n:8},{money:450,k:'cfuego',n:8}],TFOOD=[0,2,3,4],CREW=4; // comida por tripulante
function stash(){Object.assign(W,{MW,MH,NC,SHIPC,BIO,WAT,OB,FL,groundCv,OBJS,VS,CUST,FLB,CAPC,DECO})}
function use(w){if(w===W)return;stash();W=w;({MW,MH,NC,SHIPC,BIO,WAT,OB,FL,groundCv,OBJS,VS,CUST,FLB,CAPC,DECO}=w)}
function withW(w,f){if(w===W)return f();const p=W;use(w);try{return f()}finally{use(p)}}
const vsOf=w=>w===W?VS:w.VS;
let CH=null; // cámara de clima, dentro de la nave (ver camara.js)
const allV=()=>[...vsOf(HOME),...(CH?vsOf(CH):[]),...(EXP?vsOf(EXP):[])];
const RES=()=>W.b?G.exp.hold:G.res;
let G=null,slot=0,mode='loading',OBJS=[],VS=[],CUST=[],FLOAT=[],SPEED=1,SIMT=0;
const CAM={x:59.5*TS,y:46*TS};
let FOLLOW=null;
const MAXV=14,SK=JOBS.map(j=>j.id);
let nid=1;
function mkVillager(o){const v=Object.assign({id:nid++,name:'?',k:'c0',x:59*TS+16,y:46*TS,sk:{},sx:{},pr:{},tr:'happy',nw:0,hun:85,mood:60,meal:0,bedOk:0,fun:0},o);
 SK.forEach(s=>{v.sk[s]=v.sk[s]||1;v.sx[s]=v.sx[s]||0;if(v.pr[s]===undefined)v.pr[s]=1});initV(v);return v}
function initV(v){v.task=null;v.st='idle';v.carry=v.carry||null;v.anim=Math.random()*9;v.dir=0;v.flip=false;v.mv=false;v.tool=null;v.think=Math.random();v.bed=null;v.emo=0}
function newState(name,gender){return {v3:1,m2:1,m3:1,m4:1,portal:null,clim:{t:16,h:61,l:15},ach:{},achS:{},iq:{},last:{},best:{},intro:0,arr:4,pod:0,exp:null,name,gender,lvl:1,xp:0,money:0,quest:0,qn:0,min:8*60,day:1,t:0,disc:{},res:{wood:12,stone:6,food:14},seed:(Math.random()*1e9)|0,meals:6,ut:{},pack:0,suit:'blanco',acc:'none',own:{},cnt:{},shop:null,vs:null,objs:null,fls:null,saved:Date.now()}}
// partida del mundo abierto anterior → pueblo nuevo
function convertOld(d){const n=newState(d.name,d.gender);n.lvl=clamp(d.lvl||1,1,MAX_LEVEL);n.money=d.money||0;n.disc=d.disc||{};return n}

// ── recursos ──
const have=k=>RES()[k]||0;
const total=()=>{const r=RES();let n=0;for(const k in r)n+=r[k];return n};
let CAPC=100;function calcCap(){if(W.ch||W.mk){CAPC=HOME.CAPC;return}if(W.b){CAPC=MAXH[G.pod||0]+(VS.some(v=>v.me)?packL().pod:0);return}CAPC=G&&G.pro?99999:100;for(const o of OBJS)if(!o.bp&&PIECES[o.t]?.cap)CAPC+=PIECES[o.t].cap}
function addRes(k,n){const r=RES();r[k]=(r[k]||0)+n;if(r[k]<=0)delete r[k];hudDirty=true}
const canPay=(cost,m)=>Object.keys(cost).every(k=>have(k)>=cost[k]*(m||1));
function resName(k){const [a,id,q]=k.split(':');if(a==='m')return tr(MALT[id].name);if(a==='h')return tr(HOP[id].name);if(a==='b')return tr(BEER[id].name)+' '+q+'/10';if(ORE[k]&&k!=='stone')return tr(ORE[k].name);return tr(RESN[k])}
function sellPrice(k){const [a,id,q]=k.split(':');if(a==='m')return MALT[id].sell;if(a==='h')return Math.max(4,Math.round(HOP[id].seed/3));if(a==='b')return beerPrice(id,+q,.7);if(ORE[k]&&k!=='stone')return Math.round(ORE[k].sell/2);return RESN[k].sell}
const beersIn=()=>{let n=0;for(const k in G.res)if(k[0]==='b'&&k[1]===':')n+=G.res[k];return n};

// ── casillas ──
function passable(x,y){if(!inMap(x,y))return false;const i=ci(x,y);if(WAT[i])return false;const o=OB[i];if(!o||o.bp)return true;if(PIECES[o.t])return !!PIECES[o.t].pass;return o.t==='bush'}
const cellOf=e=>[clamp(Math.floor(e.x/TS),0,MW-1),clamp(Math.floor((e.y-4)/TS),0,MH-1)];
const N8=[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]];
function bfs(sx,sy){const D=new Int16Array(NC).fill(-1),PV=new Int16Array(NC),q=new Int16Array(NC);let h=0,t=0;const s=ci(sx,sy);D[s]=0;PV[s]=-1;q[t++]=s;
 while(h<t){const i=q[h++],x=i%MW,y=(i/MW)|0;for(let k=0;k<8;k++){const [a,b]=N8[k],nx=x+a,ny=y+b;if(!inMap(nx,ny))continue;const j=ci(nx,ny);if(D[j]>=0||!passable(nx,ny))continue;if(k>3&&(!passable(x+a,y)||!passable(x,y+b)))continue;D[j]=D[i]+1;PV[j]=i;q[t++]=j}}
 return {D,PV}}
function pathTo(F,i){const p=[];while(i>=0){p.push(i);i=F.PV[i]}p.reverse();p.shift();return p}
const PW=o=>PIECES[o.t]?.w||(o.t==='ship'?SHIPC.w:1),PH=o=>PIECES[o.t]?.h||(o.t==='ship'?SHIPC.h:1);
// casilla más cercana desde la que se puede trabajar un objeto
function reach(F,o,on){let best=-1,bd=1e9;const w=PW(o),h=PH(o);
 const tryC=(x,y)=>{if(!inMap(x,y))return;const i=ci(x,y),d=F.D[i];if(d>=0&&d<bd){bd=d;best=i}};
 if(on&&!o.bp){for(let y=o.y;y<o.y+h;y++)for(let x=o.x;x<o.x+w;x++)tryC(x,y);return best<0?null:{i:best,d:bd}}
 for(let x=o.x;x<o.x+w;x++){tryC(x,o.y-1);tryC(x,o.y+h)}for(let y=o.y;y<o.y+h;y++){tryC(o.x-1,y);tryC(o.x+w,y)}
 if(best<0&&(o.bp||PIECES[o.t]?.fl))for(let y=o.y;y<o.y+h;y++)for(let x=o.x;x<o.x+w;x++)tryC(x,y);
 return best<0?null:{i:best,d:bd}}
const near=(F,list,on)=>{let b=null,bd=1e9;for(const o of list){const r=reach(F,o,on);if(r&&r.d<bd){bd=r.d;b=o}}return b};
const stores=()=>OBJS.filter(o=>!o.bp&&(o.t==='ship'||PIECES[o.t]?.store));

// ── colocar y quitar ──
function setOb(o,v){for(let y=o.y;y<o.y+PH(o);y++)for(let x=o.x;x<o.x+PW(o);x++)OB[ci(x,y)]=v}
// en la cámara solo van cultivos de malta y lúpulo, luces, pisos y decoración; afuera no crecen ni malta ni lúpulo
const pieceHere=id=>{const p=PIECES[id];return W.ch?(p.ck==='m'||p.ck==='h'||p.zone||p.cat==='luz'||p.cat==='flor'||p.fl||(p.cat==='deco'&&p.nat===undefined)):!(p.ck==='m'||p.ck==='h')};
function canPlace(id,x0,y0){const p=PIECES[id],w=p.w||1,h=p.h||1;let nat=false;if(!pieceHere(id)||(p.gold&&goldPlaced(id)))return 'no';
 for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){if(!inMap(x,y))return 'no';const i=ci(x,y);if(WAT[i])return 'no';
  if(p.fl){if(FL[i]&&FL[i].t===id)return 'no';const o=OB[i];if(o&&(o.t==='tree'||o.t==='rock'||o.t==='crys'))nat=true;if(o&&(o.t==='ship'||PIECES[o.t]?.crop||PIECES[o.t]?.zone||PIECES[o.t]?.fixed))return 'no'}
  else{const o=OB[i];if(o&&o.t!=='bush'){if(PIECES[o.t]||o.t==='ship')return 'no';nat=true}if((p.crop||p.zone)&&FL[i])return 'no'}}
 return nat?'nat':''}
function place(id,x,y){const p=PIECES[id];if(canPlace(id,x,y))return false;if(p.kit){for(let b=y;b<y+5;b++)for(let a=x;a<x+5;a++){const q=OB[ci(a,b)];if(q)rmObj(q)}for(const [k,a,b] of kitCells())place(k,x+a,y+b);return true}if(p.money&&G.money<p.money){if(!place.warn){sfx('err');toast(L().notEnough);place.warn=1;setTimeout(()=>place.warn=0,1500)}return false}
 if(p.money){G.money-=p.money}
 const o={t:id,x,y,bp:1};
 if(p.fl){const i=ci(x,y);if(FL[i])refund(FL[i]);FL[i]=o}
 else{for(let b=y;b<y+(p.h||1);b++)for(let a=x;a<x+(p.w||1);a++){const q=OB[ci(a,b)];if(q)rmObj(q)}OBJS.push(o);setOb(o,o)}
 hudDirty=true;return true}
function rmObj(o){const i=OBJS.indexOf(o);if(i>=0)OBJS.splice(i,1);setOb(o,null);o.dead=1}
function refund(o){const p=PIECES[o.t];o.dead=1;if(o.bp){if(p.money)G.money+=p.money}else{for(const k in p.cost)addRes(k,p.cost[k]);if(p.money)G.money+=Math.floor(p.money/2)}}
function demoAt(x,y){if(!inMap(x,y))return false;const i=ci(x,y),o=OB[i]&&PIECES[OB[i].t]&&!PIECES[OB[i].t].fixed?OB[i]:FL[i];if(!o)return false;
 if(o.bp){refund(o);if(PIECES[o.t].fl)FL[i]=null;else rmObj(o);calcCap();hudDirty=true;return true}
 if(o.demo===undefined||!o.demo){o.demo=1;return true}return false}
function finish(o){const p=PIECES[o.t];o.bp=0;if(p.nat!==undefined){const i=ci(o.x,o.y);rmObj(o);const n={t:'tree',x:o.x,y:o.y,b:p.nat,v:(Math.random()*100)|0,ph:Math.random()*8,own:1};OBJS.push(n);OB[i]=n;pushOut(n);return}
 if(p.crop){o.g=0;o.wet=0}if(p.door)o.open=0;
 if(!p.fl&&!p.pass)pushOut(o);calcCap();count('built');if(p.deco||p.gold)calcDeco()}
let DECO=0;function calcDeco(){DECO=0;for(const o of OBJS)if(!o.bp&&PIECES[o.t]?.deco)DECO+=PIECES[o.t].deco;for(const f of FL)if(f&&!f.bp&&PIECES[f.t].deco)DECO+=PIECES[f.t].deco;if(W===HOME)GOLDN=OBJS.reduce((a,o)=>a+(PIECES[o.t]?.gold&&!o.bp?1:0),0)}
function pushOut(o){for(const v of [...VS,...CUST]){const [x,y]=cellOf(v);if(OB[ci(x,y)]===o){for(let r=1;r<6;r++){let ok=0;for(let b=-r;b<=r&&!ok;b++)for(let a=-r;a<=r&&!ok;a++)if(passable(x+a,y+b)){v.x=(x+a)*TS+16;v.y=(y+b)*TS+24;ok=1}if(ok)break}}}}

// ── progreso ──
function addXP(n){if(G.lvl>=MAX_LEVEL)return;G.xp+=n;const b=G.lvl;while(G.lvl<MAX_LEVEL&&G.xp>=xpNeed(G.lvl)){G.xp-=xpNeed(G.lvl);G.lvl++}if(G.lvl>b){sfx('level');for(let l=b+1;l<=G.lvl;l++)queueLevel(l)}hudDirty=true}
function queueLevel(l){const Lx=L(),z=BLV.indexOf(l),un=Object.keys(PIECES).filter(k=>PIECES[k].lv===l);
 queue({title:Lx.levelUp+' '+l+'!',lvl:l,html:`${z>0?`<p><b style="color:var(--oro)">${esc(u('open')+': '+u('planet')[z])}</b></p>`:''}${un.length?`<h3>${u('newPieces')}</h3><div class="chips">${un.map(k=>`<span class="chip pc"><img src="${pieceIcon(k)}" alt="">${esc(tr(PIECES[k].name))}</span>`).join('')}</div>`:''}`});
 MALTS.filter(m=>m.lv===l).forEach(m=>queue({story:'malt',id:m.id}));HOPS.filter(h=>h.lv===l).forEach(h=>queue({story:'hop',id:h.id}))}
const unlocked=k=>{const p=PIECES[k];if(p.gold)return achGot(k.slice(2))>2;return ((p.q||0)<=G.quest||(G.had&&G.had.includes(k)))&&(p.lv||1)<=G.lvl};
function count(k,n){G.cnt[k]=(G.cnt[k]||0)+(n||1)}
function questNow(){if(W!==HOME)return withW(HOME,questNow);const q=G.quest,c=G.cnt,b=t=>OBJS.reduce((a,o)=>a+(o.t===t&&!o.bp?1:0),0);
 switch(q){case 0:return c.wood||0;
  case 1:{let w=0;for(const o of OBJS)if(!o.bp&&PIECES[o.t]?.wall)w++;return Math.min(12,w)+Math.min(1,b('door'))+Math.min(1,b('bed'))+(beds().some(houseOf)?1:0)}
  case 2:return b('f_papa')+b('f_cala');case 3:return (beds().filter(houseOf).length>1?1:0)+(settled()>1?1:0);case 4:return b('storage');case 5:return b('stove')?c.meal||0:0;
  case 6:return Math.min(3,c['m:PIL']||0)+Math.min(1,c['h:SAZ']||0);case 7:return c.brew||0;case 8:return c.sold||0;case 9:return c.serve||0;case 10:return settled();
  case 11:return Math.round(avgMood());case 12:return c['x:cdor']||0;case 13:case 15:case 17:return Object.keys(G.disc).length;case 14:return c['x:cfuego']||0;case 16:return c['x:cmor']||0}return 0}
const avgMood=()=>{const l=allV();return l.reduce((a,v)=>a+v.mood,0)/Math.max(1,l.length)};
function checkQuest(){if(W!==HOME)return withW(HOME,checkQuest);const q=QUESTS[G.quest];if(!q)return;const n=questNow();if(n!==G.qn){G.qn=n;hudDirty=true}if(n<q.n)return;
 const before=Object.keys(PIECES).filter(unlocked);G.quest++;G.qn=0;for(const k in q.r)addRes(k,q.r[k]);sfx('level');
 const un=Object.keys(PIECES).filter(k=>unlocked(k)&&!before.includes(k)),nx=QUESTS[G.quest];
 queue({html:`<h2>${u('questDone')}</h2><p>${esc(tr(q.t))}</p><div class="chips">${Object.keys(q.r).map(k=>chipR(k,q.r[k])).join('')}<span class="chip">+${q.xp} XP</span></div>${un.length?`<h3>${u('newPieces')}</h3><div class="chips">${un.map(k=>`<span class="chip pc"><img src="${pieceIcon(k)}" alt="">${esc(tr(PIECES[k].name))}</span>`).join('')}</div>`:''}${nx?owlBox(nx):''}`});
 addXP(q.xp);hudDirty=true}
const owlBox=q=>`<div class="owl" style="margin-top:12px"><canvas id="owlc" width="40" height="44"></canvas><div><b class="disp" style="color:var(--oro)">Orión</b><p>${esc(tr(q.o))}</p><p><b>${esc(tr(q.t))}</b></p></div></div>`;

// ── aldeanos nuevos ──
function residentCand(id){const r=RESIDENTS.find(x=>x.id===id),j=RJOB[id],i=RESIDENTS.indexOf(r);const sk={};SK.forEach(s=>sk[s]=1);sk[j]=3;const pr={};pr[j]=2;return {rid:id,name:r.name,k:r.k,sk,pr,tr:['happy','strong','owl','glut','fast'][i]}}
function randCand(){const i=(Math.random()*ALIENS.length)|0,used=allV().map(v=>v.name),nm=ALIEN_NAMES.filter(n=>!used.includes(n)&&!RESIDENTS.some(r=>r.name===n)),sk={},pr={};SK.forEach(s=>sk[s]=1+(Math.random()<.25?1:0));const j=SK[(Math.random()*6)|0];sk[j]=2+((Math.random()*3)|0);pr[j]=2;
 return {name:nm[(Math.random()*nm.length)|0]||'Zub',k:ALIENS[i],sk,pr,tr:TRAITS[(Math.random()*TRAITS.length)|0].id}}
function joinVillager(c){const v=mkVillager({...c,sk:{...c.sk},pr:{...c.pr},x:(SHIPC.x+2)*TS+16,y:(SHIPC.y+SHIPC.h)*TS+20,nw:1});VS.push(v);toast('♥ '+v.name+' '+u('joined'));sfx('coin');calcCap();hudDirty=true;return v}
// ── casas, camas y recién llegados ──
// una cama está en una casa si la rodean muros y hay al menos una puerta
function houseOf(b){const seen=new Set([ci(b.x,b.y)]),st=[[b.x,b.y]];let door=false;while(st.length){const [x,y]=st.pop();for(let k=0;k<4;k++){const a=x+N8[k][0],c=y+N8[k][1];if(!inMap(a,c))return null;const i=ci(a,c),o=OB[i];if(seen.has(i))continue;
  if(o&&!o.bp&&PIECES[o.t]&&(PIECES[o.t].wall||PIECES[o.t].door)){if(PIECES[o.t].door)door=true;continue}seen.add(i);if(seen.size>200)return null;st.push([a,c])}}return door?seen:null}
const beds=()=>OBJS.filter(o=>o.t==='bed'&&!o.bp&&!o.demo);
const ownerOf=b=>allV().find(v=>v.bed===b);
const freeBeds=()=>withW(HOME,()=>beds().filter(b=>!ownerOf(b)&&houseOf(b)));
const settled=()=>allV().filter(v=>!v.nw).length;
// quien ya vive en el pueblo y no tiene cama toma una libre; a los recién llegados se la asigna el jugador
function autoBeds(){for(const v of allV()){if(v.bed&&v.bed.dead)v.bed=null;if(v.nw||v.bed)continue;const f=beds().filter(b=>!ownerOf(b));const b=f.find(houseOf)||f[0];if(!b)return;v.bed=b}}
const foodStock=()=>withW(HOME,()=>have('food')+2*have('meal')),foodNeed=()=>6+4*allV().length;
const arrivalOk=()=>allV().length<MAXV&&freeBeds().length>0&&foodStock()>=foodNeed();
// los aliens llegan solos cuando hay comida guardada y una cama libre dentro de una casa
function arrivals(dt){if(G.quest<3||allV().some(v=>v.nw))return;G.arr-=dt;if(G.arr>0)return;const h=hourOf();if(h<7||h>=21||!arrivalOk()){G.arr=3;return}
 const r=RESIDENTS.find(r=>!allV().some(v=>v.rid===r.id)),v=joinVillager(r?residentCand(r.id):randCand());G.arr=200;
 const F=bfs(SHIPC.x+2,SHIPC.y+SHIPC.h);let e=-1,best=-1;for(let k=0;k<60;k++){const i=(Math.random()*NC)|0,d=F.D[i];if(d>10&&d<24&&d>best){best=d;e=i}}
 if(e>=0){v.x=(e%MW)*TS+16;v.y=((e/MW)|0)*TS+24;v.task=walk(v,ci(SHIPC.x+2,SHIPC.y+SHIPC.h));v.task.next()}
 queue({nv:v.id})}
function settle(v,bed,job){v.bed=bed;v.nw=0;SK.forEach(s=>v.pr[s]=s===job?2:1);toast(v.name+' '+u('settledT'));sfx('level');hudDirty=true}
const hireCost=()=>100+Math.max(0,allV().length-2)*110;
function newShop(){const left=RESIDENTS.filter(r=>!allV().some(v=>v.rid===r.id)),cand=left.slice(0,2).map(r=>residentCand(r.id));while(cand.length<3)cand.push(randCand());
 const off=[['wood',20,30],['stone',15,38],['food',15,24],['cteal',4,40]].map(([k,n,p])=>({k,n,p:Math.round(p*(.7+Math.random()*.5)),left:3}));if(G.lvl>=5)off.push({k:'cdor',n:3,p:60,left:2});if(G.lvl>=7)off.push({k:'cfuego',n:3,p:95,left:2});if(G.lvl>=9)off.push({k:'cmor',n:3,p:160,left:2});G.shop={cand,off}}

// ───────────────────────── tareas de los aldeanos (generadores) ─────────────────────────
const skillF=(v,s)=>(.75+.17*v.sk[s])*(.6+v.mood/100*.7);
const walkF=v=>70*(v.tr==='fast'?1.35:1)*(.8+v.mood/100*.3);
const capOf=v=>v.me?packL().cap:v.tr==='strong'?16:8;
function gainSk(v,s,n){v.sx[s]+=n*(v.tr==='learn'?1.7:1);const need=10*v.sk[s];if(v.sk[s]<10&&v.sx[s]>=need){v.sx[s]-=need;v.sk[s]++;float(v.x,v.y-52,tr(JOBS.find(j=>j.id===s).name)+' ↑','#7fe08f');sfx('plant')}}
function float(x,y,txt,col,ic){if(W===VIEW&&FLOAT.length<40)FLOAT.push({x,y,txt,col:col||'#F6F6F6',ic,l:1.6})}
function* walk(v,goal,on){ // goal: índice de casilla u objeto
 for(let tries=0;tries<4;tries++){
  const [cx,cy]=cellOf(v),F=bfs(cx,cy);let i=typeof goal==='number'?goal:(reach(F,goal,on)||{i:-1}).i;if(i<0||F.D[i]<0)return false;
  const P=pathTo(F,i);let bad=false;
  for(const j of P){const x=j%MW,y=(j/MW)|0,tx=x*TS+16,ty=y*TS+24;if(!passable(x,y)){bad=true;break}
   while(true){const dx=tx-v.x,dy=ty-v.y,d=Math.hypot(dx,dy);v.mv=true;if(Math.abs(dx)>1)v.flip=dx<0;v.dir=Math.abs(dx)>=Math.abs(dy)?3:dy<0?2:1;
    const dt=yield;const s=(v.spd||walkF(v))*dt*(FL[ci(x,y)]&&!FL[ci(x,y)].bp?1.2:1);if(d<=s){v.x=tx;v.y=ty;break}v.x+=dx/d*s;v.y+=dy/d*s}}
  v.mv=false;if(!bad){if(typeof goal!=='number')face(v,goal);return true}}
 return false}
function face(v,o){const w=PW(o),h=PH(o),dx=(o.x+w/2)*TS-v.x,dy=(o.y+h/2)*TS-v.y+8;if(Math.abs(dx)>4)v.flip=dx<0;v.dir=Math.abs(dx)>Math.abs(dy)?3:dy<0?2:1}
function* work(v,sec,skill,tool,o,snd){v.tool=tool;let t=sec/(skill?skillF(v,skill):1),n=0;while(t>0){const dt=yield;t-=dt;n-=dt;if(n<=0&&tool){n=.7;if(o)o.shake=.18;if(snd&&onScreen(v.x,v.y))sfx(snd)}}v.tool=null}
function* deposit(v){if(!v.carry)return;const [x,y]=cellOf(v),s=near(bfs(x,y),stores());const o=v.st;v.st='haul';if(s)yield* walk(v,s);for(const [k,n] of v.carry)addRes(k,n);v.carry=null;v.st=o}
const carry=(v,k,n)=>{v.carry=v.carry||[];const e=v.carry.find(a=>a[0]===k);if(e)e[1]+=n;else v.carry.push([k,n])};
const carried=v=>v.carry?v.carry.reduce((a,b)=>a+b[1],0):0;
// toma de la bodega más cercana; reserva al salir para que nadie más lo use
function* fetchRes(v,cost){for(const k in cost)if(have(k)<cost[k])return false;for(const k in cost)if(cost[k]){addRes(k,-cost[k]);carry(v,k,cost[k])}
 const [x,y]=cellOf(v),s=near(bfs(x,y),stores());if(!s)return false;return yield* walk(v,s)}

function* tBuild(v,o,F){const p=PIECES[o.t];v.st='build';const list=[o];o._by=v.id;let max=PW(o)*PH(o)>1?1:6;
 const all=[...OBJS,...FLB].filter(b=>b!==o&&b.bp&&b.t===o.t&&!b._by&&Math.abs(b.x-o.x)+Math.abs(b.y-o.y)<=7).sort((a,b)=>Math.abs(a.x-o.x)+Math.abs(a.y-o.y)-Math.abs(b.x-o.x)-Math.abs(b.y-o.y));
 for(const b of all){if(list.length>=max||!canPay(p.cost,list.length+1))break;b._by=v.id;list.push(b)}
 try{const need={};for(const k in p.cost)need[k]=p.cost[k]*list.length;
  if(Object.keys(need).length&&!(yield* fetchRes(v,need)))return;
  for(const b of list){if(b.dead)continue;if(!(yield* walk(v,b)))continue;yield* work(v,p.time,'build','hammer',null,'mine');if(b.dead)continue;
   for(const k in p.cost)carry(v,k,-p.cost[k]);if(v.carry)v.carry=v.carry.filter(a=>a[1]>0);if(v.carry&&!v.carry.length)v.carry=null;
   finish(b);dust(b);gainSk(v,'build',p.time/3);addXP(1);checkQuest()}
  yield* deposit(v)}finally{for(const b of list)b._by=0}}
function* tDemo(v,o){v.st='demo';o._by=v.id;try{if(!(yield* walk(v,o)))return;yield* work(v,1.5,'build','hammer',null,'mine');if(o.dead||!o.demo)return;refund(o);if(o.fm||o.rdy)o.fm=0;if(PIECES[o.t].fl)FL[ci(o.x,o.y)]=null;else rmObj(o);dust(o);calcCap();calcDeco()}finally{o._by=0}}
function* tGather(v,o){v.st='gather';let cur=o;while(cur){cur._by=v.id;try{if(!(yield* walk(v,cur)))break;yield* work(v,NTIME[cur.t],'gather',TBYT[cur.t],cur,cur.t==='bush'?'plant':'mine');
   if(cur.dead)break;for(const [k,n] of yieldOf(cur)){const m=n+(v.sk.gather>=5?1:0);carry(v,k,m);count(k,m);float(cur.x*TS+16,cur.y*TS-6,'+'+m,'#fff',k)}
   const c0=cur;rmObj(cur);dust(c0);gainSk(v,'gather',1.2);addXP(1);checkQuest()}finally{cur._by=0}
  if(carried(v)>=capOf(v))break;const last=cur;cur=null;let bd=6;for(const n of OBJS)if(n.mark&&!n._by){const d=Math.abs(n.x-last.x)+Math.abs(n.y-last.y);if(d<bd){bd=d;cur=n}}}
 yield* deposit(v)}
function* tFarm(v,o){v.st='farm';let cur=o,n=0;while(cur&&n++<9){cur._by=v.id;const p=PIECES[cur.t];try{if(!(yield* walk(v,cur)))break;
   if(cur.g>=1){yield* work(v,1.3,'farm',null,cur);if(cur.dead)break;const k=p.ck==='f'?'food':p.ck+':'+p.crop,y=p.ck==='f'?FOODS.find(f=>f.id===p.crop).y:W.ch&&fitOf(p.crop)>.8?3:2,m=y+(v.sk.farm>=4&&Math.random()<.5?1:0);carry(v,k,m);count(k,m);float(cur.x*TS+16,cur.y*TS-10,'+'+m,'#fff',k);if(p.ck!=='f')mixQ(k,m,clamp(cur.fs??fitOf(p.crop),0,1));cur.g=0;cur.fs=0;cur.wet=60;count('harv',m);sfxAt('harvest',cur);gainSk(v,'farm',1.2);addXP(2);checkQuest()}
   else{yield* work(v,1,'farm','can',null);if(cur.dead)break;cur.wet=70+v.sk.farm*6;gainSk(v,'farm',.35)}}finally{cur._by=0}
  if(carried(v)>=capOf(v)+4)break;const l=cur;cur=null;let bd=9;for(const c of OBJS)if(needFarm(c)&&!c._by){const d=Math.abs(c.x-l.x)+Math.abs(c.y-l.y)-(c.g>=1?3:0);if(d<bd){bd=d;cur=c}}}
 yield* deposit(v)}
// tope por ingrediente: si ya hay suficiente guardado, la planta espera madura y no llena la bodega
const enough=p=>p.ck==='f'?have('food')>=30+12*VS.length:have(p.ck+':'+p.crop)>=(p.ck==='m'?24:10);
const needFarm=c=>{const p=PIECES[c.t];return !c.bp&&!c.demo&&p?.crop&&(c.g>=1?!enough(p):c.wet<=0)};
function* tCook(v,s){v.st='cook';s._by=v.id;try{const n=Math.min(6,Math.floor(have('food')/2)*2);if(!(yield* fetchRes(v,{food:n})))return;if(!(yield* walk(v,s)))return;v.carry=null;s.on=1;yield* work(v,5,'cook','spoon',null);s.on=0;if(s.dead)return;const m=n/2+(v.sk.cook>=3?1:0)+(v.sk.cook>=6?1:0);carry(v,'meal',m);count('meal',m);float(s.x*TS+16,s.y*TS-14,'+'+m,'#fff','meal');gainSk(v,'cook',2);addXP(2);checkQuest();yield* deposit(v)}finally{s.on=0;s._by=0}}
function* tBrew(v,s){v.st='brew';s._by=v.id;const eq=eqOf(PIECES[s.t].eq);try{
  if(s.rdy){if(!(yield* walk(v,s)))return;yield* work(v,2,'brew','spoon',null);if(!s.rdy)return;const r=s.rdy;s.rdy=null;carry(v,'b:'+r.id+':'+r.q,r.n);float(s.x*TS+32,s.y*TS-20,'+'+r.n,'#fff','b:'+r.id);giveNote(r,s);count('brew');addXP(12);gainSk(v,'brew',3);
   if(!G.disc[r.id]){G.disc[r.id]=1;sfx('level');addXP(15);queue({story:'beer',id:r.id});queue({note:r.id})}if(!G.portal)queue({portal:1});checkQuest();yield* deposit(v);return}
  const r=s.rec;if(!(yield* fetchRes(v,{['m:'+r.m]:3,['h:'+r.h]:1})))return;if(!(yield* walk(v,s)))return;
  yield* work(v,6,'brew','spoon',null);if(s.dead)return;v.carry=null;const b=BEER[r.m+'_'+r.h],nt=rate(b,r.temp,PIECES[s.t].eq,v.sk.brew);
  s.fm={...nt,n:eq.batch,t:0,dur:eq.time};if(!s.rep)s.rec=null;sfxAt('brew',s);gainSk(v,'brew',3)}finally{s._by=0}}
function* tServe(v,c){v.st='serve';c._by=v.id;try{const k=matchBeer(c);if(!k)return;if(!(yield* fetchRes(v,{[k]:1})))return;if(!(yield* walk(v,c.bar)))return;yield* work(v,1.2,'serve',null,null);if(c.gone)return;
  v.carry=null;const [,id,q]=k.split(':'),p=Math.round(beerPrice(id,+q,c.mult)*(1+v.sk.serve*.03));G.money+=p;c.served=k;c.state='drink';c.t2=7;float(c.x,c.y-50,'✦ '+p,'#f6dc9a');sfxAt('coin',c);count('serve');addXP(5);gainSk(v,'serve',2);hudDirty=true;checkQuest()}finally{c._by=0}}
function* tEat(v){v.st='eat';const k=have('meal')?'meal':'food';if(!have(k))return;if(!(yield* fetchRes(v,{[k]:1})))return;
 const [x,y]=cellOf(v),F=bfs(x,y),tb=near(F,OBJS.filter(o=>o.t==='table'&&!o.bp));let at=0;if(tb&&reach(F,tb).d<40)at=yield* walk(v,tb);
 yield* work(v,3,null,null,null);v.carry=null;v.hun=Math.min(100,v.hun+(k==='meal'?75:45));v.meal=k==='meal'?(at?3:2):1;v.emo=k==='meal'?3:0;if(k==='meal')float(v.x,v.y-50,'♥','#ff9ac0')}
function* tSleep(v){v.st='sleep';let ok=0;if(v.bed&&(v.bed.dead||v.bed.bp))v.bed=null;
 if(v.bed)ok=yield* walk(v,ci(v.bed.x,v.bed.y+1));v.zz=1;v.bedOk=ok?1:-1;if(ok){v.x=v.bed.x*TS+16;v.y=v.bed.y*TS+50}
 try{while(isNight(v)){yield;if(v.bed&&v.bed.dead){ok=0;break}}}finally{v.zz=0}}
function* tFun(v){v.st='fun';const [x,y]=cellOf(v),F=bfs(x,y),s=near(F,OBJS.filter(o=>!o.bp&&(o.t==='stool'||PIECES[o.t]?.deco)&&!PIECES[o.t].wall),0);if(s&&reach(F,s).d<30)yield* walk(v,s,s.t==='stool');v.wave=1;yield* work(v,4,null,null,null);v.wave=0;v.fun=260;v.emo=2}
function* tIdle(v){v.st='idle';const [x,y]=cellOf(v);for(let k=0;k<8;k++){const a=clamp(x+((Math.random()*9)|0)-4,0,MW-1),b=clamp(y+((Math.random()*9)|0)-4,0,MH-1);const c=Math.abs(a-W.cx)+Math.abs(b-W.cy);if(passable(a,b)&&(c<(W.b?12:22)||c<Math.abs(x-W.cx)+Math.abs(y-W.cy))){v.spd=34;yield* walk(v,ci(a,b));v.spd=0;break}}yield* work(v,1+Math.random()*2.5,null,null,null)}
const hourOf=()=>Math.floor(G.min/60)%24;
const isNight=v=>{const h=G.min/60;return h>=(v&&v.tr==='owl'?24:22.5)||h<6};
function matchBeer(c){let b=null,bp=-1;for(const k in G.res)if(k.startsWith('b:')){const [,id,q]=k.split(':');if(c.t==='s'&&id!==c.id)continue;if(c.t==='g'&&beerGroup(BEER[id])!==c.g)continue;const p=beerPrice(id,+q);if(p>bp){bp=p;b=k}}return b}
// elige qué hacer: primero necesidades, luego oficios por prioridad
let FLB=[]; // pisos en obra
// casillas a las que llega; si quedó encerrado vuelve junto a la nave
function freeF(v){let [x,y]=cellOf(v),F=bfs(x,y);if(!reach(F,OBJS[0])){v.x=(SHIPC.x+2)*TS+16;v.y=(SHIPC.y+SHIPC.h)*TS+20;[x,y]=cellOf(v);F=bfs(x,y);if(!W.b)toast(v.name+' '+u('trapped'))}return F}
// en otro planeta la tripulación solo recolecta lo marcado y lo lleva a la cápsula
function decideExp(v){if(v.carry)return deposit(v);const F=freeF(v);if(total()<CAPC){const o=near(F,OBJS.filter(n=>n.mark&&!n._by));if(o)return tGather(v,o)}return tIdle(v)}
function decide(v){
 if(v.carry)return deposit(v);
 if(W.ch&&(v.hun<38||isNight(v)))return tDoor(v);
 if(v.hun<(v.tr==='glut'?55:38)&&(have('meal')||have('food')))return tEat(v);
 if(isNight(v))return tSleep(v);
 if(v.nw)return tIdle(v); // espera a que le asignen cama y trabajo
 if(W.ch)return decideCh(v);
 const F=freeF(v);
 const full=total()>=CAPC;
 for(const pr of [2,1])for(const j of ['serve','cook','farm','brew','build','gather']){if(v.pr[j]!==pr)continue;let o;
  if(j==='serve'){o=CUST.find(c=>c.state==='wait'&&!c._by&&!c.gone&&matchBeer(c));if(o)return tServe(v,o)}
  else if(j==='cook'){if(have('food')>=2&&have('meal')<G.meals){o=near(F,OBJS.filter(s=>s.t==='stove'&&!s.bp&&!s.demo&&!s._by));if(o)return tCook(v,o)}}
  else if(j==='farm'){const c=OBJS.filter(c=>needFarm(c)&&!c._by),ripe=c.filter(c=>c.g>=1);o=near(F,ripe.length?ripe:c,1);if(o)return tFarm(v,o);if(chRoom('farm'))return tDoor(v)}
  else if(j==='brew'){o=near(F,OBJS.filter(s=>PIECES[s.t]?.eq!==undefined&&!s.bp&&!s.demo&&!s._by&&(s.rdy||(s.rec&&!s.fm&&!(full&&beersIn()>=24)&&have('m:'+s.rec.m)>=3&&have('h:'+s.rec.h)>=1))));if(o)return tBrew(v,o)}
  else if(j==='build'){o=near(F,[...OBJS.filter(b=>b.bp&&!b._by&&canPay(PIECES[b.t].cost)),...FLB.filter(b=>!b._by&&canPay(PIECES[b.t].cost))]);if(o)return tBuild(v,o,F);if(chRoom('build'))return tDoor(v);
   o=near(F,[...OBJS,...FL.filter(Boolean)].filter(b=>b.demo&&!b._by));if(o)return tDemo(v,o)}
  else if(!full){o=near(F,OBJS.filter(n=>n.mark&&!n._by));if(o)return tGather(v,o)}}
 const h=hourOf();if(v.fun<=0&&(h>=18||h<9||Math.random()<.3))return tFun(v);
 return tIdle(v)}
function moodParts(v){const p=[['m_base',45]];if(v.hun<20)p.push(['m_hungry',-28]);else if(v.meal>=2){p.push(['m_meal',v.tr==='glut'?28:14]);if(v.meal===3)p.push(['m_table',6])}else if(v.meal===1)p.push(['m_raw',2]);
 if(v.bedOk>0)p.push(['m_bed',12]);else if(v.bedOk<0)p.push(['m_floor',-8]);const d=Math.min(16,Math.round(DECO*1.2));if(d)p.push(['m_deco',d]);if(GOLDN)p.push(['m_gold',goldMood()]);if(v.fun>0)p.push(['m_fun',6]);if(v.hap>0)p.push(['m_req',10]);if(v.tr==='happy')p.push(['m_trait',10]);return p}

// ── clientes ──
let custT=8;
function spawnCust(){const bars=OBJS.filter(o=>o.t==='bar'&&!o.bp);if(!bars.length)return;const bar=bars[(Math.random()*bars.length)|0];
 const F=bfs(SHIPC.x+2,SHIPC.y+SHIPC.h);const front=[];for(let x=bar.x-1;x<=bar.x+PW(bar);x++)for(const y of [bar.y+1,bar.y-1])if(inMap(x,y)&&F.D[ci(x,y)]>=0&&!CUST.some(c=>c.spot===ci(x,y)))front.push([ci(x,y),y>bar.y?0:1]);
 if(bar.x>0&&F.D[ci(bar.x-1,bar.y)]>=0&&!CUST.some(c=>c.spot===ci(bar.x-1,bar.y)))front.push([ci(bar.x-1,bar.y),1]);
 if(!front.length)return;front.sort((a,b)=>a[1]-b[1]+Math.random()*.5);const spot=front[0][0];
 // entra desde un borde lejano que tenga camino
 let e=-1,best=-1;for(let k=0;k<40;k++){const i=(Math.random()*NC)|0,d=F.D[i];if(d>14&&d<34&&d>best&&(BIO[i]===0||Math.random()<.3)){best=d;e=i}}if(e<0)return;
 const c=newCustomer(),o={...c,k:c.a,cust:1,x:(e%MW)*TS+16,y:((e/MW)|0)*TS+24,bar,spot,from:e,state:'come',spd:62,anim:0,dir:0,mood:70,tr:''};o.task=custGen(o);CUST.push(o)}
function* custGen(c){if(yield* walk(c,c.spot)){face(c,c.bar);c.state='wait';let t=95;while(c.state==='wait'&&t>0){t-=yield;c.pat=t/95;if(c.bar.dead)break}
  if(c.state==='drink'){while(c.t2>0)c.t2-=yield;float(c.x,c.y-50,'♥','#ff9ac0')}}
 c.gone=1;c.state='leave';c.spot=-1;yield* walk(c,c.from)}

// ── reloj y simulación ──
const GROW=2.2; // las plantas tardan ~2,2 veces lo que dice data.js
function step(dt){withW(HOME,()=>stepHome(dt));if(CH)withW(CH,()=>stepCh(dt));if(EXP)withW(EXP,()=>stepExp(dt))}
function runV(v,dt,pick){
  if(!v.task){v.think-=dt;if(v.think<=0){v.think=.25;v.mv=false;v.tool=null;v.task=pick(v);v.task.next()}}
  else{let r;try{r=v.task.next(dt)}catch(e){console.error(e);r={done:true}}if(r.done){v.task=null;v.mv=false;v.tool=null;v.wave=0;v.spd=0}}}
let podFull=false;
function stepExp(dt){for(const o of OBJS)if(o.shake>0)o.shake-=dt;for(const v of VS){v.anim+=dt*(v.mv?9:2.5);if(v.emo>0)v.emo-=dt;runV(v,dt,decideExp)}
 const f=total()>=CAPC;if(f&&!podFull){toast(u('podFull'));sfx('level')}podFull=f}
function stepHome(dt){SIMT+=dt;G.t+=dt;
 const asleep=VS.length&&VS.every(v=>v.zz)&&!vsOf(CH).length;G.min+=dt*3*(asleep?4:1);if(G.min>=1440){G.min-=1440;G.day++;regrow()}
 if(G.min>=360&&G.sd!==G.day){G.sd=G.day;newShop();for(const v of VS){v.fun=0}}
 for(const o of OBJS){if(o.shake>0)o.shake-=dt;if(o.g!==undefined&&!o.bp){if(o.g<1){const p=PIECES[o.t],gr=p.ck==='f'?FOODS.find(f=>f.id===p.crop).grow:p.ck==='m'?MALT[p.crop].grow:HOP[p.crop].grow;o.g=Math.min(1,o.g+dt/(gr*GROW)*(o.wet>0?1:.35))}if(o.wet>0)o.wet-=dt}
  if(o.fm){o.fm.t+=dt;if(o.fm.t>=o.fm.dur){const {t,dur,...r}=o.fm;o.rdy=r;o.fm=null}}}
 FLB=FL.filter(f=>f&&f.bp);
 for(const o of OBJS)if(o.open!==undefined)o.open=0;
 for(let i=VS.length-1;i>=0;i--)if(VS[i].go){const v=VS[i];v.go=0;VS.splice(i,1);enterCh(v)}
 for(const v of VS){v.hun=Math.max(0,v.hun-dt*(v.tr==='glut'?.3:.2)*(v.zz?.5:1));if(v.fun>0)v.fun-=dt;if(v.emo>0)v.emo-=dt;
  const tg=clamp(moodParts(v).reduce((a,b)=>a+b[1],0),5,100);v.mood+=clamp(tg-v.mood,-dt*.6,dt*.6);v.anim+=dt*(v.mv?9:2.5);
  runV(v,dt,decide);openDoor(v)}
 for(let i=CUST.length-1;i>=0;i--){const c=CUST[i];c.anim+=dt*(c.mv?9:2.5);if(c.task.next(dt).done)CUST.splice(i,1);else openDoor(c)}
 const h=hourOf();custT-=dt;if(custT<=0){const bars=OBJS.reduce((a,o)=>a+(o.t==='bar'&&!o.bp?1:0),0);custT=(12+Math.random()*10)/Math.max(1,bars);if(bars&&h>=9&&h<22&&CUST.length<2+bars*3)spawnCust()}
 arrivals(dt);stepOrders(dt);stepAch(dt);stepChat(dt);qT-=dt;if(qT<=0){qT=1;autoBeds();checkQuest();const f=total()>=CAPC;if(f&&!wasFull&&VIEW===HOME&&OBJS.some(o=>o.mark))toast(u('full'));wasFull=f}
}
let qT=1,wasFull=false;
function openDoor(v){const [x,y]=cellOf(v),o=OB[ci(x,y)];if(o&&o.open!==undefined)o.open=1}
function regrow(){const R=rng((G.day*7919+G.seed)>>>0),n=OBJS.reduce((a,o)=>a+(!PIECES[o.t]?1:0),0);if(n>1500)return;let k=0;for(let i=0;i<800&&k<50;i++){const x=1+(R()*(MW-2)|0),y=1+(R()*(MH-2)|0),c=ci(x,y);if(WAT[c]||OB[c]||FL[c]||nearShip(x,y,3))continue;
  let ok=1;for(let a=-2;a<=2&&ok;a++)for(let b=-2;b<=2;b++){const o=inMap(x+a,y+b)&&OB[ci(x+a,y+b)];if(o&&PIECES[o.t]){ok=0;break}}if(!ok)continue;if(VS.some(v=>{const [p,q]=cellOf(v);return p===x&&q===y}))continue;
  const r=R(),o=natAt(r<.45?'tree':r<.62?'rock':r<.72?'crys':'bush',x,y,R);OBJS.push(o);OB[c]=o;k++}}
const DUST=[];function dust(o){if(W!==VIEW)return;for(let k=0;k<8;k++)DUST.push({x:(o.x+PW(o)*Math.random())*TS,y:(o.y+PH(o)*Math.random())*TS+6,l:.5+Math.random()*.3})}
const onScreen=(x,y)=>W===VIEW&&Math.abs(x-CAM.x)<LW/2&&Math.abs(y-CAM.y)<LH/2;
const sfxAt=(n,o)=>{if(onScreen((o.x>200?o.x:o.x*TS),(o.y>200?o.y:o.y*TS)))sfx(n)};

// ── guardar y cargar ──
const r2=v=>Math.round(v*100)/100;
const packObjs=()=>OBJS.slice(1).filter(o=>!o.fix).map(o=>{if(!PIECES[o.t])return [o.t,o.x,o.y,o.b,o.v,o.mark?1:0];const e={};for(const k of ['demo','rec','rep','fm','rdy','z'])if(o[k])e[k]=o[k];if(o.g!==undefined){e.g=r2(o.g);if(o.fs)e.fs=r2(o.fs);e.wet=R0(o.wet)}return [o.t,o.x,o.y,o.bp?1:0,e]});
const packVs=()=>VS.map(v=>({id:v.id,rid:v.rid,me:v.me,name:v.name,k:v.k,x:R0(v.x),y:R0(v.y),sk:v.sk,sx:v.sx,pr:v.pr,tr:v.tr,hun:r2(v.hun),mood:r2(v.mood),meal:v.meal,bedOk:v.bedOk,fun:R0(v.fun),hap:R0(v.hap||0),carry:v.carry,nw:v.nw?1:0,bd:v.bed&&!v.bed.dead?[v.bed.x,v.bed.y]:null}));
const unpackVs=l=>l.map(d=>{const v={...d};initV(v);if(d.bd){const b=HOME===W?OB[ci(...d.bd)]:HOME.OB[d.bd[1]*HOME.MW+d.bd[0]];if(b&&b.t==='bed')v.bed=b}v.carry=d.carry||null;return v});
const camOf=w=>w===VIEW?[R0(CAM.x),R0(CAM.y)]:w.cam;
function packWorld(){withW(HOME,()=>{G.objs=packObjs();G.fls=[];for(let i=0;i<NC;i++)if(FL[i])G.fls.push([FL[i].t,i,FL[i].bp?1:0,FL[i].demo?1:0]);G.vs=packVs()});G.cam=camOf(HOME);if(CH)packCh();
 if(EXP){withW(EXP,()=>{G.exp.objs=packObjs();G.exp.vs=packVs()});G.exp.cam=camOf(EXP);G.exp.v=VIEW===EXP?1:0}}
// partidas del mapa de 80x60: todo se corre al centro del mapa nuevo y las zonas de color pasan a ser valle
function migrate2(){for(const a of G.objs){if(!PIECES[a[0]]&&oldBiome(a[1]+.5,a[2]+.5))a[3]=0;a[1]+=OX;a[2]+=OY}
 for(const f of G.fls)f[1]=((f[1]/80|0)+OY)*120+f[1]%80+OX;
 for(const v of G.vs){v.x+=OX*TS;v.y+=OY*TS}if(G.cam){G.cam[0]+=OX*TS;G.cam[1]+=OY*TS}
 if(G.quest>=5)G.quest++;G.qn=0;G.pod=0;G.exp=null}
// partidas anteriores a la introducción de Orión: cambia el orden de las misiones sin perder piezas ya abiertas
const OQ={window:3,stone_wall:3,stone_floor:1,path:1,stove:3,brew0:6,bar:7,brew1:7,brew2:7,bed:2,table:2,stool:2,lamp:2,rug:3,flag:4,barrel:7,statue:8};
function migrate3(){const q=G.quest;G.had=Object.keys(PIECES).filter(k=>(OQ[k]||(/^[mh]_/.test(k)?4:0))<=q);G.quest=[0,1,1,1,2,2][q]??q+1;G.qn=0;G.arr=30;G.intro=1;G.m3=1}
// el orden de las misiones cambió: los viajes van desde el nivel 5 y el portal llega con la primera cerveza
function migrate4(){const q=G.quest;G.had=[...new Set([...(G.had||[]),...Object.keys(PIECES).filter(k=>(PIECES[k].q||0)<=[0,1,2,2,3,4,5,6,7,9][Math.min(q,9)]&&(PIECES[k].lv||1)<=G.lvl)])];
 G.quest=[0,1,2,2,3,4,5,6,7,8,10,11,13,14,15,16,17][q]??18;G.qn=0;G.clim={t:16,h:61,l:15};if(q>=9||Object.keys(G.disc).length)G.mkPortal=1;
 // la malta y el lúpulo sembrados pasan a la cámara de clima
 const mv=[];G.objs=G.objs.filter(a=>{if(/^[mh]_/.test(a[0])&&PIECES[a[0]]){mv.push(a);return false}return true});
 G.cha={objs:mv.slice(0,180).map((a,i)=>[a[0],2+i%20,7+(i/20|0),a[3],a[4]]),fls:[],vs:[]};G.m4=1}
function setBase(){const s={t:'ship',x:SHIPC.x,y:SHIPC.y,w:SHIPC.w,h:SHIPC.h};OBJS.push(s);setOb(s,s)}
function unpackObjs(l){for(const a of l){let o;if(!PIECES[a[0]])o={t:a[0],x:a[1],y:a[2],b:a[3],v:a[4],mark:a[5],ph:(a[4]%16)/2};else{o={t:a[0],x:a[1],y:a[2],bp:a[3],...a[4]};if(!PIECES[o.t])continue;if(PIECES[o.t].door)o.open=0}OBJS.push(o);setOb(o,o)}}
function loadWorld(){use(HOME);VIEW=HOME;EXP=null;TRV=null;CH=null;MK=null;closeStation();podFull=false;OB=new Array(NC).fill(null);FL=new Array(NC).fill(null);OBJS=[];CUST=[];FLOAT=[];FOLLOW=null;SPEED=1;let old=0;
 setBase();
 if(!G.objs){OBJS.push(...genNature(G.seed));nid=1;VS=[mkVillager({me:1,name:G.name,k:G.gender==='f'?'c3':'c1',tr:'learn',sk:{build:2,farm:2,gather:2}})];
  CAM.x=59.5*TS;CAM.y=46*TS}
 else{if(!G.m2){old=2;migrate2()}if(!G.m3){old=old||3;migrate3()}if(!G.m4){old=old||4;migrate4()}if(!G.ach){old=old||5;initAch()}if(!G.best){old=old||6;G.iq={};G.last={};G.best={};initNote()}if(!G.ut){old=old||7;initMarket()}
  unpackObjs(G.objs);for(const [t,i,bp,d] of G.fls)FL[i]={t,x:i%MW,y:(i/MW)|0,bp,demo:d};
  if(old===2)OBJS.push(...genNature(G.seed,(x,y)=>x>=OX&&x<OX+80&&y>=OY&&y<OY+60));
  VS=unpackVs(G.vs);if(G.cam){CAM.x=G.cam[0];CAM.y=G.cam[1]}}
 G.m2=G.m3=G.m4=1;if(!G.clim)G.clim={t:16,h:61,l:15};HOME.cam=[CAM.x,CAM.y];CH=buildCh(G.cha);if(!G.portal&&(G.mkPortal||G.cnt.brew)){G.mkPortal=0;makePortal(true)}
 if(G.exp){EXP=buildPlanet(G.exp);if(G.exp.v){use(EXP);VIEW=EXP;CAM.x=EXP.cam[0];CAM.y=EXP.cam[1]}}
 nid=Math.max(...allV().map(v=>v.id))+1;
 withW(HOME,()=>{autoBeds();calcCap();calcDeco();if(!G.shop)newShop()});G.sd=G.sd||G.day;if(!G.chat)initChat();freshMe();return old}
async function doSave(say){if(!G||!vsOf(HOME)||!vsOf(HOME).length&&!EXP)return;packWorld();G.saved=Date.now();const g=G;await Store.set(slot,g);if(say){sfx('coin');toast(L().saved)}}

// ───────────────────────── viajes a otros planetas ─────────────────────────
let TRV=null;
function buildPlanet(d){const n=PW0*PH0,w={b:d.b,cx:28,cy:23,cam:d.cam||[28*TS,22*TS],MW:PW0,MH:PH0,NC:n,SHIPC:{x:27,y:20,w:2,h:2},BIO:new Uint8Array(n),WAT:new Uint8Array(n),OB:new Array(n).fill(null),FL:new Array(n).fill(null),groundCv:null,OBJS:[],VS:[],CUST:[],FLB:[],CAPC:MAXH[G.pod||0],DECO:0};
 withW(w,()=>{genStatic(d.b,waterPlanet(d.seed),d.seed%97);setBase();if(d.objs)unpackObjs(d.objs);else OBJS.push(...genWild(d.seed));if(d.vs)VS=unpackVs(d.vs);calcCap()});return w}
// deja libre a un aldeano: suelta su tarea y guarda lo que llevaba
function freeV(v){if(v.task)v.task.return();if(v.carry)for(const [k,n] of v.carry)addRes(k,n);v.carry=null;const bed=v.bed;initV(v);v.bed=bed;v.zz=0;v.wave=0;v.spd=0;v.on=0}
const tripOk=(b,n)=>!EXP&&!TRV&&n>0&&n<=CREW&&G.lvl>=BLV[b]&&withW(HOME,()=>have('food'))>=TFOOD[b]*n;
function startTrip(b,ids){if(!tripOk(b,ids.length))return false;for(const id of ids)leaveCh(vsOf(CH).find(v=>v.id===id));const crew=[];
 withW(HOME,()=>{addRes('food',-TFOOD[b]*ids.length);for(const id of ids){const i=VS.findIndex(v=>v.id===id);if(i<0)continue;const v=VS[i];freeV(v);VS.splice(i,1);crew.push(v)}});
 G.exp={b,seed:(Math.random()*1e9)|0,hold:{},v:1};EXP=buildPlanet(G.exp);podFull=false;
 withW(EXP,()=>{crew.forEach((v,i)=>{v.x=(SHIPC.x-1+i)*TS+16;v.y=(SHIPC.y+SHIPC.h)*TS+24+(i%2)*TS;VS.push(v)});calcCap()});return true}
function endTrip(){if(!EXP)return null;const hold=G.exp.hold,crew=EXP===W?VS:EXP.VS,b=EXP.b;withW(EXP,()=>{for(const v of crew)freeV(v)});
 EXP.VS=[];EXP=null;const loot=Object.entries(hold);
 withW(HOME,()=>{for(const [k,n] of loot){addRes(k,n);count('x:'+k,n)}crew.forEach((v,i)=>{v.x=(SHIPC.x+i)*TS+16;v.y=(SHIPC.y+SHIPC.h)*TS+20+(i%2)*TS;VS.push(v)})});
 G.exp=null;count('trips');addXP(15+5*b);return {b,loot}}
// ───────────────────────── cámara de clima (dentro de la nave) ─────────────────────────
// Tercer mundo: CH. Comparte la bodega del pueblo; ahí, y solo ahí, crecen la malta y el lúpulo.
const CW=24,CHH=17;
const climKind=()=>{const c=G.clim;return c.t<8?3:c.h>=68?2:c.t>=22||c.h<40?1:0};
const raining=()=>G.clim.h>=68&&G.clim.t>=8;
// afinidad de una planta con el clima actual, de 0 a 1
function fitOf(id){const i=IDEAL[id],c=G.clim;return i?clamp(1-Math.abs(c.t-i[0])/14-Math.abs(c.h-i[1])/60-Math.abs(c.l-i[2])/10,0,1):1}
const CGC=[['#94cd62','#a4da70','#83c054','#66a748','#c3ea8e'],['#dfbd62','#ebce78','#cfab52','#b08a3e','#f8e6a2'],['#79b058','#88bf64','#6a9f4c','#4f8440','#a5d484'],['#dfe8f2','#eef4fa','#cddaea','#a9bcd4','#ffffff']];
let chKind=-1;
function chGround(w){const k=climKind();w.kind=k;const cv_=mkCanvas(CW*TS,CHH*TS),c=cv_.getContext('2d'),g=CGC[k],q=8,p=4,R=rng(33);
 for(let y=0;y<CHH*q;y++)for(let x=0;x<CW*q;x++){const v=noise(x/q/4+3,y/q/4+9);c.fillStyle=g[v>.64?1:v<.3?2:0];c.fillRect(x*p,y*p,p,p)}
 for(let i=0;i<150;i++){const x=R()*CW*TS|0,y=160+R()*(CHH*TS-170)|0;if(R()<.6){pr(c,x,y+1,2,4,g[3]);pr(c,x-3,y+2,2,3,g[3]);pr(c,x+3,y+2,2,3,g[3]);pr(c,x,y,1,2,g[4])}else pr(c,x,y,2,1,g[4])}
 c.drawImage(IMG.climas,0,k*144,768,144,0,-4,768,144);
 // zócalo de madera con remaches y marco alrededor del campo
 pr(c,0,138,768,22,WD.o);pr(c,0,139,768,20,'#a8683e');pr(c,0,139,768,3,'#efc286');pr(c,0,155,768,4,'#86502f');for(let x=16;x<768;x+=32){pr(c,x,143,1,12,'#86502f');pr(c,x+1,143,1,12,'#cf8f55');pr(c,x+7,147,2,2,'#f0cd78');pr(c,x+23,147,2,2,'#f0cd78')}
 for(const x of [0,CW*TS-10]){pr(c,x,0,10,CHH*TS,WD.o);pr(c,x+1,0,8,CHH*TS,'#c0844f');pr(c,x+1,0,2,CHH*TS,'#efc286');for(let y=20;y<CHH*TS;y+=48){pr(c,x,y,10,5,WD.o);pr(c,x+1,y+1,8,3,'#f0cd78')}}
 pr(c,0,CHH*TS-12,768,12,WD.o);pr(c,0,CHH*TS-11,768,10,'#c0844f');pr(c,0,CHH*TS-11,768,2,'#efc286');for(let x=20;x<768;x+=48){pr(c,x,CHH*TS-12,5,12,WD.o);pr(c,x+1,CHH*TS-11,3,10,'#f0cd78')}
 pr(c,0,0,768,8,WD.o);pr(c,0,0,768,6,'#c0844f');pr(c,0,5,768,1,'#86502f');
 return cv_}
// aparatos fijos: [pieza, x, y]
const CHFIX=[['sunlamp',1,4],['tank',3,4],['seeds',7,4],['console',15,4],['thermo',18,4],['sunlamp',22,4]];
function buildCh(d){d=d||{};const n=CW*CHH,w={b:0,ch:1,cx:12,cy:9,cam:d.cam||[CW*16,0],MW:CW,MH:CHH,NC:n,SHIPC:{x:11,y:4,w:2,h:1},BIO:new Uint8Array(n),WAT:new Uint8Array(n),OB:new Array(n).fill(null),FL:new Array(n).fill(null),groundCv:null,OBJS:[],VS:[],CUST:[],FLB:[],CAPC:100,DECO:0,farmN:0,buildN:0,ck:0};
 withW(w,()=>{for(let y=0;y<CHH;y++)for(let x=0;x<CW;x++)if(y<4||y===CHH-1||x===0||x===CW-1)WAT[ci(x,y)]=2;
  setBase();for(const [t,x,y] of CHFIX){const o={t,x,y,bp:0,fix:1};OBJS.push(o);setOb(o,o)}
  if(d.objs)unpackObjs(d.objs);for(const [t,i,bp,dm] of d.fls||[])if(PIECES[t])FL[i]={t,x:i%MW,y:(i/MW)|0,bp,demo:dm};
  if(d.vs)VS=unpackVs(d.vs);groundCv=chGround(w);calcDeco()});return w}
function packCh(){withW(CH,()=>{const f=[];for(let i=0;i<NC;i++)if(FL[i])f.push([FL[i].t,i,FL[i].bp?1:0,FL[i].demo?1:0]);G.cha={objs:packObjs(),fls:f,vs:packVs()}});G.cha.cam=camOf(CH)}
const chOpen=()=>G.quest>=6||!!G.pro;
// ¿hace falta alguien adentro para ese oficio? como máximo tres personas a la vez
const chRoom=k=>CH&&!W.b&&!W.ch&&(k==='farm'?CH.farmN:CH.buildN)>0&&vsOf(CH).length+VS.filter(v=>v.goCh).length<Math.min(3,1+(CH.farmN+CH.buildN)/10|0||1);
function* tDoor(v){v.st='haul';v.goCh=W.ch?0:1;try{if(yield* walk(v,OBJS[0]))v.go=1}finally{v.goCh=0}}
function enterCh(v){const b=v.bed;initV(v);v.bed=b;v.zz=0;v.inT=0;v.x=(11+Math.random()*2)*TS;v.y=5*TS+22;(W===CH?VS:CH.VS).push(v)}
// saca a alguien de la cámara y lo deja junto a la nave
function leaveCh(v){if(!v)return;const l=vsOf(CH),i=l.indexOf(v);if(i<0)return;withW(CH,()=>freeV(v));l.splice(i,1);v.x=(HOME.SHIPC?HOME.SHIPC.x:57)*TS+80;v.y=((HOME.SHIPC?HOME.SHIPC.y:41)+3)*TS+22;vsOf(HOME).push(v)}
// trabajo dentro de la cámara: cultivar y construir; cuando no queda nada, sale
function decideCh(v){const F=freeF(v);
 for(const pr of [2,1])for(const j of ['farm','build']){if(v.pr[j]!==pr)continue;let o;
  if(j==='farm'){const c=OBJS.filter(c=>needFarm(c)&&!c._by),ripe=c.filter(c=>c.g>=1);o=near(F,ripe.length?ripe:c,1);if(o){v.inT=0;return tFarm(v,o)}}
  else{o=near(F,[...OBJS.filter(b=>b.bp&&!b._by&&canPay(PIECES[b.t].cost)),...FLB.filter(b=>!b._by&&canPay(PIECES[b.t].cost))]);if(o){v.inT=0;return tBuild(v,o,F)}
   o=near(F,[...OBJS,...FL.filter(Boolean)].filter(b=>b.demo&&!b._by));if(o)return tDemo(v,o)}}
 return (v.inT=(v.inT||0)+1)>2?tDoor(v):tIdle(v)}
function stepCh(dt){const rain=raining();CAPC=HOME.CAPC;
 for(const o of OBJS){if(o.shake>0)o.shake-=dt;if(o.g===undefined||o.bp||!PIECES[o.t].crop)continue;if(rain)o.wet=Math.max(o.wet,20);
  // el tiempo corre más rápido adentro; la afinidad con el clima decide cuánto
  if(o.g<1){const p=PIECES[o.t],gr=p.ck==='m'?MALT[p.crop].grow:HOP[p.crop].grow;const ft=fitOf(p.crop),g0=o.g;if(o.fs===undefined)o.fs=g0*ft;o.g=Math.min(1,o.g+dt/(gr*1.35)*(.12+.88*ft)*(o.wet>0?1:.35));o.fs+=(o.g-g0)*ft}if(o.wet>0)o.wet-=dt}
 FLB=FL.filter(f=>f&&f.bp);
 for(let i=VS.length-1;i>=0;i--){const v=VS[i];v.hun=Math.max(0,v.hun-dt*(v.tr==='glut'?.3:.2));if(v.fun>0)v.fun-=dt;if(v.emo>0)v.emo-=dt;v.anim+=dt*(v.mv?9:2.5);if(v.go){v.go=0;leaveCh(v);continue}runV(v,dt,decide)}
 W.ck-=dt;if(W.ck<=0){W.ck=.5;if(W.kind!==climKind())groundCv=chGround(W);W.farmN=OBJS.reduce((a,c)=>a+(needFarm(c)&&!c._by?1:0),0);W.buildN=[...OBJS,...FLB].reduce((a,b)=>a+((b.bp&&canPay(PIECES[b.t].cost))||b.demo?1:0),0)}}
// clima visible sobre el campo: lluvia, nieve o motas de sol
function drawClimate(c,t){const k=climKind(),w=CW*TS,h=CHH*TS;
 if(k===2)for(let i=0;i<90;i++){const a=(t*1.5+i*.137)%1,x=(i*97)%w-a*40,y=8+((i*53)%h+a*260)%(h-24);pr(c,x,y,1,5,'#d3ecfa');pr(c,x-1,y+5,1,3,'#9cc6e0')}
 else if(k===3)for(let i=0;i<80;i++){const x=((i*89)%w+Math.sin(t+i)*9+t*6)%w,y=8+((i*61)%h+t*(18+i%9))%(h-24);pr(c,x,y,2,2,'#fff')}
 else if(k===1)for(let i=0;i<26;i++){const x=((i*131)%w+Math.sin(t*.5+i)*14),y=170+((i*47)%(h-200)+Math.cos(t*.6+i)*9);if(Math.sin(t*1.4+i*2)>0)pr(c,x,y,2,2,'#fff3b8')}
 const dk=clamp((13-G.clim.l)/14,0,.45);if(dk>.02){c.fillStyle=`rgba(46,32,92,${dk})`;c.fillRect(0,0,w,h)}}
// ── ventanas: nave, clima y zonas ──
function openShip(){const ok=chOpen();openModal(`<h2>${u('ship')}</h2><div class="story"><div class="pic" style="width:210px"><img src="${AT('ship').toDataURL()}" alt="" style="height:auto;width:200px"></div><div style="flex:1"><p>${u('shipT')}</p>${ok?'':`<p class="mut">${u('camLock')}</p>`}</div></div><div class="row" style="justify-content:flex-end;margin-top:12px"><button data-a="tr">${u('travel')}</button><button class="gold" data-a="in" ${ok?'':'disabled'}>${u('enterCam')}</button></div>`,{in:()=>{closeModal();goCh()},tr:()=>{closeModal();openTravel()}})}
function goCh(){if(!chOpen()){sfx('err');toast(u('camLock'));return}if(VIEW===CH)return;sfx('door');cat='huerta';switchView(CH)}
const fitTag=id=>{const f=Math.round(fitOf(id)*100);return `<b style="color:var(--${f>=75?'ok':f>=45?'oro':'bad'})">${u('match')} ${f}%</b>`};
const idealT=id=>`${IDEAL[id][0]} °C · ${IDEAL[id][1]}% · ${IDEAL[id][2]} h`;
function openClimate(){const c=G.clim,cnt={};withW(CH,()=>{for(const o of OBJS){const p=PIECES[o.t];if(p?.crop)cnt[o.t]=(cnt[o.t]||0)+1}});
 const pl=()=>Object.keys(cnt).length?`<div class="grid">${Object.keys(cnt).map(k=>`<div class="it"><img src="${pieceIcon(k)}" alt=""><span class="t">${esc(tr(PIECES[k].name))} ×${cnt[k]}</span><span>${fitTag(PIECES[k].crop)}</span><span class="mut">${u('ideal')}: ${idealT(PIECES[k].crop)}</span></div>`).join('')}</div>`:`<p class="mut">${u('noPlants')}</p>`;
 const sl=(k,a,b,n,un)=>`<label class="rng">${n}: <b id="cv_${k}">${c[k]} ${un}</b><input type="range" id="cr_${k}" min="${a}" max="${b}" value="${c[k]}"></label>`;
 const pic=()=>{const cv_=$('#clPic');if(!cv_)return;const x=cv_.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(IMG.climas,0,climKind()*144,768,144,0,0,768,144)};
 openModal(`<h2>${u('climate')}</h2><canvas id="clPic" width="768" height="144" class="banner"></canvas><p class="mut">${u('climT')}</p><div class="chips">${REGIONS.map((r,i)=>`<button class="sm ${r.t===c.t&&r.h===c.h&&r.l===c.l?'gold':''}" data-a="r" data-v="${i}">${esc(tr(r.name))}</button>`).join('')}</div>
 ${sl('t',2,35,u('temp'),'°C')}${sl('h',10,95,u('humid'),'%')}${sl('l',6,18,u('light'),'h')}<p class="mut" id="clRain">${raining()?u('rainOn'):''}</p><h3>${u('planted')}</h3><div id="clPl">${pl()}</div>`,
 {r:i=>{const r=REGIONS[+i],y=$('#mcard').scrollTop;Object.assign(c,{t:r.t,h:r.h,l:r.l});openClimate();$('#mcard').scrollTop=y}},()=>{pic();for(const [k,un] of [['t','°C'],['h','%'],['l','h']])$('#cr_'+k).oninput=e=>{c[k]=+e.target.value;$('#cv_'+k).textContent=c[k]+' '+un;$('#clRain').textContent=raining()?u('rainOn'):'';$('#clPl').innerHTML=pl();pic()}})}
// ── zonas de cultivo ──
const zoneOf=z=>OBJS.filter(o=>o.z===z);
function placeZone(cells){const ok=cells.filter(([x,y])=>!canPlace('zone',x,y));if(!ok.length)return 0;const z=G.zn=(G.zn||0)+1;for(const [x,y] of ok){const q=OB[ci(x,y)];if(q)rmObj(q);const o={t:'zone',x,y,bp:1,z};OBJS.push(o);setOb(o,o)}hudDirty=true;return z}
const cropsHere=()=>Object.keys(PIECES).filter(k=>PIECES[k].crop&&pieceHere(k)&&unlocked(k));
function openZone(z){const l=zoneOf(z);if(!l.length)return;const cur=l[0].t,xs=l.map(o=>o.x),ys=l.map(o=>o.y),n=l.length,gr=l.filter(o=>!o.bp&&o.g!==undefined),av=gr.length?gr.reduce((a,o)=>a+o.g,0)/gr.length:0;
 openModal(`<h2>${u('zone')} · ${Math.max(...xs)-Math.min(...xs)+1} × ${Math.max(...ys)-Math.min(...ys)+1}</h2><p class="mut">${u('zoneT')}</p>${PIECES[cur].crop?bar100(av*100,u('growing'),'#7fc95a'):''}
 <div class="grid">${cropsHere().map(k=>{const p=PIECES[k],m=(p.money||0)*l.filter(o=>o.t!==k).length;return `<button class="it ${k===cur?'sel':''}" data-a="c" data-v="${k}" ${k===cur||G.money>=m?'':'disabled'}><img src="${pieceIcon(k)}" alt=""><span class="t">${esc(tr(p.name))}</span>${p.ck==='f'?'':`<span>${fitTag(p.crop)}</span><span class="mut">${idealT(p.crop)}</span>`}<span class="price">${k===cur?u('inUse'):m?`${u('seedCost')} ✦ ${m}`:'✦ 0'}</span></button>`}).join('')}</div>
 <div class="row" style="justify-content:space-between;margin-top:14px"><button class="danger" data-a="rm">${u('rmZone')}</button>${W.ch?`<button data-a="cl">${u('climate')}</button>`:''}<button class="gold" data-a="_x">${u('done')}</button></div>`,
 {c:k=>{if(k===cur)return;const p=PIECES[k],m=(p.money||0)*l.filter(o=>o.t!==k).length;if(G.money<m)return;G.money-=m;for(const o of l){o.t=k;if(!o.bp){o.g=0;o.wet=o.wet||0}}sfx('plant');hudDirty=true;closeModal();checkQuest()},
  cl:openClimate,rm:()=>{for(const o of l){if(o.bp)rmObj(o);else o.demo=1}closeModal()}})}
// ───────────────────────── mercado alienígena: plaza flotante en el espacio ─────────────────────────
// Cuarto mundo: MK (W.mk). Se entra por el portal de Orión. Aquí se vende la cerveza y se compran mejoras.
const MKT={es:{
 name:'Mercado alienígena',short:'Mercado',beer:'Cerveza',tools:'Utensilios',cloth:'Ropa',pack:'Mochilas',gate:'Volver al pueblo',close:'Seguir paseando',
 toolsT:'Mejoras para hacer cerveza. Funcionan en todas tus ollas.',clothT:'Lo que compras es tuyo: cámbiate cuando quieras.',packT:'Tu personaje carga más en cada viaje, y la cápsula también.',
 suits:'Trajes',accs:'Sombreros y accesorios',buy:'Comprar',wear:'Usar',on:'Puesto',maxed:'Al máximo',have:'La tienes',next:'Primero la anterior',lv:'Nivel',level:'Nivel',now:'Ahora',then:'Mejora',none:'sin mejora',poor:'Te faltan créditos. Vende cerveza en el puesto ámbar.',
 bought:'¡Mejora comprada!',newLook:'¡Te queda genial!',carry:'Carga personal:',pod:'Cápsula:',load:'espacios',tipUt:'También ayuda mejorar esto en el mercado',
 hail:['¡Salud, viajero!','¿Trajiste cerveza?','Huele a lúpulo…','¡Qué plaza tan linda!','Vengo de Umbra.','Busco un sombrero.','¡Hasta la próxima luna!','Orión es un sabio.'],
 owl:'Vende cerveza en el puesto ámbar y gasta tus créditos en los demás.',
 news:['El portal ahora lleva a un mercado alienígena: una plaza que flota en el espacio y que recorres con tu personaje. Toca un puesto y camina hasta él.','En el puesto ámbar vendes tu cerveza. En los otros gastas tus créditos: utensilios que suben la nota de la cerveza, ropa y sombreros, y mochilas para cargar más.'],
 ut:{termo:['Termómetro de cobre','Perdona más error en la temperatura',l=>`±${(.25+.5*l).toFixed(2).replace('.',',')} °C`],molino:['Molino de malta','Aprovecha mejor la malta',l=>`+${(.2*l).toFixed(1).replace('.',',')} puntos`],colador:['Colador de lúpulo','Saca más aroma del lúpulo',l=>`+${(.15*l).toFixed(2).replace('.',',')} puntos`],pala:['Pala de maceración','Quien elabora rinde como alguien con más nivel',l=>`+${l} de nivel`],ferm:['Fermentador aislado','La cerveza está lista antes',l=>`−${15*l}% de tiempo`],embo:['Embotelladora','Más botellas en cada lote',l=>`+${l} ${l===1?'botella':'botellas'}`]},
 packs:['Mochila estándar','Mochila de lona','Mochila de exploración','Mochila con farol','Mochila estelar']
},en:{
 name:'Alien market',short:'Market',beer:'Beer',tools:'Brewing tools',cloth:'Clothes',pack:'Backpacks',gate:'Back to the village',close:'Keep strolling',
 toolsT:'Upgrades for brewing. They work with every kettle you own.',clothT:'What you buy is yours: change whenever you like.',packT:'Your character carries more on every trip, and so does the pod.',
 suits:'Suits',accs:'Hats and accessories',buy:'Buy',wear:'Wear',on:'Wearing',maxed:'Maxed out',have:'Owned',next:'Get the previous one first',lv:'Level',level:'Level',now:'Now',then:'Upgrade',none:'no upgrade',poor:'Not enough credits. Sell beer at the amber stall.',
 bought:'Upgrade bought!',newLook:'Looking great!',carry:'Personal load:',pod:'Pod:',load:'slots',tipUt:'Upgrading this at the market helps too',
 hail:['Cheers, traveller!','Did you bring beer?','I smell hops…','What a lovely plaza!','I come from Umbra.','Looking for a hat.','Until the next moon!','Orion is so wise.'],
 owl:'Sell beer at the amber stall and spend your credits at the others.',
 news:['The portal now leads to an alien market: a plaza floating in space that you walk around with your character. Tap a stall to walk up to it.','You sell your beer at the amber stall. Spend your credits at the others: brewing tools that raise your beer score, clothes and hats, and backpacks to carry more.'],
 ut:{termo:['Copper thermometer','Forgives a bigger temperature error',l=>`±${(.25+.5*l).toFixed(2)} °C`],molino:['Malt mill','Gets more out of the malt',l=>`+${(.2*l).toFixed(1)} points`],colador:['Hop strainer','Draws more aroma from the hops',l=>`+${(.15*l).toFixed(2)} points`],pala:['Mash paddle','The brewer works as if they had more skill',l=>`+${l} skill`],ferm:['Insulated fermenter','Beer is ready sooner',l=>`−${15*l}% time`],embo:['Bottling machine','More bottles per batch',l=>`+${l} ${l===1?'bottle':'bottles'}`]},
 packs:['Standard backpack','Canvas backpack','Explorer backpack','Lantern backpack','Star backpack']
}};
const mt=k=>(MKT[S.lang]||MKT.es)[k];
// ── mejoras ──
const UTP={termo:[150,500,1400],molino:[180,600,1600],colador:[100,350,900],pala:[130,420,1200],ferm:[250,800,2200],embo:[300,1000,2800]};
const ut=k=>G.ut?.[k]||0;
const PACKS=[{cap:8,pod:0,p:0},{cap:12,pod:5,p:120},{cap:18,pod:10,p:450},{cap:26,pod:18,p:1300},{cap:36,pod:30,p:3200}],PCOL=['#b07a48','#6f9a4c','#c2563c','#4f7fc4','#e0b040'];
const packL=()=>PACKS[G?.pack||0];
const eqOf=i=>({batch:VEQ[i].batch+ut('embo'),time:Math.round(VEQ[i].time*(1-.15*ut('ferm')))});
function initMarket(){G.ut={};G.pack=0;G.suit='blanco';G.acc='none';G.own={}}
const suitOf=id=>SUITS.find(s=>s.id===id)||SUITS[0];
const ownIt=x=>!x.price||!!G.own[x.id];
// aspecto de quien lidera el pueblo: traje, accesorio y mochila
const look=()=>({tint:suitOf(G.suit).tint,acc:G.acc||'none',pack:G.pack||0});
const meK=()=>G.gender==='f'?'c3':'c1';
function drawPack(c,p,x,y,d,s){if(!p)return;const a=PCOL[p],k=shade(a,.62),l=shade(a,1.25),o='#4a2836';
 if(d===2){const h=10+p*2,w=12+p*2,X=x-(w>>1),Y=y-13-h;pr(c,X-1,Y-1,w+2,h+2,o);pr(c,X,Y,w,h,a);pr(c,X,Y,w,2,l);pr(c,X,Y+5,w,1,k);pr(c,X+3,Y+h-5,w-6,4,k);pr(c,x-1,Y+5,2,2,'#f6dc9a');
  if(p>1){pr(c,X-2,Y-5,w+4,5,o);pr(c,X-1,Y-4,w+2,3,p===4?'#fff0b0':'#e8d2a0')}if(p===3){pr(c,X+w,Y+4,5,7,o);pr(c,X+w+1,Y+5,3,5,'#ffe27a')}if(p===4)spark(c,x,Y+h-3,'#fff',true)}
 else if(d===3){const h=11+p*2,w=5+p,X=s>0?x-8-w:x+8,Y=y-13-h;pr(c,X-1,Y-1,w+2,h+2,o);pr(c,X,Y,w,h,a);pr(c,X,Y,w,2,l);pr(c,X,Y+5,w,1,k);if(p>1){pr(c,X-1,Y-5,w+1,5,o);pr(c,X,Y-4,w-1,3,p===4?'#fff0b0':'#e8d2a0')}if(p===3){pr(c,X+1,Y+h,4,5,o);pr(c,X+2,Y+h+1,2,3,'#ffe27a')}}
 else{const h=10+p*2,Y=y-13-h;for(const X of [x-13-(p>>1),x+10]){pr(c,X-1,Y+3,5+(p>>1),h-3,o);pr(c,X,Y+4,3+(p>>1),h-5,a)}}}
// sombreros y accesorios sobre los personajes actuales (la cabeza va de y-52 a y-28); d: 0 frente, 2 espalda, 3 lado
function drawAcc(c,acc,x,y,d,s){if(!acc||acc==='none')return;x=R0(x);y=R0(y);s=s||1;const t=y-51,o='#4a2836',q=(a,b,w,h,k)=>pr(c,s>0?x+a:x-a-w,t+b,w,h,k);
 if(acc==='bufanda'){pr(c,x-8,y-28,16,5,o);pr(c,x-7,y-27,14,3,'#e8b84a');pr(c,x-7,y-25,14,1,'#b98228');const X=d===2?x-2:x+2*s-1;pr(c,X-1,y-24,5,8,o);pr(c,X,y-24,3,7,'#e8b84a');pr(c,X,y-19,3,1,'#b98228')}
 else if(acc==='antena'){for(const k of [-1,1]){for(let i=0;i<8;i++)pr(c,x+k*(5+(i>>1))-1,t-i,2,1,'#2f7a44');pr(c,x+k*9-3,t-13,6,6,o);pr(c,x+k*9-2,t-12,4,4,'#8df0a0');pr(c,x+k*9-1,t-12,1,1,'#fff')}}
 else if(acc==='anillo'){for(let a=0;a<56;a++){const g=a/56*6.283;pr(c,R0(x+Math.cos(g)*15),R0(t-5+Math.sin(g)*4),2,2,Math.sin(g)>0?'#f4cf6a':'#b98f3a')}pr(c,x+12,t-10,5,5,o);pr(c,x+13,t-9,3,3,'#b58ae8')}
 else if(acc==='corona'){pr(c,x-9,t-2,18,7,o);pr(c,x-8,t-1,16,5,'#f4c84a');pr(c,x-8,t+2,16,1,'#c08a24');for(const a of [-8,-2,4]){pr(c,x+a-1,t-6,6,5,o);pr(c,x+a,t-5,4,5,'#f4c84a');pr(c,x+a+1,t-4,2,2,'#fff6c8')}for(const a of [-5,0,5])pr(c,x+a-1,t+1,2,2,['#e85a7a','#6fe0e0','#e85a7a'][(a+5)/5])}
 else if(acc==='paja'){pr(c,x-19,t+3,38,5,o);pr(c,x-18,t+4,36,3,'#eccb7c');pr(c,x-18,t+6,36,1,'#c79a4c');pr(c,x-10,t-6,20,10,o);pr(c,x-9,t-5,18,9,'#f3d88e');pr(c,x-9,t+1,18,3,'#c2563c');for(let i=0;i<4;i++)pr(c,x-7+i*5,t-4,2,1,'#d9b264')}
 else if(acc==='gorra'){pr(c,x-13,t-4,26,11,o);pr(c,x-12,t-3,24,9,'#3f8f5a');pr(c,x-12,t-3,24,2,'#63b87c');if(d!==2){q(d===3?6:-12,5,d===3?14:24,4,o);q(d===3?6:-11,6,d===3?13:22,2,'#2b6b42');if(d!==3){pr(c,x-3,t-1,6,6,'#ffe08a');pr(c,x-3,t-1,6,2,'#fff')}}}
 else if(acc==='vikingo'){for(const k of [-1,1]){const X=k>0?x+11:x-17;pr(c,X,t-3,6,7,o);pr(c,X+1,t-2,4,5,'#f6ecd2');pr(c,X+(k>0?3:-1),t-10,4,8,o);pr(c,X+(k>0?4:0),t-9,2,7,'#f6ecd2')}pr(c,x-13,t-5,26,12,o);pr(c,x-12,t-4,24,10,'#a9b4c4');pr(c,x-12,t-4,24,2,'#dfe6ee');pr(c,x-12,t+3,24,3,'#c08a3c');pr(c,x-1,t-5,3,11,'#c08a3c')}
 else if(acc==='mago'){pr(c,x-18,t+3,36,5,o);pr(c,x-17,t+4,34,3,'#6a52b8');for(let i=0;i<8;i++){const w=20-i*2.4|0;pr(c,x-(w>>1)-1+(i>4?i-4:0),t-i*3,w+2,4,o);pr(c,x-(w>>1)+(i>4?i-4:0),t-i*3+1,w,3,'#7d64cc')}pr(c,x-10,t+1,20,3,'#f4c84a');spark(c,x-2,t-6,'#ffe88a',true);pr(c,x+3,t-12,2,2,'#ffe88a')}
 else if(acc==='flores'){for(let i=0;i<7;i++){const X=x-13+i*4,Y=t+3-[0,2,4,5,4,2,0][i];pr(c,X-1,Y-1,6,6,o);pr(c,X,Y,4,4,['#ff9ab8','#ffe27a','#fff','#b9a0ff','#fff','#ffe27a','#ff9ab8'][i]);pr(c,X+1,Y+1,2,2,'#f0a030')}}}
function charPreview(k,tint,acc,pack){const m=CHM[k],c=mkCanvas(m.w+16,m.h+30),x=c.getContext('2d'),X=(m.w+16)/2,Y=m.h+28;drawPack(x,pack,X,Y,0,1);drawFrame(x,k,0,0,X,Y,false,tinted(k,tint));drawAcc(x,acc,X,Y,0,1);return c}
function freshMe(){const l=look();charURL.me=charPreview(meK(),l.tint,l.acc,l.pack).toDataURL();renderBar.k=0;hudDirty=true}
// ── íconos de utensilios ──
const UTI={};function utIcon(k){if(UTI[k])return UTI[k];const bk=(f)=>bake(30,32,f,true);let c;
 if(k==='molino')c=bk(c=>{pr(c,8,3,14,3,'#d9a05a');pr(c,9,6,12,4,'#b9773c');pr(c,11,10,8,2,'#8a5428');pr(c,8,12,14,11,'#c98548');pr(c,8,12,14,2,'#e8b070');pr(c,10,16,10,5,'#8a5428');pr(c,12,17,6,3,'#f0d28a');pr(c,22,14,4,2,'#8c94a4');pr(c,25,8,2,7,'#b8c0cc');pr(c,24,5,4,4,'#c2563c');pr(c,6,23,18,3,'#8a5428');pr(c,7,26,3,3,'#8a5428');pr(c,20,26,3,3,'#8a5428');for(const [x,y] of [[11,2],[14,1],[18,2]])pr(c,x,y,2,2,'#f6dc7a')});
 else if(k==='colador')c=bk(c=>{pr(c,3,8,19,3,'#dfe6ee');pr(c,4,11,17,4,'#b4bece');pr(c,6,15,13,4,'#98a4b6');pr(c,9,19,7,2,'#7c889c');for(let y=12;y<19;y+=2)for(let x=6+(y>15?2:0);x<19-(y>15?2:0);x+=3)pr(c,x,y,1,1,'#4a5468');pr(c,22,8,6,3,'#c98548');pr(c,8,4,4,4,'#7cb84a');pr(c,13,3,4,5,'#93cf5c');pr(c,11,23,2,3,'#f0b040');pr(c,14,26,2,3,'#f0b040')});
 else c=AT({termo:'thermo',pala:'i_spo',ferm:'brew1',embo:'i_crate'}[k]);return UTI[k]=c.toDataURL()}
const PKI={};const packIcon=l=>PKI[l]||(PKI[l]=(l?recolIcon('i_bag',(r,g,b)=>r>b+12,hexRGB(PCOL[l])):AT('i_bag')).toDataURL());
// ── el lugar ──
let MK=null;const MW_=32,MH_=24,MKC=[16,12.4]; // centro del mosaico
const STALL={beer:['mk_beer',14,5,'#e8a04a'],tools:['mk_tools',6,6,'#4aa898'],cloth:['mk_cloth',22,6,'#e07a92'],pack:['mk_pack',22,14,'#9a6cc8']};
const MKFIX=[...Object.values(STALL).map(s=>s.slice(0,3)),['mk_fount',14,11],['mk_cart',6,15],['mk_tree',11,6],['mk_tree',20,6],['mk_crates',3,10],['mk_gate',14,17],
 ['p_moon',12,10],['p_moon',19,10],['p_moon',12,17],['p_moon',19,17],['crysflower',5,8],['crysflower',26,8],['orrery',26,11],['telescope',4,13],['mushlamp',10,9],['mushlamp',21,9],['starlamp',13,14],['starlamp',18,14],['obelisk',27,17],['toadstool',11,16],['toadstool',10,18],['crysflower',21,18],['jar',20,15],['jar',11,13]];
const mkIn=(x,y,g)=>{const a=Math.abs(x-16)/(14.2-g),b=Math.abs(y-12)/(9.6-g);return Math.pow(a,4.2)+Math.pow(b,4.2)<1};
function mkGround(){const cv_=mkCanvas(MW_*TS,(MH_+3)*TS),c=cv_.getContext('2d'),P=2,w=cv_.width/P,h=cv_.height/P,U=TS/P;
 // roca de la isla flotante, con vetas de cristal
 for(let x=0;x<w;x++){let y=h;while(--y>0&&!mkIn((x+.5)/U,(y+.5)/U,0));if(y<=0)continue;const ed=1-Math.abs(x/w-.5)*2,dp=6+ed*22+noise(x/13,3)*26|0;for(let i=1;i<=dp;i++){const n=noise(x/8,(y+i)/6),cr=noise(x/6+40,(y+i)/9+9)>.82;c.fillStyle=cr?(n>.5?'#8ff0e4':'#4cc0c4'):i<7?'#5a4478':n>.62?'#6a5490':n<.36?'#3a2a5c':'#4c3a70';c.fillRect(x*P,(y+i)*P,P,P)}}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=(x+.5)/U,Y=(y+.5)/U;if(!mkIn(X,Y,0))continue;const px=x*P,py=y*P;
  if(!mkIn(X,Y,.55)){const lo=!mkIn(X,Y+.2,0),in_=mkIn(X,Y,.42),hi=!mkIn(X,Y-.2,0);c.fillStyle=lo?'#6d5a92':in_?'#7a679e':hi?'#f2e8fa':(x+y)%22<2?'#b3a3d0':'#cdbfe4';c.fillRect(px,py,P,P);continue}
  const tx=Math.floor(X),ty=Math.floor(Y),fx=x%U,fy=y%U,dx=X-MKC[0],dy=(Y-MKC[1])*1.15,r=Math.hypot(dx,dy),v=((tx*7+ty*13)%5+5)%5;let k;
  if(r<4.9){const g=Math.atan2(dy,dx),st=4.3+.0*g;if(r>4.78)k='#6fe6dc';else if(r>4.66)k='#5a4a88';else if(r>4.2){const q=((g/6.2832*28)%1+1)%1;k=Math.abs(q-.5)*1.1+Math.abs(r-4.43)*1.6<.26?'#ffe6a4':'#6a5a9c'}else{const a=((g/6.2832*16)%1+1)%1,s=2.3+1.6*(1-Math.abs(a-.5)*2)*((Math.floor(g/6.2832*16)&1)?.55:1);k=r<s-.09?(a<.5?'#f6e2ae':'#e6c582'):r<s?'#b98f5a':(noise(x/3,y/3)>.5?'#8474b6':'#7a6aac')}}
  else{const lt=(tx+ty)%2;k=fx===0||fy===0?'#c3b5db':lt?['#dcd1ec','#d8cce9','#dfd5ee','#d6cae8','#dacfeb'][v]:['#e8ddea','#e5d9e8','#ebe1ec','#e3d7e7','#e6dbe9'][v];if(fx===U-1||fy===U-1)k=lt?'#cbbfe0':'#d5c8de';else if((fx===1||fy===1)&&!((tx+ty*3)%4===0&&fx+fy>14))k=lt?'#e6ddf3':'#f1e9f2';else if(noise(X*2.3+20,Y*2.3)>.73)k=lt?'#d2c6e6':'#dfd3e4';
   // caminos de cristal desde el mosaico
   if((Math.abs(X-16)<.1||Math.abs(Y-12.4)<.1)&&r>4.9)k='#7eeae0';else if((Math.abs(X-16)<.22||Math.abs(Y-12.4)<.22)&&r>4.9)k='#a99bd0';
   // estrellitas en algunas losas
   if(v===3&&(tx*5+ty*3)%7===0){const a=Math.abs(fx-7.5),b=Math.abs(fy-7.5);if(a*b<3&&a+b<7)k=a+b<3?'#fff0c0':'#eccb84'}}
  c.fillStyle=k;c.fillRect(px,py,P,P)}
 // luces del borde
 for(let a=0;a<44;a++){const g=a/44*6.2832,q=1/Math.pow(Math.pow(Math.abs(Math.cos(g)),4.2)+Math.pow(Math.abs(Math.sin(g)),4.2),1/4.2),X=R0((16+Math.cos(g)*q*13.9)*TS),Y=R0((12+Math.sin(g)*q*9.3)*TS);pr(c,X-3,Y-5,6,8,'#4a3a6a');pr(c,X-2,Y-4,4,6,a%2?'#8ff4e8':'#ffd9f0');pr(c,X-1,Y-4,1,3,'#fff')}
 // tapetes frente a los puestos
 for(const [,x,y,col] of Object.values(STALL)){const X=x*TS-6,Y=y*TS+50,W=TS*4+12;pr(c,X,Y,W,46,shade(col,.55));pr(c,X+2,Y+2,W-4,42,col);pr(c,X+5,Y+5,W-10,36,shade(col,1.22));pr(c,X+8,Y+8,W-16,30,col);for(let i=0;i<W-24;i+=14){pr(c,X+13+i,Y+33,4,4,'#ffe9b0')}for(let i=0;i<W;i+=5){pr(c,X+i,Y+46,3,3,shade(col,.8))}}
 return cv_}
// nebulosa, estrellas, planetas y rocas que pasan detrás de la plaza
let NEB=null;function nebula(){const w=560,h=440,cv_=mkCanvas(w,h),c=cv_.getContext('2d');for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=Math.min(1,Math.min(x,w-x,y,h-y)/60),a=noise(x/72+5,y/50+2)*.65+noise(x/24,y/20+7)*.35,b=noise(x/90+30,y/60+20)*.7+noise(x/30+9,y/22)*.3;
 const q=(v,d)=>{const z=v*e+BAYER[(y&3)*4+(x&3)]*.1-.05;return z>d+.18?2:z>d+.07?1:z>d?0:-1},A=q(a,.5),B=q(b,.52);if(A>=0){c.fillStyle=['#22174a','#2e1d5c','#3f2872'][A];c.fillRect(x,y,1,1)}if(B>=0){c.fillStyle=['#1c234f','#1f3260','#254672'][B];c.fillRect(x,y,1,1)}}return cv_}
function drawSpace(c,ox,oy,W,H,t){c.fillStyle='#1a1238';c.fillRect(0,0,W,H);if(!NEB)NEB=nebula();const k=3,cx=W/2-(ox+W/2-512)*.35,cy=H/2-(oy+H/2-384)*.35;c.drawImage(NEB,R0(cx-NEB.width*k/2),R0(cy-NEB.height*k/2),NEB.width*k,NEB.height*k);
 const s=LS<1?3:1;for(let i=0;i<170;i++){const p=.15+(i%4)*.12,X=(((i*193.7-ox*p)%(W+20))+W+20)%(W+20)-10,Y=(((i*117.3+(i*i)%91-oy*p)%(H+20))+H+20)%(H+20)-10,tw=Math.sin(t*(1+i%3*.6)+i*1.7);if(i%23===0)spark(c,R0(X),R0(Y),'#fff3c4',tw>.2);else{const z=i%9===0?2*s:s;pr(c,X,Y,z,z,tw>.55?'#fff':i%5?'#a99bd8':'#8fe6e0')}}
 // planeta con anillo y dos lunas
 const P=(x,y,f)=>[R0(cx+(x-0)-(ox+W/2-512)*(f-.35)),R0(cy+y-(oy+H/2-384)*(f-.35))];
 const pl=(x,y,r,a,b,d)=>{for(let j=-r;j<=r;j+=2){const w=Math.sqrt(r*r-j*j)|0;pr(c,x-w,y+j,w*2,2,a);pr(c,x-w,y+j,w*.7,2,b);pr(c,x+w*.45,y+j,w*.55,2,d)}};
 {const [x,y]=P(-560,-300,.45);for(let a=0;a<120;a++){const g=a/120*6.283;if(Math.sin(g)<0)pr(c,x+Math.cos(g)*104,y+Math.sin(g)*22-Math.cos(g)*18,5,4,'#d9a878')}pl(x,y,60,'#e89a6a','#ffc48a','#b8664e');pr(c,x-54,y-14,96,6,'#ffd9a4');pr(c,x-56,y+10,84,5,'#c87850');for(let a=0;a<120;a++){const g=a/120*6.283;if(Math.sin(g)>=0){pr(c,x+Math.cos(g)*104,y+Math.sin(g)*22-Math.cos(g)*18,5,4,'#ffe0b0');pr(c,x+Math.cos(g)*92,y+Math.sin(g)*18-Math.cos(g)*16,4,3,'#c99a70')}}}
 {const [x,y]=P(590,-250,.5);pl(x,y,34,'#7fd8cc','#b8f4e6','#4aa0a4');pr(c,x-14,y-8,8,6,'#4aa0a4');pr(c,x+4,y+10,10,7,'#5ab4b0')}
 {const [x,y]=P(610,330,.55);pl(x,y,22,'#c79ae0','#ead0fa','#8f66b4')}
 for(let i=0;i<7;i++){const [x,y]=P([-600,-540,570,640,-330,300,-610][i],[-40,190,60,170,400,410,330][i]+Math.sin(t*.6+i*1.3)*7,.8),r=[16,10,13,9,14,11,12][i];pl(x,y,r,'#6a5490','#8d76b6','#44326a');if(i%2)pr(c,x-3,y-r-4,5,7,'#7ff0e4');else{pr(c,x-r+4,y-r+1,r*1.3,4,'#7fc26a');pr(c,x-3,y-r-3,3,4,'#ff9ab8')}}
 // una nave pasa de vez en cuando
 const u_=(t%26)/9;if(u_<1){const x=W*(1.15-u_*1.3),y=H*.16+Math.sin(t)*6;for(let i=0;i<5;i++)pr(c,x+16+i*7,y+2,5-i*.7,3,['#fff3c4','#ffcf6a','#ff9a4a','#c0603a','#6a3a5a'][i]);pr(c,x-12,y-3,28,10,'#4a2836');pr(c,x-11,y-2,26,8,'#e8dfd0');pr(c,x-11,y+3,26,3,'#b9a890');pr(c,x-15,y,4,4,'#c2563c');pr(c,x-6,y-7,12,5,'#4a2836');pr(c,x-5,y-6,10,4,'#7fe0e8')}}
function buildMk(){const n=MW_*MH_,w={b:0,mk:1,cx:16,cy:12,cam:[16*TS,16*TS],MW:MW_,MH:MH_,NC:n,SHIPC:{x:-9,y:-9,w:1,h:1},BIO:new Uint8Array(n),WAT:new Uint8Array(n),OB:new Array(n).fill(null),FL:new Array(n).fill(null),groundCv:null,OBJS:[],VS:[],CUST:[],FLB:[],CAPC:100,DECO:0,slot:[],st:0};
 withW(w,()=>{for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(!mkIn(x+.5,y+.5,1))WAT[ci(x,y)]=2;for(const [t,x,y] of MKFIX){const o={t,x,y,bp:0,fix:1};OBJS.push(o);setOb(o,o)}groundCv=mkGround();
  w.me=mkMe();VS.push(w.me);for(let i=0;i<6;i++)CUST.push(mkAlien(ALIENS[(i*5+3)%ALIENS.length],...mkFree()))});return w}
const mkMe=()=>{const v={id:0,me:1,name:G.name,k:meK(),x:16*TS,y:18*TS+24};initV(v);return v};
const mkAlien=(k,x,y)=>{const v={k,x:x*TS+16,y:y*TS+24,n:Math.random()};initV(v);return v};
function mkFree(){for(let i=0;i<60;i++){const x=4+Math.random()*24|0,y=6+Math.random()*13|0;if(passable(x,y)&&!(y<9&&x>11&&x<20)&&!(y<9&&(x<10||x>21))&&!(y>15&&y<18&&x>21))return [x,y]}return [16,16]}
function* tStroll(v){if(Math.random()<.6){v.spd=34+Math.random()*16;yield* walk(v,ci(...mkFree()))}v.mv=false;v.spd=0;let t=1.5+Math.random()*4;const wv=Math.random()<.25;while(t>0){v.wave=wv&&t<1.4?1:0;t-=yield}v.wave=0}
// el camino llega hasta la casilla; lo que sigue (abrir un puesto o salir) corre al terminar el paso
function* tGo(v,i,then){v.spd=135;const ok=yield* walk(v,i);v.mv=false;v.spd=0;if(ok&&then)MK.then=then}
function mkGo(x,y,then){const v=MK.me;if(v.task)v.task.return();v.mv=false;v.spd=0;v.task=tGo(v,ci(x,y),then);v.task.next();FOLLOW=v}
const front=k=>{const [,x,y]=STALL[k];return k==='beer'?[16,7]:[x+(x>16?1:2),y+2]};
function goStall(k){if(W!==MK)return;if(STA)closeStation();mkGo(...front(k),()=>openStall(k))}
function mkTap(w,x,y){for(const c of CUST)if(Math.hypot(c.x-w.x,(c.y-24-w.y)*.8)<22){sfx('click');if(c.q)goStall('beer');else{c.wave=1;float(c.x,c.y-58,pick(mt('hail')),'#fff3c4')}return}
 if(Math.abs(w.x-19*TS)<20&&Math.abs(w.y-(18.7*TS-20))<34){sfx('click');toast(mt('owl'));return}
 for(const k in STALL){const [,a,b]=STALL[k];if(w.x>a*TS-4&&w.x<(a+4)*TS+4&&w.y>(b+2)*TS-128&&w.y<(b+2)*TS+4){sfx('click');goStall(k);return}}
 if(w.x>14*TS&&w.x<18*TS&&w.y>15.2*TS&&w.y<18*TS+4){sfx('click');mkGo(16,18,leaveMk);return}
 let b=null,bd=9;for(let j=y-4;j<=y+4;j++)for(let i=x-4;i<=x+4;i++)if(passable(i,j)){const d=Math.hypot(i-x,j-y);if(d<bd){bd=d;b=[i,j]}}if(b)mkGo(...b)}
// tecla E o espacio: abre el puesto más cercano
function mkUse(){const v=MK.me;let b=null,bd=4*TS;for(const k in STALL){const [x,y]=front(k),d=Math.hypot(v.x-x*TS-16,v.y-y*TS-24);if(d<bd){bd=d;b=k}}if(b)goStall(b);else if(Math.hypot(v.x-16*TS,v.y-18*TS-24)<3*TS)leaveMk()}
function openStation(){if(!G.portal){sfx('err');toast(u('baseLock'));return}if(TRV||VIEW===MK&&MK)return;if(!G.orders)G.orders=[];if(!MK)MK=buildMk();sfx('door');MK.cam=[16*TS,15*TS];
 withW(MK,()=>{const v=MK.me;if(v.task)v.task.return();initV(v);Object.assign(v,{x:16*TS,y:18*TS+24,name:G.name,k:meK()});CUST=CUST.filter(c=>!c.q&&!c.bye);MK.slot=[];MK.then=null;for(let i=0;i<4;i++)seatQ(i,1)});switchView(MK);FOLLOW=MK.me;SELV=SELO=null;setBar(false)}
function leaveMk(){if(!MK||VIEW!==MK)return;closeStation();sfx('door');switchView(HOME);if(G.portal){CAM.x=G.portal[0]*TS+48;CAM.y=G.portal[1]*TS+20}}
// quienes hacen pedidos se forman frente al puesto de cerveza
const QX=[13,15,17,19];
function* tQueue(c,i){c.spd=70;yield* walk(c,ci(QX[i],8));c.mv=false;c.spd=0;c.dir=0;c.flip=QX[i]>16;c.state='wait';while(true)yield}
function* tLeave(c){c.state='bye';c.wave=1;c.emo=1.5;let t=1.3;while(t>0)t-=yield;c.wave=0;c.spd=80;yield* walk(c,ci(16,18));c.gone=1}
function seatQ(i,now){const q=G.orders[i],ok=q&&q.wait===undefined,s=MK.slot[i];if(s&&ok&&s.q===q)return;if(s){if(s.c.task)s.c.task.return();s.c.q=null;s.c.bye=1;s.c.task=tLeave(s.c);s.c.task.next();MK.slot[i]=null}
 if(ok){const c=mkAlien(q.a,now?QX[i]:16,now?8:18);Object.assign(c,{q,t:q.t,id:q.id,g:q.g});c.task=tQueue(c,i);c.task.next();CUST.push(c);MK.slot[i]={q,c}}}
function stepMk(dt){const v=MK.me;MK.st+=dt;for(let i=0;i<4;i++)seatQ(i);
 for(let i=CUST.length-1;i>=0;i--){const c=CUST[i];c.anim+=dt*(c.mv?9:2.5);if(c.emo>0)c.emo-=dt;if(c.gone){CUST.splice(i,1);continue}if(c.wave&&!c.task)c.wave=0;runV(c,dt,tStroll)}
 v.anim+=dt*(v.mv?9:2.5);const dx=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),dy=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);
 if((dx||dy)&&!STA&&!modalOpen){if(v.task){v.task.return();v.task=null}const s=135*dt/(dx&&dy?1.41:1);v.mv=true;v.key=1;FOLLOW=v;if(dx)v.flip=dx<0;v.dir=dx?3:dy<0?2:1;const ok=(x,y)=>passable(Math.floor(x/TS),Math.floor((y-4)/TS));if(ok(v.x+dx*(s+7),v.y))v.x+=dx*s;if(ok(v.x,v.y+dy*(s+3)))v.y+=dy*s}
 else{if(v.key){v.key=0;v.mv=false}if(v.task){let r;try{r=v.task.next(dt)}catch(e){console.error(e);r={done:1}}if(r.done){v.task=null;v.mv=false;v.spd=0}}else v.wave=STA?.hi>0?1:0}
 if(STA?.hi>0)STA.hi-=dt}
// centro de la vista: el personaje o, con un puesto abierto, el puesto por encima del panel
function mkCam(){const v=MK.me;if(!STA)return [v.x,v.y-24];const [,x,y]=STALL[STA.k],h=$('#sta').offsetHeight*DPR/PXS;const ft=STA.k==='beer'?8.9*TS:v.y+18;return [x*TS+64,Math.max((y+2)*TS-(STA.k==='beer'?22:34)+h/2,ft-LH/2+h)]}
function mkFrame(dt){withW(MK,()=>stepMk(dt));const f=MK.then;MK.then=null;if(f)f()}
function mkLabels(txt,ox,oy,z){for(const k in STALL){const [,x,y]=STALL[k];txt(mt(k),(x*TS+64-ox)*z,((y+2)*TS-(k==='cloth'?142:134)-oy)*z,'#ffe9b0',20)}txt(mt('gate'),(16*TS-ox)*z,(18*TS-94-oy)*z,'#d9f6ff',18)}
// ── puestos ──
function openStall(k){if(W!==MK||modalOpen)return;setBar(false);setChat(false);DRAG=null;STA={k,tab:k==='cloth'?'s':'o',hi:0};FOLLOW=MK.me;MK.me.dir=0;MK.me.mv=false;document.body.classList.add('sta');sfx('door');renderStation()}
function closeStation(){if(!STA)return;STA=null;document.body.classList.remove('sta');if(G)hud()}
const pips=(n,m)=>`<span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
const priceB=(p,s,v)=>`<button class="gold sm ${G.money>=p?'':'poor'}" data-s="${s}" data-v="${v}">${mt('buy')} ✦ ${fmt(p)}</button>`;
function stallHTML(){const k=STA.k;
 if(k==='tools')return Object.keys(UTP).map(id=>{const [n,d,f]=mt('ut')[id],l=ut(id),mx=l>=3;return `<div class="it ord"><div class="row top"><img src="${utIcon(id)}" alt="" class="pt"><div><b>${n}</b> ${pips(l,3)}<div class="mut">${d}</div><div class="t">${l?f(l):mt('none')}${mx?'':` <span class="up">${f(l+1)}</span>`}</div></div></div>${mx?`<button class="sm" disabled>${mt('maxed')}</button>`:priceB(UTP[id][l],'ut',id)}</div>`}).join('');
 if(k==='pack')return PACKS.map((p,i)=>{if(!i&&G.pack)return '';const c=G.pack===i,h=i<=G.pack;if(h&&!c)return '';return `<div class="it ord ${c?'sel':''}"><div class="row top"><img src="${packIcon(i)}" alt="" class="pt"><div><b>${mt('packs')[i]}</b><div class="t">${mt('carry')} ${p.cap}</div><div class="mut">${mt('pod')} +${p.pod} ${mt('load')}</div></div></div>${c?`<button class="sm" disabled>${mt('on')}</button>`:i===G.pack+1?priceB(p.p,'pk',i):`<button class="sm" disabled>${mt('next')}</button>`}</div>`}).join('');
 const st=STA.tab==='s',l=look();return (st?SUITS:[...ACCS].sort((a,b)=>a.lv-b.lv)).map(x=>{const on=(st?G.suit:G.acc)===x.id,im=charPreview(meK(),st?x.tint:l.tint,st?l.acc:x.id,l.pack).toDataURL();return `<div class="it ord cl ${on?'sel':''}"><div class="row top"><img src="${im}" alt="" class="pt big"><div><b>${esc(tr(x.name))}</b>${ownIt(x)?'':`<div class="mut">✦ ${fmt(x.price)}</div>`}</div></div>${on?`<button class="sm" disabled>${mt('on')}</button>`:ownIt(x)?`<button class="sm" data-s="we" data-v="${x.id}">${mt('wear')}</button>`:x.lv>G.lvl?`<button class="sm" disabled>🔒 ${mt('lv')} ${x.lv}</button>`:priceB(x.price,'cl',x.id)}</div>`}).join('')}
function renderStation(){if(!STA)return;if(STA.k==='beer'){renderBeer();return}const k=STA.k,sc=$('#staL')&&STA.r===k+STA.tab?$('#staL').scrollLeft:0;STA.r=k+STA.tab;
 $('#sta').innerHTML=`<div class="tabs">${k==='cloth'?`<button class="${STA.tab==='s'?'on':''}" data-s="t" data-v="s">${mt('suits')}</button><button class="${STA.tab==='a'?'on':''}" data-s="t" data-v="a">${mt('accs')}</button>`:`<b>${mt(k)}</b>`}<span class="sp mut">${mt(k+'T')}</span><span class="price">✦ ${fmt(G.money)}</span><button class="gold" data-s="x">${mt('close')}</button></div><div id="staL">${stallHTML()}</div>`;$('#staL').scrollLeft=sc}
function pay(p){if(G.money<p){sfx('err');toast(mt('poor'));return false}G.money-=p;sfx('coin');STA.hi=1.6;hudDirty=true;return true}
function buyStall(s,v){const me=MK.me;
 if(s==='ut'){const l=ut(v);if(l>=3||!pay(UTP[v][l]))return;G.ut[v]=l+1;float(me.x,me.y-62,mt('ut')[v][0]+' ↑','#7fe08f')}
 else if(s==='pk'){const i=+v;if(i!==G.pack+1||!pay(PACKS[i].p))return;G.pack=i;if(EXP)withW(EXP,calcCap);float(me.x,me.y-62,mt('packs')[i],'#7fe08f')}
 else{const st=SUITS.some(x=>x.id===v),x=(st?SUITS:ACCS).find(x=>x.id===v);if(!x)return;if(s==='cl'){if(ownIt(x)||x.lv>G.lvl||!pay(x.price))return;G.own[v]=1;toast(mt('newLook'))}else if(!ownIt(x))return;G[st?'suit':'acc']=v;STA.hi=1.6}
 freshMe();renderStation();doSave(false)}
// ───────────────────────── portal de Orión y base espacial ─────────────────────────
let STA=null; // puesto abierto del mercado: {k, tab} (ver mercado.js)
// busca un lugar libre de construcciones junto a la nave; quita la naturaleza que estorbe
function makePortal(quiet){if(G.portal)return;withW(HOME,()=>{const S=SHIPC,l=[];for(let y=S.y-6;y<=S.y+9;y++)for(let x=S.x-10;x<=S.x+13;x++)l.push([x,y,Math.abs(x-(S.x+7))+Math.abs(y-(S.y+2))*1.3]);l.sort((a,b)=>a[2]-b[2]);
  const free=(x,y)=>{for(let b=y-1;b<=y+1;b++)for(let a=x;a<x+3;a++){if(!inMap(a,b))return false;const i=ci(a,b),o=OB[i];if(WAT[i]||FL[i]||(o&&(o.t==='ship'||PIECES[o.t])))return false}return true};
  const p=l.find(q=>free(q[0],q[1]))||l[0];for(let b=p[1]-2;b<=p[1]+1;b++)for(let a=p[0]-1;a<p[0]+4;a++){const o=inMap(a,b)&&OB[ci(a,b)];if(o&&!PIECES[o.t]&&o.t!=='ship')rmObj(o)}
  const o={t:'portal',x:p[0],y:p[1],bp:0};if(!quiet)o.born=T0;OBJS.push(o);setOb(o,o);pushOut(o);G.portal=[p[0],p[1]];
  if(!quiet){if(VIEW===HOME){FOLLOW=null;CAM.x=p[0]*TS+48;CAM.y=p[1]*TS}sfx('level');toast('✦ '+u('portalMade'))}});renderBar();hudDirty=true;if(!G.orders)G.orders=[];while(G.orders.length<3)G.orders.push(newOrder())}
const portalTalk=()=>owlTalk(u('portalT').map(s=>s.replace('{n}',G.name)),()=>{makePortal();doSave(false)});
// ── pedidos ──
function newOrder(){const c=newCustomer(),mx=2+Math.min(6,G.lvl/2|0),n=1+(Math.random()*mx|0),q={a:c.a,nm:c.nm,t:c.t,id:c.id,g:c.g,n,mult:r2(c.mult*(1.15+Math.random()*.35))};return q}
const orderBeers=q=>Object.keys(G.res).filter(k=>{if(!k.startsWith('b:'))return false;const [,id]=k.split(':');return q.t==='s'?id===q.id:q.t==='g'?beerGroup(BEER[id])===q.g:true}).sort((a,b)=>sellPrice(b)-sellPrice(a)); // primero la de mejor nota
const orderHave=q=>orderBeers(q).reduce((a,k)=>a+G.res[k],0);
// lo que se pagaría hoy con las cervezas guardadas (o el valor de una normal si aún no hay)
function orderPay(q){let n=q.n,p=0;for(const k of orderBeers(q)){const m=Math.min(n,G.res[k]),[,id,ql]=k.split(':');p+=m*beerPrice(id,+ql,q.mult);n-=m;if(!n)break}if(n){const b=q.t==='s'?q.id:BEERS.find(b=>beerGroup(b)===(q.t==='g'?q.g:0)).id;p+=n*beerPrice(b,6,q.mult)}return Math.round(p)}
// nota de las cervezas que se entregarían
function orderNote(q){let n=q.n,a=0,c=0;for(const k of orderBeers(q)){const m=Math.min(n,G.res[k]);a+=m*k.split(':')[2];c+=m;n-=m;if(!n)break}return c?Math.round(a/c):0}
const orderName=q=>q.t==='s'?tr(BEER[q.id].name):q.t==='g'?u('ofKind')+' '+tr(GROUPS[q.g].name).toLowerCase():u('anyBeer');
const orderIcon=q=>'b:'+(q.t==='s'?q.id:BEERS.find(b=>beerGroup(b)===(q.t==='g'?q.g:0)).id);
function stepOrders(dt){if(!G.portal)return;if(!G.orders)G.orders=[];for(let i=0;i<4;i++){const q=G.orders[i];if(!q){if(i<=G.orders.length)G.orders[i]={wait:4+Math.random()*10}}else if(q.wait!==undefined&&(q.wait-=dt)<=0){G.orders[i]=newOrder();if(STA?.k==='beer')renderStation()}}
 if(G.od!==G.day){G.od=G.day;for(let i=0;i<4;i++)if(G.orders[i]&&G.orders[i].wait===undefined&&!orderHave(G.orders[i])&&!STA)G.orders[i]=newOrder()}}
function deliver(i){const q=G.orders[i];if(!q||q.wait!==undefined||orderHave(q)<q.n)return;const p=orderPay(q);let n=q.n;for(const k of orderBeers(q)){const m=Math.min(n,G.res[k]);addRes(k,-m);n-=m;if(!n)break}
 G.money+=p;count('sold',q.n);addXP(6+3*q.n);sfx('coin');const w=MK&&MK.slot[i];if(w)withW(MK,()=>float(w.c.x,w.c.y-60,'✦ '+fmt(p),'#ffe08a'));G.orders[i]={wait:10+Math.random()*12};renderStation();checkQuest()}
// ── puesto de cerveza ──
function renderBeer(){const o=STA.tab==='o',bs=Object.keys(G.res).filter(k=>k.startsWith('b:')).sort(),sc=$('#staL')?$('#staL').scrollLeft:0;
 $('#sta').innerHTML=`<div class="tabs"><button class="${o?'on':''}" data-s="t" data-v="o">${u('orders')}</button><button class="${o?'':'on'}" data-s="t" data-v="c">${u('counter')} · ${beersIn()}</button><span class="sp mut">${u(o?'orderT':'counterT')}</span><span class="price">✦ ${fmt(G.money)}</span><button class="gold" data-s="x">${mt('close')}</button></div><div id="staL">${
 o?[0,1,2,3].map(i=>{const q=G.orders[i];if(!q||q.wait!==undefined)return `<div class="it ord mut">${u('onWay')}</div>`;const h=Math.min(q.n,orderHave(q));return `<div class="it ord"><div class="row" style="flex-wrap:nowrap;gap:10px"><img src="${ICON.alien[q.a]}" alt="" class="pt"><div><b>${esc(q.nm)}</b><div class="t">${q.n} × ${esc(orderName(q))}</div><div class="mut">${h}/${q.n} · <span class="price">✦ ${fmt(orderPay(q))}</span>${h?` · ${u('noteT')} <b style="color:var(--${noteCol(orderNote(q))})">${orderNote(q)}</b>`:''}</div></div></div><button class="gold sm" data-s="d" data-v="${i}" ${h>=q.n?'':'disabled'}>${h>=q.n?u('deliver'):u('missing')+' '+(q.n-h)}</button></div>`}).join('')
 :bs.length?bs.map(k=>`<div class="it ord"><div class="row" style="flex-wrap:nowrap;gap:10px"><img src="${resIcon(k)}" alt="" class="pt"><div><div class="t">${esc(tr(BEER[k.split(':')[1]].name))}</div><div class="mut">${u('noteT')} <b style="color:var(--${noteCol(+k.split(':')[2])})">${k.split(':')[2]}/10</b> · ×${G.res[k]} · <span class="price">✦ ${sellPrice(k)}</span></div></div></div><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="sm" data-s="s" data-v="${k}|1">1</button><button class="sm" data-s="s" data-v="${k}|10">10</button><button class="sm" data-s="s" data-v="${k}|9999">${u('all')}</button></div></div>`).join(''):`<p class="mut">${u('nothing')}</p>`}</div>`;$('#staL').scrollLeft=sc}
$('#sta').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b||!STA)return;const k=b.dataset.s,v=b.dataset.v;sfx('click');if(k==='x')closeStation();else if(['ut','pk','cl','we'].includes(k))buyStall(k,v);else if(k==='t'){STA.tab=v;renderStation()}else if(k==='d')deliver(+v);
 else if(k==='s'){const i=v.lastIndexOf('|'),q=v.slice(0,i),n=Math.min(+v.slice(i+1),G.res[q]||0);if(!n)return;const p=sellPrice(q)*n;addRes(q,-n);G.money+=p;count('sold',n);sfx('coin');toast(`${L().sold}: ${n} ${resName(q)} (+${fmt(p)})`);renderStation();checkQuest()}});
$('#sta').addEventListener('wheel',e=>{const l=$('#staL');if(l)l.scrollLeft+=e.deltaY+e.deltaX},{passive:true});
// ───────────────────────── logros y estatuas de oro ─────────────────────────
// cada logro tiene tres estrellas; la tercera entrega una estatua de oro única que sube el ánimo de todo el pueblo
let GOLDN=0; // estatuas de oro ya construidas
const GOLDM=3,GOLDMAX=24,goldMood=()=>Math.min(GOLDMAX,GOLDN*GOLDM);
const achVal=id=>{const c=G.cnt;switch(id){case 'build':return c.built||0;case 'farm':return c.harv||0;case 'cook':return c.meal||0;case 'brew':return c.brew||0;case 'sell':return c.sold||0;case 'disc':return Object.keys(G.disc).length;case 'trip':return c.trips||0;
 case 'crys':return (c['x:cdor']||0)+(c['x:cfuego']||0)+(c['x:cmor']||0);case 'folk':return settled();case 'mood':return c.moodMax||0;case 'deco':return c.decoMax||0;case 'quest':return Math.min(G.quest,QUESTS.length)}return 0};
const achStars=a=>a.n.filter(n=>achVal(a.id)>=n).length; // estrellas ganadas
const achGot=id=>G.ach[id]||0; // premios ya reclamados
const achReady=()=>ACH.filter(a=>achStars(a)>achGot(a.id)).length;
const goldPlaced=k=>vsOb(HOME).some(o=>o.t===k);
const vsOb=w=>w===W?OBJS:w.OBJS;
function initAch(){G.ach={};G.achS={};if(G.cnt.built===undefined){const all=[...(G.objs||[]),...(G.cha?.objs||[])].filter(a=>PIECES[a[0]]&&!a[3]).length+[...(G.fls||[]),...(G.cha?.fls||[])].filter(a=>!a[2]).length;G.cnt.built=all}
 if(G.cnt.harv===undefined)G.cnt.harv=Object.keys(G.cnt).reduce((a,k)=>a+(k==='food'||/^[mh]:/.test(k)?G.cnt[k]:0),0)}
// revisa cada par de segundos y avisa una sola vez por estrella
let achT=0;function stepAch(dt){if((achT-=dt)>0)return;achT=2;if(settled()>=3)G.cnt.moodMax=Math.max(G.cnt.moodMax||0,Math.round(avgMood()));
 const s=new Set();for(const o of vsOb(HOME))if(!o.bp&&PIECES[o.t]?.deco&&!PIECES[o.t].gold)s.add(o.t);G.cnt.decoMax=Math.max(G.cnt.decoMax||0,s.size);
 const nw=[];for(const a of ACH){const n=achStars(a);if(n>(G.achS[a.id]||0)){G.achS[a.id]=n;nw.push(a)}}
 if(nw.length){hudDirty=true;sfx('level');toast('★ '+(nw.length>1?nw.length+' '+u('ach').toLowerCase():u('achNew')+': '+tr(nw[0].name))+' · '+u('achClaim'))}}
const ACHR=[{wood:15,stone:10},{cteal:8,meal:6}],ACHX=[20,50,120];
function openAch(){$('#toasts').innerHTML='';const nG=ACH.filter(a=>achGot(a.id)>2).length;
 openModal(`<h2>${u('ach')}</h2><p class="mut">${u('achT')}</p><div class="chips"><span class="chip">${u('goldS')}: <b>${nG}/${ACH.length}</b></span><span class="chip">${u('goldM')}: <b style="color:var(--ok)">+${goldMood()}</b></span></div>
 <div class="grid agrid">${[...ACH].sort((a,b)=>(achStars(b)>achGot(b.id))-(achStars(a)>achGot(a.id))).map(a=>{const got=achGot(a.id),st=achStars(a),v=achVal(a.id),i=Math.min(2,got),n=a.n[i],rd=st>got,k='g_'+a.id;
  return `<div class="it ach ${rd?'rdy':''}"><div class="row" style="flex-wrap:nowrap;gap:12px;width:100%"><img class="tr ${got>2?'':'dim'}" src="${pieceIcon(k)}" alt=""><div style="flex:1"><b>${esc(tr(a.name))}</b><div class="stars">${[0,1,2].map(q=>`<i class="${q<got?'on':q<st?'half':''}">★</i>`).join('')}</div><div class="mut">${esc(tr(a.t).replace('{n}',n))}</div></div></div>
  ${got>2?`<div class="mut">${goldPlaced(k)?u('goldIn'):`<button class="sm gold" data-a="pl" data-v="${k}">${u('goldPut')}</button>`}</div>`:`<div class="row" style="width:100%;flex-wrap:nowrap"><span class="pbar"><i style="width:${Math.min(100,v/n*100)}%"></i></span><span class="mut">${Math.min(v,n)}/${n}</span></div><div class="row" style="width:100%;justify-content:space-between;flex-wrap:nowrap"><span class="cst">${i===2?`<b>${u('goldOne')}</b>`:Object.entries(ACHR[i]).map(([r,q])=>`<span><img src="${resIcon(r)}" alt="${esc(resName(r))}">${q}</span>`).join('')}</span>${rd?`<button class="sm gold" data-a="cl" data-v="${a.id}">${u('claim')}</button>`:''}</div>`}</div>`}).join('')}</div>`,
 {cl:id=>{const a=ACH.find(a=>a.id===id),i=achGot(id);if(achStars(a)<=i)return;G.ach[id]=i+1;sfx('coin');if(i<2)for(const k in ACHR[i])withW(HOME,()=>addRes(k,ACHR[i][k]));addXP(ACHX[i]);hudDirty=true;if(i===2)goldModal(a);else{const y=$('#mcard').scrollTop;openAch();$('#mcard').scrollTop=y;toast(u('claimed'))}doSave(false)},pl:putGold})}
function goldModal(a){sfx('level');openModal(`<h2>${u('goldGot')}</h2><div class="story"><div class="pic" style="width:150px;height:170px"><img src="${pieceIcon('g_'+a.id)}" alt="" style="height:150px"></div><div style="flex:1"><h3>${esc(tr(PIECES['g_'+a.id].name))}</h3><p>${u('goldT')}</p></div></div><div class="row" style="justify-content:flex-end;margin-top:12px"><button data-a="_x">${u('later')}</button><button class="gold" data-a="pl" data-v="g_${a.id}">${u('goldPut')}</button></div>`,{pl:putGold})}
// si hay otra ventana en espera (por ejemplo, subir de nivel), la colocación sigue al cerrarla
let PUTG=null;function putGold(k){PUTG=k;closeModal()}
function putNow(){const k=PUTG;PUTG=null;if(!k||STA||TRV)return;if(VIEW!==HOME)switchView(HOME);openDrawer('build');cat='oro';setTool({k:'piece',id:k});toast(u('goldTip'))}
// ───────────────────────── nota de la cerveza, del 1 al 10 ─────────────────────────
// maceración 4 + malta 2 + lúpulo 1 + experiencia 2 + equipo 1 = 10 puntos
const NMAX=[4,2,1,2,1],NSK=8,NEQ=[0,.5,1],IQ0=.6;
// calidad guardada de cada ingrediente (0 a 1): sale del clima con que creció; IQ0 si es comprado o silvestre
const iqOf=k=>G.iq?.[k]??IQ0;
function mixQ(k,n,f){if(!G.iq)G.iq={};const w=G.res[k]||0;G.iq[k]=r2((w*iqOf(k)+n*f)/(w+n))}
function rate(b,temp,eq,sk){const mq=Math.min(1,iqOf('m:'+b.malt)+.1*ut('molino')),hq=Math.min(1,iqOf('h:'+b.hop)+.15*ut('colador')),d=Math.abs(temp-b.mash),
  p=[clamp(1-(d-.25-.5*ut('termo'))/4,0,1),mq,hq,clamp((sk+ut('pala'))/NSK,0,1),NEQ[eq]].map((f,i)=>r2(f*NMAX[i]));
 return {id:b.id,q:clamp(Math.round(p.reduce((a,x)=>a+x,0)),1,10),p,temp,eq,sk}}
const bestBrewer=()=>Math.max(0,...allV().filter(v=>v.pr.brew&&!v.nw).map(v=>v.sk.brew));
const noteCol=q=>q>=8?'ok':q>=5?'oro':'bad';
const noteWord=q=>u('noteW')[q<4?0:q<6?1:q<8?2:q<10?3:4];
// qué falta, de lo que más suma a lo que menos
function noteTips(r){const b=BEER[r.id],d=r2(b.mash-r.temp),l=[],f=(k,o)=>u(k).replace(/\{(\w)\}/g,(_,x)=>o[x]);
 r.p.forEach((x,i)=>{const g=i===4&&r.eq<2?NEQ[r.eq+1]-NEQ[r.eq]:r2(NMAX[i]-x);if(g<.1)return;
  l.push([g,i===0?f(d>0?'tipUp':'tipDn',{n:Math.abs(d),t:b.mash}):i===1?f('tipIng',{a:esc(tr(MALT[b.malt].name)),c:idealT(b.malt)}):i===2?f('tipIng',{a:esc(tr(HOP[b.hop].name)),c:idealT(b.hop)}):i===3?f('tipSk',{n:r.sk,m:NSK}):f('tipEq',{a:esc(tr(PIECES[r.eq?'brew2':'brew1'].name))})])});
 const uk=['termo','molino','colador','pala'];if(G.portal)r.p.forEach((x,i)=>{if(i<4&&NMAX[i]-x>=.1&&ut(uk[i])<3)l.push([Math.min(r2(NMAX[i]-x),[.5,.2,.15,.25][i]),mt('tipUt')+': '+mt('ut')[uk[i]][0].toLowerCase()+'.'])});
 return l.sort((a,b)=>b[0]-a[0])}
const priceLine=(id,q)=>`<div class="mut">${u('sellsFor')} <span class="price">✦ ${beerPrice(id,q,.7)}</span>${q<10?` · ${u('withTen')} <span class="price">✦ ${beerPrice(id,10,.7)}</span>`:''}</div>`;
const noteBig=q=>`<div class="nota ${noteCol(q)}"><b>${q}</b><span>/10</span></div>`;
function noteCard(r){const tp=noteTips(r);return `<div class="ncard"><div class="row" style="flex-wrap:nowrap;gap:14px">${noteBig(r.q)}<div><b>${noteWord(r.q)}</b>${priceLine(r.id,r.q)}<div class="mut">${u('bestN')}: ${G.best[r.id]||r.q}/10</div></div></div>
 <div class="nbars">${r.p.map((x,i)=>`<span>${u('noteP')[i]}</span><span class="pbar"><i style="width:${x/NMAX[i]*100}%"></i></span><span class="mut">${x.toFixed(1)}/${NMAX[i]}</span>`).join('')}</div>
 <b>${u(tp.length?'nextB':'perfect')}</b>${tp.length?`<ul class="ntips">${tp.map(([g,t])=>`<li><b style="color:var(--ok)">+${g.toFixed(1)}</b> ${t}</li>`).join('')}</ul>`:''}</div>`}
function openNote(id){const r=G.last[id];if(!r){if(!nextQ())hud();return}$('#toasts').innerHTML='';openModal(`<h2>${u('noteT')}: ${esc(tr(BEER[id].name))}</h2>${noteCard(r)}<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="gold" data-a="_x">${L().continue}</button></div>`)}
// se llama al recoger un lote terminado
function giveNote(r,s){chatBeer(r);const o=G.last[r.id],bs=G.best[r.id]||0,nm=tr(BEER[r.id].name);if(r.p)G.last[r.id]={id:r.id,q:r.q,p:r.p,temp:r.temp,eq:r.eq,sk:r.sk};
 float(s.x*TS+32,s.y*TS-44,r.q+'/10',r.q>=8?'#a5e88a':r.q>=5?'#ffe08a':'#ffab96');G.best[r.id]=Math.max(bs,r.q);
 if(bs&&r.q>bs){sfx('level');addXP(4*(r.q-bs));toast('★ '+u('newBest')+': '+nm+' '+r.q+'/10')}else if(bs&&(!o||o.q!==r.q))toast(nm+': '+u('noteT').toLowerCase()+' '+r.q+'/10')}
// partidas viejas: 1, 2 y 3 estrellas pasan a 4, 6 y 8
function initNote(){const m=[0,4,6,8],kk=k=>{const a=k.split(':');return a[0]==='b'?a[0]+':'+a[1]+':'+(m[a[2]]||6):k},rs=r=>{const n={};for(const k in r)n[kk(k)]=(n[kk(k)]||0)+r[k];return n};
 G.res=rs(G.res);for(const l of [G.vs,G.cha?.vs,G.exp?.vs])for(const v of l||[])if(v.carry)v.carry=v.carry.map(([k,n])=>[kk(k),n]);
 for(const a of G.objs||[]){const e=a[4];if(e&&typeof e==='object'){if(e.rdy)e.rdy.q=m[e.rdy.q]||6;if(e.fm)e.fm.q=m[e.fm.q]||6}}
 for(const k in G.res)if(k[0]==='b'&&k[1]===':'){const [,id,q]=k.split(':');G.best[id]=Math.max(G.best[id]||0,+q)}}
// ───────────────────────── código secreto: escribir cosmozbeerpro en el chat ─────────────────────────
// sube al máximo nivel, dinero, comida, ingredientes, oficios y descubre todo el libro de cervezas
const PRO='cosmozbeerpro';
function proMax(){if(TALK)talkEnd();if(STA)closeStation();Q.length=0;for(let i=0;modalOpen&&i<9;i++)closeModal();setBar(false);closeDrawer();for(const k in K)K[k]=0;
 G.pro=1;for(const k in UTP)G.ut[k]=3;G.pack=4;for(const x of [...SUITS,...ACCS])G.own[x.id]=1;freshMe();G.lvl=MAX_LEVEL;G.xp=0;G.money=Math.max(G.money,999999);if(!G.iq)G.iq={};
 const mx=(k,n)=>{G.res[k]=Math.max(G.res[k]||0,n)};mx('food',9999);for(const k of ['wood','stone','meal',...CRY])mx(k,999);
 for(const [p,l] of [['m:',MALTS],['h:',HOPS]])for(const x of l){mx(p+x.id,999);G.iq[p+x.id]=1}
 for(const b of BEERS)G.disc[b.id]=1;G.had=Object.keys(PIECES).filter(k=>!PIECES[k].gold);
 for(const v of allV()){for(const s of SK){v.sk[s]=10;v.sx[s]=0}v.hun=100}
 withW(HOME,()=>{calcCap();if(!G.portal)makePortal(true)});if(W!==HOME)calcCap();
 renderBar();hudDirty=true;hud();checkQuest();sfx('level');doSave(false);
 queue({html:`<h2>${u('proT')}</h2>${u('proB').map(p=>`<p>${p}</p>`).join('')}`})}
// ───────────────────────── chat del pueblo: comentarios, peticiones y casilla para escribir ─────────────────────────
// los textos salen de lo que cada habitante vive en ese momento; las respuestas son frases del juego
const CHT={es:{
 chat:'Chat',reqs:'Peticiones',ph:'Escribe a tu pueblo…',send:'Enviar',none:'Nadie tiene peticiones por ahora. Cuando alguien necesite algo, aparecerá aquí.',drop:'Ahora no',rew:'Premio',you:'Tú',newReq:'tiene una petición',
 hello:['¡Hola! Por aquí escribirán los habitantes: comentarios de su día y peticiones. Tú también puedes escribirles.'],alone:['Todavía no hay vecinos por aquí. Con comida y una cama libre en una casa, alguien se animará a llegar.'],
 hungry:['Me suena la barriga… ¿queda algo de comer?','Con hambre no rindo igual. Un guiso me caería de maravilla.'],floor:['Anoche dormí en el suelo. Sueño con una cama bajo techo.','Me duele la espalda. ¿Habrá una cama para mí?'],raw:['La comida cruda llena, pero un guiso caliente es otra cosa.','¿Y si alguien se anima a cocinar? Ya extraño un buen guiso.'],stew:['¡Qué rico estaba ese guiso! Repetiría.','Hoy comí caliente. Así sí da gusto trabajar.'],
 low:['Hoy tengo el ánimo por el suelo…','Extraño un poco mi planeta. Unas flores ayudarían.'],nodeco:['El pueblo se ve algo vacío. ¿Y si ponemos flores o faroles?','Me gustaría tener un rincón bonito para descansar.'],deco:['¡Qué lindo está quedando el pueblo!','Me quedé mirando la decoración un buen rato. Me encanta.'],gold:['Esa estatua de oro brilla más que nuestras tres lunas.','Le pedí un deseo a la estatua de oro. No le digan a nadie.'],
 night:['Las lunas están preciosas esta noche.','Shhh… alguien ya está roncando.'],morning:['¡Buenos días, Zythos!','Qué bien huele la mañana, a pan y a malta.'],beerHi:['¡Un {q} de 10 para la {b}! Brindo por eso.','La {b} quedó de otro mundo. ¡{q} de 10!'],beerLo:['La {b} salió con {q} de 10. En la olla dicen cómo mejorarla.','A esa {b} le falta un poquito. ¡La próxima será mejor!'],full:['La bodega está a reventar. ¿Construimos otra?','Ya no sé dónde guardar las cosas. La bodega está llena.'],lowfood:['Queda poca comida en la bodega. Sembremos más papas.','Ojo con la despensa, que ya se ve el fondo.'],trip:['¿Cómo le irá a la expedición? Espero que traigan cristales.','El pueblo se siente más callado sin quienes viajaron.'],
 build:['Martillo en mano. ¡Esta obra va quedando firme!','Me gusta construir: al final queda algo para todos.'],farm:['Las plantas crecen mejor si les cantas. Es ciencia.','Tengo tierra hasta en las antenas.'],gather:['Encontré una roca con forma de búho.','Traigo los bolsillos llenos de ramas.'],cook:['El secreto del guiso es revolver sin prisa.','Hoy el guiso lleva un ingrediente misterioso.'],brew:['Me encanta el olor de la malta caliente.','La espuma perfecta existe y la voy a encontrar.'],serve:['En la barra se escuchan las mejores historias.','Un cliente me dijo que viene de tres lunas de distancia.'],
 idle:['Hoy vi una nube con forma de jarra.','¿Alguien más cree que el portal ronronea?','Me gusta este lugar.','{o} me contó un chiste buenísimo. Ya no me acuerdo cómo era.','Creo que {o} habla con las plantas.','Si el portal lleva al mercado, ¿a dónde lleva el mercado?'],
 r_hi:['¡Hola, {n}!','¡Hey, {n}! Qué gusto leerte.'],r_thx:['¡Con mucho gusto!','Para eso estamos.'],r_ok:['Todo muy bien por aquí. ¡Gracias por preguntar!','¡De maravilla! Hoy fue un buen día.'],r_bad:['He tenido días mejores, la verdad.','Ahí vamos. Con más comida y descanso estaría mejor.'],r_req:['Hay peticiones pendientes en la otra pestaña. ¡Échales un ojo!'],r_noreq:['Por ahora no me falta nada. ¡Gracias!'],r_food:['Tenemos {f} de comida y {g} guisos en la bodega.'],r_beer:['La última fue una {b}, con {q} de 10.'],r_nobeer:['Todavía no hemos hecho cerveza. ¡Qué ganas de probarla!'],r_def:['¡Me gusta la idea!','Lo comento con los demás.','Jajaja, qué cosas dices, {n}.','Tomo nota.'],
 q_piece:['Me encantaría ver esto en el pueblo: {p}.','Tengo un antojo de decoración: {p}. ¿Se podrá?'],q_meal:['¿Juntamos {m} guisos en la bodega? Así nadie pasa hambre.'],q_food:['Guardemos {m} de comida, por si acaso.'],q_note:['Quiero brindar con una cerveza de nota {m} o más. ¿La logramos?'],q_brew:['¿Y si elaboramos {m} lotes de cerveza?'],q_sold:['Vendamos {m} cervezas. ¡Que toda la galaxia nos conozca!'],
 done:['¡Lo lograste! Muchas gracias, {n}.','¡Justo lo que quería! Eres lo máximo, {n}.'],pro:['¡Código aceptado! Todo quedó al máximo.']
},en:{
 chat:'Chat',reqs:'Requests',ph:'Write to your village…',send:'Send',none:'Nobody has a request right now. When someone needs something, it will show up here.',drop:'Not now',rew:'Reward',you:'You',newReq:'has a request',
 hello:['Hello! Villagers will write here: thoughts about their day and requests. You can write to them too.'],alone:['No neighbours yet. With food and a free bed in a house, someone will come.'],
 hungry:['My belly is rumbling… is there anything to eat?','I work better with a full stomach. A stew would be lovely.'],floor:['I slept on the ground last night. I dream of a bed under a roof.','My back hurts. Is there a bed for me?'],raw:['Raw food fills you up, but a hot stew is something else.','Could someone cook? I miss a good stew.'],stew:['That stew was delicious! I would have seconds.','A hot meal today. Now that is how to work.'],
 low:['I feel a bit down today…','I miss my planet a little. Some flowers would help.'],nodeco:['The village looks a bit empty. How about flowers or lamps?','I would love a pretty corner to rest in.'],deco:['The village is looking lovely!','I stared at the decorations for ages. I love them.'],gold:['That gold statue shines brighter than our three moons.','I made a wish at the gold statue. Do not tell anyone.'],
 night:['The moons are beautiful tonight.','Shhh… someone is already snoring.'],morning:['Good morning, Zythos!','The morning smells of bread and malt.'],beerHi:['{q} out of 10 for the {b}! Cheers to that.','The {b} is out of this world. {q} out of 10!'],beerLo:['The {b} got {q} out of 10. The kettle says how to improve it.','That {b} needs a little more. The next one will be better!'],full:['The storage is bursting. Shall we build another?','I do not know where to put things. The storage is full.'],lowfood:['Food is running low. Let us plant more potatoes.','Careful with the pantry, I can see the bottom.'],trip:['I wonder how the expedition is going. I hope they bring crystals.','The village feels quieter without the travellers.'],
 build:['Hammer in hand. This one is coming out sturdy!','I like building: everyone gets to enjoy it.'],farm:['Plants grow better if you sing to them. It is science.','I have soil even on my antennae.'],gather:['I found a rock shaped like an owl.','My pockets are full of twigs.'],cook:['The secret of a stew is to stir slowly.','Today the stew has a mystery ingredient.'],brew:['I love the smell of warm malt.','The perfect foam exists and I will find it.'],serve:['You hear the best stories at the bar.','A customer told me they come from three moons away.'],
 idle:['I saw a cloud shaped like a mug today.','Does anyone else think the portal purrs?','I like this place.','{o} told me a great joke. I already forgot it.','I think {o} talks to plants.','If the portal leads to the market, where does the market lead?'],
 r_hi:['Hello, {n}!','Hey, {n}! Good to hear from you.'],r_thx:['My pleasure!','That is what we are here for.'],r_ok:['All good here. Thanks for asking!','Wonderful! Today was a good day.'],r_bad:['I have had better days, honestly.','Getting by. More food and rest would help.'],r_req:['There are open requests in the other tab. Take a look!'],r_noreq:['I have everything I need for now. Thank you!'],r_food:['We have {f} food and {g} stews in storage.'],r_beer:['The last one was a {b}, {q} out of 10.'],r_nobeer:['We have not brewed any beer yet. I cannot wait to try it!'],r_def:['I like that idea!','I will tell the others.','Haha, you are funny, {n}.','Noted.'],
 q_piece:['I would love to see this in the village: {p}.','I have a decoration craving: {p}. Could we?'],q_meal:['Shall we store {m} stews? Then nobody goes hungry.'],q_food:['Let us store {m} food, just in case.'],q_note:['I want to toast with a beer scored {m} or more. Can we do it?'],q_brew:['How about we brew {m} batches of beer?'],q_sold:['Let us sell {m} beers. The whole galaxy should know us!'],
 done:['You did it! Thank you so much, {n}.','Just what I wanted! You are the best, {n}.'],pro:['Code accepted! Everything is maxed out.']
}};
const ct=k=>(CHT[S.lang]||CHT.es)[k],pick=l=>l[Math.random()*l.length|0];
let chatOn=false,chatTab='c',lastK=[];
const chatVs=()=>allV().filter(v=>!v.me&&!v.nw),pieceN=t=>vsOb(HOME).filter(o=>o.t===t&&!o.bp).length;
function initChat(){G.chat={m:[],r:[],un:0,ct:25,rt:45,id:1};say(null,pick(ct('hello')))}
// v: habitante, 0 = quien juega, null = Orión
function say(v,t,q){const c=G.chat;c.m.push({v:v?v.id:v,n:v?v.name:v===0?G.name:u('library'),k:v?v.k:v===0?(G.gender==='f'?'c3':'c1'):'c9',t,q:q?1:0,d:G.day,h:G.min|0});if(c.m.length>60)c.m.shift();if(v!==0&&!(chatOn&&chatTab==='c'))c.un=Math.min(99,c.un+1);paintChat(true)}
const fillT=(k,o)=>pick(ct(k)).replace(/\{(\w)\}/g,(_,x)=>o[x]??'');
function lineFor(v){const l=[],h=G.min/60,b=G.chat.lb,add=(k,w)=>{if(!lastK.includes(k))for(let i=0;i<w;i++)l.push(k)};
 if(v.hun<38)add('hungry',6);if(v.bedOk<0)add('floor',5);if(v.meal===1)add('raw',2);if(v.meal>=2)add('stew',2);if(v.mood<45)add('low',4);
 withW(HOME,()=>{if(DECO<3)add('nodeco',2);else if(DECO>8)add('deco',3);if(total()>=CAPC)add('full',3)});if(GOLDN)add('gold',2);if((G.res.food||0)<12)add('lowfood',4);if(EXP)add('trip',2);
 if(h>=20||h<5)add('night',3);else if(h>=6&&h<9)add('morning',3);if(b)add(b.q>=7?'beerHi':'beerLo',2);if(CHT.es[v.st]&&v.st!=='idle')add(v.st,4);add('idle',3);
 const k=l.length?pick(l):'idle';lastK.push(k);if(lastK.length>4)lastK.shift();if(b&&/^beer/.test(k))G.chat.lb=null;const ot=allV().filter(x=>x!==v&&!x.nw);
 return fillT(k,{o:ot.length?pick(ot).name:G.name,n:G.name,b:b?tr(BEER[b.id].name):'',q:b?b.q:''})}
// ── peticiones ──
function reqProg(r){const c=G.cnt;switch(r.k){case 'piece':return [Math.max(0,pieceN(r.p)-r.b),1];case 'meal':return [G.res.meal||0,r.n];case 'food':return [G.res.food||0,r.n];case 'note':return [r.ok?1:0,1];case 'brew':return [(c.brew||0)-r.b,r.n];case 'sold':return [(c.sold||0)-r.b,r.n]}return [0,1]}
function newReq(v){const R=G.chat.r,has=k=>R.some(r=>r.k===k),l=[],meal=G.res.meal||0,food=G.res.food||0;
 const ps=Object.keys(PIECES).filter(k=>{const p=PIECES[k];return ['luz','flor','deco'].includes(p.cat)&&!p.fl&&!p.gold&&unlocked(k)&&!R.some(r=>r.p===k)&&(p.money||0)<=Math.max(60,G.money*.5)&&Object.keys(p.cost||{}).every(c=>!CRY.includes(c)||(G.res[c]||0)>=p.cost[c])}).sort((a,b)=>pieceN(a)-pieceN(b)).slice(0,14);
 if(ps.length)l.push('piece','piece','piece');if(!has('meal')&&meal<40&&G.cnt.meal)l.push('meal');if(!has('food')&&food<60)l.push('food');if(G.cnt.brew){if(!has('note'))l.push('note');if(!has('brew'))l.push('brew')}if(G.portal&&!has('sold'))l.push('sold');if(!l.length)return;
 const k=pick(l),r={id:G.chat.id++,v:v.id,vn:v.name,vk:v.k,k,w:pick([{wood:10},{stone:8},{cteal:3},{meal:3}])};
 if(k==='piece'){r.p=pick(ps);r.b=pieceN(r.p)}else if(k==='meal')r.n=meal+6;else if(k==='food')r.n=Math.ceil((food+25)/10)*10;else if(k==='note')r.n=clamp(Math.max(0,...Object.values(G.best||{}))+(Math.random()<.5?1:0),6,10);else if(k==='brew'){r.n=2+(Math.random()*3|0);r.b=G.cnt.brew||0}else{r.n=4+(Math.random()*4|0)+G.lvl;r.b=G.cnt.sold||0}
 r.t=fillT('q_'+k,{p:r.p?tr(PIECES[r.p].name).toLowerCase():'',m:r.n});R.push(r);say(v,r.t,1);toast(v.name+' '+ct('newReq'));sfx('plant')}
const reqXP=()=>12+3*G.lvl;
function endReq(r){const c=G.chat,v=allV().find(v=>v.id===r.v);c.r.splice(c.r.indexOf(r),1);withW(HOME,()=>{for(const k in r.w)addRes(k,r.w[k])});addXP(reqXP());G.cnt.req=(G.cnt.req||0)+1;if(v)v.hap=240;say(v||{id:r.v,name:r.vn,k:r.vk},fillT('done',{n:G.name}));toast('♥ '+r.vn+': '+Object.entries(r.w).map(([k,n])=>'+'+n+' '+resName(k)).join(', '));sfx('level')}
// una cerveza recién terminada cumple peticiones de nota y da de qué hablar
function chatBeer(r){const c=G.chat;if(!c)return;c.lb={id:r.id,q:r.q};for(const q of c.r)if(q.k==='note'&&r.q>=q.n)q.ok=1}
let chkT=0;function stepChat(dt){const c=G.chat;if(!c)return;for(const v of allV())if(v.hap>0)v.hap-=dt;
 if((chkT-=dt)<=0){chkT=1;for(const r of [...c.r]){const [a,n]=reqProg(r);if(a>=n)endReq(r)}if(chatOn&&chatTab==='r')paintChat()}
 const vs=chatVs();if((c.ct-=dt)<=0){c.ct=45+Math.random()*45;if(vs.length)say(...(v=>[v,lineFor(v)])(pick(vs)));else if(!c.al){c.al=1;say(null,pick(ct('alone')))}}
 if((c.rt-=dt)<=0){c.rt=100+Math.random()*80;const f=vs.filter(v=>!c.r.some(r=>r.v===v.id));if(c.r.length<3&&f.length&&G.quest>=3)newReq(pick(f))}}
// ── lo que escribe quien juega ──
function chatSend(t){t=t.trim().slice(0,140);if(!t)return;if(t.toLowerCase().replace(/[^a-z]/g,'')===PRO){proMax();say(null,pick(ct('pro')));return}
 say(0,t);const g=G,s=t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),vs=chatVs();setTimeout(()=>{if(G!==g||!G.chat)return;if(!vs.length){say(null,pick(ct('alone')));return}
  const v=vs.find(v=>s.includes(v.name.toLowerCase()))||pick(vs),b=Object.values(G.last||{}).pop(),lb=G.chat.lb||b,o={n:G.name,f:fmt(G.res.food||0),g:fmt(G.res.meal||0),b:lb?tr(BEER[lb.id].name):'',q:lb?lb.q:''};
  say(v,fillT(/como (est|va|and)|que tal|how are/.test(s)?(v.mood>=55?'r_ok':'r_bad'):/petici|necesit|quier|falta|request|need|want/.test(s)?(G.chat.r.length?'r_req':'r_noreq'):/comida|hambre|guiso|food|hungry|stew/.test(s)?'r_food':/cerveza|birra|beer/.test(s)?(lb?'r_beer':'r_nobeer'):/gracias|thank/.test(s)?'r_thx':/\b(hola|buen[oa]s|hey|hi|hello)\b/.test(s)?'r_hi':'r_def',o))},900+Math.random()*900)}
// ── panel ──
const hhmm=m=>String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function setChat(on){if(chatOn===on)return;chatOn=on;document.body.classList.toggle('chaton',on);$('#chat').classList.toggle('on',on);$('#chatBtn').classList.toggle('on',on);$('#chatBtn').setAttribute('aria-expanded',on);if(on){$('#toasts').innerHTML='';setBar(false);if(drawerOn)closeDrawer();paintChat(true)}else $('#chIn').blur()}
function paintChat(end){const c=G&&G.chat;if(!c)return;$('#chatTx').textContent=ct('chat');if(chatOn&&chatTab==='c')c.un=0;const n=$('#chatN');n.textContent=c.un>9?'9+':c.un;n.style.display=c.un?'block':'none';if(!chatOn)return;
 $('#chIn').placeholder=ct('ph');$('#chGo').textContent=ct('send');$('#chTabs').innerHTML=[['c',ct('chat')],['r',ct('reqs')+(c.r.length?' ('+c.r.length+')':'')]].map(([k,t])=>`<button class="sm ${chatTab===k?'on':''}" data-h="t" data-v="${k}">${t}</button>`).join('')+`<button class="sm x" data-h="x" aria-label="${L().close}">✕</button>`;
 const el=$('#chL'),low=el.scrollHeight-el.scrollTop-el.clientHeight<40;
 const ht=chatTab==='r'?(c.r.length?c.r.map(r=>{const [a,m]=reqProg(r);return `<div class="cm rq"><button class="av" data-h="v" data-v="${r.v}"><img src="${ICON.alien[r.vk]}" alt=""></button><div><b>${esc(r.vn)}</b><p>${esc(r.t)}</p><div class="row pr"><span class="pbar"><i style="width:${clamp(a/m*100,0,100)}%"></i></span><span class="mut">${fmt(Math.min(a,m))}/${fmt(m)}</span></div><div class="row pr"><span class="cst"><span class="mut">${ct('rew')}</span>${Object.entries(r.w).map(([k,n])=>`<span><img src="${resIcon(k)}" alt="${esc(resName(k))}">${n}</span>`).join('')}<span>♥</span></span><button class="sm" data-h="d" data-v="${r.id}">${ct('drop')}</button></div></div></div>`}).join(''):`<p class="mut">${ct('none')}</p>`)
 :c.m.map(m=>`<div class="cm ${m.v===0?'me':''} ${m.q?'rq':''}">${m.v===0?'':`<button class="av" data-h="${m.q?'q':'v'}" data-v="${m.v??''}"><img src="${m.k==='c9'?ICON.alien9:ICON.alien[m.k]||charURL[m.k==='c3'?'f':'m']}" alt=""></button>`}<div><b>${esc(m.v===0?ct('you'):m.n)}</b> <span class="mut">${hhmm(m.h)}</span><p>${esc(m.t)}</p></div></div>`).join('');if(ht!==paintChat.h||!el.firstChild){paintChat.h=ht;el.innerHTML=ht}
 if(chatTab==='c'&&(low||end))el.scrollTop=el.scrollHeight}
$('#chatBtn').addEventListener('click',()=>{sfx('click');setChat(!chatOn)});
$('#chat').addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b)return;sfx('click');const k=b.dataset.h,v=b.dataset.v;if(k==='x')setChat(false);else if(k==='t'||k==='q'){chatTab=k==='q'?'r':v;$('#chL').scrollTop=0;paintChat(true)}else if(k==='d'){G.chat.r=G.chat.r.filter(r=>r.id!==+v);paintChat()}
 else if(k==='v'&&v!==''){const w=allV().find(x=>x.id===+v);if(!w)return;if(VS.includes(w)){SELV=w;SELO=null;FOLLOW=w;renderInfo()}else openVillager(w.id)}});
$('#chF').addEventListener('submit',e=>{e.preventDefault();const i=$('#chIn'),t=i.value;i.value='';if(!G||mode!=='world')return;chatTab='c';chatSend(t);paintChat(true)});
$('#chIn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')setChat(false)});$('#chIn').addEventListener('focus',()=>{for(const k in K)K[k]=0});
// ───────────────────────── dibujo ─────────────────────────
let TOOLM=null; // {k:'piece',id} | {k:'gather'} | {k:'demo'}
let HOV=null,DRAG=null,hudDirty=true,SELV=null,SELO=null;
const nightCv=mkCanvas(4,4);const h2=a=>Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');
function drawVillager(c,v,X,Y,t){
 if(v.nw&&!v.zz){const y=Y-66-((t*2)|0)%2*2;pr(c,X-6,y-6,12,15,'#3a2030');pr(c,X-5,y-5,10,13,'#f6dc9a');pr(c,X-1,y-3,2,6,'#3a2030');pr(c,X-1,y+4,2,2,'#3a2030')}
 pell(c,X,Y-1,8,2,'rgba(30,20,50,.35)');
 if(v.zz){const m=CHM[v.k];const im=v.me?tinted(v.k,look().tint):IMG[v.k];
  if(v.bedOk>0){c.drawImage(im,m.w,0,m.w,30,X-(m.w>>1),Y-47,m.w,30);c.drawImage(AT('bed'),0,27,38,8,X-19,Y-23,38,8)}else drawFrame(c,v.k,0,1,X,Y,v.flip);
  const z=(t*.8+v.id*.3)%1;c.globalAlpha=1-z;pr(c,X+10,Y-44-R0(z*12),5,1,'#fff');pr(c,X+13,Y-43-R0(z*12),1,1,'#fff');pr(c,X+11,Y-42-R0(z*12),1,1,'#fff');pr(c,X+10,Y-41-R0(z*12),5,1,'#fff');c.globalAlpha=1;return}
 const lk=v.me?look():null,src=lk?tinted(v.k,lk.tint):null;
 const astro=v.k==='c1'||v.k==='c3';let row=0,col=(v.anim|0)%12,fl=false;
 if(astro){if(v.mv){if(v.dir===3){row=3;fl=v.flip}else row=v.dir===2?2:1}else if(v.wave){row=4;col=(v.anim|0)%4}else if(v.tool&&v.dir===2)row=2}
 else{row=v.mv?1:v.wave?2:0;fl=v.flip}
 if(row===0||(row===2&&astro&&!v.mv))col=row?0:(t*.9+v.id*.37)%3.4<.16?1:0; // parpadeo
 const hop=v.wave&&((t*4)|0)%2?-2:0;const s=v.flip?-1:1,dr=astro&&(row===2||row===3)?row:0;if(lk&&dr!==2)drawPack(c,lk.pack,X,Y+hop,dr,s);drawFrame(c,v.k,row,col,X,Y+hop,fl,src);if(lk){if(dr===2)drawPack(c,lk.pack,X,Y+hop,2,s);drawAcc(c,lk.acc,X,Y+hop,dr,s)}
 if(v.tool){const im=TOOL[v.tool](),a=Math.sin(t*9)*.7+.3;c.save();c.translate(X+s*12,Y-18);c.scale(s,1);c.rotate(a);c.drawImage(im,-8,-14);c.restore()}
 if(v.carry&&v.carry.length){const im=carryImg(v.carry[0][0]);if(im)c.drawImage(im,X-8,Y-62,16,16)}
 if(v.emo>0){const y=Y-58-((t*2)|0)%2;pr(c,X-6,y-8,12,10,'#3a2030');pr(c,X-5,y-7,10,8,'#7fd35a');pr(c,X-3,y-5,2,2,'#3a2030');pr(c,X+1,y-5,2,2,'#3a2030');pr(c,X-3,y-2,6,1,'#3a2030')}
 else if(v.hun!==undefined&&v.hun<18&&((t*1.5)|0)%2)drawEmo(c,X,Y-62,'food')
}
const CIM={};function carryImg(k){if(CIM[k])return CIM[k].complete?CIM[k]:null;const i=new Image();i.src=resIcon(k);CIM[k]=i;return null}
function drawEmo(c,X,Y,k){pr(c,X-10,Y-10,20,19,'#3a2030');pr(c,X-9,Y-9,18,17,'#fbf6ea');pr(c,X-2,Y+9,4,2,'#3a2030');const im=carryImg(k);if(im)c.drawImage(im,X-8,Y-8,16,16)}
function drawWorld(t,shipOff){
 const c=lc,W=LW,H=LH;if(VIEW.mk){CAM.x=clamp(CAM.x,3*TS,29*TS);CAM.y=clamp(CAM.y,2*TS,30*TS)}else{CAM.x=clamp(CAM.x,Math.min(W/2,MW*TS/2),Math.max(MW*TS-W/2,MW*TS/2));CAM.y=clamp(CAM.y,Math.min(H/2,MH*TS/2)-(VIEW.ch?52:0),Math.max(MH*TS-H/2,MH*TS/2))}
 const ox=R0(CAM.x-W/2),oy=R0(CAM.y-H/2);c.fillStyle=VIEW.ch?'#4a2c30':'#2a2036';c.fillRect(0,0,W,H);if(VIEW.mk)drawSpace(c,ox,oy,W,H,t);c.save();c.translate(-ox,-oy);
 const x0=clamp(Math.floor(ox/TS),0,MW-1),x1=clamp(Math.floor((ox+W)/TS),0,MW-1),y0=clamp(Math.floor(oy/TS),0,MH-1),y1=clamp(Math.floor((oy+H)/TS),0,MH-1);
 const wf=((t*2.2)|0)%8,wim=lagoIm(VIEW.b);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(WAT[ci(x,y)]===1){c.drawImage(wim,wf*64+(x&1)*32,(y&1)*32,32,32,x*TS,y*TS,LS<1?34:32,LS<1?34:32);}
 const gx=Math.max(0,ox),gy=Math.max(0,oy),gw=Math.min(W,MW*TS-gx),gh=Math.min(H,groundCv.height-gy);if(gw>0&&gh>0)c.drawImage(groundCv,gx,gy,gw,gh,gx,gy,gw,gh);
 // pisos y cultivos quedan pegados al suelo
 const top=[];const zs=new Set();
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const o=OB[ci(x,y)],p=o&&PIECES[o.t];if(!p||!(p.crop||p.zone))continue;if(o.bp){c.globalAlpha=.5;drawSoil(c,o,x*TS,y*TS);c.globalAlpha=1;frameBox(c,x*TS+1,y*TS+1,TS-2,TS-2,'#bff0ff',1)}else drawSoil(c,o,x*TS,y*TS)}
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const f=FL[ci(x,y)];if(!f)continue;if(f.bp){ghost(c,f,x*TS,y*TS,t)}else{drawPiece(c,f,x*TS,y*TS,t);if(f.demo)top.push(f)}}
 // objetos y habitantes ordenados por profundidad
 const L_=[];const yb=Math.min(MH-1,y1+4),xa=Math.max(0,x0-3),xb=Math.min(MW-1,x1+3);
 for(let y=Math.max(0,y0-3);y<=yb;y++)for(let x=xa;x<=xb;x++){const o=OB[ci(x,y)];if(!o||o.x!==x||o.y!==y)continue;const p=PIECES[o.t];L_.push([p&&(o.t==='bed'||o.t==='stool'||o.t==='log')?y*TS+2:(y+PH(o))*TS-(p?.wall?2:p?.crop?6:4),o,0])}
 for(const v of VS)L_.push([v.y,v,1]);for(const v of CUST)L_.push([v.y,v,1]);
 L_.sort((a,b)=>a[0]-b[0]);
 for(const [,o,k] of L_){if(k){drawVillager(c,o,R0(o.x),R0(o.y),t);continue}const X=o.x*TS,Y=o.y*TS,p=PIECES[o.t];
  if(o.t==='ship'&&VIEW.ch){const im=AT('hatch');c.drawImage(im,X+32-(im.width>>1),Y+30-im.height);continue}
  if(o.t==='ship'&&VIEW.b){pell(c,X+32,Y+58,34,5,'rgba(30,20,50,.3)');drawRocket(c,X+32,Y+30-(shipOff||0),!!shipOff,t);continue}
  if(o.t==='ship'){pell(c,X+80,Y+92,70,7,'rgba(30,20,50,.3)');drawPiece(c,o,X,Y-(shipOff||0),t);if(shipOff){const f=((t*14)|0)%3;for(const a of [38,80,122])pr(c,X+a-4,Y+86-shipOff,8,10+f*5,['#fff3c4','#D7AC53','#ff8a3a'][f])}if(TRV&&TRV.off>=0)drawRocket(c,X+80,Y+44-TRV.off,true,t);continue}
  if(!p){drawNat(c,o,X,Y,t);if(o.mark)top.push(o);continue}
  if(p.crop||p.zone){if(o.bp){if(p.crop){c.globalAlpha=.45;drawPlant(c,{...o,g:.5},X,Y,t);c.globalAlpha=1}}else drawPlant(c,o,X,Y,t);
   // letrero en la esquina de cada zona con lo que tiene sembrado
   if(o.z&&!zs.has(o.z)){zs.add(o.z);const s=AT('sign');c.drawImage(s,X-6,Y+12-s.height);const im=p.crop&&carryImg(p.ck==='f'?'food':p.ck+':'+p.crop);if(im)c.drawImage(im,X-6+(s.width>>1)-7,Y+14-s.height,14,14)}
   if(o.demo)top.push(o);continue}
  if(o.bp){ghost(c,o,X,Y,t);continue}
  drawPiece(c,o,X,Y,t);
  if(o.demo)top.push(o);
  if(o.fm){pr(c,X+6,Y+PH(o)*TS-4,52,5,'#0B0B0F');pr(c,X+7,Y+PH(o)*TS-3,R0(50*o.fm.t/o.fm.dur),3,'#D7AC53')}
  if(o.rdy&&((t*2)|0)%3)drawEmo(c,X+PW(o)*16,Y-34,'b:'+o.rdy.id)}
 for(const o of top){const X=o.x*TS+(PW(o)-1)*16,Y=o.y*TS+(PH(o)-1)*16,b=((t*2)|0)%2;if(o.demo){for(let i=0;i<10;i++){pr(c,X+10+i,Y+10+i,3,3,'#ff6a55');pr(c,X+20-i,Y+10+i,3,3,'#ff6a55')}}else{pr(c,X+8,Y+3-b,16,16,'#3a2030');pr(c,X+9,Y+4-b,14,14,'#f6dc9a');c.drawImage(TOOL[TBYT[o.t]](),X+8,Y+3-b)}}
 for(const v of CUST)if(v.state==='wait'){const X=R0(v.x),Y=R0(v.y)-64;drawEmo(c,X,Y,v.t==='s'?'b:'+v.id:'b:'+BEERS.find(b=>beerGroup(b)===(v.t==='g'?v.g:0)).id);if(!VIEW.mk)pr(c,X-9,Y+6,R0(18*(v.pat||1)),2,v.pat<.3?'#ff6a55':'#7fd35a')}
 if(TALK&&VIEW===HOME)drawFrame(c,'c9',2,((t*2.5)|0)%6,(SHIPC.x+SHIPC.w)*TS+22,(SHIPC.y+SHIPC.h)*TS+14);
 if(VIEW.mk)drawFrame(c,'c9',2,((t*2.5)|0)%6,19*TS,18.7*TS);
 for(const d of DUST)pcirc(c,d.x,d.y-(.6-d.l)*14,2,'#efe6d8');
 if(VIEW.ch)drawClimate(c,t);
 // vista previa de lo que se está pintando
 if(TOOLM&&HOV&&!shipOff){if(TOOLM.k==='piece'){for(const [x,y] of brush()){const bad=canPlace(TOOLM.id,x,y);c.globalAlpha=.75;if(PIECES[TOOLM.id].crop||PIECES[TOOLM.id].zone)drawCrop(c,{t:TOOLM.id,x,y,g:1,wet:0},x*TS,y*TS,t);else drawPiece(c,{t:TOOLM.id,x,y,icon:!PIECES[TOOLM.id].wall&&!PIECES[TOOLM.id].door},x*TS,y*TS,t);c.globalAlpha=.4;const p=PIECES[TOOLM.id];c.fillStyle=bad?'#ff4a3a':'#7fe08f';c.fillRect(x*TS,y*TS,(p.w||1)*TS,(p.h||1)*TS);c.globalAlpha=1}}
  else{const [a,b,d,e]=dragRect();c.globalAlpha=.25;c.fillStyle=TOOLM.k==='demo'?'#ff4a3a':'#f6dc9a';c.fillRect(a*TS,b*TS,(d-a+1)*TS,(e-b+1)*TS);c.globalAlpha=1;frameBox(c,a*TS,b*TS,(d-a+1)*TS,(e-b+1)*TS,TOOLM.k==='demo'?'#ff6a55':'#f6dc9a')}}
 if(SELO&&!SELO.dead)frameBox(c,SELO.x*TS,SELO.y*TS,PW(SELO)*TS,PH(SELO)*TS,'#fff');
 c.restore();
 // noche
 const h=G.min/60,k=VIEW.b||VIEW.ch||VIEW.mk?0:h<5?1:h<7?1-(h-5)/2:h<18?0:h<21?(h-18)/3:1;
 if(k>0){const nw=Math.ceil(W*LS),nh=Math.ceil(H*LS);if(nightCv.width!==nw||nightCv.height!==nh){nightCv.width=nw;nightCv.height=nh}const n=nightCv.getContext('2d');n.setTransform(LS,0,0,LS,0,0);n.globalCompositeOperation='source-over';n.clearRect(0,0,W,H);n.fillStyle=`rgba(34,20,66,${.54*k})`;n.fillRect(0,0,W,H);n.globalCompositeOperation='destination-out';
  const rad=(g,X,Y,r,st)=>{const q=g.createRadialGradient(X,Y,0,X,Y,r);for(const [p,k] of st)q.addColorStop(p,k);g.fillStyle=q;g.fillRect(X-r,Y-r,r*2,r*2)};const lg=(x,y,r,a)=>rad(n,R0(x*TS-ox),R0(y*TS-oy),r,[[0,`rgba(0,0,0,${.95*a})`],[.35,`rgba(0,0,0,${.72*a})`],[.7,`rgba(0,0,0,${.28*a})`],[1,'rgba(0,0,0,0)']]);
  const li=[];for(const o of OBJS){const q=LIGHTS[o.t];if(!q||o.bp)continue;const X=(o.x+q[0])*TS-ox,Y=(o.y+q[1])*TS-oy,r=q[2];if(X<-r||Y<-r||X>W+r||Y>H+r)continue;li.push([X,Y,o.t==='fireplace'||o.t==='candles'?r+R0(Math.sin(t*9+o.x)*2):r,q[3]]);lg(o.x+q[0],o.y+q[1],r,.85)}
  c.drawImage(nightCv,0,0,nightCv.width/LS,nightCv.height/LS);
  // resplandor de color de cada luz
  for(const [X,Y,r,col] of li)rad(c,R0(X),R0(Y),r,[[0,col+h2(.3*k)],[.4,col+h2(.15*k)],[1,col+'00']])}
 return [ox,oy]}
function ghost(c,o,X,Y,t){c.globalAlpha=.42;if(PIECES[o.t].crop)drawCrop(c,{...o,g:.5,wet:0},X,Y,t);else drawPiece(c,o,X,Y,t);c.globalAlpha=1;frameBox(c,X+1,Y+1,PW(o)*TS-2,PH(o)*TS-2,'#bff0ff',1)}
function frameBox(c,x,y,w,h,col,dash){c.fillStyle=col;const s=dash?4:9,g=dash?8:0;if(dash){for(let i=0;i<w;i+=g){c.fillRect(x+i,y,s,1);c.fillRect(x+i,y+h-1,s,1)}for(let i=0;i<h;i+=g){c.fillRect(x,y+i,1,s);c.fillRect(x+w-1,y+i,1,s)}}
 else for(const [a,b,e,f] of [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){c.fillRect(e>0?a:a-s,f>0?b:b-2,s,2);c.fillRect(e>0?a:a-2,f>0?b:b-s,2,s)}}
// textos nítidos sobre el canvas final
const FIM={};
function drawLabels(ox,oy){ctx.setTransform(1,0,0,1,0,0);const z=PXS,q=z/DPR;ctx.textAlign='center';ctx.textBaseline='alphabetic';
 const txt=(s,x,y,col,px)=>{ctx.font=Math.round(px*DPR)+'px '+PF;ctx.lineWidth=Math.max(2,3*DPR);ctx.lineJoin='round';ctx.strokeStyle='#3a2030';ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y)};
 if(VIEW.mk&&PXS>=1)mkLabels(txt,ox,oy,z);
 if(q>=1)for(const v of VS){if(v.zz)continue;txt(v.name,(v.x-ox)*z,(v.y-oy+3)*z+13*DPR,SELV===v?'#f6dc9a':'#F6F6F6',Math.min(20,15+q*1.5))}
 if(LS===1)for(const f of FLOAT){const y=(f.y-oy-(1.6-f.l)*16)*z;ctx.globalAlpha=Math.min(1,f.l*2);let X=(f.x-ox)*z;if(f.ic){const k=resIcon(f.ic);const im=FIM[k]||(FIM[k]=Object.assign(new Image(),{src:k}));if(im.complete)ctx.drawImage(im,X-22*DPR,y-16*DPR,20*DPR,20*DPR);X+=8*DPR}txt(f.txt,X,y,f.col,20);ctx.globalAlpha=1}}

// ───────────────────────── entrada: cámara, pintar y tocar ─────────────────────────
const pt=e=>ROT?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};
const toWorld=p=>({x:p.x*DPR/PXS+R0(CAM.x-LW/2),y:p.y*DPR/PXS+R0(CAM.y-LH/2)});
const toCell=p=>{const w=toWorld(p);return [Math.floor(w.x/TS),Math.floor(w.y/TS)]};
const PTR=new Map();let pinch=null;
function setZoom(d,at){const w=at&&toWorld(at),o=ZOOM;const p0=PXS;ZOOM+=d;resize();if((d<0&&PXS>=p0)||PXS>9*DPR/ (DPR>1?1.6:1)||LW<150){ZOOM=o;resize();return}
 if(w){CAM.x=w.x-at.x*DPR/PXS+LW/2;CAM.y=w.y-at.y*DPR/PXS+LH/2}}
const anchor=c=>{const p=TOOLM&&PIECES[TOOLM.id];return p?[c[0]-((p.w||1)>1?((p.w-1)>>1):0),c[1]-((p.h||1)-1)]:c};
function dragRect(){const a=DRAG&&DRAG.paint?DRAG.c0:HOV,b=HOV;return [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]}
// casillas que cubre el trazo: línea para muros y cercas, área para pisos y cultivos, una sola para muebles
function brush(){const p=PIECES[TOOLM.id];if(!DRAG||!DRAG.paint||!p.line)return [anchor(HOV)];const [ax,ay]=DRAG.c0,[bx,by]=HOV,out=[];
 if(p.fl||p.crop||p.zone){const [a,b,d,e]=dragRect();for(let y=b;y<=e&&out.length<150;y++)for(let x=a;x<=d;x++)out.push([x,y]);return out}
 // los muros dibujan el contorno del rectángulo: así se levanta un cuarto de un solo trazo
 const [a,b,d,e]=dragRect();if(a===d||b===e){for(let y=b;y<=e;y++)for(let x=a;x<=d;x++)out.push([x,y])}else for(let y=b;y<=e;y++)for(let x=a;x<=d;x++)if(x===a||x===d||y===b||y===e)out.push([x,y]);return out.slice(0,150)}
cv.addEventListener('pointerdown',e=>{if(mode!=='world'||modalOpen||STA)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}
 const p=pt(e);PTR.set(e.pointerId,p);
 if(PTR.size===2){DRAG=null;HOV=null;const [a,b]=[...PTR.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};return}
 const paint=TOOLM&&e.button===0;HOV=toCell(p);DRAG={p0:p,c0:HOV,cam:{...CAM},paint,moved:false}});
cv.addEventListener('pointermove',e=>{if(mode!=='world')return;const p=pt(e);if(PTR.has(e.pointerId))PTR.set(e.pointerId,p);
 if(PTR.size===2&&pinch){const [a,b]=[...PTR.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;CAM.x-=(mx-pinch.x)*DPR/PXS;CAM.y-=(my-pinch.y)*DPR/PXS;pinch.x=mx;pinch.y=my;const r=d/pinch.d,st=PXS<=2?1.45:1.25;if(r>st){setZoom(1,{x:mx,y:my});pinch.d=d}else if(r<1/st){setZoom(-1,{x:mx,y:my});pinch.d=d}return}
 if(TOOLM&&(DRAG?.paint||e.pointerType==='mouse'))HOV=toCell(p);
 if(!DRAG)return;if(Math.hypot(p.x-DRAG.p0.x,p.y-DRAG.p0.y)>8)DRAG.moved=true;
 if(!DRAG.paint&&DRAG.moved){FOLLOW=null;CAM.x=DRAG.cam.x-(p.x-DRAG.p0.x)*DPR/PXS;CAM.y=DRAG.cam.y-(p.y-DRAG.p0.y)*DPR/PXS}});
function ptrEnd(e){const p=pt(e);PTR.delete(e.pointerId);if(pinch){if(PTR.size<2)pinch=null;DRAG=null;return}
 const d=DRAG;if(!d||mode!=='world'){DRAG=null;return}
 if(e.type==='pointercancel'){DRAG=null;return}
 if(d.paint){HOV=toCell(p);apply();DRAG=null;if(e.pointerType!=='mouse')HOV=null}
 else{DRAG=null;if(!d.moved)tapAt(p)}}
// en táctil, el mismo toque que abre una ventana no debe pulsar un botón de ella
let tapT=-1e9,tapX=0,tapY=0;cv.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'){tapT=performance.now();tapX=e.clientX;tapY=e.clientY}});document.addEventListener('click',e=>{if(e.target!==cv&&performance.now()-tapT<400&&Math.hypot(e.clientX-tapX,e.clientY-tapY)<12){tapT=-1e9;e.stopPropagation();e.preventDefault()}},true);
cv.addEventListener('pointerup',ptrEnd);cv.addEventListener('pointercancel',ptrEnd);
cv.addEventListener('contextmenu',e=>{e.preventDefault();if(TOOLM)setTool(null)});
cv.addEventListener('wheel',e=>{e.preventDefault();if(mode!=='world'||modalOpen||STA)return;wheelA+=e.deltaY;if(Math.abs(wheelA)>=60){setZoom(wheelA<0?1:-1,pt(e));wheelA=0}},{passive:false});let wheelA=0;
function apply(){if(!TOOLM||!HOV)return;let n=0,nat=0;
 if(TOOLM.k==='piece'&&!pieceHere(TOOLM.id)){sfx('err');toast(u(W.ch?'onlyOut':'onlyCam'));return}
 if(TOOLM.id==='zone'){const z=placeZone(brush());if(z){sfx('plant');openZone(z)}else{sfx('err');toast(u('noPlace'))}return}
 if(TOOLM.k==='piece'){const cells=brush();for(const [x,y] of cells){const r=canPlace(TOOLM.id,x,y);if(r==='nat')nat++;if(!r&&place(TOOLM.id,x,y))n++}
  if(n){sfx('plant');if(PIECES[TOOLM.id].gold){setTool(null);hudDirty=true;return}}else if(PIECES[TOOLM.id].gold&&goldPlaced(TOOLM.id)){sfx('err');toast(u('goldDup'))}else if(!place.warn){sfx('err');toast(nat?u('needGather'):u('noPlace'))}
  if(n&&!Object.keys(PIECES[TOOLM.id].cost).every(k=>have(k)>=PIECES[TOOLM.id].cost[k])&&!apply.t){apply.t=1;setTimeout(()=>apply.t=0,9000);toast(u('needs')+': '+Object.entries(PIECES[TOOLM.id].cost).map(([k,q])=>q*n+' '+resName(k)).join(', '))}}
 else{const [a,b,d,e]=dragRect();const one=a===d&&b===e;
  for(let y=b;y<=e;y++)for(let x=a;x<=d;x++){if(!inMap(x,y))continue;const o=OB[ci(x,y)];if(TOOLM.k==='demo'){if(demoAt(x,y))n++;else if(o?.demo&&one){o.demo=0;n++}else if(o&&o.mark){o.mark=0;n++}}
   else if(o&&!PIECES[o.t]&&o.t!=='ship'){if(one)o.mark=o.mark?0:1;else o.mark=1;n++}}
  if(one&&!n&&TOOLM.k==='gather'){const o=natNear(toWorldCell(HOV));if(o){o.mark=o.mark?0:1;n++}}
  if(n)sfx('click')}
 hudDirty=true}
const toWorldCell=c=>({x:c[0]*TS+16,y:c[1]*TS+16});
// permite tocar la copa del árbol, no solo el tronco
function natNear(w){let b=null,bd=1e9;for(const o of OBJS){if(PIECES[o.t]||o.t==='ship')continue;const hy=o.t==='tree'?40:12,dx=Math.abs(w.x-(o.x*TS+16)),dy=w.y-(o.y*TS+30-hy);if(dx<(o.t==='tree'?34:16)&&Math.abs(dy)<(o.t==='tree'?38:18)){const d=dx+Math.abs(dy);if(d<bd){bd=d;b=o}}}return b}
function tapAt(p){const w=toWorld(p);if(W.mk){mkTap(w,...toCell(p));return}let b=null,bd=26;for(const v of VS){const d=Math.hypot(v.x-w.x,(v.y-22-w.y)*.8);if(d<bd){bd=d;b=v}}
 if(b&&b.nw){sfx('click');openWelcome(b);return}
 if(b){sfx('click');SELV=b;SELO=null;FOLLOW=null;renderInfo();return}
 const [x,y]=toCell(p);if(!inMap(x,y))return;const o=OB[ci(x,y)]||(y+1<MH&&OB[ci(x,y+1)]&&PIECES[OB[ci(x,y+1)].t]?.eq!==undefined?OB[ci(x,y+1)]:null);
 if(o&&o.t==='ship'){sfx('door');if(W.b)openTravel();else if(W.ch)switchView(HOME);else openShip();return}
 if(o&&PIECES[o.t]?.fixed){sfx('click');if(o.t==='portal')openStation();else openClimate();return}
 if(o&&o.z){sfx('click');openZone(o.z);return}
 if(o&&PIECES[o.t]&&!PIECES[o.t].wall){sfx('click');if(!o.bp&&PIECES[o.t].eq!==undefined){openBrew(o);return}SELO=o;SELV=null;renderInfo();return}
 const n=(o&&!PIECES[o.t]&&o.t!=='ship')?o:natNear(w);if(n){n.mark=n.mark?0:1;sfx('click');SELO=SELV=null;renderInfo();return}
 if(o){SELO=o;SELV=null;renderInfo();return}SELO=SELV=null;renderInfo()}
const K={};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type==='text')return;const k=e.key.toLowerCase();if(TALK){if(k===' '||k==='enter'){e.preventDefault();talkNext()}else if(k==='escape')talkEnd();return}K[k]=1;
 if(mode==='intro'&&(k===' '||k==='enter')){e.preventDefault();introNext();return}if(mode!=='world')return;
 if(STA&&!modalOpen){if(k==='escape'||k==='p')closeStation();return}
 if(k==='escape'){if(modalOpen)closeModal();else if(barOn)setBar(false);else if(chatOn)setChat(false);else if(TOOLM||drawerOn)closeDrawer();else if(SELV||SELO){SELV=SELO=null;renderInfo()}else pauseMenu();return}
 if(modalOpen||e.ctrlKey||e.metaKey)return;
 if(W.mk){if(k===' '||k==='e'){e.preventDefault();mkUse();return}if(k==='p'){leaveMk();return}if('bgvctn'.includes(k))return}
 if(k===' '){e.preventDefault();setSpeed(SPEED?0:1)}else if(k==='1')setSpeed(1);else if(k==='2')setSpeed(2);else if(k==='3')setSpeed(4);
 else if(k==='b'&&!W.b)drawerOn==='build'?closeDrawer():openDrawer('build');else if(k==='g')TOOLM?.k==='gather'?closeDrawer():openDrawer('gather');else if(k==='v')openVillagers();else if(k==='c'&&!W.b)openTown();else if(k==='t')openTravel();else if(k==='p')openStation();else if(k==='l')openAch();else if(k==='o')setBar(!barOn);else if(k==='enter'&&e.target===document.body){e.preventDefault();setChat(true);$('#chIn').focus()}else if(k==='n')W.ch?switchView(HOME):goCh();else if(k==='m')wholeMap();
 else if(k==='+'||k==='=')setZoom(1,{x:VW/2,y:VH/2});else if(k==='-')setZoom(-1,{x:VW/2,y:VH/2})});
addEventListener('keyup',e=>{K[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0});
document.addEventListener('pointerdown',()=>audioInit(),{once:true});

// ───────────────────────── interfaz ─────────────────────────
const esD=o=>`<div class="cst">${Object.entries(o.cost).map(([k,n])=>`<span class="${have(k)>=n?'':'no'}"><img src="${resIcon(k)}" alt="${esc(resName(k))}">${n}</span>`).join('')}${o.money?`<span class="${G.money>=o.money?'':'no'}">✦${o.money}</span>`:''}</div>`;
let drawerOn='',cat='est';
const BICON={};
function barIcons(){for(const [k,a] of [['ach','g_sell'],['trip','shipmini'],['home','i_home'],['build','i_ham'],['town','i_home'],['gather','i_axe'],['cam','hatch'],['clim','console'],['vil','i_book'],['pack','i_crate']])BICON[k]=AT(a).toDataURL();{const m=ENVM.portal,c=mkCanvas(m.w,m.h);c.getContext('2d').drawImage(IMG.portal,0,0,m.w,m.h,0,0,m.w,m.h);BICON.base=c.toDataURL()}BICON.menu=ICON.gear}
function setTool(t){TOOLM=t;HOV=null;if(drawerOn)renderDrawer()}
function openDrawer(k){setBar(false);setChat(false);drawerOn=k;SELV=SELO=null;renderInfo();document.body.classList.add('placing');$('#drawer').classList.add('on');TOOLM=k==='gather'?{k:'gather'}:null;renderDrawer()}
function closeDrawer(){drawerOn='';TOOLM=null;HOV=null;document.body.classList.remove('placing');$('#drawer').classList.remove('on')}
function renderDrawer(){if(!drawerOn)return;const sc=$('#dItems').scrollLeft;
 const tools=`<button class="${TOOLM?.k==='demo'?'on':''}" data-d="demo">${u('demolish')}</button><button class="gold" data-d="done">${u('done')}</button>`;
 if(drawerOn==='gather'){$('#dTabs').innerHTML=`<button class="${TOOLM?.k==='gather'?'on':''}" data-d="gather">${u('gather')}</button><button class="${TOOLM?.k==='demo'?'on':''}" data-d="demo">${u('erase')}</button><span class="sp"></span><button class="gold" data-d="done">${u('done')}</button>`;$('#dItems').innerHTML=`<div class="hint">${TOOLM?.k==='demo'?u('demoTip'):u('gatherTip')}</div>`;return}
 const cs=CATS.filter(c=>!W.ch||['huerta','est','luz','flor','deco'].includes(c.id));if(!cs.some(c=>c.id===cat))cat='huerta';$('#dTabs').innerHTML=cs.map(c=>`<button class="${c.id===cat&&TOOLM?.k!=='demo'?'on':''}" data-c="${c.id}">${tr(c.name)}</button>`).join('')+'<span class="sp"></span>'+tools;
 if(TOOLM?.k==='demo'){$('#dItems').innerHTML=`<div class="hint">${u('demoTip')}</div>`;return}
 $('#dItems').innerHTML=((cat==='huerta'&&!W.ch&&chOpen()?`<button class="pbtn" data-d="cam" title="${esc(u('onlyCam'))}"><img src="${pieceIcon('console')}" alt=""><span class="t">${esc(tr({es:'Maltas y lúpulos',en:'Malts and hops'}))}</span><span class="cst">${u('camShort')}</span></button>`:'')+Object.keys(PIECES).filter(k=>PIECES[k].cat===cat&&unlocked(k)&&pieceHere(k)).map(k=>{const p=PIECES[k];return `<button class="pbtn ${TOOLM?.id===k?'on':''}" data-p="${k}" title="${esc(p.desc?tr(p.desc):tr(p.name))}"><img src="${pieceIcon(k)}" alt=""><span class="t">${esc(tr(p.name))}</span>${esD(p)}</button>`}).join('')+lockedHTML())||`<div class="hint">${u('quest')}: ${esc(tr((QUESTS[G.quest]||QUESTS[0]).t))}</div>`;$('#dItems').scrollLeft=sc}
const lockedHTML=()=>['luz','flor','deco','oro'].includes(cat)?Object.keys(PIECES).filter(k=>PIECES[k].cat===cat&&!unlocked(k)&&pieceHere(k)).sort((a,b)=>((PIECES[a].lv||0)-(PIECES[b].lv||0))).map(k=>{const p=PIECES[k],w=p.gold?u('ach'):(p.lv||1)>G.lvl?u('needLv')+' '+p.lv:u('needQ')+' '+p.q;return `<button class="pbtn lk" data-lk="${k}" title="${esc(tr(p.name)+' · '+(p.gold?u('achGo'):w))}"><img src="${pieceIcon(k)}" alt=""><span class="t">${esc(tr(p.name))}</span><span class="cst">🔒 ${w}</span></button>`}).join(''):'';
$('#drawer').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sfx('click');const d=b.dataset;
 if(d.d==='done')closeDrawer();else if(d.d==='cam'){goCh();openDrawer('build')}else if(d.d==='demo')setTool(TOOLM?.k==='demo'?(drawerOn==='gather'?{k:'gather'}:null):{k:'demo'});else if(d.d==='gather')setTool({k:'gather'});
 else if(d.c){cat=d.c;TOOLM=null;$('#dItems').scrollLeft=0;renderDrawer()}else if(d.lk){if(PIECES[d.lk].gold)openAch();else toast(b.title)}else if(d.p){const p=PIECES[d.p];setTool({k:'piece',id:d.p});if(p.desc)toast(tr(p.desc));else if(!setTool.tip){setTool.tip=1;toast(u('selPiece'))}}});
// arrastrar una pieza desde el panel hasta el mapa (mouse)
$('#dItems').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-p]');if(!b||e.pointerType!=='mouse')return;const id=b.dataset.p;const mv=ev=>{if(document.elementFromPoint(ev.clientX,ev.clientY)===cv){if(TOOLM?.id!==id)setTool({k:'piece',id});HOV=toCell(pt(ev))}};
 const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(TOOLM?.id===id&&document.elementFromPoint(ev.clientX,ev.clientY)===cv){HOV=toCell(pt(ev));DRAG=null;apply()}};addEventListener('pointermove',mv);addEventListener('pointerup',up)});
$('#dItems').addEventListener('dragstart',e=>e.preventDefault());
$('#dItems').addEventListener('wheel',e=>{$('#dItems').scrollLeft+=e.deltaY+e.deltaX},{passive:true});
function renderBar(){$('#bar').innerHTML=(W.mk?[...Object.keys(STALL).map(k=>['mk_'+k,AT(STALL[k][0]).toDataURL(),mt(k)]),['view',BICON.home,mt('gate')],['lib',ICON.alien9,u('library')],['menu',BICON.menu,u('opts')]]:W.ch?[['build',BICON.build,u('build')],['clim',BICON.clim,u('climate')],['town',BICON.town,u('town')],['lib',ICON.alien9,u('library')],['view',BICON.home,u('exitCam')],['menu',BICON.menu,u('opts')]]:W.b?[['gather',BICON.gather,u('gather')],['vil',charURL.me,u('crew')],['view',BICON.home,u('seeHome')],['trip',BICON.trip,u('goBack')],['menu',BICON.menu,u('opts')]]:[['build',BICON.build,u('build')],['gather',BICON.gather,u('gather')],['town',BICON.town,u('town')],...(chOpen()?[['cam',BICON.cam,u('camShort')]]:[]),...(G.portal?[['base',BICON.base,mt('short')]]:[]),['trip',BICON.trip,EXP?u('planet')[EXP.b]:u('travel')],['shop',ICON.bag,u('shop')],['ach',BICON.ach,u('ach')],['lib',ICON.alien9,u('library')],['menu',BICON.menu,u('opts')]]).map(([k,i,n])=>`<button data-b="${k}"><img src="${i}" alt="">${n}</button>`).join('');renderBar.k=barKey();$('#barTx').textContent=S.lang==='es'?'Menú':'Menu';$('#barBtn').classList.toggle('new',!G.mn)}
// menú desplegable: se abre con el botón de abajo a la izquierda y se cierra al elegir, al tocar fuera o con Esc
let barOn=false;function setBar(on){if(barOn===on)return;barOn=on;$('#bar').classList.toggle('on',on);document.body.classList.toggle('menuon',on);if(on)$('#toasts').innerHTML='';$('#barBtn').classList.toggle('on',on);$('#barBtn').setAttribute('aria-expanded',on);if(on){if(document.documentElement.classList.contains('compact'))setChat(false);SELV=SELO=null;renderInfo();if(!G.mn){G.mn=1;$('#barBtn').classList.remove('new')}}}
$('#barBtn').addEventListener('click',()=>{sfx('click');setBar(!barOn)});
addEventListener('pointerdown',e=>{if(barOn&&!e.target.closest('#bar,#barBtn'))setBar(false)},true);
const barKey=()=>[W.b,W.ch,W.mk,chOpen(),!!G.portal,!!EXP,S.lang].join()
$('#bar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sfx('click');setBar(false);({build:()=>openDrawer('build'),gather:()=>openDrawer('gather'),vil:openVillagers,town:openTown,trip:openTravel,...Object.fromEntries(Object.keys(STALL).map(k=>['mk_'+k,()=>goStall(k)])),view:()=>W.mk?leaveMk():switchView(HOME),shop:()=>openShop('sell'),lib:()=>openLibrary('guide'),cam:goCh,base:openStation,ach:openAch,clim:openClimate,menu:pauseMenu})[b.dataset.b]()});
function setSpeed(s){SPEED=s;document.querySelectorAll('#speed button').forEach(b=>b.classList.toggle('on',+b.dataset.sp===s))}
$('#speed').addEventListener('click',e=>{const b=e.target.closest('button');if(b){sfx('click');setSpeed(+b.dataset.sp)}});
// un toque aleja hasta ver todo el mapa; otro vuelve al tamaño normal
function wholeMap(){sfx('click');const f=Math.min(cv.width/(MW*TS),cv.height/(MH*TS));if(PXS<=Math.max(f,f>=1?Math.floor(f):f)+1e-6){ZOOM=0;if(W.mk)FOLLOW=MK.me}else{ZOOM=-40;FOLLOW=null;if(W.mk){CAM.x=16*TS;CAM.y=13*TS}}resize()}
$('#zAll').onclick=wholeMap;$('#zIn').onclick=()=>setZoom(1,{x:VW/2,y:VH/2});$('#zOut').onclick=()=>setZoom(-1,{x:VW/2,y:VH/2});
$('#obj').onclick=()=>{sfx('click');openLibrary('guide')};
function hud(){if(!G||!G.res)return;hudDirty=false;if(renderBar.k!==barKey())renderBar();{const b=$('#bar [data-b=town]');if(b)b.classList.toggle('alert',allV().some(v=>v.nw));const a=$('#bar [data-b=ach]');if(a)a.classList.toggle('alert',achReady()>0);$('#barBtn').classList.toggle('alert',!!$('#bar .alert'))}const Lx=L();$('#hName').textContent=G.name;$('#hLv').textContent=Lx.lvl+' '+G.lvl+(G.lvl>=MAX_LEVEL?' · MAX':'');$('#xpbar i').style.width=(G.lvl>=MAX_LEVEL?100:G.xp/xpNeed(G.lvl)*100)+'%';
 $('#money').textContent='✦ '+fmt(G.money);const t=total();
 $('#resbar').innerHTML=(W.mk?[['b:PIL_SAZ:1',beersIn()]]:W.ch?Object.keys(G.res).filter(k=>k[1]===':'&&k[0]!=='b').sort().slice(0,7).map(k=>[k,have(k)]):W.b?[['wood',have('wood')],['stone',have('stone')],[CRY[W.b],have(CRY[W.b])],...Object.keys(RES()).filter(k=>k==='food'||k[1]===':').map(k=>[k,have(k)])]:[['wood',have('wood')],['stone',have('stone')],['cteal',have('cteal')],['food',have('food')],['meal',have('meal')],['b:PIL_SAZ:1',beersIn()]]).map(([k,n])=>`<span title="${esc(k[0]==='b'&&k[1]===':'?Lx.beers:resName(k))}"><img src="${resIcon(k)}" alt="">${fmt(n)}</span>`).join('')+`<span class="${t>=CAPC?'fullc':'mut'}" title="${u(W.b?'pod':'store')}">${t}/${CAPC}</span>`;
 const q=QUESTS[G.quest];$('#obj').style.display=q?'':'none';if(q)$('#obj').innerHTML=`<b>${u('quest')} ${G.quest+1}</b>${esc(tr(q.t))}<span class="pbar"><i style="width:${Math.min(100,G.qn/q.n*100)}%"></i></span><span class="mut">${Math.min(G.qn,q.n)}/${q.n}</span>`;
 if(drawerOn==='build')document.querySelectorAll('#dItems .pbtn[data-p]').forEach(b=>{const c=b.querySelector('.cst');if(c)c.outerHTML=esD(PIECES[b.dataset.p])})}
function clockT(){$('#clock').textContent=`${u('day')} ${G.day} · ${String(hourOf()).padStart(2,'0')}:${String(Math.floor(G.min%60/10)*10).padStart(2,'0')} · ${u('mood')} ${Math.round(avgMood())}`}
const portrait=v=>v.me?charURL.me:v.k==='c3'?charURL.f:v.k==='c1'?charURL.m:ICON.alien[v.k];
const bar100=(n,l,col)=>`<div class="mbar"><span>${l}</span><div class="pbar"><i style="width:${clamp(n,0,100)}%;${col?'background:'+col:''}"></i></div></div>`;
function renderInfo(){const el=$('#info');if((!SELV&&!SELO)||(SELO&&SELO.dead)){el.classList.remove('on');SELO=SELO&&SELO.dead?null:SELO;return}el.classList.add('on');const x=`<button class="x sm" data-i="x" aria-label="${L().close}">✕</button>`;let h;
 if(SELV){const v=SELV;h=`<h4>${esc(v.name)}</h4><div class="mut">${u('st')[v.st]||''}</div>${bar100(v.mood,u('mood'),v.mood>65?'#7fe08f':v.mood>40?'#D7AC53':'#ff6a55')}${bar100(v.hun,L().energy,'#f08a3c')}<div class="row"><button class="sm" data-i="fol">${u('follow')}</button><button class="sm" data-i="det">${u('villagers')}</button></div>`}
 else{const o=SELO,p=PIECES[o.t];h=`<h4>${esc(tr(p.name))}</h4>`;
  if(o.bp)h+=`<div class="mut">${u('blueprint')} · ${u('needs')}</div>${esD(p)}`;
  else if(p.crop)h+=bar100((o.g||0)*100,u('growing'),'#7fe08f')+(p.ck==='f'?'':`<div>${fitTag(p.crop)}</div><div class="mut">${u('ideal')}: ${idealT(p.crop)}</div>`);
  else if(o.t==='stove')h+=`<div>${u('stoveT')} <b>${G.meals}</b> ${u('stoveU')}</div><div class="row"><button class="sm" data-i="m-">−</button><button class="sm" data-i="m+">+</button></div>`;
  else if(o.t==='bar')h+=`<div class="mut">${u('noBar')}</div><div>${u('beerIn')}: <b>${beersIn()}</b></div>`;
  else if(o.t==='bed'){const v=ownerOf(o);h+=`<div>${u('bedOf')}: <b>${v?esc(v.name):u('nobody')}</b></div>${houseOf(o)?'':`<div style="color:var(--bad)">${u('noHouse')}</div>`}<div class="row"><button class="sm gold" data-i="bed">${u('assign')}</button></div>`}
  else if(o.t==='storage')h+=`<div>${total()} / ${CAPC}</div>`;
  else if(p.gold)h+=`<div class="mut">+${GOLDM} ${u('mood').toLowerCase()} · ${u('goldM')}</div>`;
  else if(p.deco)h+=`<div class="mut">+${p.deco} ${u('mood').toLowerCase()}</div>`;
  h+=`<div class="row" style="margin-top:8px"><button class="sm danger" data-i="rm">${o.bp?u('cancel'):o.demo?u('cancel'):u('remove')}</button></div>`}
 el.innerHTML=x+h}
$('#info').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;sfx('click');const k=b.dataset.i;if(k==='x')SELV=SELO=null;else if(k==='fol')FOLLOW=SELV;else if(k==='det'){openVillager(SELV.id);return}else if(k==='bed'){openBed(SELO);return}else if(k==='m-')G.meals=Math.max(0,G.meals-2);else if(k==='m+')G.meals=Math.min(60,G.meals+2);
 else if(k==='rm'){if(SELO.demo)SELO.demo=0;else demoAt(SELO.x,SELO.y);if(!SELO.dead&&SELO.bp===0)SELO=null}renderInfo()});

// resumen del asentamiento: gente, casas, camas, comida y bodega
function homes(){return withW(HOME,()=>{const l=[];for(const b of beds()){const h=houseOf(b);if(!h)continue;const e=l.find(e=>e.h.has(ci(b.x,b.y)));if(e)e.b.push(b);else l.push({h,b:[b]})}return l})}
const townTabs=t=>W.b?'':`<div class="tabs">${[['sum',u('summary')],['vil',u('villagers')]].map(([k,n])=>`<button class="${k===t?'on':''}" data-a="tt" data-v="${k}">${n}</button>`).join('')}</div>`;
function openTown(){const hs=homes(),bd=withW(HOME,beds),out=bd.length-hs.reduce((a,h)=>a+h.b.length,0),nw=allV().filter(v=>v.nw),[t,c]=withW(HOME,()=>[total(),CAPC]);
 const st=(im,n,v)=>`<div class="it"><div class="row" style="gap:8px;flex-wrap:nowrap"><img src="${im}" alt="" style="width:32px;height:32px;object-fit:contain"><span><b style="font-size:1.25em">${v}</b><br><span class="mut">${n}</span></span></div></div>`;
 openModal(`<h2>${u('town')}</h2>${townTabs('sum')}${nw.map(v=>`<div class="cust"><img src="${portrait(v)}" alt=""><div class="info"><b>${esc(v.name)}</b> ${u('waiting')}</div><button class="gold sm" data-a="nw" data-v="${v.id}">${u('assignBoth')}</button></div>`).join('')}
 <div class="grid" style="grid-template-columns:repeat(3,1fr)">${st(charURL.me,u('villagers'),allV().length+'/'+MAXV)}${st(BICON.town,u('houses'),hs.length)}${st(pieceIcon('bed'),u('bedsUsed'),bd.filter(ownerOf).length+'/'+bd.length)}${st(resIcon('food'),u('foodS'),foodStock())}${st(pieceIcon('storage'),u('cap'),t+'/'+c)}${st(ICON.alien9,u('mood'),Math.round(avgMood()))}</div>
 <h3>${u('houses')}</h3>${hs.length?hs.map((h,i)=>{const w=h.b.map(ownerOf).filter(Boolean).map(v=>esc(v.name)),f=h.b.length-w.length;return `<div class="cust"><div class="info"><b>${u('house')} ${i+1}</b> · ${w.length?w.join(', '):u('emptyHome')}${f?` · <span style="color:var(--ok)">${u('arrBed')}: ${f}</span>`:''}</div><button class="sm" data-a="go" data-v="${i}">${u('see')}</button></div>`}).join(''):`<p class="mut">${u('noHouses')}</p>`}${out?`<p style="color:var(--bad)">${u('bedsOut')}: ${out}</p>`:''}
 ${arrBox()}`,{tt:()=>openVillagers(),nw:id=>openWelcome(allV().find(v=>v.id===+id)),go:i=>{const b=hs[+i].b[0];closeModal();if(ZOOM<0){ZOOM=0;resize()}FOLLOW=null;CAM.x=b.x*TS+32;CAM.y=b.y*TS+48}})}
function openVillagers(){const lb=v=>[u('off'),u('norm'),u('first')][v];
 openModal(`<h2>${u('villagers')} · ${allV().length}/${MAXV}</h2>${townTabs('vil')}<p class="mut">${u('jobsHelp')}</p><div class="scroll"><table class="vtab"><tr><th></th>${JOBS.map(j=>`<th>${tr(j.name)}</th>`).join('')}</tr>${allV().map(v=>`<tr><td><div class="n"><img src="${portrait(v)}" alt=""><button class="sm" data-a="v" data-v="${v.id}">${esc(v.name)}</button>${EXP&&vsOf(EXP).includes(v)?`<small class="mut">${u('planet')[EXP.b]}</small>`:''}</div></td>${v.nw?`<td colspan="6"><button class="gold sm" data-a="nw" data-v="${v.id}">${u('assignBoth')}</button></td>`:SK.map(s=>`<td><button class="jb p${v.pr[s]}" data-a="j" data-v="${v.id}|${s}">${lb(v.pr[s])}<small>${u('lvShort')} ${v.sk[s]}</small></button></td>`).join('')}</tr>`).join('')}</table></div><div class="row" style="justify-content:flex-end;margin-top:12px">${W.b?'':`<button class="gold" data-a="h">${u('hire')}</button>`}</div>`,
 {tt:k=>k==='sum'&&openTown(),nw:id=>openWelcome(allV().find(v=>v.id===+id)),v:id=>openVillager(+id),h:()=>openShop('hire'),j:(d,b)=>{const [id,s]=d.split('|'),v=allV().find(v=>v.id===+id);v.pr[s]=(v.pr[s]+1)%3;b.className='jb p'+v.pr[s];b.innerHTML=lb(v.pr[s])+`<small>${u('lvShort')} ${v.sk[s]}</small>`}})}
// qué falta para que llegue alguien nuevo
function arrBox(){if(allV().length>=MAXV)return `<p class="mut">${u('maxV')}</p>`;const n=freeBeds().length,f=foodStock(),q=foodNeed(),c=(ok,t)=>`<span class="chip" style="color:${ok?'var(--ok)':'var(--bad)'}">${ok?'✓':'✗'} ${t}</span>`;return `<p>${u('arrT')}</p><div class="chips" style="margin-bottom:10px">${c(n>0,u('arrBed')+': '+n)}${c(f>=q,u('arrFood')+': '+f+'/'+q)}</div>`}
// nombre de una cama: con quién comparte casa
function bedName(b){return withW(HOME,()=>{const h=houseOf(b),w=h?allV().filter(v=>v.bed&&v.bed!==b&&h.has(ci(v.bed.x,v.bed.y))).map(v=>v.name):[];return `${tr(PIECES.bed.name)} ${beds().indexOf(b)+1} · ${w.length?u('homeOf')+' '+w.join(', '):u('emptyHome')}`})}
let WEL={};
function openWelcome(v){if(!v||!v.nw)return;if(WEL.id!==v.id)WEL={id:v.id,bed:null,job:null};const fb=freeBeds();if(!fb.includes(WEL.bed))WEL.bed=null;const t=TRAITS.find(t=>t.id===v.tr),r=v.rid&&RESIDENTS.find(r=>r.id===v.rid);
 openModal(`<h2>${u('newV')} ${esc(v.name)}!</h2><div class="story"><div class="pic"><img src="${portrait(v)}" alt=""></div><div style="flex:1">${r?`<p class="mut">${esc(tr(r.role))}</p>`:''}<p>${u('newVT')}</p><p><b>${tr(t.name)}.</b> ${tr(t.desc)}</p></div></div>
 <h3>1. ${u('pickBed')}</h3><div class="chips">${fb.length?fb.map((b,i)=>`<button class="sm ${b===WEL.bed?'gold':''}" data-a="b" data-v="${i}">${esc(bedName(b))}</button>`).join(''):`<span style="color:var(--bad)">${u('noFree')}</span>`}</div>
 <h3>2. ${u('pickJob')}</h3><div class="chips">${JOBS.map(j=>`<button class="sm ${j.id===WEL.job?'gold':''}" data-a="j" data-v="${j.id}">${tr(j.name)} · ${u('lvShort')} ${v.sk[j.id]}</button>`).join('')}</div>
 <div class="row" style="justify-content:flex-end;margin-top:14px"><button data-a="_x">${u('later')}</button><button class="gold" data-a="ok" ${WEL.bed&&WEL.job?'':'disabled'}>${u('welcomeGo')}</button></div>`,
 {b:i=>{WEL.bed=fb[+i];openWelcome(v)},j:j=>{WEL.job=j;openWelcome(v)},ok:()=>{if(!WEL.bed||!WEL.job)return;settle(v,WEL.bed,WEL.job);WEL={};closeModal()}})}
// cambiar de dueño una cama ya construida
function openBed(b){openModal(`<h2>${u('bedFor')}</h2><div class="chips">${allV().filter(v=>!v.nw).map(v=>`<button class="sm ${v.bed===b?'gold':''}" data-a="p" data-v="${v.id}"><img src="${portrait(v)}" alt="" style="height:26px;vertical-align:middle"> ${esc(v.name)}</button>`).join('')}</div>`,
 {p:id=>{const v=allV().find(v=>v.id===+id),o=ownerOf(b);if(o&&o!==v)o.bed=v.bed;v.bed=b;closeModal();renderInfo()}})}
function openVillager(id){const v=allV().find(v=>v.id===id);if(!v)return openVillagers();const t=TRAITS.find(t=>t.id===v.tr),r=v.rid&&RESIDENTS.find(r=>r.id===v.rid);
 openModal(`<h2>${esc(v.name)}</h2><div class="story"><div class="pic"><img src="${portrait(v)}" alt=""></div><div style="flex:1">${r?`<p class="mut">${esc(tr(r.role))}</p><p>“${esc(tr(r.lines)[Math.min(3,Math.floor(v.mood/26))])}”</p>`:''}<p><b>${u('trait')}: ${tr(t.name)}.</b> ${tr(t.desc)}</p>${bar100(v.mood,u('mood'),'#7fe08f')}${bar100(v.hun,L().energy,'#f08a3c')}</div></div>
 <h3>${u('bedOf')}</h3><div class="chips">${v.bed?`<span class="chip">${esc(bedName(v.bed))}</span>`:`<span class="mut">${u('noBed')}</span>`}${freeBeds().map((b,i)=>`<button class="sm" data-a="bd" data-v="${i}">${u('moveTo')} ${esc(bedName(b))}</button>`).join('')}</div>
 <h3>${u('job')}</h3>${JOBS.map(j=>bar100(v.sx[j.id]/(10*v.sk[j.id])*100,`${v.sk[j.id]}`).replace('<span>','<span style="width:150px">'+tr(j.name)+' · ')).join('')}
 <h3>${u('moodWhy')}</h3><div class="chips">${moodParts(v).map(([k,n])=>`<span class="chip">${u(k)} <b style="color:${n<0?'var(--bad)':'var(--ok)'}">${n>0?'+':''}${n}</b></span>`).join('')}</div>
 <div class="row" style="margin-top:12px"><input type="text" id="vnm" maxlength="14" value="${esc(v.name)}" aria-label="${u('rename')}" style="flex:1"><button data-a="rn">${u('rename')}</button><button data-a="b">${u('back')}</button></div>`,{b:openVillagers,bd:i=>{const b=freeBeds()[+i];if(b){v.bed=b;openVillager(id)}},rn:()=>{const n=$('#vnm').value.trim();if(n){v.name=n.slice(0,14);if(v.me)G.name=v.name;openVillager(id)}}})}
let shopT='sell';
function openShop(tab){shopT=tab||shopT;const Lx=L();if(!G.shop)newShop();let b='';
 if(shopT==='sell'){const all=Object.keys(G.res).sort(),ks=all.filter(k=>k.startsWith('b:')),ot=all.filter(k=>!k.startsWith('b:'));b=`<p class="mut">${u(G.portal?'baseSell':'baseLock')}</p>${G.portal?`<div class="row" style="margin-bottom:12px"><button class="gold" data-a="base">${u('goBase')}</button></div>`:''}`+(ks.length?`<div class="grid">${ks.map(k=>`<div class="it"><img src="${resIcon(k)}" alt=""><span class="t">${esc(resName(k))}</span><span class="mut">×${G.res[k]} · <span class="price">✦ ${sellPrice(k)}</span></span></div>`).join('')}</div>`:`<p class="mut">${u('nothing')}</p>`)+(ot.length?`<h3>${u('others')}</h3><p class="mut">${u('othersT')}</p><div class="chips">${ot.map(k=>`<button class="sm" data-a="x" data-v="${k}"><img src="${resIcon(k)}" alt="" style="height:22px;vertical-align:middle"> ${esc(resName(k))} ×${G.res[k]}</button>`).join('')}</div>`:'')}
 else if(shopT==='buy')b=`<p class="mut">${u('restock')}</p><div class="grid">${G.shop.off.map((o,i)=>`<div class="it"><img src="${resIcon(o.k)}" alt=""><span class="t">${o.n} × ${esc(resName(o.k))}</span><span class="mut">${o.left?'×'+o.left:u('soldout')}</span><button class="sm gold" data-a="b" data-v="${i}" ${o.left&&G.money>=o.p?'':'disabled'}>✦ ${o.p}</button></div>`).join('')}</div>`;
 else{const c=hireCost(),fb=freeBeds().length;b=`<p class="mut">${allV().length>=MAXV?u('maxV'):fb?u('restock'):u('noFree')}</p>${G.shop.cand.map((v,i)=>{const t=TRAITS.find(t=>t.id===v.tr),j=SK.reduce((a,s)=>v.sk[s]>v.sk[a]?s:a,SK[0]);return `<div class="cust"><img src="${ICON.alien[v.k]}" alt=""><div class="info"><b>${esc(v.name)}</b><div>${tr(JOBS.find(q=>q.id===j).name)} ${u('lvShort')} ${v.sk[j]} · <span class="mut">${tr(t.name)}: ${tr(t.desc)}</span></div></div><button class="gold sm" data-a="h" data-v="${i}" ${G.money>=c&&fb&&allV().length<MAXV?'':'disabled'}>${u('hireBtn')} ✦ ${c}</button></div>`}).join('')}`}
 const y=$('#mcard').scrollTop;
 openModal(`<h2>${u('shop')}</h2><p class="price">✦ ${fmt(G.money)} ${Lx.credits}</p><div class="tabs">${[['sell',u('store')],['buy',u('buy')],['hire',u('villagers')]].map(([k,n])=>`<button class="${k===shopT?'on':''}" data-a="t" data-v="${k}">${n}</button>`).join('')}</div>${b}`,
 {t:v=>openShop(v),x:k=>{const n=Math.min(10,have(k));if(!n)return;addRes(k,-n);sfx('door');toast('−'+n+' '+resName(k));openShop()},base:()=>{closeModal();openStation()},
  b:i=>{const o=G.shop.off[i];if(!o.left||G.money<o.p)return;G.money-=o.p;o.left--;if(/^[mh]:/.test(o.k))mixQ(o.k,o.n,IQ0);addRes(o.k,o.n);sfx('coin');openShop()},h:i=>{const c=hireCost();if(G.money<c||allV().length>=MAXV||!freeBeds().length)return;G.money-=c;openWelcome(joinVillager(G.shop.cand.splice(i,1)[0]))}});$('#mcard').scrollTop=y}
function openBrew(o){if(!modalOpen)$('#toasts').innerHTML='';const Lx=L(),eq=eqOf(PIECES[o.t].eq),ms=MALTS.filter(m=>m.lv<=G.lvl),hs=HOPS.filter(h=>h.lv<=G.lvl);
 if(!o.sel)o.sel=o.rec?{...o.rec}:{m:(ms.find(m=>have('m:'+m.id)>=3)||ms[0]).id,h:(hs.find(h=>have('h:'+h.id))||hs[0]).id,temp:65};const s=o.sel;
 const st=o.fm?`${u('fermenting')}: ${esc(tr(BEER[o.fm.id].name))} · ${Math.ceil(o.fm.dur-o.fm.t)} s`:o.rdy?`${u('ready')}: ${o.rdy.n} × ${esc(tr(BEER[o.rdy.id].name))} ${o.rdy.q}/10`:o.rec?u('waitIng'):u('idle');
 const b=BEER[s.m+'_'+s.h],kn=G.disc[b.id];
 openModal(`<h2>${esc(tr(PIECES[o.t].name))}</h2><p><b>${st}</b></p>${VS.some(v=>v.pr.brew)?'':`<p style="color:var(--bad)">${u('noBrewer')}</p>`}
 <h3>${Lx.selectMalt} (${Lx.need} 3)</h3><div class="grid">${ms.map(m=>`<button class="it ${m.id===s.m?'sel':''}" data-a="m" data-v="${m.id}"><img src="${ICON['m'+m.id]}" alt=""><span class="t">${esc(tr(m.name))}</span><span class="mut">×${have('m:'+m.id)}</span></button>`).join('')}</div>
 <h3>${Lx.selectHop} (${Lx.need} 1)</h3><div class="grid">${hs.map(h=>`<button class="it ${h.id===s.h?'sel':''}" data-a="h" data-v="${h.id}"><img src="${ICON['h'+h.id]}" alt=""><span class="t">${esc(tr(h.name))}</span><span class="mut">×${have('h:'+h.id)}</span></button>`).join('')}</div>
 <h3>${Lx.recipe}</h3><div class="owl" style="align-items:center"><img src="${kn?ICON['b'+b.id]:ICON.unknown}" class="ic" alt=""><div><b>${kn?esc(tr(b.name)):Lx.unknownBeer}</b>${kn?`<div class="chips">${beerChips(b)}</div>`:`<div class="mut">${esc(tr(GROUPS[beerGroup(b)].name))} · ${eq.batch} ${Lx.bottles} · ${eq.time} s</div>`}</div></div>
 <label class="rng">${Lx.mashTemp}: <b id="tv">${s.temp.toFixed(1)} °C</b> <span class="mut">${kn?'('+Lx.ideal+' '+b.mash+' °C)':'(62–69 °C)'}</span><input type="range" id="tmp" min="60" max="72" step="0.5" value="${s.temp}"></label>
 <div id="estN">${est()}</div>${G.last[b.id]?`<h3>${u('lastB')}</h3>${noteCard(G.last[b.id])}`:''}
 <div class="row" style="justify-content:space-between"><button class="${o.rep?'gold':''}" data-a="r">${o.rep?'☑':'☐'} ${u('repeat')}</button><div class="row">${o.rec?`<button class="danger" data-a="x">${u('stop')}</button>`:''}<button class="gold" data-a="go">${Lx.brew}</button></div></div>`,
 {m:v=>{s.m=v;re()},h:v=>{s.h=v;re()},r:()=>{o.rep=o.rep?0:1;re()},x:()=>{o.rec=null;re()},go:()=>{o.rec={...s};sfx('plant');closeModal();toast(`${Lx.brew}: ${kn?tr(b.name):Lx.unknownBeer}`)}},()=>{$('#tmp').oninput=e=>{s.temp=+e.target.value;$('#tv').textContent=s.temp.toFixed(1)+' °C';$('#estN').innerHTML=est()}});
 function est(){if(!kn)return `<p class="mut">${u('estNo')}</p>`;const r=rate(b,s.temp,PIECES[o.t].eq,bestBrewer());return `<div class="row est"><span>${u('estN')}</span> ${noteBig(r.q)}<span>${noteWord(r.q)}</span></div>`}
 function re(){const y=$('#mcard').scrollTop;openBrew(o);$('#mcard').scrollTop=y}}
function paintOwl(){for(const c of [$('#owlc'),TALK&&$('#talkc')])if(c)paintOwl1(c)}
function paintOwl1(c){const m=CHM.c9;if(c.width!==m.w){c.width=m.w;c.height=m.h}const x=c.getContext('2d');x.clearRect(0,0,m.w,m.h);drawFrame(x,'c9',2,(Date.now()/400|0)%6,m.w/2,m.h)}
function openLibrary(tab){const Lx=L(),q=QUESTS[G.quest];const tabs=[['guide',Lx.guide],['malts',Lx.malts],['hops',Lx.hops],['beers',Lx.beers],['process',Lx.process]];let b='';
 const lk=lv=>`<div class="it lock"><img src="${ICON.unknown}" alt=""><span class="t">???</span><span class="mut">${Lx.locked} ${lv}</span></div>`;
 if(tab==='guide')b=(q?owlBox(q):`<div class="owl"><canvas id="owlc" width="40" height="44"></canvas><p>★ 36/36</p></div>`)+`<p class="mut">${u('controls')}</p><p class="mut">${u('autosave')}</p><div class="row"><button class="sm" data-a="again">${u('seeIntro')}</button></div>`;
 else if(tab==='malts')b=`<div class="grid">${MALTS.map(m=>m.lv<=G.lvl?`<button class="it" data-a="st" data-v="malt|${m.id}"><img src="${ICON['m'+m.id]}" alt=""><span class="t">${esc(tr(m.name))}</span><span class="mut">${tr(GROUPS[m.g].name)} · ${m.ebc} EBC</span></button>`:lk(m.lv)).join('')}</div>`;
 else if(tab==='hops')b=`<div class="grid">${HOPS.map(h=>h.lv<=G.lvl?`<button class="it" data-a="st" data-v="hop|${h.id}"><img src="${ICON['h'+h.id]}" alt=""><span class="t">${esc(tr(h.name))}</span><span class="mut">α ${h.aa}%</span></button>`:lk(h.lv)).join('')}</div>`;
 else if(tab==='beers')b=GROUPS.map((g,gi)=>{const l=BEERS.filter(b=>beerGroup(b)===gi);return `<h3>${esc(tr(g.name))} · ${l.filter(b=>G.disc[b.id]).length}/${l.length}</h3><div class="grid">${l.map(b=>G.disc[b.id]?`<button class="it" data-a="st" data-v="beer|${b.id}"><img src="${ICON['b'+b.id]}" alt=""><span class="t">${esc(tr(b.name))}</span><span class="mut">${b.abv}% · ${b.ibu} IBU</span>${G.best[b.id]?`<span class="mut">${u('bestN')}: <b style="color:var(--${noteCol(G.best[b.id])})">${G.best[b.id]}/10</b></span>`:''}</button>`:lk(Math.max(MALT[b.malt].lv,HOP[b.hop].lv))).join('')}</div>`}).join('');
 else b=Lx.processTxt.map(p=>`<h3>${esc(p[0])}</h3><p>${esc(p[1])}</p>`).join('');
 openModal(`<h2>${Lx.library}</h2><div class="tabs">${tabs.map(([t,n])=>`<button class="${t===tab?'on':''}" data-a="tab" data-v="${t}">${n}</button>`).join('')}</div>${b}`,{again:()=>{closeModal();if(!modalOpen)owlIntro()},tab:v=>openLibrary(v),st:v=>{const [k,id]=v.split('|');storyModal(k,id);modalFn={ok:()=>openLibrary(tab)}}},paintOwl)}
function pauseMenu(){const Lx=L();openModal(`<h2>${Lx.pause}</h2><div class="menu" style="width:100%">${[['res',Lx.resume,'gold'],['save',Lx.save,''],['set',Lx.settings,''],['quit',Lx.quit,'']].map(([a,n,c])=>`<button class="${c}" data-a="${a}">${n}</button>`).join('')}</div>`,
 {res:closeModal,save:()=>{doSave(true);closeModal()},set:()=>settingsScreen('game'),quit:async()=>{await doSave(false);closeModal();closeDrawer();goTitle()}})}
function zoneName(){const z=W.mk?'m':W.ch?'c':W.b;if(z===zoneShown)return;zoneShown=z;const el=$('#zone');el.textContent=W.mk?mt('name'):W.ch?u('cam'):u('planet')[W.b];el.style.opacity=1;clearTimeout(zoneName.t);zoneName.t=setTimeout(()=>el.style.opacity=0,1800)}

// ───────────────────────── viajes: ventana, animación y cambio de mapa ─────────────────────────
const PKIND=['zythos','p1','p2','p3'],planetImg=b=>planetCv(28,PKIND[b]).cv.toDataURL();
const chipR=(k,n)=>`<span class="chip"><img src="${resIcon(k)}" alt="" style="width:22px;height:22px;vertical-align:middle"> ${n!==undefined?n+' ':''}${esc(resName(k))}</span>`;
let TSEL={b:1,c:null};
function openTravel(){if(TRV)return;if(!EXP&&G.lvl<BLV[1]){sfx('err');toast(u('tripLock'));return}
 if(EXP){const h=Object.entries(G.exp.hold),n=h.reduce((a,b)=>a+b[1],0);
  openModal(`<h2>${u('expAt')} ${u('planet')[EXP.b]}</h2><div class="story"><div class="pic"><img src="${planetImg(EXP.b)}" alt=""></div><div style="flex:1"><h3>${u('pod')} · ${n}/${MAXH[G.pod||0]}</h3><div class="chips">${h.length?h.map(([k,n])=>chipR(k,n)).join(''):`<span class="mut">${u('podEmpty')}</span>`}</div><h3>${u('crew')}</h3><div class="chips">${vsOf(EXP).map(v=>`<span class="chip">${esc(v.name)} · ${u('st')[v.st]||''}</span>`).join('')}</div></div></div>
  <div class="row" style="justify-content:flex-end;margin-top:14px"><button data-a="see">${W.b?u('seeHome'):u('seePlanet')}</button><button class="gold" data-a="ret">${u('goBack')}</button></div>`,{see:()=>{closeModal();switchView(W.b?HOME:EXP)},ret:()=>{closeModal();goTravel(HOME)}});return}
 const vs=allV().filter(v=>!v.nw);if(BLV[TSEL.b]>G.lvl)TSEL.b=1;TSEL.c=(TSEL.c||[]).filter(id=>vs.some(v=>v.id===id));if(!TSEL.c.length)TSEL.c=[...vs].sort((a,b)=>b.sk.gather-a.sk.gather).slice(0,Math.max(1,Math.min(2,vs.length-1))).map(v=>v.id);
 const b=TSEL.b,n=TSEL.c.length,up=PODUP[(G.pod||0)+1],ok=tripOk(b,n),y=$('#mcard').scrollTop,upOk=up&&G.money>=up.money&&have(up.k)>=up.n;
 openModal(`<h2>${u('travelT')}</h2><p class="mut">${u('travelTip')}</p><div class="grid" style="grid-template-columns:repeat(3,1fr)">${[1,2,3].map(p=>{const lk=BLV[p]>G.lvl;return `<button class="it ${p===b&&!lk?'sel':''} ${lk?'lock':''}" data-a="p" data-v="${p}" ${lk?'disabled':''} style="align-items:center;text-align:center"><img src="${planetImg(p)}" alt="" style="width:88px;height:88px;object-fit:contain;image-rendering:pixelated"><span class="t"><b>${u('planet')[p]}</b></span><span class="mut">${lk?u('locked')+' '+BLV[p]:u('pdesc')[p]}</span></button>`}).join('')}</div>
 ${BLV[b]<=G.lvl?`<h3>${u('found')}</h3><div class="chips">${[CRY[b],'stone','wood',...wildM(b).map(m=>'m:'+m.id)].map(k=>chipR(k)).join('')}</div>`:''}
 <h3>${u('crew')} · ${n}/${CREW}</h3><div class="chips">${vs.map(v=>`<button class="sm ${TSEL.c.includes(v.id)?'gold':''}" data-a="c" data-v="${v.id}"><img src="${portrait(v)}" alt="" style="height:26px;vertical-align:middle"> ${esc(v.name)} · ${tr(JOBS.find(j=>j.id==='gather').name)} ${v.sk.gather}</button>`).join('')}</div>${n===vs.length?`<p class="mut">${u('allGo')}</p>`:''}
 <div class="row" style="justify-content:space-between;margin-top:14px"><span>${u('pod')}: ${MAXH[G.pod||0]} ${up?`<button class="sm" data-a="up" ${upOk?'':'disabled'}>${u('upTo')} ${MAXH[(G.pod||0)+1]} · ✦ ${up.money} + ${up.n} ${esc(resName(up.k))}</button>`:''}</span></div>
 <div class="row" style="justify-content:flex-end;margin-top:12px"><span class="cst"><span class="${have('food')>=TFOOD[b]*n?'':'no'}"><img src="${resIcon('food')}" alt="${esc(resName('food'))}">${TFOOD[b]*n}</span></span><button class="gold" data-a="go" ${ok?'':'disabled'}>${u('launch')}</button></div>`,
 {p:v=>{TSEL.b=+v;openTravel()},c:v=>{const i=TSEL.c.indexOf(+v);if(i>=0){if(TSEL.c.length>1)TSEL.c.splice(i,1)}else if(TSEL.c.length<CREW)TSEL.c.push(+v);openTravel()},
  up:()=>{if(!upOk)return;G.money-=up.money;addRes(up.k,-up.n);G.pod=(G.pod||0)+1;sfx('level');openTravel()},
  go:()=>{if(!startTrip(TSEL.b,TSEL.c))return;closeModal();goTravel(EXP)}});$('#mcard').scrollTop=y}
// cambia el mapa que se ve; el otro sigue funcionando
function switchView(w){if(w===VIEW||!w)return;VIEW.cam=[CAM.x,CAM.y];closeDrawer();SELV=SELO=null;FOLLOW=null;DRAG=null;use(w);VIEW=w;[CAM.x,CAM.y]=w.cam;FLOAT.length=0;DUST.length=0;
 resize();
 calcCap();renderInfo();renderBar();hud();zoneShown=-1}
// despegue, viaje y aterrizaje. Desde el pueblo, traer la expedición empieza ya en el espacio
function goTravel(to){closeDrawer();SELV=SELO=null;FOLLOW=null;renderInfo();$('#hud').classList.remove('on');TRV={to,b:to===HOME?0:to.b,ph:to===HOME&&VIEW===HOME?1:0,t:0,off:-1,z:ZOOM};mode='travel';ZOOM=0;resize();sfx('level');
 if(TRV.ph===0){CAM.x=(SHIPC.x+SHIPC.w/2)*TS;CAM.y=(SHIPC.y+1)*TS}}
function travelText(s){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='#3a2030';ctx.fillStyle='#F6F6F6';ctx.font='28px '+PF;ctx.textAlign='center';ctx.strokeText(s,VW/2,VH*.16);ctx.fillText(s,VW/2,VH*.16)}
function travelFrame(dt){const T=TRV,H=LH;T.t+=dt;
 const scene=off=>{const vs=VS;if(W.b){VS=[];drawWorld(T0,off)}else{T.off=off;drawWorld(T0,0)}VS=vs;present()};
 if(T.ph===0){const k=clamp(T.t/1.3,0,1);scene(1+k*k*(H*.9));if(k>=1){T.ph=1;T.t=0}}
 else if(T.ph===1){drawWarp(lc,LW,LH,dt*1.6,T0);const k=clamp(T.t/2.3,0,1);drawPlanet(lc,R0(LW*.72),R0(LH*.42),8+k*k*LH*.2,PKIND[T.b]);drawRocket(lc,LW*(.2+.22*k),LH*(.68-.1*k)+Math.sin(T0*5)*2,true,T0);present();travelText(u('heading')+' '+u('planet')[T.b]);
  if(k>=1){if(VIEW!==T.to)switchView(T.to);if(T.to===HOME)T.res=endTrip();T.ph=2;T.t=0;CAM.x=(SHIPC.x+SHIPC.w/2)*TS;CAM.y=(SHIPC.y+2)*TS}}
 else{const k=clamp(T.t/1.4,0,1),q=1-k;scene(1+q*q*(H*.9));if(k>=1){const res=T.res;ZOOM=T.z;TRV=null;resize();mode='world';$('#hud').classList.add('on');renderBar();hud();doSave(false);
  if(W.b)openDrawer('gather');
  if(res)queue({html:`<h2>${u('welcomeB')}</h2><p>${u('lootFrom')} ${u('planet')[res.b]}:</p><div class="chips">${res.loot.length?res.loot.map(([k,n])=>chipR(k,n)).join(''):`<span class="mut">${u('podNone')}</span>`}</div>`})}}}
let zoneShown=-1,lastSave=0;
function startWorld(land){setBar(false);setChat(false);chatTab='c';const old=loadWorld();mode=land?'landing':'world';landT=0;zoneShown=-1;lastSave=0;closeDrawer();SELV=SELO=null;renderInfo();show('none');document.body.classList.add('play');if(!land)$('#hud').classList.add('on');renderBar();setSpeed(1);hud();clockT();paintChat();
 if(old)queue({html:`<h2>${u('newT')}</h2>${[...(old===7?[]:[...(old>4?[]:old===4?u('newP4'):[...u('newP3'),...u('newP4')]),...(old===6?[]:u('newP5')),...u('newP6')]),...mt('news')].map(p=>`<p>${p}</p>`).join('')}`});
 else if(!land&&!G.intro&&!G.quest)owlIntro()}

// ───────────────────────── bucle ─────────────────────────
let last=performance.now(),T0=0,uiT=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;T0+=dt;lc.setTransform(LS,0,0,LS,0,0);
 if(mode==='title'||mode==='loading'){drawWarp(lc,LW,LH,dt,T0);present()}
 else if(mode==='intro'){introT+=dt;drawIntro(T0);present()}
 else if(mode==='landing'){landT+=dt;const k=clamp(landT/3.2,0,1),off=R0(Math.pow(1-k,3)*500),vs=VS;VS=[];drawWorld(T0,Math.max(off,landT<3.2?1:0));VS=vs;present();
  if(landT<3.2){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.lineWidth=4;ctx.strokeStyle='#3a2030';ctx.fillStyle='#F6F6F6';ctx.font='28px '+PF;ctx.textAlign='center';ctx.strokeText(L().landing,VW/2,VH*.16);ctx.fillText(L().landing,VW/2,VH*.16)}
  else if(landT>3.7){mode='world';$('#hud').classList.add('on');doSave(false);setTimeout(()=>{if(G&&!modalOpen){if(!G.intro)owlIntro();else openLibrary('guide')}},400)}}
 else if(mode==='travel'&&TRV)travelFrame(dt);
 else if(mode==='world'&&G){
  if(!modalOpen){for(let i=0;i<SPEED;i++)step(dt);const s=dt*LW*.8;if(!W.mk){if(K.w||K.arrowup){CAM.y-=s;FOLLOW=null}if(K.s||K.arrowdown){CAM.y+=s;FOLLOW=null}if(K.a||K.arrowleft){CAM.x-=s;FOLLOW=null}if(K.d||K.arrowright){CAM.x+=s;FOLLOW=null}}
   if(FOLLOW&&!W.mk){CAM.x+=(FOLLOW.x-CAM.x)*Math.min(1,dt*4);CAM.y+=(FOLLOW.y-CAM.y)*Math.min(1,dt*4)}}
  if(VIEW.mk&&!modalOpen){mkFrame(dt);if(VIEW.mk&&(FOLLOW||STA)){const [x,y]=mkCam(),f=Math.min(1,dt*6);CAM.x+=(x-CAM.x)*f;CAM.y+=(y-CAM.y)*f}}
  for(let i=FLOAT.length-1;i>=0;i--)if((FLOAT[i].l-=dt)<=0)FLOAT.splice(i,1);for(let i=DUST.length-1;i>=0;i--)if((DUST[i].l-=dt)<=0)DUST.splice(i,1);
  {const o=drawWorld(T0,0);present();drawLabels(o[0],o[1])}
  uiT+=dt;if(uiT>.25){uiT=0;if(hudDirty)hud();clockT();if(!STA)zoneName();if((SELV||SELO)&&!modalOpen)renderInfo();if(modalOpen)paintOwl()}
  lastSave+=dt;if(lastSave>60){lastSave=0;doSave(false)}}}
addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='world'&&G)doSave(false)});
addEventListener('pagehide',()=>{if(mode==='world'&&G){packWorld();G.saved=Date.now();try{localStorage.setItem('cosmoz_village'+slot,JSON.stringify(G))}catch(e){}}});
if(location.search.includes('debug'))window.__cz={say,newReq,lineFor,setChat,stepChat,rate,openNote,noteCard,beerPrice,openAch,initAch,achReady,putGold,unlocked,get GOLDN(){return GOLDN},get STA(){return STA},get CH(){return CH},openStation,closeStation,openStall,goStall,leaveMk,get MK(){return MK},deliver,newOrder,openClimate,openZone,placeZone,makePortal,goCh,openShip,vsOf,fitOf,demoAt,doSave,use,openTown,freeBeds,settled,openWelcome,settle,houseOf,arrivalOk,wholeMap,owlTalk,talkEnd,get talk(){return !!TALK},get PXS(){return PXS},startTrip,goTravel,switchView,openTravel,endTrip,get W(){return W},get EXP(){return EXP},get HOME(){return HOME},get mode(){return mode},allV,get G(){return G},get VS(){return VS},get OBJS(){return OBJS},get CUST(){return CUST},get FL(){return FL},place,canPlace,step,addRes,addXP,checkQuest,questNow,CAM,openBrew,openShop,openVillagers,openVillager,openLibrary,joinVillager,setZoom,packWorld,bfs,passable,total,get cap(){return CAPC},get modal(){return modalOpen},get Q(){return Q.length},closeModal,set speed(v){SPEED=v}};

// ───────────────────────── inicio ─────────────────────────
(async()=>{requestAnimationFrame(frame);try{await loadAll()}catch(e){console.error(e)}
 genStatic(0,waterHome,0);buildIcons();{const m=CHM.c9,c=mkCanvas(m.w,m.h);drawFrame(c.getContext('2d'),'c9',0,0,m.w/2,m.h);ICON.alien9=c.toDataURL()}barIcons();
 charURL.f=charPreview('c3',null,'none').toDataURL();charURL.m=charPreview('c1',null,'none').toDataURL();$('#loading').style.display='none';goTitle()})();
}
