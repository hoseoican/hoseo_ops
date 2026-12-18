# 시험 13: 강사 면접 두 목록의 머리글 정렬 · 거르기 (화면 11.382)
#  - 회차 신청자: 정렬(이름 · 면접 일시 · 지역), 거르기(지역 · 이름=기존/신규 · 이력서), 조건 칩 · 필터 해제, 회차 · 상태 칸은 정렬만
#  - 신규 등록자: 드롭다운 5개 없음, 분야 · 대학 거르기, 정렬
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *
from ft2_admin import info, SEEDJS

ok_all = True
def check(label, cond, extra=''):
    global ok_all
    ok_all = ok_all and bool(cond)
    print(('  통과 ' if cond else '  실패 ') + label + (' · ' + str(extra) if extra != '' else ''))
NAMES = "()=>[...document.querySelectorAll('tbody tr:not(.cmprow) td b, tbody tr:not(.cmprow) .ivr-nm')].map(b=>b.textContent.trim()).filter(x=>/^[가-힣]{2,4}$/.test(x))"

async def main():
    log = []
    async with async_playwright() as p:
        b, ctx = await new_ctx(p)
        await seed(ctx, [round_rec()])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        X = dict(rid='ivr-t1', day=day(7), A=info('홍길동', '010-1111-0001'), B=info('김하늘', '010-1111-0002', main='체육', subj={'체육': ['뉴스포츠']}, rg2='아산시', univ='상명대학교'),
                 D=info('이하은', '010-1111-0004', rg2='아산시'), E=info('최가람', '010-1111-0005', main='문화예술', subj={'문화예술': ['미술']}))
        await sp.evaluate(SEEDJS, X)
        ap = await admin_page(ctx, log)
        await ap.evaluate("()=>{ S.ui.ivF=''; S.ui.ivRid='ivr-t1'; render(); }"); await ap.wait_for_timeout(400)
        n0 = await ap.evaluate(NAMES); print('    회차 신청자:', n0)
        heads = await ap.evaluate("()=>[...document.querySelectorAll('table.noenh thead th')].map(t=>t.innerText.replace(/\\s+/g,' ').trim()+(t.querySelector('.cfbtn')?'[거르기]':'')+(t.querySelector('.thsort')?'[정렬]':''))")
        check('머리글: 상태는 정렬만 · 지역은 정렬+거르기 · 휴대폰은 이름 칸에(11.401)', any(h.startswith('진행 상태') and '[정렬]' in h and '[거르기]' not in h for h in heads) and any(h.startswith('지역') and '[거르기]' in h for h in heads) and any(h.startswith('이름 · 휴대폰') for h in heads), heads)
        await ap.click('[data-act="ivsortk"][data-v="name"]'); await ap.wait_for_timeout(200)
        n1 = await ap.evaluate(NAMES); check('이름 정렬(가나다)', n1 == sorted(n1), n1)
        await ap.click('[data-act="ivsortk"][data-v="name"]'); await ap.wait_for_timeout(200)
        n2 = await ap.evaluate(NAMES); check('이름 정렬 두 번 = 내림', n2 == sorted(n2, reverse=True), n2)
        await ap.click('[data-act="ivsortk"][data-v="name"]'); await ap.wait_for_timeout(200)
        n3 = await ap.evaluate(NAMES); check('세 번 = 원래 순서', n3 == n0, n3)
        # 지역 거르기
        await ap.click('.cfbtn[data-t="ivr"][data-k="region"]'); await ap.wait_for_timeout(200)
        vals = await ap.evaluate("()=>[...document.querySelectorAll('.cfpop-l label')].map(l=>l.dataset.v+':'+l.querySelector('em').textContent)")
        print('    지역 값:', vals)
        await ap.evaluate("()=>{ document.querySelectorAll('.cfpop-l label').forEach(l=>{ l.querySelector('input').checked=l.dataset.v.includes('아산'); }); }")
        await ap.click('.cfpop [data-x="ok"]'); await ap.wait_for_timeout(250)
        n4 = await ap.evaluate(NAMES); bar = await ap.evaluate("()=>{ const f=document.querySelector('.factive'); return f?f.innerText.replace(/\\s+/g,' '):''; }")
        check('지역=아산 거르기 · 조건 칩', n4 and all(x in ('박서준', '이하은') for x in n4) and '지역' in bar, (n4, bar))
        sel = await ap.evaluate("()=>{ S.ui.ivSel={}; ivListL(ivListBase()).forEach(a=>S.ui.ivSel[a.id]=true); return ivSelL().map(a=>a.name); }")
        check('선택 · 처리 목록도 보이는 줄만', sorted(sel) == sorted(n4), sel)
        await ap.click('.factive [data-act="ivrcfx"]'); await ap.wait_for_timeout(200)
        n5 = await ap.evaluate(NAMES); check('필터 해제 → 다시 전체', sorted(n5) == sorted(n0), n5)
        # 이름 칸 = 기존 · 신규 · 이력서
        await ap.click('.cfbtn[data-t="ivr"][data-k="name"]'); await ap.wait_for_timeout(200)
        vals = await ap.evaluate("()=>[...document.querySelectorAll('.cfpop-l label')].map(l=>l.dataset.v)")
        check('이름 칸 거르기 값(신규 · 이력서 상태)', '신규' in vals and any('이력서' in v for v in vals), vals)
        await ap.keyboard.press('Escape')
        # 신규 등록자 목록
        await ap.evaluate("()=>{ S.ui.ivF='pall'; render(); }"); await ap.wait_for_timeout(300)
        sels = await ap.evaluate("()=>[...document.querySelectorAll('select[data-ivqf]')].length")
        check('신규 등록자: 드롭다운 5개 없음', sels == 0, sels)
        m0 = await ap.evaluate("()=>[...document.querySelectorAll('.ivqlist tbody tr.ivqrowc td:nth-child(2) b')].map(b=>b.textContent)"); print('    신규 등록자:', m0)
        await ap.click('.cfbtn[data-t="ivq"][data-k="field"]'); await ap.wait_for_timeout(200)
        vals = await ap.evaluate("()=>[...document.querySelectorAll('.cfpop-l label')].map(l=>l.dataset.v)")
        check('분야 값이 분야 순서대로', vals == [v for v in ['창의과학', '문화예술', '체육', '교과교육', '기후환경', '학교적응정서', '인문사회'] if v in vals], vals)
        await ap.evaluate("()=>{ document.querySelectorAll('.cfpop-l label').forEach(l=>{ l.querySelector('input').checked=l.dataset.v==='체육'; }); }")
        await ap.click('.cfpop [data-x="ok"]'); await ap.wait_for_timeout(250)
        m1 = await ap.evaluate("()=>[...document.querySelectorAll('.ivqlist tbody tr.ivqrowc td:nth-child(2) b')].map(b=>b.textContent)")
        check('분야=체육 거르기', m1 == ['김하늘'], m1)
        await ap.click('.factive [data-act="ivqcfx"]'); await ap.wait_for_timeout(200)
        await ap.click('.cfbtn[data-t="ivq"][data-k="name"]'); await ap.wait_for_timeout(200)
        vals = await ap.evaluate("()=>[...document.querySelectorAll('.cfpop-l label')].map(l=>l.dataset.v)")
        check('이름 칸에 대학(상명대 등) 값', any('상명' in v for v in vals), vals)
        await ap.keyboard.press('Escape')
        await ap.click('[data-act="ivsortk"][data-t="ivq"][data-v="name"]'); await ap.wait_for_timeout(200)
        m2 = await ap.evaluate("()=>[...document.querySelectorAll('.ivqlist tbody tr.ivqrowc td:nth-child(2) b')].map(b=>b.textContent)")
        check('신규 등록자 이름 정렬', m2 == sorted(m2) and len(m2) == len(m0), m2)
        await ap.screenshot(path=SHOTS + '/ft13.png', full_page=False)
        await b.close()
    errs = [x for x in log if 'PAGEERROR' in x]
    check('페이지 오류 없음', not errs, errs[:3])
    print('전체', '통과' if ok_all else '실패')
asyncio.run(main())
