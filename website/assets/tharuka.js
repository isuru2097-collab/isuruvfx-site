/* Isuru VFX — Tharuka Premasiri (Web & UI/UX) page script. Content comes from data.js (window.SITE), edited by Isuru VFX Studio. */
(function(){
"use strict";
var S=window.SITE||{},T=S.tharukaInfo||{},B=S.brand||{};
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
if(pw){(T.packages||[]).forEach(function(x){if(!x||!x.name)return;var c=document.createElement("div");c.className="tpkc";
 if(x.icon){var im=document.createElement("img");im.src=x.icon;im.alt=x.name;c.appendChild(im)}
 var h3=document.createElement("h3");h3.textContent=x.name;c.appendChild(h3);
 if(x.price){var pr=document.createElement("div");pr.className="price";pr.textContent=x.price;c.appendChild(pr)}
 if(x.desc){var ds=document.createElement("p");ds.textContent=x.desc;c.appendChild(ds)}
 pw.appendChild(c)})}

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
