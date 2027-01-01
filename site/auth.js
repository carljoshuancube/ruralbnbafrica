/* Rural BnB shared sign-in helper: finds the member's session, or falls back to a visitor pass. */
(function(){
 var AUTH='https://ep-holy-frost-bgku4gce.neonauth.c-9.eu-central-1.aws.neon.tech/neondb/auth';
 var API='https://ep-holy-frost-bgku4gce.apirest.c-9.eu-central-1.aws.neon.tech/neondb/rest/v1';
 var bearer=null,userJwt=null,userTried=false,anon=null,acc=null;
 try{bearer=sessionStorage.getItem('bt')}catch(e){}
 function af(path,opt){opt=opt||{};var h=Object.assign({'Content-Type':'application/json'},opt.headers||{});if(bearer)h.Authorization='Bearer '+bearer;
  return fetch(AUTH+path,Object.assign({credentials:'include'},opt,{headers:h})).then(function(r){var nt=r.headers.get('set-auth-token');if(nt){bearer=nt;try{sessionStorage.setItem('bt',nt)}catch(e){}}return r})}
 var userP=null;
 function user(){try{var sb=sessionStorage.getItem('bt');if(sb&&sb!==bearer){bearer=sb;userTried=false;userJwt=null;acc=null;userP=null}}catch(e){}if(userJwt)return Promise.resolve(userJwt);if(userP)return userP;userTried=true;
  userP=af('/token').then(function(r){return r.ok?r.json():null}).then(function(j){userJwt=j&&(j.token||j.jwt)||null;return userJwt}).catch(function(){return null});return userP}
 function visitor(){if(anon)return Promise.resolve(anon);
  return fetch(AUTH+'/token/anonymous').then(function(r){return r.ok?r.json():null}).then(function(j){anon=j&&(j.token||j.access_token||j.jwt)||null;return anon}).catch(function(){return null})}
 function tok(){return user().then(function(u){return u||visitor()})}
 function call(path,opt){return tok().then(function(t){var h=Object.assign({Accept:'application/json','Content-Type':'application/json'},opt&&opt.headers||{});if(t)h.Authorization='Bearer '+t;
  return fetch(API+path,Object.assign({},opt,{headers:h}))}).then(function(r){if(r.status===401){anon=null;userJwt=null;userTried=false;userP=null;return tok().then(function(t){var h=Object.assign({Accept:'application/json','Content-Type':'application/json'},opt&&opt.headers||{});if(t)h.Authorization='Bearer '+t;return fetch(API+path,Object.assign({},opt,{headers:h}))})}return r})}
 function get(path){return call(path).then(function(r){if(!r.ok)throw new Error('Could not load ('+r.status+')');return r.json()})}
 function rpc(name,args){return call('/rpc/'+name,{method:'POST',body:JSON.stringify(args||{})}).then(function(r){return r.text().then(function(t){var j=null;try{j=JSON.parse(t)}catch(e){}if(!r.ok)throw new Error((j&&j.message||'Request failed ('+r.status+')').replace(/^.*?:\s*/,''));return j})})}
 function access(force){if(acc&&!force)return acc;acc=rpc('my_access').catch(function(){return {signed_in:false,level:0}});return acc}
 function pub(path){return visitor().then(function(t){var h={Accept:'application/json'};if(t)h.Authorization='Bearer '+t;return fetch(API+path,{headers:h})}).then(function(r){if(!r.ok)throw new Error('Could not load ('+r.status+')');return r.json()})}
 function reset(){userJwt=null;userTried=false;acc=null;userP=null}
 window.RuralAuth={reset:reset,pub:pub,af:af,tok:tok,get:get,rpc:rpc,access:access,API:API,AUTH:AUTH};
})();
