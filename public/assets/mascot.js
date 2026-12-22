/* Маскот: сидить на краях блоків лише там, де нічого не закриває; переміщується крізь портали. */
(function(){
if(new URLSearchParams(location.search).get('edit')==='1')return;
/* кліп: [перший кадр, кількість, зайнята частина кадру x0,y0,x1,y1] */
const CL={sit:[0,12,[.175,.07,.69,.915]],go:[12,10,[.05,.05,.94,.925]],come:[22,10,[.05,.05,.66,.905]],sink:[32,8,[.1,.2,.75,.915]],rise:[40,9,[.1,.07,.74,.91]],jump:[49,4,[.17,.07,.7,.91]]};
/* спершу лінії, де змінюється колір; рамки й картки лише коли на лініях немає місця */
const SEAT=.645,TIERS=[[['main>:first-child','b'],['.ns','t'],['.ns','b'],['.dsec','t'],['.dsec','b'],['.band','t'],['footer','t'],['[data-ms-line]','t']],[['.gb,.dc,.card,.dp a','t']]];
const css=document.createElement('style');css.textContent='html,body{overflow-x:clip}@media(min-width:900px){.dp a{padding-top:58px}}.ms{position:absolute;left:0;top:0;pointer-events:none;z-index:15}@media print{.ms{display:none}}';document.head.appendChild(css);
const c=document.createElement('canvas');c.className='ms';c.width=c.height=480;c.setAttribute('aria-hidden','true');
const g=c.getContext('2d'),atlas=new Image(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let at=null,busy=true,checked=0;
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
/* чи видно маскота хоч трохи (або щойно зник): тоді стрибає, інакше не встиг і йде порталом */
const near=p=>p.y+p.s>scrollY-innerHeight*.7&&p.y<scrollY+innerHeight*1.7;
function jump(from,to){const[a]=CL.jump,t0=performance.now();return new Promise(ok=>{(function f(t){
  const k=Math.min(1,Math.max(0,(t-t0)/600)),m=Math.min(1,Math.max(0,(k-.15)/.6));
  draw(k<.15?a:k<.75?a+1:CL.sit[0]);
  put({x:from.x+(to.x-from.x)*m,y:from.y+(to.y-from.y)*m-Math.sin(Math.PI*m)*110,s:from.s+(to.s-from.s)*m});
  k<1?requestAnimationFrame(f):ok()})(t0)})}
async function move(to){busy=true;
  let from=at;
  if(!at||c.style.visibility==='hidden'||!near(at)){ /* не встиг: влітає зверху або знизу */
    const up=at&&at.y>to.y;from={x:to.x,y:up?scrollY+innerHeight:scrollY-to.s*.7,s:to.s}}
  c.style.visibility='';await jump(from,to);at=to;put(at);busy=false;check()}
/* чи поточне місце досі вільне й видиме */
function check(){if(busy)return;checked=performance.now();
  if(at&&inView(at)&&Math.abs(edge(at)-SEAT*at.s-at.y)<4&&clear(at,'sit',obstacles())){c.style.visibility='';
    if(at.box){const line=find();if(line&&!line.box)move(line)} /* з картки перестрибує назад на лінію */
    if(edge(at)-scrollY<innerHeight*.35){const low=find();if(low&&edge(low)>edge(at)+60)move(low)}
    return}
  const to=find();if(to)move(to);
  else if(at&&inView(at)&&!clear(at,'sit',obstacles()))c.style.visibility='hidden'}
function idle(t){if(!busy&&at){draw(CL.sit[0]+Math.floor(t*.012)%CL.sit[1])}if(t-checked>300)check();requestAnimationFrame(idle)}
/* під час прокрутки перевіряємо одразу, щоб устигати стрибати */
let scrolled=0;addEventListener('scroll',()=>{if(performance.now()-scrolled>80){scrolled=performance.now();check()}},{passive:true});
addEventListener('resize',()=>{checked=0});
async function arrive(){document.body.appendChild(c);c.style.visibility='hidden';
  let came=false;try{came=sessionStorage.getItem('ms-portal')==='1';sessionStorage.removeItem('ms-portal')}catch(e){}
  await new Promise(r=>setTimeout(r,came?80:200));
  const to=find();
  if(to){at=to;
    const stand={x:to.x,y:edge(to)-.9*to.s,s:to.s};
    if(came&&!calm){
      if(clear(stand,'come',obstacles())){put(stand);c.style.visibility='';await play('come',20)} /* виходить збоку й стає */
      else{stand.y=scrollY-to.s;} /* збоку тісно: злітає зверху */
      c.style.visibility='';await jump(stand,to)}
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
  /* трохи відступає ліворуч, щоб бокове віконце вмістилося на екрані */
  const x0=at.x,x1=Math.min(x0,document.documentElement.clientWidth-at.s*.95),t0=performance.now();
  (function slide(t){const k=Math.min(1,Math.max(0,(t-t0)/200));c.style.left=x0+(x1-x0)*k+'px';if(k<1)requestAnimationFrame(slide)})(t0);
  await play('go',22);c.style.visibility='hidden';location.href=u.href});
addEventListener('pageshow',e=>{if(e.persisted){at=null;busy=false;checked=0}});
atlas.onload=arrive;atlas.src='assets/mascot.webp';
})();
