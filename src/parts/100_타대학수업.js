/* ---------- 타대학 수업 (강사 배치 공동 운영) ---------- */
/* 각 대학의 「운영 목록」 엑셀을 올려 강사 모집·배치에 함께 씀. 타대학 연구원은 희망 강사만 고르고(?u= 링크), 확정은 호서대가 함 */
const extRows = () => S.rows.filter(r=>r.ext&&!mine(r)&&inScope(r));
/* 앵커늘봄: 타대학(학교 확인을 거쳐 운영 확정된) 학급도 호서대가 강사 화면에 공개할 수 있음. 공개하면 r.hsPub → 검토·매칭에서 함께 관리 */
const hsPubOk = () => curBiz()==='anchor' && !S.adminOrg;
const otherFixRows = () => hsPubOk() ? S.rows.filter(r=>!mine(r)&&!r.ext&&!r.hsPub&&inScope(r)&&rowBiz(r)==='anchor'&&r.status==='fixed'&&!r.inst) : [];
const hsPubRows = () => hsPubOk() ? S.rows.filter(r=>!mine(r)&&!r.ext&&r.hsPub&&inScope(r)) : [];
const matchRows = () => [...myRows(),...extRows(),...hsPubRows()];
const tLive = () => S.rows.filter(r=>activeOrgs().includes(orgOfRow(r))||r.ext||r.hsPub);
const extOrgs = () => [...new Set(extRows().map(orgOfRow))].sort((a,b)=>ORGS.indexOf(a)-ORGS.indexOf(b));
const orgByName = v => { const s=String(v||'').replace(/\s/g,''); if(!s) return ''; return ORGS.find(o=>o!=='미지정'&&(o===s||o.startsWith(s)||s.startsWith(orgShort(o))||s.startsWith(o.replace('학교',''))))||''; };
function xIso(v){ if(v instanceof Date) return `${v.getFullYear()}-${String(v.getMonth()+1).padStart(2,'0')}-${String(v.getDate()).padStart(2,'0')}`; const s=String(v??'').trim(); const ym=s.match(/^(20\d\d)\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})/); if(ym) return `${ym[1]}-${String(+ym[2]).padStart(2,'0')}-${String(+ym[3]).padStart(2,'0')}`; const m=s.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/)||s.match(/^(\d{1,2})[.\/](\d{1,2})$/); if(m){ const mo=+m[1], y=mo>=9?WIN.from.slice(0,4):WIN.to.slice(0,4); return `${y}-${String(mo).padStart(2,'0')}-${String(+m[2]).padStart(2,'0')}`; } return toIso(v); }
function xMin(v){ if(v instanceof Date) return v.getHours()*60+v.getMinutes(); if(typeof v==='number') return v<1?Math.round(v*1440):null; const s=String(v??'').trim(); const m=s.match(/(오후|PM|pm)?\s*(\d{1,2})\s*[:시]\s*(\d{2})?/); if(!m) return null; let h=+m[2]; if(m[1]&&h<12) h+=12; return h*60+(+m[3]||0); }
function extParse(buf,file){
  const wb=XLSX.read(buf,{type:'array',cellDates:true}), out=[], skipped=[];
  wb.SheetNames.forEach(sn=>{ const A=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true,defval:''}); let hr=-1;
    for(let i=0;i<Math.min(8,A.length);i++) if(A[i].some(c=>hKey(c)==='학교명')){ hr=i; break; }
    if(hr<0) return; const H=A[hr].map(hKey), col=(...ks)=>{ for(const k of ks){ const i=H.indexOf(hKey(k)); if(i>=0) return i; } return -1; };
    const C={memo:col('통화메모','비고'),org:col('운영기관'),sch:col('학교명'),reg:col('지역2'),room:col('교실명/위치','교실명'),prog:col('프로그램명'),field:col('분야'),per:col('일별차시'),grade:col('학년'),exp:col('예상인원'),cnt:col('확정인원'),s:col('시작일'),e:col('종료일'),d:col('요일'),ts:col('시작시간'),te:col('종료시간'),inst:col('강사명'),ip:col('연락처'),addr:col('학교주소')};
    const dayCols=H.map((h,i)=>/^수업일\d+$/.test(h)?i:-1).filter(i=>i>=0), sheetOrg=orgByName(sn);
    A.slice(hr+1).forEach((row,k)=>{ const g=i=>i<0?'':row[i]; const sch=String(g(C.sch)).trim(), pn=String(g(C.prog)).split('\n').pop().replace(/^-+>/,'').trim();
      if(!sch||!pn) return; const org=orgByName(g(C.org))||sheetOrg;
      if(!org){ skipped.push(`${sn} ${k+1}행: 운영기관을 알 수 없음`); return; } if(org===MY_ORG) return;
      const daysList=[...new Set(dayCols.map(i=>xIso(row[i])).filter(Boolean))].sort();
      out.push({org,sheet:sn,school:fullSchool(sch),region:String(g(C.reg)).replace(/시$/,'').trim(),room:String(g(C.room)).trim(),prog:pn,field:String(g(C.field)).trim(),perDay:+g(C.per)||0,grade:String(g(C.grade)).trim(),
        expected:+g(C.exp)||0,count:g(C.cnt)===''||g(C.cnt)==null?'':String(g(C.cnt)),start:xIso(g(C.s))||daysList[0]||'',end:xIso(g(C.e))||daysList[daysList.length-1]||'',days:parseDays(g(C.d)),ts:xMin(g(C.ts)),te:xMin(g(C.te)),
        daysList,memo:String(g(C.memo)||'').trim(),inst:String(g(C.inst)).trim().replace(/^-$/,''),instPhone:digits(g(C.ip)),addr:String(g(C.addr)).trim()}); }); });
  out.forEach(x=>{ if(!x.days.length&&x.daysList.length) x.days=[...new Set(x.daysList.map(dowOf))].sort(); });
  return {file,rows:out,skipped};
}
function extPlan(P){
  const used=new Set();
  return P.rows.map(x=>{ const p=progOf(x.prog), key=p?p.key:nk(x.prog);
    const cand=S.rows.filter(r=>!used.has(r.id)&&r.school===x.school&&(r.origProg===key||r.prog===key)&&orgOfRow(r)===x.org&&r.status!=='cancel');
    const m=cand.find(r=>r.extKey&&r.extKey===extKeyOf(x))||cand.find(r=>r.start===x.start&&r.ts===x.ts)||cand.find(r=>r.start===x.start)||cand[0]||null;
    if(m) used.add(m.id); return {x,m,newProg:!p}; });
}
/* 대학 메모(통화메모) 분류: 강사 배치에 참고할 내용은 강사에게, 특정 강사 실명·내부 연락 기록은 운영기관만 */
const MEMO_GENERIC=/^(강사|선생|담당|담당자|선생|학부모|교장|교감|부장|학생|강사|프로그램|수업|학급|교실|경력|보조|전문|신규|기존|동일|같은|여자|여성|남자|남성|원어민|외부|담당|배정|희망|우수|베테랑|젊은|대학생|대학원생|학부생|다른|해당|특정|주|좋은|친절한)$/;
const MEMO_TEACH=/학생|특수|다문화|장애|ADHD|경력|강사|교실|준비|태블릿|노트북|주차|학년|인원|수업|휴강|미운영|준비물|교구|공간|책상|안전|알레르기|강당|체육관|여자|남자|여성|남성|저학년|고학년|활동/;
function memoNames(text){ const t=String(text||''), out=new Set();
  S.instructors.forEach(y=>{ const n=String(y.name||'').trim(); if(n.length>=2&&new RegExp('(^|[\\s(,·/])'+n+'(?=$|[\\s),.·/]|강사|선생|쌤|샘|님)').test(t)) out.add(n); });
  (t.match(/[가-힣]{2,4}(?=\s*(?:강사|선생님|선생|쌤|샘|님|씨)|\s*(?:으로|로)?\s*(?:지정|배정))/g)||[]).forEach(w=>{ w=w.replace(/(.{2,})(으|님)$/,'$1'); if(!MEMO_GENERIC.test(w)&&!/[은는한된인의이가을를로]$/.test(w)) out.add(w); });
  return [...out]; }
function splitMemo(memo){ const pub=[], priv=[];
  String(memo||'').split(/\n|\/(?!\d)|(?<!\d)\/|;|(?<=[.!?])\s+/).map(x=>x.trim().replace(/^[-·*\s]+/,'')).filter(x=>x.length>1).forEach(c=>{
    const names=memoNames(c); if(names.length) priv.push({text:c,why:'강사 실명',names}); else if(MEMO_TEACH.test(c)&&!/보조\s*강사/.test(c)) pub.push(c); else priv.push({text:c,why:'내부 메모'}); });
  return {pub,priv}; }
const extKeyOf = x => [x.org,x.school,nk(x.prog),x.start,x.ts,x.room].join('|');
function extApply(P){
  const plan=extPlan(P), at=now(); let up=0, add=0, wish=0;
  plan.forEach(({x,m})=>{ let p=progOf(x.prog);
    if(!p){ p={key:nk(x.prog),name:x.prog,field:x.field,org:x.org,aliases:[],conds:[]}; S.programs.push(p); } else if(p.org==='미지정') p.org=x.org;
    const sched={start:x.start,end:x.end,days:x.days,ts:x.ts,te:x.te,daysList:x.daysList.length?x.daysList:null};
    let r=m;
    if(r){ Object.assign(r,sched); up++; }
    else { r={...blankRow(),id:'x'+Date.now().toString(36)+(add++),no:'',region:x.region,school:x.school,srcSchool:x.school,origProg:p.key,prog:p.key,changeReason:'',grade:x.grade,...sched,total:0,expected:x.expected,room:x.room,note:'',src:{school:x.school,prog:x.prog},fix:[],status:'fixed',perDay:1}; S.rows.push(r); }
    r.ext=true; r.extOrg=x.org; r.extKey=extKeyOf(x); r.extAt=at; r.extFile=P.file;
    if(x.room){ r.room=x.room; r.sc.room=x.room; } if(x.grade) r.grade=x.grade; if(x.expected) r.expected=x.expected; if(x.count!=='') r.sc.count=x.count; if(x.region) r.region=x.region;
    const n=classDays(r).length, mins=r.ts!=null&&r.te!=null?r.te-r.ts:0; r.perDay=x.perDay||Math.max(1,Math.floor(mins/40)||1);
    if(['wait','blocked','confirmed','proposed','change'].includes(r.status)){ r.status='fixed'; r.reviewedAt=at; r.reopen=null; }
    if(x.addr&&!S.addr[r.school]) S.addr[r.school]=x.addr;
    if(r.extNoteEdited&&String(x.memo||'')===String(r.extMemoRaw||'')){ }
    else if(x.memo){ delete r.extNoteEdited; const sp=splitMemo(x.memo); r.extNote=sp.pub.join(' / '); r.extPriv=sp.priv; r.extMemoRaw=x.memo; const tg=noteTags(r.extNote).map(z=>z.k); if(tg.includes('exp')) r.sc.req.exp=true; if(tg.includes('same')) r.sc.req.same=true; }
    else { delete r.extNoteEdited; r.extNote=''; r.extPriv=[]; }
    if(x.inst){ const t=S.instructors.find(y=>y.name===x.inst&&(!x.instPhone||digits(y.phone)===x.instPhone))||S.instructors.find(y=>y.name===x.inst); if(t){ r.wish={tid:t.id,name:t.name,at,by:x.org,src:'엑셀'}; wish++; } }
  });
  relabel(S.rows); return {up,add:plan.filter(p=>!p.m).length,wish};
}
/* 타대학 희망 강사 화면 데이터 (앱스 스크립트에서는 서버 univLoad가 같은 모양으로 보냄) */
/* 타대학 화면 겹침 확인(서버 univClashMap_와 같은 기준): 같은 날·같은 시간 다른 수업의 배치 확정·가배치·희망·신청 */
function uClash(r,tid){ const out={fin:[],tent:[],wish:[],app:0}, mine=new Set(classDays(r)), bid=r.bundle&&r.bundle.id;
  S.rows.forEach(x=>{ if(x.id===r.id||x.status==='cancel'||x.ts==null||(bid&&x.bundle&&x.bundle.id===bid)||!(x.ts<r.te&&r.ts<x.te)) return;
    const k=x.inst===tid?(x.status==='final'?'fin':'tent'):(x.wish&&x.wish.tid===tid&&x.status!=='final')?'wish':x.apps.some(a=>a.tid===tid)?'app':''; if(!k) return;
    if(!classDays(x).some(d=>mine.has(d))) return;
    if(k==='app'){ out.app++; return; } out[k].push(`${shortSch(x.school)} ${daysTxt(x.days)} ${hm(x.ts)}${x.ext?` (${orgShort(orgOfRow(x))})`:''}`); });
  return out; }
function uClashHtml(c){ if(!c) return '<span class="muted">-</span>'; const L=[];
  if(c.fin.length) L.push(`<div class="lv-crit"><b>확정 수업과 겹침</b> · ${c.fin.map(esc).join(', ')}</div>`);
  if(c.tent.length||c.wish.length) L.push(`<div class="lv-warn"><b>가배치·희망 겹침</b> · ${[...c.tent,...c.wish].map(esc).join(', ')}</div>`);
  if(c.app) L.push(`<div class="muted">같은 시간 다른 수업에도 신청 ${c.app}건</div>`);
  return L.join('')||'<span class="lv-ok">겹침 없음</span>'; }
function univData(org){
  const rs=extRows().filter(r=>orgOfRow(r)===org&&['fixed','recruit','final'].includes(r.status)).sort((a,b)=>a.school.localeCompare(b.school,'ko')||String(a.start).localeCompare(String(b.start)));
  return {org, season:season().name, ops:S.ops, rows:rs.map(r=>{ const p=prog(r.prog);
    return {id:r.id,school:r.school,room:r.sc.room||r.room,grade:rowGrade(r),count:r.sc.count||r.expected,prog:p.name,field:p.field||'',start:r.start,end:r.end,days:r.days,ts:r.ts,te:r.te,n:classDays(r).length,perDay:r.perDay,status:r.status,
      sibs:sibRows(r).filter(x=>x.ext&&x.extOrg===r.extOrg&&!['final','cancel'].includes(x.status)).map(x=>({id:x.id,label:clsName(x),wish:x.wish&&x.wish.tid||''})),
      apps:r.apps.map(a=>{ const t=S.instructors.find(y=>y.id===a.tid)||{}; return {tid:a.tid,clash:uClash(r,a.tid),name:t.name||'',kind:tKind(t),years:t.years,region:t.region||'',inField:tFits(t,r),note:a.note||''}; }),
      wish:r.wish||null, finalName:r.status==='final'&&r.inst?instName(r.inst):'', finalPhone:r.status==='final'&&r.inst?((S.instructors.find(y=>y.id===r.inst)||{}).phone||''):'', finalEmail:r.status==='final'&&r.inst?((S.instructors.find(y=>y.id===r.inst)||{}).email||''):''}; })};
}
const univView = () => S.univ || univData(S.ui.univOrg||extOrgs()[0]||'');
function viewUniv(){
  const U=univView(), rs=U.rows||[], u=S.ui;
  const head=`<div class="titled"><span class="emb" role="img" aria-label="호서대학교"></span><div><h2>${esc(U.org||'타대학')} 희망 강사 선택</h2><div class="muted small">${esc(U.season||'')} 충남 1권역 앵커늘봄 · 강사 배치 공동 운영</div></div></div>`;
  if(!U.org) return `<div class="stack">${head}<div class="panel muted">아직 올라온 타대학 수업이 없습니다.</div></div>`;
  const F=[['','전체',()=>true],['todo','희망 미선택',r=>r.status==='recruit'&&!r.wish&&r.apps.length],['none','신청 없음',r=>r.status==='recruit'&&!r.apps.length],['wish','희망 선택함',r=>r.status!=='final'&&r.wish],['final','배치 확정',r=>r.status==='final']];
  const uf=u.uf||'', fn=(F.find(x=>x[0]===uf)||F[0])[2], q=String(u.uq||'').trim();
  const list=rs.filter(fn).filter(r=>!q||[r.school,r.room,r.prog,...r.apps.map(a=>a.name)].join(' ').includes(q));
  const groups=new Map(); list.forEach(r=>{ if(!groups.has(r.school)) groups.set(r.school,[]); groups.get(r.school).push(r); });
  const tip=a=>[a.kind,a.years!==''&&a.years!=null?`경력 ${a.years}년`:'',a.region,a.inField?'분야 일치':'분야 외',a.note?`메모: ${a.note}`:''].filter(Boolean).join(' · ');
  const chip=(r,a)=>{ const on=r.wish&&r.wish.tid===a.tid, c=a.clash||{fin:[],tent:[],wish:[]}, fin=c.fin.length, warn=c.tent.length||c.wish.length;
    const t=`${tip(a)}${fin?`\n확정 수업과 겹침: ${c.fin.join(', ')}`:''}${warn?`\n가배치·희망 겹침: ${[...c.tent,...c.wish].join(', ')}`:''}${c.app?`\n같은 시간 다른 수업에도 신청 ${c.app}건`:''}\n${on?'누르면 희망 해제':fin?'선택할 수 없습니다':'누르면 희망 강사로 선택'}`;
    const mv=(r.sibs||[]).map(x=>{ const here=x.wish===a.tid; return `<button class="amove ${here?'on':''}" data-act="uwish" data-id="${x.id}" data-t="${here?'':a.tid}" ${fin&&!here?'disabled':''} title="${here?`${esc(x.label)} 희망 해제`:`같은 시간 분반 ${esc(x.label)}에 이 강사로 희망 선택`}">${here?ico('check'):ico('right')}${esc(x.label)}</button>`; }).join('');
    return `<span class="achip-g"><button class="achip ${on?'s-tent':''} ${fin?'c-fin':warn?'c-tent':''} ${a.inField?'':'nf'}" data-act="uwish" data-id="${r.id}" data-t="${on?'':a.tid}" ${fin&&!on?'disabled':''} title="${esc(t)}">${on?ico('check')+' ':''}${esc(a.name)}${fin?'<i>확정 겹침</i>':warn?'<i>겹침</i>':''}</button>${mv}</span>`; };
  const detail=r=>{ const info=`<div class="udet-info"><b>${esc(r.school)} ${esc(r.room||'')}</b> · ${esc(rowGrade(r)||'')} ${esc(r.count||'')}명 · ${esc(r.prog)}${r.field?` (${esc(r.field)})`:''} · ${md(r.start)}~${md(r.end)} ${daysTxt(r.days)} ${hm(r.ts)}~${hm(r.te)} · ${r.n}회</div>`;
    const body=r.status==='final'?`<div class="small">배치 확정: <b>${esc(r.finalName||'')}</b></div>`:!r.apps.length?'<div class="small muted">아직 이 학급에 신청한 강사가 없습니다.</div>':`<div class="tw"><table><thead><tr><th>신청 강사 <span class="muted" style="font-weight:400">(눌러서 희망 선택)</span></th><th>유형 · 경력</th><th>지역</th><th>분야</th><th>다른 수업과 겹침</th><th>신청 메모</th></tr></thead><tbody>${r.apps.map(a=>`<tr class="${r.wish&&r.wish.tid===a.tid?'uwish-on':''}"><td class="nowrap">${chip(r,a)}</td><td class="small nowrap">${esc([a.kind,a.years!==''&&a.years!=null?`경력 ${a.years}년`:''].filter(Boolean).join(' · ')||'-')}</td><td class="small nowrap">${esc(a.region||'-')}</td><td class="small">${a.inField?'분야 일치':'<span class="muted">분야 외</span>'}</td><td class="small uclash">${uClashHtml(a.clash)}</td><td class="small">${esc(a.note||'')}</td></tr>`).join('')}</tbody></table></div>`;
    return `<tr class="udet"><td colspan="5">${info}${body}</td></tr>`; };
  const row=r=>{ const st=r.status==='final'?`<span class="pill st-final">배치 확정</span><div class="small"><b>${esc(r.finalName)}</b></div>`:r.status==='fixed'?'<span class="small muted">모집 전</span>':r.wish?`<span class="chip warn">희망 ${esc(r.wish.name||'')}</span>`:r.apps.length?'<span class="small lv-warn">희망 미선택</span>':'<span class="small muted">신청 없음</span>';
    const open=u.uExp===r.id;
    const tg=`data-act="uexp" data-id="${r.id}" title="${open?'눌러서 접기':'눌러서 신청 강사 정보 보기'}"`;
    return `<tr class="ucls ${open?'open':''} ${r.wish&&r.status!=='final'?'u-wished':''}"><td class="ucls-n" ${tg}><span class="ucls-ar">${ico((open)?'chev':'chevr')}</span><b>${esc(r.room||'-')}</b><div class="small muted">${esc(rowGrade(r)||'')} · ${esc(r.count||'')}명</div></td><td class="c-prog" ${tg}>${esc(r.prog)}<div class="small muted">${esc(r.field||'')}</div></td>
     <td class="nowrap small" ${tg}>${md(r.start)}~${md(r.end)}<div>${daysTxt(r.days)} <span class="mono">${hm(r.ts)}~${hm(r.te)}</span> · ${r.n}회</div></td>
     <td class="c-apps">${r.status==='final'?'<span class="muted small">-</span>':r.status==='fixed'?'<span class="muted small">강사 모집 전</span>':r.apps.length?`<div class="achips">${r.apps.map(a=>chip(r,a)).join('')}</div>`:'<span class="muted small">신청 없음</span>'}</td>
     <td class="nowrap">${st}</td></tr>${open?detail(r):''}`; };
  const bad=rs.filter(r=>r.status!=='final'&&r.wish&&r.wish.tid).map(r=>({r,a:(r.apps||[]).find(a=>a.tid===r.wish.tid)})).filter(x=>x.a&&x.a.clash&&(x.a.clash.fin.length||x.a.clash.tent.length||x.a.clash.wish.length));
  return `<div class="stack" style="max-width:1200px">${head}
   <div class="hintbar">${ico('info')} 강사 이름을 누르면 <b>희망 강사로 바로 저장</b>되고, 다시 누르면 해제됩니다. 같은 시간에 함께 운영되는 다른 반이 있으면 이름 옆 <b>「→반 이름」</b>을 눌러 그 반으로 배치할 수 있습니다. <b>학급 정보(교실·프로그램·기간)를 누르면</b> 신청 강사의 유형·경력·지역·메모가 펼쳐집니다. <b>겹침</b> 표시는 같은 시간 다른 수업(타대학 포함)에 가배치·희망된 강사, <b>확정 겹침</b>은 이미 배치 확정되어 고를 수 없는 강사입니다. 호서대학교(주관대학)가 검토한 뒤 배치를 확정합니다.</div>
   ${bad.length?`<div class="notice bad small stack" style="gap:4px"><b>희망 강사 중 다른 수업과 일정이 겹치는 경우 ${bad.length}건</b>${bad.map(x=>`<div>· <b>${esc(x.a.name)}</b> — ${esc(x.r.school)} ${esc(x.r.room||'')} ${daysTxt(x.r.days)} ${hm(x.r.ts)} ↔ ${[...x.a.clash.fin.map(v=>'확정: '+v),...x.a.clash.tent.map(v=>'가배치: '+v),...x.a.clash.wish.map(v=>'희망: '+v)].map(esc).join(', ')}</div>`).join('')}</div>`:''}
   <div class="panel stack" style="gap:8px">
    <div class="row" style="gap:8px;flex-wrap:wrap"><div class="fchips">${F.map(([k,l,f])=>`<button class="fchip ${uf===k?'on':''}" data-act="uf" data-v="${k}">${l} <em>${rs.filter(f).length}</em></button>`).join('')}</div><input id="uq" placeholder="학교·교실·프로그램·강사 검색" value="${esc(u.uq||'')}" style="flex:1 1 200px;margin-left:auto" aria-label="검색"></div>
    <div class="tw"><table class="mt ut"><thead><tr><th>학급</th><th>프로그램</th><th>기간 · 요일 · 시간</th><th>신청 강사 <span class="muted small" style="font-weight:400">(눌러서 희망 선택)</span></th><th>상태</th></tr></thead><tbody>
    </tbody>${[...groups].map(([sch,l],i)=>`<tbody class="ut-g">${i?'<tr class="ut-gap"><td colspan="5"></td></tr>':''}<tr class="ut-sch"><td colspan="5"><span class="ut-sch-n">${esc(sch)}</span><span class="ut-sch-m">수업 ${l.length}개 · 희망 ${l.filter(r=>r.wish&&r.status!=='final').length} · 확정 ${l.filter(r=>r.status==='final').length}</span></td></tr>${l.map(row).join('')}</tbody>`).join('')||'<tbody><tr><td colspan="5" class="muted">조건에 맞는 수업이 없습니다.</td></tr></tbody>'}
    </table></div></div>
   <div class="row"><button class="btn" data-act="ures">배치 결과 엑셀 다운로드</button></div>
   <div class="small muted">문의: 호서대학교 ${esc((U.ops||{}).name||'')} ${esc((U.ops||{}).phone||'')} ${esc((U.ops||{}).email||'')}</div></div>`;
}
/* 프로토타입: 희망 강사 저장 (앱스 스크립트에서는 App.html이 서버 univWish로 바꿈) */
function univWishLocal(id,tid){ const r=S.rows.find(x=>x.id===id); if(!r) return; if(!tid){ r.wish=null; toast('희망 강사 선택을 해제했습니다'); } else { r.wish={tid,name:instName(tid),at:now(),by:orgOfRow(r)}; toast(`${instName(tid)} 강사를 희망 강사로 골랐습니다`); } render(); }
/* 기준정보: 타대학 수업 올리기 · 대학별 현황 · 희망 강사 선택 링크 */
function extMemoBox(r){ if(!r.ext) return '';
  const ed=S.ui.exnEdit===r.id, priv=r.extPriv||[], pub=String(r.extNote||'').split(/\s*\/\s*(?!\d)/).filter(Boolean);
  const vis=ed?`<div class="stack" style="gap:6px"><label class="f"><span><span class="chip">강사에게 보임</span> 강사 화면 「학교 요청사항」에 이 내용이 그대로 보입니다</span><textarea id="exn-${r.id}" rows="4" placeholder="예: 특수학생 1명 포함 / 교실이 좁아 이동식 책상 사용">${esc(pub.join('\n'))}</textarea></label>
      <div class="small muted">한 줄에 한 가지씩 적어 주세요. <b>강사 이름은 적을 수 없습니다</b>(이름이 보이면 저장되지 않습니다). 모두 지우면 강사에게 아무것도 보이지 않습니다.</div>
      <div class="row"><button class="btn sm pri" data-act="exnsave" data-id="${r.id}">저장</button><button class="btn sm" data-act="exncancel" data-id="${r.id}">취소</button></div></div>`
    :`<div class="row between" style="align-items:flex-start;gap:8px;flex-wrap:nowrap"><div style="min-width:0"><span class="chip">강사에게 보임</span>${r.extNoteEdited?` <span class="muted small">${esc(r.extNoteEdited.by||'운영기관')} 수정 ${esc(r.extNoteEdited.at||'')}</span>`:''}${pub.length?`<ul class="exn-list">${pub.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:' <span class="muted">없음</span>'}</div><button class="btn sm" style="flex:none;white-space:nowrap" data-act="exnedit" data-id="${r.id}">수정</button></div>`;
  if(!ed&&!pub.length&&!priv.length&&!r.extMemoRaw) return `<div class="conds"><div class="conds-h"><span>${esc(orgShort(orgOfRow(r)))} 통화 메모</span></div><div style="padding:8px 12px" class="stack small">${vis}</div></div>`;
  return `<div class="conds"><div class="conds-h"><span>${esc(orgShort(orgOfRow(r)))} 통화 메모</span></div><div style="padding:8px 12px" class="stack small">
   ${vis}
   ${priv.map((x,i)=>`<div class="row between" style="align-items:flex-start;gap:8px;flex-wrap:nowrap"><div style="min-width:0"><span class="chip x">운영기관만</span> ${esc(x.text)} <span class="muted">(${esc(x.why)}${x.names&&x.names.length?': '+x.names.map(esc).join(', '):''})</span></div>${x.names&&x.names.length?'':`<button class="btn sm" data-act="exnpub" data-id="${r.id}" data-i="${i}" style="flex:none;white-space:nowrap" title="이 줄을 강사에게도 보이게 옮깁니다">강사에게도 보이기</button>`}</div>`).join('')}
   ${r.extMemoRaw?`<details><summary class="muted">엑셀 원래 메모 보기</summary><div style="white-space:pre-wrap;margin-top:4px">${esc(r.extMemoRaw)}</div></details>`:''}
  </div></div>`; }
/* 운영기관이 고친 「강사에게 보임」 내용 저장: 강사 이름이 보이면 저장하지 않음 */
function exnSet(r,lines){ lines=lines.map(x=>String(x).trim()).filter(Boolean);
  const nm=[...new Set(lines.flatMap(memoNames))]; if(nm.length){ toast(`강사 이름(${nm.join(', ')})이 들어 있어 저장하지 않았습니다. 이름은 「운영기관만」에 두세요.`); return false; }
  r.extNote=lines.join(' / '); r.extNoteEdited={at:now(),by:'운영기관'};
  const tg=noteTags(r.extNote).map(z=>z.k); if(tg.includes('exp')) r.sc.req.exp=true; if(tg.includes('same')) r.sc.req.same=true; return true; }
function extPanel(){
  const P=S.ui.extPending, orgs=extOrgs();
  const pv=P?(()=>{ const plan=extPlan(P), by={}; plan.forEach(({x,m,newProg})=>{ const o=by[x.org]=by[x.org]||{n:0,m:0,a:0,np:new Set(),w:0}; o.n++; m?o.m++:o.a++; if(newProg) o.np.add(x.prog); if(x.inst) o.w++; });
    return `<div class="notice stack" style="gap:8px"><b>${esc(P.file)}에서 타대학 학급 ${P.rows.length}개를 읽었습니다.</b>
     <div class="tw"><table><thead><tr><th>대학</th><th>읽은 학급</th><th>기존 학급과 연결</th><th>새로 추가</th><th>강사명 기재(희망 강사)</th><th>새 프로그램</th></tr></thead><tbody>${Object.entries(by).map(([o,v])=>`<tr><td><b>${esc(orgShort(o))}</b></td><td class="mono">${v.n}</td><td class="mono">${v.m}</td><td class="mono">${v.a}</td><td class="mono">${v.w}</td><td class="small">${[...v.np].map(esc).join(', ')||'-'}</td></tr>`).join('')}</tbody></table></div>
     ${P.skipped.length?`<div class="small lv-warn">건너뜀 ${P.skipped.length}건: ${P.skipped.slice(0,5).map(esc).join(' / ')}${P.skipped.length>5?' …':''}</div>`:''}
     <div class="small muted">반영하면 「운영 확정」으로 들어옵니다 ${qt(['「검토 · 매칭」에서 호서대 학급과 함께 공개·배치','이미 모집·배치 중인 학급은 일정만 갱신'])}</div>
     <div class="row"><button class="btn pri" data-act="extok">반영하기</button><button class="btn" data-act="extno">취소</button></div></div>`; })():'';
  const L=org=>(S.univLinks||[]).find(x=>x.org===org)||null;
  return `<div class="panel stack"><div class="row" style="gap:6px;align-items:center"><h3><span class="stepno">2+</span>타대학 공동 운영 수업</h3>${qt(['각 대학 「운영현황」 엑셀을 그대로 업로드','대학별 시트 또는 「운영기관」 열로 대학 구분, 호서대 시트는 건너뜀','타대학 연구원은 「희망 강사 선택 링크」에서 희망 강사만 고름','확정은 호서대가 함'])}</div>
   <div class="row"><label class="btn" for="extup">타대학 운영현황 업로드</label><input id="extup" type="file" accept=".xlsx,.xls" hidden></div>
   ${pv}
   ${orgs.length?`<div class="tw"><table><thead><tr><th>대학</th><th>학급</th><th>공개 전</th><th>모집 중</th><th>희망 선택</th><th>배치 확정</th><th>희망 강사 선택 링크</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>${orgs.map(o=>{ const rs=extRows().filter(r=>orgOfRow(r)===o), c=s=>rs.filter(r=>r.status===s).length, l=L(o);
     return `<tr><td>${uTag(o)}</td><td class="mono">${rs.length}</td><td class="mono">${c('fixed')}</td><td class="mono">${c('recruit')}</td><td class="mono">${rs.filter(r=>r.wish&&r.status!=='final').length}</td><td class="mono">${c('final')}</td>
      <td class="small" style="max-width:280px;word-break:break-all">${l&&l.link?`<span class="mono">${esc(l.link)}</span>`:'<span class="muted">아직 없음</span>'}</td>
      <td class="nowrap">${l&&l.link?`<button class="btn sm" data-act="copytext" data-t="${esc(l.link)}">링크 복사</button> <button class="btn sm" data-act="univlink" data-o="${esc(o)}" data-regen="1" title="이전 링크는 더 이상 열리지 않습니다">새 링크</button>`:`<button class="btn sm pri" data-act="univlink" data-o="${esc(o)}">링크 생성</button>`} <button class="btn sm" data-act="univview" data-o="${esc(o)}">화면 보기</button> <button class="btn sm" data-act="extres" data-o="${esc(o)}">배치 결과 엑셀</button></td></tr>`; }).join('')}</tbody></table></div>`:''}
  </div>`;
}
/* 대학별 배치 결과 엑셀: 그 대학 운영 목록에 옮겨 적을 강사명·연락처·메일 */
async function univResXlsx(){
  const U=univView(), rs=U.rows||[]; if(!rs.length){ toast('받을 수업이 없습니다'); return; }
  const stl={fixed:'강사 모집 전',recruit:'강사 모집 중',final:'배치 확정'};
  const aoa=[['순번','학교명','교실명/위치','프로그램명','분야','학년','시작일','종료일','요일','시작시간','종료시간','수업 횟수','상태','희망 강사','강사명','연락처','메일주소']].concat(rs.map((r,i)=>[i+1,r.school,r.room,r.prog,r.field,r.grade,r.start,r.end,daysTxt(r.days),hm(r.ts),hm(r.te),r.n,stl[r.status]||r.status,r.wish?r.wish.name:'',r.finalName||'',r.finalPhone||'',r.finalEmail||'']));
  const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=[6,18,14,24,12,10,12,12,12,9,9,9,12,10,10,15,24].map(w=>({wch:w}));
  const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,orgShort(U.org||'결과')); await saveXlsx(wb,`${U.season||''} ${orgShort(U.org||'')} 강사 배치 결과.xlsx`.trim(),{set textContent(v){ toast(v); }});
}
async function extResXlsx(org){
  const rs=extRows().filter(r=>orgOfRow(r)===org).sort((a,b)=>a.school.localeCompare(b.school,'ko')||String(a.start).localeCompare(String(b.start)));
  const aoa=[['순번','학교명','교실명/위치','프로그램명','분야','학년','시작일','종료일','요일','시작시간','종료시간','수업 횟수','상태','희망 강사','강사명','연락처','메일주소']].concat(rs.map((r,i)=>{ const p=prog(r.prog), t=r.status==='final'?S.instructors.find(y=>y.id===r.inst):null; return [i+1,r.school,r.sc.room||r.room,p.name,p.field||'',r.grade,r.start,r.end,daysTxt(r.days),hm(r.ts),hm(r.te),classDays(r).length,ST[r.status][0],r.wish?r.wish.name:'',t?t.name:'',t?t.phone||'':'',t?t.email||'':'']; }));
  const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=[6,18,14,24,12,10,12,12,12,9,9,9,14,10,10,15,24].map(w=>({wch:w}));
  const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,orgShort(org)); await saveXlsx(wb,`${season().name} ${orgShort(org)} 강사 배치 결과.xlsx`,{set textContent(v){ toast(v); }});
}

