# 시험 2: 관리자 신청자 화면 — 시간을 고른 사람의 이력서 보기 · 등록 확인 · 보완 요청, 예전 화면 자료로 저장할 때 면접 시간이 지켜지는지
# 자료는 진짜 서버 함수(ivPool · ivPoolAct · ivApply)로 만듦 → 서버가 실제로 남기는 기록 모양 그대로
import asyncio, json, sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *

PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
def info(name, phone, **kw):
    cv = dict(univ='호서대학교', role=['주강사'], aff='프리랜서', job='전문강사', degree='학사 졸업', main='창의과학', add=[], subj={'창의과학': ['코딩']}, etc='', rg1='충청남도', rg2='천안시',
              addr='서북구 불당동', area=['충청남도 천안시'], car='보유', birth='1990-01-01', edu=[dict(p='2009.03. ~ 2013.02.', s='호서대학교', m='컴퓨터공학과')],
              career=[dict(p='2025.03. ~ 2025.12.', s='천안초등학교', m='방과후 강사')] * 3, noCareer=False, cert=[], noCert=True, intro='안녕하세요', cdesc='경력입니다')
    cv.update(kw)
    return dict(name=name, phone=phone, agree=True, pin='123456', cv=cv, otherIv={'has': False}, email=name + '@example.com', years='2', photo=PX, sign=PX)

SEEDJS = """(X)=>{ const S0=window.__SRV, out={};
  const reg=(k,i)=>{ const r=S0.ivPool(i); out[k]=r.app.id; return r.app.id; };
  const pick=(i,id,slot)=>S0.ivPoolAct(i.name,i.phone,i.pin,id,'apply',{rid:X.rid,slot});
  pick(X.A,reg('A',X.A),X.day+' 10:00');                       /* A 홍길동: 등록 → 바로 시간 고름 */
  reg('B',X.B);                                                /* B 김하늘: 등록만 */
  out.C=S0.ivApply({rid:X.rid,name:'박서준',phone:'010-3333-0003',agree:true,pin:'123456',region:'충청남도 아산시',field:'체육',years:'1',mode:'slot',slot:X.day+' 10:30'}).app.id;   /* C: 예전 신청서(이력서 없음) */
  reg('D',X.D); out.D2=S0.ivApply({rid:X.rid,name:X.D.name,phone:X.D.phone,agree:true,pin:'654321',region:'충청남도 천안시',field:'창의과학',years:'2',mode:'slot',slot:X.day+' 11:00'}).app.id;   /* D 이하은: 등록 + 예전 신청서로 따로 신청 */
  reg('E',X.E);                                                /* E 최가람: 등록만(나중에 시간 고름) */
  return out; }"""
ROWS = "()=>[...document.querySelectorAll('tbody tr:not(.cmprow)')].map(tr=>tr.innerText.replace(/\\s+/g,' ').slice(0,150))"
FLOW = "()=>[...document.querySelectorAll('.ivstg .stg-b')].map(b=>b.innerText.replace(/\\s+/g,' ').slice(0,26)).concat([...document.querySelectorAll('.ivtool .ivp')].map(b=>b.innerText.trim()))"

async def scenario(p, srv, label):
    print('\n==========', label, '==========')
    log = []
    b, ctx = await new_ctx(p, srv)
    await seed(ctx, [round_rec()])
    sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
    X = dict(rid='ivr-t1', day=day(7), A=info('홍길동', '010-1111-0001'), B=info('김하늘', '010-2222-0002'), D=info('이하은', '010-4444-0004'), E=info('최가람', '010-5555-0005', noCert=False, cert=[dict(d='2021.03.01', n='정보처리기사', o='한국산업인력공단')]))
    try:
        ids = await sp.evaluate(SEEDJS, X)
    except Exception as e:
        print('seed failed:', str(e)[:300]); await b.close(); return
    print('ids', ids, '| server', await sp.evaluate("()=>window.__SRV.__ver"))
    adm = await admin_page(ctx, log)
    await adm.wait_for_timeout(600)
    print('pipeline:', await adm.evaluate(FLOW))
    print('view', await adm.evaluate("()=>S.ui.ivF"), '① rows:'); [print('   ', r) for r in await adm.evaluate(ROWS)]
    # 이 회차 신청자 전체
    await adm.evaluate("()=>{ S.ui.ivF=''; render(); }"); await adm.wait_for_timeout(200)
    print('회차 신청자 전체:'); [print('   ', r) for r in await adm.evaluate(ROWS)]
    # A(홍길동) 줄 펼치기 → 이력서
    await adm.click(f'[data-act="ivropen"][data-v="{ids["A"]}"]'); await adm.wait_for_timeout(700)
    print('A detail:', await adm.evaluate("()=>{ const d=document.querySelector('.cmprow'); return d?[[...d.querySelectorAll('button')].map(b=>b.textContent+(b.disabled?'(꺼짐)':'')), !!d.querySelector('.ivqcv'), (d.querySelector('.ivqcv-na')||{}).textContent, !!d.querySelector('.ivqcv-ph img'), d.querySelector('.ivqcv-ok').innerText.slice(0,60)]:'(없음)'; }"))
    await adm.screenshot(path=SHOTS + f'/f2_{label}_A.png', full_page=True)
    # C(박서준) · D2(이하은의 예전 신청) 펼치기
    await adm.click(f'[data-act="ivropen"][data-v="{ids["C"]}"]'); await adm.wait_for_timeout(300)
    print('C detail:', await adm.evaluate("()=>document.querySelector('.cmprow').innerText.replace(/\\s+/g,' ').slice(0,170)"))
    await adm.click(f'[data-act="ivropen"][data-v="{ids["D2"]}"]'); await adm.wait_for_timeout(500)
    print('D2 detail → resume of pool record:', await adm.evaluate("()=>{ const d=document.querySelector('.cmprow'); return [!!d.querySelector('.ivqcv'), [...d.querySelectorAll('button')].map(b=>b.textContent)]; }"))
    # --- E가 그사이 시간을 고름(관리자 화면은 예전 자료) → 관리자: ① 에서 E 「확인」
    await sp.evaluate("(X)=>window.__SRV.ivPoolAct(X.E.name,X.E.phone,X.E.pin,X.id,'apply',{rid:X.rid,slot:X.day+' 13:00'})", dict(E=X['E'], id=ids['E'], rid='ivr-t1', day=day(7)))
    await adm.evaluate("()=>{ S.ui.ivF='p1'; S.ui.ivROpen=''; render(); }"); await adm.wait_for_timeout(200)
    print('① (admin stale: E still 면접 대기로 보임):'); [print('   ', r) for r in await adm.evaluate(ROWS)]
    await adm.evaluate("()=>{ window.__CALLS.length=0; }")
    await adm.click(f'[data-act="ivqchk"][data-v="{ids["E"]}"]'); await adm.wait_for_timeout(700)
    D = {o['id']: o for o in await db(adm)}; e = D[ids['E']]
    print('E after stale 등록 확인 → server:', {k: e.get(k) for k in ['mode', 'status', 'rid', 'slot']}, '| chk', bool(e.get('chk')), '| calls', await adm.evaluate("()=>window.__CALLS"))
    print('   admin local copy now:', await adm.evaluate("(id)=>{ const o=ivFind(id); return [o.mode,o.status,o.slot,!!o.chk]; }", ids['E']))
    # --- A 등록 확인(회차 목록의 이력서에서)
    await adm.evaluate("()=>{ S.ui.ivF=''; render(); }"); await adm.wait_for_timeout(200)
    await adm.click(f'[data-act="ivropen"][data-v="{ids["A"]}"]'); await adm.wait_for_timeout(400)
    await adm.evaluate("()=>{ window.__CALLS.length=0; }")
    await adm.click(f'.cmprow [data-act="ivqchk"][data-v="{ids["A"]}"]'); await adm.wait_for_timeout(700)
    D = {o['id']: o for o in await db(adm)}; a = D[ids['A']]
    print('A after 등록 확인 → server:', {k: a.get(k) for k in ['mode', 'status', 'rid', 'slot']}, '| chk', a.get('chk'), '| calls', await adm.evaluate("()=>window.__CALLS"))
    print('pipeline:', await adm.evaluate(FLOW))
    # --- A 보완 요청(시간 고른 사람)
    can = await adm.evaluate(f"()=>{{ const b=document.querySelector('.cmprow [data-act=\"ivqsupo\"]'); return b?!b.disabled:null; }}")
    print('A 보완 요청 버튼 쓸 수 있음:', can)
    if can:
        await adm.click('.cmprow [data-act="ivqsupo"]'); await adm.wait_for_timeout(300)
        await adm.check('[data-ivqsupk="info"]'); await adm.fill('#ivq-supwhy', '직업 칸을 정확히 적어 주세요.'); await adm.wait_for_timeout(100)
        await adm.click('[data-act="ivqsupgo"]'); await adm.wait_for_timeout(800)
        D = {o['id']: o for o in await db(adm)}; a = D[ids['A']]
        print('A after 보완 요청 → server: sup', a.get('sup'), '| chk', a.get('chk'), '| status/slot', a.get('status'), a.get('slot'), '| ssent', bool(a.get('ssent')), '| SMS', await adm.evaluate("()=>SENT"))
        # 강사 화면: 신청 확인 → 보완 안내 → 고치기 → 저장
        tp = await teacher_page(ctx, log); await tp.wait_for_timeout(500)
        await tp.evaluate("()=>{ S.ui.ivLookOpen=true; render(); }"); await tp.wait_for_timeout(200)
        await tp.fill('#ivl-name', '홍길동'); await tp.fill('#ivl-phone', '010-1111-0001'); await tp.fill('#ivl-pin', '123456'); await tp.click('[data-act="ivlook"]'); await tp.wait_for_timeout(700)
        print('teacher card:', await tp.evaluate("()=>[...document.querySelectorAll('.ivtc')].map(e=>e.innerText.replace(/\\s+/g,' ').slice(0,260))"))
        await tp.click('.ivqsupb [data-act="ivqedit"]'); await tp.wait_for_timeout(500)
        print('edit form:', await tp.evaluate("()=>[document.querySelector('.ivq h3').textContent, document.querySelector('[data-ivq=job]').value, (document.querySelector('#ivq-needbox b')||{}).textContent, [...document.querySelectorAll('.ivqsupc')].map(e=>e.textContent)]"))
        await tp.fill('[data-ivq="job"]', '방과후 전문강사'); await tp.wait_for_timeout(100)
        await tp.evaluate("()=>{ window.__CALLS.length=0; window.__T=[]; const t0=toast; toast=function(m){ window.__T.push(String(m)); return t0.apply(this,arguments); }; }")
        await tp.click('[data-act="ivqsave"]'); await tp.wait_for_timeout(900)
        print('   save → calls', await tp.evaluate('()=>window.__CALLS'), '| toasts', await tp.evaluate('()=>window.__T'))
        D = {o['id']: o for o in await db(adm)}; a = D[ids['A']]
        print('A after 강사 보완 저장 → server: job', a['cv'].get('job'), '| sup.doneAt', (a.get('sup') or {}).get('doneAt'), '| status/slot', a.get('status'), a.get('slot'), '| photo kept', bool(a['cv'].get('photoId')))
        print('teacher card:', await tp.evaluate("()=>[...document.querySelectorAll('.ivtc')].map(e=>e.innerText.replace(/\\s+/g,' ').slice(0,200))"))
        await tp.screenshot(path=SHOTS + f'/f2_{label}_teacher.png', full_page=True)
        # 관리자: 예전 자료인 채 다른 저장(상태 바꾸기 = 기록 전체 저장) → 강사가 고친 이력서 · 보완 제출이 지켜지는지
        await adm.evaluate("(id)=>{ const x=ivFind(id); ivPut([{...x,memo:'시험'}]); }", ids['A']); await adm.wait_for_timeout(600)
        D = {o['id']: o for o in await db(adm)}; a = D[ids['A']]
        print('A after stale full save → server: job', a['cv'].get('job'), '| sup.doneAt', (a.get('sup') or {}).get('doneAt'), '| memo', a.get('memo'))
        await adm.click('[data-act="ivreload"]') if await adm.query_selector('[data-act="ivreload"]') else await adm.evaluate("()=>{ S.ivDB={list:S.ivDB.list,loaded:false}; ivLoad(true); }")
        await adm.wait_for_timeout(700); await adm.evaluate("()=>{ S.ui.ivF='p1'; render(); }"); await adm.wait_for_timeout(200)
        print('① after reload:'); [print('   ', r) for r in await adm.evaluate(ROWS)]
    # --- 예전 화면(기록 전체 저장)으로 예전 「면접 대기」 자료를 보낼 때: B가 시간을 고른 뒤 예전 자료 + chk 저장
    stale = D[ids['B']] if False else [o for o in await db(adm) if o['id'] == ids['B']][0]
    await sp.evaluate("(X)=>window.__SRV.ivPoolAct(X.B.name,X.B.phone,X.B.pin,X.id,'apply',{rid:X.rid,slot:X.day+' 14:00'})", dict(B=X['B'], id=ids['B'], rid='ivr-t1', day=day(7)))
    stale['chk'] = {'at': '2026-12-10 10:00', 'by': '예전화면'}
    r = await sp.evaluate("(o)=>window.__SRV.adminIvPut('k',[o])", stale)
    bnow = [o for o in await db(adm) if o['id'] == ids['B']][0]
    print('old-style full save of stale pool copy → server B:', {k: bnow.get(k) for k in ['mode', 'status', 'rid', 'slot']}, '| chk', bool(bnow.get('chk')), '| moved', r.get('moved'))
    print('server log tail:', (await sp.evaluate("()=>window.__SRV.__log"))[-4:])
    print('LOG', [l for l in log if not l.startswith('dialog')][:5], '| dialogs', len([l for l in log if l.startswith('dialog')]))
    await b.close()

async def main():
    async with async_playwright() as p:
        which = sys.argv[1] if len(sys.argv) > 1 else 'new'
        if which in ('new', 'both'): await scenario(p, SRV_NEW, 'new')
        if which in ('old', 'both'): await scenario(p, SRV_OLD, 'old')

if __name__ == '__main__':
    asyncio.run(main())
