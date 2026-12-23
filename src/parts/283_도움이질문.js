/* ===== 문의 · 요청 › 도움이 질문 (11.529) · 관리자 =====
   강사 포털 도움이(157)가 답을 찾지 못한 질문을 모아 보고, 관리자가 답을 넣으면 그때부터 도움이가 답함.
   서버 adminHelpList · adminHelpSet · adminHelpQa (2026.12.24-10). 기록 {k 묶음 키, t 질문, scr 화면, li 로그인 뒤, biz, n 횟수, first, last, st new | ok | skip, qa 넣은 답}
   넣은 답 {id, q 질문 이름, k [찾을 낱말], a 답, w in | out | both, biz '' 모든 사업 | 사업 키, by, at}. 총괄은 모든 사업, 그 밖은 내 사업과 로그인 전 질문만 */
const DMH = {busy:null};
const DMH_ST = {new:['처리 전','st-wait'],ok:['답 넣음','st-final'],skip:['넘김','st-cancel']};
/* 자주 나온 낱말에서 뺄 말: 묻는 말 · 흔한 움직씨 */
const DMH_STOP = /^(어디|언제|무엇|뭐|뭔가|왜|어떻게|어떡|몇|얼마|누구|제가|저는|그럼|혹시|받아|받나|하나|하는|해야|하면|있어|있나|없어|없나|되나|되요|돼요|나와|들어오는|들어와|알려|싶어|어요|해요|가요|인가|건가|건지|하나요|되나요|나요|예요|이에)/;
const DMH_W = [['in','강사 · 로그인 뒤'],['out','강사 · 로그인 전'],['both','강사 · 둘 다'],['adm','관리자 화면']];
const dmhScr = r => r.adm?'관리자 · '+(rqRouteL(r.scr)||'기타'):r.scr==='login'||!r.li?'로그인':(DM_SCR[r.scr]||'기타');
const dmhAgo30 = () => new Date(Date.now()+9*36e5-30*864e5).toISOString().replace('T',' ').slice(0,19);
const dmhBadgeN = () => ((S.dmAdm||{}).rows||[]).filter(r=>r.st==='new').length;
const dmhQaLab = id => { const x=(DM_QA.find(q=>q.id===id))||(DM_AQA.find(q=>q.id===id))||((S.dmAdm||{}).qa||[]).map(dmCv).find(q=>q.id===id); return x?x.q.replace(/[?？]$/,''):id; };
const dmhBizL = k => !k||k==='-'?'':bzShort((bizListC().find(b=>b.k===k)||{}).name||k);

/* 시연 화면: 157 의 dmApi 흉내 자료를 그대로 씀. App.html 이 서버로 바꿈 */
function dmAdmApi(fn,...a){ return dmAdmDemo(fn,...a); }
function dmAdmDemo(fn,...a){ const D=S.dmDemo=S.dmDemo||{log:[],qa:[],pick:{}};
  if(!D.seeded){ D.seeded=1; const at=d=>`2026-12-${d} 1${d%10}:0${d%6}:00`;
    D.log.push({k:'학교주차는어디에하나요',t:'학교 주차는 어디에 하나요',scr:'tmine',li:true,biz:'anchor',n:5,first:at(18),last:at(23),st:'new'},{k:'교구는언제받아요',t:'교구는 언제 받아요',scr:'thome',li:true,biz:'anchor',n:4,first:at(19),last:at(23),st:'new'},
      {k:'강사료들어오는날',t:'강사료 들어오는 날',scr:'tnotice',li:true,biz:'anchor',n:3,first:at(20),last:at(22),st:'new'},{k:'아이디가뭐예요',t:'아이디가 뭐예요',scr:'login',li:false,biz:'-',n:2,first:at(19),last:at(21),st:'skip'});
    Object.assign(D.pick,{ack:41,pin:28,sched:17,cx:6}); }
  const me={master:!S.adminOrg,biz:curBiz(),bizName:bizName()}, out=()=>Promise.resolve(JSON.parse(JSON.stringify({rows:D.log,picks:{cur:D.pick,prev:{}},qa:D.qa,me})));
  if(fn==='adminHelpList') return out();
  if(fn==='adminHelpSet'){ const r=D.log.find(x=>x.k===a[0]); if(r) r.st=a[1]; return out(); }
  if(fn==='adminHelpQa'){ const [op,d,from]=a; if(op==='del') D.qa=D.qa.filter(x=>x.id!==d.id); else { const o={...d,id:d.id||'u'+Date.now().toString(36),k:String(d.k).split(/[,，\n]/).map(x=>x.trim()).filter(Boolean),biz:me.master?d.biz||'':me.biz,by:S.adminName||'관리자',at:new Date().toISOString().slice(0,16).replace('T',' ')}; const i=D.qa.findIndex(x=>x.id===o.id); if(i>=0) D.qa[i]=o; else D.qa.push(o); const r=from&&D.log.find(x=>x.k===from); if(r){ r.st='ok'; r.qa=o.id; } }
    S.dmQaC=D.qa.map(o=>({id:o.id,q:o.q,k:o.k,a:o.a,w:o.w,biz:o.biz})); return new Promise(ok=>setTimeout(()=>ok(out()),400)); }
  return Promise.reject(new Error('알 수 없는 요청')); }
function dmhLoad(force){ if(S.dmAdm&&!force) return Promise.resolve(S.dmAdm); if(DMH.busy) return DMH.busy;
  DMH.busy=dmAdmApi('adminHelpList').then(r=>{ S.dmAdm=r; S.ui.dmhErr=''; return r; }).catch(e=>{ S.ui.dmhErr=errMsgOf(e); }).finally(()=>{ DMH.busy=null; render(); }); return DMH.busy; }
const errMsgOf = e => typeof errMsg==='function'?errMsg(e):String(e&&e.message||e);

/* 위 요약 세 칸 */
function dmhSum(D){ const cut=dmhAgo30(), R=D.rows.filter(r=>String(r.last)>=cut), nNew=D.rows.filter(r=>r.st==='new').length;
  const top=Object.entries((D.picks||{}).cur||{}).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const W={}; D.rows.filter(r=>r.st==='new').forEach(r=>String(r.t||'').split(/[\s,.?!~]+/).map(w=>w.replace(/(에서|으로|은|는|이|가|을|를|에|도|로|요)$/,'')).filter(w=>w.length>=2&&!/^\d+$/.test(w)&&!DMH_STOP.test(w)).forEach(w=>{ W[w]=(W[w]||0)+(+r.n||1); }));
  const ws=Object.entries(W).sort((a,b)=>b[1]-a[1]).slice(0,3), tg=L=>L.length?`<div class="dmh-tg">${L.map(([k,n])=>`<span>${esc(k)} <b>${ctN(n)}</b></span>`).join('')}</div>`:'<p class="small muted">아직 없습니다</p>';
  return `<div class="dmh-ks">
   <section class="dmh-k" aria-labelledby="dmhk1"><h2 id="dmhk1">답을 못 찾은 질문</h2><p class="dmh-n">${ctN(R.length)}<small>건 · 최근 30일</small></p><p class="small muted">처리 전 ${ctN(nNew)}건</p></section>
   <section class="dmh-k" aria-labelledby="dmhk2"><h2 id="dmhk2">많이 고른 질문 · 이번 달</h2>${tg(top.map(([id,n])=>[dmhQaLab(id),n]))}</section>
   <section class="dmh-k" aria-labelledby="dmhk3"><h2 id="dmhk3">자주 나온 낱말 · 처리 전</h2>${tg(ws)}</section></div>`; }

/* 질문 목록 */
function dmhRows(D){ const f=S.ui.dmhF||'new', q=String(S.ui.dmhQ||'').replace(/\s/g,''), L=D.rows.filter(r=>(f==='all'||r.st===f)&&(!q||String(r.t).replace(/\s/g,'').includes(q))).sort((a,b)=>String(b.last).localeCompare(String(a.last)));
  if(!L.length) return `<div class="dmh-emp"><b>${q?'찾는 질문이 없습니다':f==='new'?'처리할 질문이 없습니다':'질문이 없습니다'}</b><span class="small muted">${f==='new'&&!q?'도움이가 답을 찾지 못한 질문이 생기면 여기에 모입니다.':'찾는 말이나 위 칸을 바꿔 보세요.'}</span></div>`;
  const qa=id=>(D.qa||[]).find(x=>x.id===id), more=S.ui.dmhMore||30, all=L.length; L.splice(more);
  return `<div class="tw dmh-tw"><table class="dmh-t noenh"><thead><tr><th scope="col">적은 질문</th><th scope="col">화면</th><th scope="col" class="num">횟수</th><th scope="col">마지막</th><th scope="col">상태</th><th scope="col"><span class="sr-only">처리</span></th></tr></thead><tbody>
   ${L.map(r=>{ const [sl,sc]=DMH_ST[r.st]||DMH_ST.new, k=esc(r.k), a=r.qa&&qa(r.qa), bz=dmhBizL(r.biz);
     const act=r.st==='new'?`<button type="button" class="btn sm pri" data-act="dmhadd" data-k="${k}">답 넣기</button><button type="button" class="btn sm" data-act="dmhskip" data-k="${k}">넘기기…</button>`
       :r.st==='ok'?(a?`<button type="button" class="btn sm" data-act="dmhedit" data-id="${esc(a.id)}">답 고치기</button>`:'<span class="small muted">답을 지웠습니다</span>'):`<button type="button" class="btn sm" data-act="dmhback" data-k="${k}">되돌리기…</button>`;
     return `<tr><td data-l="질문" class="dmh-q"><span title="${esc(r.t)}">${esc(r.t)}</span>${a?`<span class="small muted dmh-a">답: ${esc(a.q)}</span>`:''}</td><td data-l="화면">${esc(dmhScr(r))}${bz?`<span class="small muted">${esc(bz)}</span>`:''}</td><td data-l="횟수" class="num">${ctN(r.n)}</td><td data-l="마지막" class="small muted">${esc(String(r.last||'').slice(5,16))}</td><td data-l="상태"><span class="pill ${sc}">${sl}</span></td><td class="dmh-b">${act}</td></tr>`; }).join('')}</tbody></table></div>${all>L.length?`<div class="row dmh-more"><button type="button" class="btn sm" data-act="dmhmore">${ctN(all-L.length)}건 더 보기</button></div>`:''}`; }

/* 넣은 답 목록 */
function dmhQaList(D){ const L=(D.qa||[]).slice().sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  return `<section class="panel stack dmh-qa" aria-labelledby="dmh-qh"><div class="row dmh-qhd"><h2 id="dmh-qh">넣은 답 <span class="muted">${ctN(L.length)}개</span></h2><button type="button" class="btn sm" data-act="dmhnew">답 새로 넣기</button></div>
   ${L.length?`<ul class="dmh-ql">${L.map(o=>`<li><div class="dmh-qm"><b>${esc(o.q)}</b><span class="small muted">${esc((DMH_W.find(w=>w[0]===o.w)||DMH_W[0])[1])}${o.biz?' · '+esc(dmhBizL(o.biz)):' · 모든 사업'} · 낱말 ${esc((o.k||[]).join(', '))}</span><span class="small dmh-qx">${esc(o.a)}</span></div><div class="dmh-qb"><button type="button" class="btn sm" data-act="dmhedit" data-id="${esc(o.id)}">고치기</button><button type="button" class="btn sm" data-act="dmhdel" data-id="${esc(o.id)}">지우기…</button></div></li>`).join('')}</ul>`
     :'<p class="small muted">아직 넣은 답이 없습니다. 위 질문에서 「답 넣기」를 누르거나 「답 새로 넣기」로 넣을 수 있습니다.</p>'}</section>`; }

/* 답 넣기 · 고치기 창(목록 위에 펼침) */
function dmhForm(D){ const F=S.ui.dmhForm; if(!F) return ''; const E=F.err||{}, me=D.me||{}, busy=F.busy;
  const err=k=>E[k]?`<p class="dmh-err" id="dmh-e-${k}">${esc(E[k])}</p>`:'', inv=k=>E[k]?` aria-invalid="true" aria-describedby="dmh-e-${k}"`:'';
  const bizSel=me.master?`<label class="f">보일 사업<select id="dmh-biz"><option value="">모든 사업</option>${bizListC().map(b=>`<option value="${esc(b.k)}"${F.biz===b.k?' selected':''}>${esc(bzShort(b.name))}</option>`).join('')}</select></label>`:`<div class="f"><span>보일 사업</span><span class="dmh-fix">${esc(me.bizName||'내 사업')}</span></div>`;
  return `<section class="panel stack dmh-f" aria-labelledby="dmh-fh" id="dmh-form"><h2 id="dmh-fh">${F.id?'답 고치기':'답 넣기'}${F.from?`<span class="small muted"> · 「${esc(F.fromT||'')}」</span>`:''}</h2>
   <div class="dmh-fg">
    <label class="f">질문 이름<input id="dmh-q" value="${esc(F.q||'')}" maxlength="40" autocomplete="off" placeholder="예: 학교 주차는 어떻게 해요?"${inv('q')}>${err('q')}</label>
    <label class="f">찾을 낱말<input id="dmh-k" value="${esc(F.k||'')}" maxlength="160" autocomplete="off" placeholder="예: 주차, 차, 자가용, 차량"${inv('k')}><span class="small muted">쉼표로 나눠 적습니다. 강사가 적은 말에 이 낱말이 들어 있으면 이 답을 보여 줍니다.</span>${err('k')}</label>
    <label class="f dmh-wide">답<textarea id="dmh-a" rows="4" maxlength="600" placeholder="강사에게 보일 답을 적습니다. 줄을 바꾸면 문단이 나뉩니다…"${inv('a')}>${esc(F.a||'')}</textarea><span class="small muted dmh-cnt" id="dmh-cnt">${String(F.a||'').length} / 600</span>${err('a')}</label>
    <fieldset class="f dmh-w"><legend>보일 때</legend>${DMH_W.map(([k,l])=>`<label class="dmh-r"><input type="radio" name="dmh-w" value="${k}"${(F.w||'in')===k?' checked':''}> ${l}</label>`).join('')}</fieldset>
    ${bizSel}</div>
   ${E.all?`<p class="dmh-err" role="alert">${esc(E.all)}</p>`:''}
   <div class="row dmh-fb"><button type="button" class="btn" data-act="dmhcancel"${busy?' disabled':''}>취소</button><button type="button" class="btn pri" data-act="dmhsave"${busy?' disabled aria-busy="true"':''}>${busy?'<span class="spin" aria-hidden="true"></span>저장 중…':(F.id?'고친 답 저장':'저장하고 도움이에 넣기')}</button></div></section>`; }
const dmhFormRead = () => { const v=id=>((document.getElementById(id)||{}).value||''), w=(document.querySelector('input[name="dmh-w"]:checked')||{}).value||'in';
  return {q:v('dmh-q').trim(),k:v('dmh-k').trim(),a:v('dmh-a').trim(),w,biz:v('dmh-biz')}; };
const dmhDirty = () => { const F=S.ui.dmhForm; if(!F) return false; const n=dmhFormRead(); return ['q','k','a'].some(k=>n[k]!==String(F[k+'0']||'').trim()); };

function viewHelp(){ const D=S.dmAdm;
  if(!D){ if(!S.ui.dmhErr) dmhLoad(); return S.ui.dmhErr?`<div class="panel"><p class="small" role="alert">불러오지 못했습니다 · ${esc(S.ui.dmhErr)}</p><button type="button" class="btn sm" data-act="dmhre">다시 불러오기</button></div>`:'<div class="panel"><div class="small muted" style="padding:14px 0">도움이 질문을 불러오는 중…</div></div>'; }
  const f=S.ui.dmhF||'new', n=k=>D.rows.filter(r=>k==='all'||r.st===k).length;
  return `${dmhSum(D)}${dmhForm(D)}
   <section class="panel stack" aria-labelledby="dmh-lh"><h2 id="dmh-lh" class="sr-only">도움이가 답을 못 찾은 질문</h2>
    <div class="row dmh-bar"><div class="seg" role="tablist" aria-label="질문 상태">${[['new','처리 전'],['ok','답 넣음'],['skip','넘김'],['all','전체']].map(([k,l])=>`<button type="button" role="tab" aria-selected="${f===k}" class="${f===k?'on':''}" data-act="dmhf" data-v="${k}">${l} <span class="muted">${ctN(n(k))}</span></button>`).join('')}</div>
     <label class="dmh-s"><span class="sr-only">질문 찾기</span><input type="search" id="dmh-s" value="${esc(S.ui.dmhQ||'')}" placeholder="질문 찾기…" autocomplete="off"></label></div>
    <div id="dmh-list">${dmhRows(D)}</div>
    <p class="small muted">질문 문장 · 화면 · 시각만 남고 강사 이름 · 연락처는 남지 않습니다. 90일이 지나면 자동으로 지워집니다.</p></section>
   ${dmhQaList(D)}`; }

function dmhAct(a,el){ const U=S.ui, D=S.dmAdm;
  const open=(F)=>{ F.q0=F.q||''; F.k0=F.k||''; F.a0=F.a||''; U.dmhForm=F; setTimeout(()=>{ const f=document.getElementById('dmh-form'); if(f) f.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}); const i=document.getElementById('dmh-q'); if(i) i.focus({preventScroll:true}); },0); return true; };
  const keepOk=()=>!U.dmhForm||!dmhDirty()||confirm('쓰던 답을 닫을까요? 적은 내용은 사라집니다.');
  switch(a){
    case 'dmhre': U.dmhErr=''; dmhLoad(true); return true;
    case 'dmhf': U.dmhF=el.dataset.v; U.dmhMore=30; return true;
    case 'dmhmore': U.dmhMore=(U.dmhMore||30)+30; return true;
    case 'dmhadd': { if(!keepOk()) return false; const r=D.rows.find(x=>x.k===el.dataset.k); if(!r) return false; const t=String(r.t||'').trim();
      return open({from:r.k,fromT:t,q:/[?？]$/.test(t)?t:t+'?',k:t.split(/\s+/).filter(w=>w.length>=2).slice(0,3).join(', '),a:'',w:r.adm?'adm':r.li?'in':'out',biz:r.biz&&r.biz!=='-'?r.biz:''}); }
    case 'dmhnew': if(!keepOk()) return false; return open({q:'',k:'',a:'',w:'in',biz:''});
    case 'dmhedit': { if(!keepOk()) return false; const o=(D.qa||[]).find(x=>x.id===el.dataset.id); if(!o) return false; return open({id:o.id,q:o.q,k:(o.k||[]).join(', '),a:o.a,w:o.w,biz:o.biz||''}); }
    case 'dmhcancel': if(dmhDirty()&&!confirm('쓰던 답을 닫을까요? 적은 내용은 사라집니다.')) return false; U.dmhForm=null; return true;
    case 'dmhskip': case 'dmhback': { const r=D.rows.find(x=>x.k===el.dataset.k); if(!r) return false; const sk=a==='dmhskip';
      if(!confirm(sk?`「${r.t}」 질문을 넘길까요?\n처리 전 목록에서 내려가고 「넘김」에 남습니다.`:`「${r.t}」 질문을 처리 전으로 되돌릴까요?`)) return false;
      el.disabled=true; el.textContent=sk?'넘기는 중…':'되돌리는 중…';
      dmAdmApi('adminHelpSet',r.k,sk?'skip':'new').then(x=>{ S.dmAdm=x; toast(sk?'질문을 넘겼습니다':'처리 전으로 되돌렸습니다'); }).catch(e=>toast('바꾸지 못했습니다 · '+errMsgOf(e))).finally(render); return false; }
    case 'dmhdel': { const o=(D.qa||[]).find(x=>x.id===el.dataset.id); if(!o) return false;
      if(!confirm(`넣은 답 「${o.q}」을 지울까요?\n지우면 도움이가 더 이상 이 답을 보여 주지 않습니다. 되돌릴 수 없습니다.`)) return false;
      el.disabled=true; el.textContent='지우는 중…';
      dmAdmApi('adminHelpQa','del',{id:o.id}).then(x=>{ S.dmAdm=x; S.dmQaC=(x.qa||[]).map(dmQaPub); if(U.dmhForm&&U.dmhForm.id===o.id) U.dmhForm=null; toast('답을 지웠습니다'); }).catch(e=>toast('지우지 못했습니다 · '+errMsgOf(e))).finally(render); return false; }
    case 'dmhsave': { const F=U.dmhForm; if(!F||F.busy) return false; const n=dmhFormRead(), E={};
      if(!n.q) E.q='질문 이름을 적어 주세요.'; if(!n.k.split(/[,，\n]/).some(x=>x.trim())) E.k='찾을 낱말을 하나 이상 적어 주세요.'; if(!n.a) E.a='답을 적어 주세요.';
      Object.assign(F,n);
      if(Object.keys(E).length){ F.err=E; render(); setTimeout(()=>{ const i=document.getElementById('dmh-'+Object.keys(E)[0]); if(i) i.focus(); },0); return false; }
      F.err=null; F.busy=true; render();
      dmAdmApi('adminHelpQa','save',{id:F.id||'',q:n.q,k:n.k,a:n.a,w:n.w,biz:n.biz},F.from||'').then(x=>{ S.dmAdm=x; S.dmQaC=(x.qa||[]).map(dmQaPub); U.dmhForm=null; toast(F.id?'답을 고쳤습니다':'답을 넣었습니다 · 이제 도움이가 이 답을 보여 줍니다'); })
        .catch(e=>{ F.busy=false; F.err={all:'저장하지 못했습니다 · '+errMsgOf(e)}; }).finally(render); return false; }
  }
  return null; }
const dmQaPub = o => ({id:o.id,q:o.q,k:o.k,a:o.a,w:o.w,biz:o.biz});
/* 찾기 칸 · 답 글자 수: 목록만 다시 그려 입력 중 초점이 풀리지 않게 */
document.addEventListener('input',e=>{ const t=e.target; if(!t||!S.dmAdm) return;
  if(t.id==='dmh-s'){ S.ui.dmhQ=t.value; S.ui.dmhMore=30; const L=document.getElementById('dmh-list'); if(L) L.innerHTML=dmhRows(S.dmAdm); return; }
  if(t.id==='dmh-a'){ const c=document.getElementById('dmh-cnt'); if(c) c.textContent=`${t.value.length} / 600`; }
  if(/^dmh-[qka]$/.test(t.id)&&S.ui.dmhForm&&S.ui.dmhForm.err){ const k=t.id.slice(4), E=S.ui.dmhForm.err; if(E[k]){ delete E[k]; t.removeAttribute('aria-invalid'); const m=document.getElementById('dmh-e-'+k); if(m) m.remove(); } } });
