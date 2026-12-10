import asyncio, sys, json
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
DATA2=open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/data.js',encoding='utf-8').read(); DATA2=DATA2[DATA2.index('(sc)=>'):]
EXPRS=json.loads(sys.argv[1])
async def main():
  async with async_playwright() as p:
    b,pg,errs=await open_page(p, '/app.html?admin' if len(sys.argv)<3 else sys.argv[2])
    await pg.evaluate(DATA2,{'P':40,'T':400,'SC':120,'R':600})
    await pg.evaluate("()=>{ Object.assign(S.ui,{role:'admin',view:'setup',setTab:'inst'}); run=()=>new Promise(()=>{}); render(); }")
    for e in EXPRS:
      r=await pg.evaluate("(e)=>{ const f=(0,eval)('()=>'+e); let len=0; try{ len=String(f()).length; }catch(x){ return 'ERR '+x.message; } const N=15, a=performance.now(); for(let i=0;i<N;i++) f(); return ((performance.now()-a)/N).toFixed(2)+'ms  len '+len; }",e)
      print(f'{e[:60]:60s} {r}')
    await b.close()
asyncio.run(main())
