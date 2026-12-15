import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from fullstack import *
from ft2_admin import info, SEEDJS
MORE = """(X)=>{ const S0=window.__SRV; const N=['강하늘','윤다온','임가람','조새롬','한누리','서온유','문하람','배이랑'];
  N.forEach((n,i)=>{ const inf=JSON.parse(JSON.stringify(X.T)); inf.name=n; inf.phone='010-6000-00'+String(10+i); inf.email='t'+i+'@example.com'; const r=S0.ivPool(inf); if(i<6) S0.ivPoolAct(inf.name,inf.phone,inf.pin,r.app.id,'apply',{rid:X.rid,slot:X.day+' '+['13:00','13:15','13:30','13:45','14:00','14:15'][i]}); }); }"""
async def main():
    W=int(sys.argv[1]) if len(sys.argv)>1 else 1366; out=sys.argv[2] if len(sys.argv)>2 else '/tmp/iv_now.png'; extra=sys.argv[3:]
    log=[]
    async with async_playwright() as p:
        b, ctx = await new_ctx(p, width=W, height=900)
        await seed(ctx, [round_rec()])
        sp = await ctx.new_page(); await sp.goto('file://' + ROOT + '/app.html?v=iv'); await sp.wait_for_timeout(600)
        X = dict(rid='ivr-t1', day=day(7), A=info('홍길동', '010-1111-0001'), B=info('김하늘', '010-2222-0002'), D=info('이하은', '010-4444-0004'), E=info('최가람', '010-5555-0005'))
        await sp.evaluate(SEEDJS, X)
        if os.environ.get('LOCAL'): print('local', await sp.evaluate("(X)=>{ const S0=window.__SRV; const r=S0.ivApply({rid:X.rid,name:'공주민',phone:'010-7100-0001',agree:true,pin:'123456',region:'충청남도 공주시',field:'체육',years:'3',mode:'local'}); return r.app.status+'|'+r.app.mode; }", dict(rid='ivr-t1')))
        await sp.evaluate(MORE, dict(T=info('x','010-0000-0000'), rid='ivr-t1', day=day(7)))
        adm = await admin_page(ctx, log); await adm.wait_for_timeout(900)
        await adm.evaluate("()=>{ S.ui.ivF=''; render(); }"); await adm.wait_for_timeout(500)
        for e in extra:
            if e.startswith('JS:'): await adm.evaluate(e[3:])
            else: await adm.evaluate(open(e).read())
            await adm.wait_for_timeout(500)
        await adm.evaluate("()=>document.querySelectorAll('.toast,#toast').forEach(t=>t.remove())")
        if os.environ.get('AXE'):
            await adm.add_script_tag(content=open('/tmp/axe/node_modules/axe-core/axe.min.js').read())
            print('axe', await adm.evaluate("async()=>(await axe.run({include:[['#app']]})).violations.map(x=>x.id+':'+x.nodes.length+' '+x.nodes[0].target)"), await adm.evaluate("()=>{const e=document.querySelector('.ivrname'); const tw=e?e.closest('.tw'):null; return tw?tw.scrollWidth+'/'+tw.clientWidth:document.documentElement.scrollWidth}"))
        print(log[:3], await adm.evaluate("()=>[document.documentElement.scrollWidth, document.querySelectorAll('tbody tr').length, document.title]"))
        await adm.screenshot(path=out, full_page=True); await b.close()
asyncio.run(main())
