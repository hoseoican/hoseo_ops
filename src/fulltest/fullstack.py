# 화면(app.html) + 진짜 서버 코드(운영관리_Code.gs)를 한 브라우저 안에서 같이 돌리는 시험 틀.
#  - 서버 코드를 그대로 페이지에 넣고(함수 안에 가둠) 구글 서비스만 흉내: 면접 시트 = localStorage('__ivdb'), 사진 = '__ivph', 로그 = '__ivlog'
#  - 화면의 서버 호출(google.script.run → shim 의 __opsLocal)을 그 서버 함수로 보냄 → 화면과 서버가 서로 가정한 자료 모양이 실제로 맞는지 봄
#  - 강사 페이지와 관리자 페이지를 같은 브라우저 컨텍스트에서 열면 같은 자료를 봄(실제처럼 한쪽이 예전 자료를 들고 있을 수 있음)
# 흉내 내는 범위: 강사 면접(iv*) 함수. 그 밖의 서버 함수는 「시험 서버가 흉내 내지 않는 함수」 오류.
#
# 쓰는 법(서버 파일은 깃에 없으므로 경로를 환경 변수로):
#   cd src && python3 build.py
#   OPS_SERVER=/경로/운영관리_Code.gs python3 fulltest/ft1_form.py      # 신규 등록 화면: 빈 칸이면 제출 막힘 · 해당 없음 · 시간 고르기
#   OPS_SERVER=... python3 fulltest/ft2_admin.py new                     # 관리자: 시간 고른 사람 이력서 · 등록 확인 · 보완 요청 (old = OPS_SERVER_OLD 로 예전 서버와 맞물려 보기)
#   OPS_SERVER=... python3 fulltest/ft3_race.py                          # 관리자 화면이 예전 자료일 때의 저장 · 지워진 면접 시간 점검
#   OPS_SERVER=... python3 fulltest/ft4_legacy.py                        # 예전 등록 고치기 · 예전 신청서로 신청한 사람 · 서버의 빈 칸 거절
#   화면 갈무리는 OPS_SHOTS(기본 /tmp)에 남음. 결과는 출력을 눈으로 확인(자동 판정 없음).
import io, json, os
ROOT = os.environ.get('OPS_ROOT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRV_NEW = os.environ.get('OPS_SERVER', '/home/claude/work/운영관리_Code.gs')
SRV_OLD = os.environ.get('OPS_SERVER_OLD', '')
SHOTS = os.environ.get('OPS_SHOTS', '/tmp')
SETUP = io.open(ROOT + '/src/check.py', encoding='utf-8').read().split('SETUP = r"""')[1].split('"""')[0]

PRE = r'''
window.__SRV=(function(){
  var __any=function(){ var f=function(){ return __any(); }; return new Proxy(f,{ get:function(t,k){ if(k===Symbol.toPrimitive) return function(){ return ''; }; if(k==='then') return undefined; return __any(); } }); };
  var SpreadsheetApp=__any(), PropertiesService=__any(), DriveApp=__any(), LockService=__any(), ContentService=__any(), HtmlService=__any(), ScriptApp=__any(), Session=__any(), MailApp=__any(), UrlFetchApp=__any(), GmailApp=__any();
  var __mem={}, CacheService={ getScriptCache:function(){ return { get:function(k){ return __mem[k]==null?null:__mem[k]; }, put:function(k,v){ __mem[k]=String(v); }, remove:function(k){ delete __mem[k]; } }; } };
  var __p=function(n){ return ('0'+n).slice(-2); };
  var Utilities={ getUuid:function(){ return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(){ return Math.floor(Math.random()*16).toString(16); }); },
    formatDate:function(d,tz,f){ return f.replace('yyyy',d.getFullYear()).replace('MM',__p(d.getMonth()+1)).replace('dd',__p(d.getDate())).replace('HH',__p(d.getHours())).replace('mm',__p(d.getMinutes())).replace('ss',__p(d.getSeconds())).replace('M',d.getMonth()+1).replace('d',d.getDate()); },
    base64Encode:function(x){ return x; }, base64Decode:function(x){ return x; }, sleep:function(){}, newBlob:function(){ return __any(); }, computeDigest:function(){ return []; }, DigestAlgorithm:{}, Charset:{} };
'''
POST = r'''
  withLock_=function(fn){ return fn(); };
  requireAdmin_=function(){ return '시험관리자'; };
  admOrg_=function(){ try{ return localStorage.getItem('__admorg')||''; }catch(e){ return ''; } };   /* 대학 계정 시험: localStorage('__admorg') 에 대학 이름 */
  /* 로그 시트 = localStorage('__ivlog') : 페이지가 달라도(강사 · 관리자) 같은 로그를 봄 */
  var __logGet=function(){ try{ return JSON.parse(localStorage.getItem('__ivlog')||'[]'); }catch(e){ return []; } };
  log_=function(){ var L=__logGet(); L.push([stamp_()].concat([].slice.call(arguments).map(function(x){ return String(x==null?'':x); }))); localStorage.setItem('__ivlog',JSON.stringify(L)); };
  var __sheet0=sheet_; sheet_=function(k){ if(k!=='log') return __any(); var L=__logGet(); return { getLastRow:function(){ return L.length+1; }, getRange:function(){ return { getValues:function(){ return L.map(function(r){ return r.slice(0,5); }); } }; }, appendRow:function(){} }; };
  var __get=function(){ try{ return JSON.parse(localStorage.getItem('__ivdb')||'[]'); }catch(e){ return []; } }, __set=function(L){ localStorage.setItem('__ivdb',JSON.stringify(L)); };
  ivAll_=function(){ return __get().map(function(o){ delete o.biz; return o; }); };
  recRewrite_=function(name,cols,keepFn,add){ if(name!==IV_SHEET_) throw new Error('시험 서버가 흉내 내지 않는 시트: '+name);
    __set(__get().filter(function(o){ return keepFn([IV_KIND_[o.kind],o.id]); }).concat((add||[]).map(function(r){ return JSON.parse(r[8]); }))); };
  var __ph=function(){ try{ return JSON.parse(localStorage.getItem('__ivph')||'{}'); }catch(e){ return {}; } };
  ivPhotoSave_=function(dataUrl,name){ if(!/^data:image\/(jpeg|png);base64,[A-Za-z0-9+\/=]+$/.test(String(dataUrl||''))) throw new Error('사진 파일을 다시 골라 주세요 (jpg · png).');
    var P=__ph(), id='ph'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); P[id]=String(dataUrl); localStorage.setItem('__ivph',JSON.stringify(P)); return id; };
  adminIvPhoto=function(key,id){ var a=ivAll_().filter(function(x){ return x.id===id; })[0], cv=(a&&a.cv)||{}, P=__ph(); return { data:P[cv.photoId]||'', sign:P[cv.signId]||'' }; };
  pwHash_=function(salt,pin){ return 'h:'+salt+':'+pin; };
  teacherOf_=function(){ return null; };
  readAll_=function(){ return []; };
  var __inst=[]; ivInstSave_=function(L){ L.forEach(function(t){ __inst.push(JSON.parse(JSON.stringify(t))); }); };
  instPublic_=function(t){ return t; };
  bizContacts=function(){ return []; };
  /* 로그인한 강사(시험 12): localStorage('__tsess') 의 강사 기록을 그 세션으로 봄. 강사 화면 자료는 면접 부분(iv)만 */
  teacherSession_=function(){ var t=JSON.parse(localStorage.getItem('__tsess')||'null'); if(!t) throw new Error('로그인이 만료되었습니다.'); return t; };
  teacherPayload_=function(t){ return { me:t, iv:ivTeacherPart_(t) }; };
  getSettings_=function(){ return { recruitLink:'', ops:{} }; };   /* 강사 로그인(명단에 없는 경우)만 씀 */
  var out={}, OK=/^(iv[A-Z]|adminIv|teacherIv|teacherLogin$|bizContacts$)/;
  RPC_FNS_.split(' ').forEach(function(n){ if(!OK.test(n)) return; try{ out[n]=eval(n); }catch(e){} });
  out.__get=__get; out.__set=__set; Object.defineProperty(out,'__log',{ get:function(){ return __logGet().map(function(r){ return r.slice(1).join(' | '); }); } }); out.__inst=__inst; out.__tpart=function(t){ return ivTeacherPart_(t); }; out.__ver=SERVER_VER; out.__rpc=RPC_FNS_;
  return out;
})();
window.__CALLS=[];
window.__opsLocal=function(fn,args){ return new Promise(function(res,rej){ setTimeout(function(){ window.__CALLS.push(fn); try{ var f=window.__SRV[fn];
    if(typeof f!=='function') throw new Error((' '+window.__SRV.__rpc+' ').indexOf(' '+fn+' ')<0?'알 수 없는 요청입니다 ('+fn+'). 서버 코드가 예전 버전일 수 있습니다.':'시험 서버가 흉내 내지 않는 함수: '+fn);
    var r=f.apply(null,JSON.parse(JSON.stringify(args||[]))); res(r===undefined?null:JSON.parse(JSON.stringify(r))); }catch(e){ rej(new Error(String((e&&e.message)||e))); } },20); }); };
'''

def srv_js(path=SRV_NEW):
    return PRE + io.open(path, encoding='utf-8').read() + POST

async def new_ctx(p, srv=SRV_NEW, width=1300, height=900):
    b = await p.chromium.launch()
    ctx = await b.new_context(viewport={'width': width, 'height': height}, timezone_id='Asia/Seoul', locale='ko-KR')
    await ctx.add_init_script(srv_js(srv))
    async def rt(route):
        if route.request.url.startswith('file:'):
            await route.continue_()
        else:
            await route.fulfill(body='', content_type='application/javascript')
    await ctx.route('**/*', rt)
    return b, ctx

async def open_page(ctx, query, log):
    pg = await ctx.new_page()
    pg.on('pageerror', lambda e: log.append('PAGEERROR ' + str(e)[:300]))
    pg.on('dialog', lambda d: (log.append('dialog: ' + d.message.replace('\n', ' / ')[:140]), __import__('asyncio').ensure_future(d.accept())))
    await pg.goto('file://' + ROOT + '/app.html' + query)
    await pg.wait_for_timeout(900)
    return pg

async def teacher_page(ctx, log):
    return await open_page(ctx, '?v=iv', log)

async def tlogin(pg, name, phone, pin='123456'):
    """11.419: 신규 강사도 강사 로그인 창으로 들어감(예전 「신청 확인」 상자 대신). 명단에 없으면 같은 정보로 등록 기록을 찾음"""
    await pg.evaluate("()=>{ S.ivMine=null; S.ui.tlErr=null; S.ui.tDenied=null; const P=ivpS(); P.done=null; P.qedit=null; goView('teacher'); render(); }"); await pg.wait_for_timeout(300)
    await pg.fill('#tl-name', name); await pg.fill('#tl-phone', phone); await pg.fill('#tl-pin', pin); await pg.click('[data-act="tlogin"]'); await pg.wait_for_timeout(900)

async def admin_page(ctx, log, server_ver=None):
    pg = await open_page(ctx, '?admin', log)
    await pg.evaluate(SETUP)
    await pg.evaluate("""(v)=>{ S.serverVer=v||window.__SRV.__ver; S.ops={...S.ops,name:'김담당',pos:'팀장',phone:'041-423-2429'}; window.SENT=[]; smsBrSend=(jobs,l)=>{ SENT.push([l,jobs.map(j=>j.name+'|'+j.body.slice(0,50))]); };
      S.ivDB={list:[],loaded:false}; Object.assign(S.ui,{role:'admin',view:'iv',ivTab:'apps'}); render(); }""", server_ver)
    await pg.wait_for_timeout(500)
    return pg

def day(n):
    import datetime
    return (datetime.datetime.utcnow() + datetime.timedelta(hours=9, days=n)).strftime('%Y-%m-%d')

def round_rec(rid='ivr-t1', open_=True):
    return {'kind': 'round', 'id': rid, 'org': '호서대학교', 'title': '2027 상반기 강사 면접', 'place': '호서대학교 KTX캠퍼스', 'addr': '충남 아산시 배방읍',
            'from': day(-2), 'to': day(5), 'open': open_, 'fid': '', 'days': [{'d': day(7), 'sp': '10:00-12:00, 13:00-15:00'}], 'off': {}}

async def seed(ctx, recs):
    pg = await ctx.new_page()
    await pg.goto('file://' + ROOT + '/README.md')
    await pg.evaluate("(L)=>{ localStorage.setItem('__ivdb',JSON.stringify(L)); localStorage.removeItem('__ivph'); localStorage.removeItem('__ivlog'); }", recs)
    await pg.close()

async def db(pg):
    return await pg.evaluate("()=>window.__SRV.__get()")
