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
.pno{position:fixed;left:50%;bottom:0;width:min(340px,92vw);transform:translateX(-50%);z-index:55;text-align:center}
.pno svg{display:block;width:100%;overflow:visible}.pno .k.on{fill:#ff4d6d}
.pn-b{position:absolute;top:-34px;left:0;right:0}`));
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
function close(){clearTimeout(sayT);if(bub)bub.remove();bub=null;window.csiHold=false}
function say(t,ms=2600){if(bub&&bub.dataset.chat)return;close();bub=el('div','mb');bub.setAttribute('role','status');bub.textContent=t;document.body.appendChild(bub);place();sayT=setTimeout(close,ms)}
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
function go(url,sel){close();const u=new URL(url,location.href);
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
  log.push({role:'user',content:text});const box=bub;
  try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:log.slice(-6)})});
    if(!r.ok)throw 0;let t=(await r.json()).text;const g=t.match(/\[\[go:(\w+)\]\]/);t=t.replace(/\[\[.*?\]\]/g,'').trim();
    log.push({role:'assistant',content:t});if(bub!==box)return;
    add('assistant',t,g&&IDX.find(i=>page(i[1].split('?')[0])===g[1]))}
  catch(e){if(bub===box)add('assistant',f?'Ось що я знайшов.':'Зараз не можу відповісти. Напишіть нам через форму.',f||IDX[3])}}
function chat(){close();window.csiHold=true;bub=el('div','mb','<div class="log" aria-live="polite"></div><div class="q"></div><form><input aria-label="Ваше запитання" placeholder="Що шукаєте?" maxlength="600"><button class="btn sm">OK</button></form><small>Відповідає ШІ, може помилятися. Не пишіть особистих даних.</small> <span class="q"><button type="button" data-x>Закрити</button></span>');
  bub.dataset.chat=1;document.body.appendChild(bub);log=[];
  ['Як звернутися?','Юридична консультація','Зіграй Щедрика'].forEach(t=>{const b=el('button','');b.type='button';b.textContent=t;b.onclick=()=>ask(t);bub.querySelector('div.q').appendChild(b)});
  const f=bub.querySelector('form'),i=f.querySelector('input');f.onsubmit=e=>{e.preventDefault();const t=i.value.trim();if(t){i.value='';ask(t)}};
  bub.querySelector('[data-x]').onclick=close;add('assistant','Привіт! Допомогти щось знайти?')}
fab.onclick=chat;addEventListener('keydown',e=>{if(e.key==='Escape'){close();stop()}});
/* ---------- Щедрик (М. Леонтович), синтез звуку ---------- */
let ac,pn,loop,timers=[];
function stop(mute){clearTimeout(loop);timers.forEach(clearTimeout);timers=[];if(ac){ac.close();ac=null}if(!mute&&pn){pn.remove();pn=null;c.style.opacity='';window.csiHold=false}}
function tone(f,at,d,v=.16){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;
  g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(v,at+.015);g.gain.exponentialRampToValueAtTime(.001,at+d*1.6);
  o.connect(g).connect(ac.destination);o.start(at);o.stop(at+d*1.7)}
function music(bar=0){if(!ac)return;const e=.19,t=ac.currentTime+.05;
  [[466,0,2,4],[440,2,1,3],[466,3,1,4],[392,4,2,2]].forEach(([f,s,d,k])=>{tone(f,t+s*e,d*e);
    timers.push(setTimeout(()=>{const key=pn&&pn.querySelectorAll('.k')[k+(bar%2)*3];if(key){key.classList.add('on');setTimeout(()=>key.classList.remove('on'),150)}},s*e*1000))});
  if(bar>3)tone([196,175,156,147][bar%4],t,6*e,.1);
  if(bar>11)tone([294,262,233,220][bar%4],t,6*e,.06);
  loop=setTimeout(()=>music(bar<19?bar+1:0),6*e*1000)}
function sound(play=true){ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume();if(play)music()}
function piano(){if(pn)return;close();window.csiHold=true;sound(false); /* звук дозволено лише в мить кліку */
  let keys='';for(let i=0;i<10;i++)keys+=`<rect class="k" x="${40+i*24}" y="78" width="23" height="28" fill="#fff" stroke="#2A0051"/>`;
  pn=el('div','pno',`<div class="pn-b"><button type="button">Вимкнути музику</button><button type="button">Закрити піаніно</button></div><svg viewBox="0 0 320 200" aria-hidden="true"><g class="p"><rect x="30" y="20" width="260" height="175" rx="10" fill="#2A0051"/><rect x="45" y="32" width="230" height="38" rx="6" fill="#4a1478"/>${keys}</g><g class="m"><path d="M128 185q0-62 32-62t32 62z" fill="#e8364f"/><g fill="#35104f"><circle cx="160" cy="100" r="30"/><circle cx="135" cy="92" r="15"/><circle cx="185" cy="92" r="15"/><circle cx="145" cy="74" r="15"/><circle cx="174" cy="73" r="16"/></g><rect x="125" y="178" width="70" height="12" rx="5" fill="#8700FF"/></g></svg>`);
  document.body.appendChild(pn);const [a,b]=pn.querySelectorAll('button');
  a.onclick=()=>{if(ac){stop(true);a.textContent='Увімкнути музику'}else{sound();a.textContent='Вимкнути музику'}};b.onclick=()=>stop();
  const p=pn.querySelector('.p'),m=pn.querySelector('.m');m.style.opacity=0;c.style.opacity=0;
  const start=()=>{if(ac&&pn)music()};
  if(calm){m.style.opacity=1;return start()}
  p.animate([{transform:'translateY(-110vh)'},{transform:'translateY(0)',offset:.8},{transform:'translateY(-14px)',offset:.9},{transform:'none'}],{duration:900,easing:'ease-in'}).onfinish=()=>{
    if(ac)tone(55,ac.currentTime,.3,.5);
    m.style.opacity=1;m.animate([{transform:'translateX(-200px)'},{transform:'translate(-100px,-14px)'},{transform:'none'}],{duration:1100}).onfinish=start}}
/* ---------- взаємодії мишкою ---------- */
const A={hop:[{translate:'0 0'},{translate:'0 -40px'},{translate:'0 0'}],spin:[{rotate:'0deg'},{rotate:'360deg'}],shake:[{translate:'0'},{translate:'-9px'},{translate:'9px'},{translate:'0'}],big:[{scale:1},{scale:1.2},{scale:1}],squash:[{scale:'1 1'},{scale:'1.2 .8'},{scale:'1 1'}],left:[{rotate:'0deg'},{rotate:'-18deg'},{rotate:'0deg'}],right:[{rotate:'0deg'},{rotate:'18deg'},{rotate:'0deg'}],flip:[{scale:'1 1'},{scale:'-1 1'},{scale:'1 1'}],fade:[{opacity:1},{opacity:.2},{opacity:1}]};
let last=0;
function act(anim,text,force){if(pn||(!force&&performance.now()-last<900))return;last=performance.now();if(!calm)c.animate(A[anim],{duration:600,easing:'ease-in-out'});say(text)}
let down,long,hoverT,clicks=0,clickT,path=[],turn=0,ang=null,flips=0,dir=0,idleT,asleep=false;
hit.onpointerenter=()=>{if(performance.now()-last>4000)act('big','О, привіт!');hoverT=setTimeout(()=>act('flip','Натисніть на мене — допоможу щось знайти.',true),2500)};
hit.onpointerleave=()=>{clearTimeout(hoverT);path=[];ang=null;turn=0;flips=0};
hit.onpointerdown=e=>{if(e.button===1){e.preventDefault();return act('fade','Тепер ви мене бачите… і знову бачите.',true)}if(e.button)return;
  clearTimeout(hoverT);down={x:e.clientX,y:e.clientY,t:performance.now()};hit.setPointerCapture(e.pointerId);
  long=setTimeout(()=>{down=null;act('squash','Обійми! Дякую.',true)},700)};
hit.onpointermove=e=>{if(down){const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.hypot(dx,dy)>12){clearTimeout(long);c.style.translate=dx+'px '+dy+'px'}return}
  const r=hit.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  const a=Math.atan2(y-r.height/2,x-r.width/2);if(ang!==null)turn+=Math.atan2(Math.sin(a-ang),Math.cos(a-ang));ang=a;
  const d=Math.sign(e.movementX);if(d&&d!==dir){flips++;dir=d;path.push(performance.now());path=path.filter(t=>performance.now()-t<900)}
  if(Math.abs(turn)>11){turn=0;act('spin','Аж голова паморочиться!')}
  else if(path.length>6){path=[];act('shake','Ой, не так швидко!')}
  else if(flips>4&&y<r.height*.4){flips=0;act('squash','Гладите по голові? Приємно.')}
  else if(flips>4&&y>r.height*.75){flips=0;act('hop','Лоскотно!')}
  else if(Math.hypot(e.movementX,e.movementY)>60)act('left','Ви кудись поспішаєте?')};
hit.onpointerup=e=>{clearTimeout(long);if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y,dist=Math.hypot(dx,dy),quick=performance.now()-down.t<260;down=null;
  if(dist>12){const from=c.style.translate;c.style.translate='';if(!calm)c.animate([{translate:from},{translate:'0 0'}],{duration:450,easing:'ease-out'});
    if(quick){Math.abs(dx)>Math.abs(dy)?act(dx>0?'right':'left',dx>0?'Летимо праворуч!':'Летимо ліворуч!',true):act(dy<0?'hop':'squash',dy<0?'Вище!':'Ой, присідаю.',true)}
    else act('shake',dist>200?'Далеко ж ви мене занесли!':'Повертаюся на місце.',true);return}
  if(e.shiftKey)return act('spin','Секретний кувирок!',true);
  clicks++;clearTimeout(clickT);
  if(clicks===5){clicks=0;return piano()}
  clickT=setTimeout(()=>{const n=clicks;clicks=0;n===1?chat():n===2?act('hop','Подвійний клік — подвійний стрибок!',true):act('spin','Ще трохи — і заграю.',true)},320)};
hit.onpointercancel=()=>{clearTimeout(long);down=null;c.style.translate=''};
hit.onclick=e=>{if(!e.detail)chat()}; /* клавіатура */
hit.oncontextmenu=e=>{e.preventDefault();chat();ask('Зіграй Щедрика')};
hit.addEventListener('wheel',e=>act(e.deltaY>0?'squash':'big',e.deltaY>0?'Гортаємо вниз.':'Гортаємо вгору.'),{passive:true});
addEventListener('pointermove',()=>{clearTimeout(idleT);if(asleep){asleep=false;act('hop','Я не спав! Майже.',true)}idleT=setTimeout(()=>{if(shown()&&!bub&&!pn){asleep=true;say('Хр-р… z-z-z',4000)}},60000)},{passive:true});
})();
