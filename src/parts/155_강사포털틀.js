
/* ───────── 강사 포털 틀 (11.369) ─────────
   메뉴 4개: 수업 신청 · 면접 · 공지사항 · 마이페이지 (보조강사는 면접 없음)
   맨 위 머리: 계정(이름 · 새로 고침 · 로그아웃) + 사업 선택
   수업 신청 첫머리 「지금 할 일」 = 강사가 처리할 일만, 안내 글은 공지사항, 내 신청 · 일정 · 정보 · 서류는 마이페이지 */
const T_MY_SUBS = [['sched','내 신청 · 일정'],['info','내 정보 · 서류']];
const tMe = () => S.ui.role==='teacher'&&S.ui.tAuth?S.instructors.find(x=>x.id===S.ui.tAuth)||null:null;
/* 메뉴 · 칸이 바뀐 첫 그림에만 내용이 떠오름 (자동 새로 고침 · 저장 뒤 다시 그릴 때는 움직이지 않음) */
function tSwap(k){ const was=S.ui.tSwapK; S.ui.tSwapK=k; return was&&was!==k?' tin':''; }
const tOffN = t => tLive().filter(r=>fi(r)===t.id&&r.status!=='cancel').flatMap(r=>(r.offLog||[]).filter(x=>(r.sc.off||[]).includes(x.d)&&!x.tSeen)).length;
const tAckN = t => tAckRows(t).filter(r=>!tAckV(r,t)).length;
const tIvSent = () => ((S.iv&&S.iv.apps)||[]).filter(a=>a.status==='sent');

/* 머리: 계정 줄(위쪽 띠 오른쪽) + 사업 선택(메뉴 바로 위). 로그인 전 · 정보 보완 화면에서는 사업 선택을 숨김 */
function tTopPaint(){ const me=document.getElementById('tMe'), bz=document.getElementById('tBizBar'); if(!me&&!bz) return;
  const t=tMe(), ok=!!t&&!tGuard();
  if(me) me.innerHTML=t?tMeHtml(t):'';
  if(bz){ const h=ok?tBizTabs(t):''; bz.innerHTML=h?`<div class="wrap">${h}</div>`:''; bz.hidden=!h; } }
function tMeHtml(t){
  const tags=[t.example?'<span class="ex">예시 강사</span>':'',t.isNew&&!t.reviewed?'<span class="pill st-wait">신규 등록 · 이력 검토 중</span>':'',S.iv&&S.iv.hasScore?`<span class="ivp ok tivdone">${S.iv.skip?'면접 면제':'면접 완료'}</span>`:''].filter(Boolean).join(' ');
  return `<span class="tme-av" aria-hidden="true">${esc(String(t.name||'').slice(0,1))}</span><span class="tme-n"><b>${esc(t.name)} 강사님</b>${tags?' '+tags:''}</span>
   <button class="btn sm tme-b" data-act="trefresh" aria-label="최신 내용으로 다시 불러오기" title="새로 고침"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button>
   <button class="btn sm" data-act="tlogout">로그아웃</button>`; }

/* 메뉴 옆 숫자: 마이페이지 = 배치 확인 · 휴강 확인, 공지사항 = 안 읽은 공지, 면접 = 참석 답할 면접 */
function tTabN(k){ const t=tMe(); if(!t) return 0;
  if(k==='tmine') return tAckN(t)+tOffN(t);
  if(k==='tnotice') return route()==='tnotice'?0:tNtNew(t).length;
  if(k==='tiv') return tIvSent().length;
  return 0; }

/* 지금 할 일: [꼬리표, 색, 글, 단추] */
function tTodoItems(t){ const L=[], A=tRoleA(), go=(v,sub,l,pri)=>`<button class="btn sm${pri?' pri':''}" data-act="tgo" data-v="${v}"${sub?` data-sub="${sub}"`:''}>${l}</button>`;
  const ack=tAckN(t); if(ack) L.push(['배치 확인','crit',`배정된 수업 ${ack}개의 일정을 확인하고 「배치 확인」을 눌러 주세요.`,go('tmine','sched','확인하러 가기',1)]);
  const off=tOffN(t); if(off) L.push(['휴강','crit',`학교 휴강 알림 ${off}건을 아직 확인하지 않으셨습니다.`,go('tmine','sched','확인하러 가기',1)]);
  if(!A){ tIvSent().forEach(a=>L.push(['면접','ok',`면접 일정이 확정되었습니다. ${esc(a.title||'')} · ${esc(ivSlotLab(a.slot))}${a.place?' · '+esc(a.place):''}. 참석 여부를 알려 주세요.`,
      `<button class="btn sm pri" data-act="ivaok" data-v="${esc(a.id)}">참석합니다</button>${String(a.slot||'').slice(0,10)>grToday()?'<button class="btn sm" data-act="ivgo">일정 변경 요청</button>':''}`]));
    if(typeof ivqTNeed==='function'&&ivqTNeed()&&ivTBooked()) L.push(['면접','crit','면접 전에 강사 이력서를 작성해 주세요. 신청한 면접 시간은 그대로입니다.',go('tiv','','이력서 작성하기')]);
    const I=S.iv; if(I&&I.notice&&!I.hasScore&&!(I.apps||[]).some(a=>IV_LIVE.includes(a.status))) L.push(['면접','warn','면접 완료 기록이 없습니다. 면접을 신청하거나, 이미 봤다면 면접을 본 대학에 결과 등록을 요청해 주세요.',go('tiv','','면접 메뉴로')]);
    if(trainOn()){ const Z=tsSet().train, h=trainHours(t), need=+Z.need||0; if(need&&h<need&&Z.mode==='block') L.push(['연수','warn',`연수 이수 ${h} / ${need}차시 · 채워야 주강사 신청을 할 수 있습니다.`,go('tmine','info','연수 현황 보기')]); } }
  const no=trxMine(t).filter(o=>o.status==='no').length; if(no) L.push(['연수','warn',`외부 연수 이수증 ${no}건이 반려되었습니다. 고쳐서 다시 제출해 주세요.`,go('tmine','info','이수증 보기')]);
  return L; }
function tTodo(t){ const L=tTodoItems(t); if(!L.length) return '';
  return `<section class="tdo" aria-labelledby="tdo-h"><h2 id="tdo-h">지금 할 일 <span class="tdo-n">${L.length}</span></h2>
   ${L.map(([tag,c,txt,btn])=>`<div class="tdo-r"><span class="ttag ${c}">${tag}</span><p>${txt}</p><div class="tdo-b">${btn}</div></div>`).join('')}</section>`; }

/* 공지사항: 흩어져 있던 안내를 한 목록으로. nw=처음 한 번 새 공지로 표시(이 기기에서 공지사항을 열면 읽음) */
function tNoticeItems(t){ const A=tRoleA(), L=[], ks=renameKeysFor();
  (S.programs||[]).filter(p=>p.renamedFrom&&ks.has(p.key)).forEach(p=>L.push({id:'rn:'+p.key+':'+p.name,tag:'변경',c:'info',nw:1,title:'프로그램 이름 변경',
    body:`「${esc(p.renamedFrom)}」 프로그램 이름이 「<b>${esc(p.name)}</b>」(으)로 바뀌었습니다. 수업 내용과 일정, 신청 · 배정 내역은 그대로입니다.`}));
  L.push({id:'cx',tag:'중요',c:'crit',nw:1,title:'배치 확정 뒤 취소 안내',body:'주강사 · 보조강사 모두 배치 확정 이후 개인 사정으로 배치를 취소하면 향후 강사 배치에 영향이 있을 수 있습니다. 신청 전에 수업 일정을 꼭 확인해 주세요.'});
  L.push(A?{id:'how',tag:'안내',c:'',title:'보조강사 신청 방법',body:'주강사가 정해진 수업의 보조강사를 모집합니다. 신청하면 운영기관이 검토해 배치하고, 확정되면 마이페이지 「내 신청 · 일정」에 보입니다.'}
    :{id:'how',tag:'안내',c:'',title:'수업 신청 방법',body:'「자세히 · 신청」을 눌러 수업일을 확인하고 확인 문항에 체크한 뒤 「신청」을 누릅니다. 학교 이름을 눌러도 수업 정보가 열립니다. 수업일에 모두 참여할 수 있어야 신청할 수 있고, 결과는 마이페이지 「내 신청 · 일정」에서 확인합니다.'});
  const M=manualLinks(); if(M) L.push({id:'man',tag:'안내',c:'',title:'강사 사용 매뉴얼',body:'신청 일정, 확인 문항, 배치 확정 뒤 취소 기준이 담겨 있습니다.',
    act:`<a class="btn sm" href="${esc(M.view)}" target="_blank" rel="noopener">매뉴얼 보기 ${PROG_EXT}</a>${M.dl?`<a class="btn sm" href="${esc(M.dl)}" target="_blank" rel="noopener">내려받기</a>`:''}`});
  L.push({id:'prog',tag:'안내',c:'',title:'프로그램 소개',body:`어떤 프로그램이 있는지 프로그램 소개 페이지에서 볼 수 있습니다. ${esc(PROG_NOTE)}`,act:`<a class="btn sm" href="${PROG_LINK}" target="_blank" rel="noopener">프로그램 둘러보기 ${PROG_EXT}</a>`});
  return L; }
const tNtKey = () => 'tnseen:'+(S.ui.tAuth||'');
function tNtSeen(){ try{ return new Set(JSON.parse(localStorage.getItem(tNtKey())||'[]')); }catch(e){ return new Set(); } }
const tNtNew = t => { const s=tNtSeen(); return tNoticeItems(t).filter(x=>x.nw&&!s.has(x.id)); };
function tNtMark(ids){ if(!ids.length) return; try{ const s=tNtSeen(); ids.forEach(i=>s.add(i)); localStorage.setItem(tNtKey(),JSON.stringify([...s].slice(-200))); }catch(e){} }
function viewTeacherNotice(){ const g=tGuard(); if(g) return g; const t=tMe(), L=tNoticeItems(t), nw=new Set(tNtNew(t).map(x=>x.id));
  /* 처음 연 그림에서는 새 공지에 점을 보이고, 다음부터는 읽은 것으로 */
  if(nw.size){ S.ui.tNtNow=[...nw]; tNtMark([...nw]); } const dot=new Set(S.ui.tNtNow||[]);
  return `<div class="stack tpage${tSwap('tnotice')}">
   <h2 class="tsr">공지사항</h2><section class="panel tnl" aria-label="공지사항">${L.map(x=>`<article class="tnl-r"><span class="tnl-dot${dot.has(x.id)?' on':''}" aria-hidden="true"></span><div class="tnl-m">
     <div class="tnl-h"><span class="ttag ${x.c}">${x.tag}</span><h3>${esc(x.title)}</h3>${dot.has(x.id)?'<span class="tsr">새 공지</span>':''}</div><p>${x.body}</p>${x.act?`<div class="tnl-a">${x.act}</div>`:''}</div></article>`).join('')}</section>
   ${tDocsNotice(tRoleA())}
   ${tHelp(true)}</div>`; }

/* 마이페이지: 「내 신청 · 일정」 · 「내 정보 · 서류」 두 칸 */
const tMySub = () => T_MY_SUBS.some(([k])=>k===S.ui.tMy)?S.ui.tMy:'sched';
function tMyTabs(t){ const cur=tMySub(), n=tAckN(t)+tOffN(t);
  return `<h2 class="tsr">마이페이지</h2><div class="tmyt" role="group" aria-label="마이페이지 칸">${T_MY_SUBS.map(([k,l])=>`<button aria-pressed="${cur===k}" class="${cur===k?'on':''}" data-act="tmysub" data-v="${k}">${l}${k==='sched'&&n?` <span class="tmyt-n">${n}<span class="tsr">건 처리 필요</span></span>`:''}</button>`).join('')}</div>`; }
function tMyInfo(t){ const A=tRoleA(), I=S.iv, kv=(k,v)=>`<dt>${k}</dt><dd>${v||'<span class="muted">-</span>'}</dd>`;
  const fl=(t.fields||[]).slice().sort(fieldCmp).join(', '), pn=(t.progs||[]).map(k=>(prog(k)||{}).name).filter(Boolean).join(', ');
  const info=`<section class="panel tmyc" aria-labelledby="tmy-i"><h3 id="tmy-i">내 정보</h3><dl class="tmydl">
    ${kv('이름',esc(t.name))}${kv('연락처',esc(fmtPhone(t.phone||'')))}${kv('이메일',esc(t.email||''))}${kv('지역',esc(t.region||''))}
    ${A?kv('차량 운용',t.car==='yes'?'가능':t.car==='no'?'어려움':''):kv('강사 유형',esc(tKind(t)))+kv('분야',esc(fl))+(pn?kv('담당 프로그램',esc(pn)):'')}
    ${kv('교육 경력',t.years!=null&&t.years!==''?esc(t.years)+'년':'')}</dl>
    <p class="small muted">바뀐 내용이 있으면 운영 담당자에게 알려 주세요.</p></section>`;
  const row=(h,d,b)=>`<div class="tmyr"><div><b>${h}</b><span>${d}</span></div>${b||''}</div>`;
  const docs=`<section class="panel tmyc" aria-labelledby="tmy-d"><h3 id="tmy-d">서류 · 면접</h3>
    ${window.ON_PAGES&&window.DOCS_API?row('서류 제출','센터에서 서류 제출을 요청했을 때 강사 서류를 내고 보완합니다.','<button class="btn sm pri" data-act="tdocs">서류 제출</button>'):''}
    ${row('제출 서류 · 비용 안내','배정되면 내야 하는 서류와 본인 부담 비용','<button class="btn sm" data-act="tgo" data-v="tnotice">공지사항에서 보기</button>')}
    ${A?'':row('면접 기록',I&&I.hasScore?(I.skip?'면접 면제':'면접 완료'):'기록 없음',I&&I.hasScore?'':'<button class="btn sm" data-act="tgo" data-v="tiv">면접 메뉴로</button>')}</section>`;
  const tr=tTrainBanner(t)+tTrxBox(t);
  return `<div class="tmyg">${info}${docs}</div>${tr?`<section class="stack tmytr" aria-label="연수 이수">${tr}</section>`:''}`; }
