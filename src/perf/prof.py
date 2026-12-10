#!/usr/bin/env python3
"""화면별 그리는 시간(ms) 재기: python3 prof.py <저장소 폴더> [json 저장 경로]. 큰 시험 자료(학급 600 · 강사 400)로 화면마다 7번 그려 가운데값."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
ROOT=os.path.abspath(sys.argv[1]); HERE=os.path.dirname(os.path.abspath(__file__))
SETUP=open(ROOT+'/src/check.py',encoding='utf-8').read().split('SETUP = r"""')[1].split('"""')[0]
DATA=open(HERE+'/data.js',encoding='utf-8').read(); DATA=DATA[DATA.index('(sc)=>'):]
PROF=r"""(o)=>{ Object.keys(S.ui).forEach(k=>{ if(!['role','view'].includes(k)) delete S.ui[k]; }); Object.assign(S.ui,o.ui||{}); S.ui.role=o.role; S.ui.view=o.view; if(o.pre) (0,eval)(o.pre); render(); render();
  const T=[]; for(let i=0;i<7;i++){ const a=performance.now(); render(); document.body.offsetHeight; T.push(performance.now()-a); } T.sort((a,b)=>a-b);
  const app=document.getElementById('app'); return {ms:+T[3].toFixed(1),kb:Math.round(app.innerHTML.length/1024),nodes:app.querySelectorAll('*').length}; }"""
VIEWS=[('운영현황',{'role':'admin','view':'board'}),('운영현황 · 학급 상세 열림',{'role':'admin','view':'board','ui':{'drawer':'r1'}}),('검토 · 매칭',{'role':'admin','view':'match'}),('강사 면접',{'role':'admin','view':'iv'}),('접속 승인',{'role':'admin','view':'joinadm'}),('문의 · 요청',{'role':'admin','view':'inq'}),('현황 내려받기',{'role':'admin','view':'export'}),
  ('기준정보 · 차수',{'role':'admin','view':'setup','ui':{'setTab':'cycle'}}),('기준정보 · 공휴일',{'role':'admin','view':'setup','ui':{'setTab':'hol'}}),('기준정보 · 프로그램',{'role':'admin','view':'setup','ui':{'setTab':'prog'}}),('기준정보 · 인력 명단',{'role':'admin','view':'setup','ui':{'setTab':'inst'}}),('기준정보 · 강사 평가',{'role':'admin','view':'setup','ui':{'setTab':'eval'}}),('기준정보 · 운영 담당자',{'role':'admin','view':'setup','ui':{'setTab':'ops'}}),
  ('기관 담당자 화면',{'role':'school','view':'school','ui':{'school':'시험1초등학교'}}),('강사 화면 · 수업 찾기',{'role':'teacher','view':'teacher','ui':{'teacher':'t6','tAuth':'t6'}}),('강사 화면 · 내 신청',{'role':'teacher','view':'tmine','ui':{'teacher':'t1','tAuth':'t1'}})]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1300,'height':900})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    async def rt(route):
      if route.request.url.startswith('file:'): await route.continue_()
      else: await route.fulfill(body='', content_type='application/javascript')
    await pg.route('**/*', rt)
    await pg.goto('file://'+ROOT+'/app.html?admin'); await pg.wait_for_timeout(1500)
    await pg.add_script_tag(path=ROOT+'/plan_engine.js'); await pg.evaluate(SETUP); await pg.evaluate(DATA,{'P':40,'T':400,'SC':120,'R':600})
    out={}
    for name,o in VIEWS:
      r=await pg.evaluate(PROF,o); out[name]=r; print(f"{name:26s} {r['ms']:7.1f}ms   html {r['kb']:5d}KB  nodes {r['nodes']:6d}")
    if len(sys.argv)>2: json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False)
    if errs: print(errs[:3])
    await b.close()
asyncio.run(main())
