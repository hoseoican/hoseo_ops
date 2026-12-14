/* 신규 강사 등록: 지정 이력서 양식(한글 .hwp · .hwpx)을 화면에서 읽어 칸 값을 뽑음. 파일은 서버로 보내지 않음.
   window.ResumeRead.read(File) → Promise<{ok, err, fields:{name,birth,phone,addr,email,edu[],career[],cert[],intro,cdesc}, photo:Blob|null, got:[항목]}>
   지정 양식이 아니면 ok:false (양식 제목 · 칸 이름으로 확인) */
(function () {
  'use strict';
  var td = new TextDecoder('utf-16le');

  /* ---------- 압축 풀기 (raw deflate) ---------- */
  function inflateRaw(u8) {
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('이 브라우저에서는 이력서 파일을 읽을 수 없습니다. 크롬 · 엣지 최신 버전으로 열어 주세요.'));
    /* 한글 본문 압축 뒤에 덧붙은 몇 바이트(압축 끝 표시 뒤 여분)가 있으면 최근 크롬 · 엣지가 「Failed to fetch」 오류를 냄 → 그때까지 풀린 내용을 그대로 씀 */
    var rd = new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), parts = [], n = 0;
    var fin = function () { var o = new Uint8Array(n), k = 0; parts.forEach(function (p) { o.set(p, k); k += p.length; }); return o; };
    var pump = function () { return rd.read().then(function (x) { if (x.done) return fin(); parts.push(x.value); n += x.value.length; return pump(); }, function (e) { if (n) return fin(); throw new Error('한글 파일 압축을 풀지 못했습니다.'); }); };
    return pump();
  }

  /* ---------- 한글 .hwp: 복합 문서(CFB) 읽기 ---------- */
  function cfbRead(u8) {
    var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    if (dv.getUint32(0, true) !== 0xE011CFD0) throw new Error('hwp');
    var ss = 1 << dv.getUint16(30, true), mss = 1 << dv.getUint16(32, true);
    var nFat = dv.getUint32(44, true), dirStart = dv.getUint32(48, true), miniCut = dv.getUint32(56, true);
    var miniFatStart = dv.getUint32(60, true), difStart = dv.getUint32(68, true), nDif = dv.getUint32(72, true);
    var sec = function (i) { return 512 + i * ss; };
    var difat = [];
    for (var i = 0; i < 109; i++) { var v = dv.getUint32(76 + i * 4, true); if (v < 0xFFFFFFFA) difat.push(v); }
    var d = difStart;
    for (var k = 0; k < nDif && d < 0xFFFFFFFA; k++) { var o = sec(d), per = ss / 4 - 1; for (var j = 0; j < per; j++) { var w = dv.getUint32(o + j * 4, true); if (w < 0xFFFFFFFA) difat.push(w); } d = dv.getUint32(o + per * 4, true); }
    var fat = [];
    difat.slice(0, nFat).forEach(function (s) { var o = sec(s); for (var j = 0; j < ss / 4; j++) fat.push(dv.getUint32(o + j * 4, true)); });
    var chain = function (start, f) { var out = [], c = start, g = 0; while (c < 0xFFFFFFFA && g++ < 1e6) { out.push(c); c = f[c]; } return out; };
    var readBig = function (start, size) { var L = chain(start, fat), b = new Uint8Array(L.length * ss); L.forEach(function (s, n) { b.set(u8.subarray(sec(s), sec(s) + ss), n * ss); }); return size != null ? b.subarray(0, size) : b; };
    var dir = readBig(dirStart), dd = new DataView(dir.buffer, dir.byteOffset, dir.byteLength), ents = [];
    for (var e = 0; e + 128 <= dir.length; e += 128) {
      var nl = dd.getUint16(e + 64, true); if (!nl) { ents.push(null); continue; }
      ents.push({ name: td.decode(dir.subarray(e, e + nl - 2)), type: dir[e + 66], left: dd.getUint32(e + 68, true), right: dd.getUint32(e + 72, true), child: dd.getUint32(e + 76, true), start: dd.getUint32(e + 116, true), size: dd.getUint32(e + 120, true) });
    }
    var root = ents[0], miniFat = [];
    if (miniFatStart < 0xFFFFFFFA) { var mf = readBig(miniFatStart), mv = new DataView(mf.buffer, mf.byteOffset, mf.byteLength); for (var q = 0; q + 4 <= mf.length; q += 4) miniFat.push(mv.getUint32(q, true)); }
    var mini = root && root.start < 0xFFFFFFFA ? readBig(root.start) : new Uint8Array(0);
    var readEnt = function (x) {
      if (x.size < miniCut) { var L = chain(x.start, miniFat), b = new Uint8Array(L.length * mss); L.forEach(function (s, n) { b.set(mini.subarray(s * mss, s * mss + mss), n * mss); }); return b.subarray(0, x.size); }
      return readBig(x.start, x.size);
    };
    /* 경로 찾기: 저장소 아래 이름 트리(빨강-검정 트리)를 모두 펼침 */
    var kids = function (idx) { var out = [], st = [idx]; while (st.length) { var n = st.pop(); if (n >= 0xFFFFFFFA || !ents[n]) continue; out.push(n); st.push(ents[n].left, ents[n].right); } return out; };
    var list = function (path) { var cur = 0; path.split('/').filter(Boolean).forEach(function (p) { var hit = kids(ents[cur].child).find(function (n) { return ents[n].name.toLowerCase() === p.toLowerCase(); }); cur = hit == null ? -1 : hit; }); return cur; };
    return {
      get: function (path) { var n = list(path); return n > 0 && ents[n] ? readEnt(ents[n]) : null; },
      names: function (path) { var n = list(path); return n < 0 ? [] : kids(ents[n].child).map(function (m) { return ents[m].name; }); }
    };
  }
  /* 문단 글자: UTF-16, 제어 문자는 1칸 또는 8칸(16바이트) */
  function paraText(b) {
    var s = '', i = 0, v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    while (i + 1 < b.length) {
      var c = v.getUint16(i, true);
      if (c < 32) {
        if (c === 0 || c === 10 || c === 13 || c >= 24) { if (c === 10) s += '\n'; i += 2; }
        else { if (c === 9) s += '\t'; i += 16; }
      } else { s += String.fromCharCode(c); i += 2; }
    }
    return s;
  }
  /* 본문 → 칸(셀) 단위 글자 목록. 표 칸마다 LIST_HEADER(72)로 새 칸 시작 */
  function hwpItems(cf, compressed) {
    var secs = cf.names('/BodyText').filter(function (n) { return /^Section\d+$/i.test(n); }).sort(function (a, b) { return parseInt(a.slice(7), 10) - parseInt(b.slice(7), 10); });
    return secs.reduce(function (p, nm) {
      return p.then(function (items) {
        var raw = cf.get('/BodyText/' + nm); if (!raw) return items;
        return (compressed ? inflateRaw(raw) : Promise.resolve(raw)).then(function (b) {
          var v = new DataView(b.buffer, b.byteOffset, b.byteLength), i = 0, cell = null, lvCell = -1, typ = '';
          var push = function () { if (cell) items.push(cell.join('\n')); cell = null; };
          while (i + 4 <= b.length) {
            var h = v.getUint32(i, true), tag = h & 0x3FF, lv = (h >>> 10) & 0x3FF, sz = h >>> 20; i += 4;
            if (sz === 0xFFF) { sz = v.getUint32(i, true); i += 4; }
            if (tag === 72) { push(); cell = []; lvCell = lv; typ = 'cell'; }   /* 표 칸 시작 */
            else if (tag === 66) {   /* 문단 시작: 칸 밖으로 나가면 칸을 닫고, 표 밖 문단은 문단 하나가 한 칸 */
              if (cell && typ === 'cell' && lv < lvCell) push();
              if (!cell) { cell = []; lvCell = lv; typ = 'para'; } else if (typ === 'para' && lv <= lvCell) { push(); cell = []; lvCell = lv; typ = 'para'; }
            }
            else if (tag === 67) { var t = paraText(b.subarray(i, i + sz)); if (!cell) { cell = []; lvCell = lv - 1; typ = 'para'; } cell.push(t); }
            i += sz;
          }
          push(); return items;
        });
      });
    }, Promise.resolve([]));
  }
  function hwpPhoto(cf, compressed) {
    var L = cf.names('/BinData').filter(function (n) { return /\.(jpe?g|png|bmp|gif)$/i.test(n); }).sort();
    if (!L.length) return Promise.resolve(null);
    var nm = L[0], raw = cf.get('/BinData/' + nm), ext = nm.split('.').pop().toLowerCase();
    var type = ext === 'png' ? 'image/png' : ext === 'bmp' ? 'image/bmp' : ext === 'gif' ? 'image/gif' : 'image/jpeg';
    return (compressed ? inflateRaw(raw).catch(function () { return raw; }) : Promise.resolve(raw)).then(function (b) { return new Blob([b], { type: type }); });
  }

  /* ---------- 한글 .hwpx: zip 안의 XML ---------- */
  function zipRead(u8) {
    var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), e = u8.length - 22;
    while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('zip');
    var n = dv.getUint16(e + 10, true), p = dv.getUint32(e + 16, true), files = {};
    for (var k = 0; k < n; k++) {
      var meth = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      var name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
      files[name] = { meth: meth, csz: csz, off: off }; p += 46 + nl + xl + cl;
    }
    return {
      names: Object.keys(files),
      get: function (name) { var f = files[name]; if (!f) return Promise.resolve(null); var l = f.off, ln = dv.getUint16(l + 26, true), lx = dv.getUint16(l + 28, true), d = u8.subarray(l + 30 + ln + lx, l + 30 + ln + lx + f.csz); return f.meth === 8 ? inflateRaw(d) : Promise.resolve(d); }
    };
  }
  var ent = function (s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&'); };
  function hwpxItems(z) {
    var secs = z.names.filter(function (n) { return /^Contents\/section\d+\.xml$/i.test(n); }).sort();
    return secs.reduce(function (p, nm) {
      return p.then(function (items) {
        return z.get(nm).then(function (b) {
          var x = new TextDecoder().decode(b), out = items;
          /* 칸(tc) 단위로 자르고, 칸 밖 문단도 하나씩 */
          var re = /<(?:hp:)?tc\b[\s\S]*?<\/(?:hp:)?tc>|<(?:hp:)?p\b[\s\S]*?<\/(?:hp:)?p>/g, m;
          var cellText = function (frag) { var ps = frag.match(/<(?:hp:)?p\b[\s\S]*?<\/(?:hp:)?p>/g) || [frag]; return ps.map(function (q) { return ent((q.match(/<(?:hp:)?t\b[^>]*>([\s\S]*?)<\/(?:hp:)?t>/g) || []).map(function (t) { return t.replace(/<[^>]+>/g, ''); }).join('')); }).join('\n'); };
          /* 표 안의 표는 안쪽 칸만 쓰도록 tc를 안쪽부터 */
          var flat = x.replace(/<(?:hp:)?tbl\b/g, '\u0001$&');
          while ((m = re.exec(flat))) out.push(cellText(m[0]));
          return out;
        });
      });
    }, Promise.resolve([]));
  }
  function hwpxPhoto(z) {
    var L = z.names.filter(function (n) { return /^BinData\/.*\.(jpe?g|png|bmp|gif)$/i.test(n); }).sort();
    if (!L.length) return Promise.resolve(null);
    var ext = L[0].split('.').pop().toLowerCase(), type = ext === 'png' ? 'image/png' : ext === 'bmp' ? 'image/bmp' : ext === 'gif' ? 'image/gif' : 'image/jpeg';
    return z.get(L[0]).then(function (b) { return b ? new Blob([b], { type: type }) : null; });
  }

  /* ---------- 칸 목록 → 항목 ---------- */
  var sp = function (s) { return String(s || '').replace(/\s+/g, ''); };
  var clean = function (s) { return String(s || '').replace(/ /g, ' ').replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim(); };
  var LAB = { name: '성명', birth: '생년월일', phone: '연락처', addr: '주소', email: '이메일' };
  /* 양식에 들어 있는 예시 · 안내 글자(그대로 두면 빈칸으로 봄) */
  var EXAMPLE_ROWS = ['2025.01.~2025.04.|호서대학교|컴퓨터공학과', '2025.01.~2025.04.|천안초등학교|에듀테크방과후교사', '2021.03.01|컴퓨터활용능력1급|대한상공회의소'];   /* 양식 예시 줄: 세 칸이 모두 같을 때만 빈 줄로 봄 */
  var isGuide = function (s) { var t = sp(s); return !t || /^\(?날짜최근순으로작성\)?$/.test(t) || /글자크기|글자색|양쪽정렬|줄간격|500자이내|가장최근이력|대표이력1개|가장첫교육|이렇게3개|위에기재한사항|^성명:?\(인\)$|\(인\)$/.test(t); };
  function parse(items) {
    var I = items.map(clean), S = I.map(sp), F = { edu: [], career: [], cert: [] }, got = [];
    var head = S.slice(0, 40).join('|');
    var must = ['이력서', '성명', '생년월일', '학력사항', '경력사항', '자격증', '자기소개서'];
    var all = S.join('|'), miss = must.filter(function (w) { return all.indexOf(w) < 0; });
    if (!/이력서/.test(head) || miss.length > 1) return { ok: false, err: '지정 이력서 양식이 아닙니다. 「양식 내려받기」로 받은 지정 이력서 양식에 사전에 작성해 올려 주세요.' };
    var isLab = function (t) { return /^(성명|생년월일|연락처|주소|이메일|사진.*|학력사항.*|경력사항.*|자격증.*|기간|학교명|전공|장소|비고|취득일자|자격사항|시행처|자기소개서|경력기술서)$/.test(t); };
    Object.keys(LAB).forEach(function (k) {
      var i = S.indexOf(LAB[k]); if (i < 0) return;
      for (var j = i + 1; j < Math.min(S.length, i + 4); j++) { if (isLab(S[j])) break; if (S[j] && !isGuide(I[j])) { F[k] = I[j].replace(/\n/g, ' '); got.push(LAB[k]); break; } }
    });
    /* 표: 머리글 3칸 뒤 3칸씩 3줄 */
    var tbl = function (key, h1, keys, title) {
      var i = S.indexOf(h1); if (i < 0) return; var j = i + 3, rows = [];
      for (var r = 0; r < 3; r++) {
        var cells = I.slice(j, j + 3); if (cells.length < 3 || cells.some(function (c) { return isLab(sp(c)); })) break;
        j += 3; if (EXAMPLE_ROWS.indexOf(cells.map(sp).join('|')) >= 0) continue;
        var o = {}; keys.forEach(function (k, n) { var v = cells[n].replace(/\n/g, ' '); o[k] = isGuide(v) ? '' : v; });
        if (keys.some(function (k) { return o[k]; })) rows.push(o);
      }
      F[key] = rows; if (rows.length) got.push(title);
    };
    tbl('edu', '기간', ['p', 's', 'm'], '학력');
    var ci = S.indexOf('장소'); if (ci > 0) { var save = S.indexOf('기간'); S[save] = '_'; tbl('career', '기간', ['p', 's', 'm'], '경력'); }
    tbl('cert', '취득일자', ['d', 'n', 'o'], '자격증');
    /* 자기소개서 · 경력기술서: 제목 다음 칸들 중 안내 글자가 아닌 본문 */
    var body = function (lab) {
      var i = S.indexOf(lab); if (i < 0) return '';
      var out = [];
      for (var j = i + 1; j < S.length; j++) { if (/^(자기소개서|경력기술서)$/.test(S[j]) || /위에기재한사항/.test(S[j])) break; var ls = I[j].split('\n').filter(function (l) { return !isGuide(l); }); if (ls.length) out.push(ls.join('\n')); }
      return clean(out.join('\n')).slice(0, 520);
    };
    F.intro = body('자기소개서'); if (F.intro) got.push('자기소개서');
    F.cdesc = body('경력기술서'); if (F.cdesc) got.push('경력기술서');
    return { ok: true, fields: F, got: got };
  }

  function read(file) {
    var nm = String(file && file.name || '').toLowerCase();
    if (!/\.(hwp|hwpx)$/.test(nm)) return Promise.resolve({ ok: false, err: '한글 파일(.hwp · .hwpx)만 올릴 수 있습니다. 「양식 내려받기」로 받은 지정 이력서 양식에 사전에 작성해 올려 주세요.' });
    return file.arrayBuffer().then(function (ab) {
      var u8 = new Uint8Array(ab);
      if (/\.hwpx$/.test(nm) || (u8[0] === 0x50 && u8[1] === 0x4B)) {
        var z = zipRead(u8);
        return hwpxItems(z).then(function (items) { var r = parse(items); if (!r.ok) return r; return hwpxPhoto(z).then(function (ph) { r.photo = ph; if (ph) r.got.unshift('사진'); return r; }); });
      }
      var cf = cfbRead(u8), fh = cf.get('/FileHeader');
      if (!fh || new TextDecoder().decode(fh.subarray(0, 17)) !== 'HWP Document File') return { ok: false, err: '한글 파일을 읽지 못했습니다.' };
      var prop = new DataView(fh.buffer, fh.byteOffset, fh.byteLength).getUint32(36, true), comp = !!(prop & 1);
      if (prop & 2) return { ok: false, err: '암호가 걸린 한글 파일은 읽을 수 없습니다. 암호를 풀고 올려 주세요.' };
      return hwpItems(cf, comp).then(function (items) { var r = parse(items); if (!r.ok) return r; return hwpPhoto(cf, comp).then(function (ph) { r.photo = ph; if (ph) r.got.unshift('사진'); return r; }); });
    }).catch(function (e) { return { ok: false, err: e && e.message && !/^(hwp|zip)$/.test(e.message) ? e.message : '파일을 읽지 못했습니다. 지정 이력서 양식(한글 파일)인지 확인해 주세요.' }; });
  }
  var api = { read: read, _parse: parse, _cfb: cfbRead, _items: hwpItems };
  if (typeof window !== 'undefined') window.ResumeRead = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
