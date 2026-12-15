/* ===== 기존 면접 점수로 등록 완료 (11.412) =====
   강사 명단에 면접 점수가 이미 있는 신규 등록자(「면접 완료 기록」)를 면접 없이 등록 완료로 닫음.
   · 기록: status 'kept' + kept {at, by, avg, date, org, n, rid, slot, title, sms}. 면접 대기(mode 'pool')이던 기록은 그대로 대기 모양, 지역 면접 대기(mode 'local')는 회차 그대로
   · 고른 면접 시간이 있으면 비움: 회차 신청이던 그 기록은 먼저 서버 「일정 초기화」(adminIvReset)로 대기 모양으로 돌린 뒤 kept 로 표시
     (서버는 담당자 화면이 회차 신청을 대기로 직접 바꾸는 저장을 예전 자료로 보고 막으므로). 같은 사람의 다른 진행 중 회차 신청은 취소 → 그 시간을 다른 사람이 고를 수 있음
   · 점수는 강사 명단의 것을 그대로 씀(새 점수를 만들지 않음). 강사 화면 · 신청 확인은 서버가 이미 「면접 완료 기록이 있습니다」로 보여 줌
   · 안내 문자 문구: 「문자 문구 설정」의 「기존 점수 등록 안내」(cfg.keptSms). 확인 창에서 이번 문자만 고치거나, 설정에도 저장 */
const IVQ_KEPT_VARS = '{이름} {면접일} {면접기관} {고른시간} {대학} {접속주소} {담당자} {직위} {연락처}';
const ivqKept = a => !!a&&a.status==='kept';
const ivqScMd = d => { const m=/^\d{4}-(\d{2})-(\d{2})/.exec(String(d||'')); return m?`${+m[1]}/${+m[2]}`:String(d||''); };
/* 강사 명단 점수(t) · 점수 요약(s) · 진행 중 회차 신청(L, 비울 것) · 고른 시간 이름(slot) */
function ivqKeepInfo(a){ const t=ivqInstOf(a), s=t?tIvScore(t):null, L=ivqRoundsOf(a).filter(y=>IV_LIVE.includes(y.status)), x=L.find(y=>y.slot)||L.find(y=>y.mode==='local');
  return {t,s,L,slot:x?(x.mode==='local'?`${x.lvenue||'지역'} 면접 대기`:ivSlotLab(x.slot)):'',from:x||null}; }
const ivqKeepSub = s => s?[ivqScMd(s.date),orgShort(s.org||''),`심사 ${s.n}명`].filter(Boolean).join(' · '):'점수 칸이 비어 있음';
const ivqKeepAvg = s => s?`${s.avg}점`:'점수 없음';
/* 안내 문자: {고른시간}이 든 줄은 고른 시간이 없는 사람에게서 뺌 */
function ivqKeptText(a,tpl,I){ I=I||ivqKeepInfo(a); const s=I.s||{}, url=S.webAppUrl?S.webAppUrl+'?r=teacher':'';
  const T=String(tpl!=null?tpl:ivqTplK('kept')).split('\n').filter(l=>I.slot||!l.includes('{고른시간}')).join('\n');
  return smsSafe(T.replace(/\{([^{}\s]+)\}/g,(all,k)=>({대학:orgShort(a.org||MY_ORG),이름:a.name,면접일:ivqScMd(s.date),면접기관:orgShort(s.org||''),고른시간:I.slot,접속주소:url,담당자:smsWho(),담당자전화:smsTel()}[k]??all)).replace(/\n{3,}/g,'\n\n').trim()); }
/* 「면접 완료 기록」 보기: 기존 점수 칸 · 처리 단추 · 위 안내 줄 */
function ivqKeepCell(a){ const I=ivqKeepInfo(a);
  return `<div class="ivqk-sc"><b>${esc(ivqKeepAvg(I.s))}</b><span>${esc(ivqKeepSub(I.s))}</span>${I.slot?`<span class="ivqk-sl">고른 시간 ${esc(I.slot)} · 등록 완료하면 비움</span>`:''}</div>`; }
const ivqKeepBtn = a => `<button class="btn sm pri" data-act="ivqkeep" data-v="${esc(a.id)}" aria-label="${esc(a.name)} 기존 점수로 등록 완료" title="기존 점수로 등록 완료">등록 완료</button>`;
function ivqKeepCall(L,P){ const n=L.filter(a=>ivqBucket(a)==='ivdone').length; if(!n) return ''; const p=P.length;
  return `<div class="ivqk-call"><div><b>면접 완료 기록 ${n}명</b><span>강사 명단에 면접 점수가 이미 있는 신규 등록자입니다. 면접을 다시 보지 않고 기존 점수로 등록을 마칠 수 있습니다.</span></div>${p?`<button class="btn sm pri" data-act="ivqkeepsel">선택 ${p}명 기존 점수로 등록 완료</button>`:`<button class="btn sm" data-act="ivqkeepall">${n}명 모두 고르기</button>`}</div>`; }
/* 등록 완료한 줄의 표시(확인 완료 · 모두 보기) */
const ivqKeptChip = a => { const k=a.kept||{}; return `<span class="ivp ok" title="${esc([`${k.at||''}${k.by?' · '+k.by:''} 처리`,`기존 면접 ${k.avg!=null&&k.avg!==''?k.avg+'점':''} ${ivqScMd(k.date)} ${orgShort(k.org||'')}`.trim(),k.slot?`비운 시간 ${ivSlotLab(k.slot)}`:'',k.sms?'안내 문자 보냄':''].filter(Boolean).join(' · '))}">기존 점수 ${esc(ivqMd(k.at))}</span>`; };
function ivqKeptDet(a){ const k=a.kept||{};
  return `<span class="ivp ok">기존 점수로 등록 완료 ${esc(String(k.at||'').slice(5,16).replace('-','/'))}${k.by?' · '+esc(k.by):''}</span><span class="small muted">기존 면접 ${esc(k.avg!=null&&k.avg!==''?k.avg+'점':'')} · ${esc(ivqScMd(k.date))} ${esc(orgShort(k.org||''))}${k.slot?` · 비운 시간 ${esc(ivSlotLab(k.slot))}`:''}</span><button class="btn sm" data-act="ivqkeptx" data-v="${esc(a.id)}">등록 완료 취소</button>`; }

/* 확인 창: S.ui.ivqKeep = {ids, sms, txt(이번에 보낼 문구), txt0(열 때 문구), save(설정에도 저장), pv(미리 볼 사람), busy} */
const ivqKeepNew = ids => { const t=ivqTplK('kept'); return {ids,sms:true,txt:t,txt0:t,save:false,pv:ids[0],busy:false}; };
function ivqKeepDlg(){ const D=S.ui.ivqKeep; if(!D) return ''; const L=D.ids.map(ivFind).filter(Boolean); if(!L.length) return '';
  const bz=D.busy, xl=!!S.adminOrg, mob=L.filter(a=>mobileOf(a.phone)), pv=mob.find(a=>a.id===D.pv)||mob[0], ed=D.txt!==ivqTplK('kept');
  const go=bz?'저장하는 중…':`${L.length}명 등록 완료${D.sms&&mob.length?` · 문자 ${mob.length}건`:''}`;
  return `<div class="ov ivqov" data-act="ivqkeepx"><div class="ivqdm ivqkm" role="dialog" aria-modal="true" aria-labelledby="ivqk-h" tabindex="-1">
   <h2 id="ivqk-h">기존 면접 점수로 등록 완료 · ${L.length}명</h2>
   <p class="small muted">면접을 다시 보지 않고 강사 명단의 면접 점수를 그대로 씁니다. 신규 등록은 「확인 완료」로 바뀌고, 고른 면접 시간이 있으면 비워 다른 사람이 고를 수 있게 합니다.</p>
   <ul class="ivqk-list">${L.map(a=>{ const I=ivqKeepInfo(a); return `<li><span class="nm">${esc(a.name)}</span><span class="sc">${esc(ivqKeepAvg(I.s))}</span><span class="d">${esc([I.s?`${ivqScMd(I.s.date)} ${orgShort(I.s.org||'')} 면접`.trim():'',I.s?`심사 ${I.s.n}명`:'',I.slot?`고른 시간 ${I.slot} 비움`:'',mobileOf(a.phone)?'':'휴대폰 번호 없음 · 문자 안 감'].filter(Boolean).join(' · '))}</span></li>`; }).join('')}</ul>
   ${mob.length?`<div class="ivqk-sms">
    <div class="ivqk-tp"><label class="ivqk-ck"><input type="checkbox" data-ivqksms ${D.sms?'checked':''} ${bz?'disabled':''}><b>${xl?'강사에게 보낼 안내 문자 엑셀 받기':'강사에게 안내 문자 보내기'}</b></label>${D.sms?`<button class="lnk small" data-act="ivqkeepdef" ${ed&&!bz?'':'disabled'}>기본 문구로</button>`:''}</div>
    ${D.sms?`<label for="ivqk-tx" class="small muted">보낼 문구 · {이름} {면접일} {면접기관} {고른시간}은 사람마다 바뀝니다</label>
    <textarea id="ivqk-tx" rows="7" ${bz?'disabled':''}>${esc(D.txt)}</textarea>
    <label class="ivqk-ck small"><input type="checkbox" data-ivqksave ${D.save?'checked':''} ${bz?'disabled':''}><span>고친 문구를 「문자 문구 설정」에도 저장해 다음에도 쓰기</span></label>
    <div class="ivqk-pvh"><span>받는 사람 화면 미리 보기</span>${mob.length>1?`<span class="ivqk-seg" role="group" aria-label="미리 볼 사람">${mob.slice(0,6).map(a=>`<button type="button" data-act="ivqkeeppv" data-v="${esc(a.id)}" aria-pressed="${a===pv}">${esc(a.name)}</button>`).join('')}${mob.length>6?`<span class="small muted">외 ${mob.length-6}명</span>`:''}</span>`:''}</div>
    <div class="ivpv" id="ivqk-pv">${esc(ivqKeptText(pv,D.txt))}</div>`:''}
   </div>`:'<p class="small muted">휴대폰 번호가 있는 사람이 없어 안내 문자는 보내지 않습니다.</p>'}
   <div class="ivqk-ft"><button class="btn" data-act="ivqkeepx" ${bz?'disabled':''}>취소</button><button class="btn pri" data-act="ivqkeepgo" ${bz?'disabled':''}>${go}</button></div></div></div>`; }
/* 문구를 칠 때는 화면 전체를 다시 그리지 않고 미리 보기만 바꿈(입력 칸 포커스 유지) */
document.addEventListener('input',e=>{ const D=S&&S.ui&&S.ui.ivqKeep; if(!D||!e.target||e.target.id!=='ivqk-tx') return; D.txt=e.target.value;
  const pv=document.getElementById('ivqk-pv'), L=D.ids.map(ivFind).filter(a=>a&&mobileOf(a.phone)), a=L.find(x=>x.id===D.pv)||L[0]; if(pv&&a) pv.textContent=ivqKeptText(a,D.txt);
  const df=document.querySelector('[data-act="ivqkeepdef"]'); if(df) df.disabled=D.txt===ivqTplK('kept'); });
document.addEventListener('change',e=>{ const D=S&&S.ui&&S.ui.ivqKeep, t=e.target; if(!D||!t||!t.dataset) return;
  if(t.dataset.ivqksms!=null){ D.sms=t.checked; render(); ivqKeepFocus('[data-ivqksms]'); }
  else if(t.dataset.ivqksave!=null){ D.save=t.checked; } });
document.addEventListener('keydown',e=>{ const D=S&&S.ui&&S.ui.ivqKeep; if(!D||e.key!=='Escape'||D.busy) return; e.stopPropagation(); if(ivqKeepClose()) render(); },true);
const ivqKeepFocus = sel => setTimeout(()=>{ const x=document.querySelector(sel); if(x) x.focus(); },0);
function ivqKeepClose(){ const D=S.ui.ivqKeep; if(!D||D.busy) return false; if(D.txt!==D.txt0&&!confirm('고친 문구를 버리고 창을 닫을까요?')) return false; S.ui.ivqKeep=null; return true; }
function ivqKeepOpen(ids){ if(!ids.length){ toast('등록 완료할 사람을 골라 주세요'); return false; } S.ui.ivqKeep=ivqKeepNew(ids); ivqKeepFocus('.ivqkm'); return true; }
/* 저장: 최신 자료로 다시 확인 → 기록 바꿈(+ 문구 설정) → 저장이 되면 문자 */
function ivqKeepRun(){ const U=S.ui, D=U.ivqKeep; if(!D||D.busy) return; const ta=document.getElementById('ivqk-tx'); if(ta) D.txt=ta.value;
  if(D.sms&&!String(D.txt).trim()){ toast('보낼 문구를 적어 주세요'); return; }
  D.busy=true; render(); toast('기존 점수로 등록 완료하는 중…');
  const swap=L=>{ const DB=ivDB(); (L||[]).forEach(o=>{ const i=DB.list.findIndex(y=>y.id===o.id); if(i>=0) DB.list[i]=o; (DB.sv||(DB.sv={}))[o.id]=o.upd||''; }); };
  let P=[], INF={}, skip=[];
  ivFreshFirst().then(()=>{ D.ids.forEach(id=>{ const a=ivFind(id); if(a&&ivqBucket(a)==='ivdone') P.push(a); else if(a) skip.push(a.name); });
    P.forEach(a=>{ INF[a.id]=ivqKeepInfo(a); });
    const rs=P.filter(a=>a.rid&&ivResetOk(a)).map(a=>a.id);
    return rs.length&&kitOnGas()?run('adminIvReset',ADMIN_KEY,rs).then(d=>swap(d&&d.recs)):null; })
  .then(()=>{ const st=ivqChkStamp(), iso=new Date().toISOString(), recs=[], jobs=[], done=[];
    P.forEach(a0=>{ const a=ivFind(a0.id)||a0, I=INF[a0.id], s=I.s||{}, ph=mobileOf(a.phone), sms=D.sms&&!!ph, f=I.from;
      const mv=a.rid&&a.mode!=='local'?{rid:'',slot:'',mode:'pool',at:a.poolAt||a.at}:{};
      const o={...a,...mv,status:'kept',tid:a.tid||(I.t&&I.t.id)||'',note:'기존 면접 점수로 등록 완료',
        kept:{at:st.at,by:st.by,avg:s.avg!=null?s.avg:'',date:s.date||'',org:s.org||'',n:s.n||0,...(f?{rid:f.rid,slot:f.slot||'',title:ivRTitle(f.rid)}:{}),...(sms?{sms:iso}:{})}};
      ['sent','ack','n','re','prevSlot','reset'].forEach(k=>delete o[k]); if(ivqIsPool(o)) delete o.poolAt; recs.push(o);
      I.L.filter(y=>y.id!==a.id&&(ivFind(y.id)||{}).status!=='cancel').forEach(y=>recs.push({...(ivFind(y.id)||y),status:'cancel',note:'기존 면접 점수로 등록 완료 · 면접 시간 비움'}));
      if(sms) jobs.push({key:'ivqkept:'+a.id,name:a.name,phone:ph,title:'기존 점수 등록 안내',body:ivqKeptText(a,D.txt,I)}); done.push(a.name); });
    if(!done.length){ D.busy=false; toast('그사이 바뀐 신청입니다. 최신 자료로 다시 확인해 주세요'); render(); return; }
    if(D.sms&&D.save&&D.txt!==ivqTplK('kept')){ const c=(ivDB().list||[]).find(o=>o.kind==='cfg')||{kind:'cfg',id:'ivcfg',org:MY_ORG}; recs.push({...c,keptSms:D.txt}); }
    return ivPut(recs,`${done.length}명을 기존 면접 점수로 등록 완료했습니다${skip.length?` · 그사이 바뀐 ${skip.length}명(${skip.slice(0,3).join(', ')})은 뺐습니다`:''}`).then(ok=>{
      if(ok===false){ D.busy=false; render(); return; }
      U.ivqKeep=null; U.ivqSel={}; U.ivqOpen='';
      if(jobs.length){ if(S.adminOrg) ivqSmsBook(jobs.map(j=>({phone:digits(j.phone),name:j.name,body:j.body})),`기존 점수 등록 안내 문자 (${jobs.length}명)`); else smsBrSend(jobs,'기존 점수 등록 안내'); }
      render(); }); })
   .catch(e=>{ D.busy=false; toast('저장하지 못했습니다: '+(typeof errMsg==='function'?errMsg(e):e)); render(); }); }
/* 등록 완료 취소: 면접 대기(지역 면접이면 지역 면접 대기)로 되돌림(점수가 있어 다시 「면접 완료 기록」에 보임). 비운 면접 시간은 되살리지 않음 */
function ivqKeptUndo(x){ if(!confirm(`${x.name}님의 「기존 점수로 등록 완료」를 취소하고 면접 대기로 되돌릴까요?\n비운 면접 시간은 되살리지 않습니다.`)) return;
  toast('되돌리는 중…');
  ivFreshFirst().then(()=>{ const y=ivFind(x.id); if(!ivqKept(y)){ toast('그사이 바뀐 신청입니다. 최신 자료로 다시 확인해 주세요'); render(); return; }
    const o={...y,status:y.mode==='local'?'wait':'pool',note:'기존 점수 등록 완료 취소',keptHist:[...(y.keptHist||[]),y.kept].slice(-3)}; delete o.kept; ivPut([o],'면접 대기로 되돌렸습니다'); render(); })
   .catch(e=>toast('저장하지 못했습니다: '+(typeof errMsg==='function'?errMsg(e):e))); }
function ivqKeepAct(a,el){ const U=S.ui;
  switch(a){
    case 'ivqkeep': return ivqKeepOpen([el.dataset.v]);
    case 'ivqkeepsel': { const sel=U.ivqSel||{}; return ivqKeepOpen(ivRegAll().filter(x=>sel[x.id]&&ivqBucket(x)==='ivdone').map(x=>x.id)); }
    case 'ivqkeepall': { const M={}; [...document.querySelectorAll('[data-act="ivqsel"]')].forEach(x=>{ const o=ivFind(x.dataset.v); if(o&&ivqBucket(o)==='ivdone') M[o.id]=true; }); U.ivqSel=M; return true; }
    case 'ivqkeepx': return ivqKeepClose();
    case 'ivqkeepdef': { const D=U.ivqKeep; if(!D||D.busy) return false; if(!confirm('고친 문구를 지우고 「문자 문구 설정」의 문구로 되돌릴까요?')) return false; D.txt=ivqTplK('kept'); ivqKeepFocus('#ivqk-tx'); return true; }
    case 'ivqkeeppv': { const D=U.ivqKeep; if(!D) return false; const ta=document.getElementById('ivqk-tx'); if(ta) D.txt=ta.value; D.pv=el.dataset.v; ivqKeepFocus(`[data-act="ivqkeeppv"][data-v="${CSS.escape(el.dataset.v)}"]`); return true; }
    case 'ivqkeepgo': ivqKeepRun(); return false;
    case 'ivqkeptx': { const x=ivFind(el.dataset.v); if(ivqKept(x)) ivqKeptUndo(x); return false; }
  }
  return undefined; }
