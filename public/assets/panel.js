/* Панель для членів Спілки (ГС «ЦСІ»). Працює на Supabase: вхід за поштою та паролем, права доступу задає таблиця members. */
(function(){
'use strict';
const C=window.CSI||{};
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fd=d=>d?new Date(d).toLocaleString('uk-UA',{dateStyle:'medium',timeStyle:'short'}):'—';
const fday=d=>d?new Date(d).toLocaleDateString('uk-UA',{day:'numeric',month:'long',year:'numeric'}):'';
const app=$('#app');
const PERMS={site:'Редагування сайту',news:'Новини та кейси',docs:'Матеріали й шаблони',users:'Учасники та доступи',inbox:'Приймання заяв'};
const STAT={new:'Нова',viewed:'Переглянуто',accepted:'Прийнято',needs_fix:'Потребує доопрацювання',rejected:'Відхилено'};
const PRESETS={head:{label:'Голова / Генеральний секретар (повний доступ)',level:'body',perms:['site','news','docs','users','inbox']},
  body:{label:'Керівний або контрольний орган',level:'body',perms:['inbox']},
  member:{label:'Звичайний член Спілки',level:'member',perms:[]}};
const FILE_OK=['pdf','doc','docx','odt','xls','xlsx','jpg','jpeg','png'];
let sb,ME=null,UID=null,EMAIL='';

function toast(t,bad){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';document.body.appendChild(e)}
  e.textContent=t;e.className=bad?'bad show':'show';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',4200)}
const fail=e=>{console.error(e);toast((e&&e.message)?e.message:'Сталася помилка. Спробуйте ще раз.',true)};
const ext=n=>(n.split('.').pop()||'').toLowerCase();
const uuid=()=>crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2);

if(!C.SUPABASE_URL||!C.SUPABASE_ANON_KEY||!window.supabase){
  app.innerHTML='<div class="pcard"><h2>Панель ще не підключена</h2><p>У файлі <code>config.js</code> потрібно вказати адресу проєкту Supabase та публічний ключ.</p></div>';return}
sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});

/* ============ вхід ============ */
function loginView(){
  app.innerHTML='<div class="pcard lg"><h2 id="lt">Вхід для членів Спілки</h2><form id="f1">'+
  '<div id="rn" hidden><label for="nm">Прізвище, ім’я, по батькові</label><input id="nm" autocomplete="name"></div>'+
  '<label for="em">Електронна пошта</label><input id="em" type="email" required autocomplete="username">'+
  '<label for="pw">Пароль</label><input id="pw" type="password" required autocomplete="current-password">'+
  '<div id="r2" hidden><label for="pw2">Повторіть пароль</label><input id="pw2" type="password" autocomplete="new-password"></div>'+
  '<p><button class="btn" type="submit" id="go">Увійти</button> <button class="btn l dk" type="button" id="sw">Реєстрація</button></p></form>'+
  '<p class="mut">Забули пароль? Зверніться до адміністратора.</p><p id="lmsg" class="err" role="status"></p></div>';
  let reg=false;
  $('#sw').onclick=()=>{reg=!reg;$('#rn').hidden=$('#r2').hidden=!reg;$('#nm').required=$('#pw2').required=reg;
    $('#pw').minLength=reg?8:0;$('#pw').autocomplete=reg?'new-password':'current-password';$('#lmsg').textContent='';
    $('#lt').textContent=reg?'Реєстрація':'Вхід для членів Спілки';$('#go').textContent=reg?'Зареєструватися':'Увійти';$('#sw').textContent=reg?'Вже маю пароль':'Реєстрація'};
  $('#f1').onsubmit=async e=>{e.preventDefault();const m=$('#lmsg'),email=$('#em').value.trim().toLowerCase(),password=$('#pw').value;m.textContent='';
    if(reg&&password!==$('#pw2').value){m.textContent='Паролі не збігаються.';return}
    $('#go').disabled=true;
    try{const {data,error}=reg?await sb.auth.signUp({email,password,options:{data:{full_name:$('#nm').value.trim()}}}):await sb.auth.signInWithPassword({email,password});
      if(error)throw error;
      if(!data.session){m.textContent='Вхід ще не ввімкнено. Зверніться до адміністратора.';return}
      await boot()
    }catch(x){console.error(x);m.textContent=!reg?'Невірна пошта або пароль.':/already registered/i.test(x.message)?'Ця адреса вже зареєстрована.':/database error|not_listed/i.test(x.message)?'Цю пошту не внесено до реєстру. Зверніться до Голови Спілки.':'Не вдалося зареєструватися: '+x.message}
    finally{const b=$('#go');if(b)b.disabled=false}}}

async function boot(){
  const {data:{session}}=await sb.auth.getSession();
  if(!session){loginView();return}
  UID=session.user.id;EMAIL=(session.user.email||'').toLowerCase();
  const {data,error}=await sb.from('members').select('*').eq('email',EMAIL).maybeSingle();
  if(error||!data||!data.active){
    app.innerHTML='<div class="pcard lg"><h2>Доступ ще не відкрито</h2><p>Адреса '+esc(EMAIL)+' очікує на підтвердження або доступ вимкнено. Зверніться до Голови Спілки.</p><p><button class="btn" id="so">Вийти</button></p></div>';
    $('#so').onclick=async()=>{await sb.auth.signOut();loginView()};return}
  ME=data;sb.rpc('touch_login').then(()=>{},()=>{});
  if(new URLSearchParams(location.search).get('next')==='edit'&&ME.perms.includes('site')){location.replace('index.html?edit=1');return}
  shell()}

/* ============ каркас ============ */
const has=p=>ME.perms.includes(p);
let badge=0;
async function shell(){
  {const {count}=await sb.from('submissions').select('id',{count:'exact',head:true}).eq('to_email',EMAIL).eq('status','new');badge=count||0}
  const T=[['docs','Матеріали'],['apply','Заяви']];
  T.push(['inbox','Вхідні'+(badge?' <i class="bdg">'+badge+'</i>':'')],['out','Вихідні']);
  if(has('docs'))T.push(['mdocs','Керування матеріалами']);
  if(has('news'))T.push(['news','Новини та кейси']);
  if(has('site'))T.push(['site','Сайт']);
  if(has('users'))T.push(['users','Учасники та доступи']);
  if(has('inbox')){const {count}=await sb.from('requests').select('id',{count:'exact',head:true}).eq('status','new');T.splice(2,0,['req','Заявки з сайту'+(count?' <i class="bdg">'+count+'</i>':'')])}
  if(has('inbox')){const {count}=await sb.from('child_appeals').select('id',{count:'exact',head:true}).eq('status','new');T.splice(2,0,['ap','Звернення дітей'+(count?' <i class="bdg">'+count+'</i>':'')])}
  app.innerHTML='<div class="ptop"><div><b>'+esc(ME.full_name||EMAIL)+'</b><span>'+esc(ME.position||(ME.level==='body'?'Орган Спілки':'Член Спілки'))+'</span></div><div class="pta"><a class="btn l dk" href="index.html">На сайт</a><button class="btn l dk" id="so" type="button">Вийти</button></div></div>'+
  '<nav class="ptabs" id="tabs">'+T.map(t=>'<a href="#'+t[0]+'" data-t="'+t[0]+'">'+t[1]+'</a>').join('')+'</nav><div id="view"></div>';
  $('#so').onclick=async()=>{await sb.auth.signOut();location.hash='';ME=null;loginView()};
  window.onhashchange=route;route()}
const VIEWS={};let VIEWS_OUT;VIEWS.out=v=>VIEWS_OUT(v);
function route(){const t=(location.hash||'#docs').slice(1);const ok=$$('#tabs a').map(a=>a.dataset.t);const k=ok.includes(t)?t:'docs';
  $$('#tabs a').forEach(a=>a.classList.toggle('on',a.dataset.t===k));const v=$('#view');v.innerHTML='<p class="mut">Завантаження…</p>';VIEWS[k](v).catch(fail)}

function modal(title,html,wide){const m=document.createElement('div');m.className='mdl';m.innerHTML='<div class="mbx'+(wide?' wide':'')+'" role="dialog" aria-modal="true"><div class="mh"><h3>'+esc(title)+'</h3><button type="button" class="mx" aria-label="Закрити">×</button></div><div class="mb">'+html+'</div></div>';
  document.body.appendChild(m);document.body.classList.add('nos');const close=()=>{m.remove();document.body.classList.remove('nos');if(m.onclose)m.onclose()};
  $('.mx',m).onclick=close;m.addEventListener('mousedown',e=>{if(e.target===m&&!m.noBackdrop)close()});m.close=close;return m}
async function sign(bucket,path,name){const {data,error}=await sb.storage.from(bucket).createSignedUrl(path,120,{download:name||true});if(error)throw error;location.assign(data.signedUrl)}
const san=h=>window.DOMPurify?DOMPurify.sanitize(h,{FORBID_TAGS:['style','form','input','iframe','object','embed','script','link','meta'],FORBID_ATTR:['style','onerror','onload','onclick']}):esc(h);

/* ============ МАТЕРІАЛИ (лише перегляд) ============ */
VIEWS.docs=async v=>{
  const {data,error}=await sb.from('documents').select('id,title,category,audience,updated_at').eq('published',true).order('category').order('sort').order('title');if(error)throw error;
  if(!data.length){v.innerHTML='<div class="pcard"><h2>Матеріали</h2><p class="mut">Поки що немає матеріалів для ознайомлення.</p></div>';return}
  const g={};data.forEach(d=>(g[d.category]=g[d.category]||[]).push(d));
  v.innerHTML='<div class="pcard"><h2>Матеріали для ознайомлення</h2><p class="mut">Положення та політики Спілки доступні лише для перегляду на цій сторінці: копіювання, друк і збереження вимкнено, а на тексті відображається Ваша адреса та час перегляду.</p></div>'+
  Object.keys(g).map(c=>'<div class="pcard"><h3>'+esc(c)+'</h3><div class="dl2">'+g[c].map(d=>'<button class="dli" data-id="'+d.id+'" type="button"><b>'+esc(d.title)+'</b><span>Оновлено '+esc(fday(d.updated_at))+(d.audience==='body'?' · для органів Спілки':'')+'</span></button>').join('')+'</div></div>').join('');
  $$('.dli',v).forEach(b=>b.onclick=()=>openDoc(b.dataset.id,$('b',b).textContent))};

function wmURL(t){const c=document.createElement('canvas');c.width=420;c.height=240;const x=c.getContext('2d');x.translate(210,120);x.rotate(-Math.PI/7);x.font='600 15px Montserrat,Arial,sans-serif';x.fillStyle='rgba(70,0,120,.14)';x.textAlign='center';x.fillText(t,0,0);return c.toDataURL()}
async function openDoc(id,title){
  const {data,error}=await sb.from('documents').select('title,body_html').eq('id',id).single();if(error){fail(error);return}
  sb.from('doc_views').insert({doc_id:id,email:EMAIL}).then(()=>{},()=>{});
  const m=modal(data.title,'<div class="prot" id="prot"><div class="pbody">'+san(data.body_html)+'</div><div class="wmk"></div><div class="hidmsg">Вміст прихований, поки вікно неактивне. Поверніться до цієї вкладки, щоб продовжити читання.</div></div>',true);
  m.noBackdrop=true;const root=$('#prot',m);
  $('.wmk',m).style.backgroundImage='url('+wmURL(EMAIL+' · '+new Date().toLocaleString('uk-UA'))+')';
  const stop=e=>{e.preventDefault();e.stopPropagation()};
  ['contextmenu','copy','cut','dragstart','selectstart','mousedown'].forEach(ev=>root.addEventListener(ev,e=>{if(ev==='mousedown'&&e.button===0)return;stop(e)}));
  const hide=on=>root.classList.toggle('hid',on);
  const key=e=>{const k=(e.key||'').toLowerCase();
    if(((e.ctrlKey||e.metaKey)&&['c','x','s','p','a','u'].includes(k))||k==='printscreen'||(e.shiftKey&&e.metaKey&&['3','4','5','s'].includes(k))||(e.metaKey&&e.shiftKey)){
      stop(e);hide(true);try{navigator.clipboard.writeText(' ')}catch(_){}
      if(k==='printscreen'||e.metaKey)setTimeout(()=>hide(!document.hasFocus()||document.hidden),1500)}};
  const vis=()=>hide(document.hidden||!document.hasFocus());
  const bp=()=>hide(true);const bl=()=>hide(true);
  document.addEventListener('keydown',key,true);document.addEventListener('keyup',key,true);
  window.addEventListener('blur',bl);window.addEventListener('focus',vis);document.addEventListener('visibilitychange',vis);window.addEventListener('beforeprint',bp);
  m.onclose=()=>{document.removeEventListener('keydown',key,true);document.removeEventListener('keyup',key,true);window.removeEventListener('blur',bl);window.removeEventListener('focus',vis);document.removeEventListener('visibilitychange',vis);window.removeEventListener('beforeprint',bp)}}

/* ============ ФОРМИ ДОКУМЕНТІВ ============ */
const lib=(src)=>new Promise((ok,no)=>{if($('script[src="'+src+'"]'))return ok();const x=document.createElement('script');x.src=src;x.onload=ok;x.onerror=()=>{x.remove();no(new Error('Не вдалося завантажити бібліотеку'))};document.head.appendChild(x)});
const RN={member:'Член Спілки',head:'Голова Спілки',secretary:'Генеральний секретар',auditor:'Внутрішній аудитор',ombudsman:'Уповноважений'};
const roleOf=p=>/^Голова Спілки/i.test(p||'')?'head':/^Генеральний секретар/i.test(p||'')?'secretary':/аудитор/i.test(p||'')?'auditor':/^Уповноважен/i.test(p||'')?'ombudsman':'member';
const BL=/«_*»\s*_{2,}\s*20_+(?:\s*(?:року|р\.))?|_{3,}|☐|\[[^\]\n]+\]/g;
const head=x=>(x.grif?'<div class="grif">'+esc(x.grif)+'</div>':'')+(x.reg_no?'<div>№ '+esc(x.reg_no)+' від '+esc(fday(x.created_at))+'</div>':'');
function sheet(text,fill){let title=0,top=true;
  return text.split('\n').filter(l=>l.trim()).map(l=>{l=l.trim();let c='';
    if(/^Додаток/.test(l))c='app';else if(top&&/^[А-ЯІЄЇ’]{4,}/.test(l)){c='ttl';title=2;top=false}else if(title>1&&l.length<110){c='ttl sm';title=0}else if(top&&l.length<90)c='to';else{title=0;top=false}
    return '<p class="'+c+'">'+fill(l)+'</p>'}).join('')}
function printDoc(x){const d=document.createElement('div');d.id='printdoc';d.className='paper';d.innerHTML=head(x)+sheet(x.body,esc);document.body.appendChild(d);document.body.classList.add('printing');
  window.addEventListener('afterprint',()=>{d.remove();document.body.classList.remove('printing')},{once:true});window.print()}
function fillForm(t,R){
  const me=roleOf(ME.position),can=t.roles.includes('member')||t.roles.includes(me),official=me!=='member';
  const to=R.filter(r=>t.to_roles.includes('member')||t.to_roles.includes(roleOf(r.position)));
  const opts=(list,sel)=>list.map(r=>'<option value="'+esc(r.email)+'"'+(sel===r.email?' selected':'')+'>'+esc(r.full_name||r.email)+(r.position?' — '+esc(r.position):'')+'</option>').join('');
  const def=!t.to_roles.includes('member')&&to.find(r=>roleOf(r.position)===t.to_roles[0]);
  const ap=R.filter(r=>['head','secretary','auditor'].includes(roleOf(r.position))),apDef=t.approver&&ap.find(r=>roleOf(r.position)===t.approver);
  let n=0;const field=l=>{let out='',last=0;l.replace(BL,(x,at)=>{out+=esc(l.slice(last,at));last=at+x.length;const i=n++;
      out+=x==='☐'?'<input type="checkbox" data-i="'+i+'">':x[0]==='«'?'<input type="date" data-i="'+i+'">':'<input data-i="'+i+'" size="'+Math.max(8,Math.min(40,x.length))+'"'+(x[0]==='['?' placeholder="'+esc(x.slice(1,-1))+'"':'')+'>';return x});return out+esc(l.slice(last))};
  const m=modal(t.title,'<div class="paper">'+sheet(t.body,field)+'</div>'+(can?'<div class="send">'+
    (official?'<label>Гриф<select id="gr"><option value="">Без грифа</option><option>Конфіденційно</option></select></label>':'')+
    '<label>Кому<select id="fr"><option value="">Оберіть одержувача</option>'+opts(to,def&&def.email)+'</select></label>'+
    (official||t.approver?'<label>На погодження<select id="ap"><option value="">Без погодження</option>'+opts(ap,apDef&&apDef.email)+'</select></label>':'')+
    '<button class="btn" id="fs" type="button">Відправити</button></div>':'<p class="note">Цей документ створює: '+t.roles.map(r=>RN[r]).join(', ')+'. Вам доступний лише перегляд.</p>'),true);
  m.noBackdrop=true;$('.mbx',m).classList.add('xl');if(!can)return;
  $$('.paper input[size]',m).forEach(i=>i.oninput=()=>i.size=Math.max(+i.getAttribute('size')||8,Math.min(70,i.value.length+1)));
  $('#fs',m).onclick=async()=>{const dest=$('#fr',m).value;if(!dest){toast('Оберіть одержувача.',true);return}
    const F=$$('.paper [data-i]',m);if(!F.some(x=>x.type==='checkbox'?x.checked:x.value.trim())){toast('Заповніть документ.',true);return}
    let i=0;const body=t.body.replace(BL,x=>{const el=F[i++];return x==='☐'?(el.checked?'☒':'☐'):x[0]==='«'?(el.value?new Date(el.value).toLocaleDateString('uk-UA'):x):(el.value.trim()||x)});
    const g=$('#gr',m),a=$('#ap',m);$('#fs',m).disabled=true;
    const r=await sb.from('submissions').insert({from_email:EMAIL,from_name:ME.full_name||'',to_email:dest,template_id:t.id,title:t.title.slice(0,300),body,grif:g?g.value:'',approver:a&&a.value||null,approval:a&&a.value?'pending':''});
    if(r.error){$('#fs',m).disabled=false;fail(r.error)}else{m.close();toast('Документ надіслано.');route()}}}
const AP={pending:'Очікує погодження',approved:'Погоджено',rejected:'Не погоджено'};
async function approvalBox(s,m){const box=document.createElement('div');box.className='send';$('.mb',m).appendChild(box);
  const run=async(f,a)=>{const r=await sb.rpc(f,a);if(r.error)fail(r.error);else{toast('Готово.');m.close();route()}};
  if(s.approval){box.innerHTML='<b>'+AP[s.approval]+': '+esc(s.approver)+'</b>';
    if(s.approval==='pending'&&s.approver===EMAIL){box.innerHTML+='<button class="btn sm" type="button">Погоджую</button><button class="btn sm l dk" type="button">Не погоджую</button>';$$('button',box).forEach((b,i)=>b.onclick=()=>run('decide',{doc:s.id,ok:!i}))}}
  else if(roleOf(ME.position)!=='member'){const R=(await sb.rpc('recipients')).data||[];
    box.innerHTML='<label>Передати на погодження<select><option value="">Оберіть</option>'+R.filter(r=>r.email!==EMAIL&&['head','secretary','auditor'].includes(roleOf(r.position))).map(r=>'<option value="'+esc(r.email)+'">'+esc(r.full_name||r.email)+' — '+esc(r.position)+'</option>').join('')+'</select></label>';
    $('select',box).onchange=e=>e.target.value&&run('ask_approval',{doc:s.id,who:e.target.value})}}
function viewSub(s){const m=modal(s.title,'<div class="paper">'+head(s)+sheet(s.body,esc)+'</div><p><button class="btn sm" type="button" id="pr">Друк / PDF</button></p>',true);$('#pr',m).onclick=()=>printDoc(s);approvalBox(s,m)}
VIEWS_OUT=async v=>{const {data,error}=await sb.from('submissions').select('*').eq('from_email',EMAIL).order('created_at',{ascending:false});if(error)throw error;
  v.innerHTML='<div class="pcard"><h2>Вихідні</h2>'+(data.length?'<div class="dl2">'+data.map((x,i)=>'<button type="button" class="dli" data-n="'+i+'"><b>№ '+esc(x.reg_no||'—')+' · '+esc(x.title)+'</b><span>Кому: '+esc(x.to_email)+' · '+esc(fd(x.created_at))+' · '+STAT[x.status]+(x.grif?' · '+esc(x.grif):'')+(x.reply?' · Відповідь: '+esc(x.reply):'')+'</span></button>').join('')+'</div>':'<p class="mut">Поки що порожньо.</p>')+'</div>';
  $$('[data-n]',v).forEach(b=>b.onclick=()=>{const x=data[b.dataset.n];if(x.body)viewSub(x);else if(x.file_path)sign('submissions',x.file_path,x.file_name).catch(fail)})};
async function uploadDoc(file,grif,meta){
  let html='';
  if(ext(file.name)==='docx'){await lib('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js');html=(await mammoth.convertToHtml({arrayBuffer:await file.arrayBuffer()})).value}
  else{const base='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';await lib(base+'pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.js';
    const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise;
    for(let i=1;i<=pdf.numPages;i++){toast('Сторінка '+i+' з '+pdf.numPages);const pg=await pdf.getPage(i),vp=pg.getViewport({scale:1000/pg.getViewport({scale:1}).width}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
      await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;html+='<img alt="Сторінка '+i+'" src="'+c.toDataURL('image/jpeg',.7)+'">'}}
  if(grif){html='<p class="grif">'+grif+'</p>'+html;meta.title+=' · '+grif}
  const r=await sb.from('documents').insert({...meta,body_html:html,updated_by:EMAIL});if(r.error)throw r.error}

/* ============ ЗАЯВИ (для всіх членів) ============ */
VIEWS.apply=async v=>{
  const [tp,rc,sb2]=await Promise.all([sb.from('templates').select('*').order('title'),sb.rpc('recipients'),sb.from('submissions').select('*').eq('from_email',EMAIL).order('created_at',{ascending:false})]);
  if(tp.error)throw tp.error;const all=tp.data||[],T=all.filter(t=>!t.body),F=all.filter(t=>t.body),R=rc.data||[],S=sb2.data||[];
  v.innerHTML='<div class="pcard"><h2>Створити документ</h2><input id="q" type="search" placeholder="Пошук бланка: внески, згода, акт…">'+['head','secretary','auditor','ombudsman','member'].map(g=>{const L=F.filter(t=>(t.roles[0]===g));return L.length?'<div class="grp"><h3>'+(g==='member'?'Загальні заяви та форми':'Створює: '+RN[g])+'</h3><div class="dl2">'+L.map(t=>'<button type="button" class="dli" data-f="'+t.id+'"><b>'+esc(t.title)+'</b><span>Кому: '+t.to_roles.map(r=>RN[r]).join(', ')+(t.approver?' · погоджує: '+RN[t.approver]:'')+'</span></button>').join('')+'</div></div>':''}).join('')+'</div><div class="pcard"><h2>Шаблони заяв</h2>'+(T.length?'<div class="dl2">'+T.map(t=>'<div class="dli st"><b>'+esc(t.title)+'</b><span>'+esc(t.description)+'</span>'+(t.file_path?'<button class="btn sm" data-tp="'+t.id+'" type="button">Завантажити шаблон</button>':'')+'</div>').join('')+'</div>':'<p class="mut">Шаблонів поки що немає.</p>')+'</div>'+
  '<div class="pcard"><h2>Надіслати документ</h2><p class="mut">Заповніть шаблон, збережіть файл і надішліть його відповідальній особі. Вона побачить документ у своїх «Вхідних», а статус розгляду Ви побачите нижче.</p>'+
  '<form id="sf"><label for="sr">Кому</label><select id="sr" required><option value="">Оберіть одержувача</option>'+R.map(r=>'<option value="'+esc(r.email)+'">'+esc(r.full_name||r.email)+(r.position?' — '+esc(r.position):'')+'</option>').join('')+'</select>'+
  '<label for="st">Шаблон</label><select id="st"><option value="">Інший документ</option>'+T.map(t=>'<option value="'+t.id+'" data-r="'+esc(t.recipient_email||'')+'">'+esc(t.title)+'</option>').join('')+'</select>'+
  '<label for="sti">Тема</label><input id="sti" required maxlength="300"><label for="sn">Коментар (необов’язково)</label><textarea id="sn" rows="3" maxlength="3000"></textarea>'+
  '<label for="sfl">Файл (PDF, Word, Excel, JPG, PNG; до 10 МБ)</label><input id="sfl" type="file" accept=".pdf,.doc,.docx,.odt,.xls,.xlsx,.jpg,.jpeg,.png" required><p><button class="btn" type="submit">Надіслати</button></p></form></div>'+
  '<div class="pcard"><h2>Мої звернення</h2>'+(S.length?'<div class="tbl">'+S.map(s=>'<div class="row"><div><b>'+esc(s.title)+'</b><span>Кому: '+esc((R.find(r=>r.email===s.to_email)||{}).full_name||s.to_email)+' · '+esc(fd(s.created_at))+'</span>'+(s.reply?'<span class="rp">Відповідь: '+esc(s.reply)+'</span>':'')+'</div><span class="stt s-'+s.status+'">'+esc(STAT[s.status])+'</span></div>').join('')+'</div>':'<p class="mut">Ви ще нічого не надсилали.</p>')+'</div>';
  $('#q',v).oninput=e=>{const q=e.target.value.toLowerCase();$$('[data-f]',v).forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(q));$$('.grp',v).forEach(g=>g.hidden=!$$('[data-f]',g).some(b=>!b.hidden))};
  $$('[data-f]',v).forEach(b=>b.onclick=()=>fillForm(F.find(x=>x.id===b.dataset.f),R));
  const mine=S.filter(x=>x.body);if(mine.length){const c=document.createElement('div');c.className='pcard';c.innerHTML='<h3>Мої сформовані документи</h3><div class="dl2">'+mine.map(x=>'<button type="button" class="dli" data-s="'+x.id+'"><b>'+esc(x.title)+'</b><span>'+esc(fd(x.created_at))+' · '+STAT[x.status]+'</span></button>').join('')+'</div>';v.appendChild(c);$$('[data-s]',c).forEach(b=>b.onclick=()=>viewSub(mine.find(x=>x.id===b.dataset.s)))}
  $$('[data-tp]',v).forEach(b=>b.onclick=()=>{const t=T.find(x=>x.id===b.dataset.tp);sign('templates',t.file_path,t.title+'.'+ext(t.file_path)).catch(fail)});
  $('#st',v).onchange=e=>{const o=e.target.selectedOptions[0];if(e.target.value){$('#sti').value=o.textContent;if(o.dataset.r&&R.some(r=>r.email===o.dataset.r))$('#sr').value=o.dataset.r}};
  $('#sf',v).onsubmit=async e=>{e.preventDefault();const f=$('#sfl').files[0];if(!f)return;
    if(!FILE_OK.includes(ext(f.name))){toast('Цей тип файлу не підтримується.',true);return}if(f.size>10*1048576){toast('Файл завеликий: максимум 10 МБ.',true);return}
    const btn=$('button[type=submit]',e.target);btn.disabled=true;
    try{const path=UID+'/'+uuid()+'.'+ext(f.name);
      const up=await sb.storage.from('submissions').upload(path,f,{contentType:f.type||undefined});if(up.error)throw up.error;
      const ins=await sb.from('submissions').insert({from_email:EMAIL,from_name:ME.full_name||'',to_email:$('#sr').value,template_id:$('#st').value||null,title:$('#sti').value.trim(),note:$('#sn').value.trim(),file_path:path,file_name:f.name});
      if(ins.error){await sb.storage.from('submissions').remove([path]);throw ins.error}
      toast('Документ надіслано.');route()}catch(x){fail(x);btn.disabled=false}}};

/* ============ ВХІДНІ ============ */
const RQ={new:'Нова',in_work:'В роботі',done:'Опрацьовано'};
VIEWS.req=async v=>{
  const {data,error}=await sb.from('requests').select('*').order('created_at',{ascending:false});if(error)throw error;
  v.innerHTML='<div class="pcard"><h2>Заявки з сайту</h2>'+(data.length?data.map(r=>'<details class="rq"'+(r.status==='new'?' open':'')+'><summary><b>'+esc(r.full_name)+'</b> · '+(r.topic==='violence'?'<b style="color:#c4001a">Підозра на насильство щодо дитини</b>':'Консультація')+' · '+esc(fd(r.created_at))+'</summary><p style="white-space:pre-wrap">'+esc(r.message)+'</p><p><a href="tel:'+esc(r.phone)+'">'+esc(r.phone)+'</a> · <a href="mailto:'+esc(r.email)+'">'+esc(r.email)+'</a><br>'+esc(r.reply_method||'')+(r.contact_time?' · зручний час: '+esc(r.contact_time):'')+'</p><label>Стан <select data-id="'+r.id+'">'+Object.entries(RQ).map(([k,t])=>'<option value="'+k+'"'+(k===r.status?' selected':'')+'>'+t+'</option>').join('')+'</select></label></details>').join(''):'<p class="mut">Заявок поки що немає.</p>')+'</div>';
  $$('select[data-id]',v).forEach(s=>s.onchange=async()=>{const {error}=await sb.from('requests').update({status:s.value}).eq('id',s.dataset.id);if(error)return fail(error);toast('Стан збережено')})};

VIEWS.ap=async v=>{
  const {data,error}=await sb.from('child_appeals').select('*').order('created_at',{ascending:false});if(error)throw error;
  let cfg=null;if(has('users')){const r=await sb.from('appeal_settings').select('*').eq('id',1).single();if(r.error)throw r.error;cfg=r.data}
  v.innerHTML=(cfg?'<div class="pcard"><h2>Сповіщення на пошту</h2><form id="as"><label>Отримувачі (по одній адресі в рядку)</label><textarea name="emails" rows="3">'+esc(cfg.emails.join('\n'))+'</textarea>'+
    '<label>Відправник (адреса на домені, підтвердженому в Resend)</label><input name="from" value="'+esc(cfg.from_addr)+'">'+
    '<p><label><input type="checkbox" name="on"'+(cfg.enabled?' checked':'')+'> Надсилати листи</label><br><label><input type="checkbox" name="txt"'+(cfg.include_text?' checked':'')+'> Включати текст звернення в лист</label></p>'+
    '<button class="btn">Зберегти</button> <button type="button" class="btn l dk" id="at">Тестовий лист</button></form></div>':'')+
  '<div class="pcard"><h2>Звернення дітей</h2>'+(data.length?data.map(r=>'<details class="rq"'+(r.status==='new'?' open':'')+'><summary><b>'+esc(new Date(r.created_at).toLocaleString('uk-UA'))+'</b> · '+RQ[r.status]+'</summary><p style="white-space:pre-wrap">'+esc(r.message)+'</p><p>Де: '+esc(r.place||'—')+'<br>Зв’язок: '+esc(r.contact||'—')+'</p><select data-id="'+r.id+'">'+Object.entries(RQ).map(([k,n])=>'<option value="'+k+'"'+(k===r.status?' selected':'')+'>'+n+'</option>').join('')+'</select></details>').join(''):'<p class="mut">Звернень немає.</p>')+'</div>';
  $$('select[data-id]',v).forEach(x=>x.onchange=async()=>{const {error}=await sb.from('child_appeals').update({status:x.value}).eq('id',x.dataset.id);if(error)return fail(error);toast('Стан збережено')});
  if(!cfg)return;const f=$('#as',v);
  f.onsubmit=async e=>{e.preventDefault();
    const emails=f.elements.emails.value.split(/[\s,;]+/).filter(Boolean);
    const bad=emails.find(m=>!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m));if(bad)return fail(new Error('Неправильна адреса: '+bad));
    const {error}=await sb.from('appeal_settings').update({emails,from_addr:f.elements.from.value.trim(),enabled:f.elements.on.checked,include_text:f.elements.txt.checked}).eq('id',1);
    if(error)return fail(error);toast('Налаштування збережено')};
  $('#at',v).onclick=async()=>{const {data,error}=await sb.rpc('appeal_test');if(error)return fail(error);toast(data)};
};

VIEWS.inbox=async v=>{
  const {data,error}=await sb.from('submissions').select('*').or('to_email.eq."'+EMAIL+'",approver.eq."'+EMAIL+'"').order('created_at',{ascending:false});if(error)throw error;
  data.forEach(x=>{if(x.reg_no)x.title='№ '+x.reg_no+' · '+x.title+(x.grif?' · '+x.grif:'')});
  v.innerHTML='<div class="pcard"><h2>Вхідні документи</h2>'+(data.length?'<div class="tbl">'+data.map(s=>'<button class="row btnrow" data-id="'+s.id+'" type="button"><div><b>'+esc(s.title)+'</b><span>Від: '+esc(s.from_name||s.from_email)+' · '+esc(fd(s.created_at))+'</span></div><span class="stt s-'+s.status+'">'+esc(STAT[s.status])+'</span></button>').join('')+'</div>':'<p class="mut">Вхідних документів поки що немає.</p>')+'</div>';
  $$('.btnrow',v).forEach(b=>b.onclick=()=>{const s=data.find(x=>x.id===b.dataset.id);openSub(s)})};
function openSub(s){
  if(s.to_email!==EMAIL){viewSub(s);return}
  const m=modal(s.title,'<p class="mut">Від: <b>'+esc(s.from_name||'')+'</b> '+esc(s.from_email)+' · '+esc(fd(s.created_at))+'</p>'+(s.note?'<p class="note">'+esc(s.note)+'</p>':'')+
  (s.file_path?'<p><button class="btn sm" id="dl" type="button">Завантажити документ ('+esc(s.file_name||'файл')+')</button></p>':'')+
  '<label for="ss">Статус</label><select id="ss">'+Object.keys(STAT).filter(k=>k!=='new').map(k=>'<option value="'+k+'"'+(s.status===k?' selected':'')+'>'+STAT[k]+'</option>').join('')+'</select>'+
  '<label for="sr2">Відповідь заявнику</label><textarea id="sr2" rows="4" maxlength="3000">'+esc(s.reply)+'</textarea><p><button class="btn" id="sv" type="button">Зберегти</button></p>');
  if(s.status==='new')sb.from('submissions').update({status:'viewed'}).eq('id',s.id).then(()=>{s.status='viewed'});
  if(s.body){const b=document.createElement('button');b.className='btn sm';b.type='button';b.textContent='Відкрити документ';b.onclick=()=>viewSub(s);$('#ss',m).before(b);approvalBox(s,m)}
  const d=$('#dl',m);if(d)d.onclick=()=>sign('submissions',s.file_path,s.file_name).catch(fail);
  m.onclose=()=>shell().then(route);
  $('#sv',m).onclick=async()=>{const {error}=await sb.from('submissions').update({status:$('#ss',m).value,reply:$('#sr2',m).value.trim()}).eq('id',s.id);if(error)fail(error);else{toast('Збережено.');m.close()}}}

/* ============ КЕРУВАННЯ МАТЕРІАЛАМИ ТА ШАБЛОНАМИ ============ */
VIEWS.mdocs=async v=>{
  const [d,t,rc]=await Promise.all([sb.from('documents').select('id,title,category,audience,published,updated_at').order('category').order('sort').order('title'),sb.from('templates').select('*').order('title'),sb.rpc('recipients')]);
  if(d.error)throw d.error;
  v.innerHTML='<div class="pcard"><div class="hrow"><h2>Матеріали для ознайомлення</h2><button class="btn sm" id="nd" type="button">Додати матеріал</button></div>'+
  (d.data.length?'<div class="tbl">'+d.data.map(x=>'<button class="row btnrow" data-id="'+x.id+'" type="button"><div><b>'+esc(x.title)+'</b><span>'+esc(x.category)+' · '+(x.audience==='body'?'для органів Спілки':'для всіх членів')+' · оновлено '+esc(fday(x.updated_at))+'</span></div><span class="stt '+(x.published?'s-accepted':'s-viewed')+'">'+(x.published?'Опубліковано':'Чернетка')+'</span></button>').join('')+'</div>':'<p class="mut">Матеріалів ще немає.</p>')+'</div>'+
  '<div class="pcard"><div class="hrow"><h2>Шаблони заяв</h2><button class="btn sm" id="nt2" type="button">Додати шаблон</button></div>'+
  ((t.data||[]).length?'<div class="tbl">'+t.data.map(x=>'<button class="row btnrow" data-tid="'+x.id+'" type="button"><div><b>'+esc(x.title)+'</b><span>'+esc(x.description)+'</span></div></button>').join('')+'</div>':'<p class="mut">Шаблонів ще немає.</p>')+'</div>';
  $('#nd',v).onclick=()=>docForm(null);$$('[data-id]',v).forEach(b=>b.onclick=()=>docForm(b.dataset.id));
  $('#nt2',v).onclick=()=>tplForm(null,rc.data||[]);$$('[data-tid]',v).forEach(b=>b.onclick=()=>tplForm((t.data||[]).find(x=>x.id===b.dataset.tid),rc.data||[]))};

async function docForm(id){
  let d={title:'',category:'Положення',audience:'members',published:true,sort:0,body_html:''};
  if(id){const r=await sb.from('documents').select('*').eq('id',id).single();if(r.error){fail(r.error);return}d=r.data}
  const m=modal(id?'Редагувати матеріал':'Новий матеріал','<label>Назва</label><input id="dt" value="'+esc(d.title)+'" maxlength="300">'+
  '<div class="two"><div><label>Розділ</label><input id="dc" list="cats" value="'+esc(d.category)+'"><datalist id="cats"><option>Положення</option><option>Політика</option><option>Регламент</option><option>Інше</option></datalist></div><div><label>Кому доступний</label><select id="da"><option value="members"'+(d.audience==='members'?' selected':'')+'>Усім членам Спілки</option><option value="body"'+(d.audience==='body'?' selected':'')+'>Лише органам Спілки</option></select></div></div>'+
  '<div class="two"><div><label>Порядок у розділі (число)</label><input id="ds" type="number" value="'+esc(d.sort)+'"></div><div><label class="ck"><input id="dp" type="checkbox"'+(d.published?' checked':'')+'> Опубліковано</label></div></div>'+
  '<label>Текст</label><div class="rtb">'+[['bold','B'],['italic','I'],['underline','U'],['h2','Заголовок'],['p','Абзац'],['insertUnorderedList','• Список'],['insertOrderedList','1. Список'],['undo','↶']].map(b=>'<button type="button" data-c="'+b[0]+'">'+b[1]+'</button>').join('')+'</div><div id="dbody" class="rte" contenteditable="true">'+san(d.body_html)+'</div><p class="mut">Можна вставляти текст із Word. Форматування буде спрощено автоматично.</p>'+
  '<p><button class="btn" id="dsv" type="button">Зберегти</button> '+(id?'<button class="btn l dk" id="ddl" type="button">Видалити</button>':'')+'</p>',true);
  m.noBackdrop=true;
  $$('.rtb button',m).forEach(b=>b.onmousedown=e=>{e.preventDefault();const c=b.dataset.c;if(c==='h2'||c==='p')document.execCommand('formatBlock',false,c);else document.execCommand(c)});
  $('#dsv',m).onclick=async()=>{const row={title:$('#dt',m).value.trim(),category:$('#dc',m).value.trim()||'Положення',audience:$('#da',m).value,published:$('#dp',m).checked,sort:parseInt($('#ds',m).value)||0,body_html:san($('#dbody',m).innerHTML),updated_by:EMAIL,updated_at:new Date().toISOString()};
    if(!row.title){toast('Вкажіть назву.',true);return}
    const r=id?await sb.from('documents').update(row).eq('id',id):await sb.from('documents').insert(row);if(r.error)fail(r.error);else{toast('Збережено.');m.close();route()}};
  const del=$('#ddl',m);if(del)del.onclick=async()=>{if(!confirm('Видалити матеріал назавжди?'))return;const r=await sb.from('documents').delete().eq('id',id);if(r.error)fail(r.error);else{m.close();route()}}}

function tplForm(t,R){
  t=t||{title:'',description:'',file_path:'',recipient_email:''};
  const m=modal(t.id?'Редагувати шаблон':'Новий шаблон','<label>Назва</label><input id="tt" value="'+esc(t.title)+'" maxlength="200"><label>Опис</label><textarea id="td" rows="3" maxlength="1000">'+esc(t.description)+'</textarea>'+
  '<label>Кому надсилати за замовчуванням</label><select id="tr"><option value="">Без вибору</option>'+R.map(r=>'<option value="'+esc(r.email)+'"'+(t.recipient_email===r.email?' selected':'')+'>'+esc(r.full_name||r.email)+(r.position?' — '+esc(r.position):'')+'</option>').join('')+'</select>'+
  '<label>Файл шаблону'+(t.file_path?' (вже завантажено; оберіть новий, щоб замінити)':'')+'</label><input id="tf" type="file" accept=".pdf,.doc,.docx,.odt,.xls,.xlsx"><p><button class="btn" id="tsv" type="button">Зберегти</button> '+(t.id?'<button class="btn l dk" id="tdl" type="button">Видалити</button>':'')+'</p>');
  $('#tsv',m).onclick=async()=>{const title=$('#tt',m).value.trim();if(!title){toast('Вкажіть назву.',true);return}
    try{let path=t.file_path||null;const f=$('#tf',m).files[0];
      if(f){if(!FILE_OK.includes(ext(f.name))||f.size>10*1048576)throw new Error('Файл має бути PDF, Word чи Excel до 10 МБ.');
        const np=uuid()+'.'+ext(f.name);const up=await sb.storage.from('templates').upload(np,f);if(up.error)throw up.error;if(path)await sb.storage.from('templates').remove([path]);path=np}
      const row={title,description:$('#td',m).value.trim(),recipient_email:$('#tr',m).value||null,file_path:path};
      const r=t.id?await sb.from('templates').update(row).eq('id',t.id):await sb.from('templates').insert(row);if(r.error)throw r.error;toast('Збережено.');m.close();route()}catch(x){fail(x)}};
  const del=$('#tdl',m);if(del)del.onclick=async()=>{if(!confirm('Видалити шаблон?'))return;if(t.file_path)await sb.storage.from('templates').remove([t.file_path]);const r=await sb.from('templates').delete().eq('id',t.id);if(r.error)fail(r.error);else{m.close();route()}}}

/* ============ НОВИНИ ТА КЕЙСИ ============ */
VIEWS.news=async v=>{
  const {data,error}=await sb.from('news').select('*').order('published_on',{ascending:false});if(error)throw error;
  v.innerHTML='<div class="pcard"><div class="hrow"><h2>Новини та кейси</h2><button class="btn sm" id="nn1" type="button">Додати запис</button></div>'+(data.length?'<div class="tbl">'+data.map(n=>'<button class="row btnrow" data-id="'+n.id+'" type="button"><div><b>'+esc(n.title)+'</b><span>'+(n.kind==='case'?'Кейс':'Новина')+' · '+esc(fday(n.published_on))+'</span></div><span class="stt '+(n.published?'s-accepted':'s-viewed')+'">'+(n.published?'Опубліковано':'Чернетка')+'</span></button>').join('')+'</div>':'<p class="mut">Записів ще немає.</p>')+'</div>';
  $('#nn1',v).onclick=()=>newsForm(null);$$('[data-id]',v).forEach(b=>b.onclick=()=>newsForm(data.find(x=>x.id===b.dataset.id)))};
function newsForm(n){
  n=n||{kind:'news',title:'',body:'',link_url:'',image_url:'',published_on:new Date().toISOString().slice(0,10),published:true};
  const m=modal(n.id?'Редагувати запис':'Новий запис','<div class="two"><div><label>Тип</label><select id="nk"><option value="news"'+(n.kind==='news'?' selected':'')+'>Новина</option><option value="case"'+(n.kind==='case'?' selected':'')+'>Кейс (розділ «Діяльність»)</option></select></div><div><label>Дата</label><input id="nd1" type="date" value="'+esc(n.published_on)+'"></div></div>'+
  '<label>Заголовок</label><input id="nt1" value="'+esc(n.title)+'" maxlength="300"><label>Короткий текст (до 5000 символів)</label><textarea id="nb" rows="5" maxlength="5000">'+esc(n.body)+'</textarea>'+
  '<label>Посилання «Читати більше» (необов’язково)</label><input id="nl" type="url" placeholder="https://" value="'+esc(n.link_url||'')+'">'+
  '<label>Фото (JPG, PNG, WebP до 5 МБ)</label>'+(n.image_url?'<p><img class="pv" src="'+esc(n.image_url)+'" alt=""> <label class="ck"><input id="nrm" type="checkbox"> прибрати фото</label></p>':'')+'<input id="ni" type="file" accept=".jpg,.jpeg,.png,.webp">'+
  '<label class="ck"><input id="np1" type="checkbox"'+(n.published?' checked':'')+'> Опубліковано на сайті</label><p><button class="btn" id="nsv" type="button">Зберегти</button> '+(n.id?'<button class="btn l dk" id="ndl2" type="button">Видалити</button>':'')+'</p>',true);
  m.noBackdrop=true;
  $('#nsv',m).onclick=async()=>{const title=$('#nt1',m).value.trim();if(!title){toast('Вкажіть заголовок.',true);return}
    try{let img=n.image_url||null;if($('#nrm',m)&&$('#nrm',m).checked)img=null;const f=$('#ni',m).files[0];
      if(f){if(!['jpg','jpeg','png','webp'].includes(ext(f.name))||f.size>5*1048576)throw new Error('Фото має бути JPG, PNG або WebP до 5 МБ.');
        const p='news/'+uuid()+'.'+ext(f.name);const up=await sb.storage.from('media').upload(p,f,{contentType:f.type});if(up.error)throw up.error;img=sb.storage.from('media').getPublicUrl(p).data.publicUrl}
      const row={kind:$('#nk',m).value,title,body:$('#nb',m).value.trim(),link_url:$('#nl',m).value.trim()||null,image_url:img,published_on:$('#nd1',m).value||new Date().toISOString().slice(0,10),published:$('#np1',m).checked,updated_at:new Date().toISOString()};
      if(!n.id)row.created_by=EMAIL;
      const r=n.id?await sb.from('news').update(row).eq('id',n.id):await sb.from('news').insert(row);if(r.error)throw r.error;toast('Збережено.');m.close();route()}catch(x){fail(x)}};
  const del=$('#ndl2',m);if(del)del.onclick=async()=>{if(!confirm('Видалити запис назавжди?'))return;const r=await sb.from('news').delete().eq('id',n.id);if(r.error)fail(r.error);else{m.close();route()}}}

/* ============ САЙТ ============ */
VIEWS.site=async v=>{
  const {data,error}=await sb.from('site_history').select('*').order('changed_at',{ascending:false}).limit(40);if(error)throw error;
  v.innerHTML='<div class="pcard"><h2>Редагування сайту</h2><p>Відкрийте сайт у режимі редагування: клацніть на будь-який текст і змініть його прямо на сторінці. Зміни застосовуються після натискання «Зберегти зміни». Якщо натиснути «Скасувати зміни» або закрити сторінку без збереження, усе повернеться як було.</p><p><a class="btn" href="index.html?edit=1">Відкрити сайт для редагування</a></p><p class="mut">Режим редагування змінює тексти (заголовки, абзаци, списки). Фото, кнопки, меню та структура сторінок змінюються окремо. Новини й кейси редагуються у вкладці «Новини та кейси».</p></div>'+
  '<div class="pcard"><h3>Останні зміни</h3>'+(data.length?'<div class="tbl">'+data.map(h=>'<div class="row"><div><b>'+esc(fd(h.changed_at))+' · '+esc(h.changed_by||'')+'</b><span>Було: '+esc(h.old_value==null?'—':h.old_value)+'</span><span>Стало: '+esc(h.new_value==null?'(повернено початковий текст)':h.new_value)+'</span></div><button class="btn sm l dk" data-h="'+h.id+'" type="button">Відновити «було»</button></div>').join('')+'</div>':'<p class="mut">Змін ще не було.</p>')+'</div>';
  $$('[data-h]',v).forEach(b=>b.onclick=async()=>{const h=data.find(x=>String(x.id)===b.dataset.h);if(!confirm('Відновити попередній текст?'))return;
    const r=h.old_value==null?await sb.from('site_content').delete().eq('key',h.key):await sb.from('site_content').upsert({key:h.key,value:h.old_value});if(r.error)fail(r.error);else{toast('Відновлено.');route()}})};

/* ============ УЧАСНИКИ ТА ДОСТУПИ ============ */
const mdocs0=VIEWS.mdocs;
VIEWS.mdocs=async v=>{await mdocs0(v);const c=document.createElement('div');c.className='pcard';
  c.innerHTML='<h2>Завантажити документи (PDF або DOCX)</h2><label>Розділ</label><input class="uc" value="Положення"><label>Хто бачить</label><select class="ua"><option value="members">Усі члени</option><option value="body">Лише органи Спілки</option></select><label>Гриф</label><select class="ug"><option value="">Без грифа</option><option>Конфіденційно</option></select><label>Файли (можна кілька)</label><input type="file" class="uf" accept=".pdf,.docx" multiple><p><button class="btn" type="button">Завантажити</button></p>';
  v.prepend(c);const b=$('button',c);b.onclick=async()=>{b.disabled=true;try{for(const f of $('.uf',c).files)await uploadDoc(f,$('.ug',c).value,{title:f.name.replace(/\.\w+$/,'').replace(/_+/g,' '),category:$('.uc',c).value.trim()||'Положення',audience:$('.ua',c).value});toast('Завантажено.');route()}catch(x){fail(x);b.disabled=false}}};

VIEWS.users=async v=>{
  const {data,error}=await sb.from('members').select('*').order('level',{ascending:false}).order('full_name');if(error)throw error;
  const pre=Object.keys(PRESETS).map(k=>'<option value="'+k+'">'+PRESETS[k].label+'</option>').join('');
  v.innerHTML='<div class="pcard"><h2>Додати учасника</h2><p class="mut">Нові реєстрації з’являються у списку з вимкненим доступом: перевірте людину, позначте «Доступ увімкнено» та натисніть «Зберегти». Права можна змінити в будь-який час.</p><form id="uf" class="two3"><div><label>Електронна пошта</label><input id="ue" type="email" required></div><div><label>Прізвище, ім’я, по батькові</label><input id="un"></div><div><label>Посада</label><input id="up"></div><div><label>Рівень доступу</label><select id="upr">'+pre+'</select></div><div class="fl"><button class="btn" type="submit">Додати</button></div></form></div>'+
  '<div class="pcard"><h2>Учасники ('+data.length+')</h2>'+data.map(u=>'<div class="urow" data-e="'+esc(u.email)+'"><div class="uh"><b>'+esc(u.email)+'</b><span>'+(!u.active&&!u.last_login?'Очікує підтвердження':'Останній вхід: '+esc(fd(u.last_login)))+'</span></div><div class="two3"><div><label>ПІБ</label><input class="f-n" value="'+esc(u.full_name)+'"></div><div><label>Посада</label><input class="f-p" value="'+esc(u.position)+'"></div><div><label>Рівень</label><select class="f-l"><option value="member"'+(u.level==='member'?' selected':'')+'>Член Спілки</option><option value="body"'+(u.level==='body'?' selected':'')+'>Орган Спілки (керівний чи контрольний)</option></select></div></div>'+
  '<div class="perm">'+Object.keys(PERMS).map(p=>'<label class="ck"><input type="checkbox" class="f-pm" value="'+p+'"'+(u.perms.includes(p)?' checked':'')+'> '+PERMS[p]+'</label>').join('')+'<label class="ck"><input type="checkbox" class="f-a"'+(u.active?' checked':'')+'> Доступ увімкнено</label></div>'+
  '<div class="ub"><select class="f-ps"><option value="">Застосувати шаблон прав…</option>'+pre+'</select><button class="btn sm sv" type="button">Зберегти</button><button class="btn sm l dk dl" type="button">Видалити</button></div><div class="ub"><input class="f-pw" type="password" placeholder="Новий пароль (від 8 символів)" autocomplete="new-password"><button class="btn sm l dk pwb" type="button">Змінити пароль</button></div></div>').join('')+'</div>';
  const rg=document.createElement('div');rg.className='pcard';rg.innerHTML='<h2>Реєстр пошт</h2><p class="mut">Зареєструватися можна лише з пошти з реєстру. По одній особі в рядку: пошта; ПІБ; посада.</p><textarea rows="5"></textarea><p><button class="btn" type="button">Зберегти до реєстру</button></p><input type="search" placeholder="Пошук у реєстрі">';v.prepend(rg);
  $('button',rg).onclick=async()=>{const rows=$('textarea',rg).value.split('\n').map(l=>l.split(';').map(x=>x.trim())).filter(a=>a[0].includes('@')).map(a=>({email:a[0].toLowerCase(),full_name:a[1]||'',position:a[2]||'',level:roleOf(a[2])==='member'?'member':'body'}));
    if(!rows.length){toast('Немає жодної пошти.',true);return}const r=await sb.from('members').upsert(rows,{onConflict:'email',ignoreDuplicates:true});if(r.error)fail(r.error);else{toast('Збережено. Уже наявні записи не змінювалися.');route()}};
  $('input',rg).oninput=e=>{const q=e.target.value.toLowerCase();$$('.urow',v).forEach(x=>x.hidden=!(x.dataset.e+' '+$('.f-n',x).value+' '+$('.f-p',x).value).toLowerCase().includes(q))};
  $('#uf',v).onsubmit=async e=>{e.preventDefault();const p=PRESETS[$('#upr').value];
    const r=await sb.from('members').insert({email:$('#ue').value.trim().toLowerCase(),full_name:$('#un').value.trim(),position:$('#up').value.trim(),level:p.level,perms:p.perms});if(r.error)fail(r.error);else{toast('Учасника додано.');route()}};
  $$('.urow',v).forEach(row=>{const em=row.dataset.e;
    $('.f-ps',row).onchange=e=>{const p=PRESETS[e.target.value];if(!p)return;$('.f-l',row).value=p.level;$$('.f-pm',row).forEach(c=>c.checked=p.perms.includes(c.value));e.target.value=''};
    $('.sv',row).onclick=async()=>{const r=await sb.from('members').update({full_name:$('.f-n',row).value.trim(),position:$('.f-p',row).value.trim(),level:$('.f-l',row).value,perms:$$('.f-pm',row).filter(c=>c.checked).map(c=>c.value),active:$('.f-a',row).checked}).eq('email',em);if(r.error)fail(r.error);else toast('Збережено.')};
    $('.pwb',row).onclick=async()=>{const i=$('.f-pw',row);const r=await sb.rpc('admin_set_password',{target:em,new_password:i.value});if(r.error)fail(r.error);else{i.value='';toast('Пароль змінено.')}};
    $('.dl',row).onclick=async()=>{if(!confirm('Видалити '+em+' зі списку? Доступ буде втрачено.'))return;const r=await sb.from('members').delete().eq('email',em);if(r.error)fail(r.error);else{toast('Видалено.');route()}}})};

sb.auth.onAuthStateChange((ev)=>{if(ev==='SIGNED_OUT'&&!ME)loginView()});
boot().catch(e=>{console.error(e);loginView()});
})();
