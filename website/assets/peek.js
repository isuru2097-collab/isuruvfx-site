/* Characters that peek in from the screen edges while the visitor scrolls. */
(function(){
  var D=window.PEEK_DEFAULTS,S=(window.SITE&&window.SITE.peek)||{};
  if(!D||(S.on!=null?!S.on:!D.on))return;
  var off=S.off||{},gone=S.gone||{},items=D.items.filter(function(c){return !off[c.id]&&!gone[c.id]});
  if(!items.length)return;
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  if(navigator.connection&&navigator.connection.saveData)return;

  var IN=0.85,OUT=0.75,GAP=(D.gap||20)*1000,busy=false,next=0,vid=null,ready=null,cv,gl,U={},raf=0;

  /* Random order: a shuffled "bag" so everyone gets a turn and nobody comes twice in a row,
     remembered between visits so the page does not always open with the same character. */
  function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
  var bag=store("peekBag")||[],last=store("peekLast")||"";
  function pick(){
    bag=bag.filter(function(id){return items.some(function(c){return c.id===id})});
    if(!bag.length){
      bag=items.map(function(c){return c.id});
      for(var i=bag.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=bag[i];bag[i]=bag[j];bag[j]=t}
      if(bag.length>1&&bag[0]===last)bag.push(bag.shift());
    }
    var id=bag[0];
    return items.filter(function(c){return c.id===id})[0];
  }
  function used(c){bag=bag.filter(function(id){return id!==c.id});last=c.id;store("peekBag",bag);store("peekLast",last)}
  function gap(){return GAP*(0.6+Math.random()*0.7)} /* about 12 to 26 seconds */
  function prepare(){var c=pick();ready={c:c,v:load(c)}}

  function setup(){
    cv=document.createElement("canvas");
    cv.setAttribute("aria-hidden","true");cv.id="peekCv";
    cv.style.cssText="position:fixed;z-index:29;pointer-events:none;display:none";
    gl=cv.getContext("webgl",{premultipliedAlpha:true,antialias:false});
    if(!gl)return false;
    function sh(t,src){var s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);return s}
    var p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,"attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}"));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,
      "precision mediump float;varying vec2 v;uniform sampler2D t;uniform float hide,blur,flip;"+
      "void main(){float x=flip>.5?1.-v.x:v.x;vec4 sum=vec4(0.);"+
      "for(int i=0;i<24;i++){float s=x-hide+(float(i)/23.-.5)*blur;"+
      "if(s>=0.&&s<=1.){float c=clamp(s,.002,.998);float a=texture2D(t,vec2(.5+c*.5,v.y)).r;"+
      "a=smoothstep(.04,.97,a);sum+=vec4(min(texture2D(t,vec2(c*.5,v.y)).rgb,vec3(a)),a);}}"+
      "gl_FragColor=sum/24.;}"));
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))return false;
    gl.useProgram(p);
    var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    var a=gl.getAttribLocation(p,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    var tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
    [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(k){gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)});
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    ["hide","blur","flip"].forEach(function(k){U[k]=gl.getUniformLocation(p,k)});
    document.body.appendChild(cv);
    return true;
  }

  function load(c){
    var v=document.createElement("video");
    v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("muted","");
    v.preload="auto";v.style.cssText="position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none";
    v.src="assets/peek/"+c.id+".mp4?v=1";document.body.appendChild(v);v.load();
    return v;
  }
  function pos(u,D2){ /* 0 = hidden, 1 = fully in */
    if(u<=0||u>=D2)return 0;
    if(u<IN){var a=1-u/IN;return 1-a*a*a}
    if(u>D2-OUT){var b=(u-(D2-OUT))/OUT;return 1-b*b*b}
    return 1;
  }
  function size(c){
    var vw=window.innerWidth,vh=window.innerHeight;
    var k=vw<700?0.307*Math.min(1.25,vw/390):0.307*Math.max(1,Math.min(1.6,vh/620));
    return {w:c.w*k,h:c.h*k,off:c.off*k};
  }
  function stop(){
    cancelAnimationFrame(raf);raf=0;cv.style.display="none";
    if(vid){vid.pause();vid.removeAttribute("src");vid.load();vid.remove();vid=null}
    busy=false;var g=gap();next=Date.now()+g;
    setTimeout(function(){if(!ready&&!busy)prepare()},Math.max(0,g-4000));
  }
  function show(){
    if(!ready)prepare();
    var c=ready.c,v=ready.v,left=Math.random()<0.5;ready=null;vid=v;busy=true;used(c);
    var p=v.play();
    var began=function(){
      var z=size(c),dpr=Math.min(2,window.devicePixelRatio||1);
      cv.width=Math.round(z.w*dpr);cv.height=Math.round(z.h*dpr);gl.viewport(0,0,cv.width,cv.height);
      cv.style.width=z.w+"px";cv.style.height=z.h+"px";cv.style.bottom=z.off+"px";
      cv.style.left=left?"0px":"auto";cv.style.right=left?"auto":"0px";
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);cv.style.display="block";
      var t0=performance.now(),dur=v.duration||6,has=false;
      (function frame(now){
        var u=(now-t0)/1000;
        if(u>=dur){stop();return}
        if(v.readyState>=2){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,v);has=true}
        if(has){
          gl.uniform1f(U.hide,1-pos(u,dur));
          gl.uniform1f(U.blur,Math.abs(pos(u+1/160,dur)-pos(u-1/160,dur))*1.2);
          gl.uniform1f(U.flip,left?1:0);
          gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        }
        raf=requestAnimationFrame(frame);
      })(t0);
    };
    if(p&&p.then)p.then(began,stop);else began();
  }

  var armed=false;
  function onScroll(){
    if(busy||document.hidden||(window.scrollY||0)<250||Date.now()<next)return;
    if(document.querySelector("#lb.on,#pv.on"))return;
    if(!armed){ /* first scroll: prepare, then come in a moment later */
      armed=true;if(!setup()){window.removeEventListener("scroll",onScroll);return}
      prepare();var wait=800+Math.random()*1800;next=Date.now()+wait;
      setTimeout(onScroll,wait+50);return;
    }
    show();
  }
  window.addEventListener("scroll",onScroll,{passive:true});
  document.addEventListener("visibilitychange",function(){if(document.hidden&&busy)stop()});
})();
