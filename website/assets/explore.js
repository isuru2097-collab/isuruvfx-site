/* Home page icon row: slides in on the first scroll, leaves (and the gap closes) when you scroll on into Selected Work. */
(function(){
var work=document.getElementById("work");
if(!work||document.body.getAttribute("data-page")!=="home")return;
var S=window.SITE||{},X=S.explore||window.EXPLORE_DEFAULTS;
if(!X||X.on===false)return;
var items=(X.items||[]).filter(function(x){return x.on!==false&&x.img&&!(x.link==="tharuka.html"&&!(S.tharukaInfo&&S.tharukaInfo.enabled))});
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
/* glow ring: each card starts one corner further round than the card before it */
cards.forEach(function(c,i){c.style.setProperty("--gd",(-(i%4)*.8).toFixed(1)+"s")});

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
var closing=0;
function free(){box.style.height=box.style.overflow="";}
function enter(){
 shown=true;clearTimeout(t1);cancelAnimationFrame(closing);free();box.style.transition="";sides();box.classList.remove("leaving");box.className="open";
 lock=performance.now()+700;
 t2=setTimeout(function(){box.classList.add("done")},2400);
}
/* take away height that is above the screen without moving anything the visitor sees; keeps smooth-scroll momentum */
function scrollFix(dy){
 var l=window.__lenis;
 if(!l){scrollBy({top:dy,behavior:"instant"});return}
 var at=l.animatedScroll,to=l.targetScroll;
 l.scrollTo(Math.max(0,at+dy),{immediate:true,force:true});
 if(Math.abs(to-at)>2)l.scrollTo(Math.max(0,to+dy),{force:true});
}
/* the gap closes: Selected Work glides up to the menu bar; whatever is left once it is there is removed out of sight */
function close(){
 var h=box.getBoundingClientRect().height,prev=performance.now();
 box.style.transition="none";box.style.overflow="hidden";box.style.height=h+"px";
 function done(){box.classList.add("shut");free();void box.offsetHeight;box.style.transition="";lock=performance.now()+200}
 closing=requestAnimationFrame(function step(now){
  var k=Math.max(0,Math.min((now-prev)/16.7,3));prev=now;
  var gap=work.getBoundingClientRect().top-60;
  if(gap<=1){var rest=h;done();scrollFix(-rest);lastY=scrollY;return}
  h-=Math.min(h,(gap*.1+1)*k);box.style.height=h+"px";lastY=scrollY;
  if(h<.5){done();return}
  closing=requestAnimationFrame(step);
 });
}
function leave(){
 shown=false;clearTimeout(t2);sides();box.classList.remove("done");box.classList.add("leaving");
 lock=performance.now()+2000;
 t1=setTimeout(close,450);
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
