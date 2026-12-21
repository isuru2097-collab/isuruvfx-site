/* Home page icon row: slides in on the first scroll, leaves (and the gap closes) when you scroll on into Selected Work. */
(function(){
var work=document.getElementById("work");
if(!work||document.body.getAttribute("data-page")!=="home")return;
var S=window.SITE||{},X=S.explore||window.EXPLORE_DEFAULTS;
if(!X||X.on===false)return;
var items=(X.items||[]).filter(function(x){return x.on!==false&&x.img});
if(!items.length)return;
function link(x){
 var l=String(x.link||"").trim();
 if(!l||/^\s*(javascript|data):/i.test(l))return "#contact";
 if(l==="academy.html"&&!(S.academy&&S.academy.visible))return "#contact";
 if(l==="tharuka.html"&&!(S.tharukaInfo&&S.tharukaInfo.enabled))return "#contact";
 return l;
}
function esc(t){return String(t||"").replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var box=document.createElement("div");box.id="explore";
box.innerHTML='<div class="exin"><div class="excards" style="--n:'+Math.min(items.length,6)+';--m:'+Math.min(items.length,3)+'">'+items.map(function(x){return '<a class="excard" href="'+esc(link(x))+'"><img src="'+esc(x.img)+'" alt="" width="360" height="360"><b>'+esc(x.title)+'</b><span>'+esc(x.text)+'</span></a>'}).join("")+'</div></div>';
work.parentNode.insertBefore(box,work);
/* Studio preview and reduced motion: show the row without animation */
if(matchMedia("(prefers-reduced-motion:reduce)").matches||/[?&]preview=1/.test(location.search)){box.className="still";if(location.hash==="#explore")setTimeout(function(){box.scrollIntoView({block:"center"})},300);return}
box.className="shut";
var cards=[].slice.call(box.querySelectorAll(".excard")),grid=box.querySelector(".excards");
/* glow ring: every card gets its own speed, start point and direction */
cards.forEach(function(c){var t=2.2+Math.random()*3.8;c.style.setProperty("--gs",t.toFixed(2)+"s");c.style.setProperty("--gd",(-Math.random()*t).toFixed(2)+"s");c.style.setProperty("--gr",Math.random()<.5?"reverse":"normal")});

/* horizontal motion blur that follows each card's speed */
var NS="http://www.w3.org/2000/svg",svg=document.createElementNS(NS,"svg");
svg.setAttribute("width","0");svg.setAttribute("height","0");svg.setAttribute("aria-hidden","true");svg.style.position="absolute";
svg.innerHTML=cards.map(function(c,i){return '<filter id="exb'+i+'" x="-60%" y="-70%" width="220%" height="240%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0"/></filter>'}).join("");
document.body.appendChild(svg);
var raf;
function blur(){
 cancelAnimationFrame(raf);
 var last=cards.map(function(c){return c.getBoundingClientRect().left}),start=performance.now(),prev=start;
 (function step(now){
  var f=Math.max((now-prev)/16.7,.5);prev=Math.max(now,prev);
  cards.forEach(function(c,i){
   var x=c.getBoundingClientRect().left,b=Math.min(Math.abs(x-last[i])/f*.45,28);last[i]=x;
   svg.children[i].firstChild.setAttribute("stdDeviation",b.toFixed(1)+" 0");
   c.style.filter=b>.4?"url(#exb"+i+")":"";
  });
  if(now-start<2600)raf=requestAnimationFrame(step);else cards.forEach(function(c){c.style.filter=""});
 })(start);
}

var shown=false,lastY=scrollY,lock=0,t1,t2;
function sides(){
 var cols=getComputedStyle(grid).gridTemplateColumns.split(" ").length;
 cards.forEach(function(c,i){
  var col=i%cols,left=col<cols/2,order=left?col:cols-1-col,row=Math.floor(i/cols);
  c.style.setProperty("--x",(left?-1:1)*innerWidth+"px");
  c.style.setProperty("--o",order*.06+"s");
  c.style.setProperty("--d",.2+order*.12+row*.15+"s");
 });
}
function enter(){
 shown=true;clearTimeout(t1);sides();box.className="open";blur();
 lock=performance.now()+700;
 t2=setTimeout(function(){box.classList.add("done")},2400);
}
function scrollFix(dy){
 var l=window.__lenis;
 if(l)l.scrollTo(Math.max(0,l.animatedScroll+dy),{immediate:true,force:true});else scrollBy({top:dy,behavior:"instant"});
}
function leave(){
 shown=false;clearTimeout(t2);sides();box.classList.remove("done");box.classList.add("leaving");blur();
 lock=performance.now()+1500;
 t1=setTimeout(function(){
  box.classList.add("shut");
  /* keep Selected Work from sliding up behind the menu bar */
  var t0=performance.now();
  (function hold(now){
   var top=work.getBoundingClientRect().top;
   if(top<60&&top>-160)scrollFix(top-60);
   if(now-t0<850)requestAnimationFrame(hold);else lastY=scrollY;
  })(t0);
 },500);
}
function check(){
 var y=scrollY,d=y-lastY;lastY=y;
 if(performance.now()<lock||Math.abs(d)<1)return;
 var top=box.getBoundingClientRect().top,vh=innerHeight;
 if(shown){if(d>0&&top<50&&top>-grid.offsetHeight)leave();}
 else if(y>10&&top>60){
  if((d>0&&top<vh*.75&&!box.classList.contains("leaving"))||(d<0&&top>vh*.3&&top<vh))enter();
 }
}
addEventListener("scroll",check,{passive:true});
})();
