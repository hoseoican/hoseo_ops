/* ===== 기관 계획안 위쪽 칸 고치기 (11.414) =====
   계획안 한글 파일에서 읽은 요청 사항 · 주재료(rec.meta)는 원본으로 두고, 기관에 나가는 내용만 meta['fix:requests'] · meta['fix:materials']에 따로 저장.
   앵커늘봄은 재료 · 교구를 운영기관이 준비하므로
   · 요청 사항: 고친 내용이 없으면 재료비 · 협조 · 비용 · 금액 문구가 든 줄을 빼고 내보냄
   · 주재료: 고친 내용이 없으면 원본 뒤에 「(재료 · 교구는 운영기관에서 준비합니다)」
   산출내역은 원본 그대로. 고친 뒤에는 「계획안 공개 → 다시 공개」로 기관에 반영 */
const PM_BAD = /재료비|재료\s*협조|협조|비용|부담|\d[\d,]*\s*원/;
const PM_BAD_G = /재료비|재료\s*협조|협조|비용|부담|\d[\d,]*\s*원/g;
const PM_MAT_DEF = '(재료 · 교구는 운영기관에서 준비합니다)';
const PM_F = [['requests','요청 사항'],['materials','주재료']];
const pmOn = () => curBiz()==='anchor';
const pmFlag = v => PM_BAD.test(String(v||''));
const pmMark = v => esc(String(v||'')).replace(PM_BAD_G,x=>`<mark>${x}</mark>`);
const pmFix = (m,k) => { const v=(m||{})['fix:'+k]; return v==null?null:String(v); };
/* 기관에 나가는 값: 고친 값 → 없으면 앵커늘봄 기본 처리 → 그 밖은 원본 */
function pmOut(m,k){ const f=pmFix(m,k); if(f!=null) return f; const o=String((m||{})[k]||'').trim(); if(!pmOn()) return o;
  if(k==='requests') return o.split('\n').filter(l=>!pmFlag(l)).join('\n').trim();
  if(k==='materials') return o?(o.includes(PM_MAT_DEF)?o:`${o} ${PM_MAT_DEF}`):PM_MAT_DEF.replace(/^\(|\)$/g,'');
  return o; }
/* 확인이 필요한 칸: 원본에 걸리는 말이 있는데 아직 고친 값을 저장하지 않음 */
const pmNeedK = (m,k) => pmFlag((m||{})[k])&&pmFix(m,k)==null;
const pmNeed = rec => pmOn()&&!!rec&&rec.mode==='own'&&PM_F.some(([k])=>pmNeedK(rec.meta,k));
function pmList(){ const ks=new Set(S.programs.filter(p=>p&&p.key).map(p=>p.key));
  return (S.plans||[]).filter(r=>r&&ks.has(r.prog)&&planCan(r.org)&&pmNeed(r)).sort((a,b)=>{ const pa=S.programs.find(x=>x.key===a.prog)||{}, pb=S.programs.find(x=>x.key===b.prog)||{}; return fieldCmp(pa.field||'',pb.field||'')||String(pa.name||'').localeCompare(String(pb.name||''),'ko')||ORGS.indexOf(a.org)-ORGS.indexOf(b.org); }); }
function pmAlert(p,o){ const L=pmList(); if(!L.length) return ''; const i=L.findIndex(r=>r.prog===p.key&&r.org===o);
  return `<div class="pm-alert" role="status"><b>요청 사항 · 주재료에 재료비 · 협조 문구가 있는 계획안 ${L.length}개</b><span>고치기 전에는 그 줄을 빼고 기관에 나갑니다. 내용을 확인하고 저장해 주세요.</span><span class="pm-sp"></span>${i>=0?`<span class="small">지금 ${i+1} / ${L.length}</span>`:''}${i>=0&&L.length===1?'':`<button class="btn sm" data-act="pmnext">${i>=0?'다음 계획안 보기':'첫 계획안 보기'}</button>`}</div>`; }
/* 차시표 아래 칸: 원본 | 기관에 나가는 내용 */
function pmSection(rec){ if(!rec||rec.mode!=='own') return ''; const m=rec.meta||{}, can=planCan(rec.org), D=S.ui.pmDraft&&S.ui.pmDraft.id===rec.prog+'@'+rec.org?S.ui.pmDraft:null, bz=S.ui.pmBusy, fixed=PM_F.some(([k])=>pmFix(m,k)!=null);
  const row=(k,l)=>{ const o=String(m[k]||'').trim(), v=D&&D[k]!=null?D[k]:pmOut(m,k), id='pm-'+k;
    return `<div class="pm-row"><div class="pm-k">${l}${pmNeedK(m,k)?' <span class="chip sm pm-chip">확인 필요</span>':pmFix(m,k)!=null?' <span class="chip sm ok">고침</span>':''}</div>
     <div class="pm-col"><span>원본</span><div class="pm-src">${pmMark(o)}</div></div>
     <div class="pm-col"><label for="${id}">기관에 나가는 내용</label>${can?`<textarea id="${id}" data-pmk="${k}" rows="${k==='requests'?3:2}" ${bz?'disabled':''}>${esc(v)}</textarea>`:`<div class="pm-src">${esc(v)}</div>`}</div></div>`; };
  return `<section class="pm" aria-labelledby="pm-h"><div class="pm-h"><h3 id="pm-h">기관 계획안 위쪽 칸</h3><span class="small muted">한글 파일에서 읽은 원본은 그대로 두고, 기관에 나가는 내용만 고칩니다</span></div>
   ${PM_F.map(([k,l])=>row(k,l)).join('')}
   <div class="pm-row"><div class="pm-k">산출내역</div><div class="pm-col"><span>원본</span><div class="pm-src">${esc(String(m.budget||'').trim())}</div></div><div class="pm-col"><span>기관에 나가는 내용</span><div class="pm-src pm-same">원본 그대로</div></div></div>
   ${can?`<div class="pm-ft"><span class="small muted">고친 뒤 위쪽 「계획안 공개」에서 「다시 공개」를 눌러야 기관에 반영됩니다</span>${fixed?`<button class="btn sm" data-act="pmorig" ${bz?'disabled':''}>원본으로</button>`:''}<button class="btn sm pri" data-act="pmsave" ${bz?'disabled':''}>${bz?'저장하는 중…':'저장'}</button></div>`:''}</section>`; }
function pmCur(){ const U=S.ui, p=S.programs.find(x=>x.key===U.planP)||S.programs[0]; if(!p) return null; const o=U.planO&&(U.planO===p.org||planOps(p).includes(U.planO))?U.planO:p.org; return planSrc(p,o).rec; }
function pmPut(rec,meta,msg){ const U=S.ui; U.pmBusy=true; render();
  planPut({prog:rec.prog,org:rec.org,mode:'own',from:'',src:rec.src||null,meta,lessons:rec.lessons}).then(()=>{ U.pmBusy=false; U.pmDraft=null; toast(msg); render(); })
   .catch(e=>{ U.pmBusy=false; toast('저장하지 못했습니다: '+(e&&e.message||e)); render(); }); }
function pmAct(a){ const U=S.ui;
  switch(a){
    case 'pmnext': { const L=pmList(); if(!L.length) return false; const p=S.programs.find(x=>x.key===U.planP)||S.programs[0], i=L.findIndex(r=>p&&r.prog===p.key&&r.org===(U.planO||p.org)), x=L[(i+1)%L.length];
      U.planP=x.prog; U.planO=x.org; U.planPend=null; U.planAsk=null; U.planView=false; U.pmDraft=null; setTimeout(()=>{ const s=document.getElementById('pm-h'); if(s) s.scrollIntoView({block:'center',behavior:'smooth'}); },60); return true; }
    case 'pmsave': { const rec=pmCur(); if(!rec||!planCan(rec.org)||U.pmBusy) return false; const meta={...(rec.meta||{})};
      PM_F.forEach(([k])=>{ const t=document.getElementById('pm-'+k); if(t) meta['fix:'+k]=t.value.trim(); }); pmPut(rec,meta,'기관 계획안 칸을 저장했습니다. 「다시 공개」를 눌러야 기관에 반영됩니다'); return false; }
    case 'pmorig': { const rec=pmCur(); if(!rec||!planCan(rec.org)||U.pmBusy) return false;
      if(!confirm('고친 내용을 지우고 원본 기준으로 되돌릴까요?\n요청 사항은 재료비 · 협조 문구가 든 줄을 뺀 원본, 주재료는 원본 + 기본 문구로 나갑니다.')) return false;
      const meta={...(rec.meta||{})}; PM_F.forEach(([k])=>delete meta['fix:'+k]); pmPut(rec,meta,'원본 기준으로 되돌렸습니다'); return false; }
  }
  return undefined; }
/* 입력 중인 값은 화면을 다시 그려도 남게 */
document.addEventListener('input',e=>{ const t=e.target; if(!t||!t.dataset||!t.dataset.pmk) return; const rec=pmCur(); if(!rec) return; const id=rec.prog+'@'+rec.org;
  if(!S.ui.pmDraft||S.ui.pmDraft.id!==id) S.ui.pmDraft={id}; S.ui.pmDraft[t.dataset.pmk]=t.value; });
