/* ---------- 학교 접속 신청 (공문 대표 링크) ---------- */
const JOIN_MAIL_DEFAULT = {subject:'[충남 1권역 앵커늘봄] {차수} 운영 정보 확인 링크 안내 ({학교})', body:`{학교} {담당자} 선생님, 안녕하세요.
충남 1권역 앵커늘봄 운영기관 호서대학교입니다.

보내 주신 접속 신청을 확인하여 {학교} 전용 운영 정보 확인 링크를 보내 드립니다.
아래 링크에서 학급별 예상 인원, 교실, 일정, 프로그램 운영 조건을 확인하고 입력해 주세요.

학교 확인 링크
{링크}

· 이 링크는 {학교} 전용입니다. 학교 밖으로 공유하지 말아 주세요.
· 담당자가 바뀌면 운영기관으로 알려 주세요.

문의. {담당자} {직위} {연락처}
충남 1권역 앵커늘봄 운영기관 호서대학교`};
const JOIN_SMS_DEFAULT = `[충남 1권역 앵커늘봄] {학교} {담당자} 선생님, 접속 신청이 승인되었습니다.
아래 링크에서 {차수} 학급별 운영 정보(예상 인원·교실·일정·운영 조건)를 확인하고 입력해 주세요.
{링크}
이 링크는 {학교} 전용입니다.
문의. {담당자} {직위} {연락처}`;
const JOIN_TAGS = [['학교','학교 이름'],['담당자','신청한 담당자 이름'],['링크','그 학교 확인 링크'],['차수','차수 이름'],['운영담당자','운영 담당자 이름 · 직위'],['운영연락처','운영 담당자 연락처'],['운영메일','운영 담당자 메일'],['카톡방','차수 단체 카톡방 링크']];
const JST = {pending:['승인 대기','warn'],approved:['승인','ok'],rejected:['반려','muted'],revoked:['승인 취소','muted']};
const joinReqs = () => (S.joinReqs = S.joinReqs || []);
/* 승인 대기에서 고른 신청(같은 학교에 여러 건이면 먼저 온 한 건만) */
function joinPicked(pend){ const P=S.ui.jPick||{}, seen={}; return (pend||joinReqs().filter(q=>q.status==='pending'&&nameInScope(q.school))).filter(q=>P[q.id]&&!seen[q.school]&&(seen[q.school]=1)); }
/* 승인 확인 창: 승인하면 학교 확인 링크가 만들어지고(자동 메일이 켜져 있으면) 안내 메일이 나감 */
const joinOkAsk = L => confirm(`${L.length>1?`선택한 ${L.length}곳을 승인할까요?\n(${L.slice(0,3).map(q=>q.school).join(', ')}${L.length>3?' 외':''})`:`${L[0].school} ${L[0].name} 담당자를 승인할까요?`}\n승인하면 학교 확인 링크가 만들어집니다.${joinAutoMail()?'\n승인 안내 메일도 자동으로 보냅니다.':''}`);
/* 승인 대기 신청 수: scoped=지금 고른 학교 / 학교밖만, 아니면 전체(메뉴 숫자) */
const joinPendN = scoped => joinReqs().filter(q=>q.status==='pending'&&(!scoped||nameInScope(q.school))).length;
const joinMailTpl = () => { const m=S.joinMail||{}; return {subject:m.subject!=null?m.subject:JOIN_MAIL_DEFAULT.subject, body:oldWoori(m.body!=null?m.body:JOIN_MAIL_DEFAULT.body)}; };
const joinUrl = () => (S.webAppUrl||'https://script.google.com/macros/s/(웹앱 주소)/exec')+'?join=1'+(curBiz()!=='anchor'?'&b='+curBiz():'');
const schoolLinkOf = sch => ((S.schoolLinks||[]).find(x=>x.school===sch)||{}).link||'';
function joinFill(tpl,q){
  const ss=season(), m={학교:q.school,담당자:q.name,링크:q.link||schoolLinkOf(q.school)||'(링크 없음)',차수:ss.name,운영담당자:sendWho(),운영연락처:sendTel(),운영메일:S.ops.email||'',카톡방:kakaoOf(q.out||q.type==='out'||S.rows.some(r=>r.school===q.school&&isOut(r)),ss)};
  return bizWords(askFix(String(tpl||'').replace(/\{([^{}\s]+)\}/g,(all,k)=>k in m?m[k]:all)));
}
const joinSmsTpl = () => S.joinSms!=null ? S.joinSms : JOIN_SMS_DEFAULT;
const joinSmsOf = q => smsSafe(joinFill(joinSmsTpl(),q)).trim();
/* 문자 발송 시스템용: 이모지·특수 기호를 빼고 한글·영문·숫자·기본 기호만 남김 */
const smsSafe = (t,L) => askFix(t,L).replace(/[·•∙ㆍ]/g,', ').replace(/[「」『』“”]/g,'"').replace(/[‘’]/g,"'").replace(/[–—]/g,'-').replace(/[▶►▷→]/g,'>').replace(/[^\n\x20-\x7E\uAC00-\uD7A3\u3131-\u318E]/g,'').replace(/[ \t]+\n/g,'\n').replace(/ {2,}/g,' ');
const smsBytes = t => [...String(t||'')].reduce((n,c)=>n+(c.charCodeAt(0)<128?1:2),0);
const smsKind = b => b<=90?'단문(SMS)':b<=2000?'장문(LMS)':'2000바이트 초과';
const smsTo = q => { const d=v=>String(v||'').replace(/\D/g,''), m=d(q.mobile), p=d(q.phone); return /^01\d{8,9}$/.test(m)?m:/^01\d{8,9}$/.test(p)?p:''; };
const MAIL_NAME_DEFAULT='충남 1권역 앵커늘봄(호서대학교)', MAIL_REPLY_DEFAULT='iniini@hoseo.edu';

const mailReply = () => S.mailReplyTo!=null?String(S.mailReplyTo).trim():MAIL_REPLY_DEFAULT;
const joinAutoMail = () => S.joinAutoMail!==false;
/* 호서 웹메일 연동(Tampermonkey 「호서대 메일 보내기」 0.4 이상) */
const mbVer = () => document.documentElement.dataset.hsMailBridge==='1' ? (document.documentElement.dataset.hsMailBridgeVer||'0') : '';
const mbOn = () => { const v=mbVer(); return !!v && v.split('.').map(Number).reduce((a,x,i)=>a+x*[1e6,1e3,1][i],0)>=4000; };
const MB_URL = 'docs/hoseo-mail-bridge.user.js';
/* 최신 스크립트 버전: 스크립트를 고쳐 @version을 올리면 여기 숫자도 같이 올림 → 옛 버전을 쓰는 PC에 업데이트 안내가 뜸 */
const BR_LATEST = { mail:'0.5.1', sms:'0.2.2' };
const verN = v => String(v||'0').split('.').map(Number).reduce((a,x,i)=>a+(x||0)*[1e6,1e3,1][i],0);
function brUpdList(){ const L=[], mv=mbVer();
  if(mv&&verN(mv)<verN(BR_LATEST.mail)) L.push(['메일 보내기',mv,BR_LATEST.mail,MB_URL]);
  try{ if(SMS_BR.on&&verN(SMS_BR.ver)<verN(BR_LATEST.sms)) L.push(['문자 보내기',SMS_BR.ver||'?',BR_LATEST.sms,S.ops.smsBridge||'hoseo-sms-bridge.user.js']); }catch(e){}
  return L; }
/* 강사 비밀번호 초기화 요청(로그인 화면에서 강사가 보냄): 관리자 화면 위쪽에 목록, 「초기화」를 누르면 처리 */
function pinReqHtml(){ if(S.ui.role!=='admin'||S.adminOrg) return ''; const L=S.pinReqs||[]; if(!L.length) return ''; const op=S.ui.pinReqOpen!==false;
  return `<div class="notice stack" style="gap:8px;margin:0 0 12px;border-color:var(--accent)"><div class="row between" style="gap:8px;flex-wrap:wrap"><b>강사 비밀번호 초기화 요청 ${L.length}건</b><button class="btn sm" data-act="pinreqfold">${op?'접기':'목록 보기'}</button></div>
   ${op?`<div class="tw"><table class="noenh"><thead><tr><th>강사</th><th>연락처</th><th>구분</th><th>요청 시각</th><th><span class="sr-only">처리</span></th></tr></thead><tbody>${L.map(q=>{ const t=S.instructors.find(x=>x.id===q.id); return `<tr><td class="nowrap"><b>${esc((t&&t.name)||q.name)}</b>${t||q.kind==='iv'?'':' <span class="muted small">(명단에 없음)</span>'}</td><td class="mono small">${esc(fmtPhone((t&&t.phone)||q.phone||''))}</td><td class="small nowrap">${q.kind==='iv'?'신규 강사 (이력서 · 면접 신청)':'강사 로그인'}</td><td class="small nowrap">${esc(String(q.at||'').slice(5,16).replace('-','/'))}</td><td class="nowrap" style="text-align:right"><button class="btn sm pri" data-act="pinreqok" data-t="${esc(q.id)}">초기화</button> <button class="btn sm" data-act="pinreqno" data-t="${esc(q.id)}" title="본인 요청이 아니거나 처리할 필요가 없을 때">반려</button></td></tr>`; }).join('')}</tbody></table></div><div class="small muted">초기화하기 전에 요청한 휴대폰으로 전화해 본인인지 확인하세요. 초기화하면 강사가 같은 이름·연락처로 다시 로그인(신규 강사는 「신청 확인」)할 때 처음 넣은 번호가 새 비밀번호가 됩니다. 신청·배정 내역은 그대로 남습니다.</div>`:''}</div>`; }
function brUpdHtml(){ if(S.ui.role!=='admin') return ''; const L=brUpdList(); if(!L.length) return '';
  const key=L.map(x=>x[0]+x[2]).join('|'); try{ if(sessionStorage.getItem('brUpdHide')===key) return ''; }catch(e){}
  return `<div class="notice warn stack" style="gap:6px;margin:0 0 12px"><div class="row between" style="gap:8px;flex-wrap:wrap"><b>Chrome 스크립트를 새 버전으로 업데이트해 주세요</b><button class="btn sm" data-act="brupdhide" data-k="${esc(key)}">닫기</button></div>
   <div class="small">${L.map(x=>`<a href="${esc(x[3])}" target="_blank" rel="noopener"><b>${x[0]} 스크립트 업데이트</b></a> <span class="muted">(지금 ${esc(x[1])} → 새 ${esc(x[2])})</span>`).join(' · ')}</div>
   <div class="small muted">링크를 열고 Tampermonkey 화면에서 「업데이트」를 누른 뒤, 이 화면과 i-ONE·호서 웹메일 탭을 새로고침하면 됩니다.</div></div>`; }
function mbGuideHtml(){ const v=mbVer(), old=v&&!mbOn();
  return `<div class="notice ${old?'warn':'info'} stack" style="gap:8px;margin:0"><div class="row between" style="gap:8px;flex-wrap:wrap"><b>${old?`호서 웹메일 스크립트를 새 버전으로 바꿔 주세요 (지금 ${esc(v)})`:'호서 웹메일 연동 방법'}</b><button class="btn sm" data-act="mbguide">닫기</button></div>
   <ol class="small" style="margin:0;padding-left:18px;line-height:1.8">
    <li><a href="https:/${''}/chromewebstore.google.com/detail/dhdgffkkebhmkfjojejmpbldmpobfkfo" target="_blank" rel="noopener"><b>Tampermonkey</b></a>를 Chrome에 추가합니다. (강사서류에서 이미 쓰고 있으면 건너뜀)</li>
    <li>Chrome 주소창에 <code>chrome:/${''}/extensions</code> → Tampermonkey <b>세부정보</b> → <b>「사용자 스크립트 허용」</b>을 켭니다.</li>
    <li><a href="${MB_URL}" target="_blank" rel="noopener"><b>메일 보내기 스크립트 ${old?'업데이트':'설치'}</b></a>를 열고 「${old?'업데이트':'설치'}」를 누릅니다.</li>
    <li>이 화면을 새로고침하고, 같은 Chrome에서 <b>호서 웹메일(mail.hoseo.edu)</b>에 로그인해 둡니다.</li></ol>
   <div class="small muted">메일은 지금 로그인한 호서 웹메일 계정에서 나가고, 답장도 그 계정으로 옵니다. 사업마다 그 사업 담당자의 호서 메일로 보내집니다.</div></div>`; }
const mailState = q => q.mailedAt?`<span class="lv-ok">메일 보냄 ${esc(String(q.mailedAt).slice(5,16))}</span>`:'<span class="muted">메일 아직 안 보냄</span>';
const jqShown = list => { const k=String(S.ui.jq||'').replace(/\s+/g,''); if(!k) return list; const d=v=>String(v||'').replace(/\s+/g,''); const kd=k.replace(/\D/g,''); return list.filter(q=>d(q.school).includes(k)||d(q.name).includes(k)||d(q.email).includes(k)||(kd.length>=3&&(String(q.phone||'')+String(q.mobile||'')).replace(/\D/g,'').includes(kd))); };
/* 승인된 신청은 학교 담당자 정보(운영자·학교가 고친 최신 값)를 우선해서 보여 주고 보냄 */
const joinCur = q => { if(!q||q.status!=='approved') return q; const c=S.contacts[q.school]; if(!c||!(c.name||c.email||c.phone)) return q;
  const x={...q, name:c.name||q.name, phone:c.phone||q.phone, mobile:c.mobile!=null?c.mobile:q.mobile, email:c.email||q.email}; x.changed=['name','phone','mobile','email'].some(k=>String(x[k]||'')!==String(q[k]||'')); return x; };
function contactEditRow(sch,cols){
  const c=S.contacts[sch]||{};
  return `<tr><td colspan="${cols}"><div class="edbox stack" style="gap:8px"><b>${esc(sch)} 담당자 정보 수정</b>
   <div class="grid4"><label class="f">담당자 이름<input id="spe-name" value="${esc(c.name||'')}"></label><label class="f">내선번호(업무 전화)<input id="spe-phone" value="${esc(c.phone||'')}"></label><label class="f">휴대폰 (선택)<input id="spe-mobile" value="${esc(c.mobile||'')}"></label><label class="f">이메일<input id="spe-email" value="${esc(c.email||'')}"></label></div>${needArea()?`<div class="grid4">${areaField('spe',c,false)}</div>`:''}
   
   <div class="row"><button class="btn sm pri" data-act="spesave" data-s="${esc(sch)}">저장</button><button class="btn sm" data-act="spex">취소</button></div></div></td></tr>`;
}
const jSelected = q => !(S.ui.jSel&&S.ui.jSel[q.id]===false);
const joinLatest = (onlySel) => { const m=new Map(); joinReqs().filter(q=>q.status==='approved'&&nameInScope(q.school)&&(!onlySel||jSelected(q))).sort((a,b)=>String(a.decidedAt).localeCompare(String(b.decidedAt))).forEach(q=>m.set(q.school,joinCur(q))); return [...m.values()].sort((a,b)=>a.school.localeCompare(b.school,'ko')); };
const joinMailOf = q => { const t=joinMailTpl(); return {to:q.email, subject:joinFill(t.subject,q), body:joinFill(t.body,q)}; };
const joinApprovedOf = sch => joinReqs().find(q=>q.school===sch&&q.status==='approved');
const joinSchools = () => S.joinSchools || [...new Map(liveRows().map(r=>[r.school,{school:r.school,region:r.region,approved:!!joinApprovedOf(r.school),out:isOut(r)}])).values()].sort((a,b)=>a.school.localeCompare(b.school,'ko'));
const joinMine = () => S.joinMine || (S.ui.joinMineId ? joinReqs().find(x=>x.id===S.ui.joinMineId) : null);
function copyStr(t,okMsg,failMsg){   /* okMsg: 복사 뒤 알림(없으면 「복사했습니다」) · failMsg: 못 했을 때 알림. 돌려주는 값: 복사됐는지(Promise) */
  const fb=()=>{ const ta=document.createElement('textarea'); ta.value=t; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); let ok=false; try{ ok=document.execCommand('copy'); }catch(e){} ta.remove(); toast(ok?(okMsg||'복사했습니다'):(failMsg||'복사하지 못했습니다. 직접 선택해 복사해 주세요')); return ok; };
  if(navigator.clipboard&&navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(()=>{ toast(okMsg||'복사했습니다'); return true; }).catch(fb);
  return Promise.resolve(fb());
}
function joinRead(){
  const f=S.ui.jf||{}, d=v=>String(v||'').replace(/\D/g,''), x={school:f.school||'',name:(f.name||'').trim(),phone:(f.phone||'').trim(),mobile:(f.mobile||'').trim(),email:(f.email||'').trim(),consent:f.consent||'',share:f.share==='yes'||f.share==='no'?f.share:'',kakao:!!f.kakao,area:String(f.area||'').trim()};
  if(!x.school) return {err:'학교를 골라 주세요'};
  if(needArea()&&!areaOk({area:x.area,areaEtc:f.areaEtc})) return {err:x.area?'지역2(시·군·구)를 골라 주세요':'지역 구분을 골라 주세요'};
  if(!x.name) return {err:'담당자 이름을 입력해 주세요'};
  if(d(x.phone).length<4) return {err:'내선번호(업무 전화)를 입력해 주세요'};
  if(d(x.mobile).length<10||d(x.mobile).length>11) return {err:x.mobile?'휴대폰번호를 확인해 주세요':'휴대폰번호를 입력해 주세요'};
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.email)) return {err:'메일 주소를 확인해 주세요'};
  if(x.consent!=='yes') return {err:'개인정보 수집·이용에 동의해 주세요'};
  return {info:x};
}
/* 학교 담당자: 대표 링크로 들어와 접속 신청 */
function viewJoin(){
  const u=S.ui, f=u.jf||(u.jf={school:'',name:'',phone:'',mobile:'',email:'',consent:''}), m=joinMine(), ss=season();
  const head='';
  const ask=tHelp(false,true);
  if(m){
    const st=JST[m.status]||JST.pending;
    const body = m.status==='approved'
      ? `<div class="notice good"><b>승인되었습니다.</b> 아래가 <b>${esc(m.school)} 전용 확인 링크</b>입니다. 학급 정보 입력과 이후 진행 상황 확인은 모두 이 링크로 들어오시면 됩니다.</div>
         ${m.link?`<div class="jlink"><div class="small muted">학교 전용 링크</div><div class="row" style="gap:6px;flex-wrap:nowrap"><input id="jmylink" readonly value="${esc(m.link)}" style="flex:1;min-width:0" aria-label="학교 전용 링크" onclick="this.select()"><button class="btn" data-act="copytext" data-t="${esc(m.link)}">링크 복사</button></div></div>`:''}
         <div class="row"><button class="btn pri" data-act="jopen">기관 확인 페이지 열기</button></div>
         <ul class="small" style="margin:0;padding-left:18px;line-height:1.7"><li>이 기기에서는 <b>접속 신청 주소로 다시 들어오면 바로 기관 페이지가 열립니다.</b> 다른 PC나 휴대폰에서는 접속 신청 주소에서 기관을 고른 뒤 이름과 메일 주소(또는 휴대폰번호)로 들어올 수 있습니다.</li><li>안내 메일은 학교 메일 환경에 따라 도착하지 않거나 스팸함으로 갈 수 있습니다. 메일을 기다리지 않으셔도 됩니다.</li><li>이 링크는 이 학교 전용입니다. 학교 밖으로 공유하지 말아 주세요.</li></ul><div class="row small" style="gap:8px;border-top:1px dashed var(--line);padding-top:10px;margin-top:4px;align-items:center"><button class="btn sm" data-act="jnew">처음 신청 화면으로</button></div>`
      : m.status==='revoked'
      ? `<div class="notice bad"><b>승인이 취소되었습니다.</b> 이전에 받은 확인 링크는 더 이상 열리지 않습니다. 필요하면 다시 신청해 주세요.</div><div class="row"><button class="btn pri" data-act="jnew">다시 신청하기</button></div>`
      : m.status==='rejected'
      ? `<div class="notice bad"><b>신청이 반려되었습니다.</b>${m.reason?` 사유: ${esc(m.reason)}`:''}</div><div class="row"><button class="btn pri" data-act="jnew">다시 신청하기</button></div>`
      : `<div class="notice"><b>접속 신청이 완료되었습니다.</b> 운영기관(호서대학교)이 학교와 담당자를 확인한 뒤 승인합니다.</div>
         <div class="jlink stack" style="gap:6px"><div><b>승인 후 확인 방법</b></div>
          <div class="small">승인되면 <b>지금 이 주소(접속 신청 링크)로 다시 들어오시면 바로 기관 페이지가 열립니다.</b> 메일을 기다리지 않으셔도 됩니다.</div>
          <div class="row" style="gap:6px;flex-wrap:nowrap"><input readonly value="${esc(joinUrl())}" style="flex:1;min-width:0" aria-label="접속 신청 링크" onclick="this.select()"><button class="btn sm" data-act="copytext" data-t="${esc(joinUrl())}">주소 복사</button></div>
          <ul class="small muted" style="margin:0;padding-left:18px;line-height:1.7"><li>신청하신 <b>같은 PC · 같은 브라우저</b>로 열어야 승인 결과가 보입니다. (인터넷 사용 기록을 지우면 보이지 않을 수 있습니다)</li><li>승인 안내 메일도 보내 드리지만, 학교 메일 환경에 따라 도착하지 않을 수 있습니다.</li><li>다른 PC나 휴대폰에서는 이 주소에서 기관을 고른 뒤, 신청 때 입력한 이름과 메일 주소(또는 휴대폰번호)로 들어올 수 있습니다.</li></ul></div>
         <div class="row"><button class="btn" data-act="jrefresh">승인 여부 다시 확인</button><button class="btn sm" data-act="jnew">다른 학교로 새로 신청</button></div>`;
    return `<div class="stack" style="max-width:720px">${head}
     <div class="panel stack"><div class="row between"><h3>${esc(m.school)}</h3><span class="pill st-${st[1]==='ok'?'final':st[1]==='warn'?'wait':'cancel'}">${st[0]}</span></div>
      <dl class="kv small"><dt>담당자</dt><dd>${esc(m.name)}</dd><dt>내선번호</dt><dd class="mono">${esc(m.phone)}</dd>${m.mobile?`<dt>휴대폰</dt><dd class="mono">${esc(m.mobile)}</dd>`:''}<dt>메일</dt><dd>${esc(m.email)}</dd><dt>신청 시각</dt><dd>${esc(m.atStr||'')}</dd></dl>
      ${body}</div>${ask}</div>`;
  }
  const regOf=x=>{ let g=String(x.region||'').trim(); if(!g||g===x.school||/센터|돌봄|아동|복지|교실/.test(g)) g=/아산/.test(x.school)?'아산':/천안/.test(x.school)?'천안':''; return g.replace(/시$/,'')||'지역 미확인'; };
  const all=joinSchools().map(x=>({...x,region:regOf(x)})), hasOut=!noScope()&&all.some(x=>x.out), list=hasOut?all.filter(x=>!!x.out===(u.jType==='out')):all, RO=['천안','아산'], regs=[...new Set(list.map(x=>x.region))].sort((a,b)=>((RO.indexOf(a)+1)||9)-((RO.indexOf(b)+1)||9)||(a==='지역 미확인')-(b==='지역 미확인')||a.localeCompare(b,'ko'));
  const nS=all.filter(x=>!x.out).length, nO=all.filter(x=>x.out).length, picked=!hasOut||u.jPicked, isO=u.jType==='out';
  const icS='<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M24 6 4 16v4h40v-4L24 6Z" fill="currentColor" opacity=".9"/><rect x="8" y="22" width="32" height="18" rx="2" fill="currentColor" opacity=".25"/><rect x="12" y="25" width="5" height="6" fill="currentColor"/><rect x="21.5" y="25" width="5" height="15" fill="currentColor"/><rect x="31" y="25" width="5" height="6" fill="currentColor"/><rect x="4" y="40" width="40" height="3" fill="currentColor"/></svg>';
  const icO='<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M24 7 5 22h5v19h28V22h5L24 7Z" fill="currentColor" opacity=".25"/><path d="M24 7 5 22h5l14-11 14 11h5L24 7Z" fill="currentColor"/><circle cx="19" cy="29" r="3.2" fill="currentColor"/><circle cx="29" cy="29" r="3.2" fill="currentColor"/><path d="M13.5 40c0-4 2.5-6.5 5.5-6.5s5.5 2.5 5.5 6.5M23.5 40c0-4 2.5-6.5 5.5-6.5s5.5 2.5 5.5 6.5" fill="currentColor"/></svg>';
  const chooser=hasOut?`<div class="panel stack jtype-p"><h3>어디에서 신청하시나요?</h3>
    <div class="jtype">
     <button class="jt jt-s ${picked&&!isO?'on':''}" data-act="jtype" data-v="" aria-pressed="${picked&&!isO}">${icS}<span><b>초등학교</b><small>○○초등학교 늘봄·방과후 담당 선생님</small></span></button>
     <button class="jt jt-o ${picked&&isO?'on':''}" data-act="jtype" data-v="out" aria-pressed="${picked&&isO}">${icO}<span><b>학교밖 기관</b><small>지역아동센터 · 다함께돌봄센터 · 돌봄센터 등</small></span></button>
    </div>
    <div class="jfind"><label class="small muted" for="jf-find">어느 쪽인지 헷갈리면 기관 이름으로 찾아 보세요</label><input id="jf-find" placeholder="기관 이름 일부 (예: 백석, 꿈자리)" autocomplete="off"><div id="jf-found" class="jfound"></div></div></div>`:'';
  if(!picked) return `<div class="stack" style="max-width:720px">${head}
   <div class="notice"><b>처음이면</b> 기관과 담당자 정보를 입력해 신청해 주세요. 운영기관이 승인하면 그다음부터 담당 기관의 운영 정보를 확인할 수 있습니다.<br><b>이미 승인받았다면</b> 기관을 고른 뒤 이름과 메일 주소(또는 휴대폰번호)로 들어가세요.</div>
   ${instManBox()}
   ${chooser}${ask}</div>`;
  return `<div class="stack" style="max-width:720px">${head}
   <div class="notice"><b>처음이면</b> 기관과 담당자 정보를 입력해 신청해 주세요. 운영기관이 승인하면 그다음부터 담당 기관의 운영 정보를 확인할 수 있습니다.<br><b>이미 승인받았다면</b> 기관을 고른 뒤 이름과 메일 주소(또는 휴대폰번호)로 들어가세요.</div>
   ${instManBox()}
   ${hasOut?`<div class="jsel ${isO?'jsel-o':'jsel-s'}">${isO?icO:icS}<div><div class="small">신청 구분</div><b>${isO?'학교밖 기관':'초등학교'}</b></div><button class="btn sm" data-act="jtypereset">구분 바꾸기</button></div>`:''}
   <div class="panel stack">
    <label class="f">학교 *<select id="jf-school" data-jf="school"><option value="">학교를 골라 주세요</option>${regs.map(g=>`<optgroup label="${esc(g)}">${list.filter(x=>x.region===g).map(x=>`<option value="${esc(x.school)}" ${f.school===x.school?'selected':''}>${esc(x.school)}${x.approved?' (승인 완료 · 담당자는 여기서 들어가기)':''}</option>`).join('')}</optgroup>`).join('')}</select></label>
    ${(all.find(x=>x.school===f.school)||{}).approved?`<div class="notice good">이 기관은 담당자 승인이 끝났습니다. <b>승인받은 담당자</b>라면 신청 때 입력한 이름과 메일 주소(또는 휴대폰번호)로 바로 들어갈 수 있습니다.</div>
    <div class="fgrid"><label class="f">담당자 이름<input id="jr-name" autocomplete="name"></label>
     <label class="f" style="grid-column:span 2">신청 때 입력한 메일 주소 또는 휴대폰번호<input id="jr-key" placeholder="name@example.com 또는 010-0000-0000" autocomplete="off"></label></div>
    <div class="row" style="justify-content:flex-end"><button class="btn pri" data-act="jreenter">기관 페이지 들어가기</button></div>
    <div class="small muted">담당자가 바뀌었거나 입력한 정보가 기억나지 않으면 아래 문의처로 연락해 주세요.</div>
   </div>`:`    ${needArea()?`<div class="fgrid">${areaField('jf',f,true)}</div>`:''}
    <div class="fgrid"><label class="f">담당자 이름 *<input id="jf-name" data-jf="name" value="${esc(f.name)}" autocomplete="name"></label>
     <label class="f">내선번호 (업무 전화) *<input id="jf-phone" data-jf="phone" value="${esc(f.phone)}" placeholder="041-000-0000" inputmode="tel" autocomplete="off"></label>
     <label class="f">휴대폰번호 *<input id="jf-mobile" data-jf="mobile" value="${esc(f.mobile)}" placeholder="010-0000-0000" inputmode="tel" autocomplete="off"></label>
     <label class="f" style="grid-column:span 2">메일 주소 *<input id="jf-email" data-jf="email" type="email" value="${esc(f.email)}" placeholder="name@example.com" inputmode="email" autocomplete="email"></label></div>
    <div class="small muted">업무 메일, 네이버·다음 등 개인 메일 모두 쓸 수 있습니다. 확인 링크를 받을 주소를 적어 주세요.</div>
    <div class="conds"><div class="conds-h"><span>개인정보 수집·이용 동의 (필수)</span>${f.consent==='yes'?'<span class="lv-ok">동의함</span>':''}</div>
     <div style="padding:10px 12px"><dl class="kv small"><dt>수집 목적</dt><dd>학교 확인 링크 발송, 앵커늘봄 운영 연락</dd><dt>수집 항목</dt><dd>필수: 담당자 이름, 내선번호(업무 전화), 휴대폰번호, 메일 주소</dd><dt>보유·이용 기간</dt><dd>${esc(S.retention)} 파기</dd><dt>동의 거부 권리</dt><dd>동의하지 않을 수 있습니다. 이 경우 접속 신청이 어려우니 운영기관에 전화로 문의해 주세요.</dd></dl>
      <div class="yn" style="margin-top:8px"><label><input type="radio" name="jf-consent" id="jf-consent-y" data-jf="consent" value="yes" ${f.consent==='yes'?'checked':''}>동의합니다</label><label><input type="radio" name="jf-consent" id="jf-consent-n" data-jf="consent" value="no" ${f.consent==='no'?'checked':''}>동의하지 않습니다</label></div></div></div>
    <div class="conds"><div class="conds-h"><span>개인정보 제3자 제공 동의 (선택)</span>${f.share==='yes'?'<span class="lv-ok">동의함</span>':f.share==='no'?'<span class="muted">동의하지 않음</span>':''}</div>
     <div style="padding:10px 12px"><dl class="kv small"><dt>제공받는 자</dt><dd>해당 학교(기관) 수업에 배정된 강사</dd><dt>제공 목적</dt><dd>수업 준비·운영 연락</dd><dt>제공 항목</dt><dd>담당자 이름, 내선번호, 휴대폰번호</dd><dt>보유·이용 기간</dt><dd>해당 차수 수업 종료 시까지</dd><dt>동의 거부 권리</dt><dd>동의하지 않아도 됩니다. 이 경우 강사는 이 수업의 운영 대학 담당자를 통해 연락합니다.</dd></dl>
      <div class="yn" style="margin-top:8px"><label><input type="radio" name="jf-share" id="jf-share-y" data-jf="share" value="yes" ${f.share==='yes'?'checked':''}>동의합니다</label><label><input type="radio" name="jf-share" id="jf-share-n" data-jf="share" value="no" ${f.share==='no'?'checked':''}>동의하지 않습니다</label></div></div></div>
    ${formCfg(u.jType==='out'?'out':'school').kakao?`<div class="conds"><div class="conds-h"><span>${esc(ss.name)} 단체 카톡방 입장 안내</span>${f.kakao?'<span class="lv-ok">입장함</span>':''}</div>
     <div style="padding:10px 12px" class="stack"><div class="small">일정 변경, 강사 배정, 서류 제출 같은 <b>운영 공지는 단체 카톡방과 이메일로 안내</b>합니다. 꼭 입장해 주세요. 입장 후 "○○초 입장했습니다"라고 남겨 주시면 확인이 쉽습니다.</div>
      ${kakaoOf(u.jType==='out',ss)?`<div class="row"><a class="btn sm" href="${esc(kakaoOf(u.jType==='out',ss))}" target="_blank" rel="noopener">카톡방 입장하기 ${ico('ext')}</a><span class="mono small" style="word-break:break-all">${esc(kakaoOf(u.jType==='out',ss))}</span></div>`:''}
      <label class="row small"><input type="checkbox" id="jf-kakao" data-jf="kakao" ${f.kakao?'checked':''}> 단체 카톡방에 입장했습니다</label></div></div>`:''}
    <div class="row" style="justify-content:flex-end"><button class="btn pri" data-act="jsubmit">접속 신청하기</button></div>
   </div>`}
   <div class="small muted">${isO?'기관':'학교'}이 목록에 없으면 위 「구분 바꾸기」로 다른 구분에서 찾아보거나 운영기관에 문의해 주세요. 한 기관에는 담당자 한 명만 승인됩니다.</div>${ask}</div>`;
}
/* 운영기관 현황 탭: 접속 신청 승인 */
function joinPanel(){
  const all=joinReqs().filter(q=>nameInScope(q.school)), u=S.ui, pend=all.filter(q=>q.status==='pending'), done=all.filter(q=>q.status==='approved').sort((a,b)=>String(b.decidedAt).localeCompare(String(a.decidedAt))).map(joinCur), rej=all.filter(q=>q.status==='rejected'), rev=all.filter(q=>q.status==='revoked').sort((a,b)=>String(b.revokedAt).localeCompare(String(a.revokedAt)));
  const d=v=>String(v||'').replace(/\D/g,'');
  const cmp=q=>{ const c=S.contacts[q.school]; if(!c||!c.name) return '<span class="muted">등록된 담당자 없음</span>';
    const same=c.name===q.name||(d(c.phone)&&d(c.phone)===d(q.phone))||(c.mobile&&d(c.mobile)===d(q.mobile));
    return same?'<span class="lv-ok">기존 담당자와 같음</span>':`<span class="lv-warn">기존 담당자와 다름</span><div class="muted">기존: ${esc(c.name)} ${esc(c.phone||'')}</div>`; };
  const dup=q=>{ const n=pend.filter(x=>x.school===q.school&&x.id!==q.id).length; return n?`<div class="lv-warn">같은 학교 신청 ${n}건 더</div>`:''; };
  const phones=q=>`<span class="mono">${esc(q.phone)}</span>${q.mobile?`<br><span class="mono">${esc(q.mobile)}</span> <span class="muted">휴대폰</span>`:''}`;
  return `<div class="panel stack joinp"><div class="row between" style="align-items:flex-start"><div><h3>신청 목록 ${pend.length?`<span class="chip app">승인 대기 ${pend.length}</span>`:''}</h3></div>
    <div class="row"><button class="btn sm pri" data-act="jxls" ${joinLatest(true).length?'':'disabled'}>일괄 발송 엑셀 (선택 ${joinLatest(true).length}곳)</button>${(()=>{ const n=joinLatest(true).filter(q=>smsTo(q)).length; return smsBrBtn('smsjoinsel',n,`선택 학교 문자 보내기 (${n}곳)`); })()}</div></div>
   <div class="row small"><span class="muted">대표 주소</span><span class="mono" style="word-break:break-all">${esc(joinUrl())}</span><button class="btn sm" data-act="copytext" data-t="${esc(joinUrl())}">주소 복사</button>${S.joinSchools===undefined&&typeof persist!=='function'?'<button class="btn sm" data-act="role" data-v="join">신청 화면 미리 보기</button>':''}<span id="joinmsg" class="muted"></span></div>
   ${pend.length?`${(()=>{ const pk=joinPicked(pend); return `<div class="row jpick"><span class="small muted">승인 대기 ${pend.length}곳 · ${pk.length}곳 선택</span><button class="btn sm pri" data-act="joksel" ${pk.length?'':'disabled'}>선택 승인 (${pk.length}곳)</button></div>`; })()}<div class="tw"><table><thead><tr><th><input type="checkbox" id="jpick-all" aria-label="승인 대기 모두 선택" ${pend.every(q=>(S.ui.jPick||{})[q.id])?'checked':''}></th><th>학교</th><th>신청자</th><th>연락처</th><th>메일</th><th>신청 시각</th><th>확인</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>
    ${pend.map(q=>`<tr><td><input type="checkbox" data-jpick="${q.id}" aria-label="${esc(q.school)} 선택" ${(S.ui.jPick||{})[q.id]?'checked':''}></td><td class="nowrap"><b>${esc(q.school)}</b>${dup(q)}</td><td class="nowrap">${esc(q.name)}</td><td class="small nowrap">${phones(q)}</td><td class="small" style="word-break:break-all">${esc(q.email)}<div class="muted">강사 제공 ${q.share==='yes'?'동의':q.share==='no'?'미동의':'미선택'} · 카톡방 ${q.kakao?'입장':'미입장'}</div></td><td class="small mono nowrap">${esc(q.atStr||'')}</td><td class="small">${cmp(q)}</td>
     <td class="nowrap">${u.jRej===q.id?`<div class="stack" style="gap:6px;min-width:200px"><input id="jrej-why" placeholder="반려 사유 (학교에 보임)" value=""><div class="row"><button class="btn sm" data-act="jno2" data-id="${q.id}">반려 확정</button><button class="btn sm" data-act="jnox">취소</button></div></div>`
      :joinApprovedOf(q.school)?`<div class="small lv-warn" style="max-width:220px">이미 승인된 담당자(${esc(joinApprovedOf(q.school).name)})가 있습니다. 바꾸려면 그 승인을 먼저 취소하세요.</div><button class="btn sm" data-act="jno" data-id="${q.id}">반려</button>`
      :`<button class="btn sm pri" data-act="jok" data-id="${q.id}">승인</button> <button class="btn sm" data-act="jno" data-id="${q.id}">반려</button>`}</td></tr>`).join('')}</tbody></table></div>`
    :'<div class="small muted">승인을 기다리는 신청이 없습니다.</div>'}
   ${!done.length?'<div class="small muted">승인한 학교가 아직 없습니다.</div>':''}
   ${done.length?`<details class="instfold" data-uiopen="joinDoneOpen" ${u.joinDoneOpen!==false?'open':''}><summary><b>승인한 학교 ${done.length}건</b> ${qt(['체크한 학교를 「일괄 발송 엑셀」로 한 번에','또는 「메일 보내기」로 하나씩','문자 내용은 「내용 보기」에서 복사'])}</summary>
    ${(()=>{ const n=jqShown(done).length; return `<div class="row" style="margin-top:8px;gap:8px"><input id="jq-done" placeholder="학교 · 담당자 · 연락처 · 메일 검색" value="${esc(u.jq||'')}" style="flex:1 1 240px;max-width:420px" aria-label="승인한 학교 검색"><span class="small muted">${u.jq?`${n}건 찾음 / 전체 ${done.length}건`:`전체 ${done.length}건`}</span>${u.jq?'<button class="btn sm" data-act="jqclear">검색 초기화</button>':''}</div>`; })()}
    <div class="tw" style="margin-top:8px;max-height:420px;overflow:auto"><table><thead><tr><th><input type="checkbox" id="jsel-all" aria-label="전체 선택" ${done.every(jSelected)?'checked':''}></th><th>학교</th><th>담당자</th><th>연락처</th><th>메일</th><th>승인 시각</th><th>확인 링크</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>
    ${jqShown(done).length?'':`<tr><td colspan="8" class="muted">「${esc(u.jq||'')}」에 맞는 승인 학교가 없습니다.</td></tr>`}${jqShown(done).map(q=>{const L=schoolLinkOf(q.school);return `<tr><td><input type="checkbox" id="jsel-${q.id}" data-jsel="${q.id}" aria-label="${esc(q.school)} 선택" ${jSelected(q)?'checked':''}></td><td class="nowrap"><b>${esc(q.school)}</b>${smsTo(q)?'':'<div class="small lv-warn">휴대폰 없음 · 메일로</div>'}</td><td class="nowrap">${esc(q.name)}${q.changed?' <span class="chip" title="신청서 내용에서 고친 정보">수정됨</span>':''}<div><button class="lnk small" data-act="spedit" data-s="${esc(q.school)}">정보 수정</button></div></td><td class="small nowrap">${phones(q)}</td><td class="small nowrap">${esc(q.email)}<div>${mailState(q)}</div>${q.smsAt?`<div class="lv-ok">문자 보냄 ${esc(q.smsAt)}</div>`:''}</td><td class="small mono nowrap">${esc(q.decidedAt||'')}</td>
     <td class="small mono" style="word-break:break-all;min-width:180px">${esc(L||'-')}</td><td class="nowrap">${L?`<button class="btn sm" data-act="copytext" data-t="${esc(L)}">링크 복사</button> `:''}<button class="btn sm pri" data-act="jsend" data-id="${q.id}">${q.mailedAt?'메일 다시 보내기':'메일 보내기'}</button> ${smsTo(q)?smsBrBtn('smsjoin',1,q.smsAt?'문자 다시 보내기':'문자 보내기',`data-id="${q.id}"`)+' ':''}<button class="btn sm" data-act="jmail" data-id="${q.id}">내용 보기</button> <button class="btn sm" data-act="jrevoke" data-id="${q.id}">승인 취소</button></td></tr>${u.spEdit===q.school?contactEditRow(q.school,8):''}${u.jRev===q.id?`<tr><td colspan="8"><div class="notice bad stack" style="gap:8px"><div><b>${esc(q.school)} · ${esc(q.name)} 승인을 취소할까요?</b> 지금까지 보낸 링크는 바로 막힙니다. ${qt('취소하면 이 학교는 다시 접속 신청 가능')}</div>
      <label class="row small"><input type="checkbox" id="jrev-clear" checked> 학교 담당자 정보(${esc(q.name)} ${esc(q.phone)})도 삭제 <span class="muted">· 테스트 승인이었다면 체크</span></label>
      <div class="row"><button class="btn sm pri" data-act="jrevoke2" data-id="${q.id}">승인 취소 확정</button><button class="btn sm" data-act="jrevokex">그대로 두기</button></div></div></td></tr>`:''}`;}).join('')}</tbody></table></div></details>`:''}
   ${rev.length?`<details class="instfold" data-uiopen="joinRevOpen" ${u.joinRevOpen?'open':''}><summary><b>승인 취소 ${rev.length}건</b></summary><div class="tw" style="margin-top:8px"><table><thead><tr><th>학교</th><th>담당자</th><th>메일</th><th>승인 시각</th><th>취소 시각</th></tr></thead><tbody>
    ${rev.map(q=>`<tr><td>${esc(q.school)}</td><td>${esc(q.name)}</td><td class="small">${esc(q.email)}</td><td class="small mono">${esc(q.decidedAt||'')}</td><td class="small mono">${esc(q.revokedAt||'')}</td></tr>`).join('')}</tbody></table></div></details>`:''}
   ${rej.length?`<details class="instfold" data-uiopen="joinRejOpen" ${u.joinRejOpen?'open':''}><summary><b>반려 ${rej.length}건</b></summary><div class="tw" style="margin-top:8px"><table><thead><tr><th>학교</th><th>신청자</th><th>메일</th><th>사유</th><th>처리 시각</th></tr></thead><tbody>
    ${rej.map(q=>`<tr><td>${esc(q.school)}</td><td>${esc(q.name)}</td><td class="small">${esc(q.email)}</td><td class="small">${esc(q.reason||'-')}</td><td class="small mono">${esc(q.decidedAt||'')}</td></tr>`).join('')}</tbody></table></div></details>`:''}
  </div>`;
}
