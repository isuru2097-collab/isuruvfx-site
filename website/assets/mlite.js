/* Isuru VFX Master — shared crypto (AES-256-GCM, PBKDF2-SHA256) + lesson renderer.
   Used by website/master.html (unlock + show) and the Studio (lock + preview). */
(function(){
"use strict";
var ITER=310000,te=new TextEncoder(),td=new TextDecoder();
function b64(u8){var s="",i,c=0x8000;for(i=0;i<u8.length;i+=c)s+=String.fromCharCode.apply(null,u8.subarray(i,i+c));return btoa(s)}
function unb64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function rnd(n){var u=new Uint8Array(n);crypto.getRandomValues(u);return u}
async function deriveKey(user,pass,salt,iter,extractable){
 var base=await crypto.subtle.importKey("raw",te.encode(String(pass)),"PBKDF2",false,["deriveKey"]);
 var s=new Uint8Array(salt.length+64);s.set(salt);s.set(te.encode(String(user).trim().toLowerCase()).subarray(0,64),salt.length);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt:s,iterations:iter||ITER,hash:"SHA-256"},base,{name:"AES-GCM",length:256},!!extractable,["encrypt","decrypt"])}
async function enc(key,obj){var iv=rnd(12),ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},key,te.encode(JSON.stringify(obj))));return {iv:b64(iv),ct:b64(ct)}}
async function dec(key,box){var pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(box.iv)},key,unb64(box.ct));return JSON.parse(td.decode(pt))}
async function exportKey(k){return b64(new Uint8Array(await crypto.subtle.exportKey("raw",k)))}
async function importKey(raw){return crypto.subtle.importKey("raw",unb64(raw),{name:"AES-GCM"},false,["encrypt","decrypt"])}

/* ---------- lesson text -> safe HTML (small Markdown) ---------- */
function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function inl(t){t=esc(t);
 t=t.replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/(^|[^*])\*([^*\s][^*]*)\*/g,"$1<i>$2</i>");
 t=t.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
 return t}
function yt(u){var m=/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{6,20})/.exec(u);return m?m[1]:""}
function render(md,images){images=images||[];var L=String(md||"").replace(/\r/g,"").split("\n"),out=[],i=0,list=null;
 function closeList(){if(list){out.push(list.tag==="ol"?"</ol>":"</ul>");list=null}}
 while(i<L.length){var ln=L[i];
  var fm=/^```\s*(\w*)\s*$/.exec(ln);
  if(fm){closeList();var kind=(fm[1]||"").toLowerCase(),buf=[];i++;while(i<L.length&&!/^```\s*$/.test(L[i])){buf.push(L[i]);i++}i++;
   var body=buf.join("\n");var lbl=kind==="prompt"?"✨ Prompt":kind==="negative"?"⛔ Negative prompt":kind?kind:"Text";
   out.push('<div class="mbk'+(kind==="prompt"?" prompt":kind==="negative"?" neg":"")+'"><div class="mbkh"><span>'+esc(lbl)+'</span><button type="button" class="mcopy">📋 Copy</button></div><pre>'+esc(body)+'</pre></div>');continue}
  if(/^\s*$/.test(ln)){closeList();i++;continue}
  var h=/^(#{1,4})\s+(.*)$/.exec(ln);if(h){closeList();var n=Math.min(4,h[1].length+1);out.push("<h"+n+">"+inl(h[2])+"</h"+n+">");i++;continue}
  if(/^\s*(---|\*\*\*)\s*$/.test(ln)){closeList();out.push("<hr>");i++;continue}
  var im=/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/.exec(ln);
  if(im){closeList();var src=im[2],mm=/^img:(\d+)$/.exec(src);if(mm)src=images[+mm[1]]||"";else if(!/^https:\/\//.test(src))src="";
   if(src)out.push('<figure class="mimg"><img src="'+esc(src)+'" alt="'+esc(im[1])+'" loading="lazy">'+(im[1]?"<figcaption>"+inl(im[1])+"</figcaption>":"")+"</figure>");i++;continue}
  var y=/^\s*(https?:\/\/\S+)\s*$/.exec(ln);if(y&&yt(y[1])){closeList();out.push('<div class="mvid"><iframe src="https://www.youtube-nocookie.com/embed/'+yt(y[1])+'" allowfullscreen loading="lazy" title="Video"></iframe></div>');i++;continue}
  if(/^>\s?/.test(ln)){closeList();var q=[];while(i<L.length&&/^>\s?/.test(L[i])){q.push(L[i].replace(/^>\s?/,""));i++}out.push('<div class="mtip">💡 '+q.map(inl).join("<br>")+"</div>");continue}
  var li=/^\s*([-*]|\d+[.)])\s+(.*)$/.exec(ln);
  if(li){var tag=/\d/.test(li[1])?"ol":"ul";if(!list||list.tag!==tag){closeList();list={tag:tag};out.push("<"+tag+">")}out.push("<li>"+inl(li[2])+"</li>");i++;continue}
  closeList();var p=[ln];i++;while(i<L.length&&!/^\s*$/.test(L[i])&&!/^(#{1,4}\s|```|>|!\[|\s*([-*]|\d+[.)])\s)/.test(L[i])){p.push(L[i]);i++}
  out.push("<p>"+p.map(inl).join("<br>")+"</p>")}
 closeList();return out.join("\n")}
function wireCopy(root){[].forEach.call(root.querySelectorAll(".mcopy"),function(b){b.onclick=function(){var t=b.closest(".mbk").querySelector("pre").textContent;
 (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t):Promise.reject()).catch(function(){var a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();document.execCommand("copy");a.remove()}).finally(function(){b.textContent="✅ Copied";setTimeout(function(){b.textContent="📋 Copy"},1600)})}})}
function letter(i){var s="";i++;while(i>0){var m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s}
window.MLITE={ITER:ITER,b64:b64,unb64:unb64,rnd:rnd,deriveKey:deriveKey,enc:enc,dec:dec,exportKey:exportKey,importKey:importKey,render:render,wireCopy:wireCopy,letter:letter,esc:esc};
})();
