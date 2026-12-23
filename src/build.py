from pathlib import Path
import json, ast, re
base=Path(__file__).resolve().parent
out=base.parent/'books'
def src(n):
    return (base/n).read_text()
def change(s,old,new,n=1):
    assert s.count(old)==n, (old[:60],s.count(old))
    return s.replace(old,new)
def js(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
a=(out/'general.html').read_text()
b=(out/'world-models.html').read_text()
A=json.loads(a.split('id="content" type="application/json">')[1].split('</script>')[0])
B,L=[json.JSONDecoder().raw_decode(b.split('const '+n+'=')[1])[0] for n in ('papers','lessons')]
F=ast.literal_eval(b.split('const further=')[1].split('let group=0')[0])
assert (len(A),len(B),len(F))==(30,8,8)
assert set(x['src'] for x in A)&set(x['links'][0][1] for x in B)=={A[7]['src']}=={B[0]['links'][0][1]}
def words(o):
    return ' '.join(str(q) for q in o).replace('**','')
items=[]
for x in A:
    i=x['n']
    name={7:'V-JEPA 2',8:'LeWM',9:'规划信息量',24:'基准审计',26:'智能体反馈'}.get(i,x['ref'][1])
    items.append(dict(id='a'+str(i),i=i,v='a',name=name,label=x['name'],q=x['q'],what=x['core'],new=x['new'],prior=x['old'],evidence=x['read'],limit=x['limit'],source=x['src'],loc=x['loc'],flow=x['quick'][2:],steps=[u[0] for u in x['steps']],keywords=words([x['tag'],x['ref'][0],x['en'],x['credit'],x['url'],x['title'],x['steps'],x['lab'],x['terms'],x['quick'],x['story'],x['what'],x['quiz'],x['key'],x['access'],x['sample']]),case=x['lab'][2]))
for x,body in zip(B,L):
    i=x['id']
    items.append(dict(id='b'+str(i),i=i,v='b',name=x['name'],label=x['nav'],q=body.splitlines()[0],what=x['gist'],new=x['move'],prior=x['prior'],evidence=x['read'],limit=x['limit'],source=x['links'][0][1],loc=x['where'],flow=[x['cmp'][1],x['cmp'][0],x['cmp'][3]],steps=[u[0] for u in x['steps']],keywords=words([x['en'],x['by'],x['nameCN'],x['title'],x['ask'],body]),case=x['try']))
# Keep diagrams, interactions, and document styling in each reader's own scope.
styles='<style>'+src('inside.css')+'</style>'
head='<script>window.inside=parent.room.initial();'+src('inside.js')+'</script>'
a=change(a,'</head>',styles+head+'</head>')
b=change(b,'</head>',styles+head+'</head>')
a=change(a,"JSON.parse(localStorage.getItem(key)||'{}')","parent.room.get('a')")
a=change(a,"localStorage.setItem(key,JSON.stringify(P))","persist=parent.room.save('a',P)")
a=change(a,"if(!back&&location.hash!==hash){try{history[force?'replaceState':'pushState']({},'',hash)}catch{}}","inside=hash;parent.room.report('a',hash);")
a=change(a,"const s=location.hash.slice(1).split('-');","const s=inside.slice(1).split('-');")
a=change(a,"window.addEventListener('popstate',()=>routeHash());window.addEventListener('pagehide',remember);","window.leaveRoom=remember;window.showRoom=h=>{if($('#enlarge').open)$('#enlarge').close();inside=h;routeHash()};")
a=change(a,"section('rel','沿着问题再读两篇',related(d),'教学对照关系')+","section('rel','沿着问题再读两篇',related(d),'教学对照关系')+parent.room.bridge('a'+d.n)+")
a=change(a,'三十篇论文 · 中文精读','通识卷 · 三十篇论文')
a=change(a,'placeholder="搜问题、模型或编号"','placeholder="在通识卷内搜索"')
a=change(a,'笔记与进度</span>','通识笔记</span>')
a=change(a,"'恢复备份'","'替换通识卷记录'")
b=change(b,"JSON.parse(localStorage.getItem(key)||'{}')","parent.room.get('b')")
b=change(b,"localStorage.setItem(key,JSON.stringify(state))","writable=parent.room.save('b',state)",2)
b=change(b,"const id=location.hash.substr(1)", "const id=inside.substr(1)")
b=change(b,"window.scrollTo(0,0);markScroll()", """parent.room.report('b',inside);window.scrollTo(0,current&&!skim?parent.room.resume(current):0);markScroll()""")
b=change(b,"function switchCompare(a,b){location.hash='compare-'+a+'-'+b}", """function switchCompare(a,b){showRoom('#compare-'+a+'-'+b)}""")
b=change(b,"window.addEventListener('hashchange',route)", """window.leaveRoom=()=>{if(current&&!skim)parent.room.position(current,Math.round(scrollY))};
window.showRoom=h=>{if(inside===h){window.scrollTo(0,0);return}leaveRoom();inside=h;route()};""")
b=change(b,"if(a.hash===location.hash){e.preventDefault();window.scrollTo({top:0,behavior:smooth()})}","e.preventDefault();showRoom(a.getAttribute('href'))")
b=change(b,'<details class="after"><summary>如果把思路用在','$'+'{parent.room.bridge("b"+id)}<details class="after"><summary>如果把思路用在')
b=change(b,'<span>世界模型研读室</span>','<span>世界模型精读卷</span>')
b=change(b,'>笔记<small id="noteCount"', '>本卷笔记<small id="noteCount"')
assert not re.search(r'location.hash|localStorage\.',a+b)
page=src('index.html').replace('__CSS__',src('hub.css')+src('inside.css')).replace('__JS__',src('links.js')+'\n'+src('data.js')+'\n'+src('example.js')+'\n'+src('app.js')).replace('__CATALOG__',js([items,[u[:4] for u in F]])).replace('__BOOKS__',js({'a':a,'b':b}))
dest=base.parent/'docs'/'index.html'
dest.write_text(page)
print(dest,dest.stat().st_size)

