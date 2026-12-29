
/* ───────── 관리자 머리 (11.371 · 1단계 틀 정리) ─────────
   App.html #admCtx 에 그림: 「사업 · 시기」 알약(누르면 창 = seasonCtl) · 학교 / 학교밖 · 「신청 주소 · 미리보기」 단추(누르면 창 = qnPop, 11.391)
   본문 위 seasonBar 는 새 시기 · 운영현황 시트 패널과 「공개 중이 아닌 시기」 안내만 남김. 메뉴는 왼쪽 메뉴(072, 11.395) */
const admCtxOn = cur => S&&S.ui&&S.ui.role==='admin'&&cur!=='docs';
function scopeSeg(){ const nS=S.rows.filter(r=>mine(r)&&!isOut(r)).length, nO=S.rows.filter(r=>mine(r)&&isOut(r)).length, o=scopeOut();
  return `<span class="actx-s" role="group" aria-label="관리 대상" title="학교 운영 건과 학교밖 운영 건을 나눠 관리 · 운영현황 · 접속 승인 · 검토 · 매칭 · 내보내기가 고른 쪽만 다룸 · 강사 일정 겹침은 양쪽을 함께 확인">
   <button class="${o?'':'on'}" aria-pressed="${!o}" data-act="scope" data-v="sch">학교 <em>${nS}</em></button><button class="${o?'on':''}" aria-pressed="${o}" data-act="scope" data-v="out">학교밖 <em>${nO}</em></button></span>`; }
function admTopPaint(cur){ sideNavPaint(cur); const el=document.getElementById('admCtx'); if(!el) return;
  if(!admCtxOn(cur)){ el.innerHTML=''; return; }
  const u=S.ui, pub=curSK()===S.season, sea=cur!=='stats', sc=SCOPED_VIEWS.includes(cur)&&!noScope();
  const pill=sea?`<div class="actx-w"><button class="actx-p" data-act="ctxopen" aria-expanded="${!!u.ctxOpen}" aria-haspopup="dialog" title="사업 · 시기 바꾸기">
     <span class="actx-b">${esc(bizName())}</span><span class="actx-sep" aria-hidden="true"></span><span class="actx-dot${pub?' pub':''}" aria-hidden="true"></span><span>${esc(season().name)}${pub?' · 공개 중':' · 공개 전'}</span><span class="actx-c" aria-hidden="true">${ico('chev')}</span></button>
     ${u.ctxOpen?`<div class="actx-m" role="dialog" aria-label="사업 · 시기">${seasonCtl()}</div>`:''}</div>`:'';
  const lb=locBtn();   /* 화면 주소 복사(073): 「신청 주소 · 미리보기」와 한 묶음(actx-g)으로 두어 줄이 바뀌어도 나란히 */
  const FQ='a[href],button:not([disabled]),select,input,[tabindex="0"]', ae=document.activeElement, fi=ae&&el.contains(ae)?[...el.querySelectorAll(FQ)].indexOf(ae):-1;   /* 다시 그려도 초점 자리 유지 */
  el.innerHTML=`${pill}${sc?scopeSeg():''}<span class="actx-sp"></span>${lb?'<span class="actx-g">'+lb:''}<div class="actx-w qnw"><button class="btn sm actx-l" data-act="qnopen" aria-expanded="${!!u.qnOpen}" aria-haspopup="dialog">신청 주소 · 미리보기 <span class="actx-c" aria-hidden="true">${ico('chev',(u.qnOpen)?'up':'')}</span></button>${u.qnOpen?qnPop():''}</div>${lb?'</span>':''}`;
  /* 창을 열면 키보드 초점을 창 안 첫 칸으로(Esc 로 닫으면 여는 단추로 돌아감) */
  if(u.popFocus){ const q=u.popFocus; u.popFocus=''; queueMicrotask(()=>{ const m=el.querySelector(q); const f=m&&m.querySelector(FQ); if(f) f.focus({preventScroll:true}); }); }
  else if(fi>=0){ const f=el.querySelectorAll(FQ)[fi]; if(f&&document.activeElement!==f) f.focus({preventScroll:true}); } }
/* 「사업 · 시기」 창: 바깥을 누르거나 Esc 로 닫힘. 창 안 단추를 누르면(시기 삭제 확인 제외) 닫힘 */
document.addEventListener('click',e=>{ if(!S||!S.ui||!S.ui.ctxOpen) return; const t=e.target;
  if(t.closest&&t.closest('.actx-w')){ const b=t.closest('[data-act]'); if(b&&b.closest('.actx-m')&&!['seasondel','seasonsem'].includes(b.dataset.act)) S.ui.ctxOpen=false; return; }
  S.ui.ctxOpen=false; render(); },true);
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S&&S.ui&&S.ui.ctxOpen){ S.ui.ctxOpen=false; render(); const p=document.querySelector('.actx-p'); if(p) p.focus(); } });
/* 「신청 주소 · 미리보기」 창: 바깥을 누르거나 Esc 로 닫힘. 창 안(복사 · 학교 고르기 · 미리보기)은 열어 둠 */
document.addEventListener('click',e=>{ if(!S||!S.ui||!S.ui.qnOpen) return; const t=e.target; if(t.closest&&t.closest('.qnw')) return; S.ui.qnOpen=false; render(); },true);
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S&&S.ui&&S.ui.qnOpen){ S.ui.qnOpen=false; render(); const b=document.querySelector('.actx-l'); if(b) b.focus(); } });

/* ===== 화면을 그린 뒤 접근성 보정 (web-interface-guidelines 점검, 11.385) =====
   ① role=tablist 안의 단추에 tab 역할 · 선택 상태(on 클래스) ② 가로로 스크롤되는 표 상자는 키보드로 닿게 ③ 단추가 아닌데 누르는 줄(data-act 붙은 tr · td · div)은 키보드 초점 + Enter · 스페이스로 누름 */
function a11yFix(){ queueMicrotask(a11yFix0); }   /* render 가 본문을 다 그린 뒤에 돌게 */
function a11yFix0(){ const A=document.getElementById('app'); if(!A) return;
  A.querySelectorAll('[role=tablist]>button:not([role])').forEach(b=>{ b.setAttribute('role','tab'); b.setAttribute('aria-selected',String(b.classList.contains('on'))); });
  requestAnimationFrame(()=>A.querySelectorAll('.tw:not([tabindex])').forEach(t=>{ if(t.scrollWidth>t.clientWidth+1||t.scrollHeight>t.clientHeight+1){ t.tabIndex=0; if(!t.getAttribute('aria-label')) t.setAttribute('aria-label','표 (화살표 키로 스크롤)'); } }));
  A.querySelectorAll('tr[data-act]:not([tabindex]),td[data-act]:not([tabindex]),div[data-act]:not([tabindex]),span[data-act]:not([tabindex]),li[data-act]:not([tabindex])').forEach(e=>{ if(!e.closest('button,a')) e.tabIndex=0; }); }
document.addEventListener('keydown',e=>{ const t=e.target; if(!t||!t.dataset||!t.dataset.act||(e.key!=='Enter'&&e.key!==' ')||e.isComposing) return;
  if(/^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL|SUMMARY)$/.test(t.tagName)) return; e.preventDefault(); t.click(); });
