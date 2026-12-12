(() => {
  'use strict';
  const canvas = document.getElementById('sky');
  const home = document.getElementById('home');
  if (!home || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const intro = home.querySelector('.intro');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {min, max, sin, cos, PI, exp, sqrt} = Math;
  const clamp = v => max(0, min(1, v));
  let seed = 61472;
  const random = () => (seed = Math.imul(seed, 48271) >>> 0) / 4294967296;
  let width = 0, height = 0, density = 0, portrait = false, padding = null;
  let time = 0, last = 0, frame = 0, visible = false;
  let aimX = 0, aimY = 0, driftX = 0, driftY = 0;
  let world = 0, nextTrail = 5.6, shooting = null;
  const weights = [1,0,0], bursts = [];

  // Paint only tiny cached light sprites. All coordinates below are CSS pixels.
  function sprite(color, rays) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 88;
    const g = tile.getContext('2d');
    g.translate(44,44);
    const grad = g.createRadialGradient(0,0,0,0,0,44);
    grad.addColorStop(0,'#ffffff');
    grad.addColorStop(.044,'#fffffb');
    grad.addColorStop(.09,color+'df');
    grad.addColorStop(.22,color+'53');
    grad.addColorStop(.50,color+'16');
    grad.addColorStop(1,color+'00');
    g.fillStyle = grad;
    g.fillRect(-44,-44,88,88);
    if (rays) {
      g.rotate(-.12);
      for (let i=0; i<4; i++) {
        g.rotate(PI*.5);
        const end = i%2 ? 41 : 26;
        const ray = g.createLinearGradient(0,0,end,0);
        ray.addColorStop(0,'#fff');
        ray.addColorStop(1,color+'00');
        g.fillStyle=ray;
        g.beginPath(); g.moveTo(0,-2.6); g.lineTo(end,0); g.lineTo(0,2.6); g.fill();
      }
    }
    return tile;
  }
  const palette = [
    ['#dbefff','#79c9ff'], ['#ffe6dc','#ffb07d'], ['#ffe1a6','#ff792a'], ['#fff8da','#ffbf59']
  ].map(([tint,color])=>({tint,soft:sprite(color,false),star:sprite(color,true)}));
  function light(img,x,y,d,a) {
    if (a<.012) return;
    ctx.globalAlpha=clamp(a);
    ctx.drawImage(img,x-d*.5,y-d*.5,d,d);
  }

  // The far stars sit in small, uneven groups. Closer motes have their own
  // slow drift, with stronger parallax than points close to the horizon.
  const groups = [[.19,.193],[.385,.156],[.5,.63],[.83,.19],[.405,.726],[.071,.77]];
  const stars = Array.from({length:158},(_,i)=>{
    const center=groups[i%groups.length];
    const angle=random()*2*PI, radius=.075*random()**1.35;
    return {
      x:i<75 ? center[0]+cos(angle)*radius : random(),
      y:i<75 ? center[1]+sin(angle)*radius-.35*cos(angle)*radius : random()*.79+.075,
      phase:random()*6.28, speed:.33+random()*.77,
      size:.55+random()**2*1.05, power:.27+random()*.47
    };
  });
  const dust = Array.from({length:52},(_,i)=>({
    x:.018+random()*.964, y:random(), depth:.18+.82*random(),
    phase:random()*2*PI, speed:.32+random()*.37,
    size:9+random()**2*19, ray:i%7===0
  }));
  function mask(x,y) {
    if (padding && x>padding.left && x<padding.right && y>padding.top && y<padding.bottom) return .028;
    const vertical=y/height;
    return clamp((vertical-.074)*20)*clamp((.91-vertical)*14);
  }
  function field(index, amount, t) {
    const color=palette[index], wind=[.008,.014,.019][index];
    ctx.fillStyle=color.tint;
    for (let i=0; i<stars.length*density; i++) {
      const p=stars[i];
      const x=width*p.x+driftX*(2+p.size);
      const y=height*(portrait?p.y*.69:p.y)+driftY*2;
      const alpha=mask(x,y)*amount*p.power*(.69+.31*sin(p.phase+t*p.speed));
      if (alpha<.019) continue;
      ctx.globalAlpha=alpha;
      ctx.fillRect(x,y,p.size,p.size);
    }
    for (let i=0; i<dust.length*density; i++) {
      const p=dust[i];
      const depth=p.depth, phase=t*p.speed+p.phase;
      const x=p.x*width+(17*sin(phase*.47)+18*driftX)*depth;
      const y=((p.y-t*wind*depth)%1+1)%1*height+driftY*14*depth;
      const pulse=.5+.5*cos(phase*1.72);
      const alpha=mask(x,y)*amount*(.16+.73*pulse**2)*(.43+depth*.64);
      const d=p.size*(.53+.75*depth)*(p.ray?1.22:1);
      light(p.ray?color.star:color.soft,x,y,d,alpha);
    }
  }

  function meteor() {
    const s=shooting;
    if (!s) return;
    const u=(time-s.start)/1.18;
    if (u>=1) {shooting=null;return}
    const distance=min(290,width*.265);
    const x=width*s.x-u*distance, y=height*s.y+u*distance*.38;
    const a=sin(PI*u)**1.8*mask(x,y);
    const dx=distance*.34*sin(PI*u);
    const tail=ctx.createLinearGradient(x+dx,y-dx*.38,x,y);
    tail.addColorStop(0,palette[world].tint+'00');
    tail.addColorStop(1,palette[world].tint);
    ctx.strokeStyle=tail;ctx.lineWidth=.87; ctx.globalAlpha=.73*a;
    ctx.beginPath();ctx.moveTo(x+dx,y-dx*.38);ctx.lineTo(x,y);ctx.stroke();
    light(palette[world].star,x,y,17,a);
  }
  function sparks() {
    for (let i=bursts.length-1; i>=0; i--) {
      const b=bursts[i], age=time-b.start;
      if (age>1.1) {bursts.splice(i,1);continue}
      const x=b.x*width, y=b.y*height;
      light(palette[3].star,x,y,41,.92*exp(-10*age));
      for (const p of b.particles) {
        const u=age/p.life;
        if (u>=1)continue;
        const f=1-(1-u)**3, prior=1-(1-max(0,u-.109))**3;
        const xx=x+p.dx*f, yy=y+p.dy*f+12*u*u;
        const tailX=x+p.dx*prior, tailY=y+p.dy*prior+9*u*u;
        const alpha=(1-u)**1.55;
        const trail=ctx.createLinearGradient(tailX,tailY,xx,yy);
        trail.addColorStop(0,'#ffa12600');trail.addColorStop(1,'#ffdd8d');
        ctx.strokeStyle=trail;ctx.lineWidth=p.line;ctx.globalAlpha=alpha;
        ctx.beginPath();ctx.moveTo(tailX,tailY);ctx.lineTo(xx,yy);ctx.stroke();
        light(palette[3].soft,xx,yy,p.line*16,alpha);
      }
    }
  }
  function request() {
    if (visible && !document.hidden && width && height && !frame) frame=requestAnimationFrame(draw);
  }
  function draw(ms) {
    frame=0;
    if (!visible || document.hidden) return;
    if (ms-last<30 && !reduced.matches) return request();
    const dt=min(.064,(ms-last)/1000);
    last=ms;
    const still=reduced.matches;
    if (!still) {
      time+=dt;
      driftX+=(aimX-driftX)*(1-exp(-dt*4));
      driftY+=(aimY-driftY)*(1-exp(-dt*4));
      if (time>nextTrail) {
        shooting={start:time,x:portrait?.52+random()*.36:.33+random()*.22,y:.108+random()*.055};
        nextTrail=time+12+random()*9;
      }
    }
    ctx.clearRect(0,0,width,height);
    for (let i=0; i<3; i++) {
      const target = i===world ? 1 : 0;
      weights[i]+=(target-weights[i])*(still?1:1-exp(-dt*3.9));
      if (weights[i]>.005) field(i,weights[i],still?0:time);
    }
    if (!still) {meteor();sparks();request()}
  }
  function measure() {
    width=canvas.clientWidth;height=canvas.clientHeight;
    if (!width || !height) return;
    const d=min(devicePixelRatio,1.65,2050/max(width,height));
    canvas.width=Math.round(width*d);canvas.height=Math.round(height*d);
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    ctx.globalCompositeOperation='lighter';
    portrait=height>width*1.10;
    density=min(1,max(.36,sqrt(width*height/1260000)));
    if (intro) {
      const a=intro.getBoundingClientRect(), b=home.getBoundingClientRect();
      padding={left:a.left-b.left-19,top:a.top-b.top-14,right:a.right-b.left+12,bottom:a.bottom-b.top+15};
    }
    request();
  }
  function visibility() {
    if (visible && !document.hidden) request();
    else { cancelAnimationFrame(frame);frame=0;shooting=null;bursts.length=0; }
  }
  const ro=new ResizeObserver(measure);
  ro.observe(home);
  if (intro) ro.observe(intro);
  new IntersectionObserver(entries=>{
    visible=entries.at(-1).isIntersecting;
    visibility();
  }).observe(home);
  document.addEventListener('visibilitychange',visibility);
  reduced.addEventListener('change',()=>{
    aimX=aimY=driftX=driftY=0;shooting=null;bursts.length=0;request();
  });
  home.addEventListener('pointermove',e=>{
    if (!visible || reduced.matches || e.pointerType==='touch') return;
    aimX=e.clientX/width*2-1;aimY=(e.clientY+scrollY)/height*2-1;
  },{passive:true});
  home.addEventListener('pointerleave',()=>{aimX=aimY=0},{passive:true});

  window.atmosphere={
    scene(index){
      if ([0,1,2].includes(index)) {world=index;request()}
    },
    burst(x,y){
      if (!visible || reduced.matches || !Number.isFinite(x) || !Number.isFinite(y)) return;
      if (bursts.length>=3) bursts.shift();
      const particles=Array.from({length:12},(_,i)=>{
        const a=(i+random()*.68)*PI/6, r=(portrait?30:40)*(.42+random()*.77);
        return {dx:cos(a)*r,dy:sin(a)*r-5,life:.52+.53*random(),line:.63+random()*.66};
      });
      bursts.push({x:clamp(x),y:clamp(y),start:time,particles});
      request();
    }
  };
})();
