/* Маскот: сидить на краях блоків лише там, де нічого не закриває; переміщується крізь портали. */
(function(){
if(new URLSearchParams(location.search).get('edit')==='1')return;
/* кліп: [перший кадр, кількість, зайнята частина кадру x0,y0,x1,y1] */
const CL={sit:[0,12,[.175,.07,.69,.915]],go:[12,10,[.05,.05,.94,.925]],come:[22,10,[.05,.05,.66,.905]],sink:[32,8,[.1,.2,.75,.915]],rise:[40,9,[.1,.07,.74,.91]],jump:[49,4,[.17,.07,.7,.91]]};
/* спершу лінії, де змінюється колір; рамки й картки лише коли на лініях немає місця */
const SEAT=.645,TIERS=[[['main>:first-child','b'],['.ns','t'],['.ns','b'],['.dsec','t'],['.dsec','b'],['.band','t'],['footer','t'],['[data-ms-line]','t']],[['.gb,.dc,.card,.dp a','t']]];
const css=document.createElement('style');css.textContent='html,body{overflow-x:clip}@media(min-width:900px){.dp a{padding-top:58px}}.ms{position:absolute;left:0;top:0;pointer-events:none;z-index:15}.msp{position:absolute;pointer-events:none;z-index:14;box-sizing:border-box;border-radius:999px;border:6px solid transparent;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(#5b168f,#ff4d6d) border-box;box-shadow:0 0 22px #8700ff88}@media print{.ms,.msp{display:none}}';document.head.appendChild(css);
const c=document.createElement('canvas');c.className='ms';c.width=c.height=480;c.setAttribute('aria-hidden','true');
const g=c.getContext('2d'),atlas=new Image(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let at=null,busy=true,checked=0,landed=0;
const draw=i=>{g.clearRect(0,0,480,480);g.drawImage(atlas,i%10*480,Math.floor(i/10)*480,480,480,0,0,480,480)};
const sizes=()=>innerWidth<700?[140,110,85]:[240,205,170];
/* усе, що не можна закривати (координати документа) */
function obstacles(){const out=[],add=r=>{if(r.width>1&&r.height>1)out.push([r.left,r.top+scrollY,r.right,r.bottom+scrollY])};
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),range=document.createRange();
  for(let n;n=w.nextNode();){if(!n.data.trim()||/^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(n.parentNode.tagName))continue;range.selectNodeContents(n);[...range.getClientRects()].forEach(add)}
  document.querySelectorAll('img:not(.wm),a.btn,button,input,select,textarea,label,.org-svg,#cmsbar').forEach(el=>add(el.getBoundingClientRect()));return out}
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
async function jump(from,to,sitting=true){const[a]=CL.jump,h=Math.min(90,40+Math.abs(to.y-from.y)*.15);
  c.style.transformOrigin='45% 90%';
  await tween(430,(k,e)=>{draw(k>.82&&sitting?CL.sit[0]:a+(k<.12?0:1));
    c.style.transform='scaleY('+(k<.12?1-k:k>.85?1-(1-k)*.6:1.04)+')';
    put({x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e-Math.sin(Math.PI*k)*h,s:from.s+(to.s-from.s)*e})});
  c.style.transform=''}
/* один плавний портал: відкрився, пропустив, закрився */
const gate=document.createElement('div');gate.className='msp';gate.setAttribute('aria-hidden','true');
const openGate=(cx,y,s)=>{gate.style.cssText='left:'+(cx-s*.09)+'px;top:'+(y+s*.1)+'px;width:'+s*.18+'px;height:'+s*.84+'px';document.body.appendChild(gate);
  return gate.animate([{transform:'scale(0,.3)'},{transform:'scale(1)'}],{duration:130,easing:'ease-out',fill:'forwards'}).finished};
const closeGate=()=>gate.animate([{transform:'scale(1)'},{transform:'scale(0,.3)'}],{duration:110,easing:'ease-in',fill:'forwards'}).finished.then(()=>gate.remove());
const standing=()=>CL.come[0]+CL.come[1]-1;
const standAt=to=>({x:Math.min(to.x,document.documentElement.clientWidth-to.s*.95),y:edge(to)-.9*to.s,s:to.s});
async function move(to){busy=true;
  let from=at;
  if(!at||c.style.visibility==='hidden'||!near(at)){ /* не встиг: влітає зверху або знизу */
    const up=at&&at.y>to.y;from={x:to.x,y:up?scrollY+innerHeight:scrollY-to.s*.7,s:to.s}}
  c.style.visibility='';await jump(from,to);at=to;put(at);landed=performance.now();busy=false}
/* чи поточне місце досі вільне й видиме */
function check(){if(busy)return;checked=performance.now();
  if(at&&inView(at)&&Math.abs(edge(at)-SEAT*at.s-at.y)<4&&clear(at,'sit',obstacles())){c.style.visibility='';
    if(at.box){const line=find();if(line&&!line.box)move(line)} /* з картки перестрибує назад на лінію */
    if(edge(at)-scrollY<innerHeight*.35){const low=find();if(low&&edge(low)>edge(at)+60)move(low)}
    return}
  if(at&&near(at)&&performance.now()-landed<500)return;
  const to=find();if(to)move(to);
  else if(at&&inView(at)&&!clear(at,'sit',obstacles()))c.style.visibility='hidden'}
function idle(t){if(!busy&&at){draw(CL.sit[0]+Math.floor(t*.012)%CL.sit[1])}if(t-checked>600)check();requestAnimationFrame(idle)}
/* під час прокрутки перевіряємо одразу, щоб устигати стрибати */
let wait;addEventListener('scroll',()=>{clearTimeout(wait);wait=setTimeout(check,110)},{passive:true});
addEventListener('resize',()=>{checked=0});
async function arrive(){document.body.appendChild(c);c.style.visibility='hidden';
  let came=false;try{came=sessionStorage.getItem('ms-portal')==='1';sessionStorage.removeItem('ms-portal')}catch(e){}
  if(!came)await new Promise(r=>setTimeout(r,150));
  const to=find();
  if(to){at=to;
    if(came&&!calm){const p=standAt(to),cx=p.x+p.s*.15;
      draw(CL.jump[0]+1);await openGate(cx,p.y,p.s);
      await tween(280,(k,e)=>{const x=p.x-p.s*.35*(1-e);put({x,y:p.y,s:p.s});c.style.clipPath='inset(0 0 0 '+Math.max(0,cx-x)+'px)';c.style.visibility=''});
      c.style.clipPath='';draw(standing());closeGate();await jump(p,to)}
    put(to);draw(CL.sit[0]);c.style.visibility=''}
  if(!calm){busy=false;requestAnimationFrame(idle)}}
document.addEventListener('click',async e=>{
  const a=e.target.closest('a[href]');
  if(!a||calm||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
  const u=new URL(a.href,location.href);
  if(u.origin!==location.origin||u.pathname===location.pathname||/panel/.test(u.pathname))return;
  try{sessionStorage.setItem('ms-portal','1')}catch(x){}
  if(busy||!at||!inView(at))return;
  e.preventDefault();busy=true;
  const p=standAt(at),cx=p.x+p.s*.75;
  await jump(at,p,false);draw(CL.jump[0]+1);await openGate(cx,p.y,p.s);
  await tween(260,(k,e)=>{const x=p.x+p.s*.5*e;put({x,y:p.y,s:p.s});c.style.clipPath='inset(0 '+Math.max(0,x+p.s-cx)+'px 0 0)'});
  c.style.visibility='hidden';await closeGate();location.href=u.href});
addEventListener('pageshow',e=>{if(e.persisted){at=null;gate.remove();c.style.clipPath='';busy=false;checked=0}});
atlas.onload=arrive;atlas.src='assets/mascot.webp';
})();
