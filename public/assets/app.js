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
