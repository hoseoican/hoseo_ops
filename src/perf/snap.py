#!/usr/bin/env python3
"""화면 동일성 검사: 빌드한 app.html 을 열어 정해 둔 상태(화면) + 버튼 눌러 보기 결과의 HTML 을 저장한다.
   고치기 전/후 빌드로 각각 돌린 뒤 cmp.py 로 비교한다. 시간 · 난수를 고정해 같은 빌드는 항상 같은 결과가 나온다.
   python3 snap.py <저장소 폴더(app.html 이 있는 곳)> <결과 폴더> [states|crawl|all] [big|mid]"""
import asyncio, datetime, hashlib, json, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.abspath(sys.argv[1]); OUT = sys.argv[2]; MODE = sys.argv[3] if len(sys.argv) > 3 else 'all'; ONLY = sys.argv[4] if len(sys.argv) > 4 else ''
HERE = os.path.dirname(os.path.abspath(__file__))
SETUP = open(ROOT + '/src/check.py', encoding='utf-8').read().split('SETUP = r"""')[1].split('"""')[0]
DATA = open(HERE + '/data.js', encoding='utf-8').read()
DATA = DATA[DATA.index('(sc)=>'):]
SCALE = {'big': {'P': 40, 'T': 400, 'SC': 120, 'R': 600}, 'mid': {'P': 12, 'T': 45, 'SC': 14, 'R': 70}}
INIT = r"""(()=>{ let s=1; window.__seed=v=>{ s=v; }; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; };
  window.confirm=()=>true; window.alert=()=>{}; window.prompt=()=>null; window.open=()=>null; window.print=()=>{};
  document.addEventListener('click',e=>{ const a=e.target&&e.target.closest&&e.target.closest('a[href]'); if(a) e.preventDefault(); },true);
  window.__yield=()=>new Promise(r=>{ const c=new MessageChannel(); c.port1.onmessage=()=>r(); c.port2.postMessage(0); }); })()"""
PREP = r"""()=>{ run=function(){ return new Promise(()=>{}); }; window.__S0=JSON.stringify({...S,ui:undefined}); return true; }"""
APPLY = r"""(o)=>{ S=JSON.parse(window.__S0); MY_ORG='호서대학교'; S.ui=Object.assign(o.role==='admin'?{role:'admin',view:o.view,st:'',q:'',region:'',probOnly:false,sel:'',showWait:false,onlyApps:false,condEdit:'',scope:''}:{role:o.role,view:o.view},o.ui||{}); if(o.pre) (0,eval)(o.pre); window.__seed(1); render(); return true; }"""
CAP = r"""()=>{ const g=id=>{ const e=document.getElementById(id); return e?e.innerHTML:''; }, t=document.querySelector('.toast');
  const vals=[...document.querySelectorAll('#app input,#app select,#app textarea,#layer input,#layer select,#layer textarea')].map(e=>e.type==='checkbox'||e.type==='radio'?(e.checked?'1':'0'):e.type==='file'?'':String(e.value)).join('\u0001');
  return ['tabs','app','layer','seasonLbl','saveState','admWho'].map(k=>'<!--#'+k+'-->'+g(k)).join('\n')+'\n<!--toast-->'+(t?t.textContent:'')+'\n<!--vals-->'+vals+'\n<!--ui-->'+(()=>{ try{ return JSON.stringify(S&&S.ui,(k,v)=>v instanceof Set?[...v]:(v&&typeof v==='object'&&!Array.isArray(v))?Object.keys(v).sort().reduce((m,x)=>{ m[x]=v[x]; return m; },{}):v); }catch(e){ return 'ui?'; } })(); }"""
LIST = r"""()=>{ const seen={}, out=[]; document.querySelectorAll('#tabs [data-act], #app [data-act], #layer [data-act]').forEach((el,i)=>{ const a=el.dataset.act; seen[a]=(seen[a]||0)+1; if(seen[a]<=2) out.push([i,a,el.tagName,JSON.stringify(el.dataset).slice(0,120)]); }); return out; }"""
CLICK = r"""async(i)=>{ const el=document.querySelectorAll('#tabs [data-act], #app [data-act], #layer [data-act]')[i]; if(!el) return 'gone'; window.__seed(7);
  try{ el.click(); }catch(e){ return 'throw '+String(e&&e.message||e).slice(0,160); } await window.__yield(); await window.__yield(); return 'ok'; }"""

A = lambda v, ui=None, pre='': {'role': 'admin', 'view': v, 'ui': ui or {}, 'pre': pre}
def states(scale):
    L = []
    def add(name, o): L.append((name, o))
    views = ['dev', 'board', 'joinadm', 'iv', 'match', 'kit', 'inq', 'cons', 'export', 'stats']
    tabs = ['cycle', 'univ', 'prog', 'plan', 'hol', 'inst', 'eval', 'ops', 'form', 'acc', 'ext', 'links', 'all']
    for v in views: add('adm-' + v, A(v))
    for t in tabs: add('set-' + t, A('setup', {'setTab': t}))
    # 운영현황 변형
    for bv in ['class', 'school', 'rec']: add('board-bview-' + bv, A('board', {'bview': bv}))
    for sc in ['sch', 'out']: add('board-scope-' + sc, A('board', {'scope': sc}))
    for rid in ['r1', 'r4', 'r7', 'r10', 'r15', 'r21']: add('board-drawer-' + rid, A('board', {'drawer': rid}))
    add('board-q', A('board', {'q': '시험1'})); add('board-st', A('board', {'st': 'final'}))
    for rid in ['r2', 'r4']: add('match-drawer-' + rid, A('match', {'drawer': rid}))
    # 강사 면접
    for t in ['apps', 'judge', 'round', 'form', 'score']: add('iv-tab-' + t, A('iv', {'ivTab': t}))
    for f in ['p1', 'p2', 'psup', 'pall', 'pcancel', 'need', 'sent', 'ok', 'done', 'res', 'cancel', '']: add('iv-f-' + (f or 'all'), A('iv', {'ivTab': 'apps', 'ivF': f}))
    add('iv-open-pool', A('iv', {'ivTab': 'apps', 'ivF': 'pall', 'ivqOpen': 'iva1'})); add('iv-open-round', A('iv', {'ivTab': 'apps', 'ivF': '', 'ivROpen': 'ivr0'}))
    add('iv-sel', A('iv', {'ivTab': 'apps', 'ivF': 'pall', 'ivqSel': {'iva1': True, 'iva2': True, 'iva4': True}}))
    for t in ['kits', 'quote', 'budget']: add('kit-' + t, A('kit', {'kitTab': t}))
    # 사업 · 타대학 관리자 변형
    for b in ['vac', 'rural']:
        for v in ['board', 'match', 'iv', 'inq', 'export']: add(f'biz-{b}-{v}', A(v, {}, f"S.biz='{b}'; S.rows.forEach(r=>{{ r.biz='{b}'; }});"))
        for t in ['cycle', 'prog', 'inst', 'eval', 'ops', 'all']: add(f'biz-{b}-set-{t}', A('setup', {'setTab': t}, f"S.biz='{b}'; S.rows.forEach(r=>{{ r.biz='{b}'; }});"))
    for v in ['board', 'match', 'iv', 'inq', 'cons', 'dev', 'kit']: add('org-' + v, A(v, {}, "S.adminOrg='상명대학교'; MY_ORG='상명대학교'; S.isMaster=false; S.orgTabs={def:{inq:true,iv:true,setup:true,board:true,joinadm:true,match:true,export:true,stats:true,dev:true,kit:true,docs:true,cons:true},orgs:{}};"))
    for t in ['cycle', 'prog', 'inst', 'eval', 'all']: add('org-set-' + t, A('setup', {'setTab': t}, "S.adminOrg='상명대학교'; MY_ORG='상명대학교'; S.isMaster=false; S.orgTabs={def:{inq:true,iv:true,setup:true,board:true,joinadm:true,match:true,export:true,stats:true,dev:true,kit:true,docs:true,cons:true},orgs:{}};"))
    add('master-set-all', A('setup', {'setTab': 'all'}, "S.isMaster=true; S.admins=[{id:'a1',name:'김담당',biz:'anchor',pos:'팀장',phone:'041-423-2429'},{id:'a2',name:'김상명',org:'상명대학교',biz:'anchor'}]; S.bizList=[{k:'anchor',name:'앵커늘봄'},{k:'vac',name:'초등방과후(방학집중형)'},{k:'rural',name:'초등방과후(소외지역형)'}];"))
    add('master-set-acc', A('setup', {'setTab': 'acc'}, "S.isMaster=true; S.admins=[{id:'a1',name:'김담당',biz:'anchor',pos:'팀장',phone:'041-423-2429'}];"))
    # 기관 · 강사 · 접속 신청
    for s in ['시험1초등학교', '시험2초등학교', '시험10지역아동센터' if scale != 'small' else '시험지역아동센터', '시험5초등학교']:
        add('school-' + s, {'role': 'school', 'view': 'school', 'ui': {'school': s}}); add('school-full-' + s, {'role': 'school', 'view': 'school', 'ui': {'school': s, 'schFull': True}})
    for t in ['t1', 't2', 't6', 't9']:
        add('teacher-' + t, {'role': 'teacher', 'view': 'teacher', 'ui': {'teacher': t, 'tAuth': t}}); add('tmine-' + t, {'role': 'teacher', 'view': 'tmine', 'ui': {'teacher': t, 'tAuth': t}})
    add('teacher-gate', {'role': 'teacher', 'view': 'teacher', 'ui': {}}); add('teacher-iv', {'role': 'teacher', 'view': 'tiv', 'ui': {}})
    add('join', {'role': 'join', 'view': 'join', 'ui': {}}); add('join-out', {'role': 'join', 'view': 'join', 'ui': {'jType': 'out'}})
    return L

async def boot(p, scale):
    b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': 1300, 'height': 900}); pg = await ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    async def rt(route):
        if route.request.url.startswith('file:'): await route.continue_()
        else: await route.fulfill(body='', content_type='application/javascript')
    await pg.route('**/*', rt)
    await pg.add_init_script(INIT)
    await pg.clock.install(time=datetime.datetime(2026, 12, 10, 1, 0, 0, tzinfo=datetime.timezone.utc))
    await pg.goto('file://' + ROOT + '/app.html?admin'); await pg.clock.run_for(2500)
    await pg.clock.pause_at(datetime.datetime(2026, 12, 10, 1, 0, 10, tzinfo=datetime.timezone.utc))
    await pg.add_script_tag(path=ROOT + '/plan_engine.js')
    await pg.add_script_tag(path=HERE + '/lib/xlsx.full.min.js'); await pg.add_script_tag(path=HERE + '/lib/exceljs.min.js')   # 엑셀 기능을 미리 넣어 둠(없으면 버튼이 「불러오는 중」에서 멈춤)
    await pg.evaluate(SETUP)
    if scale != 'small': await pg.evaluate(DATA, SCALE[scale])
    await pg.evaluate(PREP)
    return b, pg, errs

async def run_states(p, scale, idx):
    b, pg, errs = await boot(p, scale); os.makedirs(f'{OUT}/{scale}', exist_ok=True)
    for name, o in states(scale):
        n0 = len(errs)
        try: await pg.evaluate(APPLY, o); h = await pg.evaluate(CAP)
        except Exception as e: h = 'EXC ' + str(e)[:400]
        if len(errs) > n0: h += '\n<!--pageerror-->' + errs[-1]
        open(f'{OUT}/{scale}/{name}.html', 'w', encoding='utf-8').write(h)
        idx[f'{scale}/{name}'] = hashlib.sha1(h.encode()).hexdigest()
    await b.close()

HASH = r"""(s)=>{ let h1=0xdeadbeef^7, h2=0x41c6ce57^7; for(let i=0,ch;i<s.length;i++){ ch=s.charCodeAt(i); h1=Math.imul(h1^ch,2654435761); h2=Math.imul(h2^ch,1597334677); }
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909); h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909); return (4294967296*(2097151&h2)+(h1>>>0)).toString(36)+':'+s.length; }"""
STEP = "async([o,path])=>{ (" + APPLY + ")(o); let r=''; for(const i of path){ r=await (" + CLICK + ")(i); } const NL=String.fromCharCode(10), h=(" + CAP + ")().replace(new RegExp(NL+'<!--toast-->[^'+NL+']*'),''); return r+' '+(" + HASH + ")(h)+NL+JSON.stringify((" + LIST + ")())" + (" +NL+h" if os.environ.get('DUMP') else "") + "; }"
async def run_crawl(p, scale, idx):
    """상태마다 보이는 버튼(data-act)을 하나씩 눌러 본 뒤의 화면을 기록하고, 그 결과 화면에 새로 생긴 버튼도 한 번 더 눌러 봄(2단계).
       같은 동작 이름은 전체에서 2번까지만"""
    b, pg, errs = await boot(p, scale); n = 0; used = {}
    async def step(o, path, key):
        nonlocal b, pg, errs, n
        try:
            t0 = asyncio.get_event_loop().time(); out = await asyncio.wait_for(pg.evaluate(STEP, [o, path]), 20); dt = asyncio.get_event_loop().time() - t0
            if dt > 2.0: print(f'  slow {dt:.1f}s {key}', flush=True)
            parts = out.split('\n', 2); idx[key] = parts[0]
            if os.environ.get('DUMP') and os.environ['DUMP'] in key: open(f"{OUT}/dump_{key.replace('/', '_').replace(':', '_')}.html", 'w', encoding='utf-8').write(parts[2] if len(parts) > 2 else '')
            n += 1
            if n % 100 == 0: print('…', n, key, flush=True)
            return json.loads(parts[1])
        except Exception as e:
            idx[key] = 'EXC ' + type(e).__name__ + ' ' + str(e)[:120]; print('  EXC', key, type(e).__name__, str(e)[:80].replace('\n', ' '), flush=True)
            try: alive = await asyncio.wait_for(pg.evaluate("typeof window.__S0==='string'"), 5)
            except Exception: alive = False
            if not alive:
                try: await b.close()
                except Exception: pass
                b, pg, errs = await boot(p, scale)
            return []
    for name, o in states(scale):
        if ONLY and ONLY not in name: continue
        try: await pg.evaluate(APPLY, o); els = await pg.evaluate(LIST)
        except Exception as e: idx[f'crawl/{scale}/{name}'] = 'EXC ' + str(e)[:200]; continue
        for i, act, tag, ds in els:
            if used.get(act, 0) >= 2: continue
            used[act] = used.get(act, 0) + 1
            after = await step(o, [i], f'crawl/{scale}/{name}/{i}:{act}')
            for j, act2, tag2, ds2 in after:
                if used.get(act2, 0) >= 2: continue
                used[act2] = used.get(act2, 0) + 1
                await step(o, [i, j], f'crawl/{scale}/{name}/{i}:{act}/{j}:{act2}')
    await b.close(); return n

async def main():
    os.makedirs(OUT, exist_ok=True); idx = {}
    async with async_playwright() as p:
        if MODE in ('states', 'all'):
            for sc in ['small', 'mid', 'big']: await run_states(p, sc, idx)
        if MODE in ('crawl', 'all'):
            n = await run_crawl(p, 'mid', idx); print('crawl clicks', n)
    old = {}
    f = f'{OUT}/index.json'
    if os.path.exists(f) and MODE != 'all': old = json.load(open(f))
    old.update(idx); json.dump(old, open(f, 'w'), ensure_ascii=False, indent=0)
    print('saved', len(idx), 'entries →', f)
asyncio.run(main())
