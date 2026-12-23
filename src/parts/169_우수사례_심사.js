/* ───────── 우수사례 공모 · 서면 심사 (11.503) ─────────
   심사위원: 링크(?bj=토큰)로 들어와 이름 · 직위 · 6자리 접속 코드를 넣음 → 왼쪽 접수 목록 · 가운데 포스터(블라인드) · 오른쪽 심사표.
   심사표는 붙임 4 그대로: 6개 항목 우수 · 보통 · 미흡, 분야 발표자 추천, 의견. 저장하면 합계가 서버에서 계산됨.
   운영: 「우수사례 공모」 단계 2 「서면 심사」에서 링크 · 접속 코드 · 안내 문구 · 심사 진행(심사위원별 완료 건수)을 봄.
   서버: bpJudgeInfo · bpJudgeOpen · bpJudgeImg · bpJudgeSave · adminBpJl */
const BP_Q = [['1','수업 설계·운영',15,'강사가 바꾼 수업 방법·교구·운영이 구체적이고 전문적인가','③ 개선','강사 전문성'],['2','교육적 효과',15,'학생의 참여·태도 변화가 관찰·결과물 등 근거와 함께 제시되었는가','④ 변화'],['3','창의성·차별성',10,'기존 수업과 차별화된 방법·전략이 있는가','③ 개선'],
  ['4','운영 충실성',25,'계획한 차시를 안정적으로 운영하고, 학생 반응을 반영해 수업을 개선했는가','운영 기간 · ② → ③','성실도'],['5','자료 충실성',25,'양식과 글자 수를 지키고, 내용에 맞는 수업 사진을 갖추었는가','⑦ 사진','운영 협조도'],['6','확산·공유',10,'다른 강사·학교가 바로 적용할 수 있는 방법을 제시했는가','⑤ 바람 · ⑥ TIP','참여도']];
const BP_PTS = [[15,9,3],[15,9,3],[10,6,2],[25,15,5],[25,15,5],[10,6,2]];
const BP_LV = ['우수','보통','미흡'];
const bpTot = it => (it||[]).reduce((s,v,i)=>s+(v>=0&&BP_PTS[i]?BP_PTS[i][v]:0),0);

/* ── 운영 화면: 단계 2 서면 심사 ── */
const bpJlUrl = jl => jl?`${location.origin+location.pathname.replace(/[^/]*$/,'')}app.html?bj=${jl.t}`:'';
function bpJudges(){ const m=new Map(), ok=(BP_A.list||[]).filter(o=>o.st==='ok'&&!o.test);
  (BP_A.list||[]).filter(o=>!o.test).forEach(o=>Object.values(o.sc||{}).forEach(s=>{ if(!m.has(s.by)) m.set(s.by,{by:s.by,pos:s.pos||'',done:0,part:0,last:''}); const j=m.get(s.by); if(o.st==='ok'){ if(s.done) j.done++; else j.part++; } if(String(s.at)>j.last) j.last=s.at; }));
  return {list:[...m.values()].sort((a,b)=>a.by.localeCompare(b.by,'ko')), n:ok.length}; }
function bpJlMsg(c){ const jl=c.jl||{}, op=(S.ops||{}); return `[호서대학교 ANCHOR 늘봄총괄센터] ${c.title} 서면 심사 안내\n심사 기간: ${bpDt(c.jFrom)}${bpYoil(c.jFrom)} ~ ${bpDt(c.jTo)}${bpYoil(c.jTo)}\n심사 화면: ${bpJlUrl(jl)}\n접속 코드: ${jl.code||''}\n이름 · 직위 · 접속 코드를 넣고 「심사 시작」을 누르시기 바랍니다.\n문의. ${[op.name,op.pos,op.phone].filter(Boolean).join(' ')}`.trim(); }
function bpJudgePanel(){ const c=BP_A.cfg, jl=c.jl, U=S.ui, busy=U.bpJlBusy, J=bpJudges(), sp=l=>`<span class="spin" aria-hidden="true"></span> ${l}`;
  const link=!jl?`<div class="bp-jl0"><p>심사위원 링크를 만들면 링크 주소와 6자리 접속 코드가 생깁니다. 심사위원에게 함께 보내시기 바랍니다.</p><button type="button" class="btn pri" data-act="bpjl" data-v="make" ${busy?'disabled':''}>${busy==='make'?sp('만드는 중…'):'심사위원 링크 만들기'}</button></div>`
    :`<div class="bp-jl"><div class="bp-jlr"><span class="bp-jll">링크</span><span class="bp-jlv" translate="no">${esc(bpJlUrl(jl))}</span><button type="button" class="btn sm" data-act="copytext" data-t="${esc(bpJlUrl(jl))}">복사<span class="sr-only"> 링크</span></button></div>
      <div class="bp-jlr"><span class="bp-jll">접속 코드</span><span class="bp-jlv bp-code" translate="no" aria-label="접속 코드 ${esc(String(jl.code).split('').join(' '))}">${esc(jl.code)}</span><button type="button" class="btn sm" data-act="copytext" data-t="${esc(jl.code)}">복사<span class="sr-only"> 접속 코드</span></button></div>
      <div class="bp-jlr"><span class="bp-jll">상태</span><span class="bp-jlv">${jl.on?'<span class="ba-st ok">열림</span>':'<span class="ba-st drf">닫힘</span>'} <span class="small muted">· ${bpDt(c.jTo)} 지나면 자동으로 닫힙니다</span></span></div>
      <div class="ba-act"><button type="button" class="btn pri" data-act="copytext" data-t="${esc(bpJlMsg(c))}">안내 문구 복사</button><span class="bp-sp"></span>
       <button type="button" class="btn ghost" data-act="bpjl" data-v="code" ${busy?'disabled':''}>${busy==='code'?sp('바꾸는 중…'):'접속 코드 바꾸기…'}</button>
       ${jl.on?`<button type="button" class="btn ghost dz" data-act="bpjl" data-v="off" ${busy?'disabled':''}>${busy==='off'?sp('닫는 중…'):'링크 닫기…'}</button>`:`<button type="button" class="btn" data-act="bpjl" data-v="on" ${busy?'disabled':''}>${busy==='on'?sp('여는 중…'):'다시 열기'}</button>`}</div></div>`;
  const prog=J.list.length?`<div class="ba-tw" tabindex="0" role="region" aria-label="심사위원별 진행"><table class="ba-t noenh"><thead><tr><th scope="col">심사위원</th><th scope="col">직위</th><th scope="col">심사 완료</th><th scope="col">작성 중</th><th scope="col">마지막 저장</th></tr></thead><tbody>${J.list.map(j=>`<tr><td><b>${esc(j.by)}</b></td><td>${esc(j.pos||'-')}</td><td class="no"><b>${j.done}</b> / ${J.n}${j.done>=J.n&&J.n?' <span class="ba-st ok">완료</span>':''}</td><td class="no">${j.part||'-'}</td><td class="no">${bpAt(j.last)}</td></tr>`).join('')}</tbody></table></div>`
    :'<div class="bp-empty">아직 심사를 시작한 심사위원이 없습니다.</div>';
  return `<section class="ba-card" aria-labelledby="bp-jh"><div class="ba-hd"><div><h2 id="bp-jh">심사위원 링크</h2><p>「요건 확인」한 사례 ${J.n}건이 심사 대상입니다. 강사 이름 · 학교 · 강사 사진은 심사위원에게 보이지 않습니다.</p></div></div>${link}</section>
   <section class="ba-card" aria-labelledby="bp-jph"><div class="ba-hd"><div><h2 id="bp-jph">심사 진행</h2><p>심사위원이 적은 이름별로 모읍니다. 같은 사람은 같은 이름으로 들어와야 합니다.</p></div></div>${prog}</section>`; }
function bpJlAct(op){ const U=S.ui;
  const ask={code:'접속 코드를 바꿀까요?\n이전 코드로는 들어올 수 없고, 들어와 있던 심사위원도 새 코드를 넣어야 합니다.',off:'심사위원 링크를 닫을까요?\n심사위원이 들어올 수 없고, 쓰던 화면에서도 저장이 되지 않습니다.'}[op];
  if(ask&&!confirm(ask)) return; U.bpJlBusy=op; render();
  run('adminBpJl',ADMIN_KEY,op).then(d=>{ BP_A=d; U.bpJlBusy=''; render(); toast({make:'심사위원 링크를 만들었습니다',code:'접속 코드를 바꿨습니다',off:'링크를 닫았습니다',on:'링크를 다시 열었습니다'}[op]); }).catch(e=>{ U.bpJlBusy=''; render(); toast(errMsg(e)); }); }

/* ── 심사위원 화면 ── */
const BJ = {t:'', info:null, data:null, err:'', busy:false, img:new Map(), cur:'', draft:null, saving:false, draftIn:null};
const bjKey = () => 'anc_bj_'+BJ.t;
const bjSess = () => { try{ return JSON.parse(localStorage.getItem(bjKey())||'null'); }catch(e){ return null; } };
const bjSessSet = v => { try{ if(v) localStorage.setItem(bjKey(),JSON.stringify(v)); else localStorage.removeItem(bjKey()); }catch(e){} };
const bjCase = id => ((BJ.data||{}).list||[]).find(o=>o.id===id)||null;
const bjDone = o => !!(o&&o.mine&&o.mine.done);
function bjPick(id){ const o=bjCase(id); if(!o) return; BJ.cur=id; const m=o.mine||{}; BJ.draft={id, items:(m.items||[-1,-1,-1,-1,-1,-1]).slice(), rec:!!m.rec, memo:m.memo||''}; bjImg(id); }
const bjDirty = () => { const D=BJ.draft, o=D&&bjCase(D.id); if(!o) return false; const m=o.mine||{items:[-1,-1,-1,-1,-1,-1],rec:false,memo:''}; const mm=document.getElementById('bj-memo'); if(mm) D.memo=mm.value; return JSON.stringify([D.items,D.rec,D.memo.trim()])!==JSON.stringify([m.items||[-1,-1,-1,-1,-1,-1],!!m.rec,String(m.memo||'').trim()]); };
function bjImg(id){ const s=bjSess(); if(!s||BJ.img.has(id)) return; BJ.img.set(id,null);
  run('bpJudgeImg',BJ.t,s.code,id).then(d=>{ BJ.img.set(id,d||{ph:[]}); if(BJ.cur===id) bjRender(); }).catch(e=>{ BJ.img.delete(id); toast('사진을 불러오지 못했습니다: '+errMsg(e)); }); }
function bjLoad(sess,first){ BJ.busy=true; bjRender();
  return run('bpJudgeOpen',BJ.t,sess.code,sess.name).then(d=>{ bjSessSet(sess); BJ.err=''; BJ.data=d; const L=d.list||[];
      if(!bjCase(BJ.cur)){ const x=L.find(o=>!bjDone(o))||L[0]; if(x) bjPick(x.id); else { BJ.cur=''; BJ.draft=null; } } else if(!bjDirty()) bjPick(BJ.cur);
      if(first) toast(`${sess.name} 심사위원님, 심사를 시작합니다`); })
    .catch(e=>{ const m=errMsg(e); if(/코드|닫힌|끝나/.test(m)){ bjSessSet(null); BJ.data=null; } BJ.err=m; if(!first) toast(m); })
    .finally(()=>{ BJ.busy=false; bjRender(); }); }
function bjEntry(){ const i=BJ.info||{}, s={...(BJ.draftIn||{}),...(bjSess()||{})};
  return `<div class="jge"><form class="jge-c" id="bj-form" aria-labelledby="bj-eh" novalidate>
   <div class="jge-b">호서대학교 ANCHOR 늘봄총괄센터 · 서면 심사</div>
   <h1 id="bj-eh">${esc(i.title||'강사 현장 우수사례 서면 심사')}</h1>
   ${i.jFrom?`<div class="jge-m"><span>심사 기간 ${bpDt(i.jFrom)}${bpYoil(i.jFrom)} ~ ${bpDt(i.jTo)}${bpYoil(i.jTo)}</span></div>`:''}
   ${BJ.err?`<div class="jge-err" role="alert">${esc(BJ.err)}</div>`:''}
   ${BJ.info?`<label><span>이름 <b class="fneed">*</b></span><input id="bj-name" autocomplete="name" placeholder="예: 김심사" value="${esc(s.name||'')}" required aria-required="true" maxlength="20"></label>
   <label><span>직위</span><input id="bj-pos" autocomplete="organization-title" placeholder="예: 교수 · 외부위원" value="${esc(s.pos||'')}" maxlength="20"></label>
   <label><span>접속 코드 <b class="fneed">*</b></span><input id="bj-code" class="jge-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="······" required aria-required="true"></label>
   <button class="btn pri" type="submit" ${BJ.busy?'disabled':''}>${BJ.busy?'<span class="spin" aria-hidden="true"></span> 확인하는 중…':'심사 시작'}</button>
   <div class="small muted">입력한 점수는 위 이름으로 저장됩니다. 다시 들어올 때도 같은 이름을 적어 주시기 바랍니다.</div>`:BJ.busy||!BJ.err?'<div class="small muted"><span class="spin" aria-hidden="true"></span> 불러오는 중…</div>':''}
   ${i.contact?`<div class="jge-ft">문의. ${esc(i.contact)}</div>`:''}</form></div>`; }
function bjSheet(o){ const D=BJ.draft, n=D.items.filter(v=>v>=0).length, tot=bpTot(D.items), sv=BJ.saving;
  const q=([no,t,mx,ind,ref,area],i)=>`${area?`<div class="bj-area">${area}</div>`:''}<fieldset class="bj-it${D.items[i]>=0?' done':''}"><legend class="bj-q"><span class="no" aria-hidden="true">${no}</span><span><b>${t} <small>${mx}점</small></b><span class="bj-ind">${ind} <em>[${ref}]</em></span></span></legend>
    <div class="bj-seg">${BP_LV.map((l,k)=>`<label><input type="radio" name="bjq${i}" value="${k}" data-bjq="${i}"${D.items[i]===k?' checked':''}><span><b>${l}</b><small>${BP_PTS[i][k]}점</small></span></label>`).join('')}</div></fieldset>`;
  return `<section class="bj-pn bj-sc" aria-labelledby="bj-sh"><h2 id="bj-sh">심사표 <span class="bj-sub">항목마다 하나씩 · 6개 중 ${n}개</span></h2>
   <div class="bj-scb">${BP_Q.map(q).join('')}
    <div class="bj-op"><label class="bj-rc"><input type="checkbox" id="bj-rec"${D.rec?' checked':''}><span><b>분야 발표자로 추천</b><span class="small muted">추천받은 사례 중 분야별 평균 최고점이 분야 대표가 됩니다</span></span></label>
     <label for="bj-memo" class="bj-ml">의견 <span class="small muted">(선택)</span></label><textarea id="bj-memo" rows="3" maxlength="500" placeholder="이 사례에 대한 의견…">${esc(D.memo||'')}</textarea></div></div>
   <div class="bj-ft"><span class="bj-tot" aria-live="polite">합계 <b>${tot}</b> / 100점${n<6?` · ${6-n}개 남음`:''}</span><div class="bf-row"><button type="button" class="btn" data-act="bjsave" ${sv?'disabled':''}>${sv==='one'?'<span class="spin" aria-hidden="true"></span> 저장 중…':'저장'}</button><button type="button" class="btn pri" data-act="bjsave" data-next="1" ${sv?'disabled':''}>${sv==='next'?'<span class="spin" aria-hidden="true"></span> 저장 중…':'저장하고 다음 사례'}</button></div></div></section>`; }
function bjMain(){ const s=bjSess(), d=BJ.data||{}, L=d.list||[], c=d.cfg||{}, done=L.filter(bjDone).length, o=bjCase(BJ.cur), im=o?BJ.img.get(o.id):null;
  const st=x=>bjDone(x)?`심사 완료 · ${x.mine.total}점`:x.mine?'작성 중':'아직';
  const D=o?{...o.d, field:o.field, name:'○○○', school:'', ptitle:c.title}:null;
  return `<div class="bj"><header class="bj-hd"><div><h1>${esc(c.title||'')} · 서면 심사</h1><p>심사위원 <b>${esc(s.name)}</b>${s.pos?` · ${esc(s.pos)}`:''} · 심사 기간 ${bpDt(c.jFrom)} ~ ${bpDt(c.jTo)}</p></div>
   <div class="bj-pr"><span>심사 ${done} / ${L.length}건</span><span class="bj-bar" aria-hidden="true"><i style="width:${L.length?Math.round(done/L.length*100):0}%"></i></span>
    <details class="bj-rule"><summary class="btn sm">심사 기준</summary><div class="bj-rulb"><ul><li>항목마다 우수 · 보통 · 미흡 중 하나를 고릅니다. 합계는 100점입니다.</li><li>[ ]는 제출양식에서 볼 칸입니다.</li><li>우수사례: 심사위원 평균 상위 20명을 선정합니다.</li><li>발표자: 심사위원 1명 이상이 추천한 사례 중 분야별 평균 최고점을 분야 대표로 정하고, 분야 대표 중 평균이 높은 5명을 선정합니다.</li><li>동점이면 강사 전문성(1~3번), 그다음 성실도(4번) 순입니다. 평균 60점 미만은 제외합니다.</li></ul></div></details>
    <button type="button" class="btn sm" data-act="bjre" ${BJ.busy?'disabled':''}>${BJ.busy?'<span class="spin" aria-hidden="true"></span> 불러오는 중…':'새로 고침'}</button><button type="button" class="btn sm" data-act="bjout">나가기</button></div></header>
  ${!L.length?'<div class="bj-g1"><div class="bp-empty">아직 심사할 사례가 없습니다. 센터에서 요건 확인을 마치면 여기에 보입니다.</div></div>'
   :`<div class="bj-g"><nav class="bj-pn bj-l" aria-labelledby="bj-lh"><h2 id="bj-lh">접수 ${L.length}건 <span class="bj-sub">완료 ${done}</span></h2><ul>${L.map(x=>`<li><button type="button" class="bj-c" data-act="bjpick" data-v="${esc(x.id)}"${x.id===BJ.cur?' aria-current="true"':''}><span class="n">${esc(x.no)}</span><span class="t">${esc((x.d||{}).title||'')}</span><span class="m">${esc(bpFShort(x.field))} · ${st(x)}</span></button></li>`).join('')}</ul></nav>
    ${o?`<section class="bj-pn bj-pv" aria-labelledby="bj-ph"><h2 id="bj-ph"><span>${esc(o.no)} · ${esc(bpFShort(o.field))} · ${esc((o.d||{}).title||'')}</span><button type="button" class="btn sm" data-act="bjbig" ${im?'':'disabled'}>크게 보기</button></h2>
      <div class="bj-pvb"><div class="bp-pvw" aria-hidden="true">${bpPoster(D,{ph:im?im.ph:[],tph:''},false)}</div>${im?'':'<div class="bp-pvl"><span class="spin" aria-hidden="true"></span> 사진 불러오는 중…</div>'}</div>
      <details class="bj-txt"><summary>제출 내용 글로 보기</summary>${bjText(o)}</details></section>${bjSheet(o)}`:''}</div>`}
  ${BJ.big&&o&&im?`<div class="bp-big" role="dialog" aria-modal="true" aria-label="${esc(o.no)} 포스터 크게 보기"><div class="bp-bigb"><button type="button" class="btn sm" data-act="bjbigx">닫기</button><div class="bp-pvw">${bpPoster(D,{ph:im.ph,tph:''},false)}</div></div></div>`:''}</div>`; }
function bjText(o){ const d=o.d||{}, r=(l,v)=>String(v||'').trim()?`<dt>${l}</dt><dd>${esc(String(v).trim()).replace(/\n+/g,'<br>')}</dd>`:'';
  return `<dl class="bj-dl">${r('프로그램',d.prog)}${r('운영 대상',d.target)}${r('운영 기간',d.period)}${r('① 제목',d.title)}${r('한 줄 요약',d.sum)}${r('키워드',(d.kw||[]).filter(Boolean).map(k=>'#'+k).join(' '))}${r('② 문제 상황',d.prob)}
   ${(d.imp||[]).filter(x=>x&&(x[0]||x[1])).map((x,i)=>r(`③ 개선 ${i+1}`,`${x[0]} → ${x[1]}`)).join('')}${r('④ 학생 변화',d.chg)}${r('학생의 한마디',d.quote)}${r('학교 반응',d.sch)}${r('⑤ 바라는 점',d.wish)}${(d.tips||[]).filter(Boolean).map((t,i)=>r(`⑥ TIP ${i+1}`,t)).join('')}${r('⑦ 사진',`${o.nph}장`)}</dl>`; }
function bjRender(){ const app=document.getElementById('app'); if(!app) return; const pv=document.querySelector('.bj-scb'), y=pv?pv.scrollTop:0, cur=BJ.cur;
  app.innerHTML=bjSess()&&BJ.data?bjMain():bjEntry();
  const p2=document.querySelector('.bj-scb'); if(p2&&cur===BJ.shown) p2.scrollTop=y; BJ.shown=cur; bpPvScale(); }
function bjSave(next){ const D=BJ.draft, s=bjSess(); if(!D||BJ.saving||!s) return; const m=document.getElementById('bj-memo'); if(m) D.memo=m.value;
  if(D.items.every(v=>v<0)){ toast('항목을 하나 이상 골라 주시기 바랍니다'); return; }
  const L=BJ.data.list, k=L.findIndex(x=>x.id===D.id), nx=next?(L.slice(k+1).find(x=>!bjDone(x))||L.find(x=>!bjDone(x)&&x.id!==D.id)||null):null;
  BJ.saving=next?'next':'one'; bjRender();
  run('bpJudgeSave',BJ.t,s.code,s.name,s.pos||'',D.id,D.items.slice(),!!D.rec,D.memo).then(r=>{ if(k>=0) L[k]={...L[k],...r}; toast(`${r.no} 심사표를 저장했습니다 · ${r.mine.total}점${r.mine.done?'':' (작성 중)'}`);
      if(next){ if(nx){ bjPick(nx.id); window.scrollTo({top:0}); } else toast('모든 사례의 심사를 마쳤습니다'); } else bjPick(D.id); })
    .catch(e=>{ const msg=errMsg(e); toast('저장하지 못했습니다: '+msg); if(/코드|닫힌|끝나/.test(msg)){ bjSessSet(null); BJ.err=msg; BJ.data=null; } })
    .finally(()=>{ BJ.saving=false; bjRender(); }); }
function bpjBoot(){ BJ.t=String(document.body.dataset.token||'').trim(); document.body.classList.add('bjmode');
  S={...base({}),rows:[],contacts:{},instructors:[],ui:{role:'bpjudge',view:'bpjudge'}}; render=bjRender; bgRender=bjRender;
  document.title='우수사례 서면 심사'; bjRender();
  run('bpJudgeInfo',BJ.t).then(i=>{ BJ.info=i; document.title=`우수사례 서면 심사 · ${i.title||''}`; const s=bjSess(); if(s&&s.code) return bjLoad(s,false); bjRender(); })
    .catch(e=>{ BJ.err=errMsg(e); bjRender(); }); }
if(document.body&&document.body.dataset.mode==='bpjudge'){
  document.addEventListener('click',e=>{ const el=e.target.closest('[data-act]'); if(!el) return; const a=el.dataset.act;
    if(!['bjre','bjout','bjpick','bjsave','bjbig','bjbigx'].includes(a)) return; e.stopImmediatePropagation(); e.preventDefault();
    if(a==='bjre'){ const s=bjSess(); if(bjDirty()&&!confirm('저장하지 않은 점수가 있습니다. 새로 불러오면 지워집니다. 계속할까요?')) return; BJ.img.clear(); if(s){ BJ.cur=''; bjLoad(s,false); } }
    else if(a==='bjout'){ if(!confirm(bjDirty()?'저장하지 않은 점수가 있습니다. 저장하지 않고 나갈까요?':'나갈까요? 다시 들어오려면 접속 코드를 넣어야 합니다.')) return; bjSessSet(null); BJ.data=null; BJ.cur=''; BJ.draft=null; bjRender(); }
    else if(a==='bjpick'){ if(el.dataset.v===BJ.cur) return; if(bjDirty()&&!confirm('저장하지 않은 점수가 있습니다. 저장하지 않고 다른 사례로 갈까요?')) return; bjPick(el.dataset.v); bjRender(); const h=document.getElementById('bj-sh'); if(h&&matchMedia('(max-width:1024px)').matches){ const pv=document.getElementById('bj-ph'); if(pv) pv.scrollIntoView({block:'start'}); } }
    else if(a==='bjsave') bjSave(!!el.dataset.next);
    else if(a==='bjbig'){ BJ.big=true; bjRender(); const b=document.querySelector('[data-act=bjbigx]'); if(b) b.focus(); }
    else if(a==='bjbigx'){ BJ.big=false; bjRender(); const b=document.querySelector('[data-act=bjbig]'); if(b) b.focus(); }
  },true);
  document.addEventListener('click',e=>{ if(BJ.big&&e.target.classList&&e.target.classList.contains('bp-big')){ BJ.big=false; bjRender(); } });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&BJ.big){ BJ.big=false; bjRender(); } });
  document.addEventListener('change',e=>{ const t=e.target, D=BJ.draft; if(!D) return;
    if(t.dataset&&t.dataset.bjq!=null){ const m=document.getElementById('bj-memo'); if(m) D.memo=m.value; D.items[+t.dataset.bjq]=+t.value; const f=t.closest('.bj-it'); if(f) f.classList.add('done');
      const tt=document.querySelector('.bj-tot'), n=D.items.filter(v=>v>=0).length; if(tt) tt.innerHTML=`합계 <b>${bpTot(D.items)}</b> / 100점${n<6?` · ${6-n}개 남음`:''}`; const sb=document.querySelector('#bj-sh .bj-sub'); if(sb) sb.textContent=`항목마다 하나씩 · 6개 중 ${n}개`; }
    if(t.id==='bj-rec') D.rec=t.checked; });
  document.addEventListener('submit',e=>{ if(e.target.id!=='bj-form') return; e.preventDefault(); const v=id=>((document.getElementById(id)||{}).value||'').trim(), name=v('bj-name'), pos=v('bj-pos'), code=v('bj-code').replace(/\D/g,'');
    if(!name){ BJ.err='이름을 적어 주시기 바랍니다'; bjRender(); document.getElementById('bj-name').focus(); return; }
    if(code.length!==6){ BJ.draftIn={name,pos}; BJ.err='접속 코드 6자리를 넣어 주시기 바랍니다'; bjRender(); const c=document.getElementById('bj-code'); if(c) c.focus(); return; }
    BJ.draftIn={name,pos}; bjLoad({name,pos,code},true); });
  window.addEventListener('beforeunload',e=>{ if(bjDirty()){ e.preventDefault(); e.returnValue=''; } });
}
