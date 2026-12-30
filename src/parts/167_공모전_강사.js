/* ───────── 공모전 · 강사 화면 (11.510, 11.502 우수사례 공모에서 넓힘) ─────────
   강사 포털 「제출 › 공모전」. 지금 보이는 공모(S.ct: 접수 켬 또는 시험 계정)가 하나면 바로 작성 화면, 여럿이면 공모 카드부터.
   작성 화면은 공모 설정의 제출 양식(c.form)대로 그림. 학급을 고르면 auto 항목(prog · school · target · period)과 분야가 채워짐.
   결과물이 포스터면 오른쪽에 포스터 미리보기, 요약표면 제출 요건 · 요약표 PDF. 한 사람이 여러 건(who.max)을 낼 수 있으면 「내 제출」에서 고름.
   서버: teacherCtGet · teacherCtPut · teacherCtDel · teacherCtFile. 화면 자료는 CT_T(메모리)에만 둠 */
let CT_T = null;   /* {tid, cid, srv:{c,cls,mine,img,me}, eid, rid, tf, d:{}, files:{항목id:[{src,data?,keep?,name}|null]}, dirty} */
const BP_ST = {draft:['작성 중','drf'],sub:['제출','sub'],ok:['제출 확인','ok'],fix:['보완 요청','fix']};
const ctList = () => (S&&Array.isArray(S.ct)?S.ct:[]);
const bpTOk = () => !tRoleA()&&ctList().length>0;
const bpDt = v => { const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}:\d{2}))?/); return m?`${+m[2]}. ${+m[3]}.${m[4]?' '+m[4]:''}`:''; };
const bpYoil = v => { const d=new Date(String(v).slice(0,10)+'T00:00:00'); return isNaN(d)?'':'('+'일월화수목금토'[d.getDay()]+')'; };
const bpDue = c => c&&c.due?`${bpDt(c.due).replace(/ \d{2}:\d{2}$/,'')}${bpYoil(c.due)} ${String(c.due).slice(11)}`:'';
/* 11.563 만료는 화면 위 다시 로그인 창(154). ctCallAs 의 lab: 창에 보일 하던 일 이름 · ctCallQ: 뒤에서 받는 호출(창 없음) */
function ctCall(fn,...a){ return tRun(fn,...a).catch(e=>{ throw new Error(errMsg(e)); }); }
function ctCallAs(lab,fn,...a){ return tRunAs(lab,fn,...a).catch(e=>{ throw new Error(errMsg(e)); }); }
function ctCallQ(fn,...a){ return tRunQ(fn,...a).catch(e=>{ throw new Error(errMsg(e)); }); }
const ctF = id => ((CT_T&&CT_T.srv.c.form)||[]).find(f=>f.id===id)||null;
function ctTMode(){ const c=CT_T.srv.c, m=ctMine(), w=c.win; if(c.result) return 'ro'; if(w==='open') return 'edit'; if(w==='fix'&&m&&m.st==='fix') return 'fix'; return 'ro'; }
const ctMine = () => (CT_T.srv.mine||[]).find(o=>o.id===CT_T.eid)||null;
/* 학급 고르기(11.555): 한 줄 목록(라디오) · 시기 단추 · 찾기 · 시기 묶음 제목 · 처음 8개 + 더 보기. 고르면 한 줄 요약으로 접힘.
   시트 반영 학급(11.554 · 서버 12.29-1)도 같은 목록. 학급 6개 이하면 시기 단추 · 찾기 숨김 */
const CT_PER_ORD = ['1학기','여름','2학기','겨울','학교밖'];
function ctClsGroups(L){ const G={}; L.forEach(x=>{ const g=x.sname||'그 밖'; (G[g]=G[g]||[]).push(x); });
  const o=g=>{ const i=CT_PER_ORD.findIndex(k=>g.includes(k)); return i<0?9:i; };
  return Object.entries(G).sort((a,b)=>o(a[0])-o(b[0])||a[0].localeCompare(b[0])).map(([g,X])=>[g,X.slice().sort((a,b)=>String(a.school).localeCompare(String(b.school),'ko'))]); }
const CT_CLS_N = 8;
const ctPerShort = g => String(g||'').replace(/^\d{4}\s*/,'')||'그 밖';
const ctMd = s => String(s||'').replace(/^\d{4}\.\s*/,'');
function ctClsRow(x,on,i){ const fc=BP_FC[x.field]||'#8a7f80', sub=[x.school,x.cls,String(x.target||'').replace(/^초등\s*/,'')].filter(Boolean).join(' · '), pm=String(x.period||'').match(/^(.*?)\s*\(총\s*(\d+)차시\)\s*$/), pd=pm?ctMd(pm[1]):ctMd(x.period), ps=pm?pm[2]+'차시':'';
  return `<div class="ctk-r${on?' on':''}" role="radio" aria-checked="${on}" tabindex="${i===0?0:-1}" data-act="ctclspick" data-v="${esc(x.rid)}"><span class="ctk-rd" aria-hidden="true"></span>
    <span class="ctk-m"><span class="ctk-p"><span class="ctk-dot" style="background:${fc}" aria-hidden="true"></span>${esc(x.prog||'프로그램 이름 없음')}</span><span class="ctk-s">${esc(sub)}</span></span>
    <span class="ctk-d"><span>${esc(pd)}</span>${ps?`<span class="ctk-ds">${esc(ps)}</span>`:''}</span><span class="sr-only">${esc(ctPerShort(x.sname))}${x.field?' · '+esc(x.field):''}</span></div>`; }
function ctClsList(L){ const U=S.ui, q=String(U.ctClsQ||'').replace(/\s/g,'').toLowerCase(), p=U.ctClsP||'', all=ctClsGroups(L);
  const G=all.filter(([g])=>!p||ctPerShort(g)===p).map(([g,X])=>[g,X.filter(x=>!q||[x.school,x.cls,x.prog].join('').replace(/\s/g,'').toLowerCase().includes(q))]).filter(([,X])=>X.length);
  const tot=G.reduce((n,[,X])=>n+X.length,0), lim=U.ctClsMore?1e9:CT_CLS_N; let shown=0, k=0;
  if(!tot) return `<div class="ctk-none" role="status">찾는 학급이 없습니다. ${p?'시기를 「전체」로 바꾸거나 ':''}다른 이름으로 찾아 보세요.</div>`;
  const body=G.map(([g,X])=>{ if(shown>=lim) return ''; const Y=X.slice(0,lim-shown); shown+=Y.length;
    return `<div class="ctk-g" role="presentation">${esc(ctPerShort(g))} · ${X.length}</div>${Y.map(x=>ctClsRow(x,x.rid===CT_T.rid,k++)).join('')}`; }).join('');
  return `<div class="ctk-ls" role="radiogroup" aria-labelledby="ctk-h">${body}</div><div class="ctk-ft"><span class="small muted" aria-live="polite">${tot}개${shown<tot?` 중 ${shown}개`:''} · 시기마다 학교 가나다순</span>${shown<tot?`<button type="button" class="btn sm" data-act="ctclsmore">${tot-shown}개 더 보기</button>`:''}</div>`; }
function ctClsPick(f,L,ro){ const U=S.ui, cl=ctCls(), open=!cl||U.ctClsOpen;
  const head=`<div class="ctk-hd"><b id="ctk-h">${esc(f.label)}${f.req?'<span class="req" aria-hidden="true">*</span>':''}</b>${open&&!ro?'<span class="small muted">사례로 낼 학급 하나를 고르세요</span>':''}</div>`;
  if(!open||ro) return `<div class="bf-auto ctk">${head}${cl?`<div class="ctk-sel"><div class="ctk-m"><span class="ctk-p"><span class="ctk-dot" style="background:${BP_FC[cl.field]||'#8a7f80'}" aria-hidden="true"></span>${esc(cl.prog||'')}</span><span class="ctk-s">${esc([ctPerShort(cl.sname),cl.school,cl.cls,ctMd(String(cl.period||'').replace(/\s*\(총.*$/,''))].filter(Boolean).join(' · '))}</span></div>${ro?'':'<button type="button" class="btn sm" data-act="ctclsch">다른 학급 고르기</button>'}</div>`:'<div class="small muted">고른 학급이 없습니다</div>'}</div>`;
  const P=[...new Set(ctClsGroups(L).map(([g])=>ctPerShort(g)))], cnt=g=>L.filter(x=>ctPerShort(x.sname)===g).length, many=L.length>6, p=U.ctClsP||'';
  const tools=many?`<div class="ctk-top"><div class="ctk-seg" role="group" aria-label="시기">${['',...P].map(g=>`<button type="button" data-act="ctclsp" data-v="${esc(g)}" aria-pressed="${p===g}">${g||'전체'}<i>${g?cnt(g):L.length}</i></button>`).join('')}</div><label class="sr-only" for="ct-clsq">학급 찾기</label><input type="search" id="ct-clsq" class="ctk-q" placeholder="학교 · 프로그램 찾기…" value="${esc(U.ctClsQ||'')}" autocomplete="off" spellcheck="false"></div>`:'';
  return `<div class="bf-auto ctk">${head}${tools}<div id="ct-clsl">${ctClsList(L)}</div>${cl?'<div class="ctk-ft2"><button type="button" class="btn sm ghost" data-act="ctclsx">취소 · 고른 학급 그대로</button></div>':''}<span class="small muted">고르면 아래 칸이 운영 기록으로 채워집니다</span></div>`; }
const ctCls = () => { const c=(CT_T.srv.cls||[]).find(x=>x.rid===CT_T.rid)||null; return c&&c.rid==='TEST'?{...c,field:CT_T.tf||CT_FIELDS[0]}:c; };
function ctBlankD(c){ const d={}; (c.form||[]).forEach(f=>{ if(f.type==='short') d[f.id]=(+f.n||1)>1?Array(+f.n).fill(''):''; else if(f.type==='table') d[f.id]=Array.from({length:+f.n||3},()=>Array((f.cols||[]).length||1).fill('')); else if(f.type==='multi') d[f.id]=[]; else if(f.type==='agree') d[f.id]=false; else if(f.type==='photo'||f.type==='file') d[f.id]={cap:Array(+f.max||1).fill('')}; else if(f.type!=='info') d[f.id]=''; }); return d; }
/* 제출 요건(서버 ctEmpty_와 같은 규칙) */
function ctEmpty(f,v){ const s=x=>String(x==null?'':x).trim();
  if(f.type==='short') return (+f.n||1)>1?(v||[]).filter(s).length<(+f.n):!s(v);
  if(['long','date','choice','field'].includes(f.type)) return !s(v);
  if(f.type==='cls') return !CT_T.rid;
  if(f.type==='multi') return !(v||[]).length;
  if(f.type==='table'){ const R=v||[]; return !R.some(r=>r&&r.every(x=>s(x)))||R.some(r=>r&&r.some(x=>s(x))&&!r.every(x=>s(x))); }
  if(f.type==='photo'||f.type==='file'){ const L=CT_T.files[f.id]||[], n=L.filter(Boolean).length; return n<Math.max(1,+f.min||1)||(f.type==='photo'&&+f.cap>0&&L.some((x,i)=>x&&!s(((v||{}).cap||[])[i]))); }
  if(f.type==='agree') return !v;
  return false; }
function ctMissList(){ const c=CT_T.srv.c; return (c.form||[]).filter(f=>f.req&&f.type!=='info'&&ctEmpty(f,f.type==='field'?ctFieldVal():CT_T.d[f.id])); }
const ctFieldVal = () => { const cl=ctCls(); const f=(CT_T.srv.c.form||[]).find(x=>x.type==='field'); return cl?cl.field||'':f?CT_T.d[f.id]:''; };

/* 11.517 빨리 열기: 포털이 뜬 뒤 보이는 공모의 작성 자료를 미리 받아 두고(CT_PRE, 2분), 사진은 화면을 띄운 뒤 따로 받음(teacherCtImg) */
const CT_PRE = {};
function ctPrefetchT(){ if(!S||S.ui.role!=='teacher'||!TK||!bpTOk()) return; ctList().slice(0,3).forEach(c=>{ if(CT_PRE[c.id]) return; CT_PRE[c.id]={p:ctCallQ('teacherCtGet',c.id,{lazy:1}).then(r=>{ CT_PRE[c.id].r=r; CT_PRE[c.id].at=Date.now(); return r; }).catch(e=>{ delete CT_PRE[c.id]; throw e; })}; }); }
function ctTLoad(cid){ const U=S.ui; if(U.ctBusy==='load') return Promise.resolve();   /* 11.563 화면이 연달아 그려져 두 번 받던 것을 막음 */
  U.ctBusy='load'; U.ctErr=''; const pre=CT_PRE[cid]; delete CT_PRE[cid];
  const got=pre&&(!pre.at||Date.now()-pre.at<120000)?pre.p:ctCall('teacherCtGet',cid,{lazy:1});
  return got.catch(()=>ctCall('teacherCtGet',cid,{lazy:1})).then(r=>{ ctTUse(r,cid,null); U.ctBusy=''; render(); ctImgLater(); }).catch(e=>{ U.ctBusy=''; U.ctErr=e.message; render(); }); }
function ctImgLater(){ const T=CT_T; if(!T||!T.srv.lazy) return; const c=T.srv.c, ph=(c.form||[]).filter(f=>f.type==='photo');
  (T.srv.mine||[]).forEach(o=>{ if(!ph.some(f=>(((o.d||{})[f.id]||{}).f||[]).some(Boolean))) return; T.srv.img[o.id]=T.srv.img[o.id]||{};
    ctCallQ('teacherCtImg',T.cid,o.id).then(im=>{ if(CT_T!==T) return; T.srv.img[o.id]=im;
      if(T.eid===o.id) Object.entries(T.files).forEach(([k,L])=>(L||[]).forEach((x,i)=>{ if(x&&x.keep&&!x.src) x.src=((im[k]||[])[i])||''; }));
      const kp=formKeep(); render(); formRestore(kp); }).catch(()=>{}); }); }
function ctTUse(r,cid,eid){ const c=r.c, mine=r.mine||[], dk=ctDraftRead();
  /* 이 탭에 보관된 쓰던 내용(11.563): 같은 강사 · 같은 공모이고 그 제출이 아직 있으면(새로 쓰던 것이면 건수가 남았으면) 이어 옴 */
  const use=dk&&!eid&&dk.tid===S.ui.tAuth&&dk.cid===cid&&(dk.eid?mine.some(o=>o.id===dk.eid):mine.length<(+c.who.max||1))?dk:null;
  const pick=use?(mine.find(o=>o.id===use.eid)||null):(eid&&mine.find(o=>o.id===eid)||mine.find(o=>o.st==='fix')||mine.find(o=>o.st==='draft')||mine[0]||null);
  CT_T={tid:S.ui.tAuth, cid, srv:r, eid:pick?pick.id:'', rid:'', tf:'', d:ctBlankD(c), files:{}, dirty:false, back:null};
  ctLoadEntry(pick);
  if(use&&ctTMode()!=='ro') ctDraftApply(use,pick); }
/* 저장된 값(src)을 양식 모양에 맞춰 채움. 모양이 다른 값은 버림 */
function ctDFill(c,src){ const d=ctBlankD(c);
  if(src) Object.keys(d).forEach(k=>{ const v=src[k], f=ctF(k); if(v==null||!f) return;
    if(f.type==='photo'||f.type==='file') d[k]={cap:((v.cap)||[]).slice()};
    else if(f.type==='multi') d[k]=Array.isArray(v)?v.filter(x=>typeof x==='string'):[];   /* 11.563 빈 묶음에 맞추다 고른 값이 사라지던 것 */
    else if(Array.isArray(d[k])){ if(Array.isArray(v)) d[k]=d[k].map((x,i)=>Array.isArray(x)?x.map((y,j)=>((v[i]||[])[j])??''):(v[i]??x)); }
    else if(typeof v===typeof d[k]) d[k]=v; });
  return d; }
function ctLoadEntry(o){ const T=CT_T, c=T.srv.c, d=ctDFill(c,o&&o.d);
  T.d=d; T.eid=o?o.id:''; T.rid=o?(o.rid||''):((T.srv.cls||[]).length===1&&c.who.cls?T.srv.cls[0].rid:''); T.tf=o&&o.rid==='TEST'?o.field:'';
  const im=o?(T.srv.img||{})[o.id]||{}:{}; T.files={};
  (c.form||[]).forEach(f=>{ if(f.type!=='photo'&&f.type!=='file') return; const v=(o&&o.d&&o.d[f.id])||{}; T.files[f.id]=Array.from({length:+f.max||1},(_,i)=>{ const id=(v.f||[])[i]; return id?{keep:id,src:(im[f.id]||[])[i]||'',name:(v.nm||[])[i]||''}:null; }); });
  if(!o&&T.rid) ctClsFill(); T.dirty=false; T.back=null; ctDraftDrop(T.cid); }
function ctClsFill(){ const cl=ctCls(); if(!cl) return; (CT_T.srv.c.form||[]).forEach(f=>{ if(f.auto&&f.type==='short') CT_T.d[f.id]=cl[f.auto]||''; }); }
/* ── 쓰던 내용 보관 (11.563) ──
   이 탭 안(sessionStorage)에만 둠: 글 · 고른 학급 · 선택 항목. 사진 · 파일은 넣지 않음(용량). 임시 저장 · 제출 · 다른 제출 열기 · 버리기 · 로그아웃 때 지우고, 탭을 닫으면 브라우저가 지움.
   새로 고침 · 다시 로그인 뒤 ctDraftGo 가 그 공모 작성 화면으로 보내고, ctTUse 가 내용을 이어 와 안내 상자(ctBackNote)를 띄움 */
const CT_DK = 'anc_ctd', CT_T0 = Date.now();
let CT_DK_T = 0;
function ctDraftRead(){ try{ const o=JSON.parse(sessionStorage.getItem(CT_DK)||'null'); return o&&typeof o==='object'&&o.tid&&o.cid&&o.d&&typeof o.d==='object'?o:null; }catch(e){ return null; } }
function ctDraftDrop(cid){ clearTimeout(CT_DK_T); try{ if(cid){ const o=ctDraftRead(); if(o&&o.cid!==cid) return; } sessionStorage.removeItem(CT_DK); }catch(e){} }
/* 올렸지만 아직 저장 전인 사진 · 파일 수 */
function ctNewFiles(){ const T=CT_T; let p=0, f=0; if(T) (T.srv.c.form||[]).forEach(x=>{ if(x.type!=='photo'&&x.type!=='file') return; const n=(T.files[x.id]||[]).filter(y=>y&&y.data).length; if(x.type==='photo') p+=n; else f+=n; }); return {p,f}; }
const ctNewLab = (p,f) => f?`사진 · 파일 ${p+f}개`:`사진 ${p}장`;
function ctDraftSave(){ clearTimeout(CT_DK_T); const T=CT_T; if(!T||!T.dirty||!S||!S.ui||S.ui.role!=='teacher'||T.tid!==S.ui.tAuth||ctTMode()==='ro') return;
  const m=ctMine(), n=ctNewFiles(), b=T.back;   /* 이어 온 내용을 다시 보관할 때는 처음 보관한 때 · 그때의 저장본 · 못 가져온 사진 수를 그대로 둠(안내 상자가 바뀌지 않게) */
  try{ sessionStorage.setItem(CT_DK,JSON.stringify({tid:T.tid,cid:T.cid,eid:T.eid||'',rid:T.rid||'',tf:T.tf||'',d:T.d,base:b?b.base:(m?m.at||'':''),at:b?b.at:Date.now(),np:Math.max(n.p,b?b.np:0),nf:Math.max(n.f,b?b.nf:0)})); }catch(e){} }
function ctDraftApply(dk,o){ const T=CT_T;
  T.d=ctDFill(T.srv.c,dk.d); if((T.srv.cls||[]).some(x=>x.rid===dk.rid)) T.rid=dk.rid; if(CT_FIELDS.includes(dk.tf)) T.tf=dk.tf;   /* 보관된 값은 정해진 분야일 때만 받음 */
  T.dirty=true; T.back={boot:(+dk.at||0)<CT_T0, at:+dk.at||0, base:String(dk.base||''), np:+dk.np||0, nf:+dk.nf||0, moved:!!o&&String(o.at||'')!==String(dk.base||'')}; ctDraftSave(); }
/* 새로 고침 · 다시 로그인 뒤(App.html): 이 탭에 쓰던 내용이 남아 있으면 그 공모 작성 화면으로 */
function ctDraftGo(){ const dk=ctDraftRead(); if(!dk) return; if(dk.tid!==S.ui.tAuth||tRoleA()||!ctList().some(c=>c.id===dk.cid)){ ctDraftDrop(); return; }
  S.ui.ctCid=dk.cid; if(CT_T&&CT_T.cid!==dk.cid) CT_T=null; goView('tbp'); }
function ctBackNote(){ const T=CT_T, b=T.back, n=b.np+b.nf, ic='<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>';
  return `<div class="bf-back" role="status"><div><b>${b.boot?'새로 고침 전에':'저장 전에'} 쓰던 내용을 이어 왔습니다</b><span>${T.srv.c.who.cls?'글과 고른 학급은':'쓰던 글은'} 그대로입니다. 아직 저장 전이니 「임시 저장」을 눌러 주시기 바랍니다.</span>
    ${n?`<span class="w">${ic}<span>새로 올린 ${ctNewLab(b.np,b.nf)}${b.nf?'는':'은'} 저장 전이라 남지 않았습니다. 다시 올려 주시기 바랍니다.</span></span>`:''}
    ${b.moved?`<span class="w">${ic}<span>그사이 다른 곳에서 저장한 내용이 있습니다. 그 내용을 쓰려면 「이어 온 내용 버리기」를 눌러 주시기 바랍니다.</span></span>`:''}</div>
   <button type="button" class="btn sm" data-act="ctdrx">이어 온 내용 버리기</button></div>`; }
/* 로그아웃(App.html teacherOut): 화면에 남은 작성 내용과 탭 보관 내용을 함께 지움 */
function ctReset(){ CT_T=null; Object.keys(CT_PRE).forEach(k=>{ delete CT_PRE[k]; }); ctDraftDrop(); }
function ctLeaveAsk(what){ return !(CT_T&&CT_T.dirty&&S&&S.ui&&S.ui.role==='teacher')||confirm(`저장하지 않은 공모 글이 있습니다. ${what}하면 사라집니다.\n${what}할까요?`); }
function ctD4Out(){ const T=CT_T, d={...T.d}; (T.srv.c.form||[]).forEach(f=>{ if(f.type==='field') d[f.id]=ctFieldVal(); if(f.type==='photo'||f.type==='file') d[f.id]={...(T.d[f.id]||{}),f:(T.files[f.id]||[]).map(x=>x?x.keep||'new':''),nm:(T.files[f.id]||[]).map(x=>x?x.name||'':'')}; }); return d; }
const ctImgOut = () => { const o={}; Object.entries(CT_T.files).forEach(([k,L])=>{ o[k]=L.map(x=>x&&x.src?x.src:''); }); return o; };

/* ── 그리기 ── */
function ctCnt(k,lim,val){ const n=[...String(val??'')].length; return `<div class="bf-cnt${n>lim?' over':''}" id="ctc-${k}" aria-live="off"><span></span><span>${n} / ${lim}자</span></div>`; }
const ctId = (f,...x) => ['ct',f.id,...x].join('-');
function ctFieldHtml(f,ro){ const T=CT_T, v=T.d[f.id], R=ro?' readonly':'', D=ro?' disabled':'', req=f.req?'<span class="req" aria-hidden="true">*</span>':' <span class="opt">(선택)</span>', hint=f.hint?esc(String(f.hint).replace(/\s*(…|\.\.\.)\s*$/,'')):'';
  const lab=(id)=>`<label for="${id}">${esc(f.label)}${req}</label>`;
  switch(f.type){
    case 'info': return `<div class="ct-info">${esc(f.label)}${f.hint?`<p>${esc(f.hint)}</p>`:''}</div>`;
    case 'cls': { const L=T.srv.cls||[];
      if(!L.length) return `<div class="notice">${esc(T.srv.c.year)}년에 운영한 학급이 있는 강사만 낼 수 있습니다. 운영한 학급이 보이지 않으면 문의해 주시기 바랍니다.</div>`;
      return ctClsPick(f,L,ro); }
    case 'field': { const cl=ctCls(), fv=ctFieldVal();
      if(cl&&cl.rid==='TEST') return `<div class="bf-f"><span class="l">${esc(f.label)}</span><div class="bf-fdv"><label class="sr-only" for="ct-tf">시험 분야</label><select id="ct-tf" class="bp-sel"${D}>${CT_FIELDS.map(x=>`<option${x===fv?' selected':''}>${esc(x)}</option>`).join('')}</select><span class="small muted">시험 학급은 분야를 고를 수 있습니다</span></div></div>`;
      if(T.srv.c.who.cls) return `<div class="bf-f"><span class="l">${esc(f.label)}</span><div class="bf-fdv">${fv?`<span class="bf-fd1" style="--fc:${BP_FC[fv]||'#5a6478'}">${esc(fv)}</span><span class="small muted">학급 프로그램 분야로 정해집니다</span>`:'<span class="small muted">학급을 고르면 정해집니다</span>'}</div></div>`;
      return `<div class="bf-f">${lab(ctId(f))}<select id="${ctId(f)}" data-ctk="${f.id}"${D}><option value="">고르세요</option>${CT_FIELDS.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('')}</select></div>`; }
    case 'short': { const n=+f.n||1;
      if(n===1) return `<div class="bf-f">${lab(ctId(f))}<input id="${ctId(f)}" data-ctk="${f.id}" value="${esc(v)}" maxlength="${f.max}"${hint?` placeholder="${hint}"`:''}${f.req?' aria-required="true"':''} autocomplete="off"${R}>${f.auto?'':ctCnt(f.id,f.max,v)}</div>`;
      return `<div class="bf-f"><span class="l" id="${ctId(f,'l')}">${esc(f.label)}${/\d+\s*개/.test(f.label)?'':` ${n}개`} (각 ${f.max}자 이내)${req}</span>${hint?`<span class="small muted">${hint}</span>`:''}<div class="bf-rn" style="--n:${Math.min(n,3)}" role="group" aria-labelledby="${ctId(f,'l')}">${(v||[]).map((x,i)=>`<input id="${ctId(f,i)}" data-ctk="${f.id}" data-i="${i}" value="${esc(x)}" maxlength="${f.max}" aria-label="${esc(f.label)} ${i+1}" placeholder="${esc(f.label)} ${i+1}" autocomplete="off"${R}>`).join('')}</div></div>`; }
    case 'long': return `<div class="bf-f">${lab(ctId(f))}<textarea id="${ctId(f)}" data-ctk="${f.id}" rows="${f.rows||4}" maxlength="${f.max}"${hint?` placeholder="${hint}"`:''}${f.req?' aria-required="true"':''}${R}>${esc(v)}</textarea>${ctCnt(f.id,f.max,v)}</div>`;
    case 'date': return `<div class="bf-f">${lab(ctId(f))}<input id="${ctId(f)}" data-ctk="${f.id}" type="date" value="${esc(v)}"${R}></div>`;
    case 'choice': return `<fieldset class="bf-f ct-opts"><legend class="l">${esc(f.label)}${req}</legend>${hint?`<span class="small muted">${hint}</span>`:''}<div class="ct-ol">${(f.opts||[]).map((o,i)=>`<label class="ct-o"><input type="radio" name="${ctId(f)}" data-ctk="${f.id}" value="${esc(o)}"${v===o?' checked':''}${D}><span>${esc(o)}</span></label>`).join('')}</div></fieldset>`;
    case 'multi': return `<fieldset class="bf-f ct-opts"><legend class="l">${esc(f.label)}${req}</legend>${hint?`<span class="small muted">${hint}</span>`:''}<div class="ct-ol">${(f.opts||[]).map(o=>`<label class="ct-o"><input type="checkbox" data-ctm="${f.id}" value="${esc(o)}"${(v||[]).includes(o)?' checked':''}${D}><span>${esc(o)}</span></label>`).join('')}</div></fieldset>`;
    case 'table': { const C=f.cols||['내용']; return `<div class="bf-f"><span class="l" id="${ctId(f,'l')}">${esc(f.label)}${req} <span class="opt">최대 ${f.n}줄 · 칸마다 ${f.max}자</span></span>${hint?`<span class="small muted">${hint}</span>`:''}
      <div class="ct-tb" style="--c:${C.length}" role="group" aria-labelledby="${ctId(f,'l')}"><span></span>${C.map(x=>`<b>${esc(x)}</b>`).join('')}${(v||[]).map((r,i)=>`<i aria-hidden="true">${i+1}</i>${r.map((x,j)=>`<input id="${ctId(f,i,j)}" data-ctk="${f.id}" data-i="${i}" data-j="${j}" value="${esc(x)}" maxlength="${f.max}" aria-label="${i+1}번 ${esc(C[j])}" placeholder="${i?'(선택) ':''}${esc(C[j])}" autocomplete="off"${R}>`).join('')}`).join('')}</div></div>`; }
    case 'agree': return `<div class="bf-ck"><label><input type="checkbox" data-cta="${f.id}"${v?' checked':''}${D}>${esc(f.label)}${f.req?'':' <span class="opt">(선택)</span>'}</label></div>`;
    case 'photo': case 'file': { const L=T.files[f.id]||[], isP=f.type==='photo', mx=+f.max||1, capL=+f.cap||0;
      const slot=(x,i)=>{ const id=ctId(f,'u',i), cap=((v||{}).cap||[])[i]||'', need=i<(+f.min||0);
        if(isP) return `<div class="bf-pc${x?' has':''}"><div class="im"${x&&x.src?` style="background-image:url('${bpCssUrl(x.src)}')"`:''}>${x?(x.src?'':'<span>사진 불러오는 중…</span>'):`<span>사진 ${i+1}${need?' (필수)':' (선택)'}</span>`}<span class="tag">${i+1}</span></div>
          <div class="bf-pcb">${ro?'':`<input type="file" id="${id}" data-ctf="${f.id}" data-i="${i}" accept="image/jpeg,image/png,image/heic,image/webp" class="sr-only"><label class="btn sm" for="${id}">${x?'바꾸기':'올리기'}<span class="sr-only"> ${esc(f.label)} ${i+1}</span></label>${x?`<button type="button" class="btn sm ghost" data-act="ctfdel" data-k="${f.id}" data-v="${i}">삭제<span class="sr-only"> ${esc(f.label)} ${i+1}</span></button>`:''}`}</div>
          ${capL?`<div class="cap"><label class="sr-only" for="${ctId(f,'c',i)}">${esc(f.label)} ${i+1} 설명</label><input id="${ctId(f,'c',i)}" data-ctc="${f.id}" data-i="${i}" value="${esc(cap)}" maxlength="${capL}" placeholder="사진 설명 ${capL}자 이내" autocomplete="off"${R}>${ctCnt(f.id+'-c'+i,capL,cap)}</div>`:''}</div>`;
        return `<div class="ct-fs${x?' has':''}"><span class="ct-fn">${x?`<b>${esc(x.name||'파일')}</b>${x.keep&&!x.data?` <button type="button" class="btn sm ghost" data-act="ctfopen" data-k="${f.id}" data-v="${i}">열기<span class="sr-only"> ${esc(x.name||'')}</span></button>`:''}`:`<span class="muted">파일 ${i+1}${need?' (필수)':' (선택)'}</span>`}</span>
          ${ro?'':`<span class="bf-row"><input type="file" id="${id}" data-ctf="${f.id}" data-i="${i}" class="sr-only"><label class="btn sm" for="${id}">${x?'바꾸기':'올리기'}<span class="sr-only"> ${esc(f.label)} ${i+1}</span></label>${x?`<button type="button" class="btn sm ghost" data-act="ctfdel" data-k="${f.id}" data-v="${i}">삭제<span class="sr-only"> ${esc(f.label)} ${i+1}</span></button>`:''}</span>`}</div>`; };
      const body=isP?`<div class="bf-ph">${Array.from({length:mx},(_,i)=>slot(L[i],i)).join('')}</div>`:`<div class="ct-fl">${Array.from({length:mx},(_,i)=>slot(L[i],i)).join('')}</div>`;
      if(f.id==='tph') { const x=L[0]; return `<div class="bf-me"><div class="av"${x&&x.src?` style="background-image:url('${bpCssUrl(x.src)}')"`:''}>${x&&x.src?'':BP_PERSON}</div><div class="bf-f"><span class="l">${esc(f.label)} <span class="opt">(선택)</span></span><span class="small muted">${hint}</span>${ro?'':`<div class="bf-row"><input type="file" id="ct-tph" data-ctf="tph" data-i="0" accept="image/jpeg,image/png,image/heic,image/webp" class="sr-only"><label class="btn sm" for="ct-tph">${x?'바꾸기':'사진 올리기'}<span class="sr-only"> ${esc(f.label)}</span></label>${x?`<button type="button" class="btn sm ghost" data-act="ctfdel" data-k="tph" data-v="0">삭제<span class="sr-only"> ${esc(f.label)}</span></button>`:''}</div>`}</div></div>`; }
      return `<div class="bf-f"><span class="l">${esc(f.label)}${req} <span class="opt">${isP?`${+f.min?`${f.min}장 필수 · `:''}최대 ${mx}장${capL?` · 설명 ${capL}자`:''}`:`${+f.min?`${f.min}개 필수 · `:''}최대 ${mx}개 · 10MB 이하`}</span></span>${hint?`<span class="small muted">${hint}</span>`:''}${body}</div>`; }
  }
  return ''; }
function ctChecks(){ const miss=ctMissList(), n=(CT_T.srv.c.form||[]).filter(f=>f.req&&f.type!=='info').length;
  return `<ul class="bf-chk" id="ct-chk" aria-label="제출 요건"><li><span class="${miss.length?'n':'y'}">${miss.length?'부족':'충족'}</span>필수 항목 ${n-miss.length} / ${n}</li>${miss.slice(0,6).map(f=>`<li><span class="n">부족</span>${esc(f.label.length>24?f.label.slice(0,23)+'…':f.label)}</li>`).join('')}${miss.length>6?`<li class="muted">외 ${miss.length-6}개</li>`:''}</ul>`; }
function ctCards(){ const L=ctList();
  return `<div class="stack bf"><div class="bf-top"><div><h1>공모전</h1><p>지금 참여할 수 있는 공모입니다.</p></div></div><div class="ct-tcs">${L.map(c=>{ const me=c.me||[], st=me[0]?BP_ST[me[0].st]:null;
    return `<button type="button" class="ct-tc" data-act="ctopen" data-v="${esc(c.id)}"><b>${esc(c.name)}</b><span class="small muted">${c.win==='open'?`접수 중 · 마감 ${bpDue(c)}`:c.win==='before'?`${bpDt(c.open)}부터 접수`:c.result?'결과 안내':'접수 마감'}</span>${c.test?'<span class="bf-chip fix">시험 계정</span>':''}${st?`<span class="bf-chip ${st[1]}">${st[0]}${me.length>1?` 외 ${me.length-1}건`:''}</span>`:'<span class="bf-chip">작성 전</span>'}</button>`; }).join('')}</div></div>`; }
function viewTBp(){ const g=tGuard(); if(g) return g; const U=S.ui, L=ctList();
  if(!bpTOk()) return `<div class="stack"><div class="notice">지금 참여할 수 있는 공모가 없습니다.</div></div>`;
  if(U.ctCid&&!L.some(c=>c.id===U.ctCid)) U.ctCid='';
  if(!U.ctCid&&L.length===1) U.ctCid=L[0].id;
  if(!U.ctCid) return ctCards();
  if(CT_T&&(CT_T.tid!==U.tAuth||CT_T.cid!==U.ctCid)) CT_T=null;
  const back=L.length>1?`<button type="button" class="btn sm ghost" data-act="ctback">공모 목록</button>`:'';
  if(!CT_T){ if(!U.ctBusy&&!U.ctErr) setTimeout(()=>ctTLoad(U.ctCid),0);
    return `<div class="stack bf"><div class="bf-top"><div><h1>공모전</h1></div>${back}</div>${U.ctErr?`<div class="notice bad">${esc(U.ctErr)} <button class="btn sm" data-act="ctreload">다시 불러오기</button></div>`:'<div class="notice"><span class="spin" aria-hidden="true"></span> 불러오는 중…</div>'}</div>`; }
  const T=CT_T, c=T.srv.c, me=T.srv.me||{}, m=ctMine(), md=ctTMode(), ro=md==='ro', busy=U.ctBusy, poster=c.out==='poster', mx=+c.who.max||1, mine=T.srv.mine||[];
  const st=m?BP_ST[m.st]:null, left=c.due?Math.ceil((new Date(String(c.due).replace(' ','T')+':00')-new Date())/864e5):null;
  const chips=`<div class="bf-st">${c.test?'<span class="bf-chip fix">시험 계정</span>':''}${st?`<span class="bf-chip ${st[1]}">${st[0]}${m.no&&m.st!=='draft'?' · '+esc(m.no):''}</span>`:'<span class="bf-chip">작성 전</span>'}${c.win==='open'&&c.due?`<span class="bf-chip due">마감 ${bpDue(c)}${left!=null&&left>=0&&left<=14?' · D-'+left:''}</span>`:c.win==='fix'&&m&&m.st==='fix'?`<span class="bf-chip due">보완 마감 ${bpDt(c.fixDue)}</span>`:''}${back}</div>`;
  const RS={pres:'선정 및 성과공유회 발표 사례로 선정되었습니다. 발표 일정은 따로 안내드리겠습니다.',top:'선정되었습니다. 시상 내용은 따로 안내드리겠습니다.'};
  const tt=m?ctTitleOf(c,m.d):'';
  const res=c.result&&m&&m.st==='ok'?`<div class="bp-res ${m.sel==='pres'||m.sel==='top'?'on':''}" role="status"><b>결과 안내</b><p>${RS[m.sel]?`제출하신 「${esc(tt)}」이 ${RS[m.sel]}`:'공모에 참여해 주셔서 감사합니다. 아쉽게도 이번에는 선정되지 않았습니다.'}</p></div>`:'';
  const msg=res||(m&&m.st==='fix'?`<div class="notice bad" role="status"><b>보완 요청</b> ${esc(m.why||'')}<div class="small">고친 뒤 「다시 제출」을 눌러 주시기 바랍니다.${c.win!=='open'?` 보완 마감은 ${bpDt(c.fixDue)}입니다.`:''}</div></div>`
    :c.win==='before'?`<div class="notice">${bpDt(c.open)}부터 낼 수 있습니다.</div>`
    :ro?`<div class="notice">접수 기간(${bpDue(c)}까지)이 지나 고칠 수 없습니다.${m&&m.st!=='draft'?' 제출한 내용은 그대로 볼 수 있습니다.':''}</div>`
    :m&&m.st==='ok'?'<div class="notice ok">센터에서 요건을 확인했습니다. 마감 전까지 고칠 수 있으며, 고치면 다시 제출해야 합니다.</div>'
    :m&&m.st==='sub'?`<div class="notice">제출했습니다. 마감(${bpDue(c)}) 전까지 고칠 수 있습니다.</div>`:'');
  const many=mx>1||mine.length>1?`<div class="ct-mine" role="group" aria-label="내 제출"><span class="small">내 제출 ${mine.length} / ${mx}건</span>${mine.map(o=>`<button type="button" class="btn sm${o.id===T.eid?' pri':''}" data-act="ctpick" data-v="${esc(o.id)}" aria-pressed="${o.id===T.eid}">${esc(ctTitleOf(c,o.d)||'제목 없음')} · ${BP_ST[o.st][0]}</button>`).join('')}${!ro&&mine.length<mx&&T.eid?'<button type="button" class="btn sm" data-act="ctnew">새로 쓰기</button>':''}${m&&m.st==='draft'&&!m.no&&!ro?'<button type="button" class="btn sm ghost dz" data-act="ctdel">이 작성 중 지우기</button>':''}</div>`:'';
  let sec='', secs=[], cur=null;
  (c.form||[]).forEach(f=>{ const s=f.sec||''; if(!cur||s!==sec){ sec=s; cur={t:s,items:[]}; secs.push(cur); } cur.items.push(f); });
  const who=`<div class="bf-r2"><div class="bf-f"><label for="ct-nm">강사명</label><input id="ct-nm" value="${esc(me.name||'')}" readonly></div><div class="bf-f"><label for="ct-tel">연락처</label><input id="ct-tel" value="${esc(fmtPhone(me.phone||''))}" readonly></div></div>`;
  const body=secs.map((s,i)=>{ const S=ctSec(c,s.t), info=S.p?s.items.filter(f=>f.type==='info'&&!f.hint):[], rest=s.items.filter(f=>!info.includes(f));
    const ttl=/^[①-⑳]/.test(s.t)?`<span class="no" aria-hidden="true">${s.t[0]}</span>${esc(s.t.slice(1).trim())}`:esc(s.t);
    return `<section class="bf-sec${S.p?' ct-cs':''}" id="ctsec${i}" aria-labelledby="cts${i}"${S.p?` style="${ctPalVars(S.p)}"`:''}>${s.t?`<h2 id="cts${i}">${ttl}${S.sub?` <small>${esc(S.sub)}</small>`:''}</h2>`:`<h2 id="cts${i}" class="sr-only">입력 ${i+1}</h2>`}${info.map(f=>`<p class="ct-cd">${esc(f.label)}</p>`).join('')}${i===0?who:''}${rest.map(f=>{ const h=ctFieldHtml(f,ro), same=S.p&&ctImpSp(f.label)===ctImpSp(s.t.replace(/^[①-⑳]\s*/,'')); return same?`<div class="ct-same">${h}</div>`:h; }).join('')}</section>`; }).join('');
  const btns=ro?'':`<button type="button" class="btn" data-act="ctsave" ${busy?'disabled':''}>${busy==='save'?'<span class="spin" aria-hidden="true"></span> 저장 중…':'임시 저장'}</button><button type="button" class="btn pri" data-act="ctsub" ${busy?'disabled':''}>${busy==='sub'?'<span class="spin" aria-hidden="true"></span> 제출 중…':m&&m.st&&m.st!=='draft'?'다시 제출':'제출하기'}</button>`;
  const pdfLab=poster?'포스터 PDF 다운로드':'요약표 PDF 다운로드';
  const steps=ctSteps(c,secs);
  if(steps) setTimeout(ctHdrH,0);
  const aside=c.out==='none'?`<aside class="bf-pv" aria-labelledby="ct-pvh"><h2 id="ct-pvh">제출 요건</h2><div class="bf-pvf">${ctChecks()}</div></aside>`
    :`<aside class="bf-pv" aria-labelledby="ct-pvh"><h2 id="ct-pvh">${poster?'포스터 미리보기':'제출 요건'}</h2>${poster?`<div class="bf-pvb"><div class="bp-pvw" aria-hidden="true">${bpPoster(ctPosterD(c,ctD4Out(),me.name,ctFieldVal()),ctPosterImg(ctImgOut(),c),true)}</div></div>`:''}
     <div class="bf-pvf">${ctChecks()}<button type="button" class="btn" data-act="ctpdf" ${U.ctPdf?'disabled':''}>${U.ctPdf?'<span class="spin" aria-hidden="true"></span> PDF 만드는 중…':pdfLab}</button></div></aside>`;
  if(poster) setTimeout(bpPvScale,0);
  return `<div class="stack bf">
  <div class="bf-top"><div><h1>${esc(c.name)}</h1><p>접수 ${bpDt(c.open)} ~ ${bpDue(c)}${c.formFile?` · <button type="button" class="lnk" data-act="ctform" ${U.ctFf?'disabled':''}>${U.ctFf?'받는 중…':'양식 원본 보기'}<span class="sr-only"> ${esc(c.formFile.name)}</span></button>`:''}</p></div>${chips}</div>${msg}${T.back?ctBackNote():''}${many}
  ${steps}<div class="bf-g"><div class="bf-form">${body}</div>${aside}</div>
  ${ro?'':`<div class="bf-bar${T_RL.out?' out':''}">${T_RL.out?'<div class="bf-out" role="status"><span>로그인이 만료된 상태입니다. 쓰던 내용은 그대로 있습니다.</span><button type="button" class="btn sm" data-act="trlopen">다시 로그인</button></div>':`<span class="small muted" id="ct-dirty" aria-live="polite">${T.dirty?'저장하지 않은 내용이 있습니다':m?`마지막 저장 ${esc(bpDt(m.at))}`:'아직 저장하지 않았습니다'}</span>`}<div class="bf-row">${btns}</div></div>`}
  </div>`; }
/* 11.514 단계 줄: 번호(①~)가 붙은 구역이 3개 이상이면 양식 색으로 줄을 그림. 누르면 그 구역으로 이동, 필수 칸을 다 채우면 「완료」 */
function ctStepDone(s){ return s.items.filter(f=>f.req&&f.type!=='info').every(f=>!ctEmpty(f,f.type==='field'?ctFieldVal():CT_T.d[f.id])); }
function ctSteps(c,secs){ const L=secs.map((s,i)=>({s,i})).filter(x=>/^[①-⑳]/.test(x.s.t)); if(L.length<3) return '';
  /* 구역에 「단계 이름」이 있으면 그 이름으로 묶음(⑤ · ⑥ → 「⑤⑥ 바람·TIP」 한 칸), 없는 구역은 단계 줄에서 뺌. 아무 구역에도 없으면 번호 구역마다 한 칸 */
  const named=L.some(x=>ctSec(c,x.s.t).step), G=[];
  L.forEach(x=>{ const S=ctSec(c,x.s.t), lab=named?S.step:x.s.t; if(!lab) return; const g=G[G.length-1]; if(g&&g.lab===lab) g.secs.push(x); else G.push({lab,secs:[x],S}); });
  if(G.length<2) return '';
  return `<nav class="ct-steps" aria-label="작성 단계"><ol>${G.map(g=>{ const dn=g.secs.every(x=>!x.s.items.some(f=>f.req)||ctStepDone(x.s))&&g.secs.some(x=>x.s.items.some(f=>f.req)), m=g.lab.match(/^([①-⑳]+)\s*(.*)$/), no=m?m[1]:'', tx=m?m[2]:g.lab;
    return `<li${g.S.p?` style="${ctPalVars(g.S.p)}"`:''} class="${g.S.p?'':'np'}${dn?' dn':''}"><button type="button" data-act="ctstep" data-v="${g.secs[0].i}" title="${esc(g.secs.map(x=>x.s.t).join(' · '))}">${no?`<span class="no" aria-hidden="true">${no}</span><span class="sr-only">${[...no].map(ch=>'①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳'.indexOf(ch)+1).join('·')}단계 </span>`:''}<span class="tx">${esc(tx)}</span>${dn?'<span class="ok">완료</span>':''}</button></li>`; }).join('')}</ol></nav>`; }
/* 단계 줄은 위 머리(header.top, 고정) 바로 밑에 붙음 → 머리 높이를 --ct-hdr로 */
function ctHdrH(){ const h=document.querySelector('header.top'), p=h&&getComputedStyle(h).position; document.documentElement.style.setProperty('--ct-hdr',(p==='sticky'||p==='fixed')?h.offsetHeight+'px':'0px'); }
window.addEventListener('resize',()=>{ if(document.querySelector('.ct-steps')) ctHdrH(); });
function ctTitleOf(c,d){ const F=(c&&c.form)||[], f=F.find(x=>x.title)||F.find(x=>x.id===(typeof ctPMap==='function'?ctPMap(c).title:'title'));   /* 표시한 항목이 없으면 포스터의 사례 제목 칸 항목 (11.537 · 11.538) */ if(!f||!d) return ''; const v=d[f.id]; return Array.isArray(v)?v.filter(Boolean).join(' '):String(v||''); }

/* 입력할 때는 화면 전체를 다시 그리지 않고 글자 수 · 미리보기 · 요건만 고침 */
let CT_PV_T = 0;
function ctPvRefresh(){ clearTimeout(CT_PV_T); CT_PV_T=setTimeout(()=>{ if(!CT_T) return; const c=CT_T.srv.c, w=document.querySelector('.bf .bp-pvw');
  if(w&&c.out==='poster'){ w.innerHTML=bpPoster(ctPosterD(c,ctD4Out(),(CT_T.srv.me||{}).name,ctFieldVal()),ctPosterImg(ctImgOut(),c),true); bpPvScale(); }
  const ck=document.getElementById('ct-chk'); if(ck) ck.outerHTML=ctChecks();
  const sb=document.querySelector('.bf .ct-steps'); if(sb){ let sec='', cur=null; const secs=[]; (c.form||[]).forEach(f=>{ const x=f.sec||''; if(!cur||x!==sec){ sec=x; cur={t:x,items:[]}; secs.push(cur); } cur.items.push(f); }); const h=ctSteps(c,secs); if(h) sb.outerHTML=h; } },160); }
function ctDirty(){ if(!CT_T) return; const was=CT_T.dirty; CT_T.dirty=true; const e=document.getElementById('ct-dirty'); if(e) e.textContent='저장하지 않은 내용이 있습니다';
  clearTimeout(CT_DK_T); CT_DK_T=setTimeout(ctDraftSave,800); if(!was&&typeof nverPaint==='function') nverPaint(); }
const ctCntSet = (key,t) => { const c=document.getElementById('ctc-'+key); if(c){ const n=[...t.value].length, lim=+t.getAttribute('maxlength')||0; c.lastElementChild.textContent=`${n} / ${lim}자`; c.classList.toggle('over',lim&&n>lim); } };
document.addEventListener('input',e=>{ const t=e.target; if(t&&t.id==='ct-clsq'&&CT_T){ S.ui.ctClsQ=t.value; S.ui.ctClsMore=false; const w=document.getElementById('ct-clsl'); if(w) w.innerHTML=ctClsList(CT_T.srv.cls||[]); return; }
  if(!CT_T||!t||!t.dataset||t.readOnly) return; const D=CT_T.d;
  if(t.dataset.ctk!=null&&t.type!=='radio'){ const k=t.dataset.ctk, i=t.dataset.i, j=t.dataset.j; if(j!=null) D[k][+i][+j]=t.value; else if(i!=null) D[k][+i]=t.value; else D[k]=t.value; if(i==null) ctCntSet(k,t); ctDirty(); ctPvRefresh(); return; }
  if(t.dataset.ctc!=null){ const k=t.dataset.ctc, i=+t.dataset.i; D[k]=D[k]||{cap:[]}; D[k].cap=D[k].cap||[]; D[k].cap[i]=t.value; ctCntSet(k+'-c'+i,t); ctDirty(); ctPvRefresh(); } });
function ctReadFile(file,img){ return new Promise((ok,no)=>{
  if(img) return bpImgRead(file).then(d=>ok({src:d,data:d,name:file.name})).catch(no);
  if(file.size>10*1024*1024) return no(new Error('10MB 이하 파일만 올릴 수 있습니다.'));
  const r=new FileReader(); r.onload=()=>{ let d=String(r.result); const ext=(file.name.match(/\.(\w+)$/)||[])[1]||'', M={hwp:'application/x-hwp',hwpx:'application/hwp+zip',pdf:'application/pdf',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',zip:'application/zip',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png'};
    const mt=M[ext.toLowerCase()]; if(!mt) return no(new Error('사진 · PDF · 한글 · 워드 · 엑셀 · 파워포인트 · zip 파일만 올릴 수 있습니다.')); d=d.replace(/^data:[^;]*;/,'data:'+mt+';'); ok({data:d,name:file.name}); };
  r.onerror=()=>no(new Error('파일을 읽지 못했습니다.')); r.readAsDataURL(file); }); }
function bpImgRead(file){ return new Promise((ok,no)=>{ if(String(file.type||'').toLowerCase().indexOf('image')!==0&&!/\.(jpe?g|png|heic|webp)$/i.test(file.name)) return no(new Error('사진(jpg · png)만 올릴 수 있습니다.'));
  const url=URL.createObjectURL(file), im=new Image();
  im.onload=()=>{ const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement('canvas'); c.width=Math.round(im.naturalWidth*k); c.height=Math.round(im.naturalHeight*k);
    const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg',0.85)); };
  im.onerror=()=>{ URL.revokeObjectURL(url); no(new Error('이 사진 형식은 열 수 없습니다. jpg · png로 올려 주시기 바랍니다.')); };
  im.src=url; }); }
document.addEventListener('change',e=>{ const t=e.target; if(!CT_T||!t) return; const D=CT_T.d;
  if(t.id==='ct-tf'){ CT_T.tf=t.value; ctDirty(); render(); return; }
  if(t.dataset&&t.dataset.ctk!=null&&(t.type==='radio'||t.tagName==='SELECT'||t.type==='date')){ D[t.dataset.ctk]=t.value; ctDirty(); ctPvRefresh(); return; }
  if(t.dataset&&t.dataset.ctm!=null){ const k=t.dataset.ctm; D[k]=[...document.querySelectorAll(`[data-ctm="${k}"]:checked`)].map(x=>x.value); ctDirty(); ctPvRefresh(); return; }
  if(t.dataset&&t.dataset.cta!=null){ D[t.dataset.cta]=t.checked; ctDirty(); ctPvRefresh(); return; }
  if(t.dataset&&t.dataset.ctf!=null&&t.files&&t.files[0]){ const k=t.dataset.ctf, i=+t.dataset.i, f=ctF(k); if(!f) return; S.ui.ctBusy='img'; render();
    ctReadFile(t.files[0],f.type==='photo').then(x=>{ CT_T.files[k]=CT_T.files[k]||[]; CT_T.files[k][i]=x; S.ui.ctBusy=''; ctDirty(); render(); }).catch(err=>{ S.ui.ctBusy=''; render(); toast(err.message); }); }
});
window.addEventListener('beforeunload',e=>{ if(typeof NVER!=='undefined'&&NVER.go) return; if(CT_T&&CT_T.dirty&&S&&S.ui&&S.ui.role==='teacher'){ e.preventDefault(); e.returnValue=''; } });
/* 화면을 떠나는 순간(다른 앱으로 · 탭 전환 · 새로 고침)에는 기다리지 않고 바로 보관 */
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') ctDraftSave(); });
window.addEventListener('pagehide',ctDraftSave);
/* 새 버전 띠(078)에 알림: 쓰던 공모 글이 있음 · 새로 고침 뒤에도 이어짐 */
if(typeof NVER_DIRTY!=='undefined') NVER_DIRTY.push(()=>!!(CT_T&&CT_T.dirty&&S&&S.ui&&S.ui.role==='teacher'));
if(typeof NVER_KEEP!=='undefined') NVER_KEEP.push(()=>{ if(!(CT_T&&CT_T.dirty&&S&&S.ui&&S.ui.role==='teacher'&&CT_T.tid===S.ui.tAuth&&ctTMode()!=='ro')) return null; const n=ctNewFiles(); return {n:n.p+n.f, lab:ctNewLab(n.p,n.f), j:n.f?'는':'은', cls:!!CT_T.srv.c.who.cls, flush:ctDraftSave}; });

/* ── 동작 ── */
function ctPayload(submit){ const T=CT_T, c=T.srv.c, d={}, files={};
  (c.form||[]).forEach(f=>{ if(f.type==='info') return; if(f.type==='photo'||f.type==='file'){ d[f.id]={cap:((T.d[f.id]||{}).cap||[]).slice()}; files[f.id]=(T.files[f.id]||[]).map(x=>x?(x.data?{data:x.data,name:x.name||''}:{keep:x.keep}):null); } else if(f.type!=='cls') d[f.id]=T.d[f.id]; });
  return {eid:T.eid||'', rid:T.rid, field:T.rid==='TEST'?(T.tf||CT_FIELDS[0]):'', d, files, submit:!!submit}; }
function ctBrief(r){ const c=r.c, me=(CT_T.srv.mine||[]).map(o=>({id:o.id,st:o.st,no:o.no||'',why:o.why||'',sel:o.sel||''})); S.ct=ctList().map(x=>x.id===c.id?{...x,me}:x); }
function ctPut(submit){ const U=S.ui; U.ctBusy=submit?'sub':'save'; render();
  return ctCallAs(submit?'제출':'임시 저장','teacherCtPut',CT_T.cid,ctPayload(submit)).then(r=>{ const T=CT_T, L=(T.srv.mine||[]).filter(o=>o.id!==r.mine.id).concat([r.mine]); T.srv={...T.srv,mine:L,c:{...T.srv.c,...r.c},img:{...(T.srv.img||{}),[r.mine.id]:r.img}};
      ctLoadEntry(r.mine); ctBrief(r); U.ctBusy=''; render(); toast(submit?`제출했습니다 · 접수번호 ${r.mine.no}`:'임시 저장했습니다'); })
    .catch(e=>{ U.ctBusy=''; render(); toast(e.message); }); }
function bpTAct(a,el){ const U=S.ui, v=el&&el.dataset?el.dataset.v:'';
  if(a==='ctopen'){ U.ctCid=v; CT_T=null; U.ctErr=''; U.ctClsQ=''; U.ctClsP=''; U.ctClsMore=false; U.ctClsOpen=false; return true; }
  if(a==='ctclsp'){ U.ctClsP=v; U.ctClsMore=false; setTimeout(()=>{ const b=document.querySelector(`[data-act=ctclsp][data-v="${CSS.escape(v)}"]`); if(b) b.focus(); },0); return true; }
  if(a==='ctclsmore'){ U.ctClsMore=true; return true; }
  if(a==='ctclsch'){ U.ctClsOpen=true; setTimeout(()=>{ const b=document.querySelector('.ctk-r.on')||document.querySelector('.ctk-r'); if(b) b.focus(); },0); return true; }
  if(a==='ctclsx'){ U.ctClsOpen=false; setTimeout(()=>{ const b=document.querySelector('[data-act=ctclsch]'); if(b) b.focus(); },0); return true; }
  if(a==='ctclspick'){ if(!CT_T||ctTMode()==='ro') return false; const prev=CT_T.rid; if(v===prev){ U.ctClsOpen=false; return true; }
    const filled=prev&&(CT_T.srv.c.form||[]).some(f=>f.auto&&f.type==='short'&&String(CT_T.d[f.id]||'').trim());
    if(filled&&!confirm('학급을 바꾸면 자동으로 채운 칸(학교 · 프로그램 · 대상 · 기간 등)이 새 학급 값으로 바뀝니다. 바꿀까요?')) return false;
    CT_T.rid=v; ctClsFill(); ctDirty(); U.ctClsOpen=false; setTimeout(()=>{ const b=document.querySelector('[data-act=ctclsch]'); if(b) b.focus({preventScroll:true}); },0); return true; }
  if(a==='ctgo'){ U.ctCid=v; if(CT_T&&CT_T.cid!==v) CT_T=null; U.ctErr=''; goView('tbp'); window.scrollTo({top:0}); return false; }
  if(a==='ctback'){ if(CT_T&&CT_T.dirty&&!confirm('저장하지 않은 내용이 있습니다. 공모 목록으로 갈까요?')) return false; if(CT_T) ctDraftDrop(CT_T.cid); U.ctCid=''; CT_T=null; return true; }
  if(a==='ctreload'){ U.ctErr=''; CT_T=null; delete CT_PRE[U.ctCid]; return true; }
  if(a==='ctstep'){ const e=document.getElementById('ctsec'+(el&&el.dataset.v)); if(e){ e.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); const h=e.querySelector('h2'); if(h){ h.tabIndex=-1; h.focus({preventScroll:true}); } } return false; }
  if(a==='ctform'&&CT_T){ if(U.ctFf) return false; U.ctFf=true; render(); ctCall('teacherCtFormFile',CT_T.cid).then(r=>fetch(r.data).then(z=>z.blob()).then(b=>raSave(b,r.name))).catch(e=>toast(e.message)).finally(()=>{ U.ctFf=false; render(); }); return false; }
  if(!CT_T||!/^ct/.test(a)) return null;
  switch(a){
    case 'ctsave': { if(U.ctBusy) return false; if(CT_T.srv.c.who.cls&&!CT_T.rid){ toast('학급을 먼저 골라 주시기 바랍니다'); return false; }
      const m=ctMine(); if(m&&(m.st==='sub'||m.st==='ok')&&!confirm('임시 저장하면 제출이 취소되고 「작성 중」으로 바뀝니다.\n마감 전에 다시 「제출하기」를 눌러야 접수됩니다. 계속할까요?')) return false;
      ctPut(false); return false; }
    case 'ctsub': { if(U.ctBusy) return false; if(CT_T.srv.c.who.cls&&!CT_T.rid){ toast('학급을 먼저 골라 주시기 바랍니다'); return false; }
      const miss=ctMissList(); if(miss.length){ toast('제출 요건이 부족합니다: '+miss.map(f=>f.label.length>14?f.label.slice(0,13)+'…':f.label).join(' · ')); const s=document.getElementById('ct-chk'); if(s) s.scrollIntoView({block:'nearest',behavior:'smooth'}); return false; }
      const m=ctMine(), c=CT_T.srv.c; if(!confirm(m&&m.st==='fix'?'보완한 내용으로 다시 제출할까요?':`제출할까요?\n마감(${bpDue(c)}) 전까지는 고쳐서 다시 낼 수 있습니다.`)) return false;
      ctPut(true); return false; }
    case 'ctfdel': { const k=el.dataset.k, i=+v, f=ctF(k); if(!confirm(`${f?f.label:''} ${i+1}을 삭제할까요?`)) return false; (CT_T.files[k]||[])[i]=null; ctDirty(); return true; }
    case 'ctfopen': { const k=el.dataset.k, x=(CT_T.files[k]||[])[+v]; if(!x||!x.keep) return false;
      ctCall('teacherCtFile',CT_T.cid,CT_T.eid,x.keep).then(r=>{ const b=fetch(r.data).then(z=>z.blob()); b.then(bl=>raSave(bl,r.name)); }).catch(e=>toast(e.message)); return false; }
    case 'ctdrx': { const m=ctMine(); if(!CT_T.back||!confirm(m?'이어 온 내용을 버리고 마지막으로 저장한 내용을 불러올까요?\n버린 내용은 되돌릴 수 없습니다.':'이어 온 내용을 버릴까요?\n버린 내용은 되돌릴 수 없습니다.')) return false;
      ctLoadEntry(m||null); toast(m?'저장된 내용으로 되돌렸습니다':'이어 온 내용을 버렸습니다'); return true; }
    case 'ctpick': { if(v===CT_T.eid) return false; if(CT_T.dirty&&!confirm('저장하지 않은 내용이 있습니다. 다른 제출로 갈까요?')) return false; ctLoadEntry((CT_T.srv.mine||[]).find(o=>o.id===v)); return true; }
    case 'ctnew': { if(CT_T.dirty&&!confirm('저장하지 않은 내용이 있습니다. 새로 쓸까요?')) return false; ctLoadEntry(null); return true; }
    case 'ctdel': { const m=ctMine(); if(!m||!confirm('이 작성 중인 것을 지울까요?\n올린 사진 · 파일도 함께 지워지고 되돌릴 수 없습니다.')) return false;
      U.ctBusy='del'; render(); ctCall('teacherCtDel',CT_T.cid,m.id).then(()=>{ const T=CT_T; T.srv.mine=(T.srv.mine||[]).filter(o=>o.id!==m.id); ctLoadEntry(T.srv.mine[0]||null); ctBrief({c:T.srv.c}); U.ctBusy=''; render(); toast('지웠습니다'); }).catch(e=>{ U.ctBusy=''; render(); toast(e.message); }); return false; }
    case 'ctpdf': { if(U.ctPdf) return false; U.ctPdf=true; render(); const c=CT_T.srv.c, me=CT_T.srv.me||{}, m=ctMine()||{}, o={no:m.no||'',d:ctD4Out(),field:ctFieldVal()};
      ctOutPdf(c,o,ctImgOut(),me.name).then(b=>{ U.ctPdf=false; render(); raSave(b,ctOutName(c,o,me.name)); toast('PDF를 내려받았습니다'); }).catch(e=>{ U.ctPdf=false; render(); toast(e.message||'PDF를 만들지 못했습니다'); }); return false; }
  }
  return null; }

/* 학급 목록 키보드: 화살표로 줄 사이 이동, Enter · Space로 고름 (11.555) */
document.addEventListener('keydown',e=>{ const t=e.target; if(!t||!t.classList||!t.classList.contains('ctk-r')) return;
  if(e.key==='Enter'||e.key===' '){ e.preventDefault(); t.click(); return; }
  const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key]; if(!d) return; e.preventDefault();
  const L=[...document.querySelectorAll('.ctk-r')], n=L[L.indexOf(t)+d]; if(n){ L.forEach(x=>x.tabIndex=-1); n.tabIndex=0; n.focus(); } });
