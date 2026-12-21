/* ---------- 강사 화면 ---------- */
/* 강사 로그인 비밀번호 칸: 브라우저가 관리자 계정을 채우지 못하게 글자 칸에 점으로 가림 (지원 안 하는 브라우저는 비밀번호 칸) */
const PIN_MASK = typeof CSS!=='undefined'&&!!CSS.supports&&CSS.supports('-webkit-text-security','disc');
/* 비밀번호 초기화 요청을 보낸 뒤 로그인 화면에 남기는 안내 */
const tPinReqNote = () => { const k=S.ui.tPinAsk, q=S.ui.tPinReqOk;   /* 11.478 「비밀번호를 잊었어요」 → 안내 · 확인 → 보내기 */
  if(k&&k.err) return `<div class="pinbox err" id="pin-err" role="alert"><b>이름과 연락처를 먼저 입력해 주세요</b><p>초기화 요청은 이름 · 연락처로 강사를 찾아 보냅니다. 두 칸을 채운 뒤 다시 눌러 주세요.</p><div class="pinbox-b"><button type="button" class="btn" data-act="tpinreqx">닫기</button></div></div>`;
  if(k) return `<div class="pinbox" role="region" aria-labelledby="pin-h"><b id="pin-h">비밀번호 초기화를 요청할까요?</b><div class="pinbox-w"><span>이름</span>${esc(k.name)}<span>연락처</span>${esc(k.phone)}</div><p>요청하면 운영 담당자가 확인하고 비밀번호를 초기화합니다. 초기화되면 같은 이름 · 연락처로 로그인해 새 비밀번호를 정합니다. 평일 9시~18시 외에는 처리가 늦어질 수 있습니다.</p><div class="pinbox-b"><button type="button" class="btn" data-act="tpinreqx"${k.busy?' disabled':''}>취소</button><button type="button" class="btn pri pinbox-go" data-act="tpinreqgo"${k.busy?' aria-busy="true"':''}>${k.busy?'<span class="spin" aria-hidden="true"></span>요청 보내는 중…':'초기화 요청 보내기'}</button></div></div>`;
  if(!q) return ''; return `<div class="notice stack" role="status" style="gap:4px"><b>${q.already?'이미 비밀번호 초기화 요청이 접수되어 있습니다':'비밀번호 초기화 요청을 접수했습니다'}</b><span class="small">운영 담당자가 초기화하면, 같은 이름 · 연락처로 다시 로그인해 앞으로 쓸 새 비밀번호를 정해 주세요. 평일 9시~18시 외에는 처리가 늦어질 수 있습니다.</span></div>`; };
/* 「비밀번호를 잊었어요」: 이름 · 연락처를 확인하고 안내 상자를 엶 (보내기는 tpinreqgo) */
function tPinAskOpen(){ const n=((document.getElementById('tl-name')||{}).value||'').trim(), ph=((document.getElementById('tl-phone')||{}).value||'').trim();
  S.ui.tlName=n; S.ui.tlPhone=ph; S.ui.tPinReqOk=null;
  if(!n||ph.replace(/\D/g,'').length<9){ S.ui.tPinAsk={err:true}; render(); setTimeout(()=>{ const x=document.getElementById(!n?'tl-name':'tl-phone'); if(x) x.focus(); },0); return; }
  S.ui.tPinAsk={name:n,phone:ph}; render(); setTimeout(()=>{ const b=document.querySelector('.pinbox-go'); if(b) b.focus(); },0); }
/* 운영 프로그램 소개 페이지 안내 (강사 포털 · 모든 사업 같은 링크) */
const PROG_LINK = 'https:'+'/'+'/nb.hoseo.ac.kr/main/menu?gc=1115GEBD';
const PROG_NOTE = '방학집중형 · 소외지역형 프로그램도 추가로 올릴 예정입니다.';
const PROG_ICO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5V5a2 2 0 0 1 2-2h12v15H6a2 2 0 0 0-2 2z"/><path d="M8 7h6M8 11h6"/></svg>';
const PROG_EXT = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
const tProgCard = () => `<div class="panel ivnew progcard"><span class="ivnew-i" aria-hidden="true">${PROG_ICO}</span><div class="ivnew-b"><div class="ivnew-t"><b>운영 프로그램 둘러보기</b></div><div class="small muted">운영 중인 초등방과후 프로그램을 볼 수 있습니다. ${PROG_NOTE}</div></div><a class="btn ivnew-btn" href="${PROG_LINK}" target="_blank" rel="noopener">보러 가기 ${PROG_EXT}</a></div>`;
const tProgLine = () => `<div class="progline"><span class="progline-i" aria-hidden="true">${PROG_ICO}</span><span>어떤 프로그램이 있는지 궁금하면 프로그램 소개 페이지에서 볼 수 있습니다. <span class="muted">${PROG_NOTE}</span></span><a href="${PROG_LINK}" target="_blank" rel="noopener">프로그램 둘러보기 ${PROG_EXT}</a></div>`;
function teacherGate(){
  const demo=S.instructors.filter(t=>t.example).slice(0,3);
  const ps=S.ui.tPinSetup;
  if(ps) return `<div class="stack" style="max-width:640px"><div class="panel stack"><span class="logo-h" role="img" aria-label="호서대학교"></span>
    <div><h2>${esc(ps.tname||ps.name)} 강사님, 처음 로그인입니다</h2><div class="muted small" style="margin-top:4px">방금 입력한 번호가 앞으로 로그인할 때 쓰는 <b>비밀번호</b>가 됩니다. 확인을 위해 한 번 더 입력해 주세요.</div></div>
    <label class="f" style="max-width:260px">비밀번호 한 번 더<input id="tl-pin2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="12"></label>
    <div class="row"><button class="btn pri" data-act="tpinset">비밀번호 정하고 들어가기</button><button class="btn" data-act="tpinback">처음부터 다시 입력</button></div>
    ${tHelp(true)}
    <div class="small muted">비밀번호는 다른 사람이 이름과 연락처만으로 내 신청·배치 정보를 보지 못하게 막아 줍니다. 잊어버리지 않도록 꼭 기억해 주세요. 잊어버리면 로그인 화면의 「비밀번호 초기화 요청」으로 초기화를 요청할 수 있습니다. 업무 시간(평일 9시~18시) 외에는 초기화 승인이 늦어질 수 있습니다.</div></div></div>`;
  if(tRoleA()) return `<div class="stack" style="max-width:760px">
   <div class="panel stack"><span class="logo-h" role="img" aria-label="호서대학교"></span><div><h2>${esc(bizWords('보조강사 수업 신청'))}</h2><div class="muted small" style="margin-top:4px">해당하는 쪽을 골라 주세요.</div></div>
    <div class="agate">
     <section class="ag-card ag-new"><div class="ag-badge">처음 오셨나요?</div><h3>보조강사 가입이 먼저 필요합니다</h3>
      <ul class="small"><li>이 페이지에 <b>처음</b> 들어오셨다면 가입부터 해 주세요</li><li>주강사 선발 명단에 없어도 가입할 수 있습니다</li><li>가입하면 바로 보조강사 수업에 신청할 수 있습니다</li></ul>
      <button class="btn pri ag-go" data-act="tsignup">처음이에요 · 보조강사 가입하기 →</button></section>
     <section class="ag-card ag-old${S.ui.tPinAsk?' pinask':''}" data-login><div class="ag-badge alt">가입한 적이 있나요?</div><h3>로그인</h3><div class="small muted">보조강사로 가입했거나 <b>주강사 명단</b>에 있는 분</div>
      <label class="f">이름<input id="tl-name" value="${esc(S.ui.tlName||'')}" autocomplete="name"${S.ui.tPinAsk&&S.ui.tPinAsk.err&&!S.ui.tlName?' aria-invalid="true" aria-describedby="pin-err"':''}></label><label class="f">휴대폰번호<input id="tl-phone" name="tl-tel" value="${esc(S.ui.tlPhone||'')}" placeholder="010-0000-0000" inputmode="tel" autocomplete="tel"${S.ui.tPinAsk&&S.ui.tPinAsk.err?' aria-invalid="true" aria-describedby="pin-err"':''}></label>
      <label class="f">비밀번호<input id="tl-pin" name="tl-code" type="${PIN_MASK?'text':'password'}" class="pinmask" inputmode="numeric" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore maxlength="12" placeholder="숫자 6자리 이상"></label>
      ${tPinReqNote()}<div class="row" style="gap:6px"><button class="btn" data-act="tlogin">로그인</button><button class="btn" data-act="tpinreq">비밀번호 초기화 요청</button></div><div class="small muted">명단에 없는 정보면 가입 화면으로 넘어갑니다. 비밀번호를 잊었으면 이름·휴대폰번호를 입력하고 「비밀번호 초기화 요청」을 눌러 주세요. 업무 시간(평일 9시~18시) 외에는 초기화 승인이 늦어질 수 있습니다.</div></section>
    </div>
    ${tHelp(false)}</div></div>`;
  return `<div class="tlog-wrap"><div class="stack tlog-main">
   <div class="notice">강사가 처음 들어오면 보이는 화면입니다. 시연용: 강사 명단에 있는 예시 강사 ${demo.map(t=>`<button class="btn sm" data-act="tfill" data-n="${esc(t.name)}" data-p="${esc(t.phone)}" data-pin="123456">${esc(t.name)} ${esc(t.phone)}</button>`).join(' ')} (비밀번호 123456)를 눌러 채우거나, 명단에 없는 이름으로 입력해 보세요(신청 불가 안내가 나옵니다).${(()=>{const x=S.instructors.find(t=>t.id==='t-info');return x?`<div style="margin-top:8px"><b>이메일·분야가 빠진 강사 예시:</b> <button class="btn sm" data-act="tfill" data-n="${esc(x.name)}" data-p="${esc(x.phone)}">${esc(x.name)} ${esc(x.phone)}</button>${x.email||x.progs.length?' <button class="btn sm" data-act="tinfo-reset">이 예시 강사 정보 다시 비우기</button>':''} </div>`:'';})()}</div>
   <div class="panel tlog${S.ui.tPinAsk?' pinask':''}" data-login><h2>강사 로그인</h2>
    <div class="tlog-f"><label class="f">이름<input id="tl-name" value="${esc(S.ui.tlName||'')}" autocomplete="name"${S.ui.tPinAsk&&S.ui.tPinAsk.err&&!S.ui.tlName?' aria-invalid="true" aria-describedby="pin-err"':''}></label><label class="f">연락처<input id="tl-phone" name="tl-tel" value="${esc(S.ui.tlPhone||'')}" placeholder="010-0000-0000" inputmode="tel" autocomplete="tel"${S.ui.tPinAsk&&S.ui.tPinAsk.err?' aria-invalid="true" aria-describedby="pin-err"':''}></label>
     <label class="f">비밀번호<input id="tl-pin" name="tl-code" type="${PIN_MASK?'text':'password'}" class="pinmask" inputmode="numeric" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore maxlength="12" placeholder="숫자 6~12자리" value="${esc(S.ui.tlPin||'')}"${S.ui.tlErr?' aria-invalid="true" aria-describedby="tl-err"':''}></label></div>
    ${tRegErr()}${tPinReqNote()}<button class="btn pri tlog-go" data-act="tlogin">로그인</button>
    <div class="tlog-l"><details class="tlog-help"><summary>처음 로그인 안내</summary><div class="small muted">처음 로그인한다면 앞으로 쓸 비밀번호(숫자 6~12자리)를 정해 입력하세요. 다음부터 같은 번호로 로그인합니다. 신규 강사 등록(이력서)을 하고 선발된 강사는 그때 정한 비밀번호로 로그인합니다. 비밀번호를 잊었다면 이름 · 연락처를 넣고 「비밀번호를 잊었어요」를 누르세요. 관리자가 초기화하면 같은 이름 · 연락처로 다시 로그인해 새 비밀번호를 정합니다. 업무 시간(평일 9시~18시) 외에는 초기화가 늦어질 수 있습니다.</div></details><button class="lnk" data-act="tpinreq">비밀번호를 잊었어요</button></div></div>
   <div class="panel ivnew"><span class="ivnew-i" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7"/><path d="M19 8v6M16 11h6"/></svg></span><div class="ivnew-b"><div class="ivnew-t"><b>신규 강사 등록</b><span class="ivnew-tag">처음이신가요?</span></div><div class="small muted">강사 명단에 없는 분은 등록 후 면접을 거쳐 수업 배치 신청을 할 수 있습니다.</div><div class="ivnew-l2">이미 등록했다면 <b>위 강사 로그인</b>으로 들어가 등록 내용을 확인 · 수정합니다.</div></div><button class="btn ivnew-btn" data-act="ivgo">등록하기 →</button></div>
   ${tProgCard()}
   <details class="tlog-qd"><summary><span class="o">문의 안내 열기</span><span class="c">문의 안내 닫기</span></summary>${tHelp(false)}</details></div>
   <aside class="tlog-side">${tHelp(false)}</aside></div>`;
}
/* 보조강사 가입 화면 */
function asstSignupForm(){ const g=S.ui.tSignup, J=g.job;
  return `<div class="stack" style="max-width:680px"><div class="panel stack asu"><span class="logo-h" role="img" aria-label="호서대학교"></span>
   <div><h2>보조강사 가입</h2><div class="muted small" style="margin-top:4px">입력한 이름·휴대폰번호·비밀번호로 다음부터 로그인합니다. 가입하면 바로 보조강사 모집 수업에 신청할 수 있습니다.</div></div>
   <div class="fgrid"><label class="f">이름 *<input id="su-name" data-su="name" value="${esc(g.name||'')}" autocomplete="name" maxlength="20"></label>
    <label class="f">휴대폰번호 *<input id="su-phone" data-su="phone" value="${esc(g.phone||'')}" placeholder="010-0000-0000" inputmode="tel" maxlength="13"></label>
    <label class="f" style="grid-column:span 2">이메일 *<input id="su-email" data-su="email" type="email" value="${esc(g.email||'')}" placeholder="name@example.com" inputmode="email"></label>
    <label class="f">활동 지역 *<select id="su-region" data-su="region"><option value="">골라 주세요</option>${ASST_REGIONS.map(x=>`<option ${g.region===x?'selected':''}>${x}</option>`).join('')}</select></label>
    <label class="f">교육 관련 경력 *<span class="row" style="gap:6px"><input id="su-years" data-su="years" type="number" min="0" max="60" step="1" inputmode="numeric" value="${esc(g.years??'')}" style="width:90px">년</span></label></div>
   <div class="stack" style="gap:6px"><div class="small"><b>차량 운용 가능 여부 *</b> <span class="muted">(학교 간 이동이 필요한 배치 참고)</span></div><div class="yn"><label><input type="radio" name="su-car" data-sur="car" value="yes" ${g.car==='yes'?'checked':''}>차량 운용 가능</label><label><input type="radio" name="su-car" data-sur="car" value="no" ${g.car==='no'?'checked':''}>차량 없음</label></div></div>
   <div class="fgrid"><label class="f">직업 *<select id="su-job" data-sujob="1"><option value="">골라 주세요</option>${ASST_JOBS.map(x=>`<option ${J===x?'selected':''}>${x}</option>`).join('')}</select></label>
    ${J==='대학생'||J==='대학원생'?`<label class="f">학교 *<input id="su-school" data-su="jobSchool" value="${esc(g.jobSchool||'')}" placeholder="예: 호서대학교"></label><label class="f">학과 *<input id="su-major" data-su="jobMajor" value="${esc(g.jobMajor||'')}" placeholder="예: 유아교육과"></label>`:''}
    ${J==='일반인'?`<label class="f" style="grid-column:span 2">직업 직접 입력 *<input id="su-etc" data-su="jobEtc" value="${esc(g.jobEtc||'')}" placeholder="예: 회사원, 주부"></label>`:''}</div>
   ${J==='전문강사'?`<div class="stack" style="gap:6px"><div class="small"><b>활동 분야 *</b> <span class="muted">(여러 개 고를 수 있습니다)</span></div><div class="row" style="gap:10px;flex-wrap:wrap">${ASST_FIELDS.map(f=>`<label class="row small" style="gap:4px"><input type="checkbox" data-sufield="${f}" ${(g.jobFields||[]).includes(f)?'checked':''}>${f}</label>`).join('')}</div></div>`:''}
   <div class="fgrid"><label class="f">비밀번호 * <span class="muted small">(숫자 6~12자리)</span><input id="su-pin" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password"></label><label class="f">비밀번호 한 번 더 *<input id="su-pin2" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password"></label></div>
   <div class="conds"><div class="conds-h"><span>개인정보 수집·이용 동의 (필수)</span></div><div style="padding:10px 12px"><dl class="kv small">
     <dt>수집 목적</dt><dd>보조강사 모집·배치, 배치 결과·일정 안내</dd><dt>수집 항목</dt><dd>이름, 휴대폰번호, 이메일, 활동 지역, 교육 관련 경력, 차량 운용 여부, 직업(학교·학과 / 활동 분야 / 직업)</dd><dt>보유·이용 기간</dt><dd>강사 명단 등록 기간 동안 (삭제를 요청하면 바로 파기)</dd><dt>동의 거부 권리</dt><dd>거부할 수 있으나, 이 경우 보조강사 신청과 배치 안내가 어렵습니다.</dd></dl>
     <label class="row small" style="margin-top:8px"><input type="checkbox" id="su-agree" ${g.agree?'checked':''}> 동의합니다</label></div></div>
   <div class="row" style="gap:8px"><button class="btn pri" data-act="tsignup-ok">가입하고 보조강사 신청하기</button><button class="btn" data-act="tsignup-back">로그인 화면으로</button></div></div></div>`; }
function asstSignupRead(){ const g=S.ui.tSignup, v=id=>((document.getElementById(id)||{}).value||'').trim();
  Object.assign(g,{name:v('su-name'),phone:v('su-phone'),email:v('su-email'),region:v('su-region'),years:v('su-years'),job:v('su-job')||g.job||'',jobSchool:v('su-school'),jobMajor:v('su-major'),jobEtc:v('su-etc'),agree:!!(document.getElementById('su-agree')||{}).checked});
  const c=document.querySelector('[data-sur=car]:checked'); g.car=c?c.value:''; if(g.job==='전문강사') g.jobFields=[...document.querySelectorAll('[data-sufield]:checked')].map(x=>x.dataset.sufield);
  const pin=v('su-pin'), pin2=v('su-pin2');
  if(!/^[가-힣A-Za-z][가-힣A-Za-z\s]{0,18}[가-힣A-Za-z]$/.test(g.name)) return {err:'이름을 확인해 주세요 (한글 또는 영문 2~20자)'};
  if(!mobileOk(g.phone)) return {err:'휴대폰번호는 010으로 시작하는 11자리 숫자로 입력해 주세요'};
  if(!mailOk(g.email)) return {err:'이메일 주소 형식을 확인해 주세요 (예: name@example.com)'};
  if(!g.region) return {err:'활동 지역을 골라 주세요'};
  if(!/^\d{1,2}$/.test(g.years)) return {err:'교육 관련 경력 연수를 숫자로 입력해 주세요 (없으면 0)'};
  if(g.car!=='yes'&&g.car!=='no') return {err:'차량 운용 가능 여부를 골라 주세요'};
  if(!ASST_JOBS.includes(g.job)) return {err:'직업을 골라 주세요'};
  if((g.job==='대학생'||g.job==='대학원생')&&(!g.jobSchool||!g.jobMajor)) return {err:'학교와 학과를 입력해 주세요'};
  if(g.job==='전문강사'&&!(g.jobFields||[]).length) return {err:'활동 분야를 하나 이상 골라 주세요'};
  if(g.job==='일반인'&&!g.jobEtc) return {err:'직업을 직접 입력해 주세요'};
  if(!/^\d{6,12}$/.test(pin)) return {err:'비밀번호는 숫자 6~12자리로 입력해 주세요'};
  if(pin!==pin2) return {err:'두 번 입력한 비밀번호가 다릅니다'};
  if(!g.agree) return {err:'개인정보 수집·이용에 동의해 주세요'};
  return {info:{name:g.name,phone:g.phone,email:g.email,region:g.region,years:+g.years,car:g.car,job:g.job,jobSchool:g.jobSchool,jobMajor:g.jobMajor,jobFields:g.job==='전문강사'?g.jobFields:[],jobEtc:g.jobEtc,pin,pin2,consent:true}}; }
/* 보조강사 신청 페이지 본문: 보조강사 모집만 */
/* 신청 페이지 「제출 서류 · 비용 안내」(주강사 · 보조강사): 배정 뒤 낼 서류, 그 정보 · 서명으로 만들어 학교에 보내는 서류(빈 양식 보기), 검진비 등 본인 부담.
   시기마다 첫 신청 때 한 번 확인받고(tdoc), 신청 기록에 확인 시각(dc)을 남김. 확인한 뒤에는 한 줄로 접힘 */
const TDOC_SUB=[['인적사항 · 이력 · 서명 · 증명사진'],['신분증 · 통장 사본'],['채용신체검사서','비용','건강검진결과서 대체 가능, 출강일 기준 1년 이내 유효'],['잠복결핵검사결과서','비용','유효기간 없음, 피검사'],['최종학력 졸업증명서','수수료'],['자격증 사본 · 경력증명서','해당자']];
const TDOC_GEN=[['0','범죄경력조회 · 행정정보 이용 동의서','pdf'],['1','이력서','pdf'],['3','개인정보 수집 · 이용 및 제3자 제공 동의서','pdf'],['7','청렴서약서','pdf'],['8','성범죄 · 아동학대 수사여부 부존재 확인 서약서','pdf'],['9','개인정보 보안서약서(수탁자)','pdf'],['10','교육의 중립성 준수 서약서','pdf'],['11','안전관리 서약서','pdf',1],['12','강사 서약서','pdf',1]];
const tDocKey = () => 'tdoc:'+curBiz()+':'+season().name+':'+S.ui.teacher;
function tDocAt(){ let v=0; try{ v=+localStorage.getItem(tDocKey())||0; }catch(e){} if(v) return v;
  const t=S.ui.teacher, a=tLive().flatMap(r=>[...(r.apps||[]),...(r.aApps||[])]).find(a=>a.tid===t&&a.dc); return a?a.dc:0; }
function tDocSet(){ const v=Date.now(); try{ localStorage.setItem(tDocKey(),String(v)); }catch(e){} S.ui.tdocOpen=false; return v; }
function tDocsNotice(A){ const at=tDocAt(), open=S.ui.tdocOpen!=null?S.ui.tdocOpen:!at, pg=!!window.ON_PAGES;
  if(!open) return `<div class="panel row small" style="gap:8px;padding:8px 12px;flex-wrap:wrap"><b>제출 서류 · 비용 안내</b><span class="muted">배정되면 강사 서류 제출 · 검진비 등은 본인 부담${at?` · ${md(new Date(at).toISOString().slice(0,10))} 확인함`:''}</span><button class="lnk" data-act="tdocopen" style="margin-left:auto">펼치기</button></div>`;
  const tag=(t,c)=>`<span style="font-size:12px;padding:1px 6px;border-radius:6px;margin-left:4px;${c==='g'?'background:#F1EFE8;color:#5F5E5A':'background:#FCEBEB;color:#A32D2D'}">${t}</span>`;
  const sub=TDOC_SUB.map((x,i)=>{ const g=x[0].indexOf('졸업')>=0&&A; return `<li style="padding:4px 0;border-top:${i?'1px solid #F1E4C8':'0'}"><span class="muted" style="display:inline-block;min-width:18px">${i+1}</span>${esc(x[0])}${g?tag('보조강사는 선택','g'):x[1]?tag(x[1],x[1]==='해당자'?'g':''):''}${x[2]?`<div class="small muted" style="margin-left:18px">${esc(x[2])}</div>`:''}</li>`; }).join('');
  const gen=TDOC_GEN.filter(x=>!(A&&x[3])).map((x,i)=>`<li class="row" style="gap:6px;padding:4px 0;border-top:${i?'1px solid #EEE':'0'}"><span class="muted" style="display:inline-block;min-width:18px">${x[0]}</span><span style="flex:1">${esc(x[1])}${x[3]?' <span class="small muted">(해당 시)</span>':''}</span>${pg?`<a class="lnk small" href="docs/blank/f${x[0]}.${x[2]}" target="_blank" rel="noopener">양식 보기</a>`:''}</li>`).join('');
  return `<div class="panel" style="padding:12px 14px">
   <div class="row" style="justify-content:space-between;gap:8px;margin-bottom:8px"><b>제출 서류 · 비용 안내</b>${at?`<button class="lnk small" data-act="tdocclose">접기</button>`:''}</div>
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">
    <div style="border:1px solid #EFD9A8;background:#FFF8EA;border-radius:10px;padding:10px 12px"><b style="color:#854F0B">배정되면 내야 하는 서류</b><ul style="list-style:none;margin:6px 0 0;padding:0;font-size:13px">${sub}</ul>
     <div class="small" style="margin-top:8px;line-height:1.6">검진비 · 발급 수수료 등 서류 준비에 드는 <b>비용은 본인 부담</b>이며, 사업단에서 따로 지원하지 않습니다. 서류를 모두 낼 수 있는 분만 신청해 주세요.</div></div>
    <details style="border:1px solid #E5E5E5;border-radius:10px;padding:10px 12px;align-self:start"><summary style="cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:8px"><span><b style="color:var(--ink,#222)">학교에 보내는 서류 ${TDOC_GEN.filter(x=>!(A&&x[3])).length}가지</b> <span class="small muted">· 제출하신 정보와 서명으로 만듭니다</span></span><span class="small" style="color:#89171A;font-weight:600;white-space:nowrap">보기 ${ico('chev','fl')}</span></summary><ul style="list-style:none;margin:6px 0 0;padding:0;font-size:13px">${gen}</ul>
     <div class="small muted" style="margin-top:6px">${pg?'「양식 보기」는 빈 양식(PDF)입니다. ':''}내 정보가 들어간 서류는 서류 제출 페이지에서 미리 받아 볼 수 있습니다.</div></details>
   </div></div>`; }
/* 이동 시간 확인: 신청하려는 수업(묶음이면 묶음 전체)과 같은 날, 앞뒤 30분 안에 끝나거나 시작하는 내 수업(배치 완료 · 신청해 둔 수업, 모든 사업)이 있으면 확인 팝업. 같은 장소는 뺌 */
const TRAVEL_MIN = 30;
function tTravelNear(tid,r,asAsst){ const G=asAsst?[r]:bunRows(r), gI=new Set(G.map(x=>x.id)), out=new Map();
  const mine=x=>fi(x)===tid||fa(x)===tid||((x.apps||[]).some(a=>a.tid===tid)&&(fi(x)===tid||(x.status==='recruit'&&!fi(x))))||(x.aOpen&&(x.aApps||[]).some(a=>a.tid===tid));
  G.forEach(g=>{ if(g.ts==null) return; const gd=new Set(asAsst?aDaysOf(g):classDays(g));
    S.rows.forEach(x=>{ if(gI.has(x.id)||x.status==='cancel'||x.ts==null||sameBun(x,g)||!mine(x)||mgN(x.school)===mgN(g.school)) return;
      const before=x.te<=g.ts, gap=before?g.ts-x.te:g.te<=x.ts?x.ts-g.te:-1; if(gap<0||gap>TRAVEL_MIN) return;
      const xa=fi(x)!==tid&&(fa(x)===tid||(x.aApps||[]).some(a=>a.tid===tid)), ov=(xa?aDaysOf(x):classDays(x)).filter(d=>gd.has(d)).sort(); if(!ov.length) return;
      const fin=fi(x)===tid||fa(x)===tid, role=fi(x)===tid?'주강사':fa(x)===tid?'보조강사':(x.apps||[]).some(a=>a.tid===tid)?'주강사 신청':'보조강사 신청';
      const o=out.get(x.id); if(!o||gap<o.gap) out.set(x.id,{x,g,gap,before,fin,role,n:ov.length,first:ov[0]}); }); });
  return [...out.values()].sort((a,b)=>(b.fin-a.fin)||(a.gap-b.gap)); }
/* 신청 버튼 처리 전에 부름: 팝업을 띄웠으면 true(확인하면 같은 버튼을 다시 눌러 이어서 신청). 확인 후 2분 동안은 다시 묻지 않음 */
function tTravelAsk(el,id,asAsst){ const tid=S.ui.teacher||S.ui.tAuth, r=S.rows.find(x=>x.id===id); if(!r||!tid) return false;
  if(el.dataset.trok&&Date.now()-(+el.dataset.trok)<120000) return false;
  const L=tTravelNear(tid,r,asAsst); if(!L.length) return false;
  const nm=x=>`${esc(shortSch(x.school))} ${esc(clsName(x))}`, tm=x=>`${daysTxt(x.days||[])} ${hm(x.ts)}~${hm(x.te)}`, per=x=>`${md(x.start)}~${md(x.end)}`, chip=x=>x.bizName?`<span class="chip bzchip ${bzCls(x.biz)}">${esc(x.bizName)}</span> `:'';
  const way=o=>{ const a=o.before?o.x:o.g, b=o.before?o.g:o.x, q=y=>encodeURIComponent(y.addr||y.school); return `https://map.kakao.com/?sName=${q(a)}&eName=${q(b)}`; };
  const card=o=>{ const a=o.before?o.x:o.g, b=o.before?o.g:o.x; return `<div class="trv-c ${o.fin?'fin':''}"><div class="trv-k">${o.fin?'현재 배치된 수업':'신청해 둔 수업'} · ${o.role}</div><div>${chip(o.x)}<b>${nm(o.x)}</b></div><div class="mono small">${tm(o.x)} · ${per(o.x)}</div>
    <div class="trv-tl"><div><b>${esc(shortSch(a.school))}</b><span class="mono">${hm(a.te)} 끝</span></div><em>${o.gap?o.gap+'분':'바로 이어짐'}</em><div><b>${esc(shortSch(b.school))}</b><span class="mono">${hm(b.ts)} 시작</span></div></div>
    <div class="small muted">같은 날 ${o.n}일 · 첫 날 ${md(o.first)}</div><a class="small" href="${way(o)}" target="_blank" rel="noopener">지도에서 두 장소 길찾기 열기</a></div>`; };
  const box=document.createElement('div'); box.className='trv-bg';
  box.innerHTML=`<div class="trv" role="dialog" aria-modal="true" aria-label="이동 시간 확인"><b class="trv-h">이동 시간을 확인해 주세요</b>
   <p>신청하려는 수업 앞뒤 ${TRAVEL_MIN}분 안에 <b>${L.some(o=>o.fin)?'현재 배치된 수업':'신청해 둔 수업'}</b>${L.some(o=>o.fin)&&L.some(o=>!o.fin)?'과 신청해 둔 수업':''}이 있습니다. 두 장소 사이 이동 시간을 확인하신 뒤, 시간 안에 이동할 수 있을 때만 신청해 주세요.</p>
   <div class="trv-c me"><div class="trv-k">신청하려는 수업${asAsst?' · 보조강사':''}</div><div>${chip(r)}<b>${nm(r)}</b></div><div class="mono small">${tm(r)} · ${per(r)}</div></div>
   ${L.map(card).join('')}
   <label class="trv-ck"><input type="checkbox" id="trv-ck"> 이동 시간을 확인했고, 시간 안에 이동할 수 있습니다.</label>
   <div class="row" style="justify-content:flex-end;gap:6px"><button class="btn sm" data-x="0">취소</button><button class="btn sm pri" data-x="1">확인하고 신청하기</button></div></div>`;
  document.body.appendChild(box);
  box.addEventListener('click',e=>{ const x=e.target.closest('[data-x]'); if(!x){ if(e.target===box) box.remove(); return; } if(x.dataset.x==='0'){ box.remove(); return; }
    if(!box.querySelector('#trv-ck').checked){ toast('이동 시간 확인란에 체크해 주세요'); return; } box.remove(); el.dataset.trok=String(Date.now()); el.click(); });
  return true; }
function tDocAsk(el){ const box=document.createElement('div');
  box.setAttribute('style','position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:9000;padding:16px');
  box.innerHTML=`<div role="dialog" aria-modal="true" aria-label="신청 전 확인" style="background:#fff;border-radius:12px;max-width:440px;width:100%;padding:18px 18px 14px">
   <b style="font-size:16px">신청 전에 확인해 주세요</b>
   <p style="font-size:14px;line-height:1.7;margin:8px 0 12px">배정되면 강사 서류를 제출해야 합니다. 채용신체검사서 · 잠복결핵검사결과서 등 검사비와 발급 수수료는 <b>본인 부담</b>이며 사업단에서 지원하지 않습니다.</p>
   <label class="row" style="gap:8px;font-size:14px;padding:10px 12px;border:1px solid #DDD;border-radius:8px;margin-bottom:12px"><input type="checkbox" id="tdoc-ck"> 비용을 직접 내고 서류를 모두 제출하겠습니다</label>
   <div class="row" style="justify-content:flex-end;gap:6px"><button class="btn sm" data-x="0">취소</button><button class="btn sm pri" data-x="1">확인하고 신청</button></div></div>`;
  document.body.appendChild(box);
  box.addEventListener('click',e=>{ const x=e.target.closest('[data-x]'); if(!x){ if(e.target===box) box.remove(); return; } if(x.dataset.x==='0'){ box.remove(); return; }
    if(!box.querySelector('#tdoc-ck').checked){ toast('확인란에 체크해 주세요'); return; } tDocSet(); box.remove(); el.click(); }); }
function viewTeacherAsst(){ const t=S.instructors.find(x=>x.id===S.ui.tAuth), pan=tAsstPanel(t), A=tLive().filter(r=>(r.aApps||[]).some(a=>a.tid===t.id)), mine=tLive().filter(r=>fa(r)===t.id&&r.status!=='cancel');
  return `<div class="stack tpage ${tMulti()?bzCls(curBiz()):''}${tSwap('teacher')}">${tBizTabs(t)}${tTodo(t)}
   <ol class="tflow" aria-label="신청 진행 단계"><li class="on"><div><b><span class="tno">1</span>보조강사 수업 신청</b><span>모집 ${tLive().filter(r=>tInBiz(r)&&asOk(r)&&r.aOpen&&fi(r)!==t.id&&fa(r)!==t.id).length}개</span></div></li>
    <li><button data-act="tgo" data-v="tmine" data-sub="sched"><b><span class="tno">2</span>결과 기다리는 중</b><span>${A.filter(r=>fa(r)!==t.id&&r.aOpen).length}개 · 마이페이지에서 보기 ›</span></button></li>
    <li><button data-act="tgo" data-v="tmine" data-sub="sched"><b><span class="tno">3</span>배치 확정 · 일정</b><span>${mine.length}개 · 마이페이지에서 보기 ›</span></button></li></ol>
   ${pan||`<div class="panel stack"><b>지금 모집 중인 보조강사 수업이 없습니다.</b></div>`}</div>`; }
/* 강사 로그인(11.419): 신규 강사 등록 기록은 있는데 비밀번호가 틀렸을 때 */
const tRegErr = () => { const E=S.ui.tlErr; if(!E) return '';
  return `<div class="tlog-err" id="tl-err" role="alert"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><b>신규 강사로 등록한 기록이 있습니다</b><p>${esc(E.msg||'비밀번호가 맞지 않습니다. 이력서를 낼 때 정한 비밀번호(숫자 6~12자리)를 넣어 주세요. 기억나지 않으면 아래 「비밀번호를 잊었어요」를 눌러 주세요.')}</p></div>`; };
function teacherDenied(){
  const g=S.ui.tDenied, L=S.recruitLink, O=S.ops;
  if(g.asstOnly) return `<div class="stack" style="max-width:640px"><div class="panel stack"><span class="logo-h" role="img" aria-label="호서대학교"></span><h2>보조강사로 가입한 계정입니다</h2>
   <div>${esc(g.name)} 님은 <b>보조강사 신청 페이지</b>에서 가입하셨습니다. 이 페이지는 주강사(선발 강사 명단) 전용입니다. 안내받은 <b>보조강사 신청 링크</b>로 접속해 주세요.</div>
   <div><button class="btn" data-act="tdeniedback">처음으로</button></div>${tHelp(true)}</div></div>`;
  return `<div class="dn">
   <div class="dn-card">
    <div class="dn-top"><div class="row between"><span class="dn-badge">신청 불가</span><span class="logo-h sm" role="img" aria-label="호서대학교"></span></div><h2>강사 배치 신청 대상이 아닙니다</h2>
     <div class="dn-who"><span>입력한 정보</span><b>${esc(g.name)}</b><span class="mono">${esc(g.phone)}</span></div>
     <p>충남 1권역 앵커늘봄 <b>선발 강사 명단</b>에 없어 이번 강사 배치 신청에 참여할 수 없습니다. 강사 배치 신청은 앵커늘봄 면접 절차를 거쳐 선발된 강사만 할 수 있습니다.</p></div>
    <div class="dn-sec"><h3>처음 지원하는 강사라면</h3>
     <ol class="dn-steps">
      <li><span>1</span><div><b>강사 면접 신청</b></div></li>
      <li><span>2</span><div><b>면접 · 선발</b></div></li>
      <li><span>3</span><div><b>강사 명단 등록 후 강사 배치 신청</b></div></li>
     </ol>
     <button class="btn pri dn-main" data-act="ivgo">신규 강사 등록하러 가기</button>
     ${L?`<div class="dn-link small muted">강사 모집 안내: <span class="mono">${esc(L)}</span><button class="btn sm" data-act="copyrec">링크 복사</button></div>`:''}</div>
    <div class="dn-sec dn-alt"><h3>이미 선발된 강사(면접 참여 이력이 있는 강사)라면</h3>
     <p class="small">먼저 이름과 연락처를 선발 때와 같게 입력했는지 확인해 주세요.</p>
     <p class="small">그래도 이 화면이 보이면 <b>면접을 본 대학 담당자</b>에게 문의해 주세요. 담당자가 선발 여부를 확인해 주관 기관(호서대)에 전달하면 강사 명단에 반영됩니다. 카카오톡 1:1 오픈채팅 문의를 권장합니다.</p>
     ${orgContactTable()}
     <div class="row"><button class="btn" data-act="tden-back">이름·연락처 다시 입력</button></div></div>
   </div></div>`;
}
function teacherRegForm(){
  const g=S.ui.tReg, my=S.programs.filter(p=>p.org===MY_ORG);
  return `<div class="stack" style="max-width:760px">
   <div class="notice"><b>${esc(g.name)}</b> 님(${esc(g.phone)})은 충남 1권역 앵커늘봄 강사 명단에 없습니다. 처음 오셨다면 아래 기본 경력과 이력을 입력해 주세요. 등록하면 바로 수업을 신청할 수 있고, 운영기관이 이력을 검토한 뒤 배치합니다. <button class="btn sm" data-act="treg-cancel">이름·연락처 다시 입력</button></div>
   <div class="panel stack"><h3>기본 정보</h3>
    <div class="fgrid"><label class="f">이름<input value="${esc(g.name)}" disabled></label><label class="f">연락처<input value="${esc(g.phone)}" disabled></label>
     <label class="f">이메일 *<input id="tr-email" data-treg="email" type="email" value="${esc(g.email)}" inputmode="email"></label>
     <label class="f">활동 가능 지역 *<select id="tr-region" data-treg="region">${['','천안','아산','천안·아산'].map(v=>`<option ${g.region===v?'selected':''} value="${v}">${v||'선택'}</option>`).join('')}</select></label></div>
    <div><div class="small muted" style="margin-bottom:6px">맡을 수 있는 프로그램 * (여러 개 선택 가능)</div><div class="row small">${my.map((p,i)=>`<label class="row" style="gap:5px"><input type="checkbox" id="tr-p${i}" data-tregp="${p.key}" ${g.progs.includes(p.key)?'checked':''}>${esc(p.name)}</label>`).join('')}</div></div></div>
   <div class="panel stack"><h3>경력 · 이력</h3>
    <div class="fgrid"><label class="f">강의 경력 *<select id="tr-career" data-treg="career">${['',...CAREERS].map(v=>`<option ${g.career===v?'selected':''} value="${v}">${v||'선택'}</option>`).join('')}</select></label>
     <label class="f">초등 늘봄·방과후 강의 경험 *<select id="tr-nb" data-treg="nb">${['','있음','없음'].map(v=>`<option ${g.nb===v?'selected':''} value="${v}">${v||'선택'}</option>`).join('')}</select></label></div>
    <label class="f">주요 경력 · 이력 * (최근 순으로 기관, 기간, 내용)<textarea id="tr-history" data-treg="history" rows="5" placeholder="예)&#10;2025.03~2025.12 ○○초 늘봄 코딩 강사 (주 2회)&#10;2024.07~2024.08 △△도서관 그림책 독서 프로그램">${esc(g.history)}</textarea></label>
    <label class="f">보유 자격증 (선택)<input id="tr-cert" data-treg="cert" value="${esc(g.cert)}" placeholder="예: 독서지도사 1급, 코딩지도사"></label></div>
   <div class="panel stack"><h3>개인정보 동의</h3>
    <div class="conds"><div class="conds-h"><span>개인정보 수집·이용 동의 (필수)</span></div><div style="padding:10px 12px"><dl class="kv small">
     <dt>수집 목적</dt><dd>앵커늘봄 강사 등록, 수업 배치, 운영 연락</dd><dt>수집 항목</dt><dd>이름, 연락처, 이메일, 활동 지역, 강의 경력·이력, 자격증</dd>
     <dt>보유·이용 기간</dt><dd>강사 명단 등록 기간 동안 (삭제를 요청하면 바로 파기)</dd><dt>동의 거부 권리</dt><dd>거부할 수 있으나, 이 경우 강사 등록과 수업 신청이 어렵습니다.</dd></dl>
     <label class="row small" style="margin-top:8px"><input type="checkbox" id="tr-a1" data-tregc="a1" ${g.a1?'checked':''}> 동의합니다</label></div></div>
    <div class="conds"><div class="conds-h"><span>배정 학교에 연락처 제공 동의 (필수)</span></div><div style="padding:10px 12px"><dl class="kv small">
     <dt>제공받는 자</dt><dd>배치가 확정된 수업의 학교 담당자</dd><dt>제공 항목</dt><dd>이름, 연락처</dd><dt>목적 · 기간</dt><dd>수업 준비·운영 연락 · 해당 수업 종료 시까지</dd><dt>동의 거부 권리</dt><dd>거부할 수 있으나, 학교와 직접 연락이 필요해 배치가 어렵습니다.</dd></dl>
     <label class="row small" style="margin-top:8px"><input type="checkbox" id="tr-a2" data-tregc="a2" ${g.a2?'checked':''}> 동의합니다</label></div></div>
    <div class="small muted">성범죄·아동학대 범죄경력 조회는 배치가 확정되면 별도 동의서로 진행합니다.</div>
    <div><button class="btn pri" data-act="treg-submit">등록하고 수업 신청하기</button></div></div></div>`;
}
