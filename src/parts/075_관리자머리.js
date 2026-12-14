
/* ───────── 관리자 머리 (11.371 · 1단계 틀 정리) ─────────
   App.html #admCtx 에 그림: 「사업 · 시기」 알약(누르면 창 = seasonCtl) · 학교 / 학교밖 · 「신청 주소 · 미리보기」 단추(adminQuickNav 펼침)
   본문 위 seasonBar 는 새 시기 · 운영현황 시트 패널과 「공개 중이 아닌 시기」 안내만 남김. 메뉴 1~12(ROUTES)는 그대로 */
const admCtxOn = cur => S&&S.ui&&S.ui.role==='admin'&&cur!=='docs';
function scopeSeg(){ const nS=S.rows.filter(r=>mine(r)&&!isOut(r)).length, nO=S.rows.filter(r=>mine(r)&&isOut(r)).length, o=scopeOut();
  return `<span class="actx-s" role="group" aria-label="관리 대상" title="학교 운영 건과 학교밖 운영 건을 나눠 관리 · 운영현황 · 접속 승인 · 검토 · 매칭 · 내보내기가 고른 쪽만 다룸 · 강사 일정 겹침은 양쪽을 함께 확인">
   <button class="${o?'':'on'}" aria-pressed="${!o}" data-act="scope" data-v="sch">학교 <em>${nS}</em></button><button class="${o?'on':''}" aria-pressed="${o}" data-act="scope" data-v="out">학교밖 <em>${nO}</em></button></span>`; }
function admTopPaint(cur){ const el=document.getElementById('admCtx'); if(!el) return;
  if(!admCtxOn(cur)){ el.innerHTML=''; return; }
  const u=S.ui, pub=curSK()===S.season, sea=cur!=='stats', sc=SCOPED_VIEWS.includes(cur)&&!noScope();
  const pill=sea?`<div class="actx-w"><button class="actx-p" data-act="ctxopen" aria-expanded="${!!u.ctxOpen}" aria-haspopup="dialog" title="사업 · 시기 바꾸기">
     <span class="actx-b">${esc(bizName())}</span><span class="actx-sep" aria-hidden="true"></span><span class="actx-dot${pub?' pub':''}" aria-hidden="true"></span><span>${esc(season().name)}${pub?' · 공개 중':' · 공개 전'}</span><span class="actx-c" aria-hidden="true">▾</span></button>
     ${u.ctxOpen?`<div class="actx-m" role="dialog" aria-label="사업 · 시기">${seasonCtl()}</div>`:''}</div>`:'';
  el.innerHTML=`${pill}${sc?scopeSeg():''}<span class="actx-sp"></span><button class="btn sm actx-l" data-act="qnopen" aria-expanded="${!!u.qnOpen}">신청 주소 · 미리보기 ${u.qnOpen?'▴':'▾'}</button>`; }
/* 「사업 · 시기」 창: 바깥을 누르거나 Esc 로 닫힘. 창 안 단추를 누르면(시기 삭제 확인 제외) 닫힘 */
document.addEventListener('click',e=>{ if(!S||!S.ui||!S.ui.ctxOpen) return; const t=e.target;
  if(t.closest&&t.closest('.actx-w')){ const b=t.closest('[data-act]'); if(b&&b.closest('.actx-m')&&!['seasondel','seasonsem'].includes(b.dataset.act)) S.ui.ctxOpen=false; return; }
  S.ui.ctxOpen=false; render(); },true);
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S&&S.ui&&S.ui.ctxOpen){ S.ui.ctxOpen=false; render(); const p=document.querySelector('.actx-p'); if(p) p.focus(); } });
