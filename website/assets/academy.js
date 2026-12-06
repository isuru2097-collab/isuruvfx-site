/* Isuru VFX Academy page script */
(function(){"use strict";
var S=window.SITE||{},A=S.academy||window.ACADEMY_DEFAULTS||{};
function $(s){return document.querySelector(s)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var preview=/[?&]preview=1/.test(location.search);
if(!A.visible&&!preview){$("#soon").classList.add("on");document.title="Isuru VFX Academy — Coming soon";return}
if(!A.visible&&preview){var pb=el("div","prevbar","PREVIEW — Academy is hidden on the live site");document.body.appendChild(pb)}
var LOGO=(S.brand&&S.brand.logo)||"",lg=$("#logo");
if(LOGO){var li=el("img");li.src=LOGO;li.alt="Isuru Sampath";lg.appendChild(li)}else lg.innerHTML="ISURU<b style='color:var(--ac)'>VFX</b>";
/* hero background videos (from projects) */
(function(){if(A.heroVideos===false)return;var isV=function(p){return /\.(mp4|webm|m4v)$/i.test(p||"")};
 var dk=function(d){var m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(d||"");return m?(m[1]+(m[2]||"00")+(m[3]||"00")):""};
 var ps=(S.projects||[]).filter(function(p){return !p.hidden}).slice().sort(function(a,b){return dk(b.date)<dk(a.date)?-1:dk(b.date)>dk(a.date)?1:0});
 var list=[];ps.forEach(function(p){(p.items||[]).forEach(function(i){if(i.src&&isV(i.src)&&list.indexOf(i.src)<0)list.push(i.src)})});
 if(!list.length)return;var box=$("#aVid"),hero=$("#top");hero.classList.add("hasvid");
 var k=0,cur=null,timer=null,MAX=14000;
 function mk(src){var v=document.createElement("video");v.src=src;v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("muted","");v.preload="auto";v.disablePictureInPicture=true;v.setAttribute("controlslist","nodownload");box.appendChild(v);return v}
 function show(i){var v=mk(list[i]),old=cur;cur=v;var go=function(){v.classList.add("on");if(old){setTimeout(function(){old.pause();old.remove()},1500)}};
  v.addEventListener("playing",go,{once:true});var pr=v.play();if(pr&&pr.catch)pr.catch(function(){go()});
  clearTimeout(timer);if(list.length>1){var done=false,next=function(){if(done||cur!==v)return;done=true;clearTimeout(timer);k=(k+1)%list.length;show(k)};v.addEventListener("ended",function(){clearTimeout(timer);next()},{once:true});v.addEventListener("loadedmetadata",function(){clearTimeout(timer);timer=setTimeout(next,Math.min((v.duration||10)*1000-600,MAX))},{once:true});timer=setTimeout(next,MAX)}else v.loop=true}
 show(0);
 document.addEventListener("visibilitychange",function(){if(!cur)return;if(document.hidden)cur.pause();else cur.play().catch(function(){})});
})();
/* hero */
(function(){var h=$("#aTitle"),t=A.title||"Isuru VFX Academy",m=/^(.*?)(Academy)(.*)$/i.exec(t);if(m){h.appendChild(document.createTextNode(m[1]));h.appendChild(el("span",null,m[2]));if(m[3])h.appendChild(document.createTextNode(m[3]))}else h.textContent=t})();
var SD=window.ACADEMY_DEFAULTS||{};(function(){var vl=A.venueLogo!=null?A.venueLogo:SD.venueLogo;if(!vl){$("#venue").classList.add("off");return}$("#venueImg").src=vl;$("#venueLbl").textContent=(A.venueLabel!=null?A.venueLabel:SD.venueLabel)||""})();$("#siHead").textContent=(A.siHead!=null?A.siHead:SD.siHead)||"";
$("#aTag").textContent=A.tagline||"";$("#aIntro").textContent=A.intro||"";
var allC=(A.courses||[]).filter(function(c){return c&&c.name}),courses=allC.filter(function(c){return !c.separate}),proC=allC.filter(function(c){return c.separate});
var wa=String(A.whatsapp||"").replace(/[^\d]/g,"");if(wa.indexOf("0")===0)wa="94"+wa.slice(1);
function waLink(msg){return wa?"https://wa.me/"+wa+"?text="+encodeURIComponent(msg):"#register"}
$("#waTop").href=waLink("Hi Isuru, I would like to join Isuru VFX Academy.");$("#waMain").href=waLink("Hi Isuru, I would like to register for an Isuru VFX Academy class. My name is: ");
var f=$("#aFacts");[[allC.length+"","courses"],["Physical","classes"],[A.seats||"","",2],[A.location||"","",true]].forEach(function(x){if(!x[0])return;var s=el("span");if(x[2]===2){s.textContent="👥 "+x[0]}else if(x[2]){s.textContent="📍 "+x[0]}else{s.appendChild(el("b",null,x[0]));s.appendChild(document.createTextNode(" "+x[1]))}f.appendChild(s)});
function toolsRow(c){var ts=(c.tools||[]).filter(Boolean);if(!ts.length)return null;var L=A.toolLogos||{},w=el("div","ctools");w.appendChild(el("small",null,"Tools you'll use"));var r=el("div","tlist");
 ts.forEach(function(n){var t=el("span","tool"),lg=L[n];if(lg){t.classList.add("haslogo");var im=el("img");im.src=lg;im.alt=n;im.title=n;t.appendChild(im);t.appendChild(el("b",null,n))}else{t.appendChild(el("i",null,n.charAt(0)));t.appendChild(el("b",null,n))}r.appendChild(t)});w.appendChild(r);return w}
/* courses */
var g=$("#cGrid");
courses.forEach(function(c,i){var d=el("div","ccard "+(i===0?"basic":i===1?"adv":"tvc"));d.appendChild(el("span","clevel",c.level||""));d.appendChild(el("h3",null,c.name));if(c.desc)d.appendChild(el("p","cdesc",c.desc));
 var m=el("div","cmeta");[["🏫",c.type],["📅",c.duration],["📚",(c.lessons||[]).length?(c.lessons.length+" lessons"):""],["🕒",c.schedule],["👥",c.seats]].forEach(function(x){if(!x[1])return;var s=el("span");s.appendChild(el("i",null,x[0]));s.appendChild(document.createTextNode(x[1]));m.appendChild(s)});d.appendChild(m);
 var tr=toolsRow(c);if(tr)d.appendChild(tr);
 if(c.note)d.appendChild(el("div","cnote","💡 "+c.note));
 if(c.fee)d.appendChild(el("div","cfee",c.fee));
 var b=el("div","cbtns"),a1=el("a","btn",'Register');a1.href="#register";a1.onclick=function(e){e.preventDefault();regPick(c.name)};var a2=el("a","btn ghost","See lesson plan");a2.href="#lessons";a2.onclick=function(){showPlan(i)};b.appendChild(a1);b.appendChild(a2);d.appendChild(b);g.appendChild(d)});
/* lesson plans */
var tabs=$("#lTabs"),plans=$("#lPlans");
function showPlan(i){[].forEach.call(tabs.children,function(t,k){t.classList.toggle("on",k===i)});var pl=plans.children[i];if(pl&&showPlan.ready)setTimeout(function(){pl.scrollIntoView({behavior:"smooth",block:"start"})},30)}
courses.forEach(function(c,i){var t=el("button","ltab",(c.level||c.name)+" · "+(c.lessons||[]).length+" lessons");t.onclick=function(){showPlan(i)};tabs.appendChild(t);
 var p=el("div","lplan on"),hd=el("div","lhead");p.id="plan-"+i;hd.appendChild(el("h3",null,c.name));hd.appendChild(el("span",null,[c.type,c.duration,c.schedule].filter(Boolean).join(" · ")));p.appendChild(hd);if(c.note){p.appendChild(el("div","cnote",  "💡 "+c.note))}if(false)p.appendChild(hd);
 var lg2=el("div","lgrid");(c.lessons||[]).forEach(function(l,k){var cd=el("div","lcard");cd.appendChild(el("div","lnum",(k<9?"0":"")+(k+1)));cd.appendChild(el("b",null,l.t||""));if(l.d)cd.appendChild(el("p",null,l.d));lg2.appendChild(cd)});p.appendChild(lg2);plans.appendChild(p)});
if(courses.length)showPlan(0);showPlan.ready=true;
/* separate professional course(s) */
(function(){var sec=$("#pro"),w=$("#proWrap");if(!proC.length){sec.style.display="none";var n=$("#navPro");if(n)n.style.display="none";return}
 if(proC.length===1){$("#proTitle").textContent=proC[0].name;$("#proSub").textContent=proC[0].level||"Professional course";var n2=$("#navPro");if(n2)n2.textContent=proC[0].name.replace(/^Advertising\s+/i,"")}
 proC.forEach(function(c){var box=el("div","probox"),top=el("div","protop"),L=el("div","proinfo");
  L.appendChild(el("span","clevel",c.level||"Professional"));if(proC.length>1)L.appendChild(el("h3",null,c.name));if(c.desc)L.appendChild(el("p","cdesc",c.desc));
  var m=el("div","cmeta");[["🏫",c.type],["📅",c.duration],["📚",(c.lessons||[]).length?(c.lessons.length+" lessons"):""],["🕒",c.schedule],["👥",c.seats]].forEach(function(x){if(!x[1])return;var s=el("span");s.appendChild(el("i",null,x[0]));s.appendChild(document.createTextNode(x[1]));m.appendChild(s)});L.appendChild(m);
  var tr2=toolsRow(c);if(tr2)L.appendChild(tr2);
  if(c.note)L.appendChild(el("div","cnote","💡 "+c.note));
  var R=el("div","proprice");R.appendChild(el("small",null,"Course fee"));R.appendChild(el("div","pfee",c.fee||"Ask for price"));var rb=el("a","btn big","💬 Register");rb.href="#register";rb.onclick=function(e){e.preventDefault();regPick(c.name)};R.appendChild(rb);
  top.appendChild(L);top.appendChild(R);box.appendChild(top);
  if((c.lessons||[]).length){box.appendChild(el("h4","prol","Lesson plan"));var g2=el("div","lgrid");c.lessons.forEach(function(l,k){var cd=el("div","lcard");cd.appendChild(el("div","lnum",(k<9?"0":"")+(k+1)));cd.appendChild(el("b",null,l.t||""));if(l.d)cd.appendChild(el("p",null,l.d));g2.appendChild(cd)});box.appendChild(g2)}
  w.appendChild(box)})})();
/* weirdo School section */
(function(){var SC=A.school||(window.ACADEMY_DEFAULTS||{}).school||null,sec=$("#school");if(!SC||SC.show===false){sec.style.display="none";var n=$("#navSchool");if(n)n.style.display="none";return}
 $("#sTitle").textContent=SC.title||"About the school";$("#sDesc").textContent=SC.desc||"";
 var vl=A.venueLogo!=null?A.venueLogo:(window.ACADEMY_DEFAULTS||{}).venueLogo;if(vl)$("#sLogo").src=vl;else $("#sLogo").remove();
 if(SC.photo){var im=el("img");im.src=SC.photo;im.alt=SC.personName||"";$("#sPhoto").appendChild(im)}else{$("#sPhoto").remove();document.querySelector(".sgrid").style.gridTemplateColumns="1fr"}
 $("#sRole").textContent=SC.personRole||"";$("#sName").textContent=SC.personName||"";
 if(SC.phone){$("#sPhoneTxt").textContent=SC.phone;$("#sPhone").href="tel:"+SC.phone.replace(/[^\d+]/g,"")}else $("#sPhone").remove();
 var L=$("#sLinks");
 if(/^https:\/\//.test(SC.facebook||"")){var f=el("a","slink");f.href=SC.facebook;f.target="_blank";f.rel="noopener";f.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8.5V6.6c0-.9.6-1.1 1-1.1h2.6V1.6L14 1.6c-4 0-4.9 3-4.9 4.9v2H6.8v4h2.3V22H14v-9.5h3.3l.4-4H14z"/></svg>';f.appendChild(document.createTextNode(SC.fbLabel||"Facebook"));L.appendChild(f)}
 if(SC.phone){var w=el("a","slink");var wn=SC.phone.replace(/[^\d]/g,"");if(wn.indexOf("0")===0)wn="94"+wn.slice(1);w.href="https://wa.me/"+wn;w.target="_blank";w.rel="noopener";w.textContent="💬 WhatsApp";L.appendChild(w)}
 if(SC.location){L.appendChild(el("span","slink",  "📍 "+SC.location))}
})();
/* teacher */
var ab=S.about||{};if(ab.photo){var im=el("img");im.src=ab.photo;im.alt="Isuru Sampath";$("#tPhoto").appendChild(im)}else{$("#tPhoto").remove();document.querySelector(".tgrid").style.gridTemplateColumns="1fr"}
$("#tBio").textContent=(ab.paragraphs||[]).join(" ");
(ab.aiTools||[]).forEach(function(x){$("#tTools").appendChild(el("span",null,x))});
/* register info */
var r=$("#rInfo"),C=S.contact||{};
if(A.whatsapp){var a=el("a",null,"WhatsApp: "+A.whatsapp);a.href=waLink("Hi Isuru");a.target="_blank";r.appendChild(a);r.appendChild(el("br"))}
var AE=(A.email!=null?A.email:(window.ACADEMY_DEFAULTS||{}).email)||"";if(AE){var ae=el("a",null,AE);ae.href="mailto:"+AE;r.appendChild(ae);r.appendChild(el("br"))}
if(A.location)r.appendChild(document.createTextNode("📍 "+A.location));
/* ===== registration form (Netlify Forms) ===== */
function regPick(name){var s=$("#rCourse");if(s){s.value=name;regSync()}var R=$("#register");if(R)R.scrollIntoView({behavior:"smooth",block:"start"})}
function regSync(){var v=$("#rCourse").value;[].forEach.call($("#rCourses").children,function(b){b.classList.toggle("on",b.dataset.c===v)})}
(function(){var F=$("#regForm");if(!F)return;var sel=$("#rCourse"),rc=$("#rCourses");
 allC.forEach(function(c){var o=el("option",null,c.name);o.value=c.name;sel.appendChild(o);
  var b=el("button","rcb");b.type="button";b.dataset.c=c.name;b.appendChild(el("b",null,c.name));var sm=[c.fee,c.schedule].filter(Boolean).join(" · ");if(sm)b.appendChild(el("small",null,sm));if(c.separate)b.classList.add("pro");b.onclick=function(){sel.value=c.name;regSync()};rc.appendChild(b)});
 sel.onchange=regSync;
 var fee=A.regFee!=null?A.regFee:"Rs. 1,000";$("#rFee").textContent=fee?"— "+fee:"";
 var pay=$("#rPay"),pi=String(A.payInfo||"").trim();
 pay.appendChild(el("p","rpt","Pay the registration fee"+(fee?" ("+fee+")":"")+" and upload a photo of the slip / receipt below."));
 if(pi){var pre=el("div","rpi",pi);pay.appendChild(pre)}else{var q=el("p","rpi");q.appendChild(document.createTextNode("Payment details: "));var wl=el("a",null,"ask on WhatsApp");wl.href=waLink("Hi Isuru, please send the payment details for the Academy registration fee.");wl.target="_blank";wl.rel="noopener";q.appendChild(wl);pay.appendChild(q)}
 var slip=$("#rSlip"),prev=$("#rSlipPrev"),slipBlob=null,slipName="";
 function shrink(f){return new Promise(function(res){if(!/^image\//.test(f.type)||/gif|svg/.test(f.type)){res(f);return}var u=URL.createObjectURL(f),im=new Image();im.onload=function(){var M=1600,w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,M/Math.max(w,h));var cv=document.createElement("canvas");cv.width=Math.round(w*k);cv.height=Math.round(h*k);cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);cv.toBlob(function(b){res(b&&b.size<f.size?b:f)},"image/jpeg",.82)};im.onerror=function(){URL.revokeObjectURL(u);res(f)};im.src=u})}
 slip.onchange=async function(){prev.innerHTML="";slipBlob=null;var f=slip.files[0];if(!f)return;if(f.size>15*1024*1024){alert("File is too big (max 15 MB).");slip.value="";return}
  slipBlob=await shrink(f);slipName=(f.name||"slip").replace(/\.[^.]+$/,"")+(slipBlob===f?(f.name.match(/\.[^.]+$/)||[""])[0]:".jpg");
  if(/^image\//.test(slipBlob.type)){var im=el("img");im.src=URL.createObjectURL(slipBlob);prev.appendChild(im)}else prev.appendChild(el("span",null,"📄 "+f.name));
  if(slipBlob.size>7.5*1024*1024){alert("This file is too big. Please upload a photo (JPG/PNG) of the slip.");slip.value="";slipBlob=null;prev.innerHTML=""}};
 function done(){F.hidden=true;var d=$("#regDone");d.hidden=false;var w=$("#regDoneTxt");if(A.whatsapp)w.textContent="Thank you. We will check your payment and contact you on WhatsApp to confirm your seat. Questions: "+A.whatsapp;d.scrollIntoView({behavior:"smooth",block:"center"})}
 if(/[?&]registered=1/.test(location.search))done();
 F.onsubmit=async function(e){e.preventDefault();var m=$("#rMsg");m.className="rmsg";
  if(!sel.value){m.textContent="Please choose a course.";m.classList.add("err");sel.focus();return}
  if(!slipBlob){m.textContent="Please upload the payment slip photo.";m.classList.add("err");return}
  if(location.protocol==="file:"||preview){m.textContent="Preview only — the form works on the published site (isuruvfx.netlify.app).";m.classList.add("err");return}
  var fd=new FormData(F);fd.delete("slip");fd.append("slip",slipBlob,slipName||"slip.jpg");
  var bt=$("#rSend");bt.disabled=true;bt.textContent="Sending…";
  try{var onNl=/netlify\.app$/.test(location.hostname),ep=onNl?"/":(A.formEndpoint||"https://isuruvfx.netlify.app/");var r=await fetch(ep,onNl?{method:"POST",body:fd}:{method:"POST",body:fd,mode:"no-cors"});if(onNl&&!r.ok)throw new Error("HTTP "+r.status);done()}
  catch(err){m.textContent="Could not send ("+err.message+"). Check your internet and try again, or register on WhatsApp.";m.classList.add("err");bt.disabled=false;bt.textContent="✅ Submit registration"}}
})();
$("#yr").textContent=new Date().getFullYear();
/* protection */
if(!(S.settings&&S.settings.protect===false)){document.addEventListener("contextmenu",function(e){if(e.target.tagName==="IMG")e.preventDefault()},true);document.addEventListener("dragstart",function(e){if(e.target.tagName==="IMG")e.preventDefault()},true)}
})();
