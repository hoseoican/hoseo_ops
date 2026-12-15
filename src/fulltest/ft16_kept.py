# 기존 면접 점수로 등록 완료(11.412): 「면접 완료 기록」 신규 등록자를 면접 없이 등록 완료로 닫는지.
# 고른 면접 시간이 비는지(서버 일정 초기화 → kept), 안내 문자 문구(고른 시간 줄 빼기 · 이번만 고치기 · 설정에 저장), 등록 완료 취소까지.
#   OPS_SERVER=/경로/운영관리_Code.gs python3 fulltest/ft16_kept.py
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *
from ft2_admin import info, SEEDJS

OK = []
def check(name, cond, extra=''):
    OK.append(bool(cond)); print(('통과 ' if cond else '실패 ') + name + (' · ' + str(extra) if extra else ''))

SRV = "(n)=>window.__SRV.__get().filter(o=>o.kind==='app'&&o.name===n).map(o=>({id:o.id,rid:o.rid||'',slot:o.slot||'',mode:o.mode,status:o.status,kept:o.kept||null}))"

async def main():
    log = []
    async with async_playwright() as p:
        b, ctx = await new_ctx(p, width=1366, height=900)
        await seed(ctx, [round_rec()])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        X = dict(rid='ivr-t1', day=day(7), A=info('홍길동', '010-1111-0001'), B=info('김하늘', '010-2222-0002'), D=info('이하은', '010-4444-0004'), E=info('최가람', '010-5555-0005'))
        await sp.evaluate(SEEDJS, X)
        adm = await admin_page(ctx, log); await adm.wait_for_timeout(800)
        await adm.evaluate("""()=>{ window.confirm=()=>true; window.__sms=[]; smsBrSend=(j,l)=>{ window.__sms.push(...j.map(x=>({l,name:x.name,body:x.body}))); };
          ivRegAll().filter(a=>['홍길동','김하늘','이하은'].includes(a.name)).forEach((a,i)=>S.instructors.push({id:'tk'+i,name:a.name,phone:a.phone,ivScores:[{id:'s'+i,src:'import',org:'호서대학교',date:'2026-08-2'+i,judge:'김심사',items:[],total:80},{id:'t'+i,src:'import',org:'호서대학교',date:'2026-08-2'+i,judge:'이평가',items:[],total:75}]}));
          S.ui.ivF='pdone'; render(); }""")
        await adm.wait_for_timeout(500)
        v = await adm.evaluate("()=>{ const t=document.querySelector('.ivqlist').closest('.tw'); return {rows:document.querySelectorAll('.ivqlist tbody tr.ivqrowc').length, btn:document.querySelectorAll('[data-act=ivqkeep]').length, call:!!document.querySelector('.ivqk-call'), sc:[...document.querySelectorAll('.ivqk-sc b')].map(x=>x.textContent), sl:document.querySelectorAll('.ivqk-sl').length, w:t.scrollWidth<=t.clientWidth}; }")
        check('면접 완료 기록 보기: 3명 · 줄마다 등록 완료 단추 · 안내 줄', v['rows'] == 3 and v['btn'] == 3 and v['call'], v)
        check('기존 면접 점수 칸: 평균 77.5점 · 고른 시간 비움 표시', v['sc'] == ['77.5점'] * 3 and v['sl'] >= 1, v)
        check('1366 화면: 표가 넘치지 않음', v['w'])
        # 이하은 한 사람: 창 열고 그냥 닫기
        await adm.evaluate("()=>{ const a=ivRegAll().find(x=>x.name==='이하은'&&ivqBucket(x)==='ivdone'); document.querySelector(`[data-act=ivqkeep][data-v=\"${a.id}\"]`).click(); }"); await adm.wait_for_timeout(300)
        d = await adm.evaluate("()=>({h:(document.getElementById('ivqk-h')||{}).textContent, pv:(document.getElementById('ivqk-pv')||{}).textContent||'', f:document.activeElement&&document.activeElement.classList.contains('ivqkm')})")
        check('한 사람 창: 제목 · 미리 보기에 고른 시간 줄 · 창에 포커스', d['h'] and '1명' in d['h'] and '고르신 면접 시간' in d['pv'] and d['f'], d)
        await adm.keyboard.press('Escape'); await adm.wait_for_timeout(300)
        check('Escape 로 창 닫힘', not await adm.evaluate("()=>!!S.ui.ivqKeep"))
        # 홍길동(회차 신청 · 고른 시간) + 김하늘(대기) 함께: 문구 고치고 설정에도 저장
        for nm in ['홍길동', '김하늘']:
            await adm.evaluate("(n)=>{ const x=[...document.querySelectorAll('[data-act=ivqsel]')].find(x=>(ivFind(x.dataset.v)||{}).name===n); x.click(); }", nm); await adm.wait_for_timeout(250)
        await adm.click('[data-act=ivqkeepsel]'); await adm.wait_for_timeout(300)
        await adm.fill('#ivqk-tx', '[{대학}] {이름}님, 면접 기록({면접일} {면접기관})으로 등록을 마쳤습니다.\n고르신 면접 시간({고른시간})은 취소되었습니다.\n문의. {담당자} {직위} {연락처}')
        pv = await adm.evaluate("()=>document.getElementById('ivqk-pv').textContent")
        check('문구를 고치면 미리 보기가 바로 바뀜', '면접 기록(8/2' in pv and '등록을 마쳤습니다' in pv, pv[:60])
        await adm.check('[data-ivqksave]'); go = await adm.text_content('[data-act=ivqkeepgo]')
        check('저장 단추에 건수: 2명 등록 완료 · 문자 2건', '2명 등록 완료' in go and '문자 2건' in go, go)
        await adm.click('[data-act=ivqkeepgo]'); await adm.wait_for_timeout(3500)
        h = await adm.evaluate(SRV, '홍길동'); k = await adm.evaluate(SRV, '김하늘')
        hk = [x for x in h if x['status'] == 'kept']
        check('서버: 홍길동 kept · 회차 · 시간 비움 · 비운 시간 기록', hk and hk[0]['rid'] == '' and hk[0]['slot'] == '' and hk[0]['kept'] and hk[0]['kept'].get('slot') and hk[0]['kept'].get('avg') == 77.5, h)
        check('서버: 김하늘 kept', any(x['status'] == 'kept' for x in k), k)
        free = await adm.evaluate("()=>!window.__SRV.__get().some(o=>o.kind==='app'&&o.name==='홍길동'&&o.slot&&o.status!=='cancel')")
        check('홍길동이 고른 면접 시간이 비어 다른 사람이 고를 수 있음', free)
        cfg = await adm.evaluate("()=>(window.__SRV.__get().find(o=>o.kind==='cfg')||{}).keptSms||''")
        check('고친 문구가 「문자 문구 설정」(keptSms)에 저장', '등록을 마쳤습니다' in cfg)
        S = await adm.evaluate("()=>window.__sms")
        hb = next((x['body'] for x in S if x['name'] == '홍길동'), ''); kb = next((x['body'] for x in S if x['name'] == '김하늘'), '')
        check('문자: 홍길동은 고른 시간 줄 있음', '고르신 면접 시간(' in hb, hb)
        check('문자: 김하늘은 고른 시간 줄 빠짐 · 점수 없음', kb and '고르신' not in kb and '점' not in kb.replace('점수', ''), kb)
        st = await adm.evaluate("()=>({ui:!!S.ui.ivqKeep, sel:Object.keys(S.ui.ivqSel||{}).length, done:ivRegAll().filter(a=>ivqStOk(a,'done')).map(a=>a.name).sort(), pd:ivRegAll().filter(a=>ivqBucket(a)==='ivdone').map(a=>a.name)})")
        check('끝나면 창 닫힘 · 선택 풀림 · 확인 완료로 이동', not st['ui'] and st['sel'] == 0 and '홍길동' in st['done'] and '김하늘' in st['done'] and st['pd'] == ['이하은'], st)
        # 이하은: 따로 낸 회차 신청이 있으면 그 신청은 취소
        await adm.evaluate("()=>{ window.__sms=[]; const a=ivRegAll().find(x=>x.name==='이하은'&&ivqBucket(x)==='ivdone'); document.querySelector(`[data-act=ivqkeep][data-v=\"${a.id}\"]`).click(); }"); await adm.wait_for_timeout(300)
        await adm.uncheck('[data-ivqksms]'); await adm.wait_for_timeout(200)
        go = await adm.text_content('[data-act=ivqkeepgo]')
        check('문자 끄면 단추에 문자 건수 없음', '문자' not in go, go)
        await adm.click('[data-act=ivqkeepgo]'); await adm.wait_for_timeout(3500)
        e = await adm.evaluate(SRV, '이하은')
        check('서버: 이하은 kept · 다른 회차 신청은 취소 · 문자 안 감', any(x['status'] == 'kept' for x in e) and not any(x['slot'] and x['status'] != 'cancel' for x in e) and not await adm.evaluate("()=>window.__sms.length"), e)
        # 등록 완료 취소
        await adm.evaluate("()=>{ S.ui.ivF='pall'; const a=ivAll('app').find(x=>x.name==='홍길동'&&x.status==='kept'); S.ui.ivqOpen=a.id; render(); }"); await adm.wait_for_timeout(400)
        ch = await adm.evaluate("()=>[...document.querySelectorAll('.ivqlist .ivp.ok')].map(x=>x.textContent).join(',')")
        check('모두 보기: 기존 점수 표시', '기존 점수' in ch, ch)
        await adm.click('[data-act=ivqkeptx]'); await adm.wait_for_timeout(3000)
        h = await adm.evaluate(SRV, '홍길동')
        check('등록 완료 취소 → 서버 면접 대기(pool) · kept 지움', any(x['status'] == 'pool' and not x['kept'] for x in h), h)
        check('화면 오류 없음', not [l for l in log if 'rror' in l], log[:3])
        await b.close()
    print(f'\n{sum(OK)}/{len(OK)} 통과')

asyncio.run(main())
