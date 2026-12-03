/* 프로그램 계획안 엔진 (운영 화면이 필요할 때만 불러옴)
   한글 파일 읽기(PlanImport) · 한글(.hwp) 만들기(HwpGen) · 공통과정 자료(COURSES)
   출처: 사무실 「프로그램 계획안 생성기 v1.0」 엔진을 그대로 옮김 */
(function (G) {
var module;
/* 한글 파일 읽기: .hwpx(압축+XML)와 .hwp(5.x 바이너리)에서 계획안 표의 칸별 내용을 뽑는다. */
var PlanImport = (function () {
  var LABELS = { '프로그램명': 'name', '분야': 'field', '키워드': 'keywords', '운영지역': 'region', '운영학년': 'grade', '기준차시': 'sessions',
    '참여인원': 'people', '협력기관': 'partner', '협력형태': 'partnerType', '프로그램주요내용': 'summary', '주재료': 'materials', '요청사항': 'requests', '문의처': 'contact' };
  function key(label) { var t = label.replace(/\s+/g, ''); if (t.indexOf('산출내역') === 0) return 'budget'; return LABELS[t] || null; }

  async function inflate(u8) {
    if (typeof DecompressionStream === 'undefined') throw new Error('이 브라우저는 압축 풀기를 지원하지 않습니다. 최신 Chrome, Edge, Firefox, Safari에서 열어 주세요.');
    /* hwp 본문은 압축 자료 뒤에 남는 바이트가 있을 수 있다: 오류가 나도 그때까지 풀린 내용은 쓴다 */
    var ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter(), r = ds.readable.getReader(), parts = [], n = 0;
    w.write(u8).catch(function () {}); w.close().catch(function () {});
    try { for (;;) { var x = await r.read(); if (x.done) break; parts.push(x.value); n += x.value.length; } }
    catch (e) { if (!n) throw new Error('파일의 압축을 풀지 못했습니다. 손상된 파일일 수 있습니다.'); }
    var out = new Uint8Array(n), p = 0; parts.forEach(function (c) { out.set(c, p); p += c.length; });
    return out;
  }

  /* ================= 공통: 표(행 → 칸{col, lines}) 에서 계획안 읽기 ================= */
  function text(cell) { var l = cell.lines.map(function (x) { return x.replace(/\s+$/, ''); }); while (l.length && !l[l.length - 1].trim()) l.pop(); while (l.length && !l[0].trim()) l.shift(); return l.join('\n'); }
  function unbullet(t) { return t.split('\n').map(function (l) { return l.replace(/^\s*[-–—•·∙▪]\s*/, '').trim(); }).filter(Boolean).join('\n'); }
  function readTable(rows) {
    var d = { lessons: [] }, found = 0, cols = null;
    rows.forEach(function (cells) {
      if (cols) {
        var L = { no: '', topic: '', acts: '' };
        cells.forEach(function (c) { if (c.col === cols.no) L.no = text(c); else if (c.col === cols.topic) L.topic = text(c); else if (c.col === cols.acts) L.acts = unbullet(text(c)); });
        d.lessons.push({ topic: L.topic, acts: L.acts, spare: /예비/.test(L.no.replace(/\s+/g, '')) });
        return;
      }
      var heads = {};
      cells.forEach(function (c) { var t = text(c).replace(/\s+/g, ''); if (t === '차시') heads.no = c.col; if (t === '주제') heads.topic = c.col; if (t === '활동내용') heads.acts = c.col; });
      if (heads.no != null && heads.topic != null && heads.acts != null) { cols = heads; return; }
      for (var i = 0; i < cells.length - 1; i++) {
        var k = key(text(cells[i]));
        if (k && d[k] == null) { d[k] = text(cells[i + 1]).replace(/^\s+/, ''); found++; i++; }
      }
    });
    while (d.lessons.length && !d.lessons[d.lessons.length - 1].topic && !d.lessons[d.lessons.length - 1].acts) d.lessons.pop();
    if (d.requests) d.requests = unbullet(d.requests);
    return (found >= 3 || (cols && d.lessons.length > 0)) ? d : null;
  }
  function filled(d) { var n = d.lessons.length; Object.keys(d).forEach(function (k) { if (k !== 'lessons' && d[k]) n++; }); return n; }
  function choose(tables, all) {
    var plans = []; tables.forEach(function (rows) { var d = readTable(rows); if (d) plans.push(d); });
    if (!plans.length) throw new Error('이 파일에서 프로그램 계획안 표(프로그램명·분야·키워드 칸 또는 수업 개요)를 찾지 못했습니다.');
    /* 계획안 표가 여러 개면 내용이 가장 많이 채워진 표를 고른다 */
    var best = plans.reduce(function (a, b) { return filled(b) > filled(a) ? b : a; });
    var y = all.match(/(\d{4})년도\s*교육부/), no = all.match(/\(\s*\d{4}-([A-Za-z]+-\d[\d-]*)\)/);
    if (y) best.ackYear = y[1]; if (no) best.ackNo = no[1];
    best.tables = plans.length;
    return best;
  }

  /* ================= .hwpx ================= */
  async function unzipSections(buf) {
    var u = new Uint8Array(buf), v = new DataView(buf), e = -1;
    for (var i = u.length - 22; i >= Math.max(0, u.length - 70000); i--) { if (v.getUint32(i, true) === 0x06054b50) { e = i; break; } }
    if (e < 0) throw new Error('한글 파일(.hwpx, .hwp)이 아니거나 손상된 파일입니다.');
    var n = v.getUint16(e + 10, true), p = v.getUint32(e + 16, true), dec = new TextDecoder(), out = [];
    for (var k = 0; k < n; k++) {
      var method = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
      var name = dec.decode(u.subarray(p + 46, p + 46 + nl));
      if (/^Contents\/section\d+\.xml$/i.test(name)) {
        var ds = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true), raw = u.subarray(ds, ds + csize);
        out.push({ name: name, text: dec.decode(method === 0 ? raw : await inflate(raw)) });
      }
      p += 46 + nl + xl + cl;
    }
    if (!out.length) throw new Error('파일 안에서 본문(Contents/section0.xml)을 찾지 못했습니다.');
    out.sort(function (a, b) { return parseInt(a.name.match(/\d+/)[0], 10) - parseInt(b.name.match(/\d+/)[0], 10); });
    return out;
  }
  function kids(node, name) { return Array.prototype.filter.call(node.children, function (c) { return c.localName === name; }); }
  /* 문단 글자만 모은다 (메모·그림·안쪽 표의 글자는 제외) */
  function paraText(p) { return kids(p, 'run').map(function (r) { return kids(r, 't').map(function (t) { return t.textContent; }).join(''); }).join(''); }
  async function readHwpx(buf) {
    var secs = await unzipSections(buf), tables = [], all = '';
    secs.forEach(function (s) {
      var doc = new DOMParser().parseFromString(s.text, 'application/xml');
      if (doc.getElementsByTagName('parsererror').length) throw new Error('파일의 본문을 읽지 못했습니다.');
      Array.prototype.forEach.call(doc.getElementsByTagNameNS('*', 'tbl'), function (tbl) {
        tables.push(kids(tbl, 'tr').map(function (tr) {
          return kids(tr, 'tc').map(function (tc) {
            var a = kids(tc, 'cellAddr')[0], sl = kids(tc, 'subList')[0];
            return { col: a ? parseInt(a.getAttribute('colAddr'), 10) : -1, lines: sl ? kids(sl, 'p').map(paraText) : [] };
          });
        }));
      });
      Array.prototype.forEach.call(doc.getElementsByTagNameNS('*', 'p'), function (p) { all += paraText(p) + '\n'; });
    });
    return choose(tables, all);
  }

  /* ================= .hwp (한글 5.x, OLE 복합 파일) ================= */
  function cfb(buf) {
    var v = new DataView(buf), u = new Uint8Array(buf);
    var ss = 1 << v.getUint16(30, true), mss = 1 << v.getUint16(32, true);
    var dirStart = v.getUint32(48, true), cutoff = v.getUint32(56, true), miniStart = v.getUint32(60, true), difStart = v.getUint32(68, true), nDif = v.getUint32(72, true);
    var END = 0xFFFFFFFE, FREE = 0xFFFFFFFF, per = ss / 4;
    function soff(n) { return (n + 1) * ss; }
    var fatSecs = [];
    for (var i = 0; i < 109; i++) { var s = v.getUint32(76 + 4 * i, true); if (s !== FREE && s !== END) fatSecs.push(s); }
    for (var d = difStart, g = 0; d !== END && d !== FREE && g < nDif + 2; g++) {
      for (var j = 0; j < per - 1; j++) { var s2 = v.getUint32(soff(d) + 4 * j, true); if (s2 !== FREE && s2 !== END) fatSecs.push(s2); }
      d = v.getUint32(soff(d) + 4 * (per - 1), true);
    }
    function fat(n) { var sec = fatSecs[Math.floor(n / per)]; if (sec == null) return END; return v.getUint32(soff(sec) + 4 * (n % per), true); }
    function chain(start, size) {
      var parts = [], n = start, guard = 0, total = 0;
      while (n !== END && n !== FREE && guard++ < 1e6) { if (soff(n) + ss > u.length + ss) break; parts.push(u.subarray(soff(n), Math.min(u.length, soff(n) + ss))); total += ss; if (size != null && total >= size) break; n = fat(n); }
      var out = new Uint8Array(parts.reduce(function (a, b) { return a + b.length; }, 0)), p = 0;
      parts.forEach(function (x) { out.set(x, p); p += x.length; });
      return size != null ? out.subarray(0, Math.min(size, out.length)) : out;
    }
    var dir = chain(dirStart), dv = new DataView(dir.buffer, dir.byteOffset, dir.byteLength), ents = [];
    for (var e = 0; e + 128 <= dir.length; e += 128) {
      var nl = dv.getUint16(e + 64, true), name = '';
      for (var c = 0; c + 2 < nl && c < 64; c += 2) name += String.fromCharCode(dv.getUint16(e + c, true));
      ents.push({ raw: dir.slice(e, e + 128), name: name, type: dir[e + 66], left: dv.getUint32(e + 68, true), right: dv.getUint32(e + 72, true), child: dv.getUint32(e + 76, true), start: dv.getUint32(e + 116, true), size: dv.getUint32(e + 120, true) });
    }
    if (!ents.length) throw new Error('파일 구조를 읽지 못했습니다.');
    var mini = chain(ents[0].start, ents[0].size), miniFat = chain(miniStart), mfv = new DataView(miniFat.buffer, miniFat.byteOffset, miniFat.byteLength);
    var paths = {};
    (function walk(id, prefix, depth) {
      if (id === FREE || id >= ents.length || depth > 4000) return; var x = ents[id]; if (x.seen) return; x.seen = true;
      walk(x.left, prefix, depth + 1); walk(x.right, prefix, depth + 1);
      x.path = prefix + x.name;
      if (x.type === 2) paths[prefix + x.name] = x; else if (x.type === 1) walk(x.child, prefix + x.name + '/', depth + 1);
    })(ents[0].child, '', 0);
    function read(path) {
      var x = paths[path]; if (!x) return null;
      if (x.size >= cutoff) return chain(x.start, x.size);
      var out = new Uint8Array(x.size), p = 0, n = x.start, guard = 0;
      while (n !== END && n !== FREE && p < x.size && guard++ < 1e6) { out.set(mini.subarray(n * mss, Math.min(n * mss + mss, n * mss + (x.size - p))), p); p += mss; n = (n * 4 + 4 <= miniFat.length) ? mfv.getUint32(n * 4, true) : END; }
      return out;
    }
    return { names: Object.keys(paths), read: read, root: ents[0], entries: ents.filter(function (x) { return x.path != null; }) };
  }
  /* 문단 글자: 제어 문자(표·그림·필드 자리 등 8글자짜리)는 건너뛴다 */
  function hwpText(u8) {
    var v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), n = u8.length >> 1, s = '';
    for (var i = 0; i < n; i++) {
      var c = v.getUint16(i * 2, true);
      if (c >= 32) { s += String.fromCharCode(c); continue; }
      if (c === 9) { s += ' '; i += 7; }
      else if (c === 10) s += '\n';
      else if (c === 30 || c === 31) s += ' ';
      else if (c === 24) s += '-';
      else if (c === 0 || c === 13 || (c >= 25 && c <= 29)) { /* 한 글자짜리 제어 */ }
      else i += 7;
    }
    return s;
  }
  function hwpSection(u8, tables) {
    var v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), p = 0, stack = [], curLines = null, all = '';
    while (p + 4 <= u8.length) {
      var h = v.getUint32(p, true), tag = h & 0x3FF, level = (h >>> 10) & 0x3FF, size = h >>> 20; p += 4;
      if (size === 0xFFF) { size = v.getUint32(p, true); p += 4; }
      if (p + size > u8.length) break;
      /* 같은 단계나 윗단계 레코드가 나오면 안쪽 컨트롤은 끝난 것이다 */
      while (stack.length && level <= stack[stack.length - 1].level) stack.pop();
      if (tag === 66) { /* 문단 머리 */
        var t = stack[stack.length - 1]; curLines = null;
        if (t && t.cell && level === t.level + 1) { t.cell.paras.push(''); curLines = t.cell; }
      } else if (tag === 67) { /* 문단 글자 */
        var tx = hwpText(u8.subarray(p, p + size)); all += tx + '\n';
        if (curLines) curLines.paras[curLines.paras.length - 1] = tx;
        curLines = null;
      } else if (tag === 71) { /* 컨트롤 머리 */
        curLines = null;
        if (size >= 4 && v.getUint32(p, true) === 0x74626C20) { var tb = { level: level, cells: [], cell: null, body: false }; tables.push(tb); stack.push(tb); }
        else stack.push({ level: level, cells: null, cell: null });   /* 표가 아닌 컨트롤(글상자·메모 등) 안의 글자는 칸 내용에서 뺀다 */
      } else if (tag === 77) { /* 표 정보: 이 뒤의 리스트가 칸이다 (앞의 리스트는 캡션) */
        var tt = stack[stack.length - 1]; if (tt && tt.cells && level === tt.level + 1) { tt.body = true; tt.cell = null; }
      } else if (tag === 72) { /* 리스트 머리: 표 바로 아래면 새 칸 */
        var top = stack[stack.length - 1]; curLines = null;
        if (top && top.cells && top.body && level === top.level + 1 && size >= 16) {
          top.cell = { col: v.getUint16(p + 8, true), row: v.getUint16(p + 10, true), paras: [] }; top.cells.push(top.cell);
        } else if (top) top.cell = null;
      }
      p += size;
    }
    return all;
  }
  async function readHwp(buf) {
    var f = cfb(buf), head = f.read('FileHeader');
    if (!head || String.fromCharCode.apply(null, head.subarray(0, 17)) !== 'HWP Document File') throw new Error('한글 5.x 형식의 .hwp 파일이 아닙니다. 한글에서 다시 저장한 뒤 불러와 주세요.');
    var flags = new DataView(head.buffer, head.byteOffset, head.byteLength).getUint32(36, true);
    if (flags & 2) throw new Error('암호가 걸린 파일은 읽을 수 없습니다. 한글에서 암호를 풀고 저장한 뒤 불러와 주세요.');
    if (flags & 4) throw new Error('배포용 문서는 읽을 수 없습니다. 원본 파일을 불러와 주세요.');
    var secs = f.names.filter(function (n) { return /^BodyText\/Section\d+$/.test(n); }).sort(function (a, b) { return parseInt(a.match(/\d+$/)[0], 10) - parseInt(b.match(/\d+$/)[0], 10); });
    if (!secs.length) throw new Error('파일 안에서 본문을 찾지 못했습니다.');
    var raw = [], all = '';
    for (var i = 0; i < secs.length; i++) { var data = f.read(secs[i]); if (flags & 1) data = await inflate(data); all += hwpSection(data, raw); }
    var tables = raw.map(function (t) {
      var byRow = {}; t.cells.forEach(function (c) { (byRow[c.row] = byRow[c.row] || []).push({ col: c.col, lines: c.paras.join('\n').split('\n') }); });
      return Object.keys(byRow).map(Number).sort(function (a, b) { return a - b; }).map(function (r) { return byRow[r].sort(function (a, b) { return a.col - b.col; }); });
    });
    return { tables: tables, all: all };
  }

  async function read(buf) {
    var u = new Uint8Array(buf);
    if (u.length > 8 && u[0] === 0xD0 && u[1] === 0xCF && u[2] === 0x11 && u[3] === 0xE0) { var r = await readHwp(buf); return choose(r.tables, r.all); }
    if (u.length > 30 && String.fromCharCode.apply(null, u.subarray(0, 12)) === 'HWP Document') throw new Error('한글 3.x 이하의 옛 형식 파일은 읽을 수 없습니다. 한글에서 열어 다시 저장한 뒤 불러와 주세요.');
    return readHwpx(buf);
  }
  return { read: read, _hwp: readHwp, _cfb: cfb, _inflate: inflate };
})();
if (typeof module !== 'undefined') module.exports = PlanImport;
/* .hwp 저장용 빈 양식 틀 (같은 양식의 hwp에서 내용을 비운 것, 사사 문구 포함) */
var HWP_TPL = "0M8R4KGxGuEAAAAAAAAAAAAAAAAAAAAAPgADAP7/CQAGAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAEAAABAAAAAIAAAD+////AAAAACkAAAD///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////9SAG8AbwB0ACAARQBuAHQAcgB5AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFgAFAf//////////BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwHUzNm1/dAQYAAABAMwAAAAAAAEIAaQBuAEQAYQB0AGEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAEB//////////8KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgP0XNm1/dAWA/Rc2bX90BAAAAAAAAAAAAAAAARABvAGMASQBuAGYAbwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAgEBAAAAAwAAAP////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA0wcAAAAAAABQAHIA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JAAAAP7///8mAAAAJwAAACgAAAD+////KgAAACsAAAAsAAAALQAAAC4AAAAvAAAAMAAAAP7///8yAAAAMwAAADQAAAA1AAAANgAAADcAAAA4AAAAOQAAADoAAAA7AAAAPAAAAD0AAAA+AAAAPwAAAEAAAABBAAAAQgAAAEMAAABEAAAARQAAAEYAAABHAAAASAAAAEkAAABKAAAASwAAAEwAAABNAAAATgAAAE8AAABQAAAAUQAAAFIAAABTAAAAVAAAAFUAAABWAAAAVwAAAFgAAABZAAAAWgAAAFsAAABcAAAAXQAAAF4AAABfAAAAYAAAAGEAAABiAAAAYwAAAGQAAABlAAAAZgAAAGcAAABoAAAAaQAAAGoAAAD+////bAAAAG0AAABuAAAAbwAAAHAAAABxAAAAcgAAAHMAAAB0AAAAdQAAAHYAAAB3AAAAeAAAAHkAAAB6AAAAewAAAHwAAAB9AAAAfgAAAH8AAACAAAAAgQAAAIIAAACDAAAAhAAAAIUAAACGAAAAhwAAAIgAAACJAAAAigAAAIsAAACMAAAAjQAAAI4AAACPAAAAkAAAAJEAAACSAAAAkwAAAJQAAACVAAAAlgAAAJcAAACYAAAAmQAAAJoAAACbAAAAnAAAAJ0AAACeAAAAnwAAAKAAAAChAAAAogAAAKMAAAD+/////v////7///+nAAAAqAAAAKkAAACqAAAAqwAAAKwAAACtAAAArgAAAK8AAACwAAAAsQAAALIAAACzAAAAtAAAALUAAAC2AAAAtwAAALgAAAC5AAAAugAAALsAAAC8AAAAvQAAAL4AAAC/AAAAwAAAAMEAAADCAAAAwwAAAP7////FAAAAxgAAAMcAAADIAAAAyQAAAMoAAADLAAAAzAAAAP7////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////sVztv01AYPb73uqSpUh5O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GQAAABoAAAAbAAAAHAAAAB0AAAAeAAAAHwAAAP7///8hAAAAIgAAACMAAAAkAAAAJQAAACYAAAAnAAAAKAAAAP7////9//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8=";
/* 한글 파일(.hwp) 만들기: 같은 양식의 hwp를 틀로 삼아 본문 레코드에서 칸 글자와 수업 개요 행만 바꾸고, OLE 복합 파일로 다시 묶는다. */
var HwpGen = (function () {
  var I = (typeof PlanImport !== 'undefined') ? PlanImport : require('./import.js');
  var TOP = [['name'], ['field'], ['keywords'], ['region', 'grade'], ['sessions', 'people'], ['partner', 'partnerType'], ['summary'], ['budget'], ['materials'], ['requests'], ['contact']];
  var VCOL = { name: 1, field: 1, keywords: 1, region: 1, grade: 5, sessions: 1, people: 5, partner: 1, partnerType: 5, summary: 1, budget: 1, materials: 1, requests: 1, contact: 1 };
  var PAIRLABEL = { region: '운영 지역', grade: '운영 학년', sessions: '기준 차시', people: '참여 인원', partner: '협력 기관', partnerType: '협력 형태' };

  /* ---------- 레코드 ---------- */
  function parse(u8) {
    var v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), p = 0, out = [];
    while (p + 4 <= u8.length) {
      var h = v.getUint32(p, true), size = h >>> 20; p += 4;
      if (size === 0xFFF) { size = v.getUint32(p, true); p += 4; }
      out.push({ tag: h & 0x3FF, level: (h >>> 10) & 0x3FF, data: u8.slice(p, p + size) }); p += size;
    }
    return out;
  }
  function ser(recs) {
    var n = 0; recs.forEach(function (r) { n += 4 + (r.data.length >= 0xFFF ? 4 : 0) + r.data.length; });
    var out = new Uint8Array(n), v = new DataView(out.buffer), p = 0;
    recs.forEach(function (r) {
      var big = r.data.length >= 0xFFF;
      v.setUint32(p, (r.tag | (r.level << 10) | ((big ? 0xFFF : r.data.length) << 20)) >>> 0, true); p += 4;
      if (big) { v.setUint32(p, r.data.length, true); p += 4; }
      out.set(r.data, p); p += r.data.length;
    });
    return out;
  }
  function dv(r) { return new DataView(r.data.buffer, r.data.byteOffset, r.data.byteLength); }
  function clone(cell) { return { recs: cell.recs.map(function (r) { return { tag: r.tag, level: r.level, data: r.data.slice() }; }) }; }
  function cu16(cell, off, val) { var v = dv(cell.recs[0]); if (val == null) return v.getUint16(off, true); v.setUint16(off, val, true); }
  function cu32(cell, off, val) { var v = dv(cell.recs[0]); if (val == null) return v.getUint32(off, true); v.setUint32(off, val, true); }

  /* 표 컨트롤(ctrl) 아래의 칸들: 표 정보(77) 뒤의 리스트 머리(72)마다 한 칸 */
  function table(recs, ci) {
    var L = recs[ci].level, ti = -1, i = ci + 1, cells = [], cur = null;
    for (; i < recs.length && recs[i].level > L; i++) {
      var r = recs[i];
      if (ti < 0) { if (r.tag === 77 && r.level === L + 1) ti = i; continue; }
      if (r.tag === 72 && r.level === L + 1) { cur = { recs: [r] }; cells.push(cur); } else if (cur) cur.recs.push(r);
    }
    var first = ti + 1, map = {};
    cells.forEach(function (c) { map[cu16(c, 10) + ',' + cu16(c, 8)] = c; });
    return { ctrl: ci, tableIdx: ti, first: first, end: i, cells: cells, at: function (row, col) { var c = map[row + ',' + col]; if (!c) throw new Error('틀의 표 구조가 예상과 다릅니다 (' + row + ',' + col + ').'); return c; } };
  }
  /* 칸의 첫 문단 모양(문단 머리·글자 모양 번호)을 본으로 삼는다 */
  function paraTpl(cell) {
    var L = cell.recs[0].level, head = null, cs = 0;
    for (var i = 1; i < cell.recs.length; i++) {
      var r = cell.recs[i];
      if (r.tag === 66 && r.level === L) { if (head) break; head = r; }
      else if (head && r.tag === 68 && r.level === L + 1) { cs = dv(r).getUint32(4, true); break; }
    }
    if (!head) throw new Error('틀의 칸에 문단이 없습니다.');
    return { level: L, head: head.data.slice(), charShape: cs };
  }
  function setText(cell, lines, tpl, paraShape) {
    tpl = tpl || paraTpl(cell); if (!lines.length) lines = [''];
    var L = cell.recs[0].level, recs = [cell.recs[0]];
    lines.forEach(function (line, i) {
      var t = String(line).replace(/[\u0000-\u001F]/g, ' '), n = t.length;
      var h = tpl.head.slice(), v = new DataView(h.buffer);
      v.setUint32(0, ((n + 1) | (i === lines.length - 1 ? 0x80000000 : 0)) >>> 0, true);   /* 글자 수(문단 끝 포함), 마지막 문단 표시 */
      v.setUint32(4, 0, true);                                   /* 컨트롤 없음 */
      if (paraShape != null) v.setUint16(8, paraShape, true);
      h[11] = 0;                                                 /* 쪽·단 나눔 없음 */
      v.setUint16(12, 1, true); v.setUint16(14, 0, true); v.setUint16(16, 0, true);   /* 글자 모양 1개, 줄 배치 정보 없음(한글이 열 때 다시 계산) */
      recs.push({ tag: 66, level: L, data: h });
      if (n) { var d = new Uint8Array(2 * n + 2), tv = new DataView(d.buffer); for (var k = 0; k < n; k++) tv.setUint16(2 * k, t.charCodeAt(k), true); tv.setUint16(2 * n, 13, true); recs.push({ tag: 67, level: L + 1, data: d }); }
      var c = new Uint8Array(8); new DataView(c.buffer).setUint32(4, tpl.charShape, true); recs.push({ tag: 68, level: L + 1, data: c });
    });
    cell.recs = recs; cu16(cell, 0, lines.length);
    return cell;
  }
  function paraShapeOf(cell) { return new DataView(paraTpl(cell).head.buffer).getUint16(8, true); }

  function toLines(v, bullet) {
    var lines = String(v == null ? '' : v).replace(/\r/g, '').split('\n').map(function (l) { return l.replace(/\s+$/, ''); });
    if (bullet) lines = lines.map(function (l) { return l.replace(/^\s*[-–—•·∙▪]\s*/, '').trim(); }).filter(Boolean);
    else while (lines.length && !lines[lines.length - 1]) lines.pop();
    return lines.length ? lines : [''];
  }
  function label(i) { return (2 * i + 1) + '~' + (2 * i + 2); }
  function wrap(ls, per) { return ls.reduce(function (n, l) { return n + Math.max(1, Math.ceil(l.length / per)); }, 0); }

  function buildSection(recs, d) {
    var ctrls = []; recs.forEach(function (r, i) { if (r.tag === 71 && r.data.length >= 4 && dv(r).getUint32(0, true) === 0x74626C20) ctrls.push(i); });
    var main = null, bar = null;
    ctrls.forEach(function (ci) { var t = table(recs, ci); if (!main && t.cells.length > 30) main = t; else if (!bar && t.cells.length === 4) bar = t; });
    if (!main) throw new Error('틀에서 계획안 표를 찾지 못했습니다.');
    var hide = d.hide || {}, rows = [];
    var bulletShape = paraShapeOf(main.at(9, 1));   /* 요청 사항 칸의 글머리표(-) 문단 모양을 활동내용에도 쓴다 */

    TOP.forEach(function (keys, r) {
      var on = keys.filter(function (k) { return !hide[k]; });
      if (!on.length) return;
      if (on.length === keys.length) {
        var row = [];
        keys.forEach(function (k) { var c = VCOL[k]; row.push(clone(main.at(r, c - 1)), setText(clone(main.at(r, c)), toLines(d[k], k === 'requests'))); });
        rows.push({ cells: row, h: cu32(main.at(r, 0), 20) });
      } else {   /* 두 칸짜리 행에서 하나만 남으면 한 줄 전체로 넓힌다 */
        var k = on[0], lab = setText(clone(main.at(r, 0)), [PAIRLABEL[k]]);
        var val = clone(main.at(r, 1)); cu16(val, 12, 5); var fullW = cu32(main.at(r, 1), 16) + cu32(main.at(r, 4), 16) + cu32(main.at(r, 5), 16); cu32(val, 16, fullW); cu32(val, 34, fullW);
        setText(val, toLines(d[k], false), paraTpl(main.at(r, VCOL[k])));
        rows.push({ cells: [lab, val], h: cu32(main.at(r, 0), 20) });
      }
    });
    var lessons = (d.lessons && d.lessons.length) ? d.lessons : null, n = lessons ? lessons.length : Math.max(1, Math.round((d.base || 40) / 2));
    var headRow = [clone(main.at(11, 0)), clone(main.at(11, 1)), clone(main.at(11, 2)), clone(main.at(11, 3))], headH = cu32(main.at(11, 1), 20);
    rows.push({ cells: headRow, h: headH });
    var k2 = 0, total = headH;
    for (var i = 0; i < n; i++) {
      var Ls = lessons ? lessons[i] : { topic: '', acts: '' };
      var nl = (Ls.spare ? '(예비\n추가)' : label(k2++)).split('\n'), tl = toLines(Ls.topic, false), al = toLines(Ls.acts, true);
      var h = Math.max(1280, 1493 * Math.max(nl.length, wrap(tl, 9), wrap(al, 32)));
      var cs = [setText(clone(main.at(12, 1)), nl), setText(clone(main.at(12, 2)), tl), setText(clone(main.at(12, 3)), al, null, al[0] ? bulletShape : null)];
      cs.forEach(function (c) { cu32(c, 20, h); });
      rows.push({ cells: cs, h: h }); total += h;
    }
    cu16(headRow[0], 14, n + 1); cu32(headRow[0], 20, total);
    var cellRecs = [], sumH = 0;
    rows.forEach(function (R, ri) { sumH += R.h; R.cells.forEach(function (c) { cu16(c, 10, ri); cellRecs = cellRecs.concat(c.recs); }); });

    /* 표 정보: 행 수와 행마다 칸 수 */
    var old = recs[main.tableIdx].data, ov = new DataView(old.buffer, old.byteOffset, old.byteLength), oldRows = ov.getUint16(4, true);
    var tail = old.slice(18 + 2 * oldRows), tb = new Uint8Array(18 + 2 * rows.length + tail.length), tv = new DataView(tb.buffer);
    tb.set(old.slice(0, 18), 0); tv.setUint16(4, rows.length, true);
    rows.forEach(function (R, ri) { tv.setUint16(18 + 2 * ri, R.cells.length, true); });
    tb.set(tail, 18 + 2 * rows.length);
    var ctrl = recs[main.ctrl].data.slice(); new DataView(ctrl.buffer).setUint32(20, sumH, true);

    var out = [];
    function copy(a, b) { for (var x = a; x < b; x++) out.push(recs[x]); }
    var pos = 0;
    if (bar && bar.ctrl < main.ctrl) {
      copy(0, bar.first);
      var tab = setText(clone(bar.at(0, 1)), [String(d.field || '').trim() || '분야']);
      var ttl = setText(clone(bar.at(0, 3)), [d.titleInBar === false ? '' : String(d.name || '').split('\n')[0]]);
      out = out.concat(bar.at(0, 0).recs, tab.recs, bar.at(0, 2).recs, ttl.recs); pos = bar.end;
    }
    copy(pos, main.ctrl);
    out.push({ tag: 71, level: recs[main.ctrl].level, data: ctrl });
    copy(main.ctrl + 1, main.tableIdx);
    out.push({ tag: 77, level: recs[main.tableIdx].level, data: tb });
    out = out.concat(cellRecs);
    copy(main.end, recs.length);
    return ackText(out, d);
  }
  /* 사사 문구(글상자 안 문단)의 연도와 과제번호를 바꾼다 */
  function ackText(out, d) {
    var year = String(d.ackYear || '').trim() || '2026', no = String(d.ackNo || '').trim() || 'ANCHOR-12-025';
    for (var i = 0; i < out.length; i++) {
      var r = out[i]; if (r.tag !== 67) continue;
      var v = dv(r), n = r.data.length >> 1, s0 = ''; for (var k = 0; k < n; k++) s0 += String.fromCharCode(v.getUint16(2 * k, true));
      if (!/\d{4}년도\s*교육부/.test(s0)) continue;
      if (d.ackOff) {   /* 사사 문구를 빼면 그 글상자가 든 맨 바깥 문단을 통째로 없앤다 */
        var a0 = i; while (a0 > 0 && !(out[a0].tag === 66 && out[a0].level === 0)) a0--;
        var b0 = i; while (b0 < out.length && !(b0 > a0 && out[b0].level === 0)) b0++;
        var wasLast = (dv(out[a0]).getUint32(0, true) & 0x80000000) !== 0;
        out.splice(a0, b0 - a0);
        if (wasLast) { for (var pz = Math.min(a0, out.length) - 1; pz >= 0; pz--) { if (out[pz].tag === 66 && out[pz].level === 0) { var pd = out[pz].data.slice(), pv = new DataView(pd.buffer); pv.setUint32(0, (pv.getUint32(0, true) | 0x80000000) >>> 0, true); out[pz] = { tag: 66, level: 0, data: pd }; break; } } }
        return out;
      }
      var s1 = s0.replace(/\d{4}(년도\s*교육부)/, function (m, a) { return year + a; }).replace(/\(\s*\d{4}-[A-Za-z]+-\d[\d-]*\)/, function () { return '(' + year + '-' + no + ')'; });
      if (s1 === s0) continue;
      var first = 0; while (first < s0.length && first < s1.length && s0[first] === s1[first]) first++;
      var delta = s1.length - s0.length, nd = new Uint8Array(2 * s1.length), nv = new DataView(nd.buffer);
      for (var q = 0; q < s1.length; q++) nv.setUint16(2 * q, s1.charCodeAt(q), true);
      out[i] = { tag: 67, level: r.level, data: nd };
      var h = -1; for (var j = i - 1; j >= 0; j--) { if (out[j].tag === 66 && out[j].level === r.level - 1) { h = j; break; } }
      if (h < 0) continue;
      var hd = out[h].data.slice(), hv = new DataView(hd.buffer), old = hv.getUint32(0, true);
      hv.setUint32(0, (((old & 0x7FFFFFFF) + delta) | (old & 0x80000000)) >>> 0, true); hv.setUint16(16, 0, true);   /* 줄 배치는 한글이 다시 계산 */
      out[h] = { tag: 66, level: out[h].level, data: hd };
      for (var m = i + 1; m < out.length && out[m].level >= r.level; m++) {
        if (out[m].level !== r.level) continue;
        if (out[m].tag === 68 && delta) { var cd = out[m].data.slice(), cv = new DataView(cd.buffer); for (var z = 0; z + 8 <= cd.length; z += 8) { var pos = cv.getUint32(z, true); if (pos > first) cv.setUint32(z, Math.max(0, pos + delta), true); } out[m] = { tag: 68, level: r.level, data: cd }; }
        if (out[m].tag === 69) { out.splice(m, 1); m--; }
      }
    }
    return out;
  }

  /* ---------- OLE 복합 파일(CFB v3) 쓰기 ---------- */
  function cmpName(a, b) { if (a.length !== b.length) return a.length - b.length; var x = a.toUpperCase(), y = b.toUpperCase(); return x < y ? -1 : x > y ? 1 : 0; }
  function writeCfb(rootRaw, nodes) {   /* nodes: {path, type(1 폴더|2 스트림), raw, data} */
    var SS = 512, MS = 64, END = 0xFFFFFFFE, FREE = 0xFFFFFFFF, FATSECT = 0xFFFFFFFD;
    var ents = [{ raw: rootRaw, type: 5, path: '', kids: [] }], byPath = { '': ents[0] };
    nodes.slice().sort(function (a, b) { return a.path.split('/').length - b.path.split('/').length; }).forEach(function (nd) {
      var i = nd.path.lastIndexOf('/'), parent = byPath[i < 0 ? '' : nd.path.slice(0, i)];
      var e = { raw: nd.raw, type: nd.type, path: nd.path, name: nd.path.slice(i + 1), data: nd.data || new Uint8Array(0), kids: [] };
      byPath[nd.path] = e; parent.kids.push(e);
    });
    (function number(e) { e.kids.sort(function (a, b) { return cmpName(a.name, b.name); }); e.kids.forEach(function (k) { k.id = ents.length; ents.push(k); }); e.kids.forEach(number); })(ents[0]);
    ents[0].id = 0;
    ents.forEach(function (e) {   /* 형제들을 균형 잡힌 이진 트리로: 마지막 단만 빨강 */
      e.left = e.right = FREE; e.color = 1; e.child = FREE;
    });
    ents.forEach(function (e) {
      var ks = e.kids; if (!ks.length) return;
      var depthMax = Math.floor(Math.log2(ks.length)), perfect = ks.length === Math.pow(2, depthMax + 1) - 1;
      e.child = (function mk(lo, hi, depth) {
        if (lo > hi) return FREE; var mid = (lo + hi) >> 1, k = ks[mid];
        k.color = (!perfect && depth === depthMax) ? 0 : 1; k.left = mk(lo, mid - 1, depth + 1); k.right = mk(mid + 1, hi, depth + 1); return k.id;
      })(0, ks.length - 1, 0);
    });
    var streams = ents.filter(function (e) { return e.type === 2; });
    var minis = streams.filter(function (e) { return e.data.length > 0 && e.data.length < 4096; }), bigs = streams.filter(function (e) { return e.data.length >= 4096; });
    var miniFat = [], mp = 0;
    minis.forEach(function (e) { var n = Math.ceil(e.data.length / MS); e.start = mp; for (var i = 0; i < n; i++) miniFat.push(i === n - 1 ? END : mp + i + 1); mp += n; });
    var miniBuf = new Uint8Array(Math.ceil(mp * MS / SS) * SS); minis.forEach(function (e) { miniBuf.set(e.data, e.start * MS); });
    var dirSecs = Math.ceil(ents.length / 4), mfSecs = Math.ceil(miniFat.length * 4 / SS), msSecs = miniBuf.length / SS;
    var n = dirSecs + mfSecs + msSecs; bigs.forEach(function (e) { e.secs = Math.ceil(e.data.length / SS); n += e.secs; });
    var f = 1; while (f * 128 < n + f) f++;
    var total = n + f, out = new Uint8Array((total + 1) * SS), v = new DataView(out.buffer), fat = new Uint32Array(f * 128).fill(FREE), s = 0;
    function chain(count) { var st = s; for (var i = 0; i < count; i++) fat[s + i] = (i === count - 1) ? END : s + i + 1; s += count; return count ? st : END; }
    var dirStart = chain(dirSecs), mfStart = chain(mfSecs), msStart = chain(msSecs);
    bigs.forEach(function (e) { e.start = chain(e.secs); out.set(e.data, (e.start + 1) * SS); });
    var fatStart = s; for (var i = 0; i < f; i++) fat[s + i] = FATSECT;
    out.set([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1], 0);
    v.setUint16(24, 0x3E, true); v.setUint16(26, 3, true); v.setUint16(28, 0xFFFE, true); v.setUint16(30, 9, true); v.setUint16(32, 6, true);
    v.setUint32(44, f, true); v.setUint32(48, dirStart, true); v.setUint32(56, 4096, true);
    v.setUint32(60, mfSecs ? mfStart : END, true); v.setUint32(64, mfSecs, true); v.setUint32(68, END, true); v.setUint32(72, 0, true);
    for (var j = 0; j < 109; j++) v.setUint32(76 + 4 * j, j < f ? fatStart + j : FREE, true);
    ents.forEach(function (e, idx) {
      var o = (dirStart + 1) * SS + idx * 128; out.set(e.raw, o);
      out[o + 67] = e.color; v.setUint32(o + 68, e.left, true); v.setUint32(o + 72, e.right, true); v.setUint32(o + 76, e.child, true);
      var start = 0, size = 0;
      if (e.type === 5) { start = msSecs ? msStart : END; size = mp * MS; }
      else if (e.type === 2) { size = e.data.length; start = size ? e.start : END; }
      v.setUint32(o + 116, start, true); v.setUint32(o + 120, size, true); v.setUint32(o + 124, 0, true);
    });
    for (var x = ents.length; x < dirSecs * 4; x++) { var o2 = (dirStart + 1) * SS + x * 128; v.setUint32(o2 + 68, FREE, true); v.setUint32(o2 + 72, FREE, true); v.setUint32(o2 + 76, FREE, true); }
    miniFat.forEach(function (val, idx) { v.setUint32((mfStart + 1) * SS + 4 * idx, val, true); });
    for (var y = miniFat.length; y < mfSecs * 128; y++) v.setUint32((mfStart + 1) * SS + 4 * y, FREE, true);
    if (msSecs) out.set(miniBuf, (msStart + 1) * SS);
    for (var z = 0; z < fat.length; z++) v.setUint32((fatStart + 1) * SS + 4 * z, fat[z], true);
    return out;
  }

  async function deflate(u8) {
    var cs = new CompressionStream('deflate-raw');
    return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(cs)).arrayBuffer());
  }
  function utf16(s) { var u = new Uint8Array(2 * s.length), v = new DataView(u.buffer); for (var i = 0; i < s.length; i++) v.setUint16(2 * i, s.charCodeAt(i), true); return u; }
  function prvText(d) {
    var o = [], hide = d.hide || {};
    [['프로그램명', 'name'], ['분야', 'field'], ['키워드', 'keywords'], ['운영 지역', 'region'], ['운영 학년', 'grade'], ['기준 차시', 'sessions'], ['참여 인원', 'people'], ['협력 기관', 'partner'], ['협력 형태', 'partnerType'], ['프로그램 주요 내용', 'summary'], ['산출 내역 (추정금액)', 'budget'], ['주재료', 'materials'], ['요청 사항', 'requests'], ['문의처', 'contact']]
      .forEach(function (p) { if (!hide[p[1]]) o.push('<' + p[0] + '><' + String(d[p[1]] || '').replace(/\n/g, ' ') + '>'); });
    return o.join('\r\n') + '\r\n';
  }

  /* 틀 hwp(바이트)와 내용 → 새 hwp 바이트. dropPreview: 미리보기 그림(틀 문서의 모습)을 뺀다 */
  async function build(tplBytes, d) {
    if (typeof CompressionStream === 'undefined') throw new Error('이 브라우저는 압축을 지원하지 않습니다. 최신 Chrome, Edge, Firefox, Safari에서 열어 주세요.');
    var buf = tplBytes.buffer.slice(tplBytes.byteOffset, tplBytes.byteOffset + tplBytes.byteLength), f = I._cfb(buf);
    var sec = await I._inflate(f.read('BodyText/Section0'));
    var body = await deflate(ser(buildSection(parse(sec), d)));
    var nodes = [];
    f.entries.forEach(function (e) {
      if (e.path === 'PrvImage') return;
      var data = null;
      if (e.type === 2) data = e.path === 'BodyText/Section0' ? body : e.path === 'PrvText' ? utf16(prvText(d)) : f.read(e.path).slice();
      nodes.push({ path: e.path, type: e.type, raw: e.raw, data: data });
    });
    return writeCfb(f.root.raw, nodes);
  }
  return { build: build, _parse: parse, _ser: ser };
})();
if (typeof module !== 'undefined') module.exports = HwpGen;
var COURSES = [{"id": "common", "name": "공통과정", "mods": [{"mod": "교과교육", "items": [{"topic": "교과교육 ① 가재는 게편", "acts": "속담 제목을 보고 어떤 이야기일지 상상하기\n「가재는 게편」 이야기 읽기\n모르는 단어의 뜻 생각하고 발표하기\n가장 기억에 남거나 재미있는 문장 찾아 쓰기", "short": "① 가재는 게편"}, {"topic": "교과교육 ② 꿩 대신 닭", "acts": "「꿩 대신 닭」 속담의 뜻 알아보기\n비슷한 속담 알아보기\n내가 가재나 게라면 어떻게 행동할지 글로 쓰기\n상상한 장면을 그림으로 표현하고 발표하기", "short": "② 꿩 대신 닭"}, {"topic": "교과교육 ③ 호랑이 담배 먹을 적", "acts": "속담 제목을 보고 뜻 예상하기\n「호랑이 담배 먹을 적」 이야기 읽기\n모르는 단어의 뜻 생각하기\n기억에 남는 문장 활동지에 쓰기", "short": "③ 호랑이 담배 먹을 적"}, {"topic": "교과교육 ④ 내 코가 석자", "acts": "속담 제목을 보고 뜻 예상하기\n「내 코가 석자」 이야기 읽기\n모르는 단어의 뜻 생각하기\n기억에 남는 문장 활동지에 쓰기", "short": "④ 내 코가 석자"}]}, {"mod": "기후환경", "items": [{"topic": "기후환경 ① 우리 주변 환경 살펴보기", "acts": "내가 알고 있는 환경 문제 이야기하기\n우리 생활 속 쓰레기, 에너지, 물 사용 모습 살펴보기\n환경을 지키기 위해 필요한 행동 찾기\n나의 환경 실천 약속 쓰기", "short": "① 우리 주변 환경 살펴보기"}, {"topic": "기후환경 ② 기후 변화와 나의 생활", "acts": "기후 변화가 우리 생활에 주는 영향 알아보기\n더운 날씨, 폭우, 가뭄 등 생활 속 사례 나누기\n기후 변화에 대응하는 생활 습관 정리하기\n친구와 실천 방법 발표하기", "short": "② 기후 변화와 나의 생활"}, {"topic": "기후환경 ③ 지구를 지키는 작은 실천", "acts": "일회용품 줄이기, 분리배출, 절약 사례 알아보기\n환경 보호 카드 만들기\n학교와 집에서 실천할 수 있는 방법 쓰기\n모둠별 환경 캠페인 문구 만들기", "short": "③ 지구를 지키는 작은 실천"}, {"topic": "기후환경 ④ 환경 실천 발표회", "acts": "내가 실천할 환경 행동 고르기\n환경 실천 포스터 또는 약속문 만들기\n친구 발표 듣고 좋은 점 적기\n환경을 지키는 나의 다짐 정리하기", "short": "④ 환경 실천 발표회"}]}, {"mod": "창의과학", "items": [{"topic": "창의과학 ① 순서대로 해결하기", "acts": "순서의 의미 알아보기\n일상생활 속 순서 찾기\n순서 카드 배열하기\n친구에게 순서 설명하기", "short": "① 순서대로 해결하기"}, {"topic": "창의과학 ② 규칙을 찾아라", "acts": "놀이 속 규칙 발견하기\n반복되는 무늬와 행동 찾기\n규칙에 따라 카드 배열하기\n새로운 규칙 만들고 친구와 해결하기", "short": "② 규칙을 찾아라"}, {"topic": "창의과학 ③ 조건에 따라 움직이기", "acts": "조건의 의미 알아보기\n“만약 ~라면” 조건 문장 만들기\n조건 카드에 따라 이동하기\n문제 상황을 조건으로 해결하기", "short": "③ 조건에 따라 움직이기"}, {"topic": "창의과학 ④ 문제 해결 미션", "acts": "문제를 작은 단계로 나누기\n모둠별 해결 방법 정하기\n순서, 규칙, 조건을 활용해 미션 해결하기\n해결 과정을 발표하기", "short": "④ 문제 해결 미션"}]}, {"mod": "인문사회", "items": [{"topic": "인문사회 ① 나와 친구의 생각 비교하기", "acts": "같은 상황을 보고 서로 다른 생각 말하기\n친구의 의견 듣고 좋은 점 찾기\n나와 친구의 생각이 다른 이유 알아보기\n서로 다른 의견을 존중하는 말 연습하기", "short": "① 나와 친구의 생각 비교하기"}, {"topic": "인문사회 ② 공동체 속 약속과 책임", "acts": "학교와 사회의 약속 알아보기\n약속을 지키지 않았을 때 생기는 문제 생각하기\n책임 있는 행동 사례 찾기\n공동체 약속 카드 만들기", "short": "② 공동체 속 약속과 책임"}, {"topic": "인문사회 ③ 배려와 공정", "acts": "배려와 공정의 의미 알아보기\n생활 속 배려가 필요한 상황 찾기\n공정한 선택이 필요한 상황 토의하기\n배려하는 말과 행동 쓰기", "short": "③ 배려와 공정"}, {"topic": "인문사회 ④ 더 나은 우리 사회 만들기", "acts": "우리 주변의 불편한 문제 찾아보기\n문제 해결을 위한 의견 나누기\n내가 실천할 수 있는 작은 행동 쓰기\n모둠별 해결 아이디어 발표하기", "short": "④ 더 나은 우리 사회 만들기"}]}, {"mod": "학교적응", "items": [{"topic": "학교적응 ① 나의 감정 알아차리기", "acts": "다양한 감정 카드 살펴보기\n오늘의 내 감정 표현하기\n감정이 생기는 상황 이야기하기\n감정을 바르게 표현하는 말 연습하기", "short": "① 나의 감정 알아차리기"}, {"topic": "학교적응 ② 친구와 사이좋게 지내기", "acts": "친구와 함께할 때 필요한 말 알아보기\n갈등 상황 역할극 하기\n친구의 좋은 점 찾기\n친구에게 따뜻한 말 쓰기", "short": "② 친구와 사이좋게 지내기"}, {"topic": "학교적응 ③ 학교생활 규칙과 협력", "acts": "학교생활에서 지켜야 할 약속 알아보기\n규칙이 필요한 이유 생각하기\n모둠 협력 놀이하기\n우리 반 협력 약속 만들기", "short": "③ 학교생활 규칙과 협력"}, {"topic": "학교적응 ④ 미래역량 성장 발표회", "acts": "5개 모듈에서 배운 내용 돌아보기\n내가 가장 성장한 점 쓰기\n친구의 성장한 점 찾아 칭찬하기\n나의 미래역량 성장 다짐 발표하기", "short": "④ 미래역량 성장 발표회"}]}]}, {"id": "arts", "name": "공통과정(문화예술, 체육)", "mods": [{"mod": "저학년", "items": [{"topic": "협동 약속을 익히고 자기소개 놀이를 통해 친구와 관계 맺기\n(만나서 반가워! 우리 함께 놀자!)", "acts": "교사의 놀이형 자기소개를 통해 교사와 친근한 관계 형성하기\n그림 퀴즈와 소리 술래잡기를 통해 협동 약속 익히고 실천하기\n눈을 감고 그린 자화상과 한마디로 자신 소개하기\n다섯 글자로 첫 만남 활동의 느낌 나누기", "short": "만나서 반가워! 우리 함께 놀자!"}, {"topic": "인터뷰 놀이와 몸짓 표현을 통해 서로 알아가기\n(질문으로 만나는 너와 나)", "acts": "이름 세 번 부르기 놀이를 통해 친구들의 이름 익히기\n인터뷰 놀이를 하며 여러 친구와 질문하고 대답하기\n자신을 나타내는 몸짓과 말로 친구들에게 소개하기\n친구에 대해 새롭게 알게 된 점 나누기", "short": "질문으로 만나는 너와 나"}, {"topic": "친구와 나의 같은 점과 다른 점을 발견하고 서로의 차이 존중하기\n(같아도 좋아! 달라도 좋아!)", "acts": "친구들과 눈에 보이는 공통점과 차이점 찾아보기\n선택 이동 놀이를 통해 생각과 취향의 같음과 다름 알아보기\n친구와 대화하며 같은 점 한 가지와 다른 점 한 가지 찾기\n모둠별 다섯 글자로 활동 후 느낀 점 나누기", "short": "같아도 좋아! 달라도 좋아!"}, {"topic": "다양한 감정을 이해하고 이모티콘과 움직임으로 표현하기\n(내 마음 이모티콘)", "acts": "마음꽃 놀이를 통해 다양한 감정을 표정과 몸짓으로 표현하기\n자신이 표현하고 싶은 감정을 선택하여 마음 이모티콘 만들기\n이모티콘 속 감정을 몸과 움직임으로 확장하여 표현하기\n모둠별 다섯 글자로 감정 표현 활동의 느낌 나누기", "short": "내 마음 이모티콘"}, {"topic": "이야기 속 인물의 말과 행동에 담긴 마음 이해하고 표현하기\n(마음이 들리는 알사탕)", "acts": "「알사탕」 이야기를 감상하고 주요 장면과 인물의 마음 살펴보기\n마음 알사탕을 활용하여 겉으로 드러나지 않은 인물의 마음 상상하기\n인물의 말과 행동에 담긴 속마음을 말과 몸짓으로 표현하기\n활동에서 느낀 점을 사탕의 맛에 빗대어 나누기", "short": "마음이 들리는 알사탕"}, {"topic": "친구의 말과 움직임을 살피고 서로 배려하며 함께 움직이기\n(같이 맞춰요, 우리 마음!)", "acts": "풍선놀이를 통해 친구의 말과 움직임에 집중하여 반응하기\n거울 놀이를 하며 친구와 움직임의 속도와 크기 맞추기\n그림 속 친구의 마음을 살펴보고 필요한 배려의 말과 행동 표현하기\n활동 중 고마웠던 친구의 배려 행동을 찾아 칭찬하기", "short": "같이 맞춰요, 우리 마음!"}, {"topic": "교실 속 사물을 관찰하고 친구와 협력하여 몸과 장면으로 표현하기\n(함께 몸으로 표현해요!)", "acts": "달라진 곳 찾기 놀이를 통해 친구의 모습과 자세 관찰하기\n모둠원과 역할을 나누어 교실 속 사물을 몸으로 표현하기\n교실 속 물건의 쓰임이 드러나는 짧은 장면 만들기\n활동에서 느낀 감정을 모둠별 마음 조각상으로 표현하기", "short": "함께 몸으로 표현해요!"}, {"topic": "걱정되는 상황에서 친구의 마음을 듣고 함께 해결 방법 찾기\n(두근두근 마음 해결사)", "acts": "마음 걷기를 통해 여러 가지 걱정 상황과 감정 살펴보기\n고민 친구와 마음 상담가 역할로 고민을 말하고 주의 깊게 듣기\n고민에 도움이 되는 말과 행동을 생각하여 마음의 약 만들기\n고민 친구와 마음 상담가 역할을 경험하며 느낀 점 나누기", "short": "두근두근 마음 해결사"}, {"topic": "협력 놀이를 통해 친구와 의논하고 힘을 모아 공동 미션 해결하기\n(우리 모두 함께)", "acts": "종이인형의 움직임을 관찰하고 함께 따라 하며 몸풀기\n손 없이 물건 옮기기, 실내화 탑 쌓기 등 모둠별 협력 미션 수행하기\n몸짓으로 소통하며 학급 전체가 함께 공동 미션 해결하기\n모둠원들이 활동에서 실천한 협력 행동을 찾아 칭찬하기", "short": "우리 모두 함께"}, {"topic": "프로그램의 경험을 돌아보고 관계 맺기와 협력 과정에서 나타난 자신의 성장 표현하기\n(함께 자란 우리 마음)", "acts": "협동 얼음땡 놀이를 통해 친구를 도우며 즐겁게 활동하기\n성찰 인터뷰를 통해 기억에 남는 활동과 달라진 점 나누기\n기억에 남는 수업 장면을 모둠별 추억의 조각상으로 표현하기\n자신이 변화하거나 성장한 점을 성장 새싹으로 표현하기", "short": "함께 자란 우리 마음"}]}, {"mod": "고학년", "items": [{"topic": "협동 약속을 함께 정하고, 이름을 활용한 자기소개를 통해 친구들과 관계 맺기\n(오늘부터 우리 1일!)", "acts": "그림 퀴즈를 통해 협동의 의미와 중요성 알아보기\n서로의 의견을 모아 함께 지킬 협동 약속 정하기\n이름을 숨긴 자기소개 문장을 만들고 친구의 이름과 특징 알아보기\n한 단어로 첫 만남 활동의 느낌 나누기", "short": "오늘부터 우리 1일!"}, {"topic": "숫자로 표현한 자신의 정보와 경험을 소개하고 친구의 이야기를 들으며 서로 알아가기\n(숫자로 알아가는 우리)", "acts": "이름 얼음땡 놀이를 통해 친구들의 이름 익히기\n숫자로 답하는 질문을 주고받으며 친구에 대해 알아보기\n자신에게 특별한 숫자와 그 숫자에 담긴 경험 소개하기\n다섯 글자로 활동 후 느낀 점 나누기", "short": "숫자로 알아가는 우리"}, {"topic": "친구와 나의 공통점과 차이점을 발견하고 서로의 다름을 존중하며 관계 맺기\n(서로 달라도 함께하는 우리)", "acts": "여러 친구와 대화하며 자신과 공통점이 있는 친구 찾기\n자신의 특징이 담긴 단서를 만들고 누구에 대한 설명인지 추측하기\n모둠원의 공통점과 차이점을 활용하여 진진가 활동하기\n친구와 같아서 좋은 점과 달라서 좋은 점 나누기", "short": "서로 달라도 함께하는 우리"}, {"topic": "다양한 표현 활동을 통해 서로 다른 관점과 해석을 발견하고 존중하기\n(서로 다른 눈으로 만나는 세상)", "acts": "같은 낙서를 각자의 생각에 따라 서로 다른 이미지로 완성하기\n친구의 조각상을 보고 다양한 상황과 의미 상상하기\n말로 전달된 설명만 듣고 종이를 접은 후 완성된 모양 비교하기\n서로 다른 관점과 표현을 존중하는 태도 나누기", "short": "서로 다른 눈으로 만나는 세상"}, {"topic": "상상의 친구를 창조하고 친구 관계에서 인물이 느끼는 속마음 탐색하기\n(친구 마음 연구소)", "acts": "가위바위보로 특징을 조합하여 상상의 친구 만들기\n상상의 친구의 성격과 관심사 등이 담긴 프로필 작성하기\n친구 관계 속 상황을 만들고 인물의 속마음을 방백으로 표현하기\n좋은 친구를 만드는 한 마디로 활동에서 느낀 점 나누기", "short": "친구 마음 연구소"}, {"topic": "다양한 얼굴 표정과 일상 장면을 통해 서로의 감정과 마음 이해하기\n(표정이 들려주는 마음)", "acts": "다양한 감정이 드러나는 눈과 입의 표정 만들기\n눈과 입을 조합하여 얼굴 표정을 완성하고 감정 이름 붙이기\n같은 감정을 느낄 수 있는 여러 일상 상황을 장면으로 표현하기\n얼굴 표정으로 활동 후 느낀 점 나누기", "short": "표정이 들려주는 마음"}, {"topic": "작품 속 인물의 마음과 고민을 탐색하고 자신의 생각과 마음을 표현하는 방법 찾기\n(마음 문제 해결 연구소)", "acts": "글자를 조합하여 ‘무엇이든 시장’에서 판매할 특별한 물건 상상하기\n「혀를 사 왔지」의 사건을 순서대로 구성하고 인물의 마음 이해하기\n인물의 고민을 살펴보고 자신의 마음을 표현하는 방법 탐색하기\n비슷한 고민을 가진 자신이나 친구에게 전하고 싶은 말 편지로 쓰기", "short": "마음 문제 해결 연구소"}, {"topic": "갈등 상황 속 서로 다른 입장과 마음을 경험하고 갈등 해결의 태도 탐색하기\n(두 마음을 잇다!)", "acts": "‘제발’과 ‘안 돼’라는 대사로 갈등 상황 속 인물의 마음 표현하기\n갈등 상황 속 두 인물이 원하는 것과 느끼는 마음 살펴보기\n역할을 바꾸어 서로의 입장을 경험하고 갈등 해결 방법 탐색하기\n갈등 해결에 필요한 태도를 ‘마음을 잇는 한 문장’으로 표현하기", "short": "두 마음을 잇다!"}, {"topic": "가위바위보 손 모양이 관계 속에서 사용되는 의미를 발견하고 갈등과 해결 과정 표현하기\n(가위바위보의 재발견)", "acts": "규칙을 반대로 바꾼 청개구리 가위바위보 놀이하기\n관계 속 가위·바위·보 손 모양의 긍정적·부정적 쓰임 찾기\n손 모양을 활용하여 갈등 상황과 해결 과정을 장면으로 표현하기\n손모양으로 활동에서 느낀 점 나누기", "short": "가위바위보의 재발견"}, {"topic": "프로그램의 경험을 돌아보고 관계 맺기와 협력 과정에서 나타난 자신의 성장 표현하기\n(우리의 성장 앨범)", "acts": "표현 놀이를 통해 그동안의 수업 활동과 경험 돌아보기\n기억에 남는 두 장면을 선택하여 추억의 사진첩 만들기\n친구들과 사진첩을 공유하고 공감과 격려의 댓글 나누기\n자신이 변화하거나 성장한 점을 찾아 칭찬 글 쓰기", "short": "우리의 성장 앨범"}]}]}];
var TPL_U8 = null;
function tpl() { if (!TPL_U8) { var b = atob(HWP_TPL), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); TPL_U8 = u; } return TPL_U8; }
G.PlanEngine = {
  read: function (buf) { return PlanImport.read(buf); },
  build: function (d) { return HwpGen.build(tpl(), d); },
  courses: COURSES
};
})(typeof window !== 'undefined' ? window : globalThis);
