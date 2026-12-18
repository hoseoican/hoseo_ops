# 심사위원 링크(11.409 · 서버 2026.12.15-2): 관리자가 링크를 만들고 → 심사위원이 이름 · 접속 코드로 들어와 → 심사표를 저장하면
# 서버 기록에 그 이름 점수(via link)가 쌓이고 관리자 화면에 보이는지. 틀린 코드 · 닫은 링크 · 다른 심사위원 점수 숨김도 확인.
#   OPS_SERVER=/경로/운영관리_Code.gs python3 fulltest/ft15_judge.py
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *
from ft2_admin import info, SEEDJS

OK = []
def check(name, cond, extra=''):
    OK.append(bool(cond)); print(('통과 ' if cond else '실패 ') + name + (' · ' + str(extra) if extra else ''))

async def main():
    log = []
    async with async_playwright() as p:
        b, ctx = await new_ctx(p, width=1366, height=900)
        await seed(ctx, [round_rec()])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        X = dict(rid='ivr-t1', day=day(7), A=info('홍길동', '010-1111-0001'), B=info('김하늘', '010-2222-0002'), D=info('이하은', '010-4444-0004'), E=info('최가람', '010-5555-0005'))
        await sp.evaluate(SEEDJS, X)
        # 오늘 면접 3명(참석 확정) + 다른 심사위원 점수 하나
        await sp.evaluate("""()=>{ const L=window.__SRV.__get(), d=new Date(Date.now()+9*3600e3).toISOString().slice(0,10); let i=0;
          L.filter(a=>a.kind==='app'&&a.slot&&a.mode!=='local').slice(0,3).forEach(a=>{ a.status='ok'; a.slot=d+' '+['10:00','10:15','10:30'][i++]; });
          const a0=L.find(a=>a.kind==='app'&&a.status==='ok'); a0.scores={'관리자 심사':{by:'관리자 심사',items:[10],total:10,at:'x'}}; window.__SRV.__set(L); }""")
        adm = await admin_page(ctx, log); await adm.wait_for_timeout(600)
        await adm.evaluate("()=>{ S.ui.ivTab='judge'; S.ui.ivJdSub='link'; render(); }"); await adm.wait_for_timeout(400)   # 11.447: 평가 · 결과 › 심사위원 링크
        await adm.click('[data-act=jlmake]'); await adm.wait_for_timeout(800)
        r = await adm.evaluate("()=>{ const r=window.__SRV.__get().find(o=>o.kind==='round'); return r.jl||null; }")
        check('관리자: 링크 만들기 → 서버 회차에 링크 · 6자리 코드', r and len(r.get('code', '')) == 6 and len(r.get('t', '')) >= 8, r and r.get('code'))
        url = await adm.evaluate("()=>document.querySelector('.jl2-url').dataset.url")
        check('관리자: 링크 주소에 ?j=', ('?j=' + r['t']) in url, url[-30:])
        pub = await adm.evaluate("()=>JSON.stringify(window.__SRV.ivPublic?window.__SRV.ivPublic():{})")
        check('강사 공개 자료에 접속 코드가 없음', r['code'] not in pub)

        jg = await open_page(ctx, '?j=' + r['t'], log); await jg.wait_for_timeout(800)
        check('심사위원 첫 화면: 회차 이름', '2027 상반기 강사 면접' in await jg.inner_text('#app'))
        check('심사위원 화면: 관리자 머리 · 메뉴 숨김', not await jg.is_visible('header.top'))
        await jg.fill('#jg-name', '김심사'); await jg.fill('#jg-pos', '연구교수'); await jg.fill('#jg-code', '000000')
        await jg.click('#jg-form button[type=submit]'); await jg.wait_for_timeout(700)
        check('틀린 코드 → 막힘 · 이름은 남음', '접속 코드가 맞지 않습니다' in await jg.inner_text('#app') and await jg.input_value('#jg-name') == '김심사')
        await jg.fill('#jg-code', r['code']); await jg.click('#jg-form button[type=submit]'); await jg.wait_for_timeout(900)
        txt = await jg.inner_text('#app')
        check('맞는 코드 → 면접자 3명 · 심사표', '면접자 3명' in txt and await jg.locator('.sx-c').count() > 0, txt[:60].replace('\n', ' '))
        check('다른 심사위원 점수 · 평균 안 보임', '관리자 심사' not in txt and '평균 10' not in txt)
        check('이력서에 휴대폰 번호 보임(2026.12.18-1 전체 공개)', '010-1111-0001' in txt)
        # 점수 고르고 저장하고 다음
        n = await jg.locator('.sx-it').count()
        for i in range(n):
            await jg.locator('.sx-it').nth(i).locator('.sx-c').nth(1).click(); await jg.wait_for_timeout(40)
        tot = await jg.inner_text('.sx-tot')
        await jg.click('[data-act=ivscsave][data-next]'); await jg.wait_for_timeout(900)
        rec = await jg.evaluate("()=>window.__SRV.__get().filter(a=>a.kind==='app'&&a.scores&&a.scores['김심사']).map(a=>[a.name,a.status,a.scores['김심사'].total,a.scores['김심사'].via,a.scores['김심사'].pos])")
        check('저장 → 서버에 김심사 점수(via link · 직위) · 면접 완료', len(rec) == 1 and rec[0][1] == 'done' and rec[0][3] == 'link' and rec[0][4] == '연구교수', rec)
        check('합계가 화면과 같음', rec and str(rec[0][2]) in tot, tot)
        cur = await jg.evaluate("()=>(document.querySelector('.ivji.on')||{}).textContent||''")
        check('저장하고 다음 → 다음 면접자로', rec and rec[0][0] not in cur, cur)
        # 11.433 이력서 · 심사표 나란히: 면접자를 고르면 이력서 칸이 바로 열림 · 연락처 포함(12.18-1) · 각자 스크롤
        await jg.click('.jgs-p:has-text("홍길동")'); await jg.wait_for_timeout(300)
        hasCv = await jg.evaluate("()=>{ const a=ivFind(S.ui.ivSc.aid); return !!(a&&a.hasCv); }")
        if hasCv:
            await jg.wait_for_timeout(600)
            cvt = await jg.inner_text('#jgs-cvb')
            check('이력서 칸이 심사표 옆에 바로 열림 · 연락처까지 보임', '이 력 서' in cvt and '010-' in cvt and await jg.locator('.jgs-sh .sx-c').count() > 0, cvt[:40].replace('\n', ' '))
            sc = await jg.evaluate("()=>{ const c=document.getElementById('jgs-cvb'), s=document.querySelector('.jgs-sh .jgs-body'); c.scrollTop=300; return [c.scrollTop>0, s.scrollTop, scrollY]; }")
            check('이력서만 내려도 심사표 · 화면은 그대로', sc[0] and sc[1] == 0 and sc[2] == 0, sc)
            nj = await jg.locator('.jgs-jump button').count()
            check('이력서 바로 가기 단추', nj >= 3, nj)
        else:
            cv = await jg.evaluate("()=>{ const s=JSON.parse(localStorage.getItem('anc_jg_'+JG.t)); const a=ivAll('app').find(x=>x.hasCv)||ivAll('app')[0]; return window.__SRV.ivJudgeCv(JG.t,s.code,a.id); }")
            check('이력서(서버): 연락처 · 이메일 · 사진 자리까지 전체(2026.12.18-1) · 파일 번호는 숨김', cv and bool(cv.get('phone')) and 'email' in cv and 'photo' in cv and 'sign' in cv and (cv.get('cv') is None or 'photoId' not in cv['cv']), str(cv)[:120])
        # 다시 열면 코드 없이 들어감
        await jg.reload(); await jg.wait_for_timeout(1200)
        check('다시 열면 바로 평가 화면', '면접자 3명' in await jg.inner_text('#app'))
        # 관리자 화면에 그 점수
        await adm.evaluate("()=>ivLoad(true)"); await adm.wait_for_timeout(600); await adm.evaluate("()=>render()"); await adm.wait_for_timeout(300)
        await adm.evaluate("()=>{ S.ui.ivJdSub='res'; render(); }"); await adm.wait_for_timeout(300)
        check('관리자: 링크로 평가한 심사위원 표시', '김심사' in await adm.inner_text('.rs'))
        await adm.evaluate("()=>{ S.ui.ivJdSub='link'; render(); }"); await adm.wait_for_timeout(300)
        # 코드 바꾸면 기존 심사위원 막힘
        await adm.click('[data-act=jlcode]'); await adm.wait_for_timeout(800)
        await jg.click('[data-act=jgre]'); await jg.wait_for_timeout(900)
        check('코드 바꾸면 → 첫 화면으로', await jg.locator('#jg-code').count() == 1)
        await adm.click('[data-act=jloff]'); await adm.wait_for_timeout(800)
        await jg.reload(); await jg.wait_for_timeout(1000)
        check('링크 닫으면 → 닫힌 링크 안내', '닫힌' in await jg.inner_text('#app'))
        errs = [x for x in log if 'PAGEERROR' in x]
        check('화면 오류 없음', not errs, errs[:2])
        await b.close()
    print('전체 통과' if all(OK) else f'실패 {OK.count(False)}건')

asyncio.run(main())
