/* ───────── 강사 포털 내 수업 (11.472) ─────────
   확인할 일(배치 확인 · 일정 조정 요청 · 휴강 확인은 여기서만) → 수업 일정(수업 고르기 → 날짜별 일정, 지난 수업 접기) → 신청 현황(있을 때만)
   숫자는 홈과 같은 tMineData에서 계산. 배정 취소는 「수업 정보 · 학교 연락」 창(teacherLayer) 안에 있음 */
function tmTodoRows(t,M){
  return [...M.ack.map(r=>`<li><span class="ttag crit">배치 확인</span><span class="th-tw"><b>${M.nm(r)}</b><span class="small muted">${daysTxt(r.days)} ${hm(r.ts)}~${hm(r.te)} · ${md(r.start)}~${md(r.end)} · ${M.myD(r).length}회</span></span><span class="tmt-b">${tAckBtns(r,t,true)}</span></li>`),
    ...M.off.map(({r,x})=>`<li class="one"><span class="ttag warn">휴강</span><span class="th-tw"><b>${md(x.d)}(${DOWS[dowOf(x.d)]}) ${M.nm(r)}</b><span class="small muted">${esc(x.why||'학교 사정')} · 이날 수업 없음</span></span><span class="tmt-b"><button type="button" class="btn sm pri" data-act="toffseen" data-id="${r.id}" data-d="${x.d}">휴강 확인</button></span></li>`)]; }

/* 수업 고르기 칩: 전체 + 수업별(상태 표시). 5개 넘으면 4개 + 확인 필요 · 선택한 수업만 보이고 「수업 n개 더 보기」 */
function tmChips(M,U){ const mine=M.mine, CM=4; if(mine.length<2) return '';
  const st=r=>M.ackN(r)?['확인 필요','need']:r.status==='final'?['배치 확정','ok']:['확정 전',''];
  const L=U.tmChipAll||mine.length<=CM+1?mine:mine.filter((r,i)=>i<CM||r.id===U.tmCls||M.ackN(r));
  const more=L.length<mine.length?`<button type="button" class="tmf-c tmf-more" data-act="tmchipall" aria-expanded="false">수업 ${mine.length-L.length}개 더 보기</button>`:U.tmChipAll&&mine.length>CM+1?'<button type="button" class="tmf-c tmf-more" data-act="tmchipall" aria-expanded="true">접기</button>':'';
  return `<div class="tmf" role="group" aria-label="수업 고르기"><button type="button" class="tmf-c${U.tmCls?'':' on'}" data-act="tmcls" data-v="" aria-pressed="${!U.tmCls}">전체 <b>${mine.length}</b></button>${L.map(r=>{ const [l,c]=st(r); return `<button type="button" class="tmf-c${U.tmCls===r.id?' on':''}" data-act="tmcls" data-v="${r.id}" aria-pressed="${U.tmCls===r.id}">${tBizDot(r)}<span class="tmf-n" title="${esc(shortSch(r.school)+' · '+clsName(r))}">${M.nm(r)}</span><span class="tmc-st ${c}">${l}</span></button>`; }).join('')}${more}</div>`; }

/* 날짜별 일정: 월 머리 → 날짜 → 그날 수업(시간 · 학교 · 학급 · 프로그램 · n/N회차), 휴강은 빨간 줄 */
function tmAgenda(M,sel,showP){ const ev=sel?M.ev.filter(e=>e.r.id===sel.id):M.ev, E=showP?ev:ev.filter(e=>e.d>=M.today), by={}; let lastM='';
  E.forEach(e=>{ (by[e.d]=by[e.d]||[]).push(e); });
  return Object.keys(by).sort().map(d=>{ const m=`${+d.slice(5,7)}월`, mh=m!==lastM?`<li class="tma-m" aria-hidden="true">${m}</li>`:''; lastM=m;
    return `${mh}<li class="tma-d${d<M.today?' past':''}"><span class="tma-dt"><b>${+d.slice(8,10)}</b><small>${DOWS[dowOf(d)]}</small><span class="sr-only">${md(d)}</span></span><ul class="tma-l">${by[d].map(e=>e.off?`<li class="tma-e off"><span class="tma-t">휴강</span><span class="tma-w"><b>${sel?'':M.nm(e.r)+' '}수업 없음</b><span class="small">${esc(e.off.why||'학교 사정')}</span></span></li>`
      :`<li class="tma-e"><span class="tma-t">${hm(e.r.ts)}~${hm(e.r.te)}</span><span class="tma-w"><b>${sel?esc(prog(e.r.prog).name):M.nm(e.r)}</b><span class="small muted">${tBizChip(e.r)}${sel?'':esc(prog(e.r.prog).name)+' · '}${e.n}/${e.N}회차</span></span></li>`).join('')}</ul></li>`; }).join(''); }

function viewTMine(){ const g=tGuard(); if(g) return g; if(S.ui.ra) return viewRa(); const t=tMe(), A=tRoleA(), U=S.ui, M=tMineData(t), mine=M.mine;
  const todo=tmTodoRows(t,M), TM=5, todoV=U.tmTodoAll?todo:todo.slice(0,TM);
  const todoMore=todo.length>TM?`<button type="button" class="btn sm th-more" data-act="tmtodoall" aria-expanded="${!!U.tmTodoAll}">${U.tmTodoAll?'접기':`${todo.length-TM}건 더 보기`}</button>`:'';
  if(U.tmCls&&!mine.some(r=>r.id===U.tmCls)) U.tmCls='';
  const sel=U.tmCls?mine.find(r=>r.id===U.tmCls):(mine.length===1?mine[0]:null);
  const info=sel?`<div class="tmi"><div class="tmi-m"><b>${tBizDot(sel)}${M.nm(sel)}</b><span class="small muted">${esc(prog(sel.prog).name)} · ${daysTxt(sel.days)} ${hm(sel.ts)}~${hm(sel.te)} · ${md(sel.start)}~${md(sel.end)} · ${M.myD(sel).length}회${fi(sel)===t.id?'':' · 보조강사'}</span></div><button type="button" class="btn sm" data-act="tdetail" data-id="${sel.id}">수업 정보 · 학교 연락</button></div>${raEntry(sel)}`:'';
  const pastN=(sel?M.ev.filter(e=>e.r.id===sel.id):M.ev).filter(e=>e.d<M.today).length, showP=!!U.tmPast, agenda=tmAgenda(M,sel,showP);
  const ask=[...new Set(mine.map(orgOfRow))].map(o=>`<span>문의. <b>${esc(orgShort(o))} 운영 담당자</b> ${orgContactHtml(o)}</span>`).join('');
  const applied=A?tLive().filter(r=>(r.aApps||[]).some(a=>a.tid===t.id)&&fa(r)!==t.id):tLive().filter(r=>r.apps.some(a=>a.tid===t.id)&&fi(r)!==t.id);
  const res=r=>A?(r.aOpen?['검토 중','info']:['마감','']):fi(r)?['미선정','']:r.status==='recruit'?['검토 중','info']:['모집 마감',''], wait=applied.filter(r=>res(r)[0]==='검토 중').length;
  return `<div class="stack tm">${pageHead(`${season().name||''} · ${mine.length}학급 · 수업일 ${M.days.size}일`,'내 수업')}
   ${typeof raTestCard==='function'?raTestCard():''}
   ${todo.length?`<section class="panel tm-p tm-todo" aria-labelledby="tm-h0"><div class="th-sh"><h2 id="tm-h0">확인할 일 <span class="th-n">${todo.length}</span></h2></div><ul class="th-todo">${todoV.join('')}</ul>${todoMore}</section>`:''}
   <section class="panel tm-p" aria-labelledby="tm-h1"><div class="th-sh"><h2 id="tm-h1">수업 일정</h2>${pastN?`<button type="button" class="btn sm" data-act="tmpast" aria-pressed="${showP}">${showP?'지난 수업 숨기기':`지난 수업 ${pastN}회 보기`}</button>`:''}</div>
    ${mine.length?`${tmChips(M,U)}${info}<ol class="tma">${agenda||'<li class="th-emp">남은 수업이 없습니다</li>'}</ol><div class="tm-ask small">${ask}</div>`:`<div class="th-emp"><b>배정된 수업이 없습니다</b><button type="button" class="btn sm" data-act="sbnav" data-v="teacher">${A?'보조강사 모집 보기':'수업 찾기'}</button></div>`}</section>
   ${applied.length?`<section class="panel tm-p" aria-labelledby="tm-h2"><div class="th-sh"><h2 id="tm-h2">신청 현황 <span class="muted tm-n">결과 대기 ${wait}건</span></h2><button type="button" class="btn sm" data-act="sbnav" data-v="teacher">수업 더 찾기</button></div>
    <ul class="tml">${applied.map(r=>{ const [x,c]=res(r); return `<li><span class="tml-m"><b>${M.nm(r)}</b><span class="small muted">${esc(prog(r.prog).name)} · ${daysTxt(r.days)} ${hm(r.ts)} · ${md(r.start)}~${md(r.end)}</span></span><span class="chip ${c}">${x}</span><button type="button" class="btn sm" data-act="tdetail" data-id="${r.id}">자세히</button></li>`; }).join('')}</ul></section>`:''}
   ${tAckPop(t)}</div>`; }
