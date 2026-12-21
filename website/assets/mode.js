/* Art / Classic switch. Classic = the same site in a simple black, white and grey look with no effects.
   To undo: remove mode.js and classic.css from the <head> of each page. */
(function(){
/* every new visit starts in Art mode; the choice only lasts while this tab is open */
var m="art";
try{m=sessionStorage.getItem("ivmode")||"art"}catch(e){}
var q=/[?&]mode=(classic|art)/.exec(location.search);
if(q){m=q[1];try{sessionStorage.setItem("ivmode",m);var c=new URL(location.href);c.searchParams.delete("mode");history.replaceState(null,"",c.href)}catch(e){}}
var classic=m==="classic",root=document.documentElement;
if(classic){
 root.classList.add("classic");
 /* the other scripts already switch their effects off for "reduced motion" */
 var mm=window.matchMedia.bind(window);
 window.matchMedia=function(s){return mm(/prefers-reduced-motion:\s*reduce/.test(s)?"all":s)};
}
function svg(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
var IC={
 "work.html":'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
 "vfx.html":'<path d="M5 19L15 9M13 7l4 4M17 3v3M15.500 4.500h3M6 5v4M4 7h4M19 14v4M17 16h4"/>',
 "#characters":'<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
 "tharuka.html":'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 13l-2 2 2 2M17 13l2 2-2 2M13 12l-2 6"/>',
 "academy.html":'<path d="M2 9l10-5 10 5-10 5zM6 11.500V17c3 2.500 9 2.500 12 0v-5.500M22 9v6"/>',
 "about.html":'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-6 8-6s7 1 8 6"/>',
 "stills.html":'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.500" cy="9.500" r="1.500"/><path d="M21 16l-5-5-9 9"/>',
 "fineart.html":'<path d="M12 3a9 9 0 100 18c1.500 0 2-1 1.500-2.200-.5-1.300.3-2.300 1.700-2.300H18a3 3 0 003-3C21 7.500 17 3 12 3z"/><circle cx="7.500" cy="11" r="1"/><circle cx="10.500" cy="7.500" r="1"/><circle cx="15" cy="8" r="1"/>',
 "graphics.html":'<path d="M4 20l4-1L20 7a2.100 2.100 0 00-3-3L5 16zM14 7l3 3"/>',
 "photography.html":'<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13" r="4"/>',
 "#contact":'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/>'
};
/* classic home page: only simple icon buttons, built from the same data the Studio saves */
function home(){
 if(document.body.getAttribute("data-page")!=="home")return;
 var S=window.SITE||{},X=S.explore||window.EXPLORE_DEFAULTS||{},list=[],seen={};
 function has(k){return !!(S[k]&&S[k].length)}
 function put(title,link){
  if(link==="academy.html"&&!(S.academy&&S.academy.visible))link="#contact";
  if(link==="tharuka.html"&&!(S.tharukaInfo&&S.tharukaInfo.enabled))return;
  if(seen[link]||/^\s*(javascript|data):/i.test(link))return;
  seen[link]=1;list.push([title,link]);
 }
 (X.items||[]).forEach(function(x){if(x.on!==false)put(String(x.title||""),String(x.link||"#contact"))});
 if(has("gallery"))put("Stills","stills.html");
 if(has("fineart"))put("Fine Art","fineart.html");
 if(has("graphics"))put("Graphics","graphics.html");
 if(has("photos"))put("Photography","photography.html");
 put("Contact","#contact");
 var box=document.createElement("div");box.id="classicHome";
 list.forEach(function(o){
  var a=document.createElement("a");var k=(/^(graphics|photography)\.html/.exec(o[1])||[])[1];if(k&&!(S.locks&&S.locks[k]===false))a.className="lk";else a.href=o[1];a.innerHTML=svg(IC[o[1]]||'<circle cx="12" cy="12" r="8"/>');
  var t=document.createElement("b");t.textContent=o[0];a.appendChild(t);box.appendChild(a);
 });
 var nav=document.querySelector("nav");nav.parentNode.insertBefore(box,nav.nextSibling);
}
/* black, white and grey everywhere except the artwork itself */
var MEDIA="img,video,iframe,picture";
function art(e){return e.matches(MEDIA)||/url\([^)]*(media\/|ytimg)/.test(getComputedStyle(e).backgroundImage)||/url\([^)]*(media\/|ytimg)/.test(e.style.backgroundImage)}
function hasArt(e){if(art(e))return true;if(e.querySelector(MEDIA))return true;return [].some.call(e.querySelectorAll('[style*="url("]'),art)}
function grey(e){
 [].forEach.call(e.children,function(c){
  if(/^(SCRIPT|STYLE|LINK)$/.test(c.tagName)||art(c))return;
  if(hasArt(c))grey(c);else c.classList.add("ivg");
 });
}
function paint(){[].forEach.call(document.querySelectorAll(".ivg"),function(e){e.classList.remove("ivg")});grey(document.body)}
function watch(){
 var t=0;paint();
 new MutationObserver(function(){clearTimeout(t);t=setTimeout(paint,120)}).observe(document.body,{childList:true,subtree:true});
 window.addEventListener("load",paint);
}
function add(){
 if(classic){history.scrollRestoration="manual";setTimeout(watch,0)}
 var logo=document.querySelector("nav .logo");if(!logo)return;
 if(classic)home();
 var b=document.createElement("button");
 b.type="button";b.className="modesw";b.setAttribute("role","switch");b.setAttribute("aria-checked",classic?"true":"false");
 b.setAttribute("aria-label","Classic mode");b.title=classic?"Switch to Art mode":"Switch to Classic mode";
 b.innerHTML='<i></i><span>Classic</span>';
 b.onclick=function(){
  try{sessionStorage.setItem("ivmode",classic?"art":"classic")}catch(e){}
  history.scrollRestoration="manual";
  var u=new URL(location.href);u.searchParams.set("mode",classic?"art":"classic");u.hash="";location.replace(u.href);
 };
 logo.insertAdjacentElement("afterend",b);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",add);else add();
})();
