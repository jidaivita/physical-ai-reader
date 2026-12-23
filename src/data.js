
const $=id=>document.getElementById(id)
const [items,extra]=JSON.parse($('catalog').textContent),docs=JSON.parse($('books').textContent)
const byId=Object.fromEntries(items.map(x=>[x.id,x]))
const papers=subjects.flatMap(s=>s.ids),uniq=key=>key==='b1'?'a8':key,other=key=>key==='a8'?'b1':key==='b1'?'a8':''
const ids=key=>other(key)?[key,other(key)]:[key]
const pad=i=>('0'+i).slice(-2),label=id=>(byId[id].v==='a'?'通识 ':'精读 ')+pad(byId[id].i)
const clip=v=>JSON.parse(JSON.stringify(v))
const escapeHTML=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const clean=s=>s.toLowerCase().normalize('NFKC').replace(/[\s.·\-‐‑–_/]/g,'')
const ranges=(a,min,max)=>Array.isArray(a)?[...new Set(a.filter(n=>Number.isInteger(n)&&n>=min&&n<=max))]:[]
const dbKey='physical-reading-shelf:v1',format='物理智能研读室·合订本'
function fresh(){return {a:{last:9,seen:[],done:[],marks:[],pass:[],won:[],note:{},step:{},pos:{},big:false},b:{last:1,notes:{},done:{},saved:{},size:0,compact:false},bpos:{},recent:[],lastTrail:0}}
let db=fresh(),safe=true,fromOld=false
const done=k=>k[0]==='a'?db.a.done.includes(byId[k].i):!!db.b.done[byId[k].i]
const star=k=>k[0]==='a'?db.a.marks.includes(byId[k].i):!!db.b.saved[byId[k].i]
const note=k=>(k[0]==='a'?db.a.note:db.b.notes)[byId[k].i]||''
const count=fn=>papers.filter(fn).length
const has=k=>Object.prototype.hasOwnProperty.call(byId,k)
function flag(id,prop,value){
  const i=byId[id].i
  if(id[0]==='a'){const a=db.a[prop];if(value&&!a.includes(i))a.push(i);else if(!value&&a.includes(i))a.splice(a.indexOf(i),1)}
  else db.b[prop==='marks'?'saved':'done'][i]=!!value
}
function sync(source){
 for(let [fn,prop] of [[star,'marks'],[done,'done']]){
   const v=source==='a'?fn('a8'):source==='b'?fn('b1'):fn('a8')||fn('b1')
   for(let k of ['a8','b1'])flag(k,prop,v)
 }
}
function merge(incoming,start=false){
 const {a,b}=incoming
 if(!a&&!b)throw Error()
 if(a){
  for(let k of ['done','seen','pass','marks','won'])db.a[k]=[...new Set([...db.a[k],...ranges(a[k],k==='won'?0:1,k==='won'?5:30)])]
  if(Number.isInteger(a.last)&&has('a'+a.last))db.a.last=a.last
  if(start)db.a.big=!!a.big
 }
 if(b){
  if(Number.isInteger(b.last)&&has('b'+b.last))db.b.last=b.last
  if(start&&[0,1,2].includes(b.size))db.b.size=b.size
 }
 for(let {id,v,i} of items){
  if(v==='b'&&b){
   if(b.done?.[i]===true)flag(id,'done',true)
   if(b.saved?.[i]===true)flag(id,'marks',true)
  }
  const tx=v==='a'?a?.note?.[i]:b?.notes?.[i]
  if(typeof tx==='string'&&tx.trim()){
   let prev=note(id)
   if(!prev||!prev.split('\n\n—— 合并的笔记 ——\n\n').includes(tx)&&prev!==tx){
    const map=v==='a'?db.a.note:db.b.notes
    map[i]=prev?prev+'\n\n—— 合并的笔记 ——\n\n'+tx:tx
   }
  }
  let pos=v==='a'?a?.pos?.[i]:incoming.bpos?.[i],m=v==='a'?db.a.pos:db.bpos
  if(Number.isFinite(pos)&&pos>=0&&m[i]==null)m[i]=Math.min(pos,200000)
  if(v==='a'&&Number.isInteger(a?.step?.[i])&&a.step[i]>=0&&a.step[i]<6&&db.a.step[i]==null)db.a.step[i]=a.step[i]
 }
 const recent=Array.isArray(incoming.recent)?incoming.recent.filter(k=>typeof k==='string'&&has(k)):[]
 if(!recent.length&&a)recent.push(...ranges(a.seen,1,30).map(n=>'a'+n))
 if(!recent.length&&b&&!a&&b.last)recent.push('b'+db.b.last)
 db.recent=[...new Set([...db.recent,...recent])]
 if(start&&Number.isInteger(incoming.lastTrail)&&incoming.lastTrail>=0&&incoming.lastTrail<=trails.length)db.lastTrail=incoming.lastTrail
 sync()
}
function persist(){
 try{localStorage.setItem(dbKey,JSON.stringify(db));safe=true}catch{safe=false}
 document.body.classList.toggle('unsafe',!safe)
 if($('counter')){$('counter').textContent=count(done)+' / 37';$('ring').style.setProperty('--part',count(done)/37*100+'%')}
 return safe
}
try{
 const own=JSON.parse(localStorage.getItem(dbKey)||'null')
 if(own)merge(own,true)
 else {
  const a=JSON.parse(localStorage.getItem('phybook:2026:cn:1')||'null')
  const b=JSON.parse(localStorage.getItem('wm-reader-icml-27-v1')||'null')
  if(a||b){merge({a,b},true);fromOld=true;if(b&&(b.last>1||Object.keys(b.notes||{}).length))db.recent=[...new Set(['b'+db.b.last,...db.recent])]}
 }
 persist()
}catch{safe=false}
function transfer(s){
 s=s.trim().replaceAll('\r','')
 if(s.startsWith('# 世界模型研读室 · 阅读记录')){
   let b=fresh().b,k=0
   for(let x of s.split(/\n## (?=0[1-8] )/).slice(1)){
     let m=x.match(/^0([1-8]) [^\n]+\n+(已读完|未标记读完)( · 已收藏)?\n+\[原文\]\([^\n]+\)\n*([\s\S]*)$/)
     if(!m)continue
     k++;b.done[m[1]]=m[2]==='已读完';b.saved[m[1]]=!!m[3];b.notes[m[1]]=m[4].trim()
   }
   if(k!==8)throw Error()
   delete b.last;return {b}
 }
 if(s.startsWith('# 物理智能研读笔记')){
   const a=fresh().a
   if(!/^已读　/m.test(s))throw Error()
   for(const [prop,label] of [['done','已读'],['pass','自测通过'],['marks','收藏']]){
    const l=s.split('\n').find(t=>t.startsWith(label+'　'))
    a[prop]=(l?.match(/\d+/g)||[]).map(Number)
   }
   a.last=Number(s.match(/当前读到 (\d+)/)?.[1])||9
   for(let m of s.matchAll(/^## (\d{2})　[^\n]+\n\n[\s\S]*?\n\n我的判断　([\s\S]*?)\n\n\[核对原作\]/gm))if(m[2].trim()!=='未填写')a.note[+m[1]]=m[2].trim()
   return {a}
 }
 const obj=JSON.parse(s)
 if(obj.book===format&&obj.a&&obj.b)return obj
 if(obj.book==='物理智能研读室'&&Array.isArray(obj.done)&&Array.isArray(obj.marks))return {a:obj}
 throw Error()
}
function download(name,body){
 const a=document.createElement('a')
 a.download=name;a.href=URL.createObjectURL(new Blob([body],{type:name.endsWith('json')?'application/json':'text/markdown;charset=utf-8'}))
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function records(){
 return ['# 物理智能研读室 · 合订笔记','已读 '+count(done)+' / 37　收藏 '+count(star)+' 篇',...items.filter(p=>note(p.id).trim()||star(p.id)||done(p.id)).map(p=>[
  '## '+label(p.id)+'　'+p.name+' · '+p.q,[done(p.id)?'已读':'未读',star(p.id)?'已收藏':''].filter(Boolean).join(' · '),note(p.id),'[原文]('+p.source+')'
 ].filter(Boolean).join('\n\n'))].join('\n\n')
}

