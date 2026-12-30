// Mundos: generación del terreno, casillas, luz y mallas de cada sector (chunk)
'use strict';
const CH=72,SEA=26,GY=31;           // alto del mundo, nivel de los lagos, suelo del punto de llegada
function Noise(seed){const p=new Uint8Array(512),r=rngOf(seed),a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)p[i]=a[i&255];
 const f=t=>t*t*t*(t*(t*6-15)+10),g2=(h,x,y)=>{h&=7;const u=h<4?x:y,v=h<4?y:x;return((h&1)?-u:u)+((h&2)?-v:v)*.8},g3=(h,x,y,z)=>{h&=15;const u=h<8?x:y,v=h<4?y:h===12||h===14?x:z;return((h&1)?-u:u)+((h&2)?-v:v)};
 this.n2=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),x0=x-X,y0=y-Y,i=X&255,j=Y&255,u=f(x0),v=f(y0),A=p[i]+j,B=p[i+1]+j;return lerp(lerp(g2(p[A],x0,y0),g2(p[B],x0-1,y0),u),lerp(g2(p[A+1],x0,y0-1),g2(p[B+1],x0-1,y0-1),u),v)};
 this.n3=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),x0=x-X,y0=y-Y,z0=z-Z,i=X&255,j=Y&255,k=Z&255,u=f(x0),v=f(y0),w=f(z0),A=p[i]+j,AA=p[A]+k,AB=p[A+1]+k,B=p[i+1]+j,BA=p[B]+k,BB=p[B+1]+k;
  return lerp(lerp(lerp(g3(p[AA],x0,y0,z0),g3(p[BA],x0-1,y0,z0),u),lerp(g3(p[AB],x0,y0-1,z0),g3(p[BB],x0-1,y0-1,z0),u),v),lerp(lerp(g3(p[AA+1],x0,y0,z0-1),g3(p[BA+1],x0-1,y0,z0-1),u),lerp(g3(p[AB+1],x0,y0-1,z0-1),g3(p[BB+1],x0-1,y0-1,z0-1),u),v),w)};
 this.fbm=(x,y,o=3)=>{let s=0,a=1,t=0;for(let i=0;i<o;i++){s+=this.n2(x,y)*a;t+=a;a*=.5;x*=2.03;y*=2.03}return s/t}}
const hash=(x,y,z,s)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647)^Math.imul(s|0,1274126177);h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>15,2246822519);return((h^h>>>16)>>>0)/4294967296};
// datos de cada lugar
const DIMS={
 zythos:{n:['Zythos','Zythos'],top:'grass',dirt:'dirt',stone:'stone',liq:'water',tall:'tall',clus:'xteal',sky:['#4fa8e8','#bfe6f5'],night:['#0b1030','#2a2a5c'],cyc:1},
 aurea:{n:['Áurea, el planeta dorado','Áurea, the golden planet'],lv:5,top:'agrass',dirt:'adirt',stone:'astone',liq:'beer',tall:'atall',clus:'xgold',log:'alog',leaf:'aleaves',sky:['#f0a94e','#fff0c4'],night:['#3a2238','#a0603c'],cyc:1},
 rubra:{n:['Rubra, el planeta rojo','Rubra, the red planet'],lv:7,top:'rgrass',dirt:'rdirt',stone:'rstone',liq:'lava',tall:'rtall',clus:'xfire',log:'rlog',leaf:'rleaves',sky:['#8c3345','#f09a70'],night:['#1c0c1c','#5a2030'],cyc:1},
 umbra:{n:['Umbra, el planeta negro','Umbra, the black planet'],lv:9,top:'ugrass',dirt:'udirt',stone:'ustone',liq:'nectar',tall:'utall',clus:'xpur',log:'ulog',leaf:'uleaves',sky:['#120c2c','#4a2f7a'],night:['#070514','#2c1c50'],cyc:0,day:.62},
 camara:{n:['Cámara de clima','Climate chamber'],room:1,sky:['#e8f1f8','#e8f1f8'],cyc:0,day:1,spawn:[.5,31,6.5]},
 base:{n:['Base espacial','Space station'],room:1,space:1,sky:['#04040e','#0c0a20'],cyc:0,day:.25,spawn:[.5,31,9.5]}};
class World{
 constructor(id,seed,edits,old){this.id=id;this.d=DIMS[id];this.seed=seed^strSeed(id);this.N=new Noise(this.seed);this.N2=new Noise(this.seed^99991);this.ch=new Map();this.ed=edits||{};this.hc=new Map();this.bio=bioMap(this);this.old=old&&old.length?new Set(old):null}
 key(a,b){return a+','+b}
 h(x,z){const k=x*65536+z;let v=this.hc.get(k);if(v!==undefined)return v;if(this.hc.size>60000)this.hc.clear();
  const N=this.N,id=this.id;let h;
  if(id==='zythos'){const c=N.fbm(x/170,z/170,2),b=N.fbm(x/52+9,z/52,3),m=sm((N.n2(x/210+40,z/210-17)-.12)*3);h=31.5+c*13+b*6+m*(12+N.fbm(x/38,z/38+70,3)*22)}
  else if(id==='aurea'){h=31+N.fbm(x/70,z/70,2)*15+N.fbm(x/22,z/22,2)*2}
  else if(id==='rubra'){let q=32+N.fbm(x/75,z/75,3)*30;const st=6,f=q/st,i=Math.floor(f);q=(i+sm((f-i-.62)*3.4))*st;h=q+N.n2(x/9,z/9)*.9+1}
  else{h=31+N.fbm(x/64,z/64,3)*18+Math.pow(Math.max(0,N.n2(x/19,z/19+30)),2)*34}
  const d=Math.hypot(x,z+4),t=sm((d-17)/20);if(this.bio&&d>34){const q=this.bio(x,z);if(q.b.id!==BIOL[id].home){h=lerp(h,bioH(this,q.b.id,x,z,h),q.w);if(q.b.liq)h=Math.max(h,SEA+3-Math.max(0,q.w-.55)*40)}}h=lerp(GY+.5,h,t);v=clamp(Math.floor(h),6,CH-14);this.hc.set(k,v);return v}
 gen(cx,cz){const c=new Uint8Array(CH*256),d=this.d,X0=cx*16,Z0=cz*16;
  if(d.room)this.room(c,X0,Z0);else this.land(c,X0,Z0,d);
  const e=this.ed[this.key(cx,cz)];if(e)for(const i in e)c[i]=e[i];
  const o={cx,cz,b:c,mesh:null,liq:null,dirty:true};this.ch.set(this.key(cx,cz),o);this.lc=o;return o}
 land(c,X0,Z0,d){const ST=ID[d.stone],SAND=ID.sand,z0=this.id==='zythos',N=this.N,N2=this.N2,s=this.seed;
  // cuevas: ruido en malla de 4 e interpolado
  const gw=5,gh=CH/4+1,cv=new Float32Array(gw*gw*gh);for(let y=0;y<gh;y++)for(let z=0;z<gw;z++)for(let x=0;x<gw;x++){const wx=X0+x*4,wy=y*4,wz=Z0+z*4,a=N.n3(wx/26,wy/17,wz/26),b=N2.n3(wx/26,wy/17,wz/26);cv[(y*gw+z)*gw+x]=Math.abs(a)+Math.abs(b)}
  const cave=(x,y,z)=>{const i=x>>2,j=y>>2,k=z>>2,u=(x&3)/4,v=(y&3)/4,w=(z&3)/4,q=(a,b,e)=>cv[((j+b)*gw+k+e)*gw+i+a];return lerp(lerp(lerp(q(0,0,0),q(1,0,0),u),lerp(q(0,0,1),q(1,0,1),u),w),lerp(lerp(q(0,1,0),q(1,1,0),u),lerp(q(0,1,1),q(1,1,1),u),w),v)};
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const wx=X0+x,wz=Z0+z,h=this.h(wx,wz),near=Math.hypot(wx,wz+4)<26,col=z*16+x,Q=this.bio(wx,wz),B=Q.b,T=ID[B.top],D=ID[B.dirt],CR=B.crust?ID[B.crust]:0,L=ID[B.liq&&Q.w>.6?B.liq:d.liq],lit=B.id==='meteoro';
   for(let y=0;y<=Math.max(h,SEA);y++){let b=0;
    if(y===0)b=ID.bedrock;else if(y<=h){b=y<h-3?(CR&&y>h-9?CR:ST):y<h?D:T;if(lit&&y===h&&N.n3(wx/7,y/7,wz/7)>.42)b=ID.magma;if(y>=h-2&&h<=SEA+1&&z0&&!CR)b=SAND;else if(y===h&&h<SEA)b=D;else if(z0&&h>50&&y>=h-2&&B.id==='prado')b=ST;
     if(!(h<=SEA+1&&y>h-5)&&!(near&&y>h-6)&&cave(x,y,z)<(y<h-2?.13:.1))b=0;
     else if(b===ST){const r=hash(wx>>1,y>>1,wz>>1,s),r2=hash(wx,y,wz,s+5);if(r2<.62){if(r<.022)b=ID.coalore;else if(r<.04)b=ID.copperore;else if(y<20&&r<.05&&z0)b=ID.tealore}}}
    else b=L;
    c[y*256+col]=b}
   // islas flotantes
   let is=null;if(B.id==='nebulosa'&&(is=isle(this,wx,wz)))for(let y=Math.max(is[1],h+2);y<=is[0];y++)c[y*256+col]=y===is[0]?T:y>is[0]-3?D:hash(wx>>1,y>>1,wz>>1,s)<.05?ID.tealore:ST;
   for(const H of is&&is[0]>h+2?[h,is[0]]:[h]){const top=c[H*256+col],up=(H+1)*256+col;if((top!==T&&top!==ID.magma)||H<SEA||Math.hypot(wx,wz+4)<=7)continue;
     const r=hash(wx,H===h?1:11,wz,s),den=.55+Math.max(-.4,N2.n2(wx/24,wz/24))*1.5;let a=0;for(let i=0;i<B.pl.length;i++){const [k,p]=B.pl[i];a+=i?p:p*den;if(r<a){c[up]=ID[k];break}}
     if(!z0&&!c[up]&&!near&&hash(wx,7,wz,s)<.007)c[up]=ID[d.clus];else if(z0&&!c[up]&&!near&&hash(wx,7,wz,s)<.0012)c[up]=ID.xteal}
   // racimos y setas en cuevas
   for(let y=4;y<h-5;y++){const i=y*256+col;if(!c[i]&&c[i-256]===ST){const r=hash(wx,y,wz,s+3);if(r<.018)c[i]=ID[d.clus];else if(r<.05)c[i]=ID.shroom}}}
  // árboles: un candidato por celda de 7x7, según el bioma
  const G7=7,pad=8;for(let gz=Math.floor((Z0-pad)/G7);gz<=Math.floor((Z0+15+pad)/G7);gz++)for(let gx=Math.floor((X0-pad)/G7);gx<=Math.floor((X0+15+pad)/G7);gx++){
   const tx=gx*G7+(hash(gx,3,gz,s)*5|0),tz=gz*G7+(hash(gx,4,gz,s)*5|0),r=hash(gx,5,gz,s),dc=Math.hypot(tx,tz+4);if(dc<17||Math.hypot(tx-13,tz+10)<11)continue;const Q=this.bio(tx,tz),B=Q.b,den=B.td*(.55+N.n2(tx/60+200,tz/60)*1.5+(B.id==='prado'?-.02:.2));if(r>den)continue;
   if(this.old&&this.old.has(this.key(tx>>4,tz>>4)))continue;let h=this.h(tx,tz);const is=B.id==='nebulosa'&&isle(this,tx,tz);if(is&&is[0]>h+2){h=is[0];if(h>54)continue}else if(h<=SEA+1||(B.id==='prado'&&h>49))continue;
   let q=hash(gx,6,gz,s)*B.tr.reduce((a,t)=>a+t[1],0),k=B.tr[0][0];for(const t of B.tr){q-=t[1];if(q<0){k=t[0];break}}const v=hash(gx,8,gz,s)*20|0,l=treeOf(k,v%5),f=v>>2&3;
   for(const [a,y,b,id,soft] of l){const x=f&1?-a:a,z=f&2?-b:b;this.put(c,X0,Z0,(v&1?z:x)+tx,h+1+y,(v&1?x:z)+tz,id,soft||y<0)}}
  // partidas de antes: en los sectores ya construidos los árboles quedan donde estaban
  if(this.old&&z0)for(let gz=Math.floor((Z0-4)/5);gz<=Math.floor((Z0+19)/5);gz++)for(let gx=Math.floor((X0-4)/5);gx<=Math.floor((X0+19)/5);gx++){const tx=gx*5+(hash(gx,3,gz,s)*4|0),tz=gz*5+(hash(gx,4,gz,s)*4|0);if(!this.old.has(this.key(tx>>4,tz>>4))||hash(gx,5,gz,s)>.14+N.n2(tx/60+200,tz/60)*.7||Math.hypot(tx,tz+4)<13)continue;const h=this.h(tx,tz);if(h<=SEA+1||h>49)continue;this.oldTree(c,X0,Z0,tx,h+1,tz,hash(gx,6,gz,s))}
  this.ship(c,X0,Z0)}
 put(c,X0,Z0,x,y,z,b,soft){x-=X0;z-=Z0;if(x<0||z<0||x>15||z>15||y<1||y>=CH)return;const i=y*256+z*16+x;if(soft&&c[i]&&!REPL[c[i]])return;c[i]=b}
 oldTree(c,X0,Z0,x,y,z,r){const ch=this.N.n2(x/110+77,z/110)>.12,P=(a,b,e,q,s)=>this.put(c,X0,Z0,a,b,e,q,s),H=4+(r*3|0),R=ch?3:2.5,fl=ch?.72:.9,cy=y+H,n=Math.ceil(R),m=Math.ceil(R*fl);
  for(let j=-m;j<=m;j++)for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const q=(a*a+b*b)/(R*R)+(j*j)/(R*R*fl*fl);if(q<1||(q<1.25&&hash(x+a,cy+j,z+b,7)<.5))P(x+a,cy+j,z+b,ID[ch?'bleaves':'leaves'],1)}for(let j=0;j<H;j++)P(x,y+j,z,ID[ch?'blog':'log'])}
 ship(c,X0,Z0){for(let x=-6;x<=6;x++)for(let z=-15;z<=-9;z++)for(let y=GY+1;y<=GY+3;y++){const w=Math.abs(z+12);if((w<=1&&(y<=GY+2||x<4))||(w<=3&&x<=0&&x>=-5&&y<=GY+1))this.put(c,X0,Z0,x,y,z,ID.barrier)}}
 room(c,X0,Z0){const P=(x,y,z,b)=>this.put(c,X0,Z0,x,y,z,ID[b]);
  if(this.id==='camara'){for(let x=-14;x<=14;x++)for(let z=-10;z<=10;z++)for(let y=29;y<=38;y++){const w=Math.abs(x)===14||Math.abs(z)===10;if(y===29||y===38||w)P(x,y,z,y===38&&!w&&x%4===0&&z%3===0?'xneon':y===33&&w?'xdark':w&&y>33&&y<37&&(x%7||Math.abs(z)<10)&&(z%5)?'xglass':'xhull');else if(y===30)P(x,y,z,'xfloor')}
   for(let b=0;b<6;b++)for(let i=0;i<2;i++)for(let z=-5;z<=2;z++)P(-12+b*4+i+(b>2?1:0),30,z,'farmw');
   for(const x of [-10,-6,6,10])for(let z=-5;z<=2;z++)P(x+(x>0?1:0),30,z,'water');
   P(0,31,-8,'console');P(0,31,9,'exitp');P(0,32,9,'exitp');for(const x of [-1,1])for(let y=31;y<34;y++)P(x,y,9,'xdark');P(0,33,9,'xneonp');return}
  // base espacial: plataforma con cúpula, barra y puesto de compras
  for(let x=-20;x<=20;x++)for(let z=-14;z<=14;z++){const e=(x/20.5)**2+(z/14.5)**2;if(e>1)continue;const rim=((Math.abs(x)+1)/20.5)**2+(z/14.5)**2>1||(x/20.5)**2+((Math.abs(z)+1)/14.5)**2>1;
   P(x,29,z,'xdark');P(x,30,z,rim?'xdark':(x%6===0&&z%6===0)?'xneonp':'xfloor');if(rim){P(x,31,z,'xdark');for(let y=32;y<37;y++)P(x,y,z,(x%5===0&&Math.abs(z)>4)||(z%6===0&&Math.abs(x)>17)?'xhull':'xglass');P(x,37,z,'xneon')}
   const dh=Math.round(37+7*Math.sqrt(Math.max(0,1-e)));P(x,dh,z,(x%8===0||z%8===0)?'xhull':'xglass');if(e>.62)for(let y=38;y<dh;y++)P(x,y,z,'xglass')}
  for(let x=-8;x<=8;x++){P(x,31,-5,'counter');if(Math.abs(x)<8&&x%2===0){P(x,31,-9,'barrel');P(x,32,-9,'barrel')}else P(x,31,-9,'shelf');if(x%3===0)P(x,33,-9,'lgold')}
  P(-8,31,-6,'counter');P(-8,31,-7,'counter');for(let x=-6;x<=6;x+=3)P(x,31,-3,'stool');
  for(const [x,z] of [[-12,2],[-8,6],[8,6]]){P(x,31,z,'dtable');P(x+1,31,z,'stool');P(x-1,31,z,'stool');P(x,31,z+1,'stool')}
  for(const z of [-1,0,1,2])P(13,31,z,'counter');for(const z of [-2,3]){P(13,31,z,'xhull');P(13,32,z,'xhull');P(13,33,z,'xhull');P(13,34,z,'lpur')}for(let z=-1;z<3;z++)P(13,34,z,z%2?'wred':'wwhite');
  for(const x of [-2,2])for(let y=31;y<35;y++)P(x,y,12,'rune');for(let x=-1;x<2;x++){P(x,34,12,'rune');for(let y=31;y<34;y++)P(x,y,12,'portal')}}
 chunk(cx,cz){return this.ch.get(this.key(cx,cz))}
 get(x,y,z){if(y<0||y>=CH)return 0;const a=x>>4,e=z>>4;let c=this.lc;if(!c||c.cx!==a||c.cz!==e||c.gone){c=this.ch.get(a+','+e);if(!c)return 0;this.lc=c}return c.b[y*256+(z&15)*16+(x&15)]}
 loaded(x,z){return this.ch.has(this.key(x>>4,z>>4))}
 set(x,y,z,b,quiet){if(y<0||y>=CH)return;const cx=x>>4,cz=z>>4,k=this.key(cx,cz),i=y*256+(z&15)*16+(x&15),c=this.ch.get(k);(this.ed[k]=this.ed[k]||{})[i]=b;if(!c)return;c.b[i]=b;c.mp=null;if(quiet)return;
  const now=[c],lx=x&15,lz=z&15;for(const [a,e] of [[lx===0?-1:lx===15?1:0,0],[0,lz===0?-1:lz===15?1:0]])if(a||e){const n=this.chunk(cx+a,cz+e);if(n&&n.mesh)now.push(n)}
  for(const n of now)n.now=true;this.soft=this.soft||new Set();for(let a=-1;a<=1;a++)for(let e=-1;e<=1;e++){const n=this.chunk(cx+a,cz+e);if(n&&!now.includes(n))this.soft.add(n)}this.softT=performance.now()+450}
}
// ───────────── malla ─────────────
const PAD=14,RG=16+PAD*2,RG2=RG*RG,rB=new Uint8Array(RG2*CH),rS=new Uint8Array(RG2*CH),rL=new Uint8Array(RG2*CH),qB=new Int32Array(RG2*CH*2),tops=new Int16Array(RG2);
const DIRI=[1,-1,RG2,-RG2,RG,-RG];
// cara: esquina base, eje u, eje v
const FC=[[[1,0,1],[0,0,-1],[0,1,0],.8],[[0,0,0],[0,0,1],[0,1,0],.8],[[0,1,1],[1,0,0],[0,0,-1],1],[[0,0,0],[1,0,0],[0,0,1],.58],[[0,0,1],[1,0,0],[0,1,0],.9],[[1,0,0],[-1,0,0],[0,1,0],.9]];
const FU=FC.map(f=>f[1][0]+f[1][1]*RG2+f[1][2]*RG),FV=FC.map(f=>f[2][0]+f[2][1]*RG2+f[2][2]*RG);
// vértice compacto de 16 bytes: posición y capa (Int16), textura, cara y luz (Uint8)
class Buf{constructor(n){this.p=new Int16Array(n*4);this.u=new Uint8Array(n*4);this.l=new Uint8Array(n*4);this.n=0;this.lo=99;this.hi=0}
 reset(){this.n=0;this.lo=99;this.hi=0}
 grow(){const f=(a,C)=>{const b=new C(a.length*2);b.set(a);return b};this.p=f(this.p,Int16Array);this.u=f(this.u,Uint8Array);this.l=f(this.l,Uint8Array)}
 v(x,y,z,u,v,t,s,b,sh,w,f){const i=this.n++,a=i*4;if(a+4>this.p.length)this.grow();this.p[a]=Math.round(x*256);this.p[a+1]=Math.round(y*256);this.p[a+2]=Math.round(z*256);this.p[a+3]=t;this.u[a]=Math.round(u*128);this.u[a+1]=Math.round(v*128);this.u[a+2]=f;this.l[a]=s*17;this.l[a+1]=b*17;this.l[a+2]=sh*255;this.l[a+3]=w;if(y<this.lo)this.lo=y;if(y>this.hi)this.hi=y}}
// A: superficie, C: cuevas sin luz del cielo, D: plantas, B: líquidos
const bufA=new Buf(40000),bufC=new Buf(20000),bufD=new Buf(12000),bufB=new Buf(8000);
function lightRegion(w,cx,cz){let mt=0;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const c=w.chunk(cx+a,cz+b).b,x0=a<0?16-PAD:0,x1=a>0?PAD:16,z0=b<0?16-PAD:0,z1=b>0?PAD:16,dx=PAD+a*16,dz=PAD+b*16;
  for(let y=0;y<CH;y++)for(let z=z0;z<z1;z++){const s=y*256+z*16;rB.set(c.subarray(s+x0,s+x1),y*RG2+(dz+z)*RG+dx+x0)}}
 rS.fill(0);rL.fill(0);let t=0,h=0;
 for(let i=0;i<RG2;i++){let y=CH-1,j=y*RG2+i,l=15;while(y>=0&&!rB[j]){rS[j]=15;y--;j-=RG2}tops[i]=y;if(y>mt)mt=y;while(y>=0&&!OPQ[rB[j]]&&l>0){const b=rB[j];if(LIQ[b])l-=2;else if(KIND[b]===1&&CULL[b]&&!(b===ID.glass||b===ID.xglass||b===ID.bubble))l-=2;if(l<=0)break;rS[j]=l;y--;j-=RG2}}
 mt=Math.min(CH-1,mt+2);
 // solo entran a la cola las casillas con un vecino más oscuro
 for(let z=0;z<RG;z++)for(let x=0;x<RG;x++){const i=z*RG+x;for(let y=mt;y>=1;y--){const j=y*RG2+i,s=rS[j];if(s<2)break;if((x>0&&rS[j-1]<s-1)||(x<RG-1&&rS[j+1]<s-1)||(z>0&&rS[j-RG]<s-1)||(z<RG-1&&rS[j+RG]<s-1)||rS[j-RG2]<s-1)qB[t++]=j}}
 spread(rS,h,t);t=0;const lim=(mt+1)*RG2;for(let j=0;j<lim;j++){const e=LIGHT[rB[j]];if(e){rL[j]=e;qB[t++]=j}}spread(rL,0,t);return mt}
function spread(A,h,t){const M=qB.length;while(h<t){const j=qB[h++],s=A[j]-1;if(s<1)continue;const i=j%RG2,x=i%RG,z=i/RG|0;for(let f=0;f<6;f++){if((f===0&&x===RG-1)||(f===1&&x===0)||(f===4&&z===RG-1)||(f===5&&z===0))continue;const k=j+DIRI[f];if(k<0||k>=A.length||A[k]>=s||OPQ[rB[k]])continue;A[k]=s;if(t<M)qB[t++]=k}}}
const vs=[0,0,0,0],vb=[0,0,0,0],va=[0,0,0,0],AOV=[.5,.68,.84,1];
function meshChunk(w,cx,cz){const mt=lightRegion(w,cx,cz),A=bufA,B=bufB,C=bufC,D=bufD;A.reset();B.reset();C.reset();D.reset();
 for(let y=0;y<=mt;y++)for(let z=0;z<16;z++)for(let x=0;x<16;x++){const j=y*RG2+(z+PAD)*RG+x+PAD,b=rB[j];if(!b)continue;const k=KIND[b];
  if(k===1||k===3){const lq=k===3,top=lq&&rB[j+RG2]!==b?.88:1;
   for(let f=0;f<6;f++){if(f===3&&y===0)continue;const nj=j+DIRI[f],nb=rB[nj]||0;if(y===CH-1&&f===2);else if(OPQ[nb]||(nb===b&&(lq||CULL[b])))continue;if(lq&&f!==2&&KIND[nb]===3)continue;
    const F=FC[f],l=FT[b*6+f],fu=FU[f],fv=FV[f],s0=rS[nj],b0=rL[nj];
    for(let q=0;q<4;q++){const du=(q===1||q===2)?fu:-fu,dv=q>1?fv:-fv,n1=nj+du,n2=nj+dv,n3=n1+dv,o1=OPQ[rB[n1]],o2=OPQ[rB[n2]],o3=OPQ[rB[n3]];let s=s0,e=b0,n=1;if(!o1){s+=rS[n1];e+=rL[n1];n++}if(!o2){s+=rS[n2];e+=rL[n2];n++}if(!o3&&!(o1&&o2)){s+=rS[n3];e+=rL[n3];n++}vs[q]=s/n;vb[q]=e/n;va[q]=(o1&&o2)?0:3-o1-o2-o3}
    const O=lq?B:vs[0]+vs[1]+vs[2]+vs[3]===0?C:A;const st=va[0]+va[2]<va[1]+va[3]?1:0,rt=f===2&&SPIN[b]?hash(cx*16+x,y,cz*16+z,3)*4|0:0;
    for(let i=0;i<4;i++){const q=(i+st)&3,u=(q===1||q===2)?1:0,v=q>1?1:0;let py=F[0][1]+F[1][1]*u+F[2][1]*v;if(lq&&py>0)py=top;
     const uq=(q+rt)&3,U1=(uq===1||uq===2)?1:0,V1=uq>1?1:0;O.v(x+F[0][0]+F[1][0]*u+F[2][0]*v,y+py,z+F[0][2]+F[1][2]*u+F[2][2]*v,U1,1-V1,l,vs[q],Math.max(vb[q],lq||SWAY[b]&8?LIGHT[b]:0),lq?(f===2?wdep(j,u,v):.85):F[3]*AOV[va[q]],lq?((f===2?2:3)|(SWAY[b]&8)):SWAY[b],f+rt*8)}}}
  else if(k===2){const l=FT[b*6],s=rS[j],e=Math.max(rL[j],LIGHT[b]),wx=cx*16+x,wz=cz*16+z,crop=BL[b].crop,ox=crop?0:(hash(wx,8,wz,1)-.5)*.36,oz=crop?0:(hash(wx,9,wz,1)-.5)*.36,dy=crop?-.06:0;
   for(const [x0,z0,x1,z1] of [[.08,.08,.92,.92],[.92,.08,.08,.92]])for(let q=0;q<4;q++){const u=(q===1||q===2)?1:0,v=q>1?1:0;D.v(x+ox+(u?x1:x0),y+v+dy,z+oz+(u?z1:z0),u,1-v,l,s,e,v?1:.8,(v?SWAY[b]:SWAY[b]&8)|4,2)}}
  else if(k===4){const s=Math.max(rS[j],rS[j+RG2]*.9),e=Math.max(rL[j],LIGHT[b]);
   for(const q of BL[b].bx){const [a,y0,z0,X,Y,Z]=q.c,lo=[a,y0,z0],sz=[X-a,Y-y0,Z-z0];for(let f=0;f<6;f++){const nb=rB[j+DIRI[f]]||0;if(OPQ[nb]&&((f===0&&X===1)||(f===1&&a===0)||(f===2&&Y===1)||(f===3&&y0===0)||(f===4&&Z===1)||(f===5&&z0===0)))continue;const F=FC[f],l=BL[b].portal?TEX.swirl0+clamp(y-(w.id==='base'?31:32),0,3)*3+(((cx*16+x+(w.id==='base'?1:0))%3)+3)%3:f===2||f===3?q.t:q.s;
    for(let i=0;i<4;i++){const u=(i===1||i===2)?1:0,v=i>1?1:0,p=[0,1,2].map(c=>lo[c]+(F[0][c]+F[1][c]*u+F[2][c]*v)*sz[c]);let U,V;if(f<2){U=f?p[2]:1-p[2];V=1-p[1]}else if(f<4){U=p[0];V=f===2?p[2]:1-p[2]}else{U=f===4?p[0]:1-p[0];V=1-p[1]}A.v(x+p[0],y+p[1],z+p[2],U,V,l,s,e,F[3],SWAY[b]&8,f)}}}}}
 return [pack(A),pack(B),pack(C),pack(D)]}
const SPIN=new Uint8Array(256);
// profundidad del agua en cada esquina (0 en la orilla): sirve para el color y la espuma
function wdep(j,u,v){let t=0;for(const dx of u?[0,1]:[-1,0])for(const dz of v?[-1,0]:[0,1]){let k=j+dx+dz*RG,d=0;while(d<6&&LIQ[rB[k]]){d++;k-=RG2}t+=d}return t/24}
let QIDX=null;
function pack(b){if(!b.n)return null;if(!QIDX){const N=60000,a=new Uint32Array(N*6);for(let i=0;i<N;i++){const v=i*4,k=i*6;a[k]=v;a[k+1]=v+1;a[k+2]=v+2;a[k+3]=v;a[k+4]=v+2;a[k+5]=v+3}QIDX=new THREE.BufferAttribute(a,1)}
 const g=new THREE.BufferGeometry(),n=b.n*4;g.setIndex(QIDX);g.setDrawRange(0,Math.min(b.n,240000)/4*6);g.setAttribute('pl',new THREE.BufferAttribute(b.p.slice(0,n),4));g.setAttribute('uvf',new THREE.BufferAttribute(b.u.slice(0,n),4));g.setAttribute('lit',new THREE.BufferAttribute(b.l.slice(0,n),4,true));
 const h=(b.hi-b.lo)/2;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(8,b.lo+h,8),Math.hypot(11.6,h+.2));return g}
