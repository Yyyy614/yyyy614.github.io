// 模拟一笔表格导入，全部记录只保留在当前面板。
window.importCheck=(after,l)=>{
 const rows=[['A-061',2400],['A-062',1600],['A-062',1600]];
 const sum=a=>'¥'+a.reduce((n,r)=>n+r[1],0).toLocaleString('en-US');
 const accepted=rows.filter(([id],i)=>rows.findIndex(r=>r[0]===id)===i);
 const box=document.createElement('div');
 box.className='counter-lab import-lab';after.after(box);
 box.innerHTML=`
  <div class="lab-head"><b>${l('从一张表到经营看板','From sheet to dashboard')}</b><span>${l('模拟数据','Sample data')}</span></div>
  <div class="reconcile">
   <table><thead><tr><th>${l('回款编号','Receipt ID')}</th><th>${l('金额','Amount')}</th><th>${l('校验','Check')}</th></tr></thead>
   <tbody>${rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+sum([r])+'</td><td>'+(accepted.includes(r)?l('有效','Valid'):l('重复','Duplicate'))+'</td></tr>').join('')}</tbody></table>
   <div class="rec-result"><span>${l('本批次入账','Batch total')}</span><b>—</b><button></button></div>
  </div><p class="lab-note" role="status"></p>`;
 let posted=false;
 const btn=box.querySelector('button');
 function paint(){
  box.classList.toggle('posted',posted);
  box.querySelector('.rec-result b').textContent=posted?sum(accepted):'—';
  box.querySelector('tbody tr:last-child td:last-child').textContent=posted?l('已排除','Excluded'):l('重复','Duplicate');
  btn.textContent=posted?l('重置演示','Reset demo'):l('去重并入账','Dedupe & post');
  box.querySelector('.lab-note').textContent=posted?l('A-062 只计入一次。两笔有效回款合计 '+sum(accepted)+'，与看板一致。','A-062 counts once. Two receipts total '+sum(accepted)+', matching the dashboard.'):l('表格共 '+sum(rows)+'，其中 A-062 重复出现。核对后再更新看板。','The sheet totals '+sum(rows)+'. A-062 appears twice. Reconcile before posting.');
 }
 btn.onclick=()=>{posted=!posted;paint()};paint();
};
