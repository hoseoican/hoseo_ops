/* ===== 문의 · 요청: 기관(학교 · 학교밖) ↔ 운영 대학 =====
   S.inqs = {기관: [{id, cat, rows, labels, text, coord, want, orgs, st(new 접수 | ing 확인 중 | done 답변 완료), at, by, upd, seenS, msgs:[{who: school|univ, org, name, text, at}]}]}
   서버 schoolInq(기관) · adminInq(대학). 일정 · 시간 변경을 운영 확정 전 학급에 보내면 그 학급은 「조정 검토 중」 (예전 「조정 요청」을 대신함) */
const INQ_CATS=[['sched','일정 · 시간 변경'],['inst','강사'],['prog','수업 내용 · 교구재'],['admin','서류 · 행정'],['etc','기타']];
const inqCat = k => (INQ_CATS.find(x=>x[0]===k)||INQ_CATS[4])[1];
const INQ_ST = {new:['접수','warn'],ing:['확인 중',''],done:['답변 완료','ok']};
const inqStChip = q => { const s=INQ_ST[q.st]||INQ_ST.new; return `<span class="chip ${s[1]}" style="white-space:nowrap">${s[0]}</span>`; };
const inqList = sch => ((S.inqs||{})[sch]||[]);
const inqLastU = q => (q.msgs||[]).filter(m=>m.who==='univ').pop()||null;
const inqUnread = q => { const m=inqLastU(q); return !!(m&&String(m.at)>String(q.seenS||'')); };
const inqRowLab = r => `${clsName(r)} · ${(prog(r.prog)||{}).name||''}`;
const inqTitle = q => `${inqCat(q.cat)} · ${(q.labels&&q.labels[0])||'전체'}`;
const inqAt = v => String(v||'').slice(5,16);
function inqMsgs(q,me){ return `<div class="stack" style="gap:6px;margin-top:8px">${(q.msgs||[]).map(m=>{ const mine=m.who===me;
  return `<div style="max-width:86%;${mine?'margin-left:auto;background:var(--sunk)':'background:var(--surface);border:1px solid var(--line)'};border-radius:12px;padding:8px 11px"><div style="white-space:pre-wrap;font-size:13.5px">${esc(m.text)}</div><div class="small muted" style="margin-top:3px">${m.who==='univ'?esc(orgShort(m.org)||m.org||'운영 대학')+(m.name?' '+esc(m.name):''):esc(m.name||'기관 담당자')} · ${esc(inqAt(m.at))}</div></div>`; }).join('')}</div>`; }
/* ---- 기관 화면 ---- */
function inqForm(rs){ const U=S.ui, f=U.inqNew, W=schIsOut()?'수업':'학급', live=rs.filter(r=>r.status!=='cancel'); if(!f) return '';
  const sel=f.rows.length?live.filter(r=>f.rows.includes(r.id)):live, sched=f.cat==='sched';
  const hasInst=sel.some(r=>r.inst&&r.status==='final'), noInst=sel.some(r=>!(r.inst&&r.status==='final')), pre=sel.some(r=>r.status==='proposed');
  const chip=(on,act,v,t)=>`<button type="button" class="chip ${on?'on':''}" style="cursor:pointer;${on?'background:var(--accent);color:var(--on-accent);border-color:transparent':''}" data-act="${act}" data-v="${esc(v)}">${t}</button>`;
  return `<div class="stack" style="gap:10px;background:var(--sunk);border-radius:12px;padding:14px">
   <div><div class="small muted" style="margin-bottom:6px">유형</div><div class="row" style="gap:6px">${INQ_CATS.map(([k,l])=>chip(f.cat===k,'inqcat',k,l)).join('')}</div></div>
   <div><div class="small muted" style="margin-bottom:6px">대상 ${W}</div><div class="row" style="gap:6px">${chip(!f.rows.length,'inqrow','','전체')}${live.map(r=>chip(f.rows.includes(r.id),'inqrow',r.id,esc(inqRowLab(r)))).join('')}</div></div>
   ${sched?`<div class="stack" style="gap:8px">
     ${hasInst?`<div class="notice ${f.coord==='not'?'bad':''} small" style="margin:0">학교 사정으로 일정을 변경하는 경우, 배치된 강사와 먼저 협의한 뒤 요청해 주시면 신속하게 처리됩니다. 강사 연락처는 ${W} 정보에서 확인할 수 있습니다.</div>
      <div class="row" style="gap:8px;align-items:center"><span class="small muted">강사와 협의</span>${chip(f.coord==='done','inqcoord','done','협의 완료')}${chip(f.coord==='not','inqcoord','not','협의 전')}</div>
      ${f.coord==='done'?`<label class="f">변경할 날짜 · 시간<input id="inq-want" value="${esc(f.want||'')}" placeholder="예: 1월 13일(화) 14:00~15:20"></label>`:''}`:''}
     ${noInst?`<div class="small muted">강사 배치 전 ${W}은 운영 대학이 일정을 검토한 뒤 다시 안내드립니다.</div>`:''}
     ${pre?`<div class="small lv-warn">운영 확정 전 ${W}은 「조정 검토 중」으로 표시되고, 운영 대학이 검토 후 운영안을 다시 보내 드립니다.</div>`:''}</div>`:''}
   <label class="f">내용<textarea id="inq-text" rows="4" placeholder="${sched?'예: 1월 13일 수업을 학교 행사로 오후 2시로 옮기고 싶습니다':'문의하거나 요청할 내용을 적어 주세요'}">${esc(f.text||'')}</textarea></label>
   <div class="row" style="gap:6px;justify-content:flex-end"><button class="btn" data-act="inqx">닫기</button><button class="btn pri" data-act="inqsend" ${U.inqBusy?'disabled':''}>${U.inqBusy?'보내는 중…':'보내기'}</button></div></div>`; }
function inqPanel(sch,rs){ const U=S.ui, L=inqList(sch).slice().sort((a,b)=>String(b.upd||b.at).localeCompare(String(a.upd||a.at))), un=L.filter(inqUnread).length;
  return `<div class="panel stack" id="inqpanel" style="gap:10px"><div class="row between" style="align-items:center"><h3>문의 · 요청 ${un?`<span class="chip warn" style="font-size:12px">새 답변 ${un}</span>`:''}</h3>${U.inqNew?'':'<button class="btn sm pri" data-act="inqnew">새 문의 · 요청</button>'}</div>
   ${inqForm(rs)}
   ${L.length?`<div class="stack" style="gap:0">${L.map(q=>{ const op=U.inqOpen===q.id, lu=inqLastU(q);
     return `<div style="border-top:1px solid var(--line);padding:10px 0"><button type="button" class="row" data-act="inqopen" data-id="${q.id}" style="all:unset;cursor:pointer;display:flex;gap:10px;align-items:center;width:100%">${inqStChip(q)}<span style="flex:1;min-width:0"><b>${esc(inqTitle(q))}</b>${inqUnread(q)?' <span class="chip warn" style="font-size:11px;padding:0 6px">새 답변</span>':''}<span class="small muted" style="display:block">${esc(inqAt(q.at))} 접수${lu?` · ${esc(orgShort(lu.org)||'운영 대학')} 답변 ${esc(inqAt(lu.at))}`:''}</span></span><span class="small muted">${op?'접기':'보기'}</span></button>
       ${op?`${q.coord==='done'?`<div class="small lv-ok" style="margin-top:6px">강사 협의 완료${q.want?` · 변경 희망 ${esc(q.want)}`:''}</div>`:''}${inqMsgs(q,'school')}
        <div class="row" style="gap:6px;margin-top:8px;align-items:flex-end"><textarea id="inq-re-${q.id}" rows="2" style="flex:1 1 240px" placeholder="추가로 문의할 내용"></textarea><button class="btn sm" data-act="inqre" data-id="${q.id}" ${U.inqBusy?'disabled':''}>${U.inqBusy===q.id?'보내는 중…':'추가 문의 보내기'}</button></div>`:''}</div>`; }).join('')}</div>`
    :U.inqNew?'':'<div class="small muted">운영 중 불편한 점이나 바라는 점, 일정 · 강사 · 수업 · 서류에 관한 문의를 남겨 주세요. 운영 대학이 확인 후 이 화면에서 답변드립니다.</div>'}</div>`; }
const inqKeep = () => { const f=S.ui.inqNew; if(!f) return; const t=document.getElementById('inq-text'), w=document.getElementById('inq-want'); if(t) f.text=t.value; if(w) f.want=w.value; };
/* 시연: 화면에만 (App.html이 서버 schoolInq로 바꿈) */
function inqSchool(op,data){ const sch=S.ui.school, L=(S.inqs=S.inqs||{})[sch]=(S.inqs[sch]||[]), at=new Date().toISOString().replace('T',' ').slice(0,19), nm=(contactOf(sch)||{}).name||'담당자';
  if(op==='new'){ L.push({id:'q'+Date.now().toString(36),cat:data.cat,rows:data.rows,labels:data.labels?[data.labels]:[],text:data.text,coord:data.coord||'',want:data.want||'',orgs:['호서대학교'],st:'new',at,by:nm,upd:at,seenS:at,msgs:[{who:'school',name:nm,text:data.text,at}]});
    if(data.cat==='sched') S.rows.filter(r=>r.school===sch&&r.status==='proposed'&&(!data.rows.length||data.rows.includes(r.id))).forEach(r=>{ r.status='change'; r.thread.push({who:'학교',text:'[문의 · 요청] '+data.text,at:now()}); }); }
  if(op==='reply'){ const q=L.find(x=>x.id===data.id); if(q){ q.msgs.push({who:'school',name:nm,text:data.text,at}); q.st='new'; q.upd=at; q.seenS=at; } }
  if(op==='seen') L.forEach(q=>{ if((data.ids||[]).includes(q.id)) q.seenS=at; });
  return new Promise(ok=>setTimeout(()=>ok(true),300)); }
function inqAct(a,el){ const U=S.ui;
  const go=()=>setTimeout(()=>{ const x=document.getElementById('inqpanel'); if(x) x.scrollIntoView({behavior:'smooth',block:'start'}); },60);
  switch(a){
    case 'inqnew': U.inqNew={cat:'etc',rows:[],coord:'',want:'',text:''}; render(); go(); return false;
    case 'inqx': U.inqNew=null; return true;
    case 'inqcat': inqKeep(); U.inqNew.cat=el.dataset.v; return true;
    case 'inqrow': { inqKeep(); const f=U.inqNew, v=el.dataset.v; f.rows=!v?[]:f.rows.includes(v)?f.rows.filter(x=>x!==v):f.rows.concat([v]); return true; }
    case 'inqcoord': inqKeep(); U.inqNew.coord=el.dataset.v; return true;
    case 'inqopen': { U.inqOpen=U.inqOpen===el.dataset.id?'':el.dataset.id; const q=inqList(U.school).find(x=>x.id===U.inqOpen); if(q&&inqUnread(q)){ q.seenS=new Date().toISOString().replace('T',' ').slice(0,19); inqSchool('seen',{ids:[q.id]}).catch(()=>{}); } return true; }
    case 'inqsend': { inqKeep(); const f=U.inqNew, live=S.rows.filter(r=>r.school===U.school&&r.status!=='cancel'), sel=f.rows.length?live.filter(r=>f.rows.includes(r.id)):live;
      const text=String(f.text||'').trim(); if(!text){ toast('내용을 적어 주세요'); const t=document.getElementById('inq-text'); if(t) t.focus(); return false; }
      if(f.cat==='sched'&&sel.some(r=>r.inst&&r.status==='final')){ if(!f.coord){ toast('강사와 협의했는지 골라 주세요'); return false; } if(f.coord==='done'&&!String(f.want||'').trim()){ toast('변경할 날짜 · 시간을 적어 주세요'); const w=document.getElementById('inq-want'); if(w) w.focus(); return false; } }
      const labels=f.rows.length?sel.map(inqRowLab).join(', '):'';
      U.inqBusy=true; render();
      inqSchool('new',{cat:f.cat,rows:f.rows,labels,text,coord:f.cat==='sched'?f.coord:'',want:f.coord==='done'?String(f.want||'').trim():''}).then(()=>{ S.ui.inqBusy=false; S.ui.inqNew=null; render(); toast('문의 · 요청을 보냈습니다. 운영 대학이 확인 후 이 화면에서 답변드립니다'); go(); }).catch(e=>{ S.ui.inqBusy=false; render(); toast(e.message||String(e)); });
      return false; }
    case 'inqre': { const id=el.dataset.id, t=document.getElementById('inq-re-'+id), v=String((t||{}).value||'').trim(); if(!v){ toast('추가로 문의할 내용을 적어 주세요'); if(t) t.focus(); return false; }
      U.inqBusy=id; render(); inqSchool('reply',{id,text:v}).then(()=>{ S.ui.inqBusy=false; S.ui.inqOpen=id; render(); toast('추가 문의를 보냈습니다'); }).catch(e=>{ S.ui.inqBusy=false; render(); toast(e.message||String(e)); }); return false; }
    case 'askchg': { const r=S.rows.find(x=>x.id===el.dataset.id); U.schTab='inq'; U.inqNew={cat:'sched',rows:r?[r.id]:[],coord:'',want:'',text:''}; render(); go(); return false; }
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
const tabBadge = k => { const n=tabN(k); return n?` <span class="tbadge" style="display:inline-block;min-width:18px;padding:0 5px;border-radius:9px;background:#c0392b;color:#fff;font-size:11px;line-height:18px;text-align:center">${n}</span>`:''; };
function inqAdminSend(sch,id,op,data){ const L=(S.inqs||{})[sch]||[], q=L.find(x=>x.id===id); if(!q) return Promise.reject(new Error('문의를 찾지 못했습니다'));
  const at=new Date().toISOString().replace('T',' ').slice(0,19);
  if(op==='reply'){ q.msgs.push({who:'univ',org:MY_ORG,name:S.adminName||'',text:data.text,at}); q.st=data.st==='done'?'done':'ing'; q.upd=at; }
  if(op==='st'){ q.st=data.st; q.upd=at; }
  return new Promise(ok=>setTimeout(()=>ok(true),300)); }
const inqAgo = v => { const t=Date.parse(String(v||'').replace(' ','T')+'+09:00'); if(!t) return ''; const m=Math.max(0,Math.round((Date.now()-t)/60000)); return m<60?`${m}분 전`:m<1440?`${Math.round(m/60)}시간 전`:`${Math.round(m/1440)}일 전`; };
/* 문의 · 요청 위 탭: 기관 문의(이 파일) · 시스템 개선 요청(282) */
const inqTopSeg = t => `<div class="seg rq-top" role="tablist" aria-label="문의 · 요청 종류">${[['org','기관 문의',inqNewN()],['req','시스템 개선 요청',typeof rqBadgeN==='function'?rqBadgeN():0]].map(([k,l,n])=>`<button type="button" role="tab" aria-selected="${t===k}" class="${t===k?'on':''}" data-act="inqtop" data-v="${k}">${l}${n?` <span class="rq-tb">${n}</span>`:''}</button>`).join('')}</div>`;
function viewInq(){ const t=S.ui.inqTop||'org', seg=inqTopSeg(t);
  if(t==='req') return `<div class="stack">${pageHead('','문의 · 요청',qt(['운영 관리 화면을 쓰다가 불편한 점 · 오류 · 필요한 기능을 남기는 곳','사업 · 대학 관리자 누구나 쓰고, 모든 관리자가 함께 봄','상태 · 반영한 판은 총괄 관리자가 정함','반영되면 업데이트 이력에도 표시']))}${seg}
   <p class="small muted rq-intro">운영 관리 화면을 쓰다가 불편한 점 · 오류 · 필요한 기능을 남겨 주세요. 사업마다 관리자 누구나 남길 수 있고, 반영되면 업데이트 이력에도 표시됩니다.</p>${viewReq()}</div>`;
  return viewInqOrg(seg); }
function viewInqOrg(seg){ const U=S.ui, A=inqAllAdmin(), cnt={new:0,ing:0,done:0}; A.forEach(x=>{ cnt[x.q.st]=(cnt[x.q.st]||0)+1; });
  const f=U.inqF||(cnt.new?'new':'all'), L=A.filter(x=>f==='all'||x.q.st===f).sort((a,b)=>(a.q.st==='new'?0:1)-(b.q.st==='new'?0:1)||String(b.q.upd||b.q.at).localeCompare(String(a.q.upd||a.q.at)));
  const fb=(k,l,n)=>`<button type="button" class="${f===k?'on':''}" data-act="inqf" data-v="${k}">${l}${n!=null?` ${n}`:''}</button>`;
  return `<div class="stack">${pageHead('','문의 · 요청',qt(['기관(학교 · 학교밖) 담당자가 보낸 문의 · 요청','각 대학은 소속 대학이 운영하는 기관 것만 봄','「확인 중으로 답변」: 중간 답변, 「답변 완료」: 마무리 답변','일정 · 시간 변경을 운영 확정 전 학급에 보내면 그 학급은 「조정 검토 중」']))}
   ${seg}<div class="panel stack" style="gap:0"><div class="row between" style="align-items:center;margin-bottom:6px"><div class="seg">${fb('new','미답변',cnt.new)}${fb('ing','확인 중',cnt.ing)}${fb('done','답변 완료',cnt.done)}${fb('all','전체',A.length)}</div></div>
    ${L.length?L.map(({sch,q})=>{ const op=U.inqOpenA===q.id, c=S.contacts[sch]||{}, mob=typeof pdMobile==='function'?pdMobile(c):'';
      return `<div style="border-top:1px solid var(--line);padding:11px 0"><button type="button" data-act="inqopen2" data-id="${q.id}" style="all:unset;cursor:pointer;display:flex;gap:10px;align-items:center;width:100%">${q.st==='new'?`<span class="chip ${inqMine(q)?'bad':''}" style="white-space:nowrap">새 요청 · ${esc(inqAgo(q.upd||q.at))}</span>`:inqStChip(q)}<span style="flex:1;min-width:0"><span class="chip bzchip ${bzCls(curBiz())}" style="font-size:11px;padding:0 6px;margin-right:4px">${esc(bizShort(curBiz()))}</span>${(q.orgs||[]).map(o=>`<span class="orgtag og${tOrgIdx(orgByName(o)||o)}" style="margin-right:4px">${esc(orgShort(o)||o)}</span>`).join('')}<b>${esc(shortSch(sch))} · ${esc(inqCat(q.cat))}</b>${q.coord==='done'?' <span class="chip ok" style="font-size:11px;padding:0 6px">강사 협의 완료</span>':q.coord==='not'?' <span class="chip warn" style="font-size:11px;padding:0 6px">강사 협의 전</span>':''}${!S.adminOrg&&(q.orgs||[]).length&&!inqMine(q)?` <span class="small muted">${(q.orgs||[]).map(o=>esc(orgShort(o)||o)).join(' · ')} 답변</span>`:''}<span class="small muted" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc((q.labels&&q.labels[0])||'전체')} · ${esc(((q.msgs||[]).slice(-1)[0]||{}).text||q.text)}</span></span><span class="small muted">${op?'접기':'열기'}</span></button>
       ${op?`<div style="background:var(--sunk);border-radius:12px;padding:12px;margin-top:8px">
         <div class="small muted">${esc(sch)} · ${esc(q.by||'')}${c.mobile||c.phone?` · ${esc(fmtPhone(c.mobile||c.phone))}`:''}${q.want?` · <b class="lv-ok">변경 희망 ${esc(q.want)}</b>`:''}</div>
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
