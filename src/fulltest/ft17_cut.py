# 면접 신청 · 일정 변경 마감(11.437 · 서버 2026.12.17-5): 면접 전날 17시, 전날이 주말 · 공휴일이면 그 전 평일 17시.
# 시계를 고정해 서버(ivPoolAct apply · ivAct chg)와 강사 화면(마감 날짜 빠짐 · 카드 표시)을 확인.
#   OPS_SERVER=/경로/운영관리_Code.gs python3 fulltest/ft17_cut.py
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *
from ft2_admin import info
OK = []
def check(n, c, x=''): OK.append(bool(c)); print(('통과 ' if c else '실패 ') + n + (' · ' + str(x) if x else ''))
RND = {'kind':'round','id':'ivr-c','org':'호서대학교','title':'시험 면접','place':'호서대학교','addr':'','from':'2026-12-10','to':'2026-12-30','open':True,'fid':'',
 'days':[{'d':d,'sp':'10:00-11:00'} for d in ['2026-12-18','2026-12-21','2026-12-28']],'off':{}}
async def page_at(ctx, t):
    pg = await ctx.new_page(); await pg.clock.set_fixed_time(t); await pg.goto('file://' + ROOT + '/app.html?v=iv'); await pg.wait_for_timeout(700); return pg
async def main():
    log = []
    async with async_playwright() as p:
        b, ctx = await new_ctx(p, width=1366, height=900)
        await seed(ctx, [RND])
        pg = await page_at(ctx, '2026-12-17T18:00:00+09:00')
        A = info('홍길동', '010-1111-0001'); B = info('김하늘', '010-2222-0002')
        r = await pg.evaluate("""(X)=>{ const S0=window.__SRV, o={}; const a=S0.ivPool(X.A).app.id, b=S0.ivPool(X.B).app.id;
          try{ S0.ivPoolAct(X.A.name,X.A.phone,X.A.pin,a,'apply',{rid:'ivr-c',slot:'2026-12-18 10:00'}); o.e1='통과됨'; }catch(e){ o.e1=e.message; }
          S0.ivPoolAct(X.A.name,X.A.phone,X.A.pin,a,'apply',{rid:'ivr-c',slot:'2026-12-21 10:00'}); o.a=a;
          const pub=S0.ivPublic(); o.cut=pub.rounds[0].cut; return o; }""", dict(A=A, B=B))
        check('마감 지난 날짜(12/18 금) 신청 → 서버가 막음', '마감' in r['e1'], r['e1'][:40])
        check('월요일(12/21) 마감 = 금요일 17:00 · 공휴일 없는 12/28 = 12/25(금) 17:00', r['cut'].get('2026-12-21') == '2026-12-18 17:00' and r['cut'].get('2026-12-28') == '2026-12-25 17:00', r['cut'])
        await tlogin(pg, B['name'], B['phone']); await pg.click('[data-act="ivqapp"]'); await pg.wait_for_timeout(300)
        days = await pg.evaluate("()=>[...document.querySelectorAll('.ivchg [data-act=ivday1]')].map(x=>x.dataset.v)")
        check('강사 화면: 마감된 12/18은 날짜에서 빠짐', '2026-12-18' not in days and '2026-12-21' in days, days)
        tag = await pg.evaluate("()=>(document.querySelector('.ivdayg .ivcut')||{}).textContent||''")
        check('고른 날짜 옆 마감 표시(내일 17:00 · 남은 시간)', '내일 17:00' in tag and '남음' in tag, tag)
        await pg.close()
        pg2 = await page_at(ctx, '2026-12-18T17:30:00+09:00')
        e2 = await pg2.evaluate("""(X)=>{ try{ window.__SRV.ivAct(X.A.name,X.A.phone,X.A.pin,X.id,'chg','오전은 어렵습니다',''); return '통과됨'; }catch(e){ return e.message; } }""", dict(A=A, id=r['a']))
        check('마감 뒤 일정 변경 요청 → 서버가 막음', '마감' in e2, e2[:40])
        e3 = await pg2.evaluate("""(X)=>{ try{ window.__SRV.ivAct(X.A.name,X.A.phone,X.A.pin,X.id,'cancel','',''); return 'ok'; }catch(e){ return e.message; } }""", dict(A=A, id=r['a']))
        check('마감 뒤에도 신청 취소는 됨', e3 == 'ok', e3)
        await b.close()
    print('전체 통과' if all(OK) else '전체 실패'); sys.exit(0 if all(OK) else 1)
asyncio.run(main())
