// ==UserScript==
// @name         호서대 운영 관리 · 강사서류 → 호서대 메일 보내기
// @namespace    https://hoseoican.github.io/hoseo_docs/
// @version      0.5.8
// @updateURL    https://hoseoican.github.io/hoseo_ops/docs/hoseo-mail-bridge.user.js
// @downloadURL  https://hoseoican.github.io/hoseo_ops/docs/hoseo-mail-bridge.user.js
// @description  운영 관리(접속 승인·배치 완료 메일), 강사서류(학교별 발송), 사업 현황 센터(행사 안내)에서 메일을 보내면 호서대 웹메일 쓰기 창에 받는 사람·제목·본문·첨부를 채웁니다.
// @match        https://hoseoican.github.io/hoseo_ops/*
// @match        https://hoseoican.github.io/hoseo_docs/*
// @match        https://hoseoican.github.io/ican-center/*
// @match        https://mail.hoseo.edu/*
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        GM_addValueChangeListener
// @grant        GM_openInTab
// @grant        GM_setClipboard
// @grant        unsafeWindow
// @run-at       document-idle
// @downloadURL  https://hoseoican.github.io/hoseo_ops/docs/hoseo-mail-bridge.user.js
// @updateURL    https://hoseoican.github.io/hoseo_ops/docs/hoseo-mail-bridge.user.js
// ==/UserScript==
(function () {
  'use strict';
  var VERSION = '0.5.8';
  var MAIL_HOME = 'https://mail.hoseo.edu/mail/allmail';
  var JOB_TTL = 20 * 60 * 1000; // 20분 지난 작업은 버림

  /* ================= 강사서류 프로그램 쪽 ================= */
  if (location.hostname === 'hoseoican.github.io') {
    document.documentElement.dataset.hsMailBridge = '1';
    document.documentElement.dataset.hsMailBridgeVer = VERSION;
    window.addEventListener('message', function (e) {
      var d = e.data;
      if (e.origin !== location.origin || !d || d.type !== 'hs-mail-send') return;
      try {
        var files = (d.files || []).map(function (f) { return { name: String(f.name || '첨부'), type: f.type || '', data: typeof f.data === 'string' ? f.data : bufToB64(f.data) }; });
        if (d.data) files.push({ name: d.fileName || '첨부.zip', type: 'application/zip', data: bufToB64(d.data) });
        GM_setValue('hsJob', { id: d.id, school: d.school, names: d.names, to: d.to, toName: d.toName, subject: d.subject, body: d.body, bodyHtml: d.bodyHtml || '',
          fileName: files.map(function (f) { return f.name; }).join(', '), files: files, auto: !!d.auto, kind: d.kind || 'docs', reqId: d.reqId || '', label: d.label || '', created: Date.now(), state: 'new' });
        GM_deleteValue('hsResult');
        /* 쓰기 창을 바로 엶(학교 메일 주소 /mail/write?prepare=…). 로그인이 안 돼 있으면 학교 메일이 로그인 화면으로 보냄 */
        GM_openInTab('https://mail.hoseo.edu/mail/write?prepare=' + encodeURIComponent(btoa(encodeURIComponent(JSON.stringify({ t: Date.now() })))), { active: true, insert: true });
        window.postMessage({ type: 'hs-mail-ack', id: d.id }, location.origin);
      } catch (er) {
        window.postMessage({ type: 'hs-mail-error', id: d.id, msg: String(er && er.message || er) }, location.origin);
      }
    });
    GM_addValueChangeListener('hsResult', function (k, o, n) {
      if (!n) return;
      window.postMessage(Object.assign({ type: n.ok ? 'hs-mail-sent' : 'hs-mail-error' }, n), location.origin);
    });
    return;
  }

  /* ================= 호서대 웹메일 쪽 ================= */
  var job = GM_getValue('hsJob');
  if (!job || Date.now() - job.created > JOB_TTL || job.state === 'done') return;
  /* 로그인·2단계 인증 화면: 작업은 20분 동안 보관해 두고, 로그인이 끝나 메일 화면으로 넘어오면(새로고침 없이 넘어와도) 이어서 채움 */
  var isLogin = function () { return /login|signin|sign-in|auth|otp|cert|verify|mfa|2fa/i.test(location.pathname + location.search) || !!document.querySelector('input[type=password]'); };
  if (isLogin()) {
    panel('학교 메일 로그인이 필요해요. 여기서 로그인하거나, 포털 → 「메일」로 다른 탭에서 메일을 열면 20분 안에 이 창이 이어서 채웁니다. 「비밀번호 5회 오류」가 뜨면 더 넣지 말고 정보원에 잠금 해제를 요청해 주세요.', []);
    /* 로그인 중간 화면(2단계 인증 · 보안 안내 · 비밀번호 변경 등)에서는 절대 다른 주소로 옮기지 않음: 메일 화면(/mail…)에 들어온 뒤에만 이어서 채움 */
    var lt = setInterval(function () {
      if (Date.now() - job.created > JOB_TTL) { clearInterval(lt); panel('시간이 지나 작업을 취소했습니다. 처음 화면에서 다시 보내 주세요.', []); return; }
      if (!isLogin() && /^\/mail(\/|$)/.test(location.pathname)) { clearInterval(lt); location.reload(); return; }
      /* 다른 탭에서(포털 → 메일) 로그인했는지 5초마다 살펴봄: 메일 목록 주소가 로그인 화면으로 넘기지 않으면 로그인된 것 → 쓰기 창으로 이동. 아이디·비밀번호는 절대 넣지 않음 */
      if (!job.autoNav && ++lc % 5 === 0) fetch('/mail/allmail', { credentials: 'include', cache: 'no-store' }).then(function (r) {
        if (!r.ok || /\/member\/|login/i.test(r.url || '')) return null; return r.text();
      }).then(function (t) {
        if (!t || /member\/login|type=["']?password/i.test(t)) return;   // 아직 로그인 전
        clearInterval(lt); job.autoNav = true; GM_setValue('hsJob', job);   // 한 번만 옮김(되돌아오면 더 옮기지 않음)
        location.href = '/mail/write?prepare=' + encodeURIComponent(btoa(encodeURIComponent(JSON.stringify({ t: Date.now() }))));
      }).catch(function () {});
    }, 1000);
    var lc = 0;
    return;
  }

  var steps = [];
  function log(name, ok, note) { steps.push({ name: name, ok: ok, note: note || '' }); render(); }

  function txt(el) { return (el && (el.innerText || el.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function visible(el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function waitFor(fn, ms) { var t = Date.now(); while (Date.now() - t < (ms || 15000)) { var v = fn(); if (v) return v; await sleep(250); } return null; }

  // React 입력칸에 값 넣기
  function setVal(el, v) {
    var proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    var setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    el.focus(); setter.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function key(el, k) {
    ['keydown', 'keypress', 'keyup'].forEach(function (t) { el.dispatchEvent(new KeyboardEvent(t, { key: k, code: k, keyCode: k === 'Enter' ? 13 : 0, which: k === 'Enter' ? 13 : 0, bubbles: true })); });
  }
  // 라벨 글자 가까이에 있는 입력칸 찾기
  function inputByLabel(words) {
    var ins = Array.prototype.filter.call(document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]), textarea'), visible);
    var hit = ins.filter(function (i) { var s = [i.placeholder, i.getAttribute('aria-label'), i.name, i.id, i.title].join(' '); return words.some(function (w) { return s.indexOf(w) >= 0; }); })[0];
    if (hit) return hit;
    var labels = Array.prototype.filter.call(document.querySelectorAll('label, th, dt, span, div, p'), function (n) { var t = txt(n); return t.length < 12 && words.some(function (w) { return t === w || t.replace(/\s/g, '') === w.replace(/\s/g, ''); }) && visible(n); });
    for (var i = 0; i < labels.length; i++) {
      var box = labels[i];
      for (var up = 0; up < 4 && box; up++, box = box.parentElement) {
        var c = Array.prototype.filter.call(box.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=file]), textarea'), visible)[0];
        if (c) return c;
      }
    }
    return null;
  }
  function buttonByText(words) {
    return Array.prototype.filter.call(document.querySelectorAll('button, a, [role=button]'), function (b) { var t = txt(b).replace(/\s/g, ''); return visible(b) && words.some(function (w) { return t === w || t.indexOf(w) === 0 && t.length <= w.length + 2; }); })[0] || null;
  }
  // 본문 편집 영역 찾기: 같은 출처 iframe(여러 겹 포함) 안의 편집 body, 또는 contenteditable
  function editables(doc, depth) {
    var out = [];
    Array.prototype.forEach.call(doc.querySelectorAll('iframe'), function (f) {
      try { var d = f.contentDocument; if (!d || !d.body) return;
        if (d.body.isContentEditable || d.designMode === 'on') out.push({ el: d.body, doc: d, win: f.contentWindow, area: f.getBoundingClientRect().width * f.getBoundingClientRect().height });
        if (depth < 3) out = out.concat(editables(d, depth + 1));
      } catch (e) { /* 다른 출처 */ }
    });
    Array.prototype.forEach.call(doc.querySelectorAll('[contenteditable=true], [contenteditable=""]'), function (el) {
      if (el.closest('[contenteditable=true]') !== el && el.parentElement && el.parentElement.closest('[contenteditable=true]')) return;
      var r = el.getBoundingClientRect(); if (r.width * r.height > 0) out.push({ el: el, doc: doc, win: doc.defaultView, area: r.width * r.height });
    });
    out.sort(function (a, b) { return b.area - a.area; });
    return out;
  }
  function editorBody() { var e = editables(document, 0)[0]; return e || null; }
  // 편집기 종류에 맞춰 맨 앞에 HTML 넣기
  function insertBody(ed, html) {
    var W = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    try { var tm = W.tinymce && W.tinymce.activeEditor; if (tm) { tm.focus(); tm.selection.setCursorLocation(tm.getBody(), 0); tm.insertContent(html); return 'tinymce'; } } catch (e) {}
    try { var ck = W.CKEDITOR && W.CKEDITOR.instances; if (ck) { var k = Object.keys(ck)[0]; if (k) { ck[k].focus(); ck[k].insertHtml(html); return 'ckeditor'; } } } catch (e) {}
    var el = ed.el, d = ed.doc;
    try {
      el.focus();
      var sel = (ed.win || d.defaultView).getSelection(), r = d.createRange();
      r.setStart(el, 0); r.collapse(true); sel.removeAllRanges(); sel.addRange(r);
      if (d.execCommand('insertHTML', false, html)) return 'execCommand';
    } catch (e) {}
    el.insertAdjacentHTML('afterbegin', html);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    return 'html';
  }
  // 웹메일 서명에 들어 있는 예전 안내문(맨 위 ~ 「앵커늘봄총괄센터 드림」)을 지운다. 이름표(표)와 서명 표시는 남긴다
  var OLD_END = '앵커늘봄총괄센터 드림';
  function stripOldNotice(root) {
    var d = root.ownerDocument, w = d.createTreeWalker(root, NodeFilter.SHOW_TEXT), t, hit = null;
    while ((t = w.nextNode())) { if (t.nodeValue.replace(/\s+/g, ' ').indexOf(OLD_END) >= 0) { hit = t; break; } }
    if (!hit) return false;
    var n = hit.parentNode;
    while (n.parentNode && n.parentNode !== root && !n.parentNode.querySelector('table')) n = n.parentNode;
    var cur = n;
    while (cur && cur !== root) {
      var par = cur.parentNode;
      var kids = Array.prototype.slice.call(par.childNodes), idx = kids.indexOf(cur);
      for (var i = 0; i < idx; i++) if (kids[i].nodeType !== 8) par.removeChild(kids[i]); // 주석(서명 표시)은 남김
      if (cur === n) par.removeChild(n);
      cur = par;
    }
    return true;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  async function openCompose() {
    if (inputByLabel(['제목'])) return true;
    if (/^\/mail\/write/.test(location.pathname) && await waitFor(function () { return inputByLabel(['제목']); }, 8000)) return true;   // 쓰기 창으로 바로 열었을 때
    var b = await waitFor(function () { return buttonByText(['메일쓰기', '메일 쓰기', '편지쓰기', '새메일']); }, 15000);
    if (!b) return false;
    b.click();
    return !!(await waitFor(function () { return inputByLabel(['제목']); }, 15000));
  }

  async function fill() {
    steps = []; render();
    job.state = 'filling'; GM_setValue('hsJob', job);
    if (!(await openCompose())) { log('메일 쓰기 창 열기', false, '「메일쓰기」 버튼을 직접 눌러 주세요. 창이 열리면 「다시 채우기」를 누르세요.'); return; }
    log('메일 쓰기 창 열기', true);
    await sleep(600);

    var toIn = inputByLabel(['받는 사람', '받는사람', '수신', 'To', 'to']);
    /* 받는 사람이 여럿(쉼표로 이어 옴, 예: 사업 현황 센터 행사 안내)이면 한 명씩 넣고 Enter. 칸이 주소를 묶어 주지 않으면(값이 그대로 남으면) 쉼표로 이어 한 번에 넣음 */
    var tos = String(job.to || '').split(/[,;]\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (toIn && tos.length > 1) {
      var plain = false;
      for (var ti = 0; ti < tos.length; ti++) { setVal(toIn, tos[ti]); key(toIn, 'Enter'); await sleep(250); if (toIn.value && toIn.value.trim() === tos[ti]) { plain = true; break; } }
      if (plain) { setVal(toIn, tos.join(', ')); key(toIn, 'Enter'); await sleep(300); }
      if (toIn.value) toIn.dispatchEvent(new Event('blur', { bubbles: true }));
      log('받는 사람', true, tos.length + '명');
    }
    else if (toIn) { setVal(toIn, job.to); key(toIn, 'Enter'); await sleep(300); if (toIn.value) { toIn.dispatchEvent(new Event('blur', { bubbles: true })); } log('받는 사람', true, job.to); }
    else log('받는 사람', false, job.to + ' 를 직접 넣어 주세요');

    var subj = inputByLabel(['제목', 'subject', 'Subject']);
    if (subj) { setVal(subj, job.subject); log('제목', true); } else log('제목', false, '직접 넣어 주세요');

    var html = job.bodyHtml || esc(job.body).split('\n').map(function (l) { return '<div>' + (l || '<br>') + '</div>'; }).join('');
    var body = await waitFor(editorBody, 20000), check = (job.body || '').split('\n').filter(function (l) { return l.trim().length > 6; })[0] || '';
    check = check.replace(/\*\*/g, '').trim().slice(0, 12);
    var bodyOk = false;
    if (body) {
      if (job.bodyDone && check && txt(body.el).indexOf(check) >= 0) { bodyOk = true; log('본문', true, '이미 들어 있습니다'); }
      else {
        var stripped = stripOldNotice(body.el);
        var how = insertBody(body, html); await sleep(400);
        if (stripped) log('서명의 예전 안내문', true, '지우고 미리보기 내용으로 바꿨습니다');
        bodyOk = !check || txt(body.el).indexOf(check) >= 0;
        log('본문', bodyOk, bodyOk ? '' : '자동으로 못 넣었습니다');
        if (bodyOk) { job.bodyDone = true; GM_setValue('hsJob', job); }
      }
    }
    if (!bodyOk) {
      try { GM_setClipboard(html, 'html'); log('본문 복사', true, '본문 칸을 누르고 Ctrl+V 하세요(서식 포함 복사해 둠)'); }
      catch (e) { log('본문', false, '미리보기의 「본문 복사」로 붙여 넣어 주세요'); }
    }
    body = bodyOk ? body : null;

    var ok = true;
    if ((job.files || []).length) { ok = await attach(); log('첨부 ' + job.files.length + '개', ok, job.fileName); }

    job.state = 'filled'; GM_setValue('hsJob', job);
    watchSend();
    if (job.auto && toIn && subj && body && ok) {
      await sleep(2500);
      var send = buttonByText(['보내기', '전송']);
      if (send) { log('보내기', true, '자동으로 눌렀습니다'); send.click(); }
    }
  }

  async function attach() {
    var list = (job.files || []).map(function (f) { return new File([b64ToBuf(f.data)], f.name, { type: f.type || 'application/octet-stream' }); });
    if (!list.length) return true;
    var allShown = function () { var t = document.body.innerText; return list.every(function (f) { return t.indexOf(f.name) >= 0; }); };
    var inputs = Array.prototype.slice.call(document.querySelectorAll('input[type=file]'));
    if (inputs.length) {
      var inp = inputs.filter(function (i) { return i.multiple; })[0] || inputs[0];
      var groups = inp.multiple ? [list] : list.map(function (f) { return [f]; });
      for (var g = 0; g < groups.length; g++) {
        var cur = (inp.isConnected ? inp : (Array.prototype.slice.call(document.querySelectorAll('input[type=file]'))[0] || inp));
        var dt = new DataTransfer(); groups[g].forEach(function (f) { dt.items.add(f); });
        cur.files = dt.files;
        cur.dispatchEvent(new Event('change', { bubbles: true }));
        cur.dispatchEvent(new Event('input', { bubbles: true }));
        var nm = groups[g][groups[g].length - 1].name;
        await waitFor(function () { return document.body.innerText.indexOf(nm) >= 0; }, 8000);
      }
      if (await waitFor(allShown, 4000)) return true;
    }
    // 끌어다 놓기로 한 번 더
    var zone = Array.prototype.filter.call(document.querySelectorAll('div, section'), function (n) { var t = txt(n); return visible(n) && t.length < 80 && /끌어|드래그|첨부/.test(t); })[0];
    if (zone) {
      var dt2 = new DataTransfer(); list.forEach(function (f) { if (document.body.innerText.indexOf(f.name) < 0) dt2.items.add(f); });
      ['dragenter', 'dragover', 'drop'].forEach(function (t) { zone.dispatchEvent(new DragEvent(t, { dataTransfer: dt2, bubbles: true, cancelable: true })); });
      if (await waitFor(allShown, 8000)) return true;
    }
    return false;
  }

  var watching = false;
  function watchSend() {
    if (watching) return; watching = true;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button, a, [role=button]');
      if (!b || !/^(보내기|전송)$/.test(txt(b).replace(/\s/g, ''))) return;
      // 보내기 뒤 쓰기 창이 닫히거나 「보냈습니다」가 나오면 성공으로 본다
      waitFor(function () { return !inputByLabel(['제목']) || /(메일을|메일이)?\s*(보냈습니다|발송되었습니다|전송되었습니다|발송 완료|전송 완료)/.test(document.body.innerText); }, 30000).then(function (done) {
        if (!done) return;
        job.state = 'done'; GM_setValue('hsJob', job);
        GM_setValue('hsResult', { ok: true, id: job.id, kind: job.kind || 'docs', reqId: job.reqId || '', school: job.school, names: job.names, at: Date.now() });
        steps.push({ name: '보내기 완료', ok: true, note: (job.kind === 'docs' ? '강사서류 프로그램' : '운영 관리') + '에 발송 완료로 기록했습니다' }); render();
      });
    }, true);
  }

  /* 화면 오른쪽 아래 안내 상자 */
  var box, shutT;
  function panel(msg, list) {
    if (!box) {
      box = document.createElement('div');
      box.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;width:300px;background:#fff;border:2px solid #89171A;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.18);font:13px/1.5 sans-serif;color:#222;padding:12px 14px';
      document.body.appendChild(box);
    }
    box.innerHTML = '<div style="font-weight:700;color:#89171A;margin-bottom:6px">' + esc(job.label || ('강사서류 메일 · ' + job.school)) + '</div>' +
      (msg ? '<div style="margin-bottom:6px">' + esc(msg) + '</div>' : '') +
      list.map(function (s) { return '<div>' + (s.ok ? '<span style="color:#1a7f37;font-weight:700">완료</span>' : '<span style="color:#b42318;font-weight:700">확인</span>') + ' <b>' + esc(s.name) + '</b>' + (s.note ? ' <span style="color:#666">' + esc(s.note) + '</span>' : '') + '</div>'; }).join('') +
      (job.state === 'done'
        ? '<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button data-a="close" style="border:1px solid #89171A;background:#89171A;color:#fff;border-radius:6px;padding:4px 12px;cursor:pointer">닫기</button></div>' +
          '<div style="margin-top:6px;color:#888;font-size:11px">발송 완료로 기록했습니다 · 5초 뒤 자동으로 닫힙니다 · v' + VERSION + '</div>'
        : '<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">' +
          '<button data-a="refill" style="border:1px solid #89171A;background:#89171A;color:#fff;border-radius:6px;padding:4px 8px;cursor:pointer">다시 채우기</button>' +
          '<button data-a="mark" style="border:1px solid #ccc;background:#fff;border-radius:6px;padding:4px 8px;cursor:pointer">발송 완료 처리</button>' +
          '<button data-a="cancel" style="border:1px solid #ccc;background:#fff;border-radius:6px;padding:4px 8px;cursor:pointer">취소</button></div>' +
          '<div style="margin-top:6px;color:#888;font-size:11px">확인한 뒤 웹메일의 「보내기」를 누르세요 · v' + VERSION + '</div>');
    var q = function (a) { return box.querySelector('[data-a=' + a + ']'); };
    /* 발송 완료 뒤에는 「닫기」만: 누르면 상자를 닫고 이 메일 작업을 지움 */
    var shut = function () { clearTimeout(shutT); if (!box) return; GM_deleteValue('hsJob'); box.remove(); box = null; };
    if (q('close')) { q('close').onclick = shut; clearTimeout(shutT); shutT = setTimeout(shut, 5000); }
    if (q('refill')) q('refill').onclick = function () { fill(); };
    if (q('mark')) q('mark').onclick = function () { if (!confirm('이 메일을 발송 완료로 기록할까요?\n웹메일에서 실제로 보낸 뒤에 눌러 주세요.')) return; job.state = 'done'; GM_setValue('hsJob', job); GM_setValue('hsResult', { ok: true, id: job.id, kind: job.kind || 'docs', reqId: job.reqId || '', school: job.school, names: job.names, at: Date.now() }); panel('발송 완료 처리했습니다.', steps); };
    if (q('cancel')) q('cancel').onclick = function () { if (!confirm('이 메일 보내기를 취소할까요?')) return; GM_deleteValue('hsJob'); box.remove(); box = null; };
  }
  function render() { panel('', steps); }

  function bufToB64(buf) { var u = new Uint8Array(buf), s = '', CH = 0x8000; for (var i = 0; i < u.length; i += CH) s += String.fromCharCode.apply(null, u.subarray(i, i + CH)); return btoa(s); }
  function b64ToBuf(b64) { var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }

  if (job.state === 'new' || job.state === 'filling') { panel('메일 쓰기 창을 채우는 중…', []); fill(); }
  else render();
})();
