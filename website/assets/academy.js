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
var SD=window.ACADEMY_DEFAULTS||{};(function(){var vl=A.venueLogo!=null?A.venueLogo:SD.venueLogo;if(!vl){$("#venue").classList.add("off");return}$("#venueImg").src=vl;$("#venueLbl").textContent=(A.venueLabel!=null?A.venueLabel:SD.venueLabel)||""})();$("#siHead").textContent=(A.siHead!=null?A.siHead:SD.siHead)||"";(function(){var t=(A.siSub!=null?A.siSub:SD.siSub)||"",e=$("#siSub");if(!e)return;e.innerHTML="";t.split(/(Premium|අදම)/).forEach(function(w){if(!w)return;var x=document.createElement(/^(Premium|අදම)$/.test(w)?"b":"span");x.textContent=w;e.appendChild(x)})})();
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
if(!(S.academy&&S.academy.teacherPhotoOn)){
 var tsec=document.getElementById("teacher");if(tsec)tsec.remove();
 var tnav=document.querySelector('nav a[href="#teacher"]');if(tnav)tnav.remove();
}else{
 var ab=S.about||{};if(ab.photo){var im=el("img");im.src=ab.photo;im.alt="Isuru Sampath";$("#tPhoto").appendChild(im)}else{$("#tPhoto").remove();document.querySelector(".tgrid").style.gridTemplateColumns="1fr"}
 $("#tBio").textContent=(ab.paragraphs||[]).join(" ");
 (ab.aiTools||[]).forEach(function(x){$("#tTools").appendChild(el("span",null,x))});
}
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

/* ---------- Homework upload — registered students only (register number checked by the inbox backend) ---------- */
(function(){
 var S=window.SITE||{},I=S.inbox||{},sec=document.getElementById("homework"),nh=document.getElementById("navHw");if(!sec||!I.url){if(nh)nh.style.display="none";return}sec.hidden=false;
 var F=document.getElementById("hwForm"),reg=document.getElementById("hwReg"),chk=document.getElementById("hwCheck"),who=document.getElementById("hwWho"),st2=document.getElementById("hwStep2"),inp=document.getElementById("hwFiles"),list=document.getElementById("hwList"),msg=document.getElementById("hwMsg"),bar=document.getElementById("hwBar"),drop=document.getElementById("hwDrop");
 var files=[],MAXV=15*1048576,okReg="";
 function err(t){msg.textContent=t;msg.className="rmsg err"}
 function kb(n){return n>1048576?(n/1048576).toFixed(1)+" MB":Math.round(n/1024)+" KB"}
 async function check(){var r=reg.value.trim().toUpperCase();msg.textContent="";if(r.length<3)return err("Please enter your register number.");
  chk.disabled=true;chk.textContent="Checking…";
  try{var j=await (await fetch(I.url+"?a=check&reg="+encodeURIComponent(r))).json();
   if(!j.ok){okReg="";st2.hidden=true;who.hidden=true;return err("Register number not found. Please check it, or contact Isuru VFX Academy on WhatsApp.")}
   okReg=r;reg.value=r;who.innerHTML="";who.appendChild(document.createTextNode("✅ Hi "+(j.name||"there")+"! "+(j.course?"Course: "+j.course:"")));who.hidden=false;st2.hidden=false}
  catch(e){err("Could not check right now. Please try again.")}finally{chk.disabled=false;chk.textContent="Continue →"}}
 chk.onclick=check;reg.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();check()}});reg.addEventListener("input",function(){if(okReg&&reg.value.trim().toUpperCase()!==okReg){okReg="";st2.hidden=true;who.hidden=true}});
 function draw(){list.innerHTML="";files.forEach(function(f,i){var r=document.createElement("div");r.className="hwi";var t=document.createElement(/^video/.test(f.type)?"video":"img");t.src=URL.createObjectURL(f);if(t.tagName==="VIDEO"){t.muted=true;t.preload="metadata"}r.appendChild(t);var n=document.createElement("span");n.textContent=f.name+" · "+kb(f.size);r.appendChild(n);var x=document.createElement("button");x.type="button";x.textContent="×";x.setAttribute("aria-label","Remove");x.onclick=function(){files.splice(i,1);draw()};r.appendChild(x);list.appendChild(r)})}
 function add(fs){msg.textContent="";[].slice.call(fs).forEach(function(f){
   if(!/^(image|video)\//.test(f.type))return err("Only images and videos can be uploaded.");
   if(/^video/.test(f.type)){if(f.size>MAXV)return err("“"+f.name+"” is "+kb(f.size)+". Video must be 15 MB or smaller.");if(files.some(function(x){return /^video/.test(x.type)}))return err("Only one video per upload.")}
   if(files.length>=10)return err("Maximum 10 files at once.");files.push(f)});draw()}
 inp.onchange=function(){add(inp.files);inp.value=""};
 ["dragover","dragenter"].forEach(function(t){drop.addEventListener(t,function(e){e.preventDefault();drop.classList.add("hot")})});
 ["dragleave","drop"].forEach(function(t){drop.addEventListener(t,function(e){e.preventDefault();drop.classList.remove("hot")})});
 drop.addEventListener("drop",function(e){add(e.dataTransfer.files)});
 function b64(blob){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(String(r.result).split(",")[1])};r.onerror=no;r.readAsDataURL(blob)})}
 function shrink(f){return new Promise(function(ok){if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size<1.5*1048576)return ok(f);var im=new Image();im.onload=function(){var s=Math.min(1,2400/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);c.toBlob(function(b){ok(b&&b.size<f.size?new File([b],f.name.replace(/\.\w+$/,"")+".jpg",{type:"image/jpeg"}):f)},"image/jpeg",.9)};im.onerror=function(){ok(f)};im.src=URL.createObjectURL(f)})}
 F.onsubmit=async function(e){e.preventDefault();if(!okReg)return check();
  var d={type:"hw",hp:F.elements.hp.value,reg:okReg,note:(F.elements.note.value.trim()+(document.getElementById("hwShare").checked?"":"\n[Do not show in Student Gallery]")).trim(),files:[]};
  if(!files.length)return err("Please add your images or video.");
  var btn=document.getElementById("hwSend");btn.disabled=true;btn.textContent="Preparing…";bar.hidden=false;msg.textContent="";msg.className="rmsg";
  try{for(var i=0;i<files.length;i++){var f=await shrink(files[i]);d.files.push({name:f.name,mime:f.type,b64:await b64(f)})}
   btn.textContent=files.some(function(x){return /^video/.test(x.type)})?"Uploading… (video takes a minute)":"Uploading…";
   var r=await fetch(I.url,{method:"POST",body:JSON.stringify(d)}),j=await r.json();if(!j.ok)throw new Error(j.error||"Upload failed");
   document.getElementById("hwDoneTxt").textContent="Great work! "+j.files+" file"+(j.files>1?"s":"")+" received. Your teacher will review it soon.";
   F.hidden=true;document.getElementById("hwDone").hidden=false;files=[];draw();F.elements.note.value=""}
  catch(x){err((x&&x.message&&!/fetch|network/i.test(x.message))?x.message:"Upload failed. Check your internet and try again.")}
  finally{btn.disabled=false;btn.textContent="📤 Upload homework";bar.hidden=true}};
 document.getElementById("hwAgain").onclick=function(){document.getElementById("hwDone").hidden=true;F.hidden=false};
})();

/* ---------- Student Gallery (images approved by Isuru in the Studio) ---------- */
(function(){
 var S=window.SITE||{},A=S.academy||{},G=(A.studentGallery||[]).filter(function(x){return x&&x.src}),sec=document.getElementById("sgallery"),nv=document.getElementById("navSg");
 if(!sec||!G.length){if(nv)nv.style.display="none";return}sec.hidden=false;
 var g=document.getElementById("sgGrid");
 G.slice().reverse().forEach(function(x,i){var f=document.createElement("figure");f.className="sgi";var im=document.createElement("img");im.src=x.src;im.alt=(x.title||"Student work")+" by "+(x.name||"student");im.loading="lazy";im.decoding="async";im.draggable=false;f.appendChild(im);
  var c=document.createElement("figcaption");var b=document.createElement("b");b.textContent=x.name||"Student";c.appendChild(b);if(x.course){var s=document.createElement("span");s.textContent=x.course;c.appendChild(s)}f.appendChild(c);
  f.onclick=function(){open(i)};g.appendChild(f)});
 var L=null,cur=0,arr=G.slice().reverse();
 function open(i){cur=i;if(!L){L=document.createElement("div");L.className="sglb";L.innerHTML='<button class="sgx" aria-label="Close">×</button><button class="sgp" aria-label="Previous">‹</button><button class="sgn" aria-label="Next">›</button><figure><img alt=""><figcaption></figcaption></figure>';document.body.appendChild(L);
   L.querySelector(".sgx").onclick=close;L.querySelector(".sgp").onclick=function(e){e.stopPropagation();show(cur-1)};L.querySelector(".sgn").onclick=function(e){e.stopPropagation();show(cur+1)};L.onclick=function(e){if(e.target===L)close()};
   document.addEventListener("keydown",function(e){if(!L.classList.contains("on"))return;if(e.key==="Escape")close();if(e.key==="ArrowLeft")show(cur-1);if(e.key==="ArrowRight")show(cur+1)});L.addEventListener("contextmenu",function(e){e.preventDefault()})}
  show(i);L.classList.add("on")}
 function show(i){cur=(i+arr.length)%arr.length;var x=arr[cur];L.querySelector("img").src=x.src;L.querySelector("figcaption").textContent=(x.name||"Student")+(x.course?" · "+x.course:"")}
 function close(){L.classList.remove("on")}
})();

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
