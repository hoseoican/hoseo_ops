'use strict';
/* 서버 코드(운영관리_Code.gs)를 노드에서 그대로 돌리기 위한 구글 서비스 흉내.
 *  - 시트 · 속성 · 캐시 · 드라이브는 메모리(world)에 둠. 요청 하나 = 새 실행 환경(앱스 스크립트처럼 전역 변수가 요청마다 처음부터).
 *  - 구글 서비스를 부를 때마다 종류별로 횟수를 셈(counts). 실제 서버에서는 이 한 번 한 번이 구글 서버를 다녀오는 시간.
 *  - 시각 · 난수 · UUID 는 요청 번호로 정해져서, 같은 순서로 부르면 서버 코드 두 벌의 결과를 글자 그대로 견줄 수 있음.
 * 서버 파일은 깃에 올리지 않으므로 경로를 넘겨받음. 실제 이름 · 번호를 여기에 적지 않음. */
const vm = require('vm'), fs = require('fs'), crypto = require('crypto');

function makeWorld() {
  return { files: {}, order: [], props: {}, cache: {}, drive: {}, now: Date.UTC(2026, 11, 10, 1, 0, 0), req: 0, uu: 0, logs: [], mainId: 'MAINFILE0000000000000000000000' };
}

/* ---------- 시트 ---------- */
function empty(v) { return v === '' || v == null; }
function lastRowOf(sd) { for (let i = sd.rows.length - 1; i >= 0; i--) { const r = sd.rows[i]; if (r && r.some(v => !empty(v))) return i + 1; } return 0; }
function lastColOf(sd) { let m = 0; sd.rows.forEach(r => { if (!r) return; for (let j = r.length - 1; j >= 0; j--) if (!empty(r[j])) { if (j + 1 > m) m = j + 1; break; } }); return m; }
function cell(sd, r, c) { const row = sd.rows[r - 1]; const v = row ? row[c - 1] : ''; return v == null ? '' : v; }
function put(sd, r, c, v) { while (sd.rows.length < r) sd.rows.push([]); const row = sd.rows[r - 1] || (sd.rows[r - 1] = []); while (row.length < c) row.push(''); row[c - 1] = v == null ? '' : v; }

function rangeOf(sd, r, c, nr, nc, cnt) {
  if (!(r >= 1 && c >= 1 && nr >= 1 && nc >= 1)) throw new Error('범위가 잘못되었습니다 (' + [r, c, nr, nc].join(',') + ')');
  const R = {
    getValues() { cnt('시트 읽기'); const out = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) row.push(cell(sd, r + i, c + j)); out.push(row); } return out; },
    getValue() { cnt('시트 읽기'); return cell(sd, r, c); },
    getDisplayValue() { cnt('시트 읽기'); return String(cell(sd, r, c)); },
    getFormula() { cnt('시트 읽기'); return ''; },
    getNote() { cnt('시트 읽기'); return (sd.notes || {})[r + ',' + c] || ''; },
    setNote(t) { cnt('시트 쓰기'); (sd.notes = sd.notes || {})[r + ',' + c] = String(t); return R; },
    setValues(v) { cnt('시트 쓰기'); if (v.length !== nr || v.some(x => x.length !== nc)) throw new Error('값의 크기가 범위와 다릅니다 (' + v.length + 'x' + (v[0] || []).length + ' → ' + nr + 'x' + nc + ')'); for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) put(sd, r + i, c + j, v[i][j]); return R; },
    setValue(v) { cnt('시트 쓰기'); put(sd, r, c, v); return R; },
    clearContent() { cnt('시트 쓰기'); for (let i = 0; i < nr; i++) { const row = sd.rows[r + i - 1]; if (!row) continue; for (let j = 0; j < nc; j++) if (c + j - 1 < row.length) row[c + j - 1] = ''; } return R; },
    setFontWeight() { cnt('시트 꾸밈'); return R; }, setBackground() { cnt('시트 꾸밈'); return R; }
  };
  return R;
}
function sheetOf(fd, sd, cnt) {
  const S = {
    getName() { return sd.name; }, setName(n) { sd.name = String(n); return S; },
    getLastRow() { cnt('시트 크기'); return lastRowOf(sd); },
    getLastColumn() { cnt('시트 크기'); return lastColOf(sd); },
    getRange(r, c, nr, nc) { return rangeOf(sd, r, c, nr == null ? 1 : nr, nc == null ? 1 : nc, cnt); },
    getDataRange() { return rangeOf(sd, 1, 1, Math.max(1, lastRowOf(sd)), Math.max(1, lastColOf(sd)), cnt); },
    appendRow(a) { cnt('시트 쓰기'); const n = lastRowOf(sd); a.forEach((v, j) => put(sd, n + 1, j + 1, v)); return S; },
    deleteRow(n) { cnt('시트 쓰기'); sd.rows.splice(n - 1, 1); return S; },
    setFrozenRows() { cnt('시트 꾸밈'); return S; }, hideColumns() { cnt('시트 꾸밈'); return S; }
  };
  return S;
}
function ssOf(fd, cnt) {
  const SS = {
    getId() { return fd.id; }, getName() { return fd.name; }, getUrl() { return 'https://docs.google.com/spreadsheets/d/' + fd.id + '/edit'; },
    getSheetByName(n) { cnt('탭 찾기'); const sd = fd.sheets.filter(s => s.name === n)[0]; return sd ? sheetOf(fd, sd, cnt) : null; },
    insertSheet(n) { cnt('탭 만들기'); if (fd.sheets.some(s => s.name === n)) throw new Error('같은 이름의 탭이 있습니다: ' + n); const sd = { name: n, rows: [] }; fd.sheets.push(sd); return sheetOf(fd, sd, cnt); },
    getSheets() { cnt('탭 찾기'); return fd.sheets.map(sd => sheetOf(fd, sd, cnt)); },
    deleteSheet(sh) { cnt('탭 만들기'); fd.sheets = fd.sheets.filter(s => s.name !== sh.getName()); }
  };
  return SS;
}

/* ---------- 실행 환경 ---------- */
function fmtDate(d, f) {
  const t = new Date(d.getTime() + 9 * 3600 * 1000), p = (n, w) => String(n).padStart(w, '0');
  const tok = { yyyy: t.getUTCFullYear(), MM: p(t.getUTCMonth() + 1, 2), M: t.getUTCMonth() + 1, dd: p(t.getUTCDate(), 2), d: t.getUTCDate(), HH: p(t.getUTCHours(), 2), mm: p(t.getUTCMinutes(), 2), ss: p(t.getUTCSeconds(), 2) };
  return String(f).replace(/'([^']*)'|yyyy|MM|M|dd|d|HH|mm|ss/g, (m, q) => q != null ? q : tok[m]);
}
function sbytes(buf) { return Array.from(buf, b => (b > 127 ? b - 256 : b)); }
function ubuf(x) { return typeof x === 'string' ? Buffer.from(x, 'utf8') : Buffer.from(x.map(b => (b + 256) % 256)); }

function sandbox(world, counts) {
  const cnt = k => { counts[k] = (counts[k] || 0) + 1; };
  const RealDate = Date;
  class FDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(world.now); } static now() { return world.now; } }
  let seed = (world.req * 2654435761) >>> 0;
  const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const M = {}; Object.getOwnPropertyNames(Math).forEach(k => { M[k] = Math[k]; }); M.random = rnd;
  const open = id => { const fd = world.files[id]; if (!fd) throw new Error('문서를 찾을 수 없습니다: ' + id); if (fd.locked) throw new Error('접근 권한이 없습니다'); return ssOf(fd, cnt); };
  const blob = (bytes, mime, name) => ({ getBytes: () => bytes, getContentType: () => mime, getName: () => name });
  const fileOf = f => ({ getId: () => f.id, getName: () => f.name, getMimeType: () => f.mime, getSize: () => (f.bytes || []).length, getUrl: () => 'https://drive.google.com/file/d/' + f.id, getBlob: () => blob(f.bytes || [], f.mime, f.name), getParents: () => ({ hasNext: () => false, next: () => null }), moveTo() {} });
  const folderOf = f => ({ getId: () => f.id, getName: () => f.name, getUrl: () => 'https://drive.google.com/drive/folders/' + f.id,
    createFolder(n) { cnt('드라이브'); const id = 'FOLDER' + (Object.keys(world.drive).length + 1); world.drive[id] = { id, name: n, mime: 'folder' }; return folderOf(world.drive[id]); },
    createFile(b) { cnt('드라이브'); const id = 'FILE' + String(Object.keys(world.drive).length + 1).padStart(24, '0'); world.drive[id] = { id, name: b.getName(), mime: b.getContentType(), bytes: b.getBytes(), parent: f.id }; return fileOf(world.drive[id]); } });
  const props = {
    getProperty(k) { cnt('속성 읽기'); const v = world.props[k]; return v == null ? null : v; },
    getProperties() { cnt('속성 읽기'); return Object.assign({}, world.props); },
    setProperty(k, v) { cnt('속성 쓰기'); world.props[k] = String(v); return props; },
    setProperties(o) { cnt('속성 쓰기'); Object.keys(o).forEach(k => { world.props[k] = String(o[k]); }); return props; },
    deleteProperty(k) { cnt('속성 쓰기'); delete world.props[k]; return props; }
  };
  const live = k => { const e = world.cache[k]; if (!e) return null; if (e.exp <= world.now) { delete world.cache[k]; return null; } return e.v; };
  const cache = {
    get(k) { cnt('캐시 읽기'); return live(k); },
    getAll(ks) { cnt('캐시 읽기'); const o = {}; ks.forEach(k => { const v = live(k); if (v != null) o[k] = v; }); return o; },
    put(k, v, ttl) { cnt('캐시 쓰기'); v = String(v); if (Buffer.byteLength(v, 'utf8') > 100000) throw new Error('Argument too large: value'); world.cache[k] = { v, exp: world.now + (ttl || 600) * 1000 }; },
    putAll(o, ttl) { cnt('캐시 쓰기'); Object.keys(o).forEach(k => { world.cache[k] = { v: String(o[k]), exp: world.now + (ttl || 600) * 1000 }; }); },
    remove(k) { cnt('캐시 쓰기'); delete world.cache[k]; },
    removeAll(ks) { cnt('캐시 쓰기'); ks.forEach(k => { delete world.cache[k]; }); }
  };
  const SB = {
    console: { log() {}, warn() {}, error() {} },
    Logger: { log(m) { world.logs.push(String(m)); } },
    Date: FDate, Math: M,
    SpreadsheetApp: {
      openById(id) { cnt('파일 열기'); return open(id); },
      getActive() { cnt('파일 열기'); return open(world.mainId); },
      create(name) { cnt('파일 만들기'); const id = 'SHEETFILE' + String(world.order.length + 1).padStart(21, '0'); world.files[id] = { id, name, sheets: [{ name: 'Sheet1', rows: [] }] }; world.order.push(id); return open(id); },
      flush() { cnt('시트 쓰기'); }, getUi() { throw new Error('화면이 없는 실행'); }
    },
    PropertiesService: { getScriptProperties: () => props },
    CacheService: { getScriptCache: () => cache },
    LockService: { getScriptLock: () => ({ waitLock() { cnt('잠금'); }, tryLock() { cnt('잠금'); return true; }, releaseLock() {}, hasLock: () => true }) },
    Session: { getActiveUser: () => ({ getEmail() { cnt('세션'); return ''; } }), getEffectiveUser: () => ({ getEmail() { cnt('세션'); return 'deploy@example.invalid'; } }), getScriptTimeZone: () => 'Asia/Seoul' },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ _s: s, setMimeType() { return this; } }) },
    HtmlService: { createHtmlOutput: h => ({ _h: h, setTitle() { return this; }, addMetaTag() { return this; } }) },
    DriveApp: {
      getFileById(id) { cnt('드라이브'); const f = world.drive[id] || (world.files[id] && { id, name: world.files[id].name, mime: 'application/vnd.google-apps.spreadsheet' }); if (!f) throw new Error('파일을 찾을 수 없습니다'); return fileOf(f); },
      getFolderById(id) { cnt('드라이브'); const f = world.drive[id]; if (!f || f.mime !== 'folder') throw new Error('폴더를 찾을 수 없습니다'); return folderOf(f); },
      getRootFolder() { return folderOf({ id: 'ROOT', name: '내 드라이브' }); }
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256', MD5: 'md5' }, Charset: { UTF_8: 'utf8' },
      getUuid() { const h = crypto.createHash('md5').update('u' + (world.uu++)).digest('hex'); return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20, 32); },
      formatDate: (d, tz, f) => fmtDate(d, f),
      computeDigest(alg, v) { cnt('계산'); return sbytes(crypto.createHash(alg).update(String(v), 'utf8').digest()); },
      computeHmacSha256Signature(v, key) { cnt('계산'); return sbytes(crypto.createHmac('sha256', String(key)).update(String(v), 'utf8').digest()); },
      base64Encode: x => ubuf(x).toString('base64'),
      base64EncodeWebSafe: x => ubuf(x).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'),
      base64Decode: s => sbytes(Buffer.from(String(s), 'base64')),
      newBlob: (bytes, mime, name) => blob(bytes, mime, name),
      sleep() {}
    }
  };
  return SB;
}

/* 서버 코드 한 벌. call(이름, 인수) = 화면이 부르는 것과 같은 길(doPost), direct = 편집기에서 직접 실행하는 함수 */
function load(path, patch) {
  let src = fs.readFileSync(path, 'utf8'); if (patch) src = patch(src);   /* patch: 견줄 때 버전 글자만 같게 맞추는 용도 */
  const script = new vm.Script(src, { filename: 'Code.gs' });
  const enter = world => { world.req++; world.now += 7000; const counts = {}, ctx = vm.createContext(sandbox(world, counts)); script.runInContext(ctx); return { ctx, counts }; };
  return {
    call(world, fn, args) { const e = enter(world); const out = JSON.parse(e.ctx.doPost({ postData: { contents: JSON.stringify({ fn, args: args || [] }) } })._s); return { out, counts: e.counts }; },
    direct(world, fn, args) { const e = enter(world); return { out: e.ctx[fn].apply(null, args || []), counts: e.counts }; },
    version(world) { const w = world || makeWorld(), ctx = vm.createContext(sandbox(w, {})); script.runInContext(ctx); return vm.runInContext('SERVER_VER', ctx); }
  };
}
/* 지금 상태를 글자로(두 서버를 견줄 때). 꾸밈 · 만료 시각은 빼고 값만 */
function snapshot(world, skip) {
  const s = skip || {}, pick = (o, bad) => { const r = {}; Object.keys(o).sort().forEach(k => { if (!(bad || []).some(re => re.test(k))) r[k] = o[k]; }); return r; };
  const files = {}; world.order.concat(Object.keys(world.files).filter(id => world.order.indexOf(id) < 0)).forEach(id => { const fd = world.files[id]; files[id] = { name: fd.name, sheets: fd.sheets.map(sd => ({ name: sd.name, rows: sd.rows.slice(0, lastRowOf(sd)).map(r => { const x = (r || []).map(v => (v == null ? '' : v)); while (x.length && x[x.length - 1] === '') x.pop(); return x; }) })) }; });
  const cache = {}; Object.keys(world.cache).sort().forEach(k => { if (world.cache[k].exp > world.now && !(s.cache || []).some(re => re.test(k))) cache[k] = world.cache[k].v; });
  return JSON.stringify({ files, props: pick(world.props, s.props), cache, drive: Object.keys(world.drive).sort().map(id => [id, world.drive[id].name, world.drive[id].mime]) });
}
module.exports = { makeWorld, load, snapshot };
