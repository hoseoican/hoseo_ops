/* ===== 외부 연수 이수증 =====
   기준정보 「강사 평가 · 연수」에서 인정 연수 유형(이름 · 과정 · 차시 상한 · 안내)을 정해 두면,
   강사가 유형을 고르고 연수명 · 이수일 · 차시 · 이수증(사진 · PDF)을 냄 → 운영 담당자가 이수증을 보고 승인(연수 이력에 들어감) 또는 사유를 골라 반려(강사가 고쳐서 다시 냄).
   서버: teacherTrxSubmit · teacherTrxCancel · adminTrxLoad · adminTrxFile · adminTrxDecide. 기록은 S.trx (관리자: 전체, 강사: 본인 것) */
const TRX_COURSES = [['공통','공통과정'],['프로그램','프로그램 연수']];
const TRX_ST = {wait:['확인 중','w'],ok:['승인','ok'],no:['반려','no']};
const TRX_WHY = ['흐린 사진 · 글씨가 안 보임','차시 불일치','이수일 불일치','인정 유형 아님','본인 이름 불일치','이수증이 아님'];
const trxTypes = () => (tsSet().trx||[]).filter(x=>x&&x.id&&x.name&&!x.off);
const trxType = id => (tsSet().trx||[]).find(x=>x.id===id)||null;
const trxCrs = c => (TRX_COURSES.find(x=>x[0]===c)||[c,c||'공통과정'])[1];
const trxDt = v => { const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})/); return m?`${+m[1]}. ${+m[2]}. ${+m[3]}.`:''; };
const trxAt = v => { const m=String(v||'').match(/^\d{4}-(\d{2})-(\d{2})\s+(\d{2}:\d{2})/); return m?`${+m[1]}/${+m[2]} ${m[3]}`:esc(v||''); };
const trxChip = o => { const s=TRX_ST[o.status]||['',''], tip=o.status==='ok'?'승인되어 연수 이력에 들어갔습니다':''; return `<span class="trxst ${s[1]}"${tip?` title="${tip}"`:''}>${s[0]}</span>`; };
const trxWait = () => (S.trx||[]).filter(o=>o.status==='wait');
function trxErr(e){ return String((e&&e.message)||e||'').replace(/^Error:\s*/,''); }

/* ---------- 강사 화면 ---------- */
function trxMine(t){ return (S.trx||[]).filter(o=>o.tid===t.id).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||''))); }
function tTrxBox(t){ const TY=trxTypes(); if(!TY.length||!t||t.example) return ''; const L=trxMine(t), F=S.ui.trxF;
  const row=o=>`<div class="trx-r ${o.status}"><div class="trx-rm"><b>${esc(o.tname||'')}</b><span class="small muted">${esc(o.typeName||'')} · ${trxDt(o.date)} · ${+o.hours||0}차시</span></div>${trxChip(o)}
    ${o.status==='no'?`<div class="trx-why"><b>반려 사유</b> ${esc(o.why||'')}${o.memo?` · ${esc(o.memo)}`:''}<button class="btn sm pri" data-act="trxre" data-v="${esc(o.id)}">고쳐서 다시 제출</button></div>`:''}
    ${o.status==='wait'?`<button class="btn sm ghost trx-cx" data-act="trxcx" data-v="${esc(o.id)}">제출 취소</button>`:''}</div>`;
  return `<div class="trx" id="trx-box"><div class="row between" style="gap:8px;align-items:center"><div><b>외부 연수 이수증</b>${L.filter(o=>o.status==='wait').length?` <span class="trxst w">확인 중 ${L.filter(o=>o.status==='wait').length}건</span>`:''}</div>${F?'':'<button class="btn sm pri" data-act="trxnew">이수증 제출</button>'}</div>
   <div class="small muted">호서대가 인정한 다른 기관 · 사이트 연수를 이수했다면 이수증을 올려 주세요. 운영 담당자가 확인하면 연수 이력에 들어갑니다.</div>
   <details class="trx-ty"><summary class="small">인정 연수 유형 ${TY.length}개 보기</summary><ul>${TY.map(x=>`<li><b>${esc(x.name)}</b> <span class="muted">${esc(trxCrs(x.course))}${+x.max?` · 최대 ${+x.max}차시`:''}</span>${x.note?`<div class="small muted">${esc(x.note)}</div>`:''}</li>`).join('')}</ul><div class="small muted">목록에 없는 연수는 인정되지 않습니다.</div></details>
   ${F?trxForm(F,TY):''}
   ${L.length?`<div class="trx-l">${L.map(row).join('')}</div>`:''}</div>`; }
function trxForm(F,TY){ const ty=TY.find(x=>x.id===F.type), today=kstNow().slice(0,10), re=!!F.id;
  return `<div class="trx-f" role="group" aria-label="이수증 제출">
   ${re?'<div class="notice small">반려된 제출을 고쳐서 다시 냅니다. 이수증 파일을 바꾸지 않으면 전에 올린 파일로 다시 확인합니다.</div>':''}
   <label class="f">인정 연수 유형 *<select id="trx-type"><option value="">고르세요</option>${TY.map(x=>`<option value="${esc(x.id)}" ${F.type===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
   ${ty?`<div class="trx-tyi"><span class="trxst ok">${esc(trxCrs(ty.course))}</span>${+ty.max?` <span>최대 <b>${+ty.max}</b>차시까지 인정</span>`:''}${ty.note?`<div class="small muted">${esc(ty.note)}</div>`:''}</div>`:''}
   <label class="f">연수명 *<input id="trx-tname" value="${esc(F.tname||'')}" placeholder="이수증에 적힌 연수명 그대로" maxlength="80"></label>
   <div class="trx-2"><label class="f">이수일 *<input id="trx-date" type="date" max="${today}" value="${esc(F.date||'')}"></label><label class="f">차시 *<input id="trx-hours" type="number" inputmode="decimal" min="0.5" step="0.5" ${ty&&+ty.max?`max="${+ty.max}"`:''} value="${esc(F.hours||'')}" placeholder="${ty&&+ty.max?'최대 '+(+ty.max):'예: 15'}"></label></div>
   <div class="f">이수증 *<label class="trx-up ${F.file?'on':''}" for="trx-file"><input id="trx-file" type="file" accept="image/jpeg,image/png,image/heic,image/webp,.pdf,application/pdf" hidden>
     <span class="trx-upi" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg></span>
     <span>${F.file?`<b>${esc(F.fname||'이수증')}</b> <span class="muted">· 다른 파일로 바꾸려면 누르세요</span>`:F.reading?'파일을 읽는 중…':re?'새 이수증 올리기 <span class="muted">(바꾸지 않으면 전 파일 그대로)</span>':'사진 또는 PDF 올리기 <span class="muted">(PDF는 3MB 이하)</span>'}</span></label></div>
   <div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-act="trxfx" ${F.busy?'disabled':''}>취소</button><button class="btn pri" data-act="trxgo" ${F.busy||F.reading?'disabled':''}>${F.busy?'<span class="spin" aria-hidden="true"></span> 제출 중…':re?'다시 제출':'제출'}</button></div></div>`; }
function trxRead(){ const F=S.ui.trxF; if(!F) return; const g=id=>document.getElementById(id);
  if(g('trx-type')) F.type=g('trx-type').value; if(g('trx-tname')) F.tname=g('trx-tname').value; if(g('trx-date')) F.date=g('trx-date').value; if(g('trx-hours')) F.hours=g('trx-hours').value; }
/* 사진은 긴 쪽 1800px · JPEG로 줄여서 보냄(휴대폰 사진도 1MB 안팎). PDF는 그대로(3MB 이하) */
function trxFileRead(file){ return new Promise((ok,no)=>{
  const isPdf=/pdf$/i.test(file.type)||/\.pdf$/i.test(file.name);
  if(isPdf){ if(file.size>3*1024*1024) return no(new Error('PDF가 3MB를 넘습니다. 사진으로 찍어 올리거나 용량을 줄여 주세요.')); const r=new FileReader(); r.onload=()=>ok(String(r.result).replace(/^data:[^;]*;/,'data:application/pdf;')); r.onerror=()=>no(new Error('파일을 읽지 못했습니다.')); r.readAsDataURL(file); return; }
  if(String(file.type||'').toLowerCase().indexOf('image')!==0&&!/\.(jpe?g|png|heic|webp)$/i.test(file.name)) return no(new Error('사진(jpg · png) 또는 PDF만 올릴 수 있습니다.'));
  const url=URL.createObjectURL(file), im=new Image();
  im.onload=()=>{ const k=Math.min(1,1800/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement('canvas'); c.width=Math.round(im.naturalWidth*k); c.height=Math.round(im.naturalHeight*k);
    const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg',0.85)); };
  im.onerror=()=>{ URL.revokeObjectURL(url); no(new Error('이 사진 형식은 열 수 없습니다. jpg · png로 올려 주세요.')); };
  im.src=url; }); }
document.addEventListener('change',e=>{ const t=e.target; if(!t||!S||!S.ui) return;
  if(t.id==='trx-type'){ trxRead(); render(); return; }
  if(t.id==='trx-file'&&t.files&&t.files[0]){ const F=S.ui.trxF; if(!F) return; trxRead(); const f=t.files[0]; F.reading=true; render();
    trxFileRead(f).then(d=>{ F.file=d; F.fname=f.name; F.reading=false; render(); }).catch(err=>{ F.reading=false; render(); toast(trxErr(err)); }); return; }
  if(t.dataset&&t.dataset.trxh!=null){ const U=S.ui; U.trxH={...(U.trxH||{}),[t.dataset.trxh]:t.value}; return; }
  if(t.dataset&&t.dataset.trxsel!=null){ const U=S.ui; U.trxSel={...(U.trxSel||{}),[t.dataset.trxsel]:t.checked}; render(); return; }
  if(t.id==='trx-all'){ const U=S.ui, L=trxShown().filter(o=>o.status==='wait'); U.trxSel={...(U.trxSel||{})}; L.forEach(o=>{ U.trxSel[o.id]=t.checked; }); render(); return; }
  if(t.dataset&&t.dataset.trxtyoff!=null){ const x=(S.ui.trxTy||[])[+t.dataset.trxtyoff]; if(x) x.off=t.checked; return; }
  if(t.dataset&&t.dataset.trxty!=null){ const D=S.ui.trxTy; if(!D) return; const i=+t.dataset.trxty, k=t.dataset.k; if(D[i]) D[i][k]=t.value; return; }
});
/* 강사 쪽 서버 호출: App.html 의 window.trxTCall (토큰을 붙여 부르고 받은 자료로 화면을 다시 그림) */
function trxTRun(fn,...args){ if(typeof window.trxTCall!=='function') return Promise.reject(new Error('지금은 제출할 수 없습니다. 새로 고침해 주세요.')); return window.trxTCall(fn,...args); }

/* ---------- 기준정보 · 인정 연수 유형 ---------- */
function trxTypeEditor(){ const U=S.ui, D=U.trxTy, L=D||(tsSet().trx||[]), ed=!!D;
  const head=`<div class="row between" style="gap:8px;align-items:center"><span class="small"><b>인정 외부 연수 유형</b> <span class="muted">${trxTypes().length}개 · 강사가 이 유형만 골라 이수증을 냅니다</span></span>${ed?'':`<button class="btn sm" data-act="trxtyed">${L.length?'유형 수정':'유형 추가'}</button>`}</div>`;
  if(!ed) return `<div class="trx-tyset">${head}${L.length?`<div class="tw"><table class="noenh trx-tyt"><thead><tr><th>유형</th><th>과정</th><th class="num">차시 상한</th><th>강사에게 보이는 안내</th></tr></thead><tbody>${L.map(x=>`<tr class="${x.off?'muted':''}"><td><b>${esc(x.name)}</b>${x.off?' <span class="chip sm">숨김</span>':''}</td><td>${esc(trxCrs(x.course))}</td><td class="num">${+x.max||'-'}</td><td class="small">${esc(x.note||'')}</td></tr>`).join('')}</tbody></table></div>`:'<div class="small muted">아직 정한 유형이 없어 강사 화면에 이수증 제출 칸이 나오지 않습니다.</div>'}</div>`;
  return `<div class="trx-tyset">${head}<div class="tw"><table class="noenh trx-tyt ed"><thead><tr><th>유형 *</th><th style="width:150px">과정</th><th style="width:96px">차시 상한 *</th><th>강사에게 보이는 안내</th><th style="width:70px">숨김</th><th style="width:40px"></th></tr></thead><tbody>
    ${D.map((x,i)=>`<tr><td><input data-trxty="${i}" data-k="name" value="${esc(x.name||'')}" placeholder="예: 교육청 직무연수" aria-label="유형 이름"></td><td><select data-trxty="${i}" data-k="course" aria-label="과정">${TRX_COURSES.map(([v,l])=>`<option value="${v}" ${(x.course||'공통')===v?'selected':''}>${l}</option>`).join('')}</select></td><td><input data-trxty="${i}" data-k="max" type="number" min="0.5" step="0.5" value="${esc(x.max||'')}" aria-label="차시 상한"></td><td><input data-trxty="${i}" data-k="note" value="${esc(x.note||'')}" placeholder="예: 교육청 연수원 · 중앙교육연수원 온라인 직무연수" aria-label="안내"></td><td class="c"><input type="checkbox" data-trxtyoff="${i}" ${x.off?'checked':''} aria-label="강사 화면에서 숨김"></td><td><button type="button" class="ivqdelb" data-act="trxtydel" data-i="${i}" title="이 유형 빼기" aria-label="이 유형 빼기">×</button></td></tr>`).join('')||'<tr><td colspan="6" class="muted small">「+ 유형 추가」를 눌러 주세요</td></tr>'}</tbody></table></div>
    <div class="row between" style="gap:8px"><button class="btn sm" data-act="trxtyadd">+ 유형 추가</button><span class="row" style="gap:6px"><button class="btn sm" data-act="trxtyx">취소</button><button class="btn sm pri" data-act="trxtysave" ${U.trxTyBusy?'disabled':''}>${U.trxTyBusy?'<span class="spin" aria-hidden="true"></span> 저장 중…':'유형 저장'}</button></span></div>
    <div class="small muted">이미 낸 이수증이 있는 유형은 빼지 말고 「숨김」으로 두세요. 숨긴 유형은 새로 낼 때 고를 수 없습니다.</div></div>`; }

/* ---------- 운영 담당자 · 이수증 확인 ---------- */
function trxShown(){ const f=S.ui.trxSt||'wait'; return (S.trx||[]).filter(o=>f==='all'||o.status===f).sort((a,b)=>f==='wait'?String(a.at||'').localeCompare(String(b.at||'')):String(b.decAt||b.at||'').localeCompare(String(a.decAt||a.at||''))); }
const trxSelIds = () => trxShown().filter(o=>o.status==='wait'&&(S.ui.trxSel||{})[o.id]).map(o=>o.id);
function trxAdminPanel(){ if(S.adminOrg) return ''; const L=S.trx||[]; if(!L.length&&!trxTypes().length) return '';
  const U=S.ui, f=U.trxSt||'wait', shown=trxShown(), sel=trxSelIds(), n=k=>L.filter(o=>k==='all'||o.status===k).length, nw=n('wait');
  const chip=(k,l)=>`<button type="button" class="${f===k?'on':''}" aria-pressed="${f===k}" data-act="trxst" data-v="${k}">${l} <b>${n(k)}</b></button>`;
  const allOn=shown.some(o=>o.status==='wait')&&shown.filter(o=>o.status==='wait').every(o=>(U.trxSel||{})[o.id]);
  const row=o=>{ const w=o.status==='wait', ty=trxType(o.type), mx=ty&&+ty.max, hv=(U.trxH||{})[o.id]!=null?U.trxH[o.id]:o.hours;
    return `<tr class="${w&&(U.trxSel||{})[o.id]?'sel':''}">${f==='wait'?`<td class="c">${w?`<input type="checkbox" data-trxsel="${esc(o.id)}" ${(U.trxSel||{})[o.id]?'checked':''} aria-label="${esc(o.name)} 선택">`:''}</td>`:''}
     <td><b>${esc(o.name||'')}</b></td><td class="small">${esc(o.typeName||'')}<div class="muted">${esc(trxCrs(o.course))}</div></td><td>${esc(o.tname||'')}${(o.hist||[]).length?` <span class="chip sm" title="${esc((o.hist||[]).map(h=>'반려: '+(h.why||'')).join('\n'))}">다시 제출</span>`:''}</td><td class="mono nowrap">${trxDt(o.date)}</td>
     <td class="num">${w?`<input class="trx-h" type="number" min="0.5" step="0.5" ${mx?`max="${mx}"`:''} data-trxh="${esc(o.id)}" value="${esc(hv)}" aria-label="${esc(o.name)} 인정 차시" title="이수증과 다르면 고쳐서 승인하세요">`:+o.hours||0}</td>
     <td class="small nowrap">${trxAt(o.at)}</td>
     <td>${trxChip(o)}${o.status==='no'?`<div class="small muted">${esc(o.why||'')}${o.memo?' · '+esc(o.memo):''}</div>`:''}${o.decAt?`<div class="small muted">${trxAt(o.decAt)} ${esc(o.decBy||'')}</div>`:''}</td>
     <td><button class="btn sm${w?' pri':''}" data-act="trxview" data-v="${esc(o.id)}">이수증 보기</button></td></tr>`; };
  /* 11.398: 강사 평가 · 연수 탭의 「연수 요건」 바로 아래 상자(인정 외부 연수 유형과 이어진 일). 머리 = 상태별 수 단추 한 줄, 확인할 것이 없으면 안내 한 줄 */
  return `<div class="conds trxadm" id="trx-adm"><div class="conds-h"><span class="row" style="gap:6px;align-items:center">외부 연수 이수증 ${qt(['강사가 낸 다른 기관 · 사이트 연수 이수증','「이수증 보기」에서 보고 승인 · 반려(창 안에서 다음 건으로 넘어감)','승인하면 그 강사 연수 이력에 바로 들어가고 점수 · 연수 요건에 반영','반려하면 강사 화면에 사유가 보이고, 강사가 고쳐서 다시 낼 수 있음','인정 유형은 기준정보 「강사 평가 · 연수」에서 정함'])}</span><span class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="st-seg trxseg" role="group" aria-label="이수증 상태">${chip('wait','확인 대기')}${chip('ok','승인')}${chip('no','반려')}${chip('all','전체')}</span><button type="button" class="lnk small" data-act="trxload">새로 고침</button></span></div><div class="stack" style="padding:10px 12px">
   ${shown.length?`<div class="tw"><table class="noenh trx-t"><thead><tr>${f==='wait'?`<th class="c" style="width:34px"><input type="checkbox" id="trx-all" ${allOn?'checked':''} aria-label="모두 선택"></th>`:''}<th>강사</th><th>유형</th><th>연수명</th><th>이수일</th><th class="num">차시</th><th>제출</th><th>상태</th><th><span class="sr-only">이수증</span></th></tr></thead><tbody>${shown.map(row).join('')}</tbody></table></div>`:`<div class="small muted">${f==='wait'?'확인할 이수증이 없습니다. 강사가 이수증을 내면 여기에 뜨고, 「강사 평가 · 연수」 탭에 빨간 표시가 붙습니다.':'해당하는 제출이 없습니다.'}</div>`}
   ${f==='wait'&&shown.length?`<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn sm" data-act="trxrej" ${sel.length?'':'disabled'}>선택한 ${sel.length}건 반려</button><button class="btn sm pri" data-act="trxok" ${sel.length&&!U.trxBusy?'':'disabled'}>${U.trxBusy==='ok'?'<span class="spin" aria-hidden="true"></span> 승인 중…':`선택한 ${sel.length}건 승인`}</button></div>`:''}
   ${U.trxRej&&!U.trxView?trxRejForm(U.trxRej):''}
   ${U.trxView?trxViewer(U.trxView):''}</div></div>`; }
function trxRejForm(R){ const U=S.ui, L=(S.trx||[]).filter(o=>R.ids.includes(o.id));
  return `<div class="ov ivqov" data-act="trxrejx"><div class="ivqdm" role="dialog" aria-modal="true" aria-label="이수증 반려"><div><b>이수증 반려 · ${L.length}건</b><div class="small muted">${L.map(o=>esc(o.name+' · '+o.tname)).join('<br>')}</div></div>
   <div class="stack" style="gap:6px"><div class="small"><b>반려 사유 *</b></div><div class="trx-why-c">${TRX_WHY.map(w=>`<button type="button" class="${R.why===w?'on':''}" data-act="trxwhy" data-v="${esc(w)}">${esc(w)}</button>`).join('')}</div>
    <label class="f small">강사에게 덧붙일 말 <input id="trx-memo" value="${esc(R.memo||'')}" maxlength="200" placeholder="예: 이수증에는 8차시로 적혀 있습니다"></label></div>
   <div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-act="trxrejx">취소</button><button class="btn danger" data-act="trxrejgo" ${R.why&&!U.trxBusy?'':'disabled'}>${U.trxBusy==='no'?'<span class="spin" aria-hidden="true"></span> 반려 중…':'반려'}</button></div></div></div>`; }
const TRX_FILES = new Map();
function trxViewer(V){ const o=(S.trx||[]).find(x=>x.id===V.id); if(!o) return ''; const U=S.ui, w=o.status==='wait', F=TRX_FILES.get(o.id), wl=trxShown().filter(x=>x.status==='wait'), i=wl.findIndex(x=>x.id===o.id), ty=trxType(o.type), hv=(U.trxH||{})[o.id]!=null?U.trxH[o.id]:o.hours;
  const doc=!F?'<div class="trxv-ld"><span class="spin" aria-hidden="true"></span> 이수증을 불러오는 중…</div>':F.err?`<div class="trxv-ld lv-crit">${esc(F.err)}</div>`:/pdf/.test(F.mime)?`<iframe class="trxv-doc" src="${F.url}" title="이수증 PDF"></iframe>`:`<img class="trxv-doc" src="${F.url}" alt="${esc(o.name)} 이수증">`;
  return `<div class="ov ivqov" data-act="trxviewx"><div class="ivqdm trxv" role="dialog" aria-modal="true" aria-label="이수증 보기">
   <div class="row between" style="gap:8px;align-items:flex-start"><div><b>${esc(o.name)} · ${esc(o.tname)}</b><div class="small muted">${esc(o.typeName||'')} · ${esc(trxCrs(o.course))} · 이수일 ${trxDt(o.date)}${ty&&+ty.max?` · 상한 ${+ty.max}차시`:''}</div></div><div class="row" style="gap:6px">${w&&wl.length>1?`<span class="small muted">${i+1} / ${wl.length}</span>`:''}${F&&F.url?`<a class="btn sm" href="${F.url}" target="_blank" rel="noopener" download="${esc(F.name||'이수증')}">새 창</a>`:''}<button class="btn sm" data-act="trxviewx" aria-label="닫기">닫기</button></div></div>
   <div class="trxv-in">${doc}</div>
   <div class="row between" style="gap:8px;align-items:center;flex-wrap:wrap"><div>${w?`<label class="row small" style="gap:6px">인정 차시 <input class="trx-h" type="number" min="0.5" step="0.5" ${ty&&+ty.max?`max="${+ty.max}"`:''} data-trxh="${esc(o.id)}" value="${esc(hv)}" aria-label="인정 차시"> <span class="muted">강사 입력 ${+o.hours||0}차시</span></label>`:trxChip(o)}</div>
    ${w?`<div class="row" style="gap:8px"><button class="btn" data-act="trxrej1" data-v="${esc(o.id)}">반려</button><button class="btn pri" data-act="trxok1" data-v="${esc(o.id)}" ${U.trxBusy?'disabled':''}>${U.trxBusy==='ok'?'<span class="spin" aria-hidden="true"></span> 승인 중…':`승인${wl.length>1?' · 다음':''}`}</button></div>`:''}</div>
   ${U.trxRej?trxRejInline(U.trxRej):''}</div></div>`; }
function trxRejInline(R){ const U=S.ui; return `<div class="trx-rejin stack" style="gap:6px"><div class="small"><b>반려 사유 *</b></div><div class="trx-why-c">${TRX_WHY.map(w=>`<button type="button" class="${R.why===w?'on':''}" data-act="trxwhy" data-v="${esc(w)}">${esc(w)}</button>`).join('')}</div>
   <label class="f small">강사에게 덧붙일 말 <input id="trx-memo" value="${esc(R.memo||'')}" maxlength="200" placeholder="예: 이수증에는 8차시로 적혀 있습니다"></label>
   <div class="row" style="justify-content:flex-end;gap:8px"><button class="btn sm" data-act="trxrejx">반려 취소</button><button class="btn sm danger" data-act="trxrejgo" ${R.why&&!U.trxBusy?'':'disabled'}>${U.trxBusy==='no'?'<span class="spin" aria-hidden="true"></span> 반려 중…':'반려'}</button></div></div>`; }
function trxFileLoad(id){ if(TRX_FILES.has(id)) return; TRX_FILES.set(id,null);
  run('adminTrxFile',ADMIN_KEY,id).then(d=>{ try{ const b=atob(String(d.data).split(',')[1]), u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i); const bl=new Blob([u],{type:d.mime}); TRX_FILES.set(id,{url:URL.createObjectURL(bl),mime:d.mime,name:d.name}); }catch(e){ TRX_FILES.set(id,{err:'이수증을 열지 못했습니다.'}); } render(); })
   .catch(e=>{ TRX_FILES.set(id,{err:trxErr(e)}); render(); }); }
function trxLoad(){ const U=S.ui; U.trxLoading=true; return run('adminTrxLoad',ADMIN_KEY).then(d=>{ S.trx=d.list||[]; U.trxLoading=false; render(); }).catch(e=>{ U.trxLoading=false; render(); toast('불러오지 못했습니다: '+trxErr(e)); }); }
function trxDecide(ids,act,why,memo){ const U=S.ui, H={}; ids.forEach(id=>{ const v=(U.trxH||{})[id]; if(v!=null&&v!=='') H[id]=+v; });
  if(act==='ok'){ for(const id of ids){ const o=(S.trx||[]).find(x=>x.id===id), ty=o&&trxType(o.type), h=H[id]!=null?H[id]:+(o&&o.hours); if(!(h>0)){ toast(`${o?o.name:''} 인정 차시를 확인해 주세요`); return Promise.resolve(false); } if(ty&&+ty.max&&h>+ty.max){ toast(`${o.name} · ${ty.name} 유형은 최대 ${+ty.max}차시입니다`); return Promise.resolve(false); } } }
  U.trxBusy=act; render();
  return run('adminTrxDecide',ADMIN_KEY,ids,act,why||'',memo||'',H).then(d=>{ S.trx=d.list||S.trx; if(d.insts&&d.insts.length&&typeof ivMergeInsts==='function') ivMergeInsts(d.insts);
    U.trxBusy=''; ids.forEach(id=>{ if(U.trxSel) delete U.trxSel[id]; if(U.trxH) delete U.trxH[id]; }); toast(act==='ok'?`${d.n}건 승인 · 연수 이력에 넣었습니다`:`${d.n}건 반려했습니다 · 강사 화면에 사유가 보입니다`); render(); return true; })
   .catch(e=>{ U.trxBusy=''; render(); toast((act==='ok'?'승인':'반려')+'하지 못했습니다: '+trxErr(e)); return false; }); }
/* 보기 창: 승인 · 반려 뒤 다음 확인 대기 건으로 */
function trxNext(id){ const wl=trxShown().filter(x=>x.status==='wait'), U=S.ui; const nx=wl.find(x=>x.id!==id); if(nx){ U.trxView={id:nx.id}; trxFileLoad(nx.id); } else { U.trxView=null; toast('확인할 이수증을 모두 처리했습니다'); } render(); }

function trxAct(a,el){ const U=S.ui;
  switch(a){
    /* 강사 */
    case 'trxnew': U.trxF={type:'',tname:'',date:'',hours:''}; setTimeout(()=>{ const b=document.getElementById('trx-box'); if(b) b.scrollIntoView({block:'nearest',behavior:'smooth'}); },30); return true;
    case 'trxre': { const t=S.instructors.find(x=>x.id===U.tAuth), o=t&&trxMine(t).find(x=>x.id===el.dataset.v); if(!o) return false; U.trxF={id:o.id,type:o.type,tname:o.tname,date:o.date,hours:String(o.hours||'')}; return true; }
    case 'trxfx': { trxRead(); const F=U.trxF; if(F&&(F.file||F.tname||F.hours)&&!confirm('적던 내용을 지우고 닫을까요?')) return false; U.trxF=null; return true; }
    case 'trxgo': { trxRead(); const F=U.trxF; if(!F||F.busy) return false; const ty=trxType(F.type), h=+F.hours;
      if(!ty) { toast('인정 연수 유형을 골라 주세요'); return false; } if(!String(F.tname||'').trim()){ toast('연수명을 이수증에 적힌 대로 입력해 주세요'); return false; }
      if(!/^\d{4}-\d{2}-\d{2}$/.test(F.date||'')||F.date>kstNow().slice(0,10)){ toast('이수일을 확인해 주세요'); return false; }
      if(!(h>0)||Math.round(h*2)!==h*2){ toast('차시를 숫자로 입력해 주세요 (0.5 단위)'); return false; } if(+ty.max&&h>+ty.max){ toast(`${ty.name} 유형은 최대 ${+ty.max}차시까지 인정됩니다`); return false; }
      if(!F.file&&!F.id){ toast('이수증 파일을 올려 주세요'); return false; }
      F.busy=true; render();
      trxTRun('teacherTrxSubmit',{id:F.id||'',type:F.type,tname:F.tname.trim(),date:F.date,hours:h,file:F.file||'',fname:F.fname||''}).then(()=>{ S.ui.trxF=null; render(); toast(F.id?'다시 제출했습니다. 운영 담당자가 확인하면 연수 이력에 들어갑니다':'제출했습니다. 운영 담당자가 확인하면 연수 이력에 들어갑니다'); })
       .catch(e=>{ if(S.ui.trxF) S.ui.trxF.busy=false; render(); toast(trxErr(e)); }); return true; }
    case 'trxcx': { if(!confirm('이 이수증 제출을 취소할까요? 취소하면 확인 목록에서 빠집니다.')) return false; el.disabled=true;
      trxTRun('teacherTrxCancel',el.dataset.v).then(()=>toast('제출을 취소했습니다')).catch(e=>{ el.disabled=false; toast(trxErr(e)); }); return false; }
    /* 기준정보 · 유형 */
    case 'trxtyed': U.trxTy=(tsSet().trx||[]).map(x=>({...x})); if(!U.trxTy.length) U.trxTy.push({id:'ty'+Date.now().toString(36),name:'',course:'공통',max:'',note:''}); return true;
    case 'trxtyadd': U.trxTy=(U.trxTy||[]).concat([{id:'ty'+Date.now().toString(36),name:'',course:'공통',max:'',note:''}]); return true;
    case 'trxtydel': { const i=+el.dataset.i, x=(U.trxTy||[])[i]; if(!x) return false; const used=(S.trx||[]).some(o=>o.type===x.id);
      if(used){ toast('이 유형으로 낸 이수증이 있어 뺄 수 없습니다. 「숨김」으로 두세요'); return false; }
      if((x.name||x.max||x.note)&&!confirm(`「${x.name||'이름 없는 유형'}」 유형을 뺄까요?`)) return false; U.trxTy.splice(i,1); return true; }
    case 'trxtyx': { const cur=JSON.stringify(tsSet().trx||[]), dr=JSON.stringify((U.trxTy||[]).filter(x=>x.name||x.max||x.note)); if(cur!==dr&&!confirm('고친 내용을 저장하지 않고 닫을까요?')) return false; U.trxTy=null; return true; }
    case 'trxtysave': { const L=(U.trxTy||[]).map(x=>({id:x.id,name:String(x.name||'').trim(),course:x.course||'공통',max:+x.max||0,note:String(x.note||'').trim(),...(x.off?{off:true}:{})})).filter(x=>x.name||x.max||x.note);
      const bad=L.find(x=>!x.name||!(x.max>0)); if(bad){ toast('유형 이름과 차시 상한을 모두 입력해 주세요'); return false; }
      const nm=L.map(x=>x.name.replace(/\s/g,'')); if(new Set(nm).size!==nm.length){ toast('같은 이름의 유형이 있습니다'); return false; }
      U.trxTyBusy=true; render(); S.tScore={...tsSet(),trx:L}; save();
      setTimeout(()=>{ U.trxTyBusy=false; U.trxTy=null; render(); toast(`인정 연수 유형 ${L.filter(x=>!x.off).length}개를 저장했습니다`); },500); return false; }
    /* 운영 담당자 · 확인 */
    case 'trxst': U.trxSt=el.dataset.v; return true;
    case 'trxload': TRX_FILES.clear(); trxLoad(); return true;
    case 'trxview': U.trxView={id:el.dataset.v}; U.trxRej=null; trxFileLoad(el.dataset.v); return true;
    case 'trxviewx': if(U.trxBusy) return false; U.trxView=null; U.trxRej=null; return true;
    case 'trxok': { const ids=trxSelIds(); if(!ids.length) return false; if(!confirm(`선택한 ${ids.length}건을 승인할까요?\n승인하면 강사 연수 이력에 바로 들어갑니다.`)) return false; trxDecide(ids,'ok'); return false; }
    case 'trxok1': { const id=el.dataset.v; if(!confirm('이 이수증을 승인할까요?\n승인하면 강사 연수 이력에 바로 들어갑니다.')) return false; trxDecide([id],'ok').then(ok=>{ if(ok) trxNext(id); }); return false; }
    case 'trxrej': { const ids=trxSelIds(); if(!ids.length) return false; U.trxRej={ids,why:'',memo:''}; return true; }
    case 'trxrej1': U.trxRej={ids:[el.dataset.v],why:'',memo:''}; return true;
    case 'trxwhy': { const R=U.trxRej; if(!R) return false; const m=document.getElementById('trx-memo'); if(m) R.memo=m.value; R.why=el.dataset.v; return true; }
    case 'trxrejx': { if(U.trxBusy) return false; U.trxRej=null; return true; }
    case 'trxrejgo': { const R=U.trxRej; if(!R||!R.why) return false; const m=document.getElementById('trx-memo'); if(m) R.memo=m.value.trim();
      if(!confirm(`${R.ids.length}건을 「${R.why}」 사유로 반려할까요?`)) return false; const inV=!!U.trxView, one=R.ids[0];
      trxDecide(R.ids,'no',R.why,R.memo).then(ok=>{ if(!ok) return; U.trxRej=null; if(inV) trxNext(one); else render(); }); return false; }
  }
}
