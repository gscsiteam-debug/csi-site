/* Підтягування текстів і новин із бази + режим редагування сайту (?edit=1) для тих, у кого є право «Редагування сайту». */
(function(){
const C=window.CSI||{};
const mapNews=r=>({date:r.published_on,title:r.title,text:r.body,img:r.image_url||'',url:r.link_url||''});
/* ---- ключ елемента = хеш початкового тексту (не залежить від порядку на сторінці) ---- */
const SEL='main :is(h1,h2,h3,p,li,small,b,time,.fm .gb,.ey)';
const norm=t=>t.replace(/\s+/g,' ').trim();
const hash=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return 't'+(h>>>0).toString(16)};
function editables(){return [...document.querySelectorAll(SEL)].filter(el=>!el.closest('#nt,#na,#cs,form,.nc,.ne,.trk')&&el.children.length===0&&norm(el.textContent).length>0)}
const els=editables();els.forEach(el=>{el.dataset.o=norm(el.textContent);el.dataset.k=hash(el.dataset.o)});

const fallback=()=>{if(window.csiRenderAll)csiRenderAll(window.CSI_NEWS,window.CSI_CASES)};
if(!C.SUPABASE_URL||!C.SUPABASE_ANON_KEY){initEdit(Promise.resolve());return}
const H={apikey:C.SUPABASE_ANON_KEY,Authorization:'Bearer '+C.SUPABASE_ANON_KEY};
const get=p=>fetch(C.SUPABASE_URL+'/rest/v1/'+p,{headers:H,cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject(r.status));

const ready=get('site_content?select=key,value').then(rows=>{const m={};rows.forEach(r=>m[r.key]=r.value);
  const edit=new URLSearchParams(location.search).get('edit')==='1';els.forEach(el=>{const v=m[el.dataset.k];if(v===undefined)return;el.textContent=v;if(!norm(v)&&!edit)el.style.display='none'});window.__cmsMap=m}).catch(e=>{console.error('site_content',e);window.__cmsErr=e});
get('news?select=*&published=eq.true&order=published_on.desc&limit=200').then(rows=>{
  csiRenderAll(rows.filter(r=>r.kind==='news').map(mapNews),rows.filter(r=>r.kind==='case').map(mapNews))}).catch(fallback);
initEdit(ready);

/* ---- режим редагування ---- */
function initEdit(ready){
if(new URLSearchParams(location.search).get('edit')!=='1')return;
const bar=document.createElement('div');bar.id='cmsbar';
bar.innerHTML='<div class="cb-t"><b>Режим редагування, версія 5</b><span id="cb-s">Клацніть на текст, щоб змінити його</span></div><div class="cb-b"><button type="button" id="cb-save" class="btn" disabled>Зберегти зміни</button><button type="button" id="cb-undo" class="btn l" disabled>Скасувати зміни</button><a class="btn l" id="cb-out" href="panel.html#site">Повернутися в адмінпанель</a></div>';
const st=document.createElement('style');st.textContent=
'#cmsbar{position:fixed;left:12px;right:12px;bottom:12px;z-index:100;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;background:#2A0051;color:#fff;padding:14px 20px;border-radius:22px;box-shadow:0 10px 30px #0006}'+
'#cmsbar .cb-t b{display:block}#cmsbar .cb-b{display:flex;flex-wrap:wrap;gap:10px}#cmsbar button:disabled{opacity:.5;cursor:default}body.cms-on{padding-bottom:150px}.cms-ed{outline:2px dashed #b36bff;outline-offset:3px;cursor:text}.cms-ed:focus{outline-style:solid}.cms-ed:empty{min-width:14em;min-height:1.4em}.cms-ed:empty:before{content:"Прибрано із сайту";opacity:.55}';
document.head.appendChild(st);document.body.appendChild(bar);document.body.classList.add('cms-on');
const S=bar.querySelector('#cb-s'),bs=bar.querySelector('#cb-save'),bu=bar.querySelector('#cb-undo');
const list=editables();let base=new Map();
list.forEach(el=>{if(!el.dataset.o){el.dataset.o=norm(el.textContent);el.dataset.k=hash(el.dataset.o)}});
ready.then(()=>{list.forEach(el=>base.set(el,el.textContent));refresh();if(window.__cmsErr)S.textContent='Увага: збережені тексти не читаються з бази (помилка '+window.__cmsErr+').'});
const dirty=()=>list.filter(el=>base.has(el)&&el.textContent!==base.get(el));
function refresh(){const n=dirty().length;bs.disabled=bu.disabled=!n;S.textContent=n?('Незбережених змін: '+n):'Клацніть на текст, щоб змінити його'}
list.forEach(el=>{el.contentEditable='true';el.spellcheck=true;el.classList.add('cms-ed');
  el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault()}});
  el.addEventListener('paste',e=>{e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData('text/plain').replace(/\s+/g,' ');document.execCommand('insertText',false,t)});
  el.addEventListener('input',()=>{if(!norm(el.textContent))el.textContent='';refresh()})});
document.querySelectorAll('a[href]').forEach(a=>{const h=a.getAttribute('href');
  if(/^[\w-]+\.html(#.*)?$/.test(h)&&h!=='panel.html'){a.href=h.replace(/^([\w-]+\.html)/,'$1?edit=1')}});
window.addEventListener('beforeunload',e=>{if(dirty().length){e.preventDefault();e.returnValue=''}});
bu.onclick=()=>{if(confirm('Скасувати всі незбережені зміни на цій сторінці?')){dirty().forEach(el=>el.textContent=base.get(el));refresh()}};
bs.onclick=async()=>{bs.disabled=true;S.textContent='Зберігаємо…';
  try{
    if(!window.supabase){await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
    const sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY);
    const {data:{session}}=await sb.auth.getSession();
    if(!session){S.textContent='Спочатку увійдіть у панель.';bs.disabled=false;location.href='panel.html?next=edit';return}
    const up=[],del=[];
    dirty().forEach(el=>{const v=norm(el.textContent);if(v===el.dataset.o)del.push(el.dataset.k);else up.push({key:el.dataset.k,value:v})});
    if(!up.length&&!del.length)throw{message:'не знайдено жодної зміни для запису'};
    if(up.length){const {error}=await sb.from('site_content').upsert(up);if(error)throw error}
    if(del.length){const {error}=await sb.from('site_content').delete().in('key',del);if(error)throw error}
    /* читаємо з бази так, як звичайний відвідувач, і звіряємо кожен текст */
    const m={};(await get('site_content?select=key,value').catch(e=>{throw{message:'відвідувачі не можуть прочитати тексти (помилка '+e+')'}})).forEach(r=>m[r.key]=r.value);
    const bad=up.filter(r=>m[r.key]!==r.value).length+del.filter(k=>m[k]!==undefined).length;
    if(bad)throw{message:'у базу не записалося змін: '+bad+' з '+(up.length+del.length)+'. Перевірте право «Редагування сайту»'};
    list.forEach(el=>base.set(el,el.textContent));refresh();
    S.textContent='Перевірено в базі: записано '+up.length+', повернено до початкових '+del.length+' (версія 5).';
  }catch(e){console.error(e);S.textContent='Не вдалося зберегти: '+(e.message||'збій зв’язку');bs.disabled=false}};
}
})();
