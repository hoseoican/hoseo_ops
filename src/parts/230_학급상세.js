/* ---------- 상세 패널 ---------- */
function renderLayer(){ const L=document.getElementById('layer'), d0=L.querySelector('.drawer'), top=d0?d0.scrollTop:0, k0=L.dataset.k||'';
  renderLayer0(); if(S.ui.role==='admin'&&!noScope()&&scopeOut()&&L.innerHTML) L.innerHTML=outWords(L.innerHTML); try{ enhanceTables('layer',L); }catch(e){} const k=[S.ui.mDrawer||'',S.ui.drawer||'',S.ui.tDetail||''].join('|'), d1=L.querySelector('.drawer'); if(d1&&k===k0&&top) d1.scrollTop=top; L.dataset.k=k; }
function renderLayer0(){
  const L=document.getElementById('layer'), r=S.rows.find(x=>x.id===S.ui.drawer);
  if(S.ui.role==='teacher'){ L.innerHTML=teacherLayer(); return; }
  if(S.ui.role==='admin'&&S.ui.mwForm){ L.innerHTML=mwFormHtml(); return; }
  if(S.ui.role==='admin'&&S.ui.dupG){ L.innerHTML=dupGDlg(); return; }
  if(S.ui.role==='admin'&&S.ui.smsBrDlg){ L.innerHTML=smsBrDlg(); return; }
  if(S.ui.role==='admin'&&S.ui.adj){ L.innerHTML=adjHtml(); return; }
  if(S.ui.role==='admin'&&S.ui.jLayer){ L.innerHTML=joinLayerHtml(); return; }
  if(S.ui.role==='admin'&&S.ui.rLayer){ L.innerHTML=resultLayerHtml(); return; }
  if(S.ui.role==='admin'&&!r&&S.ui.mDrawer&&route()==='match'){ L.innerHTML=matchLayerHtml(); return; }
  if(!r||S.ui.role!=='admin'){ L.innerHTML=''; return; }
  const p=prog(r.prog), sc=r.sc, c=S.contacts[r.school]||{};
  const line=(k,a,b)=>`<div class="k">${k}</div><div>${esc(a)}</div><div class="${b!==''&&String(b)!==String(a)?'chg':''}">${esc(b===''?'-':b)}</div>`;
  const alts=S.programs.filter(x=>x.org===MY_ORG);
  L.innerHTML=`<div class="ov" data-act="close"><div class="drawer" role="dialog" aria-label="학급 상세"><div class="stack">
   <div class="row between"><div><h2>${esc(r.school)}</h2><div class="muted small">${esc(clsName(r))} · ${esc(rowGrade(r))} · ${isOut(r)?'목록':'교육청'} 순번 ${esc(r.no)}</div>${isOut(r)?`<div class="small" style="margin-top:2px">기관 주소: ${(S.contacts[r.school]||{}).addr?esc(S.contacts[r.school].addr):'<span class="muted">아직 입력 전</span>'}</div>`:''}</div><button class="btn" data-act="close">닫기</button></div>
   <div class="row">${stPill(r.status)}<select id="d-status" aria-label="상태 바꾸기">${ST_ORDER.map(s=>`<option value="${s}" ${r.status===s?'selected':''}>${ST[s][0]}</option>`).join('')}</select>
    <button class="btn sm" data-act="split" data-id="${r.id}">학급 나누기</button><button class="btn sm" data-act="mwnew" data-k="site" data-r="${r.id}">민원 기록</button>${r.splitFrom?`<button class="btn sm danger" data-act="delsplit" data-id="${r.id}">이 학급 삭제</button>`:''}</div>
   ${matchRows().includes(r)?bundleBox(r,'open'):''}
   ${dInfoBox(r)}
   ${r.splitFrom?`<div class="small muted">학급 나누기로 추가한 학급입니다${R(r.splitFrom)?` (원래 학급: ${esc(clsName(R(r.splitFrom)))})`:''}. 잘못 만들었으면 삭제할 수 있습니다.</div>`:''}
   ${S.ui.delAsk===r.id?`<div class="notice bad"><b>${esc(clsName(r))} 학급을 지울까요?</b> 이 학급에 입력한 내용, 강사 배정과 신청 내역이 함께 지워지고 되돌릴 수 없습니다.
     <div class="row" style="margin-top:8px"><button class="btn sm pri" data-act="delsplit-ok" data-id="${r.id}">삭제</button><button class="btn sm" data-act="delsplit-no">취소</button></div></div>`:''}
   <div>${issList(issues(r),20)||'<span class="muted small">확인할 점 없음</span>'}</div>
   ${reviewPanel(r)}
   ${['wait','blocked','change','proposed'].includes(r.status)&&!r.reopen?admFixPanel(r):condBlock(r,false,false)}
   ${S.ui.cancelAsk===r.id&&r.status!=='cancel'?`<div class="notice bad cancel-ask" role="alertdialog" aria-label="운영 취소 확인"><b>${esc(r.school)} ${esc(clsName(r))} 학급의 운영을 정말 취소할까요?</b>
     <ul class="small" style="margin:6px 0 8px;padding-left:18px;line-height:1.7">
      <li>학교 화면에 이 학급이 <b>「운영 취소」</b>로 표시됩니다.</li>
      ${r.inst||r.asst?`<li>배정된 강사(${[r.inst&&instName(r.inst),r.asst&&instName(r.asst)+' 보조'].filter(Boolean).map(esc).join(', ')})의 배정이 해제됩니다.</li>`:''}
      ${r.apps.length?`<li>강사 신청 ${r.apps.length}건은 더 이상 진행되지 않습니다.</li>`:''}
      <li>되돌리려면 상태를 직접 다시 바꾸고, 강사도 다시 배정해야 합니다.</li></ul>
     <label class="row small" style="gap:8px;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" id="cancel-ok-${r.id}" style="margin-top:2px"><span>학교와 협의를 마쳤고, <b>이 학급의 운영을 취소합니다.</b></span></label>
     <div class="row" style="margin-top:8px"><button class="btn sm danger" data-act="cancelrow" data-id="${r.id}" disabled>운영 취소 확정</button><button class="btn sm" data-act="cancelno">돌아가기</button></div></div>`:''}
   ${r.status==='blocked'?`<div class="notice bad"><b>조건 미충족으로 멈춘 학급입니다.</b> 프로그램을 바꾸면 학교가 새 프로그램 조건을 다시 체크합니다(조건이 없는 프로그램이면 바로 학교 확인 완료).${sc.altWish?` 학교 희망: <b>${esc(prog(sc.altWish)?.name)}</b>`:''}
     <div class="row" style="margin-top:8px"><select id="d-newprog" aria-label="바꿀 프로그램">${alts.filter(x=>x.key!==r.prog).map(x=>`<option value="${x.key}" ${sc.altWish===x.key?'selected':''}>${esc(x.name)} (${S.rows.filter(y=>y.prog===x.key&&y.status!=='cancel').length}/${x.cap||'-'}학급${x.conds.length?', 조건 있음':''})</option>`).join('')}</select>
     <input id="d-newreason" placeholder="사유" value="${esc(condState(r).list.filter(x=>x.met===false&&x.c.required).map(x=>x.c.text+' 불가').join(', '))}" style="flex:1 1 160px" aria-label="변경 사유"><button class="btn sm pri" data-act="chprog" data-id="${r.id}">프로그램 변경</button><button class="btn sm danger" data-act="cancelask" data-id="${r.id}">운영 취소…</button></div></div>`:''}
   ${r.inst&&['recruit','fixed','final'].includes(r.status)?`<details class="panel" data-uiopen="subOpen" ${S.ui.subOpen||(r.subLog||[]).length?'open':''}><summary class="small"><b>대체 강의 기록</b> <span class="muted">· ${esc(instName(r.inst))} 강사 · ${(r.subLog||[]).length}회 · 이후 강사 배치 때 참고 (강사·학교 화면에는 보이지 않음)</span></summary>
     <div class="stack small" style="margin-top:8px;gap:6px">
      ${(r.subLog||[]).map((x,k)=>`<div class="row" style="gap:8px"><span class="mono">${md(x.d)}(${DOWS[dowOf(x.d)]})</span><span>${esc(instName(x.tid))}</span><span class="muted">${esc(x.why||'')}</span><span class="muted">${esc(x.at||'')} 기록</span><button class="btn sm" data-act="subdel" data-id="${r.id}" data-k="${k}">삭제</button></div>`).join('')||'<span class="muted">기록이 없습니다.</span>'}
      <div class="row" style="gap:6px"><select id="sub-d-${r.id}" aria-label="대체 강의 날짜">${classDays(r).map(d=>`<option value="${d}">${md(d)}(${DOWS[dowOf(d)]})</option>`).join('')}</select><input id="sub-w-${r.id}" placeholder="사유 (예: 개인 사정, 대체강사 ○○○)" style="flex:1 1 200px" aria-label="대체 사유"><button class="btn sm" data-act="subadd" data-id="${r.id}">기록 추가</button></div>
     </div></details>`:''}
   ${r.status!=='blocked'&&r.status!=='cancel'?`<details class="panel" data-uiopen="chOpen" ${S.ui.chOpen?'open':''}><summary class="small"><b>프로그램 바꾸기</b> </summary>
     <div class="stack small" style="margin-top:8px;gap:8px">
      
      ${r.inst||r.asst||r.apps.length||['recruit','final'].includes(r.status)?`<div class="notice bad">이 학급은 ${r.inst?`<b>강사 배정(${esc(instName(r.inst))}${r.asst?`, 보조 ${esc(instName(r.asst))}`:''})</b>`:''}${r.inst&&r.apps.length?' · ':''}${r.apps.length?`<b>강사 신청 ${r.apps.length}건</b>`:''}${!r.inst&&!r.apps.length?'<b>강사 화면 공개 중</b>':''}이 있습니다. 프로그램을 바꾸면 배정·신청이 모두 지워지고 강사 화면에서도 내려갑니다. 필요하면 강사에게 따로 알려 주세요.</div>`:''}
      ${sc.altWish?`<div>학교 희망 대체 프로그램: <b>${esc((prog(sc.altWish)||{}).name||'')}</b></div>`:''}
      <div class="row" style="gap:6px"><select id="d-newprog" aria-label="바꿀 프로그램">${alts.filter(x=>x.key!==r.prog).map(x=>`<option value="${x.key}" ${sc.altWish===x.key?'selected':''}>${esc(x.name)} (${S.rows.filter(y=>y.prog===x.key&&y.status!=='cancel').length}/${x.cap||'-'}학급${x.conds.length?', 조건 있음':''})</option>`).join('')}</select>
       <input id="d-newreason" placeholder="변경 사유 (학교에 보입니다)" style="flex:1 1 180px" aria-label="변경 사유"><button class="btn sm pri" data-act="chprog" data-id="${r.id}">프로그램 변경</button></div>
     </div></details>`:''}
   ${srcNotice(r)}
   <details><summary class="small">수업일 ${classDays(r).length}일 달력 보기</summary><div style="margin-top:8px">${calHtml(r,false)}</div></details>
   <div class="cmp"><div class="h">항목</div><div class="h">원본</div><div class="h">현재 값</div>
    ${line('학교명',r.srcSchool,r.school)}${line('프로그램',r.src.prog,p.name)}${line('시작일',ymd(r.src.start),ymd(r.start))}${line('종료일',ymd(r.src.end),ymd(r.end))}
    ${line('요일',r.src.days,daysTxt(r.days))}${line('시간',r.src.time,`${hm(r.ts)}~${hm(r.te)}`)}${line('총차시',r.total,`${classDays(r).length}일 × ${r.perDay} = ${classDays(r).length*r.perDay}`)}
    ${line('인원',r.expected,sc.count)}${line('장소',r.room,sc.room)}${line('학급 구분','',r.label)}</div>
   <div class="fgrid"><label class="f">학급 이름<input id="d-label" value="${esc(r.label)}"></label><label class="f">일별 차시<input id="d-perday" type="number" min="1" value="${r.perDay}"></label>${r.ext||S.adminOrg?'':`<label class="f">운영 대학 ${qt(['이 학급을 실제로 운영하는 대학','목록 파일 「운영기관」 값이 기본','프로그램 담당 대학(개발 대학)과 다를 수 있음'])}<select id="d-org">${[...new Set([orgOfRow(r),...ORGS.filter(o=>o!=='미지정')])].map(o=>`<option value="${esc(o)}" ${o===orgOfRow(r)?'selected':''}>${esc(o)}${!r.org&&o===orgOfRow(r)?' (프로그램 담당 대학)':''}</option>`).join('')}</select></label>`}</div>
   <div class="small"><b>학교 담당자</b> ${c.phone?`${esc(c.name||'(대표번호)')} · <span class="mono">${esc(cPhones(c))}</span> ${esc(c.email||'')}${c.example?' <span class="ex">예시</span>':''}<br><span class="muted">수집·이용 ${c.consent==='yes'?'동의':'미동의'}${c.consentAt?' ('+esc(c.consentAt)+')':''} · 강사 제공 ${c.share==='yes'?'동의':'미동의'} · 카톡방 ${c.kakao?'입장':'미입장'}</span>`:'<span class="muted">아직 입력 전</span>'} ${sc.at?`<span class="muted">· 확인 ${esc(sc.at)}</span>`:''}</div>
   ${sc.changeReq?`<div class="notice">학교 변경 요청: ${esc(sc.changeReq)}</div>`:''}
   ${['confirmed','recruit','proposed','change','fixed','final','blocked'].includes(r.status)&&(sc.at||curBiz()!=='anchor')?`<div class="edbox stack" style="gap:10px">
    <div class="row between"><h3>${sc.at?'제출 후 수정':'학급 정보 수정'}</h3></div>
    ${r.reopen?`<div class="notice">학교에 수정 요청 중: ${esc(r.reopen.why)} <span class="muted small">${esc(r.reopen.at)}</span> <button class="btn sm" data-act="reopen-cancel" data-id="${r.id}">요청 철회</button></div>`:''}
    ${!S.ui.edit||S.ui.edit.id!==r.id?`<div class="row"><button class="btn sm pri" data-act="ed-start" data-id="${r.id}">협의한 내용으로 직접 수정</button>${sc.at?`<button class="btn sm" data-act="reopen-ask" data-id="${r.id}" ${r.reopen?'disabled':''}>학교에 수정 요청 (다시 열기)</button>`:''}</div>
      
      ${S.ui.reopenAsk===r.id?`<div class="stack" style="gap:6px"><textarea id="reopen-why" placeholder="학교에 보낼 수정 요청 내용 (예: 태블릿 수량을 다시 확인해 주세요)"></textarea><div class="row"><button class="btn sm pri" data-act="reopen-ok" data-id="${r.id}">수정 요청 보내기</button><button class="btn sm" data-act="reopen-no">취소</button></div></div>`:''}`
    :(()=>{const e=S.ui.edit;return `<div class="fgrid">
      <label class="f">교실명/위치<input id="ed-room" data-ed="room" value="${esc(e.room)}"></label>
      <label class="f">인원 (예상 · 확정)<input id="ed-count" data-ed="count" type="number" min="0" value="${esc(e.count)}"></label>
      <label class="f">다문화 인원<input id="ed-multi" data-ed="multi" type="number" min="0" value="${esc(e.multi)}"></label>
      <label class="f">특수학생 여부<select id="ed-spYn" data-ed="spYn"><option value="">미입력</option><option value="no" ${e.spYn==='no'?'selected':''}>없음</option><option value="yes" ${e.spYn==='yes'?'selected':''}>있음</option></select></label>
      <label class="f">특수학생 인원<input id="ed-sp" data-ed="sp" type="number" min="0" value="${esc(e.sp??'')}"></label>
      <label class="f">시작일<input id="ed-start" data-ed="start" type="date" value="${e.start}"></label>
      <label class="f">종료일<input id="ed-end" data-ed="end" type="date" value="${e.end}"></label>
      <label class="f">시작 시간<input id="ed-ts" data-ed="ts" type="time" value="${e.ts}"></label>
      <label class="f">종료 시간<input id="ed-te" data-ed="te" type="time" value="${e.te}"></label></div>
     <div class="dows">${[1,2,3,4,5].map(d=>`<label><input type="checkbox" id="ed-d${d}" data-edday="${d}" ${e.days.includes(d)?'checked':''}>${DOWS[d]}</label>`).join('')}</div>
     <div class="row small">${[['exp','경력 강사'],['assist','보조강사'],['same','모든 요일 같은 강사']].map(([k,t])=>`<label class="row" style="gap:4px"><input type="checkbox" id="ed-q${k}" data-edreq="${k}" ${e.req[k]?'checked':''}>${t}</label>`).join('')}</div>
     <input id="ed-etc" data-ed="reqEtc" value="${esc(e.reqEtc)}" placeholder="그 밖의 요청" aria-label="그 밖의 요청">
     <div class="fgrid"><label class="f">협의 일자 *<input id="ed-cdate" data-ed="cdate" type="date" value="${esc(e.cdate)}"></label>
      <label class="f">통화한 사람 (학교 측) *<input id="ed-cwho" data-ed="cwho" value="${esc(e.cwho)}" placeholder="예: 김OO 교사"></label>
      <label class="f">협의 방법<select id="ed-cway" data-ed="cway">${['전화','카카오톡','이메일','방문'].map(w=>`<option ${e.cway===w?'selected':''}>${w}</option>`).join('')}</select></label>
      <label class="f">호서대 담당자<input id="ed-cours" data-ed="cours" value="${esc(e.cours)}" placeholder="예: 박OO"></label></div>
     <label class="f">학교와 협의한 내용 (필수, 학교 화면에 함께 표시)<input id="ed-why" data-ed="why" value="${esc(e.why)}" placeholder="예: 확정 인원 18명으로 변경 확인"></label>
     <div class="row"><button class="btn sm pri" data-act="ed-save" data-id="${r.id}">수정 저장</button><button class="btn sm" data-act="ed-cancel">취소</button></div>`;})()}
    ${(r.adminEdits||[]).length?`<div class="small"><b>수정 이력</b>${r.adminEdits.map(a=>`<div class="muted">${esc(a.changes.join(', '))}<br>${a.cdate?esc(ainfo(a))+' · ':''}${esc(a.why)} · 기록 ${esc(a.at)}${a.seen?' · 학교 확인함':''}</div>`).join('')}</div>`:''}
   </div>`:''}

   <div class="edbox stack" style="gap:8px"><div class="row between"><h3>강사에게 보이는 수업 신청 참고사항</h3>${S.ui.nEdit===r.id?`<button class="btn sm pri" data-act="ne-done" data-id="${r.id}">수정 완료</button>`:`<button class="btn sm" data-act="ne-start" data-id="${r.id}">수정 · 삭제</button>`}</div>
    ${S.ui.nEdit===r.id?notesEditor(r):notesHtml(r)}
    ${S.ui.nEdit!==r.id&&(r.noteEdits&&(r.noteEdits.hidden.length||Object.keys(r.noteEdits.replace).length||r.noteEdits.added.length))?`<div class="small muted">호서대 조정: 숨김 ${r.noteEdits.hidden.length} · 문구 수정 ${Object.keys(r.noteEdits.replace).length} · 추가 ${r.noteEdits.added.filter(a=>a.text.trim()).length}</div>`:''}</div>
   ${r.apps.length?`<div class="small"><b>신청 강사</b> ${r.apps.map(a=>`${esc(instName(a.tid))}${a.note?` ("${esc(a.note)}")`:''}`).join(', ')}</div>`:''}
   <label class="f">내부 메모 (학교와 강사에게는 보이지 않음)<textarea id="d-memo">${esc(r.memo)}</textarea></label>
   <div><h3>학교와 주고받은 내용</h3>${thread(r)||'<div class="muted small" style="margin-top:6px">아직 없음</div>'}
    <div class="row" style="margin-top:8px"><input id="d-msg" placeholder="학교에 남길 말" style="flex:1 1 220px" aria-label="학교에 남길 말"><button class="btn sm" data-act="dmsg" data-id="${r.id}">남기기</button></div></div>
  </div></div></div>`;
}
function remindHtml(){
  const rows=myRows(), pend=[...new Set(rows.filter(r=>r.status==='wait').map(r=>r.school))];
  const ss=season(), noKakao=[...new Set(rows.map(r=>r.school))].filter(x=>!(S.contacts[x]||{}).kakao).length;
  const msg=`[충남 1권역 앵커늘봄] 안녕하세요. ${ss.name} 앵커늘봄 프로그램 운영 정보를 학급별로 확인해 주세요. 예상 인원, 교실, 일정, 프로그램 운영 조건(예: 태블릿 제공)을 입력하시면 강사 배정이 시작됩니다. 운영 조건을 충족하지 못하면 해당 프로그램은 진행이 어렵습니다. 경력 강사·보조강사·동일 강사 요청은 우선 고려하지만 강사 수급에 따라 반영되지 않을 수 있습니다. 담당자 연락처(업무번호 또는 휴대폰)와 이메일을 꼭 입력해 주세요.\n\n■ 이번 차수부터 운영 공지는 단체 문자 대신 단체 카톡방과 이메일로 안내합니다. 중요 공지가 모두 카톡방으로 전달되니 꼭 입장해 주세요(입장 후 학교명을 남겨 주세요).\n단체 카톡방: ${kakaoOf(scopeOut(),ss)||'(기준정보에서 링크를 등록해 주세요)'}\n\n확인 링크: (학교별 링크가 자동으로 들어갑니다)\n마감: 11월 13일(금)`;
  return `<div class="ov" data-act="close"><div class="drawer" role="dialog" aria-label="확인 요청"><div class="stack">
   <div class="row between"><h2>확인 요청 보내기</h2><button class="btn" data-act="close">닫기</button></div>
   <div class="muted small">미확인 학교 ${pend.length}곳</div>
   ${kakaoSet(scopeOut(),ss)?'':`<div class="notice bad">${esc(ss.name)} ${scopeOut()?'학교밖(기관)':'학교'} 단체 카톡방 링크가 아직 없습니다. 기준정보에서 등록하면 문구에 들어갑니다.</div>`}<div class="small">카톡방에 아직 입장하지 않은 학교 ${noKakao}곳</div>
   <textarea id="rm-text" rows="11">${esc(msg)}</textarea><div><button class="btn pri" data-act="copy">문구 복사</button></div>
   <div class="tw"><table><thead><tr><th>학교</th><th>학급</th><th>운영 조건 체크</th><th>담당자</th><th>카톡방</th></tr></thead><tbody>${pend.map(s=>{const rs=rows.filter(r=>r.school===s);return `<tr><td>${esc(s)}</td><td class="mono">${rs.length}</td><td class="small">${rs.some(r=>condState(r).has)?'<span class="lv-warn">필요</span>':'-'}</td><td class="muted">${S.contacts[s]?esc(S.contacts[s].name||'대표번호'):'미등록'}</td><td class="small">${(S.contacts[s]||{}).kakao?'<span class="lv-ok">입장</span>':'<span class="muted">미입장</span>'}</td></tr>`}).join('')}</tbody></table></div>
  </div></div></div>`;
}

