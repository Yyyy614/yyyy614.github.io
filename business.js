(() => {
  'use strict';
  const paths = {
    hi:'M3 16v-5a9 9 0 0 1 18 0v5m-18-5h4v8H5q-2 0-2-2zm18 0h-4v8h2q2 0 2-2zm-4 8q0 3-5 3',
    ai:'M12 2c1.2 7 2.9 8.8 10 10-7 1.2-8.8 2.9-10 10-1.2-7-2.9-8.8-10-10 7-1.2 8.8-2.9 10-10Z',
    send:'M3 3l18 9-18 9 3-9-3-9Zm3 9h15',
    cube:'M12 2 2 7v10l10 5 10-5V7L12 2Zm0 20V12L2 7m20 0-10 5M7 4.5l10 5',
    book:'M6 2h10l4 4v16H4V2h2Zm8 0v6h6M8 12h8m-8 5h6',
    reset:'M3 4v6h6m-6 0a9 9 0 1 1 1 7',
    check:'m4 12 5 5L20 6'
  };
  const icon = name => '<svg aria-hidden="true" class="biz-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
  const btn = (id, text, cl='') => '<button type="button" class="'+cl+'" data-act="'+id+'">'+text+'</button>';
  const money = n => '¥'+n.toLocaleString('en-US');
  function sales(el,T){
    const pricing=document.body.dataset.job==='product';
    const replies=pricing?[
      [T('核对需求','Confirm scope'),T('我先记录 50 个席位的需求，请问计划按年采购吗？折扣由销售确认后回复。','I have noted 50 seats. Would you like annual billing? Sales will confirm the discount.')],
      [T('转交销售','Refer to sales'),T('特殊报价需要单独确认，我请负责报价的同事接手。','A custom quote requires separate approval. I will bring in our sales contact.')]
    ]:[
      [T('确认需求','Qualify'), T('没问题。大概几位参加？你们更想看团队协作，还是客户跟进？','Of course. How many people will join? Should we focus on teamwork or lead follow-up?')],
      [T('约时间','Schedule'),T('周四 15:00 方便吗？我可以留出 30 分钟，带大家走一遍销售工作台。','Would 3 pm on Thursday work? I can set aside 30 minutes to show you the sales workspace.')]
    ];
    const opener=pricing?T('我们一次买 50 个席位，今天能确认打八折吗？','Can you confirm a 20% discount today if we buy 50 seats?'):T('我们想约个产品演示，周四下午可以吗？','Could we book a product demo on Thursday afternoon?');
    const modes=[T('AI 协作','AI assist'),T('人工接管','Manual')];
    el.innerHTML=`
      <div class="biz-bar"><b>${icon('hi')}${T('小予','Yu')}</b>
        <div class="biz-tabs">${modes.map((m,i)=>btn('m'+i,m)).join('')}</div></div>
      <div class="biz-split biz-sales">
        <div class="biz-chat" role="log" aria-label="${T('会话','Conversation')}"></div>
        <section class="biz-panel">
          <div class="biz-flex"><b class="biz-mode"></b>${btn('reset',icon('reset'),'biz-reset')}</div>
          <div class="biz-assist"><div class="biz-tag">${T('意图','Intent')}<strong>${pricing?T('特殊报价 · 待确认','Custom price · Pending'):T('预约产品演示','Book a demo')}</strong></div>
          <div class="biz-options">${replies.map((r,i)=>btn('q'+i,r[0])).join('')}</div></div>
          <textarea maxlength="360" aria-label="${T('回复','Reply')}" placeholder="${T('输入回复…','Write a reply…')}"></textarea>
          ${btn('send',icon('send')+T('发送回复','Send reply'),'biz-primary')}
          <span class="biz-status" aria-live="polite"></span>
        </section></div>`;
    const $=s=>el.querySelector(s), chat=$('.biz-chat'), draft=$('textarea');
    const control=s=>$('[data-act="'+s+'"]');
    control('reset').setAttribute('aria-label',T('重置对话','Reset conversation'));
    function message(text,out,time){
      const div=document.createElement('div');
      div.className='biz-msg'+(out?' biz-out':'');
      div.innerHTML='<small></small><div></div>';
      div.firstChild.textContent=(out?T('我','Me'):T('小予','Yu'))+'   '+time;
      div.lastChild.textContent=text;
      chat.appendChild(div);
      chat.scrollTop=chat.scrollHeight;
    }
    let manual,choice,drafts;
    const valid=()=>control('send').disabled=!draft.value.trim();
    function change(mode){
      manual=mode;
      $('.biz-assist').hidden=!!manual;
      $('.biz-mode').innerHTML=(manual?icon('hi'):icon('ai'))+(manual?T('人工回复','Your reply'):T('AI 建议','AI suggestions'));
      for(let i=0;i<2;i++){
        control('m'+i).setAttribute('aria-pressed',i===manual);
        control('q'+i).setAttribute('aria-pressed',i===choice);
      }
      draft.value=drafts[mode];
      $('.biz-status').textContent=manual?T('AI 建议已暂停','Suggestions paused'):T('可编辑后发送','Edit before sending');
      valid();
    }
    function reset(){
      chat.replaceChildren();
      message(T('你好，团队版支持多人一起用吗？','Hi, can several people use the team plan?'),false,'10:21');
      message(T('可以，成员之间也能共享跟进记录。','Yes, teammates can share follow-up notes too.'),true,'10:22');
      message(opener,false,'10:23');
      choice=0; drafts=[replies[0][1],'']; change(0);
    }
    draft.oninput=()=>{drafts[manual]=draft.value; valid()};
    el.onclick=e=>{
      const id=e.target.closest('button')?.dataset.act;
      if(!id)return;
      if(id==='reset')return reset();
      if(id[0]==='m'){change(+id[1]); if(manual)draft.focus();return}
      if(id[0]==='q'){choice=+id[1]; drafts[0]=replies[choice][1];change(0);return}
      if(id==='send'&&draft.value.trim()){
        message(draft.value.trim(),true,'10:24');
        draft.value=drafts[manual]=''; valid();
        $('.biz-status').textContent=T('已发至模拟会话','Sent to demo conversation');
      }
    };
    reset();
  }

  // Axonometric projection in desk-space. Each station owns its task list.
  function hq(el,T){
    const teams=[
      [T('设计','Design'),'AN',T('更新产品视觉规范','Update visual guidelines'),T('检查移动端原型','Review mobile prototype')],
      [T('销售','Sales'),'YU',T('确认演示时间','Confirm demo slots'),T('回访试用团队','Follow up with trial teams')],
      [T('交付','Delivery'),'LU',T('准备上线清单','Prepare rollout checklist'),T('安排客户培训','Schedule onboarding')],
      [T('运营','Ops'),'JO',T('核对周报指标','Check weekly metrics'),T('排定内容日历','Plan content calendar')]
    ];
    const done=[[true,false],[false,false],[false,true],[true,false]];
    let cur=1;
    const pt=(x,y,z=0)=>[260+(x-y)*1.4,28+(x+y)*.72-z];
    const poly=(points,color)=>'<polygon points="'+points.map(v=>pt(...v).join(',')).join(' ')+'" fill="'+color+'"/>';
    function box(x,y,z,w,h,d,top='#b6bfc2',left='#465059',right='#778188'){
      const a=[x,y,z+d],b=[x+w,y,z+d],c=[x+w,y+h,z+d],e=[x,y+h,z+d];
      return poly([e,c,[x+w,y+h,z],[x,y+h,z]],left)+poly([c,b,[x+w,y,z],[x+w,y+h,z]],right)+poly([a,b,c,e],top);
    }
    let floor=box(0,0,-12,180,180,12,'#242b30','#181e22','#343d40');
    for(let a=0;a<=180;a+=15)floor+='<path d="M'+pt(a,0)+'L'+pt(a,180)+' M'+pt(0,a)+'L'+pt(180,a)+'" fill="none" stroke="#424a50" stroke-width=".8"/>';
    const desks=[[45,45],[45,135],[135,45],[135,135]].map(([x,y],i)=>{
      let d=poly([[x-33,y-27],[x+33,y-27],[x+33,y+27],[x-33,y+27]],'var(--tile)');
      d+=box(x-22,y-10,0,3,20,14)+box(x+19,y-10,0,3,20,14)+box(x-25,y-12,14,50,24,2,'#909ca2','#586170','#3a474e');
      d+=box(x-7,y-7,16,12,6,2,'#374045')+box(x-2,y-6,18,4,2,6);
      d+=box(x-15,y-8,22,30,2,17,'#d2d9dd','#0e151a','#707980');
      d+=poly([[x-14,y-6,23],[x+14,y-6,23],[x+14,y-6,38],[x-14,y-6,38]],'var(--screen)');
      for(let r=0;r<3;r++)d+=poly([[x-12,y-6,35-r*4],[x+8-r*4,y-6,35-r*4],[x+8-r*4,y-6,34-r*4],[x-12,y-6,34-r*4]],'#2c3937');
      d+=box(x-9,y+3,16,18,6,1,'#41484d')+box(x+13,y+4,16,3,4,1,'#daebf3');
      d+=box(x-2,y+19,0,4,4,9)+box(x-8,y+14,9,16,13,3,'#515b63')+box(x-8,y+25,11,16,2,14,'#717a7e','#344047','#414a50');
      const [cx,cy]=pt(x,y+1);
      const ly=cy+32;
      return `<g class="biz-desk" data-team="${i}" role="button" tabindex="0" aria-label="${teams[i][0]}">${d}
        <rect x="${cx-45}" y="${ly}" width="90" height="27" rx="3" fill="var(--label)"/>
        <text x="${cx}" y="${ly+19}" text-anchor="middle" fill="var(--letters)" font-size="17" font-weight="650">${teams[i][0]}</text></g>`;
    }).join('');
    el.innerHTML=`<div class="biz-bar"><b>${icon('cube')}${T('团队空间','Team space')}</b><small>HQ / 01F</small></div>
      <div class="biz-split biz-hq"><div class="biz-floor">
      <svg viewBox="0 0 520 330" role="group" aria-label="${T('点选工位','Select a desk')}">${floor}${desks}</svg>
      <div class="biz-floorhint">${T('选择工位查看任务','Select a desk to see tasks')}</div></div>
      <section class="biz-panel" aria-live="polite"></section></div>`;
    const panel=el.querySelector('.biz-panel'), groups=el.querySelectorAll('[data-team]');
    function draw(){
      groups.forEach((g,i)=>g.setAttribute('aria-pressed',i===cur));
      const team=teams[cur];
      panel.innerHTML=`<div class="biz-person"><span>${team[1]}</span><div><b>${team[0]}</b><small>${T('工位','DESK')} / 0${cur+1}</small></div></div>
        <div class="biz-flex"><small>${T('今日任务','TASKS TODAY')}</small><strong class="biz-n"></strong></div>
        <div class="biz-meter"><i></i></div>${done[cur].map((v,i)=>'<label class="biz-task"><input type="checkbox" '+(v?'checked':'')+'><span>'+team[i+2]+'</span></label>').join('')}`;
      const progress=()=>{
        const n=done[cur].filter(Boolean).length;
        panel.querySelector('.biz-n').textContent=n+' / 2';
        panel.querySelector('i').style.width=n*50+'%';
      };
      panel.querySelectorAll('input').forEach((input,i)=>{input.onchange=()=>{done[cur][i]=input.checked;progress()}});
      progress();
    }
    groups.forEach((g,i)=>{
      g.onclick=()=>{cur=i;draw()};
      g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cur=i;draw()}};
    });
    draw();
  }

  function finance(el,T){
    el.innerHTML=`<div class="biz-bar"><b>${icon('book')}${T('投流费对账','Ad spend reconciliation')}</b>${btn('reset',icon('reset'),'biz-reset')}</div>
      <div class="biz-split biz-fin"><section class="biz-trend">
        <small>${T('合计 ROI · 月累计','TOTAL ROI · MONTH TO DATE')}</small>
        <div class="biz-roi" aria-live="polite"></div>
        <div class="biz-chart"></div>
        <div class="biz-flex"><span>${T('累计收入','Revenue')}</span><b class="biz-rev"></b></div>
        <div class="biz-flex"><span>${T('累计投流费','Ad spend')}</span><b class="biz-cost"></b></div>
      </section><section class="biz-panel"><div class="biz-flex"><small>06 / 07</small><strong class="biz-state"></strong></div>
      <div class="biz-flex"><b>${T('当日合计','Daily total')}</b><b>¥6,200</b></div>
      ${[T('视频号','Channels'),T('小红书','RedNote')].map(label=>'<label class="biz-input"><span>'+label+'</span><input type="number" min="0" max="999999" step="1" inputmode="numeric"></label>').join('')}
      <div class="biz-flex"><span class="biz-gap"></span>${btn('fix',T('补齐差额','Reconcile'),'biz-link')}</div>
      <div class="biz-status" role="status"></div>
      ${btn('post',T('校验并入账','Validate & post'),'biz-primary')}</section></div>`;
    const $=sel=>el.querySelector(sel),fields=[...el.querySelectorAll('input')];
    const action=s=>$('[data-act="'+s+'"]');
    const message=$('.biz-status');
    action('reset').setAttribute('aria-label',T('还原示例','Reset demo'));
    function chart(posted){
      const rev=posted?130200:97800,cost=posted?36200:30000;
      const vals=[2.64,2.97,3.14,2.91,3.38,3.26];
      if(posted)vals.push(rev/cost);
      const px=i=>14+i*47,py=v=>130-(v-2.4)*85;
      const points=vals.map((v,i)=>px(i)+','+py(v)).join(' ');
      $('.biz-roi').textContent=(rev/cost).toFixed(2)+'×';
      $('.biz-rev').textContent=money(rev);
      $('.biz-cost').textContent=money(cost);
      $('.biz-chart').innerHTML=`<svg viewBox="0 0 310 160" role="img" aria-label="${T('月累计 ROI 趋势','Month-to-date ROI trend')} ${vals.map(v=>v.toFixed(2)).join(', ')}">
        <path d="M14 23H296M14 59H296M14 95H296M14 131H296" stroke="#374043" stroke-dasharray="3 4"/>
        <polygon points="14,131 ${points} ${px(vals.length-1)},131" fill="#c6fc31" opacity=".082"/>
        <polyline points="${points}" fill="none" stroke="#c6fc31" stroke-width="2.7" stroke-linejoin="round"/>
        ${Array.from({length:7},(_,i)=>`<text x="${px(i)}" y="153" fill="#adb4b4" text-anchor="middle" font-size="12">0${i+1}</text>`).join('')}
        ${vals.map((v,i)=>`<circle cx="${px(i)}" cy="${py(v)}" r="${i===vals.length-1?5:3}" fill="#c6fc31"/>`).join('')}
        </svg>`;
    }
    function diff(){
      return fields.some(i=>!i.value||!i.validity.valid)?null:6200-fields[0].valueAsNumber-fields[1].valueAsNumber;
    }
    function review(){
      const d=diff();
      $('.biz-gap').textContent=T('差额 ','Gap ')+(d===null?'—':(d<0?'−':'')+money(Math.abs(d)));
      $('.biz-gap').classList.toggle('biz-error',d!==0);
      action('fix').hidden=d===0;
      message.textContent=d===0?T('明细已对齐，等待入账。','Balanced. Ready to post.'):T('草稿不计入趋势。','Draft excluded from chart.');
      $('.biz-state').textContent=T('草稿','Draft');
      message.classList.remove('biz-error');
    }
    function reset(){
      fields.forEach((i,k)=>{i.disabled=false;i.value=k?2300:3800});
      action('post').disabled=false;
      action('post').textContent=T('校验并入账','Validate & post');
      chart(false);review();
    }
    fields.forEach(field=>field.oninput=review);
    action('reset').onclick=reset;
    action('fix').onclick=()=>{
      const first=fields[0].valueAsNumber;
      if(!Number.isInteger(first)||first<0||first>6200)fields[0].value=3800;
      fields[1].value=6200-fields[0].valueAsNumber;
      review();
    };
    action('post').onclick=()=>{
      if(diff()!==0){
        message.textContent=diff()===null?T('请输入非负整数。','Enter whole amounts ≥ 0.'):T('未入账，明细合计须等于 ¥6,200。','Rejected. Details must total ¥6,200.');
        message.classList.add('biz-error');
        return;
      }
      fields.forEach(i=>i.disabled=true);
      chart(true);
      $('.biz-state').textContent=T('已入账','Posted');
      message.textContent=T('已计入当日收入 ¥32,400。','Added ¥32,400 in daily revenue.');
      action('post').innerHTML=icon('check')+T('已更新趋势','Chart updated');
      action('post').disabled=true;
    };
    reset();
  }
  window.businessDemo=(host,id,en=false)=>{
    const root=document.createElement('div');
    root.className='biz-root';
    root.lang=en?'en':'zh-CN';
    host.replaceChildren(root);
    ({sales,hq,finance})[id](root,(zh,english)=>en?english:zh);
  };
})();
