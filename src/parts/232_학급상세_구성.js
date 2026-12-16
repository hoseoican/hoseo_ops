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

function dHead(r){ const c=S.contacts[r.school]||{}, op=S.ui.dMore===r.id;
  return `<div class="dv-h"><div class="dv-ht"><h2 id="dv-t" tabindex="-1">${esc(r.school)}</h2><div class="dv-hs"><b>${esc(clsName(r))}</b> · ${esc((prog(r.prog)||{}).name||'')} · ${esc(rowGrade(r))} · 운영 ${esc(orgShort(orgOfRow(r))||'-')} · ${isOut(r)?'목록':'교육청'} 순번 ${esc(r.no)}</div>${isOut(r)?`<div class="dv-hs">기관 주소 ${c.addr?esc(c.addr):'<span class="muted">아직 입력 전</span>'}</div>`:''}</div>
   <div class="dv-ha">${stPill(r.status)}<div class="dv-more"><button class="btn sm" data-act="dmore" data-id="${r.id}" aria-expanded="${op}" aria-controls="dv-menu">더 보기</button>${op?`<div class="dv-menu" id="dv-menu" role="group" aria-label="더 보기">
     <button data-act="split" data-id="${r.id}">학급 나누기</button><button data-act="mwnew" data-k="site" data-r="${r.id}">민원 기록</button>
     <div class="dv-sep" aria-hidden="true"></div>
     <label class="dv-st">상태 직접 바꾸기<select id="d-status">${ST_ORDER.map(s=>`<option value="${s}" ${r.status===s?'selected':''}>${ST[s][0]}</option>`).join('')}</select></label>
     ${r.status!=='cancel'?`<button class="bad" data-act="cancelask" data-id="${r.id}">운영 취소</button>`:''}${r.splitFrom?`<button class="bad" data-act="delsplit" data-id="${r.id}">이 학급 삭제</button>`:''}</div>`:''}</div>
    <button class="btn sm" data-act="close">닫기</button></div></div>`; }

/* 한눈에 보기(11.421 다듬음): 칸 7개 대신 한 판에 위계 — ① 수업 시간(가장 크게) ② 기간 · 차시 · 장소 · 인원 ③ 사람(강사 · 학교 담당자, 바로 걸 수 있는 번호) */
function dGlance(r){ const sc=r.sc, c=S.contacts[r.school]||{}, n=classDays(r).length, h=n*r.perDay, tdiff=r.total&&h!==r.total, tok=tdiff&&typeof totOk==='function'&&totOk(r);
  const tel=v=>v?`<a class="tel" href="tel:${esc(String(v).replace(/[^0-9+]/g,''))}">${esc(fmtPhone1(v))}</a>`:'';
  const t=S.instructors.find(x=>x.id===r.inst)||{}, fin=r.status==='final', phs=[c.phone,c.mobile].filter(x=>x&&String(x).trim());
  const facts=[r.start?`${md(r.start)} ~ ${md(r.end)}`:'',`수업일 ${n}일`,`${h}차시${tdiff?` <em class="${tok?'dg-ok':'dg-w'}">원본 ${r.total}차시${tok?' · 확인함':''}</em>`:''}`,esc(sc.room||r.room||''),`${esc(sc.count||r.expected||'-')}명${r.cntAt?' 확정':''}`].filter(Boolean);
  return `<section class="dg2" aria-label="한눈에 보기">
   <div class="dg2-top"><div class="dg2-when"><b>${esc(daysTxt(r.days)||'요일 미정')} ${r.ts!=null?`${hm(r.ts)}~${hm(r.te)}`:''}</b><span class="small muted">일별 ${r.perDay}차시</span></div>
    <ul class="dg2-f">${facts.map(x=>`<li>${x}</li>`).join('')}</ul></div>
   <div class="dg2-ppl">
    <div class="dg2-p"><span class="dg2-k">강사</span><div>${r.inst?`<b>${esc(instName(r.inst))}</b>${fin?'':' <small class="muted">배치 전</small>'}${t.phone?` ${tel(t.phone)}`:''}`:'<span class="muted">미배치</span>'}<div class="small muted">${r.asst?`보조 ${esc(instName(r.asst))}${r.asstPend?' (가배치)':''}`:'보조 없음'}</div></div></div>
    <div class="dg2-p"><span class="dg2-k">${isOut(r)?'기관':'학교'}</span><div>${c.name?`<b>${esc(c.name)}</b>`:phs.length?'<b>대표번호</b>':'<span class="muted">담당자 입력 전</span>'} ${phs.map(tel).join(' · ')}<div class="small muted">${c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a> · `:''}카톡방 ${c.kakao?'입장':'미입장'}</div></div></div>
   </div></section>`; }
function dCmp(r){ const p=prog(r.prog)||{}, sc=r.sc, n=classDays(r).length, all=!!S.ui.dCmpAll;
  const L=[['학교명',r.srcSchool,r.school],['프로그램',r.src.prog,p.name],['시작일',ymd(r.src.start),ymd(r.start)],['종료일',ymd(r.src.end),ymd(r.end)],['요일',r.src.days,daysTxt(r.days)],['시간',r.src.time,`${hm(r.ts)}~${hm(r.te)}`],
    ['총차시',r.total,`${n}일 × ${r.perDay} = ${n*r.perDay}`,r.total&&r.total!==n*r.perDay],['인원',r.expected,sc.count],['장소',r.room,sc.room],['학급 구분','',r.label]]
    .map(([k,a,b,d])=>({k,a:a??'',b:b??'',d:d!=null?!!d:(String(a??'')!==''&&String(b??'')!==''&&String(a)!==String(b))}));
  const D=L.filter(x=>x.d), V=all?L:D;
  return `<div class="dv-sec"><div class="dv-sh"><h3>원본과 비교</h3><span class="small muted">${D.length?`다른 항목 ${D.length}`:'원본과 같음'}</span><button class="lnk small" data-act="dcmpall" aria-pressed="${all}">${all?'다른 항목만 보기':'전체 비교 보기'}</button></div>
   ${V.length?`<div class="cmp"><div class="h">항목</div><div class="h">원본</div><div class="h">현재 값</div>${V.map(x=>`<div class="k">${x.k}</div><div>${esc(x.a===''?'-':x.a)}</div><div class="${x.d?'chg':''}">${esc(x.b===''?'-':x.b)}</div>`).join('')}</div>`:''}</div>`; }

function dTabsHtml(r,P){ const cur=D_TABS.some(x=>x[0]===S.ui.dTab)?S.ui.dTab:'inst', nn=dNewN(r);
  if(cur==='log'&&nn){ const last=(r.thread||[]).filter(dFromSchool).map(m=>String(m.at||'')).sort().pop(); if(last) setTimeout(()=>dSeenSet(r.id,last),0); }
  return `<div class="dv-tabs" role="tablist" aria-label="학급 정보">${D_TABS.map(([k,l])=>`<button role="tab" id="dvt-${k}" aria-controls="dvp-${k}" aria-selected="${cur===k}" tabindex="${cur===k?0:-1}" class="${cur===k?'on':''}" data-act="dtab" data-v="${k}">${l}${k==='log'&&nn?` <em class="dv-n" aria-label="새 글 ${nn}건">${nn}</em>`:''}</button>`).join('')}</div>
   <div class="dv-pane" role="tabpanel" id="dvp-${cur}" aria-labelledby="dvt-${cur}" tabindex="0">${P[cur]||''}</div>`; }

function dAct(a,el){ if(!['dmore','dtab','dcmpall'].includes(a)) return null;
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
