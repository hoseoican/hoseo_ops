/* ===== 실무자용 운영시트 (방학집중형 등) ===== */
const OPS_SHEET_H=['연번','신청일자(허브기준)','메모','매칭\n확정','공문\n발송','기관명','이름','기관번호','개인번호','이메일','사업구분','센터','주관기관','분야','프로그램명','광역시도','시군구','학교명\n(허브기준)','학년','학급수','인원','차시','겨울\n방학','1학기','여름\n방학','유형','요일','시작일','종료일','비고','늘봄허브\n신청여부','시작\n시간','종료\n시간','차시당\n시간','소외계층','지역규모','강사구분','강사명','연락처','서약서','교구'];
const OPS_GROUPS=[[1,10,'신청자 정보'],[11,36,'실적 제출용'],[37,41,'강사 매칭'],[42,0,'수업 일자']];
const OPS_SUB=[[11,13,'공급기관정보'],[14,15,'프로그램정보'],[16,21,'신청학교정보'],[22,25,'운영차시'],[26,29,'프로그램 운영정보'],[30,30,'메모']];
const opsConfirmed = r => !!(r.sc&&r.sc.at)||['confirmed','proposed','fixed','recruit','final'].includes(r.status);
const opsBase = () => S.rows.filter(r=>mine(r)&&rowSeason(r)===curSK()&&rowBiz(r)===curBiz());
function opsRows(){ const all=exportList(opsBase()); return S.ui.opsAll?all:all.filter(opsConfirmed); }
function opsPerMin(r){ const n=r.perDay||1, d=r.te-r.ts; if(r.ts==null||!d) return ''; const x=(d-(n-1)*10)/n; return (n===1?Math.round(d/10)*10:x<45?40:x<55?50:60)+'분'; }
function opsVals(r,i){ const p=prog(r.prog)||{}, c=S.contacts[r.school]||{}, h=r.hub||{}, d=classDays(r), t=instOf(fi(r)||r.inst)||{}, sk=String(curSK()).slice(-1), ses=d.length?d.length*(r.perDay||1):(+r.total||0);
  const dt=s=>{ const m=String(s||'').match(/^(\d{4})-(\d\d)-(\d\d)\s+(\d\d):(\d\d)/); return m?`${m[1].slice(2)}.${m[2]}.${m[3]} / ${m[4]}:${m[5]}`:String(s||''); };
  const D=x=>{ if(!x) return ''; const [y,m,dd]=x.split('-').map(Number); return new Date(Date.UTC(y,m-1,dd)); }, T=v=>v==null?'':`${String(Math.floor(v/60)).padStart(2,'0')}:${String(v%60).padStart(2,'0')}`;
  const sido=String(h.sido||'').replace(/^충청남도$/,'충남').replace(/^충청북도$/,'충북').replace(/광역시$|특별시$|특별자치시$/,'').replace(/^경기도$/,'경기');
  const [aSd,aSg]=c.area?areaSido(c.area):['',''], sido2=aSd||sido, sgg=c.area?(aSg||(aSd?(/대전/.test(h.sido||'')===(aSd==='대전')?h.sigungu||'':''):c.area)):(h.sigungu||'');
  const semS=semOf(season())?semStart(curSK()):'', nSem=semS&&d.length?d.filter(x=>String(x)>=semS).length*(r.perDay||1):0, nVac=ses-nSem;
  const size=h.island?'도서벽지':regionSize(S.addr[r.school]||r.addr||'');
  const v=[i+1,dt(h.appAt),r.memo||'',opsConfirmed(r),false,r.school,c.name||'',c.phone||'',c.mobile||'',c.email||'','방학집중',h.center||'한국과학창의재단',h.org||'호서대학교 산학협력단',p.field||'',p.name||'',sido2,sgg,r.srcSchool||r.school,
    (()=>{ const g=rowGrade(r)||'', m=g.match(/([1-6])~([1-6])/); return m?Array.from({length:+m[2]-+m[1]+1},(_,k)=>+m[1]+k).join(', '):(g.match(/\d/g)||[]).join(', ')||g; })(),1,(r.sc&&r.sc.count!==''&&r.sc.count!=null)?Number(r.sc.count)||r.expected:r.expected,ses,sk==='w'?nVac:'',sk==='1'?ses:(sk==='w'&&nSem?nSem:''),sk==='s'?nVac:'',h.type||'',r.days.slice().sort((a,b)=>((a+6)%7)-((b+6)%7)).map(x=>DOWS[x]).join(', '),D(r.start),D(r.end),[r.note||'',sk==='s'&&nSem?`2학기 ${nSem}차시`:'',r.sc&&r.sc.spYn==='yes'?`특수학생 ${+r.sc.sp||''}${+r.sc.sp?'명':'있음'}`:''].filter(Boolean).join(' / '),'O',T(r.ts),T(r.te),opsPerMin(r),
    (r.sc&&Number(r.sc.low))?Number(r.sc.low):'해당없음',size||'',t.kind||'',t.name||'',t.phone||'',false,false];
  return v.concat(d.map(D)); }
function opsSheetPanel(){ const all=exportList(opsBase()), L=opsRows(), wait=all.filter(r=>!opsConfirmed(r)).length;
  return `<div class="panel stack"><div class="small muted">실무자용 운영시트 · 한 학급 한 행 ${qt(['신청자 정보(기관·담당자) · 실적 제출용(프로그램·학교·차시·일정) · 강사 매칭 · 수업 일자','기본은 학교 확인(제출)을 마친 학급만','운영 취소 학급은 빠짐, 연번은 1부터','다른 양식 파일을 고르면 「연번」 머리글 줄을 찾아 같은 이름 칸에 채움'])}</div>
   <div class="row" style="gap:8px;flex-wrap:wrap"><span class="chip">${L.length}학급</span>${wait?`<span class="iss lv-warn">학교 확인 전 ${wait}학급</span>`:''}<label class="row small"><input type="checkbox" id="opsall" ${S.ui.opsAll?'checked':''}> 학교 확인 전 학급도 포함</label></div>
   <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" data-act="opsx" ${L.length?'':'disabled'}>실무자용 운영시트 다운로드 (${L.length}학급)</button><label class="btn" for="opstpl">다른 양식 파일로 채우기…</label><input id="opstpl" type="file" accept=".xlsx" hidden><span class="muted small" id="opsmsg"></span></div></div>`; }
async function opsSheetExport(file){ const msg=document.getElementById('opsmsg')||{set textContent(v){ toast(v); }};
  if(typeof ExcelJS==='undefined'){ msg.textContent='엑셀 도구를 불러오지 못했습니다. 잠시 후 다시 눌러 주세요.'; return; }
  const L=opsRows(); if(!L.length){ msg.textContent='내보낼 학급이 없습니다.'; return; }
  const V=L.map(opsVals), maxD=Math.max(10,...L.map(r=>classDays(r).length)), H=OPS_SHEET_H.concat(Array.from({length:maxD},(_,i)=>`수업일 ${i+1}`));
  const tot={stu:V.reduce((a,v)=>a+(+v[20]||0),0),ses:V.reduce((a,v)=>a+(+v[21]||0),0),cls:L.length,org:new Set(L.map(r=>r.school)).size};
  const wb=new ExcelJS.Workbook(); let ws, hr, colOf;
  if(file){ await wb.xlsx.load(await file.arrayBuffer()); ws=wb.worksheets[0]; hr=0;
    for(let i=1;i<=Math.min(15,ws.rowCount);i++){ const vals=(ws.getRow(i).values||[]).map(x=>hKey(x&&x.richText?x.richText.map(t=>t.text).join(''):x)); if(vals.includes('연번')&&vals.includes('기관명')){ hr=i; break; } }
    if(!hr){ msg.textContent='양식에서 「연번」·「기관명」 머리글 줄을 찾지 못했습니다.'; return; }
    const hv=ws.getRow(hr).values, used={}; colOf=H.map(h=>{ const k=hKey(h); for(let c=1;c<hv.length;c++){ const x=hv[c], t=hKey(x&&x.richText?x.richText.map(q=>q.text).join(''):x); if(t===k&&!used[c]){ used[c]=1; return c; } } return 0; });
    for(let rr=hr+1;rr<=ws.rowCount;rr++){ const row=ws.getRow(rr); colOf.forEach(c=>{ if(c) row.getCell(c).value=null; }); }
    for(let c=1;c<=ws.columnCount;c++){ const t=hKey(ws.getRow(1).getCell(c).value); const idx={'총인원':'stu','총차시':'ses','총학급수':'cls','총기관수':'org'}[t]; if(idx) ws.getRow(2).getCell(c).value=tot[idx]; } }
  else { ws=wb.addWorksheet('운영시트'); hr=6; colOf=H.map((_,i)=>i+1);
    ws.getRow(1).values=['','','','','','','총 인원','총 차시','총 학급수','총 기관수',`${season().name} ${bizName()} 운영시트`]; ws.getRow(2).values=['','','','','','',tot.stu,tot.ses,tot.cls,tot.org];
    OPS_GROUPS.forEach(([a,b,t])=>{ ws.getCell(4,a).value=t; if(b>a) ws.mergeCells(4,a,4,b); else if(!b) ws.mergeCells(4,a,4,H.length); });
    OPS_SUB.forEach(([a,b,t])=>{ ws.getCell(5,a).value=t; if(b>a) ws.mergeCells(5,a,5,b); });
    ws.getRow(hr).values=H; ws.getRow(hr).height=34;
    ws.getRow(hr).eachCell(c=>{ c.font={bold:true,size:10}; c.alignment={wrapText:true,vertical:'middle',horizontal:'center'}; c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFDCEBE5'}}; c.border={top:{style:'thin'},bottom:{style:'thin'},left:{style:'thin'},right:{style:'thin'}}; });
    [4,5].forEach(rn=>ws.getRow(rn).eachCell(c=>{ c.font={bold:true}; c.alignment={horizontal:'center'}; c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF2F2F2'}}; }));
    ws.views=[{state:'frozen',ySplit:hr,xSplit:6}];
    H.forEach((h,i)=>{ ws.getColumn(i+1).width=[6,16,14,7,7,18,9,14,14,22,9,14,18,10,20,8,8,20,9,6,6,6,6,6,6,8,10,11,11,22,8,8,8,8,9,9,9,9,14,7,7][i]||11; }); }
  V.forEach((v,j)=>{ const row=ws.getRow(hr+1+j); H.forEach((h,i)=>{ const c=colOf[i]; if(!c) return; const x=v[i]; const cell=row.getCell(c); cell.value=x===''||x==null?null:x; if(x instanceof Date) cell.numFmt='yyyy-mm-dd'; if(i===2||i===29) cell.alignment={wrapText:true,vertical:'top'}; }); });
  const buf=await wb.xlsx.writeBuffer(); await saveBinaryBuf(buf,`${season().name} ${bizName()} 운영시트 (${L.length}학급).xlsx`,msg); }
/* ===== 재단 보고용 목록(매칭 실적): 한 행 = 한 학급 ===== */
const FOUND_H=['연번','사업구분','센터','주관기관','프로그램 분야','프로그램명','광역시도','시군구','학교명','대상(학년)','학급 수\n(고정)','학생 수','총 운영차시','겨울방학\n운영차시','1학기\n운영차시','여름방학\n운영차시','유형','수업주기','시작일','종료일','비고','늘봄허브\n신청여부','유/무료'];
function foundVals(r){ const v=opsVals(r,0); /* 운영시트 값에서 필요한 칸만 */
  return [null,v[10],v[11],v[12],v[13],v[14],v[15],v[16],v[17],v[18],1,v[20],v[21],v[22],v[23],v[24],v[25],v[26],v[27],v[28],v[29],'O',(r.hub&&r.hub.cost)||'유료']; }
function foundPanel(){ const all=exportList(opsBase()), L=opsRows(), wait=all.filter(r=>!opsConfirmed(r)).length, ops=S.ops||{};
  return `<div class="panel stack"><div class="small muted">재단 보고용 목록 · 한 행 = 한 학급 ${qt(['맨 위 요약: 작성 기준일·최종 업데이트(오늘)·전체 매칭 학교 수·차시·학급·학생 수(합계 수식)·작성자','작성자는 「기준정보 → 운영 담당자」 이름·연락처','기본은 학교 확인(제출)을 마친 학급만','다른 양식 파일을 고르면 「연번」·「사업구분」 머리글 줄을 찾아 같은 이름 칸에 채움'])}</div>
   <div class="row" style="gap:8px;flex-wrap:wrap"><span class="chip">${L.length}학급 · ${new Set(L.map(r=>r.srcSchool||r.school)).size}곳</span>${wait?`<span class="iss lv-warn">학교 확인 전 ${wait}학급</span>`:''}<label class="row small"><input type="checkbox" id="opsall" ${S.ui.opsAll?'checked':''}> 학교 확인 전 학급도 포함</label><span class="small muted">작성자: ${esc(ops.name||'-')} ${esc(ops.mobile||ops.phone||'')}</span></div>
   <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" data-act="foundx" ${L.length?'':'disabled'}>재단 보고용 목록 다운로드 (${L.length}학급)</button><label class="btn" for="foundtpl">다른 양식 파일로 채우기…</label><input id="foundtpl" type="file" accept=".xlsx" hidden><span class="muted small" id="foundmsg"></span></div></div>`; }
async function foundExport(file){ const msg=document.getElementById('foundmsg')||{set textContent(v){ toast(v); }};
  if(typeof ExcelJS==='undefined'){ msg.textContent='엑셀 도구를 불러오지 못했습니다. 잠시 후 다시 눌러 주세요.'; return; }
  const L=opsRows(); if(!L.length){ msg.textContent='내보낼 학급이 없습니다.'; return; }
  msg.textContent='만드는 중…';
  const V=L.map(foundVals), today=(()=>{ const d=new Date(); return new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())); })(), ops=S.ops||{}, nSch=new Set(L.map(r=>r.srcSchool||r.school)).size;
  const wb=new ExcelJS.Workbook(); let ws, hr, colOf, c0;
  const bd={top:{style:'thin'},bottom:{style:'thin'},left:{style:'thin'},right:{style:'thin'}};
  if(file){ await wb.xlsx.load(await file.arrayBuffer()); ws=wb.worksheets[0]; hr=0;
    for(let i=1;i<=Math.min(30,ws.rowCount);i++){ const vals=(ws.getRow(i).values||[]).map(x=>hKey(x&&x.richText?x.richText.map(t=>t.text).join(''):x)); if(vals.includes('연번')&&vals.includes('사업구분')){ hr=i; break; } }
    if(!hr){ msg.textContent='양식에서 「연번」·「사업구분」 머리글 줄을 찾지 못했습니다.'; return; }
    const hv=ws.getRow(hr).values; colOf=FOUND_H.map(h=>{ const k=hKey(h); for(let c=1;c<hv.length;c++){ const x=hv[c]; if(hKey(x&&x.richText?x.richText.map(q=>q.text).join(''):x)===k) return c; } return 0; });
    const last=Math.min(ws.rowCount,hr+3000); for(let rr=hr+1;rr<=last;rr++){ const row=ws.getRow(rr); colOf.forEach(c=>{ if(c) row.getCell(c).value=null; }); }
    for(let i=1;i<hr;i++){ const row=ws.getRow(i); row.eachCell((cell,cn)=>{ const t=hKey(cell.value); const tgt=row.getCell(cn+1);
      if(t==='작성기준일'||t==='최종업데이트') tgt.value=today; else if(t==='전체매칭학교수') tgt.value=nSch; else if(t==='작성자명') tgt.value=ops.name||''; else if(t==='작성자연락처') tgt.value=ops.mobile||ops.phone||''; }); } }
  else { ws=wb.addWorksheet('매칭실적'); hr=11; c0=2; colOf=FOUND_H.map((_,i)=>i+c0);
    ws.mergeCells(1,2,1,12); const t=ws.getCell(1,2); t.value=" '한 행'은 '한 학급' 기준으로 작성\n같은 학교에 여러 학급을 운영하는 경우, 학급 수 별로 행을 구분하여 작성 (예시 - 3학급 운영시, 3행 작성)"; t.alignment={wrapText:true,vertical:'middle'}; t.font={bold:true,color:{argb:'FFC00000'}}; ws.getRow(1).height=60;
    const SUM=[['구분','작성 기준일',today],['1','최종 업데이트',today],['2','전체 매칭 학교 수',nSch],['3','전체 매칭 차시 수',{formula:'SUM(N12:N5000)'}],['4','전체 운영 학급 수',{formula:'SUM(L12:L5000)'}],['5','전체 매칭 학생 수',{formula:'SUM(M12:M5000)'}],['9','작성자명',ops.name||''],['10','작성자 연락처',ops.mobile||ops.phone||'']];
    SUM.forEach(([a,b,v],i)=>{ const rn=2+i; const A=ws.getCell(rn,2), B=ws.getCell(rn,3), C=ws.getCell(rn,4); A.value=a; B.value=b; C.value=v; [A,B,C].forEach(c=>{ c.border=bd; c.alignment={horizontal:'center',vertical:'middle'}; });
      A.font={bold:true}; B.font={bold:true}; B.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFFFFF00'}}; C.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFFFFF00'}}; if(v instanceof Date) C.numFmt='yyyy-mm-dd'; });
    ws.getRow(hr).values=[null,...FOUND_H]; ws.getRow(hr).height=33;
    ws.getRow(hr).eachCell((c,cn)=>{ if(cn<2) return; c.font={bold:true}; c.alignment={wrapText:true,horizontal:'center',vertical:'middle'}; c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFD9E1F2'}}; c.border=bd; });
    [3,23.2,19.1,21,17.5,32,11.8,13.1,31.8,16.1,13.4,9,15.6,14.1,14.1,12,14.9,15.5,11.8,11.8,18.2,10,9].forEach((w,i)=>{ ws.getColumn(i+1).width=w; }); ws.getColumn(1).width=3;
    ws.views=[{state:'frozen',ySplit:hr}]; }
  V.forEach((v,j)=>{ const rn=hr+1+j, row=ws.getRow(rn); FOUND_H.forEach((h,i)=>{ const c=colOf[i]; if(!c) return; const cell=row.getCell(c); const x=i===0?{formula:`ROW()-${hr}`}:v[i]; cell.value=x===''||x==null?null:x; if(x instanceof Date) cell.numFmt='yyyy-mm-dd'; if(!file){ cell.border=bd; cell.alignment={horizontal:'center',vertical:'middle',wrapText:i===20}; } }); });
  const buf=await wb.xlsx.writeBuffer(); await saveBinaryBuf(buf,`${season().name} ${bizName()} 재단 보고용 목록 (${L.length}학급).xlsx`,msg); }
function viewExport(){
  stCss();
  const rows=myRows(), crit=rows.filter(r=>worst(issues(r))==='crit').length, notConf=rows.filter(r=>r.status==='wait').length, VB=curBiz()!=='anchor', F0=S.ui.xfmt||(VB?'ops':'ours'), F=VB?(['ops','found'].includes(F0)?F0:'ops'):(['ours','edu'].includes(F0)?F0:'ours');
  const tabs=`<div class="xfmt" role="tablist">${(curBiz()!=='anchor'?[['ops','실무자용 운영시트','학교 확인을 마친 학급 → 운영시트(신청자 정보·실적 제출용·강사 매칭·수업 일자)'],['found','재단 보고용 목록','매칭 실적(한 행 = 한 학급) → 재단 제출 양식']]:[['ours','앵커 운영현황 양식','시스템 학급 → 앵커 운영현황(58개 열)'],['edu','도교육청 보고 양식','교육청 양식 + 정리된 엑셀 → 교육청 방식 목록']]).map(([k,t,d])=>`<button role="tab" class="${F===k?'on':''}" data-act="x-fmt" data-v="${k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`;
  if(F==='edu') return `<div class="stack"><div><h2>현황 내려받기</h2></div>${tabs}${eduPanel()}</div>`;
  if(F==='ops') return `<div class="stack"><div><h2>현황 내려받기</h2></div>${allBizBar()}${tabs}${opsSheetPanel()}</div>`;
  if(F==='found') return `<div class="stack"><div><h2>현황 내려받기</h2></div>${allBizBar()}${tabs}${foundPanel()}</div>`;
  const RG=allBizOk()&&S.ui.xrng==='all'?'all':'cur';
  const rgSeg=allBizOk()?`<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="small"><b>범위</b></span><div class="seg2" role="tablist">${[['cur',`이번 시기 · ${esc(season().name)}`],['all','사업 · 시기 · 대학 선택']].map(([k,l])=>`<button class="${RG===k?'on':''}" data-act="xrng" data-v="${k}" role="tab">${l}</button>`).join('')}</div>${qt(['이번 시기: 지금 보고 있는 사업·시기 학급','사업 · 시기 · 대학 선택: 총괄관리자만 · 여러 사업·시기를 한 파일로(전체 + 사업·시기별 시트)'])}</div>`:'';
  if(RG==='all') return `<div class="stack"><div><h2>현황 내려받기</h2></div>${tabs}<div class="panel stack">${rgSeg}${allBizBar(true)}</div></div>`;
  return `<div class="stack"><div><h2>현황 내려받기</h2></div>${tabs}
  <div class="panel stack">${rgSeg}<div class="row">${notConf?`<span class="iss lv-warn"><i>△</i>학교 확인 전 ${notConf}학급은 교육청 원본 값으로 채웁니다</span>`:''}${crit?`<span class="iss lv-crit"><i>!</i>조건 미충족·겹침 ${crit}학급</span>`:''}</div>
   <div class="stack" style="gap:6px"><div class="small"><b>① 학급</b></div>
    <div class="yn">${[['all',`전체 ${rows.length}학급`],['sub',`학교 제출 완료 학급만 ${rows.filter(r=>r.sc.at).length}학급`],['school','특정 학교만']].map(([k,t])=>`<label><input type="radio" name="xscope" id="xscope-${k}" data-xscope="${k}" ${(S.ui.xscope||'all')===k?'checked':''}>${t}</label>`).join('')}
     ${S.ui.xscope==='school'?`<select id="xschool" aria-label="학교 선택">${[...new Set(rows.map(r=>r.school))].sort((a,b)=>a.localeCompare(b,'ko')).map(x=>`<option ${S.ui.xschool===x?'selected':''}>${esc(x)}</option>`).join('')}</select>`:''}</div></div>
   <div class="small"><b>② 다운로드</b></div>
   <label class="row small"><input type="checkbox" id="xextra" ${S.ui.extra?'checked':''}> 조정안 열 ${EXTRA_COLS.length}개를 맨 뒤에 덧붙이기</label>
   <div class="stack" style="gap:8px">
    <div class="row"><button class="btn pri" data-act="export-tpl">운영현황 양식으로 다운로드 (${exportList().length}학급)</button>
     <label class="btn" for="tplfile">다른 양식 파일로 채우기…</label><input id="tplfile" type="file" accept=".xlsx" hidden>${qt(['기본: 「2026-동계 1권역 RISE 늘봄프로그램 운영 목록」(58개 열)','머리글 이름으로 열을 찾아 채움','서식·열 너비는 양식 그대로','「(예시)」 행은 남김'])}</div>
    <div class="row small" style="gap:8px"><span class="muted" id="xmsg"></span><button class="lnk small" data-act="export" style="margin-left:auto">예전 65개 열 형식</button></div></div></div>
  <details class="panel"><summary class="small"><b>칸을 채우는 방식</b> </summary><div style="margin-top:10px"><dl class="kv small"><dt>자동 계산</dt><dd>운영기관, 분야, 지역2, 학교주소, 운영일수, 일별차시, 총차시, 수업일1~20</dd>
    <dt>학급 구분</dt><dd>같은 학교·같은 프로그램이 <b>같은 날 같은 시간</b>에 동시에 진행되는 반만 A, B, C…로 구분하고, 그 밖에는 모두 A</dd>
    <dt>지역규모</dt><dd>학교 주소에 읍이 있으면 읍지역, 면이면 면지역, 동이면 중소도시</dd>
    <dt>강사 배치</dt><dd>강사명·연락처·메일주소, 보조강사·연락처 (배정된 학급)</dd>
    <dt>학교 입력</dt><dd>담당자·연락처(휴대폰번호 열)·이메일, 학급 구분, 확정 인원, 교실명, 태블릿(운영 조건 답변), 다문화, 소외계층</dd>
    <dt>통화메모 열</dt><dd>내부 메모, 프로그램 변경 이력, 학교와 협의한 수정 이력(일자·통화한 사람)을 합쳐 넣습니다</dd></dl></div></details>
</div>`;
}

/* ---------- 도교육청 보고 양식: 양식 파일 + 원본(시스템 또는 정리된 엑셀) → 머리글 이름으로 열 맞춰 채움 ---------- */
const EDU_SEQ='#seq';
/* 교육청 방식으로 바꿔 넣는 값 */
const EDU_V=[['#seq','순번 자동'],['#period','시기 (1학기·여름방학·2학기·겨울방학·외부/집합교육)'],['#sigun','시군 (천안 → 천안시)'],['#grade','학년 (한 학년 / 혼합학년)'],['#gradeNote','비고 학년 (혼합학년일 때 예: 1~2학년)'],['#time','운영 시간 (시작~종료)'],['#field','분야 (띄어쓰기 정리)'],['#exp','참여인원 (예상, 없으면 확정)'],['#ses','총 차시 (계산 값)'],['#start','운영 시작일'],['#end','운영 마지막일'],['#const','직접 입력 (모든 줄 같은 값)']];
const EDU_PER={'1학기':'1학기','여름방학':'여름방학','2학기':'2학기','겨울방학':'겨울방학','학교밖':'외부/집합교육'};
function eduGrade(g){ const t=String(g||'').replace(/\s/g,''); const ns=[...new Set((t.match(/\d/g)||[]).map(Number))]; if(!t) return ['','']; if(ns.length===1&&!/[~\-,·]/.test(t)) return [`${ns[0]}학년`,'']; const range=/[~\-]/.test(t)&&ns.length>=2?`${Math.min(...ns)}~${Math.max(...ns)}학년`:ns.length?ns.map(n=>n+'학년').join(', '):t; return ['혼합학년(비고 학년 별도표기)',range]; }
function eduSigun(v){ const t=String(v||'').trim(); if(!t) return ''; if(/(시|군)$/.test(t)) return t; return t+'시'; }
const eduIso=v=>{ if(!v) return null; const [y,m,d]=String(v).slice(0,10).split('-').map(Number); return y?new Date(y,m-1,d):null; };
function eduVirt(o,rec,period){ const [g,gn]=eduGrade(rec.grade); o['#period']=EDU_PER[period]||period||''; o['#sigun']=eduSigun(rec.region); o['#grade']=g; o['#gradeNote']=gn; o['#time']=rec.ts&&rec.te?`${rec.ts}~${rec.te}`:''; o['#field']=String(rec.field||'').replace(/\s/g,''); o['#exp']=+rec.exp||+rec.stu||''; o['#ses']=+rec.ses||''; o['#start']=eduIso(rec.start); o['#end']=eduIso(rec.end); return o; }
function eduSrcSys(){ const B=buildExportAoa(exportRows()); if(!B) return null; const H=B.aoa[0].map(h=>String(h||'').trim());
  const heads=[], seen={}; H.forEach(h=>{ const k=hKey(h); if(h&&!seen[k]){ seen[k]=1; heads.push({k,h}); } });
  const live=stLiveRows(), per=stPerOf(season().name);
  const rows=B.aoa.slice(1).map((a,i)=>{ const o={}; H.forEach((h,j)=>{ const k=hKey(h); if(k&&o[k]==null) o[k]=a[j]; }); const rec=live[i]||{grade:o['학년'],region:o['지역2'],field:o['분야'],exp:o['예상인원'],stu:o['확정인원'],ses:o['총차시']}; return eduVirt(o,{...rec,grade:o['학년']||rec.grade,region:o['지역2']||rec.region},per); });
  return {kind:'sys',file:`${season().name} 운영현황`,heads,rows,x:[]}; }
async function eduSrcFile(buf,file){ return eduFromStat(await stParse(buf,file)); }
/* 통계 업로드와 같은 규칙(시트 고르기·취소·중복·운영기관 보정)으로 읽은 학급을 원본 열 그대로 씀 */
function eduFromStat(p){
  const rows=p.rows.map((r,i)=>{ const o={...(r._raw||{})}; if(r.org) o['운영기관']=r.org; return eduVirt(o,r,p.period); });
  const heads=(p.heads||[]).slice(); if(!heads.some(h=>h.k==='운영기관')) heads.unshift({k:'운영기관',h:'운영기관'});
  return {kind:'file',file:p.file,stat:p,cand:p.cand||[],pick:p.pick||{},heads,rows,x:p.cx.map(c=>`${c._at||''} ${c.school||''} — ${c._x||''}`)}; }
function eduReadTpl(buf,file){ return (async()=>{ const wb=new ExcelJS.Workbook(); await wb.xlsx.load(buf);
  const known=new Set(['학교명','학교','운영기관','운영대학','기관명','프로그램명','강좌명','지역','시군','시기','분야','시작일','종료일','학년','인원','차시','총차시']);
  let ws=null, hr=1, best=-1; wb.worksheets.forEach(w=>{ for(let r=1;r<=Math.min(15,w.rowCount);r++){ let n=0, hit=0; w.getRow(r).eachCell(c=>{ const t=String(c.text||'').trim(); if(t){ n++; if(known.has(hKey(t))||stSynAll().has(hKey(t))) hit++; } }); const sc=hit*10+n; if(hit>=3&&sc>best){ best=sc; hr=r; ws=w; } } });
  if(!ws) throw new Error('양식에서 학교명·프로그램명 같은 머리글 행을 찾지 못했습니다.');
  const cols=[]; ws.getRow(hr).eachCell((c,ci)=>{ const h=String(c.text||'').replace(/\s+/g,' ').trim(); if(h) cols.push({c:ci,h,k:hKey(h),id:h.replace(/\s/g,'')}); });
  let start=hr+1; if(/예시/.test(String(ws.getRow(start).getCell(1).text||''))) start++;
  return {file,buf,sheet:ws.name,hr,start,cols}; })(); }
let ST_SYN_SET=null; const stSynAll=()=>ST_SYN_SET||(ST_SYN_SET=new Set(Object.values(ST_SYN).flat().map(x=>hKey(x))));
function eduAutoH(h,heads){ const t=String(h||'').replace(/\s/g,''), find=re=>{ const m=heads.find(x=>re.test(x.k)); return m?m.k:''; };
  if(/^(연번|순번|번호|no)$/i.test(t)) return EDU_SEQ;
  if(/강사료|강사유형/.test(t)) return '';
  if(/비고.*학년|학년.*비고/.test(t)) return '#gradeNote';
  if(/^학년$|대상학년/.test(t)) return '#grade';
  if(/시기/.test(t)) return '#period';
  if(/시군|시·군/.test(t)) return '#sigun';
  if(/운영시간|^시간$/.test(t)) return '#time';
  if(/^분야$/.test(t)) return '#field';
  if(/참여인원|예상인원|참여학생/.test(t)) return '#exp';
  if(/총차시|운영차시/.test(t)) return '#ses';
  if(/시작일/.test(t)) return '#start';
  if(/마지막일|종료일/.test(t)) return '#end';
  if(/특화/.test(t)) return '#const:해당없음';
  if(/요일/.test(t)) return find(/요일/);
  if(/운영장소|장소/.test(t)) return find(/교실|장소|위치/);
  if(/보조.*연락처/.test(t)) return find(/보조.*연락처/);
  if(/보조강사명|^보조강사/.test(t)) return find(/^(보조강사|보조강사명|.*보조)$/);
  if(/주강사.*연락처|^강사.*연락처/.test(t)) return heads.some(x=>x.k==='연락처')?'연락처':find(/강사.*연락처/);
  if(/주강사명|^강사명$/.test(t)) return find(/^강사명$|^주강사/);
  if(/강사료|강사유형/.test(t)) return '';
  if(/운영대학|운영기관|기관명/.test(t)) return find(/^운영기관$/)||find(/운영대학|기관/);
  return null; }
function eduAuto(tk,heads){
  if(/^(순번|연번|번호|no)$/.test(tk)) return EDU_SEQ;
  const has=k=>heads.some(h=>h.k===k); if(has(tk)) return tk;
  for(const L of Object.values(ST_SYN)){ const ks=L.map(hKey); if(ks.includes(tk)){ const m=heads.find(h=>ks.includes(h.k)); if(m) return m.k; } }
  const m=heads.find(h=>tk.length>=2&&h.k.length>=2&&(h.k.includes(tk)||tk.includes(h.k))); return m?m.k:'';
}
const eduOk=(v,src)=>v===''||String(v).startsWith('#')||src.heads.some(h=>h.k===v);
function eduMapOf(T,src){ const mem=(S.kpi||{}).eduMap||{}, cur=(S.ui.edu||{}).map||{}; const out={}; T.cols.forEach(c=>{ const id=c.id||c.k; if(id in cur){ out[id]=cur[id]; return; } if(id in mem&&eduOk(mem[id],src)){ out[id]=mem[id]; return; } const a=eduAutoH(c.h,src.heads); out[id]=a!=null?a:eduAuto(c.k,src.heads); }); return out; }
function eduPanel(){
  const E=S.ui.edu||(S.ui.edu={}), T=E.tpl, src=E.srcKind==='file'?E.file:(E.sys||(E.sys=eduSrcSys())), M=T&&src?eduMapOf(T,src):{};
  const ok=T?T.cols.filter(c=>M[c.id||c.k]).length:0;
  return `<div class="panel stack edu">
   <div class="stack" style="gap:6px"><div class="row" style="gap:6px;align-items:center"><b class="small">① 도교육청 보고 양식</b>${qt(['교육청에서 받은 빈 양식(엑셀) 업로드','머리글 행과 「(예시)」 행을 자동으로 찾음','올린 양식은 이 브라우저에 기억','양식이 바뀌면 새로 업로드'])}</div>
    ${T?`<div class="row small" style="gap:8px"><span class="chip">${esc(T.file)}</span><span class="muted">「${esc(T.sheet)}」 시트 · ${T.hr}행 머리글 · 열 ${T.cols.length}개 · ${T.start}행부터 채움</span><label class="lnk small" style="cursor:pointer">다른 양식<input type="file" id="edutpl" accept=".xlsx" hidden></label><button class="lnk small" data-act="edu-tclear">초기화</button></div>`
      :`<div class="row"><label class="btn sm pri" style="cursor:pointer">교육청 양식 업로드<input type="file" id="edutpl" accept=".xlsx" hidden></label><span class="small muted">엑셀(.xlsx)</span></div>`}</div>
   <div class="stack" style="gap:6px"><div class="row" style="gap:6px;align-items:center"><b class="small">② 원본 자료</b>${qt(['현재 시스템 학급: 「앵커 운영현황 양식」과 같은 내용','정리된 엑셀: 앵커 운영현황 양식으로 정리한 파일','엑셀은 통계 자료 업로드와 같은 규칙으로 읽음','대학 이름 시트만 기본 선택, 취소·중복·다른 대학 중복 줄은 뺌'])}</div>
    <div class="yn"><label><input type="radio" name="edusrc" data-edusrc="sys" ${E.srcKind!=='file'?'checked':''}>현재 시스템 학급 ${E.sys?`${E.sys.rows.length}학급`:''}</label><label><input type="radio" name="edusrc" data-edusrc="file" ${E.srcKind==='file'?'checked':''}>정리된 엑셀 업로드</label></div>
    ${E.srcKind==='file'?(E.file?`<div class="small"><span class="chip">${esc(E.file.file)}</span> <label class="lnk small" style="cursor:pointer">다른 파일<input type="file" id="edusrcf" accept=".xlsx,.xls" hidden></label>
      <div class="st-shs">${E.file.cand.map(c=>`<button class="st-sh ${E.file.pick[c.name]?'on':''}" data-act="edu-sh" data-s="${esc(c.name)}">${esc(c.name)} <span>${c.n}</span></button>`).join('')}</div>
      <div class="row small" style="gap:6px;margin-top:4px">시기 <select id="eduper">${['',...ST_PER].map(x=>`<option value="${x}" ${(E.file.stat.period||'')===x?'selected':''}>${x?(EDU_PER[x]||x):'선택'}</option>`).join('')}</select>${E.file.stat.period?'':'<span class="lv-warn">시기 칸을 채우려면 골라 주세요</span>'}</div>
      <div class="small" style="margin-top:4px">포함 <b>${E.file.rows.length}</b>학급${E.file.x.length?` · <button class="lnk small lv-warn" data-act="edu-x">제외 ${E.file.x.length}</button>`:''}</div>${S.ui.eduX&&E.file.x.length?`<div class="st-cx small">${E.file.x.map(t=>`<div>${esc(t)}</div>`).join('')}</div>`:''}</div>`
      :`<div class="row"><label class="btn sm" style="cursor:pointer">엑셀 파일 선택<input type="file" id="edusrcf" accept=".xlsx,.xls" hidden></label></div>`):''}</div>
   ${T&&src?`<div class="stack" style="gap:6px"><div class="row" style="gap:6px;align-items:center"><b class="small">③ 열 맞추기</b><span class="small muted">${ok}/${T.cols.length}개 열 채움</span>${qt(['양식 열마다 원본의 어느 열을 넣을지','이름이 같거나 비슷하면 자동으로 맞춤','틀리면 직접 선택, 선택 내용은 다음에도 기억','「순번 자동」= 1, 2, 3…'])}</div>
    <div class="tw" style="max-height:360px;overflow:auto"><table class="st-t"><thead><tr><th>교육청 양식 열</th><th>넣을 원본 열</th><th>첫 줄 미리보기</th></tr></thead><tbody>
    ${T.cols.map(c=>{ const id=c.id||c.k, v=M[id]||'', f=src.rows[0], isC=String(v).startsWith('#const'), pv=eduVal(v,f,0); return `<tr class="${v?'':'st-bad'}"><td>${esc(c.h)}</td><td><select class="edu-map" data-k="${esc(id)}"><option value="">(비워 둠)</option><optgroup label="자동 변환">${EDU_V.map(([k,l])=>`<option value="${k}" ${(k==='#const'?isC:v===k)?'selected':''}>${l}</option>`).join('')}</optgroup><optgroup label="원본 열">${src.heads.map(h=>`<option value="${esc(h.k)}" ${v===h.k?'selected':''}>${esc(h.h)}</option>`).join('')}</optgroup></select>${isC?`<input class="edu-const" data-k="${esc(id)}" value="${esc(String(v).slice(7))}" placeholder="넣을 값" style="width:130px;margin-left:4px">`:''}</td><td class="small muted">${esc(pv instanceof Date?fmtD(pv):String(pv??'').slice(0,30))}</td></tr>`; }).join('')}
    </tbody></table></div></div>
   <div class="row"><button class="btn pri" data-act="edu-dl" ${src.rows.length?'':'disabled'}>④ 도교육청 양식으로 다운로드 (${src.rows.length}학급)</button><span class="small muted" id="edumsg"></span></div>`
   :`<div class="small muted">${T?'원본 자료를 고르면':'교육청 양식을 올리면'} 열 맞추기와 다운로드가 나옵니다.</div>`}
  </div>`;
}
function eduVal(m,r,i){ if(!m||!r) return null; if(m===EDU_SEQ) return i+1; if(String(m).startsWith('#const')) return String(m).slice(7)||null; return r[m]; }
const fmtD=d=>{ const x=new Date(d); return isNaN(x)?'':`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; };
async function eduDownload(){
  const E=S.ui.edu||{}, T=E.tpl, src=E.srcKind==='file'?E.file:E.sys, msg=document.getElementById('edumsg'); if(!T||!src) return;
  const M=eduMapOf(T,src), wb=new ExcelJS.Workbook(); await wb.xlsx.load(T.buf); const ws=wb.getWorksheet(T.sheet), base=ws.getRow(T.start);
  S.kpi={...(S.kpi||{}),eduMap:{...((S.kpi||{}).eduMap||{}),...M}}; save();
  src.rows.forEach((r,i)=>{ const R=ws.getRow(T.start+i); T.cols.forEach(c=>{ const m=M[c.id||c.k]; if(!m) return; const cell=R.getCell(c.c); if(i>0&&base.getCell(c.c).style) cell.style={...base.getCell(c.c).style};
      let v=eduVal(m,r,i); if(v===''||v==null){ cell.value=null; return; }
      if(v instanceof Date){ v=new Date(Date.UTC(v.getFullYear(),v.getMonth(),v.getDate(),v.getHours(),v.getMinutes())); if(!/[yd]/i.test(cell.numFmt||'')&&!/[hm]/i.test(cell.numFmt||'')) cell.numFmt='yyyy-mm-dd'; }
      if(typeof v==='string'&&v.includes('\n')) cell.alignment={...(cell.alignment||{}),wrapText:true};
      cell.value=v; }); R.commit&&R.commit(); });
  T.cols.filter(c=>M[c.id||c.k]===EDU_SEQ).forEach(c=>{ for(let r=T.start+src.rows.length;r<=ws.rowCount;r++){ const cell=ws.getRow(r).getCell(c.c); if(typeof cell.value==='number') cell.value=null; } });
  const out=await wb.xlsx.writeBuffer(); await saveBinaryBuf(out,`${String(src.file||'운영현황').replace(/\.xlsx?$/i,'')} (도교육청 양식).xlsx`,msg);
}
function eduTplRemember(T){ try{ const u=new Uint8Array(T.buf); let b=''; for(let i=0;i<u.length;i+=8192) b+=String.fromCharCode.apply(null,u.subarray(i,i+8192)); localStorage.setItem('eduTpl',JSON.stringify({file:T.file,b64:btoa(b)})); }catch(e){} }
function eduTplRecall(){ try{ const o=JSON.parse(localStorage.getItem('eduTpl')||'null'); if(!o) return null; const bin=atob(o.b64), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return {file:o.file,buf:u.buffer}; }catch(e){ return null; } }

