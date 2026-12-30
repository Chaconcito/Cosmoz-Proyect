// Texturas de bloques, definición de bloques, objetos, recetas e íconos. Todo dibujado por código, salvo maltas y cristales (arte del proyecto).
'use strict';
const S={lang:'es',music:.5,sfx:.7,dist:6,sens:1,calm:false,map:1,tc:0};
try{Object.assign(S,JSON.parse(localStorage.getItem('cosmoz_bloques_cfg')||'{}'))}catch(e){}
const _=(es,en)=>S.lang==='en'?en:es, tr=o=>o?(Array.isArray(o)?_(o[0],o[1]):o[S.lang]||o.es):'';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function rngOf(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const strSeed=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const TS=32;                       // tamaño de cada capa
const TEX={},LAYERS=[];            // nombre → capa
function tex(name,fn,size=16){const c=mk(size,size),x=c.getContext('2d',{willReadFrequently:true}),r=rngOf(strSeed(name));
 const p={x,r,px(a,b,col){x.fillStyle=col;x.fillRect(a,b,1,1)},rect(a,b,w,h,col){x.fillStyle=col;x.fillRect(a,b,w,h)},
  noise(cols,s=1){for(let j=0;j<16;j+=1)for(let i=0;i<16;i+=s){x.fillStyle=cols[r()*cols.length|0];x.fillRect(i,j,s,1)}},
  spots(col,n,w=2,h=1){x.fillStyle=col;for(let i=0;i<n;i++)x.fillRect(r()*16|0,r()*16|0,w,h)},
  use(n){x.drawImage(LAYERS[TEX[n]],0,0,16,16)},clear(){x.clearRect(0,0,size,size)}};
 fn(p);const o=mk(TS,TS),ox=o.getContext('2d',{willReadFrequently:true});ox.imageSmoothingEnabled=false;ox.drawImage(c,0,0,TS,TS);
 TEX[name]=LAYERS.length;LAYERS.push(o)}
const DIRT=['#8a5c3e','#94654a','#7d5237','#8f6043','#9c6d4e'];
function ground(name,top,dirt,hi){ // césped de un planeta: arriba, lado y tierra
 tex(name+'_t',p=>{p.noise(top);p.spots(hi,9,1,2);p.spots(top[0],8,2,1)});
 tex(name+'_d',p=>{p.noise(dirt);p.spots(dirt[2],7,2,2);p.spots(dirt[4]||dirt[0],5,2,1)});
 tex(name+'_s',p=>{p.use(name+'_d');for(let i=0;i<16;i++){const h=3+(p.r()*3|0);for(let j=0;j<h;j++)p.px(i,j,top[p.r()*top.length|0]);p.px(i,h,dirt[2])}p.rect(0,0,16,1,hi)})}
function rock(name,cols){tex(name,p=>{p.noise(cols,2);for(let i=0;i<6;i++){const a=p.r()*12|0,b=p.r()*15|0;p.rect(a,b,3+p.r()*3|0,1,cols[0]);p.rect(a+1,b+1,3,1,cols[cols.length-1])}})}
function cob(name,cols){tex(name,p=>{p.rect(0,0,16,16,cols[0]);for(const [a,b,w,h] of [[0,0,5,4],[6,0,5,3],[12,0,4,5],[0,5,4,5],[5,4,6,5],[12,6,4,4],[0,11,6,5],[7,10,4,6],[12,11,4,5]]){p.rect(a,b,w,h,cols[1]);p.rect(a,b,w-1,h-1,cols[2]);p.rect(a,b,w-1,1,cols[3])}for(let i=0;i<14;i++)p.px(p.r()*16|0,p.r()*16|0,cols[1])})}
function wood(name,bark,ring){tex(name+'_s',p=>{for(let i=0;i<16;i++){const c=bark[p.r()*bark.length|0];p.rect(i,0,1,16,c)}for(let i=0;i<9;i++)p.rect(p.r()*16|0,p.r()*13|0,1,3+p.r()*3|0,bark[0])});
 tex(name+'_t',p=>{p.rect(0,0,16,16,bark[0]);p.rect(1,1,14,14,ring[0]);for(let i=0;i<3;i++){const k=3+i*2;p.x.strokeStyle=ring[1];p.x.strokeRect(k-.5+.0,k-.5,17-2*k,17-2*k)}p.rect(7,7,2,2,ring[1])})}
function plank(name,c){tex(name,p=>{for(let r=0;r<4;r++){p.rect(0,r*4,16,4,c[r%2]);for(let i=0;i<9;i++)p.rect(p.r()*13|0,r*4+(p.r()*3|0),3,1,c[p.r()*2|0?2:1]);p.rect(0,r*4,16,1,c[3]);p.rect(0,r*4+3,16,1,c[4]);p.rect((r*6+3)%16,r*4,1,4,c[4])}})}
function leaf(name,c){tex(name,p=>{p.noise(c);for(let i=0;i<20;i++)p.rect(p.r()*15|0,p.r()*15|0,2,1,c[c.length-1]);for(let i=0;i<16;i++)p.rect(p.r()*15|0,p.r()*15|0,1,2,c[0]);const d='#'+new THREE.Color(c[0]).multiplyScalar(.72).getHexString();for(let i=0;i<13;i++)p.rect(p.r()*16|0,p.r()*16|0,1,1,d)})}
function tuft(name,c){tex(name,p=>{for(let i=0;i<11;i++){let a=1+i*1.35|0,h=5+p.r()*8|0,l=(p.r()*3|0)-1;for(let j=0;j<h;j++)p.px(clamp(a+(j>h*.6?l:0),0,15),15-j,c[j<3?0:j<h*.7?1:2])}})}
function flower(name,col,mid,leafc='#4c9a45'){tex(name,p=>{p.rect(7,8,1,8,leafc);p.rect(5,12,2,1,leafc);p.rect(8,11,2,1,leafc);p.px(5,11,leafc);p.px(10,10,leafc);p.rect(6,3,3,5,col);p.rect(5,4,5,3,col);p.rect(7,5,1,1,mid);p.px(6,4,'#fff')})}
function ore(name,base,c){tex(name,p=>{p.use(base);for(const [a,b] of [[2,3],[9,1],[6,7],[12,9],[2,11],[8,12]]){p.rect(a,b,3,2,c[0]);p.rect(a+1,b-1,1,1,c[1]);p.px(a+1,b,c[2]);p.px(a+2,b+2,c[0])}})}
function liquid(name,c){tex(name,p=>{const q=Math.PI/8;for(let j=0;j<16;j++)for(let i=0;i<16;i++){const v=Math.sin(i*q+Math.sin(j*q)*1.6)+Math.sin(j*q*2+Math.cos(i*q)*1.3)*.8+(p.r()-.5)*.5;p.px(i,j,v>1.35?c[3]:v>.3?c[2]:v>-.7?c[1]:c[0])}})}
function metal(name,c){tex(name,p=>{p.rect(0,0,16,16,c[1]);p.rect(0,0,16,1,c[2]);p.rect(0,0,1,16,c[2]);p.rect(0,15,16,1,c[0]);p.rect(15,0,1,16,c[0]);for(const [a,b] of [[2,2],[13,2],[2,13],[13,13]])p.px(a,b,c[0]);p.rect(4,7,8,1,c[0]);p.rect(4,8,8,1,c[2])})}
function lamp(name,c){tex(name,p=>{p.rect(0,0,16,16,'#6b4a35');p.rect(1,1,14,14,c[0]);p.rect(2,2,12,12,c[1]);p.rect(4,4,8,8,c[2]);p.rect(7,1,2,14,c[0]);p.rect(1,7,14,2,c[0]);p.rect(3,3,2,2,'#fff')})}
function buildTextures(IM){
 ground('grass',['#69b64c','#73c053','#7cc95a','#62ad47'],DIRT,'#93da6d');
 ground('agrass',['#e0b343','#e8bf50','#d6a639','#efca62'],['#a9763a','#b48043','#99692f','#ad7a3d','#c08c4d'],'#fae08c');
 ground('rgrass',['#c9563c','#d36245','#bd4b35','#db7050'],['#8d4433','#98493a','#7d3a2b','#934838','#a65645'],'#f09070');
 ground('ugrass',['#5d458c','#674e99','#523c7e','#735aa8'],['#3e3350','#463a5b','#342a45','#413553','#54466b'],'#a284e0');
 rock('stone',['#7d8088','#898c94','#9296a0','#a0a4ad']);cob('cobble',['#5d6068','#767a83','#90949e','#aeb2bb']);
 rock('astone',['#b78f58','#c39b63','#cda76f','#dcb983']);rock('rstone',['#6b3a38','#783f3c','#854945','#985852']);rock('ustone',['#373049','#403853','#4a415f','#5a5073']);
 tex('sand',p=>{p.noise(['#ecd9a0','#e6d195','#f1e0ac','#e0c98a']);p.spots('#d6bd7c',7,2,1)});
 tex('bed0',p=>p.noise(['#2b2833','#3b3745','#4a4557','#211e28'],2));
 wood('log',['#6d4a30','#7a5538','#845d3e','#5f3f28'],['#c99a62','#a87845']);
 wood('alog',['#a87c3c','#b58845','#c09350','#966c31'],['#f1d58d','#cfa957']);wood('rlog',['#4c2a28','#583230','#643a37','#40211f'],['#c97b5e','#a05a45']);wood('ulog',['#2c2440','#352c4c','#3f3559','#231c34'],['#8d76c0','#66529a']);
 plank('planks',['#c08a55','#b9834f','#cc9862','#d6a570','#8f6139']);plank('aplanks',['#e2b75b','#d9ad51','#edc872','#f5d98c','#ad8234']);plank('rplanks',['#a24e3c','#994737','#b05a46','#c06c56','#6d2f25']);plank('uplanks',['#6a5596','#614d8c','#7863a6','#8c77bb','#41335f']);
 leaf('leaves',['#3f8c3a','#4a9b42','#55a94b','#68bd5a']);leaf('aleaves',['#d99a2b','#e3a835','#edb745','#fad069']);leaf('rleaves',['#a83232','#b83d39','#c64a42','#e0675a']);leaf('uleaves',['#45328a','#523d9c','#604aae','#9a7bf0']);
 tuft('tall',['#4d983d','#62b04a','#86cf63']);tuft('atall',['#b9852a','#dba83c','#f7d874']);tuft('rtall',['#8c3427','#c0503a','#ef8a66']);tuft('utall',['#4b3a80','#7458b8','#b497ff']);
 flower('fl1','#ef6d6d','#ffe07a');flower('fl2','#fdfdf5','#f6c945');flower('fl3','#7ba2f2','#fff3b0');
 tex('shroom',p=>{p.rect(7,9,3,7,'#f3e7d3');p.rect(3,5,11,4,'#57d3d0');p.rect(5,3,7,2,'#57d3d0');p.rect(5,4,2,2,'#d9fffb');p.rect(10,6,2,1,'#d9fffb');p.rect(3,8,11,1,'#2f9da3')});
 liquid('water',['#3d8fd9','#4699e0','#4fa4e7','#7cc4f5']);liquid('beer',['#e59a24','#eda630','#f4b440','#fff0c8']);liquid('lava',['#e8501c','#f4701f','#fb9130','#ffd257']);liquid('nectar',['#a14be0','#b45cec','#c670f5','#f0b8ff']);
 ore('coalore','stone',['#2d2d35','#4b4b56','#17171d']);ore('copperore','stone',['#d07a45','#f3a874','#a85a2e']);ore('tealore','stone',['#35c9c2','#b5fff5','#1c8f92']);
 const crys=(n,i)=>tex(n,p=>{p.x.imageSmoothingEnabled=true;p.x.drawImage(IM.crysn,i*36,0,36,42,2,0,28,32);hard(p.x,32)},32);crys('xteal',0);crys('xgold',1);crys('xfire',2);crys('xpur',3);
 tex('farm',p=>{p.noise(['#6d452c','#754b31','#653f28']);for(let i=1;i<16;i+=4){p.rect(0,i,16,1,'#52311e');p.rect(0,i+1,16,1,'#88593b')}});
 tex('farmw',p=>{p.noise(['#4c2f1f','#533423','#452a1b']);for(let i=1;i<16;i+=4){p.rect(0,i,16,1,'#351f13');p.rect(0,i+1,16,1,'#6a4530')}});
 tex('table_t',p=>{p.use('planks');p.rect(0,0,16,1,'#7a4f2c');p.rect(0,15,16,1,'#7a4f2c');p.rect(0,0,1,16,'#7a4f2c');p.rect(15,0,1,16,'#7a4f2c');p.rect(3,3,5,5,'#e8d3a6');p.rect(4,4,3,1,'#8a6a4a');p.rect(4,6,2,1,'#8a6a4a');p.rect(10,4,1,8,'#8b5a34');p.rect(9,3,3,2,'#aab0ba');p.rect(4,11,4,1,'#aab0ba')});
 tex('table_s',p=>{p.use('planks');p.rect(0,0,16,3,'#8a5a34');p.rect(0,0,2,16,'#7a4f2c');p.rect(14,0,2,16,'#7a4f2c');p.rect(4,6,1,6,'#6b4a30');p.rect(3,5,3,2,'#b9bfc8');p.rect(9,6,3,5,'#b9bfc8');p.rect(9,11,1,2,'#6b4a30')});
 tex('furn_t',p=>{p.use('cobble');p.rect(4,4,8,8,'#43454d');p.rect(5,5,6,6,'#2a2b31')});
 tex('furn_s',p=>{p.use('cobble');p.rect(3,3,10,3,'#43454d');p.rect(4,4,8,1,'#2a2b31');p.rect(3,8,10,7,'#43454d');p.rect(4,9,8,5,'#1f1a1c');p.rect(5,12,2,2,'#f39a3a');p.rect(8,11,2,3,'#ffd25a');p.rect(10,12,1,2,'#e8602a')});
 tex('chest_t',p=>{p.use('planks');p.x.fillStyle='rgba(120,60,20,.25)';p.x.fillRect(0,0,16,16);p.rect(0,0,16,1,'#5f3c20');p.rect(0,15,16,1,'#5f3c20');p.rect(0,0,1,16,'#5f3c20');p.rect(15,0,1,16,'#5f3c20')});
 tex('chest_s',p=>{p.use('chest_t');p.rect(0,5,16,1,'#5f3c20');p.rect(6,4,4,4,'#e7c04f');p.rect(7,6,2,1,'#6b4a1c')});
 tex('torch',p=>{p.rect(7,6,2,10,'#8b5a34');p.rect(7,6,1,10,'#a8713f');p.rect(6,3,4,3,'#ffcf4d');p.rect(7,1,2,3,'#fff1a8');p.rect(7,5,2,1,'#f08a2c')});
 tex('glass',p=>{p.rect(0,0,16,1,'#cdeff5');p.rect(0,15,16,1,'#a5d3de');p.rect(0,0,1,16,'#cdeff5');p.rect(15,0,1,16,'#a5d3de');for(const [a,b] of [[3,4],[4,3],[5,2],[10,12],[11,11],[12,10],[11,12]])p.px(a,b,'#eafcff')});
 const door=(n,t)=>tex(n,p=>{p.use('planks');p.rect(0,0,2,16,'#7a4f2c');p.rect(14,0,2,16,'#7a4f2c');if(t){p.rect(0,0,16,2,'#7a4f2c');p.rect(4,4,8,8,'#7a4f2c');p.rect(5,5,6,6,'#ffe9a8');p.rect(7,5,1,6,'#7a4f2c');p.rect(5,8,6,1,'#7a4f2c')}else{p.rect(0,14,16,2,'#7a4f2c');p.rect(11,2,2,2,'#e7c04f');p.rect(4,6,5,5,'#a8713f')}});door('door0',0);door('door1',1);
 tex('quilt',p=>{const c=['#6fae9d','#f0d9ae','#d9765f','#f6ead2'];for(let j=0;j<4;j++)for(let i=0;i<4;i++){p.rect(i*4,j*4,4,4,c[(i+j*3)%4]);p.px(i*4+1,j*4+1,'#fff7e2')}});
 tex('pillow',p=>{p.noise(['#fffaf0','#f6eee0','#fbf4e8']);p.rect(0,15,16,1,'#d9ccb8')});
 const cu=['#8f4a26','#c4703a','#e3935a','#f7bd8a'];
 tex('cu_s',p=>{p.rect(0,0,16,16,cu[1]);for(let i=0;i<16;i++)p.rect(i,0,1,16,i<2?cu[0]:i<5?cu[2]:i<7?cu[3]:i<11?cu[1]:cu[0]);p.rect(0,3,16,1,cu[0]);p.rect(0,12,16,1,cu[0]);for(let i=1;i<16;i+=3)p.px(i,3,cu[3])});
 tex('cu_t',p=>{p.rect(0,0,16,16,cu[1]);p.rect(1,1,14,14,cu[2]);p.rect(3,3,10,10,cu[0]);p.rect(4,4,8,8,'#f4b440');p.rect(5,5,3,2,'#fff0c8');p.rect(9,8,2,2,'#fff0c8')});
 metal('steel',['#7d8a99','#aab6c4','#d5dee8']);metal('hull',['#b9c3d2','#e3e9f1','#fbfdff']);metal('dark',['#262c40','#3a4260','#525c80']);
 tex('gold',p=>{p.noise(['#f2c447','#ecba3a','#f7cf59'],2);p.rect(0,0,16,1,'#fff0ae');p.rect(0,0,1,16,'#fff0ae');p.rect(0,15,16,1,'#b8842a');p.rect(15,0,1,16,'#b8842a')});
 tex('floorm',p=>{p.rect(0,0,16,16,'#4a5274');p.rect(0,0,8,8,'#525b80');p.rect(8,8,8,8,'#525b80');p.rect(0,0,16,1,'#606a92');p.rect(0,0,1,16,'#606a92')});
 tex('neon',p=>{p.rect(0,0,16,16,'#f2f7ff');p.rect(1,1,14,14,'#ffffff');p.rect(0,7,16,2,'#cfe4ff')});
 tex('neonp',p=>{p.rect(0,0,16,16,'#c884ff');p.rect(1,1,14,14,'#e2b5ff');p.rect(4,4,8,8,'#fbeaff')});
 tex('brick',p=>{p.rect(0,0,16,16,'#e0c9b4');for(let r=0;r<4;r++)for(let i=-1;i<2;i++){const a=i*8+(r%2?4:0);p.rect(a,r*4,7,3,['#b8604a','#c06a52','#ad5642'][(p.r()*3)|0]);p.rect(a,r*4,7,1,'#d4836a')}});
 tex('shelf',p=>{p.use('planks');p.rect(1,1,14,6,'#5a3a22');p.rect(1,9,14,6,'#5a3a22');const c=['#d9765f','#6fae9d','#f0c75a','#7f73c9','#e8d3a6','#5d8fc9'];for(const y of [2,10])for(let i=0;i<6;i++){const h=3+(p.r()*3|0);p.rect(2+i*2,y+5-h,2,h,c[p.r()*6|0])}});
 tex('barrel_s',p=>{for(let i=0;i<16;i+=4)p.rect(i,0,4,16,i%8?'#a86f3d':'#b57b47');for(let i=3;i<16;i+=4)p.rect(i,0,1,16,'#7a4f2c');p.rect(0,2,16,2,'#6b7280');p.rect(0,12,16,2,'#6b7280');p.rect(0,2,16,1,'#98a1b0');p.rect(6,6,4,4,'#f4c766');p.rect(7,7,2,2,'#7a4f2c')});
 tex('barrel_t',p=>{p.rect(0,0,16,16,'#6b7280');p.rect(1,1,14,14,'#b57b47');for(let i=3;i<16;i+=4)p.rect(i,1,1,14,'#7a4f2c')});
 lamp('lantern',['#c98d3c','#ffd776','#fff3c4']);lamp('ltealt',['#1c8f92','#6fe6dd','#d9fffb']);lamp('lgold',['#b8842a','#ffc94a','#fff0ae']);lamp('lfire',['#a8321c','#ff8a4a','#ffd9a8']);lamp('lpur',['#5b3b80','#b07cf5','#f0dcff']);
 for(const [n,c] of [['bteal',['#1c8f92','#35c9c2','#b5fff5']],['bgold',['#b8842a','#f4b83c','#fff0ae']],['bfire',['#8f2a1c','#ef6236','#ffc08a']],['bpur',['#4a2f7a','#8f5de0','#dcc0ff']]])tex(n,p=>{p.noise(c.slice(0,2).concat(c[1]),2);for(let i=0;i<6;i++){const a=p.r()*12|0,b=p.r()*12|0;p.rect(a,b,1,4,c[2]);p.rect(a+1,b+1,2,1,c[2])}});
 for(const [n,c] of [['wred',['#c9524c','#d45f58','#be4842']],['wwhite',['#f3ece0','#faf5ec','#e8dfd0']],['wblue',['#5b82cf','#678ddb','#5077c2']],['wamber',['#e5a63a','#eeb24a','#d99a2f']]])tex(n,p=>{p.noise(c);for(let i=0;i<16;i+=4)p.rect(0,i,16,1,c[2])});
 tex('console',p=>{p.use('hull');p.rect(2,2,12,8,'#1d2744');p.rect(3,3,3,6,'#e2603f');p.rect(7,5,3,4,'#4fa4e7');p.rect(11,4,2,5,'#ffd25a');p.rect(3,12,2,2,'#5fd08a');p.rect(7,12,2,2,'#f4c766')});
 tex('portal',p=>{for(let j=0;j<16;j++)for(let i=0;i<16;i++){const a=Math.atan2(j-7.5,i-7.5),d=Math.hypot(i-7.5,j-7.5),v=Math.sin(a*2+d*.9);p.px(i,j,v>.6?'#7fe3e0':v>.1?'#8a58d6':v>-.5?'#5b3aa3':'#362168')}});
 for(let r=0;r<4;r++)for(let c=0;c<3;c++)tex('swirl'+(r*3+c),p=>{for(let j=0;j<16;j++)for(let i=0;i<16;i++){const X=c*16+i-23.5,Y=(3-r)*16+j-31.5,a=Math.atan2(Y*.8,X),d=Math.hypot(X,Y*.8),v=Math.sin(a*3+d*.28+(p.r()-.5)*.5);p.px(i,j,d<4?'#fff6e8':p.r()<.012?'#ffffff':v>.62?'#7fe3e0':v>.15?'#8a58d6':v>-.45?'#5b3aa3':'#362168')}});
 tex('sglass',p=>{for(const [a,b] of [[0,0],[1,0],[0,1],[15,15],[14,15],[15,14],[3,5],[4,4],[5,3]])p.px(a,b,'#cdeff5')});
 tex('rune',p=>{p.use('cobble');p.x.fillStyle='rgba(255,220,150,.28)';p.x.fillRect(0,0,16,16);p.rect(7,3,2,10,'#8fe9ff');p.rect(4,5,3,1,'#8fe9ff');p.rect(9,9,3,1,'#8fe9ff')});
 tex('stool',p=>{p.noise(['#c9524c','#d45f58']);p.rect(0,0,16,1,'#e88');});
 const potato=(i)=>tex('pot'+i,p=>{const h=[3,6,9,11][i],c=['#3f8c3a','#59ab4b','#86cf63'];for(let k=0;k<6;k++){const a=2+k*2.2|0;for(let j=0;j<h-(k%3);j++)p.px(clamp(a+(j%3?0:1),0,15),15-j,c[j%3])}if(i>1)for(let k=0;k<i;k++)p.rect(3+k*4,15-h,2,2,'#e9defc');if(i===3){p.rect(2,13,3,2,'#e6c98d');p.rect(9,13,4,2,'#e6c98d');p.px(3,13,'#b89456')}});for(let i=0;i<4;i++)potato(i);
 MALTS.forEach((m,k)=>{const im=IM['m'+k],w=im.width/4;for(let i=0;i<4;i++)tex('m'+k+'_'+i,p=>{p.x.imageSmoothingEnabled=true;const s=32/im.height;p.x.drawImage(im,i*w,0,w,im.height,(32-w*s)/2,0,w*s,32);hard(p.x,32)},32)});
 HOPS.forEach((h,k)=>{for(let i=0;i<4;i++)tex('h'+k+'_'+i,p=>{p.rect(7,1,2,15,'#8b5a34');p.rect(7,1,1,15,'#a8713f');const n=[3,7,12,14][i];for(let j=0;j<n;j++){const a=7+Math.round(Math.sin(j*.9)*2.4);p.rect(a,15-j,2,1,'#3f8c3a');if(j%3===1){p.rect(a+(j%2?2:-2),15-j,2,2,'#5fb04e')}}
   if(i>1)for(const [a,b] of i===2?[[3,8],[11,6]]:[[2,4],[11,3],[3,9],[11,9],[6,6]]){p.rect(a,b,3,3,h.col);p.px(a+1,b+3,h.col);p.px(a,b,'#f2ffd0');p.px(a+2,b+2,'#5c8f3a')}})});
 for(let k=0;k<5;k++)tex('crack'+k,p=>{const n=6+k*9;let a=7,b=7;for(let i=0;i<n;i++){p.px(a,b,'rgba(20,12,18,.85)');if(p.r()<.12){a=7;b=7}a=clamp(a+(p.r()*3|0)-1,0,15);b=clamp(b+(p.r()*3|0)-1,0,15)}});
}
function hard(x,n){const d=x.getImageData(0,0,n,n);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]>110?255:0;x.putImageData(d,0,0)}
// media de color de una capa (partículas)
const avgCache={};function avgCol(l){if(avgCache[l])return avgCache[l];const d=LAYERS[l].getContext('2d').getImageData(0,0,TS,TS).data;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=16)if(d[i+3]>100){r+=d[i];g+=d[i+1];b+=d[i+2];n++}return avgCache[l]=[r/n/255,g/n/255,b/n/255]}

// ───────────── bloques ─────────────
// k: forma (cube, cross, liq, box, none) · h: dureza (s) · tool/tier: herramienta · light: luz
const BL=[],ID={};
const OPQ=new Uint8Array(256),SOLID=new Uint8Array(256),LIGHT=new Uint8Array(256),KIND=new Uint8Array(256),CULL=new Uint8Array(256),LIQ=new Uint8Array(256),COLH=new Float32Array(256).fill(1),SWAY=new Uint8Array(256),REPL=new Uint8Array(256);
const FT=new Uint16Array(256*6);
function blk(key,n,o){const id=BL.length;o=Object.assign({key,n,id,k:'cube',h:1,tool:null,tier:0},o);BL.push(o);ID[key]=id;return o}
const rotB=(b,d)=>{for(let i=0;i<d;i++)b=[1-b[5],b[1],b[0],1-b[2],b[4],b[3],...b.slice(6)];return b};
const P16=(...v)=>v.map((q,i)=>i<6?q/16:q);
function defBlocks(){
 blk('air',['',''],{k:'none'});
 const cube=(key,es,en,t,o)=>blk(key,[es,en],Object.assign({t},o)), g=(t)=>({t:t+'_t',s:t+'_s',b:t+'_d'});
 const pk=(tier,h=1.6)=>({tool:'pick',tier,h}),ax={tool:'axe',h:1.6},sh={tool:'shovel',h:.6};
 cube('grass','Césped','Grass',g('grass'),{...sh,drop:'dirt'});cube('dirt','Tierra','Dirt','grass_d',sh);
 cube('stone','Piedra','Stone','stone',{...pk(1),drop:'cobble'});cube('cobble','Roca picada','Cobblestone','cobble',pk(1));
 cube('sand','Arena','Sand','sand',sh);cube('bedrock','Núcleo del planeta','Planet core','bed0',{h:-1});
 blk('water',['Agua','Water'],{k:'liq',t:'water',h:-1});blk('beer',['Lago de cerveza','Beer lake'],{k:'liq',t:'beer',h:-1,light:4});blk('lava',['Lava','Lava'],{k:'liq',t:'lava',h:-1,light:14});blk('nectar',['Néctar estelar','Star nectar'],{k:'liq',t:'nectar',h:-1,light:10});
 for(const [k,p,es,en,pes,pen] of [['log','planks','Tronco','Log','Tablas','Planks'],['blog','planks','Tronco de abedul','Birch log'],['alog','aplanks','Tronco dorado','Golden log','Tablas doradas','Golden planks'],['rlog','rplanks','Tronco rojo','Red log','Tablas rojas','Red planks'],['ulog','uplanks','Tronco umbrío','Umbral log','Tablas umbrías','Umbral planks']]){cube(k,es,en,{t:k+'_t',s:k+'_s',b:k+'_t'},{...ax,planks:p});if(pes)cube(p,pes,pen,p,{...ax,h:1.3})}
 for(const [k,es,en] of [['leaves','Hojas','Leaves'],['bleaves','Hojas de abedul','Birch leaves'],['aleaves','Hojas doradas','Golden leaves'],['rleaves','Hojas rojas','Red leaves'],['uleaves','Hojas umbrías','Umbral leaves'],['pleaves','Agujas de pino','Pine needles']])cube(k,es,en,k,{h:.25,cut:1,cull:1,sway:1,leaf:1});
 for(const [p,es,en,st] of [['a','dorado','Golden','astone'],['r','rojo','Red','rstone'],['u','umbrío','Umbral','ustone']]){cube(p+'grass','Césped '+es,en+' grass',g(p+'grass'),{...sh,drop:p+'dirt'});cube(p+'dirt','Tierra '+(es==='umbrío'?'umbría':es.replace(/o$/,'a')),en+' dirt',p+'grass_d',sh);cube(st,'Piedra '+(es==='umbrío'?'umbría':es.replace(/o$/,'a')),en+' stone',st,pk(1))}
 const lf={h:.25,cut:1,cull:1,sway:1,leaf:1};
 cube('appleaves','Hojas con manzanas','Apple leaves','appleaves',{...lf,leaf:0,drop:'apple',dn:[1,2]});cube('sleaves','Hojas con luceros','Starlit leaves','sleaves',{...lf,light:7});cube('nleaves','Hojas estrelladas','Starry leaves','nleaves',{...lf,light:6});cube('bush','Arbusto de moras','Berry bush','bush',{...lf,leaf:0,drop:'berry',dn:[1,3]});
 cube('acap','Sombrero dorado','Golden cap','acap',{...ax,h:.5});cube('rcap','Sombrero rojo','Red cap','rcap',{...ax,h:.5});cube('stem','Tallo de hongo','Mushroom stem',{t:'gill',s:'stem',b:'gill'},{...ax,h:.8,planks:'planks'});
 cube('coral','Coral','Coral','coral',{...ax,h:.6});cube('rspot','Lunar brillante','Glowing spot','rspot',{h:.3,light:11});cube('jelly','Campana de medusa','Jellyfish bell','jelly',{h:.3,light:9,cut:1,cull:1});cube('bubble','Burbuja de luz','Light bubble','bubble',{h:.3,light:11});cube('moonb','Media luna','Crescent block','moonb',{h:.4,light:12});
 cube('moon','Polvo lunar','Moon dust','moon',{...sh});cube('mrock','Roca lunar','Moon rock','mrock',pk(1));
 cube('cgrass','Césped de cristal','Crystal grass',g('cgrass'),{...sh,drop:'cdirt'});cube('cdirt','Tierra azul','Blue dirt','cgrass_d',sh);cube('xcry','Cristal gigante','Giant crystal','xcry',{...pk(1),light:8});
 cube('ngrass','Césped de nebulosa','Nebula grass',g('ngrass'),{...sh,drop:'ndirt'});cube('ndirt','Tierra de nebulosa','Nebula dirt','ngrass_d',sh);
 cube('basalt','Basalto','Basalt','basalt',pk(1));cube('magma','Roca de magma','Magma rock','magma',{...pk(1),light:11});cube('honey','Panal','Honeycomb','honey',{h:.5,light:5});
 const pl=(key,es,en,t,o)=>blk(key,[es,en],{k:'cross',t,h:.05,...o});
 pl('tall','Hierba alta','Tall grass','tall',{repl:1,sway:1,grassy:0});pl('atall','Hierba dorada','Golden grass','atall',{repl:1,sway:1,grassy:0,wild:0});pl('rtall','Hierba roja','Red grass','rtall',{repl:1,sway:1,grassy:0,wild:1});pl('utall','Hierba umbría','Umbral grass','utall',{repl:1,sway:1,grassy:0,wild:2,light:2});
 pl('ctall','Hierba de cristal','Crystal grass','ctall',{repl:1,sway:1,grassy:0,light:3});pl('ntall','Hierba de nebulosa','Nebula grass blades','ntall',{repl:1,sway:1,grassy:0,light:3});
 pl('gfl','Campana dorada','Golden bell','gfl',{sway:1,light:4});pl('rfl','Flor de fuego','Fire blossom','rfl',{sway:1});pl('ufl','Copa de luz','Light cup','ufl',{sway:1,light:9});pl('ember','Brasas','Ember stalks','ember',{light:9});pl('tent','Tentáculo de luz','Light tentacle','tent',{light:7,sway:1});
 pl('fl1','Tulipán de fuego','Fire tulip','fl1',{sway:1});pl('fl2','Margarita lunar','Moon daisy','fl2',{sway:1});pl('fl3','Campanilla azul','Bluebell','fl3',{sway:1});pl('shroom','Seta luminosa','Glow mushroom','shroom',{light:9});
 pl('xteal','Racimo turquesa','Teal cluster','xteal',{...pk(2,1.2),light:6,drop:'cteal',dn:[1,3]});pl('xgold','Racimo dorado','Golden cluster','xgold',{...pk(2,1.2),light:7,drop:'cdor',dn:[1,3]});pl('xfire','Racimo de fuego','Fire cluster','xfire',{...pk(2,1.2),light:8,drop:'cfuego',dn:[1,3]});pl('xpur','Racimo de amatista','Amethyst cluster','xpur',{...pk(2,1.2),light:8,drop:'cmor',dn:[1,3]});
 cube('coalore','Veta de carbón','Coal ore','coalore',{...pk(1,2.2),drop:'coal',dn:[1,2],xp:2});cube('copperore','Veta de cobre','Copper ore','copperore',{...pk(2,2.4),drop:'rawcu',dn:[1,2],xp:3});cube('tealore','Veta turquesa','Teal ore','tealore',{...pk(3,3),drop:'cteal',dn:[1,2],xp:6,light:3});
 blk('farm',['Tierra arada','Farmland'],{k:'box',opq:0,ch:.94,t:'farm',boxes:[P16(0,0,0,16,15,16,'grass_d','farm')],...sh,drop:'dirt',noitem:1});blk('farmw',['Tierra arada húmeda','Wet farmland'],{k:'box',ch:.94,t:'farmw',boxes:[P16(0,0,0,16,15,16,'grass_d','farmw')],...sh,drop:'dirt',noitem:1});
 cube('table','Mesa de trabajo','Workbench',{t:'table_t',s:'table_s',b:'planks'},{...ax,use:'table'});cube('furnace','Horno','Furnace',{t:'furn_t',s:'furn_s',b:'cobble'},{...pk(1),use:'furnace',light:7});
 blk('chest',['Baúl','Chest'],{k:'box',ch:.88,t:'chest_s',boxes:[P16(1,0,1,15,14,15,'chest_s','chest_t')],...ax,use:'chest'});
 blk('torch',['Antorcha','Torch'],{k:'box',nosolid:1,t:'torch',icon:'torch',boxes:[P16(7,0,7,9,15,9,'torch','lava')],h:.05,light:14});
 cube('glass','Vidrio','Glass','glass',{h:.4,cut:1,cull:1});
 for(let ax2=0;ax2<2;ax2++)for(let op=0;op<2;op++)for(let up=0;up<2;up++){const a=(ax2^op)?[0,0,0,3,16,16]:[0,0,0,16,16,3];blk('door'+ax2+op+up,['Puerta','Door'],{k:'box',nosolid:op,t:'door0',boxes:[P16(...a,'door'+up)],...ax,h:1,drop:'door',noitem:1,use:'door',door:[ax2,op,up]})}
 for(let d=0;d<4;d++)for(let hd=0;hd<2;hd++)blk('bed'+d+hd,['Cama','Bed'],{k:'box',ch:.56,t:'quilt',boxes:(hd?[P16(0,3,0,16,9,16,'planks','quilt'),P16(2,9,8,14,11,15,'pillow'),P16(0,0,14,16,14,16,'planks')]:[P16(0,3,0,16,9,16,'planks','quilt'),P16(0,0,0,2,3,2,'planks'),P16(14,0,0,16,3,2,'planks')]).map(b=>rotB(b,d)),...ax,h:.5,drop:'bed',noitem:1,use:'bed',bed:[d,hd]});
 const kt=(k,es,en,s,t,tr2)=>blk(k,[es,en],{k:'box',ch:1,t:s,boxes:[P16(2,0,2,4,3,4,'dark'),P16(12,0,2,14,3,4,'dark'),P16(2,0,12,4,3,14,'dark'),P16(12,0,12,14,3,14,'dark'),P16(1,3,1,15,13,15,s,t),P16(5,13,5,11,15,11,s),P16(7,15,7,9,16,9,tr2),P16(6,5,15,10,8,16,tr2)],...pk(1,1.5),use:'brew',light:5});
 kt('brew0','Olla cervecera','Brew kettle','cu_s','cu_s','gold');kt('brew1','Macerador de acero','Steel mash tun','steel','steel','bgold');kt('brew2','Cervecería cuántica','Quantum brewery','dark','bpur','bfire');
 cube('brick','Ladrillo','Brick','brick',pk(1));cube('shelf','Estantería','Bookshelf',{t:'planks',s:'shelf',b:'planks'},ax);cube('barrel','Barril','Barrel',{t:'barrel_t',s:'barrel_s',b:'barrel_t'},ax);
 blk('counter',['Barra','Bar counter'],{k:'box',ch:1,t:'planks',boxes:[P16(0,0,2,16,14,14,'barrel_s'),P16(0,14,0,16,16,16,'aplanks')],...ax});
 blk('stool',['Banqueta','Stool'],{k:'box',ch:.62,t:'wred',boxes:[P16(6,0,6,10,8,10,'planks'),P16(3,8,3,13,10,13,'wred')],...ax,h:.5});
 blk('dtable',['Mesa','Table'],{k:'box',ch:.94,t:'planks',boxes:[P16(6,0,6,10,13,10,'planks'),P16(0,13,0,16,15,16,'planks')],...ax,h:.6});
 blk('slab',['Media tabla','Plank slab'],{k:'box',ch:.5,t:'planks',boxes:[P16(0,0,0,16,8,16,'planks')],...ax,h:.8});blk('sslab',['Media losa','Stone slab'],{k:'box',ch:.5,t:'cobble',boxes:[P16(0,0,0,16,8,16,'cobble')],...pk(1,1)});
 blk('fence',['Cerca','Fence'],{k:'box',ch:1.4,t:'planks',boxes:[P16(6,0,6,10,16,10,'planks'),P16(0,6,7,16,8,9,'planks'),P16(0,12,7,16,14,9,'planks'),P16(7,6,0,9,8,16,'planks'),P16(7,12,0,9,14,16,'planks')],...ax,h:.8});
 for(const [k,es,en] of [['lantern','Farol','Lantern'],['ltealt','Lámpara turquesa','Teal lamp'],['lgold','Lámpara dorada','Golden lamp'],['lfire','Lámpara de fuego','Fire lamp'],['lpur','Lámpara de amatista','Amethyst lamp']])cube(k,es,en,k,{h:.4,light:15});
 for(const [k,es,en] of [['bteal','Bloque turquesa','Teal block'],['bgold','Bloque dorado','Golden crystal block'],['bfire','Bloque de fuego','Fire block'],['bpur','Bloque de amatista','Amethyst block']])cube(k,es,en,k,{...pk(1),light:4});
 for(const [k,es,en] of [['wred','Manta roja','Red cloth'],['wwhite','Manta blanca','White cloth'],['wblue','Manta azul','Blue cloth'],['wamber','Manta ámbar','Amber cloth']])cube(k,es,en,k,{h:.4});
 blk('trophy',['Jarra de oro galáctica','Galactic golden mug'],{k:'box',ch:1,t:'gold',light:12,boxes:[P16(3,0,3,13,2,13,'dark'),P16(4,2,4,11,13,12,'gold'),P16(3,13,3,12,16,13,'pillow'),P16(11,5,7,14,7,9,'gold'),P16(11,10,7,14,12,9,'gold'),P16(13,5,7,15,12,9,'gold')],h:.6});
 cube('hull','Panel blanco','White panel','hull',pk(1));cube('steel','Panel de acero','Steel panel','steel',pk(1));cube('dark','Panel oscuro','Dark panel','dark',pk(1));
 // estructura fija (no se rompe)
 const fx=(key,t,o)=>cube(key,'Estructura','Structure',t,{h:-1,noitem:1,...o});
 fx('xhull','hull');fx('xfloor','floorm');fx('xdark','dark');fx('xglass','sglass',{cut:1,cull:1});fx('xneon','neon',{light:15});fx('xneonp','neonp',{light:13});fx('rune','rune',{light:6});
 blk('console',['Consola del clima','Climate console'],{k:'box',ch:1,t:'console',boxes:[P16(0,0,0,16,16,16,'console')],h:-1,noitem:1,use:'climate',light:8});
 blk('exitp',['Salida','Exit'],{k:'box',ch:1,t:'neonp',boxes:[P16(0,0,6,16,16,10,'portal')],h:-1,noitem:1,use:'exit',light:10});
 blk('portal',['Portal','Portal'],{k:'box',nosolid:1,t:'portal',boxes:[P16(0,0,6,16,16,10,'portal')],h:-1,noitem:1,light:12,portal:1});
 blk('barrier',['Nave','Ship'],{k:'none',solid:1,h:-1,noitem:1,use:'ship'});
 for(let i=0;i<4;i++)pl('pot'+i,'Papas lunares','Moon potatoes','pot'+i,{noitem:1,crop:['P',i],sway:1});
 MALTS.forEach((m,k)=>{for(let i=0;i<4;i++)pl('m'+k+'_'+i,m.name.es,m.name.en,'m'+k+'_'+i,{noitem:1,crop:[m.id,i],sway:1})});
 HOPS.forEach((m,k)=>{for(let i=0;i<4;i++)pl('h'+k+'_'+i,m.name.es,m.name.en,'h'+k+'_'+i,{noitem:1,crop:[m.id,i]})});
 if(BL.length>256)throw Error('demasiados bloques '+BL.length);
 for(const b of BL){const i=b.id;KIND[i]={none:0,cube:1,cross:2,liq:3,box:4}[b.k];OPQ[i]=b.k==='cube'&&!b.cut?1:0;SOLID[i]=b.solid||((b.k==='cube'||b.k==='box')&&!b.nosolid)?1:0;LIGHT[i]=b.light||0;CULL[i]=b.cull||0;LIQ[i]=b.k==='liq'?1:0;COLH[i]=b.ch||1;SPIN[i]=/grass$|dirt$|^sand|stone$|^moon$|^basalt$/.test(b.key)?1:0;SWAY[i]=(b.sway?1:0)+(b.light>=6&&!/^(rune|furnace|sleaves|console|brew)/.test(b.key)?8:0);REPL[i]=(b.k==='liq'||b.repl||i===0)?1:0;
  if(b.t){const t=b.t,s=typeof t==='string'?[t,t,t]:[t.s,t.t,t.b];for(let f=0;f<6;f++)FT[i*6+f]=TEX[f===2?s[1]:f===3?s[2]:s[0]]}
  if(b.boxes)b.bx=b.boxes.map(q=>({c:q.slice(0,6),s:TEX[q[6]],t:TEX[q[7]||q[6]]}))}
}
const CROPB={};               // cultivo → id del bloque de la etapa 0
// ───────────── objetos ─────────────
const MALT={},HOP={},BEER={};MALTS.forEach((m,i)=>{MALT[m.id]=m;m.i=i});HOPS.forEach((h,i)=>{HOP[h.id]=h;h.i=i});BEERS.forEach(b=>BEER[b.id]=b);
const beerGroup=b=>MALT[b.malt].g,qMult=[0,.4,.5,.6,.72,.86,1,1.16,1.35,1.6,2];
const beerPrice=(id,q,m)=>Math.round(GROUPS[beerGroup(BEER[id])].price*qMult[q]*(m||1));
const beerLv=b=>Math.max(MALT[b.malt].lv,HOP[b.hop].lv);
const TIERS=[['wood',['de madera','Wooden'],'#b57b47','#8f5d33'],['stone',['de piedra','Stone'],'#a3a8b3','#6e737e'],['copper',['de cobre','Copper'],'#e8955a','#a85a2e'],['crystal',['de cristal','Crystal'],'#6fe6dd','#24a3a3']];
const TOOLS=[['pick',['Pico','pickaxe']],['axe',['Hacha','axe']],['shovel',['Pala','shovel']],['hoe',['Azada','hoe']],['sword',['Espada','sword']]];
const ITEMS={};
const it=(k,es,en,o)=>ITEMS[k]=Object.assign({n:[es,en]},o);
function defItems(){
 for(const b of BL)if(!b.noitem&&b.id&&b.k!=='liq')ITEMS[b.key]={n:b.n,block:b.id};
 it('door','Puerta','Door',{place:'door',tx:'door0'});it('bed','Cama','Bed',{place:'bed'});
 it('stick','Palo','Stick');it('fiber','Fibra','Fiber');it('coal','Carbón','Coal');it('rawcu','Cobre en bruto','Raw copper');it('cu','Lingote de cobre','Copper ingot');
 it('cteal','Cristal turquesa','Teal crystal',{tx:'xteal'});it('cdor','Cristal dorado','Golden crystal',{tx:'xgold'});it('cfuego','Cristal de fuego','Fire crystal',{tx:'xfire'});it('cmor','Amatista estelar','Star amethyst',{tx:'xpur'});
 it('potato','Papa lunar','Moon potato',{food:3,plant:'P'});it('baked','Papa asada','Baked potato',{food:7});it('apple','Manzana','Apple',{food:4});it('berry','Moras azules','Blueberries',{food:2});it('stew','Guiso de la casa','House stew',{food:13});
 TIERS.forEach((t,i)=>TOOLS.forEach(q=>it(q[0]+'_'+t[0],q[1][0]+' '+t[1][0],t[1][1]+' '+q[1][1],{tool:q[0],tier:i+1,max:1})));
 for(const m of MALTS){it('m:'+m.id,m.name.es,m.name.en,{malt:m.id});it('s:'+m.id,'Semilla: '+m.name.es,'Seed: '+m.name.en,{plant:m.id})}
 for(const h of HOPS){it('h:'+h.id,h.name.es,h.name.en,{hop:h.id});it('r:'+h.id,'Rizoma: '+h.name.es,'Rhizome: '+h.name.en,{plant:h.id})}
 CROPB.P=ID.pot0;MALTS.forEach((m,k)=>CROPB[m.id]=ID['m'+k+'_0']);HOPS.forEach((m,k)=>CROPB[m.id]=ID['h'+k+'_0']);
}
function item(k){if(ITEMS[k])return ITEMS[k];if(k[0]==='b'&&k[1]===':'){const [,id,q]=k.split(':'),b=BEER[id];if(b)return ITEMS[k]={n:[b.name.es+' ('+q+'/10)',b.name.en+' ('+q+'/10)'],beer:id,q:+q}}return {n:['?','?']}}
const iname=k=>tr(item(k).n), maxOf=k=>item(k).max||64;
const TAGS={'#log':['log','blog','alog','rlog','ulog','stem'],'#planks':['planks','aplanks','rplanks','uplanks'],'#cob':['cobble','astone','rstone','ustone','mrock','basalt'],'#flower':['fl1','fl2','fl3','gfl','rfl','ufl']};
const TAGN={'#log':['Tronco','Log'],'#planks':['Tablas','Planks'],'#cob':['Piedra','Stone'],'#flower':['Flor','Flower']};
// recetas: [resultado, cantidad, ingredientes, lugar]
const REC=[];
function defRecipes(){const r=(o,n,i,at)=>REC.push({o,n,i,at});
 r('planks',4,{log:1});r('planks',4,{blog:1});r('planks',4,{stem:1});r('aplanks',4,{alog:1});r('rplanks',4,{rlog:1});r('uplanks',4,{ulog:1});r('stick',4,{'#planks':2});r('table',1,{'#planks':4});r('torch',4,{coal:1,stick:1});
 const m=['#planks','#cob','cu','cteal'];TIERS.forEach((t,i)=>{for(const [k,n,s] of [['pick',3,2],['axe',3,2],['shovel',1,2],['hoe',2,2],['sword',2,1]])r(k+'_'+t[0],1,{[m[i]]:n,stick:s},'table')});
 r('furnace',1,{'#cob':8},'table');r('chest',1,{'#planks':6},'table');r('door',1,{'#planks':4},'table');r('bed',1,{'#planks':3,fiber:6},'table');
 r('brew0',1,{cu:5,'#planks':2},'table');r('brew1',1,{cdor:6,cu:6,glass:2},'table');r('brew2',1,{cfuego:6,cmor:6,cu:8},'table');
 r('slab',2,{'#planks':1},'table');r('sslab',2,{'#cob':1},'table');r('fence',2,{'#planks':1,stick:2},'table');r('barrel',1,{'#planks':4,cu:1},'table');r('counter',2,{'#planks':4},'table');r('stool',2,{'#planks':2,fiber:1},'table');r('dtable',1,{'#planks':3},'table');r('shelf',1,{'#planks':4,fiber:2},'table');
 r('lantern',1,{torch:1,cu:1},'table');r('ltealt',2,{cteal:1,glass:1,torch:1},'table');r('lgold',2,{cdor:1,glass:1,torch:1},'table');r('lfire',2,{cfuego:1,glass:1,torch:1},'table');r('lpur',2,{cmor:1,glass:1,torch:1},'table');
 r('bteal',1,{cteal:4},'table');r('bgold',1,{cdor:4},'table');r('bfire',1,{cfuego:4},'table');r('bpur',1,{cmor:4},'table');
 r('wwhite',2,{fiber:4},'table');r('wred',2,{fiber:4,fl1:1},'table');r('wblue',2,{fiber:4,fl3:1},'table');r('wamber',2,{fiber:4,fl2:1},'table');r('hull',4,{'#cob':3,cu:1},'table');r('dark',4,{'#cob':3,coal:1,cu:1},'table');r('steel',4,{'#cob':3,cu:2},'table');
 r('stew',2,{potato:3,shroom:1},'table');r('trophy',1,{cdor:8,cfuego:8,cmor:8},'table');
 r('cu',1,{rawcu:1},'furnace');r('baked',1,{potato:1},'furnace');r('glass',1,{sand:1},'furnace');r('brick',2,{'#cob':1},'furnace');r('coal',1,{'#log':1},'furnace')}
// ───────────── íconos ─────────────
const icCache={},urlCache={};
const pixIcon=fn=>{const c=mk(16,16),x=c.getContext('2d');fn((a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)},x);return c};
const ebcCol=e=>e<7?'#f7d25a':e<13?'#f0b63a':e<20?'#dd9126':e<27?'#c06a25':e<33?'#a33f22':e<45?'#7c3220':e<62?'#4f2318':'#2a1612';
function toolIcon(t,tier){const [, ,c,d]=TIERS[tier-1];return pixIcon(r=>{const h='#9a683c',h2='#6f4826';
 if(t==='sword'){for(let i=0;i<9;i++){r(5+i,9-i,2,2,c);r(5+i,10-i,1,1,d)}r(3,8,2,2,h2);r(5,10,2,2,h2);r(4,9,2,2,h);r(2,11,2,2,h);r(1,13,2,2,h2);return}
 for(let i=0;i<11;i++){r(2+i,13-i,2,1,h);r(2+i,14-i,1,1,h2)}
 if(t==='pick'){r(5,1,7,2,c);r(3,2,3,2,c);r(12,2,2,2,c);r(13,4,2,6,c);r(12,9,2,3,c);r(2,4,2,1,d);r(5,3,6,1,d);r(12,4,1,5,d)}
 if(t==='axe'){r(7,1,4,2,c);r(5,2,6,4,c);r(5,6,4,2,c);r(4,3,1,4,d);r(9,3,3,2,c)}
 if(t==='shovel'){r(10,1,4,2,c);r(9,2,6,4,c);r(10,6,4,1,d);r(14,2,1,4,d)}
 if(t==='hoe'){r(6,1,8,2,c);r(5,2,3,2,c);r(4,4,2,2,d);r(12,3,2,1,d)}})}
function cubeIcon(lt,ls,box){const c=mk(32,32),x=c.getContext('2d');x.imageSmoothingEnabled=false;const f=(l,a,b,cc,d,e,g,sh,y0=0)=>{x.setTransform(a/32,b/32,cc/32,d/32,e,g);x.drawImage(LAYERS[l],0,0);if(sh){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(30,10,30,'+sh+')';x.fillRect(0,0,32,32);x.globalCompositeOperation='source-over'}};
 const t=box?box*16:16;f(lt,14,7,-14,7,16,1+16-t,0);const im=(l,a,b,e,g,sh)=>{x.setTransform(a/32,b/32,0,t/32,e,g);x.drawImage(LAYERS[l],0,0);x.fillStyle='rgba(30,10,30,'+sh+')';x.globalCompositeOperation='source-atop';x.fillRect(0,0,32,32);x.globalCompositeOperation='source-over'};
 im(ls,14,7,2,8+16-t,.18);im(ls,14,-7,16,15+16-t,.36);x.setTransform(1,0,0,1,0,0);return c}
function icon(k){if(icCache[k])return icCache[k];const i=item(k);let c;
 if(i.tool)c=toolIcon(i.tool,i.tier);
 else if(i.tx)c=LAYERS[TEX[i.tx]];
 else if(i.beer){const col=ebcCol(BEER[i.beer].ebc);c=pixIcon(r=>{r(3,4,8,11,'#cfe6ee');r(4,5,6,9,col);r(5,6,1,7,'rgba(255,255,255,.35)');r(2,2,10,3,'#fff8ea');r(3,1,7,1,'#fff8ea');r(4,5,2,1,'#fff8ea');r(11,6,3,2,'#cfe6ee');r(13,7,1,5,'#cfe6ee');r(11,11,3,1,'#cfe6ee');r(3,15,8,1,'#8fb3c0')})}
 else if(k==='potato'||k==='baked')c=pixIcon(r=>{const a=k==='baked'?['#a8672f','#c98744','#e8b36a']:['#b89456','#dcbc7c','#f3dba6'];r(4,5,9,7,a[1]);r(3,7,11,4,a[1]);r(5,4,6,1,a[1]);r(5,5,4,2,a[2]);r(4,11,9,1,a[0]);r(12,8,2,3,a[0]);r(7,8,1,1,a[0]);r(10,6,1,1,a[0]);if(k==='baked'){r(6,5,4,2,'#fff2c4');r(7,5,2,1,'#ffd25a')}});
 else if(k==='apple')c=pixIcon(r=>{r(4,5,9,8,'#d63a34');r(3,6,11,5,'#d63a34');r(5,13,7,1,'#9c1f22');r(4,11,9,2,'#b52c2c');r(5,6,3,2,'#ff9a86');r(8,2,1,4,'#5a3a22');r(9,2,4,2,'#74c95c')});
 else if(k==='berry')c=pixIcon(r=>{for(const [a,b] of [[3,6],[8,4],[6,9],[11,8]]){r(a,b,4,4,'#3f56c4');r(a,b+3,4,1,'#26348e');r(a+1,b,1,1,'#a9bbff')}r(7,2,4,2,'#51a94e')});
 else if(k==='stew')c=pixIcon(r=>{r(2,8,12,2,'#8a5230');r(3,10,10,3,'#7a4526');r(5,13,6,1,'#5f331b');r(3,6,10,2,'#d98a3a');r(4,6,2,1,'#f3dba6');r(8,7,2,1,'#6fbf5a');r(10,6,2,1,'#57d3d0');r(5,2,1,3,'#ffffffaa');r(9,1,1,4,'#ffffffaa')});
 else if(k==='stick')c=pixIcon(r=>{for(let j=0;j<11;j++){r(3+j,13-j,2,1,'#a8713f');r(3+j,14-j,1,1,'#6f4826')}});
 else if(k==='fiber')c=pixIcon(r=>{for(let j=0;j<5;j++){r(3+j*2,3+j%2,1,10,'#86cf63');r(4+j*2,4,1,9,'#5aa348')}r(2,8,12,2,'#e6c98d')});
 else if(k==='coal')c=pixIcon(r=>{r(4,4,8,8,'#2d2d35');r(3,6,10,5,'#2d2d35');r(5,5,3,2,'#5c5c6a');r(9,9,3,2,'#17171d')});
 else if(k==='rawcu')c=pixIcon(r=>{r(4,4,8,8,'#c06c3a');r(3,6,10,5,'#c06c3a');r(5,5,3,2,'#f3a874');r(9,9,3,2,'#8a5a5a')});
 else if(k==='cu')c=pixIcon(r=>{r(3,6,11,6,'#c4703a');r(4,5,9,3,'#f7bd8a');r(3,11,11,1,'#8f4a26');r(5,6,5,1,'#fff0de')});
 else if(i.malt){const g=['#f0c75a','#c9743a','#5a3626'][MALT[i.malt].g],d=['#b8842a','#8a4422','#2e1a12'][MALT[i.malt].g],z=MALT[i.malt].i%4;c=pixIcon(r=>{r(3,5,10,10,'#e8d3a6');r(4,4,8,1,'#c9a870');r(3,14,10,1,'#b08f58');r(5,2,6,3,g);r(4,3,8,1,g);r(6,8,4,4,g);r(6,8,1,4,d);r(6+z,13,1,1,d);r(7,3,1,1,d);r(9,2,1,1,d)})}
 else if(i.hop){const g=HOP[i.hop].col;c=pixIcon(r=>{r(5,3,6,9,g);r(4,5,8,5,g);r(6,12,4,2,g);r(7,1,2,3,'#3f8c3a');for(const [a,b] of [[5,5],[8,5],[6,7],[9,8],[5,9],[7,10]]){r(a,b,2,1,'#5c8f3a');r(a,b-1,1,1,'#f2ffd0')}})}
 else if(k[0]==='s'&&k[1]===':'){const m=MALT[k.slice(2)],g=['#e8b843','#b5532e','#4a2c22'][m.g];c=pixIcon(r=>{for(const [a,b] of [[4,4],[9,3],[6,8],[11,8],[4,12],[9,12]]){r(a,b,2,3,g);r(a,b,1,1,'#fff0c0')}r(12+m.i%3,13,1,1,'#fff')})}
 else if(k[0]==='r'&&k[1]===':'){const g=HOP[k.slice(2)].col;c=pixIcon(r=>{r(2,9,12,3,'#a8713f');r(3,12,2,2,'#7a4f2c');r(8,12,1,3,'#7a4f2c');r(11,12,2,1,'#7a4f2c');r(4,5,1,4,g);r(8,3,1,6,g);r(12,6,1,3,g);r(3,4,3,2,g);r(7,2,3,2,g);r(11,5,3,2,g)})}
 else if(k==='bed')c=pixIcon(r=>{r(1,9,14,3,'#c08a55');r(1,6,14,3,'#6fae9d');r(5,6,3,3,'#f0d9ae');r(8,6,3,3,'#d9765f');r(1,5,4,3,'#fffaf0');r(1,12,2,2,'#8f6139');r(13,12,2,2,'#8f6139')});
 else if(i.block){const b=BL[i.block];if(b.k==='cross'||b.icon)c=LAYERS[FT[b.id*6]];
  else if(b.k==='box'&&!['chest','slab','sslab'].includes(b.key)){c=boxIcon(b)}else c=cubeIcon(b.bx?b.bx[0].t:FT[b.id*6+2],b.bx?b.bx[0].s:FT[b.id*6],b.ch<.95?b.ch:0)}
 else c=mk(16,16);
 return icCache[k]=c}
// proyección isométrica de un bloque hecho de cajas
function boxIcon(b){const c=mk(32,32),x=c.getContext('2d');const bs=b.bx.slice().sort((p,q)=>(p.c[0]+p.c[2]+p.c[1]*2)-(q.c[0]+q.c[2]+q.c[1]*2));const P=(a,y,z)=>[16+(a-z)*14,17+(a+z-1)*7-(y-.5)*16+ -0];
 for(const q of bs){const [a,y,z,A,Y,Z]=q.c;const F=(p,l,k)=>{const m=avgCol(l);x.fillStyle=`rgb(${m.map(v=>v*255*k|0)})`;x.beginPath();p.forEach((v,i)=>{const s=P(...v);i?x.lineTo(...s):x.moveTo(...s)});x.closePath();x.fill();x.strokeStyle='rgba(50,20,30,.35)';x.lineWidth=.6;x.stroke()};
  F([[a,Y,z],[A,Y,z],[A,Y,Z],[a,Y,Z]],q.t,1.05);F([[a,y,Z],[A,y,Z],[A,Y,Z],[a,Y,Z]],q.s,.86);F([[A,y,z],[A,y,Z],[A,Y,Z],[A,Y,z]],q.s,.68)}return c}
const iurl=k=>urlCache[k]||(urlCache[k]=icon(k).toDataURL());
