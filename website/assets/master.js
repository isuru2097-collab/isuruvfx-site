/* Isuru VFX Master — unlock encrypted lessons in the browser (nothing is stored on the computer) */
(function(){
"use strict";
var M=window.MLITE,S=window.SITE||{},CFG=S.master||{};
function $(s){return document.querySelector(s)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var key=null,idx=null,cur=0,curLes=null,cache={},tries=0,lockUntil=0,idle=null,IDLE_MIN=20;

/* login art: his PNG, big, fading from the side into the middle */
(function(){if(CFG.loginBg){var bg=el("div","mlbg");var bi=el("img");bi.src=CFG.loginBg;bi.alt="";bi.draggable=false;bg.appendChild(bi);var L=$("#mLogin");L.insertBefore(bg,L.firstChild);L.classList.add("hasbg");var op=parseFloat(CFG.bgOpacity);L.style.setProperty("--mlbgo",isFinite(op)?op:.45)}})();
(function(){var a=$("#mArt");if(CFG.loginImage){var im=el("img");im.src=CFG.loginImage;im.alt="";im.draggable=false;a.appendChild(im)}else a.classList.add("noimg")})();
/* don't let the browser offer to save the password: masked text field instead of type=password where supported */
(function(){var p=$("#mPass");if(!(window.CSS&&CSS.supports&&(CSS.supports("-webkit-text-security","disc")||CSS.supports("text-security","disc")))){p.type="password";p.autocomplete="new-password"}})();
document.addEventListener("contextmenu",function(e){if(e.target.closest(".mlart,.mimg"))e.preventDefault()});

function msg(t,ok){var m=$("#mMsg");m.textContent=t||"";m.className="mlmsg"+(ok?" ok":"")}
async function getJSON(u){var r=await fetch(u+(u.indexOf("?")<0?"?":"&")+"t="+Date.now(),{cache:"no-store"});if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}

$("#mForm").onsubmit=async function(e){e.preventDefault();
 if(Date.now()<lockUntil){msg("Too many tries. Wait "+Math.ceil((lockUntil-Date.now())/1000)+"s.");return}
 var u=$("#mUser").value.trim(),p=$("#mPass").value;if(!u||!p){msg("Enter username and password.");return}
 var b=$("#mGo");b.disabled=true;b.textContent="Unlocking…";msg("");
 try{var v=await getJSON("master/vault.json");
  var k=await M.deriveKey(u,p,M.unb64(v.salt),v.iter);
  try{idx=await M.dec(k,v.box)}catch(x){throw new Error("bad")}
  key=k;tries=0;$("#mPass").value="";$("#mUser").value="";openApp()}
 catch(x){if(x.message==="bad"){tries++;if(tries>=5){lockUntil=Date.now()+30000;tries=0}msg("Wrong username or password.")}else msg("Lessons are not published yet, or no internet.")}
 finally{b.disabled=false;b.textContent="Unlock 🔓"}};

function logout(){key=null;idx=null;cache={};curLes=null;$("#mLes").innerHTML="";$("#mList").innerHTML="";$("#mTabs").innerHTML="";
 if(document.fullscreenElement)document.exitFullscreen().catch(function(){});document.body.classList.remove("present");
 $("#mApp").hidden=true;$("#mLogin").hidden=false;document.body.classList.add("locked");clearTimeout(idle);msg("Logged out.",true)}
$("#mOut").onclick=logout;
function poke(){if(!key)return;clearTimeout(idle);idle=setTimeout(function(){logout();msg("Logged out after "+IDLE_MIN+" minutes of no activity.",true)},IDLE_MIN*60000)}
["mousemove","keydown","touchstart","scroll","click"].forEach(function(t){addEventListener(t,poke,{passive:true})});
addEventListener("pagehide",function(){key=null;idx=null;cache={}});

function openApp(){$("#mLogin").hidden=true;$("#mApp").hidden=false;document.body.classList.remove("locked");poke();
 var T=$("#mTabs");T.innerHTML="";(idx.courses||[]).forEach(function(c,i){var b=el("button","mtab",c.name||("Course "+(i+1)));b.type="button";b.setAttribute("role","tab");b.onclick=function(){cur=i;curLes=null;drawList();showFirst()};T.appendChild(b)});
 cur=0;drawList();showFirst()}
function lessons(){var c=(idx.courses||[])[cur];return c?(c.lessons||[]):[]}
function drawList(){[].forEach.call($("#mTabs").children,function(b,i){b.classList.toggle("on",i===cur);b.setAttribute("aria-selected",i===cur)});
 var q=($("#mSearch").value||"").toLowerCase(),L=$("#mList");L.innerHTML="";var ls=lessons();
 if(!ls.length){L.appendChild(el("p","mempty","No lessons yet."));return}
 ls.forEach(function(x,i){if(q&&(x.title+" "+(x.summary||"")).toLowerCase().indexOf(q)<0)return;var b=el("button","mli"+(curLes===x.id?" on":""));b.type="button";
  b.appendChild(el("span","mlk",M.letter(i)));var t=el("span","mlt");t.appendChild(el("b",null,x.title||"Lesson"));if(x.summary)t.appendChild(el("small",null,x.summary));b.appendChild(t);
  b.onclick=function(){show(x.id);if(innerWidth<860)$("#mLes").scrollIntoView({behavior:"smooth"})};L.appendChild(b)})}
$("#mSearch").oninput=drawList;
function showFirst(){var ls=lessons();if(ls.length)show(ls[0].id);else $("#mLes").innerHTML='<div class="mempty big">📚<br>No lessons in this course yet.</div>'}
async function show(id){curLes=id;drawList();var A=$("#mLes");A.innerHTML='<div class="mload">Opening lesson…</div>';
 try{var d=cache[id];if(!d){d=await M.dec(key,await getJSON("master/"+id+".json"));cache[id]=d}
  var ls=lessons(),i=ls.findIndex(function(x){return x.id===id});
  A.innerHTML="";var hd=el("div","mlh");hd.appendChild(el("span","mlbig",M.letter(i)));var tt=el("div");tt.appendChild(el("small",null,((idx.courses[cur]||{}).name||"")+" · Lesson "+M.letter(i)));tt.appendChild(el("h2",null,d.title||""));if(d.summary)tt.appendChild(el("p",null,d.summary));hd.appendChild(tt);A.appendChild(hd);
  var body=el("div","mmd");body.innerHTML=M.render(d.body,d.images);M.wireCopy(body);A.appendChild(body);
  var nav=el("div","mnav");if(i>0){var pv=el("button","mbtn ghost","← "+M.letter(i-1)+". "+(ls[i-1].title||""));pv.onclick=function(){show(ls[i-1].id);A.scrollTop=0;scrollTo(0,0)};nav.appendChild(pv)}
  if(i<ls.length-1){var nx=el("button","mbtn","Next: "+M.letter(i+1)+". "+(ls[i+1].title||"")+" →");nx.onclick=function(){show(ls[i+1].id);A.scrollTop=0;scrollTo(0,0)};nav.appendChild(nx)}A.appendChild(nav)}
 catch(e){A.innerHTML='<div class="mempty big">⚠️ Could not open this lesson. Check the internet and try again.</div>'}}
$("#mPresent").onclick=function(){var on=!document.body.classList.contains("present");document.body.classList.toggle("present",on);
 if(on&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(function(){});else if(!on&&document.fullscreenElement)document.exitFullscreen().catch(function(){})};
document.addEventListener("fullscreenchange",function(){if(!document.fullscreenElement)document.body.classList.remove("present")});
addEventListener("keydown",function(e){if(!key||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;var ls=lessons(),i=ls.findIndex(function(x){return x.id===curLes});
 if(e.key==="ArrowRight"&&i<ls.length-1)show(ls[i+1].id);if(e.key==="ArrowLeft"&&i>0)show(ls[i-1].id)});
})();
