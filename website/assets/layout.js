/* Isuru VFX — position & scale for character PNGs (set in Studio → 🎯 Position & Scale).
   Saved in SITE.layout = { slot: {x:%, y:%, s:scale} }. Desktop / computer view only.
   In the Studio live preview (?preview=1) the chosen image can be dragged (move) and mouse-wheeled (size). */
(function(){
"use strict";
var S=window.SITE||{},L=S.layout||{};
var SEL={aboutSide:".cf-about-side",expSide:".cf-exp-side",eduSide:".cf-edu-side",contactLeft:"img.cside.l",contactRight:"img.cside.r",masterImg:".mlart",masterBg:".mlbg",masterTitle:".mlbigt"};
function num(v,d){v=parseFloat(v);return isFinite(v)?v:d}
function apply(slot,v){var e=document.querySelector(SEL[slot]);if(!e)return null;v=v||{};var x=num(v.x,0),y=num(v.y,0),sc=num(v.s,1);
 /* GSAP (scroll animation) owns transforms on some elements: let it combine our move/size with its own motion */
 if(window.gsap&&e.classList.contains("cframe")){if(innerWidth>860)gsap.set(e,{xPercent:x,yPercent:y,scale:sc});return e}
 e.style.setProperty("--lx",x+"%");e.style.setProperty("--ly",y+"%");e.style.setProperty("--ls",sc);e.setAttribute("data-lay","");return e}
function all(){Object.keys(SEL).forEach(function(k){if(L[k])apply(k,L[k])})}
all();setTimeout(all,400);
if(!/[?&]preview=1/.test(location.search)||window.parent===window)return;

var cur=null,el=null;
function send(){parent.postMessage({type:"ivLayoutSet",slot:cur,v:L[cur]},"*")}
function clearEdit(){if(el){el.classList.remove("lay-edit");el.onpointerdown=null;el.onwheel=null}el=null}
function setEdit(slot){clearEdit();cur=slot;if(!slot)return;L[slot]=L[slot]||{x:0,y:0,s:1};el=apply(slot,L[slot]);
 if(!el){parent.postMessage({type:"ivLayoutMissing",slot:slot},"*");return}
 el.classList.add("lay-edit");
 try{var r=el.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight){var y=scrollY+r.top-innerHeight*.15;if(window.__lenis)window.__lenis.scrollTo(y,{immediate:true});else scrollTo(0,y)}}catch(x){}
 el.onpointerdown=function(e){e.preventDefault();e.stopPropagation();var v=L[cur],sx=e.clientX,sy=e.clientY,x0=num(v.x,0),y0=num(v.y,0),w=el.offsetWidth||1,h=el.offsetHeight||1;
  try{el.setPointerCapture(e.pointerId)}catch(x){}
  el.onpointermove=function(m){v.x=Math.round((x0+(m.clientX-sx)/w*100)*10)/10;v.y=Math.round((y0+(m.clientY-sy)/h*100)*10)/10;apply(cur,v)};
  el.onpointerup=el.onpointercancel=function(){el.onpointermove=null;send()}};
 el.onwheel=function(e){e.preventDefault();e.stopPropagation();var v=L[cur];v.s=Math.round(Math.min(3,Math.max(.3,num(v.s,1)*(e.deltaY<0?1.04:1/1.04)))*100)/100;apply(cur,v);clearTimeout(el._t);el._t=setTimeout(send,250)};
 parent.postMessage({type:"ivLayoutReady",slot:slot},"*")}
addEventListener("message",function(ev){var d=ev.data||{};
 if(d.type==="ivLayout"){L=d.layout||{};all();if(cur&&L[cur])apply(cur,L[cur])}
 if(d.type==="ivLayoutEdit")setEdit(d.slot)});
parent.postMessage({type:"ivLayoutHello"},"*");
})();
