/* Танцюючий маскот у шапці. Свій маскот: впишіть IMG (GIF/WebP з прозорим фоном) і MUSIC (mp3). */
(function(){
const IMG='', MUSIC='';
const art=IMG?'<img src="'+IMG+'" alt="" style="width:100%">':
'<svg viewBox="0 0 100 130" width="100%"><g class="ms-all"><path class="ms-l" d="M40 100 L34 122 H26" /><path class="ms-r" d="M60 100 L66 122 H74"/>'+
'<path class="ms-l" d="M24 68 Q6 66 8 46"/><path class="ms-r" d="M76 68 Q94 66 92 46"/>'+
'<circle cx="50" cy="66" r="36" fill="#ffc93c"/><path d="M50 30 Q48 14 62 10 Q64 26 50 30Z" fill="#35b56a"/>'+
'<circle cx="38" cy="60" r="4" fill="#2b0a4f" stroke="none"/><circle cx="62" cy="60" r="4" fill="#2b0a4f" stroke="none"/><path d="M38 76 Q50 90 62 76"/></g></svg>';
const css=document.createElement('style');css.textContent=
'.ms{position:fixed;z-index:60;width:120px;padding:0;border:0;background:none;cursor:pointer}'+
'.ms svg{overflow:visible;fill:none;stroke:#2b0a4f;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}'+
'.ms svg *{transform-box:view-box}'+
'.ms .ms-all,.ms img{animation:msb 1s ease-in-out infinite;transform-origin:50px 122px}'+
'.ms .ms-l{animation:msa .5s ease-in-out infinite alternate;transform-origin:40px 80px}'+
'.ms .ms-r{animation:msa .5s ease-in-out infinite alternate-reverse;transform-origin:60px 80px}'+
'.ms small{display:block;font:600 11px Montserrat,sans-serif;color:#2b0a4f;background:#fff;border-radius:9px;padding:2px 6px;box-shadow:0 1px 6px #0003}'+
'@keyframes msb{0%,50%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-8px) rotate(-8deg)}75%{transform:translateY(-8px) rotate(8deg)}}'+
'@keyframes msa{from{transform:rotate(-12deg)}to{transform:rotate(14deg)}}'+
'@media(max-width:600px){.ms{width:80px}}@media(prefers-reduced-motion:reduce){.ms *{animation:none!important}}@media print{.ms{display:none}}';
document.head.appendChild(css);
const b=document.createElement('button');b.type='button';b.className='ms';b.setAttribute('aria-label','Увімкнути або вимкнути музику маскота');
b.innerHTML=art+'<small>♪ увімкнути</small>';document.body.appendChild(b);
function place(){const m=[...document.querySelectorAll('header button, header a')].find(x=>/^\s*Меню\s*$/.test(x.textContent)&&x.offsetWidth);
  if(m){const r=m.getBoundingClientRect();b.style.top='4px';b.style.right=(innerWidth-r.left+12)+'px'}else{const h=document.querySelector('header');b.style.top=((h?h.offsetHeight:80)+8)+'px';b.style.right='16px'}}
addEventListener('resize',place);addEventListener('load',place);place();
let on=false,au,ctx,timer,i=0;
const N=[523,659,784,659,587,698,880,698,523,659,784,1047,988,784,587,0];
function beep(){const f=N[i++%N.length];if(!f)return;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type='triangle';o.frequency.value=f;
  g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.23)}
function stop(){on=false;clearInterval(timer);if(au)au.pause();b.querySelector('small').textContent='♪ увімкнути'}
b.onclick=()=>{if(on){stop();return}on=true;b.querySelector('small').textContent='♪ вимкнути';
  if(MUSIC){au=au||new Audio(MUSIC);au.loop=true;au.play().catch(stop)}else{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();timer=setInterval(beep,250)}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)stop()});
})();
