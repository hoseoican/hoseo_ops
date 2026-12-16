/* ===== 배치 확인: 배치 안내 뒤 강사가 「확인했습니다 / 일정이 안 돼요」를 누름. r.ack[강사id] = {sent 첫 안내, re 마지막 재안내, n 재안내 횟수, v ok·no, at, ts, note}
 * 안내 뒤 24시간 동안 확인이 없으면 재안내, 48시간이면 전화. 재안내는 언제든 다시 보낼 수 있음 ===== */
const ACK_H = {re:24, call:48};
const ackOf = (r,tid) => ((r&&r.ack)||{})[tid]||{};
const ackLab = iso => { if(!iso) return ''; const t=new Date(iso); return isNaN(t)?String(iso):`${t.getMonth()+1}/${t.getDate()} ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}`; };
const ackHrs = iso => { const t=iso?new Date(iso).getTime():NaN; return isNaN(t)?-1:Math.max(0,Math.floor((Date.now()-t)/36e5)); };
const ackLive = r => r.status==='final'&&!(r.end&&r.end<grToday());
function ackState(tid,rows){ const R=rows.filter(ackLive); if(!R.length) return {k:'none',R,pend:[]};
  const A=R.map(r=>ackOf(r,tid)), no=R.filter(r=>ackOf(r,tid).v==='no');
  if(no.length) return {k:'no',R,pend:R.filter(r=>!ackOf(r,tid).v),no,note:no.map(r=>ackOf(r,tid).note).filter(Boolean).join(' / '),at:ackOf(no[0],tid).at||''};
  if(A.every(a=>a.v==='ok')) return {k:'ok',R,pend:[],at:A.map(a=>a.ts||'').sort().pop()};
  const pend=R.filter(r=>ackOf(r,tid).v!=='ok'), sent=pend.map(r=>ackOf(r,tid).sent).filter(Boolean).sort();
  if(!sent.length) return {k:'pre',R,pend};
  const h=ackHrs(sent[0]), re=pend.map(r=>ackOf(r,tid).re||'').sort().pop(), n=Math.max(0,...pend.map(r=>+ackOf(r,tid).n||0));
  return {k:h>=ACK_H.call?'call':h>=ACK_H.re?'resend':'wait',R,pend,h,sent:sent[0],re,n};
}
const ackX = x => ackState(x.t.id,x.items.map(i=>i.r));
/* 배치 안내를 보냈을 때(문자 스크립트 · 엑셀 다운로드 · 직접 표시) 첫 안내 시각, 재안내면 횟수를 학급에 남김 */
function ackMark(tid,rows,re,force){ const iso=new Date().toISOString(); let ch=0;
  rows.filter(ackLive).forEach(r=>{ const o={...ackOf(r,tid)}; if(o.v) return; if(re){ o.re=iso; o.n=(+o.n||0)+1; if(!o.sent) o.sent=iso; } else if(!o.sent||(force&&!o.n)) o.sent=iso; else return; r.ack={...(r.ack||{}),[tid]:o}; ch++; });
  if(ch){ try{ save(); }catch(_){} } return ch; }
const ackSentLab = x => { const s=x.items.map(i=>ackOf(i.r,x.t.id).sent).filter(Boolean).sort()[0]; return s?ackLab(s):''; };
function ackCell(x,k){ const s=ackX(x), id=esc(x.t.id), rb=lab=>`<button class="lnk" data-act="ackre1" data-k="${k}" data-v="${id}">${lab}</button>`;
  if(s.k==='none') return '<span class="muted">-</span>';
  if(s.k==='ok') return `<span class="ack ok">확인</span> <span class="muted">${esc(ackLab(s.at))}</span>`;
  if(s.k==='no') return `<span class="ack bad">일정 불가</span> <span class="muted">${esc(s.at)}</span>${s.note?`<div class="ack-note">${esc(s.note)}</div>`:''}`;
  if(s.k==='pre') return `<span class="ack mute">안내 전</span> <button class="lnk" data-act="ackpre" data-k="${k}" data-v="${id}">안내함으로 표시</button>`;
  const reN=s.n?` · 재안내 ${s.n}회`:'';
  if(s.k==='wait') return `<span class="ack mute">미확인 ${s.h}시간</span><span class="muted">${reN}</span> ${rb('재안내')}`;
  if(s.k==='resend') return `<span class="ack warn">재안내 필요</span> <span class="muted">${s.h}시간${reN}</span> ${rb('재안내')}`;
  return `<span class="ack bad">전화 필요</span> <span class="muted">${s.h}시간${reN}</span> ${rb('재안내')}`;
}
const ACK_F = {ok:['ok'],un:['pre','wait','resend','call'],no:['no'],call:['call'],resend:['resend']};
const ackF = k => ACK_F[(S.ui.ackF||{})[k]] ? (S.ui.ackF||{})[k] : '';
const ackShown = (k,L) => { const f=ackF(k); return f?L.filter(x=>ACK_F[f].includes(ackX(x).k)):L; };
const ackNeed = k => instSmsList(k==='asst'?'asst':undefined).filter(x=>['wait','resend','call'].includes(ackX(x).k));
/* 미확인 재안내 문구: S.ops.ackRe (관리자 수정). 자리표시자 {기관} {강사명} {역할} {수업목록} {접속주소} {문의} */
const ACKRE_DEF='[{기관}] {강사명} {역할}님, 아래 수업 배치를 아직 확인하지 않으셨습니다.\n{수업목록}\n\n강사 페이지에 접속해 「확인했습니다」를 눌러 주세요. 일정이 어려우면 「일정이 안 돼요」를 누르고 사유를 남겨 주세요.\n{접속주소}\n{문의}';
const ACKRE_KEYS=['기관','강사명','역할','수업목록','접속주소','문의'];
const ackReTpl = () => { const t=(S.ops||{}).ackRe; return t&&String(t).trim()?String(t):ACKRE_DEF; };
function ackReText(x,kind,tpl){ const L=x.items.filter(i=>ackLive(i.r)&&ackOf(i.r,x.t.id).v!=='ok').map(({r})=>`- ${r.school} ${clsName(r)} (${md(r.start)}~)`).join('\n');
  const url=S.webAppUrl?S.webAppUrl+(kind==='asst'?'?r=asst':'?r=teacher')+(curBiz()!=='anchor'?'&b='+curBiz():''):'';
  const v={기관:curBiz()==='anchor'?myOrgS():bizOf(curBiz()).name,강사명:x.t.name,역할:kind==='asst'?'보조강사':'강사',수업목록:L,접속주소:url,문의:askLine(askRowsP(x.items.map(i=>i.r)))};
  const t=String(tpl!=null?tpl:ackReTpl()).split('\n').filter(l=>{ const ks=l.match(/\{[^{}\s]+\}/g); return !ks||l.replace(/\{[^{}\s]+\}/g,'').trim()!==''||ks.some(k=>v[k.slice(1,-1)]); }).join('\n');
  return bizWords(smsSafe(t.replace(/\{([^{}\s]+)\}/g,(all,k)=>k in v?v[k]:all).replace(/\n{3,}/g,'\n\n').trim(),askRowsP(x.items.map(i=>i.r)))); }
function ackReEditor(k){ const u=S.ui; if(u.ackReEd!==(k||'main')) return ''; const L=ackNeed(k), x0=L[0]||instSmsList(k==='asst'?'asst':undefined)[0], d=u.ackReDraft!=null?u.ackReDraft:ackReTpl(), pv=x0?ackReText(x0,k,d):'', nb=pv?smsBytes(pv):0;
  return `<div class="stack" style="gap:8px"><div class="row between"><b>미확인 재안내 문구</b><button class="btn sm" data-act="ackreed" data-k="${k}">닫기</button></div>
   <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px"><div class="stack" style="gap:6px"><textarea class="ackretpl" rows="10" style="width:100%;font-family:inherit">${esc(d)}</textarea>
    <div class="small">${ACKRE_KEYS.map(t=>`<button class="chip" data-act="ackreins" data-t="{${t}}">{${t}}</button>`).join(' ')}</div>
    <div class="row" style="gap:6px"><button class="btn sm pri" data-act="ackresave">저장</button><button class="btn sm" data-act="ackredef">기본 문구로 되돌리기</button>${(S.ops||{}).ackReAt?`<span class="small muted">마지막 수정 ${esc(S.ops.ackReAt)}</span>`:''}</div></div>
   <div class="stack" style="gap:6px"><div class="small"><b>미리보기</b> <span class="muted">${x0?esc(x0.t.name)+' · ':''}${nb}바이트 · ${smsKind(nb)}</span></div><pre style="white-space:pre-wrap;background:var(--sunk);border-radius:8px;padding:10px;margin:0;font-family:inherit;font-size:13px">${esc(pv||'미리 볼 강사가 없습니다')}</pre></div></div></div>`; }
const ackReJobs = (k,list) => list.map(x=>({key:`ackre:${k||'main'}:${x.t.id}`,name:x.t.name,phone:mobileOf(x.t.phone),title:'배치 확인 재안내',body:ackReText(x,k)}));
async function ackReXlsx(k,list){ await orgNotesLoad(true); const A=k==='asst', J=list.map(x=>({phone:digits(mobileOf(x.t.phone)||''),name:x.t.name,body:ackReText(x,k)})).filter(j=>/^01\d{8,9}$/.test(j.phone)), msg={set textContent(v){ toast(v); }};
  if(!J.length){ toast('휴대폰 번호가 있는 강사가 없습니다'); return; }
  const base=`${season().name} ${A?'보조강사':'강사'} 배치 확인 재안내 (${J.length}명)`;
  let okd=true;
  if(smsForm()) okd=await sfDown(smsForm(),J,base,msg)===true;
  else { const wb=XLSX.utils.book_new(), ws=XLSX.utils.aoa_to_sheet([['연락처','강사명','문자 내용','바이트','구분']].concat(J.map(j=>{ const n=smsBytes(j.body); return [j.phone,j.name,j.body,n,smsKind(n)]; }))); ws['!cols']=[{wch:14},{wch:10},{wch:80},{wch:8},{wch:10}]; XLSX.utils.book_append_sheet(wb,ws,'문자 발송'); await saveXlsx(wb,base+'.xlsx',msg); okd=!/못했|취소|쓸 수 없/.test(msg.textContent||''); }
  if(okd){ list.forEach(x=>ackMark(x.t.id,x.items.map(i=>i.r),true)); render(); } }
function ackBar(k){ const L=instSmsList(k==='asst'?'asst':undefined); if(!L.length) return '';
  const st=L.map(ackX), c=kk=>st.filter(s=>s.k===kk).length, need=ackNeed(k);
  const f=ackF(k), n=kk=>st.filter(s=>ACK_F[kk].includes(s.k)).length;
  const pill=(kk,lab,cls)=>n(kk)?`<button class="ack ${cls}${f===kk?' on':''}" data-act="ackf" data-k="${k}" data-v="${kk}" aria-pressed="${f===kk}">${lab} ${n(kk)}</button>`:'';
  return `<div class="ackbar"><b>강사 확인</b> <button class="ack all${f?'':' on'}" data-act="ackf" data-k="${k}" data-v="" aria-pressed="${!f}">전체 ${L.length}</button>${pill('ok','확인','ok')}${pill('un','미확인','mute')}${pill('no','일정 불가','bad')}${pill('call','전화 필요','bad')}${pill('resend','재안내 필요','warn')}
    <span style="margin-left:auto" class="row" ><button class="btn sm" data-act="ackreed" data-k="${k}">${S.ui.ackReEd===(k||'main')?'재안내 문구 닫기':'재안내 문구'}</button><button class="btn sm" data-act="ackrexl" data-k="${k}" ${need.length?'':'disabled'}>미확인 재안내 엑셀 (${need.length}명)</button>${smsBrBtn('ackresms',need.length,`미확인 재안내 문자 (${need.length}명)`,`data-k="${k}"`)}</span></div>${ackReEditor(k)}`; }
/* 매칭 화면 상단 알림: 일정 불가 · 전화 필요 */
function ackAlert(){ const bad=[], call=[]; ['main','asst'].forEach(k=>instSmsList(k==='asst'?'asst':undefined).forEach(x=>{ const s=ackX(x); if(s.k==='no') bad.push([k,x,s]); else if(s.k==='call') call.push([k,x,s]); }));
  if(!bad.length&&!call.length) return '';
  const nm=([k,x])=>`<button class="lnk" data-act="ackgo" data-k="${k}">${esc(x.t.name)}${k==='asst'?'(보조)':''}</button>`;
  return `<div class="notice ${bad.length?'bad':''}">${bad.length?`<b>배치 일정 불가 ${bad.length}명</b> · 강사가 일정이 안 된다고 알렸습니다. 배치 조정이 필요합니다: ${bad.map(nm).join(', ')}`:''}${bad.length&&call.length?'<br>':''}${call.length?`<b>배치 확인 ${ACK_H.call}시간 넘게 없음 ${call.length}명</b> · 전화로 확인해 주세요: ${call.map(nm).join(', ')}`:''}</div>`; }
/* 강사 화면: 확인하지 않은 배치 */
/* 강사 첫 화면 배치 확인: 어느 탭이든 맨 위. 사업별로 묶어(사업 색 머리줄 · 사업 문의처) 수업마다 따로 확인, 누르면 안내 팝업 → 저장
   S.ui.tAckAsk = {id, v: ok | no} 팝업, S.ui.tAckBusy 저장 중, S.ui.tAckDet 확인 완료 자세히 */
const tAckRows = t => tLive().filter(r=>(fi(r)===t.id||fa(r)===t.id)&&ackLive(r));
const tAckV = (r,t) => ackOf(r,t.id).v||'';
const tAckWhen = (r,t) => { const a=ackOf(r,t.id); return a.ts?ackLab(a.ts):(a.at||''); };
const bizTitleOf = k => { const I=(S.bizInfo||[]).find(x=>x.k===k), b=bizOf(k)||{}; return (I&&I.name)||b.name||''; };
const bizCtr = c => { c=String(c||'').trim(); return c&&!/대학교/.test(c)?'호서대학교 '+c:c; };
function tAckContact(k,rows){ const I=(S.bizInfo||[]).find(x=>x.k===k)||{}, o=I.ops||(k===curBiz()?S.ops:null)||{};
  if(k==='anchor'){ const og=[...new Set(rows.map(orgOfRow))].filter(x=>ORG_CONTACTS[x]); return (og.length?og:Object.keys(ORG_CONTACTS)).map(x=>`<div><span class="muted">${esc(x)}</span> · ${orgPeopleHtml(x)||`<span class="muted">대표</span> <span class="mono">${esc(ORG_CONTACTS[x].phone)}</span>`}</div>`).join(''); }
  return `<b>${esc(bizCtr(I.center||bizOf(k).center)||'호서대학교')}</b>${o.name?` · ${esc(o.name)}${o.pos?' '+esc(o.pos):''}`:''}${o.phone?` <span class="mono">${esc(o.phone)}</span>`:''}`; }
const tAckLine = (r,t) => { const p=prog(r.prog)||{}; return `${tOrgTag(r)} <b>${esc(r.school)}</b> ${esc(clsName(r))}${fa(r)===t.id&&fi(r)!==t.id?' <span class="small muted">(보조강사)</span>':''}<div class="small muted">${esc(p.name||'')} · ${esc(md(r.start))} ~ ${esc(md(r.end))} · ${esc(daysTxt(r.days))} ${hm(r.ts)}~${hm(r.te)}</div>`; };
function tAckBtns(r,t,sm){ const v=tAckV(r,t);
  if(v==='ok') return `<span class="chip ok">배치 확인 완료</span><div class="small muted" style="margin-top:3px">${esc(tAckWhen(r,t))}</div>`;
  if(v==='no') return `<span class="chip warn">일정 불가 알림</span><div class="small muted" style="margin-top:3px">${esc(tAckWhen(r,t))} · 연락 대기</div>`;
  return `<div class="row ackbtns" style="gap:6px;justify-content:flex-end"><button class="btn ${sm?'sm ':''}pri ackgo" data-act="tack1" data-id="${r.id}" data-v="ok">배치 확인</button><button class="btn ${sm?'sm':''}" data-act="tack1" data-id="${r.id}" data-v="no">일정이 안 돼요</button></div>`; }
function tAckPop(t){ const a=S.ui.tAckAsk; if(!a) return ''; const r=S.rows.find(x=>x.id===a.id); if(!r) return ''; const k=rowBiz(r), on=orgFullName(orgOfRow(r))||'운영 대학', busy=S.ui.tAckBusy, no=a.v==='no';
  return `<div class="ov ovc ${bzCls(k)}" role="dialog" aria-modal="true" aria-label="배치 확인"><div class="ackpop stack" style="gap:10px">
   <div class="row" style="gap:6px"><span class="chip bzchip ${bzCls(k)}">${esc(bizTitleOf(k))}</span></div>
   <b style="font-size:17px">${no?'어떤 일정이 어려운가요?':'이 수업의 배치 일정을 확인하셨나요?'}</b>
   <div class="ackpop-c">${tAckLine(r,t)}</div>
   ${no?`<textarea id="tack-note" rows="3" maxlength="300" placeholder="예: 1/12 수업 불가"></textarea><div class="small muted">${esc(on)}에 전달되며, 확인 후 연락드립니다.</div>`
     :`<div>확인을 누르면 이 수업에 <b>출강하는 것으로 확정</b>되어 ${esc(on)}에 전달됩니다.</div><div class="small muted">배치 확정 이후 개인 사정으로 취소하면 향후 강사 배치에 영향이 있을 수 있습니다. 일정이 어렵다면 「취소」를 누른 뒤 「일정이 안 돼요」를 눌러 주세요.</div>`}
   <div class="row" style="gap:6px;justify-content:flex-end"><button class="btn" data-act="tackx" ${busy?'disabled':''}>취소</button><button class="btn ${no?'danger':'pri ackgo'}" data-act="tacksend" ${busy?'disabled':''}>${busy?'저장 중…':no?`${esc(orgShort(orgOfRow(r))||'운영 대학')}에 알리기`:'확인했습니다'}</button></div>
  </div></div>`; }
function tAckBanner(t){ if(!t) return ''; const R=tAckRows(t); if(!R.length) return '';
  const pend=R.filter(r=>!tAckV(r,t)), no=R.filter(r=>tAckV(r,t)==='no'), ok=R.filter(r=>tAckV(r,t)==='ok');
  const K=[...new Set(R.map(rowBiz))].sort((a,b)=>bzIdx(a)-bzIdx(b)), many=K.length>1, pop=tAckPop(t);
  const det=()=>`<div class="ackd-l">${K.map(k=>{ const L=R.filter(r=>rowBiz(r)===k); return `<div><span class="chip bzchip ${bzCls(k)}">${esc(bizOf(k).name||'')}</span> ${L.map(r=>`${esc(shortSch(r.school))} ${esc(clsName(r))} <span class="muted">${tAckV(r,t)==='ok'?esc(tAckWhen(r,t))+' 확인':'일정 불가 알림'}</span>`).join(' · ')}</div>`; }).join('')}</div>`;
  if(!pend.length&&!no.length) return `<div class="ackb okd"><div class="row between" style="gap:8px"><div class="ackb-ok"><b>배치 확인 완료</b> · 수업 ${ok.length}개 모두 확인했습니다</div><button class="btn sm" data-act="tackdet">${S.ui.tAckDet?'접기':'자세히'}</button></div>${S.ui.tAckDet?det():''}</div>${pop}`;
  if(!pend.length) return `<div class="ackb sent"><div class="ackb-ok">${ok.length?`<b>배치 확인 완료</b> 수업 ${ok.length}개`:''}</div>
    ${no.map(r=>`<div class="ackb-done"><b>일정 불가로 알림</b> ${many?`<span class="chip bzchip ${bzCls(rowBiz(r))}">${esc(bizOf(rowBiz(r)).name||'')}</span> `:''}${esc(shortSch(r.school))} ${esc(clsName(r))}${ackOf(r,t.id).note?` · 「${esc(ackOf(r,t.id).note)}」`:''} → ${tAckContact(rowBiz(r),[r])} 확인 후 연락드립니다.</div>`).join('')}</div>${pop}`;
  return `<div class="ackb ackb2"><div class="row between" style="gap:8px;align-items:baseline"><div class="ackb-h">배치 확인 요청 <span class="chip warn">남은 ${pend.length}건</span></div>${many?`<span class="small muted">사업 ${K.length}개 · 사업마다 문의처가 다릅니다</span>`:''}</div>
    <div class="small">수업마다 일정을 확인하고 「배치 확인」을 눌러 주세요.</div>
    ${K.map(k=>{ const L=R.filter(r=>rowBiz(r)===k), lp=L.filter(r=>!tAckV(r,t)).length;
      return `<section class="ackbz ${bzCls(k)}"><div class="ackbz-h"><b>${esc(bizTitleOf(k))}</b><span>${lp?`확인 필요 ${lp}`:'모두 처리'}</span></div><div class="ackbz-b">
        ${L.map(r=>`<div class="ackbz-r"><div>${tAckLine(r,t)}</div><div style="text-align:right">${tAckBtns(r,t,true)}</div></div>`).join('')}
        <div class="ackbz-c"><span class="muted">문의</span> ${tAckContact(k,L)}</div></div></section>`; }).join('')}</div>${pop}`; }
/* 보조강사 모집: 운영기관이 고른 배치 확정 학급. 다른 강사의 신청 수는 보여 주지 않음 */
function tAsstBox(r,t,inTable){
  const d=aDaysOf(r), ap=(r.aApps||[]).find(a=>a.tid===t.id), cl=teacherClash(t.id,r,true);
  if(ap) return `<span class="chip app">보조강사 신청함</span> <span class="small muted">${esc(ap.at||'')}</span>${canAsstNow()?` <button class="btn sm" data-act="aunapply" data-id="${r.id}">신청 취소</button>`:fa(r)!==S.ui.teacher?`<div class="small lv-warn" style="margin-top:4px">신청 기간이 끝나 직접 취소할 수 없습니다. 취소하려면 ${esc(orgAsk(r))}에게 직접 연락해 주세요.</div>`:''}`;
  if(cl.length){ const how=x=>fi(x)===t.id?'주강사 배정':fa(x)===t.id?'보조강사 배정':(x.aApps||[]).some(z=>z.tid===t.id)?'보조강사 신청':'주강사 신청';
    const L=cl.map(o=>`${shortSch(o.x.school)} ${clsName(o.x)} · ${(prog(o.x.prog)||{}).name||''} · ${hm(o.x.ts)}~${hm(o.x.te)} · ${how(o.x)} · 겹치는 날 ${o.days.length}일(${o.days.slice(0,3).map(md).join(', ')}${o.days.length>3?' 등':''})`);
    return `<span class="chip x" title="${esc(L.join('\n'))}">일정 겹침</span><div class="small" style="margin-top:3px">${cl.map((o,i)=>`<div><b>${esc(shortSch(o.x.school))}</b> ${esc(clsName(o.x))} <span class="muted">${esc(hm(o.x.ts))}~${esc(hm(o.x.te))}</span> <span class="chip ${/배정/.test(how(o.x))?'ok':'app'}">${how(o.x)}</span> <span class="muted">겹치는 날 ${o.days.length}일</span></div>`).join('')}</div>${inTable?'':'<div class="small muted">같은 날 같은 시간 수업이 있어 신청할 수 없습니다. 신청 취소나 배정 조정은 운영 담당자에게 문의해 주세요.</div>'}`; }
  { const {st,w}=asstState(); if(st!=='open') return `<span class="small muted">${st==='before'?`${esc(awTxt(w.from))}부터 신청`:st==='closed'?'신청 마감':'신청 기간 전'}</span>`; }
  if(inTable&&S.ui.taAsk!==r.id) return `<button class="btn sm pri" data-act="taask" data-id="${r.id}">보조강사 신청</button>`;
  return `<div class="stack" style="gap:6px"><label class="row small" style="gap:6px"><input type="checkbox" id="asc-${r.id}"> 보조 참여일 ${d.length}회에 모두 참여할 수 있습니다</label><label class="row small" style="gap:6px;align-items:flex-start"><input type="checkbox" id="asx-${r.id}"> <span><b>배치 확정 이후 개인 사정으로 배치를 취소하면 향후 강사 배치에 영향이 있을 수 있습니다</b>을 확인했습니다</span></label><div class="small muted">참여일: ${d.map(x=>`${md(x)}(${DOWS[dowOf(x)]})`).join(', ')}</div><input id="asn-${r.id}" placeholder="운영기관에 남길 말 (선택)" maxlength="200"><div class="row" style="gap:6px"><button class="btn sm pri" data-act="aapply" data-id="${r.id}">보조강사로 신청</button>${inTable?'<button class="btn sm" data-act="taask" data-id="">닫기</button>':''}</div></div>`;
}
function tAsstPanel(t){
  const L=tLive().filter(r=>tInBiz(r)&&asOk(r)&&r.aOpen&&fi(r)!==t.id&&fa(r)!==t.id); if(!L.length) return '';
  return `<div class="panel stack tasp" style="gap:8px"><h3>보조강사 모집 <span class="muted small" style="font-weight:400">${L.length}개 수업</span></h3>
   ${(()=>{ const {st,w}=asstState(); return st==='open'?`<div class="awb open"><b>${w.round?esc(w.round)+' ':''}보조강사 신청 기간</b> <span>${esc(asstRange(w))}</span>${w.to?` <em>${awLeft(w.to)}</em>`:''}</div>`:st==='before'?`<div class="awb"><b>보조강사 신청은 ${esc(awTxt(w.from))}부터 받습니다.</b><div class="small">신청 기간: ${esc(asstRange(w))} · 지금은 수업 정보만 볼 수 있습니다.</div></div>`:`<div class="awb"><b>${st==='closed'?'보조강사 신청이 마감되었습니다.':'보조강사 신청 기간이 아직 정해지지 않았습니다.'}</b>${st==='closed'?`<div class="small">신청 기간: ${esc(asstRange(w))}</div>`:''}</div>`; })()}
   <div class="small muted">주강사가 정해진 수업의 보조강사 모집 ${qt(['신청하면 운영기관이 검토해 배치','확정되면 「내 신청 · 일정」에 보임'])}</div>
   <div class="tw"><table><thead><tr><th>학교 · 학급</th><th>프로그램</th><th>일정</th><th></th></tr></thead><tbody>${L.map(r=>{ const p=prog(r.prog), ap=(r.aApps||[]).some(a=>a.tid===t.id); return `<tr class="${ap?'applied':''}"><td>${tOrgTag(r)} <button class="lnk" data-act="tdetail" data-id="${r.id}">${esc(shortSch(r.school))}</button> <span class="muted small">${esc(rowGrade(r)||'')} ${esc(clsName(r))}</span></td><td class="small">${esc(p.name)}<div class="muted">${esc(p.field||'')}</div></td><td class="small nowrap">${daysTxt(r.days)} <span class="mono">${hm(r.ts)}~${hm(r.te)}</span><div class="muted">${asRng(r)} · ${aDaysOf(r).length}회</div></td><td>${tAsstBox(r,t,true)}</td></tr>`; }).join('')}</tbody></table></div></div>`;
}
function viewTeacher(){
  const g=tGuard(); if(g) return g;
  if(tRoleA()) return viewTeacherAsst();
  const t=S.instructors.find(x=>x.id===S.ui.tAuth), f=tF(), all=tJobs(t), stars=tStars();
  const shown=tSort(all.filter(j=>tMatch(j,f)),f.sort);
  const hiddenClash=f.hideClash?all.filter(j=>j.cl.length&&!j.ap&&tMatch(j,{...f,hideClash:false})).length:0;
  const applied=tLive().filter(r=>r.apps.some(a=>a.tid===t.id)), assigned=tLive().filter(r=>(fi(r)===t.id||fa(r)===t.id)&&r.status!=='cancel');
  const waiting=applied.filter(r=>!fi(r)&&r.status==='recruit').length, can=all.filter(j=>!j.ap&&!j.cl.length).length;
  const act=tActive(f), rg=tRange(all.map(j=>j.r));
  const cnt=(k,v)=>all.filter(j=>tMatch(j,{...f,[k]:[v]})).length;
  const chips=(k,vals)=>vals.map(([v,l])=>{ const on=f[k].includes(v), n=cnt(k,v); return `<button class="fchip ${on?'on':''}" data-act="tf" data-k="${k}" data-v="${esc(v)}" aria-pressed="${on}" ${!on&&!n?'disabled':''}>${esc(l)} <em>${n}</em></button>`; }).join('');
  const regions=[...new Set(all.map(j=>rgKey(j.r)||'__none'))].sort((a,b)=>(a==='__none')-(b==='__none')||a.localeCompare(b,'ko'));
  const orgs=[...new Set(all.map(j=>orgOfRow(j.r)))].sort((a,b)=>tOrgIdx(a)-tOrgIdx(b));
  const sN=stars.filter(id=>all.some(j=>j.r.id===id)).length;
  const flow=`<ol class="tflow" aria-label="신청 진행 단계">
    <li class="on"><div><b><span class="tno">1</span>수업 선택 · 신청</b><span>${canApplyNow()?`지금 신청할 수 있는 수업 ${can}개${all.length!==can?` · 모집 중 ${all.length}개`:''}`:`${applyState().st==='before'?'신청 기간 전':'신청 마감'} · 모집 수업 ${all.length}개`}</span></div></li>
    <li><button data-act="tgo" data-v="tmine" data-sub="sched"><b><span class="tno">2</span>결과 기다리는 중</b><span>${waiting}개 · 마이페이지에서 보기 ›</span></button></li>
    <li><button data-act="tgo" data-v="tmine" data-sub="sched"><b><span class="tno">3</span>배정 확정 · 수업 일정</b><span>${assigned.length}개 · 마이페이지에서 보기 ›</span></button></li></ol>`;
  const pg=`stack tpage ${tMulti()?bzCls(curBiz()):''}${tSwap('teacher')}`;
  if(!all.length) return `<div class="${pg}">${tTodo(t)}${flow}${tApplyBanner()}
   <div class="panel stack"><b>지금 모집 중인 수업이 없습니다.</b>${applied.length||assigned.length?'<div><button class="btn sm" data-act="tgo" data-v="tmine" data-sub="sched">내 신청 · 일정 보기</button></div>':''}</div></div>`;
  return `<div class="${pg}">
   ${tTodo(t)}
   ${flow}
   ${tApplyBanner()}
   <div class="panel tbar2" aria-label="수업 찾기 조건">
    <div class="tb-search"><input id="tq" type="search" value="${esc(f.q)}" placeholder="학교 이름, 프로그램, 지역, 운영 대학 검색" autocomplete="off" aria-label="검색">${act.length?`<button class="btn sm" data-act="tfreset" title="보는 조건(필터)만 지웁니다">필터 해제 (${act.length})</button>`:''}</div>
    ${(()=>{ const b2=all.filter(j=>tMatch(j,{...f,need:''}));
      return `<div class="tb-row"><span class="tb-l">신청 현황</span><div class="fchips seg">${[['','전체',b2.length],...APP_LV.map(([l],i)=>[String(i),l,b2.filter(j=>j.apps===i).length])].map(([v,l,n])=>`<button class="fchip needc nv${v} ${(f.need||'')===v?'on':''}" data-act="tfneed" data-v="${v}" aria-pressed="${(f.need||'')===v}">${v?'<i></i>':''}${l} <em>${n}</em></button>`).join('')}<span class="tb-hint">미신청 · 보통(1~5명) · 과밀(6명 이상)</span></div></div>`; })()}
    ${orgs.length>1?`<div class="tb-row"><span class="tb-l">운영 대학</span><div class="fchips">${orgs.map(o=>{ const on=f.orgs.includes(o), n=cnt('orgs',o); return `<button class="fchip org og${tOrgIdx(o)} ${on?'on':''}" data-act="tf" data-k="orgs" data-v="${esc(o)}" aria-pressed="${on}" ${!on&&!n?'disabled':''}><i class="odot"></i>${esc(orgShort(o))} <em>${n}</em></button>`; }).join('')}<span class="tb-hint">수업을 운영하는 대학</span></div></div>`:''}
    ${regions.length>1?`<div class="tb-row"><span class="tb-l">지역</span><div class="fchips">${chips('regions',regions.map(v=>[v,v==='__none'?'지역 미상':v]))}</div></div>`:''}
    <div class="tb-row"><span class="tb-l">요일</span><div class="fchips" title="고른 요일에만 수업이 있는 학급을 보여 줍니다">${[1,2,3,4,5].map(d=>{const on=f.dows.includes(d);return `<button class="fchip day ${on?'on':''}" data-act="tf" data-k="dows" data-v="${d}" aria-pressed="${on}">${DOWS[d]}</button>`;}).join('')}<span class="tb-hint">고른 요일에만 수업이 있는 학급</span></div></div>
    <div class="tb-row"><span class="tb-l">분야</span><div class="fchips">${chips('fields',[...new Set(all.map(j=>prog(j.r.prog).field||'기타'))].sort(fieldCmp).map(v=>[v,v]))}</div></div>
    <div class="tb-row"><span class="tb-l">프로그램</span><div class="fchips">${chips('progs',[...new Set(all.map(j=>j.r.prog))].filter(k=>prog(k)).sort((a,b)=>prog(a).name.localeCompare(prog(b).name,'ko')).map(k=>[k,prog(k).name]))}</div></div>
    ${f.open?`
     <div class="tb-row"><span class="tb-l">시작 시각</span><div class="fchips">${chips('bands',TBANDS.map(b=>[b[0],b[1]]))}</div></div>
     <div class="tb-row"><span class="tb-l">가능 기간</span><div class="fdates"><label class="f">이날부터<input type="date" id="tf-from" value="${esc(f.from)}"></label><label class="f">이날까지<input type="date" id="tf-to" value="${esc(f.to)}"></label><span class="tb-hint">수업 기간 전체가 이 안에 드는 학급</span></div></div>
     <div class="tb-row"><span class="tb-l">그 밖에</span><div class="fchips"><label class="row small" style="gap:6px"><input type="checkbox" data-tflag="hideClash" ${f.hideClash?'checked':''}> 내 일정과 겹치는 수업 숨기기</label><label class="row small" style="gap:6px"><input type="checkbox" data-tflag="starOnly" ${f.starOnly?'checked':''}> 관심 수업만</label></div></div>`:''}
    <div class="tb-foot"><button class="btn sm" data-act="tfopen" aria-expanded="${!!f.open}">${f.open?'세부 조건 접기 '+ico('chev','up'):'세부 조건 (시작 시각 · 기간) '+ico('chev')}</button><span class="tb-hint">분야와 상관없이 모든 프로그램에 신청할 수 있습니다.</span></div>
   </div>
    <section class="tres" aria-label="수업 목록">
     <div class="tres-h"><span class="cnt">수업 ${shown.length}개</span><span class="muted small">전체 ${all.length}개 중${hiddenClash?` · 일정 겹침 ${hiddenClash}개 숨김`:''}</span>
      <span class="tres-ctl"><select id="tf-sort" aria-label="정렬">${TSORTS.map(([k,l])=>`<option value="${k}" ${f.sort===k?'selected':''}>${l}</option>`).join('')}</select>
       <span class="seg" role="group" aria-label="보기 방식"><button data-act="tview" data-v="list" class="${f.view!=='tl'?'on':''}" aria-pressed="${f.view!=='tl'}">목록</button><button data-act="tview" data-v="tl" class="${f.view==='tl'?'on':''}" aria-pressed="${f.view==='tl'}">수업일 달력</button></span></span></div>
     ${act.length?`<div class="actf">${act.map(([k,v,l])=>`<button data-act="tfrm" data-k="${k}" data-v="${esc(v)}" aria-label="${esc(l)} 조건 제외">${esc(l)}</button>`).join('')}</div>`:''}
     ${!shown.length?`<div class="panel stack"><span class="muted">조건에 맞는 수업이 없습니다.</span>${act.length?'<div><button class="btn sm" data-act="tfreset" title="보는 조건(필터)만 지웁니다">필터 해제</button></div>':''}${hiddenClash?'':''}</div>`
       :f.view==='tl'?tTimeline(shown,t):tList(shown,rg,f)}
     ${sN?`<div class="cbar"><span>관심 수업 <b>${sN}</b>개</span><button class="btn sm pri" data-act="tcompare">나란히 비교하기</button><button class="btn sm" data-act="tflag" data-k="starOnly">${f.starOnly?'모든 수업 보기':'관심 수업만 보기'}</button><button class="btn sm" data-act="tstarclear">비우기</button></div>`
       :all.length?'':''}
    </section>
  </div>`;
}
/* 같은 학교에 같은 프로그램 학급이 여럿이면 학급 이름을 함께 보여 줍니다 */
const tDup = rs => { const c={}; rs.forEach(r=>{ const k=r.school+'|'+r.prog; c[k]=(c[k]||0)+1; }); return r=>c[r.school+'|'+r.prog]>1; };
const tTag = r => r.label || r.sc.room || r.room || '';
/* 운영 대학 표시: 대학마다 색을 정해 강사 화면 어디서나 같은 색으로 보입니다 */
/* 대학 색: 어디서나 같은 대학은 같은 색 (호서 버건디 · 단국 파랑 · 상명 보라 · 연암 청록 · 유원 황토 · 그 밖 주황) */
const ORG_COLOR=[[/호서/,0],[/단국/,1],[/상명/,2],[/연암/,3],[/유원/,4]];
function tOrgIdx(o){ const s=String(o||''); const m=ORG_COLOR.find(([re])=>re.test(s)); return m?m[1]:5; }
const uTag = (o,label) => o?`<span class="orgtag og${tOrgIdx(o)}" title="${esc(o)}">${esc(label||orgShort(o))}</span>`:'<span class="muted">-</span>';
const uDot = o => `<i class="odot og${tOrgIdx(o)}" aria-hidden="true"></i>`;
const tOrgTag = r => { const o=orgOfRow(r); return `<span class="orgtag og${tOrgIdx(o)}" title="운영 대학">${esc(orgShort(o))}</span>`; };
function tList(js,rg,f){
  const groups=new Map(); js.forEach(j=>{ const k=j.r.school+'|'+orgOfRow(j.r); if(!groups.has(k)) groups.set(k,[]); groups.get(k).push(j); });
  const dd=d=>d?`${md(d)}(${DOWS[dowOf(d)]})`:'-';
  const CL=classLetters(), multi=new Set(Object.entries(CL).filter(([,v])=>v!=='A').map(([id])=>{ const x=S.rows.find(y=>y.id===id); return x?x.school+'|'+x.prog:''; })), letter=r=>multi.has(r.school+'|'+r.prog)?(CL[r.id]||''):'';
  const row=j=>{ const r=j.r, p=prog(r.prog), on=tStars().includes(r.id);
    const st=j.ap?'<span class="chip app">신청함</span>':!canApplyNow(r)?`<span class="muted small">${applyState(r).st==='before'?'신청 전':'신청 마감'}</span>`:j.cl.length?'<span class="chip x">일정 겹침</span>':'<span class="muted small">신청 가능</span>';
    const rq=[...j.req,...tEtc(r)], rqh=rq.length?`<span class="tj-reql">학교 요청</span> ${rq.map(esc).join(' · ')}`:'';
    const inb=r.bundle&&bunRows(r).length>1;
    return `<tr class="tj ${inb?'inbun':''} ${j.ap?'applied':''} ${j.cl.length&&!j.ap?'clash':''}" data-act="tdetail" data-id="${r.id}">
     <td class="tj-star"><button class="star ${on?'on':''}" data-act="tstar" data-id="${r.id}" aria-pressed="${on}" aria-label="관심 수업" title="관심 수업">${on?'담음':'담기'}</button></td>
     <td class="tj-cls"><b>${esc(rowGrade(r)||'-')}</b> <span class="muted small">${esc(r.sc.count||r.expected||'-')}명</span>${letter(r)?` <span class="chip" title="같은 시간에 같은 프로그램이 함께 운영되는 반 구분">${letter(r)}반</span>`:''}</td>
     <td class="tj-prog"><button class="lnk" data-act="tdetail" data-id="${r.id}" ${progCard(p)&&(progCard(p).acts||[]).length?`title="${esc(progCard(p).acts.join(' / '))}"`:''}>${esc(p.name)}</button>${newTag(p)}</td>
     <td class="tj-f" data-l="분야">${esc(p.field||'-')}</td>
     <td class="mono nowrap" data-l="시작일">${dd(r.start)}</td>
     <td class="mono nowrap" data-l="종료일">${dd(r.end)}</td>
     <td class="nowrap" data-l="요일">${daysTxt(r.days)}</td>
     <td class="mono nowrap" data-l="시간">${hm(r.ts)}~${hm(r.te)}</td>
     <td class="mono nowrap" data-l="수업 횟수">${j.n}회 · ${j.n*r.perDay}차시</td>
     <td class="tj-n" data-l="신청 현황">${appBadge(j.apps)}</td>
     <td class="tj-st">${st}</td>
     <td class="tj-go">${inb?'<span class="small bun-note">묶음 수업</span>':`<button class="btn sm j2-go" data-act="tdetail" data-id="${r.id}">${canApplyNow()?'자세히 · 신청 ›':'자세히 ›'}</button>`}</td>${rqh?`<td class="tj-reqm small">${rqh}</td>`:''}</tr>${rqh?`<tr class="tjr ${j.cl.length&&!j.ap?'clash':''}" data-act="tdetail" data-id="${r.id}"><td></td><td colspan="10" class="small">${rqh}</td></tr>`:''}`; };
  let out='';
  const bunHead=(bj)=>{ const r=bj[0].r, n=bj.reduce((a,x)=>a+x.n,0), h=bj.reduce((a,x)=>a+x.n*x.r.perDay,0), ap=bj.every(x=>x.ap);
    return `<tr class="tj-bun" data-act="tdetail" data-id="${r.id}"><td colspan="12"><div class="bun-h"><span class="bun-badge">한 강사 묶음${r.bundle.name?' '+esc(r.bundle.name):''}</span><b>${bj.length}개 수업을 한 강사가 모두 맡습니다</b><span class="small">${esc(r.bundle.why||'학교 요청')} · 묶음 전체 ${n}회 · ${h}차시 · 한 번에 함께 신청</span><span class="bun-act">${ap?'<span class="chip app">묶음 신청함</span>':''}<button class="btn sm ${ap?'':'pri'}" data-act="tdetail" data-id="${r.id}">${canApplyNow()&&!ap?`묶음 ${bj.length}개 함께 신청 ›`:'묶음 자세히 ›'}</button></span></div></td></tr>`; };
  groups.forEach((list)=>{ const r0=list[0].r; out+=`<tr class="tj-sch"><td colspan="12">${tOrgTag(r0)} ${isOut(r0)?'<span class="chip">학교밖</span> ':''}<b>${esc(r0.school)}</b> <span class="muted small">${esc(rgKey(r0)||r0.region||'')} · 모집 ${list.length}개</span></td></tr>`;
    const done=new Set(); list.forEach(j=>{ if(done.has(j.r.id)) return; const g=j.r.bundle&&bunRows(j.r).length>1?list.filter(x=>x.r.bundle&&x.r.bundle.id===j.r.bundle.id):null;
      if(g&&g.length>1){ g.forEach(x=>done.add(x.r.id)); out+=bunHead(g)+g.map(row).join('')+'<tr class="tj-bunend"><td colspan="12"></td></tr>'; } else { done.add(j.r.id); out+=row(j); } }); });
  return `<div class="tw tjt"><table><thead><tr><th></th><th>대상</th><th>수업(프로그램)</th><th>분야</th><th>시작일</th><th>종료일</th><th>요일</th><th>시간</th><th>수업 횟수</th><th>신청 현황</th><th>상태</th><th></th></tr></thead><tbody>${out}</tbody></table></div>`;
}
function tRow(j,dup){ const r=j.r, on=tStars().includes(r.id), tag=dup&&dup(r)?tTag(r):'';
  const st=j.ap?'<span class="chip app">신청함</span>':j.cl.length?'<span class="chip x">일정 겹침</span>':'';
  return `<div class="jr2 ${j.ap?'applied':''} ${j.cl.length&&!j.ap?'clash':''}" data-act="tdetail" data-id="${r.id}">
    <button class="star ${on?'on':''}" data-act="tstar" data-id="${r.id}" aria-pressed="${on}" aria-label="관심 수업" title="관심 수업">${on?'담음':'담기'}</button>
    <div class="j2-main">${tOrgTag(r)} <button class="lnk" data-act="tdetail" data-id="${r.id}">${esc(shortSch(r.school))}</button>${rgKey(r)?` <span class="chip">${esc(rgKey(r))}</span>`:''}${tag?` <span class="j2-tag">${esc(tag)}</span>`:''}<div class="j2-prog">${esc(prog(r.prog).name)}</div></div>
    <div class="j2-st">${st}</div>
    <button class="btn sm j2-go" data-act="tdetail" data-id="${r.id}">자세히 · 신청 ›</button></div>`;
}
/* 수업일 달력: 칸에 마우스를 올리면 날짜와 회차를 바로 보여 줍니다 */
(()=>{ let tip=null; const hide=()=>{ if(tip){ tip.remove(); tip=null; } };
  document.addEventListener('mouseover',e=>{ const c=e.target&&e.target.closest?e.target.closest('.c2 td.on[data-tip]'):null;
    if(!c){ hide(); return; } if(window.matchMedia&&!matchMedia('(hover: hover)').matches) return; if(tip&&tip._for===c) return;
    hide(); tip=document.createElement('div'); tip.className='c2tip'; tip.setAttribute('role','tooltip'); tip.textContent=c.dataset.tip; tip._for=c; document.documentElement.appendChild(tip);
    const r=c.getBoundingClientRect(), w=tip.offsetWidth, h=tip.offsetHeight; const x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2)); let y=r.top-h-6; if(y<8) y=r.bottom+6;
    tip.style.left=x+'px'; tip.style.top=y+'px'; });
  document.addEventListener('scroll',hide,true); })();
function tTimeline(js,t){
  const myr=tLive().filter(r=>r.status!=='cancel'&&(fi(r)===t.id||fa(r)===t.id||(r.apps.some(a=>a.tid===t.id)&&(!fi(r)||fi(r)===t.id))));
  const list=js.filter(j=>!j.ap), all=[...myr,...list.map(j=>j.r)], rg=tRange(all); if(!rg) return ''; const dup=tDup(all);
  const wk=new Set([1,2,3,4,5]); all.forEach(r=>r.days.forEach(d=>wk.add(d)));
  const lo=addDay(rg.lo,-((dowOf(rg.lo)+6)%7)), hi=wk.has(6)||wk.has(0)?addDay(rg.hi,(7-dowOf(rg.hi))%7):addDay(rg.hi,Math.max(0,5-dowOf(rg.hi)));
  const cols=[]; for(let d=lo; d<=hi; d=addDay(d,1)) if(wk.has(dowOf(d))) cols.push(d);
  const hol=new Set(S.holidays||[]), dl=d=>`${md(d)}(${DOWS[dowOf(d)]})`;
  const ccls=d=>`${dowOf(d)===1?'wk ':''}${hol.has(d)?'hol ':''}${dowOf(d)===0||dowOf(d)===6?'we ':''}`;
  const months=[]; cols.forEach(d=>{ const m=+d.slice(5,7), L=months[months.length-1]; if(L&&L.m===m) L.n++; else months.push({m,n:1,d}); });
  const head=`<thead><tr class="h1"><th class="c2-l c2-corner" rowspan="2"><span>학교 · 학급</span><span class="small muted">칸 하나 = 하루</span></th>${months.map((x,i)=>`<th class="mo ${i?'wk':''}" colspan="${x.n}">${x.m}월</th>`).join('')}</tr>
    <tr class="h2">${cols.map(d=>`<th class="${ccls(d)}" title="${dl(d)}${hol.has(d)?' · 공휴일·휴업일':''}"><b>${+d.slice(8,10)}</b><span>${DOWS[dowOf(d)]}</span></th>`).join('')}</tr></thead>`;
  const row=(r,kind,j)=>{ const ds=classDays(r), idx=new Map(ds.map((d,i)=>[d,i+1])), xs=new Set(j?j.cl.flatMap(o=>o.days):[]), off=new Set(r.sc.off||[]), who=`${shortSch(r.school)} ${clsName(r)}`;
    const cells=cols.map(d=>{ const c=ccls(d);
      if(idx.has(d)){ const k=idx.get(d), over=xs.has(d), tip=`${dl(d)} · ${k}회차 · ${hm(r.ts)}~${hm(r.te)}${over?' · 내 수업과 겹침':''}`;
        return `<td class="${c}on${over?' x':''}" aria-label="${esc(tip)}" data-act="ttip" data-tip="${esc(tip)}" data-who="${esc(who)}"><i>${k}</i></td>`; }
      if(off.has(d)&&d>=r.start&&d<=r.end) return `<td class="${c}off" title="${dl(d)} · 학교 휴강">휴</td>`;
      return `<td class="${c}${d>=r.start&&d<=r.end?'per':''}"></td>`; }).join('');
    const tag=dup(r)?tTag(r):'';
    return `<tr class="${kind}" data-act="tdetail" data-id="${r.id}"><th class="c2-l" scope="row">${tOrgTag(r)} <button class="lnk" data-act="tdetail" data-id="${r.id}">${esc(shortSch(r.school))}</button>${tag?` <span class="j2-tag">${esc(tag)}</span>`:''}<div class="muted">${esc(prog(r.prog).name)}</div></th>${cells}</tr>`; };
  const sec=(txt)=>`<tr class="c2-sec"><th class="c2-l" scope="rowgroup">${txt}</th><td colspan="${cols.length}"></td></tr>`;
  return `<div class="c2-key" aria-label="수업일 달력 읽는 법"><b>읽는 법</b>
     <span><span class="kc on"><i>3</i></span>수업하는 날 (숫자 = 회차)</span>
     <span><span class="kc on x"><i>3</i></span>내 수업과 겹치는 날</span>
     <span><span class="kc on gray"><i>3</i></span>겹치는 수업의 나머지 날</span>
     <span><span class="kc on mine"><i>3</i></span>내 신청·배정 수업</span>
     <span><span class="kc per"></span>운영 기간 중 수업 없는 날</span>
     <span><span class="kc hol"></span>공휴일·휴업일</span>
     </div>
   <div class="c2wrap"><table class="c2">${head}<tbody>
    ${myr.length?sec(`내 신청·배정 ${myr.length}개`)+myr.map(r=>row(r,'mine',null)).join(''):''}
    ${sec(`모집 중 ${list.length}개`)}${list.map(j=>row(j.r,j.cl.length?'clash':'',j)).join('')}
   </tbody></table></div>`;
}
function teacherLayer(){
  const t=S.instructors.find(x=>x.id===S.ui.tAuth); if(!t) return '';
  if(S.ui.tCompare) return tCompareHtml(t);
  const r=S.rows.find(x=>x.id===S.ui.tDetail); if(!r) return '';
  const j=tJob(r,t), p=prog(r.prog), on=tStars().includes(r.id);
  const bg=bunRows(r), bn=bg.length>1, bIds=new Set(bg.map(x=>x.id)), bcl=bn?bg.flatMap(x=>teacherClash(t.id,x).filter(o=>!bIds.has(o.x.id))):j.cl, bTot=bg.reduce((a,x)=>a+classDays(x).length,0);
  const same=tLive().filter(x=>x!==r&&x.school===r.school&&x.status==='recruit');
  const mineA=fi(r)===t.id||fa(r)===t.id, tab=condState(r).list.find(x=>/태블릿/.test(x.c.text)&&x.met);
  const box=mineA?`<div class="panel stack"><div class="row between"><h3>배정된 수업입니다</h3>${r.status==='final'?stPill('final'):'<span class="small muted">배치 확정 전</span>'}</div><dl class="kv tkv"><dt>학교 연락</dt><dd class="small">${teacherContact(r)}</dd></dl>
     ${fi(r)===t.id?(S.ui.tcxOpen===r.id?`<div class="tcx stack" style="gap:8px"><b class="lv-crit">이 수업 배정 취소</b>${bn?`<div class="small lv-warn">한 강사 묶음이라 <b>묶음 ${bg.length}개 수업 배정이 모두 취소</b>됩니다.</div>`:''}
      <div class="small">먼저 <b>${esc(orgAsk(r))}</b>(${orgContactHtml(orgOfRow(r))})에게 연락해 상의해 주시면 가장 좋습니다. 배정 취소는 학교와 운영기관이 강사를 다시 찾아야 하므로 꼭 필요한 경우에만 해 주세요.</div>
      <label class="f small">취소 사유 *<textarea id="tcx-why-${r.id}" rows="2" placeholder="예: 건강 문제로 수업 기간 중 활동이 어렵습니다"></textarea></label>
      <label class="row small" style="gap:6px;align-items:flex-start;flex-wrap:nowrap"><input type="checkbox" id="tcx-ok-${r.id}" style="margin-top:3px"><span>취소하면 이 수업에서 바로 빠지고, 취소 내역은 운영기관에 남아 이후 강사 배치 때 참고될 수 있음을 확인했습니다.</span></label>
      <div class="row"><button class="btn sm danger" data-act="tcancel" data-id="${r.id}">배정 취소 확정</button><button class="btn sm" data-act="tcxclose" data-id="${r.id}">취소하지 않기</button></div></div>`
      :`<div class="row between tcx-bar"><span class="small muted">부득이하게 이 수업을 맡기 어려워졌나요?</span><button class="btn sm danger-o" data-act="tcxopen" data-id="${r.id}">배정 취소하기…</button></div>`):''}</div>`
    :tRoleA()&&!(asOk(r)&&(r.aOpen||(r.aApps||[]).some(a=>a.tid===t.id)))?'<div class="notice">보조강사 모집 중인 수업이 아닙니다.</div>'
    :tRoleA()?`<div class="panel stack"><div class="row between"><h3>보조강사 모집</h3>${r.aOpen?'<span class="lv-info small">모집 중</span>':'<span class="muted small">모집 마감</span>'}</div>${r.aOpen?tAsstBox(r,t,false):'<span class="small muted">보조강사 모집이 끝났습니다.</span>'}</div>`
    :j.ap?`<div class="panel stack"><div class="row between"><span class="chip app">신청함 · ${esc(j.ap.at)}</span>${fi(r)?'<span class="muted small">미배치</span>':r.status==='recruit'?'<span class="lv-info small">운영기관이 검토 중입니다</span>':'<span class="muted small">미배치</span>'}</div>${j.ap.note?`<div class="small">메모: ${esc(j.ap.note)}</div>`:''}${r.status==='recruit'&&!fi(r)?(canApplyNow()?unapBox(r):`<div class="notice small" style="margin:0">신청 기간이 끝나 직접 취소할 수 없습니다. 취소하려면 <b>${esc(orgAsk(r))}</b>에게 직접 연락해 취소 의사를 알려 주세요.</div>`):unapBox(r,true)}${j.ap.round?`<div class="small muted">${esc(j.ap.round)} 신청</div>`:''}</div>`
    :r.status!=='recruit'?'<div class="notice">지금은 신청할 수 없는 수업입니다.</div>'
    :!canApplyNow(r)?`<div class="notice">${applyState(r).st==='before'?`${esc(applyState(r).w.round||'')} 배치 신청은 <b>${awTxt(applyState().w.from)}</b>부터 받습니다.`:`${esc(applyState().w.round||'')} 배치 신청이 마감되었습니다. 지금은 수업 정보만 볼 수 있습니다.`}</div>`
    :`<div class="panel stack"><h3>${bn?`묶음 ${bg.length}개 수업 함께 신청하기`:'이 수업 신청하기'}</h3>${sibRows(r).length?`<div class="small muted">같은 시간에 함께 운영되는 분반(${[r,...sibRows(r)].map(sibLetter).join('·')})이 있습니다. 운영기관이 배치할 때 반을 바꿔 배정할 수 있습니다.</div>`:''}${bcl.length?`<div class="notice bad">${clashTxt(bcl)} 겹치는 수업을 먼저 취소해야 신청할 수 있습니다.</div>`:''}
      <div class="allday">
       ${bn?bg.map(x=>`<div class="small"><b>${esc(clsName(x))} · ${daysTxt(x.days)} ${hm(x.ts)}~${hm(x.te)} · ${classDays(x).length}회</b></div><div class="small allday-list">${byMonth(classDays(x))}</div>`).join(''):`<div class="small"><b>전체 수업일 ${j.n}회</b></div>
       <div class="small allday-list">${byMonth(j.d)}</div>`}
       <label class="row allday-ok"><input type="checkbox" id="aa-${r.id}" class="aachk" ${bcl.length?'disabled':''}><span>위 ${bn?`묶음 ${bg.length}개 수업의 `:''}수업일 <b>${bn?bTot:j.n}회 전체 일정을 확인했고, 빠지는 날 없이 모든 회차에 참여</b>할 수 있습니다.</span></label>
       <label class="row allday-ok"><input type="checkbox" id="ao-${r.id}" class="aachk" ${bcl.length?'disabled':''}><span>수업 기간 중 <b>개인 사정으로 미리 정해진 휴강일(대체강사가 필요한 날)이 없습니다.</b></span></label>
       ${tab?`<label class="row allday-ok"><input type="checkbox" id="at-${r.id}" class="aachk" ${bcl.length?'disabled':''}><span>이 수업의 학생용 태블릿은 <b>운영 대학(${esc(orgOfRow(r))})이 아니라 학교에서 제공</b>할 예정임을 확인했습니다.</span></label>`:''}
       <label class="row allday-ok"><input type="checkbox" id="ax-${r.id}" class="aachk" ${bcl.length?'disabled':''}><span><b>배치 확정 이후 개인 사정으로 배치를 취소하면 향후 강사 배치에 영향이 있을 수 있습니다</b>을 확인했습니다.</span></label>
       <label class="row allday-ok"><input type="checkbox" id="ak-${r.id}" class="aachk" ${bcl.length?'disabled':''}><span>배치가 확정되면 <b>수업을 끝까지 맡아 진행</b>하겠습니다. 부득이한 사정이 생기면 바로 운영 대학 담당자에게 알리겠습니다.</span></label>
       
      </div>
      <label class="f">운영기관에 남길 메모 (선택)<input id="an-${r.id}" placeholder="예: 학교까지 자가용으로 이동합니다" ${bcl.length?'disabled':''}></label>
      <div><button class="btn pri" data-act="apply" data-id="${r.id}" disabled>${bcl.length?'일정이 겹쳐 신청할 수 없습니다':bn?`묶음 ${bg.length}개 수업 일괄 신청`:'수업 신청'}</button> ${bcl.length?'':''}</div>
      </div>`;
  return `<div class="ov" data-act="close"><div class="drawer" role="dialog" aria-label="수업 상세"><div class="stack">
   <div class="row between" style="align-items:flex-start"><div style="min-width:0;flex:1 1 260px"><div class="small">${tOrgTag(r)} <span class="muted">운영 대학 · ${esc(r.region)}</span> ${r.status==='recruit'?appBadge(j.apps):''}</div><h2>${esc(r.school)}</h2><div class="small"><b>${esc(p.name)}</b>${newTag(p)}${p.field?` <span class="muted">· ${esc(p.field)}</span>`:''}</div></div>
    <div class="row" style="justify-content:flex-end;margin-left:auto"><button class="btn sm" data-act="tstar" data-id="${r.id}" aria-pressed="${on}">${on?'관심 수업 해제':'관심 수업에 담기'}</button><button class="btn" data-act="close">닫기</button></div></div>
   ${bn?`<div class="notice bunn stack" style="gap:6px"><b>한 강사 묶음 수업입니다 · ${bg.length}개 수업을 한 강사가 모두 맡습니다</b><div class="small">${esc(r.bundle.why||'학교 요청: 한 강사가 모두 진행')}. 신청하면 아래 ${bg.length}개 수업이 <b>함께 신청</b>되고, 배치도 함께 됩니다. 한 수업만 따로 신청할 수는 없습니다.</div>
     ${bunCompareHtml(bg,true)}
     <div class="small">묶음 전체 <b>${bTot}회 · ${bg.reduce((a,x)=>a+classDays(x).length*x.perDay,0)}차시</b></div></div>`:''}
   ${progCardHtml(p)}
   ${(()=>{ const etcs=tEtc(r), etc=etcs.join(' · '), room=r.sc.room||r.room;
     return `<div class="panel"><dl class="kv tkv">
    <dt>대상</dt><dd>${esc(rowGrade(r)||'-')} · ${esc(r.sc.count||r.expected||'-')}명</dd>
    ${r.planPub&&(r.inst===t.id||r.asst===t.id)?`<dt>수업 계획안</dt><dd><button class="btn sm" data-act="plpubdl" data-id="${r.id}">계획안 받기</button></dd>`:''}
    ${room?`<dt>수업 교실</dt><dd>${esc(room)}</dd>`:''}
    ${tAsView(r,t)?(()=>{ const a=aDaysOf(r), f=a[0]||r.start, l=a[a.length-1]||r.end; return `<dt>보조 참여 기간</dt><dd>${md(f)}(${DOWS[dowOf(f)]}) ~ ${md(l)}(${DOWS[dowOf(l)]}) · 총 ${a.length}회 ${a.length*r.perDay}차시</dd><dt>보조 참여일</dt><dd class="small">${byMonth(a)}</dd>`; })():`<dt>운영 기간</dt><dd>${md(r.start)}(${DOWS[dowOf(r.start)]}) ~ ${md(r.end)}(${DOWS[dowOf(r.end)]}) · 총 ${j.n}회 ${j.n*r.perDay}차시</dd>`}
    <dt>요일 · 시간</dt><dd>${dowDots(r.days)} <span class="mono">${hm(r.ts)}~${hm(r.te)}</span></dd>
    ${j.req.length||etc?`<dt>학교 요청</dt><dd>${j.req.map(x=>`<span class="chip warn">${esc(x)}</span>`).join(' ')}${etc?`<div${j.req.length?' style="margin-top:4px"':''}>${esc(etc)}</div>`:''}</dd>`:''}</dl></div>`; })()}
   ${box}
   ${mineA&&r.status==='final'&&typeof tKitHtml==='function'?tKitHtml(r):''}
   ${(()=>{ const etc=String(r.sc.reqEtc||'').trim(), et=new Set([etc,...(etc?refineNote(etc).map(x=>x.text):[]),...tEtc(r)]); return notesHtml(r,false,(i,cat)=>cat==='강사 배치 요청'||(i.src.length===1&&i.src[0]==='학교 입력'&&et.has(i.text))); })()}
   ${bn?`<details class="panel" open><summary class="small"><b>묶음 전체 수업일 달력</b> </summary><div style="margin-top:8px">${bunCalHtml(bg)}</div></details>`:''}
   <details class="panel" ${bn||tAsView(r,t)?'hidden':''}><summary class="small"><b>수업일 달력으로 보기</b> </summary><div style="margin-top:8px">${calHtml(r,false)}</div></details>
   ${same.length?`<div class="panel stack"><h3>같은 학교의 다른 모집 수업 ${same.length}개</h3>${same.map(x=>`<button class="btn" style="justify-content:space-between;width:100%" data-act="tdetail" data-id="${x.id}"><span>${esc(clsName(x))} · ${esc(prog(x.prog).name)}</span><span class="muted small">${daysTxt(x.days)} ${hm(x.ts)}~${hm(x.te)}</span></button>`).join('')}</div>`:''}
  </div></div></div>`;
}
function tCompareHtml(t){
  const ids=tStars(), js=ids.map(id=>tLive().find(r=>r.id===id&&r.status!=='cancel')).filter(Boolean).map(r=>tJob(r,t));
  const ov=(a,b)=>a.r.ts<b.r.te&&b.r.ts<a.r.te&&a.d.some(d=>b.d.includes(d));
  const F=[['학교',j=>`<b>${esc(j.r.school)}</b><div class="muted small">${esc(j.r.region)}</div>`],
    ['학급',j=>`${esc(clsName(j.r))}<div class="muted small">${esc(rowGrade(j.r))} ${esc(j.r.sc.count||j.r.expected)}명</div>`],
    ['프로그램',j=>esc(prog(j.r.prog).name)],
    ['운영 기간',j=>`${md(j.r.start)} ~ ${md(j.r.end)}`],
    ['요일',j=>`${dowDots(j.r.days)}`],
    ['시간',j=>`<span class="mono">${hm(j.r.ts)}~${hm(j.r.te)}</span>`],
    ['수업 횟수',j=>`총 ${j.n}회`],
    ['학교 요청',j=>j.req.map(esc).join('<br>')||'<span class="muted">없음</span>'],
    ['참고사항',j=>notesHtml(j.r,true)||'<span class="muted">없음</span>'],
    ['내 일정과',j=>j.ap?'<span class="chip app">신청함</span>':j.cl.length?`<span class="lv-crit">겹침</span><div class="small muted">${clashTxt(j.cl)}</div>`:'<span class="lv-ok">겹치지 않음</span>'],
    ['관심 수업끼리',j=>{ const o=js.filter(k=>k!==j&&ov(j,k)); return o.length?`<span class="lv-warn">${o.map(k=>`${esc(shortSch(k.r.school))} ${esc(clsName(k.r))}`).join(', ')}과 겹침</span>`:'<span class="muted">겹치지 않음</span>'; }],
    ['',j=>`<div class="row">${j.r.status!=='recruit'?'<span class="muted small">모집 마감</span>':j.ap?'':`<button class="btn sm pri" data-act="tdetail" data-id="${j.r.id}" ${j.cl.length?'disabled':''}>자세히 · 신청</button>`}<button class="btn sm" data-act="tstar" data-id="${j.r.id}">제외</button></div>`]];
  return `<div class="ov" data-act="close"><div class="drawer wide" role="dialog" aria-label="관심 수업 비교"><div class="stack">
   <div class="row between"><div><h2>관심 수업 나란히 비교</h2><div class="muted small">${js.length}개</div></div><button class="btn" data-act="close">닫기</button></div>
   ${js.length?`<div class="tw"><table class="cmpt"><tbody>${F.map(([k,fn])=>`<tr><th scope="row">${k}</th>${js.map(j=>`<td>${fn(j)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<div class="panel muted">담은 관심 수업이 없습니다.</div>'}
  </div></div></div>`;
}
/* 신청 취소: 한 번 더 확인한 뒤 취소 */
function unapBox(r,done){ if(S.ui.unapAsk!==r.id) return done?`<div class="row between tcx-bar"><button class="btn sm" data-act="unapask" data-id="${r.id}">목록에서 삭제…</button></div>`:`<div class="row between tcx-bar"><button class="btn sm danger-o" data-act="unapask" data-id="${r.id}">신청 취소…</button></div>`;
  return `<div class="tcx stack" style="gap:8px"><b>이 수업 신청을 취소할까요?</b>
   <div class="small">${esc(shortSch(r.school))} · ${esc(prog(r.prog).name)} · ${daysTxt(r.days)} ${hm(r.ts)}~${hm(r.te)}</div>
   ${bunRows(r).length>1?`<div class="small lv-warn">한 강사 묶음이라 <b>묶음 ${bunRows(r).length}개 수업 신청이 모두 취소</b>됩니다.</div>`:''}
   <div class="small muted">취소하면 운영기관의 배치 검토 대상에서 빠집니다. 다시 신청하려면 확인 문항을 처음부터 다시 체크해야 하고, 모집이 끝나면 다시 신청할 수 없습니다.</div>
   <div class="row"><button class="btn sm danger" data-act="unapply" data-id="${r.id}">신청 취소 확정</button><button class="btn sm" data-act="unapno" data-id="${r.id}">그대로 두기</button></div></div>`; }
function viewTeacherMine(){
  const g=tGuard(); if(g) return g;
  const t=S.instructors.find(x=>x.id===S.ui.tAuth);
  const applied=tLive().filter(r=>r.apps.some(a=>a.tid===t.id));
  const mineAssigned=tLive().filter(r=>(fi(r)===t.id||fa(r)===t.id)&&r.status!=='cancel');
  const myD=r=>fa(r)===t.id&&fi(r)!==t.id?aDaysOf(r):classDays(r), myDays=new Set(mineAssigned.flatMap(myD));
  const appState=r=> fi(r)===t.id?['배정됨','lv-ok']:fi(r)?['미배치','muted']:r.status==='recruit'?['검토 중','lv-info']:['모집 마감','muted'];
  const sub=tMySub(), top=`<div class="stack tpage">${tMyTabs(t)}<div class="stack tpane${tSwap('tmine:'+sub)}">`;
  if(sub==='info') return `${top}${tMyInfo(t)}</div></div>`;
  const tc=(l,h,c)=>`<td data-l="${l}"${c?` class="${c}"`:''}><div class="tcv">${h}</div></td>`;
  const canX=r=>(r.status==='recruit'&&!fi(r)&&canApplyNow())||(fi(r)&&fi(r)!==t.id)||(r.status!=='recruit'&&r.status!=='final');
  const lateX=r=>`<div class="small lv-warn tlate">신청 기간이 끝나 직접 취소할 수 없습니다. 취소하려면 ${esc(orgAsk(r))}에게 직접 연락해 주세요.</div>`;
  const pApp=tRoleA()?'':`<div class="panel"><div class="row between"><h3>내 신청 현황 ${applied.length}개</h3><button class="btn sm" data-act="tgo" data-v="teacher">수업 더 찾기</button></div><div class="tw tcards" style="margin-top:10px"><table><thead><tr><th>학교 · 학급</th><th>프로그램</th><th>일정</th><th>결과</th><th><span class="sr-only">작업</span></th></tr></thead><tbody>
    ${applied.map(r=>{const [st,c]=appState(r);return `<tr class="bzrow ${bzCls(rowBiz(r))}">${tc('학교 · 학급',`${tBizChip(r)}${tOrgTag(r)} ${esc(shortSch(r.school))} · ${esc(clsName(r))}`)}${tc('프로그램',esc(prog(r.prog).name))}${tc('일정',`${daysTxt(r.days)} <span class="mono">${hm(r.ts)}</span> · ${md(r.start)}~${md(r.end)}`,'small')}${tc('결과',`<span class="${c}">${st}</span>`)}${tc('',`<button class="btn sm" data-act="tdetail" data-id="${r.id}">자세히</button>${canX(r)?`<button class="btn sm danger-o" data-act="unapask" data-id="${r.id}" data-open="1">${fi(r)&&fi(r)!==t.id?'목록에서 삭제…':'신청 취소…'}</button>`:r.status==='recruit'&&!fi(r)?lateX(r):''}`,'nowrap tact')}</tr>`}).join('')||'<tr class="tempty"><td colspan="5" class="muted">신청한 수업이 없습니다.</td></tr>'}</tbody></table></div></div>`;
  const pAsst=(()=>{ const A=tLive().filter(r=>(r.aApps||[]).some(a=>a.tid===t.id)); if(!A.length||!tRoleA()) return ''; const s2=r=>fa(r)===t.id?['배정됨','lv-ok']:r.aOpen?['검토 중','lv-info']:['모집 마감','muted'];
     return `<div class="panel"><h3>보조강사 신청 ${A.length}개</h3><div class="tw tcards" style="margin-top:10px"><table><thead><tr><th>학교 · 학급</th><th>프로그램</th><th>일정</th><th>결과</th><th><span class="sr-only">작업</span></th></tr></thead><tbody>${A.map(r=>{ const [x,c]=s2(r); return `<tr class="bzrow ${bzCls(rowBiz(r))}">${tc('학교 · 학급',`${tBizChip(r)}${tOrgTag(r)} ${esc(shortSch(r.school))} · ${esc(clsName(r))}`)}${tc('프로그램',esc(prog(r.prog).name))}${tc('일정',`${daysTxt(r.days)} <span class="mono">${hm(r.ts)}</span> · ${asRng(r)} · ${aDaysOf(r).length}회`,'small')}${tc('결과',`<span class="${c}">${x}</span>`)}${tc('',`<button class="btn sm" data-act="tdetail" data-id="${r.id}">자세히</button>${r.aOpen&&fa(r)!==t.id?(canAsstNow()?`<button class="btn sm" data-act="aunapply" data-id="${r.id}">신청 취소</button>`:lateX(r)):''}`,'nowrap tact')}</tr>`; }).join('')}</tbody></table></div></div>`; })();
  const offs=r=>(r.offLog||[]).filter(x=>r.sc.off.includes(x.d));
  const pSched=`<div class="panel"><h3>내 수업 일정 (${mineAssigned.length}학급 · ${myDays.size}일)</h3><div class="tw tcards" style="margin-top:10px"><table><thead><tr><th>학교 · 학급</th><th>요일 · 시간</th><th>수업일</th><th>학교 연락</th><th>상태</th><th><span class="sr-only">작업</span></th></tr></thead><tbody>
    ${mineAssigned.map(r=>`<tr class="click bzrow ${bzCls(rowBiz(r))}" data-act="tdetail" data-id="${r.id}">${tc('학교 · 학급',`${tBizChip(r)}${tOrgTag(r)} ${fi(r)===t.id?'<span class="chip ok">주강사</span>':'<span class="chip info">보조강사</span>'} ${r.prevSeason?`<span class="chip">${esc(r.seasonName||'')}</span> `:''}<button class="lnk" data-act="tdetail" data-id="${r.id}">${esc(shortSch(r.school))} · ${esc(clsName(r))}</button><div class="small muted">${esc(prog(r.prog).name)}</div>`)}${tc('요일 · 시간',`${daysTxt(r.days)} <span class="mono">${hm(r.ts)}~${hm(r.te)}</span>`,'nowrap')}${tc('수업일',`${byMonth(myD(r))}${fa(r)===t.id&&fi(r)!==t.id?'<div class="small lv-info">보조강사'+(aDaysPart(r)?' · 참여 '+aDaysOf(r).length+'회':'')+'</div>':''}${offs(r).length?`<div class="lv-crit" style="margin-top:3px">휴강: ${offs(r).map(x=>`${md(x.d)}(${DOWS[dowOf(x.d)]})${x.why?' '+esc(x.why):''}`).join(', ')}</div>`:''}${notesHtml(r,true)}`,'small')}${tc('학교 연락',teacherContact(r),'small')}${tc('상태',`${r.status==='final'?stPill('final'):'<span class="small muted">배치 확정 전</span>'}${ackLive(r)?`<div style="margin-top:6px">${tAckBtns(r,t,true)}</div>`:''}`)}${tc('',`<button class="btn sm" data-act="tdetail" data-id="${r.id}">수업 정보</button>${fi(r)===t.id&&r.status==='final'?`<button class="btn sm danger-o" data-act="tcxopen" data-id="${r.id}" data-open="1">배정 취소…</button>`:''}`,'nowrap tact')}</tr>`).join('')||'<tr class="tempty"><td colspan="6" class="muted">배정된 수업이 없습니다.</td></tr>'}</tbody></table></div></div>`;
  return `${top}
   ${tMulti()?'<p class="small muted tmy-note">모든 사업의 신청 · 일정을 함께 보여 줍니다.</p>':''}
   ${tAckBanner(t)}
   ${(()=>{const al=mineAssigned.filter(r=>fi(r)===t.id).flatMap(r=>(r.offLog||[]).filter(x=>r.sc.off.includes(x.d)).map(x=>({r,x}))), un=al.filter(o=>!o.x.tSeen);return al.length?`<div class="notice ${un.length?'bad':''} stack" style="gap:6px"><b>학교 휴강 알림 ${al.length}건${un.length?` · 확인 전 ${un.length}건`:''}</b>${al.map(({r,x})=>`<div class="row small" style="gap:8px"><span><b>${md(x.d)}(${DOWS[dowOf(x.d)]})</b> ${esc(shortSch(r.school))} ${esc(prog(r.prog).name)} 휴강${x.why?' · '+esc(x.why):''} <span class="muted">${esc(String(x.at||'').slice(0,16))} 알림</span></span>${x.tSeen?'<span class="lv-ok">확인함</span>':`<button class="btn sm pri" data-act="toffseen" data-id="${r.id}" data-d="${x.d}">확인했습니다</button>`}</div>`).join('')}<div class="small muted">휴강일에는 수업이 없습니다. 「확인했습니다」를 누르면 운영기관에 확인 여부가 전달됩니다.</div></div>`:''})()}
   ${mineAssigned.length?pSched+pApp+pAsst:pApp+pAsst+pSched}
  </div></div>`;
}
function goView(v){ location.hash=v; }

