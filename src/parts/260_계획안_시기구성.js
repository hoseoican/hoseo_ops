/* ===== 계획안 2 · 3단계: 시기 구성과 학급별 한글 계획안 (지금 운영 시기 · 학교 / 학교밖 따로 · 운영안별)
   S.planCfg['프로그램키|운영 대학'] = {in: 구성, out: 구성}
   구성 = {on 공통과정, type topic(주제 탐구형) | arts(예체능 활동형), mod 모듈, grade 0 저 · 1 고, n 회수(주제 탐구형), acts(예체능 활동 번호),
     grp {학급 차시 수: [진행할 원본 회차 번호]} (없으면 앞에서부터), titles {칸: 제목}, cls {학급 id: {off 공통과정 제외, why, pick 따로 구성}}}
   차시표 1행 = 1회 = 2차시. 학급은 확정 차시 수(rowHrs)로 자동 묶음. 계획안에는 고른 회차를 1~2차시부터 다시 매겨 넣음 */
const PC_MODS=['교과교육','기후환경','창의과학','인문사회','학교적응'];
const PC_ACK={'호서대학교':'025','단국대학교':'008','상명대학교':'011','연암대학교':'017','유원대학교':'018'};
const pcKey = (p,o) => p.key+'|'+o;
const pcRows = (p,o,sc) => S.rows.filter(r=>r.prog===p.key&&r.status!=='cancel'&&orgOfRow(r)===o&&(sc==='out')===isOut(r));
const pcHrs = r => (typeof rowHrs==='function'?rowHrs(r):0)||+r.total||0;
const pcTimes = r => { const h=pcHrs(r); return h?Math.ceil(h/2):0; };
const pcLab = i => `${i*2+1}~${i*2+2}`;
const pcFmt = a => a.slice().sort((x,y)=>x-y).map(pcLab).join(', ');
const pcDef = () => ({on:false,type:'arts',mod:0,grade:1,n:2,acts:[0,1],grp:{},titles:{},cls:{}});
function pcSaved(p,o,sc){ return ((S.planCfg||{})[pcKey(p,o)]||{})[sc]||null; }
function pcDraft(p,o,sc){ const U=S.ui, k=pcKey(p,o)+'|'+sc; U.pcDrafts=U.pcDrafts||{};
  if(!U.pcDrafts[k]){ const s0=pcSaved(p,o,sc); U.pcDrafts[k]={...pcDef(),...(s0?JSON.parse(JSON.stringify(s0)):{})}; ['grp','titles','cls'].forEach(x=>{ U.pcDrafts[k][x]=U.pcDrafts[k][x]||{}; }); delete U.pcDrafts[k].pick; delete U.pcDrafts[k].base; }
  return U.pcDrafts[k]; }
const pcClean = c => { const x={...pcDef(),...JSON.parse(JSON.stringify(c||{}))}; delete x.at; delete x.by; delete x.pick; delete x.base; return JSON.stringify(x); };
const pcDirty = (p,o,sc,d) => pcClean(d)!==pcClean(pcSaved(p,o,sc));
function pcCourse(){ const E=window.PlanEngine; return E&&E.courses?E.courses:null; }
const pcCt = (it,kind) => { const t=String((it&&it.topic)||''); if(kind==='topic') return t.replace(/^\S+\s*[①-⑳]\s*/,'').split('\n')[0].trim(); const m=t.match(/\(([^()]+)\)\s*$/); return (m?m[1]:t.split('\n')[0]).trim(); };
function pcCommonItems(c){ const C=pcCourse(); if(!C||!c.on) return [];
  if(c.type==='topic'){ const md=((C.find(x=>x.id==='common')||{}).mods||[])[c.mod]||{items:[]}; return md.items.slice(0,c.n||2).map((it,i)=>({key:`c:t${c.mod}:${i}`,kind:'c',it,def:pcCt(it,'topic')})); }
  const md=((C.find(x=>x.id==='arts')||{}).mods||[])[c.grade]||{items:[]}; return (c.acts||[]).filter(i=>md.items[i]).map(i=>({key:`c:a${c.grade}:${i}`,kind:'c',it:md.items[i],def:pcCt(md.items[i],'arts')})); }
/* 차시 수 h 묶음의 프로그램 회차 (지정 없으면 앞에서부터) */
function pcGrpPick(c,h,nL){ const need=Math.max(0,Math.ceil(h/2)-pcCommonItems(c).length), g=(c.grp||{})[h];
  return Array.isArray(g)?g.filter(i=>i<nL).slice().sort((a,b)=>a-b):[...Array(Math.min(need,nL))].map((_,i)=>i); }
/* 학급 r(또는 {h}) 의 회차 목록 */
function pcSlots(c,rec,r){ const L=(rec&&rec.lessons)||[], h=r.id?pcHrs(r):r.h, cx=r.id?(c.cls||{})[r.id]||{}:{}, off=!!cx.off;
  const com=off?[]:pcCommonItems(c);
  let pick=(cx.pick||pcGrpPick(c,h,L.length)).filter(i=>L[i]).slice().sort((a,b)=>a-b);
  if(off&&!cx.pick){ const want=Math.ceil(h/2); let i=0; while(pick.length<want&&i<L.length){ if(!pick.includes(i)) pick.push(i); i++; } pick.sort((a,b)=>a-b); }
  return com.concat(pick.map(i=>({key:'p:'+i,kind:'p',i,it:L[i],def:String(L[i].topic||'').split('\n')[0].trim()}))).map(x=>({...x,title:(c.titles||{})[x.key]||x.def})); }
const pcFit = (n,want) => !want?'<span class="muted">차시 미정</span>':n===want?'<span class="lv-ok">맞음</span>':n<want?`<span class="lv-warn">${(want-n)*2}차시 부족</span>`:`<span class="lv-crit">${(n-want)*2}차시 넘침</span>`;
const pcOk = (c,rec,r) => { const w=pcTimes(r); return !!w&&pcSlots(c,rec,r).length===w; };
/* 입력 「1~2, 5~6, 9」 → 회차 번호 */
function pcHrsParse(t,nL){ const out=[]; (String(t||'').match(/\d+\s*[~\-]\s*\d+|\d+/g)||[]).forEach(s=>{ const m=s.split(/[~\-]/).map(x=>+x.trim()), a=m[0], b=m[1]||m[0]; for(let k=a;k<=b;k++){ const i=Math.floor((k-1)/2); if(i>=0&&i<nL&&!out.includes(i)) out.push(i); } }); return out.sort((a,b)=>a-b); }
/* ---- 학급별 한글 계획안 ---- */
function pcContact(o){ const c=ORG_CONTACTS[o]||{}, b=bizOf(curBiz());
  if(/호서/.test(o)) return `호서대학교${b.center?' '+b.center:''} ${curBiz()!=='anchor'?((S.ops||{}).phone||''):(c.phone||'')}`.trim();
  return `${orgFullName(o)} ${c.phone||''}`.trim(); }
function pcD(p,o,r,rec,c){ const m=(rec&&rec.meta)||{}, h=pcHrs(r), sl=pcSlots(c,rec,r), y=(String(season().name).match(/\d{4}/)||[String(new Date().getFullYear())])[0];
  const d={...m, name:p.name||m.name||'', field:p.field||m.field||'', region:[r.region,r.school].filter(Boolean).join(' · '), grade:rowGrade(r)||m.grade||'',
    sessions:`${h}차시 (1회 2차시씩 운영)`, people:cntDone(r)&&r.sc&&r.sc.count!=null&&r.sc.count!==''?`${r.sc.count}명`:'', partner:orgFullName(o)||m.partner||'', contact:pcContact(o),
    lessons:sl.map(s=>({topic:s.title,acts:String((s.it&&s.it.acts)||'').trim()})), ackYear:y };
  PM_F.forEach(([k])=>{ d[k]=pmOut(m,k); }); Object.keys(d).forEach(k=>{ if(k.indexOf('fix:')===0) delete d[k]; });
  if(curBiz()==='anchor'&&PC_ACK[orgFullName(o)]) d.ackNo='ANCHOR-12-'+PC_ACK[orgFullName(o)];
  return d; }
const pcFile = (p,r) => `${shortSch(r.school)}_${clsName(r)}_${p.name}_계획안.hwp`.replace(/[\\/:*?"<>|]/g,'_');
async function pcBuildOne(p,o,r,rec,c){ const E=await planEngine(); return E.build(pcD(p,o,r,rec,c)); }
function pcPanel(p,o,rec,can,first){ const U=S.ui, sc=U.pcScope==='out'?'out':'in';
  const nIn=pcRows(p,o,'in').length, nOut=pcRows(p,o,'out').length;
  if(!nIn&&!nOut) return `<div class="small muted" style="margin-top:12px">이번 시기에 ${esc(planOS(o))} 운영안을 쓰는 학급이 없습니다.</div>`;
  if(!rec) return `<div class="small muted" style="margin-top:12px">차시표가 등록되면 이번 시기 구성을 정할 수 있습니다.</div>`;
  if(!pcCourse()){ planEngine().then(()=>render()).catch(()=>{}); return `<div class="small muted" style="margin-top:12px">공통과정 자료를 불러오는 중…</div>`; }
  const sc2=(sc==='in'&&!nIn)?'out':(sc==='out'&&!nOut)?'in':sc, rows=pcRows(p,o,sc2), L=rec.lessons||[], c=pcDraft(p,o,sc2), dirty=pcDirty(p,o,sc2,c), saved=pcSaved(p,o,sc2);
  const C=pcCourse(), artsMods=((C.find(x=>x.id==='arts')||{}).mods||[]), dis=can?'':'disabled', cc=pcCommonItems(c).length;
  const chip=(on,act,v,t,extra)=>`<button type="button" class="chip ${on?'on':''}" style="cursor:${can?'pointer':'default'};${on?'background:var(--accent);color:var(--on-accent);border-color:transparent':''}" data-act="${act}" data-v="${esc(String(v))}" ${extra||''} ${dis}>${t}</button>`;
  const lab=t=>`<span class="small muted" style="width:44px;flex:none">${t}</span>`;
  const H=[...new Set(rows.map(pcHrs).filter(Boolean))].sort((a,b)=>a-b), noH=rows.filter(r=>!pcHrs(r));
  const g=H.includes(+U.pcG)?+U.pcG:H[0], gRows=rows.filter(r=>pcHrs(r)===g), gPick=g?pcGrpPick(c,g,L.length):[], gNeed=g?Math.max(0,Math.ceil(g/2)-cc):0, gSet=g&&Array.isArray((c.grp||{})[g]);
  const gOk=h=>pcGrpPick(c,h,L.length).length===Math.max(0,Math.ceil(h/2)-cc);
  const st=!g?'':gPick.length===gNeed?`<span class="lv-ok">${g}차시 맞음</span>`:gPick.length<gNeed?`<span class="lv-warn">${(gNeed-gPick.length)*2}차시 더 지정</span>`:`<span class="lv-crit">${(gPick.length-gNeed)*2}차시 넘침</span>`;
  const slots=g?pcSlots(c,rec,{h:g}):[];
  const sw=on=>`<span style="display:inline-block;width:34px;height:20px;border-radius:10px;background:${on?'#2e8b57':'var(--line)'};position:relative;vertical-align:middle"><i style="position:absolute;top:3px;left:${on?'17px':'3px'};width:14px;height:14px;border-radius:50%;background:#fff"></i></span>`;
  const offN=rows.filter(r=>(c.cls[r.id]||{}).off).length, ask=U.pcAsk, okN=rows.filter(r=>pcOk(c,rec,r)).length;
  const clsLine=r=>{ const cx=c.cls[r.id]||{}, sl=pcSlots(c,rec,r), want=pcTimes(r), op=U.pcCls===r.id, ok=pcOk(c,rec,r), noCnt=!(cntDone(r)&&r.sc&&r.sc.count!=null&&r.sc.count!=='');
    return `<div style="border-top:1px solid var(--line);padding:8px 0"><div class="row" style="gap:10px;align-items:center;flex-wrap:nowrap"><span style="flex:1;min-width:0">${esc(shortSch(r.school))} · ${esc(clsName(r))}<span class="small muted" style="display:block">${cx.off?`공통과정 제외 · 사유: ${esc(cx.why||'-')}${cx.pick?' · ':''}`:''}${cx.pick?'따로 구성 · ':''}${noCnt?'<span class="lv-warn">확정 인원 미입력 (참여 인원 칸 비움)</span>':`참여 ${esc(String(r.sc.count))}명`}</span></span>
      <span class="small nowrap" style="width:90px">${pcFit(sl.length,want)}</span>
      ${c.on?`<button type="button" data-act="pqoff" data-id="${r.id}" ${dis} style="all:unset;cursor:${can?'pointer':'default'};display:flex;gap:6px;align-items:center" title="공통과정">${sw(!cx.off)}<span class="small">${cx.off?'제외':'넣음'}</span></button>`:''}
      <button class="btn sm" data-act="pqcls" data-id="${r.id}">${op?'닫기':'따로 구성'}</button><button class="btn sm" data-act="pqhwp" data-id="${r.id}" ${ok?'':'disabled title="차시를 맞춰야 받을 수 있습니다"'}>${U.pcHwp===r.id?'만드는 중…':'한글 받기'}</button></div>
      ${ask&&ask.id===r.id?`<div class="notice small stack" style="gap:6px;margin:8px 0 0">${cx.off?`<b>${esc(shortSch(r.school))} ${esc(clsName(r))} 공통과정을 다시 넣을까요?</b><span class="row" style="gap:6px"><button class="btn sm pri" data-act="pqoffok" data-id="${r.id}">다시 넣기</button><button class="btn sm" data-act="pqoffno">취소</button></span>`
        :`<b>${esc(shortSch(r.school))} ${esc(clsName(r))} 공통과정을 제외할까요?</b><span>빈 차시는 프로그램 차시로 채웁니다.</span><span class="row" style="gap:6px;align-items:center">사유 <select id="pc-why"><option>학교 요청</option><option>대학 판단</option><option>기타</option></select><button class="btn sm pri" data-act="pqoffok" data-id="${r.id}">제외</button><button class="btn sm" data-act="pqoffno">취소</button></span>`}</div>`:''}
      ${op?`<div style="background:var(--sunk);border-radius:10px;padding:10px;margin-top:8px"><div class="small muted" style="margin-bottom:6px">이 학급만의 프로그램 차시 ${cx.pick?'':'(지금은 묶음 지정을 따름)'}</div><div class="row" style="gap:6px">${L.map((x,i)=>{ const on=sl.some(s=>s.key==='p:'+i); return `<button type="button" class="chip ${on?'on':''}" title="${esc(String(x.topic||'').split('\n')[0])}" style="cursor:pointer;${on?'background:var(--accent);color:var(--on-accent);border-color:transparent':''}" data-act="pqclsp" data-id="${r.id}" data-v="${i}" ${dis}>${pcLab(i)}</button>`; }).join('')}</div>
        <div class="small" style="margin-top:6px">${sl.map((s,i)=>`${pcLab(i)}차시 ${esc(s.title)}${s.kind==='c'?' <span class="muted">(공통)</span>':''}`).join(' · ')}</div>${cx.pick&&can?`<button class="btn sm" style="margin-top:6px" data-act="pqclsreset" data-id="${r.id}">묶음 지정으로 되돌리기</button>`:''}</div>`:''}</div>`; };
  return `<div style="${first?'':'margin-top:14px;border-top:1px dashed var(--line);padding-top:14px'}" class="stack" id="pcpanel">
   <div class="row between" style="align-items:center"><b>${esc(season().name)} 구성 ${dirty?'<span class="chip warn" style="font-size:11px;padding:0 6px">저장 안 됨</span>':saved?`<span class="small muted" style="font-weight:400">저장 ${esc(String(saved.at||'').slice(5,16))}</span>`:''}</b>
    <div class="row" style="gap:8px;align-items:center"><span class="small muted">차시표 ${L.length*2}차시 (${L.length}회)</span><div class="seg">${nIn?`<button type="button" class="${sc2==='in'?'on':''}" data-act="pqscope" data-v="in">학교 ${nIn}</button>`:''}${nOut?`<button type="button" class="${sc2==='out'?'on':''}" data-act="pqscope" data-v="out">학교밖 ${nOut}</button>`:''}</div></div></div>
   <div><div class="row between" style="align-items:center"><b class="small">① 공통과정</b><div class="seg"><button type="button" class="${c.on?'on':''}" data-act="pqon" data-v="1" ${dis}>넣기</button><button type="button" class="${c.on?'':'on'}" data-act="pqon" data-v="0" ${dis}>빼기</button></div></div>
    ${c.on?`<div class="stack" style="gap:8px;margin-top:8px">
     <div class="row" style="gap:6px;align-items:center">${lab('유형')}${chip(c.type==='topic','pqtype','topic','주제 탐구형')}${chip(c.type==='arts','pqtype','arts','예체능 활동형')}</div>
     ${c.type==='topic'?`<div class="row" style="gap:6px;align-items:center">${lab('모듈')}${PC_MODS.map((m,i)=>chip(c.mod===i,'pqmod',i,m)).join('')}</div>
      <div class="row" style="gap:6px;align-items:center">${lab('회수')}${[2,3,4].map(n=>chip(c.n===n,'pqn',n,`${n}회 (${n*2}차시)`)).join('')}</div>`
     :`<div class="row" style="gap:6px;align-items:center">${lab('학년')}${chip(c.grade===0,'pqgrade',0,'저학년 (1~2)')}${chip(c.grade===1,'pqgrade',1,'고학년 (3~6)')}</div>
      <div class="row" style="gap:6px;align-items:flex-start">${lab('활동')}<div class="row" style="gap:6px;flex:1">${((artsMods[c.grade]||{}).items||[]).map((it,i)=>chip((c.acts||[]).includes(i),'pqact',i,pcLab(i),`title="${esc(pcCt(it,'arts'))}"`)).join('')}</div></div>
      <div class="small muted" style="margin-left:50px">2~4개를 고릅니다 · 지금 ${(c.acts||[]).length}개 (${(c.acts||[]).length*2}차시)</div>`}</div>`:''}</div>
   <div style="border-top:1px solid var(--line);padding-top:10px"><b class="small">② 학급 차시 수별 진행 차시 지정</b>
    ${H.length?`<div class="seg" style="margin-top:8px;flex-wrap:wrap">${H.map(h=>`<button type="button" class="${h===g?'on':''}" data-act="pqg" data-v="${h}">${h}차시 · ${rows.filter(r=>pcHrs(r)===h).length}곳 ${gOk(h)?'<span class="lv-ok">'+ico('check')+'</span>':'<span class="lv-warn">!</span>'}</button>`).join('')}</div>
     <div class="row between" style="align-items:center;margin-top:8px"><span class="small muted">${g}차시 학급 ${gRows.length}곳에 적용${cc?` · 공통과정 ${cc*2}차시를 빼고 ${gNeed*2}차시 지정`:''}${gSet?'':' · 지금은 앞에서부터 (기본)'}</span><span class="small">${st}</span></div>
     ${can?`<div class="row" style="gap:6px;margin-top:8px;align-items:center"><input id="pq-txt" value="${esc(pcFmt(gPick))}" placeholder="예: 1~2, 5~6, 9~10" style="flex:1 1 220px" aria-label="진행할 차시"><button class="btn sm" data-act="pqtxt">입력대로 지정</button><button class="btn sm" data-act="pqfront">앞에서부터 채우기</button><button class="btn sm" data-act="pqclear">모두 해제</button></div>`:''}
     <div class="row" style="gap:6px;margin-top:8px">${L.map((x,i)=>chip(gPick.includes(i),'pqpick',i,pcLab(i),`title="${esc(String(x.topic||'').split('\n')[0])}"`)).join('')}</div>
     <div class="small muted" style="margin-top:6px">${gPick.length?`원본 ${esc(pcFmt(gPick))}차시 → 계획안에는 ${cc?`공통과정 1~${cc*2}차시 다음 `:''}${cc*2+1}~${(cc+gPick.length)*2}차시로 순서대로 다시 매겨 나감`:'아직 지정하지 않음'}</div>
     <div style="margin-top:10px"><b class="small">${g}차시 계획안 수업 개요</b><div class="stack" style="gap:0;margin-top:4px">${slots.map((s,i)=>`<div class="row" style="gap:8px;align-items:center;flex-wrap:nowrap;padding:5px 0;border-top:1px solid var(--line)"><span class="small nowrap" style="width:70px"><b>${pcLab(i)}차시</b></span><input data-pctitle="${esc(s.key)}" value="${esc(s.title)}" style="flex:1;min-width:0" aria-label="${pcLab(i)}차시 제목" ${dis}><span class="chip" style="font-size:11px;white-space:nowrap;${s.kind==='c'?'background:#efe9fb;color:#5a3ea8;border-color:transparent':''}">${s.kind==='c'?'공통과정':'원 '+pcLab(s.i)}</span></div>`).join('')}</div>
     <div class="small muted" style="margin-top:6px">회차 제목은 모든 묶음에 함께 적용됩니다. 보라색 「공통과정」 표시는 관리자 화면에만 보입니다.</div></div>`
    :'<div class="small muted" style="margin-top:6px">학급의 차시가 아직 정해지지 않았습니다.</div>'}
    ${noH.length?`<div class="small lv-warn" style="margin-top:6px">차시 미정 ${noH.length}학급: ${noH.map(r=>esc(shortSch(r.school)+' '+clsName(r))).join(', ')}</div>`:''}</div>
   <div style="border-top:1px solid var(--line);padding-top:10px"><div class="row between" style="align-items:center"><b class="small">적용 학급 <span class="muted" style="font-weight:400">· ${g?`${g}차시 ${gRows.length}곳 · `:''}전체 ${rows.length}곳 · 계획안 준비 ${okN}곳</span></b><span class="row" style="gap:8px;align-items:center">${offN?`<span class="small lv-warn">공통과정 제외 ${offN}학급</span>`:''}<button class="btn sm" data-act="pqzip" ${okN?'':'disabled'}>${U.pcZip?'만드는 중…':`한글 일괄 다운로드 (${okN}곳)`}</button></span></div>
    ${gRows.slice().sort((a,b)=>String(a.school).localeCompare(String(b.school),'ko')).map(clsLine).join('')}${dirty?'<div class="small lv-warn" style="margin-top:6px">저장하지 않은 구성으로 계획안이 만들어집니다. 「구성 저장」도 눌러 주세요.</div>':''}</div>
   ${can?`<div class="row" style="gap:6px;justify-content:flex-end">${U.pcResetAsk?`<span class="small">${esc(season().name)} ${sc2==='out'?'학교밖':'학교'} 구성을 처음 상태로 되돌릴까요? (저장해야 반영)</span><button class="btn sm danger" data-act="pqresetok">초기화</button><button class="btn sm" data-act="pqresetno">취소</button>`:'<button class="btn sm" data-act="pqreset">구성 초기화</button>'}<button class="btn pri" data-act="pqsave" ${U.pcBusy?'disabled':''}>${U.pcBusy?'저장 중…':'구성 저장'}</button></div>`:''}
  </div>`; }
/* 시연: 화면에만 (App.html이 서버 adminPlanCfg로 바꿈) */
function planCfgPut(k,sc,comp){ const m=S.planCfg=S.planCfg||{}, row=m[k]=m[k]||{}; if(comp==null) delete row[sc]; else row[sc]={...comp,at:new Date().toISOString().replace('T',' ').slice(0,19),by:'시연'}; return new Promise(ok=>setTimeout(()=>ok(true),300)); }
function pcCtx(){ const U=S.ui, p=S.programs.find(x=>x.key===U.planP)||S.programs[0]; if(!p) return null; const ops=planOps(p), o=U.planO&&(U.planO===p.org||ops.includes(U.planO))?U.planO:ops.includes(MY_ORG)?MY_ORG:p.org;
  const rec=planSrc(p,o).rec; const nIn=pcRows(p,o,'in').length, nOut=pcRows(p,o,'out').length; let sc=U.pcScope==='out'?'out':'in'; if(sc==='in'&&!nIn) sc='out'; if(sc==='out'&&!nOut) sc='in';
  const rows=pcRows(p,o,sc), L=(rec&&rec.lessons)||[], H=[...new Set(rows.map(pcHrs).filter(Boolean))].sort((a,b)=>a-b), g=H.includes(+U.pcG)?+U.pcG:H[0];
  return {p,o,rec,sc,rows,L,g,c:pcDraft(p,o,sc)}; }
function pcAct(a,el){ const U=S.ui; if(!/^pq/.test(a)) return; const x=pcCtx(); if(!x) return false; const {p,o,c,rows,L,sc,g,rec}=x, v=el.dataset.v;
  if(!['pqscope','pqcls','pqg','pqhwp','pqzip'].includes(a)&&!planCan(o)) return false;
  const setG=arr=>{ c.grp[g]=arr.slice().sort((m,n)=>m-n); };
  switch(a){
    case 'pqscope': U.pcScope=v; U.pcG=''; U.pcCls=''; U.pcAsk=null; U.pcResetAsk=false; return true;
    case 'pqg': U.pcG=v; U.pcCls=''; U.pcAsk=null; return true;
    case 'pqon': c.on=v==='1'; return true;
    case 'pqtype': c.type=v; return true;
    case 'pqmod': c.mod=+v; return true;
    case 'pqn': c.n=+v; return true;
    case 'pqgrade': c.grade=+v; c.acts=[0,1]; return true;
    case 'pqact': { const i=+v, A=c.acts||[]; if(A.includes(i)){ if(A.length<=2){ toast('활동은 2개 이상 골라 주세요'); return false; } c.acts=A.filter(y=>y!==i); } else { if(A.length>=4){ toast('활동은 4개까지 고를 수 있습니다'); return false; } c.acts=A.concat([i]).sort((m,n)=>m-n); } return true; }
    case 'pqpick': { if(!g) return false; const i=+v, cur=pcGrpPick(c,g,L.length); setG(cur.includes(i)?cur.filter(y=>y!==i):cur.concat([i])); return true; }
    case 'pqtxt': { if(!g) return false; const t=(document.getElementById('pq-txt')||{}).value||''; const arr=pcHrsParse(t,L.length); if(!arr.length&&String(t).trim()){ toast('차시를 읽지 못했습니다. 예: 1~2, 5~6, 9~10'); return false; } setG(arr); return true; }
    case 'pqfront': { if(!g) return false; const need=Math.max(0,Math.ceil(g/2)-pcCommonItems(c).length); setG([...Array(Math.min(need,L.length))].map((_,i)=>i)); return true; }
    case 'pqclear': if(!g) return false; setG([]); return true;
    case 'pqcls': U.pcCls=U.pcCls===el.dataset.id?'':el.dataset.id; return true;
    case 'pqclsp': { const id=el.dataset.id, r=rows.find(y=>y.id===id); if(!r) return false; const cx=c.cls[id]=c.cls[id]||{}; const cur=pcSlots(c,rec,r).filter(s=>s.kind==='p').map(s=>s.i), i=+v; cx.pick=cur.includes(i)?cur.filter(y=>y!==i):cur.concat([i]).sort((m,n)=>m-n); return true; }
    case 'pqclsreset': { const cx=c.cls[el.dataset.id]; if(cx){ delete cx.pick; if(!cx.off) delete c.cls[el.dataset.id]; } return true; }
    case 'pqoff': U.pcAsk={id:el.dataset.id}; return true;
    case 'pqoffno': U.pcAsk=null; return true;
    case 'pqoffok': { const id=el.dataset.id, cx=c.cls[id]=c.cls[id]||{}; if(cx.off){ delete cx.off; delete cx.why; if(!cx.pick) delete c.cls[id]; } else { cx.off=true; cx.why=((document.getElementById('pc-why')||{}).value)||'학교 요청'; } U.pcAsk=null; return true; }
    case 'pqreset': U.pcResetAsk=true; return true;
    case 'pqresetno': U.pcResetAsk=false; return true;
    case 'pqresetok': { U.pcDrafts[pcKey(p,o)+'|'+sc]=pcDef(); U.pcResetAsk=false; toast('처음 상태로 되돌렸습니다. 「구성 저장」을 눌러야 반영됩니다'); return true; }
    case 'pqsave': { document.querySelectorAll('[data-pctitle]').forEach(inp=>pcTitleSet(c,inp));
      if(c.on&&c.type==='arts'&&((c.acts||[]).length<2||(c.acts||[]).length>4)){ toast('예체능 활동은 2~4개를 골라 주세요'); return false; }
      const bad=rows.filter(r=>pcTimes(r)&&!pcOk(c,rec,r)).length;
      U.pcBusy=true; render(); planCfgPut(pcKey(p,o),sc,JSON.parse(JSON.stringify(c))).then(()=>{ U.pcBusy=false; const s0=pcSaved(p,o,sc); if(s0){ U.pcDrafts[pcKey(p,o)+'|'+sc]=null; pcDraft(p,o,sc); } render(); toast(`${season().name} ${sc==='out'?'학교밖':'학교'} 구성을 저장했습니다${bad?` · 차시가 맞지 않는 학급 ${bad}곳`:''}`); }).catch(e=>{ U.pcBusy=false; render(); toast(e.message||String(e)); }); return false; }
    case 'pqhwp': { const r=rows.find(y=>y.id===el.dataset.id); if(!r||!rec) return false; document.querySelectorAll('[data-pctitle]').forEach(inp=>pcTitleSet(c,inp));
      U.pcHwp=r.id; render(); pcBuildOne(p,o,r,rec,c).then(u=>saveBinaryBuf(u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength),pcFile(p,r),'계획안을 다운로드했습니다')).catch(e=>toast(e.message||String(e))).finally(()=>{ U.pcHwp=''; render(); }); return false; }
    case 'pqzip': { if(!rec) return false; document.querySelectorAll('[data-pctitle]').forEach(inp=>pcTitleSet(c,inp)); const R=rows.filter(r=>pcOk(c,rec,r)); if(!R.length) return false;
      U.pcZip=true; render(); (async()=>{ const files=[], used={}; for(const r of R){ const u=await pcBuildOne(p,o,r,rec,c); let n=pcFile(p,r); if(used[n]) n=n.replace(/\.hwp$/,`_${++used[n]}.hwp`); else used[n]=1; files.push({name:n,data:u}); }
        const blob=hxZip(files); return saveBinaryBuf(await blob.arrayBuffer(),`${season().name}_${p.name}_${planOS(o)}_${sc==='out'?'학교밖':'학교'}_계획안.zip`.replace(/[\\/:*?"<>|]/g,'_'),`계획안 ${files.length}개를 다운로드했습니다`); })().catch(e=>toast(e.message||String(e))).finally(()=>{ U.pcZip=false; render(); }); return false; }
  }
}
function pcTitleSet(c,inp){ const k=inp.dataset.pctitle, v=inp.value.trim(), x=pcCtx(); if(!x) return; const all=pcCommonItems(c).concat((x.L||[]).map((L0,i)=>({key:'p:'+i,def:String(L0.topic||'').split('\n')[0].trim()}))); const s=all.find(y=>y.key===k); if(!s) return; if(!v||v===s.def) delete c.titles[k]; else c.titles[k]=v; }
