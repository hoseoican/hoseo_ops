/* ───────── 강사 포털 홈 (11.471) ─────────
   왼쪽 메뉴(PC) · 아래 탭(휴대폰)의 첫 화면. 「무엇을 해야 하는지」를 한곳에 모으고, 실제 처리는 각 메뉴에서 함.
   숫자 칸 3개(다음 수업 · 배정 학급 · 신청 진행) → 할 일 | 내 상태 → 다가오는 수업 | 공지사항
   수업 숫자 · 할 일 · 다가오는 수업은 내 수업과 같은 자료(tMineData)에서 계산 → 두 화면 숫자가 늘 같음 */

/* 내 수업 자료: 배정된 수업 · 내 수업일 · 휴강 · 확인할 일(배치 확인 · 휴강 확인) */
function tMineData(t){ const today=grToday();
  const mine=tLive().filter(r=>(fi(r)===t.id||fa(r)===t.id)&&r.status!=='cancel').sort((a,b)=>String(a.start).localeCompare(String(b.start))||String(a.ts).localeCompare(String(b.ts)));
  const myD=r=>(fa(r)===t.id&&fi(r)!==t.id?aDaysOf(r):classDays(r)).slice().sort(), days=new Set(mine.flatMap(myD));
  const offs=r=>(r.offLog||[]).filter(x=>(r.sc.off||[]).includes(x.d)), offNew=r=>fi(r)===t.id?offs(r).filter(x=>!x.tSeen):[];
  const ackN=r=>ackLive(r)&&!tAckV(r,t), nm=r=>`${esc(shortSch(r.school))} · ${esc(clsName(r))}`;
  const ev=[]; mine.forEach(r=>{ const D=myD(r); D.forEach((d,i)=>ev.push({d,r,n:i+1,N:D.length})); offs(r).forEach(x=>ev.push({d:x.d,r,off:x})); });
  ev.sort((a,b)=>a.d.localeCompare(b.d)||String(a.r.ts).localeCompare(String(b.r.ts)));
  const ack=mine.filter(ackN), off=mine.flatMap(r=>offNew(r).map(x=>({r,x})));
  return {today,mine,myD,days,offs,offNew,ackN,nm,ev,up:ev.filter(e=>e.d>=today),ack,off,todoN:ack.length+off.length}; }

/* 메뉴 옆 처리 건수(홈에는 붙이지 않음: 같은 일을 두 번 세지 않게) */
function tNavN(k){ const t=tMe(); if(!t) return 0;
  if(k==='tmine') return tAckN(t)+tOffN(t);
  if(k==='tnotice') return route()==='tnotice'?0:tNtNew(t).length;
  if(k==='tiv') return tRoleA()?0:tIvSent().length;
  if(k==='tinfo') return typeof trxMine==='function'?trxMine(t).filter(o=>o.status==='no').length:0;
  return 0; }

/* 홈 할 일: [색, 종류, 무엇, 언제 · 설명, 갈 메뉴, 단추 글자] — 처리는 그 메뉴에서 */
function tHomeTodo(t,M){ const L=[], A=tRoleA(), dl=d=>`${md(d)}(${DOWS[dowOf(d)]})`;
  if(M.ack.length){ const r=M.ack[0], f=M.myD(r).find(d=>d>=M.today)||r.start; L.push(['crit','배치 확인',M.ack.length>1?`${M.nm(r)} 외 ${M.ack.length-1}학급`:M.nm(r),`첫 수업 ${dl(f)}`,'tmine','배치 확인']); }
  if(typeof raTodoHome==='function') L.push(...raTodoHome(M));   /* 활동 결과표 마감 알림(172) */
  M.off.forEach(({r,x})=>L.push(['warn','휴강',`${dl(x.d)} ${M.nm(r)}`,`${esc(x.why||'학교 사정')} · 이날 수업 없음`,'tmine','휴강 확인']));
  if(!A){ tIvSent().forEach(a=>{ const sn=tIvSupN(a); L.push(['crit','면접',esc(a.title||'강사 면접'),`${esc(ivSlotLab(a.slot))} · ${sn?`참석 여부와 등록 내용 보완 ${sn}건`:'참석 여부를 알려 주세요'}`,'tiv','참석 회신']); });   /* 보완 요청도 함께 알림 (11.539) */
    if(typeof ivqTNeed==='function'&&ivqTNeed()&&ivTBooked()) L.push(['crit','면접','강사 이력서 작성','면접 전에 이력서를 내 주세요','tiv','이력서 작성']);
    const I=S.iv; if(I&&I.notice&&!I.hasScore&&!(I.apps||[]).some(a=>IV_LIVE.includes(a.status))) L.push(['warn','면접','면접 기록 없음','면접을 신청하거나, 이미 봤다면 면접 본 대학에 결과 등록을 요청해 주세요','tiv','면접 신청']);
    if(trainOn()){ const Z=tsSet().train, h=trainHours(t), need=+Z.need||0; if(need&&h<need&&Z.mode==='block') L.push(['warn','연수',`연수 이수 ${h} / ${need}차시`,'채워야 주강사 신청을 할 수 있습니다','tinfo','연수 현황']); } }
  const no=typeof trxMine==='function'?trxMine(t).filter(o=>o.status==='no').length:0; if(no) L.push(['warn','연수',`외부 연수 이수증 반려 ${no}건`,'고쳐서 다시 제출해 주세요','tinfo','이수증 보기']);
  const nw=tNtNew(t); if(nw.length) L.push(['','새 공지',nw.length>1?`${esc(nw[0].title)} 외 ${nw.length-1}건`:esc(nw[0].title),'공지사항','tnotice','보기']);
  return L; }

/* 내 상태: [이름, 상태 html, 단추 html] — 홈 · 내 정보 · 서류가 같이 씀. 매뉴얼 · 개인정보 동의는 로그인 때 이미 마친 것이라 넣지 않음 */
function tStatusRows(t){ const A=tRoleA(), I=S.iv, R=[];
  if(window.ON_PAGES&&window.DOCS_API) R.push(['강사 서류','<span class="muted">센터가 요청하면 제출</span>','<button type="button" class="btn sm" data-act="tdocs">서류 제출 · 보완</button>']);
  if(!A){ const live=I&&(I.apps||[]).find(a=>a.rid&&IV_LIVE.includes(a.status));
    R.push(['면접',I&&I.hasScore?`<span class="ttag ok">${I.skip?'면제':'완료'}</span>`:live?`<span class="ttag warn">면접 예정</span> <span class="small">${esc(ivSlotLab(live.slot))}</span>`:'<span class="ttag warn">기록 없음</span>',I&&I.hasScore||live?'':'<button type="button" class="btn sm" data-act="sbnav" data-v="tiv">면접 신청</button>']); }
  if(trainOn()){ const Z=tsSet().train, h=trainHours(t), need=+Z.need||0; R.push(['연수 이수',need?`<b>${h}</b> / ${need}차시<span class="th-bar" aria-hidden="true"><i style="width:${Math.min(100,Math.round(h/need*100))}%"></i></span>`:`<b>${h}</b>차시`,'']); }
  return R; }

function viewTHome(){ const g=tGuard(); if(g) return g; const t=tMe(), A=tRoleA(), M=tMineData(t), U=S.ui;
  const go=(v,l,pri)=>/^ra:/.test(v)?`<button type="button" class="btn sm${pri?' pri':''}" data-act="ratodo" data-id="${esc(v.slice(3))}">${l}</button>`:`<button type="button" class="btn sm${pri?' pri':''}" data-act="sbnav" data-v="${v}">${l}</button>`;   /* ra:학급 → 그 학급 활동 결과표 */
  const kpi=(v,lab,num,unit,sub,warn)=>`<button type="button" class="th-k${warn?' warn':''}" data-act="sbnav" data-v="${v}"><span class="th-k-l">${lab}</span><span class="th-k-v"><b>${num}</b>${unit}</span><span class="th-k-s" title="${esc(sub)}">${esc(sub)}</span></button>`;
  const nx=M.up.find(e=>!e.off), dd=d=>`${d.slice(5,7)}.${d.slice(8,10)}`;
  const applied=A?tLive().filter(r=>(r.aApps||[]).some(a=>a.tid===t.id)&&fa(r)!==t.id):tLive().filter(r=>r.apps.some(a=>a.tid===t.id)&&fi(r)!==t.id);
  const wait=applied.filter(r=>A?r.aOpen:(!fi(r)&&r.status==='recruit')).length, open=A?tLive().filter(r=>r.aOpen&&fa(r)!==t.id).length:tJobs(t,true).length;
  const todo=tHomeTodo(t,M), TM=5, tl=U.thAll?todo:todo.slice(0,TM), more=todo.length-tl.length;
  const up=M.up.slice(0,4), N=tNoticeItems(t).filter(x=>!x.act), nw=new Set(tNtNew(t).map(x=>x.id));
  const emp=(h,b)=>`<div class="th-emp"><b>${h}</b>${b||''}</div>`;
  return `<div class="stack th">${pageHead(season().name||'',`${t.name} 강사님`)}
   <div class="th-ks k3" role="group" aria-label="현황 요약">
    ${nx?kpi('tmine','다음 수업',dd(nx.d),`(${DOWS[dowOf(nx.d)]})`,`${shortSch(nx.r.school)} ${clsName(nx.r)} · ${hm(nx.r.ts)}`):kpi('tmine','다음 수업','—','','예정된 수업 없음')}
    ${kpi('tmine','배정 학급',M.mine.length,'학급',`수업일 ${M.days.size}일${M.todoN?` · 확인할 일 ${M.todoN}`:''}`,M.todoN>0)}
    ${kpi('teacher',A?'보조강사 신청':'신청 진행',applied.length,'건',`결과 대기 ${wait} · 모집 중 ${open}`)}</div>
   <div class="th-row">
    <section class="panel th-p" aria-labelledby="th-todo"><div class="th-sh"><h2 id="th-todo">할 일${todo.length?` <span class="th-n">${todo.length}</span>`:''}</h2></div>
     ${todo.length?`<ul class="th-todo">${tl.map(([c,tag,what,when,v,l])=>`<li class="one"><span class="ttag ${c}">${tag}</span><span class="th-tw"><b>${what}</b><span class="small muted">${when}</span></span>${go(v,l,c==='crit')}</li>`).join('')}</ul>${more?`<button type="button" class="btn sm th-more" data-act="thall" aria-expanded="false">${more}건 더 보기</button>`:U.thAll&&todo.length>TM?'<button type="button" class="btn sm th-more" data-act="thall" aria-expanded="true">접기</button>':''}`:emp('처리할 일이 없습니다',go('teacher',A?'보조강사 모집 보기':'수업 찾기'))}</section>
    <section class="panel th-p" aria-labelledby="th-st"><div class="th-sh"><h2 id="th-st">내 상태</h2>${go('tinfo','내 정보 · 서류')}</div>
     ${(()=>{ const R=tStatusRows(t); return R.length?`<dl class="th-st">${R.map(([k,v,b])=>`<div><dt>${k}</dt><dd>${v}${b}</dd></div>`).join('')}</dl>`:emp('확인할 상태가 없습니다'); })()}</section></div>
   <div class="th-row">
    <section class="panel th-p" aria-labelledby="th-up"><div class="th-sh"><h2 id="th-up">다가오는 수업</h2>${up.length?go('tmine','전체 일정'):''}</div>
     ${up.length?`<ul class="th-up">${up.map(e=>`<li${e.off?' class="off"':''}><span class="th-d"><b>${dd(e.d)}</b><small>${DOWS[dowOf(e.d)]}</small></span><span class="th-c"><b>${tBizDot(e.r)}${M.nm(e.r)}${e.off?' 휴강':''}</b><span class="small${e.off?'':' muted'}">${e.off?`${esc(e.off.why||'학교 사정')} · 수업 없음`:`${hm(e.r.ts)}~${hm(e.r.te)}`}</span></span>${e.off?'':`<span class="th-cn small muted">${e.n}/${e.N}회차</span>`}</li>`).join('')}</ul>`:emp('예정된 수업이 없습니다')}</section>
    <section class="panel th-p" aria-labelledby="th-nt"><div class="th-sh"><h2 id="th-nt">공지사항</h2>${N.length?go('tnotice','전체 보기'):''}</div>
     ${N.length?`<ul class="th-nt">${N.slice(0,4).map(x=>`<li><button type="button" class="th-nt-a" data-act="tntgo" data-v="${esc(x.id)}"><span class="ttag ${x.c}">${x.tag}</span><span class="th-nt-t"><span class="th-nt-x" title="${esc(x.title)}">${esc(x.title)}</span>${nw.has(x.id)?'<span class="th-new" aria-hidden="true"></span><span class="sr-only">새 공지</span>':''}</span><span class="th-nt-go" aria-hidden="true">›</span></button></li>`).join('')}</ul>`:emp('공지사항이 없습니다')}
</section></div>
   ${tAsk()}</div>`; }
