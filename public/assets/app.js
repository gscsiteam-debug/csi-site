function csiCard(it){const a=document.createElement(it.url?'a':'div');a.className='nc';if(it.url)a.href=it.url;
const im=document.createElement('div');im.className='im';if(it.img){const i=document.createElement('img');i.src=it.img;i.alt='';i.loading='lazy';im.appendChild(i)}else{im.appendChild(document.createElement('i'))}a.appendChild(im);
const bd=document.createElement('div');bd.className='bd';
if(it.date){const t=document.createElement('time');t.dateTime=it.date;const d=new Date(it.date);t.textContent=isNaN(d)?it.date:d.toLocaleDateString('uk-UA',{day:'numeric',month:'long',year:'numeric'});bd.appendChild(t)}
const h=document.createElement('h3');h.textContent=it.title||'';bd.appendChild(h);
if(it.text){const p=document.createElement('p');p.textContent=it.text;bd.appendChild(p)}
a.appendChild(bd);return a}
function csiEmpty(title,text){const e=document.createElement('div');e.className='ne';const i=document.createElement('img');i.src='assets/logo-short-black.png';i.alt='';const d=document.createElement('div');const h=document.createElement('h3');h.textContent=title;const p=document.createElement('p');p.textContent=text;d.appendChild(h);d.appendChild(p);e.appendChild(i);e.appendChild(d);return e}
function csiFill(box,list,limit,et,ep){if(!box)return 0;const l=(list||[]).slice().sort((x,y)=>String(y.date||'').localeCompare(String(x.date||''))).slice(0,limit||999);
if(!l.length){box.appendChild(csiEmpty(et,ep));return 0}l.forEach(x=>box.appendChild(csiCard(x)));return l.length}
(function(){const n=csiFill(document.getElementById('nt'),window.CSI_NEWS,8,'Новини з’являться тут найближчим часом','Стежте за оновленнями: ми розповідатимемо про події, проєкти та результати роботи Спілки.');
const ar=document.getElementById('nav-ar');if(ar&&n<2)ar.style.visibility='hidden';
const t=document.getElementById('nt');const step=()=>(t.querySelector('.nc')||{offsetWidth:300}).offsetWidth+22;
const pb=document.getElementById('np'),nb=document.getElementById('nn');if(pb)pb.onclick=()=>t.scrollBy({left:-step(),behavior:'smooth'});if(nb)nb.onclick=()=>t.scrollBy({left:step(),behavior:'smooth'});
csiFill(document.getElementById('na'),window.CSI_NEWS,0,'Поки що новин немає','Тут з’являтимуться новини та події Спілки.');
csiFill(document.getElementById('cs'),window.CSI_CASES,0,'Кейси з’являться тут найближчим часом','Ми готуємо матеріали про діяльність Спілки.')})();
const io='IntersectionObserver'in window?new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.1}):null;
document.querySelectorAll('.rv').forEach(el=>io?io.observe(el):el.classList.add('in'));
const f=document.getElementById('f');
if(f){const m=document.getElementById('msg');
if(new URLSearchParams(location.search).get('type')==='violence')f.topic.value='violence';
f.addEventListener('submit',async e=>{e.preventDefault();const c=window.CSI||{};
if(!c.SUPABASE_URL||!c.SUPABASE_ANON_KEY){m.textContent='Форму ще не підключено. Зателефонуйте або напишіть на e-mail.';return}
if(f.website.value)return;
const b={full_name:f.full_name.value.trim(),phone:f.phone.value.trim(),email:f.email.value.trim(),topic:f.topic.value,message:f.message.value.trim(),reply_method:f.reply.value,contact_time:f.when.value.trim(),consent:f.consent.checked};
try{const r=await fetch(c.SUPABASE_URL+'/rest/v1/requests',{method:'POST',headers:{apikey:c.SUPABASE_ANON_KEY,Authorization:'Bearer '+c.SUPABASE_ANON_KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(b)});
if(!r.ok)throw 0;f.reset();m.textContent='Дякуємо! Заявку надіслано. Ми зв’яжемося з Вами найближчим часом.'}catch(x){m.textContent='Не вдалося надіслати заявку. Спробуйте пізніше або зателефонуйте.'}})}
