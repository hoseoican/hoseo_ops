/* ---------- 강사 신청 기간 (차수별: 1차, 2차 …) ----------
 * S.applyWin = {round, from, to, onlyOpen, hist:[{round,from,to,at}]}  from/to는 한국 시간 'YYYY-MM-DDTHH:mm'
 * 기간이 비어 있으면 항상 신청 가능. 서버(teacherApply/teacherUnapply)도 같은 기준으로 막음 */
const kstNow = () => new Date(Date.now()+9*3600e3).toISOString().slice(0,16);
function winSt(w){ w=w||{}; if(!w.from&&!w.to) return {st:'none',w}; const n=kstNow(); if(w.from&&n<w.from) return {st:'before',w}; if(w.to&&n>=w.to) return {st:'closed',w}; return {st:'open',w}; }
/* 대학별 추가 신청 기간(S.applyWinOrg[대학]): 학급은 공통 기간 또는 그 대학 기간 중 하나라도 열려 있으면 신청 가능.
   운영 대학 관리자 화면의 「강사 배치 신청 기간」은 자기 대학 기간을 다룸 */
const awObj = () => S.adminOrg?((S.applyWinOrg||{})[S.adminOrg]||{}):(S.applyWin||{});
const awPut = v => { if(S.adminOrg) S.applyWinOrg={...(S.applyWinOrg||{}),[S.adminOrg]:v}; else S.applyWin=v; };
function applyState(r){ if(r){ const ow=(S.applyWinOrg||{})[orgOfRow(r)]; if(ow&&winSt(ow).st==='open') return winSt(ow); return winSt(S.applyWin); } return winSt(awObj()); }
const canApplyNow = r => ['none','open'].includes(applyState(r).st);
const orgWinsOpen = () => Object.entries(S.applyWinOrg||{}).filter(([o,w])=>winSt(w).st==='open');
/* 보조강사 신청 기간: S.asstWin={from,to}. 기간을 정해야만 신청 가능(정하지 않으면 신청 받지 않음) */
function asstState(){ const w=S.asstWin||{}; if(!w.from&&!w.to) return {st:'unset',w}; const n=kstNow(); if(w.from&&n<w.from) return {st:'before',w}; if(w.to&&n>=w.to) return {st:'closed',w}; return {st:'open',w}; }
const canAsstNow = () => asstState().st==='open';
const asstRange = w => `${w.from?awTxt(w.from):'지금'} ~ ${w.to?awTxt(w.to):'마감 없음'}`;
const awTxt = x => x?`${md(x.slice(0,10))}(${DOWS[dowOf(x.slice(0,10))]}) ${x.slice(11,16)}`:'';
const awRange = w => `${w.from?awTxt(w.from):'지금'} ~ ${w.to?awTxt(w.to):'마감 없음'}`;
function awLeft(to){ const ms=new Date(to+':00+09:00')-Date.now(); if(ms<=0) return ''; const h=Math.floor(ms/3600e3); return h>=48?`마감까지 ${Math.floor(h/24)}일`:h>=1?`마감까지 ${h}시간`:`마감까지 ${Math.max(1,Math.ceil(ms/60e3))}분`; }
function tApplyBanner(){ const OW=orgWinsOpen(), ob=OW.length?`<div class="awb open"><b>대학별 추가 배치 신청</b> ${OW.map(([o,w])=>`<span class="chip">${esc(orgShort(o))}${w.round?' '+esc(w.round):''}</span> <span class="small">${awRange(w)}${w.to?` · ${awLeft(w.to)}`:''}</span>`).join(' ')}<div class="small">이 대학 수업은 위 기간에 신청할 수 있습니다.</div></div>`:''; return ob+tApplyBanner0(); }
function tApplyBanner0(){ const {st,w}=applyState(), rd=esc(w.round||'');
  if(st==='none') return '';
  if(st==='open') return `<div class="awb open"><b>${rd?rd+' ':''}배치 신청 기간</b> <span>${awRange(w)}</span>${w.to?` <em>${awLeft(w.to)}</em>`:''}<div class="small">기간 안에만 신청·신청 취소를 할 수 있습니다.</div></div>`;
  if(st==='before') return `<div class="awb"><b>${rd?rd+' ':''}배치 신청은 ${awTxt(w.from)}부터 받습니다.</b><div class="small">신청 기간: ${awRange(w)} · 지금은 수업 정보만 볼 수 있습니다.</div></div>`;
  return `<div class="awb closed"><b>${rd?rd+' ':''}배치 신청이 마감되었습니다.</b> <span class="small">(${awRange(w)})</span><div class="small">지금은 신청·신청 취소를 할 수 없고, 신청 내역은 「내 수업」에서 확인할 수 있습니다. 다음 차수 신청이 열리면 다시 안내드립니다.</div></div>`; }
/* 강사 배치 겹침 점검: 모든 대학 학급의 배치 확정 · 가배치 · 타대학 희망을 강사별로 모아 같은 날 같은 시간 겹침을 찾음 */
function placeClashes(){ const by=new Map(), add=(tid,r,k)=>{ if(!tid) return; if(!by.has(tid)) by.set(tid,[]); by.get(tid).push({r,k}); };
  S.rows.forEach(r=>{ if(r.status==='cancel'||r.ts==null) return; if(r.inst) add(r.inst,r,r.status==='final'?'확정':'가배치'); if(r.wish&&r.wish.tid&&r.status!=='final'&&r.wish.tid!==r.inst) add(r.wish.tid,r,`${orgShort(r.wish.by||orgOfRow(r))} 희망`); });
  const out=[], dc=new Map(), days=r=>{ if(!dc.has(r.id)) dc.set(r.id,new Set(classDays(r))); return dc.get(r.id); };
  by.forEach((L,tid)=>{ for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++){ const a=L[i], b=L[j];
      if(a.r.id===b.r.id) continue; if(a.r.bundle&&b.r.bundle&&a.r.bundle.id===b.r.bundle.id) continue; if(!(a.r.ts<b.r.te&&b.r.ts<a.r.te)) continue;
      const d=[...days(a.r)].filter(x=>days(b.r).has(x)).sort(); if(!d.length) continue;
      out.push({tid,a,b,d,crit:a.k==='확정'||b.k==='확정'}); } });
  return out.sort((x,y)=>(y.crit-x.crit)||instName(x.tid).localeCompare(instName(y.tid),'ko')); }
function placeClashHtml(){ const L=placeClashes(), crit=L.filter(x=>x.crit).length;
  const cls=e=>`<button class="lnk" data-act="mopen" data-id="${e.r.id}">${esc(shortSch(e.r.school))} · ${esc(clsName(e.r))}</button> ${tOrgTag(e.r)}<div class="small muted">${esc(prog(e.r.prog).name)} · ${daysTxt(e.r.days)} ${hm(e.r.ts)}~${hm(e.r.te)} · ${md(e.r.start)}~${md(e.r.end)}</div><span class="chip ${e.k==='확정'?'x':'warn'}">${esc(e.k)}</span>`;
  if(!L.length) return `<div class="panel row between pcl ok"><span><b>강사 배치 겹침 점검</b> <span class="lv-ok small">겹치는 강사가 없습니다</span></span></div>`;
  const f=L[0], one=`${instName(f.tid)} · ${shortSch(f.a.r.school)} ${clsName(f.a.r)} ↔ ${shortSch(f.b.r.school)} ${clsName(f.b.r)} · ${f.d.length}일 같은 시간${L.length>1?` 외 ${L.length-1}건`:''}`;
  return `<details class="pcl bad" data-uiopen="pclOpen" ${S.ui.pclOpen?'open':''}><summary><b>강사 배치 겹침</b><span class="pcl-n">${L.length}건</span>${crit?`<span class="small lv-crit">배치 확정 관련 ${crit}건</span>`:''}<span class="pcl-1">${esc(one)}</span><span class="pcl-m" aria-hidden="true"></span></summary>
   <div class="tw" style="margin-top:8px"><table><thead><tr><th>강사</th><th>수업 1</th><th>수업 2</th><th>겹치는 날</th></tr></thead><tbody>
   ${L.map(x=>`<tr class="${x.crit?'crit':''}"><td class="nowrap"><b>${esc(instName(x.tid))}</b><div class="small muted">${esc((S.instructors.find(t=>t.id===x.tid)||{}).phone||'')}</div></td><td>${cls(x.a)}</td><td>${cls(x.b)}</td><td class="nowrap"><b>${x.d.length}일</b><div class="small muted">${x.d.slice(0,3).map(md).join(', ')}${x.d.length>3?' …':''}</div></td></tr>`).join('')}
   </tbody></table></div></details>`; }
/* only='asst': 보조강사 탭 「보조 모집 공개」 단계용. 보조강사 줄과 그 설정만 (11.501) */
function applyWinPanel(only){ const OA=only==='asst', w=awObj(), {st}=applyState(), ro=!!S.adminOrg, ed=!!S.ui.awEdit&&(OA?S.ui.awKind==='asst':true), kind=OA?'asst':ro?'main':(S.ui.awKind||'main');
  const rec=matchRows().filter(r=>r.status==='recruit'), open=rec.filter(r=>!r.inst).length, rnd=w.round||'';
  const nApps=rec.reduce((a,r)=>a+r.apps.filter(x=>!rnd||x.round===rnd).length,0);
  const OW=Object.entries(S.applyWinOrg||{}).filter(([o])=>o!==S.adminOrg), cw=winSt(S.applyWin).st;
  const {st:ast,w:aw}=asstState(), A=asRows(), aO=A.filter(r=>r.aOpen).length, aN=A.filter(r=>r.aOpen).reduce((a,r)=>a+asApps(r).length,0);
  const P={none:ro?'<span class="chip">대학 추가 기간 없음</span>':'<span class="chip">기간 없음 · 항상 신청 가능</span>',unset:'<span class="chip x">기간 없음 · 신청 받지 않음</span>',before:'<span class="chip warn">시작 전</span>',open:'<span class="chip ok">신청 받는 중</span>',closed:'<span class="chip x">마감됨</span>'};
  const row=(k,nm,round,range,pill,meta)=>`<div class="awk">${k}</div><div class="awr">${nm?`<span class="muted small">${esc(nm)}</span> `:''}<b class="awrd">${round?esc(round):'<span class="muted">차수 없음</span>'}</b></div><div class="awg">${range}</div><div>${pill}</div><div class="awm small muted">${meta}</div>`;
  const cur=kind==='asst'?{round:aw.round||'',from:aw.from||'',to:aw.to||''}:{round:rnd,from:w.from||'',to:w.to||'',onlyOpen:!!w.onlyOpen};
  /* 기간을 열 때: 시작이 비었거나 이미 지난 시각이면 지금 시각으로 (아직 안 온 시작은 그대로) */
  const nowL=(()=>{ const d=new Date(), p=n=>String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; })();
  const D=S.ui.awDraft||{...cur,from:(!cur.from||String(cur.from).slice(0,16)<=nowL)?nowL:cur.from}, kst=kind==='asst'?ast:st;
  return `<div class="panel stack awp"><div class="row between"><div class="row" style="gap:6px;align-items:center"><h3>${OA?'보조강사 신청 기간':'강사 배치 신청 기간'}</h3>${OA?qt(['기간 밖에는 강사 화면에서 보조강사 신청 · 신청 취소가 막힘','기간이 없으면 보조강사 신청을 받지 않음','주강사 탭 「강사 화면 공개」의 신청 기간과 같은 설정']):qt(ro?['공통 신청 기간은 호서대(앵커늘봄총괄센터)가 정함','여기서는 '+orgShort(S.adminOrg)+' 수업만 따로 주강사 신청을 더 받는 기간을 정함','공통 기간 또는 이 기간 중 하나라도 열려 있으면 신청 가능']:['주강사 · 보조강사 신청 기간을 각각 정함','기간 밖에는 강사 화면에서 신청 · 신청 취소가 막힘','주강사: 기간이 없으면 항상 신청 가능','보조강사: 기간이 없으면 신청 받지 않음'])}</div>
    ${ed?'':`<button class="btn sm" data-act="awedit"${OA?' data-v="asst"':''}>기간 설정</button>`}</div>
   <div class="awtab">
    ${OA?'':row('주강사',ro?`${orgShort(S.adminOrg)} 추가`:'',rnd,st==='none'?'<span class="muted">-</span>':esc(awRange(w)),P[st],`${w.onlyOpen&&st!=='none'?'강사 미정 학급만 공개 · ':''}모집 중 ${rec.length}학급(강사 미정 ${open}) · 신청 ${nApps}건`)}
    ${row('보조강사','',aw.round||'',ast==='unset'?'<span class="muted">-</span>':esc(asstRange(aw)),P[ast],`모집 중 ${aO}학급 · 신청 ${aN}건`)}
   </div>
   ${OA?'':ro?`<div class="small muted">공통 기간: ${cw==='none'?'없음(항상 신청 가능)':esc((S.applyWin||{}).round||'')+' '+awRange(S.applyWin||{})+(cw==='open'?' · 신청 받는 중':cw==='closed'?' · 마감':' · 시작 전')}</div>`:OW.length?`<div class="small muted">대학별 추가 기간: ${OW.map(([o,x])=>`${esc(orgShort(o))} ${esc(x.round||'')} ${awRange(x)} (${({none:'없음',before:'시작 전',open:'신청 받는 중',closed:'마감'})[winSt(x).st]})`).join(' · ')}</div>`:''}
   ${ed?`<div class="awedit stack"><div class="aw-form">
     ${ro||OA?'':`<label class="f">대상<select id="aw-kind"><option value="main" ${kind==='main'?'selected':''}>주강사</option><option value="asst" ${kind==='asst'?'selected':''}>보조강사</option></select></label>`}
     <label class="f">차수 이름<input id="aw-round" value="${esc(D.round||'')}" placeholder="예: 1차" style="width:170px;max-width:100%"></label>
     <label class="f">신청 시작<input type="datetime-local" id="aw-from" value="${esc(D.from||'')}"></label>
     <label class="f">신청 마감<input type="datetime-local" id="aw-to" value="${esc(D.to||'')}"></label>
     ${kind==='main'?`<label class="row small" style="gap:6px;align-self:end"><input type="checkbox" id="aw-only" ${D.onlyOpen?'checked':''}> 강사 미정 학급만 강사 화면에 보이기</label>`:''}</div>
     <div class="small muted">한국 시간 기준 ${qt(['마감되면 신청 · 신청 취소가 자동으로 막힘','배정된 수업의 배정 취소 요청은 계속 가능','시작을 비우면 지금부터, 마감을 비우면 마감 없이'])}</div>
     <div class="row"><button class="btn sm pri" data-act="awsave">저장</button>${kst==='open'?'<button class="btn sm danger" data-act="awclose">지금 마감</button>':''}${(kind==='asst'?ast!=='unset':(st!=='none'||w.from||w.to))?`<button class="btn sm" data-act="awclear">기간 없애기 (${kind==='asst'?'신청 받지 않음':'항상 신청 가능'})</button>`:''}<button class="btn sm" data-act="awcancel">닫기</button></div></div>`:''}
   ${!OA&&(w.hist||[]).length?`<details class="small"><summary class="muted">지난 주강사 신청 기간 ${w.hist.length}건</summary><ul style="margin:4px 0 0;padding-left:18px">${w.hist.map(h=>`<li><b>${esc(h.round||'-')}</b> ${awRange(h)} <span class="muted">(${esc(h.at||'')} 종료)</span></li>`).join('')}</ul></details>`:''}
  </div>`; }
/* 검토 · 매칭 학급 표: 현황 표처럼 정리, 행을 누르면 오른쪽 서랍에 수업 정보 · 신청 강사 */
const MST = [['','전체',()=>true],['rev','검토 대기',r=>toReview(r)],['open','공개 전',r=>toOpen(r)],['recruit','모집 중',r=>r.status==='recruit'],['noinst','강사 미정',r=>['fixed','recruit'].includes(r.status)&&canAssign(r)&&!r.inst],['apps','신청 있음',r=>r.apps.length>0&&r.status!=='final'],['tent','가배치',r=>r.inst&&r.status!=='final'],['final','배치 확정',r=>r.status==='final'],['blocked','진행 불가',r=>['confirmed','proposed','fixed','recruit'].includes(r.status)&&!gate(r)],['bun','묶음',r=>!!r.bundle]];
/* 한 화면 배치: 신청 강사 칩을 눌러 바로 가배치/해제. 겹침은 그 강사의 다른 배정(확정·가배치) 기준 */
/* 상태 칸 경고: 위험(crit) 항목을 실제 사유로 짧게(조건 미충족은 따로 표시하므로 뺌), 마우스를 올리면 전체 */
function critLine(r,condShown){ const ci=issues(r).filter(i=>i.lv==='crit'&&!(condShown&&/조건 미충족/.test(i.t))); if(!ci.length) return '';
  const lb=x=>/^강사 일정 겹침/.test(x.t)?'일정 겹침':x.t.split(':')[0].split(' · ')[0];
  return `<div class="small lv-crit" title="${esc(ci.map(x=>x.t).join('\n'))}" style="cursor:help">${esc([...new Set(ci.map(lb))].join(' · '))}</div>`; }
function asgIndex(){ const byInst=new Map(), dc=new Map(); S.rows.concat(S.extBusy||[]).forEach(r=>{ if(r.inst&&r.status!=='cancel'){ if(!byInst.has(r.inst)) byInst.set(r.inst,[]); byInst.get(r.inst).push(r); } });
  const days=r=>{ if(!dc.has(r.id)) dc.set(r.id,new Set(classDays(r))); return dc.get(r.id); };
  const clash=(r,tid)=>{ let k=''; (byInst.get(tid)||[]).forEach(x=>{ if(x.id===r.id||sameCls(x,r)||(r.bundle&&x.bundle&&x.bundle.id===r.bundle.id)||x.ts==null||r.ts==null||!(x.ts<r.te&&r.ts<x.te)) return; const dx=days(x); if(![...days(r)].some(d=>dx.has(d))) return; if(x.status==='final') k='fin'; else if(!k) k='tent'; }); return k; };
  return {byInst,clash}; }
/* 같은 학교 다른 학급에 신청(또는 배정)된 강사: 이 학급에는 신청하지 않았어도 바로 가배치할 수 있게 */
function schApps(r){ const own=new Set([...(r.apps||[]).map(a=>a.tid),r.inst||''].filter(Boolean)), m=new Map();
  S.rows.forEach(x=>{ if(x.id===r.id||x.status==='cancel'||x.school!==r.school) return; [...(x.apps||[]).map(a=>a.tid),x.inst].filter(Boolean).forEach(tid=>{ if(own.has(tid)) return; if(!m.has(tid)) m.set(tid,[]); if(!m.get(tid).includes(x)) m.get(tid).push(x); }); });
  return [...m.entries()].map(([tid,rows])=>({tid,rows,on:rows.some(x=>x.inst===tid)})).sort((a,b)=>(b.on-a.on)||instName(a.tid).localeCompare(instName(b.tid),'ko')); }
const schAppsTxt = x => x.rows.map(y=>`${clsName(y)}${y.days&&y.days.length?' ('+daysTxt(y.days)+')':''} ${y.inst===x.tid?(y.status==='final'?'배치':'가배치'):'신청'}`).join(' · ');
function asgChip(r,tid,ix,label,extra){ const mine=r.inst===tid, fin=r.status==='final', cl=mine?'':ix.clash(r,tid), t=S.instructors.find(x=>x.id===tid)||{}, inF=tFits(t,r);
  const st=mine?(fin?'fin':'tent'):r.inst?'other':'open', dis=fin||!canAssign(r)||cl==='fin';
  const tip=mine?(fin?'배치 확정됨':'가배치됨 · 누르면 해제'):fin?'배치 확정된 학급입니다':!canAssign(r)?(gateReason(r)||'아직 배치할 수 없는 학급'):cl==='fin'?'같은 시간에 배치 확정된 다른 수업이 있습니다':cl==='tent'?'같은 시간 다른 수업에 가배치되어 있습니다 · 누르면 이 학급으로도 가배치':r.inst?`누르면 ${instName(r.inst)} 대신 이 강사로 가배치`:'누르면 이 강사로 가배치';
  return `<button class="achip s-${st} ${cl?'c-'+cl:''} ${inF?'':'nf'} ${extra||''}" data-act="qasg" data-id="${r.id}" data-t="${tid}" ${dis&&!mine?'disabled':''} ${fin&&mine?'disabled':''} title="${esc(tip)}">${mine?ico('check')+' ':''}${label}${t.vendor&&t.name&&String(label).includes(esc(t.name))?`<i class="avd" title="소속 ${esc(t.vendor)}">${esc(vendorShort(t.vendor))}</i>`:''}${t.ban&&S.ui.role==='admin'?'<i class="aban">배치 제한</i>':''}${t.id?`<sup class="tgl tg-${tScoreOf(t,r).grade}">${tScoreOf(t,r).grade}</sup>`:''}${trainOn()&&t.id&&!trainOk(t)?'<i>연수</i>':''}${cl?`<i>${cl==='fin'?'확정 겹침':'겹침'}</i>`:''}</button>`; }
/* 11.512 주강사 신청 시기: 신청 때 저장한 모집 회차(a.round)가 지금 회차(awObj().round)와 같으면 이번 모집.
   회차 기록이 없으면 신청 시각(a.at 'M/d HH:mm')을 신청 기간 시작(from)과 견줌. 화면 표시만 거르고 배정된 강사는 늘 보임 */
const mRndW = () => { const w=awObj(); return {round:String(w.round||''),from:String(w.from||'')}; };
const mOld = a => { const w=mRndW(); if(w.round&&a.round) return a.round!==w.round; if(!w.from) return false; const k=asAtKey(a.at); return !k||k<w.from; };
const mRnd = () => { const w=mRndW(); return w.round||w.from?(['cur','old','all'].includes(S.ui.mRnd)?S.ui.mRnd:'cur'):'all'; };
const mVis = a => { const k=mRnd(); return k==='all'||(k==='old')===mOld(a); };
const mAppsV = r => (r.apps||[]).filter(a=>a.tid===r.inst||mVis(a));
function mRndBar(list){ const w=mRndW(); if(!w.round&&!w.from) return ''; const T={cur:new Set(),old:new Set(),all:new Set()};
  list.forEach(r=>(r.apps||[]).forEach(a=>{ T.all.add(a.tid); T[mOld(a)?'old':'cur'].add(a.tid); }));
  return rndBarH(mRnd(),'mrnd',w.round||fromLab(w.from),T); }
function matchByTeacher(list0,ix){ const u=S.ui, q=String(u.mq||'').trim();
  /* 프로그램 필터: 고른 프로그램의 학급만 신청·배정에 셈 */
  const progs=[...new Set(list0.map(r=>r.prog))].map(k=>({k,n:(prog(k)||{}).name||k,c:list0.filter(r=>r.prog===k).length})).sort((a,b)=>a.n.localeCompare(b.n,'ko')), mp=progs.some(x=>x.k===u.mtProg)?u.mtProg:'';
  const list=mp?list0.filter(r=>r.prog===mp):list0, ids=new Set(list.map(r=>r.id));
  const T=S.instructors.map(t=>{ const apps=list.filter(r=>mAppsV(r).some(a=>a.tid===t.id)), asg=list.filter(r=>r.inst===t.id); return {t,apps,asg,other:(ix.byInst.get(t.id)||[]).filter(r=>!ids.has(r.id))}; }).filter(x=>x.apps.length||x.asg.length);
  const tf=u.mtf||'', L=T.filter(x=>(!q||x.t.name.includes(q))&&(tf===''||(tf==='none'&&!x.asg.length)||(tf==='multi'&&x.asg.length>=2)||(tf==='clash'&&x.asg.some(r=>ix.clash(r,x.t.id)))));
  const ks=u.mts||'apps'; L.sort((a,b)=>ks==='name'?a.t.name.localeCompare(b.t.name,'ko'):ks==='asg'?(a.asg.length-b.asg.length)||(b.apps.length-a.apps.length):ks==='hrs'?(b.asg.reduce((s,r)=>s+rowHrs(r),0)-a.asg.reduce((s,r)=>s+rowHrs(r),0))||a.t.name.localeCompare(b.t.name,'ko'):(b.apps.length-a.apps.length)||a.t.name.localeCompare(b.t.name,'ko'));
  const chipL=r=>`${esc(shortSch(r.school))} ${esc(clsName(r))} · ${daysTxt(r.days)} ${hm(r.ts)}`;
  /* 강사별 보기: 학급 칩을 누르면 바로 가배치하지 않고, 그 학급 신청자 목록을 강사 줄 밑에 펼쳐서 한 명을 골라 가배치 */
  const pk=u.mtPick||{}, pkOn=(r,tid)=>pk.t===tid&&pk.r===r.id;
  const pchip=(r,tid,label)=>asgChip(r,tid,ix,label,pkOn(r,tid)?'pk-on':'').replace('data-act="qasg"','data-act="mtpick"').replace(/ disabled(?= |>)/g,'').replace(/title="[^"]*"/,'title="눌러서 이 학급 신청자 보기 · 골라서 가배치"');
  const pickRow=x=>{ if(pk.t!==x.t.id) return ''; const r=S.rows.find(y=>y.id===pk.r); if(!r) return ''; const ids=mAppsV(r).map(a=>a.tid); if(r.inst&&!ids.includes(r.inst)) ids.push(r.inst); if(!ids.includes(x.t.id)) ids.unshift(x.t.id);
    const h=ids.length>=1?tCompareHtml2(r, ids, 'main', {me:x.t.id, close:'mtpick0'}):`<div class="panel stack tcmp noenh"><div class="row between"><b>${esc(shortSch(r.school))} ${esc(clsName(r))} 신청자 1명</b><button class="btn sm" data-act="mtpick0">닫기</button></div><div class="row" style="gap:8px;align-items:center"><b>${esc(x.t.name)}</b> <span class="muted small">(이 강사 · 다른 신청자 없음)</span> <button class="btn sm ${r.inst===x.t.id?'danger':'pri'}" data-act="${r.inst===x.t.id?'uninst':'assign'}" data-id="${r.id}" data-t="${x.t.id}">${r.inst===x.t.id?'주강사 해제':'주강사로'}</button></div></div>`;
    return `<tr class="cmprow"><td colspan="3" style="padding:6px 8px 12px;background:var(--sunk)">${r.status==='final'?'<div class="small lv-warn" style="margin-bottom:4px">배치 확정된 학급입니다. 바꾸면 확정이 풀립니다.</div>':''}${h}</td></tr>`; };
  return `<div class="row orgf"><span class="tb-l small">강사</span><div class="fchips">${[['','전체',T.length],['none','배정 없는 강사',T.filter(x=>!x.asg.length).length],['multi','2학급 이상 배정',T.filter(x=>x.asg.length>=2).length],['clash','겹침 있는 강사',T.filter(x=>x.asg.some(r=>ix.clash(r,x.t.id))).length]].map(([k,l,n])=>`<button class="fchip ${tf===k?'on':''}" data-act="mtf" data-v="${k}">${l} <em>${n}</em></button>`).join('')}</div>
    <label class="row small" style="margin-left:auto;gap:4px">프로그램 <select id="mtprog" style="max-width:220px"><option value="">전체 프로그램 (${list0.length}학급)</option>${progs.map(x=>`<option value="${esc(x.k)}" ${mp===x.k?'selected':''}>${esc(x.n)} (${x.c})</option>`).join('')}</select></label>
    <label class="row small">정렬 <select id="mts"><option value="apps" ${ks==='apps'?'selected':''}>신청 많은 순</option><option value="asg" ${ks==='asg'?'selected':''}>배정 적은 순</option><option value="hrs" ${ks==='hrs'?'selected':''}>배치 차시 많은 순</option><option value="name" ${ks==='name'?'selected':''}>이름순</option></select></label></div>
   <div class="tw"><table class="mt mtt"><thead><tr><th>강사</th><th class="nowrap">신청 · 배정 · 차시</th><th>신청한 학급 </th></tr></thead><tbody>
   ${L.map(x=>`<tr><td class="nowrap"><b>${esc(x.t.name)}</b>${tKindChip(x.t)}<div class="small muted">${esc(x.t.region||'')}${x.t.years!==''&&x.t.years!=null?` · 경력 ${esc(x.t.years)}년`:''}</div></td>
     <td class="nowrap"><b>${x.apps.length}</b> 신청 · <b class="${x.asg.length?'lv-ok':''}">${x.asg.length}</b> 배정${x.asg.length?`<div><b class="hrs">${x.asg.reduce((a,r)=>a+rowHrs(r),0)}차시</b></div>`:''}${x.other.length?`<div class="small muted">다른 화면 배정 ${x.other.length}</div>`:''}</td>
     <td><div class="achips">${x.apps.slice().sort((a,b)=>String(a.start).localeCompare(String(b.start))||(a.ts-b.ts)).map(r=>`<span class="achip-g">${pchip(r,x.t.id,chipL(r))}${sibRows(r).filter(y=>ids.has(y.id)&&canAssign(y)&&y.status!=='final'&&!x.apps.includes(y)).map(y=>`<button class="amove ${y.inst===x.t.id?'on':''}" data-act="qasg" data-id="${y.id}" data-t="${x.t.id}" title="${y.inst===x.t.id?`${esc(sibLetter(y))} 가배치 해제`:`같은 시간 분반 ${esc(sibLetter(y))}에 가배치`}">${y.inst===x.t.id?ico('check'):ico('right')}${esc(sibLetter(y))}</button>`).join('')}</span>`).join('')}${x.asg.filter(r=>!r.apps.some(a=>a.tid===x.t.id)).map(r=>pchip(r,x.t.id,chipL(r)+' (미신청)')).join('')}</div></td></tr>${pickRow(x)}`).join('')||'<tr><td colspan="3" class="muted">조건에 맞는 강사가 없습니다.</td></tr>'}
   </tbody></table></div>`; }
function matchTable(all,opt){
  opt=opt||{}; const u=S.ui, q=String(u.mq||'').trim(), MC=matchCols();
  const list0=all.filter(r=>!q||[r.school,clsName(r),prog(r.prog).name,instName(r.inst),orgOfRow(r),rgKey(r),...r.apps.map(a=>instName(a.tid))].join(' ').includes(q));
  /* 처음 열 때는 호서대 수업만(다른 대학 수업도 함께 있을 때). 「운영 대학」 머리글 필터에서 풀 수 있음 */
  if(!u.cfOrgMT&&!S.adminOrg&&cfGet('match').org===undefined&&all.some(r=>orgOfRow(r)!==MY_ORG)) cfGet('match').org=[orgShort(MY_ORG)];
  CF_REG.match={rows:list0,cols:MC,sort:(k,d)=>{ u.msort=k; u.mdir=d; }}; const list=cfApply('match',list0,MC);
  const nWait=cfOn('match','status')?0:cfApply('match',list0,MC,'status').filter(r=>r.status==='wait').length;
  const ms=u.msort||'no', md_=u.mdir==='desc'?-1:1, sIdx=new Map(S.rows.map((r,i)=>[r.id,i]));
  const K={no:r=>[srcIdx(r),rowNoN(r)],rg1:r=>[regionParts(r)[0],regionParts(r)[1]||'힣',r.school],rg2:r=>[regionParts(r)[1]||'힣',r.school],school:r=>[r.school,clsName(r)],org:r=>[tOrgIdx(orgOfRow(r)),r.school],prog:r=>[prog(r.prog).name,r.school],hrs:r=>[rowHrs(r),r.school],start:r=>[r.start||'',r.ts??9999,r.school],time:r=>[(r.days||[]).map(d=>(d+6)%7).join(''),r.ts??9999,r.school],apps:r=>[r.apps.length,r.school],inst:r=>[r.inst?instName(r.inst):'',r.school],status:r=>[ST_ORDER.indexOf(r.status),r.school]}[ms]||(r=>[r.school]);
  list.sort((a,b)=>{const x=K(a),y=K(b);for(let i=0;i<x.length;i++){const c=typeof x[i]==='number'?x[i]-y[i]:String(x[i]).localeCompare(String(y[i]),'ko');if(c)return i===0?c*md_:c;}return sIdx.get(a.id)-sIdx.get(b.id);});
  const th=(k,l,num,fk)=>`<th class="${cfOn('match',fk||k)?'cfth-on':''}${num?' num':''}" aria-sort="${ms===k?(md_<0?'descending':'ascending'):'none'}"><button class="thsort ${ms===k?'on':''}" data-act="msortk" data-v="${k}">${l} <span class="thsort-i">${(ms===k)?ico((md_<0)?'dn':'up'):ico('sort')}</span></button>${(c=>c?cfBtn('match',c):'')(MC.find(c=>c.k===(fk||k)))}</th>`;
  const orgF=all.some(r=>orgOfRow(r)!==MY_ORG)?MC.find(c=>c.k==='org'):null;
  const NO=new Map([...list].sort((a,b)=>srcIdx(a)-srcIdx(b)||rowNoN(a)-rowNoN(b)).map((r,i)=>[r.id,i+1]));
  const hrsSum=list.reduce((a,r)=>a+rowHrs(r),0), ix=asgIndex(), mv=u.mview==='teacher'?'teacher':'class';
  return `<div class="panel stack mtbl">
   <div class="row" style="gap:8px"><div class="seg2" role="tablist">${[['class','학급별 신청 · 배치'],['teacher','강사별 신청 현황']].map(([k,l])=>`<button class="${mv===k?'on':''}" data-act="mview" data-v="${k}" role="tab" aria-selected="${mv===k}">${l}</button>`).join('')}</div><span class="small muted"><span class="achip s-tent" style="cursor:default">${ico('check')} 가배치</span> <span class="achip s-fin" style="cursor:default">${ico('check')} 확정</span> <span class="achip s-other" style="cursor:default">다른 강사 배정됨</span> <span class="achip nf" style="cursor:default">점선 = 분야 외</span></span></div>
   <div class="btool"><input id="mq" class="fq" placeholder="학교 · 학급 · 프로그램 · 강사 · 지역 찾기…" value="${esc(u.mq||'')}" aria-label="학교 · 학급 · 프로그램 · 강사 · 지역 찾기">${mRndBar(all)}${nWait?`<button class="fchip" data-act="mshowwait" title="「상태」 칸 조건에 학교 확인 대기를 넣습니다">학교 확인 대기 ${nWait}학급 숨김 · 보기</button>`:''}${orgF?`<span class="btool-o">운영 대학 ${cfBtn('match',orgF)}</span>`:''}${fActive(list0.length-nWait,list.length,cfItems('match',MC),'mfclrall','학급')}<span class="btool-sum"><b>${list.length.toLocaleString()}</b>학급 · 합계 <b>${hrsSum.toLocaleString()}</b>차시</span></div>
   ${mv==='teacher'?matchByTeacher(list,ix):`   <div class="tw mcards"><table class="mt"><thead><tr>${th('no','순')}${th('school','학급')}${th('apps','신청 강사 (눌러서 가배치)')}${th('inst','주강사 · 보조')}${th('status','상태')}${th('prog','프로그램')}${th('time','요일 · 시간')}${th('start','기간')}${th('hrs','차시',1)}${th('rg1','지역',0,'rg2')}</tr></thead><tbody>
   ${(()=>{ const out=[], seen=new Set(); list.forEach(r=>{ if(seen.has(r.id)) return; const g=r.bundle?list.filter(x=>x.bundle&&x.bundle.id===r.bundle.id):[]; if(g.length>1){ g.forEach(x=>seen.add(x.id)); out.push({h:g}); g.forEach((x,i)=>out.push({r:x,b:i,bl:g.length})); out.push({e:1}); } else { seen.add(r.id); out.push({r}); } }); return out; })().map(o=>{
     if(o.e) return '<tr class="mt-bunend"><td colspan="10"></td></tr>';
     if(o.h){ const g=o.h, r0=g[0], insts=new Set(g.map(x=>x.inst||'')), all=S.instructors.filter(t=>g.every(x=>x.apps.some(a=>a.tid===t.id))).length, n=g.reduce((a,x)=>a+classDays(x).length,0), h=g.reduce((a,x)=>a+rowHrs(x),0);
       return `<tr class="mt-bun" data-act="mopen" data-id="${r0.id}"><td colspan="10"><div class="bun-h"><span class="bun-badge">한 강사 묶음 ${esc(r0.bundle.name||'')}</span><b>${esc(r0.school)} · ${g.length}학급</b><span class="small">${esc(r0.bundle.why||'')} · 전체 ${n}회 · ${h}차시 · 묶음 전체 신청 ${all}명</span><span class="bun-act">${insts.size>1?'<span class="chip bun bad">주강사 서로 다름</span>':r0.inst?`<span class="small">주강사 <b>${esc(instName(r0.inst))}</b></span>`:''}<button class="btn sm" data-act="mopen" data-id="${r0.id}">나란히 보기 ›</button></span></div></td></tr>`; }
     const r=o.r, g=gate(r), an=r.apps.map(a=>instName(a.tid));
     return `<tr class="click ${o.bl?'inbun':''} ${u.mDrawer===r.id?'on':''}" data-act="mopen" data-id="${r.id}">
      <td class="mono muted nowrap c-no" data-l="순">${NO.get(r.id)||''}</td><td><div class="c-sch">${esc(r.school)}${mine(r)?'':' '+tOrgTag(r)}</div><div class="small">${o.bl?`<span class="bcl bc${o.b%6}">${BL(o.b)}</span> `:''}${esc(clsName(r))} <span class="muted">· ${esc(rowGrade(r))} · ${esc(r.sc.count||r.expected)}명</span></div></td>
      <td data-l="신청 강사" class="c-apps">${(()=>{ const sb=sibApps(r), own=mAppsV(r).map(a=>a.tid).sort((a,b)=>(b===r.inst)-(a===r.inst)||(ix.clash(r,a)?1:0)-(ix.clash(r,b)?1:0));
        const SA=r.status==='final'?[]:schApps(r), so=S.ui.mSch===r.id, schH=SA.length?`<div class="cmpl"><button class="lnk ${so?'on':''}" data-act="msch" data-id="${r.id}">같은 학교 신청 ${SA.length}명 ${ico('chev',(so)?'up':'')}</button></div>${so?`<div class="achips">${SA.map(x=>`<span class="achip-g" title="${esc(schAppsTxt(x))}">${asgChip(r,x.tid,ix,esc(instName(x.tid)),'sch')}<span class="sch-of">${esc(schAppsTxt(x))}</span></span>`).join('')}</div>`:''}`:'';
        if(!own.length) return '<span class="muted">신청 없음</span>'+schH;
        const sr=sibRows(r).filter(x=>canAssign(x)&&x.status!=='final');
        /* 배치 확정된 학급: 배치된 강사만 보이고 나머지 신청자는 접어 둠(「외 N명」으로 펼치기) */
        const fold=r.status==='final'&&r.inst&&own.length>1, opn=!!(S.ui.mApps||{})[r.id], shown=fold&&!opn?own.filter(tid=>tid===r.inst):own, rest=own.length-shown.length;
        return `${own.length>=1?`<div class="cmpl">신청 ${own.length}명 · <button class="lnk ${S.ui.mCmp===r.id?'on':''}" data-act="mcmp" data-id="${r.id}">${S.ui.mCmp===r.id?'닫기':own.length===1?'정보 보기':'비교'}</button>${fold?` · <button class="lnk" data-act="mapps" data-id="${r.id}">${opn?'접기 '+ico('chev','up'):`외 ${rest}명 보기 ${ico('chev')}`}</button>`:''}</div>`:''}<div class="achips">${shown.map(tid=>`<span class="achip-g">${asgChip(r,tid,ix,esc(instName(tid))+(mRnd()==='all'&&mOld((r.apps||[]).find(a=>a.tid===tid)||{})?' <span class="asold">이전</span>':''))}${sr.map(x=>`<button class="amove ${x.inst===tid?'on':''}" data-act="qasg" data-id="${x.id}" data-t="${tid}" title="${x.inst===tid?`${esc(sibLetter(x))} 가배치 해제`:`같은 시간 분반 ${esc(sibLetter(x))}에 이 강사로 가배치`}">${x.inst===tid?ico('check'):ico('right')}${esc(sibLetter(x))}</button>`).join('')}</span>`).join('')}</div>${schH}`; })()}</td>
      <td class="nowrap" data-l="주강사">${r.inst?`${esc(instName(r.inst))}${r.status!=='final'?' <span class="chip warn">가배치</span>':''}`:r.wish&&r.status!=='final'?`<span class="muted small">${esc(orgShort(r.wish.by||orgOfRow(r)))} 희망: ${esc(r.wish.name||instName(r.wish.tid))}</span>`:'<span class="muted">미정</span>'}${asstCell(r)}</td>
      <td data-l="상태">${stPill(r.status)}${grChip(r)?`<div>${grChip(r)}</div>`:''}${r.status==='final'&&r.schPend?'<div class="small lv-warn">학교 미공개</div>':''}${!g&&r.status!=='wait'?'<div class="small lv-crit">조건 미충족</div>':''}${critLine(r,!g)}</td>
      <td class="c-prog" data-l="프로그램">${esc(prog(r.prog).name)}</td>
      <td class="nowrap" data-l="요일 · 시간">${daysTxt(r.days)}<div class="mono muted">${hm(r.ts)}~${hm(r.te)}</div></td>
      <td class="mono" data-l="기간" style="min-width:92px">${md(r.start)} ~ <span class="nowrap">${md(r.end)}</span></td>
      <td class="nowrap c-hrs" data-l="차시"><b class="hrs">${rowHrs(r)}차시</b><div class="mono muted small">${classDays(r).length}회 × ${r.perDay}</div></td>
      <td class="nowrap" data-l="지역">${(p=>p[1]?esc(p[0]+' '+p[1]):'<span class="lv-warn small">주소 확인</span>')(regionParts(r))}</td></tr>${S.ui.mCmp===r.id?mCmpRow(r):''}`; }).join('')||`<tr><td colspan="10" class="muted">${all.length?'조건에 맞는 학급이 없습니다.':'아직 학교 확인이 끝난 학급이 없습니다.'}</td></tr>`}
   </tbody></table></div>`}</div>`; }
/* 신청자 비교: 표 맨 아래가 아니라 그 학급 바로 밑 줄에 펼침 */
function mCmpRow(r){ const ids=mAppsV(r).map(a=>a.tid); if(r.inst&&!ids.includes(r.inst)) ids.push(r.inst); const h=tCompareHtml2(r, ids, 'main'); return h?`<tr class="cmprow"><td colspan="10" style="padding:6px 8px 12px;background:var(--sunk)">${h}</td></tr>`:''; }
function matchLayerHtml(){ const r=S.rows.find(x=>x.id===S.ui.mDrawer); if(!r) return '';
  return `<div class="ov" data-act="close"><div class="drawer mdrawer" role="dialog" aria-label="수업 정보 · 신청 강사"><div class="stack">
   <div class="row between"><span class="small muted">검토 · 매칭 · ${tOrgTag(r)}</span><button class="btn" data-act="close">닫기</button></div>
   ${matchDetail(r)}</div></div></div>`; }
/* 검토 · 매칭 단계 대시보드: 단계별 상태(할 일 있음·완료·대기)와 실행 버튼을 한눈에 */
