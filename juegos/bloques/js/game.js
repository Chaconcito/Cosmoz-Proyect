// Juego: jugador, física, bloques, criaturas, cultivos, máquinas, misiones y guardado
'use strict';
let G=null,W=null,slot=0,mode='menu',ents=[],P=null,DAYLEN=720;
const chunkG=new THREE.Group(),entG=new THREE.Group();
const scene=new THREE.Scene(),skyS=new THREE.Scene(),handS=new THREE.Scene();scene.add(chunkG,entG);scene.fog=new THREE.Fog('#bfe6f5',40,90);
const cam=new THREE.PerspectiveCamera(72,1,.06,600),skyC=new THREE.PerspectiveCamera(72,1,1,900),handC=new THREE.PerspectiveCamera(50,1,.05,20);
let R=null,SKY=null;// hay Android que dicen tener ratón (lápiz, algunas apps), por eso también se mira el sistema; un toque real activa los botones en cualquier equipo
let isTouch=matchMedia('(pointer:coarse)').matches||/[?&]touch/.test(location.search)||navigator.maxTouchPoints>0&&(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||/Mac/.test(navigator.platform)||matchMedia('(any-pointer:coarse) and (hover:none)').matches);

// ───────── inventario ─────────
const newG=(name,g,md)=>({v:2,bio:{},name,g,mode:md,seed:Math.random()*1e9|0,dim:'zythos',pos:{},inv:Array(36).fill(null),sel:0,hp:20,fd:20,xp:0,lv:1,cr:0,time:.06,day:1,q:0,st:{},disc:{},best:{},last:{},iq:{},clim:{t:21,h:45,l:13},ed:{},te:{},crops:{},res:{},spawn:null,suit:'blanco',suits:{blanco:1},saved:0,play:0});
const cre=()=>G.mode==='cre';
const count=k=>{const l=TAGS[k]||[k];return G.inv.reduce((a,s)=>a+(s&&l.includes(s[0])?s[1]:0),0)};
function give(k,n=1,inv=G.inv){const m=maxOf(k);for(const s of inv)if(n&&s&&s[0]===k&&s[1]<m){const q=Math.min(n,m-s[1]);s[1]+=q;n-=q}for(let i=0;i<inv.length&&n;i++)if(!inv[i]){const q=Math.min(n,m);inv[i]=[k,q];n-=q}if(inv===G.inv)hotbar();return n}
function take(k,n=1){const l=TAGS[k]||[k];for(let i=G.inv.length-1;i>=0&&n;i--){const s=G.inv[i];if(s&&l.includes(s[0])){const q=Math.min(n,s[1]);s[1]-=q;n-=q;if(!s[1])G.inv[i]=null}}hotbar();return !n}
// premio: lo que no cabe cae al suelo
function grant(k,n=1,cnt){if(cnt)bump('got:'+k,n);const r=give(k,n);if(r&&P)drop(k,r,P.x,P.y+1,P.z)}
const held=()=>G.inv[G.sel];
function useHeld(){if(cre())return;const s=held();s[1]--;if(!s[1])G.inv[G.sel]=null;hotbar()}
const bump=(k,n=1)=>{G.st[k]=(G.st[k]||0)+n;qCheck()};
const st=(...k)=>k.reduce((a,x)=>a+(G.st[x]||0),0);

// ───────── bloques y rayos ─────────
const solidAt=(x,y,z)=>SOLID[W.get(x,y,z)];
function raycast(o,d,max){let x=Math.floor(o.x),y=Math.floor(o.y),z=Math.floor(o.z);const s=[Math.sign(d.x),Math.sign(d.y),Math.sign(d.z)],D=[d.x,d.y,d.z],O=[o.x,o.y,o.z],c=[x,y,z],tM=[0,0,0],tD=[0,0,0];
 for(let i=0;i<3;i++){tD[i]=D[i]?Math.abs(1/D[i]):1e9;tM[i]=D[i]?((s[i]>0?c[i]+1-O[i]:O[i]-c[i])*tD[i]):1e9}let t=0,n=[0,0,0];
 for(let k=0;k<64&&t<=max;k++){const b=W.get(c[0],c[1],c[2]);if(b&&KIND[b]!==3){if(KIND[b]===1||(KIND[b]===0))return{x:c[0],y:c[1],z:c[2],b,n:n.slice(),t};
   const bx=KIND[b]===2?[[.15,0,.15,.85,.85,.85]]:BL[b].bx.map(q=>q.c);let best=null;for(const q of bx){let a=-1e9,e=1e9,ax=0;for(let i=0;i<3;i++){const l=c[i]+q[i],h=c[i]+q[i+3];if(!D[i]){if(O[i]<l||O[i]>h){a=1e9;break}continue}let u=(l-O[i])/D[i],v=(h-O[i])/D[i];if(u>v)[u,v]=[v,u];if(u>a){a=u;ax=i}e=Math.min(e,v)}if(a<=e&&e>0&&a<=max&&(!best||a<best.t)){const m=[0,0,0];m[ax]=-s[ax];best={x:c[0],y:c[1],z:c[2],b,n:m,t:Math.max(0,a),box:q}}}if(best)return best}
  const i=tM[0]<tM[1]?(tM[0]<tM[2]?0:2):(tM[1]<tM[2]?1:2);c[i]+=s[i];t=tM[i];tM[i]+=tD[i];n=[0,0,0];n[i]=-s[i]}return null}
function hits(e,x,y,z){const r=e.w/2;for(let a=Math.floor(x-r);a<=Math.floor(x+r-1e-6);a++)for(let c=Math.floor(z-r);c<=Math.floor(z+r-1e-6);c++)for(let b=Math.floor(y)-1;b<=Math.floor(y+e.h-1e-6);b++){const q=W.get(a,b,c);if(SOLID[q]&&y<b+COLH[q]-1e-6&&y+e.h>b)return b+COLH[q]}return 0}
function moveE(e,dt,step=.56){const n=Math.max(1,Math.ceil(Math.max(Math.abs(e.vx),Math.abs(e.vy),Math.abs(e.vz))*dt/.35)),h=dt/n;e.bump=false;for(let i=0;i<n;i++){
  for(const [k,v] of [['x','vx'],['z','vz']]){if(!e[v])continue;const o=e[k];e[k]+=e[v]*h;const t=hits(e,e.x,e.y,e.z);if(t){const up=t-e.y;if(up<=step&&(e.gr||up<.2)&&!hits(e,e.x,t+.001,e.z)){e.y=t+.001}else{e[k]=o;e.bump=true}}}
  if(e.vy){const o=e.y;e.y+=e.vy*h;const t=hits(e,e.x,e.y,e.z);if(t){if(e.vy<0){let y=t;for(let g=0;g<3&&hits(e,e.x,y+.001,e.z);g++)y=hits(e,e.x,y+.001,e.z);e.y=y<=o+.6?y+.001:o;e.gr=true}else e.y=o;e.vy=0}else e.gr=false}}}
const inLiq=(e,q=.4)=>{const b=W.get(Math.floor(e.x),Math.floor(e.y+q),Math.floor(e.z));return LIQ[b]?b:0};
const tk=(x,y,z,d=G.dim)=>d+'|'+x+','+y+','+z;
function setAny(dim,x,y,z,b){if(W&&W.id===dim){W.set(x,y,z,b);return}const e=G.ed[dim]=G.ed[dim]||{},k=(x>>4)+','+(z>>4);(e[k]=e[k]||{})[y*256+(z&15)*16+(x&15)]=b}
function dropsOf(b,ok){const o=BL[b],k=o.key,r=Math.random();if(!ok)return[];if(o.leaf)return r<.08?[['stick',1]]:r<.16?[['fiber',1]]:r<.2?[['potato',1]]:[];
 if(o.grassy!==undefined){const l=[];if(r<.42)l.push(['fiber',1]);else if(r<.56)l.push(['potato',1]);if(o.wild!==undefined&&G.dim!=='zythos'&&Math.random()<.3){const m=MALTS.filter(m=>m.g===o.wild),h=HOPS.filter(m=>m.g===o.wild);const q=Math.random();if(q<.55)l.push(['m:'+pick(m).id,1]);else if(q<.8)l.push(['s:'+pick(m).id,1]);else l.push(['r:'+pick(h).id,1])}else if((o.wild===undefined||G.dim==='zythos')&&Math.random()<.05)l.push(['s:'+pick(MALTS.filter(m=>m.lv<=G.lv)).id,1]);return l}
 if(o.noitem&&!o.drop)return[];const n=o.dn?o.dn[0]+Math.random()*(o.dn[1]-o.dn[0]+1)|0:1;return[[o.drop||k,n]]}
const pick=a=>a[Math.random()*a.length|0];
function canDrop(b){const o=BL[b];if(!o.tier)return true;const h=held(),i=h&&item(h[0]);return !!(i&&i.tool===o.tool&&i.tier>=o.tier)}
function digTime(b){const o=BL[b];if(cre())return .12;const h=held(),i=h&&item(h[0]);let m=1;if(i&&i.tool&&i.tool===o.tool)m=[1,2.2,3.6,5.2,8][i.tier];return o.h*1.35/m*(canDrop(b)?1:2.6)}
function breakBlock(x,y,z,b){const o=BL[b],ok=canDrop(b)&&!cre(),dim=G.dim;puff(x,y,z,b);sfx('brk',o.tool);
 if(o.crop){harvest(x,y,z);return}
 const k=tk(x,y,z),t=G.te[k];if(t){if(t.inv)t.inv.forEach(s=>s&&drop(s[0],s[1],x+.5,y+.5,z+.5));if(t.out)drop(t.out[0],t.out[1],x+.5,y+.5,z+.5);if(t.rdy)collectBrew(t);delete G.te[k]}
 W.set(x,y,z,0);if(o.door){const y2=y+(o.door[2]?-1:1);if(BL[W.get(x,y2,z)].door)W.set(x,y2,z,0)}
 if(o.bed){const [d,h]=o.bed,[a,c]=BD[d],s=h?-1:1;if(BL[W.get(x+a*s,y,z+c*s)].bed)W.set(x+a*s,y,z+c*s,0)}
 for(const [i,n] of dropsOf(b,ok))drop(i,n,x+.5,y+.4,z+.5);if(ok&&o.xp)addXP(o.xp);
 const up=W.get(x,y+1,z),u=BL[up];if(up&&(KIND[up]===2||u.key==='torch')){if(u.crop)harvest(x,y+1,z);else{W.set(x,y+1,z,0);for(const [i,n] of dropsOf(up,true))drop(i,n,x+.5,y+1.4,z+.5)}}
 flow(x,y,z,40);bump('dig')}
// los líquidos llenan huecos vecinos por debajo de su nivel
function flow(x,y,z,n){if(y>SEA||n<=0||W.get(x,y,z)||W.d.room)return;let l=0;for(const [a,b,c] of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]]){const q=W.get(x+a,y+b,z+c);if(LIQ[q])l=q}if(!l)return;const w=W;setTimeout(()=>{if(W!==w||w.get(x,y,z))return;w.set(x,y,z,l);for(const [a,b,c] of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,-1,0]])flow(x+a,y+b,z+c,n>>2)},260)}
const BD=[[0,1],[-1,0],[0,-1],[1,0]];   // dirección de la cabecera de la cama
const yawDir=()=>{const a=((Math.round(-P.yaw/(Math.PI/2))%4)+4)%4;return a}; // 0:-z 1:+x 2:+z 3:-x
function placeAt(h){const s=held();if(!s)return false;const i=item(s[0]);if(!i.block&&!i.place)return false;let {x,y,z}=h;if(!REPL[h.b]||KIND[h.b]===0){x+=h.n[0];y+=h.n[1];z+=h.n[2]}const t=W.get(x,y,z);if(!REPL[t]||y<1||y>=CH-1)return false;
 const cr=BL[W.get(x,y-1,z)];const free=(a,b,c,ch=1)=>!(a+1>P.x-.3&&a<P.x+.3&&c+1>P.z-.3&&c<P.z+.3&&b+ch>P.y&&b<P.y+1.8);
 if(i.place==='door'){if(!REPL[W.get(x,y+1,z)]||!SOLID[W.get(x,y-1,z)])return false;const a=yawDir()%2;W.set(x,y,z,ID['door'+a+'00']);W.set(x,y+1,z,ID['door'+a+'01'])}
 else if(i.place==='bed'){const d=[2,3,0,1][yawDir()],[a,c]=BD[d];if(!REPL[W.get(x+a,y,z+c)]||!SOLID[W.get(x,y-1,z)]||!SOLID[W.get(x+a,y-1,z+c)]){toast(_('La cama necesita dos casillas libres en el piso.','The bed needs two free tiles on the floor.'));return true}W.set(x,y,z,ID['bed'+d+'0']);W.set(x+a,y,z+c,ID['bed'+d+'1'])}
 else{const b=BL[i.block];if(SOLID[b.id]&&!free(x,y,z,b.ch))return false;if(b.k==='cross'&&!SOLID[W.get(x,y-1,z)])return false;if(b.key==='torch'&&![[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]].some(q=>SOLID[W.get(x+q[0],y+q[1],z+q[2])]))return false;if(cr.key==='farmw'||cr.key==='farm'){if(SOLID[b.id])setAny(G.dim,x,y-1,z,ID.dirt)}W.set(x,y,z,b.id)}
 useHeld();sfx('put');swing();bump('put:'+s[0]);if(['bed','door'].includes(s[0]))houseCheck();return true}
function bedsIn(){ // camas con techo en Zythos
 const l=[],e=G.ed.zythos||{},w=G.dim==='zythos'?W:null;for(const k in e){const [cx,cz]=k.split(',').map(Number);for(const i in e[k]){const o=BL[e[k][i]];if(o.bed&&o.bed[1]){const y=i>>8,z=cz*16+((i>>4)&15),x=cx*16+(i&15);let roof=!w||!w.loaded(x,z);for(let j=1;j<9&&!roof;j++)if(OPQ[w.get(x,y+j,z)]||CULL[w.get(x,y+j,z)])roof=true;if(roof)l.push([x,y,z,o.bed[0]])}}}return l}
const doorsIn=()=>Object.values(G.ed.zythos||{}).some(e=>Object.values(e).some(b=>BL[b].door));
function houseCheck(){if(G.dim==='zythos'&&!G.st.house&&bedsIn().length&&doorsIn())bump('house')}

// ───────── cultivos y cámara de clima ─────────
const fitOf=id=>{const i=IDEAL[id],c=G.clim;return i?clamp(1-Math.abs(c.t-i[0])/14-Math.abs(c.h-i[1])/60-Math.abs(c.l-i[2])/10,0,1):1};
const cropName=k=>k==='P'?iname('potato'):tr((MALT[k]||HOP[k]).name);
function plant(x,y,z,k){const i=item(k);if(i.plant!=='P'&&G.dim!=='camara'){toast(_('La malta y el lúpulo solo crecen en la cámara de clima de tu nave.','Malt and hops only grow in your ship’s climate chamber.'));return true}
 W.set(x,y,z,CROPB[i.plant]);G.crops[tk(x,y,z)]={k:i.plant,g:0,q:0};useHeld();sfx('put');swing();bump('plant:'+i.plant);return true}
function harvest(x,y,z){const key=tk(x,y,z),c=G.crops[key];W.set(x,y,z,0);delete G.crops[key];if(!c)return;const k=c.k,ripe=c.g>=1,D=(i,n)=>n&&drop(i,n,x+.5,y+.4,z+.5);
 if(k==='P'){D('potato',ripe?2+(Math.random()*2.6|0):1);if(ripe){bump('harv:P');addXP(2)}return}
 const m=MALT[k],sd=(m?'s:':'r:')+k;if(!ripe){D(sd,1);return}const it2=(m?'m:':'h:')+k,n=m?2+(Math.random()*2|0):1+(Math.random()*2|0),w=count(it2);G.iq[it2]=(w*(G.iq[it2]??.6)+n*c.q)/(w+n);D(it2,n);D(sd,1+(Math.random()<.45?1:0));bump('harv:'+k,n);bump('harvest');addXP(4)}
function growAll(dt){for(const key in G.crops){const c=G.crops[key];if(c.g>=1)continue;const [dim,p]=key.split('|'),[x,y,z]=p.split(',').map(Number);let r;if(c.k==='P'){r=1/85*(W.id===dim&&W.get(x,y-1,z)===ID.farmw?1.6:1);c.q=1}else{const f=fitOf(c.k),o=MALT[c.k]||HOP[c.k];r=1/(o.grow*1.5)*(.12+.88*f);const d=Math.min(1-c.g,r*dt);c.q+=d*f}
  const s0=Math.min(3,c.g*3|0);c.g=Math.min(1,c.g+r*dt);const s=c.g>=1?3:Math.min(2,c.g*3|0);if(s!==s0||c.g>=1)setAny(dim,x,y,z,CROPB[c.k]+s)}}
// ───────── máquinas ─────────
const VEQ=[{batch:4,time:45},{batch:7,time:35},{batch:12,time:22}],NMAX=[4,2,1,2,1],NEQ=[0,.5,1];
const brewSk=()=>Math.min(8,(st('brewed')/2|0)+(G.res.lumi&&!G.res.lumi.w?2:0));
function rate(b,temp,eq){const p=[clamp(1-(Math.abs(temp-b.mash)-.25)/4,0,1),G.iq['m:'+b.malt]??.6,G.iq['h:'+b.hop]??.6,brewSk()/8,NEQ[eq]].map((f,i)=>Math.round(f*NMAX[i]*100)/100);return{id:b.id,q:clamp(Math.round(p.reduce((a,x)=>a+x,0)),1,10),p,temp,eq}}
function collectBrew(t){const r=t.rdy;delete t.rdy;grant('b:'+r.id+':'+r.q,VEQ[r.eq].batch);G.last[r.id]=r;const nw=!G.disc[r.id];G.best[r.id]=Math.max(G.best[r.id]||0,r.q);sfx('bubble');G.disc[r.id]=1;addXP(nw?45:18);bump('brewed');bump('grp'+beerGroup(BEER[r.id]));return nw}
function machines(dt){for(const k in G.te){const t=G.te[k];if(t.id&&!t.rdy){t.t-=dt;if(t.t<=0){t.rdy=t.r;t.id=null;toast('🍺 '+_('¡Cerveza lista en la olla!','Beer is ready in the kettle!'));sfx('bubble');uiTick(k)}}
  if(t.f&&t.n>0){t.t-=dt;if(t.t<=0){const r=REC[t.f-1];t.out=t.out||[r.o,0];t.out[1]+=r.n;t.n--;t.t=5;uiTick(k)}}}}
// ───────── experiencia y misiones ─────────
function addXP(n){if(G.lv>=MAX_LEVEL)return;G.xp+=n;while(G.lv<MAX_LEVEL&&G.xp>=xpNeed(G.lv)){G.xp-=xpNeed(G.lv);G.lv++;sfx('level');levelUp(G.lv)}hud()}
const L6=['log','blog','alog','rlog','ulog','stem'].map(k=>'got:'+k),kin=ks=>ks.reduce((a,k)=>a+Object.keys(G.disc).filter(d=>beerGroup(BEER[d])===k).length,0);
const QS=[
 {n:1,get:()=>st('talk'),r:{},xp:10,t:['Habla con Orión, el búho junto a la nave.','Talk to Orion, the owl by the ship.'],o:['¡Aquí, junto a la nave! Soy Orión, guardián del saber cervecero de la galaxia. Acércate y háblame.','Over here, by the ship! I am Orion, keeper of the galaxy’s brewing wisdom. Come and talk to me.']},
 {n:8,get:()=>st(...L6),r:{potato:4},xp:20,t:['Consigue 8 troncos: mantén el golpe sobre un árbol.','Get 8 logs: hold your hit on a tree.'],o:['Zythos está hecho de bloques, y todo se puede picar y volver a construir. Empieza por la madera de los árboles.','Zythos is made of blocks, and all of it can be dug up and built again. Start with wood from the trees.']},
 {n:1,get:()=>st('put:table'),r:{fiber:4},xp:20,t:['Fabrica tablas y una mesa de trabajo, y ponla en el suelo.','Craft planks and a workbench, then place it.'],o:['Abre tu inventario: con un tronco salen tablas, y con cuatro tablas, una mesa de trabajo. Ponla cerca de la nave.','Open your inventory: one log makes planks, and four planks make a workbench. Place it near the ship.']},
 {n:12,get:()=>st('got:cobble'),r:{coal:6,torch:4},xp:25,t:['Fabrica un pico de madera y pica 12 rocas.','Craft a wooden pickaxe and mine 12 cobblestone.'],o:['Junto a la mesa podrás hacer un pico. Cava hacia abajo: tras la tierra está la piedra. Lleva antorchas si vas hondo.','Next to the bench you can make a pickaxe. Dig down: under the dirt there is stone. Bring torches if you go deep.']},
 {n:1,get:()=>st('house'),r:{potato:6,glass:4},xp:45,t:['Construye tu primera casa: paredes, techo, puerta y una cama adentro.','Build your first house: walls, a roof, a door and a bed inside.'],o:['Lo primero es tener una base. La cama lleva fibra, que sale al cortar hierba alta. En la cama duermes y saltas la noche, cuando salen los gorgojos.','First of all, a base. The bed needs fiber, which comes from cutting tall grass. Sleep in it to skip the night, when the weevils come out.']},
 {n:4,get:()=>st('plant:P'),r:{stew:3},xp:30,t:['Ara la tierra con una azada y siembra 4 papas lunares.','Till the soil with a hoe and plant 4 moon potatoes.'],o:['La azada convierte el césped en tierra arada. Cerca del agua las papas crecen más rápido. Con comida te visitarán los aliens.','A hoe turns grass into farmland. Potatoes grow faster near water. With food around, aliens will visit you.']},
 {n:1,get:()=>st('res'),r:{bed:1},xp:50,t:['Pon una segunda cama bajo techo y duerme: llegará tu primer alien.','Put a second bed under a roof and sleep: your first alien will arrive.'],o:['Los aliens buscan un lugar acogedor. Cada cama libre bajo techo puede traer a alguien nuevo al amanecer. Dale comida y te ayudará cada día.','Aliens look for a cozy place. Each free bed under a roof may bring someone new at dawn. Give them food and they will help you every day.']},
 {n:1,get:()=>st('cam'),r:{'s:PIL':6,'r:SAZ':4},xp:30,t:['Toca tu nave y entra a la cámara de clima.','Tap your ship and enter the climate chamber.'],o:['La verdadera cerveza necesita el clima de la Tierra. Dentro de tu nave encendí una cámara que lo imita. En Zythos no crecen ni la malta ni el lúpulo.','Real beer needs Earth’s climate. Inside your ship I switched on a chamber that imitates it. Neither malt nor hops grow on Zythos.']},
 {n:4,get:()=>Math.min(3,st('harv:PIL'))+Math.min(1,st('harv:SAZ')),r:{rawcu:3},xp:45,t:['Ajusta el clima y cosecha 3 maltas Pilsner y 1 lúpulo Saaz.','Set the climate and harvest 3 Pilsner malts and 1 Saaz hop.'],o:['Usa la consola del fondo. Entre más se parezca el clima a la región de origen, más rápido crece y mejor queda la cerveza. Bohemia es perfecta para empezar.','Use the console at the back. The closer the climate is to the home region, the faster it grows and the better the beer. Bohemia is perfect to start.']},
 {n:1,get:()=>st('put:brew0','put:brew1','put:brew2'),r:{coal:4},xp:45,t:['Funde cobre en un horno y construye la olla cervecera.','Smelt copper in a furnace and build the brew kettle.'],o:['El cobre se esconde en la piedra y pide un pico de piedra. Fúndelo con carbón en el horno: con 5 lingotes haces la olla en la mesa.','Copper hides in stone and needs a stone pickaxe. Smelt it with coal in the furnace: 5 ingots make the kettle at the bench.']},
 {n:1,get:()=>st('brewed'),r:{lantern:2},xp:60,t:['Elabora tu primera cerveza en la olla y recógela.','Brew your first beer in the kettle and collect it.'],o:['Tres maltas y un lúpulo. Baja temperatura (63 °C) da cervezas secas; alta (68 °C), con más cuerpo. Cada estilo tiene su punto ideal.','Three malts and one hop. A low temperature (63 °C) makes dry beers; a high one (68 °C), fuller ones. Every style has its sweet spot.']},
 {n:3,get:()=>st('sold'),r:{cteal:3},xp:60,t:['Cruza el portal y vende 3 cervezas en la base espacial.','Cross the portal and sell 3 beers at the space station.'],o:['Con tu primera cerveza pude abrir un portal junto a la nave. Lleva a la base espacial, donde viajeros de toda la galaxia tienen mucha sed.','With your first beer I could open a portal by the ship. It leads to the space station, where travellers from all over the galaxy are very thirsty.']},
 {n:7,get:()=>Math.max(0,...Object.values(G.best)),r:{cteal:4},xp:60,t:['Logra una cerveza con nota 7 o más.','Brew a beer rated 7 or higher.'],o:['La nota decide el precio. Acierta la temperatura, cultiva con el clima ideal y repite: la experiencia también cuenta.','The rating sets the price. Nail the temperature, grow in the ideal climate and keep going: experience counts too.']},
 {n:5,get:()=>Object.keys(G.disc).length,r:{cu:6},xp:90,t:['Descubre 5 cervezas distintas.','Discover 5 different beers.'],o:['Cada pareja de malta y lúpulo es un estilo real de la Tierra. En la biblioteca (tecla B) guardo la historia de todos.','Each malt and hop pair is a real style from Earth. In the library (B key) I keep the story of them all.']},
 {n:6,get:()=>st('got:cdor'),r:{cu:6,glass:2},xp:90,t:['Vuela a Áurea (nivel 5) y trae 6 cristales dorados.','Fly to Áurea (level 5) and bring back 6 golden crystals.'],o:['Zythos no lo tiene todo. Desde el nivel 5 tu nave puede ir a otros planetas. Áurea es el dorado: tiene lagos de cerveza y maltas silvestres.','Zythos does not have everything. From level 5 your ship can reach other planets. Áurea is the golden one: beer lakes and wild malts.']},
 {n:1,get:()=>st('put:brew1','put:brew2'),r:{'s:PAL':4,'r:EKG':3},xp:80,t:['Construye el macerador de acero.','Build the steel mash tun.'],o:['Con cristales dorados el macerador hace 7 botellas por lote y sube la nota. ¡Hora de las cervezas rojas!','With golden crystals the mash tun makes 7 bottles per batch and raises the rating. Time for red beers!']},
 {n:6,get:()=>st('got:cfuego'),r:{cteal:6},xp:110,t:['Vuela a Rubra (nivel 7) y trae 6 cristales de fuego.','Fly to Rubra (level 7) and bring back 6 fire crystals.'],o:['Rubra es el planeta rojo. Cuidado con los lagos de lava. Allí crecen las maltas silvestres de las cervezas rojas.','Rubra is the red planet. Mind the lava lakes. The wild malts of red beers grow there.']},
 {n:6,get:()=>st('got:cmor'),r:{cteal:6},xp:130,t:['Vuela a Umbra (nivel 9) y trae 6 amatistas estelares.','Fly to Umbra (level 9) and bring back 6 star amethysts.'],o:['En Umbra siempre es de noche y el bosque brilla violeta. Es el hogar de las maltas de las cervezas negras.','On Umbra it is always night and the forest glows violet. It is the home of the malts of black beers.']},
 {n:1,get:()=>st('put:trophy'),r:{cteal:10},xp:200,t:['Fabrica la jarra de oro galáctica y ponla en tu pueblo.','Craft the galactic golden mug and place it in your town.'],o:['Ocho cristales de cada planeta y el orgullo de toda la galaxia. Tu emporio cervecero merece su monumento.','Eight crystals from each planet and the pride of the whole galaxy. Your brewing empire deserves its monument.']},
 {n:36,get:()=>Object.keys(G.disc).length,r:{},xp:300,t:['Descubre las 36 cervezas de la galaxia.','Discover all 36 beers in the galaxy.'],o:['Solo queda lo más grande: las 36 cervezas en mi biblioteca. ¡Salud, galaxia!','Only the greatest thing is left: all 36 beers in my library. Cheers, galaxy!']}];
let qBusy=false;
function qCheck(){if(qBusy||!G)return;qBusy=true;let q=QS[G.q];while(q&&q.get()>=q.n){sfx('quest');G.q++;for(const k in q.r)grant(k,q.r[k]);const nx=QS[G.q];owlSay(q,nx);addXP(q.xp);if(G.q===8)unstuck();q=nx}qBusy=false;hud();if(st('brewed')&&!G.portal){G.portal=1;if(G.dim==='zythos')buildPortal()}}
function unstuck(){}
const PX=13,PZ=-10;
function buildPortal(quiet){for(let x=PX-3;x<=PX+3;x++)for(let z=PZ-2;z<=PZ+4;z++){for(let y=GY+1;y<GY+7;y++)if(W.get(x,y,z)&&!BL[W.get(x,y,z)].portal)W.set(x,y,z,0,1);W.set(x,GY,z,Math.abs(x-PX)<2&&Math.abs(z-PZ)<2?ID.rune:ID.cobble,1)}
 for(let y=1;y<6;y++)for(let x=-2;x<=2;x++){const e=Math.abs(x)===2||y===5;if(Math.abs(x)===2&&y===5)continue;W.set(PX+x,GY+y,PZ,e?ID.rune:ID.portal)}for(const c of W.ch.values())if(Math.abs(c.cx*16-PX)<33&&Math.abs(c.cz*16-PZ)<33)c.dirty=true;if(!quiet){sfx('warp')}}

// ───────── entidades ─────────
function addEnt(e){e.vx=e.vx||0;e.vy=e.vy||0;e.vz=e.vz||0;e.w=e.w||.6;e.h=e.h||1.5;e.yaw=e.yaw||0;if(e.m){entG.add(e.m);e.m.position.set(e.x,e.y,e.z)}ents.push(e);return e}
function rmEnt(e){if(e.m)entG.remove(e.m);e.dead=true}
function drop(k,n,x,y,z,v){const s=ents.find(e=>e.t==='drop'&&e.k===k&&!e.dead&&Math.hypot(e.x-x,e.y-y,e.z-z)<.8);if(s){s.n+=n;return}const m=itemMesh(k);m.scale.setScalar(m.userData.flat?.42:.27);addEnt({t:'drop',k,n,m,x,y,z,w:.25,h:.25,vx:v?v[0]:(Math.random()-.5)*2,vy:v?v[1]:3,vz:v?v[2]:(Math.random()-.5)*2,age:v?-1:0})}
function npc(o){const m=o.model||alienModel(o.k);if(o.name){const l=labelSprite(o.name);l.position.y=m.userData.h+.32;m.add(l)}return addEnt({t:'npc',m,h:m.userData.h,home:[o.x,o.z],...o})}
const PITCHD=new THREE.Vector3();
function lightAt(x,y,z){ // luz aproximada para personajes
 if(W.d.room)return .95;let s=1;for(let j=1;j<30;j++){const b=W.get(Math.floor(x),Math.floor(y)+j,Math.floor(z));if(OPQ[b]){s=.35;for(const [a,c] of [[2,0],[-2,0],[0,2],[0,-2]]){let o=true;for(let q=1;q<14;q++)if(OPQ[W.get(Math.floor(x)+a,Math.floor(y)+q,Math.floor(z)+c)]){o=false;break}if(o)s=Math.max(s,.7)}break}}
 let b=0;for(let a=-4;a<=4;a+=1)for(let j=-1;j<=3;j++)for(let c=-4;c<=4;c+=1){const l=LIGHT[W.get(Math.floor(x)+a,Math.floor(y)+j,Math.floor(z)+c)];if(l)b=Math.max(b,(l-Math.abs(a)-Math.abs(j)-Math.abs(c))/15)}
 const h=U.hand.value*(1-Math.hypot(x-P.x,z-P.z)/11);b=Math.max(b,h);return clamp(Math.max(s*s*U.day.value,b*b)+.08,.1,1)}
function setLit(e,dt){e.lt=(e.lt||0)-dt;if(e.lt<=0){e.lt=.5+Math.random()*.3;e.lv=lightAt(e.x,e.y+.5,e.z)}const m=e.t==='drop'?e.m.material:e.m.userData.mat;m.color.setScalar(e.lv);if(e.flash>0){e.flash-=dt;m.color.setRGB(1,.45,.4)}}
function walk(e,tx,tz,sp,dt){const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);if(d<.25){e.vx=e.vz=0;return true}e.vx=dx/d*sp;e.vz=dz/d*sp;turn(e,Math.atan2(dx,dz),dt);return false}
function turn(e,a,dt){let d=((a-e.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;e.yaw+=d*Math.min(1,dt*8)}
function updEnts(dt){const night=isNight();
 for(const e of ents){if(e.dead)continue;if(!W.loaded(Math.floor(e.x),Math.floor(e.z)))continue;const dx=P.x-e.x,dz=P.z-e.z,dy=P.y-e.y,d=Math.hypot(dx,dz);
  if(e.t==='drop'){e.age+=dt;if(e.age>300){rmEnt(e);continue}if(e.age>.35&&d<1.7&&Math.abs(dy+.6)<2){if(d<.75){const r=give(e.k,e.n);if(r<e.n){bump('got:'+e.k,e.n-r);sfx('pop');pickNote(e.k,e.n-r)}if(!r){rmEnt(e);continue}e.n=r;e.age=-2}else{e.vx=dx*5;e.vz=dz*5;e.vy=Math.max(e.vy,dy>-.3?2:0)}}else{e.vx*=.9;e.vz*=.9}
   const l=inLiq(e,.1);e.vy+=(l?6:-18)*dt;if(l){e.vy=clamp(e.vy,-2,1.2);if(BL[l].key==='lava'){rmEnt(e);continue}}moveE(e,dt);if(e.y<-10){rmEnt(e);continue}e.yaw+=dt*1.6;e.m.position.set(e.x,e.y+.2+Math.sin(performance.now()/420+e.x*5)*.05,e.z);e.m.rotation.y=e.yaw;setLit(e,dt);continue}
  if(d>70)continue;let sp=0,wave=false;if(e.hbT>0&&(e.hbT-=dt)<=0)e.hb.visible=false;if(e.kb>0&&e.t!=='mob'){e.kb-=dt;if(e.gr&&e.kb<.15){e.vx*=.7;e.vz*=.7}}
  else
  if(e.t==='npc'){if(e.away){if(walk(e,e.away[0],e.away[1],2.4,dt)){rmEnt(e);continue}}
   else if(d<4.2){e.vx=e.vz=0;turn(e,Math.atan2(dx,dz),dt);wave=d>1.5&&(e.wv=(e.wv??1.6)-dt)>0}
   else if(e.still){e.wv=1.6;if(e.goal){if(walk(e,e.goal[0],e.goal[1],2.2,dt)){e.goal=null}}else{e.vx=e.vz=0;if(e.face!==undefined)turn(e,e.face,dt)}}
   else{e.wv=1.6;e.w8=(e.w8||0)-dt;if(e.w8<=0){e.w8=3+Math.random()*6;const r=e.rng||6,a=Math.random()*7;e.to=Math.random()<.65?[e.home[0]+Math.sin(a)*r*Math.random(),e.home[1]+Math.cos(a)*r*Math.random()]:null}if(!e.to||walk(e,e.to[0],e.to[1],1.3,dt)){e.vx=e.vz=0}}}
  if(e.t==='critter'&&!(e.kb>0)){if(e.scare>0){e.scare-=dt;e.w8=.4;e.to=[e.x-dx/(d||1)*4,e.z-dz/(d||1)*4]}e.w8=(e.w8||0)-dt;if(e.love>0)e.love-=dt;if(e.w8<=0){e.w8=1.2+Math.random()*2.6;const a=Math.random()*7;e.to=Math.random()<.7?[e.x+Math.sin(a)*4,e.z+Math.cos(a)*4]:null;if(held()&&held()[0]==='potato'&&d<9)e.to=[P.x,P.z]}if(!e.to||walk(e,e.to[0],e.to[1],e.scare>0?3.6:1.5,dt))e.vx=e.vz=0;else if(e.gr)e.vy=4.4;if(d>60)rmEnt(e)}
  if(e.t==='mob'){if(!night||d>48||S.calm){e.fade=(e.fade||0)+dt;if(e.fade>1.5){puffAt(e.x,e.y+.3,e.z,[.35,.28,.35]);rmEnt(e);continue}}
   const see=d<14&&Math.abs(dy)<6&&!cre();if(see&&!e.kb){if(d>.8)walk(e,P.x,P.z,2.7,dt);else{e.vx=e.vz=0;turn(e,Math.atan2(dx,dz),dt)}}else if(!e.kb){e.w8=(e.w8||0)-dt;if(e.w8<=0){e.w8=3;const a=Math.random()*7;e.to=[e.x+Math.sin(a)*5,e.z+Math.cos(a)*5]}walk(e,e.to[0],e.to[1],1.1,dt)}if(e.kb){e.kb-=dt;if(e.kb<=0)e.kb=0}
   if(see&&d<1&&Math.abs(dy)<1.4&&(e.cd=(e.cd||0)-dt)<=0){e.cd=1.1;hurt(2,dx/(d||1),dz/(d||1))}}
  const l=inLiq(e,.3);e.vy=l?lerp(e.vy,2.2,dt*5):e.vy-24*dt;if(e.t!=='critter'||!e.gr)sp=Math.hypot(e.vx,e.vz);const gr=e.gr;moveE(e,dt,.56);if(e.bump&&gr&&(e.vx||e.vz))e.vy=7.6;if(e.y<-10){rmEnt(e);continue}
  if(e.t!=='critter')animModel(e.m,dt,sp,wave);else{e.m.userData.body.scale.y=e.gr?1+Math.sin(performance.now()/300+e.x)*.04:1.12}
  e.m.position.set(e.x,e.y,e.z);e.m.rotation.y=e.yaw;setLit(e,dt)}
 ents=ents.filter(e=>!e.dead)}
function hurt(n,kx=0,kz=0,why){if(cre()||P.inv>0||mode!=='play')return;G.hp-=n;P.inv=.6;P.vx+=kx*6;P.vz+=kz*6;if(kx||kz)P.vy=Math.max(P.vy,4.5);sfx('hurt');flash();if(G.hp<=0)die();hud()}
function die(){G.hp=20;G.fd=Math.max(G.fd,12);fadeDo(()=>{if(W.d.room||W.id!=='zythos'){const s=spawnOf(W.id);tp(...s)}else{const s=G.spawn||spawnOf('zythos');tp(...s)}toast(_('Te desmayaste. Despiertas a salvo, con todas tus cosas.','You fainted. You wake up safe, with all your things.'))})}
// ───────── golpes ─────────
// daño: mano 1.6, herramienta 2.4, espada según el metal; golpear muy seguido pega menos y al caer pega más
const HITCD=.42,OUCH=[['¡Ay! ¿Y eso por qué?','Ouch! What was that for?'],['¡Oye, con cuidado!','Hey, careful!'],['¡Eso dolió!','That hurt!'],['Mejor hagamos las paces.','Let’s make peace instead.']],OUCHO=[['¡Uh, uh! Los golpes son para los gorgojos.','Hoo! Save the punches for the weevils.'],['¡Mis plumas! Con calma, por favor.','My feathers! Easy, please.']];
let hitT=-9,ouT=-9;
const hitDmg=()=>{const h=held(),i=h&&item(h[0]);return i&&i.tool==='sword'?3+i.tier*1.6:i&&i.tool?2.4:1.6};
function hpBar(e){let b=e.hb;if(!b){const c=mk(32,6),t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;b=e.hb=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,fog:false}));b.scale.set(.8,.15,1);b.position.y=e.h+.45;b.userData.c=c;e.m.add(b)}const x=b.userData.c.getContext('2d'),f=clamp(e.hp/e.mhp,0,1);x.fillStyle='#1a0f18';x.fillRect(0,0,32,6);x.fillStyle=f>.5?'#7fdc5a':f>.25?'#ffc64a':'#ff5a4a';x.fillRect(1,1,Math.round(30*f),4);b.material.map.needsUpdate=true;b.visible=true;e.hbT=3}
function attack(e){swing();const now=performance.now()/1000,ch=clamp((now-hitT)/HITCD,.25,1);hitT=now;const cr=!P.gr&&!P.fly&&P.vy<-1&&ch>.9,run=Math.hypot(P.vx,P.vz)>5.5,d=Math.hypot(e.x-P.x,e.z-P.z)||1,nx=(e.x-P.x)/d,nz=(e.z-P.z)/d,n=e.t==='npc',kb=(n?4:7)*(.5+.5*ch)*(run?1.45:1);
 e.vx=nx*kb;e.vz=nz*kb;e.vy=n?3.2:4.6;e.kb=n?.25:.32;e.gr=false;e.flash=.22;sfx(cr?'crit':'hit');puffAt(e.x-nx*.25,e.y+e.h*.6,e.z-nz*.25,cr?[1,.85,.35]:[1,1,1],cr?14:6,cr?4:2.5);
 const X=$('#cross');X.classList.remove('hit');X.offsetWidth;X.classList.add('hit');
 // a los personajes no se les hace daño: solo se quejan
 if(n){if(e.still&&!e.away&&!e.goal)e.goal=e.home.slice();sfx(e.orion?'owl':'alien');if(now-ouT>2.5){ouT=now;toast((e.name||e.nm||_('Alienígena','Alien'))+': '+tr(pick(e.orion?OUCHO:OUCH)))}return}
 if(!e.mhp)e.mhp=e.hp=e.hp||5;e.hp-=hitDmg()*ch*(cr?1.5:1);e.love=0;if(e.t==='critter'){e.scare=4;sfx('alien')}
 if(e.hp>0){hpBar(e);return}
 rmEnt(e);sfx('pop');if(e.t==='critter'){puffAt(e.x,e.y+.4,e.z,[1,.98,.9],26,3);drop('fiber',1+(Math.random()*2|0),e.x,e.y+.4,e.z);addXP(1);return}
 puffAt(e.x,e.y+.4,e.z,[.35,.28,.35],20,3);const m=MALTS.filter(m=>m.lv<=G.lv);drop(Math.random()<.6&&G.q>=7?'s:'+pick(m).id:'potato',1,e.x,e.y+.4,e.z);addXP(6);bump('bugs')}
function useEnt(e){if(e.t==='npc'){talkTo(e);return true}if(e.t==='critter'){const h=held();if(h&&h[0]==='potato'){useHeld();e.love=8;sfx('alien');heart(e);if(Math.random()<.7)drop('fiber',2,e.x,e.y+.6,e.z);addXP(2)}else{sfx('alien');heart(e)}return true}if(e.t==='mob'){attack(e);return true}return false}
// particulas
const PN=160,pG=new THREE.BoxGeometry(.1,.1,.1);let pM,pt=[],pi=0;const M4=new THREE.Matrix4();
function initParts(){pM=new THREE.InstancedMesh(pG,new THREE.MeshBasicMaterial(),PN);pM.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(PN*3),3);pM.frustumCulled=false;scene.add(pM);for(let i=0;i<PN;i++){pt.push({l:0});M4.makeScale(0,0,0);pM.setMatrixAt(i,M4)}}
function part(x,y,z,vx,vy,vz,c,l=.7,g=14){const p=pt[pi];Object.assign(p,{x,y,z,vx,vy,vz,l,g});pM.setColorAt(pi,new THREE.Color(...c));pM.instanceColor.needsUpdate=true;pi=(pi+1)%PN}
function puff(x,y,z,b,n=16){if(!BL[b].t)return;const c=avgCol(FT[b*6]),l=lightAt(x+.5,y+1,z+.5);for(let i=0;i<n;i++){const k=(.75+Math.random()*.4)*Math.max(.3,l);part(x+Math.random(),y+Math.random(),z+Math.random(),(Math.random()-.5)*3,Math.random()*3.4,(Math.random()-.5)*3,c.map(v=>v*k))}}
function puffAt(x,y,z,c,n=14,v=2){for(let i=0;i<n;i++)part(x+(Math.random()-.5)*.5,y+(Math.random()-.5)*.5,z+(Math.random()-.5)*.5,(Math.random()-.5)*v,Math.random()*v,(Math.random()-.5)*v,c,.8,3)}
const heart=e=>puffAt(e.x,e.y+e.h+.1,e.z,[1,.45,.55],8,1.4);
function updParts(dt){for(let i=0;i<PN;i++){const p=pt[i];if(p.l<=0)continue;p.l-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.g>5&&solidAt(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))){p.vy=0;p.vx=p.vz=0;p.y+=.02}const s=p.l<=0?0:Math.min(1,p.l*3);M4.makeScale(s,s,s);M4.setPosition(p.x,p.y,p.z);pM.setMatrixAt(i,M4)}pM.instanceMatrix.needsUpdate=true}

// ───────── lugares ─────────
const spawnOf=id=>DIMS[id].spawn||[.5,GY+1.05,-4.5];
let shipM=null,chG=0;
function clearWorld(){for(const c of W?W.ch.values():[])freeMesh(c);chunkG.clear();for(const e of ents)rmEnt(e);ents=[];entG.clear();W=null}
function freeMesh(c){for(const k of ['mesh','liq','cav','pla'])if(c[k]){chunkG.remove(c[k]);c[k].geometry.setIndex(null);c[k].geometry.dispose();c[k]=null}}
function loadDim(id,pos){clearWorld();G.dim=id;G.ed[id]=G.ed[id]||{};W=new World(id,G.seed,G.ed[id],G.old&&G.old[id]);const p=pos||spawnOf(id);P=Object.assign(P||{yaw:0,pitch:0},{x:p[0],y:p[1],z:p[2],vx:0,vy:0,vz:0,w:.6,h:1.8,gr:false,inv:1,fall:p[1],fly:false});if(p[3]!==undefined){P.yaw=p[3];P.pitch=p[4]||0}
 const cx=Math.floor(P.x)>>4,cz=Math.floor(P.z)>>4;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)W.gen(cx+a,cz+b);
 if(id==='zythos'&&G.portal&&!Object.values(G.ed.zythos).some(e=>Object.values(e).includes(ID.portal))){for(let a=-1;a<=1;a++)for(let b=-2;b<=0;b++)if(!W.chunk(a,b))W.gen(a,b);buildPortal(1)}
 if(!W.d.room){if(!shipM)shipM=makeShip();shipM.position.set(.5,GY+1,-11.5);entG.add(shipM)}
 for(let i=0;i<40&&hits(P,P.x,P.y,P.z);i++)P.y+=.5;
 populate(id);FX.bt=null;FX.dirty=true;skyT=0;camInit=true;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)doMesh(W.chunk(cx+a,cz+b));hud()}
// las cuevas y las plantas lejanas no se dibujan
let lodU=false,lodK='';
function lodOf(c){const d=Math.hypot(c.cx*16+8-P.x,c.cz*16+8-P.z);if(c.cav)c.cav.visible=d<(lodU?S.dist*16:S.q>1?72:56);if(c.pla)c.pla.visible=d<[44,64,92][S.q]}
function lod(){lodU=!W.d.room&&P.y<W.h(Math.floor(P.x),Math.floor(P.z))-2;const k=(P.x>>3)+','+(P.z>>3)+lodU+S.q+S.dist;if(k===lodK)return;lodK=k;for(const c of W.ch.values())lodOf(c)}
function doMesh(c){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(!W.chunk(c.cx+a,c.cz+b))return false;freeMesh(c);const [g,l,cv,pn]=meshChunk(W,c.cx,c.cz);const add=(ge,mt,k)=>{if(!ge)return;const m=new THREE.Mesh(ge,mt);m.position.set(c.cx*16,0,c.cz*16);m.matrixAutoUpdate=false;m.updateMatrix();chunkG.add(m);c[k]=m;if(k==='liq')m.renderOrder=2;m.nsh=k==='liq'||k==='cav'};add(g,matS,'mesh');add(l,matL,'liq');add(cv,matS,'cav');add(pn,matP,'pla');lodOf(c);c.dirty=c.now=false;c.done=true;FX.dirty=true;return true}
let ORD=[],ORDR=0;
function stream(){const r=W.d.room?3:S.dist;if(ORDR!==r){ORDR=r;ORD=[];for(let a=-r-1;a<=r+1;a++)for(let b=-r-1;b<=r+1;b++){const d=Math.hypot(a,b);if(d<=r+1.5)ORD.push([a,b,d])}ORD.sort((p,q)=>p[2]-q[2])}
 lod();const cx=Math.floor(P.x)>>4,cz=Math.floor(P.z)>>4,t0=performance.now(),lim=mode==='play'?4:24;for(const c of W.ch.values())if(c.now)doMesh(c);
 if(W.soft&&W.soft.size&&performance.now()>W.softT){for(const c of W.soft)c.dirty=true;W.soft.clear()}
 for(const [a,b,d] of ORD){if(performance.now()-t0>lim)break;const c=W.chunk(cx+a,cz+b);if(!c){W.gen(cx+a,cz+b);continue}if(c.dirty&&d<=r+.5){let ok=true;for(let i=-1;i<=1&&ok;i++)for(let j=-1;j<=1;j++)if(!W.chunk(cx+a+i,cz+b+j)){W.gen(cx+a+i,cz+b+j)}doMesh(c)}}
 if((chG=(chG+1)%90)===0)for(const [k,c] of W.ch)if(Math.max(Math.abs(c.cx-cx),Math.abs(c.cz-cz))>r+4){freeMesh(c);c.gone=1;W.ch.delete(k)}}
function tp(x,y,z){P.x=x;P.y=y;P.z=z;P.vx=P.vy=P.vz=0;P.fall=y;P.inv=1.5;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=[(Math.floor(x)>>4)+a,(Math.floor(z)>>4)+b];if(!W.chunk(...k))W.gen(...k)}for(let i=0;i<60&&hits(P,P.x,P.y,P.z);i++)P.y+=.5}
function travel(id,pos){if(mode!=='play')return;for(const e of ents)if(e.t==='drop'&&!e.dead&&Math.hypot(e.x-P.x,e.z-P.z)<12){const r=give(e.k,e.n);if(r<e.n)bump('got:'+e.k,e.n-r);rmEnt(e)}savePos();mode='load';closeUI();sfx('warp');const el=$('#warp');$('#warpT').textContent=tr(DIMS[id].n);el.classList.add('on');setTimeout(()=>{loadDim(id,pos);let n=0;const f=()=>{stream();if(n++<14)requestAnimationFrame(f);else{mode='play';el.classList.remove('on');save();if(id==='camara')bump('cam');if(DIMS[id].lv)bump('trip:'+id)}};f()},id==='camara'||G.dim==='camara'?500:1300)}
const savePos=()=>{if(P&&W)G.pos[G.dim]=[P.x,P.y,P.z,P.yaw,P.pitch].map(v=>Math.round(v*100)/100)};
function populate(id){
 if(id==='zythos'){npc({k:'c9',name:'Orión',x:4.5,y:GY+1.1,z:-5.5,rng:2.5,orion:1});for(const r of RESIDENTS)if(G.res[r.id])spawnRes(r)}
 else if(id==='camara'){}
 else if(id==='base'){npc({k:'c9',name:'Orión',x:-4.5,y:31.1,z:8.5,still:1,face:0,orion:1});npc({k:'c20',name:_('Zorbo, tienda','Zorbo, shop'),x:14.8,y:31.1,z:1,still:1,face:-Math.PI/2,shop:1});for(let i=0;i<4;i++)customer(true);const a=['c2','c14','c18'];a.forEach((k,i)=>npc({k,x:[-13.5,9.5,-6.5][i],y:31.1,z:[4,8,7.5][i],rng:3,chat:1}))}
}
function spawnRes(r){const h=G.res[r.id].home;const f=[[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,-1],[0,2],[2,0],[-2,0],[0,-2]].map(([a,b])=>[h[0]+a+.5,h[1],h[2]+b+.5]).find(q=>!solidAt(Math.floor(q[0]),Math.floor(q[1]),Math.floor(q[2])))||[h[0]+.5,h[1]+.6,h[2]+.5];npc({k:r.k,name:r.name,x:f[0],y:f[1]+.05,z:f[2],rng:7,res:r.id})}
const SPOTS=[-6,-3,0,3,6];
function customer(now){const used=ents.filter(e=>e.cust&&!e.away).map(e=>e.spot),fr=SPOTS.filter(s=>!used.includes(s));if(!fr.length)return;const s=pick(fr),k=pick(ALIENS),known=Object.keys(G.disc),r=Math.random();let want=null;if(known.length&&r<.55)want={id:pick(known)};else if(r<.8){const g=GROUPS.map((_,i)=>i).filter(i=>i===0||(i===1&&G.lv>=5)||(i===2&&G.lv>=9));want={g:pick(g)}}
 const e=npc({k,x:now?s+.5:.5,y:31.1,z:now?-2.2:10.5,still:1,face:Math.PI,cust:1,spot:s,want,nm:pick(ALIEN_NAMES),goal:now?null:[s+.5,-2.2]});const b=bubbleSprite(want?want.id?'b:'+want.id+':8':['b:PIL_SAZ:8','b:PAL_CAS:8','b:BLK_FUG:8'][want.g]:'?');b.position.y=e.h+.55;e.m.add(b);e.bub=b}
function serve(e,i){const s=G.inv[i],b=item(s[0]),g=beerGroup(BEER[b.beer]),ex=e.want&&e.want.id===b.beer,gr=e.want&&!e.want.id&&e.want.g===g,m=(ex?1.5:!e.want||gr?1.1:.65)*(G.res.vexa&&!G.res.vexa.w?1.15:1),pr=beerPrice(b.beer,b.q,m);s[1]--;if(!s[1])G.inv[i]=null;hotbar();G.cr+=pr;sfx('coin');heart(e);bump('sold');bump('earn',pr);addXP(7+(ex?4:0));e.away=[.5,11];e.m.remove(e.bub);e.still=0;toast((ex?_('¡Justo lo que quería! ','Exactly what I wanted! '):'')+'✦ +'+pr);hud()}
// llegada de aliens al amanecer
function dawn(){G.day++;if(G.dim!=='zythos')return;const beds=bedsIn(),free=beds.filter(b=>!Object.values(G.res).some(r=>r.home[0]===b[0]&&r.home[1]===b[1]&&r.home[2]===b[2]));for(const id in G.res)if(!beds.some(b=>G.res[id].home.join()===b.slice(0,3).join())&&free.length>1){G.res[id].home=free.pop().slice(0,3)}
 if(G.q<6&&!st('harv:P'))return;const nx=RESIDENTS.find(r=>!G.res[r.id]);if(nx&&free.length>=2){const h=free[free.length-1];G.res[nx.id]={h:0,w:1,home:h.slice(0,3),gd:0};spawnRes(nx);bump('res');sfx('alien');toast('✨ '+nx.name+_(' llegó a tu pueblo. Llévale 3 de comida.',' arrived in your town. Bring 3 food.'))}}
function sleep(x,y,z){G.spawn=[x+.5,y+.6,z+.5];if(!isNight()){toast(_('Aquí despertarás. Para dormir, espera a la noche.','You will wake up here. Wait for the night to sleep.'));return}fadeDo(()=>{G.time=.03;G.hp=20;G.fd=Math.max(4,G.fd-3);growAll(90);machines(60);dawn();for(const e of ents)if(e.t==='mob')rmEnt(e);save();hud();toast(_('Día ','Day ')+G.day)})}
const isNight=()=>W.d.cyc&&(G.time>.54&&G.time<.97);

// ───────── guardado ─────────
let DB=null,UID=null;(async()=>{try{if(!window.claude?.use)return;const d=await window.claude.use('db'),u=await window.claude.use('user');if(d&&u){UID=await u.id();DB=d}}catch(e){DB=null}})();
const AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',ZA={};[...AZ].forEach((c,i)=>ZA[c]=i);
function packEd(ed){const o={};for(const d in ed){o[d]={};for(const k in ed[d]){let s='';for(const i in ed[d][k]){const v=(+i)*256+ed[d][k][i];s+=AZ[(v>>18)&63]+AZ[(v>>12)&63]+AZ[(v>>6)&63]+AZ[v&63]}if(s)o[d][k]=s}}return o}
function unpackEd(o){const ed={};for(const d in o){ed[d]={};for(const k in o[d]){const s=o[d][k],m=ed[d][k]={};for(let i=0;i<s.length;i+=4){const v=(ZA[s[i]]<<18)|(ZA[s[i+1]]<<12)|(ZA[s[i+2]]<<6)|ZA[s[i+3]];m[v>>8]=v&255}}}return ed}
const lsK=i=>'cosmoz_bloques_'+i,dbP=i=>'data/users/'+UID+'/bloques'+i;
const packG=()=>{savePos();G.saved=Date.now();return JSON.stringify({...G,ed:packEd(G.ed),bv:BL.map(b=>b.key).join()})};
let dbBusy=false,dbT=0;
async function save(force){if(!G||!W||slot<0)return;const js=packG();let ok=false;try{localStorage.setItem(lsK(slot),js);ok=true}catch(e){}
 if(DB&&UID&&!dbBusy&&(force||Date.now()-dbT>45000)){dbBusy=true;dbT=Date.now();try{const N=240000,n=Math.ceil(js.length/N);for(let i=1;i<n;i++)await DB.doc(dbP(slot)+'_'+i).set({s:js.slice(i*N,(i+1)*N),saved:G.saved});await DB.doc(dbP(slot)).set({s:js.slice(0,N),n,saved:G.saved});ok=true}catch(e){}dbBusy=false}return ok}
const tmo=(p,t=6000)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(Error('t')),t))]);
async function loadSlot(i){let l=null;try{l=JSON.parse(localStorage.getItem(lsK(i))||'null')}catch(e){}
 if(DB&&UID)try{const s=await tmo(DB.doc(dbP(i)).get());if(s.exists){const d=s.data();if(!l||d.saved>l.saved){let js=d.s,ok=true;for(let k=1;k<d.n;k++){const q=await tmo(DB.doc(dbP(i)+'_'+k).get());if(!q.exists||q.data().saved!==d.saved){ok=false;break}js+=q.data().s}if(ok)l=JSON.parse(js)}}}catch(e){}return l}
async function delSlot(i){try{localStorage.removeItem(lsK(i))}catch(e){}if(DB&&UID)try{await DB.doc(dbP(i)).delete()}catch(e){}}
const bid=k=>ID[{clog:'blog',cleaves:'bleaves'}[k]||k]??0;
function openG(d){const g={...newG('',d.g,d.mode),...d};g.ed=unpackEd(d.ed||{});
 // si cambió la lista de bloques, se traducen los números guardados
 if(d.bv){const old=d.bv.split(',');if(old.join()!==BL.map(b=>b.key).join())for(const a in g.ed)for(const k in g.ed[a])for(const i in g.ed[a][k])g.ed[a][k][i]=bid(old[g.ed[a][k][i]])}
 if((g.v|0)<2){ // partidas de antes de los biomas: los cerezos pasan a ser abedules y se respeta lo construido
  const f=s=>{if(s&&s[0]==='clog')s[0]='blog';if(s&&s[0]==='cleaves')s[0]='bleaves'};g.inv.forEach(f);for(const k in g.te){(g.te[k].inv||[]).forEach(f);f(g.te[k].out)}
  g.old={};for(const a in g.ed)g.old[a]=Object.keys(g.ed[a]);g.v=2}
delete g.bv;return g}
