'use strict';
/* 화면(app.html)을 진짜 서버 코드에 붙여 보는 다리(로그인 · 불러오기 · 사업/시기 바꾸기처럼 화면과 서버가 주고받는 순서를 볼 때).
 *   서버 코드는 가짜 구글 서비스(gas_mock.js) 위에서 돌고, 자료는 줄거리(scenario.js)로 만든 가짜 자료.
 *   node e2e_server.js <서버.gs> [포트=8791]
 *   화면은 저장소를 로컬로 띄워 app.html?a=<링크>&api=http://127.0.0.1:<포트>/ 로 엶(주소의 api 값은 localhost · 127.0.0.1 에서만 통함).
 *   POST /      = 화면이 부르는 요청 그대로({fn, args})
 *   POST /ctl   = 시험 조종: {wait:초} 시각 넘기기 · {delay:ms} 응답 늦추기 · {extra:{함수:ms}} 함수별로 더 늦추기 · {dropCache:'앞글자'} 캐시 지우기 · {clear:1} 기록 비우기
 *                 돌려주는 값: 운영자 링크 · 서버 버전 · 요청 기록(함수 · 구글 서비스 호출 수 · 파일 열기 수 · 나중에 받기 표시 여부) */
const http = require('http');
const { makeWorld, load } = require('./gas_mock'), scenario = require('./scenario');
const srvPath = process.argv[2], port = +process.argv[3] || 8791;
if (!srvPath) { console.log('쓰는 법: node e2e_server.js <서버.gs> [포트]'); process.exit(1); }
const srv = load(srvPath), W = makeWorld();
scenario({ world: W, call: (l, fn, ...a) => { const r = srv.call(W, fn, a); return r.out.ok ? r.out.r : undefined; }, direct: (l, fn, ...a) => { try { return srv.direct(W, fn, a).out; } catch (e) { return undefined; } } });
let delay = 150, extra = {}, log = [];
http.createServer((req, res) => {
  let body = ''; req.on('data', c => { body += c; });
  req.on('end', () => {
    const H = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json; charset=utf-8' };
    let q = {}; try { q = JSON.parse(body || '{}'); } catch (e) {}
    if (req.url.indexOf('/ctl') === 0) {
      if (q.wait) W.now += q.wait * 1000;
      if (q.delay != null) delay = q.delay;
      if (q.extra) extra = q.extra;
      if (q.clear) log = [];
      if (q.dropCache) Object.keys(W.cache).forEach(k => { if (k.indexOf(q.dropCache) === 0) delete W.cache[k]; });
      res.writeHead(200, H); res.end(JSON.stringify({ link: W.props.ADMIN_LINK_KEY, ver: srv.version(), log })); return;
    }
    const r = srv.call(W, q.fn, q.args || []), c = r.counts;
    log.push({ fn: q.fn, ok: !!r.out.ok, n: Object.keys(c).reduce((s, k) => s + c[k], 0), open: c['파일 열기'] || 0, opt: (q.args || []).some(a => a && typeof a === 'object' && a.xb) });
    setTimeout(() => { res.writeHead(200, H); res.end(JSON.stringify(r.out)); }, delay + (extra[q.fn] || 0));
  });
}).listen(port, '127.0.0.1', () => console.log('listening ' + port + ' · 서버 ' + srv.version()));
