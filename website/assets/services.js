/* Home "Creative Services": line icons, one glow ring at a time, slot-machine numbers. Remove services.js + services.css from index.html to undo. */
(function(){
var sec=document.getElementById("services");if(!sec)return;
var calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
var cards=[].slice.call(sec.querySelectorAll(".sv"));
var IC=[[/web|ui|ux/i,'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 13l-2 2 2 2M15 13l2 2-2 2"/>'],
 [/train|class|academy/i,'<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6"/>'],
 [/character/i,'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/>'],
 [/vfx|composit/i,'<path d="M4 20L15 9M17 3v4M15 5h4M7 4v3M5.5 5.5h3M20 12v3M18.5 13.5h3"/>'],
 [/film|cinema|devotion/i,'<path d="M4 10h16v10H4zM4 10l-1-4 15-3 1 4zM8 5l2 4M13 4l2 4"/>'],
 [/./,'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>']];
cards.forEach(function(c){
 var h=c.querySelector("h3"),t=h?h.textContent:"",p=IC.filter(function(x){return x[0].test(t)})[0][1];
 var i=document.createElement("i");i.className="svi";i.setAttribute("aria-hidden","true");
 i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
 c.insertBefore(i,c.firstChild);
});
if(calm)return;
/* glow: card 01, then 02, and so on; only while the section is on screen */
var at=-1,timer=0;
function next(){if(at>=0)cards[at].classList.remove("lit");at=(at+1)%cards.length;void cards[at].offsetWidth;cards[at].classList.add("lit")}
/* numbers: a reel that counts up from 0, slides and settles on the real figure */
var nums=[].slice.call(sec.querySelectorAll(".st b"));
nums.forEach(function(b){
 var v=b.textContent,m=v.match(/^(\d+)(.*)$/);if(!m)return;
 var to=+m[1],n=Math.min(to,18),seq=[],k;
 for(k=0;k<=n;k++)seq.push(n?Math.round(to*k/n):to);
 b.setAttribute("aria-label",v);
 b.innerHTML='<span class="slot" aria-hidden="true"><span>'+seq.map(function(d){return "<em>"+d+"</em>"}).join("")+'</span></span>';
 if(m[2]){var x=document.createElement("span");x.className="sfix";x.setAttribute("aria-hidden","true");x.textContent=m[2];b.appendChild(x)}
});
function spin(){
 var reels=[].slice.call(sec.querySelectorAll(".st .slot>span"));
 reels.forEach(function(r){r.style.transition="none";r.style.transform="translateY(0)"});
 void sec.offsetWidth;
 reels.forEach(function(r,i){r.style.transition="transform "+(1.6+i*.25)+"s cubic-bezier(.3,.6,.2,1)";r.style.transform="translateY("+(-(r.children.length-1)*1.2)+"em)"});
}
var st=document.getElementById("stats");
if(!("IntersectionObserver" in window)){spin();return}
new IntersectionObserver(function(es){
 clearInterval(timer);
 if(es[0].isIntersecting){next();timer=setInterval(next,2400)}
},{threshold:.05}).observe(document.getElementById("svc"));
new IntersectionObserver(function(es){if(es[0].isIntersecting)spin()},{threshold:.6}).observe(st);
st.addEventListener("click",spin);
})();
