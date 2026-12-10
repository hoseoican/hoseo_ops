'use strict';
/* 드문 경우만 모은 줄거리: 예전 모양의 탭(「시기」 열이 없던 때) · 손으로 바뀐 머리글 · 열 수 없는 연도 파일 · 편집기에서 직접 돌리는 함수.
 * 평소 줄거리(scenario.js)가 지나가지 않는 길을 고친 서버와 예전 서버가 똑같이 지나가는지 봄. */
module.exports = function edge(T) {
  const W = T.world, call = T.call, direct = T.direct;
  W.files[W.mainId] = { id: W.mainId, name: '운영 관리 자료', sheets: [{ name: 'Sheet1', rows: [] }] }; W.order.push(W.mainId);
  W.props.LEGACY_S = '2026-w';
  direct('처음 설정', 'setup');
  const link = String(direct('운영자 링크', 'makeAdminLink')).split('?a=')[1];
  const K = (call('총괄 첫 로그인', 'adminLoginLoad', link, 'masterpw1', '', '') || {}).key;
  const prog = [{ key: 'p1', name: '시험 뉴스포츠', field: '체육', org: '호서대학교', conds: [], aliases: [] }];
  const row = (id, st) => ({ id, school: '시험1초등학교', region: '아산시', prog: 'p1', origProg: 'p1', org: '호서대학교', sc: { room: id + '반', count: '16', off: [] }, room: id + '반', days: [1], ts: 540, te: 620, perDay: 2, start: '2027-01-05', end: '2027-01-26', status: st, inst: st === 'final' ? 't1' : '', apps: [], aApps: [], thread: [] });
  const inst = { id: 't1', name: '강사일', phone: '010-1000-0001', email: 't1@example.invalid', kind: '전문강사', progs: ['p1'], fields: ['체육'], region: '천안시', years: 3 };
  call('기준 자료 저장', 'adminSave', K, { settings: { programs: prog, seasons: [{ k: '2026-w', name: '2026 겨울방학' }, { k: '2027-1', name: '2027 1학기' }], season: '2026-w' }, rows: [row('r1', 'wait'), row('r2', 'final')], instructors: [inst] });
  const tab = n => W.files[W.mainId].sheets.filter(s => s.name === n)[0];

  /* 「시기」 열이 생기기 전 모양으로 되돌린 탭 → 처음 읽을 때 새 모양으로 다시 씀 */
  tab('학급').rows.forEach(r => r.splice(10, 1));
  tab('학교').rows.forEach(r => r.splice(11, 1));
  call('예전 모양 탭 읽기(학교 화면)', 'bizContacts');
  const D = call('예전 모양 탭 읽기', 'adminLoad', K, true) || {};
  const tok = ((D.schoolLinks || [])[0] || {}).token;
  call('예전 모양에서 바뀐 뒤 학교 화면', 'schoolLoad', tok);

  /* 손으로 바뀐 머리글 · 열이 늘기 전의 강사 탭 머리글 */
  tab('학급').rows[0][1] = '학교명';
  call('머리글이 바뀐 탭 읽기', 'schoolLoad', tok);
  tab('강사').rows[0].length = 9;
  call('강사 탭 읽기(예전 머리글)', 'adminLoad', K, false, '');
  call('강사 저장(머리글 고침)', 'adminSave', K, { instructors: [Object.assign({}, inst, { note: '메모', rev: ((D.instructors || [])[0] || {}).rev })] });

  /* 처음 쓰던 시기 기록이 없을 때 */
  delete W.props.LEGACY_S;
  call('처음 쓰던 시기 다시 정함', 'adminLoad', K, true);

  /* 열 수 없는 연도 파일 */
  call('시기 바꾸기(다음 시기)', 'adminSetSeason', K, '2027-1');
  call('다음 시기 자료 저장', 'adminSave', K, { rows: [row('n1', 'wait')] });
  const yid = W.props.Y_2027;
  if (yid) { W.files[yid].locked = true; delete W.cache['ssok_' + yid]; }
  call('열 수 없는 파일(막힘)', 'adminLoad', K, false, '');
  call('열 수 없는 파일 뺀 뒤', 'adminLoad', K, false, '');
  call('시기 바꾸기(지금 시기)', 'adminSetSeason', K, '2026-w');
  call('빠진 파일 알림', 'adminLoad', K, true);
  direct('파일 점검(아직 막힘)', 'checkSheets');
  if (yid) W.files[yid].locked = false;
  direct('파일 점검(풀림)', 'checkSheets');
  call('시기 바꾸기(다음 시기) 2', 'adminSetSeason', K, '2027-1');
  /* 열다가 끊긴 표시가 남아 있던 경우: 다음 요청이 그 파일을 뺌 */
  if (yid) { delete W.cache['ssok_' + yid]; W.props.SS_TRY = JSON.stringify({ id: yid, label: 'Y_2027', at: 0 }); }
  call('열다 끊긴 표시가 남은 뒤', 'adminLoad', K, false, '');
  direct('파일 점검(다시)', 'checkSheets');
  call('시기 바꾸기(지금 시기) 2', 'adminSetSeason', K, '2026-w');

  /* 편집기에서 직접 돌리는 함수 */
  direct('계획안 폴더 확인', 'testDrive');
  direct('운영 비밀번호 지우기', 'resetAdminPassword');
  call('비밀번호 지운 뒤 문 열기', 'adminGate', link);
  call('비밀번호 다시 정하고 로그인', 'adminLoginLoad', link, 'masterpw2', '', '');
  direct('운영자 링크 새로 만들기', 'makeAdminLink');
  call('예전 링크(막힘)', 'adminGate', link);
};
