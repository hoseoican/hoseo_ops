/* ===== 운영현황 시트 반영 =====
   구글 운영현황 시트(강사서류에 등록된 시트, 대학별 탭)를 읽어 운영 통계 자료로 바로 반영. 시트가 원본:
   같은 연도·시기의 기존 통계 자료(엑셀 업로드 포함)는 시트 내용으로 바뀜. 대학별 추가 열은 무시하고 필요한 열만 읽음(stParseA).
   타대학 계정도 누를 수 있음(시트 목록은 호서대가 반영할 때 S.kpi.opsSheets에 저장) */
const stSyncDs = () => ((S.stats||{}).ds||[]).filter(d=>String(d.id).startsWith('gs_'));
function stSyncInfo(){ const L=stSyncDs(); if(!L.length) return ''; const d=L.slice().sort((a,b)=>String(b.at).localeCompare(String(a.at)))[0], by=(String(d.name).match(/ · ([^·]+)$/)||[])[1]||''; return `마지막 반영 ${esc(String(d.at||'').slice(5,16).replace('-','.').replace('T',' '))}${by?' · '+esc(by):''}`; }
const stSyncBar = () => S.ui.role==='stats'||S.adminOrg?'':`<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><button class="btn sm pri" data-act="st-sync">운영현황 시트 반영</button><span class="small muted">${stSyncInfo()||'아직 반영 전'}</span>${qt(['구글 운영현황 시트(대학별 탭)의 매칭 현황을 읽어 통계·운영 점검에 반영','시트를 고친 뒤 직접 누르거나, 현황을 보기 직전에 누르기','같은 연도·시기의 기존 통계 자료는 시트 내용으로 바뀜','대학에서 추가한 열은 무시하고 필요한 항목만 읽음'])}</div>`;
function stSheetSync(btn){
  if(S.adminOrg){ toast('운영현황 시트 반영은 호서대 관리자만 할 수 있습니다'); return Promise.resolve(); }
  const org=false, saved=(S.kpi||{}).opsSheets||[];
  const getList=org?Promise.resolve(saved):docsOpsList().then(L=>{ L=(L||[]).map(o=>({id:o.id,label:o.label||''})); if(L.length&&JSON.stringify(L)!==JSON.stringify(saved)){ S.kpi={...(S.kpi||{}),opsSheets:L}; save(); } return L; }).catch(e=>{ if(saved.length) return saved; throw e; });
  const lb=btn?btn.textContent:''; if(btn){ btn.disabled=true; btn.textContent='시트 읽는 중…'; }
  return getList.then(L=>{ if(!L.length) throw new Error(org?'운영현황 시트 목록이 아직 없습니다. 호서대에서 한 번 반영한 뒤 쓸 수 있습니다':'강사서류 「운영현황」에 등록된 구글 시트가 없습니다');
    const grp={}, bad=[]; let ch=opsFilesLoad(true).then(F=>{ L._F=F; }), i=0;
    L.forEach(o=>{ ch=ch.then(()=>{ i++; if(btn) btn.textContent=`시트 읽는 중… ${i}/${L.length}`; return opsSheetRead(o,L._F); }).then(d=>{ if(!d) return; const U=d.sheets.filter(x=>stOrgSheet(x.name)), SH=U.length?U:d.sheets; /* 대학 이름 탭만 읽음(강사료 검토·모니터링·공통과정 같은 작업용 탭 제외) */ const p=stParseA(SH.map(x=>({name:x.name,A:x.values})),((o.label||'')+' '+d.name).trim());
        if(!p.period||!p.year){ bad.push(`${o.label||d.name}: 연도·시기를 알 수 없음(시트 이름에 연도와 1학기·하계·2학기·동계·학교밖을 넣어 주세요)`); return; }
        const k=p.year+'_'+p.period, g=grp[k]=grp[k]||{id:'gs_'+k,name:`운영현황 시트 · ${p.year} ${p.period}`,year:+p.year,period:p.period,at:now(),rows:[],files:[]};
        g.rows.push(...[...p.rows,...p.cx].map(r=>{ const x={...r,period:p.period}; delete x._raw; return x; })); g.files.push(o.label||d.name); }).catch(e=>{ bad.push((o.label||o.id)+': '+(e&&e.message||String(e))); }); });
    return ch.then(()=>{ const list=Object.values(grp).map(g=>({id:g.id,name:g.name,year:g.year,period:g.period,at:g.at,rows:g.rows})); if(!list.length) throw new Error('읽은 시트가 없습니다. '+(bad[0]||''));
      if(btn) btn.textContent='반영하는 중…';
      return run('adminStatsSync',ADMIN_KEY,list).then(r=>{ S.ui.stLoaded=false; S.stats=null; if(typeof statsLoad==='function') statsLoad();
        toast(`운영현황 시트 반영: ${list.map(g=>`${g.year} ${g.period} ${g.rows.filter(x=>!x._x).length}학급`).join(' · ')}${r&&r.replaced?` (기존 자료 ${r.replaced}개 대체)`:''}${bad.length?` · 읽지 못함 ${bad.length}개`:''}`); if(bad.length) console.warn(bad.join('\n')); }); }); })
   .catch(e=>{ toast(e&&e.message||String(e)); }).finally(()=>{ if(btn){ btn.disabled=false; btn.textContent=lb; } render(); }); }
/* 2 운영 현황: 이 시기에 시스템 학급이 없으면 강사서류에 등록된 구글 운영현황 시트(같은 연도·시기)를 읽어 학급 정보를 보여 줌(읽기 전용) */
/* 운영현황 시트 읽기: 강사서류 서버(시트 보기 권한 있음)로 한 번에 받고, 안 되면 운영 관리 서버(adminSheetRead, 배포 계정에 보기 권한 필요)로 */
let OPS_FILES=null;
function opsFilesLoad(force){ if(OPS_FILES&&!force&&Date.now()-OPS_FILES.t<60000) return Promise.resolve(OPS_FILES.files);
  if(S.adminOrg||!window.ON_PAGES) return Promise.resolve(null);
  return docsCall('ops').then(j=>{ OPS_FILES={t:Date.now(),files:j.files||[]}; return OPS_FILES.files; }).catch(()=>null); }
function opsSheetRead(o,files){ const f=(files||[]).find(x=>x.id===o.id);
  if(f&&!f.error&&f.tabs) return Promise.resolve({name:f.name||o.label,sheets:f.tabs.map(t=>({name:t.name,values:t.aoa}))});
  return run('adminSheetRead',ADMIN_KEY,'https:/'+'/docs.google.com/spreadsheets/d/'+o.id); }
function sheetPeekKey(O){ return season().k+'|'+(O?'o':'s')+'|'+curBiz(); }
function sheetPeekLoad(O,force){ const k=sheetPeekKey(O), P=S.ui.shPeek=S.ui.shPeek||{}; if(P[k]&&(P[k].busy||(!force&&(P[k].rows||P[k].err)))) return; P[k]={busy:true};
  const nm=season().name, y=(String(nm).match(/20\d\d/)||[])[0], per=O?'학교밖':stPerOf(nm), saved=(S.kpi||{}).opsSheets||[];
  const getL=S.adminOrg?Promise.resolve(saved):docsOpsList().then(L=>(L&&L.length)?L:saved).catch(()=>saved);
  getL.then(L=>{ const hit=(L||[]).filter(o=>{ const lb=String(o.label||''); return (!y||lb.includes(y))&&stPerOf(lb)===per; })[0];
      if(!hit) throw new Error(`강사서류에 「${y||''} ${per}」 운영현황 시트가 등록되어 있지 않습니다`);
      return opsFilesLoad(true).then(F=>opsSheetRead(hit,F)).then(d=>{ const p=stParseA((d.sheets.filter(x=>stOrgSheet(x.name)).length?d.sheets.filter(x=>stOrgSheet(x.name)):d.sheets).map(x=>({name:x.name,A:x.values})),(hit.label||'')+' '+d.name); P[k]={rows:p.rows,cx:p.cx.length,label:hit.label||d.name,at:now()}; }); })
    .catch(e=>{ P[k]={err:e&&e.message||String(e)}; }).finally(()=>render()); }
function sheetPeekPanel(O){ const k=sheetPeekKey(O), P=(S.ui.shPeek||{})[k]; if(!P){ setTimeout(()=>sheetPeekLoad(O),0); }
  const head=`<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><b>운영현황 시트 학급</b><span class="small muted">이 시기에 시스템 학급이 없어 강사서류에 등록된 구글 운영현황 시트 내용을 보여 줍니다 (읽기 전용)</span><span style="flex:1"></span>${P&&!P.busy?`<button class="btn sm" data-act="shpeek">다시 읽기</button>`:''}</div>`;
  if(!P||P.busy) return `<div class="panel stack" style="gap:8px">${head}<div class="small muted">운영현황 시트를 읽는 중…</div></div>`;
  if(P.err) return `<div class="panel stack" style="gap:8px">${head}<div class="small muted">${esc(P.err)}</div></div>`;
  const f=S.ui.shOrg||'', orgs=[...new Set(P.rows.map(r=>r.org||'미지정'))], L=P.rows.filter(r=>!f||(r.org||'미지정')===f), ses=L.reduce((a,r)=>a+(+r.ses||0),0);
  return `<div class="panel stack" style="gap:8px">${head}
   <div class="row small" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="muted">「${esc(P.label)}」 · ${esc(P.at)} 읽음 · 학급 ${P.rows.length}개${P.cx?` (취소 표시 ${P.cx}개 제외)`:''}</span><span style="flex:1"></span><button class="fchip ${!f?'on':''}" data-act="shorg" data-v="">전체 <em>${P.rows.length}</em></button>${orgs.map(o=>`<button class="fchip ${f===o?'on':''}" data-act="shorg" data-v="${esc(o)}">${esc(orgShort(o))} <em>${P.rows.filter(r=>(r.org||'미지정')===o).length}</em></button>`).join('')}</div>
   <div class="tw"><table><thead><tr><th>운영 대학</th><th>${O?'기관':'학교'}</th><th>교실 · 학년</th><th>프로그램</th><th class="num">인원</th><th class="num">차시</th><th>기간</th><th>요일 · 시간</th><th>강사</th></tr></thead><tbody>
    ${L.map(r=>`<tr><td class="nowrap">${r.org?uTag(r.org):'<span class="muted">-</span>'}</td><td><b>${esc(r.school)}</b>${r.region?`<div class="muted small">${esc(r.region)}</div>`:''}</td><td class="small">${esc([r.room,r.grade].filter(Boolean).join(' · ')||'-')}</td><td>${esc(r.prog||'-')}${r.field?`<div class="muted small">${esc(r.field)}</div>`:''}</td><td class="num">${r.stu||'-'}</td><td class="num">${r.ses||'-'}</td><td class="nowrap small">${esc(r.start?(r.start.slice(5).replace('-','.')+(r.end?' ~ '+r.end.slice(5).replace('-','.'):'')):'-')}</td><td class="nowrap small">${esc([r.dow,r.ts?(r.ts+(r.te?'~'+r.te:'')):''].filter(Boolean).join(' ')||'-')}</td><td class="small">${esc(r.inst||'-')}</td></tr>`).join('')||'<tr><td colspan="9" class="muted small">학급이 없습니다.</td></tr>'}
   </tbody><tfoot><tr><td colspan="4" class="small">합계 ${L.length}학급</td><td class="num">${L.reduce((a,r)=>a+(+r.stu||0),0)}</td><td class="num">${ses}</td><td colspan="3"></td></tr></tfoot></table></div>
   <div class="small muted">시스템에서 학교 확인·강사 매칭을 하려면 「${O?'학교밖 운영현황 업로드':curBiz()==='anchor'?'교육청 목록 업로드':'운영현황 업로드'}」로 학급을 만드세요.</div></div>`; }
function docsOpsList(){
  return new Promise((res,rej)=>{ let q; try{ q=indexedDB.open('anchor-lecturer-docs',1); }catch(e){ rej(new Error('이 브라우저에서 강사서류 설정을 읽을 수 없습니다')); return; }
    q.onupgradeneeded=()=>{ try{ q.transaction.abort(); }catch(e){} };
    q.onerror=()=>rej(new Error('이 브라우저에서 강사서류 화면을 연 적이 없습니다. 강사서류 화면에서 구글 시트 연동을 먼저 해 주세요'));
    q.onsuccess=()=>{ const db=q.result; try{ const g=db.transaction('kv','readonly').objectStore('kv').get('gas'); g.onsuccess=()=>{ db.close(); res(g.result||null); }; g.onerror=()=>{ db.close(); res(null); }; }catch(e){ db.close(); res(null); } };
  }).then(g=>{ if(!g||!g.url||!g.code) throw new Error('강사서류 화면에서 구글 시트 연동(연동 주소·접근 코드)을 먼저 해 주세요');
    return fetch(g.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({code:g.code,action:'ping'})}).then(r=>r.json()).then(j=>{ if(!j.ok) throw new Error(j.message||'강사서류 연동 주소에서 목록을 받지 못했습니다'); return j.ops||[]; }); });
}
function stDataPanel(){
  const P=S.ui.stPend, ds=((S.stats||{}).ds||[]).filter(d=>d.id!=='live'&&!stIsMc(d));
  return `<div class="panel stack st-pn"><div class="row between"><div class="row" style="gap:6px;align-items:center"><h3>자료 관리</h3>${qt(['운영현황 엑셀(학교명 머리글이 있는 양식)','여러 파일을 한 번에 선택 가능','저장된 자료는 연도별로 묶여 보임','연도 줄 체크 = 그 연도 파일 모두 선택','연도는 파일 이름의 연도(없으면 시작일)','「운영 취소」 메모가 있는 학급은 제외','같은 연도·기관 파일을 두 번 올리면 중복 집계'])}</div><button class="btn sm" data-act="st-panel" data-v="">닫기</button></div>
   <div class="row"><label class="btn pri sm" style="cursor:pointer">운영현황 엑셀 업로드<input type="file" id="stfile" accept=".xlsx,.xls" multiple hidden></label>
    ${window.ON_PAGES?`<button class="btn sm" data-act="st-docs">강사서류 운영현황 시트 불러오기</button>${qt(['강사서류 화면 「운영현황」에 등록한 구글 시트를 그대로 읽음','시트 등록·삭제는 강사서류 화면에서','같은 브라우저에서 강사서류 연동(접근 코드)을 해 둔 경우에만 동작','운영 관리 배포 계정에 그 시트 보기 권한 필요','이미 저장된 연도·시기는 「이미 있음」으로 표시'])}`:''}
    </div>
   <div class="row">
    <label class="row small" style="gap:6px;align-items:center"><input type="checkbox" id="stlive" ${(S.kpi||{}).live?'checked':''}> 현재 시스템 학급 포함 (${esc(season().name)} · ${stLiveRows().length}학급)</label>${qt(['이 시스템의 지금 학급을 통계에 더함','취소 학급 제외','같은 시즌 엑셀을 올렸다면 끄기(중복 방지)'])}</div>
   ${P&&P.length?`<div class="tw"><table class="st-t"><thead><tr><th>파일 · 시트 ${qt(['「학교명」 머리글이 있는 시트만 보임','대학 이름 시트(호서대·상명대…)만 기본 선택','피봇·검토·모니터링 같은 시트는 빼 두기','눌러서 추가/제외'])}</th><th>연도</th><th>시기 ${qt(['파일 이름에서 자동으로 읽음(1학기·하계·2학기·동계·학교밖)','틀리면 직접 선택','같은 연도·시기에 이미 자료가 있으면 바꿀지 고름'])}</th><th>운영기관</th><th class="num">학급</th><th class="num">제외 ${qt(['통화메모에 운영 취소·폐강·수업 취소','연번 칸 「취소」 또는 취소선(가로줄) 그은 줄','같은 파일의 다른 시트에 같은 학급(복사된 시트)','숫자를 누르면 학급별 사유'],'r')}</th></tr></thead><tbody>
    ${P.map((p,i)=>`<tr><td class="small">${esc(p.file)}${p.cand&&p.cand.length>1?`<div class="st-shs">${p.cand.map(c=>`<button class="st-sh ${p.pick[c.name]?'on':''}" data-act="st-sh" data-i="${i}" data-s="${esc(c.name)}" title="${p.pick[c.name]?'눌러서 제외':'눌러서 추가'}">${esc(c.name)} <span>${c.n}</span></button>`).join('')}</div>`:`<div class="muted">${esc(p.sheets.join(', '))}</div>`}${(p.gk||[]).length?`<div class="small lv-warn" title="${esc(p.gk.join('\n'))}">타대학 시트에만 있는 수업 ${p.gk.length}학급 — 운영기관 열 기준으로 셈</div>`:''}${(p.of||[]).length?`<div class="small lv-warn" title="${esc(p.of.join('\n'))}">운영기관 칸이 시트와 다른 ${p.of.length}학급 — 시트 대학으로 셈 ${qt(['예: 「연암대」 시트인데 운영기관 칸이 「호서대학교」','그 대학 시트에 같은 수업이 없고 프로그램도 그 대학 것이 아니면 칸을 잘못 적은 것으로 봄','마우스를 올리면 행 목록'],'r')}</div>`:''}</td><td><input type="number" class="st-yin" data-i="${i}" value="${p.year}" min="2000" max="2100" style="width:84px"></td><td><select class="st-pin2 ${p.period?'':'st-need'}" data-i="${i}"><option value="">선택</option>${ST_PER.map(x=>`<option ${p.period===x?'selected':''}>${x}</option>`).join('')}</select>${stDsList().some(d=>d.year===+p.year&&stDsPer(d)===p.period)?'<div class="small lv-warn">이미 있음</div>':''}</td><td class="small">${esc(Object.entries(p.rows.reduce((m,r)=>(m[r.org||'(기관 없음)']=(m[r.org||'(기관 없음)']||0)+1,m),{})).map(([o,n])=>`${orgShort(o)||o} ${n}`).join(', '))}</td><td class="num">${p.rows.length}</td><td class="num">${p.cx.length?`<button class="lnk" data-act="st-cx" data-i="${i}">${p.cx.length} ${ico('chev',(S.ui.stCx===i)?'up':'')}</button>`:'0'}</td></tr>${S.ui.stCx===i&&p.cx.length?`<tr>${stCxList(p.cx,'st-pin','p'+i)}</tr>`:''}`).join('')}
    </tbody></table></div><div class="row small" style="gap:6px;align-items:center"><span class="muted">연도 한꺼번에 바꾸기</span><input type="number" id="st-pyear" min="2000" max="2100" value="${P[0].year}" style="width:84px"><button class="btn sm" data-act="st-pyear">모든 파일에 적용</button></div>${P.some(p=>stDsList().some(d=>d.year===+p.year&&stDsPer(d)===p.period))?`<label class="row small" style="gap:6px;align-items:center"><input type="checkbox" id="st-prep" ${S.ui.stPrep!==false?'checked':''}> 같은 연도·시기의 기존 자료를 이번 파일로 바꾸기 ${qt(['체크: 기존 자료 삭제 후 이번 파일만 반영(수정본)','해제: 기존 자료에 더함'])}</label>`:''}<div class="row"><button class="btn pri sm" data-act="st-add">통계 자료로 저장 (${P.reduce((a,p)=>a+p.rows.length,0)}학급${P.some(p=>p.cx.length)?` · 제외 ${P.reduce((a,p)=>a+p.cx.length,0)}`:''})</button><button class="btn sm" data-act="st-pclear">취소</button></div>`:''}
   ${stSlotGrid()}
   ${ds.length?`<div class="tw"><table class="st-t"><thead><tr><th style="width:30px"><input type="checkbox" class="st-selall" data-g="ds" ${ds.every(d=>(S.ui.stSel||{})[d.id])?'checked':''} aria-label="모두 선택"></th><th>저장된 자료</th><th>연도</th><th>시기</th><th>운영기관</th><th class="num">학급</th><th class="num">제외 ${qt(['제외된 학급 수','숫자를 누르면 사유와 「포함」 버튼','포함하면 바로 통계에 반영'],'r')}</th><th>올린 날</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>
    ${ds.slice().sort((a,b)=>b.year-a.year||String(a.name).localeCompare(String(b.name),'ko')).map((d,i,L)=>{ const xo=stOut(d), head=i===0||L[i-1].year!==d.year, yL=L.filter(x=>x.year===d.year);
      return `${head?`<tr class="st-yh"><td><input type="checkbox" class="st-selyr" data-y="${d.year}" ${yL.every(x=>(S.ui.stSel||{})[x.id])?'checked':''} aria-label="${d.year}년 모두 선택"></td><td colspan="8"><b>${d.year}년</b> <span class="small muted">파일 ${yL.length}개 · ${stFmt(yL.reduce((a,x)=>a+stIn(x).length,0))}학급</span> <button class="lnk small" data-act="st-gotoy" data-v="${d.year}">통계 보기 →</button></td></tr>`:''}<tr><td><input type="checkbox" class="st-sel" data-id="${esc(d.id)}" ${(S.ui.stSel||{})[d.id]?'checked':''} aria-label="선택"></td><td class="small">${esc(d.name)}</td><td>${d.year}</td><td><select class="st-dper" data-id="${esc(d.id)}"><option value="">-</option>${ST_PER.map(x=>`<option ${stDsPer(d)===x?'selected':''}>${x}</option>`).join('')}</select></td><td class="small">${esc([...new Set(stIn(d).map(r=>orgShort(r.org)||r.org))].join(', '))}</td><td class="num">${stIn(d).length}</td><td class="num">${xo.length?`<button class="lnk" data-act="st-dcx" data-id="${esc(d.id)}">${xo.length} ${ico('chev',(S.ui.stDcx===d.id)?'up':'')}</button>`:'0'}</td><td class="small muted">${esc(d.at||'')}</td><td><button class="btn sm" data-act="st-del" data-id="${esc(d.id)}">삭제</button></td></tr>${S.ui.stDcx===d.id&&xo.length?`<tr>${stCxList(xo,'st-din',d.id)}</tr>`:''}`; }).join('')}
    </tbody></table></div>${stBulkBar()}`:'<div class="small muted">저장된 자료가 없습니다.</div>'}
   ${stSizeSection()}
   ${stWfSection()}
   ${stMcSection()}
  </div>`;
}
function stWfSection(){
  const u=S.ui, W=(S.kpi||{}).welfare||{}, all=stAll(), ys=stYearList(all), y=+(u.stWy||u.stYear||ys[0]||new Date().getFullYear());
  const list=W[y]||[], inY=new Set(all.filter(r=>r.year===y).map(r=>schKey(r.school))), hit=list.filter(n=>inY.has(schKey(n))), miss=list.filter(n=>!inY.has(schKey(n)));
  const prevY=Object.keys(W).map(Number).filter(v=>v<y&&(W[v]||[]).length).sort((a,b)=>b-a)[0];
  return `<div class="st-mcs stack" style="gap:8px"><div class="row" style="gap:6px;align-items:center"><h3 style="margin:0;font-size:15px">교육복지우선지원대상학교</h3>${qt(['연도마다 대상 학교 명단 입력','한 줄에 한 학교(쉼표로 이어 써도 됨)','엑셀로 올리면 「학교명」 열(없으면 첫 열)을 읽음','통계 화면에 대상·비대상 표가 생김','「작년 명단 불러오기」로 이전 연도 명단 복사'])}</div>
   <div class="row" style="gap:6px"><span class="small muted">연도</span>${[...new Set([...ys,y])].sort((a,b)=>b-a).map(v=>`<button class="fchip ${v===y?'on':''}" data-act="st-wy" data-v="${v}">${v}${(W[v]||[]).length?` · ${W[v].length}`:''}</button>`).join('')}</div>
   <textarea id="st-wf" rows="5" style="width:100%" placeholder="예) 천안백석초등학교&#10;아산배방초등학교">${esc(list.join('\n'))}</textarea>
   <div class="row" style="gap:6px"><button class="btn pri sm" data-act="st-wfsave" data-v="${y}">${y}년 명단 저장</button><label class="btn sm" style="cursor:pointer">엑셀에서 불러오기<input type="file" id="st-wffile" accept=".xlsx,.xls,.csv" hidden></label>${prevY?`<button class="btn sm" data-act="st-wfprev" data-v="${prevY}">${prevY}년 명단 불러오기</button>`:''}
    ${list.length?`<span class="small">저장된 ${list.length}곳 · 이 연도 자료와 맞은 학교 <b>${hit.length}</b>곳${miss.length?` · <span class="lv-warn">자료에 없는 ${miss.length}곳</span>`:''}</span>`:''}</div>
   ${miss.length?`<div class="small muted">자료에 없는 학교: ${esc(miss.slice(0,40).join(', '))}${miss.length>40?' 외':''} <span>(이름이 다르면 고쳐 주세요. 그 해 운영하지 않은 학교일 수도 있습니다.)</span></div>`:''}
  </div>`;
}
function stSizeSection(){
  const u=S.ui, all=stAll(), m={};
  all.forEach(r=>{ const k=schKey(r.school), z=stSizeOf(r); const x=m[k]=m[k]||{k,school:r.school,region:r.region||'',z,files:new Set(),years:new Set()}; if(r.welfare) x.wf=true; if(stSizeCat(r.sizeRaw)) x.files.add(stSizeCat(r.sizeRaw)); x.years.add(r.year); });
  const L=Object.values(m).map(x=>({...x,bad:x.z.how!=='직접 지정'&&(!x.z.cat||(x.z.byAddr&&[...x.files].some(f=>f!==x.z.byAddr&&f!=='도서벽지'))||x.files.size>1)})).sort((a,b)=>(b.bad-a.bad)||a.school.localeCompare(b.school,'ko'));
  const cnt=ST_SIZES.map(c=>[c,L.filter(x=>x.z.cat===c).length]), none=L.filter(x=>!x.z.cat).length, noAddr=L.filter(x=>!x.z.addr), bad=L.filter(x=>x.bad).length;
  const F=u.stSzF||(u.stSzAll?'all':'bad'), show=F==='all'?L:F==='none'?L.filter(x=>!x.z.cat):ST_SIZES.includes(F)?L.filter(x=>x.z.cat===F):L.filter(x=>x.bad), fix=(S.kpi||{}).sizeFix||{};
  if(!L.length) return '';
  return `<div class="st-mcs stack" id="st-szsec" style="gap:8px"><div class="row" style="gap:6px;align-items:center"><h3 style="margin:0;font-size:15px">지역규모 판정</h3>${qt(['구분: 도서벽지 / 읍지역 / 면지역 / 중소도시(동 이상)','「주소 찾기」로 안 나오면 검색한 주소를 칸에 붙여 넣기','① 직접 지정 ② 파일의 「도서벽지」 ③ 학교 주소의 읍·면 ④ 파일 기재값','주소: 파일 「학교주소」 → 시스템 학교 주소 → 「주소 찾기」','도서벽지는 주소로 알 수 없음: 법령·교육청 지정 학교를 직접 지정','「확인 필요」: 판정 불가, 또는 파일 기재값과 주소 판정이 다름'])}</div>
   <div class="small">${cnt.map(([c,n])=>`${c} <b>${n}</b>`).join(' · ')}${none?` · <span class="lv-warn">판정 불가 ${none}</span>`:''} <span class="muted">(학교 ${L.length}곳)</span></div>
   <div class="row" style="gap:6px">${noAddr.length?`<button class="btn sm" data-act="st-geo" ${stOnGas()?'':'disabled title="실제 웹앱에서만 동작"'}>주소 찾기 (주소 없는 학교 ${noAddr.length}곳)</button>`:''}
    </div>
   <div class="row" style="gap:4px;flex-wrap:wrap"><span class="small muted">보기</span>${[['bad',`확인 필요 ${bad}`],['none',`판정 불가 ${none}`],...ST_SIZES.map(c=>[c,`${c} ${L.filter(x=>x.z.cat===c).length}`]),['all',`전체 ${L.length}`]].map(([k,l])=>`<button class="fchip ${F===k?'on':''}" data-act="st-szf" data-v="${k}">${l}</button>`).join('')}</div>
   ${F==='none'&&none?``:''}
   ${show.length?`<div class="tw" style="max-height:340px;overflow:auto"><table class="st-t"><thead><tr><th>학교</th><th>주소 (출처)</th><th>파일 기재</th><th>판정</th><th>직접 지정</th></tr></thead><tbody>
    ${show.slice(0,400).map(x=>`<tr class="${x.bad?'st-bad':''}"><td>${esc(x.school)}${x.wf?' <span class="chip sm st-wftag">교육복지</span>':''}<div class="small muted">${esc([x.region,[...x.years].sort().join('·')+'년'].filter(Boolean).join(' · '))}</div></td><td class="small">${x.z.addr?`${esc(x.z.addr)} <span class="muted">(${esc(x.z.asrc)})</span>`:`<span class="muted">주소 없음</span>${((S.stats||{}).geoRej||{})[x.k]?`<div class="lv-warn">구글 결과: ${esc(S.stats.geoRej[x.k])} — 읍·면을 알 수 없음</div>`:''}`}
     <div><input class="st-addrin" data-k="${esc(x.k)}" value="${esc(((S.kpi||{}).addrFix||{})[x.k]||'')}" placeholder="주소 직접 붙여 넣기" style="width:100%;margin-top:3px;font-size:12px"></div></td><td class="small">${esc([...x.files].join(', ')||'-')}</td><td><b>${esc(x.z.cat||'판정 불가')}</b><div class="small muted">${esc(x.z.how)}</div></td>
     <td><select class="st-szfix" data-k="${esc(x.k)}"><option value="">자동</option>${ST_SIZES.map(c=>`<option ${fix[x.k]===c?'selected':''}>${c}</option>`).join('')}</select></td></tr>`).join('')}
   </tbody></table></div>`:''}
  </div>`;
}
/* 연도 × 시기 칸: 어떤 자료가 올라갔는지 한눈에, 칸마다 바로 올리기 */
function stSlotGrid(){
  const ds=stDsList(), ys=[...new Set([...ds.map(d=>d.year),new Date().getFullYear()])].sort((a,b)=>b-a);
  const cell=(y,pr)=>{ const L=ds.filter(d=>d.year===y&&stDsPer(d)===pr), n=L.reduce((a,d)=>a+stIn(d).length,0);
    return `<td class="st-slot ${L.length?'on':''}">${L.length?`<b>${stFmt(n)}</b><span class="small">학급</span><div class="small muted" title="${esc(L.map(d=>d.name).join('\n'))}">${L.length>1?`파일 ${L.length}개`:esc(L[0].name.replace(/\.xlsx?$/i,'').slice(0,18))}</div>`:'<span class="small muted">없음</span>'}
     <label class="lnk small" style="cursor:pointer">${L.length?'바꾸기':'업로드'}<input type="file" class="st-slotf" data-y="${y}" data-p="${pr}" accept=".xlsx,.xls" hidden></label></td>`; };
  const unk=ds.filter(d=>!stDsPer(d));
  return `<div class="stack" style="gap:6px"><div class="row" style="gap:6px;align-items:center"><b class="small">연도 · 시기별 자료</b>${qt(['연도마다 1학기·여름방학·2학기·겨울방학·학교밖 5개','칸의 「업로드」= 그 연도·시기로 바로 올림','「바꾸기」= 기존 자료를 새 파일로 교체','숫자 = 제외를 뺀 학급 수'])}<label class="lnk small" style="cursor:pointer">+ 다른 연도<input type="number" id="st-addy" min="2000" max="2100" placeholder="연도" style="width:80px;margin-left:4px"></label></div>
   <div class="tw"><table class="st-t st-slots"><thead><tr><th>연도</th>${ST_PER.map(x=>`<th>${x}</th>`).join('')}<th class="num">합계</th></tr></thead><tbody>
   ${[...new Set([...ys,...(S.ui.stExtraY||[])])].sort((a,b)=>b-a).map(y=>`<tr><td><b>${y}</b></td>${ST_PER.map(pr=>cell(y,pr)).join('')}<td class="num"><b>${stFmt(ds.filter(d=>d.year===y).reduce((a,d)=>a+stIn(d).length,0))}</b></td></tr>`).join('')}
   </tbody></table></div>${unk.length?`<div class="small lv-warn">시기가 정해지지 않은 자료 ${unk.length}개 — 아래 목록의 「시기」에서 골라 주세요.</div>`:''}</div>`;
}
function stBulkBar(kind){
  kind=kind||'ds'; const all=((S.stats||{}).ds||[]).filter(d=>d.id!=='live'&&(kind==='mc'?stIsMc(d):!stIsMc(d))), sel=all.filter(d=>(S.ui.stSel||{})[d.id]), ask=S.ui.stBulk===kind+':sel'?'sel':S.ui.stBulk===kind+':all'?'all':'', lab=kind==='mc'?'다문화 확인 자료':'운영현황 자료';
  return `<div class="row" style="gap:6px">
   <button class="btn sm ${ask==='sel'?'danger':''}" data-act="st-bulk" data-m="sel" data-g="${kind}" ${sel.length?'':'disabled'}>${ask==='sel'?`선택한 ${sel.length}개 삭제 확인`:`선택 삭제 (${sel.length})`}</button>
   <button class="btn sm ${ask==='all'?'danger':''}" data-act="st-bulk" data-m="all" data-g="${kind}">${ask==='all'?`${lab} ${all.length}개 모두 삭제 확인`:`${lab} 전체 삭제`}</button>
   ${ask?'<span class="small lv-warn">한 번 더 누르면 삭제됩니다. 되돌릴 수 없습니다(엑셀을 다시 올리면 복구).</span>':qt([`이 표의 ${lab}만 삭제`,kind==='mc'?'운영현황 자료는 지워지지 않음':'다문화 확인 자료는 지워지지 않음','두 번 눌러 실행'])}</div>`;
}
/* 다문화 확인 자료 줄 목록: 체크한 줄만 지우기 (key = 'p' 미리보기 / 묶음ID) */
function stMcRows(rows,key){
  const sel=(S.ui.stMcSel||{})[key]||{}, n=Object.values(sel).filter(Boolean).length;
  return `<div class="st-cx small"><div class="tw" style="max-height:300px;overflow:auto"><table class="st-t"><thead><tr><th style="width:28px"><input type="checkbox" class="st-mrall" data-k="${esc(key)}" ${rows.length&&rows.every((_,j)=>sel[j])?'checked':''} aria-label="모두 선택"></th><th>학교</th><th>프로그램 · 학년 · 교실</th><th class="num">인원</th></tr></thead><tbody>${rows.map((m,j)=>`<tr><td><input type="checkbox" class="st-mr" data-k="${esc(key)}" data-j="${j}" ${sel[j]?'checked':''} aria-label="선택"></td><td>${esc(m.school)}</td><td class="muted">${esc([m.prog,m.grade,m.room,m.org].filter(Boolean).join(' · ')||'-')}${key==='p'&&S.ui.stMcPend&&S.ui.stMcPend.files.length>1?` <span class="small">· ${esc((S.ui.stMcPend.files[m._f]||{}).file||'')}</span>`:''}</td><td class="num">${stFmt(m.n)}</td></tr>`).join('')}</tbody></table></div>
   <div class="row" style="margin-top:6px"><button class="btn sm ${S.ui.stMcAsk===key?'danger':''}" data-act="st-mrdel" data-k="${esc(key)}" ${n?'':'disabled'}>${S.ui.stMcAsk===key?`선택한 ${n}줄 삭제 확인`:`선택한 줄 삭제 (${n})`}</button><span class="muted">${S.ui.stMcAsk===key?'한 번 더 누르면 삭제됩니다.':'잘못 들어간 학교·중복 줄만 선택 삭제'}</span></div></div>`;
}
function stMcSection(){
  const u=S.ui, P=u.stMcPend, mds=((S.stats||{}).ds||[]).filter(stIsMc), all=stAll();
  let prev='';
  if(P){ if(P.replace==null) P.replace=true;
    const ys=[...new Set(P.files.map(f=>f.year))].sort(), ext=ys.map(y=>({year:y,replace:P.replace,rows:P.rows.filter(r=>P.files[r._f].year===y)}));
    const rep=stMcApply(all.map(r=>({...r})),ext); stAll();
    const same=mds.filter(d=>ys.includes(d.year)).length, tot=ys.reduce((a,y)=>{ const x=rep[y]||{n:0,applied:0,unmatched:[]}; a.n+=x.n; a.ap+=x.applied; a.um.push(...x.unmatched); return a; },{n:0,ap:0,um:[]});
    prev=`<div class="stack st-mcp" style="gap:6px">
     <div class="tw"><table class="st-t"><thead><tr><th>파일</th><th>형식</th><th>연도</th><th class="num">줄</th><th class="num">다문화</th></tr></thead><tbody>${P.files.map((f,fi)=>{ const L=P.rows.filter(r=>r._f===fi); return `<tr><td class="small">${esc(f.file)}<div class="muted">${esc(f.sheet)}</div></td><td class="small">${f.fmt==='list'?'학생 명단':'인원 집계'}</td><td><input type="number" class="st-myin" data-f="${fi}" value="${f.year}" style="width:84px"></td><td class="num">${L.length}</td><td class="num">${stFmt(L.reduce((a,m)=>a+(+m.n||0),0))}</td></tr>`; }).join('')}</tbody></table></div>
     <div class="small">다문화 <b>${stFmt(tot.n)}명</b> 중 <b>${stFmt(tot.ap)}명</b> 학급에 반영${tot.um.length?` · <span class="lv-warn">학급을 못 찾은 ${tot.um.length}건 ${stFmt(tot.um.reduce((a,m)=>a+m.n,0))}명</span>`:''}${ys.filter(y=>!all.some(r=>r.year===y)).map(y=>` · <span class="lv-warn">${y}년 학급 자료가 없음</span>`).join('')}</div>
     ${tot.um.length?`<div class="st-cx small">${tot.um.slice(0,30).map(m=>`<div>${esc(m.school)}${m.prog?` · ${esc(m.prog)}`:''} ${m.n}명 — 이 연도 학급 자료에 같은 학교 없음 <span class="muted">(${esc(P.files[m._f]?P.files[m._f].file:'')})</span></div>`).join('')}${tot.um.length>30?`<div class="muted">외 ${tot.um.length-30}건</div>`:''}</div>`:''}
     ${same?`<label class="row small" style="gap:6px;align-items:center"><input type="checkbox" id="stmcrep" ${P.replace?'checked':''}> ${ys.join('·')}년 기존 확인 자료 ${same}개를 이번에 올린 파일로 바꾸기 ${qt(['체크: 그 연도 기존 확인 자료 삭제 후 이번 파일만 반영','해제: 기존 자료에 더함','같은 학교가 여러 파일에 있으면 모두 더해짐'])}</label>`:''}
     <div><button class="lnk small" data-act="st-mrx" data-k="p">${u.stMrx==='p'?ico('chev','up')+' 줄 목록 닫기':`${ico('chev')} 줄 목록 보기 · 선택 삭제 (${P.rows.length}줄)`}</button></div>
     ${u.stMrx==='p'?stMcRows(P.rows,'p'):''}
     <div class="row"><button class="btn pri sm" data-act="st-mcadd">다문화 확인 자료로 저장 (${P.files.length}개 파일)</button><button class="btn sm" data-act="st-mcclear">취소</button></div></div>`; }
  const Y=+u.stYear, R=(S.ui._mcRep||{})[Y], cmp=u.stMcCmp&&R?Object.values(R.bySch).filter(b=>b.edu||b.list).sort((a,b)=>Math.abs(b.edu-b.list)-Math.abs(a.edu-a.list)||a.school.localeCompare(b.school,'ko')):null;
  return `<div class="st-mcs stack" style="gap:8px"><div class="row" style="gap:6px;align-items:center"><h3 style="margin:0;font-size:15px">다문화 학생 확인 자료 (교육청)</h3>${qt(['도교육청 공인 확인 엑셀 업로드','여러 파일을 한 번에 선택 가능(파일마다 따로 저장)','「학교명」 + 다문화 인원 열 (또는 학생 명단)','프로그램·학년·교실·기관 열이 있으면 학급까지 맞춤','학교에 학급이 여러 개면 학생 수 비율로 나눔','반영되면 다문화 참여율이 확인 값으로 바뀜'])}</div>
   <div class="row"><label class="btn sm" style="cursor:pointer">확인 엑셀 업로드 (여러 개 가능)<input type="file" id="stmc" accept=".xlsx,.xls" multiple hidden></label>${R?`<button class="btn sm" data-act="st-mccmp">${u.stMcCmp?'대조표 닫기':`${Y}년 운영현황과 대조`}</button>`:''}</div>
   ${prev}
   ${mds.length?`<div class="tw"><table class="st-t"><thead><tr><th style="width:30px"><input type="checkbox" class="st-selall" data-g="mc" ${mds.every(d=>(S.ui.stSel||{})[d.id])?'checked':''} aria-label="모두 선택"></th><th>저장된 확인 자료</th><th>연도</th><th class="num">다문화</th><th class="num">내역 ${qt(['누르면 학교별 줄 목록','체크한 줄만 삭제 가능','파일 전체는 「파일 삭제」'],'r')}</th><th>올린 날</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>${mds.map(d=>`<tr><td><input type="checkbox" class="st-sel" data-id="${esc(d.id)}" ${(S.ui.stSel||{})[d.id]?'checked':''} aria-label="선택"></td><td class="small">${esc(d.name)}</td><td>${d.year}</td><td class="num">${stFmt(d.rows.reduce((a,m)=>a+(+m.n||0),0))}</td><td class="num"><button class="lnk" data-act="st-mrx" data-k="${esc(d.id)}">${d.rows.length}줄 ${ico('chev',(u.stMrx===d.id)?'up':'')}</button></td><td class="small muted">${esc(d.at||'')}</td><td><button class="btn sm" data-act="st-del" data-id="${esc(d.id)}">파일 삭제</button></td></tr>${u.stMrx===d.id?`<tr><td colspan="7">${stMcRows(d.rows,d.id)}</td></tr>`:''}`).join('')}</tbody></table></div>${stBulkBar('mc')}`:''}
   ${cmp?`<div class="tw" style="max-height:320px;overflow:auto"><table class="st-t"><thead><tr><th>학교 · ${Y}년</th><th class="num">학급</th><th class="num">운영현황 기재</th><th class="num">교육청 확인</th><th class="num">차이</th></tr></thead><tbody>${cmp.map(b=>`<tr><td>${esc(b.school)}</td><td class="num">${b.cls}</td><td class="num">${stFmt(b.list)}</td><td class="num"><b>${stFmt(b.edu)}</b></td><td class="num ${b.edu-b.list?'lv-warn':'muted'}">${b.edu-b.list>0?'+':''}${b.edu-b.list}</td></tr>`).join('')}</tbody></table></div>`:''}
  </div>`;
}

function stKpiPanel(years,orgs){
  const u=S.ui, y=+(u.stKy||u.stYear||new Date().getFullYear()), t=(S.kpi.targets||{})[y]||{}, ks=ST_M.map(m=>m[0]);
  const yl=[...new Set([...years,y,new Date().getFullYear(),new Date().getFullYear()+1])].sort((a,b)=>b-a);
  const inp=(scope,k,v)=>`<td><input type="number" min="0" class="st-kin" data-scope="${esc(scope)}" data-k="${k}" value="${v||''}" placeholder="-"></td>`;
  return `<div class="panel stack st-pn"><div class="row between"><div class="row" style="gap:6px;align-items:center"><h3>KPI 목표</h3>${qt(['연도별 목표 입력','「전체」 = 모든 기관 합계 목표','기관 줄은 비워 두어도 됨','저장하면 위 카드·표에 달성률 표시'])}</div><button class="btn sm" data-act="st-panel" data-v="">닫기</button></div>
   <div class="row"><span class="small muted">연도</span>${yl.map(v=>`<button class="fchip ${v===y?'on':''}" data-act="st-ky" data-v="${v}">${v}</button>`).join('')}</div>
   <div class="row st-mcb"><span class="small"><b>다문화 참여율 기준 인원</b> ${qt(['자율지표 분모','예: 2024년 기준 3,691명','바꾸면 모든 연도 참여율에 적용'])}</span><input type="number" id="st-mcbase" min="1" value="${stMcBase()}" style="width:110px"><span class="small muted">명</span><input id="st-mcbasel" value="${esc(stMcBaseL())}" style="width:140px" placeholder="2024년 기준"></div>
   <div class="tw"><table class="st-t st-kt"><thead><tr><th>구분</th>${ST_M.map(m=>`<th>${m[1]}</th>`).join('')}<th>다문화 참여율(%)</th></tr></thead><tbody>
    <tr><td><b>전체</b></td>${ks.map(k=>inp('',k,(t.all||{})[k])).join('')}${inp('','mcr',(t.all||{}).mcr)}</tr>
    ${orgs.map(o=>`<tr><td>${esc(o)}</td>${ks.map(k=>inp(o,k,((t.orgs||{})[o]||{})[k])).join('')}${inp(o,'mcr',((t.orgs||{})[o]||{}).mcr)}</tr>`).join('')}
   </tbody></table></div>
   <div class="row"><button class="btn pri sm" data-act="st-ksave" data-v="${y}">${y}년 목표 저장</button>${S.kpi.at?`<span class="small muted">마지막 저장 ${esc(S.kpi.at)}</span>`:''}</div></div>`;
}

function stRepPanel(sel,Y,O){
  const T=S.ui.stTpl;
  return `<div class="panel stack st-pn"><div class="row between"><div class="row" style="gap:6px;align-items:center"><h3>보고용 파일 · ${stYL(Y)}${O?` · ${esc(orgShort(O)||O)}`:' · 전체 기관'} (${sel.length}학급)</h3>${qt(['위에서 고른 연도·기관 자료로 만듦','기본 양식: 요약 + KPI + 통합 목록','다른 양식: 그 파일의 머리글 이름으로 열을 찾아 채움','맞추지 못한 열은 직접 선택, 고른 내용은 기억'])}</div><button class="btn sm" data-act="st-panel" data-v="">닫기</button></div>
   <div class="row"><button class="btn pri sm" data-act="st-xbase" ${sel.length?'':'disabled'}>기본 통합 양식 다운로드</button>
    <label class="btn sm" style="cursor:pointer">다른 양식 파일로 채우기…<input type="file" id="sttpl" accept=".xlsx" hidden></label><span class="small muted" id="stmsg"></span></div>
   ${T?`<div class="stack" style="gap:8px"><div class="small"><b>${esc(T.file)}</b> · 「${esc(T.sheet)}」 시트 ${T.hr}행 머리글 · ${T.start}행부터 채움</div>
    <div class="tw" style="max-height:340px;overflow:auto"><table class="st-t"><thead><tr><th>양식 열</th><th>채울 항목</th></tr></thead><tbody>
    ${T.cols.map((c,i)=>`<tr><td>${esc(c.h)}</td><td><select class="st-map" data-i="${i}"><option value="">(비워 둠)</option>${ST_F.map(([k,l])=>`<option value="${k}" ${c.f===k?'selected':''}>${l}</option>`).join('')}</select></td></tr>`).join('')}
    </tbody></table></div><div class="row"><button class="btn pri sm" data-act="st-xtpl" ${sel.length?'':'disabled'}>이 양식으로 다운로드 (${sel.length}학급)</button><button class="btn sm" data-act="st-tclear">양식 초기화</button></div></div>`:''}
  </div>`;
}

/* 다른 양식: 머리글 행 찾기 → 열 이름으로 항목 맞추기 */
async function stTplRead(buf,file){
  if(typeof ExcelJS==='undefined') throw new Error('엑셀 도구를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
  const wb=new ExcelJS.Workbook(); await wb.xlsx.load(buf); const ws=wb.worksheets[0];
  const syn={}; Object.entries(ST_SYN).forEach(([k,L])=>L.forEach(s=>syn[hKey(s)]=k));
  let best=0, hr=1;
  for(let r=1;r<=Math.min(15,ws.rowCount);r++){ let n=0; ws.getRow(r).eachCell(c=>{ if(syn[hKey(c.text)]) n++; }); if(n>best){ best=n; hr=r; } }
  if(!best) throw new Error('양식에서 학교명·프로그램명 같은 머리글을 찾지 못했습니다.');
  const mem=(S.kpi||{}).repMap||{}, cols=[]; ws.getRow(hr).eachCell((c,ci)=>{ const h=String(c.text||'').trim(); if(!h) return; const k=hKey(h); cols.push({c:ci,h,f:k in mem?mem[k]:(syn[k]||'')}); });
  let start=hr+1; const nx=ws.getRow(start); if(/예시/.test(String(nx.getCell(1).text||''))) start++;
  return {file,buf,sheet:ws.name,hr,start,cols};
}
function stVal(r,f,i){ if(f==='seq') return i+1; if(f==='welfare') return r.welfare?'대상':''; if(f==='year') return r.year; const v=r[f]; if(['start','end'].includes(f)&&v){ const [y,m,d]=String(v).split('-').map(Number); return new Date(Date.UTC(y,m-1,d)); } return v===''||v==null?null:v; }
async function stXTpl(sel,Y,O){
  const msg=document.getElementById('stmsg'), T=S.ui.stTpl; if(!T) return;
  const wb=new ExcelJS.Workbook(); await wb.xlsx.load(T.buf); const ws=wb.getWorksheet(T.sheet), base=ws.getRow(T.start);
  const L=stSort(sel);
  L.forEach((r,i)=>{ const R=ws.getRow(T.start+i); T.cols.forEach(c=>{ if(!c.f) return; const cell=R.getCell(c.c); if(i>0&&base.getCell(c.c).style) cell.style={...base.getCell(c.c).style}; const v=stVal(r,c.f,i); cell.value=v; if(v instanceof Date&&!/[yd]/i.test(cell.numFmt||'')) cell.numFmt='yyyy-mm-dd'; }); R.commit&&R.commit(); });
  const out=await wb.xlsx.writeBuffer(); await saveBinaryBuf(out,`${stYF(Y)} ${O?orgShort(O)||O:'전체'} ${T.file.replace(/\.xlsx$/i,'')}.xlsx`,msg);
}
const stSort=L=>L.slice().sort((a,b)=>(ORGS.indexOf(a.org)+1||99)-(ORGS.indexOf(b.org)+1||99)||String(a.org).localeCompare(String(b.org),'ko')||String(a.school).localeCompare(String(b.school),'ko')||String(a.start).localeCompare(String(b.start)));
async function stXBase(sel,Y,O){
  const msg=document.getElementById('stmsg'); if(typeof ExcelJS==='undefined'){ msg.textContent='엑셀 도구를 불러오지 못했습니다.'; return; }
  const wb=new ExcelJS.Workbook(), HEAD={font:{bold:true,color:{argb:'FFFFFFFF'}},fill:{type:'pattern',pattern:'solid',fgColor:{argb:'FF8E1B26'}},alignment:{vertical:'middle',horizontal:'center',wrapText:true}};
  const thin={style:'thin',color:{argb:'FFD0D0D0'}}, bd={top:thin,left:thin,bottom:thin,right:thin};
  const sheet=(name,head,rows,widths)=>{ const ws=wb.addWorksheet(name,{views:[{state:'frozen',ySplit:1}]}); ws.addRow(head).eachCell(c=>{ Object.assign(c,{style:{...HEAD,border:bd}}); }); rows.forEach(r=>ws.addRow(r).eachCell({includeEmpty:true},c=>{ c.border=bd; if(c.value instanceof Date) c.numFmt='yyyy-mm-dd'; })); widths.forEach((w,i)=>ws.getColumn(i+1).width=w); ws.getRow(1).height=30; return ws; };
  const orgs=[...new Set(sel.map(r=>r.org))], pct=(v,t)=>t>0?Math.round(v/t*1000)/1000:null;
  const sumRows=[...orgs.map(o=>[o,stSum(sel.filter(r=>r.org===o)),stTarget(Y,o)]),...(orgs.length>1?[['합계',stSum(sel),stTarget(Y)]]:[])];
  const ws1=sheet('요약',['운영기관','학급 수','학생 수','차시 수','학교 수','학급 목표','학급 달성률','학생 목표','학생 달성률','차시 목표','차시 달성률','학교 목표','학교 달성률',`다문화 학생(${stHasMc(Y)?'교육청 확인 + 학교밖 다문화 학급':'학교밖 다문화 학급만'})`,`다문화 참여율(기준 ${stMcBase()}명)`,'참여율 목표(%)','학급 비중','차시 비중'],
    (TT=>sumRows.map(([o,s,t])=>{ const L=o==='합계'?sel:sel.filter(r=>r.org===o), mn=stMcN(L,Y); return [o,s.cls,s.stu,s.ses,s.sch,+t.cls||null,pct(s.cls,+t.cls),+t.stu||null,pct(s.stu,+t.stu),+t.ses||null,pct(s.ses,+t.ses),+t.sch||null,pct(s.sch,+t.sch),mn,mn/stMcBase(),+t.mcr||null,pct(s.cls,TT.cls),pct(s.ses,TT.ses)]; }))(stSum(sel)),[18,9,9,9,9,9,10,9,10,9,10,9,10,14,14,11,9,9]);
  ws1.eachRow((row,ri)=>{ if(ri>1) [7,9,11,13,15,17,18].forEach(c=>row.getCell(c).numFmt='0.0%'); if(ri>1&&row.getCell(1).value==='합계') row.font={bold:true}; });
  ws1.insertRow(1,[`${stYL(Y)} 운영 통계 · ${O||'전체 기관'} · ${new Date().toLocaleDateString('ko-KR')} 기준`]); ws1.getRow(1).font={bold:true,size:13}; ws1.views=[{state:'frozen',ySplit:2}];
  const brk=key=>{ const m={}; sel.forEach(r=>{ const k=r[key]||'(빈 칸)'; (m[k]=m[k]||[]).push(r); }); return Object.entries(m).map(([k,v])=>[k,...Object.values(stSum(v))]).sort((a,b)=>b[1]-a[1]); };
  if(Array.isArray(Y)&&Y.length>1) sheet('연도별',['연도','학급 수','학생 수','차시 수','학교 수'],Y.map(y=>[y,...Object.values(stSum(sel.filter(r=>r.year===y)))]),[10,10,10,10,10]);
  sheet('시기별',['시기','학급 수','학생 수','차시 수','학교 수'],ST_PER.map(x=>[x,...Object.values(stSum(sel.filter(r=>r.period===x)))]),[14,10,10,10,10]);
  sheet('분야별',['분야','학급 수','학생 수','차시 수','학교 수'],brk('field'),[20,10,10,10,10]);
  if(sel.some(r=>r.biz&&r.biz!=='anchor')) sheet('사업별',['사업','학급 수','학생 수','차시 수','학교 수'],brk('bizName'),[24,10,10,10,10]);
  sheet('지역규모별',['지역규모','학급 수','학생 수','차시 수','학교 수'],brk('size'),[20,10,10,10,10]);
  if(sel.some(r=>r.welfare)) sheet('교육복지',['구분','학급 수','학생 수','차시 수','학교 수'],brk('wf'),[20,10,10,10,10]);
  const F=ST_F.filter(([k])=>k!=='seq');
  sheet('통합 목록',['순번',...F.map(f=>f[1])],stSort(sel).map((r,i)=>[i+1,...F.map(([k])=>stVal(r,k,i))]),[6,7,16,18,10,9,14,22,10,9,8,8,7,7,7,11,11,9,8,8,7,7,9]);
  const out=await wb.xlsx.writeBuffer(); await saveBinaryBuf(out,`${stYF(Y)} 운영 통계 ${O?orgShort(O)||O:'전체'}.xlsx`,msg);
}

/* 저장소: 체험판은 화면 상태에 함께 저장. 실제 웹앱은 App.html에서 서버 「통계자료」 탭으로 바꿔 씀 */
const stOnGas=()=>typeof google!=='undefined'&&google.script&&typeof run==='function'&&typeof ADMIN_KEY!=='undefined';
function statsLoad(){
  if(stOnGas()){ if(S.ui.stLoading) return; S.ui.stLoading=true; run('adminStatsLoad',ADMIN_KEY).then(d=>{ S.stats=d||{ds:[]}; S.ui.stLoaded=true; S.ui.stLoading=false; render(); }).catch(e=>{ S.ui.stLoading=false; S.ui.stLoaded=true; S.stats={ds:[],err:String(e&&e.message||e)}; render(); }); return; }
  S.stats=S.stats||{ds:[]}; S.ui.stLoaded=true; setTimeout(render,0);
}
function statsPut(d){ if(stOnGas()) return run('adminStatsPut',ADMIN_KEY,d).then(()=>render()); save(); return Promise.resolve(); }
function statsDel(id){ if(stOnGas()) return run('adminStatsDel',ADMIN_KEY,id).then(()=>render()); save(); return Promise.resolve(); }
function stCtx(){ const u=S.ui, all=stAll(), Y=stYearsSel(stYearList(all)), PS=u.stPers||[], inY=all.filter(r=>Y.includes(r.year)&&(!PS.length||PS.includes(r.period))), O=u.stOrg&&inY.some(r=>r.org===u.stOrg)?u.stOrg:''; return {Y,O,sel:O?inY.filter(r=>r.org===O):inY}; }

