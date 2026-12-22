/* ---------- 학교별 진행 현황 (현황 탭) ---------- */
const SCH_STAGES = [['학교 확인 전','wait'],['조건 미충족','block'],['제출 · 검토 중','conf'],['운영 확정','fix'],['강사 배치 완료','final']];
const rowRank = r => (r.status==='wait'||r.reopen)?0 : r.status==='blocked'?1 : ['confirmed','proposed','change'].includes(r.status)?2 : ['fixed','recruit'].includes(r.status)?3 : r.status==='final'?4 : -1;
function schoolProgress(){
  const by={}; myRows().filter(r=>r.status!=='cancel').forEach(r=>(by[r.school]=by[r.school]||[]).push(r));
  return Object.keys(by).sort((a,b)=>a.localeCompare(b,'ko')).map(s=>{ const rs=by[s], ranks=rs.map(rowRank), cnt=SCH_STAGES.map((x,i)=>ranks.filter(k=>k===i).length);
    return {school:s, region:rs[0].region, rows:rs, stage:Math.min(...ranks), cnt, c:S.contacts[s]||null, sent:(S.resultSent||{})[s]||null}; });
}
const spFixed = x => x.stage>=3;
function spCopy(kind){
  const all=schoolProgress(), list=kind==='fixed'?all.filter(spFixed):kind==='open'?all.filter(x=>!spFixed(x)):spList(all);
  if(!list.length){ toast('복사할 학교가 없습니다'); return; }
  const txt = S.ui.spNameOnly ? list.map(x=>x.school).join('\n')
    : [['학교명','지역','학급 수','진행 단계','학급별 상태','담당자','연락처','이메일','카톡방'].join('\t'), ...list.map(x=>[x.school, x.region||'', x.rows.length, SCH_STAGES[x.stage]?SCH_STAGES[x.stage][0]:'', spDetail(x), (x.c&&x.c.name)||'', x.c?cPhones(x.c,' / '):'', (x.c&&x.c.email)||'', x.c&&x.c.kakao?'입장':'미입장'].join('\t'))].join('\n');
  copyStr(txt);
}
const spDetail = x => SCH_STAGES.map((s,i)=>x.cnt[i]?`${s[0]} ${x.cnt[i]}`:'').filter(Boolean).join(' · ');
function spList(all){ const u=S.ui, f=u.spSt; return all.filter(x=>(f==null||f===''?true:f==='fixed'?spFixed(x):f==='open'?!spFixed(x):x.stage===+f)&&(!u.region||x.region===u.region)&&(!u.q||x.school.includes(u.q))&&(!u.spNoKakao||!(x.c&&x.c.kakao))); }
function schoolProgressHtml(){
  const u=S.ui, all=schoolProgress(), list=spList(all), nFix=all.filter(spFixed).length, f=u.spSt==null?'':String(u.spSt);
  const chip=(v,label,n)=>`<button class="stage ${f===v?'on':''}" data-act="spst" data-v="${v}"><div class="n">${n}</div><div class="l">${label}</div></button>`;
  const head=`<div class="pipe">${chip('','전체 학교',all.length)}${chip('open','아직 미정',all.length-nFix)}${chip('fixed','운영 확정 (배치 포함)',nFix)}${SCH_STAGES.map((s,i)=>chip(String(i),s[0],all.filter(x=>x.stage===i).length)).join('')}</div>
   <div class="small muted">학교 진행 단계 = 가장 늦은 학급 기준 ${qt('「운영 확정」: 모든 학급이 검토를 마친 학교(강사 모집·배치 포함)')}</div>`;
  /* 「학교 확인 전」: 접속 신청 · 승인 · 입력 단계로 나눠 보고 담당자 알람(예전 「접속 승인」 메뉴, 11.394) */
  if(f==='0'&&!S.adminOrg) return `<div class="stack" style="gap:10px">${head}${joinStepsHtml()}</div>`;
  return `<div class="stack" style="gap:10px">
   ${head}
   <div class="filters">
    <input id="q" placeholder="학교 검색" value="${esc(u.q)}" style="flex:1 1 180px" aria-label="학교 검색">
    <select id="fregion" aria-label="지역"><option value="">전체 지역</option>${[...new Set(all.map(x=>x.region))].filter(Boolean).map(x=>`<option ${u.region===x?'selected':''}>${esc(x)}</option>`).join('')}</select>
    <label class="row small"><input type="checkbox" id="spnokakao" ${u.spNoKakao?'checked':''}> 카톡방 미입장만 (${all.filter(x=>!(x.c&&x.c.kakao)).length}곳)</label>
    <span class="small muted">${list.length}곳 표시</span>
    <span class="row" style="margin-left:auto;gap:6px"><label class="row small"><input type="checkbox" id="spname" ${u.spNameOnly?'checked':''}> 학교명만</label>
     <button class="btn sm pri" data-act="spcopy" data-v="fixed" ${nFix?'':'disabled'}>운영 확정 학교 복사 (${nFix}곳)</button>
     <button class="btn sm" data-act="spcopy" data-v="open" ${all.length-nFix?'':'disabled'}>미정 학교 복사 (${all.length-nFix}곳)</button>
     <button class="btn sm" data-act="spcopy" data-v="shown" ${list.length?'':'disabled'}>보이는 목록 복사</button></span>
   </div>
   <div class="small muted">엑셀에 붙여 넣으면 칸이 나뉩니다 ${qt(['열: 학교명 · 지역 · 학급 수 · 진행 단계 · 학급별 상태 · 담당자 · 연락처 · 이메일','「학교명만」: 학교 이름만 한 줄씩'])}</div>
   <div class="tw"><table><thead><tr><th>학교</th><th>학급</th><th>진행 단계</th><th>학급별 상태</th><th>담당자</th><th>카톡방</th><th>배치 완료 메일</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>
   ${list.map(x=>{ const st=SCH_STAGES[x.stage]||['-','wait'], tot=x.rows.length;
     return `<tr><td class="nowrap"><b>${esc(x.school)}</b><div class="small muted">${esc(x.region||'')}</div></td><td class="mono">${tot}</td>
      <td class="nowrap"><span class="pill st-${st[1]}">${st[0]}</span><div class="bar" style="margin-top:6px;height:6px;min-width:110px" aria-hidden="true">${SCH_STAGES.map((s,i)=>x.cnt[i]?`<span class="b-${s[1]}" style="width:${x.cnt[i]/tot*100}%"></span>`:'').join('')}</div></td>
      <td class="small">${esc(spDetail(x))}</td>
      <td class="small">${x.c&&(x.c.name||x.c.phone)?`${esc(x.c.name||'대표번호')}<div class="muted">${esc(cPhones(x.c,' / '))}</div><div class="muted">${esc(x.c.email||'')}</div>`:'<span class="muted">담당자 미등록</span>'}<div><button class="lnk small" data-act="spedit" data-s="${esc(x.school)}">${x.c&&(x.c.name||x.c.phone)?'정보 수정':'직접 입력'}</button></div></td>
      <td class="small nowrap">${x.c&&x.c.kakao?`<span class="lv-ok">입장함</span>${x.c.kakaoBy?' <span class="muted">(운영기관 확인)</span>':''}<div><button class="lnk small" data-act="kakaoset" data-s="${esc(x.school)}" data-v="0">입장 취소</button></div>`:`<span class="muted">미입장</span><div><button class="btn sm" data-act="kakaoset" data-s="${esc(x.school)}" data-v="1">입장 확인</button></div>`}</td>
      <td class="small nowrap">${x.sent?`<span class="lv-ok">보냄 ${esc(String(x.sent.at).slice(5,16))}</span>`:x.stage===4?'<span class="lv-warn">보낼 차례</span>':'<span class="muted">-</span>'}</td>
      <td class="nowrap"><button class="btn sm" data-act="spgo" data-s="${esc(x.school)}">학급 보기</button></td></tr>${u.spEdit===x.school?contactEditRow(x.school,8):''}`; }).join('')||'<tr><td colspan="8" class="muted">조건에 맞는 학교가 없습니다.</td></tr>'}
   </tbody></table></div></div>`;
}

/* ---------- 휴강 알림 (학교가 운영 중 알린 휴강) ---------- */
function offAlerts(){ return matchRows().filter(r=>r.status!=='cancel').flatMap(r=>(r.offLog||[]).filter(x=>(r.sc.off||[]).includes(x.d)).map(x=>({r,x}))).sort((a,b)=>String(b.x.at).localeCompare(String(a.x.at))); }
const offLab = d => `${md(d)}(${DOWS[dowOf(d)]})`;
function offSms(r,x){ const t=S.instructors.find(y=>y.id===r.inst); return bizWords(smsSafe(`[충남 1권역 앵커늘봄] ${t?t.name+' 강사님, ':''}${r.school} ${prog(r.prog).name} 수업 ${offLab(x.d)} 휴강 안내드립니다.${x.why?' 사유: '+x.why+'.':''} 해당 날짜는 수업이 없습니다. 확인 부탁드립니다.\n${askLine(curBiz()!=='anchor'?null:[askOrgP(orgOfRow(r))])}`).trim()); }
/* 강사가 배치 후 직접 취소한 학급 알림 (휴강 알림과 같은 모양) */
function cxAlerts(){ return matchRows().flatMap(r=>(r.instCancels||[]).filter(x=>x.by==='강사').map(x=>({r,x}))).sort((a,b)=>String(b.x.at).localeCompare(String(a.x.at))); }
function cxPanel(){
  const all=cxAlerts(), open=all.filter(o=>!o.x.seen); if(!all.length) return '';
  const now=r=>r.inst?`<span class="lv-ok">재배정: ${esc(instName(r.inst))}</span>`:r.status==='recruit'?'<span class="lv-info">강사 모집 중</span>':r.status==='fixed'?'<span class="lv-warn">강사 화면 공개 전</span>':esc(ST[r.status][0]);
  const row=({r,x})=>`<tr><td class="nowrap">${tOrgTag(r)}</td><td><button class="lnk" data-act="open" data-id="${r.id}">${esc(shortSch(r.school))} · ${esc(clsName(r))}</button><div class="small muted">${esc(prog(r.prog).name)} · ${daysTxt(r.days)} ${hm(r.ts)}</div></td>
    <td class="small mono nowrap">${esc(String(x.at||'').slice(0,16))}${x.wasFinal?' <span class="chip x" title="배치 확정 뒤 취소">확정 후</span>':''}</td>
    <td class="nowrap">${esc(x.name)}</td><td class="small">${esc(x.why||'-')}</td><td class="small nowrap">${now(r)}</td>
    <td class="nowrap">${!r.inst&&r.status==='fixed'?`<button class="btn sm" data-act="reopenrec" data-id="${r.id}">강사 화면에 다시 공개</button> `:''}<button class="btn sm" data-act="msel2" data-id="${r.id}">강사 배치</button> ${x.seen?'':`<button class="btn sm pri" data-act="cxlseen" data-id="${r.id}">처리 완료</button>`}</td></tr>`;
  const head='<thead><tr><th>운영 대학</th><th>학교 · 학급</th><th>취소 시각</th><th>취소한 강사</th><th>사유</th><th>지금 상태</th><th><span class="sr-only">관리</span></th></tr></thead>';
  return `<div class="panel stack offp" style="gap:8px"><div class="row between"><h3>강사 배정 취소 알림 ${open.length?`<span class="chip x">처리 전 ${open.length}건</span>`:'<span class="chip">모두 처리함</span>'}</h3></div>
   ${open.length?`<div class="tw"><table>${head}<tbody>${open.map(row).join('')}</tbody></table></div>`:''}
   ${all.length>open.length?`<details class="small" data-uiopen="cxAllOpen" ${S.ui.cxAllOpen?'open':''}><summary>처리한 취소 기록 ${all.length-open.length}건</summary><div class="tw" style="margin-top:6px"><table>${head}<tbody>${all.filter(o=>o.x.seen).map(row).join('')}</tbody></table></div></details>`:''}</div>`;
}
function offPanel(){
  const all=offAlerts(), open=all.filter(o=>!o.x.aSeen).sort((a,b)=>(!!b.x.late-!!a.x.late)); if(!all.length) return '';
  const row=({r,x})=>{ const t=r.inst?instName(r.inst):''; return `<tr><td class="nowrap">${tOrgTag(r)}</td><td><button class="lnk" data-act="open" data-id="${r.id}">${esc(shortSch(r.school))} · ${esc(clsName(r))}</button><div class="small muted">${esc(prog(r.prog).name)}</div></td>
    <td class="nowrap"><b>${offLab(x.d)}</b>${x.late?' <span class="chip x" title="운영 확정 이후에 알린 휴강">확정 후</span>':''}</td>
    <td class="small">${t?esc(t):'<span class="muted">강사 미배정</span>'}</td><td class="small">${esc(x.why||'-')}</td><td class="small mono nowrap">${esc(String(x.at||'').slice(0,16))}</td>
    <td class="small nowrap">${!r.inst?'<span class="muted">-</span>':x.tSeen?`<span class="lv-ok">확인 ${esc(String(x.tSeen).slice(0,16))}</span>`:'<span class="lv-warn">확인 전</span>'}</td>
    <td class="nowrap">${r.inst?`<button class="btn sm" data-act="copytext" data-t="${esc(offSms(r,x))}" title="강사에게 보낼 문자 내용을 복사">문자 복사</button> `:''}${x.aSeen?`<span class="small muted">처리 ${esc(String(x.aSeen).slice(0,16))}</span>`:`<button class="btn sm pri" data-act="offseen" data-id="${r.id}" data-d="${x.d}">처리 완료</button>`}</td></tr>`; };
  const head='<thead><tr><th>운영 대학</th><th>학교 · 학급</th><th>휴강일</th><th>강사</th><th>사유</th><th>알린 시각</th><th>강사 확인</th><th><span class="sr-only">관리</span></th></tr></thead>';
  return `<div class="panel stack offp" style="gap:8px"><div class="row between"><h3>학교 휴강 알림 ${open.length?`<span class="chip x">처리 전 ${open.length}건</span>`:'<span class="chip">모두 처리함</span>'}</h3></div>
   ${open.length?`<div class="tw"><table>${head}<tbody>${open.map(row).join('')}</tbody></table></div>`:''}
   ${all.length>open.length?`<details class="small" data-uiopen="offAllOpen" ${S.ui.offAllOpen?'open':''}><summary>처리한 휴강 기록 ${all.length-open.length}건</summary><div class="tw" style="margin-top:6px"><table>${head}<tbody>${all.filter(o=>o.x.aSeen).map(row).join('')}</tbody></table></div></details>`:''}</div>`;
}
/* 운영 화면(학교밖 범위): 학교밖 공통 운영 조건 */
function outOrgPanel(){
  const B=outRules(), names=[...new Set(myRows().filter(r=>ruleRow(r)&&r.status!=='cancel').map(r=>r.school))].sort((a,b)=>a.localeCompare(b,'ko'));
  const pick=S.ui.orOrg||'', o=(outOrgs()[pick])||{}, has=!!outOrgs()[pick];
  const v=k=>o[k]==null?'':esc(o[k]), ph=k=>esc(B[k]);
  const list=Object.keys(outOrgs()).sort((a,b)=>a.localeCompare(b,'ko')).map(n=>{ const x=outOrgs()[n], R=outRules(n); const t=[R.on?'':'조건 점검 안 함',x.dows?`요일 ${dowsTxt(R.dows)}`:'',`하루 ${R.minMin||'-'}~${R.maxMin||'-'}분`,+R.perWeek?`주 ${R.perWeek}회`:'',+R.maxSes?`최대 ${R.maxSes}차시`:'',x.items?`준비물 ${R.items.length?R.items.join(', '):'없음'}`:''].filter(Boolean).join(' · ');
    return `<div class="row small" style="gap:8px"><b>${esc(n)}</b><span class="muted">${esc(t)}</span><button class="btn sm" data-act="ororgpick" data-v="${esc(n)}">수정</button></div>`; }).join('');
  return `<div class="panel stack" style="gap:8px"><div class="row between"><b>기관별 운영 조건 예외</b><button class="btn sm" data-act="ororgclose">닫기</button></div>
   ${list||'<div class="small muted">지정된 기관이 없습니다.</div>'}
   <label class="f">기관<select id="oo-org"><option value="">기관 선택</option>${names.concat(Object.keys(outOrgs()).filter(n=>!names.includes(n))).map(n=>`<option value="${esc(n)}" ${n===pick?'selected':''}>${esc(n)}${outOrgs()[n]?' (예외 있음)':''}</option>`).join('')}</select></label>
   ${pick?`<div class="small muted">빈 칸은 기본 조건(${esc(`하루 ${B.minMin||'-'}~${B.maxMin||'-'}분 · 주 ${B.perWeek||'-'}회 · 최대 ${B.maxSes||'-'}차시`)})을 따릅니다.</div>
   <label class="row small" style="gap:6px"><input type="checkbox" id="oo-off" ${o.on===false?'checked':''}> 이 기관은 조건 점검 안 함</label>
   <div class="row" style="gap:10px"><label class="row small" style="gap:6px"><input type="checkbox" id="oo-dowson" ${o.dows?'checked':''}> 운영 가능 요일을 따로 지정</label>${dowChecks('oo-dow-',dowSort(o.dows||B.dows))}</div>
   <div class="row" style="gap:10px;flex-wrap:wrap"><label class="f">하루 최소 운영 시간(분)<input id="oo-min" type="number" min="0" value="${v('minMin')}" placeholder="${ph('minMin')}" style="width:110px"></label><label class="f">하루 최대 운영 시간(분)<input id="oo-max" type="number" min="0" value="${v('maxMin')}" placeholder="${ph('maxMin')}" style="width:110px"></label><label class="f">주 운영 횟수<input id="oo-week" type="number" min="0" max="5" value="${v('perWeek')}" placeholder="${ph('perWeek')}" style="width:110px"></label><label class="f">최대 차시<input id="oo-ses" type="number" min="0" value="${v('maxSes')}" placeholder="${ph('maxSes')}" style="width:110px"></label></div>
   <label class="row small" style="gap:6px"><input type="checkbox" id="oo-itemson" ${o.items?'checked':''}> 준비물을 따로 지정 (체크하지 않으면 기본 준비물)</label>
   <label class="f">이 기관이 준비할 것 (한 줄에 하나, 비우면 준비물 없음)<textarea id="oo-items" rows="2">${esc((o.items||B.items||[]).join('\n'))}</textarea></label>
   <div class="row"><button class="btn sm pri" data-act="ororgsave">저장</button>${has?'<button class="btn sm danger" data-act="ororgdel">예외 삭제 (기본 조건으로)</button>':''}</div>`:''}</div>`; }
function outRulesPanel(){ const W=curBiz()==='anchor'?'기관':'학교·기관', R=outRules(), ed=S.ui.orEdit, rows=myRows().filter(r=>r.status!=='cancel'), bad=rows.filter(r=>outRuleList(r).some(x=>x.auto&&x.ok===false)), cx=rows.filter(outCx);
  const sum=[dowSort(R.dows).join()!=='1,2,3,4,5'?`요일 ${dowsTxt(R.dows)}`:'',+R.minMin||+R.maxMin?`하루 ${R.minMin||'-'}~${R.maxMin||'-'}분`:'',+R.perWeek?`주 ${R.perWeek}회만`:'',+R.maxSes?`최대 ${R.maxSes}차시`:'',...(R.items||[])].filter(Boolean).join(' · ');
  if(!ed) return `<div class="panel row between" style="align-items:center;gap:10px"><div><b>${ruleTit()}</b> ${R.on?'<span class="chip ok">켜짐</span>':'<span class="chip">꺼짐</span>'} <span class="small muted">${esc(sum)}</span> ${qt([W+' 화면에서 학급마다 이 조건을 모두 충족해야 제출됨','하루 운영 시간·주 운영 횟수는 기관이 입력한 시간·요일로 자동 확인','준비물은 '+W+'이(가) 「준비됨」을 골라야 함','못 맞추면 '+W+'이(가) 「운영 취소」로 제출 → 그 학급은 운영 취소','제출 칸의 확인 체크도 필수'],'r')}<div class="small" style="margin-top:2px">${bad.length?`<span class="lv-crit">지금 목록 기준 시간·요일 조건이 안 맞는 학급 ${bad.length}개</span> · `:''}${cx.length?`<span class="lv-crit">${W} 운영 취소 요청 ${cx.length}개</span>`:''}${Object.keys(outOrgs()).length?`<span class="muted">기관별 예외 ${Object.keys(outOrgs()).length}곳: ${esc(Object.keys(outOrgs()).join(', '))}</span>`:''}</div></div><div class="row" style="gap:6px"><button class="btn sm" data-act="ororg">기관별 예외</button><button class="btn sm" data-act="oredit">조건 바꾸기</button></div></div>${S.ui.orOrg!=null?outOrgPanel():''}`;
  return `<div class="panel stack"><b>${ruleTit()} 바꾸기</b>
   <label class="row small" style="gap:6px"><input type="checkbox" id="or-on" ${R.on?'checked':''}> ${curBiz()==='anchor'?'기관 화면에서 조건 점검하기 (끄면 학교와 같은 방식)':'학교·기관 화면에서 조건 점검하기'}</label>
   <div class="row" style="gap:10px"><span class="small">운영 가능 요일</span>${dowChecks('or-dow-',dowSort(R.dows))}</div>
   <div class="row" style="gap:10px;flex-wrap:wrap"><label class="f">하루 최소 운영 시간(분)<input id="or-min" type="number" min="0" value="${esc(R.minMin)}" style="width:110px"></label><label class="f">하루 최대 운영 시간(분)<input id="or-max" type="number" min="0" value="${esc(R.maxMin)}" style="width:110px"></label><label class="f">주 운영 횟수(요일 수, 0=확인 안 함)<input id="or-week" type="number" min="0" max="5" value="${esc(R.perWeek)}" style="width:110px"></label><label class="f">최대 총 차시(0=확인 안 함)<input id="or-ses" type="number" min="0" value="${esc(R.maxSes)}" style="width:110px"></label></div>
   <label class="f">${W}이(가) 준비해야 할 것 (한 줄에 하나)<textarea id="or-items" rows="3">${esc((R.items||[]).join('\n'))}</textarea></label>
   <label class="f">${W}에 보일 안내(선택)<input id="or-note" value="${esc(R.note||'')}" placeholder="예: 운영 중 조건을 지키지 않으면 수업이 중단될 수 있습니다"></label>
   <div class="row"><button class="btn sm pri" data-act="orsave">저장</button><button class="btn sm" data-act="oredit">취소</button><button class="btn sm" data-act="ordef">처음 값으로</button></div></div>`; }
