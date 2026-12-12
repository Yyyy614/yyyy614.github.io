(() => {
'use strict';
const $ = s => document.querySelector(s);
const english = new URLSearchParams(location.search).get('lang') === 'en';
const lang = (a,b) => english ? b : a;
if (english) {
  document.documentElement.lang='en';
  document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset.en);
  document.querySelectorAll('[data-alt]').forEach(el=>{
    el.setAttribute('aria-label',el.dataset.alt);
    el.title=el.dataset.alt;
  });
}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const settings=[.69,.46,.54];
let canvas=$('#sea'), clock=.42, yaw=0, pitch=0, targetYaw=0, targetPitch=0;
let flare=0, focusX=.5, focusY=.45, pointer=null;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let playing=!motion.matches;
const vertex=`
precision highp float;
attribute vec4 seed;
uniform vec3 knobs;
uniform vec3 camera;
uniform vec4 view;
uniform vec3 touch;
varying vec3 rgb;
float bell(float x){return exp(-x*x);}
void main(){
 float t=camera.x;
 float f=.62+knobs.y*.88;
 float strength=.33+knobs.x*.96;
 float x=seed.x, z=seed.y;
 float rnd=seed.z, q=seed.w;
 float phase=.58*t;
 float l=x*f;
 float w=z*f;
 float spine=.95*sin(l*.89+phase)+.34*cos(1.62*l-.6*t);
 float peak=bell((l-1.35-.58*sin(.8*t))*.81);
 float left=bell((l+2.58+.52*cos(.6*t))*.78);
 float crest=bell((w-spine)*1.10);
 float small=sin(2.6*l+1.8*w+t)+.48*cos(5.9*w+3.3*l-t*.45)+.2*sin(8.7*l-6.1*w+2.*t);
 float back=bell((w+1.67+.52*cos(l*1.4-t*.25))*1.25);
 float m=(.42+1.66*peak+1.02*left)*crest+(.54+.27*cos(l*1.6+phase))*back;
 float h=strength*(m+.105*small+.16*sin(l*1.85+w*.8+phase));
 float spray=pow(q,17.0);
 h+=spray*(.17+.56*m)*(.5+.5*sin(t*.79+rnd*6.28));
 h+=strength*pow(rnd,3.)*.058;
 float a=camera.y;
 float vx=cos(a)*x-sin(a)*z;
 float vz=sin(a)*x+cos(a)*z;
 float depth=5.5-vz;
 float scale=view.z/max(.01,depth);
 vec2 p=vec2(vx*scale/view.x, (h-1.29+camera.z*.62)*scale+.19);
 if(depth<.24)p=vec2(-4.);
 float haze=smoothstep(-6.2,-2.,z)*(1.-smoothstep(2.,3.85,z));
 float gleam=.24+.76*pow(.5+.5*sin(phase*3.+l*2.7+w*3.1+.98*rnd),3.);
 float star=pow(rnd,32.)*(1.5+1.4*cos(2.*t+q*98.));
 float intensity=haze*(.18+.52*gleam+.30*m+.38*star)*(1.-spray*.7);
 float heat=clamp((p.y+.49)*.64+.24*star+.48*cos(2.*l+w*.6+phase),0.,1.);
 float hue=knobs.z;
 vec3 base=mix(vec3(.21,.084,1.),vec3(.019,.51,1.),smoothstep(.0,.53,hue));
 base=mix(base,vec3(.06,1.,.69),smoothstep(.54,1.,hue));
 vec3 light=mix(base,vec3(.71,.95,1.),.65*heat*heat);
 vec2 delta=(p*.5+.5-touch.xy)*vec2(view.x,1.);
 float ignition=touch.z*exp(-dot(delta,delta)*16.);
 rgb=mix(light,vec3(1.,.20,.035),min(1.,ignition*1.75))*intensity*(.91+ignition*1.5);
 float size=(1.45+1.48*rnd+1.87*star)*(.45+.95*scale);
 if(q<.012){
   p=seed.xy*vec2(.148,.28)+vec2(.008*sin(.53*t+q*500.),.57+.07*sin(.23*t+rnd*196.));
   rgb=vec3(.32,.54,1.)*(.04+.29*star);
   size=1.1+2.5*pow(rnd,8.);
 }
 gl_Position=vec4(p,0.,1.);
 gl_PointSize=clamp(size*view.y,1.,13.);
}`;
const fragment=`
precision mediump float;
varying vec3 rgb;
void main(){
 vec2 p=gl_PointCoord-.5;
 float d=dot(p,p);
 gl_FragColor=vec4(rgb*exp(-d*14.),1.);
}`;
const postVertex=`
attribute vec2 pos;
varying vec2 uv;
void main(){uv=.5*pos+.5; gl_Position=vec4(pos,0.,1.);}
`;
const post=`
precision highp float;
varying vec2 uv;
uniform sampler2D tex;
uniform vec2 px;
void main(){
 vec3 base=texture2D(tex,uv).rgb;
 vec3 streak=vec3(0.);
 for(int i=1;i<=6;i++){
   float s=float(i);
   vec2 dx=vec2(s*s*px.x*1.24,0.);
   vec2 dy=vec2(0.,s*px.y);
   streak+=(texture2D(tex,uv+dx).rgb+texture2D(tex,uv-dx).rgb)*.055;
   streak+=(texture2D(tex,uv+dy).rgb+texture2D(tex,uv-dy).rgb)*.03;
 }
 vec2 p=uv-.5;
 vec3 c=base+streak;
 c+=vec3(.006,.015,.041)+vec3(.0,.035,.084)*exp(-9.*dot(p,p));
 c*=smoothstep(.00,.24,uv.y)*.83+.17;
 c*=1.-.68*dot(p,p);
 gl_FragColor=vec4(c,1.);
}`;

function webGL(gl){
  function program(v,f){
    const p=gl.createProgram();
    for(const [kind,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
      const sh=gl.createShader(kind);
      gl.shaderSource(sh,s); gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p,sh);gl.deleteShader(sh);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }
  const wave=program(vertex,fragment), composite=program(postVertex,post);
  function buffer(data){
    const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b);
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW); return b;
  }
  let seed=614;
  function rand(){return (seed=Math.imul(seed,16807)>>>0)/4294967296}
  const cols=1180, rows=252;
  const data=new Float32Array(rows*cols*4);
  for(let i=0;i<rows*cols;i++){
    const j=i*4;
    data[j]=((i%cols+rand()*.76)/cols-.5)*15.8;
    data[j+1]=(Math.floor(i/cols)+rand()*.28)/rows*9.2-5.95;
    data[j+2]=rand();
    data[j+3]=rand();
  }
  const mesh=buffer(data), tri=buffer(new Float32Array([-1,-1,3,-1,-1,3]));
  const surf=gl.createFramebuffer(), tex=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,surf);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  const seedLoc=gl.getAttribLocation(wave,'seed'), posLoc=gl.getAttribLocation(composite,'pos');
  const param=gl.getUniformLocation(wave,'knobs'),cam=gl.getUniformLocation(wave,'camera');
  const view=gl.getUniformLocation(wave,'view'),touch=gl.getUniformLocation(wave,'touch');
  const pixel=gl.getUniformLocation(composite,'px');
  function bind(loc,buf,n){
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,n,gl.FLOAT,false,0,0);
  }
  let w=0,h=0;
  function draw(){
    const ratio=canvas.width/canvas.height;
    gl.bindFramebuffer(gl.FRAMEBUFFER,surf);
    if(w!==canvas.width||h!==canvas.height){
      w=canvas.width;h=canvas.height;
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.viewport(0,0,w,h);
    }
    gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(wave);bind(seedLoc,mesh,4);
    gl.uniform3fv(param,settings);gl.uniform3f(cam,clock,yaw,pitch);
    gl.uniform3f(touch,focusX,focusY,flare);
    gl.uniform4f(view,ratio,clamp(h/760,.65,2.4),clamp(ratio*1.65,1.52,2.45),0);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    gl.drawArrays(gl.POINTS,0,rows*cols);
    gl.disable(gl.BLEND);gl.disableVertexAttribArray(seedLoc);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(composite);
    bind(posLoc,tri,2);gl.uniform2f(pixel,1/w,1/h);
    gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(posLoc);
  }
  return draw;
}
// The 2D path uses the same wave, perspective camera and knobs.
function software(){
 const ctx=canvas.getContext('2d',{alpha:false});
 const {exp,sin,cos,pow}=Math, bell=x=>exp(-x*x);
 function draw(){
   const w=canvas.width,h=canvas.height,ratio=w/h;
   const frame=ctx.createImageData(w,h),rgb=frame.data;
   new Uint32Array(rgb.buffer).fill(0xff130803);
   const strength=.33+.96*settings[0], freq=.62+.88*settings[1], t=clock, a=sin(yaw), b=cos(yaw);
   const count=480;
   const blue=clamp(1-(settings[2]-.54)*.55,.6,1);
   let seed=614;
   const rand=()=> (seed=Math.imul(seed,16807)>>>0)/4294967296;
   for(let i=0;i<count;i++){
     const x=(i/count-.5)*12, l=x*freq;
     const spine=.95*sin(l*.89+t*.58)+.34*cos(1.62*l-.6*t);
     const peak=bell((l-1.35-.58*sin(.8*t))*.81);
     const left=bell((l+2.58+.52*cos(.6*t))*.78);
     for(let j=0;j<132;j++){
       const z=j/132*8.5-5.35,r=rand(),q=rand(),v=z*freq;
       const m=(.42+1.42*peak+1.39*left)*bell((v-spine)*1.1);
       const wave=strength*(m+.105*sin(2.6*l+1.8*v+t)+.16*sin(l*1.85+v*.8+t*.58)+.45*bell((v+1.67+.52*cos(l*1.4-t*.25))*1.25));
       const sc=clamp(ratio*1.65,1.52,2.45)/(5.5-x*a-z*b);
       const px=(w*.5+(x*b-z*a)*sc*h*.5+2*r)|0;
       const py=(h*(.405-(wave+pow(q,19)*.23-1.29+pitch*.62)*sc*.5)+r*2)|0;
       if(px<0||px>=w-1||py<0||py>=h-1)continue;
       const off=(py*w+px)*4;
       const amp=(42+82*r+60*m)*clamp((h-py)/h*2.6,0,1);
       const glow=flare*bell((focusX*w-px)*4/h)*bell(((1-focusY)*h-py)*4/h);
       rgb[off]+=amp*(.11+.24*r+glow);
       rgb[off+1]+=amp*(.12+.62*settings[2]+r*.33);
       rgb[off+2]+=amp*blue*(1-glow);
       rgb[off+6]+=amp*blue*.4;
     }
   }
   ctx.putImageData(frame,0,0);
 }
 return draw;
}
let render, fallback=false, last=0, raf=0, gone=false;
function init(){
 let gl;
 try {
   gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false});
   if(!gl)throw new Error();
   render=webGL(gl);
 }catch{
   const replacement=canvas.cloneNode();
   canvas.replaceWith(replacement);canvas=replacement;
   fallback=true;render=software();
 }
}
init();
function schedule(){
 if(!raf&&!document.hidden&&!gone)raf=requestAnimationFrame(update);
}
function update(ms){
 raf=0;
 if(ms-last<(fallback ? 40:21))return schedule();
 const dt=Math.min(.08,(ms-last)*.001);
 last=ms;
 if(playing)clock+=dt*.51;
 const speed=motion.matches ? 1:1-Math.exp(-dt*8);
 yaw+=(targetYaw-yaw)*speed; pitch+=(targetPitch-pitch)*speed;
 if(!pointer)flare*=Math.exp(-dt*1.6);
 render();
 if(playing||flare>.005||Math.abs(targetYaw-yaw)+Math.abs(targetPitch-pitch)>.001)schedule();
}
function resize(){
 const d=Math.min(devicePixelRatio,2,Math.sqrt((fallback?1000000:2600000)/(canvas.clientWidth*canvas.clientHeight)));
 canvas.width=Math.round(canvas.clientWidth*d);canvas.height=Math.round(canvas.clientHeight*d);
 schedule();
}
const observer=new ResizeObserver(resize);observer.observe(canvas);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();gone=true;cancelAnimationFrame(raf);raf=0});
canvas.addEventListener('webglcontextrestored',()=>{gone=false;init();resize()});
const pause=$('#motion');
function display(){
 pause.classList.toggle('paused',!playing);
 pause.title=playing?lang('暂停动画','Pause motion'):lang('播放动画','Play motion');
 pause.setAttribute('aria-label',pause.title);
 schedule();
}
pause.onclick=()=>{playing=!playing;display()};
motion.addEventListener('change',()=>{playing=!motion.matches;display()});
function look(e){
 focusX=e.clientX/canvas.clientWidth;focusY=1-e.clientY/canvas.clientHeight;flare=1;schedule();
}
canvas.onpointerdown=e=>{
 if(pointer||e.button!==0)return;
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,a:targetYaw,p:targetPitch};
 canvas.setPointerCapture(e.pointerId);look(e);tune();
};
canvas.onpointermove=e=>{
 if(pointer?.id!==e.pointerId)return;
 targetYaw=clamp(pointer.a+(e.clientX-pointer.x)*1.94/canvas.clientWidth,-.96,.96);
 targetPitch=clamp(pointer.p+(pointer.y-e.clientY)*2/canvas.clientHeight,-.72,.85);
 look(e);tune();
};
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
 if(e.pointerId===pointer?.id){pointer=null;tune();schedule()}
};
canvas.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
 e.preventDefault();
 targetYaw=clamp(targetYaw+(e.key==='ArrowLeft'?-.1:e.key==='ArrowRight'?.1:0),-.96,.96);
 targetPitch=clamp(targetPitch+(e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0),-.72,.85);
 if(e.key==='Home')targetYaw=targetPitch=0;
 schedule();tune();
};

let audio,master,filter,tones=[],enabled=false,timer;
function note(text){
 clearTimeout(timer);$('#status').textContent=text;
 timer=setTimeout(()=>$('#status').textContent='',2300);
}
function setupAudio(){
 audio=new (window.AudioContext||window.webkitAudioContext)();
 master=audio.createGain();master.gain.value=0;master.connect(audio.destination);
 filter=audio.createBiquadFilter();filter.type='lowpass';filter.Q.value=.65;filter.connect(master);
 for(const [i,r] of [1,1.501,2.002,2.995,4.498,6.008].entries()){
   const o=audio.createOscillator(), g=audio.createGain(), lfo=audio.createOscillator(), mod=audio.createGain();
   o.type=i<2?'triangle':'sine';
   g.gain.value=.13/(1+i*.56);
   lfo.frequency.value=.055+i*.027;mod.gain.value=g.gain.value*.57;
   lfo.connect(mod).connect(g.gain);lfo.start();
   o.connect(g).connect(filter);o.start();tones.push([o,r]);
 }
}
function tune(){
 if(!audio||!master||!filter)return;
 const t=audio.currentTime;
 master.gain.setTargetAtTime(enabled&&!document.hidden?.2+.31*settings[0]:0,t,.13);
 filter.frequency.setTargetAtTime(220+1300*settings[2]**2+(pointer?800:0),t,.19);
 for(const [o,ratio] of tones)o.frequency.setTargetAtTime((58+settings[1]*54)*ratio*2**(targetPitch*.22+targetYaw*.027),t,.13);
}
$('#audio').onclick=async()=>{
 try{
  if(!audio)setupAudio();
  if(audio.state==='suspended')await audio.resume();
  enabled=!enabled;tune();
  $('#audio').setAttribute('aria-pressed',String(enabled));
  $('#audio span').textContent=enabled?lang('关闭声音','Mute sound'):lang('开启声音','Sound on');
 }catch{note(lang('此浏览器无法启用音频','Audio is unavailable in this browser'))}
};
document.addEventListener('visibilitychange',()=>{
 tune();
 if(document.hidden){cancelAnimationFrame(raf);raf=0}else schedule();
});
const definitions=[
 [lang('振幅','Amplitude'),v=>Math.round(v*100)+'%'],
 [lang('频率','Frequency'),v=>(58+54*v).toFixed(1)+' Hz'],
 [lang('色调','Hue'),v=>Math.round(251-v*89)+'°']
];
definitions.forEach(([label,format],i)=>{
 const dial=document.createElement('div');
 dial.className='control';dial.tabIndex=0;
 dial.setAttribute('role','slider');dial.setAttribute('aria-label',label);
 dial.setAttribute('aria-valuemin','0');dial.setAttribute('aria-valuemax','100');
 dial.setAttribute('aria-orientation','vertical');
 dial.title=lang('上下拖动调节，双击复位','Drag vertically to adjust. Double-click to reset.');
 dial.innerHTML='<div class="dial" aria-hidden="true"><b></b></div><div class="readout">'+label+'<span class="value"></span></div>';
 const original=settings[i];
 function set(value){
   const v=settings[i]=clamp(Math.round(value*100)/100,0,1);
   dial.querySelector('.value').textContent=format(v);
   dial.style.setProperty('--angle',v*264+'deg');
   dial.setAttribute('aria-valuenow',Math.round(v*100));
   dial.setAttribute('aria-valuetext',format(v));schedule();tune();
 }
 let start;
 dial.onpointerdown=e=>{
   if(e.button!==0)return;
   start={y:e.clientY,x:e.clientX,v:settings[i],id:e.pointerId};
   dial.setPointerCapture(e.pointerId);
 };
 dial.onpointermove=e=>{
   if(start?.id===e.pointerId)set(start.v+(start.y-e.clientY+e.clientX-start.x)/160);
 };
 dial.onlostpointercapture=dial.onpointerup=dial.onpointercancel=()=>{start=null};
 dial.ondblclick=()=>set(original);
 dial.onwheel=e=>{e.preventDefault();set(settings[i]-Math.sign(e.deltaY)*.03)};
 dial.onkeydown=e=>{
   const steps={ArrowLeft:-1,ArrowDown:-1,ArrowUp:1,ArrowRight:1,PageUp:10,PageDown:-10,Home:-100,End:100};
   if(!Object.hasOwn(steps,e.key))return;
   e.preventDefault();set(settings[i]+steps[e.key]/100);
 };
 $('#dials').append(dial);set(original);
});
$('#capture').onclick=()=>{
 render();
 canvas.toBlob(blob=>{
   if(!blob)return note(lang('保存失败，请重试','Try saving again'));
   const a=document.createElement('a');
   a.href=URL.createObjectURL(blob);a.download='SIGNAL-614.png';
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
   note(lang('已导出 PNG','PNG exported'));
 });
};
display();resize();
})();
