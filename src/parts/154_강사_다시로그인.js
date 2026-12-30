/* ===== 강사 로그인 만료: 화면 위에서 다시 로그인 (11.563) =====
   강사 화면의 서버 호출은 tRun 한 길로 감. 서버가 「로그인이 만료되었습니다」로 거절하면 화면은 그대로 두고 창을 띄움.
   비밀번호가 맞으면 거절됐던 호출을 그대로 다시 보냄(서버는 맨 먼저 로그인을 확인하고 거절하므로 반쯤 처리된 것이 없음).
   창을 닫으면 T_RL.out 이 켜진 채 남아, 다음 호출은 서버에 가지 않고 창부터 다시 엶. 뒤에서 조용히 받는 호출은 tRunQ(창 없음).
   창은 body 바로 아래(#trlLayer)에 그려, 화면을 다시 그려도 입력하던 비밀번호와 초점이 유지됨.
   부르는 쪽: App.html(강사 누름 처리 · teacherCall · trxTCall) · raCall(163) · ctCall(167) */
const T_RL = {on:false, out:false, busy:false, lab:'', q:[], last:null, inert:[]};
const T_RL_OUT = '로그인이 만료된 상태입니다. 다시 로그인한 뒤 이어서 진행해 주시기 바랍니다.';
const T_RL_NO = '이 창에서는 다시 로그인할 수 없습니다. 쓰던 글을 다른 곳에 복사해 둔 뒤 로그아웃하고, 로그인 화면에서 로그인해 주시기 바랍니다.';
const T_RL_ASK = /\s*(?:비밀번호가\s*)?기억나지 않으면 「[^」]*」[을를] 눌러 주세요\.?/;   /* 서버 안내 중 로그인 화면의 단추를 가리키는 문장: 이 창에는 그 단추가 없으므로 빼고, 가는 길(도움말)을 펼쳐 보임 */
const T_RL_BAD = '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>';
const tExpired = e => /만료/.test(errMsg(e));
/* lab: 하던 일 이름(「임시 저장」 등). 창의 안내와 단추 이름에 씀. 없으면 「계속」 */
function tRunAs(lab,fn,...a){ const go=()=>run(fn,TK,...a).catch(e=>{ if(tExpired(e)) T_RL.out=true; throw e; });
  if(T_RL.out) return tRlAsk(lab).then(go).finally(tRlBack);
  return go().catch(e=>{ if(!tExpired(e)) throw e; return tRlAsk(lab).then(go).finally(tRlBack); }); }
const tRun = (fn,...a) => tRunAs('',fn,...a);
const tRunQ = (fn,...a) => run(fn,TK,...a).catch(e=>{ if(tExpired(e)) T_RL.out=true; throw e; });
/* 창을 띄우고, 로그인되면 풀리고 닫으면 거절되는 약속을 돌려줌. 창이 떠 있는 동안 온 호출은 같은 창에 줄을 섬 */
function tRlAsk(lab){ T_RL.out=true; return new Promise((ok,no)=>{ T_RL.q.push({ok,no}); if(!T_RL.on) tRlOpen(lab||''); }); }
const tRlMask = p => { const d=String(p||'').replace(/\D/g,''); return d.length>=10?d.slice(0,3)+'-****-'+d.slice(-4):''; };
const tRlWho = () => { const t=(typeof tMe==='function'&&tMe())||(typeof CT_T!=='undefined'&&CT_T&&CT_T.srv&&CT_T.srv.me)||null; return t&&t.name?{name:t.name,phone:t.phone||''}:null; };
const tRlGoLab = lab => lab?`로그인하고 ${lab}`:'로그인하고 계속';
function tRlHtml(lab){ const w=tRlWho()||{name:'',phone:''}, inCt=typeof CT_T!=='undefined'&&!!CT_T&&route()==='tbp', forgot=tRoleA()?'비밀번호 초기화 요청':'비밀번호를 잊었어요';
  return `<div class="trl"><section class="trl-b" role="dialog" aria-modal="true" aria-labelledby="trl-h" aria-describedby="trl-p">
   <h2 id="trl-h">다시 로그인</h2>
   <p id="trl-p">로그인 유지 시간(6시간)이 지나 로그인이 만료되었습니다. 비밀번호를 입력하면 ${lab?`「${esc(lab)}」을 이어서 진행합니다`:'하던 작업을 이어서 진행합니다'}.</p>
   <div class="trl-ok"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>${inCt?'쓰던 글과 올린 사진은 화면에 그대로 있습니다.':'화면의 내용은 그대로 있습니다.'}</span></div>
   ${w.name?`<div class="trl-who"><span>로그인할 강사</span><span><b>${esc(w.name)}</b>${tRlMask(w.phone)?`<span class="trl-ph"> · ${tRlMask(w.phone)}</span>`:''}</span></div>`:''}
   <form class="trl-f" novalidate><label for="trl-pw">비밀번호</label>
    <input id="trl-pw" name="trl-code" type="${typeof PIN_MASK!=='undefined'&&PIN_MASK?'text':'password'}" class="pinmask" inputmode="numeric" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore maxlength="12" enterkeyhint="go" placeholder="숫자 6~12자리" aria-describedby="trl-err">
    <div id="trl-err" class="trl-err" role="alert"></div>
    <div class="trl-btns"><button type="submit" class="btn pri trl-go">${esc(tRlGoLab(lab))}</button><button type="button" class="btn trl-x" data-trl="x">닫기</button></div></form>
   <details class="trl-help"><summary>비밀번호가 기억나지 않을 때</summary><p>창을 닫고 쓰던 글을 다른 곳에 복사해 둔 뒤, 로그아웃하고 로그인 화면에서 「${forgot}」를 눌러 주시기 바랍니다.</p></details>
  </section></div>`; }
function tRlOpen(lab){ T_RL.on=true; T_RL.busy=false; T_RL.lab=lab;
  let L=document.getElementById('trlLayer'); if(!L){ L=document.createElement('div'); L.id='trlLayer'; document.body.appendChild(L); }
  L.innerHTML=tRlHtml(lab);
  T_RL.inert=[...document.body.children].filter(x=>x!==L&&!x.inert); T_RL.inert.forEach(x=>{ x.inert=true; });   /* 뒤 화면은 누르거나 Tab 으로 갈 수 없게 */
  const f=L.querySelector('form'); if(f) f.addEventListener('submit',e=>{ e.preventDefault(); tRlGo(); });
  setTimeout(()=>{ const i=document.getElementById('trl-pw'); if(i) i.focus(); },30); }
/* done: 로그인됨 → 줄 선 호출을 다시 보냄. 아니면(닫기 · Esc) 줄 선 호출을 거절하고 「만료된 상태」로 둠 */
function tRlClose(done){ const L=document.getElementById('trlLayer'), el=L&&L.firstElementChild;
  /* 나갈 때는 짧게 흐려짐(120ms). 그동안 눌리지 않고, 그 사이 다시 열리면 새 창으로 바로 바뀜 */
  if(el){ el.classList.add('out'); el.setAttribute('aria-hidden','true'); el.inert=true; setTimeout(()=>{ if(el.parentNode===L) el.remove(); },130); }
  T_RL.inert.forEach(x=>{ x.inert=false; }); T_RL.inert=[]; T_RL.on=false; T_RL.busy=false;
  const Q=T_RL.q.splice(0); if(done){ T_RL.out=false; Q.forEach(x=>x.ok()); } else Q.forEach(x=>{ const e=new Error(T_RL_OUT); e.tOut=true; x.no(e); });
  tRlBack(); }
/* 창이 닫힌 뒤 · 이어서 한 일이 끝난 뒤: 초점이 사라졌으면 창을 열게 한 단추로 되돌림 */
function tRlBack(){ setTimeout(()=>{ if(T_RL.on) return; const a=document.activeElement; if(a&&a!==document.body&&a.isConnected) return; const k=T_RL.last; if(!k) return;
  const L=[...document.querySelectorAll('[data-act="'+CSS.escape(k.act)+'"]')], b=L.find(x=>(x.dataset.id||'')===k.id&&(x.dataset.v||'')===k.v)||L[0]||document.querySelector('.bf-bar .btn');
  if(b&&!b.disabled) b.focus({preventScroll:true}); },60); }
function tRlBusy(on){ T_RL.busy=on; const L=document.getElementById('trlLayer'); if(!L) return; const b=L.querySelector('.trl-go'), i=document.getElementById('trl-pw'), x=L.querySelector('.trl-x');
  if(b){ b.disabled=on; b.innerHTML=on?'<span class="spin" aria-hidden="true"></span> 확인하는 중…':esc(tRlGoLab(T_RL.lab)); } if(i) i.readOnly=on; if(x) x.disabled=on; }
function tRlErr(m){ const e=document.getElementById('trl-err'), i=document.getElementById('trl-pw'), h=document.querySelector('#trlLayer .trl-help'), ask=!!m&&T_RL_ASK.test(m);
  if(ask){ m=m.replace(T_RL_ASK,'').trim(); if(h) h.open=true; }
  if(e) e.innerHTML=m?T_RL_BAD+'<span>'+esc(m)+'</span>':'';
  if(!i) return; if(m){ i.setAttribute('aria-invalid','true'); i.value=''; i.focus(); } else i.removeAttribute('aria-invalid'); }
function tRlGo(){ if(T_RL.busy) return; const i=document.getElementById('trl-pw'), pin=((i&&i.value)||'').trim(), w=tRlWho();
  if(!pin){ tRlErr('비밀번호를 입력해 주시기 바랍니다.'); return; }
  if(!w||!w.phone){ tRlErr(T_RL_NO); return; }
  tRlBusy(true);
  run('teacherLogin',w.name,w.phone,pin,null,tRoleA()?'asst':'').then(p=>{
    if(!p||!p.token||!p.me||p.me.id!==S.ui.tAuth){ tRlBusy(false); tRlErr(T_RL_NO); return; }   /* 비밀번호 초기화 · 명단에서 빠짐 등: 이 창에서는 처리하지 않음 */
    TK=p.token; try{ sessionStorage.setItem(TK_SS,TK); }catch(e){}
    tRlClose(true); }).catch(e=>{ tRlBusy(false); tRlErr(errMsg(e)); }); }
/* 로그아웃할 때: 만료 표시와 창을 치움 */
function tRlReset(){ if(T_RL.on) tRlClose(false); T_RL.out=false; T_RL.last=null; }
if(typeof document!=='undefined'){
  /* 창을 열게 한 단추를 기억(초점 되돌리기용). 「다시 로그인」 단추(trlopen)는 여기서 바로 처리 */
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-act]'); if(!b||b.closest('#trlLayer')) return;
    T_RL.last={act:b.dataset.act,id:b.dataset.id||'',v:b.dataset.v||''};
    if(b.dataset.act==='trlopen'){ e.preventDefault(); e.stopPropagation(); tRlAsk('').then(()=>{ render(); toast('다시 로그인했습니다'); }).catch(()=>{}); } },true);
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-trl]'); if(b&&b.dataset.trl==='x'&&!T_RL.busy) tRlClose(false); });
  document.addEventListener('input',e=>{ const t=e.target; if(t&&t.id==='trl-pw'&&t.getAttribute('aria-invalid')){ t.removeAttribute('aria-invalid'); const r=document.getElementById('trl-err'); if(r) r.innerHTML=''; } });
  /* Esc 로 닫기 · Tab 은 창 안에서만 돎 */
  document.addEventListener('keydown',e=>{ if(!T_RL.on) return; const L=document.getElementById('trlLayer'); if(!L) return;
    if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); if(!T_RL.busy) tRlClose(false); return; }
    if(e.key!=='Tab') return; const F=[...L.querySelectorAll('input,button,summary')].filter(x=>!x.disabled&&x.offsetParent!==null); if(!F.length) return;
    const a=document.activeElement, first=F[0], last=F[F.length-1];
    if(!L.contains(a)){ e.preventDefault(); first.focus(); } else if(e.shiftKey&&a===first){ e.preventDefault(); last.focus(); } else if(!e.shiftKey&&a===last){ e.preventDefault(); first.focus(); } },true);
}
