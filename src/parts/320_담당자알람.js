/* ===== 담당자 알람: 기관별 진행 단계(접속 신청 → 승인 → 입력 → 제출)를 보고 미진행 기관에 알림 문자 =====
 * 알람 기록은 기관 연락처(S.contacts[기관].alarm = [{at, st, by}])에 남김 · 문구는 S.ops.alarmTpl[단계] */
const AL_ST = [['신청 전','al0','목록에는 있지만 접속 신청을 하지 않은 기관'],['승인 대기','al1','신청했고 운영기관 승인을 기다리는 기관'],['입력 전','al2','승인됐지만 수업(학급) 정보를 아직 고치지 않은 기관'],['입력 중','al3','일부 입력했지만 「확인 완료 제출」 전인 기관'],['제출 완료','al4','모든 수업(학급)을 제출한 기관']];
const AL_TPL_DEF = {
  0:'[충남 1권역 앵커늘봄] {기관} 담당자님, 안녕하세요. {차수} 앵커늘봄 프로그램 운영을 위해 기관 담당자 접속 신청이 필요합니다. 아래 주소에서 기관과 담당자 정보를 입력해 신청해 주세요.\n{주소}\n문의: {문의}',
  2:'[충남 1권역 앵커늘봄] {기관} {담당자}님, 접속 승인이 완료되었습니다. 아래 주소로 들어오시면 우리 기관 페이지가 바로 열립니다. 수업별 운영 정보를 확인하고 「확인 완료 제출」까지 눌러 주세요.\n{주소}\n문의: {문의}',
  3:'[충남 1권역 앵커늘봄] {기관} {담당자}님, 입력하신 운영 정보는 임시 저장되어 있지만 아직 제출 전입니다. 아래 주소에서 남은 항목을 확인하고 「확인 완료 제출」을 눌러 주세요.\n{주소}\n문의: {문의}'};
/* 문구는 사업별 기준정보(ops)에 따로 저장 · 기본 문구는 그 사업 이름으로 */
const alTpl = k => { const t=((S.ops||{}).alarmTpl||{})[k]; return t&&String(t).trim()?t:bizWords(AL_TPL_DEF[k]); };
const alTouched = r => { const sc=r.sc||{}; return Object.keys(r.cond||{}).length>0||['room','gk','count','multi','spYn','reqEtc','changeReq','label'].some(k=>String(sc[k]??'').trim())||(sc.off||[]).length>0||Object.values(sc.req||{}).some(Boolean)||Object.values(r.edited||{}).some(Boolean); };
function alList(){
  const by={}; myRows().filter(r=>r.status!=='cancel').forEach(r=>(by[r.school]=by[r.school]||[]).push(r));
  return Object.keys(by).sort((a,b)=>a.localeCompare(b,'ko')).map(sch=>{ const rs=by[sch], c=S.contacts[sch]||{};
    const qs=joinReqs().filter(q=>q.school===sch), ap=qs.find(q=>q.status==='approved'), pend=qs.find(q=>q.status==='pending'), rej=!ap&&!pend&&qs.find(q=>q.status==='rejected');
    const sub=rs.filter(r=>r.status!=='wait'&&!r.reopen).length, touched=rs.some(alTouched);
    const st=sub===rs.length?4:ap?(touched?3:2):pend?1:0;
    const q=ap||pend||rej||null, name=(c.consent==='yes'&&c.name)||(q&&q.name)||c.name||'';
    const mobile=mobileOf(c.mobile)||mobileOf(q&&q.mobile)||mobileOf(c.phone)||'';
    const log=(c.alarm||[]).slice(-5), last=log.length?log[log.length-1]:null;
    return {school:sch, region:rs[0].region, rows:rs, sub, st, name, mobile, email:c.email||(q&&q.email)||'', rej:!!rej, last, log, out:isOut(rs[0])}; });
}
const alAsk = () => `호서대학교 ${(S.ops||{}).name||''} ${(S.ops||{}).phone||''}`.replace(/\s+/g,' ').trim();
function alText(x){ const m={'기관':x.school,'학교':x.school,'담당자':x.name||'담당','차수':season().name,'주소':joinUrl(),'문의':alAsk()};
  return bizWords(smsSafe(String(alTpl(x.st)||'').replace(/\{([^{}\s]+)\}/g,(a,k)=>k in m?m[k]:a)).trim()); }
const alDaysAgo = x => { if(!x.last||!x.last.ts) return 9999; return Math.floor((Date.now()-x.last.ts)/86400000); };
function alShown(all){ const u=S.ui, f=u.alSt==null?'todo':String(u.alSt), gap=+(u.alGap||0), q=String(u.alQ||'').replace(/\s/g,'');
  return all.filter(x=>(f==='todo'?[0,2,3].includes(x.st):f===''?true:x.st===+f)&&(!gap||alDaysAgo(x)>=gap)&&(!q||x.school.replace(/\s/g,'').includes(q))); }
const alSelOn = x => !(S.ui.alSel&&S.ui.alSel[x.school]===false);
function alMark(sch,st,by){ const c=S.contacts[sch]||(S.contacts[sch]={}); const t=new Date(), lab=`${t.getMonth()+1}/${t.getDate()} ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}`;
  c.alarm=[...(c.alarm||[]),{at:lab,ts:t.getTime(),st:+st,by:by||'문자'}].slice(-10); }
function alarmPanel(o){
  o=o||{}; const u=S.ui, all=alList(); if(!all.length) return o.embed?'<div class="muted small">운영 학급이 있는 기관이 없습니다.</div>':'';
  const list=alShown(all), f=u.alSt==null?'todo':String(u.alSt), sel=list.filter(alSelOn), canSms=sel.filter(x=>[0,2,3].includes(x.st)&&x.mobile);
  const chip=(v,label,n,cls,tip)=>`<button class="stage ${cls||''} ${f===v?'on':''}" data-act="alst" data-v="${v}" title="${esc(tip||'')}"><div class="n">${n}</div><div class="l">${label}</div></button>`;
  const ed=u.alEdit;
  return `<div class="${o.embed?'stack inner':'panel stack'} alarmp">${o.embed?'<div hidden>':''}<div class="row between" style="align-items:flex-start;flex-wrap:wrap;gap:8px"><div class="row" style="gap:6px;align-items:center"><h3>담당자 알람</h3>${qt(['기관별로 어디까지 진행했는지 보고, 아직 진행하지 않은 기관 담당자에게 단계에 맞는 알림 문자를 보냅니다.','진행 단계는 그 기관의 모든 수업(학급) 기준','신청 전 기관은 목록 파일의 연락처로 보냄','문자는 i-ONE 캠퍼스 연결로 한 곳씩 채워짐','보낸 기록은 기관마다 남음'])}</div>
    <button class="btn sm" data-act="aledit">${ed?'문구 닫기':'알람 문구 수정'}</button></div>
   <div class="pipe">${chip('todo','알람 대상',all.filter(x=>[0,2,3].includes(x.st)).length,'','신청 전 + 입력 전 + 입력 중')}${AL_ST.map((a,i)=>chip(String(i),a[0],all.filter(x=>x.st===i).length,a[1],a[2])).join('')}${chip('','전체',all.length)}</div>${o.embed?'</div>':''}
   ${ed?`<div class="stack" style="gap:8px"><div class="notice small"><b>${esc(bizName())}</b> 사업의 알람 문구입니다. 사업마다 따로 저장되며, 다른 사업 문구는 위쪽에서 사업을 바꾼 뒤 고칩니다.</div>${[0,2,3].map(k=>`<label class="f">${AL_ST[k][0]} 기관에 보낼 문구 <span class="small muted">({기관} {담당자} {차수} {주소} {문의})</span><textarea data-altpl="${k}" rows="4">${esc(alTpl(k))}</textarea></label>`).join('')}<div class="row"><button class="btn sm" data-act="altpldef">처음 문구로</button></div></div>`:''}
   <div class="filters">
    <input id="al-q" placeholder="기관 검색" value="${esc(u.alQ||'')}" style="flex:1 1 160px" aria-label="기관 검색">
    <select id="al-gap" aria-label="마지막 알람"><option value="0">마지막 알람 상관없이</option>${[1,3,5,7].map(d=>`<option value="${d}" ${+u.alGap===d?'selected':''}>알람 보낸 지 ${d}일 넘은 곳 (안 보낸 곳 포함)</option>`).join('')}</select>
    <span class="small muted">${list.length}곳 표시 · ${sel.length}곳 선택</span>
    <span class="row" style="margin-left:auto;gap:6px;flex-wrap:wrap">
     ${smsBrBtn('alsms',canSms.length,`선택 기관 알람 문자 (${canSms.length}곳)`)}
     <button class="btn sm" data-act="almark" ${sel.length?'':'disabled'}>알람 보냄으로 표시</button>
     <button class="btn sm" data-act="alcopy" ${list.length?'':'disabled'}>목록 복사</button>
     <button class="btn sm" data-act="almails" ${sel.some(x=>x.email)?'':'disabled'}>메일 주소 복사</button></span></div>
   <div class="tw" style="max-height:440px;overflow:auto"><table class="noenh"><thead><tr><th><input type="checkbox" id="al-all" aria-label="전체 선택" ${list.length&&list.every(alSelOn)?'checked':''}></th><th>기관</th><th>진행 단계</th><th>제출</th><th>담당자 · 휴대폰</th><th>마지막 알람</th><th></th></tr></thead><tbody>
   ${list.map(x=>`<tr><td><input type="checkbox" data-alsel="${esc(x.school)}" ${alSelOn(x)?'checked':''} aria-label="${esc(x.school)} 선택"></td>
     <td class="nowrap"><b>${esc(x.school)}</b><div class="small muted">${esc(x.region||'')}${x.out?' · 학교밖':''}</div></td>
     <td class="nowrap"><span class="pill ${AL_ST[x.st][1]}">${AL_ST[x.st][0]}</span>${x.rej?'<div class="small lv-warn">반려된 신청 있음</div>':''}</td>
     <td class="mono small nowrap">${x.sub} / ${x.rows.length}</td>
     <td class="small">${esc(x.name||'')}${x.mobile?`<div class="mono">${esc(fmtPhone(x.mobile))}</div>`:`<div class="lv-warn">휴대폰 없음${(S.contacts[x.school]||{}).phone?` <span class="mono muted">· ${esc(fmtPhone(S.contacts[x.school].phone))}</span>`:''}</div>`}</td>
     <td class="small nowrap">${x.last?`${esc(x.last.at)}<div class="muted">${esc(AL_ST[x.last.st]?AL_ST[x.last.st][0]:'')} · ${esc(x.last.by||'')}${x.log.length>1?` · 총 ${(S.contacts[x.school].alarm||[]).length}회`:''}</div>`:'<span class="muted">보낸 적 없음</span>'}</td>
     <td class="nowrap">${[0,2,3].includes(x.st)?`<button class="btn sm" data-act="copytext" data-t="${esc(alText(x))}" title="알람 문구 복사">문구 복사</button>`:x.st===1?'<span class="small muted">아래에서 승인</span>':''}</td></tr>`).join('')||`<tr><td colspan="7" class="muted small">해당하는 기관이 없습니다.</td></tr>`}
   </tbody></table></div></div>`; }
/* 운영기관: 접속 승인 탭 */
function viewJoinAdmin(){
  const all=joinReqs().filter(q=>nameInScope(q.school)), t=joinMailTpl(), n=k=>all.filter(q=>q.status===k).length, u=S.ui, AL=alList();
  const sample=all.find(q=>q.status==='approved')||{school:'천안○○초등학교',name:'홍길동',email:'name@example.com',phone:'041-000-0000',link:(S.webAppUrl||'https:/'+'/script.google.com/macros/s/(웹앱 주소)/exec')+'?s=(학교별 링크)'}, pv=joinMailOf(sample);
  const c=i=>AL.filter(x=>x.st===i).length, later=i=>AL.some(x=>x.st>i);
  const D=[{k:'all',t:'전체',n:AL.length,u:'곳',st:''},
    {k:'s0',t:AL_ST[0][0],g:'신청',n:c(0),u:'곳',st:c(0)?'':later(0)?'done':''},
    {k:'s1',t:AL_ST[1][0],g:'승인',n:Math.max(c(1),n('pending')),u:'곳',st:(c(1)||n('pending'))?'now':later(1)?'done':''},
    {k:'s2',t:AL_ST[2][0],g:'입력',n:c(2),u:'곳',st:''},
    {k:'s3',t:AL_ST[3][0],g:'입력',n:c(3),u:'곳',st:''},
    {k:'s4',t:AL_ST[4][0],g:'완료',n:c(4),u:'곳',st:''},
    {k:'rej',t:'반려 · 취소',g:'기타',n:n('rejected')+n('revoked'),u:'건',st:''}];
  const G='join', cur=stgCur(G,D), d=D.find(x=>x.k===cur), [bt,bc]=stageBadge(d);
  const DESC={all:'운영 학급이 있는 기관 전체의 진행 단계입니다. 단계를 고르면 그 단계의 기관만 남습니다.',s0:'목록에는 있지만 아직 접속 신청을 하지 않은 기관입니다. 알람 문자로 신청을 안내합니다.',s1:'학교 담당자가 보낸 접속 신청입니다. 확인하고 승인하면 확인 링크가 만들어지고 안내 메일이 나갑니다.',s2:'승인됐지만 수업 정보를 아직 고치지 않은 기관입니다.',s3:'일부 입력했지만 「확인 완료 제출」 전인 기관입니다.',s4:'모든 수업을 제출한 기관입니다. 검토는 「6 검토 · 매칭」에서 합니다.',rej:'반려하거나 취소한 신청입니다.'};
  if(cur.startsWith('s')||cur==='all') u.alSt=cur==='all'?'':cur.slice(1);
  const alarm=['all','s0','s2','s3','s4'].includes(cur);
  const acts=alarm?`<button class="btn" data-act="aledit">${u.alEdit?'알람 문구 닫기':'알람 문구 수정'}</button>`:cur==='s4'?'':'';
  const body=alarm?alarmPanel({embed:true}):cur==='s1'?joinPanel()+`<details class="panel inner"><summary class="small"><b>승인 안내 메일 · 문자 설정</b> <span class="muted">자동 발송 · 호서 웹메일 · 미리 보기</span></summary><div class="stack" style="margin-top:10px"><div class="stack">
    <div class="conds"><div style="padding:10px 12px" class="stack"><label class="row small" style="gap:8px"><input type="checkbox" id="jautomail" ${joinAutoMail()?'checked':''}> <b>승인하면 이 문구로 학교 담당자에게 메일 자동 발송</b></label>
     <label class="row small" style="gap:8px"><input type="checkbox" id="jmbauto" ${S.joinMbAuto===true?'checked':''}> 웹메일 쓰기 창이 다 채워지면 「보내기」까지 자동으로 누르기</label>
     <div class="small">${mbOn()?'<b class="lv-ok">호서 웹메일 연동됨</b>':`<b class="lv-crit">${mbVer()?'호서 웹메일 스크립트 업데이트 필요':'호서 웹메일 미연동'}</b> <button class="btn sm" data-act="mbguide">연동 방법</button>`} <span class="muted">· 이 Chrome에서 로그인한 호서 웹메일 계정으로 보내고 답장도 그 계정으로 받습니다</span></div></div></div>
    <div class="conds"><div class="conds-h"><span>메일 미리 보기 · ${esc(sample.school)}</span></div><div style="padding:10px 12px"><div class="small"><b>${esc(pv.subject)}</b></div><pre class="small" style="white-space:pre-wrap;margin:8px 0 0;font-family:inherit">${esc(pv.body)}</pre></div></div>
    <div class="conds"><div class="conds-h"><span>문자 미리 보기 · ${esc(sample.school)}</span><span class="muted small">${smsBytes(joinSmsOf(sample))}바이트 · ${smsKind(smsBytes(joinSmsOf(sample)))}</span></div><div style="padding:10px 12px"><pre class="small" style="white-space:pre-wrap;margin:0;font-family:inherit">${esc(joinSmsOf(sample))}</pre></div></div></div></div></details>`:joinPanel();
  return `<div class="stack" style="gap:16px">
   ${pageHead(season().name+' · 공문 대표 주소로 받은 접속 신청','접속 승인',`<button class="btn" data-act="copytext" data-t="${esc(joinUrl())}">대표 주소 복사</button><button class="btn" data-act="jtpl">메일 · 문자 문구</button>`+qt(['공문에는 대표 주소 하나만 안내','학교 담당자가 신청하면 「승인 대기」에서 확인 후 승인','승인하면 학교 확인 링크가 만들어짐','신청 전 · 입력 전 · 입력 중 기관에는 알람 문자를 보냄']))}
   ${S.ui.mbGuide?mbGuideHtml():''}
   ${stageBar(G,D,cur)}
   ${stageCard({title:cur==='all'?'기관 전체':d.t,badge:bt,tone:bc,desc:DESC[cur]||'',acts,body})}
  </div>`;
}
/* 메일 내용 · 템플릿 창 */
function joinLayerHtml(){
  const J=S.ui.jLayer||{};
  if(J.kind==='tpl'){
    const t=joinMailTpl(), done=joinReqs().filter(q=>q.status==='approved'), sample=done[0]||{school:'천안○○초등학교',name:'홍길동',email:'name@example.com',phone:'041-000-0000',link:(S.webAppUrl||'https://script.google.com/macros/s/(웹앱 주소)/exec')+'?s=(학교별 링크)'}, pv=joinMailOf(sample);
    return `<div class="ov" data-act="close"><div class="drawer" role="dialog" aria-label="메일 문구 템플릿"><div class="stack">
     <div class="row between"><h2>메일 · 문자 문구 템플릿</h2><button class="btn" data-act="close">닫기</button></div>
     
     <div class="row small" style="gap:6px;flex-wrap:wrap">${JOIN_TAGS.map(([k,l])=>`<button class="chip" data-act="jins" data-t="{${k}}" title="${esc(l)}">{${k}}</button>`).join('')}</div>
     <label class="f">제목<input id="jm-subject" data-jm="subject" value="${esc(t.subject)}"></label>
     <label class="f">메일 본문<textarea id="jm-body" data-jm="body" rows="12">${esc(t.body)}</textarea></label>
     <div class="conds"><div class="conds-h"><span>메일 미리 보기 · ${esc(sample.school)}</span></div><div style="padding:10px 12px"><div class="small"><b id="jm-pv-s">${esc(pv.subject)}</b></div><pre class="small" id="jm-pv-b" style="white-space:pre-wrap;margin:8px 0 0;font-family:inherit">${esc(pv.body)}</pre></div></div>
     <label class="f">문자 내용 <span class="muted small" id="jm-sms-n">${smsBytes(joinSmsOf(sample))}바이트 · ${smsKind(smsBytes(joinSmsOf(sample)))}</span><textarea id="jm-sms" data-jm="sms" rows="7">${esc(joinSmsTpl())}</textarea></label>
     
     <div class="conds"><div class="conds-h"><span>문자 미리 보기</span></div><div style="padding:10px 12px"><pre class="small" id="jm-pv-m" style="white-space:pre-wrap;margin:0;font-family:inherit">${esc(joinSmsOf(sample))}</pre></div></div>
     <div class="row"><button class="btn sm" data-act="jtpl-reset">메일·문자 모두 기본 문구로 되돌리기</button></div>
    </div></div></div>`;
  }
  const done=joinReqs().filter(q=>q.status==='approved').map(joinCur), i=Math.max(0,done.findIndex(q=>q.id===J.id)), q=done[i];
  if(!q) return '';
  const m=joinMailOf(q), prev=done[i-1], next=done[i+1];
  return `<div class="ov" data-act="close"><div class="drawer" role="dialog" aria-label="메일 내용"><div class="stack">
   <div class="row between"><div><h2>${esc(q.school)}</h2><div class="muted small">메일·문자 내용 ${i+1} / ${done.length}</div></div><button class="btn" data-act="close">닫기</button></div>
   <div class="row between"><div class="row">${prev?`<button class="btn sm" data-act="jmail" data-id="${prev.id}">‹ 이전 학교</button>`:''}${next?`<button class="btn sm" data-act="jmail" data-id="${next.id}">다음 학교 ›</button>`:''}</div><button class="btn sm" data-act="jtpl">템플릿 수정</button></div>
   <label class="f">수신자<div class="row"><input readonly value="${esc(m.to)}" style="flex:1"><button class="btn sm" data-act="copytext" data-t="${esc(m.to)}">복사</button></div></label>
   <label class="f">제목<div class="row"><input readonly value="${esc(m.subject)}" style="flex:1"><button class="btn sm" data-act="copytext" data-t="${esc(m.subject)}">복사</button></div></label>
   <label class="f">본문<textarea readonly rows="16">${esc(m.body)}</textarea></label>
   <div class="row"><button class="btn pri" data-act="copytext" data-t="${esc(m.body)}">본문 복사</button><button class="btn" data-act="copytext" data-t="${esc(schoolLinkOf(q.school))}">링크만 복사</button></div>
   <div class="conds"><div class="conds-h"><span>문자 내용</span><span class="muted small">${smsTo(q)?`받는 번호 <span class="mono">${esc(smsTo(q))}</span> · `:'휴대폰 없음 · '}${smsBytes(joinSmsOf(q))}바이트 · ${smsKind(smsBytes(joinSmsOf(q)))}</span></div><div style="padding:10px 12px" class="stack"><textarea readonly rows="6">${esc(joinSmsOf(q))}</textarea><div class="row"><button class="btn sm" data-act="copytext" data-t="${esc(joinSmsOf(q))}">문자 내용 복사</button>${smsTo(q)?`<button class="btn sm" data-act="copytext" data-t="${esc(smsTo(q))}">번호 복사</button>${smsBrBtn('smsjoin',1,'i-ONE으로 문자 보내기',`data-id="${q.id}"`)}`:''}</div></div></div>
  </div></div></div>`;
}
/* 강사서류(9번)가 읽는 배치 확정 강사 목록: 강사서류에 없으면 「서류 없음」으로 자동 등록 */
window.opsPlacedInstructors = () => { try{ if(S.ui.role!=='admin'||S.adminOrg) return null; const m=new Map(); matchRows().filter(r=>r.status==='final').forEach(r=>[[r.inst,'주강사'],[r.asstPend?'':r.asst,'보조강사']].forEach(([id,role])=>{ if(!id) return; const o=m.get(id)||{id,roles:new Set(),schools:new Set()}; o.roles.add(role); o.schools.add(r.school); m.set(id,o); }));
  return [...m.values()].map(o=>({id:o.id,role:o.roles.has('주강사')?'주강사':'보조강사',schools:[...o.schools]})); }catch(e){ return null; } };
/* 배치 확정 강사별 안내 문자 (사무실 문자 시스템 일괄 개별 발송용 엑셀) */
function instSmsList(kind){
  const by=new Map(); matchRows().filter(r=>r.status==='final'&&(r.inst||r.asst)).forEach(r=>(kind==='asst'?[[r.asstPend?'':r.asst,'보조강사']]:[[r.inst,'']]).forEach(([id,role])=>{ if(!id) return; const t=S.instructors.find(x=>x.id===id); if(!t) return; if(!by.has(id)) by.set(id,{t,items:[]}); by.get(id).items.push({r,role}); }));
  return [...by.values()].sort((a,b)=>a.t.name.localeCompare(b.t.name,'ko')).map(x=>({...x,items:x.items.sort((a,b)=>String(a.r.start).localeCompare(String(b.r.start))||(a.r.ts||0)-(b.r.ts||0))}));
}
