# 시험 6: 면접은 한 회차만 (서버 2026.12.11-2 · 화면 11.357)
#  - 한 회차에 신청한 사람은 다른 회차에 신청 못 함(등록자 신청 · 예전 신청서 둘 다 서버가 막음)
#  - 강사 화면: 다른 회차 「이 정보로 면접 신청」이 사라지고 한 회차 안내
#  - 이미 생긴 중복: 관리자 신청자 줄에 「○○에도 신청」, 칩 「다른 회차 중복」, 이력서 보기를 열어 하나 취소(확인 창) → 서버 기록 cancel
#  - 상태 목록에서 취소 · 불참 · 불합격은 확인 창
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *
from ft2_admin import info
from ft4_legacy import look

ok_all = True
def check(label, cond, extra=''):
    global ok_all
    ok_all = ok_all and bool(cond)
    print(('  통과 ' if cond else '  실패 ') + label + (' · ' + str(extra) if extra != '' else ''))

async def main():
    log = []
    D7 = day(7)
    async with async_playwright() as p:
        b, ctx = await new_ctx(p)
        r1 = round_rec('ivr-t1'); r1['title'] = '상시 면접'
        r2 = round_rec('ivr-t2'); r2['title'] = '공통과정 면접'
        await seed(ctx, [r1, r2])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        A = info('중복일', '010-6100-0001'); B = info('한회차', '010-6100-0002')
        X = await sp.evaluate("""(X)=>{ const S0=window.__SRV, o={};
          o.A=S0.ivPool(X.A).app.id; o.B=S0.ivPool(X.B).app.id;
          S0.ivPoolAct(X.A.name,X.A.phone,X.A.pin,o.A,'apply',{rid:'ivr-t1',slot:X.d+' 10:00'});
          S0.ivPoolAct(X.B.name,X.B.phone,X.B.pin,o.B,'apply',{rid:'ivr-t1',slot:X.d+' 10:30'});
          try{ S0.ivPoolAct(X.A.name,X.A.phone,X.A.pin,o.A,'apply',{rid:'ivr-t2',slot:X.d+' 11:00'}); o.e1='받음'; }catch(e){ o.e1=e.message; }
          try{ S0.ivApply({...X.A,rid:'ivr-t2',slot:X.d+' 11:00',agree:true,region:'충청남도 천안시'}); o.e2='받음'; }catch(e){ o.e2=e.message; }
          return o; }""", dict(A=A, B=B, d=D7))
        check('서버: 등록 기록은 회차 신청으로 바뀌어 다시 신청 안 됨', X['e1'] != '받음', X['e1'][:60])
        check('서버: 예전 신청서로도 두 번째 회차 거절', '한 회차만' in X['e2'], X['e2'][:60])

        # 예전에 생긴 중복을 흉내: 같은 사람의 공통과정 신청을 기록에 직접 넣음
        dup = await sp.evaluate("""(X)=>{ const S0=window.__SRV, L=S0.__get(), a=L.find(o=>o.id===X.id);
          const c={...a,id:'iv-dup-1',rid:'ivr-t2',slot:X.d+' 11:00',status:'ok',ack:'12/10 09:00'}; L.push(c); S0.__set(L); return c.id; }""", dict(id=X['A'], d=D7))

        # 강사 화면
        tp = await teacher_page(ctx, log); await look(tp, A['name'], A['phone'])
        txt = await tp.evaluate("()=>document.body.innerText.replace(/\\s+/g,' ')")
        check('강사: 진행 중 신청이 있으면 「이 정보로 면접 신청」 없음', not await tp.evaluate("()=>!!document.querySelector('[data-act=ivqapp]')"))
        check('강사: 한 회차 안내', '면접은 한 회차만 신청할 수 있습니다' in txt)

        # 관리자 화면
        adm = await admin_page(ctx, log); await adm.wait_for_timeout(500)
        await adm.evaluate("()=>{ S.ui.ivTab='app'; S.ui.ivRid='ivr-t1'; S.ui.ivF=''; render(); }"); await adm.wait_for_timeout(300)
        bar = await adm.evaluate("()=>[...document.querySelectorAll('.ivtool .ivp, .ivbar .ivp')].map(b=>b.innerText.trim())")
        check('칩 「다른 회차 중복 1」', '다른 회차 중복 1' in bar, bar)
        rows = await adm.evaluate("()=>[...document.querySelectorAll('.ivqlist tbody tr, table tbody tr')].map(tr=>tr.innerText.replace(/\\s+/g,' ')).filter(t=>t.includes('중복일')||t.includes('한회차'))")
        check('줄 표시 「공통과정 면접에도 신청」(중복일만)', any('중복일' in r and '공통과정 면접에도 신청' in r for r in rows) and not any('한회차' in r and '에도 신청' in r for r in rows), rows)
        await adm.evaluate("(id)=>{ S.ui.ivROpen=id; render(); }", X['A']); await adm.wait_for_timeout(300)
        box = await adm.evaluate("()=>(document.querySelector('.ivdup')||{}).innerText||''")
        check('이력서 보기: 두 회차 일정 · 취소 버튼', '상시 면접' in box and '공통과정 면접' in box and '참석 확정' in box and '공통과정 면접 신청 취소' in box, box.replace('\n', ' ')[:120])
        await adm.screenshot(path=SHOTS + '/f6_dup.png', full_page=False)
        n0 = len(log)
        await adm.click(f'.ivdup [data-act="ivdupx"][data-v="{dup}"]'); await adm.wait_for_timeout(900)
        dl = [x for x in log[n0:] if x.startswith('dialog')]
        check('취소 전 확인 창', dl and '「공통과정 면접」 면접 신청을 취소할까요' in dl[0] and '「상시 면접」 신청은 그대로' in dl[0], dl[:1])
        D = {o['id']: o for o in await db(adm)}
        check('서버: 공통과정 신청만 취소', D[dup]['status'] == 'cancel' and D[X['A']]['status'] == 'applied', [D[dup]['status'], D[X['A']]['status']])
        bar = await adm.evaluate("()=>[...document.querySelectorAll('.ivtool .ivp, .ivbar .ivp')].map(b=>b.innerText.trim())")
        check('정리 뒤 칩 사라짐', not any('다른 회차 중복' in x for x in bar), bar)

        # 상태 목록 확인 창
        n0 = len(log)
        await adm.select_option(f'select[data-ivst="{X["B"]}"]', 'noshow'); await adm.wait_for_timeout(800)
        dl = [x for x in log[n0:] if x.startswith('dialog')]
        check('상태 「불참」 고르면 확인 창', dl and '한회차 님의 불참으로 처리할까요' in dl[0], dl[:1])
        print('LOG', [x for x in log if 'PAGEERROR' in x][:3])
        await b.close()
    print('결과:', '모두 통과' if ok_all else '실패 있음')
    sys.exit(0 if ok_all else 1)

asyncio.run(main())
