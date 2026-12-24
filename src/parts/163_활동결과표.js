/* ───────── 활동 결과표 (11.499) ─────────
   강사 포털 「내 수업」에서 학급을 고르면 「활동 결과표 만들기」. 화면은 내 수업 안에서 바뀜(주소 그대로).
   1 학생 명단(직접 입력 · 엑셀 · 한글) → 2 학생별 작성(성취 정도 3단계 · 강점 · 성장이 필요한 점 키워드 → 의견 자동 작성 · 고치기) → 3 내려받기(컬러 · 흑백 PDF, 내려받은 뒤 삭제 안내)
   학생 정보는 서버(teacherResGet · teacherResPut)에 암호화해 저장하고, 화면에서는 RA_D(메모리)에만 둠. 내 수업을 떠나면 지움.
   사업별 사용 여부는 기준정보 › 사업별 운영 규칙(설정 resMode: 사업 → off · try · req). 결과표 머리 · 로고(RA_BIZ)는 2단계에서 설정으로 옮김 */
const RA_MODE = {anchor:'off', vac:'req', rural:'off'};   /* 처음 값. 기준정보 › 사업별 운영 규칙에서 바꾸면 설정 resMode 가 우선 */
const RA_MODES = [['off','끔','강사 화면에 보이지 않습니다'],['try','선택(시범)','강사가 원하면 만들 수 있습니다 · 수업 서류 감점 없음'],['req','필수','마지막 수업일까지 만들어 배부해야 합니다']];
const RA_BIZ = {
  anchor:{name:['2026 충남 앵커늘봄학교 고도화 (1권역)'], from:'앵커늘봄총괄센터', tr:'anchor', bl:[['cn','충청남도'],['ac','충남앵커센터'],['ed','충청남도교육청']]},
  vac:{name:['2026년 초등학교 방과후 프로그램 공급사업','(방학 집중형)'], from:'AISW교육센터', tr:'', bl:[['kofac','주관 한국과학창의재단']]},
  rural:{name:['2027년 초등학교 방과후 프로그램 공급사업','(소외지역형)'], from:'AISW교육센터', tr:'', bl:[['kofac','주관 한국과학창의재단']]}
};
const RA_LV = [['수업 참여','활동에 즐겁게, 끝까지 참여해요'],['배운 내용 익히기','수업에서 배운 내용을 익히고 활용해요'],['협동과 배려','친구와 힘을 모으고 차례를 지켜요'],['규칙과 안전','수업 규칙과 안전 약속을 지켜요']];
const RA_LVN = ['매우 잘함','잘함','성장 중'];
const RA_KS = ['끝까지 참여하는 태도','적극적인 발표','친구와의 협동','꼼꼼한 마무리','새로운 활동에 대한 도전','안전 약속 지키기','창의적인 아이디어','집중하는 자세'];
const RA_KG = ['차례를 기다리는 태도','끝까지 집중하는 힘','친구 의견 들어 보기','정리 · 마무리 습관','자신감 있게 표현하기','설명을 끝까지 듣기','도구를 바르게 다루기'];
const RA_KMAX = 20, RA_OPMAX = 260, RA_KN = 10;   /* RA_KN: 강점 · 성장 키워드 각각 최대 개수 */
let RA_D = null;   /* {rid, d: 서버 값, stu: [...], kw, acts, dirty: Set(번호)} — 학생 정보는 여기에만 */

const raModeOf = k => ((S&&S.resMode)||{})[k]||RA_MODE[k]||'off';
const raMode = r => r&&r.test?'try':raModeOf(rowBiz(r));
const raRow = () => S.ui.ra==='TEST' ? raTestRow() : S.ui.ra ? (S.rows||[]).find(r=>r.id===S.ui.ra)||null : null;
/* ── 시험 계정 (11.523): 관리자가 기준정보 › 사업별 운영 규칙에서 지정(설정 resTest) → 내 수업 맨 위 「시험초등학교 · 시험반」.
   사업 설정 · 기한과 관계없이 오늘부터 14일 열림, 프로그램은 골라서 봄, 서버에 따로 저장(TEST-강사ID) · 14일 뒤 자동 삭제 · 수업 서류 · 현황 제외 */
const raTester = () => !!(S&&S.resTestMe);
const raTestProgs = () => (S.programs||[]).filter(p=>p&&p.key&&p.name&&!p.off).slice().sort((a,b)=>fieldCmp(a.field,b.field)||String(a.name).localeCompare(String(b.name),'ko'));
function raTestRow(){ const P=raTestProgs(), pk=P.some(p=>p.key===S.ui.raTp)?S.ui.raTp:(P[0]||{}).key||'', t=tMe()||{}, td=grToday(), mine=(S.rows||[]).find(r=>r.inst===t.id||r.asst===t.id)||{};
  const src=(S.rows||[]).find(r=>r.prog===pk&&r.planPub&&r.planPub.d)||{};
  return {id:'TEST', test:true, status:'final', inst:t.id, biz:mine.biz||'anchor', school:'시험초등학교', room:'시험반', sc:{room:'시험반',count:10}, grade:'1~2', prog:pk, ts:540, te:1439, start:addDay(td,-13), end:addDay(td,14), total:20, planPub:src.planPub||null}; }
const raYmd = d => d ? `${d.slice(0,4)}. ${+d.slice(5,7)}. ${+d.slice(8,10)}.` : '';
const raNowS = () => { const d=new Date(), p=n=>String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
/* 작성 기간: 마지막 수업일 14일 전(첫 수업일보다 앞이면 첫 수업일)부터 마지막 수업일 수업 끝나는 시각까지 — 서버와 같은 계산 */
function raWin(r){ if(r&&r.test){ const td=grToday(), last=addDay(td,14); return {open:td,last,close:`${last} 23:59`,st:'open',left:14,first:r.start,n:10}; }
  const D=classDays(r); if(!D.length) return null; const last=D[D.length-1]; let open=addDay(last,-14); if(open<D[0]) open=D[0];
  const close=`${last} ${hm(r.te)}`, now=raNowS(), st=now<open?'before':now>close?'closed':'open', left=Math.round((new Date(last)-new Date(grToday()))/864e5);
  return {open,last,close,st,left,first:D[0],n:D.length}; }
function raEntry(r){ const mode=raMode(r); if(mode==='off') return ''; const W=raWin(r); if(!W) return '';
  const need=mode==='req'?' · 필수':'';
  if(W.st==='before') return `<div class="ra-ent"><span class="small muted">활동 결과표 · ${md(W.open)}부터 작성할 수 있습니다${need}</span></div>`;
  if(W.st==='closed') return `<div class="ra-ent"><span class="small muted">활동 결과표 작성 기간(마지막 수업 ${md(W.last)} ${hm(r.te)}까지)이 지났습니다</span><button type="button" class="btn sm" data-act="raopen" data-id="${r.id}">열기</button></div>`;
  const dd=W.left<=0?`오늘 ${hm(r.te)}까지`:`${md(W.last)} ${hm(r.te)}까지 · D-${W.left}`;
  return `<div class="ra-ent on"><span><b>활동 결과표</b><span class="small ${W.left<=3?'ra-red':'muted'}"> · ${dd}${need}</span></span><button type="button" class="btn sm pri" data-act="raopen" data-id="${r.id}">만들기</button></div>`; }

function raTestCard(){ if(!raTester()) return ''; const P=raTestProgs(), r=raTestRow(), busy=S.ui.raTBusy;
  return `<section class="panel tm-p ra-tst" aria-labelledby="ra-tsh"><div class="th-sh"><h2 id="ra-tsh">시험초등학교 · 시험반</h2><span class="ra-tsk">시험</span></div>
   <p class="small muted">활동 결과표 시험용 학급입니다. 학생 이름은 가짜 이름으로 넣어 주시기 바랍니다. 넣은 내용은 14일 뒤 자동으로 지워집니다.</p>
   <div class="ra-tsr"><label for="ra-tp" class="small">프로그램</label><select id="ra-tp" data-ra-tp="1">${P.map(p=>`<option value="${esc(p.key)}"${p.key===r.prog?' selected':''}>${esc(p.name)}${p.field?` (${esc(p.field)})`:''}</option>`).join('')||'<option value="">프로그램 없음</option>'}</select><span class="small muted">교육 기간 오늘 기준 2주 · 10회</span></div>
   ${P.length?'':'<p class="small ra-red" role="note">고를 수 있는 프로그램이 없습니다. 운영 담당자에게 문의해 주시기 바랍니다.</p>'}<div class="ra-tsb"><button type="button" class="btn pri" data-act="raopen" data-id="TEST"${P.length?'':' disabled'}>활동 결과표 만들기</button><button type="button" class="btn" data-act="ratdel"${busy?' aria-busy="true" disabled':''}>${busy?'<span class="ra-spn" aria-hidden="true"></span>지우는 중…':'시험 기록 지우기…'}</button></div></section>`; }

/* ── 키워드 · 활동 기본값 ── */
function raLessons(r){ return ((r.planPub&&r.planPub.d&&r.planPub.d.lessons)||[]).map(L=>String(L.topic||'').replace(/\s+/g,' ').trim()).filter(Boolean); }
/* 운영 대학이 프로그램에 넣어 둔 키워드(164)가 있으면 그것을, 없으면 계획안 주제 + 공통 키워드 (11.542) */
function raKwDef(r){ const p=r&&typeof prog==='function'?prog(r.prog):null, K=p&&p.resKw;
  if(K&&((K.s||[]).length||(K.g||[]).length)) return {s:(K.s||[]).slice(0,RA_KN),g:(K.g||[]).slice(0,RA_KN)};
  return raKwBase(r); }
function raKwBase(r){ const tp=raLessons(r).slice(0,3).map(t=>(t.length>RA_KMAX-3?t.slice(0,RA_KMAX-3):t)+' 활동');
  return {s:[...new Set([...tp,...RA_KS])].slice(0,10), g:RA_KG.slice()}; }
/* 활동 묶음: 6개 이하로 고르게 나눔. 번호는 차시(1회 = 2차시) */
function raActsDef(r){ const L=raLessons(r), n=L.length; if(!n) return []; const G=Math.min(6,n), out=[];
  for(let g=0;g<G;g++){ const a=Math.floor(g*n/G), b=Math.floor((g+1)*n/G)-1, c1=a*2+1, c2=b*2+2;
    out.push({n:a===b?`${c1}·${c2}`:`${c1}~${c2}`, t:L[a].slice(0,24)}); }
  return out; }
const raKw = () => RA_D.kw || raKwDef(raRow());
const raActs = () => RA_D.acts || raActsDef(raRow());

/* ── 의견 자동 작성 (규칙 · 강점은 앞, 성장이 필요한 점은 뒤에 부드럽게) ── */
const RA_OP = {
  a:[['{n} 학생은 「{p}」 수업의 모든 활동에 밝은 얼굴로 끝까지 참여하였습니다.','{n} 학생은 「{p}」 수업 시간마다 즐겁게 참여하며 배운 내용을 잘 익혔습니다.','{n} 학생은 「{p}」 수업에서 늘 적극적인 자세로 활동에 참여하였습니다.'],
     ['{n} 학생은 「{p}」 수업에 성실하게 참여하며 꾸준히 실력을 쌓아 왔습니다.','{n} 학생은 「{p}」 수업 동안 차근차근 활동에 참여하며 한 걸음씩 성장하였습니다.','{n} 학생은 「{p}」 수업에서 맡은 활동을 성실하게 해내며 조금씩 자신감을 키워 왔습니다.'],
     ['{n} 학생은 「{p}」 수업 동안 자기 속도에 맞추어 활동에 참여하며 조금씩 성장하고 있습니다.','{n} 학생은 「{p}」 수업에서 새로운 활동을 하나씩 경험하며 차근차근 배워 가고 있습니다.','{n} 학생은 「{p}」 수업에 꾸준히 참여하며 자기만의 속도로 실력을 쌓아 가고 있습니다.']],
  s:['특히 {k} 면에서 돋보이는 모습을 보여 주었습니다.','특히 {k} 부분이 훌륭하였습니다.','{k} 면에서 친구들에게 좋은 본보기가 되었습니다.'],
  g:['앞으로 {k} 부분을 조금씩 더 연습해 간다면 한층 더 성장할 수 있을 것입니다.','{k} 면에서도 지금처럼 꾸준히 노력한다면 더 큰 성장을 기대할 수 있습니다.','앞으로 {k}에도 조금 더 관심을 기울인다면 더욱 멋지게 자라날 것입니다.'],
  e:['앞으로의 성장을 응원합니다.','앞으로도 즐겁게 배우는 모습을 응원합니다.','늘 응원하겠습니다.']
};
function raOpGen(o,pn,v){ v=v||0; const lv=(o.lv||[]).filter(x=>x>=0), av=lv.length?lv.reduce((a,b)=>a+b,0)/lv.length:0, tier=av<=0.5?0:av<=1.2?1:2;
  const pick=(L,k)=>L[(v+k)%L.length], f=(t,m)=>t.replace('{n}',o.nm||'').replace('{p}',pn||'').replace('{k}',m);
  const S1=f(pick(RA_OP.a[tier],0),''), ks=(o.s||[]).filter(Boolean), kg=(o.g||[]).filter(Boolean);
  const build=(ns,ng,end)=>[S1,ns.length?f(pick(RA_OP.s,1),ns.join(', ')):'',ng.length?f(pick(RA_OP.g,2),ng.join(', ')):'',end?pick(RA_OP.e,0):''].filter(Boolean).join(' ');
  let t=build(ks,kg,true); if(t.length>RA_OPMAX) t=build(ks,kg,false); if(t.length>RA_OPMAX) t=build(ks.slice(0,2),kg.slice(0,2),false); return t.slice(0,RA_OPMAX); }
const raStuOk = o => !!o && (o.lv||[]).length>=RA_LV.length && (o.lv||[]).slice(0,RA_LV.length).every(x=>x>=0) && (o.s||[]).length>=2 && (o.g||[]).length>=2 && !!String(o.op||'').trim();
function raStuMiss(o){ const m=[]; if(!((o.lv||[]).slice(0,RA_LV.length).filter(x=>x>=0).length===RA_LV.length)) m.push('성취 정도'); if((o.s||[]).length<2) m.push('강점 2개 이상'); if((o.g||[]).length<2) m.push('성장이 필요한 점 2개 이상'); if(!String(o.op||'').trim()) m.push('선생님이 전하는 말'); return m; }
const raPn = r => (prog(r.prog)||{}).name||'';

/* ── 서버 ── */
/* 결과표 화면을 연 뒤 제목에 초점: 자료를 받아 다시 그려도 초점이 body로 빠지지 않게, 자료가 온 뒤 한 번 (11.535) */
function raFocusAfter(){ const U=S.ui; if(!U.raFocus||!U.ra) return; const h=document.getElementById('ra-h1'); if(!h) return; if(RA_D&&RA_D.rid===U.ra||U.raErr) U.raFocus=0; h.focus({preventScroll:true}); }
function raCall(fn,...a){ return run(fn,TK,...a).catch(e=>{ const m=errMsg(e); if(/만료/.test(m)) teacherOut(m); throw new Error(m); }); }
function raLoad(rid,force){ if(RA_D&&RA_D.rid===rid&&!force) return Promise.resolve(RA_D);
  S.ui.raBusy='load'; return raCall('teacherResGet',rid).then(d=>{ RA_D={rid,d,stu:(d.stu||[]).map(o=>({...o,lv:(o.lv||[]).slice(),s:(o.s||[]).slice(),g:(o.g||[]).slice()})),kw:d.kw,acts:d.acts,dirty:new Set()};
    S.ui.raBusy=''; if(S.ui.raStep==null) S.ui.raStep=RA_D.stu.length?2:1; if(S.ui.raCur==null||S.ui.raCur>=RA_D.stu.length) S.ui.raCur=Math.max(0,RA_D.stu.findIndex(o=>!o.ok)); return RA_D; })
    .catch(e=>{ S.ui.raBusy=''; S.ui.raErr=e.message; throw e; }); }
function raPut(op,data){ return raCall('teacherResPut',RA_D.rid,op,data).then(d=>{ RA_D.d={...RA_D.d,...d, stu:undefined}; if(d.stu) RA_D.stu=d.stu; if(op==='kw'){ RA_D.kw=d.kw; RA_D.acts=d.acts; } return d; }); }
function raClose(){ RA_D=null; ['ra','raStep','raCur','raWay','raFile','raTxt','raBusy','raErr','raAdd','raDlg','raBig','raV','raMiss','raActEd'].forEach(k=>{ delete S.ui[k]; }); }

/* ── 명단 읽기: 엑셀(이름 · 성명 열) · 한글(이름 · 성명 칸 아래) ── */
const RA_NM_RE = /^[가-힣]{2,6}$|^[A-Za-z][A-Za-z .'-]{1,29}$/;
const RA_HEAD_RE = /^(이름|성명|학생\s*이름|학생명|성\s*명)$/;
const RA_NOT = new Set(['이름','성명','학년','반','번호','성별','남','여','비고','학교','학생','합계','계','연번','순번','출석','결석','명단','담임']);
function raXlsx(buf,name){ const wb=XLSX.read(buf,{type:'array'}), sh=wb.Sheets[wb.SheetNames[0]], A=XLSX.utils.sheet_to_json(sh,{header:1,defval:'',blankrows:false});
  let hr=-1, hc=-1; for(let i=0;i<Math.min(A.length,15)&&hr<0;i++) (A[i]||[]).forEach((v,j)=>{ if(hr<0&&RA_HEAD_RE.test(String(v).trim())){ hr=i; hc=j; } });
  const W=Math.max(...A.slice(0,40).map(x=>x.length),1), cols=[...Array(W).keys()].map(j=>({j,h:hr>=0?String((A[hr]||[])[j]||'').trim():''}));
  if(hc<0){ let best=0; cols.forEach(c=>{ const n=A.filter(x=>RA_NM_RE.test(String(x[c.j]||'').trim())).length; if(n>best){ best=n; hc=c.j; } }); }
  return {kind:'xlsx',name,A,hr,cols,col:Math.max(hc,0),auto:hr>=0,sheets:wb.SheetNames.length}; }
function raXlsxNames(F){ const out=[]; let skip=0; F.A.slice(F.hr+1).forEach(x=>{ const v=String(x[F.col]??'').replace(/\s+/g,' ').trim(); if(!v){ skip++; return; } if(RA_NOT.has(v)||!RA_NM_RE.test(v)){ skip++; return; } out.push(v); }); return {names:out.slice(0,80),skip}; }
function raHwp(buf,name){ const C=hwpCells(buf); let at=C.findIndex(c=>RA_HEAD_RE.test(String(c).replace(/\s+/g,' ').trim()));
  const L=(at>=0?C.slice(at+1):C).map(c=>String(c).replace(/\s+/g,' ').trim()), names=[]; let skip=0;
  L.forEach(v=>{ if(!v) return; if(RA_NM_RE.test(v)&&!RA_NOT.has(v)&&/[가-힣]/.test(v)) names.push(v); else skip++; });
  return {kind:'hwp',name,names:[...new Set(names)].slice(0,80),skip:0,found:at>=0}; }
function raFileNames(F){ if(!F) return {names:[],skip:0}; return F.kind==='xlsx'?raXlsxNames(F):{names:F.names,skip:F.skip}; }
const raTxtNames = t => [...new Set(String(t||'').split(/[\r\n,\t]+/).map(x=>x.replace(/^\s*\d+[.)]?\s*/,'').replace(/\s+/g,' ').trim()).filter(Boolean))].slice(0,80);

/* ── 화면 ── */
const RA_SH = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M8 1.8 2.8 3.8v4c0 3 2.2 5.4 5.2 6.4 3-1 5.2-3.4 5.2-6.4v-4z"/><path d="m5.8 8 1.6 1.6 3-3"/></svg>';
function raHead(r,W){ const need=raMode(r)==='req'?' · 필수':'', D=RA_D&&RA_D.d||{};
  const dd=W.st==='closed'?`작성 기간 끝남 · ${md(W.last)} ${hm(r.te)}`:W.st==='before'?`${md(W.open)}부터 작성`:W.left<=0?`오늘 ${hm(r.te)}까지`:`마지막 수업 ${md(W.last)}(${DOWS[dowOf(W.last)]}) ${hm(r.te)}까지 · D-${W.left}`;
  const pg=D.purge||addDay(W.last,183);
  return `<div class="ra-top"><div class="ra-h"><button type="button" class="ra-bk" data-act="raback">‹ 내 수업</button><h1 id="ra-h1" tabindex="-1">활동 결과표</h1>
    <p>${esc(shortSch(r.school))} · ${esc(clsName(r))}${rowGrade(r)?` (${esc(rowGrade(r))})`:''} · ${esc(raPn(r))} · ${raYmd(W.first)}~${+W.last.slice(5,7)}. ${+W.last.slice(8,10)}. · ${W.n}회</p></div>
    <span class="ra-dl${W.st!=='open'||W.left<=3?' warn':''}">${dd}${need}</span></div>
  <div class="ra-safe">${RA_SH}<span>입력한 학생 정보는 암호화해 저장하며, 이 학급 담당 강사만 볼 수 있습니다. 직접 삭제하지 않으면 ${raYmd(pg)}에 자동 삭제됩니다.</span></div>`; }
function raSteps(k,n){ return '<ol class="ra-steps" aria-label="작성 단계">'+[[1,'학생 명단'],[2,'학생별 작성'],[3,'내려받기']].map(([i,t])=>{ const can=i===1||n>0;
  return `<li${i===k?' aria-current="step"':''} class="${i<k?'dn':''}">${can&&i!==k?`<button type="button" class="ra-sb" data-act="rastep" data-v="${i}">`:'<span class="ra-sb">'}<i aria-hidden="true">${i}</i>${t}${i<k?'<span class="sr-only"> (지난 단계)</span>':''}${can&&i!==k?'</button>':'</span>'}</li>`; }).join('')+'</ol>'; }
function raBtn(lab,act,cls,extra){ const busy=S.ui.raBusy===act; return `<button type="button" class="btn${cls?' '+cls:''}" data-act="${act}"${busy?' aria-busy="true" disabled':''}${extra||''}>${busy?'<span class="ra-spn" aria-hidden="true"></span>저장하는 중…':lab}</button>`; }

function viewRa(){ const r=raRow(); if(!r){ raClose(); return viewTMine(); } const W=raWin(r);
  if(!W) return `<div class="ra"><button type="button" class="ra-bk" data-act="raback">‹ 내 수업</button><div class="empty">수업일이 정해지지 않은 학급입니다.</div></div>`;
  if(!RA_D||RA_D.rid!==r.id){ if(!S.ui.raBusy&&!S.ui.raErr) raLoad(r.id).then(()=>{ render(); const h=document.getElementById('ra-h1'); if(h) h.focus({preventScroll:true}); }).catch(()=>render());
    return `<div class="ra">${raHead(r,W)}<div class="ra-card ra-wait" role="status">${S.ui.raErr?`<b>불러오지 못했습니다</b><span class="small muted">${esc(S.ui.raErr)}</span><button type="button" class="btn" data-act="raretry">다시 불러오기</button>`:'<span class="ra-spn" aria-hidden="true"></span>저장된 내용을 불러오는 중…'}</div></div>`; }
  const n=RA_D.stu.length, k=n?S.ui.raStep||2:1, ro=W.st!=='open';
  const body=k===1?raStep1(r,ro):k===2?raStep2(r,ro):raStep3(r);
  return `<div class="ra${ro?' ro':''}">${raHead(r,W)}${ro?`<div class="ra-note" role="note">${W.st==='before'?`${md(W.open)}부터 작성할 수 있습니다. 지금은 볼 수만 있습니다.`:'작성 기간이 지나 고칠 수 없습니다. 내려받기와 학생 정보 삭제는 할 수 있습니다.'}</div>`:''}${body}${raDialog(r)}</div>`; }

/* 1 학생 명단 */
function raStep1(r,ro){ const U=S.ui, way=U.raWay||'txt', F=U.raFile, cap=r.sc&&r.sc.count!=null&&r.sc.count!==''?+r.sc.count:0;
  const W=[['txt','입력','직접 입력 · 붙여 넣기','한 줄에 한 명씩 이름을 적거나 다른 문서에서 복사해 붙여 넣습니다.'],['xlsx','XLSX','엑셀 파일 올리기','「이름 · 성명」 열을 찾아 채웁니다. 열이 여럿이면 고를 수 있습니다.'],['hwp','HWP','한글 파일 올리기','표의 「이름 · 성명」 칸 아래 이름을 찾아 채웁니다(.hwp · .hwpx).']];
  const ways=`<div class="ra-in" role="group" aria-label="명단 넣는 방법">${W.map(([k,t,a,b])=>`<button type="button" class="ra-way" data-act="raway" data-v="${k}" aria-pressed="${way===k}"${ro?' disabled':''}><span class="ra-ft ${k}">${t}</span><b>${a}</b><span>${b}</span></button>`).join('')}</div>`;
  const cmp=n=>!n?'':!cap?`${n}명`:n===cap?`${n}명 · 확정 인원 ${cap}명과 같습니다`:`${n}명 · 확정 인원(${cap}명)과 ${Math.abs(cap-n)}명 차이가 납니다`;
  let mid, foot;
  if(way==='txt'){ const txt=U.raTxt!=null?U.raTxt:RA_D.stu.map(o=>o.nm).join('\n'), N=raTxtNames(txt).length;
    mid=`<div class="ra-lst"><label for="ra-txt">학생 명단${cap?` <span class="ra-sub">· 확정 인원 ${cap}명</span>`:''}</label><textarea id="ra-txt" name="roster" autocomplete="off" spellcheck="false" placeholder="김가람&#10;나봄&#10;…"${ro?' readonly':''} aria-describedby="ra-txtc">${esc(txt)}</textarea>
      <p class="ra-hint">이름이 같은 학생은 이미 적어 둔 내용이 그대로 남습니다.</p></div>`;
    foot=`<span class="ra-msg ${N&&cap&&N!==cap?'wn':N?'ok':''}" id="ra-txtc" role="status" data-cap="${cap}">${N?cmp(N):'아직 명단이 없습니다'}</span>${ro?'':`<div class="ra-act">${raBtn('임시 저장','rasave1','')}${raBtn('이 명단으로 작성 시작','rago1','pri',N?'':' disabled')}</div>`}`; }
  else if(!F||F.kind!==way){ const acc=way==='xlsx'?'.xlsx,.xls,.csv':'.hwp,.hwpx';
    mid=`<div class="ra-lst"><label class="ra-drop" for="ra-file"><span class="ra-ft ${way}">${way==='xlsx'?'XLSX':'HWP'}</span><b>${way==='xlsx'?'엑셀':'한글'} 파일 고르기</b><span class="small muted">파일은 서버로 보내지 않고 이 컴퓨터에서 이름만 읽습니다</span></label><input id="ra-file" class="sr-only" type="file" accept="${acc}" data-ra="file"></div>`;
    foot=`<span class="ra-msg" role="status">${U.raFileErr?`<span class="ra-red">${esc(U.raFileErr)}</span>`:'파일을 고르면 읽은 명단을 보여 드립니다'}</span>`; }
  else { const R=raFileNames(F), N=R.names.length;
    const colSel=F.kind==='xlsx'?`<div class="ra-col"><label for="ra-col">이름이 있는 열</label><select id="ra-col" name="col" data-ra="col">${F.cols.map(c=>`<option value="${c.j}"${c.j===F.col?' selected':''}>${String.fromCharCode(65+(c.j%26))}열${c.h?' · '+esc(c.h):''}</option>`).join('')}</select><span class="small muted">${F.auto?'「이름 · 성명」 열을 자동으로 찾았습니다':'이름처럼 보이는 열을 골랐습니다. 맞는지 확인해 주시기 바랍니다'}</span></div>`:
      `<p class="small muted ra-col">${F.found?'「이름 · 성명」 칸 아래에서 이름을 읽었습니다':'「이름 · 성명」 칸을 찾지 못해 이름처럼 보이는 칸을 모두 읽었습니다. 맞는지 확인해 주시기 바랍니다'}</p>`;
    const prev=R.names.slice(0,6);
    mid=`<div class="ra-lst"><div class="ra-file"><span class="ra-ft ${F.kind}">${F.kind==='xlsx'?'XLSX':'HWP'}</span><span class="fn"><b>${esc(F.name)}</b><span class="small muted">${F.kind==='xlsx'?`시트 ${F.sheets}개 · ${F.A.length}행 · `:''}이 파일은 서버로 보내지 않았습니다</span></span><label class="btn" for="ra-file">다른 파일</label><input id="ra-file" class="sr-only" type="file" accept="${F.kind==='xlsx'?'.xlsx,.xls,.csv':'.hwp,.hwpx'}" data-ra="file"></div>
      ${colSel}${N?`<ol class="ra-pvl">${prev.map(x=>`<li>${esc(x)}</li>`).join('')}${N>6?`<li class="more">외 ${N-6}명${R.skip?` · 이름이 아닌 칸 ${R.skip}개 건너뜀`:''}</li>`:''}</ol>`:'<div class="empty small">읽은 이름이 없습니다. 다른 열을 고르거나 「직접 입력」으로 넣어 주시기 바랍니다.</div>'}</div>`;
    foot=`<span class="ra-msg ${N&&cap&&N!==cap?'wn':N?'ok':''}" role="status">${N?`${cmp(N)} · 「직접 입력」을 누르면 읽은 명단이 옮겨져 고칠 수 있습니다`:''}</span><div class="ra-act">${raBtn('이 명단으로 작성 시작','rago1f','pri',N?'':' disabled')}</div>`; }
  return `<section class="ra-card" aria-labelledby="ra-s1">${raSteps(1,RA_D.stu.length)}<h2 id="ra-s1" class="sr-only">학생 명단</h2>${ways}${mid}<div class="ra-foot">${foot}</div></section>`; }

/* 2 학생별 작성 */
function raStep2(r,ro){ const U=S.ui, L=RA_D.stu, i=Math.min(U.raCur||0,L.length-1), o=L[i], K=raKw(), done=L.filter(x=>x.ok).length, miss=U.raMiss===i?raStuMiss(o):[];
  const st=(x,j)=>x.ok?['완료','d']:j===i?['작성 중','']:RA_D.dirty.has(j)||(x.lv||[]).some(v=>v>=0)?['작성 중','']:['시작 전',''];
  const list=L.map((x,j)=>{ const [a,c]=st(x,j); return `<li><button type="button" class="ra-st" data-act="rastu" data-v="${j}"${j===i?' aria-current="true"':' tabindex="-1"'}><span>${j+1}. ${esc(x.nm)}</span><small class="${c}">${a}</small></button></li>`; }).join('');
  const pick=`<div class="ra-pick"><label for="ra-pk">학생 고르기 <span>완료 ${done} / ${L.length}명</span></label><select id="ra-pk" name="student" data-ra="pick">${L.map((x,j)=>`<option value="${j}"${j===i?' selected':''}>${j+1}. ${esc(x.nm)} · ${st(x,j)[0]}</option>`).join('')}</select></div>`;
  const lv=RA_LV.map(([a],j)=>`<span id="ra-lv${j}">${a}</span><div class="ra-lvg" role="radiogroup" aria-labelledby="ra-lv${j}">${RA_LVN.map((nm,v)=>{ const on=(o.lv||[])[j]===v, first=(o.lv||[])[j]==null||(o.lv||[])[j]<0; return `<button type="button" class="ra-lvb" role="radio" aria-checked="${on}" tabindex="${on||(first&&v===0)?0:-1}" data-act="ralv" data-j="${j}" data-v="${v}"${ro?' disabled':''}>${nm}</button>`; }).join('')}</div>`).join('');
  const kw=(k,list,cls)=>{ const sel=o[k]||[], all=[...new Set([...list,...sel])];
    return all.map(x=>`<button type="button" class="ra-kw${cls}" aria-pressed="${sel.includes(x)}" data-act="rakw" data-k="${k}" data-v="${esc(x)}"${ro?' disabled':''}>${esc(x)}</button>`).join('')+(ro?'':U.raAdd===k?`<span class="ra-add"><label class="sr-only" for="ra-addi">새 키워드</label><input id="ra-addi" name="kw" maxlength="${RA_KMAX}" autocomplete="off" placeholder="${RA_KMAX}자 이내…" data-ra="addi"><button type="button" class="btn sm pri" data-act="raaddok" data-k="${k}">추가</button><button type="button" class="btn sm" data-act="raadd" data-k="">취소</button></span>`:`<button type="button" class="ra-kw add" data-act="raadd" data-k="${k}">+ 직접 추가</button>`); };
  const cnt=k=>`<span>2~3개 · <b>${(o[k]||[]).length}</b>개 고름</span>`, last=i===L.length-1;
  const A=raActs(), actEd=U.raActEd;
  const acts=`<details class="ra-acts"${actEd?' open':''}><summary>결과표에 들어갈 활동 <span class="small muted">${A.length?`${A.length}개 · 계획안에서 가져옴`:'아직 없음'}</span></summary>
    <div class="ra-actl">${[0,1,2,3,4,5].map(j=>{ const a=A[j]||{n:'',t:''}; return `<div><label class="sr-only" for="ra-an${j}">활동 ${j+1} 차시</label><input id="ra-an${j}" name="an${j}" value="${esc(a.n)}" maxlength="10" placeholder="차시" autocomplete="off" data-ra="act"${ro?' readonly':''}><label class="sr-only" for="ra-at${j}">활동 ${j+1} 이름</label><input id="ra-at${j}" name="at${j}" value="${esc(a.t)}" maxlength="24" placeholder="활동 이름…" autocomplete="off" data-ra="act"${ro?' readonly':''}></div>`; }).join('')}</div>
    ${ro?'':`<div class="ra-act">${raBtn('활동 저장','raactsave','')}</div>`}</details>`;
  const ed=`<section class="ra-pn ra-ed" aria-labelledby="ra-edh"><h2 id="ra-edh"><span>${i+1}. ${esc(o.nm)}</span>${o.ok?'<span class="ra-ok">작성 완료</span>':''}</h2>
    ${miss.length?`<p class="ra-miss" role="alert">아직 고르지 않은 항목: ${miss.join(' · ')}</p>`:''}
    <div class="ra-sec"><h3>성취 정도 <span>항목마다 하나씩</span></h3><div class="ra-lv">${lv}</div></div>
    <div class="ra-sec"><h3>강점 ${cnt('s')}</h3><div class="ra-kws">${kw('s',K.s,'')}</div></div>
    <div class="ra-sec"><h3>성장이 필요한 점 ${cnt('g')}</h3><div class="ra-kws">${kw('g',K.g,' g')}</div></div>
    <div class="ra-out"><label for="ra-op">선생님이 전하는 말</label><textarea id="ra-op" name="opinion" maxlength="${RA_OPMAX}" autocomplete="off" aria-describedby="ra-opc"${ro?' readonly':''} data-ra="op">${esc(o.op||'')}</textarea>
      <div class="ft"><span>${o.ed?'직접 고친 문장입니다. 키워드를 바꿔도 그대로 둡니다.':'고른 키워드로 자동 작성했습니다. 직접 고칠 수 있습니다.'}</span><span class="ra-opr"><span class="c" id="ra-opc" aria-live="polite"><b>${String(o.op||'').length}</b> / ${RA_OPMAX}자</span>${ro?'':'<button type="button" class="btn" data-act="raregen">다른 문장으로</button>'}</span></div></div>
    <div class="ra-nav"><button type="button" class="btn" data-act="raprev"${i===0?' disabled':''}>이전 학생</button>${ro?`<button type="button" class="btn" data-act="ranext"${last?' disabled':''}>다음 학생</button>`:raBtn(last?'저장하고 내려받기로':'저장하고 다음 학생','rasave2','pri')}</div></section>`;
  const pv=`<aside class="ra-pn ra-pv" aria-labelledby="ra-pvh"><h2 id="ra-pvh">미리보기 <button type="button" class="btn sm" data-act="rabig">크게 보기</button></h2><div class="ra-mini" aria-hidden="true"><div class="ra-mini-in">${raSheet(r,o,false)}</div></div></aside>`;
  return `<section class="ra-s2" aria-labelledby="ra-s2h"><div class="ra-card">${raSteps(2,L.length)}</div><h2 id="ra-s2h" class="sr-only">학생별 작성</h2>${acts}${pick}
    <div class="ra-g"><section class="ra-pn ra-sl" aria-labelledby="ra-slh"><h2 id="ra-slh">학생 ${L.length}명 <span class="n">완료 <b>${done}</b></span></h2><ul aria-label="학생 목록 · 위아래 화살표로 이동">${list}</ul></section>${ed}${pv}</div>
    <div class="ra-mpv"><button type="button" class="btn" data-act="rabig">미리보기</button></div></section>`; }

/* 3 내려받기 */
function raStep3(r){ const U=S.ui, L=RA_D.stu, ok=L.filter(x=>x.ok).length, D=RA_D.d||{}, dl=D.dl||{}, busy=U.raBusy;
  const card=(k,t,s)=>{ const b=busy==='rapdf'+k; return `<div class="ra-pdf-c"><div class="ra-thumb ${k==='b'?'bw':''}" aria-hidden="true"><div>${raSheet(r,L.find(x=>x.ok)||L[0],k==='b')}</div></div><div class="t"><b>${t}</b><span class="small muted">${s}</span>${dl[k]?`<span class="small ra-okt">${esc(dl[k].slice(5).replace('-','/'))} 내려받음</span>`:''}
    <button type="button" class="btn${k==='c'?' pri':''}" data-act="rapdf" data-v="${k}"${busy?' disabled':''}${b?' aria-busy="true"':''}>${b?`<span class="ra-spn" aria-hidden="true"></span>${esc(U.raProg||'만드는 중…')}`:`${k==='c'?'컬러판':'흑백판'} 내려받기`}</button></div></div>`; };
  const warn=ok<L.length?`<p class="ra-warn" role="note">작성을 마치지 않은 학생 ${L.length-ok}명은 결과표에서 빠집니다. 「학생별 작성」에서 마저 작성할 수 있습니다.</p>`:'';
  return `<section class="ra-card" aria-labelledby="ra-s3">${raSteps(3,L.length)}<h2 id="ra-s3" class="sr-only">내려받기</h2>${warn}<div class="ra-pdf">${card('c','컬러판 PDF',`학생 ${ok}명 · ${ok}쪽 · 인쇄할 때 「배경 그래픽」을 켜 주시기 바랍니다`)}${card('b','흑백판 PDF (잉크 절약)',`학생 ${ok}명 · ${ok}쪽 · 흑백 프린터용`)}</div>
    <div class="ra-foot"><span class="small muted">내려받은 파일을 열어 내용과 인쇄 상태를 확인한 뒤 학생 정보를 삭제해 주시기 바랍니다.</span><div class="ra-act"><button type="button" class="btn ra-dz" data-act="radel"${busy?' disabled':''}>학생 정보 모두 삭제</button></div></div></section>`; }

function raDialog(r){ const g=S.ui.raDlg; if(!g) return S.ui.raBig?raBigView(r):'';
  return `<div class="ra-dlg" data-x="radlgx"><div role="dialog" aria-modal="true" aria-labelledby="ra-dh" aria-describedby="ra-dp" data-ra="dlg"><h2 id="ra-dh">${g.k==='b'?'흑백판':'컬러판'}을 내려받았습니다</h2><p id="ra-dp">파일을 열어 내용과 인쇄 상태를 확인하셨다면, 학생 정보를 지금 삭제할 수 있습니다.</p>
    <div class="fl"><b>${esc(g.fn)}</b><span class="small muted">${g.n}쪽 · 다운로드 폴더에 저장했습니다</span></div>
    <p class="ra-wn">삭제하면 되살릴 수 없습니다. 지우지 않으면 ${raYmd((RA_D.d||{}).purge)}에 자동 삭제됩니다.</p>
    <div class="row2"><button type="button" class="btn" data-act="radlgx" data-ra-first>나중에 삭제</button><button type="button" class="btn ra-dz" data-act="radel">학생 정보 지금 삭제</button></div></div></div>`; }
function raBigView(r){ const o=RA_D.stu[Math.min(S.ui.raCur||0,RA_D.stu.length-1)];
  return `<div class="ra-dlg ra-bigw" data-x="rabigx"><div role="dialog" aria-modal="true" aria-label="결과표 미리보기" data-ra="dlg" class="ra-big"><div class="ra-bigh"><b>${esc(o?o.nm:'')} 결과표 미리보기</b><button type="button" class="btn sm" data-act="rabigx" data-ra-first>닫기</button></div><div class="ra-bigs"><div class="ra-bigin">${raSheet(r,o,false)}</div></div></div></div>`; }

/* ── 결과표 한 장 (컬러 · 흑백) ── */
const RA_STAMP = '<svg class="r-stamp" viewBox="0 0 40 40" width="38" height="38" role="img" aria-label="참 잘했어요"><g transform="rotate(-12 20 20)"><circle cx="20" cy="20" r="18" fill="#fff" stroke="#c9383f" stroke-width="1.8"/><circle cx="20" cy="20" r="14.6" fill="none" stroke="#e9a3a6" stroke-width=".9"/><text x="20" y="18" text-anchor="middle" font-size="8.2" font-weight="800" fill="#c9383f" font-family="Malgun Gothic,Apple SD Gothic Neo,Noto Sans KR,sans-serif">참 잘</text><text x="20" y="27.5" text-anchor="middle" font-size="8.2" font-weight="800" fill="#c9383f" font-family="Malgun Gothic,Apple SD Gothic Neo,Noto Sans KR,sans-serif">했어요</text></g></svg>';
const RA_STAR = c => `<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M12 2.5l2.7 6 6.5.6-4.9 4.3 1.5 6.4L12 16.5 6.2 19.8l1.5-6.4L2.8 9.1l6.5-.6z" fill="${c}"/></svg>`;
const RA_FC = {'창의과학':'#2f63a8','문화예술':'#a83c71','체육':'#2b7a4b','교과교육':'#9a6608','기후환경':'#2b7a6b','학교적응정서':'#6a48a8','인문사회':'#8c1d22'};
function raSheet(r,o,bw){ o=o||{nm:'',lv:[],s:[],g:[],op:''}; const B=RA_BIZ[rowBiz(r)]||RA_BIZ.anchor, W=raWin(r)||{first:r.start,last:r.end}, p=prog(r.prog)||{}, sea=season().name||'';
  const lg=(k,alt,cls)=>`<img${cls?` class="r-${cls}"`:''} src="rlogo/${k}_${bw?'bw':'c'}.png" alt="${esc(alt)}">`;
  const tName=instName(fi(r))||(tMe()||{}).name||'', hrs=pcHrs(r), A=raActs(), sp=sea.replace(/^\d{4}\s*/,'')||'수업 기간';
  const acts=A.length?`<section><h2>${RA_STAR('#ffcf5c')}<span>이번 수업에서 한 활동</span></h2><div class="r-acts">${A.map((a,j)=>`<div class="r-c${j+1}">${a.n?`<i>${esc(a.n)}</i>`:''}<span>${esc(a.t)}</span></div>`).join('')}</div></section>`:'';
  const rows=RA_LV.map(([a,b],j)=>`<tr><td>${a}<small>${b}</small></td>${[0,1,2].map(v=>`<td class="r-c">${(o.lv||[])[j]===v?RA_STAMP:'<span class="r-off"></span>'}</td>`).join('')}</tr>`).join('');
  const top=`<div class="r-top"><div class="r-tl">${lg('hs','호서대학교','sq')}<div class="r-biz">${B.name.map(esc).join('<br>')}${B.tr?`<br><b>${esc(sea)}</b>`:''}</div></div>${B.tr?lg(B.tr,'충남 1권역 앵커늘봄학교','anl'):`<div class="r-biz"><b class="r-sz">${esc(sea)}</b></div>`}</div>`;
  const ft=`<div class="r-ft"><span>이 안내는 수업 시간에 관찰한 학생의 모습을 바탕으로 작성했으며,<br>학생의 성장을 돕기 위한 참고 자료로만 활용해 주시기 바랍니다.</span>${B.bl.length>1?`<div class="r-lgs">${B.bl.map(([k,a],j)=>(j?'<i></i>':'')+lg(k,a,'')).join('')}</div>`:lg(B.bl[0][0],B.bl[0][1],'kf')}</div>`;
  return `<div class="rap${bw?' bw':''}"><svg class="r-deco r-d1" width="70mm" height="45mm" viewBox="0 0 70 45" aria-hidden="true"><circle cx="52" cy="10" r="20" fill="#fff0d6"/><circle cx="30" cy="4" r="9" fill="#fde3e3"/></svg><svg class="r-deco r-d2" width="40mm" height="26mm" viewBox="0 0 40 26" aria-hidden="true"><circle cx="12" cy="22" r="12" fill="#e9f6ee"/><circle cx="30" cy="24" r="5" fill="#e7f0fb"/></svg>
    ${top}<div class="r-title"><h1><span class="r-hl"></span>활동 결과표</h1></div>
    <div class="r-card r-info"><div><small>학교</small><b>${esc(r.school)}</b></div><div><small>학급</small><b>${esc(clsName(r))}${rowGrade(r)?' · '+esc(rowGrade(r)):''}</b></div><div><small>지도 강사</small><b>${esc(tName)}</b></div>
      <div><small>프로그램</small><b>${esc(p.name||'')} ${p.field?`<span class="r-fd" style="color:${RA_FC[p.field]||'#6a5d5b'}">${esc(p.field)}</span>`:''}</b></div><div><small>교육 기간</small><b>${raYmd(W.first)}~${+String(W.last).slice(5,7)}. ${+String(W.last).slice(8,10)}.</b></div><div><small>수업 시간</small><b>${hrs?`총 ${hrs}차시`:`${W.n||''}회`}</b></div></div>
    <div class="r-name"><span class="r-hole"></span><span class="r-lab">이름</span><b>${esc(o.nm)}</b><span class="r-cls">${esc(clsName(r))}</span></div>
    <section class="r-letter"><div class="r-lt-h"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2.5" fill="#fff" stroke="#e58f84" stroke-width="1.5"/><path d="M3.8 7.2 12 13l8.2-5.8" fill="none" stroke="#e58f84" stroke-width="1.5" stroke-linejoin="round"/></svg><b>보호자님께</b></div><p>이번 ${esc(sp)} 동안 「${esc(p.name||'')}」 수업에 참여한 학생의 활동 모습과 성장한 점을 알려 드립니다. 학생이 수업 시간에 보여 준 노력을 가정에서도 함께 칭찬하고 격려해 주시기 바랍니다.</p><span class="r-lt-from">호서대학교 ${esc(B.from)} 드림</span></section>
    ${acts}
    <section><h2>${RA_STAR('#f29b8f')}<span>이만큼 자랐어요</span></h2><div class="r-card"><table class="r-lv"><thead><tr><th style="text-align:left">살펴본 점</th><th><span>${RA_STAR('#ffb020').repeat(3)}</span>매우 잘함</th><th><span>${RA_STAR('#ffb020').repeat(2)}</span>잘함</th><th><span>${RA_STAR('#ffb020')}</span>성장 중</th></tr></thead><tbody>${rows}</tbody></table></div></section>
    <section><h2>${RA_STAR('#9fc8ef')}<span>선생님이 전하는 말</span></h2><div class="r-card r-op">${esc(o.op||'')}</div><div class="r-sig"><span>${raYmd(W.last)}</span><span>지도 강사 <b>${esc(tName)}</b> (서명)</span></div></section>
    ${ft}</div>`; }
/* 한 장 맞추기: 넘치면 의견 · 활동 · 표 간격을 단계적으로 줄임 */
function raFit(pg){ const f=pg.querySelector('.r-ft'); if(!f) return; const over=()=>f.getBoundingClientRect().bottom>pg.getBoundingClientRect().bottom-4;
  const st=[['.r-op','font-size','9.4pt'],['.r-op','line-height','6.4mm'],['.r-acts div','padding','1.2mm 2.6mm'],['.r-lv td,.r-lv th','padding','.7mm 3mm'],['.r-letter p','font-size','9pt'],['.r-op','font-size','8.8pt'],['.r-op','line-height','6mm']];
  for(const [s,k,v] of st){ if(!over()) break; pg.querySelectorAll(s).forEach(e=>e.style.setProperty(k,v)); } }

/* ── PDF: html2canvas + jsPDF(필요할 때만 불러옴) ── */
let RA_LIB = null;
function raLib(){ if(RA_LIB) return RA_LIB; const ld=src=>new Promise((ok,no)=>{ const s=document.createElement('script'); s.src=src; s.onload=ok; s.onerror=()=>no(new Error('PDF 만드는 도구를 불러오지 못했습니다. 인터넷 연결을 확인한 뒤 다시 눌러 주세요.')); document.head.appendChild(s); });
  RA_LIB=Promise.all([window.html2canvas?0:ld('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'),window.jspdf?0:ld('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')]).catch(e=>{ RA_LIB=null; throw e; }); return RA_LIB; }
async function raPdf(r,bw,onProg){ await raLib(); const L=RA_D.stu.filter(x=>x.ok); if(!L.length) throw new Error('작성을 마친 학생이 없습니다. 「학생별 작성」에서 먼저 작성해 주시기 바랍니다.');
  const box=document.createElement('div'); box.className='ra-print'; box.setAttribute('aria-hidden','true'); document.body.appendChild(box);
  { const z=document.body.currentCSSZoom||parseFloat(getComputedStyle(document.body).zoom)||1; if(z!==1) box.style.zoom=String(1/z); }   /* PC 화면 배율(body zoom 1.1)이 걸리면 글자 위치가 어긋나므로 이 상자만 원래 크기로 */
  try{ const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
    if(document.fonts&&document.fonts.ready) await document.fonts.ready;
    for(let i=0;i<L.length;i++){ onProg&&onProg(i+1,L.length); box.innerHTML=raSheet(r,L[i],bw); const pg=box.firstElementChild;
      await Promise.all([...pg.querySelectorAll('img')].map(im=>im.complete?0:new Promise(ok=>{ im.onload=im.onerror=ok; })));
      if(document.fonts&&document.fonts.load){ const tx=pg.textContent.replace(/\s+/g,''); await Promise.all(['400','700','800'].map(w=>document.fonts.load(`${w} 16px "Pretendard Variable"`,tx).catch(()=>0))); }
      raFit(pg); const cv=await window.html2canvas(pg,{scale:2,backgroundColor:'#ffffff',logging:false,useCORS:true});
      if(i) pdf.addPage(); pdf.addImage(cv.toDataURL('image/jpeg',0.9),'JPEG',0,0,210,297); cv.width=cv.height=0; }
    return pdf.output('blob'); }
  finally{ box.remove(); } }
function raSave(blob,fn){ if(typeof downloadBlob==='function') return downloadBlob(blob,fn); const u=URL.createObjectURL(blob), a=document.createElement('a'); a.href=u; a.download=fn; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(u); a.remove(); },4000); }

/* ── 동작 ── */
function raCurSync(){ const i=S.ui.raCur||0, o=RA_D&&RA_D.stu[i]; if(!o) return null; const t=document.getElementById('ra-op'); if(t&&!t.readOnly&&t.value!==(o.op||'')){ o.op=t.value.slice(0,RA_OPMAX); o.ed=true; RA_D.dirty.add(i); } return o; }
function raRegen(o,force){ if(!o||(o.ed&&!force)) return; o.op=raOpGen(o,raPn(raRow()),S.ui.raV||0); }
function raSaveStu(i,thenGo){ const o=RA_D.stu[i]; if(!o) return Promise.resolve(); o.ok=raStuOk(o);
  return raPut('stu',{i:i+1,o}).then(()=>{ RA_D.dirty.delete(i); RA_D.d.done=RA_D.stu.filter(x=>x.ok).length; if(thenGo) thenGo(); }); }
function raGoStu(j){ const U=S.ui, i=U.raCur||0; raCurSync(); U.raMiss=null; U.raAdd='';
  const go=()=>{ U.raCur=j; render(); const b=document.querySelector(`.ra-st[data-v="${j}"]`); if(b&&!matchMedia('(max-width:760px)').matches) b.focus({preventScroll:true}); else { const h=document.getElementById('ra-edh'); if(h){ h.tabIndex=-1; h.focus({preventScroll:true}); } } };
  if(RA_D.dirty.has(i)&&raWin(raRow()).st==='open') return raSaveStu(i,go).catch(e=>toast(e.message)); go(); }
function raRosterSave(names,go){ const U=S.ui; if(!names.length){ toast('학생 이름을 한 명 이상 입력해 주세요'); return; }
  const gone=RA_D.stu.filter(x=>!names.includes(x.nm)&&((x.lv||[]).some(v=>v>=0)||x.op));
  if(gone.length&&!confirm(`명단에서 빠지는 학생 ${gone.length}명(${gone.slice(0,3).map(x=>x.nm).join(', ')}${gone.length>3?' 등':''})의 작성 내용이 지워집니다. 계속할까요?`)) return;
  U.raBusy=go?(U.raWay==='txt'?'rago1':'rago1f'):'rasave1'; render();
  raPut('roster',names).then(()=>{ U.raBusy=''; U.raTxt=null; U.raFile=null; U.raWay='txt'; RA_D.dirty.clear();
    RA_D.stu.forEach(o=>{ o.lv=o.lv&&o.lv.length?o.lv:RA_LV.map(()=>-1); });
    if(go){ U.raStep=2; U.raCur=Math.max(0,RA_D.stu.findIndex(o=>!o.ok)); }
    render(); toast(`명단 ${names.length}명을 저장했습니다`); if(go){ const h=document.getElementById('ra-edh'); if(h){ h.tabIndex=-1; h.focus(); } } })
    .catch(e=>{ U.raBusy=''; render(); toast(e.message); }); }
function raFocusDlg(){ setTimeout(()=>{ const d=document.querySelector('[data-ra="dlg"]'); if(!d) return; [...document.querySelectorAll('#app>*,header,footer,#sideNav,.tbot')].forEach(e=>{ if(!e.contains(d)) e.inert=true; }); const f=d.querySelector('[data-ra-first]'); if(f) f.focus(); },0); }
function raUnDlg(){ document.querySelectorAll('[inert]').forEach(e=>{ e.inert=false; }); }

function raAct(a,el){ if(!/^ra/.test(a)) return; const U=S.ui, r=raRow();
  if(a==='ramode'){ raModeSet(el.dataset.k,el.dataset.v); return false; }
  if(a==='ratsadd'){ const L=(S.resTest||[]).filter(Boolean); if(L.length>=RA_TMAX||L.includes(el.dataset.v)) return false; const t=(S.instructors||[]).find(x=>x.id===el.dataset.v); raTestSet(L.concat(el.dataset.v),`${t?t.name:''} 강사를 시험 계정으로 넣었습니다`); return false; }
  if(a==='ratsdel'){ const t=(S.instructors||[]).find(x=>x.id===el.dataset.v), nm=t?t.name:''; if(!confirm(`${nm} 강사를 활동 결과표 시험 계정에서 뺄까요?\n강사 포털에서 시험 학급이 사라집니다. 넣어 둔 시험 기록은 14일 뒤 자동으로 지워집니다.`)) return false; raTestSet((S.resTest||[]).filter(x=>x!==el.dataset.v),`${nm} 강사를 시험 계정에서 뺐습니다`); return false; }
  switch(a){
    case 'ratodo': raClose(); U.ra=el.dataset.id; U.raStep=null; U.drawer=''; U.raFocus=1; if(route()!=='tmine') subNavPush({view:'tmine'}); goView('tmine'); window.scrollTo({top:0}); return true;   /* 할 일에서 바로 그 학급 결과표로 */
    case 'raopen': raClose(); U.ra=el.dataset.id; U.raStep=null; U.raFocus=1; window.scrollTo({top:0}); return true;
    case 'raback': { if(RA_D&&RA_D.dirty.size&&!confirm('저장하지 않은 작성 내용이 있습니다. 저장하지 않고 내 수업으로 돌아갈까요?')) return false; const id=U.ra; raClose(); U.tmCls=id; render(); window.scrollTo({top:0}); return false; }
    case 'raretry': U.raErr=''; RA_D=null; return true;
    case 'ratdel': { if(U.raTBusy||!confirm('시험 학급에 넣은 학생 명단 · 작성 내용을 모두 지울까요?\n되돌릴 수 없습니다.')) return false; U.raTBusy=true; render();
      raCall('teacherResPut','TEST','del').then(()=>{ if(RA_D&&RA_D.rid==='TEST') RA_D=null; U.raTBusy=false; render(); toast('시험 기록을 지웠습니다'); }).catch(e=>{ U.raTBusy=false; render(); toast(errMsg(e)); }); return false; }
    case 'rastep': { const k=+el.dataset.v; if(k!==1&&!RA_D.stu.length) return false; raCurSync(); const i=U.raCur||0;
      const go=()=>{ U.raStep=k; U.raMiss=null; render(); const s=document.querySelector('.ra-steps [aria-current]'); if(s) { s.tabIndex=-1; s.focus(); } };
      if(RA_D.dirty.has(i)&&raWin(r).st==='open'){ raSaveStu(i,go).catch(e=>toast(e.message)); return false; } go(); return false; }
    case 'raway': { const v=el.dataset.v; if(v==='txt'&&U.raFile){ const N=raFileNames(U.raFile).names; if(N.length) U.raTxt=N.join('\n'); U.raFile=null; } U.raWay=v; U.raFileErr=''; return true; }
    case 'rasave1': raRosterSave(raTxtNames((document.getElementById('ra-txt')||{}).value),false); return false;
    case 'rago1': raRosterSave(raTxtNames((document.getElementById('ra-txt')||{}).value),true); return false;
    case 'rago1f': raRosterSave(raFileNames(U.raFile).names,true); return false;
    case 'rastu': raGoStu(+el.dataset.v); return false;
    case 'raprev': raGoStu(Math.max(0,(U.raCur||0)-1)); return false;
    case 'ranext': raGoStu(Math.min(RA_D.stu.length-1,(U.raCur||0)+1)); return false;
    case 'ralv': { const o=raCurSync(), j=+el.dataset.j, v=+el.dataset.v; o.lv=o.lv&&o.lv.length?o.lv:RA_LV.map(()=>-1); o.lv[j]=v; RA_D.dirty.add(U.raCur||0); raRegen(o); render();
      const b=document.querySelector(`.ra-lvb[data-j="${j}"][data-v="${v}"]`); if(b) b.focus(); return false; }
    case 'rakw': { const o=raCurSync(), k=el.dataset.k, v=el.dataset.v, L=o[k]=o[k]||[];
      if(L.includes(v)) o[k]=L.filter(x=>x!==v); else { if(L.length>=3){ toast('3개까지 고를 수 있습니다. 하나를 먼저 빼 주세요'); return false; } L.push(v); }
      RA_D.dirty.add(U.raCur||0); raRegen(o); render(); const b=[...document.querySelectorAll(`.ra-kw[data-k="${k}"]`)].find(x=>x.dataset.v===v); if(b) b.focus(); return false; }
    case 'raadd': raCurSync(); U.raAdd=el.dataset.k||''; render(); setTimeout(()=>{ const x=document.getElementById('ra-addi'); if(x) x.focus(); else { const b=document.querySelector(`.ra-kw.add`); if(b) b.focus(); } },0); return false;
    case 'raaddok': { const k=el.dataset.k, v=String((document.getElementById('ra-addi')||{}).value||'').replace(/\s+/g,' ').trim().slice(0,RA_KMAX); if(!v){ toast('키워드를 입력해 주세요'); return false; }
      const K=raKw(), nk={s:K.s.slice(),g:K.g.slice()}; if(!nk[k].includes(v)) nk[k].push(v); const o=raCurSync(); o[k]=o[k]||[]; if(o[k].length<3&&!o[k].includes(v)){ o[k].push(v); RA_D.dirty.add(U.raCur||0); raRegen(o); }
      RA_D.kw=nk; U.raAdd=''; render(); raPut('kw',{s:nk.s,g:nk.g,acts:raActs()}).then(()=>toast('키워드를 추가했습니다. 이 학급의 다른 학생에게도 보입니다')).catch(e=>toast(e.message)); return false; }
    case 'raregen': { const o=raCurSync(); if(o.ed&&!confirm('직접 고친 문장을 새로 만든 문장으로 바꿀까요?')) return false; U.raV=(U.raV||0)+1; o.ed=false; raRegen(o,true); RA_D.dirty.add(U.raCur||0); render(); return false; }
    case 'rasave2': { const i=U.raCur||0, o=raCurSync(), m=raStuMiss(o); if(m.length){ U.raMiss=i; render(); const x=document.querySelector('.ra-miss'); if(x) x.scrollIntoView({block:'center'}); return false; }
      U.raBusy='rasave2'; render(); const last=i>=RA_D.stu.length-1;
      raSaveStu(i,()=>{ U.raBusy=''; U.raMiss=null; if(last){ U.raStep=3; } else U.raCur=i+1; render(); toast(`${o.nm} 학생 내용을 저장했습니다`); const h=document.getElementById(last?'ra-s3':'ra-edh'); if(h){ h.tabIndex=-1; h.focus({preventScroll:true}); } })
        .catch(e=>{ U.raBusy=''; render(); toast(e.message); }); return false; }
    case 'raactsave': { const A=[0,1,2,3,4,5].map(j=>({n:String((document.getElementById('ra-an'+j)||{}).value||'').trim().slice(0,10),t:String((document.getElementById('ra-at'+j)||{}).value||'').replace(/\s+/g,' ').trim().slice(0,24)})).filter(x=>x.t);
      raCurSync(); RA_D.acts=A; U.raActEd=true; U.raBusy='raactsave'; render(); const K=raKw(); raPut('kw',{s:K.s,g:K.g,acts:A}).then(()=>{ U.raBusy=''; render(); toast('결과표에 들어갈 활동을 저장했습니다'); }).catch(e=>{ U.raBusy=''; render(); toast(e.message); }); return false; }
    case 'rabig': raCurSync(); U.raBig=true; render(); raFocusDlg(); return false;
    case 'rabigx': U.raBig=false; raUnDlg(); render(); { const b=document.querySelector('[data-act="rabig"]'); if(b) b.focus(); } return false;
    case 'radlgx': U.raDlg=null; raUnDlg(); render(); { const b=document.querySelector('[data-act="rapdf"]'); if(b) b.focus(); } return false;
    case 'rapdf': { const k=el.dataset.v==='b'?'b':'c', n=RA_D.stu.filter(x=>x.ok).length; if(!n){ toast('작성을 마친 학생이 없습니다'); return false; }
      if(n<RA_D.stu.length&&!confirm(`작성을 마치지 않은 학생 ${RA_D.stu.length-n}명은 빠집니다. 작성을 마친 ${n}명만 내려받을까요?`)) return false;
      U.raBusy='rapdf'+k; U.raProg='PDF 도구를 불러오는 중…'; render();
      const fn=`${shortSch(r.school)}_${clsName(r)}_활동결과표_${k==='b'?'흑백':'컬러'}.pdf`.replace(/[\\/:*?"<>|]/g,'_');
      raPdf(r,k==='b',(a,b)=>{ U.raProg=`만드는 중 ${a}/${b}…`; const x=document.querySelector(`[data-act="rapdf"][data-v="${k}"]`); if(x) x.innerHTML=`<span class="ra-spn" aria-hidden="true"></span>${U.raProg}`; })
        .then(blob=>{ raSave(blob,fn); U.raBusy=''; U.raProg=''; U.raDlg={k,fn,n}; RA_D.d.dl={...(RA_D.d.dl||{}),[k]:raNowS()}; render(); raFocusDlg(); raPut('dl',k).catch(()=>{}); })
        .catch(e=>{ U.raBusy=''; U.raProg=''; render(); toast(e.message||'PDF를 만들지 못했습니다'); }); return false; }
    case 'radel': { if(!confirm(`${shortSch(r.school)} ${clsName(r)}의 학생 정보(명단 · 성취 정도 · 의견)를 모두 삭제할까요?\n삭제하면 되살릴 수 없습니다. 내려받은 파일은 그대로 남습니다.`)) return false;
      U.raBusy='radel'; render(); raPut('del').then(()=>{ const id=U.ra; raUnDlg(); raClose(); U.tmCls=id; render(); toast('학생 정보를 모두 삭제했습니다'); })
        .catch(e=>{ U.raBusy=''; render(); toast(e.message); }); return false; }
  }
}
/* 입력 · 파일 · 키보드 · 창 바깥 누르면 닫기 */
document.addEventListener('click',e=>{ const t=e.target; if(t&&t.classList&&t.classList.contains('ra-dlg')&&t.dataset.x){ e.preventDefault(); raAct(t.dataset.x,t); } });
document.addEventListener('input',e=>{ const t=e.target; if(!t.closest||!t.closest('.ra')) return; const k=t.dataset.ra;
  if(t.id==='ra-txt'){ S.ui.raTxt=t.value; const c=document.getElementById('ra-txtc'), N=raTxtNames(t.value).length, cap=+(c&&c.dataset.cap)||0; if(c){ c.className='ra-msg '+(N&&cap&&N!==cap?'wn':N?'ok':''); c.textContent=!N?'아직 명단이 없습니다':!cap?`${N}명`:N===cap?`${N}명 · 확정 인원 ${cap}명과 같습니다`:`${N}명 · 확정 인원(${cap}명)과 ${Math.abs(cap-N)}명 차이가 납니다`; }
    const go=document.querySelector('[data-act="rago1"]'); if(go) go.disabled=!N; return; }
  if(k==='op'){ const o=RA_D&&RA_D.stu[S.ui.raCur||0]; if(!o) return; o.op=t.value.slice(0,RA_OPMAX); o.ed=true; RA_D.dirty.add(S.ui.raCur||0); const c=document.getElementById('ra-opc'); if(c) c.innerHTML=`<b>${o.op.length}</b> / ${RA_OPMAX}자`;
    clearTimeout(raAct.pvT); raAct.pvT=setTimeout(()=>{ const m=document.querySelector('.ra-mini-in'); if(m) m.innerHTML=raSheet(raRow(),o,false); },300); } });
document.addEventListener('change',e=>{ const t0=e.target; if(t0&&t0.dataset&&t0.dataset.raTp){ S.ui.raTp=t0.value; if(RA_D&&RA_D.rid==='TEST'){ RA_D.kw=null; RA_D.acts=null; } return; } });
document.addEventListener('change',e=>{ const t=e.target; if(!t.closest||!t.closest('.ra')) return; const k=t.dataset.ra, U=S.ui;
  if(k==='pick'){ raGoStu(+t.value); return; }
  if(k==='col'&&U.raFile){ U.raFile.col=+t.value; render(); const s=document.getElementById('ra-col'); if(s) s.focus(); return; }
  if(k==='file'){ const f=t.files&&t.files[0]; if(!f) return; U.raFileErr='';
    f.arrayBuffer().then(buf=>{ const isX=/\.(xlsx|xls|csv)$/i.test(f.name), isH=/\.(hwp|hwpx)$/i.test(f.name);
      if(!isX&&!isH) throw new Error('엑셀(xlsx) 또는 한글(hwp · hwpx) 파일만 읽을 수 있습니다.');
      U.raFile=isX?raXlsx(buf,f.name):raHwp(buf,f.name); U.raWay=U.raFile.kind; render(); const b=document.querySelector('[data-act="rago1f"]'); if(b&&!b.disabled) b.focus(); })
      .catch(err=>{ U.raFileErr=err.message||'파일을 읽지 못했습니다'; U.raFile=null; render(); }); } });
document.addEventListener('keydown',e=>{ const t=e.target; if(!t.closest) return;
  if(e.key==='Escape'&&document.querySelector('.ra-dlg')){ const x=document.querySelector('.ra-dlg [data-ra-first]'); if(x){ e.preventDefault(); x.click(); } return; }
  if(e.key==='Tab'){ const d=document.querySelector('[data-ra="dlg"]'); if(d){ const F=[...d.querySelectorAll('button,[href],input,select,textarea')].filter(x=>!x.disabled); if(!F.length) return; const a=F[0], b=F[F.length-1];
    if(!d.contains(document.activeElement)){ e.preventDefault(); a.focus(); } else if(e.shiftKey&&document.activeElement===a){ e.preventDefault(); b.focus(); } else if(!e.shiftKey&&document.activeElement===b){ e.preventDefault(); a.focus(); } return; } }
  if(!t.closest('.ra')&&!t.closest('.ra-mp')) return;
  if(t.id==='ra-addi'&&e.key==='Enter'){ e.preventDefault(); const b=document.querySelector('[data-act="raaddok"]'); if(b) b.click(); return; }
  const arrow={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key]; if(!arrow) return;
  if(t.classList.contains('ra-segb')){ e.preventDefault(); const L=[...t.parentElement.querySelectorAll('.ra-segb')], i=L.indexOf(t), n=L[(i+arrow+L.length)%L.length]; if(n){ L.forEach(x=>x.tabIndex=-1); n.tabIndex=0; n.focus(); } return; }
  if(t.classList.contains('ra-lvb')){ e.preventDefault(); const j=+t.dataset.j, v=(+t.dataset.v+arrow+3)%3, b=document.querySelector(`.ra-lvb[data-j="${j}"][data-v="${v}"]`); if(b) b.click(); return; }
  if(t.classList.contains('ra-st')&&(e.key==='ArrowDown'||e.key==='ArrowUp')){ e.preventDefault(); const L=[...document.querySelectorAll('.ra-st')], i=L.indexOf(t), n=L[Math.max(0,Math.min(L.length-1,i+arrow))]; if(n&&n!==t){ L.forEach(x=>x.tabIndex=-1); n.tabIndex=0; n.focus(); } return; } });

/* ── 기준정보 › 사업별 운영 규칙: 사업마다 끔 · 선택(시범) · 필수 (바꿀 때마다 한 번 더 확인 · 저장 중 표시) ── */
function raModePanel(){ if(S.adminOrg) return ''; const L=bizListC(), busy=S.ui.raModeBusy||'';
  return `<div class="panel ra-mp"><h2>사업별 운영 규칙</h2>
    <section class="ra-mps" aria-labelledby="ra-mph"><h3 id="ra-mph">활동 결과표 <span class="small muted">강사가 마지막 수업일에 학생에게 나눠 주는 결과표</span></h3>
    <div class="ra-mpl">${L.map(b=>{ const m=raModeOf(b.k), sv=busy===b.k;
      return `<div class="ra-mpr"><span class="ra-mpn" id="ra-mp-${esc(b.k)}">${esc(b.name||b.k)}</span><div class="ra-seg" role="radiogroup" aria-labelledby="ra-mp-${esc(b.k)}">${RA_MODES.map(([v,t])=>`<button type="button" role="radio" aria-checked="${m===v}" tabindex="${m===v?0:-1}" class="ra-segb ${v}" data-act="ramode" data-k="${esc(b.k)}" data-v="${v}"${busy?' disabled':''}>${t}</button>`).join('')}</div>
        <span class="ra-mpd small${sv?'':' muted'}" aria-live="polite">${sv?'<span class="ra-spn" aria-hidden="true"></span>저장하는 중…':esc((RA_MODES.find(x=>x[0]===m)||RA_MODES[0])[2])}</span></div>`; }).join('')}</div>
    <p class="small muted ra-mpf">「끔」이면 강사 화면에 보이지 않고 저장도 받지 않습니다. 이미 저장된 학생 정보는 그대로 두며 정해진 날 자동 삭제됩니다.</p></section>${raTestPanel()}${typeof rkPanel==='function'?rkPanel():''}</div>`; }
/* 시험 계정 고르기 (최대 10명 · 넣고 뺄 때마다 바로 저장 · 빼기는 한 번 더 확인) */
const RA_TMAX = 10;
function raTestPanel(){ const ids=(S.resTest||[]).filter(Boolean), T=id=>(S.instructors||[]).find(t=>t.id===id), q=String(S.ui.raTq||'').replace(/\s/g,''), busy=S.ui.raTsBusy;
  const hits=q?(S.instructors||[]).filter(t=>t&&t.id&&!ids.includes(t.id)&&(String(t.name||'').replace(/\s/g,'').includes(q)||digits(t.phone).slice(-4)===q||digits(t.phone).includes(q.replace(/\D/g,'')||'#'))).slice(0,6):[];
  return `<section class="ra-mps ra-tsp" aria-labelledby="ra-tsh2"><h3 id="ra-tsh2">시험 계정 <span class="small muted">최대 ${RA_TMAX}명</span>${busy?' <span class="small" role="status"><span class="ra-spn" aria-hidden="true"></span>저장하는 중…</span>':''}</h3>
    <p class="small muted">지정한 강사는 사업 설정 · 기한과 관계없이 강사 포털 「내 수업」에서 「시험초등학교 · 시험반」으로 활동 결과표를 만들어 볼 수 있습니다. 시험 기록은 수업 서류 · 현황에서 빠지고 14일 뒤 자동 삭제됩니다.</p>
    <div class="ra-tch"${ids.length?' role="list" aria-label="지정한 시험 계정"':''}>${ids.map(id=>{ const t=T(id); return `<span class="ra-tc" role="listitem"><b>${esc(t?t.name:id)}</b>${t&&t.phone?` <span class="small muted">${esc(fmtPhone(t.phone))}</span>`:''}<button type="button" class="btn sm ghost" data-act="ratsdel" data-v="${esc(id)}"${busy?' disabled':''} aria-label="${esc(t?t.name:id)} 시험 계정에서 빼기">빼기</button></span>`; }).join('')||'<span class="small muted">지정한 시험 계정이 없습니다.</span>'}</div>
    ${ids.length<RA_TMAX?`<div class="ra-tq"><label class="sr-only" for="ra-tq">시험 계정으로 넣을 강사 찾기</label><input id="ra-tq" type="search" value="${esc(S.ui.raTq||'')}" placeholder="강사 이름 · 전화번호 뒤 4자리" autocomplete="off" spellcheck="false">
     ${q?`<ul class="ra-tqr" aria-label="찾은 강사">${hits.map(t=>`<li><span><b>${esc(t.name)}</b> <span class="small muted">${esc(fmtPhone(t.phone||''))}</span></span><button type="button" class="btn sm" data-act="ratsadd" data-v="${esc(t.id)}"${busy?' disabled':''}>넣기</button></li>`).join('')||'<li class="small muted">찾은 강사가 없습니다.</li>'}</ul>`:''}</div>`:''}</section>`; }
function raTestSet(next,msg){ const prev=S.resTest; S.resTest=next; S.ui.raTsBusy=true; S.ui.raTq=''; render();
  const done=()=>{ S.ui.raTsBusy=false; render(); toast(msg); const x=document.getElementById('ra-tq'); if(x) x.focus(); };
  if(typeof saveNow==='function') saveNow().then(done,e=>{ S.resTest=prev; S.ui.raTsBusy=false; render(); toast('저장하지 못했습니다 · '+(e&&e.message||e)); }); else { save(); setTimeout(done,600); } }
document.addEventListener('input',e=>{ const t=e.target; if(t&&t.id==='ra-tq'){ S.ui.raTq=t.value; clearTimeout(raTestSet.qt); raTestSet.qt=setTimeout(()=>{ const k=formKeep(); render(); formRestore(k); },200); } });
function raModeSet(k,v){ const cur=raModeOf(k); if(cur===v) return; const nm=(bizListC().find(b=>b.k===k)||{}).name||k, lab=x=>(RA_MODES.find(y=>y[0]===x)||[])[1];
  const warn=v==='req'?'\n필수로 바꾸면 마지막 수업일까지 만들지 않은 학급은 수업 서류 미제출로 표시됩니다.':v==='off'?'\n끄면 강사 화면에서 바로 사라지고, 쓰던 강사도 더 저장할 수 없습니다.':'';
  if(!confirm(`${nm} 사업의 활동 결과표를 「${lab(cur)}」에서 「${lab(v)}」(으)로 바꿀까요?${warn}`)) return;
  S.resMode={...(S.resMode||{}),[k]:v}; S.ui.raModeBusy=k; render();
  const done=()=>{ S.ui.raModeBusy=''; render(); toast(`${nm} · 활동 결과표를 「${lab(v)}」(으)로 저장했습니다`); const b=document.querySelector(`.ra-segb[data-k="${k}"][data-v="${v}"]`); if(b) b.focus(); };
  if(typeof saveNow==='function') saveNow().then(done,e=>{ S.ui.raModeBusy=''; render(); toast('저장하지 못했습니다 · '+(e&&e.message||e)); }); else { save(); setTimeout(done,600); } }
