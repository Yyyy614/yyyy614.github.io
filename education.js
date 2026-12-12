(() => {
  'use strict';
  let serial=0;
  const soundIcon='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3ZM15.5 8a6 6 0 0 1 0 8M18.4 5a10 10 0 0 1 0 14"/></svg>';
  const check='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg>';
  const replay='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg>';
  const primary=(text,action,icon='')=>`<button type="button" class="edu-go" data-do="${action}">${icon}${text}</button>`;
  const line=(title,stage)=>`<div class="edu-meta"><span>${title}</span><span class="edu-progress"><i style="width:${Math.min(100,stage*100/3)}%"></i></span><span>0${Math.min(3,stage)} / 03</span></div>`;

  // Each visible sheet is a separate plane. Spacing compresses at high counts.
  function paper(folds,id) {
    const layers=2**folds, stride=(folds*19+8)/layers;
    let sheets='';
    for(let n=0;n<layers;n++){
      const y = -n*stride;
      const top=n===layers-1;
      const face=top ? 'url(#'+id+'foil)' : '#7d9e31';
      sheets+=`<g transform="translate(0,${y})">
        <path d="M24 175 205 216 366 165v${stride*.62}L205 ${216+stride*.62} 24 ${175+stride*.62}Z" fill="#253019"/>
        <path d="M24 175 205 216v${stride*.56}L24 ${175+stride*.56}Z" fill="#91ba38"/>
        <path d="M24 175 183 127 366 165 205 216Z" fill="${face}" stroke="${top?'#e6ffac':'#caff61'}" stroke-width="${top?1.25:.65}"/>
        ${top?'<path d="M114 195.5 275 146M104 151 285 190" stroke="#45610e" stroke-dasharray="4 5" stroke-width="1" opacity=".6"/>':''}</g>`;
    }
    return `<svg class="edu-paper" viewBox="0 0 390 244" aria-hidden="true">
      <defs>
        <linearGradient id="${id}foil" x1="0" y1="0" x2=".75" y2="1"><stop stop-color="#ebffb2"/><stop offset=".5" stop-color="#c6fc31"/><stop offset="1" stop-color="#96cf09"/></linearGradient>
        <pattern id="${id}mesh" width="60" height="16" patternUnits="userSpaceOnUse"><path d="M0 0L60 16M0 16L60 0" fill="none" stroke="#aabda5" opacity=".2" stroke-width=".65"/></pattern>
      </defs>
      <rect x="0" y="112" width="390" height="132" fill="url(#${id}mesh)"/>
      <path d="M18 187 198 230 375 180 181 134Z" fill="#080a07"/>
      ${sheets}</svg>`;
  }

  function study(root,L,id) {
    let folds=4,stage=0,attempt=0;
    const tasks = [
      [2,3,3,L('起初有 2 个光点。每轮光点总数变为原来的 3 倍。3 轮后有多少个？','Start with 2 lights. The total triples each round. How many after 3 rounds?')],
      [3,2,4,L('最初有 3 张卡片。每轮总数翻倍，4 轮后有多少张？','Start with 3 cards. The total doubles each round. How many after 4 rounds?')],
      [4,3,2,L('一棵树有 4 根枝条，每轮枝条总数变成 3 倍。2 轮后有多少根？','A tree has 4 branches. The total triples each round. How many after 2 rounds?')]
    ];
    const titles=[L('等比增长','Geometric growth'),L('随堂练习','Quick check'),L('独立复测','Independent quiz')];
    const subheader=()=>line(titles[stage],stage+1);
    function updatePaper(){
      root.querySelector('.edu-layers').innerHTML=paper(folds,id);
      root.querySelector('.edu-expression').innerHTML=`1 × 2<sup>${folds}</sup> =`;
      const answer=root.querySelector('.edu-number');
      answer.textContent=2**folds;
      answer.nextElementSibling.textContent=L('层',folds?'layers':'layer');
      const slider=root.querySelector('input');
      slider.style.setProperty('--fill',(100*folds/6)+'%');
      const text=L('对折 '+folds+' 次',folds+(folds===1?' fold':' folds'));
      root.querySelector('.edu-foldcount').textContent=text;
      slider.setAttribute('aria-valuetext',text);
    }
    function display(){
      if(!stage){
        root.innerHTML=subheader()+`
          <div class="edu-learn">
            <div class="edu-layers"></div>
            <div class="edu-value" aria-live="polite"><span class="edu-expression"></span>
              <strong class="edu-number"></strong><span>${L('层','layers')}</span>
            </div>
          </div>
          <label class="edu-range"><span class="edu-foldcount"></span><input type="range" min="0" max="6" step="1" value="${folds}" aria-label="${L('纸张对折次数','Paper folds')}"></label>
          <div class="edu-foot"><p>${L('一张纸起初只有一层。每对折一次，层数就翻倍。','One sheet starts with a single layer. Every fold doubles the number of layers.')}</p>
            ${primary(L('检验理解','Check my understanding'),'test')}</div>`;
        root.querySelector('input').oninput=e=>{folds=Number(e.target.value);updatePaper()};
        updatePaper();
        return;
      }
      const [base,mult,turns,question]=stage===1?
        [1,2,5,L('把一张纸连续对折 5 次，展开前共有几层？','Fold one sheet in half 5 times. How many layers do you have before unfolding?')]:
        tasks[attempt%tasks.length];
      const right=base*mult**turns;
      const answers=[right/mult, right, right*mult];
      if(stage===2){
        const offset=attempt%2+1;
        answers.push(...answers.splice(0,offset));
      }
      root.innerHTML=subheader()+`
        <p class="edu-question" tabindex="-1">${question}</p>
        <div class="edu-answers edu-counts">${answers.map((n,i)=>`<button type="button" data-num="${n}"><span>${'ABC'[i]}</span>${n}</button>`).join('')}</div>
        <div class="edu-note" role="status">${L('选择一个答案。','Choose one answer.')}</div>
        <div class="edu-foot"><button type="button" class="edu-back" data-do="lesson">${L('回看演示','Review lesson')}</button><div class="edu-next"></div></div>`;
      root.querySelectorAll('[data-num]').forEach(btn=>btn.onclick=()=>{
        const selected=Number(btn.dataset.num);
        const yes=selected===right;
        btn.classList.add(yes?'edu-right':'edu-wrong');btn.disabled=true;
        const note=root.querySelector('.edu-note');
        if(!yes){
          note.textContent=selected<right?
            L('少算了一轮。初始数量属于第 0 轮，再试一次。','One round short. The initial amount is round zero. Try again.'):
            L('多算了一轮。只在每轮结束时乘一次，再试一次。','One round too many. Multiply once per completed round and try again.');
          return;
        }
        root.querySelectorAll('[data-num]').forEach(b=>b.disabled=true);
        note.innerHTML=`<b>${stage===2?L('复测通过','Quiz passed'):L('答对了','Correct')}</b> · ${Array(turns+1).fill(mult).map((n,i)=>i?n:base).join(' × ')} = ${right}`;
        root.querySelector('.edu-next').innerHTML=stage===1?primary(L('独立复测','Take the quiz'),'quiz'):primary(L('换一道题','New question'),'new',replay);
      });
    }
    root.onclick=e=>{
      const action=e.target.closest('[data-do]')?.dataset.do;
      if(!action)return;
      if(action==='new')attempt++;
      stage=action==='lesson'?0:action==='test'?1:2;
      display();
      root.querySelector('.edu-question,input')?.focus({preventScroll:true});
    };
    display();
  }
  function cafe(id){
    return `<svg class="edu-art" viewBox="0 0 780 204" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="${id}steel"><stop stop-color="#dddeda"/><stop offset=".22" stop-color="#f8f9f1"/><stop offset=".63" stop-color="#b8bcb9"/><stop offset="1" stop-color="#505555"/></linearGradient>
        <linearGradient id="${id}shade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c6fc31" stop-opacity=".25"/><stop offset="1" stop-color="#c6fc31" stop-opacity="0"/></linearGradient>
        <pattern width="7" height="8" id="${id}groove" patternUnits="userSpaceOnUse"><path d="M0 0V8" stroke="#525856" stroke-width="2"/></pattern>
        <g id="${id}set"><path d="M0 1h35q-1 18-17 18T0 1" fill="#d8dbd7"/><path d="M34 4q14-1 2 8h-5" fill="none" stroke="#d8dbd7" stroke-width="3"/></g>
        <g id="${id}jar"><path d="M3 0h25l4 11v26H0V11Z" fill="#323736" stroke="#858e8d"/><path d="M4 5h24M7 18h17" stroke="#c6fc31" stroke-width="2"/><path d="M7 24h10" stroke="#c9cfcd"/></g>
      </defs>
      <path fill="#191d1d" d="M0 0h780v204H0Z"/>
      <path d="M165 0v162H0V0m587 0v162h193V0" fill="url(#${id}groove)" opacity=".7"/>
      <g fill="none" stroke="#505857">
        <path d="M180 0v145M342 0v145M554 0v145M592 0v145M177 46h157M177 102h157M600 73h180M600 117h180"/>
        <path d="M357 145V77a92 92 0 1 1 184 0v68" stroke-width="3"/>
      </g>
      <path d="M365 145V77a84 84 0 1 1 168 0v68Z" fill="#272f2c"/>
      <circle cx="489" cy="57" r="29" fill="#c6fc31"/>
      <path d="M365 110V76h22V52h33v37h31V73h13v32h32V80h37v65H365Z" fill="#151918"/>
      <path d="M448 0v104M365 78h168" fill="none" stroke="#121615" stroke-width="5"/>
      <g><use href="#${id}set" x="187" y="26"/><use href="#${id}set" x="187" y="12"/><use href="#${id}set" x="239" y="26"/><use href="#${id}set" x="286" y="26"/>
      <use href="#${id}jar" x="189" y="64"/><use href="#${id}jar" x="233" y="64"/><use href="#${id}jar" x="277" y="64"/>
      <use href="#${id}set" x="610" y="97"/><use href="#${id}set" x="659" y="97"/><use href="#${id}set" x="708" y="97"/><use href="#${id}jar" x="676" y="35"/><use href="#${id}jar" x="724" y="35"/></g>
      <path d="M68 0v34M627 0v19" stroke="#dde4df" stroke-width="2"/>
      <path d="M20 60Q68 -4 116 60ZM594 40Q628 -8 661 40Z" fill="url(#${id}steel)"/>
      <path d="M23 63 0 147h162l-48-84zm574-20-57 104h165L659 43Z" fill="url(#${id}shade)"/>
      <path d="M25 62h86m485-20h63" stroke="#c6fc31" stroke-width="4"/>
      <path d="M0 146h780v58H0Z" fill="#404748"/><path d="M0 147h780M0 152h780" stroke="#bdc7c5"/>
      <path d="M0 168H780M160 147 0 195M320 147 198 204M596 147l158 57M443 147l55 57" stroke="#262a29"/>
      <g transform="translate(91 78)">
        <rect width="163" height="72" rx="5" fill="#0e1212"/>
        <rect x="5" y="4" width="150" height="21" rx="2" fill="url(#${id}steel)"/>
        <circle cx="139" cy="14" r="7" fill="#141615"/><path d="m138 14 2-4" stroke="#c6fc31"/>
        <path d="M29 23h30v9H29Zm60 0h30v9H89ZM4 30h9v35H4Zm143 0h8v35h-8Z" fill="#919896"/>
        <path d="M38 31H3m88 0h36" stroke="#c6fc31" stroke-width="3"/>
        <use href="#${id}set" x="26" y="44"/><use href="#${id}set" x="85" y="44"/><path d="M1 65h161" stroke="#c9cfcd" stroke-width="3"/>
      </g>
      <g transform="translate(445 98)">
        <ellipse cx="3" cy="78" rx="142" ry="17" fill="#111614" opacity=".85"/>
        <ellipse cx="0" cy="70" rx="111" ry="17" fill="url(#${id}steel)"/>
        <ellipse cx="0" cy="68" rx="101" ry="15" fill="#c6fc31"/>
        <ellipse cx="5" cy="66" rx="75" ry="11" fill="#586c1a"/>
        <path d="M66 17C135-21 126 49 45 44" stroke="#e5e9e1" fill="none" stroke-width="12"/>
        <path d="M-77 0Q-72 63-31 66q28 8 62 0Q70 59 77 0Z" fill="url(#${id}steel)"/>
        <ellipse rx="77" ry="20" fill="#f9fcf4"/>
        <ellipse rx="70" ry="16" fill="#4a3429"/>
        <ellipse cy="2" rx="66" ry="13" fill="#997053"/>
        <path d="M0 12Q-65 2-46-4Q-38-8-21 0Q-45-15-9-4Q-7-13 0-8Q7-13 9-4Q45-15 21 0Q38-8 46-4Q65 2 0 12" fill="#fff2da"/>
        <path d="M0-10 2 12 0 14-2 10Z" fill="#997053"/>
        <g fill="none" stroke="#f4fff4" opacity=".62" stroke-width="2" stroke-linecap="round"><path class="edu-steam" d="M0-25c26-24-23-29-3-53M19-26c18-12-4-18 5-28M-21-25c-15-11 10-17-4-32"/></g>
      </g>
      </svg>`;
  }
  function english(root,L,id){
    const scenes=[
      {goal:L('点一杯拿铁','Order a latte'),
       ask:['What can I get for you?',L('想点些什么？','The barista is taking your order.')],
       replies:[
        ['Can I get a latte, please?',L('可以给我一杯拿铁吗？','A polite way to order a drink.')],
        ['What time do you close?',L('这句在问打烊时间。试着说出想点的饮品。','This asks about closing time. Name the drink instead.')],
        ['Is this seat taken?',L('这句在问座位是否有人。再试一次。','This asks about a seat. Try ordering your drink.')]],correct:0},
      {goal:L('选中杯','Choose a medium'),
       ask:['What size would you like?',L('想要多大杯？','The barista is asking about size.')],
       replies:[
        ['With oat milk, please.',L('这是在选燕麦奶，还需要说明杯型。','Oat milk is an ingredient. Choose a size.')],
        ['No sugar, thanks.',L('这句表示不要糖。店员在问杯型。','That describes sweetness. Choose a size.')],
        ['A medium, please.',L('请给我中杯。','A short and natural way to ask for a medium.')]],correct:2},
      {goal:L('选择外带','Take your coffee away'),
       ask:['For here or to go?',L('在店里喝还是外带？','The barista is asking where you will have it.')],
       replies:[
        ['For here, please.',L('这句表示在店里喝。想带走时用 to go。','This means staying here. Use “to go” for takeaway.')],
        ['To go, please.',L('请帮我打包带走。','This asks for takeaway.')],
        ['That\u2019s all, thanks.',L('这句表示点完了。还需要说明是否外带。','That ends your order. Specify takeaway first.')]],correct:1}
    ];
    let step=0;
    root.innerHTML='<div class="edu-hero">'+cafe(id)+'</div><div class="edu-dialogue"></div>';
    const panel=root.querySelector('.edu-dialogue');
    const listen=(i,type)=>`<button type="button" class="edu-listen" data-say="${i}" data-type="${type}" title="${L('跟读这句话','Practise this phrase')}" aria-label="${L('跟读','Practise')} ${type==='q'?scenes[i].ask[0]:scenes[i].replies[scenes[i].correct][0]}">${soundIcon}</button>`;
    function practice(button){
      const set=scenes[+button.dataset.say];
      const [phrase,meaning]=button.dataset.type==='q'?set.ask:set.replies[set.correct];
      const region=button.parentElement.nextElementSibling;
      let audio=false;
      try{
        const synth=window.speechSynthesis;
        const voice=synth?.getVoices().find(v=>v.localService===true&&/^en[-_]/i.test(v.lang));
        if(voice&&!synth.speaking&&!synth.pending&&!synth.paused){
          const speech=new SpeechSynthesisUtterance(phrase);
          speech.voice=voice;speech.lang=voice.lang;speech.rate=.84;
          speech.onerror=()=>{if(region.isConnected)show(false)};
          synth.speak(speech); audio=true;
        }
      }catch{}
      function show(spoken){
        region.innerHTML=`<span>${spoken?L('跟读','Read aloud'):L('文字跟读','Text practice')} · ${meaning}</span>
          <div>${phrase.split(' ').map((word,i)=>`<em style="--word:${i}">${word}</em>`).join(' ')}</div>`;
      }
      show(audio);
    }
    function display(){
      if(step===3){
        panel.innerHTML=line(L('点单完成','Order complete'),3)+
          `<p tabindex="-1" class="edu-phrase">Medium latte · To go</p>
            <div class="edu-review">${scenes.map((s,i)=>`<div class="edu-row">${listen(i,'a')}<span>${s.replies[s.correct][0]}</span></div><div class="edu-reading" role="status"></div>`).join('')}</div>
            <div class="edu-end">${primary(L('再练一次','Practise again'),'restart',replay)}</div>`;
        return;
      }
      const s=scenes[step];
      panel.innerHTML=line(s.goal,step+1)+`
        <div class="edu-row">${listen(step,'q')}<p class="edu-phrase" tabindex="-1">${s.ask[0]}</p></div>
        <div class="edu-reading" role="status"></div>
        <div class="edu-answers edu-phrases">${s.replies.map(([phrase],i)=>`<button type="button" data-answer="${i}"><span>${'ABC'[i]}</span>${phrase}</button>`).join('')}</div>
        <div class="edu-response" role="status"></div>`;
    }
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      if(b.hasAttribute('data-say'))return practice(b);
      if(b.dataset.do){
        step=b.dataset.do==='restart'?0:step+1;
        display();panel.querySelector('.edu-phrase').focus({preventScroll:true});return;
      }
      const i=Number(b.dataset.answer),s=scenes[step],ok=i===s.correct;
      const feedback=panel.querySelector('.edu-response');
      const copy=s.replies[i][1];
      b.classList.add(ok?'edu-right':'edu-wrong');b.disabled=true;
      if(!ok){feedback.textContent=copy;return}
      panel.querySelectorAll('[data-answer]').forEach(btn=>btn.disabled=true);
      feedback.innerHTML=`<div class="edu-row">${listen(step,'a')}<span>${copy}</span></div><div class="edu-reading" role="status"></div>
        <div class="edu-end">${primary(step===2?L('复习点单','Review order'):L('下一句','Next phrase'),'next',check)}</div>`;
    };
    display();
  }
  window.educationDemo=(host,id,en=false)=>{
    const L=(cn,eng)=>en?eng:cn;
    const root=document.createElement('div');
    root.className='edu-demo';
    root.lang=en?'en':'zh-CN';
    host.replaceChildren(root);
    (id==='english'?english:study)(root,L,'edu'+(++serial));
  };
})();
