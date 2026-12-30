
/* ===== 화면 주소 (11.561) =====
   관리자 화면의 위치를 주소 끝(#…)에 담아 관리자끼리 주소로 같은 화면을 엶: #메뉴/조각…~시기[~사업][~out]
     예) #match/main/teacher/gjoin~2026-w = 검토 · 매칭 › 주강사 › 강사 안내 › 단톡방 입장 안내 (2026 겨울방학)
   · 담는 것: 메뉴 › 주강사 · 보조강사 › 단계 › 탭, 사업 · 시기 · 학교밖. 검색어 · 선택 · 이름은 담지 않음(주소에 개인정보가 남지 않게)
   · 화면이 그릴 때 locNote(값, 이름)으로 「지금 실제로 보이는 조각」을 남김(기본 탭 · 권한까지 반영된 값). 주소로 열 때는 LOC_SET 이 S.ui 에 넣음
   · 주소에서 온 값은 믿지 않음: 조각은 영문 · 숫자 · _ - 만, 시기 · 사업은 목록에 있는 것만, 탭은 정해진 값만 넣음
   · 깃허브 페이지(ON_PAGES)의 관리자 화면에서만 켬(앱스 스크립트 창 안에서는 주소가 보이지 않음). 주소창의 물음표 뒤는 「admin」(대학 계정은 uj 까지)만 남김:
     접속 열쇠(a) · 관리자 이름(n)이 주소에 남아 함께 공유되지 않게
   · 빌드가 Lib 안의 주소 해시 직접 쓰기를 막으므로 여기서는 window.location['hash'](curHash) · history 로만 다룸 */
const LOC = {k:[],l:[],url:null,ready:false,pend:null,want:null,copied:false,copyT:0,byUrl:false};
const LOC_SEG = /^[A-Za-z0-9_-]{1,40}$/;
const locOn = () => !!(window.ON_PAGES&&typeof S!=='undefined'&&S&&S.ui&&S.ui.role==='admin');
const locViewLabel = v => String(((ROUTES.admin||[]).find(x=>x[0]===v)||[])[1]||v).replace(/<[^>]+>/g,'').replace(/^\d+\s*/,'').trim();
/* 그리기 시작(관리자 머리)에서 메뉴로 다시 채우고, 화면이 그리면서 조각을 덧붙임 */
function locBegin(cur){ LOC.k=[cur]; LOC.l=[locViewLabel(cur)]; }
function locNote(k,l){ if(k==null||k===''||!LOC_SEG.test(String(k))) return; LOC.k.push(String(k)); LOC.l.push(String(l||k)); }
const locDec = x => { try{ return decodeURIComponent(x); }catch(e){ return x; } };
function locHash(){ const sk=curSK(), b=curBiz(), out=SCOPED_VIEWS.includes(LOC.k[0])&&scopeOut();
  const enc=v=>encodeURIComponent(v).replace(/~/g,'%7E');
  return '#'+LOC.k.join('/')+(sk?'~'+enc(sk):'')+(b&&b!=='anchor'?'~'+enc(b):'')+(out?'~out':''); }
/* 주소 끝 → {v 메뉴, sub 조각들, season, biz, out, ctx(사업 · 시기가 적혀 있었는지)}. 모르는 메뉴 · 이상한 글자는 버림 */
function locParse(h){ h=String(h||'').replace(/^#/,''); if(!h) return null; const [path,...rest]=h.split('~'), seg=path.split('/').map(locDec);
  if(!(ROUTES.admin||[]).some(x=>x[0]===seg[0])) return null; const sub=[]; for(const x of seg.slice(1)){ if(!LOC_SEG.test(x)) break; sub.push(x); }
  const o={v:seg[0],sub,season:'',biz:'',out:false,ctx:false}, B=bizListC().map(b=>b.k);
  rest.map(locDec).filter(Boolean).forEach(t=>{ if(t==='out') o.out=true; else if(B.includes(t)) o.biz=t; else o.season=t; }); o.ctx=!!(o.season||o.biz); return o; }
/* 메뉴마다: 주소의 조각을 S.ui 에 넣기(정해진 값만). 단계 · 탭의 기본값과 권한은 화면이 다시 걸러 줌 */
const LOC_SET = {
  match:(u,[g,st,tab])=>{ g=g==='asst'?'asst':'main'; u.rsw={...(u.rsw||{}),match:g}; if(!st) return; u.stg={...(u.stg||{}),['match_'+g]:st}; if(!tab) return;
    if(st==='teacher'&&['placed','none','gjoin'].includes(tab)) u.tsTab=tab; else if(st==='school'&&MS_ST.some(x=>x[0]===tab)) u.msTab=tab; else if(st==='docs'&&['chk','pp'].includes(tab)) u.cdTab=tab; },
  setup:(u,[t])=>{ if(!SET_GROUPS.some(g=>g[1].includes(t))) return; u.setTab=t; try{ localStorage.setItem('anchorSetTab',t); }catch(e){} },
  iv:(u,[t,sub])=>{ if(t==='score'){ u.ivTab='judge'; u.ivJdSub='reg'; }   /* 옛 주소(11.561 「면접 준비 › 기존 강사 점수」)는 옮긴 자리로 */
    else if(['apps','judge','round','form'].includes(t)){ u.ivTab=t; if(t==='judge'&&['res','link','reg'].includes(sub)) u.ivJdSub=sub; } },
  kit:(u,[t])=>{ if(KIT_TABS.some(x=>x[0]===t)) u.kitTab=t; },
  cons:(u,[t])=>{ if(CS_MENU.concat(CS_MENU_ORG).some(g=>g[1].some(x=>x[0]===t))) u.csTab=t; },
  bp:(u,[id,st,tab])=>{ if(u.ctOpen!==id) Object.assign(u,{ctOpen:id,bpSel:'',bpSt:'all',bpFd:'',bpQ:'',ctDraft:null,bpAErr:''}); u.ctSet=st==='set';
    if(u.ctSet){ if(CT_TABS.some(x=>x[0]===tab)) u.ctTab=tab; else u.ctTab=u.ctTab||'base'; } else u.bpStg=['jd','sel','nt'].includes(st)?st:''; }
};
/* 메뉴 · 조각 · 학교밖을 화면에 넣음(사업 · 시기는 이미 맞는 상태). 볼 수 없는 메뉴면 알리고 그대로 둠 */
function locPlace(o){ const u=S.ui; if(!routesOf('admin').some(r=>r[0]===o.v)){ toast(`이 계정에서는 볼 수 없는 화면입니다: ${locViewLabel(o.v)}`); return false; }
  u.drawer=''; if(o.ctx&&SCOPED_VIEWS.includes(o.v)&&!noScope()) u.scope=o.out?'out':'';
  if(LOC_SET[o.v]&&o.sub.length){ try{ LOC_SET[o.v](u,o.sub); }catch(e){} } goView(o.v); return true; }
/* 주소의 위치로 감. 사업 · 시기가 다르면 그것부터 바꾸고(서버에서 다시 받음, locPendStep 이 이어감) 끝나면 화면을 넣음. true = 화면에 넣었으니 다시 그릴 것 */
function locApply(o){ if(!o||!locOn()) return false; const wb=o.ctx?(o.biz||'anchor'):curBiz();
  if(wb!==curBiz()&&(S.isMaster===false||!bizListC().some(b=>b.k===wb))){ toast(`이 계정에서는 볼 수 없는 사업입니다: ${bizOf(wb).name}`); return false; }
  if(wb!==curBiz()||(o.season&&o.season!==curSK())){ LOC.pend={o,wb,t0:Date.now(),biz:false,sea:false}; return false; }
  LOC.pend=null; return locPlace(o); }
function locPendStep(){ const P=LOC.pend; if(!P) return false; const o=P.o, stop=m=>{ LOC.pend=null; if(m) toast(m); return false; };
  if(Date.now()-P.t0>40000) return stop('주소에 담긴 화면을 열지 못했습니다. 메뉴에서 직접 찾아 주세요');
  if((typeof ADM_FRESH!=='undefined'&&!ADM_FRESH)||(typeof BIZ_WAIT!=='undefined'&&BIZ_WAIT)) return true;   /* 처음 최신 자료를 받는 중 · 사업 바꾸는 중에는 기다림 */
  if(P.wb!==curBiz()){ if(!P.biz){ P.biz=true; setTimeout(()=>bizGo(P.wb),0); } return true; }
  if(o.season&&o.season!==curSK()){ if(!(S.seasons||[]).some(x=>x.k===o.season)){ toast('주소에 담긴 시기를 찾지 못해 지금 시기로 엽니다'); }
    else { if(!P.sea){ P.sea=true; setTimeout(()=>seasonGo(o.season),0); } return true; } }
  LOC.pend=null; if(!locPlace(o)) return false; LOC.byUrl=true; setTimeout(()=>{ render(); window.scrollTo({top:0}); },0); return true; }
/* 주소창에 쓸 글자: 물음표 뒤는 admin(+ 대학 계정 uj)만. 파일로 연 화면(시험)은 물음표 뒤를 못 바꿔 # 뒤만 */
const locRel = h => { let uj=''; try{ uj=new URLSearchParams(window.location.search).get('uj')||''; }catch(e){} return '?admin'+(uj?'&uj='+encodeURIComponent(uj):'')+h; };
const locUrl = () => window.location.origin+window.location.pathname+locRel(locHash());
function locWrite(h,push){ const st=push?null:history.state; for(const u of [locRel(h),h]){ try{ if(push) history.pushState(st,'',u); else history.replaceState(st,'',u); LOC.url=h; return; }catch(e){} } }
/* 그린 뒤(afterRender): 화면이 바뀌었으면 주소도 바꿈. 화면을 옮긴 것은 기록에 쌓아 뒤로 가기가 되게, 주소로 들어온 것 · 처음은 바꿔 쓰기만 */
function locSync(){ if(!locOn()) return;
  /* 처음 열 때 주소에 담겨 있던 사업 · 시기: 새로 고침은 지난 자료를 먼저 보여 주므로, 최신 자료가 온 뒤 서버가 기억하던 시기와 다르면 그때 바꿈 */
  if(LOC.want&&(typeof ADM_FRESH==='undefined'||ADM_FRESH)){ const o=LOC.want, wb=o.ctx?(o.biz||'anchor'):curBiz(); LOC.want=null;
    if(!LOC.pend&&o.ctx&&(wb!==curBiz()||(o.season&&o.season!==curSK()))){ LOC.byUrl=true; locApply(o); } }
  if(locPendStep()) return; const h=locHash(), first=!LOC.ready, by=LOC.byUrl; LOC.ready=true; LOC.byUrl=false;
  if(h===LOC.url&&!first) return; locWrite(h,!(first||by||curHash()===h)); }
/* 주소가 밖에서 바뀜(뒤로 · 앞으로 가기, 주소창에 붙여 넣기) */
function locFromUrl(){ if(!locOn()||!LOC.ready) return; const h=curHash(); if(h===LOC.url) return; const o=locParse(h);
  if(!o||(typeof opsLeaveOk==='function'&&!opsLeaveOk())){ locWrite(locHash(),false); return; }
  LOC.url=h; LOC.byUrl=true; const ok=locApply(o); if(ok||LOC.pend){ render(); if(ok) window.scrollTo({top:0}); } else { LOC.byUrl=false; locWrite(locHash(),false); } }
window.addEventListener('popstate',locFromUrl); window.addEventListener('hashchange',locFromUrl);
/* 처음 열 때(자료를 받은 직후, 그리기 전): 주소에 위치가 있으면 넣음 */
function locBoot(){ if(!locOn()) return; const o=locParse(curHash()); if(o){ LOC.want=o; LOC.byUrl=true; locApply(o); } }
/* 로그인 창에 붙는 한 줄 */
function locLoginNote(){ try{ if(!window.ON_PAGES) return ''; const o=locParse(curHash()); return o&&o.v!=='board'?`<div class="notice small" style="margin:0">로그인하면 주소에 담긴 화면(${esc(locViewLabel(o.v))})을 엽니다.</div>`:''; }catch(e){ return ''; } }
/* 「화면 주소 복사」: 화면 이름 줄 + 사업 · 시기 줄 + 주소. 복사가 된 때에만 단추가 2초 동안 「복사됨」 */
const locText = () => `[운영 관리] ${LOC.l.join(' › ')}\n${bizName()} · ${season().name}${SCOPED_VIEWS.includes(LOC.k[0])&&scopeOut()?' · 학교밖':''}\n${locUrl()}`;
/* 단추 안에 두 상태(아이콘 · 글자)를 겹쳐 두고 .ok 로 바꿈: 폭이 흔들리지 않고, 머리 줄을 다시 그리지 않아 초점도 그대로.
   자리(000 디자인): 넓은 화면은 머리 줄 「신청 주소 · 미리보기」 왼쪽(1720px 보다 좁으면 글자를 접고 아이콘만 · 이름은 aria-label · title),
   서랍 메뉴를 쓰는 좁은 화면(1100px 미만)은 머리 줄에 자리가 없어 메뉴 맨 아래(nav=true). 둘 중 하나만 보임 */
const LOC_BL = ['화면 주소 복사','화면 주소 복사됨'];
const locBtn = nav => locOn()?`<button type="button" class="${nav?'snv-loc':'btn sm actx-l'} actx-u${LOC.copied?' ok':''}" data-act="loccopy" aria-label="${LOC_BL[LOC.copied?1:0]}"${nav?'':' title="화면 주소 복사 · 지금 보는 화면의 주소를 복사합니다. 받은 관리자가 로그인하면 같은 화면이 열립니다"'}><span class="actx-ui" aria-hidden="true">${ico('link')}${ico('check')}</span><span class="actx-ut" aria-hidden="true"><span class="a">화면 주소 복사</span><span class="b">복사됨</span></span></button>`:'';
function locCopyPaint(){ document.querySelectorAll('.actx-u').forEach(b=>{ b.classList.toggle('ok',LOC.copied); b.setAttribute('aria-label',LOC_BL[LOC.copied?1:0]); }); }
function locCopy(){ if(!locOn()) return; if(typeof SB_OPEN!=='undefined'&&SB_OPEN) sbSet(false);   /* 서랍 메뉴에서 눌렀으면 닫아 알림이 가려지지 않게 */
  Promise.resolve(copyStr(locText(),'화면 주소를 복사했습니다 · 카카오톡에 붙여 넣으세요','복사하지 못했습니다. 주소창의 주소를 직접 복사해 주세요')).then(ok=>{ if(!ok) return;
    LOC.copied=true; clearTimeout(LOC.copyT); locCopyPaint(); LOC.copyT=setTimeout(()=>{ LOC.copied=false; locCopyPaint(); },2000); }); }
