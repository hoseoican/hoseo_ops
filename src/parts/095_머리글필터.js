/* ===== 표 머리글 필터(엑셀식) =====
   칸마다 깔때기를 누르면 값 목록(개수 포함)이 열리고, 고른 값의 학급만 남김. 조건은 S.ui.cf[표][칸] = [값…]
   값 목록은 다른 칸 조건을 먼저 적용한 학급에서 셈. col = {k, l(이름), v(r)→값 또는 값 배열, num(숫자 정렬), ord(값 순서 배열), off(처음에 빼 둘 값)} */
const CF_REG = {};
const CF_NONE = '(비어 있음)';
const cfGet = t => { const C=S.ui.cf||(S.ui.cf={}); return C[t]||(C[t]={}); };
const cfV = (c,r) => { const v=c.v(r); return (Array.isArray(v)?v:[v]).map(x=>x==null||x===''?CF_NONE:String(x)); };
function cfApply(t,rows,cols,skip){ const F=cfGet(t);
  return rows.filter(r=>cols.every(c=>{ if(c.k===skip) return true; const s=F[c.k], vs=cfV(c,r); if(s&&s.length) return vs.some(x=>s.includes(x)); return !(c.off&&vs.every(x=>c.off.includes(x))); })); }
const CF_ICO = '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M2 3h12l-4.6 5.4V13l-2.8-1.4V8.4z" fill="currentColor"/></svg>';
const cfOn = (t,k) => (cfGet(t)[k]||[]).length>0;
const cfBtn = (t,c) => `<button class="cfbtn ${cfOn(t,c.k)?'on':''}" data-act="cfopen" data-t="${t}" data-k="${c.k}" aria-label="${esc(c.l)} 거르기" title="${esc(c.l)} 거르기">${CF_ICO}</button>`;
/* 적용 조건 칩(fActive 형식) */
const cfItems = (t,cols) => cols.filter(c=>cfOn(t,c.k)).map(c=>{ const s=cfGet(t)[c.k]; return [c.l, s.length>1?`${s[0]} 외 ${s.length-1}`:s[0], 'cfclr', t+'|'+c.k]; });
function cfOrder(c,vals){ if(c.ord){ const o=c.ord(); return vals.sort((a,b)=>{ const x=o.indexOf(a), y=o.indexOf(b); return (x<0?999:x)-(y<0?999:y)||a.localeCompare(b,'ko'); }); }
  if(c.num) return vals.sort((a,b)=>(parseFloat(a)||0)-(parseFloat(b)||0)||a.localeCompare(b,'ko'));
  return vals.sort((a,b)=>a===CF_NONE?1:b===CF_NONE?-1:a.localeCompare(b,'ko',{numeric:true})); }
function cfPop(t,k,anchor){ const R=CF_REG[t]; if(!R) return; const c=R.cols.find(x=>x.k===k); if(!c) return;
  document.querySelectorAll('.cfpop').forEach(x=>x.remove());
  const rows=cfApply(t,R.rows,R.cols,k), N=new Map(); rows.forEach(r=>new Set(cfV(c,r)).forEach(v=>N.set(v,(N.get(v)||0)+1)));
  const sel=cfGet(t)[k]||[]; sel.forEach(v=>{ if(!N.has(v)) N.set(v,0); }); (c.off||[]).forEach(v=>{ if(!N.has(v)&&R.rows.some(r=>cfV(c,r).includes(v))) N.set(v,R.rows.filter(r=>cfV(c,r).includes(v)).length); });
  const vals=cfOrder(c,[...N.keys()]), on=v=>sel.length?sel.includes(v):!(c.off||[]).includes(v);
  const box=document.createElement('div'); box.className='cfpop'; box.setAttribute('role','dialog'); box.setAttribute('aria-label',c.l+' 거르기');
  box.innerHTML=`${R.sort?`<div class="cfpop-s"><button class="btn sm" data-s="asc">오름차순 ${ico('up')}</button><button class="btn sm" data-s="desc">내림차순 ${ico('dn')}</button></div>`:''}
   ${vals.length>8?'<input class="cfpop-q" placeholder="값 찾기" aria-label="값 찾기">':''}
   <label class="cfpop-all"><input type="checkbox"> 모두 선택</label>
   <div class="cfpop-l">${vals.map(v=>`<label data-v="${esc(v)}"><input type="checkbox" ${on(v)?'checked':''}><span>${esc(v)}</span><em>${N.get(v)}</em></label>`).join('')||'<div class="small muted">값이 없습니다</div>'}</div>
   <div class="cfpop-b"><button class="btn sm" data-x="clr">이 칸 조건 지우기</button><button class="btn sm pri" data-x="ok">적용</button></div>`;
  document.body.appendChild(box);
  /* 화면 배율(zoom)이 걸려 있으면 좌표를 그 배율로 나눔 */
  const z=(box.getBoundingClientRect().width/box.offsetWidth)||1, b=anchor.getBoundingClientRect(), W=box.offsetWidth*z, H=box.offsetHeight*z, vw=innerWidth, vh=innerHeight;
  const L=Math.max(8,Math.min(b.left,vw-W-8)), T=b.bottom+H+8>vh?Math.max(8,b.top-H-4):b.bottom+4; box.style.left=(L/z)+'px'; box.style.top=(T/z)+'px';
  const cks=()=>[...box.querySelectorAll('.cfpop-l label')].filter(l=>l.style.display!=='none').map(l=>l.querySelector('input'));
  const syncAll=()=>{ const L=cks(), a=box.querySelector('.cfpop-all input'); a.checked=L.length&&L.every(x=>x.checked); a.indeterminate=!a.checked&&L.some(x=>x.checked); }; syncAll();
  const close=()=>{ box.remove(); document.removeEventListener('mousedown',out,true); document.removeEventListener('keydown',esc_,true); };
  const out=e=>{ if(!box.contains(e.target)&&e.target!==anchor&&!anchor.contains(e.target)) close(); }, esc_=e=>{ if(e.key==='Escape') close(); };
  document.addEventListener('mousedown',out,true); document.addEventListener('keydown',esc_,true);
  const q=box.querySelector('.cfpop-q'); if(q){ q.focus(); q.addEventListener('input',()=>{ const s=q.value.trim(); box.querySelectorAll('.cfpop-l label').forEach(l=>{ l.style.display=!s||l.dataset.v.includes(s)?'':'none'; }); syncAll(); }); }
  box.addEventListener('change',e=>{ if(e.target.closest('.cfpop-all')){ const v=e.target.checked; cks().forEach(x=>{ x.checked=v; }); } syncAll(); });
  box.addEventListener('click',e=>{ const s=e.target.closest('[data-s]'), x=e.target.closest('[data-x]');
    if(s){ R.sort(k,s.dataset.s); close(); render(); return; }
    if(!x) return; const F=cfGet(t); if(k==='org'){ if(t==='match') S.ui.cfOrgMT=true; if(t==='board') S.ui.cfOrgBT=true; if(t==='as') S.ui.cfOrgAS=true; }
    if(x.dataset.x==='clr'){ delete F[k]; close(); render(); return; }
    const pick=[...box.querySelectorAll('.cfpop-l label')].filter(l=>l.querySelector('input').checked).map(l=>l.dataset.v);
    if(!pick.length){ toast('값을 하나 이상 골라 주세요'); return; }
    const dflt=vals.filter(v=>!(c.off||[]).includes(v));
    if(pick.length===dflt.length&&dflt.every(v=>pick.includes(v))) delete F[k]; else F[k]=pick;
    close(); render(); }); }
/* 공통 값 */
const cfPer = r => r.start?`${+r.start.slice(5,7)}/${r.start.slice(8,10)}~${r.end?+r.end.slice(5,7)+'/'+r.end.slice(8,10):''}`:'';
const cfTime = r => r.ts!=null?`${(r.days||[]).map(d=>DOWS[d]).join('·')} ${hm(r.ts)}`:'';
const cfIss = r => { const L=issues(r).map(i=>i.t.split(':')[0].split(' · ')[0].replace(/\s*\([^)]*\)\s*$/,'').trim()); return L.length?[...new Set(L)]:['없음']; };
const cfOrgCol = () => ({k:'org',l:'운영 대학',v:r=>orgShort(orgOfRow(r)),ord:()=>ORGS.map(orgShort)});
const cfBaseCols = () => [cfOrgCol(),{k:'rg1',l:'지역1',v:r=>regionParts(r)[0]},{k:'rg2',l:'지역2',v:r=>regionParts(r)[1]},{k:'school',l:'학교',v:r=>r.school},{k:'prog',l:'프로그램',v:r=>(prog(r.prog)||{}).name},{k:'hrs',l:'차시',v:r=>rowHrs(r)+'차시',num:true},{k:'start',l:'기간',v:cfPer},{k:'time',l:'요일 · 시간',v:cfTime}];
const boardCols = () => cfBaseCols().concat([{k:'inst',l:'강사',v:r=>[r.inst?instName(r.inst):'미정'].concat(r.asst&&!r.asstPend?[instName(r.asst)]:[])},{k:'iss',l:'확인할 점',v:cfIss}]);
/* 운영현황 확인할 점 요약 버튼 → 「확인할 점」 칸 조건으로 */
function cfQuick(v){ const R=CF_REG.board; if(!R) return; const F=cfGet('board');
  if(v==='cond'){ F.iss=['운영 조건 학교 체크 전']; return; }
  const L=new Set(); R.rows.forEach(r=>issues(r).filter(i=>i.lv==='crit'||i.lv==='warn').forEach(i=>L.add(i.t.split(':')[0].split(' · ')[0].replace(/\s*\([^)]*\)\s*$/,'').trim()))); F.iss=[...L]; if(!F.iss.length) delete F.iss; }
/* 검토 · 매칭 「상태」: 배치 진행 기준으로 한 가지. 학교 확인 대기는 처음에 빼 둠 */
const M_ST = ['학교 확인 대기','조건 미충족','진행 불가','검토 대기','공개 전','모집 중 · 신청 없음','모집 중 · 신청 있음','가배치','배치 확정','운영 취소'];
const mStat = r => r.status==='cancel'?'운영 취소':r.status==='wait'?'학교 확인 대기':r.status==='final'?'배치 확정':r.inst?'가배치':r.status==='blocked'?'조건 미충족':['confirmed','proposed','fixed','recruit'].includes(r.status)&&!gate(r)?'진행 불가':['confirmed','proposed','change'].includes(r.status)?'검토 대기':r.status==='fixed'?'공개 전':r.status==='recruit'?((r.apps||[]).length?'모집 중 · 신청 있음':'모집 중 · 신청 없음'):(ST[r.status]||[r.status])[0];
const matchCols = () => cfBaseCols().concat([{k:'apps',l:'신청 강사',v:r=>{ const n=(r.apps||[]).length; return n?n+'명':'신청 없음'; },num:true},{k:'inst',l:'주강사 · 보조',v:r=>[r.inst?instName(r.inst):'미정'].concat(r.asst&&!r.asstPend?[instName(r.asst)]:[])},{k:'status',l:'상태',v:mStat,ord:()=>M_ST,off:['학교 확인 대기']}]);
