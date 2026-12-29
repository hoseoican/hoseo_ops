/* ===== i-ONE 캠퍼스 문자 보내기: Tampermonkey 스크립트(hoseo-sms-bridge)와 postMessage로 연결 =====
 * 이 화면 → 스크립트: hs-sms-send {req, label, jobs:[{key,name,phone,title,body}]} · 스크립트 → 이 화면: hs-sms-hello / hs-sms-sent {key, at} */
const SMS_BR = {on:false, ver:''};
const smsBrPost = m => { [window.top,window].forEach(w=>{ try{ w.postMessage(m,'*'); }catch(e){} }); };
const smsBrPing = () => smsBrPost({type:'hs-sms-ping'});
window.addEventListener('message',e=>{ const d=e.data; if(!d||typeof d!=='object') return;
  if(d.type==='hs-sms-hello'&&!SMS_BR.on){ SMS_BR.on=true; SMS_BR.ver=d.ver||''; try{ if(S&&S.ui&&S.ui.role==='admin') render(); }catch(_){} }
  if(d.type==='hs-sms-sent'&&d.key) smsSentMark(d.key,d.at); });
setTimeout(smsBrPing,1200); setInterval(()=>{ if(!SMS_BR.on) smsBrPing(); },6000);
function smsSentMark(key,at){ const t=(at?new Date(at):new Date()), st=`${t.getMonth()+1}/${t.getDate()} ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}`;
  S.smsSent={...(S.smsSent||{}),[key]:st};
  if(key.startsWith('alarm:')){ const m=key.match(/^alarm:(\d):(.+)$/); if(m){ alMark(m[2],+m[1],'문자'); try{ save(); }catch(_){} } }
  { const m=key.match(/^ms:(fix|place|docs):(.+)$/); if(m) msMarkOne(m[1],m[2],'sms'); }
  { const m=key.match(/^gj:(sc|out|all):(.+)$/); if(m) gjMark(m[1],[m[2]],st); }
  { const m=key.match(/^(inst|ackre):(main|asst):(.+)$/); if(m){ const x=instSmsList(m[2]==='asst'?'asst':undefined).find(y=>y.t.id===m[3]); if(x) ackMark(x.t.id,x.items.map(i=>i.r),m[1]==='ackre',m[1]==='inst'); } }
  if(key.startsWith('ivsms:')&&typeof ivSendMark==='function') ivSendMark([key.slice(6)]);
  if(key.startsWith('join:')){ const id=key.slice(5), q=joinReqs().find(x=>x.id===id); if(q) q.smsAt=st; if(typeof window.joinSmsMark==='function') window.joinSmsMark(id); }
  try{ render(); }catch(_){} }
const smsSentOf = key => (S.smsSent||{})[key]||'';
const mobileOf = v => phonesOf(v).find(x=>/^01\d{8,9}$/.test(x))||'';
function smsBrSend(jobs,label){
  jobs=jobs.filter(j=>/^01\d{8,9}$/.test(j.phone)&&j.body);
  if(!jobs.length){ toast('휴대폰번호가 있는 수신자이 없습니다'); return; }
  if(!SMS_BR.on){ S.ui.smsBrDlg=true; render(); smsBrPing(); return; }
  smsBrPost({type:'hs-sms-send',req:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),label,jobs});
  toast(`i-ONE 캠퍼스 문자 화면을 엽니다 · ${jobs.length}건. 새 탭에서 확인 후 「전송」을 눌러 주세요`); }
const joinSmsJob = q => ({key:'join:'+q.id,name:q.name||'',phone:smsTo(q),title:'접속 승인 안내',body:joinSmsOf(q)});
/* 배치 안내 받는 사람 지정: 기본은 아직 안 보낸 강사만 체크. 직접 바꾼 것은 S.ui.isSel[kind:id]에 */
const isKey = (kind,id) => `inst:${kind||'main'}:${id}`;
const isAnswered = x => ['ok','no'].includes(ackX(x).k);
const isDone = (kind,x) => !!(smsSentOf(isKey(kind,x.t.id))||ackSentLab(x)||isAnswered(x));
const isOn = (kind,x) => { const v=(S.ui.isSel||{})[(kind||'main')+':'+x.t.id]; return v!=null ? v : !isDone(kind,x); };
const instSmsPicked = kind => instSmsList(kind).filter(x=>isOn(kind,x));
const instSmsJobs = kind => instSmsPicked(kind).map(x=>({key:`inst:${kind||'main'}:${x.t.id}`,name:x.t.name,phone:mobileOf(x.t.phone),title:kind==='asst'?'보조강사 배치 안내':'강사 배치 안내',body:instSmsText(x,null,kind)}));
/* ===== 미배치 안내 문자: 이번 시기에 신청했지만 배치되지 않은 주강사 · 보조강사에게 결과 안내 =====
   - 주강사: 이번 시기 학급에 수업 신청(apps)이 있고, 어느 학급에도 배치(주·보조)되지 않은 강사
   - 보조강사: 보조 신청(aApps)이 있고, 어느 학급에도 배치되지 않은 강사
   - 신청한 학급 중 아직 결과가 안 난 곳(모집 중·미확정)이 있으면 「결과 대기」로 빼 둠(나중에 배치될 수 있음)
   - 문구는 관리자가 고칠 수 있음(S.ops.nsTpl / nsTplA) */
const NS_TPL_DEF='[충남 1권역 앵커늘봄] {강사명} 강사님, 안녕하세요.\n{시즌} 앵커늘봄 프로그램에 신청해 주셔서 감사합니다.\n아쉽게도 이번에는 신청하신 수업에 배치되지 않았습니다.\n\n[신청하신 수업]\n{신청수업}\n\n결원이 생기거나 추가 모집이 있으면 다시 안내드리겠습니다.\n문의. {담당자} {직위} {연락처}';
const NS_TPL_DEF_A='[충남 1권역 앵커늘봄] {강사명} 강사님, 안녕하세요.\n{시즌} 앵커늘봄 프로그램 보조강사로 신청해 주셔서 감사합니다.\n아쉽게도 이번에는 신청하신 수업에 보조강사로 배치되지 않았습니다.\n\n[신청하신 수업]\n{신청수업}\n\n결원이 생기면 다시 안내드리겠습니다.\n문의. {담당자} {직위} {연락처}';
const NS_KEYS=['강사명','시즌','신청수업','신청수','접속주소','문의처','담당자','담당자전화'];
const nsTpl=k=>String(((S.ops||{})[k==='asst'?'nsTplA':'nsTpl'])||(k==='asst'?NS_TPL_DEF_A:NS_TPL_DEF));
/* 최근 모집 기준: 주강사는 강사 배치 신청 기간, 보조강사는 보조 신청 기간의 시작 시각 이후 신청만 봄. 기간이 없으면 시즌 전체 */
const atKst = s => { const m=String(s||'').match(/^(\d{1,2})\/(\d{1,2})\s+(\d{1,2}):(\d{2})/); if(!m) return ''; const n=kstNow(), pad=v=>String(v).padStart(2,'0'); let y=+n.slice(0,4); const f=y2=>`${y2}-${pad(m[1])}-${pad(m[2])}T${pad(m[3])}:${m[4]}`; return f(y)>n?f(y-1):f(y); };
const nsWin = k => k==='asst'?(S.asstWin||{}):awObj();
const nsSince = k => S.ui.nsAll?'':String(nsWin(k).from||'');
const nsRecent = (k,a) => { const sc=nsSince(k); if(!sc) return true; const w=nsWin(k); if(k!=='asst'&&w.round&&a.round===w.round) return true; const t=atKst(a.at); return !!t&&t>=sc; };
const nsSent = (k,t) => { const v=smsSentOf(nsKey(k,t)), sc=nsSince(k); if(!v||!sc) return v; const at=atKst(v); return at&&at<sc?'':v; };
function nsList(k){ const A=k==='asst', R=matchRows().filter(r=>r.status!=='cancel');
  const placed=new Set(); R.forEach(r=>{ if(r.inst) placed.add(r.inst); if(r.asst) placed.add(r.asst); });
  const by=new Map();
  R.forEach(r=>(A?(r.aApps||[]):(r.apps||[])).forEach(a=>{ if(!a||!a.tid||placed.has(a.tid)||!nsRecent(k,a)) return; const t=S.instructors.find(x=>x.id===a.tid); if(!t) return;
    if(!by.has(t.id)) by.set(t.id,{t,rs:[],wait:0}); const o=by.get(t.id); if(!o.rs.includes(r)) o.rs.push(r);
    const open=A?(!!r.aOpen&&!fa(r)):(r.status!=='final'&&!r.inst); if(open) o.wait++; }));
  return [...by.values()].sort((a,b)=>a.t.name.localeCompare(b.t.name,'ko')); }
function nsText(x,k,tpl){ const items=x.rs.map(r=>{ const p=prog(r.prog)||{}; return `- ${r.school} ${clsName(r)} / ${p.name||''} (${daysTxt(r.days).replace(/, /g,'/')} ${hm(r.ts)})`; }).join('\n');
  const T0=smsAskFix(tpl||nsTpl(k)), body0=S.webAppUrl?T0:String(T0).replace(/^[ \t]*\{접속주소\}[ \t]*\n?/m,'');
  const out=smsFill(body0,{강사명:x.t.name,시즌:season().name,신청수업:items,신청수:x.rs.length,접속주소:S.webAppUrl?S.webAppUrl+(k==='asst'?'?r=asst':'?r=teacher')+(curBiz()!=='anchor'?'&b='+curBiz():''):'',문의처:smsAsk(x.rs),담당자:smsWho(),담당자전화:smsTel()});
  return bizWords(smsSafe(out.split('\n').map(l=>l.replace(/\s+$/,'')).join('\n').replace(/\n{3,}/g,'\n\n'),askRowsP(x.rs)).trim()); }
const nsKey=(k,t)=>`nsms:${k}:${curSK()}:${t.id}`;
const nsOn=(k,x)=>{ if(x.wait) return false; const v=(S.ui.nsOff||{})[k+':'+x.t.id]; return v!=null ? !v : !nsSent(k,x.t); };
function nsJobs(k){ return nsList(k).filter(x=>nsOn(k,x)).map(x=>({key:nsKey(k,x.t),name:x.t.name,phone:mobileOf(x.t.phone),title:k==='asst'?'보조강사 배치 결과 안내':'강사 배치 결과 안내',body:nsText(x,k)})); }
const nsBtn=k=>{ const L=nsList(k), n=L.filter(x=>!x.wait).length; return `<button class="btn sm" data-act="nsopen" data-k="${k}" ${L.length?'':'disabled'} title="이번 시기에 신청했지만 배치되지 않은 ${k==='asst'?'보조강사':'강사'}에게 결과 안내 문자">${k==='asst'?'보조 ':''}미배치 안내 문자 (${n}명)</button>`; };
function nsPanel(kk,embed){ if(kk) S.ui.nsOpen=kk; const u=S.ui, k=u.nsOpen==='asst'?'asst':'main', A=k==='asst', L=nsList(k), go=L.filter(x=>nsOn(k,x)), wt=L.filter(x=>x.wait), f=u.nsF||'', q=String(u.nsQ||'').replace(/\s/g,'');
  const d=u.nsDraft!=null?u.nsDraft:nsTpl(k), x0=go[0]||L[0], pv=x0?nsText(x0,k,d):'', n=pv?smsBytes(pv):0, noPh=go.filter(x=>!mobileOf(x.t.phone)), ed=!!u.nsEdit;
  const st=x=>x.wait?'wait':nsSent(k,x.t)?'sent':'due', sh=L.filter(x=>(!f||st(x)===f)&&(!q||x.t.name.replace(/\s/g,'').includes(q))), cnt=v=>L.filter(x=>!v||st(x)===v).length;
  const scope=(()=>{ const w=nsWin(k), has=!!w.from, all=!!u.nsAll||!has; return `<div class="row small" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="seg">${[['recent',`최근 모집${has?` (${esc(w.round?w.round+' · ':'')}${esc(awTxt(w.from))}~)`:''}`],['all','시즌 전체']].map(([v,l])=>`<button class="${(v==='all')===all?'on':''}" data-act="nsall" data-v="${v}" ${v==='recent'&&!has?'disabled title="신청 기간이 정해져 있지 않아 시즌 전체로 봅니다"':''}>${l}</button>`).join('')}</span><span class="muted">${u.nsAll||!nsWin(k).from?season().name+'에':'최근 모집 기간에'} ${A?'보조강사로 ':''}신청했지만 어느 학급에도 배치되지 않은 강사${wt.length?` · 결과가 아직 안 난 학급이 있는 ${wt.length}명은 「결과 대기」`:''}</span></div>`; })();
  const bar=ntBar(ntHow([['sms','문자']],'sms',null),ntEditBtn('nsedit',ed,'문구 수정'),sfBtn('nsxls',go.length,go.length-noPh.length),ntPri(smsBrBtn('nssend',go.length-noPh.length,`선택 ${go.length-noPh.length}명 문자 보내기`)));
  const editor=!ed?'':`<div class="row between"><b>${A?'보조강사':'강사'} 미배치 안내 문자 문구</b><button class="btn sm" data-act="nsedit">닫기</button></div>
   <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px">
    <div class="stack" style="gap:8px"><label class="small"><b>문구</b> <span class="muted">— {신청수업} 자리에 그 강사가 신청한 학급이 줄마다 들어갑니다</span></label>
     <textarea id="nsbody" rows="12" style="width:100%;font-family:inherit">${esc(d)}</textarea>
     <div class="small">${NS_KEYS.map(t=>`<button class="chip" data-act="nskey" data-k="${t}" title="커서 위치에 삽입">{${t}}</button>`).join(' ')}</div>
     <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm pri" data-act="nssave">저장</button><button class="btn sm" data-act="nsdef">기본 문구로 되돌리기</button>${(S.ops||{})[A?'nsTplAAt':'nsTplAt']?`<span class="small muted">마지막 수정 ${esc(S.ops[A?'nsTplAAt':'nsTplAt'])}</span>`:''}</div></div>
    <div class="stack" style="gap:6px"><div class="small"><b>미리보기</b> ${x0?`<span class="muted">${esc(x0.t.name)} 강사 · ${n}바이트 · ${smsKind(n)}</span>`:''}</div>
     <pre id="nspv" style="white-space:pre-wrap;background:var(--sunk);border-radius:8px;padding:10px;margin:0;font-family:inherit;font-size:13px;min-height:200px">${esc(pv)}</pre></div></div>`;
  const chips=ntChip('nsf','data-v=""',!f,'전체',L.length)+ntChip('nsf','data-v="due"',f==='due','안내 전',cnt('due'))+ntChip('nsf','data-v="sent"',f==='sent','보냄',cnt('sent'))+(wt.length?ntChip('nsf','data-v="wait"',f==='wait','결과 대기',wt.length):'');
  const sel=ntSel(go.length,'명',`<button class="lnk" data-act="nsselall" data-v="un">안내할 사람만</button><button class="lnk" data-act="nsselall" data-v="all">모두</button><button class="lnk" data-act="nsselall" data-v="none">해제</button>`);
  const allOn=sh.filter(x=>!x.wait).length&&sh.filter(x=>!x.wait).every(x=>nsOn(k,x));
  return `<div class="${embed?'stack inner':'panel stack'}" style="gap:10px">${embed?'':`<div class="row between"><h3>${A?'보조강사':'강사'} 미배치 안내 문자</h3><button class="btn sm" data-act="nsopen" data-k="">닫기</button></div>`}
   ${scope}${bar}${ntEd(editor)}${ntFl(chips,ntQ('ns-q',u.nsQ,'강사 찾기'),sel)}
   <div class="tw" style="max-height:400px;overflow:auto"><table><thead><tr><th style="width:30px"><input type="checkbox" data-act="nsshown" data-v="${allOn?'none':'all'}" ${allOn?'checked':''} aria-label="보이는 강사 모두 선택" title="보이는 강사 모두 선택 · 해제"></th><th>강사</th><th>휴대폰</th><th>신청한 학급</th><th>안내</th></tr></thead><tbody>
    ${sh.map(x=>{ const on=nsOn(k,x), sent=nsSent(k,x.t), old=!sent&&smsSentOf(nsKey(k,x.t)); return `<tr class="${x.wait||!on?'muted':''}"><td>${x.wait?'':`<input type="checkbox" data-act="nssel" data-v="${esc(x.t.id)}" ${on?'checked':''} aria-label="${esc(x.t.name)} 받는 사람">`}</td><td class="nowrap"><b>${esc(x.t.name)}</b>${x.wait?' <span class="chip sm">결과 대기</span>':''}</td><td class="mono small">${esc(mobileOf(x.t.phone)||'없음')}</td><td class="small">${x.rs.map(r=>`${esc(shortSch(r.school))} ${esc(clsName(r))}`).join(', ')}</td><td class="small">${sent?`<span class="lv-ok">보냄 ${esc(sent)}</span>`:old?`<span class="muted" title="이전 모집 때 보낸 기록">이전 ${esc(old)}</span>`:'<span class="lv-crit">안내 전</span>'}</td></tr>`; }).join('')||`<tr><td colspan="5" class="muted">${L.length?'이 조건에 맞는 강사가 없습니다':'미배치 강사가 없습니다'}</td></tr>`}
   </tbody></table></div>
   ${noPh.length?`<div class="small lv-warn">휴대폰 번호가 없는 강사 ${noPh.length}명(${noPh.map(x=>esc(x.t.name)).join(', ')})은 문자 보내기에서 빠집니다</div>`:''}</div>`; }
function nsPvUpdate(){ const k=S.ui.nsOpen==='asst'?'asst':'main', ta=document.getElementById('nsbody'), pv=document.getElementById('nspv'); if(!ta||!pv) return; S.ui.nsDraft=ta.value; const L=nsList(k), x=L.find(y=>nsOn(k,y))||L[0]; if(x) pv.textContent=nsText(x,k,ta.value); }
async function nsXlsx(k){ const A=k==='asst', L=nsList(k).filter(x=>nsOn(k,x)); if(!L.length){ toast('보낼 강사가 없습니다'); return; }
  await orgNotesLoad(true); if(ORGN.err) toast('등록한 문자 발송 양식을 불러오지 못해 기본 양식으로 받습니다: '+ORGN.err);
  const ok=L.filter(x=>/^01\d{8,9}$/.test(digits(mobileOf(x.t.phone)||'')));
  /* 받은 뒤: 휴대폰 번호가 있어 엑셀에 들어간 강사는 「안내함」으로 표시(배치 안내 엑셀과 같게, 11.545) */
  const mark=()=>{ ok.forEach(x=>smsSentMark(nsKey(k,x.t))); try{ save(); }catch(_){} render(); toast(`${ok.length}명을 미배치 안내함으로 표시했습니다`); };
  if(smsForm()){ const J=ok.map(x=>({phone:digits(mobileOf(x.t.phone)||''),name:x.t.name,body:nsText(x,k)})); if(!J.length){ toast('휴대폰 번호가 있는 강사가 없습니다'); return; }
    if(await sfDown(smsForm(),J,`${season().name} ${A?'보조강사':'강사'} 미배치 안내 문자_${myOrgS()} 양식 (${J.length}명)`,{set textContent(v){ toast(v); }})===true) mark(); return; }
  const aoa=[['연락처','강사명','문자 내용','바이트','구분','신청 학급']].concat(L.map(x=>{ const t=nsText(x,k), n=smsBytes(t); return [digits(mobileOf(x.t.phone)||x.t.phone||''),x.t.name,t,n,smsKind(n),x.rs.map(r=>`${r.school} ${clsName(r)}`).join(', ')]; }));
  const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=[14,10,80,8,12,40].map(w=>({wch:w})); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'문자 발송');
  let fail=false; await saveXlsx(wb,`${season().name} ${A?'보조강사':'강사'} 미배치 안내 문자 (${L.length}명).xlsx`,{set textContent(v){ if(/못했|취소|쓸 수 없/.test(v)) fail=true; toast(v); }}); if(!fail&&ok.length) mark(); }   /* 저장 실패 · 취소 안내가 없으면 받은 것으로 봄 */
function nsAct(a,el){ const U=S.ui, k=U.nsOpen==='asst'?'asst':'main';
  switch(a){
    case 'nsedit': U.nsEdit=!U.nsEdit; if(!U.nsEdit) U.nsDraft=null; return true;
    case 'nsf': U.nsF=el.dataset.v||''; return true;
    case 'nsshown': { const f=U.nsF||'', q=String(U.nsQ||'').replace(/\s/g,''), v=el.dataset.v==='all', st=x=>x.wait?'wait':nsSent(k,x.t)?'sent':'due'; nsList(k).filter(x=>!x.wait&&(!f||st(x)===f)&&(!q||x.t.name.replace(/\s/g,'').includes(q))).forEach(x=>{ (U.nsOff=U.nsOff||{})[k+':'+x.t.id]=!v; }); return true; }
    case 'nsopen': if(el.dataset.k){ U.rsw={...(U.rsw||{}),match:el.dataset.k}; U.stg={...(U.stg||{}),['match_'+el.dataset.k]:'teacher'}; U.tsTab='none'; } else U.tsTab='placed'; U.nsOpen=el.dataset.k||''; U.nsDraft=null; return true;
    case 'nssel': U.nsOff={...(U.nsOff||{}),[k+':'+el.dataset.v]:!el.checked}; return true;
    case 'nsselall': { const v=el.dataset.v, M={...(U.nsOff||{})}; nsList(k).forEach(x=>{ if(!x.wait) M[k+':'+x.t.id]=v==='all'?false:v==='none'?true:!!nsSent(k,x.t); }); U.nsOff=M; return true; }
    case 'nsall': U.nsAll=el.dataset.v==='all'; U.nsOff={}; return true;
    case 'gcopen': { const g=el.dataset.k; U.gcOpen={...(U.gcOpen||{}),[g]:!(U.gcOpen||{})[g]}; return true; }
    case 'gcreset': { const g=el.dataset.k, D={...(U.gcDraft||{})}; delete D[g]; U.gcDraft=D; return true; }
    case 'gccopy': { const ta=document.getElementById('gcbody'); if(!ta) return false; (navigator.clipboard?navigator.clipboard.writeText(ta.value):Promise.reject()).then(()=>toast('안내 문구를 복사했습니다'),()=>{ ta.select(); toast('문구를 선택했습니다. Ctrl+C로 복사해 주세요'); }); return false; }
    case 'gcdl': { const ta=document.getElementById('gcbody'), g=el.dataset.k, v=ta?ta.value:gcText(g); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['﻿'+v.replace(/\n/g,'\r\n')],{type:'text/plain;charset=utf-8'})); a.download=`${season().name} ${g==='asst'?'보조강사':'주강사'} 배치 신청 단톡방 안내.txt`; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500); toast('안내 문구를 다운로드했습니다'); return false; }
    case 'nskey': { const ta=document.getElementById('nsbody'); if(!ta) return false; const t=`{${el.dataset.k}}`, s0=ta.selectionStart??ta.value.length, e0=ta.selectionEnd??s0; ta.value=ta.value.slice(0,s0)+t+ta.value.slice(e0); nsPvUpdate(); ta.focus(); ta.selectionStart=ta.selectionEnd=s0+t.length; return false; }
    case 'nssave': { const ta=document.getElementById('nsbody'), v=ta?ta.value:nsTpl(k); if(!String(v).trim()){ toast('문구를 입력해 주세요'); return false; } S.ops=k==='asst'?{...S.ops,nsTplA:v,nsTplAAt:now()}:{...S.ops,nsTpl:v,nsTplAt:now()}; U.nsDraft=null; toast('미배치 안내 문구를 저장했습니다'); save(); return true; }
    case 'nsdef': U.nsDraft=k==='asst'?NS_TPL_DEF_A:NS_TPL_DEF; toast('기본 문구를 불러왔습니다. 「문구 저장」을 눌러야 반영됩니다'); return true;
    case 'nsxls': { const ta=document.getElementById('nsbody'); if(ta&&ta.value!==nsTpl(k)){ toast('바꾼 문구를 먼저 「문구 저장」해 주세요'); return false; } nsXlsx(k); return false; }
    case 'nssend': { const ta=document.getElementById('nsbody'); if(ta&&ta.value!==nsTpl(k)){ toast('바꾼 문구를 먼저 「문구 저장」해 주세요'); return false; } smsBrSend(nsJobs(k),k==='asst'?'보조강사 미배치 안내':'강사 미배치 안내'); return false; }
  }
}
const smsBrBtn = (act,n,label,extra) => S.adminOrg?'':`<button class="btn sm" data-act="${act}" ${extra||''} ${n?'':'disabled'} title="${SMS_BR.on?'i-ONE 캠퍼스 문자 화면에 수신자·내용을 채웁니다':'문자 보내기 스크립트가 아직 연결되지 않았습니다 · 누르면 설치 안내'}">${label}${SMS_BR.on?'':' · 설치 필요'}</button>`;
function smsBrDlg(){ if(!S.ui.smsBrDlg) return '';
  return `<div class="ov" data-act="smsbrx"><div class="drawer" role="dialog" aria-label="문자 보내기 연결" style="max-width:560px"><div class="stack">
   <div class="row between"><h2>i-ONE 캠퍼스 문자 보내기 연결</h2><button class="btn" data-act="smsbrx">닫기</button></div>
   <div class="notice">이 PC의 Chrome에 <b>문자 보내기 스크립트</b>를 한 번 설치하면, 버튼 한 번으로 i-ONE 캠퍼스 「메시지전송(문자)」 화면에 수신자·제목·내용이 채워집니다. <b>전송 버튼은 담당자가 직접</b> 누릅니다.</div>
   <ol class="small" style="margin:0;padding-left:18px;line-height:1.8">
    <li>Chrome 웹 스토어에서 <b>Tampermonkey</b>를 설치합니다.</li>
    <li><span class="mono">chrome://extensions</span> → Tampermonkey 「세부정보」 → <b>사용자 스크립트 허용</b>을 켭니다. (메뉴에 없으면 오른쪽 위 「개발자 모드」를 켭니다)</li>
    <li>${(S.ops.smsBridge||(window.ON_PAGES?'hoseo-sms-bridge.user.js':''))?`<a href="${esc(S.ops.smsBridge||'hoseo-sms-bridge.user.js')}" target="_blank" rel="noopener">문자 보내기 스크립트 설치 ${ico('ext')}</a>를 열고 「설치」를 누릅니다.`:'운영 담당자가 받은 <b>hoseo-sms-bridge.user.js</b>를 Tampermonkey 대시보드 → 「유틸리티」 → 「파일에서 가져오기」로 설치합니다.'}</li>
    <li>같은 Chrome에서 <b>i-ONE 캠퍼스(campus.ibk.co.kr)</b>에 로그인해 둡니다.</li>
    <li>이 화면을 새로 고치면 문자 버튼의 「· 설치 필요」 표시가 사라집니다.</li></ol>
   
  </div></div></div>`; }
/* 강사 안내 문자 문구: 관리자가 고칠 수 있음(S.ops.smsTpl). {이름표}는 강사·수업마다 채워짐 */
const SMS_TPL_DEF={
  body:'[충남 1권역 앵커늘봄] {강사명} 강사님, 안녕하세요.\n{시즌} 앵커늘봄 프로그램 강사 배치가 확정되어 안내드립니다.\n\n{수업목록}\n전체 수업일과 학교 연락처는 강사 신청 페이지의 [내 신청 - 일정]에서 확인해 주세요.\n{접속주소}\n{서류안내}\n문의. {담당자} {직위} {연락처}',
  item:'{번호}. {학교}{역할}\n- 프로그램: [{분야}] {프로그램}\n- 기간: {시작일} ~ {종료일}\n- 일시: 매주 {요일} {시간} (총 {횟수}회)\n'};
const SMS_KEYS_BODY=['강사명','시즌','수업목록','수업수','접속주소','서류안내','문의처','담당자','담당자전화'];
/* {문의처}: 그 사업 · 그 수업의 운영 담당자 연락처. 앵커늘봄 = 수업마다 운영 대학(호서대는 운영 담당자), 방학집중형 · 소외지역형 = 호서대학교 센터 + 그 사업 운영 담당자. 타대학 계정은 그 대학 담당자 */
function smsAsk(rows){ return askTxt(askRowsP(rows)); }
/* 예전에 저장한 문구: 「시스템 관련은 호서대 …」 문의 줄 · 「각 수업의 운영 대학 담당자」 글자를 {문의처}로 바꿔 씀 */
const smsAskFix = t => String(t||'').replace(/^([ \t]*문의\s*[:：.]?)[^\n]*시스템 관련[^\n]*$/gm,'$1 {문의처}').replace(/^([ \t]*문의\s*[:：]\s*)호서대\s*\{담당자\}\s*\{담당자전화\}[ \t]*$/gm,'$1{문의처}').replace(/각 수업의 운영 대학 담당자/g,'{문의처}');
/* 서류가 하나도 없는 강사(강사서류에 미등록 또는 올린 서류 0개): 배치 안내 문자에 {서류안내} 문구를 넣음. 문구에 {서류안내}가 없으면 끝에 붙임 */
const DOC_GUIDE_DEF={main:'https:/'+'/nb.hoseo.ac.kr/VM7HkHtEDOPo',asst:'https:/'+'/nb.hoseo.ac.kr/VM1F9beTesH8',text:'[계약 서류 제출 안내]\n처음 배치되신 강사님은 계약 서류 제출이 필요합니다. 아래 안내 페이지를 확인하시고 서류를 준비해 제출해 주세요.\n{안내링크}'};
const docGuide=()=>({...DOC_GUIDE_DEF,...(((S.ops||{}).docGuide)||{}),...((S.adminOrg&&(orgNote('g:')||{}).docGuide)||{})});
/* 대학별 설정(강사서류 공유 기록 o:): f:대학 = 문자 발송 양식(강사서류 「서류 요청 문자」에서 등록), g:대학 = 대학 계정의 배치 안내 문자 문구 · 서류 안내 */
const myOrgS = () => S.adminOrg?(orgShort(S.adminOrg)||S.adminOrg):'호서대';
const ORGN={map:null,busy:null,err:''};
function orgNotesLoad(force){ if(!window.DOCS_API) return Promise.resolve(); if(ORGN.map&&!force) return Promise.resolve(); if(ORGN.busy) return ORGN.busy;
  ORGN.busy=docsCall('notes').then(j=>{ const m={}; (j.notes||[]).forEach(x=>{ if(String(x.k).indexOf('o:')===0) m[x.k.slice(2)]=x.v; }); ORGN.map=m; ORGN.err=''; })
    .catch(e=>{ ORGN.err=e&&e.message||String(e); ORGN.map=ORGN.map||{}; }).finally(()=>{ ORGN.busy=null; }); return ORGN.busy; }
const orgNote = k => (ORGN.map||{})[k+myOrgS()]||null;
function orgNotePut(k,v){ ORGN.map=ORGN.map||{}; const key=k+myOrgS(); if(v) ORGN.map[key]=v; else delete ORGN.map[key]; return docsCall('note',{items:[{k:'o:'+key,v:v||null}],by:S.adminName||''}); }
const smsForm = () => { const f=orgNote('f:'); return f&&Array.isArray(f.head)&&f.map?f:null; };
const smsWho = () => { const m=sendMe(); return m?[S.adminOrg?myOrgS():'',m.name,m.pos].filter(Boolean).join(' '):opsWho(); };   /* 보내는 사람(sendMe) · 없으면 대표 운영 담당자 */
const smsTel = () => { const m=sendMe(); return m&&m.phone?m.phone:(S.ops.phone||''); };
/* 학번·교번·사번 칸: 호서대 개별 문자 양식은 이 칸이 비면 올라가지 않아, 파일 안에서 겹치지 않는 8자리 숫자를 무작위로 넣음 */
const sfRid = n => { const s=new Set(); while(s.size<n) s.add(String(10000000+Math.floor(Math.random()*90000000))); return [...s]; };
const sfMapOf = (f,i) => { const m=f.map[i]||''; return m||(/학번|교번|사번/.test(String(f.head[i]||'').replace(/\s/g,''))?'rid':''); };
const sfAoa = (f,jobs) => { const ids=sfRid(jobs.length); return (f.pre||[]).map(r=>r.slice()).concat([f.head.slice()],jobs.map((j,k)=>f.head.map((h,i)=>{ const m=sfMapOf(f,i); return m==='phone'?j.phone:m==='name'?j.name:m==='text'?j.body:m==='rid'?ids[k]:m==='fix'?String((f.fix||{})[i]||''):''; }))); };
async function sfDown(f,jobs,base,msg){ const aoa=sfAoa(f,jobs), name=base+'.'+(f.ext||'xlsx'); let blob;
  if(f.ext==='csv') blob=new Blob(['\ufeff'+aoa.map(r=>r.map(v=>{ v=String(v??''); return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v; }).join(',')).join('\r\n')],{type:'text/csv'});
  else { const ws=XLSX.utils.aoa_to_sheet(aoa); aoa.forEach((r,i)=>f.head.forEach((h,c)=>{ const x=ws[XLSX.utils.encode_cell({r:i,c})]; if(x){ x.t='s'; x.z='@'; } })); ws['!cols']=f.head.map((h,i)=>({wch:f.map[i]==='text'?60:14})); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,f.sheet||'Sheet1'); blob=new Blob([XLSX.write(wb,{type:'array',bookType:f.ext==='xls'?'biff8':'xlsx',bookSST:true})]); }
  const dl=window.claude?await window.claude.use('downloads'):null;
  if(!dl){ try{ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=bizWords(name); document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); msg.textContent='다운로드를 시작했습니다. 브라우저 다운로드 목록을 확인해 주세요.'; return true; }catch(e){ msg.textContent='다운로드하지 못했습니다. 다른 브라우저(크롬)로 다시 시도해 주세요.'; return false; } }
  try{ await dl.save({filename:name,data:blob}); msg.textContent='저장했습니다.'; return true; }catch(e){ msg.textContent=e&&e.code==='declined'?'저장을 취소했습니다.':'저장하지 못했습니다. 잠시 후 다시 눌러 주세요.'; return false; } }
const sfBtn = (act,n,pn) => { if(!ORGN.map&&!ORGN.busy&&window.DOCS_API) orgNotesLoad().then(()=>render()); const f=smsForm();
  return f?`<button class="btn sm pri" data-act="${act}" ${pn?'':'disabled'} title="${esc(myOrgS())} 문자 발송 양식 · ${esc(f.file||'')} · ${esc(f.by||'')} ${esc(f.at||'')} 등록 (강사서류 「서류 요청 문자」에서 바꿈)">문자 엑셀 받기 · ${esc(myOrgS())} 양식 (${pn}명)</button>`
   :`<button class="btn sm" data-act="${act}" ${n?'':'disabled'} title="${esc(myOrgS())} 문자 발송 양식이 없어 기본 양식으로 받습니다. 강사서류 「서류 요청 문자」 › 문자 발송 양식에서 등록하면 그 양식으로 받습니다">문자 엑셀 받기 · 기본 양식 (${n}명)</button>`; };
const DOC_RO={map:null,at:'',err:'',busy:null};
function docRosterLoad(force){ if(!window.DOCS_API) return Promise.resolve(); if(DOC_RO.map&&!force) return Promise.resolve(); if(DOC_RO.busy) return DOC_RO.busy;
  DOC_RO.busy=docsCall('roster').then(j=>{ const m={}, b={}; (j.people||[]).forEach(x=>{ (m[x.name]=m[x.name]||[]).push(x); if(x.opsId) b[x.opsId]=x; }); DOC_RO.map=m; DOC_RO.byId=b; DOC_RO.at=now(); DOC_RO.err=''; })
    .catch(e=>{ DOC_RO.err=e&&e.message||String(e); }).finally(()=>{ DOC_RO.busy=null; }); return DOC_RO.busy; }
/* true = 서류 없음 · false = 있음 · null = 확인 못 함 */
function noDocs(t){ if(!DOC_RO.map||!t) return null; const byId=DOC_RO.byId||{}; if(byId[t.id]) return !(byId[t.id].docs>0); const L=(DOC_RO.map[String(t.name||'').replace(/\s/g,'')]||[]).filter(x=>!x.opsId); if(!L.length) return true; const tel=digits(t.phone).slice(-4), hit=L.find(x=>x.tel&&x.tel===tel)||L[0]; return !(hit.docs>0); }
function docGuideText(kind){ const g=docGuide(); return String(g.text||'').replace(/\{안내링크\}/g,(kind==='asst'?g.asst:g.main)||''); }
const SMS_KEYS_ITEM=['번호','학교','역할','분야','프로그램','시작일','종료일','요일','시간','횟수','운영대학','참여일','참여횟수'];
const SMS_TPL_DEF_A={
  body:'[충남 1권역 앵커늘봄] {강사명} 강사님, 안녕하세요.\n{시즌} 앵커늘봄 프로그램 보조강사 배치가 확정되어 안내드립니다.\n\n{수업목록}\n전체 일정과 학교 연락처는 강사 신청 페이지의 [내 신청 - 일정]에서 확인해 주세요.\n{접속주소}\n{서류안내}\n문의. {담당자} {직위} {연락처}',
  item:'{번호}. {학교} (보조강사)\n- 프로그램: [{분야}] {프로그램}\n- 시간: {시간}\n- 참여일: {참여일} (총 {참여횟수}회)\n'};
const smsTpl=k=>{ const g=(S.adminOrg&&orgNote('g:'))||{}; return k==='asst'?{...SMS_TPL_DEF_A,...(((S.ops||{}).smsTplA)||{}),...(g.smsTplA||{})}:({...SMS_TPL_DEF,...(((S.ops||{}).smsTpl)||{}),...(g.smsTpl||{})}); };
const smsFill=(tpl,v)=>String(tpl).replace(/\{([^{}\s]+)\}/g,(m,k)=>Object.prototype.hasOwnProperty.call(v,k)?String(v[k]):m);
function instSmsText(x,tp,kind){
  const T=tp||smsTpl(kind), ss=season(), dd=d=>`${md(d)}(${DOWS[dowOf(d)]})`;
  const items=x.items.map(({r,role},i)=>{ const p=prog(r.prog); return smsFill(T.item,{번호:i+1,학교:r.school,역할:role?` (${role})`:'',분야:p.field||'-',프로그램:p.name,시작일:dd(r.start),종료일:dd(r.end),요일:daysTxt(r.days).replace(/, /g,'/'),시간:`${hm(r.ts)}~${hm(r.te)}`,횟수:classDays(r).length,운영대학:orgShort(orgOfRow(r)),참여일:(role?aDaysOf(r):classDays(r)).map(dd).join(', '),참여횟수:(role?aDaysOf(r):classDays(r)).length}).replace(/\s+$/,''); }).join('\n\n')+'\n';
  const gd=noDocs(x.t)===true?docGuideText(kind):'', T0=smsAskFix(T.body), body0=S.webAppUrl?T0:String(T0).replace(/^[ \t]*\{접속주소\}[ \t]*\n?/m,''), body1=gd&&!/\{서류안내\}/.test(body0)?body0+'\n\n{서류안내}':body0.replace(/^[ \t]*\{서류안내\}[ \t]*\n?/m,gd?'{서류안내}\n':'');
  const out=smsFill(body1,{문의처:smsAsk(x.items.map(o=>o.r)),서류안내:gd,강사명:x.t.name,시즌:ss.name,수업목록:items,수업수:x.items.length,접속주소:S.webAppUrl?S.webAppUrl+(kind==='asst'?'?r=asst':'?r=teacher')+(curBiz()!=='anchor'?'&b='+curBiz():''):'',담당자:smsWho(),담당자전화:smsTel()});
  return bizWords(smsSafe(out.split('\n').map(l=>l.replace(/\s+$/,'')).join('\n').replace(/\n{3,}/g,'\n\n'),askRowsP(x.items.map(o=>o.r))).trim());
}
const smsK = () => S.ui.smsTpl==='asst'?'asst':'main';
function smsPvUpdate(){ const k=smsK(), pv=document.getElementById('smspv'), x=instSmsList(k)[0]; if(pv&&x) pv.textContent=instSmsText(x,S.ui.smsDraft,k); }
function smsTplPanel(){
  if(!DOC_RO.map&&!DOC_RO.busy&&!DOC_RO.err) docRosterLoad().then(()=>{ if(S.ui.smsTpl) render(); });
  const k=smsK(), d=S.ui.smsDraft||(S.ui.smsDraft={...smsTpl(k)}), list=instSmsList(k), x=list[0];
  const pv=x?instSmsText(x,d,k):'', n=pv?smsBytes(pv):0;
  const keys=(ks,f)=>ks.map(k=>`<button class="chip" data-act="smskey" data-f="${f}" data-k="${k}" title="커서 위치에 삽입">{${k}}</button>`).join(' ');
  return `<div class="stack" style="gap:10px"><div class="row between"><b>${k==='asst'?'보조강사':'강사'} 배치 안내 문자 문구</b><button class="btn sm" data-act="smstpl" data-k="${k}">닫기</button></div>
   
   <div class="grid2" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px">
    <div class="stack" style="gap:8px">
     <label class="small"><b>전체 문구</b> <span class="muted">— {수업목록} 자리에 아래 「수업 한 건」이 수업 수만큼 들어갑니다</span></label>
     <textarea id="smsbody" rows="12" style="width:100%;font-family:inherit">${esc(d.body)}</textarea>
     <div class="small">${keys(SMS_KEYS_BODY,'smsbody')}</div>
     <label class="small"><b>수업 한 건</b></label>
     <textarea id="smsitem" rows="6" style="width:100%;font-family:inherit">${esc(d.item)}</textarea>
     <div class="small">${keys(SMS_KEYS_ITEM,'smsitem')}</div>
    </div>
    <div class="stack" style="gap:6px"><div class="small"><b>미리보기</b> ${x?`<span class="muted">${esc(x.t.name)} 강사 · ${n}바이트 · ${smsKind(n)}</span>`:`<span class="muted">${k==='asst'?'보조강사 확정':'배치 확정'}된 강사가 생기면 실제 내용으로 보입니다</span>`}</div>
     <pre id="smspv" style="white-space:pre-wrap;background:var(--sunk);border-radius:8px;padding:10px;margin:0;font-family:inherit;font-size:13px;min-height:200px">${esc(pv)}</pre></div>
   </div>
   ${docGuideBox(k,list)}
   <div class="row"><button class="btn pri" data-act="smssave">저장</button><button class="btn" data-act="smsdef">기본 문구로 되돌리기</button>${(S.ops||{})[k==='asst'?'smsTplAAt':'smsTplAt']?`<span class="small muted">마지막 수정 ${esc(S.ops[k==='asst'?'smsTplAAt':'smsTplAt'])}</span>`:''}</div></div>`;
}
function docGuideBox(k,list){ const g=docGuide(), nd=list.filter(x=>noDocs(x.t)===true);
  const st=DOC_RO.busy?'강사서류 서버에서 서류 보유 여부를 확인하는 중…':DOC_RO.err?`서류 보유 여부를 확인하지 못했습니다(${esc(DOC_RO.err)}). 이대로 보내면 서류 안내가 들어가지 않습니다`:DOC_RO.map?(nd.length?`서류가 하나도 없는 강사 <b>${nd.length}명</b>에게 서류 안내가 함께 나갑니다: ${nd.map(x=>esc(x.t.name)).join(', ')}`:'모든 강사에게 강사서류 자료가 있어 서류 안내는 들어가지 않습니다'):'';
  return `<div class="conds"><div class="conds-h"><span>처음 배치된 강사 서류 안내 <span class="muted small">— 강사서류에 서류가 하나도 없는 강사에게만 {서류안내} 자리에 들어감</span></span><button class="btn sm" data-act="docro">다시 확인</button></div><div style="padding:10px 12px" class="stack">
    <div class="small">${st}</div>
    <div class="grid2" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label class="f small">주강사 서류 안내 링크<input id="dg-main" value="${esc(g.main)}"></label><label class="f small">보조강사 서류 안내 링크<input id="dg-asst" value="${esc(g.asst)}"></label></div>
    <label class="f small">서류 안내 문구 <span class="muted">({안내링크} = 위 링크)</span><textarea id="dg-text" rows="3" style="font-family:inherit">${esc(g.text)}</textarea></label></div></div>`; }
async function instSmsXlsx(kind){
  await docRosterLoad(); await orgNotesLoad(true); if(ORGN.err) toast('등록한 문자 발송 양식을 불러오지 못해 기본 양식으로 받습니다: '+ORGN.err);
  const A=kind==='asst', msg=document.getElementById('instsmsmsg')||{set textContent(v){ toast(v); }};
  const list=instSmsPicked(kind); if(!list.length){ msg.textContent=instSmsList(kind).length?'받는 사람을 먼저 체크해 주세요.':(A?'확정된 보조강사가 아직 없습니다.':'배치 확정된 학급이 아직 없습니다.'); return; }
  const ph=t=>digits(t.phone), ok=list.filter(x=>/^01\d{8,9}$/.test(ph(x.t))), no=list.filter(x=>!/^01\d{8,9}$/.test(ph(x.t)));
  if(smsForm()){ if(await sfDown(smsForm(),ok.map(x=>({phone:ph(x.t),name:x.t.name,body:instSmsText(x,null,kind)})),`${season().name} ${A?'보조강사':'강사'} 배치 안내 문자_${myOrgS()} 양식 (${ok.length}명)`,msg)===true){ ok.forEach(x=>ackMark(x.t.id,x.items.map(i=>i.r),false,true)); render(); } if(no.length) toast(`휴대폰 번호가 없는 강사 ${no.length}명(${no.map(x=>x.t.name).join(', ')})은 빠졌습니다`); return; }
  const sms=[['연락처','강사명','문자 내용','바이트','구분','배치 학급 수']].concat(ok.map(x=>{ const t=instSmsText(x,null,kind), n=smsBytes(t); return [ph(x.t),x.t.name,t,n,smsKind(n),x.items.length]; }));
  const det=[['연락처','강사명','학교명','분야','프로그램명','시작일','종료일','요일','시간','수업 횟수','역할',...(A?['참여일','참여 횟수']:[])]].concat(list.flatMap(x=>x.items.map(({r,role})=>{ const p=prog(r.prog); return [x.t.phone||'',x.t.name,r.school,p.field||'',p.name,r.start,r.end,daysTxt(r.days),`${hm(r.ts)}~${hm(r.te)}`,classDays(r).length,role||'주강사',...(A?[aDaysOf(r).join(', '),aDaysOf(r).length]:[])]; })));
  const sheet=(aoa,cols)=>{ const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=cols.map(w=>({wch:w})); return ws; };
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,sheet(sms,[14,10,80,8,12,10]),'문자 발송');
  XLSX.utils.book_append_sheet(wb,sheet(det,[15,10,18,12,24,12,12,14,13,9,8,40,9]),'배치 목록');
  await saveXlsx(wb,`${season().name} ${A?'보조강사':'강사'} 배치 확정 안내 문자 (${ok.length}명).xlsx`,msg); if(!/못했|취소|쓸 수 없/.test(msg.textContent||'')){ ok.forEach(x=>ackMark(x.t.id,x.items.map(i=>i.r),false,true)); render(); }
  if(no.length) toast(`휴대폰 번호가 없는 강사 ${no.length}명(${no.map(x=>x.t.name).join(', ')})은 문자 시트에서 빠졌습니다`);
}
async function joinXlsx(){
  const msg=document.getElementById('joinmsg')||{set textContent(v){ toast(v); }};
  const list=joinLatest(true);
  if(!list.length){ msg.textContent='선택한 승인 학교가 없습니다.'; return; }
  const g0=list.filter(q=>smsTo(q)).map(q=>({school:q.school,phone:smsTo(q),name:q.name,title:'접속 승인',q})), g1=await smsInstGate(g0,'문자 엑셀'); if(!g1) return; const keep=new Set(g1.map(x=>x.q));
  const withNo=list.filter(q=>smsTo(q)&&keep.has(q)), noNo=list.filter(q=>!smsTo(q));
  await orgNotesLoad(true); const SF=smsForm();
  const sms=SF?sfAoa(SF,withNo.map(q=>({phone:digits(smsTo(q)),name:q.name,body:joinSmsOf(q)}))):[['수신번호','받는 사람','학교','문자 내용','바이트','구분']].concat(withNo.map(q=>{ const t=joinSmsOf(q), n=smsBytes(t); return [smsTo(q),q.name,q.school,t,n,smsKind(n)]; }));
  const mail=[['받는 사람 메일','제목','본문','학교','담당자']].concat(list.map(q=>{ const m=joinMailOf(q); return [m.to,m.subject,m.body,q.school,q.name]; }));
  const links=[['학교','담당자','내선번호','휴대폰','메일 주소','승인 시각','확인 링크','문자 발송']].concat(list.map(q=>[q.school,q.name,q.phone,q.mobile||'',q.email,q.decidedAt||'',schoolLinkOf(q.school),smsTo(q)?'문자 발송 시트에 있음':'휴대폰 없음 · 메일로 보내기']));
  const sheet=(aoa,cols)=>{ const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=cols.map(w=>({wch:w})); return ws; };
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,sheet(sms,[14,10,18,70,8,12]),'문자 발송');
  XLSX.utils.book_append_sheet(wb,sheet(mail,[28,50,80,18,10]),'메일 발송');
  XLSX.utils.book_append_sheet(wb,sheet(links,[18,10,15,15,28,18,60,24]),'학교 링크');
  let jb=''; await saveXlsx(wb,`${season().name} 학교 확인 링크 일괄 발송 (${list.length}곳).xlsx`,{set textContent(v){ jb=v; msg.textContent=v; }});
  if(withNo.length&&!/못했|취소|쓸 수 없/.test(jb)){ withNo.forEach(q=>smsSentMark('join:'+q.id)); try{ save(); }catch(_){} render(); toast(`${withNo.length}곳을 접속 안내 문자 보냄으로 표시했습니다`); }   /* 받은 뒤 문자 보냄 표시 (11.545) */
  if(noNo.length) toast(`휴대폰 번호가 없는 ${noNo.length}곳은 문자 시트에서 빠졌습니다. 메일 발송 시트로 보내 주세요`);
}
/* 시연용(서버 없이) 승인 취소 */
function joinRevokeLocal(id,clear){
  const q=joinReqs().find(x=>x.id===id); if(!q||q.status!=='approved') return;
  const tok=Math.random().toString(36).slice(2,12)+Math.random().toString(36).slice(2,12), base=(S.webAppUrl||'https://script.google.com/macros/s/(웹앱 주소)/exec');
  const L=(S.schoolLinks||[]).find(x=>x.school===q.school); if(L){ L.token=tok; L.link=base+'?s='+tok; }
  const c=S.contacts[q.school]; if(clear&&c&&c.name===q.name) delete S.contacts[q.school];
  q.status='revoked'; q.revokedAt=new Date().toISOString().slice(0,16).replace('T',' '); toast(`${q.school} 승인을 취소했습니다. 이 학교는 다시 신청할 수 있습니다`);
}
/* 시연용(서버 없이) 승인 · 반려 */
function joinDecideLocal(id,ok,why){
  const q=joinReqs().find(x=>x.id===id); if(!q||q.status!=='pending') return;
  q.decidedAt=new Date().toISOString().slice(0,16).replace('T',' ');
  if(!ok){ q.status='rejected'; q.reason=why||''; toast(`${q.school} 신청을 반려했습니다`); return; }
  const prev=joinApprovedOf(q.school); if(prev){ q.decidedAt=''; toast(`${q.school}에는 이미 승인된 담당자(${prev.name})가 있습니다. 먼저 그 승인을 취소해 주세요`); return; }
  joinReqs().filter(x=>x.school===q.school&&x.id!==q.id&&x.status==='pending').forEach(x=>{ x.status='rejected'; x.reason='같은 학교 담당자가 먼저 승인되었습니다. 문의는 운영기관으로 해 주세요.'; x.decidedAt=q.decidedAt; });
  const tok=Math.random().toString(36).slice(2,12)+Math.random().toString(36).slice(2,12), base=(S.webAppUrl||'https://script.google.com/macros/s/(웹앱 주소)/exec');
  S.schoolLinks=S.schoolLinks||[]; const L=S.schoolLinks.find(x=>x.school===q.school), link=base+'?s='+tok;
  if(L){ L.token=tok; L.link=link; } else S.schoolLinks.push({school:q.school,token:tok,link});
  const c=contactOf(q.school), same=c.name===q.name;
  Object.assign(c,{name:q.name,phone:q.phone,mobile:q.mobile||'',email:q.email,consent:'yes',consentAt:q.atStr,share:q.share||(same?c.share:''),kakao:q.kakao||(same?c.kakao:false),kakaoAt:q.kakao?q.atStr:(same?c.kakaoAt:'')}); delete c.example;
  q.status='approved'; toast(`${q.school} 승인 · 새 확인 링크를 만들었습니다`);
}

