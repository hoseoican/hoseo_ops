import asyncio, sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
TEST=r"""()=>{
  /* 기준(고치기 전) 구현 */
  const R_addDay=(iso,n)=>{const t=new Date(iso+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
  const R_dowOf=iso=>new Date(iso+'T00:00:00Z').getUTCDay();
  const R_classDays=r=>{ const out=[]; if(r.daysList&&r.daysList.length){ const off=new Set(r.sc.off); return r.daysList.filter(d=>!off.has(d)); }
    if(!r.start||!r.end||r.end<r.start||!r.days.length) return out;
    const hol=new Set((S&&S.holidays)||[]), off=new Set(r.sc.off);
    for(let d=r.start,k=0; d<=r.end&&k<200; d=R_addDay(d,1),k++){ if(r.days.includes(R_dowOf(d))&&!hol.has(d)&&!off.has(d)) out.push(d); }
    return out; };
  let seed=12345; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; }, pick=a=>a[Math.floor(rnd()*a.length)];
  const res=f=>{ try{ return JSON.stringify(f()); }catch(e){ return 'THROW '+e.name+': '+e.message; } };
  let n=0, bad=[];
  const chk=(what,a,b)=>{ n++; if(a!==b&&bad.length<8) bad.push(what+' :: '+String(a).slice(0,120)+' ≠ '+String(b).slice(0,120)); };
  /* 1) addDay · dowOf */
  const ISO=['2027-01-05','2026-12-31','2028-02-28','2028-02-29','2027-02-30','2027-13-01','','abc','2027-1-5','2027-01-05T10:00','20270105',null,undefined,5,'2027-01-05 ','0000-01-01','9999-12-31','+010000-01-01'];
  const NN=[0,1,-1,7,30,365,-400,1.5,NaN,'1',null,undefined,1e9,Infinity];
  for(let k=0;k<3;k++) ISO.forEach(i=>{ NN.forEach(x=>chk('addDay('+i+','+x+')',res(()=>addDay(i,x)),res(()=>R_addDay(i,x)))); chk('dowOf('+i+')',res(()=>dowOf(i)),res(()=>R_dowOf(i))); });
  for(let k=0;k<4000;k++){ const y=2020+Math.floor(rnd()*12), m=1+Math.floor(rnd()*12), d=1+Math.floor(rnd()*31), iso=y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'), x=Math.floor(rnd()*800)-400;
    chk('addDay '+iso+' '+x,res(()=>addDay(iso,x)),res(()=>R_addDay(iso,x))); chk('dowOf '+iso,res(()=>dowOf(iso)),res(()=>R_dowOf(iso))); }
  /* 2) classDays: 실제 학급 + 그 자리에서 값 바꾸기 */
  const cmp=(tag,r)=>{ const a=res(()=>classDays(r)), b=res(()=>R_classDays(r)); chk(tag+' '+(r&&r.id),a,b); const x=(()=>{ try{ return classDays(r); }catch(e){ return null; } })(), y=(()=>{ try{ return classDays(r); }catch(e){ return null; } })(); if(x&&y&&x===y){ n++; bad.push('같은 배열을 돌려줌 '+tag); } if(x){ x.push('zz'); chk(tag+' 사본',res(()=>classDays(r)),b); } };
  S.rows.forEach(r=>{ cmp('row',r); cmp('row2',r); });
  const MUT=[r=>{ r.start=addDay(r.start,1); },r=>{ r.end=addDay(r.end,-3); },r=>{ r.days.push(6); },r=>{ r.days.pop(); },r=>{ r.days=[2,4]; },r=>{ r.sc.off.push(r.start); },r=>{ r.sc.off=[]; },r=>{ r.sc.off=[addDay(r.start,7),addDay(r.start,14)]; },r=>{ S.holidays.push(addDay(r.start,2)); },r=>{ S.holidays.pop(); },r=>{ S.holidays=S.holidays.slice().reverse(); },
    r=>{ r.daysList=[r.start,addDay(r.start,7)]; },r=>{ delete r.daysList; },r=>{ r.daysList=[]; },r=>{ r.days=['1','3']; },r=>{ r.days=[1,3]; },r=>{ r.end=''; },r=>{ r.end='2027-03-01'; },r=>{ r.days[0]=5; },r=>{ r.sc.off[0]=r.end; },r=>{ r.sc.off=null; },r=>{ delete r.sc.off; },r=>{ r.sc.off=[]; },r=>{ S.holidays[0]=r.start; },r=>{ const k=S.holidays; S.holidays=null; cmp('holNull',r); S.holidays=k; },r=>{ r.start='abc'; },r=>{ r.start='2027-01-04'; },r=>{ r.days='135'; },r=>{ r.days=[1]; }];
  S.rows.slice(0,150).forEach((r,i)=>{ for(let k=0;k<12;k++){ const f=pick(MUT); try{ f(r); }catch(e){} cmp('mut'+k,r); cmp('mut'+k+'b',r); } });
  /* 3) 무작위(이상한 값 포함) */
  const D=['2027-01-05','2027-01-26','2026-09-01','2026-12-18','','abc','2027-02-30',null,undefined,20270105,'2027-01-05x','2027-3-1'], DY=[[1],[2,4],[],[1,3,5],['1'],'135',null,undefined,[0,1,2,3,4,5,6],[7],[1.5],[NaN]];
  const OFF=[undefined,null,[],['2027-01-12'],['2027-01-12','2027-01-19'],'2027-01-12',new Set(['2027-01-12']),[null],[{}],5];
  const DL=[undefined,undefined,undefined,[],['2027-01-05','2027-01-12'],['2027-01-12'],null,'x',[1,2]];
  const HOLS=[S.holidays,[],null,undefined,['2027-01-05'],['2027-01-12','2027-01-19'],5,'2027-01-12'];
  const objs=[]; for(let k=0;k<3000;k++){ const r=rnd()<0.15?(rnd()<0.5?null:{}):{id:'f'+k,start:pick(D),end:pick(D),days:pick(DY),daysList:pick(DL),sc:rnd()<0.08?undefined:{off:pick(OFF)}}; objs.push(r); }
  const H0=S.holidays;
  for(let pass=0;pass<3;pass++) objs.forEach((r,i)=>{ if(i%37===0) S.holidays=pick(HOLS); cmp('fz'+pass,r); if(r&&pass===1&&rnd()<0.3){ r.start=pick(D); r.days=pick(DY); if(r.sc) r.sc.off=pick(OFF); } });
  S.holidays=H0;
  return {n,bad}; }"""
async def main():
  async with async_playwright() as p:
    b,pg,errs=await open_page(p)
    DATA=open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/data.js',encoding='utf-8').read(); DATA=DATA[DATA.index('(sc)=>'):]
    await pg.evaluate(DATA,{'P':40,'T':400,'SC':120,'R':600})
    r=await pg.evaluate(TEST); print('검사', r['n'], '건 · 다름', len(r['bad'])); [print('  ✗',x) for x in r['bad']]
    print(errs[:3]); await b.close()
asyncio.run(main())
