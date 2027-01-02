/* Tells the admin who is online: a quiet "I'm here" ping once a minute while a signed-in member has the site open. */
(function(){
 function has(){try{return !!(sessionStorage.getItem('bt')||localStorage.getItem('rb-bt'))}catch(e){return false}}
 function ping(){
  if(document.hidden||!has()||!window.RuralAuth||!RuralAuth.rpc)return;
  RuralAuth.rpc('ping',{p_page:location.pathname}).catch(function(){});
 }
 setTimeout(ping,4000);setInterval(ping,60000);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(ping,500)});
})();
