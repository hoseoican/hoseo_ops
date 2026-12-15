/* ===== 프로그램 계획안 (기준정보 → 프로그램 계획안) =====
   차시표 = 계획안 한글 파일에서 읽은 수업 개요(1행 = 1회 = 2차시). 운영 대학마다 한 줄: 기본(개발 대학 것) · 직접 올리기 · 다른 대학 것 같이 쓰기.
   저장: S.plans = [{prog, org, mode, from, src, meta, lessons, at, by}] (서버 adminPlanSave · adminPlanDel). 개발 대학(p.org)의 own 줄이 「기본」.
   한글 읽기·만들기 엔진(plan_engine.js)은 처음 쓸 때만 불러옴 */
let PLAN_ENG=null;
function planEngine(){
  if(window.PlanEngine) return Promise.resolve(window.PlanEngine);
  if(PLAN_ENG) return PLAN_ENG;
  const local=/github\.io$/.test(location.hostname)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const src=local?'plan_engine.js?v='+LIB_VER:'https:'+'/'+'/hoseoican.github.io/hoseo_ops/plan_engine.js?v='+LIB_VER;
  PLAN_ENG=new Promise((ok,no)=>{ const s=document.createElement('script'); s.src=src; s.onload=()=>window.PlanEngine?ok(window.PlanEngine):no(new Error('계획안 엔진을 불러오지 못했습니다')); s.onerror=()=>{ PLAN_ENG=null; no(new Error('계획안 엔진을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요')); }; document.head.appendChild(s); });
  return PLAN_ENG;
}
const planRec = (k,o) => (S.plans||[]).find(x=>x&&x.prog===k&&x.org===o)||null;
const planOwn = (k,o) => { const r=planRec(k,o); return r&&r.mode==='own'&&(r.lessons||[]).length?r:null; };
const planCan = o => !S.adminOrg||S.adminOrg===o;
/* 이 프로그램을 운영하는 대학(개발 대학 제외): 학급 목록 기준 + 이미 줄이 있는 대학 */
function planOps(p){ const s=new Set();
  S.rows.forEach(r=>{ if(r.prog!==p.key||r.status==='cancel') return; const o=orgOfRow(r); if(o&&o!=='미지정') s.add(o); });
  (S.plans||[]).forEach(x=>{ if(x&&x.prog===p.key&&x.org) s.add(x.org); });
  s.delete(p.org); return [...s].sort((a,b)=>ORGS.indexOf(a)-ORGS.indexOf(b)); }
/* 대학 o가 실제로 쓰는 차시표: {rec, via: own|share|base|none, from} */
function planSrc(p,o){
  if(o===p.org){ const r=planOwn(p.key,o); return {rec:r,via:r?'own':'none'}; }
  const r=planRec(p.key,o);
  if(r&&r.mode==='own'){ const x=planOwn(p.key,o); return {rec:x,via:x?'own':'none'}; }
  if(r&&r.mode==='share'&&r.from){ return {rec:planOwn(p.key,r.from),via:'share',from:r.from}; }
  return {rec:planOwn(p.key,p.org),via:'base'};
}
/* 대학 o의 차시표를 같이 쓰는 대학 */
function planUsers(p,o){ return planOps(p).filter(x=>x!==o&&(()=>{ const s=planSrc(p,x); return (s.via==='share'&&s.from===o)||(o===p.org&&s.via==='base'); })()); }
const planOS = o => orgShort(o)||o;
const planLen = rec => (rec&&rec.lessons||[]).length;
function planSum(p){
  const b=planOwn(p.key,p.org), ops=planOps(p);
  const seg=[b?`<span class="lv-ok">기본안 ${planLen(b)}회</span>`:'<span class="lv-warn">기본안 없음</span>'];
  ops.forEach(o=>{ const s=planSrc(p,o); seg.push(`${esc(planOS(o))} ${s.via==='own'?'직접 등록':s.via==='share'?esc(planOS(s.from))+' 운영안 공동 사용':'기본안 적용'}${s.rec?'':' <span class="lv-warn">(없음)</span>'}`); });
  return seg.join(' · ');
}
function planCellNew(p){ return `<div class="small" style="line-height:1.6">${planSum(p)}</div><button class="btn sm" style="margin-top:4px" data-act="planopen" data-k="${p.key}">계획안 열기</button>`; }
/* 서버 저장 (시연: 화면에만) · App.html이 서버 호출로 바꿈 */
function planPut(rec){ const o={...rec,at:now(),by:S.adminName||'운영자'}; S.plans=(S.plans||[]).filter(x=>!(x.prog===o.prog&&x.org===o.org)).concat([o]); return Promise.resolve(true); }
function planDrop(prog,org){ S.plans=(S.plans||[]).filter(x=>!(x.prog===prog&&x.org===org)); return Promise.resolve(true); }
function planLessonTable(rec){
  return `<div class="tw noenh" style="margin-top:8px;max-height:420px;overflow:auto"><table class="va-t"><thead><tr><th style="width:44px">회</th><th style="width:70px">차시</th><th style="width:30%">주제</th><th>활동 내용</th></tr></thead><tbody>${(rec.lessons||[]).map((L,i)=>`<tr><td class="nowrap"><b>${i+1}회</b></td><td class="nowrap small muted">${i*2+1}~${i*2+2}차시</td><td class="small" style="white-space:pre-wrap">${esc(L.topic||'')}</td><td class="small" style="white-space:pre-wrap">${esc(L.acts||'')}</td></tr>`).join('')}</tbody></table></div>`;
}
/* 프로그램 고르기: 분야별로 묶고 이름순 */
function planGroups(ps){ const m=new Map(), k=x=>String(x.field||'').trim()||'분야 없음';
  ps.slice().sort((a,b)=>fieldCmp(k(a),k(b))||String(a.name).localeCompare(String(b.name),'ko')).forEach(x=>{ const f=k(x); if(!m.has(f)) m.set(f,[]); m.get(f).push(x); });
  return [...m]; }
function planPanel(){
  const U=S.ui, ps=S.programs.filter(p=>p&&p.key);
  if(!ps.length) return `<div class="panel"><h3>프로그램 계획안</h3><div class="muted small">먼저 「프로그램 · 운영 조건」에서 프로그램을 등록해 주세요.</div></div>`;
  const p=ps.find(x=>x.key===U.planP)||ps[0], ops=planOps(p);
  let o=U.planO&&(U.planO===p.org||ops.includes(U.planO))?U.planO:ops.includes(MY_ORG)?MY_ORG:p.org;
  const base=o===p.org, src=planSrc(p,o), rec=src.rec, can=planCan(o), users=planUsers(p,o), pend=U.planPend&&U.planPend.prog===p.key&&U.planPend.org===o?U.planPend:null, ask=U.planAsk||null, busy=U.planBusy;
  const tag=(t,c)=>`<span class="chip ${c||''}" style="margin-left:6px">${t}</span>`;
  const st=src.via==='own'?tag('직접 등록','ok'):src.via==='share'?tag(esc(planOS(src.from))+' 운영안 공동 사용'):src.via==='base'?tag('기본안 적용'):tag('차시표 없음','warn');
  const shareFrom=ops.concat([]).filter(x=>x!==o&&planOwn(p.key,x));
  const mine=x=>x===MY_ORG?' <span class="chip" style="padding:0 6px;font-size:11px;margin-left:2px">소속</span>':'';
  const devOps=S.rows.some(r=>r.prog===p.key&&r.status!=='cancel'&&orgOfRow(r)===p.org);
  const tabs=ops.length?`<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;margin-top:2px"><b class="small">운영 대학별 차시표</b><div class="seg" role="tablist">${[p.org].concat(ops).map(x=>`<button type="button" class="${x===o?'on':''}" data-act="plantab" data-o="${esc(x)}">${x===p.org?`기본안 (${esc(planOS(x))} 개발)`:esc(planOS(x))+' 운영안'}${mine(x)}</button>`).join('')}</div></div>
    <div class="small muted">${base?'개발 대학 작성 차시표. 운영 대학이 별도로 등록하지 않으면 기본안 적용.':o===MY_ORG&&S.adminOrg?'소속 대학 운영 학급에 적용하는 차시표. 기본안 적용, 직접 등록, 타 대학 운영안 공동 사용 중 선택.':`${esc(planOS(o))} 운영 학급에 적용하는 차시표. ${esc(planOS(o))}만 수정 가능.`}</div>`:'';
  const modeSeg=!base&&can?`<div class="row" style="gap:8px;margin-top:10px;align-items:center"><span class="small muted" style="width:56px">적용 방식</span><div class="seg">
    <button type="button" class="${src.via==='base'&&U.planOwnPick!==p.key+'@'+o?'on':''}" data-act="planmode" data-v="base">기본안 적용</button>
    <button type="button" class="${(planRec(p.key,o)||{}).mode==='own'||U.planOwnPick===p.key+'@'+o?'on':''}" data-act="planmode" data-v="own">직접 등록</button>
    ${shareFrom.map(x=>`<button type="button" class="${src.via==='share'&&src.from===x?'on':''}" data-act="planmode" data-v="share" data-f="${esc(x)}">${esc(planOS(x))} 운영안 공동 사용</button>`).join('')}</div></div>`:'';
  const pick=U.planOwnPick===p.key+'@'+o, ownNow=base||(planRec(p.key,o)||{}).mode==='own'||pick;
  const info=rec?`${rec.src&&rec.src.name?esc(rec.src.name)+' · ':''}${planLen(rec)*2}차시(${planLen(rec)}회)${rec.at?` · ${esc(String(rec.at).slice(5,16))} ${esc(rec.by||'')}`:''}`:(src.via==='base'?'개발 대학이 아직 기본안을 등록하지 않았습니다':src.via==='share'?`${esc(planOS(src.from))} 운영안이 아직 등록되지 않았습니다`:'계획안 한글 파일(hwp · hwpx)을 등록하면 수업 개요를 차시표로 읽습니다');
  const btns=[];
  if(rec) btns.push(`<button class="btn sm" data-act="planview">${U.planView?'접기':'차시표 보기'}</button>`);
  if(can&&ownNow) btns.push(`<label class="btn sm ${rec?'':'pri'}" for="plan-file">${rec&&src.via==='own'?'차시표 교체':'한글 파일 등록'}</label><input id="plan-file" type="file" accept=".hwp,.hwpx" hidden>`);
  if(can&&src.via==='own'&&rec) btns.push(`<button class="btn sm danger" data-act="planaskdel">삭제…</button>`);
  const askBox=can&&ask&&ask.prog===p.key&&ask.org===o?`<div class="notice ${ask.kind==='del'?'bad':''} stack" style="gap:8px;margin-top:10px"><b>${ask.kind==='del'?`${esc(base?'기본안':planOS(o)+' 운영안')} 차시표를 삭제할까요?`:`${esc(base?'기본안':planOS(o)+' 운영안')}을 「${esc(ask.label)}」으로 바꿀까요?`}</b><span class="small">${ask.kind==='del'?(users.length?`공동 사용 중인 대학(${users.map(planOS).map(esc).join(', ')})도 차시표가 없어집니다. `:'')+'되돌릴 수 없습니다.':'직접 등록한 차시표는 삭제됩니다.'+(users.length?` 공동 사용 중인 대학(${users.map(planOS).map(esc).join(', ')})도 차시표가 없어집니다.`:'')}</span><span class="row" style="gap:6px"><button class="btn sm ${ask.kind==='del'?'danger':'pri'}" data-act="planaskok" ${busy?'disabled':''}>${busy?'처리 중…':ask.kind==='del'?'삭제':'바꾸기'}</button><button class="btn sm" data-act="planaskno">취소</button></span></div>`:'';
  const pendBox=can&&pend?`<div class="notice stack" style="gap:8px;margin-top:10px"><b>${esc(pend.name)}에서 수업 ${pend.d.lessons.length}회(${pend.d.lessons.length*2}차시)를 읽었습니다</b>
    ${pend.d.name?`<span class="small">계획안 프로그램명: ${esc(String(pend.d.name).split('\n')[0])}${nkl(String(pend.d.name).split('\n')[0])!==nkl(p.name)?' <span class="lv-warn">(이 프로그램 이름과 다릅니다. 파일을 확인해 주세요)</span>':''}</span>`:''}
    ${rec&&src.via==='own'?`<span class="small lv-warn">저장하면 지금 차시표(${planLen(rec)}회)를 이 파일 내용으로 바꿉니다${users.length?` · 공동 사용 중인 ${users.map(planOS).map(esc).join(', ')}에도 반영`:''}.</span>`:''}
    ${planLessonTable(pend.d)}
    <span class="row" style="gap:6px"><button class="btn sm pri" data-act="plansave" ${busy?'disabled':''}>${busy?'저장 중…':rec&&src.via==='own'?'교체 저장':'차시표 저장'}</button><button class="btn sm" data-act="plancancel" ${busy?'disabled':''}>취소</button></span></div>`:'';
  return `${pubBar()}<div class="panel stack" id="planpanel"><div class="row" style="gap:6px;align-items:center"><h2 class="pm-h2">프로그램 계획안</h2>${qt(['프로그램별 · 운영 대학별 차시표(수업 개요)','기본안: 개발 대학 작성 차시표','운영안: 기본안 적용 · 직접 등록 · 타 대학 운영안 공동 사용 중 선택','각 대학은 소속 대학 운영안만 수정 가능'])}</div>
   ${pmAlert(p,o)}
   <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><label class="row" style="gap:6px;align-items:center"><span class="small muted">프로그램</span><select id="plan-prog" style="min-width:220px" aria-label="프로그램">${planGroups(ps).map(([f,xs])=>`<optgroup label="${esc(f)}">${xs.map(x=>`<option value="${esc(x.key)}" ${x.key===p.key?'selected':''}>${esc(x.name)}${planOwn(x.key,x.org)?'':' (기본안 없음)'}</option>`).join('')}</optgroup>`).join('')}</select></label></div>${tabs}
   <div style="border:1px solid var(--line);border-radius:12px;padding:12px 14px">
    ${rec&&!pend?pcPanel(p,o,rec,can,true):''}
    <div ${rec&&!pend?'style="margin-top:16px;border-top:1px dashed var(--line);padding-top:12px"':''}>
    ${rec&&!pend?'<div class="small muted" style="margin-bottom:6px">등록된 차시표</div>':''}
    <div class="row" style="justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap"><div><div><b>${base?'기본안':esc(planOS(o))+' 운영안'}</b>${!ops.length?` <span class="small muted">(${esc(planOS(p.org))} 개발${devOps?'·운영':''})</span>`:''}${st}</div><div class="small muted" style="margin-top:3px">${info}${users.length&&rec?` · <span class="lv-ok">${users.map(planOS).map(esc).join(', ')} 공동 사용 중</span>`:''}</div>${!can?`<div class="small muted" style="margin-top:3px">${esc(planOS(o))}만 수정할 수 있습니다.</div>`:''}</div>
     <div class="row" style="gap:6px">${btns.join('')}</div></div>
    ${modeSeg}${askBox}${pendBox}
    ${U.planView&&rec&&!pend?planLessonTable(rec):''}
    ${rec&&!pend?pmSection(rec):''}
    ${pend||rec?'':pcPanel(p,o,rec,can)}
    </div>
   </div>
   ${p.plan?`<div class="small muted">이전 방식 메일 첨부 파일: ${p.plan.url?`<a href="${esc(p.plan.url)}" target="_blank" rel="noopener">${esc(p.plan.name)}</a>`:esc(p.plan.name)} · 학급별 계획안 만들기가 준비되면 이 파일 대신 학급별 계획안이 첨부됩니다</div>`:''}
  </div>`;
}
async function planRead(file){
  const U=S.ui, p=S.programs.find(x=>x.key===U.planP)||S.programs[0]; if(!p) return;
  const o=U.planO||p.org;
  if(!/\.(hwp|hwpx)$/i.test(file.name)){ toast('한글 파일(hwp, hwpx)만 올릴 수 있습니다'); return; }
  toast('계획안을 읽는 중…');
  try{ const E=await planEngine(), d=await E.read(await file.arrayBuffer());
    const ls=(d&&d.lessons||[]).filter(L=>!L.spare&&((L.topic||'').trim()||(L.acts||'').trim())).map(L=>({topic:(L.topic||'').trim(),acts:(L.acts||'').trim()}));
    if(!ls.length){ toast('이 파일에서 수업 개요 표를 찾지 못했습니다. 계획안 양식의 한글 파일인지 확인해 주세요'); return; }
    const meta={}; ['name','field','keywords','region','grade','sessions','people','partner','partnerType','summary','budget','materials','requests','contact'].forEach(k=>{ if(d[k]) meta[k]=String(d[k]); });
    U.planPend={prog:p.key,org:o,name:file.name,d:{name:d.name||'',lessons:ls,meta}}; U.planAsk=null; render();
  }catch(e){ toast(e.message||'계획안을 읽지 못했습니다'); }
}
function planAct(a,el){ const U=S.ui;
  const p=S.programs.find(x=>x.key===U.planP)||S.programs[0], o=p?(U.planO&&(U.planO===p.org||planOps(p).includes(U.planO))?U.planO:p.org):'';
  const run1=(pr,ok)=>{ U.planBusy=true; render(); pr.then(()=>{ U.planBusy=false; ok&&ok(); render(); }).catch(e=>{ U.planBusy=false; toast(e.message||String(e)); render(); }); };
  switch(a){
    case 'planopen': U.planP=el.dataset.k; U.planO=''; U.planPend=null; U.planAsk=null; U.planView=false; U.setTab='plan'; try{ localStorage.setItem('anchorSetTab','plan'); }catch(_){} return true;
    case 'plantab': U.pcCls=''; U.pcAsk=null; U.pcResetAsk=false; U.planOwnPick=''; U.planO=el.dataset.o; U.planPend=null; U.planAsk=null; U.planView=false; return true;
    case 'planview': U.planView=!U.planView; return true;
    case 'plancancel': U.planPend=null; return true;
    case 'planaskno': U.planAsk=null; return true;
    case 'planaskdel': U.planAsk={prog:p.key,org:o,kind:'del'}; U.planPend=null; return true;
    case 'planmode': { if(!p||!planCan(o)) return false; const v=el.dataset.v, f=el.dataset.f||'', cur=planRec(p.key,o)||{};
      if(v==='own'){ if(cur.mode!=='own'){ U.planPend=null; U.planAsk=null; U.planOwnPick=U.planOwnPick===p.key+'@'+o?'':p.key+'@'+o; } return true; }
      if(cur.mode===v&&(v!=='share'||cur.from===f)) return false;
      const label=v==='base'?'기본안 적용':planOS(f)+' 운영안 공동 사용';
      if(cur.mode==='own'&&planOwn(p.key,o)){ U.planAsk={prog:p.key,org:o,kind:'mode',v,f,label}; return true; }
      run1(planPut({prog:p.key,org:o,mode:v,from:v==='share'?f:''}),()=>toast(`${planOS(o)} 운영안을 「${label}」으로 바꿨습니다`)); return false; }
    case 'planaskok': { const x=U.planAsk; if(!x) return false;
      if(x.kind==='del') run1(planDrop(x.prog,x.org),()=>{ U.planAsk=null; U.planView=false; toast(`${planOS(x.org)} 차시표를 삭제했습니다`); });
      else run1(planPut({prog:x.prog,org:x.org,mode:x.v,from:x.v==='share'?x.f:''}),()=>{ U.planAsk=null; toast(`${planOS(x.org)} 운영안을 「${x.label}」으로 바꿨습니다`); });
      return false; }
    case 'plansave': { const x=U.planPend; if(!x) return false;
      const fx=Object.fromEntries(Object.entries((planRec(x.prog,x.org)||{}).meta||{}).filter(([k])=>k.indexOf('fix:')===0));
      run1(planPut({prog:x.prog,org:x.org,mode:'own',from:'',src:{name:x.name},meta:{...(x.d.meta||{}),...fx},lessons:x.d.lessons}),()=>{ U.planPend=null; U.planOwnPick=''; U.planView=false; toast(`${planOS(x.org)} 차시표를 저장했습니다 (${x.d.lessons.length}회)`); }); return false; }
   }
  return pmAct(a);
}
