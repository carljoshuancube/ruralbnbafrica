/* Keeps the sign-in token on this site so members stay logged in across pages, tabs and restarts.
   (The sign-in service lives on another web address, so the browser often blocks its own cookie.) */
(function(){try{var S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem;
 S.getItem=function(k){if(k==='bt'&&this===window.sessionStorage){var v=g.call(this,k);if(v)return v;try{v=g.call(window.localStorage,'rb-bt');if(v){s.call(this,k,v)}return v}catch(e){return null}}return g.call(this,k)};
 S.setItem=function(k,v){if(k==='bt'&&this===window.sessionStorage){try{s.call(window.localStorage,'rb-bt',v)}catch(e){}}return s.call(this,k,v)};
 S.removeItem=function(k){if(k==='bt'&&this===window.sessionStorage){try{r.call(window.localStorage,'rb-bt')}catch(e){}}return r.call(this,k)}}catch(e){}})();

/* Affiliate links: remember ?ref=CODE so the sign-up can be credited to the member who shared it. */
(function(){try{var m=/[?&]ref=([A-Za-z0-9]{4,20})/.exec(location.search);if(m)localStorage.setItem('rb-ref',m[1].toUpperCase())}catch(e){}})();
