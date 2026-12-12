(() => {
  'use strict';
  const ico = d => '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
  const reset = ico('M3 4v6h6m-6 0a9 9 0 1 1 1 7');
  const shield = ico('M12 2 3 6v5q0 7 9 11 9-4 9-11V6L12 2Zm-4 9 3 3 5-5');
  const lock = ico('M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3');
  const check = ico('m4 12 5 5L20 6');
  const dot = ico('M4 12h16M4 6h16M4 18h16');
  const button = (id,text,cls='') => '<button type="button" data-do="'+id+'" class="'+cls+'">'+text+'</button>';
  const format = n => '¥'+n.toLocaleString('en-US');
  const label = (id,text,value,cls='')=>'<div class="flow-field '+cls+'"><span>'+text+'</span><strong data-field="'+id+'">'+value+'</strong></div>';
  const resetButton = T => '<button class="flow-reset" data-do="reset" type="button" aria-label="'+T('重置模拟','Reset simulation')+'">'+reset+'</button>';
  function tongzhou(el,T) {
    const order=Object.freeze({id:'TZ-0614',version:'04',amount:8640});
    const receipts=[
      {key:'RC-102',ref:'TZ-0614',version:'04',amount:8460},
      {key:'RC-103',ref:'TZ-0614',version:'04',amount:8640}
    ];
    const roles=[T('业务','Sales'),T('财务','Finance'),T('审核','Review')];
    const stages=[T('转交','Assign'),T('核对','Check'),T('审批','Approve'),T('回单','Receipt')];
    const actions=[T('转交财务','Assign to finance'),T('提交审批','Submit for review'),T('批准订单','Approve order'),T('校验回单','Verify receipt'),T('再试一次','Run again')];
    const log=[
      T('订单已确认，等待财务接手。','Order confirmed. Awaiting handoff.'),
      T('财务已接手，订单版本与金额已锁定。','Finance received the locked order and amount.'),
      T('财务已核对，等待审核人批准。','Checked by finance. Approval pending.'),
      T('审批通过，请匹配银行回单。','Approved. Match the bank receipt.'),
      T('回单 RC-103 与订单一致，已核销。','Receipt RC-103 matched. Order settled.')
    ];
    const owners=[0,1,2,1,1];
    let stage=0,role=0,picked=-1,context=null,approval=null,error='';
    el.innerHTML=`<div class="flow-top">
      <div class="flow-switch" role="group" aria-label="${T('角色视角','Role view')}">${roles.map((r,i)=>button('r'+i,r)).join('')}</div>
      ${resetButton(T)}</div>
      <div class="flow-paper">
       <div class="flow-ticket">
        <div class="flow-heading"><b>${order.id}</b><span>${shield}${T('已核验','Verified')}　V${order.version}</span></div>
        <div class="flow-fields"></div>
       </div>
       <div class="flow-stub"><span>${T('应收金额','Amount due')}</span><b>${format(order.amount)}</b>
         <div class="flow-code" aria-hidden="true"></div></div>
      </div>
      <div class="flow-rail">${stages.map((s,i)=>'<span><i>'+(i+1)+'</i>'+s+'</span>').join('')}</div>
      <div class="flow-matches"></div>
      <div class="flow-bottom"><div class="flow-summary" role="status"></div>${button('advance','','flow-go')}</div>`;
    const $=s=>el.querySelector(s);
    function draw() {
      el.querySelectorAll('.flow-switch button').forEach((b,i)=>b.setAttribute('aria-pressed',i===role));
      const masked=lock+' <span aria-label="'+T('不可见','Hidden')+'">••••</span>';
      $('.flow-fields').innerHTML=
        label('item',T('项目','Project'),T('视觉设计','Visual design'))+
        label('team',T('负责方','Owner'),stage===4?T('已完成','Settled'):roles[owners[stage]])+
        label('contact',T('联系渠道','Contact'),role===0?T('站内会话','Web chat'):masked)+
        label('bank',T('账户尾号','Account'),role===1?'•• 0614':masked);
      el.querySelectorAll('.flow-rail span').forEach((node,i)=>{
        node.className=i<stage?'flow-done':i===stage?'flow-now':'';
        node.querySelector('i').innerHTML=i<stage?check:i+1;
      });
      const canAct=stage===4||role===owners[stage];
      const matches=$('.flow-matches');
      matches.hidden=stage!==3||!canAct;
      if(!matches.hidden){
        matches.innerHTML=receipts.map((r,i)=>button('p'+i,'<span>'+r.key+'</span><b>'+format(r.amount)+'</b>')).join('');
        matches.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===picked));
      }else matches.replaceChildren();
      const status=$('.flow-summary');
      status.classList.toggle('flow-alert',!!error);
      status.textContent=error||(canAct?log[stage]:T('当前为'+roles[role]+'视角，操作权属于'+roles[owners[stage]]+'。','Viewing as '+roles[role]+'. '+roles[owners[stage]]+' owns this step.'));
      $('.flow-go').textContent=canAct?actions[stage]:T('切换至'+roles[owners[stage]],'View as '+roles[owners[stage]]);
    }
    function clear(){
      stage=role=0;picked=-1;context=approval=null;error='';draw();
    }
    el.onclick=e=>{
      const action=e.target.closest('[data-do]')?.dataset.do;
      if(!action)return;
      error='';
      if(action==='reset'||(action==='advance'&&stage===4))return clear();
      if(action[0]==='r')role=+action[1];
      else if(action[0]==='p'){
        picked=+action[1];
        el.querySelectorAll('.flow-matches button').forEach((b,i)=>b.setAttribute('aria-pressed',i===picked));
        $('.flow-summary').classList.remove('flow-alert');
        $('.flow-summary').textContent=log[stage];
        return;
      }else if(role!==owners[stage])role=owners[stage];
      else{
        if(stage===0)context=Object.freeze({...order});
        if(stage===2)approval=context;
        if(stage===3){
          const r=receipts[picked];
          if(!r)error=T('请先选择一张回单。','Select a receipt first.');
          else if(!approval||r.ref!==approval.id||r.version!==approval.version||r.amount!==approval.amount)
            error=T('回单少了 ¥180，未核销。','Receipt is ¥180 short. Not settled.');
        }
        if(!error)role=owners[++stage];
      }
      draw();
    };
    draw();
  }

  function leads(el,T) {
    // Synthetic lead IDs, with deliberate overlap between the three sources.
    const sources=[[1,2,3,4,5,6],[4,7,8,9,10],[2,9,11,12]];
    const titles=[T('抖音','Douyin'),T('快手','Kuaishou'),T('小红书','RedNote')];
    const actions=[T('模拟派发','Dispatch'),T('合并去重','Deduplicate'),T('写入 CRM','Sync to CRM'),T('重试缺失回执','Retry missing receipt'),T('再次重试','Replay request')];
    let stage=0,raw=[],unique=[],missing=null,retries=0;
    const crm=new Map(),receipts=new Set();
    const write=(id,reply)=>{
      const key='L-'+String(id).padStart(3,'0');
      if(!crm.has(key))crm.set(key,id);
      if(reply)receipts.add(key);
      return key;
    };
    el.innerHTML=`<div class="flow-top"><b>${dot}${T('采集任务','Acquisition job')} <span class="flow-small">#0614</span></b>${resetButton(T)}</div>
      <div class="flow-scene"></div>
      <div class="flow-totals"></div>
      <div class="flow-bottom"><div class="flow-summary" role="status"></div>${button('run','','flow-go')}</div>`;
    const $=s=>el.querySelector(s);
    const symbols=['M-4-7 7 0-4 7Z','M-8-6H8V6H-8ZM-3-10H3','M-9-7H-3L0-4 3-7H9V6H3L0 9-3 6H-9ZM0-4V9'];
    function draw(){
      const pulse=stage>0?'#c6fc31':'#788181';
      const center=stage>=2?'#c6fc31':'#a1a9ab';
      const target=stage>=3?'#c6fc31':'#939c9d';
      const status=stage===3?'#ffb277':stage===4?'#c6fc31':'#596061';
      const ring=Array.from({length:40},(_,i)=>`<path transform="rotate(${i*9})" d="M0 -69V${i%5?-64:-58}" stroke="${i%5?'#525b5e':center}" stroke-width="2"/>`).join('');
      const aria=titles.join(', ')+' · '+T('线索去重','Deduplication')+' · CRM';
      $('.flow-scene').innerHTML=`<svg class="flow-wide" viewBox="0 0 600 224" role="img" aria-label="${aria}">
        ${[42,112,182].map((y,i)=>`
          <path d="M172 ${y} C224 ${y} 205 ${112+(i-1)*25} 253 ${112+(i-1)*25}" stroke="#394245" stroke-width="4" fill="none"/>
          <path class="flow-lane" d="M172 ${y} C224 ${y} 205 ${112+(i-1)*25} 253 ${112+(i-1)*25}" stroke="${pulse}" stroke-width="2" fill="none" stroke-dasharray="3 7"/>
          <g transform="translate(6 ${y})">
            <rect x="0" y="-22" width="166" height="44" rx="5" fill="#1c2022" stroke="#3b4244"/>
            <path d="${symbols[i]}" transform="translate(21 0)" fill="none" stroke="${pulse}" stroke-width="2" stroke-linejoin="round"/>
            <text x="40" y="6" font-size="17" fill="#edf0ee">${titles[i]}</text>
            <text x="150" y="6" fill="${pulse}" font-size="18" text-anchor="end">${stage?sources[i].length:'–'}</text>
          </g>`).join('')}
        <g transform="translate(326 112)">
          ${ring}<circle r="51" fill="#15191a" stroke="#50585c"/>
          <circle r="43" fill="#1e2423" stroke="${center}" stroke-dasharray="${stage<2?'3 5':'none'}"/>
          <text text-anchor="middle" y="5" font-size="31" font-weight="600" fill="${center}">${stage>=2?unique.length:stage?raw.length:'–'}</text>
          <text text-anchor="middle" y="24" font-size="13" fill="#c5cece">${stage===1?T('待处理','Raw'):T('去重','Unique')}</text>
        </g>
        <path d="M399 101H475" stroke="#374042" stroke-width="3"/>
        <path class="flow-lane" d="M399 101H475" stroke="${target}" stroke-width="2" stroke-dasharray="3 7"/>
        <path d="M476 132H401" stroke="${status}" stroke-width="2" stroke-dasharray="${stage===3?'12 9':'3 6'}"/>
        <g transform="translate(533 71)">
          ${[42,21,0].map(y=>`<path d="M-49 ${y}v21a49 15 0 0 0 98 0v-21" fill="#202627" stroke="${target}" stroke-width="1.7"/>`).join('')}
          <ellipse rx="49" ry="15" stroke="${target}" stroke-width="1.8" fill="#2b3333"/>
          <ellipse rx="31" ry="8" fill="${target}" opacity=".26"/>
          <circle cx="32" cy="57" r="4" fill="${status}"/>
          <text text-anchor="middle" y="109" font-size="19" fill="${target}">CRM</text>
        </g></svg>
        <svg class="flow-compact" viewBox="0 0 310 210" role="img" aria-label="${aria}">
          ${[51,155,259].map((x,i)=>`
            <g transform="translate(${x} 34)">
              <rect x="-46" y="-27" width="92" height="54" rx="5" fill="#1c2022" stroke="#3b4244"/>
              <text text-anchor="middle" y="-6" font-size="14" fill="#edf0ee">${titles[i]}</text>
              <path d="${symbols[i]}" transform="translate(-13 11) scale(.8)" stroke="${pulse}" stroke-width="2" fill="none"/>
              <text x="11" y="17" font-size="17" text-anchor="middle" fill="${pulse}">${stage?sources[i].length:'–'}</text>
            </g>
            <path d="M${x} 61V73Q${x} 78 ${x+(i?-6:6)} 78H${i?90:78}Q84 78 84 85V96" stroke="${pulse}" fill="none" stroke-width="1.5" stroke-dasharray="3 4" class="flow-lane"/>`).join('')}
          <g transform="translate(84 148)">
            <g transform="scale(.78)">${ring}</g>
            <circle r="41" stroke="${center}" fill="#1e2423"/>
            <text text-anchor="middle" y="2" font-size="26" font-weight="600" fill="${center}">${stage>=2?unique.length:stage?raw.length:'–'}</text>
            <text text-anchor="middle" y="20" font-size="14" fill="#c5cece">${stage===1?T('待处理','Raw'):T('去重','Unique')}</text>
          </g>
          <path d="M143 138H204" stroke="${target}" stroke-dasharray="3 5" stroke-width="2" class="flow-lane"/>
          <path d="M143 156H204" stroke="${status}" stroke-dasharray="8 5" stroke-width="2"/>
          <g transform="translate(245 117)" stroke="${target}" stroke-width="1.5" fill="#202627">
            ${[30,15,0].map(y=>`<path d="M-37 ${y}v15a37 12 0 0 0 74 0v-15"/>`).join('')}
            <ellipse rx="37" ry="12" fill="#2b3333"/>
            <circle cx="24" cy="42" r="3" fill="${status}" stroke="none"/>
            <text text-anchor="middle" y="79" font-size="16" stroke="none" fill="${target}">CRM</text>
          </g></svg>`;
      $('.flow-totals').innerHTML=
        label('raw',T('已采集','Collected'),raw.length)+
        label('dups',T('已去重','Duplicates'),stage>=2?raw.length-unique.length:'–')+
        label('saved',T('已写入','Saved'),crm.size)+
        label('ack',T('回执','Receipts'),receipts.size+' / '+crm.size,stage===3?'flow-alert':'');
      const details=[
        T('三个渠道已就绪。','Three channels ready.'),
        T('收到 15 条线索，等待合并。','15 leads received. Ready to merge.'),
        T('合并了 3 条重复线索，剩余 12 条。','3 duplicates merged. 12 unique leads remain.'),
        T(missing+' 已写入，但未收到回执。',missing+' was saved, but its receipt is missing.'),
        T('已补回 '+missing+' 回执。重试 '+retries+' 次，新增 0 条。',missing+' receipt restored. Retries: '+retries+'. New rows: 0.')
      ];
      $('.flow-summary').textContent=details[stage];
      $('.flow-summary').classList.toggle('flow-alert',stage===3);
      $('.flow-go').textContent=actions[stage];
      el.dataset.phase=stage;
    }
    el.onclick=e=>{
      const task=e.target.closest('[data-do]')?.dataset.do;
      if(!task)return;
      if(task==='reset'){
        stage=0;raw=[];unique=[];crm.clear();receipts.clear();missing=null;retries=0;
      }else{
        if(stage===0)raw=sources.flat();
        else if(stage===1)unique=[...new Set(raw)];
        else if(stage===2)unique.forEach((id,i)=>{
          const key=write(id,i!==unique.length-1);
          if(!receipts.has(key))missing=key;
        });
        else {write(crm.get(missing),true); retries++}
        stage=Math.min(4,stage+1);
      }
      draw();
    };
    draw();
  }
  window.workflowDemo=(host,id,en=false)=>{
    const el=document.createElement('div');
    el.lang=en?'en':'zh-CN';
    el.className='flow-root flow-'+id;
    host.replaceChildren(el);
    ({tongzhou,leads})[id](el,(zh,english)=>en?english:zh);
  };
})();
