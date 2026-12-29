/* ===== 공통 화면 틀 부품 =====
   pageHead(설명, 제목, 오른쪽 html, 가운데 html) · subNav(묶음, 현재, 동작, 이름, 표시) · roleSeg(묶음, [[값,이름,수]], 현재) · stageBar(묶음, [{k,t,g,n,u,st}], 현재)
   stageCard({title,desc,badge,tone,acts,body}) · stageDone(다음 단계 이름, 묶음, 다음 값)
   st: 'now'(할 일) · 'done'(완료) · ''(보기) — 단계 탭이 곧 현황판. 단계를 고르면 그 단계의 실행 버튼과 목록만 보임 */
const stgCur = (g,defs) => { const v=(S.ui.stg||{})[g]; return defs.some(d=>d.k===v)?v:((defs.find(d=>d.st==='now')||defs[0]).k); };
/* 제목 줄(11.395): 제목 옆에 작은 설명(시기 글자는 머리줄 「사업 · 시기」와 겹쳐 뺌) · 가운데 묶음 단추(mid) · 오른쪽 html */
const pageHead = (sea,title,right,mid) => `<div class="ph"><div class="ph-t"><h1>${esc(title)}</h1>${sea?`<span class="ph-sea">${esc(sea)}</span>`:''}</div>${mid||''}<div class="ph-r">${right||''}</div></div>`;
/* 화면 안 메뉴(11.395, 왼쪽 안쪽 메뉴 대신): G=[[묶음,[[키,이름],…]],…]
   항목이 8개 이하면 밑줄 탭 한 줄. 더 많으면 제목 줄에 묶음 단추(누르면 그 묶음 첫 항목) + 밑줄 탭에는 고른 묶음 항목만
   bd(키) = 항목 옆 표시 html(할 일 등). 묶음 단추에는 다른 묶음에 할 일이 있을 때 빨간 점 */
function subNav(G,cur,act,label,bd){ const all=G.flatMap(g=>g[1]), flat=all.length<=8, cg=G.find(g=>g[1].some(x=>x[0]===cur))||G[0], B=bd||(()=>'');
  const it=([k,l])=>`<button type="button" class="${k===cur?'on':''}" aria-current="${k===cur?'page':'false'}" data-act="${act}" data-v="${esc(k)}">${esc(l)}${B(k)}</button>`;
  const grp=flat?'':`<div class="ph-g" role="group" aria-label="${esc(label)} 묶음">${G.map(g=>{ const on=g===cg, todo=!on&&g[1].some(x=>B(x[0]));
    return `<button type="button" class="${on?'on':''}" aria-current="${on?'true':'false'}" data-act="${act}" data-v="${esc(g[1][0][0])}">${esc(g[0])}${todo?'<span class="ph-gdot" aria-hidden="true"></span><span class="sr-only"> · 할 일 있음</span>':''}</button>`; }).join('')}</div>`;
  return {grp, nav:`<nav class="stn" aria-label="${esc(label)}">${(flat?all:cg[1]).map(it).join('')}</nav>`}; }
const roleSeg = (g,opts,cur) => `<div class="rseg" role="tablist" aria-label="보기 전환">${opts.map(([k,l,n])=>`<button class="${cur===k?'on':''}" data-act="rolesw" data-g="${g}" data-v="${k}" role="tab" aria-selected="${cur===k}">${esc(l)}${n!=null&&n!==''?` <em>${esc(String(n))}</em>`:''}</button>`).join('')}</div>`;
/* 단계 막대 틀(11.426): 묶음(보기 · 학교 · 검토 …)째 감싸 좁아지면 묶음째 다음 줄로, 휴대폰은 한 줄 가로 넘김. G=[{l:묶음 이름, items:[단추 html]}] */
const stgWrap = (G, attrs) => `<div class="stgw"><div class="stg" ${attrs}>${G.map(g=>`<div class="stg-grp" style="--n:${g.items.length}">${g.l?`<span class="stg-gl" aria-hidden="true">${esc(g.l)}</span>`:''}<div class="stg-row">${g.items.join('')}</div></div>`).join('')}</div></div>`;
/* 가로로 넘기는 단계 막대에서 고른 단계가 안 보이면 보이게(다시 그린 뒤) */
function stgShowOn(root){ (root||document).querySelectorAll('.stg').forEach(s=>{ if(s.scrollWidth<=s.clientWidth+1) return; const b=s.querySelector('.stg-b.on'); if(!b) return;
  const l=b.offsetLeft-s.offsetLeft, r=l+b.offsetWidth; if(l<s.scrollLeft) s.scrollLeft=Math.max(0,l-8); else if(r>s.scrollLeft+s.clientWidth) s.scrollLeft=r-s.clientWidth+32; }); }
function stageBar(g,defs,cur){ let no=0; const gl=d=>d.g||(d.k==='all'?'보기':''), G=[];
  const stl=d=>d.k==='all'?['보기','']:d.st==='done'?['완료','done']:d.st==='now'?[`할 일 ${d.n}`,'now']:[d.n?`${d.n}${d.u||''}`:'대기',''];
  defs.forEach(d=>{ const done=d.st==='done', all=d.k==='all'; if(!all) no++; const [sl,sc]=stl(d);
    const h=`<button class="stg-b ${d.k===cur?'on':''} ${done?'done':''} ${d.st==='now'?'now':''}" data-act="stgsw" data-g="${g}" data-v="${d.k}" role="tab" aria-selected="${d.k===cur}" title="${esc(d.t)}"><span class="stg-t"><span class="stg-d" aria-hidden="true">${done?ico('check'):all?'≡':no}</span><span class="stg-tt">${esc(d.t)}</span></span><span class="stg-n">${esc(String(d.n))}<small>${esc(d.u||'')}</small></span><span class="stg-s ${sc}">${esc(sl)}</span></button>`;
    const l=gl(d), L=G[G.length-1]; if(L&&L.l===l) L.items.push(h); else G.push({l,items:[h]}); });
  return stgWrap(G,'role="tablist" aria-label="진행 단계"'); }
const stageCard = o => `<section class="scard"><div class="scard-h"><div style="min-width:0;flex:1"><h2>${esc(o.title)}${o.badge?`<span class="sbadge ${o.tone||''}">${esc(o.badge)}</span>`:''}</h2>${o.desc?`<div class="scard-d" tabindex="0" title="${esc(String(o.desc).replace(/<[^>]+>/g,''))}">${o.desc}</div>`:''}</div>${o.acts?`<div class="scard-a">${o.acts}</div>`:''}</div><div class="scard-b">${o.body||''}</div></section>`;
const stageDone = (nextT,g,nextK) => `<div class="sempty"><div class="sempty-i">${ico('check')}</div><div style="font-size:16px;font-weight:800;margin-top:12px">이 단계는 모두 끝났습니다</div>${nextK?`<button class="btn" style="margin-top:14px" data-act="stgsw" data-g="${g}" data-v="${nextK}">다음 단계: ${esc(nextT)} →</button>`:''}</div>`;
const stageBadge = d => d.st==='done'?['완료','done']:d.k==='all'?[`${d.n}${d.u||''}`,'']:d.st==='now'?[`${d.n}${d.u||''} 남음`,'now']:[`${d.n}${d.u||''}`,''];
/* 단계 탭 · 역할 전환 · 하위 탭 동작 (모든 탭 공통). 단계를 바꾸면 화면 맨 위로 */
function frameAct(a,el){ const U=S.ui;
  switch(a){
    case 'stgsw': if(el.dataset.g==='board'){ U.st=el.dataset.v==='all'?'':el.dataset.v; return true; } U.stg={...(U.stg||{}),[el.dataset.g]:el.dataset.v}; U.afAsk=false; U.spAsk=false; U.smsTpl=false; return true;
    case 'rolesw': U.rsw={...(U.rsw||{}),[el.dataset.g]:el.dataset.v}; U.smsTpl=false; return true;
    case 'tstab': U.tsTab=el.dataset.v; U.smsTpl=false; return true;
    case 'ackgo': U.rsw={...(U.rsw||{}),match:el.dataset.k==='asst'?'asst':'main'}; U.stg={...(U.stg||{}),['match_'+(el.dataset.k==='asst'?'asst':'main')]:'teacher'}; U.tsTab='placed'; window.scrollTo({top:0}); return true;
    case 'nsgo': U.rsw={...(U.rsw||{}),match:el.dataset.k==='asst'?'asst':'main'}; U.stg={...(U.stg||{}),['match_'+(el.dataset.k==='asst'?'asst':'main')]:'teacher'}; U.tsTab='none'; window.scrollTo({top:0}); return true;
  } }
const stageNext = (defs,k) => { const i=defs.findIndex(d=>d.k===k); return defs.slice(i+1).find(d=>d.st!=='done')||null; };
/* 강사별 배치 현황: 이 사업 학급(학교 · 학교밖) + 다른 사업 학급(서버가 겹침 점검용으로 받아 온 것, 최대 2분 늦음)을 한 표에 */
function ldItems(){ const cb=curBiz(), M=new Map(), add=(tid,o)=>{ if(!tid) return; if(!M.has(tid)) M.set(tid,[]); M.get(tid).push(o); };
  S.rows.forEach(r=>{ if(r.status==='cancel'||r.ext) return; const o={r,biz:cb,bizName:bizName(),out:isOut(r),prog:(prog(r.prog)||{}).name||'',me:true};
    if(r.inst) add(r.inst,{...o,role:'주강사'}); if(r.asst&&!r.asstPend) add(r.asst,{...o,role:'보조강사'}); });
  (S.extBusy||[]).forEach(x=>{ const o={r:x,biz:x.biz||'',bizName:x.bizName||bizOf(x.biz).name||'다른 사업',out:!!x.out,prog:x.prog||'',me:false};
    if(x.inst) add(x.inst,{...o,role:'주강사'}); if(x.asst) add(x.asst,{...o,role:'보조강사'}); });
  return M; }
function ldClash(L){ const n=new Map(), put=(a,b)=>{ if(!n.has(a)) n.set(a,[]); n.get(a).push(b); }; const fin=o=>o.role==='보조강사'||o.r.status==='final'; for(let a=0;a<L.length;a++) for(let b=a+1;b<L.length;b++){ const x=L[a].r, y=L[b].r; if(!fin(L[a])||!fin(L[b])||sameBun(x,y)||x.ts==null||y.ts==null||!(x.ts<y.te&&y.ts<x.te)) continue; const dx=new Set(classDays(x)); if(classDays(y).some(d=>dx.has(d))){ put(a,b); put(b,a); } } return n; }
/* 신청 겹침: 강사가 신청 중인 학급(주강사 · 보조강사)과 그 강사의 배치 완료 학급(이 사업 + 다른 사업)이 같은 날 같은 시간에 겹치는지 */
const ldNm = r => r.masked?'':`${esc(shortSch(r.school))} ${esc(r.ext2?(r.room||''):clsName(r))}`;
function ldFinOf(tid){ const L=[], cb=curBiz(), bn=bizName();
  S.rows.forEach(r=>{ if(r.ext||r.status==='cancel') return; if(r.inst===tid&&r.status==='final') L.push({r,biz:cb,bizName:bn,role:'주강사'}); else if(r.asst===tid&&!r.asstPend) L.push({r,biz:cb,bizName:bn,role:'보조강사'}); });
  (S.extBusy||[]).forEach(x=>{ if(x.status==='cancel') return; const biz=x.biz||'', n=x.bizName||bizOf(x.biz).name||'다른 사업';
    if(x.inst===tid&&x.status==='final') L.push({r:x,biz,bizName:n,role:'주강사'}); else if(x.asst===tid) L.push({r:x,biz,bizName:n,role:'보조강사'}); });
  return L; }
function ldAppOf(tid){ const L=[];
  S.rows.forEach(r=>{ if(r.ext||r.status==='cancel') return;
    if(r.status!=='final'&&(!r.inst||r.inst===tid)&&(r.apps||[]).some(a=>a.tid===tid)) L.push({r,role:'주강사 신청',asst:false});
    if(r.inst!==tid&&!(r.asst&&!r.asstPend)&&!(r.asst&&r.asst!==tid)&&asApps(r).some(a=>a.tid===tid)) L.push({r,role:'보조강사 신청',asst:true}); });
  return L; }
function ldHits(tid){ const F=ldFinOf(tid), out=[]; if(!F.length) return out;
  ldAppOf(tid).forEach(c=>{ if(c.r.ts==null) return; const D=new Set(c.asst?aDaysOf(c.r):classDays(c.r));
    F.forEach(x=>{ if(x.r===c.r||sameBun(x.r,c.r)||x.r.ts==null||!(x.r.ts<c.r.te&&c.r.ts<x.r.te)) return; const ov=daysOfFor(x.r,tid).filter(d=>D.has(d)).sort(); if(ov.length) out.push({c,x,n:ov.length,first:ov[0]}); }); });
  return out; }
function ldHitBar(H){ const all=[]; H.forEach((L,tid)=>L.forEach(h=>all.push({tid,h}))); if(!all.length) return '';
  const T=t=>instName(t), tm=r=>`${daysTxt(r.days||[])} ${r.ts!=null?hm(r.ts):''}`;
  all.sort((a,b)=>T(a.tid).localeCompare(T(b.tid),'ko')||String(a.h.first).localeCompare(String(b.h.first)));
  return `<details class="instfold ldcl" data-uiopen="ldClOpen" ${S.ui.ldClOpen?'open':''}><summary><span class="ldcl-n">일정 겹침 ${all.length}건</span> <span class="small muted">강사 ${H.size}명 · 신청 중인 수업과 배치 완료 수업(다른 사업 포함, 주강사 · 보조강사 모두) 비교</span> <span class="instfold-t small"></span></summary>
   <div class="ldcl-list">${all.map(({tid,h})=>`<div class="ldcl-ln click" data-act="ldgo" data-t="${tid}"><b class="ldcl-t">${esc(T(tid))}</b><span class="chip">${h.c.role}</span><span>${ldNm(h.c.r)} <span class="mono small">${tm(h.c.r)}</span></span><span class="muted">↔</span><span class="chip bzchip ${bzCls(h.x.biz)}">${esc(h.x.r.masked?'다른 일정':bizShort(h.x.biz))}</span><span>${ldNm(h.x.r)}${h.x.role==='보조강사'?' <span class="chip">보조강사</span>':''} <span class="mono small">${tm(h.x.r)}</span></span><span class="ldcl-d">${h.n}일 · ${md(h.first)}부터</span></div>`).join('')}</div></details>`; }
/* 수업 서류 체크: 배치 확정 학급 × 대상 서류(학기 중 4가지 · 방학 중 만족도) */
function cdPanel(fin){ const u=S.ui, f=u.cdF||'due', q=String(u.cdQ||'').trim(), all=fin.filter(r=>r.inst), RS=cdrAny(all);   /* RS: 활동 결과표 열(171) */
  if(RS) cdrLoad();
  const L=all.filter(r=>f==='all'||(f==='due'?cdDue(r):f==='miss'?cdDue(r)&&cdMiss(r).length:!cdDue(r))).filter(r=>!q||[r.school,clsName(r),instName(r.inst),(prog(r.prog)||{}).name].join(' ').includes(q)).sort((a,b)=>String(a.end).localeCompare(String(b.end))||a.school.localeCompare(b.school,'ko'));
  const cnt=k=>all.filter(r=>k==='all'||(k==='due'?cdDue(r):k==='miss'?cdDue(r)&&cdMiss(r).length:!cdDue(r))).length;
  return `<div class="panel stack" style="gap:8px">
   <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">${[['due','수업 끝남'],['miss','미제출 있음'],['ing','진행 중 · 예정'],['all','전체']].map(([k,l])=>`<button class="fchip ${f===k?'on':''}" data-act="cdf" data-v="${k}">${l} <em>${cnt(k)}</em></button>`).join('')}<input id="cd-q" class="fq" style="max-width:240px" placeholder="학교·강사·프로그램 찾기" value="${esc(u.cdQ||'')}">${qt(['학기 중 학급: 사전 검사 · 사후 검사 · 만족도 검사 · 강사 CQI 보고서','방학 중 학급: 만족도 검사','수업이 끝난 학급만 미제출로 셈 (끝나기 전에는 감점 없음)','활동 결과표: 강사가 내려받으면 저절로 제출 (필수 사업만 미제출로 셈)','미제출 1건 = 강사 평가 서류 제출 −1점'])}</div>
   ${RS?cdrSum(all):''}
   ${L.length?`<div class="tw" style="max-height:560px;overflow:auto"><table class="noenh"><thead><tr><th>학교 · 학급</th><th>주강사</th><th>구분</th><th>수업 기간</th>${CDOCS.map(([,l])=>`<th class="nowrap">${l}</th>`).join('')}${RS?'<th class="nowrap">활동 결과표</th>':''}<th>제출</th></tr></thead><tbody>${L.map(r=>{ const need=cdNeed(r), D=r.cdocs||{}, rq=RS&&raModeOf(rowBiz(r))==='req'&&cdrOn(r), rOk=rq&&cdrSt(r).k==='ok', tot=need.length+(rq?1:0), got=need.filter(k=>D[k]).length+(rOk?1:0), due=cdDue(r);   /* 필수 사업은 결과표도 제출 수에 셈 */
     return `<tr><td><b>${esc(shortSch(r.school))}</b> ${esc(clsName(r))}<div class="small muted">${esc((prog(r.prog)||{}).name||'')}</div></td><td class="nowrap">${esc(instName(r.inst))}</td><td class="nowrap">${rowVac(r)?'방학 중':'학기 중'}</td><td class="nowrap mono small">${md(r.start)}~${md(r.end)}${due?'':'<div class="muted">진행 중</div>'}</td>${CDOCS.map(([k,l])=>need.includes(k)?`<td><label class="row" style="gap:4px;margin:0"><input type="checkbox" data-act="cdtog" data-id="${r.id}" data-k="${k}" ${D[k]?'checked':''} aria-label="${esc(l)} 제출">${D[k]?`<span class="small muted">${esc(md(D[k]))}</span>`:''}</label></td>`:'<td class="muted">-</td>').join('')}${RS?cdrCell(r):''}<td class="nowrap"><span class="${got===tot?'lv-ok':due?'lv-crit':'muted'}">${got}/${tot}</span>${need.filter(k=>!D[k]).length&&need.length>1?` <button class="lnk small" data-act="cdall" data-id="${r.id}">모두 제출</button>`:''}</td></tr>`; }).join('')}</tbody></table></div>`:'<div class="muted small">조건에 맞는 학급이 없습니다.</div>'}</div>`; }
/* 강사 안내(배치 안내 문자) 받는 사람 목록 */
function instSmsBody(kind){ const k=kind==='asst'?'asst':'main', kk=k==='asst'?'asst':undefined, L=instSmsList(kk), key=x=>`inst:${k}:${x.t.id}`, u=S.ui, f=((u.isF||{})[k])||'', q=String(u.isQ||'').replace(/\s/g,'');
  const st=x=>{ if(!isDone(kk,x)) return 'due'; const a=ackX(x).k; return a==='ok'?'ok':a==='no'?'no':'wait'; }, re=f==='wait'||f==='call';
  const onRe=x=>{ const v=(u.isSel||{})[k+':'+x.t.id]; return v!=null?v:true; }, on=x=>re?onRe(x):isOn(kk,x);
  /* 보기: 강사별(t) · 기관별(s, 학교마다 묶음). 선택 · 상태 칩 · 검색은 함께 씀 */
  const vw=u.isV==='s'?'s':'t', nmQ=x=>!q||x.t.name.replace(/\s/g,'').includes(q), schQ=r=>!!q&&String(r.school||'').replace(/\s/g,'').includes(q);
  const sh=L.filter(x=>(!f||(f==='call'?ackX(x).k==='call':st(x)===f))&&(nmQ(x)||(vw==='s'&&x.items.some(({r})=>schQ(r)))));
  const P=re?L.filter(x=>st(x)==='wait'&&onRe(x)):L.filter(x=>isOn(kk,x)), pn=P.filter(x=>mobileOf(x.t.phone)).length, cnt=v=>L.filter(x=>v==='call'?ackX(x).k==='call':!v||st(x)===v).length;
  const how=ntHow([['sms','문자']],'sms',null);
  const bar=re?ntBar(how,ntEditBtn('ackreed',u.ackReEd===k,'재안내 문구 수정',`data-k="${k}"`),`<button class="btn sm" data-act="ackrexlsel" data-k="${k}" ${P.length?'':'disabled'}>재안내 문자 엑셀 (${P.length}명)</button>`,ntPri(smsBrBtn('ackresmssel',pn,`선택 ${pn}명 재안내 문자 보내기`,`data-k="${k}"`)))
    :ntBar(how,ntEditBtn('smstpl',u.smsTpl===k,'문구 수정',`data-k="${k}"`),sfBtn(k==='asst'?'asstsms':'instsms',P.length,pn),ntPri(smsBrBtn('smsinst',pn,`선택 ${pn}명 문자 보내기`,`data-k="${k==='asst'?'asst':''}"`)));
  const editor=re?(u.ackReEd===k?ackReEditor(k):''):(u.smsTpl===k?smsTplPanel():'');
  const chips=ntChip('isf',`data-k="${k}" data-v=""`,!f,'전체',L.length)+ntChip('isf',`data-k="${k}" data-v="due"`,f==='due','안내 전',cnt('due'))+ntChip('isf',`data-k="${k}" data-v="wait"`,f==='wait','확인 대기',cnt('wait'))+ntChip('isf',`data-k="${k}" data-v="ok"`,f==='ok','확인함',cnt('ok'))+(cnt('no')?ntChip('isf',`data-k="${k}" data-v="no"`,f==='no','일정 불가',cnt('no'),'bad'):'')+(cnt('call')?ntChip('isf',`data-k="${k}" data-v="call"`,f==='call','전화 필요',cnt('call'),'bad'):'');
  const sel=ntSel(P.length,'명',`<button class="lnk" data-act="issel" data-k="${k}" data-v="un">${re?'확인 대기 모두':'안내할 사람만'}</button><button class="lnk" data-act="issel" data-k="${k}" data-v="all">모두</button><button class="lnk" data-act="issel" data-k="${k}" data-v="none">해제</button>`);
  const allOn=sh.length&&sh.every(on);
  const vt=`<div class="seg isv" role="tablist" aria-label="보기"><button class="${vw==='t'?'on':''}" data-act="isv" data-v="t" role="tab" aria-selected="${vw==='t'}">강사별</button><button class="${vw==='s'?'on':''}" data-act="isv" data-v="s" role="tab" aria-selected="${vw==='s'}">기관별</button></div>`;
  const rowH=(x,its)=>{ const s0=smsSentOf(key(x))||ackSentLab(x), o=on(x); return `<tr class="${o?'':'muted'}"><td><input type="checkbox" data-act="isone" data-k="${k}" data-v="${esc(x.t.id)}" ${o?'checked':''} aria-label="${esc(x.t.name)} 받는 사람"></td><td class="nowrap"><b>${esc(x.t.name)}</b></td><td class="mono small">${esc(mobileOf(x.t.phone)||'없음')}</td><td class="small">${its.map(({r,role})=>`${vw==='s'?'':esc(shortSch(r.school))+' '}${esc(clsName(r))}${vw==='s'&&role?` (${esc(role)})`:''}`).join(', ')}</td><td class="small">${s0?`<span class="lv-ok">보냄 ${esc(s0)}</span>`:isAnswered(x)?'<span class="muted">보낼 필요 없음</span>':'<span class="lv-crit">안내 전</span>'}</td><td class="small">${ackCell(x,k)}</td></tr>`; };
  let bodyH='';
  if(vw==='s'){ const G=new Map(); sh.forEach(x=>x.items.forEach(it=>{ const sc=it.r.school; if(q&&!nmQ(x)&&!schQ(it.r)) return; if(!G.has(sc)) G.set(sc,new Map()); const m=G.get(sc); if(!m.has(x.t.id)) m.set(x.t.id,{x,its:[]}); m.get(x.t.id).its.push(it); }));
    bodyH=[...G.entries()].sort((a,b)=>shortSch(a[0]).localeCompare(shortSch(b[0]),'ko')).map(([sc,m])=>{ const E=[...m.values()], n=E.length, ok=E.filter(e=>st(e.x)==='ok').length, wt=E.filter(e=>st(e.x)==='wait').length, du=E.filter(e=>st(e.x)==='due').length, ga=E.every(e=>on(e.x));
      return `<tr class="isgh"><td><input type="checkbox" data-act="isgrp" data-k="${k}" data-v="${esc(sc)}" ${ga?'checked':''} aria-label="${esc(shortSch(sc))} 강사 모두 선택"></td><td colspan="5"><b>${esc(shortSch(sc))}</b> <span class="small muted">강사 ${n}명 · 확인 ${ok}/${n}</span>${wt?` <span class="small lv-warn">확인 대기 ${wt}</span>`:''}${du?` <span class="small lv-crit">안내 전 ${du}</span>`:''}</td></tr>`+E.map(e=>rowH(e.x,e.its)).join(''); }).join(''); }
  else bodyH=sh.map(x=>rowH(x,x.items)).join('');
  return `<div class="stack" style="gap:10px">${bar}${ntEd(editor)}${ntFl(vt+chips,ntQ('is-q',u.isQ,vw==='s'?'학교 · 강사 찾기':'강사 찾기'),sel)}
   ${L.length?`<div class="tw" style="max-height:440px;overflow:auto"><table><thead><tr><th style="width:30px"><input type="checkbox" data-act="isshown" data-k="${k}" data-v="${allOn?'none':'all'}" ${allOn?'checked':''} aria-label="보이는 강사 모두 선택" title="보이는 강사 모두 선택 · 해제"></th><th>강사</th><th>휴대폰</th><th>배치 학급</th><th>안내</th><th>강사 확인</th></tr></thead><tbody>${sh.length?'':`<tr><td colspan="6" class="muted small">이 조건에 맞는 강사가 없습니다.</td></tr>`}${bodyH}</tbody></table></div>`:`<div class="muted small">${k==='asst'?'확정된 보조강사가 아직 없습니다.':'배치 확정된 강사가 아직 없습니다.'}</div>`}</div>`; }
/* 강사 단톡방 안내 문구: 열려 있거나 예정된 신청 기간 · 시기 · 주/보조 구분 · 모집 학급 · 신청 링크를 넣은 공지 글. 복사하거나 .txt로 다운로드 */
function gcInfo(role){ const A=role==='asst', w=A?(S.asstWin||{}):awObj(), st=A?asstState().st:winSt(w).st;
  const rec=A?matchRows().filter(r=>r.aOpen&&!fa(r)&&r.status!=='cancel'):matchRows().filter(r=>r.status==='recruit'&&!r.inst);
  const pre=A?[]:myRows().filter(r=>typeof toOpen==='function'&&toOpen(r));
  const base=S.webAppUrl||'', bq=curBiz()!=='anchor'?'&b='+curBiz():'', link=base?base+(A?'?r=asst':'?r=teacher')+bq:'';
  return {A,w,st,rec,pre,link}; }
function gcText(role){ const {A,w,st,rec,pre,link}=gcInfo(role), O=S.ops||{}, kind=A?'보조강사':'주강사', L=rec.length?rec:pre;
  const per=st==='none'?'별도 마감 없이 신청 받는 중':st==='unset'?'(신청 기간 미정)':`${awTxt(w.from)||'지금'} ~ ${awTxt(w.to)||'별도 안내 시까지'}${st==='before'?' (예정)':st==='closed'?' (마감)':''}`;
  const by={}; L.forEach(r=>{ const k=shortSch(r.school); by[k]=(by[k]||0)+1; });
  const sch=Object.entries(by).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ko')).map(([k,n])=>`${k} ${n}`).join(', ');
  const out=[`[충남 1권역 앵커늘봄] ${season().name} ${kind} 배치 신청 안내${w.round?` (${w.round})`:''}`,'',
   '안녕하세요, 강사님들.',`${season().name} 앵커늘봄 프로그램 ${kind} 배치 신청을 ${st==='before'?'아래 기간에 받습니다':'받고 있습니다'}.`,'',
   `■ 구분: ${kind}`,`■ 신청 기간: ${per}`,
   L.length?`■ 모집 학급: ${L.length}학급${Object.keys(by).length?` (학교 ${Object.keys(by).length}곳)`:''}${!rec.length&&pre.length?' · 공개 예정':''}`:'■ 모집 학급: 신청 링크에서 확인', sch?`  - ${sch}`:'','',
   `■ 신청 방법: 아래 ${kind} 신청 링크에 접속해 ${A?'로그인(처음이면 가입)':'로그인'}한 뒤 원하는 수업을 신청해 주세요.`, link||'(신청 링크: 웹앱 주소가 정해지면 들어갑니다)','',
   A?'※ 보조강사는 배치 확정된 학급의 수업일에 함께 참여합니다. 주강사 수업과 시간이 겹치면 신청할 수 없습니다.':'※ 시간이 겹치는 수업은 함께 신청할 수 없습니다. 배치 결과는 확정 후 문자로 안내드립니다.',
   askLine()];
  return bizWords(out.join('\n').replace(/\n{3,}/g,'\n\n').trim()); }
function gcPanel(role){ const u=S.ui, k=role==='asst'?'asst':'main', on=(u.gcOpen||{})[k];
  const {st,link}=gcInfo(k);
  if(!on) return `<div class="row" style="gap:6px;margin:4px 0"><button class="btn sm" data-act="gcopen" data-k="${k}">단톡방 안내 문구</button></div>`;
  const d=(u.gcDraft||{})[k]!=null?u.gcDraft[k]:gcText(k);
  return `<div class="panel stack" style="gap:8px;margin:6px 0"><div class="row between"><h3>${k==='asst'?'보조강사':'주강사'} 단톡방 안내 문구</h3><button class="btn sm" data-act="gcopen" data-k="${k}">닫기</button></div>
   ${st==='unset'?'<div class="notice warn">보조강사 신청 기간이 정해지지 않았습니다. 기간을 먼저 정하면 문구에 들어갑니다.</div>':st==='closed'?'<div class="notice warn">신청 기간이 마감된 상태입니다.</div>':''}${link?'':'<div class="notice warn">웹앱 주소가 없어 신청 링크가 빠져 있습니다.</div>'}
   <textarea id="gcbody" data-k="${k}" rows="16" style="width:100%;font-family:inherit">${esc(d)}</textarea>
   <div class="row" style="gap:6px"><button class="btn sm" data-act="gcreset" data-k="${k}" title="지금 기간 · 학급 기준으로 다시 만들기">다시 만들기</button><span style="flex:1"></span><button class="btn sm" data-act="gccopy">복사</button><button class="btn sm pri" data-act="gcdl" data-k="${k}">.txt 다운로드</button></div></div>`; }
function hsPubPanel(){ const L=otherFixRows(); if(!L.length) return ''; const sel=S.ui.hpSel||{}, on=r=>sel[r.id]!==false, by={}; L.forEach(r=>{ const o=orgOfRow(r); (by[o]=by[o]||[]).push(r); }); const n=L.filter(on).length;
  return `<div class="panel inner stack"><div class="row between" style="flex-wrap:wrap;gap:8px"><div><b>타대학 운영 확정 학급</b> <span class="small muted">${L.length}학급 · 강사 미정</span> ${qt(['다른 대학 학급 중 학교 확인을 마쳐 「운영 확정」이고 강사가 정해지지 않은 학급','공개하면 강사 화면에 나오고, 이 「검토 · 매칭」에서 신청 강사를 함께 배치합니다','그 대학이 참여 대학이 아니어도 강사 화면에 나옵니다'])}</div>
    <button class="btn sm pri" data-act="hspub" ${n?'':'disabled'}>선택 ${n}학급 강사 화면에 공개</button></div>
   ${Object.entries(by).map(([o,R])=>`<div class="stack" style="gap:4px"><div class="row small" style="gap:8px"><b>${esc(orgShort(o)||o)}</b> <span class="muted">${R.length}학급</span><button class="lnk" data-act="hpsel" data-o="${esc(o)}" data-v="1">모두</button><button class="lnk" data-act="hpsel" data-o="${esc(o)}" data-v="0">해제</button></div>
    <div class="tw"><table class="small"><tbody>${R.map(r=>`<tr><td style="width:28px"><input type="checkbox" data-act="hpone" data-id="${r.id}" ${on(r)?'checked':''} aria-label="공개"></td><td class="nowrap"><b>${esc(shortSch(r.school))}</b> · ${esc(clsName(r))}</td><td>${esc(prog(r.prog).name)}</td><td class="nowrap">${daysTxt(r.days)} ${r.ts!=null?hm(r.ts)+'~'+hm(r.te):''}</td><td class="nowrap muted">${esc(String(r.start||'').slice(5).replace('-','.'))}~${esc(String(r.end||'').slice(5).replace('-','.'))}</td></tr>`).join('')}</tbody></table></div></div>`).join('')}</div>`; }
/* 사업별 운영 조건 · 비용 · 계약 안내(학교 화면). 범죄경력 조회는 모든 사업 학교 진행(대학은 조회 권한 없음).
   앵커늘봄 · 방학집중형: 강사 계약서 · 경력 조회 · 강사료 학교 진행, 강사 모집 · 배치 · 교구재 준비는 센터 진행.
   소외지역형: 1~2학년 학급 전액 무상(강사 계약 · 강사료 · 교구재 센터), 3~6학년 학급 수익자 부담(강사 계약 · 강사료 학교, 교구재 센터). 혼합학년 기준은 정해지면 추가.
   방학집중형: 3~6학년 대상, 1~2학년은 학급 인원의 50% 미만. 관리자가 「확정 인원」 요청을 보내면 학교가 확정 학생의 학년별 인원(숫자)을 입력. 미충족이면 운영 불가(운영하면 환수 대상) → 제출은 받되 경고하고 운영 기관에 알림 */
const grToday = () => { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const grDays = (a,b) => Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/864e5);
const BIZ_RULE = { vac:{grade:{lo:[1,2],max:50,days:7}} };
const bizRule = () => BIZ_RULE[curBiz()]||{};
const orgFullName = o => { o=String(o||'').trim(); return !o||o==='미지정'?'':/대학교$/.test(o)?o:o.replace(/대학?$/,'')+'대학교'; };
function centerOf(rs){ const b=bizOf(curBiz()), os=[...new Set((rs||[]).map(r=>orgFullName(orgOfRow(r))).filter(Boolean))], o=os[0]||'호서대학교';
  return /호서/.test(o)?`호서대학교${b.center?' '+b.center:''}`:o; }
/* 학교 쪽 항목이 곧 확인 체크(키는 저장값 costAck[사업]과 같음): grade · contract · pay · split · crime */
function costSides(){ const k=curBiz(), O=schIsOut(), g=bizRule().grade, sch=[], uni=['강사 모집 · 배치','교구재 준비'];
  if(g) sch.push({key:'grade',t:'학년 비율 조건',d:`1~2학년이 학급 인원의 ${g.max}% 미만 · 수업 개시 ${g.days}일 전 학년별 인원 입력`});
  if(O) uni.push('강사 계약서 작성','강사료 지급');
  else if(k==='rural'){ sch.push({key:'split',t:'강사 계약서 작성 · 강사료 지급',d:'3~6학년 학급만 · 1~2학년 학급은 전액 무상으로 대학 진행'}); uni.push('1~2학년 학급의 강사 계약서 작성 · 강사료 지급'); }
  else sch.push({key:'contract',t:'강사 계약서 작성'},{key:'pay',t:'강사료 지급'});
  sch.push({key:'crime',t:'성범죄 · 아동학대 경력 조회',d:'모든 사업 공통 · 대학은 조회 권한이 없습니다'});
  return {W:O?'기관':'학교',sch,uni}; }
const costAckOf = c => ((c&&c.costAck)||{})[curBiz()]||{};
const costOk = c => { const a=costAckOf(c); return costSides().sch.every(x=>a[x.key]); };
function costCard(rs,open,step){ const c=contactOf(S.ui.school), a=costAckOf(c), cn=centerOf(rs), g=bizRule().grade, ok=costOk(c), {W,sch,uni}=costSides(), can=open||!ok, n=sch.filter(x=>a[x.key]).length;
  const rule=g?`<div class="notice" style="margin:0"><b>이 사업의 운영 조건</b> · 3~6학년 대상 사업입니다. 1~2학년은 학급 전체 인원의 <b>${g.max}% 미만</b>이어야 하며, 넘으면 운영할 수 없습니다(운영하면 환수 대상).</div>`:'';
  const inner=`${rule}<div class="cc2"><section class="cc2-s cc2-me" aria-labelledby="cc2-me-h"><div class="cc2-h"><h4 id="cc2-me-h">${W}에서 진행</h4><span class="cc2-n${n===sch.length?' on':''}">${n} / ${sch.length} 확인</span></div>
      ${sch.map(x=>`<label class="cc2-i"><input type="checkbox" id="cack-${x.key}" data-cack="${x.key}" ${a[x.key]?'checked':''} ${can?'':'disabled'}><span><b>${esc(x.t)}</b>${x.d?`<small>${esc(x.d)}</small>`:''}</span></label>`).join('')}
      <p class="cc2-f">항목을 읽고 체크해 주세요</p></section>
    <section class="cc2-s cc2-uni" aria-labelledby="cc2-uni-h"><div class="cc2-h"><h4 id="cc2-uni-h">운영 대학이 진행</h4></div><p class="cc2-org">${esc(cn)}</p><ul>${uni.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></section></div>`;
  if(open) return `<div class="panel stack" id="costcard" style="gap:12px"><div class="row between" style="align-items:center"><h3>${step?'<span class="stepno">2</span>':''}운영 조건 · 비용 · 계약 안내 확인 <span class="lv-crit small">*</span></h3>${ok?'<span class="lv-ok small">모두 확인함</span>':`<span class="lv-warn small">${step?'모두 체크해야 다음 단계로 넘어갑니다':'제출 전에 모두 확인해 주세요'}</span>`}</div>${inner}</div>`;
  return `<details class="panel" id="costcard" ${(S.ui.costOpen!=null?S.ui.costOpen:!ok)?'open':''}><summary class="row between" style="cursor:pointer;list-style:none;align-items:center"><span><b style="color:var(--ink,#222)">${W}에서 하실 일</b>${ok?'':' <span class="lv-crit small">확인 필요</span>'} <span class="small muted">· ${esc(sch.map(x=>x.t).join(' · '))}</span></span><span class="small" style="color:#89171A;font-weight:600;white-space:nowrap">운영 조건 · 비용 안내 <span class="cc-arr"></span></span></summary><div class="stack" style="gap:12px;margin-top:10px">${inner}<div class="sdfold"><button class="btn sm" data-act="costfold">접기 ${ico('chev','up')}</button></div></div></details>`; }
/* 방학집중형 학년 비율: 관리자가 「확정 인원」 요청을 보낸 기관만 학교가 학년별 인원 입력. r.sc.gr = {1..6: 숫자}, r.sc.grAt */
/* 인원 이력: 신청(원본 예상 인원) → 제출(기관이 처음 입력) → 확정(운영 직전 재입력) */
const cntNote = r => { const sc=r.sc||{}, f=finOf(r); if(f) return ` <span class="chip ok sm" title="신청 ${esc(String(r.expected??'-'))}명 · 제출 ${esc(String(sc.countSub??sc.count??'-'))}명 · 확정 ${esc(String(sc.count??'-'))}명 · 최종 ${esc(String(f.n))}명${f.multi!=null&&f.multi!==''?` (다문화 ${esc(String(f.multi))})`:''} · ${f.src==='doe'?'도교육청':'출결 사이트'} ${esc(sdMd(f.at))}">최종 ${esc(String(f.n))}</span>`; if(!sc.cntAt) return ''; const sub=sc.countSub!=null&&sc.countSub!==''?sc.countSub:''; return ` <span class="chip ok sm" title="신청 ${esc(String(r.expected??'-'))}명 · 제출 ${esc(sub||'-')}명 · 확정 ${esc(String(sc.count))}명 (${esc(sdMd(sc.cntAt))} 입력)">확정</span>${sub&&sub!==String(sc.count)?` <span class="small muted">(제출 ${esc(sub)})</span>`:''}`; };
const cntAsked = r => !!msOf(r.school,'cnt');
const cntDone = r => !!(r.sc&&(r.sc.cntAt||r.sc.grAt));
/* 확정 인원 입력 칸: 모든 사업 같게 — 관리자가 그 기관에 「확정 인원」 요청을 보냈을 때만 열림(날짜로 자동으로 열리지 않음) */
const grRows = rs => rs.filter(r=>['confirmed','proposed','fixed','recruit','final'].includes(r.status)&&r.start&&cntAsked(r));
const grStat = gr => { if(gr&&gr.t!=null&&gr.t!=='') return {lo:0,all:+gr.t||0,pct:0,bad:false}; const g=bizRule().grade||{lo:[1,2],max:50}; let lo=0, all=0; for(let i=1;i<=6;i++){ const n=+((gr||{})[i])||0; all+=n; if(g.lo.includes(i)) lo+=n; } const pct=all?Math.round(lo/all*1000)/10:0; return {lo,all,pct,bad:!!all&&pct>=g.max}; };
/* 확정 인원 (11.497): 학급 하나씩 grCard. 기관이 한 번 저장하면 잠김 → 바꿀 때는 문의 · 요청 「인원 변경」(운영 대학이 반영). 잘못 넣은 것은 관리자 「확정 인원 입력 되돌리기」 */
const grLocked = r => cntDone(r)&&(S.ui.role==='school'||!!S.ui.preview);
const grTxt = r => { const g=(r.sc||{}).gr||{}, n=String((r.sc||{}).count??''); if(!n) return ''; if(g.t!=null||isOut(r)) return `${n}명`; const p=[1,2,3,4,5,6].filter(i=>+g[i]).map(i=>`${i}학년 ${g[i]}`); return `${n}명${p.length?` (${p.join(' · ')})`:''}`; };
function grCard(r){ const g0=bizRule().grade, g=g0||{lo:[],max:101}, D=S.ui.grDraft=S.ui.grDraft||{}, cur=D[r.id]||r.sc.gr||{}, st=grStat(cur), dd=grDays(grToday(),r.start), done=cntDone(r);
  const when=`${md(r.start)} 수업 개시 · ${dd>0?'D-'+dd:dd===0?'오늘':'시작함'}`;
  if(grLocked(r)) return `<section class="grx done" id="gr-${r.id}" aria-labelledby="grh-${r.id}"><div class="grx-h"><h3 id="grh-${r.id}">확정 인원 <span class="grx-st ok">입력함</span></h3><span class="small muted">${esc(sdMd(r.sc.cntAt||r.sc.grAt))} 입력 · ${esc(when)}</span></div>
    <div class="grx-sum"><b>${esc(grTxt(r))}</b><button type="button" class="btn sm" data-act="cntask" data-id="${r.id}">인원 변경 요청</button></div>
    <p class="small muted" style="margin:0">입력한 인원은 바로 고칠 수 없습니다. 바뀌면 「인원 변경 요청」으로 알려 주시면 운영 대학이 반영합니다.</p></section>`;
  return `<section class="grx${done?' done':''}" id="gr-${r.id}" aria-labelledby="grh-${r.id}"><div class="grx-h"><h3 id="grh-${r.id}">확정 인원 입력 <span class="grx-st${done?' ok':''}">${done?'입력함':'입력 전'}</span></h3><span class="small muted">${esc(when)}</span></div>
    <p class="small grx-d">운영 직전 최종 확정된 학생 수를 ${isOut(r)?'숫자로':'학년별 숫자로'} 입력해 주세요(이름은 받지 않습니다). <b>교구재 준비 수량에 그대로 반영됩니다.</b>${g0?` 1~2학년이 ${g0.max}% 이상이면 운영할 수 없습니다(운영하면 환수 대상).`:''}</p>
    ${isOut(r)?`<div class="row" style="gap:8px;align-items:center"><label class="small">확정 인원(총원)<input data-grr="${r.id}" data-gi="t" type="text" inputmode="numeric" maxlength="3" autocomplete="off" value="${esc(cur.t??(r.sc.cntAt?r.sc.count:''))}" style="width:90px;text-align:center;margin-left:6px"></label><span class="small muted">명 · 학년: ${esc(rowGrade(r)||'-')}</span></div>`:`<div class="grx-g">${[1,2,3,4,5,6].map(i=>`<label class="small${g.lo.includes(i)?' lo':''}">${i}학년<input data-grr="${r.id}" data-gi="${i}" type="text" inputmode="numeric" maxlength="3" autocomplete="off" value="${esc(cur[i]??'')}"></label>`).join('')}</div>`}
    <div id="grw-${r.id}" class="notice small" style="margin:0;display:${st.all>CAP25?'':'none'}"><b>한 학급 적정 인원은 20명이며, 최대 25명까지 가능합니다.</b> 되도록 25명 이하로 맞춰 주세요. 부득이하게 꼭 25명을 넘어야 하면, 그 사유를 적어주시면 검토해보도록 하겠습니다.<textarea id="grwhy-${r.id}" rows="2" style="width:100%;margin-top:6px" placeholder="25명 초과 운영 사유" aria-label="25명 초과 운영 사유">${esc(r.sc.cntWhy||r.sc.countWhy||'')}</textarea></div>
    <div class="row between gr-foot" id="grf-${r.id}">${grFoot(r,st)}</div></section>`; }
/* 예전 화면(모든 칸 펼쳐 보기)용: 요청받은 학급을 모두 */
function grPanel(rs){ const L=grRows(rs); if(!L.length) return ''; const n0=L.filter(r=>!cntDone(r)).length;
  return `<div class="panel stack" id="grpanel" style="gap:10px;border-color:#EFD9A8"><h3>확정 인원 입력 ${n0?`<span class="lv-crit small">${n0}개 입력 전</span>`:'<span class="lv-ok small">모두 입력함</span>'}</h3>
   ${L.map(r=>`<div><b class="small">${esc(clsTitle(r))}</b>${grCard(r)}</div>`).join('')}</div>`; }
const grSum = st => !st.all?'<span class="muted">학년별 인원을 입력해 주세요</span>':bizRule().grade?`전체 <b>${st.all}명</b> · 1~2학년 ${st.lo}명 = <b>${st.pct}%</b> ${st.bad?'<span class="lv-crit">· 운영 불가 기준</span>':'<span class="lv-ok">· 조건 충족</span>'}`:`확정 인원 전체 <b>${st.all}명</b>`;
const CAP25 = 25;
/* 저장 상태(11.431): 입력 전 → 저장 중 → 저장됨(단추 없음) → 칸을 고치면 「바뀐 인원 저장」. 같은 숫자는 다시 저장하지 않음 */
const grNorm = gr => { if(!gr) return ''; if(gr.t!=null&&gr.t!=='') return 't'+(+gr.t||0); let s=''; for(let i=1;i<=6;i++) s+=(+gr[i]||0)+','; return s; };
const grSaved = r => (r.sc&&r.sc.gr)||(r.sc&&r.sc.cntAt?{t:r.sc.count}:null);
const grChanged = r => { const D=(S.ui.grDraft||{})[r.id]; return !!D&&cntDone(r)&&grNorm(D)!==grNorm(grSaved(r)); };
function grFoot(r,st){ const busy=(S.ui.grBusy||{})[r.id], at=String(r.sc.cntAt||r.sc.grAt||'');
  if(busy) return `<span class="small">${grSum(st)}</span><button type="button" class="btn sm pri gr-busy" disabled aria-busy="true"><span class="spin" aria-hidden="true"></span>저장 중…</button>`;
  if(cntDone(r)&&!grChanged(r)) return `<span class="gr-ok" id="grs-${r.id}" role="status" tabindex="-1">${ico('check')}저장됨 · ${esc(sdMd(at))}${(m=>m?' '+esc(m[1]):'')(at.match(/(\d{1,2}:\d{2})(:\d{2})?$/))} · 전체 ${esc(String(r.sc.count))}명</span><span class="small muted">인원이 바뀌면 칸을 고친 뒤 다시 저장</span>`;
  return `<span class="small" id="grs-${r.id}">${grSum(st)}${cntDone(r)?` <span class="gr-chg">· 저장된 ${esc(String(r.sc.count))}명에서 바뀜</span>`:''}</span><button type="button" class="btn sm pri" data-act="grsave" data-id="${r.id}">${cntDone(r)?'바뀐 인원 저장':'저장'}</button>`; }
const grUpd = id => { const st=grStat((S.ui.grDraft||{})[id]), f=document.getElementById('grf-'+id), x=R(id); if(f&&x) f.innerHTML=grFoot(x,st); const w=document.getElementById('grw-'+id); if(w) w.style.display=st.all>CAP25?'':'none'; };
let schoolRatioCall = list => Promise.resolve({ok:true});
/* 관리자: 학년 비율 칩(검토 · 매칭 · 운영현황)과 상단 알림 */
function grChip(r){ const g=bizRule().grade; if(!g||r.status==='cancel'||!r.start) return ''; const gr=r.sc&&r.sc.gr;
  if(gr&&r.sc.grAt){ const st=grStat(gr); return st.bad?`<span class="chip x" title="1~2학년 ${st.lo}명 / ${st.all}명 · 운영 불가 기준(${g.max}% 이상)">학년 ${st.pct}% 미충족</span>`:`<span class="chip ok" title="1~2학년 ${st.lo}명 / ${st.all}명">학년 ${st.pct}%</span>`; }
  const dd=grDays(grToday(),r.start); return grRows([r]).length&&dd<=g.days?`<span class="chip warn">학년 비율 미입력 · ${dd>0?'D-'+dd:'시작함'}</span>`:''; }
function grAlert(M){ const g=bizRule().grade; if(!g) return ''; const bad=M.filter(r=>r.status!=='cancel'&&r.sc&&r.sc.grAt&&grStat(r.sc.gr).bad&&!r.sc.grOk), miss=M.filter(r=>grRows([r]).length&&!(r.sc&&r.sc.grAt));
  if(!bad.length&&!miss.length) return '';
  return `<div class="notice ${bad.length?'bad':''}">${bad.length?`<b>학년 비율 미충족 ${bad.length}학급</b> · 1~2학년 ${g.max}% 이상은 운영할 수 없습니다(운영하면 환수 대상). 학교와 조정해 주세요: ${bad.map(r=>`<button class="lnk" data-act="mopen" data-id="${r.id}">${esc(shortSch(r.school))} ${esc(clsName(r))} (${grStat(r.sc.gr).pct}%)</button>`).join(', ')}`:''}${bad.length&&miss.length?'<br>':''}${miss.length?`<span class="small">학년 비율 미입력 ${miss.length}학급 (수업 개시 ${g.days}일 이내): ${miss.slice(0,8).map(r=>esc(shortSch(r.school)+' '+clsName(r))).join(', ')}${miss.length>8?' 외':''}</span>`:''}</div>`; }
/* 화면 주소(073)에 남길 단계 안 작은 탭: 화면이 실제로 그리는 것과 같은 기준(모르는 값 · 권한 없는 탭은 기본 탭) */
function matchLocTab(role,cur){ const u=S.ui;
  if(cur==='teacher'){ const t=u.tsTab||'placed', k=t==='none'?'none':(t==='gjoin'&&role==='main'&&!S.adminOrg)?'gjoin':'placed'; return [k,{placed:'배치 안내',none:'미배치 안내',gjoin:'단톡방 입장 안내'}[k]]; }
  if(role==='main'&&cur==='school'){ const m=MS_ST.find(x=>x[0]===(u.msTab||'fix')); return m?[m[0],m[1]]:null; }
  if(role==='main'&&cur==='docs'){ const k=(u.cdTab||'chk')==='pp'?'pp':'chk'; return [k,k==='pp'?'사전 · 사후 짝짓기':'서류 제출 체크']; }
  return null; }
function viewMatch(){
  const u=S.ui, M=matchRows(), role=(u.rsw||{}).match||'main';
  const list=M.filter(r=>r.status!=='cancel');
  const blocked=M.filter(r=>['confirmed','proposed','fixed','recruit'].includes(r.status)&&!gate(r)).length;
  const nRev=M.filter(toReview).length, nOpen=M.filter(toOpen).length, fin=M.filter(r=>r.status==='final');
  const unassigned=M.filter(r=>['fixed','recruit'].includes(r.status)&&canAssign(r)&&!r.inst).length, ready=afReady().length, wish=M.filter(r=>r.wish&&r.inst!==r.wish.tid&&r.status!=='final'&&canAssign(r)).length;
  const nSp=spReady().length, R=resultSchools().ready, un=R.filter(x=>!resultSentMap()[x.school]).length;
  const smsUn=k=>instSmsList(k==='asst'?'asst':undefined).filter(x=>!isDone(k==='asst'?'asst':undefined,x)).length;
  const A=asRows(), aReq=A.filter(r=>r.sc.req.assist&&!r.aOpen&&!r.asst).length, aApp=A.filter(r=>asApps(r).some(a=>!asCx(r,a.tid))&&!r.asst).length, aPend=A.filter(r=>asState(r)==='pend').length, aFin=A.filter(r=>asState(r)==='fin').length, aOpenN=A.filter(r=>r.aOpen||r.asst).length;
  const st=(n,done)=>n?'now':done?'done':'';
  const DEF=role==='asst'?[
    {k:'all',t:'전체',n:A.length,u:'학급',st:''},
    {k:'open',t:'보조 모집 공개',g:'준비',n:aReq,u:'학급',st:aReq?'now':''},
    {k:'assign',t:'보조강사 배정',g:'배치',n:aApp,u:'학급',st:st(aApp,aFin||aPend)},
    {k:'confirm',t:'배치 확정',g:'배치',n:aPend,u:'학급',st:st(aPend,aFin)},
    {k:'teacher',t:'강사 안내',g:'안내',n:smsUn('asst'),u:'명',st:st(smsUn('asst'),aFin)}]
   :[
    {k:'all',t:'전체',n:list.filter(r=>r.status!=='wait').length,u:'학급',st:''},
    ...(flowFix()?[]:[{k:'review',t:'제출 검토',g:'준비',n:nRev,u:'학급',st:st(nRev,M.some(r=>!['wait','cancel','confirmed','proposed'].includes(r.status)))}]),
    {k:'open',t:'강사 화면 공개',g:'준비',n:nOpen,u:'학급',st:st(nOpen,M.some(r=>['recruit','final'].includes(r.status)))},
    {k:'assign',t:'강사 배정',g:'배치',n:unassigned,u:'학급',st:st(unassigned,M.some(r=>r.inst))},
    {k:'confirm',t:'배치 확정',g:'배치',n:ready,u:'학급',st:st(ready,fin.length)},
    (()=>{ const md0=msDueAll(); return {k:'school',t:'기관 안내',g:'안내',n:nSp||md0,u:nSp?'학급':'곳',st:st(nSp+md0,msList('fix').length)}; })(),
    {k:'teacher',t:'강사 안내',g:'안내',n:smsUn('main'),u:'명',st:st(smsUn('main'),fin.length)},
    (()=>{ const D=fin.filter(cdDue), n=D.filter(r=>cdMiss(r).length).length; return {k:'docs',t:'수업 서류',g:'운영',n,u:'학급',st:st(n,D.length)}; })()];
  const G='match_'+role, cur=stgCur(G,DEF), d=DEF.find(x=>x.k===cur), [bt,bc]=stageBadge(d), nx=stageNext(DEF,cur);
  const btn=(act,l,pri,dis,extra)=>`<button class="btn ${pri?'pri':''}" data-act="${act}" ${dis?'disabled':''} ${extra||''}>${l}</button>`;
  let o={title:d.t,badge:bt,tone:bc,desc:'',acts:'',body:''};
  const done=()=>stageDone(nx&&nx.t,G,nx&&nx.k);
  const MT=(rows,opt)=>matchTable(rows,opt||{noStage:true});
  if(role==='main'){
    if(cur==='all'){ o.title='전체 학급'; o.desc='모든 학급의 배치 상태입니다. 위에서 단계를 고르면 그 단계에서 할 일만 남습니다.'; o.body=asgPanel()+MT(list); }
    else if(cur==='review'){ const rs=M.filter(toReview), ok=rs.filter(reviewOk).length; o.desc='학교가 제출한 운영안을 확인하고 검토 완료 처리합니다.'; o.acts=btn('review-all',`검토 통과 ${ok}학급 검토 완료`,true,!ok); o.body=rs.length?MT(rs):done(); }
    else if(cur==='open'){ const rs=M.filter(toOpen), n=rs.filter(opOn).length; o.desc='공개할 학급을 골라 강사 화면에 올립니다. 체크를 끈 학급은 공개하지 않고 남겨 둡니다. 신청 기간도 여기서 정합니다.'; o.acts=btn('recruit',`선택한 ${n}학급 강사 화면에 공개`,true,!n); o.body=applyWinPanel()+gcPanel('main')+(rs.length?opPickHtml(rs):done())+hsPubPanel(); }
    else if(cur==='assign'){ const rs=M.filter(r=>['fixed','recruit'].includes(r.status)&&canAssign(r)&&r.status!=='cancel'); o.desc='신청 강사 이름을 누르면 가배치됩니다. 가배치는 운영기관에만 보입니다.'; BA_RS=rs;
      /* 주요 단추 하나(자동 추천 → 다 배정하면 확정할 학급 보기), 타기관 양식 받기 · 올리기는 메뉴 하나로 */
      const ba=`<details class="gjmore"><summary class="btn">타기관 배치 ${ico('chev','fl')}</summary><div class="gjmore-m" role="menu"><p class="small muted" style="margin:4px 10px 6px">다른 기관에 배치를 맡길 때: 프로그램별 양식을 받아 보내고, 강사를 채워 받은 파일을 올리면 한꺼번에 가배치됩니다.</p><button role="menuitem" data-act="badl" ${rs.length?'':'disabled'}>요청 양식 받기 (프로그램별)</button><label class="gjmore-l" role="menuitem" for="ba-file" tabindex="0">강사 채운 양식 올리기</label></div></details><input id="ba-file" type="file" accept=".xlsx,.xls,.csv" hidden>`;
      o.acts=(unassigned?`<button class="btn tx" data-act="stgsw" data-g="${G}" data-v="confirm" ${ready?'':'disabled'}>확정할 학급 보기 →</button>`:'')+ba+(wish?btn('wishall',`대학 희망대로 가배치 (${wish})`):'')+(unassigned?btn('auto',`자동 추천 (${unassigned}학급)`,true):btn('stgsw','확정할 학급 보기 →',!!ready,!ready,`data-g="${G}" data-v="confirm"`)); o.body=asgPanel()+baDlPanel()+(S.ui.ba?baPanel():'')+(rs.length?MT(rs):done()); }
    else if(cur==='confirm'){ o.desc='확정하면 강사 화면에 배치 결과가 공개됩니다.'; o.acts=btn('afask',S.ui.afAsk?'확정 창 닫기':`${ready}학급 배치 확정…`,true,!ready); o.body=(S.ui.afAsk?afPanel():'')+(ready?MT(afReady()):done()); }
    else if(cur==='school'){ o.title='기관 안내 · 확인'; o.desc='단계를 마칠 때마다 기관(학교 · 학교밖 센터)에 문자 · 메일로 안내하고, 기관이 링크에서 「확인했습니다」를 눌렀는지 봅니다. 강사 배치 안내 전에 배치 결과를 기관 화면에 공개해 주세요.'; o.acts=btn('spask',S.ui.spAsk?'공개 창 닫기':`${nSp}학급 기관 화면에 공개…`,!!nSp,!nSp); o.body=(S.ui.spAsk?spPanel():'')+msStageBody(); }
    else if(cur==='docs'){ o.desc='수업이 끝난 학급마다 주강사가 낸 서류를 체크합니다. 미제출 1건마다 강사 평가 「서류 제출」에서 1점씩 빠집니다.'; const ck=u.cdTab||'chk'; o.body=`<div class="ssub" style="margin-bottom:12px">${[['chk','서류 제출 체크'],['pp','사전 · 사후 짝짓기']].map(([k,l])=>`<button class="${ck===k?'on':''}" data-act="cdtab" data-v="${k}">${l}</button>`).join('')}</div>`+(ck==='pp'?svPanel():cdPanel(fin)); }
    else if(cur==='teacher'){ const tk=u.tsTab||'placed'; o.title='강사 안내 · 확인'; o.desc=`배치된 강사에게 배치 안내를, 신청했지만 배치되지 않은 강사에게 결과 안내를${S.adminOrg?'':', 운영 공지 단톡방 입장 안내를'} 보냅니다. 강사가 강사 페이지에서 「확인했습니다」를 눌렀는지 봅니다.`;
      const gjN=S.adminOrg?0:new Set([...gjList('sc'),...gjList('out')].map(x=>x.t.id)).size;
      o.body=`<div class="ssub">${[['placed',`배치 안내 ${instSmsList().length}명`],['none',`미배치 안내 ${nsList('main').filter(x=>!x.wait).length}명`],...(S.adminOrg?[]:[['gjoin',`단톡방 입장 안내 ${gjN}명`]])].map(([k,l])=>`<button class="${tk===k?'on':''}" data-act="tstab" data-v="${k}">${l}</button>`).join('')}</div>`+(tk==='none'?nsPanel('main',true):tk==='gjoin'&&!S.adminOrg?gjBody():instSmsBody('main')); }
  } else {
    const AP=(f,view)=>asPanel({embed:true,f,view});
    if(cur==='all'){ o.title='전체 학급'; o.desc='배치 확정된 학급 중 보조강사를 두는 학급입니다. 위에서 단계를 고르면 그 단계에서 할 일만 남습니다.'; o.body=asgPanel()+AP(null,null); }   /* 11.485 주강사 「전체 학급」과 같은 틀 */
    else if(cur==='open'){ o.desc='보조강사를 둘 학급을 골라 모집을 엽니다. 학교가 요청한 학급이 먼저 보입니다. 보조강사 신청 기간도 여기서 정합니다.'; o.body=(S.adminOrg?'':applyWinPanel('asst'))+gcPanel('asst')+AP('none','class'); }
    else if(cur==='assign'){ o.desc='신청한 강사 이름을 누르면 가배치됩니다.'; o.body=aApp?AP('app',null):done(); }
    else if(cur==='confirm'){ o.desc='확정하면 강사 화면에 보조강사 배치가 공개됩니다.'; o.acts=btn('asfin',`${aPend}학급 보조강사 확정`,true,!aPend); o.body=aPend?AP('pend','class'):done(); }
    else if(cur==='teacher'){ const tk=u.tsTab||'placed'; o.title='강사 안내 · 확인'; o.desc='확정된 보조강사에게 배치 안내를, 배치되지 않은 신청자에게 결과 안내를 보냅니다. 강사가 강사 페이지에서 「확인했습니다」를 눌렀는지 봅니다.';
      o.body=`<div class="ssub">${[['placed',`배치 안내 ${instSmsList('asst').length}명`],['none',`미배치 안내 ${nsList('asst').filter(x=>!x.wait).length}명`]].map(([k,l])=>`<button class="${tk===k?'on':''}" data-act="tstab" data-v="${k}">${l}</button>`).join('')}</div>`+(tk==='none'?nsPanel('asst',true):instSmsBody('asst')); }
  }
  locNote(role,role==='asst'?'보조강사':'주강사'); locNote(cur,d.t); { const lt=matchLocTab(role,cur); if(lt) locNote(lt[0],lt[1]); }
  const alerts=[cxPanel(),placeClashes().length?placeClashHtml():'',blocked?`<div class="notice bad">운영 조건 미충족 ${blocked}학급 ${qt(['「전체」에서 단계 필터 「진행 불가」로 확인','조건 재확인 또는 프로그램 변경'])}</div>`:''].filter(Boolean).join('');
  return `<div class="stack" style="gap:16px">
   ${pageHead('','검토 · 매칭',roleSeg('match',[['main','주강사',M.filter(r=>r.status!=='cancel').length],['asst','보조강사',aOpenN]],role)+qt(['학교 제출 → 검토 → 강사 화면 공개 → 강사 배정 → 배치 확정 → 기관 안내 → 강사 안내','가배치는 운영기관만 보임','보조강사는 배치 확정된 학급 중 필요한 학급만 모집']))}
   ${grAlert(M)}${ackAlert()}${role==='main'?recNotice():''}
   ${stageBar(G,DEF,cur)}
   ${alerts}
   ${stageCard(o)}
  </div>`;
}
/* 배치 조정: 같은 학교의 배치 확정 학급을 한 화면에 모아 주강사 · 보조강사를 한 번에 바꿈(확정 상태 유지 · 학교 · 강사 화면 공백 없음).
   이 학교 학급끼리 맞바꾸는 건 겹침으로 보지 않고, 다른 학교 수업과 조정 뒤 이 학교 학급끼리의 겹침만 확인. 저장하면 학급 기록 · 학교 알림 · 바뀐 강사 배치 안내 문자 다시 「보낼 차례」 */
const adjRows = sch => matchRows().filter(r=>r.school===sch&&r.status==='final'&&canAssign(r)).sort((a,b)=>(a.ts||0)-(b.ts||0)||clsName(a).localeCompare(clsName(b),'ko'));
function adjOpen(r){ const L=adjRows(r.school), d={}; L.forEach(x=>{ d[x.id]={inst:x.inst||'',asst:x.asstPend?'':(x.asst||'')}; }); S.ui.adj={sch:r.school,d,why:'',extra:[],q:''}; }
const adjOver = (a,b) => { if(a.ts==null||b.ts==null||!(a.ts<b.te&&b.ts<a.te)) return false; const ds=new Set(classDays(a)); return classDays(b).some(x=>ds.has(x)); };
function adjCheck(){ const A=S.ui.adj; if(!A) return {err:{},ch:[]}; const L=adjRows(A.sch), ids=new Set(L.map(x=>x.id)), err={}, ch=[];
  const add=(id,k,t)=>{ (err[id+':'+k]=err[id+':'+k]||[]).push(t); };
  L.forEach(r=>{ const v=A.d[r.id]||{}, old={inst:r.inst||'',asst:r.asstPend?'':(r.asst||'')};
    ['inst','asst'].forEach(k=>{ if(v[k]!==old[k]) ch.push({r,k,from:old[k],to:v[k]}); });
    if(!v.inst) add(r.id,'inst','주강사를 골라 주세요');
    if(v.inst&&v.inst===v.asst) add(r.id,'asst','주강사와 같은 강사입니다');
    ['inst','asst'].forEach(k=>{ const tid=v[k]; if(!tid) return;
      teacherClash(tid,r,k==='asst').filter(o=>o.mine&&!ids.has(o.x.id)).slice(0,1).forEach(o=>add(r.id,k,`${instName(tid)}: 같은 시간 ${shortSch(o.x.school)} ${clsName(o.x)} 수업에 배치되어 있습니다`));
      L.forEach(y=>{ if(y===r) return; const w=A.d[y.id]||{}; if((w.inst===tid||w.asst===tid)&&adjOver(r,y)) add(r.id,k,`${instName(tid)}: 같은 시간 ${clsName(y)}에도 배치됩니다`); }); }); });
  return {err,ch}; }
function adjHtml(){ const A=S.ui.adj; if(!A) return ''; const L=adjRows(A.sch); if(!L.length){ S.ui.adj=null; return ''; }
  const {err,ch}=adjCheck(), nErr=Object.keys(err).length;
  const pool=[...new Set([...L.flatMap(r=>[r.inst,r.asst,...(r.apps||[]).map(a=>a.tid),...(r.aApps||[]).map(a=>a.tid)]),...Object.values(A.d).flatMap(v=>[v.inst,v.asst]),...(A.extra||[])].filter(Boolean))].filter(id=>S.instructors.some(t=>t.id===id)).sort((a,b)=>instName(a).localeCompare(instName(b),'ko'));
  const sel=(r,k)=>{ const v=(A.d[r.id]||{})[k]||'', old=k==='inst'?(r.inst||''):(r.asstPend?'':(r.asst||'')), e=err[r.id+':'+k];
    return `<td style="${v!==old?'background:var(--conf-bg)':''}"><select data-adj="${r.id}" data-k="${k}" aria-label="${esc(clsName(r))} ${k==='inst'?'주강사':'보조강사'}">${k==='asst'?`<option value="">없음</option>`:`<option value="">골라 주세요</option>`}${pool.map(id=>`<option value="${esc(id)}" ${id===v?'selected':''}>${esc(instName(id))}${id===old?' (지금)':''}</option>`).join('')}</select>${v!==old?`<div class="small muted" style="text-decoration:line-through">${esc(old?instName(old):'없음')}</div>`:''}${(e||[]).map(t=>`<div class="small lv-crit">${esc(t)}</div>`).join('')}</td>`; };
  const q=String(A.q||'').trim(), hits=q?S.instructors.filter(t=>!pool.includes(t.id)&&String(t.name||'').includes(q)).slice(0,8):[];
  return `<div class="ov" data-act="adjx"><div class="drawer" role="dialog" aria-label="배치 조정" style="max-width:820px"><div class="stack" style="gap:10px">
   <div class="row between"><div><h2 style="margin:0">${esc(A.sch)} 배치 조정</h2><div class="small muted">배치 확정 ${L.length}학급 · 확정 상태는 그대로 유지됩니다. 바꿀 칸만 고르세요.</div></div><button class="btn sm" data-act="adjx">닫기</button></div>
   <div class="small muted">이 학교 학급끼리 맞바꾸는 건 겹침으로 보지 않고, 다른 학교 수업과 겹치는지만 확인합니다.</div>
   <div class="tw"><table class="noenh"><thead><tr><th style="width:28%">학급</th><th>주강사</th><th>보조강사</th></tr></thead><tbody>${L.map(r=>`<tr><td><b>${esc(clsName(r))}</b><div class="small muted">${esc(prog(r.prog).name)} · ${daysTxt(r.days)} ${hm(r.ts)}~${hm(r.te)}</div></td>${sel(r,'inst')}${sel(r,'asst')}</tr>`).join('')}</tbody></table></div>
   <div class="row small" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="muted">다른 강사 찾기</span><input id="adj-q" value="${esc(A.q||'')}" placeholder="강사 이름" autocomplete="off" style="width:160px">${hits.map(t=>`<button class="btn sm" data-act="adjadd" data-t="${esc(t.id)}">${esc(t.name)} 추가</button>`).join('')}${q&&!hits.length?'<span class="muted">찾는 강사가 없습니다</span>':''}</div>
   <label class="f">조정 사유 *<input id="adj-why" value="${esc(A.why||'')}" placeholder="예: 학교 요청 (12. 1. 전화 · 교감 선생님)" autocomplete="off"></label>
   <div class="row between" style="border-top:1px solid var(--line);padding-top:10px;gap:8px;flex-wrap:wrap"><span class="small ${nErr?'lv-crit':'muted'}">${ch.length?`바뀌는 것 ${ch.length}건`:'아직 바뀐 칸이 없습니다'}${nErr?` · 확인할 점 ${nErr}건이 있어 저장할 수 없습니다`:''}</span>
    <div class="row" style="gap:6px"><button class="btn sm" data-act="adjx">취소</button><button class="btn sm pri" data-act="adjsave" ${!ch.length||nErr?'disabled':''}>${ch.length}건 저장</button></div></div>
  </div></div></div>`; }
function adjSave(){ const A=S.ui.adj; if(!A) return; const {err,ch}=adjCheck(); if(!ch.length) return; if(Object.keys(err).length){ toast('확인할 점을 먼저 고쳐 주세요'); return; }
  const why=String(A.why||'').trim(); if(!why){ toast('조정 사유를 적어 주세요'); const w=document.getElementById('adj-why'); if(w) w.focus(); return; }
  const who=S.adminOrg?orgShort(S.adminOrg):'호서대', by={}, touched=new Set(), lines=[];
  ch.forEach(c=>{ (by[c.r.id]=by[c.r.id]||{r:c.r,L:[]}).L.push(c); [c.from,c.to].filter(Boolean).forEach(t=>touched.add(c.k+':'+t)); });
  Object.values(by).forEach(({r,L})=>{ const v=A.d[r.id];
    r.inst=v.inst; r.asst=v.asst||''; delete r.asstPend; if(r.asst) r.asstAt=now(); r.adjAt=now();
    const txt=L.map(c=>`${c.k==='inst'?'주강사':'보조강사'} ${c.from?instName(c.from):'없음'} → ${c.to?instName(c.to):'없음'}`).join(', ');
    r.thread=r.thread||[]; r.thread.push({who,text:`강사 배치 조정 (${why}): ${txt}`,at:now()}); lines.push(`${clsName(r)}: ${txt}`); });
  const SS={...(S.smsSent||{})}; touched.forEach(x=>{ const [k,t]=x.split(':'); delete SS[(k==='asst'?'inst:asst:':'inst:main:')+t]; }); S.smsSent=SS;
  const sch=A.sch; S.ui.adj=null; toast(`${shortSch(sch)} 배치 조정 ${ch.length}건을 저장했습니다 · 바뀐 강사는 배치 안내 문자 「보낼 차례」로 올라왔습니다`);
  adjNotify(sch,lines,why); }
/* 학교 알림: 학급 기록(학교 화면에 보임) + 담당자 메일. 서버 버전은 App.html에서 메일 연동으로 보냄 */
function adjNotify(sch,lines,why){ toast(`${shortSch(sch)} 학교에 배치 조정을 알렸습니다 (시연)`); }
function matchDetail(r){
  const p=prog(r.prog), d=classDays(r), g=canAssign(r), why=gate(r)?'':gateReason(r);
  const cq=String(S.ui.candQ||'').replace(/\s/g,''), csAll=candidates(r,!!(S.ui.allCands&&cq)), SA=new Map(schApps(r).map(x=>[x.tid,x]));   /* 이름을 넣으면 명단 전체에서 찾음 (11.482) */ let cs=S.ui.allCands?csAll:csAll.filter(c=>c.app||r.inst===c.t.id||r.asst===c.t.id||(r.wish&&r.wish.tid===c.t.id)||SA.has(c.t.id)); if(S.ui.candByScore) cs=cs.slice().sort((a,b)=>tScoreOf(b.t,r).total-tScoreOf(a.t,r).total);
  /* 같은 학교 다른 학급 신청 강사는 맨 위 · 「신청하지 않은 강사도」를 켜면 이름 검색 */
  { const top=cs.filter(c=>!c.app&&SA.has(c.t.id)&&r.inst!==c.t.id); cs=[...top,...cs.filter(c=>!top.includes(c))]; } if(S.ui.allCands&&cq) cs=cs.filter(c=>String(c.t.name||'').replace(/\s/g,'').includes(cq));
  const tags=[...reqLabels(r),...customAnswers(r).map(([l,v])=>`${l}: ${v}`)];
  return `<div class="panel stack">
   <div class="row between"><div><h3>${esc(r.school)} · ${esc(clsName(r))}</h3>
    <div class="muted small">${esc(p.name)} · ${esc(rowGrade(r))} · ${esc(r.sc.count||r.expected)}명 · ${daysTxt(r.days)} ${hm(r.ts)}~${hm(r.te)} · ${md(r.start)}~${md(r.end)} (${d.length}일)</div></div>${stPill(r.status)}</div>
   ${r.status==='final'&&canAssign(r)?`<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><button class="btn sm" data-act="adjopen" data-id="${r.id}">배치 조정 (이 학교 ${adjRows(r.school).length}학급)</button><span class="small muted">학교 요청 등으로 이 학교 확정 학급의 주강사 · 보조강사를 맞바꿀 때</span></div>`:''}
   ${why?`<div class="notice bad"><b>진행할 수 없습니다.</b> ${esc(why)} <button class="btn sm" data-act="open" data-id="${r.id}">조건 확인하기</button></div>`:''}
   ${!why&&!g&&hsOnly(r)?`<div class="notice"><b>호서대(총괄)가 배정하는 학급입니다.</b> 여러 대학 학급을 한 강사에게 묶은 교차 묶음이라 배정은 총괄 관리자가 합니다.</div>`:''}
   ${!why&&!g&&!hsOnly(r)?`<div class="notice"><b>검토 단계입니다.</b> ${r.status==='confirmed'?'학교가 확인 제출을 마쳤습니다. 검토하고 이상이 없으면 강사 배치로 넘기세요.':r.status==='fixed'?'검토를 마쳤고 강사 화면 공개 전입니다.':r.status==='proposed'?'학교가 운영안을 검토하고 있습니다.':r.status==='change'?'학교가 운영안 조정을 요청했습니다. 학급 상세에서 협의 내용을 반영한 뒤 다시 보내 주세요.':''} 검토 완료 뒤 강사를 배정할 수 있습니다.
     <div class="row" style="margin-top:8px">${['confirmed','fixed','proposed','change'].includes(r.status)?`<button class="btn sm pri" data-act="open" data-id="${r.id}">검토하기</button>`:''}${r.status==='change'&&!r.reopen?`<button class="btn sm pri" data-act="republish" data-id="${r.id}">조정 반영해서 다시 보내기</button>`:''}<button class="btn sm" data-act="open" data-id="${r.id}">학급 상세</button></div></div>`:''}
   ${condState(r).has&&g?`<div class="small lv-ok">운영 조건 ${condState(r).list.length}개 통과 (학교 체크${condState(r).list.some(x=>x.c.verify)?' + 운영기관 재확인':''})</div>`:''}
   <div class="row small">${tags.map(t=>`<span class="chip">요청: ${t}</span>`).join('')}${r.sc.reqEtc?`<span class="chip">${esc(r.sc.reqEtc)}</span>`:''}${r.memo?`<span class="chip">내부 메모: ${esc(r.memo)}</span>`:''}</div>
   ${thread(r)}
   ${r.wish&&r.status!=='final'?`<div class="notice small row between" style="gap:8px"><span><b>${esc(orgShort(r.wish.by||orgOfRow(r)))} 희망 강사: ${esc(r.wish.name||instName(r.wish.tid))}</b> <span class="muted">${esc(r.wish.at||'')}${r.wish.src==='엑셀'?' · 엑셀':''}</span></span>${r.inst===r.wish.tid?'<span class="lv-ok">희망대로 가배치됨</span>':`<button class="btn sm pri" data-act="wishassign" data-id="${r.id}">희망대로 가배치</button>`}</div>`:''}
   ${bundleBox(r)}
   ${extMemoBox(r)}
   ${S.ui.acx===r.id&&r.inst?`<div class="notice bad stack" style="gap:6px"><b>${esc(instName(r.inst))} 강사의 배치를 취소하고 강사 모집을 다시 열까요?</b><div class="small">학급은 「강사 모집 중」으로 다시 올라갑니다. ${qt(['이 강사의 신청도 지워짐','취소 기록은 학급에 남음','운영기관 취소는 강사의 「배치 후 취소」 횟수에 넣지 않음'])}</div>
     <input id="acx-why-${r.id}" placeholder="배치 취소 사유 (예: 강사 사정, 일정 중복)" aria-label="배치 취소 사유"><div class="row"><button class="btn sm danger" data-act="admcxl" data-id="${r.id}">배치 취소 확정</button><button class="btn sm" data-act="acxopen" data-id="${r.id}">그대로 두기</button></div></div>`:''}
   ${(r.instCancels||[]).length?`<div class="small"><b>배정 취소 기록</b>${r.instCancels.map(x=>`<div class="${x.by==='강사'?'lv-crit':'muted'}">${esc(x.at)} · ${esc(x.name)} 강사 · ${x.by==='강사'?'강사 직접 취소':'운영기관 배치 취소'}${x.wasFinal?' (배치 확정 후)':''} · ${esc(x.why)}${x.by==='운영기관'&&!r.inst&&x===r.instCancels[r.instCancels.length-1]?` <button class="btn sm" data-act="cxundo" data-id="${r.id}" title="잘못 취소했을 때: ${esc(x.name)} 강사를 취소 전 상태(${x.wasFinal?'배치 확정':'가배치'})로 되돌림">되돌리기</button>`:''}</div>`).join('')}</div>`:''}
   ${unmetReq(r).length?`<div class="small lv-warn">학교 요청 미반영: ${unmetReq(r).join(', ')} · 학교 화면에 '반영하지 못함' 안내가 표시됩니다</div>`:''}
   <div class="row"><span>주강사: <b>${r.inst?esc(instName(r.inst)):'미배정'}</b>${r.inst&&r.status!=='final'?' <span class="chip warn" title="배치 확정 전에는 학교·강사 화면에 보이지 않습니다">가배치</span>':''}</span>${r.inst?`<button class="btn sm" data-act="uninst" data-id="${r.id}">주강사 해제</button>`:''}<span>보조강사: <b>${r.asst?esc(instName(r.asst)):'없음'}</b>${r.asstPend?' <span class="chip warn" title="「7. 보조강사 배치」에서 확정하면 강사 화면에 보입니다">가배치</span>':''}</span>${r.asst?`<button class="btn sm" data-act="unasst" data-id="${r.id}">보조 해제</button>`:''}
    ${r.inst?`<button class="btn sm danger" data-act="acxopen" data-id="${r.id}">배치 취소 · 다시 모집…</button>`:''}
     ${!r.inst&&r.status==='fixed'&&(r.instCancels||[]).length?`<button class="btn sm pri" data-act="reopenrec" data-id="${r.id}">강사 화면에 다시 공개</button>`:''}
     ${r.inst?`<span class="small muted">다른 강사로 바꾸려면 아래 후보에서 「주강사로 변경」을 누르세요${r.status==='final'?' · 바꾸면 다시 배치 확정이 필요합니다':''}</span>`:''}</div>
   <div class="row between"><span class="small muted">${r.status==='recruit'?`강사 화면 공개 중 · 신청 ${r.apps.length}명 <button class="btn sm" data-act="recclose" data-id="${r.id}">강사 화면에서 내리기</button>`:`강사 화면 공개 전 · 자격이 맞는 강사 전체를 후보로 보여줍니다${toOpen(r)?` <button class="btn sm pri" data-act="recone" data-id="${r.id}">이 학급 강사 화면에 공개</button>`:''}`}</span>
    <span class="row small" style="gap:8px"><label class="row"><input type="checkbox" id="allCands" ${S.ui.allCands?'checked':''}> 신청하지 않은 강사도 후보로 보기</label>${S.ui.allCands?`<input id="cand-q" class="fq" style="width:150px" placeholder="이름 (강사 명단 전체)" value="${esc(S.ui.candQ||'')}" aria-label="강사 명단 전체에서 이름 검색">`:''}</span></div>
   ${!cs.length?`<div class="notice small">${r.status==='recruit'?'아직 신청한 강사가 없습니다.':'강사 화면에 공개하면 신청을 받습니다.'} ${qt('직접 배치하려면 「신청하지 않은 강사도 후보로 보기」를 켜기')}</div>`:''}
   ${tCompareHtml2(r)}
   ${cs.length>1?`<div class="row small" style="gap:8px"><button class="btn sm" data-act="cmpapps" data-id="${r.id}">신청 강사 모두 비교</button><label class="row"><input type="checkbox" id="candByScore" ${S.ui.candByScore?'checked':''}> 평가 점수 순으로</label></div>`:''}
   ${!cs.length&&!S.ui.allCands?'':`   <div class="tw"><table class="cand"><colgroup><col><col style="width:56px"><col style="width:150px"><col style="width:128px"></colgroup><thead><tr><th>후보 강사 · 근거</th><th>점수</th><th>일정</th><th>배정</th></tr></thead><tbody>
   ${cs.map(c=>{const h=c.c.find(x=>x.hard);return `<tr><td><label class="cmpk" title="비교에 추가"><input type="checkbox" data-cmp="${c.t.id}" ${(S.ui.cmpSel||{})[c.t.id]?'checked':''}></label> <b class="nowrap">${esc(c.t.name)}</b> ${tGradeChip(c.t,r)}${tKindTxt(c.t)?` ${tKindChip(c.t)}`:''} ${c.app?'<span class="chip app">신청</span>':SA.has(c.t.id)?`<span class="chip sch" title="${esc(schAppsTxt(SA.get(c.t.id)))}">같은 학교 ${esc(schAppsTxt(SA.get(c.t.id)))}</span>`:''}${c.t.isNew&&!c.t.reviewed?' <span class="pill st-wait">신규 · 이력 검토 전</span>':''}<div class="muted small">${esc(c.t.region)} · 배정 ${c.load}일${c.app&&c.app.note?` · "${esc(c.app.note)}"`:''}</div>${c.t.note?`<div class="small lv-info">비고: ${esc(c.t.note)}</div>`:''}<div class="small cand-why">${c.why.map(esc).join(' · ')||'-'}</div></td><td class="score">${c.score}</td>
    <td class="small">${c.hard?`<span class="lv-crit">겹침: ${esc(shortSch(h.x.school))} ${h.days.slice(0,3).map(md).join(', ')}</span>`:c.travel?`<span class="lv-warn">이동 30분 미만: ${esc(shortSch(c.c[0].x.school))}</span>`:'<span class="lv-info">가능</span>'}</td>
    <td class="nowrap">${r.inst===c.t.id?`<button class="btn sm danger" data-act="uninst" data-id="${r.id}">주강사 해제</button>`:`<button class="btn sm ${c.hard?'':'pri'}" data-act="assign" data-id="${r.id}" data-t="${c.t.id}" ${!g?'disabled':''} title="${r.inst?'지금 주강사 대신 이 강사로 바꿉니다':''}">${r.inst?'주강사로 변경':'주강사'}</button>`} ${r.asst===c.t.id?`<button class="btn sm danger" data-act="unasst" data-id="${r.id}">보조 해제</button>`:`<button class="btn sm" data-act="assist" data-id="${r.id}" data-t="${c.t.id}" ${!g||r.inst===c.t.id?'disabled':''}>보조</button>`}</td></tr>`}).join('')||`<tr><td colspan="4" class="muted">${S.ui.onlyApps?'아직 신청한 강사가 없습니다.':(S.ui.allCands&&cq?`「${esc(S.ui.candQ)}」 이름의 강사가 강사 명단에 없습니다. 이름을 다시 확인하거나 기준정보 › 강사 명단에 먼저 등록해 주세요.`:'분야가 맞는 강사가 없습니다. 위 검색 칸에 이름을 넣으면 강사 명단 전체에서 찾습니다.')}</td></tr>`}
   </tbody></table></div>`}
   <div class="row"><button class="btn sm" data-act="open" data-id="${r.id}">상세 · 조건 · 내부 메모</button>
</div>
  </div>`;
}

