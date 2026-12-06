/* Isuru VFX — smooth inertial scrolling + sections that slide over each other like pages */
(function(){
var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
var secs=[].slice.call(document.querySelectorAll("body>section,body>.mqwrap"));
secs.forEach(function(s,i){s.classList.add("sheet");s.style.zIndex=10+i});
["pv","lb"].forEach(function(id){var e=document.getElementById(id);if(e)e.setAttribute("data-lenis-prevent","")});
if(reduce||!window.Lenis)return;
var lenis=new Lenis({lerp:.085,smoothWheel:true,wheelMultiplier:.95,anchors:{offset:-70}});
window.__lenis=lenis;
function raf(t){lenis.raf(t);requestAnimationFrame(raf)}requestAnimationFrame(raf);
/* the page underneath sinks back a little while the next one slides over it */
function upd(){var vh=innerHeight;for(var i=0;i<secs.length-1;i++){var cur=secs[i],nx=secs[i+1],r=nx.getBoundingClientRect();var k=Math.max(0,Math.min(1,(vh-r.top)/vh));cur.style.setProperty("--k",k.toFixed(3))}}
lenis.on("scroll",upd);addEventListener("resize",upd);upd();
/* stop smooth scroll while the project viewer / lightbox is open */
var obs=new MutationObserver(function(){var open=[].some.call(document.querySelectorAll("#pv,#lb"),function(e){return e.classList.contains("on")});if(open)lenis.stop();else lenis.start()});
["pv","lb"].forEach(function(id){var e=document.getElementById(id);if(e)obs.observe(e,{attributes:true,attributeFilter:["class","style"]})});
})();
