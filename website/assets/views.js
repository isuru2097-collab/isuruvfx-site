/* Isuru VFX — small "views" counter on videos (eye icon + count). Counts how many visitors opened/played each video.
   Uses a free public counter (abacus.jasoncameron.dev). If it is unreachable the badge simply stays hidden.
   Owner: open the site once with ?nocount=1 on your own phone/PC so your own clicks are not counted (?nocount=0 turns counting back on). */
(function(){
 var NS="isuruvfx-views",API="https://abacus.jasoncameron.dev",DAY=12*3600*1000,LS=window.localStorage,SS=window.sessionStorage;
 try{var m=/[?&]nocount=(\d)/.exec(location.search);if(m){if(m[1]==="1")LS.setItem("ivv_off","1");else LS.removeItem("ivv_off")}}catch(e){}
 function off(){try{return LS.getItem("ivv_off")==="1"}catch(e){return false}}
 function keyOf(src){if(!src)return"";try{var p=decodeURIComponent(String(src).split("#")[0].split("?")[0]);var b=p.substring(p.lastIndexOf("/")+1).replace(/\.[a-z0-9]+$/i,"");return b.replace(/[^A-Za-z0-9_.\-]/g,"_").slice(0,64)}catch(e){return""}}
 function fmt(n){n=+n||0;if(n>=1e6)return(n/1e6).toFixed(1).replace(/\.0$/,"")+"M";if(n>=1e3)return(n/1e3).toFixed(1).replace(/\.0$/,"")+"K";return String(n)}
 function jget(url){return fetch(url,{cache:"no-store"}).then(function(r){return r.status===404?{value:0}:r.ok?r.json():Promise.reject()})}
 function cached(k){try{var o=JSON.parse(SS.getItem("ivv_c_"+k)||"null");if(o&&Date.now()-o.t<300000)return o.v}catch(e){}return null}
 function setCache(k,v){try{SS.setItem("ivv_c_"+k,JSON.stringify({t:Date.now(),v:v}))}catch(e){}}
 function seen(k){try{var h=JSON.parse(LS.getItem("ivv_h")||"{}");return h[k]&&Date.now()-h[k]<DAY}catch(e){return false}}
 function mark(k){try{var h=JSON.parse(LS.getItem("ivv_h")||"{}");h[k]=Date.now();LS.setItem("ivv_h",JSON.stringify(h))}catch(e){}}
 var EYE='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
 function badge(host,key){
  if(!key||host._ivv)return null;host._ivv=1;
  var b=document.createElement("span");b.className="vws";b.hidden=true;b.title="Views";b.innerHTML=EYE+"<i>0</i>";host.appendChild(b);
  var n=0;
  function show(v){n=+v||0;b.querySelector("i").textContent=fmt(n);b.hidden=false}
  function load(){var c=cached(key);if(c!==null){show(c);return}jget(API+"/get/"+NS+"/"+key).then(function(d){setCache(key,d.value);show(d.value)}).catch(function(){})}
  if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();load()}},{rootMargin:"200px"});io.observe(host)}else load();
  return {hit:function(){if(off()||seen(key))return;mark(key);jget(API+"/hit/"+NS+"/"+key).then(function(d){setCache(key,d.value);show(d.value)}).catch(function(){show(n+1)})}};
 }
 var byKey={};
 /* headless counter: records a view (abacus "hit", day-dedup) but shows NO badge on the public site — used for
    project cards, since those counts are for Isuru's own Studio dashboard only, not for clients to see. */
 function track(key){
  if(!key||byKey[key])return;
  byKey[key]={hit:function(){if(off()||seen(key))return;mark(key);jget(API+"/hit/"+NS+"/"+key).catch(function(){})}};
 }
 function scan(root){
  var i,L;
  L=(root||document).querySelectorAll(".vcard:not([data-ivv])");
  for(i=0;i<L.length;i++){(function(c){c.setAttribute("data-ivv","1");var v=c.querySelector("video");var k=keyOf(v&&(v.getAttribute("src")||v.src));var h=badge(c,k);if(h){byKey[k]=h;c.addEventListener("click",h.hit)}})(L[i])}
  L=(root||document).querySelectorAll(".pvvid:not([data-ivv])");
  for(i=0;i<L.length;i++){(function(w){w.setAttribute("data-ivv","1");var v=w.querySelector("video");if(!v)return;var k=keyOf(v.getAttribute("src")||v.src);var h=badge(w,k);if(h){byKey[k]=h;v.addEventListener("play",h.hit,{once:true})}})(L[i])}
  /* project cards (work.html etc) — counted silently when the project viewer opens (window.ivvHit); no visible badge for clients */
  L=(root||document).querySelectorAll(".pcard:not([data-ivv])");
  for(i=0;i<L.length;i++){(function(c){c.setAttribute("data-ivv","1");var k=c.dataset.pid;if(!k)return;track(k)})(L[i])}
 }
 window.ivvHit=function(key){if(key&&byKey[key])byKey[key].hit()};
 function start(){scan();if("MutationObserver" in window){var t=0;new MutationObserver(function(){clearTimeout(t);t=setTimeout(scan,150)}).observe(document.body,{childList:true,subtree:true})}}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
