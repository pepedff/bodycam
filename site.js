{
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),faixa=(x,a,b)=>lim((x-a)/(b-a)),suave=x=>x*x*(3-2*x);
document.documentElement.classList.add('js');

/* ---------- mãos: 72 quadros da recarga gravados no jogo ---------- */
const N=72,FIM=2.74,cena=$('#inicio'),palco=$('#palco'),tela=$('#maos'),cx=tela.getContext('2d'),fundo=$('#fundo'),titulo=$('#titulo'),v1=$('#v1'),v2=$('#v2'),chamada=$('#chamada'),btR=$('#recarrega'),legs=$$('.legenda'),trilho=$('#trilho'),topo=$('#topo');
const pasta=Math.min(innerWidth,innerHeight)<700?'m':'g',im=Array(N).fill(null),bl=Array(N).fill(null),ab=Array(N).fill(false);let vivos=0,fila=[],sujo=true;
const pede=n=>{if(bl[n]===null){bl[n]=0;fila.push(n)}};
let foco=0;
function janela(n){foco=n;for(let k=0;k<N;k++){const d=Math.abs(k-n);if(d>16){if(im[k]){im[k].close();im[k]=null}}else if(d<=12&&bl[k]&&!im[k]&&!ab[k]){ab[k]=true;createImageBitmap(bl[k]).then(b=>{ab[k]=false;if(Math.abs(k-foco)>16&&acha(foco))b.close();else{im[k]=b;sujo=true}},()=>{ab[k]=false;bl[k]=0})}}}
function puxa(){while(vivos<6&&fila.length){const n=fila.shift();vivos++;fetch(`maos/${pasta}/${String(n).padStart(3,'0')}.webp`).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{bl[n]=b;janela(foco)}).catch(()=>{}).finally(()=>{vivos--;puxa()})}}
pede(0);puxa();
let pediu=false;const resto=()=>{if(pediu||calmo)return;pediu=true;for(const s of [8,4,2,1])for(let n=0;n<N;n+=s)pede(n);puxa()};
addEventListener('load',()=>setTimeout(resto,200));addEventListener('scroll',resto,{once:true,passive:true});
const acha=n=>{for(let k=0;k<N;k++){if(im[n-k])return im[n-k];if(im[n+k])return im[n+k]}};

/* o título ocupa a largura toda, qualquer que seja a tela */
function mede(){
  const L=innerWidth,A=palco.clientHeight,pe=L<=A,lado=parseFloat(getComputedStyle(chamada).left),s=titulo.style;
  const larg=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().width};
  for(const v of ['--tf','--f1','--f2'])s.removeProperty(v);
  if(pe){const a=$('.l1',titulo),b=$('.l2',titulo);const fa=parseFloat(getComputedStyle(a).fontSize),fb=parseFloat(getComputedStyle(b).fontSize),u=L-lado*2;
    s.setProperty('--f1',fa*u/larg(a)+'px');s.setProperty('--f2',Math.min(fb*u*.8/larg(b),A*.3)+'px')}
  else{const f=parseFloat(getComputedStyle(titulo).fontSize),a=$('.l1',titulo).getBoundingClientRect(),b=$('.l2',titulo).getBoundingClientRect(),w=b.right-a.left;const nf=Math.min(f*(L-lado*2)/w,A*.74);s.setProperty('--tf',nf+'px');s.setProperty('--th',nf*.78+'px')}
  sujo=true;
}
mede();addEventListener('resize',mede);document.fonts&&document.fonts.ready.then(mede);

let mx=0,my=0,lx=0,ly=0,P=0,ult=-1,toca0=0,bateu=false,ant=scrollY,solta=0,Tr=0;
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
const ve=(e,o)=>{e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden'};
function desenha(n,x,y){
  const i=acha(n);if(!i)return;
  const dp=Math.min(devicePixelRatio||1,1.6),w=Math.round(tela.clientWidth*dp),h=Math.round(tela.clientHeight*dp);
  if(tela.width!==w||tela.height!==h){tela.width=w;tela.height=h}
  const pe=w<=h,e=pe?h*.66/i.height:Math.max(w/i.width,h/i.height)*1.05,iw=i.width*e,ih=i.height*e;
  const px=pe?w*.52-iw*.55:(w-iw)/2,py=pe?h*.80-ih:h-ih*(1-.022);
  cx.clearRect(0,0,w,h);cx.drawImage(i,px+x*dp,py+y*dp,iw,ih);
}
function quadro(t){
  requestAnimationFrame(quadro);
  const r=cena.getBoundingClientRect(),A=innerHeight;
  const alvo=calmo?0:lim(-r.top/(r.height-A));if(r.bottom<-40||ult<0){P=alvo;bateu=FIM*faixa(P,.05,.92)>2.16;if(r.bottom<-40){ult=-1;return}}
  if(ult>=0&&P===alvo&&!toca0&&!solta&&!sujo&&Math.abs(mx-lx)+Math.abs(my-ly)<.002)return;P+=(alvo-P)*.16;if(Math.abs(alvo-P)<2e-4)P=alvo;
  const s=calmo?0:1;lx+=(mx-lx)*.06;ly+=(my-ly)*.06;
  const resp=0;
  // tempo da recarga: vem da rolagem ou da tecla R
  let T=FIM*faixa(P,.05,.92),tecla=false;const Ts=T;
  if(toca0){const k=Math.max(0,(t-toca0)/1000*1.05);if(k<FIM&&P<.05){T=Tr=k;tecla=true}else{if(k<FIM)solta=Tr;toca0=0;btR.classList.remove('on')}}
  if(solta){solta*=.84;if(solta>T+.02)T=solta;else solta=0}
  const n=Math.round(T/FIM*(N-1));
  const mov=Math.abs(lx-mx)+Math.abs(ly-my)>.001||n!==ult||sujo;
  if(n!==ult)janela(n);
  if(mov){desenha(n,-lx*34,-ly*16+resp+3);ult=n;sujo=false}
  fundo.style.transform=`translate3d(${lx*14}px,${ly*8}px,0) scale(${1+P*.05})`;
  // título principal sai, V1 cai junto com o pente, V2 sobe com o pente novo
  const a=1-faixa(P,.015,.075);ve(chamada,a);ve(btR,a);chamada.style.transform=`translateY(${(1-a)*-30}px)`;
  const ti=faixa(P,.03,.085);titulo.style.opacity=1-ti;titulo.style.visibility=ti<1?'visible':'hidden';titulo.style.transform=`translate3d(${lx*-8}px,${ly*-5-ti*50}px,0)`;
  const M=tecla?0:Ts,cai=faixa(M,.42,.98),sobe=suave(faixa(M,1.22,1.72)),en=faixa(P,.07,.12);
  v1.style.visibility=!tecla&&P>.07&&cai<1?'visible':'hidden';v1.style.opacity=en;v1.style.transform=`translate3d(0,${cai*cai*125}%,0) rotate(${cai*7}deg)`;
  v2.style.visibility=!tecla&&sobe>0?'visible':'hidden';v2.style.transform=`translate3d(0,${(1-sobe)*120}%,0)`;
  legs.forEach(l=>{const d=+l.dataset.de,f=+l.dataset.ate,o=calmo?0:Math.min(faixa(P,d,d+.03),1-faixa(P,f-.03,f));ve(l,o);l.style.transform=`translateY(${(1-faixa(P,d,d+.05))*34}px)`});
  trilho.style.transform=`scaleY(${P})`;
  const bate=T>2.16;if(bate&&!bateu&&!calmo){palco.classList.remove('treme');void palco.offsetWidth;palco.classList.add('treme')}bateu=bate;
}
requestAnimationFrame(quadro);
palco.addEventListener('animationend',e=>{if(e.target===palco)palco.classList.remove('treme')});
addEventListener('scroll',()=>{const y=scrollY,f=cena.offsetHeight-innerHeight;topo.classList.toggle('cheio',y>=f-1);topo.classList.toggle('some',y>innerHeight*.25&&y<f-1||(y>f+innerHeight&&y>ant+2));if(Math.abs(y-ant)>2)ant=y},{passive:true});
$$('.topo a').forEach(a=>a.addEventListener('focus',()=>topo.classList.remove('some')));

/* ---------- som ---------- */
let ac;const sons={};
async function som(n,v=.6){try{ac||=new(window.AudioContext||webkitAudioContext)();ac.resume();const b=await(sons[n]||=fetch(`som/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b))),s=ac.createBufferSource(),g=ac.createGain();g.gain.value=v;s.buffer=b;s.connect(g).connect(ac.destination);s.start()}catch(e){}}
function recarrega(){resto();if(P<.05&&!calmo){toca0=performance.now();btR.classList.add('on')}som('recarga',.7)}
btR.addEventListener('click',recarrega);

/* ---------- comparador V1 / V2 ---------- */
const cmp=$('#compara'),fio=$('#fio');let pedido=0;
const poe=()=>{const x=+fio.value;cmp.style.setProperty('--x',x+'%');$('.e1').style.opacity=x>14?1:0;$('.e2').style.opacity=x<86?1:0};
fio.addEventListener('input',()=>{cmp.dataset.mexeu=1;poe()});
fio.addEventListener('keydown',e=>{const d={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key];if(!d)return;e.preventDefault();fio.value=+fio.value+d;fio.dispatchEvent(new Event('input'))});
$$('.abas button').forEach(b=>b.addEventListener('click',()=>{$$('.abas button').forEach(o=>o.setAttribute('aria-pressed',o===b));const l=b.dataset.l,L=b.textContent,p=pedido=pedido+1;
  Promise.all(['v1','v2'].map(v=>{const i=new Image();i.src=`img/${l}-${v}.webp`;return i.decode().catch(()=>{})})).then(()=>{if(pedido!==p)return;$('#cmp1').src=`img/${l}-v1.webp`;$('#cmp2').src=`img/${l}-v2.webp`;$('#cmp1').alt=`${L} na V1`;$('#cmp2').alt=`O mesmo lugar, ${L.toLowerCase()} na V2`})}));
function mostraFio(){if(calmo)return;const t0=performance.now();(function f(t){if(cmp.dataset.mexeu)return;const k=lim((t-t0)/2400);fio.value=50+Math.sin(k*Math.PI*2)*30*(1-k*.3);poe();if(k<1)requestAnimationFrame(f);else{fio.value=50;poe()}})(t0)}

/* ---------- código da sala ---------- */
const cod=$$('#codigo span'),AB='ABCDEFGHJKLNPQRSTUVXYZ23456789',sorte=()=>AB[Math.floor(Math.random()*AB.length)];let girando=0;
function gira(){if(calmo||girando)return;girando=1;cod.forEach((c,k)=>{let v=0;const m=9+k*5;c.classList.add('gira');const i=setInterval(()=>{c.textContent=sorte();if(++v>m){clearInterval(i);c.classList.remove('gira');if(k===4)girando=0}},55)})}
$('#codigo').addEventListener('pointerenter',gira);

/* ---------- o que acontece ao chegar em cada parte ---------- */
const uma=new IntersectionObserver(L=>L.forEach(e=>{if(!e.isIntersecting)return;uma.unobserve(e.target);if(e.target.id==='codigo')gira();else if(e.target.id==='compara')mostraFio();else e.target.classList.add('viu')}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('h2,.intro,.lista li,.passos>div,.casos article,.teclas,.fitas figure,.anuncio>div').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add('rev');uma.observe(e)}});
uma.observe($('#codigo'));uma.observe(cmp);
const cine=new IntersectionObserver(L=>L.forEach(({target:v,isIntersecting:d})=>{clearTimeout(v.t);if(d)v.t=setTimeout(()=>{if(!v.src)v.src=`clipe/${v.dataset.v}.mp4`;if(!calmo)v.play().catch(()=>{})},250);else v.pause()}),{rootMargin:'160px 0px'});
const capa=new IntersectionObserver(L=>L.forEach(({target:v,isIntersecting:d})=>{if(d){v.poster=v.dataset.capa;capa.unobserve(v)}}),{rootMargin:'1200px 0px'});
$$('video').forEach(v=>{if(calmo)v.controls=true;capa.observe(v);cine.observe(v)});

/* ---------- teclado ---------- */
const teclas=$$('.teclas button'),dito=$('#dito'),treino=$('#controles');let lado=0,vez=0;
const vejo=e=>{const r=e.getBoundingClientRect();return r.top<innerHeight*.7&&r.bottom>innerHeight*.3};
function bate(k){const b=teclas.find(x=>x.dataset.k===k);if(!b)return;teclas.forEach(x=>x.classList.toggle('on',x===b));$('b',dito).textContent=b.textContent;$('span',dito).textContent=b.dataset.a;
  if(k==='t'){vez=vez%2+1;som('grito'+vez,.9)}else if(k==='r')som('recarga',.7);else if('wasd'.includes(k)||k==='shift'){lado=lado%3+1;som('passo'+lado)}else if(k==='g')som('algema',.7);else som('clique',.5)}
teclas.forEach(b=>b.addEventListener('click',()=>bate(b.dataset.k)));
addEventListener('keydown',e=>{if(e.repeat||e.altKey||e.metaKey||(e.ctrlKey&&e.key!=='Control'))return;const k=e.key.toLowerCase();if(vejo(treino))bate(k);else if(k==='r'&&scrollY<innerHeight*.3)recarrega()});

/* ---------- baixar e compartilhar ---------- */
const estado=$('#estado'),URLS='https://pepedff.github.io/bodycam/';
$$('[data-baixar]').forEach(b=>b.addEventListener('click',()=>{const s=$('span',b),o=s.dataset.o||=s.textContent;s.textContent='O download começou';estado.textContent='São 982 MB. Acompanhe na lista de downloads do navegador.';clearTimeout(b.t);b.t=setTimeout(()=>s.textContent=o,4500)}));
$('#enviar').addEventListener('click',async()=>{try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:'UNIDADE 07 V2',url:URLS});return}await navigator.clipboard.writeText(URLS);estado.textContent='Link copiado.'}catch(e){if(e.name!=='AbortError')estado.textContent='O endereço é '+URLS}});
}
