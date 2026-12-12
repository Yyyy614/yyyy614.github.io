(() => {
  'use strict';
  const symbols = {
    slate: 'M3 10h18v10H3z M3 10 2 5l18-3 1 5z M6 4l4 4 M13 3l4 4',
    lock: 'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3',
    unlock: 'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0 M12 14v3',
    play: 'M6 3 21 12 6 21Z',
    pause: 'M6 4h4v16H6z M14 4h4v16h-4z',
    check: 'm4 12 5 5L20 6',
    flag: 'M5 21V4q4-3 8 0t7 0v10q-3 3-7 0t-8 0',
    plus: 'M4 12h16 M12 4v16',
    minus: 'M4 12h16',
    reset: 'M4 5v6h6M4 11a8 8 0 1 1 1.5 6'
  };
  function icon(name) {
    const fill = ['play','pause'].includes(name) ? 'currentColor' : 'none';
    return '<svg aria-hidden="true" class="pix-icon" viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[name]+'"/></svg>';
  }
  // Read the artist's two boards in native pixel coordinates.
  const art = (sheet, rect, label='') =>
    '<svg class="pix-art" viewBox="'+rect.join(' ')+'" preserveAspectRatio="xMidYMid slice" '+
    (label ? 'role="img" aria-label="'+label+'"' : 'aria-hidden="true"')+
    '><image href="media/rain-'+sheet+'.webp" width="1672" height="941"/></svg>';
  const stamp = seconds => [Math.floor(seconds / 60), Math.floor(seconds % 60)].map(v=>String(v).padStart(2,'0')).join(':');

  window.studioDemo = (host,id,en=false) => {
    if(id!=='pix') return;
    const T=(cn,eng)=>en?eng:cn;
    const sheets=[
      [74,155,T('中景','Medium'),T('周屿撑着伞，在地铁口等她。','Zhou waits outside the station under his umbrella.')],
      [234,147,T('中远景','Medium wide'),T('林遥出现在斑马线的另一端。','Lin appears across the street.')],
      [386,145,T('双人镜头','Two-shot'),T('他递出明信片，两人的指尖短暂停住。','He passes her the postcard. Their fingers meet.')],
      [537,133,T('特写','Close-up'),T('林遥移开视线，轻轻摇头。','Lin looks away and shakes her head.')],
      [675,135,T('全景','Wide'),T('她走向灯火，他留在原地。','She steps into the light. He stays behind.')]
    ];
    const cast=[
      [T('周屿','Zhou Yu'),[485,102,164,186],[485,92,163,330]],
      [T('林遥','Lin Yao'),[1289,125,199,204],[1289,92,202,330]]
    ];
    const shots=sheets.map(([y,height,scale,line],i)=>({
      y,height,scale,line,index:i,number:'0'+(i+1),duration:3,status:0
    }));
    function shotArt(shot,describe=false) {
      const {index,y,height,line}=shot;
      if(index===3){
        // The source uses a split screen. Keep both faces in frame even when pinned.
        return '<span class="pix-pair" '+(describe?'role="img" aria-label="'+line+'"':'aria-hidden="true"')+'>'+
          '<span>'+art('story',[136,y,259,height])+'</span>'+
          '<span>'+art('story',[402,y,287,height])+'</span></span>';
      }
      if(!describe&&index===1)return art('story',[186,y,245,height]);
      if(!describe&&index===4)return art('story',[216,y,250,height]);
      const focal=index===1?' pix-crossing':index===4?' pix-exit':'';
      return '<span class="pix-focus'+focal+'">'+art('story',[136,y,553,height],describe?line:'')+'</span>';
    }
    const stateNames=[T('待审','Pending'),T('通过','Approve'),T('待改','Revise')];
    const root=document.createElement('div');
    root.className='pix-studio';
    root.lang=en?'en':'zh-CN';
    root.innerHTML=`
      <div class="pix-head">
        <div class="pix-title">${icon('slate')}<strong>${T('雨停之前','Before the Rain Stops')}</strong></div>
        <div class="pix-cast" role="group" aria-label="${T('锁定角色参考','Pin a character reference')}">
          <span class="pix-lock-label"></span>
          ${cast.map(([name,rect],i)=>`<button type="button" data-pin="${i}">${art('cast',rect)}</button>`).join('')}
        </div>
      </div>
      <div class="pix-window">
        <div class="pix-monitor">
          <div class="pix-picture"></div>
          <div class="pix-corners"></div>
          <span class="pix-bug"></span>
        </div>
        <button type="button" class="pix-pin" hidden></button>
      </div>
      <div class="pix-caption" aria-live="polite"><b></b><span></span></div>
      <div class="pix-deck">
        <button type="button" class="pix-play"></button>
        <span class="pix-time"><b></b><i>/</i><span></span></span>
        <input class="pix-scrub" type="range" min="0" max="15" step=".1" value="0" aria-label="${T('预演进度','Preview position')}">
        <button type="button" class="pix-reset" aria-label="${T('重置时长与审片标记','Reset timing and review decisions')}" title="${T('重置时长与审片标记','Reset timing and review decisions')}">${icon('reset')}</button>
      </div>
      <div class="pix-strip" role="group" aria-label="${T('选择镜头','Select shot')}">
        ${shots.map(s=>`<button type="button" data-shot="${s.index}">${shotArt(s)}<span>${s.number}</span><b></b></button>`).join('')}
      </div>
      <div class="pix-bottom">
        <div class="pix-duration">
          <span>${T('镜头时长','Duration')}</span>
          <button type="button" data-edit="-1" aria-label="${T('缩短一秒','Shorten by one second')}">${icon('minus')}</button>
          <b></b>
          <button type="button" data-edit="1" aria-label="${T('延长一秒','Extend by one second')}">${icon('plus')}</button>
        </div>
        <div class="pix-signoff">
          <span class="pix-progress" role="status"></span>
          <button type="button" data-review="2">${icon('flag')}${stateNames[2]}</button>
          <button type="button" data-review="1">${icon('check')}${stateNames[1]}</button>
        </div>
      </div>`;
    host.replaceChildren(root);
    const $=selector=>root.querySelector(selector);
    const $$=selector=>[...root.querySelectorAll(selector)];
    const play=$('.pix-play'),slider=$('.pix-scrub'),thumbs=$$('[data-shot]'),pin=$('.pix-pin');
    const duration=()=>shots.reduce((sum,s)=>sum+s.duration,0);
    const start=index=>shots.slice(0,index).reduce((sum,s)=>sum+s.duration,0);
    let current=-1,position=0,playing=false,anim=0,locked=-1;

    function reference(index) {
      locked=index===locked ? -1 : index;
      const pinned=locked!==-1;
      $('.pix-lock-label').innerHTML=icon(pinned?'lock':'unlock')+(pinned?
        T('已锁定','Pinned'):T('锁定参考','Pin cast'));
      $$('[data-pin]').forEach((button,i)=>{
        button.setAttribute('aria-pressed',String(locked===i));
        button.title=(locked===i?T('解除锁定 · ','Unpin '):T('锁定参考 · ','Pin '))+cast[i][0];
        button.setAttribute('aria-label',button.title);
      });
      pin.hidden=!pinned;
      pin.innerHTML=pinned?art('cast',cast[locked][2])+'<span>'+icon('lock')+cast[locked][0]+'</span>':'';
      pin.setAttribute('aria-label',T('解除角色锁定','Unpin reference'));
    }
    function mark() {
      const shot=shots[current];
      const reviewed=shots.filter(s=>s.status).length;
      $('.pix-progress').textContent=T('已审 ','Reviewed ')+reviewed+'/5';
      thumbs.forEach((button,i)=>{
        const s=shots[i];
        button.setAttribute('aria-pressed',String(i===current));
        button.dataset.verdict=s.status;
        button.querySelector('b').innerHTML=s.status?icon(s.status===1?'check':'flag'):'';
        const status=s.status===1?T('已通过','Approved'):stateNames[s.status];
        button.title=[T('镜头 ','Shot ')+s.number,s.scale,s.duration+'s',status].join(' · ');
        button.setAttribute('aria-label',button.title);
      });
      $$('[data-review]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.review===shot.status)));
      $('.pix-duration b').textContent=shot.duration+'s';
      $('[data-edit="-1"]').disabled=shot.duration<=1;
      $('[data-edit="1"]').disabled=shot.duration>=9;
    }
    function seek(seconds,force=false) {
      const total=duration();
      position=Math.max(0,Math.min(total,seconds));
      slider.max=total;
      slider.value=position;
      slider.style.setProperty('--pix-played',100*position/total+'%');
      $('.pix-time b').textContent=stamp(position);
      $('.pix-time span').textContent=stamp(total);
      const idx=shots.findLastIndex(s=>start(s.index)<=position);
      if(current===idx&&!force)return;
      current=idx;
      const s=shots[idx];
      $('.pix-picture').innerHTML=shotArt(s,true);
      $('.pix-bug').textContent='CUT '+s.number;
      $('.pix-caption b').textContent=s.scale;
      $('.pix-caption span').textContent=s.line;
      mark();
    }
    function transport(on) {
      cancelAnimationFrame(anim);
      playing=on;
      play.innerHTML=icon(on?'pause':'play');
      play.title=on?T('暂停预演','Pause storyboard'):T('播放分镜','Play storyboard');
      play.setAttribute('aria-label',play.title);
      if(!on)return;
      if(position>=duration())seek(0);
      const base=performance.now()-position*1000;
      function tick(now){
        if(!root.isConnected || !root.getClientRects().length){transport(false);return;}
        seek((now-base)/1000);
        if(position>=duration())transport(false);
        else anim=requestAnimationFrame(tick);
      }
      anim=requestAnimationFrame(tick);
    }
    thumbs.forEach((b,i)=>b.onclick=()=>{transport(false);seek(start(i));});
    $$('[data-pin]').forEach((b,i)=>b.onclick=()=>reference(i));
    pin.onclick=()=>reference(locked);
    play.onclick=()=>transport(!playing);
    slider.oninput=()=>{transport(false);seek(+slider.value);};
    $$('[data-edit]').forEach(b=>b.onclick=()=>{
      transport(false);
      const s=shots[current];
      s.duration=Math.max(1,Math.min(9,s.duration+Number(b.dataset.edit)));
      s.status=0;
      seek(start(current),true);
    });
    $$('[data-review]').forEach(b=>b.onclick=()=>{
      transport(false);
      const s=shots[current],v=Number(b.dataset.review);
      s.status=s.status===v?0:v;
      mark();
    });
    $('.pix-reset').onclick=()=>{
      transport(false);
      shots.forEach(s=>{s.duration=3;s.status=0;});
      reference(-1);
      seek(0,true);
    };
    reference(-1);transport(false);seek(0);
    return ()=>cancelAnimationFrame(anim);
  };
})();
