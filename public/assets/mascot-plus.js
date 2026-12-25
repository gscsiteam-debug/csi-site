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
.mx{position:absolute;pointer-events:none;z-index:15}.ms-piano{position:fixed;z-index:54;pointer-events:none}.mb.out{animation:pop .18s reverse forwards}
.pn-b{position:fixed;z-index:56;white-space:nowrap}.pn-b button{font:600 12px Montserrat,sans-serif;border:1px solid #8700FF;background:#fff;color:#2A0051;border-radius:99px;padding:6px 10px;margin:0 4px 0 0;cursor:pointer}
.mb{animation:pop .25s cubic-bezier(.3,1.6,.5,1);transform-origin:80% 100%}@keyframes pop{from{scale:.2;opacity:0}}`));
/* ---------- хмаринка ---------- */
let bub,sayT,log=[];
const hit=el('button','mh');hit.type='button';hit.setAttribute('aria-label','Поговорити з маскотом');document.body.appendChild(hit);
const fab=el('button','mf','?');fab.type='button';fab.setAttribute('aria-label','Допомога');document.body.appendChild(fab);
const shown=()=>c.isConnected&&c.style.visibility!=='hidden'&&c.getBoundingClientRect().bottom>60&&c.getBoundingClientRect().top<innerHeight-60;
function place(){if(!bub||bub.pos&&bub.pos.h===bub.offsetHeight&&bub.pos.y===scrollY)return;
  const r=c.getBoundingClientRect(),w=bub.offsetWidth,h=bub.offsetHeight,W=innerWidth,H=innerHeight,list=texts('h1,h2,h3,p,.btn');
  const cand=shown()?[[r.right-w,r.top-h],[r.right-w,r.bottom],[r.left-w,r.bottom-h],[r.right,r.bottom-h]]:[];cand.push([W-w-12,H-h-12],[12,H-h-12]);
  let best;for(const q of cand){const x=Math.max(12,Math.min(q[0],W-w-12)),y=Math.max(12,Math.min(q[1],H-h-12)),cost=over(x,y,w,h,list)+over(x,y,w,h,[r])*3;
    if(!best||cost<best.cost)best={x,y,cost}}
  bub.style.left=best.x+'px';bub.style.top=best.y+'px';bub.pos={h,y:scrollY}}
(function follow(){const r=c.getBoundingClientRect();
  Object.assign(hit.style,{display:shown()&&!pn?'block':'none',left:r.left+r.width*.25+'px',top:r.top+scrollY+r.height*.12+'px',width:r.width*.5+'px',height:r.height*.75+'px'});
  fab.style.display=shown()||bub?'none':'';place();requestAnimationFrame(follow)})();
function close(){clearTimeout(sayT);if(bub){const old=bub;old.classList.add('out');setTimeout(()=>old.remove(),180)}bub=null;window.csiHold=false;if(typeof end==='function'&&!pn)end()}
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
const CL={wave:[0,23],pat:[23,18],tickle:[41,20],hug:[61,26],dizzy:[87,24],surprise:[111,12],lift:[123,12],held:[135,12],down:[147,12],listen:[159,11],talk:[170,15],think:[185,22],point:[207,22]};
const load=src=>{const i=new Image();i.src=src;return i};
const acts=load('assets/mascot-actions.webp');
const fx=document.createElement('canvas');fx.className='mx';fx.width=fx.height=256;
let run=0,pn=null;
function end(){run++;fx.remove();if(!pn){c.style.opacity='';if(!(bub&&bub.dataset.chat)&&!hit.matches(':hover'))window.csiHold=false}}
/* черга кліпів: [назва, повторів]; 0 = повторювати, доки не перервуть */
function play(...q){if(pn||!shown()||!acts.complete||(calm&&q[0][0]!=='listen'))return;
  const id=++run,g=fx.getContext('2d');window.csiHold=true;
  let n=0,k=0,rep=0,t0=0;
  (function step(t){if(id!==run)return;requestAnimationFrame(step);if(t-t0<40)return;t0=t||0;
    const[name,times=1]=q[n],[a,len]=CL[name],i=a+k;
    if(!fx.isConnected){document.body.appendChild(fx);c.style.opacity=0}
    Object.assign(fx.style,{left:c.style.left,top:c.style.top,width:c.style.width,height:c.style.height});
    g.clearRect(0,0,256,256);g.drawImage(acts,i%16*256,Math.floor(i/16)*256,256,256,0,0,256,256);
    if(++k>=len){k=0;if(times&&++rep>=times){rep=0;if(++n>=q.length)end()}}})(performance.now())}
const act=(name,text,times=1)=>{if(pn)return;play([name,times]);if(text)say(text)};
/* ---------- піаніно у верхньому куточку + «Щедрик» ---------- */
const V={w:626,h:406,sit:[36,170,159,393]},BAR=2.786,IN_AT=5.214; /* 130 уд/хв, 3/4: два такти */
const vid=n=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='none';v.src='assets/piano-'+n+'.mp4';return v};
let clips,audio;
function gl(cv){const g=cv.getContext('webgl',{premultipliedAlpha:true});if(!g)return null;
  const sh=(t,src)=>{const o=g.createShader(t);g.shaderSource(o,src);g.compileShader(o);return o},p=g.createProgram();
  g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x+1.,1.-a.y)/2.;gl_Position=vec4(a,0,1);}'));
  g.attachShader(p,sh(g.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;uniform sampler2D s;void main(){float a=texture2D(s,vec2(u.x,.5+u.y*.5)).r;gl_FragColor=vec4(min(texture2D(s,vec2(u.x,u.y*.5)).rgb,vec3(a)),a);}'));
  g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
  g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindTexture(g.TEXTURE_2D,g.createTexture());
  [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR]].forEach(q=>g.texParameteri(g.TEXTURE_2D,...q));
  return v=>{g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,v);g.drawArrays(g.TRIANGLE_STRIP,0,4)}}
/* прямокутники тексту на екрані */
function texts(q){const out=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),r=document.createRange();
  for(let n;n=w.nextNode();){const e=n.parentElement;if(!n.data.trim()||!e.closest(q)||e.closest('.mb,.pn-b,script,style,header'))continue;
    r.selectNodeContents(n);for(const b of r.getClientRects())if(b.width&&b.bottom>0&&b.top<innerHeight)out.push(b)}return out}
const over=(x,y,w,h,list)=>list.reduce((s,b)=>s+Math.max(0,Math.min(x+w,b.right)-Math.max(x,b.left))*Math.max(0,Math.min(y+h,b.bottom)-Math.max(y,b.top)),0);
/* найбільша вільна сцена у верхньому куточку */
function spot(S){const W=document.documentElement.clientWidth,top=(document.querySelector('header')||{}).offsetHeight||0,list=texts('body');let best;
  const k0=Math.min(S*.8/(V.sit[3]-V.sit[1]),(W-16)/V.w,(innerHeight-top-60)/V.h);
  for(const f of[1,.82,.66,.52])for(const x of[W-V.w*k0*f-8,8]){const k=k0*f,w=V.w*k,h=V.h*k,cost=over(x,top+4,w,h,list);
    if(!best||cost<best.cost)best={x,y:top+4,k,w,h,cost};if(!cost)return best}return best}
/* перестрибує з місця на місце (кадри стрибка зі старого спрайта) */
const sprite=load('assets/mascot.webp');
function hopTo(a,b,done){const j=document.createElement('canvas');j.width=j.height=360;j.style.cssText='position:fixed;z-index:55;pointer-events:none';
  document.body.appendChild(j);const g=j.getContext('2d'),t0=performance.now();
  (function f(t){const k=Math.min(1,Math.max(0,(t-t0)/1100)),m=Math.min(1,Math.max(0,(k-.15)/.7)),e=m*m*(3-2*m),i=59+Math.min(28,Math.floor(k*29)),s=a.s+(b.s-a.s)*e;
    g.clearRect(0,0,360,360);g.drawImage(sprite,i%10*360,Math.floor(i/10)*360,360,360,0,0,360,360);
    Object.assign(j.style,{left:a.x+(b.x-a.x)*e+'px',top:a.y+(b.y-a.y)*e-Math.sin(Math.PI*m)*60+'px',width:s+'px',height:s+'px'});
    if(k<1)requestAnimationFrame(f);else{j.remove();done()}})(t0)}
function hush(){if(audio)audio.pause()}
function piano(){if(pn)return;close();end();
  const cv=el('canvas','ms-piano');cv.width=V.w;cv.height=V.h;const draw=gl(cv);if(!draw)return say('Ваш браузер не показує цю сценку.');
  clips=clips||{in:vid('in'),play:vid('play'),out:vid('out')};Object.values(clips).forEach(v=>{v.preload='auto';v.load()});clips.play.loop=true;
  audio=audio||new Audio('assets/shchedryk.mp3');audio.loop=true;audio.volume=.18;audio.muted=true;audio.play().catch(()=>{}); /* дозвіл на звук беремо в мить кліку */
  window.csiHold=true;const seen=shown(),r=c.getBoundingClientRect(),S=parseFloat(c.style.width)||200,p=spot(S);
  /* квадрат старого спрайта, який точно накриває перший кадр відео */
  const s2=(V.sit[3]-V.sit[1])*p.k/.802,home={x:p.x+V.sit[0]*p.k-.233*s2,y:p.y+V.sit[1]*p.k-.077*s2,s:s2},from=seen?{x:r.left,y:r.top,s:S}:{x:home.x,y:-s2,s:s2};
  Object.assign(cv.style,{left:p.x+'px',top:p.y+'px',width:p.w+'px',height:p.h+'px'});
  const bar=el('div','pn-b','<button type="button">Вимкнути музику</button><button type="button">Прибрати піаніно</button>');
  bar.style.right='12px';bar.style.bottom='12px';
  c.style.opacity=0;let cur,music=false,muted=false,leaving=false;const me=pn={};
  const run=v=>{cur=v;v.currentTime=0;v.play().catch(()=>me.kill())};
  me.kill=()=>{hush();Object.values(clips).forEach(v=>{v.pause();v.onended=null});cv.remove();bar.remove();pn=null;end()};
  hopTo(from,home,()=>{if(pn!==me)return;document.body.append(cv,bar);run(clips.in);
    clips.in.onended=()=>!leaving&&run(clips.play);
    clips.out.onended=()=>{cv.remove();bar.remove();const back=c.getBoundingClientRect();hopTo(home,seen?{x:back.left,y:back.top,s:S}:{x:home.x,y:-s2,s:s2},()=>pn===me&&me.kill())};
    (function f(){if(pn!==me)return;requestAnimationFrame(f);
      if(!music&&!leaving&&(cur===clips.play||cur.currentTime>=IN_AT)){music=true;audio.currentTime=0;audio.muted=muted;audio.play().catch(()=>{})}
      if(cur===clips.play&&music&&!muted){let d=((audio.currentTime%BAR)-cur.currentTime+BAR*1.5)%BAR-BAR/2;cur.playbackRate=Math.max(.9,Math.min(1.1,1+d*.6))}
      if(cur.readyState>1)draw(cur)})()});
  const[a,b]=bar.querySelectorAll('button');
  a.onclick=()=>{muted=!muted;audio.muted=muted;a.textContent=muted?'Увімкнути музику':'Вимкнути музику'};
  b.onclick=()=>{if(leaving||!cur)return;leaving=true;hush();cur.pause();bar.remove();run(clips.out)}}
addEventListener('resize',()=>pn&&pn.kill&&pn.kill());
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

hit.onclick=e=>{if(!e.detail)chat()}; /* клавіатура */
hit.oncontextmenu=e=>{e.preventDefault();chat();ask('Зіграй Щедрика')};
hit.addEventListener('wheel',e=>act(e.deltaY>0?'squash':'big',e.deltaY>0?'Гортаємо вниз.':'Гортаємо вгору.'),{passive:true});
addEventListener('pointermove',()=>{clearTimeout(idleT);if(asleep){asleep=false;act('hop','Я не спав! Майже.',true)}idleT=setTimeout(()=>{if(shown()&&!bub&&!pn){asleep=true;say('Хр-р… z-z-z',4000)}},60000)},{passive:true});
})();
