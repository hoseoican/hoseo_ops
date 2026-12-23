/* ===== 문의 · 요청 › 시스템 개선 요청 (11.430) · 관리자만 =====
   사업 · 대학 관리자 누구나 운영 관리 화면의 불편 · 오류 · 필요한 기능을 남기고, 총괄 관리자가 답변 · 상태 · 반영한 판을 정함.
   요청 {id, st new 접수 | ing 검토 중 | plan 반영 예정 | done 반영 완료 | hold 보류, biz, bizName, org, by, byId, at, upd, t 제목, x 내용,
         menu 화면 키, kind bug · imp · new · txt, pri block · hard · nice, imgs [드라이브 파일 ID], ver 반영한 판, msgs [{who sys | req, name, text, at}]}
   서버 adminReqList · adminReqNew · adminReqMsg · adminReqSet · adminReqImg (2026.12.17-2). 시연 화면은 rqApi 가 화면 안에서만 흉내(App.html 이 서버로 바꿈)
   모든 관리자가 모든 요청을 봄(같은 요청을 여러 번 올리지 않게). 상태 · 판은 총괄만, 덧붙이기는 요청한 사람 · 총괄 */
const RQ = {busy:null, prev:'', img:{}, more:30};
const RQ_KIND = [['bug','오류 · 고장'],['imp','불편 · 개선'],['new','새 기능'],['txt','문구 · 표시']];
const RQ_PRI = [['block','업무가 막힘'],['hard','불편함'],['nice','있으면 좋음']];
const RQ_ST = {new:'접수',ing:'검토 중',plan:'반영 예정',done:'반영 완료',hold:'보류'};
/* 화면 고르기(11.449): 메뉴 이름에 번호 · 태그가 섞여 있어(<span class="tno">) 글자만 꺼냄. 왼쪽 메뉴 묶음 순서, 없어진 메뉴(MENU_GONE)는 고르기에서 뺌.
   예전 요청에 남은 메뉴 키(접속 승인 등)는 이름만 그대로 보여 줌 */
const rqRouteL = k => String(((ROUTES.admin||[]).find(x=>x[0]===k)||[])[1]||'').replace(/<[^>]+>/g,'').replace(/^\d+\s*/,'').trim();
const rqMenus = () => NAV_GROUPS.flatMap(g=>g[1]).filter(k=>k!=='inq'&&!MENU_GONE.includes(k)).map(k=>[k,rqRouteL(k)||k]).concat([['inq','문의 · 요청'],['etc','기타 · 전체']]);
const rqMenuL = k => (rqMenus().find(x=>x[0]===k)||[])[1] || rqRouteL(k) || '기타';
const rqLab = (L,k) => (L.find(x=>x[0]===k)||['',''])[1];
const rqMaster = () => S.rqMe ? !!S.rqMe.master : S.isMaster!==false&&!S.adminOrg;
const rqMine = q => !!(S.rqMe&&q.byId&&q.byId===S.rqMe.id);
const rqSeenGet = () => { try{ return JSON.parse(localStorage.getItem('anc_rqSeen')||'{}'); }catch(e){ return {}; } };
const rqLastSys = q => [...(q.msgs||[])].reverse().find(m=>m.who==='sys');
/* 메뉴 숫자: 총괄 = 접수 상태, 그 밖 = 내 요청에 아직 안 본 답변 */
const rqBadgeN = () => { const L=S.rqs||[]; if(rqMaster()) return L.filter(q=>q.st==='new').length; const sn=rqSeenGet(); return L.filter(q=>rqMine(q)&&(m=>m&&String(m.at)>String(sn[q.id]||''))(rqLastSys(q))).length; };
const rqSeenMark = q => { const m=rqLastSys(q); if(!m||!rqMine(q)) return; const sn=rqSeenGet(); sn[q.id]=m.at; try{ localStorage.setItem('anc_rqSeen',JSON.stringify(sn)); }catch(e){} };
/* 시연: 화면에만 저장 */
function rqApi(fn,...a){ const L=S.rqDemo=S.rqDemo||[], at=new Date(Date.now()+9*36e5).toISOString().replace('T',' ').slice(0,19), me={master:rqMaster(),id:S.adminOrg?'demo-org':'master',biz:'',bizName:bizName(),org:S.adminOrg||'',name:S.adminOrg?(S.adminName||'관리자'):'총괄 관리자'};
  const find=id=>{ const q=L.find(x=>x.id===id); if(!q) throw new Error('요청을 찾지 못했습니다'); return q; };
  try{
    if(fn==='adminReqNew'){ const d=a[0]; L.unshift({id:'rq'+Date.now().toString(36),st:'new',biz:'',bizName:me.bizName,org:me.org,by:me.name,byId:me.id,at,upd:at,t:d.t,x:d.x,menu:d.menu,kind:d.kind,pri:d.pri,imgs:(d.imgs||[]).map((u,i)=>{ RQ.img['demo'+i+at]=u; return 'demo'+i+at; }),ver:'',msgs:[]}); }
    if(fn==='adminReqMsg'){ const q=find(a[0]); q.msgs.push({who:me.master?'sys':'req',name:me.name,text:a[1],at}); q.upd=at; }
    if(fn==='adminReqSet'){ const q=find(a[0]); q.st=a[1]; q.ver=a[2]||''; if(a[3]) q.msgs.push({who:'sys',name:me.name,text:a[3],at}); q.upd=at; }
    if(fn==='adminReqImg') return new Promise(ok=>setTimeout(()=>ok({mime:'image/jpeg',b64:String(RQ.img[a[0]]||'').split(',')[1]||''}),200));
  }catch(e){ return Promise.reject(e); }
  return new Promise(ok=>setTimeout(()=>ok({list:JSON.parse(JSON.stringify(L)),me}),300)); }
function rqLoad(force){ if(S.rqs&&!force) return Promise.resolve(S.rqs); if(RQ.busy) return RQ.busy;
  RQ.busy=rqApi('adminReqList').then(r=>{ S.rqs=r.list||[]; S.rqMe=r.me||null; return S.rqs; }).catch(e=>{ S.rqs=S.rqs||[]; S.rqErr=(e&&e.message)||String(e); return S.rqs; }).finally(()=>{ RQ.busy=null; if(S.ui.role==='admin') render(); });
  return RQ.busy; }
const rqTake = r => { S.rqs=r.list||[]; S.rqMe=r.me||S.rqMe; };
/* 캡처: 긴 변 1600px · JPEG 로 줄여 data URL */
function rqShrink(file){ return new Promise((ok,no)=>{ if(!String(file.type||'').indexOf('image')===0){ no(new Error('그림 파일만 붙일 수 있습니다')); return; }
  const u=URL.createObjectURL(file), im=new Image(); im.onload=()=>{ const k=Math.min(1,1600/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k);
    const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u);
    let d=c.toDataURL('image/jpeg',.82); if(d.length>1100000) d=c.toDataURL('image/jpeg',.6); ok(d); };
  im.onerror=()=>{ URL.revokeObjectURL(u); no(new Error('그림을 읽지 못했습니다')); }; im.src=u; }); }
function rqAddFiles(files){ const f=S.ui.rqNew; if(!f) return; const L=[...files].filter(x=>String(x.type||'').indexOf('image')===0); if(!L.length) return;
  const room=3-(f.imgs||[]).length; if(room<=0){ toast('캡처는 3장까지 붙일 수 있습니다'); return; }
  if(L.length>room) toast('캡처는 3장까지라 '+room+'장만 붙였습니다');
  Promise.all(L.slice(0,room).map(rqShrink)).then(ds=>{ f.imgs=(f.imgs||[]).concat(ds); render(); const x=document.getElementById('rq-x'); if(x) x.focus(); }).catch(e=>toast(e.message||String(e))); }
const rqIc = p => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${p}</svg>`;
const RQ_X = '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', RQ_PLUS = '<path d="M12 5v14"/><path d="M5 12h14"/>';
/* 쓰기 창(오른쪽에서 열림 · 휴대폰은 전체 화면) */
function rqForm(){ const f=S.ui.rqNew; if(!f) return '';
  const sel=(id,lab,L,v)=>`<label class="rq-sel"><span>${lab}</span><select id="${id}" data-rqk="${id}">${L.map(x=>`<option value="${x[0]}" ${x[0]===v?'selected':''}>${esc(x[1])}</option>`).join('')}</select></label>`;
  return `<div class="rq-ov" data-act="rqx"></div><div class="rq-dr" role="dialog" aria-modal="true" aria-labelledby="rq-h">
   <div class="rq-dh"><h2 id="rq-h">개선 요청 쓰기</h2><button type="button" class="btn sm" data-act="rqx" aria-label="닫기">${rqIc(RQ_X)}</button></div>
   <div class="rq-db">
    <label class="f">제목<input id="rq-t" name="rq-title" autocomplete="off" maxlength="60" value="${esc(f.t||'')}" placeholder="예: 신청자 목록에서 회차별로 묶어 보기…"></label>
    <div class="f"><label for="rq-x">내용</label><div class="rq-ta"><textarea id="rq-x" name="rq-body" autocomplete="off" rows="8" maxlength="2000" placeholder="어떤 상황에서 · 무엇이 불편한지 · 어떻게 되면 좋은지 적어 주세요…">${esc(f.x||'')}</textarea>
     <div class="rq-att">${(f.imgs||[]).map((d,i)=>`<span class="rq-thm"><img src="${d}" alt="붙인 캡처 ${i+1}" width="72" height="48"><button type="button" data-act="rqimgx" data-i="${i}" aria-label="캡처 ${i+1} 빼기">${rqIc(RQ_X)}</button></span>`).join('')}
      ${(f.imgs||[]).length<3?`<button type="button" class="btn sm rq-add" data-act="rqfile">${rqIc(RQ_PLUS)}캡처 추가</button><input type="file" id="rq-file" accept="image/png,image/jpeg,image/webp" multiple hidden>`:''}<span class="small muted">내용 칸에 Ctrl+V로 바로 붙여도 됩니다 · 최대 3장</span></div></div></div>
    <div class="rq-sels">${sel('rq-m','화면',rqMenus(),f.menu)}${sel('rq-k','종류',RQ_KIND,f.kind)}${sel('rq-p','급한 정도',RQ_PRI,f.pri)}</div>
   </div>
   <div class="rq-df"><span class="small muted">보내는 사람 · ${esc(bizName())}${S.adminOrg?' · '+esc(orgShort(S.adminOrg)):''} · ${esc(rqMaster()?'총괄 관리자':(S.adminName||'관리자'))}</span>
    <div class="row" style="gap:8px"><button type="button" class="btn" data-act="rqx">닫기</button><button type="button" class="btn pri" data-act="rqsend" ${S.ui.rqBusy==='new'?'disabled':''}>${S.ui.rqBusy==='new'?'보내는 중…':'요청 보내기'}</button></div></div>
  </div>`; }
function rqThumbs(q){ return (q.imgs||[]).length?`<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">${q.imgs.map((id,i)=>{ const d=RQ.img[id];
   return `<button type="button" class="rq-th" data-act="rqimg" data-id="${esc(id)}">${d?`<img src="${d}" alt="" width="96" height="64">`:`<span>캡처 ${i+1}</span>`}<span class="sr-only">캡처 ${i+1} 크게 보기</span></button>`; }).join('')}</div>`:''; }
function rqDetail(q){ const M=rqMaster(), B=S.ui.rqBusy;
  const vers=(typeof UPD!=='undefined'&&UPD.list||[]).slice(0,20);
  return `<div class="rq-d">
   <div class="small muted">${esc(q.bizName||'')}${q.org?' · '+esc(orgShort(q.org)):''} · ${esc(q.by||'')} · ${esc(String(q.at||'').slice(5,16))} · ${esc(rqMenuL(q.menu))} · ${esc(rqLab(RQ_KIND,q.kind))}</div>
   ${q.x?`<p class="rq-x">${esc(q.x)}</p>`:''}${rqThumbs(q)}
   ${(q.msgs||[]).length?`<div class="stack" style="gap:6px;margin-top:10px">${q.msgs.map(m=>`<div class="rq-msg ${m.who==='sys'?'':'me'}"><div>${esc(m.text)}</div><div class="small muted">${m.who==='sys'?'시스템 담당':esc(m.name||'요청한 관리자')} · ${esc(String(m.at||'').slice(5,16))}</div></div>`).join('')}</div>`:''}
   ${M?`<div class="rq-adm"><label class="sr-only" for="rq-ans-${q.id}">답변</label><textarea id="rq-ans-${q.id}" rows="2" placeholder="답변 (요청한 관리자에게 보입니다)…"></textarea>
     <div class="rq-admr"><label class="rq-sel2">상태<select id="rq-st-${q.id}">${Object.entries(RQ_ST).map(([k,l])=>`<option value="${k}" ${q.st===k?'selected':''}>${l}</option>`).join('')}</select></label>
      <label class="rq-sel2">반영한 판<select id="rq-ver-${q.id}"><option value="">없음</option>${q.ver&&!vers.some(v=>v.v===q.ver)?`<option value="${esc(q.ver)}" selected>${esc(q.ver)}</option>`:''}${vers.map(v=>`<option value="${esc(v.v)}" ${q.ver===v.v?'selected':''}>${esc(v.v)} · ${esc(((v.items||[])[0]||{}).t||'')}</option>`).join('')}</select></label>
      <button type="button" class="btn sm pri" data-act="rqset" data-id="${q.id}" ${B===q.id?'disabled':''}>${B===q.id?'저장 중…':'답변 · 상태 저장'}</button></div></div>`
    :rqMine(q)?`<div class="rq-adm"><label class="sr-only" for="rq-ans-${q.id}">덧붙일 내용</label><textarea id="rq-ans-${q.id}" rows="2" placeholder="덧붙일 내용…"></textarea><div class="row" style="justify-content:flex-end"><button type="button" class="btn sm" data-act="rqmsg" data-id="${q.id}" ${B===q.id?'disabled':''}>${B===q.id?'보내는 중…':'덧붙이기'}</button></div></div>`:''}
  </div>`; }
function viewReq(){ const U=S.ui, L0=S.rqs;
  if(!L0){ rqLoad(); return `<div class="panel"><div class="small muted" style="padding:14px 0">개선 요청을 불러오는 중…</div></div>`; }
  const f=U.rqF||'act', act=q=>['new','ing','plan'].includes(q.st), cnt=k=>L0.filter(q=>q.st===k).length;
  const L=L0.filter(q=>f==='all'||(f==='act'?act(q):q.st===f)), shown=L.slice(0,RQ.more);
  const fb=(k,l,n)=>`<button type="button" class="${f===k?'on':''}" data-act="rqf" data-v="${k}" aria-pressed="${f===k}">${l} ${n}</button>`;
  return `${S.rqErr?`<div class="notice bad small" style="margin:0">개선 요청을 불러오지 못했습니다 · ${esc(S.rqErr)}</div>`:''}
   <div class="panel stack" style="gap:0">
    <div class="row between" style="align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px"><div class="seg">${fb('act','진행 중',L0.filter(act).length)}${fb('done','반영 완료',cnt('done'))}${fb('hold','보류',cnt('hold'))}${fb('all','전체',L0.length)}</div>
     <button type="button" class="btn pri" data-act="rqnew">${rqIc(RQ_PLUS)}개선 요청 쓰기</button></div>
    ${!L.length?`<div class="rq-empty"><b>${f==='act'?'진행 중인 개선 요청이 없습니다':'해당하는 요청이 없습니다'}</b><span class="small muted">불편한 점이 있으면 「개선 요청 쓰기」로 남겨 주세요.</span></div>`:''}
    ${shown.map(q=>{ const op=U.rqOpen===q.id, nw=!rqMaster()&&rqMine(q)&&(m=>m&&String(m.at)>String(rqSeenGet()[q.id]||''))(rqLastSys(q));
      return `<div class="rq-row"><button type="button" class="rq-hd" data-act="rqopen" data-id="${q.id}" aria-expanded="${op}">
        <span class="chip rqs rqs-${q.st}">${RQ_ST[q.st]||q.st}</span>
        <span class="rq-main"><span class="rq-t1"><span class="chip rqbiz">${esc(q.bizName||'')}</span>${q.org?`<span class="chip">${esc(orgShort(q.org))}</span>`:''}<b>${esc(q.t)}</b>${(q.imgs||[]).length?`<span class="small muted">캡처 ${q.imgs.length}</span>`:''}${nw?'<span class="chip rqnew">새 답변</span>':''}</span>
         <span class="small muted">${esc(rqMenuL(q.menu))} · ${esc(q.by||'')} · ${esc(String(q.at||'').slice(5,16))}${(q.msgs||[]).length?` · 답변 ${q.msgs.filter(m=>m.who==='sys').length}`:''}${q.ver?` · <span class="lv-ok">${esc(q.ver)} 반영</span>`:''}</span></span>
        <span class="chip rqp-${q.pri}">${esc(rqLab(RQ_PRI,q.pri))}</span>${ico('chev',op?'up':'')}</button>
       ${op?rqDetail(q):''}</div>`; }).join('')}
    ${L.length>shown.length?`<div class="row" style="justify-content:center;padding-top:10px;border-top:1px solid var(--line)"><button type="button" class="btn sm" data-act="rqmore">${L.length-shown.length}건 더 보기</button></div>`:''}
   </div>${rqForm()}`; }
function rqAct(a,el){ const U=S.ui;
  switch(a){
    case 'inqtop': U.inqTop=el.dataset.v; if(U.inqTop==='req') rqLoad(true); if(U.inqTop==='help'&&typeof dmhLoad==='function') dmhLoad(true); return true;
    case 'rqf': U.rqF=el.dataset.v; U.rqOpen=''; RQ.more=30; return true;
    case 'rqmore': RQ.more+=30; return true;
    case 'rqopen': { U.rqOpen=U.rqOpen===el.dataset.id?'':el.dataset.id; const q=(S.rqs||[]).find(x=>x.id===U.rqOpen); if(q&&rqMaster()&&typeof updLoad==='function'&&!(UPD.list||[]).length) updLoad().then(()=>render()).catch(()=>{}); if(q){ rqSeenMark(q); (q.imgs||[]).filter(id=>!RQ.img[id]).forEach(id=>rqApi('adminReqImg',id).then(r=>{ RQ.img[id]=`data:${r.mime};base64,${r.b64}`; render(); }).catch(()=>{})); } return true; }
    case 'rqnew': U.rqNew={t:'',x:'',menu:RQ.prev&&RQ.prev!=='inq'?RQ.prev:'etc',kind:'imp',pri:'hard',imgs:[]}; setTimeout(()=>{ const i=document.getElementById('rq-t'); if(i) i.focus(); },0); return true;
    case 'rqx': { const f=U.rqNew; if(!f) return false; if((String(f.t||'').trim()||String(f.x||'').trim()||(f.imgs||[]).length)&&!confirm('쓰던 개선 요청을 닫을까요? 적은 내용은 사라집니다.')) return false;
      U.rqNew=null; setTimeout(()=>{ const b=document.querySelector('[data-act=rqnew]'); if(b) b.focus(); },0); return true; }
    case 'rqfile': { const i=document.getElementById('rq-file'); if(i){ i.value=''; i.click(); } return false; }
    case 'rqimgx': { const f=U.rqNew; if(f) f.imgs.splice(+el.dataset.i,1); return true; }
    case 'rqimg': { const d=RQ.img[el.dataset.id]; if(!d) return false; const w=window.open('','_blank'); if(w){ w.document.title='개선 요청 캡처'; const im=w.document.createElement('img'); im.src=d; im.alt='개선 요청 캡처'; im.style.maxWidth='100%'; w.document.body.style.margin='0'; w.document.body.appendChild(im); } return false; }
    case 'rqsend': { const f=U.rqNew; if(!f||U.rqBusy) return false;
      if(!String(f.t||'').trim()){ toast('제목을 적어 주세요'); const i=document.getElementById('rq-t'); if(i) i.focus(); return false; }
      if(!String(f.x||'').trim()){ toast('내용을 적어 주세요'); const i=document.getElementById('rq-x'); if(i) i.focus(); return false; }
      U.rqBusy='new'; render();
      rqApi('adminReqNew',{t:f.t.trim(),x:f.x.trim(),menu:f.menu,kind:f.kind,pri:f.pri,imgs:f.imgs||[]}).then(r=>{ rqTake(r); U.rqBusy=null; U.rqNew=null; U.rqF='act'; render(); toast('개선 요청을 보냈습니다. 진행 상황과 답변은 이 화면에서 볼 수 있습니다'); })
        .catch(e=>{ U.rqBusy=null; render(); toast(typeof errMsg==='function'?errMsg(e):(e.message||String(e))); }); return false; }
    case 'rqmsg': case 'rqset': { const id=el.dataset.id, t=document.getElementById('rq-ans-'+id), v=String((t||{}).value||'').trim();
      if(a==='rqmsg'&&!v){ toast('덧붙일 내용을 적어 주세요'); if(t) t.focus(); return false; }
      const st=(document.getElementById('rq-st-'+id)||{}).value, ver=(document.getElementById('rq-ver-'+id)||{}).value||'';
      U.rqBusy=id; render();
      (a==='rqmsg'?rqApi('adminReqMsg',id,v):rqApi('adminReqSet',id,st,ver,v)).then(r=>{ rqTake(r); U.rqBusy=null; render(); toast(a==='rqmsg'?'덧붙였습니다':'답변 · 상태를 저장했습니다'); })
        .catch(e=>{ U.rqBusy=null; render(); const t2=document.getElementById('rq-ans-'+id); if(t2) t2.value=v; toast(typeof errMsg==='function'?errMsg(e):(e.message||String(e))); }); return false; }
  }
}
/* 쓰기 창: 입력 값 담기 · 붙여넣기 · 파일 · Esc · Tab 가두기 */
document.addEventListener('input',e=>{ const f=S.ui&&S.ui.rqNew; if(!f) return; if(e.target.id==='rq-t') f.t=e.target.value; if(e.target.id==='rq-x') f.x=e.target.value; });
document.addEventListener('change',e=>{ const f=S.ui&&S.ui.rqNew; if(!f) return; const k=e.target.dataset&&e.target.dataset.rqk;
  if(k==='rq-m') f.menu=e.target.value; if(k==='rq-k') f.kind=e.target.value; if(k==='rq-p') f.pri=e.target.value;
  if(e.target.id==='rq-file'&&e.target.files) rqAddFiles(e.target.files); });
document.addEventListener('paste',e=>{ if(!(S.ui&&S.ui.rqNew)||!e.target.closest||!e.target.closest('.rq-dr')) return; const fs=[...((e.clipboardData||{}).files||[])].filter(x=>String(x.type||'').indexOf('image')===0);
  if(fs.length){ e.preventDefault(); rqAddFiles(fs); } });
document.addEventListener('keydown',e=>{ if(!(S.ui&&S.ui.rqNew)) return; const d=document.querySelector('.rq-dr'); if(!d) return;
  if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); const b=d.querySelector('[data-act=rqx]'); if(b) b.click(); return; }
  if(e.key==='Tab'){ const F=[...d.querySelectorAll('button,input:not([hidden]),select,textarea')].filter(x=>!x.disabled&&x.offsetParent); if(!F.length) return; const a=F[0], z=F[F.length-1];
    if(e.shiftKey&&document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } } },true);
