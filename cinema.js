(() => {
'use strict';
let filmUrl;
function movieUrl(){
 if(filmUrl)return filmUrl;
 const embed=document.getElementById('embedded-film');
 if(!embed)return 'assets/redshift.mp4';
 const encoded=embed.textContent.trim(),pieces=[];
 for(let x=0;x<encoded.length;x+=262144){
   const block=atob(encoded.slice(x,x+262144));
   const buf=new Uint8Array(block.length);
   for(let i=0;i<buf.length;i++)buf[i]=block.charCodeAt(i);
   pieces.push(buf);
 }
 filmUrl=URL.createObjectURL(new Blob(pieces,{type:'video/mp4'}));
 return filmUrl;
}
function mini(teaser){
 const motion=matchMedia('(prefers-reduced-motion:reduce)');
 const dlg=document.querySelector('#overlay');
 let visible=false;
 function sync(){
   if(!visible||document.hidden||dlg.open||motion.matches){
     teaser.pause();return;
   }
   teaser.defaultMuted=teaser.muted=true;teaser.play().catch(()=>{});
 }
 new MutationObserver(sync).observe(dlg,{attributes:true,attributeFilter:['open']});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(teaser);
 document.addEventListener('visibilitychange',sync);
 motion.addEventListener('change',sync);
}
document.querySelectorAll('.reel-clip video,.feature video').forEach(mini);
window.screenFilm=(body,en,icon,kind)=>{
 const reel=kind==='reel',tidal=kind==='tidal';
 const duration=reel?24:tidal?28:40;
 const t=(zh,eng)=>en?eng:zh;
 const time=x=>Math.floor(x/60)+':'+('0'+Math.floor(x%60)).slice(-2);
 const seq=reel?[[0,'开场','Opening'],[2,'销售','Sales'],[6,'协作','Teams'],[10,'审片','Studio'],[14,'分镜','Boards'],[18,'影像','Film'],[22,'落款','Credits']]:tidal?[[0,'潮汐','Tidal'],[4,'深潜','Dive'],[8,'鲸游','Whale'],[14,'日冕','Corona'],[18,'日蚀','Eclipse'],[22,'星图','Stars'],[26,'落款','Credits']]:[[0,'赤移','Red Shift'],[6,'信号','Signal'],[12,'应用','Apps'],[18,'设计','Design'],[24,'流体','Liquid'],[28,'穿越','Transit'],[36,'落款','Credits']];
 const lbl=reel?t('作品短片','Showreel'):tidal?t('潮汐','Tidal'):t('赤移','Red Shift');
 const details=reel?t(['开发与视觉设计。','查看客户意图，确认回复，再由人工接手。','从虚拟工位到跨部门交接。','锁定人物参考，预演五个镜头。','从故事板到拍摄机位。','《潮汐》和《赤移》短片选段。','Yyyy614 的作品选集。'],['AI development and visual design.','A suggestion, a reply and a human handoff.','From a virtual office to agent handoffs.','Character reference and a five-shot review.','Boards and camera placement.','Excerpts from Tidal and Red Shift.','Work by Yyyy614.']):tidal?t(['海面之下，还有一片星空。','游入幽蓝的深海。','星尘勾勒出座头鲸的轮廓。','冷光渐远，炽热的弧线初现。','最后一束光从边缘溢出。','星点聚成三个数字。','Yyyy614 的光影实验。'],['A second sky below the waves.','A descent into the blue.','Stardust traces a humpback whale.','A burning arc appears.','Light spills across the rim.','The stars form three numbers.','A film by Yyyy614.']):t(['一束光，沿金属的刻纹苏醒。','悬浮的圆环在山谷上空展开。','数字、声音和颜色，三组交互实验。','从冰蓝玻璃，到橙色树脂与陶瓷。','镜面从一条曲线折叠成形。','循着光的方向，穿过引力边界。','影像、代码与声音。'],['A glint of light finds its way along machined metal.','A ring hangs in the light above the valley.','Three experiments with digits, sound and color.','A passage through an imagined gallery.','A mirror folds around a single curve.','Into the light, beyond gravity.','Image, code and sound.']);
 const colors=reel?['#99c110','#85a927','#8dc154','#405c83','#6b6e75','#126fb1','#a7cd29']:tidal?['#1368ad','#043879','#4176af','#ea4c10','#f67700','#3493dc','#374e64']:['#92381c','#c76640','#f6541c','#345bce','#e3a690','#e76612','#525252'];
 const volume='<svg viewBox="0 0 24 24" class="ic"><path d="M12 4 6 9H3v6h3l6 5z"/><path d="M16 8q3 4 0 8m3-11q5 7 0 14"/></svg>';
 const quiet='<svg viewBox="0 0 24 24" class="ic"><path d="M12 4 6 9H3v6h3l6 5z"/><path d="m16 9 6 6m-6 0 6-6"/></svg>';
 const showFull=document.fullscreenEnabled||'webkitEnterFullscreen' in HTMLVideoElement.prototype;
 const dialog=body.closest('dialog');
 body.innerHTML=`<div class="cinema">
  <video playsinline preload="auto" aria-label="${lbl}"></video>
  <div class="cinema-title"><span class="film-sun"></span><h2 id="dialog-title">${lbl}</h2><span class="mono">${reel?'':t(tidal?'TIDAL · ':'RED SHIFT · ','')}${window.portfolioProfile.name} / ${window.portfolioProfile.year}</span></div>
  <div class="frame-note"><b></b><span></span></div>
  <div class="cinema-ui">
    <div class="chapters"></div>
    <div class="track"><div class="track-current"></div><input type="range" step="0.01" min="0" max="${duration}" value="0" aria-label="${t('播放进度','Playback position')}"></div>
    <div class="deck">
     <button class="pp"></button>
     <button class="volume"></button>
     <span class="mono time">0:00 <i>/</i> ${time(duration)}</span>
     <span class="mono now"></span>
     <button class="full"${showFull?'':' hidden'}>${icon('expand')}</button>
    </div>
  </div>
  <div class="film-error" role="status" hidden></div>
 </div>`;
 const $=s=>body.querySelector(s);
 const player=$('.cinema'),v=$('video'),pp=$('.pp'),vol=$('.volume'),full=$('.full'),range=$('input'),current=$('.track-current'),timer=$('.time'),now=$('.now'),error=$('.film-error');
 let raf,hideAfter,active=-1,ended=false;
 let localUrl='',buffering=false,pending=0;
 const request=new AbortController();
 // Simple local HTTP servers may omit byte-range support. Buffer on the first seek only.
 function seek(at){
   pending=Math.max(0,Math.min(duration,at));
   if(buffering)return;
   if(!v.readyState||localUrl||v.seekable.length&&v.seekable.end(v.seekable.length-1)>=pending||location.protocol==='file:'){
     v.currentTime=pending;
     return;
   }
   buffering=true;
   fetch(v.src,{signal:request.signal}).then(res=>{
     if(!res.ok)throw Error(res.status);
     return res.blob();
   }).then(data=>{
     if(ended)return;
     localUrl=URL.createObjectURL(data);
     const resume=!v.paused;
     v.src=localUrl;v.currentTime=pending;
     if(resume)play();
   }).catch(()=>{if(!ended)v.currentTime=pending}).finally(()=>{buffering=false});
 }
 const chapters=seq.map(([at,cn,eng],i)=>{
  const el=document.createElement('button');
  el.className='chapter';
  el.style.flexGrow=(seq[i+1]?.[0]??duration)-at;
  el.textContent=t(cn,eng);el.ariaLabel=t(cn,eng);el.title=time(at)+'  '+t(cn,eng);
  const thumb=document.createElement('span');
  thumb.className='film-thumb';thumb.setAttribute('aria-hidden','true');thumb.style.setProperty('--x',-((i+.5)/7*100)+'%');
  const strip=document.createElement('img');strip.alt='';strip.src=document.getElementById(reel?'reel-strip':tidal?'tidal-strip':'film-strip').src;
  thumb.append(strip);el.prepend(thumb);
  el.onclick=()=>{seek(at);tick(false);play()};
  $('.chapters').append(el);return el;
 });
 function tick(loop=true){
   const tm=v.currentTime||0;
   const ix=seq.findLastIndex(([at])=>tm>=at);
   const text=seq[ix][en?2:1];
   if(ix!==active){
     chapters.forEach((a,i)=>a.classList.toggle('on',i===ix));
     active=ix;now.textContent=text;
     $('.frame-note b').textContent=text;
     $('.frame-note span').textContent=details[ix];
     player.style.setProperty('--glow',colors[ix]);
   }
   timer.innerHTML=time(tm)+' <i>/</i> '+time(duration);
   range.value=tm;range.setAttribute('aria-valuetext',time(tm)+' / '+time(duration));
   current.style.transform='scaleX('+Math.min(tm/duration,1)+')';
   if(loop&&!v.paused)raf=requestAnimationFrame(()=>tick());
 }
 function visible(){
  dialog.classList.remove('immersed');clearTimeout(hideAfter);
  if(!v.paused&&!matchMedia('(orientation:portrait) and (max-width:760px)').matches)hideAfter=setTimeout(()=>{if(!v.paused&&!document.hidden)dialog.classList.add('immersed')},2450);
 }
 function state(){
   cancelAnimationFrame(raf);tick();visible();
   pp.innerHTML=icon(v.paused?'play':'pause');
   pp.ariaLabel=v.paused?t('播放','Play'):t('暂停','Pause');pp.title=pp.ariaLabel;
   vol.innerHTML=v.muted?quiet:volume;vol.ariaLabel=v.muted?t('取消静音','Unmute'):t('静音','Mute');vol.title=vol.ariaLabel;
   full.ariaLabel=document.fullscreenElement?t('退出全屏','Exit fullscreen'):t('全屏','Fullscreen');full.title=full.ariaLabel;
   player.classList.toggle('paused',v.paused);
 }
 function play(){error.hidden=true;if(v.ended)v.currentTime=0;v.play().catch(e=>{if(!ended&&e.name!=='AbortError'){visible();state();if(e.name!=='NotAllowedError'){error.textContent=t('视频未能解码，请用 Chrome 或 Edge 打开。','Video unavailable. Try Chrome or Edge.');error.hidden=false}}})}
 const toggle=()=>v.paused?play():v.pause();
 const mute=()=>{v.muted=!v.muted;state()};
 pp.onclick=toggle;vol.onclick=mute;
 full.onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(document.fullscreenEnabled)await document.documentElement.requestFullscreen();
   else v.webkitEnterFullscreen?.();
  }catch{v.webkitEnterFullscreen?.()}
 };
 const fullscreenOnEntry=!!document.fullscreenElement;
 document.addEventListener('fullscreenchange',state);
 v.onplay=v.onpause=v.onended=state;v.onseeked=()=>tick(false);
 range.oninput=()=>{seek(parseFloat(range.value));visible();tick(false)};
 range.onchange=visible;
 v.onclick=()=>{if(dialog.classList.contains('immersed')&&matchMedia('(pointer:coarse)').matches)visible();else toggle()};
 player.onpointermove=player.onfocusin=visible;
 const hide=()=>{if(document.hidden)v.pause()};
 document.addEventListener('visibilitychange',hide);
 v.src=reel?'assets/reel.mp4':tidal?'assets/tidal.mp4':movieUrl();state();play();
 return {
   keys(e){
     visible();
     if(e.altKey||e.metaKey||e.ctrlKey)return;
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(v.currentTime+(e.key==='ArrowLeft'?-3:3))}
     if(e.code==='Space'){e.preventDefault();toggle()}
     if(e.key.toLowerCase()==='m')mute();
     if(e.key.toLowerCase()==='f')full.click()
   },
   stop(){
    ended=true;cancelAnimationFrame(raf);clearTimeout(hideAfter);request.abort();
    if(localUrl)URL.revokeObjectURL(localUrl);
    document.removeEventListener('visibilitychange',hide);
    document.removeEventListener('fullscreenchange',state);
    if(!fullscreenOnEntry&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    v.onpause=v.onplay=v.onended=v.onseeked=null;v.pause();v.removeAttribute('src');v.load();
   }
 };
};
})();
