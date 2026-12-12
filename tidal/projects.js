// 文本按 [中文, English] 排列。新增应用可以复制 apps 中的一项，steps 可省略。
window.portfolioProfile = {name:'Yyyy614', year:'2026'};
window.projects = {
  apps: [
    {
      title: ['同舟','Tongzhou'],
      kind: ['企业智能体协作框架','Agent collaboration framework'],
      image: 'assets/vessel.webp', stack: ['TypeScript','Agent Harness'],
      url: 'https://github.com/Yyyy614/tongzhou-agent-framework',
      story: [
        '一份报价从业务交到财务，聊天窗口换了，谁来记住上一次的决定？同舟把工作、负责人、状态和依据放在一起。每个岗位的 Agent 只取自己需要、也获准查看的部分。',
        'When a quote moves from sales to finance, who remembers the last decision? Tongzhou keeps the work, its owner, its status and the evidence together. Each agent retrieves only the context its role is allowed to see.'
      ],
      demo:['一次跨部门交接','A handoff between teams'],
      steps:[
        [['业务提交','Sales'],['业务同事提交报价单。Agent 关联现有订单，记下待确认的折扣和交付日期。','A sales agent links a quote to its order and marks the discount and delivery date for review.']],
        [['财务核对','Finance'],['财务接手同一事项，可以核对报价和折扣依据。业务同事的私人笔记仍只对本人可见。','Finance can review the quote and the basis for the discount. Personal sales notes remain private.']],
        [['确认交接','Handoff'],['负责人确认折扣后，审核意见和回执跟随这笔订单一起交回业务。下一位接手人可以从已核实的状态继续。','Once the owner approves, the decision and its receipt travel back with the order. The next person picks up at the verified step.']]
      ]
    },
    {
      title:['AI 信息助手','AI Info Assistant'],
      kind:['研究与开源情报日报','Research & open-source digest'],
      image:'assets/digest.webp', stack:['Python','DeepSeek','SQLite'],
      url:'https://github.com/Yyyy614/ai-info-assistant',
      story:[
        '每天早上，先读哪篇论文、该试哪个开源项目？信息助手把五个来源的新内容去重，翻译成中文，再按主题和重要性整理成一份日报。值得追下去的线索，可以继续拆到实验和代码。',
        'Which paper deserves a closer look this morning? The assistant combines five feeds into one Chinese digest, removes duplicates and ranks entries by topic and relevance. Follow a lead down to the experiment or the code.'
      ],
      demo:['一条研究线索的三种读法','Three views of a research lead'],
      steps:[
        [['日报速览','Digest'],['视频模型能分清原因与结果吗？今天的线索是 YoCausal，一项用正放和倒放视频测试因果判断的研究。','Can video models tell cause from effect? Today’s lead is YoCausal, a study that uses forward and reversed video to probe causal reasoning.']],
        [['方法拆解','Method'],['把同一段影像分别正放和倒放。画面中的物体相同，事件顺序却反了。模型要判断哪种顺序更符合物理过程。','Play the same clip forward and backward. The objects stay the same while events change order. Ask which sequence follows a plausible physical process.']],
        [['精读问题','Questions'],['识别出倒放的水流，是否足以说明模型懂得因果？精读时，可以对照论文中判断时间方向和解释事件原因的两类题。','Does spotting reversed water flow prove causal understanding? Compare tests of time direction with questions that require an explanation of why an event happened.']]
      ]
    }
  ],
  // 前三项同时是首页场景。可继续追加图片，自动进入画廊。
  art: [
    {id:'pelagos',name:['云海鲸歌','Whale Song'],note:['海水悬在天上，鲸的呼吸落成潮汐。','The sea hangs overhead. A whale exhales the tide.']},
    {id:'bloom',name:['一湖花火','Lake of Embers'],note:['夜航的人把灯熄了，湖心却开出一朵光。','The boatman dims his lamp. A flower lights the lake.']},
    {id:'eclipse',name:['日蚀之巅','Crown of Fire'],note:['天色暗下来，最后一线光沿着山脊奔跑。','As the sky goes dark, the last light runs along the ridge.']}
  ]
};
