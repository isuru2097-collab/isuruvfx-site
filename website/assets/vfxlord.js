/* VFX Lord — standalone team page script. Reads window.SITE.vfxlord (edited from Studio). */
(function(){
 function $(s){return document.querySelector(s)}
 function el(t,cls,txt){var e=document.createElement(t);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
 var S=window.SITE||{},V=S.vfxlord||{},preview=/[?&]preview=1/.test(location.search);
 if(!V.visible&&!preview){$("#vlSoon").classList.add("on");document.title="VFX Lord";return}
 if(!V.visible&&preview){var pb=el("div","vl-previewbar","PREVIEW — this page is hidden on the live site");document.body.insertBefore(pb,document.body.firstChild)}
 var grid=$("#vlGrid");

 /* detail modal */
 var modal=el("div","vl-modal"),mcard=el("div","vl-mcard"),mclose=el("button","vl-mclose","\u2715");
 mclose.onclick=function(){modal.classList.remove("on")};
 modal.addEventListener("click",function(e){if(e.target===modal)modal.classList.remove("on")});
 modal.appendChild(mcard);document.body.appendChild(modal);
 document.addEventListener("keydown",function(e){if(e.key==="Escape")modal.classList.remove("on")});

 function openDetail(m){
  mcard.innerHTML="";
  mcard.appendChild(mclose);
  var hd=el("div","vl-mhead");
  var ava=el("div","vl-mava");
  if(m.photo){var im=el("img");im.src=m.photo;im.alt=m.name;ava.appendChild(im)}
  else ava.textContent=(m.name||"?").charAt(0).toUpperCase();
  hd.appendChild(ava);
  var hdt=el("div");
  hdt.appendChild(el("h2","vl-mname",m.name));
  if(m.tagline)hdt.appendChild(el("p","vl-mtag",m.tagline));
  else hdt.appendChild(el("p","vl-mtag",m.role));
  if(m.location)hdt.appendChild(el("p","vl-mloc","\ud83d\udccd "+m.location));
  hdt.appendChild(el("span","vl-id","MEMBER "+(m.id||"")));
  hd.appendChild(hdt);
  mcard.appendChild(hd);
  if(m.about){var ab=el("div","vl-msec");ab.appendChild(el("h3",null,"About"));ab.appendChild(el("p",null,m.about));mcard.appendChild(ab)}
  if(m.experience&&m.experience.length){var ex=el("div","vl-msec");ex.appendChild(el("h3",null,"Experience"));
   var list=el("div","vl-explist");
   m.experience.forEach(function(x){
    var row=el("div","vl-exrow");
    var l=el("div");l.appendChild(el("b",null,x.role));l.appendChild(el("span","vl-excompany",x.company));
    row.appendChild(l);row.appendChild(el("span","vl-experiod",x.period));
    list.appendChild(row)
   });
   ex.appendChild(list);mcard.appendChild(ex)}
  if(!m.about&&!(m.experience&&m.experience.length)){var ns=el("p","vl-msec vl-soonmsg","More details coming soon.");mcard.appendChild(ns)}
  modal.classList.add("on")
 }

 /* hero flower mosaic — each of the 6 members fills one petal lobe */
 var flower=$("#vlFlower");
 if(flower){
  (V.members||[]).slice(0,6).forEach(function(m,i){
   if(m.photo){
    var fi=document.createElement("img");fi.className="vl-flobe";fi.src=m.photo;fi.alt=m.name||m.role;
    flower.appendChild(fi)
   }else{
    var fd=el("div","vl-flobe");
    fd.style.display="flex";fd.style.alignItems="center";fd.style.justifyContent="center";
    fd.style.fontFamily="Orbitron,sans-serif";fd.style.color="#f5e2ab";fd.style.fontSize="1.3rem";
    fd.textContent=m.name?m.name.charAt(0).toUpperCase():"—";
    flower.appendChild(fd)
   }
  })
 }

 (V.members||[]).forEach(function(m){
  var vacant=!m.name;
  var c=el("div","vl-card"+(vacant?" open":""));
  var ava=el("div","vl-ava");
  if(m.photo){var im=el("img");im.src=m.photo;im.alt=m.name||m.role;ava.appendChild(im)}
  else ava.textContent=vacant?"—":(m.name||"?").charAt(0).toUpperCase();
  c.appendChild(ava);
  c.appendChild(el("p","vl-name"+(vacant?" vl-vacant":""),vacant?"Position open":m.name));
  c.appendChild(el("p","vl-role",m.role||""));
  c.appendChild(el("span","vl-id","MEMBER "+(m.id||"")));
  if(!vacant){c.classList.add("clickable");c.onclick=function(){openDetail(m)}}
  grid.appendChild(c)
 });
})();
