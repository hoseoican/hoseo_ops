# 시험 9: 강사 면접 「전체 회차」 보기 (화면 11.364)
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *
from ft2_admin import info

ok_all = True
def check(label, cond, extra=''):
    global ok_all
    ok_all = ok_all and bool(cond)
    print(('  통과 ' if cond else '  실패 ') + label + (' · ' + str(extra) if extra != '' else ''))

async def main():
    log = []
    D7, D8 = day(7), day(8)
    async with async_playwright() as p:
        b, ctx = await new_ctx(p)
        r1 = round_rec('ivr-t1'); r1['title'] = '2026 강사면접 (상시)'; r1['place'] = '본관 101호'
        r2 = round_rec('ivr-t2'); r2['title'] = '2026 강사면접 (공통연수)'; r2['place'] = '아산캠퍼스 453호'; r2['days'] = [{'d': D8, 'sp': '10:00-12:00'}]
        r3 = round_rec('ivr-t3', open_=False); r3['title'] = '하반기 시험 면접'
        await seed(ctx, [r1, r2, r3])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        P = [info('상시하', '010-6500-0001'), info('상시둘', '010-6500-0002'), info('공통하', '010-6500-0003')]
        X = await sp.evaluate("""(X)=>{ const S0=window.__SRV, o={};
          o.a=S0.ivApply({...X.P[0],rid:'ivr-t1',slot:X.d7+' 10:00',agree:true,region:'충청남도 천안시'}).app.id;
          o.b=S0.ivApply({...X.P[1],rid:'ivr-t1',slot:X.d7+' 10:15',agree:true,region:'충청남도 천안시'}).app.id;
          o.c=S0.ivApply({...X.P[2],rid:'ivr-t2',slot:X.d8+' 10:00',agree:true,region:'충청남도 아산시'}).app.id;
          return o; }""", dict(P=P, d7=D7, d8=D8))

        adm = await admin_page(ctx, log); await adm.wait_for_timeout(500)
        await adm.evaluate("()=>{ S.ui.ivTab='apps'; S.ui.ivF=''; render(); }"); await adm.wait_for_timeout(300)
        opt = await adm.evaluate("()=>{ const s=document.getElementById('iv-rid'); return [s.value, s.options[0].text, [...s.querySelectorAll('optgroup')].map(g=>g.label)]; }")
        check('열린 회차가 둘이면 처음에 「전체 회차」', opt[0] == '*all' and '전체 회차 (2개 · 신청자 3명)' in opt[1] and opt[2] == ['열린 회차', '닫힌 회차'], opt)
        hd = await adm.evaluate("()=>[...document.querySelectorAll('table thead th')].map(t=>t.innerText).slice(0,3)")
        rows = await adm.evaluate("()=>[...document.querySelectorAll('table tbody tr')].map(t=>t.innerText.replace(/\\s+/g,' ')).filter(t=>t.includes('010-'))")
        check('표에 「회차」 칸 · 세 사람(면접 일시 순)', hd[1].startswith('회차') and len(rows) == 3 and rows[0].strip().startswith('상시') and rows[2].strip().startswith('공통연수'), [hd, [r[:30] for r in rows]])
        chips = await adm.evaluate("()=>[...document.querySelectorAll('.ivtool .ivp')].map(b=>b.innerText.trim())")
        check('칩: 전체 회차 신청자 3 · 상시 2 · 공통연수 1', '전체 회차 신청자 3' in chips and '상시 2' in chips and '공통연수 1' in chips, chips)
        brk = await adm.evaluate("()=>[...document.querySelectorAll('.ivbrk')].map(b=>b.innerText)")
        check('③ 일정 확인 아래 회차별 숫자', any('상시 2' in x and '공통연수 1' in x for x in brk), brk)
        tpl = await adm.evaluate("()=>document.querySelector('[data-act=ivtpl]').disabled")
        check('전체 회차에서는 「문구 수정」 막힘(회차마다 문구)', tpl)
        await adm.screenshot(path=SHOTS + '/f9_all.png', full_page=False)

        await adm.evaluate("()=>{ const b=[...document.querySelectorAll('[data-act=ivallr]')].find(x=>x.innerText.startsWith('공통연수')); b.click(); }"); await adm.wait_for_timeout(300)
        rows = await adm.evaluate("()=>[...document.querySelectorAll('table tbody tr')].map(t=>t.innerText).filter(t=>t.includes('010-')).length")
        check('「공통연수」 칩으로 좁히기', rows == 1, rows)
        await adm.evaluate("()=>{ const b=[...document.querySelectorAll('[data-act=ivallr]')].find(x=>x.innerText.startsWith('공통연수')); b.click(); }"); await adm.wait_for_timeout(300)

        # 모두 선택 → 일정 확인 처리: 두 회차 모두
        await adm.click('[data-act="ivselall"]'); await adm.wait_for_timeout(200)
        n = await adm.evaluate("()=>Object.values(S.ui.ivSel||{}).filter(Boolean).length")
        check('모두 선택 = 세 사람', n == 3, n)
        body = await adm.evaluate("(X)=>{ const a=ivFind(X.a), c=ivFind(X.c); return [ivSmsText(a,ivFind(a.rid)), ivSmsText(c,ivFind(c.rid))]; }", X)
        check('문자: 사람마다 자기 회차 장소', '본관 101호' in body[0] and '아산캠퍼스 453호' in body[1], [body[0][:60], body[1][:60]])
        await adm.click('[data-act="ivsent"]'); await adm.wait_for_timeout(900)
        Dm = {o['id']: o for o in await db(adm)}
        check('일정 확인 처리가 두 회차 모두에', all(Dm[X[k]]['status'] == 'sent' for k in 'abc'), [Dm[X[k]]['status'] for k in 'abc'])

        # 취소한 사람은 「전체」에서 빠지고 「취소 · 불참」에서만
        await adm.evaluate("(X)=>{ S.ui.ivSel={}; ivPut({...ivFind(X.b),status:'cancel'}); S.ui.ivF=''; render(); }", X); await adm.wait_for_timeout(600)
        rows = await adm.evaluate("()=>[...document.querySelectorAll('table tbody tr')].map(t=>t.innerText).filter(t=>t.includes('010-')).length")
        chips = await adm.evaluate("()=>[...document.querySelectorAll('.ivtool .ivp')].map(b=>b.innerText.trim())")
        check('취소한 사람은 전체 목록에서 빠짐 · 칩 숫자도', rows == 2 and '전체 회차 신청자 2' in chips and '상시 1' in chips and any(c.startswith('취소 · 불참 1') for c in chips), [rows, chips])
        # 닫힌 회차도 함께 보기
        await adm.click('[data-act="ivallclosed"]'); await adm.wait_for_timeout(300)
        o0 = await adm.evaluate("()=>document.getElementById('iv-rid').options[0].text")
        check('「닫힌 회차도 함께 보기」면 3개', '전체 회차 (3개' in o0, o0)
        # 회차 하나로 돌아가기
        await adm.select_option('#iv-rid', 'ivr-t2'); await adm.wait_for_timeout(300)
        hd = await adm.evaluate("()=>[...document.querySelectorAll('table thead th')].map(t=>t.innerText).slice(0,2)")
        info_ = await adm.evaluate("()=>document.querySelector('.panel .row.between .small.muted').innerText")
        check('회차 하나: 「회차」 칸 없음 · 장소 · 기간 표시', hd[1].startswith('면접 일시') and '아산캠퍼스 453호' in info_, [hd, info_[:40]])
        print('LOG', [x for x in log if 'PAGEERROR' in x][:3])
        await b.close()
    print('결과:', '모두 통과' if ok_all else '실패 있음')
    sys.exit(0 if ok_all else 1)

asyncio.run(main())
