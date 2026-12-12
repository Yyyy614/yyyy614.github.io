(() => {
'use strict';
const roles={
 fde:{word:'DELIVERY',file:'FDE',order:['sales','hq','leads','tongzhou'],
 title:['企业 AI 应用交付 / FDE · 解决方案工程师','AI delivery / FDE · Solutions engineer'],
 line:['我做过企微 AI 助手、CRM 联调和上线验收。','I integrate AI into WeCom and CRM, then test releases.'],
 cta:['看销售智脑如何纠错','Trace a miscount']},
 product:{word:'PRODUCT',file:'Product',order:['sales','hq','tongzhou','pix'],
 title:['企业 AI 产品经理 · AI 交付产品经理','Enterprise AI · Product management'],
 line:['我把销售的判断写成 AI 能执行、团队能验收的规则。','I turn sales decisions into testable rules for AI.'],
 cta:['体验销售接管','Try a handoff']},
 agent:{word:'AGENTS',file:'Agent',order:['tongzhou','sales','leads','digest'],
 title:['AI 应用开发 · Agent 工程','AI application & agent engineering'],
 line:['我做过 Agent 权限校验、断线取消和任务回执。','I build permission checks, cancellation and task receipts.'],
 cta:['体验同舟交接','Try Tongzhou']}
};
const mode=location.pathname.endsWith('agent.html')?'agent':location.pathname.endsWith('product.html')?'product':'fde';
const role=roles[mode],cases=window.cases,byId=k=>cases.find(a=>a.id===k);
const rank=id=>role.order.includes(id)?role.order.indexOf(id):20;
cases.sort((a,b)=>rank(a.id)-rank(b.id));
byId("pix").type=['电商创意工作台 · 原型','Creative workbench · Prototype'];
byId("study").type=['学习与复测 · 原型','Learning · Prototype'];
byId("english").type=['场景对话 · 演示','Dialogue · Demo'];
byId("digest").type=['信息采集 · 开源演示','Research · Public demo'];
byId("finance").type=['表格核对 · 模拟演示','Reconciliation · Demo'];
const assign=(id,type,story,more,detail)=>Object.assign(byId(id),{type,story,more,detail});
assign('sales',['生产发布 · 业务验收','Production · Business validation'],
 ['我把企微消息接进销售工作台，让 AI 查资料、拟回复，遇到特殊报价交给销售。一次排查中，我发现助手把接口返回的几条样本当成了全部客户，还漏掉了部分微信联系人。','I connected WeCom to the sales desk, added retrieval and routed special quotes to staff. The assistant once counted a preview as the entire customer list and missed some contacts.'],
 ['迁移时，我怎么核对数据？','How I verified a server migration'],
 ['我参与备份和隔离恢复，核对了 138 张表、近 32 万条数据库记录。隔离库的 2,254 项审计输出与源副本一致。验收覆盖网站入口和只读业务接口，企微回调、外发和定时任务需另验。','I helped back up and restore an isolated copy. We checked 138 tables and nearly 320,000 database rows. All 2,254 audit outputs matched the source copy. Checks covered web access and read-only operations. Callbacks, outbound messages and scheduled jobs needed separate validation.']);
assign('hq',['Windows 试点 · 0.6.13','Windows pilot · 0.6.13'],
 ['我把 CRM、表格和资金数据接到同一套中台。导入 Excel 或 CSV 时先校验格式、处理重复记录，再按角色展示经营和资金数据。','I connected CRM, spreadsheets and finance data. Imports validate formatting and handle duplicates before dashboards display data by role.'],
 ['客户端升级失败，用户怎么办？','What happens if an update fails?'],
 ['升级后，我检查旧账号、会话和依赖是否保留，再验证插件更新失败后能退回上一版。0.6.13 发布到试点渠道。下方的虚拟办公室演示工位与任务分配。','I checked account, session and dependency continuity across upgrades and tested fallback after plugin update failures. Version 0.6.13 went to the pilot channel. The office below illustrates task assignment.']);
assign('leads',['流程演示 · CRM 回传','Workflow demo · CRM'],
 ['我把不同渠道的线索整理成同一种格式，给 Windows 执行端分发任务。CRM 收到线索后，如果确认消息丢了，后台会带着原编号再发一次，接收端可以识别重复记录。','I standardized leads across channels and dispatched work to Windows clients. When a CRM acknowledgement is lost, the retry keeps the same ID so the receiver can recognize a duplicate.'],
 ['这条流程还要怎么验收？','What remains to be verified?'],
 ['演示覆盖任务下发、结果回传和重试。真实试用还要按同一编号核对执行端、服务端和 CRM 记录，并由销售复核漏传和重复情况。','The demo covers dispatch, return and retry. A field trial still needs matching records across the worker, server and CRM, plus a sales review for missing and duplicate entries.']);
assign('tongzhou',['Windows 预览 · 0.8','Windows preview · 0.8'],
 ['员工把报价任务交给财务时，哪些资料可以一起交过去？我把岗位权限检查放在服务端，按工作编号保存资料来源和执行回执。接手人读回结果时，系统再核对一次权限。','When sales hands a quote to finance, which materials can travel with it? I enforce roles on the server, link sources and receipts to a work ID, and recheck access on readback.'],
 ['关闭聊天窗口，后台任务怎么办？','What happens when chat closes?'],
 ['我补了断线取消和服务端收尾逻辑，并把任务状态和聊天会话分开。0.8 预览版有本机真实模型和桌面插件验证。第二台实体电脑安装与真实企业消息收发仍待验证。','I added cancellation on disconnect and server cleanup, with task state independent of chat. Local checks included a real model and a desktop plugin. A second physical PC and live enterprise messaging remain unverified.']);
if(mode==='product'){
 Object.assign(byId('sales'),{
 hint:['客户想要八折。切换到人工接管，再拟一条回复。','Switch to manual mode to handle a 20% discount request.'],
 story:['客户问产品功能时，AI 可以查知识库、拟回复。涉及特殊折扣或交期承诺时，销售必须能接手。我把这两条路径放进同一个对话窗口，让销售看到资料、修改草稿，再决定是否发送。','AI can draft answers about product features. Special discounts and delivery promises need a person. I put both paths in one workspace so sales can review the sources and edit a reply before sending.'],
 more:['怎样把业务分歧变成验收场景？','How do business disagreements become test cases?'],
 detail:['我先列出冲突报价和缺失条款，找业务负责人确认，再把答案做成配置和测试场景。两类模拟业务资料都走过这套流程。另一次助手计数修复后，我用标签、草稿、跟进、日报四类问题做了 20 次真实模型验收。','I identified conflicting quotes and missing terms, confirmed the rules and wrote test scenarios. Two simulated businesses exercised this approach. Separately, I ran 20 live-model checks after fixing a counting issue.']});
}
const proofLink='https://github.com/Yyyy614/tongzhou-agent-framework/blob/b21d5a3ccac0b35db4eb7b361c773c722d3a1b04/docs/V08_DELIVERY.md#L27-L39';
function setup(en) {
 const t=pair=>pair[+en];
 document.title='Yyyy614 — '+t(role.title)+(en?' · Hangzhou':' · 杭州');
 document.body.dataset.job=mode;
 document.querySelector('#role-word').firstChild.nodeValue=role.word;
 document.querySelector('#big').ariaLabel='AI '+role.word;
 document.querySelector('#role-line').textContent=t(role.title);
 document.querySelector('#role-text').textContent=t(role.line);
 const entry=document.querySelector('#first-case');
 entry.href='#work-'+role.order[0];
 entry.querySelector('span').textContent=t(role.cta);
 document.querySelectorAll('.one-page').forEach(el=>el.href='Yyyy614-'+role.file+'.pdf');
}
function mount(host,a,en){
 const l=(cn,eng)=>en?eng:cn;
 const story=host.querySelector('.story');
 if(!a.more)return;
 const strip=(title,body)=>story.insertAdjacentHTML('afterend','<aside class="evidence"><strong>'+title+'</strong><span>'+body+'</span></aside>');
 if(a.id==='tongzhou')return strip(l('223 项自动化测试通过','223 automated tests passed'),l('0.8 预览版 · 本机回归','0.8 preview · Local run')+' <a target="_blank" rel="noopener" href="'+proofLink+'">'+l('查看公开测试记录 ↗','Read the test report ↗')+'</a>');
 if(a.id==='leads')return strip(l('验收要点','Acceptance criterion'),l('让确认消息丢失一次。观察两次发送是否只产生一条 CRM 记录。','Drop an acknowledgement. Check whether two attempts create just one CRM entry.'));
 if(a.id==='hq'){
   strip(l('试点前验证','Pilot checks'),l('升级后账号、会话和依赖保留。插件更新失败可回退到旧版。','Account, session and dependencies survive an upgrade. Failed plugin updates can roll back.'));
   return window.importCheck(host.querySelector('.evidence'),l);
 }
 if(mode==='product')return strip(l('人工接管的验收标准','Handoff criterion'),l('试试切换到人工。接管后应由销售决定回复内容，AI 不再代答。','Take over a conversation. The salesperson should control the reply, with no more automatic answers.'));
 strip(l('修复与复测','Fix and verification'),l('我把样本和总数分开，按员工可见范围重新计数。随后用标签、草稿、跟进、日报四类问题，做了 20 次真实模型验收。','I separated samples from totals, scoped the count to staff permissions, then ran 20 live-model checks across tags, drafts, follow-ups and reports.'));
 host.querySelector('.evidence').insertAdjacentHTML('afterend',`
  <div class="counter-lab">
   <div class="lab-head"><b>${l('客户总数为什么变了？','Why did the count change?')}</b><span>${l('模拟数据','Sample data')}</span></div>
   <div class="lab-grid">
    <div class="lab-input">
     <div class="scope" role="group" aria-label="${l('查看权限','Access scope')}"><button aria-pressed="true">${l('销售本人','Owner')}</button><button aria-pressed="false">${l('团队主管','Manager')}</button></div>
     <label>${l('接口返回样本','Preview size')} <output>3</output><input type="range" min="1" max="8" step="1" value="3" aria-label="${l('预览条数','Preview size')}"></label>
    </div>
    <div class="counts" aria-live="polite">
     <div><span>${l('修复前 · 数样本','Before · Sample')}</span><b>03</b></div>
     <div><span>${l('修复后 · 按权限','After · Visible')}</span><b>18</b></div>
    </div>
   </div>
   <div class="lab-dots" aria-hidden="true"></div>
   <p class="lab-note"></p>
  </div>`);
 const lab=host.querySelector('.counter-lab'),slider=lab.querySelector('input'),buttons=[...lab.querySelectorAll('button')];
 const records=Array.from({length:36},(_,i)=>({owner:i%2,channel:i%5===0?'WeChat':'CRM'}));
 let scope=0;
 function update(){
   const visible=records.filter(r=>scope===1||r.owner===0);
   const sample=visible.slice(0,+slider.value);
   const bars=lab.querySelectorAll('.counts b');
   lab.querySelector('output').textContent=slider.value;
   bars[0].textContent=String(sample.length).padStart(2,'0');
   bars[1].textContent=visible.length;
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(scope===i)));
   lab.querySelector('.lab-dots').innerHTML=records.map((r,i)=>'<i class="'+(i<sample.length?'sample':i<visible.length?'visible':'')+'"></i>').join('');
   lab.querySelector('.lab-note').textContent=l('拖动样本条数，总数仍为 '+visible.length+'。切换岗位，可见范围才会改变。','Drag the slider. The total stays at '+visible.length+' until you change roles.');
 }
 buttons.forEach((b,i)=>b.onclick=()=>{scope=i;update()});slider.oninput=update;update();
}
window.delivery={setup,mount,selected:id=>role.order.includes(id)};
})();
