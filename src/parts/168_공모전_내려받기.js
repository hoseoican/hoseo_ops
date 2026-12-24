/* ───────── 공모전 관리 · 한꺼번에 받기 (11.518) ─────────
   「접수 · 제출 확인」 위 단추 두 개.
   - 목록 엑셀: 지금 걸러 본 목록(시험 제출 뺌) · 접수번호 · 상태 · 강사 · 학급 · 분야 · 제출 시각 · 부족 요건 · 양식 항목마다 한 열
   - 포스터(요약표) 한꺼번에 받기: 창에서 대상(지금 목록 · 제출 확인 · 선정)과 크기(A4 한 파일 · A1 건마다 PDF 압축)를 고름.
     건마다 사진을 받아(adminCtImg) 그림으로 그린 뒤 붙임. 진행 막대 · 「n / N건 만드는 중…」 · 중지 단추. 압축은 SheetJS CFB(zip)
   화면 상태: S.ui.ctDl = {scope, size, busy, i, n, stop} */
const ctDlReal = () => (BP_A.list||[]).filter(o=>!o.test&&o.st!=='draft');
function ctDlScopes(){ const fx=ctC().fixed, sh=bpAShown().filter(o=>!o.test&&o.st!=='draft');
  return [['shown','지금 목록',sh],['ok','제출 확인',ctDlReal().filter(o=>o.st==='ok')],['sel','선정',fx?ctDlReal().filter(o=>o.sel==='top'||o.sel==='pres').sort((a,b)=>(a.rank||99)-(b.rank||99)):null]]; }
const ctDlFn = s => String(s||'').replace(/[\\/:*?"<>|]/g,'').trim();
/* ── 목록 엑셀 ── */
function ctDlCell(f,v){ if(v==null) return '';
  if(f.type==='table') return (v||[]).filter(r=>r&&r.some(x=>String(x||'').trim())).map((r,i)=>`${i+1}. ${r.join(' → ')}`).join('\n');
  if(f.type==='photo'||f.type==='file'){ const n=(v.f||[]).filter(Boolean).length; return n?`${n}${f.type==='photo'?'장':'개'}`+((v.cap||[]).some(Boolean)?' · '+(v.cap||[]).filter(Boolean).join(' / '):''):''; }
  if(f.type==='agree') return v?'동의':'';
  return ctVal(v); }
async function ctListXl(){ const c=ctC(), L=bpAShown().filter(o=>!o.test), F=(c.form||[]).filter(f=>f.type!=='info'&&f.type!=='cls'&&f.type!=='field');
  if(!L.length) throw new Error('받을 제출이 없습니다.');
  await loadXL(); const head=['접수번호','상태','분야','강사명','학급','제출 시각','부족한 요건','보완 요청 사유',...F.map(f=>f.label.length>40?f.label.slice(0,39)+'…':f.label)];
  const rows=L.map(o=>[o.no||'',(BP_ST[o.st]||[o.st])[0],bpFShort(o.field||''),o.name||'',o.cls||'',o.subAt?String(o.subAt).slice(0,16):'',(o.miss||[]).join(', '),o.st==='fix'?o.why||'':'',...F.map(f=>ctDlCell(f,(o.d||{})[f.id]))]);
  const ws=XLSX.utils.aoa_to_sheet([head,...rows]); ws['!cols']=head.map((h,i)=>({wch:i<8?[10,9,10,8,22,16,20,24][i]:Math.min(48,Math.max(12,Math.max(...rows.map(r=>String(r[i]||'').length))/2))}));
  ws['!autofilter']={ref:XLSX.utils.encode_range({s:{r:0,c:0},e:{r:rows.length,c:head.length-1}})};
  const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'접수 목록');
  await saveXlsx(wb,`${ctDlFn(c.name)} 접수 목록_${grToday()}.xlsx`,{set textContent(v){ toast(v); }}); return L.length; }
/* ── 한꺼번에 PDF ── */
async function ctDlImg(o){ if(!(ctC().form||[]).some(f=>f.type==='photo')) return {}; const h=BP_IMG.get(o.id); if(h) return h;
  const d=await run('adminCtImg',ADMIN_KEY,ctCid(),o.id); BP_IMG.set(o.id,d||{}); return d||{}; }
const ctDlMsg = D => D.stage==='zip'?'압축 파일 만드는 중…':D.stage==='save'?'파일 저장 중…':D.n?`${Math.min(D.i+1,D.n)} / ${D.n}건 만드는 중…`:'준비하는 중…';
function ctDlProg(){ const D=S.ui.ctDl; if(!D) return; const b=document.getElementById('ctdl-bar'), t=document.getElementById('ctdl-tx'), g=document.querySelector('[data-act="ctdlgo"]');
  if(b){ b.style.transform=`scaleX(${D.n?D.i/D.n:0})`; b.parentElement.setAttribute('aria-valuenow',String(D.i)); }
  const m=ctDlMsg(D);
  if(t) t.textContent=m; if(g) g.innerHTML=`<span class="spin" aria-hidden="true"></span> ${m}`; }
async function ctDlRun(){ const U=S.ui, D=U.ctDl, c=ctC(), sc=ctDlScopes().find(x=>x[0]===D.scope), L=(sc&&sc[2])||[], poster=c.out==='poster', a1=poster&&D.size==='a1';
  if(!L.length) throw new Error('받을 것이 없습니다.');
  D.busy=true; D.i=0; D.n=L.length; D.stop=false; D.stage='make'; render(); ctDlProg(); await raLib();
  const base=`${ctDlFn(c.name)}_${({shown:'목록',ok:'제출 확인',sel:'선정'})[D.scope]}`;
  if(!a1){ const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
    for(let i=0;i<L.length;i++){ if(D.stop) break; D.i=i; ctDlProg(); const o=L[i], im=await ctDlImg(o);
      if(poster){ const cv=await bpCanvas(ctPosterD(c,o.d,o.name,o.field),ctPosterImg(im,c),2); if(i) pdf.addPage(); pdf.addImage(cv.toDataURL('image/jpeg',0.9),'JPEG',0,0,210,297); cv.width=cv.height=0; }
      else { const cv=await ctSheetCanvas(ctSheetHtml(c,o,im)); ctPdfAddLong(pdf,cv,i===0); cv.width=cv.height=0; } }
    if(D.stop) return 0; D.i=L.length; D.stage='save'; ctDlProg(); raSave(pdf.output('blob'),`${base}_${L.length}건_${grToday()}.pdf`); return L.length; }
  await loadXL(); const z=XLSX.CFB.utils.cfb_new();
  for(let i=0;i<L.length;i++){ if(D.stop) break; D.i=i; ctDlProg(); const o=L[i], im=await ctDlImg(o);
    const cv=await bpCanvas(ctPosterD(c,o.d,o.name,o.field),ctPosterImg(im,c),6), pdf=new window.jspdf.jsPDF({unit:'mm',format:[594,841],compress:true});
    pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',0,0,594,841); cv.width=cv.height=0;
    XLSX.CFB.utils.cfb_add(z,`${ctDlFn(o.no||'접수번호없음')}_${ctDlFn(o.name)}_A1.pdf`,new Uint8Array(pdf.output('arraybuffer'))); await new Promise(r=>setTimeout(r,0)); }
  if(D.stop) return 0; D.i=L.length; D.stage='zip'; ctDlProg(); await new Promise(r=>setTimeout(r,30));
  const out=XLSX.CFB.write(z,{fileType:'zip',type:'array'}); D.stage='save'; ctDlProg();
  raSave(new Blob([out],{type:'application/zip'}),`${base}_A1 포스터_${L.length}건_${grToday()}.zip`); return L.length; }
function ctDlView(){ const D=S.ui.ctDl; if(!D) return ''; const c=ctC(), poster=c.out==='poster', SC=ctDlScopes(), cur=SC.find(x=>x[0]===D.scope&&x[2])||SC.find(x=>x[2]&&x[2].length)||SC[0], n=(cur[2]||[]).length, a1=poster&&D.size==='a1', what=poster?'포스터':'요약표';
  const opt=(nm,v,l,on,dis,sub)=>`<label class="ct-o ctdl-o${on?' on':''}"><input type="radio" name="${nm}" data-ctdl="${nm}" value="${v}"${on?' checked':''}${dis||D.busy?' disabled':''}><span><b>${l}</b>${sub?`<small>${sub}</small>`:''}</span></label>`;
  return `<div class="bp-big" role="dialog" aria-modal="true" aria-labelledby="ctdl-h"><div class="bp-bigb ctdl"><div class="bf-row ctdl-hd"><h2 id="ctdl-h">${what} 한꺼번에 받기</h2>${D.busy?'':'<button type="button" class="btn sm" data-act="ctdlx">닫기</button>'}</div>
   <fieldset class="ctdl-f"><legend>받을 대상</legend>${SC.map(([k,l,L])=>opt('scope',k,L?`${l} · ${L.length.toLocaleString('ko-KR')}건`:`${l} · 확정 전`,cur[0]===k,!L||!L.length,!L?'선정 확정 뒤에 고를 수 있습니다':k==='shown'?'위 목록에 건 조건대로 (작성 중 · 시험 제출 뺌)':'')).join('')}</fieldset>
   <fieldset class="ctdl-f"><legend>크기</legend>${opt('size','a4',`A4 · 한 파일 (${n}장${poster?'':' 이상'} PDF)`,!a1,false,'화면 보기 · 보고서용')}${poster?opt('size','a1','A1 인쇄용 · 건마다 PDF (압축 파일)',a1,false,`인쇄소에 넘길 때 · 한 건에 몇 MB · ${n}건이면 ${Math.max(1,Math.round(n*4/60))}분 안팎`):''}</fieldset>
   ${D.busy?`<div class="ctdl-p"><div class="ctdl-track" role="progressbar" aria-label="만드는 중" aria-valuemin="0" aria-valuemax="${D.n}" aria-valuenow="${D.i}"><i id="ctdl-bar" style="transform:scaleX(${D.n?D.i/D.n:0})"></i></div><p id="ctdl-tx" aria-live="polite">${ctDlMsg(D)}</p><p class="small muted">만드는 동안 이 창을 닫거나 다른 화면으로 옮기지 마시기 바랍니다.</p></div>`:''}
   ${D.err?`<div class="notice bad" role="alert">${esc(D.err)}</div>`:''}
   <div class="bf-row ctdl-ft">${D.busy?`<button type="button" class="btn ghost" data-act="ctdlstop" ${D.stop?'disabled':''}>${D.stop?'멈추는 중…':'중지'}</button><button type="button" class="btn pri" data-act="ctdlgo" disabled><span class="spin" aria-hidden="true"></span> ${ctDlMsg(D)}</button>`
     :`<button type="button" class="btn" data-act="ctdlx">취소</button><button type="button" class="btn pri" data-act="ctdlgo" ${n?'':'disabled'}>${n}건 받기</button>`}</div></div></div>`; }
function ctDlAct(a,el){ const U=S.ui;
  switch(a){
    case 'ctlistxl': { if(U.ctXl) return false; U.ctXl=true; render(); ctListXl().then(n=>{ U.ctXl=false; render(); toast(`접수 목록 ${n}건을 엑셀로 받았습니다`); }).catch(e=>{ U.ctXl=false; render(); toast(e.message||errMsg(e)); }); return false; }
    case 'ctdl': { const SC=ctDlScopes(); U.ctDl={scope:(SC.find(x=>x[0]==='ok'&&x[2].length)||SC[0])[0],size:'a4'}; setTimeout(()=>{ const b=document.querySelector('.ctdl input:checked'); if(b) b.focus(); },30); return true; }
    case 'ctdlx': if(U.ctDl&&U.ctDl.busy) return false; { U.ctDl=null; setTimeout(()=>{ const b=document.querySelector('[data-act="ctdl"]'); if(b) b.focus(); },30); } return true;
    case 'ctdlstop': if(U.ctDl&&U.ctDl.busy&&confirm('만들기를 멈출까요?\n지금까지 만든 것은 저장되지 않습니다.')){ U.ctDl.stop=true; render(); } return false;
    case 'ctdlgo': { const D=U.ctDl; if(!D||D.busy) return false; D.err=''; const SC=ctDlScopes(), cur=SC.find(x=>x[0]===D.scope&&x[2])||SC.find(x=>x[2]&&x[2].length); if(cur) D.scope=cur[0];
      if(D.size==='a1'&&ctC().out==='poster'&&cur[2].length>30&&!confirm(`A1 포스터 ${cur[2].length}건을 만듭니다. 몇 분 걸리고 파일이 큽니다. 계속할까요?`)) return false;
      ctDlRun().then(n=>{ const st=D.stop; D.busy=false; if(st){ D.stop=false; render(); toast('만들기를 멈췄습니다'); return; } U.ctDl=null; render(); toast(`${n}건을 받았습니다`); })
        .catch(e=>{ D.busy=false; D.err=(e&&e.message)||errMsg(e); render(); }); return false; }
  }
  return null; }
document.addEventListener('change',e=>{ const t=e.target, D=S&&S.ui&&S.ui.ctDl; if(!t||!D||D.busy||!t.dataset||t.dataset.ctdl==null) return; D[t.dataset.ctdl]=t.value; render(); const n=document.querySelector(`[data-ctdl="${t.dataset.ctdl}"][value="${t.value}"]`); if(n) n.focus(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S&&S.ui&&S.ui.ctDl&&!S.ui.ctDl.busy){ S.ui.ctDl=null; render(); } });
window.addEventListener('beforeunload',e=>{ if(S&&S.ui&&S.ui.ctDl&&S.ui.ctDl.busy){ e.preventDefault(); e.returnValue=''; } });
