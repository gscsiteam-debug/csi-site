/* Маскот: сидить на краях блоків лише там, де нічого не закриває; переміщується крізь портали. */
(function(){
if(new URLSearchParams(location.search).get('edit')==='1')return;
/* кліп: [перший кадр, кількість, зайнята частина кадру x0,y0,x1,y1] */
const CL={"sit":[0,48,[0.256,0.114,0.744,0.886]],"down":[48,11,[0.204,0.035,0.683,0.898]],"jump":[59,29,[0.138,0.073,0.765,0.985]],"fall":[88,17,[0.204,0.048,0.696,0.91]],"land":[105,9,[0.208,0.031,0.692,0.9]]};
/* спершу лінії, де змінюється колір; рамки й картки лише коли на лініях немає місця */
const SEAT=.875,TIERS=[[['main>:first-child','b'],['.ns','t'],['.ns','b'],['.dsec','t'],['.dsec','b'],['.band','t'],['footer','t'],['[data-ms-line]','t']],[['.gb,.dc,.card,.dp a','t']]];
const css=document.createElement('style');css.textContent='html,body{overflow-x:clip}@media(min-width:900px){.dp a{padding-top:58px}}.ms{position:absolute;left:0;top:0;pointer-events:none;z-index:15}.msp{position:absolute;pointer-events:none;z-index:14;box-sizing:border-box;border-radius:999px;border:6px solid transparent;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(#5b168f,#ff4d6d) border-box;box-shadow:0 0 22px #8700ff88}@media print{.ms,.msp{display:none}}';document.head.appendChild(css);
const c=document.createElement('canvas');c.className='ms';c.width=c.height=360;c.setAttribute('aria-hidden','true');
const g=c.getContext('2d'),atlas=new Image(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let at=null,busy=true,checked=0,landed=0;
const draw=i=>{g.clearRect(0,0,360,360);g.drawImage(atlas,i%10*360,Math.floor(i/10)*360,360,360,0,0,360,360)};
const sizes=()=>innerWidth<700?[140,110,85]:[240,205,170];
/* усе, що не можна закривати (координати документа) */
function obstacles(){const out=[],add=r=>{if(r.width>1&&r.height>1)out.push([r.left,r.top+scrollY,r.right,r.bottom+scrollY])};
  const own=el=>el.closest('.mh,.mf,.mb,.pno');
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),range=document.createRange();
  for(let n;n=w.nextNode();){if(!n.data.trim()||/^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(n.parentNode.tagName))continue;if(own(n.parentElement))continue;range.selectNodeContents(n);[...range.getClientRects()].forEach(add)}
  document.querySelectorAll('img:not(.wm),a.btn,button,input,select,textarea,label,.og2,#cmsbar').forEach(el=>{if(!own(el))add(el.getBoundingClientRect())});return out}
const box=(x,y,s,b)=>[x+b[0]*s,y+b[1]*s,x+b[2]*s,y+b[3]*s];
function clear(p,clip,obs){const b=box(p.x,p.y,p.s,CL[clip][2]),m=6;
  return b[0]>=0&&b[2]<=document.documentElement.clientWidth&&!obs.some(o=>b[0]-m<o[2]&&b[2]+m>o[0]&&b[1]-m<o[3]&&b[3]+m>o[1])}
const inView=p=>{const h=(document.querySelector('header')||{}).offsetHeight||0,b=box(p.x,p.y-scrollY,p.s,CL.sit[2]);return b[1]>=h&&b[3]<=innerHeight};
const edge=l=>{const r=l.el.getBoundingClientRect();return(l.side==='b'?r.bottom:r.top)+scrollY};
/* найкраще вільне місце на екрані */
function markLines(){let prev='';document.querySelectorAll('main>*,footer').forEach(el=>{const st=getComputedStyle(el),bg=st.backgroundColor+st.backgroundImage;
    if(prev&&bg!==prev)el.setAttribute('data-ms-line','');prev=bg})}
function find(){markLines();const obs=obstacles(),W=document.documentElement.clientWidth;
  for(const tier of TIERS){const list=tier.flatMap(([q,side])=>[...document.querySelectorAll(q)].filter(e=>e.offsetWidth).map(el=>({el,side})));
    for(const s of sizes()){let res=null,score=1e9;
      list.forEach(l=>{const e=edge(l),y=e-SEAT*s;
        /* тіло завжди в межах самої лінії чи блоку, а не поруч у повітрі */
        const r=l.el.getBoundingClientRect();
        for(let x=Math.min(W-s*.69-4,r.right-s*.69-8);x>=Math.max(-s*.17,r.left-s*.17);x-=24){const p={x,y,s,el:l.el,side:l.side,box:tier===TIERS[1]};
          if(!inView(p)||!clear(p,'sit',obs))continue;
          const d=Math.abs(e-scrollY-innerHeight*.6)+(W-x)*.15;if(d<score){score=d;res=p}break}});
      if(res)return res}}
  return null}
function put(p){c.style.width=c.style.height=p.s+'px';c.style.left=p.x+'px';c.style.top=p.y+'px'}
const play=(clip,fps=18)=>new Promise(ok=>{const[a,n]=CL[clip],t0=performance.now();(function f(t){const k=Math.max(0,Math.floor((t-t0)*fps/1000));
  if(k>=n)return ok();draw(a+k);requestAnimationFrame(f)})(t0)});
/* чи видно маскота хоч трохи (або щойно зник) */
const near=p=>p.y+p.s>scrollY-innerHeight*.7&&p.y<scrollY+innerHeight*1.7;
const tween=(ms,step)=>new Promise(ok=>{const t0=performance.now();(function f(t){const k=Math.min(1,Math.max(0,(t-t0)/ms));step(k,k*k*(3-2*k));k<1?requestAnimationFrame(f):ok()})(t0)});
/* кадр кліпу за часткою k (0..1) */
const frame=(clip,k)=>draw(CL[clip][0]+Math.min(CL[clip][1]-1,Math.floor(k*CL[clip][1])));
const mix=(a,b,e,h=0)=>({x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e-h,s:a.s+(b.s-a.s)*e});
const flip=(on)=>c.style.transform=on?'scaleX(-1)':'';
/* стрибок: присів на місці → летить дугою → приземлився сидячи */
async function jump(from,to,ms=900){const h=Math.min(90,40+Math.abs(to.y-from.y)*.15);
  await tween(ms,k=>{const m=Math.min(1,Math.max(0,(k-.18)/.62)),e=m*m*(3-2*m);
    frame('jump',k);flip(to.x<from.x-from.s*.3&&k<.7);put(mix(from,to,e,Math.sin(Math.PI*m)*h))});
  flip(false)}
/* не встиг: летить згори (чи знизу), стає на лінію й сідає */
async function drop(from,to){const p={x:to.x,y:edge(to)-.9*to.s,s:to.s};
  await tween(500,(k,e)=>{frame('fall',k);put(mix(from,p,k*k))});
  await tween(330,k=>{frame('land',k);put(p)});
  await tween(420,(k,e)=>{frame('down',k);put(mix(p,to,e))})}
/* один плавний портал: відкрився, пропустив, закрився */
const gate=document.createElement('div');gate.className='msp';gate.setAttribute('aria-hidden','true');
const openGate=(cx,y,s)=>{gate.style.cssText='left:'+(cx-s*.09)+'px;top:'+(y+s*.1)+'px;width:'+s*.18+'px;height:'+s*.84+'px';document.body.appendChild(gate);
  return gate.animate([{transform:'scale(0,.3)'},{transform:'scale(1)'}],{duration:130,easing:'ease-out',fill:'forwards'}).finished};
const closeGate=()=>gate.animate([{transform:'scale(1)'},{transform:'scale(0,.3)'}],{duration:110,easing:'ease-in',fill:'forwards'}).finished.then(()=>gate.remove());
const standAt=to=>({x:Math.min(to.x,document.documentElement.clientWidth-to.s*.95),y:edge(to)-.9*to.s,s:to.s});
async function move(to){busy=true;
  if(at&&c.style.visibility!=='hidden'&&near(at))await jump(at,to);
  else{const up=at&&at.y>to.y,from={x:to.x,y:up?scrollY+innerHeight:scrollY-to.s*.8,s:to.s};
    put(from);frame('fall',0);c.style.visibility='';await drop(from,to)}
  c.style.visibility='';at=to;put(at);landed=performance.now();busy=false}
/* чи поточне місце досі вільне й видиме */
function check(){if(busy||window.csiHold)return;checked=performance.now();
  if(at&&inView(at)&&Math.abs(edge(at)-SEAT*at.s-at.y)<4&&clear(at,'sit',obstacles())){c.style.visibility='';
    if(at.box){const line=find();if(line&&!line.box)move(line)} /* з картки перестрибує назад на лінію */
    if(edge(at)-scrollY<innerHeight*.35){const low=find();if(low&&edge(low)>edge(at)+60)move(low)}
    return}
  if(at&&near(at)&&performance.now()-landed<500)return;
  const to=find();if(to)move(to);
  else if(at&&inView(at)&&!clear(at,'sit',obstacles()))c.style.visibility='hidden'}
function idle(t){if(!busy&&at){draw(CL.sit[0]+Math.floor(t*0.0131)%CL.sit[1])}if(t-checked>600)check();requestAnimationFrame(idle)}
/* під час прокрутки перевіряємо одразу, щоб устигати стрибати */
let wait;addEventListener('scroll',()=>{clearTimeout(wait);wait=setTimeout(check,110)},{passive:true});
addEventListener('resize',()=>{checked=0});
async function arrive(){document.body.appendChild(c);c.style.visibility='hidden';
  let came=false;try{came=sessionStorage.getItem('ms-portal')==='1';sessionStorage.removeItem('ms-portal')}catch(e){}
  await new Promise(r=>atlas.decode().then(r,r));
  const to=find();
  if(to){at=to;
    if(came&&!calm){ /* вистрибує з порталу й сідає */
      const p=standAt(to);p.x=Math.max(0,to.x-to.s*.6);const cx=p.x+p.s*.4;
      frame('jump',.3);await openGate(cx,p.y,p.s);
      const out=jump(p,to,800);let open=true;
      await tween(330,()=>{const x=parseFloat(c.style.left),mirrored=c.style.transform!=='';
        c.style.clipPath=mirrored?'':'inset(0 0 0 '+Math.max(0,cx-x)+'px)';c.style.visibility=''});
      c.style.clipPath='';closeGate();await out}
    put(to);frame('sit',0);c.style.visibility=''}
  if(!calm){busy=false;requestAnimationFrame(idle)}}
document.addEventListener('click',async e=>{
  const a=e.target.closest('a[href]');
  if(!a||calm||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
  const u=new URL(a.href,location.href);
  if(u.origin!==location.origin||u.pathname===location.pathname||/panel/.test(u.pathname))return;
  try{sessionStorage.setItem('ms-portal','1')}catch(x){}
  if(busy||!at||!inView(at))return;
  e.preventDefault();busy=true;
  /* встає, присідає й застрибує в портал */
  const p=standAt(at),cx=p.x+p.s*.9;
  await tween(260,(k,e)=>{frame('down',1-k);put(mix(at,p,e))});
  await openGate(cx,p.y,p.s);
  await tween(430,k=>{const m=Math.max(0,(k-.3)/.7),x=p.x+p.s*.75*m;
    draw(CL.jump[0]+Math.floor(Math.min(1,k)*13));put({x,y:p.y-Math.sin(m*1.6)*p.s*.12,s:p.s});
    c.style.clipPath='inset(0 '+Math.max(0,x+p.s-cx)+'px 0 0)'});
  c.style.visibility='hidden';await closeGate();location.href=u.href});
addEventListener('pageshow',e=>{if(e.persisted){at=null;gate.remove();c.style.clipPath='';c.style.transform='';busy=false;checked=0}});
window.csiMascot={el:c,free:()=>!busy};
atlas.onload=arrive;atlas.src='assets/mascot2.webp';
})();
