/* ===== 목록 다시 올리기: 추가분만 반영 =====
 * 새 파일을 지금 학급과 짝지어 추가 · 원본 변경 · 빠짐 · 그대로로 나눔. 기존 학급의 진행 내용(학교 입력·검토·배치)은 그대로 둠 */
const mgN = v => String(v??'').replace(/\s+/g,'').toLowerCase();
const MG_F = [['start','시작일',v=>ymd(v)],['end','종료일',v=>ymd(v)],['days','요일',v=>v],['time','시간',v=>v],['total','총차시',v=>v],['exp','인원',v=>v],['room','교실',v=>v],['grade','학년',v=>v]];
const mgSrc = r => r.src||{};
const mgStrict = r => { const x=mgSrc(r); return [mgN(r.srcSchool||x.school||r.school),mgN(x.prog),...MG_F.map(([k])=>mgN(k==='start'||k==='end'?toIso(x[k])||x[k]:x[k])),r.hub&&r.hub.appNo?mgN(r.hub.appNo):''].join('|'); };
const mgLoose = r => { const x=mgSrc(r); return r.hub&&r.hub.appNo?'h'+mgN(r.hub.appNo)+'|'+mgN(r.srcSchool||x.school||r.school):mgN(r.srcSchool||x.school||r.school)+'|'+mgN(x.prog); };
const mgDiff = (o,n) => MG_F.filter(([k])=>{ const a=mgSrc(o)[k], b=mgSrc(n)[k]; return k==='start'||k==='end'?(toIso(a)||mgN(a))!==(toIso(b)||mgN(b)):mgN(a)!==mgN(b); }).map(([k,l,f])=>({k,l,from:f(mgSrc(o)[k])||'-',to:f(mgSrc(n)[k])||'-'}));
const mgFresh = r => r.status==='wait'&&!r.reopen&&!alTouched(r)&&!r.inst&&!(r.apps||[]).length;
function mgCompute(p){
  const O=!!p.out, old=S.rows.filter(r=>rowSeason(r)===curSK()&&rowBiz(r)===curBiz()&&(p.mixed||(O?isOut(r):!isOut(r)))&&!r.splitFrom&&r.src);
  const progs0=S.programs.length, nw=buildRows(p.rows,{out:O}); S.programs.splice(progs0); /* 미리보기에서는 새 프로그램을 만들지 않음 */
  const left=new Set(old), res={same:[],chg:[],add:[],gone:[],nw,old};
  const take=(keyFn,n,pick)=>{ const k=keyFn(n); const c=old.filter(o=>left.has(o)&&keyFn(o)===k); if(!c.length) return null; const o=pick?c.sort((a,b)=>mgDiff(a,n).length-mgDiff(b,n).length)[0]:c[0]; left.delete(o); return o; };
  const rest=[]; nw.forEach(n=>{ const o=take(mgStrict,n); if(o) res.same.push([o,n]); else rest.push(n); });
  rest.forEach(n=>{ const o=take(mgLoose,n,true); if(o) res.chg.push([o,n,mgDiff(o,n)]); else res.add.push(n); });
  res.chg=res.chg.filter(([o,n,d])=>{ if(d.length) return true; res.same.push([o,n]); return false; });
  res.gone=old.filter(o=>left.has(o)&&o.status!=='cancel');
  /* 기본 선택: 추가는 모두 · 원본 변경과 빠짐은 아직 손대지 않은 학급만 */
  res.selA=res.add.map(()=>true); res.selC=res.chg.map(([o])=>mgFresh(o)); res.selG=res.gone.map(o=>mgFresh(o));
  return res; }
const mgOf = p => p.mg||(p.mg=mgCompute(p));
const mgHasOld = p => S.rows.some(r=>rowSeason(r)===curSK()&&rowBiz(r)===curBiz()&&(p.mixed||(p.out?isOut(r):!isOut(r)))&&r.src);
const mgRowTxt = r => `${esc(r.school)} <span class="muted">· ${esc((prog(r.prog)||{}).name||r.src.prog||'')}${r.label?' · '+esc(r.label):''}</span>`;
const mgWhen = r => `${md(r.start)}~${md(r.end)} · ${daysTxt(r.days)} ${hm(r.ts)}~${hm(r.te)}`;
/* ---------- 학급 직접 추가 (업로드 없이 한 학급씩 넣기: 추가는 기존 목록을 건드리지 않음) ---------- */
/* 담당자가 요청한 학교·기관 이름 수정 */
function nameFixNotice(O){
  const names=[...new Set(S.rows.filter(r=>rowSeason(r)===curSK()&&rowBiz(r)===curBiz()&&isOut(r)===!!O&&r.status!=='cancel').map(r=>r.school))];
  const L=names.map(n=>[n,((S.contacts||{})[n]||{}).nameFix]).filter(([n,f])=>f&&f!==n);
  if(!L.length) return '';
  return `<div class="notice stack" style="gap:6px"><b>${O?'기관':'학교'} 이름 수정 요청 ${L.length}건</b>${L.map(([n,f])=>`<div class="row" style="gap:8px">${esc(n)} → <b>${esc(f)}</b><button class="btn sm pri" data-act="sch-rename" data-s="${esc(n)}" data-to="${esc(f)}">반영</button><button class="btn sm" data-act="sch-rename-no" data-s="${esc(n)}">반려</button></div>`).join('')}</div>`;
}
function manualPanel(O){
  const W=O?'기관':'학교';
  const same=S.rows.filter(r=>rowSeason(r)===curSK()&&rowBiz(r)===curBiz()&&isOut(r)===!!O);
  const schools=[...new Set(same.map(r=>r.school))].sort((a,b)=>a.localeCompare(b,'ko'));
  const progs=[...new Set(S.programs.map(p=>p.name))].sort((a,b)=>a.localeCompare(b,'ko'));
  const fld=(id,l,ph,type,list)=>`<label class="stack small" style="gap:3px"><span>${l}</span><input id="${id}" type="${type||'text'}" placeholder="${ph||''}"${list?` list="${list}"`:''}></label>`;
  const days=DOW_ORDER.map(d=>`<label class="row small" style="gap:3px"><input type="checkbox" data-mn-day="${d}"> ${DOWS[d]}</label>`).join('');
  return `<div class="notice stack" style="gap:8px">
    <div class="row between"><b>학급 직접 추가 · ${W}</b><button class="btn sm" data-act="man-close">닫기</button></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px">
      ${fld('mn-school',W+' 이름','',"text",'mn-schools')}
      ${fld('mn-prog','프로그램','',"text",'mn-progs')}
      ${fld('mn-room','학급(교실)','예: 1반')}
      ${fld('mn-region','지역 (선택)')}
      ${fld('mn-start','시작일','','date')}
      ${fld('mn-end','마지막일','','date')}
      ${fld('mn-t1','시작 시간','14:00','time')}
      ${fld('mn-t2','종료 시간','15:20','time')}
      ${fld('mn-grade','학년 (선택)')}
      ${fld('mn-total','총 차시 (선택)','','number')}
      ${fld('mn-exp','인원 (선택)','','number')}
      ${fld('mn-note','메모 (선택)')}
    </div>
    <div class="row" style="gap:10px"><span class="small">요일</span>${days}</div>
    <datalist id="mn-schools">${schools.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
    <datalist id="mn-progs">${progs.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
    <label class="row small"><input type="checkbox" id="mn-fixed" ${curBiz()!=='anchor'?'checked':''}> <b>이미 확정된 학급</b>으로 넣기 (학교 확인 단계 없이 운영 확정)</label>
    <div class="row" style="gap:8px"><button class="btn pri sm" data-act="man-add">학급 추가</button><span class="small muted">추가한 학급은 매칭과 강사 배치 목록에 바로 나타납니다.</span></div>
  </div>`;
}
function manualAdd(){
  const m=S.ui.manual||{}, O=!!m.out, W=O?'기관':'학교';
  const v=id=>String((document.getElementById(id)||{}).value||'').trim();
  const school=v('mn-school'), prog=v('mn-prog'), room=v('mn-room'), s0=v('mn-start'), e0=v('mn-end'), t1=v('mn-t1'), t2=v('mn-t2');
  const DW=DOWS;
  const days=[...document.querySelectorAll('[data-mn-day]')].filter(x=>x.checked).map(x=>DW[+x.dataset.mnDay]).join('');
  const miss=[!school&&W+' 이름',!prog&&'프로그램',!s0&&'시작일',!e0&&'마지막일',!t1&&'시작 시간',!t2&&'종료 시간',!days&&'요일'].filter(Boolean);
  if(miss.length){ toast(miss.join(', ')+'을(를) 입력해 주세요'); return; }
  if(e0<s0){ toast('마지막일이 시작일보다 빠릅니다'); return; }
  if(t2<=t1){ toast('종료 시간이 시작 시간보다 늦어야 합니다'); return; }
  const same=S.rows.find(r=>r.school===school&&rowSeason(r)===curSK()&&rowBiz(r)===curBiz()&&isOut(r)===O);
  const region=v('mn-region')||(same&&same.region)||'';
  const ex=O?{out:true,org:(same&&same.org)||undefined}:undefined;
  const raw=['',region,school,prog,s0,e0,v('mn-grade'),t1+'~'+t2,days,v('mn-total'),v('mn-exp'),room,v('mn-note')];
  if(ex) raw.push(ex);
  const n=buildRows([raw],{out:O})[0];
  const pre=O?'o':'r', used=new Set(S.rows.map(r=>r.id)), B=Date.now().toString(36), at=now();
  let k=S.rows.reduce((mx,r)=>{ const x=/^[a-z]+(\d+)$/.exec(r.id||''); return x?Math.max(mx,+x[1]):mx; },0);
  do{ k++; }while(used.has(`${pre}${k}-${B}`));
  n.id=`${pre}${k}-${B}`; n.addedAt=at; n.addedFile='직접 추가'; n.label='';
  const grp=S.rows.filter(r=>r.school===n.school&&r.origProg===n.origProg&&r.status!=='cancel');
  if(grp.length) n.label=`${grp.length+1}학급`;
  if(document.getElementById('mn-fixed')&&document.getElementById('mn-fixed').checked){ n.status='fixed'; n.reviewedAt=at; n.preFixed=true; }
  n.thread=[{who:'시스템',text:'학급 직접 추가',at}];
  S.rows.push(n);
  ['mn-room','mn-t1','mn-t2','mn-total','mn-exp','mn-note'].forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
  document.querySelectorAll('[data-mn-day]').forEach(x=>{ x.checked=false; });
  toast(`추가했습니다 · ${n.school} ${clsName(n)}`);
  render();
}
function mergePanel(){
  const u=S.ui, p=u.pending, M=mgOf(p), mode=p.mode||'merge', O=!!p.out, W=O?'기관':'학교';
  const nA=M.selA.filter(Boolean).length, nC=M.selC.filter(Boolean).length, nG=M.selG.filter(Boolean).length, kept=M.old.length-M.gone.length, prog0=M.old.filter(r=>!mgFresh(r)).length;
  const card=(k,cls,n,l,d)=>`<button class="mgc ${cls} ${(u.mgOpen||'add')===k?'on':''}" data-act="mgopen" data-v="${k}"><b>${n}</b><span>${l}</span><small>${d}</small></button>`;
  const ck=(arr,i,lab)=>`<label class="row small" style="gap:5px;white-space:nowrap"><input type="checkbox" data-mg="${arr}" data-i="${i}" ${M[arr][i]?'checked':''}> ${lab}</label>`;
  const open=u.mgOpen||'add';
  const lists={
    add:M.add.length?M.add.map((n,i)=>`<tr><td>${ck('selA',i,'추가')}</td><td>${mgRowTxt(n)}</td><td class="small mono">${mgWhen(n)}</td><td class="small">${n.expected?n.expected+'명':''}</td></tr>`).join(''):'<tr><td class="muted small">새로 생긴 학급이 없습니다.</td></tr>',
    chg:M.chg.length?M.chg.map(([o,n,d],i)=>`<tr><td>${ck('selC',i,'원본대로 수정')}</td><td>${mgRowTxt(o)}<div>${stPill(o.status)}${mgFresh(o)?'':' <span class="small lv-warn">진행 중 · 고치지 않으면 표시만</span>'}</div></td><td colspan="2" class="small">${d.map(x=>`<div><b>${esc(x.l)}</b> <span class="muted">${esc(x.from)}</span> → <b class="lv-warn">${esc(x.to)}</b></div>`).join('')}</td></tr>`).join(''):'<tr><td class="muted small">원본이 바뀐 학급이 없습니다.</td></tr>',
    gone:M.gone.length?M.gone.map((o,i)=>`<tr><td>${ck('selG',i,'운영 취소')}</td><td>${mgRowTxt(o)}<div>${stPill(o.status)}${o.inst?' <span class="small lv-crit">강사 배치됨</span>':''}</div></td><td class="small mono">${mgWhen(o)}</td><td class="small muted">${mgFresh(o)?'':'진행 중 · 취소하지 않으면 표시만'}</td></tr>`).join(''):'<tr><td class="muted small">빠진 학급이 없습니다.</td></tr>',
    same:`<tr><td class="small muted">${kept-M.chg.length}학급은 진행 내용(${W} 입력 · 검토 · 강사 배치)을 그대로 둡니다.</td></tr>`};
  return `<div class="notice mgp"><div class="row between" style="flex-wrap:wrap;gap:8px;align-items:flex-start"><div><b>${esc(p.file)}</b> · ${p.rows.length}건을 지금 ${O?'학교밖 ':''}목록 ${M.old.length}학급과 비교했습니다</div>
     <div class="seg" role="tablist" aria-label="반영 방식"><button class="${mode==='merge'?'on':''}" data-act="mgmode" data-v="merge">바뀐 것만 반영 (권장)</button><button class="${mode==='reset'?'on':''}" data-act="mgmode" data-v="reset">전체 새로 시작</button></div></div>
   ${mode==='merge'?`<div class="mgcards">${card('add','g',M.add.length,'추가','새로 생긴 학급')}${card('chg','o',M.chg.length,'원본 변경','날짜·시간 등이 바뀜')}${card('gone','r',M.gone.length,'빠짐','새 파일에 없음')}${card('same','n',kept-M.chg.length,'그대로','진행 내용 유지')}</div>
    <div class="tw" style="max-height:300px;overflow:auto;background:var(--surface)"><table class="noenh"><tbody>${lists[open]}</tbody></table></div>
    ${open==='add'&&M.add.length?`<label class="row small"><input type="checkbox" id="mg-fixed" ${p.mgFixed??(curBiz()!=='anchor')?'checked':''}> 추가 학급은 ${W} 확인 없이 바로 「운영 확정」으로</label>`:''}
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><button class="btn pri sm" data-act="up-merge">반영하기</button><button class="btn sm" data-act="up-no">취소</button>
     <span class="small muted">추가 ${nA} · 원본대로 고침 ${nC} · 운영 취소 ${nG}${M.chg.length-nC+M.gone.length-nG?` · 표시만 ${M.chg.length-nC+M.gone.length-nG}`:''} · 나머지 학급은 그대로</span></div>
    `
   :`<div class="notice bad small" style="margin:0">지금 ${O?'학교밖 ':''}학급 ${M.old.length}개를 모두 지우고 새 파일로 처음부터 시작합니다.${prog0?` <b>진행 중인 ${prog0}학급의 ${W} 입력 · 검토 · 강사 배치가 모두 사라집니다.</b>`:''} 새 차수를 시작할 때만 쓰세요.</div>
    <label class="row small"><input type="checkbox" id="up-fixed" ${curBiz()!=='anchor'?'checked':''}> 이미 확정된 운영현황입니다 · ${W} 확인 없이 바로 「운영 확정」으로</label>
    <label class="row small"><input type="checkbox" id="up-reset"> ${W} 담당자 정보(연락처·동의·카톡방 입장)도 비우기</label>
    <div class="row"><button class="btn danger sm" data-act="up-ok">전체 새로 시작</button><button class="btn sm" data-act="up-no">취소</button></div>`}
  </div>`; }
function mgApply(){
  const p=S.ui.pending, M=mgOf(p), O=!!p.out, at=now(), fixed=(document.getElementById('mg-fixed')||{}).checked??(p.mgFixed??(curBiz()!=='anchor'));
  M.nw.forEach(n=>{ if(!progOf(n.src.prog)&&!S.programs.some(x=>x.key===n.prog)) S.programs.push({key:n.prog,name:cleanPN(n.src.prog)||String(n.src.prog).trim(),field:'',org:n.org||(curBiz()==='anchor'?'미지정':MY_ORG),aliases:[],conds:[]}); });
  const pre=O?'o':'r', used=new Set(S.rows.map(r=>r.id)); let k=S.rows.reduce((m,r)=>{ const x=/^[a-z]+(\d+)$/.exec(r.id||''); return x?Math.max(m,+x[1]):m; },0);
  const B=Date.now().toString(36), added=[]; M.add.forEach((n,i)=>{ if(!M.selA[i]) return; do{ k++; }while(used.has(`${pre}${k}-${B}`)); n.id=`${pre}${k}-${B}`; used.add(n.id); /* 다른 시기 학급과 겹치지 않게 업로드마다 꼬리표 */ n.addedAt=at; n.addedFile=p.file; n.label='';
    const grp=S.rows.filter(r=>r.school===n.school&&r.origProg===n.origProg&&r.status!=='cancel').concat(added.filter(r=>r.school===n.school&&r.origProg===n.origProg)); if(grp.length) n.label=`${grp.length+1}학급`;
    if(fixed){ n.status='fixed'; n.reviewedAt=at; n.preFixed=true; } n.thread=[{who:'시스템',text:`목록 다시 업로드로 추가된 학급 (${p.file})`,at}]; added.push(n); });
  S.rows=S.rows.concat(added);
  M.chg.forEach(([o,n,d],i)=>{ const fields=d.map(x=>x.l);
    if(M.selC[i]){ ['start','end','days','ts','te','total','expected','room','grade','src','fix','perDay','note'].forEach(f=>{ o[f]=n[f]; }); if(n.daysList) o.daysList=n.daysList; else delete o.daysList; delete o.srcChg;
      o.thread.push({who:'시스템',text:`원본 변경 반영 (${p.file}): ${d.map(x=>`${x.l} ${x.from} → ${x.to}`).join(', ')}`,at}); }
    else { o.srcChg={at,file:p.file,fields,diff:d,to:n.src,toRow:{start:n.start,end:n.end,days:n.days,ts:n.ts,te:n.te,total:n.total,expected:n.expected,room:n.room,grade:n.grade,perDay:n.perDay,daysList:n.daysList||null}};
      o.thread.push({who:'시스템',text:`원본이 바뀜 · 확인 필요 (${p.file}): ${d.map(x=>`${x.l} ${x.from} → ${x.to}`).join(', ')}`,at}); } });
  M.same.forEach(([o])=>{ if(o.srcGone) delete o.srcGone; });
  /* 지역은 파일 기준으로 다시 맞춤 (예전 업로드에서 지역 칸이 잘못 읽힌 경우 바로잡힘) */
  [...M.same,...M.chg].forEach(([o,n])=>{ const g=rowRegion(n); if(g&&o.region!==g) o.region=g; });
  M.gone.forEach((o,i)=>{ if(M.selG[i]){ o.status='cancel'; delete o.srcGone; o.thread.push({who:'시스템',text:`새 목록(${p.file})에 없어 운영 취소`,at}); } else { o.srcGone={at,file:p.file}; o.thread.push({who:'시스템',text:`새 목록(${p.file})에 없음 · 확인 필요`,at}); } });
  if(p.hub||p.out) p.rows.forEach(x=>{ const ex=x[13]; if(!ex||!ex.contact) return; const nm=String(x[2]).trim(); if(!added.some(r=>r.school===nm)) return; const c=S.contacts[nm]; if(c&&(c.name||c.consent||c.mobile)) return; S.contacts[nm]={...(c||{}),...(ex.contact.name?{name:ex.contact.name}:{}),...(ex.contact.mobile?{mobile:ex.contact.mobile}:{}),...(ex.contact.phone?{phone:ex.contact.phone}:{})}; });
  if(O) S.fileOut=p.file; else S.file=p.file;
  const nC=M.selC.filter(Boolean).length, nG=M.selG.filter(Boolean).length, mark=M.chg.length-nC+M.gone.length-nG;
  S.ui.pending=null; S.ui.mgOpen='';
  toast(`반영했습니다 · 추가 ${added.length} · 원본대로 고침 ${nC} · 운영 취소 ${nG}${mark?` · 확인 필요 ${mark}`:''}`); }
/* 학급 상세: 원본 변경 · 목록에서 빠짐 처리 */
function srcNotice(r){ let h='';
  if(r.srcChg) h+=`<div class="notice small stack" style="gap:6px"><div><b>원본 변경</b> · ${esc(r.srcChg.at)} ${esc(r.srcChg.file||'')}</div><div>${(r.srcChg.diff||[]).map(x=>`${esc(x.l)} <span class="muted">${esc(x.from)}</span> → <b>${esc(x.to)}</b>`).join(' · ')}</div>
    <div class="row" style="gap:6px"><button class="btn sm pri" data-act="srcapply" data-id="${r.id}">원본대로 수정</button><button class="btn sm" data-act="srckeep" data-id="${r.id}">지금 값 유지 (표시 삭제)</button></div></div>`;
  if(r.srcGone&&r.status!=='cancel') h+=`<div class="notice bad small stack" style="gap:6px"><div><b>목록에서 빠짐</b> · ${esc(r.srcGone.at)} 올린 ${esc(r.srcGone.file||'')}에 이 학급이 없습니다.</div>
    <div class="row" style="gap:6px"><button class="btn sm danger" data-act="srcgonecx" data-id="${r.id}">운영 취소</button><button class="btn sm" data-act="srcgonekeep" data-id="${r.id}">계속 운영 (표시 삭제)</button></div></div>`;
  return h; }
/* 같은 학교·같은 신청 프로그램 학급에 번호를 붙인다 */
function relabel(rows){
  const g={}; rows.forEach(r=>{ const k=r.school+'|'+r.origProg; (g[k]=g[k]||[]).push(r); });
  Object.values(g).forEach(list=>{ if(list.length>1) list.forEach((r,i)=>{ if(!r.label) r.label=`${i+1}학급`; }); });
}
function freshState(){
  S={programs:defaultPrograms(),instructors:defaultInstructors(),holidays:['2026-12-25','2027-01-01','2027-02-05','2027-02-08'],
     contacts:{},addr:{...SEED.schools},rows:[],file:'1권역 2026학년도 겨울방학 ANCHOR 돌봄교육 프로그램 확정 목록.xlsx',demo:false,
     seasons:[{k:'2026-1',name:'2026 1학기',link:''},{k:'2026-s',name:'2026 여름방학',link:''},{k:'2026-2',name:'2026 2학기',link:''},{k:'2026-w',name:'2026 겨울방학',link:WINTER_LINK}],season:'2026-w',retention:'해당 차수 운영 종료 후 1년',ops:{...DEFAULT_OPS},
     ui:{role:'admin',st:'',q:'',region:'',probOnly:false,school:'',sel:'',showWait:false,teacher:'t2',onlyApps:false,condEdit:''}};
  S.rows=buildRows(SEED.raw);
}
/* 배정 취소: 강사가 직접 취소(by='강사')하거나 운영기관이 배치 취소(by='운영기관'). 기록은 학급에 남기고 그 강사의 신청은 지움 */
function instCancel(r,tid,why,by){ const wasFinal=r.status==='final';
  (r.instCancels=r.instCancels||[]).push({tid,name:instName(tid),at:now(),why,by,wasFinal,prev:r.status,seen:by==='운영기관'});
  r.inst=''; r.apps=r.apps.filter(a=>a.tid!==tid);
  if(by==='강사'){ if(wasFinal) r.status='fixed'; r.thread.push({who:'시스템',text:'배정된 강사의 사정으로 강사 배치를 다시 진행합니다.',at:now()}); }
  else r.thread.push({who:actWho(r),text:'강사 배치를 다시 진행합니다.',at:now()}); }
/* 배치 확정된 학급의 강사를 바꾸거나 해제하면 다시 「배치 확정」과 「학교 공개」를 거치게 함 */
function reopenFinal(r){ if(r.status==='final'){ r.status=r.apps.length?'recruit':'fixed'; if(!r.schPend) r.thread.push({who:actWho(r),text:'강사 배치를 다시 조정합니다.',at:now()}); delete r.schPend; } }
/* 학교 화면에 배치 결과가 보이는지: 배치 확정 + 학교 공개까지 마친 학급 */
const schFin = r => r.status==='final'&&!r.schPend;
function changeProgram(r,key,reason,who=actWho(r),at=now()){
  const from=prog(r.prog).name, to=prog(key).name;
  r.prog=key; r.changeReason=reason; r.cond={}; r.verified={}; r.inst=''; r.asst=''; r.apps=[]; r.sc.altWish=''; delete r.reviewedAt; delete r.openedAt;
  r.thread.push({who,text:`프로그램을 ${from}에서 ${to}(으)로 바꿨습니다.${reason?` 사유: ${reason}`:''}`,at});
  r.status = prog(key).conds.length ? 'wait' : (r.sc.at ? 'confirmed' : 'wait');
}
function demoSeed(){
  const R=n=>myRows().filter(r=>r.school===n);
  const answer=(r,yes,qty)=>{ for(const c of prog(r.prog).conds) r.cond[c.id]={ans:yes?'yes':'no',qty:c.kind==='qty'?String(qty??''):''}; };
  const submit=(n,at,fn)=>{ S.contacts[n]={name:'예시 담당자',phone:'041-000-0000',mobile:n.length%2===0?'010-0000-0000':'',email:'teacher@example.com',consent:'yes',share:'yes',kakao:n.length%2===0,consentAt:at,example:true};
    R(n).forEach(r=>{ r.sc.count=String(r.expected); r.sc.room=r.room; answer(r,true,r.expected); fn&&fn(r); r.sc.at=at; r.status=condState(r).ok?'confirmed':'blocked';
      if(r.status==='blocked') r.thread.push({who:'시스템',text:'운영 조건 미충족으로 진행이 멈췄습니다.',at}); }); };
  const noTablet=r=>{ const c=prog(r.prog).conds.find(c=>/태블릿/.test(c.text)); if(c) r.cond[c.id]={ans:'no',qty:''}; };
  const recheck=(r,at)=>{ answer(r,true,r.expected); r.status='confirmed'; r.thread.push({who:'학교',text:'바뀐 프로그램의 운영 조건을 확인했습니다.',at}); };
  submit('천안미라초등학교','10/21 14:10',r=>{ noTablet(r); r.sc.req.exp=true; r.sc.reqEtc='특수학생 2명'; r.sc.altWish=nk('그림책 비밀탐정단'); });
  R('천안미라초등학교').forEach(r=>{ changeProgram(r,nk('그림책 비밀탐정단'),'학교 태블릿 지원 불가','호서대','10/21 15:30'); recheck(r,'10/21 16:05'); r.memo='특수학생 2명. 경력 많은 강사로 배정'; });
  submit('천안용소초등학교','10/21 16:42',noTablet);
  R('천안용소초등학교').forEach(r=>{ changeProgram(r,nk('그림책 비밀탐정단'),'학교 태블릿 지원 불가','호서대','10/22 09:10'); recheck(r,'10/22 10:20'); });
  submit('둔포초등학교','10/22 08:55',r=>answer(r,true,8));
  submit('천안불무초등학교','10/22 13:15',r=>{ noTablet(r); r.sc.altWish=nk('그림책 비밀탐정단'); });
  submit('신흥초등학교','10/22 14:30');
  submit('양대초등학교','10/22 09:40');
  ['천안백석초등학교','천안쌍정초등학교','천안능수초등학교','거산초등학교','염작초등학교','천안희망초등학교','신계초등학교','천안아름초등학교'].forEach((n,i)=>submit(n,`10/2${2+(i>>2)} 1${i}:0${i}`));
  R('천안백석초등학교').forEach(r=>r.sc.count='21');
  R('천안쌍정초등학교').forEach(r=>{r.sc.req.exp=true;r.sc.req.assist=true;});
  R('염작초등학교').forEach((r,i)=>{ r.sc.room=['돌봄1실','돌봄2실','돌봄3실'][i]||r.room; if(i===2){ r.days=[1,3,5]; r.edited.days=true; } });
  /* 재확인: 양대초만 대기로 남겨 둔다 */
  myRows().filter(r=>r.status==='confirmed'&&!['양대초등학교','신흥초등학교'].includes(r.school)).forEach(r=>prog(r.prog).conds.forEach(c=>{ if(c.verify) r.verified[c.id]=true; }));
  /* 운영안: 공개 → 학교 수락(운영 확정) → 강사 모집·배치 */
  const fix=(n,at)=>R(n).forEach(r=>{ if(gate(r)){ r.status='fixed'; r.thread.push({who:'호서대',text:'운영안을 보냈습니다. 확인해 주세요.',at:'10/23 16:00'},{who:'학교',text:'운영안을 수락했습니다 (운영 확정).',at}); } });
  ['천안백석초등학교','천안희망초등학교','염작초등학교','신계초등학교','천안아름초등학교'].forEach((n,i)=>fix(n,`10/24 1${i}:10`));
  ['천안희망초등학교','염작초등학교','신계초등학교','천안아름초등학교'].forEach(n=>R(n).forEach(r=>{ if(r.status==='fixed') r.status='recruit'; }));
  R('천안희망초등학교').forEach((r,i)=>{ if(i===0){ r.sc.req.exp=true; r.sc.reqEtc='특수학생 1명 (보조 인력 없음)'; } r.sc.req.same=true; });
  R('천안아름초등학교').forEach(r=>{ r.sc.req.assist=true; r.sc.reqEtc='교실이 좁아 이동식 책상 사용'; });
  const apply=(n,i,tid,note)=>{ const r=R(n)[i]; if(r) r.apps.push({tid,at:'10/26 1'+i+':20',note:note||''}); };
  apply('천안희망초등학교',0,'t2','오후 수업 가능'); apply('천안희망초등학교',0,'t6'); apply('천안희망초등학교',1,'t6'); apply('천안희망초등학교',2,'t10');
  apply('염작초등학교',0,'t3'); apply('염작초등학교',1,'t9','2월 둘째 주 제외 희망'); apply('염작초등학교',2,'t8');
  apply('신계초등학교',0,'t1'); apply('신계초등학교',0,'t9');
  autoAssign(true);
  R('천안백석초등학교').forEach(r=>{ if(r.inst){ r.status='final'; r.thread.push({who:'호서대',text:`강사 배치: ${instName(r.inst)} 강사`,at:'10/25 10:02'}); } });
  ['천안능수초등학교','거산초등학교'].forEach(n=>R(n).forEach(r=>{ if(gate(r)){ r.status='proposed'; r.thread.push({who:'호서대',text:'운영안을 보냈습니다. 확인해 주세요.',at:'10/26 09:30'}); } }));
  R('천안쌍정초등학교').forEach(r=>{ if(gate(r)) r.status='change'; });
  const sj=R('천안쌍정초등학교')[0]; if(sj) sj.thread.push({who:'학교',text:'2학급 시작 시간을 13:30으로 늦출 수 있는지 확인 부탁드립니다.',at:'10/25 09:41'});
  S.demo=true;
}
function save(){ try{ localStorage.setItem(STORE,JSON.stringify(S)); }catch(e){} }
function load(){ try{ const v=localStorage.getItem(STORE); if(v){ S=JSON.parse(v); return true; } }catch(e){} return false; }

const mine = r => (r.extOrg||r.org||prog(r.origProg)?.org)===MY_ORG;
/* 학교밖(돌봄센터 등) 운영 건: r.out=true. 운영 화면은 「학교 / 학교밖」을 나눠 관리(S.ui.scope) */
const isOut = r => !!(r&&r.out);
/* 방학집중형 등 앵커늘봄 외 사업은 학교/학교밖을 나누지 않고 한 목록으로 */
const noScope = () => curBiz()!=='anchor';
/* 단체 카톡방: 학교(link) · 학교밖(linkOut) 따로 */
/* 카톡방 미개설(11.416): 차수마다 학교 · 학교밖 따로 ss.noLink · ss.noLinkOut → 주소가 있어도 안내하지 않고, 「링크 없음」 경고 · 할 일에서도 뺌 */
const kakaoNone = (out, ss) => { ss=ss||season(); return !!(out ? ss.noLinkOut : ss.noLink); };
const kakaoOf = (out, ss) => { ss=ss||season(); if(kakaoNone(out,ss)) return ''; return out ? (ss.linkOut||'') : (ss.link||''); };
const kakaoSet = (out, ss) => !!kakaoOf(out,ss)||kakaoNone(out,ss);
const scopeOut = () => { if(!S||!S.ui||noScope()) return false; if(S.ui.scope===undefined) S.ui.scope=''; return S.ui.scope==='out'; };
const inScope = r => !S||!S.ui||S.ui.role!=='admin'||((noScope()||(scopeOut()?isOut(r):!isOut(r)))&&rowSeason(r)===curSK()&&rowBiz(r)===curBiz());
const outNameSet = () => new Set(S.rows.filter(isOut).map(r=>r.school));
const nameInScope = n => { if(noScope()) return true; const o=outNameSet().has(n); return scopeOut()?o:!o; };
const SCOPED_VIEWS = ['board','joinadm','match','export'];
/* 학교밖 화면 용어: 「학교」를 「기관」으로(조사도 맞춤). 「초등학교」 같은 이름과 「학교밖」은 그대로 */
