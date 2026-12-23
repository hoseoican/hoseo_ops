/* ───────── 우수사례 공모 · 결과 안내 (11.505) ─────────
   단계 4: 선정 확정 뒤 「강사 포털에 결과 공개」(한 번 더 확인) → 강사 포털 「우수사례 공모」 맨 위와 「지금 할 일」에 결과가 보임(점수는 보이지 않음).
   개별 문자: 선정 구분(발표 · 우수 · 미선정)마다 정해진 문구. i-ONE 개별 문자 보내기 · 개별 문자 엑셀 · 보낸 것으로 기록.
   문구 줄바꿈은 공통 표기 규칙(머리 다음 · 문의 앞에만 빈 줄). 심사를 받은 사례(요건 확인)만 대상. 서버: adminBpNotice */
const BP_NT_HEAD = '[호서대학교 ANCHOR 늘봄총괄센터]\n{공모명} 결과 안내\n\n{강사명} 강사님,\n';
const BP_NT = {
  pres: BP_NT_HEAD+'제출하신 「{사례 제목}」이\n우수사례 및 성과공유회 발표 사례로 선정되었습니다.\n성과공유회(2027. 2. 13.) 발표 일정은\n따로 안내드리겠습니다.\n참여해 주셔서 감사합니다.\n\n문의. {문의처}',
  top: BP_NT_HEAD+'제출하신 「{사례 제목}」이\n우수사례로 선정되었습니다.\n시상 내용은 따로 안내드리겠습니다.\n참여해 주셔서 감사합니다.\n\n문의. {문의처}',
  no: BP_NT_HEAD+'우수사례 공모에 참여해 주셔서 감사합니다.\n아쉽게도 이번에는 선정되지 않았습니다.\n제출하신 사례는 성과분석 자료로\n소중히 활용하겠습니다.\n\n문의. {문의처}'
};
const bpNtKind = o => o.sel==='pres'?'pres':o.sel==='top'?'top':'no';
const BP_NTK = {pres:'발표',top:'우수',no:'미선정'};
function bpNtText(o){ const c=BP_A.cfg; return BP_NT[bpNtKind(o)].replace('{공모명}',c.title||'').replace('{강사명}',o.name||'').replace('{사례 제목}',(o.d||{}).title||'').replace('{문의처}',askTxt()); }
const bpNtList = () => (BP_A.list||[]).filter(o=>o.st==='ok'&&o.sel&&!o.test).sort((a,b)=>({pres:0,top:1}[bpNtKind(a)]??2)-({pres:0,top:1}[bpNtKind(b)]??2)||String(a.no).localeCompare(String(b.no)));
const bpTel = o => { const t=(S.instructors||[]).find(x=>x.id===o.tid); return t?digits(mobileOf(t.phone)):''; };
function bpNtPicked(){ const sel=S.ui.bpNtSel||{}; return bpNtList().filter(o=>sel[o.id]); }
function bpNtJobs(){ return bpNtPicked().map(o=>({key:'bp:'+o.id,id:o.id,name:String(o.name||'').replace(/\s+/g,''),phone:bpTel(o),title:'우수사례 결과 안내',body:bpNtText(o)})).filter(j=>/^01\d{8,9}$/.test(j.phone)); }
function bpNoticePanel(){ const c=BP_A.cfg, fx=c.fixed, U=S.ui, sp=l=>`<span class="spin" aria-hidden="true"></span> ${l}`;
  if(!fx) return `<section class="ba-card"><div class="bp-empty">선정을 확정하면 결과 안내를 할 수 있습니다. <button type="button" class="btn sm" data-act="bpstg" data-v="sel">집계 · 선정으로</button></div></section>`;
  const L=bpNtList(), sent=fx.sent||{}, k=U.bpNtK||'', sh=L.filter(o=>!k||(k==='due'?!sent[o.id]:k==='sent'?!!sent[o.id]:bpNtKind(o)===k)), sel=U.bpNtSel||{}, P=bpNtPicked(), J=bpNtJobs(), all=sh.length&&sh.every(o=>sel[o.id]);
  const n=x=>L.filter(o=>x==='due'?!sent[o.id]:x==='sent'?!!sent[o.id]:bpNtKind(o)===x).length, chip=(x,l)=>`<button type="button" data-act="bpntk" data-v="${x}" aria-pressed="${k===x}">${l} ${x?n(x):L.length}</button>`;
  const pv=U.bpNtPv&&L.find(o=>o.id===U.bpNtPv)||P[0]||L[0];
  const portal=fx.notice?`<div class="notice ok" role="status"><b>강사 포털 공개</b> ${esc(bpAt(fx.notice.at))} · ${esc(fx.notice.by||'')} · 강사가 「우수사례 공모」 화면과 「지금 할 일」에서 결과를 봅니다.</div>`
    :`<div class="bp-ntp"><div><b>강사 포털 결과 공개</b><p>공개하면 강사 포털에 결과가 보이고, 선정 확정을 취소할 수 없습니다. 결과 안내일은 ${bpDt(c.notice)}${bpYoil(c.notice)}입니다.</p></div><button type="button" class="btn pri" data-act="bpntopen" ${U.bpNtBusy?'disabled':''}>${U.bpNtBusy==='open'?sp('공개하는 중…'):'강사 포털에 결과 공개…'}</button></div>`;
  const rows=sh.map(o=>{ const tel=bpTel(o); return `<tr class="${pv&&pv.id===o.id?'on':''}"><td><input type="checkbox" data-bpnt="${esc(o.id)}" aria-label="${esc(o.name)} 선택"${sel[o.id]?' checked':''}></td><td class="no">${esc(o.no)}</td><td><button type="button" class="bp-tl" data-act="bpntpv" data-v="${esc(o.id)}" aria-pressed="${!!(pv&&pv.id===o.id)}"><span>${esc(o.name)}</span></button></td><td class="no">${tel?esc(fmtPhone(tel)):'<span class="ba-rq1 n">번호 없음</span>'}</td><td><span class="sl-g ${({pres:'p',top:'u',no:'n'})[bpNtKind(o)]}">${BP_NTK[bpNtKind(o)]}</span></td><td class="tt" title="${esc((o.d||{}).title||'')}">${esc((o.d||{}).title||'')}</td><td class="no">${sent[o.id]?`<span class="ba-st ok">보냄</span> <span class="small muted">${esc(bpAt(sent[o.id]))}</span>`:'<span class="muted">-</span>'}</td></tr>`; }).join('');
  const busy=U.bpNtBusy;
  return `${portal}
   <section class="ba-card" aria-labelledby="bp-nth"><div class="ba-hd"><div><h2 id="bp-nth">개별 문자</h2><p>심사를 받은 사례 ${L.length}건 · 선정 구분마다 정해진 문구가 들어갑니다. 강사 이름을 누르면 오른쪽에 문자가 보입니다. i-ONE 개별 문자로 보내거나 엑셀로 받아 올릴 수 있습니다.</p></div></div>
    <div class="ba-fl"><div class="chips" role="group" aria-label="걸러 보기">${chip('','전체')}${chip('pres','발표')}${chip('top','우수')}${chip('no','미선정')}${chip('due','안내 전')}${chip('sent','보냄')}</div></div>
    <div class="bp-ntg"><div class="ba-tw" tabindex="0" role="region" aria-label="받는 사람"><table class="ba-t noenh"><thead><tr><th scope="col"><input type="checkbox" id="bp-ntall" aria-label="보이는 사람 모두 선택"${all?' checked':''}></th><th scope="col">접수번호</th><th scope="col">강사</th><th scope="col">휴대폰</th><th scope="col">결과</th><th scope="col">사례 제목</th><th scope="col">문자</th></tr></thead><tbody>${rows||'<tr><td colspan="7" class="muted">해당하는 사람이 없습니다.</td></tr>'}</tbody></table></div>
     <aside class="bp-ntv" aria-labelledby="bp-ntvh"><h3 id="bp-ntvh">미리보기${pv?` · ${esc(pv.name)} (${BP_NTK[bpNtKind(pv)]})`:''}</h3><pre>${pv?esc(bpNtText(pv)):''}</pre>${pv?`<span class="small muted">${smsBytes(bpNtText(pv))}바이트 · ${smsKind(smsBytes(bpNtText(pv)))}</span>`:''}</aside></div>
    <div class="sl-bar"><span>선택 ${P.length}명${P.length!==J.length?` · 휴대폰 번호 없음 ${P.length-J.length}명`:''}</span><div class="bf-row">
     <button type="button" class="btn" data-act="bpntxl" ${J.length?'':'disabled'}>개별 문자 엑셀 받기</button>
     <button type="button" class="btn" data-act="bpntmark" ${P.length&&!busy?'':'disabled'}>${busy==='sent'?sp('기록하는 중…'):'보낸 것으로 기록…'}</button>
     <button type="button" class="btn pri" data-act="bpntsend" ${J.length?'':'disabled'}>선택 ${J.length}명 개별 문자 보내기</button></div></div></section>`; }
function bpNtGo(op,ids,msg){ const U=S.ui; U.bpNtBusy=op; render();
  return run('adminBpNotice',ADMIN_KEY,op,ids||[]).then(d=>{ BP_A=d; U.bpNtBusy=''; if(op!=='open') U.bpNtSel={}; render(); toast(msg); }).catch(e=>{ U.bpNtBusy=''; render(); toast(errMsg(e)); }); }
function bpNtAct(a,el){ const U=S.ui, v=el&&el.dataset?el.dataset.v:'';
  switch(a){
    case 'bpntk': U.bpNtK=v; return true;
    case 'bpntpv': U.bpNtPv=v; return true;
    case 'bpntopen': if(!confirm('강사 포털에 결과를 공개할까요?\n공개하면 강사가 결과를 보게 되고, 선정 확정을 취소할 수 없습니다.')) return false; bpNtGo('open',[],'강사 포털에 결과를 공개했습니다'); return false;
    case 'bpntmark': { const P=bpNtPicked(); if(!P.length) return false; if(!confirm(`선택한 ${P.length}명을 「보냄」으로 기록할까요?\n문자를 실제로 보낸 경우에만 기록해 주시기 바랍니다.`)) return false; bpNtGo('sent',P.map(o=>o.id),`${P.length}명을 보낸 것으로 기록했습니다`); return false; }
    case 'bpntxl': { const J=bpNtJobs(); if(!J.length||!smsIndOk(J)) return false;
      loadXL().then(()=>{ const out=XLSX.write(smsIndBook(J),{bookType:'xlsx',type:'array',bookSST:true}), x=document.createElement('a'); x.href=URL.createObjectURL(new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})); x.download=`개별문자_우수사례 결과_${J.length}명_${grToday().replace(/-/g,'')}.xlsx`; document.body.appendChild(x); x.click(); setTimeout(()=>{ URL.revokeObjectURL(x.href); x.remove(); },500);
        toast('i-ONE 「개별메시지/사진 문자발송」에 올린 뒤, 보냈으면 「보낸 것으로 기록」을 눌러 주시기 바랍니다'); }).catch(e=>toast(e.message)); return false; }
    case 'bpntsend': { const J=bpNtJobs(); if(!J.length||!smsIndOk(J)) return false;
      if(!SMS_BR.on||!/^0\.([2-9]|\d{2,})\./.test(SMS_BR.ver||'')){ S.ui.smsBrDlg=true; render(); smsBrPing(); if(SMS_BR.on) toast('문자 보내기 스크립트를 0.2.0 이상으로 업데이트해 주시기 바랍니다'); return false; }
      loadXL().then(()=>{ const b64=XLSX.write(smsIndBook(J),{bookType:'xlsx',type:'base64',bookSST:true});
        smsBrPost({type:'hs-sms-send',mode:'ind',req:'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),label:'우수사례 결과 안내',title:'우수사례 결과 안내',file:b64,fname:`개별문자_우수사례 결과_${J.length}명.xlsx`,jobs:J.map(j=>({key:j.key,name:j.name,phone:j.phone,body:j.body}))});
        toast(`i-ONE 캠퍼스 개별 문자 화면을 엽니다 · ${J.length}명. 미리보기를 확인한 뒤 「전송」을 누르고, 보낸 뒤 「보낸 것으로 기록」을 눌러 주시기 바랍니다`); }).catch(e=>toast(e.message)); return false; }
  }
  return null; }
document.addEventListener('change',e=>{ const t=e.target; if(!t||!S||!S.ui||S.ui.role!=='admin') return;
  if(t.dataset&&t.dataset.bpnt!=null){ S.ui.bpNtSel={...(S.ui.bpNtSel||{}),[t.dataset.bpnt]:t.checked}; render(); return; }
  if(t.id==='bp-ntall'){ const U=S.ui, fx=BP_A&&BP_A.cfg.fixed, sent=(fx&&fx.sent)||{}, k=U.bpNtK||''; U.bpNtSel={...(U.bpNtSel||{})}; bpNtList().filter(o=>!k||(k==='due'?!sent[o.id]:k==='sent'?!!sent[o.id]:bpNtKind(o)===k)).forEach(o=>{ U.bpNtSel[o.id]=t.checked; }); render(); } });
