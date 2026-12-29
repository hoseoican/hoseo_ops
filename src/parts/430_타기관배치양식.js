/* ===== 타기관 배치 요청 양식: 프로그램 골라 양식 받기 → 강사 채워 올리기 → 학급ID로 맞춰 가배치
 * 학급은 학급ID로만 찾음. 강사: 휴대폰 → 이름. 명단에 없으면 타기관 강사로 새로 등록
 * 반영은 가배치(배치 확정 단계에서 관리자가 확인 후 확정). 새로 등록한 강사는 이름 · 휴대폰으로 강사 페이지에 로그인(처음 비밀번호 설정) */
let BA_RS = [];
const BA_HEAD = ['학급ID','지역1','지역2','학교 · 기관','학급','프로그램','요일','시간','기간','주강사 이름','주강사 휴대폰','보조강사 이름','보조강사 휴대폰','비고'];
const baPool = () => (BA_RS||[]).filter(r=>r.status!=='cancel');
function baProgs(){ const m={}; baPool().forEach(r=>{ (m[r.prog]=m[r.prog]||{k:r.prog,name:(prog(r.prog)||{}).name||r.prog,n:0,un:0}).n++; if(!r.inst) m[r.prog].un++; }); return Object.values(m).sort((x,y)=>x.name.localeCompare(y.name,'ko')); }
function baDlPanel(){ const D=S.ui.baDl; if(!D) return ''; const P=baProgs(), sel=D.sel||{}, on=P.filter(p=>sel[p.k]), n=on.reduce((a,p)=>a+p.n,0);
  return `<div class="panel stack baw"><div class="row between"><b>타기관 배치 요청 양식 받기</b><button class="btn sm" data-act="badlx">닫기</button></div>
   <div class="row" style="gap:6px;align-items:center"><span class="small muted">요청할 프로그램</span><button class="btn sm" data-act="badlall">${on.length===P.length?'모두 해제':'모두 선택'}</button></div>
   <div class="row" style="gap:6px;flex-wrap:wrap">${P.map(p=>`<button class="chip ${sel[p.k]?'on':''}" data-act="badlp" data-k="${esc(p.k)}">${esc(p.name)} <span class="small muted">${p.n}학급${p.un&&p.un<p.n?` · 미배치 ${p.un}`:''}</span></button>`).join('')||'<span class="small muted">배치할 학급이 없습니다</span>'}</div>
   <div class="row" style="gap:6px"><button class="btn pri" data-act="baxls" ${n?'':'disabled'}>${on.length}개 프로그램 · ${n}학급 양식 받기</button></div></div>`; }
async function baXls(){ const sel=(S.ui.baDl||{}).sel||{}, L=baPool().filter(r=>sel[r.prog]); if(!L.length){ toast('프로그램을 골라 주세요'); return; }
  if(!window.ExcelJS||!ExcelJS.Workbook){ toast('엑셀 도구를 불러오는 중입니다. 잠시 후 다시 눌러 주세요.'); return; }
  const ph=id=>{ const t=id&&S.instructors.find(x=>x.id===id); return t?[t.name||'',t.phone||'']:['','']; }, md=d=>String(d||'').slice(5).replace('-','.');
  const pn=[...new Set(L.map(r=>(prog(r.prog)||{}).name||''))], org=myOrgS(), cont=[sendWho(),sendTel()].filter(Boolean).join(' ');
  const wb=new ExcelJS.Workbook(), ws=wb.addWorksheet('배치 요청',{properties:{defaultRowHeight:20}});
  ws.columns=[10,8,10,24,12,22,10,13,16,12,15,12,15,22].map(w=>({width:w}));
  const N=14, thin=c=>({style:'thin',color:{argb:c}}), box=c=>({top:thin(c),left:thin(c),bottom:thin(c),right:thin(c)}), fill=c=>({type:'pattern',pattern:'solid',fgColor:{argb:c}}), F='맑은 고딕';
  ws.mergeCells(1,1,1,N); const t=ws.getCell(1,1); t.value=bizWords(`${season().name} 강사 배치 요청 · ${org}`); t.font={name:F,size:15,bold:true,color:{argb:'FF791F1F'}}; t.alignment={vertical:'middle'}; ws.getRow(1).height=30;
  ws.mergeCells(2,1,2,N); const g=ws.getCell(2,1); g.value=`노란 칸에 강사 이름과 휴대폰만 적어 보내 주세요. 회색 칸(학급 정보)은 고칠 수 없습니다.  ·  ${pn[0]}${pn.length>1?` 외 ${pn.length-1}`:''} · ${L.length}학급  ·  ${askLine()}`; g.font={name:F,size:10,color:{argb:'FF5F5E5A'}}; g.alignment={vertical:'middle',wrapText:true}; ws.getRow(2).height=22;
  const band=[[1,9,'학급 정보','FFF1EFE8','FF444441'],[10,11,'주강사','FFFAC775','FF633806'],[12,13,'보조강사 (필요한 학급만)','FFFAEEDA','FF633806'],[14,14,'비고','FFF1EFE8','FF444441']];
  band.forEach(([c1,c2,l,bg,fg])=>{ if(c2>c1) ws.mergeCells(3,c1,3,c2); const c=ws.getCell(3,c1); c.value=l; c.font={name:F,size:10,bold:true,color:{argb:fg}}; c.fill=fill(bg); c.alignment={horizontal:'center',vertical:'middle'}; for(let k=c1;k<=c2;k++){ ws.getCell(3,k).border=box('FFB4B2A9'); ws.getCell(3,k).fill=fill(bg); } });
  ws.getRow(3).height=22;
  const H=ws.getRow(4); BA_HEAD.forEach((h,i)=>{ const c=H.getCell(i+1); c.value=h; c.font={name:F,size:10,bold:true,color:{argb:'FFFFFFFF'}}; c.fill=fill(i>=9&&i<=12?'FFA32D2D':'FF791F1F'); c.alignment={horizontal:'center',vertical:'middle'}; c.border=box('FF501313'); }); H.height=24;
  L.forEach((r,j)=>{ const p=prog(r.prog)||{}, m=ph(r.inst), a=ph(r.asst), row=ws.getRow(5+j), odd=j%2===1, rg=regionParts(r);
    [r.id,rg[1]?rg[0]:'',rg[1]||'',r.school||'',clsName(r)||'',p.name||'',daysTxt(r.days||[]),r.ts!=null?`${hm(r.ts)}~${hm(r.te)}`:'',[md(r.start),md(r.end)].filter(Boolean).join(' ~ '),m[0],m[1],a[0],a[1],''].forEach((v,i)=>{ const c=row.getCell(i+1); c.value=v; c.font={name:F,size:10,color:{argb:i===0?'FF888780':'FF2C2C2A'}}; if(i===0) c.font.size=9;
      const inp=i>=9&&i<=13; c.numFmt='@'; c.alignment={vertical:'middle',horizontal:[3,5,13].includes(i)?'left':'center',indent:[3,5,13].includes(i)?1:0,wrapText:i===13};
      c.border=box(inp&&i<13?'FFBA7517':'FFD3D1C7'); c.fill=fill(i===9||i===10?'FFFFF4D6':i===11||i===12?'FFFFFAEB':odd?'FFF7F6F2':'FFFFFFFF'); if(inp) c.protection={locked:false}; });
    row.height=22; });
  ws.views=[{state:'frozen',xSplit:5,ySplit:4,showGridLines:false}];
  ws.autoFilter={from:{row:4,column:1},to:{row:4+L.length,column:N}};
  ws.pageSetup={paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:'3:4',margins:{left:0.4,right:0.4,top:0.5,bottom:0.5,header:0.2,footer:0.2}};
  await ws.protect('',{selectLockedCells:true,selectUnlockedCells:true,autoFilter:true,sort:true,formatColumns:true,formatRows:true});
  const buf=await wb.xlsx.writeBuffer(), name=`${season().name} 강사 배치 요청_${pn[0]}${pn.length>1?` 외 ${pn.length-1}`:''} (${L.length}학급).xlsx`, blob=new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), msg={set textContent(v){ toast(v); }};
  if(typeof downloadBlob==='function') return downloadBlob(blob,name,msg);
  const dl=window.claude?await window.claude.use('downloads'):null; if(!dl){ msg.textContent='이 화면에서는 파일 저장을 쓸 수 없습니다.'; return; }
  try{ await dl.save({filename:bizWords(name),data:blob}); msg.textContent='저장했습니다.'; }catch(e){ msg.textContent=e&&e.code==='declined'?'저장을 취소했습니다.':'저장하지 못했습니다. 잠시 후 다시 눌러 주세요.'; } }
function baRead(buf,file){ const wb=XLSX.read(buf,{type:'array'}); let hit=null;
  wb.SheetNames.some(sn=>{ const aoa=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:false,defval:''}); for(let i=0;i<Math.min(10,aoa.length);i++){ const h=(aoa[i]||[]).map(v=>String(v).replace(/\s/g,'')); if(h.includes('학급ID')){ hit={aoa,hr:i,h}; return true; } } return false; });
  if(!hit) throw new Error('시스템에서 받은 「타기관 배치 요청 양식」이 아닙니다. 양식을 받아 강사만 채운 뒤 올려 주세요.');
  const key={'학급ID':'id','주강사이름':'mn','주강사휴대폰':'mp','보조강사이름':'an','보조강사휴대폰':'ap','비고':'note','학교·기관':'school','학급':'cls','프로그램':'prog'}, map=hit.h.map(h=>key[h]||'');
  const data=hit.aoa.slice(hit.hr+1).filter(r=>r.some(v=>String(v).trim()));
  return {file,head:hit.h,map,data,step:'match',vendor:'',mkNew:true,inclWarn:false,pick:{}}; }
const baCol = (B,role) => B.map.indexOf(role);
function baFindRows(B,row){ const c=baCol(B,'id'), id=c>=0?String(row[c]??'').trim():''; const r=id&&S.rows.find(x=>x.id===id&&x.status!=='cancel'); return r?[r]:[]; }
function baFindT(name,phone){ const ph=digits(phone), T=S.instructors.filter(t=>!t.deleted);
  if(/^01\d{8,9}$/.test(ph)){ const t=T.find(x=>phonesOf(x.phone).includes(ph)); if(t) return {t,how:normName(t.name)===normName(name)?'':'휴대폰 일치 · 이름 다름'}; }
  const byN=name?T.filter(x=>normName(x.name)===normName(name)):[]; if(byN.length===1) return {t:byN[0],how:ph?'이름 일치 · 휴대폰 다름':'이름으로 찾음'};
  return {t:null,how:byN.length>1?'같은 이름 여러 명':''}; }
function baBuild(B){ const v=(row,k)=>{ const c=baCol(B,k); return c>=0?String(row[c]??'').trim():''; };
  return B.data.map((row,i)=>{ const mn=v(row,'mn'), mp=v(row,'mp'), an=v(row,'an'), ap=v(row,'ap'); if(!mn&&!an) return null;
    const C=baFindRows(B,row), r=C[0]||null;
    const M=mn?baFindT(mn,mp):{t:null}, A=an?baFindT(an,ap):{t:null}, o={i,src:[v(row,'school'),v(row,'cls'),v(row,'prog')].filter(Boolean).join(' · '),mn,mp,an,ap,C,r,M,A,st:'ok',msg:''};
    if(!r){ o.st='nf'; o.msg='학급ID가 없거나 바뀜'; return o; }
    if(!canAssign(r)){ o.st='bad'; o.msg=gateReason(r)||'운영 확정 전 학급'; return o; }
    if(mn&&!M.t&&M.how){ o.st='warn'; o.msg=M.how; }
    if(M.t){ const cl=conflictsFor(M.t.id,r,false).filter(c=>c.hard&&c.x&&c.x.id!==r.id); if(cl.length){ o.st='warn'; o.msg=`${shortSch(cl[0].x.school)} ${clsName(cl[0].x)}과 시간 겹침`; } else if(M.how) { o.st=o.st==='ok'?'note':o.st; o.msg=o.msg||M.how; } }
    if(o.st==='ok'||o.st==='note'){ if(r.inst&&M.t&&r.inst!==M.t.id){ o.st='chg'; o.msg=`기존 ${instName(r.inst)} → 바꿈`; } else if(mn&&!M.t){ o.st='new'; o.msg='명단에 없음 · 새로 등록'; } }
    return o; }).filter(Boolean); }
const BA_ST = {ok:['배치','ok'],note:['배치','ok'],new:['새 강사 + 배치','p'],chg:['강사 바꿈','w'],warn:['확인 필요','w'],amb:['학급 고르기','w'],nf:['학급 없음','bad'],bad:['배치 불가','bad']};
const baGo = (o,B) => o.r&&!['nf','bad'].includes(o.st)&&(o.st!=='warn'||B.inclWarn)&&(o.M.t||(o.mn&&B.mkNew)||!o.mn);
function baPanel(){ const B=S.ui.ba; if(!B) return '';
  const L=baBuild(B), go=L.filter(o=>baGo(o,B)), cnt=k=>L.filter(o=>o.st===k).length, nNew=go.filter(o=>o.mn&&!o.M.t).length+go.filter(o=>o.an&&!o.A.t).length;
  return `<div class="panel stack baw"><div class="row between"><b>타기관 배치 양식 미리 보기 · ${esc(B.file)}</b><button class="btn sm" data-act="bax">닫기</button></div>
   <div class="small">${L.length}줄 · 반영 <b>${go.length}</b> · 새 강사 ${nNew}명 · <span class="${cnt('chg')?'lv-warn':'muted'}">강사 바꿈 ${cnt('chg')}</span> · <span class="${cnt('warn')+cnt('amb')?'lv-warn':'muted'}">확인 필요 ${cnt('warn')+cnt('amb')}</span> · <span class="${cnt('nf')+cnt('bad')?'lv-crit':'muted'}">학급 없음 · 불가 ${cnt('nf')+cnt('bad')}</span></div>
   <div class="tw" style="max-height:460px;overflow:auto"><table class="noenh"><thead><tr><th>학급</th><th>주강사</th><th>보조강사</th><th>결과</th></tr></thead><tbody>
   ${L.map(o=>{ const s=BA_ST[o.st]; return `<tr class="${baGo(o,B)?'':'muted'}"><td class="small">${o.r?`${esc(shortSch(o.r.school))} ${esc(clsName(o.r))} <span class="muted">· ${esc((prog(o.r.prog)||{}).name||'')}</span>`:esc(o.src||'-')}</td>
     <td>${esc(o.mn||'-')} ${o.mn?`<span class="small muted">${o.M.t?'명단 일치':'명단에 없음'}</span>`:''}</td><td>${esc(o.an||'-')} ${o.an?`<span class="small muted">${o.A.t?'명단 일치':'명단에 없음'}</span>`:''}</td>
     <td><span class="ivp ${s[1]}">${s[0]}</span>${o.msg?` <span class="small muted">${esc(o.msg)}</span>`:''}</td></tr>`; }).join('')}</tbody></table></div>
   <div class="row" style="gap:12px;flex-wrap:wrap;align-items:center"><label class="ivradio"><input type="checkbox" data-baopt="mkNew" ${B.mkNew?'checked':''}><span>명단에 없는 강사는 새로 등록 <span class="small muted">(유형 타기관 강사 · 배치 확정 뒤 강사 페이지 로그인 · 서류 제출)</span></span></label>
    <label class="f" style="flex-direction:row;align-items:center;gap:6px">기관명 <input data-baopt="vendor" value="${esc(B.vendor||'')}" placeholder="예: ○○에듀" style="width:140px"></label>
    <label class="ivradio"><input type="checkbox" data-baopt="inclWarn" ${B.inclWarn?'checked':''}><span>확인 필요(겹침 등) 줄도 반영</span></label></div>
   <div class="row" style="gap:6px"><button class="btn pri" data-act="baapply" ${go.length?'':'disabled'}>${go.length}학급 가배치</button><span class="small muted">반영하면 가배치로 들어갑니다. 「확정할 학급 보기」에서 확인한 뒤 배치 확정해 주세요.</span></div></div>`; }
function baApply(){ const B=S.ui.ba; if(!B) return; const L=baBuild(B).filter(o=>baGo(o,B)); if(B.mkNew&&L.some(o=>(o.mn&&!o.M.t)||(o.an&&!o.A.t))&&!String(B.vendor||'').trim()){ toast('새로 등록할 강사의 기관명을 적어 주세요'); return; }
  const made={}, mk=(nm,ph,r)=>{ const k=normName(nm)+'|'+digits(ph); if(made[k]) return made[k]; const t={id:'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:nm,phone:/^01\d{8,9}$/.test(digits(ph))?fmtPhone(digits(ph)):String(ph||''),email:'',region:'',fields:[],progs:[r.prog],kind:'타기관 강사',vendor:String(B.vendor||'').trim(),src:'타기관 배치 요청',joinedAt:now(),note:`${String(B.vendor||'').trim()} 배치 요청 양식으로 등록`}; S.instructors.push(t); made[k]=t; return t; };
  let n=0, nn=0;
  L.forEach(o=>{ const r=o.r; if(o.mn){ const t=o.M.t||mk(o.mn,o.mp,r); if(!o.M.t) nn++; const prev=r.inst; r.inst=t.id; if(r.asst===t.id) r.asst=''; if(prev&&prev!==t.id&&typeof reopenFinal==='function') reopenFinal(r); if(!(t.progs||[]).includes(r.prog)) t.progs=[...(t.progs||[]),r.prog]; }
    if(o.an){ const a=o.A.t||mk(o.an,o.ap,r); if(!o.A.t) nn++; if(a.id!==r.inst){ r.asst=a.id; r.asstPend=true; } }
    (r.thread=r.thread||[]).push({who:'운영기관',text:`타기관 배치 양식(${B.file})으로 가배치`,at:now()}); n++; });
  S.ui.ba=null; try{ save(); }catch(_){} toast(`${n}학급 가배치${nn?` · 타기관 강사 ${nn}명 새로 등록`:''} · 「확정할 학급 보기」에서 확인 후 배치 확정해 주세요`); }
function baAct(a,el){ const U=S.ui;
  switch(a){
    case 'bax': U.ba=null; return true;
    case 'baxls': baXls(); return true;
    case 'badl': U.baDl=U.baDl?null:{sel:Object.fromEntries(baProgs().map(p=>[p.k,true]))}; return true;
    case 'badlx': U.baDl=null; return true;
    case 'badlp': { const D=U.baDl||(U.baDl={sel:{}}), k=el.dataset.k; D.sel={...D.sel,[k]:!D.sel[k]}; return true; }
    case 'badlall': { const D=U.baDl||(U.baDl={sel:{}}), P=baProgs(), all=P.every(p=>D.sel[p.k]); D.sel=Object.fromEntries(P.map(p=>[p.k,!all])); return true; }
    case 'baapply': baApply(); return true;
  }
  return null; }
document.addEventListener('change',e=>{ const t=e.target, U=S&&S.ui; if(!t||!U||U.role!=='admin') return;
  if(t.id==='ba-file'){ const f=t.files[0]; t.value=''; if(!f) return; f.arrayBuffer().then(b=>{ try{ U.ba=baRead(b,f.name); }catch(err){ toast(err.message); } render(); }); return; }
  if(t.dataset.baopt&&U.ba){ U.ba[t.dataset.baopt]=t.type==='checkbox'?t.checked:t.value; if(t.type==='checkbox') render(); return; }
});
function viewKit(){ { const k=kitTabs().some(([x])=>x===S.ui.kitTab)?S.ui.kitTab:'kits'; locNote(k,(kitTabs().find(x=>x[0]===k)||[])[1]); }
  const D=kitDB(); if(!D.loaded){ kitLoad(); return `<div class="panel">프로그램 · 교구재 자료를 불러오는 중…</div>`; }
  kitAutoFix();
  const cur=kitTabs().some(([k])=>k===S.ui.kitTab)?S.ui.kitTab:'kits';
  return `<div class="stack">${kitCacheNote()}<div class="row" style="gap:6px;align-items:center"><h2>교구재</h2>${qt(['교구재 기준표: 프로그램별 품목 · 산정 기준 · 단가 · 반납 지정','구매 견적 · 규격서: 매칭 정보로 필요 수량 계산','사업(센터)별로 따로 저장, 시기와 상관없이 이어서 씀','프로그램 개발 현황은 「프로그램 개발」 탭'])}</div>
   ${D.err?`<div class="notice bad">자료를 불러오지 못했습니다: ${esc(D.err)} <button class="btn sm" data-act="kitreload">다시 불러오기</button></div>`:''}
   <nav class="settabs" role="tablist" aria-label="교구재 메뉴">${kitTabs().map(([k,l])=>`<button role="tab" aria-selected="${cur===k}" class="${cur===k?'on':''}" data-act="kittab" data-v="${k}">${l}</button>`).join('')}</nav>
   ${cur==='quote'?quotePanel():cur==='budget'?kitBudgetPanel():kitPanel()}</div>`; }
function progInSeason(lk){ return (S.programs||[]).find(p=>progLK(p.name)===lk||(p.aliases||[]).some(a=>progLK(a)===lk)); }
