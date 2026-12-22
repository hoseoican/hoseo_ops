/* ===== 담당자 화면 항목 설정 (학교 / 학교밖 따로, 설정 키 formCfg) ===== */
const FORM_FIELDS=[['room','교실명/위치'],['grade','학년'],['count','예상 인원'],['multi','다문화 인원'],['sp','특수학생 여부'],['reqEtc','그 밖의 요청'],['changeReq','그 밖의 변경 요청']];
const FORM_DEF={
  school:{fields:{sp:{req:true},grade:{req:true}},reqOpts:[{k:'exp',l:'경력 강사',on:true},{k:'assist',l:'보조강사',on:true},{k:'same',l:'모든 요일 같은 강사',on:true}],reqNote:'',custom:[],kakao:true,
    texts:{submitTitle:'확인 완료 제출',submitHelp:'담당자 정보 + 모든 학급 운영 조건 답변 후 제출',agree:'',warn:''}},
  out:{fields:{sp:{req:true},grade:{req:true}},reqOpts:[{k:'exp',l:'경력 강사',on:true},{k:'assist',l:'보조강사',on:true},{k:'same',l:'모든 요일 같은 강사',on:true}],reqNote:'',custom:[],kakao:false,
    texts:{submitTitle:'확인 완료 제출',submitHelp:'담당자 정보 + 모든 학급 운영 조건 답변 후 제출',agree:'운영 조건을 모두 확인했습니다. 운영 중 조건(운영 시간·주 1회·기자재 등)이 지켜지지 않으면 수업이 중단되거나 취소될 수 있음을 확인합니다.',warn:'운영 조건을 충족하지 못한 수업이 {n}개 있습니다: {목록}. 제출은 할 수 있지만, 조건을 맞추지 못하면 운영이 어려울 수 있습니다.'}}};
function formCfg(kind){ const d=FORM_DEF[kind], o=((typeof S!=='undefined'&&S&&S.formCfg)||{})[kind]||{};
  const fields={}; FORM_FIELDS.forEach(([k,l])=>{ fields[k]={l,on:true,req:false,help:'',...(d.fields[k]||{}),...((o.fields||{})[k]||{})}; });
  if(fields.count&&/^확정\s*인원$/.test(String(fields.count.l||'').trim())) fields.count.l='예상 인원';
  return {fields,reqOpts:o.reqOpts||d.reqOpts,reqNote:o.reqNote??d.reqNote,custom:o.custom||d.custom,kakao:o.kakao??d.kakao,texts:{...d.texts,...(o.texts||{})}}; }
const fcOf = r => formCfg(r&&isOut(r)?'out':'school');
const fcSch = () => formCfg(schIsOut()?'out':'school');
/* 요청사항 선택지 이름(학교가 고른 것만) */
function reqLabels(r,noAssist){ const sc=r.sc||{}, q=sc.req||{}, F=fcOf(r), L=[]; const seen=new Set();
  F.reqOpts.forEach(o=>{ seen.add(o.k); if(q[o.k]&&!(noAssist&&o.k==='assist')) L.push(o.l); });
  [['exp','경력 강사'],['assist','보조강사'],['same','모든 요일 같은 강사']].forEach(([k,l])=>{ if(!seen.has(k)&&q[k]&&!(noAssist&&k==='assist')) L.push(l); });
  return L; }
/* 학교가 추가 질문에 답한 내용 */
function customAnswers(r){ const F=fcOf(r), A=(r.sc||{}).cx||{}; return F.custom.map(c=>{ const v=A[c.id]; if(v==null||v==='') return null; return [c.l, c.type==='yn'?(v==='yes'?'예':'아니오'):String(v)]; }).filter(Boolean); }
const noKakaoWords = h => String(h).replace(/단체 카톡방과 이메일/g,'이메일').replace(/단체 카톡방이나 이메일/g,'이메일이나 전화').replace(/카톡방과 이메일/g,'이메일');
/* 기준정보 「담당자 화면 항목」: 고치고 「저장」해야 반영 */
function formCfgPanel(){ const u=S.ui, kind=u.fcKind==='out'?'out':'school', D=u.fcDraft&&u.fcDraft.kind===kind?u.fcDraft:null, C=D?D.cfg:formCfg(kind), ed=!!D;
  const dis=ed?'':'disabled';
  const fieldRows=FORM_FIELDS.map(([k,l0])=>{ const f=C.fields[k]; return `<tr><td class="small muted nowrap">${esc(l0)}</td><td><input data-fc="f.${k}.l" value="${esc(f.l)}" ${dis} aria-label="${esc(l0)} 이름" style="width:160px"></td>
    <td class="nowrap"><label class="row small" style="gap:4px"><input type="checkbox" data-fc="f.${k}.on" ${f.on?'checked':''} ${dis}> 보이기</label></td>
    <td class="nowrap"><label class="row small" style="gap:4px"><input type="checkbox" data-fc="f.${k}.req" ${f.req?'checked':''} ${dis||(!f.on?'disabled':'')}> 필수</label></td>
    <td><input data-fc="f.${k}.help" value="${esc(f.help||'')}" placeholder="도움말 (물음표에 표시)" ${dis} style="width:100%"></td></tr>`; }).join('');
  const reqRows=C.reqOpts.map((o,i)=>`<tr><td><input data-fc="ro.${i}.l" value="${esc(o.l)}" ${dis} style="width:200px" aria-label="요청 선택지 이름"></td><td class="nowrap"><label class="row small" style="gap:4px"><input type="checkbox" data-fc="ro.${i}.on" ${o.on!==false?'checked':''} ${dis}> 보이기</label></td>
    <td class="small muted">${{exp:'경력 강사 후보에 점수',assist:'보조강사 배치 요청으로 집계',same:'같은 강사 배치 확인'}[o.k]||'강사·운영 화면에 표시만'}</td><td>${ed&&!['exp','assist','same'].includes(o.k)?`<button class="btn sm" data-act="fcrodel" data-i="${i}">제외</button>`:''}</td></tr>`).join('');
  const cuRows=C.custom.map((c,i)=>`<tr><td><input data-fc="cu.${i}.l" value="${esc(c.l)}" ${dis} style="width:200px" aria-label="질문"></td><td><select data-fc="cu.${i}.type" ${dis}>${[['text','짧은 글'],['yn','예/아니오'],['num','숫자']].map(([v,l])=>`<option value="${v}" ${c.type===v?'selected':''}>${l}</option>`).join('')}</select></td>
    <td class="nowrap"><label class="row small" style="gap:4px"><input type="checkbox" data-fc="cu.${i}.req" ${c.req?'checked':''} ${dis}> 필수</label></td><td><input data-fc="cu.${i}.help" value="${esc(c.help||'')}" placeholder="도움말" ${dis} style="width:100%"></td><td>${ed?`<button class="btn sm" data-act="fccudel" data-i="${i}">제외</button>`:''}</td></tr>`).join('');
  const T=C.texts;
  return `<div class="panel stack"><div class="row between" style="align-items:center;flex-wrap:wrap;gap:8px"><div><h3>학교·기관 입력 항목</h3><div class="muted small" style="margin-top:2px">${qt(['시작일·종료일·시간·요일·수업일 달력·운영 조건은 매칭에 쓰여 숨길 수 없음','「저장」해야 학교·기관 화면에 반영','학교와 학교밖을 따로 설정'])}</div></div>
    <div class="row" style="gap:6px"><div class="seg" role="tablist">${[['school','학교'],['out','학교밖']].map(([k,l])=>`<button class="${kind===k?'on':''}" data-act="fckind" data-v="${k}" ${ed?'disabled':''}>${l}</button>`).join('')}</div>
    ${ed?`<button class="btn sm pri" data-act="fcsave">저장</button><button class="btn sm" data-act="fccancel">취소</button><button class="btn sm" data-act="fcdef">처음 값으로</button>`:`<button class="btn sm pri" data-act="fcedit">수정</button>`}</div></div>
   <div><b class="small">학급 입력 칸</b><div class="tw" style="margin-top:6px"><table class="noenh"><thead><tr><th>항목</th><th>화면에 보일 이름</th><th>보이기</th><th>필수</th><th>도움말</th></tr></thead><tbody>${fieldRows}</tbody></table></div></div>
   <div><b class="small">요청사항 선택지</b> <span class="small muted">학교가 체크하는 강사 배치 요청</span><div class="tw" style="margin-top:6px"><table class="noenh"><tbody>${reqRows||'<tr><td class="muted small">선택지 없음</td></tr>'}</tbody></table></div>
    ${ed?`<div class="row" style="gap:6px;margin-top:6px"><input id="fc-ro-new" placeholder="새 선택지 (예: 여성 강사)" style="width:220px"><button class="btn sm" data-act="fcroadd">추가</button></div>`:''}
    <label class="f" style="margin-top:8px">선택지 아래 안내 문구 <span class="small muted">(비우면 선택지 이름으로 자동)</span><input data-fc="t.reqNote" value="${esc(C.reqNote||'')}" ${dis} placeholder="※ 경력 강사, 보조강사 … 요청은 강사 배치 때 우선 고려하지만 …"></label></div>
   <div><b class="small">추가 질문</b> <span class="small muted">학급마다 묻고 싶은 것 (예: 주차 가능 여부)</span><div class="tw" style="margin-top:6px"><table class="noenh"><tbody>${cuRows||'<tr><td class="muted small">추가 질문 없음</td></tr>'}</tbody></table></div>
    ${ed?`<div class="row" style="gap:6px;margin-top:6px"><input id="fc-cu-new" placeholder="새 질문 (예: 주차 가능 여부)" style="width:220px"><button class="btn sm" data-act="fccuadd">추가</button></div>`:''}</div>
   <div class="stack" style="gap:8px"><b class="small">제출 칸 · 안내</b>
    <label class="row small" style="gap:6px"><input type="checkbox" data-fc="kakao" ${C.kakao?'checked':''} ${dis}> 단체 카톡방 입장 안내 보이기 </label>
    <label class="f">제출 칸 제목 · 버튼<input data-fc="t.submitTitle" value="${esc(T.submitTitle||'')}" ${dis}></label>
    <label class="f">제출 칸 설명<input data-fc="t.submitHelp" value="${esc(T.submitHelp||'')}" ${dis}></label>
    <label class="f">제출 전 확인 문항 <span class="small muted">(비우면 확인 체크 없음)</span><textarea data-fc="t.agree" rows="2" ${dis}>${esc(T.agree||'')}</textarea></label>
    ${kind==='out'?`<label class="f">조건 미충족 안내 <span class="small muted">({n} = 학급 수, {목록} = 학급 이름 · 제출은 막지 않음)</span><textarea data-fc="t.warn" rows="2" ${dis}>${esc(T.warn||'')}</textarea></label>`:''}</div>
  </div>`; }
function fcSet(D,path,val){ const [a,b,c]=path.split('.'), C=D.cfg;
  if(a==='f'){ C.fields[b]={...C.fields[b],[c]:val}; }
  else if(a==='ro'){ C.reqOpts=C.reqOpts.map((o,i)=>i===+b?{...o,[c]:val}:o); }
  else if(a==='cu'){ C.custom=C.custom.map((o,i)=>i===+b?{...o,[c]:val}:o); }
  else if(a==='t'){ if(b==='reqNote') C.reqNote=val; else C.texts={...C.texts,[b]:val}; }
  else if(a==='kakao'){ C.kakao=val; } }
function outWords(h){ const P={'가':'이','는':'은','를':'을','와':'과','로':'으로'}; return String(h).replace(/(?<![가-힣])학교(?!밖)(가|는|를|와|로)?/g,(m,x)=>'기관'+(x?P[x]:'')); }
function scopeBar(inl){ const nS=S.rows.filter(r=>mine(r)&&!isOut(r)).length, nO=S.rows.filter(r=>mine(r)&&isOut(r)).length, o=scopeOut();
  return `<${inl?'span':'div'} class="scopebar${inl?' in':''}" role="tablist" aria-label="관리 대상">${inl?'<span class="sb-gap"></span><span class="sb-l">대상</span>':''}<button class="scp ${o?'':'on'}" role="tab" aria-selected="${!o}" data-act="scope" data-v="sch">학교 <em>${nS}</em></button><button class="scp ${o?'on':''}" role="tab" aria-selected="${o}" data-act="scope" data-v="out">학교밖 (돌봄센터 등) <em>${nO}</em></button>${qt(['학교 운영 건과 학교밖 운영 건을 나눠 관리','운영현황 · 접속 승인 · 검토 · 매칭 · 내보내기가 고른 쪽만 다룸','강사 일정 겹침은 양쪽을 함께 확인','강사 신청 기간은 양쪽 공통'],'r')}</${inl?'span':'div'}>`; }
const myRows = () => S.rows.filter(r=>mine(r)&&inScope(r));
/* 운영 대학: 타대학 업로드 → 목록 파일 「운영기관」(r.org) → 프로그램 담당(개발) 대학. 프로그램 카드의 담당 대학은 개발 대학일 뿐 */
const orgOfRow = r => r.extOrg||r.org||(prog(r.origProg)||{}).org||'미지정';
const activeOrgs = () => { const a=((S&&S.activeOrgs)||[]).slice(); if(!a.includes(MY_ORG)) a.unshift(MY_ORG); return a; };
const liveRows = () => S.rows.filter(r=>activeOrgs().includes(orgOfRow(r)));
const orgShort = o => String(o||'미지정').replace(/학교$/,'');
/* 순번: 처음 올린 목록(도교육청·학교밖)의 「순」 값, 같으면 파일에 적힌 순서 */
/* 원본 목록 순서. 「학급 나누기」로 만든 학급은 원래 학급 바로 뒤(+0.5) — 예전에 나눈 학급(srcIdx 없음)도 같은 규칙. 나중에 추가한 학급(직접 추가·다시 업로드 추가)은 원래 목록 뒤에 추가한 순서대로 */
/* 운영 목록 표(목록 업로드 · 검토 · 매칭)의 보조강사 줄: 배치(가배치/확정) 또는 모집 중 · 신청 수 */
/* 특수학생 여부·인원 (학교 입력, 사업 공통) */
/* 학년: 학교·기관이 고른 값(sc.gk = '1'~'6' 또는 'mix', 혼합이면 ga~gb) → 「3학년」「1~3학년」 */
const GR_NUM=v=>{ const n=parseInt(String(v??'').replace(/\D/g,''),10); return n>=1&&n<=6?n:0; };
const gradeTxt = sc => { if(!sc||!sc.gk) return ''; if(sc.gk==='mix'){ const a=GR_NUM(sc.ga), b=GR_NUM(sc.gb); return a&&b&&a<b?`${a}~${b}학년`:''; } const n=GR_NUM(sc.gk); return n?`${n}학년`:''; };
const gradeMiss = sc => !gradeTxt(sc);
/* 내보내기용 학년 표기: 한 학년 「O학년」, 여러 학년 「O~O학년」 */
function gradeFmt(v){ const t=String(v??'').trim(); if(!t) return ''; const rg=t.match(/([1-6])\s*[~\-–]\s*([1-6])/); if(rg){ const a=Math.min(+rg[1],+rg[2]), b=Math.max(+rg[1],+rg[2]); return a===b?`${a}학년`:`${a}~${b}학년`; }
  const d=[...new Set((t.match(/[1-6]/g)||[]).map(Number))].sort(); if(d.length===1&&!/\d{2}/.test(t)) return `${d[0]}학년`; if(d.length>1&&!/\d{2}/.test(t)) return `${d[0]}~${d[d.length-1]}학년`; return t; }
const rowGrade = r => gradeTxt(r&&r.sc)||gradeFmt(r&&r.grade);
const gradeApply = r => { const g=gradeTxt(r.sc); if(!g) return; if(r.gradeSrc==null) r.gradeSrc=r.grade||''; r.grade=g; };
const spTxt = sc => !sc||!sc.spYn?'':sc.spYn==='yes'?`있음 ${+sc.sp||0}명`:'없음';
const spMiss = sc => !sc||(sc.spYn!=='yes'&&sc.spYn!=='no')||(sc.spYn==='yes'&&!(+sc.sp>=1));
const asstCell = r => r.asst?`<div class="small asc-line">보조 <b>${esc(instName(r.asst))}</b>${r.asstPend?' <span class="chip warn">가배치</span>':' <span class="chip ok">확정</span>'}${aDaysPart(r)?` <span class="muted">${aDaysOf(r).length}회</span>`:''}</div>`
  :r.aOpen?`<div class="small muted asc-line">보조 모집 중${(r.aApps||[]).filter(a=>!asCx(r,a.tid)).length?` · <span class="chip app">신청 ${(r.aApps||[]).filter(a=>!asCx(r,a.tid)).length}명</span>`:' · 신청 없음'}</div>`
  :S.ui.role==='admin'&&!S.adminOrg&&typeof asOk==='function'&&asOk(r)?`<div class="small asc-line"><span class="muted">보조 없음</span>${(r.aApps||[]).filter(a=>!asCx(r,a.tid)).length?` · <span class="chip app">신청 ${(r.aApps||[]).filter(a=>!asCx(r,a.tid)).length}명</span>`:''}${(r.aCancels||[]).length?` · <span class="lv-crit">배치 취소 ${(r.aCancels||[]).length}명</span>`:''} <button class="btn sm" data-act="asrec1" data-id="${r.id}" title="이 학급 보조강사 모집을 강사 화면에 공개">보조 모집 공개</button></div>`:'';
const srcIdx = (r,d) => { if(r.addedAt&&!r.splitFrom){ const m=/^[ro](\d+)-/.exec(r.id||''); return 1e5+(m?+m[1]:0); } if(r.srcIdx!=null) return r.srcIdx; if(r.splitFrom&&(d||0)<5){ const o=S.rows.find(x=>x.id===r.splitFrom); if(o) return srcIdx(o,(d||0)+1)+0.5; } const m=/^[ro](\d+)(?:-|$)/.exec(r.id||''); return m?+m[1]:1e6; };
const rowNoN = r => { const n=parseFloat(String(r.no??'').replace(/[^\d.]/g,'')); return isNaN(n)?1e9:n; };
const rowNoTxt = r => (r.no!=null&&String(r.no).trim()!=='')?String(r.no).trim():'-';
const BSORT = [['no','순번'],['rg1','지역1'],['rg2','지역2'],['school','학교명'],['cls','학급(교실)'],['org','운영 대학'],['prog','프로그램'],['hrs','차시'],['start','기간(시작일)'],['time','요일 · 시간'],['inst','강사'],['status','진행 상태'],['iss','확인할 점']];
/* 처음 누를 때 내림차순으로 시작하는 열 (많은 것부터 보는 게 자연스러운 것) */
const BSORT_DESC0 = ['hrs','iss'];
const rowHrs = r => classDays(r).length*r.perDay;
/* 지역(시·군): 지역 칸이 비었거나 기관 이름이 잘못 들어간 경우 주소·이름에서 찾음 (예: 천안, 아산) */
/* 지역2(시·군): 충남 15개 시·군 + 대전·세종. 이름만(천안, 홍성) 쓰고, 내보낼 때 regionFull로 「천안시」「홍성군」 */
const RG_SI=['천안','공주','보령','아산','서산','논산','계룡','당진'], RG_GUN=['금산','부여','서천','청양','홍성','예산','태안'], RG_ALL=[...RG_SI,...RG_GUN,'대전','세종'];
const rgBase = v => { const t=String(v||'').replace(/\s/g,'').replace(/(특별자치시|광역시|시|군)$/,''); return RG_ALL.includes(t)?t:''; };
const regionFull = r => { const b=rowRegion(r); return !b?'':RG_GUN.includes(b)?b+'군':b==='대전'?'대전광역시':b==='세종'?'세종특별자치시':b+'시'; };
/* 내보내기 지역1·지역2: 주소의 시·도 → 지역1 약칭(충남·대전·세종), 시·군(대전은 구) → 지역2
   순서 ① 학교밖 기관이 고른 주소 ② 학교·기관 주소 글자 ③ 지역 칸·학교 이름으로 찾은 시·군 */
const DO_SHORT={'충청남도':'충남','대전광역시':'대전','세종특별자치시':'세종'};
function regionParts(r){
  const c=(S.contacts||{})[r.school]||{};
  if(DO_SHORT[c.addrDo]&&c.addrSi) return [DO_SHORT[c.addrDo],c.addrSi];
  for(const a of [c.addr,(S.addr||{})[r.school],r.addr]){ if(!a) continue; const g=addrGuess(a); if(DO_SHORT[g.addrDo]&&g.addrSi) return [DO_SHORT[g.addrDo],g.addrSi]; }
  const b=rowRegion(r); if(!b) return ['충남',''];
  return [b==='대전'?'대전':b==='세종'?'세종':'충남', regionFull(r)];
}
/* 지역1 · 지역2 칸(검토 · 매칭, 운영현황, 강사 화면 공개, 강사 신청 화면): 운영현황 엑셀과 같은 regionParts. 시 · 군을 못 찾으면 「주소 확인」 */
const rgKey = r => { const p=regionParts(r); return p[1]?p[0]+' '+p[1]:''; };
const rgMatch = (r,v) => !v||(v==='__none'?!rgKey(r):rgKey(r)===v);
const rgOpts = rows => { const m={}; rows.forEach(r=>{ const k=rgKey(r)||'__none'; m[k]=(m[k]||0)+1; }); return Object.keys(m).sort((a,b)=>(a==='__none')-(b==='__none')||a.localeCompare(b,'ko')).map(k=>[k,k==='__none'?'주소 확인':k,m[k]]); };
const rgCells = r => { const p=regionParts(r); return `<td class="nowrap" data-l="지역1">${p[1]?esc(p[0]):'<span class="muted">-</span>'}</td><td class="nowrap" data-l="지역2">${p[1]?esc(p[1]):'<span class="lv-warn small" title="학교 · 기관 주소를 찾지 못했습니다. 기관 담당자가 로그인하면 주소를 받습니다">주소 확인</span>'}</td>`; };
function rowRegion(r){
  const c=(S.contacts||{})[r.school]||{}, cs=rgBase(c.addrSi); if(isOut(r)&&cs) return cs;   /* 학교밖: 기관이 고른 시·군이 우선 */
  const g=rgBase(r.region); if(g) return g;
  const addr=[r.addr,(S.addr||{})[r.school],c.addr].filter(Boolean).join(' ');
  for(const t of [addr,r.school]){ const m=new RegExp('('+RG_ALL.join('|')+')').exec(String(t||'')); if(m) return m[1]; }
  return ''; }
function fixRegionsAll(){ let n=0; (S.rows||[]).forEach(r=>{ const g=rowRegion(r), cur=String(r.region||'').trim(); if(g&&g!==cur){ r.region=g; n++; } else if(!g&&cur&&(cur===r.school||cur===r.srcSchool)){ r.region=''; n++; } }); return n; }
/* 시작일·종료일을 실제 첫 수업일·마지막 수업일로 맞춤 (운영 요일·공휴일·휴업일 반영 · 바뀐 학급 수 돌려줌) */
/* 예전 버그 복구: 「협의 후 수정」으로 바꾼 시작일 · 종료일이 되돌아간 학급을 마지막 수정대로 다시 맞춤.
   11.452: 수업일 목록이 없는 학급도 대상. 되돌아간 까닭이 「새 날짜가 휴강일 목록에 있어 기간 맞추기가 잘라 냄」이면 그 날짜를 휴강일에서 뺌 */
function fixRevertedDates(r){ if(!(r.adminEdits||[]).length) return 0; const iso=v=>String(v||'').trim().replace(/\./g,'-'), last={}, a=r.adminEdits[r.adminEdits.length-1];
  (a.changes||[]).forEach(c=>{ const m=/^(시작일|종료일) (\S+) → (\S+)$/.exec(c); if(m) last[m[1]==='시작일'?'start':'end']=[iso(m[2]),iso(m[3])]; });
  let n=0; const fixed=[]; ['start','end'].forEach(k=>{ const v=last[k]; if(v&&/^\d{4}-\d{2}-\d{2}$/.test(v[1])&&r[k]!==v[1]&&r[k]===v[0]){ r[k]=v[1]; n++; fixed.push(v[1]); } });
  if(!n) return 0;
  if(r.sc&&Array.isArray(r.sc.off)){ const before=r.sc.off.length; r.sc.off=r.sc.off.filter(d=>!fixed.includes(d)); if(r.sc.off.length!==before&&r.offLog) r.offLog=r.offLog.filter(x=>!fixed.includes(x.d)); }
  r.thread=r.thread||[]; r.thread.push({who:'시스템',text:`협의 후 수정 일정 복구: ${fixed.map(d=>md(d)).join(', ')} (휴강일 목록에 남아 있던 날짜 정리)`,at:now()});
  rowRedays(r); return n; }
/* 시작일 · 종료일을 실제 수업 요일에 맞춤. 휴강일은 기간을 줄이지 않음(11.452: 마지막 날이 휴강이면 종료일이 앞당겨져 협의 후 수정이 되돌아가던 문제) */
function spanDays(r){ if(r.daysList&&r.daysList.length) return r.daysList; const hol=new Set((S&&S.holidays)||[]); return allDays(r).filter(d=>!hol.has(d)); }
function snapDatesAll(){ let n=0; (S.rows||[]).forEach(r=>{ if(!r||r.status==='cancel') return; if(fixRevertedDates(r)) n++; const cd=spanDays(r); if(!cd.length) return; const a=cd[0], b=cd[cd.length-1]; if(r.start!==a||r.end!==b){ r.start=a; r.end=b; n++; } }); return n; }
/* 시작일 · 종료일 · 요일을 바꿨을 때: 따로 저장된 수업일 목록(daysList)도 새 기간 · 요일로 다시 만듦.
   안 그러면 화면을 다시 열 때 snapDatesAll이 예전 목록으로 시작일 · 종료일을 되돌림. 휴강일(sc.off)은 새 목록 안의 것만 남김 */
function rowRedays(r){ if(!r||!r.daysList||!r.daysList.length) return; const keep=r.daysList, off=(r.sc&&r.sc.off)||[]; delete r.daysList; if(r.sc) r.sc.off=[];
  const cd=classDays(r); r.daysList=cd.length?cd:keep; if(r.sc) r.sc.off=off.filter(v=>r.daysList.includes(v)); }
/* 학급의 수업일 목록. 화면을 한 번 그릴 때 같은 학급으로 여러 번 불리므로, 학급마다 지난 계산의 입력값(시작 · 종료 · 요일 · 휴강일 · 공휴일)을 적어 두고
   입력이 그대로면 그 결과를 다시 씀. 입력이 하나라도 바뀌면 classDays0 으로 새로 계산 → 결과는 항상 classDays0 과 같음. 돌려주는 배열은 매번 새 사본 */
function classDays0(r){
  const out=[]; if(r.daysList&&r.daysList.length){ const off=new Set(r.sc.off); return r.daysList.filter(d=>!off.has(d)); }
  if(!r.start||!r.end||r.end<r.start||!r.days.length) return out;
  const hol=new Set((S&&S.holidays)||[]), off=new Set(r.sc.off);
  for(let d=r.start,k=0; d<=r.end&&k<200; d=addDay(d,1),k++){ if(r.days.includes(dowOf(d))&&!hol.has(d)&&!off.has(d)) out.push(d); }
  return out;
}
const CD_MEMO = new WeakMap(), CD_NONE = [];
const cdPrim = a => { for(let i=0;i<a.length;i++){ const x=a[i]; if(x!==null&&(typeof x==='object'||typeof x==='function')) return false; } return true; };
const cdSame = (a,b) => { if(!Array.isArray(b)||a.length!==b.length) return false; for(let i=0;i<a.length;i++) if(a[i]!==b[i]) return false; return true; };
function classDays(r){
  if(r.daysList&&r.daysList.length) return classDays0(r);           /* 수업일 목록이 따로 있는 학급: 원래 계산이 가벼움 */
  if(!r.start||!r.end||r.end<r.start||!r.days.length) return [];
  const m=CD_MEMO.get(r), H=(S&&S.holidays)||CD_NONE;
  if(m!==undefined&&m.s===r.start&&m.e===r.end&&cdSame(m.d,r.days)&&(m.o===null?r.sc.off==null:cdSame(m.o,r.sc.off))&&cdSame(m.h,H)) return m.out.slice();
  const out=classDays0(r), off=r.sc.off;
  if(typeof r.start==='string'&&typeof r.end==='string'&&Array.isArray(r.days)&&cdPrim(r.days)&&(off==null||(Array.isArray(off)&&cdPrim(off)))&&Array.isArray(H)&&cdPrim(H))
    CD_MEMO.set(r,{s:r.start,e:r.end,d:r.days.slice(),o:off==null?null:off.slice(),h:H.slice(),out:out.slice()});
  else CD_MEMO.delete(r);
  return out;
}
function allDays(r){ const out=[]; if(!r.start||!r.end||r.end<r.start) return out; for(let d=r.start,k=0;d<=r.end&&k<200;d=addDay(d,1),k++) if(r.days.includes(dowOf(d))) out.push(d); return out; }
const instName = id => S.instructors.find(t=>t.id===id)?.name || '';
/* 학급 이름: 기관 · 운영 담당자가 적지 않고 자동으로 붙입니다 (clsTag)
   같은 학교 · 같은 프로그램 학급이 여럿일 때만: 요일이 다르면 요일, 요일이 같고 시간이 다르면 시간,
   같은 날 같은 시간에 동시에 진행되면 A · B · C (운영현황 「학급 구분」과 같은 기준) */
let _ctc=null, _cte=-1;
function clsTags(){ if(_ctc&&_cte===RENDER_EPOCH) return _ctc; const out={}, grp={};
  S.rows.filter(r=>r.status!=='cancel').forEach(r=>{ const k=r.school+'|'+r.prog; (grp[k]=grp[k]||[]).push(r); });
  Object.values(grp).forEach(rs=>{ if(rs.length<2) return;
    const ds=new Map(rs.map(r=>[r.id,new Set(classDays(r))])), dk=r=>(r.days||[]).join(',');
    const ov=(a,b)=>a.ts!=null&&b.ts!=null&&a.ts<b.te&&b.ts<a.te&&[...ds.get(a.id)].some(d=>ds.get(b.id).has(d));
    const L={}; rs.forEach((r,i)=>{ const used=new Set(rs.slice(0,i).filter(x=>ov(x,r)).map(x=>L[x.id])); let c=0; while(used.has(String.fromCharCode(65+c))&&c<25) c++; L[r.id]=String.fromCharCode(65+c); });
    const dayDiff=new Set(rs.map(dk)).size>1;
    rs.forEach(r=>{ const same=rs.filter(x=>dk(x)===dk(r)), timeDiff=new Set(same.map(x=>x.ts)).size>1, both=rs.some(x=>x!==r&&ov(x,r));
      out[r.id]=[dayDiff&&r.days&&r.days.length?(r.days.length===1?DOWS[r.days[0]]+'요일':daysTxt(r.days).replace(/, /g,' · ')):'', timeDiff&&r.ts!=null?hm(r.ts):'', both?L[r.id]:''].filter(Boolean).join(' '); });
    const seen={}; rs.forEach(r=>{ (seen[out[r.id]]=seen[out[r.id]]||[]).push(r); });
    Object.values(seen).forEach(g=>{ if(g.length>1) g.forEach(r=>{ out[r.id]=[out[r.id],r.start?md(r.start)+'~':''].filter(Boolean).join(' '); }); }); });
  _ctc=out; _cte=RENDER_EPOCH; Promise.resolve().then(()=>{ _ctc=null; }); return out; }
const clsTag = r => (r&&clsTags()[r.id])||'';
const clsName = r => [r.sc.room||r.room, clsTag(r)].filter(Boolean).join(' · ');
/* 목록용: 프로그램 이름은 말줄임, 학급 구분은 늘 보이게 */
const clsTitleH = r => { const t=clsTag(r); return `<span class="ct-n">${esc((prog(r.prog)||{}).name||'')}</span>${t?`<span class="ct-t">${esc(t)}</span>`:''}`; };
const clsTitle = r => [((prog(r.prog)||{}).name||''), clsTag(r)].filter(Boolean).join(' ');

