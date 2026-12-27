/* Isuru VFX — Tharuka Premasiri (Web & UI/UX) page script. Content comes from data.js (window.SITE), edited by Isuru VFX Studio. */
(function(){
"use strict";
var S=window.SITE||{},T=S.tharukaInfo||{},B=S.brand||{};
/* page switched off in the Studio: send visitors to the home page */
if(!T.enabled&&!/[?&]preview=1/.test(location.search)){location.replace("index.html");return}
var LOGO=B.logo||"";
var lg=document.getElementById("logo");
if(lg){if(LOGO){var li=document.createElement("img");li.src=LOGO;li.alt="Isuru Sampath";lg.appendChild(li)}else{lg.innerHTML="ISURU<b style='color:var(--ac)'>VFX</b>"}}

if(T.name){var h=document.getElementById("thrName");if(h)h.textContent=T.name}
if(T.title){var tp=document.getElementById("thrTitleP");if(tp)tp.textContent=T.title}

if(S.tharukaMascot){var mw=document.getElementById("thrMascot");if(mw){var im=document.createElement("img");im.src=S.tharukaMascot;im.alt=T.name||"";mw.appendChild(im)}}

var bw=document.getElementById("thrBio");
if(bw){(T.bio||"Web & UI/UX designer, building clean, modern websites and interfaces.").split(/\n{2,}/).forEach(function(par){if(!par.trim())return;var p=document.createElement("p");p.textContent=par.trim();bw.appendChild(p)})}

var lw=document.getElementById("thrLinks");
if(lw){
 if(T.gmail){var a=document.createElement("a");a.href="mailto:"+T.gmail;a.textContent="✉ "+T.gmail;lw.appendChild(a)}
 if(T.contact){var b=document.createElement("a");b.href="tel:"+String(T.contact).replace(/[^\d+]/g,"");b.textContent="📞 "+T.contact;lw.appendChild(b)}
 if(T.behance){var c=document.createElement("a");c.href=T.behance;c.target="_blank";c.rel="noopener";c.textContent="🎨 Behance";lw.appendChild(c)}
}

var sw=document.getElementById("thrSite");
if(sw){
 var site=T.website===undefined?"https://tharukapremasiri.com":T.website;
 if(/^https?:\/\//i.test(site)){
  var w=document.createElement("a");w.className="tsite";w.href=site;w.target="_blank";w.rel="noopener";
  w.innerHTML='<span class="tsite-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.500 18.400 12 21c-2.5-2.600-3.800-5.600-3.800-9S9.500 5.600 12 3z"/></svg></span><span class="tsite-tx"><b>Visit my website</b><small></small></span><span class="tsite-go" aria-hidden="true">↗</span>';
  w.querySelector("small").textContent=site.replace(/^https?:\/\/(www\.)?/i,"").replace(/\/$/,"");
  sw.appendChild(w)}
}

/* "What I do" cards + numbers */
(function(){var box=document.getElementById("thrSkills");if(!box)return;
 var D=window.THARUKA_SKILLS||{},O=T.skills||{},K={};Object.keys(D).forEach(function(k){K[k]=O[k]!=null?O[k]:D[k]});
 if(K.show===false){box.style.display="none";return}
 function add(p,t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;p.appendChild(e);return e}
 function lines(s){return String(s||"").split("\n").map(function(x){return x.trim()}).filter(Boolean)}
 add(box,"small","","WHAT I DO");add(box,"h2","",K.title);if(K.intro)add(box,"p","sub",K.intro);
 var cards=add(box,"div","tsk-cards");
 ["c1","c2"].forEach(function(n,i){if(!K[n+"Title"])return;var c=add(cards,"div","tsk-card");add(c,"span","no","0"+(i+1));add(c,"h3","",K[n+"Title"]);if(K[n+"Desc"])add(c,"p","",K[n+"Desc"]);
  var ul=add(c,"ul");lines(K[n+"List"]).forEach(function(l){var li=add(ul,"li"),j=l.indexOf("\u2014");if(j>0){add(li,"b","",l.slice(0,j).trim());li.appendChild(document.createTextNode(" \u2014 "+l.slice(j+1).trim()))}else li.textContent=l});
  var tg=add(c,"div","tsk-tags");String(K[n+"Tags"]||"").split(",").map(function(x){return x.trim()}).filter(Boolean).forEach(function(x){add(tg,"span","",x)})});
 var st=lines(K.stats);if(st.length){var g=add(box,"div","tsk-stats");st.forEach(function(l){var q=l.split("|"),d=add(g,"div");add(d,"b","",q[0].trim());add(d,"span","",(q[1]||"").trim())})}
})();

var G=(S.tharuka||[]).filter(function(x){return x&&x.src});
var gsec=document.getElementById("thrGallery"),gw=document.getElementById("thrGal");
if(gw){
 if(!G.length){if(gsec)gsec.style.display="none"}
 else{G.forEach(function(x){var d=document.createElement("div");d.className="gi";var a=document.createElement("a");a.href=x.src;a.target="_blank";a.rel="noopener";
  var im=document.createElement("img");im.src=x.src;im.alt=x.title||"";im.loading="lazy";im.decoding="async";a.appendChild(im);d.appendChild(a);
  if(x.title){var t=document.createElement("div");t.className="gt";t.textContent=x.title;d.appendChild(t)}
  gw.appendChild(d)})}
}

var pw=document.getElementById("thrPk");
var ps=document.getElementById("thrPackages");
if(ps&&T.packagesOn===false){ps.style.display="none";pw=null}
/* neon line that runs round the whole card shape (badge circle + header bar + body) */
function neon(c){var NS="http://www.w3.org/2000/svg",sv=document.createElementNS(NS,"svg");sv.setAttribute("class","tpk-neon");sv.setAttribute("aria-hidden","true");
 var ps=[];function path(par,cls){var p=document.createElementNS(NS,"path");p.setAttribute("class",cls);p.setAttribute("pathLength","1000");par.appendChild(p);ps.push(p);return p}
 path(sv,"base");
 /* comet: stacked dashes sharing one head, so it goes from a hair-thin tail to a bright thick front */
 var g=document.createElementNS(NS,"g"),N=18,T=3.8+Math.random()*3.4,O=Math.random()*T;g.setAttribute("class","run");sv.appendChild(g);
 function seg(L,w,o,col){var p=path(g,"tail");p.style.strokeDasharray=L+" "+(1000-L);p.style.strokeWidth=w;p.style.strokeOpacity=o;p.style.animationDuration=T+"s";p.style.animationDelay=((L/1000-1)*T-O)+"s";if(col)p.style.stroke=col}
 for(var i=0;i<N;i++){var k=i/(N-1);seg(Math.round(290-278*k),(0.5+3.3*k*k).toFixed(2),(0.16+0.2*k).toFixed(2))}
 seg(5,5.5,1,"#fff");
 c.appendChild(sv);
 function draw(){var ic=c.querySelector(".tpk-ic"),bar=c.querySelector(".tpk-bar"),body=c.querySelector(".tpk-body");if(!c.offsetWidth)return;
  var W=c.offsetWidth,H=c.offsetHeight,y=bar.offsetTop,B=body.offsetTop,r=18,d;
  if(ic){var R=ic.offsetWidth/2,x1=R+Math.sqrt(R*R-(y-R)*(y-R)),x0=R-Math.sqrt(R*R-(B-R)*(B-R));
   d="M"+x1+" "+y+"H"+(W-r)+"A"+r+" "+r+" 0 0 1 "+W+" "+(y+r)+"V"+(H-r)+"A"+r+" "+r+" 0 0 1 "+(W-r)+" "+H+"H"+r+"A"+r+" "+r+" 0 0 1 0 "+(H-r)+"V"+B+"H"+x0+"A"+R+" "+R+" 0 1 1 "+x1+" "+y+"Z"}
  else{var L=bar.offsetLeft;d="M"+(L+r)+" "+y+"H"+(W-r)+"A"+r+" "+r+" 0 0 1 "+W+" "+(y+r)+"V"+(H-r)+"A"+r+" "+r+" 0 0 1 "+(W-r)+" "+H+"H"+r+"A"+r+" "+r+" 0 0 1 0 "+(H-r)+"V"+B+"H"+L+"V"+(y+r)+"A"+r+" "+r+" 0 0 1 "+(L+r)+" "+y+"Z"}
  ps.forEach(function(p){p.setAttribute("d",d)})}
 if(window.ResizeObserver)new ResizeObserver(draw).observe(c);else{setTimeout(draw,300);window.addEventListener("resize",draw)}}
if(pw){var foot=T.packagesFoot===undefined?"Prices may vary with the amount of work, so they are negotiable. Talk to us and agree on a price.":T.packagesFoot;
 if(foot){var fp=document.createElement("p");fp.className="tpk-foot";fp.textContent=foot;pw.parentNode.appendChild(fp)}
 var sub=ps.querySelector(".sub");if(sub&&T.packagesNote)sub.textContent=T.packagesNote;
 function mk(p,t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;p.appendChild(e);return e}
 (T.packages||[]).filter(function(x){return x&&x.name}).forEach(function(x,i){
 var c=mk(pw,"article","tpkc"+(x.recommended?" rec":""));
 var head=mk(c,"div","tpk-head");
 if(x.icon){var im=mk(head,"img","tpk-ic");im.src=x.icon;im.alt="";im.loading="lazy"}
 var bar=mk(head,"div","tpk-bar");mk(bar,"h3","",x.name);if(x.price)mk(bar,"div","price",x.price);
 var body=mk(c,"div","tpk-body");
 if(x.recommended)mk(body,"span","tpk-tag","Recommended");
 if(x.note)mk(body,"div","tpk-note",x.note);
 if(x.inherits)mk(body,"div","tpk-inh","Everything in "+x.inherits+", plus:");
 if(x.desc&&!x.features)mk(body,"p","",x.desc);
 var ul=mk(body,"ul");String(x.features||"").split("\n").forEach(function(l){if(l.trim())mk(ul,"li","",l.trim())});neon(c)})}

var hb=document.getElementById("thrHireBtns");
if(hb){
 if(T.gmail){var a2=document.createElement("a");a2.className="btn";a2.href="mailto:"+T.gmail+"?subject="+encodeURIComponent("Website project enquiry");a2.textContent="Get a quote";hb.appendChild(a2)}
 if(T.contact){var num=String(T.contact).replace(/[^\d]/g,"");if(num.indexOf("0")===0)num="94"+num.slice(1);var b2=document.createElement("a");b2.className="btn ghost";b2.href="https://wa.me/"+num;b2.target="_blank";b2.rel="noopener";b2.textContent="WhatsApp";hb.appendChild(b2)}
 if(T.behance){var c2=document.createElement("a");c2.className="btn ghost";c2.href=T.behance;c2.target="_blank";c2.rel="noopener";c2.textContent="View Behance";hb.appendChild(c2)}
}

/* page cover image behind the title (reuses the same D.pageCovers.tharuka / D.pageNotes.tharuka set in Studio) */
var src=(S.pageCovers||{}).tharuka,hh=document.querySelector(".phead");
if(src&&hh){hh.classList.add("hascover");var cvb=document.createElement("div");cvb.className="phcover";cvb.style.backgroundImage="url('"+String(src).replace(/'/g,"%27")+"')";hh.insertBefore(cvb,hh.firstChild)}
var note=(S.pageNotes||{}).tharuka;
if(note&&hh){var n=document.createElement("div");n.className="phnote";n.textContent=note;hh.appendChild(n)}

document.getElementById("yr").textContent=new Date().getFullYear();
if(S.updated){var upd=document.getElementById("upd");if(upd)upd.textContent="Last updated: "+S.updated}
})();

/* faint circuit-board line art behind the page, with signals running along the traces */
(function(){
 var NS="http://www.w3.org/2000/svg",sv=document.createElementNS(NS,"svg"),lw=0,lh=0,timer;
 sv.setAttribute("class","thr-circuit");sv.setAttribute("aria-hidden","true");document.body.appendChild(sv);
 function node(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
 function draw(){
  var W=window.innerWidth,H=window.innerHeight;if(W===lw&&H<=lh)return;lw=W;lh=H+120;H=lh;
  var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  var G=26,base=node("g",{"class":"c-base"}),run=node("g",{"class":"c-run"}),n=Math.min(70,Math.round(W*H/22000)),cols=Math.ceil(Math.sqrt(n*W/H)),rows=Math.ceil(n/cols);
  sv.setAttribute("viewBox","0 0 "+W+" "+H);sv.style.height=H+"px";sv.textContent="";
  for(var i=0;i<cols*rows;i++){
   var x=Math.round(((i%cols)+rnd())*W/cols/G)*G,y=Math.round((Math.floor(i/cols)+rnd())*H/rows/G)*G,horiz=rnd()<.5,sx=rnd()<.5?-1:1,sy=rnd()<.5?-1:1;
   var a=G*(2+Math.floor(rnd()*5)),b=G*(1+Math.floor(rnd()*3)),c=G*(2+Math.floor(rnd()*4)),lanes=rnd()<.35?3:1;
   for(var l=0;l<lanes;l++){
    var o=l*9,px=horiz?x:x+o,py=horiz?y+o:y,d="M"+px+" "+py;
    if(horiz){d+="h"+sx*(a-o*sx*sy*.4)+"l"+sx*b+" "+sy*b+"h"+sx*c}else{d+="v"+sy*(a-o*sx*sy*.4)+"l"+sx*b+" "+sy*b+"v"+sy*c}
    var p=node("path",{d:d,pathLength:100});base.appendChild(p);
    var ex=horiz?px+sx*(a-o*sx*sy*.4+b+c):px+sx*b,ey=horiz?py+sy*b:py+sy*(a-o*sx*sy*.4+b+c);
    base.appendChild(node("circle",{cx:px,cy:py,r:3.5}));base.appendChild(node("circle",{cx:ex,cy:ey,r:3.5}));
    if(l===0&&rnd()<.55){var q=node("path",{d:d,pathLength:100});q.style.animationDuration=(3.5+Math.random()*4)+"s";q.style.animationDelay=(-Math.random()*7)+"s";run.appendChild(q)}
   }
   if(rnd()<.14){var s=G*2;base.appendChild(node("rect",{x:x-s/2,y:y-s/2,width:s,height:s,rx:5}));for(var k=-1;k<=1;k++){var t=k*13;base.appendChild(node("path",{d:"M"+(x+t)+" "+(y-s/2)+"v-10M"+(x+t)+" "+(y+s/2)+"v10M"+(x-s/2)+" "+(y+t)+"h-10M"+(x+s/2)+" "+(y+t)+"h10"}))}}
  }
  sv.appendChild(base);sv.appendChild(run)}
 draw();window.addEventListener("resize",function(){clearTimeout(timer);timer=setTimeout(draw,250)});
})();
