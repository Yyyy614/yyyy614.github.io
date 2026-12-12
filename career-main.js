(() => {
'use strict';
const $=(s,el=document)=>el.querySelector(s),all=(s,el=document)=>Array.from(el.querySelectorAll(s));
const {cases:apps,boards,edition}=window;
const dialog=$('#overlay'),slot=$('.contents'),bar=$('#bar'),menu=$('#ham');
const sound=$('#sound'),lang=$('#lang'),list=$('#list'),project=$('#project'),gallery=$('#design-stage');
const icons=id=>'<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>';
const num=i=>String(i+1).padStart(2,'0');
const button=(name,cls,icon)=>'<button aria-label="'+name+'" class="'+cls+'">'+icons(icon)+'</button>';
const l=(cn,eng)=>en?eng:cn;
const text=a=>Array.isArray(a)?a[+en]:a;
const tracks=['muse','panther','iris'];
let teardown;
let en=false,voice=false,focus=0,category=0,tab=0,board=0,frame=0,film=null;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
try{en=sessionStorage.getItem('614.lang')==='en'}catch{}
const language=new URL(location.href).searchParams.get('lang');if(language)en=language==='en';
const staticText=all('[data-en]').map(el=>[el,el.textContent,el.dataset.en]);
const getProject=()=>apps.findIndex(p=>location.hash==='#work-'+p.id);
const viewable=(a,i)=>i===4||(i===0?delivery.selected(a.id):a.cat===i);
if(getProject()>=0){focus=getProject();category=delivery.selected(apps[focus].id)?0:4}
const scrollToEl=el=>el.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
function showNav(on){
 menu.setAttribute('aria-expanded',String(on));bar.classList.toggle('open',on);
}
menu.onclick=()=>showNav(!bar.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))showNav(false)});
function progress(){
 bar.classList.toggle('pinned',scrollY>25);
 const on=all('main>section').filter(el=>el.getBoundingClientRect().top<innerHeight*.37).at(-1);
 const atEnd=innerHeight+scrollY>=document.documentElement.scrollHeight-3;
 for(const a of all('#nav a')){
  if(a.hash==='#'+(atEnd?'about':on?.id))a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 }
}
addEventListener('scroll',progress,{passive:true});
addEventListener('resize',()=>{showNav(false);progress()});
function audio(){
 sound.ariaLabel=sound.title=voice?l('关闭声音','Mute sound'):l('开启声音','Enable sound');
 sound.setAttribute('aria-pressed',String(voice));
 window.score.set(voice&&!film&&!document.hidden,edition.scene());
}
sound.onclick=()=>{voice=!voice;audio()};
window.addEventListener('pagehide',()=>score.set(false,edition.scene()));
window.addEventListener('pageshow',audio);
document.addEventListener('visibilitychange',audio);
function translate(){
 document.documentElement.lang=l('zh-CN','en');
 delivery.setup(en);
 for(const [el,zh,eng] of staticText)el.textContent=l(zh,eng);
 lang.ariaLabel=l('Switch to English','切换到中文');
 $('#nav').ariaLabel=l('导航','Navigation');menu.ariaLabel=l('菜单','Menu');
 $('.back').ariaLabel=l('上一张','Previous cover');$('.forward').ariaLabel=l('下一张','Next cover');
 $('.close').ariaLabel=l('关闭','Close');
 $('#ribbon').ariaLabel=l('项目速览','Project shortcuts');
 $('#apps .switch').ariaLabel=l('应用分类','Filter projects');
 $('#sea').href='tidal/index.html'+l('','?lang=en');
 if(location.protocol==='file:'&&window.localEdition)$('.red').href='red-shift/index.html';
 audio();ribbon();index();design();progress();
}
lang.onclick=()=>{
 en=!en;
 try{sessionStorage.setItem('614.lang',en?'en':'zh');const u=new URL(location.href);u.searchParams.set('lang',en?'en':'zh');history.replaceState(null,'',u)}catch{}
 translate();
};
function ribbon(){
 const items=apps.map((a,i)=>'<button data-go="'+i+'">'+icons('burst')+'<small>'+num(i)+'</small>'+text(a.title)+'</button>').join('');
 $('#ribbon>div').innerHTML='<div class="repeats">'+items+'</div><div class="repeats" aria-hidden="true">'+items.replaceAll('<button','<button tabindex="-1"')+'</div>';
}
$('#ribbon').onclick=e=>{
 const a=e.target.closest('[data-go]');if(!a)return;
 focus=+a.dataset.go;category=delivery.selected(apps[focus].id)?0:4;index();scrollToEl($('#apps'));
};
function index(){
 all('#apps .switch button').forEach((b,i)=>{
  b.setAttribute('aria-pressed',String(i===category));
  b.onclick=()=>{category=i;focus=apps.findIndex(a=>viewable(a,i));index()};
 });
 list.innerHTML=apps.map((a,i)=>viewable(a,category)?'<button data-key="'+i+'"><span class="micro">'+num(i)+'</span><span class="item-label">'+text(a.title)+'</span>'+icons('arrow')+'</button>':'').join('');
 for(const b of all('[data-key]'))b.onclick=()=>{focus=+b.dataset.key;selectProject();if($('#apps').getBoundingClientRect().top<-160)scrollToEl($('#apps'))};
 selectProject();
}
function selectProject(){
 teardown?.();teardown=null;
 const a=apps[focus];
 for(const b of all('[data-key]')){
  const selected=+b.dataset.key===focus;b.setAttribute('aria-pressed',String(selected));
  if(selected&&list.scrollWidth>list.clientWidth)list.scrollLeft=b.offsetLeft-list.offsetLeft-14;
 }
 project.innerHTML='<div class="caseTitle"><h3>'+text(a.title)+'</h3><span>'+text(a.type)+'</span></div><p class="story">'+text(a.story)+'</p><details class="notes"><summary>'+(a.more?text(a.more):l('项目手记','Project notes'))+icons('plus')+'</summary><p>'+text(a.detail)+'</p><div class="micro">'+a.stack+'</div></details>'+
 (a.public?'<a class="codeurl" href="https://github.com/Yyyy614/'+a.public+'" target="_blank" rel="noopener">GitHub '+icons('north')+'</a>':'')+
 '<div class="demo-top"><span><i></i>'+l('交互演示 · 模拟数据','Demo · Sample data')+'</span><b>'+text(a.hint)+'</b></div><div id="demo"></div>';
 delivery.mount(project,a,en);
 if(a.tool==='digest')digest($('#demo'));
 else teardown=window[a.tool+'Demo']($('#demo'),a.id,en);
 if(!reduced.matches)project.animate([{opacity:.4,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
}
function digest(host){
 const feeds=[
 ['arXiv','YoCausal',l('视频模型能分清原因与结果吗？','Can a video model infer causation?'),l('把同一段影像分别正放和倒放，区分识别时间顺序与解释因果关系这两种能力。','Compare forward and reversed clips to distinguish temporal order from causal reasoning.')],
 ['GitHub','Tongzhou',l('工作交接时，怎样保留证据？','How do agents hand over evidence?'),l('把工作编号、执行回执和审批意见一起保存，接手者可以追溯上一轮的结论。','A work ID ties receipts to decisions so the next person can retrace the previous step.')],
 ['Hacker News','Local AI',l('浏览器里如何识别手写数字？','How can a browser read digits?'),l('把一笔手写数字缩放、居中，输入小型神经网络。结果取十个分类里评分最高的一项。','Center the drawing and pass it into a small neural network. Compare ten class scores to obtain its guess.')]
 ];
 let merged=false,ix=0;
 function draw(){
  const rows=merged?[0,1,2]:[0,1,0,2,1];
  host.innerHTML='<div class="digest"><div class="feedbar"><b>AI DAILY <small>'+rows.length+' / 5</small></b><button>'+l(merged?'重置':'合并重复项',merged?'Reset':'Merge duplicates')+'</button></div><div class="feeditems">'+rows.map((n,i)=>'<button aria-pressed="'+(ix===i)+'"><span class="micro">'+num(i)+' &nbsp; '+feeds[n][0]+'</span>'+feeds[n][2]+icons('north')+'</button>').join('')+'</div><div class="feedtext"><b>'+feeds[rows[ix]][1]+'</b><p>'+feeds[rows[ix]][3]+'</p></div></div>';
  $('.feedbar button',host).onclick=()=>{merged=!merged;ix=0;draw()};
  all('.feeditems button',host).forEach((b,i)=>b.onclick=()=>{ix=i;draw()});
 }
 draw();
}
function design(){
 all('#design .switch button').forEach((b,i)=>{
  b.setAttribute('aria-pressed',String(i===tab));
  b.onclick=()=>{tab=i;design()};
 });
 if(tab===0){
  const a=boards[board];
  gallery.innerHTML='<div class="book"><div class="plate"><button id="enlarge" aria-label="'+l('放大原图','Expand board')+'"><img src="media/'+a.frames[frame]+'.webp" alt="'+text(a.name)+'"><span class="disc">'+icons('expand')+'</span></button><div class="platebar"><div class="layers">'+a.frames.map((id,i)=>'<button aria-pressed="'+(i===frame)+'">'+(a.frames.length>1?l(i?'人物设定':'分镜设计',i?'Characters':'Storyboards'):text(a.type))+'</button>').join('')+'</div><span class="micro">'+num(board)+' / '+num(boards.length-1)+'</span></div><p>'+text(a.note)+'</p></div><div class="toc">'+boards.map((b,i)=>'<button aria-pressed="'+(i===board)+'"><span class="micro">'+num(i)+'</span><span>'+text(b.name)+'</span>'+icons('arrow')+'</button>').join('')+'</div></div>';
  all('.toc button').forEach((b,i)=>b.onclick=()=>{board=i;frame=0;design()});
  all('.layers button').forEach((b,i)=>b.onclick=()=>{if(i!==frame){frame=i;design()}});
  $('#enlarge').onclick=()=>viewer(a.frames[frame],text(a.name));
  const toc=$('.toc');if(toc.scrollWidth>toc.clientWidth)toc.scrollLeft=$('.toc [aria-pressed=true]').offsetLeft-toc.offsetLeft-10;
 }else if(tab===1){
  gallery.innerHTML='<div class="films">'+[['tidal','TIDAL',l('潮汐','Tidal'),'00:28'],['poster','RED SHIFT',l('赤移','Red Shift'),'00:40']].map(([id,title,subtitle,dur])=>'<button class="poster" data-film="'+id+'"><img loading="lazy" src="assets/'+id+'.jpg" alt=""><span class="disc">'+icons('play')+'</span><b>'+title+'</b><small class="micro">'+subtitle+' / '+dur+'</small></button>').join('')+'<a class="poster" href="signal/index.html'+l('','?lang=en')+'"><img src="signal/cover.webp" alt=""><span class="disc">'+icons('north')+'</span><b>SIGNAL / 614</b><small class="micro">'+l('粒子海','Particle Sea')+' / WEBGL</small></a></div>';
 }else{
  gallery.innerHTML='<div class="prints">'+tracks.map((id,i)=>'<button><span><img src="media/'+id+'.webp" alt=""></span><b>'+l(['风镜','夜行','液态花'][i],['Velocity','Nocturnal','Liquid Lily'][i])+'</b><i class="micro">0'+(i+1)+' / 03</i>'+icons('north')+'</button>').join('')+'</div>';
  all('.prints button').forEach((b,i)=>b.onclick=()=>{edition.change(i);scrollToEl($('#home'))});
 }
}
function open(id,label){
 dialog.className=id;dialog.ariaLabel=label;dialog.showModal();document.documentElement.classList.add('lock');$('.close').focus({preventScroll:true});
}
function viewer(id,label){
 slot.innerHTML='<div class="sheet"><img src="media/'+id+'.webp" alt="'+label+'" draggable="false"></div><button class="zoom disc" aria-label="'+l('切换缩放','Zoom')+'">+</button>';
 const img=$('.sheet img'),sheet=$('.sheet'),btn=$('.zoom');let zoom=false,drag=null;
 function toggle(x=.5,y=.5){
  zoom=!zoom;sheet.classList.toggle('large',zoom);btn.textContent=zoom?'−':'+';
  sheet.scrollLeft=x*img.clientWidth-sheet.clientWidth/2;sheet.scrollTop=y*img.clientHeight-sheet.clientHeight/2;
 }
 btn.onclick=()=>toggle();
 img.onpointerdown=e=>{drag=[e.clientX,e.clientY,sheet.scrollLeft,sheet.scrollTop];img.setPointerCapture(e.pointerId)};
 img.onpointermove=e=>{if(drag&&zoom&&e.pointerType==='mouse'){sheet.scrollLeft=drag[2]+drag[0]-e.clientX;sheet.scrollTop=drag[3]+drag[1]-e.clientY}};
 img.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){const r=img.getBoundingClientRect();toggle((e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height)}drag=null};
 img.onpointercancel=()=>{drag=null};open('lightbox',label);
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-film]');if(!button)return;
 const first=button.dataset.film;score.set(false,edition.scene());
 film=window.screenFilm(slot,en,icons,first);open('movie',first==='reel'?'Showreel':first==='tidal'?'TIDAL':'RED SHIFT');
});
$('.close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{
 film?.stop();film=null;slot.replaceChildren();dialog.className='';
 document.documentElement.classList.remove('lock');audio();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')showNav(false);film?.keys(e)});
translate();
function openProjectLink(){
 const key=getProject();
 if(key<0)return;
 if(key!==focus||category!==0){category=delivery.selected(apps[key].id)?0:4;focus=key;index()}
 scrollToEl($('#apps'));
}
$('#first-case').onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();if(location.hash!==e.currentTarget.hash)location.hash=e.currentTarget.hash;else openProjectLink()};
window.addEventListener('hashchange',openProjectLink);
openProjectLink();
})();
