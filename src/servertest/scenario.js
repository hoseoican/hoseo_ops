'use strict';
/* 서버 함수들을 실제 쓰는 순서로 한 바퀴 부르는 시험 줄거리(가짜 자료만 씀).
 * T.call(표시, 함수, 인수…) → 서버가 돌려준 값(r). 실패해도 멈추지 않고 기록만 함(막아야 하는 요청도 일부러 넣음). */
module.exports = function scenario(T) {
  const W = T.world, call = T.call, direct = T.direct;
  W.files[W.mainId] = { id: W.mainId, name: '운영 관리 자료', sheets: [{ name: 'Sheet1', rows: [] }] }; W.order.push(W.mainId);
  W.props.DOCS_CODE = 'docs-code-0000'; W.props.LEGACY_S = '2026-w';   /* 운영 서버처럼 처음 쓰던 시기는 이미 정해져 있음 */
  direct('처음 설정', 'setup');
  const link = String(direct('운영자 링크', 'makeAdminLink')).split('?a=')[1];

  /* ---------- 총괄 관리자 · 기준 자료 ---------- */
  call('문 열기(비밀번호 전)', 'adminGate', link);
  const L0 = call('총괄 첫 로그인', 'adminLoginLoad', link, 'masterpw1', '', '') || {}, K = L0.key;
  const programs = [
    { key: 'p1', name: '시험 뉴스포츠', field: '체육', org: '호서대학교', conds: [{ id: 'c1', text: '교실 TV', kind: 'yn', required: true }], aliases: [] },
    { key: 'p2', name: '시험 과학', field: '창의과학', org: '호서대학교', conds: [{ id: 'c2', text: '실험 도구', kind: 'qty', per: '', min: 5, required: true }], aliases: [] },
    { key: 'p3', name: '시험 미술', field: '문화예술', org: '호서대학교', conds: [], aliases: [] },
    { key: 'p4', name: '시험 독서', field: '인문사회', org: '상명대학교', conds: [], aliases: [] },
    { key: 'p5', name: '시험 코딩', field: '교과교육', org: '유원대학교', conds: [], aliases: [] }
  ];
  const settings = { programs, holidays: ['2027-01-01'], seasons: [{ k: '2026-w', name: '2026 겨울방학', link: '' }, { k: '2027-1', name: '2027 1학기', link: '' }], season: '2026-w',
    activeOrgs: ['호서대학교', '상명대학교'], ops: { name: '시험운영', pos: '팀장', title: '앵커늘봄총괄센터', phone: '041-000-0000', email: 'ops@example.invalid', chat: '' },
    applyWin: { round: '1차', from: '2026-12-01T00:00', to: '2027-12-31T00:00', onlyOpen: false }, asstWin: { round: '1차', from: '2026-12-01T00:00', to: '2027-12-31T00:00' },
    tScore: { train: {}, trx: [{ id: 'x1', name: '교육청 연수', course: '공통', max: 10 }] }, kpi: { targets: {} } };
  const mkRow = (id, school, pk, status, o) => Object.assign({ id, school, region: '아산시', prog: pk, origProg: pk, org: (programs.filter(p => p.key === pk)[0] || {}).org || '호서대학교', out: false,
    sc: { room: id + '반', req: {}, count: '16', gk: '3', off: [] }, room: id + '반', expected: 16, grade: '3~4학년', apps: [], aApps: [], days: [1], ts: 540, te: 620, perDay: 2, total: 8,
    start: '2027-01-05', end: '2027-01-26', status, inst: '', thread: [], cond: {}, verified: {}, edited: {}, fix: [], flags: [], hist: [] }, o || {});
  const ST = ['wait', 'wait', 'proposed', 'fixed', 'recruit', 'recruit', 'final', 'confirmed', 'cancel'], rows = [];
  for (let s = 1; s <= 8; s++) for (let j = 0; j < 3; j++) {
    const n = (s - 1) * 3 + j, st = ST[n % ST.length], pk = 'p' + (1 + n % 3);
    rows.push(mkRow('r' + n, '시험' + s + '초등학교', pk, st, { days: [1 + n % 5], ts: 540 + (n % 4) * 100, te: 620 + (n % 4) * 100, inst: st === 'final' ? 't' + (1 + n % 2) : '' }));
  }
  rows.push(mkRow('ro1', '시험지역아동센터', 'p1', 'wait', { out: true }));
  rows.push(mkRow('rx1', '시험9초등학교', 'p4', 'recruit', { ext: true, extOrg: '상명대학교', days: [6], ts: 600, te: 680 }));
  rows.push(mkRow('rx2', '시험9초등학교', 'p4', 'fixed', { ext: true, extOrg: '상명대학교', days: [6], ts: 700, te: 780 }));
  rows.push(mkRow('rb1', '시험10초등학교', 'p3', 'recruit', { bundle: { id: 'b1' }, days: [3], ts: 900, te: 980 }));
  rows.push(mkRow('rb2', '시험10초등학교', 'p3', 'recruit', { bundle: { id: 'b1' }, days: [4], ts: 900, te: 980 }));
  rows.push(mkRow('ra1', '시험10초등학교', 'p2', 'final', { inst: 't3', aOpen: true, days: [5], ts: 1000, te: 1080 }));
  const insts = []; for (let i = 1; i <= 6; i++) insts.push({ id: 't' + i, name: '강사' + '일이삼사오육'[i - 1], phone: '010-1000-000' + i, email: 't' + i + '@example.invalid', kind: '전문강사', progs: ['p1', 'p2', 'p3', 'p4'], fields: ['체육', '창의과학'], region: '천안시', years: 3, issues: [] });
  const contact = n => ({ name: '담당' + n, phone: '041-000-000' + n, mobile: '010-2000-000' + n, email: 's' + n + '@example.invalid', consent: 'yes', share: 'yes', kakao: false });
  call('기준 자료 저장', 'adminSave', K, { settings, rows, instructors: insts, contacts: { '시험1초등학교': contact(1), '시험2초등학교': contact(2) } });
  let D = call('새로 열기', 'adminLoad', K, true) || {};
  const tok = {}; (D.schoolLinks || []).forEach(x => { tok[x.school] = x.token; });
  const A = call('관리자 계정 추가(사업)', 'adminAccounts', K, 'add', { biz: 'anchor', name: '시험담당', pw: 'bizadmin1', pos: '연구원', phone: '010-3000-0001', asOps: true }) || [];
  call('관리자 계정 추가(대학)', 'adminAccounts', K, 'add', { biz: 'anchor', org: '상명대학교', name: '상명담당', pw: 'orgadmin1' });
  call('관리자 계정 추가(방학집중형)', 'adminAccounts', K, 'add', { biz: 'vac', name: '방학담당', pw: 'vacadmin1', phone: '010-3000-0002', asOps: true });
  const a0 = (A.filter(a => a.name === '시험담당')[0] || {}).id;
  call('대표 담당자 지정', 'adminAccounts', K, 'face', { id: a0, on: true });
  call('관리자 정보 바꾸기', 'adminAccounts', K, 'info', { id: a0, pos: '선임연구원', phone: '010-3000-0009', chat: '' });
  call('관리자 목록', 'adminAccounts', K, 'list', {});

  /* ---------- 다른 사업 · 다른 시기 ---------- */
  call('사업 바꾸기(방학집중형)', 'adminSetBiz', K, 'vac');
  call('방학집중형 자료 저장', 'adminSave', K, { settings: { programs: [{ key: 'v1', name: '시험 방학 과학', field: '창의과학', org: '호서대학교', conds: [], aliases: [] }] },
    rows: [mkRow('v1', '시험1초등학교', 'v1', 'final', { inst: 't4', days: [3], ts: 780, te: 860 }), mkRow('v2', '시험21초등학교', 'v1', 'recruit', { days: [3], ts: 1100, te: 1180 }), mkRow('v3', '시험21초등학교', 'v1', 'wait', { days: [2] })], contacts: { '시험21초등학교': contact(5) } });
  call('사업 바꾸기(소외지역형)', 'adminSetBiz', K, 'rural');
  call('소외지역형 자료 저장', 'adminSave', K, { settings: { programs: [{ key: 'u1', name: '시험 지역 코딩', field: '교과교육', org: '호서대학교', conds: [], aliases: [] }] }, rows: [mkRow('u1', '시험31초등학교', 'u1', 'final', { inst: 't5', days: [2], ts: 800, te: 880 })] });
  call('사업 바꾸기(앵커늘봄)', 'adminSetBiz', K, 'anchor');
  call('시기 바꾸기(다음 시기)', 'adminSetSeason', K, '2027-1');
  call('다음 시기 자료 저장', 'adminSave', K, { rows: [mkRow('n1', '시험1초등학교', 'p1', 'wait', { start: '2027-03-08', end: '2027-06-28' }), mkRow('n2', '시험2초등학교', 'p2', 'recruit', { start: '2027-03-09', end: '2027-06-29', days: [2], ts: 840, te: 920 })] });
  call('시기 바꾸기(지금 시기)', 'adminSetSeason', K, '2026-w');
  D = call('자동 새로고침(바뀜)', 'adminLoad', K, false, '') || {};
  call('자동 새로고침(그대로)', 'adminLoad', K, false, D.h);
  call('새로 고침 버튼', 'adminLoad', K);

  /* ---------- 학교 · 기관 ---------- */
  const t1 = tok['시험1초등학교'];
  const S1 = call('학교 화면 열기', 'schoolLoad', t1) || { rows: [] };
  const draft = { contact: Object.assign(contact(1), { orAgree: true, addr: '충청남도 아산시 1' }), rows: S1.rows.filter(r => r.status === 'wait').map(r => ({ id: r.id, cond: { c1: { ans: 'yes' }, c2: { ans: 'yes', qty: '6' } }, sc: { gk: '3', spYn: 'no', count: '16', room: r.sc.room } })) };
  call('학교 임시 저장', 'schoolSave', t1, draft);
  call('학교 제출', 'schoolSubmit', t1, draft);
  call('운영안 수락', 'schoolAction', t1, 'r2', 'accept');
  call('휴강 알림', 'schoolAction', tok['시험3초등학교'], 'r6', 'offnotify', { d: '2027-01-12', why: '학교 행사' });
  call('수정 내용 확인', 'schoolAction', t1, 'r0', 'edseen');
  const Q = call('문의 접수', 'schoolInq', t1, 'new', { cat: 'sched', text: '일정 문의', rows: ['r1'], coord: 'done', want: '1월 18일' }) || {};
  const qid = ((Q.inq || [])[0] || {}).id;
  call('문의 추가', 'schoolInq', t1, 'reply', { id: qid, text: '추가 문의' });
  call('문의 답변', 'adminInq', K, '시험1초등학교', qid, 'reply', { text: '답변', st: 'done' });
  call('문의 확인 표시', 'schoolInq', t1, 'seen', { ids: [qid] });
  call('확정 인원 입력', 'schoolRatio', t1, [{ id: 'r0', total: 20 }, { id: 'r1', gr: { 1: 3, 2: 4, 3: 9 } }]);
  call('학년 채우기', 'schoolFill', t1, [{ id: 'r0', sc: { gk: 'mix', ga: '1', gb: '3' } }]);
  call('기관 안내 기록', 'adminMsMark', K, 'fix', [{ school: '시험1초등학교', sig: 's1', date: '2026-12-10' }], 'both');
  call('기관 안내 확인', 'schoolMsAck', t1, 'fix', 's1');
  const PV = call('학교 화면 미리보기', 'adminSchoolPreview', K, '시험2초등학교') || {};
  call('미리보기 열기', 'schoolLoad', PV.token);
  call('미리보기 저장(막힘)', 'schoolSave', PV.token, { rows: [] });
  call('학교 링크 새로 만들기', 'adminRegenToken', K, '시험2초등학교');
  call('학교 이름 바꾸기', 'adminRenameSchool', K, '시험8초등학교', '시험팔초등학교');
  call('잘못된 링크(막힘)', 'schoolLoad', 'nope-nope-nope-nope');

  /* ---------- 접속 신청 ---------- */
  call('접속 신청 화면', 'joinLoad', 'anchor');
  const J = call('접속 신청', 'joinRequest', { biz: 'anchor', school: '시험3초등학교', name: '신청일', phone: '041-000-0003', mobile: '010-2000-0003', email: 'j3@example.invalid', consent: 'yes', share: 'yes', kakao: true }) || {};
  call('접속 신청 상태', 'joinStatus', J.id, J.rtoken, 'anchor');
  call('접속 승인', 'adminJoinDecide', K, J.id, true);
  call('승인 메일 기록', 'adminJoinMarkMail', K, J.id);
  call('승인 문자 기록', 'adminJoinMarkSms', K, J.id);
  call('다시 들어오기', 'joinReenter', 'anchor', '시험3초등학교', '신청일', 'j3@example.invalid');
  const J2 = call('접속 신청 2', 'joinRequest', { biz: 'anchor', school: '시험4초등학교', name: '신청이', phone: '041-000-0004', mobile: '010-2000-0004', email: 'j4@example.invalid', consent: 'yes' }) || {};
  call('접속 반려', 'adminJoinDecide', K, J2.id, false, '확인 필요');
  call('승인 취소', 'adminJoinRevoke', K, J.id, false);
  call('방학집중형 접속 신청 화면', 'joinLoad', 'vac');

  /* ---------- 강사 ---------- */
  call('강사 포털 문의 안내', 'bizContacts');
  call('강사 로그인(비밀번호 정하기 전)', 'teacherLogin', '강사일', '010-1000-0001', '123456', null, '');
  const P1 = call('강사 첫 로그인', 'teacherLogin', '강사일', '010-1000-0001', '123456', '123456', '') || {}, T1 = P1.token;
  call('강사 로그인', 'teacherLogin', '강사일', '010-1000-0001', '123456', null, '');
  call('강사 화면 새로고침', 'teacherRefresh', T1);
  call('강사 로그인(틀린 비밀번호)', 'teacherLogin', '강사일', '010-1000-0001', '999999', null, '');
  call('강사 로그인(명단에 없음)', 'teacherLogin', '없는사람', '010-9999-0000', '123456', null, '');
  const cf = { all: true, noSub: true, keep: true, dc: 1 };
  call('수업 신청', 'teacherApply', T1, 'r4', '메모', cf);
  call('수업 신청(묶음)', 'teacherApply', T1, 'rb1', '', cf);
  call('수업 신청(타대학 수업)', 'teacherApply', T1, 'rx1', '', cf);
  call('수업 신청(방학집중형)', 'teacherApply', T1, 'v2', '', cf);
  call('수업 신청(확인 빠짐 · 막힘)', 'teacherApply', T1, 'r5', '', { all: true });
  call('신청 취소', 'teacherUnapply', T1, 'r4');
  call('배치 확인', 'teacherAck', T1, ['r6'], 'ok', '');
  call('휴강 알림 확인', 'teacherOffSeen', T1, 'r6', '2027-01-12');
  call('서류 제출 확인증', 'teacherDocsTicket', T1);
  call('강사 정보 보완(바뀜 없음)', 'teacherComplete', T1, {}, '');
  call('강사 정보 보완(담당 프로그램이 있어도 고른 분야 더함)', 'teacherComplete', T1, { fields: ['문화예술', '기후환경'] }, '');
  const P2 = call('강사 2 첫 로그인', 'teacherLogin', '강사이', '010-1000-0002', '234567', '234567', '') || {};
  call('배치 일정 불가 알림', 'teacherAck', P2.token, ['r15'], 'no', '그 주는 어렵습니다');
  call('배정 취소', 'teacherCancelAssign', P2.token, 'r15', '개인 사정');
  call('비밀번호 초기화 요청', 'teacherPinReq', '강사이', '010-1000-0002');
  call('비밀번호 초기화', 'adminResetPin', K, 't2');
  call('비밀번호 초기화 요청 2', 'teacherPinReq', '강사일', '010-1000-0001');
  call('초기화 요청 반려', 'adminPinReqDismiss', K, 't1');
  const PA = call('보조강사 가입', 'asstSignup', { name: '보조일', phone: '01040000001', email: 'a1@example.invalid', pin: '654321', pin2: '654321', consent: true, job: '대학생', years: 0, car: 'yes', region: '천안시', jobSchool: '시험대', jobMajor: '교육' }) || {};
  call('보조강사 신청', 'teacherApplyAsst', PA.token, 'ra1', '', 1);
  call('보조강사 신청 취소', 'teacherUnapplyAsst', PA.token, 'ra1');
  call('보조강사 로그인', 'teacherLogin', '보조일', '010-4000-0001', '654321', null, 'asst');
  const X1 = call('외부 연수 제출', 'teacherTrxSubmit', T1, { type: 'x1', tname: '시험 연수', date: '2026-12-01', hours: 2, file: 'data:application/pdf;base64,AAAA', fname: 'a.pdf' }) || {};
  const xid = ((X1.trx || [])[0] || {}).id;
  call('외부 연수 목록', 'adminTrxLoad', K);
  call('외부 연수 이수증 보기', 'adminTrxFile', K, xid);
  call('외부 연수 반려', 'adminTrxDecide', K, [xid], 'no', '이수증 확인 불가', '메모');
  call('외부 연수 다시 제출', 'teacherTrxSubmit', T1, { id: xid, type: 'x1', tname: '시험 연수', date: '2026-12-01', hours: 3 });
  call('외부 연수 승인', 'adminTrxDecide', K, [xid], 'ok', '', '', {});
  call('외부 연수 거두기(승인됨 · 막힘)', 'teacherTrxCancel', T1, xid);

  /* ---------- 타대학 · 대학 계정 ---------- */
  const UL = call('희망 강사 선택 링크', 'adminUnivLink', K, '상명대학교') || [];
  const ut = String(((UL.filter(x => x.org === '상명대학교')[0] || {}).link || '').split('?u=')[1] || '');
  call('타대학 화면', 'univLoad', ut);
  call('희망 강사 선택', 'univWish', ut, 'rx1', 't1');
  call('희망 강사 해제', 'univWish', ut, 'rx1', '');
  const UJ = call('대학 접속 링크', 'adminUnivJoin', K, '상명대학교') || {}, uj = UJ['상명대학교'];
  call('대학 접속 문', 'univGate', link, uj);
  const RO = call('대학 담당자 등록', 'univRegister', link, uj, { name: '상명신규', pw: 'univpass1', phone: '010-5000-0001', pos: '연구원' }) || {}, KO = RO.key;
  const DO = call('대학 계정 자동 새로고침', 'adminLoad', KO, false, '') || { rows: [] };
  const mine = (DO.rows || []).filter(r => r.id === 'rx2')[0];
  if (mine) { mine.memo = '대학 메모'; call('대학 계정 저장', 'adminSave', KO, { rows: [mine], settings: { programs: programs.filter(p => p.org === '상명대학교').map(p => Object.assign({}, p, { name: '시험 독서 2' })), applyWinOrg: { '상명대학교': { round: '추가', from: '2026-12-01T00:00', to: '2027-01-31T00:00' } } } }); }
  call('대학 계정 다른 학급 저장(걸러짐)', 'adminSave', KO, { rows: [Object.assign({}, rows[0], { memo: 'x' })] });
  call('대학 계정 비밀번호 바꾸기', 'adminPwSelf', KO, 'univpass1', 'univpass2');
  call('대학 계정 면접 자료', 'adminIvLoad', KO);
  call('대학 계정 민원 대장', 'adminMwLoad', KO);
  const RB = call('사업 관리자 로그인', 'adminLoginLoad', link, 'bizadmin1', 'anchor', '시험담당') || {};
  call('사업 관리자 자동 새로고침', 'adminLoad', RB.key, false, '');
  call('사업 관리자 로그인(틀린 비밀번호)', 'adminLoginLoad', link, 'wrongwrong', 'anchor', '시험담당');
  call('방학집중형 관리자 로그인', 'adminLoginLoad', link, 'vacadmin1', 'vac', '방학담당');
  call('강사서류 로그인(총괄)', 'docsLogin', 'masterpw1', '', '');
  call('강사서류 로그인(사업)', 'docsLogin', 'bizadmin1', 'anchor', '시험담당');
  call('강사서류 접근 코드', 'docsCode', K);
  call('강사서류 강사 목록', 'docsInstList', 'docs-code-0000');
  call('강사서류 배치 이력', 'docsInstHistory', 'docs-code-0000', '강사일', '010-1000-0001', '2026-01-01', '2027-12-31');
  call('강사 배치 실적', 'adminInstHistory', K, 't1', '', '');

  /* ---------- 통계 · 교구재 · 민원 · 계획안 ---------- */
  const SL = call('통계 공유 링크', 'adminStatsLink', K, 'on') || '';
  call('통계 자료 올리기', 'adminStatsPut', K, { id: 'ds1', name: '시험 자료', year: 2026, at: '2026-12-10', rows: [{ org: '호서대학교', school: '시험1초등학교', prog: '시험 과학', stu: 10, ses: 8, period: '겨울방학' }] });
  call('통계 보기(공유 링크)', 'statsView', String(SL).split('?st=')[1]);
  call('통계 자료 불러오기', 'adminStatsLoad', K);
  call('운영현황 시트 반영', 'adminStatsSync', K, [{ id: 'gs_2026_겨울방학', year: 2026, period: '겨울방학', name: '시트', rows: [{ org: '호서대학교', school: '시험2초등학교', prog: '시험 미술', stu: 12, ses: 8, period: '겨울방학' }] }]);
  call('통계 자료 지우기', 'adminStatsDel', K, 'ds1');
  call('교구재 저장', 'adminKitPut', K, ['시험과학'], [{ pk: '시험과학', pname: '시험 과학', id: 'k1', name: '실험 도구', spec: '', cat: '소모품', ret: true, basis: 'stu', per: 1, unit: '개', ses: '1~2' }]);
  call('교구재 불러오기', 'adminKitLoad', K);
  call('프로그램 현황 저장', 'adminDevPut', K, ['p1'], [{ key: 'p1', name: '시험 뉴스포츠', univ: '호서대', field: '체육', stage: '운영' }]);
  call('민원 저장', 'adminMwPut', K, [{ id: 'mw-0001', kind: 'inst', org: '호서대학교', date: '2026-12-10', target: 't1', targetName: '강사일', type: '지각', level: 1, status: 'open', desc: '내용', acts: [{ t: '조치' }] }]);
  call('민원 불러오기', 'adminMwLoad', K);
  call('민원 지우기', 'adminMwDel', K, ['mw-0001']);
  call('계획안 차시표 저장', 'adminPlanSave', K, { prog: 'p1', org: '호서대학교', mode: 'own', src: { name: 'a.hwp' }, meta: { 목표: '시험' }, lessons: [{ topic: '주제 1', acts: '활동' }, { topic: '주제 2', acts: '활동' }] });
  call('계획안 차시표 저장(같이 쓰기)', 'adminPlanSave', K, { prog: 'p1', org: '상명대학교', mode: 'share', from: '호서대학교' });
  call('계획안 시기 구성', 'adminPlanCfg', K, 'p1|호서대학교', 'in', { ses: [1] });
  call('계획안 차시표 삭제', 'adminPlanDel', K, 'p1', '상명대학교');
  const PU = call('계획안 파일 올리기', 'adminPlanUpload', K, 'p1', 'plan.pdf', 'AAAA') || {};
  call('계획안 링크 연결', 'adminPlanLink', K, 'p1', 'https://drive.google.com/file/d/' + PU.id + '/view');
  call('배치 완료 메일 기록', 'adminResultMark', K, '시험1초등학교', 's1@example.invalid', ['목록.xlsx']);
  call('강사 서류 발송 기록', 'adminDocsSent', K, { '시험1초등학교': { date: '2026-12-10', count: 2, all: 3 } });
  call('전체 사업 목록', 'adminAllBiz', K, { list: true });
  call('전체 사업 운영현황', 'adminAllBiz', K, {});
  call('강사 확인 실패 기록', 'adminLoginFails', K);
  const EX = call('운영 목록 시트 만들기', 'adminExportToSheet', K, [['학교', '학급'], ['시험1초등학교', 'r0반']], '시험 내보내기') || '';
  call('시트 읽기', 'adminSheetRead', K, EX);
  call('시트에 반영', 'adminSheetWrite', K, EX, [{ tab: '운영 목록', row: 2, col: 2, value: 'r0-1반', chk: { col: 1, val: '시험1초등학교' }, label: '학급', school: '시험1초등학교' }]);

  /* ---------- 강사 면접 ---------- */
  call('면접 회차 저장', 'adminIvPut', K, [{ kind: 'round', id: 'ivr-t1', org: '호서대학교', title: '시험 면접', place: '시험 장소', open: true, from: '2026-12-01', to: '2027-01-31', range: { from: '2026-12-14', to: '2026-12-18', dows: [1, 2, 3, 4, 5], sp: '10:00-12:00' }, days: [], off: {} },
    { kind: 'form', id: 'ivf-t1', org: '호서대학교', name: '시험 심사표', items: [{ t: '전문성', max: 50 }] }, { kind: 'cfg', id: 'ivcfg', org: '호서대학교' }]);
  call('면접 회차 보기', 'ivPublic');
  const cv = { univ: '호서대학교', role: ['주강사'], aff: '시험 소속', job: '강사', degree: '학사', main: '창의과학', add: [], subj: { '창의과학': ['과학'] }, etc: '', rg1: '충청남도', rg2: '천안시', addr: '시험로 1', area: ['천안시'], car: '있음', birth: '1990-01-01',
    edu: [{ p: '2010-2014', s: '시험대학교', m: '교육' }], career: [1, 2, 3].map(i => ({ p: '202' + i, s: '시험 기관', m: '수업' })), cert: [], noCert: true, intro: '소개', cdesc: '경력' };
  const N = ['홍길동', '010-7000-0001', '111111'];
  const IP = call('신규 강사 등록', 'ivPool', { name: N[0], phone: N[1], pin: N[2], agree: true, email: 'h@example.invalid', years: 2, cv, otherIv: { has: false }, photo: 'data:image/jpeg;base64,AAAA', sign: 'data:image/png;base64,AAAA' }) || {};
  const aid = (IP.app || {}).id;
  call('신규 강사 등록(빈 칸 · 막힘)', 'ivPool', { name: '김빈칸', phone: '010-7000-0009', pin: '111111', agree: true, email: '', years: 2, cv, otherIv: { has: false }, photo: 'data:image/jpeg;base64,AAAA', sign: 'data:image/png;base64,AAAA' });
  call('신청 확인', 'ivMine', N[0], N[1], N[2]);
  call('등록 내용 고치기', 'ivPoolAct', N[0], N[1], N[2], aid, 'update', { cv: Object.assign({}, cv, { aff: '시험 소속 2' }), email: 'h2@example.invalid', years: 3 });
  let IA = (call('면접 자료 불러오기', 'adminIvLoad', K) || { list: [] }).list.filter(o => o.id === aid)[0] || {};
  call('보완 요청', 'adminIvPatch', K, [{ id: aid, set: { sup: { items: ['학력'], why: '빈 칸', at: '12/10 10:00', by: '시험' } } }]);
  call('보완 제출', 'ivPoolAct', N[0], N[1], N[2], aid, 'update', { cv: Object.assign({}, cv, { aff: '시험 소속 3' }) });
  call('이 정보로 면접 신청', 'ivPoolAct', N[0], N[1], N[2], aid, 'apply', { rid: 'ivr-t1', slot: '2026-12-14 10:00' });
  call('예전 화면 자료로 저장(시간 지켜짐)', 'adminIvPut', K, [Object.assign({}, IA, { psent: '12/10', _base: IA.upd })], { keepRes: true });
  call('등록 확인', 'adminIvPatch', K, [{ id: aid, set: { chk: { at: '12/10 10:05', by: '시험' }, sup: null } }]);
  call('이력서 사진', 'adminIvPhoto', K, aid);
  call('일정 변경', 'ivAct', N[0], N[1], N[2], aid, 'chg', '사정', '2026-12-15 10:15');
  IA = (call('면접 자료 불러오기 2', 'adminIvLoad', K) || { list: [] }).list.filter(o => o.id === aid)[0] || {};
  call('일정 확인 보냄', 'adminIvPut', K, [Object.assign({}, IA, { status: 'sent', sent: '12/10', _base: IA.upd })], { keepRes: true });
  call('참석 확정', 'ivAct', N[0], N[1], N[2], aid, 'ok');
  call('지워진 면접 시간 점검', 'adminIvLost', K);
  call('되살리기(대상 아님 · 막힘)', 'adminIvRestore', K, aid, 'ivr-t1', '2026-12-14 10:00');
  IA = (call('면접 자료 불러오기 3', 'adminIvLoad', K) || { list: [] }).list.filter(o => o.id === aid)[0] || {};
  call('합격 처리', 'adminIvPut', K, [Object.assign({}, IA, { status: 'pass', scores: { '심사1': { by: '심사1', pos: '', items: [40], total: 40, memo: '' } }, _base: IA.upd })], { keepRes: true });
  call('면접 점수 등록', 'adminIvScoreImport', K, [{ id: 'ivs-t1', tid: 't1', org: '호서대학교', date: '2026-12-01', judge: '심사2', items: [45], total: 45 }]);
  call('면접 점수 삭제', 'adminIvScoreDel', K, 't1', 'ivs-t1');
  call('로그인한 강사 면접 신청', 'teacherIvApply', T1, { rid: 'ivr-t1', region: '충청남도 천안시', mode: 'slot', slot: '2026-12-16 10:00', field: '체육', years: 3 });
  const TI = (((call('강사 화면 새로고침 2', 'teacherRefresh', T1) || {}).iv || {}).apps || []).filter(a => a.rid === 'ivr-t1')[0] || {};
  call('로그인한 강사 면접 취소', 'teacherIvAct', T1, TI.id, 'cancel', '사정');
  call('예전 신청서', 'ivApply', { rid: 'ivr-t1', name: '옛신청', phone: '010-7000-0002', agree: true, region: '충청남도 아산시', mode: 'slot', slot: '2026-12-16 11:00', pin: '222222', field: '체육', years: 1 });
  call('심사표 지우기', 'adminIvDel', K, ['ivf-t1']);

  /* ---------- 면접 대상 가리기 · 타대학 면접 결과 대기 (서버 2026.12.11-1부터) ---------- */
  call('면접 점수 다시 등록', 'adminIvScoreImport', K, [{ id: 'ivs-t2', tid: 't1', org: '호서대학교', date: '2026-12-01', judge: '심사3', items: [40], total: 40 }]);
  call('면접 완료 강사의 신규 등록(막힘)', 'ivPool', { name: '강사일', phone: '010-1000-0001', pin: '111111', agree: true, email: 'x@example.invalid', years: 2, cv, otherIv: { has: false }, photo: 'data:image/jpeg;base64,AAAA', sign: 'data:image/png;base64,AAAA' });
  call('타대학 질문 빠짐(막힘)', 'ivPool', { name: '김질문', phone: '010-7000-0011', pin: '111111', agree: true, email: 'q@example.invalid', years: 2, cv, photo: 'data:image/jpeg;base64,AAAA', sign: 'data:image/png;base64,AAAA' });
  const O1 = call('타대학 면접 봤다고 등록', 'ivPool', { name: '이타대', phone: '010-7000-0012', pin: '121212', agree: true, email: 'o@example.invalid', years: 2, cv: Object.assign({}, cv, { univ: '호서대학교' }), otherIv: { has: true, orgs: ['상명대학교'], year: '2025' }, photo: 'data:image/jpeg;base64,AAAA', sign: 'data:image/png;base64,AAAA' }) || {};
  const oid = (O1.app || {}).id;
  call('타대학 신청 확인', 'ivMine', '이타대', '010-7000-0012', '121212');
  call('상명대 계정 대기 목록', 'adminIvLoad', KO);
  call('상명대 결과 등록(빈 점수 · 막힘)', 'adminIvOther', KO, oid, 'score', { date: '2025-08-20', total: '' });
  call('상명대 결과 등록', 'adminIvOther', KO, oid, 'score', { date: '2025-08-20', total: 82, judge: '심사' });
  call('결과 등록 뒤 신청 확인', 'ivMine', '이타대', '010-7000-0012', '121212');
  call('결과 등록 뒤 면접 신청(막힘)', 'ivPoolAct', '이타대', '010-7000-0012', '121212', oid, 'apply', { rid: 'ivr-t1', slot: '2026-12-17 10:00' });
  const O2 = call('타대학 2곳 · 기록 없음 시험 등록', 'ivPool', { name: '박없음', phone: '010-7000-0013', pin: '131313', agree: true, email: 'n@example.invalid', years: 1, cv, otherIv: { has: true, orgs: ['상명대학교', '유원대학교'], year: '2026' }, photo: 'data:image/jpeg;base64,AAAA', sign: 'data:image/png;base64,AAAA' }) || {};
  call('상명대 기록 없음', 'adminIvOther', KO, (O2.app || {}).id, 'none');
  call('총괄이 유원대 대신 기록 없음', 'adminIvOther', K, (O2.app || {}).id, 'none', { org: '유원대학교' });
  call('다른 대학 계정 처리(막힘)', 'adminIvOther', KO, oid, 'none');
  call('신청 확인에서 타대학 답 고치기', 'ivPoolAct', N[0], N[1], N[2], aid, 'other', { otherIv: { has: true, orgs: ['연암대학교'], year: '2026' } });
  const P3 = call('강사 3 첫 로그인', 'teacherLogin', '강사삼', '010-1000-0003', '345678', '345678', '') || {};
  call('로그인 강사 타대학 결과 요청', 'teacherIvOther', P3.token, { has: true, orgs: ['단국대학교'], year: '2025' });
  call('로그인 강사 요청 고치기', 'teacherIvOther', P3.token, { has: true, orgs: ['단국대학교', '연암대학교'], year: '2026' });
  call('면접 완료 강사의 면접 신청(막힘)', 'teacherIvApply', T1, { rid: 'ivr-t1', region: '충청남도 천안시', mode: 'slot', slot: '2026-12-17 11:00', field: '체육', years: 3 });

  /* ---------- 공개 시기 바꾸기 · 끝 ---------- */
  call('공개 시기 바꾸기', 'adminSave', K, { settings: { season: '2027-1' } });
  call('강사 화면(시기 바뀐 뒤)', 'teacherRefresh', T1);
  call('학교 화면(시기 바뀐 뒤)', 'schoolLoad', t1);
  call('접속 신청 화면(시기 바뀐 뒤)', 'joinLoad', 'anchor');
  call('새로 열기(시기 바뀐 뒤)', 'adminLoad', K, true);
  call('총괄 다시 로그인', 'adminLoginLoad', link, 'masterpw1', '', '');
  call('로그아웃', 'adminLogout', K);
  call('로그아웃 뒤(막힘)', 'adminLoad', K, false, '');
};
