/* ───────── 우수사례 공모 · 집계 · 선정 (11.504) ─────────
   단계 3: 심사위원 점수(모든 항목을 고른 것만)의 평균으로 순위를 내고, 우수 20명 · 분야 대표 · 발표 5명을 미리 보여 줌.
   규칙은 서버 bpSelCalc_와 같음: 평균 → 강사 전문성(1~3번) → 성실도(4번), 평균 60점 미만 제외, 발표는 우수 20명 안의 분야 대표 중 평균 상위 5건.
   「선정 확정…」은 심사위원이 모두 끝냈을 때만 됨(서버 adminBpSel). 확정하면 심사 · 요건 처리가 막히고, 결과 안내 단계로 넘어감.
   내려받기: 집계 엑셀(집계 · 심사표 2장), 집계표 PDF(붙임 4 집계표 모양), 위원별 심사표 PDF(심사위원 × 사례마다 1장) */
const BP_FORDER = BP_FIELDS;
function bpSelCalc(list,nTop=20,nPres=5){
  const R=(list||[]).filter(o=>o.st==='ok'&&!o.test).map(o=>{ const S=Object.values(o.sc||{}).filter(x=>x&&x.done), n=S.length, pt=(x,i)=>{ const v=(x.items||[])[i]; return v>=0?BP_PTS[i][v]:0; };
    return {id:o.id, o, field:o.field, n, avg:n?Math.round(S.reduce((a,x)=>a+x.total,0)/n*10)/10:null, ex:n?S.reduce((a,x)=>a+pt(x,0)+pt(x,1)+pt(x,2),0)/n:0, sn:n?S.reduce((a,x)=>a+pt(x,3),0)/n:0, rec:S.filter(x=>x.rec).length}; });
  const key=(a,b)=>(b.avg||0)-(a.avg||0)||b.ex-a.ex||b.sn-a.sn;
  R.sort(key); R.forEach((r,i)=>{ r.rank=r.avg==null?null:i+1; });
  const el=R.filter(r=>r.avg!=null&&r.avg>=60), top=el.slice(0,nTop), reps=[];
  BP_FORDER.forEach(f=>{ const c=top.filter(r=>r.field===f), rc=c.filter(r=>r.rec>0), p=(rc.length?rc:c).slice().sort(key)[0]; if(p) reps.push({id:p.id,field:f,byRec:rc.length>0}); });
  const M=new Map(R.map(r=>[r.id,r])), pres=reps.slice().sort((a,b)=>key(M.get(a.id),M.get(b.id))).slice(0,nPres).map(x=>x.id);
  R.forEach(r=>{ r.sel=r.avg==null?'none':r.avg<60?'out':pres.includes(r.id)?'pres':top.includes(r)?'top':'no'; r.presRank=pres.indexOf(r.id)+1||0; r.rep=reps.some(x=>x.id===r.id); r.tie=R.some(x=>x!==r&&x.avg!=null&&x.avg===r.avg); });
  return {rows:R, reps, pres, M}; }
const BP_SEL = {pres:['발표','p'],top:['우수','u'],no:['미선정','n'],out:['제외 · 60점 미만','x'],none:['심사 없음','n']};
function bpJudgeNames(){ return bpJudges().list.map(j=>j.by); }
function bpSelReady(){ const J=bpJudges(); return {J, ok:J.n>0&&J.list.length>0&&J.list.every(j=>j.done>=J.n), lack:J.list.filter(j=>j.done<J.n).map(j=>j.by)}; }
function bpSelPanel(){ const c=BP_A.cfg, U=S.ui, C=bpSelCalc(BP_A.list), rd=bpSelReady(), names=rd.J.list.map(j=>j.by), fx=c.fixed, busy=U.bpSelBusy, sp=l=>`<span class="spin" aria-hidden="true"></span> ${l}`;
  const cnt=k=>C.rows.filter(r=>r.sel===k).length, sel=cnt('top')+cnt('pres');
  const jd=rd.J.list.length?`<div class="sl-jd">${rd.J.list.map(j=>`<div><span>${esc(j.by)}${j.pos?` <span class="small muted">${esc(j.pos)}</span>`:''}</span><span><b>${j.done} / ${rd.J.n}</b> ${j.done>=rd.J.n?'<span class="sl-ok">완료</span>':'<span class="sl-wait">진행 중</span>'}</span></div>`).join('')}</div>`:'<div class="bp-empty">아직 심사 점수가 없습니다.</div>';
  const rep=C.reps.length?`<ul class="sl-rp">${C.reps.map(x=>{ const r=C.M.get(x.id), on=r.sel==='pres'; return `<li class="${on?'on':''}">${bpFChip(x.field)}<b>${esc(r.o.no)} · ${esc(r.o.name)}</b><span class="m">평균 ${r.avg.toFixed(1)} · ${x.byRec?`추천 ${r.rec}명`:'추천 없음 · 분야 최고점'}</span><span class="r">${on?`발표 ${r.presRank}순위`:'우수만'}</span></li>`; }).join('')}</ul>`:'<div class="bp-empty">우수 20명 안에 든 사례가 아직 없습니다.</div>';
  const cut=Math.max(0,...C.rows.filter(r=>r.sel==='top'||r.sel==='pres').map(r=>r.rank||0));
  const rows=C.rows.map(r=>{ const o=r.o, s=BP_SEL[r.sel]; return `<tr class="${r.rank===cut&&cut?'cut':''}"><td class="no">${r.rank||'-'}</td><td class="no">${esc(o.no)}</td><td>${bpFChip(o.field)}</td><td><b>${esc(o.name)}</b></td><td class="tt" title="${esc((o.d||{}).title||'')}">${esc((o.d||{}).title||'')}</td>
    ${names.map(n=>{ const x=(o.sc||{})[n]; return `<td class="no c">${x?x.done?x.total:`<span class="muted" title="작성 중">${x.total}*</span>`:'-'}</td>`; }).join('')}
    <td class="no c av">${r.avg==null?'-':r.avg.toFixed(1)}${r.tie&&r.avg!=null?'<span class="tie">동점 · 전문성 순</span>':''}</td><td class="no c">${r.rec||'-'}</td><td><span class="sl-g ${s[1]}">${s[0]}</span></td></tr>`; }).join('');
  const blk=!rd.ok?(rd.lack.length?`심사를 마치지 않은 심사위원이 있습니다: ${esc(rd.lack.join(', '))}`:'심사 점수가 없습니다.'):'';
  return `${fx?`<div class="notice ok" role="status"><b>선정 확정</b> ${esc(bpAt(fx.at))} · ${esc(fx.by||'')} · 선정 ${fx.nTop}명 (심사위원 ${(fx.judges||[]).length}명)</div>`:''}
   <section class="ba-card" aria-labelledby="sl-jh"><div class="ba-hd"><div><h2 id="sl-jh">심사 진행</h2><p>심사위원이 모두 끝내야 선정을 확정할 수 있습니다.</p></div><div class="bf-row"><button type="button" class="btn sm" data-act="bpstg" data-v="jd">심사위원 링크</button></div></div>${jd}</section>
   <section class="ba-card" aria-labelledby="sl-rh"><div class="ba-hd"><div><h2 id="sl-rh">분야 대표 · 성과공유회 발표자</h2><p>우수 20명 안에서 분야마다 대표 1건(발표 추천을 받은 사례 중 최고점)을 정하고, 평균이 높은 5건이 발표자가 됩니다.</p></div></div>${rep}</section>
   <section class="ba-card" aria-labelledby="sl-gh"><div class="ba-hd"><div><h2 id="sl-gh">심사 결과 집계</h2><p>평균 점수 순입니다.${cut?' 점선 위가 우수사례입니다.':''} 우수 ${cnt('top')} · 발표 ${cnt('pres')} · 미선정 ${cnt('no')} · 제외 ${cnt('out')}${cnt('none')?` · 심사 없음 ${cnt('none')}`:''}</p></div>
    <div class="bf-row"><button type="button" class="btn sm" data-act="bpselxl" ${U.bpOut?'disabled':''}>${U.bpOut==='xl'?sp('만드는 중…'):'집계 엑셀'}</button><button type="button" class="btn sm" data-act="bpselpdf" ${U.bpOut||!C.rows.length?'disabled':''}>${U.bpOut==='pdf'?sp(U.bpOutP||'만드는 중…'):'집계표 PDF'}</button><button type="button" class="btn sm" data-act="bpscpdf" ${U.bpOut||!names.length?'disabled':''}>${U.bpOut==='sc'?sp(U.bpOutP||'만드는 중…'):'위원별 심사표 PDF'}</button></div></div>
    ${C.rows.length?`<div class="ba-tw" tabindex="0" role="region" aria-label="심사 결과 집계표"><table class="ba-t noenh sl-t"><thead><tr><th scope="col">순위</th><th scope="col">접수번호</th><th scope="col">분야</th><th scope="col">강사</th><th scope="col">사례 제목</th>${names.map(n=>`<th scope="col" class="c">${esc(n)}</th>`).join('')}<th scope="col" class="c">평균</th><th scope="col" class="c">발표 추천</th><th scope="col">선정 구분</th></tr></thead><tbody>${rows}</tbody></table></div>`:'<div class="bp-empty">「요건 확인」한 사례가 없습니다.</div>'}
    <p class="sl-rule">동점이면 강사 전문성(1~3번 합계), 그다음 성실도(4번) 점수 순입니다. 평균 60점 미만은 제외합니다. * 표시는 아직 다 고르지 않은 심사표로, 평균에 넣지 않습니다.</p>
    <div class="sl-bar"><span>${fx&&fx.notice?'강사 포털에 결과를 공개해 확정을 취소할 수 없습니다.':fx?'확정을 취소하면 심사위원이 점수를 다시 고칠 수 있습니다.':blk||'확정하면 결과 안내 단계가 열리고, 심사 점수 · 요건 처리를 바꿀 수 없습니다.'}</span>
     ${fx&&fx.notice?'<button type="button" class="btn pri" data-act="bpstg" data-v="nt">결과 안내로</button>':fx?`<button type="button" class="btn ghost dz" data-act="bpselundo" ${busy?'disabled':''}>${busy?sp('취소하는 중…'):'확정 취소…'}</button>`:`<button type="button" class="btn pri" data-act="bpselfix" ${busy||!rd.ok?'disabled':''}>${busy?sp('확정하는 중…'):`선정 확정 (${sel}명)…`}</button>`}</div></section>`; }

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
function bpAggPages(){ const C=bpSelCalc(BP_A.list), names=bpJudgeNames(), c=BP_A.cfg, R=C.rows, per=22, P=[];
  const head=`<tr><th>연번</th><th>분야</th><th>강사명</th><th>사례 제목</th>${names.map((n,i)=>`<th>심사<br>위원${i+1}</th>`).join('')}<th>평균</th><th>순위</th><th>선정<br>구분</th></tr>`;
  for(let k=0;k<Math.max(1,Math.ceil(R.length/per));k++){ const part=R.slice(k*per,(k+1)*per), last=(k+1)*per>=R.length;
    P.push(`<div class="bpx"><div class="bpx-h"><h1>강사 현장 우수사례 심사 결과 집계표</h1><span>호서대학교 앵커늘봄총괄센터 | 심사위원회</span></div>
     <table class="bpx-t"><thead>${head}</thead><tbody>${part.map((r,i)=>`<tr><td>${k*per+i+1}</td><td>${esc(bpFShort(r.field))}</td><td>${esc(r.o.name)}</td><td class="l">${esc((r.o.d||{}).title||'')}</td>${names.map(n=>{ const x=(r.o.sc||{})[n]; return `<td>${x&&x.done?x.total:''}</td>`; }).join('')}<td><b>${r.avg==null?'':r.avg.toFixed(1)}</b></td><td>${r.rank||''}</td><td>${r.sel==='pres'?'발표':r.sel==='top'?'우수':''}</td></tr>`).join('')}</tbody></table>
     ${last?`<div class="bpx-rule"><b>선정 기준</b><ul><li>우수사례: 평균 점수 상위 20명 선정</li><li>성과공유회 발표자: 분야별 대표 사례 중 5명 선정 · 심사위원 1명 이상이 발표자로 추천한 사례 중 분야별 평균 최고점 1건을 분야 대표로 정하고, 추천받은 사례가 없는 분야는 평균 최고점을 대표로 함 · 분야 대표 중 평균이 높은 순으로 5명</li><li>동점일 때는 강사 전문성(1~3번 합계), 그다음 성실도(4번) 점수가 높은 순</li><li>평균 60점 미만이거나 접수 요건을 충족하지 않은 사례는 제외</li></ul></div>
     <div class="bpx-sign"><span>${bpYmdK()}</span><span>심사위원장: <i></i> (서명)</span></div>`:''}<div class="bpx-pg">${k+1} / ${Math.max(1,Math.ceil(R.length/per))}</div></div>`); }
  return P; }
function bpScPage(o,n,x){ const d=o.d||{}, it=x.items||[];
  return `<div class="bpx"><div class="bpx-h"><h1>${esc(BP_A.cfg.title)} 심사표</h1><span>호서대학교 앵커늘봄총괄센터 | 심사위원용</span></div>
   <table class="bpx-t bpx-i"><tr><th>접수번호</th><td>${esc(o.no)}</td><th>분야</th><td>${esc(bpFShort(o.field))}</td></tr><tr><th>강사명</th><td>${esc(o.name)}</td><th>프로그램명</th><td>${esc(d.prog||'')}</td></tr><tr><th>사례 제목</th><td colspan="3" class="l">${esc(d.title||'')}</td></tr></table>
   <table class="bpx-t bpx-i"><tr><th>접수 요건<br>센터 확인</th><td class="l">센터에서 미리 확인한 사례만 심사합니다. (수업 사진 2장 이상 · ①~⑥ 작성 · 확인 및 동의)${o.okAt?` · 확인 ${esc(bpAt(o.okAt))}`:''}</td></tr></table>
   <table class="bpx-t"><thead><tr><th>평가 영역 (배점)</th><th>평가 지표</th><th>우수</th><th>보통</th><th>미흡</th><th>점수</th></tr></thead><tbody>
    ${BP_Q.map(([no,t,mx,ind,ref],i)=>`<tr><td><b>${no}. ${t}</b><br>(${mx}점)</td><td class="l">${esc(ind)} [${esc(ref)}]</td>${[0,1,2].map(k=>`<td>${it[i]===k?'■':'□'}<br>${BP_PTS[i][k]}</td>`).join('')}<td><b>${it[i]>=0?BP_PTS[i][it[i]]:''}</b></td></tr>`).join('')}
    <tr><td colspan="5"><b>합계 (100점)</b></td><td><b>${x.total}</b></td></tr></tbody></table>
   <table class="bpx-t bpx-i"><tr><th>발표자 추천</th><td class="l">${x.rec?'■':'□'} 분야 발표자로 추천함</td></tr><tr><th>의견</th><td class="l bpx-memo">${esc(x.memo||'')}</td></tr></table>
   <div class="bpx-sign"><span>저장 ${esc(bpAt(x.at))}</span><span>심사위원 성명: <b>${esc(n)}</b>${x.pos?` (${esc(x.pos)})`:''}</span></div></div>`; }
async function bpXl(){ await loadXL(); const C=bpSelCalc(BP_A.list), names=bpJudgeNames(), wb=XLSX.utils.book_new(), put=(nm,aoa,w)=>{ const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=w.map(x=>({wch:x})); XLSX.utils.book_append_sheet(wb,ws,nm); };
  put('집계',[['순위','접수번호','분야','강사명','학교','프로그램','사례 제목',...names,'평균','강사 전문성(1~3)','성실도(4)','발표 추천','분야 대표','선정 구분']].concat(C.rows.map(r=>{ const o=r.o, d=o.d||{}; return [r.rank||'',o.no,bpFShort(o.field),o.name,d.school||'',d.prog||'',d.title||'',...names.map(n=>{ const x=(o.sc||{})[n]; return x&&x.done?x.total:''; }),r.avg==null?'':r.avg,r.n?Math.round(r.ex*10)/10:'',r.n?Math.round(r.sn*10)/10:'',r.rec,r.rep?'대표':'',BP_SEL[r.sel][0]]; })),[6,10,12,10,14,14,34,...names.map(()=>9),8,12,9,9,9,12]);
  const sc=[['심사위원','직위','접수번호','분야','강사명','사례 제목',...BP_Q.map(q=>`${q[0]}. ${q[1]}`),'합계','다 고름','발표 추천','의견','저장']];
  (BP_A.list||[]).filter(o=>o.st==='ok'&&!o.test).forEach(o=>Object.values(o.sc||{}).forEach(x=>sc.push([x.by,x.pos||'',o.no,bpFShort(o.field),o.name,(o.d||{}).title||'',...[0,1,2,3,4,5].map(i=>{ const v=(x.items||[])[i]; return v>=0?`${BP_LV[v]} ${BP_PTS[i][v]}`:''; }),x.total,x.done?'예':'아니요',x.rec?'추천':'',x.memo||'',x.at||''])));
  sc.splice(1,sc.length-1,...sc.slice(1).sort((a,b)=>String(a[0]).localeCompare(String(b[0]),'ko')||String(a[2]).localeCompare(String(b[2]))));
  put('심사표',sc,[10,10,10,12,10,34,12,12,12,12,12,12,7,8,9,40,17]);
  const rp=[['분야','접수번호','강사명','평균','발표 추천','정한 방법','발표 순위']].concat(C.reps.map(x=>{ const r=C.M.get(x.id); return [bpFShort(x.field),r.o.no,r.o.name,r.avg,r.rec,x.byRec?'추천 사례 중 최고점':'분야 최고점',r.presRank||'우수만']; }));
  put('분야 대표',rp,[12,10,10,8,9,18,10]);
  await saveXlsx(wb,`우수사례 심사 집계_${grToday()}.xlsx`,{set textContent(v){ toast(v); }}); }
function bpSelAct(a,el){ const U=S.ui;
  const out=(k,job)=>{ if(U.bpOut) return false; U.bpOut=k; U.bpOutP=''; render(); job().then(()=>{ U.bpOut=''; render(); toast('내려받았습니다'); }).catch(e=>{ U.bpOut=''; render(); toast(e.message||'만들지 못했습니다'); }); return false; };
  const prog=(i,n)=>{ U.bpOutP=`${i} / ${n}장 만드는 중…`; const b=document.querySelector(`[data-act="${a}"]`); if(b) b.innerHTML=`<span class="spin" aria-hidden="true"></span> ${U.bpOutP}`; };
  switch(a){
    case 'bpselxl': return out('xl',bpXl);
    case 'bpselpdf': return out('pdf',()=>bpPages(bpAggPages(),`우수사례 심사 결과 집계표_${grToday()}.pdf`,prog));
    case 'bpscpdf': { const P=[]; bpJudgeNames().forEach(n=>(BP_A.list||[]).filter(o=>o.st==='ok'&&!o.test).sort((x,y)=>String(x.no).localeCompare(String(y.no))).forEach(o=>{ const x=(o.sc||{})[n]; if(x) P.push(bpScPage(o,n,x)); }));
      if(!P.length){ toast('저장된 심사표가 없습니다'); return false; } return out('sc',()=>bpPages(P,`우수사례 위원별 심사표_${grToday()}.pdf`,prog)); }
    case 'bpselfix': { const C=bpSelCalc(BP_A.list), n=C.rows.filter(r=>r.sel==='top'||r.sel==='pres').length;
      if(!confirm(`선정을 확정할까요?\n우수 ${n}명(발표 ${C.pres.length}명 포함)으로 확정되고, 심사 점수 · 요건 처리를 바꿀 수 없습니다.`)) return false; return bpSelGo('fix'); }
    case 'bpselundo': if(!confirm('선정 확정을 취소할까요?\n선정 결과가 지워지고 심사위원이 점수를 다시 고칠 수 있습니다.')) return false; return bpSelGo('undo');
  }
  return bpNtAct(a,el); }
function bpSelGo(op){ const U=S.ui; U.bpSelBusy=true; render();
  run('adminBpSel',ADMIN_KEY,op).then(d=>{ BP_A=d; U.bpSelBusy=false; render(); toast(op==='fix'?'선정을 확정했습니다':'선정 확정을 취소했습니다'); }).catch(e=>{ U.bpSelBusy=false; render(); toast(errMsg(e)); }); return false; }
