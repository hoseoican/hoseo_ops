/* ===== 강사 평가 · 등급 (사업 공통) =====
   연수 이수(인정 기간 내 공통과정 n차시) · 경력 · 운영 평가 · 배치 실적 · 분야 + 민원 감점 → 100점, 등급 S/A/B/C/D
   기준은 설정 tScore(기준정보 「강사 평가 기준 · 연수」), 강사 기록은 강사 명단: trainings[] · issues[] · evals[] · places[] */
const TS_DEF = {train:{need:10,from:'',to:'',course:'공통',mode:'warn'},w:{years:20,yearsFull:5,train:20,eval:20,place:15,placeFull:10,field:15,docs:10,iv:0},pen:{sub:2,cancel:5,c1:5,c2:10,c3:20,years:2},grade:{S:90,A:80,B:70,C:60}};
/* 예전 배점(경력 25 · 운영 평가 25, 서류 제출 없음)으로 저장된 설정은 경력 · 운영 평가를 5점씩 줄여 서류 제출 10점을 넣어 봄 */
const tsW = w => { if(!w||w.docs!=null) return w; const t=['years','train','eval','place','field'].reduce((a,k)=>a+(+w[k]||0),0); return t===100?{...w,years:(+w.years||0)-5,eval:(+w.eval||0)-5,docs:10}:{...w,docs:0}; };
const tsSet = () => { const s=S.tScore||{}; return {train:{...TS_DEF.train,...(s.train||{})},w:{...TS_DEF.w,...tsW(s.w)},pen:{...TS_DEF.pen,...(s.pen||{})},grade:{...TS_DEF.grade,...(s.grade||{})},trx:Array.isArray(s.trx)?s.trx:[]}; };
const ISSUE_KINDS = ['민원','대체강사 진행','배정 후 취소','수업 운영 문제','기타'];
const ISSUE_LV = [['1','경미'],['2','중대'],['3','심각']];
const trainCourseOk = (tr,C) => !C.course||String(tr.course||'').replace(/\s/g,'').includes(String(C.course).replace(/\s/g,''));
function trainHours(t){ const C=tsSet().train; return (t.trainings||[]).filter(x=>trainCourseOk(x,C)&&(!C.from||String(x.date||'')>=C.from)&&(!C.to||String(x.date||'')<=C.to)).reduce((a,x)=>a+(+x.hours||0),0); }
const trainOk = t => trainHours(t)>=tsSet().train.need;
const trainOn = () => { const C=tsSet().train; return !!(C.from||C.to); };
/* 이슈: 운영기관 입력 + 대체 강의 기록 · 강사 직접 취소(자동 반영). 감점은 최근 pen.years년 */
function tIssues(t){ return (t.issues||[]).filter(x=>!x.del).concat(typeof mwInstIssues==='function'?mwInstIssues(t):[]); }
function tPenalty(t){ const P=tsSet().pen, cut=new Date(); cut.setFullYear(cut.getFullYear()-(+P.years||2)); const c0=cut.toISOString().slice(0,10); let p=0;
  tIssues(t).filter(x=>!x.date||x.date>=c0).forEach(x=>{ if(x.noPen||x.pend) return; if(x.kind==='대체강사 진행') p+=+P.sub; else if(x.kind==='배정 후 취소') p+=+P.cancel; else p+=+(P['c'+(x.level||'1')]||P.c1); }); return p; }
function tEvalAvg(t){ const L=(t.evals||[]).filter(x=>+x.score>0); return L.length?L.reduce((a,x)=>a+(+x.score),0)/L.length:null; }
const tPlaceN = t => new Set((t.places||[]).map(x=>x.k)).size;
/* 점수: row를 주면 그 학급 분야 적합으로, 없으면 등록 분야가 있으면 만점 */
/* 수업 서류: 학기 중 = 사전 검사 · 사후 검사 · 만족도 검사 · 강사 CQI 보고서, 방학 중 = 만족도 검사. 주강사가 냄. 수업이 끝난 학급만 미제출로 셈 */
const CDOCS=[['pre','사전 검사'],['post','사후 검사'],['sat','만족도 검사'],['cqi','강사 CQI 보고서']];
const rowVac = r => { const k=rowSeason(r), se=(S.seasons||[]).find(x=>x.k===k); return /방학|-w$|-s$/.test((se&&se.name)||k||''); };
const cdNeed = r => rowVac(r)?['sat']:CDOCS.map(x=>x[0]);
const cdDue = r => r.status==='final'&&!!r.inst&&!!r.end&&String(r.end)<=String(kstNow()).slice(0,10);
const cdMiss = r => cdNeed(r).filter(k=>!(r.cdocs||{})[k]).concat(typeof cdrMissed==='function'&&cdrMissed(r)?['res']:[]);   /* res: 활동 결과표(필수 사업 · 기한 지남 · 내려받지 않음, 171) */
function tDocMiss(t){ const P=tsSet().pen, cut=new Date(); cut.setFullYear(cut.getFullYear()-(+P.years||2)); const c0=cut.toISOString().slice(0,10); return (t.docMiss||[]).filter(x=>!x.end||String(x.end)>=c0).reduce((a,x)=>a+(x.miss||[]).length,0); }
function tScoreOf(t,row){ const Z=tsSet(), W=Z.w, y=+t.years||0, ev=tEvalAvg(t), pl=tPlaceN(t), th=trainHours(t), dm=tDocMiss(t);
  const fieldOk=row?(t.progs||[]).includes(row.prog)||fieldsOf(t).includes((prog(row.prog)||{}).field):fieldsOf(t).length>0;
  const parts={years:Math.min(y/(+W.yearsFull||1),1)*W.years, train:trainOn()||(t.trainings||[]).length?Math.min(th/(+Z.train.need||1),1)*W.train:0, eval:((ev==null?3:ev)/5)*W.eval, place:Math.min(pl/(+W.placeFull||1),1)*W.place, field:fieldOk?+W.field:0, docs:Math.max(0,(+W.docs||0)-dm), iv:(()=>{ const v=typeof tIvScore==='function'?tIvScore(t):null; return v&&(+W.iv||0)?Math.min(v.avg/100,1)*(+W.iv):0; })()};
  const pen=tPenalty(t), raw=Object.values(parts).reduce((a,b)=>a+b,0)-pen, total=Math.max(0,Math.min(100,Math.round(raw)));
  const G=Z.grade, grade=total>=G.S?'S':total>=G.A?'A':total>=G.B?'B':total>=G.C?'C':'D';
  return {total,grade,parts,pen,ev,pl,th,dm,need:+Z.train.need,trainOk:th>=+Z.train.need,fieldOk}; }
const tGradeChip = (t,row) => { const s=tScoreOf(t,row); return `<span class="tg tg-${s.grade}" title="${esc(`평가 ${s.total}점 · 경력 ${Math.round(s.parts.years)} · 연수 ${Math.round(s.parts.train)} · 운영 평가 ${Math.round(s.parts.eval)} · 배치 실적 ${Math.round(s.parts.place)} · 분야 ${Math.round(s.parts.field)} · 서류 ${Math.round(s.parts.docs)}${s.pen?` · 민원 −${s.pen}`:''}`)}">${s.grade} <b>${s.total}</b></span>${trainOn()&&!s.trainOk?` <span class="chip x" title="인정 기간 공통과정 연수 ${s.th}/${s.need}차시">연수 미충족</span>`:''}`; };
/* 대체 강의 기록 · 강사 직접 취소 · 배치 확정을 강사 기록으로 옮겨 둠(다음 시기에도 남게). 이미 있으면 건너뜀 */
function tSyncHist(){ if(!S||!S.rows||!S.instructors) return; const T={}, DM=new Map(); S.instructors.forEach(t=>{ T[t.id]=t; (t.docMiss||[]).forEach(z=>{ if(!DM.has(z.k)) DM.set(z.k,[]); DM.get(z.k).push(t); }); }); const sn=season().name;
  S.rows.forEach(r=>{ const P=prog(r.prog)||{};
    (r.subLog||[]).forEach((x,i)=>{ const t=T[x.tid]; if(!t) return; const k=`sub:${r.id}:${x.d||i}`; t.issues=t.issues||[]; if(!t.issues.some(z=>z.k===k)) t.issues.push({k,id:'i'+Date.now().toString(36)+i,date:x.d||'',kind:'대체강사 진행',school:r.school,desc:`${x.why||''}`.trim(),auto:true,at:now(),by:'자동'}); });
    (r.instCancels||[]).filter(x=>x.by==='강사').forEach((x,i)=>{ const t=T[x.tid]; if(!t) return; const k=`cx:${r.id}:${x.at||i}`; t.issues=t.issues||[]; if(!t.issues.some(z=>z.k===k)) t.issues.push({k,id:'i'+Date.now().toString(36)+'c'+i,date:new Date().toISOString().slice(0,10),kind:'배정 후 취소',school:r.school,desc:x.why||'',auto:true,at:now(),by:'자동'}); });
    if(r.status==='final'&&!r.schPend) [['주강사',r.inst],['보조강사',r.asstPend?'':r.asst]].forEach(([role,tid])=>{ const t=T[tid]; if(!t) return; const k=`${rowSeason(r)}:${r.id}:${role}`; t.places=t.places||[]; if(!t.places.some(z=>z.k===k)) t.places.push({k,season:sn,biz:rowBiz(r),school:r.school,prog:P.name||'',role,at:now()}); });
    if(!(typeof cdrUnknown==='function'&&cdrUnknown(r))) { const k=`${rowSeason(r)}:${r.id}`, ms=cdDue(r)&&T[r.inst]?cdMiss(r):[], had=DM.get(k)||[];
      had.forEach(t=>{ if(t.id!==r.inst||!ms.length){ t.docMiss=(t.docMiss||[]).filter(z=>z.k!==k); } });
      if(ms.length){ const t=T[r.inst], cur=(t.docMiss||[]).find(z=>z.k===k); if(!cur||cur.miss.join()!==ms.join()){ t.docMiss=(t.docMiss||[]).filter(z=>z.k!==k).concat([{k,season:sn,school:r.school,cls:clsName(r),end:r.end,miss:ms}]); } } } }); }
/* 강사별 평가·이력 칸 (강사 명단에서 펼침) */
/* 점수 내역(11.398): 왼쪽 = 등급 · 합계 · 등급 기준 막대 · 다음 등급까지 · 감점 · 낮은 항목, 오른쪽 = 항목마다 점수 막대(점수 ÷ 배점) · 지금 값 · 만점 기준 */
function scoreCard(t,s,Z){ const G=Object.entries(Z.grade).sort((a,b)=>b[1]-a[1]), tot=s.total, nx=G.slice().reverse().find(([g,c])=>+c>tot), iv=tIvScore(t);
  const I=[['경력',`${t.years??'-'}년`,s.parts.years,Z.w.years,`${Z.w.yearsFull}년 이상이면 만점`],
   ['연수',`${s.th}/${s.need}차시${trainOn()?(s.trainOk?' · 충족':' · <b class="lv-crit">미충족</b>'):''}`,s.parts.train,Z.w.train,trainOn()?`인정 기간 공통과정 ${s.need}차시 이상이면 만점`:'인정 기간이 정해지지 않음 (강사 평가 · 연수 탭)'],
   ['운영 평가',s.ev==null?'평가 없음 · 기본 3점':`평균 ${s.ev.toFixed(1)}점 / 5`,s.parts.eval,Z.w.eval,'운영기관 평가 평균'],
   ['배치 실적',`${s.pl}회`,s.parts.place,Z.w.place,`${Z.w.placeFull}회 이상이면 만점`],
   ['분야',esc(fieldsOf(t).join(', ')||'미등록'),s.parts.field,Z.w.field,'배치 때는 학급 분야와 맞으면 만점'],
   ['서류 제출',s.dm?`미제출 ${s.dm}건`:'미제출 없음',s.parts.docs,Z.w.docs,`수업 서류 미제출 1건당 −1 · 최근 ${Z.pen.years}년, 끝난 수업만`],
   ['면접',iv?`${iv.avg}점 / 100 · ${esc(iv.date||'')} · 심사 ${iv.n}명`:'면접 점수 없음',s.parts.iv||0,+Z.w.iv||0,'최근 면접 심사위원 평균 · 배점은 강사 평가 규정 확정 후 조정']];
  const low=I.filter(x=>x[3]>0&&x[2]/x[3]<0.5).map(x=>x[0]);
  const li=([l,v,sc,mx,c])=>{ const p=mx>0?Math.max(0,Math.min(1,sc/mx)):0;
    return `<li class="sc-r${mx>0?'':' none'}${mx>0&&p>=1?' full':''}"><span class="sc-l">${l}</span><span class="sc-m" aria-hidden="true">${mx>0?`<i style="width:${Math.round(p*100)}%"></i>`:''}</span><span class="sc-v">${mx>0?`<b>${Math.round(sc)}</b><small> / ${mx}</small>`:'<small>배점 없음</small>'}</span><span class="sc-d">${v}<em>${esc(c)}</em></span></li>`; };
  return `<div class="sc"><div class="sc-sum">
    <div class="sc-top"><span class="sc-g tg tg-${s.grade}">${s.grade}</span><span class="sc-tot"><b>${tot}</b><small>/ 100점</small></span></div>
    <div class="sc-bar" role="img" aria-label="합계 ${tot}점, ${s.grade} 등급"><span class="sc-fill" style="width:${Math.max(0,Math.min(100,tot))}%"></span>${G.filter(([g,c])=>+c>0&&+c<100).map(([g,c])=>`<span class="sc-tick" style="left:${+c}%" aria-hidden="true"><i></i>${esc(g)}</span>`).join('')}</div>
    <div class="sc-next">${nx?`<b>${esc(nx[0])}</b> 등급까지 <b>${+nx[1]-tot}점</b>`:'가장 높은 등급입니다'}</div>
    <div class="sc-pen${s.pen?'':' ok'}">${s.pen?`감점 <b>−${s.pen}</b>`:'감점 없음'} · 최근 ${Z.pen.years}년 민원 ${tIssues(t).length}건${s.pen?`<span class="sc-pen-d">대체 −${Z.pen.sub} · 배정 후 취소 −${Z.pen.cancel} · 민원 경미 −${Z.pen.c1} / 중대 −${Z.pen.c2} / 심각 −${Z.pen.c3}</span>`:''}</div>
    ${low.length?`<div class="sc-low"><span>점수가 낮은 항목</span>${low.map(x=>`<em>${x}</em>`).join('')}</div>`:''}
   </div><ul class="sc-list">${I.map(li).join('')}</ul></div>`; }
function instProfRow(t){ const s=tScoreOf(t), Z=tsSet(), u=S.ui, tab=u.iProfTab||'sum';
  const tabs=[['sum','점수 내역'],['cv','이력서'],['train',`연수 이력 ${(t.trainings||[]).length}`],['issue',`민원 ${tIssues(t).length}`],['eval',`운영 평가 ${(t.evals||[]).length}`],['place',`배치 실적 ${tPlaceN(t)}`],['iv',`면접 ${(t.ivScores||[]).length}`]];
  /* 11.458 이력서: 세 사업이 같이 쓰는 강사 명단에서 배치 전에도 이력서를 봄(강사 기록의 이력서 → 없으면 강사서류 학력 · 경력) */
  const body=tab==='cv'?ivInstCvBox(t):tab==='sum'?scoreCard(t,s,Z)
   :tab==='iv'?`<div class="tw"><table class="noenh"><thead><tr><th>면접일</th><th>기관</th><th>심사위원</th><th>합계</th><th>의견</th><th>입력</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>${(t.ivScores||[]).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(x=>`<tr><td class="mono">${esc(x.date||'')}</td><td>${esc(orgShort(x.org||''))}</td><td>${esc(ivJLab(x))}</td><td class="mono" title="${esc((x.items||[]).join(' · '))}"><b>${esc(x.total)}</b></td><td class="small">${esc(x.memo||'')}</td><td class="small muted">${({iv:'면접 심사표',import:'엑셀 등록',manual:'직접 입력'})[x.src]||''} ${esc(x.by||'')}</td><td>${!S.adminOrg||x.org===S.adminOrg?`<button class="btn sm" data-act="ivsdel" data-t="${t.id}" data-v="${esc(x.id)}">삭제</button>`:''}</td></tr>`).join('')||'<tr><td colspan="7" class="muted">면접 점수가 없습니다</td></tr>'}</tbody></table></div><div class="row"><button class="btn sm" data-act="ivsman" data-t="${t.id}">면접 점수 입력</button></div>`
   :tab==='train'?`${t.trainSum?`<div class="small muted">연수 사이트 누적(이전 연도 포함, 참고용): 전체 ${t.trainSum.hours}시간 · ${t.trainSum.count}회 참여 · 최근 ${esc(t.trainSum.last||'')} <span>(${esc(t.trainSum.file||'')})</span></div>`:''}<div class="tw"><table><thead><tr><th>이수일</th><th>연수명</th><th>과정</th><th>차시</th><th>인정</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>${(t.trainings||[]).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(x=>{ const C=Z.train, ok=trainCourseOk(x,C)&&(!C.from||x.date>=C.from)&&(!C.to||x.date<=C.to); return `<tr><td class="mono">${esc(x.date||'')}</td><td>${esc(x.name||'')}</td><td>${esc(x.course||'')}</td><td class="mono">${esc(x.hours)}</td><td>${ok?'<span class="lv-ok">인정</span>':'<span class="muted">기간·과정 외</span>'}</td><td><button class="btn sm" data-act="trdel" data-t="${t.id}" data-v="${x.id}">삭제</button></td></tr>`; }).join('')||'<tr><td colspan="6" class="muted">연수 이력이 없습니다</td></tr>'}</tbody></table></div>
     <div class="row" style="gap:6px;flex-wrap:wrap"><input type="date" id="tr-date" aria-label="이수일"><input id="tr-name" placeholder="연수명" style="flex:1;min-width:160px"><select id="tr-course"><option>공통</option><option>선택</option><option>기타</option></select><input id="tr-hours" type="number" min="0" step="0.5" placeholder="차시" style="width:80px"><button class="btn sm pri" data-act="tradd" data-t="${t.id}">연수 추가</button></div>`
   :tab==='issue'?`<div class="tw"><table><thead><tr><th>일자</th><th>유형</th><th>정도</th><th>학교 · 기관</th><th>내용 · 조치</th><th>입력</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>${tIssues(t).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(x=>`<tr><td class="mono">${esc(x.date||'')}</td><td>${esc(x.kind)}${x.mw?` <span class="chip sm">${esc(MW_SL(x.status))}</span>`:''}</td><td>${x.kind==='대체강사 진행'||x.kind==='배정 후 취소'?'-':esc((ISSUE_LV.find(l=>l[0]===String(x.level))||ISSUE_LV[0])[1])}</td><td>${esc(x.school||'')}</td><td class="small">${esc(x.desc||'')}${x.action?`<div class="muted">조치: ${esc(x.action)}</div>`:''}${x.noPen?' <span class="chip">감점 제외</span>':''}${x.pend?' <span class="chip">처리 중 · 감점 전</span>':''}</td><td class="small muted">${x.auto?'자동':esc(x.by||'')} ${esc(x.at||'')}</td><td class="nowrap">${x.mw?`<button class="btn sm" data-act="mwgo" data-v="${esc(x.id)}">대장에서 보기</button>`:`<button class="btn sm" data-act="isnopen" data-t="${t.id}" data-v="${x.id}">${x.noPen?'감점 포함':'감점 제외'}</button> <button class="btn sm" data-act="isdel" data-t="${t.id}" data-v="${x.id}">삭제</button>`}</td></tr>`).join('')||'<tr><td colspan="7" class="muted">민원 기록이 없습니다</td></tr>'}</tbody></table></div>
     <div class="row" style="gap:8px;align-items:center"><button class="btn sm pri" data-act="mwnew" data-k="inst" data-t="${t.id}">민원 기록 추가</button><span class="small muted">민원 관리 대장에 기록되고, 「종결」하면 이 강사 평가에 반영됩니다.</span></div>`
   :tab==='eval'?`<div class="tw"><table><thead><tr><th>시기</th><th>점수</th><th>의견</th><th>입력</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>${(t.evals||[]).slice().reverse().map(x=>`<tr><td>${esc(x.season||'')}</td><td class="mono">${esc(x.score)}점</td><td class="small">${esc(x.comment||'')}</td><td class="small muted">${esc(x.by||'')} ${esc(x.at||'')}</td><td><button class="btn sm" data-act="evdel" data-t="${t.id}" data-v="${x.id}">삭제</button></td></tr>`).join('')||'<tr><td colspan="5" class="muted">운영 평가가 없습니다 (점수 계산 때 기본 3점)</td></tr>'}</tbody></table></div>
     <div class="row" style="gap:6px;flex-wrap:wrap"><select id="ev-score" aria-label="점수">${[5,4,3,2,1].map(v=>`<option value="${v}">${v}점 ${['','매우 미흡','미흡','보통','우수','매우 우수'][v]}</option>`).join('')}</select><input id="ev-comment" placeholder="의견 (수업 준비, 학교 만족도, 소통 등)" style="flex:1;min-width:200px"><button class="btn sm pri" data-act="evadd" data-t="${t.id}">평가 추가 (${esc(season().name)})</button></div>`
   :`${ihBlock(t)}<div class="small" style="margin-top:10px"><b>확정 배치 기록</b> <span class="muted">(배치 확정 때 자동으로 쌓이는 기록 · 직접 추가 가능)</span></div><div class="tw"><table><thead><tr><th>시기</th><th>사업</th><th>학교 · 기관</th><th>프로그램</th><th>역할</th></tr></thead><tbody>${(t.places||[]).slice().reverse().map(x=>`<tr><td>${esc(x.season||'')}</td><td>${esc(bizOf(x.biz||'anchor').name)}</td><td>${esc(x.school||'')}</td><td>${esc(x.prog||'')}</td><td>${esc(x.role||'')}</td></tr>`).join('')||'<tr><td colspan="5" class="muted">배치 확정 기록이 없습니다 (배치 확정·학교 공개된 학급부터 자동 기록)</td></tr>'}</tbody></table></div>
     <div class="row" style="gap:6px;flex-wrap:wrap"><input id="pl-season" placeholder="시기 (예: 2025 여름방학)"><input id="pl-school" placeholder="학교·기관"><input id="pl-prog" placeholder="프로그램"><select id="pl-role"><option>주강사</option><option>보조강사</option></select><button class="btn sm" data-act="pladd" data-t="${t.id}">이전 실적 추가</button></div>`;
  return `<tr class="iprof"><td colspan="8"><div class="stack iprof-in" style="gap:8px"><div class="row" style="gap:6px;align-items:center"><b>${esc(t.name)} 평가 · 이력</b> ${tGradeChip(t)}<span class="seg2" style="margin-left:8px">${tabs.map(([k,l])=>`<button class="${tab===k?'on':''}" data-act="iproftab" data-v="${k}">${l}</button>`).join('')}</span><button class="btn sm" data-act="iprof" data-t="${t.id}" style="margin-left:auto">닫기</button></div>${body}</div></td></tr>`; }
/* 프로그램 카드 엑셀: 사업·시기별 프로그램 기준정보 일괄 셋팅 */
const PC_H=['프로그램명','분야','운영기관','공급 학급수','대상 학년','주요 활동','교구재','수업 공간','신규','필수 조건','선택 조건'];
/* 강사 상세 「배치 실적」: 기간을 정해 모든 사업 · 모든 시기(학교 · 학교밖, 주강사 · 보조강사) 배치 이력을 서버에서 불러옴 */
function ihBlock(t){ const u=S.ui, F=u.ihFrom||(String(kstNow()).slice(0,4)+'-01-01'), T=u.ihTo||String(kstNow()).slice(0,10), R=(u.ihRes||{})[t.id], DN=['일','월','화','수','목','금','토'];
  const st={final:'확정',fixed:'운영 확정',recruit:'모집 중',wait:'대기'};
  return `<div class="conds"><div class="conds-h"><span>전체 사업 배치 이력</span>${R&&R.list?`<span class="small muted">${R.list.length}건${R.at?` · ${esc(String(R.at).slice(5,16))} 기준`:''}</span>`:''}</div><div style="padding:8px 12px" class="stack small">
   <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">기간 <input type="date" id="ih-from" value="${esc(F)}"> ~ <input type="date" id="ih-to" value="${esc(T)}"><button class="btn sm pri" data-act="ihload" data-t="${t.id}" ${u.ihBusy?'disabled':''}>${u.ihBusy?'불러오는 중…':'불러오기'}</button><span class="muted">모든 사업 · 모든 시기 · 학교와 학교밖 · 주강사와 보조강사 (최대 5분 전 정보)</span></div>
   ${R&&R.err0?`<div class="lv-crit">${esc(R.err0)}</div>`:R&&R.list?(R.list.length?`<div class="tw" style="max-height:360px;overflow:auto"><table class="noenh"><thead><tr><th>사업</th><th>시기</th><th>대상</th><th>학교 · 학급</th><th>프로그램</th><th>역할</th><th>요일 · 시간</th><th>기간</th><th>상태</th></tr></thead><tbody>${R.list.map(x=>`<tr><td class="nowrap">${esc(x.biz)}</td><td class="nowrap">${esc(x.season)}</td><td class="nowrap">${x.out?'학교밖':'학교'}</td><td>${esc(shortSch(x.school))} ${esc(x.room||'')}</td><td>${esc(x.prog)}</td><td class="nowrap">${esc(x.role)}</td><td class="nowrap">${(x.days||[]).map(n=>DN[n]).join('/')} <span class="mono">${x.ts!=null?hm(x.ts)+'~'+hm(x.te):''}</span></td><td class="nowrap mono">${md(x.start)}~${md(x.end)}</td><td class="nowrap">${esc(st[x.status]||x.status||'')}</td></tr>`).join('')}</tbody></table></div>${R.err?`<div class="lv-warn">일부 사업 기록을 읽지 못했습니다: ${esc(R.err)}</div>`:''}`:'<div class="muted">이 기간에 배치된 기록이 없습니다.</div>'):'<div class="muted">「불러오기」를 누르면 기간 안의 전체 배치 이력을 보여 줍니다.</div>'}
  </div></div>`; }
const pcSplit = v => String(v??'').split(/\r?\n|;/).map(x=>x.replace(/^\s*(?:[-•·*]|\d+[.)])\s*/,'').trim()).filter(Boolean);
function pcParse(buf,file){ const wb=XLSX.read(buf,{type:'array'}), out=[];
  wb.SheetNames.forEach(sn=>{ const A=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:''}); const hr=A.slice(0,15).findIndex(r=>r.some(c=>['프로그램명','프로그램'].includes(hKey(c)))); if(hr<0) return; const H=A[hr].map(hKey), col=(...k)=>{ for(const x of k){ const i=H.indexOf(hKey(x)); if(i>=0) return i; } return -1; };
    const C={n:col('프로그램명','프로그램'),f:col('분야','프로그램분야'),o:col('운영기관','공급기관','공급대학','대학'),cap:col('공급학급수','공급학급','학급수'),g:col('대상학년','학년','대상'),a:col('주요활동','활동내용','프로그램내용','활동'),k:col('교구재','교구','준비물'),pl:col('수업공간','활동공간','장소','공간'),nw:col('신규'),rq:col('필수조건','운영조건','학교준비사항','학교 준비 사항'),op:col('선택조건')};
    A.slice(hr+1).forEach(a=>{ const name=String(a[C.n]??'').trim(); if(!name||/예시/.test(name)) return; const g=i=>i>=0?a[i]:'';
      const org=orgByName(String(g(C.o)).trim())||String(g(C.o)).trim()||MY_ORG;
      out.push({name,field:String(g(C.f)).trim(),org,cap:String(g(C.cap)).replace(/\D/g,''),grade:String(g(C.g)).trim(),acts:pcSplit(g(C.a)),kit:String(g(C.k)).trim(),place:String(g(C.pl)).trim(),isNew:/^(o|y|예|신규|○|1|true)$/i.test(String(g(C.nw)).trim()),req:pcSplit(g(C.rq)),opt:pcSplit(g(C.op)),hasCond:C.rq>=0||C.op>=0}); }); });
  if(!out.length) throw new Error('「프로그램명」 머리글이 있는 시트를 찾지 못했습니다. 「프로그램 카드 양식 다운로드」 양식을 써 주세요.');
  const seen={}; out.forEach(x=>{ x.name=cleanPN(x.name)||x.name; x.key=nk(x.name); const ex=progLoose(x.name); x.exist=ex?ex.key:''; x.dupInFile=!!seen[x.key]; seen[x.key]=1; });
  return {file,list:out.filter(x=>!x.dupInFile),dupN:out.filter(x=>x.dupInFile).length}; }
/* 프로그램 카드 한글 파일(hwp · hwpx): 표 칸 글자를 순서대로 읽어 「(내 용)」 칸 앞 7칸 = 프로그램 명·분야·공급대학·차시·공급지역·학급수·대상학년 */
function hwpCells(buf){ const u8=new Uint8Array(buf), CFB=XLSX.CFB;
  if(u8[0]===0x50&&u8[1]===0x4B) return hwpxCells(u8);
  const cf=CFB.read(u8,{type:'array'}), get=n=>{ const i=cf.FullPaths.findIndex(x=>x.replace(/^Root Entry./,'')===n); return i>=0?cf.FileIndex[i]:null; };
  const fh=get('FileHeader'); if(!fh) throw new Error('한글(hwp) 파일이 아닙니다.');
  const prop=fh.content[36]|(fh.content[37]<<8), comp=!!(prop&1);
  if(prop&2) throw new Error('암호가 걸린 한글 파일은 읽을 수 없습니다.');
  if(prop&4) throw new Error('배포용 한글 파일은 읽을 수 없습니다. 일반 문서로 저장해 올려 주세요.');
  const cells=[]; let cur=null;
  for(let s=0;;s++){ const e=get('BodyText/Section'+s); if(!e) break; let d=e.content instanceof Uint8Array?e.content:new Uint8Array(e.content);
    if(comp){ const r=CFB.utils._inflateRaw(d); d=r instanceof Uint8Array?r:new Uint8Array(r); }
    let p=0; const dv=new DataView(d.buffer,d.byteOffset,d.byteLength);
    while(p+4<=d.length){ const h=dv.getUint32(p,true); p+=4; const tag=h&0x3FF; let sz=h>>>20; if(sz===0xFFF){ sz=dv.getUint32(p,true); p+=4; }
      if(tag===72){ cur={t:[]}; cells.push(cur); }
      else if(tag===67){ let t=''; for(let i=0;i+1<sz;i+=2){ const c=dv.getUint16(p+i,true); if(c<32){ if(c===10) t+='\n'; else if(c===9){ t+='\t'; i+=14; } else if(c===13||c===0||(c>=24&&c<=29)){} else if(c===30||c===31) t+=' '; else i+=14; } else t+=String.fromCharCode(c); }
        (cur||(cur={t:[]},cells.push(cur),cur)).t.push(t); }
      p+=sz; } }
  return cells.map(c=>c.t.join('\n').replace(/[-\uDB80-􏰀-\uDFFF]/g,'').trim()); }
function hwpxCells(u8){ const z=XLSX.CFB.read(u8,{type:'array'}), out=[];
  const secs=z.FullPaths.map((p,i)=>[p,z.FileIndex[i]]).filter(([p])=>/Contents\/section\d+\.xml$/i.test(p)).sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true}));
  if(!secs.length) throw new Error('한글(hwpx) 문서 내용을 찾지 못했습니다.');
  secs.forEach(([,f])=>{ const x=new TextDecoder('utf-8').decode(f.content); const re=/<(?:hp:)?tc\b[\s\S]*?<\/(?:hp:)?tc>/g; let m; while((m=re.exec(x))){ const t=m[0].replace(/<(?:hp:)?(?:p)\b[^>]*>/g,'\n').replace(/<(?:hp:)?tab\b[^>]*\/>/g,'\t').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"'); out.push(t.trim()); } });
  return out; }
function hwpCardParse(cells){
  const flat=s=>String(s||'').replace(/\s*\n\s*/g,'').trim();
  const isC=s=>/\(\s*내\s*용\s*\)/.test(s);
  const ci=cells.map((c,i)=>isC(c)?i:-1).filter(i=>i>=0), out=[];
  const dataOf=i=>{ const v=[]; let j=i-1; for(;j>=0&&v.length<7;j--) if(cells[j].trim()&&!isC(cells[j])) v.unshift({s:cells[j],j}); return v; };
  ci.forEach((c,k)=>{ const v=dataOf(c); if(v.length<7) return; const [n,f,o,ses,area,cap,g]=v.map(x=>x.s);
    if(!/\d/.test(cap)) return;
    const endIdx=k+1<ci.length?dataOf(ci[k+1])[0].j:cells.length; const body=cells.slice(c,endIdx).join('\n');
    const sect=(a,b)=>{ const m=body.match(new RegExp(a+'([\\s\\S]*?)'+(b?'(?='+b+')':'$'))); return m?m[1]:''; };
    const items=t=>t.replace(/\s+/g,' ').split(/(?:^|\s)\d+\s*[.)]\s+/).map(x=>x.replace(/^[\s·•-]+|[\s]+$/g,'')).filter(Boolean);
    const acts=items(sect('\\(\\s*내\\s*용\\s*\\)','\\(\\s*우수성\\s*\\)|※\\s*요청사항'));
    const req=items(sect('※\\s*요청사항',null));
    out.push({name:flat(n).replace(/\s+/g,' '),field:flat(f),org:orgByName(o)||flat(o),cap:String(cap).replace(/\D/g,''),grade:flat(g),acts,req,ses:flat(ses),area:flat(area)}); });
  return out; }
const HWP_CG=[['rule',/교차/],['tablet',/태블릿/],['desk',/책상/],['pc',/PC|모니터/i],['gym',/강당|체육관/],['gymFree',/거치|물품이 없는/],['allergy',/알레르기/],['pot',/화분/],['ack',/일반 초등학교 프로그램 과정/]];
/* 요청사항 → 운영 조건: 같은 낱말의 기존 조건은 그대로(학교 답변 유지), 없으면 기본 문구로 새로 */
function hwpConds(req,old){ const out=[], used=new Set(), sp=t=>String(t).replace(/\s/g,'');
  req.forEach(t=>{ const ex=(old||[]).find(c=>sp(c.text)===sp(t)); if(ex){ if(!used.has(ex.id)){ used.add(ex.id); out.push(ex); } return; }
    const gr=x=>HWP_CG.filter(([,re])=>re.test(x)).map(([k])=>k), G=gr(t), free=(old||[]).filter(c=>!used.has(c.id));
    const eq=free.filter(c=>{ const g=gr(c.text); return G.length&&g.length===G.length&&g.every(k=>G.includes(k)); });
    const tok=x=>new Set(String(x).match(/[가-힣A-Za-z0-9]{2,}/g)||[]), sim=(a,b)=>{ const A=tok(a), B=tok(b); let n=0; A.forEach(w=>{ if(B.has(w)) n++; }); return n/Math.max(1,new Set([...A,...B]).size); };
    let hit=eq.length?eq:G.length?free.filter(c=>{ const g=gr(c.text); return g.length&&g.every(k=>G.includes(k)); }):[];
    if(!hit.length){ const best=free.map(c=>[c,sim(c.text,t)]).sort((a,b)=>b[1]-a[1])[0]; if(best&&best[1]>=0.3) hit=[best[0]]; }
    if(hit.length){ hit.forEach(c=>{ used.add(c.id); out.push(c); }); return; }
    const k=G.includes('rule')?'rule':G.includes('tablet')?'tablet':G.includes('desk')&&G.includes('pc')?'deskpc':G.includes('gymFree')?'gymFree':G.includes('pc')?'pc':G.includes('desk')?'desk':G.includes('gym')?'gym':G.includes('allergy')?'allergy':G.includes('pot')?'pot':'';
    out.push(k&&C[k]?C[k]():newCond(t.replace(/\s*필요$/,'').slice(0,120),G.includes('ack')?'ack':'check')); });
  return out; }
function hwpPcParse(buf,file){ const L=hwpCardParse(hwpCells(buf));
  if(!L.length) throw new Error('한글 파일에서 프로그램 카드 표(「프로그램 명 · 분야 · 공급대학 …」과 「(내 용)」 칸)를 찾지 못했습니다.');
  const seen={}, out=L.map(x=>{ x.name=cleanPN(x.name)||x.name; const key=nk(x.name), ex=progLoose(x.name);
    const y={name:ex&&nkl(ex.name)===nkl(x.name)?ex.name:x.name,field:x.field,org:x.org||MY_ORG,cap:x.cap,grade:x.grade,acts:x.acts.slice(0,5),kit:null,place:null,isNew:null,req:x.req,opt:[],hasCond:x.req.length>0,hwp:true,key,exist:ex?ex.key:''}; y.dupInFile=!!seen[key]; seen[key]=1; return y; });
  return {file,list:out.filter(x=>!x.dupInFile),dupN:out.filter(x=>x.dupInFile).length,hwp:true}; }
function pcPendHtml(){ const P=S.ui.pcPend, nw=P.list.filter(x=>!x.exist), up=P.list.filter(x=>x.exist), gone=S.programs.filter(p=>!P.list.some(x=>x.exist===p.key)), used=k=>S.rows.some(r=>r.prog===k||r.origProg===k);
  return `<div class="notice stack" style="gap:6px;margin-bottom:10px"><div><b>${esc(P.file)}</b> · 프로그램 ${P.list.length}개 · 새로 추가 <b>${nw.length}</b> · 내용 바꿈 <b>${up.length}</b>${P.dupN?` · 파일 안 같은 이름 ${P.dupN}개 건너뜀`:''}</div>
   <div class="tw"><table><thead><tr><th>프로그램</th><th>분야</th><th>담당 대학</th><th>공급</th><th>주요 활동</th><th>조건</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>${P.list.map(x=>`<tr><td>${esc(x.name)}${x.isNew?' <span class="chip warn">신규</span>':''}</td><td>${esc(x.field)}</td><td class="small">${esc(orgShort(x.org)||x.org)}</td><td class="mono">${esc(x.cap||'-')}</td><td class="small">${x.acts.slice(0,3).map(esc).join(' / ')}</td><td class="small">${x.hasCond?(x.hwp?`요청사항 ${x.req.length}개`:`필수 ${x.req.length} · 선택 ${x.opt.length}`):'<span class="muted">기존 유지</span>'}</td><td>${x.exist?'<span class="muted small">바꿈</span>':'<span class="lv-ok small">새로</span>'}</td></tr>`).join('')}</tbody></table></div>
   ${gone.length?`<label class="row small" style="gap:6px"><input type="checkbox" id="pc-drop" ${S.ui.pcDrop?'checked':''}> 파일에 없는 기존 프로그램 ${gone.length}개 삭제 <span class="muted">(${gone.map(p=>esc(p.name)+(used(p.key)?' · 학급 있음(안 지움)':'')).join(', ')})</span></label>`:''}
   ${P.hwp?'':''}
   <div class="row"><button class="btn sm pri" data-act="pcapply">반영하기</button><button class="btn sm" data-act="pcno">취소</button></div></div>`; }
function pcApply(){ const P=S.ui.pcPend; let add=0, up=0, del=0;
  /* 같은 문구의 기존 조건은 종류·수량 설정을 그대로 둠 */
  const conds=(x,old)=>{ const o=t=>(old||[]).find(c=>String(c.text).replace(/\s/g,'')===t.replace(/\s/g,'')); return [...x.req.map(t=>o(t)?{...o(t),required:true}:newCond(t,'check')),...x.opt.map(t=>o(t)?{...o(t),required:false}:newCond(t,'check',{required:false}))]; };
  P.list.forEach(x=>{ const ep=x.exist?S.programs.find(q=>q.key===x.exist):null, oc=(ep&&typeof progCard==='function'?progCard(ep):null)||{}, card={acts:x.acts,kit:x.kit??oc.kit??'',place:x.place??oc.place??'',isNew:x.isNew??!!oc.isNew};
    if(x.exist){ const p=S.programs.find(q=>q.key===x.exist); p.name=x.name; if(x.field) p.field=x.field; if(x.org) p.org=x.org; if(x.cap!=='') p.cap=+x.cap; if(x.grade) p.grade=x.grade; p.card=card; if(x.hasCond) p.conds=x.hwp?hwpConds(x.req,p.conds):conds(x,p.conds); up++; }
    else { S.programs.push({key:x.key,name:x.name,field:x.field,org:x.org||MY_ORG,cap:x.cap===''?'':+x.cap,grade:x.grade,aliases:[],conds:x.hwp?hwpConds(x.req,[]):conds(x),card}); add++; } });
  if(S.ui.pcDrop){ const keep=new Set(P.list.map(x=>x.exist||x.key)); const before=S.programs.length; S.programs=S.programs.filter(p=>keep.has(p.key)||S.rows.some(r=>r.prog===p.key||r.origProg===p.key)); del=before-S.programs.length; }
  S.programs.filter(p=>P.list.some(x=>(x.exist||x.key)===p.key)).forEach(p=>{ if(typeof afterCondChange==='function') afterCondChange(p); });
  S.ui.pcPend=null; S.ui.pcDrop=false; return {add,up,del}; }
function pcRowsOut(list){ return list.map(p=>{ const c=progCard(p)||{}; return [p.name,p.field||'',p.org||'',p.cap??'',p.grade||'',(c.acts||[]).join('\n'),c.kit||'',c.place||'',c.isNew?'O':'',(p.conds||[]).filter(x=>x.required!==false).map(x=>x.text).join('\n'),(p.conds||[]).filter(x=>x.required===false).map(x=>x.text).join('\n')]; }); }
/* 기준정보: 평가 기준 · 연수 요건 · 연수 엑셀 */
function tsPanel(){ const Z=tsSet(), u=S.ui, T=S.instructors, n=T.filter(t=>!trainOk(t)).length, num=(id,v,w)=>`<input id="${id}" data-ts="${id}" type="number" min="0" value="${esc(v)}" style="width:${w||70}px">`;
  return `<div class="panel stack"><div class="row" style="gap:6px;align-items:center"><h3>강사 평가 · 연수 <span class="chip sm">사업 공통</span></h3>${qt(['배치 때 강사를 비교하는 점수·등급 기준','100점 = 경력 + 연수 + 운영 평가 + 배치 실적 + 분야 − 이슈 감점','강사 명단 「평가·이력」에서 연수·민원·운영 평가 입력','검토 · 매칭 후보 강사·신청 강사 칩에 등급·점수 표시'])}</div>
   <div class="conds"><div class="conds-h"><span>연수 요건</span>${trainOn()?`<span class="${n?'lv-warn':'lv-ok'}">미충족 ${n}명 / ${T.length}명</span>`:''}</div><div style="padding:10px 12px" class="stack">
    ${(()=>{ const D=u.trDraft||{}, v=k=>D[k]!=null?D[k]:Z.train[k], dirty=Object.keys(D).some(k=>String(D[k])!==String(Z.train[k]??''));
      return `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><span class="small">인정 기간</span><input type="date" id="ts-from" data-trd="from" value="${esc(v('from'))}"> ~ <input type="date" id="ts-to" data-trd="to" value="${esc(v('to'))}"><span class="small">과정</span><input id="ts-course" data-trd="course" value="${esc(v('course'))}" style="width:90px" placeholder="공통"><span class="small">필요</span><input id="ts-need" data-trd="need" type="number" min="0" value="${esc(v('need'))}" style="width:70px"><span class="small">차시 이상</span><button class="btn sm ${dirty?'pri':''}" data-act="trdsave" ${dirty?'':'disabled'}>저장</button>${dirty?'<button class="btn sm" data-act="trdcancel">취소</button><span class="small lv-warn">저장하지 않은 수정이 있습니다</span>':''}</div>`; })()}
    <div class="row" style="gap:8px;align-items:center"><span class="small">미충족 강사</span><span class="st-seg"><button class="${Z.train.mode!=='block'?'on':''}" data-act="tsmode" data-v="warn">경고만 (신청 가능)</button><button class="${Z.train.mode==='block'?'on':''}" data-act="tsmode" data-v="block">주강사 신청 막기</button></span>${qt(['예: 2026년 실적(2026-01-01~2026-12-31)으로 2027년 배치 참여 판단','과정 칸 글자가 연수 이력의 과정에 들어 있으면 인정 (예: 공통)','「주강사 신청 막기」면 미충족 강사는 주강사 신청 불가(서버도 거절)'])}</div>
    ${trxTypeEditor()}
    <div class="row" style="gap:8px;flex-wrap:wrap"><label class="btn sm" for="trfile">연수 이수 명단 엑셀 업로드</label><input id="trfile" type="file" accept=".xlsx,.xls,.csv" hidden><button class="btn sm" data-act="trtpl">양식 다운로드</button><span class="small muted">열: 이름, 연락처, 연수명, 이수일, 차시, 과정</span></div>
    ${u.trPend?trPendHtml():''}</div></div>
   ${trxAdminPanel()}
   <details><summary class="small"><b>배점 · 감점 · 등급 기준</b> <span class="muted">경력 ${Z.w.years} · 연수 ${Z.w.train} · 운영 평가 ${Z.w.eval} · 배치 실적 ${Z.w.place} · 분야 ${Z.w.field} · 서류 제출 ${Z.w.docs} · 면접 ${+Z.w.iv||0}</span></summary><div class="stack small" style="gap:8px;margin-top:8px">
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">배점: 경력 ${num('w-years',Z.w.years,60)} (${num('w-yearsFull',Z.w.yearsFull,50)}년 이상 만점) · 연수 ${num('w-train',Z.w.train,60)} · 운영 평가 ${num('w-eval',Z.w.eval,60)} · 배치 실적 ${num('w-place',Z.w.place,60)} (${num('w-placeFull',Z.w.placeFull,50)}회 이상 만점) · 분야 ${num('w-field',Z.w.field,60)} · 서류 제출 ${num('w-docs',Z.w.docs,60)} (미제출 1건당 −1) · 면접 ${num('w-iv',+Z.w.iv||0,60)} (100점 만점 기준) <span class="${Z.w.years+Z.w.train+Z.w.eval+Z.w.place+Z.w.field+(+Z.w.docs||0)+(+Z.w.iv||0)===100?'muted':'lv-warn'}">합계 ${(+Z.w.years)+(+Z.w.train)+(+Z.w.eval)+(+Z.w.place)+(+Z.w.field)+(+Z.w.docs||0)+(+Z.w.iv||0)}</span></div>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">감점: 대체강사 −${num('p-sub',Z.pen.sub,50)}/회 · 배정 후 취소 −${num('p-cancel',Z.pen.cancel,50)}/회 · 민원 등 경미 −${num('p-c1',Z.pen.c1,50)} · 중대 −${num('p-c2',Z.pen.c2,50)} · 심각 −${num('p-c3',Z.pen.c3,50)} · 최근 ${num('p-years',Z.pen.years,50)}년</div>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">등급: S ${num('g-S',Z.grade.S,55)}점 이상 · A ${num('g-A',Z.grade.A,55)} · B ${num('g-B',Z.grade.B,55)} · C ${num('g-C',Z.grade.C,55)} · 나머지 D <button class="btn sm" data-act="tsreset">기본값으로</button></div></div></details></div>`; }
function trPendHtml(){ const P=S.ui.trPend, L=P.list, nNew=L.filter(x=>x.tid&&!x.dup&&!x.upd).length, nUpd=L.filter(x=>x.tid&&x.upd).length, nNo=L.filter(x=>!x.tid).length;
  const names={}; L.forEach(x=>{ const g=names[x.tname]=names[x.tname]||{n:0,auto:x.auto}; g.n++; }); const auto=Object.values(names).some(g=>g.auto);
    const rowsC=Object.keys(names).sort((a,b)=>{ const ca=trCourseOf(P,{tname:a,course:L.find(x=>x.tname===a).course}), cb=trCourseOf(P,{tname:b,course:L.find(x=>x.tname===b).course}); return (ca==='공통')-(cb==='공통')||a.localeCompare(b,'ko'); }).map(nm=>{ const cur=trCourseOf(P,L.find(x=>x.tname===nm));
    return `<tr><td>${esc(nm)}</td><td class="num">${names[nm].n}</td><td>${names[nm].auto?`<select data-trc="${esc(nm)}" aria-label="${esc(nm)} 과정 구분"><option value="공통" ${cur==='공통'?'selected':''}>공통과정</option><option value="프로그램" ${cur!=='공통'?'selected':''}>프로그램 연수</option></select>`:esc(cur)}</td></tr>`; }).join('');
  return `<div class="notice stack" style="gap:8px"><div><b>${esc(P.file)}</b> · ${L.length}건 읽음 · 강사 ${new Set(L.map(x=>x.name+'|'+digits(x.phone))).size}명</div>
   <div class="row small" style="gap:12px;flex-wrap:wrap"><span>새로 넣을 이력 <b>${nNew}</b>건</span><span>시간 · 과정이 바뀐 이력 <b>${nUpd}</b>건 (고쳐 넣음)</span><span class="muted">같은 이력 ${P.dup||0}건 (건너뜀)</span>${nNo?`<span class="lv-warn">명단에 없는 ${nNo}건 (반영 안 함)</span>`:''}</div>
   ${auto?`<details open><summary class="small"><b>연수명별 과정 구분</b> · 운영 프로그램 이름과 같으면 「프로그램 연수」, 나머지는 「공통과정」으로 골랐습니다. 다르면 바꿔 주세요.</summary><div class="tw" style="max-height:320px;overflow:auto;margin-top:6px"><table class="noenh"><thead><tr><th>연수명</th><th class="num">건수</th><th style="width:150px">과정 구분</th></tr></thead><tbody>${rowsC}</tbody></table></div></details>`:''}
   ${nNo?`<details><summary class="small">명단에 없는 사람 보기</summary><div class="small">${L.filter(x=>!x.tid).map(x=>`${esc(x.name)} ${esc(x.phone)} · ${esc(x.tname)}`).join('<br>')}</div></details>`:''}
   <div class="row"><button class="btn sm pri" data-act="trapply" ${nNew+nUpd?'':'disabled'}>${nNew+nUpd}건 반영하기</button><button class="btn sm" data-act="trno">취소</button></div></div>`; }
/* 연수 과정 구분: 연수명이 우리 프로그램 이름이면 그 프로그램(과목별) 연수, 아니면 공통과정. 미리 보기에서 연수명별로 바꿀 수 있음(P.cmap) */
function trCourseGuess(tname){ const nz=v=>String(v||'').replace(/\([^)]*\)|[\s·!?.,'"]/g,'').toLowerCase(), t=nz(tname); if(!t) return '공통';
  const P=(S.programs||[]).filter(p=>p&&p.name&&nz(p.name).length>=3); return P.some(p=>nz(p.name)===t||t.includes(nz(p.name))||nz(p.name).includes(t))?'프로그램':'공통'; }
const trCourseOf = (P,x) => (P.cmap&&P.cmap[x.tname]!=null)?P.cmap[x.tname]:x.course;
function trParse(buf,file){ const head=new TextDecoder('utf-8').decode(new Uint8Array(buf).slice(0,2000));
  if(/Excel Workbook Frameset/i.test(head)) throw new Error('이 파일은 웹페이지 형식(.xls)이라 내용이 따로 저장된 폴더가 있어야 열립니다. 엑셀에서 연 뒤 「다른 이름으로 저장 → Excel 통합 문서(.xlsx)」로 저장해서 올려 주세요.');
  const wb=XLSX.read(buf,{type:'array',cellDates:true}), out=[]; let dup=0;
  wb.SheetNames.forEach(sn=>{ const A=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:''}); let hr=A.findIndex(r=>r.some(c=>['이름','성명','강사명'].includes(hKey(c)))); if(hr<0) return; const H=A[hr].map(hKey), col=(...k)=>{ for(const x of k){ const i=H.indexOf(hKey(x)); if(i>=0) return i; } return -1; };
    const C={n:col('이름','성명','강사명'),p:col('연락처','휴대폰','휴대폰번호','전화번호'),t:col('연수명','참여연수명','과정명','교육명'),d:col('이수일','참여연수날짜','이수일자','교육일','일자','날짜'),h:col('차시','참여연수시간','연수시간','이수차시','시간','이수시간'),c:col('과정','연수분야구분','과정구분','구분'),ty:col('연수유형구분','연수유형'),tot:col('전체연수시간','연수시간 합계','연수시간합계'),cnt:col('연수참여수'),last:col('최근연수참여일')};
    A.slice(hr+1).forEach(a=>{ const name=String(a[C.n]||'').trim(); if(!name) return; const phone=String(C.p>=0?a[C.p]:'').trim(), d=xIso(C.d>=0?a[C.d]:'')||'', hours=+String(C.h>=0?a[C.h]:'').replace(/[^\d.]/g,'')||0;
      const nn=v=>String(v??'').replace(/\([^)]*\)/g,'').replace(/\s|강사$|선생님$/g,''), t=S.instructors.find(x=>nn(x.name)===nn(name)&&(!phone||phonesOf(x.phone).some(p=>phonesOf(phone).includes(p))));
      const tname=String(C.t>=0?a[C.t]:'').trim()||'공통과정 연수', cRaw=String(C.c>=0?a[C.c]:'').trim(), course=cRaw||trCourseGuess(tname), z=t&&(t.trainings||[]).find(z=>z.name===tname&&z.date===d);
      const isDup=!!z&&(+z.hours||0)===hours&&(z.course||'')===course, upd=!!z&&!isDup; if(isDup) dup++;
      out.push({name,phone,tid:t?t.id:'',tname,date:d,hours,course,auto:!cRaw,type:C.ty>=0?String(a[C.ty]||'').trim():'',dup:isDup,upd,sum:C.tot>=0?{hours:+String(a[C.tot]).replace(/[^\d.]/g,'')||0,count:C.cnt>=0?+String(a[C.cnt]).replace(/\D/g,'')||0:0,last:C.last>=0?xIso(a[C.last])||'':''}:null}); }); });
  if(!out.length) throw new Error('「이름」(또는 강사명) 머리글이 있는 연수 명단을 찾지 못했습니다.');
  return {file,list:out,dup}; }
/* 같은 학급 후보 강사 비교 */
/* 강사 화면: 본인 연수 이수 현황 (요건이 설정된 경우만) */
/* 강사 화면 연수 목록: 인정된 연수(연수명 · 날짜 · 차시, 합계)와 인정 안 된 연수(이유: 과정 · 기간). 합계는 trainHours와 같은 규칙 */
function tTrainList(t,fold){ const C=tsSet().train, L=(t.trainings||[]).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  const inR=x=>(!C.from||String(x.date||'')>=C.from)&&(!C.to||String(x.date||'')<=C.to), ok=L.filter(x=>trainCourseOk(x,C)&&inR(x)), no=L.filter(x=>!(trainCourseOk(x,C)&&inR(x)));
  const dt=v=>{ const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})/); if(!m) return ''; const y=+m[1], cy=new Date().getFullYear(); return `${y!==cy?String(y).slice(2)+'. ':''}${+m[2]}. ${+m[3]}.`; };
  const crs=C.course||'공통', isC=/공통/.test(crs), why=x=>!trainCourseOk(x,C)?(isC?'프로그램 연수 (공통과정만 인정)':`「${crs}」 과정만 인정`):'인정 기간 밖';
  const sum=ok.reduce((a,x)=>a+(+x.hours||0),0), row=(x,w)=>`<div class="trs-r"><span class="trs-n">${esc(x.name||'')}</span><span class="trs-d">${dt(x.date)}</span><span class="trs-v">${+x.hours||0}</span>${w?`<span class="trs-w">${esc(w)}</span>`:''}</div>`;
  if(!L.length) return `<div class="small muted" style="margin-top:8px">등록된 연수 이력이 없습니다.</div>`;
  const hd=`<div class="trs-h"><span>인정된 연수</span><span class="trs-c">${ok.length}건 · ${sum}차시${fold?' · 펼치기':''}</span></div>`, body=ok.length?`<div class="trs-r th"><span>연수명</span><span style="text-align:right">날짜</span><span style="text-align:right">차시</span></div>${ok.map(x=>row(x)).join('')}<div class="trs-sum"><span>합계</span><span>${sum}차시</span></div>`:'<div class="trs-r"><span class="muted">아직 인정된 연수가 없습니다</span></div>';
  return (fold?`<details class="trs"><summary>${hd}</summary>${body}</details>`:`<div class="trs">${hd}${body}</div>`)
   +(no.length?`<details class="trs gr2"><summary><div class="trs-h gr"><span>인정 안 된 연수</span><span class="trs-c">${no.length}건 · 펼치기</span></div></summary>${no.map(x=>row(x,why(x))).join('')}</details>`:''); }
function tTrainBanner(t){ if(!trainOn()) return ''; const Z=tsSet().train, h=trainHours(t), need=+Z.need||0, ok=h>=need, pct=need?Math.min(100,Math.round(h/need*100)):100;
  const d=v=>{ const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})/); return m?`${+m[1]}. ${+m[2]}. ${+m[3]}.`:''; }, rng=`${d(Z.from)} ~ ${d(Z.to)}`, crs=Z.course||'공통';
  const isCommon=/공통/.test(crs), scope=isCommon?'역량 강화 공통 과정':`「${crs}」 과정`;
  const tag=ok?'<span class="trb-tag ok">충족</span>':Z.mode==='block'?'<span class="trb-tag bad">미충족 · 주강사 신청 불가</span>':'<span class="trb-tag warn">미충족 · 배치 때 참고</span>';
  if(ok) return `<div class="trb ok"><div class="row between" style="gap:8px"><span><b>연수 이수 현황</b> <span class="muted">${h} / ${need}차시</span></span>${tag}</div>${tTrainList(t,true)}<div class="small muted" style="margin-top:3px">${esc(rng)} · ${esc(scope)}만 인정${isCommon?' (프로그램별 내용 연수(과목별) 제외)':''}</div></div>`;
  return `<div class="trb ${Z.mode==='block'?'bad':'warn'}"><div class="row between" style="gap:8px;align-items:center"><b>연수 이수 현황</b>${tag}</div>
   <div class="trb-num"><b>${h}</b> <span class="muted">/ ${need}차시 이수</span></div><div class="trb-bar"><i style="width:${pct}%"></i></div>
   <table class="trb-t"><tr><th>인정 기간</th><td>${esc(rng)}</td></tr><tr><th>인정 범위</th><td><b>${esc(scope)}</b> 연수만 인정${isCommon?'<div class="trb-no">프로그램별 내용 연수(과목별)는 포함되지 않습니다</div>':''}</td></tr></table>
   ${tTrainList(t,false)}
   <div class="small muted" style="margin-top:6px">이수 이력이 빠져 있으면 운영 담당자에게 알려 주세요.</div></div>`; }
/* 비교 표 「현재 배치」: 이번 시기 맡은 학급 수 · 차시 수(모든 사업, 이 학급 제외). 이 학급과 요일·시간이 겹치면 「겹침」. 자세한 목록은 마우스를 올리면 */
function cmpLoad(t,r,M){ const L=((M||ldItems()).get(t.id)||[]).filter(o=>o.r.id!==r.id&&o.r.id!=='x_'+r.id); if(!L.length) return '<span class="muted">없음</span>';
  const rd=new Set(classDays(r)), hit=o=>{ const y=o.r; return !sameBun(y,r)&&r.ts!=null&&y.ts!=null&&r.ts<y.te&&y.ts<r.te&&classDays(y).some(d=>rd.has(d)); };
  let ses=0, unk=false; L.forEach(o=>{ const pd=+o.r.perDay||0; if(!pd) unk=true; ses+=classDays(o.r).length*pd; });
  const nm=L.filter(o=>o.role==='주강사').length, na=L.length-nm, cl=L.some(hit);
  const tip=L.map(o=>`${o.me?'':o.bizName+' · '}${shortSch(o.r.school||'')}${o.prog?' · '+o.prog:''} · ${daysTxt(o.r.days||[])} ${o.r.ts!=null?hm(o.r.ts)+'~'+hm(o.r.te):''} (${o.role==='주강사'?'주':'보조'})${hit(o)?' · 이 학급과 겹침':''}`).join('\n');
  return `<span title="${esc(tip)}" style="cursor:help"><b>${L.length}학급 · ${ses}${unk?'+':''}차시</b> <span class="muted small">(주 ${nm}${na?' · 보 '+na:''})</span></span>${cl?' <span class="chip x sm">겹침</span>':''}`; }
/* 강사서류 프로필(생년월일 · 학력 · 경력 · 자격): 신청자 비교 때 고른 강사만 강사서류 서버에서 받아 둠. 호서대 계정만(대학 계정은 강사서류에 접근하지 않음) */
const DOC_PF={map:{},busy:null,err:'',at:0};
const pfOn = () => !!window.DOCS_API;
function docProfLoad(ids){ if(!pfOn()||DOC_PF.busy) return; const need=ids.filter(id=>!(id in DOC_PF.map)); if(!need.length) return;
  const who=need.map(id=>{ const t=S.instructors.find(x=>x.id===id)||{}; return {id, name:String(t.name||'').replace(/\s/g,''), tel4:digits(t.phone).slice(-4)}; });
  DOC_PF.busy=docsCall('profiles',{who}).then(j=>{ const P=j.profiles||{}; need.forEach(id=>{ DOC_PF.map[id]=P[id]||false; }); DOC_PF.err=''; DOC_PF.at=now(); })
    .catch(e=>{ DOC_PF.err=e&&e.message||String(e); need.forEach(id=>{ DOC_PF.map[id]=null; }); }).finally(()=>{ DOC_PF.busy=null; bgRender(); }); }
const pfOf = t => DOC_PF.map[t.id];
const pfAge = b => { if(!b) return null; const [y,m,d]=b.split('-').map(Number), [Y,M,D]=kstNow().slice(0,10).split('-').map(Number); return Y-y-((M<m||(M===m&&D<d))?1:0); };
/* 최종 학력: 대학원 > 대학교 > 전문대 > 고교 순으로 가장 높은 줄 */
const pfEduTop = P => { const rk=x=>{ const t=(x.school||'')+(x.major||''); return /대학원|석사|박사/.test(t)?4:/대학교|학사/.test(t)?3:/대학/.test(t)?2:/고등|고교/.test(t)?1:0; }; return (P.edu||[]).slice().sort((a,b)=>rk(b)-rk(a))[0]; };
const pfEduTxt = e => e?[e.school,e.major].filter(Boolean).join(' '):'';
const pfCarTxt = c => [c.place,c.note].filter(Boolean).join(' ');
function pfCell(t){ if(!pfOn()) return ''; const P=pfOf(t); if(P===undefined||(P===null&&DOC_PF.busy)) return '<span class="muted small">불러오는 중…</span>'; if(P===null) return '<span class="muted small">불러오지 못함</span>'; if(!P) return '<span class="muted small">강사서류 없음</span>';
  const e=pfEduTop(P), C=P.career||[]; if(!e&&!C.length) return '<span class="muted small">학력·경력 미입력</span>';
  const ct=C.slice(0,2).map(pfCarTxt).join(' · ')+(C.length>2?` 외 ${C.length-2}`:''), all=[e?pfEduTxt(e):'',...C.map(pfCarTxt)].filter(Boolean).join('\n');
  return `<div class="cmp-pf" title="${esc(all)}">${e?`<div class="e">${esc(pfEduTxt(e))}</div>`:''}${C.length?`<div class="c small muted">${esc(ct)}</div>`:''}</div>`; }
function tCompareHtml2(r, ids0, mode, opt){ opt=opt||{}; const AS=mode==='asst', ids=ids0||Object.keys(S.ui.cmpSel||{}).filter(k=>S.ui.cmpSel[k]); if(ids.length<(ids0?1:2)) return '';
  const asCl=t=>(t.id===r.inst?[{hard:true}]:[]).concat(conflictsFor(t.id,r,true).filter(x=>x.hard)), sibOf=t=>!asApps(r).some(a=>a.tid===t.id)&&(r.status==='final'?asSibApps(r):[]).find(a=>a.tid===t.id);
  const L=ids.map(id=>S.instructors.find(t=>t.id===id)).filter(Boolean).map(t=>({t,s:tScoreOf(t,r),cl:AS?asCl(t):teacherClash(t.id,r)})).sort((a,b)=>b.s.total-a.s.total), best=L[0].s.total;
  const LDM=ldItems(); docProfLoad(L.map(x=>x.t.id));
  const sc=(x,k)=>`title="점수 ${Math.round(x.s.parts[k])}"`;
  /* 이름 아래: 출생 연도 · 유형 (보조강사 비교는 신청 상태도) */
  const MN0=mode==='main', sub=x=>{ const P=pfOf(x.t), b=P&&P.birth, mm=MN0?(r.apps||[]).find(a=>a.tid===x.t.id):null, mp=mm?[asAtMd(mm.at)?asAtMd(mm.at)+' 신청':'',mRnd()==='all'&&mOld(mm)?(mm.round?esc(mm.round):'이전 모집'):''].filter(Boolean).join(' · '):'', me=AS?asApps(r).find(a=>a.tid===x.t.id):null, ap=MN0?mp:AS?(me?[asAtMd(me.at)?asAtMd(me.at)+' 신청':'',asRnd()==='all'&&asOld(me)?'이전 모집':''].filter(Boolean).join(' · '):sibOf(x.t)?`같은 시간 ${clsName(sibOf(x.t).from)} 신청`:'미신청'):''; return [b?b.slice(0,4)+'년생':'', tKind(x.t)||'', ap].filter(Boolean).map(esc).join(' · '); };
  const rowsD=[['등급',x=>`${tGradeChip(x.t,r)}${x.s.fieldOk?'':'<div class="small muted">분야 외</div>'}`],
    ['경력',x=>`<span ${sc(x,'years')}>${x.t.years??'-'}년</span>`],
    ['연수',x=>`<span ${sc(x,'train')}>${x.s.th}/${x.s.need}</span>${trainOn()?(x.s.trainOk?'<div class="small lv-ok">충족</div>':'<div class="small lv-crit">미충족</div>'):''}`],
    ['평가 · 민원',x=>{ const I=tIssues(x.t); return `<span ${sc(x,'eval')}>${x.s.ev==null?'<span class="muted">평가 없음</span>':x.s.ev.toFixed(1)+'점'}</span><div class="small ${I.length?'lv-crit':'muted'}" title="${esc(I.slice(-3).map(z=>z.kind).join(', '))}">민원 ${I.length}${I.length?` · −${x.s.pen}`:''}</div>`; }],
    ['배치',x=>`<span ${sc(x,'place')}>실적 ${x.s.pl}회</span><div class="small">${cmpLoad(x.t,r,LDM).replace('<span class="muted">없음</span>','<span class="muted">현재 없음</span>')}${(()=>{ if(AS) return x.cl.length&&!/겹침/.test(cmpLoad(x.t,r,LDM))?' <span class="chip x sm">겹침</span>':''; const n=x.cl.filter(o=>!o.mine&&o.x).length; return n?` <span class="chip sm" title="${esc(x.cl.filter(o=>!o.mine&&o.x).map(o=>shortSch(o.x.school)+' '+clsName(o.x)).join('\n'))}">같은 시간 다른 신청 ${n}</span>`:''; })()}</div>`]];
  if(pfOn()) rowsD.push(['학력 · 주요 경력',x=>pfCell(x.t)]);
  const MN=mode==='main', closeAct=opt.close||(AS?'ascmp':MN?'mcmp':'cmpclear'), title=(AS?'보조강사 신청자':MN?'주강사 신청자':'강사')+(ids.length===1&&(AS||MN)?' 정보':' 비교');
  const btn=x=>AS?`<button class="btn sm ${r.asst===x.t.id?'danger':'pri'}" data-act="${r.asst===x.t.id?'asunpick':'aspick'}" data-id="${r.id}" data-t="${x.t.id}" ${r.asst===x.t.id||!x.cl.length?'':'disabled title="같은 시간 다른 수업에 배정돼 있습니다"'}>${r.asst===x.t.id?'보조 해제':'보조강사로 가배치'}</button>`
    :`<button class="btn sm ${r.inst===x.t.id?'danger':'pri'}" data-act="${r.inst===x.t.id?'uninst':'assign'}" data-id="${r.id}" data-t="${x.t.id}">${r.inst===x.t.id?'주강사 해제':'주강사로'}</button>`;
  const det=S.ui.cmpDet&&S.ui.cmpDet.r===r.id?L.find(x=>x.t.id===S.ui.cmpDet.t):null;
  return `<div class="panel stack tcmp noenh"><div class="row between"><b>${title}${AS||MN?` · ${esc(bizOf(rowBiz(r)).name)}${rowBiz(r)==='anchor'&&orgOfRow(r)!=='미지정'?`(${esc(orgShort(orgOfRow(r)))})`:''} · ${esc(shortSch(r.school))} ${esc(clsName(r))}${(prog(r.prog)||{}).name?` · ${esc(prog(r.prog).name)}`:''}`:''} (${L.length}명)</b><button class="btn sm" data-act="${closeAct}" data-id="${r.id}">${opt.close?'닫기':AS||MN?(ids.length===1?'닫기':'비교 닫기'):'비교 해제'}</button></div><div class="tw"><table class="cmpt"><thead><tr><th>강사</th>${rowsD.map(([l])=>`<th class="nowrap">${l}</th>`).join('')}<th><span class="sr-only">관리</span></th></tr></thead><tbody>${L.map(x=>`<tr class="${L.length>1&&x.s.total===best?'best':''}"><th scope="row"><span class="nowrap">${esc(x.t.name)} ${vendorChip(x.t)}${tBanChip(x.t)}${opt.me===x.t.id?' <span class="muted small">(이 강사)</span>':''}${L.length>1&&x.s.total===best?' <span class="chip ok sm">최고점</span>':''}</span>${sub(x)?`<div class="small muted nowrap" style="font-weight:400">${sub(x)}</div>`:''}</th>${rowsD.map(([,f])=>`<td>${f(x)}</td>`).join('')}<td class="nowrap" style="text-align:right"><button class="btn sm ghost" data-act="cmpdet" data-id="${r.id}" data-t="${x.t.id}">상세</button> ${btn(x)}</td></tr>`).join('')}</tbody></table></div>${det?cmpDetHtml(det,r):''}</div>`; }
/* 신청자 상세 창: 강사서류 프로필 + 점수 구성 + 배치 */
function cmpDetHtml(x,r){ const t=x.t, s=x.s, P=pfOf(t), I=tIssues(t), age=P&&P.birth?pfAge(P.birth):null, ln=(a,f)=>(a||[]).map(f).filter(Boolean).map(v=>`<div>${esc(v)}</div>`).join('');
  const kv=(k,v)=>v?`<dt>${k}</dt><dd>${v}</dd>`:'';
  const pfMsg=!pfOn()?'':P===undefined||(P===null&&DOC_PF.busy)?'강사서류 자료를 불러오는 중…':P===null?'강사서류 자료를 불러오지 못했습니다'+(DOC_PF.err?' · '+esc(DOC_PF.err):''):!P?'강사서류에 이 강사 자료가 없습니다':'';
  return `<div class="cs-modal" role="dialog" aria-modal="true" aria-label="${esc(t.name)} 강사 상세" data-act="cmpdetx" data-self="1"><div class="cs-mbox stack" style="gap:10px;max-width:600px;max-height:86vh;overflow:auto">
   <div class="row between"><b style="font-size:16px">${esc(t.name)} <span class="muted small" style="font-weight:400">${esc([tKind(t),s.grade+' '+s.total+'점'].filter(Boolean).join(' · '))}</span></b><button class="btn sm" data-act="cmpdetx">닫기</button></div>
   <dl class="kv small">
    ${kv('연락처',[...new Set(String(t.phone||'').split(/[,\/]|\s{2,}/).map(v=>v.trim()).filter(Boolean))].map(v=>`<a class="tel" href="tel:${esc(v.replace(/[^0-9+]/g,''))}">${esc(fmtPhone1(v))}</a>`).join(' · ')+(t.email?` <span class="muted">·</span> <a href="mailto:${esc(t.email)}">${esc(t.email)}</a>`:'')||'<span class="muted">미등록</span>')}
    ${kv('생년월일',P&&P.birth?`${esc(P.birth.replace(/-/g,'. ').replace(/^(\d{4})\. 0?(\d+)\. 0?(\d+)$/,'$1. $2. $3.'))}${age!=null?` (만 ${age}세)`:''}`:'')}
    ${kv('지역',esc(t.region||''))}
    ${kv('교육 경력',`${t.years??'-'}년`)}
    ${P?kv('학력',ln(P.edu,e=>[e.period,e.school,e.major].filter(Boolean).join(' · '))||'<span class="muted">미입력</span>'):''}
    ${P?kv('경력',ln(P.career,c=>[c.period,c.place,c.note].filter(Boolean).join(' · '))||'<span class="muted">미입력</span>'):''}
    ${P?kv('자격',ln(P.cert,c=>[c.name,c.issuer,c.date].filter(Boolean).join(' · '))||'<span class="muted">없음</span>'):''}
    ${kv('연수',`${s.th}/${s.need}차시${trainOn()?(s.trainOk?' · 충족':' · 미충족'):''}`)}
    ${kv('운영 평가',s.ev==null?'없음':s.ev.toFixed(1)+'점')}
    ${kv('민원',I.length?esc(I.map(z=>z.kind+(z.date?' '+z.date:'')).join(', '))+` (−${s.pen})`:'없음')}
    ${kv('배치',`실적 ${s.pl}회 · 현재 ${cmpLoad(t,r,ldItems()).replace(/<span class="muted">없음<\/span>/,'없음')}`)}
    ${kv('점수 구성',`경력 ${Math.round(s.parts.years)} · 연수 ${Math.round(s.parts.train)} · 평가 ${Math.round(s.parts.eval)} · 배치 ${Math.round(s.parts.place)} · 분야 ${Math.round(s.parts.field)} · 서류 ${Math.round(s.parts.docs)}${s.pen?` · 민원 −${s.pen}`:''}`)}
   </dl>
   ${pfMsg?`<div class="small muted">${pfMsg}</div>`:P?'<div class="small muted">생년월일 · 학력 · 경력 · 자격은 강사가 강사서류에 낸 자료입니다.</div>':''}
  </div></div>`; }
const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v||'').trim());
function tLoginRead(){ const v=id=>((document.getElementById(id)||{}).value||'').trim(), name=v('tl-name'), phone=v('tl-phone'), pin=v('tl-pin');
  S.ui.tlName=name; S.ui.tlPhone=phone; S.ui.tlErr=null;
  if(!name||digits(phone).length<9) return {err:'이름과 연락처를 입력해 주세요'};
  if(!/^\d{6,12}$/.test(pin)) return {err:'비밀번호는 숫자 6~12자리로 입력해 주세요'};
  return {name,phone,pin}; }
function tGuard(){ if(S.ui.tDenied) return teacherDenied(); if(S.ui.tSignup&&tRoleA()&&!S.ui.tAuth) return asstSignupForm(); const t=S.instructors.find(x=>x.id===S.ui.tAuth); if(!t&&S.ui.tBoot) return `<div class="panel tboot" role="status" aria-live="polite"><span class="spin" aria-hidden="true"></span> 불러오는 중…</div>`; if(!t) return teacherGate(); S.ui.teacher=t.id;
  const nd=tNeed(t); if(nd.manual||nd.email||nd.fields||nd.kind||nd.years||nd.car) return teacherInfoForm(t,nd); return ''; }
/* 사전 등록 명단에 이메일·분야가 빠진 강사: 처음 한 번 채우면 강사 명단(DB)에 바로 저장 */
/* 강사 첫 확인 화면 (11.495): 로그인 뒤 빠진 정보가 있으면 포털 메뉴 대신 이 화면 하나. 빠진 항목만 차례대로, 오류는 그 칸 아래에 */
function teacherInfoForm(t,nd){
  const g=S.ui.tInfo=S.ui.tInfo||{email:'',fields:[],agree:false,kind:'',years:''}, E=S.ui.tInfoErr||{}, busy=!!S.ui.tInfoBusy;
  const info=['kind','years','fields','email','car'].filter(k=>nd[k]), left=info.filter(k=>k==='kind'?!T_KINDS.includes(g.kind):k==='years'?!/^\d{1,2}$/.test(String(g.years)):k==='fields'?!(g.fields||[]).length:k==='email'?!(emailOk(g.email)&&g.agree):!(g.car==='yes'||g.car==='no')).length;
  const err=k=>E.k===k?`<p class="tg-err" id="tge-${k}" role="alert">${esc(E.m)}</p>`:'', db=k=>E.k===k?` aria-describedby="tge-${k}" aria-invalid="true"`:'';
  const steps=[nd.manual?['매뉴얼 확인',!!g.manual]:null,info.length?[`강사 정보${left?` · ${left}개 남음`:''}`,!left]:null,['시작',false]].filter(Boolean), cur=steps.findIndex(x=>!x[1]);
  return `<section class="tgf" aria-labelledby="tg-h">
   <ol class="tg-st" aria-label="처음 한 번 확인 진행">${steps.map(([l,d],i)=>`<li class="${d?'dn':i===cur?'on':''}"${i===cur?' aria-current="step"':''}>${d?'<span class="sr-only">완료, </span>':''}${esc(l)}</li>`).join('')}</ol>
   <div><h1 id="tg-h">${esc(t.name)} 강사님, 시작 전에 한 번만 확인해 주세요</h1><p class="tg-sub">선발 강사 명단에서 확인되었습니다. 아래 내용을 마치면 강사 포털 홈으로 이동하고, 다음부터는 이 화면이 나오지 않습니다.</p></div>
   ${nd.manual?`<div class="tg-sec${E.k==='manual'?' bad':''}"><h2>강사 사용 매뉴얼 <i>필수</i></h2>
     <div class="tg-row">${(()=>{ const L=manualLinks(); return `<a class="btn pri" href="${esc(L.view)}" target="_blank" rel="noopener">매뉴얼 보기 ${ico('ext')}</a>${L.dl?`<a class="btn" href="${esc(L.dl)}" target="_blank" rel="noopener" download>다운로드 ${ico('down')}</a>`:''}`; })()}</div>
     <p class="tg-sub">신청 일정, 확인 문항, 배치 확정 후 취소 기준이 담겨 있습니다. 매뉴얼을 확인하지 않아 생긴 신청 누락이나 일정 착오는 운영기관에서 따로 조정해 드리기 어렵습니다.</p>
     <label class="tg-ck"><input type="checkbox" id="tinfo-manual" ${g.manual?'checked':''}${db('manual')}><span>강사 사용 매뉴얼을 확인했습니다.</span></label>${err('manual')}</div>`:''}
   ${info.length?`<div class="tg-sec${['kind','years','fields','email','agree','car'].includes(E.k)?' bad':''}"><h2>강사 정보 <i>필수</i></h2>
    ${nd.kind?`<fieldset class="tg-f"${db('kind')}><legend>강사 유형 <span>(현재 주된 활동 기준)</span></legend><div class="tg-rad">${T_KINDS.map(k=>`<label><input type="radio" name="tinfo-kind" data-tinfok="${k}" ${g.kind===k?'checked':''}><span><b>${k}</b><small>${T_KIND_DESC[k]}</small></span></label>`).join('')}</div>
      <p class="tg-sub">사회 · 교육 활동 경력이 있으면서 대학에 재학 중이신 분은 「전문강사」를 골라 주세요.</p>${err('kind')}</fieldset>`:''}
    ${nd.years?`<label class="tg-f"><span class="tg-l">교육 관련 경력 연수</span><span class="tg-yr"><input id="tinfo-years" type="number" min="0" max="60" step="1" inputmode="numeric" value="${esc(g.years)}" placeholder="예: 3…"${E.k==='years'?' class="fneed"':''}${db('years')}> 년</span><span class="tg-sub">학교 · 기관 수업, 방과후 · 돌봄 강의 등 (없으면 0)</span>${err('years')}</label>`:''}
    ${nd.fields?`<fieldset class="tg-f"${db('fields')}><legend>맡을 수 있는 분야 <span>(여러 개 고를 수 있습니다)</span></legend><div class="tg-chips">${INST_FIELDS.map(f=>`<label class="tg-chip"><input type="checkbox" data-tinfof="${esc(f)}" ${(g.fields||[]).includes(f)?'checked':''}><span>${esc(f)}</span></label>`).join('')}</div>${err('fields')}</fieldset>`:''}
    ${nd.car?`<fieldset class="tg-f"${db('car')}><legend>차량 운용 가능 여부 <span>(보조강사 배치 때 이동 거리 참고)</span></legend><div class="tg-rad two"><label><input type="radio" name="tinfo-car" data-tinfocar="yes" ${g.car==='yes'?'checked':''}><span><b>차량 운용 가능</b></span></label><label><input type="radio" name="tinfo-car" data-tinfocar="no" ${g.car==='no'?'checked':''}><span><b>차량 없음</b></span></label></div>${err('car')}</fieldset>`:''}
    ${nd.email?`<label class="tg-f"><span class="tg-l">이메일</span><input id="tinfo-email" type="email" inputmode="email" autocomplete="email" spellcheck="false" value="${esc(g.email)}" placeholder="name@example.com…"${E.k==='email'?' class="fneed"':''}${db('email')}>${err('email')}</label>
     <div class="tg-ck tg-agree"><label><input type="checkbox" id="tinfo-agree" ${g.agree?'checked':''}${db('agree')}><span>개인정보(이메일) 수집 · 이용에 동의합니다</span></label>
      <details><summary>자세히</summary><dl class="kv small"><dt>수집 목적</dt><dd>수업 배치 결과 · 일정 안내 메일 발송</dd><dt>수집 항목</dt><dd>이메일</dd><dt>보유 · 이용 기간</dt><dd>강사 명단 등록 기간 동안 (삭제를 요청하면 바로 파기)</dd><dt>동의 거부 권리</dt><dd>거부할 수 있으나, 이 경우 수업 신청과 배치 안내가 어렵습니다.</dd></dl></details></div>${err('agree')}`:''}
   </div>`:''}
   <div class="tg-ft"><button class="btn pri" data-act="tinfo-save"${busy?' aria-busy="true"':''}>${busy?'저장 중…':'저장하고 시작하기'}</button><button class="btn" data-act="tlogout">다른 강사로 확인</button></div>
  </section>`;
}
function tInfoRead(){ const t=S.instructors.find(x=>x.id===S.ui.tAuth), nd=tNeed(t), g=S.ui.tInfo=S.ui.tInfo||{email:'',fields:[],agree:false,kind:'',years:''};
  const kk=document.querySelector('[data-tinfok]:checked'), yy=document.getElementById('tinfo-years'); if(kk) g.kind=kk.dataset.tinfok; if(yy) g.years=yy.value.trim();
  const em=document.getElementById('tinfo-email'), ag=document.getElementById('tinfo-agree');
  if(em) g.email=em.value.trim(); if(ag) g.agree=ag.checked; const mm=document.getElementById('tinfo-manual'); if(mm) g.manual=mm.checked; const cc=document.querySelector('[data-tinfocar]:checked'); if(cc) g.car=cc.dataset.tinfocar;
  const no=(k,m)=>{ S.ui.tInfoErr={k,m}; return {err:m,k}; }; S.ui.tInfoErr=null;
  if(nd.manual&&!g.manual) return no('manual','강사 사용 매뉴얼 확인 문항에 체크해 주세요'); g.fields=[...document.querySelectorAll('[data-tinfof]:checked')].map(x=>x.dataset.tinfof);
  if(nd.kind&&!T_KINDS.includes(g.kind)) return no('kind','강사 유형을 골라 주세요');
  if(nd.years&&!(/^\d{1,2}$/.test(g.years))) return no('years','교육 관련 경력 연수를 숫자로 입력해 주세요 (없으면 0)');
  if(nd.fields&&!g.fields.length) return no('fields','맡을 수 있는 분야를 하나 이상 골라 주세요');
  if(nd.car&&g.car!=='yes'&&g.car!=='no') return no('car','차량 운용 가능 여부를 골라 주세요');
  if(nd.email&&!emailOk(g.email)) return no('email','이메일 주소를 확인해 주세요 (예: name@example.com)');
  if(nd.email&&!g.agree) return no('agree','개인정보 수집 · 이용에 동의해 주세요');
  return {t,nd,info:{manual:nd.manual?g.manual===true:false,email:nd.email?g.email:'',fields:nd.fields?g.fields:[],kind:nd.kind?g.kind:'',years:nd.years?+g.years:'',car:nd.car?g.car:''}}; }
