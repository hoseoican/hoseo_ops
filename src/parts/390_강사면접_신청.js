/* ===== 강사 화면 면접 신청: 명단에 없는 신규 강사(비밀번호로 신청 확인) · 로그인한 강사 =====
 * 공개 자료 S.ivPub {rounds}, 로그인 강사 S.iv {rounds, apps, hasScore, notice}, 신규 강사 신청 확인 S.ivMine {apps, rounds, cred} */
const IV_RG = {'충청남도':['천안시','아산시','공주시','보령시','서산시','논산시','계룡시','당진시','금산군','부여군','서천군','청양군','홍성군','예산군','태안군'],'충청북도':['청주시','충주시','제천시','보은군','옥천군','영동군','증평군','진천군','괴산군','음성군','단양군'],'대전광역시':['동구','중구','서구','유성구','대덕구'],'세종특별자치시':[]};
const IV_VENUE_DEF = {cn:'충남 공주(미정)',cb:'충북 청주(미정)',dj:'대전(미정)'};
const ivVenues = r => ({...IV_VENUE_DEF,...((r&&r.venues)||{}),...(((ivDB&&S.ivDB&&(S.ivDB.list||[]).find(o=>o.kind==='cfg'))||{}).venues||{})});
const ivRgGrp = reg => { const [a,b]=String(reg||'').split(' '); if(a==='충청남도') return (b==='천안시'||b==='아산시')?'':'cn'; if(a==='충청북도') return 'cb'; if(a==='대전광역시'||a==='세종특별자치시') return 'dj'; return ''; };
const ivRgDone = (r1,r2) => !!r1&&(!(IV_RG[r1]||[]).length||!!r2);
const ivErr = e => typeof errMsg==='function'?errMsg(e):String(e&&e.message||e);
const ivCall = (fn,...a) => typeof run==='function'?run(fn,...a):Promise.reject(new Error('미리보기 화면에서는 면접 신청을 할 수 없습니다.'));
const ivpS = () => S.ui.ivp||(S.ui.ivp={f:{},look:{}});
const IVPIN = {a:'',b:''};
document.addEventListener('input',e=>{ const t=e.target; if(t&&t.id==='ivp-pin') IVPIN.a=t.value; else if(t&&t.id==='ivp-pin2') IVPIN.b=t.value; });
const ivTOn = () => !!(S.ui.tAuth&&S.iv);
function ivPubLoad(force){ const P=S.ivPub||(S.ivPub={}); if((P.loaded&&!force)||P.loading) return; P.loading=true;
  ivCall('ivPublic').then(d=>{ S.ivPub={rounds:(d&&d.rounds)||[],loaded:true}; bgRender(); }).catch(e=>{ S.ivPub={rounds:[],loaded:true,err:ivErr(e)}; bgRender(); }); }
const ivTRounds = () => ivTOn()?(S.iv.rounds||[]):((S.ivMine&&S.ivMine.rounds)||((S.ivPub||{}).rounds)||[]);
const ivTApps = () => ivTOn()?(S.iv.apps||[]):((S.ivMine&&S.ivMine.apps)||[]);
const IV_LIVE = ['applied','sent','ok','chg','wait'];
/* 면접은 한 회차만: 진행 중인 회차 신청이 있으면 신청할 수 있는 회차 없음(서버 2026.12.11-2도 막음) */
const ivTBooked = () => ivTApps().find(x=>x.rid&&IV_LIVE.includes(x.status));
const ivTFreeRounds = () => ivTBooked()?[]:ivTRounds().filter(r=>r.applyOpen!==false&&!ivTApps().some(a=>a.rid===r.id&&a.status!=='cancel'));
const IV_ONE_TXT = '면접은 한 회차만 신청할 수 있습니다. 회차를 바꾸려면 면접 신청 카드에서 지금 신청을 취소한 뒤 다시 신청해 주세요.';
const ivTOneNote = () => { const b=ivTBooked(); return b&&ivTRounds().some(x=>x.applyOpen!==false&&x.id!==b.rid)?`<div class="ivqlock wait"><b>다른 회차 면접은 신청할 수 없습니다</b><span>${IV_ONE_TXT}</span></div>`:''; };
/* 「접수 완료」 화면에 띄워 둔 신청(P.done)을 서버가 돌려준 최신 것으로 바꿈: 그 화면에서 시간을 고르거나 취소한 뒤 예전 내용이 남지 않게 */
const ivDoneSync = () => { const P=ivpS(); if(P.done){ const n=ivTApps().find(x=>x.id===P.done.id); if(n) P.done=n; } };
const IV_FIELDS = ['창의과학','문화예술','체육','교과교육','기후환경','학교적응정서','인문사회'];
const ivFldTxt = L => (L&&L.length)?L.join(', '):'고르세요 (여러 개 가능)';
const ivNeedMode = (r,reg) => !!(r&&(r.near||[]).length&&reg&&ivRgGrp(reg));
function ivSlotPick(r,cur,act,minD,mark){ const tk=new Set(r.taken||[]), nk=ivNowKey(), D=ivSlots(r).filter(x=>!minD||x.d>minD).map(x=>({...x,list:x.list.filter(s=>s.key>nk)})).filter(x=>x.list.length);
  if(!D.length) return '<div class="small muted">열린 면접 시간이 없습니다.</div>';
  const free=x=>x.list.filter(s=>!(r.off||{})[s.key]&&(!tk.has(s.key)||s.key===cur)).length, U=S.ui, dk='ivd_'+r.id+'_'+act, per=10;
  let sel=U[dk]||((cur||mark)?(cur||mark).split(' ')[0]:''); if(!D.some(x=>x.d===sel)) sel=(D.find(x=>free(x))||D[0]).d;
  const idx=D.findIndex(x=>x.d===sel), pg=U[dk+'p']!=null?Math.max(0,Math.min(U[dk+'p'],Math.ceil(D.length/per)-1)):Math.floor(idx/per), P=D.slice(pg*per,pg*per+per), day=D[idx];
  const chips=`<div class="ivdcs">${pg>0?`<button class="ivdc nav" data-act="ivdpg" data-k="${dk}" data-v="${pg-1}">← 이전</button>`:''}${P.map(x=>{ const f=free(x); return `<button class="ivdc ${x.d===sel?'on':''} ${f?'':'full'}" data-act="ivday1" data-k="${dk}" data-v="${esc(x.d)}" ${f||x.d===sel?'':'disabled'}><b>${esc(ivDayLab(x.d).replace(/\(.\)/,''))}</b><i>${DOWS[dowOf(x.d)]} · ${f?`빈칸 ${f}`:'마감'}</i></button>`; }).join('')}${(pg+1)*per<D.length?`<button class="ivdc nav" data-act="ivdpg" data-k="${dk}" data-v="${pg+1}">다음 →</button>`:''}</div>`;
  const half=[...new Set(day.list.map(s=>ivHalf(s.t)))];
  return chips+`<div class="small muted">면접은 하루, 한 시간만 고릅니다. 다른 날짜를 누르면 고른 시간은 지워집니다.</div>`+half.map(h=>{ const L=day.list.filter(s=>ivHalf(s.t)===h); return `<div class="ivdayg"><div class="ivdl">${esc(ivDayLab(day.d))} <span class="small muted">${h}</span></div><div>${L.map(s=>{ const off=(r.off||{})[s.key], t=tk.has(s.key)&&s.key!==cur, on=s.key===cur, nw=!!mark&&s.key===mark; return `<button class="ivsl ${on?'tk':nw?'now':off||t?'off':''}" data-act="${act}" data-v="${esc(s.key)}" ${off||t?'disabled':''} aria-pressed="${on}">${s.t}</button>`; }).join('')}</div></div>`; }).join(''); }
const IV_TST = {applied:'접수 완료',sent:'참석 확인 필요',ok:'참석 확정',chg:'변경 요청함',wait:'지역 면접 대기',kept:'면접 기록으로 등록 완료'};
const IV_TMSG = {applied:'접수 완료되었습니다. 담당자가 면접 일정을 확인하면 이 화면과 문자로 알려 드립니다.',sent:'담당자가 면접 일정을 확정했습니다. 참석 여부를 알려 주세요.',ok:'참석이 확정되었습니다. 면접 당일 시간에 맞춰 와 주세요.',chg:'일정 변경 요청을 보냈습니다. 고르셨던 시간은 비웠습니다. 「면접 시간 고르기」로 새 시간을 고르시거나, 담당자가 정해 연락드립니다.',wait:'지역 연수 때 면접을 보는 사전 등록입니다. 지역 면접 일정이 정해지면 담당자가 직접 안내합니다.',done:'면접을 마쳤습니다. 결과는 담당자가 안내합니다.',noshow:'면접에 참석하지 않은 것으로 기록되었습니다. 문의는 면접을 연 대학 담당자에게 해 주세요.',cancel:'취소한 신청입니다.',pass:'합격하셨습니다. 강사 명단에 등록되어 강사 배치 신청을 할 수 있습니다.',hold:'결과를 검토하고 있습니다. 담당자가 안내합니다.',fail:'이번 면접 결과 선발되지 않았습니다.'};
function ivTAppCard(a){ if(a.status==='pool') return ivPoolCard(a);
  if(a.mode==='other'){ const U=S.ui, w=ivqOtherWaitT(a); return `<div class="ivtc"><div class="row between" style="gap:8px"><b>타대학 면접 결과 등록 요청</b><span class="ivp ${w?'w':'g'}">${w?'결과 등록 기다림':'처리됨'}</span></div>${U.ivoEdit==='t'?ivqOtherAsk('t'):ivqOtherBox(a)}
    ${U.ivoEdit==='t'?'':`<div class="row" style="gap:6px;margin-top:8px">${w?'<button class="btn sm" data-act="ivqoedit" data-v="t">면접 본 대학 · 해 고치기</button>':''}<button class="btn sm" data-act="ivqocancel" ${U.ivoBusy?'disabled':''}>요청 취소</button></div>`}</div>`; } const st0=ivSt(a.status), st=[st0[0],IV_TST[a.status]||st0[1],st0[2]], live=IV_LIVE.includes(a.status), U=S.ui, r=ivTRounds().find(x=>x.id===a.rid);
  const sd=a.mode!=='local'&&a.slot?String(a.slot).slice(0,10):'', canChg=!sd||sd>grToday(), dl=sd?ivDayLab(addDay(sd,-1)):'';
  const chgNote=!live||!sd?'':canChg?(['ok','sent'].includes(a.status)?`<div class="small muted ivchgn">일정 변경은 면접 하루 전인 ${esc(dl)}까지 남은 날짜 · 시간 중에서 고를 수 있습니다. 면접 당일에는 변경할 수 없습니다.</div>`:''):`<div class="ivnote" style="margin-top:8px">면접 당일에는 일정을 바꿀 수 없습니다. 부득이한 경우 면접을 연 대학 담당자에게 바로 연락해 주세요.</div>`;
  const when=a.mode==='local'?`<b>${esc(a.lvenue||'지역 연수')} 면접 대기</b> · ${esc(a.region)}`:!a.slot?`<b>면접 시간을 다시 골라 주세요</b>${a.prevSlot?` <span class="small muted">이전 ${esc(ivSlotLab(a.prevSlot))} (변경 요청으로 비웠습니다)</span>`:''}`:`<b>${esc(ivSlotLab(a.slot))}</b> · ${esc(a.place||'')}${a.addr?`<div class="small muted">주소 ${esc(a.addr)} <button class="lnk small" data-act="copytext" data-t="${esc(a.addr)}">주소 복사</button></div>`:''}`;
  const chg=U.ivChg===a.id&&canChg?`<div class="ivchg"><b>일정 변경</b> <span class="small muted">면접 하루 전${dl?`인 ${esc(dl)}`:''}까지 · 남은 날짜 · 시간 중에서 고릅니다. 바꾸면 담당자가 다시 일정을 확인한 뒤 참석 여부를 다시 묻습니다.</span>
     ${r?ivSlotPick(r,U.ivChgSlot||'','ivcslot',grToday()):'<div class="small muted">고를 수 있는 시간이 없습니다. 사유를 적어 변경 요청을 보내 주세요.</div>'}
     <label class="f">사유 (선택 · 시간을 고르지 않으면 꼭 적어 주세요)<textarea id="ivc-note" rows="2" maxlength="300" placeholder="예: 1/15 오전은 어렵고 오후는 가능합니다"></textarea></label>
     <div class="row" style="gap:6px"><button class="btn pri" data-act="ivachg" data-v="${esc(a.id)}">${U.ivChgSlot?'이 시간으로 바꾸기':'변경 요청 보내기'}</button><button class="btn" data-act="ivchgx">돌아가기</button></div></div>`:'';
  /* 신규 등록 이력서(a.cv: 면접이 끝나기 전까지 서버가 함께 보냄): 보완 요청 · 보완 제출 안내, 등록 확인 전이면 고치기 */
  const cvOn=live&&!!a.cv, supReq=cvOn&&!a.chk&&a.sup&&!a.sup.doneAt, canEdit=cvOn&&!a.chk&&!supReq;
  const cvNote=supReq?ivqSupBanner(a.sup,a.id):cvOn&&!a.chk&&a.sup&&a.sup.doneAt?`<div class="ivqlock ok"><b>보완 내용을 제출했습니다 (${esc(a.sup.doneAt)}).</b><span>담당자가 확인하면 등록 확인이 완료됩니다.</span></div>`:'';
  const cvBtn=canEdit?`<button class="btn sm" data-act="ivqedit" data-v="${esc(a.id)}">${ivTOn()?'이력서 고치기':'등록 내용 고치기'}</button>`:'';
  return `<div class="ivtc ${live?'':'end'} ${a.status==='sent'?'ask':''}"><div class="row between" style="gap:8px"><div><b>${esc(a.title||'강사 면접')}</b> <span class="small muted">${esc(orgShort(a.org||''))}</span></div><span class="ivp ${st[2]}">${st[1]}</span></div>
    <div style="margin-top:6px">${when}</div><div class="small" style="margin-top:4px">${esc(IV_TMSG[a.status]||'')}</div>${a.note&&['chg','applied'].includes(a.status)?`<div class="small muted">${esc(a.note)}</div>`:''}${chgNote}${cvNote}
    ${a.status==='sent'&&U.ivChg!==a.id?`<div class="ivask"><b>면접 일정이 확정되었습니다.</b> ${esc(ivSlotLab(a.slot))} · ${esc(a.place||'')}${a.addr?`<div class="small">주소 ${esc(a.addr)}</div>`:''}<div class="small">참석하시면 「참석합니다」를, 일정이 어려우면 「일정 변경 요청」을 눌러 주세요.</div><div class="row" style="gap:6px;margin-top:8px"><button class="btn pri" data-act="ivaok" data-v="${esc(a.id)}">참석합니다</button>${canChg?`<button class="btn" data-act="ivchg" data-v="${esc(a.id)}">일정 변경 요청</button>`:''}</div></div>`:''}
    ${live&&U.ivChg!==a.id&&a.status!=='sent'?`<div class="row" style="gap:6px;margin-top:8px">${canChg?`<button class="btn sm" data-act="ivchg" data-v="${esc(a.id)}">${a.mode==='local'?'호서대 대면 면접으로 바꾸기':!a.slot?'면접 시간 고르기':a.status==='ok'?'일정 변경':'일정 변경 요청'}</button>`:''}${cvBtn}<button class="btn sm" data-act="ivacancel" data-v="${esc(a.id)}">신청 취소</button></div>`:a.status==='sent'&&U.ivChg!==a.id&&cvBtn?`<div class="row" style="gap:6px;margin-top:8px">${cvBtn}</div>`:''}${chg}</div>`; }
/* 신청서 */
function ivTForm(){ const P=ivpS(), ivOpenR=x=>x.applyOpen!==false; if(ivTOn()&&!P.f._pre){ const t0=S.instructors.find(x=>x.id===S.ui.tAuth); if(t0){ P.f={...P.f,_pre:1,fields:(typeof fieldsOf==='function'?fieldsOf(t0):[]).filter(x=>IV_FIELDS.includes(x)),years:t0.years!=null&&t0.years!==''?String(t0.years):''}; } } const f=P.f, R=ivTFreeRounds(), t=ivTOn()?S.instructors.find(x=>x.id===S.ui.tAuth):null;
  /* 신규 강사(로그인 안 함)는 늘 강사 정보(이력서)부터: 등록이 없으면 등록 화면, 있으면 위 카드의 「이 정보로 면접 신청」으로 시간을 고름.
     아래 예전 신청서(이력서 없이 시간만 고르기)는 로그인한 기존 강사만 씀 — 신규 강사에게 보이면 이력서와 따로 노는 신청이 생김.
     예전 신청서로 이미 시간만 고른 사람(진행 중인 신청은 있는데 이력서가 없음 · hasCv 는 새 서버가 보냄)에게는 강사 정보 입력을 다시 보여 줌 */
  if(!t){ const on=ivTApps().filter(a=>a.status==='pool'||IV_LIVE.includes(a.status)); if(!on.length) return ivPoolForm();
    const noCv=on.every(a=>a.status!=='pool'&&a.hasCv===false);
    if(noCv){ const f=ivqF(), C=(S.ivMine&&S.ivMine.cred)||{}; if(C.name&&C.phone) Object.assign(f,{name:C.name,phone:C.phone,idLock:true}); }   /* 신청한 면접과 같은 이름 · 휴대폰이어야 이력서가 그 신청에 연결됨 → 고정 */
    return noCv?`<div class="ivqlock"><b>강사 정보(이력서)가 아직 등록되지 않았습니다.</b><span>면접 전에 아래 강사 정보를 입력해 제출해 주세요. 신청한 면접 시간은 그대로 유지됩니다.</span></div>${ivPoolForm()}`:ivTOneNote(); }
  if(!R.length) return ivTOneNote()||(ivTRounds().filter(ivOpenR).length||ivTApps().some(a=>a.status==='pool'||IV_LIVE.includes(a.status))?'':`<div class="panel muted">지금 신청할 수 있는 면접 회차가 없습니다. 면접 일정이 열리면 이 화면에서 신청할 수 있습니다.</div>`);
  const r=R.find(x=>x.id===P.rid)||R[0], need=ivNeedMode(r,f.region), mode=need?(P.mode||''):'slot';
  const fld=(k,l,x)=>`<label class="f">${l}<input data-ivp="${k}" value="${esc(f[k]??'')}" ${x||''}></label>`;
  return `<div class="panel stack ivform"><h3>면접 신청</h3>
   ${R.length>1?`<div class="ivrsel">${R.map(x=>`<button class="ivtc pick ${x.id===r.id?'on':''}" data-act="ivprid" data-v="${esc(x.id)}"><b>${esc(x.title)}</b><span class="small muted">${esc(orgShort(x.org))} · ${esc(x.place||'')} · 신청 ~${esc(x.to?md(x.to):'')}</span></button>`).join('')}</div>`:`<div class="small muted"><b style="color:var(--ink)">${esc(r.title)}</b> · ${esc(orgShort(r.org))} · ${esc(r.place||'')} · 신청 기간 ${esc(r.from?md(r.from):'')} ~ ${esc(r.to?md(r.to):'')} · 면접 ${IV_LEN}분${r.addr?`<div>면접 장소 주소: ${esc(r.addr)}</div>`:''}</div>`}
   <div class="ivgrid">${t?`<label class="f">이름<input value="${esc(t.name)}" disabled></label><label class="f">휴대폰<input value="${esc(t.phone||'')}" disabled></label>`:`${fld('name','이름','autocomplete="name"')}${fld('phone','휴대폰','inputmode="tel" placeholder="010-0000-0000" autocomplete="tel"')}${fld('email','이메일 (선택)','inputmode="email" autocomplete="email"')}`}
    <label class="f">지역1 (도 · 광역시)<select data-ivp="rg1"><option value="">고르세요</option>${Object.keys(IV_RG).map(x=>`<option ${x===f.rg1?'selected':''}>${x}</option>`).join('')}</select></label>
    ${(IV_RG[f.rg1]||[]).length?`<label class="f">지역2 (시 · 군 · 구)<select data-ivp="rg2"><option value="">고르세요</option>${IV_RG[f.rg1].map(x=>`<option ${x===f.rg2?'selected':''}>${x}</option>`).join('')}</select></label>`:''}
    <div class="f ivmsf"><span>희망 분야</span><details class="ivms"><summary id="ivms-sum">${esc(ivFldTxt(f.fields))}</summary><div class="ivms-l">${IV_FIELDS.map(x=>`<label><input type="checkbox" data-ivfld="${x}" ${(f.fields||[]).includes(x)?'checked':''}> ${x}</label>`).join('')}</div></details></div>
    ${fld('years','교육 경력(년)','inputmode="numeric" pattern="[0-9]*" maxlength="2" placeholder="숫자만"')}</div>
   <div class="small muted">교육 경력은 추후 경력 증빙 자료를 요청할 수 있습니다.</div>
   ${need?`<div class="ivnote">${esc(({cn:'충남 천안 · 아산 외 지역은',cb:'충북 지역은',dj:'대전 · 세종 지역은'})[ivRgGrp(f.region)])} 추후 <b>${esc(ivVenues(r)[ivRgGrp(f.region)])}</b>에서 강사 연수를 진행할 때 강사 면접에 함께 참여할 수 있습니다. 미리 등록을 원하시면 <b>호서대 대면 면접</b>으로도 신청할 수 있습니다.</div>
     <label class="ivradio"><input type="radio" name="ivmode" data-ivmode="local" ${mode==='local'?'checked':''}><span><b>${esc(ivVenues(r)[ivRgGrp(f.region)])} 연수 때 면접 볼게요</b><span class="small muted">사전 등록만 하고, 지역 면접 일정이 정해지면 담당자가 안내합니다</span></span></label>
     <label class="ivradio"><input type="radio" name="ivmode" data-ivmode="slot" ${mode==='slot'?'checked':''}><span><b>호서대 대면 면접으로 신청할게요</b><span class="small muted">아래 일정표에서 시간을 고릅니다${r.place?` · 장소 ${esc(r.place)}`:''}</span></span></label>`:''}
   ${mode==='slot'&&f.region?`<div><b>면접 시간</b> <span class="small muted">한 칸에 한 명 · 면접 ${IV_LEN}분</span>${ivSlotPick(r,P.slot||'','ivpslot')}</div>`:!f.region?'<div class="small muted">지역을 고르면 면접 시간을 고를 수 있습니다.</div>':''}
   ${t?'':`<div class="ivgrid"><label class="f">비밀번호 (숫자 6~12자리)<input id="ivp-pin" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password" value="${esc(IVPIN.a)}"></label><label class="f">비밀번호 확인<input id="ivp-pin2" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password" value="${esc(IVPIN.b)}"></label></div>
    <div class="small muted">같은 화면 「신청 확인」에서 이 비밀번호로 신청 내용을 보고, 참석 확정 · 일정 변경 · 취소를 합니다. 선발되면 강사 포털 로그인에도 이 비밀번호를 그대로 씁니다.</div>
    <details class="ivagree"><summary>개인정보 수집 · 이용 안내</summary><dl class="kv small"><dt>수집 목적</dt><dd>강사 면접 일정 안내 · 진행, 선발 시 강사 명단 등록</dd><dt>수집 항목</dt><dd>이름, 휴대폰 번호, 이메일, 활동 지역, 희망 분야, 교육 경력</dd><dt>보유 기간</dt><dd>면접 종료 후 1년 (선발 시 강사 명단 등록 기간)</dd></dl></details>
    <label class="ivradio"><input type="checkbox" data-ivp="agree" ${f.agree?'checked':''}><span>개인정보 수집 · 이용에 동의합니다</span></label>`}
   <div class="row" style="gap:6px"><button class="btn pri" data-act="ivpsend">${mode==='local'?'사전 등록하기':P.slot?`${esc(ivSlotLab(P.slot))} 면접 신청하기`:'면접 신청하기'}</button></div></div>`; }
/* 신규 강사: 신청 확인 */
function ivLookBox(){ const L=ivpS().look;
  return `<details class="panel ivlook" ${S.ui.ivLookOpen?'open':''}><summary><b>이미 신청했어요 · 신청 확인</b> <span class="small muted">등록 내용 수정 · 면접 신청 · 참석 확정 · 일정 변경 · 취소</span></summary>
   <div class="ivgrid" style="margin-top:8px"><label class="f">이름<input id="ivl-name" value="${esc(L.name||'')}"></label><label class="f">휴대폰<input id="ivl-phone" value="${esc(L.phone||'')}" inputmode="tel"></label><label class="f">비밀번호<input id="ivl-pin" type="password" inputmode="numeric" maxlength="12"></label></div>
   <div class="row" style="gap:6px;margin-top:6px"><button class="btn" data-act="ivlook">신청 확인</button><button class="btn" data-act="ivpinreq">비밀번호 초기화 요청</button></div>${ivPinReqNote()}
   <div class="small muted" style="margin-top:6px">비밀번호를 잊었다면 이름 · 휴대폰을 넣고 「비밀번호 초기화 요청」을 누르세요.</div></details>`; }
/* 신규 강사 비밀번호 초기화 요청(2026.12.15-1 서버): 강사 로그인 화면과 같은 teacherPinReq · 같은 관리자 목록 */
const ivPinReqNote = () => { const q=S.ui.ivPinReqOk; if(!q) return ''; return `<div class="notice stack" style="gap:4px;margin-top:10px"><b>${q.already?'이미 비밀번호 초기화 요청이 접수되어 있습니다':'비밀번호 초기화 요청을 접수했습니다'}</b><span class="small">담당자가 확인하고 초기화하면, 같은 이름 · 휴대폰으로 「신청 확인」을 눌러 앞으로 쓸 새 비밀번호를 넣어 주세요. 처음 넣은 번호가 새 비밀번호가 됩니다. 업무 시간(평일 9시~18시) 외에는 처리가 늦어질 수 있습니다.</span></div>`; };
/* 신규 강사 등록 화면 머리: 선발 절차 3단계 + 지금 면접 회차 상황 */
function ivNewHead(){ const P=ivpS(), ld=!(S.ivPub||{}).loaded, R=ld?[]:ivTRounds().filter(r=>r.applyOpen!==false), cur=P.done?2:1;
  const ST=[['신규 강사 등록 신청','강사 정보 입력'],['면접 시간 선택 · 면접',R.length?'제출 뒤 바로<br>면접 시간 선택':'면접 회차 개설 시<br>문자로 안내'],['강사 등록 완료','로그인 후<br>수업 배치 신청']];
  const steps=`<ol class="ivst">${ST.map((x,i)=>`<li class="${i+1===cur?'on':i+1<cur?'ok':''}"><span class="n">${i+1<cur?'✓':i+1}</span><b>${x[0]}</b><span class="d">${x[1]}</span>${i+1===cur?'<span class="now">지금 단계</span>':''}</li>`).join('')}</ol>`;
  const st=ld?'':R.length?`<div class="ivstat open"><b>지금 면접 신청을 받고 있습니다.</b><span>${R.map(r=>`${esc(r.title||'')}${r.to?` (신청 ~${esc(md(r.to))})`:''}`).join(' · ')}</span><span class="muted">아래 강사 정보를 모두 입력해 제출하면, 바로 면접 시간을 고를 수 있습니다. 면접 때 입력한 정보를 보고 진행합니다.</span></div>`
   :`<div class="ivstat"><b>지금은 개설된 면접 회차가 없습니다.</b><span class="muted">강사 정보를 먼저 입력해 두시면, 면접 회차가 열릴 때 입력하신 연락처로 면접 안내 문자를 보내 드립니다.</span></div>`;
  return `<div class="panel stack ivnh"><div><button class="lnk" data-act="ivback">← 강사 로그인 화면으로</button></div><div><h2>신규 강사 등록</h2><div class="muted small" style="margin-top:4px">강사 명단에 없는 분이 강사로 선발되기까지의 절차입니다.</div></div>${steps}${st}</div>`; }
function viewTeacherIv(){ const t=S.ui.tAuth?S.instructors.find(x=>x.id===S.ui.tAuth):null, P=ivpS();
  if(!t) ivPubLoad();
  const head=t?`<div class="tivh"><h2>강사 면접</h2><p class="muted small">면접 일정을 확인하고 신청합니다.</p></div>`:ivNewHead();
  if(!t&&!(S.ivPub||{}).loaded) return `<div class="stack tpage" style="max-width:${t?'760px':'960px;margin:8px auto 0;width:100%'}">${head}<div class="panel muted">면접 일정을 불러오는 중…</div></div>`;
  if(P.done){ const a=P.done; return `<div class="stack tpage" style="max-width:${t?'760px':'960px;margin:8px auto 0;width:100%'}">${head}<div class="panel stack ivdone"><h3>${a.status==='pool'?'신규 강사 등록 제출이 완료되었습니다':a.mode==='local'?'사전 등록이 완료되었습니다':'접수 완료되었습니다'}</h3>${ivTAppCard(a)}<div class="small muted">${t?'':'이 화면 「신청 확인」에서 이름 · 휴대폰 · 비밀번호로 다시 볼 수 있습니다.'}</div><div><button class="btn" data-act="ivdonex">확인</button></div></div>${ivqDoneModal()}</div>`; }
  const A=ivTApps().filter(a=>!(t&&a.mode==='pool'&&!a.rid&&!a.cv)), err=(S.ivPub||{}).err&&!t?`<div class="notice bad">${esc(S.ivPub.err)}</div>`:'';
  return `<div class="stack tpage${t?tSwap('tiv'):''}" style="max-width:${t?'760px':'960px;margin:8px auto 0;width:100%'}">${head}${err}
   ${A.length?`<div class="panel stack"><h3>내 면접 신청</h3>${A.map(ivTAppCard).join('')}</div>`:''}
   ${ivpS().qedit?ivPoolForm(ivpS().qedit):t&&S.iv&&S.iv.hasScore?`<div class="panel"><div class="ivqlock ok"><b>${S.iv.skip?'면접 면제 대상입니다.':'면접 완료 기록이 있습니다.'}</b><span>면접을 ${S.iv.skip?'':'다시 '}신청하지 않아도 됩니다. 수업 신청 메뉴에서 수업을 신청해 주세요.</span></div></div>`:(t&&!A.some(a=>a.mode==='other'&&a.status!=='cancel')?`<div class="panel">${ivqOtherAsk('t')}</div>`:'')+(ivqTNeed()?ivPoolForm():ivTForm())}${t||S.ivMine?'':ivLookBox()}${t?'':tHelp(true)}</div>`; }
/* 강사 화면: 면접 완료 기록(점수)이 없는 기존 강사 안내 (관리자가 켰을 때만) · 강사에게는 「점수」라는 말을 쓰지 않음 */
function tIvAskBanner(){ const I=S.iv, A=((I&&I.apps)||[]).filter(a=>a.status==='sent'); if(!A.length) return '';
  return A.map(a=>`<div class="ivask"><b>면접 일정이 확정되었습니다.</b> ${esc(a.title||'')} · ${esc(ivSlotLab(a.slot))} · ${esc(a.place||'')}${a.addr?` (${esc(a.addr)})`:''}<div class="small">참석 여부를 알려 주세요.</div><div class="row" style="gap:6px;margin-top:8px"><button class="btn pri sm" data-act="ivaok" data-v="${esc(a.id)}">참석합니다</button>${String(a.slot||'').slice(0,10)>grToday()?`<button class="btn sm" data-act="ivgo">일정 변경 요청하러 가기</button>`:''}</div></div>`).join(''); }
function tIvBanner(t){ const ask=tIvAskBanner(); if(ask) return ask; const I=S.iv; if(!t||!I||!I.notice||I.hasScore||(I.apps||[]).some(a=>IV_LIVE.includes(a.status))) return '';
  return `<div class="ivnote"><b>면접 완료 기록이 없습니다.</b> 면접을 아직 보지 않았다면 <b>면접 신청</b>을 해 주세요. 이미 면접을 봤다면 면접을 본 기관(대학)에 면접 결과 등록을 요청해 주세요.
   <div class="row" style="gap:6px;margin-top:8px"><button class="btn sm pri" data-act="ivgo">면접 신청하기</button><button class="btn sm" data-act="ivorgs">${S.ui.ivOrgs?'문의처 닫기':'운영 대학별 문의처 보기'}</button></div>${S.ui.ivOrgs?`<div style="margin-top:8px">${orgContactTable()}</div>`:''}</div>`; }
function ivTInfo(){ const P=ivpS(), f=P.f, t=ivTOn()?S.instructors.find(x=>x.id===S.ui.tAuth):null, R=ivTFreeRounds(), r=R.find(x=>x.id===P.rid)||R[0];
  if(!r) return {err:'신청할 수 있는 면접 회차가 없습니다'};
  const need=ivNeedMode(r,f.region), mode=need?P.mode:'slot';
  if(!t){ if(!String(f.name||'').trim()) return {err:'이름을 적어 주세요'}; if(!/^010\d{8}$/.test(digits(f.phone))) return {err:'휴대폰 번호(010)를 정확히 적어 주세요'}; }
  if(!f.region) return {err:'지역1 · 지역2를 골라 주세요'};
  if(!mode) return {err:'면접 방법(지역 연수 때 / 호서대 대면 면접)을 골라 주세요'};
  if(mode==='slot'&&!P.slot) return {err:'면접 시간을 골라 주세요'};
  if(!(f.fields||[]).length) return {err:'희망 분야를 하나 이상 골라 주세요'};
  if(f.years!==''&&f.years!=null&&!/^\d{1,2}$/.test(String(f.years))) return {err:'교육 경력은 숫자(년)로만 적어 주세요'};
  const info={rid:r.id,mode,lvenue:mode==='local'?ivVenues(r)[ivRgGrp(f.region)]:'',slot:mode==='slot'?P.slot:'',region:f.region,field:(f.fields||[]).join(', '),years:f.years||''};
  if(!t){ const p1=(document.getElementById('ivp-pin')||{}).value||'', p2=(document.getElementById('ivp-pin2')||{}).value||''; if(!/^\d{6,12}$/.test(p1)) return {err:'비밀번호를 숫자 6~12자리로 정해 주세요'}; if(p1!==p2) return {err:'두 번 입력한 비밀번호가 다릅니다'}; if(!f.agree) return {err:'개인정보 수집 · 이용에 동의해 주세요'};
    Object.assign(info,{name:f.name.trim(),phone:f.phone,email:f.email||'',agree:true,pin:p1}); }
  return {info}; }
function ivMineAct(id,act,note,slot){ const C=(S.ivMine||{}).cred; if(!C) return;
  ivCall('ivAct',C.name,C.phone,C.pin,id,act,note||'',slot||'').then(d=>{ ivpS().busy=false; S.ivMine={...S.ivMine,apps:d.apps||[],rounds:d.rounds||[]}; ivDoneSync(); S.ui.ivChg=''; S.ui.ivChgSlot=''; render(); toast({ok:'참석을 확정했습니다. 담당자에게도 확정으로 표시됩니다',chg:slot?'면접 시간을 바꿨습니다':'변경 요청을 보냈습니다',cancel:'신청을 취소했습니다'}[act]); }).catch(e=>{ ivpS().busy=false; render(); toast(ivErr(e)); }); }
function ivTAct(a,el){ const U=S.ui, P=ivpS();
  switch(a){
    case 'ivgo': { if(el.dataset.look) U.ivLookOpen=true; const g=U.tDenied; if(g){ P.f={...P.f,name:g.name,phone:g.phone}; U.tDenied=null; } P.done=null; goView('tiv'); return true; }
    case 'ivback': goView('teacher'); return true;
    case 'ivday1': { U[el.dataset.k]=el.dataset.v; const act=String(el.dataset.k).split('_').pop(), d=el.dataset.v;   /* 면접은 하루 · 한 칸만: 다른 날을 누르면 고른 시간을 지움 */
      const G={ivpslot:[()=>P.slot,v=>{ P.slot=v; }],ivqslot:[()=>U.ivqSlot,v=>{ U.ivqSlot=v; }],ivcslot:[()=>U.ivChgSlot,v=>{ U.ivChgSlot=v; }],ivslotpk:[()=>U.ivSlotNew,v=>{ U.ivSlotNew=v; }]}[act];
      if(G&&G[0]()&&String(G[0]()).split(' ')[0]!==d) G[1](''); return true; }
    case 'ivdpg': U[el.dataset.k+'p']=+el.dataset.v; return true;
    case 'ivorgs': U.ivOrgs=!U.ivOrgs; return true;
    case 'ivprid': P.rid=el.dataset.v; P.slot=''; return true;
    case 'ivpslot': P.slot=P.slot===el.dataset.v?'':el.dataset.v; return true;
    case 'ivdonex': P.done=null; return true;
    case 'ivpsend': { if(P.busy) return; const x=ivTInfo(); if(x.err){ toast(x.err); return; }
      P.busy=true; const lab=el.textContent; el.disabled=true; el.classList.add('busy'); el.textContent='신청을 보내는 중입니다… 잠시만 기다려 주세요'; const done=()=>{ P.busy=false; };
      if(ivTOn()&&typeof window.ivTCall==='function'){ window.ivTCall('teacherIvApply',x.info).then(()=>{ done(); const a=(S.iv&&S.iv.apps||[]).find(z=>z.rid===x.info.rid&&z.status!=='cancel'); P.done=a||null; if(a) P.slot=''; render(); }); return; }
      ivCall('ivApply',x.info).then(d=>{ done(); P.done=d.app; P.slot=''; S.ivPub={rounds:d.rounds||[],loaded:true}; S.ivMine={apps:[d.app],rounds:d.rounds||[],cred:{name:x.info.name,phone:x.info.phone,pin:x.info.pin}}; IVPIN.a=IVPIN.b=''; render(); toast(d.app.mode==='local'?'사전 등록이 완료되었습니다':'접수 완료되었습니다'); window.scrollTo({top:0,behavior:'smooth'}); }).catch(e=>{ done(); el.disabled=false; el.classList.remove('busy'); el.textContent=lab; toast(ivErr(e)); }); return; }
    case 'ivlook': { const n=(document.getElementById('ivl-name')||{}).value||'', p=(document.getElementById('ivl-phone')||{}).value||'', pin=(document.getElementById('ivl-pin')||{}).value||''; P.look={name:n,phone:p};
      ivCall('ivMine',n.trim(),p,pin).then(d=>{ S.ivMine={apps:d.apps||[],rounds:d.rounds||[],cred:{name:n.trim(),phone:p,pin}}; if(d&&d.newPin){ S.ui.ivPinReqOk=null; toast('새 비밀번호를 정했습니다. 앞으로 신청 확인과 강사 로그인에 이 번호를 씁니다'); } render(); }).catch(e=>toast(ivErr(e))); return; }
    case 'ivpinreq': { const n=((document.getElementById('ivl-name')||{}).value||'').trim(), p=((document.getElementById('ivl-phone')||{}).value||'').trim(); P.look={name:n,phone:p};
      if(!n||p.replace(/[^0-9]/g,'').length<10){ toast('이름과 휴대폰 번호를 먼저 넣어 주세요'); return; }
      el.disabled=true; el.textContent='요청 보내는 중…';
      ivCall('teacherPinReq',n,p).then(r=>{ S.ui.ivPinReqOk={already:!!(r&&r.already)}; render(); toast(r&&r.already?'이미 초기화 요청이 접수되어 있습니다':'비밀번호 초기화 요청을 접수했습니다'); }).catch(e=>{ el.disabled=false; el.textContent='비밀번호 초기화 요청'; toast(ivErr(e)); }); return; }
    case 'ivchg': U.ivChg=el.dataset.v; U.ivChgSlot=''; return true;
    case 'ivchgx': U.ivChg=''; U.ivChgSlot=''; return true;
    case 'ivcslot': U.ivChgSlot=U.ivChgSlot===el.dataset.v?'':el.dataset.v; return true;
    case 'ivaok': case 'ivachg': case 'ivacancel': { if(P.busy) return; const id=el.dataset.v, act=a==='ivaok'?'ok':a==='ivachg'?'chg':'cancel', note=act==='chg'?((document.getElementById('ivc-note')||{}).value||'').trim():'', slot=act==='chg'?(U.ivChgSlot||''):'';
      if(act==='chg'&&!slot&&!note){ toast('어떤 일정이 어려운지 적거나 바꿀 시간을 골라 주세요'); return; }
      if(act==='cancel'&&!confirm('면접 신청을 취소할까요?')) return;
      P.busy=true; el.disabled=true; el.textContent='처리하는 중…';
      if(ivTOn()&&typeof window.ivTCall==='function'){ window.ivTCall('teacherIvAct',id,act,note,slot).then(()=>{ P.busy=false; ivDoneSync(); U.ivChg=''; U.ivChgSlot=''; render(); }); return; }
      ivMineAct(id,act,note,slot); return; }
  }
  return null; }
document.addEventListener('input',e=>{ const t=e.target; if(t&&t.dataset&&t.dataset.ivp==='years'){ const v=t.value.replace(/\D/g,'').slice(0,2); if(v!==t.value) t.value=v; } });
document.addEventListener('change',e=>{ const t=e.target, U=S&&S.ui; if(!t||!U||U.role!=='teacher') return;
  if(t.dataset.ivfld){ const P=ivpS(), L=new Set(P.f.fields||[]); if(t.checked) L.add(t.dataset.ivfld); else L.delete(t.dataset.ivfld); P.f={...P.f,fields:IV_FIELDS.filter(x=>L.has(x))}; const sm=document.getElementById('ivms-sum'); if(sm) sm.textContent=ivFldTxt(P.f.fields); return; }
  if(t.dataset.ivp){ const P=ivpS(), k=t.dataset.ivp; P.f={...P.f,[k]:t.type==='checkbox'?t.checked:t.value}; if(k==='rg1'){ P.f.rg2=''; } if(k==='rg1'||k==='rg2'){ P.f.region=ivRgDone(P.f.rg1,P.f.rg2)?[P.f.rg1,P.f.rg2].filter(Boolean).join(' '):''; P.mode=''; P.slot=''; } if(t.tagName==='SELECT') render(); return; }
  if(t.dataset.ivmode){ ivpS().mode=t.dataset.ivmode; render(); return; }
});
