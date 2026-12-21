# 시험 12: 기존 강사 이력서 (서버 2026.12.14-6 · 화면 11.380)
#  - 로그인한 기존 강사는 이력서를 먼저 내야 면접 신청 가능(서버가 막음) → 낸 이력서(면접 대기 기록)가 회차 신청으로 바뀜(같은 기록)
#  - 이미 시간을 고른 기존 강사(이력서 없음): 관리자 「이력서 미작성」 · 요청 문자 → 강사가 내면 그 신청에 이력서가 붙고 시간은 그대로
#  - 강사 화면: 미리 채운 양식(비밀번호 · 타대학 질문 없음) · 제출 뒤 카드
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *
from ft2_admin import info, PX

ok_all = True
def check(label, cond, extra=''):
    global ok_all
    ok_all = ok_all and bool(cond)
    print(('  통과 ' if cond else '  실패 ') + label + (' · ' + str(extra) if extra != '' else ''))

T1 = {'id': 't91', 'name': '홍길동', 'phone': '010-7000-0001', 'email': 'hong@example.com', 'fields': ['체육'], 'years': 3,
      'cvPre': {'at': '2026-12-14', 'birth': '1980-01-02', 'edu': [{'p': '1999.03 ~ 2003.02', 's': '시험대학교', 'm': '체육학과'}], 'career': [{'p': '2020 ~ 2024', 's': '시험초등학교', 'm': '방과후 강사'}], 'cert': [{'d': '2010.01.01', 'n': '생활체육지도사', 'o': '시험공단'}]}}
T2 = {'id': 't92', 'name': '김시험', 'phone': '010-7000-0002', 'email': 'kim@example.com', 'fields': ['창의과학'], 'years': 1}

async def main():
    log = []
    async with async_playwright() as p:
        b, ctx = await new_ctx(p)
        await seed(ctx, [round_rec()])
        tp = await open_page(ctx, '?v=iv', log)
        cv = info('x', '010-0000-0000')
        # 1) 이력서 없이 회차 신청 → 막힘
        r = await tp.evaluate("""(X)=>{ localStorage.setItem('__tsess',JSON.stringify(X.t)); try{ window.__SRV.teacherIvApply('tk',{rid:'ivr-t1',region:'충청남도 천안시',field:'체육',mode:'slot',slot:X.day+' 10:00'}); return '받음'; }catch(e){ return e.message; } }""", dict(t=T1, day=day(7)))
        check('서버: 이력서 없이 면접 신청 막음', '이력서' in r, r[:50])
        # 2) 강사 화면: 미리 채운 양식
        await tp.evaluate("""(t)=>{ S.instructors=[t]; S.iv=window.__SRV.__tpart(t); S.ui={role:'teacher',view:'tiv',tAuth:t.id,teacher:t.id}; render(); }""", T1)
        await tp.wait_for_timeout(300)
        s1 = await tp.evaluate("()=>(document.querySelector('.tiv-st li.on')||{}).innerText||''")
        check('강사 화면(11.481 단계형): 처음엔 ① 다른 대학 면접 여부', '다른 대학' in s1, s1[:30])
        await tp.evaluate("""(t)=>{ localStorage.setItem('ivosaid:'+t.id,'1'); render(); }""", T1)   # 「없습니다」로 답한 뒤
        await tp.wait_for_timeout(300)
        v = await tp.evaluate("""()=>({h:(document.querySelector('.ivq h3')||{}).textContent||'', pin:!!document.getElementById('ivq-pin'), oiv:!!document.querySelector('[data-need="oiv"]'), btn:(document.querySelector('[data-act="ivqtsend"]')||{}).textContent||'',
          birth:(document.querySelector('[data-ivq="birth"]')||{}).value||'', edu:[...document.querySelectorAll('[data-ivqr^="edu|0"]')].map(x=>x.value).join('/'), name:[...document.querySelectorAll('.ivq input[disabled]')].map(x=>x.value).join('/'), pre:S.iv&&S.iv.pre?1:0})""")
        check('강사 화면: 「강사 이력서 작성」 양식', '강사 이력서 작성' in v['h'] and v['btn'], v)
        check('비밀번호 · 타대학 질문 없음', not v['pin'] and not v['oiv'])
        check('강사서류 값 미리 채움(생년월일 · 학력)', v['birth'] == '1980-01-02' and '시험대학교' in v['edu'], v['birth'] + ' ' + v['edu'])
        check('이름 · 휴대폰 고정', '홍길동' in v['name'], v['name'])
        # 3) 채워서 제출 (ivTCall 은 시험 서버로)
        await tp.evaluate("""(X)=>{ window.ivTCall=(fn,...a)=>Promise.resolve().then(()=>window.__SRV[fn]('tk',...a)).then(p=>{ S.iv=p.iv; render(); toast('저장됨'); return true; },e=>{ toast(e.message); return false; });
          const f=ivqF(); Object.assign(f,{...X.cv,cv:undefined,photo:X.px,sign:X.px,agree:true,email:'hong@example.com',years:'3',univ:'호서대학교',edu:[X.cv.edu[0],{},{}],career:X.cv.career.slice(),cert:[{},{},{}]}); render(); }""", dict(cv=cv['cv'], px=PX))
        await tp.click('[data-act="ivqtsend"]'); await tp.wait_for_timeout(400)
        d = await db(tp); pool = [a for a in d if a.get('kind') == 'app' and a.get('tid') == 't91']
        check('제출 → 면접 대기 기록(tid · cv · pool)', len(pool) == 1 and pool[0].get('cv') and pool[0]['status'] == 'pool', [(a['status'], a.get('mode')) for a in pool])
        v2 = await tp.evaluate("()=>({card:[...document.querySelectorAll('.tiv-cv')].map(x=>x.innerText.replace(/\\s+/g,' ').slice(0,60)), form:!!document.querySelector('[data-act=\"ivqtsend\"]'), apply:!!document.querySelector('.ivform'), step:(document.querySelector('.tiv-st li.on')||{}).innerText||''})")
        check('제출 뒤(11.481): 「제출한 이력서」 한 줄 + ③ 면접 시간 신청 양식', any('제출한 이력서' in c for c in v2['card']) and not v2['form'] and v2['apply'] and '면접 시간' in v2['step'], v2)
        # 4) 회차 신청 → 같은 기록이 회차 신청으로
        pid = pool[0]['id']
        r = await tp.evaluate("""(X)=>{ try{ window.__SRV.teacherIvApply('tk',{rid:'ivr-t1',region:'충청남도 천안시',field:'체육',mode:'slot',slot:X.day+' 10:00'}); return 'ok'; }catch(e){ return e.message; } }""", dict(day=day(7)))
        d = await db(tp); mine = [a for a in d if a.get('kind') == 'app' and a.get('tid') == 't91']
        check('이력서 낸 뒤 면접 신청 → 같은 기록이 회차 신청(이력서 그대로)', r == 'ok' and len(mine) == 1 and mine[0]['id'] == pid and mine[0]['status'] == 'applied' and mine[0].get('cv') and mine[0].get('poolAt'), (r, [(a['id'] == pid, a['status']) for a in mine]))
        # 5) 이미 시간을 고른 기존 강사(이력서 없음) — 예전 방식 신청을 직접 넣음
        await tp.evaluate("""(X)=>{ const L=window.__SRV.__get(); L.push({kind:'app',id:'iva-old2',org:'호서대학교',rid:'ivr-t1',slot:X.day+' 11:00',mode:'slot',name:'김시험',phone:'010-7000-0002',email:'',region:'충청남도 아산시',field:'창의과학',years:1,tid:'t92',status:'applied',at:'2026-12-10 10:00:00'}); window.__SRV.__set(L); }""", dict(day=day(7)))
        ap = await admin_page(ctx, log)
        await ap.evaluate("(X)=>{ S.instructors=[...S.instructors,X.a,X.b]; S.ui.ivF=''; S.ui.ivRid='ivr-t1'; render(); }", dict(a=T1, b=T2))
        await ap.wait_for_timeout(700)
        rows = await ap.evaluate("()=>[...document.querySelectorAll('tbody tr:not(.cmprow)')].map(tr=>tr.innerText.replace(/\\s+/g,' ').slice(0,140))")
        k1 = [x for x in rows if '홍길동' in x]; k2 = [x for x in rows if '김시험' in x]
        check('관리자: 이력서 낸 기존 강사는 「이력서 미작성」 없음', k1 and '이력서 미작성' not in k1[0], k1[:1])
        check('관리자: 안 낸 기존 강사 「이력서 미작성」', k2 and '이력서 미작성' in k2[0], k2[:1])
        await ap.evaluate("()=>{ S.ui.ivROpen='iva-old2'; render(); }"); await ap.wait_for_timeout(200)
        det = await ap.evaluate("()=>{ const r=document.querySelector('tr.cmprow'); return r?r.innerText.replace(/\\s+/g,' ').slice(0,200):''; }")
        check('펼침: 미작성 안내 · 요청 단추', '아직 내지 않았습니다' in det and '요청 문자' in det, det[:90])
        await ap.click('[data-act="ivcvreq1"]'); await ap.wait_for_timeout(500)
        sent = await ap.evaluate("()=>window.SENT"); d = await db(ap); o2 = [a for a in d if a.get('id') == 'iva-old2'][0]
        check('요청 문자 · 보낸 표시(csent)', sent and '이력서' in sent[-1][0] and o2.get('csent') and o2.get('cn') == 1, (sent[-1] if sent else '', o2.get('cn')))
        print('    문자:', sent[-1][1] if sent else '')
        rows = await ap.evaluate("()=>[...document.querySelectorAll('tbody tr:not(.cmprow)')].map(tr=>tr.innerText.replace(/\\s+/g,' ').slice(0,140))")
        check('목록 칩 「작성 요청함」', any('작성 요청함' in x for x in rows if '김시험' in x))
        await ap.evaluate("()=>{ S.ui.ivROpen='"+pid+"'; render(); }"); await ap.wait_for_timeout(300)
        det = await ap.evaluate("()=>{ const r=document.querySelector('tr.cmprow'); return r?r.innerText.replace(/\\s+/g,' ').slice(0,160):''; }")
        check('관리자: 낸 이력서를 신규 강사와 같이 봄(이력서 보기 · 인쇄)', '이력서 보기' in det and '자기소개' in det or '이력서 보기 · 인쇄' in det, det[:100])
        # 6) 시간 고른 강사가 이력서를 냄 → 그 신청에 붙고 시간 그대로
        T2s = dict(T2)
        r = await tp.evaluate("""(X)=>{ localStorage.setItem('__tsess',JSON.stringify(X.t)); try{ const c=JSON.parse(JSON.stringify(X.cv)); window.__SRV.teacherIvCv('tk',{cv:c,email:'kim@example.com',years:'1',photo:X.px,sign:X.px,agree:true}); return 'ok'; }catch(e){ return e.message; } }""", dict(t=T2s, cv=cv['cv'], px=PX))
        d = await db(tp); m2 = [a for a in d if a.get('tid') == 't92']
        check('시간 고른 강사 이력서 → 같은 신청에 붙음 · 시간 그대로', r == 'ok' and len(m2) == 1 and m2[0].get('cv') and m2[0]['slot'] == day(7) + ' 11:00' and m2[0]['status'] == 'applied', (r, len(m2)))
        # 7) 강사 화면: 시간 고른 강사 + 이력서 없음 → 머리말
        await tp.evaluate("""(X)=>{ const L=window.__SRV.__get(); L.push({kind:'app',id:'iva-old3',org:'호서대학교',rid:'ivr-t1',slot:X.day+' 13:00',mode:'slot',name:'이시험',phone:'010-7000-0003',tid:'t93',status:'sent',at:'2026-12-10 10:00:00'}); window.__SRV.__set(L);
          const t={id:'t93',name:'이시험',phone:'010-7000-0003',fields:['체육']}; S.instructors=[t]; S.iv=window.__SRV.__tpart(t); ivpS().pf=null; S.ui={role:'teacher',view:'tiv',tAuth:'t93',teacher:'t93'}; render(); }""", dict(day=day(7)))
        await tp.wait_for_timeout(200)
        h = await tp.evaluate("()=>{ const x=document.querySelector('.ivq .ivqlock'); return x?x.innerText.replace(/\\s+/g,' '):''; }")
        check('시간 고른 강사 화면: 「면접 시간 그대로」 안내 + 양식', '그대로' in h and '이력서' in h, h[:80])
        await tp.screenshot(path=SHOTS + '/ft12_teacher.png', full_page=True)
        await ap.screenshot(path=SHOTS + '/ft12_admin.png', full_page=True)
        await b.close()
    errs = [x for x in log if 'PAGEERROR' in x]
    check('페이지 오류 없음', not errs, errs[:3])
    print('전체', '통과' if ok_all else '실패')

asyncio.run(main())
