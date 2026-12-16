/* 사업 짧은 이름(칩): 사업 키로 정함 */
const BZ_SHORT = {anchor:'앵커늘봄',vac:'방학',rural:'소외'};
const bizShort = k => BZ_SHORT[k||'anchor']||String(bizOf(k).name||k).replace(/초등방과후|[()]/g,'').trim();
/* ===== 검토 · 매칭 「배치 현황」 패널: 강사별 / 학교별 =====
   강사별: 이 사업 가배치 · 배치 완료 + 다른 사업 배치 완료를 막대 하나로(사업 색), 평균의 2배 이상은 숫자를 노랗게. 이름을 누르면 학급 목록 · 일정 겹침
   학교별: 한 학급 한 줄(학교 이름은 첫 줄에만). 줄을 누르면 신청자 비교 창. 각 사업 관리자는 자기 사업 학급을 봄 */
function apTeachers(){ const M=ldItems(), R=matchRows().filter(r=>r.status!=='cancel'&&r.status!=='wait');
  const L=S.instructors.map(t=>{ const all=(M.get(t.id)||[]).filter(o=>o.me||(!S.adminOrg&&!o.r.masked)), tent=all.filter(o=>o.me&&o.r.status!=='final'), finMe=all.filter(o=>o.me&&o.r.status==='final'), ext={};
    all.filter(o=>!o.me).forEach(o=>{ const e=ext[o.biz]=ext[o.biz]||{t:0,f:0,name:o.bizName}; if(o.r.status==='final') e.f++; else e.t++; });
    const byOrg={}; all.filter(o=>o.me).forEach(o=>{ const g=orgOfRow(o.r)||'미지정', e=byOrg[g]=byOrg[g]||{t:0,f:0}; if(o.r.status==='final') e.f++; else e.t++; });
    return {t,all,byOrg,tent:tent.length,fin:finMe.length,me:tent.length+finMe.length,ext,n:all.length,hrs:all.reduce((a,o)=>a+(o.role==='주강사'&&o.r.perDay?rowHrs(o.r):0),0),apps:R.filter(r=>(r.apps||[]).some(a=>a.tid===t.id)).length}; });
  const on=L.filter(x=>x.n), avg=on.length?on.reduce((a,x)=>a+x.n,0)/on.length:0;
  L.forEach(x=>{ x.many=x.n>=3&&x.n>=avg*2; });
  return {L,on,avg,by:new Map(L.map(x=>[x.t.id,x]))}; }
function asgPanel(){ const u=S.ui, v=u.apV==='sch'?'sch':'t', R=matchRows().filter(r=>r.status!=='cancel'&&r.status!=='wait'), P=apTeachers();
  const tent=R.filter(r=>r.inst&&r.status!=='final').length, fin=R.filter(r=>r.inst&&r.status==='final').length, none=R.filter(r=>['fixed','recruit'].includes(r.status)&&!r.inst).length, meT=P.L.filter(x=>x.me);
  const sum=`<span class="apsum">가배치 <b>${tent}</b> · 배치 완료 <b>${fin}</b> · 미정 <b class="${none?'lv-crit':''}">${none}</b>학급 · 강사 <b>${meT.length}</b>명 · 1인 평균 <b>${meT.length?(meT.reduce((a,x)=>a+x.me,0)/meT.length).toFixed(1):'-'}</b></span>`;
  return `<details class="instfold asgp" data-uiopen="apShow" ${u.apShow?'open':''}><summary><b>배치 현황</b> ${sum} <span class="instfold-t small"></span></summary>
   <div class="asgp-b"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="seg"><button class="${v==='t'?'on':''}" data-act="apv" data-v="t">강사별</button><button class="${v==='sch'?'on':''}" data-act="apv" data-v="sch">학교별</button></span>
    <input id="ap-q" class="fq" style="max-width:220px" placeholder="${v==='t'?'강사 이름 찾기':'학교 · 학급 · 강사 찾기'}" value="${esc(u.apS||'')}" aria-label="찾기">${S.adminOrg?'':'<span class="small muted" style="margin-left:auto">다른 사업 가배치 · 배치 완료 포함 · 최대 2분 늦게 반영</span>'}</div>
   ${v==='sch'?apSchool(R,P):apTeacher(P)}</div></details>`; }
/* 강사별 표: 한 강사 한 줄 · 사업 색 칩 · 작은 칸(학급 하나) · 머리글 정렬/필터 */
const AP_TCOLS = () => [{k:'kind',l:'구분',v:x=>tKind(x.t)},{k:'car',l:'차량',v:x=>carTxt(x.t)||'모름'}];
function apTeacher(P){ const u=S.ui, cb=curBiz(), q=String(u.apS||'').replace(/\s/g,''), f=u.apQ||'on';
  const H=new Map(); P.L.forEach(x=>{ const h=ldHits(x.t.id); if(h.length) H.set(x.t.id,h); });
  P.L.forEach(x=>{ x.cl=ldClash(x.all).size+(H.get(x.t.id)||[]).length; x.extN=Object.values(x.ext).reduce((a,e)=>a+e.t+e.f,0); });
  const QK={on:x=>x.n>0,many:x=>x.many,cl:x=>x.cl>0,zero:x=>!x.n&&x.apps>0}, cnt=k=>P.L.filter(QK[k]).length;
  const base=P.L.filter(QK[f]||QK.on).filter(x=>!q||x.t.name.replace(/\s/g,'').includes(q)), C=AP_TCOLS();
  CF_REG.apt={rows:base,cols:C,sort:(k,d)=>{ u.apSort={k,d}; }}; const L=cfApply('apt',base,C);
  const so=u.apSort||{k:'name',d:'asc'}, sg=so.d==='asc'?1:-1, val={name:x=>x.t.name,kind:x=>tKindTxt(x.t),car:x=>carTxt(x.t),me:x=>x.me*100+x.fin,ext:x=>x.extN,n:x=>x.n,hrs:x=>x.hrs,cl:x=>x.cl,apps:x=>x.apps}[so.k]||(x=>x.n);
  L.sort((a,b)=>{ const A=val(a), B=val(b); return (typeof A==='string'?A.localeCompare(B,'ko'):A-B)*sg||a.t.name.localeCompare(b.t.name,'ko'); });
  const th=(k,l,cf)=>`<th class="${cf&&cfOn('apt',k)?'cfth-on':''}"><button class="thsort ${so.k===k?'on':''}" data-act="apsort" data-v="${k}">${l} <span class="thsort-i">${(so.k===k)?ico((so.d==='asc')?'up':'dn'):ico('sort')}</span></button>${cf?cfBtn('apt',C.find(c=>c.k===k)):''}</th>`;
  const AN=cb==='anchor', orgL=x=>Object.entries(x.byOrg).sort((a,b)=>tOrgIdx(a[0])-tOrgIdx(b[0]));
  const dots=x=>{ const D=[]; if(AN) orgL(x).forEach(([g,e])=>{ for(let i=0;i<e.t;i++) D.push(`<i class="ap-otent og${tOrgIdx(g)}"></i>`); for(let i=0;i<e.f;i++) D.push(`<i class="ap-ofin og${tOrgIdx(g)}"></i>`); }); else { for(let i=0;i<x.tent;i++) D.push(`<i class="ap-tent ${bzCls(cb)}"></i>`); for(let i=0;i<x.fin;i++) D.push(`<i class="ap-fin ${bzCls(cb)}"></i>`); } Object.entries(x.ext).sort((a,b)=>bzIdx(a[0])-bzIdx(b[0])).forEach(([b,e])=>{ for(let i=0;i<e.t;i++) D.push(`<i class="ap-tent ${bzCls(b)}"></i>`); for(let i=0;i<e.f;i++) D.push(`<i class="ap-fin ${bzCls(b)}"></i>`); }); return D.length?`<span class="apdots">${D.slice(0,10).join('')}${D.length>10?'<em>…</em>':''}</span>`:''; };
  const chips=[['on','배치 강사'],['many','많이 맡음'],['cl','일정 겹침'],['zero','신청했지만 배치 없음']].map(([k,l])=>`<button class="fchip ${f===k?'on':''}" data-act="apq" data-v="${k}">${l} <em>${cnt(k)}</em></button>`).join('');
  const row=x=>{ const op=u.apOpen===x.t.id;
    return `<tr class="click ${op?'on':''}" data-act="apopen" data-t="${x.t.id}" data-tr="${x.t.id}"><td class="nowrap"><b>${esc(x.t.name)}</b> <span class="small muted">${ico('chev',(op)?'up':'')}</span></td><td class="nowrap small muted">${esc(tKindTxt(x.t)||'-')}</td><td class="nowrap small">${x.t.car==='yes'?'가능':x.t.car==='no'?'<span class="muted">없음</span>':'<span class="muted">-</span>'}</td>
     <td class="nowrap">${!x.me?'<span class="muted">-</span>':AN?orgL(x).map(([g,e])=>`<span class="orgtag og${tOrgIdx(g)} ${e.f?'':'soft'}" title="${esc(g)} · 가배치 ${e.t} · 배치 완료 ${e.f}">${esc(orgShort(g))} ${e.t?`가${e.t} `:''}${e.f?`확${e.f}`:''}</span>`).join(' '):`<span class="chip bzchip ${bzCls(cb)}">${esc(bizShort(cb))} ${x.tent?`가${x.tent} `:''}${x.fin?`확${x.fin}`:''}</span>`}</td>
     ${S.adminOrg?'':`<td>${Object.entries(x.ext).sort((a,b)=>bzIdx(a[0])-bzIdx(b[0])).map(([b,e])=>`<span class="chip bzchip ${bzCls(b)} ${e.f?'':'soft'}" title="가배치 ${e.t} · 배치 완료 ${e.f}">${esc(bizShort(b))} ${e.t?`가${e.t} `:''}${e.f?`확${e.f}`:''}</span>`).join(' ')||'<span class="muted">-</span>'}</td>`}
     <td class="nowrap"><span class="apt-c ${x.many?'many':''}" title="${x.many?'평균의 2배 이상':''}">${x.n}</span>${dots(x)}</td><td class="num mono small">${x.hrs||'<span class="muted">-</span>'}</td><td class="num">${x.cl?`<span class="lv-crit">${x.cl}</span>`:''}</td><td class="num small">${x.apps||'<span class="muted">0</span>'}</td></tr>
     ${op?`<tr class="cmprow"><td colspan="9" style="padding:4px 8px 10px;background:var(--sunk)">${apDet(x,H.get(x.t.id)||[])}</td></tr>`:''}`; };
  return `${ldHitBar(H)}<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">${chips}${fActive(base.length,L.length,cfItems('apt',C),'apclr','명')}</div>
   <div class="tw" style="max-height:520px;overflow:auto"><table class="noenh aptbl"><thead><tr>${th('name','강사')}${th('kind','구분 · 경력',1)}${th('car','차량',1)}${th('me',cb==='anchor'?'앵커늘봄 대학별 가 · 확':'이 사업 가 · 확')}${S.adminOrg?'':th('ext','다른 사업 가 · 확')}${th('n','전체 학급')}${th('hrs','주강사 차시')}${th('cl','겹침')}${th('apps','신청')}</tr></thead>
   <tbody>${L.map(row).join('')||`<tr><td colspan="9" class="small muted">${q?'찾는 강사가 없습니다.':'해당하는 강사가 없습니다.'}</td></tr>`}</tbody></table></div>
   <div class="small muted">작은 칸 = 학급 하나(연한 색 가배치 · 진한 색 배치 완료${cb==='anchor'?' · 앵커늘봄은 대학 색':''}${S.adminOrg?'':' · 다른 사업은 사업 색'}) · 노란 숫자 = 평균(${P.avg.toFixed(1)}학급)의 2배 이상 · 이름을 누르면 학급 목록</div>`; }
/* 강사 한 명: 배치 학급(배치 겹침) + 신청 중인 학급(신청 겹침) */
function apDet(x,hits){ const cb=curBiz(), cl=ldClash(x.all), seen=new Set(x.all.map(o=>o.r.id+'|'+(o.role==='보조강사'?1:0)));
  const extra=ldAppOf(x.t.id).filter(c=>!seen.has(c.r.id+'|'+(c.asst?1:0)));
  const hitTxt=L=>L.map(h=>`<div><span class="lv-crit small">겹침</span> ${h.x.biz!==cb?`<span class="chip bzchip ${bzCls(h.x.biz)}">${esc(h.x.r.masked?'다른 일정':bizShort(h.x.biz))}</span> `:''}<span class="small">${ldNm(h.x.r)} · ${h.n}일</span></div>`).join('');
  const tr=(o,i,app)=>{ const r=o.r, H2=app?hits.filter(h=>h.c.r===r&&h.c.asst===o.asst):(o.me?hits.filter(h=>h.c.r===r&&h.c.asst===(o.role==='보조강사')):[]), c=i!=null&&cl.get(i);
    return `<tr class="${app?'ldap':''}"><td class="nowrap"><span class="chip bzchip ${bzCls(app?cb:o.biz)}">${esc(bizShort(app?cb:o.biz))}</span></td><td>${ldNm(r)}</td><td class="small">${esc(r.masked?'':(app||o.me)?((prog(r.prog)||{}).name||''):(r.prog||o.prog||''))}</td><td class="nowrap small">${o.role}</td><td class="nowrap">${daysTxt(r.days||[])} <span class="mono">${r.ts!=null?hm(r.ts)+'~'+hm(r.te):''}</span></td><td class="nowrap mono small">${md(r.start)}~${md(r.end)}</td>
      <td>${app?(H2.length?'':'<span class="small muted">신청 중</span>'):r.status==='final'?'<span class="small lv-ok">배치 완료</span>':'<span class="small lv-warn">가배치</span>'}${c?c.map(j=>`<div><span class="lv-crit small">시간 겹침</span> <span class="small">${ldNm(x.all[j].r)}</span></div>`).join(''):''}${hitTxt(H2)}</td></tr>`; };
  return `<div class="apdet"><table class="noenh"><thead><tr><th>사업</th><th>학교 · 학급</th><th>프로그램</th><th>역할</th><th>요일 · 시간</th><th>기간</th><th>상태</th></tr></thead><tbody>${x.all.map((o,i)=>tr(o,i,false)).join('')}${extra.map(c=>tr({r:c.r,role:c.role,asst:c.asst},null,true)).join('')}</tbody></table>${extra.length?'<div class="small muted">왼쪽 점선 = 신청 중인 학급</div>':''}</div>`; }
const AP_SCOLS = () => [{k:'school',l:scopeOut()?'기관':'학교',v:r=>shortSch(r.school)},{k:'prog',l:'프로그램',v:r=>(prog(r.prog)||{}).name},{k:'time',l:'요일 · 시간',v:cfTime},{k:'inst',l:'주강사',v:r=>r.inst?instName(r.inst):'미정'},{k:'asst',l:'보조',v:r=>r.asst?instName(r.asst):'없음'}];
function apSchool(R,P){ const u=S.ui, f=u.apSf||'', st=r=>r.inst?(r.status==='final'?'fin':'tent'):(['fixed','recruit'].includes(r.status)?'none':'pre'), q=String(u.apS||'').replace(/\s/g,'');
  const cnt=k=>R.filter(r=>!k||st(r)===k).length, C=AP_SCOLS();
  const base=R.filter(r=>(!f||st(r)===f)&&(!q||[r.school,clsName(r),(prog(r.prog)||{}).name,instName(r.inst),instName(r.asst)].join('').replace(/\s/g,'').includes(q)));
  CF_REG.aps={rows:base,cols:C,sort:(k,d)=>{ u.apsSort={k,d}; }}; const L=cfApply('aps',base,C);
  const so=u.apsSort||{k:'school',d:'asc'}, sg=so.d==='desc'?-1:1, V={school:r=>r.school,cls:r=>clsName(r),prog:r=>(prog(r.prog)||{}).name||'',time:r=>(r.days&&r.days.length?DOW_ORDER.indexOf(r.days[0]):9)*2000+(r.ts??0),cnt:r=>+stuNow(r)||0,inst:r=>instName(r.inst)||'힣',asst:r=>instName(r.asst)||'힣',apps:r=>(r.apps||[]).length}[so.k]||(r=>r.school);
  L.sort((a,b)=>{ const A=V(a), B=V(b); return (typeof A==='string'?A.localeCompare(B,'ko',{numeric:true}):A-B)*sg||a.school.localeCompare(b.school,'ko')||clsName(a).localeCompare(clsName(b),'ko',{numeric:true}); });
  const grp=so.k==='school', miss=new Map(); R.forEach(r=>{ if(st(r)==='none') miss.set(r.school,(miss.get(r.school)||0)+1); });
  const th=(k,l,num)=>{ const c=C.find(x=>x.k===k); return `<th class="${num?'num ':''}${c&&cfOn('aps',k)?'cfth-on':''}"><button class="thsort ${so.k===k?'on':''}" data-act="apssort" data-v="${k}">${l} <span class="thsort-i">${(so.k===k)?ico((so.d==='desc')?'dn':'up'):ico('sort')}</span></button>${c?cfBtn('aps',c):''}</th>`; };
  const who=r=>{ if(!r.inst) return st(r)==='none'?'<span class="appt none">미정</span>':'<span class="small muted">배치 전</span>'; const x=P.by.get(r.inst); return `<span class="appt ${r.status==='final'?'fin':'tent'}">${r.status==='final'?'확':'가'}</span> ${esc(instName(r.inst))}${x?` <span class="apt-c sm ${x.many?'many':''}" title="전체 ${x.n}학급(다른 사업 포함)">${x.n}</span>`:''}`; };
  const chips=[['','전체'],['tent','가배치'],['fin','배치 완료'],['none','강사 미정']].map(([k,l])=>`<button class="fchip ${f===k?'on':''}" data-act="apsf" data-v="${k}">${l} <em>${cnt(k)}</em></button>`).join('');
  let prev='';
  return `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">${chips}${fActive(base.length,L.length,cfItems('aps',C),'apsclr','학급')}<span class="small muted" style="margin-left:auto">${scopeOut()?'기관':'학교'} ${new Set(R.map(r=>r.school)).size}곳 · 미정 있는 곳 ${miss.size}</span></div>
   <div class="tw" style="max-height:520px;overflow:auto"><table class="noenh apsch"><thead><tr>${th('school',scopeOut()?'기관':'학교')}${th('cls','학급')}${th('prog','프로그램')}${th('time','요일 · 시간')}${th('cnt','인원',1)}${th('inst','주강사')}${th('asst','보조')}${th('apps','신청',1)}</tr></thead><tbody>
   ${L.map(r=>{ const first=!grp||r.school!==prev; prev=r.school; const op=u.apCmp===r.id;
     return `<tr class="click ${grp&&first?'apfirst':''} ${op?'on':''}" data-act="apcmp" data-id="${r.id}"><td class="nowrap">${first?`${curBiz()==='anchor'?`<span class="orgtag og${tOrgIdx(orgOfRow(r))}" title="운영 대학">${esc(orgShort(orgOfRow(r)))}</span> `:''}<b>${esc(shortSch(r.school))}</b>${grp&&miss.get(r.school)?` <span class="appt none">미정 ${miss.get(r.school)}</span>`:''}`:''}</td><td class="nowrap">${esc(clsName(r))}</td><td>${esc((prog(r.prog)||{}).name||'')}</td><td class="nowrap mono small">${daysTxt(r.days||[])} ${r.ts!=null?hm(r.ts):''}</td><td class="num">${stuNow(r)||'-'}</td><td class="nowrap">${who(r)}</td><td class="nowrap small">${r.asst?`${r.asstPend?'<span class="appt tent">가</span> ':''}${esc(instName(r.asst))}`:'<span class="muted">-</span>'}</td><td class="num">${(r.apps||[]).length||'<span class="muted">0</span>'}</td></tr>${op?`<tr class="cmprow"><td colspan="8" style="padding:6px 8px 12px;background:var(--sunk)">${tCompareHtml2(r,(()=>{ const ids=r.apps.map(a=>a.tid); if(r.inst&&!ids.includes(r.inst)) ids.push(r.inst); return ids; })(),'main',{close:'apcmp0'})||'<div class="small muted">신청한 강사가 없습니다.</div>'}</td></tr>`:''}`; }).join('')||'<tr><td colspan="8" class="muted small">조건에 맞는 학급이 없습니다.</td></tr>'}
   </tbody></table></div>`; }
function apAct(a,el){ const u=S.ui;
  switch(a){
    case 'apv': u.apV=el.dataset.v; u.apS=''; return true;
    case 'apq': u.apQ=el.dataset.v; u.apSort=null; return true;
    case 'apsort': { const k=el.dataset.v, o=u.apSort||{k:'name',d:'asc'}; u.apSort={k,d:o.k===k?(o.d==='asc'?'desc':'asc'):(['name','kind','car'].includes(k)?'asc':'desc')}; return true; }
    case 'apssort': { const k=el.dataset.v, o=u.apsSort||{k:'school',d:'asc'}; u.apsSort={k,d:o.k===k?(o.d==='asc'?'desc':'asc'):'asc'}; return true; }
    case 'apclr': (S.ui.cf||{}).apt={}; u.apS=''; return true;
    case 'apsclr': (S.ui.cf||{}).aps={}; u.apS=''; return true;
    case 'apopen': u.apOpen=u.apOpen===el.dataset.t?'':el.dataset.t; return true;
    case 'apsf': u.apSf=el.dataset.v; return true;
    case 'apcmp': u.apCmp=u.apCmp===el.dataset.id?'':el.dataset.id; return true;
    case 'apcmp0': u.apCmp=''; return true;
    case 'ldgo': { const t=el.dataset.t; u.apV='t'; u.apOpen=t; u.apShow=true; u.apQ='on'; u.apS=''; (S.ui.cf||{}).apt={}; setTimeout(()=>{ const e=document.querySelector(`.asgp [data-tr="${t}"]`); if(e) e.scrollIntoView({block:'center',behavior:'smooth'}); },60); return true; }
  }
  return null; }
