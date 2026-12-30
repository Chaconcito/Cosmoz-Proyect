// Texturas detalladas de 32x32: reemplazan las básicas y agregan las de los biomas
'use strict';
const hexA=h=>{h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.substr(i,2),16))};
// ruido de valor que se repite sin costuras cada 32 px
function tileN(seed,f){const g=[],r=rngOf(seed);for(let i=0;i<f*f;i++)g.push(r());return(x,y)=>{const u=x*f/32,v=y*f/32,i=Math.floor(u),j=Math.floor(v),a=sm(u-i),b=sm(v-j),q=(p,k)=>g[(((k%f)+f)%f)*f+((p%f)+f)%f];return lerp(lerp(q(i,j),q(i+1,j),a),lerp(q(i,j+1),q(i+1,j+1),a),b)}}
function hd(name,fn){const c=mk(TS,TS),x=c.getContext('2d',{willReadFrequently:true}),im=x.createImageData(TS,TS),d=im.data,s=strSeed('hd'+name),r=rngOf(s);
 const T={r,s,n:(f,k=0)=>tileN(s+k*977+f,f),
  set(a,b,c,k=1,al=255){a=((a%32)+32)%32|0;b=((b%32)+32)%32|0;const q=(b*32+a)*4;if(typeof c==='string')c=hexA(c);d[q]=clamp(c[0]*k,0,255);d[q+1]=clamp(c[1]*k,0,255);d[q+2]=clamp(c[2]*k,0,255);d[q+3]=al},
  get(a,b){const q=((((b%32)+32)%32)*32+((a%32)+32)%32)*4;return[d[q],d[q+1],d[q+2],d[q+3]]},
  mul(a,b,k){const g=T.get(a,b);T.set(a,b,g,k,g[3])},
  each(f){for(let j=0;j<32;j++)for(let i=0;i<32;i++)f(i,j)},
  use(n){const q=LAYERS[TEX[n]].getContext('2d').getImageData(0,0,32,32).data;d.set(q)}};
 fn(T);x.putImageData(im,0,0);if(TEX[name]===undefined){TEX[name]=LAYERS.length;LAYERS.push(c)}else LAYERS[TEX[name]]=c;delete avgCache[TEX[name]]}
const rampOf=cols=>{const c=cols.map(hexA);return v=>c[clamp(Math.floor(v*c.length),0,c.length-1)]};
// c: del más oscuro al más claro
function hGrassT(T,c){const a=T.n(4),b=T.n(8,1),e=T.n(16,2),R=rampOf(c);T.each((i,j)=>{T.set(i,j,R(a(i,j)*.4+b(i,j)*.3+e(i,j)*.2+T.r()*.16-.02))});
 for(let k=0;k<74;k++){const x=T.r()*32|0,y=T.r()*32|0,l=2+(T.r()*3|0),s=T.r()<.5?1:-1;for(let q=0;q<l;q++){const X=x+(q>1?s:0);T.mul(X,y-q,q===l-1?1.2:1.1)}T.mul(x+1,y+1,.8);T.mul(x,y+1,.86)}}
function hDirt(T,c){const a=T.n(5),b=T.n(11,1),R=rampOf(c);T.each((i,j)=>T.set(i,j,R(a(i,j)*.45+b(i,j)*.35+T.r()*.2)));for(let k=0;k<11;k++){const x=T.r()*32|0,y=T.r()*32|0,w=2+(T.r()*2|0);for(let q=0;q<w;q++){T.mul(x+q,y,1.22);T.mul(x+q,y+1,1.02);T.mul(x+q,y+2,.72)}T.mul(x+w,y+1,.74)}}
function hGrassS(T,dirt,c){T.use(dirt);const n=T.n(8,3),R=rampOf(c);for(let i=0;i<32;i++){const h=5+Math.floor(n(i,0)*5+T.r()*4);for(let j=0;j<h;j++)T.set(i,j,R(.92-j/h*.62+T.r()*.18-.09),j===0?1.08:1);for(let q=0;q<3;q++)T.mul(i,h+q,.62+q*.12)}}
function hRock(T,c){const a=T.n(3),b=T.n(7,1),e=T.n(16,2),w=T.n(5,3),R=rampOf(c);T.each((i,j)=>{const v=a(i,j)*.36+b(i,j)*.34+e(i,j)*.2+T.r()*.1;T.set(i,j,R(v*1.15-.06))});
 // vetas y grietas suaves
 for(let k=0;k<5;k++){let x=T.r()*32,y=T.r()*32;const l=7+T.r()*9;for(let q=0;q<l;q++){T.mul(x|0,y|0,.74);T.mul(x|0,(y|0)+1,1.16);x+=1;y+=(w(x,y)-.5)*2.4}}}
function vor(T,n,jit=.9){const P=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)P.push([(i+.5+(T.r()-.5)*jit)*32/n,(j+.5+(T.r()-.5)*jit)*32/n,T.r()]);return(x,y)=>{let a=1e9,b=1e9,p=null,dx=0,dy=0;for(const q of P){let X=x-q[0],Y=y-q[1];X-=Math.round(X/32)*32;Y-=Math.round(Y/32)*32;const d=Math.hypot(X,Y);if(d<a){b=a;a=d;p=q;dx=X;dy=Y}else if(d<b)b=d}return{e:b-a,p:p[2],dx,dy,a}}}
function hCob(T,c,n=4){const V=vor(T,n),R=rampOf(c),e=T.n(13,2);T.each((i,j)=>{const v=V(i+.5,j+.5);if(v.e<1.15){T.set(i,j,c[0],.62+T.r()*.1);return}const s=1+clamp((-v.dx-v.dy)/20,-.22,.24);T.set(i,j,R(.25+v.p*.4+e(i,j)*.35),v.e<2.2?s*.86:s)})}
function hBark(T,c,k=1){const a=T.n(4),R=rampOf(c),off=[];for(let i=0;i<32;i++)off.push(T.r());T.each((i,j)=>{const w=i+Math.round(Math.sin(j/32*2*Math.PI+a(i,j)*4)*1.3*k),g=((w%32)+32)%32,m=g%5;let v=.35+off[(g/5|0)*3]*.35+T.r()*.16;let q=m===0?.55:m===1?1.14:m===4?.84:1;if((j+Math.floor(off[g]*32))%11===0&&m>0)q*=.8;T.set(i,j,R(v),q)})}
function hRings(T,bark,c){T.each((i,j)=>{const x=i-15.5,y=j-15.5,m=Math.max(Math.abs(x),Math.abs(y));if(m>13.6){T.set(i,j,bark[(T.r()*bark.length)|0],m>15?.85:1);return}const d=Math.hypot(x,y)*.6+m*.4+Math.sin(Math.atan2(y,x)*3)*.5,r=d%2.6;T.set(i,j,c[r<.9?0:1],(m>12.6?.8:1)*(.95+T.r()*.1))})}
function hPlank(T,c){const cols=c.slice(0,3);const off=[0,1,2,3].map(()=>T.r()*32|0);const n=T.n(9,1);T.each((i,j)=>{const b=j>>3,y=j&7,g=Math.sin((i+off[b])*.22+n(i,j)*5+y*1.3);const k=y===0?1.16:y===7?.58:g>.72?.86:g<-.8?1.07:1;T.set(i,j,cols[(b+(b>1?1:0))%3],k*(.97+T.r()*.06))});for(let b=0;b<4;b++){const x=(off[b])%32;for(let y=0;y<7;y++){T.mul(x,b*8+y,.62);T.mul(x+1,b*8+y,1.12)}T.set(x+3,b*8+3,'#4a3324');T.set(x-3,b*8+3,'#4a3324')}}
function hLeaf(T,c,o={}){const R=rampOf(c),a=T.n(5);T.each((i,j)=>T.set(i,j,c[1],.72+a(i,j)*.26));
 for(let k=0;k<(o.n||95);k++){const x=T.r()*32,y=T.r()*32,v=(k/(o.n||95))*.75+T.r()*.28,col=R(v),h=T.r()<.5?1:-1;const S=o.big?[[0,0,1],[1,0,1.04],[0,1,.94],[1,1,.98],[h,-1,1.14],[2,1,.86],[-1,1,.82],[0,2,.76],[1,2,.7]]:[[0,0,1.08],[h,0,1],[0,1,.94],[h,1,.86],[-h,1,.76],[0,-1,1.18]];for(const [p,q,m] of S)T.set(x+p,y+q,col,m)}}
function star(T,x,y,c,big){const w='#fffdf0';T.set(x,y,w);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])T.set(x+a,y+b,c);if(big)for(const [a,b] of [[2,0],[-2,0],[0,2],[0,-2]])T.set(x+a,y+b,c,.85)}
function dot(T,x,y,r,c){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.hypot(i,j);if(d<=r+.2)T.set(x+i,y+j,c[d>r-.7?0:d>r*.45?1:2],i+j<-r*.6?1.1:1)}}
function hOre(T,base,c){T.use(base);for(const [a,b] of [[4,5],[18,3],[12,14],[25,18],[4,22],[17,26]]){for(const [i,j,q] of [[0,1,1],[1,0,1],[1,1,1],[2,1,0],[2,0,1],[1,2,2],[2,2,0],[3,1,2],[3,2,2],[0,2,2],[4,2,2],[2,3,2]])T.set(a+i,b+j,c[q===1?1:q===2?2:0]);T.set(a+1,b,'#ffffff',.96);T.mul(a+2,b+4,.7);T.mul(a+3,b+4,.7)}}
function hLiq(T,c){const a=T.n(4),b=T.n(8,1),R=c.map(hexA);T.each((i,j)=>{const v=clamp(a(i,j)*.62+b(i,j)*.38,0,.999),k=v*2.6,q=Math.min(2,k|0),f=k-q;T.set(i,j,R[q].map((z,n)=>lerp(z,R[Math.min(3,q+1)][n],f*.8)))})}
function buildHD(IM){
 const G4={grass:['#4c9a3a','#5aac45','#66b94e','#74c558','#86d163'],agrass:['#c48f2c','#d6a236','#e2b142','#edc152','#f7d36c'],rgrass:['#a83d2e','#ba4934','#c9563c','#d86848','#ea7f5c'],ugrass:['#43316f','#4f3c80','#5c4790','#6a55a2','#7f69bc'],cgrass:['#1f8f8c','#2ba29b','#3bb5aa','#52c7b8','#78dccb'],ngrass:['#a24a92','#b558a0','#c668ae','#d67cbc','#e999cf']};
 const D={grass:['#6a452d','#7a5136','#8a5d3f','#986a49','#a87856'],agrass:['#84592a','#976934','#a9783f','#b9884b','#caa05f'],rgrass:['#6a2f26','#7a382c','#8a4334','#99503e','#ab6350'],ugrass:['#2b2239','#362b47','#413455','#4d3f63','#5c4d74'],cgrass:['#27485a','#2f566a','#39657a','#45758a','#588a9c'],ngrass:['#47295a','#54316a','#623b79','#724888','#865a9b']};
 for(const k in G4){hd(k+'_t',T=>hGrassT(T,G4[k]));hd(k+'_d',T=>hDirt(T,D[k]));hd(k+'_s',T=>hGrassS(T,k+'_d',G4[k]))}
 hd('stone',T=>hRock(T,['#70737c','#7e818a','#8b8e98','#999ca6','#a9acb6']));hd('astone',T=>hRock(T,['#a07a48','#b08a54','#bf9a63','#ceab74','#e0c08a']));hd('rstone',T=>hRock(T,['#5a2f2e','#693835','#78423d','#884d46','#9d6054']));hd('ustone',T=>hRock(T,['#2b2540','#352e4c','#40385a','#4c4369','#5f557f']));
 hd('cobble',T=>hCob(T,['#50535c','#71757f','#858994','#9a9eaa','#b2b6c1']));
 hd('sand',T=>{const a=T.n(4),b=T.n(3,1),R=rampOf(['#d9c287','#e3ce95','#ecd9a3','#f3e3b2']);T.each((i,j)=>{const w=Math.sin((j+a(i,j)*7)*Math.PI/4);T.set(i,j,R(b(i,j)*.45+w*.17+.25+T.r()*.2))})});
 const L={log:[['#4d331f','#5f412a','#714f34','#83603f'],['#a87845','#cfa06a']],alog:[['#7c5722','#94692a','#ab7d35','#c49345'],['#cfa24f','#f0d38a']],rlog:[['#33191a','#442423','#57302d','#6b3d38'],['#9c5642','#cc8063']],ulog:[['#1e1730','#2a2140','#372c51','#463a64'],['#5f4b92','#8b75bd']]};
 for(const k in L){hd(k+'_s',T=>hBark(T,L[k][0]));hd(k+'_t',T=>hRings(T,L[k][0],L[k][1]))}
 hd('blog_s',T=>{const a=T.n(6);T.each((i,j)=>T.set(i,j,'#ece8df',.9+a(i,j)*.14+(i%8===0?-.04:0)));for(let k=0;k<15;k++){const x=T.r()*32|0,y=T.r()*32|0,w=3+(T.r()*6|0);for(let q=0;q<w;q++){T.set(x+q,y,'#3b3a40');if(q&&q<w-1&&T.r()<.6)T.set(x+q,y+1,'#6d6a6c')}}});hd('blog_t',T=>hRings(T,['#d9d4c9','#bdb7ac'],['#d2b184','#ecd6ae']));
 const P={planks:['#bd8650','#c6905a','#b27c47'],aplanks:['#e0b354','#e8bf64','#d4a548'],rplanks:['#a04b3a','#ab5743','#934233'],uplanks:['#665294','#725da2','#5a4785']};for(const k in P)hd(k,T=>hPlank(T,P[k]));
 hd('leaves',T=>hLeaf(T,['#2f7a30','#3d8f39','#4ba342','#5cb54c','#74c95c']));hd('pleaves',T=>{hLeaf(T,['#14534a','#1c6653','#26795c','#328b63','#479f6d'],{n:80});for(let k=0;k<26;k++){const x=T.r()*32|0,y=T.r()*32|0;for(let q=0;q<4;q++)T.mul(x+q,y+q,q<2?1.24:1.1)}});
 hd('bleaves',T=>hLeaf(T,['#4d8f2c','#64a636','#7dbb42','#97cd52','#b5df6a']));hd('aleaves',T=>hLeaf(T,['#a86e18','#c68a24','#dca232','#eeb944','#fbd268']));hd('rleaves',T=>hLeaf(T,['#8d2430','#a83238','#c04040','#d65349','#ea6e5a']));hd('uleaves',T=>hLeaf(T,['#38246e','#4a3288','#5e43a2','#7558bd','#9577da']));hd('nleaves',T=>{hLeaf(T,['#1f2460','#2b3278','#394290','#4852a8','#5f69c2']);for(const [x,y,b] of [[6,7,1],[22,5,0],[14,17,1],[27,21,1],[5,26,0],[19,28,0]])star(T,x,y,'#ffe89a',b)});
 hd('sleaves',T=>{T.use('leaves');for(const [x,y,b] of [[8,8,1],[23,13,1],[12,24,1],[27,28,0]])star(T,x,y,'#ffe07a',b)});
 hd('appleaves',T=>{T.use('leaves');for(const [x,y] of [[8,9],[22,18],[9,25]]){dot(T,x,y,3,['#9c1f22','#d63a34','#f0604c']);T.set(x-1,y-1,'#ffd9cc');T.set(x,y-4,'#5a3a22');T.set(x+1,y-4,'#74c95c')}});
 hd('bush',T=>{hLeaf(T,['#256b34','#30803b','#3e9544','#51a94e','#69bd5b']);for(const [x,y] of [[6,6],[18,9],[27,20],[10,20],[20,27]]){dot(T,x,y,2,['#26348e','#3f56c4','#7f97f0']);dot(T,x+3,y+2,2,['#26348e','#3f56c4','#7f97f0'])}});
 const cap=(k,c,sp)=>{hd(k,T=>{const a=T.n(4),b=T.n(9,1),R=rampOf(c);T.each((i,j)=>T.set(i,j,R(a(i,j)*.55+b(i,j)*.35+T.r()*.1)));for(const [x,y,r] of [[7,8,3],[23,6,2],[17,20,4],[4,25,2],[28,27,2]])dot(T,x,y,r,sp)})};
 cap('acap',['#b97a1c','#cc8d28','#de9f34','#ecb145'],['#e6c06a','#f6dd9c','#fff0c4']);cap('rcap',['#a92a34','#c03a3c','#d44b45','#e6614f'],['#ee9a86','#f8c9b4','#ffe6d8']);
 hd('stem',T=>{const a=T.n(8);T.each((i,j)=>T.set(i,j,'#efdcb4',.88+a(i,0)*.18+T.r()*.05-(i%6===0?.12:0)))});hd('gill',T=>T.each((i,j)=>T.set(i,j,'#ecd2a4',[.72,.92,1.06,.95][i%4]+T.r()*.03)));
 hd('coral',T=>{const a=T.n(5),R=rampOf(['#c94a4c','#dc5f58','#ec7565','#f78f78']);T.each((i,j)=>T.set(i,j,R(a(i,j)*.8+T.r()*.2)));for(let k=0;k<20;k++){const x=T.r()*32|0,y=T.r()*32|0;T.set(x,y,'#ffd3bd');T.set(x+1,y,'#ffbfa6');T.mul(x,y+1,.82)}});
 hd('rspot',T=>{T.use('rleaves');dot(T,16,16,10,['#f08a3e','#ffc25a','#fff2b8'])});
 hd('jelly',T=>{const a=T.n(4),R=rampOf(['#8d58d0','#a26ee0','#b685ee','#cba2f8']);T.each((i,j)=>T.set(i,j,R(a(i,j)*.7+.12+T.r()*.12),i%16===0?1.18:1));for(let k=0;k<9;k++)star(T,T.r()*32|0,T.r()*32|0,'#e9d2ff')});
 hd('tent',T=>{for(const [x,p] of [[7,0],[15,2],[24,4]])for(let j=0;j<32;j++){const X=Math.round(x+Math.sin(j/32*Math.PI*2+p)*2.4);T.set(X,j,'#d9b3ff');T.set(X+1,j,'#a674ea');if(j%8===3)T.set(X-1,j,'#fff0ff')}});
 hd('bubble',T=>{const a=T.n(3),b=T.n(6,1),R=rampOf(['#3cb9cb','#4cc6d4','#60d3dc','#79dfe4','#95eaea']);T.each((i,j)=>T.set(i,j,R(a(i,j)*.7+b(i,j)*.3)));for(const [x,y] of [[7,8],[22,21]]){for(let q=0;q<5;q++){T.set(x+q,y-q,'#d9fffb');T.set(x+q+1,y-q,'#b8f8f4')}T.set(x+7,y-4,'#ffffff')}});
 hd('moonb',T=>{const a=T.n(5),R=rampOf(['#a978ec','#bd92f6','#d3b0ff','#ead6ff']);T.each((i,j)=>T.set(i,j,R(a(i,j)*.85+T.r()*.15)))});
 hd('moon',T=>{const a=T.n(5),b=T.n(12,1),R=rampOf(['#8d93a8','#9aa0b4','#a7adc0','#b5bbcc','#c5cad9']);T.each((i,j)=>T.set(i,j,R(a(i,j)*.5+b(i,j)*.3+T.r()*.2)));for(const [x,y,r] of [[8,9,4],[23,20,5],[25,5,2],[7,25,3]])for(let j=-r-1;j<=r+1;j++)for(let i=-r-1;i<=r+1;i++){const d=Math.hypot(i,j);if(d<=r)T.mul(x+i,y+j,i+j<0?.76:.9);else if(d<=r+1)T.mul(x+i,y+j,i+j>0?1.16:.94)}});
 hd('mrock',T=>{hRock(T,['#5f6780','#6b748d','#78819a','#8790a8','#9aa2b8']);for(let k=0;k<4;k++)star(T,T.r()*32|0,T.r()*32|0,'#cfe0ff')});
 hd('basalt',T=>hCob(T,['#1d1a24','#2f2a36','#393341','#453d4c','#554b5a'],3));
 hd('magma',T=>{const V=vor(T,3),e=T.n(13,2);T.each((i,j)=>{const v=V(i+.5,j+.5);if(v.e<1.5)T.set(i,j,'#fff0a0');else if(v.e<2.8)T.set(i,j,'#ff9a35');else if(v.e<4)T.set(i,j,'#d8491f');else T.set(i,j,'#4a2b2c',.75+e(i,j)*.4+v.p*.2)})});
 hd('xcry',T=>{const V=vor(T,3,1),R=rampOf(['#2fb6c4','#4fd0d8','#78e4e6','#a6f4f0']);T.each((i,j)=>{const v=V(i,j);T.set(i,j,R(v.p*.7+clamp((-v.dx-v.dy)/18,-.2,.3)+.12),v.e<1?1.3:1)})});
 hd('honey',T=>{T.each((i,j)=>{const h=16,w=16,r=j/8|0;let best=9e9,b2=9e9;for(let a=-1;a<4;a++)for(let b=-1;b<5;b++){const cx=b*w/1+((a&1)?8:0)-0,cy=a*h*.5*1+0;let X=Math.abs(i-cx),Y=Math.abs(j-cy*1);const d=Math.max(X*.87+Y*.5,Y);if(d<best){b2=best;best=d}else if(d<b2)b2=d}const e=b2-best;T.set(i,j,e<1.6?'#ffe08a':e<3?'#c67f1f':'#eda52e',e>=3?1.12-best*.045:1)})});
 hd('coalore',T=>hOre(T,'stone',['#33333d','#5c5c6b','#1a1a21']));hd('copperore',T=>hOre(T,'stone',['#d07a45','#f8b688','#94481f']));hd('tealore',T=>hOre(T,'stone',['#35c9c2','#c4fff8','#16777a']));
 hd('water',T=>hLiq(T,['#2f7fd0','#3d90de','#55a6ea','#8fd0f8']));hd('beer',T=>hLiq(T,['#dd8c1c','#eda02a','#f7b842','#ffe7a6']));hd('lava',T=>hLiq(T,['#d83c14','#f2661a','#ff9a30','#ffe070']));hd('nectar',T=>hLiq(T,['#8d3bd0','#a950e6','#c472f4','#f2beff']));
 hd('brick',T=>{const n=T.n(14);T.each((i,j)=>{const r=j>>3,y=j&7,x=(i+(r%2?8:0))&15,id=((i+(r%2?8:0))>>4)+r*2;if(y===7||x===15)T.set(i,j,'#cdb8a2',.9+T.r()*.1);else T.set(i,j,['#b45c46','#bf6850','#a8513d','#b9614a'][id%4],(y===0||x===0?1.16:y===6||x===14?.82:1)*(.92+n(i,j)*.16))})});
 for(const k of ['farm','farmw'])hd(k,T=>{const c=k==='farm'?['#5d3a24','#6b452c','#7a5135','#8a5e40']:['#35200f','#422a18','#4f3421','#5d3f2a'],R=rampOf(c),a=T.n(9);T.each((i,j)=>{const y=j&7;T.set(i,j,R(a(i,j)*.5+T.r()*.25+(y<3?.22:0)),y>5?.68:y===0?1.14:1)})});
 // plantas del juego anterior
 ['gfl','atall','rfl','rtall','ufl','utall'].forEach((n,k)=>hd(n,T=>{const c=mk(32,32),x=c.getContext('2d');x.drawImage(IM.plantas,k*32,0,32,32,0,0,32,32);const d=x.getImageData(0,0,32,32).data;T.each((i,j)=>{const q=(j*32+i)*4;if(d[q+3]>100)T.set(i,j,[d[q],d[q+1],d[q+2]])})}));
 const blades=(n,c)=>hd(n,T=>{for(let k=0;k<17;k++){const x=2+k*1.7,h=11+T.r()*17|0,b=(T.r()-.5)*7;for(let j=0;j<h;j++){const t=j/h,X=clamp(Math.round(x+b*t*t),0,31),q=c[Math.min(c.length-1,t*c.length|0)];T.set(X,31-j,q,.94+T.r()*.1);if(t<.55)T.set(Math.min(31,X+1),31-j,q,.82)}}});
 blades('tall',['#38802f','#4a9a3b','#62b34a','#86ce63']);blades('ctall',['#1d8580','#2fa89d','#5accba','#a5f5e2']);blades('ntall',['#8a3b84','#b254a2','#d67ac0','#ffbce6']);
 hd('ember',T=>{for(const [x,h] of [[8,15],[16,23],[24,12]]){for(let j=0;j<h;j++){T.set(x,31-j,'#3a2c36');T.set(x+1,31-j,'#54404a')}dot(T,x,31-h,3,['#e8501c','#ff9a35','#fff0a0'])}});
}
