/* ───────── 도움이: 강사 포털 도움말 봇 (11.527) ─────────
   규칙 기반(AI 아님) · 답은 강사 포털 사용 매뉴얼과 같은 문구. 로그인 화면 · 강사 포털 모든 화면 오른쪽 아래(휴대폰은 아래 탭 위)
   DM_QA: 질문 묶음 · DM_CTX: 화면마다 먼저 보여 줄 질문 · 대화는 body 아래 #dmPanel 에 두고 render 와 따로 그림(다시 그려도 대화 유지)
   다른 창(role=dialog)이 열리거나 왼쪽 메뉴 서랍 · 휴대폰 자판이 올라오면 단추를 숨김 */
const DM_NAME = '도움이';
const DM_BOT = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><line x1="32" y1="10" x2="32" y2="4" stroke="#e8b4a8" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="4" r="3.2" fill="#f2c94c"/><rect x="8" y="10" width="48" height="40" rx="16" fill="#fff6ef"/><rect x="4" y="24" width="5" height="12" rx="2.5" fill="#e8b4a8"/><rect x="55" y="24" width="5" height="12" rx="2.5" fill="#e8b4a8"/><rect x="14" y="17" width="36" height="25" rx="11" fill="#5a1418"/><g class="dm-eye"><ellipse cx="25" cy="28" rx="3.2" ry="4" fill="#fff"/><ellipse cx="39" cy="28" rx="3.2" ry="4" fill="#fff"/></g><path d="M27 35q5 4 10 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="19" cy="35" r="2.6" fill="#f08c8c" opacity=".7"/><circle cx="45" cy="35" r="2.6" fill="#f08c8c" opacity=".7"/><rect x="22" y="50" width="20" height="8" rx="4" fill="#e8b4a8"/></svg>';

/* 질문 묶음: id · q(질문 칩) · k(찾을 낱말, 띄어쓰기 없이 비교) · a(답: 문단 또는 순서 목록) · w(맨 위 강조 줄) · go([단추 글, data-act, data-v]) · on(보일 때)
   in: 로그인 뒤 · out: 로그인 전 · 둘 다면 both */
const DM_IN = () => !!(S.ui.role==='teacher'&&S.ui.tAuth);
const DM_QA = [
  /* 로그인 전 */
  {id:'pin',w:'out',q:'비밀번호를 잊었어요',k:['비밀번호','비번','암호','잊','까먹','초기화','틀렸','막혔','잠겼','로그인안'],
   a:['로그인 화면에 이름 · 연락처를 먼저 넣습니다.','「비밀번호를 잊었어요」를 눌러 초기화를 요청합니다.','운영 담당자가 초기화하면 같은 이름 · 연락처로 들어와 새 비밀번호(숫자 6~12자리)를 정합니다.'],
   n:'비밀번호를 5번 틀리면 10분 뒤에 다시 할 수 있습니다. 평일 9시~18시 외에는 처리가 늦어질 수 있습니다.',go:['초기화 요청하기','tpinreq']},
  {id:'deny',w:'out',q:'대상이 아니라고 나와요',k:['대상이아','대상아님','신청대상','명단에없','로그인이안','안들어가','접속이안'],
   a:'이름 · 연락처를 강사 명단에 등록한 것과 똑같이 적었는지 확인해 주세요. 처음 오셨다면 「신규 강사 등록」부터 진행합니다. 다른 대학에서 면접을 봤다면 그 대학에 결과 등록을 요청해 주세요.',go:['신규 강사 등록','ivgo'],on:()=>!tRoleA()},
  {id:'first',w:'out',q:'처음 로그인해요',k:['처음로그인','첫로그인','처음들어','비밀번호정','처음이에요','처음왔'],
   a:'이름 · 연락처를 강사 명단과 똑같이 적고, 앞으로 쓸 비밀번호(숫자 6~12자리)를 정해 넣습니다. 한 번 더 입력하면 다음부터 같은 번호로 로그인합니다. 명단에 없는 처음 오는 강사는 「신규 강사 등록」을 합니다.'},
  {id:'reg',w:'out',q:'신규 강사 등록은 어떻게 해요?',k:['신규','등록','이력서','처음오','새로','가입','선발'],on:()=>!tRoleA(),
   a:['로그인 화면 「신규 강사 등록」에서 이력서를 작성해 제출합니다(빈 칸이 없어야 제출됩니다).','담당자가 이력서를 확인합니다. 보완이 필요하면 문자로 알려 드립니다.','면접 회차가 열리면 시간을 골라 면접을 봅니다.','결과가 나오면 등록 때 정한 이름 · 연락처 · 비밀번호로 로그인해 수업을 신청합니다.'],go:['신규 강사 등록','ivgo']},
  {id:'asu',w:'out',q:'보조강사 가입은 어떻게 해요?',k:['가입','보조강사','처음'],on:()=>tRoleA(),
   a:'처음이면 「처음이에요 · 보조강사 가입하기」를 눌러 가입합니다. 가입하면 바로 보조강사 모집 수업에 신청할 수 있습니다. 주강사 명단에 있는 분은 그 정보로 로그인합니다.',go:['보조강사 가입하기','tsignup']},
  {id:'iv',w:'both',q:'면접은 어떻게 봐요?',k:['면접','인터뷰','시간신청','면제'],on:()=>!tRoleA(),
   a:['처음 오는 강사: 신규 강사 등록 → 면접 시간 선택 → 면접 순서입니다.','다른 대학에서 면접을 본 강사: 등록할 때 「있습니다」와 면접 본 대학 · 해를 고르면, 그 대학이 결과를 등록할 때까지 기다립니다.','명단에 있지만 면접 기록이 없는 강사: 로그인 뒤 「면접」 메뉴에서 이력서를 쓰고 면접을 신청합니다.','면접 완료 · 면제 강사: 따로 할 일이 없습니다. 바로 수업을 신청합니다.'],
   n:'호서대 면접은 KTX캠퍼스 대면입니다. 천안 · 아산 밖 강사는 「지역 연수 때 면접」도 고를 수 있습니다. 면접은 한 회차만 신청할 수 있습니다.',go:()=>DM_IN()?['면접 메뉴로','tgo','tiv']:null},
  {id:'oth',w:'out',q:'다른 대학에서 면접을 봤어요',k:['다른대학','타대학','면접봤','면접을봤','결과등록'],on:()=>!tRoleA(),
   a:'신규 강사 등록 때 「다른 대학 면접 여부」에서 「있습니다」를 고르고 면접 본 대학 · 해를 적습니다. 그 대학이 결과를 등록하면 등록이 끝납니다. 오래 걸리면 면접을 본 대학에 결과 등록을 요청해 주세요.'},
  {id:'name',w:'both',q:'이름을 잘못 적었어요',k:['이름','오타','잘못적','개명','이름수정','이름바'],
   a:'등록 중이라면 담당자가 보완을 요청할 때 「고치기」에서 고칠 수 있습니다. 강사 명단에 등록된 뒤에는 운영 담당자에게 알려 주시면 고쳐 드립니다. 고친 뒤에는 새 이름과 같은 연락처 · 비밀번호로 로그인합니다.',ct:1},
  /* 로그인 뒤 */
  {id:'ack',w:'in',q:'배치 확인은 어떻게 해요?',k:['배치확인','배치가','확정','배정됐','배정되','확인버튼'],
   a:'배치가 확정되면 「내 수업」 맨 위 「확인할 일」에 나옵니다. 일정을 확인하고 「배치 확인」을 눌러 주세요. 홈의 「지금 할 일」에서도 바로 갈 수 있습니다.',go:['내 수업 열기','tgo','tmine']},
  {id:'sched',w:'in',q:'수업 일정을 바꾸고 싶어요',k:['일정변경','일정조정','일정을바','시간변경','날짜변경','시간을바','날짜를바','일정바','조정'],
   a:'「내 수업 › 확인할 일」에서 「일정 조정 요청」을 누르고 까닭을 적어 보냅니다. 담당자가 학교와 조율해 알려 드립니다.',go:['내 수업 열기','tgo','tmine']},
  {id:'cx',w:'in',q:'배정을 취소해야 해요',k:['취소','못하게','못가','포기','그만','하차','배정취소','빠져야'],
   x:'반드시 운영기관(대학) 담당자에게 먼저 전화로 연락해 주세요. 학교가 그 강사를 기준으로 수업을 준비하고 있어, 연락 없이 취소하면 수업에 큰 차질이 생깁니다.',
   a:['운영기관(대학) 담당자와 먼저 통화합니다.','「내 수업」에서 그 수업을 고르고 「수업 정보 · 학교 연락」을 엽니다.','맨 아래 「배정 취소…」를 누르고 까닭을 적습니다.'],n:'개인 사정으로 취소하면 다음 배치에 참고됩니다.',go:['내 수업 열기','tgo','tmine'],ct:1},
  {id:'sch',w:'in',q:'학교 연락처는 어디 있어요?',k:['학교연락','학교전화','학교담당','학교번호','학교선생','연락처'],
   a:'「내 수업」에서 수업을 고르고 「수업 정보 · 학교 연락」을 엽니다. 학교가 연락처 공개에 동의하면 학교 담당자가, 아니면 운영 담당자 연락처가 나옵니다. 수업 준비는 그 담당자에게 직접 연락합니다.',go:['내 수업 열기','tgo','tmine']},
  {id:'off',w:'in',q:'휴강은 어떻게 알아요?',k:['휴강','쉬는날','수업없','결강'],
   a:'학교가 휴강을 알리면 홈 「지금 할 일」과 「내 수업」에 휴강 알림이 나옵니다. 확인을 눌러 주세요. 날짜별 일정에는 휴강일이 빨간 줄로 나옵니다.',go:['내 수업 열기','tgo','tmine']},
  {id:'how',w:'in',q:'수업 신청은 어떻게 해요?',k:['신청방법','어떻게신청','수업신청','신청하','신청은'],
   a:['「수업 신청」에서 학교 · 프로그램 · 지역으로 찾고, 요일 · 조건으로 좁힙니다.','수업 한 줄의 「자세히 · 신청」을 눌러 수업 상세 창을 엽니다.','전체 수업일을 확인하고 확인 문항 네 개를 모두 체크합니다.','「수업 신청」을 누릅니다. 결과는 「내 수업 › 신청 현황」에서 봅니다.'],
   n:'신청은 운영기관이 정한 신청 기간에만 열립니다.',go:()=>[tRoleA()?'보조강사 모집 열기':'수업 신청 열기','tgo','teacher']},
  {id:'btn',w:'in',q:'「수업 신청」이 안 눌려요',k:['안눌','안돼','눌리지','신청이안','신청안','버튼이'],
   a:'확인 문항 네 개를 모두 체크했는지, 지금이 신청 기간인지 확인해 주세요. 신청 기간이 아니면 화면 위에 안내가 나옵니다.'},
  {id:'miss',w:'in',q:'원하는 수업이 목록에 없어요',k:['안보','없어요','목록에없','숨겨','사라졌','못찾'],
   a:'이미 신청 · 배정된 수업과 시간이 겹치는 수업은 자동으로 숨겨집니다. 찾기 · 조건을 풀거나 「새로 고침」을 눌러 보세요.',go:()=>[tRoleA()?'보조강사 모집 열기':'수업 신청 열기','tgo','teacher']},
  {id:'part',w:'in',q:'빠지는 날이 있어도 되나요?',k:['빠지','하루','이틀','참여못','일부','몇회'],
   a:'모든 회차에 참여할 수 있는 수업만 신청할 수 있습니다. 개인 사정으로 미리 정해진 휴강일이 있으면 다른 수업을 찾아 주세요.'},
  {id:'fld',w:'in',q:'내 분야가 아닌 수업도 되나요?',k:['분야','다른분야','전공'],
   a:'됩니다. 분야는 배치할 때 참고만 합니다.'},
  {id:'res',w:'in',q:'결과는 언제 나와요?',k:['결과','언제','발표','선정','미선정','검토중','배치결과'],
   a:'배치가 확정되면 「내 수업」과 문자로 알려 드립니다. 그 전에는 「신청 현황」에 「검토 중」으로 나옵니다. 신청 기간 · 결과 발표 일정은 공지사항과 문자로 안내합니다.',go:['내 수업 열기','tgo','tmine']},
  {id:'ra',w:'in',q:'활동 결과표는 어떻게 써요?',k:['활동결과','결과표','성취','학생별','보호자','pdf'],
   x:'활동 결과표는 사업별 · 시기별로 진행 여부가 다를 수 있습니다. 사업 담당자의 공지를 따라 주시기 바랍니다.',
   a:['진행하는 사업이면 「내 수업」에서 학급을 고를 때 「활동 결과표」 줄이 나옵니다.','학생 명단을 넣고(직접 · 엑셀 · 한글) 학생별로 성취 정도 · 강점 · 성장을 적습니다.','PDF를 내려받은 뒤 「학생 정보 모두 삭제」를 누릅니다(되돌릴 수 없음).'],
   n:'학생 정보는 암호화해 저장하고, 그 학급 담당 강사만 봅니다. 지우지 않으면 마지막 수업일 6개월 뒤 자동 삭제됩니다.',go:['내 수업 열기','tgo','tmine']},
  {id:'rano',w:'in',q:'활동 결과표 버튼이 없어요',k:['결과표없','결과표버튼','결과표가안','결과표안'],
   a:'사업별 · 시기별로 진행 여부가 다릅니다. 진행하지 않는 사업 · 시기이거나 아직 작성 기간 전입니다(마지막 수업일 14일 전부터). 사업 담당자의 공지를 따라 주시기 바랍니다.'},
  {id:'bp',w:'in',q:'공모전은 어떻게 내요?',k:['공모','우수사례','사례','응모','제출양식'],on:()=>typeof bpTOk==='function'&&bpTOk(),
   a:['「공모전」에서 공모를 고르고 「참여하기」를 누릅니다.','쓰다가 「임시 저장」하면 나중에 이어 씁니다. 「제출 요건」에 빠진 칸이 나옵니다.','다 채우면 「제출」을 누릅니다. 보완 요청이 오면 고쳐 다시 제출합니다(보완 마감일까지).'],
   n:'「양식 원본 보기」로 한글 · 워드 원본 양식을 볼 수 있습니다. 결과는 결과 안내일에 화면과 문자로 알려 드립니다.',go:['공모전 열기','tgo','tbp']},
  {id:'doc',w:'in',q:'제출할 서류는 뭐예요?',k:['서류','제출','증빙','통장','신분증','보험','범죄'],
   a:'「내 정보 · 서류」의 「서류 · 면접 · 연수」에서 낼 서류와 상태를 봅니다. 배정되면 내야 하는 서류 목록과 비용 부담은 「제출 서류 · 비용 안내」를 펼쳐 확인합니다.',go:['내 정보 · 서류 열기','tgo','tinfo']},
  {id:'me',w:'in',q:'내 정보를 바꾸고 싶어요',k:['내정보','전화번호바','연락처바','이메일','주소바','정보수정','정보변경'],
   a:'「내 정보 · 서류」에서 등록된 정보를 볼 수 있습니다. 바뀐 내용이 있으면 운영 담당자에게 알려 주세요.',go:['내 정보 · 서류 열기','tgo','tinfo'],ct:1},
  {id:'trx',w:'in',q:'연수 이수는 어디서 봐요?',k:['연수','이수','이수증','차시'],
   a:'「내 정보 · 서류」의 연수 칸에서 이수 현황을 봅니다. 외부 연수 이수증이 반려되면 홈 「지금 할 일」에 나오니, 고쳐서 다시 제출해 주세요.',go:['내 정보 · 서류 열기','tgo','tinfo']},
  {id:'man',w:'both',q:'사용 매뉴얼은 어디 있어요?',k:['매뉴얼','메뉴얼','설명서','사용법','안내서'],
   a:()=>DM_IN()?'「공지사항 › 자료」의 「강사 사용 매뉴얼」에서 보고 내려받을 수 있습니다.':'로그인한 뒤 「공지사항 › 자료」에서 강사 사용 매뉴얼을 보고 내려받을 수 있습니다.',go:()=>DM_IN()?['공지사항 열기','tgo','tnotice']:null},
  {id:'odd',w:'both',q:'화면이 이상해요',k:['이상','안바뀌','옛날','예전','오류','에러','멈췄','느려','새로고침','안떠'],
   a:()=>DM_IN()?'위쪽(휴대폰은 「전체 메뉴」 맨 아래) 「새로 고침」을 누르거나, 로그아웃한 뒤 다시 로그인해 보세요. 크롬 · 엣지 브라우저를 권합니다.':'브라우저를 새로 고치거나 닫았다가 다시 열어 보세요. 크롬 · 엣지 브라우저를 권합니다.'},
  {id:'out',w:'in',q:'로그아웃은 어디서 해요?',k:['로그아웃','나가기','끝내기'],
   a:'PC는 화면 위쪽 오른쪽, 휴대폰은 「전체 메뉴」 맨 아래에 「로그아웃」이 있습니다.'},
  {id:'ct',w:'both',q:'담당자에게 문의하고 싶어요',k:['문의','담당자','전화','연락','상담','카톡','오픈채팅','물어'],ct:2}
];
/* 화면마다 먼저 보여 줄 질문 */
const DM_CTX = {out:['pin','deny','name','reg','iv'],thome:['ack','how','res','ct'],teacher:['how','btn','miss','part'],tmine:['ack','sched','cx','sch','ra'],tinfo:['doc','me','trx','ct'],tnotice:['man','ct','res'],tiv:['iv','name','ct'],tbp:['bp','ct']};
const DM_SCR = {thome:'홈',teacher:'수업 신청',tmine:'내 수업',tinfo:'내 정보 · 서류',tnotice:'공지사항',tiv:'면접',tbp:'공모전'};
/* 관리자가 넣은 답(11.529 · 서버 helpQa · 283 에서 넣음): 기본 질문과 같은 모양으로 바꿔 함께 찾음. 사업을 정한 답은 그 사업 강사에게만 */
const dmCv = o => ({id:'c:'+o.id,w:o.w||'in',q:o.q,k:o.k||[],a:o.a,ct:o.w==='adm'?0:1,own:1,on:()=>!o.biz||!(DM_IN()||dmAdm())||curBiz()===o.biz});
/* 관리자 화면(11.530): 284 의 DM_AQA + 관리자 답(w adm). 강사 화면: DM_QA + 강사 답 */
const dmCustom = () => typeof dmAdm==='function'&&dmAdm()?(((S.dmAdm||{}).qa)||[]).filter(o=>o.w==='adm'):(S.dmQaC||[]).filter(o=>o.w!=='adm');
const dmQAll = () => (typeof dmAdm==='function'&&dmAdm()?DM_AQA:DM_QA).concat(dmCustom().map(dmCv));
const dmOk = x => typeof dmAdm==='function'&&dmAdm()?x.w==='adm'&&dmARouteOk(x.r)&&(!x.on||x.on()):(x.w==='both'||x.w===(DM_IN()?'in':'out'))&&(!x.on||x.on());
const dmQ = id => dmQAll().find(x=>x.id===id&&dmOk(x));
/* 서버로 보냄(기다리지 않음 · 실패해도 강사 화면은 그대로): 고른 질문은 횟수만, 답을 못 찾은 질문은 문장 · 화면 */
const dmSend = d => { try{ dmApi('helpLog',d).catch(()=>{}); }catch(e){} };
function dmQaLoad(){ if(DM.qaAsk) return; DM.qaAsk=1; if(dmAdm()){ if(typeof dmhLoad==='function') dmhLoad().catch(()=>{}); return; } dmApi('helpQa').then(L=>{ if(Array.isArray(L)) S.dmQaC=L; }).catch(()=>{ DM.qaAsk=0; }); }
const DM = {open:false,log:[],who:null,biz:'',qaAsk:0};

/* 낱말 찾기: 띄어쓰기 · 문장부호를 빼고 낱말(k)이 들어 있으면 점수 · 질문 글자도 함께 봄 */
const dmNorm = s => String(s||'').toLowerCase().replace(/[\s.,!?~·「」『』'"()\-]/g,'');
/* 질문 이름의 낱말(조사 · 어미를 떼고 2글자 이상, 묻는 말 빼고)도 1점씩: 「강사 이름 잘못 들어갔어」 → 「강사 이름 · 연락처를 고치려면?」 */
const DM_STOPW = /^(어떻게|어디서|어디|어디에|언제|뭐|무엇|있어|해요|하나|되나|하려|싶어|필요|이런|그럼)$/;
const dmToks = q => String(q||'').replace(/[「」『』'"?？.,·()]/g,' ').split(/\s+/).map(w=>w.replace(/(하려면|으려면|려면|해요|이에요|예요|나요|어요|아요|은|는|이|가|을|를|에서|에|으로|로|의|도|요)$/,'')).filter(w=>w.length>=2&&!DM_STOPW.test(w));
function dmFind(txt){ const t=dmNorm(txt); if(t.length<2) return [];
  return dmQAll().filter(dmOk).map(x=>{ let sc=0; x.k.forEach(k=>{ if(t.includes(dmNorm(k))) sc+=dmNorm(k).length>2?3:2; }); if(dmNorm(x.q).includes(t)) sc+=4;
      dmToks(x.q).forEach(w=>{ if(t.includes(dmNorm(w))) sc+=1; }); return [x,sc]; })
    .filter(([,sc])=>sc>=2).sort((a,b)=>b[1]-a[1]).map(([x])=>x); }

/* 문의처: 로그인 뒤는 지금 사업 · 로그인 전은 사업을 고르게 함(사업이 하나면 바로) */
function dmCtHtml(){ bizInfoAsk(); const L=(S.bizInfo||[]).length?S.bizInfo:[{k:curBiz(),name:bizOf(curBiz()).name||'앵커늘봄',ops:S.ops}];
  const one=b=>{ const P=bizCtPeople(b), nm=esc(bzShort(b.name));
    return `<p><b>${nm}</b> 문의처${b.k==='anchor'?'<span class="dm-sm"> · 수업을 운영하는 대학 담당자</span>':''}</p>${P.length?`<ul class="dm-ct">${P.map(x=>`<li><span class="dm-ctu">${esc(x.u)}</span><span class="dm-ctp">${x.a?`<b>${esc(x.a.name||'')}</b>${x.a.pos?` ${esc(x.a.pos)}`:''} `:''}${x.ph?`<a href="tel:${esc(String(x.ph).replace(/[^\d+]/g,''))}">${esc(x.ph)}</a>`:''}</span>${x.chat?`<a class="dm-ctc" href="${esc(x.chat)}" target="_blank" rel="noopener">오픈채팅<span class="sr-only">(새 창)</span></a>`:''}</li>`).join('')}</ul>`:'<p class="dm-sm">담당자 정보를 준비하고 있습니다.</p>'}`; };
  if(DM_IN()||L.length===1){ const b=L.find(x=>x.k===curBiz())||L[0]; return one(b); }
  const pick=L.find(x=>x.k===DM.biz); if(pick) return one(pick);
  return `<p>로그인 전이라 참여하는 사업을 알 수 없어요. 사업을 골라 주시면 그 사업 담당자 연락처를 알려 드려요.</p><div class="dm-chips">${L.map(b=>`<button type="button" class="dm-chip" data-dm="biz" data-v="${esc(b.k)}">${esc(bzShort(b.name))}</button>`).join('')}</div>`; }

/* 답 말풍선 */
function dmAns(x){ const v=f=>typeof f==='function'?f():f, a=v(x.a), g0=v(x.go), go=Array.isArray(g0)?g0:null;   /* 강사 답: [이름, data-act, data-v] · 관리자 답: 「칸=값」 글자(dmAGo) */
  let h='';
  const P=x.r?dmAPath(x):[]; if(P.length) h+=`<p class="dm-path"><span class="sr-only">메뉴 위치: </span>${P.map((s,i)=>`<b>${i?'<i aria-hidden="true">›</i> ':''}${esc(s)}</b>`).join('')}</p>`;
  if(x.x) h+=`<p class="dm-w">${esc(x.x)}</p>`;
  if(Array.isArray(a)) h+=`<ol class="dm-ol">${a.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`; else if(a) h+=String(a).split(/\n+/).filter(s=>s.trim()).map(s=>`<p>${esc(s)}</p>`).join('');
  if(x.n) h+=`<p class="dm-sm">${esc(x.n)}</p>`;
  if(x.ct===2) h=dmCtHtml();
  if(go) h+=`<button type="button" class="dm-go" data-act="${go[1]}"${go[2]?` data-v="${go[2]}"`:''}>${esc(go[0])}</button>`;
  else if(x.r) h+=`<button type="button" class="dm-go dm-ago" data-r="${x.r}" data-s="${esc(typeof g0==='string'?g0:'')}">${esc([rqRouteL(x.r)].concat((x.p||[]).slice(-1)).join(' › '))} 열기</button>`;
  return h; }
const dmChips = (ids,lab) => { const L=ids.map(i=>typeof i==='string'?dmQ(i):i).filter(Boolean); if(!L.length) return '';
  return `<div class="dm-chips"${lab?` role="group" aria-label="${esc(lab)}"`:''}>${L.map(x=>`<button type="button" class="dm-chip" data-dm="q" data-v="${x.id}">${esc(x.q)}</button>`).join('')}</div>`; };
const dmCtxKey = () => dmAdm()?(DM_ACTX[route()]?route():'board'):DM_IN()?(DM_CTX[route()]?route():'thome'):'out';
const dmCtxL = () => (dmAdm()?DM_ACTX:DM_CTX)[dmCtxKey()]||[];
function dmHello(){ if(dmAdm()){ const nm=rqRouteL(route()), L=DM_ACTX[route()];
    DM.log=[{b:1,h:`<p>안녕하세요, ${DM_NAME}입니다. 운영 관리 화면에서 어디서 무엇을 하는지 알려 드려요. 하려는 일을 적거나 아래에서 골라 주세요.</p>`},{b:1,h:`${L?`<p>지금 <b>${esc(nm)}</b> 화면이에요. 여기서 많이 하는 일이에요.</p>`:'<p>많이 묻는 일이에요.</p>'}${dmChips(dmCtxL())}<button type="button" class="dm-more" data-dm="all">다른 질문 보기</button>`}]; return; }
  const k=dmCtxKey(), scr=route()==='teacher'&&tRoleA()?'보조강사 모집':DM_SCR[route()];
  DM.log=[{b:1,h:`<p>안녕하세요, ${DM_NAME}입니다. ${DM_IN()?'강사 포털 쓰는 법을 알려 드려요.':'로그인 전에 많이 묻는 것을 모았어요.'} 궁금한 것을 적거나 아래에서 골라 주세요.</p>`},
    {b:1,h:`${DM_IN()&&scr?`<p>지금 <b>${esc(scr)}</b> 화면이네요. 이런 걸 많이 물어보세요.</p>`:''}${dmChips(DM_CTX[k])}<button type="button" class="dm-more" data-dm="all">다른 질문 보기</button>`}]; }

/* 그리기: 단추 · 창은 한 번 만들고 내용만 바꿈 */
function dmEls(){ let f=document.getElementById('dmFab');
  if(!f){ document.body.insertAdjacentHTML('beforeend',`<button type="button" id="dmFab" class="dm-fab" aria-controls="dmPanel" aria-expanded="false" aria-label="${DM_NAME} 열기, 강사 포털 도움말">${DM_BOT}</button><span id="dmTip" class="dm-tip" aria-hidden="true"></span>
     <div id="dmDim" class="dm-dim" hidden></div><section id="dmPanel" class="dm-p" role="dialog" aria-modal="false" aria-labelledby="dmT" tabindex="-1" hidden>
      <div class="dm-hd"><span class="dm-grab" aria-hidden="true"></span><span class="dm-av">${DM_BOT}</span><span class="dm-ht"><b id="dmT">${DM_NAME}</b><small>강사 포털 도움말</small></span><button type="button" class="dm-x" data-dm="x">닫기</button></div>
      <div class="dm-log" id="dmLog" role="log" aria-live="polite" aria-relevant="additions"></div>
      <form class="dm-in" id="dmForm" autocomplete="off"><label class="sr-only" for="dmQ">${DM_NAME}에게 물어보기</label><input id="dmQ" name="dmq" type="text" enterkeyhint="send" maxlength="80" placeholder="${DM_NAME}에게 물어보기" autocomplete="off" spellcheck="false"><button type="submit" class="dm-send">보내기</button></form></section>`);
    f=document.getElementById('dmFab'); dmWire(); }
  return {f,p:document.getElementById('dmPanel'),d:document.getElementById('dmDim'),tip:document.getElementById('dmTip'),log:document.getElementById('dmLog')}; }
const dmBub = m => m.me?`<div class="dm-r dm-mine"><p class="dm-me">${esc(m.t)}</p></div>`:m.dots?`<div class="dm-r"><span class="dm-av">${DM_BOT}</span><div class="dm-b dm-dots" role="status" aria-label="${DM_NAME} 입력 중"><i></i><i></i><i></i></div></div>`
  :`<div class="dm-r${m.c?' cont':''}">${m.c?'<span class="dm-av" aria-hidden="true"></span>':`<span class="dm-av">${DM_BOT}</span>`}<div class="dm-b">${m.h}</div></div>`;
function dmLogPaint(add){ const E=dmEls(), L=E.log; if(!L) return;
  if(add){ L.insertAdjacentHTML('beforeend',DM.log.slice(-add).map((m,i)=>dmBub({...m,c:m.b&&DM.log[DM.log.length-add+i-1]&&DM.log[DM.log.length-add+i-1].b})).join('')); [...L.children].slice(-add).forEach(x=>x.classList.add('dm-new')); }
  else L.innerHTML=DM.log.map((m,i)=>dmBub({...m,c:m.b&&DM.log[i-1]&&DM.log[i-1].b})).join('');
  /* 새로 붙은 말풍선의 처음이 보이게: 긴 답이면 맨 아래가 아니라 답의 첫머리로 */
  const f=add?L.children[L.children.length-add]:null; L.scrollTop=f&&L.scrollHeight-f.offsetTop>L.clientHeight?f.offsetTop-8:L.scrollHeight; }
const dmDlg = () => [...document.querySelectorAll('[role="dialog"],[role="alertdialog"]')].some(x=>x.id!=='dmPanel'&&x.getClientRects().length);   /* 화면에 보이는 다른 창 */
const dmBusy = () => dmDlg()||(typeof SB_OPEN!=='undefined'&&SB_OPEN);
const dmNarrow = () => matchMedia('(max-width:760px)').matches;

/* render 뒤(070 enhanceTables)에서 부름: 보일지 · 위치 · 로그인 바뀜 */
function dmPaint(){ const on=!!(S&&S.ui&&(S.ui.role==='teacher'||S.ui.role==='admin')); document.body.classList.toggle('dm-on',!!on);
  const f=document.getElementById('dmFab'); if(!on){ if(f){ dmOpen(false,1); f.hidden=true; } return; }
  const E=dmEls(), who=S.ui.role+'|'+(S.ui.tAuth||'')+'|'+tRoleA()+'|'+(S.ui.role==='admin'?curBiz():'');
  { const A=dmAdm(), sm=E.p.querySelector('.dm-ht small'), q=document.getElementById('dmQ'), ph=`${DM_NAME}에게 ${A?'하려는 일 적기':'물어보기'}`; if(sm) sm.textContent=A?'운영 관리 도움말':'강사 포털 도움말'; if(q&&q.placeholder!==ph) q.placeholder=ph; E.f.setAttribute('aria-label',`${DM_NAME} 열기, ${A?'운영 관리':'강사 포털'} 도움말`); }
  if(DM.who!==who){ DM.who=who; DM.biz=''; dmHello(); if(DM.open) dmLogPaint(); }
  const bar=document.querySelector('.bf-bar'); E.f.style.setProperty('--dm-lift',bar&&bar.offsetParent?bar.offsetHeight+'px':'0px');
  const busy=dmBusy(); E.f.hidden=busy||DM.open&&dmNarrow(); if(busy&&DM.open) dmOpen(false,1);
  if(E.tip.textContent!==dmTipTxt()) E.tip.textContent=dmTipTxt(); }
/* 말풍선: 저절로 뜨지 않고 PC에서 단추에 마우스를 올리거나 키보드로 고를 때만 (11.528 · CSS .dm-fab:hover + .dm-tip) */
const dmTipTxt = () => dmAdm()?'어떤 기능이 있는지 궁금하시면 저를 눌러 주세요':DM_IN()?'궁금한 게 있으면 저를 눌러 주세요':'로그인이 어려우세요? 저를 눌러 주세요';
function dmOpen(on,quiet){ const E=dmEls(); if(on===DM.open) return; DM.open=on;
  E.f.setAttribute('aria-expanded',String(on));
  if(on){ dmQaLoad(); if(!DM.log.some(m=>m.me)) dmHello(); dmLogPaint();   /* 아직 묻지 않았으면 지금 화면에 맞춰 인사 */ E.p.hidden=false; E.d.hidden=!dmNarrow(); E.f.hidden=dmNarrow(); document.body.classList.toggle('dm-lock',dmNarrow());
    requestAnimationFrame(()=>{ E.p.classList.add('on'); E.d.classList.add('on'); });
    setTimeout(()=>{ const q=document.getElementById('dmQ'); if(!dmNarrow()&&q) q.focus({preventScroll:true}); else E.p.focus({preventScroll:true});   /* 휴대폰은 자판이 바로 올라오지 않게 창에 초점 */ },30); }
  else { E.p.classList.remove('on'); E.d.classList.remove('on'); document.body.classList.remove('dm-lock'); E.p.style.transform='';
    setTimeout(()=>{ if(!DM.open){ E.p.hidden=true; E.d.hidden=true; } },180); E.f.hidden=dmBusy();
    if(!quiet&&!E.f.hidden) E.f.focus({preventScroll:true}); } }
/* 묻고 답하기: 입력 중 표시를 잠깐 보인 뒤 답 */
function dmAsk(txt,x){ const L=x?[x]:dmFind(txt), top=L[0];
  dmSend(top?{pick:top.id}:dmAdm()?{t:txt,scr:route(),li:1,adm:1,biz:curBiz()}:{t:txt,scr:DM_IN()?route():'login',li:DM_IN()?1:0,biz:DM_IN()?curBiz():''});
  DM.log.push({me:1,t:x?x.q:txt},{dots:1}); dmLogPaint(2); const n0=DM.log.length-1;
  const wait=matchMedia('(prefers-reduced-motion:reduce)').matches?150:520;
  setTimeout(()=>{ DM.log=DM.log.filter(m=>!m.dots); const E=dmEls(); const d=E.log.querySelector('.dm-dots'); if(d) d.closest('.dm-r').remove();
    if(top){ const near=(x?dmCtxL().map(dmQ):L.slice(1)).filter(y=>y&&y!==top&&y.id!=='ct').slice(0,2);   /* 비슷한 질문: 고른 질문이면 이 화면 질문, 적은 질문이면 다음으로 맞은 것 */
      if(top.ct===1) near.push(dmQ('ct'));
      DM.log.push({b:1,h:dmAns(top)},{b:1,h:`<p>더 궁금한 게 있으세요?</p>${dmChips(near)}<button type="button" class="dm-more" data-dm="all">다른 질문 보기</button>`}); }
    else if(dmAdm()) DM.log.push({b:1,h:`<p>찾는 답을 아직 몰라요. 다른 말로 다시 적어 주세요. 이 질문은 관리자 「도움이 질문」에 남아 답을 넣을 수 있어요. 기능이 없거나 불편하면 시스템 개선 요청에 남겨 주세요.</p><button type="button" class="dm-go dm-ago" data-r="inq" data-s="inqTop=req">시스템 개선 요청 열기</button>`},{b:1,h:`<p>이런 질문은 바로 답할 수 있어요.</p>${dmChips(dmCtxL())}`});
    else DM.log.push({b:1,h:`<p>찾는 답을 아직 몰라요. 다른 말로 다시 적거나, 아래 담당자에게 문의해 주세요.</p>`},{b:1,h:dmCtHtml()},{b:1,h:`<p>이런 질문은 바로 답할 수 있어요.</p>${dmChips(DM_CTX[dmCtxKey()])}`});
    dmLogPaint(DM.log.length-n0); },wait); }
/* 모든 질문(주제별) */
function dmAll(){ if(dmAdm()){ const own=dmCustom().map(dmCv).filter(dmOk), G=NAV_GROUPS.map(([g,ks])=>[g,DM_AQA.filter(x=>ks.includes(x.r)&&!/^a-(slow|req)$/.test(x.id)&&dmOk(x))]).filter(x=>x[1].length);
    G.unshift(['처음 · 공통',DM_AQA.filter(x=>!x.r||x.r==='inq'&&/^a-(slow|req)$/.test(x.id)).filter(dmOk)]); if(own.length) G.push(['더 알아 두기',own]);
    DM.log.push({b:1,h:`<p>메뉴 묶음별로 모았어요.</p>${G.map(([g,ids])=>{ const c=dmChips(ids,g); return c?`<p class="dm-g">${esc(g)}</p>${c}`:''; }).join('')}`}); dmLogPaint(1); return; }
  const G=DM_IN()?[['수업 신청',['how','btn','miss','part','fld','res']],['내 수업',['ack','sched','cx','sch','off']],['제출 · 기록',['ra','rano','bp','doc','trx']],['계정 · 기타',['me','name','iv','man','odd','out','ct']]]
    :[['로그인',['pin','first','deny','name']],['등록 · 면접',['reg','asu','iv','oth']],['기타',['man','odd','ct']]];
  const own=(S.dmQaC||[]).map(dmCv).filter(dmOk); if(own.length) G.push(['더 알아 두기',own]);
  DM.log.push({b:1,h:`<p>주제별로 모았어요.</p>${G.map(([g,ids])=>{ const c=dmChips(ids,g); return c?`<p class="dm-g">${esc(g)}</p>${c}`:''; }).join('')}`}); dmLogPaint(1); }

function dmWire(){ const f=document.getElementById('dmFab'), p=document.getElementById('dmPanel'), d=document.getElementById('dmDim'), form=document.getElementById('dmForm');
  f.addEventListener('click',()=>dmOpen(!DM.open)); d.addEventListener('click',()=>dmOpen(false));
  p.addEventListener('click',e=>{ const b=e.target.closest('[data-dm],.dm-go'); if(!b) return;
    if(b.classList.contains('dm-ago')){ dmOpen(false,1); dmAGo(b.dataset.r,b.dataset.s); return; }   /* 관리자 바로 가기: 메뉴 안 칸 · 단계까지 */
    if(b.classList.contains('dm-go')){ dmOpen(false,1); return; }   /* 「… 열기」 단추: 창을 닫고 원래 동작(data-act)은 450 이 처리 */
    const k=b.dataset.dm; if(k==='x') dmOpen(false); else if(k==='q'){ const x=dmQ(b.dataset.v); if(x) dmAsk('',x); } else if(k==='all') dmAll();
    else if(k==='biz'){ DM.biz=b.dataset.v; DM.log.push({me:1,t:bzShort(((S.bizInfo||[]).find(x=>x.k===DM.biz)||{}).name||'')},{b:1,h:dmCtHtml()}); dmLogPaint(2); } });
  form.addEventListener('submit',e=>{ e.preventDefault(); const q=document.getElementById('dmQ'), v=q.value.trim(); if(!v) return; q.value=''; dmAsk(v); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&DM.open&&!dmDlg()){ e.preventDefault(); dmOpen(false); } });
  /* 휴대폰 자판: 다른 입력칸에 쓰는 동안 단추를 숨김 */
  document.addEventListener('focusin',e=>{ const t=e.target; document.body.classList.toggle('dm-kb',dmNarrow()&&!!t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&!p.contains(t)); });
  document.addEventListener('focusout',()=>setTimeout(()=>{ const a=document.activeElement; if(!a||!/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) document.body.classList.remove('dm-kb'); },0));
  /* 휴대폰: 머리를 아래로 끌면 닫힘(손가락을 따라 움직이고, 빨리 튕기거나 90px 넘게 내리면 닫음) */
  const hd=p.querySelector('.dm-hd'); let y0=0,t0=0,dy=0,drag=false;
  hd.addEventListener('pointerdown',e=>{ if(!dmNarrow()||e.target.closest('button')) return; drag=true; y0=e.clientY; t0=Date.now(); dy=0; hd.setPointerCapture(e.pointerId); p.classList.add('drag'); });
  hd.addEventListener('pointermove',e=>{ if(!drag) return; dy=Math.max(0,e.clientY-y0); p.style.transform=`translateY(${dy}px)`; });
  const end=()=>{ if(!drag) return; drag=false; p.classList.remove('drag'); const v=dy/Math.max(1,Date.now()-t0); if(dy>90||v>.5) dmOpen(false); else p.style.transform=''; };
  hd.addEventListener('pointerup',end); hd.addEventListener('pointercancel',end); }

/* 시연 화면(서버 없음): 화면 안에서만 흉내. App.html 이 서버(helpQa · helpLog)로 바꿈 */
function dmApi(fn,...a){ return dmApiDemo(fn,...a); }
function dmApiDemo(fn,...a){ const D=S.dmDemo=S.dmDemo||{log:[],qa:[],pick:{}}, d=a[0]||{}, now=new Date(Date.now()+9*36e5).toISOString().replace('T',' ').slice(0,19);
  if(fn==='helpQa') return Promise.resolve(D.qa.map(o=>({id:o.id,q:o.q,k:o.k,a:o.a,w:o.w,biz:o.biz})));
  if(fn==='helpLog'){ if(d.pick) D.pick[d.pick]=(D.pick[d.pick]||0)+1; else { const k=dmNorm(d.t); if(k.length>=2){ const o=D.log.find(x=>x.k===k); if(o){ o.n++; o.last=now; if(o.st==='ok') o.st='new'; } else D.log.unshift({k,t:String(d.t).slice(0,80),scr:d.scr,li:!!d.li,biz:d.biz||'-',n:1,first:now,last:now,st:'new'}); } } return Promise.resolve(true); }
  return Promise.reject(new Error('알 수 없는 요청')); }
