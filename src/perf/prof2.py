import asyncio, json, sys, collections
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
DATA2=open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/data.js',encoding='utf-8').read(); DATA2=DATA2[DATA2.index('(sc)=>'):]
VIEWS=json.loads(sys.argv[1]) if len(sys.argv)>1 else [['board',{'role':'admin','view':'board'}]]
async def main():
  async with async_playwright() as p:
    b,pg,errs=await open_page(p)
    await pg.evaluate(DATA2,{'P':40,'T':400,'SC':120,'R':600})
    cdp=await pg.context.new_cdp_session(pg)
    await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval',{'interval':200})
    for name,o in VIEWS:
      await pg.evaluate("(o)=>{ Object.keys(S.ui).forEach(k=>{ if(!['role','view'].includes(k)) delete S.ui[k]; }); Object.assign(S.ui,o); render(); render(); }",o)
      await cdp.send('Profiler.start')
      await pg.evaluate("()=>{ for(let i=0;i<10;i++) render(); document.body.offsetHeight; }")
      prof=(await cdp.send('Profiler.stop'))['profile']
      nodes={n['id']:n for n in prof['nodes']}; dt=prof['timeDeltas']; self=collections.Counter()
      for sid,d in zip(prof['samples'],dt):
        cf=nodes[sid]['callFrame']; self[(cf['functionName'] or '(anon)')+':'+str(cf['lineNumber'])]+=d
      # total (inclusive) per function
      parent={}
      for n in prof['nodes']:
        for c in n.get('children',[]): parent[c]=n['id']
      incl=collections.Counter()
      for sid,d in zip(prof['samples'],dt):
        seen=set(); x=sid
        while x is not None:
          cf=nodes[x]['callFrame']; k=(cf['functionName'] or '(anon)')
          if k not in seen: incl[k]+=d; seen.add(k)
          x=parent.get(x)
      tot=sum(dt)/10000
      print(f'== {name}: {tot:.0f}ms/render')
      print('  self :', ', '.join(f"{k.split(':')[0]} {v/10000:.1f}" for k,v in self.most_common(14)))
      print('  incl :', ', '.join(f"{k} {v/10000:.1f}" for k,v in incl.most_common(40) if k not in('(root)','(anon)','render','(program)')))
    await b.close()
asyncio.run(main())
