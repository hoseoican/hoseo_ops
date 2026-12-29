/* ───────── 공모전 관리 · 공모 설정 (11.510) ─────────
   공모를 열고 「설정」: 탭 8개(기본 · 일정 / 대상 / 제출 양식 / 결과물 / 심사표 / 선정 기준 / 공지 · 안내 문구 / 시험 계정).
   고친 내용은 U.ctDraft(설정 사본)에만 두고, 「저장」을 눌러야 서버(adminCtSave)에 올라감. 탭을 옮겨도 사본은 그대로.
   제출 양식: 왼쪽 항목 목록(구역 · ↑ ↓ · 빼기) + 아래 「항목 넣기」 + 오른쪽 고른 항목 설정.
   제출이 있으면 이미 있던 항목은 빼거나 종류를 바꿀 수 없음(서버도 막음). 입력은 data-cs(경로) · data-csn(숫자) · data-csb(켬/끔)로 사본에 바로 씀 */
const CT_TABS = [['base','기본 · 일정'],['who','대상'],['form','제출 양식'],['out','결과물'],['judge','심사표'],['sel','선정 기준'],['tx','공지 · 안내 문구'],['test','시험 계정']];
const CT_TY = {cls:'학급 고르기',field:'분야',short:'짧은 글',long:'긴 글',choice:'고르기',multi:'여러 개 고르기',table:'표',date:'날짜',photo:'사진',file:'파일',agree:'동의 체크',info:'안내 문단'};
const CT_ADD = ['short','long','choice','multi','table','file','photo','date','agree','info','cls','field'];
const CT_AUTO = {'':'직접 입력',prog:'학급 프로그램명',school:'학급 학교',target:'학급 대상',period:'학급 운영 기간'};
const CT_TXK = [['open','접수 안내 (단톡방)','{공모명} {연도} {접수 시작} {접수 마감} {강사 포털 주소} {문의처}'],['due','마감 안내 (단톡방)','{공모명} {접수 마감} {강사 포털 주소} {문의처}'],['pres','결과 문자 · 발표','{공모명} {강사명} {제목} {문의처}'],['top','결과 문자 · 선정','{공모명} {강사명} {제목} {문의처}'],['no','결과 문자 · 미선정','{공모명} {강사명} {제목} {문의처}']];
const ctClone = o => JSON.parse(JSON.stringify(o));
function ctDraftOf(c){ const k=['name','year','out','on','open','due','fixDue','jFrom','jTo','selDay','notice','who','form','judge','sel','texts','testers','secs','ask'], E={};
  k.forEach(x=>{ E[x]=ctClone(c[x]==null?(x==='form'||x==='testers'?[]:x==='who'?{role:'main',cls:true,max:1}:x==='judge'?{lv:['우수','보통','미흡'],items:[],rec:false}:x==='sel'?{nTop:10,min:0,rep:false,nPres:0}:x==='texts'||x==='secs'?{}:x==='ask'?{who:'',tel:'',chat:''}:''):c[x]); });
  E.ask=ctAskSplit(E.ask);
  E.form.forEach(f=>{ if(!f.id) f.id=ctNid(); }); return E; }
const ctNid = () => 'f'+Date.now().toString(36).slice(-5)+Math.random().toString(36).slice(2,5);
function ctSetE(){ const U=S.ui; if(!U.ctDraft||U.ctDraft._id!==BP_A.c.id){ U.ctDraft=ctDraftOf(BP_A.c); U.ctDraft.texts=Object.fromEntries(CT_TXK.map(([k])=>[k,ctTx(BP_A.c,k)])); U.ctDraft._id=BP_A.c.id; U.ctSnap=JSON.stringify(ctSetOut(U.ctDraft)); U.ctFi=0; } return U.ctDraft; }
const ctSetOut = E => { const o={...E}; delete o._id; return o; };
const ctSetDirty = () => { const U=S.ui; return !!U.ctDraft&&JSON.stringify(ctSetOut(U.ctDraft))!==U.ctSnap; };
const ctUsed = () => (BP_A.list||[]).some(o=>!o.test);
const ctWasIn = id => (BP_A.c.form||[]).some(f=>f.id===id);
const ctDt = (E,k) => String(E[k]||'').slice(0,10), ctTm = (E,k) => String(E[k]||'').slice(11,16);

/* ── 탭 그리기 ── */
function ctTabBase(E){ const d=(k,l)=>`<label class="bp-cf${ctPlanMk(k)?' ct-pmf':''}"><span>${l}${ctPlanChip(k)}</span><input type="date" data-csd="${k}" value="${esc(ctDt(E,k))}"></label>`;
  const dtm=(k,l)=>`<div class="bp-cf${ctPlanMk(k)?' ct-pmf':''}"><span id="cs-${k}-l">${l}${ctPlanChip(k)}</span><div class="bp-cf2" role="group" aria-labelledby="cs-${k}-l"><input type="date" data-csd="${k}" data-tm="1" value="${esc(ctDt(E,k))}" aria-label="${l} 날짜"><input type="time" data-cst="${k}" value="${esc(ctTm(E,k))}" aria-label="${l} 시각"></div></div>`;
  const nReal=(BP_A.list||[]).filter(o=>!o.test).length;
  return `<div class="ct-sp"><h2>기본</h2><div class="bp-cfb">
    <div class="bp-cf"><span id="cs-on-l">접수 받기</span><div class="bp-seg" role="group" aria-labelledby="cs-on-l">${[[true,'켬'],[false,'끔']].map(([v,l])=>`<button type="button" aria-pressed="${!!E.on===v}" data-act="ctson" data-v="${v?1:0}">${l}</button>`).join('')}</div></div>
    <label class="bp-cf w2"><span>공모 이름</span><input data-cs="name" value="${esc(E.name||'')}" maxlength="60" autocomplete="off"></label>
    <label class="bp-cf"><span>공모 연도 (학급 범위)</span><input data-cs="year" inputmode="numeric" value="${esc(E.year||'')}" maxlength="4" autocomplete="off"></label></div>
    <p class="small muted">접수를 켜면 강사 포털 「공모전」에 보입니다. 켜려면 접수 시작 · 마감과 제출 항목이 있어야 합니다.</p></div>
   <div class="ct-sp"><h2>일정</h2><div class="bp-cfb">${d('open','접수 시작')}${dtm('due','접수 마감')}${dtm('fixDue','보완 마감')}${d('jFrom','서면 심사 시작')}${d('jTo','서면 심사 끝')}${d('selDay','집계 · 선정')}${d('notice','결과 안내')}</div>
    <p class="small muted">순서: 접수 → 마감 → 보완 마감 → 심사 → 집계 → 결과 안내. 보완 마감을 비우면 접수 마감과 같습니다.</p></div>
   <div class="ct-sp dz"><h2>공모 지우기</h2><p class="small muted">${nReal?`제출이 ${nReal}건 있어 지울 수 없습니다. 접수를 끄고 그대로 두시기 바랍니다.`:'제출이 없는 공모만 지울 수 있습니다. 시험 제출과 올린 파일도 함께 지워집니다.'}</p><button type="button" class="btn ghost dz" data-act="ctsdel" ${nReal||S.ui.ctSBusy?'disabled':''}>${S.ui.ctSBusy==='del'?'<span class="spin" aria-hidden="true"></span> 지우는 중…':'이 공모 지우기…'}</button></div>`; }
function ctTabWho(E){ const w=E.who||{}, hasCls=(E.form||[]).some(f=>f.type==='cls'), R=ctWhoSet(w.role), er=S.ui.ctWhoErr;
  return `<div class="ct-sp"><h2 id="cs-whoh">낼 수 있는 강사 <span class="small muted">하나 이상 고르기</span></h2><div class="ct-cks ct-who" role="group" aria-labelledby="cs-whoh"${er?' aria-describedby="cs-whoe"':''}>${[['main','주강사','주강사로 확정된 학급이 있는 강사'],['asst','보조강사','보조강사로 확정된 학급이 있는 강사']].map(([v,l,h])=>`<label class="ct-o"><input type="checkbox" data-csw="${v}"${R[v]?' checked':''}><span><b>${l}</b> <small class="muted">${h}</small></span></label>`).join('')}</div>
    <p id="cs-whoe" class="small ct-err" aria-live="polite">${er?'낼 수 있는 강사를 하나 이상 골라 주시기 바랍니다.':''}</p>
    <p class="small muted">${hasCls?`제출 양식의 「학급 고르기」에 고른 역할로 확정된 ${esc(E.year||'공모 연도')}년 학급이 나옵니다.`:'제출 양식에 「학급 고르기」가 없어 학급 없이 냅니다. 이때도 위 조건에 맞는 강사에게만 보입니다.'}</p></div>
   <div class="ct-sp"><h2>한 사람이 낼 수 있는 건수</h2><label class="bp-cf ct-num"><span class="sr-only">최대 건수</span><input type="number" min="1" max="10" data-csn="who.max" value="${+w.max||1}"> <span>건까지</span></label></div>`; }
/* 대상 역할: main 주강사만 · asst 보조강사만 · all 둘 다 */
const ctWhoSet = r => ({main:r!=='asst', asst:r==='asst'||r==='all'});
const ctWhoRole = R => R.main&&R.asst?'all':R.asst?'asst':'main';
function ctFRow(f,i,n,sel,used){ const lock=used&&ctWasIn(f.id);
  return `<li class="ct-fi${i===sel?' on':''}"><button type="button" class="ct-fib" data-act="ctfsel" data-v="${i}"${i===sel?' aria-current="true"':''}><span class="ty">${CT_TY[f.type]}</span><span class="lb">${esc(f.label||'(이름 없음)')}</span>${f.req?'<span class="rq">필수</span>':''}${f.title?'<span class="rq t">제목</span>':''}</button>
    <span class="ct-fia"><button type="button" class="btn sm ghost" data-act="ctfmv" data-v="${i}" data-d="-1" ${i?'':'disabled'} aria-label="${esc(f.label)} 위로">↑</button><button type="button" class="btn sm ghost" data-act="ctfmv" data-v="${i}" data-d="1" ${i<n-1?'':'disabled'} aria-label="${esc(f.label)} 아래로">↓</button><button type="button" class="btn sm ghost dz" data-act="ctfrm" data-v="${i}" ${lock?'disabled title="제출이 있어 뺄 수 없습니다"':''} aria-label="${esc(f.label)} 빼기">✕</button></span></li>`; }
function ctFEdit(f,i){ if(!f) return '<div class="bp-empty">왼쪽에서 항목을 고르거나 아래에서 항목을 넣어 주시기 바랍니다.</div>';
  const p=`form.${i}`, inp=(k,l,o={})=>`<label class="bp-cf${o.w?' w2':''}"><span>${l}</span>${o.ta?`<textarea data-cs="${p}.${k}" rows="${o.rows||3}" maxlength="${o.max||400}">${esc(o.v!=null?o.v:f[k]||'')}</textarea>`:`<input data-cs${o.num?'n':''}="${p}.${k}" ${o.num?`type="number" min="${o.min||0}" max="${o.mx||5000}"`:`maxlength="${o.max||200}" autocomplete="off"`} value="${esc(f[k]??'')}"${o.ph?` placeholder="${esc(o.ph)}"`:''}>`}${o.help?`<small class="muted">${o.help}</small>`:''}</label>`;
  const ck=(k,l,dis)=>`<label class="ct-ck"><input type="checkbox" data-csb="${p}.${k}"${f[k]?' checked':''}${dis?' disabled':''}><span>${l}</span></label>`, T=f.type;
  const lines=(k,l,help)=>`<label class="bp-cf w2"><span>${l}</span><textarea data-csl="${p}.${k}" rows="4">${esc((f[k]||[]).join('\n'))}</textarea><small class="muted">${help}</small></label>`;
  let x='';
  if(T==='short') x=inp('max','최대 글자 수',{num:1,min:1})+inp('n','칸 수',{num:1,min:1,mx:10,help:'키워드처럼 여러 칸이면 2 이상'})+`<label class="bp-cf"><span>학급 기록으로 채우기</span><select data-css="${p}.auto">${Object.entries(CT_AUTO).map(([v,l])=>`<option value="${v}"${(f.auto||'')===v?' selected':''}>${l}</option>`).join('')}</select></label>`;
  if(T==='long') x=inp('max','최대 글자 수',{num:1,min:1})+inp('rows','입력 칸 줄 수',{num:1,min:2,mx:20});
  if(T==='table') x=lines('cols','열 이름','한 줄에 하나 · 최대 6개')+inp('n','최대 줄 수',{num:1,min:1,mx:30})+inp('max','칸마다 최대 글자 수',{num:1,min:1});
  if(T==='choice'||T==='multi') x=lines('opts','고를 것','한 줄에 하나 · 최대 20개');
  if(T==='photo'||T==='file') x=inp('min','꼭 올릴 개수',{num:1,min:0,mx:10})+inp('max','최대 개수',{num:1,min:1,mx:10})+(T==='photo'?inp('cap','사진 설명 글자 수',{num:1,min:0,mx:60,help:'0이면 설명 칸 없음'}):'<small class="muted ct-w2">사진 · PDF · 한글 · 워드 · 엑셀 · 파워포인트 · zip, 10MB 이하</small>');
  return `<div class="ct-fe"><div class="ct-feh"><span class="ty">${CT_TY[T]}</span><b>항목 설정</b></div><div class="bp-cfb">
    ${inp('label',T==='info'?'제목':T==='agree'?'동의 문장':'항목 이름',{w:1,max:200})}
    ${T==='cls'||T==='field'?'':inp('hint',T==='info'?'본문':'안내 글 (입력 칸 회색 글)',{w:1,ta:1,rows:T==='info'?5:2})}
    ${inp('sec','구역 이름',{w:1,max:40,ph:'예: ② 문제 상황',help:'위 항목과 같은 이름이면 한 구역으로 묶입니다'})}${f.sec?ctSecEdit(f.sec):''}${x}</div>
    <div class="ct-cks">${T==='info'?'':ck('req','필수')}${T==='cls'?'':ck('jv','심사위원에게 보임')}${T==='short'||T==='long'?ck('title','접수 제목으로 씀 (목록 · 심사 · 결과 문자 · 한 항목만)'):''}</div></div>`; }
/* 구역 색 · 부제: 그 구역 모든 항목에 함께 적용(E.secs[구역 이름]) */
function ctSecEdit(sec){ const E=S.ui.ctDraft, v=(E.secs||{})[sec]||{}, id='cs-sc-'+[...sec].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7);
  return `<fieldset class="bp-cf w2 ct-scp"><legend>구역 색 <small class="muted">「${esc(sec)}」 구역 전체 · 강사 화면 단계 줄과 구역 머리에 쓰임</small></legend><div class="ct-sws">${[['','없음'],...Object.entries(CT_PAL).map(([k,p])=>[k,p.n])].map(([k,l])=>`<label class="ct-sw"><input type="radio" name="${id}" data-csc="${esc(sec)}" value="${k}"${(v.c||'')===k?' checked':''}><span style="${k?`background:${CT_PAL[k].b};color:#fff`:''}">${l}</span></label>`).join('')}</div></fieldset>
   <label class="bp-cf"><span>구역 부제</span><input data-css2="${esc(sec)}" value="${esc(v.sub||'')}" maxlength="80" placeholder="예: 220자 이내" autocomplete="off"><small class="muted">구역 제목 옆에 작게 보입니다</small></label>
   <label class="bp-cf"><span>단계 이름</span><input data-css3="${esc(sec)}" value="${esc(v.step||'')}" maxlength="16" placeholder="예: ② 문제" autocomplete="off"><small class="muted">강사 화면 맨 위 단계 줄에 쓰입니다. 같은 이름은 한 칸으로 묶입니다</small></label>`; }
function ctTabForm(E){ const U=S.ui, F=E.form||[], n=F.length, sel=Math.min(U.ctFi||0,n-1), used=ctUsed();
  if(!n) return ctStart('form');
  const one=t=>(t==='cls'||t==='field')&&F.some(f=>f.type===t), menu=U.ctAddOpen;
  return `${used?'<div class="notice">제출이 있어 이미 있던 항목은 빼거나 종류를 바꿀 수 없습니다. 이름 · 안내 글 · 순서는 고칠 수 있습니다.</div>':''}
   <div class="ct-tool"><b>제출 항목 ${n}개</b><span class="ct-toolr"><button type="button" class="btn sm" data-act="ctimp">양식 파일로 다시 만들기</button><button type="button" class="btn sm" data-act="ctfpv">강사 화면으로 미리 보기</button></span></div>
   <div class="ct-fb"><div class="ct-fll"><ol class="ct-fis" aria-label="제출 항목 ${n}개">${F.map((f,i)=>{ const h=f.sec&&(!i||F[i-1].sec!==f.sec)?`<li class="ct-fsec" aria-hidden="true">${(p=>p?`<i class="ct-dot" style="background:${p.b}"></i>`:'')(CT_PAL[((E.secs||{})[f.sec]||{}).c])}${esc(f.sec)}</li>`:''; return h+ctFRow(f,i,n,sel,used); }).join('')}</ol>
     <button type="button" class="ct-addb" data-act="ctfaddm" aria-expanded="${!!menu}"${menu?' aria-controls="ct-addm"':''}>+ 항목 넣기</button>
     ${menu?`<div class="ct-addm" id="ct-addm" role="group" aria-label="넣을 항목 종류">${CT_ADD.filter(t=>!one(t)).map(t=>`<button type="button" class="btn sm" data-act="ctfadd" data-v="${t}">${CT_TY[t]}</button>`).join('')}</div>`:''}
     ${BP_A.c.formFile?`<div class="ct-ff"><span class="small">양식 원본 <b>${esc(BP_A.c.formFile.name)}</b></span><button type="button" class="btn sm ghost" data-act="ctffdl">받기<span class="sr-only"> ${esc(BP_A.c.formFile.name)}</span></button><button type="button" class="btn sm ghost dz" data-act="ctffdel" ${S.ui.ctSBusy?'disabled':''}>${S.ui.ctSBusy==='ff'?'<span class="spin" aria-hidden="true"></span> 지우는 중…':'지우기…'}</button></div>`:''}</div>
    <div class="ct-fr">${ctFEdit(F[sel],sel)}</div></div>`; }
/* 비어 있을 때 시작 카드: 양식 파일로(추천) · 직접 */
function ctStart(k){ const J=k==='judge';
  return `<div class="ct-start"><div class="ct-startc main"><h2>${J?'심사표 양식 파일로 만들기':'양식 파일로 만들기'}</h2><p>${J?'한글(hwpx) · 워드(docx) 심사표를 올리면 단계 · 영역 · 항목 · 평가 지표 · 배점을 읽어 채웁니다. 읽은 뒤 고칠 수 있습니다.':'한글(hwpx) · 워드(docx) 제출 양식을 올리면 항목 · 구역 색 · 단계를 한 번에 만듭니다. 원본 파일도 함께 저장합니다.'}</p><button type="button" class="btn pri" data-act="${J?'ctjimp':'ctimp'}">${J?'심사표 파일 고르기':'양식 파일 고르기'}</button></div>
   <div class="ct-startc"><h2>직접 만들기</h2><p>${J?'단계와 심사 항목을 하나씩 넣습니다.':'항목을 하나씩 넣어 만듭니다. 짧은 글 · 긴 글 · 사진 · 동의 체크 등을 고를 수 있습니다.'}</p><button type="button" class="btn" data-act="${J?'ctjadd':'ctfaddm'}">첫 항목 넣기</button>${!J&&S.ui.ctAddOpen?`<div class="ct-addm" role="group" aria-label="넣을 항목 종류">${CT_ADD.map(t=>`<button type="button" class="btn sm" data-act="ctfadd" data-v="${t}">${CT_TY[t]}</button>`).join('')}</div>`:''}</div></div>`; }
function ctTabOut(E){ const PM=ctPMap({form:E.form||[]}), hasT=!!(PM.title&&(PM.prob||PM.chg||PM.sum));   /* 포스터 칸을 이름으로 찾았는지(11.538) */
  return `<div class="ct-sp"><h2>결과물</h2><div class="ct-rad" role="radiogroup" aria-label="결과물">${[['sheet','요약표','항목 이름과 내용을 표로 정리한 A4 PDF'],['poster','우수사례 포스터','2026 우수사례 양식과 같은 항목으로 만든 A4 포스터'],['none','결과물 없음','제출 내용만 받습니다']].map(([v,l,h])=>`<label class="ct-o"><input type="radio" name="cs-out" data-csr="out" value="${v}"${E.out===v?' checked':''}><span><b>${l}</b><small class="muted"> · ${h}</small></span></label>`).join('')}</div>
   ${E.out==='poster'&&!hasT?'<div class="notice bad">포스터는 우수사례 양식의 항목(제목 · 요약 · 키워드 · 사진 등)으로 그립니다. 이 양식은 해당 항목이 없어 비어 보일 수 있습니다. 「요약표」를 권합니다.</div>':''}
   <p class="small muted">강사 화면 · 접수 목록 · 심사위원 화면에 이 결과물이 보이고, PDF로 받을 수 있습니다.</p></div>`; }
/* 2026 앵커늘봄 강사 현장 우수사례 계획안(2026-12-18 수정) 붙임 4 심사표: 6개 항목 · 5단계 · 100점 (11.543)
   영역 순서 = 동점 비교 순서(강사 전문성 1~3번 → 성실도 4번 → 운영 협조도 → 참여도) */
const CT_PLAN_JUDGE = {lv:['매우 우수','우수','보통','미흡','매우 미흡'], rec:true, items:[
  {label:'수업 설계·운영', area:'강사 전문성', ind:'강사가 바꾼 수업 방법·교구·운영이 구체적이고 전문적인가', ref:'③ 개선', pts:[20,16,12,8,4]},
  {label:'교육적 효과', area:'', ind:'학생의 참여·태도 변화가 관찰·결과물 등 근거와 함께 제시되었는가', ref:'④ 변화', pts:[20,16,12,8,4]},
  {label:'창의성·차별성', area:'', ind:'기존 수업과 차별화된 방법·전략이 있는가', ref:'③ 개선', pts:[20,16,12,8,4]},
  {label:'운영 충실성', area:'성실도', ind:'계획한 차시를 안정적으로 운영하고, 학생 반응을 반영해 수업을 개선했는가', ref:'운영 기간 · ② → ③', pts:[20,16,12,8,4]},
  {label:'자료 충실성', area:'운영 협조도', ind:'양식과 글자 수를 지키고, 내용에 맞는 수업 사진을 갖추었는가', ref:'⑦ 사진', pts:[10,8,6,4,2]},
  {label:'확산·공유', area:'참여도', ind:'다른 강사·학교가 바로 적용할 수 있는 방법을 제시했는가', ref:'⑤ 바람 · ⑥ TIP', pts:[10,8,6,4,2]}]};
const ctPlanJudge = () => JSON.parse(JSON.stringify(CT_PLAN_JUDGE));
function ctTabJudge(E){ const J=E.judge||{lv:[],items:[]}, LV=J.lv||[], Q=J.items||[], tot=Q.reduce((s,q)=>s+Math.max(0,...(q.pts||[]).map(Number)),0), fx=BP_A.c.fixed;
  if(!Q.length&&!fx) return ctStart('judge');
  return `${fx?'<div class="notice">선정을 확정해 심사표를 바꿀 수 없습니다.</div>':''}
   <div class="ct-tool"><b>심사 항목 ${Q.length}개 · 합계 ${Math.round(tot*10)/10}점</b>${fx?'':'<span class="ct-toolr"><button type="button" class="btn sm" data-act="ctjimp">심사표 파일로 다시 만들기</button></span>'}</div>
   <div class="ct-sp"><h2>단계</h2><div class="bf-row" role="group" aria-label="심사 단계">${LV.map((l,k)=>`<span class="ct-lv"><label class="sr-only" for="cs-lv${k}">단계 ${k+1}</label><input id="cs-lv${k}" data-cs="judge.lv.${k}" value="${esc(l)}" maxlength="10" autocomplete="off">${LV.length>2?`<button type="button" class="btn sm ghost" data-act="ctjlv" data-v="-${k}" aria-label="${esc(l)} 단계 빼기">✕</button>`:''}</span>`).join('')}${LV.length<5?'<button type="button" class="btn sm" data-act="ctjlv" data-v="+">단계 더하기</button>':''}</div>
    <label class="ct-ck"><input type="checkbox" data-csb="judge.rec"${J.rec?' checked':''}><span>심사위원이 「발표자로 추천」을 할 수 있음</span></label></div>
   <div class="ct-sp"><h2>항목</h2>
    <div class="ba-tw" tabindex="0" role="region" aria-label="심사 항목"><table class="ba-t noenh ct-jt"><thead><tr><th scope="col">번호</th><th scope="col">영역</th><th scope="col">항목 이름</th><th scope="col">평가 지표</th><th scope="col">볼 칸</th>${LV.map(l=>`<th scope="col" class="c">${esc(l)}</th>`).join('')}<th scope="col">순서</th></tr></thead><tbody>
     ${Q.map((q,i)=>`<tr><td class="no">${i+1}</td><td><input data-cs="judge.items.${i}.area" value="${esc(q.area||'')}" maxlength="30" aria-label="${i+1}번 영역" placeholder="${i?'(앞과 같음)':'예: 강사 전문성'}" autocomplete="off"></td><td><input data-cs="judge.items.${i}.label" value="${esc(q.label||'')}" maxlength="60" aria-label="${i+1}번 항목 이름" autocomplete="off"></td><td><input data-cs="judge.items.${i}.ind" value="${esc(q.ind||'')}" maxlength="300" aria-label="${i+1}번 평가 지표" autocomplete="off"></td><td><input data-cs="judge.items.${i}.ref" value="${esc(q.ref||'')}" maxlength="60" aria-label="${i+1}번 볼 칸" placeholder="예: ③ 개선" autocomplete="off"></td>
      ${LV.map((l,k)=>`<td class="c"><input class="ct-pt" type="number" min="0" step="0.5" data-csn="judge.items.${i}.pts.${k}" value="${+(q.pts||[])[k]||0}" aria-label="${i+1}번 ${esc(l)} 점수"></td>`).join('')}
      <td class="ct-fia"><button type="button" class="btn sm ghost" data-act="ctjmv" data-v="${i}" data-d="-1" ${i?'':'disabled'} aria-label="${i+1}번 위로">↑</button><button type="button" class="btn sm ghost" data-act="ctjmv" data-v="${i}" data-d="1" ${i<Q.length-1?'':'disabled'} aria-label="${i+1}번 아래로">↓</button><button type="button" class="btn sm ghost dz" data-act="ctjrm" data-v="${i}" aria-label="${i+1}번 빼기">✕</button></td></tr>`).join('')||`<tr><td colspan="${LV.length+6}" class="muted">심사 항목이 없습니다.</td></tr>`}</tbody></table></div>
    <div class="bf-row"><button type="button" class="btn sm" data-act="ctjadd">항목 더하기</button><span class="small muted">영역은 동점일 때 먼저 비교할 묶음입니다. 비우면 앞 항목과 같은 영역입니다.</span></div></div>`; }
function ctTabSel(E){ const s=E.sel||{}, num=(k,l,mn,mx,u)=>`<label class="bp-cf ct-num"><span>${l}</span><span><input type="number" min="${mn}" max="${mx}" data-csn="sel.${k}" value="${+s[k]||0}"> ${u}</span></label>`;
  return `<div class="ct-sp"><h2>선정</h2><div class="bp-cfb">${num('nTop','평균 상위',1,500,'건 선정')}${num('min','최저 평균',0,100,'점 미만 제외')}</div></div>
   <div class="ct-sp"><h2>발표</h2><label class="ct-ck"><input type="checkbox" data-csb="sel.rep"${s.rep?' checked':''}><span>선정 안에서 발표를 따로 고름</span></label>
    ${s.rep?`<div class="bp-cfb">${num('nPres','발표',0,50,'건')}</div><p class="small muted">제출 양식에 「분야」가 있으면 분야마다 대표 1건${(E.judge||{}).rec?'(발표 추천을 받은 것 중 최고점)':''}을 정하고, 대표 중 평균이 높은 순으로 고릅니다. 분야가 없으면 평균 상위 순입니다.</p>`:''}</div>`; }
/* 문의처 (11.557 · 서버 12.29-4): 모든 안내 문구의 {문의처}. 담당자 + 오픈채팅 주소(선택). 둘 다 비면 보내는 관리자 본인 정보 */
/* 예전에 담당자 칸에 함께 적은 전화번호는 연락처 칸으로 나눔 (11.558) */
function ctAskSplit(a){ a={who:'',tel:'',chat:'',...(a||{})}; if(!a.tel){ const m=String(a.who||'').match(/(0\d{1,2}[-\s.]?\d{3,4}[-\s.]?\d{4})/); if(m){ a.tel=m[1]; a.who=a.who.replace(m[1],'').replace(/[\s/·,|]+$/,'').replace(/\s{2,}/g,' ').trim(); } } return a; }
const ctAskUrlOk = u => !u||/^https:\/\/\S+$/.test(String(u).trim());
/* sms: 문자는 담당자 · 연락처 줄과 오픈채팅 줄을 나눔(11.558, 단톡방 문구는 한 줄) */
const ctAskOf = (c,sms) => { const a=ctAskSplit((c&&c.ask)||{}), ch=String(a.chat||'').trim(); return [[String(a.who||'').trim(),String(a.tel||'').trim()].filter(Boolean).join(' '),ch&&ctAskUrlOk(ch)?'카카오톡 오픈채팅 '+ch:''].filter(Boolean).join(sms?'\n':' · '); };
const ctAskTxt = (c,sms) => ctAskOf(c,sms)||askTxt();
function ctAskCard(E){ const a=E.ask||{}, bad=!ctAskUrlOk(a.chat), cf=S.ui.ctAskCf;
  const st=`<span id="ct-askst">${ctAskStat(E)}</span>`;
  return `<section class="ct-ask" aria-labelledby="ct-askh"><div class="ct-askhd"><span><b id="ct-askh">문의처</b> ${st} <span class="small muted">모든 안내 문구의 {문의처} 자리에 들어갑니다</span></span><button type="button" class="btn sm" data-act="ctsaskme">내 정보로 채우기</button></div>${typeof srvAtLeast==='function'&&S.serverVer&&!srvAtLeast('2026.12.29-5')?'<div class="notice warn small">서버를 2026.12.29-5로 배포해야 연락처 칸이 저장됩니다.</div>':''}
    ${cf?`<div class="ct-askcf" role="alertdialog" aria-labelledby="ct-askcft"><b id="ct-askcft">담당자 · 연락처를 내 정보로 바꿀까요?</b><div class="small muted">지금: ${esc([a.who,a.tel].filter(Boolean).join(' '))} → ${esc(askTxt())}</div><div class="ct-askft"><button type="button" class="btn sm" data-act="ctsaskx">취소</button><button type="button" class="btn sm pri" data-act="ctsaskok">바꾸기</button></div></div>`:''}
    <div class="ct-ask2"><label class="ct-askf"><span>담당자</span><input id="ct-askw" data-cs="ask.who" value="${esc(a.who||'')}" maxlength="60" placeholder="예: 홍길동 연구원…" autocomplete="off"></label>
    <label class="ct-askf"><span>연락처</span><input id="ct-askt" type="tel" inputmode="tel" data-cs="ask.tel" value="${esc(a.tel||'')}" maxlength="40" placeholder="예: 041-000-0000…" autocomplete="off"></label></div>
    <label class="ct-askf"><span>카카오톡 오픈채팅 주소 <span class="small muted">선택</span></span><input id="ct-askc" type="url" inputmode="url" data-cs="ask.chat" value="${esc(a.chat||'')}" maxlength="200" placeholder="https://open.kakao.com/o/…" autocomplete="off" spellcheck="false" aria-describedby="ct-askerr" aria-invalid="${bad}"${bad?' class="bad"':''}><span class="ct-askerr" id="ct-askerr" aria-live="polite">${bad?'https:// 로 시작하는 주소를 넣어 주세요':''}</span></label>
    <div class="ct-askpv"><span class="small muted">문구에 들어가는 모양</span><div id="ct-askpv">${esc(ctAskOf(E)||askTxt())}${ctAskOf(E)?'':' <span class="small muted">(비어 있어 보내는 관리자 정보)</span>'}</div></div></section>`; }
function ctAskStat(E){ const a=E.ask||{}, sv=ctAskSplit(BP_A.c.ask||{}), same=['who','tel','chat'].every(k=>String(a[k]||'').trim()===String(sv[k]||'').trim()), has=ctAskOf({ask:sv});
  return !same?'<span class="ct-askst w">저장 전 · 아래 「저장」을 눌러야 반영됩니다</span>':has?`<span class="ct-askst ok">저장됨${BP_A.c.at?' · '+esc(String(BP_A.c.at).replace(/^\d{4}-/,'').slice(0,11).replace(/^(\d\d)-(\d\d) /,(m,x,y)=>`${+x}. ${+y}. `)):''}</span>`:'<span class="ct-askst">아직 적지 않음</span>'; }
function ctAskRefresh(){ const E=S.ui.ctDraft; if(!E) return; const a=E.ask||{}, bad=!ctAskUrlOk(a.chat), pv=document.getElementById('ct-askpv'), er=document.getElementById('ct-askerr'), ci=document.getElementById('ct-askc');
  const stx=document.getElementById('ct-askst'); if(stx) stx.innerHTML=ctAskStat(E);
  if(pv) pv.innerHTML=esc(ctAskOf(E)||askTxt())+(ctAskOf(E)?'':' <span class="small muted">(비어 있어 보내는 관리자 정보)</span>');
  if(er) er.textContent=bad?'https:// 로 시작하는 주소를 넣어 주세요':''; if(ci){ ci.classList.toggle('bad',bad); ci.setAttribute('aria-invalid',bad); } }
function ctTabTx(E){ const T=E.texts||{}, S0=BP_A.c.texts||{};
  return `${ctAskCard(E)}<p class="small muted ct-sp0">{ } 안의 말은 보낼 때 채워집니다. 문자는 머리 다음 · 문의 앞에만 빈 줄을 둡니다.${CT_TXK.some(([k])=>!S0[k])?' 비어 있던 문구에는 기본 문구를 넣어 두었습니다. 확인 · 수정한 뒤 「저장」을 눌러 주시기 바랍니다.':''}</p><div class="ct-txs">${CT_TXK.map(([k,l,ph])=>{ const def=ctTxDef(BP_A.c,k), isDef=(T[k]||'')===def;
    return `<div class="ct-tx"><div class="ct-txh"><label for="cs-tx-${k}"><b>${l}</b></label>${isDef?'<span class="ct-txb">기본 문구</span>':`<button type="button" class="btn sm ghost" data-act="ctstxd" data-v="${k}">기본 문구로 되돌리기…</button>`}</div><textarea id="cs-tx-${k}" data-cs="texts.${k}" rows="11" spellcheck="false">${esc(T[k]||'')}</textarea><small class="muted">쓸 수 있는 말: ${esc(ph)}</small></div>`; }).join('')}</div>`; }
/* 기본 문구: 비어 있으면 화면 · 보낼 때 모두 이 문구를 씀 (관리자가 고쳐 저장하면 그 문구) */
function ctTxDef(c,k){ const org=(c&&c.biz&&c.biz!=='anchor')?'호서대학교 AISW교육센터':'호서대학교 ANCHOR 늘봄총괄센터', hd=t=>`[${org}]\n{공모명} ${t}\n\n`, rh=hd('결과 안내')+'{강사명} 강사님,\n', q='\n\n문의. {문의처}';
  return ({open:hd('안내')+'강사님들, 안녕하세요.\n아래와 같이 {공모명} 접수를 받습니다.\n- 접수 기간: {접수 시작} ~ {접수 마감}\n- 제출 방법: 강사 포털 「공모전」에서 작성 · 제출\n- 강사 포털: {강사 포털 주소}\n많은 참여 부탁드립니다.'+q,
    due:hd('마감 안내')+'강사님들, 안녕하세요.\n{공모명} 접수가 {접수 마감}에 마감됩니다.\n작성 중인 내용은 마감 전까지 「제출」을 눌러 주시기 바랍니다.\n- 강사 포털: {강사 포털 주소}'+q,
    pres:rh+'제출하신 「{제목}」이\n선정 및 발표 사례로 정해졌습니다.\n발표 일정은 따로 안내드리겠습니다.\n참여해 주셔서 감사합니다.'+q,
    top:rh+'제출하신 「{제목}」이\n선정되었습니다.\n시상 내용은 따로 안내드리겠습니다.\n참여해 주셔서 감사합니다.'+q,
    no:rh+'공모에 참여해 주셔서 감사합니다.\n아쉽게도 이번에는 선정되지 않았습니다.\n제출하신 사례는 성과 자료로\n소중히 활용하겠습니다.'+q})[k]||''; }
const ctTx = (c,k) => String(((c&&c.texts)||{})[k]||'').trim()?c.texts[k]:ctTxDef(c,k);
function ctTabTest(E){ const ids=E.testers||[], T=id=>(S.instructors||[]).find(t=>t.id===id), q=String(S.ui.bpTq||'').replace(/\s/g,''), nT=(BP_A.list||[]).filter(o=>o.test).length;
  const hits=q?(S.instructors||[]).filter(t=>!ids.includes(t.id)&&String(t.name||'').replace(/\s/g,'').includes(q)).slice(0,6):[];
  return `<div class="bp-tst"><div class="bp-tsth"><b id="bp-tsl">시험 계정</b><span class="small muted">지정한 강사는 접수를 꺼도 강사 포털 「공모전」에서 이 공모를 쓸 수 있고, 「시험초등학교 · 시험반」 학급이 나옵니다. 낸 것은 「시험-번호」로 매기고 심사 · 선정 · 결과 문자에서 빠집니다.</span></div>
   <div class="bf-row" role="group" aria-labelledby="bp-tsl">${ids.map(id=>{ const t=T(id); return `<span class="bp-tch">${esc(t?t.name:id)}${t&&t.phone?` <span class="small muted">${esc(fmtPhone(t.phone))}</span>`:''}<button type="button" class="btn sm ghost" data-act="bptsdel" data-v="${esc(id)}" aria-label="${esc(t?t.name:id)} 시험 계정에서 빼기">빼기</button></span>`; }).join('')||'<span class="small muted">지정한 시험 계정이 없습니다.</span>'}</div>
   <div class="bp-tsf"><label class="sr-only" for="bp-tq">강사 이름으로 찾기</label><input id="bp-tq" type="search" value="${esc(S.ui.bpTq||'')}" placeholder="강사 이름으로 찾기…" autocomplete="off">${hits.map(t=>`<button type="button" class="btn sm" data-act="bptsadd" data-v="${esc(t.id)}">${esc(t.name)} ${t.phone?esc(fmtPhone(t.phone).slice(-4)):''} 지정</button>`).join('')}${q&&!hits.length?'<span class="small muted">찾는 강사가 없습니다. 인력 명단에서 먼저 등록해 주시기 바랍니다.</span>':''}</div>
   ${nT?`<div class="bf-row"><span class="small">시험 제출 ${nT}건이 있습니다.</span><button type="button" class="btn sm ghost dz" data-act="bptsclr" ${S.ui.bpTsBusy?'disabled':''}>${S.ui.bpTsBusy?'<span class="spin" aria-hidden="true"></span> 지우는 중…':'시험 제출 지우기…'}</button></div>`:''}
   <p class="small muted">지정 · 빼기도 「저장」을 눌러야 반영됩니다.</p></div>`; }
function ctFormPv(E){ if(!S.ui.ctFpv) return ''; const c={...BP_A.c,form:E.form}, me={name:'홍길동'}, keep=CT_T;
  CT_T={tid:'',cid:c.id,srv:{c:{...c,win:'open'},cls:[{rid:'TEST',sname:'시험',school:'시험초등학교',cls:'시험반',prog:'시험 프로그램',field:CT_FIELDS[0],target:'초등 1~2학년 15명',period:'2026. 3. 9. ~ 7. 10.'}],mine:[],me},eid:'',rid:'',tf:'',d:ctBlankD(c),files:{},dirty:false};
  let h=''; try{ h=(E.form||[]).map(f=>ctFieldHtml(f,true)).join(''); } finally{ CT_T=keep; }
  return `<div class="bp-big" role="dialog" aria-modal="true" aria-label="강사 화면 미리 보기"><div class="bp-bigb ct-fpv"><div class="bf-row"><b>강사 화면 미리 보기</b><span class="small muted">입력은 되지 않습니다</span><button type="button" class="btn sm" data-act="ctfpvx">닫기</button></div><div class="bf"><div class="bf-form"><section class="bf-sec">${h}</section></div></div></div></div>`; }
function ctSetView(){ const U=S.ui, E=ctSetE(), tab=CT_TABS.some(t=>t[0]===U.ctTab)?U.ctTab:'base', dirty=ctSetDirty(), busy=U.ctSBusy==='save';
  const body={base:ctTabBase,who:ctTabWho,form:ctTabForm,out:ctTabOut,judge:ctTabJudge,sel:ctTabSel,tx:ctTabTx,test:ctTabTest}[tab](E);
  return `<div class="stack ba ct-set">
  <nav class="ct-crumb" aria-label="위치"><button type="button" class="ct-back" data-act="ctaback"><span aria-hidden="true">‹</span> 전체 공모 목록</button><span aria-hidden="true">/</span><button type="button" class="ct-back ct-mid" data-act="ctsetx" title="${esc(BP_A.c.name)}">${esc(BP_A.c.name)}</button><span aria-hidden="true">/</span><span class="cur ct-end">설정</span></nav><div class="ba-top"><div><h1>공모 설정</h1><p><b class="bp-cur">${esc(BP_A.c.name)}</b>${ctUsed()?` · 제출 ${(BP_A.list||[]).filter(o=>!o.test&&o.st!=='draft').length}건`:''}</p></div>
   <div class="bf-row">${ctPlanBtn()}<button type="button" class="btn" data-act="ctsetx">접수 · 심사 화면</button></div></div>
  ${ctPlanPanel(E)}
  <div class="ct-tabs" role="tablist" aria-label="설정">${CT_TABS.map(([k,l])=>`<button type="button" role="tab" id="cst-${k}" aria-selected="${k===tab}" aria-controls="csp" tabindex="${k===tab?0:-1}" data-act="ctstab" data-v="${k}">${l}${k==='form'?` <span class="n">${(E.form||[]).length}</span>`:k==='judge'?` <span class="n">${((E.judge||{}).items||[]).length}</span>`:''}${ctPlanTabN(k)?`<span class="ct-pmd" aria-label="계획안 값 ${ctPlanTabN(k)}개" title="계획안 값 ${ctPlanTabN(k)}개"></span>`:''}</button>`).join('')}</div>
  <section class="ba-card ct-pn" id="csp" role="tabpanel" aria-labelledby="cst-${tab}">${body}</section>
  <div class="bf-bar"><span class="small ${dirty?'':'muted'}" aria-live="polite">${dirty?'저장하지 않은 설정이 있습니다':'저장한 설정입니다'}</span><div class="bf-row">${dirty?`<button type="button" class="btn ghost" data-act="ctsreset" ${busy?'disabled':''}>고친 것 되돌리기…</button>`:''}<button type="button" class="btn pri" data-act="ctssave" ${busy||!dirty?'disabled':''}>${busy?'<span class="spin" aria-hidden="true"></span> 저장 중…':'저장'}</button></div></div>
  ${tab==='form'?ctFormPv(E)+ctImpView():''}${tab==='judge'?ctJImpView():''}</div>`; }

/* ── 사본에 쓰기 ── */
function ctPath(E,p,v){ const k=p.split('.'); let o=E; for(let i=0;i<k.length-1;i++){ const x=/^\d+$/.test(k[i])?+k[i]:k[i]; if(o[x]==null) o[x]=/^\d+$/.test(k[i+1])?[]:{}; o=o[x]; } const l=k[k.length-1]; o[/^\d+$/.test(l)?+l:l]=v; }
function ctSetBar(){ const b=document.querySelector('.ct-set .bf-bar'); if(!b) return; const d=ctSetDirty(), s=b.querySelector('[aria-live]'), sv=b.querySelector('[data-act=ctssave]');
  if(s){ s.textContent=d?'저장하지 않은 설정이 있습니다':'저장한 설정입니다'; s.classList.toggle('muted',!d); } if(sv&&!S.ui.ctSBusy) sv.disabled=!d; if(d&&sv&&!b.querySelector('[data-act=ctsreset]')){ const r=document.createElement('button'); r.type='button'; r.className='btn ghost'; r.dataset.act='ctsreset'; r.textContent='고친 것 되돌리기…'; sv.before(r); } }
document.addEventListener('input',e=>{ const t=e.target; if(!t||!t.dataset||!S||!S.ui||!S.ui.ctSet||!S.ui.ctDraft) return; const E=S.ui.ctDraft, D=t.dataset;
  if(D.css3!=null){ E.secs=E.secs||{}; E.secs[D.css3]={...(E.secs[D.css3]||{}),step:t.value}; ctSetBar(); return; }
  if(D.css2!=null){ E.secs=E.secs||{}; E.secs[D.css2]={...(E.secs[D.css2]||{}),sub:t.value}; ctSetBar(); return; }
  if(D.cs!=null){ ctPath(E,D.cs,t.value); ctSetBar(); if(/^ask\./.test(D.cs)) ctAskRefresh(); }
  else if(D.csn!=null){ ctPath(E,D.csn,t.value===''?0:+t.value); ctSetBar(); }
  else if(D.csl!=null){ ctPath(E,D.csl,t.value.split('\n').map(x=>x.trim()).filter(Boolean)); ctSetBar(); }
  else if(t.id==='bp-tq'){ S.ui.bpTq=t.value; clearTimeout(ctSetBar.qt); ctSetBar.qt=setTimeout(()=>{ const k=formKeep(); render(); formRestore(k); },200); } });
document.addEventListener('change',e=>{ const t=e.target; if(!t||!t.dataset||!S||!S.ui||!S.ui.ctSet||!S.ui.ctDraft) return; const E=S.ui.ctDraft, D=t.dataset;
  if(D.csw!=null){ const R=ctWhoSet((E.who||{}).role); R[D.csw]=t.checked; if(!R.main&&!R.asst){ t.checked=true; S.ui.ctWhoErr=true; } else { S.ui.ctWhoErr=false; E.who={...(E.who||{}),role:ctWhoRole(R)}; } render(); return; }
  if(D.csb!=null){ ctPath(E,D.csb,t.checked); if(t.checked&&/^form\.\d+\.title$/.test(D.csb)) (E.form||[]).forEach((f,i)=>{ if(`form.${i}.title`!==D.csb) delete f.title; }); render(); return; }   /* 제목은 한 항목만 (11.537) */
  if(D.csr!=null){ ctPath(E,D.csr,t.value); render(); return; }
  if(D.css!=null){ ctPath(E,D.css,t.value); ctSetBar(); return; }
  if(D.csc!=null){ E.secs=E.secs||{}; E.secs[D.csc]={...(E.secs[D.csc]||{}),c:t.value}; render(); return; }
  if(D.csd!=null){ const k=D.csd; if(D.tm){ const tm=document.querySelector(`[data-cst="${k}"]`); E[k]=t.value?`${t.value} ${(tm&&tm.value)||'23:59'}`:''; } else E[k]=t.value; ctSetBar(); return; }
  if(D.cst!=null){ const k=D.cst, dd=document.querySelector(`[data-csd="${k}"]`); E[k]=dd&&dd.value?`${dd.value} ${t.value||'23:59'}`:''; ctSetBar(); return; }
  if(D.cs!=null&&/^form\.\d+\.(label|sec)$/.test(D.cs)){ const k=formKeep(); render(); formRestore(k); } });
document.addEventListener('keydown',e=>{ const t=e.target; if(!t||t.getAttribute('role')!=='tab'||!t.closest('.ct-tabs')) return; if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return; e.preventDefault();
  const B=[...t.parentNode.children], i=B.indexOf(t), j=e.key==='Home'?0:e.key==='End'?B.length-1:(i+(e.key==='ArrowRight'?1:-1)+B.length)%B.length; S.ui.ctTab=B[j].dataset.v; render(); const n=document.getElementById('cst-'+S.ui.ctTab); if(n) n.focus(); });

function ctNewItem(t){ const b={id:ctNid(),type:t,label:CT_TY[t],hint:'',req:t!=='info'&&t!=='agree'?false:t==='agree',jv:t!=='cls'&&t!=='agree',sec:''};
  if(t==='short') Object.assign(b,{max:40,n:1}); if(t==='long') Object.assign(b,{max:300,rows:4}); if(t==='table') Object.assign(b,{cols:['내용'],n:3,max:60});
  if(t==='choice'||t==='multi') b.opts=['보기 1','보기 2']; if(t==='photo') Object.assign(b,{min:1,max:3,cap:20}); if(t==='file') Object.assign(b,{min:1,max:1});
  if(t==='cls') Object.assign(b,{label:'운영한 학급',req:true}); if(t==='field') Object.assign(b,{label:'분야',req:true}); if(t==='agree') b.label='위 내용이 사실이며, 제출 자료를 센터가 성과 자료로 쓰는 데 동의합니다.'; if(t==='info') b.label='안내';
  return b; }
function ctSetAct(a,el){ const U=S.ui, v=el&&el.dataset?el.dataset.v:''; if(/^ctimp|^ctff/.test(a)) return ctImpAct(a,el); if(/^ctjimp/.test(a)) return ctJImpAct(a,el); if(!/^cts|^ctf|^ctj|^bpts|^ctsetx$/.test(a)) return null; { const pa=ctPlanAct(a,el); if(pa!==null) return pa; } const E=U.ctDraft;
  switch(a){
    case 'ctsetx': if(ctSetDirty()&&!confirm('저장하지 않은 설정이 있습니다. 저장하지 않고 접수 · 심사 화면으로 갈까요?')) return false; U.ctPlan=null; U.ctSet=false; U.ctDraft=null; U.ctFpv=false; return true;
    case 'ctstab': U.ctTab=v; U.ctFpv=false; return true;
    case 'ctson': E.on=v==='1'; return true;
    case 'ctstxd': { const l=(CT_TXK.find(x=>x[0]===v)||[])[1]||''; if(!confirm(`「${l}」 문구를 기본 문구로 되돌릴까요?\n고친 내용은 지워집니다. 「저장」을 눌러야 반영됩니다.`)) return false; E.texts={...(E.texts||{}),[v]:ctTxDef(BP_A.c,v)}; return true; }
    case 'ctsreset': if(!confirm('저장하지 않은 설정을 모두 버리고 저장한 설정으로 되돌릴까요?')) return false; U.ctDraft=null; return true;
    case 'ctsaskme': { const a=E.ask||{}, me=ctAskSplit({who:askTxt()}); if((String(a.who||'').trim()||String(a.tel||'').trim())&&(a.who!==me.who||a.tel!==me.tel)){ U.ctAskCf=true; setTimeout(()=>{ const b=document.querySelector('[data-act=ctsaskok]'); if(b) b.focus(); },0); return true; } E.ask={...a,who:me.who,tel:me.tel}; return true; }
    case 'ctsaskok': { const me=ctAskSplit({who:askTxt()}); E.ask={...(E.ask||{}),who:me.who,tel:me.tel}; U.ctAskCf=false; setTimeout(()=>{ const i=document.getElementById('ct-askw'); if(i) i.focus(); },0); return true; }
    case 'ctsaskx': { U.ctAskCf=false; setTimeout(()=>{ const b=document.querySelector('[data-act=ctsaskme]'); if(b) b.focus(); },0); return true; }
    case 'ctssave': { if(U.ctSBusy) return false;
      if(!ctAskUrlOk((E.ask||{}).chat)){ U.ctTab='tx'; render(); setTimeout(()=>{ const i=document.getElementById('ct-askc'); if(i){ i.focus(); i.scrollIntoView({block:'center'}); } },0); toast('문의처의 오픈채팅 주소를 확인해 주세요 · https:// 로 시작해야 합니다'); return false; }
      const ae=document.activeElement; if(ae&&ae.blur) ae.blur();
      const out=ctSetOut(E); if(out.on&&!BP_A.c.on&&!confirm('접수를 켜고 저장할까요?\n강사 포털 「공모전」에 이 공모가 보입니다.')) return false; if(!out.on&&BP_A.c.on&&!confirm('접수를 끄고 저장할까요?\n강사 포털에서 이 공모가 보이지 않습니다(시험 계정은 보입니다).')) return false;
      U.ctSBusy='save'; render(); run('adminCtSave',ADMIN_KEY,{id:BP_A.c.id,...out}).then(d=>{ ctUse(d); U.ctSBusy=''; U.ctDraft=null; CT_L_AT=0; render(); toast('설정을 저장했습니다'); }).catch(e=>{ U.ctSBusy=''; render(); toast(errMsg(e)); }); return false; }
    case 'ctsdel': { if(U.ctSBusy) return false; if(!confirm(`「${BP_A.c.name}」 공모를 지울까요?\n설정 · 시험 제출 · 올린 파일이 모두 지워지고 되돌릴 수 없습니다.`)) return false;
      U.ctSBusy='del'; render(); run('adminCtDel',ADMIN_KEY,BP_A.c.id).then(d=>{ CT_L=d.list||[]; CT_L_AT=Date.now(); U.ctSBusy=''; U.ctOpen=''; U.ctSet=false; U.ctDraft=null; BP_A=null; render(); toast('공모를 지웠습니다'); }).catch(e=>{ U.ctSBusy=''; render(); toast(errMsg(e)); }); return false; }
    case 'ctfsel': U.ctFi=+v; return true;
    case 'ctfaddm': U.ctAddOpen=!U.ctAddOpen; if(U.ctAddOpen) setTimeout(()=>{ const b=document.querySelector('.ct-addm .btn'); if(b) b.focus(); },30); return true;
    case 'ctfadd': U.ctAddOpen=false; E.form.splice((U.ctFi??E.form.length-1)+1,0,ctNewItem(v)); U.ctFi=Math.min((U.ctFi??-1)+1,E.form.length-1); if(E.form.length===1) U.ctFi=0;
      { const p=E.form[U.ctFi-1]; if(p&&p.sec) E.form[U.ctFi].sec=p.sec; } setTimeout(()=>{ const x=document.querySelector('.ct-fe input'); if(x){ x.focus(); x.select(); } },30); return true;
    case 'ctfmv': { const i=+v, j=i+(+el.dataset.d); if(j<0||j>=E.form.length) return false; [E.form[i],E.form[j]]=[E.form[j],E.form[i]]; U.ctFi=j; return true; }
    case 'ctfrm': { const i=+v, f=E.form[i]; if(!f) return false; if(ctUsed()&&ctWasIn(f.id)){ toast('제출이 있어 뺄 수 없습니다'); return false; } if(!confirm(`「${f.label}」 항목을 뺄까요?\n「저장」을 눌러야 반영됩니다.`)) return false; E.form.splice(i,1); U.ctFi=Math.max(0,Math.min(i,E.form.length-1)); return true; }
    case 'ctfpv': U.ctFpv=true; setTimeout(()=>{ const b=document.querySelector('[data-act=ctfpvx]'); if(b) b.focus(); },30); return true;
    case 'ctfpvx': U.ctFpv=false; return true;
    case 'ctjlv': { const J=E.judge; if(v==='+'){ J.lv.push('단계'); J.items.forEach(q=>{ q.pts=q.pts||[]; q.pts.push(0); }); } else { const k=-v; if(!confirm(`「${J.lv[k]}」 단계를 뺄까요?\n항목마다 이 단계 점수도 함께 빠집니다.`)) return false; J.lv.splice(k,1); J.items.forEach(q=>(q.pts||[]).splice(k,1)); } return true; }
    case 'ctjadd': E.judge.items.push({label:'항목',ind:'',ref:'',area:'',pts:E.judge.lv.map(()=>0)}); return true;
    case 'ctjmv': { const Q=E.judge.items, i=+v, j=i+(+el.dataset.d); if(j<0||j>=Q.length) return false; [Q[i],Q[j]]=[Q[j],Q[i]]; return true; }
    case 'ctjrm': { const q=E.judge.items[+v]; if(!confirm(`심사 항목 「${q.label}」을 뺄까요?\n「저장」을 눌러야 반영됩니다.`)) return false; E.judge.items.splice(+v,1); return true; }
    case 'bptsadd': if(!E.testers.includes(v)) E.testers.push(v); U.bpTq=''; return true;
    case 'bptsdel': { const t=(S.instructors||[]).find(x=>x.id===v); if(!confirm(`${t?t.name:''} 강사를 시험 계정에서 뺄까요?\n「저장」을 눌러야 반영됩니다.`)) return false; E.testers=E.testers.filter(x=>x!==v); return true; }
    case 'bptsclr': { const n=(BP_A.list||[]).filter(o=>o.test).length; if(!confirm(`시험 제출 ${n}건을 지울까요?\n올린 사진 · 파일도 함께 지워지고 되돌릴 수 없습니다.`)) return false;
      U.bpTsBusy=true; render(); run('adminCtTestDel',ADMIN_KEY,BP_A.c.id).then(d=>{ ctUse(d); U.bpTsBusy=false; render(); toast('시험 제출을 지웠습니다'); }).catch(e=>{ U.bpTsBusy=false; render(); toast(errMsg(e)); }); return false; }
  }
  return null; }
