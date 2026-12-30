/* ---------- render ---------- */
const stPill = s => { const [t,c]=ST[s]; return `<span class="pill st-${c}">${t}</span>`; };
const issList = (list,max=9) => list.slice(0,max).map(i=>`<span class="iss lv-${i.lv}"><i>${i.lv==='crit'?ico('x'):i.lv==='warn'?'!':'i'}</i>${esc(i.t)}</span>`).join('<br>');
/* 기록 남긴 쪽: 타대학 관리자 = 그 대학, 호서대(총괄)가 타대학 관리 학급을 처리하면 「호서대 (대신 처리)」 */
const actWho = r => { if(S.adminOrg) return orgShort(S.adminOrg)||S.adminOrg; const o=r?orgOfRow(r):''; return o&&o!=='미지정'&&o!==MY_ORG&&activeOrgs().includes(o)?'호서대 (대신 처리)':'호서대'; };
const rOrgS = r => { const o=r?orgOfRow(r):''; return o&&o!=='미지정'?(orgShort(o)||o):'호서대'; };
const rsOrgS = rs => { const L=[...new Set((rs||[]).map(rOrgS))]; return L.length===1?L[0]:'운영 대학교'; };
/* 같은 사람이 같은 내용을 잇달아 남긴 줄은 한 줄로(원래 기록은 그대로): 「같은 내용 n번 · 마지막 …」 */
const threadGroup = L => L.reduce((o,m)=>{ const p=o[o.length-1]; if(p&&p.who===m.who&&p.text===m.text){ p.n++; p.last=m.at; } else o.push({...m,n:1,last:m.at}); return o; },[]);
const thread = r => r.thread.length?`<div class="thread">${threadGroup(r.thread).map(m=>`<div class="msg"><b>${esc(m.who)}</b>${esc(m.text)} <span class="muted small">${m.n>1?`${esc(m.at)} · 같은 내용 ${m.n}번 · 마지막 ${esc(m.last)}`:esc(m.at)}</span></div>`).join('')}</div>`:'';
const ROUTES = {admin:[['setup','<span class="tno">1</span>기준정보'],['dev','<span class="tno">2</span>프로그램 개발'],['board','<span class="tno">3</span>운영현황'],['joinadm','<span class="tno">4</span>접속 승인'],['iv','<span class="tno">5</span>강사 면접'],['match','<span class="tno">6</span>검토 · 매칭'],['docs','<span class="tno">7</span>강사서류'],['bp','<span class="tno">7</span>공모전 관리'],['kit','<span class="tno">8</span>교구재'],['inq','<span class="tno">9</span>문의 · 요청'],['cons','<span class="tno">10</span>운영 점검'],['export','<span class="tno">11</span>현황 내려받기'],['stats','<span class="tno">12</span>운영 통계']],school:[['school','학교 확인']],univ:[['univ','희망 강사 선택']],teacher:[['thome','홈'],['teacher','수업 신청'],['tmine','내 수업'],['tinfo','내 정보 · 서류'],['tbp','공모전'],['tiv','면접'],['tnotice','공지사항']],join:[['join','접속 신청']],stats:[['stats','운영 통계']]};
/* 보조강사 신청 페이지(?r=asst): 주강사 신청 페이지와 완전히 분리. 강사 DB에 없는 사람도 가입해 보조강사 신청 */
const tRoleA = () => ((document.body&&document.body.dataset.trole)||new URLSearchParams(location.search).get('r')||'')==='asst';
/* 타대학 관리자에게 보일 탭: 기본값 + 대학별 따로(S.orgTabs = {def:{탭:bool}, orgs:{대학:{탭:bool}}}). 서버도 같은 기준으로 자료를 보내지 않음 */
const ORG_TAB_DEF = {inq:true,iv:true,setup:false,board:false,joinadm:false,match:false,export:false,stats:true,dev:false,kit:false,docs:true,cons:true};
const ORG_TAB_INIT = () => ({def:{...ORG_TAB_DEF},orgs:{'상명대학교':{board:true,match:true,dev:true}}});
const orgTabsCfg = () => S.orgTabs||ORG_TAB_INIT();
function orgTabOk(k,org){ org=org||S.adminOrg; if(!org) return true; const c=orgTabsCfg(), o=(c.orgs||{})[org]||{}; if(o[k]!=null) return !!o[k]; const d=(c.def||{})[k]; return d!=null?!!d:!!ORG_TAB_DEF[k]; }
/* 11.394 「접속 승인」은 운영현황(단계 막대 「접속 승인」 칸 · 학교별 진행 현황)으로 옮겨 메뉴에서 뺌. 메뉴 번호는 보이는 순서대로 다시 매김 */
const MENU_GONE = ['joinadm'];
const routesOf = role => ROUTES[role].filter(x=>!(role==='teacher'&&x[0]==='tiv'&&tRoleA())&&!(role==='teacher'&&x[0]==='tbp'&&!bpTOk())&&!(role==='admin'&&x[0]==='bp'&&S.adminOrg)&&!(role==='admin'&&S.adminOrg&&!orgTabOk(x[0]))&&!(role==='admin'&&x[0]==='docs'&&!window.ON_PAGES)&&!(role==='admin'&&MENU_GONE.includes(x[0]))).map(x=>role==='teacher'&&tRoleA()&&x[0]==='teacher'?['teacher','보조강사 모집']:x).map((x,i)=>role==='admin'?[x[0],x[1].replace(/(<span class="tno">)\d+(<\/span>)/,'$1'+(i+1)+'$2')]:x);
function route(){ const h=location.hash.slice(1), ok=routesOf(S.ui.role).map(x=>x[0]); return ok.includes(h)?h:homeView(S.ui.role); }
function homeView(role){ const ok=routesOf(role).map(x=>x[0]); if(role==='admin'&&S.adminOrg&&ok.includes('cons')) return 'cons'; return ok.includes('board')?'board':ok[0]||ROUTES[role][0][0]; }
let RENDER_EPOCH=0;
/* 뒤에서 자료가 도착해 다시 그릴 때: 쓰던 입력칸 값은 그대로 (formKeep/formRestore는 App.html) */
function bgRender(){ const k=typeof formKeep==='function'?formKeep():null; render(); if(k&&typeof formRestore==='function') formRestore(k); }
function render(){ RENDER_EPOCH++; if(S&&S.ui&&S.ui.role==='admin'&&typeof mwLoad==='function') mwLoad();
  if(S&&S.ui&&S.ui.role==='admin'&&typeof CDR!=='undefined'&&!CDR.at&&!CDR.busy&&cdrAny(S.rows)) cdrLoad();   /* 활동 결과표 현황은 처음 한 번 받아 둠(감점 계산용). 수업 서류 화면에서는 2분마다 새로 받음 */
  if(S&&S.ui&&S.ui.role!=='admin'&&typeof persist!=='undefined'){ try{ fixPhonesAll(); }catch(e){} }
  const cur=route();
  if(S.ui.role==='admin') try{ tSyncHist(); }catch(e){}
  locBegin(cur);   /* 화면 주소(073): 이 뒤로 화면이 locNote 로 조각을 덧붙임 */
  document.getElementById('tabs').innerHTML=routesOf(S.ui.role).map(([k,t])=>`<a href="#${k}" class="${cur===k?'on':''}">${t}${tabBadge(k)}</a>`).join('');
  ['admin','school','teacher'].forEach(k=>document.getElementById('role-'+k).classList.toggle('on',S.ui.role===k));
  { const rj=document.getElementById('role-join'); if(rj) rj.classList.toggle('on',S.ui.role==='join'); }
  { const ru=document.getElementById('role-univ'); if(ru) ru.classList.toggle('on',S.ui.role==='univ'); }
  /* 강사 페이지: 로그인 전에는 메뉴를 숨기고 로그인이 화면의 중심 */
  if(S.ui.role==='teacher') document.getElementById('tabs').innerHTML='';   /* 11.471 로그인한 강사는 왼쪽 메뉴 · 아래 탭, 11.495 첫 확인 화면 · 로그인 화면은 메뉴 줄 없이 */
  { const nb=document.querySelector('header.top .navbar'); if(nb) nb.hidden=S.ui.role==='teacher'; }
  { const g=S.ui.role==='teacher'&&!!S.ui.tAuth&&!tNavOn(); document.body.classList.toggle('tguard',g); if(g&&!document.querySelector('.tbrand')){ const lg=document.querySelector('header.top .logo-h'); if(lg) lg.insertAdjacentHTML('afterend','<b class="tbrand">강사 포털</b>'); } }
  tTopPaint(); admTopPaint(cur); a11yFix();
  const V={inq:viewInq,univ:viewUniv,join:viewJoin,joinadm:viewJoinAdmin,board:viewBoard,match:viewMatch,iv:viewIv,setup:viewSetup,export:viewExport,stats:viewStats,dev:viewDev,kit:viewKit,cons:viewCons,docs:()=>'',school:viewSchool,thome:viewTHome,teacher:viewTApply,tmine:viewTMine,tinfo:viewTInfo,tbp:viewTBp,bp:viewBp,tiv:viewTeacherIv,tnotice:viewTNotice};
  if(S.ui.role==='teacher') tBizApply();
  document.getElementById('seasonLbl').textContent=S.ui.role==='teacher'&&(S.bizInfo||[]).length>1?'호서대학교 · 초등방과후 프로그램':S.ui.role==='admin'&&document.getElementById('admCtx')?bizTitle():`${season().name} · ${bizTitle()}`;
  migratePrograms();
  if(S.ui.role==='admin'){ const k0=S.ctxSeason||S.season; S.rows.forEach(r=>{ if(!r.season) r.season=k0; }); }
  const sc=S.ui.role==='admin'&&SCOPED_VIEWS.includes(cur)&&!noScope();
  let body=V[cur](); const rn=['school','univ'].includes(S.ui.role)||(S.ui.role==='teacher'&&!S.ui.tAuth)?renameNotice(renameKeysFor()):'';
  if((sc&&scopeOut())||(S.ui.role==='school'&&schIsOut())||(S.ui.role==='join'&&S.ui.jType==='out')) body=outWords(body);
  if((S.ui.role==='school'&&S.ui.school&&!fcSch().kakao)||(S.ui.role==='join'&&!formCfg(S.ui.jType==='out'?'out':'school').kakao)) body=noKakaoWords(body);
  body=S.ui.role==='teacher'&&S.ui.tAuth&&(S.bizInfo||[]).length>1?body.replace(/충남 1권역 앵커늘봄/g,'호서대학교 초등방과후 프로그램'):bizWords(body);
  if(['school','join'].includes(S.ui.role)&&curBiz()!=='anchor') body=body.replace(/도교육청|교육청/g,'늘봄허브');
  const scSnap=scrollSnap(document.getElementById('app'));
  document.getElementById('app').innerHTML=(S.ui.role==='admin'&&cur!=='stats'&&cur!=='docs'?seasonBar(sc):(sc?scopeBar():''))+(S.ui.role==='admin'&&cur!=='docs'?adminQuickNav():'')+brUpdHtml()+pinReqHtml()+rn+body;
  if(S.ui.role==='school'&&typeof schNavPaint==='function') schNavPaint();
  enhanceTables(cur); scrollBack(document.getElementById('app'),scSnap); renderLayer(); save();
}
/* 표(.tw · container-type) 안에서 그린 상세 창은 표 영역에 갇혀 표 머리와 겹침 → body 아래로 옮겨 화면 전체를 덮게 함 (11.521) */
function modalLift(){ let m=document.getElementById('mlift'); if(m) m.textContent=''; const L=[...document.querySelectorAll('#app .tw .cs-modal')]; if(!L.length) return;
  if(!m){ m=document.createElement('div'); m.id='mlift'; document.body.appendChild(m); } L.forEach(x=>m.appendChild(x)); }
/* 다시 그릴 때 목록 · 표 안쪽 스크롤 위치를 지킴 (자동 새로고침 · 저장 후에도 풀리지 않게)
   열쇠 = 가장 가까운 id + 거기서 내려오는 태그 · 클래스 경로(같은 모양 형제 중 몇 번째) */
function scrollKey(el,root){ const P=[]; let x=el;
  while(x&&x!==root){ if(x.id){ P.unshift('#'+x.id); break; } const sig=x.tagName+'.'+String(x.className||'').trim().split(/\s+/).sort().join('.'); let n=0, y=x.previousElementSibling; while(y){ if(y.tagName+'.'+String(y.className||'').trim().split(/\s+/).sort().join('.')===sig) n++; y=y.previousElementSibling; } P.unshift(sig+':'+n); x=x.parentElement; }
  return P.join('>'); }
function scrollSnap(root){ const out=[]; if(!root) return out; try{ root.querySelectorAll('*').forEach(el=>{ if(el.scrollTop>0||el.scrollLeft>0) out.push({k:scrollKey(el,root),t:el.scrollTop,l:el.scrollLeft}); }); }catch(e){} return out; }
function scrollBack(root,snap){ if(!root||!snap||!snap.length) return; try{ const want={}; snap.forEach(s=>{ want[s.k]=s; });
  root.querySelectorAll('*').forEach(el=>{ if(el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1) return; const s=want[scrollKey(el,root)]; if(s){ el.scrollTop=s.t; el.scrollLeft=s.l; } }); }catch(e){} }

/* 운영 화면 표: 정렬(머리글 클릭) · 검색 · 4개 이상이면 접기/펼치기. 자체 정렬·필터가 있는 주 목록(학급 목록·매칭표·후보표)과 통계는 제외 */
const TBL_ST = {};
function enhanceTables(cur,root){
  if(!root){ modalLift(); if(typeof dmPaint==='function') dmPaint(); if(typeof raFocusAfter==='function') raFocusAfter(); }   /* 도움이(157): 강사 화면 오른쪽 아래 */
  if(S.ui.role!=='admin'||cur==='stats') return;
  const app=root||document.getElementById('app'); if(!app) return; const inL=!!root;
  [...app.querySelectorAll('table')].forEach((tb,i)=>{
    if(!tb.dataset.enh&&/\b(mt|btbl)\b/.test(tb.className)&&!tb.closest('.drawer,.layer')){ foldMain(tb,cur+'|main|'+i); return; }
    if(tb.dataset.enh||tb.closest('.noenh')||/\b(mt|cand|st-t|cmpt|btbl)\b/.test(tb.className)||tb.closest('.mtbl')) return;
    const head=tb.tHead, body=tb.tBodies[0]; if(!head||!body||head.rows.length!==1) return;
    const hr=head.rows[0], hc=[...hr.cells].reduce((a,c)=>a+(c.colSpan||1),0), rows=[...body.rows];
    if(rows.length<2||rows.some(r=>r.cells.length!==hc||[...r.cells].some(c=>c.colSpan>1))) return;
    tb.dataset.enh='1';
    const key=cur+'|'+i+'|'+hr.textContent.replace(/\s+/g,'').slice(0,50), st=TBL_ST[key]=TBL_ST[key]||{q:'',k:-1,d:1,open:inL};
    const txt=(r,ci)=>(r.cells[ci]?r.cells[ci].textContent:'').replace(/\s+/g,' ').trim();
    const ths=[...hr.cells];
    ths.forEach((th,ci)=>{ if(!th.textContent.trim()||th.querySelector('input,button,select')) return; th.classList.add('enh-th'); th.tabIndex=0; th.title='눌러서 정렬 (다시 누르면 반대로)';
      const ic=document.createElement('span'); ic.className='enh-i'; th.appendChild(ic);
      const go=()=>{ if(st.k===ci) st.d=-st.d; else { st.k=ci; st.d=1; } apply(); };
      th.addEventListener('click',go); th.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); go(); } }); });
    const wrap=tb.closest('.tw')||tb;
    const bar=document.createElement('div'); bar.className='enh-bar';
    bar.innerHTML=`<input class="enh-q" type="search" placeholder="이 목록에서 찾기" aria-label="목록 검색" value="${esc(st.q)}"><span class="enh-n small muted"></span><button type="button" class="enh-fold enh-top btn sm"></button>`;
    const foot=document.createElement('button'); foot.className='enh-fold btn sm'; foot.type='button';
    wrap.parentNode.insertBefore(bar,wrap); wrap.parentNode.insertBefore(foot,wrap.nextSibling);
    const q=bar.querySelector('.enh-q'), nEl=bar.querySelector('.enh-n'), top=bar.querySelector('.enh-top');
    q.addEventListener('input',()=>{ st.q=q.value; apply(); });
    foot.addEventListener('click',()=>{ st.open=!st.open; apply(); if(!st.open) bar.scrollIntoView({block:'nearest'}); });
    top.addEventListener('click',()=>{ st.open=!st.open; apply(); });
    function apply(){
      let L=rows.slice();
      if(st.k>=0){ const col=st.k; L.sort((a,b)=>st.d*txt(a,col).localeCompare(txt(b,col),'ko',{numeric:true})); }
      L.forEach(r=>body.appendChild(r));
      const w=st.q.trim().toLowerCase().split(/\s+/).filter(Boolean), hit=L.filter(r=>{ const t=r.textContent.toLowerCase(); return w.every(x=>t.includes(x)); });
      const fold=hit.length>=4&&!st.open, vis=new Set(fold?hit.slice(0,3):hit);
      L.forEach(r=>{ r.style.display=vis.has(r)?'':'none'; });
      nEl.textContent=w.length?`${hit.length} / ${rows.length}건`:`${rows.length}건`;
      foot.style.display=top.style.display=hit.length>=4?'':'none'; foot.innerHTML=top.innerHTML=st.open?'접기 '+ico('chev','up'):`외 ${hit.length-3}건 더 보기 ${ico('chev')}`;
      bar.style.display=rows.length>=4?'':'none';
      ths.forEach((th,ci)=>{ const ic=th.querySelector('.enh-i'); if(ic) ic.innerHTML=st.k===ci?ico(st.d>0?'up':'dn'):ico('sort'); });
    }
    apply();
  });
}
/* 주 목록(학급 목록·매칭표): 자체 정렬·검색은 그대로, 학급이 4개 이상이면 3개만 보이게 접기. 학교·묶음 머리 줄은 함께 숨김 */
function foldMain(tb,key){
  tb.dataset.enh='1';
  const body=tb.tBodies[0]; if(!body) return;
  const rows=[...body.rows], items=rows.filter(r=>r.dataset.id&&!/\b(sch|mt-bun|mt-bunend)\b/.test(r.className)&&r.cells.length>2);
  const st=TBL_ST[key]=TBL_ST[key]||{open:false};
  const wrap=tb.closest('.tw')||tb, foot=document.createElement('button'), top=document.createElement('button');
  foot.className='enh-fold btn sm'; foot.type='button'; top.className='enh-fold enh-top btn sm'; top.type='button';
  wrap.parentNode.insertBefore(top,wrap); wrap.parentNode.insertBefore(foot,wrap.nextSibling);
  const tog=fromFoot=>{ st.open=!st.open; apply(); if(fromFoot&&!st.open) top.scrollIntoView({block:'nearest'}); };
  foot.addEventListener('click',()=>tog(true)); top.addEventListener('click',()=>tog(false));
  function apply(){
    if(items.length<4){ foot.style.display=top.style.display='none'; rows.forEach(r=>r.style.display=''); return; }
    const cut=rows.indexOf(items[2]);
    rows.forEach((r,j)=>{ r.style.display=(st.open||j<=cut)?'':'none'; });
    foot.style.display=top.style.display=''; foot.innerHTML=top.innerHTML=st.open?`접기 ${ico('chev','up')} (전체 ${items.length}학급)`:`외 ${items.length-3}학급 더 보기 ${ico('chev')} (전체 ${items.length}학급)`;
  }
  apply();
}
/* 운영 화면 맨 위: 학교 담당자·강사·접속 신청 화면 바로 열기 */
/* 사업별 공지 주소 복사: 주강사 신청 · 보조강사 신청 · 학교 접속 신청 (총괄관리자는 모든 사업, 사업 관리자는 자기 사업) */
/* 화면 코드 버전: App.html의 APP_VER와 같아야 함(다르면 운영 화면 오른쪽 위에 「Lib 예전 버전」 표시) */
const LIB_VER = '11.564';
/* 바로가기 묶음(신청 화면 · 담당자 화면 · 타대학 · 알아 두기): 위쪽 「신청 주소 · 미리보기」 창(qnPop)과 머리가 없는 화면의 띠(adminQuickNav)가 같이 씀 */
function qnParts(){
  const live=typeof persist==='function', base=S.webAppUrl||'', u=S.ui, bk=curBiz();
  const pub=kind=>{ if(!base) return ''; const bq=bk!=='anchor'?'b='+bk:''; return kind==='t'?base+'?r=teacher'+(bq?'&'+bq:''):kind==='a'?base+'?r=asst'+(bq?'&'+bq:''):base+'?join=1'+(bq?'&'+bq:''); };
  const pair=(label,url,title,demoAct,demoV)=>{
    if(!live) return `<span class="ql"><button class="ql-o" data-act="${demoAct}" data-v="${esc(demoV||'')}">${label}</button></span>`;
    if(!url) return `<span class="ql off" title="웹앱 주소가 정해지면 열 수 있습니다"><span class="ql-o">${label}</span></span>`;
    return `<span class="ql"><a class="ql-o" href="${esc(url)}" target="_blank" rel="noopener" title="${esc(title)}">${label} ${ico('ext')}</a><button class="ql-c" data-act="copytext" data-t="${esc(url)}" title="주소 복사: ${esc(url)}" aria-label="${esc(label)} 주소 복사">복사</button></span>`; };
  const schools=[...new Set(myRows().map(r=>r.school))].sort((a,b)=>a.localeCompare(b,'ko'));
  const sel=schools.includes(u.qnSchool)?u.qnSchool:schools[0]||'';
  const sLink=((S.schoolLinks||[]).find(x=>x.school===sel)||{}).link||'';
  const sW=scopeOut()?'기관':'학교';
  const showU=curBiz()==='anchor'&&!S.adminOrg;
  const orgs=showU?[...new Set([...ORGS.filter(o=>o!==MY_ORG),...activeOrgs().filter(o=>o!==MY_ORG),...(S.univLinks||[]).map(x=>x.org),...S.rows.filter(r=>r.ext).map(r=>r.extOrg)])].filter(o=>o&&o!=='미지정'&&o!==MY_ORG).sort((x,y)=>tOrgIdx(x)-tOrgIdx(y)):[];
  const uo=orgs.includes(u.qnUniv)?u.qnUniv:(orgs.find(o=>S.rows.some(r=>r.ext&&r.extOrg===o))||orgs[0]||'');
  const uLink=((S.univLinks||[]).find(x=>x.org===uo)||{}).link||'';
  const apply=pair('주강사 신청',pub('t'),'선발 강사 명단에 있는 강사만 로그인','role','teacher')+pair('보조강사 신청',pub('a'),'명단에 없어도 가입 후 신청','role','teacher')+(flowFix()?'':pair(sW+' 접속 신청',pub('j'),'기관 담당자에게 안내하는 대표 주소 (신청 · 승인 후 다시 들어오기)','role','join'));
  const sch=schools.length?`<select id="qn-school" class="qn-sel" aria-label="${sW} 선택">${schools.map(x=>`<option value="${esc(x)}" ${x===sel?'selected':''}>${esc(shortSch(x))}</option>`).join('')}</select>${live?`<span class="ql"><button class="ql-o" data-act="schprev" title="고른 ${sW} 담당자에게 보이는 화면을 새 탭으로 엽니다 · 미리보기라 입력·제출해도 저장되지 않음">${sW} 화면 미리보기 ${ico('ext')}</button>${sLink?`<button class="ql-c" data-act="copytext" data-t="${esc(sLink)}" title="담당자 전용 링크 복사: ${esc(sLink)}">링크 복사</button>`:''}</span>`:`<span class="ql"><button class="ql-o" data-act="qn-school-go">${sW} 화면</button></span>`}`:`<span class="small muted">${sW} 없음</span>`;
  const uni=orgs.length?`<select id="qn-univ" class="qn-sel" aria-label="대학 선택">${orgs.map(o=>`<option value="${esc(o)}" ${o===uo?'selected':''}>${esc(orgShort(o))}</option>`).join('')}</select>${live?(uLink?pair('대학 화면',uLink,orgShort(uo)+' 희망 강사 선택 화면(고르면 실제로 저장되니 보기만 하세요)'):`<button class="btn sm" data-act="univlink" data-o="${esc(uo)}" title="${esc(orgShort(uo))} 화면 링크가 아직 없습니다">링크 생성</button>`):`<span class="ql"><button class="ql-o" data-act="univview" data-o="${esc(uo)}">대학 화면</button></span>`}${!S.adminOrg?`<span class="ql"><button class="ql-o" data-act="orgprev" data-o="${esc(uo)}" title="${esc(orgShort(uo))} 운영 관리자 계정으로 들어갔을 때의 화면 (저장되지 않음)">관리자 화면 미리보기</button></span>`:''}`:'';
  const tips=['이름 옆 새 창 아이콘 = 새 탭으로 열기, 「복사」 = 공지·문자에 붙일 주소 복사',...(bizListC().length>1?['신청 화면 주소는 위에서 고른 사업 것(다른 사업 주소는 사업을 바꾸면 나옴)']:[]),'주강사 신청: 선발 강사 명단에 있는 강사만 로그인 · 보조강사 신청: 가입 후 신청',sW+' 화면 미리보기: 담당자에게 보이는 화면을 새 탭으로(승인 전 '+sW+'도 가능 · 저장·제출 안 됨 · 1시간 동안 열림)','대학 화면: 그대로 열어 봄(고르면 실제 저장)',...(orgs.length?['대학 링크 새로 생성은 「기준정보 → 타대학 수업」']:[])];
  return { apply, sch, uni, tips };
}
/* 위쪽 「신청 주소 · 미리보기」 창: 「사업 · 시기」 창처럼 단추 아래에 열림, 줄 = 이름 | 단추들 */
function qnPop(){ const q=qnParts();
  return `<div class="actx-m qnm" role="dialog" aria-label="신청 주소 · 미리보기">
   <div class="qnr"><span class="qnr-l">신청 화면</span><div class="qnr-c">${q.apply}</div></div>
   ${flowFix()?'':`<div class="qnr"><span class="qnr-l">담당자 화면</span><div class="qnr-c">${q.sch}</div></div>`}
   ${q.uni?`<div class="qnr"><span class="qnr-l">타대학</span><div class="qnr-c">${q.uni}</div></div>`:''}
   <span class="qnq">${qt(q.tips,'r')}</span></div>`; }
/* 머리(#admCtx)가 없는 화면에서만 본문 위 띠로 보임 */
function adminQuickNav(){
  if(document.getElementById('admCtx')) return '';
  if(!S.ui.qnOpen) return `<div class="qnav qnav2" role="navigation" aria-label="바로가기"><button class="btn sm" data-act="qnopen">링크 · 미리보기 ${ico('chev')}</button><span class="small muted">주강사·보조강사 신청 주소 · 접속 신청 주소 · 학교·대학 담당자 화면 미리보기</span></div>`;
  const q=qnParts();
  return `<div class="qnav qnav2" role="navigation" aria-label="바로가기">
   <span class="qnav-g"><span class="qnav-l">신청 화면</span>${q.apply}</span>
   <span class="qnav-sep" aria-hidden="true"></span>
   ${flowFix()&&!q.uni?'':`<span class="qnav-g"><span class="qnav-l">담당자 화면</span>${flowFix()?'':q.sch}${q.uni?`<span class="small muted" style="margin-left:6px">타대학</span>${q.uni}`:''}</span>`}
   <button class="btn sm ghost" data-act="qnopen" style="margin-left:auto">접기</button>
   ${qt(q.tips,'r')}
  </div>`;
}
