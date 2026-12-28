/* ───────── 공모 설정 「계획안 값 채우기」 (11.552) ─────────
   2026 우수사례 계획안(12. 18. 수정본)과 다른 항목만 골라 보여 주고(전 · 후), 체크한 것만 사본(U.ctDraft)에 채움.
   서버에는 「저장」을 눌러야 올라감. 채운 칸은 저장 전까지 「계획안 값」 표시. 판단이 필요한 대상 · 문의처 · 양식은 넣지 않음 */
const CT_PLAN = {open:'2026-12-28', due:'2027-01-16 23:59', jFrom:'2027-01-18', jTo:'2027-01-20', selDay:'2027-01-21', notice:'2027-01-22', nTop:20, nPres:5, min:60};
const ctPlanOn = () => !!(BP_A.c&&/우수사례/.test(BP_A.c.name||'')&&!BP_A.c.fixed);
const ctFD = v => { const s=String(v||''); if(!s) return '비어 있음'; const m=s.match(/^(\d{4})-(\d\d)-(\d\d)(?: (\d\d:\d\d))?/); return m?`${+m[2]}. ${+m[3]}.${m[4]?' '+m[4]:''}`:s; };
const ctJSig = J => JSON.stringify({lv:(J||{}).lv||[],items:((J||{}).items||[]).map(q=>[q.label,q.area||'',q.ind||'',(q.pts||[]).map(Number)])});
const ctJSum = J => { const Q=(J||{}).items||[], t=Q.reduce((s,q)=>s+Math.max(0,...(q.pts||[0]).map(Number)),0); return `${Q.length}개 · ${((J||{}).lv||[]).length}단계 · ${Math.round(t*10)/10}점`; };

/* 계획안과 다른 항목: {id, g(묶음), l(항목), o(지금), n(계획안), set(사본에 채우기)} */
function ctPlanRows(E){ const R=[], P=CT_PLAN, s=E.sel||{}, J=E.judge||{};
  const dt=(k,l)=>{ if(String(E[k]||'')!==P[k]) R.push({id:k,g:'기본 · 일정',l,o:ctFD(E[k]),n:ctFD(P[k]),set:D=>{ D[k]=P[k]; }}); };
  dt('open','접수 시작'); dt('due','접수 마감');
  const fx=E.fixDue||''; if(fx&&fx!==P.due) R.push({id:'fixDue',g:'기본 · 일정',l:'보완 마감',o:ctFD(fx),n:'접수 마감과 같게 (마감 뒤 보완 없음)',set:D=>{ D.fixDue=D.due||P.due; }});
  dt('jFrom','서면 심사 시작'); dt('jTo','서면 심사 끝'); dt('selDay','집계 · 선정'); dt('notice','결과 안내');
  if(ctJSig(J)!==ctJSig(CT_PLAN_JUDGE)) R.push({id:'judge',g:'심사표',l:'심사 항목',o:ctJSum(J),n:ctJSum(CT_PLAN_JUDGE),set:D=>{ const rec=!!(D.judge||{}).rec; D.judge={...ctPlanJudge(),rec}; }});
  if(!J.rec) R.push({id:'rec',g:'심사표',l:'발표자 추천',o:'끔',n:'켬',set:D=>{ D.judge=D.judge||{lv:[],items:[]}; D.judge.rec=true; }});
  if(+s.nTop!==P.nTop) R.push({id:'nTop',g:'선정 기준',l:'선정 건수',o:`평균 상위 ${+s.nTop||0}건`,n:`우수 ${P.nTop}명`,set:D=>{ D.sel={...(D.sel||{}),nTop:P.nTop}; }});
  if(!s.rep||+s.nPres!==P.nPres) R.push({id:'pres',g:'선정 기준',l:'발표 · 분야 대표',o:s.rep?`발표 ${+s.nPres||0}건`:'발표 따로 고르지 않음',n:`분야 대표 중 발표 ${P.nPres}명`,set:D=>{ D.sel={...(D.sel||{}),rep:true,nPres:P.nPres}; }});
  if(+s.min!==P.min) R.push({id:'min',g:'선정 기준',l:'최저 평균',o:+s.min?`${+s.min}점 미만 제외`:'없음',n:`${P.min}점 미만 제외`,set:D=>{ D.sel={...(D.sel||{}),min:P.min}; }});
  return R; }

/* 채운 칸 표시: 저장 전 같은 사본일 때만 */
const ctPlanMk = k => { const M=S.ui.ctPlanMark; return !!(M&&M.d===S.ui.ctDraft&&M.k.includes(k)&&ctSetDirty()); };
const ctPlanChip = k => ctPlanMk(k)?'<span class="ct-pmk">계획안 값</span>':'';
const ctPlanTabN = t => { const M=S.ui.ctPlanMark; if(!(M&&M.d===S.ui.ctDraft&&ctSetDirty())) return 0; const G={base:['open','due','fixDue','jFrom','jTo','selDay','notice'],judge:['judge','rec'],sel:['nTop','pres','min']}[t]||[]; return M.k.filter(k=>G.includes(k)).length; };

function ctPlanBtn(){ return ctPlanOn()?`<button type="button" class="btn" data-act="ctsplan" aria-expanded="${!!S.ui.ctPlan}" aria-controls="ct-plan">계획안 값 채우기</button>`:''; }
function ctPlanPanel(E){ const U=S.ui; if(!U.ctPlan||!ctPlanOn()) return ''; const R=ctPlanRows(E), off=U.ctPlan.off||{}, on=R.filter(r=>!off[r.id]), all=R.length&&on.length===R.length;
  if(!R.length) return `<section class="ba-card ct-plan" id="ct-plan" role="region" aria-labelledby="ctp-h"><h2 id="ctp-h">계획안과 다른 항목이 없습니다</h2><p class="small muted">일정 · 심사표 · 선정 기준이 모두 계획안(12. 18. 수정본)과 같습니다.</p><div class="ct-pft"><button type="button" class="btn" data-act="ctsplanx">닫기</button></div></section>`;
  let g='', rows='';
  R.forEach(r=>{ if(r.g!==g){ g=r.g; rows+=`<tr class="ct-pg"><th colspan="4" scope="rowgroup">${esc(g)}</th></tr>`; }
    rows+=`<tr><td class="ck"><input type="checkbox" id="ctp-${r.id}" data-act="ctsplanck" data-v="${r.id}"${off[r.id]?'':' checked'}></td><th scope="row"><label for="ctp-${r.id}">${esc(r.l)}</label></th><td class="ct-po">${esc(r.o)}</td><td class="ct-pn2">${esc(r.n)}</td></tr>`; });
  return `<section class="ba-card ct-plan" id="ct-plan" role="region" aria-labelledby="ctp-h"><h2 id="ctp-h">계획안(12. 18. 수정본) 값으로 채울까요?</h2>
    <p class="small muted">계획안과 다른 ${R.length}개 항목입니다 · 채우지 않을 항목은 체크를 빼세요 · 채운 뒤 「저장」을 눌러야 반영됩니다</p>
    <div class="ct-ptw"><table class="ct-pt"><colgroup><col class="c0"><col class="c1"><col class="c2"><col></colgroup><thead><tr><th class="ck"><input type="checkbox" data-act="ctsplanall" aria-label="모두 고르기"${all?' checked':''}></th><th scope="col">항목</th><th scope="col">지금</th><th scope="col">계획안 값</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="small muted">대상(보조강사 포함 여부) · 문의처 · 제출 양식은 판단이 필요해 채우지 않습니다.</p>
    <div class="ct-pft"><button type="button" class="btn" data-act="ctsplanx">취소</button><button type="button" class="btn pri" data-act="ctsplanok"${on.length?'':' disabled'}>${on.length?`고른 ${on.length}개 채우기`:'채울 항목을 고르세요'}</button></div></section>`; }

function ctPlanAct(a,el){ const U=S.ui, E=U.ctDraft; if(!/^ctsplan/.test(a)) return null;
  const foc=sel=>setTimeout(()=>{ const b=document.querySelector(sel); if(b) b.focus(); },30);
  if(a==='ctsplan'){ U.ctPlan=U.ctPlan?null:{off:{}}; if(U.ctPlan){ foc('#ct-plan input, #ct-plan .btn'); setTimeout(()=>{ const p=document.getElementById('ct-plan'); if(p) p.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); },40); } return true; }
  if(a==='ctsplanx'){ U.ctPlan=null; foc('[data-act=ctsplan]'); return true; }
  if(a==='ctsplanck'){ U.ctPlan.off[el.dataset.v]=!el.checked; foc(`#ctp-${el.dataset.v}`); setTimeout(()=>{ const h=document.querySelector('[data-act=ctsplanall]'), n=Object.values(U.ctPlan.off).filter(Boolean).length; if(h) h.indeterminate=n>0&&!h.checked&&n<ctPlanRows(E).length; },40); return true; }
  if(a==='ctsplanall'){ const R=ctPlanRows(E); U.ctPlan.off=el.checked?{}:Object.fromEntries(R.map(r=>[r.id,true])); foc('[data-act=ctsplanall]'); return true; }
  if(a==='ctsplanok'){ const off=U.ctPlan.off||{}, R=ctPlanRows(E).filter(r=>!off[r.id]); if(!R.length) return false;
    R.forEach(r=>r.set(E)); const prev=(U.ctPlanMark&&U.ctPlanMark.d===E)?U.ctPlanMark.k:[];
    U.ctPlanMark={d:E,k:[...new Set([...prev,...R.map(r=>r.id)])]}; U.ctPlan=null;
    toast(`계획안 값 ${R.length}개를 채웠습니다 · 「저장」을 눌러야 반영됩니다`); foc('[data-act=ctssave]'); return true; }
  return false; }
