
function teachingExample(){
 return `<details class="switchCase">
 <summary><div><small>教学算例　·　假设数字</small><b>换人有代价，什么时候还值得交接？</b></div>${icon('next')}</summary>
 <div class="tryBody">
 <p>假设要拿起蓝杯，再稳稳放下。甲擅长拿，乙擅长放。第二步的成功率只在第一步已成功时计算。先让两人各自从头做到尾。</p>
 <div class="twoPlans">
 <div><b>甲全程</b><span>90% 拿起　×　40% 放好</span><strong>36%</strong></div>
 <div><b>乙全程</b><span>50% 拿起　×　80% 放好</span><strong>40%</strong></div>
 </div>
 <p>如果上线之前只能选一套，就选乙。现在允许甲拿起后交给乙。设交接顺利时，乙仍有 80% 的机会放好。交接失败就会掉杯。</p>
 <div class="dial"><label for="carry">交接成功率</label><output id="pct" for="carry"></output></div>
 <input aria-label="交接成功率" id="carry" type="range" min="0" max="100" value="80" step="1">
 <div class="examples">${[40,56,80,100].map((v,i)=>'<button class="chip" data-carry="'+v+'">'+['容易掉杯','接近分界','比较稳','无损交接'][i]+'</button>').join('')}</div>
 <div class="caseRows">
 <div><span>全程用乙</span><div><i style="width:40%"></i></div><b>40%</b></div>
 <div><span>甲交给乙</span><div><i id="crossStick"></i></div><b id="switchRate"></b></div>
 </div>
 <div class="caseExplain" aria-live="polite"><div id="choiceMath"></div><p id="choiceWhy"></p></div>
 <p class="boundary">这个简化例子只比较两种决策权限。SIMPLER 检验仿真排名能否反映真机排名，WMPA 用世界模型在执行途中反复选策略。这里固定在一个时刻交接，数字不来自这两篇论文。</p>
 <a class="link" href="#handoff">如果接手者已经指定，还能改变什么？ →</a>
 </div>
 </details>`
}
function redrawExample(){
 const v=Number($('carry').value),success=.72*v
 const fmt=n=>Number(n.toFixed(2)).toString()
 $('pct').textContent=v+'%'
 $('crossStick').style.width=success+'%'
 $('switchRate').textContent=fmt(success)+'%'
 $('choiceMath').textContent='90% × '+v+'% × 80% = '+fmt(success)+'%'
 $('choiceWhy').textContent=(success>40?'换人多赢 '+fmt(success-40)+' 个百分点。':'固定用乙多赢 '+fmt(40-success)+' 个百分点。')+'交接成功率要超过约 55.56%，分工才划算。'
 document.querySelectorAll('[data-carry]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.carry===v)))
}

