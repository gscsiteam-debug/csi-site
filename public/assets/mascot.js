/* Маскот: сидить на межі кольорів, перестрибує під час прокрутки, ховається «за стінку» між сторінками. */
(function(){
const atlas=new Image();
const css=document.createElement('style');
css.textContent='.ms{position:absolute;left:0;top:0;z-index:15;width:170px;height:170px;pointer-events:none}@media(max-width:600px){.ms{width:105px;height:105px}}@media print{.ms{display:none}}';
document.head.appendChild(css);
const c=document.createElement('canvas');c.className='ms';c.width=c.height=240;c.setAttribute('aria-hidden','true');
const g=c.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SEAT=.64,FEET=.925,FPS=12;
let ledge=null,anchor=SEAT,dy=0,token=0,busy=true;
const draw=i=>{g.clearRect(0,0,240,240);g.drawImage(atlas,i%10*240,Math.floor(i/10)*240,240,240,0,0,240,240)};
const ledges=()=>[...document.querySelectorAll('main>:first-child,.ns,.band,footer')];
const edge=el=>{const r=el.getBoundingClientRect();return(el.matches('main>:first-child')?r.bottom:r.top)+scrollY};
function place(){if(!ledge)return;const r=ledge.getBoundingClientRect(),s=c.offsetWidth;
  c.style.left=Math.max(0,Math.min(r.right,document.documentElement.clientWidth)-s-24)+'px';
  c.style.top=(edge(ledge)-anchor*s+dy)+'px'}
const visible=el=>{const y=edge(el)-scrollY,h=(document.querySelector('header')||{}).offsetHeight||0;return y>h+c.offsetWidth*.7&&y<innerHeight+40};
/* програє кадри a→b (можна задом наперед); step отримує прогрес 0..1 */
function play(a,b,step){const my=token,n=Math.abs(b-a),d=Math.sign(b-a);return new Promise((ok,no)=>{let t0;
  (function tick(t){if(my!==token)return no();t0=t0??t;const k=Math.min(n,Math.floor((t-t0)*FPS/1000));
    draw(a+d*k);if(step)step(n?k/n:1);place();k<n?requestAnimationFrame(tick):ok()})(performance.now())})}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const sitDown=()=>play(96,110,k=>anchor=FEET+(SEAT-FEET)*Math.min(1,Math.max(0,(k-.35)/.4)));
async function sit(){busy=false;anchor=SEAT;const my=token;try{for(;;){await play(1,23);await play(23,1)}}catch(e){if(my===token)throw e}}
/* вниз: встає, дивиться вниз, стрибає; вгору: те саме, але виринає знизу */
async function move(to){busy=true;token++;
  const down=edge(to)>edge(ledge);
  try{await play(108,96,k=>anchor=SEAT+(FEET-SEAT)*k);
    const from=edge(ledge);ledge=to;anchor=FEET;
    const gap=Math.max(-innerHeight,Math.min(innerHeight,from-edge(to)));
    if(down){dy=gap;await play(61,61);await play(61,69,k=>dy=gap*(1-k*k))}
    else{dy=0;await play(79,95)}
    dy=0;await sitDown()}catch(e){return}
  sit();check()}
let timer;
function check(){clearTimeout(timer);timer=setTimeout(()=>{if(busy||!ledge||visible(ledge))return;
  const list=ledges().filter(visible);if(!list.length)return;
  move(edge(list[0])>edge(ledge)?list[0]:list[list.length-1])},200)}
async function arrive(){
  const list=ledges();ledge=list.find(visible)||list[0];if(!ledge)return;
  document.body.appendChild(c);
  let came=false;try{came=sessionStorage.getItem('ms-walk')==='1';sessionStorage.removeItem('ms-walk')}catch(e){}
  if(calm){anchor=SEAT;draw(1);place();return}
  if(came){anchor=FEET;c.style.visibility='hidden';await wait(1500);c.style.visibility='';
    try{await play(25,41);await sitDown()}catch(e){return}}
  sit();check()}
/* перехід на іншу сторінку: встає й заходить за стінку */
document.addEventListener('click',async e=>{
  const a=e.target.closest('a[href]');
  if(!a||calm||!ledge||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
  const u=new URL(a.href,location.href);
  if(u.origin!==location.origin||u.pathname===location.pathname||/panel/.test(u.pathname))return;
  try{sessionStorage.setItem('ms-walk','1')}catch(x){}
  if(!visible(ledge))return;
  e.preventDefault();busy=true;token++;setTimeout(()=>location.href=u.href,1500);
  try{await play(108,96,k=>anchor=SEAT+(FEET-SEAT)*k);await play(53,42);c.style.visibility='hidden'}catch(x){}
});
addEventListener('scroll',check,{passive:true});
addEventListener('resize',()=>{place();check()});
if('ResizeObserver'in window)new ResizeObserver(place).observe(document.body);
addEventListener('pageshow',e=>{if(e.persisted){token++;c.style.visibility='';dy=0;sit();place()}});
atlas.onload=arrive;atlas.src='assets/mascot.webp';
})();
