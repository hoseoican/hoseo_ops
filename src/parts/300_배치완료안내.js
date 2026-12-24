/* ===== 배치 완료 안내(문자 · 메일): 모든 학급 배치가 끝난 학교 담당자에게 학급별 강사명 · 연락처만 간단히. 자세한 내용은 학교 접속 링크로 =====
   문구는 S.ops.pdSms / pdSubj / pdMail (관리자 수정). 보낸 기록은 S.smsSent['pdone:sms|mail:시즌:학교'] */
const PD_SMS_DEF='[충남 1권역 앵커늘봄] {학교} {담당자} 담당자님, 안녕하세요.\n{시즌} 앵커늘봄 프로그램 강사 배치가 완료되었습니다.\n\n{강사목록}\n\n자세한 내용은 이전에 안내드린 학교 접속 링크에서 확인해 주세요.\n문의. {담당자} {직위} {연락처}';
const PD_SUBJ_DEF='[충남 1권역 앵커늘봄] {시즌} 강사 배치 완료 안내 ({학교})';
const PD_MAIL_DEF='{학교} {담당자} 담당자님, 안녕하세요.\n{시즌} 앵커늘봄 프로그램 강사 배치가 완료되어 안내드립니다.\n\n{강사목록}\n\n학급별 일정 등 자세한 내용은 이전에 안내드린 학교 접속 링크에서 확인해 주세요.\n{접속링크}\n\n문의. {담당자} {직위} {연락처}';
const PD_KEYS=['학교','담당자','시즌','강사목록','강사수','접속링크','운영담당자','운영연락처','운영메일'];
const pdTpl = k => String((S.ops||{})[k]||({pdSms:PD_SMS_DEF,pdSubj:PD_SUBJ_DEF,pdMail:PD_MAIL_DEF})[k]);
const pdKey = (w,sch) => `pdone:${w}:${curSK()}:${sch}`;
const pdSentAny = sch => smsSentOf(pdKey('sms',sch))||smsSentOf(pdKey('mail',sch));
const pdMobile = c => mobileOf([c.mobile,c.phone].filter(Boolean).join(' / '));
function pdFill(tpl,sch){ const c=S.contacts[sch]||{}, rs=resultRowsOf(sch), ids=new Set();
  const list=rs.map(r=>{ const t=S.instructors.find(x=>x.id===r.inst), a=r.asstPend?null:S.instructors.find(x=>x.id===r.asst); [t,a].forEach(x=>x&&ids.add(x.id));
    const nm=x=>`${x.name} ${fmtPhone(mobileOf(x.phone)||x.phone||'')}`.trim();
    return `- ${shortSch(r.school)} ${clsName(r)}\n  ${(prog(r.prog)||{}).name||''} : ${t?nm(t):'미배정'}${a?` / 보조 ${nm(a)}`:''}`; }).join('\n');
  const link=schoolLinkOf(sch)||'';
  const m={학교:shortSch(sch),기관:shortSch(sch),센터:shortSch(sch),담당자:c.name||'',시즌:season().name,강사목록:list,강사수:ids.size,접속링크:link,운영담당자:opsWho(),운영연락처:S.ops.phone||'',운영메일:S.ops.email||''};
  const t0=link?String(tpl||''):String(tpl||'').replace(/^[ \t]*\{접속링크\}[ \t]*\n?/m,'');
  const out=t0.replace(/\{([^{}\s]+)\}/g,(all,k)=>k in m?m[k]:all);
  return bizWords(askFix(out.split('\n').map(l=>l.replace(/\s+$/,'')).join('\n').replace(/\n{3,}/g,'\n\n').trim(),askRowsP(rs))); }
const pdHow = () => S.ui.pdHow||'sms';
const pdOn = sch => { const v=(S.ui.pdSel||{})[sch]; if(v!=null) return v; const h=pdHow(), c=S.contacts[sch]||{}; if((h==='sms'&&!pdMobile(c))||(h==='mail'&&!c.email)||(h==='both'&&!pdMobile(c)&&!c.email)) return false; return h==='mail'?!smsSentOf(pdKey('mail',sch)):h==='sms'?!smsSentOf(pdKey('sms',sch)):!pdSentAny(sch); };
function pdPanel(){ const u=S.ui, L=resultSchools().ready, h=pdHow(), ed=u.pdEdit, P=L.filter(x=>pdOn(x.school));
  const x0=P[0]||L[0], kk=h==='mail'?'pdMail':'pdSms', D=u.pdDraft||{}, tv=k=>D[k]!=null?D[k]:pdTpl(k);
  const pv=x0?pdFill(tv(kk),x0.school):'', n=pv?smsBytes(pv):0;
  return `<div class="panel stack" style="gap:10px">
   <div class="row between"><div class="row" style="gap:8px;align-items:center"><h3>학교별 배치 완료 안내</h3>${qt(['모든 학급이 배치 완료된 학교','학급별 강사명 · 연락처만 간단히 안내','자세한 내용은 학교 접속 링크로 확인'])}</div><button class="btn sm" data-act="pdedit">${ed?'문구 수정 닫기':'문구 수정'}</button></div>
   <div class="row small" style="gap:8px;align-items:center"><span>보낼 방법</span><span class="seg">${[['sms','문자'],['mail','메일'],['both','둘 다']].map(([v,l])=>`<button class="${h===v?'on':''}" data-act="pdhow" data-v="${v}">${l}</button>`).join('')}</span><span style="flex:1"></span><span>선택 <b>${P.length}</b>곳</span><button class="lnk" data-act="pdselall" data-v="un">보낼 차례만</button><button class="lnk" data-act="pdselall" data-v="all">모두</button><button class="lnk" data-act="pdselall" data-v="none">해제</button></div>
   ${L.length?`<div class="tw" style="max-height:340px;overflow:auto"><table class="noenh"><thead><tr><th style="width:30px"></th><th>학교</th><th>담당자</th><th>배치 강사</th><th>보낸 기록</th></tr></thead><tbody>${L.map(x=>{ const c=S.contacts[x.school]||{}, on=pdOn(x.school), ss=smsSentOf(pdKey('sms',x.school)), sm=smsSentOf(pdKey('mail',x.school));
     const ins=[...new Set(x.rows.flatMap(r=>[r.inst,r.asstPend?'':r.asst]).filter(Boolean))].map(id=>S.instructors.find(t=>t.id===id)).filter(Boolean);
     return `<tr class="${on?'':'muted'}"><td><input type="checkbox" data-act="pdsel" data-v="${esc(x.school)}" ${on?'checked':''} aria-label="${esc(x.school)} 선택"></td><td class="nowrap"><b>${esc(shortSch(x.school))}</b><div class="small muted">${x.rows.length}학급</div></td>
      <td class="small">${esc(c.name||'')}<div class="mono ${h!=='mail'&&!pdMobile(c)?'lv-crit':'muted'}">${esc(fmtPhone(pdMobile(c))||'휴대폰 없음')}</div><div class="${h!=='sms'&&!c.email?'lv-crit':'muted'}">${esc(c.email||'메일 없음')}</div></td>
      <td class="small">${ins.slice(0,2).map(t=>`${esc(t.name)} <span class="mono muted">${esc(fmtPhone(mobileOf(t.phone)||''))}</span>`).join('<br>')}${ins.length>2?`<br><span class="muted">외 ${ins.length-2}명</span>`:''}</td>
      <td class="small nowrap">${ss?`<span class="lv-ok">문자 ${esc(ss)}</span>`:''}${ss&&sm?'<br>':''}${sm?`<span class="lv-ok">메일 ${esc(sm)}</span>`:''}${!ss&&!sm?'<span class="muted">-</span>':''}</td></tr>`; }).join('')}</tbody></table></div>`:'<div class="muted small">모든 학급 배치가 끝난 학교가 아직 없습니다.</div>'}
   ${ed?`<div class="stack" style="gap:8px;border-top:1px solid var(--line);padding-top:10px">
     <label class="small"><b>문자 문구</b></label><textarea class="pdtpl" data-k="pdSms" rows="9" style="width:100%;font-family:inherit">${esc(tv('pdSms'))}</textarea>
     <label class="small"><b>메일 제목</b></label><input class="pdtpl" data-k="pdSubj" value="${esc(tv('pdSubj'))}">
     <label class="small"><b>메일 본문</b></label><textarea class="pdtpl" data-k="pdMail" rows="10" style="width:100%;font-family:inherit">${esc(tv('pdMail'))}</textarea>
     <div class="small">${PD_KEYS.map(t=>`<span class="chip">{${t}}</span>`).join(' ')}</div>
     <div class="row" style="gap:6px"><button class="btn sm pri" data-act="pdsave">저장</button><button class="btn sm" data-act="pdcancel">취소</button><button class="btn sm" data-act="pddef">기본 문구로 되돌리기</button>${(S.ops||{}).pdAt?`<span class="small muted">마지막 수정 ${esc(S.ops.pdAt)}</span>`:''}</div></div>`:''}
   ${x0?`<div class="stack" style="gap:6px"><div class="small"><b>미리보기</b> <span class="muted">${esc(shortSch(x0.school))} · ${h==='mail'?'메일':`${n}바이트 · ${smsKind(n)}`}</span></div>${h==='mail'?`<div class="small"><b>제목</b> ${esc(pdFill(tv('pdSubj'),x0.school))}</div>`:''}<pre style="white-space:pre-wrap;background:var(--sunk);border-radius:8px;padding:10px;margin:0;font-family:inherit;font-size:13px">${esc(pv)}</pre></div>`:''}
   <div class="row" style="gap:6px;justify-content:flex-end">${h!=='mail'?`<button class="btn" data-act="pdxls" ${P.length?'':'disabled'}>문자 엑셀 (${P.length}곳)</button>`:''}<button class="btn pri" data-act="pdsend" ${P.length?'':'disabled'}>선택 ${P.length}곳 ${h==='sms'?'문자':h==='mail'?'메일':'문자 · 메일'} 보내기</button></div>
  </div>`; }
function pdSmsJobs(L){ return L.map(x=>{ const c=S.contacts[x.school]||{}; return {school:x.school,key:pdKey('sms',x.school),name:`${shortSch(x.school)} ${c.name||''}`.trim(),phone:pdMobile(c),title:'강사 배치 완료 안내',body:pdFill(pdTpl('pdSms'),x.school)}; }); }
function pdMailSend(L){ const ok=L.filter(x=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String((S.contacts[x.school]||{}).email||'').trim())); if(!ok.length){ toast('메일 주소가 있는 학교가 없습니다'); return; }
  mbEnqueue(ok.map(x=>{ const c=S.contacts[x.school]||{}; return {kind:'pdone',label:`배치 완료 안내 · ${shortSch(x.school)}`,school:x.school,to:String(c.email).trim(),toName:c.name||'',subject:pdFill(pdTpl('pdSubj'),x.school).replace(/\s+/g,' '),body:pdFill(pdTpl('pdMail'),x.school),
    done:()=>{ smsSentMark(pdKey('mail',x.school)); toast(`${shortSch(x.school)} 배치 완료 안내 메일을 보내고 기록했습니다`); render(); }}; }));
  if(ok.length<L.length) toast(`메일 주소가 없는 ${L.length-ok.length}곳은 건너뜁니다`); }
async function pdXlsx(L){ const J=await smsInstGate(pdSmsJobs(L),'문자 엑셀'); if(!J||!J.length) return; await orgNotesLoad(true);
  /* 받은 뒤: 휴대폰 번호가 있어 엑셀에 들어간 학교는 「문자 보냄」으로 표시 (11.545) */
  const P=J.filter(j=>/^01\d{8,9}$/.test(digits(j.phone||''))), mark=()=>{ if(!P.length) return; P.forEach(j=>smsSentMark(j.key)); try{ save(); }catch(_){} render(); toast(`${P.length}곳을 배치 완료 안내 문자 보냄으로 표시했습니다`); };
  if(smsForm()){ const F=J.filter(j=>/^01\d{8,9}$/.test(digits(j.phone||''))).map(j=>({phone:digits(j.phone),name:j.name,body:j.body})); if(!F.length){ toast('휴대폰 번호가 있는 곳이 없습니다'); return; } if(F.length<J.length) toast(`휴대폰 번호가 없는 ${J.length-F.length}곳은 빠집니다`); if(await sfDown(smsForm(),F,`${season().name} 배치 완료 안내 문자_${myOrgS()} 양식 (${F.length}곳)`,{set textContent(v){ toast(v); }})===true) mark(); return; }
  const aoa=[['연락처','받는 사람','문자 내용','바이트','구분']].concat(J.map(j=>{ const n=smsBytes(j.body); return [digits(j.phone||''),j.name,j.body,n,smsKind(n)]; }));
  const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=[14,20,80,8,12].map(w=>({wch:w})); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'문자 발송');
  let bad=''; await saveXlsx(wb,`${season().name} 학교 배치 완료 안내 문자 (${J.length}곳).xlsx`,{set textContent(v){ bad=v; toast(v); }}); if(!/못했|취소|쓸 수 없/.test(bad)) mark(); }
function pdAct(a,el){ const U=S.ui;
  switch(a){
    case 'sctab': U.scTab=el.dataset.v; return true;
    case 'pdhow': U.pdHow=el.dataset.v; U.pdSel={}; return true;
    case 'pdsel': U.pdSel={...(U.pdSel||{}),[el.dataset.v]:el.checked}; return true;
    case 'pdselall': { const v=el.dataset.v, M={}; U.pdSel={}; resultSchools().ready.forEach(x=>{ M[x.school]=v==='all'?true:v==='none'?false:pdOn(x.school); }); U.pdSel=M; return true; }
    case 'pdedit': if(U.pdEdit){ U.pdEdit=false; U.pdDraft=null; } else { U.pdEdit=true; U.pdDraft={pdSms:pdTpl('pdSms'),pdSubj:pdTpl('pdSubj'),pdMail:pdTpl('pdMail')}; } return true;
    case 'pdcancel': U.pdEdit=false; U.pdDraft=null; toast('문구 수정을 취소했습니다'); return true;
    case 'pddef': U.pdDraft={pdSms:PD_SMS_DEF,pdSubj:PD_SUBJ_DEF,pdMail:PD_MAIL_DEF}; toast('기본 문구를 불러왔습니다. 「저장」을 눌러야 반영됩니다'); return true;
    case 'pdsave': { const D=U.pdDraft||{}; if(!String(D.pdSms||'').trim()||!String(D.pdMail||'').trim()){ toast('문구를 입력해 주세요'); return false; } S.ops={...S.ops,pdSms:D.pdSms,pdSubj:D.pdSubj,pdMail:D.pdMail,pdAt:now()}; U.pdEdit=false; U.pdDraft=null; save(); toast('배치 완료 안내 문구를 저장했습니다'); return true; }
    case 'pdxls': pdXlsx(resultSchools().ready.filter(x=>pdOn(x.school))); return false;
    case 'pdsend': { if(U.pdEdit){ toast('문구 수정을 먼저 저장하거나 취소해 주세요'); return false; } const L=resultSchools().ready.filter(x=>pdOn(x.school)), h=pdHow(); if(!L.length) return false;
      if(h!=='mail'){ const J=pdSmsJobs(L), bad=J.filter(j=>!j.phone).length; smsInstSend(J,'학교 배치 완료 안내'); if(bad) toast(`휴대폰 번호가 없는 ${bad}곳은 문자에서 빠집니다`); }
      if(h!=='sms') pdMailSend(L); return false; }
  } }
function resultPanel(){
  const {ready,doing}=resultSchools(), unsent=ready.filter(x=>!resultSentMap()[x.school]), sel=ready.filter(x=>rmSelected(x.school)&&(S.contacts[x.school]||{}).email);
  const noPlan=[...new Set(ready.flatMap(x=>resultPlans(x.school).missing))];
  return `${S.ui.mbGuide?mbGuideHtml():''}<div class="panel stack" id="rmpanel">
   <div class="row between"><div class="row" style="gap:6px;align-items:center"><h3>학교별 배치 완료 메일</h3>${qt(['모든 학급이 배치 완료된 학교','「미리 보기」로 내용·첨부 확인 후 보내기','첨부: 학교 운영현황(엑셀) + 프로그램 계획안'])}</div>
    <button class="btn sm" data-act="rmtpl">메일 문구 수정</button></div>
   ${noPlan.length?`<div class="notice">계획안 없는 프로그램: ${noPlan.map(esc).join(', ')} ${qt(['「기준정보 → 프로그램」에서 올리면 함께 첨부','없으면 엑셀만 첨부'])}</div>`:''}
   ${ready.length?`<div class="tw"><table><thead><tr><th style="width:32px"><input type="checkbox" data-rmall ${ready.every(x=>rmSelected(x.school))?'checked':''} aria-label="모두 선택"></th><th>학교</th><th>수신자</th><th>첨부</th><th>보낸 기록</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>
    ${ready.map(x=>{ const m=resultMailOf(x.school); return `<tr><td><input type="checkbox" data-rmsel="${esc(x.school)}" ${rmSelected(x.school)?'checked':''} ${m.to?'':'disabled'} aria-label="${esc(x.school)} 선택"></td>
     <td class="nowrap"><b>${esc(shortSch(x.school))}</b><div class="small muted">${x.rows.length}학급 · ${[...new Set(x.rows.map(r=>prog(r.prog).name))].map(esc).join(', ')}</div></td>
     <td class="small">${m.to?`${esc(m.name)}<div class="muted">${esc(m.to)}</div>`:'<span class="lv-crit">메일 주소 없음</span>'}</td>
     <td class="small">엑셀 1 · 계획안 ${m.plans.length}${m.missing.length?` <span class="lv-warn">(없음 ${m.missing.length})</span>`:''}</td>
     <td class="small nowrap">${rmSentTxt(x.school)}</td>
     <td class="nowrap"><button class="btn sm" data-act="rmprev" data-s="${esc(x.school)}">미리 보기</button> <button class="btn sm ${resultSentMap()[x.school]?'':'pri'}" data-act="rmsend" data-s="${esc(x.school)}" ${m.to?'':'disabled'}>${resultSentMap()[x.school]?'다시 보내기':'보내기'}</button></td></tr>`; }).join('')}
    </tbody></table></div>
    <div class="row"><button class="btn pri" data-act="rmsendsel" ${sel.length?'':'disabled'}>선택한 ${sel.length}곳 보내기</button><span class="small muted">안 보낸 학교 ${unsent.length}곳 · 호서 웹메일 쓰기 창으로 학교 한 곳씩 차례로 엽니다${mbOn()?'':' · <b class="lv-crit">웹메일 미연동</b> <button class="btn sm" data-act="mbguide">연동 방법</button>'}</span><span id="rmmsg" class="small muted"></span></div>`
   :'<div class="muted small">아직 모든 학급의 강사 배치가 끝난 학교가 없습니다.</div>'}
   ${doing.length?`<details class="small"><summary>배치가 아직 끝나지 않은 학교 ${doing.length}곳</summary><div style="margin-top:6px">${doing.map(x=>`${esc(shortSch(x.school))} <span class="muted">${x.done}/${x.rows.length}학급</span>`).join(' · ')}</div></details>`:''}
  </div>`;
}
function resultLayerHtml(){
  const J=S.ui.rLayer||{};
  if(J.kind==='tpl'){
    const t=resultMailTpl(), sch=(resultSchools().ready[0]||{}).school||(myRows()[0]||{}).school||'', pv=sch?resultMailOf(sch):{subject:'',body:''};
    return `<div class="ov" data-act="close"><div class="drawer" role="dialog" aria-label="배치 완료 메일 문구"><div class="stack">
     <div class="row between"><h2>배치 완료 메일 문구</h2><button class="btn" data-act="close">닫기</button></div>
     
     <div class="row small" style="gap:6px;flex-wrap:wrap">${RESULT_TAGS.map(([k,l])=>`<button class="chip" data-act="rmins" data-t="{${k}}" title="${esc(l)}">{${k}}</button>`).join('')}</div>
     <label class="f">제목<input id="rm-subject" data-rm="subject" value="${esc(t.subject)}"></label>
     <label class="f">본문<textarea id="rm-body" data-rm="body" rows="16">${esc(t.body)}</textarea></label>
     <div class="conds"><div class="conds-h"><span>미리 보기 · ${esc(sch||'학교 없음')}</span></div><div style="padding:10px 12px"><div class="small"><b id="rm-pv-s">${esc(pv.subject)}</b></div><pre class="small" id="rm-pv-b" style="white-space:pre-wrap;margin:8px 0 0;font-family:inherit">${esc(pv.body)}</pre></div></div>
     <div class="row"><button class="btn sm" data-act="rmtpl-reset">기본 문구로 되돌리기</button></div>
    </div></div></div>`;
  }
  const list=resultSchools().ready, i=Math.max(0,list.findIndex(x=>x.school===J.school)), x=list[i];
  if(!x) return '';
  const m=resultMailOf(x.school), prev=list[i-1], next=list[i+1];
  return `<div class="ov" data-act="close"><div class="drawer" role="dialog" aria-label="배치 완료 메일 미리 보기"><div class="stack">
   <div class="row between"><div><h2>${esc(x.school)}</h2><div class="muted small">배치 완료 메일 ${i+1} / ${list.length} · ${rmSentTxt(x.school)}</div></div><button class="btn" data-act="close">닫기</button></div>
   <div class="row between"><div class="row">${prev?`<button class="btn sm" data-act="rmprev" data-s="${esc(prev.school)}">‹ 이전 학교</button>`:''}${next?`<button class="btn sm" data-act="rmprev" data-s="${esc(next.school)}">다음 학교 ›</button>`:''}</div><button class="btn sm" data-act="rmtpl">메일 문구 수정</button></div>
   <dl class="kv small"><dt>수신자</dt><dd>${m.to?`${esc(m.name)} &lt;${esc(m.to)}&gt;`:'<span class="lv-crit">메일 주소 없음 · 학교 담당자 정보를 먼저 채워 주세요</span>'}</dd><dt>발신자</dt><dd>호서 웹메일 · 이 Chrome에서 로그인한 계정 (답장도 그 계정으로)</dd><dt>제목</dt><dd><b>${esc(m.subject)}</b></dd></dl>
   <div class="conds"><div class="conds-h"><span>첨부 파일</span></div><div style="padding:8px 12px" class="stack small">
    <div class="row between"><span>${esc(m.xlsxName)} <span class="muted">${resultRowsOf(x.school).length}학급</span></span><button class="btn sm" data-act="rmxls" data-s="${esc(x.school)}">엑셀 다운로드해 확인</button></div>
    ${m.plans.map(p=>`<div>${esc(p.name)} <span class="muted">${esc(p.prog)} 계획안${p.size?` · ${fmtSize(p.size)}`:''}</span></div>`).join('')}
    ${m.missing.map(n=>`<div class="lv-warn">계획안 없음: ${esc(n)} (기준정보 3번에서 등록)</div>`).join('')}</div></div>
   <label class="f">본문<textarea readonly rows="16">${esc(m.body)}</textarea></label>
   <div class="row"><button class="btn pri" data-act="rmsend" data-s="${esc(x.school)}" ${m.to?'':'disabled'}>${resultSentMap()[x.school]?'다시 보내기':'이 내용으로 보내기'}</button></div>
  </div></div></div>`;
}

