/* 수업 서류 › 활동 결과표 열 (11.534)
   강사가 결과표를 내려받으면 저절로 제출로 봄(관리자 직접 처리 없음: 마지막 수업 때 못 나눠 주면 전달할 길이 없음).
   운영 대학은 학급별 작성 인원 · 내려받은 날 · 학생 정보 삭제한 날만 봄(서버 adminResSum). 학생 이름 · 내용은 오지 않음.
   필수(req) 사업만 기한이 지나면 미제출로 셈 · 선택(try)은 표시만 · 끔(off)은 대상 아님 */
const CDR = {busy:false, at:0, err:''};
function cdrApi(){ return cdrApiDemo(); }   /* App.html 에서 실제 서버 호출로 바꿈 */
function cdrApiDemo(){ const m={}, now=raNowS();
  (S.rows||[]).filter(cdrOn).forEach((r,i)=>{ const W=raWin(r); if(!W||now<W.open) return; const n=12+(i*5)%9, k=i%4;
    if(now<=W.close){ m[r.id]={n,done:Math.floor(n*2/3),dl:{c:'',b:''},delAt:''}; return; }
    m[r.id]=k===3?{n,done:Math.floor(n/2),dl:{c:'',b:''},delAt:''}:{n,done:k===2?n-3:n,dl:{c:k===2?'':W.last+' 14:10',b:''},delAt:k===0?addDay(W.last,1)+' 09:00':''}; });
  return Promise.resolve({m,now}); }
const cdrOn = r => !!(r&&r.inst&&r.status==='final') && raModeOf(rowBiz(r))!=='off';
const cdrAny = L => (L||[]).some(cdrOn);
function cdrLoad(force){ if(CDR.busy||(!force&&CDR.at&&Date.now()-CDR.at<120e3)) return;   /* 받았든 실패했든 2분 안에는 다시 부르지 않음(실패 때 되풀이 방지) */
  CDR.busy=true; CDR.err='';
  Promise.resolve().then(cdrApi).then(d=>{ S.resSum=(d&&d.m)||{}; CDR.at=Date.now(); }).catch(e=>{ CDR.err=errMsg(e); CDR.at=Date.now(); })
    .finally(()=>{ CDR.busy=false; if(S.ui.role==='admin') render(); }); }
/* 학급 하나의 상태: na 대상 아님 · unk 아직 모름 · ok 내려받음 · before 열리기 전 · ing 작성 기간 · miss 기한 지남 · nodate 수업일 없음 */
function cdrSt(r){ if(!cdrOn(r)) return {k:'na'}; const mode=raModeOf(rowBiz(r));
  if(!S.resSum) return {k:'unk',mode};
  const m=S.resSum[r.id]||null, dl=m?[m.dl&&m.dl.c,m.dl&&m.dl.b].filter(Boolean).sort()[0]||'':'';
  if(dl) return {k:'ok',mode,m,dl};
  const W=raWin(r); if(!W) return {k:'nodate',mode,m};
  return {k:W.st==='before'?'before':W.st==='closed'?'miss':'ing',mode,m,W}; }
const cdrMissed = r => { const s=cdrSt(r); return s.k==='miss'&&s.mode==='req'; };
const cdrUnknown = r => cdrOn(r)&&raModeOf(rowBiz(r))==='req'&&!S.resSum;   /* 현황을 못 받은 동안은 감점 기록을 건드리지 않음 */
function cdrCell(r){ const s=cdrSt(r), tag=t=>`<span class="cdr-tag">${t}</span>`, sub=t=>t?`<div class="small muted">${t}</div>`:'', cnt=m=>m&&m.n?`${m.done}/${m.n}명 작성`:'';
  switch(s.k){
    case 'na': return '<td class="small muted">대상 아님</td>';
    case 'unk': return `<td class="small muted">${CDR.err?'확인 못 함':'불러오는 중…'}</td>`;
    case 'nodate': return '<td class="small muted">수업일 없음</td>';
    case 'ok': return `<td><span class="lv-ok nowrap">✓ 내려받음 ${esc(md(s.dl.slice(0,10)))}</span>${tag(s.mode==='try'?'선택':'자동')}${sub([cnt(s.m),s.m.delAt?'학생 정보 삭제함 '+md(s.m.delAt.slice(0,10)):''].filter(Boolean).map(x=>`<span class="nowrap">${x}</span>`).join(' · '))}</td>`;
    case 'before': return `<td><span class="muted">작성 전</span>${s.mode==='try'?tag('선택'):''}${sub(`${esc(md(s.W.open))}부터 열림`)}</td>`;
    case 'ing': return `<td><span>${s.m&&s.m.n?'작성 중':'작성 전'}</span>${s.mode==='try'?tag('선택'):''}${sub([s.m&&s.m.n?`${s.m.done}/${s.m.n}명`:'',`${esc(md(s.W.last))} ${esc(s.W.close.slice(11))}까지`].filter(Boolean).map(x=>`<span class="nowrap">${x}</span>`).join(' · '))}</td>`;
    default: return `<td>${s.mode==='req'?'<span class="lv-crit nowrap">! 미제출</span>':`<span class="muted">내려받지 않음</span>${tag('선택')}`}${sub([`${esc(md(s.W.last))} ${esc(s.W.close.slice(11))} 닫힘`,cnt(s.m)].filter(Boolean).map(x=>`<span class="nowrap">${x}</span>`).join(' · '))}</td>`; } }
/* 표 위 요약: 대상 · 내려받음 · 작성 중 · 미제출 · 삭제함 (보고 있는 걸러 보기와 관계없이 전체 기준) */
function cdrSum(all){ const L=all.filter(cdrOn); if(!L.length) return '';
  if(!S.resSum) return `<div class="cdr-sum" role="status">${CDR.err?`<span class="lv-crit">활동 결과표 현황을 불러오지 못했습니다. ${esc(CDR.err)}</span><button class="btn sm" data-act="cdrre">다시 불러오기</button>`:'<span class="muted">활동 결과표 현황을 불러오는 중…</span>'}</div>`;
  const S2=L.map(cdrSt), n=k=>S2.filter(s=>s.k===k).length, miss=S2.filter(s=>s.k==='miss'&&s.mode==='req').length, ing=S2.filter(s=>s.k==='ing'&&s.m&&s.m.n).length, del=S2.filter(s=>s.m&&s.m.delAt).length;
  return `<div class="cdr-sum"><b>활동 결과표</b><span>대상 <b>${L.length}</b>학급</span><span class="lv-ok">✓ 내려받음 <b>${n('ok')}</b></span><span>작성 중 <b>${ing}</b></span>${miss?`<span class="lv-crit">! 미제출 <b>${miss}</b></span>`:'<span>미제출 <b>0</b></span>'}<span class="muted">학생 정보 삭제함 ${del}학급</span>${qt(['강사가 결과표를 내려받으면 저절로 제출로 표시됩니다.','필수 사업은 마지막 수업 시간이 지나도록 내려받지 않으면 미제출(−1점)입니다. 선택 사업은 표시만 합니다.','운영 대학은 작성 인원 · 내려받은 날 · 삭제한 날만 봅니다. 학생 이름과 내용은 볼 수 없습니다.'])}<button class="lnk small" data-act="cdrre"${CDR.busy?' aria-busy="true" disabled':''}>${CDR.busy?'불러오는 중…':'새로 고침'}</button></div>`; }
