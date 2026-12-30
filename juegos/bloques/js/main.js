// Arranque, cámara, controles (teclado, ratón y táctil) y bucle principal
'use strict';
let skyT=0,camInit=true,view=0,pMod=null,locked=false,noLock=false,VW=innerWidth,VH=innerHeight,rot=false,handM=null,handK=null,swT=0,crackM,selM,bob=0;
const keys={},ptr={l:false,r:false,rT:0},dig={k:null,t:0,s:0},look=new THREE.Vector3();
let tJoy=[0,0],tJump=false,tDown=false,tRun=false;
const digReset=()=>{dig.k=null;dig.t=0};
const swing=()=>{swT=1};
let lkF=0,lkT=0,lkG=false,unT=0;
// si el navegador no deja capturar el ratón (tras varios clics reales), se mira arrastrando
function lkFail(){const n=performance.now();if(!lkG||n-lkT<600||n-unT<1600)return;lkT=n;if(++lkF>=2){noLock=true;hintDrag()}}
function lock(g){if(isTouch||noLock)return;lkG=!!g;const c=$('#gl');c.focus({preventScroll:true});try{const p=c.requestPointerLock();if(p&&p.catch)p.catch(lkFail)}catch(e){lkFail()}}
function unlock(){if(document.pointerLockElement)document.exitPointerLock()}
let hd1=false;function hintDrag(){if(hd1||mode!=='play')return;hd1=true;toast(_('Arrastra con el ratón para mirar. Clic corto o mantenido para picar.','Drag the mouse to look. Click or hold to dig.'))}
document.addEventListener('pointerlockchange',()=>{const w=locked;locked=!!document.pointerLockElement;if(locked)lkF=0;else unT=performance.now();ptr.l=ptr.r=false;if(w&&!locked&&mode==='play'&&!UI)win('pause')});
document.addEventListener('pointerlockerror',lkFail);
function turnBy(dx,dy,k=.0024){P.yaw-=dx*k*S.sens;P.pitch=clamp(P.pitch-dy*k*S.sens,-1.55,1.55)}
// ───────── ratón ─────────
const gl=$('#gl');let drag=null;
gl.addEventListener('mousedown',e=>{if(isTouch||mode!=='play'||UI)return;e.preventDefault();audioOn();if(!locked&&!noLock){lock(true);return}if(noLock){drag={x:e.clientX,y:e.clientY,m:0};}if(e.button===0){ptr.l=true;leftClick()}else if(e.button===2){ptr.r=true;ptr.rT=.28;rightClick()}else if(e.button===1)pickBlock()});
addEventListener('mouseup',e=>{if(e.button===0)ptr.l=false;if(e.button===2)ptr.r=false;drag=null});
addEventListener('mousemove',e=>{if(CUR){const [x,y]=loc(e.clientX,e.clientY);$('#cur').style.transform=`translate(${x-20}px,${y-20}px)`}if(mode!=='play'||UI||isTouch)return;if(locked){if(Math.abs(e.movementX)<400)turnBy(e.movementX,e.movementY)}else if(noLock&&drag){turnBy(e.movementX,e.movementY,.005);drag.m+=Math.abs(e.movementX)+Math.abs(e.movementY);if(drag.m>14)digReset()}});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(mode==='play'&&!UI&&G)selSlot(G.sel+(e.deltaY>0?1:-1))},{passive:true});
// ───────── teclado ─────────
let spT=0;
addEventListener('keydown',e=>{const inp=/INPUT|TEXTAREA/.test(document.activeElement?.tagName)&&document.activeElement.type==='text';if(inp){if(e.key==='Enter'){if(UI?.n==='chat')ACT.chs();else if(UI?.n==='create')ACT.start()}if(e.key==='Escape'&&mode==='play')closeUI(true);return}
 if(e.code==='Escape'){if(UI){if(!['create','intro','slots','set'].includes(UI.n)||mode==='play')ACT.close()}else if(mode==='play')win('pause');return}
 if(UI){if(UI.n==='intro'&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();ACT.nx();return}if(mode==='play'&&((e.code==='KeyE'&&!['pause'].includes(UI.n))||(e.code==='KeyB'&&UI.n==='lib'))){e.preventDefault();closeUI(true)}return}
 if(mode!=='play')return;if(['Space','ArrowUp','ArrowDown','Tab','KeyF'].includes(e.code))e.preventDefault();if(e.repeat)return;keys[e.code]=true;
 if(/^Digit[1-9]$/.test(e.code))selSlot(+e.code[5]-1);
 else if(e.code==='KeyE')win('inv');else if(e.code==='KeyB')win('lib');else if(e.code==='KeyT'){e.preventDefault();win('chat');setTimeout(()=>$('#chi')?.focus(),30)}
 else if(e.code==='KeyM')nextMap();else if(e.code==='KeyV')view=(view+1)%3;else if(e.code==='KeyF'){if(cre())P.fly=!P.fly}
 else if(e.code==='KeyQ')tossHeld();else if(e.code==='Space')jumpTap()});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;ptr.l=ptr.r=tHit=false});
function jumpTap(){const n=performance.now();if(cre()&&n-spT<300)P.fly=!P.fly;spT=n}
function tossHeld(){const s=held();if(!s)return;const n=1;s[1]-=n;if(!s[1])G.inv[G.sel]=null;hotbar();const d=dirV();drop(s[0],n,P.x+d.x*.5,P.y+1.4,P.z+d.z*.5,[d.x*6,d.y*6+2,d.z*6])}
function pickBlock(){const h=target();if(h&&cre()){const k=BL[h.b].key,i=G.inv.findIndex((s,i)=>i<9&&s&&s[0]===k);if(i>=0)selSlot(i);else if(ITEMS[k]){G.inv[G.sel]=[k,64];selSlot(G.sel)}}}
// ───────── táctil ─────────
const loc=(x,y)=>rot?[y,innerWidth-x]:[x,y];
const tc={};let tLook=null;
{
 gl.addEventListener('touchstart',e=>{if(!isTouch)return;e.preventDefault();audioOn();if(mode!=='play'||UI)return;for(const t of e.changedTouches){const [x,y]=loc(t.clientX,t.clientY);if(!tLook)tLook={id:t.identifier,x,y,x0:x,y0:y,t:performance.now(),m:false}}},{passive:false});
 gl.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(tLook&&t.identifier===tLook.id){const [x,y]=loc(t.clientX,t.clientY);if(mode==='play'&&!UI)turnBy(x-tLook.x,y-tLook.y,.0062);tLook.x=x;tLook.y=y;if(!ptr.l&&Math.hypot(x-tLook.x0,y-tLook.y0)>12)tLook.m=true}},{passive:false});
 const end=e=>{for(const t of e.changedTouches)if(tLook&&t.identifier===tLook.id){const s=tLook;tLook=null;if(ptr.l)ptr.l=false;else if(!s.m&&performance.now()-s.t<280&&mode==='play'&&!UI)rightClick(true)}};gl.addEventListener('touchend',end);gl.addEventListener('touchcancel',end);
 const J=$('#joy');J.style.pointerEvents='auto';let jid=null;const jm=t=>{const r=J.getBoundingClientRect(),[cx,cy]=loc(r.left+r.width/2,r.top+r.height/2),[x,y]=loc(t.clientX,t.clientY);let a=(x-cx)/50,b=(y-cy)/50;const d=Math.hypot(a,b);if(d>1){a/=d;b/=d}tJoy=[a,b];J.firstElementChild.style.transform=`translate(${a*36}px,${b*36}px)`};
 J.addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];jid=t.identifier;jm(t)},{passive:false});J.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===jid)jm(t)},{passive:false});const je=e=>{for(const t of e.changedTouches)if(t.identifier===jid){jid=null;tJoy=[0,0];J.firstElementChild.style.transform=''}};J.addEventListener('touchend',je);J.addEventListener('touchcancel',je);
 // cada botón responde a su propio dedo; con 'look', deslizar el dedo sobre el botón también gira la vista
 const hold=(q,on,off,look)=>{const b=$(q);let id=null,lx=0,ly=0;b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();audioOn();const t=e.changedTouches[0];id=t.identifier;[lx,ly]=loc(t.clientX,t.clientY);b.classList.add('dn');if(mode==='play'&&!UI)on()},{passive:false});
  if(look)b.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===id&&mode==='play'&&!UI){const [x,y]=loc(t.clientX,t.clientY);turnBy(x-lx,y-ly,.0062);lx=x;ly=y}},{passive:false});
  const end=e=>{for(const t of e.changedTouches)if(t.identifier===id){id=null;b.classList.remove('dn');off&&off()}};b.addEventListener('touchend',e=>{e.preventDefault();end(e)});b.addEventListener('touchcancel',end)};
 hold('#tJump',()=>{tJump=true;jumpTap()},()=>tJump=false,1);hold('#tDown',()=>tDown=true,()=>tDown=false);
 hold('#tHit',()=>{tHit=true;punch()},()=>{tHit=ptr.l=false},1);hold('#tUse',()=>{rightClick();ptr.r=true;ptr.rT=.4},()=>ptr.r=false,1);
 hold('#tRun',()=>{tRun=!tRun;tchUpd()});hold('#tFly',()=>{if(cre()){P.fly=!P.fly;tchUpd()}});hold('#tCam',()=>view=(view+1)%3);hold('#tDrop',tossHeld);hold('#tInv',()=>win('inv'));hold('#tPause',()=>win('pause'))}
let tFl=null;
function tchUpd(){tFl=P&&P.fly;$('#tRun').classList.toggle('act',tRun);const c=!!G&&cre();$('#tFly').style.display=c?'':'none';$('#tFly').classList.toggle('act',!!tFl);$('#tDown').style.display=c&&tFl?'':'none';$('#tJump').textContent=tFl?_('Subir','Up'):_('Salto','Jump')}
// S.tc: 0 automático, 1 siempre, 2 nunca
function setTouch(v){v=S.tc?S.tc===1:v;if(!v){tJoy=[0,0];tJump=tDown=tHit=tRun=false}const ch=v!==isTouch;isTouch=v;document.documentElement.classList.toggle('touch',v);if(ch){if(v&&document.pointerLockElement)document.exitPointerLock();ptr.l=ptr.r=false;if(R)size();labels()}}
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!isTouch)setTouch(true);else if(e.pointerType==='mouse'&&isTouch&&!/[?&]touch/.test(location.search))setTouch(false)},true);
// ───────── clics en la interfaz ─────────
document.addEventListener('click',e=>{const h=e.target.closest('#hot .slot');if(h){if(isTouch&&+h.dataset.i===G.sel&&held()&&item(held()[0]).food)eat();else selSlot(+h.dataset.i);return}
 const s=e.target.closest('#ui .slot');if(s){const [x,y]=loc(e.clientX,e.clientY);$('#cur').style.transform=`translate(${x-20}px,${y-20}px)`;const g=s.parentElement.dataset.g;if(g)slotClick(g,+s.dataset.i,false,e.shiftKey);return}
 const b=e.target.closest('[data-a]');if(b&&!b.disabled&&ACT[b.dataset.a]){if(b.dataset.a!=='obj')sfx('ui');ACT[b.dataset.a](b.dataset.v,e,b);return}
 if(e.target.id==='ui'&&CUR){drop(CUR[0],CUR[1],P.x,P.y+1.2,P.z,[-Math.sin(P.yaw)*4,2,-Math.cos(P.yaw)*4]);CUR=null;curD()}});
document.addEventListener('mousedown',e=>{const s=e.target.closest('#ui .slot');if(s&&e.button===2)slotClick(s.parentElement.dataset.g,+s.dataset.i,true)});
document.addEventListener('mouseover',e=>{const s=e.target.closest('.slot'),t=$('#tipI');if(s&&t){const i=s.querySelector('img');if(i)t.textContent=i.alt}});
document.addEventListener('input',e=>{const t=e.target,k=t.dataset.i;if(k==='temp'){UI.temp=+t.value;$('#tv').textContent=t.value;if(UI.m&&UI.h&&$('#est')){const b=BEER[UI.m+'_'+UI.h];$('#est').innerHTML=estH(b,rate(b,UI.temp,UI.eq))}}else if(k==='clim'){G.clim[t.dataset.k]=+t.value;$('#cv'+t.dataset.k).textContent=t.value;$('#fits').innerHTML=fitsH()}else if(k==='set'){S[t.dataset.k]=+t.value;$('#sv'+t.dataset.k).textContent=SETF[t.dataset.k][4](t.value);vol();saveCfg()}});
// ───────── acciones ─────────
const dirV=()=>new THREE.Vector3(-Math.sin(P.yaw)*Math.cos(P.pitch),Math.sin(P.pitch),-Math.cos(P.yaw)*Math.cos(P.pitch));
const eye=()=>new THREE.Vector3(P.x,P.y+1.62,P.z);
const target=()=>raycast(eye(),dirV(),cre()?6.5:4.8);
function entAt(max,all){const o=eye(),d=dirV();let b=null;for(const e of ents){if(e.t==='drop'&&!all)continue;const r=(e.w||.6)/2+.12,lo=[e.x-r,e.y,e.z-r],hi=[e.x+r,e.y+e.h+(e.t==='npc'?.4:.1),e.z+r],O=[o.x,o.y,o.z],D=[d.x,d.y,d.z];let a=0,c=max;for(let i=0;i<3&&a<=c;i++){let u=(lo[i]-O[i])/D[i],v=(hi[i]-O[i])/D[i];if(u>v)[u,v]=[v,u];a=Math.max(a,u);c=Math.min(c,v)}if(a<=c&&(!b||a<b.d))b={e,d:a}}return b}
function aim(){const h=target(),e=entAt(4.2);return e&&(!h||e.d<h.t||KIND[h.b]===2)?{e:e.e}:{h}}
// para golpear: lo que se apunta o, si un gorgojo está encima, el más cercano al frente
function foe(a){if(a.e&&a.e.t!=='npc')return a.e;const s=Math.sin(P.yaw),c=Math.cos(P.yaw);let b=null,m=2;for(const e of ents){if(e.t!=='mob'||e.dead||Math.abs(e.y-P.y)>1.4)continue;const x=e.x-P.x,z=e.z-P.z,d=Math.hypot(x,z);if(d<m&&(d<.7||(-s*x-c*z)/d>.35)){m=d;b=e}}return b||a.e}
function leftClick(){const a=aim();a.e=foe(a);digReset();if(a.e){attack(a.e);ptr.l=false}else{swing();sfx('punch')}}
// botón táctil: golpea lo que esté al frente y sigue mientras se mantiene
let tHit=false,tHitT=0;
function punch(){tHitT=.45;const a=aim();a.e=foe(a);if(a.e){ptr.l=false;attack(a.e)}else if(a.h){if(!ptr.l){ptr.l=true;digReset()}}else{ptr.l=false;swing();sfx('punch')}}
function eat(){const s=held(),f=s&&item(s[0]).food;if(!f)return false;if(G.fd>=20&&G.hp>=20&&!cre())return false;G.fd=Math.min(20,G.fd+f);G.hp=Math.min(20,G.hp+1);useHeld();sfx('eat');swing();hud();return true}
function rightClick(tap){const {e,h}=aim();if(e){useEnt(e);swing();return}const s=held(),i=s&&item(s[0]);
 if(h){const o=BL[h.b],{x,y,z}=h,k=tk(x,y,z);
  if(o.use&&!(keys.ShiftLeft&&s&&i.block)){ptr.r=false;swing();
   if(o.use==='table')win('inv');else if(o.use==='ship')win('ship');else if(o.use==='climate')win('climate');else if(o.use==='exit')travel('zythos',[.5,GY+1.05,-6.5,Math.PI]);
   else if(o.use==='chest'){G.te[k]=G.te[k]||{inv:Array(27).fill(null)};win('chest',{k});sfx('door')}
   else if(o.use==='furnace'){G.te[k]=G.te[k]||{n:0};win('furnace',{k})}
   else if(o.use==='brew'){G.te[k]=G.te[k]||{};win('brew',{k,eq:+o.key[4]})}
   else if(o.use==='bed'){const [d,hd]=o.bed;sleep(x,y,z)}
   else if(o.use==='door'){const [a,op,up]=o.door,y0=up?y-1:y;if(op&&P.x+.3>x&&P.x-.3<x+1&&P.z+.3>z&&P.z-.3<z+1)return;W.set(x,y0,z,ID['door'+a+(1-op)+'0']);W.set(x,y0+1,z,ID['door'+a+(1-op)+'1']);sfx('door')}
   return}
  if(o.crop&&o.crop[1]===3){const c=G.crops[k]&&{...G.crops[k]};breakBlock(x,y,z,h.b);swing();return}
  if(i&&i.tool==='hoe'){if(/(grass|dirt)$/.test(o.key)){const up=W.get(x,y+1,z);if(up&&KIND[up]===2&&!BL[up].crop)W.set(x,y+1,z,0);if(SOLID[W.get(x,y+1,z)])return;let wet=G.dim==='camara';for(let a=-4;a<=4&&!wet;a++)for(let b=-4;b<=4&&!wet;b++)for(let c=-1;c<=0;c++)if(LIQ[W.get(x+a,y+c,z+b)])wet=true;W.set(x,y,z,wet?ID.farmw:ID.farm);sfx('dig','shovel');swing();puff(x,y+.6,z,h.b,8);bump('hoe')}return}
  if(i&&i.plant){let fy=y;if(o.key!=='farm'&&o.key!=='farmw'){const u=W.get(x,y-1,z);if((u===ID.farm||u===ID.farmw)&&KIND[h.b]===2&&!o.crop){W.set(x,y,z,0);fy=y-1}else fy=-1}if(fy>=0&&!W.get(x,fy+1,z)){plant(x,fy+1,z,s[0]);return}if(fy<0&&!i.food){toast(_('Siembra sobre tierra arada.','Plant on farmland.'));return}}
  if(s&&placeAt(h))return}
 if(i&&i.food){if(eat())return}
 if(tap&&h){const o=BL[h.b];if(o.k==='cross'){breakBlock(h.x,h.y,h.z,h.b);swing()}}}
function hintFor({e,h}){const s=held(),i=s&&item(s[0]),cl=isTouch?_('Toca','Tap'):_('Clic derecho','Right click');if(e){if(e.t==='npc')return cl+': '+(e.cust?_('atender','serve'):_('hablar','talk'));if(e.t==='critter')return cl+': '+_('acariciar','pet');return (isTouch?_('Golpe','Hit'):_('Clic izquierdo','Left click'))+': '+_('pegar','attack')}if(!h)return '';const o=BL[h.b];
 if(o.use)return cl+': '+({table:_('fabricar','craft'),ship:_('entrar a la nave','board the ship'),climate:_('ajustar el clima','set the climate'),exit:_('salir','leave'),chest:_('abrir','open'),furnace:_('usar el horno','use the furnace'),brew:_('elaborar cerveza','brew beer'),bed:isNight()?_('dormir','sleep'):_('despertar aquí','wake up here'),door:_('abrir o cerrar','open or close')})[o.use];
 if(o.crop){const c=G.crops[tk(h.x,h.y,h.z)];return cropName(o.crop[0])+(c?c.g>=1?' · '+cl+': '+_('cosechar','harvest'):' '+Math.floor(c.g*100)+'%':'')}
 if(o.key==='farm'||o.key==='farmw')return i&&i.plant?cl+': '+_('sembrar','plant'):'';if(i&&i.tool==='hoe'&&/(grass|dirt)$/.test(o.key))return cl+': '+_('arar','till');
 if(ptr.l&&o.tier&&!canDrop(h.b))return _('Necesitas ','You need a ')+tr(TIERS[o.tier-1][1]).toLowerCase().replace(/^/,_('un pico ',''))+_('',' pickaxe');return ''}
// ───────── jugador ─────────
function mkPlayer(){if(pMod)scene.remove(pMod);const s=SUITS.find(q=>q.id===G.suit);const lk=playerLook(G.g,s&&s.tint);pMod=makeModel('human',lk);pMod.scale.setScalar(.98);scene.add(pMod);handM&&handC2();}
function handC2(){handK=null}
function updPlayer(dt){let f=0,r=0;if(!UI){f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-tJoy[1];r=(keys.KeyD?1:0)-(keys.KeyA?1:0)+tJoy[0];if(keys.ArrowLeft)P.yaw+=dt*2.2;if(keys.ArrowRight)P.yaw-=dt*2.2}
 const m=Math.hypot(f,r);if(m>1){f/=m;r/=m}const jp=!UI&&(keys.Space||tJump),dn=!UI&&(keys.ShiftLeft||tDown),run=(keys.ShiftLeft&&!P.fly)||keys.ControlLeft||(isTouch&&(-tJoy[1]>.93||tRun&&f>.2));const liq=inLiq(P,.5),lk=liq&&BL[liq].key;
 const sp=P.fly?(run||keys.ControlLeft?18:10):liq?3:(run&&f>0&&G.fd>2?6.6:4.5),s=Math.sin(P.yaw),c=Math.cos(P.yaw),tx=(-s*f+c*r)*sp,tz=(-c*f-s*r)*sp,ac=P.fly?8:P.gr?14:liq?6:5;P.vx=lerp(P.vx,tx,Math.min(1,ac*dt));P.vz=lerp(P.vz,tz,Math.min(1,ac*dt));if(Math.abs(P.vx)<.01)P.vx=0;if(Math.abs(P.vz)<.01)P.vz=0;
 if(P.fly){P.vy=lerp(P.vy,(jp?9:0)-(dn?9:0),Math.min(1,10*dt));P.fall=P.y}
 else if(liq){P.vy=lerp(P.vy,jp?4.4:-1.6,Math.min(1,5*dt));if(jp&&P.bump)P.vy=5.5;P.fall=P.y;if(!P.wet){sfx('splash');P.wet=true}}
 else{if(P.wet&&!inLiq(P,-.1))P.wet=false;const bq=W.bio&&W.bio(Math.floor(P.x),Math.floor(P.z)),gv=bq&&bq.b.g&&bq.w>.15?bq.b.g:1;P.gv=gv;P.vy-=27*gv*dt;if(jp&&P.gr){P.vy=8.6;P.gr=false;sfx('jump')}else if(P.gr&&P.bump&&m>.3&&isTouch)P.vy=8.6}
 P.vy=Math.max(P.vy,-48);if(P.fly)P.gr=false;const was=P.gr,oy=P.y;moveE(P,dt,.56);if(oy>P.fall||P.vy>0)P.fall=Math.max(P.fall,P.y);
 if(P.gr){if(!was){const d=(P.fall-P.y)*(P.gv||1);if(d>4.2)hurt(Math.floor(d-3.2));if(d>.8)sfx('step')}P.fall=P.y;if(P.fly)P.fly=false}
 const hv=Math.hypot(P.vx,P.vz);P.st=(P.st||0)+hv*dt*(P.gr?1:0);if(P.st>2.1){P.st=0;sfx('step')}bob+=hv*dt*(P.gr?1:0);
 if(P.inv>0)P.inv-=dt;if(lk==='lava'){P.bt=(P.bt||0)-dt;if(P.bt<=0){P.bt=.7;hurt(3)}}
 if(P.y<-6||(W.d.space&&P.y<15)){const s2=G.dim==='zythos'&&G.spawn||spawnOf(G.dim);hurt(2);tp(...s2)}
 // hambre y vida
 if(!cre()){G.fd=Math.max(0,G.fd-dt*(hv>5?.045:.022));P.hT=(P.hT||0)+dt;if(P.hT>4){P.hT=0;const a=G.hp;if(G.fd>12&&G.hp<20)G.hp++;else if(G.fd<=0&&G.hp>4)G.hp--;hud()}}
 // portal
 const b=BL[W.get(Math.floor(P.x),Math.floor(P.y+.9),Math.floor(P.z))];if(b.portal&&!UI&&mode==='play')travel(G.dim==='base'?'zythos':'base',G.dim==='base'?[PX+.5,GY+1.05,PZ+3,Math.PI]:null)}
function updDig(dt){const h=ptr.l&&!UI?target():null;if(!h||BL[h.b].h<0){dig.k=null;dig.t=0;crackM.visible=false;return}const k=h.x+','+h.y+','+h.z;if(dig.k!==k){dig.k=k;dig.t=0;dig.s=0}const T2=digTime(h.b);dig.t+=dt;dig.s-=dt;if(dig.s<=0){dig.s=.24;swing();sfx('dig',BL[h.b].tool);if(T2>.3)puff(h.x,h.y,h.z,h.b,3)}
 if(dig.t>=T2){breakBlock(h.x,h.y,h.z,h.b);dig.k=null;dig.t=cre()?-.1:0;crackM.visible=false;return}
 const q=KIND[h.b]===2?null:clamp(dig.t/T2*5|0,0,4);if(q!==null){crackM.visible=true;crackM.position.set(h.x+.5,h.y+.5,h.z+.5);crackM.material=crackM.userData.m[q];const bx=h.box||[0,0,0,1,1,1];crackM.scale.set(1.004,1.004,1.004)}}
// ───────── mano ─────────
const handG=new THREE.Group();handS.add(handG);
function updHand(dt){const s=held(),k=(s?s[0]:'')+G.suit+G.g;if(k!==handK){handK=k;handG.clear();if(s){handM=itemMesh(s[0]);const i=item(s[0]);if(handM.userData.flat){handM.scale.setScalar(i.tool?.92:.5);handM.rotation.set(0,-1.15,i.tool?.25:0);handM.position.set(0,.14,0)}else{handM.scale.setScalar(.46);handM.rotation.set(.1,.72,0)}}else{const lk=SUITS.find(q=>q.id===G.suit);const g=boxGeo([[0,-6,0,4,12,4,lk&&lk.tint||'#f4f1ea'],[0,6,0,3.8,3,3.8,'#d9d4c8'],[0,3.6,0,4.2,1.2,4.2,'#c98d3c']]);handM=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true}));handM.rotation.set(-1.15,0,.35);handM.position.set(.05,-.05,0)}handG.add(handM)}
 swT=Math.max(0,swT-dt*4.2);const a=Math.sin((1-swT)*Math.PI)*(swT>0?1:0),b=Math.sin(bob*1.7)*.02;handG.scale.setScalar(s?1:.8);const X=.66*Math.min(1.25,Math.max(.62,cam.aspect/1.6));if(s){handG.position.set(X-a*.3,-.5+b+a*.12,-1.05-a*.25);handG.rotation.set(-a*1.25,a*.4,a*.25)}else{/* puño: sale directo hacia el centro */handG.position.set(X-a*.42,-.5+b+a*.26,-1.05-a*.55);handG.rotation.set(a*.25,a*.5,-a*.15)}const l=P.lit||1;handM.material.color.setScalar(l)}
// ───────── cielo y luz ─────────
const c1=new THREE.Color(),c2=new THREE.Color();
const c3=new THREE.Color(),SQ=new THREE.Quaternion();let bioN=null,shT2=9;
function updSky(dt){const d=W.d;if(d.cyc&&mode==='play'){const p=G.time;G.time+=dt/DAYLEN;if(G.time>=1){G.time-=1;dawn()}}
 const sn=Math.sin(G.time*2*Math.PI),day=d.cyc?sm((sn+.22)/.5):d.day,Q=W.bio?W.bio(Math.floor(P.x),Math.floor(P.z)):null,B=Q&&Q.b;
 // sol, o luna de noche
 SKY.orb.rotation.set(.35,0,G.time*2*Math.PI);SKY.orb.updateMatrixWorld();const D=U.sunD.value,SC=U.sunC.value;
 if(d.cyc){D.set(1,0,0).applyQuaternion(SKY.orb.quaternion);const low=clamp(1-Math.max(0,sn)*2.6,0,1),up=sm((sn+.02)/.2);FX.sunUp=up;SC.set('#ffe9c4').lerp(c2.set('#ff9a52'),low*.85).multiplyScalar(.74*up);if(sn<-.02){D.negate();SC.set('#7f9cf0').multiplyScalar(.2*sm((-sn-.02)/.2))}}
 else if(!d.room){D.set(-.45,.72,-.53).normalize();SC.set('#b08cff').multiplyScalar(.42);FX.sunUp=0}else SC.setScalar(0);
 U.day.value=d.cyc?lerp(.27,.7,day):d.room?d.day:.5;U.amb.value=G.dim==='camara'?.24+(G.clim.l-8)*.03:d.room?.3:G.dim==='umbra'?.1:.05;
 const nt=d.night||d.sky;c1.set(nt[0]).lerp(c2.set(d.sky[0]),day);const u=SKY.dome.material.uniforms;U.skA.value.copy(u.a.value.copy(c1));c1.set(nt[1]).lerp(c2.set(d.sky[1]),day);const dusk=d.cyc?clamp(1-Math.abs(sn-.02)*3.4,0,1):0;if(dusk)c1.lerp(c2.set('#ff9f6e'),dusk*.55);
 // cada bioma tiñe el aire
 const k=Math.min(1,dt*1.2);c3.copy(c1);if(B&&B.tint)c3.lerp(c2.set(B.tint).multiplyScalar(lerp(.32,1,day)),.42*Q.w);if(!FX.bt)FX.bt=c3.clone();FX.bt.lerp(c3,camInit?1:k);c1.copy(FX.bt);U.skB.value.copy(u.b.value.copy(c1));
 u.sc.value.copy(SC).multiplyScalar(d.cyc?1:.3);u.neb.value=d.space?1:G.dim==='umbra'?.95:d.room?0:S.q>0?lerp(.8,0,sm(day*1.6)):0;u.rot.value.setFromMatrix4(SKY.orb.matrixWorld).transpose();
 const cb=W.get(Math.floor(cam.position.x),Math.floor(cam.position.y),Math.floor(cam.position.z)),uw=LIQ[cb]&&cb;const L=$('#liq');if(uw){const m=avgCol(FT[uw*6]);U.fogC.value.setRGB(m[0]*.7,m[1]*.7,m[2]*.7);U.fogN.value=1;U.fogF.value=18;L.style.display='block';L.style.background=`rgba(${m.map(v=>v*255|0)},.35)`}else{L.style.display='none';U.fogC.value.copy(c1);const r=(d.room?8:S.dist)*16;U.fogN.value=d.room?200:r*.5;U.fogF.value=d.room?400:r*.98}
 scene.fog.color.copy(U.fogC.value);scene.fog.near=U.fogN.value;scene.fog.far=U.fogF.value;
 U.skyC.value.set(d.cyc?'#eaf2ff':'#ffffff').lerp(c2.set(d.cyc?'#8fa6ff':G.dim==='umbra'?'#c9a8ff':'#ffffff'),d.cyc?1-day:G.dim==='umbra'?.6:0);
 SKY.stars.material.opacity=d.space?1:d.cyc?1-day:G.dim==='umbra'?.9:0;SKY.sun.visible=!!d.cyc;SKY.sun.material.uniforms.c.value.set('#fff0b8').lerp(c2.set('#ffb070'),dusk);SKY.moons.visible=!d.room;SKY.zy.visible=!!d.space;SKY.giant.visible=!d.room;SKY.giant.material.opacity=lerp(1,.5,day);
 // estrella fugaz de vez en cuando
 shT2-=dt;const sh=SKY.shoot;if(shT2<-.7){shT2=5+Math.random()*9;const a=Math.random()*7;sh.userData.p=[Math.cos(a)*300,150+Math.random()*90,Math.sin(a)*300,(Math.random()-.5)*380]}if(shT2<0&&sh.userData.p&&(day<.4||!d.cyc)&&!d.room){const q=-shT2/.7,[x,y,z,v]=sh.userData.p,l=Math.hypot(x,z);sh.position.set(x+(-z/l)*v*q,y-q*70,z+(x/l)*v*q);sh.lookAt(0,0,0);sh.rotateZ(Math.atan2(-70,-v));sh.material.opacity=Math.sin(q*Math.PI)*.9}else sh.material.opacity=0;
 // nubes y motas
 const cl=FX.clouds,per=CLN*CLS,dr=performance.now()/1000*1.1;cl.visible=!d.room&&G.dim!=='umbra';if(cl.visible){const w=v=>((v%per)+per)%per;cl.position.set(cam.position.x-w(cam.position.x-dr),86,cam.position.z-w(cam.position.z));cl.material.uniforms.c.value.set('#ffffff').lerp(c2.set(G.dim==='rubra'?'#e8a58a':G.dim==='aurea'?'#ffe9c0':'#ffffff'),.6).multiplyScalar(lerp(.2,.97,day)).lerp(c2.set('#ff9a72'),dusk*.45);cl.material.uniforms.op.value=lerp(.45,.9,day)}
 const mo=FX.motes.material.uniforms;FX.motes.visible=!!B&&S.q>0;if(B){mo.c.value.lerp(c2.set(B.mo[0]),k);mo.n.value=lerp(mo.n.value,B.mo[1]*lerp(1,.6,day),k);mo.px.value=R.domElement.height}
 if(shipM)shipM.userData.mat.color.setScalar(clamp(U.day.value*1.5+.12,.25,1))}
// ───────── criaturas que aparecen ─────────
let spwT=3,custT=6;
function spawns(dt){spwT-=dt;if(spwT<=0){spwT=2.5;if(!W.d.room){const cr=ents.filter(e=>e.t==='critter').length,mb=ents.filter(e=>e.t==='mob').length,a=Math.random()*7,r=18+Math.random()*16,x=Math.floor(P.x+Math.sin(a)*r),z=Math.floor(P.z+Math.cos(a)*r);if(W.loaded(x,z)){let y=CH-2;while(y>1&&!SOLID[W.get(x,y,z)])y--;const g=BL[W.get(x,y,z)].key,ok=/grass$|^moon$|^basalt$/.test(g);if(ok&&cr<6&&Math.random()<.6)addEnt({t:'critter',m:makeModel('espumin',{c:{zythos:({oro:'#ffe08a',coral:'#f29a86',estelar:'#a98cff',luna:'#d5dcf0',cristal:'#8ceee0',nebulosa:'#ffa8e0',meteoro:'#ff9a5a'})[W.bio(x,z).b.id]||'#f4c766',aurea:'#fff0c4',rubra:'#e8705a',umbra:'#9a7bf0'}[G.dim]}),x:x+.5,y:y+1.05,z:z+.5,w:.55,h:.7});
   if(ok&&G.dim==='zythos'&&isNight()&&!S.calm&&!cre()&&mb<4&&G.q>0&&Math.hypot(x,z+4)>16){let lit=false;for(let i=-7;i<=7&&!lit;i++)for(let j=-3;j<=4&&!lit;j++)for(let k=-7;k<=7;k++)if(LIGHT[W.get(x+i,y+j,z+k)]>8){lit=true;break}if(!lit)addEnt({t:'mob',m:makeModel('gorgojo'),x:x+.5,y:y+1.05,z:z+.5,w:.7,h:.75,hp:7})}}}}
 if(G.dim==='base'){custT-=dt;if(custT<=0){custT=7+Math.random()*6;customer()}}}
// ───────── bucle ─────────
let mapT=0,lookT=0,last=0,sT=0,gT=0,iT=0,fpsA=0;
function frame(t){requestAnimationFrame(frame);const raw=(t-last)/1000||.016,dt=Math.min(.05,raw);last=t;autoQ(raw);if(mode==='menu'||mode==='load'&&!W){menuSky(dt);return}if(!W||!P||!pMod||!G)return;
 U.t.value=t/1000;const paused=UI&&['pause','set','chat','lib','level','newbeer','end'].includes(UI.n);
 if(mode==='play'){stream();if(!paused){G.play+=dt;
   if(tLook&&!tLook.m&&!ptr.l&&t-tLook.t>280){const a=aim();if(a.e){attack(a.e);tLook.m=true}else{ptr.l=true;digReset()}}
   if(P.fly!==tFl)tchUpd();if(tHit&&!UI&&(tHitT-=dt)<=0)punch();
   if(ptr.r&&!UI){ptr.rT-=dt;if(ptr.rT<=0){ptr.rT=.22;const s=held(),a=aim();if(s&&!a.e&&a.h&&!BL[a.h.b].use)rightClick()}}
   updPlayer(dt);updDig(dt);updEnts(dt);spawns(dt);gT+=dt;if(gT>.5){growAll(gT);machines(gT);gT=0;if(UI){const e=G.te[UI.k];const f=$('#fb'),b=$('#bb');if(f&&e)f.style.width=(1-e.t/5)*100+'%';if(b&&e)b.style.width=(1-e.t/e.T)*100+'%'}}}
  updParts(dt);mapT+=raw;if(mapT>.2){mapT=0;drawMap()}lookT+=raw;if(lookT>.12){lookT=0;updLook()}sT+=dt;if(sT>40){sT=0;save()}iT+=dt;if(iT>.25){iT=0;infoH();P.lit=lightAt(P.x,P.y+1,P.z);const h=UI?'':!isTouch&&!locked&&!noLock?_('Haz clic para jugar','Click to play'):hintFor(aim());const H=$('#hint');if(H.textContent!==h)H.textContent=h}}
 const s=held(),hl=s&&item(s[0]).block?LIGHT[item(s[0]).block]:0;U.hand.value=lerp(U.hand.value,hl>10?.92:0,.2);U.hp.value.set(P.x,P.y+1,P.z);
 // cámara
 const e=eye(),d=dirV(),bb=P.gr&&view===0?Math.sin(bob*1.7)*.035:0;P.ey=camInit?e.y:lerp(P.ey,e.y,Math.min(1,dt*22));camInit=false;if(Math.abs(P.ey-e.y)>1.2)P.ey=e.y;cam.position.set(e.x,P.ey+Math.abs(bb),e.z);
 if(view){const v=view===1?d.clone().negate():d.clone(),q=raycast(e,v,4);cam.position.copy(e).addScaledVector(v,q?Math.max(.4,q.t-.25):4);cam.lookAt(e)}else{cam.rotation.set(P.pitch,P.yaw,0,'YXZ')}
 const run=Math.hypot(P.vx,P.vz)>5.5&&!P.fly?6:0,fv=72+run;if(Math.abs(cam.fov-fv)>.1){cam.fov=lerp(cam.fov,fv,.15);cam.updateProjectionMatrix()}
 pMod.visible=view>0;if(view){pMod.position.set(P.x,P.y,P.z);pMod.rotation.y=P.yaw+Math.PI;animModel(pMod,dt,Math.hypot(P.vx,P.vz));if(swT>0)pMod.userData.aR.rotation.x=-Math.sin(swT*Math.PI)*1.6;pMod.userData.mat.color.setScalar(P.lit||1)}
 updSky(dt);const h=!UI&&target();selM.visible=!!h&&BL[h.b].h>=0;if(selM.visible){const b=h.box||[0,0,0,1,1,1];selM.position.set(h.x+(b[0]+b[3])/2,h.y+(b[1]+b[4])/2,h.z+(b[2]+b[5])/2);selM.scale.set(b[3]-b[0]+.006,b[4]-b[1]+.006,b[5]-b[2]+.006)}
 if(dig.k===null)crackM.visible=false;
 updBlobs();const hn=!view&&mode==='play';if(hn)updHand(dt);drawAll(hn)}
// ───────── menú: vuelo sobre un pedazo del planeta ─────────
let mW=null,mA=0;
function menuWorld(){G=null;const sd=20267;W=new World('zythos',sd,{});P={x:0,y:50,z:0,yaw:0,pitch:0,vx:0,vy:0,vz:0,w:.6,h:1.8};shipM=shipM||makeShip();entG.add(shipM);shipM.position.set(.5,GY+1,-11.5);mW=W}
function menuSky(dt){if(!W)return;U.t.value=performance.now()/1000;G={time:.1,dim:'zythos',play:0};stream();mA+=dt*.045;const a=mA+.5;P.x=Math.sin(a)*27;P.z=-10+Math.cos(a)*27;P.y=43;cam.position.set(P.x,P.y+1.5,P.z);{const k=VW>820?9:0;cam.lookAt(-Math.cos(a)*k,k?36:31,-10+Math.sin(a)*k)}cam.fov=60;cam.updateProjectionMatrix();updSky(0);selM.visible=crackM.visible=false;updBlobs();drawAll(false);G=null}
function toMenu(){mode='menu';clearWorld();G=null;if(pMod){scene.remove(pMod);pMod=null}$('#hud').classList.remove('on');$('#tch').classList.remove('on');$('#owl').classList.remove('on');$('#menu').classList.add('on');unlock();menuWorld();drawMenu()}
function startGame(g,isNew){G=g;if(G.mode==='cre'&&isNew){G.lv=MAX_LEVEL;G.portal=1;G.q=QS.length;['bricks','brick','planks','glass','log','lantern','bpur','brew2','trophy','torch'].filter(k=>ITEMS[k]).slice(0,9).forEach((k,i)=>G.inv[i]=[k,maxOf(k)])}
 mode='load';hudT='';const el=$('#warp');$('#warpT').textContent=isNew?_('Aterrizando en Zythos…','Landing on Zythos…'):tr(DIMS[G.dim].n);el.classList.add('on');$('#menu').classList.remove('on');sfx('warp');
 setTimeout(()=>{P=null;loadDim(G.dim,G.pos[G.dim]||(G.dim==='zythos'?[1.5,GY+1.05,1,0,0]:null));mkPlayer();hotbar();let n=0;const f=()=>{stream();if(n++<24)requestAnimationFrame(f);else{mode='play';el.classList.remove('on');$('#hud').classList.add('on');setMap(S.map);$('#tch').classList.add('on');tRun=false;tchUpd();hud();lock();const q=QS[G.q];if(q)owl(tr(q.o));if(isNew)toast(isTouch?_('Mantén el dedo para picar, toca para usar','Hold to dig, tap to use'):_('Clic izquierdo pica, clic derecho usa. E abre el inventario.','Left click digs, right click uses. E opens the inventory.'));save(true)}};f()},isNew?1300:500)}
// ───────── tamaño ─────────
function size(){matQ();FX.sc=1;const w=innerWidth,h=innerHeight;rot=isTouch&&h>w*1.05;const H=document.documentElement;H.classList.toggle('rot',rot);H.style.setProperty('--rw',h+'px');H.style.setProperty('--rh',w+'px');VW=rot?h:w;VH=rot?w:h;H.classList.toggle('compact',VH<520);H.classList.toggle('narrow',VW<720);H.classList.toggle('wide',VW>820);{const dp=devicePixelRatio||1,mx=[2.1e6,3.2e6,4.6e6][S.q];R.setPixelRatio(Math.min(dp,isTouch?1.5:2,Math.max(.75,Math.sqrt(mx/(w*h)))))};R.setSize(VW,VH,false);for(const c of [cam,handC]){c.aspect=VW/VH;c.updateProjectionMatrix()}}
function warpFx(){const c=$('#wc'),x=c.getContext('2d'),r=rngOf(3),s=[...Array(170)].map(()=>[r()*2-1,r()*2-1,r()]);const f=()=>{if($('#warp').classList.contains('on')){if(c.width!==240){c.width=240;c.height=135}x.fillStyle='rgba(11,8,24,.5)';x.fillRect(0,0,240,135);for(const q of s){q[2]-=.018;if(q[2]<=.03)q[2]=1;const k=1/q[2],a=120+q[0]*k*50,b=67+q[1]*k*34,l=Math.min(9,k*1.4);x.fillStyle=q[2]<.3?'#fff6e8':q[0]>.3?'#f4c766':'#a98ae0';x.fillRect(a|0,b|0,Math.max(1,l*Math.abs(q[0])|0),Math.max(1,k/7|0))}}requestAnimationFrame(f)};f();c.style.imageRendering='pixelated'}
// ───────── arranque ─────────
async function boot(){const IM={};const names=['crysn','plantas',...MALTS.map((m,i)=>'m'+i)];await Promise.all([...names.map(n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{IM[n]=i;ok()};i.onerror=()=>no(Error('img '+n));i.src='img/'+n+'.png'})),document.fonts.load('30px VT323').catch(()=>{}),document.fonts.load('30px "Cosmoz Display"').catch(()=>{})]);
 buildTextures(IM);buildHD(IM);buildPBR();defBlocks();defItems();defRecipes();
 try{R=new THREE.WebGLRenderer({canvas:gl,antialias:false,powerPreference:'high-performance'})}catch(e){$('#menu').classList.add('on');$('#menu').innerHTML=`<div class="card" style="text-shadow:none"><h2>Cosmoz</h2><p>${_('Este navegador no puede mostrar gráficos 3D. Activa la aceleración por hardware o prueba con otro navegador.','This browser cannot show 3D graphics. Turn on hardware acceleration or try another browser.')}</p></div>`;return}
 R.outputColorSpace=THREE.LinearSRGBColorSpace;R.autoClear=false;makeAtlas();SKY=makeSky();skyS.add(SKY.g);initParts();initFX();
 crackM=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),null);crackM.userData.m=[0,1,2,3,4].map(i=>{const t=new THREE.CanvasTexture(LAYERS[TEX['crack'+i]]);t.magFilter=THREE.NearestFilter;return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})});crackM.material=crackM.userData.m[0];crackM.visible=false;scene.add(crackM);
 selM=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1)),new THREE.LineBasicMaterial({color:'#2e1a26',transparent:true,opacity:.7}));scene.add(selM);
 if(S.q===undefined){S.q=isTouch?1:2;S.qa=!/[?&]debug/.test(location.search);if(isTouch){if(S.dist>=6)S.dist=4}else if(S.dist===6)S.dist=8}{const m=/[?&]q=(\d)/.exec(location.search);if(m){S.q=+m[1];S.qa=false}}setTouch(isTouch);size();addEventListener('resize',size);labels();warpFx();toMenu();requestAnimationFrame(frame);
 addEventListener('pagehide',()=>{if(mode==='play')save()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')save()});
 if(/[?&]debug/.test(location.search))window.__cz={FX,S,BIO,TREES,treeOf,size,meshChunk,get G(){return G},get W(){return W},get P(){return P},get ents(){return ents},get UI(){return UI},get mode(){return mode},ID,BL,ACT,win,closeUI,travel,rightClick,leftClick,raycast,target,ptr,keys,give,save,openG,packG,R,stream,sleep,dawn,setView:v=>view=v,growAll,machines,QS,U,item,ITEMS,icon,near,serve,breakBlock,hits}}
boot().catch(e=>{console.error(e);document.body.insertAdjacentHTML('beforeend','<p style="position:absolute;inset:40% 10%;color:#fff;text-align:center">'+_('No se pudo cargar el juego. Recarga la página.','The game could not load. Reload the page.')+'</p>')});
