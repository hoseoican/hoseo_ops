# 시험 3: 관리자 화면이 예전 자료일 때 — 강사가 그사이 시간 변경 · 취소 · 참석 확정을 한 뒤의 저장, 지워진 면접 시간 점검 · 되살리기
import asyncio, json, sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *
from ft2_admin import info, PX

async def main():
    log = []
    async with async_playwright() as p:
        b, ctx = await new_ctx(p)
        await seed(ctx, [round_rec()])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        P = [info('가나다', '010-1000-0001'), info('라마바', '010-1000-0002'), info('사아자', '010-1000-0003'), info('차카타', '010-1000-0004'), info('파하', '010-1000-0005')]
        D7 = day(7)
        ids = await sp.evaluate("""(X)=>X.P.map((i,k)=>{ const id=window.__SRV.ivPool(i).app.id; if(k<4) window.__SRV.ivPoolAct(i.name,i.phone,i.pin,id,'apply',{rid:'ivr-t1',slot:X.d+' '+['10:00','10:30','11:00','11:30'][k]}); return id; })""", dict(P=P, d=D7))
        # 관리자가 등록 확인 → 일정 확인까지 해 둔 상태로 (서버 함수로)
        await sp.evaluate("""(ids)=>{ const S0=window.__SRV; S0.adminIvPatch('k',ids.slice(0,4).map(id=>({id,set:{chk:{at:'2026-12-10 09:00',by:'김담당'}}})));
          const L=S0.__get().filter(o=>ids.slice(0,3).includes(o.id)).map(o=>({...o,status:'sent',sent:new Date().toISOString()})); S0.adminIvPut('k',L); }""", ids)
        adm = await admin_page(ctx, log); await adm.wait_for_timeout(600)
        st = lambda: adm.evaluate("(ids)=>ids.map(id=>{ const o=ivFind(id); return o?[o.name,o.status,(o.slot||'').slice(11)].join(' '):'?'; })", ids)
        print('admin loaded:', await st())
        await sp.wait_for_timeout(1200)   # 서버 시각(초)이 관리자가 불러온 때보다 뒤가 되게
        # 강사 쪽에서 그사이: 가나다 = 시간 변경(10:00 → 13:30), 라마바 = 취소, 사아자 = 참석 확정
        await sp.evaluate("""(X)=>{ const S0=window.__SRV, [a,b,c]=X.P; S0.ivAct(a.name,a.phone,a.pin,X.ids[0],'chg','',X.d+' 13:30'); S0.ivAct(b.name,b.phone,b.pin,X.ids[1],'cancel','사정이 생겼습니다',''); S0.ivAct(c.name,c.phone,c.pin,X.ids[2],'ok','',''); }""", dict(P=P, ids=ids, d=D7))
        srv = lambda: sp.evaluate("(ids)=>{ const M={}; window.__SRV.__get().forEach(o=>{ M[o.id]=o; }); return ids.map(id=>[M[id].name,M[id].status,(M[id].slot||'').slice(11),M[id].ack?'ack':'',M[id].chk?'chk':'',M[id].memo||''].join(' ').trim()); }", ids)
        print('server after teacher actions:', await srv())
        print('admin still sees        :', await st())
        # 관리자(예전 자료): 세 사람에게 재안내 표시(= 기록 전체 저장, 상태 sent) + 차카타는 상태를 직접 바꿈(강사 변화 없음 → 그대로 반영돼야 함)
        await adm.evaluate("()=>{ window.__CALLS.length=0; window.__T=[]; const t0=toast; toast=function(m){ window.__T.push(String(m)); return t0.apply(this,arguments); }; }")
        await adm.evaluate("(ids)=>{ ivSendMark(ids.slice(0,3),true); }", ids); await adm.wait_for_timeout(900)
        print('server after stale 재안내 저장:', await srv())
        print('   admin toasts:', await adm.evaluate("()=>window.__T"), '| calls', await adm.evaluate("()=>window.__CALLS"))
        print('   admin after reload      :', await st())
        await adm.evaluate("(id)=>{ const x=ivFind(id); ivPut([{...x,status:'sent',sent:new Date().toISOString(),memo:'정상저장'}],'저장'); }", ids[3]); await adm.wait_for_timeout(700)
        print('server after normal save (차카타):', (await srv())[3])
        # --- 지워진 면접 시간 점검: 파하가 시간을 고름(로그 남음) → 예전 서버가 하던 대로 「면접 대기」 자료로 덮어씀 → 점검 · 되살리기
        e = P[4]; stale = [o for o in await db(sp) if o['id'] == ids[4]][0]
        await sp.evaluate("(X)=>window.__SRV.ivPoolAct(X.e.name,X.e.phone,X.e.pin,X.id,'apply',{rid:'ivr-t1',slot:X.d+' 14:30'})", dict(e=e, id=ids[4], d=D7))
        await sp.evaluate("(o)=>{ const L=window.__SRV.__get().filter(x=>x.kind!=='cfg').map(x=>x.id===o.id?o:x); window.__SRV.__set(L); }", stale)   # 예전 서버의 덮어쓰기를 흉내(그때는 점검 기록 cfg.lostOk 도 아직 없음)
        print('lost check (server):', await sp.evaluate("()=>window.__SRV.adminIvLost('k')"))
        adm2 = await admin_page(ctx, log); await adm2.wait_for_timeout(1200)
        print('notice:', await adm2.evaluate("()=>{ const b=document.querySelector('.ivlost'); return b?b.innerText.replace(/\\s+/g,' ').slice(0,330):'(없음)'; }"))
        print('debug:', await adm2.evaluate("()=>[typeof IV_LOST, JSON.stringify(IV_LOST), IV_LOST_ASKED, window.__CALLS.join(','), S.serverVer, ivPatchOn(), kitOnGas(), S.ui.ivTab, S.ui.view]"))
        await adm2.screenshot(path=SHOTS + '/f3_lost.png')
        await adm2.click('[data-act="ivlostfix"]'); await adm2.wait_for_timeout(800)
        now = [o for o in await db(sp) if o['id'] == ids[4]][0]
        print('after 되살리기 → server:', {k: now.get(k) for k in ['mode', 'status', 'rid', 'slot', 'poolAt']}, '| notice left:', await adm2.evaluate("()=>!!document.querySelector('.ivlost')"), '| cfg', [o for o in await db(sp) if o['kind'] == 'cfg'])
        # 하나도 없을 때: 다시 열면 점검하고 설정에 적어 다음부터 묻지 않음
        adm3 = await admin_page(ctx, log); await adm3.wait_for_timeout(1200)
        print('clean session → calls', [c for c in await adm3.evaluate("()=>window.__CALLS") if 'Lost' in c or 'Put' in c], '| cfg', [o.get('lostOk') for o in await db(sp) if o['kind'] == 'cfg'])
        adm4 = await admin_page(ctx, log); await adm4.wait_for_timeout(1000)
        print('next session → asks again?', 'adminIvLost' in await adm4.evaluate("()=>window.__CALLS"))
        print('LOG', [l for l in log if not l.startswith('dialog')][:5])
        await b.close()

asyncio.run(main())
