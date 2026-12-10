import asyncio, json, os, sys
from playwright.async_api import async_playwright
ROOT=__import__('os').environ.get('OPS_ROOT') or __import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))
src=open(ROOT+'/src/check.py',encoding='utf-8').read()
SETUP=src.split('SETUP = r"""')[1].split('"""')[0]
# 실제 규모에 가까운 시험 자료: 학급 600 · 강사 400 · 기관 120 · 프로그램 40 · 면접 신청 80 · 외부 연수 30 · 문의 60
BIG=r"""()=>{
  const F=['창의과학','문화예술','체육','교과교육','기후환경','학교적응정서','인문사회'], RG=['천안시','아산시','당진시','예산군','홍성군'];
  let seed=7; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; }, pick=a=>a[Math.floor(rnd()*a.length)];
  S.programs=Array.from({length:40},(_,i)=>({key:'p'+(i+1),name:'시험 프로그램 '+(i+1),field:F[i%7],org:i%5===4?'상명대학교':'호서대학교',conds:[],aliases:[]}));
  S.instructors=Array.from({length:400},(_,i)=>({id:'t'+(i+1),name:'강사'+(i+1),phone:'010'+String(10000000+i*7919).slice(0,8),kind:i%6===5?'보조강사':'주강사',progs:['p'+(i%40+1),'p'+((i*3)%40+1)],fields:[F[i%7]],issues:[],email:'t'+i+'@x.cc',years:i%9,region:pick(RG),car:i%2?'yes':'no',manualAt:'x',trainings:i%3?[{id:'a'+i,date:'2026-05-02',name:'공통연수',course:'공통',hours:4},{id:'b'+i,date:'2026-07-02',name:'프로그램 연수',course:'프로그램',hours:6}]:[]}));
  const SCH=Array.from({length:120},(_,i)=>(i%10===9?'시험지역아동센터'+(i+1):'시험'+(i+1)+'초등학교'));
  S.contacts={}; SCH.forEach((s,i)=>{ S.contacts[s]={name:'담당'+i,mobile:'010-5555-'+String(1000+i),phone:'041-000-'+String(1000+i),email:'s'+i+'@b.c',consent:'yes',addrDo:'충청남도',addrSi:pick(RG),addrRest:String(i),kakao:i%3===0}; });
  S.schoolLinks=SCH.map((s,i)=>({school:s,link:'https://example.invalid/?s='+i}));
  const ST=['final','final','final','proposed','wait','change','confirmed'];
  const row=(i,sch,pk,st,inst,out)=>({id:'r'+i,school:sch,region:pick(RG),prog:pk,origProg:pk,org:'호서대학교',out:!!out,sc:{room:'늘봄'+(i%5+1)+'반',req:{},count:'16',gk:'3',off:[]},room:'늘봄'+(i%5+1)+'반',expected:16,grade:'3~4학년',apps:inst?[]:['t'+(i%400+1),'t'+((i*7)%400+1)],aApps:[],days:[1+(i%5)],ts:540+(i%4)*60,te:620+(i%4)*60,perDay:2,total:8,start:'2027-01-05',end:'2027-01-26',status:st,inst:inst||'',thread:i%4?[]:[{who:'호서대',text:'운영안을 보냈습니다.',at:'10/26 09:30'}],season:curSK(),biz:curBiz(),src:{start:'2027-01-05',end:'2027-01-26'},cond:{},verified:{},edited:{},fix:[],flags:[],hist:[]});
  S.rows=Array.from({length:600},(_,i)=>{ const sch=SCH[i%120], st=ST[i%7]; return row(i+1,sch,'p'+(i%40+1),st,st==='final'||st==='confirmed'?'t'+(i%400+1):'',/아동센터/.test(sch)); });
  S.plans=S.programs.slice(0,20).map(p=>({prog:p.key,org:p.org,mode:'own',lessons:[1,2,3,4,5,6,7,8].map(i=>({topic:'주제 '+i,acts:'활동 내용 '+i})),meta:{},src:{name:'a.hwp'},at:'2026-12-01 09:00:00',by:'x'}));
  S.inqs={}; SCH.slice(0,60).forEach((s,i)=>{ S.inqs[s]=[{id:'q'+i,cat:'sched',rows:['r'+(i+1)],labels:['늘봄1반'],text:'문의 '+i,coord:'done',want:'1월 13일',orgs:['호서대학교'],st:i%2?'new':'done',at:'2026-12-03 10:00:00',by:'담당',upd:'2026-12-03 10:00:00',seenS:'',msgs:[{who:'school',name:'담당',text:'문의',at:'2026-12-03 10:00:00'}]}]; });
  const cv=()=>({univ:'호서대학교',role:['주강사'],main:'창의과학',add:[],rg1:'충청남도',rg2:'아산시',area:['충청남도 아산시'],birth:'1990-01-01',edu:[{p:'2009~2013',s:'A대',m:'물리'}],career:[{p:'a',s:'b',m:'c'},{p:'a',s:'b',m:'c'},{p:'a',s:'b',m:'c'}],cert:[],intro:'안녕하세요 '.repeat(20),cdesc:'경력 '.repeat(30)});
  const D=new Date(); D.setDate(D.getDate()+10); const d=D.toISOString().slice(0,10);
  const L=[{kind:'round',id:'r1',org:'호서대학교',title:'2027 상반기 1차 면접',open:true,from:'2026-12-01',to:d,days:[]}];
  for(let i=0;i<60;i++) L.push({kind:'app',id:'iva'+i,org:'호서대학교',mode:'pool',status:'pool',rid:'',name:'신규'+i,phone:'010-1234-'+String(1000+i),cv:cv(),at:'2026-12-08 10:00',...(i%3===0?{chk:{at:'2026-12-08 11:00',by:'김담당'}}:{})});
  for(let i=0;i<40;i++) L.push({kind:'app',id:'ivr'+i,org:'호서대학교',rid:'r1',mode:'slot',slot:'2026-12-20 '+String(10+i%6)+':00',status:i%4?'applied':'sent',name:'신규'+i,phone:'010-1234-'+String(1000+i),at:'2026-12-09 10:00'});
  S.ivDB={loaded:true,list:L};
  S.tScore={...tsSet(),trx:[{id:'ty1',name:'교육청 직무연수',course:'공통',max:30}]};
  S.trx=Array.from({length:30},(_,i)=>({id:'tx'+i,tid:'t'+(i+1),name:'강사'+(i+1),type:'ty1',typeName:'교육청 직무연수',course:'공통',tname:'연수 '+i,date:'2026-11-20',hours:15,status:i%3?'wait':'ok',at:'2026-12-08 10:12:00'}));
  S.ops={...S.ops,name:'김담당',pos:'팀장',phone:'041-423-2429'};
  return [S.rows.length,S.instructors.length,JSON.stringify(S).length]; }"""
async def open_page(p, path='/app.html?admin'):
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1300,'height':900})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    async def rt(route):
        if route.request.url.startswith('file:'): await route.continue_()
        else: await route.fulfill(body='', content_type='application/javascript')
    await pg.route('**/*', rt)
    await pg.goto('file://'+ROOT+path); await pg.wait_for_timeout(1500)
    await pg.add_script_tag(path=ROOT+'/plan_engine.js')
    await pg.evaluate(SETUP)
    return b,pg,errs
