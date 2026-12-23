/* ───────── 우수사례 공모 · 운영 화면 (11.502) ─────────
   관리 메뉴 「강사 관리 › 공모전 관리」(호서대 계정만, 11.509 이름 변경 · 지금은 우수사례 공모 하나). 위: 공모 일정 · 공모 설정 / 진행 단계 5개 / 접수 목록 + 오른쪽 서랍(포스터 · 요건 · 처리).
   1단계(이번): 접수 · 요건 확인 · 보완 요청 · 공모 설정. 서면 심사 · 집계 · 선정 · 결과 안내 · 가산 기록은 다음 단계에서 이 화면에 이어 붙임.
   서버: adminBpLoad · adminBpImg · adminBpAct · adminBpCfg. 자료는 BP_A(메모리), 사진은 BP_IMG(사례별)에 둠 */
let BP_A = null;
const BP_IMG = new Map();
const BP_CHIP = {'창의과학':['#f1ebfb','#5b34a0'],'문화예술':['#fbeaf1','#a3285e'],'체육':['#e8f4e6','#22661f'],'교과교육(인문사회 포함)':['#eaedfa','#2f4296'],'기후환경':['#e8f4e6','#22661f'],'학교적응·정서':['#fdf0e1','#8a4a06']};
const bpFShort = f => String(f||'').replace(/\(.*\)$/,'');
const bpFChip = f => { const c=BP_CHIP[f]||['#f1eceb','#4d4444']; return `<span class="ba-fd" style="background:${c[0]};color:${c[1]}">${esc(bpFShort(f))}</span>`; };
const BP_STA = {sub:'확인 대기',ok:'요건 확인',fix:'보완 요청',draft:'작성 중'};
const bpAt = v => { const m=String(v||'').match(/^\d{4}-(\d{2})-(\d{2})\s+(\d{2}:\d{2})/); return m?`${+m[1]}/${+m[2]} ${m[3]}`:''; };
function bpALoad(){ const U=S.ui; U.bpALoading=true; U.bpAErr='';
  return run('adminBpLoad',ADMIN_KEY).then(d=>{ BP_A=d; U.bpALoading=false; render(); }).catch(e=>{ U.bpALoading=false; U.bpAErr=errMsg(e); render(); }); }
function bpAImg(id){ if(BP_IMG.has(id)) return; BP_IMG.set(id,null);
  run('adminBpImg',ADMIN_KEY,id).then(d=>{ BP_IMG.set(id,d||{ph:[],tph:''}); if(S.ui.bpSel===id) bgRender(); }).catch(e=>{ BP_IMG.delete(id); toast('사진을 불러오지 못했습니다: '+errMsg(e)); }); }
const bpAD = o => ({...(o.d||{}), field:o.field, name:o.name, ptitle:(BP_A&&BP_A.cfg||{}).title});
function bpAShown(){ const U=S.ui, q=String(U.bpQ||'').trim().replace(/\s+/g,''), st=U.bpSt||'all', fd=U.bpFd||'';
  return (BP_A.list||[]).filter(o=>(st==='all'||(st==='test'?o.test:o.st===st&&!o.test))&&(!fd||o.field===fd)&&(!q||[o.no,o.name,o.cls,(o.d||{}).title,(o.d||{}).school].join(' ').replace(/\s+/g,'').includes(q)))
    .sort((a,b)=>(a.st==='draft')-(b.st==='draft')||String(a.no||'zz').localeCompare(String(b.no||'zz'))||String(b.at||'').localeCompare(String(a.at||''))); }
/* 단톡방 공지 문구(11.508): 접수 안내 · 마감 안내. 공모 설정의 이름 · 일정 · 강사 포털 주소 · 문의처로 채움. 고쳐서 복사만 함(저장하지 않음) */
const bpPortal = () => S.webAppUrl?S.webAppUrl+'?r=teacher':'';
function bpNoticeTxt(k){ const c=BP_A.cfg, d=v=>`${bpDt(v).replace(/ \d{2}:\d{2}$/,'')}${bpYoil(v)}`, url=bpPortal(), ask=askLine();
  if(k==='due') return `[호서대학교 ANCHOR 늘봄총괄센터]\n${c.title} 공모 마감 안내\n\n강사님들, 안녕하세요.\n우수사례 공모 접수가 ${d(c.due)} ${String(c.due).slice(11)}에 마감됩니다.\n작성 중인 사례는 「제출하기」를 눌러야 접수됩니다.\n강사 포털 > 우수사례 공모${url?'\n'+url:''}\n\n${ask}`;
  return `[호서대학교 ANCHOR 늘봄총괄센터]\n${c.title} 공모 안내\n\n강사님들, 안녕하세요.\n한 해 동안 수업에서 직접 바꾸고 효과를 본 사례를 모집합니다.\n접수 기간: ${d(c.open)} ~ ${d(c.due)} ${String(c.due).slice(11)}\n대상: ${c.year} 앵커늘봄 주강사\n제출: 강사 포털 > 우수사례 공모${url?'\n'+url:''}\n양식을 채우면 포스터가 자동으로 만들어집니다.\n우수사례 20명 시상(각 10만 원)\n발표자 5명은 10만 원 추가 지급\n\n${ask}`; }
function bpNoticeBox(){ if(!S.ui.bpNtc) return ''; const card=(k,l)=>`<div class="bp-ntc"><label for="bpntc-${k}"><b>${l}</b></label><textarea id="bpntc-${k}" rows="13" spellcheck="false">${esc(bpNoticeTxt(k))}</textarea><div class="bf-row"><button type="button" class="btn pri" data-act="bpntccopy" data-v="${k}">복사</button><button type="button" class="btn ghost" data-act="bpntcreset" data-v="${k}">처음 문구로</button></div></div>`;
  return `<section class="ba-card" aria-labelledby="bp-ntch"><div class="ba-hd"><div><h2 id="bp-ntch">단톡방 공지 문구</h2><p>공모 설정의 일정 · 강사 포털 주소 · 문의처로 채워집니다. 여기서 고친 내용은 저장되지 않으니 고친 뒤 바로 복사해 주시기 바랍니다.</p></div><button type="button" class="btn sm" data-act="bpntc">닫기</button></div><div class="bp-ntcs">${card('open','접수 안내')}${card('due','마감 안내')}</div></section>`; }
function bpCfgPanel(){ const E=S.ui.bpCfg; if(!E) return ''; const busy=S.ui.bpCfgBusy, dt=k=>String(E[k]||'').slice(0,10), tm=k=>String(E[k]||'').slice(11,16);
  const d=(k,l)=>`<label class="bp-cf"><span>${l}</span><input type="date" id="bpcf-${k}" value="${esc(dt(k))}"></label>`;
  const dtm=(k,l)=>`<div class="bp-cf"><span id="bpcf-${k}-l">${l}</span><div class="bp-cf2" role="group" aria-labelledby="bpcf-${k}-l"><input type="date" id="bpcf-${k}" value="${esc(dt(k))}" aria-label="${l} 날짜"><input type="time" id="bpcf-${k}-t" value="${esc(tm(k))}" aria-label="${l} 시각"></div></div>`;
  return `<section class="ba-card bp-cfg" aria-labelledby="bpcf-h"><div class="ba-hd"><div><h2 id="bpcf-h">공모 설정</h2><p>강사 포털 메뉴는 「접수 받기」를 켰을 때만 보입니다.</p></div></div>
   <div class="bp-cfb"><div class="bp-cf"><span id="bpcf-on-l">접수 받기</span><div class="bp-seg" role="group" aria-labelledby="bpcf-on-l">${[[true,'켬'],[false,'끔']].map(([v,l])=>`<button type="button" aria-pressed="${!!E.on===v}" data-act="bpcfon" data-v="${v?1:0}">${l}</button>`).join('')}</div></div>
    <label class="bp-cf w2"><span>공모 이름 (포스터 위 띠)</span><input id="bpcf-title" value="${esc(E.title||'')}" maxlength="60"></label>
    <label class="bp-cf"><span>공모 연도 (학급 범위)</span><input id="bpcf-year" inputmode="numeric" value="${esc(E.year||'')}" maxlength="4"></label>
    ${d('open','접수 시작')}${dtm('due','접수 마감')}${dtm('fixDue','보완 마감')}${d('jFrom','서면 심사 시작')}${d('jTo','서면 심사 끝')}${d('selDay','집계 · 선정')}${d('notice','결과 안내')}</div>
   ${bpTesterBox(E)}
   <div class="ba-act"><button type="button" class="btn pri" data-act="bpcfsave" ${busy?'disabled':''}>${busy?'<span class="spin" aria-hidden="true"></span> 저장 중…':'저장'}</button><button type="button" class="btn" data-act="bpcfx" ${busy?'disabled':''}>닫기</button></div></section>`; }
function bpTesterBox(E){ const ids=E.testers||[], T=id=>(S.instructors||[]).find(t=>t.id===id), q=String(S.ui.bpTq||'').replace(/\s/g,''), nT=(BP_A.list||[]).filter(o=>o.test).length;
  const hits=q?(S.instructors||[]).filter(t=>!ids.includes(t.id)&&String(t.name||'').replace(/\s/g,'').includes(q)).slice(0,6):[];
  return `<div class="bp-tst"><div class="bp-tsth"><b id="bp-tsl">시험 계정</b><span class="small muted">지정한 강사는 접수를 꺼도 강사 포털에서 「우수사례 공모」를 쓸 수 있고, 「시험초등학교 · 시험반」 학급이 나옵니다. 낸 사례는 「시험-번호」로 매기고 심사 · 선정 · 결과 문자에서 빠집니다.</span></div>
   <div class="bf-row" role="group" aria-labelledby="bp-tsl">${ids.map(id=>{ const t=T(id); return `<span class="bp-tch">${esc(t?t.name:id)}${t&&t.phone?` <span class="small muted">${esc(fmtPhone(t.phone))}</span>`:''}<button type="button" class="btn sm ghost" data-act="bptsdel" data-v="${esc(id)}" aria-label="${esc(t?t.name:id)} 시험 계정에서 빼기">빼기</button></span>`; }).join('')||'<span class="small muted">지정한 시험 계정이 없습니다.</span>'}</div>
   <div class="bp-tsf"><label class="sr-only" for="bp-tq">강사 이름으로 찾기</label><input id="bp-tq" type="search" value="${esc(S.ui.bpTq||'')}" placeholder="강사 이름으로 찾기…" autocomplete="off">${hits.map(t=>`<button type="button" class="btn sm" data-act="bptsadd" data-v="${esc(t.id)}">${esc(t.name)} ${t.phone?esc(fmtPhone(t.phone).slice(-4)):''} 지정</button>`).join('')}${q&&!hits.length?'<span class="small muted">찾는 강사가 없습니다. 인력 명단에서 먼저 등록해 주시기 바랍니다.</span>':''}</div>
   ${nT?`<div class="bf-row"><span class="small">시험 사례 ${nT}건이 있습니다.</span><button type="button" class="btn sm ghost dz" data-act="bptsclr" ${S.ui.bpTsBusy?'disabled':''}>${S.ui.bpTsBusy?'<span class="spin" aria-hidden="true"></span> 지우는 중…':'시험 사례 지우기…'}</button></div>`:''}</div>`; }
function bpCfgRead(){ const E=S.ui.bpCfg, g=id=>document.getElementById(id); if(!E) return;
  ['open','jFrom','jTo','selDay','notice'].forEach(k=>{ const e=g('bpcf-'+k); if(e) E[k]=e.value; });
  ['due','fixDue'].forEach(k=>{ const e=g('bpcf-'+k), t=g('bpcf-'+k+'-t'); if(e&&t) E[k]=`${e.value} ${t.value||'23:59'}`; });
  const ti=g('bpcf-title'), y=g('bpcf-year'); if(ti) E.title=ti.value; if(y) E.year=y.value; }
function bpDrawer(o){ if(!o) return ''; const U=S.ui, im=BP_IMG.get(o.id), d=o.d||{}, miss=o.miss||[], busy=U.bpActBusy, F=U.bpFix&&U.bpFix.id===o.id?U.bpFix:null;
  const ck=[['①~⑥ 필수 칸 작성',!miss.some(x=>/^[①②③④⑤⑥]$/.test(x))],[`수업 사진 ${(o.ph||[]).filter(Boolean).length}장 (2장 이상 · 설명)`,!miss.includes('사진')],['확인 및 동의 2개',!miss.includes('동의')]];
  const sp=l=>`<span class="spin" aria-hidden="true"></span> ${l}`;
  const act=o.st==='draft'?'<p class="small muted bp-drn">강사가 아직 제출하지 않았습니다.</p>'
    :F?`<div class="bp-fixf"><label for="bp-fixwhy"><b>보완 요청 사유</b> <span class="small muted">강사 포털에 그대로 보입니다</span></label><textarea id="bp-fixwhy" rows="3" maxlength="200" placeholder="예: 사진 2에 학생 얼굴이 보입니다. 모자이크 처리해 다시 올려 주시기 바랍니다…">${esc(F.why||'')}</textarea>
       <div class="bf-row"><button type="button" class="btn pri" data-act="bpfixgo" data-v="${esc(o.id)}" ${busy?'disabled':''}>${busy==='fix'?sp('보내는 중…'):'보완 요청 보내기'}</button><button type="button" class="btn" data-act="bpfixx" ${busy?'disabled':''}>취소</button></div></div>`
    :`<div class="ba-act">${o.st==='sub'?`<button type="button" class="btn pri" data-act="bpok" data-v="${esc(o.id)}" ${busy||miss.length?'disabled':''}>${busy==='ok'?sp('처리 중…'):'요건 확인'}</button>`:''}
       ${o.st==='sub'||o.st==='ok'?`<button type="button" class="btn" data-act="bpfix" data-v="${esc(o.id)}" ${busy?'disabled':''}>보완 요청</button>`:''}
       ${o.st==='ok'?`<button type="button" class="btn ghost" data-act="bpback" data-v="${esc(o.id)}" ${busy?'disabled':''}>${busy==='back'?sp('처리 중…'):'요건 확인 취소'}</button>`:''}
       <button type="button" class="btn" data-act="bpapdf" data-v="${esc(o.id)}" ${U.bpPdf||!im?'disabled':''}>${U.bpPdf?sp('PDF 만드는 중…'):'포스터 PDF'}</button><button type="button" class="btn" data-act="bpbig" data-v="${esc(o.id)}" ${!im?'disabled':''}>크게 보기</button></div>`;
  return `<aside class="ba-dr" aria-labelledby="bp-drh"><div class="ba-drh"><h2 id="bp-drh">${esc(o.no||'접수번호 없음')} · ${esc(o.name)}</h2><button type="button" class="btn sm" data-act="bpselx">닫기</button></div>
   <div class="sub">${esc(d.school||'')} · ${esc(d.prog||'')} · ${esc(bpFShort(o.field))}${o.subAt?` · 제출 ${bpAt(o.subAt)}`:''}</div>
   ${o.st==='fix'?`<div class="bp-why"><b>보완 요청</b> ${esc(o.why||'')}<span class="small muted"> · ${bpAt(o.fixAt)}</span></div>`:''}
   <div class="ba-pv"><div class="bp-pvw" aria-hidden="true">${im?bpPoster(bpAD(o),im,false):''}</div>${im?'':'<div class="bp-pvl"><span class="spin" aria-hidden="true"></span> 사진 불러오는 중…</div>'}</div>
   <ul class="ba-ck" aria-label="접수 요건">${ck.map(([t,y])=>`<li><b class="${y?'y':'n'}">${y?'충족':'부족'}</b>${t}</li>`).join('')}</ul>${act}</aside>`; }
function viewBp(){ const U=S.ui;
  if(S.adminOrg) return '<div class="stack"><div class="notice">공모전은 호서대 운영 담당자가 관리합니다.</div></div>';
  if(!BP_A){ if(!U.bpALoading&&!U.bpAErr) setTimeout(bpALoad,0);
    return `<div class="stack ba"><div class="ba-top"><div><h1>공모전 관리</h1></div></div>${U.bpAErr?`<div class="notice bad">${esc(U.bpAErr)} <button class="btn sm" data-act="bpareload">다시 불러오기</button></div>`:'<div class="notice"><span class="spin" aria-hidden="true"></span> 불러오는 중…</div>'}</div>`; }
  const c=BP_A.cfg, L=BP_A.list||[], LR=L.filter(o=>!o.test), nT=L.length-LR.length, n=k=>LR.filter(o=>o.st===k).length, sub=LR.filter(o=>o.st!=='draft').length, st=U.bpSt||'all', fd=U.bpFd||'', R=bpAShown(), sel=L.find(o=>o.id===U.bpSel)||null;
  if(sel) bpAImg(sel.id);
  const winT={off:'접수 꺼짐',before:'접수 전',open:'접수 중',fix:'보완 접수 중',closed:'접수 마감'}[BP_A.win]||'';
  const J=bpJudges(), jd=J.list.filter(j=>J.n&&j.done>=J.n).length, tab=['jd','sel','nt'].includes(U.bpStg)?U.bpStg:'in', fx=c.fixed, nSel=fx?fx.nTop:0;
  const stg=[['1','접수 · 요건 확인',`${sub}<small>건</small>`,`확인 대기 ${n('sub')} · 보완 ${n('fix')} · 작성 중 ${n('draft')}`,'in'],['2','서면 심사',J.list.length?`${jd}<small>/ ${J.list.length}명 완료</small>`:'-',`${bpDt(c.jFrom)} ~ ${bpDt(c.jTo)} · 심사 대상 ${J.n}건`,'jd'],['3','집계 · 선정',fx?`${nSel}<small>명 확정</small>`:'-',fx?`${bpAt(fx.at)} 확정`:`${bpDt(c.selDay)}${bpYoil(c.selDay)} · 심사가 끝나면 확정`,'sel'],['4','결과 안내',fx&&fx.notice?`${Object.keys(fx.sent||{}).length}<small>명 문자 보냄</small>`:'-',fx&&fx.notice?`${bpAt(fx.notice.at)} 포털 공개`:`${bpDt(c.notice)}${bpYoil(c.notice)} 개별 안내`,'nt'],['5','가산 기록','-','제출 +2 · 선정 +3']];
  const chip=(k,l,cnt)=>`<button type="button" data-act="bpst" data-v="${k}" aria-pressed="${st===k}">${l} ${cnt}</button>`;
  const rows=R.map(o=>{ const d=o.d||{}, miss=o.miss||[];
    return `<tr class="${o.id===U.bpSel?'on':''}" data-act="bpsel" data-v="${esc(o.id)}"><td class="no">${o.no?esc(o.no):'<span class="muted">-</span>'}${o.test?' <span class="bp-test">시험</span>':''}</td><td>${bpFChip(o.field)}</td>
     <td class="bp-who"><b>${esc(o.name)}</b><div class="small muted">${esc(d.school||'')}${d.prog?' · '+esc(d.prog):''}</div></td>
     <td class="tt"><button type="button" class="bp-tl" data-act="bpsel" data-v="${esc(o.id)}"><span>${esc(d.title||'(제목 없음)')}</span><small>${esc(d.sum||'')}</small></button></td>
     <td>${miss.length?`<span class="ba-rq1 n">부족 · ${esc(miss.join(' · '))}</span>`:'<span class="ba-rq1 y">충족</span>'}</td>
     <td><span class="ba-st ${o.st==='draft'?'drf':o.st}">${BP_ST[o.st]?BP_ST[o.st][0]:esc(o.st)}</span></td><td class="no">${o.st==='draft'?'<span class="muted">임시 저장</span>':bpAt(o.subAt)}</td></tr>`; }).join('');
  const big=U.bpBig&&BP_IMG.get(U.bpBig)?L.find(o=>o.id===U.bpBig):null;
  return `<div class="stack ba">
  <div class="ba-top"><div><h1>공모전 관리</h1><p><b class="bp-cur">${esc(c.title)}</b> · <b>${winT}</b> · 접수 ${bpDt(c.open)}${bpYoil(c.open)} ~ ${bpDue(c)} · 서면 심사 ${bpDt(c.jFrom)} ~ ${bpDt(c.jTo)} · 결과 안내 ${bpDt(c.notice)}${bpYoil(c.notice)}</p></div>
   <div class="bf-row"><button type="button" class="btn" data-act="bpntc" aria-expanded="${!!U.bpNtc}">공지 문구</button><button type="button" class="btn" data-act="bpcfg" aria-expanded="${!!U.bpCfg}">공모 설정</button><button type="button" class="btn" data-act="bpareload" ${U.bpALoading?'disabled':''}>${U.bpALoading?'<span class="spin" aria-hidden="true"></span> 불러오는 중…':'새로 고침'}</button></div></div>
  ${bpCfgPanel()}${bpNoticeBox()}
  <ol class="ba-stg" aria-label="진행 단계">${stg.map(([i,t,nn,ss,k])=>{ const in_=`<span class="t"><i>${i}</i>${t}</span><span class="n">${nn}</span><span class="s">${ss}</span>`; return k?`<li class="${k===tab?'on':''}"><button type="button" class="bp-stgb" data-act="bpstg" data-v="${k}"${k===tab?' aria-current="step"':''}>${in_}</button></li>`:`<li class="off">${in_}</li>`; }).join('')}</ol>
  ${tab==='jd'?bpJudgePanel():tab==='sel'?bpSelPanel():tab==='nt'?bpNoticePanel():`<div class="ba-g${sel?' sel':''}"><section class="ba-card" aria-labelledby="bp-lh"><div class="ba-hd"><div><h2 id="bp-lh">접수 · 요건 확인</h2><p>요건(사진 2장 이상 · ①~⑥ 작성 · 확인 및 동의)은 자동으로 점검합니다. 내용을 보고 「요건 확인」 또는 「보완 요청」을 눌러 주시기 바랍니다.</p></div></div>
   <div class="ba-fl"><div class="chips" role="group" aria-label="상태">${chip('all','전체',LR.length)}${chip('sub','확인 대기',n('sub'))}${chip('ok','요건 확인',n('ok'))}${chip('fix','보완 요청',n('fix'))}${chip('draft','작성 중',n('draft'))}${nT?chip('test','시험',nT):''}</div>
    <label class="sr-only" for="bp-fd">분야</label><select id="bp-fd" class="bp-sel"><option value="">모든 분야</option>${BP_FIELDS.map(f=>`<option value="${esc(f)}"${fd===f?' selected':''}>${esc(bpFShort(f))} ${L.filter(o=>o.field===f).length}</option>`).join('')}</select>
    <label class="sr-only" for="bp-q">찾기</label><input id="bp-q" type="search" value="${esc(U.bpQ||'')}" placeholder="강사 · 학교 · 제목 찾기…" autocomplete="off"></div>
   ${R.length?`<div class="ba-tw" tabindex="0" role="region" aria-label="접수 목록"><table class="ba-t noenh"><thead><tr><th scope="col">접수번호</th><th scope="col">분야</th><th scope="col">강사 · 학교</th><th scope="col">사례 제목</th><th scope="col">요건</th><th scope="col">상태</th><th scope="col">제출</th></tr></thead><tbody>${rows}</tbody></table></div>`
     :`<div class="bp-empty">${L.length?'조건에 맞는 사례가 없습니다.':c.on?'아직 접수된 사례가 없습니다. 강사가 임시 저장하거나 제출하면 여기에 보입니다.':'「공모 설정」에서 접수 받기를 켜면 강사 포털에 메뉴가 열립니다.'}</div>`}</section>
   ${bpDrawer(sel)}</div>`}
  ${big?`<div class="bp-big" role="dialog" aria-modal="true" aria-label="${esc((big.no||'')+' 포스터 크게 보기')}" data-x="bpbigx"><div class="bp-bigb"><button type="button" class="btn sm" data-act="bpbigx">닫기</button><div class="bp-pvw">${bpPoster(bpAD(big),BP_IMG.get(big.id),false)}</div></div></div>`:''}
  </div>${(setTimeout(bpPvScale,0),'')}`; }

function bpAAct(a,el){ const U=S.ui, v=el&&el.dataset?el.dataset.v:'';
  const go=(id,act,why,b)=>{ U.bpActBusy=b; render(); return run('adminBpAct',ADMIN_KEY,id,act,why||'').then(d=>{ BP_A=d; U.bpActBusy=''; U.bpFix=null; render(); toast(act==='ok'?'요건 확인했습니다':act==='fix'?'보완 요청을 보냈습니다. 강사 포털 「지금 할 일」에 보입니다':'요건 확인을 취소했습니다'); }).catch(e=>{ U.bpActBusy=''; render(); toast(errMsg(e)); }); };
  switch(a){
    case 'bpareload': U.bpAErr=''; BP_IMG.clear(); bpALoad(); return true;
    case 'bpst': U.bpSt=v; return true;
    case 'bpstg': U.bpStg=v; return true;
    case 'bpjl': bpJlAct(v); return false;
    case 'bpsel': if(U.bpSel===v) return false; if(U.bpFix&&U.bpFix.why&&!confirm('적던 보완 요청 사유를 지우고 다른 사례를 열까요?')) return false; U.bpSel=v; U.bpFix=null; return true;
    case 'bpselx': if(U.bpFix&&U.bpFix.why&&!confirm('적던 보완 요청 사유를 지우고 닫을까요?')) return false; U.bpSel=''; U.bpFix=null; return true;
    case 'bpok': if(!confirm('이 사례의 요건을 확인 처리할까요?\n서면 심사 대상에 들어갑니다.')) return false; go(v,'ok','','ok'); return false;
    case 'bpback': if(!confirm('요건 확인을 취소할까요?\n「제출」 상태로 돌아가 서면 심사 대상에서 빠집니다.')) return false; go(v,'back','','back'); return false;
    case 'bpfix': U.bpFix={id:v,why:''}; setTimeout(()=>{ const t=document.getElementById('bp-fixwhy'); if(t) t.focus(); },30); return true;
    case 'bpfixx': U.bpFix=null; return true;
    case 'bpfixgo': { const t=document.getElementById('bp-fixwhy'), w=t?t.value.trim():''; if(!w){ toast('보완 요청 사유를 적어 주시기 바랍니다'); if(t) t.focus(); return false; }
      U.bpFix.why=w; const o=(BP_A.list||[]).find(x=>x.id===v); if(!confirm(`${o?o.name+' 강사에게 ':''}보완 요청을 보낼까요?\n강사가 고쳐서 다시 제출할 때까지 서면 심사 대상에서 빠집니다.`)) return false; go(v,'fix',w,'fix'); return false; }
    case 'bpapdf': { const o=(BP_A.list||[]).find(x=>x.id===v), im=BP_IMG.get(v); if(!o||!im||U.bpPdf) return false; U.bpPdf=true; render(); const D=bpAD(o);
      bpPdf(D,im).then(b=>{ U.bpPdf=false; render(); raSave(b,bpPdfName(D,o.no)); }).catch(e=>{ U.bpPdf=false; render(); toast(e.message||'PDF를 만들지 못했습니다'); }); return false; }
    case 'bpbig': U.bpBig=v; setTimeout(()=>{ const b=document.querySelector('.bp-big .btn'); if(b) b.focus(); },30); return true;
    case 'bpbigx': { const id=U.bpBig; U.bpBig=''; setTimeout(()=>{ const b=document.querySelector(`[data-act="bpbig"][data-v="${id}"]`); if(b) b.focus(); },30); return true; }
    case 'bpcfg': if(U.bpCfg){ U.bpCfg=null; return true; } U.bpCfg={...BP_A.cfg}; return true;
    case 'bpcfx': U.bpCfg=null; return true;
    case 'bpntc': U.bpNtc=!U.bpNtc; return true;
    case 'bpntccopy': { const t=document.getElementById('bpntc-'+v); if(t) copyText(t.value); return false; }
    case 'bpntcreset': { const t=document.getElementById('bpntc-'+v); if(!t) return false; if(t.value!==bpNoticeTxt(v)&&!confirm('고친 내용을 지우고 처음 문구로 되돌릴까요?')) return false; t.value=bpNoticeTxt(v); return false; }
    case 'bptsadd': { bpCfgRead(); const E=U.bpCfg; if(!E) return false; E.testers=[...new Set([...(E.testers||[]),v])]; U.bpTq=''; return true; }
    case 'bptsdel': { bpCfgRead(); const E=U.bpCfg, t=(S.instructors||[]).find(x=>x.id===v); if(!E||!confirm(`${t?t.name:''} 강사를 시험 계정에서 뺄까요?\n「저장」을 눌러야 반영됩니다.`)) return false; E.testers=(E.testers||[]).filter(x=>x!==v); return true; }
    case 'bptsclr': { const n=(BP_A.list||[]).filter(o=>o.test).length; if(!confirm(`시험 사례 ${n}건과 그 사진을 모두 지울까요?\n지운 뒤에는 되돌릴 수 없습니다.`)) return false;
      U.bpTsBusy=true; render(); run('adminBpTestDel',ADMIN_KEY).then(d=>{ BP_A=d; U.bpTsBusy=false; if(U.bpSel&&!(d.list||[]).some(o=>o.id===U.bpSel)) U.bpSel=''; render(); toast(`시험 사례 ${n}건을 지웠습니다`); }).catch(e=>{ U.bpTsBusy=false; render(); toast(errMsg(e)); }); return false; }
    case 'bpcfon': { bpCfgRead(); const on=v==='1'; if(!!U.bpCfg.on===on) return false; U.bpCfg.on=on; return true; }
    case 'bpcfsave': { bpCfgRead(); const E=U.bpCfg; if(!E) return false; const was=!!BP_A.cfg.on;
      if(was!==!!E.on&&!confirm(E.on?'접수를 켤까요?\n강사 포털에 「우수사례 공모」 메뉴가 열립니다.':'접수를 끌까요?\n강사 포털에서 메뉴가 사라지고 작성 · 제출을 할 수 없습니다.')) return false;
      U.bpCfgBusy=true; render(); run('adminBpCfg',ADMIN_KEY,{testers:E.testers||[],on:!!E.on,title:E.title,year:E.year,open:E.open,due:E.due,fixDue:E.fixDue,jFrom:E.jFrom,jTo:E.jTo,selDay:E.selDay,notice:E.notice})
        .then(d=>{ BP_A=d; U.bpCfgBusy=false; U.bpCfg=null; render(); toast('공모 설정을 저장했습니다'); }).catch(e=>{ U.bpCfgBusy=false; render(); toast(errMsg(e)); }); return false; }
  }
  return bpSelAct(a,el); }
document.addEventListener('input',e=>{ const t=e.target; if(!t||!S||!S.ui||S.ui.role!=='admin') return;
  if(t.id==='bp-tq'){ S.ui.bpTq=t.value; clearTimeout(bpAAct.tq); bpAAct.tq=setTimeout(()=>{ bpCfgRead(); const k=formKeep(); render(); formRestore(k); },200); return; }
  if(t.id==='bp-q'){ S.ui.bpQ=t.value; clearTimeout(bpAAct.qt); bpAAct.qt=setTimeout(()=>{ const k=formKeep(); render(); formRestore(k); },200); }
  if(t.id==='bp-fixwhy'&&S.ui.bpFix) S.ui.bpFix.why=t.value; });
document.addEventListener('change',e=>{ const t=e.target; if(!t||!S||!S.ui||S.ui.role!=='admin') return; if(t.id==='bp-fd'){ S.ui.bpFd=t.value; render(); } });
document.addEventListener('click',e=>{ const t=e.target; if(t&&t.classList&&t.classList.contains('bp-big')&&S&&S.ui&&S.ui.bpBig){ bpAAct('bpbigx',null); render(); } });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S&&S.ui&&S.ui.role==='admin'){ if(S.ui.bpBig){ bpAAct('bpbigx',null); render(); } } });
