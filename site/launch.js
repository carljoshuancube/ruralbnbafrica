/* Rural BnB launch: countdown to 1 January 2027 (Harare), an opening burst, a 10-step tour, then the plans. */
(function(){
 var LAUNCH=Date.parse('2027-01-01T00:00:00+02:00'),qs=new URLSearchParams(location.search),ls=function(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
 var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 var rehearse=+qs.get('cd')||0,target=rehearse?Date.now()+rehearse*1000:LAUNCH,preview=qs.get('preview')==='1'||ls('rb-admin')==='1';
 var live=Date.now()>=LAUNCH&&!rehearse;
 var css=document.createElement('style');css.textContent=
 '#cd{position:fixed;inset:0;z-index:10000;background:radial-gradient(120% 90% at 50% 100%,#3a1d0a 0,#0a0806 62%);color:#f6efe4;display:grid;place-items:center;padding:24px;font-family:"DM Sans",system-ui,sans-serif;text-align:center;--r:0%;overflow:hidden}'+
 '#cd.open{-webkit-mask-image:radial-gradient(circle at 50% 50%,transparent var(--r),#000 calc(var(--r) + 1.5%));mask-image:radial-gradient(circle at 50% 50%,transparent var(--r),#000 calc(var(--r) + 1.5%));pointer-events:none}'+
 '#cd .in{display:grid;gap:22px;justify-items:center;max-width:760px;position:relative;z-index:2;transition:transform .5s,opacity .5s}#cd.boom .in{transform:scale(1.6);opacity:0}'+
 '#cd img{height:64px;width:auto}#cd h1{font:400 clamp(2.2rem,7vw,4.4rem)/1 "Instrument Serif",Georgia,serif;margin:0;text-wrap:balance}#cd p{margin:0;color:#cbbfae;max-width:44ch}'+
 '#cd .t{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(8px,2vw,18px);width:100%}#cd .t div{border:1px solid rgba(255,255,255,.16);border-radius:18px;padding:clamp(12px,3vw,22px) 4px;background:rgba(255,255,255,.04)}'+
 '#cd .t b{display:block;font:400 clamp(2.2rem,9vw,4.6rem)/1 "Instrument Serif",Georgia,serif;font-variant-numeric:tabular-nums}#cd .t span{font-size:.72rem;letter-spacing:.18em;text-transform:uppercase;color:#b9ab99}'+
 '#cd canvas{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}#cd .ring{position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px;border-radius:50%;border:3px solid #ffa81a;opacity:0;z-index:1}'+
 '#cd.boom .ring{animation:rng 1s ease-out forwards}@keyframes rng{from{opacity:.9;transform:scale(1)}to{opacity:0;transform:scale(90)}}'+
 '.rbm{position:fixed;inset:0;z-index:9990;background:rgba(0,0,0,.72);display:grid;place-items:center;padding:16px;overflow:auto;font-family:"DM Sans",system-ui,sans-serif;color:#f6efe4}'+
 '.rbm .box{background:#14100c;border:1px solid rgba(255,255,255,.14);border-radius:24px;width:100%;max-width:520px;overflow:hidden;box-shadow:0 30px 80px -20px #000}'+
 '.rbm .box img.hd{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}.rbm .bd{padding:22px 24px 24px;display:grid;gap:12px}'+
 '.rbm h2{font:400 1.9rem/1.05 "Instrument Serif",Georgia,serif;margin:0}.rbm p{margin:0;color:#d8cbb8}.rbm .k{font-size:.74rem;letter-spacing:.16em;text-transform:uppercase;color:#ffa81a}'+
 '.rbm .dots{display:flex;gap:6px}.rbm .dots i{height:4px;flex:1;border-radius:4px;background:rgba(255,255,255,.18)}.rbm .dots i.on{background:#ffa81a}'+
 '.rbm .bt{display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap}.rbm button,.rbm a.b{min-height:46px;border-radius:99px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#f6efe4;padding:0 20px;font:700 .92rem "DM Sans",system-ui,sans-serif;cursor:pointer;display:inline-grid;place-items:center;text-decoration:none}'+
 '.rbm .pri{background:#ffa81a!important;border-color:#ffa81a!important;color:#1a0f02!important}.rbm .lnk{border:0!important;color:#cbbfae!important;text-decoration:underline;padding:0 6px!important}'+
 '.rbm button:focus-visible,.rbm a:focus-visible{outline:2px solid #ffa81a;outline-offset:2px}'+
 '.rbm.wide .box{max-width:1020px;background:#0f0b08}.rbm .pl{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;padding:0 24px 8px}.rbm .pc{border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:20px;display:grid;gap:10px;align-content:start;position:relative;background:#16110d}'+
 '.rbm .pc.pop{border-color:#ffa81a}.rbm .pc h3{font:400 1.5rem/1 "Instrument Serif",Georgia,serif;margin:0}.rbm .pc .pr{display:flex;gap:10px;align-items:baseline}.rbm .pc .pr b{font:400 2.6rem/1 "Instrument Serif",Georgia,serif}.rbm .pc .pr s{color:#b9ab99}'+
 '.rbm .pc .fr{color:#ffa81a;font-size:.85rem;font-weight:500}.rbm .pc ul{margin:0;padding:0;list-style:none;display:grid;gap:6px;font-size:.92rem;color:#e6dccd}.rbm .pc li::before{content:"+ ";color:#ffa81a}';
 document.head.appendChild(css);
 function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstChild}
 /* ---------- plans ---------- */
 var PL=[['registered','Registered user',50,50,['One-off fee for January registrations','Access to all articles','Membership card']],['advanced','Advanced package',150,100,['Everything in Registered','Full access to the site','Floor plans','Membership card with discounted stays']],['vip','VIP Club',300,150,['Everything in Advanced','One-on-one session','Full access to the books for download','Business plans and floor plans','Membership card with discounted stays']]];
 function plans(o){o=o||{};var m=el('<div class="rbm wide" data-plans="1" role="dialog" aria-modal="true" aria-label="Choose your plan"><div class="box"><div class="bd"><div class="k">Plans</div><h2>'+(o.h||'Choose a plan to join')+'</h2><p>'+(o.p?o.p+' ':'')+'Anyone can create an account. To unlock the site, WhatsApp the admin to pay for a plan and be approved. Articles marked Free are always open to everyone.</p></div><div class="pl">'+PL.map(function(p){return '<div class="pc'+(p[0]==='advanced'?' pop':'')+'"><h3>'+p[1]+'</h3><div class="pr"><b>$'+p[3]+'</b>'+(p[2]>p[3]?'<s>$'+p[2]+'</s>':'')+'</div><div class="fr">Pay the admin on WhatsApp</div><ul>'+p[4].map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul><a class="b pri" target="_blank" rel="noopener" href="https://wa.me/263774280811?text='+encodeURIComponent('Hello Rural BnB, I would like to join the '+p[1]+' ($'+p[3]+'). Please send me the payment details.')+'">WhatsApp the admin to join</a></div>'}).join('')+'</div><div class="bd"><div class="bt"><button class="lnk" data-x>Maybe later</button><a class="b lnk" href="/members/?next=plans">Create an account</a></div></div></div></div>');
  document.body.appendChild(m);m.querySelector('[data-x]').onclick=function(){m.remove();document.body.style.overflow=''};document.body.style.overflow='hidden';m.querySelector('a.b').focus()}
 /* ---------- tour ---------- */
 var S=[['Build','Four areas, one place','Build, Invest, Donate and Stay. Pick an area from the dock at the bottom to explore it.','lodge.jpg'],
 ['Build','Articles library','Hundreds of articles on rural development, tourism and business. Articles marked Free are open to everyone.','land.jpg'],
 ['Archives 2026','Browse the archive your way','Switch between grid, magazine, list, timeline, carousel, stack, reveal and mosaic layouts.','model-2.jpg'],
 ['Share','Share cards','Open any article and make a picture card sized for phones, ready to post on WhatsApp or social media.','starhaven-sketch.jpg'],
 ['Stay','Listings','Browse villages, lodges and community stays across Africa, and search them by name.','stay.jpg'],
 ['Build','Floor plans','Rural lodge and rondavel plans, with renders and sketches, for Advanced and VIP members.','serenity-plans.jpg'],
 ['VIP Club','Business plans','Ready-made business plans for rural ventures, included in the VIP Club.','rondavel-plan.jpg'],
 ['Downloads','Books to download','Books by Carl Joshua Ncube, free to download for VIP Club members and approved members.','meals.jpg'],
 ['Membership','Membership card','Members get a card with discounted stays at Rural BnBs booked through the platform.','host-1.jpg'],
 ['Members','Tokens and notices','Your dashboard shows your tokens and new articles. Create an account, then WhatsApp the admin to be approved.','room-3.jpg']];
 function tour(){var i=0,m=el('<div class="rbm" role="dialog" aria-modal="true" aria-label="Site tour"><div class="box"><img class="hd" alt=""><div class="bd"><div class="dots"></div><div class="k"></div><h2></h2><p></p><div class="bt"><button class="lnk" data-skip>Skip tour</button><span style="display:flex;gap:8px"><button data-back>Back</button><button class="pri" data-next>Next</button></span></div></div></div></div>');
  document.body.appendChild(m);document.body.style.overflow='hidden';
  function end(){m.remove();document.body.style.overflow='';ls('rb-tour','1');setTimeout(plans,250)}
  function draw(){var s=S[i];m.querySelector('img').src='/media/'+s[3];m.querySelector('.k').textContent=s[0]+' · '+(i+1)+' of '+S.length;m.querySelector('h2').textContent=s[1];m.querySelector('p').textContent=s[2];
   m.querySelector('.dots').innerHTML=S.map(function(_,j){return '<i class="'+(j<=i?'on':'')+'"></i>'}).join('');m.querySelector('[data-back]').style.visibility=i?'visible':'hidden';m.querySelector('[data-next]').textContent=i===S.length-1?'See plans':'Next'}
  m.querySelector('[data-skip]').onclick=end;m.querySelector('[data-back]').onclick=function(){if(i>0){i--;draw()}};m.querySelector('[data-next]').onclick=function(){if(i<S.length-1){i++;draw()}else end()};
  document.addEventListener('keydown',function k(e){if(!document.body.contains(m)){document.removeEventListener('keydown',k);return}if(e.key==='Escape')end();if(e.key==='ArrowRight')m.querySelector('[data-next]').click();if(e.key==='ArrowLeft')m.querySelector('[data-back]').click()});
  draw();m.querySelector('[data-next]').focus()}
 window.RuralTour={start:tour,plans:plans};
 function afterOpen(){if(qs.get('tour')==='1'||!ls('rb-tour'))setTimeout(tour,500)}
 /* ---------- countdown ---------- */
 if(preview||live){window.addEventListener('DOMContentLoaded',function(){if(qs.get('tour')==='1'||(!ls('rb-tour')&&!preview))afterOpen()});return}
 var cd=el('<div id="cd" role="timer" aria-label="Countdown to launch"><canvas></canvas><div class="ring"></div><div class="in"><img src="/media/logo.png" alt="Rural BnB Africa"><h1>The new Rural BnB Africa opens on 1 January</h1><p>Build, invest, donate and stay. Something new for rural Africa is almost here.</p><div class="t"><div><b id="cd-d">00</b><span>Days</span></div><div><b id="cd-h">00</b><span>Hours</span></div><div><b id="cd-m">00</b><span>Minutes</span></div><div><b id="cd-s">00</b><span>Seconds</span></div></div></div></div>');
 var pad=function(n){return String(n).padStart(2,'0')};
 function mount(){document.body.appendChild(cd);document.documentElement.style.overflow='hidden';tick();iv=setInterval(tick,250)}
 var iv=null,fired=false;
 function tick(){var left=Math.max(0,target-Date.now()),s=Math.floor(left/1000);cd.querySelector('#cd-d').textContent=pad(Math.floor(s/86400));cd.querySelector('#cd-h').textContent=pad(Math.floor(s%86400/3600));cd.querySelector('#cd-m').textContent=pad(Math.floor(s%3600/60));cd.querySelector('#cd-s').textContent=pad(s%60);if(left<=0&&!fired){fired=true;clearInterval(iv);boom()}}
 function boom(){
  if(reduce){cd.style.transition='opacity .6s';cd.style.opacity='0';setTimeout(function(){cd.remove();document.documentElement.style.overflow='';afterOpen()},650);return}
  cd.classList.add('boom');var cv=cd.querySelector('canvas'),c=cv.getContext('2d'),W=cv.width=innerWidth*devicePixelRatio,H=cv.height=innerHeight*devicePixelRatio,P=[],cols=['#ffa81a','#ff7a1a','#f6efe4','#c2410c','#ffd27a'];
  for(var k=0;k<260;k++){var a=Math.random()*Math.PI*2,v=(4+Math.random()*16)*devicePixelRatio;P.push({x:W/2,y:H/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:(2+Math.random()*4)*devicePixelRatio,c:cols[k%cols.length],l:1})}
  var t0=performance.now(),opened=false;
  (function f(now){var dt=now-t0;c.clearRect(0,0,W,H);P.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=.22*devicePixelRatio;p.vx*=.985;p.l=Math.max(0,1-dt/2600);c.globalAlpha=p.l;c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()});
   if(dt>350){if(!opened){opened=true;cd.classList.add('open')}var r=Math.min(160,(dt-350)/9);cd.style.setProperty('--r',r+'%')}
   if(dt<2700)requestAnimationFrame(f);else{cd.remove();document.documentElement.style.overflow='';afterOpen()}})(t0)}
 if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
})();
