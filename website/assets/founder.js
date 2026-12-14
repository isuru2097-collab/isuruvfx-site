/* Isuru VFX Academy — founder page. Name, photo and contacts come from the academy "school" block in data.js. */
(function(){
"use strict";
var S=window.SITE||{},A=S.academy||window.ACADEMY_DEFAULTS||{},SC=A.school||(window.ACADEMY_DEFAULTS||{}).school||{};
function $(i){return document.getElementById(i)}
/* hidden together with the academy */
if(!A.visible&&!/[?&]preview=1/.test(location.search)){location.replace("academy.html");return}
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
$("yr").textContent=new Date().getFullYear();
})();
