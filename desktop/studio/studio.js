/* Isuru VFX Studio — desktop manager for the Isuru VFX website.
   Runs in Microsoft Edge app mode. Reads/writes the "Claude web" folder with the File System Access API. */
"use strict";
var root=null,D=null,page="dash",dirty=false,saving=false,saveT=null,backedUp=false;
var ONLINE=/^https?:$/.test(location.protocol)&&!!window.GH;window.SITE_REL=ONLINE?"../":"../website/"; // PC: studio/ and website/ side by side · phone: GitHub Pages
function $(s,c){return (c||document).querySelector(s)}
function el(t,cls,txt){var e=document.createElement(t);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
/* read-only project view count, for Studio only — NOT shown to clients on the live site (website badge there was turned off on purpose). */
var VV_NS="isuruvfx-views",VV_API="https://abacus.jasoncameron.dev",VV_CACHE={};
function fetchViews(key,cb){if(!key)return cb(0);if(VV_CACHE[key]!=null)return cb(VV_CACHE[key]);fetch(VV_API+"/get/"+VV_NS+"/"+key,{cache:"no-store"}).then(function(r){return r.status===404?{value:0}:r.ok?r.json():Promise.reject()}).then(function(d){VV_CACHE[key]=+d.value||0;cb(VV_CACHE[key])}).catch(function(){cb(0)})}
function h(html){var t=document.createElement("template");t.innerHTML=html.trim();return t.content.firstChild}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function isVid(p){return /\.(mp4|webm|mov|m4v)$/i.test(p||"")}
function toast(m,ms){var t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove("on")},ms||2600)}
function pad(n){return (n<10?"0":"")+n}
function stamp(){var d=new Date();return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+"-"+pad(d.getHours())+pad(d.getMinutes())+pad(d.getSeconds())}
function today(){var d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function mediaUrl(p){if(!p)return "";var L=window.GH_LOCAL_MEDIA&&window.GH_LOCAL_MEDIA["website/"+p];return L?L.url:window.SITE_REL+p}
var LS={get:function(k,d){try{var v=localStorage.getItem("ivs_"+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem("ivs_"+k,JSON.stringify(v))}catch(e){}}};

/* ================= clock ================= */
function tick(){var d=new Date();$("#clockD").textContent=d.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"});$("#clockT").textContent=d.toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit",second:"2-digit"});var bc=$("#bigClock");if(bc)bc.textContent=d.toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit"});var bd=$("#bigDate");if(bd)bd.textContent=$("#clockD").textContent}
setInterval(tick,1000);tick();

/* ================= folder access (remembered in IndexedDB) ================= */
function idb(){return new Promise(function(res,rej){var r=indexedDB.open("ivs",1);r.onupgradeneeded=function(){r.result.createObjectStore("kv")};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
async function kvGet(k){try{var db=await idb();return await new Promise(function(res){var q=db.transaction("kv").objectStore("kv").get(k);q.onsuccess=function(){res(q.result)};q.onerror=function(){res(null)}})}catch(e){return null}}
async function kvSet(k,v){try{var db=await idb();db.transaction("kv","readwrite").objectStore("kv").put(v,k)}catch(e){}}
async function dirOf(path,create){var d=root;var parts=path.split("/").filter(Boolean);for(var i=0;i<parts.length;i++)d=await d.getDirectoryHandle(parts[i],{create:!!create});return d}
function splitPath(p){var a=p.split("/");var n=a.pop();return [a.join("/"),n]}
async function fileHandle(path,create){var s=splitPath(path);var d=await dirOf(s[0],create);return d.getFileHandle(s[1],{create:!!create})}
async function readText(path){var f=await (await fileHandle(path)).getFile();return f.text()}
async function readFile(path){return (await fileHandle(path)).getFile()}
async function writeFile(path,data){var fh=await fileHandle(path,true);var w=await fh.createWritable();await w.write(data);await w.close()}
async function exists(path){try{await fileHandle(path);return true}catch(e){return false}}
async function removeFile(path){try{var s=splitPath(path);var d=await dirOf(s[0]);await d.removeEntry(s[1])}catch(e){}}

async function useRoot(h){
  try{await h.getDirectoryHandle("website")}catch(e){
    try{await h.getFileHandle("index.html");$("#gateHint").innerHTML='Oya select kale <b>website</b> folder eka. Eka athule naha, eka uda thiyena <b>"Claude web"</b> folder eka select karanna.<br><span class="si">website folder එක නෙවෙයි, "Claude web" folder එක තෝරන්න.</span>';}
    catch(e2){$("#gateHint").innerHTML='Me folder eke <b>website</b> folder eka naha. <b>"Claude web"</b> folder eka select karanna.';}
    return false}
  root=h;if(!ONLINE)await kvSet("root",h);
  try{await loadData()}catch(e){$("#gateHint").textContent="data.js kiyawanna bari una: "+e.message;root=null;return false}
  $("#gate").classList.add("off");go(page);lvInit();visOnOpen();regInit();setInterval(function(){loadVisitors(true).then(function(){visSignal();if(page==="dash")render()})},300000);return true}
function ghGate(){var c=GH.cfg()||{};$("#gateMsg").innerHTML='📱 <b>Phone Studio</b> — GitHub ekata connect karanna.<br><span class="si">මේ විස්තර මේ phone එකේ විතරයි save වෙන්නේ.</span>';
  var f=h('<div class="ghform"><label class="f"><span>GitHub username</span><input id="ghO" autocomplete="username" placeholder="isurusampath"></label><label class="f"><span>Repository name</span><input id="ghR" placeholder="isuruvfx-site"></label><label class="f"><span>Access token (github_pat_…)</span><input id="ghT" type="password" autocomplete="off" placeholder="github_pat_..."></label></div>');
  $("#gateBtn").parentNode.insertBefore(f,$("#gateBtn"));$("#ghO").value=c.owner||"";$("#ghR").value=c.repo||"isuruvfx-site";$("#ghT").value=c.token||"";$("#gateBtn").textContent="🔗 Connect & open Studio";
  $("#gateBtn").onclick=async function(){var nc={owner:$("#ghO").value.trim(),repo:$("#ghR").value.trim(),token:$("#ghT").value.trim(),branch:"main"};if(!nc.owner||!nc.repo||!nc.token){$("#gateHint").textContent="Okkoma kotu 3 ma fill karanna.";return}
    $("#gateBtn").disabled=true;$("#gateHint").textContent="Connecting…";try{var r=await GH.test(nc);nc.branch=r.default_branch||"main";GH.setCfg(nc);await ghOpen()}catch(e){$("#gateHint").textContent="Connect wenna bari una: "+e.message}$("#gateBtn").disabled=false}}
async function ghOpen(){$("#gateHint").textContent="Loading…";await GH.loadIndex();window.SITE_REL=GH.pagesUrl();document.body.classList.add("online");LV.hidden=true;try{LS.set("lvHidden",true)}catch(e){}
  if(await useRoot(GH.root())){setInterval(ghPoll,30000)}}
async function ghPoll(){if(dirty||saving)return;try{var r=await GH.remoteSha("website/data.js");if(r&&r!==GH.localSha("website/data.js")){await GH.loadIndex();await loadData();render();toast("🔄 PC eken update ekak awa — aluth widihata load kala",5000)}}catch(e){}}
if(ONLINE){ghGate();if(GH.cfg())ghOpen().catch(function(e){$("#gateHint").textContent="Connect wenna bari una: "+e.message})}
else $("#gateBtn").onclick=async function(){
  if(!window.showDirectoryPicker){$("#gateHint").innerHTML="Me browser eka folder access support karanne naha. <b>Microsoft Edge</b> hari <b>Chrome</b> eken open karanna.";return}
  try{var saved=await kvGet("root");
    if(saved&&$("#gateBtn").dataset.mode==="resume"){var p=await saved.requestPermission({mode:"readwrite"});if(p==="granted"){await useRoot(saved);return}}
    var h=await window.showDirectoryPicker({id:"claudeweb",mode:"readwrite"});await useRoot(h)}catch(e){if(e.name!=="AbortError")$("#gateHint").textContent="Error: "+e.message}};
(async function(){if(ONLINE)return;var saved=await kvGet("root");if(!saved)return;
  try{var q=await saved.queryPermission({mode:"readwrite"});if(q==="granted"){if(await useRoot(saved))return}}catch(e){}
  $("#gateBtn").dataset.mode="resume";$("#gateBtn").textContent="▶ Open my website ("+saved.name+")";
  $("#gateMsg").innerHTML='Welcome back Isuru! 👋<br><span class="si">පහළ button එක ඔබලා "Allow" / "Edit files" ඔබන්න.</span>'})();

/* ================= data ================= */
async function loadData(){var t=await readText("website/data.js");var j=t.replace(/^[\s\S]*?window\.SITE\s*=\s*/,"").replace(/;\s*$/,"");D=JSON.parse(j);UNDO.stack=[];UNDO.redo=[];UNDO.cur=null;setTimeout(undoBase,0);
  D.brand=D.brand||{};D.covers=D.covers||[];D.projects=D.projects||[];D.characters=D.characters||[];D.strip=D.strip||[];if(!D.academy&&window.ACADEMY_DEFAULTS)D.academy=JSON.parse(JSON.stringify(window.ACADEMY_DEFAULTS));if(!D.vfxlord&&window.VFXLORD_DEFAULTS)D.vfxlord=JSON.parse(JSON.stringify(window.VFXLORD_DEFAULTS));D.gallery=D.gallery||[];D.fineart=D.fineart||[];D.vfx=D.vfx||[];D.graphics=D.graphics||[];D.photos=D.photos||[];D.tharuka=D.tharuka||[];D.tharukaInfo=D.tharukaInfo||{enabled:false,name:"Tharuka Premasiri",title:"Web & UI/UX Designer",bio:"",gmail:"",contact:"",behance:"",packages:[{name:"Olu",price:"",desc:"",icon:""},{name:"Manel",price:"",desc:"",icon:""},{name:"Lotus",price:"",desc:"",icon:""}]};D.tharukaMascot=D.tharukaMascot||"";D.about=D.about||{};D.experience=D.experience||[];D.education=D.education||[];D.contact=D.contact||{};D.contact.socials=D.contact.socials||{};D.settings=D.settings||{};
  setState("ok","Saved")}
function setState(c,t){var s=$("#saveState");s.className="pill "+c;s.textContent=t}
function changed(){dirty=true;setState("busy","Saving…");clearTimeout(saveT);saveT=setTimeout(save,700)}
async function save(){if(saving){clearTimeout(saveT);saveT=setTimeout(save,400);return}saving=true;
  try{if(!backedUp){try{var old=await readText("website/data.js");await writeFile("backups/data-"+stamp()+".js",old)}catch(e){}backedUp=true}
    D.updated=today();undoRecord();await writeFile("website/data.js","window.SITE = "+JSON.stringify(D,null,1)+";\n");dirty=false;try{if(!ONLINE)ownMtime=(await readFile("website/data.js")).lastModified}catch(e){}
    setState("ok","Saved ✓ "+new Date().toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit"}));lvReload()}
  catch(e){setState("err","Save failed");toast("Save karanna bari una: "+e.message,5000)}saving=false}
window.addEventListener("beforeunload",function(e){if(dirty){save();e.preventDefault();e.returnValue=""}});
var ownMtime=0;async function pcWatch(){if(ONLINE||!root||dirty||saving)return;try{var f=await readFile("website/data.js");if(!ownMtime){ownMtime=f.lastModified;return}if(f.lastModified>ownMtime+1500){ownMtime=f.lastModified;await loadData();render();lvReload();toast("🔄 Phone eken update ekak awa — Studio eka aluth kala",5000)}}catch(e){}}
setInterval(pcWatch,8000);

/* ================= media: optimize + copy into website/media ================= */
function shrink(f,max,q){q=q||.85;return new Promise(function(res){
  if(!f||!/^image\/(jpeg|png|webp|bmp)$/.test(f.type))return res(f);
  var u=URL.createObjectURL(f),im=new Image();
  im.onload=function(){URL.revokeObjectURL(u);var w=im.naturalWidth,hh=im.naturalHeight,s=Math.min(1,max/Math.max(w,hh));
    if(s===1&&f.size<600000)return res(f);
    var c=document.createElement("canvas");c.width=Math.round(w*s);c.height=Math.round(hh*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);
    c.toBlob(function(b){if(!b||b.size>=f.size)return res(f);res(new File([b],"x.webp",{type:"image/webp"}))},"image/webp",q)};
  im.onerror=function(){URL.revokeObjectURL(u);res(f)};im.src=u})}
function extOf(f){var m=/\.([a-z0-9]+)$/i.exec(f.name||"");if(f.type==="image/webp")return "webp";return m?m[1].toLowerCase():(f.type.split("/")[1]||"bin")}
async function addMedia(file,prefix,max,opt){opt=opt||{};
  var vid=/^video\//.test(file.type)||isVid(file.name);
  if(vid){if(file.size>25*1048576)throw new Error(file.name+" 25MB wadi (GitHub update eka fail wenawa). Desktop eke \"Compress Video\" icon ekata video eka drag karala podi karanna, nathnam YouTube link ekak danna.");}
  else if(!/^image\//.test(file.type)&&!/\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name))throw new Error(file.name+" image/video ekak nemei.");
  var out=vid||opt.keep?file:await shrink(file,max);
  if(!vid){try{out=await copyMark(out)}catch(e){}}
  var name=prefix+"-"+stamp()+"-"+Math.random().toString(36).slice(2,6)+"."+extOf(out);
  await writeFile("website/media/"+name,out);return "media/"+name}
function allRefs(){var r={};function a(p){if(p)r[p]=1}
  a(D.brand.logo);a(D.about.photo);a(D.about.sideImage);a(D.expSideImage);a(D.eduSideImage);a(D.contactLeft);a(D.contactRight);if(D.academy){a(D.academy.venueLogo);if(D.academy.school)a(D.academy.school.photo);var FD=D.academy.founder;if(FD){a(FD.cover);a(FD.video);a(FD.videoPoster);(FD.posters||[]).forEach(a)}var TL=D.academy.toolLogos||{};Object.keys(TL).forEach(function(k){a(TL[k])})}D.covers.forEach(function(c){a(c.src)});(D.strip||[]).forEach(a);D.characters.forEach(a);D.gallery.forEach(function(g){a(g.src)});(D.fineart||[]).forEach(function(g){a(g.src)});(D.vfx||[]).forEach(function(g){a(g.src);a(g.poster)});(D.graphics||[]).forEach(function(g){a(g.src)});(D.photos||[]).forEach(function(g){a(g.src)});(D.tharuka||[]).forEach(function(g){a(g.src)});a(D.tharukaMascot);if(D.explore)(D.explore.items||[]).forEach(function(x){a(x.img)});if(D.tharukaInfo)(D.tharukaInfo.packages||[]).forEach(function(pk){a(pk.icon)});var PCV=D.pageCovers||{};Object.keys(PCV).forEach(function(k){a(PCV[k])});
  D.projects.forEach(function(p){a(p.thumb);(p.items||[]).forEach(function(i){a(i.src)})});return r}
async function cleanup(p){if(!p||!/^media\//.test(p))return;if(allRefs()[p])return;try{if(!ONLINE){var f=await readFile("website/"+p);await writeFile("backups/trash/"+p.slice(6),f)}}catch(e){}await removeFile("website/"+p)}
function pickFiles(accept,multi){return new Promise(function(res){var f=$("#filePick");f.value="";f.accept=accept;f.multiple=!!multi;f.onchange=function(){res([].slice.call(f.files))};f.click()})}
async function runUploads(files,fn,label){if(!files.length)return;var m=modal('<h3>'+esc(label||"Uploading")+'…</h3><p id="upm" class="hint"></p><div class="prog"><i id="upp"></i></div>');var errs=[];
  for(var i=0;i<files.length;i++){$("#upm").textContent=(i+1)+" / "+files.length+" — "+files[i].name+(files[i].size>15*1048576&&/^video/.test(files[i].type)?"  (video eka loku nisa tikak welawa yai)":"");$("#upp").style.width=(i/files.length*100)+"%";
    try{await fn(files[i])}catch(e){errs.push(e.message)}}
  closeModal();changed();render();toast(errs.length?("⚠ "+errs.join(" | ")):("✓ "+files.length+" file(s) added"),errs.length?7000:2600)}
function modal(html){$("#mbox").classList.remove("alignbox");$("#mbox").innerHTML=html;$("#modal").classList.add("on");return $("#mbox")}
function closeModal(){$("#modal").classList.remove("on")}
$("#modal").onclick=function(e){if(e.target.id==="modal"&&!$("#upm"))closeModal()};
function move(arr,i,d){var j=i+d;if(j<0||j>=arr.length)return;var t=arr[i];arr[i]=arr[j];arr[j]=t;changed();render()}
function confirmBtn(b,fn){if(b.dataset.s!=="1"){var t=b.textContent;b.dataset.s="1";b.textContent="Sure?";setTimeout(function(){b.dataset.s="";b.textContent=t},3000);return}fn()}

/* drag & drop onto the current page */
var dropTarget=null;
document.addEventListener("dragover",function(e){if(dropTarget){e.preventDefault();var z=$(".drop");if(z)z.classList.add("hot")}});
document.addEventListener("dragleave",function(e){if(!e.relatedTarget){var z=$(".drop");if(z)z.classList.remove("hot")}});
document.addEventListener("drop",function(e){if(!dropTarget)return;e.preventDefault();var z=$(".drop");if(z)z.classList.remove("hot");var fs=[].slice.call(e.dataTransfer.files||[]);if(fs.length)dropTarget(fs)});

/* ================= navigation ================= */
var PAGES=[["dash","🏠","Dashboard"],["covers","🎞","Cover Slideshow"],["strip","🔲","Hero Image Row"],["projects","📁","Projects"],["chars","🎭","Character Sheets"],["gallery","🖼","Gallery"],["fineart","🎨","Fine Art Gallery"],["vfx","💥","VFX Work"],["graphics","🖌","Graphics"],["photos","📷","Photography"],["tharuka","💻","Tharuka — Web Design"],["founder","⭐","Master Legend"],["peek","👹","එබෙන Characters"],["explore","🔘","Icon Buttons"],["services","🎬","Services & Showreel"],["about","👤","About & Hero"],["exp","💼","Experience"],["contact","✉","Contact"],["academy","🎓","Academy"],["vfxlord","🧩","VFX Lord"],["master","🔐","Master lessons"],["layout","🎯","Position & Scale"],["reg","🧾","Registrations"],["inbox","💬","Inbox"],["homework","📚","Homework"],["ai","✨","AI Studio"],["publish","🚀","Publish"],["host","🌐","Domain & Backup"],["tools","🛠","Tools"],["settings","⚙","Settings"]];
(function(){var m=$("#menu");(ONLINE?PAGES.filter(function(p){return ["publish","host","reg","tools"].indexOf(p[0])<0}):PAGES).forEach(function(p){var b=el("button");b.dataset.p=p[0];b.innerHTML='<span class="ic">'+p[1]+'</span><span class="tx">'+p[2]+'</span>';b.onclick=function(){go(p[0])};m.appendChild(b)})})();
var editProj=null;
function go(p){page=p;document.body.setAttribute("data-pg",p);if(p!=="projects")editProj=null;document.querySelectorAll("#menu button").forEach(function(b){b.classList.toggle("on",b.dataset.p===p)});render();$("#pageWrap").scrollTop=0;lvGo(p)}
function render(){if(!D)return;dropTarget=null;var P=$("#page");P.innerHTML="";var t=PAGES.filter(function(x){return x[0]===page})[0];$("#pageTitle").textContent=t?t[2]:"";(R[page]||R.dash)(P)}
$("#previewBtn").onclick=async function(){if(dirty)await save();window.open(window.SITE_REL+(PAGE_FILE[page]||"index.html")+"?preview=1&v="+Date.now(),"_blank")};

/* small builders */
function field(label,val,onIn,opt){opt=opt||{};var l=el("label","f");l.appendChild(el("span",null,label));var i;
  if(opt.area){i=el("textarea");if(opt.rows)i.rows=opt.rows}else{i=el("input");i.type=opt.type||"text"}
  if(opt.ph)i.placeholder=opt.ph;i.value=val==null?"":val;i.oninput=function(){onIn(i.value);changed()};l.appendChild(i);if(opt.hint)l.appendChild(el("div","hint",opt.hint));return l}
function panel(title,si){var p=el("div","panel");if(title)p.appendChild(el("h3",null,title));if(si)p.appendChild(el("span","si",si));return p}
function dropZone(text,onFiles,accept,multi){var z=el("div","drop");z.innerHTML='<div style="font-size:28px">⬇</div><div>'+esc(text)+'</div><div class="si">Files මෙතනට drag කරලා දාන්න, නැත්නම් button එක ඔබන්න.</div>';
  var b=el("button","b","＋ Choose files");b.style.marginTop="12px";b.onclick=async function(){onFiles(await pickFiles(accept,multi!==false))};z.appendChild(b);dropTarget=onFiles;return z}
function parseVideoLink(u){u=String(u||"").trim();var m=/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{6,20})/.exec(u);if(m)return {embed:"youtube:"+m[1],thumb:"https://i.ytimg.com/vi/"+m[1]+"/hqdefault.jpg"};m=/vimeo\.com\/(?:video\/)?(\d{5,12})/.exec(u);if(m)return {embed:"vimeo:"+m[1],thumb:""};return null}
function itemThumb(x){if(!x.embed)return thumbEl(x.src);var m=el("div","mi");if(x.thumb){var im=el("img");im.src=x.thumb;m.appendChild(im)}else{m.style.cssText="display:flex;align-items:center;justify-content:center;background:#1ab7ea22";m.appendChild(el("b",null,"Vimeo"))}m.appendChild(el("span","vt","▶ "+(x.embed.split(":")[0]==="youtube"?"YouTube":"Vimeo")));return m}
function thumbEl(src,cls){var m=el("div","mi"+(cls?" "+cls:""));if(isVid(src)){var v=el("video");v.src=mediaUrl(src);v.muted=true;v.preload="metadata";v.onmouseenter=function(){v.play().catch(function(){})};v.onmouseleave=function(){v.pause()};m.appendChild(v);m.appendChild(el("span","vt","▶ video"))}else{var im=el("img");im.src=mediaUrl(src);im.loading="lazy";m.appendChild(im)}return m}
function ctls(arr,i,onDel){var c=el("div","ctl");[["←",function(){move(arr,i,-1)}],["→",function(){move(arr,i,1)}],["✕",null]].forEach(function(o){var b=el("button","ib",o[0]);b.onclick=function(e){e.stopPropagation();if(o[1])return o[1]();confirmBtn(b,onDel)};c.appendChild(b)});return c}
function ctlsIn(arr,i,vis,onDel){var c=el("div","ctl");var vi=vis.indexOf(i);function swapVis(d){var tv=vi+d;if(tv<0||tv>=vis.length)return;var j=vis[tv];var t=arr[i];arr[i]=arr[j];arr[j]=t;changed();render()}[["←",function(){swapVis(-1)}],["→",function(){swapVis(1)}],["✕",null]].forEach(function(o){var b=el("button","ib",o[0]);b.onclick=function(e){e.stopPropagation();if(o[1])return o[1]();confirmBtn(b,onDel)};c.appendChild(b)});return c}
if(typeof DRAGMI==="undefined")window.DRAGMI={item:null,arr:null};
function dragMI(t,x,i,arr){t.draggable=true;
 t.ondragstart=function(e){DRAGMI.item=x;DRAGMI.arr=arr;t.classList.add("drag");try{e.dataTransfer.setData("text/plain","mi")}catch(_){}};
 t.ondragend=function(){t.classList.remove("drag")};
 t.ondragover=function(e){if(DRAGMI.arr===arr&&DRAGMI.item!==x){e.preventDefault();t.classList.add("over")}};
 t.ondragleave=function(){t.classList.remove("over")};
 t.ondrop=function(e){e.preventDefault();t.classList.remove("over");var d=DRAGMI.item;DRAGMI.item=null;if(!d||d===x||DRAGMI.arr!==arr)return;var fi=arr.indexOf(d);if(fi<0)return;arr.splice(fi,1);var ni=arr.indexOf(x);arr.splice(ni+(fi<i?1:0),0,d);changed();render()}}

/* ================= pages ================= */
var R={};
R.dash=function(P){setTimeout(function(){if(page==="dash"&&VIS.data&&!VIS.data.error){/* seen when dashboard viewed for 4s */clearTimeout(window._visSeenT);window._visSeenT=setTimeout(function(){if(page==="dash"){LS.set("visLastTotal",VIS.data.total);visSignal()}},8000)}},0);var hr=new Date().getHours(),gr=hr<12?"Good morning":hr<17?"Good afternoon":"Good evening";
  var p=panel();p.innerHTML='<p class="hello">'+gr+', Isuru 👋</p><div class="bigclock" id="bigClock"></div><div class="hint" id="bigDate"></div>';P.appendChild(p);tick();
  var st=el("div","stats");[["Cover slides",D.covers.length,"covers"],["Hero row images",D.strip.length,"strip"],["Projects",D.projects.length,"projects"],["Character sheets",D.characters.length,"chars"],["Gallery images",D.gallery.length,"gallery"],["Fine art",(D.fineart||[]).length,"fineart"],["VFX videos",(D.vfx||[]).length,"vfx"],["Graphics",(D.graphics||[]).length,"graphics"],["Photos",(D.photos||[]).length,"photos"]].forEach(function(s){var d=el("div","stat");d.dataset.k=s[2];d.style.cursor="pointer";d.innerHTML="<b>"+s[1]+"</b><span>"+s[0]+"</span>";d.onclick=function(){go(s[2])};st.appendChild(d)});P.appendChild(st);visPanel(P);
  (function(){D.academy=D.academy||{};var A=D.academy,on=!!A.visible,ap=el("div","panel acapanel"+(on?" on":""));
   var tx=el("div","acatx2");tx.appendChild(el("b",null,"🎓 Academy — "+(on?"ON (website eke penawa)":"OFF (hide karala)")));tx.appendChild(el("span","si",on?"Off kalama menu link eka, home button eka saha academy page eka hide wenawa.":"On kalama academy eka aye website eke penawa."));ap.appendChild(tx);
   var sw=el("button","acasw"+(on?" on":""));sw.setAttribute("aria-label","Academy on / off");sw.appendChild(el("i"));sw.onclick=function(){A.visible=!A.visible;changed();render();toast(A.visible?"Academy ON ✅ — 🛠 Tools → 🌐 Update website":"Academy OFF ⛔ — 🛠 Tools → 🌐 Update website")};ap.appendChild(sw);P.appendChild(ap)})();
  (function(){D.settings=D.settings||{};var S=D.settings;[["snow","❄ Snow","Christmas snow"],["fireworks","🎆 මල් වෙඩි (New Year)","New Year fireworks"]].forEach(function(o){var on=S[o[0]]!==false,ap=el("div","panel acapanel"+(on?" on":""));
   var tx=el("div","acatx2");tx.appendChild(el("b",null,o[1]+" — "+(on?"ON":"OFF")));
   tx.appendChild(el("span","si",o[0]==="snow"?(on?"Website eke snow wetenawa ("+(S.snowUntil||"date ekak naha")+" wenakan). Nawaththanna switch eka OFF karanna.":"Snow nawaththala thiyenawa. Aye one unama ON karanna."):(on?(S.fireworksFrom||"2026-12-31")+" idan "+(S.fireworksUntil||"2027-01-07")+" wenakan auto penawa. Dawas maru karanna Settings.":"Fireworks off.")));ap.appendChild(tx);
   var sw=el("button","acasw"+(on?" on":""));sw.setAttribute("aria-label",o[2]+" on / off");sw.appendChild(el("i"));sw.onclick=function(){S[o[0]]=!on;changed();render();toast(o[2]+(on?" OFF":" ON")+" — 🌐 Update website")};ap.appendChild(sw);P.appendChild(ap)})})();
  var q=panel("Quick actions","ඉක්මනින් කරන්න ඕන දේවල්");var r=el("div","row");
  [["👁 Preview website",function(){$("#previewBtn").click()}],["＋ New project",function(){go("projects");newProject()}],["🎭 Add character sheets",function(){go("chars")}],["✨ Ask Claude / ChatGPT",function(){go("ai")}],["🚀 Publish website",function(){go("publish")}]].concat(ONLINE?[]:[["🌐 Update website",function(){runTask("github",this)}],["🛠 Tools",function(){go("tools")}]]).concat([["💬 Inbox",function(){go("inbox")}]]).forEach(function(a,i){var b=el("button","b"+(i?" ghost":""),a[0]);b.onclick=a[1];r.appendChild(b)});q.appendChild(r);P.appendChild(q);
  var info=panel("Website info");info.innerHTML+='<p class="hint">Last updated: <b>'+esc(D.updated||"—")+'</b><br>Website folder: <code>Claude web\\website</code> — me folder eka thamai domain ekata upload karanne.</p>';P.appendChild(info)};

R.covers=function(P){var p=panel("Cover slideshow (Hero)","Images සහ කෙටි videos දෙකම දාන්න පුළුවන්. Video එක ඉවර වුනාම ඊළඟ එකට යනවා. Video 15MB ට අඩු නම් හොඳයි (MP4).");
  p.appendChild(dropZone("Cover images / short videos (MP4)",function(fs){runUploads(fs,async function(f){var src=await addMedia(f,"cover",2400);D.covers.push({src:src,type:isVid(src)?"video":"image"})},"Adding covers")},"image/*,video/mp4,video/webm"));
  var g=el("div","mg");if(!D.covers.length)g.appendChild(el("div","empty","Cover ekak naha. Images hari videos add karanna."));
  p.appendChild(el("div","si","↔ පිළිවෙල: image එකක් අල්ලලා ඇදලා ඕන තැනට දාන්න. ✥ Align: image එකක් උඩ click කරලා Computer / Phone දෙකට පේන තැන හදන්න."));
  D.covers.forEach(function(c,i){var t=thumbEl(c.src);t.appendChild(el("span","num",String(i+1)));
   var pos=(D.coverPos||{})[c.src];if(pos&&pos.d)t.firstChild.style.objectPosition=pos.d.x+"% "+pos.d.y+"%";
   var al=el("button","alignb"+(pos?" on":""),pos?"✥ Aligned ✓":"✥ Align");al.onclick=function(e){e.stopPropagation();coverAlign(i)};t.appendChild(al);dragMI(t,c,i,D.covers);t.onclick=function(){coverAlign(i)};t.appendChild(ctls(D.covers,i,function(){D.covers.splice(i,1);changed();render();cleanup(c.src)}));g.appendChild(t)});p.appendChild(g);P.appendChild(p)};

R.strip=function(P){var p=panel("Hero image row (yata kotu row eka)","Hero එක යට digatama move වෙන කොටු row එකට ඔයා generate කරපු images. මෙතන දාන images විතරයි ඒ row එකේ පේන්නේ. 16:9 images හොඳයි.");
  p.appendChild(dropZone("Hero row images",function(fs){runUploads(fs,async function(f){D.strip.push(await addMedia(f,"strip",1600))},"Adding to hero row")},"image/*"));
  var g=el("div","mg");if(!D.strip.length)g.appendChild(el("div","empty","Images naha. Images naththam site eke kotu row eka penne naha."));
  D.strip.forEach(function(src,i){var t=thumbEl(src);t.appendChild(el("span","num",String(i+1)));t.appendChild(ctls(D.strip,i,function(){D.strip.splice(i,1);changed();render();cleanup(src)}));g.appendChild(t)});p.appendChild(g);
  p.appendChild(el("p","hint","Tip: images 8k wadi nam kotu athule photos random widihata maru wenawa. Adu nam ewa repeat wenawa."));P.appendChild(p)};

/* ---- projects ---- */
function newProject(){var p={id:"p"+Date.now(),name:"New project",date:today(),desc:"",thumb:"",items:[]};D.projects.unshift(p);editProj=p.id;changed();render()}
R.projects=function(P){if(editProj){var pr=D.projects.filter(function(x){return x.id===editProj})[0];if(pr)return projEditor(P,pr);editProj=null}
  var top=el("div","row");top.style.marginBottom="18px";var nb=el("button","b","＋ New project");nb.onclick=newProject;top.appendChild(nb);D.settings=D.settings||{};var man=D.settings.projectOrder==="manual";
  if(man){var rb=el("button","b ghost","📅 Date අනුව auto පිළිවෙලට");rb.onclick=function(){D.settings.projectOrder="date";changed();render()};top.appendChild(rb)}
  top.appendChild(el("span","si",(man?"ඔයා හැදූ පිළිවෙල. ":"දැන් date අනුව පිළිවෙල (අලුත්ම එක 1). ")+"Project එකක් අල්ලලා ඇදලා ඕන තැනට දාන්න, නැත්නම් ▲ ▼ ඔබන්න."));P.appendChild(top);
  var l=el("div","pl");if(!D.projects.length)l.appendChild(el("div","empty","Projects naha. '＋ New project' click karanna."));
  var dk=function(d){var m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(d||"");return m?(m[1]+(m[2]||"00")+(m[3]||"00")):""};
  if(!man)D.projects=D.projects.map(function(p,i){return {p:p,i:i,k:dk(p.date)}}).sort(function(a,b){if(a.k!==b.k){if(!a.k)return 1;if(!b.k)return -1;return a.k<b.k?1:-1}return a.i-b.i}).map(function(x){return x.p});
  D.projects.forEach(function(p,i){var c=el("div","pc"+(p.hidden?" hid":"")),th=el("div","th"),src=p.thumb||((p.items||[]).filter(function(x){return x.src&&!isVid(x.src)})[0]||{}).src;var yt=!src&&((p.items||[]).filter(function(x){return x.thumb})[0]||{}).thumb;
    if(src)th.style.backgroundImage="url('"+mediaUrl(src)+"')";else if(yt)th.style.backgroundImage="url('"+yt+"')";c.appendChild(th);
    var inn=el("div","in");inn.appendChild(el("b",null,p.name||"Untitled"));inn.appendChild(el("small",null,(p.featured?"⭐ ":"")+(p.category||"No category")+" · "+(p.date||"no date")+" · "+(p.items||[]).length+" items"+(p.hidden?" · hidden":"")));
    if(p.id){var vw=el("small","pviews","👁 …");inn.appendChild(vw);fetchViews(p.id,function(n){vw.textContent="👁 "+n+" watched"})}
    c.appendChild(inn);
    c.appendChild(el("span","pnum",String(i+1)));dragMI(c,p,i,D.projects);var dd=c.ondrop;c.ondrop=function(e){var was=D.settings.projectOrder;D.settings.projectOrder="manual";var n=D.projects.indexOf(DRAGMI.item);dd(e);if(n<0)D.settings.projectOrder=was};
    var mv=function(d){var j=i+d;if(j<0||j>=D.projects.length)return;D.settings.projectOrder="manual";D.projects.splice(i,1);D.projects.splice(j,0,p);changed();render()};
    var ct=el("div","ctl");[["▲",function(){mv(-1)}],["▼",function(){mv(1)}],[p.hidden?"Show":"Hide",function(){p.hidden=!p.hidden;changed();render()}]].forEach(function(o){var b=el("button","b sm ghost",o[0]);b.onclick=function(e){e.stopPropagation();o[1]()};ct.appendChild(b)});c.appendChild(ct);
    c.onclick=function(){editProj=p.id;render()};l.appendChild(c)});P.appendChild(l)};
function projEditor(P,p){p.items=p.items||[];
  var back=el("button","b ghost sm","← All projects");back.onclick=function(){editProj=null;render()};back.style.marginBottom="16px";P.appendChild(back);
  var info=panel("Project details","Project එකේ නම, දවස (date) සහ විස්තරය.");var cols=el("div","cols");
  cols.appendChild(field("Project name",p.name,function(v){p.name=v}));cols.appendChild(field("Date (oyata kamathi date eka)",p.date,function(v){p.date=v},{type:"date"}));info.appendChild(cols);
  info.appendChild(field("Description (optional)",p.desc,function(v){p.desc=v},{area:true,rows:3}));
  var cats=(D.categories&&D.categories.length?D.categories:["Commercials","Mythology & Devotional","Beauty & Fashion","Short Films"]);var c2=el("div","cols");
  var cl=el("label","f");cl.appendChild(el("span",null,"Category (site eke filter tab eka)"));var cs=el("select");[""].concat(cats).forEach(function(c){var o=el("option",null,c||"— Other —");o.value=c;cs.appendChild(o)});if(p.category&&cats.indexOf(p.category)<0){var ox=el("option",null,p.category);ox.value=p.category;cs.appendChild(ox)}cs.value=p.category||"";cs.onchange=function(){p.category=cs.value;changed()};cl.appendChild(cs);c2.appendChild(cl);
  c2.appendChild(field("My role (optional)",p.role,function(v){p.role=v},{ph:"AI & VFX Artist"}));c2.appendChild(field("Tools used (comma walin)",p.tools,function(v){p.tools=v},{ph:"Veo 3, Seedance 2.0, After Effects"}));info.appendChild(c2);
  var fl=el("label","f");fl.style.cssText="display:flex;gap:10px;align-items:center;margin-top:4px";var fc=el("input");fc.type="checkbox";fc.checked=!!p.featured;fc.onchange=function(){var n=D.projects.filter(function(x){return x.featured&&x!==p}).length;if(fc.checked&&n>=3){toast("Featured projects 3k witharai. Wena ekak ain karala meka danna.",5000);fc.checked=false;return}p.featured=fc.checked;changed()};fl.appendChild(fc);fl.appendChild(document.createTextNode("⭐ Featured — Work eke udinma lokuwata pennanna (max 3, showreel ekatath yanawa)"));info.appendChild(fl);
  var tr=el("div","row");var tb=el("button","b ghost sm","🖼 Set thumbnail image");tb.onclick=async function(){var f=await pickFiles("image/*");if(!f.length)return;var old=p.thumb;try{p.thumb=await addMedia(f[0],"thumb",1200);changed();render();cleanup(old)}catch(e){toast(e.message)}};tr.appendChild(tb);
  if(p.thumb){var ti=el("img");ti.src=mediaUrl(p.thumb);ti.style.cssText="height:54px;border-radius:8px";tr.appendChild(ti);var rb=el("button","b ghost sm","Remove thumbnail");rb.onclick=function(){var o=p.thumb;p.thumb="";changed();render();cleanup(o)};tr.appendChild(rb)}else tr.appendChild(el("span","hint","Thumbnail ekak nathnam palaweni image eka use wenawa."));
  info.appendChild(tr);P.appendChild(info);
  var md=panel("Videos, thumbnail, character sheets & frames","Site එකේ පිළිවෙල: 1) Video (ලොකුවට) 2) Thumbnail (ලොකුවට) 3) Character Sheets 4) Frames 5) Storyboards 6) Images. Images දාන්න කලින් Type එක තෝරන්න, පස්සේ එක එක image එකේ යට dropdown එකෙනුත් මාරු කරන්න පුළුවන්.");
  var kr=el("div","row");kr.style.marginBottom="12px";kr.appendChild(el("span",null,"Type:"));var ks=el("select");ks.style.width="auto";["Image","Thumbnail","Character Sheet","Frame","Storyboard"].forEach(function(k){var o=el("option",null,k);ks.appendChild(o)});ks.value=LS.get("lastKind","Image");ks.onchange=function(){LS.set("lastKind",ks.value)};kr.appendChild(ks);md.appendChild(kr);
  md.appendChild(dropZone("Project files (images / videos)",function(fs){runUploads(fs,async function(f){var src=await addMedia(f,"proj",2000);p.items.push({src:src,kind:isVid(src)?"Video":ks.value})},"Adding to "+p.name)},"image/*,video/mp4,video/webm"));
  var yr=el("div","panel");yr.style.cssText="background:var(--p2);margin:0 0 16px";yr.appendChild(h('<h3>▶ YouTube / Vimeo video link</h3>'));yr.appendChild(el("span","si","ලොකු videos (60MB ට වැඩි) YouTube එකට Unlisted විදිහට upload කරලා link එක මෙතනට දාන්න. Site එකේම play වෙනවා."));yr.appendChild(h('<p class="hint" style="margin:-6px 0 12px">💡 Video eka podi karanna: desktop eke <b>Compress Video (Isuru VFX)</b> icon ekata video eka <b>drag</b> karanna. Ena <code>_web.mp4</code> file eka udin thiyena box ekata dammama athi.</p>'));
  var yrow=el("div","row"),yi=el("input");yi.type="url";yi.placeholder="https://youtu.be/…  or  https://vimeo.com/…";yi.style.flex="1";var yb=el("button","b","＋ Add link");
  yb.onclick=function(){var v=parseVideoLink(yi.value);if(!v){toast("YouTube / Vimeo link eka hariyata danna",4000);return}p.items.push({embed:v.embed,thumb:v.thumb,kind:"Video"});changed();render();toast("✓ Video link added")};
  yrow.appendChild(yi);yrow.appendChild(yb);yr.appendChild(yrow);md.appendChild(yr);
  var g=el("div","mg");if(!p.items.length)g.appendChild(el("div","empty","Files naha."));
  p.items.forEach(function(x,i){var t=itemThumb(x);t.appendChild(ctls(p.items,i,function(){p.items.splice(i,1);changed();render();if(x.src)cleanup(x.src)}));var u=el("div","under"),s=el("select");(x.embed||isVid(x.src)?["Video"]:["Image","Thumbnail","Character Sheet","Frame","Storyboard"]).forEach(function(k){s.appendChild(el("option",null,k))});s.value=x.kind||"Image";if(s.value!==(x.kind||"Image"))s.value=s.options[0].value;s.onchange=function(){x.kind=s.value;changed()};u.appendChild(s);t.appendChild(u);g.appendChild(t)});md.appendChild(g);P.appendChild(md);
  var dz=panel("Danger zone");var db=el("button","b ghost","🗑 Delete this project");db.onclick=function(){confirmBtn(db,function(){var files=[p.thumb].concat(p.items.map(function(x){return x.src}).filter(Boolean));D.projects=D.projects.filter(function(x){return x!==p});editProj=null;changed();render();files.forEach(cleanup)})};dz.appendChild(db);P.appendChild(dz)}

R.chars=function(P){var p=panel("Character sheets","Web site එකේ row දෙකකට බෙදිලා, දෙපැත්තට move වෙනවා. ← → වලින් පිළිවෙල මාරු කරන්න.");
  p.appendChild(dropZone("Character sheet images",function(fs){runUploads(fs,async function(f){D.characters.push(await addMedia(f,"char",2400))},"Adding character sheets")},"image/*"));
  var g=el("div","mg");if(!D.characters.length)g.appendChild(el("div","empty","Character sheets naha."));
  D.characters.forEach(function(src,i){var t=thumbEl(src);t.appendChild(el("span","num",(i%2?"Row 2":"Row 1")));t.appendChild(ctls(D.characters,i,function(){D.characters.splice(i,1);changed();render();cleanup(src)}));g.appendChild(t)});p.appendChild(g);P.appendChild(p)};

function albumEditor(P,key,title,info,prefix,maxW){var arr=D[key];D.albums=D.albums||{};var AL=D.albums[key]=D.albums[key]||[];
  if(!AL.length)arr.forEach(function(x){if(x.album&&AL.indexOf(x.album)<0)AL.push(x.album)});
  if(typeof ALBSEL==="undefined")window.ALBSEL={};var sel=ALBSEL[key]||"__all";
  var p=panel(title,info);
  /* page cover image (big image behind the page title) */
  (function(){D.pageCovers=D.pageCovers||{};var cv=D.pageCovers[key],w=el("div","pcov");w.appendChild(el("b",null,"🖼 Page cover"));
   if(cv){var t=thumbEl(cv);t.classList.add("pcovth");w.appendChild(t);var rm=el("button","btn ghost","✕ Remove cover");rm.onclick=function(){var o=D.pageCovers[key];delete D.pageCovers[key];changed();render();cleanup(o)};w.appendChild(rm)}
   w.appendChild(dropZone(cv?"Cover eka maru karanna image eka danna":"Page eke uda loku cover image eka (16:9)",function(fs){runUploads(fs.slice(0,1),async function(f){var o=D.pageCovers[key];D.pageCovers[key]=await addMedia(f,"cover",2400);if(o)setTimeout(function(){cleanup(o)},500)},"Cover")},"image/*",false));
   p.appendChild(w)})();
  (function(){D.pageNotes=D.pageNotes||{};var nw=el("div","pcov");nw.appendChild(el("b",null,"📝 Page note (page eke title ekata yatin podi note ekak — his nam penne naha)"));var ta=el("textarea");ta.rows=2;ta.style.width="100%";ta.value=D.pageNotes[key]||"";ta.placeholder="eg: These photos are from 2015–2020…";ta.oninput=function(){var v=ta.value.trim();if(v)D.pageNotes[key]=ta.value;else delete D.pageNotes[key];changed()};nw.appendChild(ta);p.appendChild(nw)})();
  /* albums bar */
  var bar=el("div","albar");function chip(name,label,n){var b=el("button","alchip"+(sel===name?" on":""),label+(n!=null?" ("+n+")":""));b.onclick=function(){ALBSEL[key]=name;render()};bar.appendChild(b)}
  chip("__all","All",arr.length);AL.forEach(function(a){chip(a,"📁 "+a,arr.filter(function(x){return x.album===a}).length)});
  var nn=arr.filter(function(x){return !x.album}).length;if(AL.length&&nn)chip("__none","No album",nn);
  var add=el("button","btn ghost","➕ New album");add.onclick=function(){var n=(prompt("Album name eka (eg: Bridal set, Kandy shoot):")||"").trim();if(!n)return;if(AL.indexOf(n)<0)AL.push(n);ALBSEL[key]=n;changed();render()};bar.appendChild(add);
  p.appendChild(bar);
  if(sel!=="__all"&&sel!=="__none"&&AL.indexOf(sel)>=0){var tools=el("div","altools");var rn=el("button","btn ghost","✏ Rename");rn.onclick=function(){var n=(prompt("Aluth nama:",sel)||"").trim();if(!n||n===sel)return;arr.forEach(function(x){if(x.album===sel)x.album=n});AL[AL.indexOf(sel)]=n;ALBSEL[key]=n;changed();render()};
    var lf=el("button","btn ghost","← Move left");lf.onclick=function(){var i=AL.indexOf(sel);if(i>0){AL.splice(i,1);AL.splice(i-1,0,sel);changed();render()}};
    var dl=el("button","btn ghost","🗑 Delete album");dl.onclick=function(){if(!confirm("'"+sel+"' album eka delete karanna da? Images delete wenne naha, 'No album' ekata yanawa."))return;arr.forEach(function(x){if(x.album===sel)delete x.album});AL.splice(AL.indexOf(sel),1);ALBSEL[key]="__all";changed();render()};
    tools.appendChild(rn);tools.appendChild(lf);tools.appendChild(dl);p.appendChild(tools)}
  var tgt=(sel!=="__all"&&sel!=="__none")?sel:"";var vw=(sel==="__all"&&AL.length)?"__none":sel;
  p.appendChild(dropZone(tgt?("'"+tgt+"' album ekata images"):"Images (album ekak select karala danna puluwan)",function(fs){runUploads(fs,async function(f){var o={src:await addMedia(f,prefix,maxW),title:""};if(tgt)o.album=tgt;arr.push(o)},"Adding images")},"image/*"));
  if(key==="gallery"&&!arr.length&&(D.strip||[]).filter(function(x){return !isVid(x)}).length){var im=el("button","btn","⤵ Hero row images "+(D.strip||[]).filter(function(x){return !isVid(x)}).length+" gallery ekata copy karanna (albums hadanna)");im.onclick=function(){(D.strip||[]).filter(function(x){return !isVid(x)}).forEach(function(s){D.gallery.push({src:s,title:""})});changed();render()};p.appendChild(im)}
  /* select many images -> make an album / move them */
  window.ALBPICK=window.ALBPICK||{};var PK=ALBPICK[key]=ALBPICK[key]||[];PK.splice(0,PK.length,...PK.filter(function(s){return arr.some(function(x){return x.src===s})}));
  var sb=el("div","alpick");
  if(!PK.length){sb.appendChild(el("span","si","☑ Images click karala select karanna → passe album ekak hadanna / move karanna."))}
  else{sb.classList.add("on");sb.appendChild(el("b",null,PK.length+" selected"));
   var mk=el("button","btn","📁 New album with these");mk.onclick=function(){var n=(prompt("Aluth album eke nama:")||"").trim();if(!n)return;if(AL.indexOf(n)<0)AL.push(n);arr.forEach(function(x){if(PK.indexOf(x.src)>=0)x.album=n});PK.length=0;ALBSEL[key]=n;changed();render()};sb.appendChild(mk);
   if(AL.length){var mv=el("select","alsel alsel2");var o0=el("option",null,"➜ Move to album…");o0.value="";mv.appendChild(o0);AL.forEach(function(a){var o=el("option",null,"📁 "+a);o.value=a;mv.appendChild(o)});mv.onchange=function(){if(!mv.value)return;var n=mv.value;arr.forEach(function(x){if(PK.indexOf(x.src)>=0)x.album=n});PK.length=0;changed();render()};sb.appendChild(mv)}
   var ra=el("button","btn ghost","Remove from album");ra.onclick=function(){arr.forEach(function(x){if(PK.indexOf(x.src)>=0)delete x.album});PK.length=0;changed();render()};sb.appendChild(ra);
   var cl=el("button","btn ghost","✕ Clear");cl.onclick=function(){PK.length=0;render()};sb.appendChild(cl)}
  var sa=el("button","btn ghost","☑ Select all shown");sa.onclick=function(){arr.forEach(function(x){if(vw==="__none"&&x.album)return;if(vw!=="__all"&&vw!=="__none"&&x.album!==vw)return;if(PK.indexOf(x.src)<0)PK.push(x.src)});render()};sb.appendChild(sa);
  p.appendChild(sb);
  if(vw!==sel){var fg=el("div","alfolders");AL.forEach(function(a){var its=arr.filter(function(x){return x.album===a}),c=el("div","alfold");var cv=el("div","alfcv");if(its[0]){var im=el("img");im.src=mediaUrl(its[0].src);im.loading="lazy";cv.appendChild(im)}else cv.appendChild(el("span",null,"📁"));c.appendChild(cv);var t=el("div","alft");t.appendChild(el("b",null,"📁 "+a));t.appendChild(el("span",null,its.length+" images"));c.appendChild(t);c.onclick=function(){ALBSEL[key]=a;render()};
    var oi=AL.indexOf(a),od=el("div","alford");od.onclick=function(e){e.stopPropagation()};
    var bl=el("button","ib","←");bl.title="Move left";bl.disabled=oi===0;bl.onclick=function(){if(oi>0){AL.splice(oi,1);AL.splice(oi-1,0,a);changed();render()}};
    var nu=el("input","alnum");nu.type="number";nu.min=1;nu.max=AL.length;nu.value=oi+1;nu.title="Position number";nu.onchange=function(){var n=Math.max(1,Math.min(AL.length,parseInt(nu.value,10)||1))-1;if(n!==oi){AL.splice(oi,1);AL.splice(n,0,a);changed();render()}};
    var br=el("button","ib","→");br.title="Move right";br.disabled=oi===AL.length-1;br.onclick=function(){if(oi<AL.length-1){AL.splice(oi,1);AL.splice(oi+1,0,a);changed();render()}};
    od.appendChild(bl);od.appendChild(nu);od.appendChild(br);c.appendChild(od);
    c.draggable=true;c.ondragstart=function(e){e.dataTransfer.setData("text/alb",a);c.classList.add("drag")};c.ondragend=function(){c.classList.remove("drag")};
    c.ondragover=function(e){if([].indexOf.call(e.dataTransfer.types,"text/alb")>=0){e.preventDefault();c.classList.add("over")}};c.ondragleave=function(){c.classList.remove("over")};
    c.ondrop=function(e){e.preventDefault();c.classList.remove("over");var f=e.dataTransfer.getData("text/alb");if(!f||f===a)return;var fi=AL.indexOf(f);AL.splice(fi,1);AL.splice(AL.indexOf(a)+(fi<oi?1:0),0,f);changed();render()};
    fg.appendChild(c)});
   p.appendChild(el("div","si","↔ Album piliwela: card eka drag karala thawa card ekak udata danna, nathnam ← → / number eka wenas karanna. Website eketh me piliwelama penawa."));p.appendChild(fg);
   p.appendChild(el("h4","alnone",arr.filter(function(x){return !x.album}).length?"Album naththa images":""))}
  var g=el("div","mg"),shown=0;
  var vis=[];arr.forEach(function(x,i){if(vw==="__none"&&x.album)return;if(vw!=="__all"&&vw!=="__none"&&x.album!==vw)return;vis.push(i)});
  arr.forEach(function(x,i){if(vis.indexOf(i)<0)return;shown++;
    var t=thumbEl(x.src);var ck=el("button","alck"+(PK.indexOf(x.src)>=0?" on":""),PK.indexOf(x.src)>=0?"✓":"");ck.title="Select";ck.onclick=function(e){e.stopPropagation();var k=PK.indexOf(x.src);if(k<0)PK.push(x.src);else PK.splice(k,1);render()};t.appendChild(ck);if(PK.indexOf(x.src)>=0)t.classList.add("picked");if(x.album){t.appendChild(el("span","altag","📁 "+x.album))}dragMI(t,x,i,arr);t.appendChild(ctlsIn(arr,i,vis,function(){arr.splice(i,1);changed();render();cleanup(x.src)}));var u=el("div","under"),ti=el("input");ti.placeholder="Title (optional)";ti.value=x.title||"";ti.oninput=function(){x.title=ti.value;changed()};u.appendChild(ti);
    var s=el("select","alsel");[["","— No album —"]].concat(AL.map(function(a){return [a,"📁 "+a]})).forEach(function(o){var op=el("option",null,o[1]);op.value=o[0];if((x.album||"")===o[0])op.selected=true;s.appendChild(op)});s.onchange=function(){if(s.value)x.album=s.value;else delete x.album;changed();render()};u.appendChild(s);
    t.appendChild(u);g.appendChild(t)});
  if(!shown&&vw===sel)g.appendChild(el("div","empty","Me album eke images naha. Uda box ekata drag karanna, nathnam 'All' eke image ekaka album eka select karanna."));
  p.appendChild(g);P.appendChild(p)}
R.vfx=function(P){var p=panel("💥 VFX Work","VFX videos (MP4). Home eke 'VFX Work' box eka saha vfx.html page eka. Video ekak damma gaman home eke box eka penawa. 16:9 saha 9:16 dekama hari.");
  p.appendChild(dropZone("VFX videos (MP4)",function(fs){runUploads(fs,async function(f){D.vfx.push({src:await addMedia(f,"vfx",1920),title:""})},"Adding VFX videos")},"video/*"));
  var g=el("div","mg");if(!D.vfx.length)g.appendChild(el("div","empty","VFX videos naha. Uda box ekata drag karanna."));
  D.vfx.forEach(function(x,i){var t=thumbEl(x.src);dragMI(t,x,i,D.vfx);t.appendChild(ctls(D.vfx,i,function(){D.vfx.splice(i,1);changed();render();cleanup(x.src)}));var u=el("div","under"),ti=el("input");ti.placeholder="Title (eg: Fire VFX breakdown)";ti.value=x.title||"";ti.oninput=function(){x.title=ti.value;changed()};u.appendChild(ti);t.appendChild(u);g.appendChild(t)});p.appendChild(g);P.appendChild(p)};
function lockPanel(P,k,label){var on=!(D.locks&&D.locks[k]===false),ap=el("div","panel acapanel"+(on?" on":"")),tx=el("div","acatx2");
  tx.appendChild(el("b",null,"🔒 "+label+" Lock — "+(on?"ON (clients ට ඇතුළට යන්න බැහැ)":"OFF (ඇතුළට යන්න පුළුවන්)")));
  tx.appendChild(el("span","si","Lock එක ON වුණාම Home page එකේ පින්තූර පේනවා, page එක ඇතුළට යන්න බැහැ. වෙනස් කරාට පස්සේ 🛠 Tools → 🌐 Update website."));ap.appendChild(tx);
  var sw=el("button","acasw"+(on?" on":""));sw.setAttribute("aria-label",label+" lock on / off");sw.appendChild(el("i"));sw.onclick=function(){D.locks=D.locks||{};D.locks[k]=!on;changed();render()};ap.appendChild(sw);P.appendChild(ap)}
R.photos=function(P){lockPanel(P,"photography","Photography");albumEditor(P,"photos","📷 Photography","Oyage photography. Album hadala shoot eken shoot ekata danna puluwan (eg: Wedding, Portraits, Events).","photo",2400)};
R.graphics=function(P){lockPanel(P,"graphics","Graphics");albumEditor(P,"graphics","🖌 Graphics","Posters, cut-outs, key visuals. PNG cut-outs transparent widiyatama thiyenawa. Album hadala set eken set ekata danna puluwan.","grx",2400)};
R.fineart=function(P){albumEditor(P,"fineart","Fine Art Gallery","Fine art images. Album hadala set eken set ekata danna puluwan. Website eke album cards widiyata penawa.","fa",2400)};
R.gallery=function(P){albumEditor(P,"gallery","Work Stills Gallery","Stills, concepts, AI art. Album hadala set eken set ekata danna puluwan. Website eke album cards widiyata penawa.","gal",2000)};
R.explore=function(P){
  if(!D.explore)D.explore=JSON.parse(JSON.stringify(window.EXPLORE_DEFAULTS||{on:true,items:[]}));
  var X=D.explore;X.items=X.items||[];
  var on=X.on!==false,ap=el("div","panel acapanel"+(on?" on":""));
  var tx=el("div","acatx2");tx.appendChild(el("b",null,"🔘 Icon Buttons — "+(on?"ON (website එකේ පේනවා)":"OFF (හංගලා)")));
  tx.appendChild(el("span","si","Home page එකේ Selected Work එකට උඩින් තියෙන icon කොටස. වෙනස් කරාට පස්සේ 🛠 Tools → 🌐 Update website."));ap.appendChild(tx);
  var sw=el("button","acasw"+(on?" on":""));sw.setAttribute("aria-label","Icon buttons on / off");sw.appendChild(el("i"));sw.onclick=function(){X.on=!on;changed();render()};ap.appendChild(sw);P.appendChild(ap);
  var LINKS=[["work.html","AI Projects"],["vfx.html","VFX Work"],["stills.html","Stills"],["fineart.html","Fine Art"],["graphics.html","Graphics"],["photography.html","Photography"],["tharuka.html","Web Design (Tharuka)"],["academy.html","Academy"],["about.html","About"],["#characters","Character Sheets"],["#services","Services"],["#contact","Contact"]];
  X.items.forEach(function(it,i){
    var shown=it.on!==false,p=panel((i+1)+". "+(it.title||"Icon")+(shown?"":" — OFF"));
    var top=el("div","row");top.style.cssText="gap:10px;align-items:center;flex-wrap:wrap";
    if(it.img){var im=el("img");im.src=mediaUrl(it.img);im.style.cssText="width:96px;height:96px;object-fit:contain;"+(shown?"":"opacity:.35");top.appendChild(im)}
    var tg=el("button","acasw"+(shown?" on":""));tg.setAttribute("aria-label","Icon on / off");tg.appendChild(el("i"));tg.onclick=function(){it.on=!shown;changed();render()};top.appendChild(tg);
    function btn(label,fn){var b=el("button","b ghost sm",label);b.onclick=fn;top.appendChild(b);return b}
    btn(it.img?"Icon එක මාරු කරන්න":"Icon එකක් දාන්න",async function(){var f=await pickFiles("image/png,image/webp,image/jpeg");if(!f.length)return;try{var old=it.img;it.img=await addMedia(f[0],"icon",600);changed();render();cleanup(old)}catch(e){toast(e.message)}});
    if(it.def&&it.img!==it.def)btn("මුල් icon එක",function(){var old=it.img;it.img=it.def;changed();render();cleanup(old)});
    btn("←",function(){move(X.items,i,-1)});btn("→",function(){move(X.items,i,1)});
    var del=btn("✕ Delete",function(){confirmBtn(del,function(){var old=it.img;X.items.splice(i,1);changed();render();cleanup(old)})});
    p.appendChild(top);
    var c=el("div","cols");
    c.appendChild(field("නම (Title)",it.title,function(v){it.title=v}));
    c.appendChild(field("යට වචන (Text)",it.text,function(v){it.text=v}));p.appendChild(c);
    var l=el("label","f");l.appendChild(el("span",null,"Click කළාම යන පිටුව"));var s=el("select");
    var opts=LINKS.slice();if(it.link&&!opts.some(function(o){return o[0]===it.link}))opts.push([it.link,it.link]);
    opts.forEach(function(o){var op=el("option",null,o[1]);op.value=o[0];s.appendChild(op)});s.value=it.link||"#contact";it.link=s.value;
    s.onchange=function(){it.link=s.value;changed()};l.appendChild(s);p.appendChild(l);
    P.appendChild(p)});
  var add=el("button","b","＋ අලුත් icon button එකක්");add.onclick=function(){X.items.push({title:"New",text:"",link:"#contact",img:"",on:true});changed();render()};P.appendChild(add)};
R.tharuka=function(P){D.tharukaInfo=D.tharukaInfo||{};var T=D.tharukaInfo;T.packages=T.packages&&T.packages.length?T.packages:[{name:"Olu"},{name:"Manel"},{name:"Lotus"}];
  var on=!!T.enabled,ap=el("div","panel acapanel"+(on?" on":""));
  var tx=el("div","acatx2");tx.appendChild(el("b",null,"💻 Tharuka — Web Design — "+(on?"ON (website eke penawa)":"OFF (hide karala)")));
  tx.appendChild(el("span","si",on?"Off kalama nav link eka, home button eka saha me page eka hide wenawa.":"On kalama website eke penawa."));ap.appendChild(tx);
  var sw=el("button","acasw"+(on?" on":""));sw.setAttribute("aria-label","Tharuka page on / off");sw.appendChild(el("i"));
  sw.onclick=function(){T.enabled=!T.enabled;changed();render();toast(T.enabled?"Page ON ✅ — 🛠 Tools → 🌐 Update website":"Page OFF ⛔ — 🛠 Tools → 🌐 Update website")};
  ap.appendChild(sw);P.appendChild(ap);

  var p=panel("Profile","Tharuka ge nama, title eka, bio eka.");
  var c1=el("div","cols");c1.appendChild(field("Name",T.name,function(v){T.name=v},{ph:"Tharuka Premasiri"}));c1.appendChild(field("Title",T.title,function(v){T.title=v},{ph:"Web & UI/UX Designer"}));p.appendChild(c1);
  p.appendChild(field("Bio",T.bio,function(v){T.bio=v},{area:true,rows:5,ph:"Short professional bio — skills, experience, what she builds…"}));
  P.appendChild(p);

  P.appendChild(sideUploader("Mascot / avatar PNG","Page eke pennana mascot/illustration — background nathi PNG ekak honda.","tharukaMascot"));

  var c=panel("Contact","Gmail, contact number saha Behance link eka.");var cc=el("div","cols");
  cc.appendChild(field("Gmail",T.gmail,function(v){T.gmail=v.trim()},{type:"email",ph:"name@gmail.com"}));
  cc.appendChild(field("Contact number",T.contact,function(v){T.contact=v.trim()},{ph:"+94 7X XXX XXXX"}));c.appendChild(cc);
  c.appendChild(field("Website link",T.website===undefined?"https://tharukapremasiri.com":T.website,function(v){T.website=v.trim()},{type:"url",ph:"https://…"}));
  c.appendChild(field("Behance link",T.behance,function(v){T.behance=v.trim()},{type:"url",ph:"https://www.behance.net/…"}));P.appendChild(c);

  var pon=T.packagesOn!==false,pp=el("div","panel acapanel"+(pon?" on":"")),ptx=el("div","acatx2");ptx.appendChild(el("b",null,"🌸 Packages — "+(pon?"ON (page එකේ පේනවා)":"OFF (හැංගිලා)")));ptx.appendChild(el("span","si","Packages කොටස විතරක් on / off කරන්න. ඊට පස්සේ 🛠 Tools → 🌐 Update website."));pp.appendChild(ptx);
  var ps=el("button","acasw"+(pon?" on":""));ps.setAttribute("aria-label","Packages on / off");ps.appendChild(el("i"));ps.onclick=function(){T.packagesOn=!pon;changed();render()};pp.appendChild(ps);P.appendChild(pp);

  var pk=panel("Packages — නම, ගණන, විස්තර","හැම package එකකටම වෙනම boxes. වෙනස් කරලා 🛠 Tools → 🌐 Update website.");
  pk.appendChild(field("Packages heading එක යට පේළිය",T.packagesNote,function(v){T.packagesNote=v}));
  pk.appendChild(field("Packages යට රතු පේළිය (හිස් කළොත් පේන්නේ නෑ)",T.packagesFoot===undefined?"Prices may vary with the amount of work, so they are negotiable. Talk to us and agree on a price.":T.packagesFoot,function(v){T.packagesFoot=v},{area:true,rows:2}));
  T.packages.forEach(function(x,i){
   var row=el("div","panel");row.style.cssText="background:var(--p2);margin:0 0 14px";row.appendChild(el("h4",null,"🌸 Package "+(i+1)+" — "+(x.name||"")));
   var r1=el("div","cols");r1.appendChild(field("නම",x.name,function(v){x.name=v},{ph:"Website Only"}));r1.appendChild(field("ගණන (price)",x.price,function(v){x.price=v},{ph:"LKR 20,000"}));row.appendChild(r1);
   var r2=el("div","cols");r2.appendChild(field("Price එක යට පේළිය",x.note,function(v){x.note=v},{ph:"One-time payment"}));r2.appendChild(field("Everything in … , plus (හිස්ව තියන්නත් පුළුවන්)",x.inherits,function(v){x.inherits=v},{ph:"Website Only"}));row.appendChild(r2);
   row.appendChild(field("විස්තර — පේළියකට එක ✓ point එකක්",x.features,function(v){x.features=v},{area:true,rows:8}));
   var r3=el("div","row");
   var rc=el("button","b ghost sm",x.recommended?"⭐ Recommended — ON":"☆ Recommended — OFF");rc.onclick=function(){x.recommended=!x.recommended;changed();render()};r3.appendChild(rc);
   if(x.icon){var im=el("img");im.src=mediaUrl(x.icon);im.style.cssText="height:64px;width:64px;object-fit:cover;border-radius:50%";r3.appendChild(im)}
   var ib=el("button","b ghost sm",x.icon?"Picture එක මාරු කරන්න":"Picture එකක් දාන්න");ib.onclick=async function(){var f=await pickFiles("image/png,image/webp");if(!f.length)return;try{var old=x.icon;x.icon=await addMedia(f[0],"pkg",800);changed();render();if(old)cleanup(old)}catch(e){toast(e.message)}};r3.appendChild(ib);
   row.appendChild(r3);pk.appendChild(row)});
  P.appendChild(pk);

  var SD=window.THARUKA_SKILLS||{},sk=panel("🧠 What I do — cards සහ ඉලක්කම්","Tharuka page එකේ cards 2 සහ ඉලක්කම් 4. List එකේ line එකකට එක point එකක් (නම — විස්තරය). ඉලක්කම්: line එකකට 'ගණන | විස්තරය'.");
  function kv(k){return T.skills&&T.skills[k]!=null?T.skills[k]:SD[k]}
  function kf(k,label,opt){sk.appendChild(field(label,kv(k),function(v){T.skills=T.skills||{};T.skills[k]=v},opt))}
  var kon=kv("show")===true,kp=el("div","panel acapanel"+(kon?" on":"")),ktx=el("div","acatx2");ktx.appendChild(el("b",null,"🧠 What I do කොටස — "+(kon?"ON (page එකේ පේනවා)":"OFF (හැංගිලා)")));ktx.appendChild(el("span","si","Tharuka page එකේ cards 2 සහ ඉලක්කම් 4."));kp.appendChild(ktx);
  var ks=el("button","acasw"+(kon?" on":""));ks.setAttribute("aria-label","What I do on / off");ks.appendChild(el("i"));ks.onclick=function(){T.skills=T.skills||{};T.skills.show=!kon;changed();render()};kp.appendChild(ks);P.appendChild(kp);
  kf("title","Heading");kf("intro","Intro",{area:true,rows:2});
  ["c1","c2"].forEach(function(n,i){kf(n+"Title","Card "+(i+1)+" — title");kf(n+"Desc","Card "+(i+1)+" — description",{area:true,rows:2});kf(n+"List","Card "+(i+1)+" — points",{area:true,rows:5});kf(n+"Tags","Card "+(i+1)+" — tags (comma)")});
  kf("stats","ඉලක්කම්",{area:true,rows:5});P.appendChild(sk);

  albumEditor(P,"tharuka","🖼 Portfolio Gallery","Eyage web/UI design work samples. Album hadala set eken set ekata danna puluwan.","thr",2400)};


function lines(s){return String(s||"").split(/\n|,/).map(function(x){return x.trim()}).filter(Boolean)}
R.about=function(P){var B=D.brand,A=D.about;
  var hp=panel("Hero section","Site එක open කරාම මුලින්ම පේන text. *star* දෙකක් අතර දාන වචනය රතු පාටින් පේනවා.");
  hp.appendChild(field("Small tagline",B.tagline,function(v){B.tagline=v}));
  hp.appendChild(field("Big title",B.heroTitle,function(v){B.heroTitle=v},{hint:"Example: Create *overthinking* ideas."}));
  hp.appendChild(field("Short intro",B.heroText,function(v){B.heroText=v},{area:true,rows:3}));
  var hf=el("div","row");hf.style.marginTop="10px";hf.appendChild(el("span",null,"Hero title font: "+(B.heroFont?"✓ "+B.heroFont.split("/").pop():"Playfair Display (default)")));
  var hfb=el("button","b ghost sm","Upload hero font (.woff2 / .otf / .ttf)");hfb.onclick=async function(){var f=await pickFiles(".woff2,.woff,.otf,.ttf");if(!f.length)return;var ext=(f[0].name.match(/\.(woff2|woff|otf|ttf)$/i)||[".otf"])[0].toLowerCase();var nm="media/herofont-"+stamp()+ext;try{await writeFile("website/"+nm,f[0]);var old=B.heroFont;B.heroFont=nm;changed();render();if(old)cleanup(old);toast("✓ Hero font updated")}catch(e){toast(e.message)}};hf.appendChild(hfb);
  if(B.heroFont){var hfr=el("button","b ghost sm","Use default font");hfr.onclick=function(){var o=B.heroFont;B.heroFont="";changed();render();cleanup(o)};hf.appendChild(hfr)}hp.appendChild(hf);
  hp.appendChild(h('<p class="hint">⚠️ Gewala gaththa font ekak nam, eke <b>webfont / commercial license</b> eka thiyena ekak witharak danna. Site eka publish kalama font file eka online yanawa.</p>'));
  var bl=el("label","f");bl.style.cssText="display:flex;gap:10px;align-items:center";var bc=el("input");bc.type="checkbox";bc.checked=B.heroBrain!==false;bc.onchange=function(){B.heroBrain=bc.checked;changed()};bl.appendChild(bc);bl.appendChild(document.createTextNode("🧠 Hero eke brain line art animation eka pennanna"));hp.appendChild(bl);
  P.appendChild(hp);
  var ip=panel("Logo, photo & name font","Logo එක, ඔයාගේ photo එක, About එකේ දකුණු පැත්තට character PNG එක (background නැති), සහ Contact එකේ නමට font එක.");var r=el("div","row");
  [["Logo (PNG)","logo"],["My photo","photo"]].forEach(function(o){var w=el("div");w.style.cssText="text-align:center";var cur=o[1]==="logo"?B.logo:A.photo;if(cur){var im=el("img");im.src=mediaUrl(cur);im.style.cssText="height:90px;max-width:200px;object-fit:contain;display:block;margin:0 auto 8px;background:#151516;border-radius:8px;padding:6px"}else im=el("div","hint","(none)");w.appendChild(im);
    var b=el("button","b ghost sm","Change "+o[0]);b.onclick=async function(){var f=await pickFiles("image/*");if(!f.length)return;try{var src=await addMedia(f[0],o[1],o[1]==="logo"?1200:900,{keep:o[1]==="logo"});var old=cur;if(o[1]==="logo")B.logo=src;else A.photo=src;changed();render();cleanup(old)}catch(e){toast(e.message)}};w.appendChild(b);r.appendChild(w)});
  var sw=el("div");sw.style.cssText="text-align:center";if(A.sideImage){var sim=el("img");sim.src=mediaUrl(A.sideImage);sim.style.cssText="height:90px;max-width:200px;object-fit:contain;display:block;margin:0 auto 8px;background:repeating-conic-gradient(#3a3c55 0 25%,#2a2c40 0 50%) 0 0/14px 14px;border-radius:8px;padding:4px";sw.appendChild(sim)}else sw.appendChild(el("div","hint","(none)"));
  var sb=el("button","b ghost sm",A.sideImage?"Change About character (PNG)":"Add About character (PNG)");sb.onclick=async function(){var f=await pickFiles("image/png,image/webp");if(!f.length)return;try{var old=A.sideImage;A.sideImage=await addMedia(f[0],"side",1600);changed();render();cleanup(old)}catch(e){toast(e.message)}};sw.appendChild(sb);
  if(A.sideImage){var sr=el("button","b ghost sm","Remove");sr.style.marginLeft="6px";sr.onclick=function(){var o=A.sideImage;A.sideImage="";changed();render();cleanup(o)};sw.appendChild(sr)}r.appendChild(sw);
  var fw=el("div");var fb=el("button","b ghost sm","Change name font (.otf / .ttf)");fb.onclick=async function(){var f=await pickFiles(".otf,.ttf,font/otf,font/ttf");if(!f.length)return;await writeFile("website/assets/namefont.otf",f[0]);toast("✓ Font updated");lvReload()};fw.appendChild(fb);r.appendChild(fw);ip.appendChild(r);P.appendChild(ip);
  var ap=panel("About text");ap.appendChild(field("Paragraphs (empty line ekak dala paragraphs wen karanna)",(A.paragraphs||[]).join("\n\n"),function(v){A.paragraphs=v.split(/\n\s*\n/).map(function(x){return x.trim()}).filter(Boolean)},{area:true,rows:8}));P.appendChild(ap);
  var sp=panel("Skills & tools","එක line එකට එකක් (නැත්නම් comma වලින් වෙන් කරන්න).");var c=el("div","cols");
  c.appendChild(field("Skills",(A.skills||[]).join("\n"),function(v){A.skills=lines(v)},{area:true,rows:7}));
  c.appendChild(field("AI tools",(A.aiTools||[]).join("\n"),function(v){A.aiTools=lines(v)},{area:true,rows:7}));
  c.appendChild(field("Software",(A.software||[]).join("\n"),function(v){A.software=lines(v)},{area:true,rows:7}));sp.appendChild(c);P.appendChild(sp)};

function listEditor(P,title,si,arr,fields,blank){var p=panel(title,si);
  arr.forEach(function(x,i){var b=el("div","le"),hd=el("div","lh");hd.appendChild(el("span",null,"#"+(i+1)));var c=el("div","row");
    [["↑",function(){move(arr,i,-1)}],["↓",function(){move(arr,i,1)}],["✕",null]].forEach(function(o){var bt=el("button","ib",o[0]);bt.onclick=function(){if(o[1])return o[1]();confirmBtn(bt,function(){arr.splice(i,1);changed();render()})};c.appendChild(bt)});hd.appendChild(c);b.appendChild(hd);
    var cols=el("div","cols");fields.forEach(function(f){var fe=field(f[1],x[f[0]],function(v){x[f[0]]=v},f[2]);(f[2]&&f[2].area?b:cols).appendChild(fe)});b.insertBefore(cols,b.children[1]);p.appendChild(b)});
  var ad=el("button","b ghost","＋ Add");ad.onclick=function(){arr.unshift(JSON.parse(JSON.stringify(blank)));changed();render()};p.appendChild(ad);P.appendChild(p)}
R.exp=function(P){listEditor(P,"Experience","Job එකක් add කරන්න '＋ Add' ඔබන්න. අලුත් එක උඩින්ම එනවා.",D.experience,[["title","Job title"],["company","Company"],["period","Period (e.g. 2024–2025)"],["link","Company website (optional)",{type:"url"}],["desc","Description (optional)",{area:true,rows:2}]],{title:"",company:"",period:"",link:"",desc:""});
  var xp=panel("Left side character (PNG)","Experience එකේ වම් පැත්තේ හිස් තැනට background නැති PNG එකක්.");var xr=el("div","row");
  if(D.expSideImage){var xi=el("img");xi.src=mediaUrl(D.expSideImage);xi.style.cssText="height:110px;max-width:220px;object-fit:contain;background:repeating-conic-gradient(#3a3c55 0 25%,#2a2c40 0 50%) 0 0/14px 14px;border-radius:8px;padding:4px";xr.appendChild(xi)}
  var xb=el("button","b ghost sm",D.expSideImage?"Change character PNG":"Add character PNG");xb.onclick=async function(){var f=await pickFiles("image/png,image/webp");if(!f.length)return;try{var old=D.expSideImage;D.expSideImage=await addMedia(f[0],"side",1600);changed();render();cleanup(old)}catch(e){toast(e.message)}};xr.appendChild(xb);
  if(D.expSideImage){var xd=el("button","b ghost sm","Remove");xd.onclick=function(){var o=D.expSideImage;D.expSideImage="";changed();render();cleanup(o)};xr.appendChild(xd)}xp.appendChild(xr);P.appendChild(xp);
  var aw=panel("Award");aw.appendChild(field("Award / nomination",D.award,function(v){D.award=v}));P.appendChild(aw);
  var ep=panel("Education — right side character (PNG)","Education එකේ දකුණු පැත්තේ හිස් තැනට background නැති PNG එකක්.");var er=el("div","row");
  if(D.eduSideImage){var ei=el("img");ei.src=mediaUrl(D.eduSideImage);ei.style.cssText="height:110px;max-width:220px;object-fit:contain;background:repeating-conic-gradient(#3a3c55 0 25%,#2a2c40 0 50%) 0 0/14px 14px;border-radius:8px;padding:4px";er.appendChild(ei)}
  var eb=el("button","b ghost sm",D.eduSideImage?"Change character PNG":"Add character PNG");eb.onclick=async function(){var f=await pickFiles("image/png,image/webp");if(!f.length)return;try{var old=D.eduSideImage;D.eduSideImage=await addMedia(f[0],"side",1600);changed();render();cleanup(old)}catch(e){toast(e.message)}};er.appendChild(eb);
  if(D.eduSideImage){var edl=el("button","b ghost sm","Remove");edl.onclick=function(){var o=D.eduSideImage;D.eduSideImage="";changed();render();cleanup(o)};er.appendChild(edl)}ep.appendChild(er);P.appendChild(ep);
  listEditor(P,"Education","",D.education,[["title","Course / qualification"],["place","Institute"]],{title:"",place:""})};

function sideUploader(title,si,key){var p=panel(title,si);var r=el("div","row");
  if(D[key]){var im=el("img");im.src=mediaUrl(D[key]);im.style.cssText="height:110px;max-width:220px;object-fit:contain;background:repeating-conic-gradient(#3a3c55 0 25%,#2a2c40 0 50%) 0 0/14px 14px;border-radius:8px;padding:4px";r.appendChild(im)}
  var b=el("button","b ghost sm",D[key]?"Change PNG":"Add PNG");b.onclick=async function(){var f=await pickFiles("image/png,image/webp");if(!f.length)return;try{var old=D[key];D[key]=await addMedia(f[0],"side",1600);changed();render();cleanup(old)}catch(e){toast(e.message)}};r.appendChild(b);
  if(D[key]){var d=el("button","b ghost sm","Remove");d.onclick=function(){var o=D[key];D[key]="";changed();render();cleanup(o)};r.appendChild(d)}p.appendChild(r);return p}
R.contact=function(P){var C=D.contact;var p=panel("Contact details");var c=el("div","cols");
  c.appendChild(field("Emails (one per line)",(C.emails||[]).join("\n"),function(v){C.emails=lines(v)},{area:true,rows:3}));
  c.appendChild(field("Phone numbers (one per line)",(C.phones||[]).join("\n"),function(v){C.phones=String(v).split("\n").map(function(x){return x.trim()}).filter(Boolean)},{area:true,rows:3}));p.appendChild(c);
  p.appendChild(field("Location",C.location,function(v){C.location=v}));P.appendChild(p);
  var s=panel("Social links","Link එක හිස්ව තිබ්බොත් ඒ icon එක site එකේ පේන්නේ නෑ.");var c2=el("div","cols");
  ["behance","youtube","instagram","linkedin","facebook","tiktok"].forEach(function(k){c2.appendChild(field(k.charAt(0).toUpperCase()+k.slice(1),C.socials[k],function(v){C.socials[k]=v.trim()},{type:"url",ph:"https://"}))});s.appendChild(c2);P.appendChild(s)
  var cs=el("div","cols");cs.appendChild(sideUploader("Left side character (PNG)","Contact එකේ වම් පැත්තට — background නැති mid shot PNG.","contactLeft"));cs.appendChild(sideUploader("Right side character (PNG)","Contact එකේ දකුණු පැත්තට — background නැති mid shot PNG.","contactRight"));P.appendChild(cs)};

/* ================= Academy ================= */
R.academy=function(P){var A=D.academy;if(!A){P.appendChild(el("div","empty","Academy data load karanna bari una."));return}A.courses=A.courses||[];
  var vp=panel("🎓 Isuru VFX Academy page","Main site එකෙන් වෙනම page එකක් (academy.html). Visible on කරනකන් කාටවත් පේන්නේ නෑ. දකුණු පැත්තේ preview එකේ ඔයාට විතරක් පේනවා.");
  var l=el("label","f");l.style.cssText="display:flex;gap:12px;align-items:center;font-size:16px";var cb=el("input");cb.type="checkbox";cb.checked=!!A.visible;cb.onchange=function(){A.visible=cb.checked;changed();render()};l.appendChild(cb);l.appendChild(document.createTextNode(A.visible?"✅ VISIBLE — site eke menu eke 'Academy' link eka penawa":"🔒 HIDDEN — hadala iwara wenakan hangala thiyenawa"));vp.appendChild(l);
  vp.appendChild(el("p","hint",A.visible?"Online danna Publish Isuru VFX click karanna.":"Iwara unama meka on karala, Publish Isuru VFX click karanna."));P.appendChild(vp);
  var vpn=panel("Venue logo (udama lokuwata)","Class එක තියෙන තැනේ logo එක — academy page එකේ උඩින්ම ලොකුවට. Dark background නිසා සුදු / light logo එකක් හොඳයි (PNG, background නැති).");var vr=el("div","row");
  var vsrc=A.venueLogo!=null?A.venueLogo:(window.ACADEMY_DEFAULTS||{}).venueLogo;if(vsrc){var vim=el("img");vim.src=window.SITE_REL+vsrc;vim.style.cssText="height:70px;max-width:280px;object-fit:contain;background:#2a2a2c;border-radius:8px;padding:8px";vr.appendChild(vim)}
  var vb=el("button","b ghost sm",vsrc?"Change venue logo":"Add venue logo");vb.onclick=async function(){var f=await pickFiles("image/png,image/webp,image/svg+xml");if(!f.length)return;try{A.venueLogo=await addMedia(f[0],"venue",1400,{keep:true});changed();render()}catch(e){toast(e.message)}};vr.appendChild(vb);
  if(vsrc){var vd=el("button","b ghost sm","Remove");vd.onclick=function(){A.venueLogo="";changed();render()};vr.appendChild(vd)}vpn.appendChild(vr);
  vpn.appendChild(field("Small text under logo",A.venueLabel!=null?A.venueLabel:(window.ACADEMY_DEFAULTS||{}).venueLabel,function(v){A.venueLabel=v},{ph:"Class venue"}));P.appendChild(vpn);
  var hvp=panel("Cover videos (udinma)","Projects වල තියෙන videos (MP4) academy page එකේ උඩින්ම cover එක විදිහට එකින් එක play වෙනවා. අලුත් project video එකක් දැම්මාම ඒකත් auto එනවා.");var hvl=el("label","f");hvl.style.cssText="display:flex;gap:10px;align-items:center";var hvc=el("input");hvc.type="checkbox";hvc.checked=A.heroVideos!==false;hvc.onchange=function(){A.heroVideos=hvc.checked;changed()};hvl.appendChild(hvc);hvl.appendChild(document.createTextNode("🎬 Play my project videos as the cover"));hvp.appendChild(hvl);P.appendChild(hvp);
  A.school=A.school||JSON.parse(JSON.stringify((window.ACADEMY_DEFAULTS||{}).school||{show:true}));var SC=A.school;
  var sp=panel("🏫 weirdo School section","ඔයාගේ 'Your teacher' එකට උඩින්. School එකේ විස්තරය සහ principal ගේ contact.");
  var sl2=el("label","f");sl2.style.cssText="display:flex;gap:10px;align-items:center";var sc2=el("input");sc2.type="checkbox";sc2.checked=SC.show!==false;sc2.onchange=function(){SC.show=sc2.checked;changed()};sl2.appendChild(sc2);sl2.appendChild(document.createTextNode("Show this section"));sp.appendChild(sl2);
  var sr=el("div","row");if(SC.photo){var sim=el("img");sim.src=window.SITE_REL+SC.photo;sim.style.cssText="height:110px;width:88px;object-fit:cover;border-radius:10px";sr.appendChild(sim)}var spb=el("button","b ghost sm",SC.photo?"Change photo":"Add photo");spb.onclick=async function(){var f=await pickFiles("image/*");if(!f.length)return;try{SC.photo=await addMedia(f[0],"school",1000);changed();render()}catch(e){toast(e.message)}};sr.appendChild(spb);sp.appendChild(sr);
  var sc3=el("div","cols");[["title","Section title"],["personName","Name"],["personRole","Role (e.g. Principal & Instructor)"],["phone","Phone"],["facebook","Facebook link"],["fbLabel","Facebook label"],["location","Location"]].forEach(function(f){sc3.appendChild(field(f[1],SC[f[0]],function(v){SC[f[0]]=v}))});sp.appendChild(sc3);
  sp.appendChild(field("About the school",SC.desc,function(v){SC.desc=v},{area:true,rows:3}));P.appendChild(sp);
  var tpon=A.teacherPhotoOn===true,tpp=el("div","panel acapanel"+(tpon?" on":"")),tptx=el("div","acatx2");tptx.appendChild(el("b",null,"👨\u200d🏫 \"Your teacher\" section (photo + විස්තර) — "+(tpon?"ON (page එකේ පේනවා)":"OFF (සම්පූර්ණයෙන්ම හැංගිලා)")));tptx.appendChild(el("span","si","Photo එකයි, name/bio/tools ටිකයි — section එක සම්පූර්ණයෙන්ම on/off කරන්න."));tpp.appendChild(tptx);
  var tpb=el("button","acasw"+(tpon?" on":""));tpb.setAttribute("aria-label","Teacher photo");tpb.appendChild(el("i"));tpb.onclick=function(){A.teacherPhotoOn=!tpon;changed();render()};tpp.appendChild(tpb);P.appendChild(tpp);
  var hp=panel("Page top (hero)");var c=el("div","cols");
  c.appendChild(field("Title",A.title,function(v){A.title=v},{hint:"'Academy' wachanaya rathu paatin penawa"}));c.appendChild(field("Big Sinhala headline (සිංහල)",A.siHead!=null?A.siHead:(window.ACADEMY_DEFAULTS||{}).siHead,function(v){A.siHead=v},{hint:"Loku akurin, gold-red paatin penawa. His thibboth penne naha."}));c.appendChild(field("Sinhala sub line (headline eka yatin)",A.siSub!=null?A.siSub:(window.ACADEMY_DEFAULTS||{}).siSub,function(v){A.siSub=v},{hint:"Podi akurin, Sinhala + English. 'Premium' saha 'අදම' wachana orange paatin penawa."}));c.appendChild(field("Tagline",A.tagline,function(v){A.tagline=v}));hp.appendChild(c);
  hp.appendChild(field("Intro text",A.intro,function(v){A.intro=v},{area:true,rows:3}));
  var c2=el("div","cols");c2.appendChild(field("Class location",A.location,function(v){A.location=v}));c2.appendChild(field("Class size (hero)",A.seats,function(v){A.seats=v},{ph:"Max 15 students per class"}));c2.appendChild(field("WhatsApp number (register)",A.whatsapp,function(v){A.whatsapp=v},{ph:"+94 77 ..."}));c2.appendChild(field("Academy email (academy page only)",A.email!=null?A.email:(window.ACADEMY_DEFAULTS||{}).email,function(v){A.email=v.trim()},{type:"email",hint:"Main site eke email eka meke penne naha."}));hp.appendChild(c2);P.appendChild(hp);
  var rp=panel("🧾 Registration form — fee & payment details","Academy page එකේ registration form එකේ පේන fee එක සහ ගෙවන්න ඕන bank / eZ Cash විස්තර. ළමයි form එක fill කරාම Studio එකේ 🧾 Registrations page එකට එනවා.");var c3=el("div","cols");
  c3.appendChild(field("Registration fee",A.regFee!=null?A.regFee:"Rs. 1,000",function(v){A.regFee=v},{ph:"Rs. 1,000"}));rp.appendChild(c3);
  rp.appendChild(field("Payment details (bank / eZ Cash)",A.payInfo,function(v){A.payInfo=v},{area:true,rows:5,ph:"Bank: ...\nAccount name: ...\nAccount no: ...\nBranch: ...",hint:"Meka his nam form eke 'ask on WhatsApp' kiyala penawa."}));P.appendChild(rp);
  A.courses.forEach(function(cs,ci){cs.lessons=cs.lessons||[];var cp=panel((ci+1)+". "+(cs.name||"Course"),"Course එකේ විස්තර සහ lesson plan එක.");var dl=el("button","b ghost sm","🗑 Remove this course");dl.style.cssText="float:right;margin-top:-34px";dl.onclick=function(){confirmBtn(dl,function(){A.courses.splice(ci,1);changed();render()})};cp.insertBefore(dl,cp.firstChild);
    var g=el("div","cols");[["name","Course name"],["level","Level label (Basic / Advanced)"],["type","Class type"],["duration","Duration (e.g. 20 days)"],["fee","Fee (optional, e.g. Rs. 25,000)"],["schedule","Schedule (optional, e.g. Saturdays 9am–1pm)"],["seats","Seats (e.g. Max 15 students)"]].forEach(function(f){g.appendChild(field(f[1],cs[f[0]],function(v){cs[f[0]]=v}))});cp.appendChild(g);
    var sl=el("label","f");sl.style.cssText="display:flex;gap:10px;align-items:center";var sc=el("input");sc.type="checkbox";sc.checked=!!cs.separate;sc.onchange=function(){cs.separate=sc.checked;changed()};sl.appendChild(sc);sl.appendChild(document.createTextNode("⭐ Show as a separate big section (not with the other course cards)"));cp.appendChild(sl);
    cp.appendChild(field("Tools (comma separated)",(cs.tools||[]).join(", "),function(v){cs.tools=v.split(",").map(function(x){return x.trim()}).filter(Boolean)},{hint:"Udaharanayak: ChatGPT, Veo 3. Logos 'Tool logos' kotase upload karanna."}));
    cp.appendChild(field("Short description",cs.desc,function(v){cs.desc=v},{area:true,rows:2}));cp.appendChild(field("Note (green box, e.g. tools / accounts)",cs.note,function(v){cs.note=v},{area:true,rows:2}));
    cp.appendChild(el("h3",null,"Lessons ("+cs.lessons.length+")"));
    cs.lessons.forEach(function(ls,li){var b=el("div","le"),hd=el("div","lh");hd.appendChild(el("span",null,"Lesson "+(li+1)));var rr=el("div","row");
      [["↑",function(){move(cs.lessons,li,-1)}],["↓",function(){move(cs.lessons,li,1)}],["✕",null]].forEach(function(o){var bt=el("button","ib",o[0]);bt.onclick=function(){if(o[1])return o[1]();confirmBtn(bt,function(){cs.lessons.splice(li,1);changed();render()})};rr.appendChild(bt)});hd.appendChild(rr);b.appendChild(hd);
      b.appendChild(field("Lesson title",ls.t,function(v){ls.t=v}));b.appendChild(field("What students learn",ls.d,function(v){ls.d=v},{area:true,rows:2}));cp.appendChild(b)});
    var ad=el("button","b ghost","＋ Add lesson");ad.onclick=function(){cs.lessons.push({t:"New lesson",d:""});changed();render()};cp.appendChild(ad);P.appendChild(cp)});
  var addc=el("button","b ghost","＋ Add another course");addc.onclick=function(){A.courses.push({id:"c"+Date.now(),name:"New course",level:"",type:"Physical class",duration:"",fee:"",schedule:"",seats:"",desc:"",note:"",lessons:[]});changed();render()};P.appendChild(addc);
  A.toolLogos=A.toolLogos||{};var names=[];A.courses.forEach(function(c){(c.tools||[]).forEach(function(n){if(names.indexOf(n)<0)names.push(n)})});
  var tl=panel("🧩 Tool logos","Tool එකේ official logo එක (PNG / SVG, කොටුවට ගැලපෙන square එකක් හොඳයි) එක පාරක් upload කරාම, ඒ tool එක තියෙන හැම course එකකම පේනවා. Logo නැත්නම් නම විතරක් පේනවා.");var tg=el("div","mg");
  names.forEach(function(n){var cell=el("div","le");cell.style.cssText="display:flex;align-items:center;gap:10px;margin:0";var lg=A.toolLogos[n];
    if(lg){var im=el("img");im.src=window.SITE_REL+lg;im.style.cssText="width:40px;height:40px;object-fit:contain;background:#fff;border-radius:8px;padding:3px";cell.appendChild(im)}else{var ph=el("div");ph.textContent=n.charAt(0);ph.style.cssText="width:40px;height:40px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:var(--ac);font-weight:700";cell.appendChild(ph)}
    var nb=el("div");nb.style.flex="1";nb.appendChild(el("b",null,n));var bs=el("div","row");bs.style.cssText="gap:6px;margin-top:4px";var ub=el("button","b ghost sm",lg?"Change":"Upload logo");ub.onclick=async function(){var f=await pickFiles("image/png,image/webp,image/svg+xml,image/jpeg");if(!f.length)return;try{A.toolLogos[n]=await addMedia(f[0],"tool",256,{keep:/svg/.test(f[0].type)});changed();render()}catch(e){toast(e.message)}};bs.appendChild(ub);
    if(lg){var rb2=el("button","b ghost sm","✕");rb2.onclick=function(){delete A.toolLogos[n];changed();render()};bs.appendChild(rb2)}nb.appendChild(bs);cell.appendChild(nb);tg.appendChild(cell)});
  if(!names.length)tg.appendChild(el("div","empty","Courses walata tools danna."));tl.appendChild(tg);P.appendChild(tl);
  var rs=panel("Reset");var rb=el("button","b ghost sm","↺ Reset Academy to default text");rb.onclick=function(){confirmBtn(rb,function(){var vis=A.visible;D.academy=JSON.parse(JSON.stringify(window.ACADEMY_DEFAULTS));D.academy.visible=vis;changed();render()})};rs.appendChild(rb);P.appendChild(rs)};

/* ---------- Master Legend page (founder.html): cover, video, 4 posters ---------- */
R.peek=function(P){
  var DF=window.PEEK_DEFAULTS;if(!DF){P.appendChild(el("div","empty","Data load karanna bari una."));return}
  D.peek=D.peek||{};var K=D.peek;K.off=K.off||{};K.gone=K.gone||{};
  function sw(title,sub,on,fn){var p=el("div","panel acapanel"+(on?" on":"")),t=el("div","acatx2");t.appendChild(el("b",null,title));t.appendChild(el("span","si",sub));p.appendChild(t);
    var b=el("button","acasw"+(on?" on":""));b.setAttribute("aria-label",title);b.appendChild(el("i"));b.onclick=function(){fn(!on);changed();render()};p.appendChild(b);return p}
  var all=K.on!=null?!!K.on:!!DF.on;
  P.appendChild(sw("👹 එබෙන Characters — "+(all?"ON":"OFF"),"Home page එක scroll කරද්දී දෙපැත්තෙන් එබිලා බලනවා (එක පාරකට එක්කෙනයි).",all,function(v){K.on=v}));
  var gone=[];
  DF.items.forEach(function(c){
    if(K.gone[c.id]){gone.push(c);return}
    var on=!K.off[c.id],row=sw(c.name+" — "+(on?"ON":"OFF"),"",on,function(v){if(v)delete K.off[c.id];else K.off[c.id]=true});
    var im=el("img");im.src=window.SITE_REL+"assets/peek/"+c.id+".jpg";im.alt=c.name;im.style.cssText="width:64px;height:auto;max-height:100px;object-fit:contain;border-radius:8px;flex:none";row.insertBefore(im,row.firstChild);
    var del=el("button","b","🗑 Delete");del.style.flex="none";del.onclick=function(){confirmBtn(del,function(){K.gone[c.id]=true;changed();render()})};row.appendChild(del);P.appendChild(row)});
  if(gone.length){var g=panel("🗑 Delete කරපු ඒවා","Site එකේ පේන්නේ නෑ. ආයෙ ඕනේ නම් ආපහු ගන්න.");
    gone.forEach(function(c){var b=el("button","b","↩ "+c.name+" ආපහු ගන්න");b.style.margin="6px 8px 0 0";b.onclick=function(){delete K.gone[c.id];changed();render()};g.appendChild(b)});P.appendChild(g)}
};

R.founder=function(P){if(!D.academy){P.appendChild(el("div","empty","Data load karanna bari una."));return}founderPanel(P,D.academy)};
var FND_DEF={cover:"assets/founder-cover.webp",video:"media/founder-weirdo.mp4",videoPoster:"media/founder-weirdo.jpg",posters:["media/founder-poster1.webp","media/founder-poster2.webp","media/founder-poster3.webp","media/founder-poster4.webp"]};
function founderPanel(P,A){var F=A.founder||{};
  function val(k){return F[k]!=null?F[k]:FND_DEF[k]}
  function posters(){return FND_DEF.posters.map(function(d,i){return F.posters&&F.posters[i]!=null?F.posters[i]:d})}
  function dropOld(old){if(old&&old!==FND_DEF.video&&old!==FND_DEF.videoPoster&&FND_DEF.posters.indexOf(old)<0)cleanup(old)}
  function set(k,v){var old=val(k);A.founder=F;F[k]=v;if(k==="video"){var op=val("videoPoster");F.videoPoster="";dropOld(op)}changed();render();dropOld(old)}
  function setPoster(i,v){var a=posters(),old=a[i];a[i]=v;A.founder=F;F.posters=a;changed();render();dropOld(old)}
  function swap(i,j){var a=posters(),t=a[i];a[i]=a[j];a[j]=t;A.founder=F;F.posters=a;changed();render()}
  function card(title,src,accept,max,prefix,done,extra){var c=el("div","le");c.style.cssText="margin:0;display:flex;flex-direction:column;gap:8px";c.appendChild(el("b",null,title));
    if(src){var m=el(isVid(src)?"video":"img");m.src=window.SITE_REL+src+(isVid(src)?"#t=0.5":"");if(isVid(src)){m.muted=true;m.controls=true;m.preload="metadata"}m.style.cssText="width:100%;height:170px;object-fit:contain;background:#1c1c1e;border-radius:8px";c.appendChild(m)}
    else c.appendChild(el("div","empty","Nathi (page eke penne naha)"));
    var r=el("div","row");r.style.gap="6px";var u=el("button","b ghost sm",src?"Change":"Add");u.onclick=async function(){var f=await pickFiles(accept);if(!f.length)return;u.disabled=true;u.textContent="Uploading…";try{done(await addMedia(f[0],prefix,max))}catch(e){toast(e.message,6000);render()}};r.appendChild(u);
    if(src){var x=el("button","b ghost sm","Remove");x.onclick=function(){confirmBtn(x,function(){done("")})};r.appendChild(x)}
    (extra||[]).forEach(function(o){var bt=el("button","ib",o[0]);bt.onclick=o[1];r.appendChild(bt)});c.appendChild(r);return c}
  var p=panel("⭐ Master Legend page — cover, video, posters","founder.html page එකේ cover image, video සහ posters 4 මෙතනින් මාරු කරන්න. නම, photo, contact වෙනස් කරන්නේ 🎓 Academy page එකේ School section එකෙන්.");
  var g=el("div","mg");
  g.appendChild(card("Cover image",val("cover"),"image/*",2000,"founder-cover",function(v){set("cover",v)}));
  g.appendChild(card("Video (MP4)",val("video"),"video/mp4,video/webm",0,"founder-video",function(v){set("video",v)}));
  posters().forEach(function(src,i){var mv=[];if(i>0)mv.push(["←",function(){swap(i,i-1)}]);if(i<3)mv.push(["→",function(){swap(i,i+1)}]);g.appendChild(card("Poster "+(i+1),src,"image/*",1200,"founder-poster",function(v){setPoster(i,v)},mv))});
  p.appendChild(g);
  function txt(k,label,def){p.appendChild(field(label,F[k]!=null?F[k]:def,function(v){A.founder=F;F[k]=v}))}
  txt("slogan","Cover එකට යටින් පේන සිංහල වැකිය (හිස් කළොත් පේන්නේ නෑ)","VFX ලොව හඬකාරයෙක් නොව වැඩකාරයෙක් වෙන්න, ඔබත් අදම Weirdo Academy එකට එන්න");
  txt("phones","Phone numbers (logo එක යටින්, comma වලින් වෙන් කරන්න)","+94 77 9888 113, +94 74 0302 202");txt("address","Address","274C, Highlevel Road, Kottawa.");
  p.appendChild(el("p","hint","Video එක 25MB ට අඩු වෙන්න ඕන. Poster 1,2 වම් පැත්තේ, 3,4 දකුණු පැත්තේ පේනවා."));P.appendChild(p)}

/* ================= VFX Lord (team page) ================= */
R.vfxlord=function(P){D.vfxlord=D.vfxlord||(window.VFXLORD_DEFAULTS?JSON.parse(JSON.stringify(window.VFXLORD_DEFAULTS)):{visible:false,members:[]});var V=D.vfxlord,on=!!V.visible;
  var tp=el("div","panel acapanel"+(on?" on":""));var tx=el("div","acatx2");
  tx.appendChild(el("b",null,"🧩 VFX Lord team page — "+(on?"ON (website eke penawa)":"OFF (hide karala)")));
  tx.appendChild(el("span","si",on?"Off kalama me page eka kawrutath penne naha (URL eka type karath coming-soon pennanawa).":"On kalama VFX Lord page eka link ekak dunnoth kawrutath balanna puluwan. Site eke main menu ekakata danne naha."));
  tp.appendChild(tx);
  var tb=el("button","acasw"+(on?" on":""));tb.setAttribute("aria-label","VFX Lord");tb.appendChild(el("i"));
  tb.onclick=function(){V.visible=!on;changed();render()};tp.appendChild(tb);P.appendChild(tp);

  var pv=el("div","row");pv.style.margin="2px 0 18px";var pvb=el("a","b ghost sm","\ud83d\udc41 Preview page");pvb.href=window.SITE_REL+"vfxlord.html?preview=1";pvb.target="_blank";pv.appendChild(pvb);P.appendChild(pv);

  var mp=panel("Team members (6)","Photo nathnam placeholder ekak penawa. Name eka his thibboth 'Position open' kiyala page eke penawa. Card eka click kalama penena 'profile' eka — tagline, location, about, experience — methanin edit karanna.");
  (V.members||[]).forEach(function(m){
    m.tagline=m.tagline||"";m.location=m.location||"";m.about=m.about||"";m.experience=m.experience||[];
    var b=el("div","le");
    var hd=el("div","lh");hd.appendChild(el("span",null,"#"+m.id+" \u2014 "+m.role));b.appendChild(hd);
    var row=el("div","cols");row.appendChild(field("Name (his thibboth 'Position open' penawa)",m.name,function(v){m.name=v}));b.appendChild(row);
    var pr=el("div","row");pr.style.cssText="margin-top:8px;align-items:center;gap:10px";
    if(m.photo){var im=el("img");im.src=mediaUrl(m.photo);im.style.cssText="width:56px;height:56px;object-fit:cover;border-radius:50%"}else{var im=el("div");im.style.cssText="width:56px;height:56px;border-radius:50%;background:#1d2733;display:flex;align-items:center;justify-content:center;color:#35e6c9;font-weight:700";im.textContent=(m.name||"?").charAt(0).toUpperCase()}
    pr.appendChild(im);
    var pb=el("button","b ghost sm",m.photo?"Change photo":"Add photo");
    pb.onclick=async function(){var f=await pickFiles("image/*");if(!f.length)return;try{var old=m.photo;m.photo=await addMedia(f[0],"vfxlord",800);changed();render();cleanup(old)}catch(e){toast(e.message)}};
    pr.appendChild(pb);
    if(m.photo){var pd=el("button","b ghost sm","Remove");pd.onclick=function(){var o=m.photo;m.photo="";changed();render();cleanup(o)};pr.appendChild(pd)}
    b.appendChild(pr);
    if(m.name){
      var pf=el("div","cols");pf.style.marginTop="10px";
      pf.appendChild(field("Tagline / job titles (ex: Cinematographer | Filmmaker)",m.tagline,function(v){m.tagline=v}));
      pf.appendChild(field("Location",m.location,function(v){m.location=v}));
      b.appendChild(pf);
      b.appendChild(field("About (short bio)",m.about,function(v){m.about=v},{area:true,rows:2}));
      var exh=el("div","lh");exh.style.marginTop="12px";exh.appendChild(el("span",null,"Experience"));b.appendChild(exh);
      m.experience.forEach(function(x,xi){
        var xb=el("div","le");xb.style.cssText="background:rgba(255,255,255,.03);margin-top:6px";
        var xhd=el("div","lh");var xc=el("div","row");
        [["↑",function(){move(m.experience,xi,-1)}],["↓",function(){move(m.experience,xi,1)}],["✕",null]].forEach(function(o){var bt=el("button","ib",o[0]);bt.onclick=function(){if(o[1])return o[1]();confirmBtn(bt,function(){m.experience.splice(xi,1);changed();render()})};xc.appendChild(bt)});
        xhd.appendChild(el("span",null,"#"+(xi+1)));xhd.appendChild(xc);xb.appendChild(xhd);
        var xcols=el("div","cols");
        xcols.appendChild(field("Role",x.role,function(v){x.role=v}));
        xcols.appendChild(field("Company",x.company,function(v){x.company=v}));
        xcols.appendChild(field("Period (ex: 2023 \u2013 Present)",x.period,function(v){x.period=v}));
        xb.appendChild(xcols);b.appendChild(xb)
      });
      var xad=el("button","b ghost sm","\uff0b Add experience");xad.style.marginTop="8px";
      xad.onclick=function(){m.experience.unshift({role:"",company:"",period:""});changed();render()};
      b.appendChild(xad);
    }
    mp.appendChild(b)
  });
  P.appendChild(mp)};

/* ================= AI Studio ================= */
function claudePrompt(task){return "Mage \"Isuru VFX\" portfolio website eka mage computer eke \"E:\\Claude web\\website\" folder eke thiyenawa (index.html, assets/style.css, assets/site.js, data.js — content okkoma data.js eke). Website eka manage karanna \"E:\\Claude web\\studio\" eke Isuru VFX Studio software eka thiyenawa.\n\nMata karanna one wenasa:\n"+task+"\n\nPrashna thiyenawa nam Sinhala akuren ahanna. Mama Singlish walin uththara dennam.";}
R.ai=function(P){var keys=LS.get("keys",{});
  var cp=panel("Claude — change the website","ඔයාට ඕන වෙනස Singlish වලින් ලියන්න. Claude open වෙලා ඒක කරන්න උදව් කරනවා.");
  var ta=el("textarea");ta.rows=4;ta.placeholder="Example: Contact section eke WhatsApp button ekak danna";ta.value=LS.get("claudeDraft","");ta.oninput=function(){LS.set("claudeDraft",ta.value)};cp.appendChild(ta);
  var r=el("div","row");r.style.marginTop="12px";
  var ob=el("button","b","💬 Open Claude with this");ob.onclick=async function(){var t=claudePrompt(ta.value||"(wenasa liyanna)");try{await navigator.clipboard.writeText(t)}catch(e){}window.open("https://claude.ai/new?q="+encodeURIComponent(t),"_blank");toast("Claude open una. Prompt eka copy wela thiyenne — one nam Ctrl+V karanna.",5000)};r.appendChild(ob);
  var cb=el("button","b ghost","📋 Copy prompt");cb.onclick=async function(){try{await navigator.clipboard.writeText(claudePrompt(ta.value));toast("Copied ✓")}catch(e){toast("Copy bari una")}};r.appendChild(cb);
  var ab=el("button","b dark","⚡ Let Claude edit directly (API)");ab.onclick=function(){claudeDirect(ta.value)};if(!keys.claude){ab.disabled=true;ab.title="Settings eke Claude API key eka danna"}r.appendChild(ab);cp.appendChild(r);
  cp.appendChild(h('<p class="hint" style="margin-top:14px">💡 <b>Hondama widiha:</b> Claude desktop app eke chat ekak patan aran, <b>+ → Add folder</b> walin <code>E:\\Claude web</code> folder eka add karanna. Ethakota Claude ta files kelinma wenas karanna puluwan. "Let Claude edit directly" button eka wada karanne Settings eke Claude API key ekak dammoth witharai.</p>'));P.appendChild(cp);
  var gp=panel("ChatGPT — images & text","ChatGPT එකෙන් images හදලා, Download කරලා, Gallery / Character Sheets වලට drag කරන්න.");
  var g2=el("textarea");g2.rows=4;g2.placeholder="Example: Cinematic poster of Lord Katharagama descending from golden clouds, 16:9";g2.value=LS.get("gptDraft","");g2.oninput=function(){LS.set("gptDraft",g2.value)};gp.appendChild(g2);
  var r2=el("div","row");r2.style.marginTop="12px";
  var o2=el("button","b","🎨 Open ChatGPT with this");o2.onclick=async function(){try{await navigator.clipboard.writeText(g2.value)}catch(e){}window.open("https://chatgpt.com/?q="+encodeURIComponent(g2.value),"_blank");toast("ChatGPT open una. Prompt eka copy wela thiyenne.",4000)};r2.appendChild(o2);
  var gi=el("button","b dark","🖼 Generate image here (API)");gi.onclick=function(){gptImage(g2.value)};var gt=el("button","b dark","✍ Write text here (API)");gt.onclick=function(){gptText(g2.value)};if(!keys.openai){gi.disabled=gt.disabled=true;gi.title=gt.title="Settings eke OpenAI API key eka danna"}r2.appendChild(gi);r2.appendChild(gt);gp.appendChild(r2);
  var out=el("div");out.id="aiOut";gp.appendChild(out);P.appendChild(gp);
  if(!keys.claude||!keys.openai)P.appendChild(h('<div class="panel"><h3>API keys gana</h3><p class="hint">Danata buttons walin Claude.ai saha ChatGPT.com open wenawa (oyage subscriptions walin). Passe kawadahari <b>API key</b> ekak gaththoth (<code>console.anthropic.com</code> / <code>platform.openai.com</code>), Settings eke dammama software eka athulema images generate karanna saha site eka wenas karanna puluwan.</p></div>'))};

async function gptImage(prompt){var k=LS.get("keys",{}).openai,cfg=LS.get("cfg",{});if(!prompt.trim())return toast("Prompt eka liyanna");var o=$("#aiOut");o.innerHTML='<p class="hint">Generating image… (30–60s)</p>';
  try{var r=await fetch("https://api.openai.com/v1/images/generations",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+k},body:JSON.stringify({model:cfg.imgModel||"gpt-image-1",prompt:prompt,size:cfg.imgSize||"1536x1024",n:1})});var j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||r.status);
    var b64=j.data[0].b64_json,bin=atob(b64),u8=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);var blob=new Blob([u8],{type:"image/png"}),url=URL.createObjectURL(blob);
    o.innerHTML="";var im=el("img","genimg");im.src=url;o.appendChild(im);var r2=el("div","row");
    [["＋ Gallery",function(f){return addMedia(f,"gal",2000).then(function(s){D.gallery.push({src:s,title:""})})}],["＋ Character sheets",function(f){return addMedia(f,"char",2400).then(function(s){D.characters.push(s)})}],["＋ Cover slideshow",function(f){return addMedia(f,"cover",2400).then(function(s){D.covers.push({src:s,type:"image"})})}],["💾 Save to Downloads folder",null]].forEach(function(a){var b=el("button","b ghost sm",a[0]);b.onclick=async function(){var f=new File([blob],"chatgpt-"+stamp()+".png",{type:"image/png"});if(!a[1]){var l=el("a");l.href=url;l.download=f.name;l.click();return}await a[1](f);changed();toast("✓ Added");b.disabled=true};r2.appendChild(b)});o.appendChild(r2)}
  catch(e){o.innerHTML='<p class="hint" style="color:var(--ac)">Error: '+esc(e.message)+"</p>"}}
async function gptText(prompt){var k=LS.get("keys",{}).openai,cfg=LS.get("cfg",{});if(!prompt.trim())return toast("Prompt eka liyanna");var o=$("#aiOut");o.innerHTML='<p class="hint">Writing…</p>';
  try{var r=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+k},body:JSON.stringify({model:cfg.txtModel||"gpt-4o-mini",messages:[{role:"system",content:"You write short, polished English copy for the portfolio website of Isuru Sampath (Isuru VFX), a Sri Lankan VFX, 3D and AI artist focused on mythological and cultural storytelling. The user may write in Singlish (Sinhala in Latin letters); answer with the final website text only."},{role:"user",content:prompt}]})});var j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||r.status);
    var t=j.choices[0].message.content;o.innerHTML="";var d=el("div","out",t);d.style.marginTop="14px";o.appendChild(d);var b=el("button","b ghost sm","📋 Copy text");b.style.marginTop="10px";b.onclick=function(){navigator.clipboard.writeText(t);toast("Copied ✓")};o.appendChild(b)}
  catch(e){o.innerHTML='<p class="hint" style="color:var(--ac)">Error: '+esc(e.message)+"</p>"}}
async function claudeDirect(task){var k=LS.get("keys",{}).claude,cfg=LS.get("cfg",{});if(!task.trim())return toast("Wenasa liyanna");
  var files=["index.html","assets/style.css","assets/site.js","data.js"],cont="";for(var i=0;i<files.length;i++){cont+="\n\n=== FILE: "+files[i]+" ===\n"+(await readText("website/"+files[i]))}
  modal('<h3>Claude is working…</h3><p class="hint">Wenasa hadanawa. Podi welawak yai (30s–2min).</p><div class="prog"><i style="width:60%"></i></div>');
  var sys="You edit a static portfolio website for Isuru Sampath (Isuru VFX). Files are given below. Content lives in data.js as `window.SITE = {JSON};` and is also edited by a desktop app, so keep data.js as valid JSON in that exact form and keep every existing field. Keep all existing features working (watermark, download protection, character sheet rows, gallery, project viewer, cover slideshow with videos, snow). The user writes in Singlish (Sinhala in Latin letters) or English. Reply with ONLY one JSON object, no markdown: {\"message\":\"short summary of what you changed, in simple Singlish\",\"files\":{\"<path>\":\"<full new file content>\"}}. Include only files you changed, with their complete new content. If the request is unclear, return {\"message\":\"<your question in Sinhala script>\",\"files\":{}}.";
  try{var r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":k,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:cfg.claudeModel||"claude-sonnet-5-5",max_tokens:24000,system:sys,messages:[{role:"user",content:"Change request: "+task+"\n\nCurrent files:"+cont}]})});
    var j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||r.status);
    var txt=j.content.map(function(c){return c.text||""}).join(""),s=txt.indexOf("{"),e=txt.lastIndexOf("}");var res=JSON.parse(txt.slice(s,e+1));
    var names=Object.keys(res.files||{}).filter(function(n){return files.indexOf(n)>=0});
    var m=modal('<h3>Claude says</h3><div class="out"></div><p class="hint" style="margin-top:12px">'+(names.length?"Changed files: <b>"+esc(names.join(", "))+"</b>":"No files changed.")+'</p><div class="row" style="margin-top:14px"></div>');$(".out",m).textContent=res.message||"";
    var rw=$(".row",m);if(names.length){var ap=el("button","b","✓ Apply changes");ap.onclick=async function(){if(res.files["data.js"]){try{JSON.parse(res.files["data.js"].replace(/^[\s\S]*?window\.SITE\s*=\s*/,"").replace(/;\s*$/,""))}catch(er){toast("data.js eka waradi. Apply kale naha.",5000);return}}
        var st=stamp();for(var n=0;n<names.length;n++){try{await writeFile("backups/ai-"+st+"/"+names[n],await readText("website/"+names[n]))}catch(er){}await writeFile("website/"+names[n],res.files[names[n]])}
        if(res.files["data.js"])await loadData();closeModal();render();lvReload();toast("✓ Changes applied. Backup: backups/ai-"+st,5000)};rw.appendChild(ap)}
    var cl=el("button","b ghost","Close");cl.onclick=closeModal;rw.appendChild(cl)}
  catch(e){modal('<h3>Error</h3><p class="hint">'+esc(e.message)+'</p><button class="b ghost" onclick="closeModal()">Close</button>')}}

/* ================= Publish ================= */
async function zipWebsite(prog){var zip=new JSZip();var list=[];
  async function walk(dir,pre){for await(var ent of dir.values()){if(ent.kind==="directory")await walk(ent,pre+ent.name+"/");else list.push([pre+ent.name,ent])}}
  await walk(await dirOf("website"),"");
  for(var i=0;i<list.length;i++){if(prog)prog(i,list.length);zip.file(list[i][0],await list[i][1].getFile())}
  return zip.generateAsync({type:"blob",compression:"STORE"})}
R.publish=function(P){var cfg=LS.get("cfg",{});
  var a=panel("1. Website folder eka (offline)","ඔයාගේ site එක සම්පූර්ණයෙන්ම තියෙන්නේ E:\\Claude web\\website folder එකේ. Internet නැතුවත් index.html open කරලා බලන්න පුළුවන්.");
  var r=el("div","row");var pv=el("button","b ghost","👁 Preview");pv.onclick=function(){$("#previewBtn").click()};r.appendChild(pv);
  var zb=el("button","b ghost","📦 Make ZIP (exports folder)");zb.onclick=async function(){if(dirty)await save();modal('<h3>Making ZIP…</h3><p id="upm" class="hint"></p><div class="prog"><i id="upp"></i></div>');try{var b=await zipWebsite(function(i,n){$("#upp").style.width=(i/n*100)+"%";$("#upm").textContent=i+" / "+n});var nm="exports/isuru-vfx-website-"+stamp()+".zip";await writeFile(nm,b);closeModal();toast("✓ Saved: Claude web\\"+nm.replace("/","\\"),6000)}catch(e){closeModal();toast("Error: "+e.message,6000)}};r.appendChild(zb);a.appendChild(r);P.appendChild(a);
  var n=panel("2. Netlify ekata one-click publish (FREE)","Netlify කියන්නේ නොමිලේ site එක online දාන්න පුළුවන් තැනක්. ඔයාගේ domain එකත් ඒකට සම්බන්ධ කරන්න පුළුවන්.");
  n.appendChild(h('<ol class="steps hint"><li><b>app.netlify.com</b> eke free account ekak hadanna.</li><li>Palaweni parata: <b>Sites → Add new site → Deploy manually</b> walata, me software eken haduwa ZIP eka (hari <code>website</code> folder eka) drag karanna. Site eka hadenawa (e.g. <code>isuruvfx.netlify.app</code>).</li><li><b>User settings → Applications → Personal access tokens → New access token</b> eken token ekak hadala pahala danna.</li><li>Site eke nama (e.g. <code>isuruvfx.netlify.app</code>) pahala danna.</li><li>Ita passe hama welema <b>🚀 Publish now</b> click kalama site eka update wenawa.</li><li>Own domain eka (isuruvfx.com): <b>🌐 Domain &amp; Backup</b> page eka balanna.</li></ol>'));
  var c=el("div","cols");c.appendChild(field("Netlify access token",cfg.nlToken,function(v){cfg.nlToken=v.trim();LS.set("cfg",cfg)},{type:"password"}));c.appendChild(field("Site name / ID",cfg.nlSite,function(v){cfg.nlSite=v.trim();LS.set("cfg",cfg)},{ph:"isuruvfx.netlify.app"}));n.appendChild(c);
  var pb=el("button","b","🚀 Publish now");pb.onclick=async function(){cfg=LS.get("cfg",{});if(!cfg.nlToken||!cfg.nlSite)return toast("Token eka saha site name eka danna");if(dirty)await save();modal('<h3>Publishing…</h3><p id="upm" class="hint">Preparing files</p><div class="prog"><i id="upp"></i></div>');
    try{var b=await zipWebsite(function(i,n2){$("#upp").style.width=(i/n2*60)+"%"});$("#upm").textContent="Uploading to Netlify…";$("#upp").style.width="80%";
      var res=await fetch("https://api.netlify.com/api/v1/sites/"+encodeURIComponent(cfg.nlSite)+"/deploys",{method:"POST",headers:{"Content-Type":"application/zip",Authorization:"Bearer "+cfg.nlToken},body:b});var j=await res.json().catch(function(){return{}});if(!res.ok)throw new Error(j.message||("HTTP "+res.status));
      LS.set("lastPublish",new Date().toISOString());closeModal();modal('<h3>🎉 Published!</h3><p>Site eka online update una.</p><p><a class="b" target="_blank" href="'+esc(j.ssl_url||j.deploy_ssl_url||("https://"+cfg.nlSite))+'">Open live site</a> <button class="b ghost" onclick="closeModal()">Close</button></p>')}
    catch(e){closeModal();var net=/fetch|network|Load failed/i.test(e.message);modal('<h3>'+(net?'Netlify eka browser eken block karanawa':'Publish failed')+'</h3>'+(net?'<p>Kamak naha! Publish karanna <b>desktop eke "Publish Isuru VFX"</b> icon eka (nathnam <code>E:\\Claude web</code> folder eke <b>Publish Website to Netlify.bat</b>) double-click karanna.</p><p class="hint">Palaweni parata eka token eka saha site name eka ahanawa. Ilanga parawala kelinma publish wenawa.</p>':'<p class="hint">'+esc(e.message)+'</p><p class="hint">Token eka saha site name eka check karanna. Nathnam desktop eke "Publish Isuru VFX" icon eka use karanna.</p>')+'<button class="b ghost" onclick="closeModal()">Close</button>')}};
  n.appendChild(pb);n.appendChild(h('<p class="hint" style="margin-top:12px">💡 Publish now wada nathnam: desktop eke <b>"Publish Isuru VFX"</b> icon eka double-click karanna (nathnam <code>Publish Website to Netlify.bat</code>). Eka Windows eken kelinma publish karanawa.</p>'));var lp=LS.get("lastPublish",null);if(lp)n.appendChild(el("p","hint","Last published: "+new Date(lp).toLocaleString()));P.appendChild(n);
  var t3=panel("3. Domain, 2nd hosting & backup","isuruvfx.com domain එක, ලංකාවේ hosting එකක් (cPanel/FTP) සහ backups — ඔක්කොම 🌐 Domain & Backup page එකේ.");var gb=el("button","b ghost","🌐 Open Domain & Backup");gb.onclick=function(){go("host")};t3.appendChild(gb);P.appendChild(t3)};

/* ================= Settings ================= */
R.settings=function(P){var S=D.settings;
  (function(){var mp=panel("🎬 Scroll animations (GSAP)","Hero parallax · headings akuren akura · characters float");var l=el("label","hwchk");l.style.fontSize="15px";l.innerHTML='<input type="checkbox"'+(S.motion===false?"":" checked")+'> Website eke scroll animations on';l.querySelector("input").onchange=function(e){S.motion=e.target.checked;changed();toast(e.target.checked?"Animations ON — 🌐 Update website karanna":"Animations OFF — 🌐 Update website karanna",5000)};mp.appendChild(l);P.appendChild(mp)})();
  var w=panel("Website options");
  [["snow","❄ Christmas snow"],["fireworks","🎆 New Year fireworks"],["watermark","🔒 ISURU VFX watermark on images"],["protect","🛡 Block right-click / download"]].forEach(function(o){var l=el("label","f");l.style.cssText="display:flex;gap:10px;align-items:center";var c=el("input");c.type="checkbox";c.checked=S[o[0]]!==false;c.onchange=function(){S[o[0]]=c.checked;changed()};l.appendChild(c);l.appendChild(document.createTextNode(o[1]));w.appendChild(l)});
  w.appendChild(field("Snow until (date)",S.snowUntil,function(v){S.snowUntil=v},{type:"date"}));w.appendChild(field("Fireworks from (date)",S.fireworksFrom||"2026-12-31",function(v){S.fireworksFrom=v},{type:"date"}));w.appendChild(field("Fireworks until (date)",S.fireworksUntil||"2027-01-07",function(v){S.fireworksUntil=v},{type:"date"}));P.appendChild(w);
  var keys=LS.get("keys",{}),cfg=LS.get("cfg",{});
  var k=panel("AI connections (optional)","API keys මේ computer එකේ විතරයි save වෙන්නේ. Website එකට යන්නේ නෑ.");var c=el("div","cols");
  c.appendChild(field("Claude API key (console.anthropic.com)",keys.claude,function(v){keys.claude=v.trim();LS.set("keys",keys)},{type:"password",ph:"sk-ant-…"}));
  c.appendChild(field("OpenAI API key (platform.openai.com)",keys.openai,function(v){keys.openai=v.trim();LS.set("keys",keys)},{type:"password",ph:"sk-…"}));
  c.appendChild(field("Claude model",cfg.claudeModel||"claude-sonnet-5-5",function(v){cfg.claudeModel=v.trim();LS.set("cfg",cfg)}));
  c.appendChild(field("ChatGPT image model",cfg.imgModel||"gpt-image-1",function(v){cfg.imgModel=v.trim();LS.set("cfg",cfg)}));
  c.appendChild(field("ChatGPT text model",cfg.txtModel||"gpt-4o-mini",function(v){cfg.txtModel=v.trim();LS.set("cfg",cfg)}));
  k.appendChild(c);k.appendChild(el("p","hint","(Me fields walata type karana dewal save wenna 'Saved' pill eka penne naha — eka kelinma save wenawa.)"));P.appendChild(k);
  var im=panel("Import from old Claude website","පරණ site එකේ 'Download backup' ZIP එක මෙතනට දාන්න. Covers, character sheets, photo, logo, font ඔක්කොම එනවා.");
  im.appendChild(dropZone("Old site backup ZIP (isuru-vfx-backup.zip)",function(fs){importOld(fs[0])},".zip,application/zip",false));P.appendChild(im);
  var f=panel("Folder");f.appendChild(el("p","hint","Connected folder: "+(root?root.name:"—")+". Backups save wenne: Claude web\\backups"));var ch=el("button","b ghost sm","Change folder");ch.onclick=async function(){try{var hd=await window.showDirectoryPicker({id:"claudeweb",mode:"readwrite"});await useRoot(hd)}catch(e){}};f.appendChild(ch);P.appendChild(f)};

async function importOld(file){if(!file)return;modal('<h3>Importing old site…</h3><p id="upm" class="hint"></p><div class="prog"><i id="upp"></i></div>');
  try{var z=await JSZip.loadAsync(file),meta=JSON.parse(await z.file("backup.json").async("string")),files=meta.files||{};
    var map={},ids=Object.keys(files),n=0;
    async function get(id,prefix){if(!id||!files[id])return "";if(map[id])return map[id];var zf=z.file(files[id].name);if(!zf)return "";var b=await zf.async("blob");var f=new File([b],files[id].name,{type:files[id].type||""});n++;$("#upm").textContent=n+" / "+ids.length;$("#upp").style.width=(n/ids.length*100)+"%";
      if(prefix==="font"){await writeFile("website/assets/namefont.otf",f);return map[id]="font"}var p="media/"+prefix+"-"+id.slice(0,10)+"."+(files[id].name.split(".").pop());await writeFile("website/"+p,f);return map[id]=p}
    var s=meta.site||{};
    for(var i=0;i<(s.covers||[]).length;i++){var p=await get(s.covers[i],"cover");if(p&&!D.covers.some(function(c){return c.src===p}))D.covers.push({src:p,type:"image"})}
    for(i=0;i<(s.chars||[]).length;i++){p=await get(s.chars[i],"char");if(p&&D.characters.indexOf(p)<0)D.characters.push(p)}
    if(s.portrait){p=await get(s.portrait,"photo");if(p)D.about.photo=p}
    if(meta.logo){p=await get(meta.logo,"logo");if(p)D.brand.logo=p}
    if(meta.font)await get(meta.font,"font");
    for(var j=0;j<(meta.projects||[]).length;j++){var op=meta.projects[j],np={id:"p"+Date.now()+j,name:op.name||"Project",date:op.date||"",desc:"",thumb:"",items:[]};np.thumb=await get(op.thumb,"thumb");for(var q=0;q<(op.items||[]).length;q++){var it=op.items[q],sp=await get(it.assetId,"proj");if(sp)np.items.push({src:sp,kind:it.kind||"Image"})}D.projects.push(np)}
    closeModal();changed();render();toast("✓ Import done! "+n+" files",5000)}
  catch(e){closeModal();toast("Import failed: "+e.message,7000)}}

/* ================= Live preview (right side) ================= */
var LV={mode:LS.get("lvMode","desk"),hidden:LS.get("lvHidden",false),hash:"",ready:false};
var PAGE_FILE={founder:"founder.html",photos:"photography.html",graphics:"graphics.html",vfx:"vfx.html",fineart:"fineart.html",academy:"academy.html",reg:"academy.html",about:"about.html",exp:"about.html"};var PAGE_HASH={explore:"explore",reg:"register",services:"services",covers:"hero",strip:"hero",projects:"work",chars:"characters",gallery:"gallery",about:"about",exp:"experience",contact:"contact"};
function lvFit(){var st=$("#lvStage"),f=$("#lvFrame");if(!st||LV.hidden)return;var W=st.clientWidth,H=st.clientHeight,fw,fh,s;if(!W||!H)return;st.classList.toggle("mob",LV.mode==="mob");
  if(LV.mode==="mob"){fw=390;fh=844;s=Math.min((W-50)/fw,(H-50)/fh,1);f.style.width=fw+"px";f.style.height=fh+"px";f.style.transform="scale("+s+")";f.style.left=Math.round((W-fw*s)/2)+"px";f.style.top=Math.round((H-fh*s)/2)+"px"}
  else{fw=1440;s=W/fw;f.style.width=fw+"px";f.style.height=Math.ceil(H/s)+"px";f.style.transform="scale("+s+")";f.style.left="0";f.style.top="0"}
  document.querySelectorAll(".lvbar [data-m]").forEach(function(b){b.classList.toggle("on",b.dataset.m===LV.mode)})}
function lvFlash(){var st=$("#lvStage");var fl=$(".flash",st);if(!fl){fl=el("span","flash","Updated ✓");st.appendChild(fl)}fl.classList.add("on");clearTimeout(fl._t);fl._t=setTimeout(function(){fl.classList.remove("on")},1400)}
function lvReload(keepScroll){if(LV.hidden||!root||!LV.ready)return;if(page==="layout"&&LAY.slot){layPost({type:"ivLayout",layout:D.layout||{}});return}var f=$("#lvFrame"),sy=null;
  if(keepScroll!==false){try{sy=f.contentWindow.scrollY}catch(e){}}
  f.onload=function(){if(sy!=null){try{f.contentWindow.scrollTo({top:sy,behavior:"instant"})}catch(e){}}lvFlash()};
  f.src=window.SITE_REL+(PAGE_FILE[page]||"index.html")+"?preview=1&v="+Date.now()+(keepScroll===false&&LV.hash?"#"+LV.hash:"")}
function lvGo(p){if(p==="layout")return;var hsh=PAGE_HASH[p]||"",fk=PAGE_FILE[p]||"index.html";if(hsh===LV.hash&&fk===LV.file&&LV.ready)return;LV.hash=hsh;LV.file=fk;lvReload(false)}
function lvApply(){$("#live").classList.toggle("off",LV.hidden);$("#lvShow").style.display=LV.hidden?"":"none";if(!LV.hidden){lvFit();lvReload(false)}}
function lvInit(){if(LV.ready)return;LV.ready=true;LV.hash=PAGE_HASH[page]||"";lvApply()}
document.querySelectorAll(".lvbar [data-m]").forEach(function(b){b.onclick=function(){LV.mode=b.dataset.m;LS.set("lvMode",LV.mode);lvFit()}});
$("#lvRef").onclick=function(){lvReload()};
$("#lvHide").onclick=function(){LV.hidden=true;LS.set("lvHidden",true);lvApply()};
$("#lvShow").onclick=function(){LV.hidden=false;LS.set("lvHidden",false);lvApply()};
window.addEventListener("resize",lvFit);
if(window.ResizeObserver)new ResizeObserver(lvFit).observe($("#lvStage"));

/* ================= Website visitors (Abacus counter) ================= */
var VIS={NS:"isuruvfx-site",API:"https://abacus.jasoncameron.dev/get/isuruvfx-site/",data:null,loading:false};
function visDay(off){var t=new Date(Date.now()-off*86400000);return t.toLocaleDateString("en-CA",{timeZone:"Asia/Colombo"}).replace(/-/g,"")}
async function visGet(k){try{var r=await fetch(VIS.API+k,{cache:"no-store"});if(r.status===404)return 0;if(!r.ok)return null;var j=await r.json();return +j.value||0}catch(e){return null}}
async function loadVisitors(force){if(VIS.loading)return VIS.data;if(VIS.data&&!force&&Date.now()-VIS.data.t<60000)return VIS.data;VIS.loading=true;
  try{var days=[];for(var i=6;i>=0;i--)days.push(visDay(i));
    var keys=["visitors","views","m-"+days[6].slice(0,6)].concat(days.map(function(x){return "d-"+x}));
    var vals=await Promise.all(keys.map(visGet));if(vals.every(function(v){return v===null}))throw new Error("offline");
    VIS.data={t:Date.now(),total:vals[0]||0,views:vals[1]||0,month:vals[2]||0,days:days.map(function(d,i){return {d:d,v:vals[3+i]||0}})};
    VIS.data.today=VIS.data.days[6].v}
  catch(e){VIS.data={t:Date.now(),error:true}}
  VIS.loading=false;return VIS.data}
function visSignal(){var v=VIS.data;if(!v||v.error)return;var last=LS.get("visLastTotal",null),nw=last===null?0:Math.max(0,v.total-last);
  var b=document.querySelector('#menu button[data-p="dash"] .tx');if(b){var badge=document.getElementById("visBadge");if(!badge){badge=el("span","visbadge");badge.id="visBadge";b.appendChild(badge)}badge.textContent=nw>0?"+"+nw:"";badge.style.display=nw>0?"":"none"}
  return nw}
async function visOnOpen(){var d=await loadVisitors(true);if(!d)return;var nw=visSignal();if(nw>0)toast("🔔 "+nw+" new visitor"+(nw>1?"s":"")+" since last time!",6000);if(page==="dash")render()}
function visPanel(P){var p=panel("👀 Website visitors","ඔයාගේ online site එක (isuruvfx.netlify.app) බලපු අය. මේකට ඔයාගේ නම, phone එක වගේ කිසිම personal දෙයක් save වෙන්නේ නෑ, ගණන විතරයි.");P.appendChild(p);
  var v=VIS.data;if(!v){p.appendChild(el("p","hint","Loading…"));if(!VIS.loading)loadVisitors().then(function(d){if(!d)return;visSignal();if(page==="dash")render()});return}
  if(v.error){p.appendChild(el("p","hint","Visitor counts load karanna bari una. Internet connection eka check karanna."));}
  else{var last=LS.get("visLastTotal",null),nw=last===null?0:Math.max(0,v.total-last);
    if(nw>0){var al=el("div","visnew");al.textContent="🔔 Oya anthimata balapu welawata passe aluth visitors "+nw+" denek awilla!";p.appendChild(al)}
    var st=el("div","stats");[["Today",v.today],["Last 7 days",v.days.reduce(function(a,x){return a+x.v},0)],["This month",v.month],["All visitors",v.total],["Page views",v.views]].forEach(function(s){var d=el("div","stat");d.innerHTML="<b>"+s[1]+"</b><span>"+s[0]+"</span>";st.appendChild(d)});p.appendChild(st);
    var mx=Math.max.apply(null,v.days.map(function(x){return x.v}).concat([1])),ch=el("div","vischart");
    v.days.forEach(function(x,i){var col=el("div","vc"),bar=el("i");bar.style.height=Math.max(3,Math.round(x.v/mx*100))+"%";bar.title=x.v+" visitors";var lab=new Date(x.d.slice(0,4)+"-"+x.d.slice(4,6)+"-"+x.d.slice(6)+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short"});col.appendChild(el("span","vn",String(x.v)));col.appendChild(bar);col.appendChild(el("span","vl",i===6?"Today":lab));ch.appendChild(col)});p.appendChild(ch)}
  var r=el("div","row");r.style.marginTop="14px";var rb=el("button","b ghost sm","⟳ Refresh");rb.onclick=async function(){rb.disabled=true;await loadVisitors(true);visSignal();render()};r.appendChild(rb);
  if(v&&!v.error){var mk=el("button","b ghost sm","✓ Mark as seen");mk.onclick=function(){LS.set("visLastTotal",v.total);visSignal();render()};r.appendChild(mk)}p.appendChild(r);
  p.appendChild(h('<p class="hint" style="margin-top:12px">💡 Oyage visits count wenna epa nam: oyage phone eken saha computer eken ekaparak <code>https://isuruvfx.netlify.app/?me=1</code> open karanna. Ethakota e device eke visits count wenne naha.</p>'))}

/* ================= Academy registrations (Netlify Forms -> sync-registrations.ps1 -> registrations/) ================= */
var REG={list:[],st:{},sync:null,mt:0,tab:"all",filt:"all",q:"",loaded:false,urls:{}};
async function regLoad(){try{var f=await readFile("registrations/registrations.json");if(f.lastModified===REG.mt&&REG.loaded)return false;REG.mt=f.lastModified;var t=(await f.text()).replace(/^﻿/,"");REG.list=JSON.parse(t||"[]")||[];if(!Array.isArray(REG.list))REG.list=[REG.list]}catch(e){REG.list=REG.list||[]}
  try{REG.st=JSON.parse((await readText("registrations/status.json")).replace(/^﻿/,""))||{}}catch(e){REG.st=REG.st||{}}
  try{REG.sync=JSON.parse((await readText("registrations/last-sync.json")).replace(/^﻿/,""))}catch(e){REG.sync=null}
  REG.list.sort(function(a,b){return String(b.created).localeCompare(String(a.created))});REG.loaded=true;return true}
async function regSaveSt(){try{await writeFile("registrations/status.json",JSON.stringify(REG.st,null,1))}catch(e){toast("Status save karanna bari una: "+e.message)}}
function regStatus(r){return (REG.st[r.id]&&REG.st[r.id].s)||"new"}
function regBadge(){var n=REG.list.filter(function(r){return regStatus(r)==="new"}).length;var b=document.querySelector('#menu button[data-p="reg"] .tx');if(!b)return;var bg=document.getElementById("regBadge");if(!bg){bg=el("span","visbadge regbadge");bg.id="regBadge";b.appendChild(bg)}bg.textContent=n;bg.style.display=n?"":"none"}
async function regInit(){await regLoad();var seen=LS.get("regSeen",null),ids=REG.list.map(function(r){return r.id});if(seen){var nw=ids.filter(function(i){return seen.indexOf(i)<0}).length;if(nw)regAlert(nw)}LS.set("regSeen",ids);regBadge();
  setInterval(async function(){var ch=await regLoad();if(!ch)return;var seen=LS.get("regSeen",[]),ids=REG.list.map(function(r){return r.id}),nw=ids.filter(function(i){return seen.indexOf(i)<0}).length;LS.set("regSeen",ids);regBadge();if(nw)regAlert(nw);if(page==="reg"||page==="dash")render()},20000)}
function regAlert(n){toast("🧾 Aluth registration "+n+" k awa! (Registrations page eka balanna)",8000);try{var C=new (window.AudioContext||window.webkitAudioContext)(),o=C.createOscillator(),g=C.createGain();o.connect(g);g.connect(C.destination);o.frequency.value=880;g.gain.setValueAtTime(.15,C.currentTime);g.gain.exponentialRampToValueAtTime(.001,C.currentTime+.6);o.start();o.stop(C.currentTime+.6)}catch(e){}}
function regWa(num){num=String(num||"").replace(/[^\d]/g,"");if(num.indexOf("0")===0)num="94"+num.slice(1);return num}
async function regSlipUrl(p){if(!p)return "";if(REG.urls[p])return REG.urls[p];try{var f=await readFile("registrations/"+p);return REG.urls[p]=URL.createObjectURL(f)}catch(e){return ""}}
function regFmt(d){try{var x=new Date(d);return x.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})+" · "+x.toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit"})}catch(e){return d||""}}
function regCsv(rows){var H=["No","Date","Course","Name","Address","Phone","WhatsApp","Email","NIC/Age","Payment ref","Message","Status","Note"];var q=function(v){v=String(v==null?"":v);return '"'+v.replace(/"/g,'""')+'"'};
  var L=[H.map(q).join(",")];rows.forEach(function(r){var st=REG.st[r.id]||{};L.push([r.number,regFmt(r.created),r.course,r.name,r.address,r.phone,r.whatsapp,r.email,r.nic,r.payref,r.message,regStatus(r),st.note||""].map(q).join(","))});
  var b=new Blob(["﻿"+L.join("\r\n")],{type:"text/csv"}),a=el("a");a.href=URL.createObjectURL(b);a.download="academy-registrations-"+today()+".csv";a.click()}
R.reg=function(P){if(!REG.loaded){P.appendChild(el("p","hint","Loading…"));regLoad().then(function(){regBadge();if(page==="reg")render()});return}
  var top=panel("🧾 Academy registrations","Academy page එකේ form එක fill කරපු ළමයින්ගේ විස්තර මෙතනට auto එනවා (විනාඩි 5න් 5ට). Course එක අනුව වෙන වෙනම බලන්න පුළුවන්. Slip එක check කරලා ✅ Confirm කරන්න.");
  var sy=REG.sync,sl=el("div","row");sl.style.marginBottom="12px";
  var pill=el("span","pill "+(sy?(sy.ok?"ok":"err"):""),sy?(sy.ok?"● Synced "+regFmt(sy.time):"● Sync error"):"● Thama sync wela naha");sl.appendChild(pill);
  var rb=el("button","b ghost sm","⟳ Reload");rb.onclick=async function(){REG.mt=0;await regLoad();regBadge();render();toast("Reloaded")};sl.appendChild(rb);
  var ex=el("button","b ghost sm","📤 Export to Excel (CSV)");sl.appendChild(ex);top.appendChild(sl);
  if(sy&&!sy.ok)top.appendChild(el("div","visnew regerr","⚠ "+sy.message));
  if(!sy)top.appendChild(h('<p class="hint">Auto-sync patan ganna: <b>"Install Isuru VFX Studio.bat"</b> eka ekaparak aye run karanna (eken 5 minutes walata parak auto download wenna set wenawa). Ekaparatama ganna one nam <b>"Sync Registrations.bat"</b> double-click karanna. Form eka online wada karanne <b>Publish</b> karata passe.</p>'));
  var all=REG.list,cn=[];((D.academy&&D.academy.courses)||[]).forEach(function(c){if(c&&c.name&&cn.indexOf(c.name)<0)cn.push(c.name)});all.forEach(function(r){if(r.course&&cn.indexOf(r.course)<0)cn.push(r.course)});
  var st=el("div","stats");[["Total",all.length],["New",all.filter(function(r){return regStatus(r)==="new"}).length],["Confirmed",all.filter(function(r){return regStatus(r)==="ok"}).length]].concat(cn.map(function(c){return [c,all.filter(function(r){return r.course===c}).length]})).forEach(function(s){var d=el("div","stat");d.innerHTML="<b>"+s[1]+"</b><span>"+esc(s[0])+"</span>";st.appendChild(d)});top.appendChild(st);P.appendChild(top);
  var bar=el("div","regbar"),tabs=el("div","regtabs");[["all","All courses ("+all.length+")"]].concat(cn.map(function(c){return [c,c+" ("+all.filter(function(r){return r.course===c}).length+")"]})).forEach(function(t){var b=el("button","b sm "+(REG.tab===t[0]?"":"ghost"),t[1]);b.onclick=function(){REG.tab=t[0];render()};tabs.appendChild(b)});bar.appendChild(tabs);
  var fl=el("div","row");fl.style.gap="6px";[["all","All"],["new","🆕 New"],["ok","✅ Confirmed"],["no","❌ Rejected"]].forEach(function(t){var b=el("button","b sm "+(REG.filt===t[0]?"":"ghost"),t[1]);b.onclick=function(){REG.filt=t[0];render()};fl.appendChild(b)});
  var qi=el("input","regq");qi.placeholder="🔍 Search name / phone";qi.value=REG.q;qi.oninput=function(){REG.q=qi.value;clearTimeout(qi._t);qi._t=setTimeout(function(){render();var n=$(".regq");if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},300)};fl.appendChild(qi);bar.appendChild(fl);P.appendChild(bar);
  var q=REG.q.toLowerCase().trim(),rows=all.filter(function(r){return (REG.tab==="all"||r.course===REG.tab)&&(REG.filt==="all"||regStatus(r)===REG.filt)&&(!q||[r.name,r.phone,r.whatsapp,r.email,r.address].join(" ").toLowerCase().indexOf(q)>=0)});
  ex.onclick=function(){if(!rows.length)return toast("Export karanna registrations naha");regCsv(rows)};
  if(!rows.length){P.appendChild(el("div","empty",all.length?"Me filter ekata registrations naha.":"Thama registrations naha. Lamai academy page eke form eka fill karama methanata enawa."));return}
  var g=el("div","reglist");rows.forEach(function(r){var s=regStatus(r),sto=REG.st[r.id]||{},c=el("div","regcard s-"+s);
    var hd=el("div","rghd");hd.appendChild(el("span","rgno","#"+(r.number||"")));hd.appendChild(el("span","rgc",r.course||"—"));hd.appendChild(el("span","rgst",s==="ok"?"✅ Confirmed":s==="no"?"❌ Rejected":"🆕 New"));c.appendChild(hd);
    c.appendChild(el("h3","rgname",r.name||"(no name)"));c.appendChild(el("div","rgdate",regFmt(r.created)));
    var bd=el("div","rgbody"),inf=el("div","rginfo");
    function line(ic,v,href){if(!v)return;var d=el("div","rgl");d.appendChild(el("span","ic",ic));if(href){var a=el("a",null,v);a.href=href;a.target="_blank";d.appendChild(a)}else d.appendChild(el("span",null,v));inf.appendChild(d)}
    line("📞",r.phone,"tel:"+String(r.phone||"").replace(/\s/g,""));if(r.whatsapp&&r.whatsapp!==r.phone)line("💬",r.whatsapp,"https://wa.me/"+regWa(r.whatsapp));line("🏠",r.address);line("✉",r.email,r.email?"mailto:"+r.email:null);line("🪪",r.nic);line("🧾",r.payref?"Ref: "+r.payref:"");line("📝",r.message);bd.appendChild(inf);
    var sb=el("div","rgslip");if(r.slip){sb.appendChild(el("small",null,"Payment slip"));if(/\.pdf$/i.test(r.slip)){var pa=el("button","b ghost sm","📄 Open PDF slip");pa.onclick=async function(){var u=await regSlipUrl(r.slip);if(u)window.open(u)};sb.appendChild(pa)}else{var im=el("img");im.alt="slip";regSlipUrl(r.slip).then(function(u){if(u)im.src=u;else sb.replaceChild(el("span","hint","Slip file eka naha"),im)});im.onclick=function(){var m=modal('<h3>'+esc(r.name)+' — payment slip</h3><img style="width:100%;border-radius:10px" src="'+im.src+'"><div class="row" style="margin-top:14px"><button class="b" id="mOk">✅ Confirm payment</button><button class="b ghost" id="mX">Close</button></div>');$("#mX",m).onclick=closeModal;$("#mOk",m).onclick=function(){setS("ok");closeModal()}};sb.appendChild(im)}}else sb.appendChild(el("span","hint","Slip naha"));bd.appendChild(sb);c.appendChild(bd);
    function setS(v){var o=Object.assign({},REG.st[r.id]||{},{s:v,at:new Date().toISOString()});if(v==="ok"&&!o.reg)o.reg=nextReg();REG.st[r.id]=o;regSaveSt();regBadge();render();stuPush()}
    if(s==="ok"){var rgw=el("div","rgreg");rgw.appendChild(el("span",null,"🎓 Register no."));var rgi=el("input");rgi.value=sto.reg||"";rgi.placeholder="IVA-2026-001";rgi.onchange=function(){REG.st[r.id]=Object.assign({},REG.st[r.id]||{},{reg:rgi.value.trim().toUpperCase()});regSaveSt();stuPush()};rgw.appendChild(rgi);c.appendChild(rgw)}
    var nt=el("input","rgnote");nt.placeholder="Note (e.g. paid cash, called)…";nt.value=sto.note||"";nt.onchange=function(){REG.st[r.id]=Object.assign({},REG.st[r.id]||{},{note:nt.value});regSaveSt()};c.appendChild(nt);
    var ac=el("div","row rgact");
    if(s!=="ok"){var ok=el("button","b sm","✅ Confirm");ok.onclick=function(){setS("ok")};ac.appendChild(ok)}
    if(s!=="no"){var no=el("button","b ghost sm","❌ Reject");no.onclick=function(){setS("no")};ac.appendChild(no)}
    if(s!=="new"){var nw=el("button","b ghost sm","↺ New");nw.onclick=function(){setS("new")};ac.appendChild(nw)}
    var wn=regWa(r.whatsapp||r.phone);if(wn){var w=el("a","b ghost sm wa","💬 WhatsApp");var A=D.academy||{},cs=((A.courses||[]).filter(function(x){return x.name===r.course})[0])||{};
      var msg=s==="ok"?"Hi "+r.name+", your registration for "+(A.title||"Isuru Ai Academy")+" — "+r.course+" is CONFIRMED ✅. "+(sto.reg?"Your register number: "+sto.reg+" (use it to upload homework on our website). ":"")+(cs.schedule?"Class: "+cs.schedule+". ":"")+(A.location?"Location: "+A.location+". ":"")+"See you in class! — Isuru":"Hi "+r.name+", we received your registration for "+r.course+" at "+(A.title||"Isuru Ai Academy")+". — Isuru";
      w.href="https://wa.me/"+wn+"?text="+encodeURIComponent(msg);w.target="_blank";ac.appendChild(w)}
    c.appendChild(ac);g.appendChild(c)});P.appendChild(g)};

/* ================= Domain, 2nd hosting & backup ================= */
var HOST={h:null,st:{},loaded:false};
async function hostLoad(){var h=null;try{h=JSON.parse((await readText("hosting.json")).replace(/^\uFEFF/,""))}catch(e){}h=h||{};h.domain=h.domain||"";h.backupFolder=h.backupFolder||"";h.ftp=Object.assign({enabled:false,host:"",user:"",folder:"public_html",ssl:true},h.ftp||{});HOST.h=h;
  HOST.st={};for(var k of ["domain","backup","publish","ftp"]){try{HOST.st[k]=JSON.parse((await readText("status/"+k+".json")).replace(/^\uFEFF/,""))}catch(e){}}HOST.loaded=true}
var hostSaveT=null;function hostSave(){clearTimeout(hostSaveT);hostSaveT=setTimeout(async function(){try{await writeFile("hosting.json",JSON.stringify(HOST.h,null,2));$("#saveState").textContent="Saved";$("#saveState").className="pill ok"}catch(e){toast("hosting.json save bari una: "+e.message)}},500)}
function hField(label,val,onIn,opt){var l=field(label,val,function(v){onIn(v);hostSave()},opt);return l}
function copyBtn(txt){var b=el("button","b ghost sm","⧉ Copy");b.onclick=function(){navigator.clipboard.writeText(txt).then(function(){toast("Copied: "+txt)})};return b}
function since(t){if(!t)return "";var d=(Date.now()-new Date(t).getTime())/36e5;return d<1?"dan tika welawakata kalin":d<24?Math.round(d)+" hours kalin":Math.round(d/24)+" days kalin"}
R.host=function(P){if(!HOST.loaded){P.appendChild(el("p","hint","Loading…"));hostLoad().then(function(){if(page==="host")render()});return}
  var H=HOST.h,ST=HOST.st,dom=String(H.domain||"").trim().toLowerCase().replace(/^https?:\/\//,"").replace(/\/.*$/,"").replace(/^www\./,""),cfg=LS.get("cfg",{}),nl=(cfg.nlSite||"isuruvfx.netlify.app");if(nl.indexOf(".")<0)nl+=".netlify.app";
  var ds=ST.domain&&ST.domain.domain===dom?ST.domain:null;
  /* addresses */
  var a=panel("🌐 Oyage website addresses","Netlify address එක කවදාවත් අයින් වෙන්නේ නෑ. Domain එක දැම්මත් දෙකම වැඩ කරනවා.");var t=el("div","hostaddr");
  function addr(lbl,url,ok,note){var r=el("div","ha");r.appendChild(el("span","hl",lbl));var x=el("a",null,url.replace(/^https:\/\//,""));x.href=url;x.target="_blank";r.appendChild(x);r.appendChild(el("span","pill "+(ok===true?"ok":ok===false?"busy":""),note));t.appendChild(r)}
  addr("Free (Netlify)","https://"+nl,true,"● Always ON");
  if(dom)addr("Own domain","https://www."+dom,ds?(ds.https?true:false):null,ds?(ds.https?"● LIVE":ds.dnsOk?"● HTTPS hadenawa…":"● DNS waiting"):"● check karala naha");
  if(H.ftp.enabled&&H.ftp.host)addr("2nd hosting",(dom?"https://www."+dom:"ftp://"+H.ftp.host),ST.ftp?ST.ftp.ok:null,ST.ftp?(ST.ftp.ok?"● "+ST.ftp.message:"● error"):"● thama upload karala naha");
  a.appendChild(t);var pu=ST.publish;if(pu)a.appendChild(el("p","hint","Last publish: "+new Date(pu.time).toLocaleString()+" ("+since(pu.time)+") — Netlify: "+(pu.netlify||"-")+(pu.ftp?" · 2nd hosting: "+pu.ftp:"")));P.appendChild(a);
  /* domain */
  var d=panel("1. Own domain eka (isuruvfx.com)","Domain එක ගත්තම මෙතන type කරලා, පහළ steps 4 කරන්න. Hosting එක Netlify එකේම free — domain එකට විතරයි ගෙවන්න ඕන.");
  d.appendChild(hField("Domain name",H.domain,function(v){H.domain=v.trim()},{ph:"isuruvfx.com",hint:"www nathuwa type karanna. Site eka penne https://www."+(dom||"isuruvfx.com")+" walin (isuruvfx.com type kalath ekatama yanawa)."}));
  var D0=dom||"isuruvfx.com";
  d.appendChild(h('<ol class="steps hint hsteps"><li><b>Domain eka ganna:</b> Namecheap, Cloudflare, Porkbun, GoDaddy wage domain company ekakin (nathnam Netlify eke <b>Domains → Register a domain</b> eken) <b>'+esc(D0)+'</b> eka search karala ganna. Card eken gewanna one. Avurudu 1ta parak renew karanna one.</li><li><b>Isuru VFX Tools</b> (desktop) → <b>[4] Domain eka connect karanna</b>. Eka Netlify site ekata domain eka add karanawa.</li><li>Domain company eke <b>DNS / Advanced DNS</b> settings walata gihin pahala records 2 danna. Parana <code>@</code> / <code>www</code> parking records thiyenawa nam eewa delete karanna.</li><li>Paya 1–24 k inna. Ita passe <b>Tools → [5] Domain / HTTPS check</b>. HTTPS (🔒) Netlify eken free hadenawa.</li></ol>'));
  var tb=el("table","dnstab");tb.innerHTML="<tr><th>Type</th><th>Host / Name</th><th>Value / Points to</th><th></th><th></th></tr>";
  [["A","@","75.2.60.5",ds&&ds.apexOk,ds&&ds.apexSeen],["CNAME","www",nl,ds&&ds.wwwOk,ds&&ds.wwwSeen]].forEach(function(r){var tr=el("tr");tr.appendChild(el("td",null,r[0]));tr.appendChild(el("td",null,r[1]));var v=el("td");v.appendChild(el("code",null,r[2]));tr.appendChild(v);var c=el("td");c.appendChild(copyBtn(r[2]));tr.appendChild(c);tr.appendChild(el("td","dst",ds?(r[3]?"✅ OK":"⏳ "+(r[4]?"now: "+r[4]:"not yet")):""));tb.appendChild(tr)});d.appendChild(tb);
  if(ds)d.appendChild(el("div","visnew "+(ds.https?"":"regerr"),(ds.https?"✅ ":"⏳ ")+ds.message+" · checked "+since(ds.time)));P.appendChild(d);
  /* 2nd hosting */
  var f=panel("2. 2nd hosting (optional) — Lankawe cPanel / FTP hosting","ලංකාවේ hosting company එකකින් hosting එකක් ගත්තොත් මෙතනට. එතකොට Publish කරාම Netlify එකටයි ඒකටයි දෙකටම යනවා. Netlify අයින් වෙන්නේ නෑ.");
  var fl=el("label","f");fl.style.cssText="display:flex;gap:12px;align-items:center";var fc=el("input");fc.type="checkbox";fc.checked=!!H.ftp.enabled;fc.onchange=function(){H.ftp.enabled=fc.checked;hostSave();render()};fl.appendChild(fc);fl.appendChild(document.createTextNode(H.ftp.enabled?"✅ Publish karaddi 2nd hosting ekatath upload karanna":"2nd hosting OFF (Netlify witharai)"));f.appendChild(fl);
  var fcol=el("div","cols");fcol.appendChild(hField("FTP host",H.ftp.host,function(v){H.ftp.host=v.trim().replace(/^ftps?:\/\//,"")},{ph:"ftp.isuruvfx.com"}));fcol.appendChild(hField("FTP username",H.ftp.user,function(v){H.ftp.user=v.trim()}));fcol.appendChild(hField("Website folder on server",H.ftp.folder,function(v){H.ftp.folder=v.trim().replace(/^\/+|\/+$/g,"")},{ph:"public_html"}));f.appendChild(fcol);
  var sl=el("label","f");sl.style.cssText="display:flex;gap:10px;align-items:center";var sc=el("input");sc.type="checkbox";sc.checked=H.ftp.ssl!==false;sc.onchange=function(){H.ftp.ssl=sc.checked;hostSave()};sl.appendChild(sc);sl.appendChild(document.createTextNode("Secure FTP (FTPS)"));f.appendChild(sl);
  f.appendChild(h('<p class="hint">🔒 <b>Password eka mehe danne naha</b> (security). <b>Isuru VFX Tools → [6] 2nd hosting setup</b> eken type karanna — eka me computer eke encrypt wela save wenawa. Domain eka 2nd hosting ekata yawanna one nam, DNS records hosting company eka dena IP ekata danna (Netlify records wenuwata).</p>'));
  if(ST.ftp)f.appendChild(el("div","visnew "+(ST.ftp.ok?"":"regerr"),(ST.ftp.ok?"✅ ":"⚠ ")+ST.ftp.host+" — "+ST.ftp.message+" · "+since(ST.ftp.time)));P.appendChild(f);
  /* backup */
  var b=panel("3. Backup & recovery 🛟","Computer එක නැති වුණත්, format වුණත්, website එක, Studio එක, registrations, settings ඔක්කොම ආයේ මේ විදිහටම ගන්න පුළුවන්.");var bs=ST.backup;
  if(bs)b.appendChild(el("div","visnew "+(bs.ok?"":"regerr"),(bs.ok?"✅ "+bs.message+" · "+since(bs.time)+" · "+(bs.count||1)+" backups · "+bs.folder:"⚠ "+bs.message)));else b.appendChild(el("div","visnew regerr","⚠ Thama backup ekak gahala naha. Isuru VFX Tools → [3] eken USB / wena drive eke folder eka thoranna."));
  b.appendChild(h('<ul class="steps hint"><li><b>Auto backup:</b> Studio open karana hama dawasakama (paya 20kata parak) + raa 9:15 ta + hama <b>Publish</b> ekakatama passe.</li><li>Backup ekak = <b>"Claude web" folder eka mulumanin</b> ZIP ekak (website, images, videos, Studio, registrations, domain/hosting settings) + <b>RECOVERY-LOG.txt</b> (mokakda thibbe, settings mokadda) + <b>RECOVERY-GUIDE.txt</b>.</li><li>Aluthma backups 15 thiyagannawa (parana eewa auto ain wenawa).</li><li><b>Aye ganna:</b> backup folder eke <b>RESTORE Isuru VFX.bat</b> double-click karanna → okkoma aye hadila Studio eka install wenawa.</li><li>Backup eke <b>naha</b>: Netlify token eka saha FTP password eka (security) — aluth computer ekaka aye type karanna one.</li></ul>'));
  b.appendChild(hField("Backup folder",H.backupFolder,function(v){H.backupFolder=v.trim()},{ph:"D:\\ or F:\\ (USB)",hint:"Tools → [3] eken folder eka thoranna puluwan. E: drive eka nemei — wena drive ekak / USB ekak."}));
  var br=el("div","row");var tp=el("button","b ghost sm","⬇ Download site template (data)");tp.onclick=async function(){if(dirty)await save();var x=el("a");x.href=URL.createObjectURL(new Blob(["window.SITE = "+JSON.stringify(D,null,1)+";\n"],{type:"text/javascript"}));x.download="isuruvfx-site-template-"+today()+".js";x.click();toast("Downloads folder ekata save una")};br.appendChild(tp);
  var rf=el("button","b ghost sm","⟳ Refresh status");rf.onclick=async function(){await hostLoad();render()};br.appendChild(rf);b.appendChild(br);
  b.appendChild(el("p","hint","💡 Site template = website\\data.js eke copy ekak (site eke okkoma text, lists, settings — images nathuwa). Emergency welawaka eka data.js ekata replace karala aye ganna puluwan."));P.appendChild(b)};

/* ================= Services, showreel, numbers ================= */
var SVC_DEF=[{title:"AI Commercials & TVC",text:"Product films and TV commercials made with AI and VFX, from storyboard to final edit."},{title:"VFX & Compositing",text:"Seamless visual effects, compositing and clean-up for advertising, television and film."},{title:"Character Design",text:"Consistent AI characters with full turnaround sheets for series, brands and films."},{title:"Cinematic & Devotional Films",text:"Mythological and cultural stories brought to life with cinematic AI."},{title:"AI Training",text:"Hands-on AI filmmaking classes, taught fully in Sinhala.",link:"academy"}];
R.services=function(P){
  var sr=D.showreel=D.showreel||{};var a=panel("🎬 Showreel","Work section එකේ උඩින්ම ලොකුවට පේන video එක. දාලා නැත්නම් ⭐ Featured projects වල videos වලින් auto reel එකක් play වෙනවා.");
  if(sr.src||sr.embed){var r=el("div","row");if(sr.src){var v=el("video");v.src=mediaUrl(sr.src);v.muted=true;v.controls=true;v.style.cssText="height:150px;border-radius:10px;background:#000";r.appendChild(v)}else r.appendChild(el("span","pill ok","▶ "+sr.embed));var rb=el("button","b ghost sm","Remove showreel");rb.onclick=function(){var o=sr.src;D.showreel={};changed();render();if(o)cleanup(o)};r.appendChild(rb);a.appendChild(r)}
  else{a.appendChild(dropZone("Showreel video eka (MP4, 60MB ta adu)",function(fs){runUploads(fs.slice(0,1),async function(f){D.showreel={src:await addMedia(f,"reel",2000)}},"Showreel")},"video/mp4,video/webm",false));
    var yr=el("div","row"),yi=el("input");yi.type="url";yi.placeholder="nathnam YouTube / Vimeo link eka";yi.style.flex="1";var yb=el("button","b","＋ Add link");yb.onclick=function(){var v=parseVideoLink(yi.value);if(!v)return toast("Link eka hariyata danna");D.showreel={embed:v.embed,poster:v.thumb};changed();render()};yr.appendChild(yi);yr.appendChild(yb);a.appendChild(yr);
    a.appendChild(h('<p class="hint">💡 Loku showreel ekak nam YouTube ekata Unlisted widihata upload karala link eka danna. Nathnam <b>Compress Video</b> eken podi karala upload karanna.</p>'))}
  P.appendChild(a);
  var s=panel("🛠 Creative Services","Site එකේ 'Creative Services' කොටස. Title එකයි text එකයි වෙනස් කරන්න, අලුත් ඒවා දාන්න.");if(!D.services||!D.services.length)D.services=JSON.parse(JSON.stringify(SVC_DEF));
  D.services.forEach(function(x,i){var c=el("div","cols");c.style.alignItems="end";c.appendChild(field((i+1)+". Title",x.title,function(v){x.title=v}));c.appendChild(field("Text",x.text,function(v){x.text=v}));var ct=el("div","row");if(i>0){var u=el("button","b ghost sm","↑");u.onclick=function(){D.services.splice(i-1,0,D.services.splice(i,1)[0]);changed();render()};ct.appendChild(u)}var d=el("button","b ghost sm","✕");d.onclick=function(){D.services.splice(i,1);changed();render()};ct.appendChild(d);c.appendChild(ct);s.appendChild(c);if(x.link==="academy")s.appendChild(el("p","hint","↳ Meka click kalama Academy page ekata yanawa (Academy visible nam witharai penne)."))});
  var ab=el("button","b ghost sm","＋ Add service");ab.onclick=function(){D.services.push({title:"New service",text:""});changed();render()};s.appendChild(ab);P.appendChild(s);
  var n=panel("🔢 Numbers & studios","Projects, characters, tools ගණන auto එනවා. Years ගණන සහ 'worked with' studios / brands මෙතන.");var c3=el("div","cols");
  c3.appendChild(field("Years in the industry",D.years||"12+",function(v){D.years=v},{ph:"12+"}));
  c3.appendChild(field("Extra clients / brands (comma walin)",(D.clients||[]).join(", "),function(v){D.clients=v.split(",").map(function(x){return x.trim()}).filter(Boolean)},{hint:"Experience eke companies auto enawa. Meke danne wena brands (e.g. clients)."}));n.appendChild(c3);
  n.appendChild(field("Project categories (comma walin — filter tabs)",(D.categories||["Commercials","Mythology & Devotional","Beauty & Fashion","Short Films"]).join(", "),function(v){D.categories=v.split(",").map(function(x){return x.trim()}).filter(Boolean)},{hint:"Project ekaka category eka Projects → project eka open karala thoranna."}));P.appendChild(n)};

/* ================= Inbox (website messages) + Homework (academy) — via Google Apps Script ================= */
var INB={loaded:false,busy:false,data:null,err:"",cfg:{url:"",key:""},st:{read:{},replies:[],hw:{},gal:{},stuHash:""},sel:null,draft:{},inited:false,last:0,hwCourse:"",hwQ:"",hwNew:false};
function jparse(t){return JSON.parse(String(t).replace(/^﻿/,""))}
async function inbCfgLoad(){
 if(ONLINE){try{var c=JSON.parse(localStorage.getItem("ivs_inbox")||"{}");INB.cfg.key=c.key||""}catch(e){}}
 else{try{var c2=jparse(await readText("inbox/config.json"));INB.cfg.key=c2.key||"";INB.cfg.url=c2.url||""}catch(e){}}
 if(D&&D.inbox&&D.inbox.url)INB.cfg.url=D.inbox.url;
 try{var s=ONLINE?localStorage.getItem("ivs_inbox_st"):await readText("inbox/state.json");if(s){var o=jparse(s);INB.st={read:o.read||{},replies:o.replies||[],hw:o.hw||{},gal:o.gal||{},stuHash:o.stuHash||""}}}catch(e){}}
async function inbStSave(){var s=JSON.stringify(INB.st);if(ONLINE){try{localStorage.setItem("ivs_inbox_st",s)}catch(e){}}else{try{await writeFile("inbox/state.json",s)}catch(e){}}}
async function inbCfgSave(){D.inbox=D.inbox||{};D.inbox.url=INB.cfg.url;changed();
 if(ONLINE){try{localStorage.setItem("ivs_inbox",JSON.stringify({key:INB.cfg.key}))}catch(e){}}else{await writeFile("inbox/config.json",JSON.stringify({url:INB.cfg.url,key:INB.cfg.key},null,1))}}
function inbBeep(){try{var C=new (window.AudioContext||window.webkitAudioContext)(),o=C.createOscillator(),g=C.createGain();o.connect(g);g.connect(C.destination);o.frequency.value=660;g.gain.setValueAtTime(.12,C.currentTime);g.gain.exponentialRampToValueAtTime(.001,C.currentTime+.5);o.start();o.stop(C.currentTime+.5)}catch(e){}}
function waNum(p){var d=String(p||"").replace(/\D/g,"");if(d.length===10&&d[0]==="0")d="94"+d.slice(1);else if(d.length===9&&d[0]==="7")d="94"+d;return d}
function niceNum(n){return /^94\d{9}$/.test(n)?"+94 "+n.slice(2,4)+" "+n.slice(4,7)+" "+n.slice(7):"+"+n}
function tAgo(iso){var t=new Date(iso),s=(Date.now()-t)/1000;if(isNaN(t))return "";if(s<60)return "now";if(s<3600)return Math.floor(s/60)+"m";if(s<86400)return Math.floor(s/3600)+"h";if(s<86400*7)return Math.floor(s/86400)+"d";return t.toLocaleDateString()}
function tFull(iso){var t=new Date(iso);return isNaN(t)?"":t.toLocaleString([], {day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}
async function inbFetch(quiet){if(!INB.cfg.url||!INB.cfg.key){INB.loaded=true;return}if(INB.busy)return;INB.busy=true;var changedData=false;
 try{var r=await fetch(INB.cfg.url+(INB.cfg.url.indexOf("?")<0?"?":"&")+"a=list&key="+encodeURIComponent(INB.cfg.key)+"&t="+Date.now());var j=await r.json();if(!j.ok)throw new Error(j.error||"Inbox error");
  j.messages=j.messages||[];j.homework=j.homework||[];var old=INB.data;
  changedData=!old||old.messages.length!==j.messages.length||old.homework.length!==j.homework.length;
  if(old){var om={},oh={};old.messages.forEach(function(m){om[m.id]=1});old.homework.forEach(function(x){oh[x.id]=1});
   var nm=j.messages.filter(function(m){return !om[m.id]}),nh=j.homework.filter(function(x){return !oh[x.id]});
   if(nm.length){toast("💬 Aluth message: "+nm[nm.length-1].name,7000);inbBeep()}
   if(nh.length){toast("📚 Aluth homework: "+nh[nh.length-1].name+" ("+nh[nh.length-1].reg+")",7000);inbBeep()}}
  INB.data=j;INB.err="";INB.last=Date.now()}
 catch(e){var was=INB.err;INB.err=(e&&e.message)||String(e);changedData=changedData||was!==INB.err}
 INB.loaded=true;INB.busy=false;inbBadge();
 if((page==="inbox"||page==="homework")&&(changedData||!quiet))render()}
function inbUnread(){if(!INB.data)return 0;return INB.data.messages.filter(function(m){return !INB.st.read[m.id]}).length}
function hwNewCount(){if(!INB.data)return 0;return INB.data.homework.filter(function(x){return !INB.st.hw[x.id]}).length}
function inbBadge(){[["inbox",inbUnread()],["homework",hwNewCount()]].forEach(function(o){var b=document.querySelector('#menu button[data-p="'+o[0]+'"]');if(!b)return;var m=b.querySelector(".mb");if(o[1]){if(!m){m=el("b","mb");b.appendChild(m)}m.textContent=o[1]>99?"99+":o[1]}else if(m)m.remove()})}
setInterval(function(){if(!INB.inited&&D&&root){INB.inited=true;inbCfgLoad().then(function(){inbFetch(true);stuPush()})}},1500);
setInterval(function(){if(INB.inited&&!document.hidden)inbFetch(true)},30000);

function inbSetup(P,back){
 var p=panel("💬 Inbox setup — ekaparak witharai","Website message box + Academy homework, free Google account eken");
 p.appendChild(h('<div class="hint" style="margin-bottom:14px">Messages saha homework save wenne <b>oyage Google Drive</b> eke. Hama message ekakma oyage <b>email</b> ekatath enawa. <b>isuruaivfx1@gmail.com</b> account eken log wela me steps karanna.</div>'));
 var ol=h('<ol class="steps inbsteps"></ol>');
 var s1=el("li");s1.innerHTML='<b>Backend code eka copy karanna</b><br>';var cb=el("button","b ghost","📋 Copy backend code");
 cb.onclick=async function(){try{var t=await readText("inbox/backend.gs");await navigator.clipboard.writeText(t);cb.textContent="✅ Copied!";toast("Code eka copy una. Dan script.google.com eke paste karanna.",5000)}catch(e){toast(ONLINE?"Meka PC eke Studio eken karanna.":"Copy bari una: "+e.message,6000)}};s1.appendChild(cb);ol.appendChild(s1);
 ol.appendChild(h('<li><a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener"><b>script.google.com</b> → New project</a> open karanna. Ethana thiyena code okkoma makala, copy karapu code eka <b>paste</b> karala <b>💾 Save</b> (nama: <i>Isuru VFX Inbox</i>).</li>'));
 ol.appendChild(h('<li>Uda function dropdown eken <b>setup</b> thoranna → <b>▶ Run</b> → <b>Review permissions</b> → oyage account eka → <b>Advanced → Go to Isuru VFX Inbox (unsafe)</b> → <b>Allow</b>. <span class="si">(Oyage ma script eka nisa "unsafe" kiyala awata bayawenna epa.)</span></li>'));
 ol.appendChild(h('<li>Dakunu paththe uda <b>Deploy → New deployment</b> → ⚙ <b>Web app</b> → Execute as: <b>Me</b> · Who has access: <b>Anyone</b> → <b>Deploy</b> → ena <b>Web app URL</b> eka copy karanna.</li>'));
 ol.appendChild(h('<li>URL eka yata paste karala <b>Connect & test</b> click karanna.</li>'));
 p.appendChild(ol);
 var u=el("input");u.placeholder="https://script.google.com/macros/s/…/exec";u.value=INB.cfg.url||"";
 var lu=el("label","f");lu.appendChild(el("span",null,"Web app URL"));lu.appendChild(u);p.appendChild(lu);
 var k=el("input");k.value=INB.cfg.key||"";k.placeholder="Secret key";var lk=el("label","f");lk.appendChild(el("span",null,"Secret key"+(ONLINE?" (PC Studio eke Inbox setup eken copy karanna)":" (backend code eke thiyena KEY eka — auto)")));lk.appendChild(k);p.appendChild(lk);
 var r=el("div","row"),go1=el("button","b","🔗 Connect & test");r.appendChild(go1);if(back){var bk=el("button","b ghost","← Back");bk.onclick=function(){INB.setup=false;render()};r.appendChild(bk)}
 if(!ONLINE&&INB.cfg.key){var ck=el("button","b ghost","🔑 Copy key (phone ekata)");ck.onclick=function(){navigator.clipboard.writeText(INB.cfg.key).then(function(){toast("Key copy una",3000)})};r.appendChild(ck)}
 p.appendChild(r);var msg=el("p","hint");p.appendChild(msg);
 go1.onclick=async function(){var url=u.value.trim(),key=k.value.trim();if(!/^https:\/\/script\.google(usercontent)?\.com\//.test(url)){msg.textContent="⚠ URL eka https://script.google.com/macros/s/…/exec wage wenna one.";return}if(!key){msg.textContent="⚠ Key eka denna.";return}
  go1.disabled=true;msg.textContent="Testing…";
  try{var x=await (await fetch(url+"?a=ping&key="+encodeURIComponent(key))).json();if(!x.ok)throw new Error(x.error==="Wrong key"?"Key eka waradi (backend code eke KEY ekata samana wenna one).":x.error);
   INB.cfg.url=url;INB.cfg.key=key;await inbCfgSave();INB.setup=false;INB.data=null;INB.loaded=false;toast("✅ Inbox connect una! ("+(x.owner||"")+") Website ekata message box eka penna 🌐 Update website karanna.",9000);go("inbox")}
  catch(e){msg.textContent="⚠ "+(e.message||e)+"  — Deploy eke 'Who has access: Anyone' da balanna."}finally{go1.disabled=false}};
 P.appendChild(p)}

function inbConvs(){var map={};(INB.data?INB.data.messages:[]).forEach(function(m){var n=waNum(m.phone)||("x"+m.id);var c=map[n]||(map[n]={num:n,name:m.name,email:"",items:[],unread:0,last:""});
  c.name=m.name||c.name;if(m.email)c.email=m.email;c.items.push({dir:"in",text:m.message,time:m.time,id:m.id,page:m.page});if(!INB.st.read[m.id])c.unread++});
 INB.st.replies.forEach(function(r){var c=map[r.num];if(c)c.items.push({dir:"out",text:r.text,time:r.time,via:r.via})});
 var a=Object.keys(map).map(function(k){var c=map[k];c.items.sort(function(x,y){return new Date(x.time)-new Date(y.time)});c.last=c.items.length?c.items[c.items.length-1].time:"";return c});
 a.sort(function(x,y){return new Date(y.last)-new Date(x.last)});return a}

R.inbox=function(P){
 if(INB.setup||!INB.cfg.url||!INB.cfg.key)return inbSetup(P,!!(INB.cfg.url&&INB.cfg.key));
 if(!INB.loaded||(!INB.data&&!INB.err)){P.appendChild(el("p","hint","Messages load wenawa…"));inbFetch();return}
 var bar=el("div","row inbbar");var st=el("span","pill"+(INB.err?" err":" ok"),INB.err?"⚠ "+INB.err:"● Connected · "+(INB.last?new Date(INB.last).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}):""));bar.appendChild(st);
 var rf=el("button","b ghost","⟳ Refresh");rf.onclick=function(){inbFetch()};bar.appendChild(rf);
 if(INB.data&&INB.data.sheet){var sh=el("a","b ghost","📄 Google Sheet");sh.href=INB.data.sheet;sh.target="_blank";bar.appendChild(sh)}
 var se=el("button","b ghost","⚙ Setup");se.onclick=function(){INB.setup=true;render()};bar.appendChild(se);P.appendChild(bar);
 var cs=inbConvs();if(!cs.length){var e0=panel();e0.innerHTML='<div class="empty" style="padding:40px;text-align:center">💬<br><b>Thama messages naha.</b><br><span class="hint">Website eke Contact kotase message box eken ena messages methana WhatsApp wage penawa.</span></div>';P.appendChild(e0);return}
 if(!INB.sel||!cs.some(function(c){return c.num===INB.sel}))INB.sel=window.innerWidth>820?cs[0].num:null;
 var wa=el("div","wa"+(INB.sel&&window.innerWidth<=820?" open":""));var L=el("div","wal"),Rr=el("div","war");wa.appendChild(L);wa.appendChild(Rr);
 var q=el("input","waq");q.placeholder="🔍 Search name / number";q.value=INB.q||"";q.oninput=function(){INB.q=q.value;drawList()};L.appendChild(q);var LL=el("div","wall");L.appendChild(LL);
 function drawList(){LL.innerHTML="";var qq=(INB.q||"").toLowerCase();cs.filter(function(c){return !qq||(c.name+" "+c.num+" "+c.email).toLowerCase().indexOf(qq)>=0}).forEach(function(c){
   var it=el("div","wai"+(c.num===INB.sel?" on":""));var av=el("div","wav",(c.name||"?").trim().charAt(0).toUpperCase());it.appendChild(av);
   var mid=el("div","wam");mid.appendChild(el("b",null,c.name||niceNum(c.num)));var lst=c.items[c.items.length-1];mid.appendChild(el("span",null,(lst.dir==="out"?"↪ ":"")+String(lst.text).slice(0,60)));it.appendChild(mid);
   var rt=el("div","wat");rt.appendChild(el("small",null,tAgo(c.last)));if(c.unread)rt.appendChild(el("i",null,c.unread));it.appendChild(rt);
   it.onclick=function(){INB.sel=c.num;render()};LL.appendChild(it)})}
 drawList();
 var c=cs.filter(function(x){return x.num===INB.sel})[0];
 if(!c){Rr.appendChild(el("div","waempty","← Conversation ekak thoranna"));P.appendChild(wa);return}
 var dirty2=false;c.items.forEach(function(m){if(m.id&&!INB.st.read[m.id]){INB.st.read[m.id]=1;dirty2=true}});if(dirty2){inbStSave();setTimeout(inbBadge,0)}
 var hd=el("div","wah");var bk=el("button","ib wabk","←");bk.onclick=function(){INB.sel=null;render()};hd.appendChild(bk);hd.appendChild(el("div","wav",(c.name||"?").charAt(0).toUpperCase()));
 var hi=el("div","wahi");hi.appendChild(el("b",null,c.name||""));hi.appendChild(el("span",null,niceNum(c.num)+(c.email?" · "+c.email:"")));hd.appendChild(hi);
 var acts=el("div","waha");var w1=el("a","b ghost","🟢 WhatsApp");w1.href="https://wa.me/"+c.num;w1.target="_blank";acts.appendChild(w1);var w2=el("a","b ghost","📞");w2.href="tel:+"+c.num;w2.title="Call";acts.appendChild(w2);if(c.email){var w3=el("a","b ghost","✉");w3.href="mailto:"+c.email;w3.title="Email";acts.appendChild(w3)}hd.appendChild(acts);Rr.appendChild(hd);
 var body=el("div","wab");var lastDay="";c.items.forEach(function(m){var dy=new Date(m.time).toDateString();if(dy!==lastDay){lastDay=dy;body.appendChild(el("div","wad",new Date(m.time).toLocaleDateString([], {weekday:"short",day:"numeric",month:"short",year:"numeric"})))}
   var bb=el("div","wbub "+m.dir);bb.appendChild(el("div","wtx",m.text));bb.appendChild(el("small",null,(m.dir==="out"?(m.via==="email"?"✉ email · ":"🟢 WhatsApp · "):(m.page?"🌐 "+m.page+" · ":""))+new Date(m.time).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})+(m.dir==="out"?" ✓":"")));body.appendChild(bb)});
 Rr.appendChild(body);setTimeout(function(){body.scrollTop=body.scrollHeight},0);
 var qr=el("div","waqr");["Thank you for your message! 🙏 I'll get back to you shortly.","Hi "+(c.name||"").split(" ")[0]+"! Thanks for reaching out. Could you share more details about your project?","Sure! Let's talk — when is a good time to call you?"].forEach(function(t){var b=el("button",null,t.length>38?t.slice(0,36)+"…":t);b.title=t;b.onclick=function(){ta.value=t;INB.draft[c.num]=t;ta.focus()};qr.appendChild(b)});Rr.appendChild(qr);
 var ft=el("div","waf");var ta=el("textarea");ta.rows=2;ta.placeholder="Reply ekak type karanna…";ta.value=INB.draft[c.num]||"";ta.oninput=function(){INB.draft[c.num]=ta.value};ft.appendChild(ta);
 function logReply(via){var t=ta.value.trim();if(!t){toast("Reply eka type karanna",2500);return null}INB.st.replies.push({num:c.num,text:t,time:new Date().toISOString(),via:via});INB.draft[c.num]="";inbStSave();return t}
 var sw=el("button","b wasend","🟢 Send on WhatsApp");sw.onclick=function(){var t=logReply("whatsapp");if(t==null)return;window.open("https://wa.me/"+c.num+"?text="+encodeURIComponent(t),"_blank");render()};ft.appendChild(sw);
 if(c.email){var se2=el("button","b ghost","✉ Email");se2.onclick=function(){var t=logReply("email");if(t==null)return;window.open("mailto:"+c.email+"?subject="+encodeURIComponent("Re: your message to Isuru VFX")+"&body="+encodeURIComponent(t),"_blank");render()};ft.appendChild(se2)}
 Rr.appendChild(ft);P.appendChild(wa)};

R.homework=function(P){
 if(INB.setup||!INB.cfg.url||!INB.cfg.key){var p0=panel("📚 Homework");p0.appendChild(el("p","hint","Homework upload eka wada karanna kalin Inbox setup eka karanna one (ekama Google backend eka)."));var b0=el("button","b","💬 Inbox setup");b0.onclick=function(){go("inbox")};p0.appendChild(b0);P.appendChild(p0);return}
 if(!INB.loaded||(!INB.data&&!INB.err)){P.appendChild(el("p","hint","Homework load wenawa…"));inbFetch();return}
 var bar=el("div","row inbbar");bar.appendChild(el("span","pill"+(INB.err?" err":" ok"),INB.err?"⚠ "+INB.err:"● "+(INB.data?INB.data.homework.length:0)+" submissions · "+hwNewCount()+" new"));
 var rf=el("button","b ghost","⟳ Refresh");rf.onclick=function(){inbFetch()};bar.appendChild(rf);if(INB.data&&INB.data.drive){var dv=el("a","b ghost","📁 Drive folder");dv.href=INB.data.drive;dv.target="_blank";bar.appendChild(dv)}P.appendChild(bar);
 if(!ONLINE){if(!STU.loaded){stuLoad().then(function(){if(page==="homework")render()});}else stuPanel(P)}sgPanel(P);stuPush();
 var all=(INB.data?INB.data.homework:[]).slice().reverse();
 var f=el("div","row hwfil");var cs=el("select");cs.innerHTML='<option value="">All courses</option>';Array.from(new Set(all.map(function(x){return x.course}))).forEach(function(n){var o=el("option",null,n);o.value=n;cs.appendChild(o)});cs.value=INB.hwCourse;cs.onchange=function(){INB.hwCourse=cs.value;render()};f.appendChild(cs);
 var q=el("input");q.placeholder="🔍 Name / register no.";q.value=INB.hwQ;q.oninput=function(){INB.hwQ=q.value;clearTimeout(INB._hq);INB._hq=setTimeout(render,350)};f.appendChild(q);
 var nw=el("label","hwchk");nw.innerHTML='<input type="checkbox"'+(INB.hwNew?" checked":"")+'> New only';nw.querySelector("input").onchange=function(e){INB.hwNew=e.target.checked;render()};f.appendChild(nw);P.appendChild(f);
 var qq=INB.hwQ.toLowerCase();var list=all.filter(function(x){return (!INB.hwCourse||x.course===INB.hwCourse)&&(!qq||(x.name+" "+x.reg).toLowerCase().indexOf(qq)>=0)&&(!INB.hwNew||!INB.st.hw[x.id])});
 if(!list.length){P.appendChild(el("div","empty","Homework thama naha."));return}
 list.forEach(function(x){var card=el("div","panel hwc"+(INB.st.hw[x.id]?" done":""));var top=el("div","hwt");
  top.appendChild(el("div","wav",(x.name||"?").charAt(0).toUpperCase()));var ti=el("div","hwti");ti.appendChild(el("b",null,x.name));ti.appendChild(el("span",null,x.reg+" · "+x.course+" · "+tFull(x.time)));top.appendChild(ti);
  var ok=el("button","b "+(INB.st.hw[x.id]?"":"ghost"),INB.st.hw[x.id]?"✓ Reviewed":"Mark reviewed");ok.onclick=function(){if(INB.st.hw[x.id])delete INB.st.hw[x.id];else INB.st.hw[x.id]=1;inbStSave();inbBadge();render()};top.appendChild(ok);
  if(x.folder){var fo=el("a","b ghost","📁");fo.href=x.folder;fo.target="_blank";fo.title="Open folder in Drive";top.appendChild(fo)}card.appendChild(top);
  if(x.note)card.appendChild(el("p","hwnote","📝 "+x.note));
  var noShare=/\[Do not show in Student Gallery\]/.test(x.note||"");if(noShare)card.appendChild(el("p","hint","🔒 Student kiyala thiyenawa Gallery eke pennanna epa kiyala."));
  var g=el("div","hwg");(x.files||[]).forEach(function(fl){var wrap=el("div","hwfw");var a=el("a","hwf"+(/^video/.test(fl.mime)?" vid":""));a.href="https://drive.google.com/file/d/"+fl.id+"/view";a.target="_blank";a.title=fl.n;var im=el("img");im.loading="lazy";im.src="https://drive.google.com/thumbnail?id="+fl.id+"&sz=w480";im.onerror=function(){im.remove();a.classList.add("noth")};a.appendChild(im);if(/^video/.test(fl.mime))a.appendChild(el("span","hwpl","▶"));a.appendChild(el("small",null,(fl.size>1048576?(fl.size/1048576).toFixed(1)+" MB":Math.round(fl.size/1024)+" KB")));wrap.appendChild(a);
   if(/^image/.test(fl.mime)&&!noShare){var ab=el("button","b sm "+(INB.st.gal[fl.id]?"":"ghost"),INB.st.gal[fl.id]?"✓ In gallery":"✅ Gallery");ab.disabled=!!INB.st.gal[fl.id];ab.title="Website eke Student Gallery ekata add karanna";ab.onclick=function(){sgApprove(fl,x,ab)};wrap.appendChild(ab)}
   g.appendChild(wrap)});card.appendChild(g);P.appendChild(card)})};

/* ================= Tools (everything from the old .bat files, inside the Studio) ================= */
var TOOLS=[
 ["Website",[["github","🌐","Update website","Wenas okkoma GitHub site ekata (2 min)","hidden"],["publish","🚀","Publish to Netlify","isuruvfx.netlify.app update karanna","window"],["ftppublish","🖥","Publish to 2nd hosting","cPanel / FTP hosting ekata","window"]]],
 ["Backup",[["backup","💾","Backup now","USB / wena drive ekata full backup","hidden"],["backupdir","📁","Backup folder","Backup yana thana wenas karanna","window"],["restore","♻","Restore backup","Parana backup ekak aye ganna","window"]]],
 ["Domain & hosting",[["domain","🔗","Connect domain","isuruvfx.com site ekata connect","window"],["domaincheck","✅","Check domain","Domain / HTTPS wada da balanna","window"],["ftpsetup","⚙","2nd hosting setup","cPanel / FTP wisthara","window"]]],
 ["Academy & media",[["regsync","🧾","Sync registrations","Aluth registrations dan gannawa","hidden"],["compress","🎬","Compress video","Video eka web ekata podi karanna","window"]]],
 ["Setup",[["githubsetup","🐙","GitHub setup","Username / repo / token","window"],["netlifykey","🔑","Netlify token","Netlify token eka wenas karanna","window"],["#inbox","💬","Inbox setup","Message box + homework backend","page"]]]];
async function stRead(n){try{return jparse(await readText("status/"+n+".json"))}catch(e){return null}}
function stTime(o){if(!o||!o.time)return 0;var t=new Date(o.time);return isNaN(t)?0:t.getTime()}
async function helperAlive(){var hp=await stRead("helper2");return hp&&Date.now()-stTime(hp)<60000}
async function runTask(name,btn){if(ONLINE){toast("Meka PC eke Studio eken witharai.",4000);return}
 if(typeof dirty!=="undefined"&&dirty)await save();
 if(!(await helperAlive())){toast("⚠ Studio helper eka run wenne naha. Studio eka close karala desktop eke 'Isuru VFX Studio' icon eken aye open karanna.",10000);return}
 var watch=name==="github"?"github":"task-"+name,t0=stTime(await stRead(watch));
 try{await writeFile("status/do-"+name+".flag",String(Date.now()))}catch(e){toast("Bari una: "+e.message,6000);return}
 var def=null;TOOLS.forEach(function(g){g[1].forEach(function(x){if(x[0]===name)def=x})});var mode=def?def[4]:"hidden";
 if(mode==="window"){toast("🪟 Window eka open wenawa — ehe thiyena de karanna.",5000);return}
 var lbl=btn?btn.textContent:"";if(btn){btn.disabled=true;btn.textContent="⏳ Working…"}var n=0;
 var iv=setInterval(async function(){n++;var o=await stRead(watch);var done=o&&stTime(o)>t0&&(name==="github"||o.state==="done");
  if(done||n>200){clearInterval(iv);if(btn){btn.disabled=false;btn.textContent=lbl}
   if(name==="github"){if(o&&o.ok)doneDialog(true,"Website update una!",(o.up?o.up+" file"+(o.up>1?"s":"")+" GitHub ekata giya. ":"Okkoma kalinma online thiyenawa. ")+"Minute 1–2 kin site eke aluth ewa penawa.",o.site);else doneDialog(false,"Update eka fail una",(o&&o.message)||"Time out — internet eka check karala aye try karanna.")}
   else toast(done?(o.ok?"✅ Iwarai!":"⚠ Error ekak awa — Tools eke aye try karanna."):"⏳ Thama wenawa…",5000);if(page==="tools")render()}},3000)}
R.tools=function(P){if(ONLINE){P.appendChild(el("p","hint","Tools PC eke Studio eke witharai."));return}
 var hp=panel();hp.innerHTML='<div class="row"><span class="pill" id="hlpSt">Helper…</span><span class="hint">Me buttons wada karanne Studio eka desktop icon eken open karama.</span></div>';P.appendChild(hp);
 helperAlive().then(function(a){var s=$("#hlpSt");if(s){s.className="pill "+(a?"ok":"err");s.textContent=a?"● Helper running":"● Helper off — Studio eka desktop icon eken aye open karanna"}});
 TOOLS.forEach(function(g){var p=panel(g[0]);var gr=el("div","tgrid");g[1].forEach(function(x){var c=el("button","tcard");c.innerHTML='<span class="ti">'+x[1]+'</span><b>'+esc(x[2])+'</b><span class="hint">'+esc(x[3])+'</span><span class="tst" data-t="'+x[0]+'"></span>';
   c.onclick=function(){if(x[4]==="page"){INB.setup=true;go("inbox");return}runTask(x[0],c.querySelector("b"))};gr.appendChild(c)});p.appendChild(gr);P.appendChild(p)});
 (async function(){var map={github:"github",backup:"backup",regsync:"task-regsync",publish:"publish",domaincheck:"domain"};for(var k in map){var o=await stRead(map[k]);var s=document.querySelector('.tst[data-t="'+k+'"]');if(s&&o)s.textContent=(o.ok===false?"⚠ ":"✓ ")+(o.message?String(o.message).slice(0,48)+" · ":"")+(o.time?String(o.time).replace("T"," ").slice(5,16):"")}})()};

/* ================= Students (register numbers) — only these can upload homework ================= */
var STU={manual:[],loaded:false,busy:false,msg:""};
async function stuLoad(){if(STU.loaded||ONLINE)return;try{STU.manual=jparse(await readText("registrations/students.json"))||[]}catch(e){STU.manual=[]}STU.loaded=true}
async function stuSave(){try{await writeFile("registrations/students.json",JSON.stringify(STU.manual,null,1))}catch(e){toast("Students save bari una: "+e.message)}}
function stuAll(){var out=[],seen={};(REG.list||[]).forEach(function(r){var o=REG.st[r.id]||{};if(o.s==="ok"&&o.reg){var k=o.reg.toUpperCase();if(!seen[k]){seen[k]=1;out.push({reg:k,name:r.name||"",course:r.course||"",src:"form"})}}});
 STU.manual.forEach(function(m){var k=String(m.reg||"").toUpperCase();if(k&&!seen[k]){seen[k]=1;out.push({reg:k,name:m.name||"",course:m.course||"",src:"manual"})}});return out}
function nextReg(){var y=new Date().getFullYear(),pre="IVA-"+y+"-",mx=0;var all=[];Object.keys(REG.st||{}).forEach(function(k){if(REG.st[k].reg)all.push(REG.st[k].reg)});STU.manual.forEach(function(m){all.push(m.reg)});
 all.forEach(function(r){r=String(r||"").toUpperCase();if(r.indexOf(pre)===0){var n=parseInt(r.slice(pre.length),10);if(n>mx)mx=n}});return pre+String(mx+1).padStart(3,"0")}
async function stuPush(force){if(ONLINE||!INB.cfg.url||!INB.cfg.key||STU.busy)return;await stuLoad();if(!REG.loaded){try{await regLoad()}catch(e){}}
 var list=stuAll().map(function(x){return {reg:x.reg,name:x.name,course:x.course}}),hs=JSON.stringify(list);if(!force&&hs===INB.st.stuHash)return;STU.busy=true;
 try{var j=await (await fetch(INB.cfg.url,{method:"POST",body:JSON.stringify({type:"students",key:INB.cfg.key,list:list})})).json();if(!j.ok)throw new Error(j.error||"error");INB.st.stuHash=hs;inbStSave();STU.msg="✓ "+j.count+" students synced";if(force)toast("✅ Students "+j.count+" website ekata sync una",4000)}
 catch(e){STU.msg="⚠ Sync failed: "+(e.message||e)}finally{STU.busy=false;var m=$("#stuMsg");if(m)m.textContent=STU.msg}}

function stuPanel(P){var p=panel("🎓 Students — register numbers","Me list eke thiyena register numbers walata witharai homework upload karanna puluwan");
 var all=stuAll();var top=el("div","row");top.appendChild(el("span","pill ok",all.length+" students"));var sy=el("button","b ghost sm","⟳ Sync to website");sy.onclick=function(){stuPush(true)};top.appendChild(sy);var sm=el("span","hint",STU.msg||"");sm.id="stuMsg";top.appendChild(sm);p.appendChild(top);
 p.appendChild(el("p","hint","Registrations page eke ✅ Confirm kalama register number eka auto hadenawa. Cash dila awa students la mehema at eken add karanna:"));
 var f=el("div","row stuadd");var nm=el("input");nm.placeholder="Student name";var cs=el("select");((D.academy&&D.academy.courses)||[]).forEach(function(c){if(c.name){var o=el("option",null,c.name);o.value=c.name;cs.appendChild(o)}});
 var rg=el("input");rg.value=nextReg();rg.style.maxWidth="160px";var ad=el("button","b sm","＋ Add student");
 ad.onclick=async function(){if(!nm.value.trim()){toast("Nama denna",2500);return}var k=rg.value.trim().toUpperCase();if(stuAll().some(function(x){return x.reg===k})){toast("Me register number eka kalinma thiyenawa",3500);return}
  STU.manual.push({reg:k,name:nm.value.trim(),course:cs.value});await stuSave();toast("✅ "+k+" add una",3000);render();stuPush()};
 [nm,cs,rg,ad].forEach(function(x){f.appendChild(x)});p.appendChild(f);
 if(all.length){var t=el("div","stulist");all.forEach(function(x){var r=el("div","stur");r.appendChild(el("b",null,x.reg));r.appendChild(el("span",null,x.name));r.appendChild(el("span","hint",x.course+(x.src==="form"?" · form":" · manual")));
   if(x.src==="manual"){var dl=el("button","ib","✕");dl.title="Remove";dl.onclick=function(){confirmBtn(dl,async function(){STU.manual=STU.manual.filter(function(m){return String(m.reg).toUpperCase()!==x.reg});await stuSave();render();stuPush()})};r.appendChild(dl)}t.appendChild(r)});p.appendChild(t)}
 P.appendChild(p)}

function sgPanel(P){D.academy=D.academy||{};var G=D.academy.studentGallery=D.academy.studentGallery||[];
 var p=panel("🖼 Student Gallery — website eke penna images ("+G.length+")","Homework eke images yata ✅ Gallery button eken add karanna. Website eke Academy page eke 'Student Gallery' widiyata penawa.");
 if(!G.length){p.appendChild(el("div","empty","Thama images naha."));P.appendChild(p);return}
 var g=el("div","mg");G.forEach(function(x,i){var t=thumbEl(x.src);t.appendChild(ctls(G,i,function(){G.splice(i,1);if(x.fid)delete INB.st.gal[x.fid];inbStSave();changed();render();if(typeof cleanup==="function")cleanup(x.src)}));var u=el("div","under");u.appendChild(el("small",null,(x.name||"")+(x.course?" · "+x.course:"")));t.appendChild(u);g.appendChild(t)});p.appendChild(g);P.appendChild(p)}

async function sgApprove(fl,x,btn){if(INB.st.gal[fl.id])return;btn.disabled=true;btn.textContent="⏳ Adding…";
 try{var j=await (await fetch(INB.cfg.url+"?a=file&key="+encodeURIComponent(INB.cfg.key)+"&id="+encodeURIComponent(fl.id))).json();if(!j.ok)throw new Error(j.error||"download failed");
  var bin=atob(j.b64),u8=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);var file=new File([u8],j.name||"student.jpg",{type:j.mime||"image/jpeg"});
  var src=await addMedia(file,"stu",1800);D.academy=D.academy||{};D.academy.studentGallery=D.academy.studentGallery||[];
  D.academy.studentGallery.push({src:src,name:String(x.name||"").trim().split(/\s+/)[0],course:x.course||"",date:String(x.time||"").slice(0,10),fid:fl.id});
  INB.st.gal[fl.id]=1;inbStSave();changed();toast("✅ Student Gallery ekata add una. Website ekata yawanna 🌐 Update website karanna.",7000);render()}
 catch(e){toast("⚠ Add karanna bari una: "+(e.message||e),7000);btn.disabled=false;btn.textContent="✅ Gallery"}}


/* ---- big "done" popup at the top with a sound + OK button ---- */
function chime(ok){try{var C=new (window.AudioContext||window.webkitAudioContext)(),t=C.currentTime;(ok?[[523.25,0],[659.25,.12],[783.99,.24],[1046.5,.38]]:[[392,0],[311.13,.2]]).forEach(function(n){var o=C.createOscillator(),g=C.createGain();o.type="sine";o.frequency.value=n[0];o.connect(g);g.connect(C.destination);g.gain.setValueAtTime(.0001,t+n[1]);g.gain.exponentialRampToValueAtTime(.22,t+n[1]+.02);g.gain.exponentialRampToValueAtTime(.0001,t+n[1]+(ok?.55:.7));o.start(t+n[1]);o.stop(t+n[1]+.8)})}catch(e){}}
function doneDialog(ok,title,text,link){var old=document.getElementById("doneDlg");if(old)old.remove();
 var w=el("div","donedlg "+(ok?"ok":"err"));w.id="doneDlg";var b=el("div","ddbox");b.appendChild(el("div","ddic",ok?"✅":"⚠️"));b.appendChild(el("h3",null,title));b.appendChild(el("p",null,text));
 var r=el("div","row");r.style.justifyContent="center";if(ok&&link){var a=el("a","b ghost","🌐 Open website");a.href=link;a.target="_blank";r.appendChild(a)}var k=el("button","b","OK");k.onclick=function(){w.classList.remove("on");setTimeout(function(){w.remove()},300)};r.appendChild(k);b.appendChild(r);w.appendChild(b);document.body.appendChild(w);
 requestAnimationFrame(function(){w.classList.add("on")});chime(ok);setTimeout(function(){k.focus()},50);
 if(document.hidden&&"Notification" in window&&Notification.permission==="granted"){try{new Notification(title,{body:text})}catch(e){}}}


/* ---- hidden copyright info (EXIF Artist/Copyright + XMP rights) added to every image the Studio saves — lossless ---- */
var CP_OWNER="Isuru Sampath",CP_RIGHTS="© "+new Date().getFullYear()+" Isuru Sampath / Isuru VFX. All rights reserved. Do not copy or reuse without permission.",CP_URL="https://isuruvfx.com/";
function cpXmp(){var r=CP_RIGHTS.replace(/&/g,"&amp;").replace(/</g,"&lt;");return new TextEncoder().encode('<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/" xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/" xmpRights:Marked="True" xmpRights:WebStatement="'+CP_URL+'" photoshop:Credit="Isuru VFX"><dc:creator><rdf:Seq><rdf:li>'+CP_OWNER+'</rdf:li></rdf:Seq></dc:creator><dc:rights><rdf:Alt><rdf:li xml:lang="x-default">'+r+'</rdf:li></rdf:Alt></dc:rights><xmpRights:UsageTerms><rdf:Alt><rdf:li xml:lang="x-default">'+r+'</rdf:li></rdf:Alt></xmpRights:UsageTerms></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>')}
function cpAscii(t){var a=[];for(var i=0;i<t.length;i++){var c=t.charCodeAt(i);a.push(c===169?40:c<128?c:63)}return a}
function cpExif(){var vals=[[0x013B,cpAscii(CP_OWNER).concat([0])],[0x8298,(function(){var a=cpAscii(CP_RIGHTS.replace("©","(c)"));a.push(0);return a})()]];var n=vals.length,dataOff=8+2+n*12+4,ents=[],blob=[];
 function u16(v){return [v&255,v>>8&255]}function u32(v){return [v&255,v>>8&255,v>>16&255,v>>>24&255]}
 vals.forEach(function(t){ents=ents.concat(u16(t[0]),u16(2),u32(t[1].length),u32(dataOff+blob.length));blob=blob.concat(t[1]);if(blob.length%2)blob.push(0)});
 return new Uint8Array([73,73,42,0].concat(u32(8),u16(n),ents,u32(0),blob))}
function cpCat(arrs){var n=0;arrs.forEach(function(a){n+=a.length});var o=new Uint8Array(n),p=0;arrs.forEach(function(a){o.set(a,p);p+=a.length});return o}
function cpHas(b){var m=new TextEncoder().encode(CP_OWNER);outer:for(var i=0;i<b.length-m.length;i++){for(var j=0;j<m.length;j++)if(b[i+j]!==m[j])continue outer;return true}return false}
function cpWebp(b){var dv=new DataView(b.buffer,b.byteOffset,b.byteLength);if(String.fromCharCode(b[0],b[1],b[2],b[3],b[8],b[9],b[10],b[11])!=="RIFFWEBP")return null;var ch=[],i=12;
 while(i+8<=b.length){var id=String.fromCharCode(b[i],b[i+1],b[i+2],b[i+3]),sz=dv.getUint32(i+4,true);ch.push([id,b.subarray(i+8,i+8+sz)]);i+=8+sz+(sz&1)}
 var ids=ch.map(function(c){return c[0]});if(ids.indexOf("ANIM")>=0)return null;ch=ch.filter(function(c){return c[0]!=="EXIF"&&c[0]!=="XMP "});
 if(ch[0][0]!=="VP8X"){var d=ch[0][1],w,h,alpha=ids.indexOf("ALPH")>=0;if(ch[0][0]==="VP8 "){w=(d[6]|d[7]<<8)&0x3FFF;h=(d[8]|d[9]<<8)&0x3FFF}else if(ch[0][0]==="VP8L"){var bits=(d[1]|d[2]<<8|d[3]<<16|d[4]<<24)>>>0;w=(bits&0x3FFF)+1;h=((bits>>>14)&0x3FFF)+1;alpha=alpha||!!((bits>>>28)&1)}else return null;
  var v=new Uint8Array(10);v[0]=alpha?0x10:0;v[4]=(w-1)&255;v[5]=(w-1)>>8&255;v[6]=(w-1)>>16&255;v[7]=(h-1)&255;v[8]=(h-1)>>8&255;v[9]=(h-1)>>16&255;ch.unshift(["VP8X",v])}
 var x=new Uint8Array(ch[0][1]);x[0]|=0x0C;ch[0][1]=x;ch.push(["EXIF",cpExif()]);ch.push(["XMP ",cpXmp()]);
 var parts=[];ch.forEach(function(c){var hd=new Uint8Array(8);for(var k=0;k<4;k++)hd[k]=c[0].charCodeAt(k);new DataView(hd.buffer).setUint32(4,c[1].length,true);parts.push(hd,c[1]);if(c[1].length&1)parts.push(new Uint8Array(1))});
 var body=cpCat(parts),hdr=new Uint8Array(12);hdr.set([82,73,70,70]);new DataView(hdr.buffer).setUint32(4,4+body.length,true);hdr.set([87,69,66,80],8);return cpCat([hdr,body])}
function cpJpeg(b){if(b[0]!==0xFF||b[1]!==0xD8)return null;var i=2;while(i+4<=b.length&&b[i]===0xFF&&b[i+1]===0xE0)i+=2+(b[i+2]<<8|b[i+3]);
 function seg(p){var h=new Uint8Array(4);h[0]=0xFF;h[1]=0xE1;h[2]=(p.length+2)>>8;h[3]=(p.length+2)&255;return cpCat([h,p])}
 var te=new TextEncoder();return cpCat([b.subarray(0,i),seg(cpCat([te.encode("Exif"),new Uint8Array(2),cpExif()])),seg(cpCat([te.encode("http://ns.adobe.com/xap/1.0/"),new Uint8Array(1),cpXmp()])),b.subarray(i)])}
async function copyMark(f){if(!f||!/^image\/(webp|jpeg)$/.test(f.type||""))return f;var b=new Uint8Array(await f.arrayBuffer());if(cpHas(b))return f;
 var o=f.type==="image/webp"?cpWebp(b):cpJpeg(b);if(!o)return f;return new File([o],f.name||("image."+(f.type==="image/webp"?"webp":"jpg")),{type:f.type})}

/* ================= 🎓 Master — private, encrypted lessons for the Academy (PC Studio) ================= */
var MST={loaded:false,data:null,sec:null,cur:0,sel:null,prev:false,saveT:null,busy:false};
var MST_FORMAT=["Write an AI class lesson for my Isuru VFX Academy in EXACTLY this format (plain text, no extra talk before or after):","",
"# <Lesson title>","Summary: <one short sentence>","","## <Section heading>","<normal paragraphs, short and simple>","- bullet points are fine","1. numbered steps are fine","","```prompt","<a prompt the students copy into ChatGPT / Veo / Seedance>","```","","```negative","<optional negative prompt>","```","","> <a tip box for students>","","<a YouTube link alone on its own line becomes a video>","","Rules: use ## for sections, **bold** for key words, keep English simple (students are Sri Lankan beginners), put every prompt inside ```prompt blocks, no tables, no HTML."].join("\n");
function mstId(){return "L"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function mstDefaults(){var cs=((D.academy&&D.academy.courses)||[]).filter(function(c){return c&&c.name}).slice(0,3).map(function(c){return c.name});while(cs.length<3)cs.push("Course "+(cs.length+1));
 return {courses:cs.map(function(n,i){return {id:"c"+(i+1),name:n,lessons:[]}})}}
async function mstLoad(){if(MST.loaded)return;try{MST.data=jparse(await readText("master/lessons.json"))}catch(e){MST.data=null}if(!MST.data||!MST.data.courses)MST.data=mstDefaults();
 try{MST.sec=jparse(await readText("master/secret.json"))}catch(e){MST.sec=null}MST.loaded=true}
function mstSave(){clearTimeout(MST.saveT);MST.saveT=setTimeout(async function(){try{await writeFile("master/lessons.json",JSON.stringify(MST.data));MST.data._dirty=true;var s=$("#mstSt");if(s)s.textContent="● Saved on PC · not published yet"}catch(e){toast("Save bari una: "+e.message)}},500)}
function mstLesson(){var c=MST.data.courses[MST.cur];return c?(c.lessons||[]).filter(function(l){return l.id===MST.sel})[0]:null}
function blobToDataURL(b){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(r.result)};r.onerror=no;r.readAsDataURL(b)})}

async function mstSetPassword(user,pass){var salt=MLITE.rnd(16),k=await MLITE.deriveKey(user,pass,salt,MLITE.ITER,true);
 MST.sec={user:user.trim(),salt:MLITE.b64(salt),iter:MLITE.ITER,keyRaw:await MLITE.exportKey(k),set:new Date().toISOString()};await writeFile("master/secret.json",JSON.stringify(MST.sec))}
async function mstPublish(alsoUpload){if(!MST.sec){toast("Mulinma username + password set karanna",4000);return false}MST.busy=true;
 try{var key=await MLITE.importKey(MST.sec.keyRaw);
  var index={updated:new Date().toISOString(),courses:MST.data.courses.map(function(c){return {id:c.id,name:c.name,lessons:(c.lessons||[]).map(function(l){return {id:l.id,title:l.title,summary:l.summary||""}})}})};
  for(var ci=0;ci<MST.data.courses.length;ci++){var ls=MST.data.courses[ci].lessons||[];for(var li=0;li<ls.length;li++){var l=ls[li];
    await writeFile("website/master/"+l.id+".js","window.__ML=window.__ML||{};window.__ML["+JSON.stringify(l.id)+"]="+JSON.stringify(await MLITE.enc(key,{title:l.title,summary:l.summary||"",body:l.body||"",images:l.images||[]}))+";\n")}}
  await writeFile("website/master/vault.js","window.__MV="+JSON.stringify({v:1,salt:MST.sec.salt,iter:MST.sec.iter,box:await MLITE.enc(key,index)})+";\n");
  MST.data._dirty=false;await writeFile("master/lessons.json",JSON.stringify(MST.data));
  if(alsoUpload&&typeof runTask==="function"){runTask("github",null);toast("🔒 Lessons lock una. Website ekata upload wenawa…",6000)}else toast("🔒 Lessons lock karala save una. Online danna 🌐 Update website.",6000);return true}
 catch(e){toast("⚠ Lock karanna bari una: "+(e.message||e),8000);return false}finally{MST.busy=false;if(page==="master")render()}}

R.master=function(P){
 if(ONLINE){P.appendChild(el("p","hint","🎓 Master lessons liyanna / lock karanna puluwan PC eke Studio eken witharai (security nisa)."));return}
 if(!MST.loaded){P.appendChild(el("p","hint","Loading…"));mstLoad().then(function(){if(page==="master")render()});return}
 /* ---- top: status + publish ---- */
 var top=panel("🎓 Master — oyage private lessons","Website eke master.html eke penawa. Username + password nathuwa kawurutawath kiyawanna ba (AES-256 encrypted).");
 var r=el("div","row");var st=el("span","pill "+(MST.sec?(MST.data._dirty?"busy":"ok"):"err"),MST.sec?(MST.data._dirty?"● Wenas thiyenawa — publish karanna":"● Locked & ready"):"● Password set karala naha");st.id="mstSt";r.appendChild(st);
 var pb=el("button","b","🔒 Lock & publish");pb.disabled=!MST.sec||MST.busy;pb.onclick=function(){mstPublish(true)};r.appendChild(pb);
 var op=el("a","b ghost","👁 Open Master page");op.href=window.SITE_REL+"master.html";op.target="_blank";r.appendChild(op);
 var cf=el("button","b ghost","📋 Lesson format (Claude chat ekata)");cf.onclick=function(){navigator.clipboard.writeText(MST_FORMAT).then(function(){toast("Format eka copy una. Wena Claude chat ekata paste karala, ita yatin lesson eka mokakda kiyanna.",8000)})};r.appendChild(cf);
 top.appendChild(r);P.appendChild(top);

 /* ---- password + login image ---- */
 var sp=panel(MST.sec?"🔑 Login: "+MST.sec.user:"🔑 Username & password set karanna","Password eka wenas karanna puluwan me Studio eken witharai. Wenas kalama okkoma lessons aluth password eken aye lock wenawa.");
 var g=el("div","row mstpw");var iu=el("input");iu.placeholder="Username";iu.value=MST.sec?MST.sec.user:"";iu.autocomplete="off";var ip=el("input");ip.type="password";ip.placeholder="New password (12+ akuru)";ip.autocomplete="new-password";var ip2=el("input");ip2.type="password";ip2.placeholder="Password aye";ip2.autocomplete="new-password";
 var sb=el("button","b"+(MST.sec?" ghost":""),MST.sec?"🔁 Change password":"✅ Set password");
 sb.onclick=async function(){var u=iu.value.trim(),p=ip.value;if(u.length<3){toast("Username eka akuru 3+ wenna one",3500);return}if(p.length<12){toast("Password eka akuru 12k wath one (dikkata thiyanna, e.g. Isuru-Ramayana-2027!)",6000);return}if(p!==ip2.value){toast("Passwords dekama samana na",3500);return}
  sb.disabled=true;sb.textContent="⏳ …";try{await mstSetPassword(u,p);ip.value=ip2.value="";toast("✅ Password set una. Dan lessons lock wenawa…",5000);await mstPublish(false)}catch(e){toast("Bari una: "+e.message,6000)}finally{sb.disabled=false;render()}};
 [iu,ip,ip2,sb].forEach(function(x){g.appendChild(x)});sp.appendChild(g);
 sp.appendChild(el("p","hint","⚠️ Password eka kisi kenekta kiyanna epa, Chrome eke save karanna epa. Amathaka unoth: methanin aluth ekak set karanna (lessons PC eke araksha sahithai)."));
 var li=el("div","row");li.style.marginTop="10px";var lt=D.master&&D.master.loginImage;if(lt){var th=thumbEl(lt);th.style.width="120px";li.appendChild(th)}
 var lb=el("button","b ghost",lt?"🖼 Login image wenas karanna":"🖼 Login image eka (PNG) upload karanna");lb.onclick=async function(){var fs=await pickFiles("image/*",false);if(!fs||!fs.length)return;try{var src=await addMedia(fs[0],"master",2600,{keep:/png$/i.test(fs[0].type)||/\.png$/i.test(fs[0].name)});D.master=D.master||{};D.master.loginImage=src;changed();render();toast("✅ Login image eka damma",3000)}catch(e){toast(e.message,6000)}};li.appendChild(lb);
 var bgs=D.master&&D.master.loginBg;if(bgs){var tb2=thumbEl(bgs);tb2.style.width="160px";li.appendChild(tb2)}
 var bb=el("button","b ghost",bgs?"🌌 Background art wenas karanna":"🌌 Background art (2D fantasy) upload karanna");bb.onclick=async function(){var fs=await pickFiles("image/*",false);if(!fs||!fs.length)return;try{var src=await addMedia(fs[0],"masterbg",2600);D.master=D.master||{};D.master.loginBg=src;changed();render();toast("✅ Background art eka damma",3000)}catch(e){toast(e.message,6000)}};li.appendChild(bb);
 if(bgs){var ow=el("label","hint");ow.style.cssText="display:flex;align-items:center;gap:8px";ow.appendChild(document.createTextNode("Brightness"));var orr=el("input");orr.type="range";orr.min=10;orr.max=100;orr.value=Math.round(((D.master.bgOpacity!=null)?D.master.bgOpacity:.45)*100);var ov=el("b",null,orr.value+"%");orr.oninput=function(){D.master.bgOpacity=(+orr.value)/100;ov.textContent=orr.value+"%";clearTimeout(MST.ot);MST.ot=setTimeout(changed,400)};ow.appendChild(orr);ow.appendChild(ov);li.appendChild(ow)}
 if(bgs){var rb=el("button","ib","✕");rb.title="Remove background";rb.onclick=function(){confirmBtn(rb,function(){delete D.master.loginBg;changed();render()})};li.appendChild(rb)}
 sp.appendChild(li);P.appendChild(sp);

 /* ---- courses (3 sub pages) ---- */
 var tabs=el("div","row msttabs");MST.data.courses.forEach(function(c,i){var b=el("button","b "+(i===MST.cur?"":"ghost"),(c.name||"Course")+" ("+(c.lessons||[]).length+")");b.onclick=function(){MST.cur=i;MST.sel=null;MST.prev=false;render()};tabs.appendChild(b)});P.appendChild(tabs);
 var C=MST.data.courses[MST.cur];C.lessons=C.lessons||[];
 var cn=el("div","row");cn.style.margin="0 0 14px";var ci=el("input");ci.value=C.name;ci.className="mstcn";ci.title="Course nama";ci.onchange=function(){C.name=ci.value.trim()||C.name;mstSave();render()};cn.appendChild(el("span","hint","Course nama:"));cn.appendChild(ci);P.appendChild(cn);

 var wrap=el("div","mstw");var L=el("div","mstl panel"),E=el("div","mste panel");wrap.appendChild(L);wrap.appendChild(E);P.appendChild(wrap);
 var nb=el("button","b sm","＋ New lesson");nb.onclick=function(){var l={id:mstId(),title:"New lesson",summary:"",body:"## Introduction\n\n",images:[]};C.lessons.push(l);MST.sel=l.id;MST.prev=false;mstSave();render()};
 var pa=el("button","b ghost sm","📥 Paste from Claude");pa.onclick=function(){var m=modal('<h3 style="margin-top:0">📥 Claude dunna lesson eka paste karanna</h3><textarea id="mstPaste" rows="14" style="width:100%;font:13px/1.5 ui-monospace,Consolas,monospace" placeholder="# Lesson title&#10;Summary: ...&#10;&#10;## ..."></textarea><div class="row" style="margin-top:12px"><button class="b" id="mstPOk">✅ Add lesson</button><button class="b ghost" id="mstPNo">Cancel</button></div>');
  $("#mstPNo").onclick=closeModal;$("#mstPOk").onclick=function(){var t=$("#mstPaste").value.replace(/\r/g,"").trim();if(!t){closeModal();return}t=t.replace(/^```(?:markdown|md)?\n([\s\S]*)\n```$/,"$1");var lines=t.split("\n"),title="New lesson",sum="";
   if(/^#\s+/.test(lines[0])){title=lines.shift().replace(/^#\s+/,"").trim()}while(lines.length&&!lines[0].trim())lines.shift();if(/^summary\s*:/i.test(lines[0]||""))sum=lines.shift().replace(/^summary\s*:\s*/i,"").trim();
   var l={id:mstId(),title:title,summary:sum,body:lines.join("\n").trim()+"\n",images:[]};C.lessons.push(l);MST.sel=l.id;MST.prev=true;mstSave();closeModal();render();toast("✅ Lesson add una. Images danna one nam 🖼 Image button eka.",6000)}};
 var lh=el("div","row");lh.style.marginBottom="10px";lh.appendChild(nb);lh.appendChild(pa);L.appendChild(lh);
 if(!C.lessons.length)L.appendChild(el("div","empty","Thama lessons naha."));
 C.lessons.forEach(function(l,i){var it=el("div","mstli"+(l.id===MST.sel?" on":""));it.appendChild(el("span","mstk",MLITE.letter(i)));var tt=el("div","mstt");tt.appendChild(el("b",null,l.title||"Lesson"));if(l.summary)tt.appendChild(el("small",null,l.summary));it.appendChild(tt);
  var ct=el("div","mstc");[["↑",-1],["↓",1]].forEach(function(o){var b=el("button","ib",o[0]);b.onclick=function(e){e.stopPropagation();var j=i+o[1];if(j<0||j>=C.lessons.length)return;var t=C.lessons[i];C.lessons[i]=C.lessons[j];C.lessons[j]=t;mstSave();render()};ct.appendChild(b)});
  var dl=el("button","ib","✕");dl.title="Delete";dl.onclick=function(e){e.stopPropagation();confirmBtn(dl,function(){C.lessons.splice(i,1);if(MST.sel===l.id)MST.sel=null;mstSave();render()})};ct.appendChild(dl);it.appendChild(ct);
  it.onclick=function(){MST.sel=l.id;MST.prev=false;render()};L.appendChild(it)});

 var l=mstLesson();if(!l){E.appendChild(el("div","empty","← Lesson ekak thoranna, nathnam ＋ New lesson"));return}
 var idx=C.lessons.indexOf(l);E.appendChild(el("div","hint","Lesson "+MLITE.letter(idx)+" · "+C.name));
 E.appendChild(field("Title",l.title,function(v){l.title=v;mstSave()}));E.appendChild(field("Summary (one line)",l.summary,function(v){l.summary=v;mstSave()}));
 var tb=el("div","row msttb");var ta;
 function ins(t){var s=ta.selectionStart||ta.value.length,e2=ta.selectionEnd||s;ta.value=ta.value.slice(0,s)+t+ta.value.slice(e2);ta.selectionStart=ta.selectionEnd=s+t.length;ta.focus();l.body=ta.value;mstSave()}
 [["## Heading","\n## Heading\n"],["✨ Prompt","\n```prompt\nYour prompt here\n```\n"],["⛔ Negative","\n```negative\nblurry, distorted hands\n```\n"],["💡 Tip","\n> Tip text\n"],["• List","\n- point one\n- point two\n"],["▶ YouTube","\nhttps://youtu.be/VIDEO_ID\n"]].forEach(function(o){var b=el("button","b ghost sm",o[0]);b.onclick=function(){if(MST.prev){MST.prev=false;render();return}ins(o[1])};tb.appendChild(b)});
 var ib=el("button","b ghost sm","🖼 Image");ib.onclick=async function(){var fs=await pickFiles("image/*",true);if(!fs||!fs.length)return;l.images=l.images||[];
  for(var k=0;k<fs.length;k++){try{var bl=await shrink(fs[k],1600,.82);var du=await blobToDataURL(bl);l.images.push(du);var n=l.images.length-1;if(ta)ins("\n![Image caption](img:"+n+")\n");else l.body+="\n![Image caption](img:"+n+")\n"}catch(e){toast(e.message,5000)}}mstSave();render()};tb.appendChild(ib);
 var pv=el("button","b sm "+(MST.prev?"":"ghost"),MST.prev?"✏ Edit":"👁 Preview");pv.onclick=function(){MST.prev=!MST.prev;render()};tb.appendChild(pv);E.appendChild(tb);
 if(MST.prev){var pr=el("div","mstprev");pr.innerHTML=MLITE.render(l.body,l.images);MLITE.wireCopy(pr);E.appendChild(pr)}
 else{ta=el("textarea","mstta");ta.value=l.body||"";ta.rows=24;ta.spellcheck=false;ta.oninput=function(){l.body=ta.value;mstSave()};E.appendChild(ta)}
 if((l.images||[]).some(Boolean)){var ig=el("div","mstimgs");(l.images||[]).forEach(function(src,n){if(!src)return;var w=el("div","mstimg");var im=el("img");im.src=src;w.appendChild(im);w.appendChild(el("small",null,"img:"+n));var x=el("button","ib","✕");x.title="Remove image";x.onclick=function(){confirmBtn(x,function(){l.images[n]=null;mstSave();render()})};w.appendChild(x);ig.appendChild(w)});E.appendChild(el("div","hint","Images (text eke ![caption](img:N) kiyala thiyena thanata penawa):"));E.appendChild(ig)}
};

/* ================= 🎯 Position & Scale — move / resize character PNGs in the live preview ================= */
var LAY={slot:null,hold:false,ready:false};
var LAY_SLOTS=[
 ["aboutSide","About — character","about.html","about"],
 ["expSide","Experience — characters","about.html","experience"],
 ["eduSide","Education — character","about.html","education"],
 ["contactLeft","Contact — left character","index.html","contact"],
 ["contactRight","Contact — right character","index.html","contact"],
 ["masterImg","Master login — oyage photo","master.html",""],
 ["masterBg","Master login — background art","master.html",""],
 ["masterTitle","Master login — loku title","master.html",""]];
function layFrame(){return $("#lvFrame")}
function layPost(msg){var f=layFrame();try{f.contentWindow.postMessage(msg,"*")}catch(e){}}
function layOpen(slot){var d=LAY_SLOTS.filter(function(s){return s[0]===slot})[0];if(!d)return;LAY.slot=slot;LAY.ready=false;
 if(LV.hidden){LV.hidden=false;LS.set("lvHidden",false);lvApply()}if(LV.mode!=="desk"){LV.mode="desk";lvFit()}
 LAY.hold=true;LV.file=d[2];LV.hash=d[3];var f=layFrame();f.onload=function(){LV.ready=true};f.src=window.SITE_REL+d[2]+"?preview=1&lay=1&v="+Date.now()+(d[3]?"#"+d[3]:"")}
addEventListener("message",function(ev){var m=ev.data||{};if(!m.type||String(m.type).indexOf("ivLayout")!==0)return;
 if(m.type==="ivLayoutHello"&&page==="layout"&&LAY.slot){layPost({type:"ivLayout",layout:D.layout||{}});layPost({type:"ivLayoutEdit",slot:LAY.slot})}
 if(m.type==="ivLayoutReady"){LAY.ready=true;var s=$("#layMsg");if(s)s.textContent="✋ Preview eke image eka drag karanna (move) · mouse wheel (size)"}
 if(m.type==="ivLayoutMissing"){var s2=$("#layMsg");if(s2)s2.textContent="⚠ Me image eka thama site eke naha (upload karala naha)."}
 if(m.type==="ivLayoutSet"&&m.slot){D.layout=D.layout||{};D.layout[m.slot]={x:+m.v.x||0,y:+m.v.y||0,s:+m.v.s||1};changed();laySync()}});
function laySync(){var v=(D.layout||{})[LAY.slot]||{x:0,y:0,s:1};[["x",v.x],["y",v.y],["s",Math.round((v.s||1)*100)]].forEach(function(o){var r=$("#lay_"+o[0]),n=$("#layv_"+o[0]);if(r)r.value=o[1];if(n)n.textContent=o[0]==="s"?o[1]+"%":o[1]+"%"})}
/* drag a cover image/video to choose what shows in the hero slideshow. Saved as D.coverPos[src]={d:{x,y,z},m:{x,y,z}} */
var ALIGN_DEV="d",ALIGN_PREV=null;
function coverAlign(i){var c=D.covers[i];if(!c)return;var dev=ALIGN_DEV,vid=c.type==="video"||isVid(c.src);
  var ratio=dev==="m"?0.52:Math.max(1.4,Math.min(2.4,(screen.width||1920)/((screen.height||1080)*0.84)));
  var box=modal('<div class="alhead"><b>✥ Cover '+(i+1)+' / '+D.covers.length+'</b><span class="alsp"></span></div><div class="alframe'+(dev==="m"?" mob":"")+'"></div><div class="alzoom"><span>🔍 Zoom</span><input type="range" min="100" max="250" step="1"><b></b></div><p class="si alhint">Mouse එකෙන් image එක අල්ලලා ඇදලා තියන්න. Scroll කළාම zoom වෙනවා. පැත්තට හෝ උඩ පහළ යන්නේ නැත්නම් ටිකක් zoom කරන්න.</p><div class="row alfoot"></div>');
  box.classList.add("alignbox");
  var fr=box.querySelector(".alframe");fr.style.aspectRatio=String(ratio);fr.style.width="min(100%, calc(62vh * "+ratio+"))";
  var m=document.createElement(vid?"video":"img");if(vid){m.muted=true;m.loop=true;m.autoplay=true;m.playsInline=true}m.draggable=false;m.src=mediaUrl(c.src);fr.appendChild(m);
  var guide=el("div","alguide","Website text / buttons");fr.appendChild(guide);
  var z=box.querySelector("input"),zl=box.querySelector(".alzoom b");
  function get(){var a=(D.coverPos||{})[c.src];var p=(a&&a[dev])||{};return {x:p.x==null?50:p.x,y:p.y==null?50:p.y,z:p.z||1}}
  var v=get();
  function paint(){var at=v.x+"% "+v.y+"%";m.style.objectPosition=at;m.style.transformOrigin=at;m.style.transform="scale("+v.z+")";z.value=Math.round(v.z*100);zl.textContent=z.value+"%"}
  function keep(){D.coverPos=D.coverPos||{};var a=D.coverPos[c.src]=D.coverPos[c.src]||{};if(v.x===50&&v.y===50&&v.z===1)delete a[dev];else a[dev]={x:v.x,y:v.y,z:v.z};if(!a.d&&!a.m)delete D.coverPos[c.src];changed()}
  function clamp(n){return Math.round(Math.max(0,Math.min(100,n))*10)/10}
  function zoom(n){v.z=Math.round(Math.max(1,Math.min(2.5,n))*100)/100;paint()}
  paint();
  var drag=null;
  fr.onpointerdown=function(e){e.preventDefault();fr.setPointerCapture(e.pointerId);drag={px:e.clientX,py:e.clientY,x:v.x,y:v.y}};
  fr.onpointermove=function(e){if(!drag)return;var W=fr.clientWidth,H=fr.clientHeight,iw=m.naturalWidth||m.videoWidth,ih=m.naturalHeight||m.videoHeight;if(!iw||!ih)return;
    var s=Math.max(W/iw,H/ih),ox=iw*s*v.z-W,oy=ih*s*v.z-H;
    if(ox>1)v.x=clamp(drag.x-(e.clientX-drag.px)/ox*100);if(oy>1)v.y=clamp(drag.y-(e.clientY-drag.py)/oy*100);paint()};
  fr.onpointerup=fr.onpointercancel=function(){if(drag&&(v.x!==drag.x||v.y!==drag.y))keep();drag=null};
  fr.onwheel=function(e){e.preventDefault();zoom(v.z+(e.deltaY<0?0.05:-0.05));keep()};
  z.oninput=function(){zoom(z.value/100)};z.onchange=keep;
  function done(){$("#modal").onclick=ALIGN_PREV;ALIGN_PREV=null;closeModal();box.classList.remove("alignbox");render()}
  function btn(label,cls,fn,where){var b=el("button","b sm "+cls,label);b.onclick=fn;where.appendChild(b);return b}
  var sp=box.querySelector(".alsp");
  [["d","🖥 Computer"],["m","📱 Phone"]].forEach(function(o){btn(o[1],dev===o[0]?"":"ghost",function(){ALIGN_DEV=o[0];coverAlign(i)},sp)});
  var ft=box.querySelector(".alfoot");
  btn("← Previous","ghost",function(){coverAlign((i-1+D.covers.length)%D.covers.length)},ft);
  btn("Next →","ghost",function(){coverAlign((i+1)%D.covers.length)},ft);
  btn("↺ Reset","ghost",function(){v={x:50,y:50,z:1};paint();keep()},ft);
  btn("✓ Done","",done,ft);
  ALIGN_PREV=ALIGN_PREV||$("#modal").onclick;$("#modal").onclick=function(e){if(e.target.id==="modal"&&!$("#upm"))done()}}

R.layout=function(P){if(!D.layout)D.layout={};
 var p=panel("🎯 Position & Scale","Characters / PNG images dan thiyena thanin move karanna, loku podi karanna. Computer view eke witharai (phone view eka auto hadenawa).");
 p.appendChild(el("p","hint","1) Yata image ekak thoranna  2) Dakunu paththe live preview eke ehi image eka ⟶ drag karala thiyanna ona thanata gena yanna, mouse wheel eken loku / podi karanna  3) Save auto wenawa, ita passe 🌐 Update website."));
 var g=el("div","tgrid");LAY_SLOTS.forEach(function(s){var b=el("button","tcard"+(LAY.slot===s[0]?" on":""));var v=D.layout[s[0]];b.innerHTML='<b>'+esc(s[1])+'</b><span class="hint">'+(v&&(v.x||v.y||(v.s&&v.s!==1))?"✏ Wenas karala ("+Math.round((v.s||1)*100)+"%)":"Default")+'</span>';b.onclick=function(){layOpen(s[0]);render()};g.appendChild(b)});p.appendChild(g);P.appendChild(p);
 if(!LAY.slot){P.appendChild(el("p","hint","← Image ekak thoranna."));return}
 var d=LAY_SLOTS.filter(function(s){return s[0]===LAY.slot})[0];var c=panel("✏ "+d[1]);var msg=el("p","hint","Preview eka load wenawa…");msg.id="layMsg";c.appendChild(msg);
 [["x","↔ Left / Right",-150,150,1],["y","↕ Up / Down",-150,150,1],["s","🔍 Size",30,300,1]].forEach(function(o){var row=el("div","layrow");row.appendChild(el("span",null,o[1]));var r=el("input");r.type="range";r.min=o[2];r.max=o[3];r.step=o[4];r.id="lay_"+o[0];var n=el("b",null,"");n.id="layv_"+o[0];
  r.oninput=function(){var v=D.layout[LAY.slot]=D.layout[LAY.slot]||{x:0,y:0,s:1};v[o[0]]=o[0]==="s"?(+r.value)/100:+r.value;n.textContent=r.value+"%";layPost({type:"ivLayout",layout:D.layout});clearTimeout(LAY.t);LAY.t=setTimeout(changed,400)};
  row.appendChild(r);row.appendChild(n);c.appendChild(row)});
 var rr=el("div","row");var rs=el("button","b ghost","↺ Reset (default)");rs.onclick=function(){delete D.layout[LAY.slot];changed();layPost({type:"ivLayout",layout:D.layout});laySync();render()};rr.appendChild(rs);
 var op=el("button","b ghost","🖥 Full website eke balanna");op.onclick=function(){window.open(window.SITE_REL+d[2]+"?v="+Date.now()+(d[3]?"#"+d[3]:""),"_blank")};rr.appendChild(op);c.appendChild(rr);P.appendChild(c);setTimeout(laySync,0)};


/* ================= ↶ Undo / ↷ Redo (every saved change; Ctrl+Z / Ctrl+Y) ================= */
var UNDO={stack:[],redo:[],cur:null,skip:false,max:80,busy:false};
function undoSnap(){var c=JSON.parse(JSON.stringify(D));delete c.updated;return JSON.stringify(c)}
function undoBase(){if(D&&UNDO.cur==null)UNDO.cur=undoSnap();undoBtns()}
function undoRecord(){if(!D)return;var s=undoSnap();if(UNDO.cur==null){UNDO.cur=s;undoBtns();return}
 if(UNDO.skip){UNDO.skip=false;UNDO.cur=s;undoBtns();return}
 if(s!==UNDO.cur){UNDO.stack.push(UNDO.cur);if(UNDO.stack.length>UNDO.max)UNDO.stack.shift();UNDO.redo=[];UNDO.cur=s}undoBtns()}
async function undoRestoreMedia(){if(ONLINE)return;var refs=allRefs(),n=0;for(var p in refs){if(!/^media\//.test(p))continue;if(await exists("website/"+p))continue;
 try{var f=await readFile("backups/trash/"+p.slice(6));await writeFile("website/"+p,f);n++}catch(e){}}return n}
async function undoGo(back){if(UNDO.busy||!D)return;if(typeof dirty!=="undefined"&&dirty){clearTimeout(saveT);await save()}
 var from=back?UNDO.stack:UNDO.redo,to=back?UNDO.redo:UNDO.stack;if(!from.length){toast(back?"Undo karanna deyak naha":"Redo karanna deyak naha",2000);return}
 UNDO.busy=true;try{to.push(UNDO.cur);var snap=from.pop();var keep=D.updated;D=JSON.parse(snap);D.updated=keep;
  if(D.master===undefined)D.master={};await undoRestoreMedia();UNDO.skip=true;UNDO.cur=snap;changed();render();toast(back?"↶ Undo":"↷ Redo",1600)}
 finally{UNDO.busy=false;undoBtns()}}
function undoBtns(){var u=$("#undoBtn"),r=$("#redoBtn");if(u){u.disabled=!UNDO.stack.length;u.title="Undo (Ctrl+Z)"+(UNDO.stack.length?" — "+UNDO.stack.length+" steps":"")}if(r){r.disabled=!UNDO.redo.length;r.title="Redo (Ctrl+Y)"}}
(function(){var top=document.querySelector("#top .topr");if(!top)return;var u=el("button","b ghost undob","↶ Undo");u.id="undoBtn";u.onclick=function(){undoGo(true)};var r=el("button","b ghost undob","↷");r.id="redoBtn";r.onclick=function(){undoGo(false)};
 top.insertBefore(r,top.firstChild);top.insertBefore(u,top.firstChild);undoBtns()})();
document.addEventListener("keydown",function(e){if(!(e.ctrlKey||e.metaKey))return;var t=e.target,typing=t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable);if(typing)return;
 var k=(e.key||"").toLowerCase();if(k==="z"&&!e.shiftKey){e.preventDefault();undoGo(true)}else if(k==="y"||(k==="z"&&e.shiftKey)){e.preventDefault();undoGo(false)}});
