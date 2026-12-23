/* ───────── 우수사례 공모 · 강사 화면 (11.502) ─────────
   강사 포털 「제출 › 우수사례 공모」. 공모가 켜져 있을 때(S.bp.on)만 메뉴가 보임. 보조강사 포털에는 없음.
   학급을 고르면 프로그램 · 학교 · 대상 · 기간 · 분야가 채워짐(분야는 학급 프로그램 분야로 고정).
   ①~⑥ 글 · ⑦ 사진(2~3장) · 강사 사진(선택) · 동의 2개 → 임시 저장 또는 제출. 오른쪽에 포스터 미리보기 · A4 PDF.
   마감(due) 뒤에는 새 제출 불가, 보완 요청을 받은 사례만 보완 마감(fixDue)까지 고쳐서 다시 냄.
   서버: teacherBpGet · teacherBpPut. 화면 자료는 BP_T(메모리)에만 둠 */
let BP_T = null;   /* {srv:{cfg,lim,cls,mine,me}, rid, d, ph:[{src,data?}|null x3], tph:{src,data?}|null, agree:[b,b], dirty} */
const BP_ST = {draft:['작성 중','drf'],sub:['제출','sub'],ok:['요건 확인','ok'],fix:['보완 요청','fix']};
const bpOn = () => !!(S&&S.bp&&(S.bp.on||S.bp.test));
const bpTOk = () => bpOn()&&!tRoleA();
const bpDt = v => { const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}:\d{2}))?/); return m?`${+m[2]}. ${+m[3]}.${m[4]?' '+m[4]:''}`:''; };
const bpYoil = v => { const d=new Date(String(v).slice(0,10)+'T00:00:00'); return isNaN(d)?'':'('+'일월화수목금토'[d.getDay()]+')'; };
const bpDue = c => `${bpDt(c.due).replace(/ \d{2}:\d{2}$/,'')}${bpYoil(c.due)} ${String(c.due).slice(11)}`;
const bpEmpty = () => ({prog:'',school:'',target:'',period:'',title:'',sum:'',kw:['','',''],prob:'',imp:[['',''],['',''],['','']],chg:'',quote:'',sch:'',wish:'',tips:['','',''],cap:['','','']});
function bpCall(fn,...a){ return run(fn,TK,...a).catch(e=>{ const m=errMsg(e); if(/만료/.test(m)) teacherOut(m); throw new Error(m); }); }
/* 화면에서 고칠 수 있는지: 'edit' · 'fix'(보완만) · 'ro' */
function bpTMode(){ const c=BP_T.srv.cfg, m=BP_T.srv.mine, w=c.win; if(c.result) return 'ro'; if(w==='open') return 'edit'; if(w==='fix'&&m&&m.st==='fix') return 'fix'; return 'ro'; }
const bpGetK = k => k.split('.').reduce((o,p)=>o==null?'':o[p],BP_T.d)||'';
function bpSetK(k,v){ const P=k.split('.'); let o=BP_T.d; for(let i=0;i<P.length-1;i++) o=o[P[i]]; o[P[P.length-1]]=v; }
const bpCls = () => { const c=(BP_T.srv.cls||[]).find(x=>x.rid===BP_T.rid)||null; return c&&c.rid==='TEST'?{...c,field:BP_T.tf||BP_FIELDS[0]}:c; };
function bpD(){ const c=bpCls()||{}, m=BP_T.srv.me||{}; return {...BP_T.d, field:c.field||'', name:m.name||'', ptitle:(BP_T.srv.cfg||{}).title}; }
const bpImg = () => ({ph:(BP_T.ph||[]).map(x=>x?x.src:''), tph:BP_T.tph?BP_T.tph.src:''});
/* 제출 요건(서버 bpMiss_와 같은 규칙) */
function bpMiss(){ const d=BP_T.d, s=v=>String(v||'').trim(), L=[];
  L.push(['①~⑥ 필수 칸 작성', !(!s(d.title)||!s(d.sum)||d.kw.filter(s).length<3||!s(d.prob)||!d.imp.some(x=>s(x[0])&&s(x[1]))||d.imp.some(x=>!!s(x[0])!==!!s(x[1]))||!s(d.chg)||!s(d.quote)||!s(d.wish)||d.tips.filter(s).length<3)]);
  const n=BP_T.ph.filter(Boolean).length, cap=BP_T.ph.every((x,i)=>!x||s(d.cap[i]));
  L.push([`수업 사진 ${n}장 (2장 이상 · 설명 포함)`, n>=2&&cap]);
  L.push(['확인 및 동의 2개', !!(BP_T.agree[0]&&BP_T.agree[1])]);
  return L; }
function bpMissSec(){ const d=BP_T.d, s=v=>String(v||'').trim(), o=[];
  if(!s(d.title)||!s(d.sum)||d.kw.filter(s).length<3) o.push('①'); if(!s(d.prob)) o.push('②');
  if(!d.imp.some(x=>s(x[0])&&s(x[1]))||d.imp.some(x=>!!s(x[0])!==!!s(x[1]))) o.push('③'); if(!s(d.chg)||!s(d.quote)) o.push('④');
  if(!s(d.wish)) o.push('⑤'); if(d.tips.filter(s).length<3) o.push('⑥');
  if(BP_T.ph.filter(Boolean).length<2||!BP_T.ph.every((x,i)=>!x||s(d.cap[i]))) o.push('⑦ 사진'); if(!(BP_T.agree[0]&&BP_T.agree[1])) o.push('동의'); return o; }

function bpTLoad(){ const U=S.ui; U.bpBusy='load'; U.bpErr='';
  return bpCall('teacherBpGet').then(r=>{ bpTUse(r); U.bpBusy=''; render(); }).catch(e=>{ U.bpBusy=''; U.bpErr=e.message; render(); }); }
function bpTUse(r){ const m=r.mine, d=bpEmpty();
  if(m&&m.d) Object.keys(d).forEach(k=>{ if(m.d[k]!=null) d[k]=Array.isArray(d[k])?d[k].map((v,i)=>Array.isArray(v)?[0,1].map(j=>((m.d[k]||[])[i]||[])[j]||''):((m.d[k]||[])[i]||'')):m.d[k]; });
  const im=r.img||{};
  BP_T={tid:S.ui.tAuth, tf:m&&m.rid==='TEST'?m.field:'', srv:r, rid:m?m.rid:((r.cls||[]).length===1?r.cls[0].rid:''), d, ph:[0,1,2].map(i=>(im.ph||[])[i]?{src:im.ph[i]}:null), tph:im.tph?{src:im.tph}:null, agree:m&&m.agree?m.agree.slice(0,2):[false,false], dirty:false};
  if(!m&&BP_T.rid) bpClsFill();
  if(S.bp) S.bp={...S.bp, me:m?{st:m.st,no:m.no||'',why:m.why||'',sel:m.sel||''}:null}; }
function bpClsFill(){ const c=bpCls(); if(!c) return; Object.assign(BP_T.d,{prog:c.prog||'',school:c.school||'',target:c.target||'',period:c.period||''}); }

/* ── 그리기 ── */
function bpCnt(k,lim){ const n=[...String(bpGetK(k))].length; return `<div class="bf-cnt${n>lim?' over':''}" id="bpc-${k.replace(/\./g,'-')}" aria-live="off"><span></span><span>${n} / ${lim}자</span></div>`; }
function bpIn(k,lab,lim,o){ o=o||{}; const id='bp-'+k.replace(/\./g,'-'), ro=o.ro?' readonly':'';
  return `<div class="bf-f"><label for="${id}">${lab}${o.req?'<span class="req" aria-hidden="true">*</span>':' <span class="opt">(선택)</span>'}</label>
   <input id="${id}" data-bpk="${k}" value="${esc(bpGetK(k))}" maxlength="${lim}"${o.ph?` placeholder="${esc(o.ph)}"`:''}${o.req?' aria-required="true"':''} autocomplete="off"${ro}>${o.cnt===false?'':bpCnt(k,lim)}</div>`; }
function bpTa(k,lab,lim,rows,o){ o=o||{}; const id='bp-'+k.replace(/\./g,'-'), ro=o.ro?' readonly':'';
  return `<div class="bf-f"><label for="${id}">${lab}<span class="req" aria-hidden="true">*</span></label>
   <textarea id="${id}" data-bpk="${k}" rows="${rows}" maxlength="${lim}"${o.ph?` placeholder="${esc(o.ph)}"`:''} aria-required="true"${ro}>${esc(bpGetK(k))}</textarea>${bpCnt(k,lim)}</div>`; }
function bpChecks(){ return `<ul class="bf-chk" id="bp-chk" aria-label="제출 요건">${bpMiss().map(([t,ok])=>`<li><span class="${ok?'y':'n'}">${ok?'충족':'부족'}</span>${t}</li>`).join('')}</ul>`; }
function viewTBp(){ const g=tGuard(); if(g) return g; const U=S.ui;
  if(!bpTOk()) return `<div class="stack"><div class="notice">지금은 우수사례 공모를 받지 않습니다.</div></div>`;
  if(BP_T&&BP_T.tid!==U.tAuth) BP_T=null;
  if(!BP_T){ if(!U.bpBusy&&!U.bpErr) setTimeout(bpTLoad,0);
    return `<div class="stack"><div class="bf-top"><div><h1>우수사례 공모</h1></div></div>${U.bpErr?`<div class="notice bad">${esc(U.bpErr)} <button class="btn sm" data-act="bpreload">다시 불러오기</button></div>`:'<div class="notice"><span class="spin" aria-hidden="true"></span> 불러오는 중…</div>'}</div>`; }
  const T=BP_T, c=T.srv.cfg, L=T.srv.lim, m=T.srv.mine, md=bpTMode(), ro=md==='ro', cl=bpCls(), me=T.srv.me||{}, busy=U.bpBusy;
  const st=m?BP_ST[m.st]:null, left=Math.ceil((new Date(String(c.due).replace(' ','T')+':00')-new Date())/864e5);
  const chips=`<div class="bf-st">${c.test?'<span class="bf-chip fix">시험 계정</span>':''}${st?`<span class="bf-chip ${st[1]}">${st[0]}${m.no&&m.st!=='draft'?' · '+esc(m.no):''}</span>`:'<span class="bf-chip">작성 전</span>'}${c.win==='open'?`<span class="bf-chip due">마감 ${bpDue(c)}${left>=0&&left<=14?' · D-'+left:''}</span>`:c.win==='fix'&&m&&m.st==='fix'?`<span class="bf-chip due">보완 마감 ${bpDt(c.fixDue)}</span>`:''}</div>`;
  const RS={pres:'우수사례 및 성과공유회 발표 사례로 선정되었습니다. 성과공유회(2027. 2. 13.) 발표 일정은 따로 안내드리겠습니다.',top:'우수사례로 선정되었습니다. 시상 내용은 따로 안내드리겠습니다.'};
  const res=c.result&&m&&m.st==='ok'?`<div class="bp-res ${m.sel==='pres'||m.sel==='top'?'on':''}" role="status"><b>결과 안내</b><p>${RS[m.sel]?`제출하신 「${esc((m.d||{}).title||'')}」이 ${RS[m.sel]}`:'우수사례 공모에 참여해 주셔서 감사합니다. 아쉽게도 이번에는 선정되지 않았습니다. 제출하신 사례는 성과분석 자료로 소중히 활용하겠습니다.'}</p></div>`:'';
  const msg=res?res:m&&m.st==='fix'?`<div class="notice bad" role="status"><b>보완 요청</b> ${esc(m.why||'')}<div class="small">고친 뒤 「다시 제출」을 눌러 주시기 바랍니다.${c.win!=='open'?` 보완 마감은 ${bpDt(c.fixDue)}입니다.`:''}</div></div>`
    :c.win==='before'?`<div class="notice">${bpDt(c.open)}부터 낼 수 있습니다.</div>`
    :ro?`<div class="notice">접수 기간(${bpDue(c)}까지)이 지나 고칠 수 없습니다.${m&&m.st!=='draft'?' 제출한 내용과 포스터는 그대로 볼 수 있습니다.':''}</div>`
    :m&&m.st==='ok'?'<div class="notice ok">센터에서 요건을 확인했습니다. 마감 전까지 고칠 수 있으며, 고치면 다시 제출해야 합니다.</div>'
    :m&&m.st==='sub'?`<div class="notice">제출했습니다. 마감(${bpDue(c)}) 전까지 고칠 수 있습니다.</div>`:'';
  if(!(T.srv.cls||[]).length) return `<div class="stack bf"><div class="bf-top"><div><h1>우수사례 공모</h1><p>${esc(c.title)}</p></div></div><div class="notice">${esc(c.year)}년 앵커늘봄 주강사로 확정된 학급이 있는 강사만 낼 수 있습니다. 운영한 학급이 보이지 않으면 문의해 주시기 바랍니다.</div></div>`;
  const clsSel=`<div class="bf-auto"><label for="bp-cls"><b>사례로 쓸 학급</b></label><select id="bp-cls"${ro?' disabled':''}><option value="">고르세요</option>${T.srv.cls.map(x=>`<option value="${esc(x.rid)}"${x.rid===T.rid?' selected':''}>${esc([x.school,x.cls,x.prog].filter(Boolean).join(' · '))} (${esc(x.sname)})</option>`).join('')}</select><span class="small muted">고르면 아래 칸이 배치 기록으로 채워집니다</span></div>`;
  const R={ro};
  const phCard=i=>{ const x=T.ph[i], id=`bp-ph${i}`; return `<div class="bf-pc${x?' has':''}"><div class="im"${x?` style="background-image:url('${bpCssUrl(x.src)}')"`:''}>${x?'':`<span>사진 ${i+1}${i<2?' (필수)':' (선택)'}</span>`}<span class="tag">${i+1}</span></div>
    <div class="bf-pcb">${ro?'':`<input type="file" id="${id}" data-bpph="${i}" accept="image/jpeg,image/png,image/heic,image/webp" class="sr-only"><label class="btn sm" for="${id}">${x?'바꾸기':'올리기'}<span class="sr-only"> 사진 ${i+1}</span></label>${x?`<button type="button" class="btn sm ghost" data-act="bpphdel" data-v="${i}">삭제<span class="sr-only"> 사진 ${i+1}</span></button>`:''}`}</div>
    <div class="cap"><label class="sr-only" for="bp-cap-${i}">사진 ${i+1} 설명</label><input id="bp-cap-${i}" data-bpk="cap.${i}" value="${esc(T.d.cap[i])}" maxlength="${L.cap}" placeholder="사진 설명 ${L.cap}자 이내…" autocomplete="off"${ro?' readonly':''}>${bpCnt('cap.'+i,L.cap)}</div></div>`; };
  const imp=[0,1,2].map(i=>`<b aria-hidden="true">${i+1}</b><input data-bpk="imp.${i}.0" id="bp-imp-${i}-0" value="${esc(T.d.imp[i][0])}" maxlength="${L.imp}" aria-label="${i+1}번 개선 전" placeholder="${i?'(선택) ':''}개선 전…" autocomplete="off"${ro?' readonly':''}><i aria-hidden="true">▶</i><input data-bpk="imp.${i}.1" id="bp-imp-${i}-1" value="${esc(T.d.imp[i][1])}" maxlength="${L.imp}" aria-label="${i+1}번 개선 후" placeholder="${i?'(선택) ':''}개선 후…" autocomplete="off"${ro?' readonly':''}>`).join('');
  const btns=ro?'':`<button type="button" class="btn" data-act="bpsave" ${busy?'disabled':''}>${busy==='save'?'<span class="spin" aria-hidden="true"></span> 저장 중…':'임시 저장'}</button><button type="button" class="btn pri" data-act="bpsub" ${busy?'disabled':''}>${busy==='sub'?'<span class="spin" aria-hidden="true"></span> 제출 중…':m&&m.st&&m.st!=='draft'?'다시 제출':'제출하기'}</button>`;
  setTimeout(bpPvScale,0);
  return `<div class="stack bf">
  <div class="bf-top"><div><h1>우수사례 공모</h1><p>${esc(c.title)} · 접수 ${bpDt(c.open)} ~ ${bpDue(c)}</p></div>${chips}</div>${msg}
  <div class="bf-g"><div class="bf-form">
  <section class="bf-sec" aria-labelledby="bps0"><h2 id="bps0">기본 정보</h2>${clsSel}
   <div class="bf-r2"><div class="bf-f"><label for="bp-nm">강사명</label><input id="bp-nm" value="${esc(me.name||'')}" readonly></div><div class="bf-f"><label for="bp-tel">연락처</label><input id="bp-tel" value="${esc(fmtPhone(me.phone||''))}" readonly></div></div>
   <div class="bf-r2">${bpIn('prog','프로그램명',L.prog,{req:1,cnt:false,...R})}${bpIn('school','운영 학교',L.school,{req:1,cnt:false,...R})}</div>
   <div class="bf-r2">${bpIn('target','운영 대상',L.target,{req:1,cnt:false,ph:'예: 초등 1~2학년 15명',...R})}${bpIn('period','운영 기간',L.period,{req:1,cnt:false,...R})}</div>
   <div class="bf-f"><span class="l">분야</span><div class="bf-fdv">${cl&&cl.rid==='TEST'?`<label class="sr-only" for="bp-tf">시험 분야</label><select id="bp-tf" class="bp-sel"${ro?' disabled':''}>${BP_FIELDS.map(f=>`<option${f===cl.field?' selected':''}>${esc(f)}</option>`).join('')}</select><span class="small muted">시험 학급은 분야를 고를 수 있습니다</span>`:cl&&cl.field?`<span class="bf-fd1" style="--fc:${BP_FC[cl.field]||'#5a6478'}">${esc(cl.field)}</span><span class="small muted">학급 프로그램 분야로 정해집니다</span>`:'<span class="small muted">학급을 고르면 정해집니다</span>'}</div></div>
   <div class="bf-me"><div class="av"${T.tph?` style="background-image:url('${bpCssUrl(T.tph.src)}')"`:''}>${T.tph?'':BP_PERSON}</div><div class="bf-f"><span class="l">강사 사진 <span class="opt">(선택)</span></span><span class="small muted">포스터에 실릴 상반신 사진입니다. 없으면 기본 그림이 들어갑니다.</span>
    ${ro?'':`<div class="bf-row"><input type="file" id="bp-tph" accept="image/jpeg,image/png,image/heic,image/webp" class="sr-only"><label class="btn sm" for="bp-tph">${T.tph?'바꾸기':'사진 올리기'}<span class="sr-only"> 강사 사진</span></label>${T.tph?'<button type="button" class="btn sm ghost" data-act="bptphdel">삭제<span class="sr-only"> 강사 사진</span></button>':''}</div>`}</div></div></section>
  <section class="bf-sec" aria-labelledby="bps1"><h2 id="bps1"><span class="no" aria-hidden="true">①</span>사례 제목과 한 줄 요약</h2><p class="hint">포스터 맨 위에 크게 실립니다.</p>
   ${bpIn('title','사례 제목',L.title,{req:1,ph:'예: 버려진 페트병, 우리 반 정원이 되다',...R})}${bpIn('sum','한 줄 요약',L.sum,{req:1,ph:'무엇을 어떻게 바꿔 어떤 수업이 되었는지 한 줄로…',...R})}
   <div class="bf-f"><span class="l" id="bp-kwl">키워드 3개 (각 ${L.kw}자 이내)<span class="req" aria-hidden="true">*</span></span><div class="bf-r3" role="group" aria-labelledby="bp-kwl">${[0,1,2].map(i=>`<input id="bp-kw-${i}" data-bpk="kw.${i}" value="${esc(T.d.kw[i])}" maxlength="${L.kw}" aria-label="키워드 ${i+1}" placeholder="키워드 ${i+1}…" autocomplete="off"${ro?' readonly':''}>`).join('')}</div></div></section>
  <section class="bf-sec" aria-labelledby="bps2"><h2 id="bps2"><span class="no" aria-hidden="true">②</span>이런 문제가 있었어요</h2>${bpTa('prob','문제 상황',L.prob,5,{ph:'학생 반응, 수업 진행, 교구 · 환경, 시간 운영 등 마주친 문제 상황…',...R})}</section>
  <section class="bf-sec" aria-labelledby="bps3"><h2 id="bps3"><span class="no" aria-hidden="true">③</span>이렇게 바꿨어요 <span class="lim">최대 3가지 · 각 ${L.imp}자</span></h2><p class="hint">수업 방법, 교구, 규칙, 시간 배분, 소통 방식 등 스스로 바꾼 점 (1가지 이상)</p>
   <div class="bf-imh" aria-hidden="true"><span></span><span>개선 전</span><span></span><span>개선 후</span></div><div class="bf-imp">${imp}</div></section>
  <section class="bf-sec" aria-labelledby="bps4"><h2 id="bps4"><span class="no" aria-hidden="true">④</span>이런 변화가 생겼어요</h2>
   ${bpTa('chg','학생 변화',L.chg,4,{ph:'관찰한 장면, 학생 말, 결과물, 참여율 등 근거와 함께…',...R})}${bpIn('quote','학생의 한마디',L.quote,{req:1,ph:'예: 집에서도 페트병 라벨을 떼서 버렸어요!',...R})}${bpIn('sch','학교 반응',L.sch,{ph:'담당 교사 · 돌봄실무사 반응…',...R})}</section>
  <section class="bf-sec" aria-labelledby="bps5"><h2 id="bps5"><span class="no" aria-hidden="true">⑤</span>앞으로 바라는 점</h2>${bpTa('wish','센터 · 학교에 바라는 지원이나 개선',L.wish,3,{ph:'수업 환경, 교구, 학교 협조 등…',...R})}</section>
  <section class="bf-sec" aria-labelledby="bps6"><h2 id="bps6"><span class="no" aria-hidden="true">⑥</span>다른 선생님께 드리는 TIP <span class="lim">3가지 · 각 ${L.tip}자</span></h2>${[0,1,2].map(i=>bpIn('tips.'+i,'TIP '+(i+1),L.tip,{req:1,ph:'바로 따라 할 수 있는 방법…',...R})).join('')}</section>
  <section class="bf-sec" aria-labelledby="bps7"><h2 id="bps7"><span class="no" aria-hidden="true">⑦</span>수업 사진 <span class="lim">2장 필수 · 최대 3장 · 설명 각 ${L.cap}자</span></h2><p class="hint">학생 얼굴이 보이지 않게 촬영하거나 모자이크 처리해 주시기 바랍니다. 사진은 자동으로 줄여 올립니다.</p><div class="bf-ph">${[0,1,2].map(phCard).join('')}</div></section>
  <section class="bf-sec" aria-labelledby="bps8"><h2 id="bps8">확인 및 동의</h2><div class="bf-ck">
   <label><input type="checkbox" data-bpag="0"${T.agree[0]?' checked':''}${ro?' disabled':''}>수업 사진은 학생 얼굴이 식별되지 않도록 처리했거나, 초상권 활용 동의를 받았습니다.</label>
   <label><input type="checkbox" data-bpag="1"${T.agree[1]?' checked':''}${ro?' disabled':''}>선정 시 제출 내용과 사진(강사 사진 포함)으로 포스터를 제작하여 성과공유회, 성과분석 보고서, 홍보물에 활용하는 것에 동의합니다.</label></div></section>
  </div>
  <aside class="bf-pv" aria-labelledby="bp-pvh"><h2 id="bp-pvh">포스터 미리보기</h2><div class="bf-pvb"><div class="bp-pvw" aria-hidden="true">${bpPoster(bpD(),bpImg(),true)}</div></div>
   <div class="bf-pvf">${bpChecks()}<button type="button" class="btn" data-act="bppdf" ${U.bpPdf?'disabled':''}>${U.bpPdf?'<span class="spin" aria-hidden="true"></span> PDF 만드는 중…':'포스터 PDF 다운로드'}</button></div></aside></div>
  ${ro?'':`<div class="bf-bar"><span class="small muted" id="bp-dirty" aria-live="polite">${T.dirty?'저장하지 않은 내용이 있습니다':m?`마지막 저장 ${esc(bpDt(m.at))}`:'아직 저장하지 않았습니다'}</span><div class="bf-row">${btns}</div></div>`}
  </div>`; }

/* 입력할 때는 화면 전체를 다시 그리지 않고 글자 수 · 미리보기 · 요건만 고침 */
let BP_PV_T = 0;
function bpPvRefresh(){ clearTimeout(BP_PV_T); BP_PV_T=setTimeout(()=>{ if(!BP_T) return; const w=document.querySelector('.bf .bp-pvw'); if(w){ w.innerHTML=bpPoster(bpD(),bpImg(),true); bpPvScale(); }
  const ck=document.getElementById('bp-chk'); if(ck) ck.outerHTML=bpChecks(); },160); }
function bpDirty(){ if(!BP_T) return; BP_T.dirty=true; const e=document.getElementById('bp-dirty'); if(e) e.textContent='저장하지 않은 내용이 있습니다'; }
document.addEventListener('input',e=>{ const t=e.target; if(!BP_T||!t||!t.dataset||t.dataset.bpk==null||t.readOnly) return; const k=t.dataset.bpk;
  bpSetK(k,t.value); const c=document.getElementById('bpc-'+k.replace(/\./g,'-'));
  if(c){ const n=[...t.value].length, lim=+t.getAttribute('maxlength')||0; c.lastElementChild.textContent=`${n} / ${lim}자`; c.classList.toggle('over',lim&&n>lim); }
  bpDirty(); bpPvRefresh(); });
/* 사진: 긴 쪽 1600px · JPEG로 줄여 보냄 */
function bpImgRead(file){ return new Promise((ok,no)=>{ if(String(file.type||'').toLowerCase().indexOf('image')!==0&&!/\.(jpe?g|png|heic|webp)$/i.test(file.name)) return no(new Error('사진(jpg · png)만 올릴 수 있습니다.'));
  const url=URL.createObjectURL(file), im=new Image();
  im.onload=()=>{ const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement('canvas'); c.width=Math.round(im.naturalWidth*k); c.height=Math.round(im.naturalHeight*k);
    const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg',0.85)); };
  im.onerror=()=>{ URL.revokeObjectURL(url); no(new Error('이 사진 형식은 열 수 없습니다. jpg · png로 올려 주시기 바랍니다.')); };
  im.src=url; }); }
document.addEventListener('change',e=>{ const t=e.target; if(!BP_T||!t) return;
  if(t.id==='bp-tf'){ BP_T.tf=t.value; bpDirty(); render(); return; }
  if(t.id==='bp-cls'){ const prev=BP_T.rid; BP_T.rid=t.value; if(t.value&&t.value!==prev) bpClsFill(); bpDirty(); render(); return; }
  if(t.dataset&&t.dataset.bpag!=null){ BP_T.agree[+t.dataset.bpag]=t.checked; bpDirty(); bpPvRefresh(); return; }
  const slot=t.dataset&&t.dataset.bpph!=null?+t.dataset.bpph:t.id==='bp-tph'?-1:null;
  if(slot!=null&&t.files&&t.files[0]){ const f=t.files[0]; S.ui.bpBusy='img'; render();
    bpImgRead(f).then(d=>{ const x={src:d,data:d}; if(slot<0) BP_T.tph=x; else BP_T.ph[slot]=x; S.ui.bpBusy=''; bpDirty(); render(); })
     .catch(err=>{ S.ui.bpBusy=''; render(); toast(err.message); }); }
});
window.addEventListener('beforeunload',e=>{ if(BP_T&&BP_T.dirty&&S&&S.ui&&S.ui.role==='teacher'){ e.preventDefault(); e.returnValue=''; } });

/* ── 동작 ── */
function bpPayload(submit){ const T=BP_T; return {rid:T.rid, field:T.rid==='TEST'?(T.tf||BP_FIELDS[0]):'', d:T.d, ph:T.ph.map(x=>x?(x.data?{data:x.data}:{keep:1}):null), tph:T.tph?(T.tph.data?{data:T.tph.data}:{keep:1}):null, agree:T.agree.slice(0,2), submit:!!submit}; }
function bpPut(submit){ const U=S.ui; U.bpBusy=submit?'sub':'save'; render();
  return bpCall('teacherBpPut',bpPayload(submit)).then(r=>{ BP_T.srv={...BP_T.srv,mine:r.mine,cfg:r.cfg}; const im=r.img||{};
      BP_T.ph=[0,1,2].map(i=>(im.ph||[])[i]?{src:im.ph[i]}:null); BP_T.tph=im.tph?{src:im.tph}:null; BP_T.dirty=false;
      if(S.bp) S.bp={...S.bp, me:{st:r.mine.st,no:r.mine.no||'',why:r.mine.why||'',sel:r.mine.sel||''}}; U.bpBusy=''; render();
      toast(submit?`제출했습니다 · 접수번호 ${r.mine.no}`:'임시 저장했습니다'); })
    .catch(e=>{ U.bpBusy=''; render(); toast(e.message); }); }
function bpTAct(a,el){ if(!BP_T&&a!=='bpreload') return null; const U=S.ui;
  switch(a){
    case 'bpreload': U.bpErr=''; BP_T=null; return true;
    case 'bpsave': { if(U.bpBusy) return false; if(!BP_T.rid){ toast('사례로 쓸 학급을 먼저 골라 주시기 바랍니다'); return false; }
      const m=BP_T.srv.mine; if(m&&(m.st==='sub'||m.st==='ok')&&!confirm('임시 저장하면 제출이 취소되고 「작성 중」으로 바뀝니다.\n마감 전에 다시 「제출하기」를 눌러야 접수됩니다. 계속할까요?')) return false;
      bpPut(false); return false; }
    case 'bpsub': { if(U.bpBusy) return false; if(!BP_T.rid){ toast('사례로 쓸 학급을 먼저 골라 주시기 바랍니다'); return false; }
      const miss=bpMissSec(); if(miss.length){ toast('제출 요건이 부족합니다: '+miss.join(' · ')); const s=document.getElementById('bp-chk'); if(s) s.scrollIntoView({block:'nearest',behavior:'smooth'}); return false; }
      const m=BP_T.srv.mine, c=BP_T.srv.cfg; if(!confirm(m&&m.st==='fix'?'보완한 내용으로 다시 제출할까요?':`제출할까요?\n마감(${bpDue(c)}) 전까지는 고쳐서 다시 낼 수 있습니다.`)) return false;
      bpPut(true); return false; }
    case 'bpphdel': { const i=+el.dataset.v; if(!confirm(`사진 ${i+1}을 삭제할까요?`)) return false; BP_T.ph[i]=null; bpDirty(); return true; }
    case 'bptphdel': if(!confirm('강사 사진을 삭제할까요? 포스터에는 기본 그림이 들어갑니다.')) return false; BP_T.tph=null; bpDirty(); return true;
    case 'bppdf': { if(U.bpPdf) return false; U.bpPdf=true; render(); const D=bpD();
      bpPdf(D,bpImg()).then(b=>{ U.bpPdf=false; render(); raSave(b,bpPdfName(D,(BP_T.srv.mine||{}).no)); toast('포스터 PDF를 내려받았습니다'); }).catch(e=>{ U.bpPdf=false; render(); toast(e.message||'PDF를 만들지 못했습니다'); }); return false; }
  }
  return null; }
