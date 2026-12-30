# 시험 20: 평가 · 결과 › 평가 결과 — 면접일 칸의 회차 이름표 · 같은 날 두 회차면 회차별 표 (화면 11.565)
#  - 여러 회차가 같은 기간에 함께 진행됨: 면접일 칸은 날짜순 그대로, 칸마다 그날 면접이 있는 회차 이름표
#  - 한 회차인 날: 요약 줄에 날짜 + 이름표 + 회차 제목 · 장소. 두 회차인 날: 회차마다 제목 줄과 표(심사위원 칸 · 입력 수를 따로 셈)
#  - 엑셀에 「회차」 칸. 이름 · 번호는 모두 시험용
#   OPS_SERVER=/경로/운영관리_Code.gs python3 fulltest/ft20_rsround.py
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *

ok_all = True
def check(label, cond, extra=''):
    global ok_all
    ok_all = ok_all and bool(cond)
    print(('  통과 ' if cond else '  실패 ') + label + (' · ' + str(extra)[:420] if (extra != '' and not cond) else ''))

# 회차 4개(신청 기간이 늦은 순 = 화면의 회차 순서): 대면 · 온라인 · 연수 · 괄호 이름이 없는 긴 제목
ROUNDS = [('ivr-a', '2026 강사면접(대면)', '본관 101호'), ('ivr-b', '2027 지역형 강사전용 (온라인)', '화상 면접'), ('ivr-c', '2026 강사면접 (연수)', '연수원'), ('ivr-d', '2027 상반기 서북부권 주강사 통합 면접', '')]
# [이름, 회차, 오늘부터 며칠, 시간, 상태, {심사위원: 합계}]
APPS = [
    ('홍길동', 'ivr-a', -3, '10:00', 'pass', {'가심사': 88, '나심사': 84}), ('김하늘', 'ivr-a', -3, '10:15', 'done', {'가심사': 76, '나심사': 80}),
    ('최구름', 'ivr-b', 0, '10:00', 'done', {'다심사': 91, '라심사': 87, '마심사': 90}), ('이바다', 'ivr-b', 0, '10:15', 'done', {'다심사': 74, '라심사': 78}),
    ('박새벽', 'ivr-b', 0, '10:30', 'ok', {}), ('정가람', 'ivr-b', 0, '10:45', 'ok', {}),
    ('한나래', 'ivr-a', 2, '10:00', 'done', {'가심사': 85, '나심사': 81}), ('윤다온', 'ivr-a', 2, '10:15', 'ok', {}), ('서마루', 'ivr-a', 2, '10:30', 'sent', {}),
    ('강이슬', 'ivr-b', 2, '10:00', 'done', {'다심사': 70}), ('문라온', 'ivr-b', 2, '10:15', 'done', {'다심사': 92}),
    ('임한결', 'ivr-c', 5, '14:00', 'sent', {}), ('오보람', 'ivr-d', 6, '09:00', 'ok', {}),
]
MAKE = """(X)=>{ const S0=window.__SRV, ids=[], H=['09','10','11','13','14','15','16','17'], M=['00','15','30','45'], C={};
  X.A.forEach((a,i)=>{ const c=C[a[1]]=(C[a[1]]||0); C[a[1]]++; ids.push(S0.ivApply({rid:a[1],name:a[0],phone:'010-6900-'+String(i+1).padStart(4,'0'),agree:true,pin:'123456',region:'충청남도 천안시',field:'창의과학',years:'2',mode:'slot',slot:X.d7+' '+H[Math.floor(c/4)]+':'+M[c%4]}).app.id); });
  const L=S0.__get(); X.A.forEach((a,i)=>{ const o=L.find(x=>x.id===ids[i]); o.slot=X.days[i]+' '+a[3]; o.status=a[4]; const sc={}; Object.keys(a[5]).forEach(j=>{ const t=a[5][j]; sc[j]={by:j,pos:'연구교수',items:[Math.round(t/2),t-Math.round(t/2)],total:t,memo:'',at:'x'}; }); if(Object.keys(sc).length) o.scores=sc; });
  S0.__set(L); return ids; }"""
CHIPS = """()=>[...document.querySelectorAll('.rs .ivdc')].map(b=>({d:b.dataset.v, on:b.getAttribute('aria-pressed'), b:b.querySelector('b').textContent, i:b.querySelector('i').textContent,
  tags:[...b.querySelectorAll('.rsr-tags .ivrc')].map(t=>({c:(t.className.match(/c\\d/)||[''])[0], vis:(t.querySelector('[aria-hidden]')?t.querySelector('[aria-hidden]').textContent+[...t.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(''):t.textContent), sr:(t.querySelector('.sr-only')||{}).textContent||'', tip:t.title}))}))"""
VIEW = """()=>({sum:[...document.querySelectorAll('.rs-sum')].map(e=>e.innerText.replace(/\\s+/g,' ').trim())[0], l1:[...document.querySelectorAll('.rs-sum .rsr-l')].map(e=>e.innerText.replace(/\\s+/g,' ').trim()),
  blocks:[...document.querySelectorAll('.rsr-blk')].map(k=>({tag:(k.querySelector('.rsr-hd .ivrc')||{}).textContent, h3:(k.querySelector('h3')||{}).textContent, hd:k.querySelector('.rsr-hd').innerText.replace(/\\s+/g,' ').trim()})),
  tables:[...document.querySelectorAll('.rs-t')].map(t=>({label:t.getAttribute('aria-label')||'', head:[...t.querySelectorAll('thead th')].map(h=>h.textContent.replace(/\\s+/g,' ').trim()), rows:[...t.querySelectorAll('tbody tr:not(.rs-d)')].map(r=>[r.querySelector('.t').textContent, r.querySelector('.rs-nm b').textContent, r.querySelector('td .ivp').textContent])}))})"""

async def main():
    log = []
    async with async_playwright() as p:
        b, ctx = await new_ctx(p, width=1366, height=950)
        R = []
        for i, (rid, t, pl) in enumerate(ROUNDS):
            r = round_rec(rid); r['title'] = t; r['place'] = pl; r['from'] = day(-9 - i); r['to'] = day(9); r['days'] = [{'d': day(7), 'sp': '09:00-12:00, 13:00-18:00'}]; R.append(r)
        await seed(ctx, R)
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        await sp.evaluate(MAKE, dict(A=[list(a) for a in APPS], d7=day(7), days=[day(a[2]) for a in APPS]))
        adm = await admin_page(ctx, log); await adm.wait_for_timeout(500)
        await adm.evaluate("()=>{ S.ui.ivTab='judge'; S.ui.ivJdSub='res'; render(); }"); await adm.wait_for_timeout(400)
        D = {k: day(k) for k in (-3, 0, 2, 5, 6)}

        # ── 1. 면접일 칸: 날짜순 그대로 + 회차 이름표 ──
        C = await adm.evaluate(CHIPS)
        check('면접일 칸은 날짜순 5개', [c['d'] for c in C] == [D[-3], D[0], D[2], D[5], D[6]], [c['d'] for c in C])
        check('칸마다 평가/전체 인원 · 오늘 표시', [c['i'].split(' · ')[-1] for c in C] == ['2/2', '2/4', '3/5', '0/1', '0/1'] and '오늘' in C[1]['i'], [c['i'] for c in C])
        check('한 회차인 날: 그 회차 이름표 하나(색은 회차 순서)', [[(t['c'], t['vis']) for t in c['tags']] for c in (C[0], C[1], C[3])] == [[('c0', '대면')], [('c1', '온라인')], [('c2', '연수')]], [c['tags'] for c in C[:2]])
        check('두 회차인 날: 이름표 둘 · 회차별 인원', [(t['c'], t['vis']) for t in C[2]['tags']] == [('c0', '대면 3명'), ('c1', '온라인 2명')], C[2]['tags'])
        check('긴 회차 이름은 가운데를 줄이고 전체 이름을 읽기용 글자 · 풍선 도움말로', C[4]['tags'][0]['vis'] == '2027…통합 면접' and C[4]['tags'][0]['sr'] == '2027 상반기 서북부권 주강사 통합 면접' and C[4]['tags'][0]['tip'].startswith('2027 상반기 서북부권 주강사 통합 면접'), C[4]['tags'])
        check('이름표 풍선 도움말: 회차 제목 · 장소', C[0]['tags'][0]['tip'].startswith('2026 강사면접(대면) · 본관 101호'), C[0]['tags'][0]['tip'])

        # ── 2. 한 회차인 날(처음 열리는 날 = 결정 대기가 있는 가장 이른 날) ──
        V = await adm.evaluate(VIEW)
        check('처음: 결정 대기가 있는 가장 이른 날이 골라짐', [c['on'] for c in C] == ['true', 'false', 'false', 'false', 'false'])
        check('요약 첫 줄: 날짜 + 이름표 + 회차 제목 · 장소(괄호 이름은 겹쳐 쓰지 않음)', len(V['l1']) == 2 and V['l1'][0].endswith('대면 2026 강사면접 · 본관 101호') and '(대면)' not in V['l1'][0], V['l1'])
        check('요약 둘째 줄: 인원 · 심사위원', '면접자 2명 · 평가 받은 면접자 2명' in V['l1'][1] and '가심사' in V['l1'][1] and '나심사' in V['l1'][1], V['l1'])
        check('표 하나 · 회차 제목 줄 없음 · 심사위원 칸은 그 회차 심사위원', len(V['tables']) == 1 and not V['blocks'] and V['tables'][0]['head'] == ['시간', '면접자', '가심사', '나심사', '평균 / 100', '입력', '결정'], V['tables'])

        # ── 3. 두 회차인 날: 회차마다 제목 줄과 표 ──
        await adm.click(f'.rs .ivdc[data-v="{D[2]}"]'); await adm.wait_for_timeout(300)
        V = await adm.evaluate(VIEW)
        check('요약: 회차 2개 · 합계 인원', '회차 2개 · 면접자 5명 · 평가 받은 면접자 3명' in V['sum'] and not V['l1'], V['sum'])
        check('회차 제목 줄 둘: 이름표 + 제목 · 장소 + 인원 + 심사위원', [(k['tag'], k['h3']) for k in V['blocks']] == [('대면', '2026 강사면접 · 본관 101호'), ('온라인', '2027 지역형 강사전용 · 화상 면접')] and '면접자 3명 · 평가 받은 면접자 1명' in V['blocks'][0]['hd'] and '면접자 2명 · 평가 받은 면접자 2명' in V['blocks'][1]['hd'] and '다심사' in V['blocks'][1]['hd'] and '가심사' not in V['blocks'][1]['hd'], V['blocks'])
        check('표 둘: 심사위원 칸이 회차마다 따로', [t['head'][2:-3] for t in V['tables']] == [['가심사', '나심사'], ['다심사']], [t['head'] for t in V['tables']])
        check('표 이름(읽기용): 회차 이름', [t['label'] for t in V['tables']] == ['대면 회차 평가 결과', '온라인 회차 평가 결과'], [t['label'] for t in V['tables']])
        check('입력 수도 회차 심사위원 기준(다른 회차 심사위원은 세지 않음)', V['tables'][0]['rows'] == [['10:00', '한나래', '2/2'], ['10:15', '윤다온', '0/2'], ['10:30', '서마루', '0/2']] and V['tables'][1]['rows'] == [['10:00', '강이슬', '1/1'], ['10:15', '문라온', '1/1']], [t['rows'] for t in V['tables']])

        # ── 4. 정렬 · 펼치기 · 결정은 표마다 그대로 ──
        await adm.click('[data-act="ivrssort"][data-v="avg"]'); await adm.wait_for_timeout(250)
        V = await adm.evaluate(VIEW)
        check('평균 높은 순: 표마다 따로 정렬', [r[1] for r in V['tables'][1]['rows']] == ['문라온', '강이슬'] and V['tables'][0]['rows'][0][1] == '한나래', [t['rows'] for t in V['tables']])
        fo = await adm.evaluate("()=>{ const a=document.activeElement; return [a.dataset&&a.dataset.act, a.dataset&&a.dataset.v]; }")
        check('정렬 단추를 누른 뒤 포커스가 그 단추에', fo == ['ivrssort', 'avg'], fo)
        ids = await adm.evaluate("()=>Object.fromEntries(ivAll('app').map(a=>[a.name,a.id]))")
        await adm.click(f'[data-act="ivrsopen"][data-v="{ids["문라온"]}"]'); await adm.wait_for_timeout(250)
        dt = await adm.evaluate("()=>{ const r=document.querySelector('tr.rs-d'); return r?[r.querySelector('td').colSpan, [...r.querySelectorAll('.rs-it thead th')].map(h=>h.textContent), r.closest('table').getAttribute('aria-label')]:null; }")
        check('둘째 표에서 펼치기: 그 회차 심사위원 점수만 · 칸 수가 표와 맞음', dt == [6, ['문항', '다심사'], '온라인 회차 평가 결과'], dt)
        await adm.click(f'[data-act="ivdec"][data-v="{ids["문라온"]}"][data-s="hold"]'); await adm.wait_for_timeout(900)
        st = (await adm.evaluate("(id)=>window.__SRV.__get().find(o=>o.id===id).status", ids['문라온']))
        check('둘째 표에서 결정(보류) 저장', st == 'hold', st)

        # ── 5. 자판: 면접일 칸을 Enter 로 눌러도 포커스가 그 칸에 남음 ──
        await adm.focus(f'.rs .ivdc[data-v="{D[0]}"]'); await adm.keyboard.press('Enter'); await adm.wait_for_timeout(300)
        fo = await adm.evaluate("()=>{ const a=document.activeElement; return [a.dataset&&a.dataset.act, a.dataset&&a.dataset.v, a.getAttribute&&a.getAttribute('aria-pressed')]; }")
        check('면접일 칸을 자판으로 눌러도 포커스 유지 · 눌림 상태', fo == ['ivjd', D[0], 'true'], fo)
        V = await adm.evaluate(VIEW)
        check('한 회차인 날로 바꾸면 표 하나(심사위원 3명 칸)', len(V['tables']) == 1 and V['tables'][0]['head'][2:-3] == ['다심사', '라심사', '마심사'] and V['l1'][0].endswith('온라인 2027 지역형 강사전용 · 화상 면접'), [V['l1'], V['tables'][0]['head']])

        # ── 6. 엑셀: 「회차」 칸 · 줄 순서는 회차 → 시간 ──
        X = await adm.evaluate("(d)=>{ S.ui.ivJD=d; return ivRsXlsRows(); }", D[2])
        check('엑셀 요약: 회차 칸 · 심사위원은 그날 전체', X['n'] == 3 and X['A'][0] == ['면접일', '회차', '시간', '면접자', '구분', '가심사', '나심사', '다심사', '평균', '입력 심사위원 수'], X['A'][0])
        check('엑셀 요약: 회차 → 시간 순 · 회차 제목 전체', [r[1:4] for r in X['A'][1:]] == [['2026 강사면접(대면)', '10:00', '한나래'], ['2027 지역형 강사전용 (온라인)', '10:00', '강이슬'], ['2027 지역형 강사전용 (온라인)', '10:15', '문라온']], X['A'][1:])
        check('엑셀 문항별: 회차 칸 · 점수 한 건이 한 줄', X['B'][0][:6] == ['면접일', '회차', '시간', '면접자', '심사위원', '직위'] and len(X['B']) == 5 and [r[1] for r in X['B'][1:]].count('2026 강사면접(대면)') == 2, X['B'][:2])
        X1 = await adm.evaluate("(d)=>{ S.ui.ivJD=d; return ivRsXlsRows(); }", D[-3])
        check('엑셀(한 회차인 날): 그 회차 심사위원만', X1['A'][0][5:7] == ['가심사', '나심사'] and len(X1['A'][0]) == 9 and [r[1] for r in X1['A'][1:]] == ['2026 강사면접(대면)'] * 2, X1['A'])

        # ── 7. 함께 쓰는 보조 함수: 신청자 탭의 회차 표시는 그대로 · 회차 제목 다듬기 ──
        H = await adm.evaluate("""()=>{ const h=document.createElement('div'); h.innerHTML=ivRChip({rid:'ivr-b'}); const e=h.firstElementChild; h.innerHTML=ivRChip({rid:'ivr-d'}); const g=h.firstElementChild;
          return {chip:[e.className, e.textContent, e.title.startsWith('2027 지역형 강사전용 (온라인) · 화상 면접'), e.children.length], long:[g.textContent, g.children.length], none:ivRChip({rid:'없는회차'}), tagNone:ivRTag(null),
            rl:[ivRLong({title:'2026 강사면접(대면)'}), ivRLong({title:'2027 지역형(일부 제외) 강사전용 (온라인)'}), ivRLong({title:'(온라인)'}), ivRLong({title:'괄호 없는 제목'}), ivRLong({})]}; }""")
        check('신청자 탭 회차 표시(ivRChip)는 예전 그대로(줄이지 않음)', H['chip'] == ['ivrc c1', '온라인', True, 0] and H['long'] == ['2027 상반기 서북부권 주강사 통합 면접', 0] and H['none'] == '' and H['tagNone'] == '', H)
        check('회차 제목에서 끝 괄호 이름만 뺌', H['rl'] == ['2026 강사면접', '2027 지역형(일부 제외) 강사전용', '(온라인)', '괄호 없는 제목', '회차'], H['rl'])
        G = await adm.evaluate("(X)=>[ivRsGroups(ivRsOn(X[0])).map(z=>[z.r.id,z.nm,z.L.length]), ivRsGroups(ivRsOn(X[1])).map(z=>[z.r.id,z.nm,z.L.length]), ivBrkNames(['2027 상반기 서북부권 주강사 통합 면접','2027 상반기 동남부권 주강사 통합 면접','온라인'])]", [D[2], D[6]])
        check('회차별 묶음: 회차 순서 · 이름표 이름 · 인원', G[0] == [['ivr-a', '대면', 3], ['ivr-b', '온라인', 2]] and G[1] == [['ivr-d', '2027…통합 면접', 1]], G[:2])
        check('같은 날 긴 이름끼리 줄인 결과가 같으면 구분될 때까지 앞부분을 늘림', G[2] == ['2027 상반기 서…통합 면접', '2027 상반기 동…통합 면접', '온라인'], G[2])

        errs = [x for x in log if 'PAGEERROR' in x]
        check('화면 오류 없음', not errs, errs[:3])
        await adm.screenshot(path=SHOTS + '/f20_rsround.png', full_page=False)
        await b.close()
    print('결과: ' + ('모두 통과' if ok_all else '실패 있음'))

asyncio.run(main())
