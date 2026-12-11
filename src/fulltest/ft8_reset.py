# 시험 8: 일정 초기화 · 다시 선택 안내 문자 · 선택 삭제 · 회차와 신청자 삭제 (서버 2026.12.11-5 · 화면 11.360)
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

async def act(pg, a, v=''):   # 화면 단추를 거치지 않고 같은 동작을 누름(회차 편집 칸처럼 열기 번거로운 곳)
    await pg.evaluate("([a,v])=>{ const b=document.createElement('button'); b.dataset.act=a; if(v) b.dataset.v=v; document.getElementById('app').appendChild(b); b.click(); }", [a, v])

async def main():
    log = []
    D7 = day(7)
    async with async_playwright() as p:
        b, ctx = await new_ctx(p)
        r1 = round_rec('ivr-t1'); r1['title'] = '상시 면접'
        r2 = round_rec('ivr-t2'); r2['title'] = '테스트 면접'
        await seed(ctx, [r1, r2])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        A = info('초기화', '010-6400-0001'); B = info('참석자', '010-6400-0002'); C = info('예전신', '010-6400-0003'); Dd = info('테스트', '010-6400-0004'); E = info('두회차', '010-6400-0005')
        X = await sp.evaluate("""(X)=>{ const S0=window.__SRV, o={};
          o.A=S0.ivPool(X.A).app.id; o.B=S0.ivPool(X.B).app.id;
          o.atA=S0.__get().find(r=>r.id===o.A).at;
          S0.ivPoolAct(X.A.name,X.A.phone,X.A.pin,o.A,'apply',{rid:'ivr-t1',slot:X.d+' 10:00'});
          S0.ivPoolAct(X.B.name,X.B.phone,X.B.pin,o.B,'apply',{rid:'ivr-t1',slot:X.d+' 10:15'});
          o.C=S0.ivApply({...X.C,rid:'ivr-t1',slot:X.d+' 10:30',agree:true,region:'충청남도 천안시'}).app.id;
          o.D=S0.ivApply({...X.D,rid:'ivr-t2',slot:X.d+' 11:00',agree:true,region:'충청남도 천안시'}).app.id;
          const L=S0.__get(); L.forEach(a=>{ if(a.id===o.A||a.id===o.B) a.chk={at:'2026-12-10 09:00',by:'관리자'}; if(a.id===o.B){ a.status='ok'; a.sent=new Date().toISOString(); a.ack='12/10 09:00'; } }); S0.__set(L);
          o.E1=S0.ivApply({...X.E,rid:'ivr-t2',slot:X.d+' 11:15',agree:true,region:'충청남도 천안시'}).app.id;
          o.E=S0.ivPool(X.E).app.id;
          try{ S0.ivPoolAct(X.E.name,X.E.phone,X.E.pin,o.E,'apply',{rid:'ivr-t1',slot:X.d+' 11:30'}); o.eE='받음'; }catch(e){ o.eE=e.message; }
          return o; }""", dict(A=A, B=B, C=C, D=Dd, E=E, d=D7))
        check('서버: 등록자 신청도 한 회차만', '한 회차만' in X['eE'], X['eE'][:50])

        adm = await admin_page(ctx, log); await adm.wait_for_timeout(500)
        await adm.evaluate("(X)=>{ S.ui.ivTab='app'; S.ui.ivRid='ivr-t1'; S.ui.ivF=''; S.ui.ivSel={[X.A]:true,[X.B]:true,[X.C]:true}; render(); }", X); await adm.wait_for_timeout(300)
        bt = await adm.evaluate("()=>[...document.querySelectorAll('[data-act=ivreset],[data-act=ivdelsel]')].map(b=>b.innerText+(b.disabled?'(막힘)':''))")
        check('단추: 일정 초기화 3명(예전 신청 포함) · 선택 삭제 3명', bt == ['일정 초기화 (3명)', '선택 삭제 (3명)'], bt)
        n0 = len(log)
        await adm.click('[data-act="ivreset"]'); await adm.wait_for_timeout(1000)
        dl = [x for x in log[n0:] if x.startswith('dialog')]
        check('초기화 확인 창(이름 · 시간)', dl and '3명의 면접 시간을 지울까요' in dl[0] and '초기화 12/18(금) 10:00' in dl[0], dl[:1])
        Dm = {o['id']: o for o in await db(adm)}; a, bb = Dm[X['A']], Dm[X['B']]
        check('서버: 두 사람 면접 대기로 · 이전 시간 남김 · 응답 지움', a['status'] == 'pool' and not a.get('rid') and not a.get('slot') and a['reset']['slot'] == D7 + ' 10:00' and bb['status'] == 'pool' and not bb.get('ack') and bb.get('chk'), [a['status'], a.get('reset'), bb['status'], bb.get('ack')])
        check('서버: 예전 신청(이력서 없음)도 대기로', Dm[X['C']]['status'] == 'pool' and not Dm[X['C']].get('cv') and Dm[X['C']].get('reset'))
        st = await adm.evaluate("()=>({f:S.ui.ivF,sk:S.ui.ivqSk,sel:Object.keys(S.ui.ivqSel||{}).length})")
        check('초기화 뒤 ② 면접 시간 선택 · 세 사람 선택 · 다시 선택 안내', st == {'f': 'p2', 'sk': 'rs', 'sel': 3}, st)
        bar = await adm.evaluate("()=>(document.querySelector('.ivqselbar')||{}).innerText||''")
        check('선택 줄에 「다시 선택 안내 문자」 · 「선택 삭제」', '다시 선택 안내 문자' in bar and '선택 삭제' in bar, bar.replace('\n', ' ')[:120])
        txt = await adm.evaluate("(id)=>ivqSmsJob(ivFind(id),'rs',null).job.body", X['A'])
        check('문자: 이전 시간 · 다시 골라 주세요 · 문의 줄', '면접 시간(12/18(금) 10:00)이 취소' in txt.replace('(금)', '(금)') or ('10:00' in txt and '다시 골라 주세요' in txt and '문의.' in txt), txt.replace('\n', ' / ')[:160])
        chip = await adm.evaluate("()=>[...document.querySelectorAll('.ivp.w')].map(x=>x.innerText).filter(t=>t.startsWith('시간 다시 선택'))")
        check('등록자 목록에 「시간 다시 선택」 표시', len(chip) >= 2, chip)
        await adm.screenshot(path=SHOTS + '/f8_reset.png', full_page=False)

        # 이력서가 따로 있는 신청(예전 신청서로 시간을 고른 뒤 등록) · 이력서가 취소된 기록에만 있는 신청
        F = info('따로등', '010-6400-0006'); G = info('옮겨붙', '010-6400-0007')
        Y = await sp.evaluate("""(X)=>{ const S0=window.__SRV, o={};
          o.F=S0.ivApply({...X.F,rid:'ivr-t1',slot:X.d+' 14:00',agree:true,region:'충청남도 천안시'}).app.id; o.Fp=S0.ivPool(X.F).app.id;
          o.Gp=S0.ivPool(X.G).app.id; S0.ivPoolAct(X.G.name,X.G.phone,X.G.pin,o.Gp,'apply',{rid:'ivr-t1',slot:X.d+' 14:15'});
          let L=S0.__get(); L.forEach(a=>{ if(a.id===o.Gp) a.status='cancel'; if(a.id===o.Fp) a.chk={at:'2026-12-10 09:00',by:'관리자'}; }); S0.__set(L);
          o.G=S0.ivApply({...X.G,rid:'ivr-t1',slot:X.d+' 14:30',agree:true,region:'충청남도 천안시'}).app.id; return o; }""", dict(F=F, G=G, d=D7))
        await adm.evaluate("()=>{ ivLoad(true); }"); await adm.wait_for_timeout(900)
        await adm.evaluate("(Y)=>{ S.ui.ivTab='app'; S.ui.ivRid='ivr-t1'; S.ui.ivF=''; S.ui.ivSel={[Y.F]:true,[Y.G]:true}; render(); }", Y); await adm.wait_for_timeout(400)
        bt = await adm.evaluate("()=>document.querySelector('[data-act=ivreset]').innerText")
        check('이력서가 따로 있는 신청도 초기화 대상', bt == '일정 초기화 (2명)', bt)
        await adm.click('[data-act="ivreset"]'); await adm.wait_for_timeout(1000)
        Dm = {o['id']: o for o in await db(adm)}
        check('따로 낸 등록이 대기면: 회차 신청 취소 · 그 등록에 다시 선택 표시', Dm[Y['F']]['status'] == 'cancel' and Dm[Y['Fp']]['status'] == 'pool' and (Dm[Y['Fp']].get('reset') or {}).get('slot') == D7 + ' 14:00', [Dm[Y['F']]['status'], Dm[Y['Fp']].get('reset')])
        check('이력서가 취소 기록에만 있으면: 이력서를 옮겨 붙여 대기로', Dm[Y['G']]['status'] == 'pool' and bool(Dm[Y['G']].get('cv')) and not Dm[Y['G']].get('rid'), [Dm[Y['G']]['status'], bool(Dm[Y['G']].get('cv'))])
        sel = await adm.evaluate("()=>Object.keys(S.ui.ivqSel||{}).sort()")
        check('문자용으로 대기 기록이 골라짐', sel == sorted([Y['Fp'], Y['G']]), sel)

        # 강사: 다시 시간 고르기
        tp = await teacher_page(ctx, log); await look(tp, A['name'], A['phone'])
        has = await tp.evaluate("()=>!!document.querySelector('[data-act=ivqapp]')")
        check('강사: 신청 확인에 「이 정보로 면접 신청」 다시 보임', has)
        r = await sp.evaluate("(X)=>{ const S0=window.__SRV; S0.ivPoolAct(X.A.name,X.A.phone,X.A.pin,X.id,'apply',{rid:'ivr-t1',slot:X.d+' 13:00'}); return S0.__get().find(o=>o.id===X.id); }", dict(A=A, id=X['A'], d=D7))
        check('다시 고르면 회차 신청 · 등록한 때 그대로', r['status'] == 'applied' and r['slot'] == D7 + ' 13:00' and r['poolAt'] == X['atA'], [r['status'], r['slot'], r.get('poolAt'), X['atA']])

        tpC0 = await teacher_page(ctx, log); await look(tpC0, C['name'], C['phone'])
        check('예전 신청자(이력서 없음)도 신청 확인에서 다시 고르기', await tpC0.evaluate("()=>!!document.querySelector('[data-act=ivqapp]')"))
        await tpC0.click('[data-act="ivqapp"]'); await tpC0.wait_for_timeout(300)
        await tpC0.screenshot(path=SHOTS + '/f8_legacy_pick.png', full_page=False)
        # 예전 신청(이력서 없음)이 다시 신청하면 그 대기 기록을 이어 씀
        cc = await sp.evaluate("(X)=>{ const S0=window.__SRV; const o=S0.ivApply({...X.C,rid:'ivr-t1',slot:X.d+' 13:30',agree:true,region:'충청남도 천안시'}).app; return [o.id, S0.__get().filter(r=>r.phone&&r.phone.replace(/\\D/g,'')===X.C.phone.replace(/\\D/g,'')).length]; }", dict(C=C, d=D7))
        check('예전 신청 다시 신청: 같은 기록 이어 씀(기록 하나)', cc[0] == X['C'] and cc[1] == 1, cc)
        tpC = await teacher_page(ctx, log); await look(tpC, C['name'], C['phone'])
        cardC = await tpC.evaluate("()=>document.body.innerText.includes('12/18(금) 13:30')")
        check('예전 신청자 신청 확인에 새 시간', cardC)
        # 선택 삭제(회차 신청자)
        await adm.evaluate("()=>{ ivLoad(true); }"); await adm.wait_for_timeout(900)
        await adm.evaluate("(X)=>{ ivLoad&&0; S.ui.ivF=''; S.ui.ivRid='ivr-t1'; S.ui.ivSel={[X.C]:true}; render(); }", X); await adm.wait_for_timeout(300)
        n0 = len(log)
        await adm.click('[data-act="ivdelsel"]'); await adm.wait_for_timeout(1000)
        dl = [x for x in log[n0:] if x.startswith('dialog')]
        check('삭제 확인 두 번', len(dl) == 2 and '1명의 기록을 삭제할까요' in dl[0] and '되돌릴 수 없습니다' in dl[1], dl)
        Dm = {o['id']: o for o in await db(adm)}
        check('서버: 고른 신청 삭제', X['C'] not in Dm and X['A'] in Dm)

        # 등록자 목록에서 선택 삭제
        await adm.evaluate("(X)=>{ S.ui.ivF='pall'; S.ui.ivqSel={[X.B]:true}; render(); }", X); await adm.wait_for_timeout(300)
        n0 = len(log)
        await adm.click('[data-act="ivqdelsel"]'); await adm.wait_for_timeout(1000)
        Dm = {o['id']: o for o in await db(adm)}
        check('등록자 목록 선택 삭제(확인 두 번)', X['B'] not in Dm and len([x for x in log[n0:] if x.startswith('dialog')]) == 2)

        # 회차와 신청자 함께 삭제
        await adm.evaluate("()=>{ S.ui.ivEdit={...ivRounds().find(r=>r.id==='ivr-t2')}; }"); n0 = len(log)
        await act(adm, 'ivrdel'); await adm.wait_for_timeout(1000)
        dl = [x for x in log[n0:] if x.startswith('dialog')]
        Dm = {o['id']: o for o in await db(adm)}
        check('회차 + 신청자 2명 삭제(확인 두 번)', 'ivr-t2' not in Dm and X['D'] not in Dm and X['E1'] not in Dm and len(dl) == 2 and '신청자 2명' in dl[0], dl[:1])
        check('다른 회차는 그대로', 'ivr-t1' in Dm and X['A'] in Dm)
        print('LOG', [x for x in log if 'PAGEERROR' in x][:3])
        await b.close()
    print('결과:', '모두 통과' if ok_all else '실패 있음')
    sys.exit(0 if ok_all else 1)

asyncio.run(main())
