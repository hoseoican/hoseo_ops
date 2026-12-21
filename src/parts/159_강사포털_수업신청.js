/* ───────── 강사 포털 수업 신청 (11.473 · 11.475 휴대폰 조건 창 · 20개씩 보기) ─────────
   머리 한 줄(신청 기한 · 모집 · 신청 가능 · 신청함) → 찾기 줄(검색 · 요일 · 조건 n) → 펼치는 조건 → 적용 조건 → 결과 줄(개수 · 정렬 · 목록/달력) → 수업 목록(한 수업 = 한 줄) → 관심 수업 비교 줄
   보조강사는 기존 보조강사 모집 화면(viewTeacherAsst)을 그대로 씀 */
function taFind(f,act){ const nOpt=act.filter(([k])=>!['q','dows'].includes(k)).length;
  return `<div class="ta-find" role="search"><input id="tq" type="search" value="${esc(f.q)}" placeholder="학교 · 프로그램 · 지역 찾기…" autocomplete="off" aria-label="수업 찾기">
    <div class="fchips ta-dow" role="group" aria-label="요일">${[1,2,3,4,5].map(d=>{ const on=f.dows.includes(d); return `<button type="button" class="fchip day ${on?'on':''}" data-act="tf" data-k="dows" data-v="${d}" aria-pressed="${on}">${DOWS[d]}</button>`; }).join('')}</div>
    <button type="button" class="btn sm ta-more${f.open?' on':''}" data-act="tfopen" aria-expanded="${!!f.open}" aria-controls="ta-opt">조건${nOpt?` <b class="ta-n">${nOpt}<span class="sr-only">개 적용</span></b>`:''}</button></div>`; }

/* 휴대폰 판단: 휴대폰은 조건을 아래에서 올라오는 창으로, 달력 보기는 숨김 (11.475) */
const TA_STEP = 20;   /* 목록은 20개씩 보여 줌 */
const taPhone = () => typeof matchMedia==='function'&&matchMedia('(max-width:620px)').matches;
/* 조건: 신청 현황 · 분야 · 프로그램(8개 + 더 보기) · 지역 · 운영 대학 · 시작 시각 · 가능 기간 · 겹침 숨기기
   PC는 찾기 상자 아래로 펼침, 휴대폰은 창(제목 · 닫기 | 조건 | 모두 지우기 · 수업 n개 보기) */
function taOpt(f,all,nShown){ if(!f.open) return ''; const ph=taPhone(), PM=8;
  const cnt=(k,v)=>all.filter(j=>tMatch(j,{...f,[k]:[v]})).length;
  const chip=(k,v,l)=>{ const on=f[k].includes(v), n=cnt(k,v); return `<button type="button" class="fchip ${on?'on':''}" data-act="tf" data-k="${k}" data-v="${esc(v)}" aria-pressed="${on}" ${!on&&!n?'disabled':''}><span class="ta-ct">${esc(l)}</span> <em>${n}</em></button>`; };
  const chips=(k,vals)=>vals.map(([v,l])=>chip(k,v,l)).join('');
  const regions=[...new Set(all.map(j=>rgKey(j.r)||'__none'))].sort((a,b)=>(a==='__none')-(b==='__none')||a.localeCompare(b,'ko'));
  const orgs=[...new Set(all.map(j=>orgOfRow(j.r)))].sort((a,b)=>tOrgIdx(a)-tOrgIdx(b)), b2=all.filter(j=>tMatch(j,{...f,need:''}));
  const pgs=[...new Set(all.map(j=>j.r.prog))].filter(k=>prog(k)).sort((a,b)=>prog(a).name.localeCompare(prog(b).name,'ko',{numeric:true})), pAll=S.ui.taPgAll||pgs.length<=PM+1;
  const pgV=pAll?pgs:pgs.filter((k,i)=>i<PM||f.progs.includes(k));
  const sel=k=>f[k].length?` <span class="ta-sel">${f[k].length}개 선택</span>`:'';
  const row=(l,h,k)=>`<div class="tb-row"><span class="tb-l">${l}${k?sel(k):''}</span>${h}</div>`;
  const body=`${row('신청 현황',`<div class="fchips">${[['','전체',b2.length],...APP_LV.map(([l],i)=>[String(i),l,b2.filter(j=>j.apps===i).length])].map(([v,l,n])=>`<button type="button" class="fchip ${(f.need||'')===v?'on':''}" data-act="tfneed" data-v="${v}" aria-pressed="${(f.need||'')===v}">${l} <em>${n}</em></button>`).join('')}</div>`)}
    ${row('분야',`<div class="fchips">${chips('fields',[...new Set(all.map(j=>prog(j.r.prog).field||'기타'))].sort(fieldCmp).map(v=>[v,v]))}</div>`,'fields')}
    ${row('프로그램',`<div><div class="fchips">${pgV.map(k=>chip('progs',k,prog(k).name)).join('')}</div>${pgV.length<pgs.length?`<button type="button" class="lnk ta-pm" data-act="tapgall" aria-expanded="false">프로그램 ${pgs.length-pgV.length}개 더 보기</button>`:S.ui.taPgAll&&pgs.length>PM+1?'<button type="button" class="lnk ta-pm" data-act="tapgall" aria-expanded="true">접기</button>':''}</div>`,'progs')}
    ${regions.length>1?row('지역',`<div class="fchips">${chips('regions',regions.map(v=>[v,v==='__none'?'지역 미상':v]))}</div>`,'regions'):''}
    ${orgs.length>1?row('운영 대학',`<div class="fchips">${chips('orgs',orgs.map(o=>[o,orgShort(o)]))}</div>`,'orgs'):''}
    ${row('시작 시각',`<div class="fchips">${chips('bands',TBANDS.map(b=>[b[0],b[1]]))}</div>`,'bands')}
    ${row('가능 기간',`<div><div class="fdates"><label class="f">이날부터<input type="date" id="tf-from" value="${esc(f.from)}"></label><label class="f">이날까지<input type="date" id="tf-to" value="${esc(f.to)}"></label></div><p class="ta-hint small muted">수업 기간 전체가 이 안에 드는 수업만 보입니다.</p></div>`)}
    ${row('그 밖에',`<label class="row small ta-ck"><input type="checkbox" data-tflag="hideClash" ${f.hideClash?'checked':''}> 내 일정과 겹치는 수업 숨기기</label>`)}`;
  if(!ph) return `<div class="ta-opt" id="ta-opt">${body}</div>`;
  const an=S.ui.taShIn; S.ui.taShIn=false;   /* 처음 열 때만 올라오는 움직임: 칩을 눌러 다시 그릴 때는 움직이지 않음 */
  return `<div class="ta-sh${an?' in':''}" id="ta-opt"><div class="ta-dim" data-act="tfopen" aria-hidden="true"></div>
   <section class="ta-shp" role="dialog" aria-modal="true" aria-labelledby="ta-shh"><div class="ta-grab" aria-hidden="true"></div>
    <div class="ta-shh"><h2 id="ta-shh">조건</h2><button type="button" class="ta-shx" data-act="tfopen" aria-label="조건 창 닫기">닫기</button></div>
    <div class="ta-shb">${body}</div>
    <div class="ta-shf"><button type="button" class="btn" data-act="tfreset">모두 지우기</button><button type="button" class="btn pri ta-shgo" data-act="tfopen">수업 ${nShown}개 보기</button></div></section></div>`; }

/* 수업 한 줄: 학교 · 학급 | 프로그램 · 분야 | 요일 · 시간 · 기간 · 회차 | 신청 현황 · 신청함/겹침 | 관심 · 자세히 · 신청 */
function taRow(j,stars){ const r=j.r, p=prog(r.prog), on=stars.includes(r.id), rq=[...(j.req||[]),...tEtc(r)], open=canApplyNow(r), dd=d=>d?md(d):'-';
  const st=j.ap?'<span class="chip app">신청함</span>':!open?`<span class="small muted">${applyState(r).st==='before'?'신청 전':'신청 마감'}</span>`:j.cl.length?'<span class="chip x">일정 겹침</span>':'';
  return `<li class="ta-r${j.ap?' ap':''}${j.cl.length&&!j.ap?' cl':''}">
   <div class="ta-a">${tOrgTag(r)}<b class="ta-s" title="${esc(r.school)}">${esc(shortSch(r.school))}</b><span class="small muted">${esc(clsName(r))} · ${esc(rowGrade(r)||'-')} ${esc(String(r.sc.count||r.expected||'-'))}명</span></div>
   <div class="ta-pg"><b>${esc(p.name)}</b>${newTag(p)}<span class="small muted">${esc(p.field||'')}</span></div>
   <div class="ta-w"><span>${daysTxt(r.days)} ${hm(r.ts)}~${hm(r.te)}</span><span class="small muted">${dd(r.start)}~${dd(r.end)} · ${j.n}회 ${j.n*r.perDay}차시</span></div>
   <div class="ta-st">${appBadge(j.apps)}${st}</div>
   <div class="ta-b"><button type="button" class="btn sm ta-star${on?' on':''}" data-act="tstar" data-id="${r.id}" aria-pressed="${on}">${on?'관심 수업':'관심'}</button><button type="button" class="btn sm${j.ap||!open?'':' ta-go'}" data-act="tdetail" data-id="${r.id}">${j.ap||!open?'자세히':'자세히 · 신청'}</button></div>
   ${rq.length?`<div class="ta-q small"><b>학교 요청</b> ${rq.map(esc).join(' · ')}</div>`:''}</li>`; }

function viewTApply(){ const g=tGuard(); if(g) return g; if(tRoleA()) return viewTeacherAsst();
  const t=tMe(), f=tF(), all=tJobs(t), stars=tStars(), A=applyState();
  const shown=tSort(all.filter(j=>tMatch(j,f)),f.sort), act=tActive(f);
  const hiddenClash=f.hideClash?all.filter(j=>j.cl.length&&!j.ap&&tMatch(j,{...f,hideClash:false})).length:0;
  const can=all.filter(j=>!j.ap&&!j.cl.length).length, mine=all.filter(j=>j.ap).length, sN=stars.filter(id=>all.some(j=>j.r.id===id)).length;
  const per=A.st==='open'?`신청 ${A.w&&A.w.to?md(A.w.to)+'까지':'기간 중'}`:A.st==='before'?'신청 전':A.st==='none'?'':'신청 마감';
  const sub=[per,`모집 중 ${all.length}개`,can!==all.length?`신청 가능 ${can}개`:'',mine?`신청함 ${mine}개`:''].filter(Boolean).join(' · ');
  const banner=A.st==='open'||A.st==='none'?'':tApplyBanner(), pg=`stack ta ${tMulti()?bzCls(curBiz()):''}`, bz=tBizTabs(t), sea=tMulti()?(((S.bizInfo||[]).find(x=>x.k===curBiz())||{}).seasonName||''):'';
  const top=s0=>bz?`${pageHead('','수업 신청')}${bz}<p class="tbz-s small muted">${[sea,s0].filter(Boolean).join(' · ')}</p>`:pageHead(s0,'수업 신청');
  if(!all.length) return `<div class="${pg}">${top(per||season().name||'')}${banner}<div class="panel"><div class="th-emp"><b>지금 모집 중인 수업이 없습니다</b><span class="small muted">모집이 시작되면 공지사항과 문자로 안내해 드립니다.</span></div></div></div>`;
  const tl=f.view==='tl'&&!taPhone(), key=JSON.stringify([f,curBiz()].map(x=>x&&x.open!=null?{...x,open:0}:x)); if(S.ui.taKey!==key){ S.ui.taKey=key; S.ui.taN=TA_STEP; } const lim=S.ui.taN||TA_STEP;
  const pills=act.length?`<div class="actf">${act.map(([k,v,l])=>`<button type="button" data-act="tfrm" data-k="${k}" data-v="${esc(v)}" aria-label="${esc(l)} 조건 빼기">${esc(l)}</button>`).join('')}<button type="button" class="lnk small" data-act="tfreset">모두 지우기</button></div>`:'';
  const head=`<div class="ta-rh"><b class="ta-cnt">수업 ${shown.length}개</b>${hiddenClash?`<span class="small muted">일정 겹침 ${hiddenClash}개 숨김</span>`:''}<span class="ta-ctl"><select id="tf-sort" aria-label="정렬">${TSORTS.map(([k,l])=>`<option value="${k}" ${f.sort===k?'selected':''}>${l}</option>`).join('')}</select><span class="seg ta-vw" role="group" aria-label="보기 방식"><button type="button" data-act="tview" data-v="list" class="${f.view!=='tl'?'on':''}" aria-pressed="${f.view!=='tl'}">목록</button><button type="button" data-act="tview" data-v="tl" class="${f.view==='tl'?'on':''}" aria-pressed="${f.view==='tl'}">달력</button></span></span></div>`;
  const list=!shown.length?`<div class="th-emp"><b>조건에 맞는 수업이 없습니다</b>${act.length?'<button type="button" class="btn sm" data-act="tfreset">조건 모두 지우기</button>':''}${hiddenClash?`<span class="small muted">내 일정과 겹치는 ${hiddenClash}개는 숨겨져 있습니다</span>`:''}</div>`
    :tl?tTimeline(shown,t):`<ul class="ta-l">${shown.slice(0,lim).map(j=>taRow(j,stars)).join('')}</ul>${shown.length>lim?`<div class="ta-lm"><span class="small muted">${shown.length}개 중 ${lim}개 표시</span><button type="button" class="btn ta-lmb" data-act="talmore">수업 ${Math.min(TA_STEP,shown.length-lim)}개 더 보기</button></div>`:''}`;
  const cbar=sN?`<div class="cbar"><span>관심 수업 <b>${sN}</b>개</span><button type="button" class="btn sm pri" data-act="tcompare">나란히 비교</button><button type="button" class="btn sm" data-act="tflag" data-k="starOnly" aria-pressed="${!!f.starOnly}">${f.starOnly?'모든 수업 보기':'관심 수업만 보기'}</button><button type="button" class="btn sm" data-act="tstarclear">비우기</button></div>`:'';
  return `<div class="${pg}">${top(sub)}${banner}
   <section class="panel ta-p" aria-label="수업 찾기 조건">${taFind(f,act)}${taOpt(f,all,shown.length)}${pills}</section>
   <section class="panel ta-p" aria-labelledby="ta-h"><h2 id="ta-h" class="sr-only">수업 목록</h2>${head}${list}</section>${cbar}</div>`; }
