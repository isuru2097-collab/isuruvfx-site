/* Isuru VFX Academy — founder page. Name, photo and contacts come from the academy "school" block in data.js. */
(function(){
"use strict";
var S=window.SITE||{},A=S.academy||window.ACADEMY_DEFAULTS||{},SC=A.school||(window.ACADEMY_DEFAULTS||{}).school||{};
function $(i){return document.getElementById(i)}
var LOGO=(S.brand&&S.brand.logo)||"",lg=$("logo");
if(LOGO){var li=document.createElement("img");li.src=LOGO;li.alt="Isuru Sampath";lg.appendChild(li)}else lg.innerHTML="ISURU<b style='color:var(--ac)'>VFX</b>";
var name=SC.personName||"Chameera Madushanka";
$("fName").textContent=name;
if(SC.photo){var im=document.createElement("img");im.src=SC.photo;im.alt=name;$("fPhoto").appendChild(im)}
$("fBio").textContent=name+" is the founder and main instructor. "+(SC.desc||"");
function link(t,h,ext){var a=document.createElement("a");a.href=h;a.textContent=t;if(ext){a.target="_blank";a.rel="noopener"}$("fLinks").appendChild(a)}
if(SC.phone){var n=String(SC.phone).replace(/\D/g,"");if(n.indexOf("0")===0)n="94"+n.slice(1);
 link("📞 "+SC.phone,"tel:"+String(SC.phone).replace(/[^\d+]/g,""));link("💬 WhatsApp","https://wa.me/"+n,true)}
if(/^https:\/\//.test(SC.facebook||""))link("Facebook",SC.facebook,true);
/* cover, video and posters chosen in the Studio (empty = hidden) */
var F=A.founder||{};
if(F.cover!=null){if(F.cover)$("fCover").querySelector("img").src=F.cover;else{$("fCover").style.display="none";document.querySelector(".fhead").style.paddingTop="100px"}}
var v=document.querySelector("#fMedia video");
if(F.video!=null){if(F.video){v.removeAttribute("poster");v.src=F.video+"#t=0.5"}else v.parentNode.style.display="none"}
if(F.videoPoster)v.poster=F.videoPoster;
if(F.posters)[].forEach.call(document.querySelectorAll("#fMedia .fcol a"),function(a,i){var src=F.posters[i];if(src==null)return;if(!src){a.style.display="none";return}var im=a.querySelector("img");a.href=src;im.removeAttribute("width");im.removeAttribute("height");im.src=src;im.alt="Poster "+(i+1)});
/* big school logo at the bottom (the Academy "venue logo" in the Studio) */
if(A.venueLogo!=null){if(A.venueLogo)$("fBig").querySelector("img").src=A.venueLogo;else $("fBig").style.display="none"}
/* phone numbers and address under the logo */
var PH=F.phones!=null?F.phones:"+94 77 9888 113, +94 74 0302 202",AD=F.address!=null?F.address:"274C, Highlevel Road, Kottawa.";
var C=$("fContact"),row=document.createElement("div");row.className="fph";
String(PH).split(",").map(function(x){return x.trim()}).filter(Boolean).forEach(function(x){var a=document.createElement("a");a.href="tel:"+x.replace(/[^\d+]/g,"");a.textContent="📞 "+x;row.appendChild(a)});C.appendChild(row);
if(AD){var ad=document.createElement("a");ad.className="fadr";ad.href="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(AD);ad.target="_blank";ad.rel="noopener";ad.textContent="📍 "+AD;C.appendChild(ad)}
/* big Sinhala line at the very top */
if(F.slogan!=null){if(F.slogan)$("fSlogan").textContent=F.slogan;else{$("fSlogan").style.display="none";$("fCover").style.paddingTop=""}}
if($("fSlogan").style.display!=="none")$("fCover").style.paddingTop="0";
$("yr").textContent=new Date().getFullYear();
})();
