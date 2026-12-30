{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- WhatsApp: número con indicativo, solo dígitos (ej. '573001234567') ---- */
const WHATSAPP='';

/* ---- Productos: edita aquí nombres, textos, historias y colores (l = neón, c = medio, o = oscuro) ---- */
const CERVEZAS=[
 {id:'andromeda',n:'Andrómeda',e:'Black IPA con café orgánico',s:'Black IPA',a:'5,0 %',l:'#b98aff',c:'#5b2fa0',o:'#170b2b',cer:['#4a2412','#160a08'],
  d:'Oscura y equilibrada. El café orgánico se mezcla suave con las maltas oscuras y deja notas sutiles en cada sorbo.',
  h:'Las IPA eran claras hasta que alguien les apagó la luz. Hacia 1990, la cervecería de Greg Noonan en Vermont, Estados Unidos, sirvió una versión oscura y la llamó Blackwatch IPA. Años después el estilo se hizo popular en la costa oeste: color de noche cerrada, con el lúpulo de una IPA.',
  p:[['Maltas oscuras', 'Parte de una base clara, como cualquier IPA, y suma maltas oscuras muy tostadas. Bastan pocas para que el líquido quede casi negro sin volverse pesado.'],
     ['Lúpulo de IPA', 'Entra durante el hervor para poner el amargor, y al final para dejar aroma. Tiene que sentirse por encima del tostado, no esconderse detrás.'],
     ['Ale, sin afán', 'Una levadura ale convierte los azúcares en alcohol hasta llegar a 5,0 %. Un final seco evita que lo tostado canse.'],
     ['Café orgánico', 'Es su sello. Se mezcla con las maltas oscuras y deja notas sutiles: acompaña a la cerveza, no la convierte en un tinto.']],
  t:'Un astronauta frente a un astro oscuro que tapa la luz. Arriba, el grano de café que lleva adentro.'},
 {id:'eratis-red-ale',n:'Eratis Red Ale',e:'La roja de la casa',s:'Red Ale',a:'5,0 %',l:'#ff5a52',c:'#a01f22',o:'#26070a',cer:['#e2661b','#8c1f12'],
  d:'La primera cara de Eratis Red: una ale roja, para tomar con calma y en buena compañía.',
  h:'La roja más famosa salió de Enniscorthy, un pueblo de Irlanda. La cervecería Lett la preparó desde 1864 hasta que cerró en 1956. Parecía el final, pero George Killian Lett, bisnieto del fundador, llevó su nombre a cerveceras de Francia y Estados Unidos, y la ale roja cruzó el océano.',
  p:[['Maltas caramelo', 'En una ale roja, el color sale del grano. Las maltas acarameladas dan el color y un dulzor suave, y un toque de grano tostado lo profundiza.'],
     ['Lúpulo discreto', 'Aquí el lúpulo solo equilibra. Pone el amargor justo para que el caramelo no empalague y le deja el protagonismo a la malta.'],
     ['Levadura ale', 'Fermenta hasta 5,0 % y deja un perfil limpio, para que se note el trabajo del grano.'],
     ['El equilibrio', 'Su gracia es que nada sobresalga: malta y amargor llegan parejos al final del sorbo.']],
  t:'Dos astronautas frente a frente, entre estrellas. Arriba, un par de cerezas.'},
 {id:'eratis-red-ipa',n:'Eratis Red IPA',e:'La roja con más lúpulo',s:'Red IPA',a:'5,4 %',l:'#ff4d8d',c:'#a3174a',o:'#280713',cer:['#e2561b','#841a14'],
  d:'La otra cara de Eratis Red. Equilibra notas cítricas con un amargor elegante.',
  h:'La Red IPA es hija de la cerveza artesanal moderna de Estados Unidos. Toma el lúpulo de una American IPA y lo pone sobre las maltas acarameladas de una Amber Ale. Es tan nueva que durante años compitió dentro de la categoría de las ámbar, hasta que tuvo nombre propio.',
  p:[['Base roja', 'Comparte con la Red Ale el camino del caramelo, pero con un poco más de fuerza para sostener todo el lúpulo que viene después.'],
     ['Lúpulo cítrico', 'Es la protagonista. Temprano en el hervor da amargor; tarde, conserva los aceites que huelen a cítricos.'],
     ['Un paso más', 'La levadura llega hasta 5,4 %, un poco más que su hermana. Ese extra le da cuerpo al amargor.'],
     ['Amargor elegante', 'El reto es que lo cítrico y lo acaramelado no peleen. Cuando sale bien, el amargor aparece, limpia y se va.']],
  t:'Los mismos dos astronautas de la Red Ale, en otra misión. Arriba, un lúpulo reemplaza las cerezas.'},
 {id:'helios',n:'Helios',e:'Blonde Ale con maracuyá',s:'Blonde Ale',a:'5,0 %',l:'#ffb938',c:'#a86204',o:'#241402',cer:['#f7b93c','#d07a10'],
  d:'Suave y tropical. La rubia para una noche de estrellas y fogata.',
  h:'La Blonde Ale nació en las cervecerías artesanales de Estados Unidos en los años ochenta, como respuesta a la lager de siempre: igual de fresca, pero más rápida de hacer. Para mucha gente fue la puerta de entrada a la cerveza artesanal. Nosotros le sumamos maracuyá, fruta de Suramérica.',
  p:[['Maltas claras', 'Granos pálidos, apenas secados, que dan un dorado brillante y un cuerpo ligero. Aquí no hay tostado que tape la fruta.'],
     ['Lúpulo suave', 'Apenas el necesario para equilibrar. En una rubia, un lúpulo muy fuerte se comería el maracuyá.'],
     ['Limpia y fresca', 'La levadura ale trabaja hasta 5,0 % y deja una base neutra. En un estilo tan ligero no hay dónde esconder un error.'],
     ['Maracuyá', 'Trae acidez y aroma tropical. La acidez refresca el dulzor de la malta y por eso se deja tomar tan fácil.']],
  t:'Un astronauta recostado bajo una luna naranja, con su pola al lado. Arriba, el maracuyá.'},
 {id:'helios-passion-fruit',n:'Helios Passion Fruit',e:'Blonde Ale con maracuyá y sal del Himalaya',s:'Blonde Ale',a:'5,0 %',l:'#ff6fe0',c:'#a0238c',o:'#26071f',cer:['#f59a3c','#b8541a'],
  d:'La hermana cósmica de Helios. Descubre lo que cambia una pizca de sal del Himalaya.',
  h:'Ponerle sal a la cerveza no es un invento nuevo. En Goslar, Alemania, nació en la Edad Media la Gose, una cerveza que lleva un toque de sal. Esta Helios toma esa idea y la lleva al trópico: una rubia ligera, maracuyá y sal rosada.',
  p:[['Maltas claras', 'La misma idea rubia de Helios: granos pálidos, color dorado y cuerpo ligero, para que la fruta y la sal se noten.'],
     ['Lúpulo al fondo', 'Muy contenido. La acidez de la fruta y la sal ya hacen buena parte del trabajo de equilibrar.'],
     ['Base ligera', 'Fermenta con levadura ale hasta 5,0 %, con un final fresco que invita al siguiente sorbo.'],
     ['Maracuyá y sal', 'Una pizca de sal del Himalaya, sin que la cerveza sepa salada. La sal redondea la acidez y hace que el maracuyá se sienta más.']],
  t:'La misma escena de Helios, ahora con el cielo encendido en rosado.'},
 {id:'nebu-blunt',n:'Nebu-Blunt',e:'Cannabis IPA',s:'Cannabis IPA',a:'6,6 %',l:'#4dff88',c:'#14803c',o:'#04200e',cer:['#f0a62c','#a85a12'],
  d:'Una IPA de lúpulos cítricos con la cepa orgánica Watermelon OG. Contiene cannabis: solo para mayores de edad.',
  h:'El lúpulo y el cannabis son primos: los dos pertenecen a la familia de las cannabáceas, y por eso comparten aromas. Una IPA, el estilo donde manda el lúpulo, era el lugar natural para reunirlos.',
  p:[['Base de IPA', 'Maltas claras con cuerpo suficiente para llegar a 6,6 %, la más alta de la galaxia Cosmoz. El grano pone el piso y deja hablar a las plantas.'],
     ['Lúpulos cítricos', 'Amargor en el hervor y aroma al final. Sus notas cítricas y resinosas se entienden con las del cannabis, porque son plantas de la misma familia.'],
     ['La más larga', 'Hay más azúcar por convertir, así que la levadura ale tiene más trabajo que en las demás.'],
     ['Watermelon OG', 'La cepa orgánica que le da su carácter. Contiene cannabis: solo para mayores de edad, y con calma.']],
  t:'Un alien y un astronauta comparten una flor. Primer contacto en son de paz.'}];
const ITEMS=CERVEZAS.map(b=>({k:b.id,b,n:b.n,s:b.s,a:b.a}));
const col=b=>`--l:${b.l};--c:${b.c};--o:${b.o}`,foto=(b,x='')=>`<img src="img/b-${b.id}.webp" width="501" height="1698" alt="${x}">`;

/* ---- Cerveza elegida: cambia colores, botellas, historia y vaso ---- */
let sel=0,salto=0,nivel=quieto?1:.05;
$('#elige').insertAdjacentHTML('beforeend','<div>'+CERVEZAS.map((b,i)=>`<label style="${col(b)}"><input type="radio" name="cerveza" value="${i}"${i?'':' checked'}><i>${foto(b)}</i><span><b>${b.n}</b><small>${b.s} · ${b.a}</small></span></label>`).join('')+'</div>');
const pon=(el,b,d)=>{const v=el.lastElementChild,n=document.createElement('div');n.className='cap';n.innerHTML=foto(b,`Botella de Cosmoz ${b.n}, ${b.s}, 330 ml`);
 if(!v||quieto){el.replaceChildren(n);return}
 [...el.children].slice(0,-1).forEach(e=>e.remove());el.append(n);const o={duration:620,easing:'cubic-bezier(.3,.8,.2,1)',fill:'both'};
 v.animate([{transform:'none',opacity:1},{transform:`translateX(${-70*d}%) rotate(${-14*d}deg)`,opacity:0}],{...o,duration:380}).onfinish=()=>v.remove();
 n.animate([{transform:`translateX(${90*d}%) rotate(${16*d}deg)`,opacity:0},{transform:'none',opacity:1}],o)};
const elige=(i,ini)=>{const n=CERVEZAS.length,d=i>=sel?1:-1;i=(i+n)%n;if(i===sel&&!ini)return;sel=i;const b=CERVEZAS[i],r=document.documentElement.style;
 r.setProperty('--l',b.l);r.setProperty('--c',b.c);r.setProperty('--o',b.o);
 $(`#elige [value="${i}"]`).checked=true;pon($('#bothero'),b,d);pon($('#bothist'),b,d);
 $('#pn').textContent=b.n;$('#pe').innerHTML=`${b.s}<br>${b.a}`;$('#mas').dataset.add=b.id;$('#mas').textContent='Agregar al pedido';delete $('#mas').dataset.txt;
 $('#ficha').innerHTML=`<h2 class="nom">${b.n}</h2><p class="est">${b.e}</p><p class="d">${b.d}</p><h3>Su historia</h3><p class="d">${b.h}</p><h3>En la etiqueta</h3><p class="d">${b.t}</p>
<dl class="dat"><div><dt>Alcohol</dt><dd>${b.a}</dd></div><div><dt>Botella</dt><dd>330 ml</dd></div></dl><button type="button" class="btn oro" data-add="${b.id}">Agregar al pedido</button>`;
 if(!quieto&&!ini)$('#ficha').animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:450,easing:'ease-out'});
 $('#asi').textContent='Así se hace '+b.n;$('#pasos').innerHTML=b.p.map(([t,x],q)=>`<li><small>${['Malta','Lúpulo','Fermentación','El toque Cosmoz'][q]}</small><h4>${t}</h4><p>${x}</p></li>`).join('');
 if(!quieto&&!ini)[...$('#pasos').children].forEach((e,q)=>e.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:420,delay:q*80,easing:'ease-out',fill:'backwards'}));
 $('#sigue').textContent='Sigue: '+CERVEZAS[(i+1)%n].n;
 $('#g1').setAttribute('stop-color',b.cer[0]);$('#g2').setAttribute('stop-color',b.cer[1]);if(!ini){salto=1;nivel=quieto?1:.05}};
$('#elige').addEventListener('change',e=>elige(+e.target.value));
$('#ant').onclick=()=>elige(sel-1);$('#sig').onclick=()=>elige(sel+1);

/* ---- Juegos: se cargan dentro de la página solo al pulsar "Jugar aquí" ---- */
let vivo=null,turno=0;
const cierraJuego=()=>{turno++;try{vivo?.remove()}catch{}vivo=null;$('#marco').replaceChildren();$('#escena').hidden=true};
const juega=b=>{cierraJuego();const c=b.closest('.juego'),n=c.querySelector('h3').textContent,f=document.createElement('iframe');
 $('#titjuego').textContent=n;$('#escena').hidden=false;f.title=n;f.allow='fullscreen; autoplay';f.src=c.querySelector('a').href;f.onload=()=>f.contentWindow?.focus();
 $('#marco').replaceChildren(f);$('#escena').scrollIntoView({behavior:quieto?'auto':'smooth',block:'start'})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-juego]');if(b)juega(b)});$('#cierra').onclick=()=>{cierraJuego();$('.juegos').scrollIntoView({block:'center'})};

/* ---- Pedido ---- */
const cant={};
const total=()=>Object.values(cant).reduce((a,b)=>a+b,0);
$('#lista').innerHTML=ITEMS.map(i=>`<li style="${col(i.b)}"><i></i><div><b>${i.n}</b><small>${i.s} · ${i.a}</small></div><div class="cnt"><button type="button" data-m="${i.k}" aria-label="Quitar una ${i.n}">−</button><output data-o="${i.k}">0</output><button type="button" data-a="${i.k}" aria-label="Agregar una ${i.n}">+</button></div></li>`).join('');
const texto=()=>`¡Hola, Cosmoz! Quiero pedir estas cervezas:\n${ITEMS.filter(i=>cant[i.k]).map(i=>`${cant[i.k]} × ${i.n}`).join('\n')}\n\n¿Me confirman el valor y el domicilio?`;
const pinta=()=>{const n=total(),wa=$('#wa');
 for(const i of ITEMS){$(`[data-o="${i.k}"]`).textContent=cant[i.k]||0;$(`[data-m="${i.k}"]`).disabled=!cant[i.k]}
 $('#msg').textContent=n?texto():'Agrega al menos una cerveza.';
 wa.href=`https://wa.me/${WHATSAPP}${n?'?text='+encodeURIComponent(texto()):''}`;wa.setAttribute('aria-disabled',!n);
 $('#navn').hidden=!n;$('#navn').textContent=n};
const suma=(k,d)=>{cant[k]=Math.max(0,Math.min(48,(cant[k]||0)+d));pinta()};
document.addEventListener('click',e=>{const w=e.target.closest('#wa');if(w&&!total()){e.preventDefault();$('#msg').textContent='Primero agrega una cerveza con el botón +.';return}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.a)suma(d.a,1);else if(d.m)suma(d.m,-1);
 else if(d.add){suma(d.add,1);const o=d.txt||=b.textContent;b.textContent='Agregada ('+cant[d.add]+')';clearTimeout(b._t);b._t=setTimeout(()=>b.textContent=o,1600)}});
const arranca=d=>{if(d&&d.cant)for(const i of ITEMS)if(d.cant[i.k]>0)cant[i.k]=d.cant[i.k]|0;pinta();if(d&&CERVEZAS[d.sel])elige(d.sel,1)};
elige(0,1);pinta();window.claude?.hot?.ready?window.claude.hot.ready(arranca):arranca(window.claude?.hot?.data);window.claude?.hot?.snapshot?.(()=>({cant,sel}));

/* ---- Vaso ---- */
const NS='http://www.w3.org/2000/svg',burbujas=[...Array(26)].map(()=>{const c=document.createElementNS(NS,'circle');c.setAttribute('r',1.500+Math.random()*3);c.setAttribute('opacity',.25+Math.random()*.45);$('#bur').append(c);return{c,x:60+Math.random()*200,y:Math.random()*300,v:.5+Math.random()*1.100}});


/* ---- Cielo ---- */
const cv=$('#cielo'),cx=cv.getContext('2d');let W,H,E=[];
const mide=()=>{const r=cv.getBoundingClientRect(),q=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*q;cv.height=H*q;cx.setTransform(q,0,0,q,0,0);
 E=[...Array(Math.min(420,Math.round(W*H/3000)))].map(()=>({x:(Math.random()-.5)*2,y:(Math.random()-.5)*2,z:Math.random()*.95+.05,o:Math.random()<.14}))};
const cielo=v=>{cx.clearRect(0,0,W,H);const X=W*.5,Y=H*.45;for(const s of E){const z0=s.z;s.z-=v;if(s.z<.05){s.z=1;s.x=(Math.random()-.5)*2;s.y=(Math.random()-.5)*2;continue}
 const x=X+s.x*W*.5/s.z*.6,y=Y+s.y*H*.6/s.z*.6,a=Math.min(1,1.250-s.z),r=(1-s.z)*1.500+.5;cx.globalAlpha=a;cx.fillStyle=cx.strokeStyle=s.o||salto>.25?CERVEZAS[sel].l:'#f6f6f6';
 if(v>.004){cx.lineWidth=r;cx.beginPath();cx.moveTo(X+s.x*W*.3/z0*.99,Y+s.y*H*.36/z0*.99);cx.lineTo(x,y);cx.stroke()}else{cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()}}cx.globalAlpha=1};
mide();const roc=new ResizeObserver(()=>{mide();if(quieto)cielo(0)});roc.observe(cv);

/* ---- Movimiento ---- */
const nav=$('#nav'),bots=$$('[data-bot]'),px=$$('[data-p]'),liq=$('#liq'),pro=$('#proceso');
const dibujaVaso=()=>liq.setAttribute('transform',`translate(0 ${345-nivel*265})`);
const alScroll=()=>nav.classList.toggle('on',scrollY>40);addEventListener('scroll',alScroll,{passive:true});alScroll();
let t0;const cuadro=t=>{t0??=t;const s=(t-t0)/1000,y=scrollY,vh=innerHeight;
 if(y<vh*1.200){salto*=.955;cielo(Math.max(s<1.800?.028*(1-s/1.800)**2:0,salto*.024)+.0007);for(const e of px)e.style.transform=`translateY(${y*e.dataset.p}px)`}
 for(const i of bots){const r=i.parentNode.getBoundingClientRect();if(r.bottom>-80&&r.top<vh+80){const m=(r.top+r.height/2-vh/2)/vh;i.style.transform=`translateY(${m*46}px) rotate(${m*(i.dataset.bot==='1'?-7:7)}deg)`}}
 const r=pro.getBoundingClientRect();if(r.top<vh&&r.bottom>0){const m=Math.min(1,Math.max(.12,(vh*.95-r.top)/(r.height*.9)));nivel+=(m-nivel)*.045;dibujaVaso();
  for(const b of burbujas){b.y-=b.v;if(b.y<26)b.y=300;b.c.setAttribute('cx',b.x+Math.sin(b.y/16)*4);b.c.setAttribute('cy',b.y)}}
 requestAnimationFrame(cuadro)};
dibujaVaso();if(quieto)cielo(0);else requestAnimationFrame(cuadro);
}
