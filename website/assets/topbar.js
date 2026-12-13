/* phone: see-through top bar; the page banner runs up behind it */
(function(){var n=document.querySelector("nav");if(!n)return;var mq=window.matchMedia("(max-width:620px)");
function fit(){var h=n.nextElementSibling;while(h&&h.tagName!=="HEADER"&&(h.offsetHeight===0||getComputedStyle(h).position==="fixed"))h=h.nextElementSibling;
 if(!h||h.tagName!=="HEADER")return;var l=n.querySelector(".links a:nth-child(2)");if(mq.matches&&l)n.style.setProperty("--barh",(l.offsetTop-7)+"px");n.style.marginBottom="";h.style.paddingTop="";h.style.minHeight="";
 if(!mq.matches)return;var nh=n.offsetHeight,cs=getComputedStyle(h),pt=parseFloat(cs.paddingTop)||0,mh=parseFloat(cs.minHeight)||0;
 n.style.marginBottom=-nh+"px";h.style.paddingTop=(pt+nh)+"px";if(mh)h.style.minHeight=(mh+nh)+"px"}
function scr(){n.classList.toggle("scrolled",window.scrollY>40)}
fit();scr();window.addEventListener("load",fit);window.addEventListener("resize",fit);window.addEventListener("scroll",scr,{passive:true})})();
