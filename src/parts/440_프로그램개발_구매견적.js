/* ===== 7 프로그램 개발: 대시보드 · 이번 시기 운영 프로그램 · 목록 ===== */
/* 프로그램 이름의 「고도화」는 기록 편의용 → 화면에서는 떼고 칩으로 구분 */
const devUp = r => r.type==='고도화' || /고도화/.test(r.name||'');
const devName = r => String(r.name||'').replace(/\s*[(\[]?\s*고도화\s*[)\]]?\s*/g,' ').replace(/\s+/g,' ').trim() || r.name;
const devMY = r => String(r.mYears||'').split(/[^0-9]+/).filter(x=>/^20\d{2}$/.test(x));
/* 사업연도(Y) 기준 구분: 신규 · 고도화 · 기존 운영(그해 작업 없음 → 운영 보고 점검 제외) */
function devKindY(r, Y){ Y=String(Y||csYear()); const inY=String(r.year||'')===Y || devMY(r).includes(Y);
  if(!inY) return '기존 운영'; if(devUp(r)) return '고도화'; if(r.type==='기존') return devMY(r).includes(Y)?'고도화':'기존 운영'; return '신규'; }
const devKChip = k => `<span class="chip sm ${k==='신규'?'warn':k==='고도화'?'info':''}" ${k==='기존 운영'?'style="opacity:.7"':''}>${k}</span>`;
function viewDev(){ const D=kitDB(); if(!D.loaded){ kitLoad(); return `<div class="panel">프로그램 개발 자료를 불러오는 중…</div>`; }
  return `<div class="stack">${kitCacheNote()}<div class="row" style="gap:6px;align-items:center"><h2>프로그램 개발</h2>${qt(['개발 단계와 자료(계획서·지도안·PPT·활동지·완료본) 진행을 한눈에','막대·대학 줄을 누르면 아래 목록이 그 조건으로 걸러짐','시기마다 운영할 프로그램을 골라 기준정보 프로그램 목록과 이어 줌','교구재는 「교구재」 탭'])}</div>
   ${D.err?`<div class="notice bad">자료를 불러오지 못했습니다: ${esc(D.err)} <button class="btn sm" data-act="kitreload">다시 불러오기</button></div>`:''}
   ${devMine()?`<div class="notice small">${esc(devMine())} 프로그램만 보입니다. 프로그램마다 <b>유형(기존·고도화·신규) · 단계 · 자료(계획서·차시별 지도안·PPT)</b>를 입력하면 「10. 운영 점검 › 운영 보고 › 3. 프로그램 개발」에 그대로 반영됩니다. 목록에 없는 프로그램은 아래 「프로그램 직접 추가」로 넣어 주세요.</div>`:''}
   ${devRecs().length?devDash():''}${devMine()?'':devSeasonPanel()}${devPanel()}</div>`; }
function devDash(){ const L=devRecs().filter(r=>r.stage!=='삭제'), N=L.length||1, f=S.ui.devF||{}, pc=n=>Math.round(n*100/N);
  const st=[['개발 완료','ok'],['개발 중','ing'],['미착수','none']].map(([k,c])=>[k,c,L.filter(r=>r.stage===k).length]);
  const UO=['호서대','상명대','유원대','단국대','연암대','대학연합'], univs=[...new Set(L.map(r=>r.univ||'미지정'))].sort((a,b)=>((UO.indexOf(a)+1)||99)-((UO.indexOf(b)+1)||99)||a.localeCompare(b,'ko'));
  const rvPass=L.filter(r=>/통과|pass/i.test((r.review||{}).pass||'')).length, rvDone=L.filter(r=>(r.review||{}).score||/완료/.test((r.review||{}).state||'')).length;
  const bar=(list,tot)=>`<div class="dd-bar">${list.map(([k,c,n])=>n?`<span class="dd-${c}" style="width:${n*100/(tot||1)}%" title="${esc(k)} ${n}"></span>`:'').join('')}</div>`;
  return `<div class="dd">
   <div class="panel dd-main"><div class="dd-big"><b>${pc(st[0][2])}<small>%</small></b><span>개발 완료<br><span class="muted">${st[0][2]} / ${L.length}개 프로그램</span></span></div>
    ${bar(st,L.length)}
    <div class="dd-legend">${st.map(([k,c,n])=>`<button class="dd-lg ${f.stage===k?'on':''}" data-act="devf" data-k="stage" data-v="${k}"><i class="dd-${c}"></i>${k} <b>${n}</b></button>`).join('')}</div>
    <div class="dd-sub"><span>검토(자문) 완료 <b>${rvDone}</b></span><span>통과 <b>${rvPass}</b></span></div></div>
   <div class="panel dd-docs"><h3>자료 준비</h3>${DEV_DOCS.map(([d,l])=>{ const n=L.filter(r=>(r.docs||{})[d]).length; return `<button class="dd-doc ${f.flag==='no-'+d?'on':''}" data-act="devf" data-k="flag" data-v="${f.flag==='no-'+d?'':'no-'+d}" title="눌러서 ${esc(l)} 없는 프로그램만 보기"><span class="dd-dl">${esc(l)}</span><span class="dd-meter"><span style="width:${pc(n)}%"></span></span><span class="dd-dn"><b>${n}</b>/${L.length}</span></button>`; }).join('')}</div>
   <div class="panel dd-univ"><h3>대학별 진행</h3>${univs.map(un=>{ const R=L.filter(r=>(r.univ||'미지정')===un), t=R.length; return `<button class="dd-u ${f.univ===un?'on':''}" data-act="devuniv" data-v="${esc(un)}"><span class="dd-un">${uDot(un)}${esc(un)}</span>${bar([['개발 완료','ok',R.filter(r=>r.stage==='개발 완료').length],['개발 중','ing',R.filter(r=>r.stage==='개발 중').length],['미착수','none',R.filter(r=>r.stage==='미착수').length]],t)}<span class="dd-dn"><b>${R.filter(r=>r.stage==='개발 완료').length}</b>/${t}</span></button>`; }).join('')}</div>
  </div>`; }
/* 이번 시기 운영 프로그램: 고르고 「저장」하면 기준정보 프로그램 목록(이 시기)에 넣고 뺌 */
function devSeasonPanel(){ const u=S.ui, L=devRecs().filter(r=>r.stage!=='삭제'), D=u.dsDraft, used=k=>S.rows.some(r=>rowSeason(r)===curSK()&&(r.prog===k||r.origProg===k));
  const extra=(S.programs||[]).filter(p=>!L.some(r=>devProg(r)===p)), cur=(S.programs||[]).length;
  if(!D) return `<div class="panel row between" style="align-items:center;gap:10px;flex-wrap:wrap"><div><h3>${esc(season().name)} 운영 프로그램 <span class="muted small" style="font-weight:400">${cur}개</span></h3><div class="small muted" style="margin-top:4px">${(S.programs||[]).slice(0,12).map(p=>esc(p.name)).join(', ')}${cur>12?` 외 ${cur-12}개`:''}${cur?'':'아직 고른 프로그램이 없습니다'}</div></div><button class="btn sm pri" data-act="dsedit">운영 프로그램 선택</button></div>`;
  const UO=['호서대','상명대','유원대','단국대','연암대','대학연합'], univs=[...new Set(L.map(r=>r.univ||'미지정'))].sort((a,b)=>((UO.indexOf(a)+1)||99)-((UO.indexOf(b)+1)||99));
  const nSel=L.filter(r=>D.dev[r.key]).length+extra.filter(p=>D.extra[p.key]!==false).length;
  return `<div class="panel stack"><div class="row between" style="align-items:center;flex-wrap:wrap;gap:8px"><div class="row" style="gap:6px;align-items:center"><h3>${esc(season().name)} 운영 프로그램 선택 <span class="muted small" style="font-weight:400">${nSel}개 선택</span></h3>${qt(['이 시기에 운영할 프로그램을 체크하고 저장하면 기준정보 「프로그램 · 운영 조건」 목록에 들어갑니다. 학급이 있는 프로그램은 뺄 수 없습니다.'])}</div>
    <div class="row" style="gap:6px"><button class="btn sm pri" data-act="dssave">저장</button><button class="btn sm" data-act="dscancel">취소</button></div></div>
   ${univs.map(un=>{ const R=L.filter(r=>(r.univ||'미지정')===un).sort((a,b)=>a.name.localeCompare(b.name,'ko')); return `<div class="ds-g"><div class="ds-gh">${uTag(un)} <span class="small muted">${R.filter(r=>D.dev[r.key]).length}/${R.length}</span> <button class="lnk small" data-act="dsall" data-v="${esc(un)}">모두</button> <button class="lnk small" data-act="dsnone" data-v="${esc(un)}">해제</button></div><div class="ds-list">${R.map(r=>{ const p=devProg(r), lock=p&&used(p.key); return `<label class="ds-it ${D.dev[r.key]?'on':''} ${lock?'lock':''}" title="${lock?'이 시기 학급이 있어 뺄 수 없음':''}"><input type="checkbox" data-dsk="${esc(r.key)}" ${D.dev[r.key]?'checked':''} ${lock?'disabled':''}> ${esc(r.name)}${r.stage!=='개발 완료'?` <span class="small muted">(${esc(r.stage)})</span>`:''}</label>`; }).join('')}</div></div>`; }).join('')}
   ${extra.length?`<div class="ds-g"><div class="ds-gh"><b>개발 현황에 없는 프로그램</b> <span class="small muted">기준정보에만 있음</span></div><div class="ds-list">${extra.map(p=>{ const lock=used(p.key); return `<label class="ds-it ${D.extra[p.key]!==false?'on':''} ${lock?'lock':''}"><input type="checkbox" data-dsx="${esc(p.key)}" ${D.extra[p.key]!==false?'checked':''} ${lock?'disabled':''}> ${esc(p.name)}</label>`; }).join('')}</div></div>`:''}</div>`; }
function devSeasonSave(){ const D=S.ui.dsDraft, L=devRecs().filter(r=>r.stage!=='삭제'), used=k=>S.rows.some(r=>rowSeason(r)===curSK()&&(r.prog===k||r.origProg===k)); let add=0, del=0, keep=0;
  L.forEach(r=>{ const p=devProg(r), want=!!D.dev[r.key];
    if(want&&!p){ const nm=devName(r); S.programs.push({key:nk(nm),name:nm,field:r.field||'',org:orgByName(r.univ||'')||(r.univ?r.univ+(/대$/.test(r.univ)?'학교':''):MY_ORG),cap:'',grade:r.grade||'',aliases:[],conds:[]}); add++; }
    else if(!want&&p){ if(used(p.key)) keep++; else { S.programs=S.programs.filter(x=>x!==p); del++; } } });
  Object.entries(D.extra).forEach(([k,v])=>{ if(v!==false) return; const p=S.programs.find(x=>x.key===k); if(!p) return; if(used(k)) keep++; else { S.programs=S.programs.filter(x=>x!==p); del++; } });
  S.ui.dsDraft=null; return {add,del,keep}; }
/* 수정 화면: 표 한 줄 폭 안에서 칸을 감싸 보여 줌(좌우 스크롤 없음) */
function devEditForm(r,L){ const DR=S.ui.devDraft||{}, dd=DR.docs||{}, rv=r.review||{}, p=devProg(r), f=(k,l,ph,w)=>`<label class="f">${l}<input data-dd="${k}" value="${esc(DR[k]||'')}" placeholder="${esc(ph||'')}" ${w?`style="width:${w}"`:''}></label>`;
  return `<tr class="dv-ed" id="dv-edit"><td colspan="10"><div class="dvf">
   <div class="dvf-h"><b>프로그램 수정</b>${p?' <span class="chip sm ok">이번 시기</span>':''}${rv.score?` <span class="small muted">검토 ${esc(rv.grade||'')} ${esc(rv.score)}점 · ${esc(rv.pass||'')}${rv.who?' · '+esc(rv.who):''}</span>`:''}<span style="flex:1"></span><button class="btn sm pri" data-act="devsave" data-k="${esc(r.key)}">저장</button><button class="btn sm" data-act="devcancel">취소</button></div>
   <div class="dvf-g">
    <label class="f dvf-name">프로그램 이름<input data-dd="name" value="${esc(DR.name||'')}" style="font-weight:600"></label>
    <label class="f">유형<select data-dd="type"><option value="">(없음)</option>${['기존','신규','고도화'].map(t=>`<option ${DR.type===t?'selected':''}>${t}</option>`).join('')}</select></label>
    ${devMine()?`<label class="f">대학<input value="${esc(devMine())}" disabled></label>`:f('univ','대학','예: 호서대')}${f('field','분야','')}${f('grade','대상 학년','예: 1-2학년')}${f('year','개발연도','최초 개발 · 예: 2025')}${f('mYears','관리 연도','작업한 해 · 예: 2025, 2026')}
    ${f('dev','개발자','')}<label class="f dvf-wide">소통 담당자<input data-dd="liaison" value="${esc(DR.liaison||'')}" placeholder="이름 · 연락처"></label>
    <label class="f">단계<select data-dd="stage">${DEV_STAGES.map(x=>`<option ${DR.stage===x?'selected':''}>${x}</option>`).join('')}</select></label>
   </div>
   <div class="dvf-row"><span class="small muted">자료 업로드</span><div class="dvdocs" style="max-width:none">${DEV_DOCS.map(([d,l])=>`<label class="dvdoc dvck ${dd[d]?'on':''}"><input type="checkbox" data-ddoc="${d}" ${dd[d]?'checked':''}>${l}</label>`).join('')}</div>${p&&p.plan?'<span class="small lv-ok">계획안 파일 올림 (기준정보)</span>':''}</div>
   <label class="f">메모<input data-dd="memo" value="${esc(DR.memo||'')}" placeholder="${esc(r.note||'')}"></label>
  </div></td></tr>${devEditTools(r,L)}`; }
/* 수정 중인 줄 아래: 다른 프로그램에 합치기 · 목록에서 삭제 */
function devEditTools(r,L){ const u=S.ui, bi=x=>{ const t=progLK(x), o=[]; for(let i=0;i<t.length-1;i++) o.push(t.slice(i,i+2)); return o; }, A=new Set(bi(r.name));
  const near=L.filter(x=>x.key!==r.key).map(x=>{ const B=bi(x.name); let n=0; B.forEach(w=>{ if(A.has(w)) n++; }); return [x,n/Math.max(1,A.size,B.length)]; }).sort((a,b)=>b[1]-a[1]||a[0].name.localeCompare(b[0].name,'ko'));
  const ask=u.devDelAsk===r.key;
  return `<tr class="dv-ed dv-tools"><td colspan="10"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
   <span class="small"><b>중복 정리</b></span><select data-dd="mergeTo" aria-label="합칠 프로그램" style="max-width:360px"><option value="">이 프로그램을 다른 프로그램에 합치기…</option>${near.map(([x,sc],i)=>`<option value="${esc(x.key)}" ${u.devDraft&&u.devDraft.mergeTo===x.key?'selected':''}>${i<5&&sc>=0.4?'(유사) ':''}${esc(x.name)} (${esc(x.univ||'-')})</option>`).join('')}</select><button class="btn sm" data-act="devmerge" data-k="${esc(r.key)}">합치기</button>
   ${qt(['고른 프로그램으로 합치고 이 줄은 목록에서 빠짐','자료 업로드는 하나라도 있으면 있음, 빈 칸(개발자·학년 등)은 이 줄 값으로 채움','엑셀을 다시 올려도 이 이름의 줄은 합친 프로그램으로 들어감','(유사) = 이름이 비슷한 프로그램'])}
   <span style="flex:1"></span>${ask?`<span class="small lv-crit">「${esc(r.name)}」을(를) 목록에서 삭제할까요?</span><button class="btn sm danger" data-act="devdel" data-k="${esc(r.key)}">삭제</button><button class="btn sm" data-act="devdelno">취소</button>`:`<button class="btn sm danger" data-act="devdelask" data-k="${esc(r.key)}">목록에서 삭제…</button>`}</div></td></tr>`; }
function devPanel(){ const u=S.ui, L=devRecs(), f=u.devF||{}, IT=kitItems();
  const kitN=k=>IT.filter(x=>x.pk===k).length, kitChk=k=>IT.filter(x=>x.pk===k&&x.chk).length;
  const miss=r=>DEV_DOCS.filter(([d])=>!(r.docs||{})[d]).map(([,l])=>l);
  const univs=[...new Set(L.map(r=>r.univ).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko')), fields=[...new Set(L.map(r=>r.field).filter(Boolean))].sort(fieldCmp);
  const flags=[['miss','자료 미비',r=>r.stage!=='삭제'&&miss(r).length>0],['rv','검토 미완료',r=>r.stage!=='삭제'&&!/완료/.test((r.review||{}).state||'')],...DEV_DOCS.map(([d,l])=>['no-'+d,l+' 없음',r=>r.stage!=='삭제'&&!(r.docs||{})[d]])];
  const q=String(f.q||'').trim().toLowerCase();
  const Y=String(csYear()), mgOk=r=>!f.mg||(f.mg==='cur'?devKindY(r,Y)!=='기존 운영':devKindY(r,Y)===f.mg);
  let V=L.filter(r=>mgOk(r)&&(!f.stage||r.stage===f.stage)&&(!f.univ||r.univ===f.univ)&&(!f.field||r.field===f.field)&&(!f.year||String(r.year||'')===f.year)&&(!f.flag||flags.find(x=>x[0]===f.flag)[2](r))&&(!q||[r.name,r.dev,r.liaison,r.memo,r.note,r.year].join(' ').toLowerCase().includes(q)));
  const UO=['호서대','상명대','유원대','단국대','연암대','대학연합'], uo=x=>{ const i=UO.indexOf(x); return i<0?99:i; };
  V=V.sort((a,b)=>uo(a.univ)-uo(b.univ)||fieldCmp(a.field,b.field)||a.name.localeCompare(b.name,'ko'));
  const SO=u.devSort||{}, sv={univ:r=>String(uo(r.univ)).padStart(3,'0')+(r.univ||''),field:r=>r.field||'',name:r=>r.name,dev:r=>r.dev||'',stage:r=>String(DEV_STAGES.indexOf(r.stage)),rv:r=>String(+((r.review||{}).score)||0).padStart(4,'0'),year:r=>String(r.year||'')};
  if(SO.k&&sv[SO.k]) V=V.slice().sort((a,b)=>(SO.d||1)*sv[SO.k](a).localeCompare(sv[SO.k](b),'ko',{numeric:true}));
  const devTh=(k,l)=>`<th class="enh-th ${SO.k===k?'on':''}" data-act="devsort" data-k="${k}" tabindex="0" title="눌러서 정렬 (다시 누르면 반대로)">${l}${k==='dev'?' '+qt(['이름에 마우스를 올리면 소통 담당자']):''} <span class="small">${(SO.k===k)?ico((SO.d<0)?'dn':'up'):ico('sort')}</span></th>`;
  const live=L.filter(r=>r.stage!=='삭제'), cnt=s=>L.filter(r=>r.stage===s).length;
  const sel=(id,cur,opts,all)=>`<select id="${id}" aria-label="${all}"><option value="">${all}</option>${opts.map(v=>`<option ${cur===v?'selected':''}>${esc(v)}</option>`).join('')}</select>`;
  const docCnt=DEV_DOCS.map(([d,l])=>`${l} <b>${live.filter(r=>(r.docs||{})[d]).length}</b>`).join(' · ');
  const rowCnt=lk=>{ const p=progInSeason(lk); return p?S.rows.filter(r=>r.prog===p.key&&r.status!=='cancel').length:0; };
  const ED=u.devEdit, DR=u.devDraft||{};
  return `<div class="panel stack" id="devlist"><div class="row between" style="flex-wrap:wrap;gap:8px"><div><h3>프로그램 목록</h3><div class="muted small" style="margin-top:2px">${bizName()} 프로그램 ${live.length}개${cnt('삭제')?` (삭제 ${cnt('삭제')}개 제외)`:''} · <b>${csYear()} 관리 ${live.filter(r=>devKindY(r)!=='기존 운영').length}</b> (신규 ${live.filter(r=>devKindY(r)==='신규').length} · 고도화 ${live.filter(r=>devKindY(r)==='고도화').length}) · 기존 운영 ${live.filter(r=>devKindY(r)==='기존 운영').length} · 자료 업로드: ${docCnt}</div></div>
    <div class="row" style="gap:6px;flex-wrap:wrap">${devMine()?'':'<label class="btn pri sm" for="devfile">프로그램 현황 엑셀 업로드</label><input id="devfile" type="file" accept=".xlsx,.xls" hidden>'}<button class="btn sm" data-act="devexport" ${L.length?'':'disabled'}>현황 다운로드</button>${qt(['「프로그램 개발 및 운영 현황」 엑셀을 그대로 올리면 됨','통합 목록(개발 상태·삭제 여부) + 검토(자문) 목록(검토 점수·등급) + 개발 목록(계획서·지도안·PPT·활동지·완료본)을 프로그램 이름으로 합침','띄어쓰기·「고도화」 표기가 달라도 같은 프로그램으로 봄','다시 올려도 화면에서 직접 고친 단계·자료 표시·메모는 그대로 둠'],'r')}</div></div>
   ${u.devPend?devPendHtml():''}
   ${L.length?(()=>{ const years=[...new Set(L.map(r=>String(r.year||'')).filter(Boolean))].sort().reverse(), nOf=fn=>L.filter(fn).length;
     const dsel=(id,k,cur,opts,all)=>`<label class="dvfl ${cur?'on':''}"><span>${all}</span><select id="${id}" aria-label="${all}"><option value="">전체</option>${opts.map(([v,l,n])=>`<option value="${esc(v)}" ${cur===v?'selected':''} ${!n&&cur!==v?'disabled':''}>${esc(l)} (${n})</option>`).join('')}</select></label>`;
     const lab={mg:'관리',stage:'단계',flag:'확인',univ:'대학',field:'분야',year:'개발연도'}, val=(k,v)=>k==='flag'?((flags.find(x=>x[0]===v)||[])[1]||v):k==='mg'&&v==='cur'?`${csYear()} 관리`:v;
     const act=Object.keys(lab).filter(k=>f[k]);
     return `<div class="dvfbar">
      <input id="devq" class="dvq" placeholder="프로그램·개발자·메모 검색" value="${esc(f.q||'')}" aria-label="프로그램 검색">
      ${dsel('devf-mg','mg',f.mg||'',[['cur',`${csYear()} 관리 (신규·고도화)`,nOf(r=>devKindY(r)!=='기존 운영')],['신규','신규',nOf(r=>devKindY(r)==='신규')],['고도화','고도화',nOf(r=>devKindY(r)==='고도화')],['기존 운영','기존 운영 (작업 없음)',nOf(r=>devKindY(r)==='기존 운영')]],'관리')}
      ${dsel('devf-stage','stage',f.stage||'',DEV_STAGES.map(x=>[x,x,cnt(x)]),'단계')}
      ${dsel('devf-flag','flag',f.flag||'',flags.map(([k,l,fn])=>[k,l,nOf(fn)]),'확인')}
      ${dsel('devf-univ','univ',f.univ||'',univs.map(x=>[x,x,nOf(r=>r.univ===x)]),'대학')}
      ${dsel('devf-field','field',f.field||'',fields.map(x=>[x,x,nOf(r=>r.field===x)]),'분야')}
      ${dsel('devf-year','year',f.year||'',years.map(x=>[x,x,nOf(r=>String(r.year||'')===x)]),'개발연도')}
     </div>
     <div class="row small" style="gap:6px;flex-wrap:wrap;align-items:center;min-height:26px"><span class="muted">${V.length===L.length?`전체 ${L.length}개`:`<b>${V.length}</b> / ${L.length}개`}</span>${act.map(k=>`<span class="chip sm dvchip">${lab[k]}: ${esc(val(k,f[k]))} <button class="lnk" data-act="devfclr" data-k="${k}" aria-label="${lab[k]} 조건 지우기">×</button></span>`).join('')}${act.length||f.q?'<button class="lnk small" data-act="devfreset" title="보는 조건(필터)만 지웁니다">필터 해제</button>':''}</div>`; })()+`
   <div class="tw"><table class="noenh dvt"><thead><tr>${[['univ','대학'],['field','분야'],['name','프로그램']].map(([k,l])=>devTh(k,l)).join('')}${devTh('year','개발연도')}${devTh('dev','개발자')}${devTh('stage','단계')}<th>자료 업로드 ${qt(['초록 = 있음','바꾸려면 줄 끝 「수정」 → 고른 뒤 「저장」'])}</th>${devTh('rv','검토(자문)')}<th>메모</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>
   ${V.map(r=>{ if(ED===r.key) return devEditForm(r,L); const rv=r.review||{}, p=devProg(r), plan=p&&p.plan, ed=false, dd=r.docs||{};
     const devC=r.liaison?`<span class="hovtip" tabindex="0" data-tip="${esc('소통 담당자: '+r.liaison)}">${esc(r.dev||'(개발자 미입력)')}</span>`:(r.dev?esc(r.dev):'<span class="muted">-</span>');
     return `<tr class="${r.stage==='삭제'?'muted':''}"><td class="nowrap small">${uTag(r.univ)}</td><td class="small">${ed?`<input data-dd="field" value="${esc(DR.field||'')}" style="width:80px" aria-label="분야">`:esc(r.field||'')}</td>
      <td>${ed?`<input data-dd="name" value="${esc(DR.name||'')}" style="width:100%;min-width:180px;font-weight:600" aria-label="프로그램 이름">`:`<b>${esc(devName(r))}</b>`} ${devKChip(devKindY(r))}${p?' <span class="chip sm ok" title="이번 시기 운영 프로그램">이번 시기</span>':''}${(r.aliasKeys||[]).length&&!ed?` <span class="small muted" title="예전 이름·합친 프로그램도 이 프로그램으로 읽음">(이름 ${r.aliasKeys.length}개 합침)</span>`:''}${ed?`<div class="row" style="gap:4px;margin-top:4px"><input data-dd="grade" value="${esc(DR.grade||'')}" placeholder="대상 학년 (예: 1-2학년)" style="width:140px" aria-label="대상 학년"></div>`:`<div class="small muted">${[r.grade,r.term].filter(Boolean).map(esc).join(' · ')}</div>`}</td>
      <td class="small nowrap">${ed?`<input data-dd="year" value="${esc(DR.year||'')}" placeholder="예: 2026" inputmode="numeric" style="width:70px" aria-label="개발연도">`:(r.year?`${esc(r.year)}년`:'<span class="muted">-</span>')}</td>
      <td class="small">${ed?`<input data-dd="dev" value="${esc(DR.dev||'')}" placeholder="개발자" style="width:110px" aria-label="개발자"><input data-dd="liaison" value="${esc(DR.liaison||'')}" placeholder="소통 담당자 (이름·연락처)" style="width:150px;margin-top:4px;display:block" aria-label="소통 담당자">`:devC}</td>
      <td>${ed?`<select data-dd="stage" aria-label="단계">${DEV_STAGES.map(x=>`<option ${DR.stage===x?'selected':''}>${x}</option>`).join('')}</select>`:`<span class="dvst dvst-${DEV_STAGES.indexOf(r.stage)}">${esc(r.stage)}</span>`}</td>
      <td><div class="dvdocs">${DEV_DOCS.map(([d,l])=>ed?`<label class="dvdoc dvck ${dd[d]?'on':''}"><input type="checkbox" data-ddoc="${d}" ${dd[d]?'checked':''}>${l}</label>`:`<span class="dvdoc ro ${dd[d]?'on':''}">${dd[d]?ico('check')+' ':''}${l}</span>`).join('')}</div>${plan?`<div class="small lv-ok" style="margin-top:3px">계획안 파일 올림 (기준정보)</div>`:''}</td>
      <td class="small">${rv.score?`<b>${esc(rv.grade||'')}</b> ${esc(rv.score)}점 · ${esc(rv.pass||'')}`:`<span class="${/필요/.test(rv.state||'')?'lv-warn':'muted'}">${esc(rv.state||'-')}</span>`}${rv.who?`<div class="muted">${esc(rv.who)}</div>`:''}</td>
      <td class="small">${ed?`<input data-dd="memo" value="${esc(DR.memo||'')}" placeholder="${esc(r.note||'')}" style="width:150px" aria-label="메모">`:esc(r.memo||r.note||'')}</td>
      <td class="nowrap">${ed?`<button class="btn sm pri" data-act="devsave" data-k="${esc(r.key)}">저장</button> <button class="btn sm" data-act="devcancel">취소</button>`:`<button class="btn sm" data-act="devedit" data-k="${esc(r.key)}" ${ED?'disabled title="다른 줄 수정을 먼저 마쳐 주세요"':''}>수정</button>`}</td></tr>${ed?devEditTools(r,L):''}`; }).join('')||'<tr><td colspan="10" class="muted small">조건에 맞는 프로그램이 없습니다.</td></tr>'}
   </tbody></table></div>`:`<div class="notice small">아직 현황 자료가 없습니다.</div>`}
   ${devGone().length?`<details class="small"><summary class="muted">삭제하거나 합친 프로그램 ${devGone().length}개 (엑셀을 다시 올려도 다시 생기지 않음)</summary><div class="ds-list" style="margin-top:6px">${devGone().map(g=>`<span class="ds-it">${esc(g.name)} <span class="muted">${g.mergedInto?'→ '+esc((devByKey(g.mergedInto)||{}).name||'합침'):'삭제'}</span><button class="lnk small" data-act="devrestore" data-k="${esc(g.key)}">되살리기</button></span>`).join('')}</div></details>`:''}
   <div class="row" style="gap:6px;border-top:1px dashed var(--line);padding-top:10px;flex-wrap:wrap"><input id="dev-new" placeholder="프로그램 직접 추가 (이름)" style="flex:1 1 220px" aria-label="새 프로그램 이름">${devMine()?`<span class="chip">${esc(devMine())}</span>`:'<input id="dev-new-univ" placeholder="대학 (예: 호서대)" style="width:130px" aria-label="대학">'}<button class="btn sm" data-act="devadd">추가</button></div></div>`; }
function devPendHtml(){ const P=S.ui.devPend, M=devMerge(P), L=M.list, nw=L.filter(r=>!r.exist), cnt=s=>L.filter(r=>r.stage===s).length;
  return `<div class="notice stack" style="gap:6px"><div><b>${esc(P.file)}</b> · 프로그램 ${L.length}개 (새로 ${nw.length} · 바꿈 ${L.length-nw.length})</div>
   <div class="tw"><table><thead><tr><th>반영</th><th>시트</th><th>읽은 줄</th><th>내용</th><th>이 시트에만 있는 프로그램 ${qt(['다른 시트에는 없는 이름','예전 목록이라 이름이 다르면 반영에서 제외'])}</th></tr></thead><tbody>${P.sheets.map((x,i)=>`<tr class="${x.include?'':'muted'}"><td><input type="checkbox" data-dps="${i}" ${x.include?'checked':''} aria-label="반영"></td><td>${esc(x.sn)}</td><td class="mono">${x.n}</td><td class="small">${x.kinds.join(' · ')||'-'}</td><td class="mono">${x.include?(M.only[x.sn]||0):'-'}</td></tr>`).join('')}</tbody></table></div>
   <div class="small">단계: ${DEV_STAGES.map(s=>`${s} ${cnt(s)}`).join(' · ')} ${qt(['삭제: 삭제 여부에 「삭제」','개발 완료: 개발 상태 「개발완료」 또는 완료 체크','개발 중: 자료가 하나라도 있음','미착수: 그 밖'])}</div>
   <div class="row"><button class="btn sm pri" data-act="devapply" ${L.length?'':'disabled'}>반영하기</button><button class="btn sm" data-act="devno">취소</button></div></div>`; }
function kitPanel(){ const u=S.ui, IT=kitItems(), cands=kitProgCands(), f=u.kitF||{};
  const byP={}; IT.forEach(x=>{ (byP[x.pk]=byP[x.pk]||[]).push(x); });
  const progs=cands.filter(c=>byP[c.k]||devRecs().some(d=>d.key===c.k&&d.stage!=='삭제'));
  const curP=f.p==='*'?'*':(f.p&&progs.some(c=>c.k===f.p)?f.p:(progs.find(c=>byP[c.k])||{}).k||'');
  const q=String(f.q||'').trim().toLowerCase();
  const selOf=pk=>kitSel(progInSeason(pk)), useOf=x=>kitUsed(x,selOf(x.pk));
  const flags=[['use','이번 시기 사용',useOf],['ret','반납 품목',x=>x.ret],['multi','다회성·범용',x=>x.multi],['chk','확인 필요',x=>x.chk],['noprice','단가 없음',x=>x.price===''||x.price==null],['nolink','구매처 없음',x=>!x.link]];
  let V=(curP==='*'?IT:IT.filter(x=>x.pk===curP)).filter(x=>(!f.flag||flags.find(y=>y[0]===f.flag)[2](x))&&(!q||[x.name,x.spec,x.note,x.comp,x.pname].join(' ').toLowerCase().includes(q)));
  const stu=Math.max(1,+(u.kitStu||20)), cName=(cands.find(c=>c.k===curP)||{}).name||'';
  const sumP=L=>L.filter(x=>kitBuyOn(x,progInSeason(x.pk))).reduce((a,x)=>a+(+x.price||0)*Math.ceil(kitNeedOne(x,stu)/(+x.pack||1)),0);
  const opt=c=>`<option value="${esc(c.k)}" ${curP===c.k?'selected':''}>${esc(c.name)} (${(byP[c.k]||[]).length})</option>`;
  return `<div class="panel stack"><div class="row between" style="flex-wrap:wrap;gap:8px"><div><h3>교구재 기준표</h3><div class="muted small" style="margin-top:2px">${Object.keys(byP).length}개 프로그램 · 품목 ${IT.length}개 · 반납 지정 ${IT.filter(x=>x.ret).length} · <span class="${IT.some(x=>x.chk)?'lv-warn':''}">확인 필요 ${IT.filter(x=>x.chk).length}</span></div></div>
    <div class="row" style="gap:6px;flex-wrap:wrap"><label class="btn pri sm" for="kitfile">교구재 목록 엑셀 업로드</label><input id="kitfile" type="file" accept=".xlsx,.xls" hidden><button class="btn sm" data-act="kittpl">표준 양식 다운로드</button><button class="btn sm" data-act="kitexport" ${IT.length?'':'disabled'}>교구재 목록 다운로드</button>${qt(['기존 「교구재 목록」(프로그램마다 시트 하나) 파일을 그대로 올려도 됨','시트마다 프로그램을 골라 반영 (사본·양식·예시 시트는 기본 제외)','「구성」 문장(1인 1개 · 4인 1세트 · 학급당 2세트 · 강사당 1개 · +교사용 1개)을 산정 기준으로 바꿈','엑셀이 날짜로 바꾼 사용차시(1월 2일)는 1-2차시로 되돌림','해석이 애매한 줄은 「확인 필요」 → 산정 기준을 고치거나 「확인」을 누르면 풀림','표준 양식: 한 시트에 모든 프로그램, 한 줄 = 품목 하나'],'r')}</div></div>
   ${u.kitPend?kitPendHtml():''}
   <div class="notice small">반납 품목 ${qt(['관리자가 품목마다 「반납」을 체크해 지정','반납 품목: 수업 뒤 센터로 회수 → 재고로 다시 쓰고, 견적에서 강사별로 한 번만 셈','반납 아닌 품목: 소모(배부 후 끝), 견적에서 학급마다 셈 + 예비율 5%','「제안」 표시: 원래 목록에 다회용·재활용이라고 적혀 있어 미리 체크해 둔 것'])} : 「반납」을 체크한 품목만 수업 뒤 회수합니다. 나머지는 소모품으로 봅니다.</div>
   <div class="fbar"><input id="kitq" class="fq" placeholder="품명·규격·비고 검색" value="${esc(f.q||'')}" aria-label="품목 검색">
    <label class="fsel ${curP&&curP!=='*'?'on':''}"><span>프로그램</span><select id="kitf-p" aria-label="프로그램"><option value="*" ${curP==='*'?'selected':''}>전체 프로그램 (${IT.length})</option>${progs.filter(c=>byP[c.k]).map(opt).join('')}${progs.some(c=>!byP[c.k])?`<optgroup label="교구재 없음">${progs.filter(c=>!byP[c.k]).map(opt).join('')}</optgroup>`:''}</select></label>
    ${fSel('fkitflag','확인',f.flag||'',flags.map(([k,l,fn])=>[k,l,(curP==='*'?IT:IT.filter(x=>x.pk===curP)).filter(fn).length]))}
    <label class="ftog">예시 학급 <input id="kitstu" type="number" min="1" value="${stu}" style="width:56px" aria-label="예시 학생 수">명</label></div>
   ${curP&&curP!=='*'?`<div class="row between small" style="flex-wrap:wrap"><span><b>${esc(cName)}</b> · ${V.length}개 품목 · 예시 학급(${stu}명) 1개 기준 약 <b>${sumP(V).toLocaleString()}원</b> ${qt(['단가 × 구매 수량(학급 1개, 예비율 없음)','실제 견적은 다음 단계에서 매칭 학급 수 · 강사 수 · 재고로 계산'])}</span>${V.length?`<span>${u.kitDelAll===curP?`<button class="btn sm danger" data-act="kitdelall" data-k="${esc(curP)}">이 프로그램 품목 전체 삭제 확인</button> <button class="btn sm" data-act="kitdelall0">취소</button>`:`<button class="btn sm" data-act="kitdelall0" data-k="${esc(curP)}">이 프로그램 품목 전체 삭제</button>`}</span>`:''}</div>`:''}
   ${curP&&curP!=='*'?kitSesHtml(curP,IT.filter(x=>x.pk===curP)):''}
   ${kitTableHtml(V,curP,stu,IT)}
   ${curP&&curP!=='*'?`<div class="row" style="gap:6px;border-top:1px dashed var(--line);padding-top:10px;flex-wrap:wrap"><input id="kit-new" placeholder="품목 추가 (품명)" style="flex:1 1 200px" aria-label="새 품목 이름"><input id="kit-new-comp" placeholder="구성 (예: 4인 1세트)" style="width:180px" aria-label="구성"><button class="btn sm" data-act="kitadd" data-k="${esc(curP)}">${esc(cName)}에 추가</button></div>`:''}</div>`; }
/* 교구재 기준표 표: 차시 묶음별로 나눠 보기 · 줄마다 「이번 시기 구매」 체크 · 고칠 때만 입력칸 펼침 */
const kitSesKey = it => { const R=kitSesRanges(it.ses); return R.length?R.map(([a,b])=>a===b?`${a}`:`${a}-${b}`).join(', '):''; };
function kitTableHtml(V,curP,stu,IT){ const u=S.ui, all=curP==='*', cols=all?9:8;
  const grpOf=x=>{ const k=kitSesKey(x); return k?k+'차시':'공용 (모든 차시)'; }, firstN=x=>{ const R=kitSesRanges(x.ses); return R.length?R[0][0]:-1; };
  const L=V.slice().sort((a,b)=>(all?String(a.pname).localeCompare(String(b.pname),'ko'):0)||firstN(a)-firstN(b)||String(kitSesKey(a)).localeCompare(kitSesKey(b))||(b.ret?1:0)-(a.ret?1:0));
  let last='', out='';
  L.forEach(x=>{ const p=progInSeason(x.pk), sel=kitSel(p), used=kitUsed(x,sel), buy=kitBuyOn(x,p), ov=p&&p.kitBuy&&p.kitBuy[x.id]!=null, g=(all?x.pname+' · ':'')+grpOf(x), n=kitNeedOne(x,stu), I=`data-kid="${esc(x.id)}"`, ed=u.kitEdit===x.id;
    if(g!==last){ last=g; const R=kitSesRanges(x.ses), rk=R.length===1?R[0]:null, on=rk&&sel?(()=>{ for(let i=rk[0];i<=rk[1];i++) if(!sel.has(i)) return false; return true; })():!sel;
      out+=`<tr class="kgrp"><td colspan="${cols}"><span class="kg-l">${esc(g)}</span>${!p?'':!R.length?'<span class="small muted">차시와 상관없이 씀</span>':sel?`<span class="chip ${on?'ok':''}">${on?'이번 시기 운영':'이번 시기 미운영'}</span>`:'<span class="small muted">전체 차시 운영</span>'}${p&&rk&&!all?` <button class="btn sm" data-act="kitses" data-k="${esc(x.pk)}" data-a="${rk[0]}" data-b="${rk[1]}">${on&&sel?'이 차시 제외':'이 차시 운영으로'}</button>`:''}</td></tr>`; }
    const price=+x.price||0, buyN=Math.ceil(n/(+x.pack||1));
    out+=`<tr class="krow ${x.chk?'kit-chk':''} ${!used?'kit-off':buy?'':'kit-nobuy'}">
     <td class="kbuy">${!p?'<span class="small muted">-</span>':!used?'<span class="small muted" title="이번 시기에 운영하지 않는 차시">미운영</span>':`<label title="이번 시기(${esc(season().name)}) 구매 견적·규격서에 포함"><input type="checkbox" data-kbuy="${esc(x.id)}" ${buy?'checked':''}> 구매</label>${ov?'<div class="small muted">이번 시기 지정</div>':x.noBuy?'<div class="small muted">보유 물품</div>':''}`}</td>
     ${all?`<td class="small">${esc(x.pname)}</td>`:''}
     <td><b>${esc(x.name)}</b>${x.spec?` <span class="small muted">${esc(x.spec)}</span>`:''}<div class="kchips"><span class="chip sm kc-${esc(x.cat||'기타')}">${esc(x.cat||'기타')}</span>${x.ret?'<span class="chip sm info">반납</span>':''}${x.multi?'<span class="chip sm ok">다회성·범용</span>':''}${x.noBuy?'<span class="chip sm">보유(기본 구매 안 함)</span>':''}${x.chk?'<span class="chip sm warn">확인 필요</span>':''}</div></td>
     <td class="nowrap"><span class="kses-chip">${esc(kitSesKey(x)||'공용')}</span></td>
     <td class="small">${esc(kitBasisTxt(x))}</td>
     <td class="mono small nowrap">${x.price===''||x.price==null?'<span class="lv-warn">단가 없음</span>':price.toLocaleString()+'원'}</td>
     <td class="mono small nowrap">${!used||!buy?'<span class="muted">-</span>':`${esc(kitBuyTxt(x,n))}${price?`<div class="muted">${(price*buyN).toLocaleString()}원</div>`:''}`}</td>
     <td class="small">${x.link?`<a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(kitHost(x.link))} ${ico('ext')}</a>`:'<span class="lv-warn">구매처 없음</span>'}${x.note?`<div class="muted">${esc(x.note)}</div>`:''}</td>
     <td class="nowrap"><button class="btn sm ${ed?'pri':''}" data-act="kitedit" data-kid="${esc(x.id)}">${ed?'닫기':'수정'}</button></td></tr>`;
    if(ed) out+=`<tr class="kedit"><td colspan="${cols}"><div class="kedit-g">
      <label class="f">품명<input ${I} data-kf="name" value="${esc(x.name)}"></label><label class="f">규격 <span class="muted small">(규격서용)</span><input ${I} data-kf="spec" value="${esc(x.spec||'')}"></label>
      <label class="f">품목<select ${I} data-kf="cat">${KIT_CATS.map(c=>`<option ${x.cat===c?'selected':''}>${c}</option>`).join('')}</select></label><label class="f">사용차시 <span class="muted small">(예: 1-2, 5 · 비우면 공용)</span><input ${I} data-kf="ses" value="${esc(x.ses||'')}"></label>
      <div class="f"><span>산정 기준</span><div class="row" style="gap:4px;flex-wrap:wrap"><select ${I} data-kf="basis">${KIT_BASIS.map(([k,l])=>`<option value="${k}" ${x.basis===k?'selected':''}>${l}</option>`).join('')}</select>${x.basis==='grp'?`<input ${I} data-kf="grp" type="number" min="2" value="${esc(x.grp||'')}" style="width:52px" title="모둠 인원">인`:''}<input ${I} data-kf="per" type="number" min="0" step="any" value="${esc(x.per)}" style="width:64px" title="기준당 수량"><input ${I} data-kf="unit" value="${esc(x.unit||'')}" style="width:48px" title="단위"></div></div>
      <div class="f"><span>교사용 추가 · 포장</span><div class="row" style="gap:4px;flex-wrap:wrap">+<input ${I} data-kf="tadd" type="number" min="0" value="${esc(x.tadd||0)}" style="width:52px"> 포장<input ${I} data-kf="pack" type="number" min="1" value="${esc(x.pack||1)}" style="width:60px"><input ${I} data-kf="punit" value="${esc(x.punit||'')}" placeholder="봉지" style="width:52px"></div></div>
      <label class="f">단가(원)<input ${I} data-kf="price" type="number" min="0" value="${esc(x.price??'')}"></label><label class="f">구매처 링크<input ${I} data-kf="link" value="${esc(x.link||'')}"></label>
      <label class="f" style="grid-column:span 2">비고 (업체·연락처)<input ${I} data-kf="note" value="${esc(x.note||'')}"></label>
      <div class="f" style="grid-column:1/-1"><div class="row" style="gap:16px;flex-wrap:wrap"><label class="row small" style="gap:4px"><input type="checkbox" ${I} data-kf="ret" ${x.ret?'checked':''}> 반납 품목 (수업 뒤 회수)</label><label class="row small" style="gap:4px"><input type="checkbox" ${I} data-kf="multi" ${x.multi?'checked':''}> 다회성·범용 (강사별 지급) ${qt(['여러 번 쓰고 여러 프로그램에서 같이 쓰는 물품 (예: 가위, 돋보기)','견적에서 학생 수만큼 학급마다 사지 않고 강사별로 지급','같은 품명·규격은 강사가 맡은 여러 프로그램을 합쳐 한 번만 셈 (중복 건수 표시)','같은 날 같은 시간에 겹치는 학급은 더함 · 예비율 없음'])}</label><label class="row small" style="gap:4px"><input type="checkbox" ${I} data-kf="noBuy" ${x.noBuy?'checked':''}> 보유 물품 · 기본으로 구매 안 함 ${qt(['예: 회차별 진행 도서처럼 센터가 이미 갖고 있어 사지 않는 품목','모든 시기에 기본으로 구매에서 빠짐 (강사 화면 교구재 안내에는 그대로 보임)','시기마다 「구매」 체크로 따로 넣거나 뺄 수 있음'])}</label>${x.comp?`<span class="small muted">원래 구성: ${esc(x.comp)}</span>`:''}${x.chk?`<button class="btn sm" data-act="kitok" data-kid="${esc(x.id)}">확인 완료</button>`:''}<button class="btn sm danger" data-act="kitdel" data-kid="${esc(x.id)}" style="margin-left:auto">품목 삭제</button></div></div></div></td></tr>`; });
  const bk=!all&&curP?IT.filter(x=>x.pk===curP&&x.cat==='도서'):[], p=!all&&curP?progInSeason(curP):null;
  return `${bk.length&&p?`<div class="row small" style="gap:6px;flex-wrap:wrap"><span class="muted">빠른 선택</span><button class="btn sm" data-act="kitbuycat" data-k="${esc(curP)}" data-c="도서" data-v="0">이번 시기 도서 ${bk.length}개 구매 안 함</button><button class="btn sm" data-act="kitbuycat" data-k="${esc(curP)}" data-c="도서" data-v="1">도서 구매 포함</button><button class="btn sm" data-act="kitbuyreset" data-k="${esc(curP)}">이번 시기 선택 처음대로</button></div>`:''}
  <div class="tw"><table class="noenh kitt2"><thead><tr><th title="이번 시기 구매 견적·규격서에 넣을지">이번 시기</th>${all?'<th>프로그램</th>':''}<th>품명 · 규격</th><th>사용차시</th><th>산정 기준 ${qt(['1인당: 학생 수 × 수량','모둠당: 올림(학생 수 ÷ 모둠 인원) × 수량','학급당 · 강사당 · 고정(사업 전체)','교사용 추가: 학급마다 더함','포장: 구매 1개에 든 수량'])}</th><th>단가</th><th>예시 ${stu}명</th><th>구매처 · 비고</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>
   ${out||`<tr><td colspan="${cols}" class="muted small">${IT.length?'조건에 맞는 품목이 없습니다.':'아직 교구재가 없습니다.'}</td></tr>`}</tbody></table></div>`; }
const kitHost = u => { const m=String(u||'').match(/^https?:[/][/](?:www\.)?([^/?#]+)/i); return m?m[1]:'구매처'; };
function kitSesHtml(pk,L){ const p=progInSeason(pk), bl=kitBlocks(L), sel=kitSel(p), used=L.filter(x=>kitUsed(x,sel)).length;
  const help=qt(['교구재 목록은 전체 차시(예: 40차시) 기준','방학처럼 일부 차시만 운영하면 이번 시기에 들어갈 차시를 골라 둠','고른 차시에 쓰는 품목 + 「공용」 품목만 견적·규격서·강사 화면에 들어감','아무것도 고르지 않으면 전체 차시','시기마다 따로 저장 (기준정보 시기 드롭다운 기준)']);
  if(!p) return `<div class="kses small muted">이번 시기(${esc(season().name)}) 프로그램이 아니라 운영 차시를 고를 수 없습니다. ${help}</div>`;
  if(!bl.length) return `<div class="kses small muted">사용차시가 적힌 품목이 없어 모든 품목을 씁니다. ${help}</div>`;
  const on=([a,b])=>{ if(!sel) return false; for(let i=a;i<=b;i++) if(!sel.has(i)) return false; return true; };
  return `<div class="kses stack" style="gap:6px"><div class="row" style="gap:6px;flex-wrap:wrap"><b class="small">${esc(season().name)} 운영 차시</b>${help}<span class="small ${sel?'lv-ok':'muted'}">${sel?`${sel.size}차시 선택 · 사용 품목 ${used}/${L.length}`:'전체 차시 (고르지 않음)'} · 이번 시기 구매 <b>${L.filter(x=>kitBuyOn(x,p)).length}</b>개</span>${sel?'<button class="btn sm" data-act="kitsesall" data-k="'+esc(pk)+'">전체 차시로</button>':''}</div>
   <div class="fchips">${bl.map(r=>`<button class="fchip ${on(r)?'on':''}" data-act="kitses" data-k="${esc(pk)}" data-a="${r[0]}" data-b="${r[1]}" aria-pressed="${on(r)}">${r[0]===r[1]?r[0]:r[0]+'-'+r[1]}</button>`).join('')}</div></div>`; }
function kitPendHtml(){ const P=S.ui.kitPend, cands=kitProgCands(), inc=P.sheets.filter(s=>s.include), old=k=>kitItems().filter(x=>x.pk===k).length;
  return `<div class="notice stack" style="gap:8px"><div><b>${esc(P.file)}</b> · 교구재 표 ${P.sheets.length}개 · 반영할 표 ${inc.length}개 · 품목 ${inc.reduce((a,s)=>a+s.items.length,0)}개${P.skipped.length?` <span class="muted small">(교구재 표가 아닌 시트 ${P.skipped.length}개 건너뜀: ${P.skipped.map(esc).join(', ')})</span>`:''}</div>
   <datalist id="kitcands">${cands.map(c=>`<option value="${esc(c.name)}">`).join('')}</datalist>
   <div class="tw"><table><thead><tr><th>반영</th><th>시트</th><th>프로그램 ${qt(['자동으로 고른 프로그램이 맞는지 확인','목록에서 고르거나 이름을 직접 적어도 됨','같은 프로그램 품목은 이 파일 내용으로 바꿈'])}</th><th>품목</th><th>확인 필요</th><th>반납 제안</th><th>기존 품목</th></tr></thead><tbody>
   ${P.sheets.map((s,i)=>{ const k=progLK(s.pname), o=old(k); return `<tr class="${s.include?'':'muted'}"><td><input type="checkbox" data-kps="${i}" data-kpf="include" ${s.include?'checked':''} aria-label="반영"></td><td class="small">${esc(s.sn)}${s.title!==s.sn?`<div class="muted">${esc(s.title)}</div>`:''}${s.dupOf?`<div class="lv-warn">같은 프로그램 시트(${esc(s.dupOf)})가 있어 제외</div>`:''}</td>
     <td><input data-kps="${i}" data-kpf="pname" list="kitcands" value="${esc(s.pname)}" style="width:240px" aria-label="프로그램">${s.matched?'':' <span class="chip sm warn">새 프로그램</span>'}</td><td class="mono">${s.items.length}</td><td class="mono ${s.items.some(x=>x.chk)?'lv-warn':''}">${s.items.filter(x=>x.chk).length}</td><td class="mono">${s.items.filter(x=>x.ret).length}</td><td class="small">${o?`${o}개 → 바꿈`:'<span class="muted">없음</span>'}</td></tr>`; }).join('')}
   </tbody></table></div>
   <div class="row"><button class="btn sm pri" data-act="kitapply" ${inc.length?'':'disabled'}>${inc.length}개 표 반영하기</button><button class="btn sm" data-act="kitno">취소</button></div></div>`; }

/* ----- 구매 견적: 이번 시기 매칭 학급 × 교구재 기준표(고른 차시) ----- */
const KQ_BASIS=[['final','배치 확정 학급'],['pend','가배치 포함'],['all','운영 확정 전체']];
function kqRows(b){ return S.rows.filter(r=>r.status!=='cancel'&&(b==='final'?r.status==='final':b==='pend'?(r.status==='final'||(['fixed','recruit'].includes(r.status)&&r.inst)):['confirmed','proposed','change','fixed','recruit','final'].includes(r.status))); }
const kqStu = r => +((r.sc||{}).count)||+r.expected||0;
/* 다회성·범용 품목: 프로그램과 상관없이 강사에게 지급. 같은 물품(품명+규격)은 여러 프로그램에 걸쳐 강사별로 한 번만 셈.
   강사별 수량 = 그 강사 학급 중 가장 큰 필요량, 같은 날 같은 시간에 겹치는 학급은 더함. 겹쳐서 빠진 요청 수(중복)를 함께 보여 줌 */
const kitMultiKey = it => (String(it.name||'')+'|'+String(it.spec||'')).replace(/\s/g,'').toLowerCase();
function kitMultiAdd(MU,it,r,tid,stu,pname){ const k=kitMultiKey(it), m=MU.get(k)||{it,byT:{},progs:new Set(),req:0}; m.req++; m.progs.add(pname);
  const q=it.basis==='tch'||it.basis==='fix'?(+it.per||0):kitNeedOne(it,stu); (m.byT[tid]=m.byT[tid]||[]).push({q,r}); MU.set(k,m); }
const kitOverlap = (a,b) => { if(a.ts==null||b.ts==null||!(a.ts<b.te&&b.ts<a.te)) return false; const A=new Set(classDays(a)); return classDays(b).some(d=>A.has(d)); };
function kitMultiGroup(MU){ if(!MU.size) return null; const lines=[];
  MU.forEach(m=>{ const it=m.it; let need=0;
    Object.values(m.byT).forEach(L=>{ need+=Math.max(...L.map(x=>x.q+L.filter(y=>y!==x&&kitOverlap(x.r,y.r)).reduce((a,y)=>a+y.q,0))); });
    need=Math.ceil(need-1e-9); const pack=Math.max(1,+it.pack||1), buy=Math.ceil(need/pack), tch=Object.keys(m.byT).length;
    lines.push({it,need,spare:0,tot:need,buy,unit:pack>1?(it.punit||'묶음'):(it.unit||'개'),amt:buy*(+it.price||0),cls:m.req,tch,dup:m.req-tch,progs:[...m.progs]}); });
  const L=lines.filter(l=>l.buy>0); if(!L.length) return null;
  return {pk:'__multi',name:'다회성·범용 (강사별 공통)',multi:true,p:null,sel:null,cls:L.reduce((a,l)=>a+l.cls,0),stu:0,tch:new Set(),tchN:Math.max(...L.map(l=>l.tch)),lines:L,amt:L.reduce((a,l)=>a+l.amt,0)}; }
function kitCalc(b,rate){ const IT=kitItems(), byPk={}; IT.forEach(x=>(byPk[x.pk]=byPk[x.pk]||[]).push(x));
  const G={}, noKit=new Map(), MU=new Map(); let noStu=0;
  kqRows(b).forEach(r=>{ const p=prog(r.prog); if(!p||!p.name) return; const lk=progLK(p.name), L=byPk[lk];
    if(!L){ noKit.set(lk,{name:p.name,n:(noKit.get(lk)||{n:0}).n+1}); return; }
    const n0=kqStu(r), stu=n0||20; if(!n0) noStu++;
    const tid=(b==='final'?fi(r):r.inst)||('미정 '+r.id), sel=kitSel(p);
    const g=G[lk]||(G[lk]={pk:lk,name:p.name,p,sel,cls:0,stu:0,tch:new Set(),items:new Map()}); g.cls++; g.stu+=stu; g.tch.add(tid);
    L.filter(it=>kitBuyOn(it,p)).forEach(it=>{ if(it.multi){ kitMultiAdd(MU,it,r,tid,stu,p.name); return; } const e=g.items.get(it.id)||{it,sum:0,byT:{},cls:0}; e.cls++;
      if(it.basis==='tch'||it.basis==='fix') e.byT[tid]=+it.per||0;
      else { const q=kitNeedOne(it,stu); e.sum+=q; e.byT[tid]=Math.max(e.byT[tid]||0,q); }
      g.items.set(it.id,e); }); });
  const groups=Object.values(G).map(g=>{ g.lines=[...g.items.values()].map(e=>{ const it=e.it, perT=Object.values(e.byT).reduce((a,v)=>a+v,0);
      /* 소모: 학급마다 더함 · 반납: 강사가 학급을 옮겨 다니며 쓰므로 강사별 가장 큰 수량만 · 강사당: 강사마다 · 고정: 한 번 */
      let need=it.basis==='fix'?(+it.per||0):it.basis==='tch'?perT:it.ret?perT:e.sum; need=Math.ceil(need-1e-9);
      const spare=it.ret?0:Math.round(need*rate/100), tot=need+spare, pack=Math.max(1,+it.pack||1), buy=Math.ceil(tot/pack);
      return {it,need,spare,tot,buy,unit:pack>1?(it.punit||'묶음'):(it.unit||'개'),amt:buy*(+it.price||0),cls:e.cls,tch:Object.keys(e.byT).length}; }).filter(l=>l.buy>0);
    g.amt=g.lines.reduce((a,l)=>a+l.amt,0); g.tchN=g.tch.size; return g; }).sort((a,b)=>a.name.localeCompare(b.name,'ko'));
  const mg=kitMultiGroup(MU); if(mg) groups.push(mg);
  return {groups,noStu,noKit:[...noKit.values()],total:groups.reduce((a,g)=>a+g.amt,0)}; }
function quotePanel(){ const u=S.ui, b=u.kqB||'pend', rate=u.kqRate==null?5:+u.kqRate, C=kitCalc(b,rate), fp=u.kqP||'';
  const G=fp?C.groups.filter(g=>g.pk===fp):C.groups, won=n=>Math.round(n).toLocaleString();
  const nosel=C.groups.filter(g=>!g.sel&&kitBlocks(g.p?kitItems().filter(x=>x.pk===g.pk):[]).length);
  return `<div class="panel stack"><div class="row between" style="flex-wrap:wrap;gap:8px"><div><h3>구매 견적 · 물품 규격서</h3><div class="muted small" style="margin-top:2px">${esc(season().name)} 매칭 학급 × 교구재 기준표(고른 운영 차시) · 프로그램 ${C.groups.length}개 · 합계 <b>${won(C.total)}원</b></div></div>
    <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-act="kqxlsx" ${C.groups.length?'':'disabled'}>견적 엑셀 다운로드</button><button class="btn pri sm" data-act="kqspec" ${G.length?'':'disabled'}>물품 규격서 다운로드${fp?' (이 프로그램)':''}</button>${qt(['학생 수: 학교 확정 인원, 없으면 신청 인원 (둘 다 없으면 20명)','소모품: 학급마다 더하고 예비율만큼 더 삼','반납 품목: 강사가 학급을 옮겨 다니며 쓰므로 강사마다 가장 큰 수량만 (강사 미정 학급은 학급마다)','강사당: 강사마다 · 고정: 한 번','포장 수량이 있으면 구매 단위로 올림','재고 빼기는 재고 장부(다음 단계)에서 반영 예정','규격서: 지정 양식(번호·용도·품목·품명·규격·수량·단위·비고=구매처 링크)'],'r')}</div></div>
   <div class="filters"><label class="row small" style="gap:4px">기준<select id="kq-b">${KQ_BASIS.map(([k,l])=>`<option value="${k}" ${b===k?'selected':''}>${l}</option>`).join('')}</select></label>
    <label class="row small" style="gap:4px">소모품 예비율<input id="kq-rate" type="number" min="0" max="50" value="${rate}" style="width:56px">%</label>
    <select id="kq-p" aria-label="프로그램"><option value="">전체 프로그램</option>${C.groups.map(g=>`<option value="${esc(g.pk)}" ${fp===g.pk?'selected':''}>${esc(g.name)}</option>`).join('')}</select>
    <label class="f small" style="flex:1 1 260px">규격서 오른쪽 위 연락처<input id="kq-contact" value="${esc(kqContact())}" aria-label="규격서 연락처"></label></div>
   ${C.noStu?`<div class="notice small">학생 수가 없는 학급 ${C.noStu}개는 20명으로 계산했습니다.</div>`:''}
   ${C.noKit.length?`<div class="notice small">교구재 기준표가 없는 프로그램: ${C.noKit.map(x=>`${esc(x.name)}(${x.n}학급)`).join(', ')}</div>`:''}
   ${nosel.length?`<div class="notice small">운영 차시를 고르지 않아 <b>전체 차시</b>로 계산한 프로그램: ${nosel.map(g=>`<button class="btn sm" data-act="kitgo" data-k="${esc(g.pk)}">${esc(g.name)}</button>`).join(' ')}</div>`:''}
   ${C.groups.length?`<div class="tw"><table><thead><tr><th>프로그램</th><th>학급</th><th>학생</th><th>강사</th><th>운영 차시</th><th>품목</th><th>금액(원)</th></tr></thead><tbody>
    ${C.groups.map(g=>`<tr class="${fp===g.pk?'sel':''}"><td><button class="linkbtn" data-act="kqpick" data-k="${esc(g.pk)}">${esc(g.name)}</button></td><td class="mono">${g.cls}</td><td class="mono">${g.stu}</td><td class="mono">${g.tchN}</td><td class="small">${g.sel?`${g.sel.size}차시`:'전체'}</td><td class="mono">${g.lines.length}</td><td class="mono">${won(g.amt)}</td></tr>`).join('')}
    <tr><td><b>합계</b></td><td class="mono">${C.groups.reduce((a,g)=>a+g.cls,0)}</td><td class="mono">${C.groups.reduce((a,g)=>a+g.stu,0)}</td><td></td><td></td><td class="mono">${C.groups.reduce((a,g)=>a+g.lines.length,0)}</td><td class="mono"><b>${won(C.total)}</b></td></tr></tbody></table></div>`
   :`<div class="notice small">${KQ_BASIS.find(x=>x[0]===b)[1]} 중 교구재 기준표가 있는 학급이 없습니다. 기준을 바꾸거나 교구재 기준표를 먼저 올려 주세요.</div>`}
   ${fp&&G[0]?kqDetailHtml(G[0]):C.groups.length?'':''}</div>`; }
function kqDetailHtml(g){ const won=n=>Math.round(n).toLocaleString();
  return `<div class="stack" style="gap:6px"><h3>${esc(g.name)} · 품목별 수량</h3><div class="tw"><table><thead><tr><th>품명 · 규격</th><th>반납</th><th>산정 기준</th><th>필요</th><th>예비</th><th>구매</th><th>단가</th><th>금액</th><th>구매처</th></tr></thead><tbody>
   ${g.lines.map(l=>`<tr><td>${esc(l.it.name)}${l.it.spec?`<div class="small muted">${esc(l.it.spec)}</div>`:''}</td><td>${l.it.ret?'<span class="chip sm warn">반납</span>':''}</td><td class="small">${esc(kitBasisTxt(l.it))}<div class="muted">${g.multi?`요청 ${l.cls}학급 → 강사 ${l.tch}명 기준${l.dup>0?` · <b>중복 ${l.dup}건 합산</b>`:''}<div>${esc(l.progs.join(', '))}</div>`:`${l.cls}학급 · 강사 ${l.tch}`}</div></td><td class="mono">${l.need}${esc(l.it.unit||'개')}</td><td class="mono">${l.spare||''}</td><td class="mono"><b>${l.buy}${esc(l.unit)}</b></td><td class="mono">${l.it.price===''||l.it.price==null?'<span class="lv-warn">없음</span>':won(l.it.price)}</td><td class="mono">${won(l.amt)}</td><td class="small">${l.it.link?`<a href="${esc(l.it.link)}" target="_blank" rel="noopener">${esc(kitHost(l.it.link))} ${ico('ext')}</a>`:'<span class="lv-warn">없음</span>'}</td></tr>`).join('')}
   </tbody></table></div></div>`; }
function kqContact(){ if(S.ui.kqContact!=null) return S.ui.kqContact; const bz=(S.bizList||[]).find(x=>x.k===curBiz())||{}, o=S.ops||{};
  return ['호서대학교 '+(bz.center||bizName()),o.phone||'',o.email||(typeof mailReply==='function'?mailReply():'')].filter(Boolean).join(' / '); }
function kqXlsx(){ const u=S.ui, b=u.kqB||'pend', rate=u.kqRate==null?5:+u.kqRate, C=kitCalc(b,rate), wb=XLSX.utils.book_new();
  const s1=[['시기',season().name],['기준',KQ_BASIS.find(x=>x[0]===b)[1]],['소모품 예비율',rate+'%'],[],['프로그램','학급','학생','강사','운영 차시','품목','금액(원)'],...C.groups.map(g=>[g.name,g.cls,g.stu,g.tchN,g.sel?[...g.sel].join(','):'전체',g.lines.length,g.amt]),['합계','','','','','',C.total]];
  const w1=XLSX.utils.aoa_to_sheet(s1); w1['!cols']=[{wch:30},{wch:8},{wch:8},{wch:8},{wch:24},{wch:8},{wch:14}]; XLSX.utils.book_append_sheet(wb,w1,'요약');
  const H=['프로그램','품명','규격','품목','반납','사용차시','산정 기준','학급','강사','필요','예비','구매 수량','구매 단위','단가','금액','구매처','중복 합산'];
  const rows=C.groups.flatMap(g=>g.lines.map(l=>[g.name,l.it.name,l.it.spec||'',l.it.cat||'',l.it.ret?'반납':'',l.it.ses||'',kitBasisTxt(l.it),l.cls,l.tch,l.need,l.spare,l.buy,l.unit,+l.it.price||'',l.amt,l.it.link||l.it.note||'',g.multi?`요청 ${l.cls}학급 · 강사 ${l.tch}명 · 중복 ${l.dup}건 (${l.progs.join(', ')})`:'']));
  const w2=XLSX.utils.aoa_to_sheet([H,...rows]); w2['!cols']=[24,24,30,8,6,12,22,6,6,7,6,9,8,10,12,40].map(w=>({wch:w})); XLSX.utils.book_append_sheet(wb,w2,'품목 상세');
  saveXlsx(wb,`${season().name} ${bizName()} 교구재 구매 견적.xlsx`,{}); }
async function kqSpec(){ const u=S.ui, b=u.kqB||'pend', rate=u.kqRate==null?5:+u.kqRate, C=kitCalc(b,rate), G=u.kqP?C.groups.filter(g=>g.pk===u.kqP):C.groups;
  const wb=new ExcelJS.Workbook(), ws=wb.addWorksheet(season().name.replace(/[\\/?*\[\]:]/g,' ').slice(0,30)||'규격서',{views:[{state:'frozen',xSplit:1,ySplit:2}]});
  ws.columns=[5.8,25.8,9.9,29.9,45.9,8.4,8.8,31].map(w=>({width:w}));
  const thin={style:'thin'}, bd={top:thin,left:thin,bottom:thin,right:thin};
  ws.mergeCells('A1:E1'); ws.mergeCells('F1:H1'); ws.getRow(1).height=51;
  Object.assign(ws.getCell('A1'),{value:'물품 규격서'}); ws.getCell('A1').font={size:24,bold:true}; ws.getCell('A1').alignment={horizontal:'center',vertical:'middle'};
  const fc=ws.getCell('F1'); fc.value=kqContact().split(/\s*\/\s*/).join('\n'); fc.font={size:9}; fc.alignment={horizontal:'center',vertical:'middle',wrapText:true}; ['F1','G1','H1'].forEach(a=>ws.getCell(a).border=bd);
  const H=['번호','용도\n(프로그램명+교구재)','품목','품       명','규       격\n(옵션 등 규격 상세)','수량','단위','비고\n(구매처 링크)'];
  const hr=ws.getRow(2); hr.height=35.1; H.forEach((h,i)=>{ const c=hr.getCell(i+1); c.value=h; c.font={size:12,bold:true}; c.alignment={horizontal:'center',vertical:'middle',wrapText:true}; c.border=bd; c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFD9D9D9'}}; });
  let no=0;
  G.forEach(g=>g.lines.forEach(l=>{ no++; const r=ws.getRow(no+2); r.height=35.1;
    const v=[no,`${g.name} 교구재`,l.it.cat||'교구',l.it.name,l.it.spec||'',l.buy,l.unit,l.it.link?{text:l.it.link,hyperlink:l.it.link}:(l.it.note||'')];
    v.forEach((x,i)=>{ const c=r.getCell(i+1); c.value=x; c.font={size:11,...(i===7&&l.it.link?{color:{argb:'FF0563C1'},underline:true}:{})}; c.border=bd; c.alignment={horizontal:i===3||i===7?'left':'center',vertical:'middle',wrapText:i!==7}; }); }));
  if(!no){ toast('규격서에 넣을 품목이 없습니다'); return; }
  const buf=await wb.xlsx.writeBuffer();
  saveBinaryBuf(buf,`물품 규격서_${season().name}_${u.kqP&&G[0]?G[0].name:bizName()}.xlsx`,{}); toast(`규격서 ${no}개 품목을 다운로드합니다`); }

/* ----- 내려받기 ----- */
function kitStdRows(L){ return L.map(x=>[x.pname,x.name,x.spec||'',x.cat||'',x.ret?'반납':'',x.ses||'',KIT_BL[x.basis]||'',x.per??'',x.basis==='grp'?(x.grp||''):'',+x.tadd||'',x.unit||'',+x.pack>1?x.pack:'',+x.pack>1?(x.punit||''):'',x.price??'',x.link||'',x.note||'',x.comp||'']); }
function kitExport(tpl){ const wb=XLSX.utils.book_new();
  const rows=tpl?[['(예시) AI 로봇 창작 랩','핑퐁큐브','6개 1세트','교구','반납','공용','1인당',3,'','','개',6,'세트',87000,'','로보라이즌',''],['(예시) 액션 스토리움','풍선','10인치 100개입','소모품','','1-2, 7-8','학급당',1,'',0,'봉','','',6200,'','',''],['(예시) 레고 사이언스','레고 사이언스 세트','','교구','반납','공용','모둠당',1,4,'','세트','','','','','핸즈온커뮤니케이션','']]
    :kitStdRows(kitItems().slice().sort((a,b)=>a.pname.localeCompare(b.pname,'ko')));
  const ws=XLSX.utils.aoa_to_sheet([KIT_STD_H,...rows]); ws['!cols']=[22,22,24,8,6,12,9,9,8,8,6,8,8,10,30,24,20].map(w=>({wch:w})); XLSX.utils.book_append_sheet(wb,ws,'교구재');
  const guide=[['칸','적는 법'],['프로그램명','프로그램 이름 (띄어쓰기가 조금 달라도 같은 프로그램으로 봄)'],['품명 · 규격','규격은 물품 규격서에 그대로 들어감 (옵션·크기·색·입수)'],['품목','교구 · 도서 · 소모품 · 기기 · 활동지 · 기타'],['반납','수업 뒤 센터로 회수하는 품목만 「반납」'],['사용차시','공용 또는 1-2, 7-8 처럼'],['산정 기준','1인당 · 모둠당 · 학급당 · 강사당 · 고정'],['기준당 수량','예: 1인당 2장 → 2'],['모둠 인원','모둠당일 때만 (예: 4인 1세트 → 4)'],['교사용 추가','학급마다 더할 수량 (예: +교사용 1개 → 1)'],['포장 수량 · 구매 단위','구매 1개에 든 수량 (예: 100개 1봉지 → 100, 봉지). 없으면 비움'],['단가','구매 단위 1개 가격(원)'],['원래 구성','예전 목록의 「구성」 문장 (참고용, 산정 기준이 비면 이 문장을 읽어 채움)']];
  const g=XLSX.utils.aoa_to_sheet(guide); g['!cols']=[{wch:20},{wch:70}]; XLSX.utils.book_append_sheet(wb,g,'작성 안내');
  saveXlsx(wb,tpl?'교구재 표준 양식.xlsx':`${bizName()} 교구재 기준표.xlsx`,{}); }
function devExport(){ const L=devRecs(), wb=XLSX.utils.book_new(), IT=kitItems();
  const H=['대학','분야','프로그램명','유형','대상 학년','진행 학기','개발 연도','개발자','소통담당자','단계',...DEV_DOCS.map(([,l])=>l),'검토 여부','검토자','검토 점수','등급','통과 여부','교구재 품목 수','교구재 확인 필요','메모','비고'];
  const rows=L.slice().sort((a,b)=>String(a.univ).localeCompare(String(b.univ),'ko')||a.name.localeCompare(b.name,'ko')).map(r=>{ const rv=r.review||{}; return [r.univ||'',r.field||'',r.name,r.type||'',r.grade||'',r.term||'',r.year||'',r.dev||'',r.liaison||'',r.stage,...DEV_DOCS.map(([d])=>(r.docs||{})[d]?'O':''),rv.state||'',rv.who||'',rv.score||'',rv.grade||'',rv.pass||'',IT.filter(x=>x.pk===r.key).length,IT.filter(x=>x.pk===r.key&&x.chk).length,r.memo||'',r.note||'']; });
  const ws=XLSX.utils.aoa_to_sheet([H,...rows]); ws['!cols']=H.map((h,i)=>({wch:i===2?30:i<2?10:9})); XLSX.utils.book_append_sheet(wb,ws,'개발 현황');
  saveXlsx(wb,`${bizName()} 프로그램 개발 현황.xlsx`,{}); }

/* ----- 동작 ----- */
const kitById = id => kitDB().items.find(x=>x.id===id&&x.biz===curBiz());
const devByKey = k => kitDB().dev.find(x=>x.key===k&&x.biz===curBiz()&&!x.gone);
function kitClick(a,el){ const u=S.ui;
  switch(a){
    case 'kittab': u.kitTab=el.dataset.v; return true;
    case 'kitreload': S.kitDB=null; kitLoad(true); return true;
    case 'devfclr': u.devF={...(u.devF||{}),[el.dataset.k]:''}; return true;
    case 'devf': u.devF={...(u.devF||{}),[el.dataset.k]:u.devF&&u.devF[el.dataset.k]===el.dataset.v&&el.dataset.k==='stage'?'':el.dataset.v}; return true;
    case 'devfreset': u.devF={}; return true;
    case 'devsort': { const k=el.dataset.k, o=u.devSort||{}; u.devSort=o.k===k?(o.d<0?{}:{k,d:-1}):{k,d:1}; return true; }
    case 'devuniv': u.devF={...(u.devF||{}),univ:(u.devF||{}).univ===el.dataset.v?'':el.dataset.v}; setTimeout(()=>{ const x=document.getElementById('devlist'); if(x) x.scrollIntoView({behavior:'smooth',block:'start'}); },60); return true;
    case 'devedit': { const r=devByKey(el.dataset.k); if(!r) return true; u.devEdit=r.key; u.devDelAsk=''; u.devDraft={stage:r.stage,docs:{...(r.docs||{})},memo:r.memo||'',name:r.name,univ:r.univ||'',field:r.field||'',year:r.year||'',dev:r.dev||'',liaison:r.liaison||'',grade:r.grade||'',type:r.type||'',mYears:r.mYears||'',mergeTo:''}; setTimeout(()=>{ const x=document.getElementById('dv-edit'); if(x) x.scrollIntoView({behavior:'smooth',block:'center'}); const i=x&&x.querySelector('input[data-dd=name]'); if(i) i.focus({preventScroll:true}); },30); return true; }
    case 'devdelask': u.devDelAsk=el.dataset.k; return true;
    case 'devdelno': u.devDelAsk=''; return true;
    case 'devdel': { const r=devByKey(el.dataset.k); if(!r) return true; r.gone=true; delete r.mergedInto; u.devEdit=''; u.devDraft=null; u.devDelAsk=''; kitTouch('dev',r.key); toast(`${r.name}을(를) 목록에서 삭제했습니다`); return true; }
    case 'devrestore': { const g=kitDB().dev.find(x=>x.biz===curBiz()&&x.gone&&x.key===el.dataset.k); if(!g) return true; if(devByKey(g.key)){ toast('같은 이름의 프로그램이 이미 있습니다'); return true; } if(g.mergedInto){ const T=devByKey(g.mergedInto); if(T){ T.aliasKeys=(T.aliasKeys||[]).filter(k=>k!==g.key&&!(g.aliasKeys||[]).includes(k)); kitTouch('dev',T.key); } } delete g.gone; delete g.mergedInto; kitTouch('dev',g.key); toast(`${g.name}을(를) 되살렸습니다`); return true; }
    case 'devmerge': { const r=devByKey(el.dataset.k), d=u.devDraft, T=d&&d.mergeTo?devByKey(d.mergeTo):null; if(!r) return true; if(!T){ toast('합칠 프로그램을 골라 주세요'); return false; }
      DEV_DOCS.forEach(([k])=>{ if(!(T.docs||{})[k]&&(r.docs||{})[k]){ T.docs={...(T.docs||{}),[k]:true}; T.docEdit={...(T.docEdit||{}),[k]:true}; } });
      ['univ','field','grade','year','liaison','type','dev','term','note'].forEach(f=>{ if(!T[f]&&r[f]) T[f]=r[f]; });
      if(r.memo) T.memo=[T.memo,r.memo].filter(Boolean).join(' / '); if(!(T.review&&(T.review.score||T.review.state))&&r.review) T.review=r.review;
      if(!T.stageEdit&&(DEV_RANK[r.stage]||0)>(DEV_RANK[T.stage]||0)) T.stage=r.stage;
      T.aliasKeys=[...new Set([...(T.aliasKeys||[]),r.key,...(r.aliasKeys||[])])].filter(k=>k!==T.key);
      r.gone=true; r.mergedInto=T.key; u.devEdit=''; u.devDraft=null; kitTouch('dev',r.key); kitTouch('dev',T.key); toast(`「${r.name}」을(를) 「${T.name}」에 합쳤습니다`); return true; }
    case 'devcancel': u.devEdit=''; u.devDraft=null; return true;
    case 'devsave': { const r=devByKey(el.dataset.k), d=u.devDraft; if(!r||!d) return true; const ch=[];
      const nm=String(d.name||'').replace(/\s+/g,' ').trim(); if(!nm){ toast('프로그램 이름을 적어 주세요'); return false; }
      if(nm!==r.name){ const nk2=progLK(nm); if(nk2!==r.key){ const dup=devByKey(nk2); if(dup){ toast(`「${dup.name}」이(가) 이미 있습니다. 아래 「합치기」로 정리해 주세요`); return false; } const ok=r.key; r.aliasKeys=[...new Set([...(r.aliasKeys||[]),ok])].filter(k=>k!==nk2); r.key=nk2; kitTouch('dev',ok); } r.name=nm; r.nameEdit=true; ch.push('이름'); }
      const yr=String(d.year||'').trim(); if(yr&&!/^20\d{2}$/.test(yr)){ toast('개발연도는 2026처럼 네 자리로 적어 주세요'); return false; } d.year=yr;
      d.mYears=devMY({mYears:d.mYears}).join(', ');
      const INF=[['univ','대학'],['field','분야'],['year','개발연도'],['mYears','관리 연도'],['dev','개발자'],['liaison','소통 담당자'],['grade','대상 학년'],['type','유형']];
      if(devMine()) d.univ=devMine();
      INF.forEach(([f,l])=>{ const v=String(d[f]||'').trim(); if(v!==(r[f]||'')){ r[f]=v; r.infoEdit=true; r.infoKeys=[...new Set([...(r.infoKeys||[]),f])]; ch.push(l); } });
      if(d.stage!==r.stage){ r.stage=d.stage; r.stageEdit=true; ch.push('단계'); }
      DEV_DOCS.forEach(([k])=>{ const nv=!!d.docs[k]; if(nv!==!!(r.docs||{})[k]){ r.docs={...(r.docs||{}),[k]:nv}; r.docEdit={...(r.docEdit||{}),[k]:nv}; ch.push(k); } });
      if(!r.stageEdit&&r.stage==='미착수'&&DEV_DOCS.some(([k])=>(r.docs||{})[k])) r.stage='개발 중';
      if((d.memo||'')!==(r.memo||'')){ r.memo=d.memo; ch.push('메모'); }
      u.devEdit=''; u.devDraft=null; if(ch.length){ kitTouch('dev',r.key); toast(`${r.name} 저장했습니다`); } else toast('바뀐 내용이 없습니다'); return true; }
    case 'dsedit': { const L=devRecs().filter(r=>r.stage!=='삭제'); u.dsDraft={dev:Object.fromEntries(L.map(r=>[r.key,!!devProg(r)])),extra:{}}; return true; }
    case 'dscancel': u.dsDraft=null; return true;
    case 'dsall': case 'dsnone': { const D=u.dsDraft; if(!D) return true; devRecs().filter(r=>r.stage!=='삭제'&&(r.univ||'미지정')===el.dataset.v).forEach(r=>{ const p=devProg(r); if(a==='dsnone'&&p&&S.rows.some(x=>rowSeason(x)===curSK()&&(x.prog===p.key||x.origProg===p.key))) return; D.dev[r.key]=a==='dsall'; }); return true; }
    case 'dssave': { const x=devSeasonSave(); toast(`${season().name} 운영 프로그램: ${x.add}개 추가 · ${x.del}개 뺌${x.keep?` · 학급이 있어 남김 ${x.keep}개`:''}`); return true; }
    case 'devdoc': { const r=devByKey(el.dataset.k); if(!r) return true; const d=el.dataset.d; r.docs={...(r.docs||{}),[d]:!(r.docs||{})[d]}; r.docEdit={...(r.docEdit||{}),[d]:r.docs[d]}; if(!r.stageEdit&&r.stage==='미착수'&&r.docs[d]) r.stage='개발 중'; kitTouch('dev',r.key); return true; }
    case 'devapply': { const x=devApplyPend(); toast(`프로그램 ${x.add}개 추가 · ${x.up}개 바꿈${x.skip?` · 삭제한 프로그램 ${x.skip}개 건너뜀`:''}`); return true; }
    case 'devno': u.devPend=null; return true;
    case 'devexport': devExport(); return false;
    case 'devadd': { const nm=((document.getElementById('dev-new')||{}).value||'').trim(), un=devMine()||((document.getElementById('dev-new-univ')||{}).value||'').trim(); if(!nm){ toast('프로그램 이름을 적어 주세요'); return false; } const key=progLK(nm); if(devByKey(key)){ const ex=devByKey(key); toast(devMine()&&ex.univ!==devMine()?`같은 이름의 프로그램이 ${ex.univ||'타대학'}에 있습니다. 이름을 조금 다르게 적거나 호서대에 문의해 주세요`:'이미 있는 프로그램입니다'); return false; } kitDB().dev.push({biz:curBiz(),key,name:nm,univ:un,docs:{},review:{},stage:'미착수',stageEdit:true}); kitTouch('dev',key); toast(`${nm} 추가`); return true; }
    case 'kitgo': u.kitTab='kits'; u.kitF={p:el.dataset.k}; window.scrollTo({top:0}); return true;
    case 'kitcond': S.ui.view='setup'; u.setTab='prog'; u.condEdit=el.dataset.p; window.scrollTo({top:0}); return true;
    case 'kitflag': u.kitF={...(u.kitF||{}),flag:el.dataset.v}; return true;
    case 'kitses': { const p=progInSeason(el.dataset.k); if(!p) return true; const a=+el.dataset.a, b=+el.dataset.b, cur=new Set(p.kitSes||[]), nums=[]; for(let i=a;i<=b;i++) nums.push(i);
      if(nums.every(i=>cur.has(i))) nums.forEach(i=>cur.delete(i)); else nums.forEach(i=>cur.add(i)); p.kitSes=[...cur].sort((x,y)=>x-y); return true; }
    case 'kitedit': u.kitEdit=u.kitEdit===el.dataset.kid?'':el.dataset.kid; return true;
    case 'kitbuycat': { const p=progInSeason(el.dataset.k); if(!p) return true; p.kitBuy={...(p.kitBuy||{})}; kitItems().filter(x=>x.pk===el.dataset.k&&x.cat===el.dataset.c).forEach(x=>{ p.kitBuy[x.id]=el.dataset.v==='1'; }); toast(el.dataset.v==='1'?'이번 시기 도서를 구매에 넣었습니다':'이번 시기 도서를 구매에서 뺐습니다'); return true; }
    case 'kitbuyreset': { const p=progInSeason(el.dataset.k); if(p) p.kitBuy={}; toast('이번 시기 품목 선택을 처음대로 되돌렸습니다'); return true; }
    case 'kitsesall': { const p=progInSeason(el.dataset.k); if(p) p.kitSes=[]; return true; }
    case 'kqpick': u.kqP=u.kqP===el.dataset.k?'':el.dataset.k; return true;
    case 'kqxlsx': kqXlsx(); return false;
    case 'kqspec': kqSpec(); return false;
    case 'kitok': { const x=kitById(el.dataset.kid); if(x){ x.chk=false; kitTouch('kit',x.pk); } return true; }
    case 'kitdel': { const x=kitById(el.dataset.kid); if(!x) return true; if(!confirm(`교구재 품목 「${x.name}」을(를) 지울까요?`)) return false; const D=kitDB(); D.items=D.items.filter(y=>y!==x); kitTouch('kit',x.pk); toast(`${x.name} 삭제`); return true; }
    case 'kitdelall0': u.kitDelAll=el.dataset.k||''; return true;
    case 'kitdelall': { const k=el.dataset.k, D=kitDB(), n=kitItems().filter(x=>x.pk===k).length; D.items=D.items.filter(x=>!(x.biz===curBiz()&&x.pk===k)); u.kitDelAll=''; kitTouch('kit',k); toast(`${n}개 품목을 지웠습니다`); return true; }
    case 'kitadd': { const k=el.dataset.k, nm=((document.getElementById('kit-new')||{}).value||'').trim(), comp=((document.getElementById('kit-new-comp')||{}).value||'').trim(); if(!nm){ toast('품명을 적어 주세요'); return false; }
      const c=(kitProgCands().find(x=>x.k===k)||{}).name||k, p=kitParseComp(comp), cat=kitCatOf(nm,'','',p.unit);
      kitDB().items.push({id:kitId(),biz:curBiz(),pk:k,pname:c,name:nm,spec:'',cat,ret:false,ses:'공용',basis:p.basis,per:p.per,grp:p.grp,tadd:p.tadd,unit:cat==='도서'&&p.unit==='개'?'권':p.unit,pack:p.pack,punit:p.punit,price:'',link:'',note:'',comp,chk:!comp||p.chk}); kitTouch('kit',k); return true; }
    case 'kitapply': { const x=kitApplyPend(); toast(`${x.pn}개 프로그램 · 품목 ${x.n}개를 반영했습니다`); return true; }
    case 'kitno': u.kitPend=null; return true;
    case 'kittpl': kitExport(true); return false;
    case 'kitexport': kitExport(false); return false;
  }
  return null; }
function kitInput(t){ const u=S.ui;
  if(['memo','name','univ','field','mergeTo','year','dev','liaison','grade','type'].includes(t.dataset.dd)&&u.devDraft){ u.devDraft[t.dataset.dd]=t.value; return true; }
  if(t.id==='devq'){ u.devF={...(u.devF||{}),q:t.value}; liveSearch('devq'); return true; }
  if(t.id==='kq-contact'){ u.kqContact=t.value; return true; }
  if(t.id==='kitq'){ u.kitF={...(u.kitF||{}),q:t.value}; liveSearch('kitq'); return true; }
  if(t.dataset.kf&&t.type!=='checkbox'&&t.tagName!=='SELECT'){ const x=kitById(t.dataset.kid); if(!x) return true; const f=t.dataset.kf, num=['per','grp','tadd','pack','price'].includes(f);
    x[f]=num?kitNum(t.value):t.value; if(['per','grp','unit'].includes(f)) x.chk=false; kitTouch('kit',x.pk); return true; }
  if(t.dataset.df==='memo'){ const r=devByKey(t.dataset.dv); if(r){ r.memo=t.value; kitTouch('dev',r.key); } return true; }
  if(t.dataset.kps!=null&&t.dataset.kpf==='pname'){ const s=S.ui.kitPend&&S.ui.kitPend.sheets[+t.dataset.kps]; if(s){ s.pname=t.value; s.matched=kitProgCands().some(c=>c.k===progLK(t.value)); } return true; }
  return false; }
function kitChange(t){ const u=S.ui;
  if((t.dataset.dd==='stage'||t.dataset.dd==='type')&&u.devDraft){ u.devDraft[t.dataset.dd]=t.value; return true; }
  if(['memo','name','univ','field','mergeTo','year','dev','liaison','grade','type'].includes(t.dataset.dd)&&u.devDraft){ u.devDraft[t.dataset.dd]=t.value; return true; }
  if(t.dataset.ddoc&&u.devDraft){ u.devDraft.docs[t.dataset.ddoc]=t.checked; const l=t.closest('label'); if(l) l.classList.toggle('on',t.checked); return true; }
  if(t.dataset.dsk&&u.dsDraft){ u.dsDraft.dev[t.dataset.dsk]=t.checked; render(); return true; }
  if(t.dataset.dsx&&u.dsDraft){ u.dsDraft.extra[t.dataset.dsx]=t.checked; render(); return true; }
  if(t.id==='devfile'){ const f=t.files[0]; t.value=''; if(f) f.arrayBuffer().then(b=>{ try{ u.devPend=devParse(b,f.name); }catch(err){ toast(err.message); } render(); }); return true; }
  if(t.id==='kitfile'){ const f=t.files[0]; t.value=''; if(f){ toast(`${f.name} 읽는 중…`); f.arrayBuffer().then(b=>{ try{ u.kitPend=kitParseBook(b,f.name); }catch(err){ toast(err.message); } render(); }); } return true; }
  if(/^devf-(univ|field|year|stage|flag|mg)$/.test(t.id)){ u.devF={...(u.devF||{}),[t.id.slice(5)]:t.value}; render(); return true; }
  if(t.id==='kitf-p'){ u.kitF={...(u.kitF||{}),p:t.value}; u.kitDelAll=''; render(); return true; }
  if(t.id==='kq-b'){ u.kqB=t.value; render(); return true; }
  if(t.id==='kq-rate'){ u.kqRate=Math.max(0,Math.min(50,+t.value||0)); render(); return true; }
  if(t.id==='kq-p'){ u.kqP=t.value; render(); return true; }
  if(t.id==='kq-contact'){ u.kqContact=t.value; return true; }
  if(t.id==='kitstu'){ u.kitStu=Math.max(1,+t.value||20); render(); return true; }
  if(t.dataset.df==='stage'){ const r=devByKey(t.dataset.dv); if(r){ r.stage=t.value; r.stageEdit=true; kitTouch('dev',r.key); } render(); return true; }
  if(t.dataset.kbuy){ const x=kitById(t.dataset.kbuy); if(!x) return true; const p=progInSeason(x.pk); if(!p) return true; p.kitBuy={...(p.kitBuy||{})}; if(t.checked===!x.noBuy) delete p.kitBuy[x.id]; else p.kitBuy[x.id]=t.checked; render(); return true; }
  if(t.dataset.kf){ const x=kitById(t.dataset.kid); if(!x) return true; const f=t.dataset.kf;
    if(t.type==='checkbox') { x[f]=t.checked; if(f==='ret') x.retAuto=false; }
    else if(t.tagName==='SELECT'){ x[f]=t.value; if(f==='cat') x.catEdit=true; if(f==='basis'){ x.chk=false; if(t.value==='grp'&&!x.grp) x.grp=4; } }
    kitTouch('kit',x.pk); render(); return true; }
  if(t.dataset.dps!=null){ const x=u.devPend&&u.devPend.sheets[+t.dataset.dps]; if(x) x.include=t.checked; render(); return true; }
  if(t.dataset.kps!=null){ const s=u.kitPend&&u.kitPend.sheets[+t.dataset.kps]; if(s){ if(t.dataset.kpf==='include') s.include=t.checked; else s.pname=t.value; } render(); return true; }
  return false; }

/* ----- 강사 화면: 배치 확정된 본인 수업의 교구재 (이번 시기에 고른 차시 + 공용 = 구매 예정 품목) ----- */
function tKitBasis(x){ const u=x.unit||'개', p=+x.per||0; const b=x.basis==='grp'?`${x.grp||'?'}인당 ${p}${u}`:x.basis==='stu'?`1인당 ${p}${u}`:x.basis==='cls'?`학급당 ${p}${u}`:x.basis==='tch'?`강사당 ${p}${u}`:`${p}${u}`; return b+(+x.tadd?` + 강사용 ${x.tadd}${u}`:''); }
function tKitHtml(r){ const L=r.kit||[]; if(!L.length) return ''; const nR=L.filter(x=>x.ret).length, cnt=r.sc&&r.sc.count||r.expected;
  return `<div class="panel stack"><div class="row between"><h3>이 수업 교구재</h3><span class="small muted">${L.length}개 품목${nR?` · 반납 ${nR}개`:''}</span></div>
   ${nR?`<div class="notice small"><b>반납 품목 ${nR}개</b>는 수업이 끝나면 운영기관으로 반납해 주세요. 파손·분실은 바로 알려 주세요.</div>`:''}
   <div class="tw"><table class="noenh tkit"><thead><tr><th>품목</th><th>구분</th><th>반납</th><th>제공 수량</th><th>물품 링크</th></tr></thead><tbody>
   ${L.map(x=>`<tr><td><b>${esc(x.name)}</b>${x.spec?`<div class="small muted">${esc(x.spec)}</div>`:''}${x.ses&&x.ses!=='공용'?`<div class="small muted">${esc(x.ses)}차시</div>`:''}</td>
     <td class="small nowrap">${esc(tKitBasis(x))}</td>
     <td>${x.ret?'<span class="chip sm warn">반납</span>':'<span class="small muted">소모</span>'}</td>
     <td class="mono nowrap"><b>${x.qty!==''&&x.qty!=null?`${x.qty}${esc(x.unit||'개')}`:'-'}</b></td>
     <td class="small">${x.link?`<a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(kitHost(x.link))} ${ico('ext')}</a>`:'<span class="muted">-</span>'}</td></tr>`).join('')}
   </tbody></table></div>
   <div class="small muted">이번 시기에 운영하는 차시 기준 구매 예정 물품입니다. 제공 수량은 이 학급 학생 수${cnt?`(${esc(cnt)}명)`:''} 기준이며, 실제 수량은 운영기관 안내를 따릅니다.</div></div>`; }

