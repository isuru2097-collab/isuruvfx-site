/* Isuru VFX — cinematic scroll motion (GSAP + ScrollTrigger, works with Lenis smooth scroll)
   1) hero parallax  2) headings rise letter by letter  3) characters float slower than the page
   Turn off: Studio -> set SITE.settings.motion = false  (or delete assets/motion.js) */
(function(){
 var S=window.SITE||{};if(S.settings&&S.settings.motion===false)return;
 if(!window.gsap||!window.ScrollTrigger)return;
 if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 gsap.registerPlugin(ScrollTrigger);
 var mob=innerWidth<760;
 if(window.__lenis)window.__lenis.on("scroll",ScrollTrigger.update);

 /* 1 — hero: background drifts slower, title rises faster and fades (film-poster depth) */
 var hero=document.getElementById("hero"),sl=document.getElementById("slides"),hb=hero&&hero.querySelector(".hbox");
 if(hero&&sl&&hb){
  gsap.timeline({scrollTrigger:{trigger:hero,start:"top top",end:"bottom top",scrub:.6}})
   .fromTo(sl,{yPercent:0,scale:1.02},{yPercent:mob?14:30,scale:1.08,ease:"none"},0)
   .to(hb,{yPercent:mob?-10:-22,autoAlpha:.1,ease:"none"},0);
 }

 /* 2 — section headings: letters rise in one by one when they enter the screen */
 function split(h){if(h.dataset.split)return[];h.dataset.split="1";var label=h.textContent.trim();var chars=[];
  (function walk(n){[].slice.call(n.childNodes).forEach(function(c){
   if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return}
     var ws=document.createElement("span");ws.className="sw";ws.setAttribute("aria-hidden","true");w.split("").forEach(function(ch){var s=document.createElement("span");s.className="sc";s.textContent=ch;ws.appendChild(s);chars.push(s)});f.appendChild(ws)});c.replaceWith(f)}
   else if(c.nodeType===1&&!/^(SVG|IMG|BR)$/i.test(c.tagName))walk(c)})})(h);
  h.setAttribute("aria-label",label);return chars}
 [].slice.call(document.querySelectorAll("body>section>h2,.phead h1")).forEach(function(h){var cs=split(h);if(!cs.length)return;
  gsap.from(cs,{yPercent:70,autoAlpha:0,rotate:4,duration:.9,ease:"power3.out",stagger:{each:mob?.02:.035},scrollTrigger:{trigger:h,start:"top 88%",once:true}});
  var sub=h.nextElementSibling;if(sub&&sub.classList.contains("sub"))gsap.from(sub,{y:18,autoAlpha:0,duration:.9,delay:.25,ease:"power2.out",scrollTrigger:{trigger:h,start:"top 88%",once:true}})});

 /* 3 — framed characters float a little slower than the page */
 [].slice.call(document.querySelectorAll(".cframe")).forEach(function(f){var d=mob?18:60;
  gsap.fromTo(f,{y:d},{y:-d,ease:"none",scrollTrigger:{trigger:f.parentNode,start:"top bottom",end:"bottom top",scrub:.8}})});

 addEventListener("load",function(){ScrollTrigger.refresh()});setTimeout(function(){ScrollTrigger.refresh()},1500);
})();
