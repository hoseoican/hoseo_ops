/* ===================== 10 컨소시엄 관리: 참여대학 마일스톤 · 운영 보고 · 공문 · 성실도 · 분기 판정 =====================
   설정(서버 settings): consCfg(평가 기준) · consOrg[대학](대학 제출 자료, 대학 관리자는 자기 대학만 저장) · gongmun(공문) · consJudge[분기][대학](위원회 판정 · 수기 조정)
   사업 연도: 3월 ~ 다음 해 2월. 1분기 3~5월, 2분기 6~8월, 3분기 9~11월, 4분기 12~2월 */
const CS_UNIVS = () => ORGS.filter(o=>o!=='미지정');
/* 마일스톤: [저장 번호, 분기, 이름, 근거 예시, 입력(ox=O/X, n=횟수, c=건수, cls=학급 수), 운영 목록 자동(시기 또는 '학교밖'), {ex:연도 = 그해 점수 미반영}]
   배열 순서 = 화면·양식 순서, 연번은 이 순서로 매김. 저장 번호(첫 칸)는 입력값 키라 바꾸지 않음(2026-11-25 개편: 27~33 추가, 1번은 2번에 합침 → alias)
   시기 「매칭·운영 개시」: 대학이 O/X를 안 골랐으면 운영 목록에 그 시기 학급이 있고 첫 수업일이 지났을 때 자동 O */
const CS_MILES = [
 [2,1,'1학기 매칭·운영 개시','운영 확정·강사 배치 학급 등록, 첫 수업 시작(운영현황)','ox','1학기',{alias:1}],[27,1,'1학기 사전 검사 실시','사전 검사 결과(참여 학생)','ox','',{ex:2026}],[3,1,'강사 연수 1차 실시(프로그램)','이수자 명단 등록','ox'],[4,1,'현장 모니터링 1회 이상','모니터링 보고서','n'],[28,1,'학교밖 프로그램 운영','학교밖 운영 학급(기관·집합교육 포함) · 운영 결과보고·출결 등록','cls','학교밖',{ex:2026}],[5,1,'민원 대응 결과보고','민원 및 대응 결과보고','c'],
 [6,2,'신규 프로그램 지도안·교구 확정','지도안 파일 등록','ox'],[29,2,'1학기 사후 검사 실시','사후 검사 결과(참여 학생)','ox','',{ex:2026}],[7,2,'1학기 만족도 조사 실시(학교·학교밖)','만족도 조사 결과 보고','ox'],[8,2,'여름방학 매칭·운영 개시','운영 확정·강사 배치 학급 등록, 첫 수업 시작(운영현황)','ox','여름방학'],[30,2,'여름방학 만족도 조사 실시(학교·학교밖)','만족도 조사 결과 보고','ox','',{ex:2026}],[9,2,'현장 모니터링 1회 이상','모니터링 보고서','n'],[11,2,'학교밖 프로그램 운영','학교밖 운영 학급(기관·집합교육 포함) · 운영 결과보고·출결 등록','cls','학교밖'],[10,2,'민원 대응 결과보고','민원 및 대응 결과보고','c'],
 [12,3,'2학기 매칭·운영 개시','운영 확정·강사 배치 학급 등록, 첫 수업 시작(운영현황)','ox','2학기'],[31,3,'2학기 사전 검사 실시','사전 검사 결과(참여 학생)','ox','',{ex:2026}],[13,3,'강사 연수 2차 실시(프로그램)','이수자 명단 등록','ox'],[14,3,'대학별 협의체 협회의 운영','결과보고서','ox'],[15,3,'외부기관 컨설팅 운영','결과보고서','n'],[16,3,'현장 모니터링 1회 이상','모니터링 보고서','n'],[18,3,'학교밖 프로그램 운영','학교밖 운영 학급(기관·집합교육 포함) · 운영 결과보고·출결 등록','cls','학교밖'],[19,3,'프로그램 전문가 검토 진행','전문가 검토 의견서·반영 결과','n'],[17,3,'민원 대응 결과보고','민원 및 대응 결과보고','c'],
 [32,4,'2학기 사후 검사 실시','사후 검사 결과(참여 학생)','ox'],[20,4,'2학기 만족도 조사 실시(학교·학교밖)','만족도 조사 결과 보고','ox'],[21,4,'겨울방학 매칭·운영 개시','운영 확정·강사 배치 학급 등록, 첫 수업 시작(운영현황)','ox','겨울방학'],[33,4,'겨울방학 만족도 조사 실시(학교·학교밖)','만족도 조사 결과 보고','ox'],[22,4,'프로그램 고도화 최종본 제출','최종 지도안·개선이력','ox'],[23,4,'프로그램 전문가 검토 진행','전문가 검토 의견서·반영 결과','n'],[24,4,'학교밖 프로그램 운영','학교밖 운영 학급(기관·집합교육 포함) · 운영 결과보고·출결 등록','cls','학교밖'],[25,4,'민원 대응 결과보고','민원 및 대응 결과보고','c'],[26,4,'결과보고 및 정산 완료','결과보고서·정산서','ox']];
const CS_MNO = Object.fromEntries(CS_MILES.map((d,i)=>[d[0],i+1]));   /* 저장 번호 → 연번 */
const csMCnt = d => !(d[6]&&d[6].ex===csYear());   /* 그해 점수(진행률)에 넣는 항목인가 */
const csMQ = iso => { const m=+String(iso||'').slice(5,7); return !m?0:m>=3&&m<=5?1:m<=8&&m>=6?2:m>=9&&m<=11?3:4; };
const csMUnit = d => d[4]==='c'?'건':d[4]==='cls'?'학급':'회';
const CS_QN = ['','1분기 (3~5월)','2분기 (6~8월)','3분기 (9~11월)','4분기 (12~2월)'];
const CS_BUD = ['인건비','장학금','교육·연구 프로그램 개발·운영비','교육·연구 환경개선비','실험·실습 장비 및 기자재 구입·운영비','성과 활용·확산 지원비','그 밖의 사업운영 경비','간접비'];
const CS_PER = ['1학기','여름방학','2학기','겨울방학','학교밖','한마당','집합형(외부)','집합형(캠퍼스)'];
/* 운영 보고 양식(1. 프로그램 운영 현황표): 학교·학교밖 × 1학기·여름방학·2학기·겨울방학. 학교밖은 시작 월로 시기를 나눔 */
const CS_SEAS = ['1학기','여름방학','2학기','겨울방학'];
const CS_OPROWS = [...CS_SEAS.map(x=>['학교',x]),...CS_SEAS.map(x=>['학교밖',x])];
const csOutSeason = r => { const m=+String(r.start||'').slice(5,7); return !m?'':m>=3&&m<=6?'1학기':m<=8?'여름방학':m<=11?'2학기':'겨울방학'; };
function csOpAuto(o,g,per){ const L=csAutoCls(o,null); if(!L) return null; return stSum(L.filter(r=>g==='학교'?r.period===per:(r.period==='학교밖'&&csOutSeason(r)===per))); }
function csOpVal(o,q,g,per){ const x=((((csOrgR(o).rep||{})[q])||{}).op2||{})[g+'|'+per]||{}, a=csOpAuto(o,g,per)||{cls:0,ses:0,stu:0}, v=k=>x[k]!=null&&x[k]!==''?+x[k]:(+a[k]||0); return {cls:v('cls'),ses:v('ses'),stu:v('stu'),own:['cls','ses','stu'].some(k=>x[k]!=null&&x[k]!=='')}; }
const csUS = o => orgShort(o).replace(/대$/,'');
const CS_JL = {g:'Green(정상)',y:'Yellow(주의)',r:'Red(지원)',n:'-'};
const CS_DEVST = ['','완료','진행 중','예정'];
/* 운영 보고 3. 프로그램 개발: 7번 탭(프로그램 개발) 그 대학 프로그램에서 자동으로 만듦. 제출하면 그때 내용(devSnap)으로 고정 */
/* 대학연합 프로그램(우리 고장 탐험놀이·우리 충남 탐험놀이)은 호서대가 관리 → 호서대 운영 보고에 넣음 */
function csDevAuto(o){ const u=orgShort(o)||o, hs=u===(orgShort(MY_ORG)||'호서대'), st=(r,k)=>(r.docs||{})[k]?'완료':r.stage==='미착수'?'예정':'진행 중';
  return kitDB().dev.filter(r=>(r.biz||'anchor')==='anchor'&&!r.gone&&r.stage!=='삭제'&&devKindY(r)!=='기존 운영'&&(r.univ===u||(hs&&/^대학\s*연합$/.test(r.univ||'')))).sort((a,b)=>(a.univ===u?0:1)-(b.univ===u?0:1)||a.name.localeCompare(b.name,'ko'))
   .map(r=>({name:devName(r)+(r.univ===u?'':' (대학연합)'),kind:devKindY(r),plan:st(r,'plan'),lesson:st(r,'lesson'),ppt:st(r,'ppt'),note:[r.term,r.memo].filter(Boolean).join(' · ')})); }
/* 대학 담당자 검토 완료: 확인한 목록의 지문(sig)을 남기고, 7번 탭이 바뀌면 다시 확인하게 함 */
const csDevSig = L => { const t=JSON.stringify(L||[]); let h=0; for(let i=0;i<t.length;i++) h=(h*31+t.charCodeAt(i))|0; return String(L.length)+'.'+(h>>>0).toString(36); };
/* 지문은 목록 구성(프로그램명 · 구분)만 봄: 진행 상태 · 메모가 바뀌어도 검토가 풀리지 않게. 7번 자료를 아직 못 불러왔으면 판단하지 않음 */
const csDevSig2 = L => csDevSig((L||[]).map(x=>[x.name,x.kind]));
/* 제출 때 고정한 목록: 비어 있으면(7번 자료를 못 불러온 채 제출) 고정으로 보지 않고 지금 7번 탭 내용을 씀 */
const csSnapOn = R => !!(R&&R.subAt&&Array.isArray(R.devSnap)&&R.devSnap.length);
function csDevOkState(o,q){ const R=((csOrgR(o).rep||{})[q])||{}, k=R.devOk;
  if(csSnapOn(R)) return {ok:true,k:k&&k.at?k:{at:R.subAt,by:'제출 때'}};
  if(!k||!k.at) return {ok:false};
  const D=kitDB(); if(!D.loaded||D.cached||k.v!==2) return {ok:true,k};
  const ch=k.sig!==csDevSig2(csDevAuto(o)); return {ok:!ch,k,changed:ch}; }
function csDevOf(o,q){ const R=((csOrgR(o).rep||{})[q])||{}; return csSnapOn(R)?R.devSnap:csDevAuto(o); }
const kitEnsure = () => new Promise(res=>{ const ok=()=>kitDB().loaded&&!kitDB().cached; if(ok()) return res(); kitLoad(); let n=0; const t=setInterval(()=>{ if(ok()||++n>150){ clearInterval(t); res(); } },100); });
const CS_SIG = {g:['Green 정상','cs-g'],y:['Yellow 주의','cs-y'],r:['Red 지원','cs-r'],n:['판정 전','cs-n']};
const CS_GKINDS = {univ:[['meet','협의회 참석 요청'],['perf','운영 실적 입력 요청'],['work','업무 진행 협조'],['sub','제출 협조 요청'],['etc','기타']],school:[['op','운영 협조 요청'],['sat','만족도 조사 협조'],['att','출석부 제출 협조'],['etc','기타']]};
const CS_DEF = () => ({pen:{gong:2,mile:2,meet:1},base:100,cut:85,mileDay:25,mileDue:{},mileFrom:csYm(),sender:'앵커늘봄총괄센터장',docPre:'앵커늘봄총괄센터',tel:'041-423-2420',mail:'',fiscal:''});
const csToday = () => kstNow().slice(0,10);
const csYm = () => kstNow().slice(0,7);
const csCfg = () => { const d=CS_DEF(), c=S.consCfg||{}; return {...d,...c,pen:{...d.pen,...(c.pen||{})},mileDue:{...(c.mileDue||{})}}; };
const csYear = () => { const c=S.consCfg||{}; if(c.fiscal) return +c.fiscal; const [y,m]=csToday().split('-').map(Number); return m>=3?y:y-1; };
const csQMonths = q => { const Y=csYear(), ms={1:[3,4,5],2:[6,7,8],3:[9,10,11],4:[12,13,14]}[q]; return ms.map(m=>m>12?`${Y+1}-${String(m-12).padStart(2,'0')}`:`${Y}-${String(m).padStart(2,'0')}`); };
const csQOf = d => { if(!d) return 0; const ym=String(d).slice(0,7); for(let q=1;q<=4;q++) if(csQMonths(q).includes(ym)) return q; return 0; };
/* 마일스톤 입력을 연 분기(관리자가 정함, 연도별 consCfg.mileQ[연도]). 정하지 않았으면 이번 분기(2026년은 3분기까지) */
const csMileQ = () => { const m=+((csCfg().mileQ||{})[csYear()]); return m>=1&&m<=4?m:csYear()===2026?Math.min(3,csQNow()):csQNow(); };
const csQNow = () => csQOf(csToday())||(csToday()<`${csYear()}-03`?1:4);
const csOrgD = o => { S.consOrg=S.consOrg||{}; return S.consOrg[o]=S.consOrg[o]||{}; };
const csOrgR = o => (S.consOrg||{})[o]||{};
const csMine = () => S.adminOrg||'';
const csUnivList = () => csMine()?[csMine()]:CS_UNIVS();
const csSig = k => `<span class="cs-sig ${CS_SIG[k][1]}"><i></i>${CS_SIG[k][0]}</span>`;
const csRateC = p => p==null?'':p>=90?'lv-ok':p>=70?'lv-warn':'lv-crit';
const csPct = (a,b) => b>0?Math.round(a/b*1000)/10:null;
const csFmtD = d => { if(!d) return ''; const [y,m,dd]=d.split('-'); return `${+m}.${+dd}(${DOWS[dowOf(d)]})`; };
const csGong = () => (S.gongmun&&S.gongmun.items)||[];
/* 마일스톤 완료 판단: O, 또는 횟수 · 건수 입력(민원은 0건도 완료) */
/* 운영 목록 자동값: 시기 이름이면 그 시기 학급, '학교밖'이면 그 분기(시작 월)에 운영한 학교밖 학급 */
function csMAuto(o,d){ if(!d[5]||!o) return null; const L=csAutoCls(o,d[5]==='학교밖'?'학교밖':d[5]); if(!L) return null; return d[5]==='학교밖'?L.filter(r=>csMQ(r.start)===d[1]):L; }
/* 실적 값: 입력값, 없으면(학급 수 항목) 운영 목록 자동값 */
function csMV(it,d,o){ const v=it&&it.v; if(v!=null&&v!=='') return v;
  if(d[6]&&d[6].alias&&o){ const a0=((csOrgR(o).mile||{})[d[6].alias]||{}).v; if(a0==='O'||a0==='X') return a0; }
  if(d[4]==='cls'){ const a=csMAuto(o,d); return a?String(a.length):''; }
  if(d[4]==='ox'&&d[5]&&d[5]!=='학교밖'){ const a=csMAuto(o,d), t=csToday(); return a&&a.some(r=>r.start&&r.start<=t)?'O':''; }
  return ''; }
function csMileDone(it,def,o){ const v=csMV(it,def,o); if(def[4]==='ox') return v==='O'; if(def[4]==='c') return v!==''&&v!=null&&!isNaN(+v); return +v>=1; }
let CS_CLS_MEMO=null;
function csAutoCls(o,per){ if(!S.stats||!S.stats.ds) return null; try{ const L=stAllRaw(), y=csYear();
  if(!CS_CLS_MEMO||CS_CLS_MEMO.L!==L||CS_CLS_MEMO.y!==y){ const m={}; L.forEach(r=>{ if(r.year===y) (m[r.org]=m[r.org]||[]).push(r); }); CS_CLS_MEMO={L,y,m}; }
  const A=CS_CLS_MEMO.m[o]||[]; return per?A.filter(r=>r.period===per):A.slice(); }catch(e){ return null; } }
function csProg(o,q){ q=Math.min(q,csMileQ()); const M=csOrgR(o).mile||{}, need=CS_MILES.filter(d=>d[1]<=q&&csMCnt(d)), done=need.filter(d=>csMileDone(M[d[0]],d,o)).length; return {done,need:need.length,p:csPct(done,need.length)}; }
function csGoal(o,q){ const J=((S.consJudge||{})[q]||{})[o]||{}, R=((csOrgR(o).rep||{})[q])||{};
  const t=+(stTarget1(csYear(),o).cls)||0, L=csAutoCls(o), auto=L&&t?csPct(L.length,t):null;
  const v=J.goal!=null&&J.goal!==''?+J.goal:R.goal!=null&&R.goal!==''?+R.goal:auto; return {p:v,auto,kpi:t,n:L?L.length:null,src:J.goal!=null&&J.goal!==''?'위원회 수정':R.goal!=null&&R.goal!==''?'대학 입력':auto!=null?'자동':'' }; }
/* 예산은 원 단위(budWon). 예전에 천원 단위로 넣은 보고는 1,000을 곱해 원으로 봄.
   단, 표시가 없어도 합계가 천만 이상이면(천원으로 보면 100억 이상) 이미 원 단위로 넣은 것으로 봄 */
function csBudM(R){ R=R||{}; if(R.budWon) return 1; const B=R.bud||{}; let t=0; CS_BUD.forEach(k=>{ const x=B[k]||{}; t=Math.max(t,+x.b||0,+x.s||0); }); return t>=1e7?1:1000; }
function csBudW(R){ R=R||{}; const B=R.bud||{}, m=csBudM(R), o={}; CS_BUD.forEach(k=>{ const x=B[k]||{}; o[k]={...x,b:x.b===''||x.b==null?x.b:Math.round((+x.b||0)*m),s:x.s===''||x.s==null?x.s:Math.round((+x.s||0)*m)}; }); return o; }
function csBud(o,q){ const B=csBudW(((csOrgR(o).rep||{})[q])||{}); let b=0,s=0; CS_BUD.forEach(k=>{ b+=+((B[k]||{}).b)||0; s+=+((B[k]||{}).s)||0; }); return {b,s,p:b?csPct(s,b):null}; }
/* 성실도: 100점에서 감점(공문 회신 기한 지남 · 점검표 마감 지남 · 협의회 불참) + 수기 조정 */
function csMileDueOf(m){ const c=csCfg(); return c.mileDue[m]||`${m}-${String(c.mileDay||25).padStart(2,'0')}`; }
function csPen(o,q){ const c=csCfg(), t=csToday(), out=[];
  csGong().forEach(g=>{ if(g.tgt!=='univ') return; (g.rc||[]).forEach(r=>{ if(r.name!==o||r.ex) return;
      if(g.reply&&g.due&&csQOf(g.due)===q){ const late=r.rep?r.rep>g.due:t>g.due; if(late) out.push({k:'gong',pts:c.pen.gong,t:`공문 회신 기한 지남 · ${g.title}`}); }
      if(g.kind==='meet'&&r.absent&&csQOf(g.meetDate||g.due||g.sent)===q) out.push({k:'meet',pts:c.pen.meet,t:`협의회 불참 · ${g.title}`}); }); });
  const sub=csOrgR(o).sub||{}; csQMonths(q).forEach(m=>{ if(m<(c.mileFrom||'0000')||m>csYm()) return; const due=csMileDueOf(m), s=sub[m]; if(s?String(s).slice(0,10)>due:t>due) out.push({k:'mile',pts:c.pen.mile,t:`${+m.slice(5)}월 마일스톤 점검표 마감(${csFmtD(due)}) 지남`}); });
  const J=((S.consJudge||{})[q]||{})[o]||{}, adj=+J.adj||0, score=Math.round((c.base-out.reduce((a,x)=>a+x.pts,0)+adj)*10)/10;
  return {list:out,adj,adjWhy:J.adjWhy||'',score}; }
function csAuto(o,q){ const g=csGoal(o,q).p, p=csProg(o,q).p, b=csBud(o,q).p, P=csPen(o,q), c=csCfg(), why=[];
  const rs=[g,p,b]; if(rs.some(x=>x==null)) return {k:'n',why:['3률 중 입력되지 않은 값이 있음'],P};
  const mn=Math.min(...rs); let k=mn>=90?'g':mn>=70?'y':'r'; if(k!=='g') why.push(`최저 ${mn}%`);
  const prev=q>1?csFinal(o,q-1):''; if(k==='y'&&prev==='y'){ k='r'; why.push('2분기 연속 Yellow'); }
  if(P.score<c.cut&&k!=='r'){ k=k==='g'?'y':'r'; why.push(`성실도 ${P.score}점 (${c.cut}점 미만)`); }
  return {k,why,P}; }
/* 판정이 「판정 전」인 이유: 세 값 중 빈 것 */
function csWhyNone(o,q){ if(csFinal(o,q)!=='n') return ''; const m=[csGoal(o,q).p==null&&'목표 달성률',csProg(o,q).p==null&&'사업 진행률',csBud(o,q).p==null&&'예산 집행률(운영 보고)'].filter(Boolean); return m.length?`<div class="small lv-warn">${q}분기 ${m.join(' · ')} 비어 있음</div>`:''; }
function csFinal(o,q){ const J=((S.consJudge||{})[q]||{})[o]||{}; return J.fin||(q>=1?csAuto(o,q).k:'n'); }
