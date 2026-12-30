# 시험 5: 면접 대상 가리기 · 타대학 면접 결과 대기 (서버 2026.12.11-1)
#  - 신규 등록 양식의 「다른 대학에서 면접을 본 적이 있나요?」 (답하지 않으면 제출 불가)
#  - 신청 확인: 타대학 결과 대기 안내 · 예전 등록자(질문을 받은 적 없음)에게 질문 상자
#  - 호서대 신청자 화면: 「타대학 결과 대기」는 ①~⑥과 「확인 전」에서 빠짐
#  - 상명대 계정: 「면접 결과 등록을 기다리는 강사」 → 점수 입력 → 강사 명단 등록 · 대기에서 빠짐
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *
from ft2_admin import info, PX
from ft4_legacy import look

FLOW = "()=>[...document.querySelectorAll('.ivstg .stg-b')].map(b=>b.innerText.replace(/\\s+/g,' ').slice(0,22)).concat([...document.querySelectorAll('.ivtool .ivp')].map(b=>b.innerText.trim()))"
ok_all = True
def check(label, cond, extra=''):
    global ok_all
    ok_all = ok_all and bool(cond)
    print(('  통과 ' if cond else '  실패 ') + label + (' · ' + str(extra) if extra != '' else ''))

async def main():
    log = []
    async with async_playwright() as p:
        b, ctx = await new_ctx(p)
        await seed(ctx, [round_rec()])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        A = info('송타대', '010-6000-0001'); A['otherIv'] = {'has': True, 'orgs': ['상명대학교'], 'year': '2025'}
        B = info('한일반', '010-6000-0002')
        C = info('구등록', '010-6000-0003')
        ids = await sp.evaluate("""(X)=>{ const S0=window.__SRV, o={}; o.A=S0.ivPool(X.A).app.id; o.B=S0.ivPool(X.B).app.id; o.C=S0.ivPool(X.C).app.id;
          const L=S0.__get(); L.forEach(r=>{ if(r.id===o.C) delete r.otherIv; }); S0.__set(L); return o; }""", dict(A=A, B=B, C=C))
        bad = await sp.evaluate("(i)=>{ try{ window.__SRV.ivPool(i); return '받음'; }catch(e){ return e.message; } }", {**info('김질문', '010-6000-0009'), 'otherIv': None})
        check('서버: 질문에 답하지 않은 등록 거절', '다른 대학' in bad, bad[:40])

        # 1) 신규 등록 양식
        tp = await teacher_page(ctx, log)
        q = await tp.evaluate("()=>{ const el=[...document.querySelectorAll('[data-need=\"oiv\"]')][0]; return el?el.innerText.replace(/\\s+/g,' '):''; }")
        check('등록 양식에 다른 대학 면접 질문', '다른 대학에서 앵커늘봄 강사 면접' in q, q[:60])
        await tp.click('[data-act="ivqchip"][data-k="oiv"][data-v="yes"]'); await tp.wait_for_timeout(150)
        chips = await tp.evaluate("()=>[...document.querySelectorAll('[data-need=\"oiv\"] [data-act=ivqchip]')].map(b=>b.dataset.k+':'+b.textContent)")
        check('「있습니다」 → 대학(호서대 빼고) · 해(2025 · 2026) 칩', any('oivOrgs:상명' in c for c in chips) and not any('호서' in c for c in chips) and any('2026년' in c for c in chips), chips)
        miss = await tp.evaluate("()=>ivqMissL(ivqF(),false).filter(x=>x.k==='oiv').map(x=>x.l)")
        check('대학 · 해를 안 고르면 남은 칸에 표시', miss == ['면접을 본 대학', '면접을 본 해'], miss)
        el = await tp.query_selector('[data-need="oiv"]'); await el.scroll_into_view_if_needed()
        await tp.click('[data-act="ivqchip"][data-k="oivOrgs"][data-v="유원대학교"]'); await tp.click('[data-act="ivqchip"][data-k="oivYear"][data-v="2026"]'); await tp.wait_for_timeout(150)
        await tp.locator('[data-need="oiv"]').first.screenshot(path=SHOTS + '/f5_form.png')

        # 2) 신청 확인: 타대학 결과 대기 · 예전 등록자 질문
        tp2 = await teacher_page(ctx, log); await look(tp2, A['name'], A['phone'])
        t = await tp2.evaluate("()=>[...document.querySelectorAll('.ivtc .ivqlock.wait, .ivc3 .ivqlock.wait')].map(x=>x.innerText.replace(/\\s+/g,' '))")
        check('신청 확인: 상명대 결과 등록 대기 안내', any('상명대학교 면접 결과 등록을 기다리고' in x for x in t), t[:1])
        await (await tp2.query_selector('.ivc3, .ivtc')).screenshot(path=SHOTS + '/f5_mine_wait.png')
        tp3 = await teacher_page(ctx, log); await look(tp3, C['name'], C['phone'])
        has_ask = await tp3.evaluate("()=>!!document.querySelector('.ivqoask')")
        check('예전 등록자: 질문 상자', has_ask)
        await tp3.click('.ivqoask [data-act="ivqochip"][data-k="has"][data-v="no"]'); await tp3.wait_for_timeout(100)
        await tp3.click('[data-act="ivqosave"]'); await tp3.wait_for_timeout(800)
        D = {o['id']: o for o in await db(tp3)}
        check('예전 등록자 답 저장 → 서버 otherIv', (D[ids['C']].get('otherIv') or {}).get('has') is False, D[ids['C']].get('otherIv'))
        check('저장 뒤 질문 상자 사라짐', not await tp3.evaluate("()=>!!document.querySelector('.ivqoask')"))

        # 3) 호서대(총괄) 신청자 화면
        adm = await admin_page(ctx, log); await adm.wait_for_timeout(600)
        fl = await adm.evaluate(FLOW)
        check('① 등록 확인 = 한일반 · 구등록 2명 (송타대는 빠짐)', any('1 등록 확인 2' in x for x in fl), fl[:1])
        check('「타대학 점수 요청 1」 칩', '타대학 점수 요청 1' in fl, [x for x in fl if '타대학' in x])
        await adm.evaluate("()=>{ S.ui.ivF='pother'; render(); }"); await adm.wait_for_timeout(300)
        rows = await adm.evaluate("()=>[...document.querySelectorAll('.ivqlist tbody tr.ivqrowc')].map(tr=>tr.innerText.replace(/\\s+/g,' ').slice(0,140))")
        check('타대학 결과 대기 목록에 송타대 · 상명대 2025년', len(rows) == 1 and '송타대' in rows[0] and '상명대' in rows[0] and '2025년' in rows[0], rows)
        await adm.screenshot(path=SHOTS + '/f5_admin_other.png', full_page=False)
        await adm.evaluate("()=>{ S.ui.ivTab='judge'; S.ui.ivJdSub='other'; render(); }"); await adm.wait_for_timeout(300)   # 11.562: 평가 · 결과 › 기존 점수 등록(옛 값 other 도 그 칸으로)
        pan = await adm.evaluate("()=>(document.querySelector('.ivopanel')||{}).innerText||''")
        check('총괄: 등록 요청 1명 · 대학 열', '등록 요청 1명' in pan and '상명대' in pan, pan.replace('\n', ' ')[:90])
        seg2 = await adm.evaluate("()=>[...document.querySelectorAll('.ivprep .seg button')].map(b=>b.innerText.replace(/\\s+/g,' ')+(b.classList.contains('on')?'*':''))")
        check('총괄: 「기존 점수 등록 요청 1」 칸이 켜짐 · 엑셀 업로드 · 강사 명단 점수가 한 화면', any(x.startswith('기존 점수 등록 요청 1') and x.endswith('*') for x in seg2) and await adm.evaluate("()=>!!document.querySelector('.ivreg [data-act=ivsup]')&&!!document.querySelector('.ivreg #ivs-q')"), seg2)

        # 4) 상명대 계정
        await adm.evaluate("()=>{ localStorage.setItem('__admorg','상명대학교'); }")
        un = await admin_page(ctx, log)
        await un.evaluate("()=>{ S.adminOrg='상명대학교'; S.ivDB={list:[],loaded:false}; Object.assign(S.ui,{ivTab:'judge',ivJdSub:'reg'}); render(); }"); await un.wait_for_timeout(700)
        seg = await un.evaluate("()=>[...document.querySelectorAll('#app .stn button')].map(b=>b.innerText.replace(/\\s+/g,' '))")
        check('상명대: 「평가 · 결과」 탭에 점수 요청 1', any('평가 · 결과 점수 요청 1' in x for x in seg), seg)
        pan = await un.evaluate("()=>(document.querySelector('.ivopanel')||{}).innerText||''")
        check('상명대: 등록 요청 1명', '등록 요청 1명' in pan, pan.replace('\n', ' ')[:80])
        await un.screenshot(path=SHOTS + '/f5_univ_panel.png', full_page=False)
        await un.click('[data-act="ivoscore"]'); await un.wait_for_timeout(200)
        await un.click('[data-act="ivosave"]'); await un.wait_for_timeout(200)
        check('점수 칸이 비면 저장 안 함', not (D := {o['id']: o for o in await db(un)})[ids['A']]['otherIv'].get('res'))
        await un.fill('#ivo-date', '2025-08-20'); await un.fill('#ivo-total', '84.5'); await un.fill('#ivo-judge', '심사위원')
        await un.screenshot(path=SHOTS + '/f5_univ_score.png', full_page=False)
        await un.click('[data-act="ivosave"]'); await un.wait_for_timeout(900)
        D = {o['id']: o for o in await db(un)}; a = D[ids['A']]
        inst = await un.evaluate("()=>window.__SRV.__inst.map(t=>[t.name,(t.ivScores||[]).map(e=>e.org+' '+e.total+' '+e.date)])")
        check('서버: 상명대 결과 등록 · 강사 명단에 점수', (a['otherIv'].get('res') or {}).get('상명대학교', {}).get('st') == 'score' and a.get('tid') and any(x[0] == '송타대' and '상명대학교 84.5 2025-08-20' in x[1] for x in inst), [a['otherIv'].get('res'), inst])
        pan = await un.evaluate("()=>(document.querySelector('.ivopanel')||{}).innerText||''")
        check('상명대: 요청 0명 · 처리 완료 1명', '등록 요청 0명' in pan and '처리 완료 1명' in pan, pan.replace('\n', ' ')[:90])
        tp4 = await teacher_page(ctx, log); await look(tp4, A['name'], A['phone'])
        t = await tp4.evaluate("()=>[...document.querySelectorAll('.ivtc .ivqlock, .ivc3 .ivqlock')].map(x=>x.innerText.replace(/\\s+/g,' ')).join(' / ')")
        check('강사 화면: 상명대 면접 결과가 등록되었습니다 (점수라는 말 없음)', '상명대학교 면접 결과가 등록되었습니다' in t and '점수' not in t, t[:80])
        print('LOG', [x for x in log if 'PAGEERROR' in x][:3])
        await b.close()
    print('결과:', '모두 통과' if ok_all else '실패 있음')
    sys.exit(0 if ok_all else 1)

asyncio.run(main())
