/* ---------- 학교별 배치 완료 메일 (운영 목록 엑셀 + 프로그램 계획안 첨부) ---------- */
const RESULT_MAIL_DEFAULT = {subject:'[충남 1권역 앵커늘봄] {차수} 앵커늘봄 프로그램 강사 배치 완료 안내 ({학교})', body:`{학교} {담당자} 선생님, 안녕하세요.
충남 1권역 앵커늘봄 운영기관 호서대학교입니다.

{차수} 앵커늘봄 프로그램의 강사 배치가 모두 끝나 학교 운영 내용을 안내드립니다.

[학급별 운영 내용]
{학급목록}

[첨부 파일]
1. 학교 운영 목록(엑셀): 학급별 일정, 수업일, 배치 강사 연락처
2. 프로그램 계획안

· 강사 배치 이후에는 일정 변경이 어려울 수 있습니다. 꼭 바꿔야 하면 운영 담당자에게 먼저 문의해 주세요.
· 강사 서류는 모이는 대로 메일로 보내 드리겠습니다.
· 수업 준비, 휴강 등은 배치 강사에게 직접 연락하시고 운영 담당자에게도 알려 주세요.
· 아래 학교 확인 페이지에서 배치 내용을 보고 「확인했습니다」를 눌러 주세요.
{링크}

문의. {담당자} {직위} {연락처}
충남 1권역 앵커늘봄 운영기관 호서대학교`};
const RESULT_TAGS = [['학교','학교 이름'],['담당자','학교 담당자 이름'],['차수','차수 이름'],['학급목록','학급별 프로그램·일정·강사 요약'],['링크','그 학교 확인 링크'],['운영담당자','운영 담당자 이름'],['운영연락처','운영 담당자 연락처'],['운영메일','운영 담당자 메일'],['카톡방','차수 단체 카톡방 링크']];
const RESULT_HEAD = ['순번','운영기관(대학명)','지역1','지역2','학교명(초등학교)','시기','교실명/위치','프로그램명','분야','총차시','학년','예상인원','시작일','종료일','요일','시작시간','종료시간','강사명','연락처','강사메일주소'];
const PLAN_EXT = /\.(hwp|hwpx|pdf|docx?)$/i;
const resultMailTpl = () => { const m=S.resultMail||{}; return {subject:m.subject!=null?m.subject:RESULT_MAIL_DEFAULT.subject, body:oldWoori(m.body!=null?m.body:RESULT_MAIL_DEFAULT.body)}; };
const resultSentMap = () => (S.resultSent = S.resultSent || {});
const seasonTerm = () => { const n=season().name||''; return /여름|하계/.test(n)?'하계':/겨울|동계/.test(n)?'동계':n; };
const seasonTermOf = r => { const n=((S.seasons||[]).find(x=>x.k===rowSeason(r))||{}).name||season().name||''; return /여름|하계/.test(n)?'하계':/겨울|동계/.test(n)?'동계':n; };
const fmtSize = n => n==null?'':n>=1048576?`${(n/1048576).toFixed(1)}MB`:`${Math.max(1,Math.round(n/1024))}KB`;
function resultRowsOf(sch){ return myRows().filter(r=>r.school===sch&&r.status!=='cancel').sort((a,b)=>String(a.start).localeCompare(String(b.start))||(a.ts||0)-(b.ts||0)||clsName(a).localeCompare(clsName(b),'ko')); }
function resultSchools(){
  const by={}; myRows().filter(r=>r.status!=='cancel').forEach(r=>(by[r.school]=by[r.school]||[]).push(r));
  const ready=[], doing=[];
  Object.keys(by).sort((a,b)=>a.localeCompare(b,'ko')).forEach(s=>{ const rs=by[s], done=rs.filter(r=>r.status==='final'&&r.inst).length; if(done===rs.length) ready.push({school:s,rows:rs}); else if(done||rs.some(r=>['fixed','recruit'].includes(r.status))) doing.push({school:s,rows:rs,done}); });
  return {ready,doing};
}
function resultPlans(sch){
  const seen=new Set(), plans=[], missing=[];
  resultRowsOf(sch).forEach(r=>{ const p=prog(r.prog); if(!p) return;
    if(r.planPub&&r.planPub.d){ plans.push({gen:true,row:r.id,d:r.planPub.d,name:`${shortSch(r.school)}_${clsName(r)}_${p.name}_계획안.hwp`.replace(/[\\/:*?"<>|]/g,'_'),prog:p.name}); return; }
    if(seen.has(p.key)) return; seen.add(p.key); if(p.plan&&p.plan.id) plans.push({...p.plan,prog:p.name}); else missing.push(p.name); });
  return {plans,missing};
}
/* 예전에 저장한 안내 문구의 「우리 학교 · 우리 기관」을 새 표기로(배치 완료 메일 · 접속 안내 메일 · 담당자 알림 문자) */
const oldWoori = t => String(t).replace(/▶ ?우리 학교 확인 링크/g,'학교 확인 링크').replace(/우리 학교 운영 (내용|목록)/g,'학교 운영 $1').replace(/우리 (기관|학교) 페이지/g,'기관 페이지');
function resultFill(tpl,sch){
  const ss=season(), c=S.contacts[sch]||{}, link=schoolLinkOf(sch);
  const list=resultRowsOf(sch).map(r=>{ const t=S.instructors.find(x=>x.id===r.inst), a=S.instructors.find(x=>x.id===r.asst), n=classDays(r).length;
    return `· ${clsName(r)} (${rowGrade(r)||''}, ${r.sc.count||r.expected||'-'}명) - ${prog(r.prog).name}\n  ${md(r.start)}~${md(r.end)} ${daysTxt(r.days)} ${hm(r.ts)}~${hm(r.te)} · ${n}회 ${n*r.perDay}차시\n  강사 ${t?`${t.name} ${t.phone||''}`.trim():'미배정'}${a?` · 보조 ${a.name} ${a.phone||''}`.trim():''}`; }).join('\n');
  const m={학교:sch,담당자:c.name||'',차수:ss.name,학급목록:list,링크:link?`학교 확인 링크: ${link}`:'',운영담당자:sendWho(),운영연락처:sendTel(),운영메일:S.ops.email||'',카톡방:kakaoOf(S.rows.some(r=>r.school===sch&&isOut(r)),ss)};
  return bizWords(askFix(oldWoori(tpl||'').replace(/\{([^{}\s]+)\}/g,(all,k)=>k in m?m[k]:all),askRowsP(resultRowsOf(sch))));
}
function resultMailOf(sch){
  const t=resultMailTpl(), c=S.contacts[sch]||{}, P=resultPlans(sch);
  return {to:c.email||'', name:c.name||'', subject:bizWords(resultFill(t.subject,sch)).replace(/\s+/g,' ').trim(), body:bizWords(resultFill(t.body,sch)).replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim(),
    xlsxName:`${shortSch(sch)}_${season().name} 앵커늘봄 운영현황.xlsx`, plans:P.plans, missing:P.missing};
}
function resultAoa(sch){
  const rs=resultRowsOf(sch), D=iso=>{ if(!iso) return ''; const [y,m,d]=iso.split('-').map(Number); return new Date(Date.UTC(y,m-1,d)); };
  const N=Math.max(1,...rs.map(r=>classDays(r).length));
  const head=[...RESULT_HEAD,...Array.from({length:N},(_,k)=>`수업일${k+1}`)];
  const rows=rs.map((r,i)=>{ const p=prog(r.prog), sc=r.sc, days=classDays(r), t=S.instructors.find(x=>x.id===r.inst), cnt=sc.count!==''&&sc.count!=null?sc.count:r.expected;
    return [i+1,orgOfRow(r)==='미지정'?MY_ORG:orgOfRow(r),...regionParts(r),r.school,seasonTerm(),sc.room||r.room||'',p.name,p.field||'',days.length*r.perDay,rowGrade(r)||'',cnt===''||cnt==null?'':(isNaN(+cnt)?cnt:+cnt),D(r.start),D(r.end),daysTxt(r.days),r.ts==null?'':hm(r.ts),r.te==null?'':hm(r.te),t?t.name:'',t?t.phone||'':'',t?t.email||'':'',...days.map(D)]; });
  return {head,rows};
}
async function resultXlsxBuf(sch){
  if(typeof ExcelJS==='undefined') throw new Error('엑셀 도구를 불러오지 못했습니다. 잠시 후 다시 눌러 주세요.');
  const {head,rows}=resultAoa(sch), wb=new ExcelJS.Workbook(), ws=wb.addWorksheet('운영 목록',{views:[{state:'frozen',ySplit:1,xSplit:5}]});
  ws.addRow(head); rows.forEach(r=>ws.addRow(r));
  const W=[6,16,7,8,18,7,16,26,13,8,10,9,12,12,13,9,9,10,15,24];
  head.forEach((h,i)=>{ ws.getColumn(i+1).width=W[i]||11; });
  const ln={style:'thin',color:{argb:'FFD9D3D3'}}, bd={top:ln,left:ln,bottom:ln,right:ln}, mid=[1,3,4,6,10,11,12,15,16,17];
  ws.getRow(1).height=30;
  ws.getRow(1).eachCell(c=>{ c.font={bold:true,color:{argb:'FFFFFFFF'}}; c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF89171A'}}; c.alignment={vertical:'middle',horizontal:'center',wrapText:true}; c.border=bd; });
  for(let r=2;r<=rows.length+1;r++) for(let col=1;col<=head.length;col++){ const c=ws.getCell(r,col); c.border=bd;
    if(c.value instanceof Date){ c.numFmt='yyyy-mm-dd'; c.alignment={vertical:'middle',horizontal:'center'}; }
    else c.alignment={vertical:'middle',horizontal:mid.includes(col)?'center':'left',wrapText:col===8||col===7}; }
  return await wb.xlsx.writeBuffer();
}
async function resultXlsxDownload(sch){
  const msg=document.getElementById('rmmsg')||document.createElement('span');
  try{ const buf=await resultXlsxBuf(sch); await saveBinaryBuf(buf,resultMailOf(sch).xlsxName,msg); toast(msg.textContent||'다운로드를 시작했습니다'); }
  catch(e){ toast(e.message||'엑셀을 만들지 못했습니다'); }
}
/* 시연 화면: 실제 발송 대신 기록만 남김 (앱스 스크립트에서는 App.html이 서버 발송으로 바꿈) */
function resultSend(sch){
  const m=resultMailOf(sch);
  if(!m.to){ toast(`${sch} 담당자 메일 주소가 없습니다`); return Promise.resolve(false); }
  const prev=resultSentMap()[sch]||{};
  resultSentMap()[sch]={at:now(),count:(prev.count||0)+1,to:m.to,files:[m.xlsxName,...m.plans.map(p=>p.name)]};
  render(); toast(`${shortSch(sch)} 담당자(${m.to})에게 배치 완료 메일을 보냈습니다 (시연)`);
  return Promise.resolve(true);
}
function planUpload(i,file){
  const p=S.programs[i]; if(!p||!file) return;
  if(!PLAN_EXT.test(file.name)){ toast('한글(hwp, hwpx), PDF, 워드 파일만 올릴 수 있습니다'); return; }
  p.plan={id:'demo-'+Date.now(),name:file.name,size:file.size,demo:true}; render(); toast(`${p.name} 계획안을 등록했습니다 (시연: 파일은 저장하지 않음)`);
}
function planLink(i,url){
  const p=S.programs[i]; if(!p) return;
  if(!/drive\.google\.com|docs\.google\.com/.test(url||'')){ toast('구글 드라이브 파일 링크를 붙여 넣어 주세요'); return; }
  p.plan={id:'demo-'+Date.now(),name:'(드라이브 파일)',url,demo:true}; S.ui.planLink=null; render(); toast(`${p.name} 계획안을 연결했습니다 (시연)`);
}
function planCell(p,i){
  if(p.org!==MY_ORG) return '<span class="muted small">-</span>';
  const L=S.ui.planLink===i;
  return `<div class="stack" style="gap:4px">${p.plan?`<div class="small"><b>${p.plan.url?`<a href="${esc(p.plan.url)}" target="_blank" rel="noopener">${esc(p.plan.name)}</a>`:esc(p.plan.name)}</b>${p.plan.size?` <span class="muted">${fmtSize(p.plan.size)}</span>`:''}</div>`:'<div class="small lv-warn">계획안 없음</div>'}
   <div class="row" style="gap:4px"><label class="btn sm" for="planup-${i}">${p.plan?'바꾸기':'파일 업로드'}</label><input id="planup-${i}" type="file" data-planup="${i}" accept=".hwp,.hwpx,.pdf,.doc,.docx" hidden>
   <button class="btn sm" data-act="planlinkopen" data-p="${i}">드라이브 링크</button>${p.plan?`<button class="btn sm" data-act="plandel" data-p="${i}">제외</button>`:''}</div>
   ${L?`<div class="row" style="gap:4px"><input id="planurl-${i}" placeholder="드라이브 파일 링크 붙여 넣기" style="flex:1 1 160px;min-width:0" aria-label="드라이브 파일 링크"><button class="btn sm pri" data-act="planlink" data-p="${i}">연결</button></div>`:''}</div>`;
}
