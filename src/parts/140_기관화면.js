/* ===== 기관 화면(제출 뒤): 지금 할 일 → 진행 단계 → 학급 → 기관 정보 → 운영 조건 → 문의. 같은 정보는 한 곳에만 ===== */
const sdMd = v => { const t=String(v||'').trim(); let m=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if(m) return `${+m[2]}/${+m[3]}`; m=t.match(/^(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})/); if(m) return `${+m[2]}/${+m[3]}`; m=t.match(/^(\d{1,2})\/(\d{1,2})/); if(m) return `${+m[1]}/${+m[2]}`; return ''; };
function schBadge(r){ if((r.adminEdits||[]).some(a=>!a.seen)) return ['수정 내용 확인','lv-crit'];
  if(r.status==='proposed') return ['운영안 확인 필요','lv-crit']; if(r.status==='blocked') return ['조건 미충족','lv-crit'];
  if(schFin(r)) return ['배치 완료','lv-ok']; if(['fixed','recruit','final'].includes(r.status)) return ['강사 모집 중','lv-warn'];
  if(['confirmed','change'].includes(r.status)) return ['검토 중','muted']; return [stepOf(r)[1],'muted']; }
const schNeedOpen = r => r.status==='proposed'||(r.adminEdits||[]).some(a=>!a.seen);
/* 진행 단계 자료: [{l, done, a(확인 요청 'ask' · 확인 날짜), txt}] */
function schStepData(sch,live){ const N=live.length; if(!N) return [];
  const ack=k=>{ const m=msOf(sch,k), a=msAckOf(sch,k); return !m?'':(a&&a.sig===m.sig)?`확인${sdMd(a.at)?' '+sdMd(a.at):'함'}`:'ask'; };
  const nSub=live.filter(r=>r.sc&&r.sc.at).length, at=live.map(r=>(r.sc||{}).at||'').filter(Boolean).sort().pop()||'';
  const nFix=live.filter(r=>MS_FIX.includes(r.status)).length, nPl=live.filter(r=>schFin(r)&&r.inst).length;
  const st0=live.map(r=>r.start||'9999').sort()[0], today=grToday();
  const S5=[
    {l:'제출',done:nSub===N,txt:nSub===N?(sdMd(at)||'완료'):`${nSub}/${N}${schIsOut()?'개':'학급'}`},
    {l:'운영 확정',done:nFix===N,a:ack('fix'),txt:nFix===N?'완료':nFix?`${nFix}/${N}${schIsOut()?'개':'학급'}`:'검토 중'},
    {l:'강사 배치',done:nPl===N,a:ack('place'),txt:nPl===N?'완료':nPl?`${nPl}/${N}${schIsOut()?'개':'학급'}`:'모집 중'},
    (()=>{ const nC=live.filter(cntDone).length, askd=!!msOf(sch,'cnt'); return {l:'확정 인원',done:nC===N,a:askd&&nC<N?'ask':'',txt:nC===N?'입력 완료':nC?`${nC}/${N}${schIsOut()?'개':'학급'}`:askd?'입력 필요':'운영 전 요청'}; })(),
    (()=>{ const ds=((S.contacts||{})[sch]||{}).docsSent, m=msOf(sch,'docs'), dt=(ds&&ds.date)||(m&&(m.date||m.sig))||''; return {l:'강사 서류',done:!!(ds||m),a:ack('docs'),txt:dt?`발송 ${sdMd(dt)||''}`.trim():(ds||m)?'발송 완료':'준비 중'}; })(),
    {l:'수업 진행',done:st0!=='9999'&&st0<=today,txt:st0==='9999'?'-':st0<=today?'진행 중':`${sdMd(st0)}~`}];
  return S5; }
/* 진행 단계 (11.489): 동그라미 단계 막대. 휴대폰은 지금 단계 한 줄 + 진행 막대 */
function schSteps(sch,live){ const D=schStepData(sch,live); if(!D.length) return '';
  const st=x=>x.a==='ask'?'now':x.done?'done':'', lab=x=>x.a==='ask'?(x.l==='확정 인원'?'입력 필요':'확인 필요'):(x.a&&x.done?x.a:x.txt);
  const ci=Math.max(0,D.findIndex(x=>x.a==='ask')>=0?D.findIndex(x=>x.a==='ask'):D.findIndex(x=>!x.done)), cur=D[ci<0?D.length-1:ci], nd=D.filter(x=>x.done).length;
  return `<section class="panel sstp-w" aria-labelledby="sstp-h"><h2 id="sstp-h" class="sstp-h">진행 단계</h2>
   <ol class="sstp">${D.map((x,i)=>`<li class="sstp-i ${st(x)}"${x===cur?' aria-current="step"':''}><span class="sstp-c" aria-hidden="true">${x.done&&x.a!=='ask'?ico('check'):i+1}</span><b>${esc(x.l)}</b><span class="sstp-t">${esc(lab(x))}</span></li>`).join('')}</ol>
   <div class="sstp-m" aria-hidden="true"><div class="sstp-mt"><b>${D.indexOf(cur)+1}/${D.length} ${esc(cur.l)}</b><span class="${st(cur)==='now'?'lv-crit':''}">${esc(lab(cur))}</span></div><div class="sstp-bar"><i style="width:${Math.round(nd/D.length*100)}%"></i></div></div></section>`; }
/* 기관 화면 틀 (11.489): 홈 · 학급 · 기관 정보 · 문의 · 요청. 처음 입력(open)과 제출 뒤 모두 같은 틀
   실제 기관 담당자는 왼쪽 메뉴(휴대폰은 아래 탭, 072 schNav), 관리자 미리보기는 화면 안 탭 */
function viewSchoolDone(o){ const {sch,rs,c,cFilled,orgBlock,kakaoBlock,headBlock,open}=o, live=rs.filter(r=>r.status!=='cancel'), W=schIsOut()?'수업':'학급';
  const orgs=[...new Set(rs.map(r=>orgFullName(orgOfRow(r))).filter(Boolean))];
  const just=S.ui.justSubmitted===sch, at=rs.filter(r=>r.sc&&r.sc.at).map(r=>r.sc.at).sort().pop()||'';
  const G=open?schGate(sch,rs):0;
  const cur=msBanner(sch,rs,true), T=schTodoItems(sch,rs,c,cFilled).filter(t=>t[0]!=='#msban'&&!(t[0]==='#grpanel'&&cur.includes('data-go="#grpanel"')));
  if(open&&!costOk(c)&&!T.some(t=>t[0]==='#costcard')) T.splice(cFilled?0:1,0,['#costcard','운영 조건 · 비용 안내 확인',`${schIsOut()?'기관':'학교'}에서 진행하실 일을 확인하고 체크해 주세요`]);
  const nTodo=T.length+(cur?1:0);
  const tabOfT=T.map(t=>schTabOf(t[0])), nT=k=>tabOfT.filter(x=>x===k).length;
  const iu=inqList(sch).filter(inqUnread).length, orgN=(cFilled?0:1)+(costOk(c)?0:1)+(fcSch().kakao&&!c.kakao?1:0);
  const TB=[['home','홈',nTodo],['cls',W,nT('cls')],['org','기관 정보',orgN],['inq','문의 · 요청',iu]];
  const tab=TB.some(x=>x[0]===S.ui.schTab)?S.ui.schTab:'home'; S.ui.schTabsOn=true; S.ui.schNav={tab,items:TB};
  const help=S.ui.role==='school'?tHelp(false,true,[...new Set(rs.map(orgOfRow))]):'';
  const body=tab==='home'?`${just?`<div class="donebox"><span class="emb-w" role="img" aria-label="호서대학교"></span><div><b>${ico('check')} 확인 완료 제출이 접수되었습니다.</b><div class="sub">${esc(at)} 제출 · 운영 대학 담당자 화면에 바로 반영되었습니다.</div></div></div>`:''}${schHome(sch,rs,live,T,cur,open)}${tProgLine()}${help}`
    :tab==='cls'?(open?schOpenCls(sch,rs,G):`${fillPanel(rs)}${grPanel(rs)}${schCls(rs,false)}<div class="sdexp">${schExports(rs)}</div>${plSchPanel(sch,rs)}`)
    :tab==='inq'?`${inqPanel(sch,rs)}`
    :`${orgBlock.replace('<span class="stepno">1</span>','')}${kakaoBlock}${open?stepLock(G===1,'담당자 정보를 모두 입력하면 운영 조건 · 비용 안내 확인이 열립니다.',costCard(rs,true,true)):costCard(rs,false)}${help}`;
  const inTabs=!schNavOn()?`<nav class="schtabs" aria-label="기관 화면 메뉴">${TB.map(([k,l,n])=>`<button type="button" class="${k===tab?'on':''}" data-act="schtab" data-v="${k}"${k===tab?' aria-current="page"':''}>${esc(l)}${n?`<i class="bd">${n}</i>`:''}</button>`).join('')}</nav>`:'';
  return `<div class="stack schf">${headBlock}${S.ui.schFull?'<div class="small" style="text-align:right"><button class="lnk" data-act="schfull" data-v="0">간단히 보기</button></div>':''}
   <div class="schf-h"><h1>${esc(sch)}</h1><p class="muted">${esc(season().name)} 앵커늘봄 · 운영 대학 ${esc(orgs.join(' · ')||'호서대학교')} · ${live.length}${schIsOut()?'개 수업':'학급'}</p></div>
   ${inTabs}
   ${tab==='home'?schSteps(sch,live):`<h2 class="sr-only">${esc((TB.find(x=>x[0]===tab)||[])[1]||'')}</h2>`}
   ${body}
   <div class="small muted" style="text-align:center"><button class="lnk" data-act="schfull" data-v="1">예전 화면(모든 칸 펼쳐 보기)</button></div>
  </div>`; }
/* 홈: 지금 할 일(같은 종류는 한 줄) + 학급 한눈에(입력 · 확인할 학급 먼저, PC 6개 · 휴대폰 5개 + 더 보기) */
function schHome(sch,rs,live,T,cur,open){ const W=schIsOut()?'수업':'학급', tg={cls:W,org:'기관 정보',inq:'문의 · 요청',home:'안내'};
  const n=T.length+(cur?1:0), bl=live.filter(r=>r.status==='blocked').length;
  const todo=`<section class="panel tdo sh-todo" aria-labelledby="shtd-h"><h2 id="shtd-h">지금 할 일 ${n?`<span class="tdo-n">${n}</span>`:''}</h2>
    ${cur}${T.map(([go,l,d],i)=>`<div class="tdo-r"><p><span class="ttag ${schTabOf(go)==='cls'?'crit':'warn'}">${esc(tg[schTabOf(go)]||'안내')}</span><b>${esc(l)}</b><span class="small muted">${esc(d)}</span></p><div class="tdo-b"><button class="btn sm${i===0&&!cur?' pri':''}" data-act="todogo" data-go="${esc(go)}">바로 가기</button></div></div>`).join('')}
    ${bl?`<div class="notice bad small" style="margin:0">운영 조건을 충족하지 못한 ${W}이 ${bl}개 있습니다. ${esc(rsOrgS(live))}가 확인한 뒤 연락드립니다.</div>`:''}
    ${!n?`<p class="small" style="margin:0">지금 하실 일은 없습니다. ${schNextMsg(rs)}</p>`:''}</section>`;
  const need=r=>{ const [,bc]=schBadge(r); return bc==='lv-crit'||r.status==='wait'||!!r.reopen; };
  const L=live.slice().sort((a,b)=>(need(b)-need(a))||String(a.start||'').localeCompare(String(b.start||''))), all=!!S.ui.schGlAll, cap=6, more=L.length-cap;
  const cnt={}; L.forEach(r=>{ const [bt,bc]=schBadge(r); const k=r.status==='wait'?'입력 필요':bt; cnt[k]=cnt[k]||[0,r.status==='wait'?'lv-warn':bc]; cnt[k][0]++; });
  const glance=`<section class="panel sh-gl" aria-labelledby="shgl-h"><div class="row between" style="align-items:center"><h2 id="shgl-h">${W} 한눈에 <span class="small muted" style="font-weight:400">${L.length}개</span></h2><button class="btn sm" data-act="schtab" data-v="cls">${W} 전체</button></div>
    ${L.length>2?`<div class="sh-ch">${Object.entries(cnt).map(([k,[v,c]])=>`<span class="${c}">${esc(k)} <b>${v}</b></span>`).join('')}</div>`:''}
    <div class="sh-gll${all?' all':''}${L.length>2?' two':''}">${(all?L:L.slice(0,cap)).map(r=>{ const [bt,bc]=schBadge(r), w=r.status==='wait'; return `<button type="button" class="sdgl" data-act="schgo" data-id="${r.id}"><span><b class="ct">${clsTitleH(r)}</b><span class="small muted">${esc(daysTxt(r.days||[]))} ${r.ts!=null?hm(r.ts):''} · ${esc(sdMd(r.start))}~${esc(sdMd(r.end))}${schFin(r)&&r.inst?' · '+esc(instName(r.inst))+' 강사':''}</span></span><span class="small ${w?'lv-warn':bc}">${esc(w?'입력 필요':bt)}</span></button>`; }).join('')}</div>
    ${more>0?`<button class="btn sh-more" data-act="schglall">${all?'접기':`${W} ${more}개 더 보기`}</button>`:''}${more===-1&&L.length===5?'':''}</section>`;
  return `<div class="sh-grid${L.length<=2?' side':''}">${todo}${glance}</div>`; }
/* 학급 화면 (11.490): 왼쪽 목록 · 오른쪽 고른 학급(탭 4개). 휴대폰은 목록 → 학급 화면(‹ 학급 목록)
   open = 처음 입력 · 수정 요청 중(아래 고정 줄에 남은 칸 · 다음 학급 · 확인 완료 제출) */
const scNeed = r => r.status==='wait'||!!r.reopen||schNeedOpen(r)||r.status==='blocked';
function rowMiss(r){ if(!(r.status==='wait'||r.reopen)) return []; const sc=r.sc||{}, F=fcOf(r), FF=F.fields, M=[], has=v=>!(v==null||String(v).trim()==='');
  if(FF.grade&&FF.grade.on&&FF.grade.req&&!(ruleRow(r)&&outCx(r))&&gradeMiss(sc)) M.push(FF.grade.l||'학년');
  if(FF.sp&&FF.sp.on&&FF.sp.req&&spMiss(sc)) M.push(FF.sp.l||'특수학생 여부');
  [['room'],['count'],['multi'],['reqEtc'],['changeReq']].forEach(([k])=>{ const x=FF[k]; if(x&&x.on&&x.req&&!has(sc[k])) M.push(x.l); });
  (F.custom||[]).forEach(c=>{ if(c.req&&!has((sc.cx||{})[c.id])) M.push(c.l); });
  if(condState(r).unanswered) M.push('운영 조건');
  return M; }
function schCls(rs,open){ const U=S.ui, W=schIsOut()?'수업':'학급', live=rs.filter(r=>r.status!=='cancel'), FC=fcSch();
  const L=live.slice().sort((a,b)=>(scNeed(b)-scNeed(a))||String(a.start||'').localeCompare(String(b.start||''))||(a.ts||0)-(b.ts||0));
  const nNeed=L.filter(scNeed).length, f=['all','need','rest'].includes(U.scF)?U.scF:'all';
  const LL=f==='need'?L.filter(scNeed):f==='rest'?L.filter(r=>!scNeed(r)):L;
  const r=L.find(x=>x.id===U.schSel)||L.find(scNeed)||L[0]; if(!r) return `<div class="panel muted">${W}이 없습니다.</div>`; U.schSel=r.id;
  const lab=x=>x.status==='wait'?['입력 필요','lv-warn']:schBadge(x), nL=open?['입력 필요','제출함']:['확인 필요','진행 중'];
  const list=`<section class="panel sc-l" aria-label="${W} 목록"><div class="sc-f" role="group" aria-label="${W} 거르기">${[['all','전체',L.length],['need',nL[0],nNeed],['rest',nL[1],L.length-nNeed]].map(([k,l,n])=>`<button type="button" class="${f===k?'on':''}" data-act="scf" data-v="${k}" aria-pressed="${f===k}">${l} ${n}</button>`).join('')}</div>
    <ul class="sc-ul">${LL.map(x=>{ const [bt,bc]=lab(x), on=x===r; return `<li><button type="button" class="sc-i${on?' on':''}" data-act="schsel" data-id="${x.id}"${on?' aria-current="true"':''}><b class="ct">${clsTitleH(x)}</b><span class="small muted">${esc(daysTxt(x.days||[]))} ${x.ts!=null?hm(x.ts):''} · ${esc(rowGrade(x)||'-')} · ${esc(sdMd(x.start))}~${esc(sdMd(x.end))}</span><span class="sc-st small ${bc}">${esc(bt)}</span></button></li>`; }).join('')||`<li class="small muted" style="padding:10px">해당하는 ${W}이 없습니다.</li>`}</ul></section>`;
  const T=[['info','운영 정보'],['sched','<span class="sc-lg">수업 </span>일정 · 휴강'],['inst','배치 강사'],['log','요청 · 기록']], tb=T.some(x=>x[0]===U.scTab)?U.scTab:'info';
  const M=rowMiss(r), i=L.indexOf(r), [bt,bc]=lab(r), p=prog(r.prog)||{};
  const ref=`<div class="sc-ref"><b>${isOut(r)?'신청 내용':'교육청 신청 내용'}</b> · ${esc((prog(r.origProg)||p).name||'')} · ${esc(r.gradeSrc!=null?r.gradeSrc:r.grade)||'학년 없음'} · ${[ymd(r.src.start)+'~'+ymd(r.src.end),[r.src.days,r.src.time].filter(x=>String(x||'').trim()).join(' '),r.expected?'예상 '+r.expected+'명':'',r.room].filter(x=>String(x||'').trim()).map(esc).join(' · ')}${r.status==='wait'?' — 바뀐 것만 고쳐 주세요':''} <details class="sc-refd"><summary>자세히</summary>${scRef(r)}</details></div>`;
  const pane=tb==='info'?`${scNotes(r)}${scMatch(r,true)}${ref}${scForm(r)}`
    :tb==='sched'?scCal(r)
    :tb==='inst'?(schFin(r)&&r.inst?`<div class="instband">${schInstLine(r.inst,'배치 강사')}${r.asst?schInstLine(r.asst,'보조강사'):''}</div>`:`<p class="muted" style="margin:0">아직 배치된 강사가 없습니다. 강사 배치가 끝나면 이곳에 이름과 연락처가 보입니다.</p>`)
    :`${scReq(r)}${scChg(r)}${thread(r)}`;
  const nextN=L.find((x,j)=>j>i&&scNeed(x))||L.find((x,j)=>j<i&&scNeed(x)), nWait=live.filter(x=>x.status==='wait'||x.reopen).length;
  const c=contactOf(S.ui.school), bad=live.filter(x=>(x.status==='wait'||x.reopen)&&ruleRow(x)&&!outCx(x)&&outBad(x));
  const foot=open&&nWait?`<div class="sc-foot">${bad.length&&FC.texts.warn?`<div class="notice bad small" style="margin:0;flex-basis:100%">${esc(FC.texts.warn).replace('{n}',bad.length).replace('{목록}',bad.map(x=>esc(clsName(x))).join(', '))}</div>`:''}
    ${FC.texts.agree?`<label class="row small" style="gap:6px;align-items:flex-start;flex-basis:100%"><input type="checkbox" data-c="orAgree" ${c.orAgree?'checked':''}> <span>${esc(FC.texts.agree)}</span></label>`:''}
    <span class="sc-ms small ${M.length?'lv-crit':'muted'}" aria-live="polite">${M.length?`입력할 칸: ${esc(M.join(' · '))}`:`제출 전 ${W} ${nWait}개`}</span>
    ${nextN?`<button type="button" class="btn" data-act="schsel" data-id="${nextN.id}">다음 ${W} ›</button>`:''}<button class="btn pri" data-act="submit">${esc(FC.texts.submitTitle||'확인 완료 제출')}</button></div>`:'';
  const det=`<section class="panel sc-d" aria-labelledby="sc-dh"><button type="button" class="sc-back" data-act="schselx">‹ ${W} 목록 <span class="muted">${i+1} / ${L.length}</span></button>
    <div class="sc-dh"><div style="min-width:0"><h2 id="sc-dh" tabindex="-1">${esc(clsTitle(r))}</h2><p class="small muted">${esc(rowGrade(r)||'-')} · ${esc(String((r.sc||{}).count||r.expected||'-'))}명 · ${esc(daysTxt(r.days||[]))} ${r.ts!=null?hm(r.ts)+'~'+hm(r.te):''} · ${esc(sdMd(r.start))}~${esc(sdMd(r.end))}</p></div><span class="sc-pill ${M.length?'need':bc}">${M.length?`필수 ${M.length}칸 남음`:esc(bt)}</span></div>
    <div class="sc-tabs" role="group" aria-label="${W} 정보 나누어 보기">${T.map(([k,l])=>`<button type="button" class="${k===tb?'on':''}" data-act="sctab" data-v="${k}"${k===tb?' aria-current="true"':''}>${l}</button>`).join('')}</div>
    <div class="sc-p stack">${pane}</div>${foot}</section>`;
  return `<div class="sc-md${U.schSelM?' dopen':''}">${list}${det}</div>`; }
/* 처음 입력 때 학급 탭: 빠진 정보 · 운영안 · 학급 카드 · 제출 (기관 정보를 먼저 마쳐야 열림) */
function schOpenCls(sch,rs,G){
  const lockMsg=G===1?'기관 정보에서 담당자 정보와 운영 조건 · 비용 안내 확인을 마치면 입력이 열립니다.':'기관 정보의 운영 조건 · 비용 안내 항목에 모두 체크하면 입력이 열립니다.';
  return `${fillPanel(rs)}${grPanel(rs)}
   ${G&&G<3?`<div class="notice small row between" style="align-items:center;gap:8px"><b>${lockMsg}</b><button class="btn sm pri" data-act="schtab" data-v="org">기관 정보로 가기</button></div>`:''}
   ${stepLock(G&&G<3,'',schCls(rs,true))}
   ${plSchPanel(sch,rs)}`; }
/* 할 일 항목이 있는 탭 */
const schTabOf = g => ['#inqpanel'].includes(g)?'inq':['#cpanel','#costcard','#sdorg'].includes(g)?'org':g==='#msban'?'home':'cls';
document.addEventListener('toggle',e=>{ const d=e.target; if(d&&d.classList&&d.classList.contains('sdgrp')){ (S.ui.schGrp=S.ui.schGrp||{})[d.dataset.grp]=d.open; } if(d&&d.id==='costcard') S.ui.costOpen=d.open; },true);
/* 담당자 정보 입력 완료: 주소 · 지역 · 동의 여부와 그에 따른 연락처 */
const contactDone = c => addrOk(c)&&(!needArea()||areaOk(c))&&(c.consent==='yes'?!!(String(c.name||'').trim()&&String(c.phone||'').trim()&&String(c.mobile||'').trim()&&String(c.email||'').trim()):c.consent==='no'?!!(String(c.phone||'').trim()&&String(c.email||'').trim()):false);
/* 처음 입력 순서 잠금: ① 담당자 정보 → ② 운영 조건 · 비용 안내 확인 → ③ 학급별 운영 정보 → ④ 제출. 앞 단계를 마쳐야 다음 단계가 열림
   0 = 잠금 없음(처음 입력이 아님), 1 = ①부터, 2 = ②부터, 3 = 모두 열림 */
function schGate(sch,rs){ if(S.ui.role!=='school'&&!S.ui.preview) return 0; const R=rs||S.rows.filter(r=>r.school===sch); if(!R.some(r=>r.status==='wait')) return 0; const c=contactOf(sch); return !contactDone(c)?1:!costOk(c)?2:3; }
const stepLock = (on,msg,html) => on?`${msg?`<div class="notice small" style="margin:0"><b>${msg}</b></div>`:''}<div class="steplock" inert aria-disabled="true">${html}</div>`:html;
function viewSchool(){
  const rows=liveRows(), schools=[...new Set(rows.map(r=>r.school))].sort((a,b)=>a.localeCompare(b,'ko'));
  const sch=schools.includes(S.ui.school)?S.ui.school:(schools.find(s=>rows.some(r=>r.school===s&&r.status==='proposed'))||schools[0]);
  S.ui.school=sch; const rs=rows.filter(r=>r.school===sch), c=contactOf(sch), ss=season();
  const open=rs.some(r=>r.status==='wait'||r.reopen);
  const props=rs.filter(r=>r.status==='proposed');
  /* 기관 주소: 모든 사업 · 모든 기관이 받음(이미 제출한 기관도 비어 있으면 다음 로그인 때). 운영 목록에 학교 주소가 있으면 미리 채움(addrFrom) */
  if(!c.addrDo){ const a0=(S.addr||{})[sch]||(rs.find(r=>r.addr)||{}).addr; if(a0){ const g0=addrGuess(a0); if(g0.addrDo&&g0.addrSi&&String(g0.addrRest||'').trim()){ Object.assign(c,{addrDo:g0.addrDo,addrSi:g0.addrSi,addrRest:g0.addrRest,addrFrom:'list'}); c.addr=addrJoin(c); } } }
  const cAddr=addrOk(c);
  const cFilled=contactDone(c);
  const tagOf=s=>{const st=rows.filter(r=>r.school===s);return st.some(r=>r.status==='proposed')?' · 운영안 도착':st.some(r=>r.status==='blocked')?' · 조건 미충족':st.every(r=>r.status==='wait')?' · 확인 전':'';};
  if(S.ui.cEditSch!==sch){ S.ui.cEditSch=sch; S.ui.cEdit=!cFilled; }
  const orgBlock=`   ${cFilled&&!S.ui.cEdit?`<div class="panel stack" id="cpanel"><div class="row between" style="align-items:flex-start"><div><h3><span class="stepno">1</span>담당자 정보 <span class="lv-ok small" style="font-weight:600">입력 완료</span></h3>
     ${needArea()?`<div class="small" style="margin-top:4px">지역 구분: <b>${esc(c.area||'')}</b></div>`:''}<div class="small" style="margin-top:4px">${schIsOut()?'기관':'학교'} 주소: <b>${esc(c.addr||addrJoin(c))}</b>${c.addrFrom==='list'?' <span class="muted">· 운영 목록 주소로 채움 · 다르면 「수정」</span>':''}</div><div class="small" style="margin-top:4px"><b>${esc(c.consent==='yes'?c.name:'학교 대표 연락처')}</b> · <span class="mono">${esc(cPhones(c))}</span> · ${esc(c.email)}</div>
     <div class="muted small">개인정보 수집·이용 ${c.consent==='yes'?'동의':'미동의'} · 이미 등록된 정보입니다. 바뀐 내용이 있을 때만 「수정」을 눌러 주세요.</div></div>
     <button class="btn sm" data-act="cedit">수정</button></div>
    ${c.share&&c.consent==='yes'?`<div class="small">강사에게 연락처 제공: <b>${c.share==='yes'?'동의함':'동의하지 않음'}</b> <span class="muted">· 바꾸려면 「수정」</span></div>`:`${c.consent==='yes'?`<div class="conds"><div class="conds-h"><span>개인정보 제3자 제공 동의 (선택)</span>${c.share==='yes'?'<span class="lv-ok">동의함</span>':c.share==='no'?'<span class="muted">동의하지 않음</span>':''}</div>
     <div style="padding:10px 12px"><dl class="kv small"><dt>제공받는 자</dt><dd>해당 학교(기관) 수업에 배정된 강사</dd><dt>제공 목적</dt><dd>수업 준비·운영 연락</dd><dt>제공 항목</dt><dd>담당자 이름, 내선번호, 휴대폰번호</dd><dt>보유·이용 기간</dt><dd>해당 차수 수업 종료 시까지</dd><dt>동의 거부 권리</dt><dd>동의하지 않아도 됩니다. 이 경우 강사는 이 수업의 운영 대학 담당자를 통해 연락합니다.</dd></dl>
      <div class="yn" style="margin-top:8px"><label><input type="radio" name="c-share" id="c-share-y" data-c="share" value="yes" ${c.share==='yes'?'checked':''}>동의합니다</label><label><input type="radio" name="c-share" id="c-share-n" data-c="share" value="no" ${c.share==='no'?'checked':''}>동의하지 않습니다</label></div></div></div>`:''}`}
   </div>`:`<div class="panel stack" id="cpanel"><div><h3 class="row between"><span><span class="stepno">1</span>담당자 정보</span>${cFilled?'<button class="btn sm" data-act="cedit-done">다 고쳤어요 · 접기</button>':''}</h3><div class="muted small" style="margin-top:2px">강사 배정과 일정 안내를 받을 분입니다. 개인정보 동의 후 <b>내선번호 · 휴대폰번호 · 이메일</b>을 적어 주세요. 담당자가 바뀌면 여기서 고쳐 주세요.</div></div>
    <div class="conds"><div class="conds-h"><span>${schIsOut()?'기관':'학교'} 주소 (필수)</span>${cAddr?'<span class="lv-ok">입력됨</span>':'<span class="lv-warn">입력 필요</span>'}</div>
     <div style="padding:10px 12px">${addrFields(c)}<div class="small muted" style="margin-top:6px">강사 배치 지역과 지역규모 판정에 씁니다.${c.addrFrom==='list'?' 운영 목록의 학교 주소로 미리 채웠습니다. 다르면 고쳐 주세요.':''}</div></div></div>
    ${needArea()?`<div class="fgrid">${areaField('c',c,true)}</div>`:''}
    <div class="conds"><div class="conds-h"><span>개인정보 수집·이용 동의 (필수)</span>${c.consent==='yes'?'<span class="lv-ok">동의함</span>':c.consent==='no'?'<span class="lv-warn">동의하지 않음</span>':'<span class="lv-warn">선택 필요</span>'}</div>
     <div style="padding:10px 12px"><dl class="kv small">
      <dt>수집 목적</dt><dd>${esc(ss.name)} 앵커늘봄 프로그램 운영 연락 (강사 배정·일정 안내, 운영 관련 이메일 발송, 긴급 시 전화 연락)</dd>
      <dt>수집 항목</dt><dd>필수: 담당자 이름, 내선번호(업무 전화), 휴대폰번호, 이메일</dd>
      <dt>보유·이용 기간</dt><dd>${esc(S.retention)} 파기 (담당자가 바뀌면 이전 담당자 정보는 바로 삭제)</dd>
      <dt>동의 거부 권리</dt><dd>동의하지 않을 수 있습니다. 동의하지 않으면 담당자 이름 없이 학교 대표번호와 학교 대표 이메일로만 연락드리며, 개별 안내가 늦어질 수 있습니다.</dd></dl>
      <div class="yn" style="margin-top:8px"><label><input type="radio" name="c-consent" id="c-consent-y" data-c="consent" value="yes" ${c.consent==='yes'?'checked':''}>동의합니다</label><label><input type="radio" name="c-consent" id="c-consent-n" data-c="consent" value="no" ${c.consent==='no'?'checked':''}>동의하지 않습니다</label></div></div></div>
    ${c.consent==='yes'?`<div class="conds"><div class="conds-h"><span>개인정보 제3자 제공 동의 (선택)</span>${c.share==='yes'?'<span class="lv-ok">동의함</span>':c.share==='no'?'<span class="muted">동의하지 않음</span>':''}</div>
     <div style="padding:10px 12px"><dl class="kv small"><dt>제공받는 자</dt><dd>해당 학교(기관) 수업에 배정된 강사</dd><dt>제공 목적</dt><dd>수업 준비·운영 연락</dd><dt>제공 항목</dt><dd>담당자 이름, 내선번호, 휴대폰번호</dd><dt>보유·이용 기간</dt><dd>해당 차수 수업 종료 시까지</dd><dt>동의 거부 권리</dt><dd>동의하지 않아도 됩니다. 이 경우 강사는 이 수업의 운영 대학 담당자를 통해 연락합니다.</dd></dl>
      <div class="yn" style="margin-top:8px"><label><input type="radio" name="c-share" id="c-share-y" data-c="share" value="yes" ${c.share==='yes'?'checked':''}>동의합니다</label><label><input type="radio" name="c-share" id="c-share-n" data-c="share" value="no" ${c.share==='no'?'checked':''}>동의하지 않습니다</label></div></div></div>`:''}
    ${c.consent==='yes'?`<div class="fgrid"><label class="f">담당자 이름 *<input id="c-name" data-c="name" value="${esc(c.name)}" autocomplete="off"></label><label class="f">내선번호 (업무 전화) *<input id="c-phone" data-c="phone" value="${esc(c.phone)}" placeholder="041-000-0000" inputmode="tel" autocomplete="off"></label><label class="f">휴대폰번호 *<input id="c-mobile" data-c="mobile" value="${esc(c.mobile||'')}" placeholder="010-0000-0000" inputmode="tel" autocomplete="off"></label><label class="f">이메일 *<input id="c-email" data-c="email" type="email" value="${esc(c.email)}" placeholder="name@school.kr" inputmode="email" autocomplete="off"></label></div>`
     :c.consent==='no'?`<div class="fgrid"><label class="f">학교 대표번호 *<input id="c-phone" data-c="phone" value="${esc(c.phone)}" placeholder="041-000-0000" inputmode="tel" autocomplete="off"></label><label class="f">학교 대표 이메일 *<input id="c-email" data-c="email" type="email" value="${esc(c.email)}" inputmode="email" autocomplete="off"></label></div>`:''}
   </div>`}
   ${(()=>{ const c=contactOf(S.ui.school), W=schIsOut()?'기관(센터)':'학교', nf=c.nameFix&&c.nameFix!==S.ui.school; return `<div class="panel stack" style="gap:6px"><h3>${W} 이름</h3><input id="c-namefix" data-c="nameFix" value="${esc(c.nameFix||S.ui.school)}" ${open?'':'disabled'} aria-label="${W} 이름">${nf?`<div class="small muted">수정 요청: ${esc(S.ui.school)} → ${esc(c.nameFix)} · 운영기관 확인 후 반영됩니다</div>`:''}</div>`; })()}
   ${schIsOut()?(()=>{ const c=contactOf(S.ui.school); return `<div class="panel stack" style="gap:6px"><h3>기관 주소 <span class="lv-crit small">*</span></h3>${addrFields(c,!open)}${c.addr&&!addrOk(c)?`<div class="small muted">예전에 입력한 주소: ${esc(c.addr)}</div>`:''}</div>`; })():''}`;
  const kakaoBlock=`   ${fcSch().kakao?`<div class="panel stack"><div><h3>${esc(ss.name)} 단체 카톡방 입장 </h3>
     <div class="small" style="margin-top:4px">운영 공지는 <b>단체 카톡방과 이메일</b>로 안내합니다. 꼭 입장해 주세요. ${qt(['일정 변경·강사 배정·서류 제출 공지가 카톡방으로 전달됨','개별 확인 내용은 담당자 이메일로','입장 후 「○○초 입장했습니다」라고 남기기'])}</div></div>
     ${kakaoOf(schIsOut(),ss)?`<div class="row"><a class="btn pri" href="${esc(kakaoOf(schIsOut(),ss))}" target="_blank" rel="noopener">카톡방 입장하기</a><span class="mono small" style="word-break:break-all">${esc(kakaoOf(schIsOut(),ss))}</span><button class="btn sm" data-act="copylink">링크 복사</button></div>`:''}
     <label class="row small"><input type="checkbox" id="c-kakao" data-c="kakao" ${c.kakao?'checked':''}> 단체 카톡방에 입장했습니다</label></div>`:''}`;
  const headBlock=`${S.ui.preview?`<div class="notice bad" style="position:sticky;top:0;z-index:5"><b>관리자 미리보기</b> · ${esc(sch)} 담당자에게 보이는 화면입니다. 여기서 입력하거나 누른 내용은 저장·제출되지 않습니다.</div>`:''}${S.ui.role==='school'?instManBox():''}
   <div class="notice">학교 담당자가 문자로 받은 <b>확인 링크</b>로 들어왔을 때 보이는 화면입니다. 시연을 위해 학교를 고를 수 있게 했고, 실제로는 자기 학교만 보입니다.
     <div class="row" style="margin-top:8px"><select id="pickSchool" aria-label="학교 선택">${schools.map(s=>`<option ${s===sch?'selected':''} value="${esc(s)}">${esc(s)}${tagOf(s)}</option>`).join('')}</select></div></div>
`;
  if(!S.ui.schFull) return viewSchoolDone({sch,rs,c,cFilled,ss,orgBlock,kakaoBlock,headBlock,open});
  return `<div class="stack">${headBlock}
   <div class="row between"><div class="titled"><span class="emb" role="img" aria-label="호서대학교"></span><div><h2>${esc(sch)}</h2><div class="muted small">${esc(season().name)} 앵커늘봄 · 운영기관 ${esc([...new Set(rs.map(r=>orgFullName(orgOfRow(r))).filter(Boolean))].join(' · ')||'호서대학교')} · ${rs.length}학급 (학급마다 따로 입력해 주세요)</div></div></div>
    <div class="row">${[...new Set(rs.map(r=>r.status))].map(stPill).join('')}</div></div>
   ${schTodo(sch,rs,c,cFilled)}
   ${msBanner(sch,rs)}
   ${progressPanel(sch,rs)}
   ${tProgLine()}
   ${fillPanel(rs)}
   ${orgBlock}
   ${grPanel(rs)}
   ${(()=>{ const G=schGate(sch,rs); S.ui.gateK=G; if(!G) return ''; return stepLock(G<2,'① 담당자 정보를 모두 입력하면 ② 운영 조건 · 비용 안내 확인이 열립니다.',costCard(rs,open,true)); })()}
   ${stepLock(schGate(sch,rs)&&schGate(sch,rs)<3,schGate(sch,rs)<2?'① 담당자 정보와 ② 운영 조건 · 비용 안내 확인을 마치면 학급별 운영 정보 입력이 열립니다.':'② 운영 조건 · 비용 안내의 확인 항목에 모두 체크하면 학급별 운영 정보 입력이 열립니다.',`
   <div><h3><span class="stepno">${schGate(sch,rs)?3:2}</span>학급별 운영 정보 확인 <span class="muted small" style="font-weight:400">· ${rs.length}학급</span></h3><div class="muted small" style="margin-top:2px">${open?`학급마다 인원·교실·일정 확인, 운영 조건에 답하기 ${qt(['예: 태블릿 제공 여부','입력한 내용은 자동으로 임시 저장'])}`:`제출한 내용과 진행 상황 ${qt('강사 배치가 끝나면 학급 카드 아래에 확정 내용과 배치 강사가 나옴')}`}</div></div>
   ${props.length?`<div class="notice"><b>운영안이 도착했습니다.</b> 학급별로 프로그램, 기간, 요일·시간, 인원을 보고 수락하거나 조정을 요청해 주세요. 수락하면 운영이 확정되고 강사 배치가 시작됩니다.</div>`:''}
   ${rs.map((r,i)=>schoolCard(r,i+1,rs.length)).join('')}
   ${schGate(sch,rs)?'':costCard(rs,open)}
   ${open?(()=>{ const FC=fcSch(), c=contactOf(S.ui.school), wr=rs.filter(r=>(r.status==='wait'||r.reopen)), bad=wr.filter(r=>ruleRow(r)&&!outCx(r)&&outBad(r));
      return `<div class="panel stack"><div class="row between" style="align-items:center"><div><h3><span class="stepno">${schGate(sch,rs)?4:3}</span>${esc(FC.texts.submitTitle||'확인 완료 제출')}</h3>${FC.texts.submitHelp?`<div class="muted small" style="margin-top:2px">${esc(FC.texts.submitHelp)}</div>`:''}</div><button class="btn pri" data-act="submit">${esc(FC.texts.submitTitle||'확인 완료 제출')}</button></div>
       ${bad.length&&FC.texts.warn?`<div class="notice bad small">${esc(FC.texts.warn).replace('{n}',bad.length).replace('{목록}',bad.map(x=>esc(clsName(x))).join(', '))}</div>`:''}
       ${FC.texts.agree?`<label class="row small" style="gap:6px;align-items:flex-start"><input type="checkbox" data-c="orAgree" ${c.orAgree?'checked':''}> <span>${esc(FC.texts.agree)}</span></label>`:''}</div>`; })():''}`)}
   ${kakaoBlock}
   ${plSchPanel(sch,rs)}
   ${inqPanel(sch,rs)}
   ${S.ui.role==='school'?tHelp(false,true,[...new Set(rs.map(orgOfRow))]):''}
  </div>`;
}
/* 학교 화면: 제출 후 진행 상황 */
const STEPS=['학교 확인','운영 조건 확인','호서대 검토','운영 확정 · 강사 모집','강사 배치'];
function stepOf(r){
  if(r.status==='wait') return [0,'입력 중'];
  if(r.reopen) return [0,`${rOrgS(r)} 수정 요청 · 고친 뒤 다시 제출해 주세요`];
  if(r.status==='blocked') return [1,'조건 미충족 · 대체 프로그램 안내 예정'];
  if(r.status==='confirmed') return gate(r)?[2,`${rOrgS(r)}가 제출 내용 검토 중`]:[1,`${rOrgS(r)}가 운영 조건 확인 중`];
  if(r.status==='proposed') return [2,'운영안 도착 · 수락 또는 조정 요청 필요'];
  if(r.status==='change') return [2,'조정 요청 검토 중'];
  if(r.status==='fixed') return [3,'운영 확정 · 강사 모집 준비 중'];
  if(r.status==='recruit') return [3,'운영 확정 · 강사 모집 중'];
  if(r.status==='final'&&r.schPend) return [3,'운영 확정 · 강사 모집 중'];
  if(r.status==='final') return [4,'강사 배치 완료'];
  return [-1,'운영 취소'];
}
function schNextMsg(rs){ const prop=rs.filter(r=>r.status==='proposed').length, bl=rs.filter(r=>r.status==='blocked').length, open=rs.filter(r=>r.status==='wait'||r.reopen).length, fin=rs.every(r=>(schFin(r)||r.status==='cancel'));
  const unseen=rs.filter(r=>(r.adminEdits||[]).some(a=>!a.seen)).length, reo=rs.filter(r=>r.reopen).length;
  const ON=rsOrgS(rs), fixedN=rs.filter(r=>['fixed','recruit'].includes(r.status)).length;
  return reo ? `<b>${ON}가 ${reo}개 학급에 수정을 요청했습니다.</b> 학급 카드의 요청 내용을 보고 고친 뒤 다시 제출해 주세요.` : unseen ? `<b>${ON}가 협의 후 수정한 내용이 있습니다.</b> 학급 카드에서 확인하고 '수정 내용 확인했습니다'를 눌러 주세요.` : prop ? `<b>운영안이 도착했습니다.</b> 아래 학급 카드에서 운영 내용을 보고 <b>수락</b> 또는 <b>조정 요청</b>을 눌러 주세요.`
    : fin ? '모든 학급의 강사 배치가 끝났습니다. 배치 강사 연락처는 아래 표에서 바로 확인할 수 있습니다. 휴강이 생기면 학급 카드 달력에 표시하고, <b>배치 강사와 운영 대학 담당자에게도 꼭 직접 연락해 알려 주세요.</b>'
    : fixedN&&!open ? `운영이 확정되었습니다. ${ON}가 강사를 배치하고 있으며, <b>배치가 끝나면 단체 카톡방과 이메일로 알려 드립니다.</b>`
    : open ? '아직 제출하지 않은 학급이 있습니다. 아래에서 입력을 마치고 확인 완료 제출을 눌러 주세요.'
    : `${ON}가 제출 내용과 운영 조건을 검토하고 있습니다. <b>운영이 확정되고 강사 배치가 끝나면 단체 카톡방과 이메일로 알려 드립니다.</b> 이 화면은 같은 링크로 언제든 다시 열어 볼 수 있습니다.`;; }
function schExports(rs){ return `${(()=>{ const fin=rs.filter(schFin), all=fin.length&&fin.length===rs.length;
     if(!fin.length) return `<div class="row"><button class="btn sm" data-act="sexport">제출 내용 엑셀로 저장</button></div>`;
     return `<div class="sops"><div><b>운영현황 엑셀</b><div class="small muted">${all?'모든 학급의':`강사 배치가 끝난 ${fin.length}학급의`} 최종 운영 내용(일정·수업일·배치 강사 연락처)이 운영현황 양식으로 담깁니다.${all?'':` 나머지 ${rs.length-fin.length}학급은 배치가 끝나면 추가됩니다.`}</div><span class="small muted" id="smsg"></span></div><div class="row" style="gap:6px"><button class="btn pri sm" data-act="sopsx">운영현황 엑셀 다운로드 (${fin.length}학급)</button>${all?'':'<button class="btn sm" data-act="sexport" title="제출한 일정·운영 조건 답변·요청사항">제출 내용 엑셀</button>'}</div></div>`; })()}
   ${kitLink()?`<div class="sops"><div><b>교구재 목록</b></div><a class="btn sm" href="${esc(kitLink())}" target="_blank" rel="noopener">교구재 목록 보기 ${ico('ext')}</a></div>`:''}`; }
function progressPanel(sch,rs){
  const done=rs.filter(r=>r.sc.at); if(!done.length) return '';
  const at=done.map(r=>r.sc.at).sort().slice(-1)[0], just=S.ui.justSubmitted===sch;
  const open=rs.filter(r=>r.status==='wait'||r.reopen).length, prop=rs.filter(r=>r.status==='proposed').length, bl=rs.filter(r=>r.status==='blocked').length, fin=rs.every(r=>(schFin(r)||r.status==='cancel'));
  const unseen=rs.filter(r=>(r.adminEdits||[]).some(a=>!a.seen)).length, reo=rs.filter(r=>r.reopen).length;
  const ON=rsOrgS(rs), fixedN=rs.filter(r=>['fixed','recruit'].includes(r.status)).length;
  const next = schNextMsg(rs);
  return `<div class="panel stack progress ${just?'just':''}">
   ${just?`<div class="donebox"><span class="emb-w" role="img" aria-label="호서대학교"></span><div><b>${ico('check')} 확인 완료 제출이 접수되었습니다.</b><div class="sub">${esc(at)} 제출 · 호서대 담당자 화면에 바로 반영되었습니다.</div></div></div>`:`<div class="row between"><h3>진행 상황</h3><span class="muted small">마지막 제출 ${esc(at)}</span></div>`}
   ${bl&&schIsOut()?`<div class="notice bad">운영 조건을 충족하지 못한 학급이 ${bl}개 있습니다. 호서대가 확인한 뒤 연락드립니다. 조건을 맞출 수 없으면 학급 카드에서 「운영 취소」를 알려 주세요.</div>`:''}   ${bl&&!schIsOut()?`<div class="notice bad">운영 조건을 충족하지 못한 학급이 ${bl}개 있습니다. 호서대에서 대체 프로그램을 안내드립니다. 학급 카드에서 희망 대체 프로그램을 골라 두시면 더 빨리 진행됩니다.</div>`:''}
   <div class="small">${next}</div>
   <ol class="steps">${STEPS.map((t,i)=>{const n=rs.filter(r=>stepOf(r)[0]===i).length, reached=rs.some(r=>stepOf(r)[0]>=i);return `<li class="${reached?'on':''}"><span>${i+1}</span>${t}${n?` <em>${n}</em>`:''}</li>`}).join('')}</ol>
   <div class="tw"><table><tbody>${rs.map(r=>{const [i,t]=stepOf(r);return `<tr><td>${esc(clsName(r))}<div class="muted small">${esc(prog(r.prog).name)}</div></td><td class="small">${i>=0?`${i+1}단계 · `:''}${esc(t)}</td><td class="pinst">${r.inst&&schFin(r)?`${schInstLine(r.inst,'강사')}${r.asst?schInstLine(r.asst,'보조'):''}`:'<span class="muted small">배치 전</span>'}</td></tr>`}).join('')}</tbody></table></div>
   ${schExports(rs)}
   ${!open?'':''}
  </div>`;
}
/* 필수 조건을 충족하지 못할 때 고를 수 있는 대체 프로그램: 같은 필수 조건(예: 태블릿)이 없는 호서대 프로그램, 공급 학급수가 찬 곳은 마감 */
function altOptions(r){
  const cs=condState(r), bad=cs.list.filter(y=>y.met===false&&y.c.required).map(y=>y.c.text);
  return S.programs.filter(x=>x.org===MY_ORG&&x.key!==r.prog&&!x.conds.some(c=>c.required&&bad.includes(c.text))).map(x=>{ const n=S.rows.filter(y=>y.prog===x.key&&y.status!=='cancel').length; return {p:x, full:!!(x.cap&&n>=x.cap)}; });
}
const qtyEmpty = y => y.c.kind==='qty'&&y.a.ans==='yes'&&(y.a.qty===''||y.a.qty==null);
const needAlt = r => condState(r).list.some(y=>y.met===false&&y.c.required&&!qtyEmpty(y));
function altPick(r,lock,forSchool){
  const sel=r.sc.altWish, sp=sel?prog(sel):null;
  if(!forSchool) return `<div class="cond altpick"><div><b>대체 프로그램</b></div><div class="small">${sp?`<b>${esc(sp.name)}</b>`:'<span class="lv-warn">학교 선택 전</span>'}</div></div>`;
  const opts=altOptions(r);
  return `<div class="cond altpick"><div><b>대체 프로그램 선택</b> <span class="lv-crit small">필수</span><div class="small condnote">위 조건을 충족하기 어려우면 이 학급에서 대신 운영할 프로그램을 골라 주세요. 대체 프로그램은 오른쪽 목록에 표시된 프로그램 중에서만 선택할 수 있으며, 호서대가 확인 후 프로그램을 바꿔 드립니다.</div></div>
   <div class="yn"><select id="f-${r.id}-alt" data-r="${r.id}" data-f="altWish" aria-label="대체 프로그램" ${lock?'disabled':''}><option value="">대체 프로그램 선택</option>${opts.map(o=>`<option value="${o.p.key}" ${sel===o.p.key?'selected':''} ${o.full&&sel!==o.p.key?'disabled':''}>${esc(o.p.name)}${o.full?' (마감)':''}${o.p.conds.length?` · 운영 조건 ${o.p.conds.length}개`:' · 운영 조건 없음'}</option>`).join('')}</select>${sel?'<span class="lv-ok small">'+ico('check')+'</span>':'<span class="lv-crit small">'+ico('x')+'</span>'}</div>
   ${sp?`<div class="altconds small">${sp.conds.length?`<b>&lt;${esc(sp.name)}&gt; 운영 조건</b> 
     <ul>${sp.conds.map(c=>`<li>${esc(c.text)} <span class="muted">(${c.required?'필수':'선택'})</span>${c.kind==='qty'?` <span class="muted">· 필요 수량 ${needOf(r,c)}${esc(c.unit||'')}</span>`:''}${c.note?`<div class="muted">${esc(c.note)}</div>`:''}</li>`).join('')}</ul>`
     :`<b>&lt;${esc(sp.name)}&gt;</b>은(는) 학교에서 따로 준비할 운영 조건이 없습니다.`}</div>`:''}</div>`;
}
/* 운영기관이 학교와 확인한 뒤 조건을 대신 체크하고 바로 운영 확정 */
function admFixPanel(r){
  const cs=condState(r), on=S.ui.condProxy===r.id, ok=cs.ok;
  return `<div class="edbox stack" style="gap:10px">
   <div class="row between"><div><h3>운영기관 확인으로 운영 확정</h3></div>
    ${cs.has?`<button class="btn sm" data-act="condproxy" data-id="${r.id}">${on?'체크 닫기':'조건 대신 체크하기'}</button>`:''}</div>
   ${cs.has?condBlock(r,!on,on,true):'<div class="small muted">이 프로그램은 운영 조건이 없습니다.</div>'}
   ${r.condWaive?`<div class="notice small"><b>운영기관 예외 승인</b> · ${esc(r.condWaive.at||'')} ${esc(r.condWaive.by||'')} · ${esc((r.condWaive.texts||[]).join(', '))}${r.condWaive.why?` <span class="muted">(${esc(r.condWaive.why)})</span>`:''} <button class="lnk small" data-act="waiveoff" data-id="${r.id}">예외 승인 취소</button></div>`:''}
   <div class="row"><button class="btn pri" data-act="admfix" data-id="${r.id}" ${ok?'':'disabled'}>확인 완료 · 운영 확정</button>
    <span class="small ${ok?'muted':'lv-crit'}">${ok?(r.condWaive?'예외 승인한 조건을 빼고 필수 조건이 모두 충족되었습니다.':'필수 조건이 모두 충족되었습니다.'):cs.unanswered?`필수 조건 ${cs.unanswered}개를 체크해 주세요.`:'충족하지 못한 필수 조건이 있습니다. 프로그램을 바꾸거나 기관과 다시 확인해 주세요. 기관 사정상 그 조건 없이 운영해도 된다고 판단하면 아래에서 예외 승인할 수 있습니다.'}</span></div>
   ${!ok&&!cs.unanswered&&cs.unmet?(()=>{ const bad=cs.list.filter(x=>x.c.required&&x.met===false); return `<div class="waivebox stack" style="gap:8px"><b class="small">운영기관 판단으로 예외 승인</b>
     
     <ul class="small" style="margin:0;padding-left:18px">${bad.map(x=>`<li>${esc(x.c.text)}</li>`).join('')}</ul>
     <input id="waive-why-${r.id}" placeholder="예외 사유 (예: 센터 프로그램실에서 매트 깔고 진행 · 담당자와 통화 확인)" aria-label="예외 사유">
     <div class="row"><button class="btn sm danger" data-act="waiveok" data-id="${r.id}">예외 승인 · 운영 확정</button></div></div>`; })():''}
  </div>`;
}
function condBlock(r,lock,forSchool,noAlt){
  const cs=condState(r); if(!cs.has) return '';
  const p=prog(r.prog);
  const head=cs.ok?`<span class="lv-ok">충족${cs.soft?' (선택 조건 일부 미충족)':''}</span>`:cs.unmet?`<span class="lv-crit">미충족</span>`:`<span class="lv-warn">${cs.unanswered}개 답변 필요</span>`;
  return `<div class="conds"><div class="conds-h"><span>&lt;${esc(p.name)}&gt; 운영 조건 · 필수 항목을 모두 충족해야 진행됩니다</span>${head}</div>
   ${cs.list.map((x,xi)=>{const c=x.c, nm=`cd-${r.id}-${c.id}`, dis=lock?'disabled':'', firstBad=c.required&&x.met===false&&!qtyEmpty(x)&&cs.list.findIndex(y=>y.c.required&&y.met===false&&!qtyEmpty(y))===xi;
    const sub = c.kind==='qty' ? `필요 수량 ${x.need}${esc(c.unit)}${c.per?` (학생 ${esc(r.sc.count||r.expected)}명 × ${c.per})`:''}`
      : c.kind==='rule' ? `현재 일정 자동 검사: <span class="${x.auto.ok?'lv-ok':'lv-crit'}">${esc(x.auto.why)}</span>`
      : c.kind==='ack' ? '안내 사항입니다. 읽고 확인해 주세요' : '';
    const tags=`${c.required?'':' <span class="chip">선택</span>'}${!forSchool&&c.verify?` <span class="small ${x.ver?'lv-ok':'lv-warn'}">${x.ver?'· 재확인 완료':'· 재확인 필요'}</span>`:''}`;
    const input = !forSchool
      ? `<span class="small">${x.a.ans==='yes'?(c.kind==='ack'?'학교: 확인함':'학교: 예')+(c.kind==='qty'?` ${esc(x.a.qty||0)}${esc(c.unit)}`:''):x.a.ans==='no'?'학교: 아니오':'<span class="muted">학교 답변 전</span>'}</span>${c.verify&&x.met?`<label class="small"><input type="checkbox" data-ver="${c.id}" data-r="${r.id}" id="ver-${r.id}-${c.id}" ${x.ver?'checked':''}> 재확인 완료</label>`:''}`
      : c.kind==='ack'
      ? `<label><input type="checkbox" id="${nm}-a" data-r="${r.id}" data-ack="${c.id}" ${x.a.ans==='yes'?'checked':''} ${dis}>확인했습니다</label>`
      : `<label><input type="radio" name="${nm}" id="${nm}-y" data-r="${r.id}" data-cond="${c.id}" value="yes" ${x.a.ans==='yes'?'checked':''} ${dis}>${c.kind==='rule'?'확인했고 이대로 운영함':'예'}</label><label><input type="radio" name="${nm}" id="${nm}-n" data-r="${r.id}" data-cond="${c.id}" value="no" ${x.a.ans==='no'?'checked':''} ${dis}>${c.kind==='rule'?'이렇게 운영하기 어려움':'아니오'}</label>
        ${c.kind==='qty'&&x.a.ans==='yes'?`<input type="number" min="0" id="${nm}-q" data-r="${r.id}" data-condq="${c.id}" value="${esc(x.a.qty)}" placeholder="수량" style="width:76px" ${dis} aria-label="제공 수량">${esc(c.unit)}`:''}`;
    return `<div class="cond ${forSchool&&(c.kind==='rule'||c.note)?'stk':''}"><div>${forSchool&&(c.kind==='rule'||c.note)?`<b class="ct">${esc(c.text)}${tags}</b>`:esc(c.text)+tags}${c.note?`<div class="small condnote">${esc(c.note)}</div>`:''}${c.kind==='rule'?ruleFacts(c):''}${sub?`<div class="small muted">${sub}</div>`:''}</div>
     <div class="yn">${input}${x.waived?'<span class="chip waive small" title="운영기관이 기관 사정을 확인하고 예외로 인정">예외 승인</span>':x.met===true?'<span class="lv-ok small">'+ico('check')+'</span>':x.met===false?`<span class="${c.required?'lv-crit':'lv-warn'} small">${ico('x')}</span>`:''}</div></div>${firstBad&&!noAlt?altPick(r,lock,forSchool):''}`}).join('')}</div>`;
}
function outRuleBlock(r,lock){ const R=outRules(r), L=outRuleList(r); if(!L.length&&!outCx(r)) return '';
  const id=r.id, bad=L.filter(x=>x.ok!==true), cx=outCx(r), ask=S.ui.ocxAsk===id;
  if(cx) return `<div class="orb orb-cx"><b class="lv-crit">이 수업은 운영 취소로 ${lock?'제출되었습니다':'제출됩니다'}</b><div class="small" style="margin-top:4px">사유: ${esc(r.sc.outCancel.why||'')} <span class="muted">${esc(r.sc.outCancel.at||'')}</span></div>${lock?'':`<button class="btn sm" data-act="ocxundo" data-id="${id}" style="margin-top:6px">운영 취소 되돌리기</button>`}</div>`;
  return `<div class="orb ${bad.length?'orb-bad':'orb-ok'}"><div class="row between" style="align-items:flex-start"><div><b>${ruleTit()}</b> <span class="small ${bad.length?'lv-crit':'lv-ok'}">${bad.length?`${L.length-bad.length}/${L.length} 충족 · 모두 충족해야 운영할 수 있습니다`:'모두 충족'}</span></div>${qt(['못 맞춘 조건이 있어도 제출은 됨 · 호서대가 확인 후 연락','하루 운영 시간·주 운영 횟수는 아래 시작·종료 시간과 운영 요일로 자동 확인','맞출 수 없으면 「운영 취소」로 제출(그 수업만 취소)',...(R.note?[R.note]:[])],'r')}</div>
   <ul class="orl">${L.map(x=>`<li class="${x.ok===true?'ok':x.ok===false?'no':'nil'}"><span class="orm" aria-hidden="true">${x.ok===true?ico('check'):x.ok===false?ico('x'):'?'}</span><div class="ort"><div>${esc(x.t)}</div>${x.auto?`<div class="small ${x.ok===false?'lv-crit':'muted'}">${esc(x.now)}${x.ok===false?' → '+esc(x.fix):''}</div>`:`<div class="row small" style="gap:12px;margin-top:3px">${[['yes','준비됨'],['no','준비할 수 없음']].map(([v,l])=>`<label class="row" style="gap:4px"><input type="radio" name="orc-${id}-${esc(x.k)}" data-orc="${esc(x.k)}" data-r="${id}" value="${v}" ${((r.sc.orc||{})[x.k])===v?'checked':''} ${lock?'disabled':''}>${l}</label>`).join('')}</div>`}</div></li>`).join('')}</ul>
   ${lock||!bad.some(x=>x.ok===false)&&!(condState(r).list.length&&condState(r).unmet)?'':`<div class="small lv-crit" style="margin-top:6px">조건을 맞출 수 없으면 이 수업은 운영할 수 없습니다. 일정·준비물을 맞추거나, 맞출 수 없으면 운영 취소로 제출해 주세요.</div>
    ${ask?`<div class="notice bad stack" style="margin-top:8px;gap:6px"><b>이 수업을 운영 취소로 제출할까요?</b><input id="ocxwhy-${id}" placeholder="취소 사유 (예: 수업용 모니터를 준비할 수 없음)" aria-label="취소 사유"><label class="row small" style="gap:6px"><input type="checkbox" id="ocxchk-${id}"> 운영 조건을 맞출 수 없어 이 수업의 운영을 취소합니다.</label><div class="row"><button class="btn sm danger" data-act="ocxok" data-id="${id}">운영 취소 처리</button><button class="btn sm" data-act="ocxno">돌아가기</button></div></div>`:`<button class="btn sm danger" data-act="ocxask" data-id="${id}" style="margin-top:6px">조건을 맞출 수 없음 · 운영 취소…</button>`}`}</div>`; }
/* 학급 카드 조각 (11.490): 예전 카드(schoolCard)와 새 학급 화면(schClsDetail)이 같은 조각을 씀 */
function scCtx(r){
  const p=prog(r.prog), op=prog(r.origProg), sc=r.sc, lock=!(r.status==='wait'||r.reopen), all=allDays(r), hol=new Set(S.holidays), off=new Set(sc.off), n=classDays(r).length;
  const id=f=>`f-${r.id}-${f}`, tag=noteTags(r.note), cs=condState(r), F=fcOf(r);
  return {p,op,sc,lock,all,hol,off,n,id,tag,cs,F}; }
function scNotes(r){
  const {p,op,sc,lock,all,hol,off,n,id,tag,cs,F}=scCtx(r);
  return `${r.reopen?`<div class="notice bad reopenbox" style="margin:12px 16px 0"><b>${esc(rOrgS(r))} 수정 요청</b> · ${esc(r.reopen.why)} <span class="muted small">${esc(r.reopen.at)}</span><div class="small" style="margin-top:4px">이 학급 입력이 다시 열렸습니다. 고친 뒤 아래 <b>확인 완료 제출</b>을 눌러 주세요.</div></div>`:''}
   ${(r.adminEdits||[]).length?`<div class="adminedit" style="margin:12px 16px 0"><b>${esc(rOrgS(r))}가 협의 후 수정한 내용</b>${r.adminEdits.map(a=>`<div style="margin-top:4px">${esc(a.at)} · ${esc(a.changes.join(', '))}<div class="muted">${a.cdate?`협의: ${esc(ainfo(a))}<br>`:''}협의 내용: ${esc(a.why)}</div></div>`).join('')}${r.adminEdits.some(a=>!a.seen)?`<div style="margin-top:6px"><button class="btn sm pri" data-act="edseen" data-id="${r.id}">수정 내용 확인했습니다</button> </div>`:'<div class="lv-ok" style="margin-top:4px">확인 완료</div>'}</div>`:''}`; }
function scRef(r){
  const {p,op,sc,lock,all,hol,off,n,id,tag,cs,F}=scCtx(r);
  return `<div><div class="small muted" style="margin-bottom:8px">${isOut(r)?'신청 내용':'교육청 신청 내용'}</div>
     <dl class="kv"><dt>프로그램</dt><dd>${esc(op.name)}${r.prog!==r.origProg?`<div class="small lv-info">→ ${esc(p.name)} (${esc(r.changeReason)})</div>`:''}</dd>
      <dt>학년</dt><dd>${esc(r.gradeSrc!=null?r.gradeSrc:r.grade)||'<span class="muted">신청 내용에 없음</span>'}</dd>
      <dt>기간</dt><dd>${(()=>{const fs=r.fix.some(f=>f.lv==='info'&&f.t.startsWith('시작일')), fe=r.fix.some(f=>f.lv==='info'&&f.t.startsWith('종료일')), w=(v,bad)=>bad?`<span class="wrongval">${ymd(v)}</span>`:ymd(v);
        return (fs||fe) ? `<span class="mono">${ymd(r.start)} ~ ${ymd(r.end)}</span><div class="small lv-info">연도가 잘못 적혀 ${ymd(r.start)} ~ ${ymd(r.end)}로 바로잡았습니다. 맞는지 확인해 주세요.</div><div class="small srcbox">교육청 발송 목록 원본: <span class="mono">${w(r.src.start,fs)} ~ ${w(r.src.end,fe)}</span></div>`
          : `<span class="mono">${ymd(r.src.start)} ~ ${ymd(r.src.end)}</span>`;})()}</dd>
      <dt>요일 · 시간</dt><dd>${esc(r.src.days)} · <span class="mono">${esc(r.src.time)}</span></dd>
      <dt>차시</dt><dd>신청 총 ${r.total}차시</dd><dt>예상 인원</dt><dd>${r.expected}명</dd><dt>장소</dt><dd>${esc(r.room)}</dd>
      ${r.note?`<dt>비고</dt><dd class="small">${esc(r.note)}</dd>`:''}</dl></div>`; }
function scForm(r){
  const {p,op,sc,lock,all,hol,off,n,id,tag,cs,F}=scCtx(r);
  return `${lock?'':`<div class="small condnote">현재 학급 정보는 <b>${isOut(r)?'신청해 주신 내용':'도교육청에 신청해 주신 내용'}</b>이 기본으로 입력되어 있습니다. <b>시작일 · 종료일 · 시간 · 요일</b>은 이 페이지에서 희망하시는 내용으로 수정하실 수 있습니다.</div>`}
     ${ruleRow(r)?outRuleBlock(r,lock):''}${ruleRow(r)&&outCx(r)&&!lock?'':condBlock(r,lock,true,isOut(r))}
     ${(()=>{ const FF=F.fields, L=(k,txt)=>`${esc(FF[k].l)}${FF[k].req?' *':''}${FF[k].help?' '+qt([FF[k].help]):''}`; return `<div class="fgrid">
      
      ${FF.room.on?`<label class="f">${L('room')}<input id="${id('room')}" data-r="${r.id}" data-f="room" value="${esc(sc.room)}" placeholder="${esc(r.room)}" ${lock?'disabled':''}></label>`:''}
      ${FF.grade&&FF.grade.on?`<label class="f fq">${L('grade')}<select id="${id('gk')}" class="${!lock&&FF.grade.req&&gradeMiss(sc)?'fneed':''}" data-r="${r.id}" data-g="gk" ${lock?'disabled':''}><option value="">골라 주세요</option>${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${String(sc.gk)===String(n)?'selected':''}>${n}학년</option>`).join('')}<option value="mix" ${sc.gk==='mix'?'selected':''}>혼합학년</option></select></label>
      ${sc.gk==='mix'?`<label class="f">혼합학년 범위${FF.grade.req?' *':''}<span class="row" style="gap:6px;align-items:center;flex-wrap:nowrap;white-space:nowrap"><input id="${id('ga')}" data-r="${r.id}" data-g="ga" type="text" inputmode="numeric" maxlength="1" autocomplete="off" min="1" max="5" step="1" value="${esc(sc.ga??'')}" placeholder="1" style="width:64px" aria-label="시작 학년" ${lock?'disabled':''}><span style="white-space:nowrap">학년 ~</span><input id="${id('gb')}" data-r="${r.id}" data-g="gb" type="text" inputmode="numeric" maxlength="1" autocomplete="off" min="2" max="6" step="1" value="${esc(sc.gb??'')}" placeholder="3" style="width:64px" aria-label="끝 학년" ${lock?'disabled':''}><span>학년</span></span>${sc.ga&&sc.gb&&gradeMiss(sc)?'<span class="small lv-warn">1~6 사이 숫자로, 앞 학년이 뒤 학년보다 작게 입력해 주세요</span>':''}</label>`:''}`:''}
      ${FF.count.on?`<label class="f">${L('count')}<input id="${id('count')}" data-r="${r.id}" data-f="count" type="number" min="0" value="${esc(sc.count)}" placeholder="${r.expected}" ${lock?'disabled':''}></label>
       <div id="cw-${r.id}" class="notice" style="grid-column:1/-1;margin:0;display:${+sc.count>CAP25?'':'none'}"><b>한 학급 적정 인원은 20명이며, 최대 25명까지 가능합니다.</b> 되도록 25명 이하로 맞춰 주세요. 부득이하게 꼭 25명을 넘어야 하면, 그 사유를 적어주시면 검토해보도록 하겠습니다.<textarea data-r="${r.id}" data-f="countWhy" rows="2" style="width:100%;margin-top:6px" placeholder="25명 초과 운영 사유" ${lock?'disabled':''}>${esc(sc.countWhy||'')}</textarea></div>`:''}
      ${FF.multi.on?`<label class="f">${L('multi')}<input id="${id('multi')}" data-r="${r.id}" data-f="multi" type="number" min="0" value="${esc(sc.multi)}" ${lock?'disabled':''}></label>`:''}
      ${FF.sp.on?`<label class="f fq">${L('sp')}<select id="${id('spYn')}" class="${!lock&&FF.sp.req&&sc.spYn!=='yes'&&sc.spYn!=='no'?'fneed':''}" data-r="${r.id}" data-f="spYn" ${lock?'disabled':''}><option value="">골라 주세요</option><option value="no" ${sc.spYn==='no'?'selected':''}>없음</option><option value="yes" ${sc.spYn==='yes'?'selected':''}>있음</option></select></label>
      ${sc.spYn==='yes'?`<label class="f">특수학생 인원${FF.sp.req?' *':''}<input id="${id('sp')}" data-r="${r.id}" data-f="sp" type="number" min="1" value="${esc(sc.sp??'')}" ${lock?'disabled':''}></label>`:''}`:''}
      ${F.custom.map(c=>{ const v=((sc.cx||{})[c.id])??''; const lab=`${esc(c.l)}${c.req?' *':''}${c.help?' '+qt([c.help]):''}`;
        return c.type==='yn'?`<label class="f">${lab}<select data-r="${r.id}" data-cx="${esc(c.id)}" ${lock?'disabled':''}><option value="">골라 주세요</option><option value="yes" ${v==='yes'?'selected':''}>예</option><option value="no" ${v==='no'?'selected':''}>아니오</option></select></label>`
          :`<label class="f">${lab}<input data-r="${r.id}" data-cx="${esc(c.id)}" ${c.type==='num'?'type="number" min="0"':''} value="${esc(v)}" ${lock?'disabled':''}></label>`; }).join('')}
     </div>`; })()}
     <div class="fgrid">
      <label class="f">시작일<input type="date" id="${id('start')}" data-r="${r.id}" data-sch="start" value="${r.start}" ${lock?'disabled':''}></label>
      <label class="f">종료일<input type="date" id="${id('end')}" data-r="${r.id}" data-sch="end" value="${r.end}" ${lock?'disabled':''}></label>
      <label class="f">시작 시간<input type="time" id="${id('ts')}" data-r="${r.id}" data-sch="ts" value="${r.ts==null?'':hm(r.ts)}" ${lock?'disabled':''}></label>
      <label class="f">종료 시간<input type="time" id="${id('te')}" data-r="${r.id}" data-sch="te" value="${r.te==null?'':hm(r.te)}" ${lock?'disabled':''}></label>
     </div>
     <div><div class="small muted" style="margin-bottom:6px">운영 요일${(()=>{ const R0=outRules(r), wk=ruleRow(r)&&R0.on?+R0.perWeek||0:0; return wk===1?' <b>(주 1회 · 하루만 고를 수 있습니다)</b>':wk>1?` <b>(주 ${wk}회 · 요일 ${wk}개)</b>`:''; })()}</div><div class="dows">${(()=>{ const R0=outRules(r), al=isOut(r)&&R0.on?dowSort(R0.dows||[1,2,3,4,5]):[1,2,3,4,5]; return dowSort([...new Set([...al,...(r.days||[])])]); })().map(d=>`<label><input type="${outOne(r)?'radio':'checkbox'}" ${outOne(r)?`name="dow-${r.id}"`:''} id="${id('d'+d)}" data-r="${r.id}" data-dow="${d}" ${r.days.includes(d)?'checked':''} ${lock?'disabled':''}>${DOWS[d]}</label>`).join('')}</div></div>`; }
function scReq(r){
  const {p,op,sc,lock,all,hol,off,n,id,tag,cs,F}=scCtx(r);
  return `${(()=>{ const RO=F.reqOpts.filter(o=>o.on!==false); if(!RO.length&&!F.fields.reqEtc.on) return ''; return `<div><div class="small muted" style="margin-bottom:6px">요청사항${tag.length?` · 비고에서 읽은 내용: ${tag.map(t=>esc(t.t)).join(', ')}`:''}</div>
      ${RO.length?`<div class="row small" style="flex-wrap:wrap">${RO.map(o=>`<label class="row" style="gap:5px"><input type="checkbox" id="${id('q'+o.k)}" data-r="${r.id}" data-q="${esc(o.k)}" ${sc.req[o.k]?'checked':''} ${lock?'disabled':''}>${esc(o.l)}</label>`).join('')}</div>`:''}
      ${F.fields.reqEtc.on?`<input id="${id('etc')}" data-r="${r.id}" data-f="reqEtc" value="${esc(sc.reqEtc)}" placeholder="${esc(F.fields.reqEtc.l)} (예: 특수학생 2명)" style="width:100%;margin-top:8px" ${lock?'disabled':''} aria-label="${esc(F.fields.reqEtc.l)}">`:''}
      ${RO.length?`<div class="small lv-warn" style="margin-top:6px">${esc(F.reqNote||`※ ${RO.map(o=>o.l).join(', ')} 요청은 강사 배치 때 우선 고려하지만, 강사 수급과 일정에 따라 반영되지 않을 수 있습니다.`)}</div>`:''}</div>`; })()}`; }
function scCal(r){
  const {p,op,sc,lock,all,hol,off,n,id,tag,cs,F}=scCtx(r);
  return `${(()=>{const mode=!lock?'edit':['confirmed','recruit','proposed','change','fixed','final'].includes(r.status)?'notify':false, ask=S.ui.offAsk&&S.ui.offAsk.id===r.id?S.ui.offAsk:null, askOff=ask&&r.sc.off.includes(ask.d);
      return `<div><div class="small ${mode==='notify'?'':'muted'}" style="margin-bottom:6px">수업일 ${n}일 · ${mode==='edit'?'재량휴업일 등 수업이 없는 날을 눌러 빼 주세요 (다시 누르면 되돌아갑니다)':mode==='notify'?'<b>제출이 끝난 학급입니다.</b> 휴강이 생긴 날을 누르면 호서대 담당자와 배정 강사에게 휴강을 알릴 수 있습니다':'지금은 수업일을 바꿀 수 없습니다'}</div>
      ${calHtml(r,mode)}
      ${ask?`<div class="notice ${askOff?'':'bad'}" style="margin-top:8px"><b>${md(ask.d)}(${DOWS[dowOf(ask.d)]}) ${askOff?'휴강을 취소하고 수업으로 되돌릴까요?':'휴강으로 알릴까요?'}</b> ${askOff?'':'회차 번호가 다시 매겨지고, '}호서대 담당자${r.inst?`와 배정 강사(${esc(instName(r.inst))})`:''}에게 알림이 남습니다.
        ${askOff?'':`<input id="offwhy" placeholder="휴강 사유 (예: 학교 행사)" style="width:100%;margin-top:8px" aria-label="휴강 사유">`}
        <div class="row" style="margin-top:8px"><button class="btn sm pri" data-act="offok" data-id="${r.id}">${askOff?'휴강 취소 알리기':'휴강 알리기'}</button><button class="btn sm" data-act="offno">취소</button></div></div>`:''}`;})()}
      <div class="small lv-warn" style="margin-top:8px">※ ${offShareTxt(r)}</div></div>`; }
function scChg(r){
  const {p,op,sc,lock,all,hol,off,n,id,tag,cs,F}=scCtx(r);
  return `${F.fields.changeReq.on?`<label class="f">${esc(F.fields.changeReq.l)}${F.fields.changeReq.req?' *':''}<textarea id="${id('chg')}" data-r="${r.id}" data-f="changeReq" placeholder="위 항목으로 표현하기 어려운 변경 사항" ${lock?'disabled':''}>${esc(sc.changeReq)}</textarea></label>`:''}`; }
function scMatch(r,noThr){
  const {p,op,sc,lock,all,hol,off,n,id,tag,cs,F}=scCtx(r);
  return `${r.status==='blocked'?`<div class="blockbox"><b class="lv-crit">운영 조건을 충족하지 못해 이 프로그램은 진행할 수 없습니다.</b> ${sc.altWish?`고르신 대체 프로그램 <b>${esc((prog(sc.altWish)||{}).name||'')}</b>(으)로 호서대가 확인 후 바꿔 드립니다.`:'호서대에서 대체 프로그램을 안내드립니다.'}${thread(r)}</div>`:''}
   ${['proposed','change','fixed','recruit','final'].includes(r.status)&&!r.reopen?`<div class="match"><div class="row between"><div><b>확정 운영 내용</b> · ${esc(p.name)} · ${md(r.start)}~${md(r.end)} · ${daysTxt(r.days)} ${hm(r.ts)}~${hm(r.te)} · 수업 ${n}일 · ${esc(sc.count||r.expected)}명 · ${esc(sc.room||r.room)}</div>
     ${r.status==='proposed'?`<div class="row"><button class="btn pri sm" data-act="accept" data-id="${r.id}">수락 (운영 확정)</button><button class="btn sm" data-act="askchg" data-id="${r.id}">조정 요청</button></div>`:r.status==='change'?'<span class="pill st-change">조정 검토 중</span>':schFin(r)?'<span class="pill st-final">강사 배치 완료</span>':'<span class="pill st-fix">운영 확정 · 강사 배치 준비 중</span>'}</div>
     ${schFin(r)&&r.inst?``:''}
     ${S.ui.ask===r.id?`<div class="row" style="margin-top:8px"><input id="ask-${r.id}" placeholder="어떤 점을 바꾸고 싶은지 적어 주세요" style="flex:1 1 240px" aria-label="조정 요청 내용"><button class="btn sm pri" data-act="sendchg" data-id="${r.id}">보내기</button></div>`:''}
     ${noThr?'':thread(r)}</div>`:''}`; }
function schoolCard(r,idx,tot){
  const {p,op,sc,lock,all,hol,off,n,id,tag,cs,F}=scCtx(r);
  return `<div class="card ${r.status==='blocked'?'blocked':''}"><div class="card-h"><span class="cls">학급 ${idx}/${tot}</span><h3>${esc(clsName(r))}</h3><span>${esc(p.name)}</span>${r.reopen?'<span class="pill st-change">호서대 수정 요청</span>':stPill(r.status)}</div>
   ${schFin(r)&&r.inst?`<div class="instband">${schInstLine(r.inst,'배치 강사')}${r.asst?schInstLine(r.asst,'보조강사'):''}</div>`:''}
   ${scNotes(r)}
   <div class="card-b">
     ${scRef(r)}
    <div class="stack" style="gap:12px"><div class="small muted">이 학급 확인 · 보완 ${lock?'(제출 완료)':''}</div>
     ${scForm(r)}
     ${scReq(r)}
     ${scCal(r)}
     ${scChg(r)}
    </div></div>
   ${scMatch(r)}
  </div>`;
}

