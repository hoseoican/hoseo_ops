/* ---------- 매칭 ---------- */
/* 분반(같은 학교·같은 프로그램·같은 시간에 함께 운영되는 A·B반): 한 반에 신청한 강사를 다른 반에도 배치할 수 있게 */
function sibRows(r){ if(!r||r.ts==null) return []; const d=new Set(classDays(r)); return S.rows.filter(x=>x.id!==r.id&&x.status!=='cancel'&&x.school===r.school&&(x.origProg||x.prog)===(r.origProg||r.prog)&&x.ts!=null&&x.ts<r.te&&r.ts<x.te&&classDays(x).some(y=>d.has(y))); }
let _clc=null, _clt=0; const classLettersC = () => { if(!_clc||Date.now()-_clt>500){ _clc=classLetters(); _clt=Date.now(); } return _clc; };
const sibLetter = x => { const L=classLettersC()[x.id]; return L?`${L}반`:clsName(x); };
function sibApps(r){ const m=new Map(); sibRows(r).forEach(x=>x.apps.forEach(a=>{ if(!r.apps.some(b=>b.tid===a.tid)&&!m.has(a.tid)) m.set(a.tid,x); })); return m; }
/* all: 이름으로 찾을 때(11.482) — 분야와 상관없이 강사 명단 전체를 후보로 */
function candidates(row,all){
  const SIB=sibApps(row);
  const req=row.sc.req;
  return S.instructors.filter(t=>all||tFits(t,row)||row.apps.some(a=>a.tid===t.id)||SIB.has(t.id)).map(t=>{
    const why=[]; let sc=0; const app=row.apps.find(a=>a.tid===t.id), inField=tFits(t,row);
    const sib=!app&&SIB.has(t.id)?SIB.get(t.id):null;
    if(app){ sc+=3; why.push(app.round?`${app.round} 신청`:'수업 신청함'); }
    if(sib){ sc+=2; why.push(`같은 시간 ${sibLetter(sib)} 신청 (분반 이동 가능)`); }
    if(row.wish&&row.wish.tid===t.id){ sc+=5; why.push(`${orgShort(row.wish.by||orgOfRow(row))} 희망`); }
    if((row.extPriv||[]).some(x=>(x.names||[]).includes(t.name))){ sc+=2; why.push('대학 메모에 이름 언급'); }
    if(inField){ sc+=1; why.push('분야 일치'); } else why.push('분야 다름');
    const atSchool=S.rows.some(x=>x!==row&&x.school===row.school&&x.inst===t.id);
    if(atSchool){ sc+=req.same?4:2; why.push(req.same?'동일 강사 요청 충족':'같은 학교 담당 중'); }
    if(t.region===row.region){ sc+=2; why.push(`${t.region} 지역`); }
    if(req.exp){ if(tExp(t)){ sc+=2; why.push('경력 강사'); } else { sc-=2; why.push('경력 요청 미충족'); } }
    if(tNewStudent(t)) why.push('신규 학생 강사');
    const subs=subCount(t.id); if(subs) why.push(`대체 강의 기록 ${subs}회`);
    const cxl=cancelCount(t.id); if(cxl) why.push(`배치 후 취소 ${cxl}회`);
    if(app){ if(app.noSub) why.push('휴강일 없음 확인'); else why.push('확인 문항 도입 전 신청'); if(app.tablet) why.push('태블릿 학교 제공 확인'); }
    const load=S.rows.filter(x=>x.inst===t.id&&x.status!=='cancel').reduce((a,x)=>a+classDays(x).length,0);
    sc-=load/20; const c=conflictsFor(t.id,row), hard=c.some(x=>x.hard), travel=!hard&&c.length>0;
    return {t,app,sib,score:Math.round(sc*10)/10,why,load,c,hard,travel};
  }).sort((a,b)=>(a.hard-b.hard)||(a.travel-b.travel)||(b.score-a.score));
}
/* ---------- 한 강사 묶음: 여러 학급을 한 강사가 모두 맡게 묶음 (r.bundle = {id,name,why,at,kind,cross})
   kind 없음 = 같은 학교(학교 요청) · kind 'kit' = 같은 프로그램(교구 공유, 다른 학교·다른 대학 가능)
   다른 대학 학급이 섞인 묶음(cross)은 총괄(호서대)이 만들고 배정: 그 학급은 hsPub(호서대가 강사 화면 공개·배정)로 바꿈 ---------- */
const bunRows = r => { if(!r||!r.bundle||!r.bundle.id) return [r]; const g=S.rows.filter(x=>x.bundle&&x.bundle.id===r.bundle.id&&x.status!=='cancel'); return g.length?g:[r]; };
const bunKit = r => !!(r&&r.bundle&&r.bundle.kind==='kit');
const bunWhy = r => (r.bundle&&r.bundle.why)||(bunKit(r)?'교구 수량 부족: 한 강사가 교구를 같이 씀':'학교 요청: 한 강사가 모두 진행');
const bunTag = r => { const g=bunRows(r); if(g.length<2) return ''; const k=bunKit(r), orgs=new Set(g.map(orgOfRow));
  return `<span class="chip bun${k?' kit':''}" title="${esc(bunWhy(r))}">${k?'교구 공유':'한 강사 묶음'}${r.bundle.name?' '+esc(r.bundle.name):''} · ${g.length}학급${orgs.size>1?` · ${orgs.size}개 대학`:''}</span>${hsOnly(r)?' <span class="chip warn" title="여러 대학 학급을 묶은 교차 묶음이라 총괄(호서대)이 배정합니다">호서대가 배정</span>':''}`; };
const bunEditOk = r => { const g=bunRows(r); return new Set(g.map(orgOfRow)).size<2||hsPubOk(); };
const bunBad = r => { const g=bunRows(r); return g.length>1&&new Set(g.map(x=>x.inst||'')).size>1; };
/* 묶음 학급에 같은 주강사를 맞춤 (배정·해제·변경 때) */
function bunSync(r){ const g=bunRows(r); if(g.length<2) return 0; let n=0; g.forEach(x=>{ if(x===r||x.inst===r.inst||!canAssign(x)) return; const prev=x.inst; x.inst=r.inst; if(x.asst&&x.asst===x.inst) x.asst=''; if(prev&&prev!==x.inst) reopenFinal(x); n++; }); return n; }
/* 묶음 때문에 총괄 공개로 바뀐 타대학 학급: 묶음에서 빠지면 강사가 정해지지 않은 경우 원래 대학으로 돌려줌 */
function bunUnpub(x){ if(x.hsPubBy!=='bundle') return; delete x.hsPubBy; if(x.inst||x.status==='final') return; delete x.hsPub; if(x.status==='recruit') x.status='fixed'; }
function bunOverlap(rs){ const out=[]; for(let i=0;i<rs.length;i++) for(let k=i+1;k<rs.length;k++){ const a=rs[i], b=rs[k]; if(a.ts==null||b.ts==null||!(a.ts<b.te&&b.ts<a.te)) continue; const db=new Set(classDays(b)), d=classDays(a).filter(x=>db.has(x)); if(d.length) out.push([a,b,d]); } return out; }
function bunNext(sch){ const used=new Set(S.rows.filter(x=>x.school===sch&&x.bundle).map(x=>x.bundle.name)); for(const c of 'ABCDEFGHIJ') if(!used.has(c)) return c; return String(used.size+1); }
function bunNextKit(){ const used=new Set(S.rows.filter(x=>bunKit(x)).map(x=>x.bundle.name)); for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') if(!used.has(c)) return c; return String(used.size+1); }
/* 교구 공유 묶음 후보: 같은 프로그램 · 운영 확정(강사 화면 공개 전·모집 중) · 강사 미정 · 묶음 없음. 다른 대학은 총괄만, 「다른 대학 포함」을 켰을 때 */
function bunKitCands(r){ const X=hsPubOk()&&S.ui.bunX, pool=X?S.rows.filter(x=>!x.ext&&inScope(x)&&rowBiz(x)===rowBiz(r)):matchRows();
  return pool.filter(x=>x===r||(x.prog===r.prog&&['fixed','recruit'].includes(x.status)&&!x.inst&&!x.bundle))
    .map(x=>{ if(x===r) return {x,st:'self'}; if(bunOverlap([r,x]).length) return {x,st:'clash'}; let gap=null; const db=new Set(classDays(x)); if(classDays(r).some(d=>db.has(d))&&r.ts!=null&&x.ts!=null) gap=Math.max(x.ts-r.te,r.ts-x.te); return {x,st:gap!=null&&gap<30?'tight':'ok',gap}; })
    .sort((a,b)=>(a.st==='self'?-1:b.st==='self'?1:0)||(a.st==='clash')-(b.st==='clash')||(orgOfRow(a.x)!==orgOfRow(r))-(orgOfRow(b.x)!==orgOfRow(r))||a.x.school.localeCompare(b.x.school,'ko')); }
/* 묶음 수업 나란히 보기 + 묶음 전체 수업일 달력 (학급별 색·글자로 구분) */
const BL = i => 'ABCDEFGH'[i]||String(i+1);
function bunCompareHtml(rs,forTeacher){
  const F=[['학급',(r,i)=>`<span class="bcl bc${i%6}">${BL(i)}</span> <b>${esc(clsName(r))}</b>`],['프로그램',r=>esc(prog(r.prog).name)],['대상 · 인원',r=>`${esc(rowGrade(r)||'-')} · ${esc(r.sc.count||r.expected||'-')}명${cntNote(r)}`],['기간',r=>`${md(r.start)}(${DOWS[dowOf(r.start)]}) ~ ${md(r.end)}(${DOWS[dowOf(r.end)]})`],['요일 · 시간',r=>`${daysTxt(r.days)} <span class="mono">${hm(r.ts)}~${hm(r.te)}</span>`],['수업 횟수',r=>`${classDays(r).length}회 · ${classDays(r).length*r.perDay}차시`],['교실',r=>esc(r.sc.room||r.room||'-')],['학교 요청',r=>{ const q=[...reqList(r),...tEtc(r)]; return q.length?q.map(esc).join(' · '):'<span class="muted">-</span>'; }]];
  if(!forTeacher) F.push(['신청 강사',r=>r.apps.length?r.apps.map(a=>esc(instName(a.tid))).join(', '):'<span class="muted">-</span>'],['주강사',r=>r.inst?`${esc(instName(r.inst))}${r.status!=='final'?' <span class="chip warn">가배치</span>':''}`:'<span class="muted">미정</span>']);
  return `<div class="tw"><table class="bcmp"><tbody>${F.map(([k,fn])=>`<tr><th scope="row">${k}</th>${rs.map((r,i)=>`<td>${fn(r,i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
function bunCalHtml(rs){
  const per=rs.map((r,i)=>({r,i,idx:new Map(classDays(r).map((d,k)=>[d,k+1])),off:new Set(r.sc.off||[]),sch:new Set(schedDays(r))}));
  const alld=per.flatMap(p=>[...p.sch]).sort(); if(!alld.length) return '<span class="muted small">수업일을 계산할 수 없습니다</span>';
  const lo=alld[0], hi=alld[alld.length-1], hol=new Set(S.holidays);
  const months=[]; for(let m=lo.slice(0,7); m<=hi.slice(0,7); ){ months.push(m); const [y,mo]=m.split('-').map(Number); m = mo===12?`${y+1}-01`:`${y}-${String(mo+1).padStart(2,'0')}`; }
  const lastDay=m=>{ const [y,mo]=m.split('-').map(Number); return new Date(Date.UTC(y,mo,0)).toISOString().slice(0,10); };
  const all=new Set(); per.forEach(p=>p.idx.forEach((_,d)=>all.add(d)));
  const body=months.map(m=>{ const first=lo>m+'-01'?lo:m+'-01', last=hi<lastDay(m)?hi:lastDay(m); let d=addDay(first,-((dowOf(first)+6)%7)); const cells=[];
    while(d<=last){ for(let k=0;k<5;k++){ const x=addDay(d,k), day=+x.slice(8,10);
        if(x<first||x>last){ cells.push('<span class="cd"></span>'); continue; }
        const hit=per.filter(p=>p.idx.has(x)), off=per.filter(p=>p.off.has(x)&&p.sch.has(x));
        if(!hit.length&&!off.length){ cells.push(`<span class="cd ${hol.has(x)?'hol':'no'}">${day}${hol.has(x)?'<small>휴일</small>':''}</span>`); continue; }
        cells.push(`<span class="cd bunc" title="${[...hit.map(p=>`${BL(p.i)} ${clsName(p.r)} ${p.idx.get(x)}회차`),...off.map(p=>`${BL(p.i)} 휴강`)].join(' / ')}">${day}<span class="bdots">${hit.map(p=>`<i class="bc${p.i%6}">${BL(p.i)}${p.idx.get(x)}</i>`).join('')}${off.map(p=>`<i class="bcoff">${BL(p.i)}휴</i>`).join('')}</span></span>`); }
      d=addDay(d,7); }
    return `<div class="cal-m"><div class="cal-mh">${+m.slice(5,7)}월</div><div class="cal-g">${['월','화','수','목','금'].map(w=>`<span class="cal-dw">${w}</span>`).join('')}${cells.join('')}</div></div>`; }).join('');
  return `<div class="cal bcal">${body}</div><div class="cal-lg small">${per.map(p=>`<span class="row" style="gap:4px;display:inline-flex;margin-right:10px"><i class="bcl bc${p.i%6}">${BL(p.i)}</i>${esc(clsName(p.r))} · ${daysTxt(p.r.days)} ${hm(p.r.ts)} · ${p.idx.size}회</span>`).join('')}<span class="muted">글자 옆 숫자 = 그 학급 회차 · 전체 수업일 ${all.size}일</span></div>`; }
function bundleBox(r,act){ act=act||'mopen';
  const g=bunRows(r);
  if(g.length>1){ const all=S.instructors.filter(t=>g.every(x=>x.apps.some(a=>a.tid===t.id)));
    return `<div class="conds bunbox"><div class="conds-h"><span>${bunKit(r)?'교구 공유':'한 강사 묶음'} ${esc(r.bundle.name||'')} · ${g.length}학급</span>${bunEditOk(r)?`<button class="btn sm" data-act="bundis" data-id="${r.id}">묶음 풀기</button>`:''}</div><div style="padding:8px 12px" class="stack small">
      <div class="muted">${bunKit(r)?'<b>교구 공유</b> · ':''}${esc(bunWhy(r))}${new Set(g.map(orgOfRow)).size>1?` · <b>${[...new Set(g.map(orgOfRow))].map(o=>esc(orgShort(o))).join(' · ')}</b> 학급 (총괄이 배정)`:''} · 강사 화면에서 <b>${g.length}개 수업을 한 번에 신청</b>하고, 주강사를 정하면 묶음 학급에 같은 강사가 배정됩니다.</div>
      ${bunCompareHtml(g,false)}
      <details class="bcal-d" data-uiopen="bcalOpen" ${S.ui.bcalOpen!==false?'open':''}><summary><b>묶음 전체 수업일 달력</b> <span class="muted">· 학급별 색으로 구분</span></summary><div style="margin-top:6px">${bunCalHtml(g)}</div></details>
      <div class="small muted">학급 제외</div>
      ${g.map(x=>`<div class="row between" style="gap:6px;flex-wrap:nowrap"><span>${x===r?'<b>':''}<button class="lnk" data-act="${act}" data-id="${x.id}">${esc(clsName(x))}</button> · ${esc(prog(x.prog).name)} · ${daysTxt(x.days)} ${hm(x.ts)}~${hm(x.te)} · ${classDays(x).length}회${x===r?'</b>':''} <span class="muted">${orgOfRow(x)!==orgOfRow(r)?esc(orgShort(orgOfRow(x)))+' · '+esc(shortSch(x.school))+' · ':x.school!==r.school?esc(shortSch(x.school))+' · ':''}주강사 ${x.inst?esc(instName(x.inst)):'미정'}</span></span>${bunEditOk(r)?`<button class="btn sm" data-act="bunrm" data-id="${x.id}">제외</button>`:''}</div>`).join('')}
      ${bunBad(r)?'<div class="lv-crit"><b>묶음 학급의 주강사가 서로 다릅니다.</b> 한 강사로 맞춰 주세요.</div>':''}
      <div>묶음 전체에 신청한 강사: ${all.length?all.map(t=>`<b>${esc(t.name)}</b>`).join(', '):'<span class="muted">아직 없음</span>'}</div></div></div>`; }
  if(['cancel','final'].includes(r.status)) return '';
  if(hsOnly(r)) return '';
  if(S.ui.bunEdit!==r.id) return `<div class="row" style="gap:6px"><button class="btn sm" data-act="bunopen" data-id="${r.id}" data-v="school">같은 학교 수업과 한 강사 묶음 생성…</button><button class="btn sm" data-act="bunopen" data-id="${r.id}" data-v="kit">같은 프로그램 수업과 묶기 (교구 공유)…</button></div>`;
  if(S.ui.bunMode==='kit'){ const C=bunKitCands(r), X=hsPubOk(), lab={self:'',ok:'<span class="lv-ok">가능</span>',tight:'',clash:'<span class="lv-crit">시간 겹침</span>'};
    return `<div class="conds bunbox"><div class="conds-h"><span>교구 공유 묶음 생성 · ${esc(prog(r.prog).name)}</span></div><div style="padding:8px 12px" class="stack small">
    <div class="muted">교구 수량이 모자라 한 강사가 여러 학교 수업의 교구를 같이 써야 할 때 묶습니다. 같은 프로그램 · 운영 확정 · 강사 미정 학급만 나옵니다. 묶으면 강사는 묶음 전체를 한 번에 신청하고 배치도 함께 됩니다.</div>
    ${X?`<label class="row" style="gap:6px"><input type="checkbox" data-act="bunx" ${S.ui.bunX?'checked':''}> 다른 대학 학급 포함 <span class="muted">(포함하면 그 학급은 총괄(호서대)이 강사 화면 공개와 배정을 맡습니다)</span></label>`:''}
    <div class="tw"><table class="noenh"><thead><tr><th style="width:28px"></th><th>학교 · 학급</th><th>일정</th><th>상태</th><th>판정</th></tr></thead><tbody>${C.map(({x,st,gap})=>`<tr class="${st==='clash'?'muted':''}"><td><input type="checkbox" data-bunpick="${x.id}" ${st==='self'?'checked disabled':st==='clash'?'disabled':''}></td><td>${X?tOrgTag(x)+' ':''}<b>${esc(shortSch(x.school))}</b> ${esc(clsName(x))}${st==='self'?' <span class="muted">(이 학급)</span>':''}</td><td class="nowrap">${daysTxt(x.days)} <span class="mono">${hm(x.ts)}~${hm(x.te)}</span><div class="muted">${md(x.start)}~${md(x.end)}</div></td><td class="nowrap">${x.status==='recruit'?'강사 모집 중':'공개 전'}</td><td class="nowrap">${st==='tight'?`<span class="lv-warn">간격 ${gap}분</span>`:lab[st]}</td></tr>`).join('')}</tbody></table></div>
    ${C.length<2?'<div class="muted">같은 프로그램으로 묶을 수 있는 학급이 없습니다.</div>':''}
    <div class="muted">간격 = 같은 날 두 수업 사이 시간. 30분보다 짧으면 학교 간 이동이 가능한지 확인해 주세요.</div>
    <div class="row" style="gap:8px"><label class="f">묶음 이름<input id="bun-name" value="${esc(bunNextKit())}" style="width:110px"></label><label class="f" style="flex:1 1 240px">이유 (강사에게도 보임)<input id="bun-why" value="교구 수량 부족: 한 강사가 교구를 같이 씀"></label></div>
    <div class="row"><button class="btn sm pri" data-act="bunsave" data-id="${r.id}">묶음 저장</button><button class="btn sm" data-act="buncancel">닫기</button></div></div></div>`; }
  const peers=matchRows().filter(x=>x.school===r.school&&x.status!=='cancel'&&x.status!=='final'&&(!x.bundle||x===r));
  return `<div class="conds bunbox"><div class="conds-h"><span>한 강사 묶음 생성 · ${esc(r.school)}</span></div><div style="padding:8px 12px" class="stack small">
    <div class="muted">학교가 여러 학급을 한 강사에게 맡겨 달라고 요청한 경우 묶어 두세요. 강사는 묶음 전체를 한 번에 신청하고, 배치도 함께 됩니다. 같은 날 시간이 겹치는 학급은 묶을 수 없습니다.</div>
    ${peers.map(x=>`<label class="row" style="gap:6px;flex-wrap:nowrap"><input type="checkbox" data-bunpick="${x.id}" ${x===r?'checked disabled':''}><span>${esc(clsName(x))} · ${esc(prog(x.prog).name)} · ${daysTxt(x.days)} ${hm(x.ts)}~${hm(x.te)} · ${md(x.start)}~${md(x.end)} <span class="muted">${x.inst?'주강사 '+esc(instName(x.inst)):''}</span></span></label>`).join('')}
    <div class="row" style="gap:8px"><label class="f">묶음 이름 (A, B…)<input id="bun-name" value="${esc(bunNext(r.school))}" style="width:110px"></label><label class="f" style="flex:1 1 240px">학교 요청 내용 (강사에게도 보임 · 강사 이름은 적지 마세요)<input id="bun-why" value="학교 요청: 한 강사가 모두 진행"></label></div>
    <div class="row"><button class="btn sm pri" data-act="bunsave" data-id="${r.id}">묶음 저장</button><button class="btn sm" data-act="buncancel">닫기</button></div></div></div>`; }
function autoAssign(silent){
  const todo=matchRows().filter(r=>['fixed','recruit'].includes(r.status)&&!r.inst&&canAssign(r))
    .map(r=>({r,n:candidates(r).filter(c=>!c.hard&&!c.travel).length})).sort((a,b)=>a.n-b.n);
  let ok=0, fail=0;
  for(const {r} of todo){
    if(r.inst) continue;
    const g=bunRows(r), had=g.find(x=>x.inst);
    if(had){ r.inst=had.inst; ok++; continue; }
    const cs=candidates(r).filter(c=>!c.hard&&!c.travel&&(g.length<2||g.every(x=>x===r||!candidates(x).find(y=>y.t.id===c.t.id&&(y.hard||y.travel)))));
    const pick = r.status==='recruit' ? cs.find(c=>c.app&&g.every(x=>x.apps.some(a=>a.tid===c.t.id))) : cs[0];
    if(pick){ r.inst=pick.t.id; ok++; bunSync(r); } else fail++;
  }
  if(!silent) toast(`${ok}건 배정${fail?`, ${fail}건은 조건에 맞는 강사(모집 중인 건은 신청자) 없음`:''}`);
}

