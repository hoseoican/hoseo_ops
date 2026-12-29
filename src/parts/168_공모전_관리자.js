/* ───────── 공모전 관리 · 운영 화면 (11.510, 11.502 우수사례 공모에서 넓힘) ─────────
   관리 메뉴 「강사 관리 › 공모전 관리」(호서대 계정만).
   처음: 공모 카드 목록(진행 중 · 준비 중 · 마감) · 새 공모 만들기 · 복사해 새 공모.
   공모를 열면: 위 「설정」(탭 8개, 168_공모전_설정) / 진행 단계 5칸(접수 · 제출 확인 → 서면 심사 → 집계 · 선정 → 결과 안내 → 가산 기록).
   서버: adminCtList · adminCtLoad · adminCtImg · adminCtFile · adminCtAct · adminCtTestDel · adminCtCopy · adminCtDel.
   자료: CT_L(목록), BP_A(연 공모: {cfg=c, c, win, list}), BP_IMG(제출별 사진) */
let CT_L = null, BP_A = null;
const BP_IMG = new Map();
const BP_CHIP = {'창의과학':['#f1ebfb','#5b34a0'],'문화예술':['#fbeaf1','#a3285e'],'체육':['#e8f4e6','#22661f'],'교과교육(인문사회 포함)':['#eaedfa','#2f4296'],'기후환경':['#e8f4e6','#22661f'],'학교적응·정서':['#fdf0e1','#8a4a06']};
const bpFShort = f => String(f||'').replace(/\(.*\)$/,'');
const bpFChip = f => { if(!f) return '<span class="muted">-</span>'; const c=BP_CHIP[f]||['#f1eceb','#4d4444']; return `<span class="ba-fd" style="background:${c[0]};color:${c[1]}">${esc(bpFShort(f))}</span>`; };
const bpAt = v => { const m=String(v||'').match(/^\d{4}-(\d{2})-(\d{2})\s+(\d{2}:\d{2})/); return m?`${+m[1]}/${+m[2]} ${m[3]}`:''; };
const CT_OUT = {none:'결과물 없음',sheet:'요약표',poster:'우수사례 포스터'};
const ctCid = () => S.ui.ctOpen||'';
const ctC = () => BP_A&&BP_A.c||null;
const ctHasField = () => (ctC().form||[]).some(f=>f.type==='field');
/* 11.516 공모 목록: 관리자 화면이 뜬 뒤 미리 받아 두고(ctPrefetch), 메뉴를 열면 받아 둔 목록을 바로 보여 주면서 뒤에서 새로 받음 */
let CT_L_AT = 0;
function ctAList(quiet){ const U=S.ui; if(U.ctLLoading) return Promise.resolve(); U.ctLLoading=true; if(!quiet) U.ctLErr='';
  return run('adminCtList',ADMIN_KEY).then(d=>{ CT_L=d.list||[]; CT_L_AT=Date.now(); U.ctLLoading=false; try{ localStorage.setItem('anc_ctl',JSON.stringify(CT_L)); }catch(e){} if(S.ui.view==='bp') bgRender(); ctPreOpen(); }).catch(e=>{ U.ctLLoading=false; if(!quiet){ U.ctLErr=errMsg(e); render(); } }); }
function ctPrefetch(){ if(!S||S.adminOrg||!ADMIN_KEY) return; if(!CT_L){ try{ const L=JSON.parse(localStorage.getItem('anc_ctl')||'null'); if(Array.isArray(L)) CT_L=L; }catch(e){} } ctAList(true); }
/* 11.519 공모 열기: 받은 자료를 공모별로 들고 있다가(BP_PRE) 다시 열면 바로 보여 주고 뒤에서 새로 받음. 목록을 받으면 진행 중 · 최근 공모 2개를 미리 받아 둠 */
const BP_PRE = {};
function ctPreOpen(){ (CT_L||[]).filter(c=>c.on).concat(CT_L||[]).filter((c,i,a)=>a.indexOf(c)===i).slice(0,2).forEach(c=>{ if(BP_PRE[c.id]) return; BP_PRE[c.id]={at:0}; run('adminCtLoad',ADMIN_KEY,c.id).then(d=>{ BP_PRE[c.id]={d,at:Date.now()}; }).catch(()=>{ delete BP_PRE[c.id]; }); }); }
const ctUse = d => { BP_A={cfg:d.c, c:d.c, win:d.win, list:d.list||[]}; if(d&&d.c) BP_PRE[d.c.id]={d,at:Date.now()}; };
function bpALoad(){ const U=S.ui, cid=ctCid(), pre=BP_PRE[cid]; if(pre&&pre.d&&!BP_A){ ctUse(pre.d); if(Date.now()-pre.at<15000) return Promise.resolve(); U.bpALoading=true; run('adminCtLoad',ADMIN_KEY,cid).then(d=>{ U.bpALoading=false; if(ctCid()===cid&&!U.ctSet){ ctUse(d); bgRender(); } }).catch(()=>{ U.bpALoading=false; }); return Promise.resolve(); } U.bpALoading=true; U.bpAErr='';
  return run('adminCtLoad',ADMIN_KEY,cid).then(d=>{ if(ctCid()!==cid) return; ctUse(d); U.bpALoading=false; render(); }).catch(e=>{ U.bpALoading=false; U.bpAErr=errMsg(e); render(); }); }
function bpAImg(id){ if(BP_IMG.has(id)) return; BP_IMG.set(id,null);
  run('adminCtImg',ADMIN_KEY,ctCid(),id).then(d=>{ BP_IMG.set(id,d||{}); if(S.ui.bpSel===id) bgRender(); }).catch(e=>{ BP_IMG.delete(id); toast('사진을 불러오지 못했습니다: '+errMsg(e)); }); }
const ctTitle = o => ctTitleOf(ctC(),o.d);
function bpAShown(){ const U=S.ui, q=String(U.bpQ||'').trim().replace(/\s+/g,''), st=U.bpSt||'all', fd=U.bpFd||'';
  return (BP_A.list||[]).filter(o=>(st==='all'||(st==='test'?o.test:o.st===st&&!o.test))&&(!fd||o.field===fd)&&(!q||[o.no,o.name,o.cls,ctTitle(o)].join(' ').replace(/\s+/g,'').includes(q)))
    .sort((a,b)=>(a.st==='draft')-(b.st==='draft')||String(a.no||'zz').localeCompare(String(b.no||'zz'))||String(b.at||'').localeCompare(String(a.at||''))); }
/* 단톡방 공지 문구(11.508 → 11.510 공모마다 설정의 「공지 · 안내 문구」를 씀): {공모명}{연도}{접수 시작}{접수 마감}{강사 포털 주소}{문의처} */
const bpPortal = () => S.webAppUrl?S.webAppUrl+'?r=teacher':'';
function ctFillTx(tpl,x){ const c=ctC(), d=v=>v?`${bpDt(v).replace(/ \d{2}:\d{2}$/,'')}${bpYoil(v)}${String(v).length>10?' '+String(v).slice(11):''}`:'';
  const V={'공모명':c.name,'연도':c.year,'접수 시작':d(c.open),'접수 마감':d(c.due),'강사 포털 주소':bpPortal(),'문의처':ctAskTxt(c),...(x||{})};
  return String(tpl||'').replace(/\{([^{}]+)\}/g,(m,k)=>V[k]!=null?V[k]:m).replace(/\n{3,}/g,'\n\n'); }
const bpNoticeTxt = k => ctFillTx(ctTx(ctC(),k));
function bpNoticeBox(){ if(!S.ui.bpNtc) return ''; const T=ctC().texts||{}, card=(k,l)=>`<div class="bp-ntc"><label for="bpntc-${k}"><b>${l}</b></label><textarea id="bpntc-${k}" rows="13" spellcheck="false">${esc(bpNoticeTxt(k))}</textarea><div class="bf-row"><button type="button" class="btn pri" data-act="bpntccopy" data-v="${k}">복사</button><button type="button" class="btn ghost" data-act="bpntcreset" data-v="${k}">처음 문구로</button></div></div>`;
  const cards=[T.open?card('open','접수 안내'):'',T.due?card('due','마감 안내'):''].join('');
  return `<section class="ba-card" aria-labelledby="bp-ntch"><div class="ba-hd"><div><h2 id="bp-ntch">단톡방 공지 문구</h2><p>공모 일정 · 강사 포털 주소 · 문의처로 채워집니다. 여기서 고친 내용은 저장되지 않습니다. 처음 문구는 「설정 › 공지 · 안내 문구」에서 바꿉니다.</p></div><button type="button" class="btn sm" data-act="bpntc">닫기</button></div>${cards?`<div class="bp-ntcs">${cards}</div>`:'<div class="bp-empty">「설정 › 공지 · 안내 문구」에서 접수 안내 · 마감 안내 문구를 먼저 적어 주시기 바랍니다.</div>'}</section>`; }
function bpDrawer(o){ if(!o) return ''; const U=S.ui, c=ctC(), im=BP_IMG.get(o.id), miss=o.miss||[], busy=U.bpActBusy, F=U.bpFix&&U.bpFix.id===o.id?U.bpFix:null, d=o.d||{};
  const sp=l=>`<span class="spin" aria-hidden="true"></span> ${l}`, hasImg=(c.form||[]).some(f=>f.type==='photo');
  const act=o.st==='draft'?'<p class="small muted bp-drn">강사가 아직 제출하지 않았습니다.</p>'
    :F?`<div class="bp-fixf"><label for="bp-fixwhy"><b>보완 요청 사유</b> <span class="small muted">강사 포털에 그대로 보입니다</span></label><textarea id="bp-fixwhy" rows="3" maxlength="200" placeholder="예: 사진 2에 학생 얼굴이 보입니다. 모자이크 처리해 다시 올려 주시기 바랍니다…">${esc(F.why||'')}</textarea>
       <div class="bf-row"><button type="button" class="btn pri" data-act="bpfixgo" data-v="${esc(o.id)}" ${busy?'disabled':''}>${busy==='fix'?sp('보내는 중…'):'보완 요청 보내기'}</button><button type="button" class="btn" data-act="bpfixx" ${busy?'disabled':''}>취소</button></div></div>`
    :`<div class="ba-act">${o.st==='sub'?`<button type="button" class="btn pri" data-act="bpok" data-v="${esc(o.id)}" ${busy||miss.length||c.fixed?'disabled':''}>${busy==='ok'?sp('처리 중…'):'제출 확인'}</button>`:''}
       ${(o.st==='sub'||o.st==='ok')&&!c.fixed?`<button type="button" class="btn" data-act="bpfix" data-v="${esc(o.id)}" ${busy?'disabled':''}>보완 요청</button>`:''}
       ${o.st==='ok'&&!c.fixed?`<button type="button" class="btn ghost" data-act="bpback" data-v="${esc(o.id)}" ${busy?'disabled':''}>${busy==='back'?sp('처리 중…'):'제출 확인 취소'}</button>`:''}
       ${c.out!=='none'?`<button type="button" class="btn" data-act="bpapdf" data-v="${esc(o.id)}" ${U.bpPdf||(hasImg&&!im)?'disabled':''}>${U.bpPdf?sp('PDF 만드는 중…'):'PDF 다운로드'}</button>`:''}<button type="button" class="btn" data-act="bpbig" data-v="${esc(o.id)}" ${hasImg&&!im?'disabled':''}>크게 보기</button></div>`;
  const files=(c.form||[]).filter(f=>f.type==='file').map(f=>{ const v=d[f.id]||{}; return (v.f||[]).map((x,i)=>x?`<button type="button" class="btn sm" data-act="ctaf" data-v="${esc(o.id)}" data-f="${esc(x)}">${esc((v.nm||[])[i]||f.label+' '+(i+1))}</button>`:'').join(''); }).join('');
  const pv=c.out==='poster'?`<div class="bp-pvw" aria-hidden="true">${bpPoster(ctPosterD(c,d,o.name,o.field),ctPosterImg(im||{},c),false)}</div>`:`<div class="ct-shw">${ctSheetHtml(c,o,im||{})}</div>`;
  return `<aside class="ba-dr" aria-labelledby="bp-drh"><div class="ba-drh"><h2 id="bp-drh">${esc(o.no||'접수번호 없음')} · ${esc(o.name)}</h2><button type="button" class="btn sm" data-act="bpselx">닫기</button></div>
   <div class="sub">${[o.cls?esc(o.cls):'',o.field?esc(bpFShort(o.field)):'',o.subAt?`제출 ${bpAt(o.subAt)}`:''].filter(Boolean).join(' · ')}</div>
   ${o.st==='fix'?`<div class="bp-why"><b>보완 요청</b> ${esc(o.why||'')}<span class="small muted"> · ${bpAt(o.fixAt)}</span></div>`:''}
   <div class="ba-pv">${pv}${hasImg&&!im?'<div class="bp-pvl"><span class="spin" aria-hidden="true"></span> 사진 불러오는 중…</div>':''}</div>
   ${files?`<div class="ct-dfl"><b class="small">올린 파일</b><div class="bf-row">${files}</div></div>`:''}
   <ul class="ba-ck" aria-label="제출 요건">${miss.length?miss.map(x=>`<li><b class="n">부족</b>${esc(x)}</li>`).join(''):'<li><b class="y">충족</b>필수 항목 모두 작성</li>'}</ul>${act}</aside>`; }
/* ── 공모 목록 ── */
const ctN = v => (+v||0).toLocaleString('ko-KR');
function ctListView(){ const U=S.ui, L=CT_L||[], k=U.ctLk||'', st=c=>c.fixed&&c.fixed.notice?'done':c.on&&['open','fix','before'].includes(c.win)?'run':c.on?'done':'prep';
  const ST={run:'진행 중',prep:'준비 중',done:'마감'}, sh=L.filter(c=>!k||st(c)===k);
  const lab=c=>{ const s=st(c); if(s==='run') return c.win==='open'?`접수 중${c.due?' · 마감 '+bpDt(c.due):''}`:c.win==='before'?`접수 전 · ${bpDt(c.open)}부터`:'보완 접수 중'; if(s==='done') return c.fixed&&c.fixed.notice?'결과 안내 완료':c.fixed?'선정 확정':'접수 마감'; return '준비 중 · 접수 꺼짐'; };
  const card=c=>{ const s=st(c), n=c.cnt||{}; return `<article class="cm-c${s==='run'?' on':''}"><span class="ty">${esc(CT_OUT[c.out]||'')}</span><h2 class="cm-h">${esc(c.name)}</h2><span class="cm-st ${s}">${lab(c)}</span>
    <div class="cm-meta">${s==='prep'&&!n.all?`<div><b>${c.nForm}</b><span>제출 항목</span></div><div><b>${c.nJudge}</b><span>심사 항목</span></div><div><b>-</b><span>제출</span></div>`:`<div><b>${ctN(n.all-n.draft)}</b><span>제출</span></div><div><b>${ctN(n.draft)}</b><span>작성 중</span></div><div><b>${ctN(c.fixed?n.sel:n.ok)}</b><span>${c.fixed?'선정':'제출 확인'}</span></div>`}</div>
    <div class="d">${c.open?`접수 ${bpDt(c.open)} ~ ${bpDt(c.due)}`:'일정 미정'}${c.jFrom?` · 심사 ${bpDt(c.jFrom)} ~ ${bpDt(c.jTo)}`:''}${c.notice?` · 결과 안내 ${bpDt(c.notice)}`:''}</div>
    <div class="bf-row"><button class="btn sm pri" type="button" data-act="ctaopen" data-v="${esc(c.id)}">열기<span class="sr-only"> ${esc(c.name)}</span></button><button class="btn sm" type="button" data-act="ctacopy" data-v="${esc(c.id)}" ${U.ctBusy?'disabled':''}>복사해 새 공모<span class="sr-only"> ${esc(c.name)}</span></button>${(c.cnt||{}).all?'':`<button class="btn sm ghost dz cm-del" type="button" data-act="ctadel" data-v="${esc(c.id)}" ${U.ctBusy?'disabled':''}>${U.ctBusy==='del:'+c.id?'<span class="spin" aria-hidden="true"></span> 지우는 중…':'지우기…'}<span class="sr-only"> ${esc(c.name)}</span></button>`}</div></article>`; };
  const chip=(x,l)=>`<button type="button" data-act="ctlk" data-v="${x}" aria-pressed="${k===x}">${l} ${x?L.filter(c=>st(c)===x).length:L.length}</button>`;
  return `<div class="stack ba"><div class="ba-top"><div><h1>공모전 관리</h1><p>강사 대상 공모를 만들고 접수 · 심사 · 선정 · 결과 안내까지 관리합니다.</p></div><div class="bf-row"><button class="btn pri" type="button" data-act="ctanew" ${U.ctBusy?'disabled':''}>${U.ctBusy==='new'?'<span class="spin" aria-hidden="true"></span> 만드는 중…':'새 공모 만들기'}</button><button class="btn" type="button" data-act="ctalist" ${U.ctLLoading?'disabled':''}>새로 고침</button></div></div>
   ${U.ctLErr?`<div class="notice bad">${esc(U.ctLErr)}</div>`:''}
   <div class="ba-fl ct-lf"><div class="chips" role="group" aria-label="걸러 보기">${chip('','전체')}${chip('run','진행 중')}${chip('prep','준비 중')}${chip('done','마감')}</div></div>
   <div class="cm-list">${sh.map(card).join('')}<button class="cm-c cm-new" type="button" data-act="ctanew" ${U.ctBusy?'disabled':''}><b>새 공모 만들기</b><span>빈 양식에서 시작합니다. 지난 공모와 비슷하면 그 카드의 「복사해 새 공모」를 쓰시기 바랍니다.</span></button></div></div>`; }
function viewBp(){ const U=S.ui;
  if(S.adminOrg) return '<div class="stack"><div class="notice">공모전은 호서대 운영 담당자가 관리합니다.</div></div>';
  if(ctCid()){ const id=ctCid(), nm=(BP_A&&BP_A.c.id===id&&BP_A.c.name)||((CT_L||[]).find(c=>c.id===id)||{}).name||'공모'; locNote(id,nm);
    if(U.ctSet){ const t=CT_TABS.some(x=>x[0]===U.ctTab)?U.ctTab:'base'; locNote('set','설정'); locNote(t,(CT_TABS.find(x=>x[0]===t)||[])[1]); }
    else { const t=['jd','sel','nt'].includes(U.bpStg)?U.bpStg:'in'; locNote(t,{in:'접수 · 제출 확인',jd:'서면 심사',sel:'집계 · 선정',nt:'결과 안내'}[t]); } }
  if(!ctCid()){ if(!U.ctLLoading&&!U.ctLErr&&(!CT_L||Date.now()-CT_L_AT>60000)) setTimeout(()=>ctAList(!!CT_L),0);
    if(!CT_L) return `<div class="stack ba"><div class="ba-top"><div><h1>공모전 관리</h1></div></div>${U.ctLErr?`<div class="notice bad">${esc(U.ctLErr)} <button class="btn sm" data-act="ctalist">다시 불러오기</button></div>`:'<div class="notice"><span class="spin" aria-hidden="true"></span> 불러오는 중…</div>'}</div>`;
    return ctListView(); }
  if(BP_A&&BP_A.c.id!==ctCid()) BP_A=null;
  if(!BP_A&&BP_PRE[ctCid()]&&BP_PRE[ctCid()].d) bpALoad();
  if(!BP_A){ if(!U.bpALoading&&!U.bpAErr) setTimeout(bpALoad,0);
    return `<div class="stack ba"><div class="ba-top"><div><h1>공모전 관리</h1></div><button type="button" class="btn" data-act="ctaback">공모 목록</button></div>${U.bpAErr?`<div class="notice bad">${esc(U.bpAErr)} <button class="btn sm" data-act="bpareload">다시 불러오기</button></div>`:'<div class="notice"><span class="spin" aria-hidden="true"></span> 불러오는 중…</div>'}</div>`; }
  if(U.ctSet) return ctSetView();
  const c=BP_A.c, L=BP_A.list||[], LR=L.filter(o=>!o.test), nT=L.length-LR.length, n=k=>LR.filter(o=>o.st===k).length, sub=LR.filter(o=>o.st!=='draft').length, st=U.bpSt||'all', fd=U.bpFd||'', R=bpAShown(), sel=L.find(o=>o.id===U.bpSel)||null;
  if(sel&&(c.form||[]).some(f=>f.type==='photo')) bpAImg(sel.id);
  const winT={off:'접수 꺼짐',before:'접수 전',open:'접수 중',fix:'보완 접수 중',closed:'접수 마감'}[BP_A.win]||'';
  const J=bpJudges(), jd=J.list.filter(j=>J.n&&j.done>=J.n).length, tab=['jd','sel','nt'].includes(U.bpStg)?U.bpStg:'in', fx=c.fixed, nSel=fx?fx.nTop:0;
  const stg=[['1','접수 · 제출 확인',`${sub}<small>건</small>`,`확인 대기 ${n('sub')} · 보완 ${n('fix')} · 작성 중 ${n('draft')}`,'in'],['2','서면 심사',J.list.length?`${jd}<small>/ ${J.list.length}명 완료</small>`:'-',`${c.jFrom?bpDt(c.jFrom)+' ~ '+bpDt(c.jTo)+' · ':''}심사 대상 ${J.n}건`,'jd'],['3','집계 · 선정',fx?`${nSel}<small>건 확정</small>`:'-',fx?`${bpAt(fx.at)} 확정`:`${c.selDay?bpDt(c.selDay)+bpYoil(c.selDay)+' · ':''}심사가 끝나면 확정`,'sel'],['4','결과 안내',fx&&fx.notice?`${Object.keys(fx.sent||{}).length}<small>명 문자 보냄</small>`:'-',fx&&fx.notice?`${bpAt(fx.notice.at)} 포털 공개`:`${c.notice?bpDt(c.notice)+bpYoil(c.notice)+' ':''}개별 안내`,'nt'],['5','가산 기록','-','강사 평가 개편 때 연결']];
  const chip=(k,l,cnt)=>`<button type="button" data-act="bpst" data-v="${k}" aria-pressed="${st===k}">${l} ${cnt}</button>`;
  const rows=R.map(o=>{ const miss=o.miss||[];
    return `<tr class="${o.id===U.bpSel?'on':''}" data-act="bpsel" data-v="${esc(o.id)}"><td class="no">${o.no?esc(o.no):'<span class="muted">-</span>'}${o.test?' <span class="bp-test">시험</span>':''}</td>${ctHasField()?`<td>${bpFChip(o.field)}</td>`:''}
     <td class="bp-who"><b>${esc(o.name)}</b><div class="small muted">${esc(o.cls||'')}</div></td>
     <td class="tt"><button type="button" class="bp-tl" data-act="bpsel" data-v="${esc(o.id)}" title="${esc(ctTitle(o)||'')}"><span>${esc(ctTitle(o)||'(제목 없음)')}</span></button></td>
     <td>${miss.length?`<span class="ba-rq1 n">부족 · ${esc(miss.length>2?miss.slice(0,2).join(' · ')+' 외 '+(miss.length-2):miss.join(' · '))}</span>`:'<span class="ba-rq1 y">충족</span>'}</td>
     <td><span class="ba-st ${o.st==='draft'?'drf':o.st}">${BP_ST[o.st]?BP_ST[o.st][0]:esc(o.st)}</span></td><td class="no">${o.st==='draft'?'<span class="muted">임시 저장</span>':bpAt(o.subAt)}</td></tr>`; }).join('');
  const big=U.bpBig?L.find(o=>o.id===U.bpBig):null, bigIm=big?BP_IMG.get(big.id)||{}:null;
  return `<div class="stack ba">
  <nav class="ct-crumb" aria-label="위치"><button type="button" class="ct-back" data-act="ctaback"><span aria-hidden="true">‹</span> 전체 공모 목록</button><span aria-hidden="true">/</span><span class="cur" title="${esc(BP_A.c.name)}">${esc(BP_A.c.name)}</span></nav><div class="ba-top"><div><h1>${esc(c.name)}</h1><p><b><b>${winT}</b>${c.open?` · 접수 ${bpDt(c.open)}${bpYoil(c.open)} ~ ${bpDue(c)}`:''}${c.jFrom?` · 서면 심사 ${bpDt(c.jFrom)} ~ ${bpDt(c.jTo)}`:''}${c.notice?` · 결과 안내 ${bpDt(c.notice)}${bpYoil(c.notice)}`:''}</p></div>
   <div class="bf-row"><button type="button" class="btn" data-act="bpntc" aria-expanded="${!!U.bpNtc}">공지 문구</button><button type="button" class="btn" data-act="ctset">설정</button><button type="button" class="btn" data-act="bpareload" ${U.bpALoading?'disabled':''}>${U.bpALoading?'<span class="spin" aria-hidden="true"></span> 불러오는 중…':'새로 고침'}</button></div></div>
  ${bpNoticeBox()}
  <ol class="ba-stg" aria-label="진행 단계">${stg.map(([i,t,nn,ss,k])=>{ const in_=`<span class="t"><i>${i}</i>${t}</span><span class="n">${nn}</span><span class="s">${ss}</span>`; return k?`<li class="${k===tab?'on':''}"><button type="button" class="bp-stgb" data-act="bpstg" data-v="${k}"${k===tab?' aria-current="step"':''}>${in_}</button></li>`:`<li class="off">${in_}</li>`; }).join('')}</ol>
  ${tab==='jd'?bpJudgePanel():tab==='sel'?bpSelPanel():tab==='nt'?bpNoticePanel():`<div class="ba-g${sel?' sel':''}"><section class="ba-card" aria-labelledby="bp-lh"><div class="ba-hd"><div><h2 id="bp-lh">접수 · 제출 확인</h2><p>제출 요건(필수 항목)은 자동으로 점검합니다. 내용을 보고 「제출 확인」 또는 「보완 요청」을 눌러 주시기 바랍니다.</p></div>${LR.some(o=>o.st!=='draft')?`<div class="bf-row ctdl-bt"><button type="button" class="btn sm" data-act="ctlistxl" ${U.ctXl?'disabled':''}>${U.ctXl?'<span class="spin" aria-hidden="true"></span> 엑셀 만드는 중…':'목록 엑셀'}</button>${c.out!=='none'?`<button type="button" class="btn sm pri" data-act="ctdl">${c.out==='poster'?'포스터':'요약표'} 한꺼번에 받기</button>`:''}</div>`:''}</div>
   <div class="ba-fl"><div class="chips" role="group" aria-label="상태">${chip('all','전체',LR.length)}${chip('sub','확인 대기',n('sub'))}${chip('ok','제출 확인',n('ok'))}${chip('fix','보완 요청',n('fix'))}${chip('draft','작성 중',n('draft'))}${nT?chip('test','시험',nT):''}</div>
    ${ctHasField()?`<label class="sr-only" for="bp-fd">분야</label><select id="bp-fd" class="bp-sel"><option value="">모든 분야</option>${BP_FIELDS.map(f=>`<option value="${esc(f)}"${fd===f?' selected':''}>${esc(bpFShort(f))} ${LR.filter(o=>o.field===f).length}</option>`).join('')}</select>`:''}
    <label class="sr-only" for="bp-q">찾기</label><input id="bp-q" type="search" value="${esc(U.bpQ||'')}" placeholder="강사 · 학교 · 제목 찾기…" autocomplete="off"></div>
   ${R.length?`<div class="ba-tw" tabindex="0" role="region" aria-label="접수 목록"><table class="ba-t noenh"><thead><tr><th scope="col">접수번호</th>${ctHasField()?'<th scope="col">분야</th>':''}<th scope="col">강사 · 학급</th><th scope="col">제목</th><th scope="col">요건</th><th scope="col">상태</th><th scope="col">제출</th></tr></thead><tbody>${rows}</tbody></table></div>`
     :`<div class="bp-empty">${L.length?'조건에 맞는 제출이 없습니다.':c.on?'아직 접수된 것이 없습니다. 강사가 임시 저장하거나 제출하면 여기에 보입니다.':'「설정 › 기본 · 일정」에서 접수를 켜면 강사 포털 「공모전」에 열립니다.'}</div>`}</section>
   ${bpDrawer(sel)}</div>`}
  ${ctDlView()}  ${big?`<div class="bp-big" role="dialog" aria-modal="true" aria-label="${esc((big.no||'')+' 크게 보기')}"><div class="bp-bigb"><button type="button" class="btn sm" data-act="bpbigx">닫기</button>${c.out==='poster'?`<div class="bp-pvw">${bpPoster(ctPosterD(c,big.d,big.name,big.field),ctPosterImg(bigIm,c),false)}</div>`:`<div class="ct-shw big">${ctSheetHtml(c,big,bigIm)}</div>`}</div></div>`:''}
  </div>${(setTimeout(bpPvScale,0),'')}`; }

function bpAAct(a,el){ const U=S.ui, v=el&&el.dataset?el.dataset.v:'';
  const go=(id,act,why,b)=>{ U.bpActBusy=b; render(); return run('adminCtAct',ADMIN_KEY,ctCid(),id,act,why||'').then(d=>{ ctUse(d); U.bpActBusy=''; U.bpFix=null; render(); toast(act==='ok'?'제출 확인했습니다':act==='fix'?'보완 요청을 보냈습니다. 강사 포털 「지금 할 일」에 보입니다':'제출 확인을 취소했습니다'); }).catch(e=>{ U.bpActBusy=''; render(); toast(errMsg(e)); }); };
  switch(a){
    case 'ctalist': U.ctLErr=''; ctAList(); return true;
    case 'ctlk': U.ctLk=v; return true;
    case 'ctaopen': U.ctOpen=v; BP_A=null; BP_IMG.clear(); U.bpSel=''; U.bpStg=''; U.bpSt='all'; U.bpFd=''; U.bpQ=''; U.ctSet=false; U.bpNtc=false; U.bpAErr=''; window.scrollTo({top:0}); return true;
    case 'ctaback': if(U.ctSet&&U.ctDraft&&ctSetDirty()&&!confirm('저장하지 않은 설정이 있습니다. 공모 목록으로 갈까요?')) return false; U.ctOpen=''; U.ctSet=false; U.ctDraft=null; BP_A=null; CT_L_AT=0; return true;
    case 'ctanew': { if(U.ctBusy) return false; if(!confirm('빈 양식으로 새 공모를 만들까요?\n지난 공모와 비슷하면 그 카드의 「복사해 새 공모」를 쓰시기 바랍니다.')) return false; U.ctBusy='new'; render(); run('adminCtSave',ADMIN_KEY,{name:'새 공모'}).then(d=>{ U.ctBusy=''; ctUse(d); U.ctOpen=d.c.id; U.ctSet=true; U.ctTab='base'; U.ctDraft=null; CT_L_AT=0; render(); toast('새 공모를 만들었습니다. 설정을 채운 뒤 저장해 주시기 바랍니다'); }).catch(e=>{ U.ctBusy=''; render(); toast(errMsg(e)); }); return false; }
    case 'ctadel': { if(U.ctBusy) return false; const c=(CT_L||[]).find(x=>x.id===v); if(!c) return false;
      if(!confirm(`「${c.name}」 공모를 지울까요?\n설정 · 시험 제출 · 올린 파일이 모두 지워지고 되돌릴 수 없습니다.`)) return false;
      U.ctBusy='del:'+v; render(); run('adminCtDel',ADMIN_KEY,v).then(d=>{ CT_L=d.list||[]; CT_L_AT=Date.now(); U.ctBusy=''; render(); toast('공모를 지웠습니다'); }).catch(e=>{ U.ctBusy=''; render(); toast(errMsg(e)); }); return false; }
    case 'ctacopy': { if(U.ctBusy) return false; const c=(CT_L||[]).find(x=>x.id===v); if(!confirm(`「${c?c.name:''}」을 복사해 새 공모를 만들까요?\n양식 · 심사표 · 선정 기준 · 문구를 가져오고, 일정 · 시험 계정은 비웁니다.`)) return false;
      U.ctBusy='copy'; render(); run('adminCtCopy',ADMIN_KEY,v).then(d=>{ U.ctBusy=''; ctUse(d); U.ctOpen=d.c.id; U.ctSet=true; U.ctTab='base'; U.ctDraft=null; CT_L_AT=0; render(); toast('복사했습니다. 이름과 일정을 고쳐 저장해 주시기 바랍니다'); }).catch(e=>{ U.ctBusy=''; render(); toast(errMsg(e)); }); return false; }
    case 'ctset': U.ctSet=true; U.ctTab=U.ctTab||'base'; U.ctDraft=null; window.scrollTo({top:0}); return true;
    case 'ctaf': { const id=v, fid=el.dataset.f; el.disabled=true; run('adminCtFile',ADMIN_KEY,ctCid(),id,fid).then(r=>fetch(r.data).then(z=>z.blob()).then(b=>{ raSave(b,r.name); el.disabled=false; })).catch(e=>{ el.disabled=false; toast(errMsg(e)); }); return false; }
    case 'bpareload': U.bpAErr=''; BP_IMG.clear(); bpALoad(); return true;
    case 'bpst': U.bpSt=v; return true;
    case 'bpstg': U.bpStg=v; return true;
    case 'bpjl': bpJlAct(v); return false;
    case 'bpsel': if(U.bpSel===v) return false; if(U.bpFix&&U.bpFix.why&&!confirm('적던 보완 요청 사유를 지우고 다른 제출을 열까요?')) return false; U.bpSel=v; U.bpFix=null; return true;
    case 'bpselx': if(U.bpFix&&U.bpFix.why&&!confirm('적던 보완 요청 사유를 지우고 닫을까요?')) return false; U.bpSel=''; U.bpFix=null; return true;
    case 'bpok': if(!confirm('제출 확인 처리할까요?\n서면 심사 대상에 들어갑니다.')) return false; go(v,'ok','','ok'); return false;
    case 'bpback': if(!confirm('제출 확인을 취소할까요?\n「제출」 상태로 돌아가 서면 심사 대상에서 빠집니다.')) return false; go(v,'back','','back'); return false;
    case 'bpfix': U.bpFix={id:v,why:''}; setTimeout(()=>{ const t=document.getElementById('bp-fixwhy'); if(t) t.focus(); },30); return true;
    case 'bpfixx': U.bpFix=null; return true;
    case 'bpfixgo': { const t=document.getElementById('bp-fixwhy'), w=t?t.value.trim():''; if(!w){ toast('보완 요청 사유를 적어 주시기 바랍니다'); if(t) t.focus(); return false; }
      U.bpFix.why=w; const o=(BP_A.list||[]).find(x=>x.id===v); if(!confirm(`${o?o.name+' 강사에게 ':''}보완 요청을 보낼까요?\n강사가 고쳐서 다시 제출할 때까지 서면 심사 대상에서 빠집니다.`)) return false; go(v,'fix',w,'fix'); return false; }
    case 'bpapdf': { const o=(BP_A.list||[]).find(x=>x.id===v), im=BP_IMG.get(v)||{}; if(!o||U.bpPdf) return false; U.bpPdf=true; render(); const c=ctC();
      ctOutPdf(c,o,im,o.name).then(b=>{ U.bpPdf=false; render(); raSave(b,ctOutName(c,o,o.name)); }).catch(e=>{ U.bpPdf=false; render(); toast(e.message||'PDF를 만들지 못했습니다'); }); return false; }
    case 'bpbig': U.bpBig=v; setTimeout(()=>{ const b=document.querySelector('.bp-big .btn'); if(b) b.focus(); },30); return true;
    case 'bpbigx': { const id=U.bpBig; U.bpBig=''; setTimeout(()=>{ const b=document.querySelector(`[data-act="bpbig"][data-v="${id}"]`); if(b) b.focus(); },30); return true; }
    case 'bpntc': U.bpNtc=!U.bpNtc; return true;
    case 'bpntccopy': { const t=document.getElementById('bpntc-'+v); if(t) copyText(t.value); return false; }
    case 'bpntcreset': { const t=document.getElementById('bpntc-'+v); if(!t) return false; if(t.value!==bpNoticeTxt(v)&&!confirm('고친 내용을 지우고 처음 문구로 되돌릴까요?')) return false; t.value=bpNoticeTxt(v); return false; }
  }
  const r0=ctDlAct(a,el); if(r0!==null) return r0;
  const r=ctSetAct(a,el); if(r!==null) return r;
  return bpSelAct(a,el); }
document.addEventListener('input',e=>{ const t=e.target; if(!t||!S||!S.ui||S.ui.role!=='admin') return;
  if(t.id==='bp-q'){ S.ui.bpQ=t.value; clearTimeout(bpAAct.qt); bpAAct.qt=setTimeout(()=>{ const k=formKeep(); render(); formRestore(k); },200); }
  if(t.id==='bp-fixwhy'&&S.ui.bpFix) S.ui.bpFix.why=t.value; });
document.addEventListener('change',e=>{ const t=e.target; if(!t||!S||!S.ui||S.ui.role!=='admin') return; if(t.id==='bp-fd'){ S.ui.bpFd=t.value; render(); } });
document.addEventListener('click',e=>{ const t=e.target; if(t&&t.classList&&t.classList.contains('bp-big')&&S&&S.ui&&S.ui.bpBig){ bpAAct('bpbigx',null); render(); } });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S&&S.ui&&S.ui.role==='admin'){ if(S.ui.bpBig){ bpAAct('bpbigx',null); render(); } } });
