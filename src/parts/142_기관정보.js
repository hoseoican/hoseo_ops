/* ───────── 기관 화면 › 기관 정보 (11.491) ─────────
   카드 4개: 담당자 · 학교(기관) · 단체 카톡방 · 비용 · 계약 + 문의처
   입력을 마치면 읽기 전용으로 짧게 보이고 「수정」으로 다시 엽니다. 예전 화면(schFull)도 같은 카드를 씀 */
const cPersonOk = c => c.consent==='yes'?['name','phone','mobile','email'].every(k=>String(c[k]||'').trim()):c.consent==='no'?['phone','email'].every(k=>String(c[k]||'').trim()):false;
const cPlaceOk = c => addrOk(c)&&(!needArea()||areaOk(c));
const ocHead = (id,t,st,stc,btn) => `<div class="oc-h"><h3 id="${id}">${t}</h3>${st?`<span class="oc-st ${stc}">${st}</span>`:''}${btn||''}</div>`;
const ocRad = (name,key,v) => `<div class="oc-rad" role="radiogroup" aria-label="${name}">${[['yes','동의합니다'],['no','동의하지 않습니다']].map(([k,l])=>`<label><input type="radio" name="c-${key}" id="c-${key}-${k==='yes'?'y':'n'}" data-c="${key}" value="${k}" ${v===k?'checked':''}><span>${l}</span></label>`).join('')}</div>`;

/* 담당자: 개인정보 동의(요약 + 자세히) → 연락처 칸. 미동의면 대표번호 · 대표 이메일 */
function ocPerson(c,ss){ const ok=cPersonOk(c), edit=S.ui.cEdit||!ok, W=schIsOut()?'기관':'학교', busy=S.ui.cBusy;
  if(!edit) return `<section class="panel oc" id="cpanel" aria-labelledby="oc-p">${ocHead('oc-p','담당자','입력 완료','lv-ok',`<button class="btn sm" data-act="cedit">수정</button>`)}
    <dl class="oc-kv">${c.consent==='yes'?`<dt>이름</dt><dd>${esc(c.name)}</dd><dt>내선번호</dt><dd class="mono">${esc(c.phone)}</dd><dt>휴대폰번호</dt><dd class="mono">${esc(fmtPhone(c.mobile||''))}</dd><dt>이메일</dt><dd>${esc(c.email)}</dd>`
      :`<dt>${W} 대표번호</dt><dd class="mono">${esc(c.phone)}</dd><dt>${W} 대표 이메일</dt><dd>${esc(c.email)}</dd>`}</dl>
    <div class="oc-tags"><span>개인정보 수집 · 이용 ${c.consent==='yes'?'동의함':'동의하지 않음'}</span>${c.consent==='yes'?`<span>강사에게 연락처 제공 ${c.share==='yes'?'동의함':c.share==='no'?'동의하지 않음':'선택 전'}</span>`:''}</div></section>`;
  return `<section class="panel oc" id="cpanel" aria-labelledby="oc-p">${ocHead('oc-p','담당자',ok?'수정 중':'입력 필요',ok?'muted':'lv-warn')}
    <div class="oc-f"><span class="oc-l">개인정보 수집 · 이용 동의 <i class="oc-req">*</i></span>
     <div class="oc-sum">운영 연락(강사 배정 · 일정 안내 · 긴급 연락)에만 쓰고, 담당자가 바뀌면 바로 삭제합니다. <details class="oc-more"><summary>자세히</summary><dl class="kv small">
      <dt>수집 목적</dt><dd>${esc(ss.name)} 앵커늘봄 프로그램 운영 연락 (강사 배정·일정 안내, 운영 관련 이메일 발송, 긴급 시 전화 연락)</dd>
      <dt>수집 항목</dt><dd>필수: 담당자 이름, 내선번호(업무 전화), 휴대폰번호, 이메일</dd>
      <dt>보유·이용 기간</dt><dd>${esc(S.retention)} 파기 (담당자가 바뀌면 이전 담당자 정보는 바로 삭제)</dd>
      <dt>동의 거부 권리</dt><dd>동의하지 않을 수 있습니다. 동의하지 않으시면 담당자 개별 문자 · 전화 안내는 하지 않고, 학교 대표 이메일과 단체 카톡방 공지로만 안내드립니다. 학교 대표번호는 수업 당일 결강 등 긴급한 경우에만 연락드립니다. 이 경우 일정 변경 · 강사 배정 소식을 늦게 확인하실 수 있습니다.</dd></dl></details></div>
     ${ocRad('개인정보 수집 · 이용 동의','consent',c.consent)}
     <p class="oc-note">동의하지 않으시면 개별 문자 · 전화 안내 없이 학교 대표 이메일과 단체 카톡방으로만 안내드립니다.</p></div>
    ${c.consent==='yes'?`<div class="fgrid oc-g"><label class="f"><span>이름 <i class="oc-req">*</i></span><input id="c-name" data-c="name" value="${esc(c.name)}" autocomplete="off"${String(c.name||'').trim()?'':' class="fneed"'}></label><label class="f"><span>내선번호 (업무 전화) <i class="oc-req">*</i></span><input id="c-phone" data-c="phone" value="${esc(c.phone)}" placeholder="041-000-0000…" inputmode="tel" autocomplete="off"${String(c.phone||'').trim()?'':' class="fneed"'}></label><label class="f"><span>휴대폰번호 <i class="oc-req">*</i></span><input id="c-mobile" data-c="mobile" value="${esc(c.mobile||'')}" placeholder="010-0000-0000…" inputmode="tel" autocomplete="off"${String(c.mobile||'').trim()?'':' class="fneed"'}></label><label class="f"><span>이메일 <i class="oc-req">*</i></span><input id="c-email" data-c="email" type="email" value="${esc(c.email)}" placeholder="name@school.kr…" inputmode="email" autocomplete="off" spellcheck="false"${String(c.email||'').trim()?'':' class="fneed"'}></label></div>
     <div class="oc-f"><span class="oc-l">강사에게 연락처 제공 (선택)</span><div class="oc-sum">배정된 강사가 수업 준비 · 운영 연락을 위해 이름 · 내선번호 · 휴대폰번호를 받고, 해당 차수 수업이 끝나면 쓰지 않습니다. 동의하지 않으시면 강사는 운영 대학 담당자를 통해 연락합니다.</div>${ocRad('강사에게 연락처 제공','share',c.share)}</div>`
    :c.consent==='no'?`<div class="fgrid oc-g"><label class="f"><span>${W} 대표번호 <i class="oc-req">*</i></span><input id="c-phone" data-c="phone" value="${esc(c.phone)}" placeholder="041-000-0000…" inputmode="tel" autocomplete="off"${String(c.phone||'').trim()?'':' class="fneed"'}></label><label class="f"><span>${W} 대표 이메일 <i class="oc-req">*</i></span><input id="c-email" data-c="email" type="email" value="${esc(c.email)}" inputmode="email" autocomplete="off" spellcheck="false"${String(c.email||'').trim()?'':' class="fneed"'}></label></div><p class="oc-note">${W} 대표번호는 긴급한 경우에만 사용합니다.</p>`:''}
    ${c.consent?`<div class="oc-act">${ok?'<button class="btn" data-act="cpcancel">닫기</button>':''}<button class="btn pri" data-act="cpsave"${busy?' aria-busy="true"':''}>${busy?'저장 중…':'담당자 정보 저장'}</button></div>`:''}</section>`; }

/* 학교(기관): 이름(수정 요청) · 주소 · 지역 구분 */
function ocPlace(c,open){ const ok=cPlaceOk(c), edit=S.ui.oEdit||!ok, W=schIsOut()?'기관':'학교', nf=c.nameFix&&c.nameFix!==S.ui.school, busy=S.ui.oBusy;
  if(!edit) return `<section class="panel oc" aria-labelledby="oc-s">${ocHead('oc-s',W,'입력 완료','lv-ok',`<button class="btn sm" data-act="oedit">수정</button>`)}
    <dl class="oc-kv"><dt>${W} 이름</dt><dd>${esc(S.ui.school)}${nf?`<div class="small muted">수정 요청: ${esc(c.nameFix)} · 운영기관 확인 후 반영됩니다</div>`:''}</dd><dt>주소</dt><dd>${esc(c.addr||addrJoin(c))}</dd>${needArea()?`<dt>지역 구분</dt><dd>${esc(c.area||'')}</dd>`:''}</dl></section>`;
  return `<section class="panel oc" aria-labelledby="oc-s">${ocHead('oc-s',W,ok?'수정 중':'입력 필요',ok?'muted':'lv-warn')}
    <label class="f">${W} 이름<input id="c-namefix" data-c="nameFix" value="${esc(c.nameFix||S.ui.school)}" ${open?'':'disabled'}></label>${nf?`<div class="small muted">수정 요청: ${esc(S.ui.school)} → ${esc(c.nameFix)} · 운영기관 확인 후 반영됩니다</div>`:''}
    <div class="oc-f"><span class="oc-l">${W} 주소 <i class="oc-req">*</i></span>${addrFields(c)}<p class="oc-note">강사 배치 지역과 지역규모 판정에 씁니다.${c.addrFrom==='list'?' 운영 목록의 주소로 미리 채웠습니다. 다르면 고쳐 주세요.':''}</p>${c.addr&&!addrOk(c)?`<div class="small muted">예전에 입력한 주소: ${esc(c.addr)}</div>`:''}</div>
    ${needArea()?`<div class="fgrid">${areaField('c',c,true)}</div>`:''}
    <div class="oc-act">${ok?'<button class="btn" data-act="ocancel">닫기</button>':''}<button class="btn pri" data-act="osave"${busy?' aria-busy="true"':''}>${busy?'저장 중…':`${W} 정보 저장`}</button></div></section>`; }

/* 단체 카톡방 */
function ocKakao(c,ss){ if(!fcSch().kakao) return ''; const url=kakaoOf(schIsOut(),ss);
  return `<section class="panel oc" aria-labelledby="oc-k">${ocHead('oc-k','단체 카톡방',c.kakao?'입장함':'입장 전',c.kakao?'lv-ok':'lv-warn')}
    <p class="oc-note" style="margin:0">일정 변경 · 강사 배정 · 서류 공지는 카톡방과 이메일로 안내드립니다. 입장하신 뒤 「○○초 입장했습니다」라고 남겨 주세요.</p>
    ${url?`<div class="row" style="gap:8px"><a class="btn pri" href="${esc(url)}" target="_blank" rel="noopener">카톡방 입장하기</a><button class="btn" data-act="copylink">링크 복사</button></div>`:''}
    <label class="oc-ck"><input type="checkbox" id="c-kakao" data-c="kakao" ${c.kakao?'checked':''}><span>단체 카톡방에 입장했습니다</span></label></section>`; }

/* 비용 · 계약: 학교에서 진행할 일(체크) + 운영 대학이 진행할 일(한 줄) */
function ocCost(rs,open){ const c=contactOf(S.ui.school), a=costAckOf(c), g=bizRule().grade, ok=costOk(c), {W,sch,uni}=costSides(), can=open||!ok, left=sch.filter(x=>!a[x.key]).length;
  return `<section class="panel oc" id="costcard" aria-labelledby="oc-c">${ocHead('oc-c','비용 · 계약',ok?'모두 확인함':`${left}개 남음`,ok?'lv-ok':'lv-warn')}
    ${g?`<div class="notice small" style="margin:0"><b>이 사업의 운영 조건</b> · 3~6학년 대상 사업입니다. 1~2학년은 학급 전체 인원의 <b>${g.max}% 미만</b>이어야 하며, 넘으면 운영할 수 없습니다(운영하면 환수 대상).</div>`:''}
    <p class="oc-note" style="margin:0">${W}에서 진행하실 일입니다. 확인하신 항목에 체크해 주세요.</p>
    <div class="oc-ckl">${sch.map(x=>`<label class="oc-ck"><input type="checkbox" id="cack-${x.key}" data-cack="${x.key}" ${a[x.key]?'checked':''} ${can?'':'disabled'}><span><b>${esc(x.t)}</b>${x.d?`<small>${esc(x.d)}</small>`:''}</span></label>`).join('')}</div>
    <div class="oc-uni"><b>운영 대학이 진행</b> · ${esc(uni.join(', '))}</div></section>`; }

/* 기관 정보 탭 전체 */
function schOrgTab(sch,rs,open,G){ const c=contactOf(sch), ss=season();
  const cost=G===1?`<section class="panel oc">${ocHead('oc-c','비용 · 계약','담당자 정보 먼저','muted')}<p class="oc-note" style="margin:0">담당자 정보를 모두 입력하면 확인할 수 있습니다.</p></section>`:ocCost(rs,open);
  return `<div class="oc-grid"><div class="oc-col">${ocPerson(c,ss)}${ocPlace(c,open)}</div><div class="oc-col">${ocKakao(c,ss)}${cost}</div></div>
   ${S.ui.role==='school'?tHelp(false,true,[...new Set(rs.map(orgOfRow))]):''}`; }

/* 저장 단추: 입력은 칸마다 바로 기록되고, 단추는 빠진 칸 확인 → 저장 중 표시 → 읽기 화면으로 */
function ocAct(a){ const U=S.ui, c=contactOf(U.school);
  const done=(k,msg)=>{ U[k]=true; render(); if(typeof save==='function') save(); setTimeout(()=>{ U[k]=false; if(k==='cBusy') U.cEdit=false; else U.oEdit=false; render(); toast(msg); },450); };
  switch(a){
    case 'cpsave': { const ms=cMissing(c).filter(x=>!/주소|지역/.test(x)); if(ms.length){ toast(`${ms.join(' · ')}을(를) 입력해 주세요`); const f=document.querySelector('#cpanel .fneed'); if(f) f.focus(); return false; }
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(c.email||'').trim())){ toast('이메일 주소 형식을 확인해 주세요 (예: name@school.kr)'); const e=document.getElementById('c-email'); if(e) e.focus(); return false; }
      done('cBusy','담당자 정보를 저장했습니다'); return false; }
    case 'cpcancel': U.cEdit=false; return true;
    case 'oedit': U.oEdit=true; return true;
    case 'ocancel': U.oEdit=false; return true;
    case 'osave': { if(!addrOk(c)){ toast(!c.addrDo?'주소의 시·도를 골라 주세요':!c.addrSi?'주소의 시·군·구를 골라 주세요':'나머지 주소를 입력해 주세요'); return false; }
      if(needArea()&&!areaOk(c)){ toast('지역 구분을 골라 주세요'); return false; }
      done('oBusy',`${schIsOut()?'기관':'학교'} 정보를 저장했습니다`); return false; }
  } return null; }
