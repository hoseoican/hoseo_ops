# 시험 1: 신규 강사 등록 화면 — 빈 칸이 있으면 제출이 막히는지, 「해당 없음」, 다 채우면 진짜 서버에 들어가는지
import asyncio, base64, json, struct, sys, zlib
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *

def png(path, w=300, h=400):
    raw = b''.join(b'\x00' + bytes([(x * 7) % 256, (y * 3) % 256, 120]) * 0 + bytes([((x + y) % 200), 120, 180] * 1) * w for y in range(h) for x in [0])
    def ch(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw)) + ch(b'IEND', b''))

NEED = "()=>({n:(document.querySelector('#ivq-needbox b')||{}).textContent||'', miss:[...document.querySelectorAll('.ivq [data-miss]')].map(e=>e.dataset.need), chips:[...document.querySelectorAll('.ivqneed-c')].map(e=>e.textContent), toast:(document.querySelector('.toast')||document.querySelector('#toast')||{}).textContent||''})"

async def main():
    png(SHOTS + '/ph.png')
    log = []
    async with async_playwright() as p:
        b, ctx = await new_ctx(p)
        await seed(ctx, [round_rec()])
        pg = await teacher_page(ctx, log)
        await pg.wait_for_timeout(600)
        print('form shown:', await pg.evaluate("()=>[!!document.querySelector('.ivq'), document.querySelector('.ivqwarn').textContent.slice(0,60), document.querySelectorAll('.ivqna-ck').length]"))
        # 1) 아무것도 안 채우고 제출
        await pg.click('[data-act="ivqsend"]'); await pg.wait_for_timeout(500)
        r = await pg.evaluate(NEED); print('empty submit →', r['n'], '| marks', len(r['miss']), '| chips', len(r['chips'])); print('   chips:', r['chips'])
        print('   server calls so far:', await pg.evaluate("()=>window.__CALLS"))
        # 2) 칸 채우기
        async def ty(sel, v):
            await pg.fill(sel, v); await pg.wait_for_timeout(40)
        await ty('[data-ivq="name"]', '홍길동'); await ty('[data-ivq="phone"]', '010-2345-6789'); await ty('[data-ivq="email"]', 'hong@example.com')
        await pg.fill('[data-ivq="birth"]', '1992-03-04'); await ty('[data-ivq="aff"]', '프리랜서'); await ty('[data-ivq="job"]', '전문강사')
        await pg.set_input_files('#ivq-photo', SHOTS + '/ph.png'); await pg.wait_for_timeout(500)
        await pg.select_option('[data-ivqs="rg1"]', '충청남도'); await pg.wait_for_timeout(150); await pg.select_option('[data-ivqs="rg2"]', '천안시'); await pg.wait_for_timeout(150)
        await ty('[data-ivq="addr"]', '서북구 불당동')
        for k, v in [('univ', '호서대학교'), ('role', '주강사'), ('main', '창의과학')]:
            await pg.click(f'[data-act="ivqchip"][data-k="{k}"][data-v="{v}"]'); await pg.wait_for_timeout(120)
        await pg.click('[data-act="ivqsubj"][data-f="창의과학"][data-v="코딩"]'); await pg.wait_for_timeout(120)
        await pg.click('[data-act="ivqchip"][data-k="area"][data-v="충청남도 천안시"]'); await pg.wait_for_timeout(120)
        await pg.click('[data-act="ivqchip"][data-k="car"][data-v="보유"]'); await pg.wait_for_timeout(120)
        await pg.click('[data-act="ivqchip"][data-k="oiv"][data-v="no"]'); await pg.wait_for_timeout(120)   # 다른 대학 면접 여부 (서버 2026.12.11-1)
        await pg.select_option('[data-ivqs="degree"]', '학사 졸업'); await pg.wait_for_timeout(150)
        await ty('[data-ivqr="edu|0|p"]', '2011.03. ~ 2015.02.'); await ty('[data-ivqr="edu|0|s"]', '호서대학교')   # 전공은 일부러 비움
        await ty('[data-ivq="intro"]', '안녕하세요. 코딩을 가르칩니다.'); await ty('[data-ivq="cdesc"]', '2025년 천안초 방과후 코딩 강사')
        await ty('#ivq-pin', '123456'); await ty('#ivq-pin2', '123456')
        r = await pg.evaluate(NEED); print('after basic fill →', r['n']); print('   chips:', r['chips'])
        # 3) 학력 쓰다 만 줄 · 자격증 · 경력이 남은 채 제출 → 막힘
        await pg.click('[data-act="ivqsend"]'); await pg.wait_for_timeout(500)
        r = await pg.evaluate(NEED); print('partial submit → blocked:', r['n'], '| red marks:', r['miss'])
        await pg.wait_for_timeout(700); await pg.screenshot(path=SHOTS + '/f1_blocked.png', full_page=True)
        await ty('[data-ivqr="edu|0|m"]', '컴퓨터공학과')
        # 자격증: 한 칸만 쓰면 막힘 → 「해당 없음」 체크(적은 것 지울지 물음)
        await ty('[data-ivqr="cert|0|n"]', '정보처리기사')
        r = await pg.evaluate(NEED); print('cert half row →', [c for c in r['chips'] if '자격증' in c])
        await pg.click('[data-ivqno="cert"]'); await pg.wait_for_timeout(300)
        print('cert 해당 없음:', await pg.evaluate("()=>[ivqF().noCert, JSON.stringify(ivqF().cert), !!document.querySelector('[data-need=cert] .ivqna'), document.querySelector('[data-need=cert] .ivqna-ck input').checked]"))
        # 경력: 「해당 없음」 → 교육 경력 0 고정, 다시 풀고 3칸 채우기
        await pg.click('[data-ivqno="career"]'); await pg.wait_for_timeout(300)
        print('career 해당 없음:', await pg.evaluate("()=>[ivqF().noCareer, ivqF().years, !!document.querySelector('[data-need=career] .ivqna'), !!document.querySelector('[data-ivq=years]')]"))
        r = await pg.evaluate(NEED); print('   left:', r['chips'])
        await pg.click('[data-ivqno="career"]'); await pg.wait_for_timeout(300)
        for i in range(3):
            await ty(f'[data-ivqr="career|{i}|p"]', '2025.03. ~ 2025.12.'); await ty(f'[data-ivqr="career|{i}|s"]', '천안초등학교'); await ty(f'[data-ivqr="career|{i}|m"]', '방과후 코딩 강사')
        r = await pg.evaluate(NEED); print('career typed, years empty →', r['chips'])
        await ty('[data-ivq="years"]', '2')
        # 서명 · 동의
        await pg.locator('#ivq-sign').scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
        box = await pg.locator('#ivq-sign').bounding_box()
        await pg.mouse.move(box['x'] + 40, box['y'] + 50); await pg.mouse.down()
        for i in range(1, 30): await pg.mouse.move(box['x'] + 40 + i * 6, box['y'] + 50 + (i % 5) * 9)
        await pg.mouse.up(); await pg.wait_for_timeout(200)
        r = await pg.evaluate(NEED); print('before agree →', r['n'], r['chips'])
        await pg.check('[data-ivq="agree"]'); await pg.wait_for_timeout(200)
        r = await pg.evaluate(NEED); print('all filled →', r['n'], '| red marks left:', r['miss'], '| box ok:', await pg.evaluate("()=>document.getElementById('ivq-needbox').classList.contains('ok')"))
        await pg.screenshot(path=SHOTS + '/f1_ready.png', full_page=True)
        # 4) 제출 → 진짜 서버 검사 통과 → 접수
        await pg.click('[data-act="ivqsend"]'); await pg.wait_for_timeout(900)
        print('submit → modal:', await pg.evaluate("()=>(document.querySelector('.ivqdm')||{}).innerText||'(없음)'"))
        D = await db(pg); a = [o for o in D if o['kind'] == 'app'][0]
        print('server record:', {k: a.get(k) for k in ['mode', 'status', 'rid', 'name', 'phone', 'email', 'years', 'region', 'field']})
        cv = a['cv']; print('   cv:', {k: cv.get(k) for k in ['noCert', 'cert', 'noCareer', 'edu', 'degree', 'car', 'aff', 'job', 'addr']}, '| career rows', len(cv['career']), '| photo/sign', bool(cv.get('photoId')), bool(cv.get('signId')))
        # 5) 바로 면접 시간 고르기
        await pg.click('[data-act="ivqdonego"]'); await pg.wait_for_timeout(500)
        await pg.click('.ivchg .ivsl:not([disabled])'); await pg.wait_for_timeout(200)
        await pg.click('.ivchg [data-act="ivqgo"]'); await pg.wait_for_timeout(900)
        D = await db(pg); a = [o for o in D if o['kind'] == 'app'][0]
        print('after picking time:', {k: a.get(k) for k in ['mode', 'status', 'rid', 'slot', 'poolAt']}, '| cv kept:', bool(a.get('cv')), '| records:', len([o for o in D if o['kind'] == 'app']))
        print('teacher card:', (await pg.evaluate("()=>[...document.querySelectorAll('.ivtc, .ivc3')].map(e=>e.innerText.replace(/\\n+/g,' / ').slice(0,200))")))
        print('old direct form hidden:', await pg.evaluate("()=>!document.querySelector('[data-act=\"ivpsend\"]')"), '| pool form hidden:', await pg.evaluate("()=>!document.querySelector('.ivq')"))
        await pg.screenshot(path=SHOTS + '/f1_after.png', full_page=True)
        print('server log:', await pg.evaluate("()=>window.__SRV.__log"))
        print('LOG', [l for l in log])
        await b.close()

if __name__ == '__main__':
    asyncio.run(main())
