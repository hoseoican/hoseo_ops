/* ───────── 관리자 왼쪽 메뉴 (11.395 · 11.417 대제목 · 아이콘) ─────────
   위쪽 메뉴 줄(#tabs) 대신 업무 묶음 4개로 나눈 왼쪽 메뉴. 메뉴 목록은 routesOf('admin') 그대로(대학 계정에 막힌 메뉴는 빠짐)
   1100px 이상은 늘 보이고, 그보다 좁으면 머리 둘째 줄 「메뉴」 단추로 여는 서랍(뒤 화면은 inert · Esc · 바깥 누르면 닫힘)
   메뉴를 누르면 data-act="sbnav" (450 이벤트처리) */
const NAV_GROUPS=[['운영 준비',['setup','dev','kit']],['기관 · 매칭',['board','match','inq']],['강사 관리',['iv','docs','bp']],['보고 · 점검',['stats','export','cons']]];
/* 메뉴 선 아이콘(11.417): 20×20 · 선 굵기 1.6 · 같은 모양 규칙. 목록에 없는 메뉴는 점 */
const NAV_IC={
 setup:'<path d="M3 5h7M14 5h3M3 10h3M10 10h7M3 15h9M16 15h1"/><circle cx="12" cy="5" r="2"/><circle cx="8" cy="10" r="2"/><circle cx="14" cy="15" r="2"/>',
 dev:'<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H15v12H5.5A1.5 1.5 0 0 0 4 16.5z"/><path d="M4 16.5A1.5 1.5 0 0 0 5.5 18H15v-3"/><path d="M8 7h4"/>',
 kit:'<path d="M3 6.5 10 3l7 3.5v7L10 17l-7-3.5z"/><path d="M3 6.5 10 10l7-3.5M10 10v7"/>',
 board:'<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M3 8h14M8 8v9"/>',
 match:'<circle cx="6" cy="6" r="2.5"/><circle cx="14" cy="14" r="2.5"/><path d="M8.5 6H12a2 2 0 0 1 2 2v3.5M11.5 14H8a2 2 0 0 1-2-2V8.5"/>',
 inq:'<path d="M4 4h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/>',
 iv:'<circle cx="8" cy="7" r="3"/><path d="M2.5 17a5.5 5.5 0 0 1 11 0"/><path d="m13 9 1.8 1.8L18 7.5"/>',
 docs:'<path d="M5 2.5h7l4 4V17a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 5 17z"/><path d="M12 2.5v4h4M8 11h5M8 14h5"/>',
 stats:'<path d="M3 17h14M6 14V9M10 14V5M14 14v-3"/>',
 export:'<path d="M10 3v10M6 9l4 4 4-4M4 17h12"/>',
 cons:'<rect x="4" y="3.5" width="12" height="14" rx="1.5"/><path d="M8 3.5V2.5h4v1M7.5 10.5l2 2 3.5-4"/>',
 thome:'<path d="M3 9.5 10 4l7 5.5V16a1 1 0 0 1-1 1h-4v-5H8v5H4a1 1 0 0 1-1-1z"/>',
 teacher:'<circle cx="9" cy="9" r="5"/><path d="m13 13 4 4"/>',
 tmine:'<rect x="3" y="4" width="14" height="13" rx="2"/><path d="M3 8h14M7 2.5v3M13 2.5v3"/>',
 tinfo:'<circle cx="10" cy="7" r="3"/><path d="M4 17a6 6 0 0 1 12 0"/>',
 tiv:'<circle cx="8" cy="7" r="3"/><path d="M2.5 17a5.5 5.5 0 0 1 11 0"/><path d="m13 9 1.8 1.8L18 7.5"/>',
 bp:'<path d="M10 2.5l2.2 4.6 5 .7-3.6 3.5.9 5L10 13.9l-4.5 2.4.9-5L2.8 7.8l5-.7z"/>',
 tbp:'<path d="M10 2.5l2.2 4.6 5 .7-3.6 3.5.9 5L10 13.9l-4.5 2.4.9-5L2.8 7.8l5-.7z"/>',
 tnotice:'<path d="M4 8v4h3l5 4V4L7 8z"/><path d="M15 8a3 3 0 0 1 0 4"/>' };
const navIc = k => `<svg class="snv-ic" viewBox="0 0 20 20" aria-hidden="true" focusable="false">${NAV_IC[k]||'<circle cx="10" cy="10" r="2.2"/>'}</svg>`;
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
/* 강사 왼쪽 메뉴(11.471): 관리자와 같은 틀 · 홈 / 수업 / 제출 / 안내. 로그인 · 정보 보완(tGuard) 화면에서는 안 그림 */
const T_NAV_G=[['',['thome']],['수업',['teacher','tmine']],['제출',['tinfo','tbp']],['안내',['tiv','tnotice']]];
/* 기관 담당자 왼쪽 메뉴(11.489): 홈 · 학급 · 기관 정보 · 문의 · 요청. 140 viewSchoolDone이 S.ui.schNav를 채운 뒤 render 끝에서 그림 */
const schNavOn = () => !!(S&&S.ui&&S.ui.role==='school'&&S.ui.school&&!S.ui.schFull&&S.ui.schNav);
const SCH_IC={home:'thome',cls:'tmine',org:'tinfo',inq:'inq'};
function schNavPaint(){ if(!schNavOn()){ if(S&&S.ui&&S.ui.role==='school'){ document.body.classList.remove('tnav','snav'); if(document.body.classList.contains('sbon')) sideNavOff(); const b=document.getElementById('tBot'); if(b) b.innerHTML=''; } return; }
  if(!sideShell()) return; const N=S.ui.schNav, nav=document.getElementById('sideNav'), cur=N.tab;
  const it=([k,l,n],cls)=>`<button type="button" class="${cls}${k===cur?' on':''}" data-act="schtab" data-v="${k}"${k===cur?' aria-current="page"':''}>${cls==='snv-i'?navIc(SCH_IC[k])+`<span class="snv-t">${esc(l)}</span>`:`<span class="tbot-ic">${navIc(SCH_IC[k])}${n?`<span class="tbot-n" aria-hidden="true">${n}</span>`:''}</span><span>${esc(l)}</span>`}${n&&cls==='snv-i'?`<span class="snv-n" aria-hidden="true">${n}</span>`:''}${n?`<span class="sr-only">, 처리할 일 ${n}건</span>`:''}</button>`;
  const mu=typeof instManualUrl==='function'?instManualUrl():'', man=mu?`<a class="snv-man" href="${esc((manualLinks(mu,'')||{}).view||mu)}" target="_blank" rel="noopener">기관 담당자 사용 매뉴얼 ${ico('ext')}<span class="sr-only">(새 창)</span></a>`:'';
  nav.innerHTML=`<div class="snv-head"><b id="snvT">기관 메뉴</b><button type="button" class="btn sm snv-x">닫기</button></div><nav aria-label="기관 메뉴"><div class="snv-g">${N.items.map(x=>it(x,'snv-i')).join('')}</div>${man}</nav>`;
  document.body.classList.add('sbon','tnav','snav');
  const lg=document.querySelector('header.top .logo-h'), ob=document.querySelector('.tbrand'); if(ob) ob.textContent='기관 담당자'; else if(lg) lg.insertAdjacentHTML('afterend','<b class="tbrand">기관 담당자</b>');
  let bar=document.getElementById('tBot'); if(!bar){ bar=document.createElement('nav'); bar.id='tBot'; bar.className='tbot'; document.body.appendChild(bar); }
  bar.setAttribute('aria-label','기관 주요 메뉴'); bar.innerHTML=N.items.map(x=>it(x,'tbot-i')).join(''); }
const tNavOn = () => !!(S&&S.ui&&S.ui.role==='teacher'&&S.ui.tAuth&&!S.ui.tDenied&&typeof tGuard==='function'&&!tGuard());
function sideNavPaint(cur){ const isT=tNavOn(); if(S&&S.ui&&S.ui.role==='school') return; if(!S||!S.ui||(S.ui.role!=='admin'&&!isT)){ if(document.body.classList.contains('sbon')) sideNavOff(); document.body.classList.remove('tnav','snav'); return; }
  if(!sideShell()) return;
  const nav=document.getElementById('sideNav'), R=isT?routesOf('teacher'):routesOf('admin'), lab=Object.fromEntries(R.map(([k,t])=>[k,t.replace(/<[^>]+>/g,'').replace(/^\d+/,'').trim()]));
  const NG=isT?T_NAV_G:NAV_GROUPS, inG=new Set(NG.flatMap(g=>g[1])), G=NG.map(([g,ks])=>[g,ks.filter(k=>lab[k])]).concat([['기타',R.map(x=>x[0]).filter(k=>!inG.has(k))]]).filter(g=>g[1].length);
  const it=k=>{ const n=isT?tNavN(k):(+tabN(k)||0), L=NAV_N_LABEL[k];
    return `<button type="button" class="snv-i${k===cur?' on':''}" data-act="sbnav" data-v="${k}"${k===cur?' aria-current="page"':''}>${navIc(k)}<span class="snv-t">${esc(lab[k])}</span>${n?`<span class="snv-n" aria-hidden="true">${n}</span><span class="sr-only">, ${esc(L?L.replace('{n}',n):n+'건')}</span>`:''}</button>`; };
  const fv=document.activeElement&&nav.contains(document.activeElement)&&document.activeElement.dataset?document.activeElement.dataset.v:'';
  const MT=isT?(tRoleA()?'보조강사 메뉴':'강사 메뉴'):'관리 메뉴';
  nav.innerHTML=`<div class="snv-head"><b id="snvT">${MT}</b><button type="button" class="btn sm snv-x">닫기</button></div><nav aria-label="${MT}">${G.map(([g,ks],i)=>`<div class="snv-g" role="group" aria-labelledby="snvg${i}">${g?`<div class="snv-l" id="snvg${i}">${esc(g)}</div>`:`<span class="sr-only" id="snvg${i}">시작</span>`}${ks.map(it).join('')}</div>`).join('')}</nav>${isT?tAcctHtml():updNavHtml()+locBtn(true)}`;
  if(isT) tBotPaint(cur,lab); else document.body.classList.remove('tnav');
  if(fv){ const f=nav.querySelector(`[data-v="${fv}"]`); if(f) f.focus({preventScroll:true}); }
  document.body.classList.add('sbon'); updBoot(); }

/* 강사 휴대폰(11.471): 머리는 한 줄(로고 · 강사 포털), 아래 고정 탭 5개(전체 메뉴 · 홈 · 수업 신청 · 내 수업 · 공지). 이름 · 새로 고침 · 로그아웃은 메뉴 맨 아래 */
const T_BOT=[['thome','홈'],['teacher','수업 신청'],['tmine','내 수업'],['tnotice','공지']];
function tAcctHtml(){ const t=typeof tMe==='function'?tMe():null; if(!t) return '';
  return `<div class="snv-acct"><span class="snv-who"><span class="tme-av" aria-hidden="true">${esc(String(t.name||'').slice(0,1))}</span><b>${esc(t.name)} 강사님</b></span><div class="snv-acb"><button type="button" class="btn sm" data-act="trefresh">새로 고침</button><button type="button" class="btn sm" data-act="tlogout">로그아웃</button></div></div>`; }
function tBotPaint(cur,lab){ document.body.classList.add('tnav');
  const lg=document.querySelector('header.top .logo-h'), bt=tRoleA()?'보조강사 포털':'강사 포털', ob=document.querySelector('.tbrand');
  if(ob) ob.textContent=bt; else if(lg) lg.insertAdjacentHTML('afterend',`<b class="tbrand">${bt}</b>`);
  let bar=document.getElementById('tBot'); if(!bar){ bar=document.createElement('nav'); bar.id='tBot'; bar.className='tbot'; bar.setAttribute('aria-label','강사 주요 메뉴'); document.body.appendChild(bar);
    bar.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('#tBotMore')) sbSet(true); }); }
  const L=T_BOT.filter(([k])=>lab[k]).map(([k,l])=>[k,k==='teacher'?(lab[k]===`보조강사 모집`?'보조강사 모집':l):l]);
  const it=([k,l])=>{ const n=tNavN(k); return `<button type="button" class="tbot-i${k===cur?' on':''}" data-act="sbnav" data-v="${k}"${k===cur?' aria-current="page"':''}><span class="tbot-ic">${navIc(k)}${n?`<span class="tbot-n" aria-hidden="true">${n}</span>`:''}</span><span>${esc(l)}</span>${n?`<span class="sr-only">, 처리할 일 ${n}건</span>`:''}</button>`; };
  const inBot=new Set(L.map(x=>x[0])), more=!inBot.has(cur), mn=Object.keys(lab).filter(k=>!inBot.has(k)).reduce((s,k)=>s+tNavN(k),0);
  bar.innerHTML=`<button type="button" class="tbot-i${more?' on':''}" id="tBotMore" aria-controls="sideNav" aria-expanded="${!!SB_OPEN}"><span class="tbot-ic">${SB_ICON.replace('width="16" height="16"','width="20" height="20"')}${mn?`<span class="tbot-n" aria-hidden="true">${mn}</span>`:''}</span><span>전체 메뉴</span>${mn?`<span class="sr-only">, 처리할 일 ${mn}건</span>`:''}</button>`+L.map(it).join(''); }
