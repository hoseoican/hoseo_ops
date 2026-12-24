/* ===== 학급 상세 창 구성 (11.421) =====
   머리(학교 · 학급 · 상태 · 더 보기) → 한눈에 보기 → 확인할 점 → 지금 할 일 → 탭(일정 · 정보 / 강사 / 운영 조건 / 기록)
   · 가끔 쓰는 동작과 위험한 동작은 「더 보기」 메뉴(위험한 것은 구분선 아래 빨간 글자, 누르면 한 번 더 확인)
   · 탭은 S.ui.dTab에 기억(다음 학급을 열어도 같은 탭). 기록 탭 숫자 = 학교가 새로 남긴 글(localStorage anc_thSeen)
   · 고치던 내용이 있으면 닫을 때 확인(dDirty) */
const D_TABS = [['inst','강사'],['info','일정 · 정보'],['log','기록'],['cond','운영 조건']];   /* 자주 쓰는 순 */
const D_SEEN_K = 'anc_thSeen';
function dSeenGet(){ try{ return JSON.parse(localStorage.getItem(D_SEEN_K)||'{}')||{}; }catch(e){ return {}; } }
function dSeenSet(id,at){ try{ const o=dSeenGet(); o[id]=at; localStorage.setItem(D_SEEN_K,JSON.stringify(o)); }catch(e){} }
const dFromSchool = m => /^(학교|기관|school)$/.test(String(m.who||''));
function dNewN(r){ const s=dSeenGet()[r.id]||''; return (r.thread||[]).filter(m=>dFromSchool(m)&&String(m.at||'')>s).length; }
function dDirty(){ const id=S.ui.drawer; if(!id) return false; const v=x=>((document.getElementById(x)||{}).value||'').trim();
  return !!((S.ui.edit&&S.ui.edit.id===id)||S.ui.nEdit===id||(S.ui.reopenAsk===id&&v('reopen-why'))||v('d-msg')); }

/* 학급 정보 복사 (11.547 · 11.548): 카카오톡에 그대로 붙여 넣는 글. 첫 줄은 <학교 · 기관명>만(장소 · 요일은 넣지 않음). 빈 값은 「미입력」 */
function clsInfoText(r){ const p=prog(r.prog)||{}, yd=d=>/^\d{4}-\d{2}-\d{2}/.test(String(d||''))?String(d).slice(2,10):'', mi='미입력';
  const per=yd(r.start)&&yd(r.end)?`${yd(r.start)}~${yd(r.end)}`:mi, dw=(r.days||[]).length?(r.days.map(d=>DOWS[d]).join('·')+'요일'):'', tm=r.ts!=null&&r.te!=null&&r.ts!==''&&r.te!==''?`${hm(r.ts)}~${hm(r.te)}`:'';
  const gr=isOut(r)?'':rowGrade(r), n=String(((r.sc||{}).count)??'').trim(), tg=[gr,n?`${n}명`:''].filter(Boolean).join('/');
  return [`<${r.school||'미입력'}>`,`-프로그램명: ${p.name||mi}`,`-기간: ${per}`,`-일시: ${[dw,tm].filter(Boolean).join(' ')||mi}`,`-대상: ${tg||mi}`].join('\n'); }
function dHead(r){ const c=S.contacts[r.school]||{}, op=S.ui.dMore===r.id;
  return `<div class="dv-h"><div class="dv-ht"><h2 id="dv-t" tabindex="-1">${esc(r.school)}</h2><div class="dv-hs"><b>${esc(clsName(r))}</b> · ${esc((prog(r.prog)||{}).name||'')} · ${esc(rowGrade(r))} · 운영 ${esc(orgShort(orgOfRow(r))||'-')} · ${isOut(r)?'목록':'교육청'} 순번 ${esc(r.no)}</div>${isOut(r)?`<div class="dv-hs">기관 주소 ${c.addr?esc(c.addr):'<span class="muted">아직 입력 전</span>'}</div>`:''}</div>
   <div class="dv-ha">${stPill(r.status)}<button type="button" class="dv-copy" data-act="dcopy" data-id="${r.id}" aria-label="학급 정보 복사 (카카오톡에 붙여 넣기용)">정보 복사</button><div class="dv-more"><button class="btn sm" data-act="dmore" data-id="${r.id}" aria-expanded="${op}" aria-controls="dv-menu">더 보기</button>${op?`<div class="dv-menu" id="dv-menu" role="group" aria-label="더 보기">
     <button data-act="split" data-id="${r.id}">학급 나누기</button><button data-act="mwnew" data-k="site" data-r="${r.id}">민원 기록</button>
     <div class="dv-sep" aria-hidden="true"></div>
     <label class="dv-st">상태 직접 바꾸기<select id="d-status">${ST_ORDER.map(s=>`<option value="${s}" ${r.status===s?'selected':''}>${ST[s][0]}</option>`).join('')}</select></label>
     ${r.status!=='cancel'?`<button class="bad" data-act="cancelask" data-id="${r.id}">운영 취소</button>`:''}${r.splitFrom?`<button class="bad" data-act="delsplit" data-id="${r.id}">이 학급 삭제</button>`:''}</div>`:''}</div>
    <button class="btn sm" data-act="close">닫기</button></div></div>`; }

/* 한눈에 보기(11.421 다듬음): 칸 7개 대신 한 판에 위계 — ① 수업 시간(가장 크게) ② 기간 · 차시 · 장소 · 인원 ③ 사람(강사 · 학교 담당자, 바로 걸 수 있는 번호) */
function dGlance(r,band){ const sc=r.sc, c=S.contacts[r.school]||{}, n=classDays(r).length, h=n*r.perDay, tdiff=r.total&&h!==r.total, tok=tdiff&&typeof totOk==='function'&&totOk(r);
  const tel=v=>v?`<a class="tel" href="tel:${esc(String(v).replace(/[^0-9+]/g,''))}">${esc(fmtPhone1(v))}</a>`:'';
  const t=S.instructors.find(x=>x.id===r.inst)||{}, fin=r.status==='final', phs=[c.phone,c.mobile].filter(x=>x&&String(x).trim());
  const facts=[r.start?`${md(r.start)} ~ ${md(r.end)}`:'',`수업일 ${n}일`,`${h}차시${tdiff?` <em class="${tok?'dg-ok':'dg-w'}">원본 ${r.total}차시${tok?' · 확인함':''}</em>`:''}`,esc(sc.room||r.room||''),`${esc(sc.count||r.expected||'-')}명${r.cntAt?' 확정':''}`].filter(Boolean);
  return `<section class="dg2" aria-label="한눈에 보기">
   <div class="dg2-top"><div class="dg2-when"><b>${esc(daysTxt(r.days)||'요일 미정')} ${r.ts!=null?`${hm(r.ts)}~${hm(r.te)}`:''}</b><span class="small muted">일별 ${r.perDay}차시</span></div>
    <ul class="dg2-f">${facts.map(x=>`<li>${x}</li>`).join('')}</ul></div>
   <div class="dg2-ppl">
    <div class="dg2-p"><span class="dg2-k">강사</span><div>${r.inst?`<b>${esc(instName(r.inst))}</b>${fin?'':' <small class="muted">배치 전</small>'}${t.phone?` ${tel(t.phone)}`:''}`:'<span class="muted">미배치</span>'}<div class="small muted">${r.asst?`보조 ${esc(instName(r.asst))}${r.asstPend?' (가배치)':''}`:'보조 없음'}</div></div></div>
    <div class="dg2-p"><span class="dg2-k">${isOut(r)?'기관':'학교'}</span><div>${c.name?`<b>${esc(c.name)}</b>`:phs.length?'<b>대표번호</b>':'<span class="muted">담당자 입력 전</span>'} ${phs.map(tel).join(' · ')}<div class="small muted">${c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a> · `:''}카톡방 ${c.kakao?'입장':'미입장'}</div></div></div>
   </div>${band||''}</section>`; }
function dCmp(r){ const p=prog(r.prog)||{}, sc=r.sc, n=classDays(r).length, all=!!S.ui.dCmpAll;
  const L=[['학교명',r.srcSchool,r.school],['프로그램',r.src.prog,p.name],['시작일',ymd(r.src.start),ymd(r.start)],['종료일',ymd(r.src.end),ymd(r.end)],['요일',r.src.days,daysTxt(r.days)],['시간',r.src.time,`${hm(r.ts)}~${hm(r.te)}`],
    ['총차시',r.total,`${n}일 × ${r.perDay} = ${n*r.perDay}`,r.total&&r.total!==n*r.perDay],['인원',r.expected,sc.count],['장소',r.room,sc.room]]
    .map(([k,a,b,d])=>({k,a:a??'',b:b??'',d:d!=null?!!d:(String(a??'')!==''&&String(b??'')!==''&&String(a)!==String(b))}));
  const D=L.filter(x=>x.d), V=all?L:D;
  return `<div class="dv-sec"><div class="dv-sh"><h3>원본과 비교</h3><span class="small muted">${D.length?`다른 항목 ${D.length}`:'원본과 같음'}</span><button class="lnk small" data-act="dcmpall" aria-pressed="${all}">${all?'다른 항목만 보기':'전체 비교 보기'}</button></div>
   ${V.length?`<div class="cmp"><div class="h">항목</div><div class="h">원본</div><div class="h">현재 값</div>${V.map(x=>`<div class="k">${x.k}</div><div>${esc(x.a===''?'-':x.a)}</div><div class="${x.d?'chg':''}">${esc(x.b===''?'-':x.b)}</div>`).join('')}</div>`:''}</div>`; }

/* 협의 후 수정(11.451): 자주 쓰는 수정 버튼을 탭 안 맨 아래에서 한눈에 보기 아래 띠로 올림. 고치는 칸도 탭 위에서 바로 열림.
   띠 = 학교 변경 요청 · 다시 열기 요청 중 · 최근 수정 1건 · 버튼. 전체 이력은 일정 · 정보 탭 */
const dEdOk = r => ['confirmed','recruit','proposed','change','fixed','final','blocked'].includes(r.status)&&!!((r.sc&&r.sc.at)||curBiz()!=='anchor');
function dEdBand(r){ if(!dEdOk(r)) return ''; const sc=r.sc, L=r.adminEdits||[], a=L[L.length-1], ed=S.ui.edit&&S.ui.edit.id===r.id;
  return `<div class="dg2-ed">
   ${sc.changeReq?`<div class="dg2-req"><b>학교 변경 요청</b> ${esc(sc.changeReq)}</div>`:''}
   ${r.reopen?`<div class="dg2-req"><b>학교에 수정 요청 중</b> ${esc(r.reopen.why)} <span class="muted small">${esc(r.reopen.at)}</span> <button class="btn sm" data-act="reopen-cancel" data-id="${r.id}">요청 철회</button></div>`:''}
   <div class="dg2-er"><div class="dg2-last">${a?`<div class="dg2-lm small muted"><span>최근 협의 수정 ${esc(a.at)}</span><span class="${a.seen?'':'dg2-un'}">${a.seen?'학교 확인함':'학교 확인 전'}</span>${L.length>1?`<button class="lnk dg2-hl" data-act="dhist">이력 ${L.length}건 보기</button>`:''}</div><ul class="dg2-cl">${a.changes.slice(0,3).map(c=>`<li>${esc(c)}</li>`).join('')}${a.changes.length>3?`<li class="muted">외 ${a.changes.length-3}건</li>`:''}</ul>`:'<span class="small muted">협의 후 수정한 내용이 없습니다.</span>'}</div>
    ${ed?'':`<div class="dg2-eb"><button class="btn sm pri" data-act="ed-start" data-id="${r.id}">직접 수정</button>${sc.at?`<button class="btn sm" data-act="reopen-ask" data-id="${r.id}" ${r.reopen?'disabled':''}>학교에 수정 요청</button>`:''}</div>`}</div>
   ${S.ui.reopenAsk===r.id?`<div class="stack" style="gap:6px"><textarea id="reopen-why" aria-label="학교에 보낼 수정 요청 내용" placeholder="학교에 보낼 수정 요청 내용 (예: 태블릿 수량을 다시 확인해 주세요)"></textarea><div class="row"><button class="btn sm pri" data-act="reopen-ok" data-id="${r.id}">수정 요청 보내기</button><button class="btn sm" data-act="reopen-no">취소</button></div></div>`:''}</div>`; }
/* 협의 내용으로 수정 칸(11.453): 일정 → 인원 · 장소 → 강사 요청 → 협의 기록 순으로 묶고, 저장 전에 바뀌는 항목과 총차시를 바로 보여 줌 */
function edDiff(r,e){ const sc=r.sc, L=[], same=(a,b)=>String(a??'')===String(b??'');
  if(!same(r.start,e.start)) L.push('시작일'); if(!same(r.end,e.end)) L.push('종료일');
  if(daysTxt(r.days)!==daysTxt([...e.days].sort())) L.push('요일'); if(!same(r.ts==null?'':hm(r.ts),e.ts)||!same(r.te==null?'':hm(r.te),e.te)) L.push('시간');
  if(!same(sc.room||r.room,e.room)) L.push('교실'); if(!same(sc.count,e.count)) L.push('인원'); if(!same(sc.multi,e.multi)) L.push('다문화 인원');
  if(!same(sc.spYn||'',e.spYn)||!same(sc.sp??'',e.sp)) L.push('특수학생'); if(['exp','assist','same'].some(k=>!!sc.req[k]!==!!e.req[k])||!same(sc.reqEtc,e.reqEtc)) L.push('강사 요청');
  return L; }
function edSumHtml(r,e){ const L=edDiff(r,e), t={...r,start:e.start,end:e.end,days:[...e.days],daysList:null,sc:{...r.sc,off:(r.sc.off||[]).filter(d=>d>=r.start&&d<=r.end)}};
  const n=e.start&&e.end&&e.days.length?classDays0(t).length:0, now=classDays(r).length*r.perDay, tot=n*r.perDay;
  return `<span class="ed-si"><span class="ed-sk">바뀌는 항목</span> ${L.length?`<b>${L.join(', ')}</b>`:'<span class="muted">아직 없음</span>'}</span><span class="ed-si"><span class="ed-sk">총차시</span> <b>수업일 ${n}일 × ${r.perDay}차시 = ${tot}차시</b>${tot!==now?` <span class="muted">(지금 ${now}차시)</span>`:''}</span>`; }
function edSumUpd(){ const e=S.ui.edit, r=e&&S.rows.find(x=>x.id===e.id), el=document.getElementById('ed-sum'); if(r&&el) el.innerHTML=edSumHtml(r,e); }
function dEdForm(r){ if(!dEdOk(r)||!S.ui.edit||S.ui.edit.id!==r.id) return ''; const e=S.ui.edit;
  return `<section class="edbox stack dv-edf" aria-labelledby="dv-edh"><div class="dv-sh"><h3 id="dv-edh">협의 내용으로 수정</h3><span class="small muted">저장하면 학교 화면에 수정 내역이 표시됩니다.</span></div>
   <fieldset class="edg"><legend>일정</legend>
    <div class="edg-g"><label class="f">시작일<input id="ed-start" data-ed="start" type="date" value="${e.start}"></label><label class="f">종료일<input id="ed-end" data-ed="end" type="date" value="${e.end}"></label>
     <label class="f">시작 시간<input id="ed-ts" data-ed="ts" type="time" value="${e.ts}"></label><label class="f">종료 시간<input id="ed-te" data-ed="te" type="time" value="${e.te}"></label></div>
    <div class="dows" role="group" aria-label="수업 요일">${[1,2,3,4,5].map(d=>`<label><input type="checkbox" id="ed-d${d}" data-edday="${d}" ${e.days.includes(d)?'checked':''}>${DOWS[d]}</label>`).join('')}</div></fieldset>
   <fieldset class="edg"><legend>인원 · 장소</legend>
    <div class="edg-g edg-5"><label class="f">교실명/위치<input id="ed-room" data-ed="room" value="${esc(e.room)}"></label><label class="f">인원 (예상 · 확정)<input id="ed-count" data-ed="count" type="number" min="0" inputmode="numeric" value="${esc(e.count)}"></label>
     <label class="f">다문화 인원<input id="ed-multi" data-ed="multi" type="number" min="0" inputmode="numeric" value="${esc(e.multi)}"></label>
     <label class="f">특수학생 여부<select id="ed-spYn" data-ed="spYn"><option value="">미입력</option><option value="no" ${e.spYn==='no'?'selected':''}>없음</option><option value="yes" ${e.spYn==='yes'?'selected':''}>있음</option></select></label>
     <label class="f">특수학생 인원<input id="ed-sp" data-ed="sp" type="number" min="0" inputmode="numeric" value="${esc(e.sp??'')}"></label></div></fieldset>
   <fieldset class="edg"><legend>강사 요청</legend>
    <div class="row small">${[['exp','경력 강사'],['assist','보조강사'],['same','모든 요일 같은 강사']].map(([k,t])=>`<label class="row" style="gap:4px"><input type="checkbox" id="ed-q${k}" data-edreq="${k}" ${e.req[k]?'checked':''}>${t}</label>`).join('')}</div>
    <input id="ed-etc" data-ed="reqEtc" value="${esc(e.reqEtc)}" placeholder="그 밖의 요청" aria-label="그 밖의 요청"></fieldset>
   <fieldset class="edg edg-rec"><legend>협의 기록 <span class="small muted">* 필수 · 학교 화면에 함께 표시</span></legend>
    <div class="edg-g"><label class="f">협의 일자 *<input id="ed-cdate" data-ed="cdate" type="date" value="${esc(e.cdate)}" required></label>
     <label class="f">협의 방법<select id="ed-cway" data-ed="cway">${['전화','카카오톡','이메일','방문'].map(w=>`<option ${e.cway===w?'selected':''}>${w}</option>`).join('')}</select></label>
     <label class="f">통화한 사람 (학교 측) *<input id="ed-cwho" data-ed="cwho" value="${esc(e.cwho)}" placeholder="예: 김OO 교사" required></label>
     <label class="f">호서대 담당자<input id="ed-cours" data-ed="cours" value="${esc(e.cours)}" placeholder="예: 박OO"></label></div>
    <label class="f">협의한 내용 *<input id="ed-why" data-ed="why" value="${esc(e.why)}" placeholder="예: 종료일 2월 3일로 연장, 총 8차시" required></label></fieldset>
   <div class="ed-sum" id="ed-sum" role="status" aria-live="polite">${edSumHtml(r,e)}</div>
   ${S.ui.edCx?`<div class="notice bad" role="alertdialog" aria-label="수정 취소 확인"><b>고친 내용을 버릴까요?</b> 저장하지 않은 내용은 사라집니다.<div class="row" style="margin-top:8px"><button class="btn sm danger" data-act="ed-cancel" data-id="${r.id}" data-force="1">버리고 닫기</button><button class="btn sm" data-act="ed-cxno">계속 수정</button></div></div>`
    :`<div class="row"><button class="btn sm pri" data-act="ed-save" data-id="${r.id}">수정 저장</button><button class="btn sm" data-act="ed-cancel" data-id="${r.id}">취소</button></div>`}</section>`; }
function dEdHist(r){ const L=r.adminEdits||[]; if(!L.length) return '';
  return `<div class="dv-sec" id="dv-hist"><div class="dv-sh"><h3 id="dv-histh" tabindex="-1">협의 후 수정 이력</h3><span class="small muted">${L.length}건 · 최근 순</span></div>
   <ol class="dv-hist">${L.slice().reverse().map(a=>`<li><div class="dv-hc">${esc(a.changes.join(', '))}</div><div class="small muted">${a.cdate?esc(ainfo(a))+' · ':''}${esc(a.why)}</div><div class="small muted">기록 ${esc(a.at)} · ${a.seen?'학교 확인함':'학교 확인 전'}</div></li>`).join('')}</ol></div>`; }

const dTabsOf = () => flowFix()?D_TABS.filter(x=>x[0]!=='cond'):D_TABS;   /* 확정 목록부터: 운영 조건 탭 숨김 (11.549) */
function dTabsHtml(r,P){ const DT=dTabsOf(), cur=DT.some(x=>x[0]===S.ui.dTab)?S.ui.dTab:'inst', nn=dNewN(r);
  if(cur==='log'&&nn){ const last=(r.thread||[]).filter(dFromSchool).map(m=>String(m.at||'')).sort().pop(); if(last) setTimeout(()=>dSeenSet(r.id,last),0); }
  return `<div class="dv-tabs" role="tablist" aria-label="학급 정보">${DT.map(([k,l])=>`<button role="tab" id="dvt-${k}" aria-controls="dvp-${k}" aria-selected="${cur===k}" tabindex="${cur===k?0:-1}" class="${cur===k?'on':''}" data-act="dtab" data-v="${k}">${l}${k==='log'&&nn?` <em class="dv-n" aria-label="새 글 ${nn}건">${nn}</em>`:''}</button>`).join('')}</div>
   <div class="dv-pane" role="tabpanel" id="dvp-${cur}" aria-labelledby="dvt-${cur}" tabindex="0">${P[cur]||''}</div>`; }

function dAct(a,el){ if(!['dmore','dtab','dcmpall','dhist'].includes(a)) return null;
  /* 「이력 n건 보기」: 일정 · 정보 탭으로 바꾸고 이력 위치로 내려감 (11.452) */
  if(a==='dhist'){ S.ui.dTab='info'; S.ui.dMore=''; setTimeout(()=>{ const h=document.getElementById('dv-histh'); if(h){ h.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); h.focus({preventScroll:true}); } },60); return true; }
  if(a==='dmore'){ S.ui.dMore=S.ui.dMore===el.dataset.id?'':el.dataset.id; return true; }
  if(a==='dtab'){ S.ui.dTab=el.dataset.v; S.ui.dMore=''; setTimeout(()=>{ const t=document.getElementById('dvt-'+el.dataset.v); if(t) t.focus(); },0); return true; }
  if(a==='dcmpall'){ S.ui.dCmpAll=!S.ui.dCmpAll; return true; }
  return null; }
/* 탭: 화살표 · Home · End로 옮김 */
document.addEventListener('keydown',e=>{ const t=e.target; if(!t||t.getAttribute('role')!=='tab'||!t.closest('.dv-tabs')) return; const L=[...t.closest('.dv-tabs').querySelectorAll('[role=tab]')], i=L.indexOf(t);
  const j=e.key==='ArrowRight'?(i+1)%L.length:e.key==='ArrowLeft'?(i-1+L.length)%L.length:e.key==='Home'?0:e.key==='End'?L.length-1:-1; if(j<0) return; e.preventDefault(); L[j].click(); });
/* 더 보기 메뉴: 바깥을 누르거나 Esc면 닫음(창은 그대로) */
document.addEventListener('click',e=>{ if(S&&S.ui&&S.ui.dMore&&!e.target.closest('.dv-more')){ S.ui.dMore=''; if(typeof renderLayer==='function') renderLayer(); } },true);
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S&&S.ui&&S.ui.dMore){ e.stopPropagation(); S.ui.dMore=''; renderLayer(); const b=document.querySelector('[data-act=dmore]'); if(b) b.focus(); } },true);
