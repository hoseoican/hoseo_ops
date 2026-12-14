/* ---------- 운영 조건 ---------- */
function needOf(r,c){ const n=Number(r.sc.count||r.expected)||0; return c.per!==''&&c.per!=null&&Number(c.per)>0 ? Math.ceil(n*Number(c.per)) : (Number(c.min)||0); }
/* 연속 차시 규칙: 하루 차시 수와 시간 길이(1차시 40분)로 자동 검사 */
/* 교차 운영 불가 조건: 학교·기관이 꼭 알아야 할 운영 방식과 교구재 지급 기준 */
function ruleFacts(c){ const n=Number(c.minPer)||2;
  return `<ul class="rulefacts small"><li><b>1개 반이 ${n}교시 연속으로</b> 수업합니다. 반을 바꿔 1교시씩 나눠 운영할 수 없습니다.</li><li><b>교구재는 1개 반 학생 수 분량만</b> 지급됩니다. 다른 반과 나눠 쓰거나 반을 추가해도 더 지급되지 않습니다.</li></ul>`; }
function ruleCheck(r,c){
  const need=Number(c.minPer)||2, span=r.ts!=null?r.te-r.ts:0;
  if(r.perDay<need) return {ok:false,why:`현재 일정은 하루 ${r.perDay}차시`};
  if(span<need*40) return {ok:false,why:`수업 시간 ${span}분 (최소 ${need*40}분)`};
  return {ok:true,why:`하루 ${r.perDay}차시 · ${span}분`};
}
function condState(r){ return condState0(r); }
const condsOf = r => { const c=(prog(r.prog)||{}).conds||[]; return isOut(r)?c.filter(x=>!/태블릿/.test(x.text||'')):c; };
function condState0(r){
  const conds=condsOf(r), out={list:[],unanswered:0,unmet:0,unverified:0,soft:0};
  for(const c of conds){ const a=r.cond[c.id]||{}; let met=null; const need=c.kind==='qty'?needOf(r,c):null; const auto=c.kind==='rule'?ruleCheck(r,c):null;
    if(a.ans==='yes') met = c.kind==='qty' ? (a.qty!==''&&Number(a.qty)>=need) : c.kind==='rule' ? auto.ok : true;
    else if(a.ans==='no') met=false;
    const waived=met===false&&!!(r.condWaive&&(r.condWaive.ids||[]).includes(c.id)); if(waived) met=true;
    const ver=!!r.verified[c.id];
    if(met===null){ if(c.required) out.unanswered++; }
    else if(!met){ if(c.required) out.unmet++; else out.soft++; }
    if(met&&c.verify&&!ver) out.unverified++;
    out.list.push({c,a,met,ver,need,auto,waived});
  }
  out.has=conds.length>0; out.ok=out.unanswered===0&&out.unmet===0; out.gate=out.ok&&out.unverified===0;
  return out;
}
function unmetReq(r){ const out=[], t=S.instructors.find(x=>x.id===r.inst); if(!t) return out;
  if(r.sc.req.exp&&!tExp(t)) out.push('경력 강사'); if(r.sc.req.assist&&!r.asst) out.push('보조강사');
  if(r.sc.req.same&&S.rows.some(x=>x!==r&&x.school===r.school&&x.prog===r.prog&&x.inst&&x.inst!==r.inst&&x.status!=='cancel')) out.push('같은 강사 배치');
  return out; }
/* 사업(센터): 운영 화면은 로그인한 사업만 다룸. 강사 화면은 사업별 탭 */
/* 사업·대학 관리자 최초 비밀번호: 처음 로그인하면 본인이 새 비밀번호로 바꾸게 함(서버 ADM_INIT_PW_와 같게) */
const ADM_INIT_PW = '12301230';
/* 문의 안내의 사업 소개 기본값 (운영 화면 「운영 담당자」에서 사업마다 고칠 수 있음: ops.bizDesc · bizSolo · bizHost) */
const BIZ_INTRO = {anchor:{desc:'충남 1권역(천안·아산) 초등방과후 프로그램 운영 사업',solo:'',host:'충청남도청 앵커센터'},vac:{desc:'충남의 방학 전용 프로그램 운영 사업',solo:'호서대 단독',host:'한국과학창의재단'},rural:{desc:'충남·충북·대전·세종 소외지역 중심 방과후 프로그램 운영 사업',solo:'호서대 단독',host:'한국과학창의재단'}};
const bizIntro = (k,o) => { const d=BIZ_INTRO[k]||{}, v=(x,y)=>String(x==null?'':x).trim()||y||''; o=o||{}; return {desc:v(o.bizDesc,d.desc),solo:v(o.bizSolo,d.solo),host:v(o.bizHost,d.host)}; };
const bizIntroHtml = (k,o) => { const b=bizIntro(k,o); if(!b.desc&&!b.solo&&!b.host) return ''; return `<div class="hb-desc">${b.desc?`<span>${esc(b.desc)}</span>`:''}${b.solo?`<span class="hb-pl">${esc(b.solo)}</span>`:''}${b.host?`<span class="hb-pl">주관 ${esc(b.host)}</span>`:''}</div>`; };
const BIZ_DEF = [{k:'anchor',name:'앵커늘봄',center:'앵커늘봄총괄센터',title:'충남 1권역 앵커늘봄'},{k:'vac',name:'초등방과후(방학집중형)',center:'AI·SW교육센터',title:'초등방과후(방학집중형)'},{k:'rural',name:'초등방과후(소외지역형)',center:'AI·SW교육센터',title:'초등방과후(소외지역형)',sm:'sem'}];
const bizListC = () => { const L=(S&&S.bizList&&S.bizList.length)?S.bizList:BIZ_DEF; return L.concat(BIZ_DEF.filter(d=>!L.some(b=>b.k===d.k))).map(b=>({...(BIZ_DEF.find(d=>d.k===b.k)||{}),...b})); };
/* 시기 방식: all = 1학기·여름방학·2학기·겨울방학(앵커늘봄) / vac = 방학(+학기 함께, 방학집중형) / sem = 1학기·2학기만(소외지역형) */
const bizSM = k => { const b=bizListC().find(x=>x.k===(k||curBiz())); return (b&&b.sm)||((k||curBiz())==='anchor'?'all':'vac'); };
const curBiz = () => (S&&S.ui&&S.ui.role==='teacher')?(S.ui.tBiz||((S.bizInfo||[])[0]||{}).k||'anchor'):((S&&S.biz)||'anchor');
const bizOf = k => bizListC().find(b=>b.k===k)||BIZ_DEF[0];
const bizName = () => bizOf(curBiz()).name;
const bizTitle = () => bizOf(curBiz()).title||bizOf(curBiz()).name;
const rowBiz = r => r.biz||'anchor';
/* 사업 이름 바꾸기: 앵커늘봄 외 사업이면 화면·문자·메일·파일 이름의 「앵커늘봄」을 그 사업 이름으로 */
function bizWords(h){ const b=curBiz(); if(b==='anchor') return h; return String(h).replace(/충남 1권역 앵커늘봄/g,bizTitle()).replace(/앵커늘봄(?!총괄)/g,bizName()); }
function bizSel(){ const L=bizListC(), cur=curBiz();
  if(S.isMaster!==false) return `<label class="sb-l" for="bizSel">사업</label><select id="bizSel" class="sb-sel" aria-label="관리할 사업">${L.map(b=>`<option value="${esc(b.k)}" ${b.k===cur?'selected':''}>${esc(b.name)}</option>`).join('')}</select><span class="sb-gap"></span>`;
  return `<span class="sb-l">사업</span><b class="sb-biz">${esc(bizName())}</b> <span class="small muted">${esc(bizOf(cur).center||'')}${S.adminName?' · '+esc(S.adminName):''}</span><span class="sb-gap"></span>`; }
function bizGo(b){ if(!b||b===curBiz()) return; S.biz=b; setTimeout(()=>{ try{ const f=document.getElementById('docsFrame'); if(f&&f.contentWindow&&f.contentWindow.bizFromTop) f.contentWindow.bizFromTop(); }catch(e){} },0); Object.assign(S.ui,{st:'',q:'',sel:'',mDrawer:'',drawer:'',asOpen:false,afAsk:false,spAsk:false,pending:null,scope:''}); render(); toast(`${bizName()} 관리로 바꿨습니다`); }
let adminAcc = (op,d)=>{ const L=(S.admins=S.admins||[]); if(op==='add'){ L.push({id:'ad'+Date.now().toString(36),biz:d.biz,name:d.name,at:now(),phone:d.phone||'',chat:d.chat||''}); } else if(op==='info'){ const a=L.find(x=>x.id===d.id); if(a){ a.phone=d.phone; a.chat=d.chat; } } else if(op==='del'){ S.admins=L.filter(a=>a.id!==d.id); } render(); return Promise.resolve(S.admins); };
/* 시기(차수): 운영 화면은 고른 시기(S.ctxSeason)만 다룸. 학교·강사에게 공개되는 시기는 S.season */
const curSK = () => (S&&(S.ctxSeason||S.season))||'';
const rowSeason = r => r.season||S.season;
const season = () => (S.seasons||[]).find(x=>x.k===curSK())||{name:'2026 겨울방학',link:''};
const SEASON_SEQ = [['1','1학기'],['s','여름방학'],['2','2학기'],['w','겨울방학']];
function nextSeason(){ const SQ=bizSM()==='sem'?SEASON_SEQ.filter(x=>x[0]==='1'||x[0]==='2'):SEASON_SEQ, L=(S.seasons||[]).filter(x=>SQ.some(q=>new RegExp('-'+q[0]+'$').test(x.k))), last=L[L.length-1]; if(!last) return {k:'2027-1',name:'2027 1학기',link:''}; const m=/^(\d{4})-(\w)$/.exec(last.k)||[0,'2026','w']; let y=+m[1], i=SQ.findIndex(x=>x[0]===m[2]); i=(i+1)%SQ.length; if(i===0) y++; return {k:`${y}-${SQ[i][0]}`,name:`${y} ${SQ[i][1]}`,link:''}; }
/* 방학집중형 등(앵커늘봄 외 사업): 시기 = 방학, 만들 때 「학기 운영 함께」를 고름(겨울방학 → 다음 해 1학기, 여름방학 → 2학기). season.sem = '1학기'|'2학기'|'' */
const semOf = sObj => (sObj&&sObj.sem)||'';
const semName = (y,v,sem) => `${y} ${v==='w'?'겨울방학':'여름방학'}${sem?` + ${v==='w'?y+1:y} ${sem}`:''}`;
const semStart = k => { const m=/^(\d{4})-(\w)$/.exec(k||''); if(!m) return ''; return m[2]==='w'?`${+m[1]+1}-03-01`:m[2]==='s'?`${m[1]}-09-01`:''; };
function vacNext(){ const L=(S.seasons||[]).filter(x=>/-(w|s)$/.test(x.k)), last=L[L.length-1]; if(!last) return {y:new Date().getFullYear(),v:'w'}; const m=/^(\d{4})-(\w)$/.exec(last.k); return m[2]==='w'?{y:+m[1]+1,v:'s'}:{y:+m[1],v:'w'}; }
function seasonAddPanel(){ const d=S.ui.sAdd||(S.ui.sAdd={...vacNext(),sem:false}), y0=new Date().getFullYear(), k=`${d.y}-${d.v}`, dup=(S.seasons||[]).some(x=>x.k===k), semL=d.v==='w'?'1학기':'2학기';
  return `<div class="panel stack sadd" style="margin:-4px 0 12px"><b>새 시기 생성</b>
   <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><select id="sa-y" aria-label="연도">${[y0-1,y0,y0+1,y0+2].map(y=>`<option ${y===d.y?'selected':''}>${y}</option>`).join('')}</select>
    <span class="st-seg"><button class="${d.v==='w'?'on':''}" data-act="sa-v" data-v="w">겨울방학</button><button class="${d.v==='s'?'on':''}" data-act="sa-v" data-v="s">여름방학</button></span>
    <span class="small muted">학기 운영</span><span class="st-seg"><button class="${d.sem?'':'on'}" data-act="sa-sem" data-v="">안 함 (방학만)</button><button class="${d.sem?'on':''}" data-act="sa-sem" data-v="1">함께 운영 (${d.v==='w'?d.y+1:d.y} ${semL})</button></span>
    ${qt(['학기 운영을 함께 하면 방학과 이어지는 학기 수업도 같은 시기에서 관리',`겨울방학 → 다음 해 1학기(3월부터), 여름방학 → 2학기(9월부터)`,'운영시트·재단 보고 파일의 방학/학기 운영차시는 수업일로 나눠 채움','만든 뒤에도 시기 줄의 「학기 운영」에서 바꿀 수 있음'])}</div>
   <div class="row" style="gap:8px;align-items:center"><span>만들 시기: <b>${esc(semName(d.y,d.v,d.sem?semL:''))}</b></span>${dup?'<span class="iss lv-warn">이미 있는 시기입니다</span>':''}<button class="btn sm pri" data-act="sa-ok" ${dup?'disabled':''}>생성</button><button class="btn sm" data-act="seasonadd">닫기</button></div></div>`; }
/* 시기별 운영현황 구글 시트: 강사서류 서버의 운영현황 시트 목록(강사서류 「구글 시트 연동」과 같은 목록)을 여기서도 고침. 구분 이름 = 시기 이름 */
const dopsName = () => (curBiz()!=='anchor'?bizName()+' ':'')+season().name;
const dopsHit = (x, nm) => { const sp=v=>String(v||'').replace(/\s/g,''), a=sp(x.label), b=sp(season().name); if(!b||a.indexOf(b)<0) return false; const others=bizListC().filter(z=>z.k!==curBiz()&&z.k!=='anchor').map(z=>sp(z.name)); if(curBiz()==='anchor') return !others.some(o=>o&&a.indexOf(o)>=0); return a.indexOf(sp(bizName()))>=0; };
const dopsUrl = id => 'https:\/\/docs.google.com/spreadsheets/d/'+id+'/edit';
function docsCall(action, extra){
  if(!window.DOCS_API||!window.opsDocsAuth) return Promise.reject(new Error('강사서류 서버 주소가 없습니다'));
  return (S.ui.docsCode?Promise.resolve(S.ui.docsCode):window.opsDocsAuth().then(r=>(S.ui.docsCode=r.code)))
    .then(code=>fetch(window.DOCS_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({code,action},extra||{}))}))
    .then(r=>r.json()).then(j=>{ if(!j.ok){ if(j.error==='code') S.ui.docsCode=''; throw new Error(j.message||'강사서류 서버에서 처리하지 못했습니다'); } return j; });
}
function dopsLoad(force){ if(!window.ON_PAGES||!window.opsDocsAuth||S.adminOrg) return; if(S.ui.docsOps!==undefined&&!force) return; S.ui.docsOps=null;
  setTimeout(()=>docsCall('ping').then(j=>{ S.ui.docsOps=j.ops||[]; render(); }).catch(e=>{ S.ui.docsOps={err:e.message}; render(); }),0); }
function dopsBar(){ if(!window.ON_PAGES||!window.opsDocsAuth||S.adminOrg) return ''; dopsLoad();
  const L=S.ui.docsOps, o=Array.isArray(L)?L.find(x=>dopsHit(x)):null;
  const st=L===null||L===undefined?'<span class="small muted">확인 중…</span>':!Array.isArray(L)?`<span class="small lv-warn" title="${esc(L.err)}">불러오지 못함</span>`:o?`<a class="btn sm" href="${esc(dopsUrl(o.id))}" target="_blank" rel="noopener">열기 ↗</a>`:'<span class="small muted">없음</span>';
  return `<span class="sb-l" style="margin-left:10px">운영현황 시트</span>${st}${Array.isArray(L)?`<button class="btn sm" data-act="dops-edit">${o?'바꾸기':'연결…'}</button>`:''}${qt(['이 시기의 운영현황 구글 시트(학교·학급·강사 운영 현황)','강사서류 「구글 시트 연동」의 운영현황 시트 목록과 같은 목록 · 여기서 넣으면 강사서류에도 바로 반영','구분 이름에 시기 이름(예: 2027 1학기)이 들어 있는 시트를 이 시기 시트로 봄','시트는 강사서류 앱스 스크립트 계정이 열 수 있어야 함'])}`; }
function dopsPanel(){ if(!S.ui.dopsOpen||!Array.isArray(S.ui.docsOps)) return ''; const o=S.ui.docsOps.find(x=>dopsHit(x));
  return `<div class="panel stack" style="margin:-4px 0 12px"><b>${esc(dopsName())} 운영현황 시트</b>
   <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><input id="dops-url" style="flex:1;min-width:260px" placeholder="구글 시트 링크 (…/spreadsheets/d/…)" value="${o?esc(dopsUrl(o.id)):''}"><button class="btn sm pri" data-act="dops-save">저장</button>${o?'<button class="btn sm" data-act="dops-del">연결 해제</button>':''}<button class="btn sm" data-act="dops-edit">닫기</button></div>
   <div class="small muted">강사서류에 등록된 운영현황 시트 ${S.ui.docsOps.length}개 : ${S.ui.docsOps.map(x=>esc(x.label)).join(', ')||'없음'}</div></div>`; }
function dopsSave(url){ const nm=dopsName(), list=S.ui.docsOps.filter(x=>!dopsHit(x)).map(x=>({label:x.label,id:x.id})); if(url) list.push({label:nm,url});
  toast('저장 중…'); return docsCall('setops',{list}).then(j=>{ S.ui.docsOps=j.ops||[]; S.ui.dopsOpen=false; render(); toast(url?'운영현황 시트를 연결했습니다 (강사서류에도 반영)':'연결을 해제했습니다'); }).catch(e=>toast(e.message)); }
/* 관리자 머리 「사업 · 시기」 창 안의 조작 (075 admTopPaint) */
function seasonCtl(){
  const L=S.seasons||[], cur=curSK(), pub=S.season, ny=nextSeason(), yf=(S.yearFiles||{})[String(parseInt(cur,10))];
  const ys=[...new Set(L.map(x=>parseInt(x.k,10)))].sort((a,b)=>b-a);
  const canDel=cur!==pub&&!S.rows.some(r=>rowSeason(r)===cur);
  const tips=['시기마다 학급·학교 링크·접속 승인·프로그램·신청 기간을 따로 관리','「공개 중」 시기만 학교 접속 신청과 강사 신청 화면에 보임','강사 명단은 모든 시기 공통','구글 시트: 연도마다 파일 하나, 같은 연도는 「시기」 열로 구분','학급이 없고 공개 중이 아닌 시기는 삭제 가능'];
  return `<div class="actx-r">${bizSel()}</div><div class="actx-r"><label class="sb-l" for="seasonSel">시기</label>
   <select id="seasonSel" class="sb-sel" aria-label="관리할 시기">${ys.map(y=>`<optgroup label="${y}년">${L.filter(x=>parseInt(x.k,10)===y).map(x=>`<option value="${esc(x.k)}" ${x.k===cur?'selected':''}>${esc(x.name)}${x.k===pub?' · 공개 중':''}</option>`).join('')}</optgroup>`).join('')}</select>
   ${cur===pub?'<span class="sb-pub" title="학교·강사에게 공개 중">공개 중</span>':''}
   ${noScope()&&bizSM()==='vac'?`${/-(w|s)$/.test(cur)?`<span class="small muted">학기 운영</span><button class="btn sm" data-act="seasonsem" title="이 시기에 학기 운영을 함께 하는지 바꾸기">${semOf(season())?'함께 ('+esc(semOf(season()))+')':'안 함'} ⇄</button>`:''}<button class="btn sm" data-act="seasonadd" title="새 시기 생성">+ 새 시기 생성…</button>`:`<button class="btn sm" data-act="seasonadd" title="다음 시기 생성">+ ${esc(ny.name)} 생성</button>`}
   ${canDel?(S.ui.sdelAsk?`<button class="btn sm danger" data-act="seasondel2">${esc(season().name)} 삭제</button><button class="btn sm" data-act="seasondel">취소</button>`:'<button class="btn sm" data-act="seasondel" title="학급이 없는 시기만 지울 수 있음">이 시기 삭제…</button>'):''}</div>
   <div class="actx-r">${dopsBar()}</div>${yf?`<div class="actx-r"><a class="btn sm" href="${esc(yf)}" target="_blank" rel="noopener">${parseInt(cur,10)}년 시트 열기 ↗</a></div>`:''}
   <details class="actx-tip"><summary>알아 두기</summary><ul>${tips.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`;
}
/* 본문 위: 새 시기 패널 · 운영현황 시트 패널 · 공개 중이 아닌 시기를 볼 때 안내 (조작은 머리 창으로 옮김) */
function seasonBar(sc){
  const L=S.seasons||[], cur=curSK(), pub=S.season;
  return `${noScope()&&bizSM()==='vac'&&S.ui.sAddOpen?seasonAddPanel():''}
   ${dopsPanel()}
   ${cur!==pub?`<div class="notice small row lv-warnbox" style="gap:8px;align-items:center;margin:-4px 0 12px;background:#FAEEDA;color:#633806;border-color:#EF9F27"><span><b>지금 ${esc(season().name)}을(를) 보고 있습니다.</b> 이 화면에서 고치면 이 시기에 저장됩니다. 학교·강사에게 공개 중인 시기는 <b>${esc(((L.find(x=>x.k===pub))||{}).name||'-')}</b>입니다.</span>${pub?`<button class="btn sm" data-act="seasonback" data-k="${esc(pub)}">공개 시기로 돌아가기</button>`:''}${S.ui.spubAsk?`<button class="btn sm pri" data-act="seasonpub2">${esc(season().name)} 공개로 바꾸기</button><button class="btn sm" data-act="seasonpub">취소</button>`:`<button class="btn sm" data-act="seasonpub">이 시기를 공개 시기로…</button>`} ${qt(['공개 시기를 바꾸면 학교 접속 신청 화면과 강사 신청 화면이 이 시기로 바뀜','이전 시기 학교 링크는 계속 열림','강사 화면에는 바로 앞 시기의 배정 수업(끝나지 않은 것)도 함께 보임'])}</div>`:''}`;
}
/* 시기 바꾸기 (웹앱에서는 App.html이 서버에서 그 시기 자료를 불러오도록 다시 정의) */
function seasonGo(k,after){ if(!k||k===curSK()){ if(after) after(); return; } S.ctxSeason=k; Object.assign(S.ui,{st:'',q:'',sel:'',mDrawer:'',drawer:'',asOpen:false,afAsk:false,spAsk:false,pending:null,spubAsk:false,sdelAsk:false}); render(); toast(`${season().name} 운영 관리로 바꿨습니다`); if(after) after(); }
const contactOf = s => (S.contacts[s] = S.contacts[s] || {name:'',phone:'',mobile:'',email:'',consent:'',share:'',kakao:false});
/* 학급 상세 상단: 배치 확정 학급의 학교 담당자 · 주강사 · 보조강사 연락처 */
function dInfoBox(r){ if(!r||r.status!=='final') return '';
  const c=S.contacts[r.school]||{}, W=isOut(r)?'기관 담당자':'학교 담당자';
  const tel=v=>v?`<a href="tel:${esc(String(v).replace(/[^0-9+]/g,''))}">${esc(v)}</a>`:'<span class="muted">-</span>';
  const mail=v=>v?`<a href="mailto:${esc(v)}">${esc(v)}</a>`:'<span class="muted">-</span>';
  const row=(k,nm,ph,em,tag)=>`<div class="di-k">${k}</div><div class="di-n">${nm?esc(nm):'<span class="muted">-</span>'}${tag||''}</div><div class="di-p">${ph}</div><div class="di-e">${em}</div>`;
  const ti=id=>S.instructors.find(t=>t.id===id)||{};
  const a=ti(r.asst), m=ti(r.inst);
  const phs=[c.phone,c.mobile].filter(x=>x&&String(x).trim());
  return `<div class="dinfo" aria-label="담당자 · 배치 강사">
   ${row(W,c.name,phs.length?phs.map(tel).join(' <span class="muted">/</span> '):tel(''),mail(c.email))}
   ${row('주강사',instName(r.inst)||'',tel(m.phone),mail(m.email))}
   ${r.asst?row('보조강사',instName(r.asst)||'',tel(a.phone),mail(a.email),r.asstPend?' <span class="chip warn">가배치</span>':''):`<div class="di-k">보조강사</div><div class="di-none muted">보조강사 없음</div>`}
  </div>`; }
const cPhones = (c, sep) => [c.phone, c.mobile].filter(x=>x&&String(x).trim()).join(sep||' / ');
/* 강사가 이미 신청했거나 배정된 수업 중 같은 날 시간이 겹치는 수업 (다른 강사로 배정된 신청은 제외) */
/* 강사·학교에 보이는 배정: 배치 확정(final) 전에는 운영기관 가배치라 보이지 않음 */
const fi = r => r.status==='final'?r.inst:'', fa = r => r.status==='final'&&!r.asstPend?r.asst:'';
/* 보조강사 참여일: 운영기관이 고른 날(r.aDays). 없으면 수업일 전체. 휴강 등으로 빠진 날은 자동 제외 */
function aDaysOf(r){ const c=classDays(r); if(!(r.aDays||[]).length) return c; const S2=new Set(r.aDays), L=c.filter(d=>S2.has(d)); return L.length?L:c; }
const asRng = r => { const a=aDaysOf(r); return a.length?`${md(a[0])}~${md(a[a.length-1])}`:`${md(r.start)}~${md(r.end)}`; };
/* 강사가 보조강사로 이 학급을 보는 경우(모집·신청·배정): 날짜는 보조 참여일 기준으로만 보여 줌 */
/* 보조강사 모집은 운영 확정 이후(주강사 배치 확정 전 포함) 학급에 열 수 있음 */
const AS_ST_OK = ['fixed','recruit','final'];
const asOk = r => AS_ST_OK.includes(r.status);
const tAsView = (r,t) => asOk(r)&&fi(r)!==t.id&&(!!r.aOpen||fa(r)===t.id||(r.aApps||[]).some(a=>a.tid===t.id));
const aDaysPart = r => (r.aDays||[]).length>0&&aDaysOf(r).length<classDays(r).length;
const daysOfFor = (x,tid) => x.asst===tid&&x.inst!==tid?aDaysOf(x):classDays(x);
/* 같은 「한 강사 묶음」 학급끼리는 한 강사가 함께 맡으므로 일정 겹침으로 보지 않음 */
/* 다른 사업 자료(extBusy)에 같은 학급이 한 번 더 실려 온 경우(같은 id · 학교 · 시간)는 자기 자신으로 봄 */
const sameCls = (x,r) => !!(x&&r&&x!==r&&x.ext2&&x.id==='x_'+r.id&&x.school===r.school&&x.ts===r.ts);
const sameBun = (a,b) => !!(a&&b&&a.bundle&&b.bundle&&a.bundle.id&&a.bundle.id===b.bundle.id);
function teacherClash(tid,r,asAsst){
  const ds=new Set(asAsst?aDaysOf(r):classDays(r)); if(r.ts==null) return [];
  return S.rows.filter(x=>x!==r&&!sameBun(x,r)&&x.status!=='cancel'&&x.ts!=null&&(fi(x)===tid||fa(x)===tid||(x.apps.some(a=>a.tid===tid)&&(fi(x)===tid||(x.status==='recruit'&&!fi(x))))||(x.aOpen&&(x.aApps||[]).some(a=>a.tid===tid))))
    .map(x=>({x,days:(fa(x)===tid||(x.aOpen&&(x.aApps||[]).some(a=>a.tid===tid)&&fi(x)!==tid)?aDaysOf(x):classDays(x)).filter(d=>ds.has(d)),mine:fi(x)===tid||fa(x)===tid})).filter(o=>o.days.length&&o.x.ts<r.te&&r.ts<o.x.te);
}
/* 수업일 달력: 월별, 월~금 칸, 수업일에는 회차 번호 */
/* 휴강을 빼기 전 예정 수업일: 수업일 목록(daysList)이 있으면 그것, 없으면 기간·요일로 계산(공휴일 제외) */
function schedDays(r){ if(r.daysList&&r.daysList.length) return r.daysList.slice().sort();
  if(!r.start||!r.end||r.end<r.start||!(r.days||[]).length) return [];
  const hol=new Set(S.holidays||[]), out=[]; for(let d=r.start,k=0; d<=r.end&&k<200; d=addDay(d,1),k++){ if(r.days.includes(dowOf(d))&&!hol.has(d)) out.push(d); } return out; }
function calHtml(r,mode){
  const sd=schedDays(r); if(!sd.length) return '<span class="muted small">수업일을 계산할 수 없습니다. 기간과 요일(또는 수업일)을 확인해 주세요</span>';
  const hol=new Set(S.holidays), off=new Set(r.sc.off), idx=new Map(classDays(r).map((d,i)=>[d,i+1])), sch=new Set(sd);
  const rs={start:[r.start,sd[0]].filter(Boolean).sort()[0], end:[r.end,sd[sd.length-1]].filter(Boolean).sort().slice(-1)[0]}, dws=new Set(sd.map(dowOf));
  const months=[]; for(let m=rs.start.slice(0,7); m<=rs.end.slice(0,7); ){ months.push(m); const [y,mo]=m.split('-').map(Number); m = mo===12?`${y+1}-01`:`${y}-${String(mo+1).padStart(2,'0')}`; }
  const lastDay=m=>{ const [y,mo]=m.split('-').map(Number); return new Date(Date.UTC(y,mo,0)).toISOString().slice(0,10); };
  const body=months.map(m=>{
    const first=rs.start>m+'-01'?rs.start:m+'-01', last=rs.end<lastDay(m)?rs.end:lastDay(m);
    let d=addDay(first,-((dowOf(first)+6)%7)); const cells=[];
    while(d<=last){ for(let k=0;k<5;k++){ const x=addDay(d,k), day=+x.slice(8,10);
        if(x<first||x>last){ cells.push('<span class="cd"></span>'); continue; }
        if(hol.has(x)&&dws.has(dowOf(x))&&!sch.has(x)){ cells.push(`<span class="cd hol" title="공휴일">${day}<small>휴일</small></span>`); continue; }
        if(!sch.has(x)){ cells.push(`<span class="cd no">${day}</span>`); continue; }
        const isOff=off.has(x), lab=isOff?'<small>휴강</small>':`<small>${idx.get(x)}회차</small>`;
        const sel=S.ui.offAsk&&S.ui.offAsk.id===r.id&&S.ui.offAsk.d===x?' sel':'';
        cells.push(mode?`<button class="cd ${isOff?'off':'on'}${sel}" data-act="${mode==='edit'?'toff':'offask'}" data-id="${r.id}" data-d="${x}" aria-pressed="${isOff}" aria-label="${md(x)} ${isOff?(mode==='edit'?'휴강, 눌러서 되돌리기':'휴강, 눌러서 휴강 취소 알리기'):(mode==='edit'?'수업, 눌러서 제외':'수업, 눌러서 휴강 알리기')}">${day}${lab}</button>`
          :`<span class="cd ${isOff?'off':'on'}">${day}${lab}</span>`); }
      d=addDay(d,7); }
    return `<div class="cal-m"><div class="cal-mh">${+m.slice(5,7)}월</div><div class="cal-g">${['월','화','수','목','금'].map(w=>`<span class="cal-dw">${w}</span>`).join('')}${cells.join('')}</div></div>`;
  }).join('');
  return `<div class="cal">${body}</div><div class="cal-lg small muted"><span class="cd on mini"></span>수업(회차) <span class="cd off mini"></span>휴강 <span class="cd hol mini"></span>공휴일 <span class="cd no mini">·</span>수업 요일 아님</div>`;
}
/* 운영 목록 「학급 구분」: 같은 학교·같은 프로그램이 같은 날 같은 시간에 동시에 진행되는 반을 A, B, C…로 구분.
   동시에 겹치지 않는 학급은 모두 A. (겹치는 반끼리만 서로 다른 글자) */
function classLetters(){ const out={}, grp={};
  myRows().filter(r=>r.status!=='cancel').forEach(r=>{ const k=r.school+'|'+r.prog; (grp[k]=grp[k]||[]).push(r); });
  Object.values(grp).forEach(rs=>{ const ds=new Map(rs.map(r=>[r.id,new Set(classDays(r))]));
    const ov=(a,b)=>a.ts!=null&&b.ts!=null&&a.ts<b.te&&b.ts<a.te&&[...ds.get(a.id)].some(d=>ds.get(b.id).has(d));
    rs.forEach((r,i)=>{ const used=new Set(rs.slice(0,i).filter(x=>ov(x,r)).map(x=>out[x.id])); let c=0; while(used.has(String.fromCharCode(65+c))&&c<25) c++; out[r.id]=String.fromCharCode(65+c); }); });
  return out; }
/* 운영 목록 「지역규모」: 학교 주소에 읍이 있으면 읍지역, 면이면 면지역, 그 밖(동)은 중소도시 */
function regionSize(addr){ const t=String(addr||'').split(/\s+/); if(!addr) return ''; if(t.some(x=>/^\S+읍$/.test(x))) return '읍지역'; if(t.some(x=>/^\S+면$/.test(x))) return '면지역'; return '중소도시'; }
const byMonth = list => { const g={}; list.forEach(d=>(g[+d.slice(5,7)]=g[+d.slice(5,7)]||[]).push(+d.slice(8,10))); return Object.entries(g).sort((a,b)=>((+a[0]+9)%12)-((+b[0]+9)%12)).map(([m,ds])=>`${m}월 ${ds.join(', ')}일`).join(' · '); };

/* 교육청 비고 + 학교 입력을 강사용 참고사항으로 다듬기 */
const NOTE_CATS=['강사 배치 요청','학생','일정','장소','학교 준비 사항','기타'];
const T_EXP='경력 많은 강사 배정 희망', T_ASSIST='보조강사 지원 요청', T_SAME='같은 강사가 모든 회차(요일) 운영 희망';
const NOTE_RULES=[
  [/특수\s*(?:학급)?\s*학생이?\s*(\d+)?\s*명?\s*(?:이\s*)?(?:있(?:으니|으므로|음|습니다))?\s*(?:\(([^)]*)\))?/, m=>['학생',`특수학생${m[1]?' '+m[1]+'명':''} 참여${m[2]?` (${m[2].trim()})`:''}`]],
  [/경력이?\s*많(?:으신|은)\s*강사\S*(?:으로)?|경력\s*강사/, ()=>['강사 배치 요청',T_EXP,'req']],
  [/보조\s*강사\s*(?:\d+\s*명)?\s*(?:지원\s*)?(?:요청|필요|요망|희망)?/, ()=>['강사 배치 요청',T_ASSIST,'req']],
  [/(?:프로그램별\s*)?강사\s*동일\s*배정|(?:같은|동일)\s*강사(?:\s*\d인이)?[^/]*?(?:배치|배정|전담|운영)[^/]*?(?:원함|희망)|전\s*요일\s*전담[^/]*/, ()=>['강사 배치 요청',T_SAME,'req']],
  [/운영\s*기간\s*중\s*휴가\s*없는\s*강사\S*\s*(?:지정)?\s*(?:\(대체인력[^)]*\))?/, ()=>['강사 배치 요청','운영 기간 중 휴가 없이 전 회차 출강 가능한 강사 희망 (대체 강사 투입 어려움)']],
  [/강사\s*수\s*최소\s*운영\s*희망/, ()=>['강사 배치 요청','가능하면 적은 수의 강사로 운영 희망']],
  [/신청\s*인원은\s*(\d+)\s*명이나[^/]*?(\d+)\s*명\s*내외[^/]*/, m=>['학생',`신청 ${m[1]}명, 실제 참여는 ${m[2]}명 내외 예상`]],
  [/(?:방학\s*중\s*)?(?:초등)?\s*돌봄교실\s*([\d:]+)\s*~\s*([\d:]+)\s*까지\s*운영|운영\s*시간\s*([\d:]+)\s*~\s*([\d:]+)/, m=>['일정',`학교 돌봄교실 운영 시간 ${m[1]||m[3]}~${m[2]||m[4]}`]],
  [/(\d{1,2})\.(\d{1,2})\s*~\s*(\d{1,2})\.(\d{1,2})\s*미운영/, m=>['일정',`${m[1]}.${m[2]}~${m[3]}.${m[4]} 미운영`]],
  [/1일\s*(\d)\s*차시\s*,?\s*주\s*(\d)\s*차시/, m=>['일정',`하루 ${m[1]}차시, 주 ${m[2]}차시 운영`]],
  [/운영\s*요일\s*(?:은\s*)?계약\s*시\s*협의/, ()=>['일정','운영 요일은 계약 때 학교와 협의']],
  [/(\S)요일\s*제외\s*모든\s*요일\s*가능/, m=>['일정',`${m[1]}요일 제외 모든 요일 가능`]],
  [/매일\s*수업/, ()=>['일정','매일 수업']],
  [/(?:월\s*~\s*금\s*)?요일별\s*프로그램은\s*각각\s*다른\s*내용으로\s*운영(?:하되)?,?/, ()=>['기타','요일마다 다른 활동 내용으로 운영 희망']],
  [/(\S+초)에서\s*운영\s*예정/, m=>['장소',`${m[1]}에서 운영 예정 (장소 확인 필요)`]],
  [/^\s*([가-힣]{2,4})\s*강사\s*$/, ()=>['강사 배치 요청','특정 강사 지정 요청 있음 (운영기관 확인 중)']],
  [/^\s*(돌봄\s*\d+\s*[실반])\s*$/, m=>['장소',`학급 위치: ${m[1].replace(/\s+/g,' ')}`]],
  [/^\s*추가\s*$/, ()=>['기타','추가 신청 학급']]
];
function refineNote(note){
  const items=[]; let rest=' '+String(note||'').replace(/\s*\n\s*/g,' ').replace(/※/g,' ')+' ';
  const pieces=rest.split('/').map(x=>x.trim()).filter(Boolean); 
  for(let p of pieces){
    for(const [re,fn] of NOTE_RULES){ const m=p.match(re); if(m){ const [cat,text,kind]=fn(m); items.push({cat,text,kind,src:'비고'}); p=p.replace(m[0],' '); } }
    p=p.replace(/(?:으로|로)?\s*배정\s*부탁드립니다\.?|부탁드립니다\.?|원함|희망/g,' ').replace(/^[\s,.·및]+|[\s,.·및]+$/g,'').replace(/\s{2,}/g,' ');
    if(p.length>1) items.push({cat:'기타',text:p,src:'비고'});
  }
  return items;
}
function notesFlatRaw(r){
  const out=[]; const add=(cat,text,src)=>{ const f=out.find(x=>x.text===text); if(f){ if(!f.src.includes(src)) f.src.push(src); } else out.push({cat,text,src:[src]}); };
  const fromNote=refineNote(r.note);
  const submitted=!!r.sc.at;
  fromNote.forEach(it=>{ if(it.kind==='req'&&submitted) return; add(it.cat,it.text,'교육청 비고'); });
  if(r.extNote) refineNote(r.extNote).forEach(it=>{ if(it.text!==T_ASSIST) add(it.cat,it.text,'대학 메모'); });
  const noteHas=t=>fromNote.some(x=>x.text===t);
  [[r.sc.req.exp,T_EXP],[r.sc.req.assist,T_ASSIST],[r.sc.req.same,T_SAME]].forEach(([on,t])=>{ if(on){ add('강사 배치 요청',t,'학교 입력'); if(noteHas(t)) add('강사 배치 요청',t,'교육청 비고'); } });
  fcOf(r).reqOpts.filter(o=>!['exp','assist','same'].includes(o.k)&&r.sc.req[o.k]).forEach(o=>add('강사 배치 요청',o.l,'학교 입력'));
  customAnswers(r).forEach(([l,v])=>add('학교 답변',`${l}: ${v}`,'학교 입력'));
  if(r.sc.reqEtc&&r.sc.reqEtc.trim()){ const sub=refineNote(r.sc.reqEtc); (sub.length?sub:[{cat:'기타',text:r.sc.reqEtc.trim()}]).forEach(it=>add(it.cat,it.text,'학교 입력')); }
  const cnt=r.sc.count||'', lab=r.sc.multi||r.sc.low;
  if(cnt&&+cnt!==r.expected) add('학생',`${r.sc.cntAt?'확정':'예상'} 인원 ${cnt}명 (신청 ${r.expected}명)`,'학교 입력');
  if(+cnt>CAP25) add('학생',`25명 초과 · 사유: ${String((r.sc.cntAt?r.sc.cntWhy:r.sc.countWhy)||r.sc.countWhy||'-').trim()}`,'학교 입력');
  if(+r.sc.multi>0) add('학생',`다문화 학생 ${r.sc.multi}명`,'학교 입력');
  if(r.sc.spYn==='yes') add('학생',`특수학생 ${+r.sc.sp||''}${+r.sc.sp?'명':'있음'}`,'학교 입력');
  const offs=r.sc.off.filter(d=>!(r.offLog||[]).some(x=>x.d===d)); if(offs.length) add('일정',`학교 미운영일: ${offs.map(md).join(', ')}`,'학교 입력');
  condState(r).list.forEach(x=>{ if(x.met&&x.c.kind!=='ack'&&x.c.kind!=='rule') add('학교 준비 사항', x.c.kind==='qty'?`${x.c.text.replace(/\s*\(.*\)$/,'').replace(/학교 지원$/,'')} → ${x.a.qty}${x.c.unit} 준비`:x.c.text.replace(/\s*준비$/,'')+' 준비 완료','학교 입력'); });
  return out;
}
const noteEd = r => (r.noteEdits = r.noteEdits || {hidden:[],replace:{},added:[]});
/* 운영기관 수정(문구 변경, 숨김, 추가)을 반영한 목록. admin=true면 숨긴 항목도 표시용으로 포함 */
function notesFlat(r,admin){
  const ed=r.noteEdits||{hidden:[],replace:{},added:[]};
  let items=notesFlatRaw(r).map(i=>({...i,orig:i.text,text:ed.replace[i.text]??i.text,edited:ed.replace[i.text]!=null,hidden:ed.hidden.includes(i.text)}));
  if(!admin) items=items.filter(i=>!i.hidden);
  (ed.added||[]).forEach((a,k)=>{ if(a.text.trim()) items.push({cat:a.cat,text:a.text,src:['호서대'],added:k}); else if(admin) items.push({cat:a.cat,text:'',src:['호서대'],added:k}); });
  return items;
}
function teacherNotes(r){ const out=notesFlat(r,false).filter(x=>x.text!==T_ASSIST&&!/보조\s*강사/.test(x.text)); return NOTE_CATS.map(c=>({cat:c,items:out.filter(x=>x.cat===c)})).filter(g=>g.items.length); }
const srcTag = s => `<span class="src ${s==='학교 입력'?'s-sch':s==='호서대'?'s-hs':'s-note'}">${s==='학교 입력'?'학교':s==='호서대'?'호서대':s==='대학 메모'?'대학':'비고'}</span>`;
function notesEditor(r){
  const ed=noteEd(r), items=notesFlat(r,true), enc=t=>esc(encodeURIComponent(t));
  return `<div class="stack" style="gap:6px">
   
   ${NOTE_CATS.map(c=>{const list=items.filter(i=>i.cat===c);return list.length?`<div class="ngrp"><div class="ncat">${esc(c)}</div><div class="stack" style="gap:6px">${list.map((i,j)=>i.added!=null
      ?`<div class="nedit"><input id="na-${r.id}-${i.added}" data-na="${i.added}" value="${esc(i.text)}" placeholder="내용" aria-label="추가한 참고사항">${srcTag('호서대')}<button class="btn sm danger" data-act="na-del" data-id="${r.id}" data-k="${i.added}">삭제</button></div>`
      :`<div class="nedit ${i.hidden?'hid':''}"><input id="ne-${r.id}-${c}-${j}" data-ne="${enc(i.orig)}" value="${esc(i.text)}" ${i.hidden?'disabled':''} aria-label="참고사항 문구">${i.src.map(srcTag).join('')}${i.edited?'<span class="src s-hs">수정</span>':''}
        ${i.edited&&!i.hidden?`<button class="btn sm" data-act="ne-reset" data-id="${r.id}" data-o="${enc(i.orig)}">원래대로</button>`:''}
        <button class="btn sm ${i.hidden?'':'danger'}" data-act="${i.hidden?'ne-show':'ne-hide'}" data-id="${r.id}" data-o="${enc(i.orig)}">${i.hidden?'다시 보이기':'숨기기'}</button>${i.hidden?'<span class="small muted">강사에게 안 보임</span>':''}</div>`).join('')}</div></div>`:''}).join('')||'<div class="small muted">정리된 참고사항이 없습니다.</div>'}
   <div class="row" style="margin-top:4px"><select id="na-cat-${r.id}" aria-label="분류">${NOTE_CATS.map(c=>`<option>${c}</option>`).join('')}</select><input id="na-new-${r.id}" placeholder="강사에게 알릴 내용 추가 (예: 주차는 후문 쪽 이용)" style="flex:1 1 240px" aria-label="추가할 참고사항"><button class="btn sm" data-act="na-add" data-id="${r.id}">추가</button></div>
  </div>`;
}
function notesHtml(r,compact,skip){
  let g=teacherNotes(r); if(skip) g=g.map(x=>({...x,items:x.items.filter(i=>!skip(i,x.cat))})).filter(x=>x.items.length); if(!g.length) return compact?'':'<div class="small muted">학교 요청·참고사항 없음</div>';
  if(compact) return `<div class="muted" style="margin-top:3px">참고: ${g.flatMap(x=>x.items.map(i=>esc(i.text))).join(' · ')}</div>`;
  const srcTxt=src=>src.map(x=>x==='학교 입력'?'학교':x==='호서대'?'운영기관':x==='대학 메모'?'운영 대학':'신청서').join('·');
  return `<div class="notes"><div class="notes-h">수업 신청 참고사항</div>
   ${g.map(x=>`<div class="ngrp2 c-${NOTE_CATS.indexOf(x.cat)}"><div class="ncat2">${esc(x.cat)}</div>${x.items.map(i=>`<div class="nitem"><span class="nt">${esc(i.text)}</span><span class="nsrc" title="출처">${srcTxt(i.src)}</span></div>`).join('')}</div>`).join('')}
   <div class="notes-f">출처: 신청서(교육청 신청 비고) · 학교(학교 입력)</div></div>`;
}

/* 학교가 적은 그 밖의 요청: 강사 화면에는 보조강사 관련 내용을 빼고 보여 줌 */
function tEtc(r){ const etc=String(r.sc.reqEtc||'').trim(); if(!etc) return []; const sub=refineNote(etc).filter(x=>x.text!==T_ASSIST&&!/보조\s*강사/.test(x.text)).map(x=>x.text); if(sub.length) return sub; return /보조\s*강사/.test(etc)?[]:[etc]; }
function reqList(r){ return reqLabels(r,true).map(l=>l+' 희망'); }
const ainfo = a => a.cdate?`${md(a.cdate)} ${a.cway||'전화'} · 학교 ${a.cwho}${a.cours?` · ${a.org||'호서대'} ${a.cours}`:''}`:'';
const opsLabel = () => `${S.ops.name} (${S.ops.title})`;
/* 강사 문의 안내(이원화): 시스템 관련 → 호서대 운영 담당자 / 매칭·수업 관련 → 그 학급의 운영 대학 담당자(연락처는 기존 공지) */
const T_SYS = '호서대 운영 담당자';
/* 대학별 매칭·수업 문의처 (운영자 제공 2026-11-05). 바뀌면 여기만 고치면 강사 화면 전체에 반영 */
const ORG_CONTACTS = {'호서대학교':{phone:'041-423-2429',chat:'https://open.kakao.com/o/sE2yXvfh'},'상명대학교':{phone:'041-623-0047',chat:'https://open.kakao.com/o/sOjKDfEi'},'유원대학교':{phone:'041-536-5845',chat:'https://open.kakao.com/o/gB1p3lGi'},'단국대학교':{phone:'010-3193-2839',chat:'https://open.kakao.com/o/sBcPKxNi'},'연암대학교':{phone:'041-580-5624',chat:'https://open.kakao.com/o/gFIXJfEi'}};
/* 대학 담당자: 기준정보 → 계정에 그 대학 담당자로 등록된 사람 모두 (서버 orgCt: 이름 · 직위 · 연락처) */
const orgPeople = o => ((S&&S.orgCt)||{})[o]||[];
const orgPeopleHtml = (o,sep) => orgPeople(o).map(a=>`<b>${esc(a.name)}</b>${a.pos?` ${esc(a.pos)}`:''}${a.phone?` <span class="mono">${esc(a.phone)}</span>`:''}`).join(sep||' · ');
const orgContactHtml = o => { const c=ORG_CONTACTS[o], pp=orgPeopleHtml(o); return (pp?`${pp}<br>`:(c?`대표 <span class="mono">${esc(c.phone)}</span>`:'<span class="muted">연락처는 기존 공지 참고</span>'))+(c?`${pp?'':' · '}<a href="${esc(c.chat)}" target="_blank" rel="noopener">오픈채팅 문의</a>`:''); };
const orgContactTable = only => `<table class="orgct"><tbody>${Object.entries(ORG_CONTACTS).filter(([o])=>!only||!only.length||only.includes(o)).map(([o,c])=>`<tr><th scope="row">${esc(o)}</th><td>${orgPeople(o).length?`<div class="orgct-p">${orgPeopleHtml(o,'<br>')}</div>`:`<span class="muted">대표</span> <span class="mono">${esc(c.phone)}</span>`}</td><td><a href="${esc(c.chat)}" target="_blank" rel="noopener">오픈채팅 문의</a></td></tr>`).join('')}</tbody></table>`;
const sysContact = () => `${esc(S.ops.name||'')}${S.ops.pos?' '+esc(S.ops.pos):''}${S.ops.title?` <span class="muted">(${esc(S.ops.title)})</span>`:''}${S.ops.phone?` · <span class="mono">${esc(S.ops.phone)}</span>`:''}${S.ops.chat?` · <a href="${esc(S.ops.chat)}" target="_blank" rel="noopener">오픈채팅</a>`:''}`;
const orgAsk = r => orgOfRow(r)===MY_ORG?'호서대 운영 담당자':`${orgShort(orgOfRow(r))} 운영 담당자`;
/* 방학집중형 등(앵커늘봄 외 사업): 학교(신청기관) 지역 구분 — 드롭다운 + 직접 입력 */
/* 기관 주소: 시·도와 시·군·구는 골라서, 나머지만 직접 입력 → c.addr = 「충청남도 천안시 서북구 ○○로 12」 */
const ADDR_DO={'충청남도':['천안시','공주시','보령시','아산시','서산시','논산시','계룡시','당진시','금산군','부여군','서천군','청양군','홍성군','예산군','태안군'],'대전광역시':['동구','중구','서구','유성구','대덕구'],'세종특별자치시':['세종시']};
const addrJoin = c => c.addrDo==='기타'?String(c.addrRest||'').trim():[c.addrDo,c.addrDo==='세종특별자치시'?'':c.addrSi,c.addrRest].map(x=>String(x||'').trim()).filter(Boolean).join(' ');
const addrOk = c => !!(c&&((ADDR_DO[c.addrDo]&&ADDR_DO[c.addrDo].includes(c.addrSi)&&String(c.addrRest||'').trim())||(c.addrDo==='기타'&&String(c.addrRest||'').trim().length>=4)));
/* 예전에 한 줄로 적은 주소에서 시·도 / 시·군·구 / 나머지 추정 */
function addrGuess(a){ let t=String(a||'').replace(/\s+/g,' ').trim(), d='', si='';
  const dm=t.match(/^(충청남도|충남|대전광역시|대전시|대전|세종특별자치시|세종시|세종)\s*/); if(dm){ d=/충/.test(dm[1])?'충청남도':/대전/.test(dm[1])?'대전광역시':'세종특별자치시'; t=t.slice(dm[0].length); }
  const all=Object.entries(ADDR_DO).flatMap(([k,L])=>L.map(x=>[k,x]));
  for(const [k,x] of all){ const b=x.replace(/(시|군|구)$/,''), m=t.match(new RegExp('^'+b+'(시|군|구)?\\s*')); if((!d||d===k)&&m&&(k!=='대전광역시'||d)){ d=k; si=x; t=t.slice(m[0].length); break; } }
  if(d==='세종특별자치시') si='세종시';
  return {addrDo:d,addrSi:si,addrRest:t}; }
function addrFields(c,dis,pre){ const g=pre||c, L=ADDR_DO[g.addrDo]||[], k=pre?'data-fa':'data-c';
  return `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><select ${k}="addrDo" aria-label="시·도" ${dis?'disabled':''}><option value="">시·도 선택</option>${Object.keys(ADDR_DO).map(o=>`<option ${g.addrDo===o?'selected':''}>${o}</option>`).join('')}<option value="기타" ${g.addrDo==='기타'?'selected':''}>그 밖의 지역 (직접 입력)</option></select>
   ${g.addrDo==='기타'?'':`<select ${k}="addrSi" aria-label="시·군·구" ${dis||!g.addrDo?'disabled':''}><option value="">${g.addrDo?'시·군·구 선택':'시·도를 먼저 고르세요'}</option>${L.map(o=>`<option ${g.addrSi===o?'selected':''}>${o}</option>`).join('')}</select>`}
   <input ${k}="addrRest" value="${esc(g.addrRest||'')}" placeholder="${g.addrDo==='기타'?'주소 전체 (예: 경기도 평택시 ○○로 12)':'나머지 주소 (예: 서북구 ○○로 12, 3층)'}" autocomplete="off" style="flex:1 1 260px" aria-label="나머지 주소" ${dis?'disabled':''}></div>`; }
const AREA_MAP = {'충남':['천안시','아산시','당진시','홍성군'],'대전':['동구','중구','서구','유성구','대덕구']};
const needArea = () => curBiz()!=='anchor';
const areaParts = a => { const m=String(a||'').trim().match(/^(충남|대전)(?:\s+(.+))?$/); return m?[m[1],m[2]||'']:['','']; };
const areaEtcOf = c => !!(c&&(c.areaEtc||(String(c.area||'').trim()&&!areaParts(c.area)[0])));
/* 지역 구분 다 골랐는지: 지역1(충남·대전)+지역2(시·군·구), 또는 직접 입력 */
const areaOk = c => { if(!c) return false; const a=String(c.area||'').trim(); if(!a) return false; if(areaEtcOf(c)) return true; const [sd,sg]=areaParts(a); return !!(sd&&(AREA_MAP[sd]||[]).includes(sg)); };
const area2Opts = (sd,sg) => `<option value="">${sd?'시·군·구 선택':'지역1을 먼저 고르세요'}</option>${(AREA_MAP[sd]||[]).map(o=>`<option ${o===sg?'selected':''}>${o}</option>`).join('')}`;
function areaField(kind,c,req){ c=c||{}; const etc=areaEtcOf(c), [sd,sg]=etc?['','']:areaParts(c.area), v1=etc?'__etc':sd, inp=kind==='c'?'data-c="area"':kind==='jf'?'data-jf="area"':'';
  return `<div class="f areaf" style="grid-column:1/-1"><span>지역 구분${req?' *':''}</span><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
   <select id="${kind}-area1" data-area1="${kind}" aria-label="지역1 (시·도)"><option value="">지역1</option>${Object.keys(AREA_MAP).map(o=>`<option ${v1===o?'selected':''}>${o}</option>`).join('')}<option value="__etc" ${v1==='__etc'?'selected':''}>직접 입력</option></select>
   <select id="${kind}-area2" data-area2="${kind}" aria-label="지역2 (시·군·구)" ${etc?'hidden':''}>${area2Opts(sd,sg)}</select>
   <input id="${kind}-area" ${inp} value="${esc(etc?c.area||'':'')}" placeholder="예: 충남 공주시, 세종" aria-label="지역 직접 입력" ${etc?'':'hidden'} style="flex:1;min-width:160px"></div></div>`; }
/* 운영 화면 수정 칸: 화면에 고른 값으로 지역 구분 문자열 */
const areaRead = kind => { const g=id=>((document.getElementById(id)||{}).value||'').trim(), v1=g(kind+'-area1'); return v1==='__etc'?{area:g(kind+'-area'),areaEtc:true}:{area:v1?(v1+(g(kind+'-area2')?' '+g(kind+'-area2'):'')):'',areaEtc:false}; };
const areaSido = a => { const m=String(a||'').trim().match(/^(충남|충북|대전|세종|서울|경기|인천|강원|전북|전남|경북|경남|부산|대구|광주|울산|제주)\s*(.*)$/); return m?[m[1],m[2]]:['',String(a||'').trim()]; };
/* 늘봄허브 시도·시군구 → 지역 구분 기본값 */
const hubArea = h => { const sd=String((h&&h.sido)||''), sg=String((h&&h.sigungu)||'').trim(); if(/대전/.test(sd)) return '대전'+(AREA_MAP['대전'].includes(sg)?' '+sg:''); if(/충청남도|충남/.test(sd)) return '충남'+(AREA_MAP['충남'].includes(sg)?' '+sg:''); return sg?(sd.replace(/광역시$|특별시$|특별자치시$|특별자치도$|도$/,'')+' '+sg).trim():''; };
/* 사업별 운영 담당자 연락처(강사 화면) — 서버 bizInfo[].ops */
const bizContactTable = () => { const L=(S.bizInfo||[]).filter(b=>b.ops&&(b.ops.name||b.ops.phone)); if(!L.length) return '';
  return `<table class="orgct"><tbody>${L.map(b=>`<tr><th scope="row">${esc(b.name)}${b.center?` <span class="muted">(${esc(bizCtr(b.center))})</span>`:''}</th><td>${esc(b.ops.name||'')}</td><td class="mono">${esc(b.ops.phone||'')}</td><td>${b.ops.chat?`<a href="${esc(b.ops.chat)}" target="_blank" rel="noopener">오픈채팅</a>`:''}</td></tr>`).join('')}</tbody></table>`; };
/* 문의 안내: 사업별로 묶음. 앵커늘봄 = 총괄센터 담당자 + 매칭·수업은 학급 운영 대학(호서대·상명대·유원대·단국대·연암대), 그 밖의 사업 = 그 사업 담당자 */
const tHelpOps = o => o&&(o.name||o.phone)?`<b>${esc(o.name||'')}</b>${o.pos?` ${esc(o.pos)}`:''}${o.phone?` · <span class="mono">${esc(o.phone)}</span>`:''}${o.chat?` · <a href="${esc(o.chat)}" target="_blank" rel="noopener">오픈채팅</a>`:''}`:'<span class="muted">담당자 정보 준비 중</span>';
/* 로그인한 강사의 앵커늘봄 수업(배정 · 신청)을 운영하는 대학: 문의 안내에 이 대학들만 */
const tHelpOrgs = () => { const id=S.ui.tAuth; if(!id) return []; return [...new Set(S.rows.filter(r=>rowBiz(r)==='anchor'&&r.status!=='cancel'&&(r.inst===id||r.asst===id||(r.apps||[]).some(a=>a.tid===id)||(r.aApps||[]).some(a=>a.tid===id))).map(orgOfRow))].filter(o=>ORG_CONTACTS[o]); };
const tHelp = (compact,inst,orgs) => { if(!(S.bizInfo||[]).length&&!S._bizAsk&&typeof google!=='undefined'&&google.script&&google.script.run){ S._bizAsk=1; google.script.run.withSuccessHandler(L=>{ if(L&&L.length){ S.bizInfo=L; render(); } }).withFailureHandler(()=>{}).bizContacts(); }
  if(!(S.bizInfo||[]).length&&S.ui.role==='teacher') return `<div class="helpbox small${compact?' compact':''}"><b>문의 안내</b><span class="muted">담당자 정보를 불러오는 중입니다…</span></div>`;
  const L=(S.bizInfo||[]).length?S.bizInfo:[{k:curBiz(),name:bizOf(curBiz()).name||'앵커늘봄',center:bizOf(curBiz()).center||'',ops:S.ops}], cur=(S.ui.role==='teacher'||inst)?curBiz():'';
  let sorted=L.slice().sort((a,b)=>(b.k===cur)-(a.k===cur));
  /* 학교·기관 담당자 화면: 이 기관 수업을 관리하는 사업(과 운영 대학)만 */
  if(inst){ const only=sorted.filter(b=>b.k===curBiz()); if(only.length) sorted=only; }
  /* 사업 공지 주소(?b=사업)로 들어온 강사 로그인 화면: 그 사업 문의처만 */
  if(S.ui.role==='teacher'&&!S.ui.tAuth&&cur!=='anchor'){ const only=sorted.filter(b=>b.k===cur); if(only.length) sorted=only; }
  const og=inst&&orgs&&orgs.filter(o=>ORG_CONTACTS[o]).length?orgs.filter(o=>ORG_CONTACTS[o]):null;
  return `<div class="helpbox small${compact?' compact':''}"><b>문의 안내</b>
  <span class="muted">${inst?'우리 기관 수업을 관리하는 담당자입니다. 아래 담당자에게 문의해 주세요.':'사업마다 문의처가 다릅니다. 내 수업이 속한 사업의 담당자에게 문의해 주세요. 수업이 어느 사업인지는 수업 신청 화면의 사업 표시에서 확인할 수 있습니다.'}</span>
  <div class="hb-grid">${sorted.map((b,i)=>`<section class="hb-card hb-c${bzIdx(b.k)}"><div class="hb-head"><span class="hb-tag">사업</span><b>${esc(b.name)}</b><span class="hb-ctr">${esc(bizCtr(b.center))}</span></div>${bizIntroHtml(b.k,b.ops)}<div class="hb-body">
    ${b.k==='anchor'&&inst&&og&&!og.includes('호서대학교')?`<div class="hb-row"><span class="hb-l">문의처</span><span><b>이 기관 수업을 맡은 운영 대학 담당자</b> <span class="muted">(프로그램·수업 정보, 강사 배치, 수업 운영, 화면 이용)</span></span></div>${orgContactTable(og)}`
    :b.k==='anchor'?`<div class="hb-row"><span class="hb-l">문의처</span><span><b>해당 수업의 운영 대학 담당자</b> <span class="muted">${inst?'(프로그램·학급 정보, 강사 배치, 수업 운영)':'(프로그램·학급 정보, 강사 선발·등록, 배치, 수업 운영 · 강사 선발·등록은 면접을 본 대학)'}</span></span></div>
     ${(()=>{ const my=!inst&&S.ui.role==='teacher'&&S.ui.tAuth?tHelpOrgs():[]; return og?orgContactTable(og):my.length?orgContactTable(my):''; })()||(compact?`<details class="orgct-d"><summary>운영 대학별 문의처 (호서대 · 상명대 · 유원대 · 단국대 · 연암대)</summary>${orgContactTable()}</details>`:orgContactTable())}`
    :`<div class="hb-row"><span class="hb-l">사업 관련 문의</span><span>${tHelpOps(b.ops)} <span class="muted">(${esc(b.name)} 운영·매칭·수업)</span></span></div>`}</div></section>`).join('')}</div></div>`; };
/* 강사 화면의 학교 연락 칸: 학교가 강사 제공에 동의하면 학교 담당자, 아니면 호서대 운영 담당자 */
function teacherContact(r){
  const c=S.contacts[r.school]||{};
  if(c.share==='yes'&&c.name) return `<b>${esc(c.name)}</b> <span class="muted">(${esc(shortSch(r.school))} 담당자)</span><div class="mono">${esc(c.phone)}${c.mobile?`<br>${esc(c.mobile)} <span class="muted small">휴대폰</span>`:''}</div>`;
  const known=c.share||c.consent||c.rep, rep=known&&(c.rep||c.consent==='no')&&(c.phone||c.email)?`<div>학교 대표 연락처: <span class="mono">${esc(c.phone||'')}</span>${c.email?` · ${esc(c.email)}`:''}</div>`:'';
  const bk=rowBiz(r), I=(S.ui.role==='teacher'&&bk!=='anchor')?((S.bizInfo||[]).find(x=>x.k===bk)||null):null;
  const via=I?`<div><b>${esc(bizCtr(I.center||bizOf(bk).center)||'호서대학교')}</b>${I.ops&&I.ops.name?` · ${esc(I.ops.name)}${I.ops.pos?' '+esc(I.ops.pos):''}`:''}${I.ops&&I.ops.phone?` · <span class="mono">${esc(I.ops.phone)}</span>`:''}</div>`
    :S.ui.role==='teacher'?`<div><b>${esc(orgShort(orgOfRow(r)))} 운영 담당자</b><div>${orgContactHtml(orgOfRow(r))}</div></div>`
    :orgOfRow(r)===MY_ORG?`<div><b>${esc(S.ops.name||'')}</b>${S.ops.pos?' '+esc(S.ops.pos):''} <span class="muted">(${esc(S.ops.title||'')})</span>${S.ops.phone?`<div class="mono">${esc(S.ops.phone)}</div>`:''}${S.ops.email?`<div>${esc(S.ops.email)}</div>`:''}</div>`:`<div><b>${esc(orgAsk(r))}</b> · ${orgContactHtml(orgOfRow(r))}</div>`;
  return `${rep}${known&&(c.rep||c.consent==='no')?'<div class="small lv-warn" style="margin:3px 0">학교에서 담당자 개인정보(연락처) 제공에 동의하지 않았습니다.</div>':''}${via}<div class="muted">학교 담당자 연락이 필요하면 이 수업의 운영 대학 담당자를 통해 주세요</div>`;
}
/* 호서대(총괄)가 대신 강사 화면에 공개한 학급(hsPub)도 운영 대학이 계속 관리 · 배정. 호서대도 배정 가능.
   여러 대학 학급을 한 강사에게 묶은 교차 묶음(hsPubBy 'bundle')만 호서대가 배정 */
const hsOnly = r => !!(S.adminOrg&&r.hsPub&&r.hsPubBy==='bundle');
const canAssign = r => gate(r) && ['fixed','recruit','final'].includes(r.status) && !hsOnly(r);
const digits = v => String(v??'').replace(/\D/g,'');
const nname = v => String(v??'').replace(/\s/g,'');
/* 연락처 정규화(서버 normPhone_와 같은 기준): 앞자리 0 빠진 번호·+82 번호 보정 */
/* 전화번호 하이픈 표기: 010-1234-5678 / 041-123-4567 / 02-123-4567 / 1588-0000. 글자가 섞인 값은 그대로 */
const fmtPhone1 = v => { const raw=String(v??'').trim(); if(!raw||/[^\d\s\-+().]/.test(raw)) return raw; let d=raw.replace(/\D/g,'');
  if(d.startsWith('82')&&d.length>=11&&d.length<=12) d='0'+d.slice(2); if(d.length===10&&d[0]==='1') d='0'+d;
  if(d.startsWith('02')){ if(d.length===9) return `02-${d.slice(2,5)}-${d.slice(5)}`; if(d.length===10) return `02-${d.slice(2,6)}-${d.slice(6)}`; }
  if(d[0]==='0'){ if(d.length===11) return `${d.slice(0,3)}-${d.slice(3,7)}-${d.slice(7)}`; if(d.length===10) return `${d.slice(0,3)}-${d.slice(3,6)}-${d.slice(6)}`; if(d.length===12&&d.startsWith('050')) return `${d.slice(0,4)}-${d.slice(4,8)}-${d.slice(8)}`; }
  if(/^1[5-9]/.test(d)&&d.length===8) return `${d.slice(0,4)}-${d.slice(4)}`;
  return raw; };
const fmtPhone = v => { const s=String(v??''); if(!s.trim()) return s; const parts=s.split(/\s*(?:[\/,;|·\n]|또는|및)\s*/).filter(x=>x.trim()); return parts.length>1?parts.map(fmtPhone1).join(' / '):fmtPhone1(s); };
/* 불러온 데이터의 전화번호를 하이픈 표기로 (바뀐 개수 돌려줌) */
function fixPhonesAll(){ let n=0; const f=(o,k)=>{ if(o&&o[k]){ const v=fmtPhone(o[k]); if(v!==o[k]){ o[k]=v; n++; } } };
  Object.values(S.contacts||{}).forEach(c=>{ f(c,'phone'); f(c,'mobile'); });
  (S.instructors||[]).forEach(t=>f(t,'phone'));
  if(S.ops) f(S.ops,'phone');
  (S.joinReqs||[]).forEach(q=>{ f(q,'phone'); f(q,'mobile'); });
  if(S.joinMine){ f(S.joinMine,'phone'); f(S.joinMine,'mobile'); }
  (S.bizInfo||[]).forEach(b=>f(b.ops,'phone'));
  return n; }
/* 전화번호 칸(inputmode=tel)은 입력을 마치면 하이픈 표기로 바꿈 */
document.addEventListener('change',e=>{ const t=e.target; if(!t||t.tagName!=='INPUT'||t.inputMode!=='tel') return; const v=fmtPhone(t.value); if(v!==t.value){ t.value=v; t.dispatchEvent(new Event('input',{bubbles:true})); } },true);
const normPhone = v => { let d=digits(v); if(d.startsWith('82')&&d.length>=11&&d.length<=12) d='0'+d.slice(2); if(d.length===10&&d[0]==='1') d='0'+d; return d; };
const phonesOf = v => { const s=String(v??''), out=[]; s.split(/[\/,;|·]|또는|및|\n/).forEach(p=>{ const d=normPhone(p); if(d.length>=9&&!out.includes(d)) out.push(d); }); const a=normPhone(s); if(a.length>=9&&a.length<=11&&!out.includes(a)) out.push(a); return out; };
const prettyPhone = d => /^01\d{9}$/.test(d)?`${d.slice(0,3)}-${d.slice(3,7)}-${d.slice(7)}`:/^01\d{8}$/.test(d)?`${d.slice(0,3)}-${d.slice(3,6)}-${d.slice(6)}`:d;
const phoneBad = t => { const ps=phonesOf(t.phone); return ps.length!==1||!/^01\d{8,9}$/.test(ps[0])||digits(t.phone)!==ps[0]; };
const instOf = id => S.instructors.find(t=>t.id===id);
/* 학교·기관 화면: 배치 강사 이름 + 전화(누르면 전화 걸기) */
const telA = p => p?`<a class="mono" href="tel:${esc(String(p).replace(/[^0-9+]/g,''))}">${esc(p)}</a>`:'<span class="muted small">연락처 없음</span>';
const schInstLine = (id,lab) => `<span class="ib-p"><span class="ib-l">${lab}</span><b>${esc(instName(id))}</b>${telA((instOf(id)||{}).phone)}</span>`;
/* 휴강 공유 안내: 배치 강사 + 이 학급 운영 대학 담당자 */
/* 방학집중형 · 소외지역형 문의처: 호서대학교 센터 + 그 사업 운영 담당자(앵커늘봄 대학 대표번호를 쓰지 않음) */
/* 문자 · 메일에 들어가는 운영 담당자: 이름 + 직위 (예: 최수지 연구원) */
const opsWho = () => { const o=S.ops||{}; return [o.name,o.pos].filter(Boolean).join(' '); };
/* ===== 문자 · 메일 · 엑셀의 문의 줄은 한 모양으로: 「문의. 이름 직위 연락처」 (여러 곳이면 「 / 」로 이음) =====
   askMeP: 지금 운영 담당자(대학 계정은 그 계정) · askOrgP: 앵커늘봄 수업의 운영 대학 담당자 · askRowsP: 수업들의 담당자
   askFix: 문구 안 「문의 …」로 시작하는 줄(문의: / 문의 / 문의.)을 이 모양으로 바꿈. 「문의사항」 같은 말이나 「~주세요」로 끝나는 문장은 그대로 */
/* 문의처는 두 가지: 강사 · 기관 화면에 보이는 문의처 = 그 사업 대표 운영 담당자(S.ops, 기준정보 「운영 담당자」),
   관리자가 보내는 문자 · 메일의 문의 줄 = 보내는 사람(로그인한 관리자 계정의 이름 · 직위 · 내선번호). 내선번호가 없는 호서대 계정 · 총괄 로그인은 대표 담당자.
   대학 계정은 내선번호가 없어도 그 계정(다른 대학 대표번호가 나가지 않게) */
const sendMe = () => { const m=S.adminMe||{}; return m.name&&(S.adminOrg||m.phone)?m:null; };
const sendWho = () => { const p=askMeP(); return [p.name,p.pos].filter(Boolean).join(' '); };   /* 보내는 사람 이름 · 직위 (문자 · 메일 · 양식) */
const sendTel = () => askMeP().phone||'';
const askMeP = () => { const m=sendMe()||{}, o=S.ops||{}; return m.name?{name:m.name,pos:m.pos||'',phone:m.phone||''}:{name:o.name||'',pos:o.pos||'',phone:o.phone||((ORG_CONTACTS['호서대학교']||{}).phone)||''}; };
const askOrgP = g => { if(!g||g==='미지정'||/호서/.test(g)||S.adminOrg) return askMeP(); const a=(S.admins||[]).find(x=>x.org===g&&x.name)||orgPeople(g)[0]; const ph=(ORG_CONTACTS[g]||{}).phone||'';
  return a?{name:a.name,pos:a.pos||'',phone:a.phone||ph}:{name:`${orgShort(g)||g} 담당자`,pos:'',phone:ph}; };
const askRowsP = rows => { if(S.adminOrg||curBiz()!=='anchor') return [askMeP()]; const gs=[...new Set((rows||[]).map(r=>orgOfRow(r)||'호서대학교'))]; return (gs.length?gs:['호서대학교']).map(askOrgP); };
const askTxt = L => [...new Set((L&&L.length?L:[askMeP()]).map(p=>[p.name,p.pos,p.phone].filter(Boolean).join(' ').replace(/\s+/g,' ').trim()).filter(Boolean))].join(' / ');
const askLine = L => ('문의. '+askTxt(L)).trim();
const askFix = (t,L) => String(t==null?'':t).replace(/^[ \t]*문의(?![가-힣])[^\n]*$/gm,ln=>/(니다|세요|주십시오|바랍니다)[.!]?\s*$/.test(ln)?ln:askLine(L));
const bizAsk = () => askTxt();
const offShareTxt = r => { const o=orgOfRow(r), c=ORG_CONTACTS[o]; if(curBiz()!=='anchor') return `휴강이 생기면 달력에 표시해 주시고, <b>배치 강사와 운영 담당(${esc(bizAsk())})에게도 꼭 직접 연락해 알려 주세요.</b> 강사가 학교에 왔다가 돌아가는 일이 없도록 부탁드립니다.`; return `휴강이 생기면 달력에 표시해 주시고, <b>배치 강사${o?`와 운영 대학(${esc(orgShort(o))}${c?` ${esc(c.phone)}`:''})`:'와 운영 대학 담당자'}에게도 꼭 직접 연락해 알려 주세요.</b> 강사가 학교에 왔다가 돌아가는 일이 없도록 부탁드립니다.`; };
const CAREERS=['1년 미만','1~3년','3~5년','5년 이상'];
/* 명단 대조용: 이름 · 연락처만 읽음(연락처 없어도 됨) */
function parseNameList(buf){ const wb=XLSX.read(buf,{type:'array'}), ws=wb.Sheets[wb.SheetNames[0]], A=XLSX.utils.sheet_to_json(ws,{header:1,raw:false,defval:''});
  const hi=A.findIndex(r=>r.some(c=>/이름|성명|강사명/.test(String(c)))); if(hi<0) throw new Error('"이름" 머리글을 찾지 못했습니다.');
  const h=A[hi].map(c=>String(c).replace(/\s/g,'')), ci=h.findIndex(c=>/이름|성명|강사명/.test(c)), cp=h.findIndex(c=>/연락처|휴대폰|핸드폰|전화/.test(c)), seen=new Set(), out=[];
  A.slice(hi+1).forEach(r=>{ const name=String(r[ci]||'').replace(/[\u00a0\u200b-\u200d\ufeff]/g,' ').replace(/\s+/g,' ').trim(); if(!name||/^(이름|성명|합계|계)$/.test(name)) return; const ps=cp<0?[]:phonesOf(String(r[cp]??'')), phone=ps.length?prettyPhone(ps[0]):'';
    const k=normName(name)+'|'+digits(phone); if(seen.has(k)) return; seen.add(k); out.push({name,phone}); });
  if(!out.length) throw new Error('읽을 이름이 없습니다.'); return out; }
function parseInstDb(buf){
  const wb=XLSX.read(buf,{type:'array'}), ws=wb.Sheets[wb.SheetNames[0]], A=XLSX.utils.sheet_to_json(ws,{header:1,raw:false,defval:''});
  const hi=A.findIndex(r=>r.some(c=>/이름|성명/.test(String(c)))); if(hi<0) throw new Error('"이름" 머리글을 찾지 못했습니다. 양식을 다운로드해 확인해 주세요.');
  const h=A[hi].map(c=>String(c).replace(/\s/g,'')), col=re=>h.findIndex(c=>re.test(c));
  const C={name:col(/이름|성명/),phone:col(/연락처|휴대폰|핸드폰|전화/),email:col(/메일/),region:col(/지역/),field:col(/분야/),progs:col(/프로그램|담당|가능/),career:col(/경력/),note:col(/비고|특이/),role:col(/^구분$|강사구분|역할|직급/)};
  if(C.phone<0) throw new Error('"연락처" 머리글을 찾지 못했습니다.');
  const out=[], unknown=new Set(); let skipped=0; const toks=v=>String(v||'').split(/[,/·\n]/).map(x=>x.trim()).filter(Boolean);
  A.slice(hi+1).forEach(r=>{ const name=String(r[C.name]||'').replace(/[\u00a0\u200b-\u200d\ufeff]/g,' ').trim(), rawP=String(r[C.phone]??'').trim(), ps=phonesOf(rawP), phone=ps.length===1?prettyPhone(ps[0]):rawP; if(!name&&!phone) return; if(!name||digits(phone).length<9){ skipped++; return; }
    const fromField=C.field<0?[]:toks(r[C.field]).flatMap(x=>{ const fp=progsOfField(x); if(fp.length) return fp; const p=progOf(x); if(p) return [p]; if(!normField(x)) unknown.add(x); return []; });
    const fromProg=C.progs<0?[]:toks(r[C.progs]).map(x=>progOf(x)).filter(Boolean), fields=[...new Set((C.field<0?[]:toks(r[C.field]).map(normField)).filter(Boolean))];
    const progs=[...fromField,...fromProg].filter(p=>p.org===MY_ORG).map(p=>p.key);
    const cv=C.career<0?'':String(r[C.career]||'').trim(), senior=/^(예|y|yes|o|○|경력)$/i.test(cv)||(+cv>=3)||/(?:[3-9]|\d{2})\s*년/.test(cv)||/5년 이상|3~5년/.test(cv);
    const rv=C.role<0?'':String(r[C.role]||'').replace(/\s/g,''), role=/보조/.test(rv)?'asst':/주강사|^주$/.test(rv)?'main':'';
    out.push({role,name,phone,email:C.email<0?'':String(r[C.email]||'').trim(),region:C.region<0?'':String(r[C.region]||'').trim(),fields,progs:[...new Set(progs)],senior,note:C.note<0?'':String(r[C.note]||'').trim()}); });
  return {list:out,skipped,unknown:[...unknown]};
}
function reviewChecks(r){
  const cs=condState(r), n=classDays(r).length, c=S.contacts[r.school]||{};
  return [
    {ok:!!r.sc.at&&r.status!=='wait', t:'학교 확인 제출', d:r.sc.at?`${r.sc.at} 제출`:'제출 전', block:true},
    {ok:!r.reopen, t:'학교 수정 요청 없음', d:r.reopen?'학교에 수정 요청 중':'', block:true},
    {ok:!!(c.phone&&c.email), t:'학교 담당자 연락처 · 이메일', d:c.phone?`${c.name||'대표번호'} · ${cPhones(c)} · ${c.email||'이메일 없음'}`:'미입력', block:true},
    {ok:!cs.has||cs.ok, t:'운영 조건 충족 (학교 체크)', d:cs.has?(cs.unmet?'미충족':cs.unanswered?'답변 전':`${cs.list.length}개 충족`):'조건 없음', block:true},
    {ok:!cs.unverified, t:'운영 조건 재확인 (호서대)', d:cs.unverified?`${cs.unverified}개 재확인 필요 · 아래 운영 조건 칸에서 '재확인 완료' 체크`:cs.list.some(x=>x.c.verify)?'완료':'해당 없음', block:true},
    {ok:n>0&&r.ts!=null&&r.days.length>0, t:'운영 일정 (기간 · 요일 · 시간)', d:`${md(r.start)} ~ ${md(r.end)} · ${daysTxt(r.days)} ${hm(r.ts)}~${hm(r.te)} · 총 ${n}회`, block:true},
    {ok:!(r.total&&r.perDay*n!==r.total), t:'총차시 (교육청 신청과 비교)', d:r.total?`신청 ${r.total}차시 · 현재 ${n}회 × ${r.perDay}차시 = ${n*r.perDay}차시`:'', block:false},
    {ok:!(r.adminEdits||[]).some(a=>!a.seen), t:'협의 수정 내용 학교 확인', d:(r.adminEdits||[]).some(a=>!a.seen)?'학교 확인 전 (넘길 수는 있음)':'', block:false}
  ];
}
const toReview = r => ['confirmed','fixed'].includes(r.status)&&!(r.status==='fixed'&&r.reviewedAt);
const toOpen = r => r.status==='fixed'&&!r.inst&&gate(r);
/* 강사 화면 공개 단계: 공개할 학급 고르기(처음엔 모두 선택). 체크를 끈 학급(S.ui.opOff)은 공개하지 않고 다음에 다시 고를 수 있게 남김 */
const opOn = r => !(S.ui.opOff||{})[r.id];
function opPickHtml(rs){ const u=S.ui, L=rs.filter(r=>rgMatch(r,u.oprg)), n=rs.filter(opOn).length;
  return `<div class="panel stack"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><b>강사 화면에 공개할 학급</b>${fSel('foprg','지역',u.oprg||'',rgOpts(rs))}<span class="small" style="margin-left:auto">선택 <b>${n}</b> / ${rs.length}학급</span></div>
   <div class="row small" style="gap:10px"><button class="lnk" data-act="opsel" data-v="all">보이는 학급 모두 선택</button><button class="lnk" data-act="opsel" data-v="none">보이는 학급 선택 해제</button></div>
   <div class="tw" style="max-height:440px;overflow:auto"><table class="noenh"><thead><tr><th style="width:30px"></th><th>운영 대학</th><th>지역1</th><th>지역2</th><th>학교 · 학급</th><th>프로그램</th><th>기간</th><th>요일 · 시간</th></tr></thead><tbody>${L.map(r=>{ const on=opOn(r); return `<tr class="${on?'':'muted'}"><td><input type="checkbox" data-act="opone" data-id="${r.id}" ${on?'checked':''} aria-label="${esc(r.school)} ${esc(clsName(r))} 공개"></td><td class="nowrap">${tOrgTag(r)}</td>${rgCells(r)}<td>${esc(r.school)}<div class="small muted">${esc(clsName(r))}${on?'':' · <span class="lv-warn">보류</span>'}${r.bundle?` · <span class="chip bun">묶음 ${esc(r.bundle.name||'')}</span>`:''}</div></td><td>${esc(prog(r.prog).name)}</td><td class="mono nowrap">${md(r.start)} ~ ${md(r.end)}</td><td class="nowrap">${daysTxt(r.days)} <span class="mono muted">${hm(r.ts)}~${hm(r.te)}</span></td></tr>`; }).join('')||'<tr><td colspan="8" class="muted">이 지역에는 공개할 학급이 없습니다.</td></tr>'}</tbody></table></div></div>`; }
const reviewOk = r => ['confirmed','proposed','change','fixed'].includes(r.status) && reviewChecks(r).every(x=>x.ok||!x.block);
function reviewPanel(r){
  if(!['confirmed','proposed','change','fixed'].includes(r.status)||!r.sc.at) return '';
  if(r.status==='fixed'&&r.reviewedAt) return `<div class="edbox stack review" style="gap:8px"><div><h3>검토 완료 · 강사 화면 공개 전</h3><div class="small muted" style="margin-top:2px">${esc(r.reviewedAt)} 검토를 마쳤습니다. 강사 화면에는 아직 보이지 않습니다. 공개하면 선발 강사 화면에 모집 카드가 올라갑니다.</div></div><div class="row"><button class="btn pri" data-act="recone" data-id="${r.id}" ${gate(r)&&!r.inst?'':'disabled'}>이 학급 강사 화면에 공개</button></div></div>`;
  const ch=reviewChecks(r), ok=reviewOk(r);
  return `<div class="edbox stack review" style="gap:10px">
   <div><h3>검토</h3></div>
   <ul class="rv">${ch.map(x=>`<li class="${x.ok?'ok':x.block?'bad':'warn'}"><span class="rv-i">${x.ok?'✓':x.block?'✕':'△'}</span><div><b>${esc(x.t)}</b>${x.d?`<div class="small muted">${esc(x.d)}</div>`:''}</div></li>`).join('')}</ul>
   <div class="rvflow small"><b>학교 입력 → 강사 모집 카드</b><div>학급·프로그램·확정 인원 → 카드 제목 · 학교가 확인한 기간·요일·시간 → 운영 기간 · 달력(휴강 제외) → 수업 횟수와 수업일 · 신청서 비고 + 학교 요청사항 + 운영 조건 답변 → 수업 신청 참고사항</div></div>
   <details ${ok?'open':''}><summary class="small">강사 화면에 보일 모집 수업 미리보기</summary><div class="stack" style="margin-top:8px;gap:8px" inert><div class="jl2">${tRow(tJob(r,{id:'_preview'}),null)}</div>${notesHtml(r)}</div></details>
   <div class="row"><button class="btn pri" data-act="review-ok" data-id="${r.id}" ${ok?'':'disabled'}>검토 완료 (운영 확정)</button>
    ${ok?'':'<span class="small lv-crit">✕ 표시 항목을 먼저 해결해 주세요</span>'}
</div>
  </div>`;
}
const overCap = () => S.programs.filter(p=>p.org===MY_ORG&&p.cap).map(p=>({p,n:S.rows.filter(r=>r.prog===p.key&&r.status!=='cancel').length})).filter(x=>x.n>x.p.cap);
const gate = r => (r.ext||condState(r).gate) && !['wait','blocked','cancel'].includes(r.status);
function gateReason(r){
  if(r.status==='wait') return '학교 확인 전입니다';
  if(r.status==='cancel') return '운영 취소된 학급입니다';
  const cs=condState(r);
  if(cs.unmet) return '운영 조건 미충족: '+cs.list.filter(x=>x.met===false&&x.c.required).map(x=>x.c.text+(x.auto&&!x.auto.ok?` (${x.auto.why})`:'')).join(', ');
  if(cs.unanswered) return '학교가 운영 조건에 답하지 않았습니다';
  if(cs.unverified) return '운영기관 재확인 전: '+cs.list.filter(x=>x.met&&x.c.verify&&!x.ver).map(x=>x.c.text).join(', ');
  return '';
}

function conflictsFor(instId,row,asAsst){
  const days=new Set(asAsst?aDaysOf(row):classDays(row)), out=[]; if(row.ts==null) return out;
  for(const x of S.rows.concat(S.extBusy||[])){
    if(x===row||sameBun(x,row)||sameCls(x,row)||(x.inst!==instId&&x.asst!==instId)||x.ts==null||x.status==='cancel') continue;
    const ov=daysOfFor(x,instId).filter(d=>days.has(d)); if(!ov.length) continue;
    const buf=x.school===row.school?0:30, hard=x.ts<row.te&&row.ts<x.te, travel=!hard&&(x.ts<row.te+buf&&row.ts<x.te+buf);
    if(hard||travel) out.push({x,days:ov,hard,travel});
  }
  return out;
}
/* 학교밖 공통 운영 조건: 모두 충족해야 제출, 못 맞추면 그 수업은 운영 취소로 제출 */
const OUT_RULES_DEF={on:true,dows:[1,2,3,4,5],minMin:80,maxMin:120,perWeek:1,maxSes:10,items:['강사용 PC','수업용 모니터(또는 TV)'],note:''};
/* 학교밖 운영 조건: 기본값 + 기관별 예외(S.outRules.orgs[기관명], 빈 칸은 기본값을 따름) */
const OR_KEYS=['on','dows','minMin','maxMin','perWeek','maxSes','items'];
const DOW_ORDER=[1,2,3,4,5,6,0];
const dowSort = a => DOW_ORDER.filter(d=>(a||[]).includes(d));
const dowsTxt = a => { const x=dowSort(a); return x.join()==='1,2,3,4,5'?'평일':x.map(d=>DOWS[d]).join('·'); };
const dowChecks = (pre,sel) => DOW_ORDER.map(d=>`<label class="row small" style="gap:3px"><input type="checkbox" id="${pre}${d}" ${(sel||[]).includes(d)?'checked':''}> ${DOWS[d]}</label>`).join('');
const dowRead = pre => DOW_ORDER.filter(d=>{ const e=document.getElementById(pre+d); return e&&e.checked; });
/* 운영 조건 적용 대상: 앵커늘봄은 학교밖만, 그 외 사업(방학집중형 등)은 모든 학급. 그 외 사업은 처음에 꺼져 있음 */
const ruleRow = r => isOut(r) || ((r&&r.biz)||curBiz())!=='anchor';
const ruleTit = () => curBiz()==='anchor'?'학교밖 운영 필수 조건':'운영 필수 조건';
const outRules=x=>{ const B={...OUT_RULES_DEF,on:curBiz()==='anchor',...((typeof S!=='undefined'&&S&&S.outRules)||{})}, nm=typeof x==='string'?x:(x&&x.school), o=nm&&B.orgs&&B.orgs[nm]; delete B.orgs;
  if(o) OR_KEYS.forEach(k=>{ if(o[k]!=null&&o[k]!=='') B[k]=o[k]; }); if(o) B.custom=true; return B; };
const outOrgs=()=>((typeof S!=='undefined'&&S&&S.outRules&&S.outRules.orgs)||{});
function outRuleList(r){ const R=outRules(r); if(!R.on||!ruleRow(r)) return [];
  const L=[], span=(r.ts!=null&&r.te!=null)?r.te-r.ts:null, nd=(r.days||[]).length, A=(r.sc&&r.sc.orc)||{};
  if(+R.minMin||+R.maxMin) L.push({k:'time',auto:true,t:`하루 운영 시간 ${+R.minMin?R.minMin+'분 이상':''}${+R.minMin&&+R.maxMin?' ~ ':''}${+R.maxMin?R.maxMin+'분 이내':''} (2차시 이상)`,ok:span==null?null:(!+R.minMin||span>=+R.minMin)&&(!+R.maxMin||span<=+R.maxMin),now:span==null?'시간 없음':`지금 ${hm(r.ts)}~${hm(r.te)} · ${span}분`,fix:'시작·종료 시간을 고쳐 주세요'});
  { const ok=dowSort(R.dows||[1,2,3,4,5]), off=(r.days||[]).filter(d=>!ok.includes(d)); if(ok.join()!=='1,2,3,4,5'||off.length) L.push({k:'dow',auto:true,t:`운영 가능 요일: ${dowsTxt(ok)}`,ok:!off.length,now:off.length?`지금 ${daysTxt(off)} 포함`:'',fix:`${dowsTxt(ok)} 중에서 골라 주세요`}); }
  if(+R.perWeek) L.push({k:'week',auto:true,t:`주 ${R.perWeek}회만 운영 (요일 ${R.perWeek}개)`,ok:nd===+R.perWeek,now:`지금 주 ${nd}회${nd?' ('+daysTxt(r.days)+')':''}`,fix:`운영 요일을 ${R.perWeek}개만 골라 주세요`});
  if(+R.maxSes){ const n=classDays(r).length, pd=+r.perDay||1, tot=n*pd; L.push({k:'ses',auto:true,t:`총 운영 차시 ${R.maxSes}차시 이내`,ok:n?tot<=+R.maxSes:null,now:`지금 수업일 ${n}일 × 하루 ${pd}차시 = ${tot}차시`,fix:'종료일을 앞당기거나 아래 달력에서 수업하지 않을 날을 눌러 빼 주세요'}); }
  (R.items||[]).filter(t=>String(t).trim()).forEach(t=>{ const a=A[t]; L.push({k:t,t:`${t} 준비`,ok:a==='yes'?true:a==='no'?false:null}); });
  return L; }
const outCx = r => !!(r.sc&&r.sc.outCancel);
/* 학교밖: 주 1회 조건이면 요일을 하나만(라디오) 고름 */
const outOne = r => { if(!ruleRow(r)) return false; const R=outRules(r); return !!R.on&&+R.perWeek===1; };
function formSubmitErr(){ const rs=S.rows.filter(x=>x.school===S.ui.school&&(x.status==='wait'||x.reopen)); if(!rs.length) return ''; const FC=fcSch();
  for(const r of rs){ const sc=r.sc||{}, FF=FC.fields;
    if(FF.room.on&&FF.room.req&&!String(sc.room||'').trim()) return `${clsName(r)}: ${FF.room.l}을(를) 입력해 주세요`;
    if(FF.count.on&&FF.count.req&&(sc.count===''||sc.count==null)) return `${clsName(r)}: ${FF.count.l}을(를) 입력해 주세요`;
    if(FF.count.on&&+sc.count>CAP25&&!String(sc.countWhy||'').trim()) return `${clsName(r)}: ${FF.count.l}이 25명을 넘으면 사유를 적어 주세요`;
    if(FF.multi.on&&FF.multi.req&&(sc.multi===''||sc.multi==null)) return `${clsName(r)}: ${FF.multi.l}을(를) 입력해 주세요`;
    if(FF.label.on&&FF.label.req&&!String(r.label||'').trim()) return `${clsName(r)}: ${FF.label.l}을(를) 입력해 주세요`;
    if(FF.reqEtc.on&&FF.reqEtc.req&&!String(sc.reqEtc||'').trim()) return `${clsName(r)}: ${FF.reqEtc.l}을(를) 입력해 주세요`;
    if(FF.changeReq.on&&FF.changeReq.req&&!String(sc.changeReq||'').trim()) return `${clsName(r)}: ${FF.changeReq.l}을(를) 입력해 주세요`;
    for(const c of FC.custom){ const v=(sc.cx||{})[c.id]; if(c.req&&(v==null||String(v).trim()==='')) return `${clsName(r)}: ${c.l}을(를) 입력해 주세요`; } }
  { const c=contactOf(S.ui.school)||{}, md=String(c.mobile||'').replace(/\D/g,''); if(c.consent==='yes'&&(md.length<10||md.length>11)) return md?'담당자 휴대폰번호를 확인해 주세요':'담당자 정보에 휴대폰번호를 입력해 주세요'; }
  if(FC.texts.agree&&!(contactOf(S.ui.school)||{}).orAgree) return '제출 칸의 확인 문항을 체크해 주세요';
  return ''; }
function outSubmitErr(){ const fe=formSubmitErr(); if(fe) return fe; const rs=S.rows.filter(x=>x.school===S.ui.school&&isOut(x)&&(x.status==='wait'||x.reopen)); if(!rs.length) return ''; if(!addrOk(contactOf(S.ui.school)||{})) return '기관 주소(시·도, 시·군·구, 나머지 주소)를 입력해 주세요'; return ''; if(!outRules().on) return '';
  const ob=rs.filter(x=>!outCx(x)&&outBad(x)); if(ob.length) return `${ob.map(clsName).join(', ')}: 운영 조건을 모두 충족해야 제출할 수 있습니다. 맞출 수 없으면 「운영 취소」로 정해 주세요`;
  if(!contactOf(S.ui.school).orAgree) return '제출 칸의 「운영 조건을 모두 확인했습니다」를 체크해 주세요'; return ''; }
const outBad = r => ruleRow(r)&&(outRuleList(r).some(x=>x.ok!==true)||(condState(r).list.length&&!condState(r).ok));
function issues(r){
  if(r.status==='cancel') return [];
  const out=[...r.fix];
  if(r.srcGone) out.push({lv:'crit',t:'새 목록에서 빠짐 · 운영 여부 확인'});
  if(r.srcChg) out.push({lv:'warn',t:`원본 변경: ${(r.srcChg.fields||[]).join(', ')}`});
  if(!r.days.length) out.push({lv:'warn',t:'요일을 읽지 못함'});
  if(ruleRow(r)&&outRules(r).on){ outRuleList(r).filter(x=>x.auto&&x.ok===false).forEach(x=>out.push({lv:'crit',t:`${isOut(r)?'학교밖 ':''}조건 미충족: ${x.t} (${x.now})`})); if(outCx(r)&&r.status!=='cancel') out.push({lv:'crit',t:'기관이 운영 취소 요청'}); }
  if(r.ts==null) out.push({lv:'warn',t:'시간을 읽지 못함'});
  const n=classDays(r).length;
  if(!n) out.push({lv:'warn',t:'수업일 0일 (기간·요일 확인)'});
  else if(r.total && r.perDay*n!==r.total) out.push({lv:'warn',t:`총차시 불일치: 원본 ${r.total}차시, 계산 ${n}일×${r.perDay}차시=${n*r.perDay}`});
  if(n>20) out.push({lv:'warn',t:`수업일 ${n}일 (양식은 20일까지)`});
  const cs=condState(r);
  if(cs.has){
    if(cs.unmet) out.push({lv:'crit',t:'운영 조건 미충족: '+cs.list.filter(x=>x.met===false&&x.c.required).map(x=>x.c.text+(x.auto&&!x.auto.ok?` (${x.auto.why})`:'')).join(', ')});
    else if(cs.unanswered) out.push({lv:'warn',t:`운영 조건 학교 체크 전 (${cs.unanswered}개)`});
    else if(cs.unverified) out.push({lv:'warn',t:'운영 조건 재확인 필요'});
    if(cs.soft) out.push({lv:'info',t:'선택 조건 일부 미충족 (운영 가능)'});
  }
  if(r.reopen) out.push({lv:'warn',t:'학교에 수정 요청 중 (다시 제출 대기)'});
  if((r.adminEdits||[]).some(a=>!a.seen)) out.push({lv:'info',t:'호서대 수정 내용 학교 확인 전'});
  const ol=(r.offLog||[]).filter(x=>r.sc.off.includes(x.d)); if(ol.length) out.push({lv:ol.some(x=>!x.aSeen)?'crit':'info',t:`학교 휴강 알림: ${ol.map(x=>md(x.d)+(x.tSeen?' 강사 확인':'')).join(', ')}${ol.some(x=>!x.aSeen)?' · 처리 전':''}`});
  if(r.inst){ const c=conflictsFor(r.inst,r); if(c.some(x=>x.hard)) out.push({lv:'crit',t:'강사 일정 겹침: '+c.filter(x=>x.hard).map(x=>`${shortSch(x.x.school)} ${x.x.ext2?(x.x.room||''):clsName(x.x)}${x.x.bizName?' ('+x.x.bizName+')':''}`).join(', ')}); else if(c.length) out.push({lv:'warn',t:'강사 이동시간 30분 미만'}); }
  return out;
}
const worst = list => list.some(i=>i.lv==='crit')?'crit':list.some(i=>i.lv==='warn')?'warn':list.length?'info':'';

