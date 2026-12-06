/* Isuru VFX Studio — GitHub storage (phone / online mode).
   Gives Studio the same "folder" API it uses on the PC (getDirectoryHandle / getFileHandle / createWritable / removeEntry),
   but every read and write goes to the GitHub repo. Token stays only on this device (localStorage). */
(function(){
var API="https://api.github.com";
function cfg(){try{return JSON.parse(localStorage.getItem("ivs_gh")||"null")}catch(e){return null}}
function setCfg(c){localStorage.setItem("ivs_gh",JSON.stringify(c))}
function H(extra){var c=cfg()||{};var h={"Authorization":"Bearer "+c.token,"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"};for(var k in extra)h[k]=extra[k];return h}
function enc(p){return p.split("/").map(encodeURIComponent).join("/")}
async function gh(path,opt){opt=opt||{};var c=cfg();var r=await fetch(API+path.replace("{repo}","repos/"+c.owner+"/"+c.repo),{method:opt.method||"GET",headers:H(opt.headers||{}),body:opt.body?JSON.stringify(opt.body):undefined,cache:"no-store"});
 if(!r.ok){var t="";try{t=(await r.json()).message}catch(e){}var er=new Error("GitHub "+r.status+(t?": "+t:""));er.status=r.status;throw er}
 if(opt.raw)return r.blob();if(r.status===204)return null;return r.json()}
/* ---- index of every file in the repo (path -> blob sha) ---- */
var IDX=null,HEAD=null,queue=Promise.resolve();
async function loadIndex(){var c=cfg();var ref=await gh("/{repo}/git/ref/heads/"+c.branch);HEAD=ref.object.sha;var cm=await gh("/{repo}/git/commits/"+HEAD);
 var tr=await gh("/{repo}/git/trees/"+cm.tree.sha+"?recursive=1");IDX={};tr.tree.forEach(function(t){if(t.type==="blob")IDX[t.path]=t.sha});return IDX}
function b64(buf){var b=new Uint8Array(buf),s="",CH=0x8000;for(var i=0;i<b.length;i+=CH)s+=String.fromCharCode.apply(null,b.subarray(i,i+CH));return btoa(s)}
/* one commit = one file change (Studio already waits before saving data.js) */
function commit(changes,msg){queue=queue.then(async function(){var c=cfg();
  for(var attempt=0;attempt<3;attempt++){try{
   var ref=await gh("/{repo}/git/ref/heads/"+c.branch),head=ref.object.sha,cm=await gh("/{repo}/git/commits/"+head);
   var tree=[];for(var i=0;i<changes.length;i++){var ch=changes[i];
    if(ch.del){tree.push({path:ch.path,mode:"100644",type:"blob",sha:null});continue}
    if(!ch.sha){var bl=await gh("/{repo}/git/blobs",{method:"POST",body:{content:b64(await ch.data.arrayBuffer()),encoding:"base64"}});ch.sha=bl.sha}
    tree.push({path:ch.path,mode:"100644",type:"blob",sha:ch.sha})}
   var nt=await gh("/{repo}/git/trees",{method:"POST",body:{base_tree:cm.tree.sha,tree:tree}});
   var nc=await gh("/{repo}/git/commits",{method:"POST",body:{message:msg||"Studio (phone) update",tree:nt.sha,parents:[head]}});
   await gh("/{repo}/git/refs/heads/"+c.branch,{method:"PATCH",body:{sha:nc.sha}});HEAD=nc.sha;
   changes.forEach(function(ch){if(!IDX)return;if(ch.del)delete IDX[ch.path];else IDX[ch.path]=ch.sha});return}
  catch(e){if(e.status!==422&&e.status!==409||attempt===2)throw e}}});return queue}
var LOCAL={};window.GH_LOCAL_MEDIA=LOCAL;   /* just-uploaded media, shown before GitHub Pages has rebuilt */
function GHFile(path){this.path=path;this.kind="file";this.name=path.split("/").pop()}
GHFile.prototype.getFile=async function(){if(LOCAL[this.path]&&LOCAL[this.path].blob)return new File([LOCAL[this.path].blob],this.name);
 var c=cfg(),b=await gh("/{repo}/contents/"+enc(this.path)+"?ref="+c.branch,{raw:true,headers:{"Accept":"application/vnd.github.raw"}});var f=new File([b],this.name,{lastModified:Date.now()});return f};
GHFile.prototype.createWritable=async function(){var self=this,parts=[];return {write:async function(d){parts.push(d)},close:async function(){
  if(/^(backups|status|registrations)\//.test(self.path))return;   /* PC-only folders */
  var blob=new Blob(parts);if(/^website\/media\//.test(self.path))LOCAL[self.path]={blob:blob,url:URL.createObjectURL(blob)};
  await commit([{path:self.path,data:blob}],self.path==="website/data.js"?"Update site content (phone)":"Add "+self.name+" (phone)")}}};
GHFile.prototype.queryPermission=async function(){return "granted"};
function GHDir(path){this.path=path;this.kind="directory";this.name=path.split("/").pop()||""}
GHDir.prototype._p=function(n){return (this.path?this.path+"/":"")+n};
GHDir.prototype.getDirectoryHandle=async function(n,o){var p=this._p(n);if(!(o&&o.create)){var any=Object.keys(IDX||{}).some(function(k){return k.indexOf(p+"/")===0});if(!any&&!/^(backups|status|registrations)$/.test(p)){var e=new Error("Not found: "+p);e.name="NotFoundError";throw e}}return new GHDir(p)};
GHDir.prototype.getFileHandle=async function(n,o){var p=this._p(n);if(!(o&&o.create)&&!(IDX&&IDX[p])&&!LOCAL[p]){var e=new Error("Not found: "+p);e.name="NotFoundError";throw e}return new GHFile(p)};
GHDir.prototype.removeEntry=async function(n){var p=this._p(n);if(!(IDX&&IDX[p]))return;delete LOCAL[p];await commit([{path:p,del:true}],"Remove "+n+" (phone)")};
GHDir.prototype.values=async function*(){var pre=this.path?this.path+"/":"",seen={};for(var k in IDX){if(k.indexOf(pre)!==0)continue;var rest=k.slice(pre.length),i=rest.indexOf("/");var nm=i<0?rest:rest.slice(0,i);if(seen[nm])continue;seen[nm]=1;yield i<0?new GHFile(pre+nm):new GHDir(pre+nm)}};
GHDir.prototype.queryPermission=async function(){return "granted"};GHDir.prototype.requestPermission=async function(){return "granted"};

window.GH={cfg:cfg,setCfg:setCfg,loadIndex:loadIndex,root:function(){return new GHDir("")},
 /* latest data.js sha on GitHub (to notice changes made on the PC while the phone app is open) */
 remoteSha:async function(p){var c=cfg();var r=await gh("/{repo}/contents/"+enc(p)+"?ref="+c.branch);return r.sha},
 localSha:function(p){return IDX&&IDX[p]},
 test:async function(c){var old=cfg();setCfg(c);try{var r=await gh("/{repo}");if(!r.permissions||!r.permissions.push)throw new Error("Token ekata me repo ekata liyanna (write) permission naha.");return r}catch(e){if(old)setCfg(old);else localStorage.removeItem("ivs_gh");throw e}},
 pagesUrl:function(){var c=cfg();return c&&c.site?c.site.replace(/\/?$/,"/"):("https://"+c.owner.toLowerCase()+".github.io/"+c.repo+"/")}};
})();
