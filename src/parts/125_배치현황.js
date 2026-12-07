/* ===== 검토 · 매칭 「배치 현황」 패널: 강사별 / 학교별 =====
   강사별: 이 사업 가배치 · 배치 완료 + 다른 사업 배치 완료를 막대 하나로(사업 색), 평균의 2배 이상은 숫자를 노랗게. 이름을 누르면 학급 목록 · 일정 겹침
   학교별: 한 학급 한 줄(학교 이름은 첫 줄에만). 줄을 누르면 신청자 비교 창. 각 사업 관리자는 자기 사업 학급을 봄 */
function apTeachers(){ const M=ldItems(), R=matchRows().filter(r=>r.status!=='cancel'&&r.status!=='wait');
  const L=S.instructors.map(t=>{ const all=(M.get(t.id)||[]).filter(o=>o.me||o.r.status==='final'), tent=all.filter(o=>o.me&&o.r.status!=='final'), finMe=all.filter(o=>o.me&&o.r.status==='final'), ext={};
    all.filter(o=>!o.me).forEach(o=>{ ext[o.biz]=(ext[o.biz]||0)+1; });
    return {t,all,tent:tent.length,fin:finMe.length,me:tent.length+finMe.length,ext,n:all.length,hrs:all.reduce((a,o)=>a+(o.role==='주강사'&&o.r.perDay?rowHrs(o.r):0),0),apps:R.filter(r=>(r.apps||[]).some(a=>a.tid===t.id)).length}; });
  const on=L.filter(x=>x.n), avg=on.length?on.reduce((a,x)=>a+x.n,0)/on.length:0;
  L.forEach(x=>{ x.many=x.n>=3&&x.n>=avg*2; });
  return {L,on,avg,by:new Map(L.map(x=>[x.t.id,x]))}; }
function asgPanel(){ const u=S.ui, v=u.apV==='sch'?'sch':'t', R=matchRows().filter(r=>r.status!=='cancel'&&r.status!=='wait'), P=apTeachers();
  const tent=R.filter(r=>r.inst&&r.status!=='final').length, fin=R.filter(r=>r.inst&&r.status==='final').length, none=R.filter(r=>['fixed','recruit'].includes(r.status)&&!r.inst).length, meT=P.L.filter(x=>x.me);
  const kp=[['가배치',tent+'학급'],['배치 완료',fin+'학급'],['배치 강사',meT.length+'명'],['1인 평균',meT.length?(meT.reduce((a,x)=>a+x.me,0)/meT.length).toFixed(1)+'학급':'-'],['강사 미정',none+'학급',none?'crit':'']];
  return `<details class="instfold asgp" data-uiopen="apShow" ${u.apShow===false?'':'open'}><summary><b>배치 현황</b> <span class="small muted">${tent+fin}학급 배치 · 미정 ${none}</span> <span class="instfold-t small"></span></summary>
   <div class="asgp-b"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="seg"><button class="${v==='t'?'on':''}" data-act="apv" data-v="t">강사별</button><button class="${v==='sch'?'on':''}" data-act="apv" data-v="sch">학교별</button></span><span class="small muted" style="margin-left:auto">다른 사업은 배치 완료만 · 최대 2분 늦게 반영</span></div>
   <div class="apkp">${kp.map(([l,n,c])=>`<div><span>${l}</span><b class="${c==='crit'?'lv-crit':''}">${n}</b></div>`).join('')}</div>
   ${v==='sch'?apSchool(R,P):apTeacher(P)}</div></details>`; }
function apTeacher(P){ const u=S.ui, cb=curBiz(), on=P.on.slice().sort((a,b)=>b.n-a.n||b.me-a.me||a.t.name.localeCompare(b.t.name,'ko')), zero=P.L.filter(x=>!x.n&&x.apps).sort((a,b)=>b.apps-a.apps||a.t.name.localeCompare(b.t.name,'ko')), mx=Math.max(1,...on.map(x=>x.n));
  const H=new Map(); P.L.forEach(x=>{ const h=ldHits(x.t.id); if(h.length) H.set(x.t.id,h); });
  const bizs=[...new Set(on.flatMap(x=>Object.keys(x.ext)))].sort((a,b)=>bzIdx(a)-bzIdx(b));
  const seg=(n,cls,tip)=>n?`<i class="${cls}" style="width:${n/mx*100}%" title="${esc(tip)} ${n}학급"></i>`:'';
  const row=x=>{ const cl=ldClash(x.all).size, hit=(H.get(x.t.id)||[]).length, op=u.apOpen===x.t.id;
    return `<div class="apt-r ${op?'on':''}" data-act="apopen" data-t="${x.t.id}" data-tr="${x.t.id}"><span class="apt-n"><b>${esc(x.t.name)}</b>${tKindTxt(x.t)?` ${tKindChip(x.t)}`:''}</span>
     <div class="apbar">${seg(x.tent,`ap-tent ${bzCls(cb)}`,'이 사업 가배치')}${seg(x.fin,`ap-fin ${bzCls(cb)}`,'이 사업 배치 완료')}${Object.entries(x.ext).map(([b,n])=>seg(n,`ap-fin ${bzCls(b)}`,(bizOf(b).name||b)+' 배치 완료')).join('')}</div>
     <span class="apt-c ${x.many?'many':''}" title="${x.many?'평균의 2배 이상':''}">${x.n}학급</span><span class="mono small muted">${x.hrs?x.hrs+'차시':''}</span><span>${cl||hit?`<span class="lv-crit small">겹침 ${cl+hit}</span>`:''}</span></div>${op?apDet(x,H.get(x.t.id)||[]):''}`; };
  return `${ldHitBar(H)}
   <div class="apt">${on.length?on.map(row).join(''):'<div class="small muted">배치된 강사가 없습니다.</div>'}</div>
   <div class="aplg small muted"><span><i class="ap-tent ${bzCls(cb)}"></i>${esc(bizName())} 가배치</span><span><i class="ap-fin ${bzCls(cb)}"></i>${esc(bizName())} 배치 완료</span>${bizs.map(b=>`<span><i class="ap-fin ${bzCls(b)}"></i>${esc(bizOf(b).name||b)} 배치 완료</span>`).join('')}<span>노란 숫자 = 평균(${P.avg.toFixed(1)}학급)의 2배 이상</span></div>
   ${zero.length?`<div class="apzero"><b class="small">신청했지만 배치 없음 ${zero.length}명</b><div class="row small" style="gap:4px 10px;flex-wrap:wrap;margin-top:4px">${zero.map(x=>`<span>${esc(x.t.name)} <span class="muted">신청 ${x.apps}</span></span>`).join('')}</div></div>`:''}`; }
/* 강사 한 명: 배치 학급(배치 겹침) + 신청 중인 학급(신청 겹침) */
function apDet(x,hits){ const cb=curBiz(), cl=ldClash(x.all), seen=new Set(x.all.map(o=>o.r.id+'|'+(o.role==='보조강사'?1:0)));
  const extra=ldAppOf(x.t.id).filter(c=>!seen.has(c.r.id+'|'+(c.asst?1:0)));
  const hitTxt=L=>L.map(h=>`<div><span class="lv-crit small">겹침</span> ${h.x.biz!==cb?`<span class="chip bzchip ${bzCls(h.x.biz)}">${esc(h.x.bizName)}</span> `:''}<span class="small">${ldNm(h.x.r)} · ${h.n}일</span></div>`).join('');
  const tr=(o,i,app)=>{ const r=o.r, H2=app?hits.filter(h=>h.c.r===r&&h.c.asst===o.asst):(o.me?hits.filter(h=>h.c.r===r&&h.c.asst===(o.role==='보조강사')):[]), c=i!=null&&cl.get(i);
    return `<tr class="${app?'ldap':''}"><td class="nowrap"><span class="chip bzchip ${bzCls(app?cb:o.biz)}">${esc(app?bizName():o.bizName)}</span></td><td>${ldNm(r)}</td><td class="nowrap small">${app?o.role:o.role}</td><td class="nowrap">${daysTxt(r.days||[])} <span class="mono">${r.ts!=null?hm(r.ts)+'~'+hm(r.te):''}</span></td><td class="nowrap mono small">${md(r.start)}~${md(r.end)}</td>
      <td>${app?(H2.length?'':'<span class="small muted">신청 중</span>'):r.status==='final'?'<span class="small lv-ok">배치 완료</span>':'<span class="small lv-warn">가배치</span>'}${c?c.map(j=>`<div><span class="lv-crit small">시간 겹침</span> <span class="small">${ldNm(x.all[j].r)}</span></div>`).join(''):''}${hitTxt(H2)}</td></tr>`; };
  return `<div class="apdet"><table class="noenh"><thead><tr><th>사업</th><th>학교 · 학급</th><th>역할</th><th>요일 · 시간</th><th>기간</th><th>상태</th></tr></thead><tbody>${x.all.map((o,i)=>tr(o,i,false)).join('')}${extra.map(c=>tr({r:c.r,role:c.role,asst:c.asst},null,true)).join('')}</tbody></table>${extra.length?'<div class="small muted">왼쪽 점선 = 신청 중인 학급</div>':''}</div>`; }
function apSchool(R,P){ const u=S.ui, f=u.apSf||'', st=r=>r.inst?(r.status==='final'?'fin':'tent'):(['fixed','recruit'].includes(r.status)?'none':'pre');
  const cnt=k=>R.filter(r=>!k||st(r)===k).length, L=R.filter(r=>!f||st(r)===f).sort((a,b)=>a.school.localeCompare(b.school,'ko')||clsName(a).localeCompare(clsName(b),'ko',{numeric:true})||(a.ts??0)-(b.ts??0));
  const miss=new Map(); R.forEach(r=>{ if(st(r)==='none') miss.set(r.school,(miss.get(r.school)||0)+1); });
  const who=r=>{ if(!r.inst) return st(r)==='none'?'<span class="appt none">미정</span>':'<span class="small muted">배치 전</span>'; const x=P.by.get(r.inst); return `<span class="appt ${r.status==='final'?'fin':'tent'}">${r.status==='final'?'확':'가'}</span> ${esc(instName(r.inst))}${x?` <span class="apt-c sm ${x.many?'many':''}" title="전체 ${x.n}학급(다른 사업 포함)">${x.n}</span>`:''}`; };
  const chips=[['','전체'],['tent','가배치'],['fin','배치 완료'],['none','강사 미정']].map(([k,l])=>`<button class="fchip ${f===k?'on':''}" data-act="apsf" data-v="${k}">${l} <em>${cnt(k)}</em></button>`).join('');
  let prev='';
  return `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">${chips}<span class="small muted" style="margin-left:auto">${scopeOut()?'기관':'학교'} ${new Set(R.map(r=>r.school)).size}곳 · 미정 있는 곳 ${miss.size}</span></div>
   <div class="tw" style="max-height:520px;overflow:auto"><table class="noenh apsch"><thead><tr><th>${scopeOut()?'기관':'학교'}</th><th>학급</th><th>프로그램</th><th>요일 · 시간</th><th class="num">인원</th><th>주강사</th><th>보조</th><th class="num">신청</th></tr></thead><tbody>
   ${L.map(r=>{ const first=r.school!==prev; prev=r.school; const op=u.apCmp===r.id;
     return `<tr class="click ${first?'apfirst':''} ${op?'on':''}" data-act="apcmp" data-id="${r.id}"><td class="nowrap">${first?`<b>${esc(shortSch(r.school))}</b>${miss.get(r.school)?` <span class="appt none">미정 ${miss.get(r.school)}</span>`:''}`:''}</td><td class="nowrap">${esc(clsName(r))}</td><td>${esc((prog(r.prog)||{}).name||'')}</td><td class="nowrap mono small">${daysTxt(r.days||[])} ${r.ts!=null?hm(r.ts):''}</td><td class="num">${stuNow(r)||'-'}</td><td class="nowrap">${who(r)}</td><td class="nowrap small">${r.asst?`${r.asstPend?'<span class="appt tent">가</span> ':''}${esc(instName(r.asst))}`:'<span class="muted">-</span>'}</td><td class="num">${(r.apps||[]).length||'<span class="muted">0</span>'}</td></tr>${op?`<tr class="cmprow"><td colspan="8" style="padding:6px 8px 12px;background:var(--sunk)">${tCompareHtml2(r,(()=>{ const ids=r.apps.map(a=>a.tid); if(r.inst&&!ids.includes(r.inst)) ids.push(r.inst); return ids; })(),'main',{close:'apcmp0'})||'<div class="small muted">신청한 강사가 없습니다.</div>'}</td></tr>`:''}`; }).join('')||'<tr><td colspan="8" class="muted small">조건에 맞는 학급이 없습니다.</td></tr>'}
   </tbody></table></div>`; }
function apAct(a,el){ const u=S.ui;
  switch(a){
    case 'apv': u.apV=el.dataset.v; return true;
    case 'apopen': u.apOpen=u.apOpen===el.dataset.t?'':el.dataset.t; return true;
    case 'apsf': u.apSf=el.dataset.v; return true;
    case 'apcmp': u.apCmp=u.apCmp===el.dataset.id?'':el.dataset.id; return true;
    case 'apcmp0': u.apCmp=''; return true;
    case 'ldgo': { const t=el.dataset.t; u.apV='t'; u.apOpen=t; u.apShow=true; setTimeout(()=>{ const e=document.querySelector(`.asgp [data-tr="${t}"]`); if(e) e.scrollIntoView({block:'center',behavior:'smooth'}); },60); return true; }
  }
  return null; }
