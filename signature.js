(() => {
  'use strict';
  const canvas = document.getElementById('signature');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const {sin, cos, PI, exp, min, max, sqrt} = Math;
  const TAU = 2 * PI;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => max(0, min(1, x));
  let seed = 614;
  const rand = () => (seed = Math.imul(seed, 48271) >>> 0) / 4294967296;

  // Custom geometry keeps the silhouette independent of font loading.
  const digits = new Path2D(`
    M161 55 L118 55 C114 43 105 36 88 36
    C61 36 47 57 46 93 C57 81 75 74 95 74
    C137 74 165 100 165 138 C165 182 133 210 86 210
    C30 210 0 174 0 108 C0 41 32 0 89 0
    C130 0 156 22 161 55 Z
    M49 139 C49 159 64 173 85 173 C107 173 121 160 121 140
    C121 120 107 107 85 107 C64 107 49 121 49 139 Z
    M175 42 L224 4 L263 4 L263 206 L217 206 L217 59 L175 91 Z
    M277 133 L370 4 L425 4 L425 128 L451 128 L451 165 L425 165
    L425 206 L381 206 L381 165 L277 165 Z
    M324 128 L381 128 L381 48 Z`);

  let points, flecks, paths, glow;
  function generate() {
    const field = document.createElement('canvas');
    field.width = 458; field.height = 218;
    const g = field.getContext('2d', {willReadFrequently:true});
    g.translate(3,3);
    g.fill(digits,'evenodd');
    const mask = g.getImageData(0,0,458,218).data;
    const inside = (x,y) => mask[4*((y+3)*458+x+3)+3] > 105;

    points = [];
    // Scatter some material beyond the outline for a soft, granular fringe.
    for (let y = 0; y < 210; y++) for (let x = 0; x < 451; x++) {
      if (!inside(x,y)) continue;
      const rim = !(inside(x-2,y) && inside(x+2,y) && inside(x,y+2) && inside(x,y-2));
      if (rand() > (rim ? .68 : .30)) continue;
      const loose = rand() < (rim ? .36 : .073);
      const size = rand();
      const depth = rand();
      const spray = loose ? 9 + rand()**3 * 40 : .65;
      const px = x - 225 + spray * (rand()-.5);
      const py = y - 105 + spray * (rand()-.5);
      const noise = .5 + .21*sin(x*.049+y*.018) + .17*sin(y*.093-x*.012) + .15*cos(x*.11-y*.13);
      const level = clamp(.11+.56*noise + .36*rand() + (rim ? .22 : 0) - (loose ? .29 : 0));
      points.push({
        x:px, y:py, z:depth-.5, j:rand()*TAU, bend:rand(), loose,
        size: .52 + size*size*1.16 + (size>.98 ? .58 : 0),
        tint: (level*7)|0, wave:sin(px*.024+py*.015)
      });
    }
    points.sort((a,b)=>a.tint-b.tint);
    flecks = Array.from({length:700},()=>{
      const a=rand()*TAU,r=sqrt(rand());
      return {x:301*r*cos(a),y:177*r*sin(a),z:rand(),size:.45+rand()**6*1.55,phase:rand()*TAU};
    });
    paths = [
      [-.265,296,75,.21,.4],
      [-.31,281,69,.143,2.75],
      [-.20,302,79,.167,4.52],
      [.275,273,69,-.116,2.1]
    ];
    glow = document.createElement('canvas');
    glow.width=640; glow.height=400;
    const haze=glow.getContext('2d');
    haze.translate(95,95);
    haze.fillStyle='#005bcc';
    haze.filter='blur(25px)';
    haze.globalAlpha=.43;
    haze.fill(digits,'evenodd');
    haze.filter='blur(5px)';
    haze.globalAlpha=.46;
    haze.fillStyle='#009bfe';
    haze.fill(digits,'evenodd');
  }

  const palette=['#0a4a98','#1069d1','#1288ff','#17baff','#4fdfff','#84efff','#c3f9ff','#f6ffff'];
  function flare(x,y,r,opacity) {
    const grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,'#ecffff');
    grad.addColorStop(.06,'#7df8ff');
    grad.addColorStop(.18,'#00caff77');
    grad.addColorStop(1,'#007aff00');
    ctx.globalAlpha=opacity;
    ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r);
    ctx.fillStyle='#9dfaff';
    ctx.fillRect(x-1.2,y-1.2,2.4,2.4);
  }
  function orbiter(ring,id,front,energy,t) {
    const [tilt,x,y,speed,offset]=ring;
    const angle=t*speed+offset;
    const radius=(1-energy*.91);
    const offsetY=sin(t*.2+id)*.026;
    const ry=(y+8*cos(.24*t+id))*radius;
    const rx=x*radius;
    ctx.save();
    ctx.rotate(tilt + offsetY - .65*energy);
    const begin=front?0:PI;
    ctx.beginPath();
    ctx.ellipse(0,0,rx,ry,0,begin,begin+PI);
    ctx.lineWidth=.68;
    ctx.strokeStyle=id===0?'#58daff':'#42a4fc';
    ctx.globalAlpha=(id===0?.53:id===3?.18:.25)*(1-energy*.7);
    ctx.stroke();
    ctx.fillStyle='#70dbff';
    for(let n=0;n<210;n++){
      const a=begin+n*PI/210;
      const dust=sin(n*74.348+id)*cos(n*29.71)*7;
      ctx.globalAlpha=(.27+.25*sin(14.5*n+t))*(1-energy*.95);
      ctx.fillRect((rx+dust)*cos(a),(ry+dust)*sin(a),1.2,1.2);
    }
    if ((sin(angle)>0)===front) {
      for(let n=0;n<58;n++){
        const a=angle-n*speed*.09;
        ctx.beginPath();
        ctx.ellipse(0,0,rx,ry,0,a-speed*.105,a,speed<0);
        ctx.strokeStyle='#73edff';
        ctx.lineWidth=1.2;
        ctx.globalAlpha=(1-n/58)**3*.83;
        ctx.stroke();
      }
      flare(rx*cos(angle),ry*sin(angle),id===0?21:14,.95);
    }
    ctx.restore();
  }

  let w=0,h=0,time=0,last=0,raf=0,view=false;
  let px=0,py=0,reach=0,near=0,press=null,impact=5;
  function render(){
    const scale=min(w/640,h/400);
    const t=reduce.matches?0:time;
    const energy = impact<.56 ? 1-(1-impact/.56)**3 :
      impact<1.82 ? (1+cos(PI*(impact-.56)/1.26))*.5 : 0;
    const swell = 1-energy*.965;
    const rotation=energy*2.3;
    const ct=cos(rotation), st=sin(rotation);
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.translate(w*.5,h*.5);
    ctx.scale(scale,scale);
    ctx.globalCompositeOperation='lighter';
    ctx.fillStyle='#60bcff';
    for(const p of flecks){
      ctx.globalAlpha=(.42+.34*sin(t*.8+p.phase))*p.z;
      ctx.fillRect(p.x+sin(t*.31+p.phase)*6,p.y+cos(t*.36+p.phase)*5,p.size,p.size);
    }
    paths.forEach((ring,id)=>orbiter(ring,id,false,energy,t));
    ctx.save();
    ctx.rotate(rotation);
    ctx.scale(swell,swell);
    ctx.globalAlpha=.78*(1-energy);
    ctx.drawImage(glow,-320,-200);
    ctx.restore();
    ctx.globalAlpha=1;
    let tint=-1;
    for(const p of points){
      if(tint!==p.tint){tint=p.tint;ctx.fillStyle=palette[tint]}
      const k = sin(p.j+t*.72);
      const ripple = cos(p.x*.024+t*1.45+p.wave);
      const motion = (p.loose?4.6:.68) + p.bend*1.1;
      let x = p.x + motion*k + 3*ripple*p.z;
      let y = p.y + motion*cos(p.j+t*.59) + 2.9*p.z*sin(t+p.x*.033);
      if(near>.001){
        const dx=x-px,dy=y-py;
        const fade=near*exp(-(dx*dx+dy*dy)/2800);
        x+=fade*(.91*dx-.55*dy+7*k);
        y+=fade*(.91*dy+.55*dx+p.z*12);
      }
      if(energy>0){
        const width=swell+energy*p.bend*.13;
        const drift=sin(PI*energy)*p.z;
        const vx=(x*ct-y*st)*width-75*drift*k;
        y=(x*st+y*ct)*width+70*drift*cos(p.j);
        x=vx;
      }
      const brightness=(.73+.22*k+.14*ripple);
      const size=p.size*brightness*(1-.58*energy);
      ctx.fillRect(x,y,size,size);
    }
    paths.forEach((ring,id)=>orbiter(ring,id,true,energy,t));
    if(energy>0)flare(0,0,20+energy*95,energy**3*.92);
  }
  function schedule(){
    if(!raf&&view&&!document.hidden&&w&&h)raf=requestAnimationFrame(frame);
  }
  function frame(ms){
    raf=0;
    if(!view||document.hidden)return;
    if(ms-last<31)return schedule();
    const dt=min(.065,(ms-last)*.001);last=ms;
    if(!points)generate();
    time+=dt;
    impact+=dt;
    near+=(reach-near)*(1-exp(-dt*9));
    render();
    if(!reduce.matches)schedule();
  }
  function reset(){
    if(!view||document.hidden){cancelAnimationFrame(raf);raf=0}
    else schedule();
  }
  new ResizeObserver(()=>{
    const dpr=min(2,devicePixelRatio,1060/canvas.clientWidth);
    w=canvas.width=Math.round(canvas.clientWidth*dpr);
    h=canvas.height=Math.round(canvas.clientHeight*dpr);
    schedule();
  }).observe(canvas);
  new IntersectionObserver(entries=>{
    view=entries.at(-1).isIntersecting;reset();
  }).observe(canvas);
  document.addEventListener('visibilitychange',reset);
  reduce.addEventListener('change',()=>{reach=near=0;impact=5;schedule()});
  function focus(e){
    if(reduce.matches)return;
    const rect=canvas.getBoundingClientRect();
    const d=min(rect.width/640,rect.height/400);
    px=(e.clientX-rect.left-rect.width/2)/d;
    py=(e.clientY-rect.top-rect.height/2)/d;
    reach=1;
  }
  canvas.style.cursor='pointer';
  canvas.addEventListener('pointermove',focus,{passive:true});
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    press=[e.clientX,e.clientY];
    focus(e);
  },{passive:true});
  canvas.addEventListener('pointerup',e=>{
    if(!e.isPrimary)return;
    if(e.pointerType==='touch')reach=0;
    if(!reduce.matches&&press&&Math.hypot(press[0]-e.clientX,press[1]-e.clientY)<12&&impact>.85)impact=0;
    press=null;
  },{passive:true});
  function leave(){press=null;reach=0}
  canvas.addEventListener('pointercancel',leave,{passive:true});
  canvas.addEventListener('pointerleave',leave,{passive:true});
})();
