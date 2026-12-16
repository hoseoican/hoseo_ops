/* ===== 확인할 점 처리 (11.421) =====
   위 「확인할 점」에는 처리할 것(crit · warn)만, 없으면 칸이 사라짐. 처리한 것(확인함 · 예외 승인)과 참고(info)는 창 맨 아래 접힌 칸(chkIssList(r,'done'))
   학급 상세 「확인할 점」 목록의 각 줄에서 바로 처리(상태 · 강사 배치는 그대로):
   · 운영 조건 미충족/답변 전(학교 확인 뒤 단계) → 「대신 체크」(학교와 확인한 답으로 r.cond 고침 + 기록) · 「예외 승인」(r.condWaive)
   · 총차시 불일치 → 「확인 완료」(r.totOk = 그때 값 서명). 원본 차시 · 수업일 · 일별 차시가 바뀌면 다시 알림
   처리 칸은 버튼을 눌렀을 때 그 줄 아래에만 열림(S.ui.chkOpen = 학급id|cond · waive · tot) */
const CHK_AFTER = ['confirmed','recruit','fixed','final'];
function totSig(r){ return `${r.total}|${classDays(r).length}|${r.perDay}`; }
function totBad(r){ const n=classDays(r).length; return !!(r.total&&n&&r.perDay*n!==r.total); }
function totOk(r){ return !!(r.totOk&&r.totOk.sig===totSig(r)); }
const chkWhen = () => new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16).replace('T',' ');
const chkCondAct = r => CHK_AFTER.includes(r.status)&&!r.reopen;
const CHK_IC = {crit:ico('x'),warn:'!',info:'i',ok:ico('check')};

function chkIssList(r,part){ const L0=issues(r).filter(i=>!/^총차시 확인함/.test(i.t)), L=part==='done'?L0.filter(i=>i.lv==='info'):L0.filter(i=>i.lv!=='info'), id=r.id, op=S.ui.chkOpen||'', cs=condState(r), n=classDays(r).length;
  const btn=(k,l,pri)=>`<button class="btn sm${pri?' pri':''}${op===id+'|'+k?' on':''}" data-act="chkopen" data-id="${id}" data-v="${k}" aria-expanded="${op===id+'|'+k}">${l}</button>`;
  const ans=x=>x.a.ans==='yes'?(x.c.kind==='qty'?`예 ${x.a.qty||0}${x.c.unit||''} · 필요 ${x.need}${x.c.unit||''}`:'예'):x.a.ans==='no'?'아니오':'답변 전';
  const bad=cs.list.filter(x=>x.c.required&&x.met!==true);
  const rows=L.map(i=>{ const cond=/^운영 조건 (미충족|학교 체크 전)/.test(i.t)&&chkCondAct(r), tot=/^총차시 불일치/.test(i.t);
    let t=esc(i.t), sub='', acts='', form='';
    if(cond){ t=`운영 조건 ${cs.unmet?'미충족':'답변 전'}`; sub=bad.map(x=>`${esc(x.c.text)} · <b>학교 답 ${esc(ans(x))}</b>`).join('<br>');
      acts=btn('cond','대신 체크')+(cs.unmet&&!cs.unanswered?btn('waive','예외 승인'):'');
      if(op===id+'|cond') form=`<div class="chk-f"><div class="chk-fc">${bad.map(x=>{ const c=x.c, nm=`chk-${id}-${c.id}`; return `<div class="chk-fr"><span>${esc(c.text)}${c.kind==='qty'?` <small>필요 ${x.need}${esc(c.unit||'')}</small>`:''}</span><span class="chk-yn"><label><input type="radio" name="${nm}" data-r="${id}" data-cond="${c.id}" value="yes" ${x.a.ans==='yes'?'checked':''}>예</label><label><input type="radio" name="${nm}" data-r="${id}" data-cond="${c.id}" value="no" ${x.a.ans==='no'?'checked':''}>아니오</label>${c.kind==='qty'&&x.a.ans==='yes'?`<input type="number" min="0" data-r="${id}" data-condq="${c.id}" value="${esc(x.a.qty||'')}" aria-label="${esc(c.text)} 수량" style="width:70px">${esc(c.unit||'')}`:''}</span></div>`; }).join('')}</div>
        <label class="f">확인 내용<input id="chk-cwhy-${id}" placeholder="예: 12/16 늘봄실무사와 통화 · 태블릿 24대 지원 확인" autocomplete="off"></label>
        <div class="row"><button class="btn sm pri" data-act="chkcond" data-id="${id}">저장</button><button class="btn sm" data-act="chkopen" data-id="${id}" data-v="">닫기</button></div></div>`;
      else if(op===id+'|waive') form=`<div class="chk-f"><label class="f">예외 사유<input id="waive-why-${id}" placeholder="예: 대학 태블릿 24대를 강사가 가져가 운영" autocomplete="off"></label>
        <div class="row"><button class="btn sm danger" data-act="waiveok" data-id="${id}">예외 승인</button><button class="btn sm" data-act="chkopen" data-id="${id}" data-v="">닫기</button><span class="small muted">학교 화면에 「운영기관 예외 승인」으로 보입니다</span></div></div>`; }
    else if(tot){ t='총차시 불일치'; const odd=r.perDay>1&&r.total%r.perDay!==0; sub=`원본 <b>${r.total}차시</b> · 현재 <b>${n*r.perDay}차시</b> (${n}일 × ${r.perDay}차시)${odd?`<br>하루 ${r.perDay}차시로는 ${r.total}차시를 맞출 수 없음`:''}`;
      acts=btn('tot','확인 완료');
      if(op===id+'|tot') form=`<div class="chk-f"><label class="f">확인 내용<input id="chk-twhy-${id}" placeholder="예: 학교 확인 결과 ${n*r.perDay}차시로 운영" autocomplete="off"></label>
        <div class="row"><button class="btn sm pri" data-act="chktot" data-id="${id}">확인 완료</button><button class="btn sm" data-act="chkopen" data-id="${id}" data-v="">닫기</button><span class="small muted">일정 · 원본 차시가 바뀌면 다시 알립니다</span></div></div>`; }
    return `<li class="chk-i lv-${i.lv}"><i aria-hidden="true">${CHK_IC[i.lv]||'·'}</i><div class="chk-t"><span>${t}</span>${sub?`<small>${sub}</small>`:''}</div>${acts?`<div class="chk-a">${acts}</div>`:''}${form}</li>`; });
  if(part==='done'&&totBad(r)&&totOk(r)) rows.push(`<li class="chk-i lv-ok"><i aria-hidden="true">${ico('check')}</i><div class="chk-t"><span>총차시 확인함</span><small>원본 ${r.total}차시 · 현재 ${n*r.perDay}차시 · ${esc(r.totOk.why||'')} · ${esc(r.totOk.by||'')} ${esc(r.totOk.at||'')}</small></div><div class="chk-a"><button class="lnk small" data-act="chktotx" data-id="${id}">확인 취소</button></div></li>`);
  if(part==='done'&&r.condWaive) rows.push(`<li class="chk-i lv-ok"><i aria-hidden="true">${ico('check')}</i><div class="chk-t"><span>운영 조건 예외 승인</span><small>${esc((r.condWaive.texts||[]).join(', '))}${r.condWaive.why?` · ${esc(r.condWaive.why)}`:''} · ${esc(r.condWaive.by||'')} ${esc(r.condWaive.at||'')}</small></div><div class="chk-a"><button class="lnk small" data-act="waiveoff" data-id="${id}">예외 승인 취소</button></div></li>`);
  if(!rows.length) return '';
  if(part==='done') return `<details class="chkdone" data-uiopen="chkDoneOpen" ${S.ui.chkDoneOpen?'open':''}><summary class="small">처리한 확인 사항 · 참고 ${rows.length}</summary><ul class="chk-ul">${rows.join('')}</ul></details>`;
  const hasAct=L.some(i=>/^총차시 불일치/.test(i.t)||(/^운영 조건 (미충족|학교 체크 전)/.test(i.t)&&chkCondAct(r)));
  return `<section class="chkbox" aria-labelledby="chk-h-${id}"><div class="chkbox-h"><b id="chk-h-${id}">확인할 점</b>${hasAct&&CHK_AFTER.includes(r.status)?`<span class="small muted">처리해도 ${esc(ST[r.status]?ST[r.status][0]:'')} 상태 · 강사 배치는 그대로입니다</span>`:''}</div><ul class="chk-ul">${rows.join('')}</ul></section>`; }

function chkAct(a,el){ if(!['chkopen','chkcond','chktot','chktotx'].includes(a)) return null;
  const r=S.rows.find(x=>x.id===el.dataset.id); if(!r) return true; const who=(typeof ADMIN_WHO!=='undefined'&&ADMIN_WHO)||actWho(r);
  if(a==='chkopen'){ const k=el.dataset.v?r.id+'|'+el.dataset.v:''; S.ui.chkOpen=S.ui.chkOpen===k?'':k; return true; }
  if(a==='chkcond'){ const why=((document.getElementById('chk-cwhy-'+r.id)||{}).value||'').trim(), cs=condState(r);
    if(!why){ toast('확인한 내용을 적어 주세요 (누구와 언제 확인했는지)'); return false; }
    const L=cs.list.filter(x=>x.c.required).map(x=>`${x.c.text}: ${x.a.ans==='yes'?'예'+(x.c.kind==='qty'?` ${x.a.qty||0}${x.c.unit||''}`:''):x.a.ans==='no'?'아니오':'답변 전'}`);
    cs.list.forEach(x=>{ if(x.c.verify&&x.met) r.verified[x.c.id]=true; }); r.condBy='운영기관'; S.ui.chkOpen='';
    r.thread.push({who:actWho(r),text:`운영 조건을 학교와 확인해 대신 체크했습니다 (${L.join(' · ')}). ${why}`,at:now()}); save();
    toast(cs.ok?'저장했습니다. 운영 조건이 모두 충족되었습니다':'저장했습니다. 아직 충족하지 못한 필수 조건이 있습니다'); return true; }
  if(a==='chktot'){ const why=((document.getElementById('chk-twhy-'+r.id)||{}).value||'').trim(); if(!why){ toast('확인한 내용을 적어 주세요'); return false; }
    const n=classDays(r).length; r.totOk={sig:totSig(r),why,at:chkWhen(),by:who}; S.ui.chkOpen='';
    r.thread.push({who:actWho(r),text:`총차시 확인: 원본 ${r.total}차시 · 현재 ${n}일 × ${r.perDay}차시 = ${n*r.perDay}차시. ${why}`,at:now()}); save(); toast('차시 확인을 저장했습니다'); return true; }
  if(a==='chktotx'){ if(!confirm('총차시 확인을 취소할까요? 확인할 점에 다시 나옵니다.')) return false; delete r.totOk; r.thread.push({who:actWho(r),text:'총차시 확인을 취소했습니다.',at:now()}); save(); return true; }
  return null; }
