# 시험 10: 회차 · 일정표에서 시간을 닫거나 없애면 저장할 때 신청자 일정 초기화 (화면 11.368)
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
    D7 = day(7)
    async with async_playwright() as p:
        b, ctx = await new_ctx(p)
        await seed(ctx, [round_rec('ivr-t1')])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        P = [info('오전확', '010-6600-0001'), info('오전접', '010-6600-0002'), info('오후하', '010-6600-0003')]
        X = await sp.evaluate("""(X)=>{ const S0=window.__SRV, o={};
          o.a=S0.ivPool(X.P[0]).app.id; S0.ivPoolAct(X.P[0].name,X.P[0].phone,X.P[0].pin,o.a,'apply',{rid:'ivr-t1',slot:X.d+' 10:00'});
          o.b=S0.ivPool(X.P[1]).app.id; S0.ivPoolAct(X.P[1].name,X.P[1].phone,X.P[1].pin,o.b,'apply',{rid:'ivr-t1',slot:X.d+' 10:15'});
          o.c=S0.ivPool(X.P[2]).app.id; S0.ivPoolAct(X.P[2].name,X.P[2].phone,X.P[2].pin,o.c,'apply',{rid:'ivr-t1',slot:X.d+' 13:00'});
          const L=S0.__get(); L.forEach(a=>{ if([o.a,o.b,o.c].includes(a.id)) a.chk={at:'2026-12-10 09:00',by:'관리자'}; if(a.id===o.a){ a.status='ok'; a.sent=new Date().toISOString(); a.ack='x'; } }); S0.__set(L); return o; }""", dict(P=P, d=D7))
        adm = await admin_page(ctx, log); await adm.wait_for_timeout(500)
        await adm.evaluate("()=>{ S.ui.ivTab='round'; S.ui.ivEdit=JSON.parse(JSON.stringify(ivFind('ivr-t1'))); render(); }"); await adm.wait_for_timeout(300)
        hl = await adm.evaluate("()=>[...document.querySelectorAll('[data-act=ivoffh]')].map(b=>b.innerText)")
        check('일정표 줄 앞 「오전 · 오후」 이름 단추', len(hl) == 2 and hl[0].endswith('오전') and hl[1].endswith('오후'), hl)
        dis = await adm.evaluate("()=>[...document.querySelectorAll('.ivsl.tk')].map(b=>b.disabled)")
        check('신청자가 있는 칸도 누를 수 있음', dis and not any(dis), dis)
        await adm.click('[data-act="ivoffh"]'); await adm.wait_for_timeout(200)
        st = await adm.evaluate("()=>({gone:[...document.querySelectorAll('.ivsl.gone')].map(b=>b.innerText.replace(/\\s+/g,' ')), hl:document.querySelector('[data-act=ivoffh]').innerText})")
        check('오전 닫기: 신청자 칸 주황 「닫힘」 · 이름 「· 닫힘」', len(st['gone']) == 2 and all('닫힘' in g for g in st['gone']) and st['hl'].endswith('오전 · 닫힘'), st)
        await adm.screenshot(path=SHOTS + '/f10_close.png', full_page=False)
        await adm.click('[data-act="ivsave"]'); await adm.wait_for_timeout(300)
        dlg = await adm.evaluate("()=>(document.querySelector('[aria-label=\"닫은 시간의 신청자\"]')||{}).innerText||''")
        check('저장할 때 「닫은 시간에 신청한 사람이 2명」', '2명 있습니다' in dlg and '오전확' in dlg and '오전접' in dlg and '오후하' not in dlg, dlg.replace('\n', ' ')[:120])
        await adm.click('[data-act="ivsavego"]'); await adm.wait_for_timeout(1500)
        Dm = {o['id']: o for o in await db(adm)}
        r = Dm['ivr-t1']
        check('서버: 오전 칸 닫힘 저장', (r.get('off') or {}).get(D7 + ' 10:00') and (r.get('off') or {}).get(D7 + ' 11:45'), list((r.get('off') or {}).keys())[:3])
        check('서버: 오전 두 사람 일정 초기화 · 오후는 그대로', Dm[X['a']]['status'] == 'pool' and Dm[X['b']]['status'] == 'pool' and Dm[X['c']]['status'] == 'applied' and (Dm[X['a']].get('reset') or {}).get('slot') == D7 + ' 10:00', [Dm[X[k]]['status'] for k in 'abc'])
        ui = await adm.evaluate("()=>({tab:S.ui.ivTab,f:S.ui.ivF,sk:S.ui.ivqSk,sel:Object.keys(S.ui.ivqSel||{}).length})")
        check('저장 뒤 신청자 ② · 두 사람 선택 · 다시 선택 안내', ui == {'tab': 'apps', 'f': 'p2', 'sk': 'rs', 'sel': 2}, ui)
        # 하루 운영 시간을 바꿔 오후가 없어진 경우
        await adm.evaluate("()=>{ S.ui.ivTab='round'; const E=JSON.parse(JSON.stringify(ivFind('ivr-t1'))); E.days=[{d:E.days[0].d,sp:'10:00-12:00'}]; S.ui.ivEdit=E; render(); }"); await adm.wait_for_timeout(300)
        gone = await adm.evaluate("()=>[...document.querySelectorAll('.ivsl.gone')].map(b=>b.innerText.replace(/\\s+/g,' '))")
        check('운영 시간을 바꿔 없어진 시간: 「없어진 시간」 줄에 오후하', any('오후하' in g for g in gone), gone)
        await adm.click('[data-act="ivsave"]'); await adm.wait_for_timeout(300)
        n0 = len(log)
        await adm.click('button[data-act="ivsaveno"]'); await adm.wait_for_timeout(200)
        still = await adm.evaluate("()=>!!S.ui.ivEdit&&!S.ui.ivSaveAsk")
        check('「돌아가기」: 저장하지 않고 편집 그대로', still)
        print('LOG', [x for x in log if 'PAGEERROR' in x][:3])
        await b.close()
    print('결과:', '모두 통과' if ok_all else '실패 있음')
    sys.exit(0 if ok_all else 1)

asyncio.run(main())
