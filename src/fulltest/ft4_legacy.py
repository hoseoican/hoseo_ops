# 시험 4: (가) 예전에 낸 등록(자격증 빈 칸 · 표시 없음)을 고칠 때도 빈 칸이면 저장이 막히는지
#          (나) 예전 신청서로 시간만 고른 사람이 강사 정보를 내는 길 — 면접 신청은 그대로, 이력서가 그 신청에 연결되는지
#          (다) 서버가 빈 칸 있는 등록을 직접 받아도(예전 화면) 거절하는지
import asyncio, json, sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *
from ft2_admin import info, PX
NEED = "()=>({n:(document.querySelector('#ivq-needbox b')||{}).textContent||'', miss:[...document.querySelectorAll('.ivq [data-miss]')].map(e=>e.dataset.need), chips:[...document.querySelectorAll('.ivqneed-c')].map(e=>e.textContent)})"

async def look(pg, name, phone, pin='123456'):
    await pg.evaluate("()=>{ S.ui.ivLookOpen=true; render(); }"); await pg.wait_for_timeout(200)
    await pg.fill('#ivl-name', name); await pg.fill('#ivl-phone', phone); await pg.fill('#ivl-pin', pin); await pg.click('[data-act="ivlook"]'); await pg.wait_for_timeout(700)

async def main():
    log = []
    async with async_playwright() as p:
        b, ctx = await new_ctx(p)
        await seed(ctx, [round_rec()])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        # (다) 서버 직접: 빈 칸 있는 등록은 거절
        for label, kw in [('자격증 비움(표시 없음)', dict(noCert=False, cert=[])), ('자격증 쓰다 만 줄', dict(noCert=False, cert=[dict(d='', n='정보처리기사', o='')])), ('소속 비움', dict(aff='')), ('학력 전공 비움', dict(edu=[dict(p='2009~2013', s='A대', m='')])),
                          ('경력 2칸만', dict(career=[dict(p='a', s='b', m='c')] * 2)), ('상세 과목 없음', dict(subj={})), ('자차 비움', dict(car='')), ('경력 해당 없음', dict(noCareer=True, career=[])), ('자격증 한 줄', dict(noCert=False, cert=[dict(d='2021.03.01', n='정보처리기사', o='한국산업인력공단')]))]:
            r = await sp.evaluate("(i)=>{ try{ const r=window.__SRV.ivPool(i); const L=window.__SRV.__get().filter(o=>o.id!==r.app.id); window.__SRV.__set(L); return '받음'; }catch(e){ return '거절: '+e.message; } }", info('시험' + label[:2], '010-9000-0001', **kw))
            print('  server ivPool ·', label, '→', r[:90])
        i2 = info('메일없', '010-9000-0002'); i2['email'] = ''
        print('  server ivPool · 이메일 비움 →', (await sp.evaluate("(i)=>{ try{ window.__SRV.ivPool(i); return '받음'; }catch(e){ return '거절: '+e.message; } }", i2))[:60])
        # (가) 예전에 낸 등록: 자격증 빈 칸 + 표시 없음, 소속 빈 칸 (예전 서버가 받아 준 모양을 그대로 넣음)
        old = info('구등록', '010-7000-0001'); rid = await sp.evaluate("(i)=>window.__SRV.ivPool(i).app.id", old)
        await sp.evaluate("(id)=>{ const L=window.__SRV.__get(); const o=L.find(x=>x.id===id); delete o.cv.noCert; o.cv.cert=[]; o.cv.aff=''; window.__SRV.__set(L); }", rid)
        tp = await teacher_page(ctx, log); await look(tp, '구등록', '010-7000-0001')
        await tp.click('[data-act="ivqedit"]'); await tp.wait_for_timeout(400)
        r = await tp.evaluate(NEED); print('(가) edit old record →', r['n'], r['chips'])
        await tp.evaluate("()=>{ window.__T=[]; const t0=toast; toast=function(m){ window.__T.push(String(m)); return t0.apply(this,arguments); }; window.__CALLS.length=0; }")
        await tp.click('[data-act="ivqsave"]'); await tp.wait_for_timeout(500)
        r = await tp.evaluate(NEED); print('    save blocked:', await tp.evaluate("()=>window.__T"), '| red:', r['miss'], '| server calls:', await tp.evaluate("()=>window.__CALLS"))
        await tp.screenshot(path=SHOTS + '/f4_blocked.png', full_page=True)
        await tp.fill('[data-ivq="aff"]', '프리랜서'); await tp.click('[data-ivqno="cert"]'); await tp.wait_for_timeout(300)
        r = await tp.evaluate(NEED); print('    after fill →', r['n'], '| red left:', r['miss'])
        await tp.click('[data-act="ivqsave"]'); await tp.wait_for_timeout(800)
        o = [x for x in await db(sp) if x['id'] == rid][0]
        print('    saved → server cv:', {k: o['cv'].get(k) for k in ['aff', 'noCert', 'cert']}, '| toasts', (await tp.evaluate("()=>window.__T"))[-1:], '| sign kept', bool(o['cv'].get('signId')))
        # (나) 예전 신청서로 시간만 고른 사람
        lid = await sp.evaluate("(X)=>window.__SRV.ivApply({rid:'ivr-t1',name:'옛신청',phone:'010-7000-0002',agree:true,pin:'123456',region:'충청남도 아산시',field:'체육',years:'1',mode:'slot',slot:X+' 11:15'}).app.id", day(7))
        tp2 = await teacher_page(ctx, log); await look(tp2, '옛신청', '010-7000-0002')
        print('(나) legacy applicant sees:', await tp2.evaluate("()=>[[...document.querySelectorAll('.ivtc')].length, (document.querySelector('.tpage > .ivqlock, .ivqlock')||{}).innerText, !!document.querySelector('.ivq'), document.querySelector('[data-ivq=name]')?document.querySelector('[data-ivq=name]').value:'', !!document.querySelector('[data-act=\"ivpsend\"]')]"))
        # 강사 정보 입력(값을 직접 넣고 제출 버튼)
        full = info('옛신청', '010-7000-0002')
        await tp2.evaluate("""(X)=>{ const f=ivqF(), c=X.cv; Object.assign(f,{oiv:'no',email:X.email,years:X.years,photo:X.photo,sign:X.sign,agree:true,birth:c.birth,aff:c.aff,job:c.job,rg1:c.rg1,rg2:c.rg2,addr:c.addr,univ:c.univ,role:c.role,main:c.main,add:[],subj:c.subj,area:c.area,car:c.car,degree:c.degree,edu:[c.edu[0],{},{}],career:c.career,noCert:true,intro:c.intro,cdesc:c.cdesc}); IVQPIN.a=IVQPIN.b='777777'; render(); }""", full)
        await tp2.wait_for_timeout(300)
        r = await tp2.evaluate(NEED); print('    form filled →', r['n'], r['chips'])
        await tp2.click('[data-act="ivqsend"]'); await tp2.wait_for_timeout(900)
        print('    modal:', await tp2.evaluate("()=>{ const m=document.querySelector('.ivqdm'); return m?m.innerText.replace(/\\s+/g,' ').slice(0,150):'(없음)'; }"))
        await tp2.evaluate("()=>{ const b=document.querySelector('[data-act=\"ivqdonex\"]'); if(b) b.click(); }"); await tp2.wait_for_timeout(300)
        await tp2.evaluate("()=>{ const b=document.querySelector('[data-act=\"ivdonex\"]'); if(b) b.click(); }"); await tp2.wait_for_timeout(300)
        print('    cards after:', await tp2.evaluate("()=>[...document.querySelectorAll('.ivtc')].map(e=>e.innerText.replace(/\\s+/g,' ').slice(0,90))"), '| form gone:', await tp2.evaluate("()=>!document.querySelector('.ivq')"), '| 이 정보로 면접 신청 버튼:', await tp2.evaluate("()=>!!document.querySelector('[data-act=\"ivqapp\"]')"))
        recs = [x for x in await db(sp) if x.get('name') == '옛신청']
        print('    server records:', [(x['mode'], x['status'], x.get('slot', ''), bool(x.get('cv'))) for x in recs])
        adm = await admin_page(ctx, log); await adm.wait_for_timeout(700)
        await adm.evaluate("()=>{ S.ui.ivF=''; render(); }"); await adm.wait_for_timeout(200)
        print('    admin round row:', [r for r in await adm.evaluate("()=>[...document.querySelectorAll('tbody tr:not(.cmprow)')].map(tr=>tr.innerText.replace(/\\s+/g,' ').slice(0,70))") if '옛신청' in r])
        # 합격 처리 → 강사 명단에 이력서가 따라가는지(이력서는 다른 기록에 있음)
        await sp.evaluate("(id)=>{ const S0=window.__SRV; const pool=S0.__get().find(o=>o.name==='옛신청'&&o.cv); S0.adminIvPatch('k',[{id:pool.id,set:{chk:{at:'x',by:'y'}}}]); const a=S0.__get().find(o=>o.id===id); return S0.adminIvPut('k',[{...a,status:'pass'}]).insts.map(t=>[t.name,!!t.cv,t.cv&&t.cv.job,t.cv&&('intro' in t.cv)]); }", lid)
        print('    pass → instructor got resume:', await sp.evaluate("()=>window.__SRV.__inst.map(t=>[t.name,!!t.cv,(t.cv||{}).job,'intro' in (t.cv||{})])"))
        print('LOG', [l for l in log if not l.startswith('dialog')][:5])
        await b.close()

if __name__ == '__main__':
    asyncio.run(main())
