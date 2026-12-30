// Biomas, árboles del juego anterior hechos con bloques e islas flotantes
'use strict';
// g: gravedad · tr: [árbol, peso] · td: densidad · pl: [planta, probabilidad] · tint: color de la niebla · mo: partículas en el aire
const BIO={
 prado:{n:['Pradera de Zythos','Zythos meadow'],top:'grass',dirt:'dirt',td:.42,tr:[['roble',5],['manzano',2],['lucero',2],['abedul',2],['mora',2]],pl:[['tall',.2],['fl1',.012],['fl2',.014],['fl3',.012]],mo:['#fff3b0',.35]},
 pinar:{n:['Pinar de luceros','Starlit pinewood'],top:'grass',dirt:'dirt',td:.72,tr:[['pino',7],['lucero',2],['abedul',2],['mora',1]],pl:[['tall',.16],['shroom',.012],['fl3',.02]],tint:'#9fd8d0',mo:['#d9ffd0',.5]},
 oro:{n:['Bosque dorado','Golden forest'],top:'agrass',dirt:'adirt',td:.46,tr:[['nube',5],['farol',3],['hongoro',3],['palma',3]],pl:[['atall',.16],['gfl',.03]],tint:'#ffdf9a',mo:['#ffdf80',.7]},
 coral:{n:['Arrecife seco','Dry reef'],top:'rgrass',dirt:'rdirt',td:.5,tr:[['coral',5],['lunares',3],['rizos',4],['setas',4],['tubos',4]],pl:[['rtall',.16],['rfl',.03]],tint:'#ffc0a8',mo:['#ffb59a',.5]},
 estelar:{n:['Bosque estelar','Star forest'],top:'ugrass',dirt:'udirt',td:.54,tr:[['medusa',4],['estrella',4],['burbujas',4],['lunas',4]],pl:[['utall',.17],['ufl',.03]],tint:'#b7a0ff',mo:['#c9a8ff',1]},
 luna:{n:['Cráteres lunares','Moon craters'],top:'moon',dirt:'moon',crust:'mrock',g:.36,td:.2,tr:[['roca',5],['roca2',3]],pl:[['xteal',.0016]],tint:'#aeb8dc',mo:['#ffffff',.25]},
 cristal:{n:['Campos de cristal','Crystal fields'],top:'cgrass',dirt:'cdirt',td:.5,tr:[['aguja',5],['aguja2',4],['burbujas',2]],pl:[['ctall',.16],['xteal',.004],['ufl',.012]],tint:'#a8f5ea',mo:['#a8fff4',.9]},
 nebulosa:{n:['Islas de la nebulosa','Nebula isles'],top:'ngrass',dirt:'ndirt',g:.5,td:.5,tr:[['medusa',4],['lunas',3],['estrella',4]],pl:[['ntall',.17],['ufl',.02]],tint:'#ffb8ec',mo:['#ffc4f0',1]},
 meteoro:{n:['Campo de meteoros','Meteor field'],top:'basalt',dirt:'basalt',crust:'basalt',liq:'lava',td:.34,tr:[['meteoro',4],['meteoro2',3],['colada',3]],pl:[['ember',.03]],tint:'#e08a6a',mo:['#ff9a4a',1]},
 panal:{n:['Colinas de panal','Honeycomb hills'],top:'agrass',dirt:'adirt',td:.55,tr:[['panal',6],['farol',2],['hongoro',2]],pl:[['atall',.14],['gfl',.05]],mo:['#ffdf80',.7]}};
for(const k in BIO)BIO[k].id=k;
const BIOL={zythos:{home:'prado',l:['pinar','oro','coral','estelar','luna','cristal','nebulosa','meteoro'],c:96},aurea:{home:'oro',l:['oro','panal'],c:120},rubra:{home:'coral',l:['coral','meteoro'],c:120},umbra:{home:'estelar',l:['estelar','luna','nebulosa','cristal'],c:120}};
// mapa de biomas: celdas irregulares; alrededor de la llegada siempre están los ocho
const bioMap=function(w){const L=BIOL[w.id];if(!L)return null;const s=w.seed,C=L.c,ring={},N=w.N2;const l=L.l.slice(),r=rngOf(s^4242);for(let i=l.length-1;i>0;i--){const j=r()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}
 [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]].forEach((q,i)=>ring[q]=l[i%l.length]);
 const name=(i,j)=>!i&&!j?L.home:ring[i+','+j]||(w.id==='zythos'&&hash(i,77,j,s)<.16?'prado':L.l[hash(i,78,j,s)*L.l.length|0]),cc=new Map();
 return(x,z)=>{const k=x*65536+z;let v=cc.get(k);if(v)return v;if(cc.size>40000)cc.clear();const X=x+N.n2(x/38+5,z/38)*15,Z=z+4+N.n2(x/38,z/38+90)*15,ci=Math.round(X/C),cj=Math.round(Z/C);let a=1e9,b=1e9,p=null;
  for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){const o=i||j?.3:0,d=Math.hypot(X-(i+(hash(i,71,j,s)-.5)*o)*C,Z-(j+(hash(i,72,j,s)-.5)*o)*C);if(d<a){b=a;a=d;p=[i,j]}else if(d<b)b=d}
  v={b:BIO[name(p[0],p[1])],w:sm((b-a)/30)};cc.set(k,v);return v}};
// cráteres de la luna: hondonada con borde levantado
function crater(x,z,s){let h=0;const C=26,gx=Math.floor(x/C),gz=Math.floor(z/C);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=gx+i,b=gz+j;if(hash(a,61,b,s)<.25)continue;const R=4+hash(a,62,b,s)*8,d=Math.hypot(x-(a+.2+hash(a,63,b,s)*.6)*C,z-(b+.2+hash(a,64,b,s)*.6)*C)/R;if(d<1)h+=(d*d-1)*R*.52+1.6*d*d;else if(d<1.5)h+=1.6*(1.5-d)*2}return h}
function bioH(w,id,x,z,h){const N=w.N;
 if(id==='luna')return 34+N.fbm(x/60,z/60,2)*7+crater(x,z,w.seed);
 if(id==='cristal')return Math.max(28,h*.5+16.5+Math.abs(N.n2(x/17,z/17))*7);
 if(id==='nebulosa')return 29.5+N.fbm(x/45,z/45,3)*9;
 if(id==='meteoro'){const r=1-Math.abs(N.n2(x/34,z/34))*2.2;return 27.5+r*r*9+N.fbm(x/13,z/13,2)*3-Math.max(0,crater(x+500,z,w.seed)*-.5)}
 if(id==='panal')return h+Math.max(0,N.n2(x/21,z/21))*9;
 return Math.max(h,28)}
// islas flotantes de la nebulosa: [arriba, abajo] o null
function isle(w,x,z){const C=30,gx=Math.floor(x/C),gz=Math.floor(z/C),s=w.seed;let best=null;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=gx+i,b=gz+j;if(hash(a,51,b,s)<.12)continue;const R=5+hash(a,52,b,s)*8,cx=(a+.25+hash(a,53,b,s)*.5)*C,cz=(b+.25+hash(a,54,b,s)*.5)*C,d=(Math.hypot(x-cx,z-cz)+w.N.n2(x/6,z/6)*2.2)/R;if(d>=1)continue;const cy=42+Math.floor(hash(a,55,b,s)*13),bi=w.bio(Math.round(cx),Math.round(cz));if(bi.b.id!=='nebulosa'||bi.w<.5)continue;const t=cy+Math.round((1-d*d)*1.6),q=cy-Math.floor((1-d)*(R*.95)+Math.max(0,w.N.n2(x/4,z/4))*3);if(!best||t>best[0])best=[t,q]}return best}
// ───────── árboles ─────────
// cada diseño llena un mapa de casillas relativas al pie del tronco; hay 5 variantes de cada uno
const TREES={},TCACHE={};
function treeOf(k,v){const c=k+v;if(TCACHE[c])return TCACHE[c];const M=new Map(),r=rngOf(strSeed('arbol'+c)),R=(a,b)=>a+r()*(b-a),ri=(a,b)=>a+(r()*(b-a+1)|0);
 const T={r,R,ri,M,put(x,y,z,b,soft){x=Math.round(x);y=Math.round(y);z=Math.round(z);if(Math.abs(x)>8||Math.abs(z)>8||y<-6||y>22)return;const q=x+','+y+','+z;if(soft&&M.has(q))return;M.set(q,[x,y,z,ID[b],soft?1:0])},
  has:(x,y,z)=>M.has(Math.round(x)+','+Math.round(y)+','+Math.round(z)),
  line(a,b,k){const n=Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2]))*1.5)||1;for(let i=0;i<=n;i++)T.put(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n),lerp(a[2],b[2],i/n),k)},
  // elipsoide; f: fracción de orilla irregular; alt: [bloque, probabilidad en la superficie]
  blob(x,y,z,A,B,k,alt,lo=-99){const a=Math.ceil(A)+1,b=Math.ceil(B)+1;for(let j=-b;j<=b;j++)for(let i=-a;i<=a;i++)for(let l=-a;l<=a;l++){if(j<lo)continue;const q=(i*i+l*l)/(A*A)+j*j/(B*B);if(q<=1||(q<1.22&&r()<.45))T.put(x+i,y+j,z+l,alt&&q>.55&&r()<alt[1]?alt[0]:k,1)}},
  roots(k,n=4){for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]].slice(0,n))if(r()<.8){T.put(a,0,b,k);T.put(a,-1,b,k,1)}},
  arms(n,f){const o=r()*6.3;for(let i=0;i<n;i++)f(o+i/n*Math.PI*2+R(-.25,.25),i)}};
 TREES[k](T);return TCACHE[c]=[...M.values()].sort((a,b)=>a[4]-b[4])}
Object.assign(TREES,{
 roble(T){const H=T.ri(4,6);T.line([0,-1,0],[0,H+2,0],'log');T.roots('log');T.arms(4,a=>{const x=Math.cos(a)*2.6,z=Math.sin(a)*2.6,y=H+T.R(.4,2);T.line([0,H-1,0],[x,y,z],'log');T.blob(x*1.1,y+1,z*1.1,T.R(2,2.6),1.7,'leaves')});T.blob(0,H+3.4,0,2.9,2,'leaves')},
 manzano(T){const H=T.ri(3,4);T.line([0,-1,0],[0,H+2,0],'log');T.roots('log');T.arms(3,a=>T.line([0,H-1,0],[Math.cos(a)*2,H+1,Math.sin(a)*2],'log'));T.blob(0,H+2.4,0,4,2.7,'leaves',['appleaves',.13],-1.6)},
 abedul(T){const H=T.ri(7,9);T.line([0,-1,0],[0,H,0],'blog');T.roots('blog',2);T.arms(5,(a,i)=>{const y=H-3.5+i*.75,d=2.2;T.line([0,y-1.5,0],[Math.cos(a)*d,y,Math.sin(a)*d],'blog');T.blob(Math.cos(a)*d*1.15,y+.6,Math.sin(a)*d*1.15,1.8,1.25,'bleaves')});T.blob(0,H+1,0,2.3,1.6,'bleaves')},
 lucero(T){const H=T.ri(3,4);T.line([0,-1,0],[0,H+6,0],'log');T.roots('log');T.blob(0,H+2,0,3.9,2.1,'leaves',['sleaves',.15],-1.4);T.blob(0,H+6,0,2.7,1.9,'leaves',['sleaves',.18])},
 pino(T){const H=T.ri(11,15);T.line([0,-1,0],[0,H-4,0],'log');T.roots('log');for(let y=3;y<=H+1;y++){const t=(H+2-y)/(H-1),s=(H-y)%3,R=Math.max(.3,t*4.1*(s===0?.62:s===1?.82:1.05));for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){const d=Math.hypot(a,b);if(d<=R||(d<R+.5&&T.r()<.35))T.put(a,y-(d>R-1&&s===2&&R>2?1:0),b,'pleaves',1)}T.put(0,y,0,'pleaves',1)}T.put(0,H+2,0,'pleaves',1)},
 mora(T){T.blob(0,.4,0,T.R(1.5,2.2),1.5,'bush',null,0)},
 nube(T){const H=T.ri(4,5);T.line([0,-1,0],[0,H+3,0],'alog');T.roots('alog');T.arms(5,a=>{const x=Math.cos(a)*2.8,z=Math.sin(a)*2.8;T.line([0,H-1,0],[x*.8,H+1,z*.8],'alog');T.blob(x,H+1+T.R(0,1),z,1.9,1.8,'aleaves')});T.arms(3,a=>T.blob(Math.cos(a)*1.7,H+4,Math.sin(a)*1.7,2,1.8,'aleaves'));T.blob(0,H+5.4,0,1.8,1.5,'aleaves')},
 farol(T){const H=T.ri(5,6);let x=0,z=0;const p=T.r()*6.3;for(let y=-1;y<=H;y++){const nx=Math.sin(y*.8+p)*.9,nz=Math.cos(y*.7+p)*.6;T.line([x,y,z],[nx,y,nz],'alog');if(y<2){T.put(nx+1,y,nz,'alog');T.put(nx,y,nz+1,'alog')}x=nx;z=nz}
  T.arms(5,(a,i)=>{let px=x,py=H,pz=z;const L=T.R(3,4.4),u=i%2?3.2:1.6;for(let k=1;k<=8;k++){const t=k/8,X=x+Math.cos(a)*L*t,Z=z+Math.sin(a)*L*t,Y=H+Math.sin(t*Math.PI*.8)*u;T.line([px,py,pz],[X,Y,Z],'alog');px=X;py=Y;pz=Z}T.put(px,py-1,pz,'fence');T.put(px,py-2,pz,'lantern')});T.line([x,H,z],[x,H+3,z],'alog');T.put(x+1,H+3,z,'alog');T.put(x+2,H+3,z,'alog');T.put(x+2,H+2,z,'lantern')},
 hongoro(T){const H=T.ri(5,7),w=T.r()<.6;for(let y=-1;y<=H;y++)for(const [a,b] of w?[[0,0],[1,0],[0,1],[1,1]]:[[0,0]])T.put(a,y,b,'stem');if(w)for(const [a,b] of [[-1,0],[0,2],[2,1],[1,-1]])T.put(a,0,b,'stem');cup(T,w?.5:0,H,w?.5:0,w?4.9:3.7,3.4,'acap')},
 palma(T){const H=T.ri(6,8),l=T.R(-1.6,1.6),m=T.R(-1.6,1.6),f=y=>(y/H)**2;for(let y=-1;y<=H;y++)T.put(l*f(Math.max(0,y)),y,m*f(Math.max(0,y)),'alog');T.roots('alog');T.arms(8,(a,i)=>{const L=T.R(3.6,4.8),u=i%2?1.9:.8;for(let k=0;k<=9;k++){const t=k/9,X=l+Math.cos(a)*L*t,Z=m+Math.sin(a)*L*t,Y=H+Math.sin(t*2.7)*u-t*t*2;T.put(X,Y,Z,'aleaves',1);if(t>.2&&t<.8){T.put(X-Math.sin(a)*.9,Y-.2,Z+Math.cos(a)*.9,'aleaves',1)}}});T.blob(l,H+.6,m,1.3,1,'aleaves')},
 coral(T){const go=(x,y,z,a,u,L,n)=>{const X=x+Math.cos(a)*L*(1-u),Y=y+L*(.45+u*.6),Z=z+Math.sin(a)*L*(1-u);T.line([x,y,z],[X,Y,Z],'coral');if(!n){T.put(X,Y+1,Z,'coral');return}const k=2;for(let i=0;i<k;i++)go(X,Y,Z,a+(i-(k-1)/2)*1.25+T.R(-.3,.3),T.R(.3,.75),L*.72,n-1)};const H=T.ri(2,3);T.line([0,-1,0],[0,H,0],'coral');T.roots('coral');T.arms(3,a=>go(0,H,0,a,T.R(.35,.6),3.5,2))},
 lunares(T){const H=T.ri(3,4),R=T.R(3.4,4.2);T.line([0,-1,0],[0,H+2,0],'rlog');T.roots('rlog');T.arms(4,a=>T.line([0,H-1,0],[Math.cos(a)*2,H+1,Math.sin(a)*2],'rlog'));const c=H+R,n=Math.ceil(R);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(let k=-n;k<=n;k++)if(Math.hypot(i,j,k)<=R+.15)T.put(i,c+j,k,'rleaves',1);for(let i=0;i<18;i++){const y=1-(i+.5)/9,q=Math.sqrt(1-y*y),a=i*2.4;let d=R+1.2;while(d>1&&!T.has(Math.cos(a)*q*d,c+y*d,Math.sin(a)*q*d))d-=.2;T.put(Math.cos(a)*q*d,c+y*d,Math.sin(a)*q*d,'rspot')}},
 rizos(T){const H=T.ri(4,6);for(let y=-1;y<=H;y++){const a=y*.9;T.put(0,y,0,'coral');T.put(Math.cos(a)*.9,y,Math.sin(a)*.9,'coral')}T.roots('coral');T.arms(5,(a,i)=>{const S=T.R(2.6,3.6),u=i%2?3.6:2;let px=0,py=H,pz=0;for(let k=1;k<=16;k++){const t=k/16;let d,y;if(t<.6){const q=t/.6;d=q*S;y=H+Math.sin(q*Math.PI*.5)*u}else{const q=(t-.6)/.4*Math.PI*1.35;d=S+Math.sin(q)*1.35;y=H+u-1.3+Math.cos(q)*1.3}T.line([px,py,pz],[Math.cos(a)*d,y,Math.sin(a)*d],'coral');px=Math.cos(a)*d;py=y;pz=Math.sin(a)*d}})},
 setas(T){const H=T.ri(7,9);T.line([0,-1,0],[0,H,0],'stem');cup(T,0,H,0,3.2,2,'rcap');const a=T.r()*6.3;for(const [q,y,d,R] of [[a,H-3,3,2.6],[a+2.6,H-4,2.8,2.4]]){const x=Math.cos(q)*d,z=Math.sin(q)*d;T.line([0,y-2,0],[x,y-1,z],'stem');T.put(x,y,z,'stem');cup(T,x,y,z,R,1.6,'rcap')}for(let i=0;i<2;i++){const q=a+1.2+i*3,x=Math.round(Math.cos(q)*3),z=Math.round(Math.sin(q)*3);T.line([x,-1,z],[x,1,z],'stem');cup(T,x,1,z,1.4,1.2,'rcap')}},
 tubos(T){for(let i=0;i<7;i++){const a=i*2.4,d=i?1+i*.22:0,h=i?T.ri(1,3):4;T.line([Math.cos(a)*d,-1,Math.sin(a)*d],[Math.cos(a)*d,h-1,Math.sin(a)*d],'coral')}T.put(0,4,0,'rspot')},
 medusa(T){const H=T.ri(7,9),R=T.R(4,4.8);for(let y=-1;y<=H;y++){const a=y*.6;T.put(Math.sin(a)*.7,y,Math.cos(a)*.7,'ulog');if(y<2||y>H-2)T.put(Math.sin(a)*.7+1,y,Math.cos(a)*.7,'ulog')}T.roots('ulog');const n=Math.ceil(R),B=3.6;for(let i=-n;i<=n;i++)for(let k=-n;k<=n;k++)for(let j=0;j<=4;j++){const q=(i*i+k*k)/(R*R)+j*j/(B*B);if(q<=1.02&&(q>.52||j===0&&q>.3))T.put(i,H+j,k,'jelly',1)}
  for(let i=-n;i<=n;i++)for(let k=-n;k<=n;k++){const d=Math.hypot(i,k);if(d>R-1.7&&d<=R&&T.r()<.42){const l=T.ri(2,5);for(let j=1;j<=l;j++)T.put(i,H-j,k,'tent',1)}}},
 estrella(T){const H=T.ri(4,6);T.line([0,-1,0],[0,H+3,0],'ulog');T.roots('ulog');T.arms(5,a=>{const x=Math.cos(a)*2.9,z=Math.sin(a)*2.9;T.line([0,H-1,0],[x*.8,H+1,z*.8],'ulog');T.blob(x,H+1+T.R(0,1.2),z,2.1,1.8,'nleaves')});T.blob(0,H+4,0,2.9,2.1,'nleaves')},
 burbujas(T){const H=T.ri(4,5);T.line([0,-1,0],[0,H,0],'ulog');T.roots('ulog');T.arms(4,(a,i)=>{const d=i%2?3.4:3,x=Math.cos(a)*d,z=Math.sin(a)*d,y=H+(i%2?.4:2.6);T.line([0,H-1,0],[x,y,z],'ulog');const R=i%2?1.1:1.45;ball(T,x,y+R+.4,z,R,'bubble');if(i%2)T.blob(x*.5,y,z*.5,1.3,1,'uleaves')});T.line([0,H,0],[0,H+5,0],'ulog');ball(T,0,H+7.4,0,1.9,'bubble')},
 lunas(T){const H=T.ri(5,7),p=T.r()*6.3;let x=0,z=0;for(let y=-1;y<=H;y++){const nx=Math.sin(y*.75+p)*1.1-Math.sin(p)*1.1*(y<1?1:0),nz=Math.cos(y*.6+p)*.7;T.line([x,y-(y>-1?1:0),z],[nx,y,nz],'ulog');x=nx;z=nz}T.roots('ulog');T.arms(4,(a,i)=>{const d=2.7,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,Y=H+T.R(-.5,1.8);T.line([x,H-1,z],[X,Y,Z],'ulog');T.blob(X,Y+.8,Z,1.7,1.1,'uleaves');if(i%2)moonS(T,X+Math.cos(a)*.9,Y+2.4,Z+Math.sin(a)*.9,1.9,a)});T.blob(x,H+1.5,z,2,1.4,'uleaves');moonS(T,x,H+5,z,2.7,p)},
 roca(T){const R=T.R(1.6,3.2);ball(T,0,R*.35,0,R,'mrock',1);for(let i=0;i<4;i++){const a=T.r()*6.3,y=T.R(.1,.8),q=Math.sqrt(1-y*y);T.M.delete([Math.cos(a)*q*R,R*.35+y*R,Math.sin(a)*q*R].map(Math.round).join())}},
 roca2(T){T.line([0,-1,0],[0,T.ri(1,3),0],'mrock');for(let i=0;i<4;i++)T.put(T.ri(-1,1),0,T.ri(-1,1),'mrock')},
 aguja(T){spike(T,0,0,T.R(8,15),T.R(1.5,2.3),'xcry');T.arms(3,a=>spike(T,Math.cos(a)*2.2,Math.sin(a)*2.2,T.R(3,6),1,'bteal'))},
 aguja2(T){spike(T,0,0,T.R(6,11),T.R(1.2,1.9),T.r()<.5?'bpur':'xcry');T.arms(4,a=>spike(T,Math.cos(a)*2,Math.sin(a)*2,T.R(2,5),.9,'xcry'))},
 meteoro(T){const R=T.R(2.4,3.8);met(T,R)},meteoro2(T){met(T,T.R(1.3,2))},
 colada(T){const H=T.ri(4,8);for(let y=-1;y<=H;y++){const q=lerp(2.2,.7,Math.max(0,y)/H);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(Math.hypot(a,b)<=q)T.put(a,y,b,T.r()<.13+(y===H?.5:0)?'magma':'basalt')}},
 panal(T){for(let i=0;i<7;i++){const a=i*1.05,d=i?2.1:0,h=T.ri(2,5)+(i?0:4),x=Math.cos(a)*d,z=Math.sin(a)*d;for(const [p,q] of [[0,0],[1,0],[0,1]])T.line([x+p,-2,z+q],[x+p,h,z+q],'honey')}}});
function cup(T,x,y,z,R,B,k){const n=Math.ceil(R)+1;for(let i=-n;i<=n;i++)for(let l=-n;l<=n;l++){const d=Math.hypot(i+Math.round(x)-x,l+Math.round(z)-z);if(d>R+.1)continue;const X=Math.round(x)+i,Z=Math.round(z)+l,h=B*Math.sqrt(Math.max(0,1-(d/R)**2));for(let j=0;j<=Math.max(0,Math.round(h));j++)if(j>=h-1.6||d>R-1.2)T.put(X,y+j,Z,k);else if(j===0)T.put(X,y,Z,'stem');if(d>R-1.05&&R>2.4)T.put(X,y-1,Z,k)}}
function ball(T,x,y,z,R,k,solid){const n=Math.ceil(R);x=Math.round(x);y=Math.round(y);z=Math.round(z);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(let l=-n;l<=n;l++){const d=Math.hypot(i,j,l);if(d<=R+.1&&(solid||d>R-1.2))T.put(x+i,y+j,z+l,k)}}
function moonS(T,x,y,z,R,a){const n=Math.ceil(R);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)if(Math.hypot(i,j)<=R+.1&&Math.hypot(i-R*.55,j-R*.3)>R*.82)T.put(x+Math.cos(a+1.57)*i,y+j,z+Math.sin(a+1.57)*i,'moonb')}
function spike(T,x,z,H,R,k){const lx=T.R(-.22,.22),lz=T.R(-.22,.22);for(let y=-2;y<=H;y++){const q=R*(1-Math.max(0,y)/H*.85),n=Math.ceil(q);for(let i=-n;i<=n;i++)for(let l=-n;l<=n;l++)if(Math.abs(i)+Math.abs(l)<=q+.25)T.put(x+lx*y+i,y,z+lz*y+l,k)}}
function met(T,R){const n=Math.ceil(R);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(let l=-n;l<=n;l++){const d=Math.hypot(i,j,l)+T.R(-.3,.3);if(d>R)continue;T.put(i,j+R*.45,l,d<R*.4?(T.r()<.5?'tealore':'copperore'):T.r()<.24?'magma':'basalt')}T.arms(7,a=>{const q=R+T.R(.8,1.8);T.put(Math.cos(a)*q,0,Math.sin(a)*q,T.r()<.3?'magma':'basalt',1)})}
