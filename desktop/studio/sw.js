/* Isuru VFX Studio — app shell cache. Always tries the network first, so updates arrive at once. */
var C="ivs-shell-v2",SHELL=["studio.html","studio.css","studio-theme.css","studio-mobile.css","studio-ui.js","studio.js","gh.js","jszip.min.js","icon-192.png","icon-512.png","manifest.webmanifest"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(SHELL)}).catch(function(){}));self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C}).map(function(k){return caches.delete(k)}))}));self.clients.claim()});
self.addEventListener("fetch",function(e){var u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(function(r){if(r.ok&&/\/studio\//.test(u.pathname)){var cp=r.clone();caches.open(C).then(function(c){c.put(e.request,cp)})}return r}).catch(function(){return caches.match(e.request,{ignoreSearch:true})}))});
