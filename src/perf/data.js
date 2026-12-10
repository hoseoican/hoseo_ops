/* 시험 자료 생성기: SETUP(check.py) 뒤에 부름. sc = {P:프로그램 수, T:강사 수, SC:기관 수, R:학급 수}
   항상 같은 값이 나오게 난수는 고정 씨앗. 상태 · 기간 · 요일 · 휴강 · 수업일 목록 · 타대학 · 학교밖 등 여러 경우를 섞음 */
(sc)=>{
  const F=['창의과학','문화예술','체육','교과교육','기후환경','학교적응정서','인문사회'], RG=['천안시','아산시','당진시','예산군','홍성군'];
  let seed=7; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; }, pick=a=>a[Math.floor(rnd()*a.length)];
  S.activeOrgs=['호서대학교','상명대학교'];
  S.programs=Array.from({length:sc.P},(_,i)=>({key:'p'+(i+1),name:'시험 프로그램 '+(i+1),field:F[i%7],org:i%5===4?'상명대학교':'호서대학교',conds:i%4===1?[{k:'c'+i,t:'교실에 빔프로젝터가 있나요?',type:'yn'}]:[],aliases:i%6===0?['별칭'+i]:[]}));
  S.instructors=Array.from({length:sc.T},(_,i)=>({id:'t'+(i+1),name:'강사'+(i+1),phone:'010'+String(10000000+i*7919).slice(0,8),kind:i%13===12?'':['전문강사','전문강사','학부생 강사','대학원생 강사','전문강사'][i%5],...(i%6===5?{asstOnly:true}:{}),progs:['p'+(i%sc.P+1),'p'+((i*3)%sc.P+1)],fields:[F[i%7]],issues:i%17===3?[{id:'is'+i,type:'지각',date:'2026-11-0'+(i%9+1),memo:'5분 지각',by:'김담당'}]:[],email:'t'+i+'@x.cc',years:i%9,region:pick(RG),car:i%2?'yes':'no',manualAt:'x',...(i%23===5?{ban:{on:true,why:'무단 불참',at:'2026-11-01'}}:{}),...(i%19===4?{vendor:'모두다교육협동조합'}:{}),...(i%29===9?{isNew:true}:{}),...(i%31===2?{org:'상명대학교'}:{}),
    trainings:i%3?[{id:'a'+i,date:'2026-05-02',name:'공통연수',course:'공통',hours:4},{id:'b'+i,date:'2026-07-02',name:'프로그램 연수',course:'프로그램',hours:6}]:[]}));
  const SCH=Array.from({length:sc.SC},(_,i)=>(i%10===9?'시험지역아동센터'+(i+1):'시험'+(i+1)+'초등학교'));
  S.contacts={}; SCH.forEach((s,i)=>{ S.contacts[s]={name:'담당'+i,mobile:'010-5555-'+String(1000+i),phone:'041-000-'+String(1000+i),email:i%7===6?'':'s'+i+'@b.c',consent:i%8===7?'no':'yes',share:i%5?'yes':'no',addrDo:'충청남도',addrSi:pick(RG),addrRest:String(i),kakao:i%3===0}; });
  S.schoolLinks=SCH.map((s,i)=>({school:s,token:'tok'+i,link:'https://example.invalid/?s='+i}));
  const ST=['final','final','final','proposed','wait','change','confirmed','fixed','recruit','blocked','cancel','final','wait','proposed'];
  const SPAN=[['2027-01-05','2027-01-26'],['2027-01-04','2027-02-19'],['2026-09-01','2026-12-18'],['2027-01-11','2027-01-22'],['2026-12-28','2027-01-15']];
  const DAYS=[[1],[2,4],[1,3,5],[1,2,3,4,5],[3],[5],[2]];
  S.rows=Array.from({length:sc.R},(_,i)=>{ const sch=SCH[i%sc.SC], st=ST[i%ST.length], out=/아동센터/.test(sch), sp=SPAN[i%5], dy=DAYS[i%7], pk='p'+(i%sc.P+1), hasI=['final','fixed','recruit'].includes(st)&&i%9!==8;
    const r={...blankRow(),id:'r'+(i+1),no:i+1,region:pick(RG),school:sch,srcSchool:sch,origProg:pk,prog:pk,changeReason:'',grade:['1~2학년','3~4학년','5~6학년','전학년'][i%4],start:sp[0],end:sp[1],days:dy,ts:540+(i%4)*60,te:620+(i%4)*60,total:[8,12,16,20,24][i%5],expected:12+(i%9),room:'늘봄'+(i%5+1)+'반',note:i%13===4?'체험형 희망':'',
      src:{school:sch,prog:'시험 프로그램',start:sp[0],end:sp[1],grade:'3',time:'09:00~10:20',days:'월',total:8,exp:16,room:'늘봄'},fix:[],status:st,perDay:1+(i%2),srcIdx:i+1,season:curSK(),...(out?{out:true}:{}),flags:[],hist:[],verified:{},edited:{}};
    r.sc.room=r.room; r.sc.count=st==='wait'?'':String(10+(i%12)); r.sc.gk='3';
    if(i%10===3) r.sc.off=[addDay(sp[0],7)];
    if(i%14===6){ const L=[]; for(let d=sp[0],k=0;d<=sp[1]&&k<200;d=addDay(d,1),k++) if(dy.includes(dowOf(d))) L.push(d); if(L.length) r.daysList=L; }
    if(hasI){ r.inst='t'+(i%sc.T+1); if(i%6===2) r.asst='t'+((i*5)%sc.T+1); } else if(st!=='wait'&&st!=='cancel'){ r.apps=['t'+(i%sc.T+1),'t'+((i*7)%sc.T+1),'t'+((i*11)%sc.T+1)].filter((v,j,a)=>a.indexOf(v)===j); }
    if(i%8===1) r.aApps=['t'+((i*13)%sc.T+1)];
    if(i%4===0) r.thread=[{who:'호서대',text:'운영안을 보냈습니다. 확인해 주세요.',at:'10/26 09:30'},{who:'학교',text:'확인했습니다.',at:'10/27 10:00'}];
    if(i%21===5) r.memo='메모 '+i;
    if(i%33===7) r.label='A반';
    return r; });
  S.plans=S.programs.slice(0,Math.ceil(sc.P/2)).map(p=>({prog:p.key,org:p.org,mode:'own',lessons:[1,2,3,4,5,6,7,8].map(i=>({topic:'주제 '+i,acts:'활동 내용 '+i})),meta:{},src:{name:'a.hwp'},at:'2026-12-01 09:00:00',by:'x'}));
  S.inqs={}; SCH.slice(0,Math.ceil(sc.SC/2)).forEach((s,i)=>{ S.inqs[s]=[{id:'q'+i,cat:['sched','inst','etc'][i%3],rows:['r'+(i+1)],labels:['늘봄1반 · 시험 프로그램'],text:'문의 '+i,coord:'done',want:'1월 13일',orgs:['호서대학교'],st:['new','done','ing'][i%3],at:'2026-12-03 10:00:00',by:'담당'+i,upd:'2026-12-03 10:00:00',seenS:'',msgs:[{who:'school',name:'담당',text:'문의',at:'2026-12-03 10:00:00'}]}]; });
  S.joinReqs=SCH.slice(0,Math.ceil(sc.SC/3)).map((s,i)=>({id:'j'+i,school:s,name:'담당'+i,phone:'041-000-'+(1000+i),mobile:'010-5555-'+(1000+i),email:'s'+i+'@b.c',status:['new','approved','rejected'][i%3],at:'2026-12-01 09:0'+(i%10)+':00',decidedAt:i%3?'2026-12-02 10:00:00':'',reason:i%3===2?'확인 불가':'',season:curSK()}));
  const cv=i=>({univ:'호서대학교',role:['주강사'],main:F[i%7],add:[],rg1:'충청남도',rg2:'아산시',area:['충청남도 아산시'],birth:'1990-01-01',edu:[{p:'2009~2013',s:'A대',m:'물리'}],career:[{p:'a',s:'b',m:'c'},{p:'a',s:'b',m:'c'},{p:'a',s:'b',m:'c'}],cert:[],intro:'안녕하세요 '.repeat(20),cdesc:'경력 '.repeat(30)});
  const L=[{kind:'round',id:'r1',org:'호서대학교',title:'2027 상반기 1차 면접',open:true,from:'2026-12-01',to:'2026-12-20',place:'호서대학교',days:[]}];
  const NP=Math.max(6,Math.round(sc.T*0.15)), NR=Math.max(4,Math.round(sc.T*0.1));
  for(let i=0;i<NP;i++) L.push({kind:'app',id:'iva'+i,org:'호서대학교',mode:'pool',status:i%13===12?'cancel':'pool',rid:'',name:'신규'+i,phone:'010-1234-'+String(1000+i),cv:cv(i),at:'2026-12-08 10:00',...(i%3===0?{chk:{at:'2026-12-08 11:00',by:'김담당'}}:{}),...(i%7===4?{sup:{items:['photo','edu'],why:'사진이 흐립니다.',at:'2026-12-09 09:00',by:'김담당',...(i%2?{doneAt:'12/9 14:20'}:{})}}:{})});
  /* 회차 신청: 서버가 실제로 남기는 모양 네 가지 — 기존 강사(tid, 이력서 없음) · 예전 신청서 + 따로 낸 신규 등록(위 신규i 와 같은 이름 · 휴대폰) · 등록한 뒤 시간을 고른 사람(같은 기록에 cv · poolAt) · 예전 신청서만(이력서 미등록) */
  for(let i=0;i<NR;i++){ const st=['applied','sent','ok','done','chg'][i%5], k=i%4, base={kind:'app',id:'ivr'+i,org:'호서대학교',rid:'r1',mode:'slot',slot:'2026-12-20 '+String(10+i%6)+':'+['00','15','30','45'][Math.floor(i/6)%4],status:st,at:'2026-12-09 10:00'};
    if(k===3) L.push({...base,name:'강사'+(i+1),phone:S.instructors[i].phone,tid:'t'+(i+1)});
    else if(k===0) L.push({...base,name:'신규'+i,phone:'010-1234-'+String(1000+i)});
    else if(k===1) L.push({...base,name:'등록'+i,phone:'010-2345-'+String(1000+i),cv:cv(i),poolAt:'2026-12-08 09:00',...(i%3===0?{chk:{at:'2026-12-09 11:00',by:'김담당'}}:{}),...(i%7===1?{sup:{items:['info'],why:'직업 칸을 적어 주세요.',at:'2026-12-09 12:00',by:'김담당'}}:{})});
    else L.push({...base,name:'옛신청'+i,phone:'010-3456-'+String(1000+i),region:'충청남도 아산시',field:F[i%7],years:1}); }
  S.ivDB={loaded:true,list:L};
  S.tScore={...tsSet(),trx:[{id:'ty1',name:'교육청 직무연수',course:'공통',max:30,note:'교육청 연수원'},{id:'ty2',name:'프로그램 연수',course:'프로그램',max:10,note:''}]};
  S.trx=Array.from({length:Math.max(3,Math.round(sc.T*0.08))},(_,i)=>({id:'tx'+i,tid:'t'+(i+1),name:'강사'+(i+1),type:'ty1',typeName:'교육청 직무연수',course:'공통',tname:'연수 '+i,date:'2026-11-20',hours:15,status:['wait','ok','no'][i%3],why:i%3===2?'차시 불일치':'',at:'2026-12-08 10:12:00'}));
  S.ops={...S.ops,name:'김담당',pos:'팀장',phone:'041-423-2429'};
  S.holidays=['2026-12-25','2027-01-01','2027-02-05','2027-02-08','2026-10-09'];
  return [S.rows.length,S.instructors.length,JSON.stringify(S).length]; }
