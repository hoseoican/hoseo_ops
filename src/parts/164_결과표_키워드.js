/* 활동 결과표 키워드 · 프로그램별 (11.542) — 기준정보 › 사업별 운영 규칙 아래
   운영 대학이 프로그램마다 강점 · 성장이 필요한 점 키워드를 미리 넣어 둠 → 프로그램 정보(p.resKw = {s:[], g:[]})에 저장(서버 변경 없음).
   강사 화면(163 raKwDef)은 이 값을 먼저 쓰고, 강사는 자기 학급에서 고치거나 더할 수 있음. 이미 강사가 고친 학급(RA_D.kw)은 그대로.
   처음 열면 지금 기본값(계획안 주제 + 공통 키워드)이 채워져 있어 고치기만 하면 됨. 저장은 「저장」 단추(저장 중 표시), 되돌리기는 한 번 더 확인 */
const RK = {busy:''};
const rkProgs = () => (S.programs||[]).filter(p=>p&&p.key&&String(p.name||'').trim())
  .map(p=>({p, f:FIELD_ORD.findIndex(f=>String(p.field||'').replace(/[·\s]/g,'').startsWith(f))}))
  .sort((a,b)=>((a.f<0?99:a.f)-(b.f<0?99:b.f))||String(a.p.name).localeCompare(String(b.p.name),'ko')).map(x=>x.p);
const rkHas = p => !!(p&&p.resKw&&(((p.resKw.s||[]).length)||((p.resKw.g||[]).length)));
const rkRow = key => (S.rows||[]).find(r=>r.prog===key&&r.planPub&&r.planPub.d)||{prog:key};
function rkDraftOf(p){ const K=rkHas(p)?p.resKw:raKwBase(rkRow(p.key)); return {s:(K.s||[]).slice(0,RA_KN), g:(K.g||[]).slice(0,RA_KN)}; }
/* 고르는 중인 프로그램과 고치는 중인 사본: S.ui.rkSel · S.ui.rkD {key, s, g, dirty} */
function rkCur(){ const L=rkProgs(); if(!L.length) return null; const U=S.ui; let p=L.find(x=>x.key===U.rkSel)||L[0];
  if(!U.rkD||U.rkD.key!==p.key){ U.rkSel=p.key; U.rkD={key:p.key,...rkDraftOf(p),dirty:false}; } return p; }
const rkCands = (p,D) => [...new Set(raLessons(rkRow(p.key)).map(t=>(t.length>RA_KMAX-3?t.slice(0,RA_KMAX-3):t)+' 활동'))].filter(t=>!D.s.includes(t)&&!D.g.includes(t)).slice(0,12);
function rkPanel(){ if(S.adminOrg) return ''; const L=rkProgs(), U=S.ui;
  const head=`<h3 id="rk-h">활동 결과표 키워드 <span class="small muted">프로그램마다 강사 화면에 먼저 나올 키워드 · 강사는 자기 학급에서 고치거나 더할 수 있음</span></h3>`;
  if(!L.length) return `<section class="ra-mps rk" aria-labelledby="rk-h">${head}<div class="rk-empty small muted">등록된 프로그램이 없습니다. 「프로그램 · 운영 조건」에서 먼저 프로그램을 넣어 주시기 바랍니다.</div></section>`;
  const p=rkCur(), D=U.rkD, busy=RK.busy, E=U.rkErr||{};
  let last=null; const list=L.map(x=>{ const fd=String(x.field||'').trim()||'분야 없음', g=fd!==last?`<li class="rk-fd" aria-hidden="true">${esc(fd)}</li>`:''; last=fd;
    return `${g}<li><button type="button" class="rk-it${x.key===p.key?' on':''}" data-act="rksel" data-v="${esc(x.key)}"${x.key===p.key?' aria-current="true"':''}><span class="rk-nm">${esc(x.name)}</span><span class="rk-st ${rkHas(x)?'ok':'df'}">${rkHas(x)?'넣음':'기본값'}</span></button></li>`; }).join('');
  const chips=(k,lab,ph)=>{ const A=D[k]; return `<div class="rk-sec" role="group" aria-labelledby="rk-l${k}"><div class="rk-sh"><b id="rk-l${k}">${lab}</b><span class="small muted">${A.length} / ${RA_KN}개 · 한 개 ${RA_KMAX}자까지</span></div>
    <ul class="rk-chips">${A.map((t,i)=>`<li class="rk-c"><span>${esc(t)}</span><button type="button" class="rk-x" data-act="rkdel" data-k="${k}" data-i="${i}" aria-label="${esc(t)} 빼기">×</button></li>`).join('')||'<li class="small muted">키워드가 없습니다</li>'}</ul>
    <div class="rk-add"><label class="sr-only" for="rk-in-${k}">${lab} 더하기</label><input id="rk-in-${k}" data-rkin="${k}" maxlength="${RA_KMAX}" placeholder="${A.length>=RA_KN?`${RA_KN}개가 다 찼습니다 · 하나를 빼면 더할 수 있습니다`:ph}" autocomplete="off" aria-describedby="rk-e${k}"${A.length>=RA_KN?' disabled':''}><button type="button" class="btn sm" data-act="rkadd" data-k="${k}"${A.length>=RA_KN?' disabled':''}>더하기</button></div>
    <div class="rk-err small" id="rk-e${k}" aria-live="polite">${E[k]?esc(E[k]):''}</div></div>`; };
  const C=rkCands(p,D), row=rkRow(p.key);
  const cand=`<div class="rk-cand"><div class="rk-sh"><b>계획안 차시 주제에서 뽑은 후보</b><span class="small muted">${D.s.length>=RA_KN?`강점 키워드가 ${RA_KN}개라 하나를 빼야 넣을 수 있음`:'누르면 강점 키워드에 들어감'}</span></div>${C.length?`<div class="rk-cl">${C.map(t=>`<button type="button" class="rk-cb" data-act="rkcand" data-v="${esc(t)}"${D.s.length>=RA_KN?' disabled':''}>+ ${esc(t)}</button>`).join('')}</div>`:`<div class="small muted">${row.planPub?'후보를 모두 넣었습니다':'이 프로그램은 계획안이 연결된 학급이 없어 후보가 없습니다'}</div>`}</div>`;
  return `<section class="ra-mps rk" aria-labelledby="rk-h">${head}
   <div class="rk-g"><nav class="rk-l" aria-label="프로그램"><ul>${list}</ul></nav>
    <div class="rk-e" aria-labelledby="rk-pn"><div class="rk-eh"><b id="rk-pn">${esc(p.name)}</b><span class="rk-st ${rkHas(p)?'ok':'df'}">${rkHas(p)?'넣음':'기본값'}</span>${D.dirty?'<span class="small rk-dirty">저장하지 않은 변경 있음</span>':''}</div>
     ${chips('s','강점 키워드','키워드 더하기 (예: 도구를 바르게 쓰기)')}${chips('g','성장이 필요한 점 키워드','키워드 더하기 (예: 결과를 말로 설명하기)')}${cand}
     <div class="rk-ft"><button type="button" class="btn" data-act="rkreset"${busy||!rkHas(p)&&!D.dirty?' disabled':''}>기본값으로 되돌리기…</button><button type="button" class="btn pri" data-act="rksave"${busy?' aria-busy="true" disabled':''}>${busy==='save'?'<span class="ra-spn" aria-hidden="true"></span>저장 중…':'저장'}</button></div></div></div></section>`; }
/* 저장 · 되돌리기: 프로그램 정보에 쓰고 saveNow(실제 사이트) · save(시험) */
function rkStore(p,val,msg){ if(val) p.resKw=val; else delete p.resKw; RK.busy=val?'save':'reset'; render();
  const done=()=>{ RK.busy=''; S.ui.rkD=null; render(); toast(msg); };
  if(typeof saveNow==='function') saveNow().then(done,e=>{ RK.busy=''; render(); toast('저장하지 못했습니다 · '+(e&&e.message||e)); }); else { save(); setTimeout(done,400); } }
function rkAdd(k,v){ const U=S.ui, D=U.rkD, t=String(v||'').replace(/\s+/g,' ').trim(); U.rkErr={};
  if(!t){ U.rkErr[k]='키워드를 적어 주세요'; return false; }
  if(D.s.includes(t)||D.g.includes(t)){ U.rkErr[k]='이미 있는 키워드입니다'; return false; }
  if(D[k].length>=RA_KN){ U.rkErr[k]=`${RA_KN}개까지 넣을 수 있습니다`; return false; }
  D[k]=D[k].concat(t.slice(0,RA_KMAX)); D.dirty=true; return true; }
function rkAct(a,el){ if(!/^rk/.test(a)) return null; const U=S.ui, p=rkCur(); if(!p) return false; const D=U.rkD;
  switch(a){
    case 'rksel': { const v=el.dataset.v; if(v===p.key) return false; if(D&&D.dirty&&!confirm(`「${p.name}」에 저장하지 않은 키워드가 있습니다.\n저장하지 않고 다른 프로그램으로 옮길까요?`)) return false; U.rkSel=v; U.rkD=null; U.rkErr={}; return true; }
    case 'rkdel': { const k=el.dataset.k, i=+el.dataset.i; D[k]=D[k].filter((_,j)=>j!==i); D.dirty=true; U.rkErr={}; return true; }
    case 'rkadd': { const k=el.dataset.k, inp=document.getElementById('rk-in-'+k), ok=rkAdd(k,inp&&inp.value); render(); const n=document.getElementById('rk-in-'+k); if(n){ if(ok) n.value=''; n.focus(); } return false; }
    case 'rkcand': rkAdd('s',el.dataset.v); return true;
    case 'rksave': if(RK.busy) return false; if(!D.s.length&&!D.g.length){ U.rkErr={s:'키워드를 하나 이상 넣어 주세요'}; return true; } rkStore(p,{s:D.s.slice(),g:D.g.slice()},`${p.name} · 활동 결과표 키워드를 저장했습니다`); return false;
    case 'rkreset': if(RK.busy) return false; if(!confirm(`「${p.name}」 키워드를 기본값으로 되돌릴까요?\n넣어 둔 키워드가 지워지고, 강사 화면에는 계획안 주제와 공통 키워드가 나옵니다.`)) return false;
      if(rkHas(p)) rkStore(p,null,`${p.name} · 키워드를 기본값으로 되돌렸습니다`); else { U.rkD=null; U.rkErr={}; } return true;
  }
  return null; }
/* 입력칸에서 Enter = 더하기 */
document.addEventListener('keydown',e=>{ const t=e.target; if(e.key!=='Enter'||e.isComposing||!t||!t.dataset||!t.dataset.rkin) return; e.preventDefault(); const b=document.querySelector(`[data-act="rkadd"][data-k="${t.dataset.rkin}"]`); if(b) b.click(); });
