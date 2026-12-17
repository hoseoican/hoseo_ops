/* 응답 시간 보기 (11.442)
   관리자 계정 메뉴 「응답 시간 보기」를 켠 사람에게만 왼쪽 아래 작은 카드로 마지막 서버 요청 시간을 보여 줌.
   실행 = 서버(앱스 스크립트)가 일한 시간(응답의 ms), 회선 = 전체 − 실행(구글 쪽 대기 · 인터넷).
   누르면 최근 10건 표 · 평균 · 복사. 기록은 shim 의 window.__rpcLog(최근 30건). 켜짐 여부는 이 브라우저(localStorage anc_rt) */
const RT_KEY = 'anc_rt';
const RT_SLOW = 3000;
const RT_NAMES = { adminLoad:'불러오기', adminLoginLoad:'로그인', adminLogin:'로그인', adminGate:'접속 확인', adminSetBiz:'사업 바꾸기', adminSetSeason:'시기 바꾸기', adminSave:'저장', adminLogout:'로그아웃',
  adminIvLoad:'강사 면접 불러오기', adminIvPut:'면접 저장', adminIvPatch:'면접 저장', adminIvSlot:'면접 시간', adminIvOther:'타대학 면접', adminIvPhoto:'증명사진', adminStatsLoad:'운영 통계', adminStatsPut:'통계 저장', adminAllBiz:'모든 사업 자료',
  adminAccounts:'관리자 계정', adminReqList:'개선 요청', adminReqNew:'개선 요청 보내기', adminInq:'문의 · 요청', adminKitLoad:'교구재', adminKitPut:'교구재 저장', adminMwLoad:'민원 대장', adminMwPut:'민원 저장', adminTrxLoad:'외부 연수',
  adminPlanSave:'계획안 저장', adminDevPut:'프로그램 개발 저장', adminUnivJoin:'대학 링크', adminUnivLink:'희망 강사 링크', adminSheetRead:'운영 시트 읽기', adminSheetWrite:'운영 시트 쓰기', adminExportToSheet:'시트로 내보내기', adminBizIntroList:'사업 소개', adminBizIntroSet:'사업 소개 저장' };
const rtOn = () => { try { return localStorage.getItem(RT_KEY) === '1'; } catch (e) { return false; } };
const rtName = fn => RT_NAMES[fn] || '그 밖의 요청';
const rtSec = v => v == null ? '-' : (v / 1000).toFixed(2) + '초';
const RT = { open: false };
function rtLog() { return (window.__rpcLog || []).slice(0, 10); }
function rtRow(x) { const net = x.ms == null ? null : Math.max(0, x.t - x.ms);
  return `<tr><th scope="row" title="${esc(x.fn)}">${esc(rtName(x.fn))}${x.ok ? '' : ' <span class="rt-bad">실패</span>'}</th><td>${rtSec(x.ms)}</td><td>${rtSec(net)}</td><td class="${x.t >= RT_SLOW ? 'rt-slow' : ''}">${rtSec(x.t)}</td></tr>`; }
function rtAvg(L) { const M = L.filter(x => x.ms != null); if (!M.length) return ''; const a = M.reduce((s, x) => s + x.ms, 0) / M.length, b = M.reduce((s, x) => s + Math.max(0, x.t - x.ms), 0) / M.length; return `평균 실행 ${rtSec(a)} · 회선 ${rtSec(b)}`; }
function rtPaint() {
  let el = document.getElementById('rtBox');
  if (!(document.body.dataset.mode === 'admin' && rtOn())) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'rtBox'; el.className = 'rt-box'; document.body.appendChild(el); }
  const L = rtLog(), x = L[0];
  if (!RT.open) {
    const net = x && x.ms != null ? Math.max(0, x.t - x.ms) : null;
    el.innerHTML = `<button type="button" class="rt-pill" data-rt="open" aria-expanded="false" aria-label="응답 시간 자세히 보기">${x
      ? `<span class="rt-dot ${x.ok ? (x.t >= RT_SLOW ? 'slow' : '') : 'bad'}" aria-hidden="true"></span><span><span class="rt-k">실행</span> <b>${rtSec(x.ms)}</b></span><span><span class="rt-k">회선</span> <b>${rtSec(net)}</b></span><span class="rt-fn">${esc(rtName(x.fn))} · ${rtSec(x.t)}</span>`
      : '<span class="rt-k">아직 서버 요청이 없습니다</span>'}</button>`;
    return;
  }
  el.innerHTML = `<section class="rt-pan" role="region" aria-labelledby="rtH"><div class="rt-hd"><h2 id="rtH">응답 시간</h2><span class="rt-k">실행 = 서버 처리 · 회선 = 구글 · 인터넷</span></div>
    ${L.length ? `<div class="rt-tw"><table class="rt-t noenh"><thead><tr><th scope="col">요청</th><th scope="col">실행</th><th scope="col">회선</th><th scope="col">전체</th></tr></thead><tbody>${L.map(rtRow).join('')}</tbody></table></div>` : '<p class="rt-k">아직 서버 요청이 없습니다.</p>'}
    <div class="rt-ft"><span class="rt-k">${rtAvg(L)}</span><span class="rt-bt"><button type="button" class="btn sm" data-rt="copy" ${L.length ? '' : 'disabled'}>복사</button><button type="button" class="btn sm" data-rt="close">닫기</button></span></div></section>`;
}
function rtCopy() { const L = window.__rpcLog || [];
  const t = ['요청\t실행(초)\t회선(초)\t전체(초)\t시각'].concat(L.map(x => [rtName(x.fn) + (RT_NAMES[x.fn] ? '' : ' ' + x.fn) + (x.ok ? '' : ' (실패)'), x.ms == null ? '' : (x.ms / 1000).toFixed(2), x.ms == null ? '' : (Math.max(0, x.t - x.ms) / 1000).toFixed(2), (x.t / 1000).toFixed(2), new Date(x.at).toLocaleTimeString('ko-KR')].join('\t'))).join('\n');
  const ok = () => toast('응답 시간 기록 ' + L.length + '건을 복사했습니다');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, () => toast('복사하지 못했습니다'));
  else toast('이 브라우저는 복사를 지원하지 않습니다'); }
function rtToggle(on) { try { localStorage.setItem(RT_KEY, on ? '1' : '0'); } catch (e) {} RT.open = false; rtPaint(); toast(on ? '응답 시간을 왼쪽 아래에 보여 줍니다' : '응답 시간 보기를 껐습니다'); }
window.addEventListener('opsrpc', () => { if (rtOn()) rtPaint(); });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-rt]'); if (!b) return; const a = b.dataset.rt;
  if (a === 'open') { RT.open = true; rtPaint(); const c = document.querySelector('#rtBox [data-rt="close"]'); if (c) c.focus(); }
  else if (a === 'close') { RT.open = false; rtPaint(); const o = document.querySelector('#rtBox [data-rt="open"]'); if (o) o.focus(); }
  else if (a === 'copy') rtCopy(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && RT.open && document.getElementById('rtBox') && document.getElementById('rtBox').contains(document.activeElement)) { RT.open = false; rtPaint(); const o = document.querySelector('#rtBox [data-rt="open"]'); if (o) o.focus(); } });
