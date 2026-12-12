(() => {
 'use strict';
 const $=s=>document.querySelector(s),root=$('.cover'),images=[...document.querySelectorAll('.hero-pics img')],pic=$('.hero-pics');
 const ball=$('#ball'),ctx=ball.getContext('2d'),ascii=$('#type-field'),art=ascii.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let scene=0,visible=true,running=0,last=0,phase=0,px=0,py=0,dx=0,dy=0,active=false;
 const fragments=['@','6','4','Y','1','+',''],atlas=['01','AI','614','Y4','++','//'];
 ascii.width=138*12;ascii.height=94*18;
 ball.width=500;ball.height=390;
 function globe(now){
  const c=ctx;c.clearRect(0,0,500,390);c.save();c.translate(250,195);c.scale(1.02,.92);
  c.fillStyle='#bdf51e';c.strokeStyle='#101010';c.lineWidth=7;
  c.beginPath();c.arc(0,0,171,0,Math.PI*2);c.fill();c.stroke();
  c.save();c.clip();c.lineWidth=5.2;
  const a=.26+dy*.23,tau=Math.PI*2;
  const project=(x,y,z)=>[x*171,(y*Math.cos(a)-z*Math.sin(a))*171];
  function curve(fn,begin,end){
   c.beginPath();
   for(let j=0;j<=70;j++){
    const [x,y,z]=fn(begin+(end-begin)*j/70);
    const p=project(x,y,z);
    if(y*Math.sin(a)+z*Math.cos(a)<0)c.moveTo(...p);else c.lineTo(...p);
   }
   c.stroke();
  }
  for(let i=0;i<18;i++){
   let u=i/18*tau+now*.36+dx;
   curve(v=>[Math.sin(u)*Math.cos(v),Math.sin(v),Math.cos(u)*Math.cos(v)],-Math.PI/2,Math.PI/2);
  }
  for(let k=1;k<10;k++){
   const v=(k/10-.5)*Math.PI;
   curve(u=>[Math.sin(u)*Math.cos(v),Math.sin(v),Math.cos(u)*Math.cos(v)],-Math.PI,Math.PI)
  }
  c.restore();c.lineWidth=7;
  c.beginPath();c.ellipse(0,0,237,47,-.17,-.33,Math.PI+.41);c.stroke();
  const dot=.42+(now*.76%Math.PI)*.75;
  c.translate(0,0);c.rotate(-.17);c.beginPath();c.arc(Math.cos(dot)*237,Math.sin(dot)*47,13,0,Math.PI*2);c.fillStyle='#101010';c.fill();c.restore();
 }
 function type(t){
   const data=window.plates[scene];art.clearRect(0,0,ascii.width,ascii.height);art.font='bold 19px monospace';
   for(let row=0;row<94;row++){
    let line='',glow='';
    for(let col=0;col<138;col++){
     const level=data.charCodeAt(row*138+col)-65;
     const spark=level===6,lab=atlas[(row+col)%6][(row+col+Math.floor(t*3))%2];
     line+=level<0||spark?' ':((row+Math.floor(t*7))%37===0?lab:fragments[level]);
     glow+=spark?lab:' ';
    }
    art.fillStyle='#0a0b0c';art.fillText(line,0,(row+1)*18,ascii.width);
    art.fillStyle='#678500';art.fillText(glow,0,(row+1)*18,ascii.width);
   }
 }
 function loop(now){
  running=0;if(!visible||document.hidden)return;
  const dt=Math.min(.075,(now-last)/1000);
  if(dt>=.029||reduce.matches){
   last=now;phase+=reduce.matches?0:dt;
   dx+=(px-dx)*.15;dy+=(py-dy)*.15;
   pic.style.setProperty('--x',dx*10+'px');pic.style.setProperty('--y',dy*6+'px');
   globe(phase);if(active)type(phase);
  }
  if(!reduce.matches)running=requestAnimationFrame(loop);
 }
 function wake(){if(!running)running=requestAnimationFrame(loop)}
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(root);
 reduce.addEventListener('change',wake);document.addEventListener('visibilitychange',wake);
 function change(n){
  scene=(n+3)%3;root.dataset.slide=scene;
  images.forEach((im,i)=>im.classList.toggle('on',scene===i));
  $('.counter strong').textContent='0'+(scene+1);root.style.setProperty('--scene',scene*100+'%');
  if(active)type(phase);window.score.scene(scene);
 }
 $('.back').onclick=()=>change(scene-1);$('.forward').onclick=()=>change(scene+1);
 $('.artmode').onclick=e=>{
  active=!active;
  e.currentTarget.setAttribute('aria-pressed',String(active));
  root.classList.toggle('typemix',active);
  if(active)type(phase);
  window.score.accent(.48,.62);
 };
 root.addEventListener('pointermove',e=>{
  if(reduce.matches||e.pointerType!=='mouse')return;
  px=(e.clientX/innerWidth-.5)*2;py=(e.clientY/innerHeight-.5)*2;
 });
 root.addEventListener('pointerleave',()=>{px=py=0});
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]')||scrollY>root.clientHeight*.42)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')change(scene+(e.key==='ArrowRight'?1:-1));
 });
 let touch;
 root.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
 root.addEventListener('touchend',e=>{
  if(!touch)return;
  const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(x)>58&&Math.abs(x)>Math.abs(y)*1.6)change(scene+(x>0?-1:1));touch=null;
 },{passive:true});
 globe(0);change(0);
 window.edition={change,scene:()=>scene};
})();
