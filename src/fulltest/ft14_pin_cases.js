var ok=true; function ck(l,c,x){ ok=ok&&!!c; console.log((c?'  통과 ':'  실패 ')+l+(x!==undefined?' · '+x:'')); }
function app(id,name,phone,pin,extra){ var o=Object.assign({kind:'app',id:id,name:name,phone:phone,mode:'pool',status:'pool',org:'호서대학교',cv:{edu:[]},tAt:'2026-12-01 09:00:00'},extra||{}); if(pin){ o.pinSalt='s'+id; o.pinHash=pwHash_(o.pinSalt,pin); } return o; }
function err(f){ try{ f(); return ''; }catch(e){ return e.message; } }
/* A. 신규 강사: 초기화 요청 → 관리자 초기화 → 신청 확인에서 새 번호 */
__iv=[app('a1','홍길동','010-7000-0001','111111')];
var r=teacherPinReq('홍길동','010-7000-0001'); var L=pinReqs_();
ck('신규 강사 초기화 요청 접수', r.ok && L.length===1 && L[0].kind==='iv' && L[0].id==='iv:01070000001', JSON.stringify(L[0]));
ck('같은 요청 두 번은 already', teacherPinReq('홍길동','010-7000-0001').already===true);
ck('모르는 사람은 거절', /확인되지 않습니다/.test(err(function(){ teacherPinReq('김없음','010-7999-0000'); })));
adminResetPin('k','iv:01070000001');
ck('초기화하면 이력서 비밀번호 지워지고 표시', !__iv[0].pinHash && !!__iv[0].pinReset && pinReqs_().length===0);
ck('초기화 뒤 예전 번호로 신청 확인 안 됨', /신청한 면접이 없습니다|맞지 않습니다/.test(err(function(){ ivMineOf_('홍길동','010-7000-0001','111111'); })));
ck('초기화 뒤 처음 넣은 번호가 새 비밀번호', ivPinNew_('홍길동','010-7000-0001','222222')===true && __iv[0].pinHash===pwHash_(__iv[0].pinSalt,'222222') && !__iv[0].pinReset);
ck('새 번호로 신청 확인', ivMineOf_('홍길동','010-7000-0001','222222').mine.length===1);
ck('두 번째부터는 새로 정하지 않음', ivPinNew_('홍길동','010-7000-0001','333333')===false);
/* B. 합격 → 명단 등록 때 비밀번호 이어 씀 (여러 기록이면 최근 것) */
__iv=[app('b1','이선발','010-7000-0002','444444',{tAt:'2026-12-01 09:00:00'}), app('b2','이선발','010-7000-0002','555555',{tAt:'2026-12-05 09:00:00',mode:'slot',status:'pass',rid:'r1'})];
var I=ivInstFor_(__iv[1], ivAll_(), '호서대학교', '면접 합격');
ck('합격 등록에 최근 이력서 비밀번호', I.isNew && I.t.pinHash===pwHash_('sb2','555555'), I.t.pinHash);
writeRecords_('inst',[I.t]);
teacherOf_=function(n,p){ return readAll_('inst').filter(function(x){ return normPhone_(x.phone)===normPhone_(p); })[0]||null; };
ck('합격 뒤 이력서 비밀번호로 로그인', !!teacherLogin('이선발','010-7000-0002','555555').token);
ck('다른 번호로는 로그인 안 됨', /맞지 않습니다/.test(err(function(){ teacherLogin('이선발','010-7000-0002','444444'); })));
/* C. 예전에 합격(비밀번호 안 옮겨짐) · 아직 로그인 안 함 */
__inst=[{id:'t3',name:'박예전',phone:'010-7000-0003'}]; __iv=[app('c1','박예전','010-7000-0003','666666')];
ck('첫 로그인: 이력서 비밀번호가 아니면 거절', /이력서를 낼 때 정한 비밀번호/.test(err(function(){ teacherLogin('박예전','010-7000-0003','999999'); })));
ck('첫 로그인: 이력서 비밀번호면 그대로 로그인 · 저장', !!teacherLogin('박예전','010-7000-0003','666666').token && readAll_('inst')[0].pinHash===pwHash_('sc1','666666'));
/* D. 명단 강사 초기화: 로그인 · 이력서 비밀번호 함께 지우고, 로그인에서 새로 정하면 이력서 기록도 같게 */
teacherPinReq('박예전','010-7000-0003'); adminResetPin('k','t3');
ck('명단 강사 초기화: 둘 다 지움', !readAll_('inst')[0].pinHash && !__iv[0].pinHash && __iv[0].pinReset);
var n1=teacherLogin('박예전','010-7000-0003','777777'); ck('초기화 뒤 로그인은 새로 정하기', n1.needPin===true);
teacherLogin('박예전','010-7000-0003','777777','777777');
ck('새로 정한 번호가 이력서 기록에도', __iv[0].pinHash===readAll_('inst')[0].pinHash && !__iv[0].pinReset);
/* E. 담당자 화면 저장이 비밀번호를 되돌리지 않음 */
var c0=__iv[0], o=JSON.parse(JSON.stringify(c0)); o.pinHash='예전'; o.pinSalt='예전'; o.pinReset='x'; ivKeepTeacher_(o,c0,true,'');
ck('담당자 저장은 서버 비밀번호 유지', o.pinHash===c0.pinHash && o.pinSalt===c0.pinSalt && o.pinReset===undefined);
ck('관리자 자료에 비밀번호 값 없음', adminIvLoad('k').list.every(function(x){ return !x.pinHash && !x.pinSalt; }));
console.log(ok?'결과: 모두 통과':'결과: 실패 있음');
