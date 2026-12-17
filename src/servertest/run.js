'use strict';
/* 서버 코드 시험: 가짜 구글 서비스 위에서 줄거리(scenario.js)를 돌림.
 *   node run.js <서버.gs>            한 벌 돌려 실패한 요청과 구글 서비스 호출 횟수를 봄
 *   node run.js <예전.gs> <새.gs>    두 벌을 같은 순서로 돌려 응답 · 남은 자료가 글자 그대로 같은지, 호출 횟수가 어떻게 달라졌는지 봄
 * 고친 서버가 예전과 같은 일을 하는지(기능 유지) 배포 전에 확인하는 용도. */
const { makeWorld, load, snapshot } = require('./gas_mock');
const SCENES = [['', require('./scenario')], ['[드문 경우] ', require('./scenario_edge')]];
/* 견줄 때 빼는 것: 끝난 일회성 보정 표시(예전 서버만 남김) · 기본 파일을 열었다는 표시(새 서버는 기본 파일을 한 번만 열어 이 표시가 필요 없음)
   2026.12.17-6부터 자료 지문(h)이 두 조각(본문.다른 사업 배치)이라 예전 서버와 견줄 때는 IGNORE=h 로 돌림 */
const SKIP = { props: [/^FIX_ORG_ACTORS_1$/], cache: [/^ssok_MAINFILE/, /^xbL_/] };   /* xbL_: 다른 사업 배치 6시간 사본(2026.12.17-6부터 새 서버만 남김) */
const KINDS = ['속성 읽기', '속성 쓰기', '캐시 읽기', '캐시 쓰기', '파일 열기', '탭 찾기', '시트 크기', '시트 읽기', '시트 쓰기', '잠금', '세션', '드라이브', '계산'];
const WATCH = ['문 열기(비밀번호 전)', '총괄 다시 로그인', '사업 관리자 로그인', '새로 열기(시기 바뀐 뒤)', '자동 새로고침(그대로)', '자동 새로고침(바뀜)', '기준 자료 저장', '강사 포털 문의 안내', '강사 로그인', '강사 화면 새로고침', '수업 신청', '학교 화면 열기', '학교 임시 저장', '접속 신청 화면', '면접 회차 보기', '면접 자료 불러오기'];

function play(path, patch) {
  const srv = load(path, patch), steps = [];
  SCENES.forEach(([pre, scene]) => {   /* 줄거리마다 새 자료에서 시작 */
    const world = makeWorld();
    const rec = (label, fn, r, ok, err) => { steps.push({ label: pre + label, fn, ok, err, out: r.out, counts: r.counts, snap: snapshot(world, SKIP) }); };
    scene({ world,
      call(label, fn, ...args) { const r = srv.call(world, fn, args); rec(label, fn, r, !!r.out.ok, r.out.error || ''); return r.out.ok ? r.out.r : undefined; },
      direct(label, fn, ...args) { let r; try { r = srv.direct(world, fn, args); } catch (e) { rec(label, fn, { out: { ok: false, error: String(e && e.message || e) }, counts: {} }, false, String(e && e.stack || e).split('\n').slice(0, 2).join(' ← ')); return undefined; } rec(label, fn, { out: { ok: true, r: r.out }, counts: r.counts }, true, ''); return r.out; } });
  });
  return { steps, ver: srv.version() };
}
const total = c => KINDS.reduce((n, k) => n + (c[k] || 0), 0);
/* IGNORE=키1,키2 : 일부러 새로 넣은 칸을 빼고 견줌(응답의 칸 · 시트에 저장된 JSON 안의 칸) */
const IGN = (process.env.IGNORE || '').split(',').filter(Boolean);
const norm = out => JSON.stringify(out, (k, v) => (k === 'ms' || k === 'loadMs' || IGN.indexOf(k) >= 0 ? undefined : v));
const snapN = t => IGN.reduce((x, k) => x.replace(new RegExp('\\\\"' + k + '\\\\":\\{[^{}]*\\},?', 'g'), ''), t);
function firstDiff(a, b) { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return '…' + a.slice(Math.max(0, i - 70), i + 110) + '\n      새: …' + b.slice(Math.max(0, i - 70), i + 110); }

const [, , p1, p2] = process.argv;
if (!p1) { console.log('쓰는 법: node run.js <서버.gs> [<새 서버.gs>]'); process.exit(1); }
const A = play(p1);
const bad = A.steps.filter(s => !s.ok);
console.log('서버 ' + A.ver + ' · 요청 ' + A.steps.length + '개 · 실패 ' + bad.length + '개');
bad.forEach(s => console.log('  실패  ' + s.label + ' (' + s.fn + '): ' + s.err.slice(0, 110)));
if (!p2) {
  A.steps.filter(s => WATCH.indexOf(s.label) >= 0).forEach(s => console.log('  ' + s.label.padEnd(22) + ' 합 ' + String(total(s.counts)).padStart(3) + '  ' + KINDS.filter(k => s.counts[k]).map(k => k + ' ' + s.counts[k]).join(' · ')));
  process.exit(0);
}
const B = play(p2, src => src.replace(/var SERVER_VER = '[^']*'/, "var SERVER_VER = '" + A.ver + "'"));
let diff = 0;
if (A.steps.length !== B.steps.length) { console.log('요청 수가 다름: ' + A.steps.length + ' / ' + B.steps.length); diff++; }
A.steps.forEach((a, i) => { const b = B.steps[i]; if (!b) return;
  const o1 = norm(a.out), o2 = norm(b.out);
  if (o1 !== o2) { diff++; if (diff <= 8) console.log('  응답 다름  ' + a.label + ' (' + a.fn + ')\n      예: ' + firstDiff(o1, o2)); }
  if (snapN(a.snap) !== snapN(b.snap)) { diff++; if (diff <= 8) console.log('  남은 자료 다름  ' + a.label + ' (' + a.fn + ')\n      예: ' + firstDiff(a.snap, b.snap)); } });
console.log(diff ? '다른 곳 ' + diff + '개' : '응답 · 남은 자료가 모든 요청에서 같음 (' + A.steps.length + '개)');
const sum = S => S.steps.reduce((n, s) => n + total(s.counts), 0);
console.log('\n구글 서비스 호출 횟수 (예전 → 새)   전체 ' + sum(A) + ' → ' + sum(B));
A.steps.forEach((a, i) => { if (WATCH.indexOf(a.label) < 0) return; const b = B.steps[i] || { counts: {} };
  console.log('  ' + a.label.padEnd(22) + String(total(a.counts)).padStart(4) + ' → ' + String(total(b.counts)).padStart(3) + '   ' + KINDS.filter(k => (a.counts[k] || 0) !== (b.counts[k] || 0)).map(k => k + ' ' + (a.counts[k] || 0) + '→' + (b.counts[k] || 0)).join(' · ')); });
process.exit(diff ? 1 : 0);
