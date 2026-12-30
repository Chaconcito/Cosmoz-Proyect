// Materiales, personajes de cajas, nave, cielo y mano
'use strict';
THREE.ColorManagement.enabled=false;
const U={map:{value:null},nmap:{value:null},day:{value:1},fogC:{value:new THREE.Color('#bfe6f5')},fogN:{value:40},fogF:{value:90},t:{value:0},hand:{value:0},hp:{value:new THREE.Vector3()},skyC:{value:new THREE.Color(1,1,1)},amb:{value:.05},
 sunD:{value:new THREE.Vector3(0,1,0)},sunC:{value:new THREE.Color(1,1,1)},shM:{value:new THREE.Matrix4()},shT:{value:null},shK:{value:0},shP:{value:1/2048},skA:{value:new THREE.Color()},skB:{value:new THREE.Color()},hdr:{value:0},under:{value:0}};
// lit.a: 1 se mece, 2 superficie de líquido, 3 lado de líquido, +4 planta, +8 brilla
const VSH=`in vec4 pl;in vec4 uvf;in vec4 lit;out vec3 vU;out vec3 vL;out float vD;out vec3 vW;flat out float vK;flat out float vF;uniform float t;
void main(){vec4 w=modelMatrix*vec4(pl.xyz/256.,1.);float k=floor(lit.a*255.+.5);vK=k;vF=uvf.z;float m=mod(k,4.);
if(m==1.){w.x+=sin(t*1.6+w.x*.7+w.z*.9+w.y)*.045;w.z+=cos(t*1.3+w.x*.8+w.y*.6)*.035;if(mod(floor(k/4.),2.)==1.){w.x+=sin(t*2.1+w.x*.5+w.z*.4)*.05;}}
if(m==2.)w.y+=sin(t*1.4+w.x*.9+w.z*.7)*.035-.02;
vec4 v=viewMatrix*w;vD=length(v.xyz);vW=w.xyz;vU=vec3(uvf.xy/128.,pl.w);vL=lit.xyz;gl_Position=projectionMatrix*v;}`;
// Q es la calidad: 0 solo color y luz, 1 y 2 añaden relieve, brillos, reflejos y sombras
const FHEAD=`precision highp float;precision highp sampler2DArray;precision highp sampler2DShadow;in vec3 vU;in vec3 vL;in float vD;in vec3 vW;flat in float vK;flat in float vF;out vec4 o;uniform sampler2DArray map,nmap;uniform float day,fogN,fogF,hand,amb,t,shK,shP,hdr;uniform vec3 fogC,hp,skyC,sunD,sunC,skA,skB;uniform mat4 shM;uniform sampler2DShadow shT;
float h2(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
const vec3 FN[6]=vec3[6](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1));
const vec3 TU[6]=vec3[6](vec3(0,0,-1),vec3(0,0,1),vec3(1,0,0),vec3(1,0,0),vec3(1,0,0),vec3(-1,0,0));
const vec3 TV[6]=vec3[6](vec3(0,1,0),vec3(0,1,0),vec3(0,0,-1),vec3(0,0,1),vec3(0,1,0),vec3(0,1,0));
float sunlit(vec3 N){
#if Q>0
 float g=smoothstep(.12,.45,vL.x);if(shK<.5)return smoothstep(.72,1.,vL.x);if(g<=0.)return 0.;
 vec3 q=(shM*vec4(vW+N*.09,1.)).xyz*.5+.5;vec2 e2=abs(q.xy-.5);float e=max(e2.x,e2.y);float far=smoothstep(.72,1.,vL.x);if(e>=.49||q.z>=1.)return far;
 float r=shP*.85,a=textureLod(shT,vec3(q.xy+vec2(-r,-r*.4),q.z),0.)+textureLod(shT,vec3(q.xy+vec2(r*.4,-r),q.z),0.);
#if Q>1
 a+=textureLod(shT,vec3(q.xy+vec2(r,r*.4),q.z),0.)+textureLod(shT,vec3(q.xy+vec2(-r*.4,r),q.z),0.);a*=.5;
#endif
 return mix(a*.5*g,far,smoothstep(.4,.49,e));
#else
 return smoothstep(.72,1.,vL.x);
#endif
}
float clouds(){return 1.-.42*smoothstep(.5,.78,vn(vW.xz*.021+vec2(t*.02,t*.007))*.7+vn(vW.xz*.052+vec2(t*.028,3.))*.3);}
vec3 sky(vec3 R){return mix(skB,skA,smoothstep(0.,.55,R.y));}
vec3 foggy(vec3 r,vec3 V,out float f){f=smoothstep(fogN,fogF,vD);vec3 fc=fogC+sunC*pow(max(dot(V,sunD),0.),7.)*.3;return mix(r,fc,f);}
`;
const FSH=FHEAD+`void main(){vec4 c=texture(map,vU);
#ifdef CUT
if(c.a<.5)discard;
#endif
bool plant=mod(floor(vK/4.),2.)==1.,glow=vK>=8.;int fi=int(vF+.5),f6=fi&7,rt=fi>>3;vec3 G=plant?vec3(0,1,0):FN[f6],N=G;vec3 V=normalize(vW-cameraPosition);
float s=vL.x*vL.x;float hd=hand*(1.-distance(vW,hp)/11.);float b=clamp(max(vL.y,hd),0.,1.);b=b*b;float sp=0.,gl=0.;
#if Q>0
 vec4 m=texture(nmap,vU);float nr=plant?0.:1.-smoothstep(34.,64.,vD);
 if(nr>0.){vec3 T=TU[f6],B=TV[f6];if(rt==1){vec3 q=T;T=-B;B=q;}else if(rt==2){T=-T;B=-B;}else if(rt==3){vec3 q=T;T=B;B=-q;}
  vec2 q=(m.xy*2.-1.)*nr;N=normalize(T*q.x+B*q.y+G*sqrt(max(.05,1.-dot(q,q))));}
 if(!plant){sp=m.z;gl=m.w;}
#endif
float nl=plant?.75:max(dot(N,sunD),0.),sh=plant||dot(G,sunD)>0.?sunlit(G):0.;
#if Q>0
 sh*=clouds();
#endif
float sun=nl*sh;vec3 L=skyC*s*day+sunC*sun+vec3(1.,.8,.55)*b*1.02*(1.-.75*min(1.,s*day))+amb;
#if Q>0
 // el relieve también se nota a la sombra
 L*=1.+dot(N-G,vec3(.3,.45,.2))*.55;
#endif
if(plant||mod(vK,4.)==1.)L+=sunC*pow(max(dot(V,sunD),0.),3.)*.35*s*step(.5,shK);
L=min(L,vec3(1.12));
#if Q>0
float n=vn(vW.xz*.11)+vn(vW.xz*.43)*.5;c.rgb*=mix(1.,.86+n*.19,s);
#endif
vec3 r=c.rgb*L*vL.z;
#if Q>0
 if(sp>.03&&!glow){float metal=smoothstep(.8,.9,sp),nv=max(dot(N,-V),0.);vec3 F0=mix(vec3(.04+sp*.12),c.rgb*1.15,metal),F=F0+(1.-F0)*pow(1.-nv,5.)*gl;
  vec3 H=normalize(sunD-V);float e=mix(6.,190.,gl*gl),k=pow(max(dot(N,H),0.),e)*(e+8.)*.022;
  vec3 S=sunC*F*k*sh*step(0.,dot(N,sunD))*sp*(1.+hdr*.8);
  vec3 R=reflect(V,N);S+=F*sky(R)*s*sp*gl*(.35+.65*smoothstep(-.3,.4,R.y))*vL.z*.9;
  // luz de antorchas y lámparas sobre lo pulido
  S+=vec3(1.,.78,.5)*F*b*sp*(pow(nv,mix(4.,40.,gl))*.8+.12)*vL.z*(1.-.7*min(1.,s*day));r+=S*(1.-.45*min(1.,max(r.r,max(r.g,r.b))))/(1.+.7*max(S.r,max(S.g,S.b)));}
#endif
if(glow){float l=dot(c.rgb,vec3(.3,.5,.2)),p=pow(vL.y,5.);r=c.rgb*(mix(clamp(max(max(L.r,L.g),L.b),.72,1.)*mix(vL.z,1.,.6),1.02,p)+hdr*l*l*l*mix(.1,.75,p));}
float f;r=foggy(r,V,f);o=vec4(r,1.);}`;
// agua: olas, color según la profundidad, espuma en la orilla, reflejo del cielo y brillo del sol; lava, cerveza y néctar brillan
const FLQ=FHEAD+`uniform float alpha,wat;
void main(){vec3 V=normalize(vW-cameraPosition);bool top=mod(vK,4.)==2.,glow=vK>=8.,w0=abs(vU.z-wat)<.5;vec3 N=FN[int(vF+.5)&7];vec2 q=vW.xz;
 float w1=vn(q*.9+vec2(t*.5,t*.2)),w2=vn(q*1.1-vec2(t*.3,t*.45)+40.);
 if(top){
#if Q>0
  float d1=vn(q*2.7+vec2(-t*.7,t*.5)),d2=vn(q*2.9+vec2(t*.6,-t*.6)+9.);float a=sin(q.x*1.3+t*1.1)+sin(q.y*1.7-t*.9+q.x*.6),b=cos(q.y*1.2+t*1.2)+cos(q.x*1.9+t*.7-q.y*.5);float fd=1.-smoothstep(20.,90.,vD)*.75;
  N=normalize(vec3((a*.035+(w1-.5)*.26+(d1-.5)*.2)*fd,1.,(b*.035+(w2-.5)*.26+(d2-.5)*.2)*fd));
#else
  N=normalize(vec3((w1-.5)*.3,1.,(w2-.5)*.3));
#endif
 }
 vec3 u=vU;if(top)u.xy=fract(vU.xy)+floor(vec2(w1,w2)*5.)/32.;else u.y-=floor(t*9.)/32.;
 vec4 c=texture(map,u);float A=alpha,dp=vL.z;if(w0&&top){vec3 k=mix(vec3(.27,.7,.76),vec3(.05,.23,.48),smoothstep(.05,.9,dp));c.rgb=mix(k,c.rgb*k*1.7,.35);A=mix(.56,.93,smoothstep(.02,.6,dp));}
 float s=vL.x*vL.x,bl=vL.y*vL.y,sh=sunlit(vec3(0,1,0));
#if Q>0
 sh*=clouds();
#endif
 vec3 L=skyC*s*day+sunC*max(sunD.y,0.)*sh+vec3(1.,.8,.55)*bl+amb;
 if(w0&&top){float e=dp+(w1-.5)*.07+sin(t*1.3+q.x*.8+q.y*.6)*.015,fo=smoothstep(.13,.06,e)*step(.35,vn(floor(q*16.)/3.5+t*.35));c.rgb=mix(c.rgb,vec3(.94,.99,1.),fo*.75);A=mix(A,.92,fo*.75);}
 vec3 r=c.rgb*L*(top?1.:.85);
 if(glow){r=max(r,c.rgb*(1.02+hdr*dot(c.rgb,vec3(.4,.4,.2))*.75));A=.97;}
 float F=.03+.97*pow(1.-max(dot(-V,N),0.),5.);if(!gl_FrontFacing)F=0.;
 if(top){vec3 R=reflect(V,N);R.y=abs(R.y);float g=pow(max(dot(R,sunD),0.),220.);float k=glow?.25:1.;r=mix(r,sky(R)*s,F*.85*k);r+=sunC*g*sh*(1.2+hdr*2.6)*k;A=mix(A,1.,F*.75);A=min(1.,A+g*sh);}
 float f;r=foggy(r,V,f);o=vec4(r,mix(A,1.,f));}`;
const chunkMat=(alpha,flow,o)=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,defines:{Q:0,CUT:1},vertexShader:VSH,fragmentShader:flow?FLQ:FSH,uniforms:{...U,alpha:{value:alpha},wat:{value:FT[ID.water*6+2]}},transparent:alpha<1,depthWrite:alpha>=1,side:alpha<1?THREE.DoubleSide:THREE.FrontSide,...o});
let matS,matL,matP;
function texArr(L){const n=LAYERS.length,d=new Uint8Array(HM*HM*4*n);for(let i=0;i<n;i++)if(L[i])d.set(L[i],i*HM*HM*4);const t=new THREE.DataArrayTexture(d,HM,HM,n);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t}
function makeAtlas(){const t=texArr(HIC);t.magFilter=THREE.NearestFilter;t.anisotropy=4;U.map.value=t;HIC.length=0;matS=chunkMat(1,0);matP=chunkMat(1,0,{side:THREE.DoubleSide});matL=chunkMat(.72,1);matQ()}
// cada calidad usa su propia versión del sombreador; el relieve solo se sube a la tarjeta si hace falta
function matQ(){if(!matS)return;if(S.q>0&&!U.nmap.value){const t=texArr(HIN);t.magFilter=THREE.LinearFilter;t.anisotropy=2;U.nmap.value=t;HIN.length=0}for(const m of [matS,matP,matL])if(m.defines.Q!==S.q){m.defines.Q=S.q;m.needsUpdate=true}}
// ───────── cajas con color por vértice ─────────
const SHD=[.82,.82,1.04,.6,.94,.86];
function boxGeo(parts){const P=[],C=[],I=[];const col=new THREE.Color();let n=0;
 for(const [cx,cy,cz,w,h,d,c] of parts){col.set(c);const lo=[(cx-w/2)/16,cy/16,(cz-d/2)/16],sz=[w/16,h/16,d/16];
  for(let f=0;f<6;f++){const F=FC[f];for(let i=0;i<4;i++){const u=(i===1||i===2)?1:0,v=i>1?1:0;for(let k=0;k<3;k++)P.push(lo[k]+(F[0][k]+F[1][k]*u+F[2][k]*v)*sz[k]);const s=SHD[f];C.push(col.r*s,col.g*s,col.b*s)}I.push(n,n+1,n+2,n,n+2,n+3);n+=4}}
 const g=new THREE.BufferGeometry();g.setIndex(I);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeBoundingSphere();return g}
const K='#2e2230',CHK='#f59aa5',eyes=(y,z,s=3,w=1.6)=>[[-s,y,z,w,2.4,.5,K],[s,y,z,w,2.4,.5,K],[-s-.3,y+1.4,z+.1,.7,.8,.5,'#fff'],[s-.3,y+1.4,z+.1,.7,.8,.5,'#fff'],[-s-1.7,y-1.2,z-.1,1.4,.9,.5,CHK],[s+1.7,y-1.2,z-.1,1.4,.9,.5,CHK],[0,y-1,z,1.6,.6,.5,K]];
const shade=(c,k)=>{const o=new THREE.Color(c);o.multiplyScalar(k);o.r=Math.min(1,o.r);o.g=Math.min(1,o.g);o.b=Math.min(1,o.b);return '#'+o.getHexString()};
// cada tipo: cuerpo, brazo (x,y) y pierna (x)
const MODELS={
 human:(a)=>{const hair=a.hair,sk=a.skin,su=a.suit||'#f4f1ea',s2=shade(su,.86),F=a.f;return {h:1.8,body:[[0,10,0,8,11,5,su],[0,16,2.6,4,3,.6,s2],[-1,17,3,1,1,.5,'#e2603f'],[1,17,3,1,1,.5,'#4fa4e7'],[0,11,-3.6,7,9,3,'#d9a05f'],[-3,12,2.6,1.2,9,.5,'#d9a05f'],[3,12,2.6,1.2,9,.5,'#d9a05f'],[0,10,0,8.4,1.4,5.4,'#c98d3c'],[0,21,0,8,7.5,8,sk],[0,27.5,-.2,9,2,9,hair],[0,23,-4.2,9,5,1.6,hair],[-4.2,24,-.6,1,4,7.4,hair],[4.2,24,-.6,1,4,7.4,hair],[-2,26.6,4.1,4,2,1,hair],[2.6,27,4.1,3,1.6,1,hair],...(F?[[0,14,-4.4,9.6,10,1.8,hair],[-4.6,16,-1.4,1.4,9,5,hair],[4.6,16,-1.4,1.4,9,5,hair]]:[[1,29.2,.6,5,1.2,5,hair]]),...eyes(23.4,4.05,2.1,1.3).map(p=>{p[3]=Math.min(p[3],1.3);return p}).filter((p,i)=>i<4||i===6||true)],arm:{x:5.6,y:20,p:[[0,-9,0,3,9.4,4,su],[0,-10.6,0,2.8,2,3.6,'#d9d4c8'],[0,-3,0,3.2,1.2,4.2,'#c98d3c']]},leg:{x:2.1,y:10,p:[[0,-10,0,3.6,10,4.4,su],[0,-10,.4,3.8,3,5,'#8e8a86']]}}},
 robot:(a)=>({h:1.6,body:[[0,7,0,8,7,6,a.c],[0,9,3.1,4,3,.6,a.a],[0,14.6,0,12,10,10,a.c],[0,16.2,4.8,9.4,6.4,.8,'#16304a'],[-2.2,18.4,5.4,1.6,2,.4,'#8ff0ff'],[2.2,18.4,5.4,1.6,2,.4,'#8ff0ff'],[0,17.2,5.4,2,.6,.4,'#8ff0ff'],[-6.4,17.5,0,1.2,4.4,4.4,a.a],[6.4,17.5,0,1.2,4.4,4.4,a.a],[0,24.6,0,1,2.4,1,a.a],[0,27,0,2,2,2,a.a]],arm:{x:5.4,y:13,p:[[0,-5,0,2.4,5,2.6,a.c],[0,-7,0,3,2.4,3,a.a]]},leg:{x:2.4,y:7,p:[[0,-5,0,2.6,5,3,a.c],[0,-7,.6,3.4,2.4,4.6,a.a]]}}),
 drop:(a)=>({h:1.55,body:[[0,4,0,9,8,7,a.c],[0,11.5,0,11.6,9,10,a.c],[0,20.5,-.4,8.4,2.6,7.4,a.c],[0,23,-.8,5,2.2,4.6,a.a],[1,25,-1.4,2.6,2.4,2.4,a.a],[-3.6,18,4.4,2,2,1.2,'#fff'],...eyes(15,5.05)],arm:{x:5.6,y:11,p:[[0,-5,0,2.6,5.6,3,a.a]]},leg:{x:2.4,y:4,p:[[0,-4,.3,3.2,4,4,a.a]]}}),
 shroom:(a)=>({h:1.75,body:[[0,4,0,8,8,6.6,'#f6e9cd'],[0,11.6,0,9.4,8,8.4,'#fbf1da'],[0,10.8,0,9.6,1.8,8.6,'#5fa35a'],[2.4,6.6,3.6,2.4,4.6,1,'#5fa35a'],[0,18.6,0,16,3,15,a.c],[0,21.4,0,13,2.8,12.4,a.c],[0,24,0,8.6,2,8,a.c],[0,18,0,14,1,13,'#f2dcb8'],[-4.6,19.4,7.3,3,1.8,.6,'#fff3cf'],[3.6,22,6.1,2.6,1.6,.6,'#fff3cf'],[-2,25.2,1.4,3,1.2,3,'#fff3cf'],[5.6,19,7.3,1.8,1.6,.6,'#fff3cf'],[8,19.6,1,.6,1.8,3,'#fff3cf'],[-8,19.6,-2,.6,1.8,3,'#fff3cf'],...eyes(14,4.25,2.5)],arm:{x:4.8,y:11,p:[[0,-4.6,0,2.2,5,2.6,'#f6e9cd']]},leg:{x:2.2,y:4,p:[[0,-4,.2,3,4,3.6,'#ecd9b4']]}}),
 sprout:(a)=>({h:1.7,body:[[0,5,0,8,8,6,a.c],[0,5.4,3.1,6.6,5.4,.7,'#a8713f'],[0,6.6,3.6,3.6,2,.5,'#8a5a34'],[0,12.4,0,11.4,9.6,10,a.c],[0,21.6,0,8.4,1.4,7.4,a.c],[0,22.8,0,1.2,3,1.2,a.a],[2.6,25,0,5,1.4,3,a.a],[4,26.2,0,3.4,1.2,2,a.a],...eyes(16,5.05)],arm:{x:5,y:12,p:[[0,-5,0,2.2,5.4,2.6,a.c]]},leg:{x:2.3,y:5,p:[[0,-5,.2,3,5,3.6,a.a]]}}),
 bug:(a)=>({h:1.65,body:[[0,5,0,8,8,6,a.c],[0,5.6,3.1,4.6,6,.6,'#e3c4f2'],[0,12.4,0,11,9.4,9.6,a.c],[-2.8,21.6,0,1,4,1,'#4a4058'],[2.8,21.6,0,1,4,1,'#4a4058'],[-3.2,25,0,2.6,2.6,2.6,'#d8a8ef'],[3.2,25,0,2.6,2.6,2.6,'#d8a8ef'],[1,9.6,3.4,7,1.2,.6,'#7a4f2c'],[4.6,4,1.6,2.4,4,4,'#8a5a34'],...eyes(16,4.85)],arm:{x:5,y:12,p:[[0,-5,0,2.2,5.4,2.6,a.c]]},leg:{x:2.3,y:5,p:[[0,-5,.2,3,5,3.6,a.a]]}}),
 axo:(a)=>({h:1.5,body:[[0,5,0,8,8,6,a.c],[-3,5.4,2.4,2.6,7,2.4,'#7f8f9c'],[3,5.4,2.4,2.6,7,2.4,'#7f8f9c'],[0,12.4,0,12.4,8.4,9.6,a.c],...[-1,1].flatMap(s=>[[s*8,19,-.6,4,1.4,1.4,a.a],[s*8.6,16,-.6,5,1.4,1.4,a.a],[s*8,13,-.6,4,1.4,1.4,a.a],[s*10,20,-.6,1.4,1.6,1.4,a.a]]),[2,3,-5,2.4,2.4,5,a.c],[2,4.4,-8,2,4,2,a.a],...eyes(15.6,4.85,3.4)],arm:{x:5,y:12,p:[[0,-5,0,2.2,5.4,2.6,a.c]]},leg:{x:2.3,y:5,p:[[0,-5,.2,3,5,3.6,a.a]]}}),
 fluff:(a)=>({h:1.45,body:[[0,4,0,13,14,11,a.c],[0,6,0,16,10,9,a.c],[0,5.4,0,11,9.6,14,a.c],[-3.4,17.4,0,6,2.6,7,a.a],[3.4,17.6,0,5.4,2,7,a.a],[-3.6,20,0,1,3.4,1,'#5a4a62'],[3.6,20,0,1,3.4,1,'#5a4a62'],[-4.2,23,0,2.4,2.4,2.4,a.a],[4.2,23,0,2.4,2.4,2.4,a.a],...eyes(10.6,7.05,3.2)],arm:{x:8,y:11,p:[[0,-4,0,2.4,4.6,3,a.a]]},leg:{x:3,y:4,p:[[0,-4,.4,3.6,4,4.4,a.a]]}}),
 crystal:(a)=>({h:1.6,body:[[0,5,0,7,7,6,a.c],[0,6.4,0,9,4,7.4,a.a],[0,12.4,0,9,10,9,a.c],[0,14.2,0,12,6.4,10.6,a.c],[-3.4,18.6,4.7,2.6,2.2,.6,'#fff'],[0,22.4,0,6,1.4,6,a.a],[0,23.8,0,1.6,2,1.6,a.a],[0,25.6,0,2.8,2.8,2.8,a.c],...eyes(15.6,5.35)],arm:{x:5.4,y:11.6,p:[[0,-5,0,2.6,5.4,3,a.a]]},leg:{x:2.3,y:5,p:[[0,-5,.2,3,5,3.6,a.c]]}}),
 beetle:(a)=>({h:1.6,body:[[0,4,0,10,10,7,a.c],[0,4.6,3.6,7,8.4,.7,shade(a.c,1.18)],[0,7,4.1,7,.7,.4,a.a],[0,10,4.1,7,.7,.4,a.a],[0,4,-4,11.4,11,2.4,a.a],[0,13.6,0,11,8.6,9.4,a.c],[0,22,0,8,1.2,7,a.a],[-3,22.6,.6,1,3.6,1,'#4a4058'],[3,22.6,.6,1,3.6,1,'#4a4058'],[-4.4,25.6,.6,2.8,1,1,'#4a4058'],[4.4,25.6,.6,2.8,1,1,'#4a4058'],...eyes(17,4.75)],arm:{x:6,y:12,p:[[0,-5,0,2.4,5.4,3,a.a]]},leg:{x:2.6,y:4,p:[[0,-4,.2,3.2,4,3.8,a.a]]}}),
 owl:()=>({h:1.6,body:[[0,2,0,11,12,9,'#a995cf'],[0,2.6,4.3,7.6,10,.8,'#fbf0d8'],[0,14,0,12.4,9.6,10,'#b6a3d8'],[-4.6,23.4,0,3,2.6,3,'#8c78b6'],[4.6,23.4,0,3,2.6,3,'#8c78b6'],[-2.9,16,5.1,5,5.6,.6,'#f7f2ff'],[2.9,16,5.1,5,5.6,.6,'#f7f2ff'],[-2.9,17.2,5.5,2,3,.5,K],[2.9,17.2,5.5,2,3,.5,K],[-3.4,18.8,5.8,.8,1,.4,'#fff'],[2.4,18.8,5.8,.8,1,.4,'#fff'],[0,15.4,5.6,1.8,2.2,1.4,'#f0a040'],[0,12.8,0,12,2.2,10,'#e3a63c'],[3.4,7.4,5,2.4,6,.9,'#e3a63c'],[-3,12.2,.4,0,0,0,'#fff']],arm:{x:6.2,y:13,p:[[0,-8,0,1.8,9,7,'#8c78b6']]},leg:{x:2.4,y:2,p:[[0,-2,1.4,3,2,4,'#f0a040']]}}),
 gorgojo:()=>({h:.8,body:[[0,3,-1.4,9,7,10,'#4a3a4a'],[0,9,-1.4,7,1.4,8,'#5e4a5c'],[0,3.4,-1.4,.8,7.4,10.4,'#2e2230'],[0,3.4,5.4,6,5,4.4,'#5e4a5c'],[0,3,8.8,1.6,1.8,4,'#3a2c3a'],[-2.2,6.2,7.7,1.6,1.6,.5,'#ff7a5a'],[2.2,6.2,7.7,1.6,1.6,.5,'#ff7a5a']],arm:{x:5,y:4,p:[[0,-4,-1,1.4,4,1.6,'#2e2230'],[0,-4,3,1.4,4,1.6,'#2e2230']]},leg:{x:4.4,y:4,p:[[0,-4,-5,1.4,4,1.6,'#2e2230']]}}),
 espumin:(a)=>({h:.75,body:[[0,1.6,0,9,6.4,8,a.c],[0,8,0,7,2.4,6,'#fffdf5'],[-1.6,10,.4,3.4,1.6,3.4,'#fffdf5'],[2,9.8,-1,2.6,1.4,2.6,'#fffdf5'],[-2,4.4,4.1,1.3,1.9,.5,K],[2,4.4,4.1,1.3,1.9,.5,K],[-3.4,3.4,4.05,1.2,.8,.4,CHK],[3.4,3.4,4.05,1.2,.8,.4,CHK]],arm:{x:3,y:2,p:[[0,-2,0,0,0,0,'#fff']]},leg:{x:2,y:2,p:[[0,-2,.4,2.4,2,3.4,shade(a.c,.8)]]}})};
const LOOK={c0:['robot','#f6f0dc','#f09048'],c19:['robot','#dcd8f2','#8f62c8'],c20:['robot','#cdeeea','#3fb89a'],c2:['drop','#7fd0f2','#5fb8e6'],c22:['drop','#f29ccd','#ea7fbc'],c4:['shroom','#f0803c'],c14:['shroom','#4a6ef0'],c5:['sprout','#b4d468','#7fb04a'],c16:['sprout','#86b4ee','#5b78c8'],c25:['sprout','#f2a0b4','#d8788c'],c6:['bug','#8fe6ac','#6cc890'],c12:['bug','#ec84a0','#d0688a'],c21:['bug','#f0a878','#d88a58'],c7:['axo','#f28a62','#d8604e'],c23:['axo','#8cecea','#5cc4b8'],c26:['axo','#b8a8f2','#8f86d6'],c8:['fluff','#fbd0de','#f0a8c4'],c13:['fluff','#c4f4d8','#94e4ba'],c24:['fluff','#d6ccf6','#b49cee'],c10:['crystal','#74ead8','#4cbccc'],c15:['crystal','#ec6076','#c04858'],c18:['crystal','#c48ef2','#a468d8'],c11:['beetle','#74c4b8','#48a0a0'],c17:['beetle','#c892ea','#9c62b4'],c9:['owl']};
const geoCache={};
function makeModel(kind,opt={},key){const ck=key||kind+JSON.stringify(opt);let g=geoCache[ck];
 if(!g){const m=MODELS[kind](opt);g=geoCache[ck]={h:m.h,body:boxGeo(m.body),arm:boxGeo(m.arm.p),leg:boxGeo(m.leg.p),a:m.arm,l:m.leg}}
 const mat=new THREE.MeshBasicMaterial({vertexColors:true}),o=new THREE.Group(),mk1=(ge,x,y)=>{const q=new THREE.Mesh(ge,mat);q.position.set(x/16,y/16,0);o.add(q);return q};
 o.userData={mat,h:g.h,body:mk1(g.body,0,0),aL:mk1(g.arm,g.a.x,g.a.y),aR:mk1(g.arm,-g.a.x,g.a.y),lL:mk1(g.leg,g.l.x,g.l.y),lR:mk1(g.leg,-g.l.x,g.l.y),ph:0};return o}
const alienModel=k=>{const [t,c,a]=LOOK[k];return makeModel(t,{c,a:a||c},k)};
const playerLook=(g,suit)=>({f:g==='f',hair:g==='f'?'#7d4a2c':'#2c2632',skin:g==='f'?'#f6cfae':'#efbf95',suit:suit||'#f4f1ea'});
function animModel(o,dt,sp,wave){const u=o.userData;u.ph+=dt*(sp>0.2?7+sp:2);const s=sp>.2?Math.sin(u.ph)*Math.min(.9,.25*sp):0;u.lL.rotation.x=s;u.lR.rotation.x=-s;u.aL.rotation.x=-s;if(wave){u.aR.rotation.z=-2.5+Math.sin(u.ph*4)*.3;u.aR.rotation.x=0}else{u.aR.rotation.x=s;u.aR.rotation.z=-.06-Math.sin(u.ph)*.02}u.aL.rotation.z=.06+Math.sin(u.ph)*.02;u.body.position.y=sp>.2?Math.abs(Math.sin(u.ph))*.03:0}
// ───────── nave: caza azul gris del usuario ─────────
function makeShip(){const o=new THREE.Group(),mat=new THREE.MeshBasicMaterial({vertexColors:true}),A='#6f8ba6',B='#4c6680',C='#8fabc4',D='#2c3d52',Y='#5fe0f5',add=(p,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(boxGeo(p),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);o.add(m);return m};
 // morro hacia +x
 add([[0,14,0,110,20,30,A],[0,12,0,100,6,34,B],[-10,34,0,70,6,20,C],[70,13,0,34,16,24,A],[70,28,0,30,3,16,C],[94,14,0,18,11,16,A],[108,15,0,14,7,9,C],[118,16.5,0,8,4,5,B],[40,15,15.4,60,3,1,Y],[40,15,-15.4,60,3,1,Y],[-56,16,0,6,18,28,D]]);
 add([[30,32,0,44,8,17,'#1c3f63'],[28,39,0,32,5,13,'#2f6594'],[34,40,3,14,4.6,8,'#7fc4ec'],[8,34,0,8,9,18,D],[50,33,0,8,3,14,D]]);
 for(const s of [-1,1]){add([[0,0,s*26,46,4,40,A],[-8,0,s*50,34,3.4,20,B],[-14,0,s*64,30,3,10,C],[2,3.6,s*30,30,1,26,C],[-12,1,s*70,38,5,3,D]],-1,1.0,0,s*-.1,s*.12,0);
  add([[0,0,0,54,15,15,B],[2,15,0,40,3,11,C],[27,2,0,4,11,11,D],[-28,1,0,6,13,13,D],[-32,3,0,3,9,9,Y],[-10,-.6,s*7,30,3,2,C]],-2.1,.9,s*1.55);
  add([[0,0,0,20,24,3,A],[-6,22,0,14,10,2.6,B],[-9,31,0,9,5,2.4,C],[4,2,0,10,14,3.4,C]],-2.6,2.0,s*.75,s*.28,0,0)}
 add([[-20,0,0,5,16,5,D],[56,0,0,5,14,5,D],[-20,0,0,10,2,10,B],[56,0,0,10,2,10,B]],0,0,0);
 o.userData.mat=mat;for(const m of o.children){const g=m.geometry,p=g.attributes.position,q=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){q[i*4]=p.getX(i)*256;q[i*4+1]=p.getY(i)*256;q[i*4+2]=p.getZ(i)*256;q[i*4+3]=TEX.stone}g.setAttribute('pl',new THREE.BufferAttribute(q,4));m.updateMatrix();m.matrixAutoUpdate=false}return o}
// ───────── cielo ─────────
function makeSky(){const g=new THREE.Group();g.renderOrder=-10;
 const dome=new THREE.Mesh(new THREE.SphereGeometry(400,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},sd:U.sunD,sc:{value:new THREE.Color()},disc:{value:0},neb:{value:0},n1:{value:new THREE.Color('#7a3fd0')},n2:{value:new THREE.Color('#1f8fb8')},rot:{value:new THREE.Matrix3()},hdr:U.hdr},
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`precision highp float;varying vec3 d;uniform vec3 a,b,sd,sc,n1,n2;uniform float disc,neb,hdr;uniform mat3 rot;
  float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 p){return n3(p)*.5+n3(p*2.1)*.27+n3(p*4.3)*.15+n3(p*8.7)*.08;}
  void main(){vec3 v=normalize(d);float k=smoothstep(-.03,.6,v.y);vec3 c=mix(b,a,pow(k,.8));float m=max(dot(v,sd),0.);c+=sc*(pow(m,6.)*.16+pow(m,48.)*.3);
   if(neb>.01){vec3 q=rot*v;vec3 w=q*2.6+vec3(fb(q*2.+7.),fb(q*2.+3.),0.)*1.4;float e=fb(w),g=fb(w*1.7+11.);float band=exp(-pow(dot(q,normalize(vec3(.3,.4,.86)))*2.3,2.));float D=smoothstep(.42,.8,e)*(.35+band);c+=(mix(n2,n1,smoothstep(.35,.65,g))*D*1.1+vec3(1.,.75,.9)*pow(max(e*band-.32,0.)*2.2,2.))*neb*smoothstep(-.1,.25,v.y+.1);}
   c+=(h3(vec3(gl_FragCoord.xy,1.))-.5)/160.;gl_FragColor=vec4(c,1.);}`}));dome.renderOrder=-10;g.add(dome);
 const r=rngOf(77),p=[],c=[];for(let i=0;i<1300;i++){const v=new THREE.Vector3(r()*2-1,r()*2-1,r()*2-1).normalize().multiplyScalar(380);p.push(v.x,v.y,v.z);const q=.5+r()*.5,t=r();c.push(q,q*(t>.8?.8:1),q*(t<.2?.75:1))}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));sg.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const stars=new THREE.Points(sg,new THREE.PointsMaterial({size:2.4,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,depthTest:false,fog:false}));stars.renderOrder=-9;
 const orb=new THREE.Group();orb.add(stars);g.add(orb);
 const disc=(fn,s,n=24)=>{const c2=mk(n,n),x=c2.getContext('2d');fn(x,n);const t=new THREE.CanvasTexture(c2);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,depthTest:false,fog:false,side:THREE.DoubleSide}));m.renderOrder=-8;return m};
 const sun=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide,uniforms:{c:{value:new THREE.Color('#fff3c0')},hdr:U.hdr},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform vec3 c;uniform float hdr;void main(){vec2 p=(floor(u*40.)+.5)/40.-.5;float d=max(abs(p.x),abs(p.y))*.55+length(p)*.55;float s=step(d,.235);float g=exp(-d*7.)*.75;gl_FragColor=vec4(mix(c,vec3(1.,1.,.94),s)*(1.+s*hdr*1.6),max(s,g*(1.-smoothstep(.4,.5,length(p)))));}'}));sun.renderOrder=-8;orb.add(sun);sun.position.set(340,0,0);sun.lookAt(0,0,0);
 const moon=(cs,s,v)=>{const m=disc((x,n)=>{const q=rngOf(s*31);for(let j=0;j<16;j++)for(let i=0;i<16;i++){const d=Math.hypot(i-7.5,j-7.5);if(d<8){x.fillStyle=d>6.4?cs[0]:cs[1];x.fillRect(4+i,4+j,1,1)}}x.fillStyle=cs[2];for(let k=0;k<5;k++)x.fillRect(7+q()*8|0,7+q()*8|0,3,2)},s);m.position.copy(v);m.lookAt(0,0,0);return m};
 const moons=new THREE.Group();moons.add(moon(['#d9d3ea','#f4f0fb','#cfc6e4'],58,new THREE.Vector3(-320,60,40)),moon(['#e09a6a','#f6bd8c','#d98a5e'],34,new THREE.Vector3(-300,130,-110)),moon(['#5fb8c4','#93dfe4','#57aebc'],24,new THREE.Vector3(-310,20,150)));orb.add(moons);
 // planeta Zythos visto desde la base espacial
 const zy=disc((x,n)=>{const N=new Noise(5);for(let j=0;j<64;j++)for(let i=0;i<64;i++){const d=Math.hypot(i-31.5,j-31.5);if(d>31)continue;const v=N.fbm(i/14,j/11,3),s=1-clamp((i+j-44)/70,0,.72);const c=v>.12?[104,182,76]:v>.05?[236,217,160]:[70,153,224];x.fillStyle=`rgb(${c.map(q=>q*s|0)})`;x.fillRect(i,j,1,1);if(N.fbm(i/9+30,j/5,2)>.22){x.fillStyle=`rgba(255,255,255,${.75*s})`;x.fillRect(i,j,1,1)}}},230,64);zy.position.set(-150,60,-300);zy.lookAt(0,0,0);g.add(zy);
 const giant=disc((x,n)=>{const N=new Noise(21),C=n/2-.5,R=26;const ring=(fr)=>{for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=i-C,Y=j-C,u=X*.94+Y*.34,v=(-X*.34+Y*.94)*3.6,d=Math.hypot(u,v);if(d<33||d>52||(v>0)!==fr)continue;const q=Math.sin(d*1.35)*.5+.5;if(d>40&&d<42)continue;x.fillStyle=`rgba(${[255,226,190].map(z=>z*(.62+q*.38)|0)},${.55+q*.35})`;x.fillRect(i,j,1,1)}};ring(false);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=i-C,Y=j-C,d=Math.hypot(X,Y);if(d>R)continue;const y=-X*.34+Y*.94,z=Math.sqrt(R*R-d*d)/R,v=N.fbm(X/26+3,y/4.4,3)+Math.sin(y*.5)*.22,l=clamp(.32+(-X*.5-Y*.62+z*R*.6)/R*.75,.18,1.08);const c=v>.2?[255,206,150]:v>.05?[240,160,130]:v>-.12?[206,118,140]:[150,86,150];x.fillStyle=`rgb(${c.map(q=>q*l|0)})`;x.fillRect(i,j,1,1)}ring(true)},300,128);giant.position.set(-205,130,-270);giant.lookAt(0,0,0);g.add(giant);
 const shoot=new THREE.Mesh(new THREE.PlaneGeometry(46,1.3),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false,depthTest:false,fog:false,side:THREE.DoubleSide}));shoot.renderOrder=-6;g.add(shoot);
 return {g,dome,stars,orb,sun,moons,zy,giant,shoot}}
// ───────── objetos en mano y en el suelo ─────────
const itemGeo={};
function itemMesh(k){let g=itemGeo[k];if(!g){const i=item(k),b=i.block&&BL[i.block];
  if(b&&b.k==='cube'){const f=[0,1,2,3,4,5].map(n=>LAYERS[FT[b.id*6+n]]),parts=[];const N=16;g=voxFaces(f,N)}
  else if(b&&b.k==='box'&&!b.icon){g=boxGeo(b.boxes.map(q=>{const m=avgCol(TEX[q[7]||q[6]]);return[(q[0]+q[3])*8-8,q[1]*16-8,(q[2]+q[5])*8-8,(q[3]-q[0])*16,(q[4]-q[1])*16,(q[5]-q[2])*16,'#'+new THREE.Color(m[0],m[1],m[2]).getHexString()]}));g.flat=0}
  else g=extrude(icon(k));itemGeo[k]=g}
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true}));m.userData.flat=!!g.flat;return m}
function voxFaces(tx,N){const P=[],C=[],I=[];let n=0;for(let f=0;f<6;f++){const c=mk(N,N),x=c.getContext('2d');x.imageSmoothingEnabled=true;x.drawImage(tx[f],0,0,N,N);const d=x.getImageData(0,0,N,N).data,F=FC[f];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=(j*N+i)*4;if(d[q+3]<100)continue;for(let e=0;e<4;e++){const u=(i+((e===1||e===2)?1:0))/N,v=1-(j+(e>1?0:1))/N;for(let k=0;k<3;k++)P.push(F[0][k]+F[1][k]*u+F[2][k]*v-.5);const s=SHD[f]/255;C.push(d[q]*s,d[q+1]*s,d[q+2]*s)}I.push(n,n+1,n+2,n,n+2,n+3);n+=4}}
 const g=new THREE.BufferGeometry();g.setIndex(I);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}
function extrude(cv){const N=cv.width,d=cv.getContext('2d').getImageData(0,0,N,N).data,parts=[],s=16/N,a=(i,j)=>i>=0&&j>=0&&i<N&&j<N&&d[(j*N+i)*4+3]>90;const P=[],C=[],I=[];let n=0;const th=1/16;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(!a(i,j))continue;const q=(j*N+i)*4;for(let f=0;f<6;f++){if((f===0&&a(i+1,j))||(f===1&&a(i-1,j))||(f===2&&a(i,j-1))||(f===3&&a(i,j+1)))continue;const F=FC[f],lo=[i/N-.5,1-(j+1)/N-.5,-th/2],sz=[1/N,1/N,th],h=SHD[f]/255;for(let e=0;e<4;e++){const u=(e===1||e===2)?1:0,v=e>1?1:0;for(let k=0;k<3;k++)P.push(lo[k]+(F[0][k]+F[1][k]*u+F[2][k]*v)*sz[k]);C.push(d[q]*h,d[q+1]*h,d[q+2]*h)}I.push(n,n+1,n+2,n,n+2,n+3);n+=4}}
 const g=new THREE.BufferGeometry();g.setIndex(I);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.flat=1;return g}
function labelSprite(txt,col='#fff6e8'){const c=mk(256,48),x=c.getContext('2d');x.font='30px VT323, monospace';const w=Math.min(250,x.measureText(txt).width+18);x.fillStyle='rgba(46,26,38,.72)';x.fillRect(128-w/2,6,w,36);x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,25,240);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,fog:false}));s.scale.set(1.9,.356,1);return s}
function bubbleSprite(k){const c=mk(48,48),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#4a2c38';x.fillRect(4,2,40,36);x.fillRect(2,4,44,32);x.fillRect(20,38,8,4);x.fillRect(22,42,4,3);x.fillStyle='#fff8e6';x.fillRect(5,4,38,32);x.fillRect(4,5,40,30);x.fillRect(21,36,6,4);if(typeof k==='string'&&k.length<3){x.fillStyle='#a3581a';x.font='32px VT323';x.textAlign='center';x.fillText(k,24,31)}else x.drawImage(icon(k),8,4,32,32);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,fog:false}));s.scale.set(.8,.8,1);return s}
