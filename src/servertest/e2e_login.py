# 화면(app.html) + 진짜 서버 코드로 로그인 흐름을 끝까지 돌려 보는 시험(가짜 자료).
#   보는 것: 로그인 · 새로고침 · 사업/시기 바꾸기에서 「다른 사업 배치 나중에 받기」(화면 11.443 · 서버 2026.12.17-6)가
#           맞게 이어지는지 — 먼저 그리고 따로 받아 끼움 · 자동 새로고침 「그대로」 · 빠르게 두 번 바꿀 때 앞선 응답 버림 · 대학 계정 가린 목록.
#   준비:  cd 저장소 && python3 -m http.server 8790 --bind 127.0.0.1          (화면)
#          cd src/servertest && node e2e_server.js <서버.gs> 8791               (서버 다리)
#   실행:  python3 e2e_login.py [화면 주소=http://127.0.0.1:8790] [다리 주소=http://127.0.0.1:8791] [new|old]
#          new = 새 화면 + 새 서버(전체 흐름) / old = 화면이나 서버 한쪽이 예전일 때(예전 방식으로 그대로 되는지만)
#   비밀번호 · 이름은 줄거리(scenario.js)의 가짜 값. 실제 사이트에는 쓰지 않음.
import asyncio, json, sys, urllib.request
from playwright.async_api import async_playwright
SITE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8790'
API = sys.argv[2] if len(sys.argv) > 2 else 'http://127.0.0.1:8791'
MODE = sys.argv[3] if len(sys.argv) > 3 else 'new'
def ctl(**kw):
    req = urllib.request.Request(API + '/ctl', data=json.dumps(kw).encode(), method='POST')
    return json.loads(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req).read())
BAD = []
def ok(c, t, extra=''):
    if not c: BAD.append(t)
    print(('  통과  ' if c else '  틀림  ') + t + ('  ' + str(extra) if extra != '' else ''))
async def main():
    info = ctl(); link = info['link']; print('서버', info['ver'], '· 화면', SITE)
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': 1366, 'height': 900}); pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        async def rt(route):
            u = route.request.url
            if u.startswith('http://127.0.0.1:'): await route.continue_()
            else: await route.fulfill(body='', content_type='application/javascript')
        await pg.route('**/*', rt)
        st = lambda: pg.evaluate("()=>({biz:S&&S.biz, n:S&&(S.extBusy||[]).length, mine:S&&(S.extBusy||[]).filter(x=>x.biz===S.biz).length, masked:S&&(S.extBusy||[]).filter(x=>x.masked).length, h:S&&S.ui.loadH||'', wait:typeof BIZ_WAIT==='string'?BIZ_WAIT:'', rows:S&&S.rows.length, season:S&&S.ctxSeason})")
        async def login(pw, who='', name=''):
            await pg.goto(f'{SITE}/app.html?a={link}&api={API}/'); await pg.wait_for_selector('#adm-pw', timeout=15000)
            if who:
                await pg.select_option('#adm-who', who); await pg.wait_for_timeout(100)
                if name: await pg.select_option('#adm-name', label=name)
            await pg.fill('#adm-pw', pw); await pg.click('form[data-login] button[type=submit]')
            await pg.wait_for_function("()=>(typeof S!=='undefined')&&S&&S.rows&&ADMIN_KEY&&document.querySelector('#app')&&!document.querySelector('form[data-login]')", timeout=20000)
            await pg.evaluate("()=>{ document.querySelectorAll('#updLayer').forEach(x=>x.remove()); if(!window.__spy){ window.__spy=1; window.__renders=0; const r0=render; render=function(){ window.__renders++; return r0.apply(this,arguments); }; } }")
        fns = lambda: [x['fn'] + ('+opt' if x['opt'] else '') + f"({x['open']})" for x in ctl()['log']]

        # 0. 줄거리 자료를 화면이 한 번 다듬어 저장하게 둠(첫 로그인 뒤 저장이 나가면 자료가 바뀌어 「그대로」를 볼 수 없음)
        if MODE == 'new':
            ctl(delay=60); await login('masterpw1'); await pg.wait_for_timeout(3500)
            await pg.evaluate("()=>adminLogoutGo()"); await pg.wait_for_timeout(1200)
        # 1. 6시간 사본이 있는 로그인
        ctl(wait=300, clear=1, extra={'adminExtBusy': 1500}, delay=120)
        await login('masterpw1'); a = await st(); r0 = await pg.evaluate('__renders')
        if MODE == 'new':
            ok(a['n'] > 0, '로그인 직후: 받아 둔 다른 사업 배치로 먼저 그림', f"{a['n']}건")
            await pg.wait_for_function("()=>(window.__rpcLog||[]).some(x=>x.fn==='adminExtBusy')", timeout=8000); await pg.wait_for_timeout(100)
            c = await st(); L = fns(); print('   요청', L)
            ok(any(x.startswith('adminLoginLoad+opt') for x in L) and sum(1 for x in L if x.startswith('adminExtBusy')) == 1, '로그인에 나중에 받기 표시 · 따로 받기 한 번')
            ok(c['n'] == a['n'] and c['h'].count('.') == 1, '따로 받은 뒤 목록 유지 · 지문 두 조각', c['h'][:10] + '…')
            await pg.wait_for_timeout(1500)   # 로그인 뒤 저절로 나가는 다른 요청(민원 · 면접 · 개선 요청)이 끝난 뒤에 따로 봄
            ctl(extra={'adminExtBusy': 300})
            r1 = await pg.evaluate("()=>{ const n=__renders; xbLater({ xbLater:true, biz:S.biz, h:S.ui.loadH, extBusy:S.extBusy }); return n; }"); await pg.wait_for_timeout(1500)
            ok(await pg.evaluate('__renders') == r1, '목록이 같으면 화면을 다시 그리지 않음')
            r2 = await pg.evaluate("()=>{ const n=__renders; S.extBusy=[]; xbLater({ xbLater:true, biz:S.biz, h:S.ui.loadH, extBusy:[] }); return n; }"); await pg.wait_for_timeout(1500)
            ok(await pg.evaluate('__renders') == r2 + 1 and (await st())['n'] == a['n'], '목록이 달라졌으면 한 번만 다시 그림')
            r3 = await pg.evaluate("()=>{ const n=__renders; S.extBusy=[]; S.ui.drawer='x'; xbLater({ xbLater:true, biz:S.biz, h:S.ui.loadH, extBusy:[] }); return n; }"); await pg.wait_for_timeout(1500)
            ok(await pg.evaluate('__renders') == r3 and (await st())['n'] == a['n'], '학급 상세 창이 열려 있으면 목록만 끼우고 다시 그리지 않음')
            await pg.evaluate("()=>{ S.ui.drawer=''; }")
            ctl(extra={'adminExtBusy': 1500})
            same = await pg.evaluate("()=>run('adminLoad', ADMIN_KEY, false, S.ui.loadH).then(d=>!!d.same)")
            ok(same, '다음 자동 새로고침: 그대로')
            cache = await pg.evaluate("()=>{ const d=JSON.parse(sessionStorage.getItem('anc_admdata')||'{}'); return [d.xbLater===undefined, (d.extBusy||[]).length, d.h===S.ui.loadH]; }")
            ok(cache[0] and cache[1] == c['n'] and cache[2], '탭 저장소의 지난 자료도 채워 둠', cache)
        else:
            L = fns(); print('   요청', L)
            ok(a['n'] > 0 and not any(x.startswith('adminExtBusy') for x in L), '예전 방식: 로그인에서 바로 받고 따로 받기 없음', f"{a['n']}건")

        if MODE == 'new':
            # 2. 사본이 없는 로그인: 빈 목록으로 그린 뒤 채우고 다시 그림
            await pg.evaluate("()=>adminLogoutGo()"); await pg.wait_for_timeout(1200)
            ctl(wait=300, clear=1, dropCache='xb')
            await login('masterpw1'); a = await st(); r0 = await pg.evaluate('__renders')
            ok(a['n'] == 0, '사본이 없으면 빈 목록으로 먼저 그림')
            await pg.wait_for_function("()=>S.extBusy&&S.extBusy.length>0", timeout=8000); await pg.wait_for_timeout(100); c = await st()
            ok(c['n'] > 0 and await pg.evaluate('__renders') > r0, '따로 받은 뒤 목록을 끼우고 화면을 다시 그림', f"{c['n']}건")
            ok(await pg.evaluate("()=>run('adminLoad', ADMIN_KEY, false, S.ui.loadH).then(d=>!!d.same)"), '그 뒤 자동 새로고침: 그대로')

            # 3. 사업 바꾸기
            ctl(wait=300, clear=1)
            await pg.evaluate("()=>{ dirtyPayload=()=>false; bizGo('vac'); }")
            await pg.wait_for_function("()=>S.biz==='vac'&&!BIZ_WAIT", timeout=10000); a = await st()
            await pg.wait_for_function("()=>(window.__rpcLog||[])[0].fn==='adminExtBusy'", timeout=8000); await pg.wait_for_timeout(100); c = await st(); L = fns(); print('   요청', L)
            ok(any(x.startswith('adminSetBiz+opt(1)') for x in L), '사업 바꾸기: 나중에 받기 표시 · 다른 사업 파일을 열지 않음')
            ok(c['biz'] == 'vac' and c['n'] > 0 and c['mine'] == 0, '방학집중형: 따로 받은 목록에 자기 사업 학급이 없음', f"{c['n']}건")
            ok(await pg.evaluate("()=>run('adminLoad', ADMIN_KEY, false, S.ui.loadH).then(d=>!!d.same)"), '사업 바꾼 뒤 자동 새로고침: 그대로')

            # 4. 따로 받기가 오기 전에 다시 사업을 바꿈: 앞선 응답은 버림
            ctl(wait=300, clear=1, extra={'adminExtBusy': 2500})
            await pg.evaluate("()=>bizGo('anchor')"); await pg.wait_for_function("()=>S.biz==='anchor'&&!BIZ_WAIT", timeout=10000)
            await pg.evaluate("()=>bizGo('vac')"); await pg.wait_for_function("()=>S.biz==='vac'&&!BIZ_WAIT", timeout=10000)
            await pg.wait_for_timeout(4200); c = await st(); L = fns(); print('   요청', L)
            ok(c['biz'] == 'vac' and c['mine'] == 0 and c['n'] > 0, '빠르게 두 번 바꿔도 지금 사업 기준 목록만 남음', f"{c['n']}건 · 자기 사업 {c['mine']}")
            ok(await pg.evaluate("()=>run('adminLoad', ADMIN_KEY, false, S.ui.loadH).then(d=>!!d.same)"), '그 뒤 자동 새로고침: 그대로')

            # 5. 시기 바꾸기
            ctl(wait=300, clear=1, extra={'adminExtBusy': 600})
            await pg.evaluate("()=>bizGo('anchor')"); await pg.wait_for_function("()=>S.biz==='anchor'&&!BIZ_WAIT", timeout=10000); await pg.wait_for_timeout(1200)
            sk = await pg.evaluate("()=>{ const L=(S.seasons||[]).map(x=>x.k); return L.find(k=>k!==S.ctxSeason)||''; }")
            ctl(wait=300, clear=1)
            await pg.evaluate("(k)=>seasonGo(k)", sk); await pg.wait_for_function("(k)=>S.ctxSeason===k", arg=sk, timeout=10000)
            await pg.wait_for_function("()=>(window.__rpcLog||[])[0].fn==='adminExtBusy'", timeout=8000); await pg.wait_for_timeout(100); c = await st(); L = fns(); print('   요청', L)
            ok(any(x.startswith('adminSetSeason+opt') for x in L) and c['season'] == sk and c['n'] > 0, '시기 바꾸기: 나중에 받기 · 목록 유지', sk)
            ok(await pg.evaluate("()=>run('adminLoad', ADMIN_KEY, false, S.ui.loadH).then(d=>!!d.same)"), '시기 바꾼 뒤 자동 새로고침: 그대로')

            # 6. 새로고침(같은 접속)
            ctl(wait=300, clear=1)
            await pg.reload(); await pg.wait_for_function("()=>(typeof S!=='undefined')&&S&&S.rows&&ADMIN_KEY", timeout=15000)
            await pg.wait_for_function("()=>(window.__rpcLog||[]).some(x=>x.fn==='adminExtBusy')", timeout=10000); await pg.wait_for_timeout(100); c = await st(); L = fns(); print('   요청', L)
            ok(any(x.startswith('adminLoad+opt') for x in L) and c['biz'] == 'anchor' and c['n'] > 0, '새로고침: 나중에 받기 · 앵커늘봄 공개 시기로')
            ok(await pg.evaluate("()=>run('adminLoad', ADMIN_KEY, false, S.ui.loadH).then(d=>!!d.same)"), '새로고침 뒤 자동 새로고침: 그대로')

            # 7. 대학 계정: 가린 목록
            await pg.evaluate("()=>adminLogoutGo()"); await pg.wait_for_timeout(1200)
            ctl(wait=300, clear=1)
            await login('orgadmin1', 'anchor', '상명담당'); 
            await pg.wait_for_function("()=>(window.__rpcLog||[]).some(x=>x.fn==='adminExtBusy')", timeout=8000); await pg.wait_for_timeout(100); c = await st()
            ok(c['n'] > 0 and c['masked'] == c['n'], '대학 계정: 따로 받은 목록도 모두 가린 목록', f"{c['n']}건")
        print('   화면 오류', errs[:3]); ok(not errs, '화면 오류 없음')
        await b.close()
    print('\n틀린 곳 %d개' % len(BAD) if BAD else '\n모두 통과'); sys.exit(1 if BAD else 0)
asyncio.run(main())
