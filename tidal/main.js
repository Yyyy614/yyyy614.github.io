(() => {
'use strict';
const $ = (s,el=document) => el.querySelector(s);
const all = (s,el=document) => [...el.querySelectorAll(s)];
const {apps,art} = window.projects;
const slides = art.slice(0,3);
const hero=$('#home'), header=$('#header'), menu=$('#menu'), lang=$('#language'), sound=$('#sound');
const dlg=$('#overlay'), inside=$('.contents'), close=$('.close');
const motion=matchMedia('(prefers-reduced-motion:reduce)');
let en=new URLSearchParams(location.search).get('lang')==='en',scene=0,unmuted=false,filter=0,film,artIndex=0;
if(!location.search){try{en=sessionStorage.getItem('614.lang')==='en'}catch{}}
const t=(a,b)=>en?b:a;
const tr=v=>Array.isArray(v)?v[+en]||v[0]:v;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon=id=>'<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>';
const num=n=>String(n).padStart(2,'0');
const staticText=all('[data-en]').map(el=>[el,el.textContent,el.dataset.en]);
const staticLabels=all('[data-label]').map(el=>[el,el.getAttribute('aria-label'),el.dataset.label]);
function translate(){
 document.documentElement.lang=t('zh-CN','en');
 document.title='Yyyy614 — '+t('AI 应用与视觉设计','AI Developer & Visual Designer');
 lang.ariaLabel=t('Switch to English','切换到中文');
 for(const [el,cn,eng] of staticText)el.textContent=t(cn,eng);
 for(const [el,cn,eng] of staticLabels){el.ariaLabel=t(cn,eng);if(el.tagName==='BUTTON')el.title=el.ariaLabel}
 $('#signal').href='../signal/index.html'+t('','?lang=en');
 $('.reel-clip').parentNode.ariaLabel=t('播放短片《赤移》','Play Red Shift');
 if(window.localEdition)$('.legacy').href='../red-shift/index.html';
 updateSound();render();show(scene);
}
lang.onclick=()=>{
 en=!en;try{sessionStorage.setItem('614.lang',en?'en':'zh');const u=new URL(location.href);u.searchParams.set('lang',en?'en':'zh');history.replaceState(null,'',u)}catch{}
 translate();
};
function render(){
 $('#catalog').innerHTML=apps.map((item,i)=>
  '<button class="piece" data-app="'+i+'"><div class="cover"><img src="'+esc(item.image)+'" alt="" loading="lazy"><span class="badgemono mono">'+esc(item.stack[0])+'</span><span class="circle">'+icon('out')+'</span></div><div class="meta"><h3>'+esc(tr(item.title))+'</h3><span>'+esc(tr(item.kind))+'</span></div></button>').join('');
 $('.panels').innerHTML=slides.map(({id,name},i)=>'<button title="'+esc(tr(name))+'" data-scene="'+i+'" aria-label="'+esc(tr(name))+'"><img src="assets/'+id+'-sm.webp" alt=""></button>').join('');
 $('#gallery').innerHTML=art.map(({id,name},i)=>'<button class="piece" data-art="'+i+'"><div class="cover"><img src="assets/'+id+'.webp" alt="" loading="lazy"><span class="circle">'+icon('expand')+'</span></div><div class="meta"><h3>'+esc(tr(name))+'</h3><span class="mono">'+num(i+1)+'</span></div></button>').join('');
 all('[data-app]').forEach(b=>b.onclick=()=>study(apps[b.dataset.app]));
 all('[data-art]').forEach(b=>b.onclick=()=>artwork(+b.dataset.art));
 all('[data-scene]').forEach(b=>b.onclick=()=>show(+b.dataset.scene));
}
function show(n){
 scene=(n+slides.length)%slides.length;
 all('.plane img').forEach((img,i)=>img.classList.toggle('here',i===scene));
 all('[data-scene]').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===scene)));
 $('.num b').textContent=num(scene+1);hero.style.setProperty('--slide',scene*100+'%');
 hero.dataset.world=slides[scene].id;
 window.score?.scene(scene);window.atmosphere?.scene(scene);
}
$('.prev').onclick=()=>show(scene-1);
$('.next').onclick=()=>show(scene+1);
$('.focus').onclick=()=>artwork(scene);
function updateSound(){
 sound.setAttribute('aria-pressed',String(unmuted));
 sound.title=sound.ariaLabel=unmuted?t('关闭声音','Mute sound'):t('开启声音','Enable sound');
 window.score?.set(unmuted&&!document.hidden&&!film,dlg.open&&dlg.classList.contains('viewer')?artIndex%3:scene);
}
sound.onclick=()=>{unmuted=!unmuted;updateSound()};
document.addEventListener('visibilitychange',updateSound);
window.addEventListener('pagehide',()=>window.score?.set(false,scene));
window.addEventListener('pageshow',updateSound);
function mobileNav(open){
 header.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>mobileNav(!header.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))mobileNav(false)});
function progress(){
 header.classList.toggle('raised',scrollY>25);
 const current=all('main>section').filter(s=>s.getBoundingClientRect().top<=innerHeight*.34).at(-1);
 const last=innerHeight+scrollY>document.documentElement.scrollHeight-4;
 all('#nav a').forEach(a=>{if(a.hash==='#'+(last?'about':current?.id))a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
addEventListener('scroll',progress,{passive:true});addEventListener('resize',()=>{mobileNav(false);progress()});
const sky=$('.sky');
let px=0,py=0,x=0,y=0,raf=0;
function glide(){
 x+=(px-x)*.085;y+=(py-y)*.085;
 sky.style.setProperty('--mx',x+'px');sky.style.setProperty('--my',y+'px');
 raf=Math.abs(px-x)+Math.abs(py-y)>.04?requestAnimationFrame(glide):0;
}
hero.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||motion.matches||innerWidth<800||matchMedia('(max-aspect-ratio:9/10)').matches)return;
 px=(.5-e.clientX/innerWidth)*20;py=(.5-e.clientY/innerHeight)*14;if(!raf)glide();
});
hero.addEventListener('pointerleave',()=>{px=py=0;if(!raf)glide()});
hero.addEventListener('pointerdown',e=>{
 if(e.target.closest('button,a')||e.button!==0)return;
 const r=hero.getBoundingClientRect(),u=e.clientX/r.width,v=(e.clientY-r.top)/r.height;
 window.atmosphere?.burst(u,v);window.score?.accent(u,v);
});
function swipe(el,fn){
 let start;
 el.addEventListener('touchstart',e=>{
  start=e.touches.length===1&&!e.target.closest('a,button')?e.touches[0]:null;
 },{passive:true});
 el.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)fn(dx>0?-1:1);
  start=null;
 },{passive:true});
}
swipe(hero,dir=>show(scene+dir));
swipe(inside,dir=>{if(dlg.classList.contains('viewer'))artwork(artIndex+dir)});
all('.filters button').forEach((b,i)=>b.onclick=()=>{
 filter=i;
 all('.filters button').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===filter)));
 $('.feature').hidden=$('#motion').hidden=i===2;$('#gallery').hidden=i===1;progress();
});
function open(mode){
 dlg.className=mode;
 document.documentElement.classList.add('modal');
 dlg.showModal();dlg.scrollTop=0;close.focus({preventScroll:true});
}
close.onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target===inside)dlg.close()});
dlg.addEventListener('close',()=>{
 film?.stop();film=null;inside.replaceChildren();dlg.className='';
 document.documentElement.classList.remove('modal');updateSound();
});
function study(item){
 const demo=item.steps?.length?'<div class="demo"><div class="demo-title"><h3>'+esc(tr(item.demo))+'</h3><span>'+t('示例','Sample')+'</span></div><div class="steps">'+item.steps.map(([label],i)=>'<button><span class="mono">'+num(i+1)+'</span>'+esc(tr(label))+'</button>').join('')+'</div><p aria-live="polite"></p></div>':'';
 inside.innerHTML='<article class="case"><img class="case-image" src="'+esc(item.image)+'" alt=""><div class="case-info"><span class="mono tag">'+esc(item.stack.join(' / '))+'</span><h2 id="dialog-title">'+esc(tr(item.title))+'</h2><p>'+esc(tr(item.story))+'</p>'+demo+'<a class="pill" target="_blank" rel="noopener" href="'+esc(item.url)+'">'+icon('git')+t('查看项目','View project')+icon('out')+'</a></div></article>';
 const steps=all('.steps button',inside);
 steps.forEach((step,i)=>step.onclick=()=>{
   steps.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   $('.demo p',inside).textContent=tr(item.steps[i][1]);
 });
 steps[0]?.click();open('study');
}
function artwork(index){
 artIndex=(index+art.length)%art.length;
 const {id,name,note}=art[artIndex];
 if(!dlg.open){
  inside.innerHTML='<div class="art-stage"><img draggable="false" alt=""><div class="caption"><div><div class="mono tag"></div><h2 id="dialog-title"></h2><p></p></div><div class="pager"><button class="prev circle" aria-label="'+t('上一幅','Previous')+'">'+icon('arrow')+'</button><button class="next circle" aria-label="'+t('下一幅','Next')+'">'+icon('arrow')+'</button></div></div><button class="zoom circle"></button></div>';
  $('.prev',inside).onclick=()=>artwork(artIndex-1);
  $('.next',inside).onclick=()=>artwork(artIndex+1);
  const stage=$('.art-stage'),im=$('img',stage),zoom=$('.zoom');
  zoom.onclick=im.onclick=()=>{stage.classList.toggle('enlarged');zoomLabel()};
  stage.onpointermove=e=>{
   if(stage.classList.contains('enlarged'))im.style.objectPosition=(e.clientX/innerWidth*100)+'% '+(e.clientY/innerHeight*100)+'%';
  };
  open('viewer');
 }
 const img=$('img',inside);img.src='assets/'+id+'.webp';img.alt=tr(name);img.style.objectPosition='68% 50%';
 $('.art-stage').classList.remove('enlarged');zoomLabel();
 $('.tag',inside).textContent=num(artIndex+1)+' / '+num(art.length)+'   —   '+id.toUpperCase();
 $('#dialog-title').textContent=tr(name);$('.caption p').textContent=tr(note);
 if(!motion.matches)img.animate([{opacity:.12,transform:'scale(1.035)'},{opacity:1,transform:'none'}],{duration:650,easing:'ease-out'});
 window.score?.scene(artIndex%3);
}
function zoomLabel(){
 const enlarged=$('.art-stage').classList.contains('enlarged'),button=$('.zoom');
 button.ariaLabel=button.title=enlarged?t('完整画面','Fit image'):t('铺满画面','Fill screen');
 button.innerHTML=enlarged?'−':'+';
}
all('button.film').forEach(b=>b.onclick=()=>{
 window.score?.set(false,scene);
 film=window.screenFilm(inside,en,icon,b.hasAttribute('data-tidal'));open('movie');
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')mobileNav(false);
 if(film){film.keys(e);return}
 if(e.ctrlKey||e.metaKey||e.altKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 const dir=e.key==='ArrowLeft'?-1:1;
 if(dlg.open){if(dlg.classList.contains('viewer'))artwork(artIndex+dir);return}
 if(scrollY<hero.clientHeight*.55)show(scene+dir);
});
translate();progress();
})();
