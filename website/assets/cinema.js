/* Isuru VFX — cinematic layer: bands, mission statement, character frame, academy tickets, counters, nav */
(function(){
var S=window.SITE||{},B=S.brand||{},A=S.about||{},AC=S.academy||{},BD=S.bands||{};
function $(q){return document.querySelector(q)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function isVid(p){return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(p||"")}
var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---- images for the big bands: Studio "bands" first, else cover images ---- */
var covers=(S.covers||[]).map(function(c){return c&&c.src}).filter(function(s){return s&&!isVid(s)});
var thumbs=(S.projects||[]).filter(function(p){return !p.hidden}).map(function(p){return p.thumb}).filter(Boolean);
var pool=covers.concat(thumbs);
function pick(key,n){return BD[key]||pool[n%Math.max(pool.length,1)]||""}
function bg(node,src){if(node&&src)node.style.backgroundImage="url('"+String(src).replace(/'/g,"%27")+"')"}
if(BD.hero){var sw=$("#slides");if(sw){sw.innerHTML="";var d=el("div","sl on");d.style.backgroundImage="url('"+BD.hero.replace(/'/g,"%27")+"')";sw.appendChild(d)}}
function band(id,key){var n=$(id);if(!n)return;if(BD[key])bg(n,BD[key]);else n.classList.add("noimg")}
band("#storyBand","about");band("#acadBand","academy");band("#hireBand","cta");bg($("#fbg"),BD.frame||pick("frame",2));

/* ---- hero meta ---- */
if(B.location)$("#hloc").textContent=B.location;

/* ---- mission statement: words light up as you scroll ---- */
(function(){var p=$("#stmt");if(!p)return;var n=(S.projects||[]).filter(function(x){return !x.hidden}).length;
 var txt=S.mission||((S.years||"12+")+" years. "+n+" projects. One mission: creating worlds that never existed — with VFX, 3D and AI, rooted in Sri Lankan and Hindu mythology.");
 var ws=txt.split(/\s+/);ws.forEach(function(w,i){var s=el("span","sw",w);p.appendChild(s);if(i<ws.length-1)p.appendChild(document.createTextNode(" "))});
 var spans=p.querySelectorAll(".sw");if(reduce){spans.forEach(function(s){s.classList.add("on")});return}
 function upd(){var r=p.getBoundingClientRect(),vh=innerHeight,start=vh*.85,end=vh*.25;var t=(start-r.top)/(start-end+r.height*.6);t=Math.max(0,Math.min(1,t));var k=Math.round(t*spans.length);for(var i=0;i<spans.length;i++)spans[i].classList.toggle("on",i<k)}
 addEventListener("scroll",upd,{passive:true});addEventListener("resize",upd);upd()})();

/* ---- counters ---- */
(function(){var st=$("#stats");if(!st)return;var done=false;function run(){if(done)return;done=true;st.querySelectorAll(".st b").forEach(function(b){var m=/^(\d+)(.*)$/.exec(b.textContent.trim());if(!m||reduce)return;var to=+m[1],suf=m[2],t0=performance.now(),D=1400;(function f(now){var k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);b.textContent=Math.round(to*e)+suf;if(k<1)requestAnimationFrame(f)})(t0)})}
 if("IntersectionObserver" in window)new IntersectionObserver(function(es){if(es[0].isIntersecting)run()},{threshold:.4}).observe(st);else run()})();

/* ---- story: text + character frame (PNG big -> small, cropped by the frame) ---- */
(function(){var t=$("#storyText");if(t)t.textContent=S.storyText||(A.paragraphs||[])[1]||(A.paragraphs||[])[0]||"";if(S.storyTitle)$("#storyTitle").textContent=S.storyTitle;
 var png=S.frameCharacter||A.sideImage||S.contactRight||S.contactLeft||"",img=$("#fchar"),fr=$("#frame");
 if(!png){fr.classList.add("nochar")}else{img.src=png;img.draggable=false}
 if(reduce){fr.style.setProperty("--p",1);return}
 function upd(){var r=fr.getBoundingClientRect(),vh=innerHeight;var p=(vh-r.top)/(vh*.55+r.height*.45);p=Math.max(0,Math.min(1,p));fr.style.setProperty("--p",p.toFixed(3))}
 addEventListener("scroll",upd,{passive:true});addEventListener("resize",upd);upd()})();

/* ---- services: give each card a picture ---- */
(function(){var cards=document.querySelectorAll("#svc .sv");if(!cards.length)return;var P=(S.projects||[]).filter(function(p){return !p.hidden&&p.thumb});
 function byCat(c){var x=P.filter(function(p){return p.category===c})[0];return x&&x.thumb}
 var map=[byCat("Commercials"),byCat("Beauty & Fashion")||byCat("Short Films"),((S.characters||[])[0]||{}).src||(S.characters||[])[0],byCat("Mythology & Devotional"),BD.academy||covers[0]];
 cards.forEach(function(c,i){var sv=(S.services||[])[i]||{},src=sv.image||map[i]||thumbs[i%Math.max(thumbs.length,1)];if(typeof src==="object"&&src)src=src.src;if(!src)return;var im=el("div","svimg");im.style.backgroundImage="url('"+String(src).replace(/'/g,"%27")+"')";c.insertBefore(im,c.firstChild);c.classList.add("hasimg")})})();

/* ---- academy: ticket-style course cards ---- */
(function(){if(!AC.visible)return;var sec=$("#acad");sec.hidden=false;
 $("#acTitle").textContent=AC.title||"Isuru Ai Academy";$("#acSub").textContent=(AC.siHead?AC.siHead+" · ":"")+"Physical AI classes"+(AC.location?" in "+AC.location:"")+".";
 var w=$("#tix");(AC.courses||[]).forEach(function(c,i){var t=el("a","tik"+(c.separate?" pro":""));t.href="academy.html#register";
  t.appendChild(el("small",null,c.level||c.type||("Course "+(i+1))));t.appendChild(el("h3",null,c.name||""));if(c.fee)t.appendChild(el("b","tfee",c.fee));
  var ul=el("ul");[c.duration,c.schedule,c.seats,(c.lessons||[]).length?(c.lessons.length+" lessons"):""].filter(Boolean).forEach(function(x){ul.appendChild(el("li",null,x))});t.appendChild(ul);
  t.appendChild(el("span","tbtn","Register →"));var bc=el("div","barcode");t.appendChild(bc);w.appendChild(t)})})();

/* ---- nav: solid after the hero, active link ---- */
(function(){var nav=document.querySelector("nav");function f(){nav.classList.toggle("solid",scrollY>innerHeight*.6)}addEventListener("scroll",f,{passive:true});f();
 var links=[].slice.call(document.querySelectorAll("nav .links a[href^='#']"));if(!("IntersectionObserver" in window))return;
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#"+e.target.id)})}})},{rootMargin:"-45% 0px -50% 0px"});
 links.forEach(function(a){var s=document.querySelector(a.getAttribute("href"));if(s)io.observe(s)})})();

/* ---- bands drift slowly while scrolling (parallax) ---- */
(function(){if(reduce)return;var bs=[].slice.call(document.querySelectorAll(".band"));function f(){var vh=innerHeight;bs.forEach(function(b){var r=b.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;var k=(r.top+r.height/2-vh/2)/vh;b.style.backgroundPosition="center "+(50+k*18).toFixed(1)+"%"})}addEventListener("scroll",f,{passive:true});f()})();
})();
