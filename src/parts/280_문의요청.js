/* ===== 문의 · 요청: 기관(학교 · 학교밖) ↔ 운영 대학 =====
   S.inqs = {기관: [{id, cat, rows, labels, text, coord, want, orgs, st(new 접수 | ing 확인 중 | done 답변 완료), at, by, upd, seenS, msgs:[{who: school|univ, org, name, text, at}]}]}
   서버 schoolInq(기관) · adminInq(대학). 일정 · 시간 변경을 운영 확정 전 학급에 보내면 그 학급은 「조정 검토 중」 (예전 「조정 요청」을 대신함) */
const INQ_CATS=[['sched','일정 · 시간 변경'],['cnt','인원 변경'],['inst','강사'],['prog','수업 내용 · 교구재'],['admin','서류 · 행정'],['etc','기타']];
const inqCat = k => (INQ_CATS.find(x=>x[0]===k)||INQ_CATS.find(x=>x[0]==='etc'))[1];
/* 인원 변경 (11.497): 확정 인원을 입력한 학급 하나 · 바꿀 인원(학년별 숫자, 학교밖은 총원). 운영 대학이 관리자 화면에서 「확정 인원에 반영」 */
const inqCntRows = live => live.filter(r=>cntDone(r));
const inqCntOf = r => { const g=(r&&r.sc&&r.sc.gr)||{}; if(isOut(r)||g.t!=null) return {t:String(g.t??r.sc.count??'')}; const o={}; for(let i=1;i<=6;i++) o[i]=String(g[i]??''); return o; };
const inqCntSum = (c,r) => { if(!c) return 0; if(isOut(r)||c.t!=null) return +c.t||0; let n=0; for(let i=1;i<=6;i++) n+=+c[i]||0; return n; };
const inqCntTxt = (c,r) => { const n=inqCntSum(c,r); if(isOut(r)||c.t!=null) return `${n}명`; const p=[1,2,3,4,5,6].filter(i=>+c[i]).map(i=>`${i}학년 ${+c[i]}`); return `${n}명${p.length?` (${p.join(' · ')})`:''}`; };
const INQ_ST = {new:['접수','warn'],ing:['확인 중',''],done:['답변 완료','ok']};
const inqStChip = q => { const s=INQ_ST[q.st]||INQ_ST.new; return `<span class="chip ${s[1]}" style="white-space:nowrap">${s[0]}</span>`; };
const inqList = sch => ((S.inqs||{})[sch]||[]);
const inqLastU = q => (q.msgs||[]).filter(m=>m.who==='univ').pop()||null;
const inqUnread = q => { const m=inqLastU(q); return !!(m&&String(m.at)>String(q.seenS||'')); };
const inqTitle = q => `${inqCat(q.cat)} · ${(q.labels&&q.labels[0])||'전체'}`;
const inqAt = v => String(v||'').slice(5,16);
function inqMsgs(q,me){ return `<div class="iq-msgs">${(q.msgs||[]).map(m=>{ const mine=m.who===me;
  return `<div class="iq-m${mine?' me':''}"><span class="iq-w">${m.who==='univ'?esc(orgShort(m.org)||m.org||'운영 대학')+(m.name?' '+esc(m.name):''):esc(m.name||'기관 담당자')} · ${esc(inqAt(m.at))}</span><div class="iq-b">${esc(m.text)}</div></div>`; }).join('')}</div>`; }
/* ---- 기관 화면 (11.492): 왼쪽 목록 · 오른쪽 고른 문의 또는 새 문의. 휴대폰은 목록 → 문의 화면 ---- */
const IQ_F=[['all','전체',()=>true],['wait','답변 대기',q=>q.st!=='done'],['done','답변 완료',q=>q.st==='done']];
const inqDow = d => `${md(d)}(${DOWS[dowOf(d)]})`;
/* 일정 변경: 고른 수업일마다 {m: move | off, to, ts, te} → 「1/14(수) → 1/16(금) 13:00~14:20」 */
function inqWantTxt(f,r){ return Object.keys(f.moves||{}).sort().map(d=>{ const x=f.moves[d]; return x.m==='off'?`${inqDow(d)} 휴강(보강 없음)`:`${inqDow(d)} → ${x.to?inqDow(x.to):'날짜 미정'} ${x.ts||hm(r.ts)}~${x.te||hm(r.te)}`; }).join(' / '); }
function inqForm(rs){ const U=S.ui, f=U.inqNew, W=schIsOut()?'수업':'학급', live=rs.filter(r=>r.status!=='cancel'); if(!f) return '';
  const sel=f.rows.length?live.filter(r=>f.rows.includes(r.id)):live, sched=f.cat==='sched', one=f.rows.length===1?sel[0]:null;
  const hasInst=sel.some(r=>r.inst&&r.status==='final'), noInst=sel.some(r=>!(r.inst&&r.status==='final')), pre=sel.some(r=>r.status==='proposed');
  const chip=(on,act,v,t)=>`<button type="button" class="iq-chip${on?' on':''}" data-act="${act}" data-v="${esc(v)}" aria-pressed="${on}">${t}</button>`;
  f.moves=f.moves||{};
  const days=one?classDays(one):[], mv=Object.keys(f.moves).filter(d=>days.includes(d)).sort();
  const box=d=>{ const x=f.moves[d]; return `<div class="iq-mv"><b>${esc(inqDow(d))} 수업을</b><div class="iq-chips">${chip(x.m!=='off','inqmvm',d+'|move','다른 날로 옮기기')}${chip(x.m==='off','inqmvm',d+'|off','휴강(보강 없음)')}</div>
     ${x.m!=='off'?`<div class="iq-dt"><label class="f iq-dd">옮길 날짜<input type="date" data-mv="${d}" data-k="to" value="${esc(x.to||'')}" min="${esc(one.start||'')}" max="${esc(one.end||'')}"></label><label class="f">시작<input type="time" step="600" data-mv="${d}" data-k="ts" value="${esc(x.ts||hm(one.ts))}"></label><label class="f">종료<input type="time" step="600" data-mv="${d}" data-k="te" value="${esc(x.te||hm(one.te))}"></label></div>
      <p class="iq-hint">운영 기간(${esc(md(one.start))}~${esc(md(one.end))}) 안에서 고를 수 있습니다 · 시간은 원래 수업 시간으로 채워 두었습니다</p>`:''}</div>`; };
  return `<div class="iq-form stack">
   <div class="iq-f"><span class="iq-l" id="iq-l1">유형</span><div class="iq-chips" role="group" aria-labelledby="iq-l1">${INQ_CATS.map(([k,l])=>chip(f.cat===k,'inqcat',k,l)).join('')}</div></div>
   ${f.cat==='cnt'?(()=>{ const CR=inqCntRows(live), r=one&&cntDone(one)?one:null, c=f.cnt||{};
     if(!CR.length) return `<p class="iq-hint">확정 인원을 입력한 ${W}이 아직 없습니다. 인원은 「${W}」 탭의 각 ${W}에서 먼저 입력해 주세요.</p>`;
     return `<div class="iq-f"><span class="iq-l" id="iq-l2">대상 ${W} <span class="iq-hint">· 하나만 고를 수 있습니다</span></span><div class="iq-chips" role="group" aria-labelledby="iq-l2">${CR.map(x=>chip(f.rows.includes(x.id),'inqrow',x.id,esc(clsTitle(x)))).join('')}</div></div>
      ${r?`<div class="iq-f"><span class="iq-l">지금 확정 인원</span><p style="margin:0"><b>${esc(inqCntTxt(inqCntOf(r),r))}</b> <span class="small muted">· ${esc(sdMd(r.sc.cntAt||r.sc.grAt))} 입력</span></p></div>
       <div class="iq-f"><span class="iq-l" id="iq-l5">바꿀 인원</span>${isOut(r)||c.t!=null?`<label class="small">확정 인원(총원) <input data-inqcnt="t" type="text" inputmode="numeric" maxlength="3" autocomplete="off" value="${esc(c.t??'')}" style="width:90px;text-align:center"> 명</label>`:`<div class="grx-g" role="group" aria-labelledby="iq-l5">${[1,2,3,4,5,6].map(i=>`<label class="small">${i}학년<input data-inqcnt="${i}" type="text" inputmode="numeric" maxlength="3" autocomplete="off" value="${esc(c[i]??'')}"></label>`).join('')}</div>`}
       <p class="iq-hint" id="iq-cntsum">바꾼 뒤 전체 ${inqCntSum(c,r)}명 · 운영 대학이 확인한 뒤 반영합니다</p></div>`:`<p class="iq-hint">인원을 바꿀 ${W}을 골라 주세요.</p>`}`; })()
   :`<div class="iq-f"><span class="iq-l" id="iq-l2">대상 ${W}</span><div class="iq-chips" role="group" aria-labelledby="iq-l2">${chip(!f.rows.length,'inqrow','','전체')}${live.map(r=>chip(f.rows.includes(r.id),'inqrow',r.id,esc(clsTitle(r)))).join('')}</div></div>`}
   ${sched?`${hasInst?`<div class="iq-note${f.coord==='not'?' bad':''}">배치된 강사와 먼저 협의하신 뒤 요청하시면 더 빠르게 처리됩니다. 강사 연락처는 「${W} › 배치 강사」에서 확인하실 수 있습니다.</div>
      <div class="iq-f"><span class="iq-l" id="iq-l3">강사와 협의</span><div class="iq-two" role="group" aria-labelledby="iq-l3">${chip(f.coord==='done','inqcoord','done','협의 완료')}${chip(f.coord==='not','inqcoord','not','협의 전')}</div></div>`:''}
     ${one?`<div class="iq-f"><span class="iq-l" id="iq-l4">바꿀 수업일 <span class="iq-hint">· 여러 개 고를 수 있습니다</span></span><div class="iq-chips" role="group" aria-labelledby="iq-l4">${days.map(d=>chip(!!f.moves[d],'inqday',d,esc(inqDow(d)))).join('')}</div></div>${mv.map(box).join('')}`
       :`<p class="iq-hint">바꿀 수업일을 고르려면 대상 ${W}을 하나만 골라 주세요.</p>`}
     ${noInst?`<p class="iq-hint">강사 배치 전 ${W}은 운영 대학이 일정을 검토한 뒤 다시 안내드립니다.</p>`:''}
     ${pre?`<p class="iq-hint lv-warn">운영 확정 전 ${W}은 「조정 검토 중」으로 표시되고, 운영 대학이 검토 후 운영안을 다시 보내 드립니다.</p>`:''}`:''}
   <label class="f">${sched||f.cat==='cnt'?'내용 (사유 등)':'내용'}<textarea id="inq-text" rows="4" placeholder="${sched?'예: 학교 행사로 수업이 어렵습니다…':f.cat==='cnt'?'예: 전학생 2명이 추가되었습니다…':'문의하거나 요청할 내용을 적어 주세요…'}">${esc(f.text||'')}</textarea></label>
   ${U.inqErr?`<div class="notice bad small" role="alert" style="margin:0">${esc(U.inqErr)}</div>`:''}
   <div class="iq-act"><button class="btn" data-act="inqx">닫기</button><button class="btn pri" data-act="inqsend"${U.inqBusy?' aria-busy="true"':''}>${U.inqBusy?'보내는 중…':'보내기'}</button></div></div>`; }
function inqPanel(sch,rs){ const U=S.ui, L0=inqList(sch).slice().sort((a,b)=>String(b.upd||b.at).localeCompare(String(a.upd||a.at))), un=L0.filter(inqUnread).length;
  const fk=IQ_F.some(x=>x[0]===U.iqF)?U.iqF:'all', L=L0.filter(IQ_F.find(x=>x[0]===fk)[2]);
  const q=U.inqNew?null:(L0.find(x=>x.id===U.inqOpen)||L[0]||null); if(q&&!U.inqNew) U.inqOpen=q.id;
  const st=x=>{ const s=INQ_ST[x.st]||INQ_ST.new; return `<span class="iq-st ${x.st==='done'?'ok':x.st==='ing'?'ing':'new'}">${x.st==='done'?'답변 완료':x.st==='ing'?'확인 중':'답변 대기'}</span>`; };
  const list=`<section class="panel sc-l iq-l" aria-label="문의 목록"><div class="sc-f" role="group" aria-label="문의 거르기">${IQ_F.map(([k,l,fn])=>`<button type="button" class="${fk===k?'on':''}" data-act="iqf" data-v="${k}" aria-pressed="${fk===k}">${l} ${L0.filter(fn).length}</button>`).join('')}</div>
    <ul class="sc-ul">${L.map(x=>{ const on=q&&x.id===q.id, first=(x.msgs&&x.msgs[0]&&x.msgs[0].text)||''; return `<li><button type="button" class="iq-i${on?' on':''}" data-act="inqopen" data-id="${x.id}"${on?' aria-current="true"':''}>${st(x)}<b>${esc(inqCat(x.cat))}${inqUnread(x)?'<i class="iq-dot" aria-hidden="true"></i><span class="sr-only">, 새 답변</span>':''}</b><span class="iq-tm">${esc(sdMd(x.upd||x.at))}</span><span class="iq-pv">${esc([(x.labels&&x.labels[0])||'',first].filter(Boolean).join(' · '))}</span></button></li>`; }).join('')||`<li class="small muted" style="padding:10px">${L0.length?'해당하는 문의가 없습니다.':'아직 남긴 문의가 없습니다. 일정 · 강사 · 수업 · 서류에 관한 문의를 「새 문의 · 요청」으로 남겨 주세요.'}</li>`}</ul></section>`;
  const lu=q&&inqLastU(q);
  const det=U.inqNew?`<section class="panel sc-d" aria-labelledby="iq-dh"><button type="button" class="sc-back" data-act="inqx">‹ 문의 · 요청</button><div class="sc-dh"><h2 id="iq-dh" tabindex="-1">새 문의 · 요청</h2></div><div class="sc-p">${inqForm(rs)}</div></section>`
    :q?`<section class="panel sc-d" aria-labelledby="iq-dh"><button type="button" class="sc-back" data-act="iqback">‹ 문의 · 요청</button>
      <div class="sc-dh"><div style="min-width:0"><h2 id="iq-dh" tabindex="-1">${esc(inqCat(q.cat))}</h2><p class="small muted">${esc(inqAt(q.at))} 접수${lu?` · ${esc(orgShort(lu.org)||'운영 대학')} 답변 ${esc(inqAt(lu.at))}`:''}</p></div>${st(q)}</div>
      ${(q.labels&&q.labels[0])||q.coord||q.want?`<div class="iq-meta">${q.labels&&q.labels[0]?`<span>대상 · ${esc(q.labels[0])}</span>`:''}${q.coord==='done'?'<span>강사와 협의 완료</span>':q.coord==='not'?'<span>강사와 협의 전</span>':''}${q.want?`<span>변경 희망 · ${esc(q.want)}</span>`:''}</div>`:''}
      ${inqMsgs(q,'school')}
      <div class="iq-rep"><label class="sr-only" for="inq-re-${q.id}">추가 문의 내용</label><textarea id="inq-re-${q.id}" rows="2" placeholder="추가로 문의하실 내용을 적어 주세요…"></textarea><button class="btn pri" data-act="inqre" data-id="${q.id}"${U.inqBusy===q.id?' aria-busy="true"':''}>${U.inqBusy===q.id?'보내는 중…':'보내기'}</button></div></section>`
    :`<section class="panel sc-d"><div class="sc-p"><p class="muted" style="margin:0">운영 중 불편한 점이나 바라는 점, 일정 · 강사 · 수업 · 서류에 관한 문의를 남겨 주세요. 운영 대학이 확인 후 이 화면에서 답변드립니다.</p></div></section>`;
  return `<div class="stack" id="inqpanel" style="gap:12px"><div class="row between" style="align-items:center"><p class="small muted" style="margin:0">${L0.length}건${un?` · 새 답변 ${un}`:''}</p>${U.inqNew?'':'<button class="btn pri" data-act="inqnew">새 문의 · 요청</button>'}</div>
   <div class="sc-md iq-md${U.inqNew||U.inqOpenM?' dopen':''}">${list}${det}</div></div>`; }
const inqKeep = () => { const f=S.ui.inqNew; if(!f) return; const t=document.getElementById('inq-text'); if(t) f.text=t.value; document.querySelectorAll('[data-inqcnt]').forEach(i=>{ f.cnt=f.cnt||{}; f.cnt[i.dataset.inqcnt]=String(i.value).replace(/\D/g,'').slice(0,3); }); document.querySelectorAll('[data-mv]').forEach(i=>{ const x=(f.moves||{})[i.dataset.mv]; if(x) x[i.dataset.k]=i.value; }); };
/* 시연: 화면에만 (App.html이 서버 schoolInq로 바꿈) */
function inqSchool(op,data){ const sch=S.ui.school, L=(S.inqs=S.inqs||{})[sch]=(S.inqs[sch]||[]), at=new Date().toISOString().replace('T',' ').slice(0,19), nm=(contactOf(sch)||{}).name||'담당자';
  if(op==='new'){ L.push({id:'q'+Date.now().toString(36),cat:data.cat,rows:data.rows,labels:data.labels?[data.labels]:[],text:data.text,coord:data.coord||'',want:data.want||'',cnt:data.cat==='cnt'&&data.cnt?{id:data.rows[0],v:data.cnt,prev:inqCntOf(S.rows.find(x=>x.id===data.rows[0]))}:null,orgs:['호서대학교'],st:'new',at,by:nm,upd:at,seenS:at,msgs:[{who:'school',name:nm,text:data.text,at}]});
    if(data.cat==='sched') S.rows.filter(r=>r.school===sch&&r.status==='proposed'&&(!data.rows.length||data.rows.includes(r.id))).forEach(r=>{ r.status='change'; r.thread.push({who:'학교',text:'[문의 · 요청] '+data.text,at:now()}); }); }
  if(op==='reply'){ const q=L.find(x=>x.id===data.id); if(q){ q.msgs.push({who:'school',name:nm,text:data.text,at}); q.st='new'; q.upd=at; q.seenS=at; } }
  if(op==='seen') L.forEach(q=>{ if((data.ids||[]).includes(q.id)) q.seenS=at; });
  return new Promise(ok=>setTimeout(()=>ok(true),300)); }
function inqAct(a,el){ const U=S.ui;
  const go=()=>setTimeout(()=>{ const x=document.getElementById('inqpanel'); if(x) x.scrollIntoView({behavior:'smooth',block:'start'}); },60);
  switch(a){
    case 'inqnew': U.inqNew={cat:'etc',rows:[],coord:'',want:'',text:'',moves:{}}; U.inqErr=''; render(); go(); return false;
    case 'inqx': U.inqNew=null; U.inqErr=''; return true;
    case 'iqf': U.iqF=el.dataset.v; return true;
    case 'iqback': U.inqOpenM=false; return true;
    case 'inqday': { inqKeep(); const f=U.inqNew, d=el.dataset.v; f.moves=f.moves||{}; if(f.moves[d]) delete f.moves[d]; else f.moves[d]={m:'move',to:'',ts:'',te:''}; return true; }
    case 'inqmvm': { inqKeep(); const [d,m]=el.dataset.v.split('|'), x=(U.inqNew.moves||{})[d]; if(x) x.m=m; return true; }
    case 'inqcat': { inqKeep(); const f=U.inqNew; f.cat=el.dataset.v; if(f.cat==='cnt'){ const r=f.rows.length===1?S.rows.find(x=>x.id===f.rows[0]):null; f.rows=r&&cntDone(r)?[r.id]:[]; f.cnt=r&&cntDone(r)?inqCntOf(r):{}; } return true; }
    case 'inqrow': { inqKeep(); const f=U.inqNew, v=el.dataset.v; f.moves={}; if(f.cat==='cnt'){ const r=S.rows.find(x=>x.id===v); f.rows=r?[v]:[]; f.cnt=r?inqCntOf(r):{}; return true; } f.rows=!v?[]:f.rows.includes(v)?f.rows.filter(x=>x!==v):f.rows.concat([v]); return true; }
    case 'inqcoord': inqKeep(); U.inqNew.coord=el.dataset.v; return true;
    case 'inqopen': { U.inqOpen=el.dataset.id; U.inqOpenM=true; U.inqNew=null; const q=inqList(U.school).find(x=>x.id===U.inqOpen); if(q&&inqUnread(q)){ q.seenS=new Date().toISOString().replace('T',' ').slice(0,19); inqSchool('seen',{ids:[q.id]}).catch(()=>{}); } return true; }
    case 'inqsend': { inqKeep(); const f=U.inqNew, live=S.rows.filter(r=>r.school===U.school&&r.status!=='cancel'), sel=f.rows.length?live.filter(r=>f.rows.includes(r.id)):live;
      const one=f.rows.length===1?sel[0]:null, mv=Object.keys(f.moves||{}), fail=m=>{ U.inqErr=m; render(); return false; }; U.inqErr='';
      if(f.cat==='sched'&&sel.some(r=>r.inst&&r.status==='final')&&!f.coord) return fail('강사와 협의했는지 골라 주세요.');
      if(f.cat==='sched'&&one&&f.coord==='done'&&!mv.length) return fail('바꿀 수업일을 골라 주세요.');
      if(f.cat==='sched'&&one) for(const d of mv){ const x=f.moves[d], ts=x.ts||hm(one.ts), te=x.te||hm(one.te); if(x.m==='off') continue; if(!x.to) return fail(`${inqDow(d)} 수업을 옮길 날짜를 골라 주세요.`); if((one.start&&x.to<one.start)||(one.end&&x.to>one.end)) return fail(`${inqDow(d)} 수업을 옮길 날짜는 운영 기간(${md(one.start)}~${md(one.end)}) 안에서 골라 주세요.`); if(te<=ts) return fail(`${inqDow(d)} 수업의 종료 시간이 시작 시간보다 늦어야 합니다.`); }
      let cnt=null; if(f.cat==='cnt'){ if(!one||!cntDone(one)) return fail(`인원을 바꿀 ${schIsOut()?'수업':'학급'}을 골라 주세요.`); const c=f.cnt||{}, n=inqCntSum(c,one); if(!n) return fail('바꿀 인원을 숫자로 적어 주세요.'); if(n===inqCntSum(inqCntOf(one),one)&&JSON.stringify(c)===JSON.stringify(inqCntOf(one))) return fail('지금 확정 인원과 같습니다. 바꿀 인원을 적어 주세요.'); cnt=isOut(one)||c.t!=null?{t:String(n)}:Object.fromEntries([1,2,3,4,5,6].map(i=>[i,String(+c[i]||0)])); f.want=`${inqCntTxt(inqCntOf(one),one)} → ${inqCntTxt(cnt,one)}`; }
      const text=String(f.text||'').trim()||(f.cat==='sched'&&mv.length?'일정 변경을 요청합니다.':f.cat==='cnt'?'확정 인원 변경을 요청합니다.':''); if(!text){ const t=document.getElementById('inq-text'); if(t) t.focus(); return fail('내용을 적어 주세요.'); }
      if(f.cat==='sched'&&one&&mv.length) f.want=inqWantTxt(f,one);
      const labels=f.rows.length?sel.map(clsTitle).join(', '):'';
      U.inqBusy=true; render();
      inqSchool('new',{cat:f.cat,rows:f.rows,labels,text,coord:f.cat==='sched'?f.coord:'',want:String(f.want||'').trim(),cnt}).then(()=>{ S.ui.inqBusy=false; S.ui.inqNew=null; S.ui.inqOpenM=false; render(); toast('문의 · 요청을 보냈습니다. 운영 대학이 확인 후 이 화면에서 답변드립니다'); go(); }).catch(e=>{ S.ui.inqBusy=false; render(); toast(e.message||String(e)); });
      return false; }
    case 'inqre': { const id=el.dataset.id, t=document.getElementById('inq-re-'+id), v=String((t||{}).value||'').trim(); if(!v){ toast('추가로 문의할 내용을 적어 주세요'); if(t) t.focus(); return false; }
      U.inqBusy=id; render(); inqSchool('reply',{id,text:v}).then(()=>{ S.ui.inqBusy=false; S.ui.inqOpen=id; render(); toast('추가 문의를 보냈습니다'); }).catch(e=>{ S.ui.inqBusy=false; render(); toast(e.message||String(e)); }); return false; }
    case 'askchg': { const r=S.rows.find(x=>x.id===el.dataset.id); U.schTab='inq'; U.inqNew={cat:'sched',rows:r?[r.id]:[],coord:'',want:'',text:''}; render(); go(); return false; }
    case 'cntask': { const r=S.rows.find(x=>x.id===el.dataset.id); U.schTab='inq'; U.inqErr=''; U.inqNew={cat:'cnt',rows:r?[r.id]:[],coord:'',want:'',text:'',moves:{},cnt:r?inqCntOf(r):{}}; render(); go(); return false; }
    case 'msask': U.schTab='inq'; U.inqNew=U.inqNew||{cat:'etc',rows:[],coord:'',want:'',text:''}; render(); go(); return false;
  }
}
/* ---- 대학 관리자 화면 (메뉴 「문의 · 요청」) ---- */
function inqAllAdmin(){ const out=[]; Object.entries(S.inqs||{}).forEach(([sch,L])=>(L||[]).forEach(q=>out.push({sch,q}))); return out; }
/* 총괄 관리자(호서대)는 모든 문의를 보지만, 다른 대학 학급만 걸린 문의는 그 대학이 답변하므로 메뉴 숫자에서 뺌 */
const inqMine = q => S.adminOrg?true:!(q.orgs||[]).length||(q.orgs||[]).some(o=>orgByName(o)===MY_ORG||o===MY_ORG);
const inqNewN = () => inqAllAdmin().filter(x=>x.q.st==='new'&&inqMine(x.q)).length;
/* 메뉴 옆 숫자(위쪽 탭 · 왼쪽 메뉴 공통) */
const tabN = k => k==='board'&&S.ui.role==='admin'&&!S.adminOrg?joinPendN():k==='inq'&&S.ui.role==='admin'?inqNewN()+(typeof rqBadgeN==='function'?rqBadgeN():0):k==='iv'&&S.ui.role==='admin'&&typeof ivqNew==='function'?(ivLoad(),ivqNew()+(S.adminOrg&&typeof ivoWaitN==='function'?ivoWaitN():0)):S.ui.role==='teacher'?tTabN(k):0;
const tabBadge = k => { const n=tabN(k); return n?` <span class="tbadge" style="display:inline-block;min-width:18px;padding:0 5px;border-radius:9px;background:#c0392b;color:#fff;font-size:12px;line-height:18px;text-align:center">${n}</span>`:''; };
function inqAdminSend(sch,id,op,data){ const L=(S.inqs||{})[sch]||[], q=L.find(x=>x.id===id); if(!q) return Promise.reject(new Error('문의를 찾지 못했습니다'));
  const at=new Date().toISOString().replace('T',' ').slice(0,19);
  if(op==='reply'){ q.msgs.push({who:'univ',org:MY_ORG,name:S.adminName||'',text:data.text,at}); q.st=data.st==='done'?'done':'ing'; q.upd=at; }
  if(op==='st'){ q.st=data.st; q.upd=at; }
  if(op==='cntok'){ const r=S.rows.find(x=>x.id===(q.cnt||{}).id); if(!r||!q.cnt||q.cnt.done) return Promise.reject(new Error('반영할 수 없는 요청입니다')); inqCntApply(r,q.cnt.v,at); q.cnt.done=at; q.cnt.by=S.adminName||''; q.msgs.push({who:'univ',org:MY_ORG,name:S.adminName||'',text:`확정 인원을 ${inqCntTxt(q.cnt.v,r)}으로 반영했습니다.`,at}); q.st='done'; q.upd=at; }
  return new Promise(ok=>setTimeout(()=>ok(true),300)); }
/* 시연 · 서버 응답 공통: 학급 확정 인원 바꾸기 */
function inqCntApply(r,v,at){ const n=inqCntSum(v,r), was=r.sc.count; if(r.sc.countSub==null) r.sc.countSub=String(r.sc.count??''); r.sc.gr=v.t!=null?{t:String(n)}:v; r.sc.grAt=at; r.sc.cntAt=at; r.sc.count=String(n); r.thread=r.thread||[]; r.thread.push({who:'운영',text:`인원 변경 반영(문의 · 요청): ${was}명 → ${n}명`,at}); }
const inqAgo = v => { const t=Date.parse(String(v||'').replace(' ','T')+'+09:00'); if(!t) return ''; const m=Math.max(0,Math.round((Date.now()-t)/60000)); return m<60?`${m}분 전`:m<1440?`${Math.round(m/60)}시간 전`:`${Math.round(m/1440)}일 전`; };
/* 문의 · 요청 위 탭: 기관 문의(이 파일) · 시스템 개선 요청(282) · 도움이 질문(283) */
const inqTopSeg = t => `<div class="seg rq-top" role="tablist" aria-label="문의 · 요청 종류">${[['org','기관 문의',inqNewN()],['req','시스템 개선 요청',typeof rqBadgeN==='function'?rqBadgeN():0],['help','도움이 질문',typeof dmhBadgeN==='function'?dmhBadgeN():0]].map(([k,l,n])=>`<button type="button" role="tab" aria-selected="${t===k}" class="${t===k?'on':''}" data-act="inqtop" data-v="${k}">${l}${n?` <span class="rq-tb">${n}</span>`:''}</button>`).join('')}</div>`;
function viewInq(){ const t=S.ui.inqTop||'org', seg=inqTopSeg(t);
  if(t==='req') return `<div class="stack">${pageHead('','문의 · 요청',qt(['운영 관리 화면을 쓰다가 불편한 점 · 오류 · 필요한 기능을 남기는 곳','사업 · 대학 관리자 누구나 쓰고, 모든 관리자가 함께 봄','상태 · 반영한 판은 총괄 관리자가 정함','반영되면 업데이트 이력에도 표시']))}${seg}
   <p class="small muted rq-intro">운영 관리 화면을 쓰다가 불편한 점 · 오류 · 필요한 기능을 남겨 주세요. 사업마다 관리자 누구나 남길 수 있고, 반영되면 업데이트 이력에도 표시됩니다.</p>${viewReq()}</div>`;
  if(t==='help') return `<div class="stack">${pageHead('','문의 · 요청',qt(['강사 포털 · 운영 관리 도움이가 답을 찾지 못한 질문을 모으는 곳','「답 넣기」로 답을 적으면 그때부터 도움이가 그 답을 보여 줌','총괄 관리자는 모든 사업, 사업 관리자는 내 사업과 로그인 전 질문을 봄']))}${seg}
   <p class="small muted rq-intro">강사 · 관리자가 도움이에 물었지만 답을 찾지 못한 질문입니다. 답을 넣으면 그때부터 도움이가 그 답을 보여 줍니다.</p>${viewHelp()}</div>`;
  return viewInqOrg(seg); }
function viewInqOrg(seg){ const U=S.ui, A=inqAllAdmin(), cnt={new:0,ing:0,done:0}; A.forEach(x=>{ cnt[x.q.st]=(cnt[x.q.st]||0)+1; });
  const f=U.inqF||(cnt.new?'new':'all'), L=A.filter(x=>f==='all'||x.q.st===f).sort((a,b)=>(a.q.st==='new'?0:1)-(b.q.st==='new'?0:1)||String(b.q.upd||b.q.at).localeCompare(String(a.q.upd||a.q.at)));
  const fb=(k,l,n)=>`<button type="button" class="${f===k?'on':''}" data-act="inqf" data-v="${k}">${l}${n!=null?` ${n}`:''}</button>`;
  return `<div class="stack">${pageHead('','문의 · 요청',qt(['기관(학교 · 학교밖) 담당자가 보낸 문의 · 요청','각 대학은 소속 대학이 운영하는 기관 것만 봄','「확인 중으로 답변」: 중간 답변, 「답변 완료」: 마무리 답변','일정 · 시간 변경을 운영 확정 전 학급에 보내면 그 학급은 「조정 검토 중」']))}
   ${seg}<div class="panel stack" style="gap:0"><div class="row between" style="align-items:center;margin-bottom:6px"><div class="seg">${fb('new','미답변',cnt.new)}${fb('ing','확인 중',cnt.ing)}${fb('done','답변 완료',cnt.done)}${fb('all','전체',A.length)}</div></div>
    ${L.length?L.map(({sch,q})=>{ const op=U.inqOpenA===q.id, c=S.contacts[sch]||{}, mob=typeof pdMobile==='function'?pdMobile(c):'';
      return `<div style="border-top:1px solid var(--line);padding:11px 0"><button type="button" data-act="inqopen2" data-id="${q.id}" style="all:unset;cursor:pointer;display:flex;gap:10px;align-items:center;width:100%">${q.st==='new'?`<span class="chip ${inqMine(q)?'bad':''}" style="white-space:nowrap">새 요청 · ${esc(inqAgo(q.upd||q.at))}</span>`:inqStChip(q)}<span style="flex:1;min-width:0"><span class="chip bzchip ${bzCls(curBiz())}" style="font-size:12px;padding:0 6px;margin-right:4px">${esc(bizShort(curBiz()))}</span>${(q.orgs||[]).map(o=>`<span class="orgtag og${tOrgIdx(orgByName(o)||o)}" style="margin-right:4px">${esc(orgShort(o)||o)}</span>`).join('')}<b>${esc(shortSch(sch))} · ${esc(inqCat(q.cat))}</b>${q.coord==='done'?' <span class="chip ok" style="font-size:12px;padding:0 6px">강사 협의 완료</span>':q.coord==='not'?' <span class="chip warn" style="font-size:12px;padding:0 6px">강사 협의 전</span>':''}${!S.adminOrg&&(q.orgs||[]).length&&!inqMine(q)?` <span class="small muted">${(q.orgs||[]).map(o=>esc(orgShort(o)||o)).join(' · ')} 답변</span>`:''}<span class="small muted" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc((q.labels&&q.labels[0])||'전체')} · ${esc(((q.msgs||[]).slice(-1)[0]||{}).text||q.text)}</span></span><span class="small muted">${op?'접기':'열기'}</span></button>
       ${op?`<div style="background:var(--sunk);border-radius:12px;padding:12px;margin-top:8px">
         <div class="small muted">${esc(sch)} · ${esc(q.by||'')}${c.mobile||c.phone?` · ${esc(fmtPhone(c.mobile||c.phone))}`:''}${q.want?` · <b class="lv-ok">변경 희망 ${esc(q.want)}</b>`:''}</div>
         ${q.cat==='cnt'&&q.cnt?(()=>{ const r=S.rows.find(x=>x.id===q.cnt.id); if(!r) return '<div class="notice small" style="margin:10px 0 0">대상 학급을 찾지 못했습니다.</div>';
           return `<div class="iq-cnt"><div><span class="small muted">${esc(clsTitle(r))} 확정 인원</span><div class="iq-cnt-v"><span>${esc(inqCntTxt(q.cnt.prev||inqCntOf(r),r))}</span><b aria-label="에서">→</b><b>${esc(inqCntTxt(q.cnt.v,r))}</b></div>${String(r.sc.count)!==String(inqCntSum(q.cnt.prev||{},r))&&!q.cnt.done?`<div class="small lv-warn">요청 뒤 확정 인원이 ${esc(r.sc.count)}명으로 바뀌었습니다. 확인 후 반영해 주세요.</div>`:''}</div>
             ${q.cnt.done?`<span class="lv-ok small">반영함 · ${esc(inqAt(q.cnt.done))}</span>`:U.inqCntAsk===q.id?`<div class="row" style="gap:6px;align-items:center"><span class="small">확정 인원을 ${esc(inqCntSum(q.cnt.v,r))}명으로 바꿀까요?</span><button class="btn sm pri" data-act="inqcntok" data-s="${esc(sch)}" data-id="${q.id}"${U.inqBusy===q.id+'c'?' aria-busy="true" disabled':''}>${U.inqBusy===q.id+'c'?'반영하는 중…':'반영'}</button><button class="btn sm" data-act="inqcntno">취소</button></div>`:`<button class="btn sm pri" data-act="inqcntask" data-id="${q.id}">확정 인원에 반영</button>`}</div>`; })():''}
         ${inqMsgs(q,'univ')}
         <textarea id="inq-ans-${q.id}" rows="3" style="width:100%;margin-top:10px" placeholder="답변 입력"></textarea>
         <div class="row between" style="margin-top:8px;align-items:center;gap:8px">${!S.adminOrg&&mob?`<label class="row small" style="gap:6px"><input type="checkbox" id="inq-sms-${q.id}" checked> 담당자에게 문자로도 알림</label>`:'<span></span>'}
          <div class="row" style="gap:6px">${q.st!=='done'?(U.inqDoneAsk===q.id?`<span class="small">답변 없이 「답변 완료」로 바꿀까요?</span><button class="btn sm pri" data-act="inqdone" data-s="${esc(sch)}" data-id="${q.id}">바꾸기</button><button class="btn sm" data-act="inqdoneno">취소</button>`:`<button class="btn sm" data-act="inqdoneask" data-id="${q.id}">답변 없이 완료 처리</button>`):''}<button class="btn sm" data-act="inqans" data-s="${esc(sch)}" data-id="${q.id}" data-st="ing" ${U.inqBusy?'disabled':''}>${U.inqBusy===q.id+'ing'?'보내는 중…':'확인 중으로 답변'}</button><button class="btn sm pri" data-act="inqans" data-s="${esc(sch)}" data-id="${q.id}" data-st="done" ${U.inqBusy?'disabled':''}>${U.inqBusy===q.id+'done'?'보내는 중…':'답변 완료'}</button></div></div></div>`:''}</div>`; }).join('')
    :`<div class="small muted" style="padding:14px 0">${f==='new'?'답변을 기다리는 문의 · 요청이 없습니다.':'해당하는 문의 · 요청이 없습니다.'}</div>`}</div></div>`; }
function inqSmsBody(sch,q,text){ const link=((S.schoolLinks||[]).find(x=>x.school===sch)||{}).link||''; const t=text.length>70?text.slice(0,70)+'…':text;
  return bizWords(smsSafe(`[충남 1권역 앵커늘봄] ${shortSch(sch)} 담당자님, 남기신 문의(${inqCat(q.cat).replace(' · ','/')})에 답변이 등록되었습니다.\n${t}${link?`\n확인: ${link}`:''}`)); }
function inqAdminAct(a,el){ const U=S.ui;
  switch(a){
    case 'inqf': U.inqF=el.dataset.v; U.inqOpenA=''; return true;
    case 'inqopen2': U.inqOpenA=U.inqOpenA===el.dataset.id?'':el.dataset.id; U.inqDoneAsk=''; return true;
    case 'inqdoneask': U.inqDoneAsk=el.dataset.id; return true;
    case 'inqdoneno': U.inqDoneAsk=''; return true;
    case 'inqcntask': U.inqCntAsk=el.dataset.id; return true;
    case 'inqcntno': U.inqCntAsk=''; return true;
    case 'inqcntok': { const sch=el.dataset.s, id=el.dataset.id; if(U.inqBusy) return false; U.inqBusy=id+'c'; render(); inqAdminSend(sch,id,'cntok',{}).then(()=>{ U.inqBusy=false; U.inqCntAsk=''; render(); toast('확정 인원을 반영하고 「답변 완료」로 표시했습니다'); }).catch(e=>{ U.inqBusy=false; render(); toast(e.message||String(e)); }); return false; }
    case 'inqdone': { const sch=el.dataset.s, id=el.dataset.id; U.inqBusy=id+'x'; render(); inqAdminSend(sch,id,'st',{st:'done'}).then(()=>{ U.inqBusy=false; U.inqDoneAsk=''; render(); toast('「답변 완료」로 바꿨습니다'); }).catch(e=>{ U.inqBusy=false; render(); toast(e.message||String(e)); }); return false; }
    case 'inqans': { const sch=el.dataset.s, id=el.dataset.id, st=el.dataset.st, t=document.getElementById('inq-ans-'+id), v=String((t||{}).value||'').trim(), sm=document.getElementById('inq-sms-'+id);
      if(!v){ toast('답변을 적어 주세요'); if(t) t.focus(); return false; }
      const q=inqList(sch).find(x=>x.id===id), wantSms=!!(sm&&sm.checked), c=S.contacts[sch]||{};
      U.inqBusy=id+st; render();
      inqAdminSend(sch,id,'reply',{text:v,st}).then(()=>{ U.inqBusy=false; render(); toast(st==='done'?'답변을 등록하고 「답변 완료」로 표시했습니다':'답변을 등록했습니다 (확인 중)');
        if(wantSms&&q){ smsInstSend([{school:sch,key:'inq:'+id+':'+Date.now(),name:`${shortSch(sch)} ${c.name||''}`.trim(),phone:pdMobile(c),title:'문의 · 요청 답변',body:inqSmsBody(sch,q,v)}],'문의 · 요청 답변'); } })
       .catch(e=>{ U.inqBusy=false; render(); toast(e.message||String(e)); }); return false; }
  }
}
const rmSelected = s => !(S.ui.rmSel&&S.ui.rmSel[s]===false);
const rmSentTxt = s => { const x=resultSentMap()[s]; return x?`<span class="lv-ok">보냄 ${esc(String(x.at).slice(5,16))}${x.count>1?` (${x.count}회)`:''}</span>`:'<span class="muted">아직 안 보냄</span>'; };
