/* Маскот: взаємодії мишкою, чат-хмаринка з пошуком і ШІ, «Щедрик» на піаніно */
(function(){
const M=window.csiMascot;if(!M)return;
const c=M.el,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,cls,html)=>{const e=document.createElement(t);e.className=cls;if(html)e.innerHTML=html;return e};
document.head.appendChild(el('style','',`.mh{position:absolute;z-index:16;cursor:grab;touch-action:none;background:none;border:0;padding:0}
.mb{position:fixed;z-index:60;width:min(300px,calc(100vw - 24px));background:#fff;color:#1A1208;border:3px solid #2A0051;border-radius:26px;padding:14px;font:500 14px/1.45 Montserrat,sans-serif}
.mb:after{content:'';position:absolute;bottom:-11px;right:42px;width:16px;height:16px;background:#fff;border:solid #2A0051;border-width:0 3px 3px 0;transform:rotate(45deg)}
.mb .log{max-height:200px;overflow:auto}.mb .log p{margin:0 0 8px}.mb .log .me{text-align:right;color:#8700FF}
.mb .q button,.pn-b button{font:600 12px Montserrat,sans-serif;border:1px solid #8700FF;background:#fff;color:#2A0051;border-radius:99px;padding:6px 10px;margin:0 4px 6px 0;cursor:pointer}
.mb form{display:flex;gap:6px;padding:0;margin:0}.mb input{flex:1;min-width:0;margin:0;padding:8px}.mb small{color:#6b5d7c}
.mf{position:fixed;right:14px;bottom:14px;z-index:40;width:48px;height:48px;border-radius:50%;border:3px solid #2A0051;background:#fff;font:800 20px Montserrat;cursor:pointer}
.ms-hit{outline:4px solid #ff4d6d;outline-offset:6px}
.mx{position:absolute;pointer-events:none;z-index:15}
.pn-b{position:absolute;z-index:56;white-space:nowrap}.pn-b button{font:600 12px Montserrat,sans-serif;border:1px solid #8700FF;background:#fff;color:#2A0051;border-radius:99px;padding:6px 10px;margin:0 4px 0 0;cursor:pointer}
.mb{animation:pop .25s cubic-bezier(.3,1.6,.5,1);transform-origin:80% 100%}@keyframes pop{from{scale:.2;opacity:0}}`));
/* ---------- хмаринка ---------- */
let bub,sayT,log=[];
const hit=el('button','mh');hit.type='button';hit.setAttribute('aria-label','Поговорити з маскотом');document.body.appendChild(hit);
const fab=el('button','mf','?');fab.type='button';fab.setAttribute('aria-label','Допомога');document.body.appendChild(fab);
const shown=()=>c.isConnected&&c.style.visibility!=='hidden'&&c.getBoundingClientRect().bottom>60&&c.getBoundingClientRect().top<innerHeight-60;
function place(){if(!bub)return;const r=c.getBoundingClientRect(),w=bub.offsetWidth,h=bub.offsetHeight;
  const x=shown()?r.right-w:innerWidth-w-12,y=shown()?r.top-h:innerHeight-h-75;
  bub.style.left=Math.max(12,Math.min(x,innerWidth-w-12))+'px';bub.style.top=Math.max(12,Math.min(y,innerHeight-h-12))+'px'}
(function follow(){const r=c.getBoundingClientRect();
  Object.assign(hit.style,{display:shown()?'block':'none',left:r.left+r.width*.25+'px',top:r.top+scrollY+r.height*.12+'px',width:r.width*.5+'px',height:r.height*.75+'px'});
  fab.style.display=shown()||bub?'none':'';place();requestAnimationFrame(follow)})();
function close(){clearTimeout(sayT);if(bub)bub.remove();bub=null;window.csiHold=false;if(typeof end==='function'&&!pn)end()}
function say(t,ms=2600){if(bub&&bub.dataset.chat)return;clearTimeout(sayT);if(bub)bub.remove();bub=el('div','mb');bub.setAttribute('role','status');bub.textContent=t;document.body.appendChild(bub);place();sayT=setTimeout(close,ms)}
/* ---------- пошук по сайту та перехід ---------- */
const IDX=[ /* шаблон, сторінка, шматок заголовка чи селектор, назва */
[/насиль|б[’']ють|бʼють|кривд/,'contact.html?type=violence','#f','Повідомити про насильство'],
[/телефон|подзвон|номер/,'contact.html','Телефони','Телефони'],[/пошт|e-?mail|імейл/,'contact.html','Email','Email'],
[/заявк|звернен|напис|зв.?яз|контакт|форм/,'contact.html','#f','Форма звернення'],
[/дит|діт|молод/,'directions.html','#children-youth','Захист прав дітей та молоді'],
[/юрид|юрист|консульт|прав[оа]/,'directions.html','#legal','Юридичні консультації'],
[/суспільств|громад/,'directions.html','#civil-society','Громадянське суспільство'],
[/напрям/,'directions.html','h1','Напрямки'],[/команд|голов|хто прац/,'team.html','h1','Команда'],
[/про[єе]кт|кейс/,'projects.html','h1','Проєкти та кейси'],[/партнер/,'partners.html','h1','Партнери'],
[/доєдна|вступ|член|волонт/,'join.html','h1','Доєднатись'],[/новин|поді/,'news.html','h1','Новини'],
[/увійти|вхід|кабінет|панел/,'panel.html','','Вхід для членів'],[/про вас|про спілк|хто ви|про нас/,'about.html','h1','Про нас']];
const page=p=>(p.split('/').pop()||'index').replace('.html','')||'index';
function show(sel){let t=null;try{t=document.querySelector(sel)}catch(e){}
  t=t||[...document.querySelectorAll('h1,h2,h3')].find(h=>h.textContent.includes(sel));if(!t)return;
  t=sel.startsWith('#')?t:t.closest('.card,.alert')||t;t.scrollIntoView({behavior:calm?'auto':'smooth',block:'center'});
  t.classList.add('ms-hit');setTimeout(()=>t.classList.remove('ms-hit'),3500)}
function go(url,sel){close();play(['point']);setTimeout(()=>{end();move_(url,sel)},900)}
function move_(url,sel){const u=new URL(url,location.href);
  if(page(u.pathname)===page(location.pathname))return show(sel);
  try{sessionStorage.setItem('ms-go',sel)}catch(e){}
  const a=el('a','');a.href=u.href;document.body.appendChild(a);a.click()} /* портал обробляє mascot.js */
try{const s=sessionStorage.getItem('ms-go');sessionStorage.removeItem('ms-go');if(s)setTimeout(()=>show(s),1400)}catch(e){}
/* ---------- чат ---------- */
function add(role,text,btn){const l=bub.querySelector('.log'),p=el('p',role==='user'?'me':'');p.textContent=text;l.appendChild(p);
  if(btn){const q=el('span','q'),b=el('button','');b.type='button';b.textContent=btn[3]+': перейти';b.onclick=()=>go(btn[1],btn[2]);q.appendChild(b);l.appendChild(q)}
  l.scrollTop=1e6;place()}
async function ask(text){add('user',text);const s=text.toLowerCase();
  if(/щедрик|піаніно|зіграй/.test(s)){close();return piano()}
  if(/насиль|б[’'ʼ]ють|мене б|погрож|небезпек|самогуб|не хочу жити/.test(s))return add('assistant','Якщо комусь загрожує небезпека зараз, телефонуйте 112. Дитяча гаряча лінія: 116 111. Ви не самі.',IDX[0]);
  const f=IDX.find(i=>i[0].test(s));
  if(f&&s.split(/\s+/).length<5)return add('assistant','Ось що я знайшов.',f);
  log.push({role:'user',content:text});const box=bub;play(['think',0]);
  try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:log.slice(-6)})});
    if(!r.ok)throw 0;let t=(await r.json()).text;const g=t.match(/\[\[go:(\w+)\]\]/);t=t.replace(/\[\[.*?\]\]/g,'').trim();
    log.push({role:'assistant',content:t});if(bub!==box)return;
    play(['talk',3]);add('assistant',t,g&&IDX.find(i=>page(i[1].split('?')[0])===g[1]))}
  catch(e){end();if(bub===box)add('assistant',f?'Ось що я знайшов.':'Зараз не можу відповісти. Напишіть нам через форму.',f||IDX[3])}}
function chat(){close();window.csiHold=true;bub=el('div','mb','<div class="log" aria-live="polite"></div><div class="q"></div><form><input aria-label="Ваше запитання" placeholder="Що шукаєте?" maxlength="600"><button class="btn sm">OK</button></form><small>Відповідає ШІ, може помилятися. Не пишіть особистих даних.</small> <span class="q"><button type="button" data-x>Закрити</button></span>');
  bub.dataset.chat=1;document.body.appendChild(bub);log=[];
  ['Як звернутися?','Юридична консультація','Зіграй Щедрика'].forEach(t=>{const b=el('button','');b.type='button';b.textContent=t;b.onclick=()=>ask(t);bub.querySelector('div.q').appendChild(b)});
  const f=bub.querySelector('form'),i=f.querySelector('input');f.onsubmit=e=>{e.preventDefault();const t=i.value.trim();if(t){i.value='';ask(t)}};
  bub.querySelector('[data-x]').onclick=close;add('assistant','Привіт! Допомогти щось знайти?');play(['listen'])}
fab.onclick=chat;addEventListener('keydown',e=>{if(e.key==='Escape'){close();if(pn)pn.kill()}});
/* ---------- анімації з відео ---------- */
const CL={wave:[0,12],pat:[12,9],tickle:[21,10],hug:[31,13],dizzy:[44,12],surprise:[56,6],lift:[62,6],held:[68,6],down:[74,6],yawn:[80,8],sleep:[88,12],listen:[100,6],talk:[106,8],think:[114,11],point:[125,11]};
const load=src=>{const i=new Image();i.src=src;return i};
const acts=load('assets/mascot-actions.webp'),pia=load('assets/mascot-piano.webp');
const fx=document.createElement('canvas');fx.className='mx';fx.width=fx.height=300;
let run=0,pn=null;
function end(){run++;fx.remove();if(!pn){c.style.opacity='';if(!(bub&&bub.dataset.chat)&&!hit.matches(':hover'))window.csiHold=false}}
/* черга кліпів: [назва, повторів]; 0 = повторювати, доки не перервуть */
function play(...q){if(pn||!shown()||!acts.complete||(calm&&q[0][0]!=='listen'))return;
  const id=++run,g=fx.getContext('2d');window.csiHold=true;
  let n=0,k=0,rep=0,t0=0;
  (function step(t){if(id!==run)return;requestAnimationFrame(step);if(t-t0<83)return;t0=t||0;
    const[name,times=1]=q[n],[a,len]=CL[name],i=a+k;
    if(!fx.isConnected){document.body.appendChild(fx);c.style.opacity=0}
    Object.assign(fx.style,{left:c.style.left,top:c.style.top,width:c.style.width,height:c.style.height});
    g.clearRect(0,0,300,300);g.drawImage(acts,i%10*300,Math.floor(i/10)*300,300,300,0,0,300,300);
    if(++k>=len){k=0;if(times&&++rep>=times){rep=0;if(++n>=q.length)end()}}})(performance.now())}
const act=(name,text,times=1)=>{if(pn)return;play([name,times]);if(text)say(text)};
/* ---------- піаніно поруч із маскотом + «Щедрик» ---------- */
let ac,audio,loop;
function hush(){clearTimeout(loop);if(ac){ac.close();ac=null}if(audio)audio.pause()}
function tone(f,at,d,v){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;
  g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(v,at+.02);g.gain.exponentialRampToValueAtTime(.001,at+d*1.6);
  o.connect(g).connect(ac.destination);o.start(at);o.stop(at+d*1.7)}
function synth(bar=0){if(!ac)return;const e=.19,t=ac.currentTime+.05;
  [[466,0,2],[440,2,1],[466,3,1],[392,4,2]].forEach(([f,x,d])=>tone(f,t+x*e,d*e,.16));
  if(bar>3)tone([196,175,156,147][bar%4],t,6*e,.1);
  loop=setTimeout(()=>synth((bar+1)%20),6*e*1000)}
/* якщо є assets/shchedryk.mp3, грає він; інакше синтезований */
function sound(){hush();audio=audio||new Audio('assets/shchedryk.mp3');audio.loop=true;audio.currentTime=0;
  audio.play().catch(e=>{if(!pn||e.name==='AbortError')return;ac=new AudioContext();ac.resume();synth()})}
function piano(){if(pn||!pia.complete)return;close();end();window.csiHold=true;
  if(!shown()){say('Гортайте туди, де я сиджу, і я зіграю.');window.csiHold=false;return}
  const S=parseFloat(c.style.width),L=parseFloat(c.style.left),T=parseFloat(c.style.top);
  let x=L+S*.226,w=S*1.237;const flip=x+w>document.documentElement.clientWidth;
  if(flip)x=Math.max(0,2*(L+S*.45)-x-w);
  const cv=document.createElement('canvas');cv.className='mx';cv.width=498;cv.height=604;
  Object.assign(cv.style,{left:x+'px',top:T-S*.377+'px',width:w+'px',height:S*1.5+'px',transform:flip?'scaleX(-1)':''});
  const bar=el('div','pn-b','<button type="button">Вимкнути музику</button><button type="button">Прибрати піаніно</button>');
  bar.style.left=Math.max(4,Math.min(x,document.documentElement.clientWidth-300))+'px';bar.style.top=T+S*1.14+'px';
  document.body.append(cv,bar);c.style.opacity=0;
  const g=cv.getContext('2d'),me=pn={out:false};let k=0,t0=0,muted=false,on=false;
  const[a,b]=bar.querySelectorAll('button');
  a.onclick=()=>{muted=!muted;muted?hush():sound();a.textContent=muted?'Увімкнути музику':'Вимкнути музику'};
  b.onclick=()=>{hush();me.out=true;k=21};
  me.kill=()=>{hush();cv.remove();bar.remove();pn=null;end()};
  (function step(t){if(pn!==me)return;requestAnimationFrame(step);if(t-t0<83)return;t0=t||0;
    g.clearRect(0,0,498,604);g.drawImage(pia,k%5*498,Math.floor(k/5)*604,498,604,0,0,498,604);k++;
    if(k===12&&!on&&!muted){on=true;sound()}
    if(me.out){if(k>24)me.kill()}else if(k>20)k=12})(performance.now())}
addEventListener('resize',()=>pn&&pn.kill());
/* ---------- взаємодії мишкою ---------- */
let down,long,hoverT,idleT,clicks=0,clickT,asleep=false,ang=null,turn=0,rubs=0,dir=0,rubT=0;
hit.onpointerenter=()=>{window.csiHold=true;hoverT=setTimeout(()=>act('wave','Натисніть на мене, я допоможу.'),1500)};
hit.onpointerleave=()=>{clearTimeout(hoverT);ang=null;turn=rubs=0;if(!pn&&!fx.isConnected&&!(bub&&bub.dataset.chat))window.csiHold=false};
hit.onpointerdown=e=>{if(e.button===1){e.preventDefault();return act('surprise')}if(e.button)return;
  clearTimeout(hoverT);down={x:e.clientX,y:e.clientY,t:performance.now()};hit.setPointerCapture(e.pointerId);
  long=setTimeout(()=>{down=null;act('hug','Обійми! Дякую.')},700)};
hit.onpointermove=e=>{
  if(down){const dx=e.clientX-down.x,dy=e.clientY-down.y;
    if(!down.drag&&Math.hypot(dx,dy)>15){down.drag=true;clearTimeout(long);play(['lift'],['held',0])}
    if(down.drag)c.style.translate=fx.style.translate=dx+'px '+dy+'px';return}
  const r=hit.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,now=performance.now();
  if(fx.isConnected||pn)return;
  const a=Math.atan2(y-r.height/2,x-r.width/2);if(ang!==null)turn+=Math.atan2(Math.sin(a-ang),Math.cos(a-ang));ang=a;
  const d=Math.sign(e.movementX);if(now-rubT>600)rubs=0;if(d&&d!==dir){dir=d;rubs++;rubT=now}
  if(Math.abs(turn)>11){turn=0;clearTimeout(hoverT);act('dizzy','Голова обертом!')}
  else if(rubs>4){rubs=0;clearTimeout(hoverT);y<r.height*.45?act('pat','Приємно.'):y>r.height*.65?act('tickle','Лоскотно!'):act('surprise','Ой!')}};
hit.onpointerup=e=>{clearTimeout(long);if(!down)return;const d=down;down=null;
  if(d.drag){const from=c.style.translate;c.style.translate=fx.style.translate='';
    const move=[{translate:from},{translate:'0 0'}],o={duration:500,easing:'ease-in-out'};c.animate(move,o);fx.animate(move,o);play(['down']);return}
  if(e.shiftKey)return act('think','Дайте подумати…');
  if(e.ctrlKey||e.altKey)return act('point','Погляньте на ці розділи.');
  clicks++;clearTimeout(clickT);if(clicks===5){clicks=0;return piano()}
  clickT=setTimeout(()=>{const n=clicks;clicks=0;n===1?chat():n===2?act('wave','Привіт!'):n===3?act('tickle','Ха-ха!'):act('dizzy','Ще один клік, і я заграю.')},320)};
hit.onpointercancel=()=>{clearTimeout(long);down=null;c.style.translate='';end()};
hit.oncontextmenu=e=>{e.preventDefault();piano()};
hit.addEventListener('wheel',e=>{if(!fx.isConnected)act(e.deltaY>0?'think':'surprise')},{passive:true});
addEventListener('pointermove',()=>{clearTimeout(idleT);if(asleep){asleep=false;act('surprise','Я не спав!')}
  idleT=setTimeout(()=>{if(shown()&&!bub&&!pn){asleep=true;play(['yawn'],['sleep',0])}},60000)},{passive:true});
hit.onclick=e=>{if(!e.detail)chat()}; /* клавіатура */
hit.oncontextmenu=e=>{e.preventDefault();chat();ask('Зіграй Щедрика')};
hit.addEventListener('wheel',e=>act(e.deltaY>0?'squash':'big',e.deltaY>0?'Гортаємо вниз.':'Гортаємо вгору.'),{passive:true});
addEventListener('pointermove',()=>{clearTimeout(idleT);if(asleep){asleep=false;act('hop','Я не спав! Майже.',true)}idleT=setTimeout(()=>{if(shown()&&!bub&&!pn){asleep=true;say('Хр-р… z-z-z',4000)}},60000)},{passive:true});
})();
