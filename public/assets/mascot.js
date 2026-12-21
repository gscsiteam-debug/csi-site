/* Маскот: сидить на краях блоків, перестрибує під час прокрутки, між сторінками літає крізь портал. */
(function(){
if(new URLSearchParams(location.search).get('edit')==='1')return;
const css=document.createElement('style');
css.textContent='.ms,.msp{position:absolute;left:0;top:0;width:260px;height:260px;pointer-events:none;z-index:15}'+
'.msp{z-index:14;scale:0;transition:scale .22s}.msp.on{scale:1}'+
'.msp:before{content:"";position:absolute;inset:8% 24%;border-radius:50%;background:radial-gradient(circle,#14002b 30%,#8700FF 60%,#FF2936 72%,#fff0 73%),conic-gradient(#8700FF,#FF2936,#fff,#8700FF);background-blend-mode:screen;box-shadow:0 0 34px 10px #8700FFaa,0 0 0 4px #fff;animation:msp .6s linear infinite}'+
'@keyframes msp{50%{filter:hue-rotate(40deg) brightness(1.3)}}@media(max-width:700px){.ms,.msp{width:140px;height:140px}}@media print{.ms,.msp{display:none}}';
document.head.appendChild(css);
const c=document.createElement('canvas');c.className='ms';c.width=c.height=320;c.setAttribute('aria-hidden','true');
const portal=document.createElement('div');portal.className='msp';portal.setAttribute('aria-hidden','true');
const g=c.getContext('2d'),atlas=new Image(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const LOOP=45,SEAT=.64,FEET=.925,SEL='main>:first-child,.dp a,.ns,.ne,.nc,.gb,.nd.big,.card,.band,.dc,.pj,.nl li,.ck2 li,.alert,footer';
let ledge=null,left=false,busy=true,last=0;
const draw=i=>{g.clearRect(0,0,320,320);g.drawImage(atlas,i%10*320,Math.floor(i/10)*320,320,320,0,0,320,320)};
const size=()=>c.offsetWidth,head=()=>(document.querySelector('header')||{}).offsetHeight||0;
const edge=el=>{const r=el.getBoundingClientRect();return(el.matches('main>:first-child')?r.bottom:r.top)+scrollY};
/* точка (лівий верхній кут маскота), коли він сидить на цьому краю */
function spot(el,onLeft){const r=el.getBoundingClientRect(),s=size(),max=document.documentElement.clientWidth-s;
  return{x:Math.max(0,Math.min(max,onLeft?r.left-s*.15:r.right-s*.85)),y:edge(el)-SEAT*s}}
const put=(p,el=c)=>{el.style.left=p.x+'px';el.style.top=p.y+'px'};
function best(skip){const h=head(),s=size();let res=null,score=1e9;
  document.querySelectorAll(SEL).forEach(el=>{if(el===skip||!el.offsetWidth)return;const r=el.getBoundingClientRect(),y=edge(el)-scrollY;
    if(y<h+s*.55||y>innerHeight-s*.15||r.left>innerWidth-80||r.right<80)return;
    const d=Math.abs(y-innerHeight*.6);if(d<=score){score=d;res=el}});return res}
const run=(ms,step)=>new Promise(ok=>{const t0=performance.now();(function f(t){const k=Math.min(1,Math.max(0,(t-t0)/ms));step(k);k<1?requestAnimationFrame(f):ok()})(t0)});
/* дуга від точки a до краю el; кадри: присів → летить → сів */
async function fly(a,el,onLeft,first){
  await run(520,k=>{const b=spot(el,onLeft),s=size(),t=Math.max(0,(k-.15)/.85),stand=(SEAT-FEET)*s;
    draw(k<.15?first:t<.8?LOOP+6+Math.floor(t*10):LOOP+10+Math.min(4,Math.floor((t-.8)*25)));
    const off=stand*Math.max(0,1-t*1.5);
    put({x:a.x+(b.x-a.x)*t,y:a.y+(b.y+off-a.y)*t-Math.sin(Math.PI*t)*Math.min(130,s*.5)})});
  ledge=el;left=onLeft}
async function jump(el){busy=true;
  const s=size(),a={x:parseFloat(c.style.left),y:Math.max(scrollY-s*.6,Math.min(scrollY+innerHeight-s*.4,parseFloat(c.style.top)))};
  await run(100,k=>draw(LOOP+Math.floor((1-k)*5)));
  await fly(a,el,false,LOOP+2);
  busy=false;last=performance.now();check()}
function check(){if(busy||!ledge||performance.now()-last<250)return;
  const y=edge(ledge)-scrollY;
  if(y>head()+size()*.6&&y>innerHeight*.3&&y<innerHeight*.9)return;
  const el=best(ledge);
  if(el&&Math.abs(edge(el)-scrollY-innerHeight*.6)<Math.abs(y-innerHeight*.6)-60)jump(el)}
function idle(t){if(!busy){draw(Math.floor(t*.028)%LOOP);put(spot(ledge,left));check()}requestAnimationFrame(idle)}
const shrink=(from,to,ms)=>c.animate([{scale:from,rotate:from<1?'-300deg':'0deg',opacity:from},{scale:to,rotate:to<1?'300deg':'0deg',opacity:to}],{duration:ms,easing:'ease-in-out',fill:'forwards'}).finished;
async function arrive(){
  ledge=best()||document.querySelector('main>:first-child');if(!ledge)return;
  document.body.append(portal,c);
  let came=false;try{came=sessionStorage.getItem('ms-portal')==='1';sessionStorage.removeItem('ms-portal')}catch(e){}
  if(came&&!calm){const p={x:0,y:spot(ledge).y-size()*.15};put(p);put(p,portal);c.style.opacity=0;
    portal.classList.add('on');await run(250,()=>{});draw(LOOP+7);c.style.opacity='';await shrink(0,1,260);
    await fly(p,ledge,false,LOOP+7);portal.classList.remove('on')}
  else{draw(0);put(spot(ledge,left))}
  if(!calm){busy=false;requestAnimationFrame(idle)}}
document.addEventListener('click',async e=>{
  const a=e.target.closest('a[href]');
  if(!a||calm||!ledge||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
  const u=new URL(a.href,location.href);
  if(u.origin!==location.origin||u.pathname===location.pathname||/panel/.test(u.pathname))return;
  try{sessionStorage.setItem('ms-portal','1')}catch(x){}
  const s=size(),p={x:parseFloat(c.style.left),y:parseFloat(c.style.top)},y=p.y-scrollY;
  if(y<0||y>innerHeight-s/2)return;
  e.preventDefault();busy=true;setTimeout(()=>location.href=u.href,900);
  const q={x:Math.min(p.x+s*.45,document.documentElement.clientWidth-s*.8),y:p.y-s*.1};
  put(q,portal);portal.classList.add('on');draw(LOOP+7);
  c.animate([{translate:'0 0'},{translate:(q.x-p.x)+'px '+(q.y-p.y)+'px'}],{duration:450,delay:150,easing:'ease-in',fill:'forwards'});
  await run(150,()=>{});await shrink(1,0,450);portal.classList.remove('on')});
addEventListener('pageshow',e=>{if(e.persisted){c.getAnimations().forEach(a=>a.cancel());portal.classList.remove('on');busy=false}});
atlas.onload=arrive;atlas.src='assets/mascot.webp';
})();
