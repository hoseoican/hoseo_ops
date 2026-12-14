# 시험 11: 보완 요청 중 강사가 이름을 고침 → 서버 기록 · 같은 사람의 다른 신청 이름도 함께, 바뀐 이름으로 「신청 확인」, 보완 요청이 없으면 이름 칸 잠김
import asyncio, sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *
from ft2_admin import info

async def main():
    ok = []
    async with async_playwright() as p:
        log = []
        b, ctx = await new_ctx(p)
        await seed(ctx, [round_rec()])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        X = info('신', '010-7777-0007')
        aid = await sp.evaluate("(X)=>window.__SRV.ivPool(X).app.id", X)
        adm = await admin_page(ctx, log)
        tp = await teacher_page(ctx, log); await tp.wait_for_timeout(400)
        async def look(name):
            await tp.evaluate("()=>{ S.ivMine=null; ivpS().qedit=''; ivpS().pf=null; S.ui.ivLookOpen=true; render(); }"); await tp.wait_for_timeout(200)
            await tp.fill('#ivl-name', name); await tp.fill('#ivl-phone', '010-7777-0007'); await tp.fill('#ivl-pin', '123456'); await tp.click('[data-act="ivlook"]'); await tp.wait_for_timeout(700)
            return await tp.evaluate("()=>!!(S.ivMine&&S.ivMine.apps&&S.ivMine.apps.length)")
        # 1) 보완 요청 전: 고치기 화면에서 이름 칸 잠김
        print('look 신:', await look('신'))
        await tp.evaluate("(id)=>{ ivqAct('ivqedit',{dataset:{v:id}}); render(); }", aid); await tp.wait_for_timeout(300)
        locked = await tp.evaluate("()=>!document.querySelector('[data-ivq=name]')")
        print('보완 전 이름 칸 잠김:', locked); ok.append(locked)
        # 2) 관리자 보완 요청(인적사항)
        await adm.evaluate("(id)=>run('adminIvPatch',ADMIN_KEY,[{id,set:{sup:{at:'2026-12-14 10:00:00',items:['info'],why:'성명을 전부 입력 부탁드립니다.',by:'시험'}}}])", aid); await adm.wait_for_timeout(500)
        print('look 신 (보완 뒤):', await look('신'))
        await tp.evaluate("(id)=>{ ivqAct('ivqedit',{dataset:{v:id}}); render(); }", aid); await tp.wait_for_timeout(300)
        opened = await tp.evaluate("()=>{ const i=document.querySelector('[data-ivq=name]'); return i?i.value:null; }")
        print('보완 중 이름 칸:', opened); ok.append(opened == '신')
        await tp.fill('[data-ivq="name"]', '신예시'); await tp.wait_for_timeout(100)
        await tp.evaluate("()=>{ const e=document.querySelector('.ivqph'); window.scrollTo(0, e.getBoundingClientRect().top+scrollY-170); }"); await tp.wait_for_timeout(200); await tp.screenshot(path='/tmp/tp/rename.png')
        msgs = []; tp.on('dialog', lambda d: msgs.append(d.message))
        await tp.click('[data-act="ivqsave"]'); await tp.wait_for_timeout(1000)
        print('confirm:', [m[:40] for m in msgs]); ok.append(any('신예시' in m for m in msgs))
        D = {o['id']: o for o in await db(adm)}; a = D[aid]
        print('server name:', a.get('name'), '| sup.doneAt', bool((a.get('sup') or {}).get('doneAt')), '| cred', await tp.evaluate("()=>S.ivMine&&S.ivMine.cred&&S.ivMine.cred.name"))
        ok.append(a.get('name') == '신예시' and bool((a.get('sup') or {}).get('doneAt')))
        new_ok = await look('신예시'); old_ok = await look('신')
        print('look 신예시:', new_ok, '| look 신:', old_ok); ok.append(new_ok and not old_ok)
        # 3) 보완 제출 뒤에는 다시 잠김(서버도 거절)
        r = await sp.evaluate("(id)=>{ try{ window.__SRV.ivPoolAct('신예시','010-7777-0007','123456',id,'update',{cv:{},name:'다른이름'}); return 'saved'; }catch(e){ return String(e.message||e); } }", aid)
        print('보완 제출 뒤 이름 바꾸기 →', r[:60]); ok.append('보완' in r or '고칠' in r or '이름' in r)
        print('LOG', log[:5]); await b.close()
    print('결과:', '모두 통과' if all(ok) else '실패 ' + str(ok))
asyncio.run(main())
