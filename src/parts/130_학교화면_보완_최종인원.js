/* ---------- 학교 화면 ---------- */
function schIsOut(){ const sch=S.ui.school||(S.rows[0]||{}).school; return S.rows.some(r=>r.school===sch&&isOut(r)); }
/* ===== 제출 뒤 빠진 정보 채우기: 학교·기관 화면에 들어오면 빠진 항목을 알리고 그 자리에서 입력 =====
   지금 대상: 학년(담당자 화면 항목 설정에서 켜져 있고 필수일 때). 이미 제출한 수업도 이 항목만 고칠 수 있음 */
const FILL_DEFS=[{k:'grade',l:'학년',on:r=>{ const G=fcOf(r).fields.grade; return !!(G&&G.on&&G.req); },miss:r=>!/^[1-6](~[1-6])?학년$/.test(rowGrade(r))}];
let schoolFillCall = list => Promise.resolve({ok:true,n:list.length});
const fillAddrNeed = rs => schIsOut()&&!rs.some(r=>r.status==='wait'||r.reopen)&&rs.some(r=>isOut(r)&&r.status!=='cancel')&&!addrOk(contactOf(S.ui.school));
const fillRows = rs => rs.filter(r=>!(r.status==='wait'||r.reopen)&&r.status!=='cancel'&&!(ruleRow(r)&&outCx(r))&&FILL_DEFS.some(d=>d.on(r)&&d.miss(r)));
function fillPanel(rs){
  const L=fillRows(rs), c=contactOf(S.ui.school), AN=fillAddrNeed(rs); if(!L.length&&!AN) return '';
  const labs=[...(AN?['기관 주소']:[]),...new Set(L.flatMap(r=>FILL_DEFS.filter(d=>d.on(r)&&d.miss(r)).map(d=>d.l)))], F=S.ui.fill=S.ui.fill||{};
  if(AN&&!S.ui.fillAddr) S.ui.fillAddr=c.addrDo?{addrDo:c.addrDo,addrSi:c.addrSi,addrRest:c.addrRest}:addrGuess(c.addr);
  L.forEach(r=>{ if(!F[r.id]) F[r.id]={gk:r.sc.gk||'',ga:r.sc.ga||'',gb:r.sc.gb||''}; });
  if(S.ui.role==='school'&&!S.ui.fillToast){ S.ui.fillToast=1; setTimeout(()=>toast(`${labs.map(x=>`「${x}」`).join('')} 항목 정보 기입이 필요합니다`),300); }
  const W=schIsOut()?'수업':'학급';
  return `<div class="notice bad stack" id="fillbox" style="gap:8px"><div><b>${labs.map(x=>`「${esc(x)}」`).join('')} 항목 정보 기입이 필요합니다</b><div class="small" style="margin-top:2px">${L.length?`제출하신 ${W} 중 ${L.length}개에 학년 정보가 빠져 있습니다. 혼합학년은 몇 학년~몇 학년을 숫자로 입력합니다. `:''}${AN?'기관 주소는 시·도와 시·군·구를 고르고 나머지 주소만 적어 주세요. ':''}입력한 뒤 「입력 내용 저장」을 눌러 주세요.</div></div>
   ${AN?`<div class="stack" style="gap:4px"><b class="small">기관 주소 *</b>${addrFields(c,false,S.ui.fillAddr)}${c.addr?`<div class="small muted">예전에 입력한 주소: ${esc(c.addr)}</div>`:''}</div>`:''}
   ${L.length?`<div class="tw"><table><thead><tr><th>${W}</th><th>프로그램 · 기간</th><th>학년 *</th></tr></thead><tbody>${L.map(r=>{ const d=F[r.id], bad=d.gk==='mix'&&d.ga&&d.gb&&gradeMiss(d);
     return `<tr><td><b>${esc(clsName(r))}</b>${r.gradeSrc||r.grade?`<div class="small muted">신청 내용: ${esc(r.gradeSrc!=null?r.gradeSrc:r.grade)||'-'}</div>`:''}</td><td class="small">${esc(prog(r.prog).name)}<div class="muted">${md(r.start)}~${md(r.end)} ${daysTxt(r.days)}</div></td>
      <td><div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><select data-gf="gk" data-r="${r.id}" aria-label="${esc(clsName(r))} 학년"><option value="">골라 주세요</option>${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${String(d.gk)===String(n)?'selected':''}>${n}학년</option>`).join('')}<option value="mix" ${d.gk==='mix'?'selected':''}>혼합학년</option></select>
       ${d.gk==='mix'?`<span class="row" style="gap:4px;align-items:center;white-space:nowrap"><input data-gf="ga" data-r="${r.id}" type="text" inputmode="numeric" maxlength="1" autocomplete="off" min="1" max="5" value="${esc(d.ga)}" placeholder="1" style="width:56px" aria-label="시작 학년">학년 ~<input data-gf="gb" data-r="${r.id}" type="text" inputmode="numeric" maxlength="1" autocomplete="off" min="2" max="6" value="${esc(d.gb)}" placeholder="3" style="width:56px" aria-label="끝 학년">학년</span>`:''}</div>${bad?'<div class="small lv-warn">앞 학년이 뒤 학년보다 작게 입력해 주세요</div>':''}</td></tr>`; }).join('')}</tbody></table></div>`:''}
   <div class="row"><button class="btn pri sm" data-act="gfill">입력 내용 저장</button></div></div>`;
}
/* ===== 최종 인원: 운영이 끝난 뒤 확인된 수강 인원 · 다문화 인원(학급별). r.fin = {n, multi, src:'doe'|'att'|'manual', at, file}
   학교: 도교육청 「수강 인원 조사」 양식으로 보내고, 취합 파일을 올리면 순번으로 학급을 찾아 반영.
   학교밖: 출결 사이트에서 받은 기관 · 프로그램별 수혜 인원 엑셀을 올리면 열을 맞춰 반영(양식 미정 → 열 맞추기). 우선순위 최종 → 확정 → 제출 → 신청 */
const finOf = r => (r&&r.fin&&r.fin.n!=null&&r.fin.n!=='')?r.fin:null;
const stuNow = r => { const f=finOf(r); return f?+f.n||0:(+((r.sc||{}).count)||+r.expected||0); };
const finEnded = r => r.status!=='cancel'&&r.end&&r.end<grToday();
const maskNm = v => { const s=String(v||'').trim(); if(s.length<2) return s; if(s.length===2) return s[0]+'O'; return s[0]+'O'.repeat(s.length-2)+s[s.length-1]; };
const FIN_HEAD = ['순번','운영기관','지역1','지역2','학교명','시기','교실명/위치','담당자','프로그램명','분야','총차시','학년','시작일','종료일','요일','시작시간','종료시간','강사명','수강 인원','다문화 학생수'];
const finTerm = () => { const n=season().name||''; return /여름/.test(n)?'하계':/겨울/.test(n)?'동계':/1학기/.test(n)?'1학기':/2학기/.test(n)?'2학기':n; };
function finRowVals(r){ const p=prog(r.prog)||{}, c=(S.contacts||{})[r.school]||{}, rg=regionParts(r), t=S.instructors.find(x=>x.id===r.inst), f=finOf(r);
  const dt=v=>{ const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})/); return m?new Date(Date.UTC(+m[1],+m[2]-1,+m[3])):''; }, tm=v=>v==null?'':v/1440;
  return [r.no!=null&&String(r.no).trim()!==''&&!isNaN(+r.no)?+r.no:(r.no||''),orgFullName(orgOfRow(r))||'',rg[0]||'충남',rg[1]||r.region||'',r.school,finTerm(),r.sc.room||r.room||'',maskNm(c.name),p.name||'',p.field||'',rowHrs(r)||r.total||'',rowGrade(r)||'',dt(r.start),dt(r.end),daysTxt(r.days||[]),tm(r.ts),tm(r.te),schFin(r)&&t?maskNm(t.name):'',f?+f.n:'',f&&f.multi!=null&&f.multi!==''?+f.multi:'']; }
/* 도교육청 「수강 인원 조사」 양식: 지역2(천안 · 아산 …)마다 시트, 노란 칸 = 수강 인원 · 다문화 학생수 */
async function finDoeXlsx(L,name){ L=L.filter(r=>r.status!=='cancel'&&!isOut(r)); if(!L.length){ toast('양식에 넣을 학급이 없습니다'); return; }
  return finDoeBook(L.map(r=>({v:finRowVals(r),rg:regionParts(r)[1]||r.region,o:[srcIdx(r),rowNoN(r)]})),name); }
/* 시스템 학급이 없는 시기: 운영현황 시트 학급(sheetPeek, 시트의 순번 · 지역2 · 담당자 칸 그대로)으로 같은 양식을 만듦 */
function finSheetVals(x){ const R=x._raw||{}, g=k=>R[hKey(k)], no=g('순번')??g('연번')??'', dt=v=>{ const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})/); return m?new Date(Date.UTC(+m[1],+m[2]-1,+m[3])):''; }, tm=v=>{ const m=String(v||'').match(/^(\d{1,2}):(\d{2})$/); return m?(+m[1]*60+ +m[2])/1440:''; };
  return [String(no).trim()!==''&&!isNaN(+no)?+no:no,orgFullName(orgByName(x.org)||x.org)||x.org||'','충남',x.region||'',x.school,finTerm(),x.room||'',maskNm(g('담당자')||''),x.prog||'',x.field||'',x.ses||'',x.grade||'',dt(x.start),dt(x.end),x.dow||'',tm(x.ts),tm(x.te),maskNm(x.inst||''),'','']; }
function finSheetRows(){ const P=(S.ui.shPeek||{})[sheetPeekKey(false)], f=S.ui.shOrg||''; return P&&P.rows?P.rows.filter(r=>!f||(r.org||'미지정')===f):[]; }
async function finDoeSheet(L){ if(!L.length){ toast('양식에 넣을 학급이 없습니다'); return; }
  const f=S.ui.shOrg?` (${orgShort(S.ui.shOrg)})`:'';
  return finDoeBook(L.map((x,i)=>({v:finSheetVals(x),rg:x.region,o:[i,0],rn:true})),null,f); }   /* 시트 순서 그대로(대학 탭 순서 → 탭 안 줄 순서), 순번은 지역 시트마다 1부터 새로 (대학 탭마다 1부터인 시트 순번을 쓰면 섞임) */
async function finDoeBook(items,name,tail){ if(!window.ExcelJS||!ExcelJS.Workbook){ toast('엑셀 도구를 불러오는 중입니다. 잠시 후 다시 눌러 주세요.'); return; }
  const wb=new ExcelJS.Workbook(), F='맑은 고딕', yr=String((season().k||'').match(/\d{4}/)||[new Date().getFullYear()]), title=`${yr}학년도 ${/여름/.test(season().name)?'여름방학':/겨울/.test(season().name)?'겨울방학':season().name} 앵커 늘봄학교 고도화 수강 인원 조사`;
  const box={top:{style:'thin'},left:{style:'thin'},bottom:{style:'thin'},right:{style:'thin'}}, fill=c=>({type:'pattern',pattern:'solid',fgColor:{argb:c}});
  const by={}; items.forEach(it=>{ const k=String(it.rg||'기타').trim().split(/\s+/)[0].replace(/[시군구]$/,'')||'기타'; (by[k]=by[k]||[]).push(it); });
  Object.keys(by).sort((a,b)=>a==='천안'?-1:b==='천안'?1:a.localeCompare(b,'ko')).forEach(k=>{ const R=by[k].slice().sort((a,b)=>a.o[0]-b.o[0]||a.o[1]-b.o[1]), ws=wb.addWorksheet(k.slice(0,31));
    ws.columns=[5.25,10.6,7.6,13,19.3,9,19.8,9.4,31.8,13,8.3,13,12.3,13,12.6,9.3,13,13,13.4,15.1].map(w=>({width:w}));
    ws.mergeCells(1,1,1,20); const t=ws.getCell(1,1); t.value=title; t.font={name:F,size:16,bold:true}; t.alignment={horizontal:'center',vertical:'middle'}; ws.getRow(1).height=32;
    const H=ws.getRow(2); FIN_HEAD.forEach((h,i)=>{ const c=H.getCell(i+1); c.value=h; c.font={name:F,size:10,bold:true}; c.alignment={horizontal:'center',vertical:'middle',wrapText:true}; c.fill=fill(i>=18?'FFFFFF00':'FFF2F2F2'); c.border=box; }); H.height=24;
    R.forEach((it,j)=>{ if(it.rn) it.v[0]=j+1; const row=ws.getRow(3+j); it.v.forEach((v,i)=>{ const c=row.getCell(i+1); c.value=v===''?null:v; c.font={name:F,size:10}; c.border=box; c.alignment={horizontal:[4,6,8].includes(i)?'left':'center',vertical:'middle'};
      if(i===12||i===13) c.numFmt='yyyy-mm-dd'; if(i===15||i===16) c.numFmt='h:mm'; if(i>=18) c.fill=fill('FFFFFF00'); }); });
    const tr=3+R.length, T=ws.getRow(tr); T.getCell(18).value='합계'; T.getCell(19).value={formula:`SUM(S3:S${tr-1})`}; T.getCell(20).value={formula:`SUM(T3:T${tr-1})`}; [18,19,20].forEach(i=>{ const c=T.getCell(i); c.font={name:F,size:10,bold:true}; c.border=box; c.alignment={horizontal:'center'}; });
    ws.mergeCells(tr+1,1,tr+1,20); const n=ws.getCell(tr+1,1); n.value='<작성 시 유의사항>\n‣ 노란 음영처리된 부분의 데이터 기재 요망\n‣ 진행한 모든 학급에 대한 인원 기재 (동일 학생이 여러 프로그램 참여 시 각각 기재)\n‣ 해당 학급에 다문화 학생 인원에 대한 체크 요망\n‣ 행 추가 필요 시 해당 셀 복사하여 사용\n‣ 순번 변경 금지'; n.font={name:F,size:10}; n.alignment={wrapText:true,vertical:'top'}; ws.getRow(tr+1).height=96;
    ws.views=[{state:'frozen',ySplit:2}]; });
  const buf=await wb.xlsx.writeBuffer(), fn=name||`${title}${tail||''}.xlsx`, blob=new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), msg={set textContent(v){ toast(v); }};
  if(typeof downloadBlob==='function') return downloadBlob(blob,fn,msg);
  const dl=window.claude?await window.claude.use('downloads'):null; if(!dl){ msg.textContent='이 화면에서는 파일 저장을 쓸 수 없습니다.'; return; }
  try{ await dl.save({filename:fn,data:blob}); msg.textContent='저장했습니다.'; }catch(e){ msg.textContent='저장하지 못했습니다.'; } }
/* 올린 파일 읽기: 머리글 줄을 찾아 열을 맞춤. 도교육청 양식(순번 · 수강 인원)이면 자동, 아니면 열 맞추기 */
const FIN_ROLES = [['no','순번'],['school','학교 · 기관명'],['prog','프로그램명'],['room','교실 · 장소'],['start','시작일'],['n','수강(수혜) 인원'],['multi','다문화 인원']];
const finNorm = v => String(v??'').replace(/[\s()·.\-_/]/g,'').toLowerCase();
function finGuess(h){ const H=h.map(finNorm), f=(...ks)=>H.findIndex(x=>x&&ks.some(k=>x.includes(k))), m={};
  m.no=H.findIndex(x=>x==='순번'||x==='연번'||x==='번호'); m.school=f('학교명','신청기관명','기관명','시설명','센터명'); if(m.school<0) m.school=H.findIndex(x=>x&&x.includes('기관')&&!x.includes('운영')); m.prog=f('프로그램'); m.room=f('교실명','교실','장소','위치'); m.start=f('시작일','시작');
  m.multi=f('다문화'); m.n=H.findIndex((x,i)=>i!==m.multi&&x&&['수강인원','수혜인원','참여인원','실인원','인원수','최종인원','수강','수혜','인원'].some(k=>x.includes(k)));
  const map=h.map(()=> ''); Object.entries(m).forEach(([k,i])=>{ if(i>=0&&!map[i]) map[i]=k; }); return map; }
function finRead(buf,file){ const wb=XLSX.read(buf,{type:'array',cellDates:true}); let best=null;
  wb.SheetNames.forEach(sn=>{ const aoa=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true,defval:''}); for(let i=0;i<Math.min(12,aoa.length);i++){ const h=(aoa[i]||[]).map(String), mp=finGuess(h), sc=mp.filter(Boolean).length+(mp.includes('n')?3:0)+(/총괄/.test(sn)?2:0);
    if(mp.includes('n')&&(!best||sc>best.sc)) best={sn,aoa,hr:i,h,map:mp,sc}; } });
  if(!best) throw new Error('인원 열(수강 인원 · 수혜 인원 등)을 찾지 못했습니다. 머리글이 있는 엑셀인지 확인해 주세요.');
  const data=best.aoa.slice(best.hr+1).filter(r=>r.some(v=>String(v).trim())&&!/합계|유의사항/.test(r.join(' ')));
  return {file,sheet:best.sn,head:best.h,map:best.map,data,step:best.map.includes('no')&&best.map.includes('n')?'match':'map',pick:{},scope:'mine'}; }
const finCol = (B,k) => B.map.indexOf(k);
const finCell = (B,row,k) => { const i=finCol(B,k); return i<0?'':row[i]; };
const finIso = v => { if(v instanceof Date&&!isNaN(v)) return `${v.getFullYear()}-${String(v.getMonth()+1).padStart(2,'0')}-${String(v.getDate()).padStart(2,'0')}`; const m=String(v||'').match(/(\d{4})[.\-/]\s*(\d{1,2})[.\-/]\s*(\d{1,2})/); return m?`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`:''; };
function finFind(B,row){ const pool=S.rows.filter(r=>inScope(r)&&r.status!=='cancel');
  const no=String(finCell(B,row,'no')).trim().replace(/\.0+$/,''); if(no){ const L=pool.filter(r=>String(r.no??'').trim().replace(/\.0+$/,'')===no); if(L.length===1) return L; }
  const sch=nk(finCell(B,row,'school')), pg=nk(finCell(B,row,'prog')), rm=finNorm(finCell(B,row,'room')), st=finIso(finCell(B,row,'start'));
  let L=pool.filter(r=>sch&&(nk(r.school)===sch||nk(shortSch(r.school))===sch||nk(r.school).includes(sch)||sch.includes(nk(shortSch(r.school)))));
  if(pg){ L=L.filter(r=>{ const p=nk((prog(r.prog)||{}).name||''); return p===pg||p.includes(pg)||pg.includes(p); }); }
  if(L.length>1&&rm){ const L2=L.filter(r=>finNorm(r.sc.room||r.room).includes(rm)||rm.includes(finNorm(r.sc.room||r.room))); if(L2.length) L=L2; }
  if(L.length>1&&st){ const L2=L.filter(r=>r.start===st); if(L2.length) L=L2; }
  return L; }
const finNum = v => { const t=String(v??'').replace(/[^\d.]/g,''); return t===''?null:Math.round(+t); };
function finBuild(B){ const used=new Set();
  return B.data.map((row,i)=>{ const C=finFind(B,row), pk=B.pick[i], r=pk?S.rows.find(x=>x.id===pk):(C.length===1?C[0]:null), n=finNum(finCell(B,row,'n')), mu=finNum(finCell(B,row,'multi'));
    const o={i,row,C,r,n,multi:mu,src:[finCell(B,row,'school'),finCell(B,row,'prog'),finCell(B,row,'room')].filter(x=>String(x).trim()).join(' · ')||`줄 ${i+1}`};
    if(n==null){ o.st='skip'; o.msg='인원 없음'; return o; }
    if(!r){ o.st=C.length>1?'amb':'nf'; o.msg=C.length>1?`학급 ${C.length}개 중 고르기`:'학급을 찾지 못함'; return o; }
    if(used.has(r.id)){ o.st='dup'; o.msg='같은 학급이 위에 있음'; return o; } used.add(r.id);
    const mine=orgOfRow(r)===MY_ORG||(!S.adminOrg&&/호서/.test(orgOfRow(r)));
    if(B.scope==='mine'&&!mine){ o.st='other'; o.msg=`${orgShort(orgOfRow(r))} 학급 · 건너뜀`; return o; }
    const cur=stuNow(r), f=finOf(r); o.cur=cur; o.diff=cur?Math.abs(n-cur)/cur:0;
    o.st=f&&+f.n===n&&(f.multi??'')===(mu??'')?'same':o.diff>=0.3?'warn':'ok'; o.msg=o.st==='same'?'이미 같은 값':o.st==='warn'?`확정 인원 ${cur}명과 차이 큼`:f?`${f.n}명 → ${n}명`:'반영';
    return o; }); }
const FIN_ST = {ok:['반영','lv-ok'],warn:['확인 필요','lv-warn'],same:['같음','muted'],skip:['인원 없음','muted'],nf:['못 찾음','lv-crit'],amb:['고르기','lv-warn'],dup:['중복','muted'],other:['타대학','muted']};
const finGo = o => o.r&&['ok','warn'].includes(o.st);
function finPanel(O){ const u=S.ui, B=u.fin;
  const L=myRows().filter(r=>finEnded(r)), done=L.filter(finOf), miss=L.filter(r=>!finOf(r)), sum=k=>done.reduce((a,r)=>a+(+(r.fin[k])||0),0);
  const head=`<div class="row between" style="align-items:center"><div class="row" style="gap:8px;align-items:center"><h3>운영 종료 · 최종 인원</h3>${qt(O?['출결 사이트에서 받은 기관 · 프로그램별 수혜 인원 엑셀을 올리면 열을 맞춰 학급마다 반영','출석부에 한 번이라도 오른 학생 = 수혜 학생']:['도교육청 「수강 인원 조사」 양식을 내려받아 보내고, 취합 파일을 올리면 순번으로 학급을 찾아 반영','수강 인원 · 다문화 학생수 모두 반영'])}</div><button class="btn sm" data-act="finx">닫기</button></div>`;
  const stat=`<div class="row small" style="gap:14px;flex-wrap:wrap"><span>운영 종료 <b>${L.length}</b>학급</span><span class="lv-ok">최종 인원 입력 <b>${done.length}</b></span><span class="${miss.length?'lv-crit':'muted'}">미입력 <b>${miss.length}</b></span><span>최종 수강 인원 합계 <b>${sum('n')}</b>명</span><span>다문화 <b>${sum('multi')}</b>명</span></div>`;
  const acts=`<div class="row" style="gap:6px;flex-wrap:wrap">${O?'':(()=>{ const sys=myRows().filter(r=>r.status!=='cancel'&&!isOut(r)).length, sh=sys?0:finSheetRows().length; if(!sys&&!(S.ui.shPeek||{})[sheetPeekKey(false)]) setTimeout(()=>sheetPeekLoad(false),0); return `<button class="btn" data-act="findoexls" ${sys||sh?'':'disabled title="시스템 학급도, 읽어 온 운영현황 시트 학급도 없습니다"'}>도교육청 수강 인원 조사 양식 받기${sys?'':sh?` · 운영현황 시트 ${sh}학급${S.ui.shOrg?` (${esc(orgShort(S.ui.shOrg))})`:''}`:''}</button>`; })()}<label class="btn pri" for="fin-file">${O?'출결 사이트 수혜 인원 파일 올리기':'도교육청 취합 파일 올리기'}</label><input id="fin-file" type="file" accept=".xlsx,.xls,.csv" hidden></div>`;
  let body='';
  if(B&&B.step==='map') body=`<div class="stack" style="gap:8px"><b class="small">${esc(B.file)} · 열 맞추기</b><div class="small muted">각 열이 무엇인지 골라 주세요. 학교 · 기관명과 인원은 꼭 골라야 합니다.</div>
    <div class="tw"><table class="noenh baw"><thead><tr><th>파일 머리글</th><th>예시</th><th>이 열은</th></tr></thead><tbody>${B.head.map((h,i)=>`<tr><td><b>${esc(h)}</b></td><td class="small muted">${esc(String((B.data[0]||[])[i]??''))}</td><td><select data-finmap="${i}"><option value="">쓰지 않음</option>${FIN_ROLES.map(([k,l])=>`<option value="${k}" ${B.map[i]===k?'selected':''}>${l}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>
    <div class="row" style="gap:6px"><button class="btn pri" data-act="finmatch" ${B.map.includes('n')&&(B.map.includes('school')||B.map.includes('no'))?'':'disabled'}>학급 맞춰 보기</button><button class="btn" data-act="finclr">취소</button></div></div>`;
  else if(B){ const R=finBuild(B), cnt=k=>R.filter(o=>o.st===k).length, go=R.filter(finGo);
    body=`<div class="stack" style="gap:8px"><div class="row between" style="flex-wrap:wrap;gap:6px"><b class="small">${esc(B.file)}${B.sheet?` · ${esc(B.sheet)} 시트`:''} · ${R.length}줄</b><span class="row small" style="gap:6px">${Object.keys(FIN_ST).filter(k=>cnt(k)).map(k=>`<span class="${FIN_ST[k][1]}">${FIN_ST[k][0]} ${cnt(k)}</span>`).join(' · ')}</span></div>
     <div class="row small" style="gap:10px"><label class="row" style="gap:4px"><input type="radio" name="finscope" data-finscope="mine" ${B.scope==='mine'?'checked':''}>${esc(MY_ORG)} 학급만</label><label class="row" style="gap:4px"><input type="radio" name="finscope" data-finscope="all" ${B.scope==='all'?'checked':''}>다른 대학 학급도 반영</label>${B.step==='match'&&B.map.includes('no')?'':'<button class="lnk" data-act="finmap">열 다시 맞추기</button>'}</div>
     <div class="tw" style="max-height:420px;overflow:auto"><table class="noenh"><thead><tr><th>파일</th><th>시스템 학급</th><th class="num">현재</th><th class="num">최종</th><th class="num">다문화</th><th>결과</th></tr></thead><tbody>${(B.showNf?R.filter(o=>o.st!=='skip'):R.filter(o=>['amb','warn','ok','same'].includes(o.st))).sort((a,b)=>['amb','warn','nf','ok','same','other','dup'].indexOf(a.st)-['amb','warn','nf','ok','same','other','dup'].indexOf(b.st)).map(o=>`<tr class="${['nf','amb','warn'].includes(o.st)?'need':''}"><td class="small">${esc(String(finCell(B,o.row,'no')||''))} ${esc(o.src)}</td>
       <td class="small">${o.st==='amb'?`<select data-finpick="${o.i}"><option value="">학급 고르기</option>${o.C.map(r=>`<option value="${r.id}">${esc(shortSch(r.school))} · ${esc((prog(r.prog)||{}).name||'')} · ${esc(clsName(r))} · ${esc(sdMd(r.start))}</option>`).join('')}</select>`:o.r?`${esc(shortSch(o.r.school))} · <b>${esc((prog(o.r.prog)||{}).name||'')}</b> · ${esc(clsName(o.r))}`:'<span class="muted">-</span>'}</td>
       <td class="num small">${o.cur!=null?o.cur:''}</td><td class="num"><b>${o.n}</b></td><td class="num small">${o.multi??''}</td><td class="small"><span class="${FIN_ST[o.st][1]}">${esc(o.msg)}</span></td></tr>`).join('')}</tbody></table></div>
     ${R.some(o=>['nf','other','dup'].includes(o.st))?`<div class="small muted">시스템에서 찾지 못했거나 건너뛴 줄 ${R.filter(o=>['nf','other','dup'].includes(o.st)).length}개 ${qt(['다른 시기 · 다른 대학 학급이거나 시스템에 없는 학급','순번이 같으면 자동으로 찾습니다'])} <button class="lnk" data-act="finnf">${B.showNf?'숨기기':'함께 보기'}</button></div>`:''}
     <div class="row" style="gap:6px"><button class="btn pri" data-act="finapply" ${go.length?'':'disabled'}>${go.length}학급 최종 인원 반영</button><button class="btn" data-act="finclr">취소</button></div></div>`; }
  const missL=!B&&miss.length?`<details class="small"><summary>최종 인원 미입력 ${miss.length}학급</summary><div style="margin-top:6px">${miss.slice(0,200).map(r=>`${esc(shortSch(r.school))} ${esc((prog(r.prog)||{}).name||'')} <span class="muted">${esc(clsName(r))}</span>`).join(' · ')}</div></details>`:'';
  return `<div class="panel stack" style="gap:10px">${head}${stat}${acts}${body}${missL}</div>`; }
function finApply(){ const B=S.ui.fin; if(!B) return; const go=finBuild(B).filter(finGo), at=now(), src=scopeOut()?'att':'doe';
  go.forEach(o=>{ const r=o.r, prev=finOf(r); r.fin={n:o.n,multi:o.multi,src,at,file:B.file}; r.thread=r.thread||[]; r.thread.push({who:actWho(r),text:`최종 인원 ${prev?`${prev.n}명 → `:''}${o.n}명${o.multi!=null?` (다문화 ${o.multi}명)`:''} · ${src==='doe'?'도교육청 취합':'출결 사이트'} 파일(${B.file})`,at}); r.rev=Date.now(); });
  S.ui.fin=null; save(); toast(`${go.length}학급 최종 인원을 반영했습니다`); }
function finAct(a,el){ const U=S.ui;
  switch(a){
    case 'finopen': U.finOpen=!U.finOpen; U.fin=null; return true;
    case 'finx': U.finOpen=false; U.fin=null; return true;
    case 'finclr': U.fin=null; return true;
    case 'finnf': if(U.fin) U.fin.showNf=!U.fin.showNf; return true;
    case 'finmap': if(U.fin) U.fin.step='map'; return true;
    case 'finmatch': if(U.fin) U.fin.step='match2'; return true;
    case 'finapply': finApply(); return true;
    case 'findoexls': if(myRows().some(r=>r.status!=='cancel'&&!isOut(r))) finDoeXlsx(myRows(),null); else finDoeSheet(finSheetRows()); return false;
  } }
document.addEventListener('change',e=>{ const t=e.target; if(!t) return;
  if(t.id==='fin-file'&&t.files&&t.files[0]){ const f=t.files[0]; f.arrayBuffer().then(buf=>{ try{ S.ui.fin=finRead(buf,f.name); render(); }catch(err){ toast(err.message||String(err)); } t.value=''; }); }
  if(t.dataset&&t.dataset.finmap!=null&&S.ui.fin){ const i=+t.dataset.finmap, v=t.value, M=S.ui.fin.map.slice(); if(v) M.forEach((x,j)=>{ if(x===v) M[j]=''; }); M[i]=v; S.ui.fin.map=M; render(); }
  if(t.dataset&&t.dataset.finpick!=null&&S.ui.fin){ S.ui.fin.pick={...S.ui.fin.pick,[t.dataset.finpick]:t.value}; render(); }
  if(t.dataset&&t.dataset.finscope&&S.ui.fin){ S.ui.fin.scope=t.dataset.finscope; render(); } });
