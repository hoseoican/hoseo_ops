#!/usr/bin/env python3
"""화면 자동 점검: 만든 app.html 을 브라우저(Playwright)로 열어, 시험용 자료로 모든 메뉴를 한 번씩 그려 보고 오류가 나는 화면을 알려 준다.
   python3 src/check.py        (먼저 python3 src/build.py)
   서버 · 인터넷 없이 돈다(바깥 요청은 모두 빈 응답). 필요: pip install playwright && playwright install chromium
   배포 전에 돌려서 「오류 0」을 확인한다. 화면이 열리는지만 본다(버튼을 눌러 보지는 않음)."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SETUP = r"""()=>{
  S={...base({}),rows:[],contacts:{},instructors:[],plans:[],planCfg:{},inqs:{},ui:{role:'admin',view:'board'}}; save=function(){};
  S.programs=[{key:'p1',name:'시험 뉴스포츠',field:'체육',org:'호서대학교',conds:[],aliases:[]},{key:'p2',name:'시험 과학',field:'창의과학',org:'호서대학교',conds:[],aliases:[]}];
  S.instructors=[{id:'t1',name:'김시험',phone:'01011112222',kind:'주강사',progs:['p1'],fields:['체육'],issues:[]},{id:'t2',name:'이시험',phone:'01033334444',kind:'보조강사',progs:[],fields:[],issues:[]}];
  S.contacts={'시험초등학교':{name:'박담당',mobile:'010-5555-6666',phone:'041-000-0000',email:'a@b.c',consent:'yes',addrDo:'충청남도',addrSi:'아산시',addrRest:'1'}};
  S.schoolLinks=[{school:'시험초등학교',link:'https://example.invalid/?s=abc'}];
  const row=(i,sch,pk,st,inst,out)=>({id:'r'+i,school:sch,region:'아산시',prog:pk,origProg:pk,org:'호서대학교',out:!!out,sc:{room:'늘봄'+i+'반',req:{},count:'16',gk:'3',off:[]},room:'늘봄'+i+'반',expected:16,grade:'3~4학년',apps:inst?[]:['t1'],aApps:[],days:[1],ts:540,te:620,perDay:2,total:8,start:'2027-01-05',end:'2027-01-26',status:st,inst:inst||'',thread:[],season:curSK(),biz:curBiz(),src:{start:'2027-01-05',end:'2027-01-26'},cond:{},verified:{},edited:{},fix:[],flags:[],hist:[]});
  S.rows=[row(1,'시험초등학교','p1','final','t1'),row(2,'시험초등학교','p2','proposed',''),row(3,'시험초등학교','p2','wait',''),row(4,'시험지역아동센터','p1','final','t1',1)];
  S.plans=[{prog:'p1',org:'호서대학교',mode:'own',lessons:[1,2,3,4,5,6].map(i=>({topic:'주제 '+i,acts:'활동'})),meta:{},src:{name:'a.hwp'},at:'2026-12-01 09:00:00',by:'x'}];
  S.inqs={'시험초등학교':[{id:'q1',cat:'sched',rows:['r1'],labels:['늘봄1반 · 시험 뉴스포츠'],text:'문의',coord:'done',want:'1월 13일',orgs:['호서대학교'],st:'new',at:'2026-12-03 10:00:00',by:'박담당',upd:'2026-12-03 10:00:00',seenS:'',msgs:[{who:'school',name:'박담당',text:'문의',at:'2026-12-03 10:00:00'}]}]};
  return true; }"""
DRAW = r"""(o)=>{ try{ Object.keys(S.ui).forEach(k=>{ if(!['role','view'].includes(k)) delete S.ui[k]; }); Object.assign(S.ui,o); if(o.me) S.me=o.me; render();
  const tx=(document.getElementById('app').textContent||'').trim(), n=tx.length; return n>20||/불러오는 중/.test(tx)?'':'화면이 비어 있음'; }catch(e){ return String(e&&e.stack||e).split('\n').slice(0,2).join(' ← '); } }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1300, 'height': 900})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        async def rt(route):
            if route.request.url.startswith('file:'): await route.continue_()
            else: await route.fulfill(body='', content_type='application/javascript')
        await pg.route('**/*', rt)
        await pg.goto('file://' + ROOT + '/app.html?admin'); await pg.wait_for_timeout(1500)
        await pg.add_script_tag(path=ROOT + '/plan_engine.js')
        await pg.evaluate(SETUP)
        admin = await pg.evaluate("routesOf('admin').map(x=>x[0])"); tabs = await pg.evaluate("SET_TABS.map(x=>x[0])")
        jobs = [('관리자 · ' + v, {'role': 'admin', 'view': v}) for v in admin if v not in ('setup', 'docs')]  # docs(강사서류)는 다른 프로그램을 여는 메뉴라 화면이 비어 있음
        jobs += [('관리자 · 기준정보 · ' + t, {'role': 'admin', 'view': 'setup', 'setTab': t}) for t in tabs]
        jobs += [('기관 화면 (요약)', {'role': 'school', 'view': 'school', 'school': '시험초등학교'}), ('기관 화면 (전체)', {'role': 'school', 'view': 'school', 'school': '시험초등학교', 'schFull': True}),
                 ('기관 화면 (학교밖)', {'role': 'school', 'view': 'school', 'school': '시험지역아동센터', 'schFull': True}),
                 ('강사 화면', {'role': 'teacher', 'view': 'teacher', 'teacher': 't1'})]
        bad = []
        for name, o in jobs:
            n0 = len(errs); r = await pg.evaluate(DRAW, o); await pg.wait_for_timeout(60)
            if r or len(errs) > n0: bad.append((name, r or errs[-1]))
        await b.close()
        print(f'점검 {len(jobs)}개 화면 · 오류 {len(bad)}')
        for n, e in bad: print('  ✗', n, '→', e[:260])
        sys.exit(1 if bad else 0)
asyncio.run(main())
