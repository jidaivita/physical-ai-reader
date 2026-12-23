
const I={
 book:'M4 4h6v16H4zm6 0h4v16h-4zm5 2 3-1 4 13-3 1z',
 search:'M18 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 star:'M6 3h12v18l-6-4-6 4z',pen:'M12 4H4v16h16v-8M10 14l1-4 8-8 3 3-8 8z',
 right:'M4 12h16m-6-6 6 6-6 6',left:'M20 12H4m6-6-6 6 6 6',
 flow:'M4 7h14m-4-4 4 4-4 4M20 17H6m4-4-4 4 4 4',
 next:'M6 9l6 6 6-6',x:'m6 6 12 12M6 18 18 6',yes:'m4 12 5 5L20 6',
 open:'M4 4h6M4 4v16h16V14M13 3h8v8m0-8L10 14',menu:'M3 6h18M3 12h18M3 18h18',
 path:'M3 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 5h9a3.5 3.5 0 0 1 0 7H8a3.5 3.5 0 0 0 0 7h13m-3-3 3 3-3 3'
}
const icon=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+I[k]+'"/></svg>'
const logo='<svg width="33" height="33" viewBox="0 0 40 40" aria-hidden="true"><path d="M3 12 20 3l17 9-17 9Z" fill="#94dbc4"/><path d="M3 19l17 9 17-9M3 26l17 9 17-9" stroke="#94dbc4" stroke-linejoin="round" stroke-width="3.4" fill="none"/><circle r="3.8" cx="20" cy="12" fill="#143b3c"/></svg>'
const pathFor=id=>id[0]==='a'?'paper-'+pad(byId[id].i):'p'+byId[id].i
const tools=[
 ['atlas','图解索引','按图找论文。展开动态过程，或并排比较两幅图。','通识卷'],
 ['cup','蓝杯实验','推动障碍物，看看实际给夹爪留下了多少操作空间。','通识卷'],
 ['challenges','六组串读闯关','从一个新场景回到三篇相关论文，找出最值得先查的一步。','通识卷'],
 ['handoff','谁来接手','改动候选与接手者的成败矩阵，再看最优动作如何变化。','精读卷'],
 ['map','六周知识地图','把三十篇放回六组任务，追踪观察、行动、核验和修复。','通识卷'],
 ['framework','七天精读路线','按决策、表征与技能梳理八篇主线，回到交接问题。','精读卷'],
 ['more','八篇延伸阅读','Skill-JEPA、BOSS、SAGE、FCP、H-JEPA、Preplay、SURVEYOR 与 RoboJEPA。','精读卷'],
]
const navs=[['shelf','论文书架'],['trail','串读路线'],['pair','跨篇对照'],['tools','图解与工具'],['notes','笔记与备份']]
const byLink=key=>links.filter(l=>key==='a'+l[0]||key==='b'+l[1])
const mate=(k,l)=>k[0]==='a'?'b'+l[1]:'a'+l[0]
const pairLink=(i,j)=>'pair-'+i+'-'+j
const pill=(id,compact=false)=>'<span class="vol '+id[0]+'">'+(compact?label(id).split(' ')[0]:label(id))+'</span>'
const point=k=>'<a class="chip" href="#'+pathFor(k)+'">'+byId[k].name+icon('right')+'</a>'
const intro=(label,h,p)=>`<div class="intro"><div class="eyebrow">${label}</div><h1>${h}</h1><p>${p}</p></div>`
const noteTotal=()=>items.filter(p=>note(p.id).trim()).length
let moduleId='',frame=null,inner='',page='',key='',trail=0,found='',scope='',status='',sub=-1,lastY=0,lastPair='a25-b6',toastTimer,dialogMode='',resumeTrail=db.lastTrail
const $main=$('main'),dialog=$('drawer')
const hrefTrail=(id,n)=>pathFor(id)+(n?'~'+n:'')
function toast(s){$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('on'),3400)}
function dialogOpen(t,h,m=''){
 dialogMode=m
 dialog.innerHTML=`<div class="dh"><h2 id="dialogTitle">${t}</h2><button class="round" aria-label="关闭" data-click="close">${icon('x')}</button></div><div class="dbody">${h}</div>`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function header(){
 const reading=!!moduleId,dd=byId[key],work=tools.find(x=>x[0]===(page.startsWith('more-')?'more':page))
 let l=key?byLink(key)[0]:null, ln=trail?trails[trail-1]:null,step=ln?ln[3].findIndex(x=>x[0]===key):-1
 let labelHere=dd?label(key)+'　'+dd.name:work?work[1]:'本卷对照'
 let nav=navs.map(([k,t])=>`<a href="#${k==='pair'?'pair-'+lastPair:k}" class="${page===k?'active':''}">${t}</a>`).join('')
 let next=step>=0?ln[3][step+1]?.[0]:''
 let action=step>=0?`<a class="trailNav" href="#trail-${trail}">${ln[0]}　${step+1}/${ln[3].length}</a><a class="cross" href="#${next?hrefTrail(next,trail):'trail-'+trail}">${next?'下一篇':'回顾路线'} ${icon('right')}</a>`:
  key?`${other(key)?'<a class="cross edition" href="#'+pathFor(other(key))+'">'+(key==='a8'?'看精读':'看图解')+' ↗</a>':''}<a class="readerPair" href="#${l?pairLink(key,mate(key,l)):'pair-'+lastPair}">${icon('flow')} 跨篇对照</a><button class="cross" data-click="across">跨卷串读 ${icon('next')}</button>`:''
 $('head').innerHTML=`<div class="bar">
 ${reading?'<a class="home" href="#shelf">'+icon('left')+' 总书架</a><i></i><span class="here">'+labelHere+'</span><div class="spacer"></div><a href="https://github.com/jidaivita/physical-ai-reader" style="color:inherit;font-size:13px" target="_blank" rel="noopener">GitHub</a>'+action:
 '<a class="identity" href="#shelf">'+logo+'<span>物理智能研读室</span><b>开源版</b></a><nav>'+nav+'</nav><div class="spacer"></div><a href="https://github.com/jidaivita/physical-ai-reader" style="color:inherit;font-size:13px" target="_blank" rel="noopener">GitHub</a>'}
 <a href="#notes" class="count" title="总阅读进度与笔记"><b id="ring" style="--part:${count(done)/37*100}%"></b><span id="counter">${count(done)} / 37</span></a>
 <button class="navico" data-click="find" aria-label="全书搜索" title="全书搜索　⌘ K">${icon('search')}</button>
 <button class="navico menuBtn" data-click="menu" aria-label="全书目录">${icon('menu')}</button>
 </div>`
 document.title=(reading?labelHere:navs.find(x=>x[0]===page)?.[1]||'论文书架')+' · '+format
}
function acrossHTML(k,all=false){
 return `<div class="room-x"><div class="x-title">跨卷串读　/　${k[0]==='a'?'接上世界模型精读':'回看物理智能通识'}</div>${byLink(k).slice(0,all?20:k[0]==='a'?1:2).map(l=>{
 const target=mate(k,l)
 return `<div class="x-row"><div class="x-main"><b>${l[2]}</b>${l[3]}<div><button class="x-link" data-room="${pathFor(target)}">读${label(target)}　${byId[target].name} →</button></div></div><button class="x-pair" data-room="${pairLink(k,target)}">并排看</button></div>`
 }).join('')}</div>`
}
function showAcross(){
 const routes=trails.map(([s,t,,seq],i)=>seq.some(x=>x[0]===key)?`<a class="menuline" href="#trail-${i+1}"><span>${s}　·　${t}</span>${icon('right')}</a>`:'').join('')
 dialogOpen(byId[key].name+' · 跨卷串读',acrossHTML(key,true)+'<h3>所在的路线</h3>'+routes)
}
function renderMenu(){
 dialogOpen('全书目录',navs.concat([['cup','蓝杯实验'],['handoff','谁来接手']]).map(([id,t])=>'<a class="menuline" href="#'+(id==='pair'?'pair-'+lastPair:id)+'">'+t+icon('right')+'</a>').join('')+(key?'<button class="menuline" data-click="across">本篇关联'+icon('right')+'</button>':''))
}
const idx=items.map(p=>clean([label(p.id),p.i,p.name,p.label,p.q,p.what,p.new,p.prior,p.limit,p.steps.join(''),p.keywords,p.evidence,p.source,subjects.find(s=>s.ids.includes(uniq(p.id)))?.tags,p.v==='b'?'世界模型精读 ICML':''].join(' ')))
const query=s=>s.toLowerCase().trim().split(/\s+/).map(clean).filter(Boolean)
function meets(id,q){
 if(!q.length)return true
 if(q.length===1&&/^\d{1,2}$/.test(q[0]))return byId[id].i===Number(q[0])
 const text=idx[items.indexOf(byId[id])]+' '+clean(note(id))
 return q.every(w=>text.includes(w))
}
function findAll(){
 dialogOpen('全书搜索',`<label class="searchBox">${icon('search')}<input id="globalFind" type="search" placeholder="搜篇名、模型、问题或自己的笔记" aria-label="全书关键词"></label><div id="hits"></div>`,'find')
 $('globalFind').focus();hits('')
}
function optionalEntries(q){
 const arr=extra.map((x,i)=>[x,i]).filter(([x])=>q.every(w=>clean(x.join(' ')).includes(w)))
 return arr.length?'<h3>延伸阅读</h3>'+arr.map(([x,i])=>`<a class="hit" href="#more-${i+1}"><b>${x[1]}</b> <span>${x[2]}</span>${icon('right')}</a>`).join(''):''
}
function hits(s){
 const q=query(s),h=items.filter(p=>meets(p.id,q)).sort((a,b)=>Number(clean(b.name)===q.join(''))-Number(clean(a.name)===q.join('')))
 $('hits').innerHTML=(q.length?'':'<div class="quickTags">'+['LeWM','Motus','仿真','WMPA','技能'].map(x=>'<button class="chip" data-gq="'+x+'">'+x+'</button>').join('')+'</div>')+
 '<div class="hint">找到 '+new Set(h.map(x=>uniq(x.id))).size+' 篇论文'+(h.some(x=>x.id==='b1')&&h.some(x=>x.id==='a8')?'，LeWM 有两种读法':'')+'</div>'+
 h.map(p=>`<a class="hit" href="#${pathFor(p.id)}"><b>${pill(p.id)}　${p.name}</b><span>${p.q}</span>${icon('right')}</a>`).join('')+optionalEntries(q)
}


function scene(){
 return `<svg class="scene" viewBox="0 0 420 180" role="img" aria-label="同一个蓝杯，两种交接姿态。杯柄向右时，右侧夹爪可以接住。">
 <defs>
 <pattern id="grid" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="#a0c2b8"/></pattern>
 <g id="cup"><ellipse cx="1" cy="15" rx="29" ry="10" fill="#195557" opacity=".11"/><path d="M19-10C48-18 44 11 20 9" stroke="#214e73" stroke-width="6" fill="none"/><path d="M-24-13L-20 13C-18 24 18 24 20 13L24-13" fill="#518fc1" stroke="#214e73" stroke-width="2"/><path d="M-15-5L-13 10" stroke="#afd7ed" stroke-linecap="round" stroke-width="3"/><ellipse cy="-13" rx="24" ry="8.5" fill="#cae5f3" stroke="#214e73" stroke-width="2"/><ellipse cy="-12" rx="17.4" ry="5" fill="#34658a"/></g>
 <g id="hand" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M0 0h-25M-25-10v20M-25-8l-15-10h-19M-25 8l-15 10h-19" stroke="#174d4b" stroke-width="6"/><path d="M-51-17h-9M-51 17h-9" stroke="#d38643" stroke-width="6"/><rect x="-21" y="-9" width="33" height="18" rx="4" fill="#e3f5eb" stroke="#174d4b" stroke-width="2"/><circle cx="-12" cy="0" r="3" fill="#388374"/></g>
 </defs>
 <rect width="410" height="176" fill="url(#grid)" opacity=".7"/>
 <g stroke="#94b7ab" stroke-width="1.4" fill="#ecf6ef"><ellipse cx="72" cy="95" rx="59" ry="33"/><ellipse cx="251" cy="52" rx="60" ry="30"/><ellipse cx="251" cy="138" rx="60" ry="30"/></g>
 <g stroke="#1e786d" stroke-width="2" fill="none"><path class="paths" d="M126 84Q158 42 183 50M126 106Q152 138 183 136" stroke-dasharray="5 4"/><path d="m175 43 9 7-10 4M174 131l10 5-9 7"/></g>
 <use href="#cup" x="68" y="80"/><use href="#cup" x="241" y="38"/><use href="#cup" transform="translate(246 125) scale(-1 1)"/>
 <use href="#hand" transform="translate(333 36)"/><use href="#hand" transform="translate(333 122)"/>
 <g stroke-width="2.4" stroke-linejoin="round" fill="none"><path d="m365 35 6 6 13-15" stroke="#0c7762"/><path d="m366 113 15 15m0-15-15 15" stroke="#bc6a3b"/></g>
 <g font-size="13" font-weight="600" fill="#2b5e59" text-anchor="middle"><text x="69" y="153">当前状态</text><text x="344" y="75">握得到杯柄</text><text x="344" y="162">杯柄在背面</text></g></svg>`
}
function cover(){
 const last=db.recent[0]
 return `<section class="cover"><div class="welcome">
 <div class="eyebrow"><u></u> 推荐串读　/　仿真与交接</div><h1>同一只杯子，交给谁更好接？</h1>
 <p>先用仿真挑策略，再看机器人怎样中途换人。最后，把接手者固定下来，反过来挑一个它能接住的姿势。</p>
 <div class="actions"><a class="primary" href="#trail-3">看这条路线 ${icon('right')}</a>
 ${last?`<a class="resume" href="#${hrefTrail(last,resumeTrail)}">继续读　${byId[last].name} ${icon('right')}</a>`:'<a class="resume" href="#handoff">试一试谁来接手 '+icon('right')+'</a>'}</div>
 </div>${scene()}</section>`
}
const filterBtn=(k,t,on,num='')=>`<button data-ft="${k}" aria-pressed="${on}">${t}${num!==''?'<small>'+num+'</small>':''}</button>`
function shelf(){
 $main.innerHTML=`${cover()}<section id="library"><div class="topline"><h2>论文书架 <small id="total"></small><small class="hintCount">LeWM 有通识和精读两讲，合计一篇</small></h2>
 <label class="searchBox">${icon('search')}<input type="search" placeholder="搜论文、模型或问题" aria-label="书架搜索" id="search" value="${escapeHTML(found)}"><kbd>/</kbd></label></div>
 <div class="shelfgrid"><aside id="filters"></aside><div class="catalogBody"><div id="states"></div><div id="rows"></div></div></div></section>
 <footer>两卷共 38 份讲解，LeWM 共用一篇原文。正文和图解可离线阅读，打开原文和代码需要联网。</footer>`
 results()
}
function entry(k){
 const p=byId[k],t=other(k),related=mate(k,byLink(k)[0])
 return `<div class="paper" data-id="${k}"><div class="entry">
 <a href="#${pathFor(k)}" class="titlelink"><div class="keyname"><strong>${p.name}</strong><span>${pill(k)}${t?' '+pill(t):''}${done(k)?'<i title="已读">'+icon('yes')+'</i>':''}</span></div>
 <div class="question"><strong>${p.q}</strong><span>${p.label}${t?'　·　同一篇，两种读法':''}${ids(k).some(x=>note(x).trim())?'　·　有笔记':''}</span></div></a>
 <div class="quickActions">${t?'<a class="other" href="#'+pathFor(t)+'">'+(t==='b1'?'精读':'图解')+' ↗</a>':''}<button data-preview="${k}" aria-expanded="false" class="previewBtn">速览 ${icon('next')}</button>
 <button class="round star" aria-label="收藏 ${p.name}" data-star="${k}" aria-pressed="${star(k)}">${icon('star')}</button></div></div>
 <section id="summary-${k}" class="summary" hidden><p>${p.what}</p><div class="steps">${p.steps.join('<i>→</i>')}</div><p><b>别急着下结论</b>　${p.limit}</p>
 <div class="actions"><a href="#${pathFor(k)}" class="link">读${label(k)} →</a>${t?'<a class="link" href="#'+pathFor(t)+'">读'+label(t)+' →</a>':''}<a href="#${pairLink(k,related)}" class="link">${t?'对照两种讲解':'与 '+byId[related].name+' 对照'} ⇄</a></div></section></div>`
}
function results(){
 const q=query(found)
 document.querySelector('.hintCount').hidden=!!(scope||found||status||sub!==-1)
 $('filters').innerHTML=`<div class="filtergroup">${filterBtn('v','两卷合读',!scope&&sub===-1,37)+filterBtn('va','物理智能通识',scope==='a',30)+filterBtn('vb','世界模型精读',scope==='b',8)}</div><div class="filtergroup"><div class="filterlabel">按问题选读</div>${subjects.map((s,i)=>filterBtn('s'+i,s.name,sub===i,s.ids.length)).join('')}</div>
 <div class="filterlinks"><a href="#atlas">图解索引 ↗</a><a href="#challenges">六组闯关 ↗</a><a href="#more">延伸阅读 ↗</a></div>`
 $('states').innerHTML='<div class="tabs">'+[['','全部'],['saved','收藏'],['todo','未读'],['done','已读'],['recent','最近']].map(([k,t])=>filterBtn('t'+k,t,status===k)).join('')+'</div><span class="hint">'+(scope==='b'?'按七天精读顺序':scope==='a'?'按通识卷原顺序':status==='recent'?'按打开时间':'按研究主题排列')+'</span>'
 let list=scope?items.filter(p=>p.v===scope).map(p=>p.id):sub<0?papers:subjects[sub].ids
 if(status==='recent')list=db.recent.filter((k,i)=>db.recent.findIndex(x=>uniq(k)===uniq(x))===i).map(k=>scope?list.find(v=>uniq(v)===uniq(k)):k).filter(k=>k&&list.some(x=>uniq(x)===uniq(k)))
 list=list.filter(k=>status==='done'?done(k):status==='todo'?!done(k):status==='saved'?star(k):true)
 list=list.map(k=>meets(k,q)?k:!scope&&other(k)&&meets(other(k),q)?other(k):null).filter(Boolean)
 if(q.length)list.sort((a,b)=>Number(clean(byId[b].name)===q.join(''))-Number(clean(byId[a].name)===q.join('')))
 $('total').textContent=list.length+' 篇'
 const suggested=q.length&&!scope&&status===''?optionalEntries(q):''
 let str=''
 if(!scope&&status!=='recent'&&!q.length&&status===''){
 for(let [i,s] of subjects.entries()){
  let h=list.filter(k=>s.ids.includes(uniq(k)))
  if(h.length)str+=`<div class="groupTitle"><b>${pad(i+1)}　${s.name}</b><span>${s.q}</span></div>`+h.map(entry).join('')
 }
 }else str=list.map(entry).join('')
 $('rows').innerHTML=(str||'<div class="empty"><h3>这里还没有匹配的论文</h3><button class="outline" data-click="clear">重置书架</button></div>')+suggested
}


function routePage(n){
 const [name,t,p,seq,ask,both,lab]=trails[n-1]
 let first=seq.find(([k])=>!done(k))||seq[0]
 $main.innerHTML=intro('串读路线　/　'+pad(n)+' 共 06 条',t,p)+`<div class="routes">
 <aside class="routeAside">${trails.map(([name,t,,seq],i)=>`<a href="#trail-${i+1}" class="${i+1===n?'chosen':''}"><b>${pad(i+1)}　${name}</b><small>${seq.length} 讲</small></a>`).join('')}</aside>
 <section class="routeMain">
 <div class="line"><a href="#${hrefTrail(first[0],n)}" class="primary">${first===seq[0]?'从头开始':'接着读'} ${icon('right')}</a><a href="#pair-${both}" class="link">${icon('flow')} 先看关键对照</a></div>
 <div class="spine">${seq.map(([k,text],j)=>`<a class="leg" href="#${hrefTrail(k,n)}"><div class="node ${done(k)?'read':''}">${done(k)?'✓':j+1}</div><div><div class="line">${pill(k)}<b>${byId[k].name}</b></div>
 <h3>${byId[k].q}</h3><p>${text}</p></div>${icon('right')}</a>`).join('')}</div>
 <div class="takeaway"><div class="eyebrow">读完再想</div><p>${ask}</p><div class="line"><a href="#pair-${both}" class="link">回看两篇对照 →</a>${lab?'<a href="#'+lab+'" class="link">试算谁来接手 →</a>':''}</div></div>
 </section></div>`
}
const pick=(n,k)=>`<label><span>${n?'右篇':'左篇'}</span><select id="sel${n}" aria-label="${n?'右篇':'左篇'}论文">${['a','b'].map(v=>'<optgroup label="'+(v==='a'?'物理智能通识':'世界模型精读')+'">'+items.filter(x=>x.v===v).map(p=>'<option value="'+p.id+'" '+(p.id===k?'selected':'')+'>'+label(p.id)+'　'+p.name+' · '+p.label+'</option>').join('')+'</optgroup>').join('')}</select></label>`
function pairPage(i,j){
 const pair=[byId[i],byId[j]],l=byLink(i).find(x=>mate(i,x)===j)
 lastPair=i+'-'+j
 const same=i[0]===j[0],orig=(i[0]==='a'?'':'wm-')+'compare-'+pair[0].i+'-'+pair[1].i
 const row=(s,fun,cls='')=>'<div class="tr '+cls+'"><div class="th">'+s+'</div>'+pair.map(x=>'<div class="td">'+fun(x)+'</div>').join('')+'</div>'
 $main.innerHTML=intro('跨篇对照　/　'+(same?'同卷':'跨卷'),'把两篇论文放到同一个问题里','先找各自改变的那一步。两边的数据保留原评测条件，读数字时先检查任务、起点和预算能否对齐。')+`<div class="quickTags">${links.slice(0,7).map(([a,b,t],n)=>`<a class="chip ${l===links[n]?'chosen':''}" href="#pair-a${a}-b${b}">${['选策略','搜索与排序','学表征','利用未来','接管时机','技能组合','环境变化'][n]}</a>`).join('')}</div>
 <div class="picks">${pick(0,i)}<button data-click="swap" class="round" aria-label="交换左右">${icon('flow')}</button>${pick(1,j)}</div>
 ${l?`<div class="takeaway"><div class="eyebrow">两篇连起来读</div><h2>${l[2]}</h2><p>${l[3]}</p>${l[4]?'<div class="prompt">'+l[4]+'</div>':''}</div>`:''}
 ${l===links[0]?teachingExample():''}
 ${same?'<div class="line within"><a class="primary" href="#'+orig+'">打开本卷的专门对照 '+icon('right')+'</a></div>':''}
 <div class="table">
 ${row('对照项',p=>'<a class="link" href="#'+pathFor(p.id)+'">'+label(p.id)+'　'+p.name+' ↗</a>','sticky')}
 ${row('核心问题',p=>'<b>'+p.q+'</b>')}
 ${row('从何处出发',p=>p.prior)}
 ${row('关键改动',p=>p.new)}
 ${row('方法流程',p=>'<div class="stages">'+p.steps.map((t,n)=>'<span><i>'+pad(n+1)+'</i>'+t+'</span>').join('')+'</div>')}
 ${row('怎么读证据',p=>p.evidence)}
 ${row('还有什么没解决',p=>p.limit)}
 ${row('换个条件想想',p=>p.case)}
 ${row('回原文核对',p=>p.loc+'<div class="line links"><a class="link" href="#'+pathFor(p.id)+'">读讲解 →</a><a class="link" href="'+p.source+'" target="_blank" rel="noopener noreferrer">原文 ↗</a></div>')}
 </div>`
 if($('carry'))redrawExample()
}
function toolPage(){
 $main.innerHTML=intro('图解与工具','换一种方式理解论文','从一张图、一轮选择或一个失败情境开始。')+'<div class="toolcards">'+tools.map(([id,t,p,v],i)=>`<a class="toolcard" href="#${id}"><div class="over"><span>${pad(i+1)}　/　${v}</span>${icon('right')}</div><h2>${t}</h2><p>${p}</p></a>`).join('')+'</div>'
}
function notesPage(){
 const notes=items.filter(p=>note(p.id).trim()),saved=papers.filter(star)
 $main.innerHTML=intro('笔记与备份','我的研读记录','已读 '+count(done)+' / 37 篇　·　收藏 '+saved.length+' 篇　·　笔记 '+notes.length+' 条　·　通识闯关 '+db.a.won.length+' / 6')+
 `<div class="takeaway backup"><div class="actions"><button class="primary" data-click="import">导入旧版或合订备份</button><button class="outline" data-click="export">备份全部记录</button><button class="outline" data-click="markdown">导出中文笔记</button></div>
 <p>${safe?(fromOld?'已从当前浏览器读入可访问的旧版记录。':'记录保存在当前浏览器。'):'浏览器未能保存本次修改，离开前请备份。'}旧网页和合订本各自保存。换文件或设备前，建议下载完整备份。</p>
 <details><summary>如何带入旧网页的进度？</summary>
 <ul><li>在三十篇通识卷原网页的「笔记与进度」中选「备份进度」，导入 JSON。也可导入「物理智能研读笔记.md」，其中没有闯关记录和页面位置。</li>
 <li>在八篇精读原网页点「笔记」，导出「世界模型研读笔记.md」，再到这里导入。可带入已读、收藏和笔记。</li>
 <li>可以一次选多份。合并时保留已有标记，内容有差异的笔记并排保留。LeWM 两讲共享已读和收藏，各自保留笔记。</li>
 <li>新设备请导入合订本的 JSON 完整备份。合订本导出的中文笔记供阅读。</li></ul></details></div>
 ${db.recent.length?'<h2>最近打开</h2><div class="quickTags">'+db.recent.slice(0,6).map(k=>'<a class="chip" href="#'+pathFor(k)+'">'+label(k)+' · '+byId[k].name+' →</a>').join('')+'</div>':''}
 ${saved.length?'<h2>我的收藏</h2><div class="quickTags">'+saved.map(k=>point(k)+(other(k)?'<a class="chip" href="#p1">LeWM 精读 →</a>':'')).join('')+'</div>':''}
 <h2>我的笔记</h2>${notes.length?notes.map(p=>`<div class="note"><a href="#${pathFor(p.id)}">${pill(p.id)} <b>${p.name}</b>　${p.q} →</a><p>${escapeHTML(note(p.id))}</p></div>`).join(''):'<div class="empty"><p>读到值得记下的细节时，可以在篇末写下判断。两卷的笔记都会出现在这里。</p><a href="#shelf" class="link">回书架 →</a></div>'}`
}


function locate(hash){
 let [raw,seq]=hash.split('~'),k='',m='',h=raw,aux=0
 if(/^paper-\d{1,2}$/.test(raw)&&has('a'+Number(raw.slice(6)))){k='a'+Number(raw.slice(6));m='a';raw=h=pathFor(k)}
 else if(/^p[1-8]$/.test(raw)){k='b'+raw[1];m='b'}
 else if(['map','cup','atlas','challenges'].includes(raw)||/^compare-([1-9]|[12]\d|30)-([1-9]|[12]\d|30)$/.test(raw)){m='a'}
 else if(['more','framework','handoff'].includes(raw)||/^wm-compare-[1-8]-[1-8]$/.test(raw)){m='b';h=raw==='framework'?'map':raw.replace(/^wm-/,'')}
 else if(/^more-[1-8]$/.test(raw)){m='b';aux=+raw.slice(-1);h='more'}
 const n=k&&/^[1-6]$/.test(seq)&&trails[+seq-1][3].some(x=>x[0]===k)?+seq:0
 return {raw,m,k,h:'#'+h,aux,n}
}
function enter(addr,replace=false){
 if(dialog.open)dialog.close()
 if(!addr)addr='shelf'
 if(location.hash!=='#'+addr)history[replace?'replaceState':'pushState'](null,'','#'+addr)
 render(addr)
}
function rememberVisit(){
 if(key){
 db.recent=[key,...db.recent.filter(x=>x!==key)]
 db.lastTrail=resumeTrail=trail;persist()
 }
}
function leave(){
 if(frame?.contentWindow?.leaveRoom)frame.contentWindow.leaveRoom()
}
function mount(m,which){
 if(frame&&moduleId===m&&!which&&!page.startsWith('more-')&&frame.contentWindow.showRoom){
  if(frame.contentWindow.inside!==inner)frame.contentWindow.showRoom(inner)
  return
 }
 if(frame){leave();frame.remove();frame=null}
 moduleId=m
 if(!m)return
 const unit=document.createElement('iframe')
 unit.setAttribute('title',({a:'物理智能通识卷',b:'世界模型精读卷'})[m])
 unit.id='reader';unit.srcdoc=docs[m];frame=unit
 if(which)unit.onload=()=>{
   if(frame!==unit)return
   const el=unit.contentDocument.querySelectorAll('.expand')[which-1]
   if(el){el.open=true;el.scrollIntoView({block:'start'})}
 }
 $('mount').append(unit)
}
window.room={
 initial:()=>inner,get:v=>clip(db[v]),
 save(v,obj){db[v]=clip(obj);sync(v);return persist()},
 report(m,h){
  if(m!==moduleId||inner===h)return
  let address=h.slice(1)
  if(m==='b'&&address==='map')address='framework'
  if(m==='b'&&address.startsWith('compare-'))address='wm-'+address
  const info=locate(address)
  if(info.m!==m)return
  key=info.k;page=info.raw;trail=0;inner=h
  history.pushState(null,'','#'+page);rememberVisit();header()
 },
 resume:i=>db.bpos[i]||0,
 position(i,y){db.bpos[i]=Math.max(0,y);persist()},
 bridge:k=>acrossHTML(k),
 goto:enter,find:findAll
}
function render(addr){
 if(dialog.open)dialog.close()
 let info=locate(addr)
 if(page==='shelf'&&info.raw!=='shelf')lastY=scrollY
 if(page==='shelf'&&info.raw==='shelf')lastY=0
 const prev=page
 page=info.raw;key=info.k;trail=info.n;inner=info.h
 document.body.classList.toggle('reading',!!info.m)
 if(info.m){
   if(prev.startsWith('more-')&&frame&&info.raw==='more'){leave();frame.remove();frame=null}
   $main.hidden=true
   document.documentElement.scrollTop=0
   mount(info.m,info.aux)
   rememberVisit();header()
   return
 }
 mount('',0);$main.hidden=false
 let [,x,y]=page.split('-')
 if(/^trail(-[1-6])?$/.test(page)){page='trail';routePage(Number(x)||1)}
 else if(page==='tools')toolPage()
 else if(page==='notes')notesPage()
 else if(page==='pair'||page.startsWith('pair-')){
  page='pair';if(!has(x)||!has(y)||x===y)[x,y]=lastPair.split('-')
  pairPage(x,y)
 }else{page='shelf';shelf()}
 header()
 window.scrollTo(0,page==='shelf'?lastY:0)
 const active=page==='trail'?document.querySelector('.routeAside a.chosen'):null
 if(active)active.parentElement.scrollLeft=Math.max(0,active.offsetLeft-active.parentElement.offsetLeft-16)
}
$('importer').onchange=async e=>{
 const files=Array.from(e.target.files);e.target.value=''
 if(!files.length)return
 const bad=[],before=clip(db)
 let ok=0
 for(let f of files){
  try{if(f.size>12000000)throw Error();let imported=transfer(await f.text());merge(imported);ok++}
  catch{bad.push(f.name)}
 }
 if(!ok)db=before
 persist()
 if(page==='notes')notesPage()
 header()
 dialogOpen(ok?'已合并 '+ok+' 份记录':'没有可合并的记录',
 '<p>现在有 '+count(done)+' 篇已读、'+count(star)+' 篇收藏和 '+noteTotal()+' 条笔记。原文件保持不变。</p>'+
 (bad.length?'<p>无法识别以下文件。请选旧版导出的进度 JSON、笔记 Markdown 或合订本完整备份。</p><p>'+escapeHTML(bad.join('、'))+'</p>':'')+
 (!safe?'<p>当前浏览器无法写入，请先导出完整备份。</p>':'')+
 '<button class="primary" data-click="close">知道了</button>')
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();enter(a.getAttribute('href').slice(1));return}
 if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();return}
 const btn=e.target.closest('button');if(!btn)return
 const d=btn.dataset
 if(d.carry!=null){$('carry').value=d.carry;redrawExample();return}
 if(d.room){enter(d.room);return}
 if(d.gq){$('globalFind').value=d.gq;hits(d.gq);$('globalFind').focus();return}
 if(d.preview){const s=$('summary-'+d.preview);s.hidden=!s.hidden;btn.setAttribute('aria-expanded',String(!s.hidden));return}
 if(d.star){let val=!star(d.star);for(let k of ids(d.star))flag(k,'marks',val);persist()
 if(status==='saved')results()
 else btn.setAttribute('aria-pressed',String(val))
 toast(val?'已加入收藏':'已取消收藏');return}
 if(d.ft){
  let v=d.ft.slice(1)
  if(d.ft[0]==='t')status=v
  if(d.ft[0]==='s'){scope='';sub=+v}
  if(d.ft[0]==='v'){scope=v;sub=-1}
  const top=$('library').getBoundingClientRect().top
  const positions=[...document.querySelectorAll('.filtergroup')].map(el=>el.scrollLeft)
  results()
  document.querySelectorAll('.filtergroup').forEach((el,i)=>el.scrollLeft=positions[i])
  if(top<38)$('library').scrollIntoView()
  return
 }
 switch(d.click){
  case 'across':showAcross();break
  case 'menu':renderMenu();break
  case 'close':dialog.close();break
  case 'find':findAll();break
  case 'clear':found=scope=status='';sub=-1;$('search').value='';results();break
  case 'swap':enter(pairLink($('sel1').value,$('sel0').value));break
  case 'export':download('物理智能研读室·完整备份.json',JSON.stringify({...db,book:format},null,2));break
  case 'markdown':download('物理智能研读室·合订笔记.md',records());break
  case 'import':$('importer').click();break
 }
})
document.addEventListener('change',e=>{
 const t=e.target
 if(t.id==='sel0'||t.id==='sel1'){
 let i=$('sel0').value,j=$('sel1').value
 if(i===j){const [x,y]=lastPair.split('-');i=y;j=x}
 const y0=scrollY
 enter(pairLink(i,j));window.scrollTo(0,y0);$(t.id).focus({preventScroll:true})
 }
})
document.addEventListener('input',e=>{
 if(e.target.id==='search'){found=e.target.value;results()}
 if(e.target.id==='carry')redrawExample()
 if(e.target.id==='globalFind')hits(e.target.value)
})
document.addEventListener('keydown',e=>{
 if(dialog.open&&e.target.id==='globalFind'&&e.key==='Enter'&&!e.isComposing){dialog.querySelector('.hit')?.click();return}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();findAll();return}
 if(!dialog.open&&e.key==='/'&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){
  e.preventDefault();if(page==='shelf')$('search').focus();else findAll()
 }
})
window.addEventListener('popstate',()=>render(location.hash.slice(1)))
window.addEventListener('pagehide',leave)
history.scrollRestoration='manual'
render(location.hash.slice(1)||'shelf')

