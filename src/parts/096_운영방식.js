/* 사업별 운영 방식 (11.549) — 기준정보 › 사업별 운영 규칙 맨 위
   설정 flowMode: 사업 → 'full' 전체 단계(처음 값) · 'fixed' 확정 목록부터
   확정 목록부터: 학교 접속 승인 · 학교 확인 · 운영 조건 · 제출 검토를 그 사업 화면에서 숨김(자료는 지우지 않음).
   새로 올리는 목록은 바로 「운영 확정」. 바꿀 때 이전 단계 학급을 운영 확정으로 한꺼번에 옮김(한 번 더 확인) */
const FLOW_PRE = ['wait','blocked','confirmed','proposed','change'];
const FLOW_OPT = [['full','전체 단계','학교 접속 · 확인 · 운영 조건 · 제출 검토부터 배치까지'],['fixed','확정 목록부터','운영 확정된 시트를 올려 강사 모집 · 배치 · 운영 관리만']];
function flowOf(b){ return ((S.flowMode||{})[b||curBiz()])==='fixed'?'fixed':'full'; }
function flowFix(b){ return flowOf(b)==='fixed'; }
function flowPreRows(k){ const b=k||curBiz(); return S.rows.filter(r=>rowBiz(r)===b&&FLOW_PRE.includes(r.status)); }
function flowBizName(k){ const b=k||curBiz(); return (bizListC().find(x=>x.k===b)||{}).name||b; }
/* 목록 올리기의 「이미 확정된 운영현황」 체크: 확정 목록부터면 체크 대신 한 줄 안내 */
function flowUpBox(html){ return flowFix()?`<p class="small muted fl-up">확정 목록부터 운영합니다 · 모든 학급이 「운영 확정」으로 들어갑니다</p>`:html; }

/* 기준정보 › 사업별 운영 규칙 맨 위 요약 2칸 (누르면 그 칸으로 이동) */
function rulesIndex(){ if(S.adminOrg) return ''; const L=bizListC();
  const sum=(of,lab,def)=>{ const g={}; L.forEach(b=>{ const v=of(b.k); (g[v]=g[v]||[]).push(b.name||b.k); }); const ks=Object.keys(g);
    if(ks.length===1) return `${L.length>1?'모든 사업 ':''}${lab(ks[0])}`; const odd=ks.filter(v=>v!==def); return odd.map(v=>`${g[v].join(' · ')} ${lab(v)}`).join(' / ')+` · 나머지 ${lab(def)}`; };
  const fl=sum(k=>flowOf(k),v=>(FLOW_OPT.find(x=>x[0]===v)||[])[1],'full');
  const ra=sum(k=>raModeOf(k),v=>(RA_MODES.find(x=>x[0]===v)||[])[1],'off')+` · 시험 계정 ${(S.resTest||[]).filter(Boolean).length}명`;
  return `<nav class="rl-ix" aria-label="이 화면에서 정하는 것"><button type="button" class="rl-ixi" data-act="rlgo" data-v="rl-flow"><b>운영 방식</b><span>${esc(fl)}</span></button><button type="button" class="rl-ixi" data-act="rlgo" data-v="rl-res"><b>활동 결과표</b><span>${esc(ra)}</span></button></nav>`; }

function flowPanel(){ if(S.adminOrg) return ''; const L=bizListC(), ask=S.ui.flowAsk||null, busy=S.ui.flowBusy||'';
  const rows=L.map(b=>{ const v=flowOf(b.k), sv=busy===b.k, d=(FLOW_OPT.find(x=>x[0]===v)||FLOW_OPT[0])[2];
    return `<div class="ra-mpr"><span class="ra-mpn" id="fl-n-${esc(b.k)}">${esc(b.name||b.k)}</span><div class="ra-seg" role="radiogroup" aria-labelledby="fl-n-${esc(b.k)}">${FLOW_OPT.map(([k,t])=>`<button type="button" role="radio" aria-checked="${v===k}" tabindex="${v===k?0:-1}" class="ra-segb fl-${k}" data-act="flset" data-k="${esc(b.k)}" data-v="${k}"${busy?' disabled':''}>${t}</button>`).join('')}</div>
      <span class="ra-mpd small${sv?'':' muted'}" aria-live="polite">${sv?'<span class="ra-spn" aria-hidden="true"></span>저장하는 중…':esc(d)}</span></div>`; }).join('');
  let dlg='';
  if(ask&&ask.v!==flowOf(ask.k)){ const k=ask.k, nm=flowBizName(k), pre=flowPreRows(k), by={}; pre.forEach(r=>{ by[r.status]=(by[r.status]||0)+1; });
    const brk=FLOW_PRE.filter(x=>by[x]).map(x=>`${({confirmed:'검토 대기',blocked:'조건 미충족'})[x]||ST[x][0]} ${by[x]}`).join(' · ');
    const go=ask.v==='fixed', bz=!!busy;
    dlg=`<div class="fl-dlg" role="alertdialog" aria-labelledby="fl-dt" aria-describedby="fl-dd"><b id="fl-dt">${esc(nm)}을(를) 「${go?'확정 목록부터':'전체 단계'}」(으)로 ${go?'바꿀':'되돌릴'}까요?</b>
      <p id="fl-dd" class="small muted">${go?'학교 접속 승인 · 학교 확인 · 운영 조건 · 제출 검토 기능이 이 사업 화면에서 사라집니다. 자료는 지우지 않고, 「전체 단계」로 되돌릴 수 있습니다.':'숨겼던 학교 확인 · 운영 조건 · 제출 검토 기능이 다시 보입니다. 이미 「운영 확정」으로 옮긴 학급의 상태는 바꾸지 않습니다.'}</p>
      ${go?(pre.length?`<p>이전 단계에 있는 학급 <b>${pre.length}개</b>를 「운영 확정」으로 옮깁니다.${brk?` <span class="muted small">(${esc(brk)})</span>`:''}</p>`:'<p class="small">이전 단계에 있는 학급은 없습니다.</p>'):''}
      <div class="row fl-ft"><button type="button" class="btn sm" data-act="flno"${bz?' disabled':''}>취소</button><button type="button" class="btn pri sm" data-act="flok"${bz?' disabled':''}>${bz?'저장 중…':go?(pre.length?`바꾸고 ${pre.length}개 옮기기`:'바꾸기'):'되돌리기'}</button></div></div>`; }
  return `<div class="panel ra-mp fl-p" id="rl-flow" aria-labelledby="fl-h"><h2 id="fl-h">운영 방식 <span class="small muted">어느 단계부터 이 시스템에서 관리할지</span></h2>
   <div class="ra-mpl">${rows}</div>${dlg}</div>`; }

/* 동작: flset(고르기 → 확인 창) · flno(취소) · flok(저장) */
function flowAct(a,el){ if(!['flset','flno','flok','rlgo'].includes(a)) return null;
  if(a==='rlgo'){ const t=document.getElementById(el.dataset.v); if(t){ t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}); const f=t.querySelector('[role=radio][tabindex="0"]'); if(f) f.focus({preventScroll:true}); } return false; }
  if(a==='flset'){ const k=el.dataset.k, v=el.dataset.v; S.ui.flowAsk=v===flowOf(k)?null:{k,v}; if(S.ui.flowAsk) setTimeout(()=>{ const b=document.querySelector('[data-act="flok"]'); if(b) b.focus(); },0); return true; }
  const back=k=>setTimeout(()=>{ const b=document.querySelector(`.ra-segb[data-act=flset][data-k="${k}"][aria-checked=true]`); if(b) b.focus(); },0);
  if(a==='flno'){ const k=(S.ui.flowAsk||{}).k; S.ui.flowAsk=null; back(k); return true; }
  const ask=S.ui.flowAsk; if(!ask||S.ui.flowBusy) return false; const {k,v}=ask, nm=flowBizName(k), at=now();
  let n=0; if(v==='fixed') flowPreRows(k).forEach(r=>{ r.status='fixed'; r.reviewedAt=r.reviewedAt||at; r.preFixed=true; n++; });
  S.flowMode={...(S.flowMode||{}),[k]:v}; S.ui.flowBusy=k; render();
  const done=()=>{ S.ui.flowBusy=''; S.ui.flowAsk=null; render(); toast(`${nm} · 운영 방식을 「${v==='fixed'?'확정 목록부터':'전체 단계'}」(으)로 저장했습니다${n?` · ${n}학급을 운영 확정으로 옮겼습니다`:''}`); back(k); };
  if(typeof saveNow==='function') saveNow().then(done,e=>{ S.ui.flowBusy=''; render(); toast('저장하지 못했습니다 · '+(e&&e.message||e)); }); else { save(); setTimeout(done,600); }
  return false; }
