'use strict';
/* 「다른 사업 배치 나중에 받기」(서버 2026.12.17-6) 점검: 줄거리(scenario.js)로 자료를 만든 뒤,
 *   화면이 opt.xb 를 알리면 로그인 · 사업/시기 바꾸기가 다른 사업 파일을 열지 않는지,
 *   따로 받은 목록(adminExtBusy)이 예전 방식 목록과 글자 그대로 같은지, 지문 두 조각으로 「그대로」가 맞는지,
 *   대학 계정에는 가린 목록만 가는지를 본다.
 *   node xb_check.js <서버.gs>      (틀리면 종료 코드 1) */
const { makeWorld, load } = require('./gas_mock');
const scenario = require('./scenario');
const path = process.argv[2];
if (!path) { console.log('쓰는 법: node xb_check.js <서버.gs>'); process.exit(1); }
const srv = load(path), W = makeWorld();
let bad = 0;
const ok = (c, t, extra) => { if (!c) bad++; console.log((c ? '  통과  ' : '  틀림  ') + t + (extra ? '  ' + extra : '')); };
const raw = (fn, ...args) => srv.call(W, fn, args);
const call = (fn, ...args) => { const r = raw(fn, ...args); if (!r.out.ok) throw new Error(fn + ': ' + r.out.error); return Object.assign(r.out.r || {}, { __c: r.counts }); };
const n = (c, k) => (c || {})[k] || 0;
const J = x => JSON.stringify(x);
scenario({ world: W, call: (l, fn, ...a) => { const r = raw(fn, ...a); return r.out.ok ? r.out.r : undefined; }, direct: (l, fn, ...a) => { try { return srv.direct(W, fn, a).out; } catch (e) { return undefined; } } });
const link = W.props.ADMIN_LINK_KEY, later = { xb: 1 };
const wait = sec => { W.now += sec * 1000; };

console.log('서버 ' + srv.version() + ' · 다른 사업 배치 나중에 받기');
/* 1. 예전 방식(화면이 알리지 않음): 그대로 다 읽음 */
wait(200);
const A = call('adminLoginLoad', link, 'masterpw1', '', ''), KA = A.key;
ok(!A.data.xbLater && A.data.extBusy.length > 0, '예전 방식 로그인: 다른 사업 배치를 바로 보냄', A.data.extBusy.length + '건 · 파일 열기 ' + n(A.__c, '파일 열기'));
const full = J(A.data.extBusy);

/* 2. 나중에 받기: 2분 사본이 살아 있으면 그것을 최신으로 보냄(따로 받을 필요 없음) */
const B0 = call('adminLoginLoad', link, 'masterpw1', '', '', later);
ok(!B0.data.xbLater && J(B0.data.extBusy) === full, '2분 사본이 있으면 그대로 보내고 따로 받지 않음', '파일 열기 ' + n(B0.__c, '파일 열기'));

/* 3. 나중에 받기: 2분이 지나면 6시간 사본을 먼저 보내고 later */
wait(300);
const B = call('adminLoginLoad', link, 'masterpw1', '', '', later), KB = B.key;
ok(B.data.xbLater === true && J(B.data.extBusy) === full, '2분이 지나면 6시간 사본 + 나중에 받기 표시', '파일 열기 ' + n(A.__c, '파일 열기') + ' → ' + n(B.__c, '파일 열기') + ' · 시트 읽기 ' + n(A.__c, '시트 읽기') + ' → ' + n(B.__c, '시트 읽기'));
ok(n(B.__c, '파일 열기') < n(A.__c, '파일 열기'), '로그인에서 다른 사업 파일을 열지 않음');
const X = call('adminExtBusy', KB);
ok(J(X.extBusy) === full && X.biz === 'anchor', '따로 받은 목록이 예전 방식 목록과 같음', X.extBusy.length + '건');
const hB = String(B.data.h || ''), base = hB.split('.')[0];
ok(hB.split('.').length === 2 && X.xh === hB.split('.')[1], '지문 두 조각 · 목록이 그대로면 뒤 조각도 같음');
const R1 = call('adminLoad', KB, false, base + '.' + X.xh);
ok(R1.same === true, '따로 받은 뒤 자동 새로고침: 그대로(자료를 다시 보내지 않음)');

/* 4. 사본이 하나도 없을 때(6시간 넘게 아무도 안 씀): 빈 목록 + later, 따로 받으면 채워짐 */
wait(22000);
const C = call('adminLoginLoad', link, 'masterpw1', '', '', later), KC = C.key;
ok(C.data.xbLater === true && C.data.extBusy.length === 0, '사본이 없으면 빈 목록 + 나중에 받기 표시');
const XC = call('adminExtBusy', KC);
ok(J(XC.extBusy) === full, '따로 받으면 전체 목록');
const R2 = call('adminLoad', KC, false, String(C.data.h).split('.')[0] + '.' + XC.xh);
ok(R2.same === true, '빈 목록으로 시작해도 따로 받은 뒤에는 그대로');
const R3 = call('adminLoad', KC, false, C.data.h);
ok(!R3.same && J(R3.extBusy) === full, '따로 받지 못한 화면(예전 지문)은 자동 새로고침에서 전체를 다시 받음');

/* 5. 사업 · 시기 바꾸기 */
wait(300);
const S0 = call('adminSetBiz', KC, 'vac'), S0n = n(S0.__c, '파일 열기');
call('adminSetBiz', KC, 'anchor'); wait(300);
const S1 = call('adminSetBiz', KC, 'vac', later);
ok(S1.biz === 'vac' && S1.xbLater === true, '사업 바꾸기: 나중에 받기 표시', '파일 열기 ' + S0n + ' → ' + n(S1.__c, '파일 열기'));
ok(n(S1.__c, '파일 열기') < S0n, '사업 바꾸기에서 다른 사업 파일을 열지 않음');
const XS = call('adminExtBusy', KC);
ok(XS.biz === 'vac' && J(XS.extBusy) === J(S0.extBusy), '방학집중형으로 바꾼 뒤 따로 받은 목록 = 예전 방식 목록', XS.extBusy.length + '건');
wait(300);
const S2 = call('adminSetSeason', KC, '2026-w', later);
ok(S2.ctxSeason === '2026-w' && S2.xbLater === true && J(S2.extBusy) === J(XS.extBusy), '시기 바꾸기: 6시간 사본 + 나중에 받기 표시');
call('adminSetBiz', KC, 'anchor');

/* 6. 대학 계정: 가린 목록만 */
wait(300);
const O0 = call('adminLoginLoad', link, 'orgadmin1', 'anchor', '상명담당'), KO = O0.key;
const masked = J(O0.data.extBusy);
ok(O0.data.extBusy.length > 0 && O0.data.extBusy.every(x => x.masked && x.school === '' && x.bizName === '다른 일정'), '대학 계정(예전 방식): 학교 · 사업 이름을 가린 목록');
wait(300);
const O1 = call('adminLoginLoad', link, 'orgadmin1', 'anchor', '상명담당', later);
ok(O1.data.xbLater === true && O1.data.extBusy.every(x => x.masked && x.school === ''), '대학 계정(나중에 받기): 6시간 사본도 가려서 보냄');
const XO = call('adminExtBusy', O1.key);
ok(J(XO.extBusy) === masked, '대학 계정이 따로 받은 목록도 가린 목록');
const RO = call('adminLoad', O1.key, false, String(O1.data.h).split('.')[0] + '.' + XO.xh);
ok(RO.same === true, '대학 계정도 따로 받은 뒤에는 그대로');
/* 운영현황 · 검토 · 매칭 탭을 모두 닫은 대학: 보내지 않음 */
call('adminSave', KC, { settings: { orgTabs: { def: {}, orgs: { '상명대학교': { board: false, match: false } } } } });
wait(300);
const O2 = call('adminLoginLoad', link, 'orgadmin1', 'anchor', '상명담당', later);
ok(!O2.data.xbLater && O2.data.extBusy.length === 0, '탭이 닫힌 대학: 빈 목록 · 따로 받기 표시 없음');
const XO2 = call('adminExtBusy', O2.key);
ok(XO2.extBusy.length === 0 && n(XO2.__c, '파일 열기') <= 1, '탭이 닫힌 대학이 따로 불러도 빈 목록(다른 사업 파일을 열지 않음)', '파일 열기 ' + n(XO2.__c, '파일 열기'));

/* 7. 접속이 없으면 막힘 */
const bad1 = raw('adminExtBusy', 'nokey');
ok(!bad1.out.ok && /만료/.test(bad1.out.error), '접속 없이 부르면 막힘');

/* 8. 로그인 호출 횟수 */
const tot = c => Object.keys(c).filter(k => k !== '시트 꾸밈').reduce((s, k) => s + c[k], 0);
console.log('\n  총괄 로그인 구글 서비스 호출: 예전 방식 ' + tot(A.__c) + ' → 나중에 받기 ' + tot(B.__c) + '   (' + Object.keys(A.__c).filter(k => n(A.__c, k) !== n(B.__c, k)).map(k => k + ' ' + n(A.__c, k) + '→' + n(B.__c, k)).join(' · ') + ')');
console.log('  사업 바꾸기: ' + tot(S0.__c) + ' → ' + tot(S1.__c) + '   (' + Object.keys(S0.__c).filter(k => n(S0.__c, k) !== n(S1.__c, k)).map(k => k + ' ' + n(S0.__c, k) + '→' + n(S1.__c, k)).join(' · ') + ')');
console.log('  따로 받기(adminExtBusy): ' + tot(X.__c) + '   (' + Object.keys(X.__c).map(k => k + ' ' + X.__c[k]).join(' · ') + ')');
console.log(bad ? '\n틀린 곳 ' + bad + '개' : '\n모두 통과');
process.exit(bad ? 1 : 0);
