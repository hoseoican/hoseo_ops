/* ===== 기관 안내 · 확인 (상호 확인): 운영 대학이 단계를 마치면 기관(학교 · 학교밖 센터)에 문자 · 메일로 안내하고, 기관은 링크에서 「확인했습니다」를 누름.
   단계: fix 운영 확정 · place 강사 배치 · docs 강사 서류 발송. 안내 기록 contact.ms[단계] = {at, sig, sms, mail, n}, 기관 확인 contact.msAck[단계] = {at, sig}.
   sig = 안내한 내용 요약값. 운영 정보가 바뀌어 sig가 달라지면 「다시 안내 필요」 */
const MS_ST = [['fix','운영 확정'],['place','강사 배치'],['cnt','확정 인원'],['docs','강사 서류 발송']];
const msName = st => (MS_ST.find(x=>x[0]===st)||[])[1]||'';
const msOf = (sch,st) => (((S.contacts||{})[sch]||{}).ms||{})[st]||null;
const msAckOf = (sch,st) => (((S.contacts||{})[sch]||{}).msAck||{})[st]||null;
const msHash = s => { let h=5381; for(let i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))>>>0; return h.toString(36); };
const msLive = rs => (rs||[]).filter(r=>r.status!=='cancel');
function msSig(st,rs){ if(st==='docs') return ''; if(st==='cnt') return msHash(msLive(rs).map(r=>r.id).sort().join(';')); const L=msLive(rs).slice().sort((a,b)=>String(a.id).localeCompare(String(b.id)));
  return msHash(L.map(r=>[r.id,r.prog,r.start,r.end,(r.days||[]).join(''),r.ts,r.te].concat(st==='place'?[r.inst||'',r.asstPend?'':(r.asst||'')]:[]).join('|')).join(';')); }
const MS_FIX = ['fixed','recruit','final'];
/* 단계별 안내 대상 기관: 기관의 모든 학급이 그 단계를 마쳤을 때 */
function msList(st){ const by={}; myRows().filter(r=>r.status!=='cancel').forEach(r=>(by[r.school]=by[r.school]||[]).push(r));
  const out=[]; Object.keys(by).sort((a,b)=>a.localeCompare(b,'ko')).forEach(s=>{ const rs=by[s];
    if((st==='fix'||st==='cnt')&&rs.every(r=>MS_FIX.includes(r.status))) out.push({school:s,rows:rs});
    if(st==='place'&&rs.every(r=>r.status==='final'&&r.inst&&!r.schPend)) out.push({school:s,rows:rs});
    if(st==='docs'){ const d=((S.docsSent||{})[curBiz()]||{})[s]||((S.contacts||{})[s]||{}).docsSent, m=msOf(s,'docs'); if(d||m) out.push({school:s,rows:rs,docs:d||{date:m.date||m.sig,count:m.count||''}}); } });
  return out; }
function msState(x,st){ const m=msOf(x.school,st); if(!m) return 'due';
  const sg=st==='docs'?String((x.docs||{}).date||m.sig):msSig(st,x.rows); if(m.sig!==sg) return 'chg';
  if(st==='cnt') return msLive(x.rows).every(cntDone)?'ok':'wait';
  const a=msAckOf(x.school,st); return a&&a.sig===m.sig?'ok':'wait'; }
const MS_STL = {due:['안내 전','lv-crit'],chg:['다시 안내 필요','lv-crit'],wait:['확인 대기','lv-warn'],ok:['확인함','lv-ok']};
const msDaysSince = iso => { const t=Date.parse(iso||''); return isNaN(t)?0:Math.max(0,Math.floor((Date.now()-t)/864e5)); };
/* 문구: S.ops.ms[단계] = {sms, subj, mail}. 기본 문구에는 접속 링크와 확인 요청이 꼭 들어감 */
const MS_DEF = {
  fix:{sms:'[충남 1권역 앵커늘봄] {기관} {담당자} 담당자님, 안녕하세요.\n{시즌} 앵커늘봄 프로그램 운영이 확정되었습니다.\n\n{수업목록}\n\n아래 링크에서 확정 내용을 보고 「확인했습니다」를 눌러 주세요.\n{접속링크}\n\n강사 배치가 끝나면 다시 안내드립니다. 강사 배치 이후에는 일정 변경이 어려울 수 있으니, 바꿔야 할 일정이 있으면 지금 알려 주세요.\n문의. {담당자} {직위} {연락처}',
    subj:'[충남 1권역 앵커늘봄] {시즌} 운영 확정 안내 ({기관})',
    mail:'{기관} {담당자} 담당자님, 안녕하세요.\n{시즌} 앵커늘봄 프로그램 운영이 아래와 같이 확정되었습니다.\n\n{수업목록}\n\n아래 링크에서 확정 내용을 보고 「확인했습니다」를 눌러 주세요.\n{접속링크}\n\n강사 배치가 끝나면 다시 안내드립니다. 강사 배치 이후에는 일정 변경이 어려울 수 있으니, 바꿔야 할 일정이 있으면 지금 알려 주세요.\n기관에서 하실 일: {요청업무}\n\n문의. {담당자} {직위} {연락처}'},
  place:{sms:'[충남 1권역 앵커늘봄] {기관} {담당자} 담당자님, 안녕하세요.\n{시즌} 앵커늘봄 프로그램 강사 배치가 완료되었습니다.\n\n{강사목록}\n\n강사 배치 이후에는 일정 변경이 어려울 수 있습니다. 강사 서류는 모이는 대로 메일로 보내 드리겠습니다.\n아래 링크에서 배치 내용을 보고 「확인했습니다」를 눌러 주세요.\n{접속링크}\n문의. {담당자} {직위} {연락처}',
    subj:'[충남 1권역 앵커늘봄] {시즌} 강사 배치 완료 안내 ({기관})',
    mail:'{기관} {담당자} 담당자님, 안녕하세요.\n{시즌} 앵커늘봄 프로그램 강사 배치가 완료되어 안내드립니다.\n\n{강사목록}\n\n강사 배치 이후에는 일정 변경이 어려울 수 있습니다. 강사 서류는 모이는 대로 메일로 보내 드리겠습니다.\n아래 링크에서 배치 내용을 보고 「확인했습니다」를 눌러 주세요.\n{접속링크}\n\n문의. {담당자} {직위} {연락처}'},
  cnt:{sms:'[충남 1권역 앵커늘봄] {기관} {담당자} 담당자님, 안녕하세요.\n{시즌} 앵커늘봄 프로그램 운영을 앞두고 확정 인원 확인을 부탁드립니다.\n\n{수업목록}\n\n아래 링크에서 수업별 확정 인원을 학년별로 입력해 주세요. 인원 증빙과 교구재 준비 수량에 씁니다.\n{접속링크}\n문의. {담당자} {직위} {연락처}',
    subj:'[충남 1권역 앵커늘봄] {시즌} 확정 인원 입력 요청 ({기관})',
    mail:'{기관} {담당자} 담당자님, 안녕하세요.\n{시즌} 앵커늘봄 프로그램 운영을 앞두고 확정 인원 확인을 부탁드립니다.\n\n{수업목록}\n\n처음에 입력하신 예상 인원이 아니라, 운영 직전 확정된 학생 수를 학년별로 입력해 주세요. 인원 증빙과 교구재 준비 수량에 씁니다.\n아래 링크에서 입력해 주세요.\n{접속링크}\n\n문의. {담당자} {직위} {연락처}'},
  docs:{sms:'[충남 1권역 앵커늘봄] {기관} {담당자} 담당자님, 안녕하세요.\n{기관}에 배치된 강사 {강사수}명의 강사 서류를 {발송일} 메일({받는메일})로 보내 드렸습니다.\n메일 내용을 참고하여 요청드린 업무({요청업무})를 확인해 주세요.\n아래 링크에서 「확인했습니다」를 눌러 주세요.\n{접속링크}\n문의. {담당자} {직위} {연락처}',
    subj:'[충남 1권역 앵커늘봄] {시즌} 강사 서류 발송 안내 ({기관})',
    mail:'{기관} {담당자} 담당자님, 안녕하세요.\n{기관}에 배치된 강사 {강사수}명의 강사 서류를 {발송일} 메일로 보내 드렸습니다.\n메일 내용을 참고하여 요청드린 업무({요청업무})를 확인해 주세요.\n아래 링크에서 「확인했습니다」를 눌러 주세요.\n{접속링크}\n\n문의. {담당자} {직위} {연락처}'} };
const MS_KEYS = ['기관','담당자','시즌','수업목록','강사목록','강사수','발송일','받는메일','요청업무','접속링크','운영대학','운영연락처'];
const msTpl = (st,k) => { const o=(((S.ops||{}).ms)||{})[st]||{}; return String(o[k]!=null&&String(o[k]).trim()?o[k]:MS_DEF[st][k]); };
function msVals(x,st){ const sch=x.school, c=S.contacts[sch]||{}, rs=msLive(x.rows), out=rs.some(isOut), o=rs[0]?orgOfRow(rs[0]):'', hs=!o||o==='미지정'||/호서/.test(o), oc=ORG_CONTACTS[o]||{};
  const cls=rs.map(r=>`- ${clsName(r)} · ${(prog(r.prog)||{}).name||''}\n  ${md(r.start)}~${md(r.end)} · ${daysTxt(r.days)} ${r.ts!=null?hm(r.ts)+'~'+hm(r.te):''}`).join('\n');
  const ids=new Set(); const ins=rs.map(r=>{ const t=S.instructors.find(y=>y.id===r.inst), a=r.asstPend?null:S.instructors.find(y=>y.id===r.asst); [t,a].forEach(y=>y&&ids.add(y.id));
    const nm=y=>`${y.name} ${fmtPhone(mobileOf(y.phone)||y.phone||'')}`.trim(); return `- ${clsName(r)} · ${(prog(r.prog)||{}).name||''} : ${t?nm(t):'미배정'}${a?` / 보조 ${nm(a)}`:''}`; }).join('\n');
  const d=x.docs||{}, dd=String(d.date||'').split('-');
  return {기관:shortSch(sch),학교:shortSch(sch),담당자:c.name||'',시즌:season().name,수업목록:cls,강사목록:ins,강사수:d.count||ids.size||'',발송일:dd.length===3?`${+dd[1]}/${+dd[2]}`:String(d.date||''),받는메일:c.email||'',
    요청업무:out?'성범죄 · 아동학대 경력 조회':'강사 계약서 작성, 성범죄 · 아동학대 경력 조회, 강사료 지급 준비',접속링크:schoolLinkOf(sch)||'',
    운영대학:curBiz()!=='anchor'?`호서대학교 ${bizOf(curBiz()).center||''} ${sendWho()}`.replace(/\s+/g,' ').trim():hs?`호서대 ${sendWho()}`.trim():(orgShort(o)||o),운영연락처:curBiz()!=='anchor'||hs?(S.ops.phone||''):(oc.phone||'')}; }
function msFill(tpl,x,st){ const v=msVals(x,st), t0=v.접속링크?String(tpl||''):String(tpl||'').replace(/^[ \t]*\{접속링크\}[ \t]*\n?/m,'');
  const out=t0.replace(/\{([^{}\s]+)\}/g,(all,k)=>k in v?v[k]:all);
  return bizWords(askFix(out.split('\n').map(l=>l.replace(/\s+$/,'')).join('\n').replace(/\n{3,}/g,'\n\n').trim(),askRowsP(msLive(x.rows)))); }
/* 안내 기록 (서버 모드에서는 App이 서버 기록으로 바꿈) */
let msMark = (st,list,how) => { const at=now(), iso=new Date().toISOString(); (list||[]).forEach(x=>{ const c=S.contacts[x.school]=S.contacts[x.school]||{}; c.ms=c.ms||{}; const p=c.ms[st]||{}, same=p.sig===x.sig;
  c.ms[st]={at,ts:iso,sig:x.sig,n:same?(p.n||1)+1:1,sms:how!=='mail'?at:same?p.sms||'':'',mail:how!=='sms'?at:same?p.mail||'':'',...(x.date?{date:x.date}:{})}; }); save(); render(); return Promise.resolve(); };
const msSigOf = (x,st) => st==='docs'?String((x.docs||{}).date||''):msSig(st,x.rows);
const msHow = () => S.ui.msHow||'sms';
const msOn = (x,st) => { const v=((S.ui.msSel||{})[st]||{})[x.school]; if(v!=null) return v; const h=msHow(), c=S.contacts[x.school]||{}; if((h==='sms'&&!pdMobile(c))||(h==='mail'&&!c.email)||(h==='both'&&!pdMobile(c)&&!c.email)) return false; const s=msState(x,st); return ['due','chg'].includes(s)||(S.ui.msF==='wait'&&s==='wait'); };
function msCounts(st){ const L=msList(st), n={all:L.length,due:0,chg:0,wait:0,ok:0}; L.forEach(x=>n[msState(x,st)]++); return n; }
/* 재안내(확인 대기 기관): 단계마다 같은 틀, S.ops.msRe = {sms, subj, mail} */
const MS_RE_DEF = {sms:'[충남 1권역 앵커늘봄] {기관} {담당자} 담당자님, 안녕하세요.\n{안내일} 보내 드린 「{단계}」 안내를 아직 {확인}하지 않으셨습니다.\n\n아래 링크에서 내용을 보고 「{버튼}」을 눌러 주세요.\n{접속링크}\n문의. {담당자} {직위} {연락처}',
  subj:'[충남 1권역 앵커늘봄] {단계} 안내 {확인} 요청 ({기관})',
  mail:'{기관} {담당자} 담당자님, 안녕하세요.\n{안내일} 보내 드린 「{단계}」 안내를 아직 {확인}하지 않으셨습니다.\n\n아래 링크에서 내용을 보고 「{버튼}」을 눌러 주세요.\n{접속링크}\n\n문의. {담당자} {직위} {연락처}'};
const MS_RE_KEYS = ['기관','담당자','단계','안내일','확인','버튼','접속링크','운영대학','운영연락처'];
const msReTpl = k => { const o=((S.ops||{}).msRe)||{}; return String(o[k]!=null&&String(o[k]).trim()?o[k]:MS_RE_DEF[k]); };
function msReFill(tpl,x,st){ const m=msOf(x.school,st)||{}, v={...msVals(x,st),단계:msName(st),안내일:sdMd(m.sms||m.mail||m.at)||'지난번',확인:st==='cnt'?'입력':'확인',버튼:st==='cnt'?'확정 인원 입력하기':'확인했습니다'};
  const t0=v.접속링크?String(tpl||''):String(tpl||'').replace(/^[ \t]*\{접속링크\}[ \t]*\n?/m,'');
  return bizWords(askFix(t0.replace(/\{([^{}\s]+)\}/g,(all,k)=>k in v?v[k]:all).split('\n').map(l=>l.replace(/\s+$/,'')).join('\n').replace(/\n{3,}/g,'\n\n').trim(),askRowsP(msLive(x.rows)))); }
const msReJobs = (L,st) => L.map(x=>{ const c=S.contacts[x.school]||{}; return {school:x.school,key:`msre:${st}:${x.school}`,name:`${shortSch(x.school)} ${c.name||''}`.trim(),phone:pdMobile(c),title:`${msName(st)} 재안내`,body:msReFill(msReTpl('sms'),x,st)}; });
function msPanel(st){ if(st==='cnt'&&S.ui.msCntV==='cls') return `<div class="panel stack msp" style="gap:12px"><div class="row" style="gap:8px;align-items:center"><h3>확정 인원</h3>${qt(['학교가 기관 화면에서 낸 확정 인원을 학급마다 운영 시트와 나란히 봅니다','시트와 다르면 학교 제출 인원을 시트에 바로 씁니다','시트 쪽이 맞으면 운영 시트 대조에서 처리합니다'])}</div><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">${cntSeg()}${cntHead()}</div>${cntClsPanel()}</div>`;
  const u=S.ui, L0=msList(st), h=msHow(), f=u.msF||'all', re=f==='wait', n=msCounts(st), q=String(u.msQ||'').replace(/\s/g,'');
  const ed=re?u.msReEdit===st:u.msEdit===st, D=re?(u.msReDraft||{}):(u.msDraft||{});
  const L=L0.filter(x=>{ const s=msState(x,st); return (f==='all'||(f==='due'?['due','chg'].includes(s):s===f))&&(!q||(x.school+((S.contacts[x.school]||{}).name||'')).replace(/\s/g,'').includes(q)); });
  const P=L0.filter(x=>msOn(x,st)&&(!re||msState(x,st)==='wait'));
  const tv=k=>D[k]!=null?D[k]:(re?msReTpl(k):msTpl(st,k)), kk=h==='mail'?'mail':'sms', x0=P[0]||L[0]||L0[0];
  const pv=x0?(re?msReFill(tv(kk),x0,st):(h==='mail'&&st==='place'?resultMailOf(x0.school).body:msFill(tv(kk),x0,st))):'', nb=pv?smsBytes(pv):0;
  const sum=x=>st==='docs'?`강사 ${esc(String((x.docs||{}).count||''))}명 서류 · ${esc(msVals(x,st).발송일)} 메일 발송`:msLive(x.rows).slice(0,2).map(r=>`${esc(clsName(r))} · ${esc((prog(r.prog)||{}).name||'')}${st==='place'&&r.inst?` · <b>${esc(instName(r.inst))}</b>`:` · ${esc(daysTxt(r.days))} ${r.ts!=null?hm(r.ts):''}`}`).join('<br>')+(x.rows.length>2?`<br><span class="muted">외 ${x.rows.length-2}학급</span>`:'');
  const sent=x=>{ const m=msOf(x.school,st); if(!m) return '<span class="muted">-</span>'; return [m.sms?`문자 ${esc(String(m.sms).slice(5,16))}`:'',m.mail?`메일 ${esc(String(m.mail).slice(5,16))}`:''].filter(Boolean).join('<br>')+(m.n>1?` <span class="muted">(${m.n}회)</span>`:''); };
  const ack=x=>{ const s=msState(x,st), a=msAckOf(x.school,st), m=msOf(x.school,st);
    if(st==='cnt'){ const LL=msLive(x.rows), d=LL.filter(cntDone); const ub=d.length?`<div><button class="lnk small" data-act="cntundo" data-s="${esc(x.school)}">입력 되돌리기</button></div>`:''; if(s==='ok') return `<span class="lv-ok">입력 완료</span><div class="small muted">${LL.map(r=>`${esc(clsName(r))} ${esc(String(r.sc.count||''))}명`).join(' · ')}</div>${ub}`; if(s==='wait') return `<span class="lv-warn">입력 ${d.length}/${LL.length} · ${msDaysSince(m.ts)+1}일째</span>${ub}`; }
    if(s==='ok') return `<span class="lv-ok">확인 ${esc(String(a.at).slice(5,16))}</span>`;
    if(s==='wait') return `<span class="lv-warn">확인 대기 · ${msDaysSince(m.ts)+1}일째</span>`;
    return `<span class="${MS_STL[s][1]}">${MS_STL[s][0]}</span>${s==='chg'?'<div class="small muted">안내 뒤 운영 정보가 바뀜</div>':''}`; };
  const hint=st==='cnt'?'운영이 확정된 기관 · 운영 직전 확정 인원(학년별) 입력 요청':st==='fix'?'모든 학급의 운영이 확정된 기관':st==='place'?'모든 학급의 강사 배치가 끝나고 기관 화면에 공개된 기관':'강사서류에서 서류 메일을 「발송 완료」 처리한 기관';
  const how=ntHow([['sms','문자'],['mail','메일'],['both','둘 다']],h,'mshow');
  const word=h==='sms'?'문자':h==='mail'?'메일':'문자 · 메일';
  const bar=re?ntBar(how,ntEditBtn('msreedit',ed,'재안내 문구 수정',`data-v="${st}"`),h!=='mail'?`<button class="btn sm" data-act="msrexls" data-v="${st}" ${P.length?'':'disabled'}>재안내 문자 엑셀 (${P.length}곳)</button>`:'',`<button class="btn sm pri" data-act="msresend" data-v="${st}" ${P.length?'':'disabled'}>선택 ${P.length}곳 재안내 ${word} 보내기</button>`)
    :ntBar(how,ntEditBtn('msedit',ed,'문구 수정',`data-v="${st}"`),h!=='mail'?`<button class="btn sm" data-act="msxls" data-v="${st}" ${P.length?'':'disabled'}>문자 엑셀 (${P.length}곳)</button>`:'',`<button class="btn sm pri" data-act="mssend" data-v="${st}" ${P.length?'':'disabled'}>선택 ${P.length}곳 ${word} 보내기</button>`);
  const editor=!ed?'':`<div class="row between"><b>${re?`${esc(msName(st))} 재안내 문구`:`${esc(msName(st))} 안내 문구`}</b><button class="btn sm" data-act="${re?'msreedit':'msedit'}" data-v="${st}">닫기</button></div>
    <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px"><div class="stack" style="gap:8px">
     <label class="small"><b>문자 문구</b></label><textarea class="${re?'msretpl':'mstpl'}" data-k="sms" rows="9" style="width:100%;font-family:inherit">${esc(tv('sms'))}</textarea>
     ${!re&&st==='place'?`<div class="small">메일은 배치 결과표(엑셀) · 계획안을 첨부해 보냅니다. <button class="btn sm" data-act="rmtpl">메일 문구 수정</button></div>`:`<label class="small"><b>메일 제목</b></label><input class="${re?'msretpl':'mstpl'}" data-k="subj" value="${esc(tv('subj'))}">
     <label class="small"><b>메일 본문</b></label><textarea class="${re?'msretpl':'mstpl'}" data-k="mail" rows="8" style="width:100%;font-family:inherit">${esc(tv('mail'))}</textarea>`}
     <div class="small">${(re?MS_RE_KEYS:MS_KEYS).map(t=>`<span class="chip">{${t}}</span>`).join(' ')}</div>
     <div class="row" style="gap:6px"><button class="btn sm pri" data-act="${re?'msresave':'mssave'}" data-v="${st}">저장</button><button class="btn sm" data-act="${re?'msrecancel':'mscancel'}">취소</button><button class="btn sm" data-act="${re?'msredef':'msdef'}" data-v="${st}">기본 문구로 되돌리기</button></div></div>
    <div class="stack" style="gap:6px"><div class="small"><b>미리보기</b> <span class="muted">${x0?esc(shortSch(x0.school)):''} · ${h==='mail'?'메일':`${nb}바이트 · ${smsKind(nb)}`}</span></div>${h==='mail'?`<div class="small"><b>제목</b> ${esc(x0?(re?msReFill(tv('subj'),x0,st):st==='place'?resultMailOf(x0.school).subject:msFill(tv('subj'),x0,st)):'')}</div>`:''}<pre style="white-space:pre-wrap;background:var(--sunk);border-radius:8px;padding:10px;margin:0;font-family:inherit;font-size:13px;min-height:160px">${esc(pv||'미리 볼 기관이 없습니다')}</pre></div></div>`;
  const chips=ntChip('msf','data-v="all"',f==='all','전체',n.all)+ntChip('msf','data-v="due"',f==='due','안내 전',n.due+n.chg)+ntChip('msf','data-v="wait"',f==='wait','확인 대기',n.wait)+ntChip('msf','data-v="ok"',f==='ok','확인함',n.ok);
  const sel=ntSel(P.length,'곳',`<button class="lnk" data-act="mssel" data-v="un">${re?'확인 대기 모두':'안내할 곳만'}</button><button class="lnk" data-act="mssel" data-v="all">모두</button><button class="lnk" data-act="mssel" data-v="none">해제</button>`);
  return `<div class="panel stack msp" style="gap:10px">
   <div class="row" style="gap:8px;align-items:center"><h3>${esc(msName(st))} 안내</h3>${qt([hint,'안내 문구에 기관 접속 링크와 확인 요청이 들어갑니다','기관이 링크에서 「확인했습니다」를 누르면 「확인함」으로 바뀝니다','「확인 대기」를 고르면 재안내를 보낼 수 있습니다'])}</div>
   ${st==='cnt'?`<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">${cntSeg()}</div>`:''}
   ${st==='docs'&&!(S.docsSent||{})[curBiz()]?`<div class="notice small" style="margin:0">강사서류 화면을 한 번 열면 서류 메일 발송 현황을 불러옵니다. <button class="lnk" data-act="msdocs">강사서류 열기</button></div>`:''}
   ${bar}${ntEd(editor)}
   ${ntFl(chips,ntQ('ms-q',u.msQ,'기관 찾기'),sel)}
   ${L.length?`<div class="tw" style="max-height:420px;overflow:auto"><table class="noenh"><thead><tr><th style="width:30px"><input type="checkbox" data-act="msall" data-st="${st}" ${L.length&&L.every(x=>msOn(x,st))?'checked':''} aria-label="보이는 기관 모두 선택" title="보이는 기관 모두 선택 · 해제"></th><th>기관</th><th>담당자</th><th>안내 내용</th><th>안내</th><th>기관 확인</th></tr></thead><tbody>${L.map(x=>{ const c=S.contacts[x.school]||{}, on=msOn(x,st);
     return `<tr class="${on?'':'muted'}"><td><input type="checkbox" data-act="msone" data-st="${st}" data-v="${esc(x.school)}" ${on?'checked':''} aria-label="${esc(x.school)} 선택"></td><td class="nowrap"><b>${esc(shortSch(x.school))}</b><div class="small muted">${msLive(x.rows).length}학급</div></td>
      <td class="small">${esc(c.name||'')}<div class="mono ${h!=='mail'&&!pdMobile(c)?'lv-crit':'muted'}">${esc(fmtPhone(pdMobile(c))||'휴대폰 없음')}</div><div class="${h!=='sms'&&!c.email?'lv-crit':'muted'}">${esc(c.email||'메일 없음')}</div></td>
      <td class="small">${sum(x)}</td><td class="small nowrap">${sent(x)}</td><td class="small">${ack(x)}</td></tr>`; }).join('')}</tbody></table></div>`
    :`<div class="muted small">${L0.length?'이 조건에 맞는 기관이 없습니다.':st==='fix'?'아직 모든 학급의 운영이 확정된 기관이 없습니다.':st==='place'?'아직 모든 학급의 강사 배치가 끝나고 기관 화면에 공개된 기관이 없습니다.':'아직 서류 메일을 보낸 기관이 없습니다.'}</div>`}
   ${st==='cnt'?cntUndoDlg():''}
  </div>`; }
function msSmsJobs(L,st){ return L.map(x=>{ const c=S.contacts[x.school]||{}; return {school:x.school,key:`ms:${st}:${x.school}`,name:`${shortSch(x.school)} ${c.name||''}`.trim(),phone:pdMobile(c),title:`${msName(st)} 안내`,body:msFill(msTpl(st,'sms'),x,st)}; }); }
const msMarkOne = (st,sch,how) => { const x=msList(st).find(y=>y.school===sch); if(x) msMark(st,[{school:sch,sig:msSigOf(x,st),date:st==='docs'?String((x.docs||{}).date||''):''}],how); };
async function msXlsx(L,st,re){ const J0=(re?msReJobs(L,st):msSmsJobs(L,st)).filter(j=>/^01\d{8,9}$/.test(digits(j.phone||''))); if(!J0.length){ toast('휴대폰 번호가 있는 곳이 없습니다'); return; } const J=await smsInstGate(J0,'문자 엑셀'); if(!J||!J.length) return; if(J.length<L.length) toast(`휴대폰 번호가 없는 ${L.length-J.length}곳은 빠집니다`);
  await orgNotesLoad(true); const msg={set textContent(v){ toast(v); }}, base=`${season().name} ${msName(st)} ${re?'재안내':'안내'} 문자`; let ok=false;
  if(smsForm()) ok=await sfDown(smsForm(),J.map(j=>({phone:digits(j.phone),name:j.name,body:j.body})),`${base}_${myOrgS()} 양식 (${J.length}곳)`,msg);
  else { const aoa=[['연락처','받는 사람','문자 내용','바이트','구분']].concat(J.map(j=>{ const b=smsBytes(j.body); return [digits(j.phone),j.name,j.body,b,smsKind(b)]; }));
    const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=[14,20,80,8,12].map(w=>({wch:w})); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'문자 발송'); let t=''; await saveXlsx(wb,`${base} (${J.length}곳).xlsx`,{set textContent(v){ t=v; toast(v); }}); ok=!/못했|취소|쓸 수 없/.test(t); }
  if(ok&&!re){ const keys=new Set(J.map(j=>j.key)); msMark(st,L.filter(x=>keys.has(`ms:${st}:${x.school}`)).map(x=>({school:x.school,sig:msSigOf(x,st),date:st==='docs'?String((x.docs||{}).date||''):''})),'sms'); } }
function msMailSend(L,st){ const ok=L.filter(x=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String((S.contacts[x.school]||{}).email||'').trim())); if(!ok.length){ toast('메일 주소가 있는 기관이 없습니다'); return; }
  if(st==='place'){ (async()=>{ for(const x of ok){ const r=await resultSend(x.school); if(r===true) msMarkOne(st,x.school,'mail'); } })(); }
  else mbEnqueue(ok.map(x=>{ const c=S.contacts[x.school]||{}; return {kind:'ms-'+st,label:`${msName(st)} 안내 · ${shortSch(x.school)}`,school:x.school,to:String(c.email).trim(),toName:c.name||'',subject:msFill(msTpl(st,'subj'),x,st).replace(/\s+/g,' '),body:msFill(msTpl(st,'mail'),x,st),
    done:()=>{ msMarkOne(st,x.school,'mail'); toast(`${shortSch(x.school)} ${msName(st)} 안내 메일을 보내고 기록했습니다`); }}; }));
  if(ok.length<L.length) toast(`메일 주소가 없는 ${L.length-ok.length}곳은 건너뜁니다`); }
function msAct(a,el){ const U=S.ui, st=U.msTab||'fix';
  switch(a){
    case 'mstab': U.msTab=el.dataset.v; U.msF='all'; U.msEdit=''; U.msDraft=null; return true;
    case 'msf': U.msF=el.dataset.v; U.msSel={}; U.msEdit=''; U.msReEdit=''; return true;
    case 'mshow': U.msHow=el.dataset.v; U.msSel={}; return true;
    case 'msone': { const s0=el.dataset.st; U.msSel={...(U.msSel||{}),[s0]:{...((U.msSel||{})[s0]||{}),[el.dataset.v]:el.checked}}; return true; }
    case 'msall': { const s0=el.dataset.st, f=U.msF||'all', on=el.checked, M={...((U.msSel||{})[s0]||{})}; msList(s0).filter(x=>{ const s=msState(x,s0); return f==='all'||(f==='due'?['due','chg'].includes(s):s===f); }).forEach(x=>{ M[x.school]=on; }); U.msSel={...(U.msSel||{}),[s0]:M}; return true; }
    case 'mssel': { const v=el.dataset.v, M={}; U.msSel={...(U.msSel||{}),[st]:{}}; msList(st).forEach(x=>{ M[x.school]=v==='all'?true:v==='none'?false:msOn(x,st); }); U.msSel[st]=M; return true; }
    case 'msedit': if(U.msEdit===el.dataset.v){ U.msEdit=''; U.msDraft=null; } else { const s0=el.dataset.v; U.msEdit=s0; U.msDraft={sms:msTpl(s0,'sms'),subj:msTpl(s0,'subj'),mail:msTpl(s0,'mail')}; } return true;
    case 'mscancel': U.msEdit=''; U.msDraft=null; toast('문구 수정을 취소했습니다'); return true;
    case 'msdef': U.msDraft={...MS_DEF[el.dataset.v]}; toast('기본 문구를 불러왔습니다. 「저장」을 눌러야 반영됩니다'); return true;
    case 'mssave': { const s0=el.dataset.v, D=U.msDraft||{}; if(!String(D.sms||'').trim()||(s0!=='place'&&!String(D.mail||'').trim())){ toast('문구를 입력해 주세요'); return false; } if(!/\{접속링크\}/.test(D.sms)||(s0!=='place'&&!/\{접속링크\}/.test(D.mail))){ toast('문자 · 메일 문구에 {접속링크}를 넣어 주세요. 기관이 링크에서 확인을 눌러야 합니다'); return false; }
      S.ops={...S.ops,ms:{...((S.ops||{}).ms||{}),[s0]:{sms:D.sms,subj:D.subj,mail:D.mail,at:now()}}}; U.msEdit=''; U.msDraft=null; save(); toast(`${msName(s0)} 안내 문구를 저장했습니다`); return true; }
    case 'msxls': msXlsx(msList(el.dataset.v).filter(x=>msOn(x,el.dataset.v)),el.dataset.v); return false;
    case 'msdocs': S.ui.view='docs'; if(typeof goView==='function') goView('docs'); return true;
    case 'schrow': { const id=el.dataset.id, r=S.rows.find(x=>x.id===id); if(!r) return false; const O=S.ui.schOpen=S.ui.schOpen||{}, cur=O[id]!=null?O[id]:schNeedOpen(r); O[id]=!cur; if(cur) setTimeout(()=>{ const b=document.querySelector(`[data-act="schrow"][data-id="${id}"]`); if(b) b.closest('tr').scrollIntoView({block:'center'}); },0); return true; }
    case 'costfold': S.ui.costOpen=false; setTimeout(()=>{ const d=document.getElementById('costcard'); if(d) d.scrollIntoView({block:'center'}); },0); return true;
    case 'schfull': S.ui.schFull=el.dataset.v==='1'; window.scrollTo(0,0); return true;
    case 'schtab': S.ui.schTab=el.dataset.v; S.ui.schSelM=false; if(typeof sbSet==='function') sbSet(false,true); window.scrollTo(0,0); return true;
    case 'schglall': S.ui.schGlAll=!S.ui.schGlAll; return true;
    case 'schgo': S.ui.schTab='cls'; S.ui.schSel=el.dataset.id; S.ui.schSelM=true; S.ui.scTab='info'; S.ui.scF='all'; window.scrollTo(0,0); return true;
    case 'schsel': { if(!S.ui.schSelM) S.ui.schListY=window.scrollY; S.ui.schSel=el.dataset.id; S.ui.schSelM=true; S.ui.scTab='info'; S.ui.ask=''; setTimeout(()=>{ const h=document.getElementById('sc-dh'), v=h&&h.closest('.scv-dv'); if(h){ h.focus({preventScroll:true}); const y=v.getBoundingClientRect().top+window.scrollY-12; if(window.scrollY>y) window.scrollTo(0,y); } },30); return true; }
    case 'schgr': { if(!S.ui.schSelM) S.ui.schListY=window.scrollY; S.ui.schSel=el.dataset.id; S.ui.schSelM=true; S.ui.scTab='info'; setTimeout(()=>{ const g=document.getElementById('gr-'+el.dataset.id), i=g&&g.querySelector('input'); if(g){ g.scrollIntoView({block:'start',behavior:'auto'}); if(i) i.focus({preventScroll:true}); } },30); return true; }
    case 'schselx': S.ui.schSelM=false; setTimeout(()=>{ window.scrollTo(0,S.ui.schListY||0); const b=document.querySelector(`.scv-n[data-id="${S.ui.schSel}"]`); if(b) b.focus({preventScroll:true}); },30); return true;
    case 'plzip': { const sch=S.ui.school, mode=el.dataset.v, R0=liveRows().filter(r=>r.school===sch&&r.status!=='cancel'&&r.planPub), rows=mode==='new'?R0.filter(planNewR):R0; if(!rows.length||S.ui.plZip) return false;
      const plan=plZipPlan(rows); S.ui.plZip={i:0,n:plan.length}; render();
      (async()=>{ const E=await planEngine(), files=[]; for(const o of plan){ const u=await E.build(o.r.planPub.d); files.push({name:o.name,data:u}); S.ui.plZip.i++; const b=document.querySelector('.scv-busy'); if(b) b.lastChild.textContent=`계획안 ZIP 만드는 중… (${S.ui.plZip.i}/${S.ui.plZip.n})`; }
        const blob=hxZip(files), at=R0.map(r=>String(r.planPub.at)).sort().pop();
        await saveBinaryBuf(await blob.arrayBuffer(),`${shortSch(sch)}_${season().name}_수업계획안${mode==='new'?'_새로 올라온 것':''}.zip`.replace(/[\\/:*?"<>|]/g,'_'),`수업 계획안 ${rows.length}${schIsOut()?'개 수업':'학급'} · 파일 ${files.length}개를 ZIP으로 받았습니다`);
        if(mode!=='new'||rows.length===R0.filter(planNewR).length){ try{ const s0=plSeenOf(sch), m=rows.map(r=>String(r.planPub.at)).sort().pop(); if(m>s0) localStorage.setItem('plSeen:'+sch,mode==='new'?m:at); }catch(_){} } })()
       .catch(e=>toast(e.message||String(e))).finally(()=>{ S.ui.plZip=null; render(); }); return false; }
    case 'sctab': S.ui.scTab=el.dataset.v; return true;
    case 'scf': S.ui.scF=el.dataset.v; return true;
    case 'todogo': { const g0=el.dataset.go, tb=S.ui.schTabsOn&&!S.ui.schFull?schTabOf(g0):''; if(tb==='cls'){ const pk=schPickFor(g0); if(pk){ S.ui.schSel=pk.id; S.ui.schSelM=true; S.ui.scTab='info'; S.ui.scF='all'; } } if(tb&&S.ui.schTab!==tb){ S.ui.schTab=tb; if(g0==='#cpanel'){ S.ui.orgOpen=true; S.ui.cEdit=true; } render(); setTimeout(()=>{ const x=document.querySelector(g0); if(!x) return; const d=x.closest('details')||(x.tagName==='DETAILS'?x:null); if(d) d.open=true; x.scrollIntoView({behavior:'smooth',block:'center'}); },60); return false; } }
    { const g=el.dataset.go, t=g&&document.querySelector(g); if(!t&&g==='#cpanel'){ S.ui.orgOpen=true; S.ui.cEdit=true; render(); setTimeout(()=>{ const x=document.querySelector('#cpanel'); if(x) x.scrollIntoView({behavior:'smooth',block:'start'}); },50); return false; } if(!t){ toast('해당 칸을 찾지 못했습니다'); return false; } const d=t.closest('details')||(t.tagName==='DETAILS'?t:null); if(d) d.open=true; if(g==='#cpanel'&&S.ui.cEdit===false){ S.ui.cEdit=true; render(); setTimeout(()=>{ const x=document.querySelector('#cpanel'); if(x) x.scrollIntoView({behavior:'smooth',block:'start'}); },50); return false; } t.scrollIntoView({behavior:'smooth',block:'center'}); t.classList.add('flash'); setTimeout(()=>t.classList.remove('flash'),1600); return false; }
    case 'msask': { const b=document.querySelector('.hp'); if(b) b.scrollIntoView({behavior:'smooth',block:'start'}); return false; }
    case 'msack': { const s0=el.dataset.v, sch=S.ui.school||(S.rows[0]||{}).school, c=S.contacts[sch]||{}, m=(c.ms||{})[s0]; if(!m) return false; c.msAck={...(c.msAck||{}),[s0]:{at:now(),sig:m.sig}}; toast('확인했습니다'); return true; }
    case 'msreedit': if(U.msReEdit===el.dataset.v){ U.msReEdit=''; U.msReDraft=null; } else { U.msReEdit=el.dataset.v; U.msReDraft={sms:msReTpl('sms'),subj:msReTpl('subj'),mail:msReTpl('mail')}; } return true;
    case 'msrecancel': U.msReEdit=''; U.msReDraft=null; toast('재안내 문구 수정을 취소했습니다'); return true;
    case 'msredef': U.msReDraft={...MS_RE_DEF}; toast('기본 문구를 불러왔습니다. 「저장」을 눌러야 반영됩니다'); return true;
    case 'msresave': { const D=U.msReDraft||{}; if(!String(D.sms||'').trim()||!String(D.mail||'').trim()){ toast('문구를 입력해 주세요'); return false; } if(!/\{접속링크\}/.test(D.sms)||!/\{접속링크\}/.test(D.mail)){ toast('문자 · 메일 문구에 {접속링크}를 넣어 주세요'); return false; }
      S.ops={...S.ops,msRe:{sms:D.sms,subj:D.subj,mail:D.mail,at:now()}}; U.msReEdit=''; U.msReDraft=null; save(); toast('기관 재안내 문구를 저장했습니다'); return true; }
    case 'msrexls': { const s0=el.dataset.v; msXlsx(msList(s0).filter(x=>msState(x,s0)==='wait'&&msOn(x,s0)),s0,true); return false; }
    case 'msresend': { const s0=el.dataset.v; if(U.msReEdit){ toast('재안내 문구 수정을 먼저 저장하거나 취소해 주세요'); return false; } const L=msList(s0).filter(x=>msState(x,s0)==='wait'&&msOn(x,s0)), h=msHow(); if(!L.length) return false;
      if(!confirm(`확인 대기 중인 ${L.length}곳에 「${msName(s0)}」 재안내를 보낼까요?`)) return false;
      if(h!=='mail'){ const J=msReJobs(L,s0), bad=J.filter(j=>!j.phone).length; smsInstSend(J,`${msName(s0)} 재안내`); if(bad) toast(`휴대폰 번호가 없는 ${bad}곳은 문자에서 빠집니다`); }
      if(h!=='sms'){ const ok=L.filter(x=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String((S.contacts[x.school]||{}).email||'').trim())); mbEnqueue(ok.map(x=>{ const c=S.contacts[x.school]||{}; return {kind:'msre-'+s0,label:`${msName(s0)} 재안내 · ${shortSch(x.school)}`,school:x.school,to:String(c.email).trim(),toName:c.name||'',subject:msReFill(msReTpl('subj'),x,s0).replace(/\s+/g,' '),body:msReFill(msReTpl('mail'),x,s0),done:()=>toast(`${shortSch(x.school)} 재안내 메일을 보냈습니다`)}; })); if(ok.length<L.length) toast(`메일 주소가 없는 ${L.length-ok.length}곳은 메일에서 빠집니다`); }
      return false; }
    case 'mssend': { const s0=el.dataset.v; if(U.msEdit){ toast('문구 수정을 먼저 저장하거나 취소해 주세요'); return false; } const L=msList(s0).filter(x=>msOn(x,s0)), h=msHow(); if(!L.length) return false;
      if(h!=='mail'){ const J=msSmsJobs(L,s0), bad=J.filter(j=>!j.phone).length; smsInstSend(J,`${msName(s0)} 안내`); if(bad) toast(`휴대폰 번호가 없는 ${bad}곳은 문자에서 빠집니다`); }
      if(h!=='sms') msMailSend(L,s0); return false; }
  } }
/* 검토 · 매칭 「기관 안내」 단계: ① 운영 확정 ② 강사 배치 ③ 강사 서류 발송 */
function msStageBody(){ const tk=S.ui.msTab||'fix';
  const tabs=MS_ST.map(([k,l],i)=>{ const c=msCounts(k), due=c.due+c.chg; return `<button class="${tk===k?'on':''}" data-act="mstab" data-v="${k}">${'①②③④'[i]} ${l} ${due?`<em class="lv-crit">안내 ${due}</em>`:''}${c.wait?` <em class="lv-warn">확인 대기 ${c.wait}</em>`:''}${!due&&!c.wait&&c.all?' <em class="lv-ok">완료</em>':''}</button>`; }).join('');
  return `<div class="ssub">${tabs}</div>${msPanel(tk)}`; }
const msDueAll = () => MS_ST.reduce((n,[k])=>{ const c=msCounts(k); return n+c.due+c.chg; },0);
/* 기관 화면: 맨 위 단계 표시 + 확인 요청 */
/* 지금 할 일 → 학급 화면에서 먼저 열 학급 */
function schPickFor(g){ const L=S.rows.filter(r=>r.school===S.ui.school&&r.status!=='cancel');
  return g==='[data-act="accept"]'?L.find(r=>r.status==='proposed'):g==='.adminedit'?L.find(r=>(r.adminEdits||[]).some(a=>!a.seen)):g==='.reopenbox'?L.find(r=>r.reopen):g==='[data-act="submit"]'?L.find(r=>r.status==='wait'&&rowMiss(r).length)||L.find(r=>r.status==='wait'):null; }
/* 기관 화면 맨 위: 아직 입력하지 않았거나 확인하지 않은 항목 모음. 누르면 그 칸으로 이동 */
function schTodoItems(sch,rs,c,cFilled){ const live=rs.filter(r=>r.status!=='cancel'), W=schIsOut()?'수업':'학급', T=[];
  const ask=MS_ST.filter(([k])=>{ if(k==='cnt') return false; const m=msOf(sch,k), a=msAckOf(sch,k); return m&&!(a&&a.sig===m.sig); });
  if(ask.length) T.push(['#msban','운영 대학 안내 확인',`${ask.map(x=>x[1]).join(' · ')} 안내를 보고 「확인했습니다」를 눌러 주세요`]);
  const reo=live.filter(r=>r.reopen).length; if(reo) T.push(['.reopenbox','수정 요청',`${W} ${reo}개 · 요청 내용을 보고 고친 뒤 다시 제출해 주세요`]);
  const pro=live.filter(r=>r.status==='proposed').length; if(pro) T.push(['[data-act="accept"]','운영안 확인',`${W} ${pro}개 · 수락하거나 조정을 요청해 주세요`]);
  const ed=live.filter(r=>(r.adminEdits||[]).some(a=>!a.seen)).length; if(ed) T.push(['.adminedit','협의 후 수정 내용 확인',`${W} ${ed}개 · 바뀐 내용을 보고 「수정 내용 확인했습니다」를 눌러 주세요`]);
  const wt=live.filter(r=>r.status==='wait').length; if(wt) T.push(['[data-act="submit"]','제출하지 않은 '+W,`${wt}개 · 입력을 마치고 확인 완료 제출을 눌러 주세요`]);
  if(!cFilled){ const ms=cMissing(c); T.push(['#cpanel','담당자 정보',ms.length?`${ms.join(' · ')} 입력이 필요합니다`:`담당자 · ${schIsOut()?'기관':'학교'} 주소 · 개인정보 동의를 입력해 주세요`]); }
  const fl=fillRows(rs).length, fa=fillAddrNeed(rs); if(fl||fa) T.push(['#fillbox','빠진 정보 입력',[fa?`${schIsOut()?'기관':'학교'} 주소`:'',fl?`${W} ${fl}개 학년`:''].filter(Boolean).join(' · ')]);
  if(!wt&&!costOk(c)) T.push(['#costcard','운영 조건 · 비용 안내 확인','새로 추가된 안내 항목에 체크해 주세요']);
  if(plSchNew(sch,rs)) T.push(['#plpanel','새 수업 계획안','수업 계획안이 올라왔습니다. 내려받아 확인해 주세요']);
  const iu=inqList(sch).filter(inqUnread).length; if(iu) T.push(['#inqpanel','문의 · 요청 답변',`답변 ${iu}건이 도착했습니다. 내용을 확인해 주세요`]);
  const gr=grRows(rs).filter(r=>!cntDone(r)).length; if(gr) T.push(['#grpanel','확정 인원 입력',`${W} ${gr}개 · 운영 직전 확정된 학생 수를 학년별로 입력해 주세요`]);
  return T; }
const cMissing = c => { const g=k=>String((c||{})[k]||'').trim(), L=[]; if(!addrOk(c)) L.push(schIsOut()?'기관 주소':'학교 주소'); if(needArea()&&!areaOk(c)) L.push('지역 구분');
  if(c.consent==='yes'){ if(!g('name')) L.push('담당자 이름'); if(!g('phone')) L.push('내선번호'); if(!g('mobile')) L.push('휴대폰번호'); if(!g('email')) L.push('이메일'); }
  else if(c.consent==='no'){ if(!g('phone')) L.push('대표번호'); if(!g('email')) L.push('대표 이메일'); } else L.push('개인정보 동의'); return L; };
const schTodoBtns = (T,from) => T.map(([go,l,d],i)=>`<button class="schtodo-i" data-act="todogo" data-go="${esc(go)}"><span class="tno">${(from||0)+i+1}</span><b>${esc(l)}</b><span class="small muted">${esc(d)}</span><span class="small" style="margin-left:auto;color:#89171A;white-space:nowrap">바로 가기 ›</span></button>`).join('');
function schTodo(sch,rs,c,cFilled){ const T=schTodoItems(sch,rs,c,cFilled);
  if(!T.length) return '';
  return `<div class="panel stack schtodo" style="gap:8px"><div class="row between" style="align-items:center"><h3>확인 · 입력이 필요한 항목 <span class="lv-crit">${T.length}</span></h3><span class="small muted">항목을 누르면 그 칸으로 이동합니다</span></div>
   <div class="stack" style="gap:6px">${schTodoBtns(T)}</div></div>`; }
function msBanner(sch,rs,onlyCur){ const live=msLive(rs); if(!live.length) return '';
  const x={school:sch,rows:live}, cntOk=live.every(cntDone), st0=MS_ST.map(([k,l])=>{ const m=msOf(sch,k), a=msAckOf(sch,k), ok=k==='cnt'?!!(m&&cntOk):!!(m&&a&&a.sig===m.sig); return {k,l,m,a:k==='cnt'&&ok?{at:live.map(r=>r.sc.cntAt||r.sc.grAt||'').sort().pop()}:a,ok,ask:!!(m&&!ok)}; });
  if(!st0.some(s=>s.m)) return '';
  const cur=st0.filter(s=>s.ask).pop(), W=schIsOut()?'수업':'학급', O=rsOrgS(live);
  const strip=`<div class="msstrip">${st0.map((s,i)=>`<div class="mss ${s.ok?'ok':s.ask?'on':''}"><span>${i+1} ${esc(s.l)}</span><b>${s.ok?`${s.k==='cnt'?'입력함':'확인함'} ${esc(sdMd(s.a.at))}`:s.ask?(s.k==='cnt'?'입력해 주세요':'확인해 주세요'):'준비 중'}</b></div>`).join('')}</div>`;
  const insL=r=>{ const t=S.instructors.find(y=>y.id===r.inst); return t?`<b>${esc(t.name)} 강사</b> <span class="mono">${esc(fmtPhone(mobileOf(t.phone)||t.phone||''))}</span>`:''; };
  const lines=rs0=>onlyCur?`<div class="small muted" style="margin:2px 0 6px">아래 「학급 목록」 표에서 ${cur&&cur.k==='place'?'배치 강사와 ':''}일정을 확인해 주세요.</div>`:`<ul class="msl">${rs0.map(r=>`<li><b>${esc(clsName(r))}</b> · ${esc((prog(r.prog)||{}).name||'')} · ${esc(md(r.start))}~${esc(md(r.end))} · ${esc(daysTxt(r.days))} ${r.ts!=null?hm(r.ts)+'~'+hm(r.te):''}${cur&&cur.k==='place'?` · ${insL(r)}`:''}</li>`).join('')}</ul>`;
  const body=!cur?'':cur.k==='fix'?`<b class="msh">운영이 확정되었습니다</b>${lines(live)}<div>강사 배치가 끝나면 다시 안내드립니다. <b>강사 배치 이후에는 일정 변경이 어려울 수 있으니</b>, 바꿔야 할 일정이 있으면 지금 ${esc(O)} 담당자에게 알려 주세요.</div>`
    :cur.k==='place'?`<b class="msh">강사 배치가 완료되었습니다</b>${lines(live)}<div><b>강사 배치 이후에는 일정 변경이 어려울 수 있습니다.</b> 꼭 바꿔야 하면 ${esc(O)} 담당자에게 먼저 문의해 주세요.</div><div class="mswarn">강사 서류는 모이는 대로 메일로 보내 드리겠습니다.</div>`
    :cur.k==='cnt'?`<b class="msh">확정 인원을 입력해 주세요</b><div>처음에 입력하신 예상 인원이 아니라, 운영 직전 <b>최종 확정된 학생 수</b>로 입력해 주세요.</div><div class="mswarn">확정 인원은 교구재 준비 수량에 그대로 반영됩니다.</div>`
    :`<b class="msh">강사 서류를 메일로 보내 드렸습니다</b><div>${cur.m.date?`${esc(md(cur.m.date))}에 `:''}보내 드린 메일 내용을 참고하여 요청드린 업무(${esc(live.some(isOut)?'성범죄 · 아동학대 경력 조회':'강사 계약서 작성, 성범죄 · 아동학대 경력 조회, 강사료 지급 준비')})를 확인해 주세요.</div><div class="small muted">메일을 받지 못하셨으면 ${esc(O)} 담당자에게 알려 주세요.</div>`;
  const btns=cur&&cur.k==='cnt'?`<div class="row" style="gap:6px;margin-top:10px"><button class="btn pri" data-act="todogo" data-go="#grpanel">확정 인원 입력하기</button><button class="btn" data-act="msask">문의 · 요청</button></div>`:cur?`<div class="row" style="gap:6px;margin-top:10px"><button class="btn pri" data-act="msack" data-v="${cur.k}" data-sig="${esc(cur.m.sig)}">확인했습니다</button><button class="btn" data-act="msask">일정 · 내용 문의</button></div>`:'';
  if(onlyCur) return cur?`<div class="mscur" id="msban">${body}${btns}</div>`:'';
  return `<div class="panel stack msban" id="msban" style="gap:10px"><div class="row between" style="align-items:center"><h3>${esc(O)} 안내 · 확인</h3><span class="small muted">단계마다 안내를 받고 「확인했습니다」를 눌러 주세요</span></div>${strip}
   ${cur?`<div class="mscur">${body}${btns}</div>`:''}</div>`; }
