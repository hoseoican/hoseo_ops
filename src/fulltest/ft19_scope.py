# 시험 19: 신청자 화면 — 면접 회차를 고르면 ①② 단계 · 이력서 관련 칩 · 숫자도 그 회차 기준 (화면 11.564)
#  - 면접을 신청한 회차가 있으면 그 회차, 시간을 고르지 않았으면 면접 안내를 보낸 회차 · 일정 초기화한 회차, 모두 없으면(회차 미정) 어느 회차에서나 보임
#  - 자료는 진짜 서버 함수(ivPool · ivPoolAct)로 만듦. 이름 · 번호는 모두 시험용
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

NAMES = "()=>[...document.querySelectorAll('.ivqlist tbody .ivq-nm')].map(b=>b.textContent.trim()).sort()"
CARD = "(i)=>{ const b=document.querySelectorAll('.ivstg .stg-b')[i]; return {n:+b.querySelector('.stg-n').firstChild.textContent, brk:(b.querySelector('.ivbrk')||{}).textContent||'', on:b.classList.contains('on')}; }"
CHIPS = "()=>[...document.querySelectorAll('.ivtool .ivp')].map(b=>b.innerText.trim())"

async def pick_round(adm, rid):
    await adm.select_option('#iv-rid', rid); await adm.wait_for_timeout(300)
async def step(adm, k):
    await adm.evaluate("(k)=>{ S.ui.ivF=k; S.ui.ivqSel={}; S.ui.ivqOpen=''; render(); }", k); await adm.wait_for_timeout(250)

async def main():
    log = []
    D7, D8 = day(7), day(8)
    async with async_playwright() as p:
        b, ctx = await new_ctx(p)
        r1 = round_rec('ivr-s1'); r1['title'] = '2026 강사면접 (상시)'; r1['place'] = '본관 101호'
        r2 = round_rec('ivr-s2'); r2['title'] = '2026 강사면접 (온라인)'; r2['place'] = '화상 면접'; r2['days'] = [{'d': D8, 'sp': '10:00-12:00'}]
        r3 = round_rec('ivr-s3', open_=False); r3['title'] = '지난 시험 면접'
        await seed(ctx, [r1, r2, r3])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        P = dict(A=info('상시하나', '010-6600-0001'), B=info('상시두리', '010-6600-0002'), C=info('온라인하', '010-6600-0003'), D=info('미정하나', '010-6600-0004'),
                 E=info('미정두리', '010-6600-0005'), F=info('안내받음', '010-6600-0006'), G=info('보완중', '010-6600-0007'))
        X = await sp.evaluate("""(X)=>{ const S0=window.__SRV, o={};
          Object.keys(X.P).forEach(k=>{ o[k]=S0.ivPool(X.P[k]).app.id; });
          const pick=(k,rid,slot)=>S0.ivPoolAct(X.P[k].name,X.P[k].phone,X.P[k].pin,o[k],'apply',{rid,slot});
          pick('A','ivr-s1',X.d7+' 10:00'); pick('B','ivr-s1',X.d7+' 10:15'); pick('C','ivr-s2',X.d8+' 10:00');
          return o; }""", dict(P=P, d7=D7, d8=D8))

        adm = await admin_page(ctx, log); await adm.wait_for_timeout(500)
        await adm.evaluate("()=>{ window.XLSX=window.XLSX||{}; window.ExcelJS=window.ExcelJS||{}; }")   # 문자 단추는 엑셀 도구를 먼저 불러옴(시험 환경에는 없음) → 있는 것으로 둠. 문자 보내기 자체는 흉내(SENT)
        # ── 1. 전체 회차(처음): ① 에 모두, 칸 아래 회차별 숫자 ──
        await step(adm, 'p1')
        sel = await adm.evaluate("()=>{ const s=document.getElementById('iv-rid'); return [s.value, s.closest('label').firstChild.textContent.trim(), (document.querySelector('.ivtool-n')||{}).textContent]; }")
        check('회차 선택 이름 「면접 회차」 · 처음은 전체 회차 · 안내 글', sel[0] == '*all' and sel[1] == '면접 회차' and sel[2] == '①~⑥ 단계 모두 전체 회차 합계', sel)
        c1 = await adm.evaluate(CARD, 0); nm = await adm.evaluate(NAMES)
        check('전체 회차 ①: 7명 모두 · 회차별 숫자(상시 2 · 온라인 1 · 회차 미정 4)', c1['n'] == 7 and len(nm) == 7 and '상시 2' in c1['brk'] and '온라인 1' in c1['brk'] and '회차 미정 4' in c1['brk'], [c1, nm])

        # ── 2. 회차 하나: 그 회차 신청자 + 회차 미정만 ──
        await pick_round(adm, 'ivr-s1'); c1 = await adm.evaluate(CARD, 0); nm = await adm.evaluate(NAMES)
        hint = await adm.evaluate("()=>[...document.querySelectorAll('.il-hint')].map(x=>x.textContent.trim())")
        note = await adm.evaluate("()=>(document.querySelector('.ivtool-n')||{}).textContent")
        check('상시를 고르면 ①: 상시 신청 2 + 회차 미정 4 = 6명(온라인 신청자는 빠짐)', c1['n'] == 6 and len(nm) == 6 and '온라인하' not in nm and '상시하나' in nm and '미정하나' in nm and c1['brk'] == '', [c1, nm])
        check('회차 미정이 섞여 있으면 알림 · 안내 글은 「고른 회차 기준」', any('고르지 않은 등록자 4명' in h for h in hint) and note == '①~⑥ 단계 모두 고른 회차 기준', [hint, note])
        await pick_round(adm, 'ivr-s2'); c1 = await adm.evaluate(CARD, 0); nm = await adm.evaluate(NAMES)
        check('온라인을 고르면 ①: 온라인 신청 1 + 회차 미정 4 = 5명', c1['n'] == 5 and '온라인하' in nm and '상시하나' not in nm and '상시두리' not in nm, [c1, nm])

        # ── 3. 등록 확인 · 보완 요청 뒤: ①② · 칩이 회차마다 ──
        await adm.evaluate("""(X)=>{ const st=ivqChkStamp(); return ivPatch([{id:X.E,set:{chk:st}},{id:X.F,set:{chk:st}},{id:X.G,set:{sup:{items:['photo'],why:'사진을 다시 올려 주세요',at:st.at,by:st.by}}}]); }""", X); await adm.wait_for_timeout(700)
        await pick_round(adm, 'ivr-s1'); await step(adm, 'p1')
        c1 = await adm.evaluate(CARD, 0); c2 = await adm.evaluate(CARD, 1); chips = await adm.evaluate(CHIPS)
        check('상시: ① 3명(상시 2 + 미정하나) · ② 2명(확인 마친 회차 미정) · 보완 요청 중 1', c1['n'] == 3 and c2['n'] == 2 and any(c.startswith('보완 요청 중 1') for c in chips), [c1, c2, chips])

        # ── 4. 안내할 회차 = 위에서 고른 회차, 안내를 보내면 그 회차에만 ──
        await pick_round(adm, 'ivr-s2'); await step(adm, 'p2'); nm = await adm.evaluate(NAMES)
        await adm.click(f'[data-act="ivqsel"][data-v="{X["F"]}"]'); await adm.wait_for_timeout(250)
        rid = await adm.evaluate("()=>(document.getElementById('ivq-rid')||{}).value")
        check('온라인 ②: 회차 미정 2명 · 안내할 회차가 위에서 고른 온라인', nm == ['미정두리', '안내받음'] and rid == 'ivr-s2', [nm, rid])
        await adm.click('[data-act="ivqsms"][data-k="iv"]'); await adm.wait_for_timeout(800)
        Dm = {o['id']: o for o in await db(adm)}; sent = await adm.evaluate("()=>SENT.length")
        check('면접 안내 문자 1건 · 안내한 회차가 기록됨', sent == 1 and Dm[X['F']].get('prid') == 'ivr-s2' and bool(Dm[X['F']].get('psent')), [sent, Dm[X['F']].get('prid')])
        nm2 = await adm.evaluate(NAMES); await pick_round(adm, 'ivr-s1'); nm1 = await adm.evaluate(NAMES); c2 = await adm.evaluate(CARD, 1)
        check('안내 뒤: 온라인 ② 에는 그대로, 상시 ② 에서는 빠짐', nm2 == ['미정두리', '안내받음'] and nm1 == ['미정두리'] and c2['n'] == 1, [nm2, nm1, c2])
        await pick_round(adm, '*all'); c2 = await adm.evaluate(CARD, 1); nm = await adm.evaluate(NAMES)
        check('전체 회차 ②: 2명 · 회차별 숫자(온라인 1 · 회차 미정 1)', c2['n'] == 2 and nm == ['미정두리', '안내받음'] and '온라인 1' in c2['brk'] and '회차 미정 1' in c2['brk'], [c2, nm])

        # ── 5. 회차를 바꾸면 고른 줄 · 펼친 줄 · 안내할 회차를 처음으로 ──
        await pick_round(adm, 'ivr-s2'); await step(adm, 'p2')
        await adm.click(f'[data-act="ivqsel"][data-v="{X["E"]}"]'); await adm.wait_for_timeout(200)
        await adm.select_option('#ivq-rid', 'ivr-s1'); await adm.wait_for_timeout(200)
        await pick_round(adm, 'ivr-s1')
        st = await adm.evaluate("()=>[Object.values(S.ui.ivqSel||{}).filter(Boolean).length, S.ui.ivqRid===undefined, S.ui.ivqOpen||'']")
        check('회차를 바꾸면 고른 줄이 풀리고 안내할 회차도 고른 회차를 따름', st == [0, True, ''], st)

        # ── 6. 고른 사람 처리는 보이는 줄에만 ──
        await step(adm, 'p1')
        await adm.evaluate("(X)=>{ S.ui.ivqSel={[X.A]:true,[X.C]:true}; render(); }", X); await adm.wait_for_timeout(250)   # C(온라인)는 상시 화면에 보이지 않음
        bar = await adm.evaluate("()=>(document.querySelector('.ivqselbar b')||{}).textContent")
        await adm.click('[data-act="ivqchkall"]'); await adm.wait_for_timeout(800)
        Dm = {o['id']: o for o in await db(adm)}
        check('보이지 않는 줄(다른 회차)은 고른 것으로 남아 있어도 처리하지 않음', bar == '1명 선택' and bool(Dm[X['A']].get('chk')) and not Dm[X['C']].get('chk'), [bar, bool(Dm[X['A']].get('chk')), bool(Dm[X['C']].get('chk'))])

        # ── 7. 목록이 비면 전체 회차에 몇 명인지 + 「전체 회차 보기」 ──
        await pick_round(adm, 'ivr-s2'); await step(adm, 'p2')
        await adm.click(f'[data-act="ivqsel"][data-v="{X["E"]}"]'); await adm.wait_for_timeout(200); await adm.click('[data-act="ivqsms"][data-k="iv"]'); await adm.wait_for_timeout(800)   # 미정두리도 온라인으로 안내
        await pick_round(adm, 'ivr-s1'); await step(adm, 'p2')
        em = await adm.evaluate("()=>{ const td=document.querySelector('.ivqlist tbody td'); return [td.textContent.trim(), !!td.querySelector('[data-act=ivridall]')]; }"); c2 = await adm.evaluate(CARD, 1)
        check('상시 ② 가 비면: 전체 회차에 2명 있다고 알리고 가는 단추', c2['n'] == 0 and '이 회차에는 해당하는 등록자가 없습니다' in em[0] and '전체 회차에는 2명' in em[0] and em[1], [c2, em])
        await adm.click('[data-act="ivridall"]'); await adm.wait_for_timeout(300)
        v = await adm.evaluate("()=>document.getElementById('iv-rid').value"); nm = await adm.evaluate(NAMES)
        check('「전체 회차 보기」를 누르면 전체 회차로', v == '*all' and nm == ['미정두리', '안내받음'], [v, nm])
        await pick_round(adm, 'ivr-s1'); await step(adm, 'p2'); await adm.focus('[data-act="ivridall"]'); await adm.keyboard.press('Enter'); await adm.wait_for_timeout(300)
        fo = await adm.evaluate("()=>[document.getElementById('iv-rid').value, document.activeElement && document.activeElement.id]")
        check('자판(Enter)으로 눌러도 전체 회차로 · 포커스는 회차 선택 칸으로', fo == ['*all', 'iv-rid'], fo)

        # ── 8. 면접 준비의 회차 카드: 「이력서만 제출 n명」도 그 회차 기준, 누르면 그 회차로 ──
        await adm.evaluate("()=>{ S.ui.ivTab='round'; render(); }"); await adm.wait_for_timeout(300)
        lk = await adm.evaluate("()=>[...document.querySelectorAll('[data-act=ivpoolgo]')].map(b=>[b.dataset.v,b.textContent.trim()])")
        m = dict(lk)
        check('회차 카드 숫자: 상시 1명(미정하나) · 온라인 3명(미정하나 + 안내한 2명)', m.get('ivr-s1') == '이력서만 제출 1명' and m.get('ivr-s2') == '이력서만 제출 3명', lk)
        await adm.click('[data-act="ivpoolgo"][data-v="ivr-s2"]'); await adm.wait_for_timeout(400)
        v = await adm.evaluate("()=>[S.ui.ivTab, document.getElementById('iv-rid').value, S.ui.ivF]"); nm = await adm.evaluate(NAMES)
        check('카드의 숫자를 누르면 그 회차의 「이력서만 제출」로 · 인원이 같음', v == ['apps', 'ivr-s2', 'ppool'] and len(nm) == 3, [v, nm])

        # ── 9. 일정 초기화한 사람은 그 회차에 남아 「다시 선택 안내」를 이어서 ──
        await pick_round(adm, 'ivr-s1'); await adm.evaluate("(X)=>{ ivResetRun([ivFind(X.A)]); }", X); await adm.wait_for_timeout(1000)   # 상시하나: 6번에서 등록 확인을 마친 사람
        st = await adm.evaluate("()=>[S.ui.ivF, document.getElementById('iv-rid').value, Object.values(S.ui.ivqSel||{}).filter(Boolean).length]"); nm = await adm.evaluate(NAMES)
        Dm = {o['id']: o for o in await db(adm)}
        check('초기화 뒤 상시 ② 에 그 사람이 보이고 골라져 있음', st == ['p2', 'ivr-s1', 1] and nm == ['상시하나'] and Dm[X['A']].get('status') == 'pool' and (Dm[X['A']].get('reset') or {}).get('rid') == 'ivr-s1', [st, nm])
        await pick_round(adm, 'ivr-s2'); await step(adm, 'p2'); nm = await adm.evaluate(NAMES)
        check('온라인 ② 에는 그 사람이 보이지 않음', '상시하나' not in nm and nm == ['미정두리', '안내받음'], nm)

        # ── 10. 회차 신청자 목록(③~⑥)은 그대로 회차 기준 ──
        await pick_round(adm, 'ivr-s1'); await step(adm, '')
        rows = await adm.evaluate("()=>[...document.querySelectorAll('table tbody tr')].map(t=>t.innerText).filter(t=>t.includes('010-')).length"); chips = await adm.evaluate(CHIPS)
        check('회차 명단: 상시 신청자 1명(초기화한 사람은 빠짐)', rows == 1 and '회차 명단 1' in chips, [rows, chips])
        # ── 10-2. 닫힌 회차를 보고 있을 때: 안내할 회차 기본값은 닫힌 회차가 아니라 신청 받는 회차 ──
        cr = await adm.evaluate("""()=>{ const L=S.ivDB.list, i=L.findIndex(x=>x.id==='ivr-s1'), keep=L[i], U=S.ui, was=[U.ivRid,U.ivqRid]; delete U.ivqRid;
          L[i]=Object.assign({},keep,{open:false}); U.ivRid='ivr-s1'; const a=ivqCurR().id; U.ivRid='ivr-s2'; const b=ivqCurR().id; U.ivqRid='ivr-s1'; const c=ivqCurR().id;
          L[i]=keep; U.ivRid=was[0]; if(was[1]===undefined) delete U.ivqRid; else U.ivqRid=was[1]; return [a,b,c]; }""")
        check('닫힌 회차를 보는 중이면 안내할 회차 기본값은 신청 받는 회차 · 직접 고르면 그 회차', cr == ['ivr-s2', 'ivr-s2', 'ivr-s1'], cr)

        # ── 11. 회차별 숫자 줄: 0명은 빼고, 긴 회차 이름은 가운데를 줄이되 전체 이름을 남김. 줄인 이름이 같아지면 구분될 때까지 앞부분을 늘림(11.565) ──
        bk = await adm.evaluate("""()=>{ const h=document.createElement('div'), T=z=>{ h.innerHTML=ivBrkHtml(z); const e=h.firstElementChild; return e?{vis:(e.querySelector('[aria-hidden]')||e).textContent, sr:(e.querySelector('.sr-only')||{}).textContent||'', tip:e.title}:null; };
          return [T([['가',0],['나',0]]), T([['온라인',8],['상시-대면',5],['회차 미정',2]]), T([['2027 상반기 서북부권 주강사 통합 면접',2],['온라인',0],['회차 미정',4]]), T([['2027 상반기 서북부권 주강사 통합 면접',2],['2027 상반기 동남부권 주강사 통합 면접',3]]), T([['<b>가</b>',1]])]; }""")
        check('모두 0명이면 줄 없음 · 짧은 이름은 그대로(풍선 도움말 없음)', bk[0] is None and bk[1] == {'vis': '온라인 8 · 상시-대면 5 · 회차 미정 2', 'sr': '', 'tip': ''}, bk[:2])
        check('긴 이름은 가운데를 줄이고 전체 이름을 풍선 도움말 · 읽기용 글자로 남김', bk[2]['vis'] == '2027…통합 면접 2 · 회차 미정 4' and bk[2]['sr'] == bk[2]['tip'] == '2027 상반기 서북부권 주강사 통합 면접 2 · 회차 미정 4', bk[2])
        check('줄인 이름이 서로 같아지면 구분될 때까지 앞부분을 늘림 · 전체 이름은 풍선 도움말 · 읽기용 글자', bk[3]['vis'] == '2027 상반기 서…통합 면접 2 · 2027 상반기 동…통합 면접 3' and bk[3]['sr'] == bk[3]['tip'] == '2027 상반기 서북부권 주강사 통합 면접 2 · 2027 상반기 동남부권 주강사 통합 면접 3', bk[3])
        check('이름 속 꺾쇠는 글자로만 보임', bk[4]['vis'] == '<b>가</b> 1', bk[4])
        errs = [x for x in log if 'PAGEERROR' in x]
        check('화면 오류 없음', not errs, errs[:3])
        await adm.screenshot(path=SHOTS + '/f19_scope.png', full_page=False)
        await b.close()
    print('결과:', '모두 통과' if ok_all else '실패 있음')
    sys.exit(0 if ok_all else 1)

asyncio.run(main())
