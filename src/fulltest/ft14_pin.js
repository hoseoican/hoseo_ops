/* 시험 14: 신규 강사 비밀번호 (서버 2026.12.15-1) — 이력서 비밀번호를 강사 로그인으로 이어 씀 · 신규 강사 초기화 요청 · 담당자 저장이 비밀번호를 되돌리지 않음
   쓰는 법: node fulltest/ft14_pin.js /경로/운영관리_Code.gs  (서버 코드를 node 안에서 구글 서비스만 흉내 내 돌림) */
const fs=require('fs');
const SRV=fs.readFileSync(process.argv[2],'utf8');
const PRE=`
var __any=function(){ var f=function(){ return __any(); }; return new Proxy(f,{ get:function(t,k){ if(k===Symbol.toPrimitive) return function(){ return ''; }; if(k==='then') return undefined; return __any(); }, apply:function(){ return __any(); } }); };
var SpreadsheetApp=__any(), PropertiesService=__any(), DriveApp=__any(), LockService=__any(), ContentService=__any(), HtmlService=__any(), ScriptApp=__any(), Session=__any(), MailApp=__any(), UrlFetchApp=__any(), GmailApp=__any(), DocumentApp=__any(), Logger=__any(), console2=null;
var __mem={}, CacheService={ getScriptCache:function(){ return { get:function(k){ return __mem[k]==null?null:__mem[k]; }, put:function(k,v){ __mem[k]=String(v); }, remove:function(k){ delete __mem[k]; } }; } };
var __n=0, Utilities={ getUuid:function(){ return 'u'+(++__n); }, formatDate:function(){ return '2026-12-15 10:'+String(10+__n).slice(-2); }, sleep:function(){}, newBlob:function(){ return __any(); }, computeDigest:function(){ return []; }, DigestAlgorithm:{}, Charset:{} };
`;
const POST=`
var __iv=[], __inst=[], __props={}, __log=[];
withLock_=function(fn){ return fn(); };
requireAdmin_=function(){ return '시험관리자'; };
log_=function(){ __log.push([].slice.call(arguments).join(' | ')); };
pwHash_=function(salt,pin){ return 'h:'+salt+':'+pin; };
prop_=function(k){ return __props[k]||''; }; propSet_=function(k,v){ __props[k]=v; };
ivAll_=function(){ return JSON.parse(JSON.stringify(__iv)); };
recRewrite_=function(name,cols,keepFn,add){ __iv=__iv.filter(function(o){ return keepFn([IV_KIND_[o.kind],o.id]); }).concat((add||[]).map(function(r){ return JSON.parse(r[8]); })); };
readAll_=function(k){ if(k!=='inst') return []; return JSON.parse(JSON.stringify(__inst)); };
writeRecords_=function(k,L){ L.forEach(function(t){ __inst=__inst.filter(function(x){ return x.id!==t.id; }).concat([JSON.parse(JSON.stringify(t))]); }); };
ivInstSave_=function(L){ writeRecords_('inst',L); };
progNames_=function(){ return []; }; instCells_=function(){ return []; };
teacherPayload_=function(t){ return { me:{ id:t.id, name:t.name } }; };
getSettings_=function(){ return {}; };
stamp_=function(){ return '2026-12-15 10:'+String(10+(++__n)).slice(-2)+':00'; }; nowStr_=stamp_;
`;
const TEST=fs.readFileSync(__dirname+'/ft14_pin_cases.js','utf8');
new Function(PRE+SRV+POST+TEST)();
