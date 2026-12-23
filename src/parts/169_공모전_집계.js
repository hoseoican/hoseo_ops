/* ───────── 공모전 · 집계 · 선정 (11.504 → 11.510 공모마다 선정 기준) ─────────
   단계 3: 심사위원 점수(모든 항목을 고른 것만)의 평균으로 순위를 내고, 선정 · 분야 대표 · 발표를 미리 보여 줌.
   규칙은 서버 ctSelCalc_와 같음: 평균 → 심사 영역(area) 합계 순, 최저 점수 미만 제외, 발표는 선정 안의 분야 대표 중 평균 상위 nPres건(분야가 없으면 상위 nPres건).
   「선정 확정…」은 심사위원이 모두 끝냈을 때만 됨(서버 adminCtSel).
   내려받기: 집계 엑셀(집계 · 심사표 · 분야 대표), 집계표 PDF, 위원별 심사표 PDF(심사위원 × 건마다 1장) */
const BP_FORDER = BP_FIELDS;
function ctAreas(c){ const A=[]; ctQ(c).forEach((q,i)=>{ if(q.area||!i) A.push({name:q.area||'',ix:[i]}); else A[A.length-1].ix.push(i); }); return A; }
function bpSelCalc(list){ const c=ctC(), Q=ctQ(c), S0=c.sel||{}, nTop=+S0.nTop||1, nPres=S0.rep?(+S0.nPres||0):0, mn=+S0.min||0, A=ctAreas(c);
  const R=(list||[]).filter(o=>o.st==='ok'&&!o.test).map(o=>{ const S=Object.values(o.sc||{}).filter(x=>x&&x.done), n=S.length, pt=(x,i)=>{ const v=(x.items||[])[i]; return v>=0&&Q[i]?(+Q[i].pts[v]||0):0; };
    return {id:o.id, o, field:o.field||'', n, avg:n?Math.round(S.reduce((a,x)=>a+x.total,0)/n*10)/10:null, tb:A.map(ar=>n?S.reduce((a,x)=>a+ar.ix.reduce((t,i)=>t+pt(x,i),0),0)/n:0), rec:S.filter(x=>x.rec).length}; });
  const key=(a,b)=>{ const d=(b.avg||0)-(a.avg||0); if(d) return d; for(let i=0;i<a.tb.length;i++) if(b.tb[i]!==a.tb[i]) return b.tb[i]-a.tb[i]; return 0; };
  R.sort(key); R.forEach((r,i)=>{ r.rank=r.avg==null?null:i+1; });
  const el=R.filter(r=>r.avg!=null&&r.avg>=mn), top=el.slice(0,nTop), reps=[], hasF=top.some(r=>r.field);
  if(nPres&&hasF){ const FS=BP_FORDER.slice(); top.forEach(r=>{ if(r.field&&!FS.includes(r.field)) FS.push(r.field); });
    FS.forEach(f=>{ const cc=top.filter(r=>r.field===f), rc=cc.filter(r=>r.rec>0), p=(rc.length?rc:cc).slice().sort(key)[0]; if(p) reps.push({id:p.id,field:f,byRec:rc.length>0}); }); }
  const M=new Map(R.map(r=>[r.id,r]));
  const pres=!nPres?[]:hasF?reps.slice().sort((a,b)=>key(M.get(a.id),M.get(b.id))).slice(0,nPres).map(x=>x.id):top.slice(0,nPres).map(r=>r.id);
  R.forEach(r=>{ r.sel=r.avg==null?'none':r.avg<mn?'out':pres.includes(r.id)?'pres':top.includes(r)?'top':'no'; r.presRank=pres.indexOf(r.id)+1||0; r.rep=reps.some(x=>x.id===r.id); r.tie=R.some(x=>x!==r&&x.avg!=null&&x.avg===r.avg); });
  return {rows:R, reps, pres, M, nTop, nPres, mn}; }
const bpSelLab = () => { const c=ctC(), m=+(c.sel||{}).min||0; return {pres:['발표','p'],top:['선정','u'],no:['미선정','n'],out:[`제외 · ${m}점 미만`,'x'],none:['심사 없음','n']}; };
function bpJudgeNames(){ return bpJudges().list.map(j=>j.by); }
function bpSelReady(){ const J=bpJudges(); return {J, ok:J.n>0&&J.list.length>0&&J.list.every(j=>j.done>=J.n), lack:J.list.filter(j=>j.done<J.n).map(j=>j.by)}; }
function ctSelRule(c,C){ const A=ctAreas(c).filter(a=>a.name); return `평균 점수 상위 ${C.nTop}건을 선정합니다.${C.mn?` 평균 ${C.mn}점 미만은 제외합니다.`:''}${A.length>1?` 동점이면 ${A.map(a=>esc(a.name)).join(', 그다음 ')} 점수 순입니다.`:' 동점이면 심사표 앞 항목 점수 순입니다.'}`; }
function bpSelPanel(){ const c=ctC(), U=S.ui, C=bpSelCalc(BP_A.list), rd=bpSelReady(), names=rd.J.list.map(j=>j.by), fx=c.fixed, busy=U.bpSelBusy, sp=l=>`<span class="spin" aria-hidden="true"></span> ${l}`, SL=bpSelLab(), hasF=ctHasField(), mx=ctJMax(c);
  const cnt=k=>C.rows.filter(r=>r.sel===k).length, sel=cnt('top')+cnt('pres');
  const jd=rd.J.list.length?`<div class="sl-jd">${rd.J.list.map(j=>`<div><span>${esc(j.by)}${j.pos?` <span class="small muted">${esc(j.pos)}</span>`:''}</span><span><b>${j.done} / ${rd.J.n}</b> ${j.done>=rd.J.n?'<span class="sl-ok">완료</span>':'<span class="sl-wait">진행 중</span>'}</span></div>`).join('')}</div>`:'<div class="bp-empty">아직 심사 점수가 없습니다.</div>';
  const rep=!C.nPres?'':C.reps.length?`<ul class="sl-rp">${C.reps.map(x=>{ const r=C.M.get(x.id), on=r.sel==='pres'; return `<li class="${on?'on':''}">${bpFChip(x.field)}<b>${esc(r.o.no)} · ${esc(r.o.name)}</b><span class="m">평균 ${r.avg.toFixed(1)}${(c.judge||{}).rec?` · ${x.byRec?`추천 ${r.rec}명`:'추천 없음 · 분야 최고점'}`:''}</span><span class="r">${on?`발표 ${r.presRank}순위`:'선정만'}</span></li>`; }).join('')}</ul>`
    :hasF?`<div class="bp-empty">선정 ${C.nTop}건 안에 든 것이 아직 없습니다.</div>`:`<div class="bp-empty">분야 항목이 없어 평균 상위 ${C.nPres}건이 발표가 됩니다.</div>`;
  const cut=Math.max(0,...C.rows.filter(r=>r.sel==='top'||r.sel==='pres').map(r=>r.rank||0));
  const rows=C.rows.map(r=>{ const o=r.o, s=SL[r.sel]; return `<tr class="${r.rank===cut&&cut?'cut':''}"><td class="no">${r.rank||'-'}</td><td class="no">${esc(o.no)}</td>${hasF?`<td>${bpFChip(o.field)}</td>`:''}<td><b>${esc(o.name)}</b></td><td class="tt" title="${esc(ctTitle(o))}">${esc(ctTitle(o))}</td>
    ${names.map(n=>{ const x=(o.sc||{})[n]; return `<td class="no c">${x?x.done?x.total:`<span class="muted" title="작성 중">${x.total}*</span>`:'-'}</td>`; }).join('')}
    <td class="no c av">${r.avg==null?'-':r.avg.toFixed(1)}${r.tie&&r.avg!=null?'<span class="tie">동점 · 영역 순</span>':''}</td>${(c.judge||{}).rec?`<td class="no c">${r.rec||'-'}</td>`:''}<td><span class="sl-g ${s[1]}">${s[0]}</span></td></tr>`; }).join('');
  const blk=!rd.ok?(rd.lack.length?`심사를 마치지 않은 심사위원이 있습니다: ${esc(rd.lack.join(', '))}`:'심사 점수가 없습니다.'):'';
  return `${fx?`<div class="notice ok" role="status"><b>선정 확정</b> ${esc(bpAt(fx.at))} · ${esc(fx.by||'')} · 선정 ${fx.nTop}건 (심사위원 ${(fx.judges||[]).length}명)</div>`:''}
   <section class="ba-card" aria-labelledby="sl-jh"><div class="ba-hd"><div><h2 id="sl-jh">심사 진행</h2><p>심사위원이 모두 끝내야 선정을 확정할 수 있습니다.</p></div><div class="bf-row"><button type="button" class="btn sm" data-act="bpstg" data-v="jd">심사위원 링크</button></div></div>${jd}</section>
   ${C.nPres?`<section class="ba-card" aria-labelledby="sl-rh"><div class="ba-hd"><div><h2 id="sl-rh">${hasF?'분야 대표 · 발표':'발표'}</h2><p>${hasF?`선정 ${C.nTop}건 안에서 분야마다 대표 1건${(c.judge||{}).rec?'(발표 추천을 받은 것 중 최고점)':''}을 정하고, 평균이 높은 ${C.nPres}건이 발표가 됩니다.`:`평균 상위 ${C.nPres}건이 발표가 됩니다.`}</p></div></div>${rep}</section>`:''}
   <section class="ba-card" aria-labelledby="sl-gh"><div class="ba-hd"><div><h2 id="sl-gh">심사 결과 집계</h2><p>평균 점수 순입니다(${mx}점 만점).${cut?' 점선 위가 선정입니다.':''} 선정 ${cnt('top')}${C.nPres?` · 발표 ${cnt('pres')}`:''} · 미선정 ${cnt('no')} · 제외 ${cnt('out')}${cnt('none')?` · 심사 없음 ${cnt('none')}`:''}</p></div>
    <div class="bf-row"><button type="button" class="btn sm" data-act="bpselxl" ${U.bpOut?'disabled':''}>${U.bpOut==='xl'?sp('만드는 중…'):'집계 엑셀'}</button><button type="button" class="btn sm" data-act="bpselpdf" ${U.bpOut||!C.rows.length?'disabled':''}>${U.bpOut==='pdf'?sp(U.bpOutP||'만드는 중…'):'집계표 PDF'}</button><button type="button" class="btn sm" data-act="bpscpdf" ${U.bpOut||!names.length?'disabled':''}>${U.bpOut==='sc'?sp(U.bpOutP||'만드는 중…'):'위원별 심사표 PDF'}</button></div></div>
    ${C.rows.length?`<div class="ba-tw" tabindex="0" role="region" aria-label="심사 결과 집계표"><table class="ba-t noenh sl-t"><thead><tr><th scope="col">순위</th><th scope="col">접수번호</th>${hasF?'<th scope="col">분야</th>':''}<th scope="col">강사</th><th scope="col">제목</th>${names.map(n=>`<th scope="col" class="c">${esc(n)}</th>`).join('')}<th scope="col" class="c">평균</th>${(c.judge||{}).rec?'<th scope="col" class="c">발표 추천</th>':''}<th scope="col">선정 구분</th></tr></thead><tbody>${rows}</tbody></table></div>`:'<div class="bp-empty">「요건 확인」한 것이 없습니다.</div>'}
    <p class="sl-rule">${ctSelRule(c,C)} * 표시는 아직 다 고르지 않은 심사표로, 평균에 넣지 않습니다.</p>
    <div class="sl-bar"><span>${fx&&fx.notice?'강사 포털에 결과를 공개해 확정을 취소할 수 없습니다.':fx?'확정을 취소하면 심사위원이 점수를 다시 고칠 수 있습니다.':blk||'확정하면 결과 안내 단계가 열리고, 심사 점수 · 요건 처리를 바꿀 수 없습니다.'}</span>
     ${fx&&fx.notice?'<button type="button" class="btn pri" data-act="bpstg" data-v="nt">결과 안내로</button>':fx?`<button type="button" class="btn ghost dz" data-act="bpselundo" ${busy?'disabled':''}>${busy?sp('취소하는 중…'):'확정 취소…'}</button>`:`<button type="button" class="btn pri" data-act="bpselfix" ${busy||!rd.ok?'disabled':''}>${busy?sp('확정하는 중…'):`선정 확정 (${sel}건)…`}</button>`}</div></section>`; }

/* ── 내려받기 ── */
async function bpPages(pages,fn,onProg){ await raLib(); const box=document.createElement('div'); box.className='bp-print'; box.setAttribute('aria-hidden','true'); document.body.appendChild(box);
  { const z=document.body.currentCSSZoom||parseFloat(getComputedStyle(document.body).zoom)||1; if(z!==1) box.style.zoom=String(1/z); }
  try{ const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true}); if(document.fonts&&document.fonts.ready) await document.fonts.ready;
    for(let i=0;i<pages.length;i++){ onProg&&onProg(i+1,pages.length); box.innerHTML=pages[i]; const pg=box.firstElementChild;
      if(document.fonts&&document.fonts.load){ const tx=pg.textContent.replace(/\s+/g,''); await Promise.all(['400','700','800'].map(w=>document.fonts.load(`${w} 16px "Pretendard Variable"`,tx).catch(()=>0))); }
      const cv=await window.html2canvas(pg,{scale:2,backgroundColor:'#ffffff',logging:false}); if(i) pdf.addPage(); pdf.addImage(cv.toDataURL('image/jpeg',0.9),'JPEG',0,0,210,297); cv.width=cv.height=0; }
    raSave(pdf.output('blob'),fn); }
  finally{ box.remove(); } }
const bpYmdK = () => { const d=new Date(); return `${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일`; };
function bpAggPages(){ const c=ctC(), C=bpSelCalc(BP_A.list), names=bpJudgeNames(), R=C.rows, per=22, P=[], hasF=ctHasField();
  const head=`<tr><th>연번</th>${hasF?'<th>분야</th>':''}<th>강사명</th><th>제목</th>${names.map((n,i)=>`<th>심사<br>위원${i+1}</th>`).join('')}<th>평균</th><th>순위</th><th>선정<br>구분</th></tr>`;
  for(let k=0;k<Math.max(1,Math.ceil(R.length/per));k++){ const part=R.slice(k*per,(k+1)*per), last=(k+1)*per>=R.length;
    P.push(`<div class="bpx"><div class="bpx-h"><h1>${esc(c.name)} 심사 결과 집계표</h1><span>호서대학교 앵커늘봄총괄센터 | 심사위원회</span></div>
     <table class="bpx-t"><thead>${head}</thead><tbody>${part.map((r,i)=>`<tr><td>${k*per+i+1}</td>${hasF?`<td>${esc(bpFShort(r.field))}</td>`:''}<td>${esc(r.o.name)}</td><td class="l">${esc(ctTitle(r.o))}</td>${names.map(n=>{ const x=(r.o.sc||{})[n]; return `<td>${x&&x.done?x.total:''}</td>`; }).join('')}<td><b>${r.avg==null?'':r.avg.toFixed(1)}</b></td><td>${r.rank||''}</td><td>${r.sel==='pres'?'발표':r.sel==='top'?'선정':''}</td></tr>`).join('')}</tbody></table>
     ${last?`<div class="bpx-rule"><b>선정 기준</b><p>${ctSelRule(c,C)}</p></div><div class="bpx-sign"><span>${bpYmdK()}</span><span>심사위원장: <i></i> (서명)</span></div>`:''}<div class="bpx-pg">${k+1} / ${Math.max(1,Math.ceil(R.length/per))}</div></div>`); }
  return P; }
function bpScPage(o,n,x){ const c=ctC(), Q=ctQ(c), LV=ctLv(c), it=x.items||[];
  return `<div class="bpx"><div class="bpx-h"><h1>${esc(c.name)} 심사표</h1><span>호서대학교 앵커늘봄총괄센터 | 심사위원용</span></div>
   <table class="bpx-t bpx-i"><tr><th>접수번호</th><td>${esc(o.no)}</td><th>${o.field?'분야':'강사명'}</th><td>${esc(o.field?bpFShort(o.field):o.name)}</td></tr>${o.field?`<tr><th>강사명</th><td colspan="3">${esc(o.name)}</td></tr>`:''}<tr><th>제목</th><td colspan="3" class="l">${esc(ctTitle(o))}</td></tr></table>
   <table class="bpx-t"><thead><tr><th>평가 항목 (배점)</th><th>평가 지표</th>${LV.map(l=>`<th>${esc(l)}</th>`).join('')}<th>점수</th></tr></thead><tbody>
    ${Q.map((q,i)=>`<tr><td><b>${esc(q.no||i+1)}. ${esc(q.label)}</b><br>(${+q.max||0}점)</td><td class="l">${esc(q.ind||'')}${q.ref?` [${esc(q.ref)}]`:''}</td>${LV.map((l,k)=>`<td>${it[i]===k?'■':'□'}<br>${+(q.pts||[])[k]||0}</td>`).join('')}<td><b>${it[i]>=0?+(q.pts||[])[it[i]]||0:''}</b></td></tr>`).join('')}
    <tr><td colspan="${LV.length+2}"><b>합계 (${ctJMax(c)}점)</b></td><td><b>${x.total}</b></td></tr></tbody></table>
   <table class="bpx-t bpx-i">${(c.judge||{}).rec?`<tr><th>발표자 추천</th><td class="l">${x.rec?'■':'□'} 발표자로 추천함</td></tr>`:''}<tr><th>의견</th><td class="l bpx-memo">${esc(x.memo||'')}</td></tr></table>
   <div class="bpx-sign"><span>저장 ${esc(bpAt(x.at))}</span><span>심사위원 성명: <b>${esc(n)}</b>${x.pos?` (${esc(x.pos)})`:''}</span></div></div>`; }
const ctFnBase = () => String(ctC().name||'공모').replace(/[\\/:*?"<>|]/g,'');
async function bpXl(){ await loadXL(); const c=ctC(), Q=ctQ(c), LV=ctLv(c), A=ctAreas(c), C=bpSelCalc(BP_A.list), names=bpJudgeNames(), SL=bpSelLab(), hasF=ctHasField(), wb=XLSX.utils.book_new(), put=(nm,aoa,w)=>{ const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=w.map(x=>({wch:x})); XLSX.utils.book_append_sheet(wb,ws,nm); };
  const aN=A.map((a,i)=>a.name||`영역 ${i+1}`);
  put('집계',[['순위','접수번호',...(hasF?['분야']:[]),'강사명','학급','제목',...names,'평균',...aN,...((c.judge||{}).rec?['발표 추천']:[]),...(C.nPres&&hasF?['분야 대표']:[]),'선정 구분']].concat(C.rows.map(r=>{ const o=r.o; return [r.rank||'',o.no,...(hasF?[bpFShort(o.field)]:[]),o.name,o.cls||'',ctTitle(o),...names.map(n=>{ const x=(o.sc||{})[n]; return x&&x.done?x.total:''; }),r.avg==null?'':r.avg,...r.tb.map(v=>r.n?Math.round(v*10)/10:''),...((c.judge||{}).rec?[r.rec]:[]),...(C.nPres&&hasF?[r.rep?'대표':'']:[]),SL[r.sel][0]]; })),[6,10,...(hasF?[12]:[]),10,24,34,...names.map(()=>9),8,...aN.map(()=>12),9,9,12]);
  const sc=[['심사위원','직위','접수번호',...(hasF?['분야']:[]),'강사명','제목',...Q.map((q,i)=>`${q.no||i+1}. ${q.label}`),'합계','다 고름',...((c.judge||{}).rec?['발표 추천']:[]),'의견','저장']];
  (BP_A.list||[]).filter(o=>o.st==='ok'&&!o.test).forEach(o=>Object.values(o.sc||{}).forEach(x=>sc.push([x.by,x.pos||'',o.no,...(hasF?[bpFShort(o.field)]:[]),o.name,ctTitle(o),...Q.map((q,i)=>{ const v=(x.items||[])[i]; return v>=0?`${LV[v]} ${+(q.pts||[])[v]||0}`:''; }),x.total,x.done?'예':'아니요',...((c.judge||{}).rec?[x.rec?'추천':'']:[]),x.memo||'',x.at||''])));
  sc.splice(1,sc.length-1,...sc.slice(1).sort((a,b)=>String(a[0]).localeCompare(String(b[0]),'ko')||String(a[2]).localeCompare(String(b[2]))));
  put('심사표',sc,[10,10,10,...(hasF?[12]:[]),10,34,...Q.map(()=>12),7,8,9,40,17]);
  if(C.reps.length) put('분야 대표',[['분야','접수번호','강사명','평균','발표 추천','정한 방법','발표 순위']].concat(C.reps.map(x=>{ const r=C.M.get(x.id); return [bpFShort(x.field),r.o.no,r.o.name,r.avg,r.rec,x.byRec?'추천 중 최고점':'분야 최고점',r.presRank||'선정만']; })),[12,10,10,8,9,18,10]);
  await saveXlsx(wb,`${ctFnBase()} 심사 집계_${grToday()}.xlsx`,{set textContent(v){ toast(v); }}); }
function bpSelAct(a,el){ const U=S.ui;
  const out=(k,job)=>{ if(U.bpOut) return false; U.bpOut=k; U.bpOutP=''; render(); job().then(()=>{ U.bpOut=''; render(); toast('내려받았습니다'); }).catch(e=>{ U.bpOut=''; render(); toast(e.message||'만들지 못했습니다'); }); return false; };
  const prog=(i,n)=>{ U.bpOutP=`${i} / ${n}장 만드는 중…`; const b=document.querySelector(`[data-act="${a}"]`); if(b) b.innerHTML=`<span class="spin" aria-hidden="true"></span> ${U.bpOutP}`; };
  switch(a){
    case 'bpselxl': return out('xl',bpXl);
    case 'bpselpdf': return out('pdf',()=>bpPages(bpAggPages(),`${ctFnBase()} 심사 결과 집계표_${grToday()}.pdf`,prog));
    case 'bpscpdf': { const P=[]; bpJudgeNames().forEach(n=>(BP_A.list||[]).filter(o=>o.st==='ok'&&!o.test).sort((x,y)=>String(x.no).localeCompare(String(y.no))).forEach(o=>{ const x=(o.sc||{})[n]; if(x) P.push(bpScPage(o,n,x)); }));
      if(!P.length){ toast('저장된 심사표가 없습니다'); return false; } return out('sc',()=>bpPages(P,`${ctFnBase()} 위원별 심사표_${grToday()}.pdf`,prog)); }
    case 'bpselfix': { const C=bpSelCalc(BP_A.list), n=C.rows.filter(r=>r.sel==='top'||r.sel==='pres').length;
      if(!confirm(`선정을 확정할까요?\n선정 ${n}건${C.nPres?`(발표 ${C.pres.length}건 포함)`:''}으로 확정되고, 심사 점수 · 요건 처리를 바꿀 수 없습니다.`)) return false; return bpSelGo('fix'); }
    case 'bpselundo': if(!confirm('선정 확정을 취소할까요?\n선정 결과가 지워지고 심사위원이 점수를 다시 고칠 수 있습니다.')) return false; return bpSelGo('undo');
  }
  return bpNtAct(a,el); }
function bpSelGo(op){ const U=S.ui; U.bpSelBusy=true; render();
  run('adminCtSel',ADMIN_KEY,ctCid(),op).then(d=>{ ctUse(d); U.bpSelBusy=false; render(); toast(op==='fix'?'선정을 확정했습니다':'선정 확정을 취소했습니다'); }).catch(e=>{ U.bpSelBusy=false; render(); toast(errMsg(e)); }); return false; }
