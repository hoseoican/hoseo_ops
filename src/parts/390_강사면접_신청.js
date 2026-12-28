/* ===== 강사 화면 면접 신청: 명단에 없는 신규 강사(비밀번호로 신청 확인) · 로그인한 강사 =====
 * 공개 자료 S.ivPub {rounds}, 로그인 강사 S.iv {rounds, apps, hasScore, notice}, 신규 강사(강사 로그인으로 찾은 등록 기록) S.ivMine {apps, rounds, cred} */
const IV_RG = {'충청남도':['천안시','아산시','공주시','보령시','서산시','논산시','계룡시','당진시','금산군','부여군','서천군','청양군','홍성군','예산군','태안군'],'충청북도':['청주시','충주시','제천시','보은군','옥천군','영동군','증평군','진천군','괴산군','음성군','단양군'],'대전광역시':['동구','중구','서구','유성구','대덕구'],'세종특별자치시':[]};
const IV_VENUE_DEF = {cn:'충남 공주(미정)',cb:'충북 청주(미정)',dj:'대전(미정)'};
const ivVenues = r => ({...IV_VENUE_DEF,...((r&&r.venues)||{}),...(((ivDB&&S.ivDB&&(S.ivDB.list||[]).find(o=>o.kind==='cfg'))||{}).venues||{})});
const ivRgGrp = reg => { const [a,b]=String(reg||'').split(' '); if(a==='충청남도') return (b==='천안시'||b==='아산시')?'':'cn'; if(a==='충청북도') return 'cb'; if(a==='대전광역시'||a==='세종특별자치시') return 'dj'; return ''; };
const ivRgDone = (r1,r2) => !!r1&&(!(IV_RG[r1]||[]).length||!!r2);
const ivErr = e => String(typeof errMsg==='function'?errMsg(e):(e&&e.message||e)).replace(/「이미 신청했어요 · 신청 확인」에서/g,'강사 로그인으로 들어가').replace(/「신청 확인」에서/g,'강사 로그인 뒤');   /* 서버 문구(11.419 전) */
const ivCall = (fn,...a) => typeof run==='function'?run(fn,...a):Promise.reject(new Error('미리보기 화면에서는 면접 신청을 할 수 없습니다.'));
/* 참석 확정 · 변경이 거절됐을 때 단추 아래에 남기는 이유 (11.539) */
const ivErrBox = id => { const E=S.ui.ivActErr; return E&&E.id===id?`<div class="iverr" role="alert"><b>! 처리하지 못했습니다.</b> ${esc(String(E.m).replace(/\s*화면을 새로 고쳐 주세요\.?/,''))} 최신 일정을 다시 불러왔으니 확인한 뒤 다시 눌러 주세요.</div>`:''; };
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
/* 면접 불합격 뒤 2년 재신청 불가(11.498 · 서버 2026.12.22-2). 기준일 = 그 면접일(없으면 신청한 날) */
const IV_FAIL_YEARS = 2;
const ivTFailUntil = () => { const t=grToday(); let best=''; ivTApps().forEach(a=>{ if(a.status!=='fail') return; let d=String(a.slot||'').slice(0,10); if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){ const m=String(a.at||'').match(/(\d{4})[.\-\/]\s*(\d{1,2})[.\-\/]\s*(\d{1,2})/); d=m?`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`:''; } if(!d) return; const u=(+d.slice(0,4)+IV_FAIL_YEARS)+d.slice(4); if(u>t&&u>best) best=u; }); return best; };
const ivFailTxt = u => `이전 면접에서 선발되지 않은 기록이 있어 ${+u.slice(0,4)}. ${+u.slice(5,7)}. ${+u.slice(8,10)}.부터 다시 면접을 신청할 수 있습니다.`;
const ivTFailNote = () => { const u=ivTFailUntil(); return u?`<div class="ivqlock wait" role="status"><b>지금은 면접을 신청할 수 없습니다</b><span>${esc(ivFailTxt(u))}</span></div>`:''; };
const ivTFreeRounds = () => ivTBooked()||ivTFailUntil()?[]:ivTRounds().filter(r=>r.applyOpen!==false&&!ivTApps().some(a=>a.rid===r.id&&a.status!=='cancel'));
/* 남은 빈칸 수(ivSlotPick과 같은 기준): 지금 이후 · 신청 마감 전 날짜 · 막은 칸과 신청된 칸 제외 */
const ivRFreeN = r => { const tk=new Set(r.taken||[]), nk=ivNowKey(), off=r.off||{}; return ivSlots(r).filter(x=>ivCutOpen(r,x.d)).reduce((n,x)=>n+x.list.filter(s=>s.key>nk&&!off[s.key]&&!tk.has(s.key)).length,0); };
const ivTSlotRounds = () => ivTFreeRounds().filter(r=>ivRFreeN(r)>0);
/* 신청 기간 중인 회차는 있으나 빈칸이 모두 찬 상태 */
const ivTAllFull = () => ivTFreeRounds().length>0&&!ivTSlotRounds().length;
const IV_FULL_H = '지금 면접 시간이 모두 찼습니다.';
const IV_FULL_D = '추가 면접 일정이 열리면 등록하신 휴대폰으로 안내 문자를 보내 드립니다. 다시 등록하거나 따로 문의하지 않으셔도 됩니다.';
const ivFullBox = () => `<div class="ivqlock wait"><b>${IV_FULL_H}</b><span>${IV_FULL_D}</span></div>`;
const IV_ONE_TXT = '면접은 한 회차만 신청할 수 있습니다. 회차를 바꾸려면 면접 신청 카드의 「일정 변경」에서 옮길 회차를 고르세요. 이력서는 그대로 옮겨집니다.';
const ivTOneNote = () => { const b=ivTBooked(), fn=ivTFailNote(); if(fn) return fn; return b&&ivTRounds().some(x=>x.applyOpen!==false&&x.id!==b.rid)?`<div class="ivqlock wait"><b>다른 회차 면접은 신청할 수 없습니다</b><span>${IV_ONE_TXT}</span></div>`:''; };
/* 「접수 완료」 화면에 띄워 둔 신청(P.done)을 서버가 돌려준 최신 것으로 바꿈: 그 화면에서 시간을 고르거나 취소한 뒤 예전 내용이 남지 않게 */
const ivDoneSync = () => { const P=ivpS(); if(P.done){ const n=ivTApps().find(x=>x.id===P.done.id); if(n) P.done=n; } };
const IV_FIELDS = ['창의과학','문화예술','체육','교과교육','기후환경','학교적응정서','인문사회'];
const ivFldTxt = L => (L&&L.length)?L.join(', '):'고르세요 (여러 개 가능)';
const ivNeedMode = (r,reg) => !!(r&&(r.near||[]).length&&reg&&ivRgGrp(reg));
/* 신청 · 변경 마감: 면접일 바로 전 평일(주말 · 공휴일 건너뜀) 17:00. 서버가 날짜별 마감(r.cut)을 주면 그것을 씀 */
const IV_CUT_HM = '17:00';
const ivCutOf = (r,d) => { if(r&&r.cut&&r.cut[d]) return r.cut[d]; const h=new Set([...((r&&r.hol)||[]),...(S.holidays||[])]); let x=addDay(d,-1); for(let i=0;i<14&&(dowOf(x)===0||dowOf(x)===6||h.has(x));i++) x=addDay(x,-1); return x+' '+IV_CUT_HM; };
const ivCutOpen = (r,d) => ivNowKey() < ivCutOf(r,d);
/* 마감 시각 글: 오늘이면 「오늘 17:00」, 내일이면 「내일 17:00」, 그 밖은 「12/18(금) 17:00」. 남은 시간이 24시간 안이면 급함 */
const ivCutTxt = k => { const d=String(k).slice(0,10), hm=String(k).slice(11,16), t=grToday(); return `${d===t?'오늘':d===addDay(t,1)?'내일':ivDayLab(d)} ${hm}`; };
const ivCutLeft = k => { const m=String(k).match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/); if(!m) return 0; return (new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]).getTime()-Date.now())/36e5; };
const ivCutChip = k => { const h=ivCutLeft(k); return h<=0?'':`<span class="ivcut ${h<24?'soon':''}">${esc(ivCutTxt(k))} 마감${h<24?` · ${h<1?'1시간 안':Math.floor(h)+'시간'} 남음`:''}</span>`; };
function ivSlotPick(r,cur,act,minD,mark,noCut){ const tk=new Set(r.taken||[]), nk=ivNowKey(), D0=ivSlots(r).filter(x=>!minD||x.d>minD).map(x=>({...x,list:x.list.filter(s=>s.key>nk)})).filter(x=>x.list.length), D=noCut?D0:D0.filter(x=>ivCutOpen(r,x.d)), shut=D0.length-D.length;
  const rule='';
  if(!D.length) return D0.length?`<div class="small muted">남은 면접 날짜의 신청 · 변경이 모두 마감되었습니다.</div>`:'<div class="small muted">열린 면접 시간이 없습니다.</div>';
  const free=x=>x.list.filter(s=>!(r.off||{})[s.key]&&(!tk.has(s.key)||s.key===cur)).length, U=S.ui, dk='ivd_'+r.id+'_'+act, per=10;
  let sel=U[dk]||((cur||mark)?(cur||mark).split(' ')[0]:''); if(!D.some(x=>x.d===sel)) sel=(D.find(x=>free(x))||D[0]).d;
  const idx=D.findIndex(x=>x.d===sel), pg=U[dk+'p']!=null?Math.max(0,Math.min(U[dk+'p'],Math.ceil(D.length/per)-1)):Math.floor(idx/per), P=D.slice(pg*per,pg*per+per), day=D[idx];
  const chips=`<div class="ivdcs">${pg>0?`<button class="ivdc nav" data-act="ivdpg" data-k="${dk}" data-v="${pg-1}">${ico('back')} 이전</button>`:''}${P.map(x=>{ const f=free(x); return `<button class="ivdc ${x.d===sel?'on':''} ${f?'':'full'}" data-act="ivday1" data-k="${dk}" data-v="${esc(x.d)}" ${f||x.d===sel?'':'disabled'}><b>${esc(ivDayLab(x.d).replace(/\(.\)/,''))}</b><i>${DOWS[dowOf(x.d)]} · ${f?`빈칸 ${f}`:'마감'}</i></button>`; }).join('')}${(pg+1)*per<D.length?`<button class="ivdc nav" data-act="ivdpg" data-k="${dk}" data-v="${pg+1}">다음 →</button>`:''}</div>`;
  const half=[...new Set(day.list.map(s=>ivHalf(s.t)))];
  return `<div class="ivstep">${noCut?'':'<span class="ivstep-n">1</span>'}날짜</div>`+chips+(noCut?'':`<div class="ivstep"><span class="ivstep-n">2</span>시간</div>`)+half.map(h=>{ const L=day.list.filter(s=>ivHalf(s.t)===h); return `<div class="ivdayg"><div class="ivdl">${esc(ivDayLab(day.d))} <span class="small muted">${h}</span>${noCut?'':ivCutChip(ivCutOf(r,day.d))}</div><div>${L.map(s=>{ const off=(r.off||{})[s.key], t=tk.has(s.key)&&s.key!==cur, on=s.key===cur, nw=!!mark&&s.key===mark; return `<button class="ivsl ${on?'tk':nw?'now':off||t?'off':''}" data-act="${act}" data-v="${esc(s.key)}" ${off||t?'disabled':''} aria-pressed="${on}">${s.t}</button>`; }).join('')}</div></div>`; }).join(''); }
const IV_TST = {applied:'접수 완료',sent:'참석 확인 필요',ok:'참석 확정',chg:'변경 요청함',wait:'지역 면접 대기',kept:'면접 기록으로 등록 완료'};
const IV_TMSG = {applied:'접수 완료되었습니다. 담당자가 면접 일정을 확인하면 이 화면과 문자로 알려 드립니다.',sent:'담당자가 면접 일정을 확정했습니다. 참석 여부를 알려 주세요.',ok:'참석이 확정되었습니다. 면접 당일 시간에 맞춰 와 주세요.',chg:'일정 변경 요청을 보냈습니다. 고르셨던 시간은 비웠습니다. 「면접 시간 고르기」로 새 시간을 고르시거나, 담당자가 정해 연락드립니다.',wait:'지역 연수 때 면접을 보는 사전 등록입니다. 지역 면접 일정이 정해지면 담당자가 직접 안내합니다.',done:'면접을 마쳤습니다. 결과는 담당자가 안내합니다.',noshow:'면접에 참석하지 않은 것으로 기록되었습니다. 문의는 면접을 연 대학 담당자에게 해 주세요.',cancel:'취소한 신청입니다.',pass:'합격하셨습니다. 강사 명단에 등록되어 강사 배치 신청을 할 수 있습니다.',hold:'결과를 검토하고 있습니다. 담당자가 안내합니다.',fail:'이번 면접 결과 선발되지 않았습니다.'};
/* 내 면접 신청 카드: ① 확정 정보(이름표 · 값) ② 지금 할 일(한 줄 + 단추, 고를 때는 그 자리에서) ③ 규칙 · 부가 기능(맨 아래, 접음). 상태는 머리 오른쪽 한 곳만 */
const IV_RULES = ['신청 · 일정 변경은 면접 전날 17시까지 할 수 있습니다. 전날이 주말 · 공휴일이면 그 전 평일 17시까지입니다.','면접은 하루, 한 시간만 고릅니다. 다른 날짜를 누르면 고른 시간은 지워집니다.','일정을 바꾸면 담당자가 다시 일정을 확인한 뒤 참석 여부를 다시 묻습니다.','신청 취소는 언제든 할 수 있습니다.'];
const ivCard = o => `<article class="ivc3 ${o.cls||''}"><header class="ivc3-h"><div class="ivc3-t"><b>${o.title}</b>${o.sub?`<span>${o.sub}</span>`:''}</div>${o.st||''}</header>
  ${o.kv&&o.kv.length?`<dl class="ivc3-kv">${o.kv.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`:''}
  ${o.todo?`<section class="ivc3-do" aria-label="지금 할 일"><div class="ivc3-dl">지금 할 일</div><div class="ivc3-dd${o.pick?' ivchg':''}">${o.todo}</div></section>`:''}
  ${o.foot?`<footer class="ivc3-f">${o.foot}</footer>`:''}</article>`;
const ivRuleBox = () => `<details class="ivc3-rule"><summary>신청 · 변경 규칙</summary><ul>${IV_RULES.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`;
const ivFootLinks = L => `<span class="ivc3-lk">${L.filter(Boolean).join('')}</span>`;
/* 일정 변경에서 다른 회차로 옮기기 (11.551 · 서버 12.28-1): 같은 대학 · 신청 받는 중인 다른 회차. 이력서는 같은 신청에 그대로 */
const ivROpenT = x => x.applyOpen!==undefined?!!x.applyOpen:((!x.from||grToday()>=x.from)&&(!x.to||grToday()<=x.to));
const ivMoveRounds = a => (S.serverVer&&typeof srvAtLeast==='function'&&!srvAtLeast('2026.12.28-1'))?[]:ivTRounds().filter(x=>x.id!==a.rid&&x.org===a.org&&ivROpenT(x));
const ivRTail = r => { const t=String(r&&r.title||''), m=t.match(/\(([^()]*)\)\s*$/); return m?m[1]:t; };
function ivMoveRdPick(a,r,OR,mvR){ const one=(x,cur)=>{ const on=cur?!mvR:mvR&&mvR.id===x.id, ds=((x.range&&x.range.dows)||[]).map(d=>'일월화수목금토'[d]).filter(Boolean).join(' · '), n=cur?'':ivSlotFree(x);
    return `<button type="button" role="radio" aria-checked="${!!on}" tabindex="${on?0:-1}" class="ivmv-o${on?' on':''}" data-act="ivchgrd" data-v="${cur?'':esc(x.id)}"><b>${esc(x.title||'면접 회차')}</b><span>${cur?`지금 신청${a.slot?' · '+esc(ivSlotLab(a.slot)):''}${x&&x.place?' · '+esc(x.place):''}`:[x.place,ds,n!==''?`신청 가능 ${n}칸`:''].filter(Boolean).map(esc).join(' · ')}</span></button>`; };
  return `<div class="ivc3-q" id="ivmv-h">면접 회차</div><div class="ivmv" role="radiogroup" aria-labelledby="ivmv-h">${one(r||{title:a.title,place:a.place},true)}${OR.map(x=>one(x,false)).join('')}</div>`; }
function ivSlotFree(r){ try{ const tk=new Set(r.taken||[]), nk=ivNowKey(); return ivSlots(r).filter(x=>ivCutOpen(r,x.d)).reduce((n,x)=>n+x.list.filter(s=>s.key>nk&&!tk.has(s.key)).length,0); }catch(e){ return ''; } }
function ivTAppCard(a){ if(a.status==='pool') return ivPoolCard(a);
  if(a.mode==='other'){ const U=S.ui, w=ivqOtherWaitT(a); return `<div class="ivtc"><div class="row between" style="gap:8px"><b>타대학 면접 결과 등록 요청</b><span class="ivp ${w?'w':'g'}">${w?'결과 등록 기다림':'처리됨'}</span></div>${U.ivoEdit==='t'?ivqOtherAsk('t'):ivqOtherBox(a)}
    ${U.ivoEdit==='t'?'':`<div class="row" style="gap:6px;margin-top:8px">${w?'<button class="btn sm" data-act="ivqoedit" data-v="t">면접 본 대학 · 해 고치기</button>':''}<button class="btn sm" data-act="ivqocancel" ${U.ivoBusy?'disabled':''}>요청 취소</button></div>`}</div>`; }
  const st0=ivSt(a.status), stl=IV_TST[a.status]||st0[1], live=IV_LIVE.includes(a.status), U=S.ui, r=ivTRounds().find(x=>x.id===a.rid), local=a.mode==='local';
  const sd=!local&&a.slot?String(a.slot).slice(0,10):'', ck=sd?ivCutOf(r||{},sd):'', canChg=!sd||ivNowKey()<ck, dl=sd?ivCutTxt(ck):'';
  const cvOn=live&&!!a.cv, supReq=cvOn&&!a.chk&&a.sup&&!a.sup.doneAt, canEdit=cvOn&&!a.chk&&!supReq;
  const kv=[];
  if(local) kv.push(['면접',`<b>${esc(a.lvenue||'지역 연수')} 때 면접</b> <span class="muted">· ${esc(a.region||'')}</span>`]);
  else kv.push(['면접 일시',a.slot?`<b>${esc(ivSlotLab(a.slot))}</b>`:`<span class="ivc3-no">아직 고르지 않음</span>${a.prevSlot?` <span class="muted">이전 ${esc(ivSlotLab(a.prevSlot))} · 변경 요청으로 비움</span>`:''}`]);
  if(!local&&(a.place||a.addr)) kv.push(['장소',`${esc(a.place||'')}${a.addr?`<span class="muted"> · ${esc(a.addr)}</span> <button class="lnk small" data-act="copytext" data-t="${esc(a.addr)}">주소 복사</button>`:''}`]);
  if(live&&sd) kv.push(['일정 변경',canChg?`<span class="ivc3-dl2">${esc(dl)}까지</span>${ivCutLeft(ck)<24?`<span class="ivcut soon">${ivCutLeft(ck)<1?'1시간 안':Math.floor(ivCutLeft(ck))+'시간'} 남음</span>`:''}`:`<span class="ivc3-no">마감됨 (${esc(dl)})</span>`]);
  if(a.note&&['chg','applied'].includes(a.status)) kv.push(['보낸 사유',esc(a.note)]);
  /* 지금 할 일 */
  let todo='';
  if(U.ivChg===a.id&&canChg){ const OR=local?[]:ivMoveRounds(a), mvR=OR.find(x=>x.id===U.ivChgRid), pr=mvR||r;
    todo=`${OR.length?ivMoveRdPick(a,r,OR,mvR):''}<div class="ivc3-q">${mvR?'옮길 회차의 날짜와 시간을 골라 주세요':!a.slot?'면접 시간을 골라 주세요':'바꿀 날짜와 시간을 골라 주세요'}</div>${pr?ivSlotPick(pr,U.ivChgSlot||'','ivcslot',grToday()):'<div class="small muted">고를 수 있는 시간이 없습니다. 사유를 적어 변경 요청을 보내 주세요.</div>'}
     ${mvR?'<p class="ivmv-n">이력서 · 등록 내용은 그대로 옮겨집니다.</p>':`<label class="f">사유 · 시간을 고르지 않으면 꼭 적어 주세요<textarea id="ivc-note" rows="2" maxlength="300" placeholder="예: 1/15 오전은 어렵고 오후는 가능합니다…"></textarea></label>`}
     <div class="ivc3-btns"><button class="btn pri" data-act="ivachg" data-v="${esc(a.id)}"${mvR&&!U.ivChgSlot?' disabled':''}>${mvR?(U.ivChgSlot?`${esc(ivRTail(mvR))} · ${esc(ivSlotLab(U.ivChgSlot))}(으)로 옮기기`:'옮길 시간을 고르세요'):U.ivChgSlot?esc(ivSlotLab(U.ivChgSlot))+'로 바꾸기':!a.slot?'시간을 고르세요':'변경 요청 보내기'}</button><button class="btn" data-act="ivchgx">돌아가기</button></div>`; }
  else if(a.status==='sent') todo=`<div class="ivc3-q">참석 여부를 알려 주세요</div><div class="ivc3-btns"><button class="btn pri" data-act="ivaok" data-v="${esc(a.id)}">참석합니다</button>${canChg?`<button class="btn" data-act="ivchg" data-v="${esc(a.id)}">일정 변경 요청</button>`:''}</div>`+(supReq?ivqSupBanner(a.sup,a.id).replace('class="btn pri" data-act="ivqedit"','class="btn" data-act="ivqedit"'):'');   /* 보완 요청이 있어도 참석 회신을 먼저 (11.539) */
  else if(supReq) todo=ivqSupBanner(a.sup,a.id);
  else if(live&&!local&&!a.slot) todo=`<div class="ivc3-q">면접 시간을 다시 골라 주세요</div><div class="ivc3-btns"><button class="btn pri" data-act="ivchg" data-v="${esc(a.id)}">면접 시간 고르기</button></div>`;
  else if(a.status==='ok') todo='<div class="ivc3-m">면접 당일 시간에 맞춰 와 주세요.</div>';
  else if(a.status==='applied') todo=`<div class="ivc3-m">할 일 없음 · 담당자가 일정을 확인하면 이 화면과 문자로 알려 드립니다.</div>${cvOn&&a.sup&&a.sup.doneAt&&!a.chk?'<div class="ivc3-m">보완 내용을 제출했습니다. 담당자가 확인하면 등록 확인이 끝납니다.</div>':''}`;
  else if(local) todo='<div class="ivc3-m">지역 면접 일정이 정해지면 안내해 드립니다.</div>';
  else if(!live) todo=`<div class="ivc3-m">${esc(IV_TMSG[a.status]||'')}</div>`;
  const shutNote=live&&sd&&!canChg?'<span class="ivc3-fn">일정 변경이 마감되었습니다. 부득이하면 면접을 연 대학 담당자에게 연락해 주세요.</span>':'';
  const foot=live&&U.ivChg!==a.id?`${ivRuleBox()}${shutNote}${ivFootLinks([canChg&&a.slot&&a.status!=='sent'?`<button class="lnk" data-act="ivchg" data-v="${esc(a.id)}">${local?'호서대 대면 면접으로 바꾸기':a.status==='ok'?'일정 변경':'일정 변경 요청'}</button>`:'',canEdit?`<button class="lnk" data-act="ivqedit" data-v="${esc(a.id)}" title="담당자가 확인하기 전까지만 고칠 수 있습니다">${ivTOn()?'이력서 고치기':'등록 내용 고치기'}</button>`:'',`<button class="lnk dz" data-act="ivacancel" data-v="${esc(a.id)}">신청 취소</button>`])}`:U.ivChg===a.id?ivRuleBox():'';
  todo=ivErrBox(a.id)+todo;   /* 거절 이유는 상태가 바뀌어도 맨 위에 남김 */
  return ivCard({pick:U.ivChg===a.id&&canChg,cls:`${live?'':'end'} ${a.status==='sent'?'ask':''}`,title:esc(a.title||'강사 면접'),sub:esc(orgShort(a.org||'')),st:`<span class="ivp ${st0[2]}">${esc(stl)}</span>`,kv,todo,foot}); }
/* 신청서 */
/* 로그인한 강사의 면접 신청 칸 자동 채움(11.481): 지역은 이력서, 희망 분야는 이력서(주 · 추가) 없으면 강사 명단, 교육 경력은 강사 명단 없으면 이력서. 비어 있는 것만 입력받음 */
function ivTPreFill(t0){ const cv=((ivTApps().find(a=>a.cv&&(a.status==='pool'||IV_LIVE.includes(a.status)))||{}).cv)||{};
  const fl=[cv.main,...(cv.add||[])].filter(Boolean), tf=(typeof fieldsOf==='function'?fieldsOf(t0):[]);
  const rg1=cv.rg1||'', rg2=cv.rg2||'', yrs=t0.years!=null&&t0.years!==''?String(t0.years):(cv.years!=null&&cv.years!==''?String(cv.years):'');
  return {_pre:1,rg1,rg2,region:rg1&&ivRgDone(rg1,rg2)?[rg1,rg2].filter(Boolean).join(' '):'',fields:(fl.length?fl:tf).filter(x=>IV_FIELDS.includes(x)),years:yrs}; }
function ivTForm(){ const P=ivpS(), ivOpenR=x=>x.applyOpen!==false; if(ivTOn()&&!P.f._pre){ const t0=S.instructors.find(x=>x.id===S.ui.tAuth); if(t0){ P.f={...P.f,...ivTPreFill(t0)}; } } const f=P.f, R=ivTFreeRounds(), t=ivTOn()?S.instructors.find(x=>x.id===S.ui.tAuth):null;
  /* 신규 강사(로그인 안 함)는 늘 강사 정보(이력서)부터: 등록이 없으면 등록 화면, 있으면 위 카드의 「이 정보로 면접 신청」으로 시간을 고름.
     아래 예전 신청서(이력서 없이 시간만 고르기)는 로그인한 기존 강사만 씀 — 신규 강사에게 보이면 이력서와 따로 노는 신청이 생김.
     예전 신청서로 이미 시간만 고른 사람(진행 중인 신청은 있는데 이력서가 없음 · hasCv 는 새 서버가 보냄)에게는 강사 정보 입력을 다시 보여 줌 */
  if(!t){ const on=ivTApps().filter(a=>a.status==='pool'||IV_LIVE.includes(a.status)); if(!on.length) return ivPoolForm();
    const noCv=on.every(a=>a.status!=='pool'&&a.hasCv===false);
    if(noCv){ const f=ivqF(), C=(S.ivMine&&S.ivMine.cred)||{}; if(C.name&&C.phone) Object.assign(f,{name:C.name,phone:C.phone,idLock:true}); }   /* 신청한 면접과 같은 이름 · 휴대폰이어야 이력서가 그 신청에 연결됨 → 고정 */
    return noCv?`<div class="ivqlock"><b>강사 정보(이력서)가 아직 등록되지 않았습니다.</b><span>면접 전에 아래 강사 정보를 입력해 제출해 주세요. 신청한 면접 시간은 그대로 유지됩니다.</span></div>${ivPoolForm()}`:ivTOneNote(); }
  if(ivTAllFull()&&!ivTOneNote()) return `<div class="panel">${ivFullBox()}</div>`;
  if(!R.length) return ivTOneNote()||(ivTRounds().filter(ivOpenR).length||ivTApps().some(a=>a.status==='pool'||IV_LIVE.includes(a.status))?'':`<div class="panel muted">지금 신청할 수 있는 면접 회차가 없습니다. 면접 일정이 열리면 이 화면에서 신청할 수 있습니다.</div>`);
  const r=R.find(x=>x.id===P.rid)||R[0], need=ivNeedMode(r,f.region), mode=need?(P.mode||''):'slot';
  const fld=(k,l,x)=>`<label class="f">${l}<input data-ivp="${k}" value="${esc(f[k]??'')}" ${x||''}></label>`;
  return `<div class="panel stack ivform">${t?'':'<h3>면접 신청</h3>'}
   ${R.length>1?`<div class="ivrsel">${R.map(x=>`<button class="ivtc pick ${x.id===r.id?'on':''}" data-act="ivprid" data-v="${esc(x.id)}"><b>${esc(x.title)}</b><span class="small muted">${esc(orgShort(x.org))} · ${esc(x.place||'')} · 신청 ~${esc(x.to?md(x.to):'')}</span></button>`).join('')}</div>`:`<div class="small muted"><b style="color:var(--ink)">${esc(r.title)}</b> · ${esc(orgShort(r.org))} · ${esc(r.place||'')} · 신청 기간 ${esc(r.from?md(r.from):'')} ~ ${esc(r.to?md(r.to):'')} · 면접 ${IV_LEN}분${r.addr?`<div>면접 장소 주소: ${esc(r.addr)}</div>`:''}</div>`}
   ${t?(()=>{ const has={rg:!!f.region,fl:!!(f.fields||[]).length,yr:f.years!==''&&f.years!=null}, ed=!!S.ui.ivPreEd;
     return `<div class="ivpre"><span class="ivpre-l">이력서 · 강사 정보로 채웠습니다</span><span>${esc(t.name)} · ${esc(fmtPhone(t.phone||''))}${has.rg?` · ${esc(f.region)}`:''}${has.fl?` · ${esc(f.fields.join(', '))}`:''}${has.yr?` · 경력 ${esc(f.years)}년`:''}</span>${has.rg&&has.fl&&has.yr?`<button type="button" class="lnk small" data-act="ivpreed" aria-expanded="${ed}">${ed?'닫기':'바꾸기'}</button>`:''}</div>`; })():''}
   ${(()=>{ const ed=!!S.ui.ivPreEd, hRg=t&&f.region&&!ed, hFl=t&&(f.fields||[]).length&&!ed, hYr=t&&f.years&&!ed;   /* 로그인 강사: 채워진 칸은 숨기고 빈 칸만 */
     return `<div class="ivgrid${hRg&&hFl&&hYr?' ivhide':''}">${t?'':`${fld('name','이름','autocomplete="name"')}${fld('phone','휴대폰','inputmode="tel" placeholder="010-0000-0000" autocomplete="tel"')}${fld('email','이메일 (선택)','inputmode="email" autocomplete="email"')}`}
     ${hRg?'':`<label class="f">지역1 (도 · 광역시)<select data-ivp="rg1"><option value="">고르세요</option>${Object.keys(IV_RG).map(x=>`<option ${x===f.rg1?'selected':''}>${x}</option>`).join('')}</select></label>
     ${(IV_RG[f.rg1]||[]).length?`<label class="f">지역2 (시 · 군 · 구)<select data-ivp="rg2"><option value="">고르세요</option>${IV_RG[f.rg1].map(x=>`<option ${x===f.rg2?'selected':''}>${x}</option>`).join('')}</select></label>`:''}`}
     ${hFl?'':`<div class="f ivmsf"><span>희망 분야</span><details class="ivms"><summary id="ivms-sum">${esc(ivFldTxt(f.fields))}</summary><div class="ivms-l">${IV_FIELDS.map(x=>`<label><input type="checkbox" data-ivfld="${x}" ${(f.fields||[]).includes(x)?'checked':''}> ${x}</label>`).join('')}</div></details></div>`}
     ${hYr?'':fld('years','교육 경력(년)','inputmode="numeric" pattern="[0-9]*" maxlength="2" placeholder="숫자만"')}</div>${hYr?'':'<div class="small muted">교육 경력은 추후 경력 증빙 자료를 요청할 수 있습니다.</div>'}`; })()}
   ${need?`<div class="ivnote">${esc(({cn:'충남 천안 · 아산 외 지역은',cb:'충북 지역은',dj:'대전 · 세종 지역은'})[ivRgGrp(f.region)])} 추후 <b>${esc(ivVenues(r)[ivRgGrp(f.region)])}</b>에서 강사 연수를 진행할 때 강사 면접에 함께 참여할 수 있습니다. 미리 등록을 원하시면 <b>호서대 대면 면접</b>으로도 신청할 수 있습니다.</div>
     <label class="ivradio"><input type="radio" name="ivmode" data-ivmode="local" ${mode==='local'?'checked':''}><span><b>${esc(ivVenues(r)[ivRgGrp(f.region)])} 연수 때 면접 볼게요</b><span class="small muted">사전 등록만 하고, 지역 면접 일정이 정해지면 담당자가 안내합니다</span></span></label>
     <label class="ivradio"><input type="radio" name="ivmode" data-ivmode="slot" ${mode==='slot'?'checked':''}><span><b>호서대 대면 면접으로 신청할게요</b><span class="small muted">아래 일정표에서 시간을 고릅니다${r.place?` · 장소 ${esc(r.place)}`:''}</span></span></label>`:''}
   ${mode==='slot'&&f.region?`<div><b>면접 시간</b> <span class="small muted">한 칸에 한 명 · 면접 ${IV_LEN}분</span>${ivSlotPick(r,P.slot||'','ivpslot')}</div>`:!f.region?'<div class="small muted">지역을 고르면 면접 시간을 고를 수 있습니다.</div>':''}
   ${t?'':`<div class="ivgrid"><label class="f">비밀번호 (숫자 6~12자리)<input id="ivp-pin" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password" value="${esc(IVPIN.a)}"></label><label class="f">비밀번호 확인<input id="ivp-pin2" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password" value="${esc(IVPIN.b)}"></label></div>
    <div class="small muted">강사 로그인에 이름 · 휴대폰과 이 비밀번호를 넣으면 신청 내용을 보고 참석 확정 · 일정 변경 · 취소를 합니다. 선발된 뒤에도 같은 비밀번호로 로그인합니다.</div>
    <details class="ivagree"><summary>개인정보 수집 · 이용 안내</summary><dl class="kv small"><dt>수집 목적</dt><dd>강사 면접 일정 안내 · 진행, 선발 시 강사 명단 등록</dd><dt>수집 항목</dt><dd>이름, 휴대폰 번호, 이메일, 활동 지역, 희망 분야, 교육 경력</dd><dt>보유 기간</dt><dd>면접 종료 후 1년 (선발 시 강사 명단 등록 기간)</dd></dl></details>
    <label class="ivradio"><input type="checkbox" data-ivp="agree" ${f.agree?'checked':''}><span>개인정보 수집 · 이용에 동의합니다</span></label>`}
   <div class="row" style="gap:6px"><button class="btn pri" data-act="ivpsend">${mode==='local'?'사전 등록하기':P.slot?`${esc(ivSlotLab(P.slot))} 면접 신청하기`:'면접 신청하기'}</button></div></div>`; }
/* 강사 로그인 합치기(11.419): 신규 강사도 강사 로그인 창에 이름 · 휴대폰 · 등록 때 정한 비밀번호를 넣음.
 * 선발 명단에 없으면 같은 정보로 신규 강사 등록 기록(ivMine)을 이어 찾아 이 화면을 엶. 따로 있던 「신청 확인」 상자는 없앰 */
function tRegTry(name,phone,pin){ const nm=String(name||'').trim(); S.ui.tlErr=null;
  return ivCall('ivMine',nm,phone,pin).then(d=>{ const P=ivpS(); S.ivMine={apps:d.apps||[],rounds:d.rounds||[],cred:{name:nm,phone,pin}}; S.ui.tDenied=null; S.ui.tlPin=''; P.done=null; P.qedit=null;
    goView('tiv'); render(); toast(d&&d.newPin?'새 비밀번호를 정했습니다. 앞으로 이 번호로 로그인합니다':'신규 강사 등록 내용을 불러왔습니다'); return true; })
   .catch(e=>{ const m=ivErr(e); if(!/비밀번호가 맞지 않|여러 번 틀려/.test(m)) return false;
    S.ui.tlErr={msg:/여러 번/.test(m)?m:''}; S.ui.tlPin=''; render(); setTimeout(()=>{ const x=document.getElementById('tl-pin'); if(x) x.focus(); },60); return true; }); }
const ivMeBar = () => { const C=(S.ivMine||{}).cred; if(!C) return '';
  return `<section class="ivme" aria-labelledby="ivmeT"><div><div class="ivme-n" id="ivmeT">${esc(C.name)} 님<span class="tag">신규 강사 등록 상태</span></div><div class="ivme-d">아직 선발 강사 명단에 오르기 전이라 등록 내용과 면접 일정을 이 화면에서 확인합니다. 선발되면 같은 이름 · 연락처 · 비밀번호로 로그인했을 때 수업 신청 화면이 열립니다.</div></div><button class="btn" data-act="ivmeout">로그아웃</button></section>`; };
const ivLoginHint = () => `<div class="panel ivlook2"><span>이미 등록했다면 강사 로그인에 이름 · 휴대폰 · 등록 때 정한 비밀번호를 넣어 들어가세요.</span><button class="btn sm" data-act="ivback">강사 로그인 화면으로</button></div>`;
/* 신규 강사 등록 화면 머리: 선발 절차 3단계 + 지금 면접 회차 상황 */
function ivNewHead(){ const P=ivpS(), ld=!(S.ivPub||{}).loaded, R0=ld?[]:ivTRounds().filter(r=>r.applyOpen!==false), R=R0.filter(r=>ivRFreeN(r)>0), full=!!R0.length&&!R.length, cur=P.done||((S.ivMine||{}).apps||[]).length?2:1;
  const ST=[['신규 강사 등록 신청','강사 정보 입력'],['면접 시간 선택 · 면접',R.length?'제출 뒤 바로<br>면접 시간 선택':full?'추가 일정 개설 시<br>문자로 안내':'면접 회차 개설 시<br>문자로 안내'],['강사 등록 완료','로그인 후<br>수업 배치 신청']];
  const steps=`<ol class="ivst">${ST.map((x,i)=>`<li class="${i+1===cur?'on':i+1<cur?'ok':''}"><span class="n">${i+1<cur?ico('check'):i+1}</span><b>${x[0]}</b><span class="d">${x[1]}</span>${i+1===cur?'<span class="now">지금 단계</span>':''}</li>`).join('')}</ol>`;
  const st=ld?'':R.length?`<div class="ivstat open"><b>지금 면접 신청을 받고 있습니다.</b><span>${R.map(r=>`${esc(r.title||'')}${r.to?` (신청 ~${esc(md(r.to))})`:''}`).join(' · ')}</span><span class="muted">아래 강사 정보를 모두 입력해 제출하면, 바로 면접 시간을 고를 수 있습니다. 면접 때 입력한 정보를 보고 진행합니다.</span></div>`
   :full&&cur===2?''
   :full?`<div class="ivstat"><b>${IV_FULL_H}</b><span>${R0.map(r=>esc(r.title||'')).join(' · ')} 면접 시간이 모두 신청되었습니다.</span><span class="muted">강사 정보를 먼저 등록해 두시면, 추가 면접 일정이 열릴 때 입력하신 휴대폰으로 안내 문자를 보내 드립니다.</span></div>`
   :`<div class="ivstat"><b>지금은 개설된 면접 회차가 없습니다.</b><span class="muted">강사 정보를 먼저 입력해 두시면, 면접 회차가 열릴 때 입력하신 연락처로 면접 안내 문자를 보내 드립니다.</span></div>`;
  return `<div class="panel stack ivnh">${S.ivMine?'':`<div><button class="lnk" data-act="ivback">${ico('back')} 강사 로그인 화면으로</button></div>`}<div><h2>신규 강사 등록</h2><div class="muted small" style="margin-top:4px">강사 명단에 없는 분이 강사로 선발되기까지의 절차입니다.</div></div>${steps}${st}</div>`; }
/* 강사 포털 면접(11.481): 단계 표시 ① 다른 대학 면접 여부 → ② 강사 이력서 → ③ 면접 시간 신청. 지금 단계 내용만 보임.
   면접 완료 · 면제면 한 줄. 면접 일정(신청 · 확정)이 있으면 「내 면접 일정」만 보이고 빈 신청 양식은 숨김. 제출한 이력서는 한 줄 요약 */
const ivoSaid = () => { try{ return localStorage.getItem('ivosaid:'+(S.ui.tAuth||''))==='1'; }catch(e){ return false; } };
function viewTIv(){ const I=S.iv||{}, P=ivpS();   /* 예전처럼 정보 보완(tGuard) 전에도 면접은 볼 수 있게: 로그인만 확인(viewTeacherIv) */
  if(I.hasScore) return `<div class="stack tm">${pageHead(I.skip?'면접 면제 대상':'면접 완료','면접')}<div class="panel tm-p"><div class="ivqlock ok"><b>${I.skip?'면접 면제 대상입니다.':'면접 완료 기록이 있습니다.'}</b><span>면접을 ${I.skip?'':'다시 '}신청하지 않아도 됩니다. 「수업 신청」에서 수업을 신청해 주세요.</span></div></div></div>`;
  const A=ivTApps().filter(a=>!(a.mode==='pool'&&!a.rid&&!a.cv)), live=A.filter(a=>a.rid&&IV_LIVE.includes(a.status));
  /* ① 답함: 타대학 요청 기록 · 이력서(기록에 답이 들어 있음) · 면접 신청이 있거나, 「없습니다」로 답함(서버는 「없음」을 기록하지 않아 이 기기에 표시) */
  const said=A.some(a=>(a.mode==='other'&&a.status!=='cancel')||a.cv||a.rid)||ivoSaid(), needCv=ivqTNeed(), cur=!said?1:needCv?2:3;
  const ST=[['다른 대학 면접 여부',said?'답함':''],['강사 이력서',cur>2?'제출함':''],['면접 시간 신청',live.length?'신청함':'']];
  const step=`<ol class="tiv-st" aria-label="면접 신청 단계">${ST.map(([l,d],i)=>{ const n=i+1, on=n===cur, ok=n<cur||(n===3&&live.length);
    return `<li class="${on?'on':ok?'ok':''}"${on?' aria-current="step"':''}><span class="tiv-n" aria-hidden="true">${ok&&!on?'완':n}</span><span class="tiv-l"><b>${l}</b><small>${on?'지금 단계':ok?esc(d||'완료'):'대기'}</small></span></li>`; }).join('')}</ol>`;
  const pg=(sub,body)=>`<div class="stack tm">${pageHead(sub,'면접')}${step}${body}</div>`;
  if(P.done){ const a=P.done; return pg('면접 신청 접수',`<div class="panel stack ivdone"><h3>${a.status==='pool'?'강사 이력서 제출이 완료되었습니다':'접수 완료되었습니다'}</h3>${ivTAppCard(a)}<div><button class="btn" data-act="ivdonex">확인</button></div></div>`); }
  if(P.qedit) return pg('강사 이력서 고치기',`<div class="panel tm-p"><div class="th-sh"><h2>강사 이력서 고치기</h2></div>${ivPoolForm(P.qedit)}</div>`);
  const body=cur===1?`<div class="panel tm-p"><div class="th-sh"><h2>① 다른 대학 면접 여부</h2></div><p class="small muted tiv-why">다른 대학에서 이미 앵커늘봄 강사 면접을 봤다면 그 결과를 쓸 수 있어 면접을 다시 보지 않아도 됩니다.</p>${ivqOtherAsk('t')}</div>`
    :cur===2?`<div class="panel tm-p"><div class="th-sh"><h2>② 강사 이력서</h2><span class="small muted">면접 때 이 내용을 보고 진행합니다</span></div>${ivPoolForm()}</div>`
    :`<div class="panel tm-p"><div class="th-sh"><h2>③ 면접 시간 신청</h2></div>${ivTForm()}</div>`;
  const cvA=A.find(a=>a.mode==='pool'&&!a.rid&&a.cv), cvSt=cvA?(cvA.chk?['ok','확인 완료']:cvA.sup&&!cvA.sup.doneAt?['crit','보완 요청']:['warn','확인 전']):null;
  const cvLine=cvA&&cur>2?`<div class="tiv-cv"><span><b>제출한 이력서</b> <span class="small muted">${esc(String(cvA.at||'').slice(5,10).replace('-','/'))} 제출</span></span><span class="ttag ${cvSt[0]}">이력서 ${cvSt[1]}</span>${cvA.chk?'':`<button type="button" class="btn sm" data-act="ivqedit" data-v="${esc(cvA.id)}">이력서 고치기</button>`}</div>`:'';
  const otherY=A.filter(a=>a.mode==='other'&&a.other&&a.other.has==='yes');
  const mineB=live.length||otherY.length?`<section class="panel tm-p" aria-labelledby="tiv-h0"><div class="th-sh"><h2 id="tiv-h0">내 면접 일정</h2></div>${[...live,...otherY].map(ivTAppCard).join('')}</section>`:'';
  return pg(cur===3&&live.length?'면접 일정 확인':'면접을 보면 강사로 등록되어 수업을 신청할 수 있습니다',`${cvLine}${mineB}${cur===3&&live.length?'':body}`); }
function viewTeacherIv(){ const t=S.ui.tAuth?S.instructors.find(x=>x.id===S.ui.tAuth):null, P=ivpS();
  if(t) return viewTIv();   /* 11.481 로그인한 강사는 단계형 면접 화면 */
  if(!t) ivPubLoad();
  const head=t?`<div class="tivh"><h2>강사 면접</h2><p class="muted small">면접 일정을 확인하고 신청합니다.</p></div>`:ivMeBar()+ivNewHead();
  if(!t&&!(S.ivPub||{}).loaded) return `<div class="stack tpage" style="max-width:${t?'760px':'960px;margin:8px auto 0;width:100%'}">${head}<div class="panel muted">면접 일정을 불러오는 중…</div></div>`;
  if(P.done){ const a=P.done; return `<div class="stack tpage" style="max-width:${t?'760px':'960px;margin:8px auto 0;width:100%'}">${head}<div class="panel stack ivdone"><h3>${a.status==='pool'?'신규 강사 등록 제출이 완료되었습니다':a.mode==='local'?'사전 등록이 완료되었습니다':'접수 완료되었습니다'}</h3>${ivTAppCard(a)}<div class="small muted">${t?'':'강사 로그인에 이름 · 휴대폰 · 비밀번호를 넣으면 다시 볼 수 있습니다.'}</div><div><button class="btn" data-act="ivdonex">확인</button></div></div>${ivqDoneModal()}</div>`; }
  const A=ivTApps().filter(a=>!(t&&a.mode==='pool'&&!a.rid&&!a.cv)), err=(S.ivPub||{}).err&&!t?`<div class="notice bad">${esc(S.ivPub.err)}</div>`:'';
  return `<div class="stack tpage${t?tSwap('tiv'):''}" style="max-width:${t?'760px':'960px;margin:8px auto 0;width:100%'}">${head}${err}
   ${A.length?`<div class="panel stack"><h3>내 면접 신청</h3>${A.map(ivTAppCard).join('')}</div>`:''}
   ${ivpS().qedit?ivPoolForm(ivpS().qedit):t&&S.iv&&S.iv.hasScore?`<div class="panel"><div class="ivqlock ok"><b>${S.iv.skip?'면접 면제 대상입니다.':'면접 완료 기록이 있습니다.'}</b><span>면접을 ${S.iv.skip?'':'다시 '}신청하지 않아도 됩니다. 수업 신청 메뉴에서 수업을 신청해 주세요.</span></div></div>`:(t&&!A.some(a=>a.mode==='other'&&a.status!=='cancel')?`<div class="panel">${ivqOtherAsk('t')}</div>`:'')+(ivqTNeed()?ivPoolForm():ivTForm())}${t||S.ivMine?'':ivLoginHint()}${t?'':tHelp(true)}</div>`; }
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
function ivMineAct(id,act,note,slot,rid){ const C=(S.ivMine||{}).cred; if(!C) return;
  ivCall('ivAct',C.name,C.phone,C.pin,id,act,note||'',slot||'',rid||'').then(d=>{ ivpS().busy=false; S.ivMine={...S.ivMine,apps:d.apps||[],rounds:d.rounds||[]}; ivDoneSync(); S.ui.ivChg=''; S.ui.ivChgSlot=''; S.ui.ivChgRid=''; render(); toast({ok:'참석을 확정했습니다. 담당자에게도 확정으로 표시됩니다',chg:rid?'회차를 옮겼습니다. 담당자가 일정을 확인하면 문자로 알려 드립니다':slot?'면접 시간을 바꿨습니다':'변경 요청을 보냈습니다',cancel:'신청을 취소했습니다'}[act]); }).catch(e=>{ ivpS().busy=false; render(); toast(ivErr(e)); }); }
function ivTAct(a,el){ const U=S.ui, P=ivpS();
  switch(a){
    case 'ivgo': { const g=U.tDenied; if(g){ P.f={...P.f,name:g.name,phone:g.phone}; U.tDenied=null; } P.done=null; goView('tiv'); return true; }
    case 'ivback': goView('thome'); return true;
    case 'ivmeout': { S.ivMine=null; P.done=null; P.qedit=null; U.tlErr=null; U.tlPin=''; goView('thome'); toast('로그아웃했습니다'); return true; }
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
    case 'ivchg': U.ivChg=el.dataset.v; U.ivChgSlot=''; U.ivChgRid=''; return true;
    case 'ivchgx': U.ivChg=''; U.ivChgSlot=''; U.ivChgRid=''; return true;
    case 'ivchgrd': U.ivChgRid=el.dataset.v||''; U.ivChgSlot=''; setTimeout(()=>{ const b=document.querySelector('.ivmv-o.on'); if(b) b.focus(); },0); return true;
    case 'ivcslot': U.ivChgSlot=U.ivChgSlot===el.dataset.v?'':el.dataset.v; return true;
    case 'ivaok': case 'ivachg': case 'ivacancel': { if(P.busy) return; const id=el.dataset.v, act=a==='ivaok'?'ok':a==='ivachg'?'chg':'cancel', note=act==='chg'?((document.getElementById('ivc-note')||{}).value||'').trim():'', slot=act==='chg'?(U.ivChgSlot||''):'';
      const ap=act==='chg'?ivTApps().find(x=>x.id===id):null, mvR=ap&&U.ivChgRid?ivMoveRounds(ap).find(x=>x.id===U.ivChgRid):null, rid=mvR?mvR.id:'';
      if(mvR){ if(!slot){ toast('옮길 회차의 면접 시간을 골라 주세요'); return; } const r0=ivTRounds().find(x=>x.id===ap.rid);
        if(!confirm(`「${ivRTail(r0)||'지금 회차'}」 신청을 「${ivRTail(mvR)}」 회차로 옮길까요?\n${ap.slot?ivSlotLab(ap.slot):'시간 없음'} → ${ivSlotLab(slot)}\n\n이력서 · 등록 내용은 그대로 옮겨집니다. 이전 시간은 비워져 다른 강사가 고를 수 있고, 담당자가 새 일정을 확인하면 문자로 알려 드립니다.`)) return; }
      else if(act==='chg'&&!slot&&!note){ toast('어떤 일정이 어려운지 적거나 바꿀 시간을 골라 주세요'); return; }
      if(act==='cancel'&&!confirm('면접 신청을 취소할까요?')) return;
      P.busy=true; el.disabled=true; el.textContent='처리하는 중…';
      U.ivActErr=null;
      if(ivTOn()&&typeof window.ivTCallQ==='function'){ window.ivTCallQ('teacherIvAct',id,act,note,slot,rid).then(ok=>{ P.busy=false;
          if(ok){ ivDoneSync(); U.ivChg=''; U.ivChgSlot=''; U.ivChgRid=''; render(); if(rid) toast(`「${ivRTail(mvR)}」 회차로 옮겼습니다. 담당자가 일정을 확인하면 문자로 알려 드립니다`); return; }
          U.ivActErr={id,m:window.T_LAST_ERR||'처리하지 못했습니다.'}; render();   /* 실패: 이유를 단추 아래에 남기고 최신 일정을 다시 받음 (11.539) */
          if(typeof window.ivTRefresh==='function') window.ivTRefresh().then(()=>render()); }); return; }
      if(ivTOn()&&typeof window.ivTCall==='function'){ window.ivTCall('teacherIvAct',id,act,note,slot,rid).then(()=>{ P.busy=false; ivDoneSync(); U.ivChg=''; U.ivChgSlot=''; U.ivChgRid=''; render(); }); return; }
      ivMineAct(id,act,note,slot,rid); return; }
  }
  return null; }
document.addEventListener('input',e=>{ const t=e.target; if(t&&t.dataset&&t.dataset.ivp==='years'){ const v=t.value.replace(/\D/g,'').slice(0,2); if(v!==t.value) t.value=v; } });
document.addEventListener('change',e=>{ const t=e.target, U=S&&S.ui; if(!t||!U||U.role!=='teacher') return;
  if(t.dataset.ivfld){ const P=ivpS(), L=new Set(P.f.fields||[]); if(t.checked) L.add(t.dataset.ivfld); else L.delete(t.dataset.ivfld); P.f={...P.f,fields:IV_FIELDS.filter(x=>L.has(x))}; const sm=document.getElementById('ivms-sum'); if(sm) sm.textContent=ivFldTxt(P.f.fields); return; }
  if(t.dataset.ivp){ const P=ivpS(), k=t.dataset.ivp; P.f={...P.f,[k]:t.type==='checkbox'?t.checked:t.value}; if(k==='rg1'){ P.f.rg2=''; } if(k==='rg1'||k==='rg2'){ P.f.region=ivRgDone(P.f.rg1,P.f.rg2)?[P.f.rg1,P.f.rg2].filter(Boolean).join(' '):''; P.mode=''; P.slot=''; } if(t.tagName==='SELECT') render(); return; }
  if(t.dataset.ivmode){ ivpS().mode=t.dataset.ivmode; render(); return; }
});

/* 회차 고르기: 화살표 키로 옮겨 다님 (11.551) */
document.addEventListener('keydown',e=>{ const t=e.target; if(!t||!t.classList||!t.classList.contains('ivmv-o')) return; const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key]; if(!d) return;
  e.preventDefault(); const L=[...t.parentElement.querySelectorAll('.ivmv-o')], n=L[(L.indexOf(t)+d+L.length)%L.length]; if(n) n.click(); });
