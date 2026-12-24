/* 사업별 운영 방식 (11.549) — 기준정보 › 사업별 운영 규칙 맨 위
   설정 flowMode: 사업 → 'full' 전체 단계(처음 값) · 'fixed' 확정 목록부터
   확정 목록부터: 학교 접속 승인 · 학교 확인 · 운영 조건 · 제출 검토를 그 사업 화면에서 숨김(자료는 지우지 않음).
   새로 올리는 목록은 바로 「운영 확정」. 바꿀 때 이전 단계 학급을 운영 확정으로 한꺼번에 옮김(한 번 더 확인) */
const FLOW_PRE = ['wait','blocked','confirmed','proposed','change'];
const FLOW_OPT = [['full','전체 단계','학교 접속 · 확인 · 운영 조건 · 제출 검토부터 배치까지'],['fixed','확정 목록부터','운영 확정된 시트를 올려 강사 모집 · 배치 · 운영 관리만']];
function flowOf(b){ return ((S.flowMode||{})[b||curBiz()])==='fixed'?'fixed':'full'; }
function flowFix(b){ return flowOf(b)==='fixed'; }
function flowPreRows(){ const b=curBiz(); return S.rows.filter(r=>rowBiz(r)===b&&FLOW_PRE.includes(r.status)); }
function flowBizName(){ return (bizListC().find(x=>x.k===curBiz())||{}).name||curBiz(); }
/* 목록 올리기의 「이미 확정된 운영현황」 체크: 확정 목록부터면 체크 대신 한 줄 안내 */
function flowUpBox(html){ return flowFix()?`<p class="small muted fl-up">확정 목록부터 운영합니다 · 모든 학급이 「운영 확정」으로 들어갑니다</p>`:html; }

function flowPanel(){ if(S.adminOrg) return ''; const v=flowOf(), ask=S.ui.flowAsk||'', busy=!!S.ui.flowBusy, nm=flowBizName();
  const opt=FLOW_OPT.map(([k,l,d])=>`<button type="button" class="fl-o ${v===k?'on':''}" data-act="flset" data-v="${k}" aria-pressed="${v===k}" ${busy?'disabled':''}><b>${l}</b><span>${d}</span></button>`).join('');
  let dlg='';
  if(ask&&ask!==v){ const pre=flowPreRows(), by={}; pre.forEach(r=>{ by[r.status]=(by[r.status]||0)+1; });
    const brk=FLOW_PRE.filter(s=>by[s]).map(s=>`${({confirmed:'검토 대기',blocked:'조건 미충족'})[s]||ST[s][0]} ${by[s]}`).join(' · ');
    dlg=ask==='fixed'
      ?`<div class="fl-dlg" role="alertdialog" aria-labelledby="fl-dt" aria-describedby="fl-dd"><b id="fl-dt">${esc(nm)}을(를) 「확정 목록부터」로 바꿀까요?</b>
         <p id="fl-dd" class="small muted">학교 접속 승인 · 학교 확인 · 운영 조건 · 제출 검토 기능이 이 사업 화면에서 사라집니다. 자료는 지우지 않고, 「전체 단계」로 되돌릴 수 있습니다.</p>
         ${pre.length?`<p>이전 단계에 있는 학급 <b>${pre.length}개</b>를 「운영 확정」으로 옮깁니다.${brk?` <span class="muted small">(${esc(brk)})</span>`:''}</p>`:'<p class="small">이전 단계에 있는 학급은 없습니다.</p>'}
         <div class="row fl-ft"><button type="button" class="btn sm" data-act="flno" ${busy?'disabled':''}>취소</button><button type="button" class="btn pri sm" data-act="flok" ${busy?'disabled':''}>${busy?'저장 중…':pre.length?`바꾸고 ${pre.length}개 옮기기`:'바꾸기'}</button></div></div>`
      :`<div class="fl-dlg" role="alertdialog" aria-labelledby="fl-dt" aria-describedby="fl-dd"><b id="fl-dt">${esc(nm)}을(를) 「전체 단계」로 되돌릴까요?</b>
         <p id="fl-dd" class="small muted">숨겼던 학교 확인 · 운영 조건 · 제출 검토 기능이 다시 보입니다. 이미 「운영 확정」으로 옮긴 학급의 상태는 바꾸지 않습니다.</p>
         <div class="row fl-ft"><button type="button" class="btn sm" data-act="flno" ${busy?'disabled':''}>취소</button><button type="button" class="btn pri sm" data-act="flok" ${busy?'disabled':''}>${busy?'저장 중…':'되돌리기'}</button></div></div>`; }
  return `<div class="panel fl-p"><h2>운영 방식 <span class="small muted fl-b">${esc(nm)}</span></h2>
   <div class="fl-os" role="group" aria-label="${esc(nm)} 운영 방식">${opt}</div>${dlg}</div>`; }

/* 동작: flset(고르기 → 확인 창) · flno(취소) · flok(저장) */
function flowAct(a,el){ if(!['flset','flno','flok'].includes(a)) return null;
  if(a==='flset'){ const v=el.dataset.v; S.ui.flowAsk=v===flowOf()?'':v; if(S.ui.flowAsk) setTimeout(()=>{ const b=document.querySelector('[data-act="flok"]'); if(b) b.focus(); },0); return true; }
  if(a==='flno'){ S.ui.flowAsk=''; setTimeout(()=>{ const b=document.querySelector('.fl-o.on'); if(b) b.focus(); },0); return true; }
  const v=S.ui.flowAsk; if(!v||S.ui.flowBusy) return false; const b=curBiz(), nm=flowBizName(), at=now();
  let n=0; if(v==='fixed') flowPreRows().forEach(r=>{ r.status='fixed'; r.reviewedAt=r.reviewedAt||at; r.preFixed=true; n++; });
  S.flowMode={...(S.flowMode||{}),[b]:v}; S.ui.flowBusy=true; render();
  const done=()=>{ S.ui.flowBusy=false; S.ui.flowAsk=''; render(); toast(`${nm} · 운영 방식을 「${v==='fixed'?'확정 목록부터':'전체 단계'}」(으)로 저장했습니다${n?` · ${n}학급을 운영 확정으로 옮겼습니다`:''}`); const o=document.querySelector('.fl-o.on'); if(o) o.focus(); };
  if(typeof saveNow==='function') saveNow().then(done,e=>{ S.ui.flowBusy=false; render(); toast('저장하지 못했습니다 · '+(e&&e.message||e)); }); else { save(); setTimeout(done,600); }
  return false; }
