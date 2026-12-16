/* ===== 운영 시트 대조 =====
   연구원들이 보는 구글 운영 목록 시트와 시스템 학급을 비교해 다른 칸만 보여 줌. 시스템이 몰래 고치지 않음:
   「시스템이 맞음」(운영 시트 그 칸만 시스템 값으로, 운영 관리 서버 adminSheetWrite · 배포 계정에 편집 권한 필요) · 「시트가 맞음」(일정은 그 학급 일정 전체를 한 번에, 강사는 명단에서 찾아 배치) · 「그대로 두기」(r.shIgn에 기억)
   짝: 학교 · 프로그램이 같은 줄 중 교실 · 요일 · 시간 · 시작일이 가장 비슷한 줄. 못 찾으면 직접 골라 r.shPair에 기억 */
const REC_F = [['inst','주강사'],['asst','보조강사'],['start','시작일'],['end','종료일'],['days','요일'],['time','시작·종료 시간'],['ses','총차시'],['cnt','확정인원'],['fin','최종인원'],['dates','수업일'],['cx','운영 취소'],['xin','시작 · 종료일 · 수업일']];
const REC_FL = k => (REC_F.find(x=>x[0]===k)||[k,({xinD:'시작일 · 종료일',xinS:'수업일'})[k]||k])[1];
const recKey = () => `${curBiz()}|${season().k}|${scopeOut()?'o':'s'}`;
const recSt = () => { const R=S.ui.rec=S.ui.rec||{}; return R[recKey()]||(R[recKey()]={}); };
/* 이 시기 · 대상의 운영 시트: 직접 넣은 링크(시기 설정) → 강사서류에 등록된 시트 목록에서 연도 · 시기가 같은 것 */
function recSheetOf(){ const O=scopeOut(), ss=season(), own=O?ss.sheetOut:ss.sheet; if(own) return Promise.resolve({url:own,label:'직접 넣은 링크',own:true});
  const auto=O?ss.sheetOutAuto:ss.sheetAuto; if(S.adminOrg&&auto) return Promise.resolve({url:auto,label:'운영 시트'});
  const nm=ss.name, y=(String(nm).match(/20\d\d/)||[])[0], per=O?'학교밖':stPerOf(nm), saved=(S.kpi||{}).opsSheets||[];
  const getL=S.adminOrg?Promise.resolve(saved):docsOpsList().then(L=>(L&&L.length)?L:saved).catch(()=>saved);
  /* 사업 구분: 강사서류처럼 시트 이름(구분)에 「방학집중형」 · 「소외지역형」이 있으면 그 사업, 없으면 앵커늘봄 */
  const lbBiz=lb=>/방학집중형/.test(lb)?'vac':/소외지역형/.test(lb)?'rural':'anchor', cb=curBiz();
  return getL.then(L=>{ const B=(L||[]).filter(o=>lbBiz(String(o.label||''))===cb), Y=B.filter(o=>!y||String(o.label||'').includes(y)); const hit=Y.filter(o=>stPerOf(String(o.label||''))===per)[0]||(cb!=='anchor'&&Y.length===1?Y[0]:null);
    if(!hit) throw new Error(`「${y||''} ${per}${cb!=='anchor'?' '+bizShort(cb):''}」 운영 시트를 찾지 못했습니다. 아래에 시트 링크를 넣어 주세요`);
    return {url:'https:/'+'/docs.google.com/spreadsheets/d/'+hit.id,label:hit.label||''}; }); }
const recName = v => { const s=String(v??'').replace(/\([^)]*\)/g,' ').replace(/[^가-힣a-zA-Z]/g,''); return /^(구인|구인중|모집|모집중|재모집|미정|미배치|미배정|섭외|섭외중|대기|대기중|결원|배정중|배치중|없음|해당없음)$/.test(s)?'':s; };
const recDow = v => { const s=String(v??''); return DOW_ORDER.filter(d=>s.includes(DOWS[d])).map(d=>DOWS[d]).join(''); };
const recTel = v => (String(v??'').match(/01\d[-\s.]?\d{3,4}[-\s.]?\d{4}|0\d{1,2}[-\s.]?\d{3,4}[-\s.]?\d{4}/g)||[]).map(digits);
/* 시트 읽기 → 학급 줄 [{tab,row,org,school,room,prog,start,end,dow,ts,te,ses,cnt,inst,instTel,asst,asstTel,dates,cx,col}] */
function recParse(d){ const tabs=d.sheets.filter(x=>stOrgSheet(x.name)), use=tabs.length?tabs:d.sheets, out=[], miss=new Set();
  use.forEach(t=>{ const A=(t.values||[]).map(r=>r.map(c=>c==null?'':c)); let hr=-1; for(let i=0;i<Math.min(15,A.length);i++) if(A[i].some(c=>hKey(c)==='학교명'||hKey(c)==='기관명')){ hr=i; break; } if(hr<0) return;
    const RH=A[hr].map(h=>String(h??'').trim()), H=A[hr].map(hKey), col=(...ks)=>{ for(const k of ks){ const i=H.indexOf(hKey(k)); if(i>=0) return i; } return -1; };
    const near=(k,re)=>{ if(k<0) return -1; for(let j=k+1;j<=k+3&&j<H.length;j++){ if(re.test(H[j])) return j; if(/강사/.test(H[j])) break; } return -1; }, TEL=/연락|전화|휴대|핸드폰|번호/;
    const C={seq:col('순번','연번','번호'),memo:col('통화메모','비고','메모'),org:col('운영기관'),sch:col('학교명','기관명'),room:col('교실명/위치','교실명','교실'),prog:col('프로그램명','프로그램'),s:col('시작일','운영시작일'),e:col('종료일','운영종료일'),d:col('요일','운영요일'),ts:col('시작시간','수업시작시간'),te:col('종료시간','수업종료시간'),ses:col('총차시','차시','총운영차시'),cnt:col('확정 인원','확정인원','참여인원','학생수','인원'),fin:col('최종 인원','최종인원'),inst:col('강사명','주강사','주강사명'),asst:col('보조강사','보조강사명')};
    C.instTel=near(C.inst,TEL); C.asstTel=near(C.asst,TEL);
    const F={ses:C.ses>=0&&/수식/.test(RH[C.ses])}; const dayCols=H.map((h,i)=>/^수업일\d+$/.test(h)?i:-1).filter(i=>i>=0);
    [['inst','강사명'],['start','시작일'],['end','종료일'],['time','시작시간'],['ses','총차시'],['dates','수업일1']].forEach(([k,l])=>{ const c=k==='time'?C.ts:k==='start'?C.s:k==='end'?C.e:k==='dates'?dayCols[0]:C[k]; if(c==null||c<0) miss.add(l); });
    const so=orgByName(t.name);
    A.slice(hr+1).forEach((a,ri)=>{ const g=i=>i>=0?a[i]:'', sch=String(g(C.sch)).trim(); if(!sch||/예시|합계|소계/.test(sch)||/예시/.test(String(g(C.seq)))) return;
      const sq=String(g(C.seq)).trim(), memo=String(g(C.memo)), cx=/취소|폐강/.test(sq)||/운영\s*취소|폐강|수업\s*취소/.test(memo)||a.some(v=>/^(운영\s*|수업\s*)?취소(됨)?$|^폐강$/.test(String(v??'').trim()));
      out.push({tab:t.name,row:hr+2+ri,org:orgByName(String(g(C.org)).trim())||so||'',school:sch,room:String(g(C.room)).trim(),prog:String(g(C.prog)).split('\n').filter(Boolean).pop()||'',start:xIso(g(C.s))||'',end:xIso(g(C.e))||'',dow:recDow(g(C.d)),ts:stTime(g(C.ts)),te:stTime(g(C.te)),
        ses:stN(g(C.ses)),cnt:String(g(C.cnt)).trim()===''?null:stN(g(C.cnt)),fin:C.fin<0||String(g(C.fin)).trim()===''?null:stN(g(C.fin)),inst:String(g(C.inst)).trim(),instTel:String(g(C.instTel)).trim(),asst:String(g(C.asst)).trim(),asstTel:String(g(C.asstTel)).trim(),dates:dayCols.map(i=>xIso(a[i])).filter(Boolean),cx,C,dayCols,F}); }); });
  /* 「변경 이력」 탭(시스템이 시트에 쓴 기록): 탭|행 → {cnt|fin:{at,v}} · 나중 기록이 앞 기록을 덮음 (11.407) */
  const HT=d.sheets.find(x=>String(x.name||'').replace(/\s/g,'')==='변경이력'), hist={};
  if(HT) (HT.values||[]).slice(1).forEach(v=>{ const lab=String(v[5]||'').replace(/\s/g,''), kk=/^확정인원/.test(lab)?'cnt':/^최종인원/.test(lab)?'fin':''; if(!kk) return; const k=`${v[2]}|${v[3]}`; (hist[k]=hist[k]||{})[kk]={at:String(v[0]||''),v:String(v[7]??'')}; });
  return {rows:out,miss:[...miss],hist}; }
function recLoad(force){ const st=recSt(); if(st.busy||(st.rows&&!force)) return; st.busy=true; st.err=''; st.tryUrl=''; render();
  recSheetOf().then(h=>{ st.tryUrl=h.url; st.tryLabel=h.own?'직접 넣은 링크':(h.label||''); return h; }).then(h=>run('adminSheetRead',ADMIN_KEY,h.url).then(d=>{ const p=recParse(d); recShareLink(h); Object.assign(st,{url:h.url,label:(h.own?'':h.label+' · ')+d.name,rows:p.rows,miss:p.miss,hist:p.hist,at:now(),err:''}); }))
    .catch(e=>{ st.err=e&&e.message||String(e); }).finally(()=>{ st.busy=false; render(); }); }
/* 호서대 화면에서 자동으로 찾은 시트 링크를 시기 설정에 남겨, 운영 대학 관리자 화면도 같은 시트를 읽게 함 */
function recShareLink(h){ if(S.adminOrg||h.own||!h.url) return; const k=scopeOut()?'sheetOutAuto':'sheetAuto', ss=season(); if(ss[k]===h.url) return; S.seasons=S.seasons.map(x=>x.k===ss.k?{...x,[k]:h.url}:x); save(); }
/* 운영 대학: 호서대 화면에서만 대학별로 나눠 봄(운영 대학 관리자는 처음부터 자기 대학 학급만) */
const recOrgs = L => S.adminOrg?[]:[...new Set(L.map(o=>orgOfRow(o.r)))].sort((a,b)=>{ const i=ORGS.indexOf(a), j=ORGS.indexOf(b); return (i<0?99:i)-(j<0?99:j)||a.localeCompare(b,'ko'); });
/* 시스템 쪽 값 */
const recSysRows = () => S.rows.filter(r=>inScope(r)&&(!S.adminOrg||orgOfRow(r)===S.adminOrg)&&r.status!=='wait');
const recInst = (id,on) => { if(!id||!on) return {n:'',t:''}; const t=S.instructors.find(x=>x.id===id)||{}; return {n:t.name||instName(id)||'',t:t.phone||''}; };
/* 인원(11.405): 시트에 「최종인원」 칸이 있으면 확정 인원 칸 = 학교가 낸 확정 인원, 최종인원 칸 = 운영기관이 올린 최종 인원으로 따로 대조.
   최종인원 칸이 없으면 예전처럼 확정 인원 칸 하나에 최종 인원(없으면 확정 인원) */
const recCntSch = r => cntDone(r)&&r.sc&&r.sc.count!==''&&r.sc.count!=null?+r.sc.count:null;
/* 인원 출처 (11.407): 학교 담당자가 기관 화면 「확정 인원 입력」으로 낸 값인지 · 처음 낸 값 · 최종 인원 업로드인지 */
const recMd = v => { const m=String(v||'').match(/(\d{1,2})[-/.](\d{1,2})[ T]+(\d{1,2}:\d{2})/); return m?`${+m[1]}/${+m[2]} ${m[3]}`:String(v||''); };
function recCntSrc(r){ const sc=r.sc||{}; if(sc.cntSrc==='운영 시트') return {c:'',t:'운영 시트에서 가져옴',sch:false};
  if(!cntDone(r)) return {c:'no',t:'학교 미제출',sch:false}; const at=recMd(sc.cntAt||sc.grAt), f=sc.countSub;
  return f!=null&&f!==''&&+f!==+sc.count?{c:'',t:`학교 제출 · 처음 ${f}명 → 지금 ${sc.count}명`,sch:true,at,first:f}:{c:'sch',t:`학교 제출${at?' · '+at:''}`,sch:true,at}; }
function recFinSrc(r){ const f=finOf(r); if(!f) return null; return f.src==='sheet'?{c:'',t:'운영 시트에서 가져옴'}:{c:'fn',t:`최종 인원 ${f.src==='manual'?'직접 입력':'업로드'}${f.at?' · '+recMd(f.at).split(' ')[0]:''}`}; }
const recSrcTag = (r,k,x) => { const o=k==='fin'||(k==='cnt'&&x&&x.C.fin<0&&finOf(r))?recFinSrc(r):recCntSrc(r); return o?`<span class="rec-src ${o.c}">${esc(o.t)}</span>`:''; };
const recCntLab = r => { const o=recCntSrc(r); return o.sch?`확정인원 (학교 제출${o.at?' '+o.at:''})`:'확정인원'; };
const recFin = r => { const f=finOf(r); return f?(+f.n||0):null; };
const recCnt = (r,x) => x&&x.C.fin>=0?recCntSch(r):(recFin(r)??recCntSch(r));
/* 짝 찾기: 직접 고른 짝 → 운영 중인 학급 점수 높은 순 → 취소 학급 */
function recMatch(st){ const SR=recSysRows(), SH=st.rows||[], used=new Set(), pair=new Map();
  SR.forEach(r=>{ const p=r.shPair; if(!p) return; const x=SH.find(y=>y.tab===p.tab&&y.row===p.row&&schKey(y.school)===schKey(p.sch)&&(!p.prog||nkl(y.prog)===nkl(p.prog))); if(x&&!used.has(x)){ used.add(x); pair.set(r.id,x); } });
  const sk=(a,b)=>{ const x=schKey(a), y=schKey(b); return x===y||(x.length>=3&&y.length>=3&&(x.endsWith(y)||y.endsWith(x))); };
  const C=[]; SR.forEach(r=>{ if(pair.has(r.id)) return; const pn=nkl((prog(r.prog)||{}).name||''), org=orgOfRow(r), room=nk(r.sc&&r.sc.room||r.room||''), dw=daysTxt(r.days||[]).replace(/[,\s]/g,''), ts=r.ts==null?'':hm(r.ts);
    SH.forEach(x=>{ if(used.has(x)||!sk(r.school,x.school)) return; if(x.org&&org&&orgByName(x.org)&&orgByName(x.org)!==orgByName(org)) return; const xp=nkl(x.prog); if(pn&&xp&&!(pn===xp||pn.includes(xp)||xp.includes(pn))) return;
      const sc=10+(room&&nk(x.room)===room?4:0)+(x.dow&&x.dow===recDow(dw)?2:0)+(ts&&x.ts===ts?3:0)+(x.start===r.start?1:0)+(pn&&xp===pn?1:0); C.push({r,x,sc}); }); });
  /* 운영 중인 학급이 먼저 시트 줄을 가져감(취소한 학급이 이름이 더 비슷해도). 취소 학급은 남은 줄하고만 짝 · 못 찾으면 목록에 안 나옴 */
  const cx=r=>r.status==='cancel'?1:0;
  C.sort((a,b)=>cx(a.r)-cx(b.r)||b.sc-a.sc).forEach(({r,x})=>{ if(pair.has(r.id)||used.has(x)) return; used.add(x); pair.set(r.id,x); });
  return {pair,un:SR.filter(r=>!pair.has(r.id)&&r.status!=='cancel'),SH}; }
/* 강사 시트가 맞음(11.404): 매칭을 시스템으로 하지 않는 대학은 운영 시트가 최신이므로 시트의 강사를 시스템에 배치.
   시트 이름 · 휴대폰으로 강사 명단에서 찾음. 이름이 같고(휴대폰이 적혀 있으면 휴대폰도 같은) 사람이 한 명일 때만. 빈 칸 · 구인중 = 배치 없음 */
function recTeacher(name,tel){ const n=recName(name); if(!n) return {tid:''};
  const T=recTel(tel).concat(recTel(name)); let L=(S.instructors||[]).filter(t=>recName(t.name)===n);
  if(L.length&&T.length){ const M=L.filter(t=>T.includes(digits(t.phone||''))); if(!M.length) return {why:'명단의 같은 이름 강사와 휴대폰이 다름'}; L=M; }
  if(!L.length) return {why:'강사 명단에 없는 이름'}; if(L.length>1) return {why:`명단에 같은 이름 ${L.length}명`}; return {tid:L[0].id}; }
function recTBk(r,name,tel){ const t=recTeacher(name,tel); if(t.why) return {tb:null,tbWhy:t.why}; if(!canAssign(r)) return {tb:null,tbWhy:gateReason(r)||'운영 확정 전 학급'}; return {tb:{tid:t.tid}}; }
function recTBackApply(r,x,d){ const isI=d.k==='inst', tid=d.tb.tid, prev=isI?(r.status==='final'?r.inst||'':''):(r.asstPend?'':r.asst||''), lab=isI?'주강사':'보조강사';
  if(isI){ if(tid){ r.inst=tid; if(r.asst===tid){ r.asst=''; delete r.asstPend; } if(r.status!=='final'){ r.status='final'; r.schPend=true; r.finalAt=now(); } } else { r.inst=''; reopenFinal(r); } }
  else { r.asst=tid; delete r.asstPend; delete r.aOpen; if(tid) r.asstAt=now(); }
  const SS={...(S.smsSent||{})}; [prev,tid].filter(Boolean).forEach(t=>{ delete SS[(isI?'inst:main:':'inst:asst:')+t]; }); S.smsSent=SS;   /* 바뀐 강사는 배치 안내 문자 「보낼 차례」로 */
  if(!r.shPair) r.shPair={tab:x.tab,row:x.row,sch:x.school,prog:x.prog};
  const t=`${lab} ${prev?instName(prev):'없음'} → ${tid?instName(tid):'없음'}`; (r.thread=r.thread||[]).push({who:'운영기관',at:now(),text:`운영 시트 대조: ${t} (운영 시트대로)`}); return t; }
const recTClash = (r,d) => d.tb&&d.tb.tid?teacherClash(d.tb.tid,r,d.k==='asst').filter(o=>o.mine).slice(0,2).map(o=>`${instName(d.tb.tid)} 강사가 같은 시간 ${shortSch(o.x.school)} ${clsName(o.x)}에도 배치되어 있음`):[];
const recCanBack = d => REC_BACK.includes(d.k)?!!d.back:d.k==='inst'||d.k==='asst'?!!d.tb:!!d.bk;
/* 총차시 · 확정인원 · 최종인원 · 운영 취소 시트가 맞음(11.406). 바꾼 내용 글을 돌려줌(바꿀 수 없으면 '') */
function recOBack(r,x,k){ const T=t=>{ if(!r.shPair) r.shPair={tab:x.tab,row:x.row,sch:x.school,prog:x.prog}; (r.thread=r.thread||[]).push({who:'운영기관',at:now(),text:`운영 시트 대조: ${t} (운영 시트대로)`}); return t; };
  if(k==='ses'){ const n=classDays(r).length, o=rowHrs(r); if(!x.ses||!n||x.ses%n) return ''; r.perDay=x.ses/n; return T(`총차시 ${o} → ${x.ses} (하루 ${r.perDay}차시)`); }
  if(k==='cnt'){ if(x.cnt==null) return ''; const f=finOf(r); if(x.C.fin<0&&f){ const o=f.n; r.fin={...f,n:x.cnt,src:'sheet',at:now()}; return T(`최종 인원 ${o} → ${x.cnt}명`); }
    r.sc=r.sc||{}; const o=recCntSch(r); if(r.sc.countSub==null&&r.sc.count!=null&&r.sc.count!=='') r.sc.countSub=String(r.sc.count); r.sc.count=String(x.cnt); if(!r.sc.cntAt) r.sc.cntAt=now(); r.sc.cntSrc='운영 시트'; return T(`확정 인원 ${o==null?'없음':o+'명'} → ${x.cnt}명`); }
  if(k==='fin'){ if(x.fin==null) return ''; const p=finOf(r); r.fin={...(p||{}),n:x.fin,src:'sheet',at:now()}; return T(`최종 인원 ${p?p.n+'명':'없음'} → ${x.fin}명`); }
  if(k==='cx'){ if(x.cx&&r.status!=='cancel'){ r.cxPrev={status:r.status,inst:r.inst||'',asst:r.asst||'',asstPend:!!r.asstPend}; r.status='cancel'; r.inst=''; r.asst=''; delete r.asstPend; return T('운영 취소'); }
    if(!x.cx&&r.status==='cancel'){ const p=r.cxPrev; r.status=p&&p.status&&p.status!=='cancel'?p.status:'fixed'; if(p){ r.inst=p.inst; r.asst=p.asst; if(p.asstPend) r.asstPend=true; } delete r.cxPrev; delete r.srcGone; return T(`운영 취소를 풀고 다시 운영 (${(ST[r.status]||[r.status])[0]})`); } }
  return ''; }
const REC_OBACK_ASK = (r,x,d) => d.k==='ses'?`총차시 ${d.sv} → ${x.ses}차시\n하루 차시를 ${x.ses/classDays(r).length}차시로 바꿉니다 (수업일 ${classDays(r).length}일)`
  :d.k==='cnt'?(x.C.fin<0&&finOf(r)?`최종 인원 ${d.sv} → ${x.cnt}명`:`확정 인원 ${d.sv} → ${x.cnt}명\n학교가 아직 내지 않았으면 운영 시트 값으로 제출된 것으로 봅니다 (학교 인원 제출 안내에서 빠짐)`)
  :d.k==='fin'?`최종 인원 ${d.sv} → ${x.fin}명`
  :x.cx?'이 학급을 운영 취소합니다. 배치된 강사도 빠집니다 (취소 전 상태는 기억해 두었다가 시트가 다시 「운영」이면 되돌립니다)':`운영 취소를 풀고 다시 운영으로 바꿉니다${r.cxPrev?' (취소 전 상태 · 강사로 되돌림)':' (운영 확정 상태로)'}`;
/* 한 학급의 다른 칸 */
function recDiffs(r,x){ const out=[], fin=r.status==='final', add=(k,sv,xv,o)=>{ const sig=JSON.stringify([sv,xv]); out.push({k,sv,xv,sig,ign:(r.shIgn||{})[k]===sig,...(o||{})}); };
  const who=(id,on,cell,tel)=>{ const s=recInst(id,on), cn=recName(cell), sameN=s.n?cn.includes(recName(s.n)):!cn, sd=digits(s.t), tl=recTel(tel).concat(recTel(cell)), sameT=!s.n||!sd||!tl.length||tl.includes(sd); return {s,ok:sameN&&(s.n?sameT:true)}; };
  const I=who(r.inst,fin,x.inst,x.instTel); if(!I.ok) add('inst',I.s.n?`${I.s.n}${I.s.t?' · '+I.s.t:''}`:'미정',[x.inst,x.instTel].filter(Boolean).join(' · ')||'빈 칸',{w:x.C.inst>=0,id:r.inst,...recTBk(r,x.inst,x.instTel)});
  const A=who(r.asst,!!(r.asst&&!r.asstPend),x.asst,x.asstTel); if(x.C.asst>=0&&!A.ok) add('asst',A.s.n?`${A.s.n}${A.s.t?' · '+A.s.t:''}`:'없음',[x.asst,x.asstTel].filter(Boolean).join(' · ')||'빈 칸',{w:true,...recTBk(r,x.asst,x.asstTel)});
  /* 운영 시트 안에서 시작일 · 종료일과 수업일 칸이 서로 다르면(예: 시작일 2/4 · 수업일1 2/1) 시스템은 둘을 함께 맞출 수 없어
     시작일 · 수업일을 번갈아 고치게 됨(11.404). 한 줄로 묶어 어느 쪽이 맞는지 고르게 하고, 고른 값으로 시트의 다른 칸도 고침 */
  const xs0=x.dayCols.length?x.dates.slice().sort():[], xin=xs0.length>0&&((x.C.s>=0&&x.start&&x.start!==xs0[0])||(x.C.e>=0&&x.end&&x.end!==xs0[xs0.length-1]));
  if(xin){ const cd=classDays(r); add('xin',`${r.start||'-'} ~ ${r.end||'-'} (${cd.length}일)`,`기간 ${x.start||'-'} ~ ${x.end||'-'} · 수업일 ${xs0[0]} ~ ${xs0[xs0.length-1]} (${xs0.length}일)`,{w:false,xin:true,xs0,fit:cd.length<=x.dayCols.length}); }
  if(!xin&&x.C.s>=0&&(r.start||'')!==x.start) add('start',r.start||'-',x.start||'빈 칸',{w:!!r.start,back:!!x.start});
  if(!xin&&x.C.e>=0&&(r.end||'')!==x.end) add('end',r.end||'-',x.end||'빈 칸',{w:!!r.end,back:!!x.end});
  const sd=recDow(daysTxt(r.days||[])); if(x.C.d>=0&&sd!==x.dow) add('days',sd||'-',x.dow||'빈 칸',{w:!!sd,back:!!x.dow});
  const st=r.ts==null?'':`${hm(r.ts)}~${hm(r.te)}`, xt=x.ts?`${x.ts}~${x.te}`:''; if(x.C.ts>=0&&st&&st!==xt) add('time',st,xt||'빈 칸',{w:true,back:!!(x.ts&&x.te)});
  const h=rowHrs(r); if(x.C.ses>=0&&h&&h!==x.ses){ const n=classDays(r).length; add('ses',h+'차시',x.ses?x.ses+'차시':'빈 칸',{w:!x.F.ses,fx:x.F.ses,...(!x.ses?{bkWhy:'시트 칸이 비어 있음'}:x.ses%n?{bkWhy:`수업일 ${n}일로 나누어떨어지지 않음 · 일정을 먼저 맞춰 주세요`}:{bk:true})}); }
  const c=recCnt(r,x); if(x.C.cnt>=0&&x.cnt!=null?c!==x.cnt:(x.C.cnt>=0&&c!=null)) add('cnt',c==null?'없음':c+'명',x.cnt==null?'빈 칸':x.cnt+'명',{w:c!=null,bk:x.cnt!=null});
  const fn=recFin(r); if(x.C.fin>=0&&x.fin!=null?fn!==x.fin:(x.C.fin>=0&&fn!=null)) add('fin',fn==null?'없음':fn+'명',x.fin==null?'빈 칸':x.fin+'명',{w:fn!=null,bk:x.fin!=null});
  if(x.dayCols.length&&!xin){ const sdz=classDays(r).slice().sort(), xd=x.dates.slice().sort(); if(sdz.join()!==xd.join()) add('dates',sdz,xd,{w:sdz.length<=x.dayCols.length,over:sdz.length>x.dayCols.length,back:xd.length>0}); }
  const scx=r.status==='cancel'; if(scx!==x.cx) add('cx',scx?'운영 취소':'운영',x.cx?'취소 표시':'운영',{w:false,bk:true});
  return out; }
function recAll(){ const st=recSt(); if(!st.rows) return null; const M=recMatch(st), L=[];
  M.pair.forEach((x,id)=>{ const r=S.rows.find(y=>y.id===id); if(!r) return; const D=recDiffs(r,x); if(D.length) L.push({r,x,D}); });
  L.sort((a,b)=>a.x.tab.localeCompare(b.x.tab,'ko')||a.x.row-b.x.row); return {M,L,open:L.reduce((n,o)=>n+o.D.filter(d=>!d.ign).length,0)}; }
/* 알림 건수(11.420): 호서대(총괄) 화면은 호서대 학급만 셈. 다른 대학 학급의 차이는 대조 화면 안에서 대학별로 봄 */
const recOther = r => { if(S.adminOrg) return false; const g=orgOfRow(r); return !!g&&g!==MY_ORG&&g!=='미지정'&&ORGS.includes(g); };
const recOwnN = () => { const st=recSt(); if(!st.rows) return 0; const a=recAll(); return a?a.L.filter(o=>!recOther(o.r)).reduce((n,o)=>n+o.D.filter(d=>!d.ign).length,0):0; };
/* 시트에 쓸 값 */
function recEdits(r,x,d){ const C=x.C, E=[], put=(col,value,lab)=>{ if(col>=0) E.push({tab:x.tab,row:x.row,col:col+1,value,chk:{col:C.sch+1,val:x.school},label:lab||REC_FL(d.k),school:x.school}); };
  if(d.k==='inst'||d.k==='asst'){ const s=d.k==='inst'?recInst(r.inst,r.status==='final'):recInst(r.asst,!!(r.asst&&!r.asstPend)); put(d.k==='inst'?C.inst:C.asst,s.n); const tc=d.k==='inst'?C.instTel:C.asstTel; if(tc>=0) put(tc,s.t||''); }
  else if(d.k==='start') put(C.s,r.start); else if(d.k==='end') put(C.e,r.end);
  else if(d.k==='days') put(C.d,DOW_ORDER.filter(d2=>(r.days||[]).includes(d2)).map(d2=>DOWS[d2]).join(','));
  else if(d.k==='time'){ put(C.ts,hm(r.ts)); put(C.te,hm(r.te)); }
  else if(d.k==='ses') put(C.ses,rowHrs(r)); else if(d.k==='cnt') put(C.cnt,recCnt(r,x),x.C.fin<0&&finOf(r)?'확정인원 (최종 인원)':recCntLab(r)); else if(d.k==='cntS') put(C.cnt,recCntSch(r),recCntLab(r)); else if(d.k==='fin') put(C.fin,recFin(r),'최종인원');
  else if(d.k==='dates'||d.k==='xinS'){ const L=classDays(r).slice().sort(); x.dayCols.forEach((c,i)=>put(c,L[i]||'')); }
  else if(d.k==='xinD'){ if(r.start!==x.start) put(C.s,r.start); if(r.end!==x.end) put(C.e,r.end); }
  return E; }
function recWrite(items,btn){ const st=recSt(); const E=[]; items.forEach(({r,x,d})=>E.push(...recEdits(r,x,d))); if(!E.length){ toast('시트에 쓸 칸이 없습니다'); return; }
  const lb=btn?btn.textContent:''; if(btn){ btn.disabled=true; btn.textContent='시트에 쓰는 중…'; }
  run('adminSheetWrite',ADMIN_KEY,st.url,E).then(res=>{ const sk=res.skip||[]; toast(`운영 시트에 ${res.done}칸 반영했습니다${sk.length?` · 못 쓴 칸 ${sk.length}개(${[...new Set(sk.map(s=>s.why))].join(', ')})`:''}`); st.rows=null; recLoad(true); })
    .catch(e=>{ toast(e&&e.message||String(e)); }).finally(()=>{ if(btn){ btn.disabled=false; btn.textContent=lb; } render(); }); }
/* 시트가 맞음(11.403): 한 칸만 바꾸면 수업일 · 총차시가 따라 바뀌어 차이가 하나씩 새로 뜨므로, 그 학급 일정(요일 · 시간 · 시작일 · 종료일 · 수업일)을 시트대로 한 번에 맞춤.
   그대로 두기 한 항목은 빼고, 처리한 학급은 그 시트 줄과 짝을 고정(같은 학교 · 프로그램 학급끼리 짝이 뒤바뀌지 않게) */
const recHm = v => { const [h,mm]=String(v).split(':').map(Number); return h*60+mm; };
function recBackApply(r,x){ const K=new Set(recDiffs(r,x).filter(d=>REC_BACK.includes(d.k)&&d.back&&!d.ign).map(d=>d.k)); if(!K.size) return null;
  if(K.has('days')) r.days=DOW_ORDER.filter(k=>x.dow.includes(DOWS[k]));
  if(K.has('time')){ r.ts=recHm(x.ts); r.te=recHm(x.te); }
  if(K.has('start')) r.start=x.start; if(K.has('end')) r.end=x.end;
  if(K.has('dates')){ const L=x.dates.slice().sort(); r.daysList=L; r.sc.off=(r.sc.off||[]).filter(v=>L.includes(v)); if(L.length){ if(!x.start) r.start=L[0]; if(!x.end) r.end=L[L.length-1]; } }
  else if((K.has('start')||K.has('end')||K.has('days'))&&r.daysList&&r.daysList.length) rowRedays(r);
  return K; }
/* 시트 안에서 어긋난 학급: v='dates' 수업일이 맞음(시스템 수업일 = 시트 수업일, 시트 시작일 · 종료일을 수업일대로) · v='se' 시작일 · 종료일이 맞음(시스템 기간 = 시트, 수업일은 요일로 다시 계산해 시트 수업일 칸에 씀) */
function recXin(r,x,d,v){ const L=d.xs0, b=classDays(r).length;
  if(v==='dates'){ r.daysList=L.slice(); r.sc.off=(r.sc.off||[]).filter(y=>L.includes(y)); r.start=L[0]; r.end=L[L.length-1]; }
  else { if(x.start) r.start=x.start; if(x.end) r.end=x.end; if(x.dow) r.days=DOW_ORDER.filter(k=>x.dow.includes(DOWS[k])); if(r.daysList&&r.daysList.length) rowRedays(r); const cd=classDays(r); if(cd.length){ r.start=cd[0]; r.end=cd[cd.length-1]; } }
  if(!r.shPair) r.shPair={tab:x.tab,row:x.row,sch:x.school,prog:x.prog};
  const t=v==='dates'?`수업일을 시트 수업일대로 ${L.length}일 (${L[0]} ~ ${L[L.length-1]})`:`기간을 시트 시작일 · 종료일대로 ${r.start} ~ ${r.end} (수업일 ${b}일 → ${classDays(r).length}일)`;
  (r.thread=r.thread||[]).push({who:'운영기관',at:now(),text:`운영 시트 대조: ${t}`}); return t; }
/* 누르기 전에 보여 줄 바뀌는 내용 · 바꾼 뒤에도 남는 일정 차이 */
function recBackPlan(r,x){ const c=JSON.parse(JSON.stringify(r)); if(!c.sc) c.sc={}; const K=recBackApply(c,x); if(!K) return null;
  const tm=o=>o.ts==null?'-':hm(o.ts)+'~'+hm(o.te), L=[], b=classDays(r).length, a=classDays(c).length, hb=rowHrs(r), ha=rowHrs(c);
  if(K.has('days')) L.push(`요일 ${daysTxt(r.days||[])||'-'} → ${daysTxt(c.days)}`);
  if(K.has('time')) L.push(`시간 ${tm(r)} → ${tm(c)}`);
  if(r.start!==c.start) L.push(`시작일 ${r.start||'-'} → ${c.start}`);
  if(r.end!==c.end) L.push(`종료일 ${r.end||'-'} → ${c.end}`);
  if(K.has('dates')||b!==a) L.push(`수업일 ${b}일 → ${a}일`);
  if(hb!==ha) L.push(`총차시 ${hb} → ${ha}`);
  const left=recDiffs(c,x).filter(d=>!d.ign&&['start','end','days','time','dates','ses','xin'].includes(d.k)).map(d=>`${REC_FL(d.k)}(시스템 ${Array.isArray(d.sv)?d.sv.length+'일':d.sv} · 시트 ${Array.isArray(d.xv)?d.xv.length+'일':d.xv})`);
  return {K,L,left}; }
function recBack(r,x){ const P=recBackPlan(r,x); if(!P) return false; if(!r.sc) r.sc={}; recBackApply(r,x);
  if(!r.shPair) r.shPair={tab:x.tab,row:x.row,sch:x.school,prog:x.prog};
  const ig=r.shIgn; if(ig&&Object.keys(ig).length){ const D=recDiffs(r,x), g={...ig}; Object.keys(g).forEach(k=>{ const d=D.find(y=>y.k===k); if(d) g[k]=d.sig; }); r.shIgn=g; }   /* 그대로 두기 한 차이는 일정이 바뀌어도 다시 알리지 않음 */
  (r.thread=r.thread||[]).push({who:'운영기관',at:now(),text:`운영 시트 대조: 일정을 시트대로 (${P.L.join(', ')})`}); return true; }
const recFmt = (d,side) => { const v=side==='s'?d.sv:d.xv; if(d.k!=='dates') return esc(v);
  const A=side==='s'?d.sv:d.xv, B=side==='s'?d.xv:d.sv, Bs=new Set(B), only=A.filter(v=>!Bs.has(v));
  return `${A.length}일${only.length?` · ${side==='s'?'시트에 없음':'시스템에 없음'} ${only.slice(0,6).map(v=>`<span class="rec-d ${side==='s'?'add':'del'}">${+v.slice(5,7)}/${v.slice(8,10)}</span>`).join('')}${only.length>6?` 외 ${only.length-6}`:''}`:''}`; };
const REC_BACK = ['start','end','days','time','dates'];
function recPanel(){ const st=recSt(); if(!st.rows&&!st.busy&&!st.err) setTimeout(()=>recLoad(),0);
  const O=scopeOut(), ss=season(), own=O?ss.sheetOut:ss.sheet, u=S.ui, f=u.recF||'';
  const link=`<details class="rec-link" ${st.err&&/찾지 못했/.test(st.err)?'open':''}><summary class="small">시트 링크 ${own?'바꾸기':'직접 넣기'}</summary><div class="row" style="gap:6px;margin-top:6px"><input id="rec-url" class="fq" style="max-width:460px" placeholder="구글 시트 링크 (docs.google.com/spreadsheets/d/…)" value="${esc(own||'')}"><button class="btn sm" data-act="recurl">저장</button>${own?'<button class="btn sm" data-act="recurl0">자동으로 찾기</button>':''}</div></details>`;
  const head=`<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="small muted">${st.busy?'운영 시트를 읽는 중…':st.label?`${esc(st.label)} · ${esc(st.at)} 읽음`:''}</span><button class="btn sm" data-act="recload" ${st.busy?'disabled':''}>다시 대조</button><span style="flex:1"></span>${link}</div>`;
  if(st.err) return `<div class="panel stack rec">${head}<div class="notice small">${esc(st.err)}${st.tryUrl&&!/찾지 못했/.test(st.err)?`<div style="margin-top:6px">읽으려던 시트: <b>${esc(st.tryLabel||'운영 시트')}</b> <a href="${esc(st.tryUrl)}" target="_blank" rel="noopener">시트 열기</a></div>`:''}</div></div>`;
  if(!st.rows) return `<div class="panel stack rec">${head}</div>`;
  const A=recAll(), all0=A.L.flatMap(o=>o.D.map(d=>({...o,d}))), OG=recOrgs([...A.M.pair.keys()].map(id=>({r:S.rows.find(y=>y.id===id)})).filter(o=>o.r).concat(all0)), uo=OG.includes(u.recOrg)?u.recOrg:'', all=all0.filter(o=>!uo||orgOfRow(o.r)===uo), open=all.filter(o=>!o.d.ign), grp=k=>({inst:'p',asst:'p',start:'d',end:'d',dates:'d',xin:'d',days:'t',time:'t',ses:'n',cnt:'n',fin:'n',cx:'n'})[k];
  const cnt=k=>k==='ign'?all.filter(o=>o.d.ign).length:open.filter(o=>!k||grp(o.d.k)===k).length, vis=f==='ign'?all.filter(o=>o.d.ign):open.filter(o=>!f||grp(o.d.k)===f);
  const sel=u.recSel||{}, sk=o=>o.r.id+'|'+o.d.k, selL=vis.filter(o=>sel[sk(o)]&&o.d.w), selB=vis.filter(o=>sel[sk(o)]&&!o.d.ign&&recCanBack(o.d)), selA=vis.filter(o=>!o.d.ign&&(o.d.w||recCanBack(o.d))), allOn=selA.length&&selA.every(o=>sel[sk(o)]);
  const chips=[['','전체'],['p','강사'],['d','날짜 · 수업일'],['t','요일 · 시간'],['n','차시 · 인원 · 취소']].map(([k,l])=>{ const n=cnt(k); return `<button class="fchip ${f===k?'on':''}${n||f===k?'':' zero'}" data-act="recf" data-v="${k}">${l} <em>${n}</em></button>`; }).join('');
  const open0=all0.filter(o=>!o.d.ign), orgChips=OG.length>1?`<div class="seg rec-seg" role="group" aria-label="운영 대학">${[['','전체',open0.length],...OG.map(g=>[g,orgShort(g),open0.filter(o=>orgOfRow(o.r)===g).length])].map(([g,l,n])=>`<button class="${g?'og'+tOrgIdx(g):''} ${uo===g?'on':''}" data-act="recorg" data-v="${esc(g)}" aria-pressed="${uo===g}"${g===MY_ORG?' title="위쪽 알림 · 탭 숫자는 이 대학 학급만 셉니다"':''}>${g?'<i class="odot" aria-hidden="true"></i>':''}${esc(l)} <em>${n}</em></button>`).join('')}</div>`:'';
  const byR=new Map(); vis.forEach(o=>{ if(!byR.has(o.r.id)) byR.set(o.r.id,{r:o.r,x:o.x,L:[]}); byR.get(o.r.id).L.push(o); });
  const rowH=o=>{ const d=o.d, id=o.r.id; return `<div class="rec-row ${d.ign?'ign':''}"><input type="checkbox" data-recsel="${esc(sk(o))}" ${sel[sk(o)]?'checked':''} ${d.w||recCanBack(d)?'':'disabled'} aria-label="선택"><span class="rec-k">${REC_FL(d.k)}</span>
    <div class="rec-v"><small>시스템</small><span class="rec-s${d.sv==='없음'?' none':''}">${recFmt(d,'s')}</span>${d.k==='cnt'||d.k==='fin'?`<div>${recSrcTag(o.r,d.k,o.x)}</div>`:''}</div><div class="rec-v"><small>운영 시트${d.fx?' · 수식 칸':''}</small><span class="rec-x">${recFmt(d,'x')}</span></div>
    <div class="rec-a">${d.ign?`<button class="btn sm" data-act="recunign" data-id="${id}" data-k="${d.k}">다시 알리기</button>`:`<button class="btn sm" data-act="recign" data-id="${id}" data-k="${d.k}">그대로 두기</button>${d.xin?`<button class="btn sm" data-act="recxin" data-id="${id}" data-v="dates" title="시스템 수업일을 시트 수업일대로, 시트의 시작일 · 종료일 칸도 수업일대로 고칩니다">수업일이 맞음</button><button class="btn sm" data-act="recxin" data-id="${id}" data-v="se" ${d.fit?'':'disabled'} title="${d.fit?'시스템 기간을 시트 시작일 · 종료일대로, 시트의 수업일 칸도 다시 씁니다':'시트 수업일 칸이 모자라 쓸 수 없습니다'}">시작일 · 종료일이 맞음</button>`:''}${d.tbWhy||d.bkWhy?`<span class="small muted rec-why" title="시트가 맞음을 쓸 수 없는 까닭">${esc(d.tbWhy||d.bkWhy)}</span>`:''}${d.k==='cx'||d.k==='inst'||d.k==='asst'||d.k==='cnt'||d.k==='fin'?`<button class="btn sm" data-act="open" data-id="${id}">학급 열기</button>`:''}${recCanBack(d)?`<button class="btn sm" data-act="recback" data-id="${id}" data-k="${d.k}">시트가 맞음</button>`:''}${d.w?`<button class="btn sm pri" data-act="recput" data-id="${id}" data-k="${d.k}">시스템이 맞음</button>`:`<span class="small muted rec-why">${d.fx?'수식 칸 · 수업일을 맞추면 따라 바뀜':d.over?'수업일 칸이 모자람':d.k==='cx'?'시트에서 직접 표시':d.xin?'운영 시트 안에서 서로 다름':''}</span>`}`}</div></div>`; };
  return `<div class="panel stack rec">${head}
   ${st.miss.length?`<div class="small lv-warn">시트에서 ${st.miss.map(esc).join(' · ')} 칸을 찾지 못했습니다. 그 항목은 대조하지 않습니다.</div>`:''}
   <div class="rec-fbar">${orgChips}<span class="rec-fl">${A.M.un.length?`<button class="lnk small" data-act="recun">짝 못 찾은 학급 ${A.M.un.length} ›</button>`:''}<button class="lnk small${f==='ign'?' on':''}" data-act="recf" data-v="${f==='ign'?'':'ign'}" aria-pressed="${f==='ign'}">${f==='ign'?'차이 목록으로 ›':`그대로 두기 한 것 ${cnt('ign')} ›`}</button></span></div>
   ${f==='ign'?`<div class="small muted">그대로 두기 한 것 ${cnt('ign')}건 · 같은 차이는 다시 알리지 않습니다. 「다시 알리기」로 되돌릴 수 있습니다.</div>`:`<div class="fchips" role="group" aria-label="차이 항목">${chips}</div>`}
   ${f!=='ign'&&selA.length?(()=>{ const nSel=vis.filter(o=>sel[sk(o)]).length; return `<div class="rec-selbar"><label class="small rec-allv"><input type="checkbox" data-recallv="1" ${allOn?'checked':''}> 보이는 ${selA.length}건 모두 선택</label>${nSel?`<span class="rec-seln"><b>${nSel}건 선택</b><button class="btn sm" data-act="recignsel" ${selL.length?'':'disabled'}>그대로 두기 ${selL.length}</button><button class="btn sm" data-act="recbacksel" ${selB.length?'':'disabled'}>시트가 맞음 ${selB.length}</button><button class="btn sm pri" data-act="recputsel" ${selL.length?'':'disabled'}>시스템이 맞음 ${selL.length}</button></span>`:'<span class="small muted rec-seln">고르면 한꺼번에 처리할 수 있습니다</span>'}</div>`; })():''}
   ${f==='n'?`<div class="notice small row" style="gap:8px;align-items:center;margin:0"><span>학교가 낸 확정 인원 전체(차이 없는 학급 포함)는 <b>검토 · 매칭 → 기관 안내 → ③ 확정 인원 → 학급별 인원 확인</b>에서 보고 바로 반영합니다.</span><button class="btn sm" data-act="cntgo" style="margin-left:auto">학급별 인원 확인 열기</button></div>`:''}
   ${u.recUn?recUnPanel(A):''}
   ${byR.size?[...byR.values()].map(g=>`<div class="rec-g${u.recFocus===g.r.id?' focus':''}" id="recg-${esc(g.r.id)}"><div class="rec-gh"><input type="checkbox" data-recall="${g.r.id}" ${g.L.filter(o=>o.d.w||recCanBack(o.d)).every(o=>sel[sk(o)])&&g.L.some(o=>o.d.w||recCanBack(o.d))?'checked':''} aria-label="이 학급 모두 선택">${OG.length>1?`<span class="orgtag og${tOrgIdx(orgOfRow(g.r))}">${esc(orgShort(orgOfRow(g.r)))}</span>`:''}<b>${esc(shortSch(g.r.school))} ${esc(clsName(g.r))}</b><span class="small muted">${esc((prog(g.r.prog)||{}).name||'')} · ${daysTxt(g.r.days||[])} ${g.r.ts!=null?hm(g.r.ts):''}</span><span class="small muted" style="margin-left:auto">${esc(g.x.tab)} 탭 ${g.x.row}행</span></div>${g.L.map(rowH).join('')}</div>`).join(''):`<div class="small muted" style="padding:10px 0">${f==='ign'?'그대로 두기 한 차이가 없습니다.':'시스템과 운영 시트가 모두 같습니다.'}</div>`}
   <div class="small muted">「시스템이 맞음」 운영 시트 그 칸을 시스템 값으로 고치고 노란색 · 메모를 남깁니다(시트의 「변경 이력」 탭에 기록) · 「시트가 맞음」 시스템을 운영 시트대로 바꿉니다(일정은 학급 일정 전체를 한 번에, 강사는 강사 명단에서 이름 · 휴대폰으로 찾아 배치) · 「그대로 두기」 같은 차이는 다시 알리지 않습니다</div></div>`; }
function recUnPanel(A){ const L=A.M.un, used=new Set([...A.M.pair.values()]), free=A.M.SH.filter(x=>!used.has(x));
  return `<div class="rec-un"><div class="row between"><b class="small">짝 못 찾은 학급 ${L.length}개</b><button class="lnk small" data-act="recun">닫기</button></div>
   ${L.map(r=>{ const k=schKey(r.school), C=free.filter(x=>{ const y=schKey(x.school); return y===k||(y.length>=3&&k.length>=3&&(y.endsWith(k)||k.endsWith(y))); }), opts=(C.length?C:free).slice(0,200);
     return `<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;padding:5px 0;border-top:1px solid var(--line)"><span style="min-width:220px"><b>${esc(shortSch(r.school))} ${esc(clsName(r))}</b> <span class="small muted">${esc((prog(r.prog)||{}).name||'')}</span></span>
      <select id="recp-${r.id}" style="max-width:420px"><option value="">시트 줄 고르기${C.length?'':' (같은 학교 없음 · 전체)'}</option>${opts.map(x=>`<option value="${esc(x.tab)}|${x.row}">${esc(x.tab)} ${x.row}행 · ${esc(x.school)} ${esc(x.room)} · ${esc(x.prog)} · ${esc(x.dow)} ${esc(x.ts)}</option>`).join('')}</select><button class="btn sm" data-act="recpair" data-id="${r.id}">짝 짓기</button></div>`; }).join('')}</div>`; }
/* 메뉴 · 위쪽 알림 */
function recNotice(){ const st=recSt(); if(!st.rows&&!st.busy&&!st.err&&S.ui.role==='admin') setTimeout(()=>recLoad(),400); if(!st.rows||(S.ui.bview==='rec'&&route()==='board')) return ''; const n=recOwnN(); if(!n) return '';
  return `<div class="notice small row" style="gap:8px;align-items:center">운영 시트와 다른 곳이 <b>${n}건</b> 있습니다. 강사 · 일정을 바꿨다면 운영 시트에도 반영해 주세요.<button class="btn sm" data-act="recgo" style="margin-left:auto">운영 시트 대조 보기</button></div>`; }
function recAct(a,el){ const st=recSt(), A=()=>recAll(), find=(id,k)=>{ const X=A(); if(!X) return null; const o=X.L.find(o=>o.r.id===id); if(!o) return null; const d=o.D.find(d=>d.k===k); return d?{r:o.r,x:o.x,d}:null; };
  switch(a){
    case 'recload': st.rows=null; recLoad(true); return false;
    case 'recgo': S.ui.bview='rec'; S.ui.recOrg=S.adminOrg?'':MY_ORG; S.ui.recSel={}; goView('board'); return true;
    case 'recf': S.ui.recF=el.dataset.v; return true;
    case 'recorg': S.ui.recOrg=el.dataset.v; S.ui.recSel={}; return true;
    case 'recun': S.ui.recUn=!S.ui.recUn; return true;
    case 'recurl': { const v=(document.getElementById('rec-url')||{}).value||''; if(v&&!/docs\.google\.com\/spreadsheets\/d\/[\w-]/.test(v)){ toast('구글 시트 링크를 넣어 주세요'); return false; } const k=scopeOut()?'sheetOut':'sheet'; S.seasons=S.seasons.map(x=>x.k===season().k?{...x,[k]:v.trim()}:x); save(); st.rows=null; st.err=''; recLoad(true); toast(v?'시트 링크를 저장했습니다':'시트 링크를 지웠습니다'); return true; }
    case 'recurl0': { if(!confirm('직접 넣은 시트 링크를 지우고 강사서류에 등록된 시트에서 자동으로 찾을까요?')) return false; const k=scopeOut()?'sheetOut':'sheet'; S.seasons=S.seasons.map(x=>{ if(x.k!==season().k) return x; const y={...x}; delete y[k]; return y; }); save(); st.rows=null; st.err=''; recLoad(true); return true; }
    case 'recign': case 'recunign': { const o=find(el.dataset.id,el.dataset.k); if(!o) return true; const g={...(o.r.shIgn||{})}; if(a==='recign') g[o.d.k]=o.d.sig; else delete g[o.d.k]; o.r.shIgn=g; save(); return true; }
    case 'recput': { const o=find(el.dataset.id,el.dataset.k); if(!o) return true; const v=x=>Array.isArray(x)?x.length+'일':(x===''||x==null?'(빈칸)':x); if(!confirm(`${shortSch(o.r.school)} ${clsName(o.r)}의 ${REC_FL(o.d.k)}은(는) 시스템이 맞나요?\n운영 시트 칸을 시스템 값으로 고칩니다.\n시스템: ${v(o.d.sv)}\n운영 시트: ${v(o.d.xv)}`)) return false; recWrite([o],el); return false; }
    case 'recputsel': case 'recignsel': { const X=A(), sel=S.ui.recSel||{}, L=[]; (X?X.L:[]).forEach(o=>o.D.forEach(d=>{ if(sel[o.r.id+'|'+d.k]&&d.w&&!d.ign) L.push({r:o.r,x:o.x,d}); })); if(!L.length) return true;
      if(a==='recignsel'){ if(!confirm(`선택한 ${L.length}건을 「그대로 두기」로 처리할까요? 같은 차이는 다시 알리지 않습니다.`)) return false; L.forEach(o=>{ o.r.shIgn={...(o.r.shIgn||{}),[o.d.k]:o.d.sig}; }); S.ui.recSel={}; save(); return true; }
      if(!confirm(`선택한 ${L.length}건은 시스템이 맞나요?\n운영 시트의 해당 칸이 시스템 값으로 바뀝니다.`)) return false; S.ui.recSel={}; recWrite(L,el); return false; }
    case 'recxin': { const o=find(el.dataset.id,'xin'); if(!o) return true; const v=el.dataset.v, L=o.d.xs0;
      const msg=v==='dates'?`시스템 수업일을 시트 수업일대로 ${L.length}일(${L[0]} ~ ${L[L.length-1]})로 바꾸고,\n운영 시트의 시작일 · 종료일 칸도 ${L[0]} · ${L[L.length-1]}(으)로 고칩니다.`:`시스템 기간을 시트 시작일 · 종료일(${o.x.start||'-'} ~ ${o.x.end||'-'})대로 바꾸고 수업일을 ${o.x.dow||daysTxt(o.r.days)}요일로 다시 계산한 뒤,\n운영 시트의 수업일 칸도 그대로 고칩니다.`;
      if(!confirm(`${shortSch(o.r.school)} ${clsName(o.r)}: 운영 시트 안에서 시작일 · 종료일과 수업일이 서로 다릅니다.\n\n${msg}\n\n강사 · 기관 화면에도 바뀐 일정이 보입니다.`)) return false;
      const t=recXin(o.r,o.x,o.d,v); save(); toast(`시스템 ${t} · 운영 시트를 고치는 중…`); recWrite([{r:o.r,x:o.x,d:{k:v==='dates'?'xinD':'xinS'}}],el); return true; }
    case 'recbacksel': { const X=A(), sel=S.ui.recSel||{}, uo=S.ui.recOrg||'', G=new Map(); (X?X.L:[]).forEach(o=>{ if(uo&&orgOfRow(o.r)!==uo) return; o.D.forEach(d=>{ if(sel[o.r.id+'|'+d.k]&&!d.ign&&recCanBack(d)){ if(!G.has(o.r.id)) G.set(o.r.id,{r:o.r,x:o.x,D:[]}); G.get(o.r.id).D.push(d); } }); });
      if(!G.size) return true; const n=[...G.values()].reduce((a,g)=>a+g.D.length,0), nf=[...G.values()].filter(g=>g.r.status!=='final'&&g.D.some(d=>d.k==='inst'&&d.tb.tid)).length, ns=[...G.values()].filter(g=>g.D.some(d=>REC_BACK.includes(d.k))).length;
      if(!confirm(`선택한 ${n}건(${G.size}학급)을 운영 시트대로 시스템에 반영할까요?${ns?`\n· 일정: ${ns}학급은 일정 전체(요일 · 시간 · 시작일 · 종료일 · 수업일)를 시트대로 맞춥니다`:''}${nf?`\n· 배치 확정 전 ${nf}학급은 배치 확정으로 바꿉니다`:''}${[...G.values()].some(g=>g.D.some(d=>d.k==='cx'))?`\n· 운영 취소 표시가 다른 ${[...G.values()].filter(g=>g.D.some(d=>d.k==='cx')).length}학급은 시트대로 취소하거나 되돌립니다`:''}\n· 바뀐 강사는 배치 안내 문자 「보낼 차례」로 올라옵니다`)) return false;
      let sk=0; G.forEach(g=>{ const has=k=>g.D.some(d=>d.k===k), r=g.r, x=g.x;
        if(has('cx')){ recOBack(r,x,'cx'); if(r.status==='cancel') return; }
        if(g.D.some(d=>REC_BACK.includes(d.k))) recBack(r,x);
        ['ses','cnt','fin'].forEach(k=>{ if(has(k)&&!recOBack(r,x,k)) sk++; });
        g.D.filter(d=>d.k==='inst'||d.k==='asst').forEach(d=>recTBackApply(r,x,d)); });
      S.ui.recSel={}; save(); toast(`${G.size}학급을 운영 시트대로 반영했습니다${sk?` · 총차시 등 ${sk}건은 일정이 맞지 않아 그대로 둠`:''}`); return true; }
    case 'recback': { const o=find(el.dataset.id,el.dataset.k); if(!o) return true;
      if(['ses','cnt','fin','cx'].includes(o.d.k)){ if(!o.d.bk) return true; if(!confirm(`${shortSch(o.r.school)} ${clsName(o.r)}의 ${REC_FL(o.d.k)}을(를) 운영 시트대로 바꿀까요?\n\n${REC_OBACK_ASK(o.r,o.x,o.d)}`)) return false;
        const t=recOBack(o.r,o.x,o.d.k); if(t){ save(); toast(`운영 시트대로 바꿨습니다 · ${t}`); } else toast('바꿀 수 없습니다. 일정을 먼저 맞춰 주세요'); return true; }
      if(!REC_BACK.includes(o.d.k)){ if(!o.d.tb) return true; const tid=o.d.tb.tid, isI=o.d.k==='inst', cl=recTClash(o.r,o.d), fin=isI&&tid&&o.r.status!=='final';
        if(!confirm(`${shortSch(o.r.school)} ${clsName(o.r)}의 ${REC_FL(o.d.k)}을(를) 운영 시트대로 바꿀까요?\n\n${REC_FL(o.d.k)} ${o.d.sv} → ${tid?instName(tid):'없음'}${fin?'\n배치 확정 전 학급이라 배치 확정으로 바꿉니다 (학교 공개는 기존 「학교 공개」 단계에서)':''}${!tid&&isI&&o.r.status==='final'?'\n주강사를 비우면 배치 확정이 풀립니다':''}${cl.length?'\n\n확인할 점: '+cl.join(', '):''}\n\n바뀐 강사는 배치 안내 문자 「보낼 차례」로 올라옵니다.`)) return false;
        const t=recTBackApply(o.r,o.x,o.d); save(); toast(`운영 시트대로 바꿨습니다 · ${t}`); return true; }
      const P=recBackPlan(o.r,o.x); if(!P){ toast('시트대로 바꿀 일정이 없습니다'); return true; }
      if(!confirm(`${shortSch(o.r.school)} ${clsName(o.r)}의 일정을 운영 시트대로 한 번에 맞출까요?\n\n${P.L.join('\n')}${P.left.length?`\n\n바꾼 뒤에도 시트와 다른 것: ${P.left.join(', ')}`:''}\n\n강사 · 기관 화면에도 바뀐 일정이 보입니다.`)) return false;
      if(recBack(o.r,o.x)){ save(); toast(`일정을 운영 시트대로 맞췄습니다 (${P.L.length}가지)`); } return true; }
    case 'recpair': { const r=S.rows.find(x=>x.id===el.dataset.id), v=(document.getElementById('recp-'+el.dataset.id)||{}).value||''; if(!r||!v){ toast('시트 줄을 골라 주세요'); return false; } const [tab,row]=[v.slice(0,v.lastIndexOf('|')),+v.slice(v.lastIndexOf('|')+1)], x=(st.rows||[]).find(y=>y.tab===tab&&y.row===row); if(!x) return true; r.shPair={tab,row,sch:x.school}; save(); toast('짝을 지었습니다'); return true; }
  }
  return null; }
document.addEventListener('change',e=>{ const t=e.target; if(!t||!t.dataset) return;
  if(t.dataset.recsel){ const s=S.ui.recSel=S.ui.recSel||{}; if(t.checked) s[t.dataset.recsel]=1; else delete s[t.dataset.recsel]; render(); }
  else if(t.dataset.recallv){ const s=S.ui.recSel={}; if(t.checked) document.querySelectorAll('.rec input[data-recsel]:not(:disabled)').forEach(c=>{ s[c.dataset.recsel]=1; }); render(); }
  else if(t.dataset.recall){ const X=recAll(); if(!X) return; const o=X.L.find(o=>o.r.id===t.dataset.recall); if(!o) return; const s=S.ui.recSel=S.ui.recSel||{}; o.D.filter(d=>(d.w||recCanBack(d))&&!d.ign).forEach(d=>{ if(t.checked) s[o.r.id+'|'+d.k]=1; else delete s[o.r.id+'|'+d.k]; }); render(); } });
