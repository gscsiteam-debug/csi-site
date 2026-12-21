/* Маскот: сидить на краях блоків лише там, де нічого не закриває; переміщується крізь портали. */
(function(){
if(new URLSearchParams(location.search).get('edit')==='1')return;
/* кліп: [перший кадр, кількість, зайнята частина кадру x0,y0,x1,y1] */
const CL={sit:[0,81,[.175,.07,.69,.91]],go:[81,11,[.1,.13,.94,.92]],come:[92,10,[.06,.13,.66,.9]],sink:[102,8,[.25,.22,.75,.91]],rise:[110,9,[.17,.07,.74,.91]]};
const SEAT=.645,SEL='main>:first-child,.dp,.dp a,.ns,.ne,.nc,.gb,.nd.big,.card,.band,.dc,.pj,.alert,.mvv,.lead,.gt,section,footer,.cp';
const css=document.createElement('style');css.textContent='.ms{position:absolute;left:0;top:0;pointer-events:none;z-index:15}@media print{.ms{display:none}}';document.head.appendChild(css);
const c=document.createElement('canvas');c.className='ms';c.width=c.height=320;c.setAttribute('aria-hidden','true');
const g=c.getContext('2d'),atlas=new Image(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let at=null,busy=true,checked=0;
const draw=i=>{g.clearRect(0,0,320,320);g.drawImage(atlas,i%10*320,Math.floor(i/10)*320,320,320,0,0,320,320)};
const sizes=()=>innerWidth<700?[140,110,85]:[260,210,160,120];
/* усе, що не можна закривати (координати документа) */
function obstacles(){const out=[],add=r=>{if(r.width>1&&r.height>1)out.push([r.left,r.top+scrollY,r.right,r.bottom+scrollY])};
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),range=document.createRange();
  for(let n;n=w.nextNode();){if(!n.data.trim()||/^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(n.parentNode.tagName))continue;range.selectNodeContents(n);[...range.getClientRects()].forEach(add)}
  document.querySelectorAll('img:not(.wm),a.btn,button,input,select,textarea,label,.org-svg,#cmsbar').forEach(el=>add(el.getBoundingClientRect()));return out}
const box=(x,y,s,b)=>[x+b[0]*s,y+b[1]*s,x+b[2]*s,y+b[3]*s];
function clear(p,clip,obs){const b=box(p.x,p.y,p.s,CL[clip][2]),m=6;
  return b[0]>=0&&b[2]<=document.documentElement.clientWidth&&!obs.some(o=>b[0]-m<o[2]&&b[2]+m>o[0]&&b[1]-m<o[3]&&b[3]+m>o[1])}
const inView=p=>{const h=(document.querySelector('header')||{}).offsetHeight||0,b=box(p.x,p.y-scrollY,p.s,CL.sit[2]);return b[1]>=h&&b[3]<=innerHeight};
const edge=el=>{const r=el.getBoundingClientRect();return(el.matches('main>:first-child')?r.bottom:r.top)+scrollY};
/* найкраще вільне місце на екрані: спершу більший розмір, потім ближче до середини */
function find(){const obs=obstacles(),W=document.documentElement.clientWidth,els=[...document.querySelectorAll(SEL)].filter(e=>e.offsetWidth);
  for(const s of sizes()){let res=null,score=1e9;
    els.forEach(el=>{const y=edge(el)-SEAT*s;
      for(let x=W-s*.69-4;x>=-s*.17;x-=24){const p={x,y,s,el};
        if(!inView(p)||!clear(p,'sit',obs))continue;
        const d=Math.abs(edge(el)-scrollY-innerHeight*.6)+(W-x)*.15;if(d<score){score=d;res=p}break}});
    if(res)return res}
  return null}
function put(p){c.style.width=c.style.height=p.s+'px';c.style.left=p.x+'px';c.style.top=p.y+'px'}
const play=(clip,fps=18)=>new Promise(ok=>{const[a,n]=CL[clip],t0=performance.now();(function f(t){const k=Math.max(0,Math.floor((t-t0)*fps/1000));
  if(k>=n)return ok();draw(a+k);requestAnimationFrame(f)})(t0)});
async function move(to){busy=true;
  if(at&&c.style.visibility!=='hidden'&&inView(at))await play('sink',24);
  c.style.visibility='hidden';
  if(to){at=to;put(at);draw(CL.rise[0]);c.style.visibility='';await play('rise',20)}else at=null;
  busy=false}
/* чи поточне місце досі вільне й видиме */
function check(){if(busy)return;checked=performance.now();
  if(at&&inView(at)&&Math.abs(edge(at.el)-SEAT*at.s-at.y)<4&&clear(at,'sit',obstacles()))return;
  const to=find();if(to||at)move(to)}
function idle(t){if(!busy&&at){draw(CL.sit[0]+Math.floor(t*.026)%CL.sit[1])}if(t-checked>300)check();requestAnimationFrame(idle)}
/* під час прокрутки одразу ховаємо з тексту, не чекаючи наступної перевірки */
let wait;addEventListener('scroll',()=>{clearTimeout(wait);wait=setTimeout(check,90)},{passive:true});
addEventListener('resize',()=>{checked=0});
async function arrive(){document.body.appendChild(c);c.style.visibility='hidden';
  let came=false;try{came=sessionStorage.getItem('ms-portal')==='1';sessionStorage.removeItem('ms-portal')}catch(e){}
  await new Promise(r=>setTimeout(r,came?500:200));
  const to=find();
  if(to){at=to;put(to);c.style.visibility='';
    if(calm){draw(CL.sit[0]);return}
    if(came&&clear(to,'come',obstacles())){await play('come');await play('sink',24)}
    await play('rise',20)}
  if(!calm){busy=false;requestAnimationFrame(idle)}}
document.addEventListener('click',async e=>{
  const a=e.target.closest('a[href]');
  if(!a||calm||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
  const u=new URL(a.href,location.href);
  if(u.origin!==location.origin||u.pathname===location.pathname||/panel/.test(u.pathname))return;
  try{sessionStorage.setItem('ms-portal','1')}catch(x){}
  if(busy||!at||!inView(at))return;
  e.preventDefault();busy=true;
  const clip=clear(at,'go',obstacles())?'go':'sink';
  await play(clip,clip==='go'?16:20);c.style.visibility='hidden';location.href=u.href});
addEventListener('pageshow',e=>{if(e.persisted){at=null;busy=false;checked=0}});
atlas.onload=arrive;atlas.src='assets/mascot.webp';
})();
