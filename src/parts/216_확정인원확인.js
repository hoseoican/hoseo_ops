/* ===== 확정 인원 · 학급별 인원 확인 (11.407) =====
   검토 · 매칭 → 기관 안내 → ③ 확정 인원 → 「학급별 인원 확인」.
   학교가 기관 화면 「확정 인원 입력」으로 낸 인원 · 운영 시트 「확정 인원」 칸 · 최종 인원을 학급마다 나란히 보고,
   시트와 다르면 학교 제출 인원을 운영 시트에 바로 씀(운영 시트 대조의 recWrite 그대로). 시트 쪽이 맞으면 운영 시트 대조로 넘김.
   S.ui.msCntV 'cls' = 학급별 보기 · S.ui.cntF '' | ok | bad | wt · S.ui.cntSel {학급 id:1} */
const CNT_ST = {ok:['일치','ok'],bad:['시트와 다름','bad'],wt:['학교 미제출','wt'],nx:['시트에서 못 찾음',''],nc:['시트에 칸 없음','']};
function cntRows(){ const st=recSt(), M=st.rows?recMatch(st):null, H=st.hist||{};
  return recSysRows().filter(r=>r.status!=='cancel').map(r=>{ const x=M?M.pair.get(r.id)||null:null, src=recCntSrc(r), sv=src.sch?recCntSch(r):null, hs=x?(H[`${x.tab}|${x.row}`]||{}).cnt:null;
    const k=!src.sch?'wt':!M?'':!x?'nx':x.C.cnt<0?'nc':x.cnt===sv?'ok':'bad';
    return {r,x,src,sv,k,sys:!!(hs&&x&&x.cnt!=null&&String(x.cnt)===String(hs.v)),sysAt:hs?recMd(hs.at):''}; })
   .sort((a,b)=>shortSch(a.r.school).localeCompare(shortSch(b.r.school),'ko')||clsName(a.r).localeCompare(clsName(b.r),'ko')); }
function cntClsPanel(){ const U=S.ui, st=recSt(); if(!st.rows&&!st.busy&&!st.err) setTimeout(()=>recLoad(),0);
  const A=cntRows(), f=U.cntF||'', n=k=>A.filter(o=>o.k===k).length, L=f?A.filter(o=>o.k===f):A, sel=U.cntSel||{}, P=A.filter(o=>o.k==='bad'&&sel[o.r.id]), nb=n('bad'), og=!S.adminOrg;
  const card=(k,l,c,v)=>`<button type="button" class="${c} ${f===k?'on':''}" data-act="cntf" data-v="${k}" aria-pressed="${f===k}"><span>${l}</span><b>${v}<small>학급</small></b></button>`;
  const tag=o=>o.src.sch?`<b>${esc(String(o.sv))}</b><span class="cnt-sub">${o.src.first!=null?`처음 ${esc(String(o.src.first))}명 · `:''}${esc(o.src.at||'')}</span>`:`<span class="rec-src ${o.src.c||'no'}">${o.src.sch===false&&o.src.c===''?esc(o.src.t):'미제출'}</span>`;
  const sh=o=>!o.x?`<span class="muted">${st.rows?'짝 없음':'-'}</span>`:o.x.C.cnt<0?'<span class="muted">칸 없음</span>':o.x.cnt==null?'<span class="muted">빈 칸</span>':`<b>${esc(String(o.x.cnt))}</b>${o.sys?`<span class="cnt-sub"><span class="rec-src sh" title="${esc(o.sysAt)} 운영관리 시스템이 써 넣음 (시트 「변경 이력」 탭)">시스템이 씀</span></span>`:''}`;
  const fin=o=>{ const v=recFin(o.r), s=recFinSrc(o.r); return v==null?'<span class="muted">-</span>':`<b>${v}</b>${s?`<span class="cnt-sub">${esc(s.t.replace(/^최종 인원 /,''))}</span>`:''}`; };
  const act=o=>o.k==='bad'?`<button class="btn sm pri" data-act="cntput" data-id="${esc(o.r.id)}">시트에 ${esc(String(o.sv))}명 반영</button><button type="button" class="lnk cnt-alt" data-act="cntrec" data-id="${esc(o.r.id)}">시트가 맞으면 대조에서</button>`
    :o.k==='wt'?`<button type="button" class="lnk cnt-alt" data-act="cntre">재안내</button>`:o.k==='nx'?`<button type="button" class="lnk cnt-alt" data-act="cntrec" data-id="${esc(o.r.id)}">대조에서 짝 짓기</button>`:'';
  const tr=o=>{ const s=CNT_ST[o.k]; return `<tr class="${o.k==='bad'&&sel[o.r.id]?'sel':''}"><td>${o.k==='bad'?`<input type="checkbox" data-cntsel="${esc(o.r.id)}" ${sel[o.r.id]?'checked':''} aria-label="${esc(shortSch(o.r.school))} ${esc(clsName(o.r))} 선택">`:''}</td>
    <td>${og?`<span class="orgtag og${tOrgIdx(orgOfRow(o.r))}">${esc(orgShort(orgOfRow(o.r)))}</span> `:''}<span class="cnt-sc">${esc(shortSch(o.r.school))}</span><span class="cnt-cl">${esc(clsName(o.r))}</span></td>
    <td class="n">${esc(String(o.r.expected??'-'))}</td><td class="n">${tag(o)}</td><td class="n">${sh(o)}</td><td class="n">${fin(o)}</td><td>${s?`<span class="cnt-st ${s[1]}">${s[0]}</span>`:'<span class="muted small">시트 읽기 전</span>'}</td><td class="cnt-a">${act(o)}</td></tr>`; };
  return `<div class="cnt-sum">${card('','전체','',A.length)}${card('ok','학교 제출 · 시트 일치','ok',n('ok'))}${card('bad','학교 제출 · 시트와 다름','bad',nb)}${card('wt','학교 미제출','wt',n('wt'))}</div>
   ${n('nx')||n('nc')?`<div class="small muted">운영 시트에서 짝을 못 찾은 학급 ${n('nx')} · 시트에 「확정 인원」 칸이 없는 학급 ${n('nc')}</div>`:''}
   ${nb?`<div class="cnt-act" role="toolbar" aria-label="고른 학급 작업"><span>선택 <b>${P.length}</b>학급</span><button type="button" class="lnk" data-act="cntall">${P.length===nb?'선택 해제':`시트와 다른 ${nb}학급 모두 고르기`}</button><span class="sp"></span><span class="small muted">운영 시트 「확정 인원」 칸에 학교 제출 인원을 씁니다</span><button class="btn sm pri" data-act="cntputsel" ${P.length?'':'disabled'}>선택 ${P.length}학급 학교 제출 인원으로 시트 반영</button></div>`:''}
   ${L.length?`<div class="cnt-box"><table class="cntt noenh"><thead><tr><th style="width:30px">${nb?`<input type="checkbox" data-cntall="1" ${P.length&&P.length===nb?'checked':''} aria-label="시트와 다른 학급 모두 선택">`:'<span class="sr-only">선택</span>'}</th><th>학교 · 학급</th><th>신청</th><th>학교 제출 확정 인원</th><th>운영 시트 확정 인원</th><th>최종 인원</th><th>확인</th><th><span class="sr-only">처리</span></th></tr></thead><tbody>${L.map(tr).join('')}</tbody></table></div>`
     :`<div class="small muted" style="padding:10px 0">${A.length?'이 조건에 맞는 학급이 없습니다.':'운영 중인 학급이 없습니다.'}</div>`}
   <div class="small muted">학교 제출 = 학교 담당자가 기관 화면 「확정 인원 입력」으로 낸 인원입니다. 운영 시트에 시스템이 써 넣은 칸에는 「시스템이 씀」이 붙습니다(시트 「변경 이력」 탭 기준). 시트 쪽이 맞는 학급(시트가 최종인 대학)은 「시트가 맞으면 대조에서」로 운영 시트 대조에서 처리합니다.</div>`; }
/* ③ 확정 인원 탭 위 보기 전환 · 운영 시트 읽은 때 */
const cntSeg = () => { const v=S.ui.msCntV==='cls'; return `<div class="cnt-seg" role="group" aria-label="확정 인원 보기"><button type="button" data-act="cntv" data-v="" aria-pressed="${!v}">기관별 안내 · 제출</button><button type="button" data-act="cntv" data-v="cls" aria-pressed="${v}">학급별 인원 확인</button></div>`; };
const cntHead = () => { const st=recSt(); return `<span class="small muted" style="margin-left:auto">${st.busy?'운영 시트를 읽는 중…':st.err?`<span class="lv-crit">${esc(st.err)}</span>`:st.at?`운영 시트 · ${esc(st.at)} 읽음`:''}</span><button class="btn sm" data-act="cntload" ${st.busy?'disabled':''}>다시 읽기</button>`; };
/* 학교 제출 인원으로 시트에 씀: 운영 시트 대조와 같은 recWrite(노란색 · 메모 · 「변경 이력」 탭) */
function cntPut(L,btn){ const items=L.filter(o=>o.k==='bad'&&o.x&&o.sv!=null).map(o=>({r:o.r,x:o.x,d:{k:'cntS'}})); if(!items.length){ toast('시트에 쓸 학급이 없습니다'); return; }
  const ln=L.slice(0,6).map(o=>`· ${shortSch(o.r.school)} ${clsName(o.r)}: 시트 ${o.x.cnt==null?'빈 칸':o.x.cnt+'명'} → ${o.sv}명`).join('\n');
  if(!confirm(`운영 시트 「확정 인원」 칸을 학교가 제출한 인원으로 바꿀까요? (${items.length}학급)\n\n${ln}${L.length>6?`\n외 ${L.length-6}학급`:''}\n\n바꾼 칸은 시트에 노란색 · 메모로 표시되고 「변경 이력」 탭에 남습니다.`)) return;
  S.ui.cntSel={}; recWrite(items,btn); }
function cntAct(a,el){ const U=S.ui, one=id=>cntRows().find(o=>o.r.id===id);
  switch(a){
    case 'cntv': U.msCntV=el.dataset.v||''; return true;
    case 'cntf': U.cntF=el.dataset.v||''; return true;
    case 'cntload': { const st=recSt(); st.rows=null; recLoad(true); return true; }
    case 'cntall': { const B=cntRows().filter(o=>o.k==='bad'), on=B.length&&B.every(o=>(U.cntSel||{})[o.r.id]); U.cntSel=on?{}:Object.fromEntries(B.map(o=>[o.r.id,1])); return true; }
    case 'cntput': { const o=one(el.dataset.id); if(o) cntPut([o],el); return false; }
    case 'cntputsel': { const sel=U.cntSel||{}; cntPut(cntRows().filter(o=>o.k==='bad'&&sel[o.r.id]),el); return false; }
    case 'cntre': U.msCntV=''; U.msF='wait'; return true;
    case 'cntrec': { const id=el.dataset.id, o=one(id); U.bview='rec'; U.recF=o&&o.k==='nx'?'':'n'; U.recUn=!!(o&&o.k==='nx'); U.recOrg=''; U.recFocus=id; goView('board'); setTimeout(()=>{ const g=document.getElementById('recg-'+id); if(g) g.scrollIntoView({block:'center'}); },60); return true; }
    case 'cntundo': { const L=msLive(S.rows.filter(r=>r.school===el.dataset.s)).filter(cntDone); if(!L.length) return false; U.cntUndo={school:el.dataset.s,ids:L.map(r=>r.id),note:true}; setTimeout(()=>{ const d=document.querySelector('.cntu-dm'); if(d) d.focus(); },60); return true; }
    case 'cntundox': U.cntUndo=null; return true;
    case 'cntundogo': cntUndoRun(); return true;
    case 'cntgo': U.rsw={...(U.rsw||{}),match:'main'}; U.stg={...(U.stg||{}),match_main:'school'}; U.msTab='cnt'; U.msCntV='cls'; goView('match'); return true;
  }
  return null; }
/* 확정 인원 입력 되돌리기(11.413): 잘못 들어간 기관 입력을 운영기관이 「입력 전」으로 되돌림.
   확정 인원은 입력 전 값(sc.countSub = 기관이 처음 입력하기 직전 인원)으로, 입력 표시(cntAt · grAt · gr · cntWhy · grOk · cntSrc)는 지움 → 기관 화면에 입력 칸이 다시 열리고 「재안내」 가능 */
const cntUndoPrev = r => { const v=(r.sc||{}).countSub; return v!=null&&v!==''?String(v):''; };
function cntUndoDlg(){ const D=S.ui.cntUndo; if(!D) return ''; const L=D.ids.map(id=>S.rows.find(r=>r.id===id)).filter(r=>r&&cntDone(r)); if(!L.length) return '';
  const at=L.map(r=>r.sc.cntAt||r.sc.grAt).filter(Boolean)[0]||'';
  return `<div class="ov ivqov" data-act="cntundox"><div class="ivqdm cntu-dm" role="dialog" aria-modal="true" aria-labelledby="cntu-h" tabindex="-1">
   <h2 id="cntu-h" class="cntu-h">확정 인원 입력을 되돌릴까요?</h2>
   <div class="small">${esc(D.school)}${at?` · ${esc(at)} 기관 화면에서 입력`:''}</div>
   <ul class="ivqk-list">${L.map(r=>{ const p=cntUndoPrev(r); return `<li><span class="nm">${esc(clsName(r))}</span><span class="sc">${esc(String(r.sc.count??''))}명 → 입력 전</span><span class="d">${p?`입력 전 인원 ${esc(p)}명으로 돌아갑니다`:'입력 전 인원이 없어 빈칸이 됩니다'}${r.sc.cntSrc?` · ${esc(r.sc.cntSrc)}에서 가져온 값`:''}</span></li>`; }).join('')}</ul>
   <label class="ivqk-ck small"><input type="checkbox" data-cntunote ${D.note?'checked':''}><span>기관과 주고받은 내용에 「확정 인원 입력 되돌림」 남기기</span></label>
   <p class="small muted" style="margin:0">되돌리면 이 학급은 「입력 전」이 되고, 기관 화면에 다시 확정 인원 입력 칸이 열립니다. 담당자에게 「재안내」로 다시 요청할 수 있습니다.</p>
   <div class="ivqk-ft"><button class="btn" data-act="cntundox">취소</button><button class="btn danger" data-act="cntundogo">입력 되돌리기</button></div></div></div>`; }
function cntUndoRun(){ const D=S.ui.cntUndo; if(!D) return; const L=D.ids.map(id=>S.rows.find(r=>r.id===id)).filter(r=>r&&cntDone(r)); if(!L.length){ S.ui.cntUndo=null; return; }
  const at=now();
  L.forEach(r=>{ const sc=r.sc, was=sc.count, p=cntUndoPrev(r);
    if(sc.countSub!=null){ if(p) sc.count=p; else delete sc.count; delete sc.countSub; }
    ['cntAt','grAt','gr','cntWhy','grOk','cntSrc'].forEach(k=>delete sc[k]);
    if(D.note){ r.thread=r.thread||[]; r.thread.push({who:actWho(r),text:`확정 인원 입력 되돌림 (${was??'-'}명 → 입력 전${p?` · 확정 인원 ${p}명으로`:''})`,at}); } });
  S.ui.cntUndo=null; save(); toast(`${shortSch(D.school)} ${L.length}학급 확정 인원 입력을 되돌렸습니다. 저장하는 중…`); }
document.addEventListener('change',e=>{ const t=e.target, D=S&&S.ui&&S.ui.cntUndo; if(D&&t&&t.dataset&&t.dataset.cntunote!=null) D.note=t.checked; });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S&&S.ui&&S.ui.cntUndo){ e.stopPropagation(); S.ui.cntUndo=null; render(); } },true);
document.addEventListener('change',e=>{ const t=e.target; if(!t||!t.dataset) return;
  if(t.dataset.cntsel){ const s=S.ui.cntSel={...(S.ui.cntSel||{})}; if(t.checked) s[t.dataset.cntsel]=1; else delete s[t.dataset.cntsel]; render(); }
  else if(t.dataset.cntall){ const B=cntRows().filter(o=>o.k==='bad'); S.ui.cntSel=t.checked?Object.fromEntries(B.map(o=>[o.r.id,1])):{}; render(); } });
