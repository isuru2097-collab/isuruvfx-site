/* Isuru VFX — website script. Content comes from data.js (window.SITE), edited by Isuru VFX Studio. */
(function(){
"use strict";
var S=window.SITE||{};
/* Graphics / Photography lock (Studio switch). Locked unless switched off: pictures stay on the Home page, the sub page cannot be opened. */
function locked(k){return !(S.locks&&S.locks[k]===false)}
(function(){var pg=document.body.getAttribute("data-page");
 if((pg==="graphics"||pg==="photography")&&locked(pg)&&!/[?&]preview=1/.test(location.search))location.replace("index.html");
 document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]"),m=a&&/(^|\/)(graphics|photography)\.html/.exec(a.getAttribute("href"));if(m&&locked(m[2])){e.preventDefault();e.stopPropagation()}},true)})();
function $(s){return document.querySelector(s)}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function isVid(p){return /\.(mp4|webm|mov|m4v)$/i.test(p||"")}
function isEmb(p){return /^embed:(youtube|vimeo):[\w-]+$/.test(p||"")}
function embUrl(p){var m=/^embed:(youtube|vimeo):([\w-]+)$/.exec(p||"");if(!m)return "";return m[1]==="youtube"?"https://www.youtube-nocookie.com/embed/"+m[2]+"?autoplay=1&rel=0&modestbranding=1":"https://player.vimeo.com/video/"+m[2]+"?autoplay=1&title=0&byline=0"}
function itemKey(x){return x.embed?"embed:"+x.embed:x.src}
function safeUrl(u){return /^https?:\/\//i.test(u||"")?u:""}
var set=S.settings||{};
var LOGO=(S.brand&&S.brand.logo)||"";

/* ---------- watermark ---------- */
if(set.watermark===false)document.body.classList.add("nowm");
if(LOGO)document.documentElement.style.setProperty("--wmlogo","url('"+LOGO.replace(/'/g,"%27")+"')");
function wm(){var i=el("i","wm"+(LOGO?" logo-on":""));return i}

/* ---------- nav logo ---------- */
var lg=$("#logo");
if(LOGO){var li=el("img");li.src=LOGO;li.alt="Isuru Sampath";lg.appendChild(li)}else{lg.innerHTML="ISURU<b style='color:var(--ac)'>VFX</b>"}

if(S.academy&&S.academy.visible){var aca=el("a",null,"Academy");aca.href="academy.html";aca.style.color="var(--ac)";$("nav .links").appendChild(aca)}
/* nav: message icon -> contact message box */
(function(){var n=document.querySelector("nav");if(!n||document.getElementById("navMsg"))return;var a=document.createElement("a");a.id="navMsg";a.className="navmsg";a.setAttribute("aria-label","Send a message");a.title="Send a message";
 a.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L4 21l1.4-4.4A8.5 8.5 0 1 1 21 12z"/><path d="M8.5 10.5h7M8.5 13.8h4.5"/></svg>';
 var home=(document.body.getAttribute("data-page")||"home")==="home";a.href=home?"#contact":"index.html#contact";
 a.onclick=function(e){var t=document.getElementById("msgbox")||document.getElementById("contact");if(home&&t){e.preventDefault();t.scrollIntoView({behavior:"smooth",block:"start"});setTimeout(function(){var i=t.querySelector("input:not([name=hp]),textarea");if(i)try{i.focus({preventScroll:true})}catch(x){}},900)}};
 n.appendChild(a)})();
/* nav: call icon (first phone in Contact) */
(function(){var n=document.querySelector("nav"),S=window.SITE||{},ph=((S.contact||{}).phones||[])[0];if(!n||!ph||document.getElementById("navCall"))return;var num=String(ph).replace(/[^\d+]/g,"");if(!num)return;
 var a=document.createElement("a");a.id="navCall";a.className="navmsg navcall";a.href="tel:"+num;a.setAttribute("aria-label","Call "+ph);a.title="Call "+ph;
 a.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
 var m=document.getElementById("navMsg");if(m)n.insertBefore(a,m);else n.appendChild(a)})();
if(S.academy&&S.academy.visible){(function(){var hb=document.querySelector(".hbox");if(!hb)return;var w=el("div","acawrap"),b=el("a","acabtn");b.href="academy.html";
 b.appendChild(el("span","acaic","🎓"));var tx=el("span","acatx");tx.appendChild(el("b",null,"Join "+(S.academy.title||"the Academy")));tx.appendChild(el("small",null,(S.academy.siHead||"සම්පූර්ණයෙන්ම සිංහලෙන්")+" · AI classes"));b.appendChild(tx);b.appendChild(el("span","acaarr","→"));w.appendChild(b);hb.appendChild(w)})()}
/* ---------- hero ---------- */
var B=S.brand||{};
$("#tagline").textContent=B.tagline||"";
/* hero poster title: one word per line + brain line art drawn on arrival */
(function(){var h=$("#heroTitle"),t=B.heroTitle||"";
 if(B.heroFont){var st=document.createElement("style");st.textContent="@font-face{font-family:'HeroFont';src:url('"+String(B.heroFont).replace(/'/g,"%27")+"');font-display:swap}";document.head.appendChild(st);document.documentElement.classList.add("has-herofont")}
 var words=[];t.replace(/\*([^*]+)\*|(\S+)/g,function(m,a,b){if(a)a.split(/\s+/).forEach(function(x){words.push({w:x,hi:true})});else words.push({w:b,hi:false});return m});
 var poster=words.length>=2&&words.length<=4;
 if(poster){h.classList.add("poster");words.forEach(function(x,i){var sp=el("span","pw"+(x.hi?" hi":""),x.w);sp.style.setProperty("--d",(0.35+i*0.18)+"s");h.appendChild(sp)})}
 else t.split(/(\*[^*]+\*)/).forEach(function(part){if(/^\*[^*]+\*$/.test(part))h.appendChild(el("span",null,part.slice(1,-1)));else if(part)h.appendChild(document.createTextNode(part))});
 if(!poster||B.heroBrain===false)return;
 var svg='<svg class="brain" viewBox="0 0 640 500" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">'+
 '<g class="bo">'+
 '<path pathLength="1" d="M160 312C116 302 90 262 98 214C104 166 134 130 176 114C198 74 246 48 296 58C338 38 398 44 428 74C474 76 514 110 520 156C554 182 562 232 542 270C536 308 506 334 470 336C454 358 424 368 394 360C372 380 336 386 314 370L304 412C302 432 288 442 272 440L264 394C232 398 202 384 190 360C168 356 154 338 160 312Z"/>'+
 '<path pathLength="1" d="M394 360C400 388 434 400 460 386C480 376 484 352 470 336"/>'+
 '<path pathLength="1" d="M300 60C306 120 288 172 334 186"/></g>'+
 '<g class="bg">'+
 ['M186 146C214 156 220 190 248 188C274 186 270 154 300 154','M318 86C318 114 346 124 360 110C376 94 400 104 394 130','M430 96C420 124 448 140 470 128','M480 168C454 178 464 212 494 212','M124 226C154 220 164 250 194 246C224 242 220 210 254 210C288 210 284 246 316 246','M340 190C360 210 390 200 400 224C410 248 440 244 450 258','M500 246C480 262 490 292 514 292','M206 306C236 296 250 326 280 316C306 306 316 336 346 326C376 316 382 340 408 336','M262 272C282 262 302 278 324 268','M150 270C170 262 176 286 196 282','M420 290C440 300 456 286 476 298'].map(function(d){return '<path pathLength="1" d="'+d+'"/>'}).join("")+'</g>'+
 '<g class="bs">'+[[428,74,486,22],[520,156,590,128],[98,214,30,190],[296,58,290,6],[542,270,606,292],[176,114,120,62],[470,336,536,392]].map(function(a){return '<path pathLength="1" d="M'+a[0]+' '+a[1]+'L'+a[2]+' '+a[3]+'"/><circle cx="'+a[2]+'" cy="'+a[3]+'" r="5"/>'}).join("")+'</g></svg>';
 var wrap=el("div","brainwrap");wrap.innerHTML=svg;h.parentNode.insertBefore(wrap,h);
 var yrs=S.years||"12+";var bd=el("div","hbadge");bd.setAttribute("aria-hidden","true");bd.innerHTML='<svg viewBox="0 0 120 120"><defs><path id="hbc" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><text><textPath href="#hbc">VFX · 3D · AI ARTIST · YEARS OF CRAFT · </textPath></text></svg><b>'+String(yrs).replace(/[<>&]/g,"")+'</b>';h.appendChild(bd);
 requestAnimationFrame(function(){document.querySelector(".hero").classList.add("drawn")});
})();
$("#heroText").textContent=B.heroText||"";

/* social icons */
var ICON={
 behance:'<b>Bē</b>',
 youtube:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2C.5 9.1.5 12 .5 12s0 2.9.5 4.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-4.8.5-4.8s0-2.9-.5-4.8zM9.7 15.5v-7l6 3.5-6 3.5z"/></svg>',
 instagram:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
 linkedin:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>',
 facebook:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8.5V6.6c0-.9.6-1.1 1-1.1h2.6V1.6L14 1.6c-4 0-4.9 3-4.9 4.9v2H6.8v4h2.3V22H14v-9.5h3.3l.4-4H14z"/></svg>',
 tiktok:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.3v13.2a2.8 2.8 0 1 1-2-2.7V10.1a6.1 6.1 0 1 0 5.3 6V9.4a7.5 7.5 0 0 0 4.4 1.4V7.5a4.3 4.3 0 0 1-3.3-1.7z"/></svg>'
};
function socials(){var w=el("span","soc"),so=(S.contact&&S.contact.socials)||{};
 Object.keys(ICON).forEach(function(k){var u=safeUrl(so[k]);if(!u)return;var a=el("a");a.href=u;a.target="_blank";a.rel="noopener";a.title=k.charAt(0).toUpperCase()+k.slice(1);a.setAttribute("aria-label",a.title);a.innerHTML=ICON[k];w.appendChild(a)});return w}
$("#heroSoc").replaceWith(socials());

/* cover slideshow (images + short videos) */
(function(){var cv=(S.covers||[]).filter(function(c){return c&&c.src}),sw=$("#slides");if(!cv.length||(document.body.getAttribute("data-page")||"home")!=="home")return;$("#shade").style.display="block";
 /* new random order on every visit */
 for(var i=cv.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=cv[i];cv[i]=cv[j];cv[j]=t}
 var slides=cv.map(function(c,n){var d=el("div","sl"+(n===0?" on":""));d._c=c;sw.appendChild(d);return d});
 /* per-image alignment chosen in Studio -> Cover Slideshow -> Align (S.coverPos) */
 var phone=matchMedia("(max-width:820px)");
 function align(d){var m=d._m;if(!m)return;var a=(S.coverPos||{})[d._c.src]||{},p=(phone.matches?a.m:a.d)||{},x=p.x==null?50:p.x,y=p.y==null?50:p.y,z=p.z||1,at=x+"% "+y+"%";
  if(d._v)m.style.objectPosition=at;else m.style.backgroundPosition=at;m.style.transformOrigin=at;m.style.transform=z>1?"scale("+z+")":""}
 if(phone.addEventListener)phone.addEventListener("change",function(){slides.forEach(align)});
 function load(d){if(d._ld)return;d._ld=1;var c=d._c;if(c.type==="video"||isVid(c.src)){var v=el("video");v.src=c.src;v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.loop=cv.length===1;d.appendChild(v);d._v=v;d._m=v}else{var m=d._m=el("div","slm");m.style.backgroundImage="url('"+c.src.replace(/'/g,"%27")+"')";d.appendChild(m)}align(d)}
 load(slides[0]);if(slides[1])load(slides[1]);
 var k=0,timer=null;
 function play(d){if(d._v){try{d._v.currentTime=0;var p=d._v.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}}
 function schedule(){clearTimeout(timer);if(slides.length<2)return;var d=slides[k];
  if(d._v){var v=d._v,done=false;var go=function(){if(done)return;done=true;next()};v.onended=go;timer=setTimeout(go,Math.min(((v.duration||8)*1000)+200,20000));if(!v.duration)v.onloadedmetadata=function(){clearTimeout(timer);timer=setTimeout(go,Math.min(v.duration*1000+200,20000))}}
  else timer=setTimeout(next,9000)}
 function next(){var o=slides[k];o.classList.remove("on");o.classList.add("out");k=(k+1)%slides.length;var n=slides[k];load(n);n.classList.add("on");play(n);load(slides[(k+1)%slides.length]);
  setTimeout(function(){o.classList.remove("out");if(o._v)o._v.pause()},3600);schedule()}
 play(slides[0]);schedule();
 document.addEventListener("visibilitychange",function(){if(document.hidden)clearTimeout(timer);else schedule()});
})();

/* ---------- hero image strip: unique images only, endless move, random swaps, own aspect ratio ---------- */
(function(){var strip=document.getElementById("hstrip"),tk=document.getElementById("hstk");if(!strip)return;
 var pool=[];(S.strip||[]).forEach(function(p){if(p&&!isVid(p)&&pool.indexOf(p)<0)pool.push(p)});
 if(!pool.length){strip.style.display="none";document.querySelector(".hero").classList.add("nostrip");return}
 function shuffle(a){for(var i=a.length-1;i>0;i--){var r=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[r];a[r]=t}return a}
 var ratio={},queue=[],GAP=3;
 function shown(){return [].map.call(tk.children,function(d){return d._cur})}
 function nextImg(){var s=shown();for(var tries=0;tries<pool.length*2;tries++){if(!queue.length)queue=shuffle(pool.slice());var p=queue.shift();if(s.indexOf(p)<0)return p}return null}
 function H(){var d=tk.firstChild;return d?d.offsetHeight:200}
 function fit(d){d.style.width=Math.round(H()*(ratio[d._cur]||1.5))+"px"}
 function setImg(d,src,instant){var on=d.querySelector("img.on"),off=d.querySelector("img:not(.on)");d._cur=src;
  off.onload=function(){ratio[src]=off.naturalWidth/off.naturalHeight;if(d._cur!==src)return;fit(d);if(instant){off.style.transition="none";on.style.transition="none"}off.classList.add("on");on.classList.remove("on");if(instant)setTimeout(function(){off.style.transition="";on.style.transition=""},50)};off.src=src}
 function mk(src){var d=el("div","ht");var a=el("img","on"),b=el("img");a.alt=b.alt="";a.draggable=b.draggable=false;d.appendChild(a);d.appendChild(b);d.onclick=function(){openLb(pool,pool.indexOf(d._cur))};tk.appendChild(d);setImg(d,src,true);return d}
 tk.style.animation="none";
 var need=Math.ceil(innerWidth/(H()*0.55))+2,count=Math.min(pool.length,need);
 for(var i=0;i<count;i++){var p=nextImg();if(!p)break;mk(p)}
 // only when there are too few images to fill the screen width, repeat some (never side by side)
 setTimeout(function(){var tw=0;[].forEach.call(tk.children,function(d){tw+=d.offsetWidth+GAP});var j=0;while(tw<innerWidth+400&&pool.length>1&&j<40){var d=mk(pool[j%pool.length]);tw+=d.offsetWidth+GAP;j++}},1500);
 addEventListener("resize",function(){[].forEach.call(tk.children,fit)});
 var x=0,last=performance.now(),SPEED=45,hover=false;
 strip.addEventListener("mouseenter",function(){hover=true});strip.addEventListener("mouseleave",function(){hover=false});
 function step(now){var dt=Math.min(.05,(now-last)/1000);last=now;
  if(!hover&&!document.hidden&&!matchMedia("(prefers-reduced-motion:reduce)").matches){x-=SPEED*dt;
   var f=tk.firstChild;if(f){var w=f.offsetWidth+GAP;if(-x>=w){x+=w;tk.appendChild(f);var p=nextImg();if(p)setImg(f,p,true)}}
   tk.style.transform="translateX("+x.toFixed(2)+"px)"}
  requestAnimationFrame(step)}
 requestAnimationFrame(step);
 if(pool.length>tk.children.length){setInterval(function(){if(document.hidden||hover)return;var vis=[].filter.call(tk.children,function(d){var r=d.getBoundingClientRect();return r.left>0&&r.right<innerWidth});if(!vis.length)return;var d=vis[Math.floor(Math.random()*vis.length)];var p=nextImg();if(p)setImg(d,p,false)},2200)}
})();

/* ---------- lightbox with prev/next ---------- */
var LB={list:[],i:0};
function openLb(list,i){LB.list=list;LB.i=i;$("#lb").classList.toggle("multi",list.length>1);showLb();$("#lb").classList.add("on")}
function showLb(){var src=LB.list[LB.i],c=$("#lbc"),w=el("div","lbw");c.innerHTML="";
 if(isEmb(src)){var f=el("iframe","lbemb");f.src=embUrl(src);f.allow="autoplay; fullscreen; picture-in-picture";f.allowFullscreen=true;f.setAttribute("frameborder","0");f.referrerPolicy="strict-origin-when-cross-origin";w.appendChild(f);c.appendChild(w);return}
 if(isVid(src)){var v=el("video");v.src=src;v.controls=true;v.autoplay=true;v.playsInline=true;v.setAttribute("controlslist","nodownload noplaybackrate");v.disablePictureInPicture=true;w.appendChild(v)}
 else{var im=el("img");im.src=src;im.alt="";im.draggable=false;w.appendChild(im)}
 w.appendChild(wm());c.appendChild(w)}
function closeLb(){$("#lb").classList.remove("on");$("#lbc").innerHTML=""}
function step(d){if(LB.list.length<2)return;LB.i=(LB.i+d+LB.list.length)%LB.list.length;showLb()}
$("#lbx").onclick=closeLb;$("#lbp").onclick=function(e){e.stopPropagation();step(-1)};$("#lbn").onclick=function(e){e.stopPropagation();step(1)};
$("#lb").onclick=function(e){if(e.target.id==="lb"||e.target.id==="lbc")closeLb()};
document.addEventListener("keydown",function(e){if(!$("#lb").classList.contains("on")){if(e.key==="Escape"&&$("#pv").classList.contains("on"))closePV();return}if(e.key==="Escape")closeLb();if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1)});
(function(){var x0=null;$("#lb").addEventListener("touchstart",function(e){x0=e.touches[0].clientX},{passive:true});$("#lb").addEventListener("touchend",function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)step(dx<0?1:-1);x0=null},{passive:true})})();

/* ---------- projects ---------- */
function fmtDate(d){if(!d)return"";var m=/^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(d);if(!m)return d;var M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+m[2]-1];return (m[3]?(+m[3])+" ":"")+M+" "+m[1]}
function dateKey(d){var m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(d||"");return m?(m[1]+(m[2]||"00")+(m[3]||"00")):""}
var manualOrder=(S.settings||{}).projectOrder==="manual";
var projs=(S.projects||[]).filter(function(p){return !p.hidden}).map(function(p,i){return {p:p,i:i,k:dateKey(p.date)}}).sort(function(a,b){if(!manualOrder&&a.k!==b.k){if(!a.k)return 1;if(!b.k)return -1;return a.k<b.k?1:-1}return a.i-b.i}).map(function(x){return x.p});
/* ---------- work: categories, showreel, featured, clean cards ---------- */
var PAGE=(document.body.getAttribute("data-page")||"home");
var CATS=(S.categories&&S.categories.length?S.categories:["Commercials","Mythology & Devotional","Beauty & Fashion","Short Films"]).slice();
function pThumb(p){return p.thumb||((p.items||[]).filter(function(x){return x.src&&!isVid(x.src)})[0]||{}).src||((p.items||[]).filter(function(x){return x.embed&&/^https:\/\//.test(x.thumb||"")})[0]||{}).thumb}
function pVideo(p){return ((p.items||[]).filter(function(x){return x.src&&isVid(x.src)})[0]||{}).src}
function mDate(d){var m=/^(\d{4})-(\d{2})/.exec(d||"");return m?["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+m[2]-1]+" "+m[1]:(d||"")}
function bigShape(c,w,h){var f=c.parentNode;if(f&&f.classList.contains("dk"))f.classList.toggle("tall",h>w*.95)}
function pCard(p,big){var c=el("article","pcard"+(big?" big":""));c.tabIndex=0;if(p.id)c.dataset.pid=p.id;var im=el("div","pimg"),th=pThumb(p);
 if(th){var i=el("img");i.src=th;i.alt=p.name||"";i.loading="lazy";i.decoding="async";if(big)i.onload=function(){bigShape(c,i.naturalWidth,i.naturalHeight)};im.appendChild(i)}else{var fv=pVideo(p);if(fv){var v=el("video");v.src=fv;v.muted=true;v.preload="metadata";if(big)v.onloadedmetadata=function(){bigShape(c,v.videoWidth,v.videoHeight)};im.appendChild(v)}}
 im.appendChild(wm());if(pVideo(p)||(p.items||[]).some(function(x){return x.embed}))im.appendChild(el("span","pplay","▶"));im.appendChild(el("span","pview","View project →"));c.appendChild(im);
 var m=el("div","pmeta");if(p.category)m.appendChild(el("span","pcat",p.category));m.appendChild(el("h3",null,p.name||""));var sub=[mDate(p.date)];if(p.role)sub.push(p.role);m.appendChild(el("span","pdate",sub.filter(Boolean).join(" · ")));c.appendChild(m);
 c.onclick=function(){openPV(p)};c.onkeydown=function(e){if(e.key==="Enter")openPV(p)};return c}
(function(){var g=$("#projGrid"),tabs=$("#ptabs"),feat=$("#feat"),more=$("#morew");if(!projs.length){g.appendChild(el("div","empty","Projects coming soon."));tabs.style.display=more.style.display="none";return}
 var used=CATS.filter(function(c){return projs.some(function(p){return p.category===c})});if(projs.some(function(p){return !p.category||CATS.indexOf(p.category)<0}))used.push("Other");
 var WIDE=matchMedia("(min-width:1001px)").matches&&projs.length>=4,NF=WIDE||(matchMedia("(max-width:620px)").matches&&projs.length>=4)?4:3,featured=PAGE==="home"?projs.slice().sort(function(){return Math.random()-.5}).slice(0,NF):[];
 var cur="All";
 function inCat(p,c){return c==="All"||(c==="Other"?(!p.category||CATS.indexOf(p.category)<0):p.category===c)}
 function draw(){g.innerHTML="";feat.innerHTML="";var all=cur==="All",list=projs.filter(function(p){return inCat(p,cur)});
  if(all&&featured.length>=2){feat.className="feat "+(WIDE&&featured.length===4?"dk":"n"+featured.length);featured.forEach(function(p,n){feat.appendChild(pCard(p,n===0&&(NF===3||WIDE)))});list=list.filter(function(p){return featured.indexOf(p)<0});more.style.display=list.length?"":"none"}else more.style.display="none";
  if(PAGE==="home"){list=[];more.style.display="none";g.style.display="none"}
  list.forEach(function(p){g.appendChild(pCard(p))});
  var oldA=document.getElementById("allwork");if(oldA)oldA.remove();if(PAGE==="home"){var aw=el("div","allwork");aw.id="allwork";aw._projs=projs;var a=el("a","btn","View all "+projs.length+" projects →");a.href="work.html";aw.appendChild(a);g.parentNode.insertBefore(aw,g.nextSibling);if(window.ivAllWork)window.ivAllWork(aw)}[].forEach.call(tabs.children,function(b){b.classList.toggle("on",b.dataset.c===cur);b.setAttribute("aria-selected",b.dataset.c===cur)})}
 if(used.length>1&&PAGE!=="home"){["All"].concat(used).forEach(function(c){var b=el("button","ptab");b.type="button";b.dataset.c=c;b.setAttribute("role","tab");b.appendChild(document.createTextNode(c));b.appendChild(el("small",null,String(projs.filter(function(p){return inCat(p,c)}).length)));b.onclick=function(){cur=c;g.classList.add("fade");setTimeout(function(){draw();g.classList.remove("fade")},160)};tabs.appendChild(b)})}else tabs.style.display="none";
 draw();
 /* home: featured cards swap to random projects one by one */
 if(PAGE==="home"&&projs.length>NF&&featured.length===NF){var fSlot=0;setInterval(function(){if(document.hidden)return;var r=feat.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  var pool=projs.filter(function(p){return featured.indexOf(p)<0});if(!pool.length)return;var np=pool[Math.floor(Math.random()*pool.length)],slots=WIDE&&!feat.classList.contains("tall")?3:NF,i=fSlot%slots;fSlot=(i+1)%slots;
  var old=feat.children[i];if(!old)return;old.classList.add("fswap-out");setTimeout(function(){var nc=pCard(np,i===0&&(NF===3||WIDE));nc.classList.add("fswap-in");feat.replaceChild(nc,old);featured[i]=np;requestAnimationFrame(function(){requestAnimationFrame(function(){nc.classList.remove("fswap-in")})})},650)},6000)}
 /* showreel: own reel (video / YouTube) or auto reel from featured project videos */
 var R=$("#reel"),SR=S.showreel||{};if(PAGE!=="home"){SR={};featured=[]}
 if(PAGE==="home")
 if(SR.src||SR.embed){R.hidden=false;R.className="reel own";var po=SR.poster||"";var cov=el("div","rcover");if(po)cov.style.backgroundImage="url('"+po.replace(/'/g,"%27")+"')";cov.appendChild(el("span","rlbl","Showreel "+(new Date().getFullYear())));var pb=el("button","rbig","▶");pb.setAttribute("aria-label","Play showreel");cov.appendChild(pb);R.appendChild(cov);
  cov.onclick=function(){R.innerHTML="";if(SR.embed){var f=el("iframe");var m=/^(youtube|vimeo):(.+)$/.exec(SR.embed)||[];f.src=m[1]==="vimeo"?"https://player.vimeo.com/video/"+m[2]+"?autoplay=1":"https://www.youtube-nocookie.com/embed/"+m[2]+"?autoplay=1&rel=0";f.allow="autoplay; fullscreen; picture-in-picture";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";R.appendChild(f)}else{var v=el("video");v.src=SR.src;v.controls=true;v.autoplay=true;v.playsInline=true;R.appendChild(v);try{v.play()}catch(e){}}};
  if(!po&&SR.src){var pv=el("video");pv.src=SR.src;pv.muted=true;pv.preload="metadata";pv.className="rposter";cov.insertBefore(pv,cov.firstChild)}
 }else{
  /* two auto players: 16:9 + 9:16, each plays random project videos that match its shape */
  var clips=[];projs.forEach(function(p){(p.items||[]).forEach(function(x){if(x.src&&isVid(x.src))clips.push({p:p,src:x.src})})});
  if(clips.length){R.hidden=false;R.className="reel duo";R.style.backgroundImage="";
   var W=[],T=[],U=clips.slice(),probing=false,started=false;
   function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
   function mk(cls,lbl){var box=el("div","rslot "+cls),A=[el("video"),el("video")];A.forEach(function(v){v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="none";v.loop=false;box.appendChild(v)});
    var ov=el("div","rov"),lb=el("span","rlbl",lbl),nm=el("b"),go=el("span","rgo","View →");ov.appendChild(lb);ov.appendChild(nm);ov.appendChild(go);box.appendChild(ov);R.appendChild(box);
    var S2={box:box,A:A,nm:nm,side:0,tm:null,cur:null,last:null};box.onclick=function(){if(S2.cur)openPV(S2.cur.p)};return S2}
   var SW=mk("wide","Showreel"),ST=mk("tall","Reels");
   function pick(list,o){if(!list.length)list=W.length?W:T;if(!list.length)list=clips;var c=list.filter(function(x){return x!==o.last});if(!c.length)c=list;return c[Math.floor(Math.random()*c.length)]}
   function play(o,list){var c=pick(list,o),v=o.A[o.side];o.side=1-o.side;o.last=c;
    v.src=c.src;v.onloadedmetadata=function(){try{if(v.duration>12)v.currentTime=Math.min(v.duration*.2,v.duration-10)}catch(e){}};
    v.oncanplay=function(){v.oncanplay=null;var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});o.A.forEach(function(x){x.classList.toggle("on",x===v);if(x!==v)setTimeout(function(){x.pause()},900)});o.cur=c;o.nm.textContent=c.p.name||"";clearTimeout(o.tm);o.tm=setTimeout(function(){if(vis)play(o,list)},8000+Math.random()*3000)};
    v.onerror=function(){clearTimeout(o.tm);o.tm=setTimeout(function(){play(o,list)},300)};v.load()}
   /* find each video's shape (metadata only), then start both players */
   function probe(done){if(probing)return;probing=true;var left=U.length,fin=false;function end(){if(fin)return;fin=true;done()}
    U.forEach(function(c){var v=document.createElement("video");v.preload="metadata";v.muted=true;v.onloadedmetadata=function(){(v.videoHeight>v.videoWidth?T:W).push(c);v.removeAttribute("src");v.load();if(--left<=0)end()};v.onerror=function(){if(--left<=0)end()};v.src=c.src});
    setTimeout(end,6000)}
   var vis=false;
   function start(){if(started)return;started=true;probe(function(){shuffle(W);shuffle(T);play(SW,W);setTimeout(function(){play(ST,T)},700)})}
   function resume(){[SW,ST].forEach(function(o){o.A.forEach(function(x){if(x.classList.contains("on")){var pr=x.play();if(pr&&pr.catch)pr.catch(function(){})}});clearTimeout(o.tm);o.tm=setTimeout(function(){play(o,o===SW?W:T)},6000)})}
   if("IntersectionObserver" in window){new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis){if(!started)start();else resume()}else{[SW,ST].forEach(function(o){clearTimeout(o.tm);o.A.forEach(function(x){x.pause()})})}},{threshold:.2}).observe(R)}else{vis=true;start()}
  }}
})();
/* ---------- services, numbers, worked with, hire ---------- */
(function(){var SV=(S.services&&S.services.length)?S.services:[
  {title:"AI Commercials & TVC",text:"Product films and TV commercials made with AI and VFX, from storyboard to final edit."},
  {title:"VFX & Compositing",text:"Seamless visual effects, compositing and clean-up for advertising, television and film."},
  {title:"Character Design",text:"Consistent AI characters with full turnaround sheets for series, brands and films."},
  {title:"Cinematic & Devotional Films",text:"Mythological and cultural stories brought to life with cinematic AI."},
  {title:"AI Training",text:"Hands-on AI filmmaking classes, taught fully in Sinhala.",link:"academy"}];
 var w=$("#svc");SV.forEach(function(x,n){if(x.link==="academy"&&!(S.academy&&S.academy.visible))return;var d=el(x.link?"a":"div","sv");if(x.link){d.href=x.link==="academy"?"academy.html":x.link}d.appendChild(el("span","svn",(n<9?"0":"")+(n+1)));d.appendChild(el("h3",null,x.title||""));d.appendChild(el("p",null,x.text||""));if(x.link)d.appendChild(el("span","svl","Learn more →"));w.appendChild(d)});
 var A=S.about||{},st=[[S.years||"12+","Years in the industry"],[projs.length,"Projects showcased"],[(S.characters||[]).length,"Characters designed"],[((A.aiTools||[]).length+(A.software||[]).length)||"",(A.aiTools||[]).length?"AI tools & software":""]].filter(function(x){return x[0]&&x[0]!=="0"&&x[1]});
 var sw=$("#stats");st.forEach(function(x){var d=el("div","st");d.appendChild(el("b",null,String(x[0])));d.appendChild(el("span",null,x[1]));sw.appendChild(d)});
 var names=[];function addN(c){String(c||"").split(/\s*[,|]\s*/).forEach(function(n){n=n.trim();if(n&&!names.some(function(x){return x.toLowerCase()===n.toLowerCase()}))names.push(n)})}(S.experience||[]).forEach(function(x){addN(x.company)});(S.clients||[]).forEach(addN);
 var ww=$("#worked");if(names.length){ww.appendChild(el("small",null,S.clientsTitle||"Studios & brands I've worked with"));var r=el("div","wn");names.forEach(function(n){r.appendChild(el("span",null,n))});ww.appendChild(r);if(PAGE==="about"){var ex=$("#experience")||$("#about");if(ex){ww.classList.add("worked-about");ex.appendChild(ww)}}}
 var C=S.contact||{},em=(C.emails||[])[0],ph=(C.phones||[])[0],hb=$("#hirebtns");
 if(em){var a=el("a","btn","Get a quote");a.href="mailto:"+em+"?subject="+encodeURIComponent("Project enquiry — Isuru VFX");hb.appendChild(a)}
 if(ph){var n=String(ph).replace(/[^\d]/g,"");if(n.indexOf("0")===0)n="94"+n.slice(1);var b=el("a","btn ghost","WhatsApp");b.href="https://wa.me/"+n;b.target="_blank";b.rel="noopener";hb.appendChild(b)}
 var c2=el("a","btn ghost","Contact details");c2.href="#contact";hb.appendChild(c2)})();
var cur=null;
function openPV(p){cur=p;if(p.id&&window.ivvHit)window.ivvHit(p.id);$("#pv").classList.add("on");document.body.style.overflow="hidden";drawPV();$("#pv").scrollTop=0}
function closePV(){cur=null;$("#pv").classList.remove("on");document.body.style.overflow="";$("#pvc").innerHTML=""}
$("#pvx").onclick=closePV;
var SECTIONS=[["Character Sheet","Character Sheets"],["Frame","Frames"],["Storyboard","Storyboards"],["Image","Images"]];
function drawPV(){var p=cur,c=$("#pvc");c.innerHTML="";
 var pm=[p.category,fmtDate(p.date),p.role].filter(Boolean);if(pm.length)c.appendChild(el("p","pvdate",pm.join("  ·  ")));
 c.appendChild(el("h2",null,p.name||""));
 if(p.desc)c.appendChild(el("p","pvdesc",p.desc));if(p.tools){var tl=el("div","pvtools");String(p.tools).split(/\s*,\s*/).filter(Boolean).forEach(function(t){tl.appendChild(el("span",null,t))});c.appendChild(tl)}
 var items=p.items||[],vids=items.filter(function(x){return x.embed||(x.src&&isVid(x.src))}),
   thumbs=items.filter(function(x){return x.kind==="Thumbnail"&&x.src&&!isVid(x.src)}),
   imgs=items.filter(function(x){return vids.indexOf(x)<0&&thumbs.indexOf(x)<0&&x.src});
 if(!thumbs.length&&p.thumb)thumbs=[{src:p.thumb,kind:"Thumbnail"}];
 var all=thumbs.map(function(x){return x.src}).concat(imgs.map(function(x){return x.src}));
 /* 1. videos: big, play right here */
 vids.forEach(function(x){var w=el("div","pvvid");
  if(x.embed){var f=el("iframe");f.src=embUrl("embed:"+x.embed).replace("autoplay=1","autoplay=0");f.allow="fullscreen; picture-in-picture";f.allowFullscreen=true;f.setAttribute("frameborder","0");f.referrerPolicy="strict-origin-when-cross-origin";w.appendChild(f)}
  else{var v=el("video");v.src=x.src;v.controls=true;v.playsInline=true;v.preload="metadata";v.setAttribute("controlslist","nodownload noplaybackrate");v.disablePictureInPicture=true;if(p.thumb)v.poster=p.thumb;w.appendChild(v);var m=wm();m.classList.add("vwm");w.appendChild(m)}
  c.appendChild(w)});
 /* 2. thumbnail(s): big */
 thumbs.forEach(function(x){var w=el("div","pvthumb"),im=el("img");im.src=x.src;im.alt="";im.decoding="async";im.draggable=false;w.appendChild(im);w.appendChild(wm());w.onclick=function(){openLb(all,all.indexOf(x.src))};c.appendChild(w)});
 /* 3. image groups */
 SECTIONS.forEach(function(sec){var list=imgs.filter(function(x){return (x.kind||"Image")===sec[0]||(sec[0]==="Image"&&["Character Sheet","Frame","Storyboard"].indexOf(x.kind)<0)});if(!list.length)return;
  c.appendChild(el("h3","pvsec",sec[1]+"  ·  "+list.length));
  var g=el("div","gal pvgal");list.forEach(function(x){var d=el("div","gi"),im=el("img");im.src=x.src;im.loading="lazy";im.decoding="async";im.alt="";im.draggable=false;d.appendChild(im);d.appendChild(wm());d.onclick=function(){openLb(all,all.indexOf(x.src))};g.appendChild(d)});c.appendChild(g)});
 if(!vids.length&&!thumbs.length&&!imgs.length)c.appendChild(el("div","empty","Nothing here yet."))}

/* ---------- character sheets: two rows, opposite directions ---------- */
(function(){var ids=(S.characters||[]).filter(Boolean),sec=$("#characters");if(!ids.length){sec.style.display="none";var a=document.querySelector('nav a[href="#characters"]');if(a)a.style.display="none";return}
 var tk=$("#chtk"),tk2=$("#chtk2"),rows=ids.length>1?[ids.filter(function(_,i){return i%2===0}),ids.filter(function(_,i){return i%2===1})]:[ids];
 if(rows.length<2)tk2.style.display="none";
 rows.forEach(function(r,ri){var t=ri?tk2:tk,base=[];while(base.length<6)base=base.concat(r);
  base.concat(base).forEach(function(src){var w=el("span","chi"),im=el("img");im.src=src;im.alt="Character sheet";im.decoding="async";im.draggable=false;w.appendChild(im);w.appendChild(wm());w.onclick=function(){openLb(ids,ids.indexOf(src))};t.appendChild(w)});
  t.style.setProperty("--d",Math.max(30,base.length*8)+"s")})})();

/* ---------- gallery grid ---------- */
(function(){if(PAGE==="vfx")return;var PH=PAGE==="photography",GR=PAGE==="graphics"||PH,FA=PAGE==="fineart"||GR,phx=(S.photos||[]).filter(function(x){return x&&x.src}),grx=(S.graphics||[]).filter(function(x){return x&&x.src}),fa=(PH?phx:GR?grx:(S.fineart||[])).filter(function(x){return x&&x.src}),gl=FA?fa:(S.gallery||[]).filter(function(x){return x&&x.src}),g=$("#gal");if(!gl.length&&!FA){gl=(S.strip||[]).filter(function(x){return x&&!isVid(x)}).map(function(x){return {src:x,title:""}})}
 if(PAGE==="home"&&phx.length){var px=el("div");px.id="photoBox";px._items=phx.map(function(x){return {img:x.src}});px._opt={kicker:"Photography",title:"Photography",sub:phx.length+" photos  ·  portraits, events & stills",btn:"View photography →",href:"photography.html",locked:locked("photography")};g.parentNode.insertBefore(px,g)}
 if(PAGE==="home"&&grx.length){var gx=el("div");gx.id="grxBox";gx._items=grx.map(function(x){return {img:x.src}});gx._opt={kicker:"Graphic Design",title:"Graphics",sub:grx.length+" designs  ·  posters, cut-outs & key visuals",btn:"View graphics →",href:"graphics.html",locked:locked("graphics")};g.parentNode.insertBefore(gx,g)}
 if(PAGE==="home"&&fa.length){var fb=el("div");fb.id="fineBox";fb._items=fa.map(function(x){return {img:x.src}});fb._opt={kicker:"Fine Art",title:"Fine Art Gallery",sub:fa.length+" artworks  ·  fine art & painterly AI pieces",btn:"View fine art →",href:"fineart.html"};g.parentNode.insertBefore(fb,g)}
 if(PAGE==="home"&&gl.length){var gb=el("div");gb.id="stillsBox";gb._items=gl.filter(function(x){return !/\.gif$/i.test(x.src)}).map(function(x){return {img:x.src}});gb._opt={kicker:"AI Gallery",title:"Work Stills",sub:gl.length+" stills  ·  key art, concepts & AI imagery",btn:"View all stills →",href:"stills.html"};g.parentNode.insertBefore(gb,g);g.style.display="none";if(window.ivMosaic)window.ivMosaic(gb,gb._items,gb._opt);return}
 if(!gl.length){$("#gallery").style.display="none";var a=document.querySelector('nav a[href="#gallery"]');if(a)a.style.display="none";return}
 var AL=((S.albums||{})[PH?"photos":GR?"graphics":FA?"fineart":"gallery"]||[]).filter(function(a){return gl.some(function(x){return x.album===a})});gl.forEach(function(x){if(x.album&&AL.indexOf(x.album)<0)AL.push(x.album)});
 function grid(list){g.innerHTML="";var srcs=list.map(function(x){return x.src});
  list.forEach(function(x,i){var d=el("div","gi"),im=el("img");im.src=x.src;im.alt=x.title||"";im.loading="lazy";im.decoding="async";d.appendChild(im);d.appendChild(wm());if(x.title)d.appendChild(el("div","gt",x.title));d.onclick=function(){openLb(srcs,i)};g.appendChild(d)})}
 if(!AL.length){grid(gl);return}
 /* albums: cards on top, click one to see that set */
 var ab=el("div","albums"),hd=el("div","alhead");g.parentNode.insertBefore(ab,g);g.parentNode.insertBefore(hd,g);
 var loose=gl.filter(function(x){return !x.album});
 function card(name,list){var c=el("button","alcard");c.type="button";var cv=el("div","alcv");
  var order=list.slice().sort(function(){return Math.random()-.5}),slots=[el("div","alsl a0"),el("div","alsl a1")],ptr=0;
  function nextSrc(){var x=order[ptr%order.length];ptr++;return x.src}
  function put(sl){var im=el("img");im.alt="";im.decoding="async";im.src=nextSrc();var old=sl.querySelector("img.on");sl.appendChild(im);var go=function(){requestAnimationFrame(function(){im.classList.add("on")});if(old)setTimeout(function(){old.remove()},1300)};if(im.complete)go();else{im.onload=go;im.onerror=go}}
  slots.forEach(function(sl){cv.appendChild(sl);put(sl)});
  if(order.length>2){var turn=0;c._tick=function(){put(slots[turn]);turn=1-turn}}c.appendChild(cv);var t=el("div","alt");t.appendChild(el("b",null,name));t.appendChild(el("span",null,list.length+(list.length===1?" image":" images")));c.appendChild(t);
  c.onclick=function(){show(name,list)};return c}
 function show(name,list){[].forEach.call(ab.children,function(x){x.classList.toggle("on",x._n===name)});hd.innerHTML="";var bk=el("button","alback","← All albums");bk.type="button";bk.onclick=function(){show(null)};if(name){hd.appendChild(bk);hd.appendChild(el("h3",null,name))}
  if(name){g.style.display="";grid(list);hd.scrollIntoView({behavior:"smooth",block:"start"})}else{g.innerHTML="";g.style.display="none";ab.scrollIntoView({behavior:"smooth",block:"start"})}}
 AL.forEach(function(a){var c=card(a,gl.filter(function(x){return x.album===a}));c._n=a;ab.appendChild(c)});
 setTimeout(function(){var cards=[].slice.call(ab.children),vis=true;if("IntersectionObserver" in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting},{threshold:0}).observe(ab);
  setInterval(function(){if(!vis||document.hidden||ab.offsetParent===null)return;var live=cards.filter(function(c){return c._tick});if(!live.length)return;var n=Math.max(1,Math.ceil(live.length/4));for(var i=0;i<n;i++){live[Math.floor(Math.random()*live.length)]._tick()}},1400)},0);
 if(loose.length){var c2=card("More images",loose);c2._n="More images";ab.appendChild(c2)}
 g.style.display="none"})();

/* ---------- about ---------- */
var A=S.about||{};
if(A.photo){var pi=el("img");pi.src=A.photo;pi.alt="Isuru Sampath";$("#portrait").appendChild(pi)}
if(A.sideImage){var sd=el("img","about-side");sd.src=A.sideImage;sd.alt="";sd.draggable=false;sd.decoding="async";$("#about").appendChild(sd);$("#about").classList.add("has-side")}
(A.paragraphs||[]).forEach(function(t){$("#aboutText").appendChild(el("p",null,t))});
function chips(id,arr){var w=$(id);(arr||[]).forEach(function(t){w.appendChild(el("span",null,t))});if(!(arr||[]).length){w.style.display="none";if(w.previousElementSibling&&w.previousElementSibling.classList.contains("lbl"))w.previousElementSibling.style.display="none"}}
chips("#skills",A.skills);chips("#aiTools",A.aiTools);chips("#software",A.software);

/* ---------- experience & education ---------- */
(S.experience||[]).forEach(function(x){var d=el("div","it");d.appendChild(el("b",null,x.title||""));var co=el("span","co");var u=safeUrl(x.link);if(u){var a=el("a",null,x.company||"");a.href=u;a.target="_blank";a.rel="noopener";co.appendChild(a)}else co.appendChild(document.createTextNode(x.company||""));if(x.period)co.appendChild(document.createTextNode((x.company?" · ":"")+x.period));d.appendChild(co);if(x.desc)d.appendChild(el("p",null,x.desc));$("#exp").appendChild(d)});
if(S.award)$("#award").textContent="★ "+S.award;
if(S.expSideImage){var es=el("img","exp-side");es.src=S.expSideImage;es.alt="";es.draggable=false;es.decoding="async";$("#experience").appendChild(es)}
(S.education||[]).forEach(function(x){var d=el("div","it");d.appendChild(el("b",null,x.title||""));d.appendChild(el("span","co",x.place||""));$("#edu").appendChild(d)});
if(S.eduSideImage){var ed=el("img","edu-side");ed.src=S.eduSideImage;ed.alt="";ed.draggable=false;ed.decoding="async";$("#education").appendChild(ed);$("#education").classList.add("has-side")}

/* ---------- tools marquee ---------- */
(function(){var N=[].concat(A.aiTools||[]);if(!N.length){$(".mq").style.display="none";$(".mql").style.display="none";return}var tk=$("#tk");while(N.length<8)N=N.concat(A.aiTools);N.concat(N).forEach(function(n){tk.appendChild(el("span",null,n))})})();

/* ---------- contact ---------- */
(function(){var C=S.contact||{},w=$("#clist");w.appendChild(socials());
 (C.emails||[]).forEach(function(m){var a=el("a","ln",m);a.href="mailto:"+m;w.appendChild(a)});
 (C.phones||[]).forEach(function(p){var a=el("a","ln",p);a.href="tel:"+p.replace(/[^\d+]/g,"");w.appendChild(a)});
 if(LOGO){var im=el("img","clogo");im.src=LOGO;im.alt="Isuru Sampath";w.appendChild(im)}
 if(C.location)w.appendChild(el("span",null,C.location)).style.color="var(--mu)";
 var s=$("#bigname span"),i=0;(function sp(n){[].slice.call(n.childNodes).forEach(function(c){if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split("").forEach(function(ch){if(ch===" "){f.appendChild(document.createTextNode(" "));return}var b=el("b",null,ch);b.style.setProperty("--i",i++);f.appendChild(b)});c.replaceWith(f)}else sp(c)})})(s);
})();
(function(){var c=$("#contact"),any=false;[["contactLeft","cside l"],["contactRight","cside r"]].forEach(function(o){if(!S[o[0]])return;any=true;var im=el("img",o[1]);im.src=S[o[0]];im.alt="";im.draggable=false;im.decoding="async";c.appendChild(im)});if(any)c.classList.add("has-side")})();
$("#yr").textContent=new Date().getFullYear();
if(S.updated)$("#upd").textContent="Last updated: "+fmtDate(S.updated);

/* ---------- reveal on scroll ---------- */
(function(){if(/[?&]preview=1/.test(location.search))return;if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.08});
 document.querySelectorAll("section>*:not(.chm),footer").forEach(function(x){x.classList.add("rv");io.observe(x)})})();

/* ---------- download protection ---------- */
if(set.protect!==false){
 var blk=function(e){var t=e.target;if(t&&(t.tagName==="IMG"||t.tagName==="VIDEO"||(t.closest&&t.closest(".card,.pcard,.reel,.chm,.gal,.hero,#lb,#pv,.portrait")))){e.preventDefault();return false}};
 document.addEventListener("contextmenu",blk,true);document.addEventListener("dragstart",blk,true);
 document.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&(e.key==="s"||e.key==="S"))e.preventDefault()},true);
}

/* ---------- visitor counter (numbers only, no personal data) ---------- */
(function(){try{
 if(!/^https?:$/.test(location.protocol)||/[?&]preview=1/.test(location.search))return;
 var LSg=function(k){try{return localStorage.getItem(k)}catch(e){return null}},LSs=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
 if(/[?&]me=1/.test(location.search))LSs("ivs_owner","1");
 if(/[?&]me=0/.test(location.search)){try{localStorage.removeItem("ivs_owner")}catch(e){}}
 if(LSg("ivs_owner")==="1")return;
 var NS="isuruvfx-site",API="https://abacus.jasoncameron.dev/hit/"+NS+"/";
 var d=new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Colombo"}).replace(/-/g,""),m=d.slice(0,6);
 var hit=function(k){try{fetch(API+k,{mode:"cors",cache:"no-store",keepalive:true}).catch(function(){})}catch(e){}};
 if(!LSg("ivs_seen")){hit("visitors");LSs("ivs_seen","1")}
 if(LSg("ivs_day")!==d){hit("d-"+d);LSs("ivs_day",d)}
 if(LSg("ivs_month")!==m){hit("m-"+m);LSs("ivs_month",m)}
 var ss=null;try{ss=sessionStorage.getItem("ivs_s")}catch(e){}
 if(!ss){hit("views");try{sessionStorage.setItem("ivs_s","1")}catch(e){}}
}catch(e){}})();

/* ---------- New Year fireworks (a few small bursts) + on/off button ---------- */
(function(){var test=/[?&]fireworks/.test(location.search);
 if(!test){if(set.fireworks===false)return;var now=new Date();if(now<new Date((set.fireworksFrom||"2026-12-31")+"T00:00:00")||now>new Date((set.fireworksUntil||"2027-01-07")+"T23:59:59"))return}
 var c=el("canvas");c.className="fwcv";c.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:41";document.body.appendChild(c);
 var x=c.getContext("2d"),W,H,P=[],on=!matchMedia("(prefers-reduced-motion:reduce)").matches,last=0,raf=0,COL=["#F69F20","#EB6D0B","#EFD9C1","#ff5a5a","#6FBAFF","#7ee0b0"];
 function rs(){W=c.width=innerWidth;H=c.height=innerHeight}rs();addEventListener("resize",rs);
 function burst(){var cx=W*(.12+Math.random()*.76),cy=H*(.1+Math.random()*.35),col=COL[Math.random()*COL.length|0],n=W<600?28:44;for(var i=0;i<n;i++){var a=i/n*6.283,v=(.6+Math.random()*.5)*(W<600?2.2:3.2);P.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:col})}}
 function t(ts){raf=0;x.clearRect(0,0,W,H);if(!on){P=[];return}if(ts-last>1500){burst();last=ts}
  for(var i=P.length-1;i>=0;i--){var p=P[i];p.x+=p.vx;p.y+=p.vy;p.vx*=.97;p.vy=p.vy*.97+.035;p.l-=.014;if(p.l<=0){P.splice(i,1);continue}x.globalAlpha=p.l;x.strokeStyle=p.c;x.lineWidth=2;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*3,p.y-p.vy*3);x.stroke()}
  x.globalAlpha=1;raf=requestAnimationFrame(t)}
 function go(){if(!raf)raf=requestAnimationFrame(t)}go();
 var b=el("button","snowbtn fwbtn","🎆");b.title="Fireworks on/off";b.setAttribute("aria-label","Fireworks on or off");b.style.opacity=on?1:.5;b.onclick=function(){on=!on;b.style.opacity=on?1:.5;go()};document.body.appendChild(b)})();

/* ---------- Christmas snow ---------- */
(function(){if(set.snow===false)return;if(set.snowUntil&&new Date()>new Date(set.snowUntil+"T23:59:59"))return;
 var c=el("canvas");c.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:41";document.body.appendChild(c);
 var x=c.getContext("2d"),W,H,F=[],on=!matchMedia("(prefers-reduced-motion:reduce)").matches;
 function rs(){W=c.width=innerWidth;H=c.height=innerHeight}rs();addEventListener("resize",rs);
 for(var i=0;i<(W<600?45:90);i++)F.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.4+.8,s:Math.random()*.8+.4,d:Math.random()*6.28,w:Math.random()*.02+.005});
 function t(){x.clearRect(0,0,W,H);if(!on)return;x.fillStyle="rgba(255,255,255,.8)";F.forEach(function(f){f.y+=f.s;f.d+=f.w;f.x+=Math.sin(f.d)*.5;if(f.y>H+5){f.y=-5;f.x=Math.random()*W}x.beginPath();x.arc(f.x,f.y,f.r,0,6.3);x.fill()});requestAnimationFrame(t)}t();
 var b=el("button","snowbtn","❄");b.title="Snow on/off";b.style.opacity=on?1:.5;b.onclick=function(){on=!on;b.style.opacity=on?1:.5;if(on)t()};document.body.appendChild(b)})();
})();

/* ---------- side characters inside a frame, bigger and cropped by the frame ---------- */
(function(){["about-side","exp-side","edu-side"].forEach(function(c){document.querySelectorAll("img."+c).forEach(function(im){if(im.parentNode.classList.contains("cframe"))return;var f=document.createElement("div");f.className="cframe cf-"+c;im.parentNode.insertBefore(f,im);f.appendChild(im)})})})();


/* ---------- Home: living 4-tile mosaics ("All Projects" -> work.html, "Work Stills" -> stills.html) ---------- */
(function(){
 function vidOf(p){var it=(p.items||[]).filter(function(x){return x&&x.src&&/\.(mp4|webm|m4v|mov)$/i.test(x.src)})[0];return it?it.src:""}
 function imgOf(p){if(p.thumb)return p.thumb;var it=(p.items||[]).filter(function(x){return x&&x.src&&/\.(webp|jpe?g|png|avif|gif)$/i.test(x.src)})[0];return it?it.src:""}
 function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
 window.ivMosaic=function(box,items,o){
  items=(items||[]).filter(function(x){return x&&(x.v||x.img)});if(!items.length)return;
  var N=Math.min(4,items.length),pool=items.slice().sort(function(){return Math.random()-.5});
  box.innerHTML="";box.classList.add("awm-wrap");
  var a=document.createElement("a");a.className="awm"+(o.locked?" lk":"");if(!o.locked)a.href=o.href;a.setAttribute("aria-label",o.locked?o.title:o.btn);
  var grid=document.createElement("div");grid.className="awm-grid n"+N;a.appendChild(grid);
  var ov=document.createElement("div");ov.className="awm-ov";
  ov.innerHTML='<span class="awm-k">'+esc(o.kicker)+'</span><h3 class="awm-t">'+esc(o.title).replace(/^AI /,'<span class="awm-ai">AI</span> ')+'</h3><span class="awm-c">'+esc(o.sub)+'</span>'+(o.locked?"":'<span class="btn awm-b">'+esc(o.btn)+'</span>');
  a.appendChild(ov);box.appendChild(a);
  var tiles=[],shown=[],next=0,vis=false;
  function layer(p){var e;
   if(p.v){e=document.createElement("video");e.muted=true;e.defaultMuted=true;e.loop=true;e.playsInline=true;e.setAttribute("playsinline","");e.setAttribute("muted","");e.preload="metadata";if(p.img)e.poster=p.img;e.src=p.v+"#t=0.5"}
   else{e=document.createElement("img");e.alt="";e.decoding="async";e.src=p.img}
   e.className="awm-l";e.draggable=false;return e}
  function put(t,p){var L=layer(p),old=t.querySelector(".awm-l.on");t.appendChild(L);if(L.tagName==="VIDEO"&&vis){var p0=L.play();if(p0&&p0.catch)p0.catch(function(){})}
   var done=false;function show(){if(done)return;done=true;requestAnimationFrame(function(){L.classList.add("on")});if(L.tagName==="VIDEO"&&vis){var pr=L.play();if(pr&&pr.catch)pr.catch(function(){})}
    if(old){setTimeout(function(){if(old.pause)old.pause();old.remove()},1700)}}
   if(L.tagName==="VIDEO"){L.addEventListener("loadeddata",show,{once:true});setTimeout(show,2500)}else{if(L.complete)show();else{L.onload=show;L.onerror=show}}}
  for(var i=0;i<N;i++){var t=document.createElement("div");t.className="awm-tile";grid.appendChild(t);tiles.push(t);shown[i]=pool[i]}
  /* speed: tiles load only when the box comes near the screen (saves mobile data) */
  var started=false;function start(){if(started)return;started=true;for(var k=0;k<N;k++)put(tiles[k],shown[k])}
  if("IntersectionObserver" in window){var so=new IntersectionObserver(function(es){if(es[0].isIntersecting){start();so.disconnect()}},{rootMargin:"700px 0px"});so.observe(box)}else start();
  next=N%pool.length;var ti=0;
  function swap(){if(!started||!vis||pool.length<=N||document.hidden)return;var p,guard=0;do{p=pool[next];next=(next+1)%pool.length;guard++}while(shown.indexOf(p)>=0&&guard<pool.length*2);
   shown[ti]=p;put(tiles[ti],p);ti=(ti+1)%N}
  setInterval(swap,o.every||3600);
  function playAll(on){grid.querySelectorAll("video.awm-l").forEach(function(v){if(on){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}else v.pause()})}
  if("IntersectionObserver" in window){new IntersectionObserver(function(es){vis=es[0].isIntersecting;playAll(vis)},{threshold:.15}).observe(a)}else{vis=true;playAll(true)}
  a.addEventListener("contextmenu",function(e){e.preventDefault()});
 };
 window.ivAllWork=function(box){
  var all=(box._projs||[]).map(function(p){return {v:vidOf(p),img:imgOf(p)}}).filter(function(x){return x.v||x.img});
  box.className="allwork";
  window.ivMosaic(box,all,{kicker:"Portfolio",title:"AI Projects",sub:(box._projs||[]).length+" projects  ·  commercials, films & more",btn:"View all projects →",href:"work.html"});
 };
 var b=document.getElementById("allwork");if(b&&b._projs)window.ivAllWork(b);
 var sb=document.getElementById("stillsBox");if(sb&&sb._items){var aw2=document.getElementById("allwork");if(aw2){aw2.parentNode.insertBefore(sb,aw2.nextSibling);sb.classList.add("under-work");var gs=document.getElementById("gallery");if(gs)gs.style.display="none"}window.ivMosaic(sb,sb._items,sb._opt)}
 var fb=document.getElementById("fineBox");if(fb&&fb._items){var af=document.getElementById("stillsBox")||document.getElementById("allwork");if(af){af.parentNode.insertBefore(fb,af.nextSibling);fb.classList.add("under-work")}window.ivMosaic(fb,fb._items,fb._opt)}
 var VX=(window.SITE&&window.SITE.vfx||[]).filter(function(x){return x&&x.src});if(document.body.getAttribute("data-page")==="home"&&VX.length){var vb=document.createElement("div");vb.id="vfxBox";var af2=document.getElementById("fineBox")||document.getElementById("stillsBox")||document.getElementById("allwork");if(af2){af2.parentNode.insertBefore(vb,af2.nextSibling);vb.classList.add("under-work");window.ivMosaic(vb,VX.map(function(x){return {v:x.src,img:x.poster||""}}),{kicker:"Visual Effects",title:"VFX Work",sub:VX.length+(VX.length===1?" video":" videos")+"  ·  VFX shots, breakdowns & compositing",btn:"View VFX work →",href:"vfx.html"})}}
 var gxb=document.getElementById("grxBox"),phb=document.getElementById("photoBox");
 if((gxb&&gxb._items)||(phb&&phb._items)){
  var duo=document.createElement("div");duo.className="awm-duo";
  var afD=document.getElementById("vfxBox")||document.getElementById("fineBox")||document.getElementById("stillsBox")||document.getElementById("allwork");
  if(afD)afD.parentNode.insertBefore(duo,afD.nextSibling);
  if(gxb&&gxb._items){duo.appendChild(gxb);window.ivMosaic(gxb,gxb._items,gxb._opt)}
  if(phb&&phb._items){duo.appendChild(phb);window.ivMosaic(phb,phb._items,phb._opt)}
 }
})();

/* ---------- Contact: message box -> Isuru VFX Studio inbox (+ email) ---------- */
(function(){
 var S=window.SITE||{},I=S.inbox||{},c=document.getElementById("contact");if(!c||!I.url)return;
 var w=document.createElement("div");w.className="msgbox";w.id="msgbox";
 w.innerHTML='<form class="mform" id="mForm" novalidate>'+
  '<div class="mhead"><span class="mk">Send a message</span><h3>Let’s make something <i>amazing</i></h3><p>Leave your number — I’ll reply on WhatsApp.</p></div>'+
  '<p class="hp" aria-hidden="true"><input name="hp" tabindex="-1" autocomplete="off"></p>'+
  '<div class="mgrid"><label><span>Your name *</span><input name="name" maxlength="80" autocomplete="name" placeholder="Your name" required></label>'+
  '<label><span>WhatsApp / phone number *</span><input name="phone" type="tel" maxlength="20" autocomplete="tel" placeholder="07X XXX XXXX" required></label>'+
  '<label class="full"><span>Email <em>(optional)</em></span><input name="email" type="email" maxlength="120" autocomplete="email" placeholder="you@email.com"></label>'+
  '<label class="full"><span>Message *</span><textarea name="message" rows="4" maxlength="3000" placeholder="Tell me about your project — ad, film, AI video, 3D…" required></textarea></label></div>'+
  '<button class="btn msend" type="submit">Send message →</button><p class="mmsg" id="mMsg"></p></form>'+
  '<div class="mdone" id="mDone" hidden><div class="mburst">🙏</div><h3>Thank you, <span id="mName"></span>!</h3><p>Your message reached me. I’ll get back to you on WhatsApp very soon.</p><button class="btn ghost" type="button" id="mAgain">Send another message</button></div>';
 var cl=document.getElementById("clist");(cl&&cl.parentNode===c?cl:c.lastElementChild).insertAdjacentElement("afterend",w);
 var F=document.getElementById("mForm"),M=document.getElementById("mMsg");
 function err(t){M.textContent=t;M.className="mmsg err"}
 F.onsubmit=async function(e){e.preventDefault();var d={type:"msg",page:(document.body.getAttribute("data-page")||"home")};
  ["hp","name","phone","email","message"].forEach(function(k){d[k]=(F.elements[k].value||"").trim()});
  if(!d.name)return err("Please enter your name.");
  if(d.phone.replace(/\D/g,"").length<9)return err("Please enter a valid phone number (WhatsApp).");
  if(d.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email))return err("Please check the email address.");
  if(d.message.length<2)return err("Please write a message.");
  var b=F.querySelector(".msend");b.disabled=true;b.textContent="Sending…";M.textContent="";M.className="mmsg";
  try{var r=await fetch(I.url,{method:"POST",body:JSON.stringify(d)});var j=await r.json();if(!j.ok)throw new Error(j.error||"Could not send");
   document.getElementById("mName").textContent=d.name.split(" ")[0];F.hidden=true;var D=document.getElementById("mDone");D.hidden=false;D.classList.remove("pop");void D.offsetWidth;D.classList.add("pop");F.reset()}
  catch(x){err((x&&x.message&&!/fetch|network/i.test(x.message))?x.message:"Could not send right now. Please try again, or message on WhatsApp.")}
  finally{b.disabled=false;b.textContent="Send message →"}};
 document.getElementById("mAgain").onclick=function(){document.getElementById("mDone").hidden=true;F.hidden=false};
})();

/* ---------- VFX Work page (video grid + player) ---------- */
(function(){if(document.body.getAttribute("data-page")!=="vfx")return;var S=window.SITE||{},V=(S.vfx||[]).filter(function(x){return x&&x.src}),g=document.getElementById("gal");if(!g)return;
 if(!V.length){g.innerHTML='<div class="empty">VFX videos coming soon.</div>';return}
 g.className="vgrid";g.innerHTML="";
 var pl=document.createElement("div");pl.className="vplay";pl.innerHTML='<button class="vx" aria-label="Close">✕</button><video controls playsinline></video><b></b>';document.body.appendChild(pl);
 var pv=pl.querySelector("video"),pt=pl.querySelector("b");
 function close(){pv.pause();pv.removeAttribute("src");pv.load();pl.classList.remove("on");document.body.style.overflow=""}
 pl.querySelector(".vx").onclick=close;pl.onclick=function(e){if(e.target===pl)close()};document.addEventListener("keydown",function(e){if(e.key==="Escape"&&pl.classList.contains("on"))close()});
 var io="IntersectionObserver" in window?new IntersectionObserver(function(es){es.forEach(function(en){var v=en.target;if(en.isIntersecting){var r=v.play();if(r&&r.catch)r.catch(function(){})}else v.pause()})},{threshold:.4}):null;
 V.forEach(function(x){var c=document.createElement("div");c.className="vcard";var v=document.createElement("video");v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("muted","");v.preload="metadata";if(x.poster)v.poster=x.poster;v.src=x.src+"#t=0.3";
  v.onloadedmetadata=function(){if(v.videoHeight>v.videoWidth)c.classList.add("tall")};c.appendChild(v);c.appendChild(Object.assign(document.createElement("span"),{className:"vpb",textContent:"▶"}));if(x.title){var t=document.createElement("div");t.className="vt";t.textContent=x.title;c.appendChild(t)}
  c.onclick=function(){pv.src=x.src;pt.textContent=x.title||"";pl.classList.add("on");document.body.style.overflow="hidden";var r=pv.play();if(r&&r.catch)r.catch(function(){})};
  g.appendChild(c);if(io)io.observe(v)})})();

/* ---------- VFX page: random VFX videos play as the cover ---------- */
(function(){var S=window.SITE||{},h=document.querySelector(".phead");if(!h||document.body.getAttribute("data-page")!=="vfx")return;
 var L=(S.vfx||[]).filter(function(x){return x&&x.src&&/\.(mp4|webm|m4v|mov)$/i.test(x.src)}).map(function(x){return x.src});if(!L.length)return;
 h.classList.add("hascover","vcov");var b=document.createElement("div");b.className="phcover";var v=document.createElement("video");v.muted=true;v.defaultMuted=true;v.playsInline=true;v.autoplay=true;v.setAttribute("muted","");v.setAttribute("playsinline","");v.setAttribute("aria-hidden","true");b.appendChild(v);h.insertBefore(b,h.firstChild);
 var q=[],cur="",tm=0,fails=0;
 function next(){clearTimeout(tm);if(!q.length)q=L.slice().sort(function(){return Math.random()-.5});var n=q.shift();if(n===cur&&q.length){q.push(n);n=q.shift()}cur=n;v.classList.remove("on");v.src=n;var r=v.play();if(r&&r.catch)r.catch(function(){})}
 v.addEventListener("playing",function(){fails=0;v.classList.add("on");clearTimeout(tm);tm=setTimeout(next,9000)});
 v.addEventListener("ended",next);v.addEventListener("error",function(){if(++fails<L.length)next()});
 if("IntersectionObserver" in window)new IntersectionObserver(function(es){if(es[0].isIntersecting){var r=v.play();if(r&&r.catch)r.catch(function(){})}else{clearTimeout(tm);v.pause()}}).observe(h);
 next()})();

/* ---------- gallery pages: cover image behind the page title ---------- */
(function(){var S=window.SITE||{},pg=document.body.getAttribute("data-page"),k={stills:"gallery",fineart:"fineart",graphics:"graphics",photography:"photos",tharuka:"tharuka"}[pg],src=k&&(S.pageCovers||{})[k],h=document.querySelector(".phead");if(!src||!h)return;
 h.classList.add("hascover");var b=document.createElement("div");b.className="phcover";b.style.backgroundImage="url('"+String(src).replace(/'/g,"%27")+"')";h.insertBefore(b,h.firstChild)})();

/* ---------- gallery pages: small note under the title ---------- */
(function(){var S=window.SITE||{},pg=document.body.getAttribute("data-page"),k={stills:"gallery",fineart:"fineart",graphics:"graphics",photography:"photos",tharuka:"tharuka"}[pg],t=k&&(S.pageNotes||{})[k],h=document.querySelector(".phead");if(!t||!h)return;
 var n=document.createElement("div");n.className="phnote";n.textContent=t;h.appendChild(n)})();
/* ---------- Tharuka (Web & UI/UX) nav link + home services card ---------- */
(function(){var S=window.SITE||{},T=S.tharukaInfo||{};if(!T.enabled)return;
 var n=document.querySelector("nav .links");if(n&&!document.getElementById("navTharuka")){var a=document.createElement("a");a.id="navTharuka";a.href="tharuka.html";a.textContent="Web Design";a.style.color="#4FA8FF";n.appendChild(a)}
 var cta=document.querySelector(".hero-cta");
 if(cta&&(document.body.getAttribute("data-page")||"home")==="home"&&!document.getElementById("heroWeb")){
  var w=document.createElement("a");w.id="heroWeb";w.className="heroweb";w.href="tharuka.html";w.innerHTML='<b aria-hidden="true">🌐</b><span>Get your website<small>Web &amp; UI/UX Design · Packages</small></span><i aria-hidden="true">→</i>';
  cta.insertBefore(w,cta.firstChild)}
 if((document.body.getAttribute("data-page")||"home")==="home"){
  var svc=document.getElementById("svc");
  if(svc&&!document.getElementById("thrSvc")){
   var d=document.createElement("a");d.id="thrSvc";d.className="sv";d.style.borderColor="rgba(159,216,255,.4)";d.href="tharuka.html";
   var sp=document.createElement("span");sp.className="svn";sp.textContent="✦";d.appendChild(sp);
   var h3=document.createElement("h3");h3.textContent="Web & UI/UX Design";d.appendChild(h3);
   var p=document.createElement("p");p.textContent="ඔයාගේ brand එකටත් අපෙන් web එකක් හදාගන්න — දැන්ම අපිත් එක්ක සම්බන්ධ වෙන්න.";d.appendChild(p);
   var l=document.createElement("span");l.className="svl";l.textContent="Learn more →";d.appendChild(l);
   svc.appendChild(d)
  }
 }
})();

/* ---------- VFX Class (founder page) nav link, next to Web Design ---------- */
(function(){var n=document.querySelector("nav .links");if(!n||document.getElementById("navFounder"))return;
 var a=document.createElement("a");a.id="navFounder";a.href="founder.html";a.textContent="VFX Class";a.style.color="#E8B45A";
 n.appendChild(a)})();
