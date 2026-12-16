/* ---------- state ---------- */
let S;
let cid=0;
const newCond=(text,kind,opt={})=>({id:'c'+(++cid)+Math.random().toString(36).slice(2,6),text,kind,per:opt.per??'',min:opt.min??'',minPer:opt.minPer??2,verify:!!opt.verify,required:opt.required!==false,unit:opt.unit||'대',note:opt.note||''});
const COND_KINDS={check:'예/아니오',qty:'수량',ack:'안내 확인',rule:'운영 규칙(연속 차시)'};
/* 「1권역 늘봄학교 프로그램 카드(2026-동계)」 요청사항 기준 */
const RULE2='1교시씩 2개반 교차 운영 불가 · 1개반 2차시 연속 운영';
const RULE2_NOTE='예) 1교시 A반 20명, 2교시 B반 20명처럼 반을 바꿔 1차시씩 운영 → 불가 / A반 20명이 1~2교시 연속 2차시 운영 → 가능';
const C={
  rule:()=>newCond(RULE2,'rule',{minPer:2,note:RULE2_NOTE}),
  desk:()=>newCond('학생용 책상 준비','check'),
  pc:()=>newCond('강사 수업용 PC + 모니터 준비','check'),
  deskpc:()=>newCond('책상 및 강사 수업용 PC + 모니터 준비','check'),
  tablet:()=>newCond('학생 1인당 태블릿 1대 학교 지원 (미지원 시 운영 불가)','qty',{per:1,verify:true}),
  gym:()=>newCond('강당·체육관 등 넓은 공간 (다목적실, 스포츠 활동실 가능)','check'),
  gymFree:()=>newCond('강당·체육관 외 장소라면 책상·의자 등 거치 물품이 없는 공간','check'),
  allergy:()=>newCond('참여 학생 털 알레르기 여부 확인 완료','check',{verify:true}),
  pot:()=>newCond('화분을 두고 관찰할 수 있는 야외 공간','check')
};
function defaultPrograms(){
  const P=[
    ['컬러톡! 한국사 코딩','교과교육',MY_ORG,10,()=>[C.rule(),C.desk(),C.pc(),C.tablet()]],
    ['상상톡톡 레고사이언스','창의과학',MY_ORG,5,()=>[C.rule(),C.desk(),C.pc(),C.tablet()]],
    ['그림책 비밀탐정단','학교적응정서',MY_ORG,13,()=>[C.rule(),C.desk(),C.pc()]],
    ['쑥쑥 놀이체육','체육',MY_ORG,12,()=>[C.pc()]],
    ['우리 충남 탐험 놀이','인문사회',MY_ORG,10,()=>[C.rule(),C.desk(),C.pc()]],
    ['레고 모션랩','창의과학','상명대학교',10,()=>[C.rule(),newCond('책상 및 활동 공간 제공','check'),newCond('레고 교구 보관 공간 제공','check')]],
    ['상상on! 아트공방','문화예술','상명대학교',20,()=>[C.rule(),newCond('재료를 펼쳐 놓을 수 있는 책상 및 충분한 활동 공간','check'),newCond('작품·공예 재료 보관 공간 제공','check')]],
    ['창의융합 소프트웨어교육','창의과학','유원대학교',5,()=>[newCond('일반 초등학교 프로그램 과정임을 확인','ack'),C.rule(),C.deskpc(),newCond('태블릿 1~2인 1대 (필요시 학교 협조)','qty',{per:0.5,required:false})]],
    ['아트봇 크리에이터','창의과학','유원대학교',10,()=>[C.rule(),C.deskpc()]],
    ['다함께 뉴스포츠 챌린지','체육','단국대학교',2,()=>[C.gym(),C.gymFree()]],
    ['성장균형발달 스마트 체조','체육','단국대학교',3,()=>[C.gym(),C.gymFree()]],
    ['동물과 식물은 내친구','기후환경','연암대학교',2,()=>[newCond('반려동물 활동용 운동장 또는 체육관 등 넓은 공간','check'),C.allergy(),C.pot(),C.rule()]],
    ['나는야 어린이 스마트 농부','기후환경','연암대학교',6,()=>[C.pot(),C.rule()],['나는야스마트농부']],
    ['반려견과 함께하는 교감칭찬 놀이','학교적응정서','연암대학교',8,()=>[C.allergy(),newCond('다른 활동에 방해되지 않는 독립된 실내 공간','check'),newCond('실외 활동용 운동장','check'),newCond('반려견을 무서워하는 학생은 간접 참관으로 참여함을 안내받음','ack'),C.rule()]]
  ];
  return P.map(([name,field,org,cap,conds,al])=>({key:nk(name),name,field,org,cap,aliases:al||[],conds:conds()}));
}
function defaultInstructors(){
  return [
    ['김서연','천안',['쑥쑥 놀이체육'],true],['박지후','천안',['그림책 비밀탐정단','우리 충남 탐험 놀이'],false],
    ['이하은','아산',['그림책 비밀탐정단','컬러톡! 한국사 코딩'],false],['최민준','천안',['컬러톡! 한국사 코딩','상상톡톡 레고사이언스'],true],
    ['정유나','아산',['쑥쑥 놀이체육','우리 충남 탐험 놀이'],true],['한도윤','천안',['우리 충남 탐험 놀이','그림책 비밀탐정단'],true],
    ['오지민','천안',['쑥쑥 놀이체육','컬러톡! 한국사 코딩'],false],['윤채원','아산',['상상톡톡 레고사이언스','그림책 비밀탐정단'],false],
    ['서민재','천안',['그림책 비밀탐정단','쑥쑥 놀이체육'],false],['강예린','아산',['컬러톡! 한국사 코딩','우리 충남 탐험 놀이'],false]
  ].map(([name,region,progs,senior],i)=>({id:'t'+(i+1),name,region,progs:progs.map(nk),senior,phone:`010-1000-${String(i+1).padStart(4,'0')}`,email:`t${i+1}@example.com`,example:true,pin:'123456'}));
}
const prog = key => S.programs.find(p=>p.key===key);
/* 프로그램 이름 변경: 키(학급·강사·신청이 가리키는 값)는 그대로 두고 표시 이름만 바꿈. 옛 이름은 renamedFrom에 남겨 안내 문구에 씀 */
const PROG_RENAMES=[['상상톡톡 레고사이언스','상상톡톡 레고CS']];
/* 같은 프로그램이 이름 표기만 달라 두 개로 들어간 경우 하나로 합침(운영 화면에서만). 학급·강사 분야가 가리키는 쪽을 남김 */
function mergeDupPrograms(){ if(!S||S.ui.role!=='admin'||S.adminOrg||!(S.programs||[]).length) return; const by={}; S.programs.forEach(p=>{ const l=nkl(p.name); if(l) (by[l]=by[l]||[]).push(p); });
  const merged=[];
  Object.values(by).filter(g=>g.length>1).forEach(g=>{ const refs=p=>S.rows.filter(r=>r.prog===p.key||r.origProg===p.key).length*10+(S.instructors||[]).filter(t=>(t.progs||[]).includes(p.key)).length;
    g.sort((a,b)=>refs(b)-refs(a)||(PN_NUM.test(a.name)-PN_NUM.test(b.name))||((b.card?1:0)-(a.card?1:0)));
    const keep=g[0]; if(PN_NUM.test(keep.name)) keep.name=cleanPN(keep.name)||keep.name; g.slice(1).forEach(d=>{
      if(!keep.card&&d.card) keep.card=d.card; if(!(keep.conds||[]).length&&(d.conds||[]).length) keep.conds=d.conds;
      ['field','grade','plan'].forEach(k=>{ if(!keep[k]&&d[k]) keep[k]=d[k]; }); if((keep.cap===''||keep.cap==null)&&d.cap!==''&&d.cap!=null) keep.cap=d.cap; if((!keep.org||keep.org==='미지정')&&d.org) keep.org=d.org;
      keep.aliases=[...new Set([...(keep.aliases||[]),d.key,...(d.aliases||[])])].filter(a=>a!==keep.key);
      S.rows.forEach(r=>{ if(r.prog===d.key) r.prog=keep.key; if(r.origProg===d.key) r.origProg=keep.key; });
      (S.instructors||[]).forEach(t=>{ if((t.progs||[]).includes(d.key)) t.progs=[...new Set(t.progs.map(k=>k===d.key?keep.key:k))]; });
      merged.push(`${cleanPN(d.name)} → ${keep.name}`); });
    S.programs=S.programs.filter(p=>!g.slice(1).includes(p)); });
  kitAliasFix();
  if(merged.length) setTimeout(()=>toast(`같은 프로그램을 하나로 합쳤습니다: ${merged.join(', ')}`),50); }
/* 합쳐진(별칭이 된) 프로그램 키로 남은 교구재를 남은 프로그램으로 옮김 */
function kitAliasFix(){ const D=S.kitDB; if(!D||!D.loaded||!(D.items||[]).length) return; const keys=new Set(S.programs.map(p=>p.key));
  D.items.forEach(x=>{ if(x.biz!==curBiz()||keys.has(x.pk)) return; const p=S.programs.find(q=>(q.aliases||[]).includes(x.pk)); if(!p) return; const old=x.pk; x.pk=p.key; if(typeof kitTouch==='function'){ kitTouch('kit',old); kitTouch('kit',p.key); } }); }
function migratePrograms(){
  mergeDupPrograms();
  (S.programs||[]).forEach(p=>PROG_RENAMES.forEach(([o,n])=>{ if(p.key===nk(o)||nk(p.name)===nk(o)){ if(p.name!==n){ p.name=n; } if(!p.renamedFrom) p.renamedFrom=o; p.aliases=p.aliases||[]; if(!p.aliases.includes(nk(n))) p.aliases.push(nk(n)); } }));
}
/* 이름이 바뀐 프로그램 안내: 그 프로그램을 고른·신청한·배정된 사람에게만 */
function renameNotice(keys){
  let ps=(S.programs||[]).filter(p=>p.renamedFrom&&keys.has(p.key));
  if(S.ui.role==='univ'){ const names=new Set(((univView()||{}).rows||[]).map(r=>nk(r.prog))); ps=PROG_RENAMES.filter(([o,n])=>names.has(nk(o))||names.has(nk(n))).map(([o,n])=>({renamedFrom:o,name:n})); }
  if(!ps.length) return '';
  return `<div class="rename-note" role="status"><b>프로그램 이름 변경 안내</b>${ps.map(p=>`<div>「<s>${esc(p.renamedFrom)}</s>」 프로그램 이름이 <b class="rn-new">「${esc(p.name)}」</b>로 바뀌었습니다.</div>`).join('')}<div class="small">수업 내용과 일정, 신청·배정 내역은 그대로입니다. 목록에서 새 이름으로 찾아 주세요.</div></div>`;
}
function renameKeysFor(){
  const role=S.ui.role, K=new Set();
  if(role==='teacher'){ const t=S.instructors.find(x=>x.id===S.ui.tAuth); if(!t) return K; (t.progs||[]).forEach(k=>K.add(k)); S.rows.forEach(r=>{ if((r.apps||[]).some(a=>a.tid===t.id)||r.inst===t.id||r.asst===t.id){ K.add(r.prog); K.add(r.origProg); } }); }
  else if(role==='school'){ S.rows.filter(r=>r.school===S.ui.school).forEach(r=>{ K.add(r.prog); K.add(r.origProg); }); }
  return K;
}
/* 프로그램 소개(강사 화면): 「1권역 늘봄학교 프로그램 카드(2026-동계)」 내용을 짧게 줄인 기본값. 운영 화면 「프로그램 · 운영 조건」에서 고치면 p.card가 우선 */
const PROG_CARDS_RAW=[
 ['컬러톡! 한국사 코딩',['우리나라 상징·전통문화·역사 인물 등 기초 한국사 이야기','코드위즈로 역사 이야기를 코딩 미션으로 체험','코딩 체험으로 컴퓨팅 사고력과 한국사 흥미 키우기'],'코드위즈(코딩 교구), 학생 태블릿(1인 1대, 학교 제공), 강사용 PC·모니터','책상 있는 교실'],
 ['상상톡톡 레고사이언스',['레고 미니피겨 탐험가 이야기 미션으로 문제를 단계별로 생각하기','레고 브릭으로 구조물을 만들며 입력·출력 원리 체험','친구와 해결 방법을 비교하며 관찰력·문제해결력 기르기'],'레고 브릭·미니피겨, 학생 태블릿(1인 1대, 학교 제공), 강사용 PC·모니터','책상 있는 교실'],
 ['그림책 비밀탐정단',['그림책 속 사건을 탐정처럼 해결하는 독서 융합 활동','사고도구어로 추리하고 감정을 이해하기','만들기·놀이·역할극으로 표현하기'],'그림책, 만들기 재료, 강사용 PC·모니터','책상 있는 교실'],
 ['쑥쑥 놀이체육',['교실에서도 안전한 놀이 중심 신체활동','맨몸·소도구로 균형·협응·반응 움직임 익히기','짝·모둠 놀이와 협동 미션'],'체육 소도구, 강사용 PC·모니터','일반 교실'],
 ['우리 충남 탐험 놀이',['충남 5개 권역의 역사·인물·여행지·특산물·생활 탐구','주제별 만들기 활동','여행 계획·모의 장터·공동체 제안 등 산출물 완성'],'만들기 재료, 강사용 PC·모니터','책상 있는 교실'],
 ['레고 모션랩',['레고 브릭으로 힘·운동·균형·에너지 원리 탐구','구조물을 설계·조립하고 움직임을 관찰·실험','팀 프로젝트와 결과 공유'],'레고 브릭 교구','책상·활동 공간, 교구 보관 공간'],
 ['상상on! 아트공방',['여러 공예 재료·기법으로 생활소품·장식품 등 만들기','재료를 탐색하고 자유롭게 설계·제작','완성 작품 감상·공유'],'공예 재료','책상·활동 공간, 작품·재료 보관 공간'],
 ['창의융합소프트웨어교육',['AI·디지털 매체로 그림 그리기','AI 앱을 활용한 표현 활동','코딩로봇·언플러그드 활동으로 SW 기초'],'AI 앱, 코딩로봇, 태블릿(1~2인 1대, 필요 시 학교 협조), 강사용 PC·모니터','책상 있는 교실'],
 ['아트봇 크리에이터',['종이 키트·볼트·너트로 움직이는 관절형 로봇 조립·캐릭터 디자인','팀별 애니메이션 스토리보드 기획','스마트패드 앱으로 아트봇 스톱모션 촬영·편집'],'아트봇 종이 키트(볼트·너트), 스마트패드·스톱모션 앱, 강사용 PC·모니터','책상 있는 교실'],
 ['다함께 뉴스포츠 챌린지',['뉴스포츠로 기초체력·기본 운동 기술 익히기','종목 기술을 기본기부터 단계별로 학습','경기 규칙 이해와 스포츠맨십'],'뉴스포츠 종목 용구','강당·체육관 등 넓은 공간(책상·의자 없는 공간)'],
 ['성장균형발달 스마트 체조',['소도구 체조를 단계별로 학습','팔·다리 움직임과 균형 잡기로 기초 체력 강화','체조 루틴을 스스로 구성해 동작 연결'],'체조 소도구','강당·체육관 등 넓은 공간(책상·의자 없는 공간)'],
 ['동물과 식물은 내친구',['식물과 친구하기 10차시 + 동물과 친구하기 10차시','반려동물 돌보기 활동','꽃바구니 등을 만들어 선물하기'],'반려동물, 반려식물·화분, 꽃바구니 재료','동물: 운동장·체육관 / 식물: 교실 + 화분 둘 야외 공간'],
 ['나는야 어린이 스마트 농부!',['미니 틔운으로 스마트 농업·식물 재배','식물 성장 관찰과 돌봄','농업·생태·환경과 미래 농업 이해'],'미니 틔운(식물 재배기), 화분','교실 + 화분 둘 야외 공간'],
 ['반려견과 함께하는 교감칭찬 놀이',['반려견과 함께하는 교감 활동','기본 교감법 익히기와 또래 협력','생명존중(반려견이 무서운 학생은 참관으로 참여)'],'반려견','독립된 실내 공간 + 운동장']];
const PROG_CARDS={}; PROG_CARDS_RAW.forEach(([n,acts,kit,place])=>{ PROG_CARDS[nk(n)]={acts,kit,place}; });
function progCard(p){ if(!p) return null; if(p.card&&((p.card.acts||[]).length||p.card.kit||p.card.place)) return p.card;
  const d=PROG_CARDS[p.key]||(p.aliases||[]).map(a=>PROG_CARDS[a]).find(Boolean)||PROG_CARDS[nk(p.name)]; return d?{...d,isNew:!!(p.card&&p.card.isNew)}:(p.card&&p.card.isNew?{acts:[],kit:'',place:'',isNew:true}:null); }
const newTag = p => { const c=progCard(p); return c&&c.isNew?' <span class="chip newp">신규</span>':''; };
const p_cardHas = p => !!(p.card&&((p.card.acts||[]).length||p.card.kit||p.card.place));
const kitLink = () => { const u=String((S.ops||{}).kitSheet||'').trim(); return /^https?:/i.test(u)?u:''; };
function progCardHtml(p){ const c=progCard(p); if(!c||!((c.acts||[]).length||c.kit||c.place)) return '';
  return `<div class="panel pcard"><div class="pcard-h"><b>프로그램 소개</b>${newTag(p)}<span class="muted small">${esc(p.name)}</span></div>
   ${(c.acts||[]).length?`<div class="pcard-r"><span class="pcard-l">주요 활동</span><ol>${c.acts.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`:''}
   ${c.kit||kitLink()?`<div class="pcard-r"><span class="pcard-l">교구재</span><span>${esc(c.kit||'')}${kitLink()?` <a class="lnk small" href="${esc(kitLink())}" target="_blank" rel="noopener">교구재 목록 보기 ${ico('ext')}</a>`:''}</span></div>`:''}
   ${c.place?`<div class="pcard-r"><span class="pcard-l">수업 공간</span><span>${esc(c.place)}</span></div>`:''}</div>`; }
function progOf(name){ return progLoose(name); }

function blankRow(){ return {sc:{count:'',room:'',multi:'',low:'',off:[],req:{exp:false,assist:false,same:false},reqEtc:'',changeReq:'',altWish:'',at:''},cond:{},verified:{},inst:'',asst:'',apps:[],memo:'',thread:[],edited:{},label:''}; }
function buildRows(raw,opt){
  const O=!!(opt&&opt.out);
  const rows = raw.map((r,i)=>{
    const [no,region,school,progName,s,e,grade,time,days,total,exp,room,note,ex]=r;
    let p=progOf(progName);
    if(!p){ p={key:nk(cleanPN(progName)||progName),name:cleanPN(progName)||String(progName).trim(),field:(ex&&ex.field)||'',org:(ex&&ex.org)||(curBiz()==='anchor'?'미지정':MY_ORG),aliases:[],conds:[]}; S.programs.push(p); }
    const O1=ex?!!ex.out:O;
    const fix=[]; const A=fixDate(toIso(s),'시작일'), B=fixDate(toIso(e),'종료일');
    if(A.note) fix.push(A.note); if(B.note) fix.push(B.note);
    if(A.iso&&B.iso&&B.iso<A.iso) fix.push({lv:'warn',t:'종료일이 시작일보다 앞섬'});
    const t=parseTime(time);
    const row={...blankRow(), id:(O1?'o':'r')+(i+1), no, region:String(region||'').trim(), school:(O1||ex)?String(school).trim():fullSchool(school), srcSchool:String(school).trim(),
      origProg:p.key, prog:p.key, changeReason:'', grade:String(grade||'').trim(),
      start:A.iso, end:B.iso, days:parseDays(days), ts:t?t[0]:null, te:t?t[1]:null,
      total:Number(total)||0, expected:Number(exp)||0, room:String(room||'').trim(), note:String(note||'').trim(),
      src:{school,prog:progName,start:toIso(s),end:toIso(e),grade,time,days,total,exp,room}, fix, status:'wait', perDay:1, srcIdx:i+1, season:curSK(), ...(curBiz()!=='anchor'?{biz:curBiz()}:{}), ...(O1?{out:true}:{}), ...(ex?{hub:ex.hub,addr:ex.addr||''}:{}), ...(ex&&ex.org?{org:ex.org}:{})};
    /* 늘봄허브 계약 학급: 기간·요일로 수업일을 고정(대학 공휴일 설정과 상관없이 계약 그대로). 날짜 조정은 학교 확인·운영 화면에서 */
    if(ex&&ex.hub&&row.start&&row.end&&row.days.length){ const L=[]; for(let d=row.start,k=0; d<=row.end&&k<200; d=addDay(d,1),k++) if(row.days.includes(dowOf(d))) L.push(d); if(L.length) row.daysList=L; }
    const n=classDays(row).length, mins=row.ts!=null?row.te-row.ts:0, cap=Math.max(1,Math.floor(mins/40)||1);
    row.perDay = (row.total&&n) ? Math.min(cap,Math.max(1,Math.round(row.total/n))) : Math.max(1,Math.round(mins/50));
    const tags=noteTags(row.note).map(x=>x.k);
    row.sc.req.exp=tags.includes('exp'); row.sc.req.assist=tags.includes('assist'); row.sc.req.same=tags.includes('same');
    return row;
  });
  relabel(rows); return rows;
}
