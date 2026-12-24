/* ───────── 공모 설정 › 심사표 › 심사표 양식 파일로 만들기 (11.522) ─────────
   한글(hwpx) · 워드(docx) 심사표의 표를 칸 자리(합친 칸 포함) 그대로 격자로 읽음 → 머리 줄(항목 · 배점 · 단계 이름)을 찾아
   영역 · 항목 이름 · 평가 지표 · 단계별 점수로 바꿈. 단계 열(우수 · 보통 · 미흡, 상 · 중 · 하 …)이 없고 배점만 있으면 지금 단계 수로 나눠 넣음.
   창(ctJImpView)에서 고른 뒤 「넣기」 → 설정 사본(judge)에 들어가고, 「저장」을 눌러야 반영 */
const CT_JI_LV = /^(매우\s?우수|우수|탁월|보통|양호|미흡|매우\s?미흡|부족|미달|상|중|하|최상|최하|[A-E]|[가-마])$/;
const CT_JI_K = {area:/^(구분|영역|평가\s?영역|심사\s?영역|대항목|분야)$/, label:/^(평가\s?항목|심사\s?항목|세부\s?항목|항목|소항목|평가\s?요소|심사\s?기준)$/, ind:/^(평가\s?지표|평가\s?내용|평가\s?기준|세부\s?내용|착안\s?사항|내용|지표|세부\s?평가\s?기준|심사\s?내용)$/, max:/^(배점|점수|만점|배점\s?\(점\))$/};
/* 합계 줄(띄어쓰기를 뺀 글): 「합계」 · 「합계(100점)」 · 「총점: 100점 만점」 → 심사 항목이 아님 (11.542) */
const CT_JI_SUM = /^(합계|총합계?|총점|총계|소계|계|배점합계)[(（\[:：/]*\d*(\.\d+)?점?(만점)?[)）\]]*$/;
const ctJiSp = s => String(s||'').replace(/\s+/g,' ').trim();
const ctJiNum = s => { const m=String(s||'').replace(/,/g,'').match(/\d+(\.\d+)?/g); return m?Math.max(...m.map(Number)):null; };
/* 파일 → 표마다 격자(합친 칸은 같은 글을 채움) */
async function ctJiGrids(file){ const nm=file.name||'', ext=((nm.match(/\.(\w+)$/)||[])[1]||'').toLowerCase();
  if(ext==='hwp') throw new Error('옛 한글 형식(.hwp)은 읽을 수 없습니다. 한글에서 「다른 이름으로 저장 › HWPX」로 저장한 뒤 올려 주시기 바랍니다.');
  if(ext!=='hwpx'&&ext!=='docx') throw new Error('한글(hwpx) · 워드(docx) 파일만 읽을 수 있습니다.');
  if(file.size>15*1024*1024) throw new Error('15MB 이하 파일만 읽을 수 있습니다.');
  await loadXL(); const z=XLSX.CFB.read(new Uint8Array(await file.arrayBuffer()),{type:'array'});
  const part=re=>z.FullPaths.map((p,i)=>({p:p.replace(/^Root Entry[/]/,''),i})).filter(x=>re.test(x.p)).sort((a,b)=>a.p.localeCompare(b.p,undefined,{numeric:true})).map(x=>new DOMParser().parseFromString(new TextDecoder('utf-8').decode(z.FileIndex[x.i].content),'application/xml'));
  const G=[], put=(g,r,c,rs,cs,t,top)=>{ for(let i=0;i<rs;i++){ g[r+i]=g[r+i]||[]; for(let j=0;j<cs;j++) g[r+i][c+j]={t, top:top&&i===0, sp:rs>1}; } };
  if(ext==='hwpx') part(/^Contents\/section\d+\.xml$/).forEach(d=>[...d.getElementsByTagNameNS('*','tbl')].forEach(tb=>{ const g=[];
    ctImpKids(tb,'tr').forEach((tr,ri)=>ctImpKids(tr,'tc').forEach((tc,ci)=>{ const ad=ctImpKids(tc,'cellAddr')[0], sp=ctImpKids(tc,'cellSpan')[0], sub=ctImpKids(tc,'subList')[0]||tc;
      put(g,+(ad&&ad.getAttribute('rowAddr'))||ri,+(ad&&ad.getAttribute('colAddr'))||ci,+(sp&&sp.getAttribute('rowSpan'))||1,+(sp&&sp.getAttribute('colSpan'))||1,ctJiSp(ctImpTxt(sub,'p','t','tbl')),true); }));
    G.push(g); }));
  else part(/^word\/document\.xml$/).forEach(d=>[...d.getElementsByTagNameNS('*','tbl')].forEach(tb=>{ const g=[];
    ctImpKids(tb,'tr').forEach((tr,ri)=>{ let c=0; ctImpKids(tr,'tc').forEach(tc=>{ const p=ctImpKids(tc,'tcPr')[0], kid=n=>p&&[...p.children].find(x=>x.localName===n), gs=kid('gridSpan'), vm=kid('vMerge'), cs=+(gs&&(gs.getAttribute('w:val')||gs.getAttribute('val')))||1;
      const cont=vm&&!/restart/.test(vm.getAttribute('w:val')||vm.getAttribute('val')||''); const t=cont?(((g[ri-1]||[])[c])||{}).t||'':ctJiSp(ctImpTxt(tc,'p','t','tbl'));
      for(let j=0;j<cs;j++){ g[ri]=g[ri]||[]; g[ri][c+j]={t, top:!cont, sp:!!vm}; } c+=cs; }); });
    G.push(g); }));
  return G.map(g=>g.map(r=>Array.from(r||[],x=>x||{t:''}))).filter(g=>g.length>1); }
/* 격자 하나 → {lv, items, score} (머리 줄을 못 찾으면 null) */
function ctJiTable(g){ const key=s=>ctJiSp(s).replace(/\s/g,'');
  for(let h=0;h<Math.min(g.length,4);h++){ const R=g[h], col={};
    R.forEach((x,j)=>{ const k=ctJiSp(x.t); Object.entries(CT_JI_K).forEach(([n,re])=>{ if(col[n]==null&&re.test(k)) col[n]=j; }); });
    if(col.label==null&&col.ind==null) continue;
    let lvRow=-1, lvCols=[];
    [h,h+1].forEach(r=>{ if(lvRow>=0||!g[r]) return; const L=[]; g[r].forEach((x,j)=>{ const n=ctJiSp(x.t); if(!CT_JI_LV.test(key(n))) return; const p=L[L.length-1]; if(p&&p.e===j-1&&p.n===n){ p.e=j; return; } L.push({j,e:j,n}); }); if(L.length>=2){ lvRow=r; lvCols=L; } });
    if(col.max==null&&!lvCols.length) continue;
    if(col.label==null){ col.label=col.ind; delete col.ind; }
    const start=Math.max(h,lvRow)+1, out=[]; let lastArea='';
    for(let r=start;r<g.length;r++){ const R2=g[r], cell=j=>j==null?'':ctJiSp((R2[j]||{}).t);
      const lab=cell(col.label), ind=col.ind!=null&&col.ind!==col.label?cell(col.ind):''; if(!lab&&!ind) continue;
      if(CT_JI_SUM.test(key(lab))||CT_JI_SUM.test(key(cell(col.area)))) continue;
      const pts=lvCols.length?lvCols.map(y=>ctJiNum(cell(y.j))):null, mx=col.max!=null?ctJiNum(cell(col.max)):null;
      if(!(pts&&pts.some(v=>v!=null))&&mx==null) continue;
      const ar=cell(col.area); out.push({on:true, area:ar&&ar!==lastArea?ar:'', label:(lab||ind).slice(0,60), ind:(lab&&ind?ind:'').slice(0,300), max:mx, pts:pts?pts.map(v=>v==null?0:v):null}); if(ar) lastArea=ar; }
    if(out.length) return {lv:lvCols.map(y=>y.n.slice(0,10)), items:out, score:out.length*2+lvCols.length+(col.ind!=null?2:0)+(col.area!=null?1:0)}; }
  return null; }
/* 배점만 있을 때: 단계 수만큼 위에서 아래로 나눔(0.5점 단위). 예: 25점 · 3단계 → 25 · 16.5 · 8.5 */
const ctJiSplit = (mx,n) => Array.from({length:n},(_,k)=>Math.round(mx*(n-k)/n*2)/2);
function ctJiPrep(r,curLv){ const lv=r.lv.length>=2?r.lv:curLv, fromLv=r.lv.length>=2;
  r.items.forEach(x=>{ if(!x.pts||x.pts.length!==lv.length) x.pts=ctJiSplit(x.max||0,lv.length); x.split=!fromLv; });
  return {lv, fromLv}; }

/* ── 창 ── */
const ctJiU = () => S.ui.ctJImp||null;
function ctJImpView(){ const I=ctJiU(); if(!I) return ''; const L=I.items||[], LV=I.lv||[], nOn=L.filter(x=>x.on).length, sp=l=>`<span class="spin" aria-hidden="true"></span> ${l}`, fx=!!BP_A.c.fixed;
  const tot=L.filter(x=>x.on).reduce((s,x)=>s+Math.max(0,...x.pts.map(Number)),0);
  const body=!L.length&&!I.busy?`<label class="cim-drop" for="cji-file"><b>한글(hwpx) · 워드(docx) 심사표 파일 고르기</b><span class="small muted">표의 머리 줄(평가 항목 · 평가 지표 · 배점 · 우수 · 보통 · 미흡 등)을 찾아 심사 항목을 만듭니다. 옛 한글 형식(.hwp)은 hwpx로 다시 저장해 올려 주시기 바랍니다.</span></label><input type="file" id="cji-file" accept=".hwpx,.docx" class="sr-only">`
    :I.busy?`<div class="notice">${sp('파일을 읽는 중…')}</div>`
    :`<div class="cim-f"><div><b>${esc(I.name)}</b><div class="small muted">심사 항목 ${L.length}개 · 단계 ${LV.map(esc).join(' · ')} ${I.fromLv?'(파일에서 읽음)':'(지금 단계 · 배점을 단계 수로 나눠 넣었습니다)'}</div></div><label class="btn sm" for="cji-file">다른 파일</label><input type="file" id="cji-file" accept=".hwpx,.docx" class="sr-only"></div>
     <div class="ba-tw cim-tw" tabindex="0" role="region" aria-label="심사 항목 후보"><table class="ba-t noenh cim-t cji-t"><thead><tr><th scope="col"><input type="checkbox" id="cji-all"${L.length&&L.every(x=>x.on)?' checked':''} aria-label="모두 넣기"></th><th scope="col">영역</th><th scope="col">항목 이름</th><th scope="col">평가 지표</th>${LV.map(l=>`<th scope="col" class="c">${esc(l)}</th>`).join('')}</tr></thead><tbody>
      ${L.map((x,i)=>`<tr class="${x.on?'':'off'}"><td><input type="checkbox" data-cjib="${i}" ${x.on?'checked':''} aria-label="${esc(x.label)} 넣기"></td>
       <td><input data-cji="${i}.area" value="${esc(x.area)}" maxlength="30" aria-label="${i+1}번 영역" placeholder="${i?'(앞과 같음)':''}" autocomplete="off"></td>
       <td><input data-cji="${i}.label" value="${esc(x.label)}" maxlength="60" aria-label="${i+1}번 항목 이름" autocomplete="off"></td>
       <td><input data-cji="${i}.ind" value="${esc(x.ind)}" maxlength="300" aria-label="${i+1}번 평가 지표" autocomplete="off"></td>
       ${LV.map((l,k)=>`<td class="c"><input class="ct-pt" type="number" min="0" step="0.5" data-cjin="${i}.${k}" value="${+x.pts[k]||0}" aria-label="${i+1}번 ${esc(l)} 점수"></td>`).join('')}</tr>`).join('')}</tbody></table></div>
     <div class="cim-opt"><span class="small">고른 항목 합계 <b>${Math.round(tot*10)/10}점</b></span><div class="ct-rad" role="radiogroup" aria-label="넣는 방식"><label class="ct-o"><input type="radio" name="cji-mode" data-cjim="rep"${I.mode!=='add'?' checked':''}><span>지금 심사표를 모두 바꾸기</span></label><label class="ct-o"><input type="radio" name="cji-mode" data-cjim="add"${I.mode==='add'?' checked':''}${I.fromLv&&I.lvDiff?' disabled':''}><span>지금 항목 뒤에 붙이기${I.fromLv&&I.lvDiff?' (단계가 달라 할 수 없음)':''}</span></label></div></div>`;
  return `<div class="bp-big" role="dialog" aria-modal="true" aria-labelledby="cji-h"><div class="bp-bigb cim"><div class="bf-row cim-hd"><h2 id="cji-h">심사표 양식 파일로 만들기</h2><button type="button" class="btn sm" data-act="ctjimpx">닫기</button></div>
   ${fx?'<div class="notice bad">선정을 확정해 심사표를 바꿀 수 없습니다.</div>':''}${I.err?`<div class="notice bad" role="alert">${esc(I.err)}</div>`:''}${body}
   ${L.length?`<div class="bf-row cim-ft"><span class="small muted">넣은 뒤 설정 화면의 「저장」을 눌러야 반영됩니다</span><button type="button" class="btn" data-act="ctjimpx">취소</button><button type="button" class="btn pri" data-act="ctjimpgo" ${!nOn||fx?'disabled':''}>고른 ${nOn}개 항목 넣기</button></div>`:''}</div></div>`; }
async function ctJiFile(file){ const I=S.ui.ctJImp; I.busy=true; I.err=''; render();
  try{ const G=await ctJiGrids(file), R=G.map(ctJiTable).filter(Boolean).sort((a,b)=>b.score-a.score)[0];
    if(!R){ Object.assign(I,{busy:false,items:[],err:'표에서 심사 항목을 찾지 못했습니다. 머리 줄에 「평가 항목」 · 「배점」(또는 우수 · 보통 · 미흡 같은 단계) 칸이 있는지 확인해 주시기 바랍니다.'}); render(); return; }
    const cur=((S.ui.ctDraft||{}).judge||{}).lv||['우수','보통','미흡'], P=ctJiPrep(R,cur);
    Object.assign(I,{busy:false,name:file.name,items:R.items,lv:P.lv,fromLv:P.fromLv,lvDiff:JSON.stringify(P.lv)!==JSON.stringify(cur),mode:'rep'}); }
  catch(e){ I.busy=false; I.err=e.message||String(e); }
  render(); }
function ctJImpAct(a){ const U=S.ui, I=U.ctJImp, E=U.ctDraft;
  switch(a){
    case 'ctjimp': U.ctJImp={items:[],mode:'rep'}; setTimeout(()=>{ const b=document.querySelector('.cim-drop'); if(b) b.focus(); },30); return true;
    case 'ctjimpx': if(I&&I.items&&I.items.length&&!confirm('읽어 둔 심사 항목을 버리고 닫을까요?')) return false; U.ctJImp=null; return true;
    case 'ctjimpgo': { if(!I||BP_A.c.fixed) return false; const on=I.items.filter(x=>x.on); if(!on.length) return false; const J=E.judge=E.judge||{lv:[],items:[],rec:false};
      const rep=I.mode!=='add'||(I.fromLv&&I.lvDiff); if(rep&&J.items.length&&!confirm(`지금 심사 항목 ${J.items.length}개를 모두 지우고 새 항목 ${on.length}개로 바꿀까요?\n「저장」을 눌러야 반영됩니다.`)) return false;
      const add=on.map(x=>({label:x.label||'항목',ind:x.ind||'',ref:'',area:x.area||'',pts:x.pts.map(v=>+v||0)}));
      if(rep){ J.lv=I.lv.slice(); J.items=add; } else J.items=J.items.concat(add);
      U.ctJImp=null; render(); toast(`심사 항목 ${add.length}개를 넣었습니다. 확인한 뒤 「저장」을 눌러 주시기 바랍니다`); return false; }
  }
  return null; }
document.addEventListener('change',e=>{ const t=e.target, I=S&&S.ui&&S.ui.ctJImp; if(!t||!I) return; const D=t.dataset||{};
  if(t.id==='cji-file'&&t.files&&t.files[0]){ ctJiFile(t.files[0]); return; }
  if(t.id==='cji-all'){ I.items.forEach(x=>{ x.on=t.checked; }); render(); return; }
  if(D.cjib!=null){ I.items[+D.cjib].on=t.checked; render(); return; }
  if(D.cjim!=null){ I.mode=D.cjim; return; }
  if(D.cjin!=null){ const k=formKeep(); render(); formRestore(k); } });
document.addEventListener('input',e=>{ const t=e.target, I=S&&S.ui&&S.ui.ctJImp; if(!t||!I||!t.dataset) return; const D=t.dataset;
  if(D.cji!=null){ const [i,k]=D.cji.split('.'); I.items[+i][k]=t.value; }
  if(D.cjin!=null){ const [i,k]=D.cjin.split('.'); I.items[+i].pts[+k]=t.value===''?0:+t.value; } });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S&&S.ui&&S.ui.ctJImp&&!S.ui.ctJImp.busy){ S.ui.ctJImp=null; render(); } });
