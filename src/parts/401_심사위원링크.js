/* ===== 심사위원 링크 (11.409 · 서버 2026.12.15-2) =====
   관리자: 「강사 면접 → 면접 평가」 맨 위 「심사위원 링크」에서 회차마다 링크(?j=) · 6자리 접속 코드를 만들고 바꾸고 닫음(회차 기록 r.jl).
   심사위원: 링크로 들어와 이름 · 직위 · 접속 코드를 넣으면 그 회차 면접자와 심사표만 보임(관리자 메뉴 없음). 자기 점수만 보고 씀(서버 ivJudge*).
   심사위원 화면은 관리자 화면과 같은 심사표(ivSheetHtml)를 쓰고, 그리기(render)만 jgRender 로 바꿔 끼움 */
const jlRand = (n,abc) => { const a=new Uint32Array(n); crypto.getRandomValues(a); return [...a].map(v=>abc[v%abc.length]).join(''); };
const jlUrl = r => r&&r.jl?`${window.ON_PAGES?location.origin+location.pathname:(S.webAppUrl||location.origin+location.pathname)}?j=${r.jl.t}`:'';
const jlLast = r => { const L=ivSlots(r).flatMap(d=>d.list.map(s=>s.key)).concat(ivAppsOf(r.id).filter(a=>a.slot).map(a=>a.slot)).sort(); return L.length?L[L.length-1].slice(0,10):String((r.range||{}).to||r.to||''); };
const jlOpen = r => !!(r&&r.jl&&r.jl.on)&&!(jlLast(r)&&grToday()>jlLast(r));
const jlMd = d => d?`${+d.slice(5,7)}/${+d.slice(8,10)}`:'';
function jlPanel(){ const U=S.ui, R=ivRounds().filter(ivCanScore); if(!R.length) return '';
  const r=R.find(x=>x.id===U.jlR)||R.find(x=>x.jl&&x.jl.on)||R.find(x=>x.open)||R[0], bz=U.jlBusy===r.id;
  const sel=R.length>1?`<label class="jlk-f">회차<select data-jlr="1">${R.map(x=>`<option value="${esc(x.id)}" ${x.id===r.id?'selected':''}>${esc(x.title||'(제목 없음)')}</option>`).join('')}</select></label>`:'';
  const head=`<div class="jlk-h"><h2 id="jlk-h">심사위원 링크</h2><span class="small muted">관리자 계정 없이 이 회차의 면접 평가표만 쓰는 화면입니다. 외부 심사위원에게 보내 주세요.</span></div>`;
  if(!r.jl) return `<section class="panel jlk" aria-labelledby="jlk-h">${head}<div class="jlk-row0">${sel}<span class="small muted">「${esc(r.title||'')}」 회차에는 아직 링크가 없습니다.</span><button class="btn sm pri" data-act="jlmake" data-v="${esc(r.id)}" ${bz?'disabled':''}>${bz?'만드는 중…':'심사위원 링크 만들기'}</button></div></section>`;
  const on=jlOpen(r), url=jlUrl(r), W={}; ivAppsOf(r.id).forEach(a=>Object.values(a.scores||{}).forEach(x=>{ if(x.via==='link'){ const k=ivJLab(x); W[k]=(W[k]||0)+1; } }));
  const msg=`[${orgShort(r.org||MY_ORG)}] 강사 면접 심사 안내\n회차: ${r.title||''}\n면접일: ${jlMd(ivSlots(r)[0]&&ivSlots(r)[0].d)}${jlLast(r)?' ~ '+jlMd(jlLast(r)):''}\n평가 화면: ${url}\n접속 코드는 따로 알려 드립니다. 이름 · 직위 · 접속 코드를 넣고 「평가 시작」을 누르세요.\n문의. ${smsWho()} ${smsTel()}`.replace(/ +\n/g,'\n');
  return `<section class="panel jlk" aria-labelledby="jlk-h">${head}
   <div class="jlk-row">${sel}<label class="jlk-f">링크<span class="in"><input readonly value="${esc(url)}" aria-label="심사위원 링크"><button class="btn sm" type="button" data-act="copytext" data-t="${esc(url)}">링크 복사</button></span></label>
    <label class="jlk-f jlk-code">접속 코드<span class="in"><input readonly value="${esc(r.jl.code)}" aria-label="접속 코드"><button class="btn sm" type="button" data-act="copytext" data-t="${esc(r.jl.code)}">복사</button></span></label>
    <div class="jlk-st">${on?`<span class="jlk-on"><i aria-hidden="true"></i>열림${jlLast(r)?' · '+jlMd(jlLast(r))+'까지':''}</span>`:`<span class="jlk-off">${r.jl.on?'면접 기간이 끝나 닫힘':'닫힘'}</span>`}</div></div>
   <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><div class="jlk-who"><span class="muted">이 링크로 평가한 심사위원</span>${Object.keys(W).length?Object.entries(W).map(([k,n])=>`<span class="jlk-p">${esc(k)} <b>${n}</b>명</span>`).join(''):'<span class="muted">아직 없음</span>'}</div>
    <span style="flex:1"></span><button class="btn sm" type="button" data-act="copytext" data-t="${esc(msg)}">안내 문구 복사</button><button class="btn sm danger-o" data-act="jlcode" data-v="${esc(r.id)}" ${bz?'disabled':''}>접속 코드 바꾸기</button>${r.jl.on?`<button class="btn sm danger-o" data-act="jloff" data-v="${esc(r.id)}" ${bz?'disabled':''}>링크 닫기</button>`:`<button class="btn sm" data-act="jlon" data-v="${esc(r.id)}" ${bz?'disabled':''}>다시 열기</button>`}</div>
   <div class="small muted">링크와 접속 코드는 따로 보내 주세요. 면접 마지막 날이 지나면 자동으로 닫힙니다. 코드를 바꾸면 이전 코드로는 들어올 수 없고, 들어와 있던 심사위원도 새 코드를 넣어야 합니다. 심사위원은 자기 점수만 보고, 점수는 여기 「면접 평가」에 이름별로 쌓입니다.</div></section>`; }
function jlSave(r,jl,msg){ S.ui.jlBusy=r.id; render(); Promise.resolve(ivPut({...r,jl},msg)).finally(()=>{ S.ui.jlBusy=''; render(); }); }
function jlAct(a,el){ const r=ivFind(el.dataset.v);
  switch(a){
    case 'jlmake': if(!r) return; jlSave(r,{t:jlRand(16,'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'),code:jlRand(6,'0123456789'),on:true,at:now()},'심사위원 링크를 만들었습니다'); return false;
    case 'jlcode': if(!r||!r.jl) return; if(!confirm(`「${r.title||''}」 심사위원 접속 코드를 바꿀까요?\n이전 코드로는 들어올 수 없고, 들어와 있던 심사위원도 새 코드를 넣어야 합니다.`)) return false; jlSave(r,{...r.jl,code:jlRand(6,'0123456789'),at:now()},'접속 코드를 바꿨습니다'); return false;
    case 'jloff': if(!r||!r.jl) return; if(!confirm(`「${r.title||''}」 심사위원 링크를 닫을까요?\n닫으면 심사위원이 이 링크로 들어오거나 점수를 저장할 수 없습니다.`)) return false; jlSave(r,{...r.jl,on:false},'심사위원 링크를 닫았습니다'); return false;
    case 'jlon': if(!r||!r.jl) return; jlSave(r,{...r.jl,on:true},'심사위원 링크를 다시 열었습니다'); return false;
  }
  return null; }
document.addEventListener('change',e=>{ const t=e.target; if(t&&t.dataset&&t.dataset.jlr){ S.ui.jlR=t.value; render(); } });

/* ---------- 심사위원 화면 (?j=링크) ---------- */
const JG = {t:'',info:null,err:'',busy:false,saving:false,cvs:{},draft:{}};
const jgKey = () => 'anc_jg_'+JG.t;
const jgSess = () => { try{ return JSON.parse(localStorage.getItem(jgKey())||'null'); }catch(e){ return null; } };
const jgSessSet = v => { try{ if(v) localStorage.setItem(jgKey(),JSON.stringify(v)); else localStorage.removeItem(jgKey()); }catch(e){} };
function jgList(){ const d=S.ui.ivJD; return ivAll('app').filter(a=>a.slot&&(!d||a.slot.slice(0,10)===d)).sort((a,b)=>a.slot.localeCompare(b.slot)); }
const jgDays = () => [...new Set(ivAll('app').filter(a=>a.slot).map(a=>a.slot.slice(0,10)))].sort();
function jgNext(D){ const L=jgList(), k=L.findIndex(y=>y.id===D.aid), jd=String(D.judge||'').trim(); return k<0?null:(L.slice(k+1).find(y=>!(y.scores||{})[jd])||L[k+1]||null); }
function jgPick(a){ const s=jgSess(), F=ivForms()[0], mine=(a.scores||{})[s.name]||{};
  S.ui.ivJA=a.id; S.ui.ivSc={mode:'app',aid:a.id,fid:F.id,judge:s.name,pos:s.pos||'',items:(F.items||[]).map((_,i)=>(mine.items||[])[i]??''),memo:mine.memo||'',inline:true}; }
function jgUse(d){ const s=jgSess(), L=[d.round,...(d.form?[d.form]:[]),...(d.apps||[])]; S.ivDB={list:L,loaded:true}; JG.data=d;
  const D=jgDays(), t=grToday(); if(!D.includes(S.ui.ivJD)) S.ui.ivJD=D.includes(t)?t:(D.find(x=>x>=t)||D[D.length-1]||'');
  const cur=S.ui.ivSc&&ivFind(S.ui.ivSc.aid), L2=jgList(); if(!cur||!L2.includes(cur)){ const a=L2.find(x=>!(x.scores||{})[s.name])||L2[0]; if(a) jgPick(a); else S.ui.ivSc=null; } }
function jgLoad(sess,first){ JG.busy=true; jgRender();
  return run('ivJudgeOpen',JG.t,sess.code,sess.name).then(d=>{ jgSessSet(sess); ivJudgeSet(sess.name,sess.pos||''); JG.err=''; jgUse(d); if(first) toast(`${sess.name} 심사위원님, 평가를 시작합니다`); })
    .catch(e=>{ const m=errMsg(e); if(/코드|닫힌|끝나/.test(m)){ jgSessSet(null); S.ui.ivSc=null; S.ivDB={list:[]}; } JG.err=m; if(!first) toast(m); })
    .finally(()=>{ JG.busy=false; jgRender(); }); }
function jgEntry(){ const i=JG.info||{}, s={...JG.draft,...(jgSess()||{})}, r=i.range||{};
  return `<div class="jge"><form class="jge-c" id="jg-form" aria-labelledby="jge-h" novalidate>
   <div class="jge-b">${esc(orgShort(i.org||MY_ORG))} 앵커늘봄 · 강사 면접 평가</div>
   <h1 id="jge-h">${esc(i.title||'강사 면접 평가')}</h1>
   ${i.title?`<div class="jge-m">${r.from||i.last?`<span>면접 기간 ${esc(r.from?ivDayLab(r.from):'')}${i.last?' ~ '+esc(ivDayLab(i.last)):''}</span>`:''}${i.place?`<span>${esc(i.place)}</span>`:''}</div>`:''}
   ${JG.err?`<div class="jge-err" role="alert">${esc(JG.err)}</div>`:''}
   ${JG.info?`<label><span>이름 <b class="fneed">*</b></span><input id="jg-name" autocomplete="name" placeholder="예: 김심사" value="${esc(s.name||'')}" required aria-required="true" maxlength="20"></label>
   <label><span>직위</span><input id="jg-pos" autocomplete="organization-title" placeholder="예: 연구교수 · 외부위원" value="${esc(s.pos||'')}" maxlength="20"></label>
   <label><span>접속 코드 <b class="fneed">*</b></span><input id="jg-code" class="jge-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="······" required aria-required="true"></label>
   <button class="btn pri" type="submit" ${JG.busy?'disabled':''}>${JG.busy?'확인하는 중…':'평가 시작'}</button>
   <div class="small muted">이 기기에서 입력한 점수는 위 이름으로 저장됩니다. 심사위원마다 이름을 다르게 적어 주세요.</div>`:JG.busy?'<div class="small muted">불러오는 중…</div>':''}
   ${i.contact?`<div class="jge-ft">문의. ${esc(i.contact)}</div>`:''}</form></div>`; }
/* 11.433 이력서와 심사표를 나란히: 노트북 · 가로 태블릿은 두 칸(각자 스크롤), 좁은 화면은 「이력서 | 심사표」 전환.
   면접자를 고르면 이력서를 바로 불러옴(면접자마다 한 번, JG.cvs에 둠) */
function jgCvLoad(aid){ const s=jgSess(), a=ivFind(aid); if(!s||!a||!a.hasCv||JG.cvs[aid]) return; JG.cvs[aid]={busy:true};
  run('ivJudgeCv',JG.t,s.code,aid).then(c=>{ JG.cvs[aid]={...c,busy:false}; }).catch(e=>{ JG.cvs[aid]={err:errMsg(e)}; }).finally(jgRender); }
function jgCvPane(a){ const c=JG.cvs[a.id], meta=`${a.tid?'기존 강사':'신규'} · ${esc(a.region||'')} · 희망 분야 ${esc(a.field||'-')}${a.years!==''&&a.years!=null?` · 경력 ${esc(a.years)}년`:''}`;
  const body=!a.hasCv?'<div class="jgs-empty">이력서가 아직 없습니다.</div>'
    :!c||c.busy?'<div class="jgs-empty" role="status"><span class="spin" aria-hidden="true"></span> 이력서를 불러오는 중…</div>'
    :c.err?`<div class="jgs-empty" role="alert">이력서를 불러오지 못했습니다 · ${esc(c.err)} <button class="btn sm" type="button" data-act="jgcvre" data-v="${esc(a.id)}">다시 불러오기</button></div>`
    :ivqCvHtml({name:a.name,phone:'',email:'',cv:c.cv},true,'','').replace(/<h4/g,'<h4 role="heading" aria-level="3"');
  return `<section class="jgs-pane jgs-cv" aria-labelledby="jgs-cvt"><div class="jgs-ph"><div><h2 id="jgs-cvt">${esc(a.name)} 이력서</h2><span class="small muted">${meta}</span></div><nav class="jgs-jump" aria-label="이력서 바로 가기"></nav></div><div class="jgs-body" id="jgs-cvb" tabindex="0">${body}</div></section>`; }
function jgMain(){ const s=jgSess(), d=JG.data||{}, r=d.round||{}, D=jgDays(), dd=S.ui.ivJD, L=jgList(), a=S.ui.ivSc&&ivFind(S.ui.ivSc.aid), mine=L.filter(x=>(x.scores||{})[s.name]).length, st=x=>({sent:'응답 대기',noshow:'불참'})[x.status]||'', tab=S.ui.jgTab||'sheet';
  if(a&&a.hasCv&&!JG.cvs[a.id]) setTimeout(()=>jgCvLoad(a.id),0);
  return `<header class="jg-top"><span class="jg-brand">${esc(orgShort(r.org||MY_ORG))} 앵커늘봄</span><span class="jg-rd">${esc(r.title||'')} · 강사 면접 평가</span>
   <div class="jg-me"><span>심사위원 <b>${esc(s.name)}</b>${s.pos?` · ${esc(s.pos)}`:''}</span><button class="btn sm" type="button" data-act="jgre" ${JG.busy?'disabled':''}>${JG.busy?'불러오는 중…':'새로 고침'}</button><button class="btn sm" type="button" data-act="jgout">나가기</button></div></header>
  <div class="jgs-bar"><h1 class="sr-only">강사 면접 평가</h1>${D.length>1?`<div class="jgs-days">${D.map(x=>`<button class="ivdc ${x===dd?'on':''}" type="button" data-act="jgd" data-v="${esc(x)}" aria-pressed="${x===dd}"><b>${esc(ivDayLab(x).replace(/\(.\)/,''))}</b><i>${DOWS[dowOf(x)]}${x===grToday()?' · 오늘':''}</i></button>`).join('')}</div>`:''}
   <span class="jgs-cnt"><b>${esc(dd?ivDayLab(dd):'')}</b> 면접자 ${L.length}명 · 내 입력 <b>${mine}</b>/${L.length}</span>
   ${L.length?`<div class="jgs-list" aria-label="면접자">${L.map(x=>{ const m=(x.scores||{})[s.name], on=!!(a&&x.id===a.id); return `<button class="jgs-p ${on?'on':''}" type="button" data-act="jga" data-v="${esc(x.id)}" aria-current="${on}"><span class="t">${esc(x.slot.slice(11))}</span><b>${esc(x.name)}</b>${st(x)?`<span class="small muted">${st(x)}</span>`:''}<span class="ivp ${m?'ok':'g'}">${m?esc(String(m.total))+'점':'미입력'}</span></button>`; }).join('')}</div>`:''}</div>
  ${!L.length?'<div class="jg-wrap"><div class="panel muted">이 날 평가할 면접자가 없습니다. 면접자가 일정 확인을 마치면 여기 나옵니다.</div></div>'
   :a?`<div class="jgs-seg" role="group" aria-label="보기"><button type="button" data-act="jgtab" data-v="cv" aria-pressed="${tab==='cv'}">이력서</button><button type="button" data-act="jgtab" data-v="sheet" aria-pressed="${tab==='sheet'}">심사표</button></div>
  <div class="jgs-split" data-tab="${tab}" id="jg-main">${jgCvPane(a)}<section class="jgs-pane jgs-sh" aria-label="${esc(a.name)} 심사표"><div class="jgs-body" tabindex="-1">${ivSheetHtml(S.ui.ivSc,true)}</div></section></div>`
   :'<div class="jg-wrap"><div class="panel muted">면접자를 고르세요.</div></div>'}`; }
/* 다시 그려도 같은 면접자면 두 칸의 스크롤 위치를 지킴. 이력서 소제목으로 바로 가기 단추를 만듦 */
function jgRender(){ const app=document.getElementById('app'); if(!app) return; const scY=window.scrollY, cb=document.getElementById('jgs-cvb'), sb=document.querySelector('.jgs-sh .jgs-body'), y1=cb?cb.scrollTop:0, y2=sb?sb.scrollTop:0, aid=S.ui.ivSc&&S.ui.ivSc.aid, same=!!aid&&JG.paneAid===aid;
  app.innerHTML=jgSess()&&JG.data?jgMain():jgEntry(); JG.paneAid=aid;
  const c2=document.getElementById('jgs-cvb'), s2=document.querySelector('.jgs-sh .jgs-body'); if(same){ if(c2) c2.scrollTop=y1; if(s2) s2.scrollTop=y2; }
  const nav=document.querySelector('.jgs-jump'); if(nav&&c2) nav.innerHTML=[...c2.querySelectorAll('h4')].map((h,i)=>{ h.id='jgcvh'+i; return `<button type="button" data-act="jgjump" data-v="${h.id}">${esc(h.textContent.replace(/(사항|서)$/,'').trim())}</button>`; }).join('');
  if(S.ui.ivSc&&same) window.scrollTo(0,scY); }
function jgSaveScore(el){ const D=S.ui.ivSc, s=jgSess(); if(!D||JG.saving||!s) return; D.memo=((document.getElementById('ivsc-memo')||{}).value||'').trim();
  if(!D.items.some(v=>v!==''&&v!=null)){ toast('문항 점수를 골라 주세요'); return; }
  const next=el.dataset.next?jgNext(D):null; JG.saving=true; document.querySelectorAll('[data-act="ivscsave"]').forEach(b=>{ b.disabled=true; if(b===el) b.textContent='저장 중…'; });
  run('ivJudgeSave',JG.t,s.code,s.name,s.pos||'',D.aid,D.items.slice(),D.memo).then(res=>{ const L=ivDB().list, i=L.findIndex(x=>x.id===D.aid); if(i>=0&&res&&res.app) L[i]={...L[i],...res.app};
      const a=ivFind(D.aid), tot=((a&&a.scores||{})[s.name]||{}).total; toast(`${a?a.name:''} 심사표를 저장했습니다 · ${tot}점`);
      if(next){ jgPick(next); window.scrollTo({top:0}); } else if(el.dataset.next){ toast('그날 마지막 면접자입니다'); jgPick(a); } else jgPick(a); })
    .catch(e=>{ const m=errMsg(e); toast('저장하지 못했습니다: '+m); if(/코드|닫힌|끝나/.test(m)){ jgSessSet(null); JG.err=m; } })
    .finally(()=>{ JG.saving=false; jgRender(); }); }
function judgeBoot(){ JG.t=String(document.body.dataset.token||'').trim(); document.body.classList.add('jgmode');
  S={...base({}),rows:[],contacts:{},instructors:[],ui:{role:'judge',view:'judge'}}; S.ivDB={list:[],loaded:true}; render=jgRender;   /* 이 화면은 심사위원 화면만 그림 */
  document.title='강사 면접 평가'; jgRender();
  run('ivJudgeInfo',JG.t).then(i=>{ JG.info=i; document.title=`강사 면접 평가 · ${i.title||''}`; const s=jgSess(); if(s&&s.code) return jgLoad(s,false); jgRender(); })
    .catch(e=>{ JG.err=errMsg(e); jgRender(); }); }
if(document.body&&document.body.dataset.mode==='judge'){
  /* 심사위원 화면 동작: 관리자 화면 동작보다 먼저 받아 끝냄 */
  document.addEventListener('click',e=>{ const el=e.target.closest('[data-act]'); if(!el) return; const a=el.dataset.act; if(el.classList.contains('ov')&&e.target!==el) return;
    const own=['jgre','jgout','jgd','jga','jgtab','jgjump','jgcvre','ivlv','ivscsave','ivsctodo','copytext'].includes(a); if(!own) return; if(a==='copytext') return;
    e.stopImmediatePropagation(); e.preventDefault(); const s=jgSess(), D=S.ui.ivSc;
    if(a==='jgre'&&s){ JG.cvs={}; jgLoad(s,false); }
    else if(a==='jgout'){ if(!confirm('나갈까요? 다시 들어오려면 접속 코드를 넣어야 합니다.')) return; jgSessSet(null); JG.data=null; JG.cvs={}; S.ui.ivSc=null; jgRender(); }
    else if(a==='jgd'){ S.ui.ivJD=el.dataset.v; const x=jgList().find(y=>!(y.scores||{})[s.name])||jgList()[0]; if(x) jgPick(x); jgRender(); }
    else if(a==='jga'){ const x=ivFind(el.dataset.v); if(x){ if(D) D.memo=(document.getElementById('ivsc-memo')||{}).value??D.memo; jgPick(x); jgRender(); } }
    else if(a==='jgtab'){ S.ui.jgTab=el.dataset.v; jgRender(); }
    else if(a==='jgjump'){ const h=document.getElementById(el.dataset.v), b=document.getElementById('jgs-cvb'); if(h&&b){ const narrow=getComputedStyle(b).overflowY==='visible', rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(narrow) h.scrollIntoView({block:'start',behavior:rm?'auto':'smooth'}); else b.scrollTo({top:h.getBoundingClientRect().top-b.getBoundingClientRect().top+b.scrollTop-8,behavior:rm?'auto':'smooth'}); } }
    else if(a==='jgcvre'){ delete JG.cvs[el.dataset.v]; jgCvLoad(el.dataset.v); jgRender(); }
    else if(a==='ivlv'&&D){ const i=+el.dataset.i, p=+el.dataset.p; D.items[i]=String(D.items[i])===String(p)?'':p; D.memo=(document.getElementById('ivsc-memo')||{}).value??D.memo; jgRender(); }
    else if(a==='ivscsave') jgSaveScore(el);
    else if(a==='ivsctodo'){ const t=document.querySelector('.sx-it.todo'); if(t){ t.scrollIntoView({block:'center'}); const b=t.querySelector('.sx-c'); if(b) b.focus({preventScroll:true}); } }
  },true);
  document.addEventListener('submit',e=>{ if(e.target.id!=='jg-form') return; e.preventDefault(); const v=id=>((document.getElementById(id)||{}).value||'').trim(), name=v('jg-name'), pos=v('jg-pos'), code=v('jg-code').replace(/\D/g,'');
    if(!name){ JG.err='이름을 적어 주세요'; jgRender(); document.getElementById('jg-name').focus(); return; } if(code.length!==6){ JG.err='접속 코드 6자리를 넣어 주세요'; jgRender(); const c=document.getElementById('jg-code'); if(c) c.focus(); return; }
    JG.draft={name,pos}; jgLoad({name,pos,code},true); });
}
