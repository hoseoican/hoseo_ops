/* ===== 민원 관리 대장 (10번 운영 점검 › 관리) =====
   한 건 = {id, biz, season, seasonName, date, src, kind(org 운영기관/site 참여기관/inst 강사), target, targetName, role(주/보조), rowId, school, org(운영 대학),
            type, level(1~3), desc, acts:[{d,who,t}], status(open/doing/done), reflect(평가 반영, 기본 true), by, at, upd}
   강사 민원은 강사 평가 감점에 들어감(종결 + 평가 반영인 것만). 강사 명단에 예전부터 있던 이슈 기록도 대장에 함께 보여 줌 */
const MW_KIND=[['org','운영기관'],['site','참여기관'],['inst','강사 · 보조강사']];
const MW_KL=k=>(MW_KIND.find(x=>x[0]===k)||['',''])[1];
const MW_TYPES={org:['강사 미배치·배치 지연','일정 임의 변경','보고·제출 지연','교구 미준비','민원 대응 미흡','기타'],
  site:['운영 조건 미충족(장비·교실)','일정 임의 변경·취소','학생 수 급변','연락 두절','협조 미흡','기타'],
  inst:['지각·조퇴','결강','무단 불참','중도 이탈','대체강사 진행','배정 후 취소','수업 품질','안전사고','태도·복무','서류 미비','민원','기타']};
const MW_ST=[['open','접수'],['doing','조치 중'],['done','종결']];
/* 배치 제한: 민원 기록에서 켜면 강사 기록 t.ban에 남김 → 관리자 화면(신청자 · 배치 · 인력 명단)에만 빨간 칩. 강사 · 학교 화면에는 보이지 않음 */
function mwBanApply(rec){ const t=rec&&rec.kind==='inst'?instOf(rec.target):null; if(!t) return; const on=!!rec.limit, cur=t.ban&&t.ban.mw===rec.id;
  if(on&&!cur){ t.ban={mw:rec.id,at:now(),by:rec.by||'',org:rec.org||'',why:rec.type||''}; save(); }
  else if(!on&&cur){ delete t.ban; save(); } }
const MW_SL=s=>(MW_ST.find(x=>x[0]===s)||MW_ST[0])[1];
const MW_SRC=['학교·기관 연락','학부모 민원','강사 연락','모니터링단','운영기관 발견','기타'];
const mwLvL=v=>(ISSUE_LV.find(l=>l[0]===String(v))||ISSUE_LV[0])[1];
function mwDB(){ return S.mwDB||(S.mwDB={list:[],loaded:false}); }
const mwCacheKey=()=>'anc_mw_'+(S.adminOrg||'hq');
function mwCachePut(){ const D=S.mwDB; if(!D||!D.loaded||D.cached) return; try{ localStorage.setItem(mwCacheKey(),JSON.stringify({list:D.list,at:now()})); }catch(e){} }
function mwLoad(fresh){ const D=mwDB(); if((D.loaded&&!D.cached)||D.loading) return;
  if(!kitOnGas()){ S.mwDB={list:S.mwLocal||[],loaded:true}; return; }
  if(!fresh&&!D.loaded){ try{ const c=JSON.parse(localStorage.getItem(mwCacheKey())||'null'); if(c&&Array.isArray(c.list)){ const P=mwPendLoad(), L=c.list.filter(x=>!P[x.id]).concat(Object.values(P).filter(x=>!x.gone)); S.mwDB={list:L,loaded:true,cached:true,loading:false,pend:P}; } }catch(e){} }
  const C=mwDB(); C.loading=true;
  run('adminMwLoad',ADMIN_KEY).then(d=>{ const old=mwDB(), pend={...mwPendLoad(),...(old.pend||{})}, list=((d&&d.list)||[]).filter(x=>!pend[x.id]); Object.values(pend).forEach(x=>{ if(!x.gone) list.push(x); });
    S.mwDB={list,loaded:true,pend}; mwCachePut(); bgRender();
    const P=Object.values(pend); if(P.length){ const put=P.filter(x=>!x.gone), del=P.filter(x=>x.gone).map(x=>x.id);
      Promise.all([put.length?run('adminMwPut',ADMIN_KEY,put):null,del.length?run('adminMwDel',ADMIN_KEY,del):null]).then(()=>{ const D=mwDB(); P.forEach(x=>{ if(D.pend[x.id]===x) delete D.pend[x.id]; }); mwPendSync(); mwCachePut(); if(put.length) toast(`보관해 둔 민원 기록 ${put.length}건을 저장했습니다`); }).catch(()=>{}); } })
  .catch(e=>{ const X=mwDB(); X.loading=false; if(!X.loaded){ X.loaded=true; X.err=typeof errMsg==='function'?errMsg(e):String(e&&e.message||e); } render(); }); }
/* 저장: 화면에 먼저 반영하고 서버로. 실패하면 알림(화면 값은 남겨 두고 다시 저장 가능) */
/* 기록마다 저장 상태(저장 중 · 저장됨 시각 · 실패)를 화면에 표시 */
function mwMark(id,st,msg){ const D=mwDB(); (D.ss=D.ss||{})[id]={st,at:now(),msg:msg||''}; if(route&&route()==='cons') render(); }
function mwSaveTag(id){ const D=mwDB(), x=(D.ss||{})[id]; if(!x){ return (D.pend||{})[id]?'<span class="small lv-warn">저장 안 됨 · 보관 중</span>':''; }
  return x.st==='saving'?'<span class="small muted">저장 중…</span>':x.st==='ok'?`<span class="small lv-ok">저장됨 ${esc(String(x.at).slice(-5))}</span>`:`<span class="small lv-crit">저장 실패</span> <button class="lnk small" data-act="mwretry" data-v="${esc(id)}">다시 저장</button>`; }
/* 저장 못 한 기록은 이 브라우저에 남겨 두었다가(새로 고침해도) 다음에 불러올 때 다시 저장 */
const mwPendKey=()=>'anc_mw_pend_'+(S.adminOrg||'hq');
function mwPendSync(){ const D=mwDB(); try{ const P=D.pend||{}; if(Object.keys(P).length) localStorage.setItem(mwPendKey(),JSON.stringify(P)); else localStorage.removeItem(mwPendKey()); }catch(e){} }
function mwPendLoad(){ try{ return JSON.parse(localStorage.getItem(mwPendKey())||'null')||{}; }catch(e){ return {}; } }
function mwSave(rec){ const D=mwDB(); const i=D.list.findIndex(x=>x.id===rec.id); if(i>=0) D.list[i]=rec; else D.list.push(rec);
  if(!kitOnGas()){ S.mwLocal=D.list; save(); return; }
  (D.pend=D.pend||{})[rec.id]=rec; mwPendSync(); kitSaveMsg('저장 중…'); mwMark(rec.id,'saving');
  run('adminMwPut',ADMIN_KEY,[rec]).then(()=>{ if(D.pend[rec.id]===rec) delete D.pend[rec.id]; mwPendSync(); kitSaveMsg('저장됨 · '+now()); mwMark(rec.id,'ok'); mwCachePut(); })
  .catch(e=>{ const m=String(e&&e.message||e).replace(/^Exception:\s*/,''); kitSaveMsg('저장 실패',true); mwMark(rec.id,'fail',m); toast(/알 수 없는 요청/.test(m)?'민원 관리 대장은 운영 서버를 새 버전(2026.11.26-2 이상)으로 배포해야 저장됩니다. 적은 내용은 이 브라우저에 보관했다가 배포 후 자동으로 저장합니다.':'민원 관리 대장을 저장하지 못했습니다: '+m); }); }
function mwRemove(id){ const D=mwDB(); D.list=D.list.filter(x=>x.id!==id);
  if(!kitOnGas()){ S.mwLocal=D.list; save(); return; }
  (D.pend=D.pend||{})[id]={id,gone:true}; mwPendSync();
  run('adminMwDel',ADMIN_KEY,[id]).then(()=>{ delete D.pend[id]; mwPendSync(); mwCachePut(); }).catch(e=>toast('삭제하지 못했습니다: '+String(e&&e.message||e).replace(/^Exception:\s*/,''))); }
const mwMine=()=>S.adminOrg||'';
const mwCanEdit=x=>!mwMine()||(x.kind!=='org'&&x.org===mwMine());
/* 강사 평가용: 그 강사의 대장 민원(모든 사업) → 강사 명단 이슈와 같은 모양 */
function mwInstIssues(t){ return (mwDB().list||[]).filter(x=>x.kind==='inst'&&x.target===t.id).map(x=>({id:x.id,mw:true,date:x.date,kind:x.type,level:x.level,school:x.rowId?(x.school||''):'',desc:x.desc,action:((x.acts||[]).slice(-1)[0]||{}).t||'',noPen:x.reflect===false,pend:x.status!=='done',status:x.status,by:x.by,at:x.at})); }
/* 강사 명단에만 있는 예전 이슈(대체 강의·강사 취소 자동 기록 포함)를 대장 목록 줄로 */
function mwLegacy(){ if(mwMine()) return []; const out=[];
  (S.instructors||[]).forEach(t=>(t.issues||[]).filter(x=>!x.del).forEach(x=>out.push({id:'lg_'+t.id+'_'+x.id,legacy:true,tid:t.id,biz:curBiz(),date:x.date||'',kind:'inst',target:t.id,targetName:t.name,type:x.kind,level:x.level,school:x.school||'',org:'',desc:x.desc||'',acts:x.action?[{d:x.date||'',who:x.by||'',t:x.action}]:[],status:'done',reflect:!x.noPen,by:x.auto?'자동':x.by||'',at:x.at||''})));
  return out; }
function mwAll(){ return (mwDB().list||[]).filter(x=>!x.biz||x.biz===curBiz()||x.kind==='inst').concat(mwLegacy()); }
/* 대상 후보 */
function mwTargets(kind){
  if(kind==='org') return ORGS.filter(o=>o!=='미지정').map(o=>[o,o]);
  if(kind==='site'){ const L=S.rows.filter(r=>rowBiz(r)===curBiz()&&(!mwMine()||orgOfRow(r)===mwMine())); return [...new Set(L.map(r=>r.school))].sort((a,b)=>a.localeCompare(b,'ko')).map(s=>[s,s]); }
  const ids=mwMine()?new Set(S.rows.filter(r=>orgOfRow(r)===mwMine()).flatMap(r=>[r.inst,r.asst]).filter(Boolean)):null;
  return (S.instructors||[]).filter(t=>!ids||ids.has(t.id)).slice().sort((a,b)=>String(a.name).localeCompare(String(b.name),'ko')).map(t=>[t.id,t.name]); }
function mwRowsFor(kind,target){ if(!target) return []; const L=S.rows.filter(r=>rowBiz(r)===curBiz()&&(!mwMine()||orgOfRow(r)===mwMine()));
  if(kind==='site') return L.filter(r=>r.school===target); if(kind==='inst') return L.filter(r=>r.inst===target||r.asst===target); if(kind==='org') return L.filter(r=>orgOfRow(r)===target).slice(0,0); return []; }
/* 검색 선택: 강사는 전화번호 뒤 4자리·이번 사업 배치 학교, 기관은 학교밖 여부·지역을 같이 보여 줌 */
function mwTDetail(kind,id){ if(kind==='inst'){ const t=(S.instructors||[]).find(x=>x.id===id)||{}, ph=String(t.phone||'').replace(/\D/g,''), sch=[...new Set(S.rows.filter(r=>rowBiz(r)===curBiz()&&(r.inst===id||r.asst===id)).map(r=>r.school))];
    return [ph?'···'+ph.slice(-4):'',sch.length?sch.slice(0,2).join(', ')+(sch.length>2?` 외 ${sch.length-2}곳`:''):''].filter(Boolean).join(' · '); }
  if(kind==='site'){ const r=S.rows.find(x=>x.school===id); return r?[isOut(r)?'학교밖':'학교',r.region||''].filter(Boolean).join(' · '):''; } return ''; }
function mwFindHtml(q){ const F=S.ui.mwForm; if(!F) return ''; const k=String(q||'').replace(/\s/g,''); if(!k) return '';
  const L=mwTargets(F.kind).filter(([id,l])=>{ if(String(l).replace(/\s/g,'').includes(k)) return true; if(F.kind==='inst'&&/^\d{2,}$/.test(k)){ const t=(S.instructors||[]).find(x=>x.id===id); return String((t&&t.phone)||'').replace(/\D/g,'').includes(k); } return false; });
  if(!L.length) return '<div class="small muted">찾는 대상이 없습니다</div>';
  return L.slice(0,12).map(([id,l])=>`<button type="button" class="btn sm" style="justify-content:flex-start;text-align:left" data-act="mwfpick" data-v="${esc(id)}"><b>${esc(l)}</b>&nbsp;<span class="small muted">${esc(mwTDetail(F.kind,id))}</span></button>`).join('')+(L.length>12?`<div class="small muted">${L.length-12}건 더 있음 · 더 자세히 입력해 주세요</div>`:''); }
/* 강사 민원에 운영 대학이 비어 있으면(관련 학급 없음·예전 기록) 그 강사가 배치된 학급의 운영 대학으로 */
function mwInstOrg(id){ const L=S.rows.filter(r=>r.inst===id||r.asst===id); const c={}; L.forEach(r=>{ const o=orgOfRow(r); if(o&&o!=='미지정') c[o]=(c[o]||0)+1; }); return Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||''; }
const mwToday=()=>fmtD(new Date());
function mwNew(o){ const r=o.rowId?S.rows.find(x=>x.id===o.rowId):null, kind=o.kind||'site';
  const D={id:'mw'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),biz:curBiz(),season:curSK(),seasonName:season().name,date:mwToday(),src:MW_SRC[0],kind,target:o.target||'',rowId:o.rowId||'',type:MW_TYPES[kind][0],level:'1',desc:'',status:'open',reflect:true,first:'',isNew:true};
  if(r){ if(kind==='site') D.target=r.school; D.school=r.school; if(kind==='inst'&&!D.target) D.target=r.inst||''; if(kind==='inst') D.role=r.asst===D.target?'보조':'주'; }
  if(kind==='inst'&&D.target&&!r){ const t=instOf(D.target); D.role=t&&t.asstOnly?'보조':'주'; }
  return D; }
/* 등록·수정 창 */
function mwFormRead(){ const F=S.ui.mwForm; if(!F) return; const g=i=>{ const e=document.getElementById(i); return e?e.value:null; };
  [['orgSel','mwf-org'],['date','mwf-date'],['src','mwf-src'],['target','mwf-target'],['rowId','mwf-row'],['type','mwf-type'],['level','mwf-level'],['desc','mwf-desc'],['status','mwf-status'],['first','mwf-first'],['role','mwf-role']].forEach(([k,i])=>{ const v=g(i); if(v!=null) F[k]=v; }); const lm=document.getElementById('mwf-limit'); if(lm) F.limit=lm.checked; }
function mwFormHtml(){ const F=S.ui.mwForm; if(!F) return ''; const T=mwTargets(F.kind), RW=mwRowsFor(F.kind,F.target);
  const opt=(L,cur)=>L.map(([v,l])=>`<option value="${esc(v)}" ${String(cur)===String(v)?'selected':''}>${esc(l)}</option>`).join('');
  const kinds=MW_KIND.filter(([k])=>!mwMine()||k!=='org');
  return `<div class="ov" data-act="mwx"><div class="drawer" role="dialog" aria-label="민원 등록" style="max-width:620px"><div class="stack" style="gap:10px">
   <div class="row between"><h2 style="margin:0">${F.isNew?'민원 등록':'민원 수정'}</h2><button class="btn sm" data-act="mwx">닫기</button></div>
   <div class="row" style="gap:8px;align-items:center"><span class="small"><b>대상 구분</b></span><div class="seg2" role="tablist">${kinds.map(([k,l])=>`<button class="${F.kind===k?'on':''}" data-act="mwfk" data-v="${k}" ${F.isNew?'':'disabled'}>${l}</button>`).join('')}</div></div>
    ${F.kind==='org'?`<label class="f">운영 대학<select id="mwf-target"><option value="">선택</option>${opt(T,F.target)}</select></label>`
      :`<div class="f" style="display:block"><span class="small">${F.kind==='site'?'학교 · 기관':'강사'}</span>${F.target?`<div class="row" style="gap:8px;align-items:center;min-height:36px"><b>${esc((T.find(x=>x[0]===F.target)||[0,F.kind==='inst'?instName(F.target):F.target])[1])}</b><span class="small muted">${esc(mwTDetail(F.kind,F.target))}</span><button class="btn sm" data-act="mwfclr">변경</button></div>`
        :`<input id="mwf-find" type="search" style="width:100%" autocomplete="off" placeholder="${F.kind==='site'?'학교 · 기관 이름으로 검색':'강사 이름 또는 전화번호 뒤 4자리'}" aria-label="대상 검색"><div id="mwf-found" class="stack" style="gap:2px;margin-top:4px"></div>`}</div>`}
   <div class="fgrid">
    ${F.kind==='inst'?`<label class="f">구분<select id="mwf-role">${opt([['주','주강사'],['보조','보조강사']],F.role||'주')}</select></label>`:''}
    ${F.kind!=='org'&&!mwMine()?(()=>{ const rr=F.rowId?S.rows.find(x=>x.id===F.rowId):null, auto=rr?orgOfRow(rr):(F.kind==='inst'&&F.target?mwInstOrg(F.target):''), cur=F.orgSel!=null?F.orgSel:(F.org&&F.org!==auto?F.org:''); return `<label class="f">운영 대학<select id="mwf-org"><option value="">${auto&&auto!=='미지정'?`자동 · ${esc(orgShort(auto)||auto)}`:'선택 (관련 학급이 없으면 직접 고르세요)'}</option>${opt(ORGS.filter(o=>o!=='미지정').map(o=>[o,orgShort(o)||o]),cur)}</select></label>`; })():''}
    ${F.kind!=='org'?`<label class="f">관련 학급 (선택)<select id="mwf-row"><option value="">없음</option>${opt(RW.map(r=>[r.id,`${r.school} · ${clsName(r)} · ${(prog(r.prog)||{}).name||''}`]),F.rowId)}</select></label>`:''}
    <label class="f">발생일<input type="date" id="mwf-date" value="${esc(F.date||'')}"></label>
    <label class="f">접수 경로<select id="mwf-src">${opt(MW_SRC.map(x=>[x,x]),F.src)}</select></label>
    <label class="f">유형<select id="mwf-type">${opt(MW_TYPES[F.kind].map(x=>[x,x]),F.type)}</select></label>
    <label class="f">정도<select id="mwf-level">${opt(ISSUE_LV,F.level)}</select></label>
    <label class="f">처리 상태<select id="mwf-status">${opt(MW_ST,F.status)}</select></label>
   </div>
   ${F.kind==='inst'?`<label class="ivradio mwlimit"><input type="checkbox" id="mwf-limit" ${F.limit?'checked':''}><span><b>배치 제한</b> <span class="small muted">관리자 화면(신청자 · 배치 · 인력 명단)에만 빨간 「배치 제한」 표시 · 강사 · 학교에는 보이지 않음</span></span></label>`:''}
   <label class="f">내용<textarea id="mwf-desc" rows="3" placeholder="예: 수업 시작 20분 지각, 학부모 민원 접수">${esc(F.desc||'')}</textarea></label>
   ${F.isNew?`<label class="f">조치 내용 (선택)<input id="mwf-first" value="${esc(F.first||'')}" placeholder="예: 강사 면담 후 재발 방지 안내"></label>`:''}
   <div class="row"><button class="btn pri" data-act="mwsave">저장</button><button class="btn" data-act="mwx">취소</button></div>
  </div></div></div>`; }
/* 대장 화면 */
function csMw(){ const D=mwDB(); if(!D.loaded){ mwLoad(); return '<div class="panel">민원 관리 대장을 불러오는 중…</div>'; }
  const u=S.ui, all=mwAll(), q=String(u.mwQ||'').trim();
  const f={k:u.mwK||'',s:u.mwS||'',l:u.mwL||'',o:u.mwO||'',sea:u.mwSea||''};
  const orgOf=x=>x.kind==='org'?x.target:(x.org||(x.kind==='inst'?mwInstOrg(x.target):''));
  const pass=(x,skip)=>(skip==='k'||!f.k||x.kind===f.k)&&(skip==='s'||!f.s||x.status===f.s)&&(skip==='l'||!f.l||String(x.level)===f.l)&&(skip==='o'||!f.o||orgOf(x)===f.o)&&(skip==='sea'||!f.sea||x.season===f.sea)
    &&(!q||[x.targetName,x.target,x.school,x.type,x.desc,orgOf(x),...(x.acts||[]).map(a=>a.t)].some(v=>String(v||'').includes(q)));
  const L=all.filter(x=>pass(x)).sort((a,b)=>(a.status==='done')-(b.status==='done')||String(b.date).localeCompare(String(a.date)));
  const cnt=(k,v,fn)=>all.filter(x=>pass(x,k)&&fn(x)===v).length;
  const seas=[...new Set(all.map(x=>x.season).filter(Boolean))].sort().reverse();
  const tName=x=>x.kind==='inst'?(instName(x.target)||x.targetName||x.target)+(x.role==='보조'?' (보조)':''):(x.targetName||x.target);
  const open=all.filter(x=>x.status!=='done'), lvC=v=>v==='3'?'lv-crit':v==='2'?'lv-warn':'muted';
  const row=x=>{ const last=(x.acts||[]).slice(-1)[0], on=u.mwOpen===x.id;
    return `<tr class="${on?'sel':''}"><td class="mono nowrap">${esc(x.date||'')}</td><td><span class="chip sm">${esc(MW_KL(x.kind))}</span></td><td><b>${esc(tName(x))}</b>${x.kind!=='site'&&x.school&&x.rowId?`<div class="small muted">${esc(x.school)}</div>`:''}</td>
     <td class="small">${orgOf(x)?esc(orgShort(orgOf(x))):'<span class="muted">-</span>'}</td><td class="small">${esc(x.type||'')}${x.limit?' <span class="chip bad" style="font-size:11px;padding:0 6px">배치 제한</span>':''}</td><td class="small ${lvC(String(x.level))}">${esc(mwLvL(x.level))}</td>
     <td class="small" style="max-width:320px">${esc(String(x.desc||'').slice(0,80))}${String(x.desc||'').length>80?'…':''}</td>
     <td><span class="pill ${x.status==='done'?'st-final':x.status==='doing'?'st-recruit':'st-wait'}">${MW_SL(x.status)}</span>${x.legacy?'<div class="small muted">강사 명단 기록</div>':''}${x.status==='done'&&x.reflect===false?'<div class="small muted">평가 미반영</div>':''}${x.legacy?'':`<div>${mwSaveTag(x.id)}</div>`}</td>
     <td class="small muted">${last?esc(last.t.slice(0,40)):'-'}</td><td><button class="btn sm" data-act="mwopen" data-v="${esc(x.id)}">${on?'닫기':'열기'}</button></td></tr>${on?`<tr><td colspan="10">${mwDetail(x)}</td></tr>`:''}`; };
  const sum=MW_KIND.map(([k,l])=>{ const A=all.filter(x=>x.kind===k); return `<div class="panel" style="flex:1;min-width:160px;padding:10px 14px"><div class="small muted">${l}</div><div><b style="font-size:20px">${A.length}</b>건 <span class="small ${A.some(x=>x.status!=='done')?'lv-warn':'muted'}">처리 중 ${A.filter(x=>x.status!=='done').length}</span></div></div>`; }).join('');
  return `<div class="stack" style="gap:10px">
   <div class="row between" style="align-items:center"><div class="small muted">${mwMine()?'운영기관 민원 전체와 우리 대학 학급·강사 민원을 봅니다.':'운영기관 · 참여기관 · 강사 민원과 조치를 기록합니다. 강사 민원은 종결하면 강사 평가에 반영됩니다.'} ${qt(['강사 민원: 「종결」이고 「평가 반영」인 것만 강사 평가 감점에 들어감','운영기관 민원: 타대학도 함께 봄','참여기관 민원: 다음 시기 운영 때 참고','학급 상세·강사 상세에서도 바로 등록할 수 있음'])}</div><button class="btn pri" data-act="mwnew">민원 등록</button></div>
   <div class="row" style="gap:10px;flex-wrap:wrap">${sum}</div>
   ${open.length?`<div class="notice">처리 중인 민원 <b>${open.length}건</b>${open.filter(x=>String(x.level)==='3').length?` · 심각 ${open.filter(x=>String(x.level)==='3').length}건`:''}</div>`:''}
   <div class="fbar"><input id="mw-q" class="fq" placeholder="대상 · 학교 · 내용 검색" value="${esc(u.mwQ||'')}">
    ${fSel('mw-k','대상',f.k,MW_KIND.map(([v,l])=>[v,l,cnt('k',v,x=>x.kind)]))}
    ${fSel('mw-s','상태',f.s,MW_ST.map(([v,l])=>[v,l,cnt('s',v,x=>x.status)]))}
    ${fSel('mw-l','정도',f.l,ISSUE_LV.map(([v,l])=>[v,l,cnt('l',v,x=>String(x.level))]))}
    ${mwMine()?'':fSel('mw-o','운영 대학',f.o,ORGS.filter(o=>o!=='미지정').map(o=>[o,orgShort(o)||o,cnt('o',o,orgOf)]))}
    ${seas.length>1?fSel('mw-sea','시기',f.sea,seas.map(s=>[s,(all.find(x=>x.season===s)||{}).seasonName||s,cnt('sea',s,x=>x.season)])):''}</div>
   ${fActive(all.length,L.length,[f.k&&['대상',MW_KL(f.k),'mwfx','k'],f.s&&['상태',MW_SL(f.s),'mwfx','s'],f.l&&['정도',mwLvL(f.l),'mwfx','l'],f.o&&['운영 대학',orgShort(f.o)||f.o,'mwfx','o'],f.sea&&['시기',f.sea,'mwfx','sea'],q&&['검색',q,'mwfx','q']].filter(Boolean),'mwfx0','건')}
   <div class="tw"><table><thead><tr><th>발생일</th><th>구분</th><th>대상</th><th>운영 대학</th><th>유형</th><th>정도</th><th>내용</th><th>상태</th><th>최근 조치</th><th></th></tr></thead><tbody>${L.map(row).join('')||'<tr><td colspan="10" class="muted">기록된 민원이 없습니다</td></tr>'}</tbody></table></div></div>`; }
function mwDetail(x){ const ed=!x.legacy&&mwCanEdit(x);
  const info=[['접수 경로',x.src],['시기',x.seasonName],['관련 학급',(()=>{ const r=x.rowId&&S.rows.find(z=>z.id===x.rowId); return r?`${r.school} · ${clsName(r)} · ${(prog(r.prog)||{}).name||''}`:''; })()],['등록',[x.by,x.at].filter(Boolean).join(' ')]].filter(([,v])=>v);
  return `<div class="stack" style="gap:8px;padding:6px 4px">
   <div class="row between" style="margin:0"><div class="small">${info.map(([k,v])=>`<span class="muted">${k}</span> ${esc(v)}`).join(' · ')}</div><div>${x.legacy?'':mwSaveTag(x.id)}</div></div>
   <div style="white-space:pre-wrap">${esc(x.desc||'')}</div>
   <div><b class="small">조치 기록</b>${(x.acts||[]).length?`<ul class="small" style="margin:4px 0 0;padding-left:18px;line-height:1.7">${x.acts.map(a=>`<li><span class="mono muted">${esc(a.d||'')}</span> ${esc(a.t)} <span class="muted">${esc(a.who||'')}</span></li>`).join('')}</ul>`:'<div class="small muted">아직 조치 기록이 없습니다</div>'}</div>
   ${ed?`<div class="row" style="gap:6px;flex-wrap:wrap"><input id="mw-act-${esc(x.id)}" placeholder="조치 내용 추가 (예: 학교와 통화, 일정 재조정)" style="flex:1;min-width:240px"><button class="btn sm" data-act="mwact" data-v="${esc(x.id)}">조치 추가</button></div>
   <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="small">상태</span>${MW_ST.map(([s,l])=>`<button class="btn sm ${x.status===s?'pri':''}" data-act="mwst" data-v="${esc(x.id)}" data-s="${s}">${l}</button>`).join('')}
    ${x.kind==='inst'?`<label class="row small" style="gap:4px;margin-left:8px"><input type="checkbox" data-act="mwref" data-v="${esc(x.id)}" ${x.reflect!==false?'checked':''}> 강사 평가에 반영</label>`:''}
    <span style="flex:1"></span><button class="btn sm" data-act="mwedit" data-v="${esc(x.id)}">수정</button><button class="btn sm danger" data-act="mwdel" data-v="${esc(x.id)}">삭제</button></div>
   ${S.ui.mwDelAsk===x.id?`<div class="notice bad small">이 민원 기록을 지울까요? 되돌릴 수 없습니다. <button class="btn sm danger" data-act="mwdelok" data-v="${esc(x.id)}">삭제</button> <button class="btn sm" data-act="mwdelno">취소</button></div>`:''}`
   :x.legacy?'<div class="small muted">강사 명단에 있던 기록입니다. 고치거나 지우려면 강사 관리의 강사 상세 「민원」 탭에서 합니다.</div>':'<div class="small muted">호서대가 관리하는 기록입니다.</div>'}</div>`; }
function mwAct(a,el){ const U=S.ui, D=mwDB(), find=id=>D.list.find(x=>x.id===id);
  switch(a){
    case 'mwnew': mwLoad(); U.mwForm=mwNew({kind:el.dataset.k||(mwMine()?'site':'site'),rowId:el.dataset.r||'',target:el.dataset.t||''}); return true;
    case 'mwx': U.mwForm=null; return true;
    case 'mwfpick': { mwFormRead(); const F=U.mwForm; if(!F) return true; F.target=el.dataset.v; F.rowId=''; const RW=mwRowsFor(F.kind,F.target); if(RW.length===1) F.rowId=RW[0].id; if(F.kind==='inst'&&F.rowId){ const r=RW[0]; F.role=r.asst===F.target?'보조':'주'; } else if(F.kind==='inst'){ const t=instOf(F.target); F.role=t&&t.asstOnly?'보조':'주'; } return true; }
    case 'mwfclr': { mwFormRead(); const F=U.mwForm; if(F){ F.target=''; F.rowId=''; } setTimeout(()=>{ const i=document.getElementById('mwf-find'); if(i) i.focus(); },0); return true; }
    case 'mwfk': mwFormRead(); { const k=el.dataset.v, F=U.mwForm; if(F&&F.kind!==k){ F.kind=k; F.target=''; F.rowId=''; F.type=MW_TYPES[k][0]; } } return true;
    case 'mwsave': { mwFormRead(); const F=U.mwForm; if(!F) return true;
      if(!F.target){ toast('대상을 골라 주세요'); return false; } if(!F.date){ toast('발생일을 입력해 주세요'); return false; } if(!String(F.desc||'').trim()){ toast('내용을 입력해 주세요'); return false; }
      const r=F.rowId?S.rows.find(x=>x.id===F.rowId):null;
      const rec={...F}; delete rec.isNew; delete rec.first;
      rec.targetName=F.kind==='inst'?instName(F.target):F.target;
      rec.school=F.kind==='site'?F.target:(r?r.school:'');
      rec.org=F.kind==='org'?F.target:(mwMine()||F.orgSel||(r?orgOfRow(r):'')||(F.kind==='inst'?mwInstOrg(F.target):'')||''); delete rec.orgSel;
      if(!rec.org&&F.kind==='inst') rec.org=mwInstOrg(F.target);
      if(mwMine()) rec.org=mwMine();
      if(F.isNew){ rec.by=S.adminName||(mwMine()?orgShort(mwMine()):'호서대'); rec.at=now(); rec.acts=String(F.first||'').trim()?[{d:mwToday(),who:rec.by,t:String(F.first).trim()}]:[]; }
      if(rec.kind!=='inst') delete rec.limit;
      mwSave(rec); mwBanApply(rec); U.mwForm=null; U.mwOpen=rec.id; toast(rec.limit?'민원 관리 대장에 저장했습니다 · 배치 제한 표시':'민원 관리 대장에 저장했습니다'); return true; }
    case 'mwopen': U.mwOpen=U.mwOpen===el.dataset.v?'':el.dataset.v; U.mwDelAsk=''; return true;
    case 'mwact': { const x=find(el.dataset.v), i=document.getElementById('mw-act-'+el.dataset.v), t=i&&i.value.trim(); if(!x||!t){ toast('조치 내용을 적어 주세요'); return false; }
      const y={...x,acts:[...(x.acts||[]),{d:mwToday(),who:S.adminName||(mwMine()?orgShort(mwMine()):'호서대'),t}]}; if(y.status==='open') y.status='doing'; mwSave(y); toast('조치 기록을 추가했습니다'); return true; }
    case 'mwst': { const x=find(el.dataset.v); if(!x) return false; if(x.status===el.dataset.s){ toast(`이미 「${MW_SL(x.status)}」 상태입니다`); return false; } mwSave({...x,status:el.dataset.s}); toast(`「${MW_SL(el.dataset.s)}」로 바꿨습니다${el.dataset.s==='done'&&x.kind==='inst'&&x.reflect!==false?' · 강사 평가에 반영':''}`); return true; }
    case 'mwretry': { const x=find(el.dataset.v); if(!x) return false; mwSave({...x}); return true; }
    case 'mwref': { const x=find(el.dataset.v); if(!x) return false; mwSave({...x,reflect:!!el.checked}); toast(el.checked?'강사 평가에 반영합니다':'강사 평가에서 뺐습니다'); return true; }
    case 'mwedit': { const x=find(el.dataset.v); if(!x) return false; U.mwForm={...x}; return true; }
    case 'mwdel': U.mwDelAsk=el.dataset.v; return true;
    case 'mwdelno': U.mwDelAsk=''; return true;
    case 'mwdelok': { const x0=find(el.dataset.v); if(x0&&x0.limit) mwBanApply({...x0,limit:false}); } mwRemove(el.dataset.v); U.mwDelAsk=''; U.mwOpen=''; toast('삭제했습니다'); return true;
    case 'mwfx': { const k=el.dataset.k; if(k==='q') U.mwQ=''; else U['mw'+(k==='sea'?'Sea':k.toUpperCase())]=''; return true; }
    case 'mwfx0': U.mwK=U.mwS=U.mwL=U.mwO=U.mwSea=U.mwQ=''; return true;
    case 'mwgo': mwLoad(); U.csTab='mw'; U.mwOpen=el.dataset.v||''; U.tDetail=''; goView('cons'); return true;
  }
}
/* ---------- 화면 ---------- */
const CS_MENU = [['현황',[['dash','종합 현황 · 판정']]],['대학 제출 자료',[['mile','마일스톤 점검표'],['rep','운영 보고']]],['공문',[['gong','공문 발송 · 회신'],['gtpl','공문 양식']]],['관리',[['mw','민원 관리 대장']]],['기준',[['rule','평가 기준']]]];
const CS_MENU_ORG = [['입력',[['mile','마일스톤 점검표'],['rep','운영 보고']]],['확인',[['mygong','받은 공문']]],['관리',[['mw','민원 관리 대장']]]];
const CS_IC = {mw:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M12 7v4M12 14h.01"/>',sum:'<path d="M4 4h16v16H4z"/><path d="M4 10h16M10 4v16"/>',dash:'<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',judge:'<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/><path d="M9 12l2 2 4-4"/>',mile:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',rep:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',gong:'<path d="M4 4h16v16H4z"/><path d="M4 8l8 5 8-5"/>',gtpl:'<path d="M8 3h9l4 4v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M10 12h7M10 16h5"/>',mygong:'<path d="M4 4h16v16H4z"/><path d="M4 8l8 5 8-5"/>',rule:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'};
