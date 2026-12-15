/* ===== 업데이트 이력 (11.418) · 관리자 화면만 =====
   이력 원본 src/changes.json → build.py 가 저장소 맨 위 changes.json 으로 복사(지금 판 번호의 이력이 없으면 만들지 않음).
   [{v 판, d 날짜, items:[{k new 새 기능 · imp 개선 · fix 고침, w 메뉴, t 제목, s 한두 줄 설명, go 메뉴 키, tab 기준정보 칸}]}]
   · 「새로 바뀐 점」: 이 브라우저에서 마지막으로 확인한 판(localStorage anc_updSeen) 뒤의 항목을 오른쪽 위에 한 번. 「확인했습니다」 = 지금 판까지 읽음, 「닫기」 = 이번 접속 동안 숨김
   · 늘 들어가는 곳: 오른쪽 위 계정 메뉴 「업데이트 이력」(App.html) · 새 항목이 있을 때만 왼쪽 메뉴 맨 아래 「새로 바뀐 점 n개 보기」
   · 이력 창: 오른쪽에서 열리는 창. 종류 · 메뉴 거르기 · 찾기
   · 새 버전 띠(078)에 아직 받지 않은 판의 제목을 한 줄로 */
const UPD = {list:null, busy:null, open:false, pop:false, k:'all', w:'', q:'', booted:false};
const UPD_BASE = '11.401';
const UPD_K = {new:['새 기능','new'],imp:['개선','imp'],fix:['고침','fix']};
const updSeen = () => { let v=''; try{ v=localStorage.getItem('anc_updSeen')||''; }catch(e){} return v||UPD_BASE; };
function updLoad(force){ if(UPD.list&&!force) return Promise.resolve(UPD.list); if(UPD.busy) return UPD.busy;
  if(typeof fetch!=='function'||!/^https?:$/.test(location.protocol)) return Promise.resolve(UPD.list||[]);
  UPD.busy=fetch('changes.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():[]).then(j=>{ UPD.list=Array.isArray(j)?j:[]; return UPD.list; })
    .catch(()=>{ UPD.list=UPD.list||[]; return UPD.list; }).finally(()=>{ UPD.busy=null; }); return UPD.busy; }
const updIsAdm = () => !!(S&&S.ui&&S.ui.role==='admin');
/* 지금 화면에 들어온 판 가운데 아직 확인하지 않은 항목 */
const updUnseen = () => { const s=updSeen(); return (UPD.list||[]).filter(e=>verNewer(e.v,s)&&!verNewer(e.v,LIB_VER)).flatMap(e=>(e.items||[]).map(x=>({...x,v:e.v,d:e.d}))); };
/* 아직 새로 고치지 않아 받지 못한 판(새 버전 띠 요약) */
const updAhead = () => (UPD.list||[]).filter(e=>verNewer(e.v,LIB_VER)).flatMap(e=>e.items||[]);
function updAheadTxt(){ const L=updAhead(); if(!L.length||!updIsAdm()) return ''; const t=L.slice(0,2).map(x=>`<i>${esc(x.t)}</i>`).join(' · ');
  return `<span class="upd-n">이번에 바뀐 점: ${t}${L.length>2?` 외 ${L.length-2}개`:''}</span>`; }
const updKind = k => { const x=UPD_K[k]||UPD_K.imp; return `<span class="upk ${x[1]}">${x[0]}</span>`; };
const updGoLab = x => x.go?`${esc(x.w)} 열기`:'';
const updDay = d => { const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d||'')); if(!m) return esc(d||''); const t=new Date(+m[1],+m[2]-1,+m[3]); return `${+m[2]}월 ${+m[3]}일 (${'일월화수목금토'[t.getDay()]})`; };
function updLayer(){ let L=document.getElementById('updLayer'); if(!L){ L=document.createElement('div'); L.id='updLayer'; document.body.appendChild(L); } return L; }
function updPaint(){ const L=updLayer(); if(!updIsAdm()){ L.innerHTML=''; return; }
  const n=updUnseen().length, am=document.getElementById('admUpd'); if(am) am.innerHTML=`<span>업데이트 이력</span>${n?`<em>새 ${n}</em>`:''}`;
  L.innerHTML=(UPD.open?updDrawer():UPD.pop&&n?updPop():''); }
function updPop(){ const L=updUnseen(), s=updSeen();
  return `<section class="upw" role="dialog" aria-labelledby="upw-h" tabindex="-1"><div class="upw-h"><div><b id="upw-h">새로 바뀐 점 · ${L.length}개</b><br><small>${s===UPD_BASE?'최근 바뀐 내용':`지난번 확인(${esc(s)}) 뒤에 바뀐 내용`}</small></div><button class="btn sm" type="button" data-upd="popx">닫기</button></div>
   <ul>${L.slice(0,6).map((x,i)=>`<li>${updKind(x.k)}<b>${esc(x.t)}</b><span class="d">${esc(x.s)}</span>${x.go?`<button class="lnk go" type="button" data-upd="go" data-i="${i}">${updGoLab(x)}</button>`:''}</li>`).join('')}</ul>
   ${L.length>6?`<div class="small muted" style="padding:0 16px 8px">외 ${L.length-6}개는 「지난 이력 모두 보기」에서 볼 수 있습니다.</div>`:''}
   <div class="upw-f"><button class="lnk small" type="button" data-upd="all">지난 이력 모두 보기</button><button class="btn sm pri" type="button" data-upd="ok">확인했습니다</button></div></section>`; }
function updDrawer(){ const s=updSeen(), all=(UPD.list||[]).flatMap(e=>(e.items||[]).map(x=>({...x,v:e.v,d:e.d})));
  const q=String(UPD.q||'').replace(/\s/g,''), W=[...new Set(all.map(x=>x.w))].sort((a,b)=>a.localeCompare(b,'ko')), cnt=k=>all.filter(x=>k==='all'||x.k===k).length;
  const L=all.filter(x=>(UPD.k==='all'||x.k===UPD.k)&&(!UPD.w||x.w===UPD.w)&&(!q||(x.t+x.s+x.w).replace(/\s/g,'').includes(q)));
  const days=[...new Set(L.map(x=>x.d))];
  return `<div class="upd-dr" data-upd="x"><section role="dialog" aria-modal="true" aria-labelledby="uph-h" tabindex="-1">
   <div class="uph-top"><div><h2 id="uph-h">업데이트 이력</h2><div class="small muted" style="margin-top:4px">운영 관리 화면이 바뀐 내용을 날짜순으로 모아 둡니다. 새로 바뀐 것은 왼쪽에 자주색 선이 있습니다.</div></div><button class="btn" type="button" data-upd="x">닫기</button></div>
   <div class="uph-f"><span class="seg" role="group" aria-label="종류">${[['all','전체'],['new','새 기능'],['imp','개선'],['fix','고침']].map(([k,l])=>`<button type="button" class="${UPD.k===k?'on':''}" aria-pressed="${UPD.k===k}" data-upd="k" data-v="${k}">${l} ${cnt(k)}</button>`).join('')}</span>
    <select id="upd-w" aria-label="메뉴로 거르기"><option value="">모든 메뉴</option>${W.map(w=>`<option value="${esc(w)}" ${UPD.w===w?'selected':''}>${esc(w)}</option>`).join('')}</select>
    <input id="upd-q" value="${esc(UPD.q||'')}" placeholder="바뀐 내용 찾기…" aria-label="바뀐 내용 찾기" autocomplete="off" style="flex:1;min-width:160px"></div>
   ${!UPD.list?'<div class="small muted">이력을 불러오는 중…</div>':!L.length?'<div class="notice small">조건에 맞는 이력이 없습니다.</div>':days.map(d=>{ const D=L.filter(x=>x.d===d); return `<section class="uph-day"><header><b>${updDay(d)}</b><small>${D.length}개</small></header><ul>${D.map(x=>`<li class="${verNewer(x.v,s)&&!verNewer(x.v,LIB_VER)?'uph-new':''}">${updKind(x.k)}<span class="w">${esc(x.w)}</span><span class="t"><b>${esc(x.t)}</b><span>${esc(x.s)}</span>${verNewer(x.v,LIB_VER)?'<span class="lv-warn">새로 고침하면 적용됩니다</span>':''}</span></li>`).join('')}</ul></section>`; }).join('')}
  </section></div>`; }
function updOpen(){ UPD.open=true; UPD.pop=false; updPaint(); updLoad(true).then(()=>{ updPaint(); }); setTimeout(()=>{ const d=document.querySelector('.upd-dr>section'); if(d) d.focus(); },30); }
function updClose(){ UPD.open=false; updPaint(); const b=document.getElementById('admAcc'); if(b) b.focus(); }
function updRead(){ updSetSeen(LIB_VER); UPD.pop=false; updPaint(); try{ if(typeof render==='function') render(); }catch(e){} }
function updSetSeen(v){ try{ localStorage.setItem('anc_updSeen',v); }catch(e){} }
function updGo(x){ if(!x||!x.go) return; UPD.pop=false; UPD.open=false; try{ sessionStorage.setItem('anc_updHide',LIB_VER); }catch(e){} if(x.tab) S.ui.setTab=x.tab; S.ui.drawer=''; goView(x.go); render(); updPaint(); }
/* 왼쪽 메뉴 맨 아래(새 항목이 있을 때만) */
function updNavHtml(){ const n=updUnseen().length; return n?`<button type="button" class="snv-upd" data-upd="pop"><i aria-hidden="true"></i><span><b>새로 바뀐 점</b> ${n}개 보기</span></button>`:''; }
/* 관리자 화면을 처음 그릴 때 한 번: 이력을 받아 새 항목이 있으면 「새로 바뀐 점」 */
function updBoot(){ if(UPD.booted||!updIsAdm()) return; UPD.booted=true;
  updLoad().then(()=>{ let hide=''; try{ hide=sessionStorage.getItem('anc_updHide')||''; }catch(e){} UPD.pop=hide!==LIB_VER&&updUnseen().length>0; updPaint(); try{ render(); }catch(e){} }); }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-upd]'); if(!b) return; const a=b.dataset.upd;
  if(a==='x'&&b.classList.contains('upd-dr')&&e.target!==b) return;
  if(a==='x') return updClose();
  if(a==='pop'){ UPD.pop=true; updPaint(); return; }
  if(a==='popx'){ UPD.pop=false; try{ sessionStorage.setItem('anc_updHide',LIB_VER); }catch(_){} updPaint(); return; }
  if(a==='ok') return updRead();
  if(a==='all') return updOpen();
  if(a==='go') return updGo(updUnseen()[+b.dataset.i]);
  if(a==='k'){ UPD.k=b.dataset.v; updPaint(); const f=document.querySelector(`[data-upd="k"][data-v="${b.dataset.v}"]`); if(f) f.focus(); } });
document.addEventListener('change',e=>{ if(e.target&&e.target.id==='upd-w'){ UPD.w=e.target.value; updPaint(); const f=document.getElementById('upd-w'); if(f) f.focus(); } });
document.addEventListener('input',e=>{ if(e.target&&e.target.id==='upd-q'){ UPD.q=e.target.value; const pos=e.target.selectionStart; updPaint(); const f=document.getElementById('upd-q'); if(f){ f.focus(); try{ f.setSelectionRange(pos,pos); }catch(_){} } } });
document.addEventListener('keydown',e=>{ if(e.key!=='Escape') return; if(UPD.open){ e.stopPropagation(); updClose(); } else if(UPD.pop&&document.querySelector('.upw')){ e.stopPropagation(); UPD.pop=false; try{ sessionStorage.setItem('anc_updHide',LIB_VER); }catch(_){} updPaint(); } },true);
