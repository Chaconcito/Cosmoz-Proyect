// Minimapa y nombre de lo que se señala
'use strict';
// ───────── minimapa ─────────
// S.map: 0 oculto, 1 normal, 2 grande
const mapPx=()=>{const c=VH<520;return S.map===2?Math.min(c?200:300,VH-70|0):c?92:140};
const topOf=(x,z,y0)=>{let y=y0;for(;y>0;y--){const b=W.get(x,y,z),k=KIND[b];if(b&&k&&k!==2)return y}return 0};
// cada sector guarda su dibujo de 16x16 y solo se rehace cuando cambia un bloque
function mapTile(c){const cv=c.mc||(c.mc=mk(16,16)),x=cv.getContext('2d'),im=x.createImageData(16,16),d=im.data,y0=W.d.room?34:CH-1,X=c.cx*16,Z=c.cz*16,row=[];
 for(let i=0;i<16;i++)row.push(W.loaded(X+i,Z-1)?topOf(X+i,Z-1,y0):-1);
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){const y=topOf(X+i,Z+j,y0),b=W.get(X+i,y,Z+j),q=(j*16+i)*4,n=row[i];row[i]=y;if(!y&&!b){d[q+3]=0;continue}const a=avgCol(FT[b*6+2]);let m=n<0?1:clamp(1+(y-n)*.09,.72,1.26);if(LIQ[b]&&!LIGHT[b]){let e=0;while(e<7&&LIQ[W.get(X+i,y-e,Z+j)])e++;m=1.12-e*.075}else m*=.86+clamp(y-20,0,40)*.006;
  d[q]=a[0]*255*m;d[q+1]=a[1]*255*m;d[q+2]=a[2]*255*m;d[q+3]=255}
 x.putImageData(im,0,0);c.mp=cv}
const DOTS={npc:'#5fe0f5',critter:'#ffe08a',mob:'#ff5a4a'};
function drawMap(){const C=$('#mapC');if(!S.map||!W||!P)return;const w=mapPx(),x=C.getContext('2d');if(C.width!==w){C.width=C.height=w;C.style.width=C.style.height=w+'px'}
 const s=2,h=w/2,cx=Math.floor(P.x)>>4,cz=Math.floor(P.z)>>4,r=Math.ceil(h/s/16)+1;x.imageSmoothingEnabled=false;x.fillStyle=W.d.room?'#150f22':'#3a4660';x.fillRect(0,0,w,w);const at=(X,Z)=>[h+(X-P.x)*s,h+(Z-P.z)*s];let n=0;
 const L=[];for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)L.push([a,b]);L.sort((p,q)=>p[0]*p[0]+p[1]*p[1]-q[0]*q[0]-q[1]*q[1]);
 for(const [a,b] of L){const c=W.chunk(cx+a,cz+b);if(!c||!c.b)continue;if(!c.mp&&n<4){mapTile(c);n++}if(!c.mc)continue;const [u,v]=at(c.cx*16,c.cz*16);x.drawImage(c.mc,Math.round(u),Math.round(v),32,32)}
 const dot=(X,Z,c,k=3)=>{const [u,v]=at(X,Z);if(u<3||v<3||u>w-3||v>w-3)return;x.fillStyle='#1a0f18';x.fillRect(u-k/2-1|0,v-k/2-1|0,k+2,k+2);x.fillStyle=c;x.fillRect(u-k/2|0,v-k/2|0,k,k)};
 for(const e of ents)if(!e.dead&&DOTS[e.t])dot(e.x,e.z,e.orion?'#c9a8ff':DOTS[e.t],e.t==='npc'?4:3);
 // lugares: si quedan fuera del mapa se pegan al borde
 const pin=(X,Z,f)=>{let [u,v]=at(X,Z);const m=9;u=clamp(u,m,w-m)|0;v=clamp(v,m,w-m)|0;x.save();x.translate(u,v);f();x.restore()},shp=(p,c)=>{x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.lineWidth=3;x.strokeStyle='#1a0f18';x.stroke();x.fillStyle=c;x.fill()};
 if(!W.d.room){pin(.5,-11.5,()=>shp([[6,0],[-2,-3],[-5,-6],[-4,0],[-5,6],[-2,3]],'#a9d0ee'));if(G.portal&&W.id==='zythos')pin(PX+.5,PZ+.5,()=>shp([[0,-6],[4,0],[0,6],[-4,0]],'#b07cff'));if(G.spawn&&W.id==='zythos')pin(G.spawn[0],G.spawn[2],()=>shp([[-5,0],[0,-5],[5,0],[3,0],[3,4],[-3,4],[-3,0]],'#ffd070'))}
 x.save();x.translate(h,h);x.rotate(-P.yaw);shp([[0,-7],[5,6],[0,3],[-5,6]],'#ffffff');x.restore();
 x.font='16px VT323, monospace';x.textAlign='center';x.fillStyle='#1a0f18';x.fillText('N',h+1,13);x.fillStyle='#fff6e8';x.fillText('N',h,12)}
function setMap(v){S.map=v;$('#map').style.display=v?'':'none';if(v)drawMap()}
function nextMap(){setMap((S.map+1)%3);saveCfg();if(!S.map)toast(isTouch?_('Minimapa oculto. Actívalo en Configuración.','Minimap hidden. Turn it on in Settings.'):_('Minimapa oculto. La tecla M lo muestra.','Minimap hidden. Press M to show it.'))}
// ───────── qué se señala ─────────
function looking(){const o=eye(),d=dirV(),M=24,h=raycast(o,d,M),e=entAt(M,true);let t=h?h.t:M;
 // primer líquido en el camino, si no se está dentro de uno
 let l=null;if(!LIQ[W.get(Math.floor(o.x),Math.floor(o.y),Math.floor(o.z))])for(let q=.2;q<t;q+=.2){const X=Math.floor(o.x+d.x*q),Y=Math.floor(o.y+d.y*q),Z=Math.floor(o.z+d.z*q),b=W.get(X,Y,Z);if(LIQ[b]&&(LIQ[W.get(X,Y+1,Z)]||o.y+d.y*q-Y<.88)){l={b,t:q};break}}
 if(l)t=l.t;
 if(e&&e.d<t){const n=e.e;if(n.t==='drop')return[iname(n.k)+(n.n>1?' x'+n.n:''),n.k];if(n.t==='critter')return[_('Espumín','Foamling')+' · '+_('animal','animal'),null,'#ffe08a'];if(n.t==='mob')return[_('Gorgojo','Weevil')+' · '+_('plaga','pest'),null,'#ff5a4a'];return[n.name||(n.nm?n.nm+' · '+_('cliente','customer'):_('Alienígena','Alien')),null,'#5fe0f5']}
 const b=l?l.b:h&&h.b;if(!b)return null;const B=BL[b];
 if(B.crop&&h&&!l){const c=G.crops[tk(h.x,h.y,h.z)],p=c?Math.min(100,Math.floor(c.g*100)):B.crop[1]===3?100:0;return[cropName(B.crop[0])+' · '+(p>=100?_('listo para cosechar','ready to harvest'):p+'%'),B.crop[0]==='P'?'potato':(MALT[B.crop[0]]?'m:':'h:')+B.crop[0]]}
 const k=B.key,it=ITEMS[k]?k:B.drop&&ITEMS[B.drop]?B.drop:null;return[tr(B.n),it,B.t?'rgb('+avgCol(FT[b*6+2]).map(v=>v*255|0)+')':'#a9d0ee']}
let lkS='';
function updLook(){const L=$('#look'),v=UI||mode!=='play'?null:looking(),k=v?v.join('|'):'';if(k===lkS)return;lkS=k;L.style.display=v?'':'none';if(!v)return;const [n,it,c]=v,i=L.firstChild,s=L.lastChild;s.textContent=n;if(it&&ITEMS[it]){i.style.background=`url(${iurl(it)}) center/contain no-repeat`;i.className='px'}else{i.style.background=c||'#fff';i.className='sw'}}
