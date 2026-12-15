/* ───────── 관리자 왼쪽 메뉴 (11.395) ─────────
   위쪽 메뉴 줄(#tabs) 대신 업무 묶음 4개로 나눈 왼쪽 메뉴. 메뉴 목록은 routesOf('admin') 그대로(대학 계정에 막힌 메뉴는 빠짐)
   1100px 이상은 늘 보이고, 그보다 좁으면 머리 둘째 줄 「메뉴」 단추로 여는 서랍(뒤 화면은 inert · Esc · 바깥 누르면 닫힘)
   메뉴를 누르면 data-act="sbnav" (450 이벤트처리) */
const NAV_GROUPS=[['운영 준비',['setup','dev','kit']],['기관 · 매칭',['board','match','inq']],['강사 관리',['iv','docs']],['보고 · 점검',['stats','export','cons']]];
const NAV_N_LABEL={board:'접속 승인 대기 {n}곳',inq:'새 문의 {n}건',iv:'확인할 면접 신청 {n}건'};
const SB_MQ='(max-width:1099px)';
let SB_OPEN=false;
const sbNarrow=()=>window.matchMedia(SB_MQ).matches;
const SB_ICON='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
/* 처음 한 번: #app(과 강사서류 칸)을 왼쪽 메뉴와 나란히 놓는 틀 · 머리 둘째 줄 · 어두운 바탕 */
function sideShell(){ if(document.getElementById('sbx')) return true;
  const app=document.getElementById('app'); if(!app||!app.parentNode) return false;
  const box=document.createElement('div'); box.id='sbx';
  const nav=document.createElement('div'); nav.id='sideNav';   /* 서랍일 때 role=dialog 를 붙이므로 nav 는 안쪽에 */
  app.parentNode.insertBefore(box,app); box.appendChild(nav); box.appendChild(app);
  const dp=document.getElementById('docsPane'); if(dp) box.appendChild(dp);
  const sc=document.createElement('div'); sc.className='sb-scrim'; sc.setAttribute('aria-hidden','true'); sc.addEventListener('click',()=>sbSet(false)); document.body.appendChild(sc);
  const ax=document.getElementById('admCtx');
  if(ax&&ax.parentNode){ const row=document.createElement('div'); row.className='actx-row'; ax.parentNode.insertBefore(row,ax);
    row.innerHTML=`<button type="button" class="sb-btn" id="sbBtn" aria-controls="sideNav" aria-expanded="false">${SB_ICON}<span>메뉴</span></button><span class="actx-sep2" aria-hidden="true"></span>`;
    row.appendChild(ax); row.querySelector('#sbBtn').addEventListener('click',()=>sbSet(!SB_OPEN)); }
  const hd=document.querySelector('header.top');
  if(hd&&window.ResizeObserver) new ResizeObserver(()=>document.documentElement.style.setProperty('--hdrH',hd.offsetHeight+'px')).observe(hd);
  window.matchMedia(SB_MQ).addEventListener('change',()=>{ if(SB_OPEN) sbSet(false,true); });
  return true; }
/* 서랍 열기 · 닫기 (좁은 화면만). quiet = 초점을 「메뉴」 단추로 돌리지 않음(메뉴를 골라 화면이 바뀔 때) */
function sbSet(on,quiet){ on=!!on&&sbNarrow(); if(on===SB_OPEN&&!quiet) return; SB_OPEN=on;
  const nav=document.getElementById('sideNav'), btn=document.getElementById('sbBtn');
  document.body.classList.toggle('sbopen',on);
  if(btn) btn.setAttribute('aria-expanded',String(on));
  if(nav){ if(on){ nav.setAttribute('role','dialog'); nav.setAttribute('aria-modal','true'); nav.setAttribute('aria-labelledby','snvT'); } else { ['role','aria-modal','aria-labelledby'].forEach(a=>nav.removeAttribute(a)); } }
  ['#app','#docsPane','header.top','footer.site'].forEach(q=>{ const el=document.querySelector(q); if(el) el.inert=on; });
  if(on){ const f=nav&&(nav.querySelector('.snv-i.on')||nav.querySelector('.snv-x')); if(f) requestAnimationFrame(()=>f.focus()); }
  else if(!quiet&&btn) btn.focus(); }
document.addEventListener('keydown',e=>{ if(!SB_OPEN) return;
  if(e.key==='Escape'){ e.stopPropagation(); sbSet(false); return; }
  if(e.key==='Tab'){ const F=[...document.querySelectorAll('#sideNav button')], i=F.indexOf(document.activeElement);   /* 서랍 안에서만 돌게 */
    if(!F.length) return; if(e.shiftKey&&i<=0){ e.preventDefault(); F[F.length-1].focus(); } else if(!e.shiftKey&&(i<0||i===F.length-1)){ e.preventDefault(); F[0].focus(); } } },true);
document.addEventListener('click',e=>{ if(SB_OPEN&&e.target.closest&&e.target.closest('.snv-x')) sbSet(false); });
/* 로그아웃 · 세션 만료 때 메뉴를 비움 */
function sideNavOff(){ sbSet(false,true); document.body.classList.remove('sbon'); const n=document.getElementById('sideNav'); if(n) n.innerHTML=''; }
function sideNavPaint(cur){ if(!S||!S.ui||S.ui.role!=='admin'){ if(document.body.classList.contains('sbon')) sideNavOff(); return; }
  if(!sideShell()) return;
  const nav=document.getElementById('sideNav'), R=routesOf('admin'), lab=Object.fromEntries(R.map(([k,t])=>[k,t.replace(/<[^>]+>/g,'').replace(/^\d+/,'').trim()]));
  const inG=new Set(NAV_GROUPS.flatMap(g=>g[1])), G=NAV_GROUPS.map(([g,ks])=>[g,ks.filter(k=>lab[k])]).concat([['기타',R.map(x=>x[0]).filter(k=>!inG.has(k))]]).filter(g=>g[1].length);
  const it=k=>{ const n=+tabN(k)||0, L=NAV_N_LABEL[k];
    return `<button type="button" class="snv-i${k===cur?' on':''}" data-act="sbnav" data-v="${k}"${k===cur?' aria-current="page"':''}><span>${esc(lab[k])}</span>${n?`<span class="snv-n" aria-hidden="true">${n}</span><span class="sr-only">, ${esc(L?L.replace('{n}',n):n+'건')}</span>`:''}</button>`; };
  const fv=document.activeElement&&nav.contains(document.activeElement)&&document.activeElement.dataset?document.activeElement.dataset.v:'';
  nav.innerHTML=`<div class="snv-head"><b id="snvT">관리 메뉴</b><button type="button" class="btn sm snv-x">닫기</button></div><nav aria-label="관리 메뉴">${G.map(([g,ks],i)=>`<div class="snv-g" role="group" aria-labelledby="snvg${i}"><div class="snv-l" id="snvg${i}">${esc(g)}</div>${ks.map(it).join('')}</div>`).join('')}</nav>`;
  if(fv){ const f=nav.querySelector(`[data-v="${fv}"]`); if(f) f.focus({preventScroll:true}); }
  document.body.classList.add('sbon'); }
