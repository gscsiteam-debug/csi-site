// Чат маскота: /api/chat → Cloudflare Workers AI (ключі в коді не потрібні)
const PAGES={about:'про Спілку',directions:'напрямки: права дітей та молоді, громадянське суспільство, юридичні консультації',team:'команда',projects:'проєкти та кейси',partners:'партнери',join:'як доєднатись',contact:'контакти та форма звернення',news:'новини',index:'головна'};
const SYS=`Ти маскот сайту громадської спілки «Центр суспільних ініціатив». Відповідай українською, привітно, 1–3 реченнями. Не вигадуй фактів про Спілку: якщо не знаєш, порадь форму звернення. Телефони: +380 93 625 57 26, +380 99 145 04 01; email ge.csi@ukr.net. Якщо є загроза людині — 112, дитяча лінія 116 111. Сторінки: ${Object.entries(PAGES).map(p=>p.join(' – ')).join('; ')}. Щоб перевести людину на сторінку, допиши в кінці [[go:назва]].`;
export default{async fetch(req,env){
  const u=new URL(req.url);
  if(u.pathname!=='/api/chat')return env.ASSETS?env.ASSETS.fetch(req):new Response('Not found',{status:404});
  if(req.method!=='POST'||req.headers.get('Origin')!==u.origin)return new Response('Forbidden',{status:403});
  try{const {messages}=await req.json();
    const m=messages.slice(-6).map(x=>({role:x.role==='assistant'?'assistant':'user',content:String(x.content).slice(0,600)}));
    const r=await env.AI.run('@cf/google/gemma-4-26b-a4b-it',{messages:[{role:'system',content:SYS},...m],max_completion_tokens:500,chat_template_kwargs:{enable_thinking:false}});
    const text=r.response||r.choices?.[0]?.message?.content;if(!text)throw new Error('empty');
    return Response.json({text});
  }catch(e){console.error(e);return Response.json({error:'ai'},{status:502})}
}};
