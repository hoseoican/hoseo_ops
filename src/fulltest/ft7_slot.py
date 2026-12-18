# 시험 7: 관리자 면접 시간 변경 (서버 2026.12.11-3 · 화면 11.358) · 강사 화면 날짜를 바꾸면 고른 시간 지움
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
    D7, D8 = day(7), day(8)
    async with async_playwright() as p:
        b, ctx = await new_ctx(p)
        r = round_rec('ivr-t1'); r['days'].append({'d': D8, 'sp': '10:00-12:00'})
        r2 = round_rec('ivr-t2'); r2['title'] = '공통연수 면접'
        await seed(ctx, [r, r2])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        A = info('시간변', '010-6300-0001'); B = info('옆사람', '010-6300-0002'); C = info('새등록', '010-6300-0003')
        X = await sp.evaluate("""(X)=>{ const S0=window.__SRV, o={};
          o.A=S0.ivPool(X.A).app.id; o.B=S0.ivPool(X.B).app.id; o.C=S0.ivPool(X.C).app.id;
          S0.ivPoolAct(X.A.name,X.A.phone,X.A.pin,o.A,'apply',{rid:'ivr-t1',slot:X.d7+' 10:00'});
          S0.ivPoolAct(X.B.name,X.B.phone,X.B.pin,o.B,'apply',{rid:'ivr-t1',slot:X.d8+' 10:30'});
          const L=S0.__get(); L.forEach(a=>{ if(a.id===o.A){ a.status='ok'; a.sent=new Date().toISOString(); a.ack='12/10 09:00'; a.chk='12/10'; } }); S0.__set(L);
          return o; }""", dict(A=A, B=B, C=C, d7=D7, d8=D8))

        # 관리자
        adm = await admin_page(ctx, log); await adm.wait_for_timeout(500)
        await adm.evaluate("()=>{ S.ui.ivTab='app'; S.ui.ivRid='ivr-t1'; S.ui.ivF=''; render(); }"); await adm.wait_for_timeout(300)
        n = await adm.evaluate("()=>document.querySelectorAll('[data-act=ivslotx][data-v]').length")
        check('신청자 줄마다 「시간 · 회차 변경」', n == 2, n)
        await adm.click(f'[data-act="ivslotx"][data-v="{X["A"]}"]'); await adm.wait_for_timeout(300)
        box = await adm.evaluate("()=>(document.querySelector('.ivslotbox')||{}).innerText||''")
        check('변경 칸: 이름 · 지금 시간', '시간변 님 면접 시간 · 회차 변경' in box and '빨간 칸' in box, box[:60])
        now = await adm.evaluate("()=>[...document.querySelectorAll('.ivslotbox .ivsl.now')].map(b=>b.textContent+(b.disabled?'(막힘)':''))")
        check('지금 시간 10:00 빨간 칸 · 못 고름', now == ['10:00(막힘)'], now)
        await adm.click(f'.ivslotbox [data-act="ivday1"][data-v="{D8}"]'); await adm.wait_for_timeout(200)
        tk = await adm.evaluate("()=>[...document.querySelectorAll('.ivslotbox .ivsl')].filter(b=>b.textContent==='10:30').map(b=>b.disabled)")
        check('다른 사람이 고른 10:30은 막힘', tk == [True], tk)
        await adm.click('.ivslotbox [data-act="ivslotpk"][data-v="' + D8 + ' 11:00"]'); await adm.wait_for_timeout(200)
        btn = await adm.evaluate("()=>document.querySelector('[data-act=ivslotgo]').innerText")
        check('변경 단추에 새 시간', '11:00으로 변경' in btn, btn)
        await adm.screenshot(path=SHOTS + '/f7_slot.png', full_page=False)
        n0 = len(log)
        await adm.click('[data-act="ivslotgo"]'); await adm.wait_for_timeout(900)
        dl = [x for x in log[n0:] if x.startswith('dialog')]
        check('바꾸기 전 확인 창', dl and '10:00 →' in dl[0] and '11:00' in dl[0] and '참석 여부' in dl[0], dl[:1])
        D = {o['id']: o for o in await db(adm)}; a = D[X['A']]
        check('서버: 시간 · 상태(응답 대기) · 참석 응답 지움', a['slot'] == D8 + ' 11:00' and a['status'] == 'sent' and not a.get('ack'), [a['slot'], a['status'], a.get('ack')])
        sel = await adm.evaluate("(id)=>!!(S.ui.ivSel||{})[id]", X['A'])
        check('바꾼 줄은 선택됨(안내 문자용) · 변경 칸 닫힘', sel and not await adm.evaluate("()=>!!document.querySelector('.ivslotbox')"))
        e = await sp.evaluate("(X)=>{ try{ window.__SRV.adminIvSlot('k',X.id,X.s); return '받음'; }catch(e){ return e.message; } }", dict(id=X['A'], s=D8 + ' 10:30'))
        check('서버: 다른 사람 시간으로는 못 바꿈', '다른 신청' in e or '관리자' in e or '로그인' in e, e[:40])

        # 회차 옮기기: 옆사람(접수)을 공통연수 회차로
        await adm.click(f'[data-act="ivslotx"][data-v="{X["B"]}"]'); await adm.wait_for_timeout(300)
        await adm.click('.ivslotbox [data-act="ivslotrd"][data-v="ivr-t2"]'); await adm.wait_for_timeout(200)
        now = await adm.evaluate("()=>document.querySelectorAll('.ivslotbox .ivsl.now').length")
        await adm.click('.ivslotbox [data-act="ivslotpk"][data-v="' + D7 + ' 13:00"]'); await adm.wait_for_timeout(200)
        btn = await adm.evaluate("()=>document.querySelector('[data-act=ivslotgo]').innerText")
        check('회차를 바꾸면 빨간 칸 없음 · 단추에 회차 이름', now == 0 and '공통연수 면접' in btn and '옮기기' in btn, [now, btn])
        n0 = len(log)
        await adm.click('[data-act="ivslotgo"]'); await adm.wait_for_timeout(900)
        dl = [x for x in log[n0:] if x.startswith('dialog')]
        check('옮기기 전 확인 창(회차 · 시간)', dl and '회차와 시간' in dl[0] and '공통연수 면접' in dl[0], dl[:1])
        D = {o['id']: o for o in await db(adm)}; bb = D[X['B']]
        check('서버: 회차 · 시간 옮김 · 상태 그대로(접수)', bb['rid'] == 'ivr-t2' and bb['slot'] == D7 + ' 13:00' and bb['status'] == 'applied', [bb['rid'], bb['slot'], bb['status']])
        rows = await adm.evaluate("()=>[...document.querySelectorAll('table tbody tr')].map(t=>t.innerText).filter(t=>t.includes('옆사람')).length")
        check('옮긴 사람은 원래 회차 목록에서 빠짐', rows == 0, rows)
        e = await sp.evaluate("(X)=>{ const S0=window.__SRV, L=S0.__get(); const c={...L.find(o=>o.id===X.b),id:'iv-dup-7',rid:'ivr-t1',slot:X.d+' 11:30'}; L.push(c); S0.__set(L); try{ S0.adminIvSlot('k','iv-dup-7',X.d+' 13:15','ivr-t2'); return '받음'; }catch(e){ return e.message; } }", dict(b=X['B'], d=D7))
        check('서버: 같은 사람이 있는 회차로는 못 옮김', '같은 사람' in e, e[:40])

        # 강사가 사유만 적어 변경 요청을 보내면 고른 시간을 비움
        cg = await sp.evaluate("""(X)=>{ const S0=window.__SRV; S0.ivAct(X.A.name,X.A.phone,X.A.pin,X.id,'chg','오전은 어렵습니다',''); return S0.__get().find(o=>o.id===X.id); }""", dict(A=A, id=X['A']))
        check('변경 요청: 시간 비움 · 이전 시간 남김', cg['status'] == 'chg' and not cg.get('slot') and cg.get('prevSlot') == D8 + ' 11:00', [cg['status'], cg.get('slot'), cg.get('prevSlot')])
        await adm.evaluate("()=>{ ivLoad(true); }"); await adm.wait_for_timeout(900)
        await adm.evaluate("()=>{ S.ui.ivTab='apps'; S.ui.ivRid='ivr-t1'; S.ui.ivF=''; S.ui.ivSlotEd=''; render(); }"); await adm.wait_for_timeout(300)
        rowA = await adm.evaluate("()=>[...document.querySelectorAll('table tbody tr')].map(t=>t.innerText.replace(/\\s+/g,' ')).find(t=>t.includes('시간변'))||''")
        check('관리자 목록: 「시간 재선택 대기 · 이전 시간」 · 변경 단추', '시간 재선택 대기' in rowA and '이전' in rowA and '변경' in rowA, rowA[:90])
        tk = await adm.evaluate("()=>{ const r=ivRounds().find(x=>x.id==='ivr-t1'); return ivAppsOf(r.id).filter(a=>a.slot&&a.status!=='cancel').map(a=>a.name); }")
        check('일정표: 변경 요청한 사람은 시간을 차지하지 않음', '시간변' not in tk, tk)
        tpg = await teacher_page(ctx, log); await look(tpg, A['name'], A['phone'])
        tt = await tpg.evaluate("()=>document.body.innerText")
        check('강사 화면: 「면접 시간을 다시 골라 주세요」 · 이전 시간 · 「면접 시간 고르기」', '면접 시간을 다시 골라 주세요' in tt and '변경 요청으로 비움' in tt and '면접 시간 고르기' in tt)
        rp = await sp.evaluate("""(X)=>{ const S0=window.__SRV; S0.ivAct(X.A.name,X.A.phone,X.A.pin,X.id,'chg','',X.s); return S0.__get().find(o=>o.id===X.id); }""", dict(A=A, id=X['A'], s=D8 + ' 11:15'))
        check('강사가 새 시간을 고르면 접수 · 이전 시간 지움', rp['status'] == 'applied' and rp['slot'] == D8 + ' 11:15' and not rp.get('prevSlot'), [rp['status'], rp['slot'], rp.get('prevSlot')])

        # 강사: 날짜를 바꾸면 고른 시간 지움
        tp = await teacher_page(ctx, log); await look(tp, C['name'], C['phone'])
        await tp.click('[data-act="ivqapp"]'); await tp.wait_for_timeout(300)
        await tp.click('[data-act="ivqslot"]'); await tp.wait_for_timeout(200)
        s1 = await tp.evaluate("()=>S.ui.ivqSlot")
        await tp.click(f'.ivchg [data-act="ivday1"][data-v="{D8}"]'); await tp.wait_for_timeout(200)
        s2 = await tp.evaluate("()=>S.ui.ivqSlot"); bt = await tp.evaluate("()=>document.querySelector('[data-act=ivqgo]').innerText")
        check('강사: 다른 날짜를 누르면 고른 시간 지움', s1 and s1.startswith(D7) and not s2 and '시간을 고르세요' in bt, [s1, s2, bt])
        hint = await tp.evaluate("()=>document.querySelector('.ivchg').closest('.ivc3').textContent")
        check('강사: 하루 · 한 시간 안내', '면접은 하루, 한 시간만 고릅니다' in hint)
        print('LOG', [x for x in log if 'PAGEERROR' in x][:3])
        await b.close()
    print('결과:', '모두 통과' if ok_all else '실패 있음')
    sys.exit(0 if ok_all else 1)

asyncio.run(main())
