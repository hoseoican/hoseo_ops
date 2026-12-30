/* ===== 면접 점수: 심사표 입력(면접관마다) · 기존 강사 점수 등록(직접 · 엑셀) · 강사 평가 「면접」 =====
 * 강사 기록 t.ivScores = [{id, src iv·import·manual, ivId, org, date, judge, items[], total, memo, form, at, by}] (심사위원 한 명 = 한 줄)
 * 면접 신청 a.scores = {심사위원 이름: {by, items[], total, memo, at}}. 합격 처리하면 서버가 강사 명단에 등록하고 점수를 옮김 */
const normName = v => String(v||'').normalize('NFC').replace(/[\s\u00a0\u200b-\u200d]/g,'');
const ivJudgeKey = () => 'anc_ivjudge_'+(S.adminOrg||'hq');
const ivJudge = () => { let v=''; try{ v=localStorage.getItem(ivJudgeKey())||''; }catch(_){} return v||(S.adminMe&&S.adminMe.name)||S.adminName||'관리자'; };
const ivJudgePos = () => { let v=''; try{ v=localStorage.getItem(ivJudgeKey()+'_pos')||''; }catch(_){} return v||(S.adminMe&&S.adminMe.pos)||''; };
const ivJudgeSet = (n,p) => { try{ if(n!=null) localStorage.setItem(ivJudgeKey(),n); if(p!=null) localStorage.setItem(ivJudgeKey()+'_pos',p); }catch(_){} };
/* 강사 기록의 면접 점수 한 줄: 심사위원은 judge 칸만(by는 입력한 사람 · 「입력」 칸에 따로 표시). 11.459: 예전엔 by를 먼저 써서 엑셀 등록자가 심사위원으로 보였음 */
/* 면접 신청 기록의 심사표 점수(a.scores): 심사위원이 직접 저장해 by가 심사위원 */
const ivAppJLab = x => `${x.by||x.judge||''}${x.pos?` (${x.pos})`:''}`;
const ivJLab = x => `${x.judge||'-'}${x.judge&&x.pos?` (${x.pos})`:''}`;
const ivCanScore = r => !!r&&(S.adminOrg?r.org===S.adminOrg:r.org===MY_ORG);
const ivAppAvg = a => { const L=Object.values(a.scores||{}).map(x=>+x.total||0); return L.length?{avg:Math.round(L.reduce((p,q)=>p+q,0)/L.length*10)/10,n:L.length}:null; };
const ivFormMax = f => ((f&&f.items)||[]).reduce((n,it)=>n+Math.max(0,...(it.lv||[]).map(l=>+l[0]||0)),0)||100;
function tIvScore(t){ const L=(t.ivScores||[]).filter(x=>x.total!==''&&x.total!=null); if(!L.length) return null; const last=L.map(x=>x.date||'').sort().pop(), M=L.filter(x=>(x.date||'')===last);
  return {avg:Math.round(M.reduce((a,x)=>a+(+x.total||0),0)/M.length*10)/10,n:M.length,date:last,org:M[0].org||''}; }
function ivMergeInsts(L){ (L||[]).forEach(t=>{ const i=S.instructors.findIndex(x=>x.id===t.id); if(i>=0) S.instructors[i]={...S.instructors[i],...t}; else S.instructors.push(t);
  try{ if(typeof SAVED!=='undefined'&&SAVED&&SAVED.inst) SAVED.inst[t.id]=JSON.stringify(S.instructors.find(x=>x.id===t.id)); }catch(_){} }); }
const ivOrgFix = v => { const s=String(v||'').replace(/\s/g,''); if(!s) return ''; return activeOrgs().find(o=>o===s||o.startsWith(s)||s.startsWith(orgShort(o)))||s; };
/* 심사표 창 */
function ivScOpenApp(a){ const r=ivFind(a.rid), F=ivFormOf(r), mine=(a.scores||{})[ivJudge()]||{};
  S.ui.ivSc={mode:'app',aid:a.id,fid:F.id,judge:ivJudge(),pos:ivJudgePos(),items:(F.items||[]).map((_,i)=>(mine.items||[])[i]??''),memo:mine.memo||''}; ivLoad(true); }
function ivScOpenManual(t){ const F=ivForms()[0]; S.ui.ivSc={mode:'manual',tid:t.id,fid:F.id,items:(F.items||[]).map(()=>''),memo:'',date:grToday(),org:ivMyOrg(),judge:ivJudge(),pos:ivJudgePos()}; }
function ivScoreModal(){ const D=S.ui.ivSc; if(!D||D.inline) return ''; return `<div class="cs-modal" role="dialog" aria-modal="true" aria-label="면접 심사표"><div class="cs-mbox stack ivscm">${ivSheetHtml(D,false)}</div></div>`; }
function ivSheetHtml(D,inline){ const F=ivForms().find(f=>f.id===D.fid)||ivFormOf(null), max=ivFormMax(F), tot=D.items.reduce((n,v)=>n+(+v||0),0), left=D.items.filter(v=>v===''||v==null).length;
  let who='', others='';
  if(D.mode==='app'&&S.ui.role==='judge'){ const a=ivFind(D.aid)||{}; who=`<b>${esc(a.name||'')}</b> <span class="small muted">${esc(ivSlotLab(a.slot))}</span>`; }
  else if(D.mode==='app'){ const a=ivFind(D.aid)||{}, v=ivAppAvg(a), O=Object.values(a.scores||{}); who=`<b>${esc(a.name||'')}</b> <span class="small muted">${esc(ivSlotLab(a.slot))}</span>`;
    others=`<div class="ivjr">${inline?'':`<label class="f" style="max-width:160px">심사위원 이름<input data-ivsc="judge" value="${esc(D.judge||'')}" placeholder="이름"></label><label class="f" style="max-width:140px">직위<input data-ivsc="pos" value="${esc(D.pos||'')}" placeholder="예: 연구교수"></label>`}<div class="small">${O.length?`입력한 심사위원 ${O.length}명: ${O.map(x=>`<span class="ivjs ${x.by===D.judge?'b':''}">${esc(ivAppJLab(x))} ${esc(x.total)}점<button class="ivjx" data-act="ivscdel" data-v="${esc(x.by)}" title="${esc(x.by)} 점수 지우기" aria-label="${esc(x.by)} 점수 지우기">지우기</button></span>`).join(' ')} → <b>평균 ${v.avg}점</b>`:'아직 입력한 심사위원이 없습니다'} <button class="lnk" data-act="ivscre">새로 고침</button></div></div>${inline?'':`<div class="small muted">면접관이 각자 자기 기기에서 같은 신청자의 심사표를 열고 자기 이름으로 저장하면, 점수는 심사위원별로 따로 쌓이고 평균이 면접 점수가 됩니다.</div>`}`; }
  else { const t=S.instructors.find(x=>x.id===D.tid)||{}; who=`<b>${esc(t.name||'')}</b> <span class="small muted">기존 강사 면접 점수 직접 입력</span>`; }
  /* 11.408 심사표 모양: 점수 칸을 모든 문항에서 같은 열에(10 · 7 · 5 · 3 · 1), 고른 칸은 채움, 질문 예시는 접음, 이름 · 진행 · 합계 · 저장은 위에 고정 */
  const IT=F.items||[], sig=x=>(x.lv||[]).map(l=>l[0]).join(','), same=IT.length&&IT.every(x=>sig(x)===sig(IT[0])), nc=Math.max(1,...IT.map(x=>(x.lv||[]).length)), U=S.ui, qa=!!U.ivQAll;
  const cols=`grid-template-columns:repeat(${nc},var(--sx-w))`, done=IT.length-left, nx=inline&&D.mode==='app'?S.ui.role==='judge'?jgNext(D):(()=>{ const L=ivJList(), k=L.findIndex(y=>y.id===D.aid), jd=String(D.judge||'').trim(); return k<0?null:(L.slice(k+1).find(y=>!(y.scores||{})[jd])||L[k+1]||null); })():null;
  const cell=(l,i)=>{ const on=String(D.items[i])===String(l[0]), first=D.items[i]===''||D.items[i]==null?String(l[0])===String((IT[i].lv||[])[0]&&IT[i].lv[0][0]):on;
    return `<button type="button" class="sx-c" role="radio" aria-checked="${on}" tabindex="${first?0:-1}" data-act="ivlv" data-i="${i}" data-p="${esc(l[0])}" title="${esc(l[0]+'점 · '+(l[1]||''))}"><b>${esc(l[0])}</b><span>${esc(l[1]||'')}</span></button>`; };
  const item=(x,i)=>{ const todo=D.items[i]===''||D.items[i]==null; return `<div class="sx-it${todo?' todo':''}" id="sx-it${i}"><div class="sx-l"><b id="sx-l${i}">${esc(x.no||'')} ${esc(x.t||'')}</b>${x.d?`<small>${esc(x.d)}</small>`:''}${(x.qs||[]).length?`<details class="sx-q" ${qa?'open':''}><summary>질문 예시 ${x.qs.length}개</summary><p>${x.qs.map(esc).join('<br>')}</p></details>`:''}</div>
    <div class="sx-cs" role="radiogroup" aria-labelledby="sx-l${i}" style="${cols}">${(x.lv||[]).map(l=>cell(l,i)).join('')}</div></div>`; };
  return `<div class="sx">
   <div class="sx-head"><div class="sx-who">${who}</div><div class="sx-prog"><div class="sx-bar" aria-hidden="true"><i style="width:${IT.length?Math.round(done/IT.length*100):0}%"></i></div>${done}/${IT.length} 문항</div><div class="sx-tot" aria-live="polite">${tot}<small> / ${max}</small>${S.ui.role==='judge'?`<span class="sx-pass">합격 기준 평균 ${IV_PASS}점</span>`:''}</div><button class="btn pri" type="button" data-act="ivscsave">저장</button>${inline?'':'<button class="btn" type="button" data-act="ivscx">닫기</button>'}</div>
   ${others}
   ${D.mode==='manual'?`<div class="ivgrid"><label class="f">면접일<input type="date" data-ivsc="date" value="${esc(D.date||'')}"></label><label class="f">면접 기관${S.adminOrg?`<input value="${esc(D.org)}" disabled>`:`<select data-ivsc="org">${activeOrgs().map(o=>`<option ${o===D.org?'selected':''}>${esc(o)}</option>`).join('')}</select>`}</label><label class="f">심사위원<input data-ivsc="judge" value="${esc(D.judge||'')}"></label><label class="f">직위<input data-ivsc="pos" value="${esc(D.pos||'')}" placeholder="예: 연구교수"></label>${ivForms().length>1?`<label class="f">심사표 양식<select data-ivsc="fid">${ivForms().map(f=>`<option value="${esc(f.id)}" ${f.id===F.id?'selected':''}>${esc(f.name)}</option>`).join('')}</select></label>`:''}</div>`:''}
   <div class="sx-tools">${left?`<button type="button" class="lnk" data-act="ivsctodo">아직 안 고른 문항으로 (${left}개)</button>`:'<span class="small lv-ok">모든 문항을 골랐습니다</span>'}${IT.some(x=>(x.qs||[]).length)?`<label class="sx-sw"><input type="checkbox" data-ivqall="1" ${qa?'checked':''}> 질문 예시 모두 펼치기</label>`:''}</div>
   ${same?`<div class="sx-cols" aria-hidden="true"><span>항목</span><span class="sx-csh" style="${cols}">${(IT[0].lv||[]).map(l=>`<span>${esc(l[0])}</span>`).join('')}</span></div>`:''}
   ${IT.map(item).join('')}
   <div class="sx-ft"><label class="f">심사의견<textarea id="ivsc-memo" rows="3" maxlength="500" placeholder="강점 · 보완할 점 · 배치 때 참고할 점…">${esc(D.memo||'')}</textarea></label>
    <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap">${inline?`<button class="btn pri" data-act="ivscsave" data-next="1">${nx?`저장하고 다음 면접자 (${esc(nx.name)})`:'저장하고 다음 면접자'}</button><button class="btn" data-act="ivscsave">저장</button>`:`<button class="btn pri" data-act="ivscsave">저장</button><button class="btn" data-act="ivscx">닫기</button>`}${left?`<span class="small lv-warn">아직 고르지 않은 문항 ${left}개</span>`:''}</div></div></div>`; }
/* 면접 평가 (면접관용): 왼쪽 그날 면접자 · 오른쪽 심사표 */
const IV_JST = ['sent','ok','done','pass','hold','fail','noshow'];
const ivRsOk = a => !!a.slot&&a.mode!=='local'&&IV_JST.includes(a.status)&&ivCanScore(ivFind(a.rid));   /* 평가 결과에 나오는 면접 */
const ivRsOn = d => ivAll('app').filter(a=>ivRsOk(a)&&a.slot.slice(0,10)===d).sort((a,b)=>a.slot.localeCompare(b.slot));   /* 그날 면접자(시간순) */
function ivJDays(){ return [...new Set(ivAll('app').filter(ivRsOk).map(a=>a.slot.slice(0,10)))].sort(); }
/* 결정할 사람(점수가 있고 아직 합격 · 보류 · 불합격 전)이 있는 가장 이른 면접일 (11.456) */
function ivJPendDay(){ const D=ivJDays(); return D.find(x=>ivAll('app').some(a=>a.slot&&a.slot.slice(0,10)===x&&['ok','done'].includes(a.status)&&Object.keys(a.scores||{}).length&&ivCanScore(ivFind(a.rid))))||''; }
/* 처음 열 때: 결정 대기가 있는 날 → 오늘 → 다음 면접일 → 마지막 면접일 */
function ivJDay(){ const D=ivJDays(), t=grToday(); let d=S.ui.ivJD; if(!D.includes(d)) d=ivJPendDay()||(D.includes(t)?t:(D.find(x=>x>=t)||D[D.length-1]||'')); return d; }
function ivJList(){ return ivRsOn(ivJDay()); }
/* 11.434 면접 평가 탭 = 심사위원 링크 관리 + 평가 결과. 점수는 심사위원 링크로 넣고, 여기서는 모아 봄.
   종이 채점 · 정정은 펼친 줄의 「점수 대신 입력…」(심사표 창 · 심사위원 이름을 적고 저장) */
const IV_RS_ST = {sent:'참석 회신 대기',noshow:'불참',ok:'참석 확정',done:'평가 중',pass:'합격',hold:'보류',fail:'불합격'};
function ivRsJudges(L){ const m=new Map(); L.forEach(a=>Object.values(a.scores||{}).forEach(x=>{ const k=x.by||x.judge||''; if(!k) return; if(!m.has(k)) m.set(k,{k,pos:x.pos||'',n:0}); m.get(k).n++; })); return [...m.values()]; }
const ivRsScN = L => L.filter(a=>Object.keys(a.scores||{}).length).length;   /* 점수가 한 건이라도 있는 면접자 수 */
/* 회차별 묶음(11.565): [{r 회차, L 면접자}]. 여러 회차가 같은 기간에 함께 진행되므로 면접일 칸은 날짜순 그대로 두고 회차를 이름표로 알림.
   순서는 신청자 탭과 같게(ivRounds). 면접일 칸의 이름표 · 같은 날 두 회차일 때의 표 나눔 · 엑셀의 회차 칸이 함께 씀 */
function ivRsGroups(L){ const R=ivRounds(), ix=id=>{ const i=R.findIndex(x=>x.id===id); return i<0?R.length:i; }, m=new Map();
  L.forEach(a=>{ if(!m.has(a.rid)) m.set(a.rid,[]); m.get(a.rid).push(a); });
  const G=[...m.keys()].sort((p,q)=>ix(p)-ix(q)).map(rid=>({r:ivFind(rid)||{id:rid},L:m.get(rid)})), nm=ivBrkNames(G.map(z=>ivRShort(z.r)));   /* nm 이름표에 쓸 이름: 같은 날 회차끼리 구분되게 줄임 */
  return G.map((z,i)=>({...z,nm:nm[i]})); }
function ivJudgeView(noLink){ const U=S.ui, Ds=ivJDays(), d=ivJDay(), L0=ivJList();
  if(!Ds.length) return (noLink?'':jlPanel())+`<section class="panel rs"><div class="rs-hd"><h2>평가 결과</h2></div><div class="muted">평가할 면접이 없습니다. 신청자가 「일정 확인」과 「참석합니다」를 거치면 면접일에 여기 나옵니다.</div></section>`;
  const G=ivRsGroups(L0), multi=G.length>1, srt=U.ivRsSort==='avg'?'avg':'time', av=a=>(ivAppAvg(a)||{avg:-1}).avg, open=U.ivRsOpen||'';
  /* 면접일 칸: 날짜 · 요일 · 평가/전체 인원 + 그날 면접이 있는 회차 이름표(두 회차 이상이면 회차별 인원) */
  const day=x=>{ const l=ivRsOn(x), g=ivRsGroups(l); return `<button class="ivdc ${x===d?'on':''}" type="button" data-act="ivjd" data-v="${esc(x)}" aria-pressed="${x===d}"><b>${esc(ivDayLab(x).replace(/\(.\)/,''))}</b><i>${DOWS[dowOf(x)]}${x===grToday()?' · 오늘':''} · ${ivRsScN(l)}/${l.length}</i><span class="rsr-tags">${g.map(z=>ivRTag(z.r,g.length>1?` ${z.L.length}명`:'',z.nm)).join('')}</span></button>`; };
  const ttl=r=>[ivRLong(r),r.place].filter(Boolean).join(' · '), cnt=l=>`<span>면접자 ${l.length}명 · 평가 받은 면접자 <b>${ivRsScN(l)}</b>명</span>`;
  const jsum=J=>J.length?`<span class="rs-js">심사위원 ${J.map(j=>`<span class="rs-jp">${esc(j.k)}${j.pos?` <span class="muted">${esc(j.pos)}</span>`:''} · <b>${j.n}</b>명</span>`).join('')}</span>`:'<span class="muted">아직 저장된 점수가 없습니다</span>';
  /* 표 하나 = 회차 하나: 심사위원 칸 · 입력 수 · 심사표 양식(만점 · 문항)을 그 회차 것으로 */
  const tbl=z=>{ const J=ivRsJudges(z.L), F=ivFormOf(z.r)||{items:[]}, max=ivFormMax(F), L=z.L.slice().sort((a,b)=>srt==='avg'?(av(b)-av(a))||a.slot.localeCompare(b.slot):a.slot.localeCompare(b.slot));
    const row=a=>{ const sc=a.scores||{}, v=ivAppAvg(a), n=J.filter(j=>sc[j.k]).length, isO=open===a.id, tp=a.tid?S.instructors.find(y=>y.id===a.tid):null, prev=tp&&tIvScore(tp);
      return `<tr class="${isO?'on':''}"><td class="t">${esc(a.slot.slice(11))}</td><th scope="row"><button class="rs-nm" type="button" data-act="ivrsopen" data-v="${esc(a.id)}" aria-expanded="${isO}"${isO?` aria-controls="rs-d-${esc(a.id)}"`:''}>${ico('chev')}<b>${esc(a.name)}</b></button><span class="rs-sub">${a.tid?'기존':'신규'} · ${esc(IV_RS_ST[a.status]||'')}${prev?` · 이전 면접 ${prev.avg}점`:''}</span></th>
     ${J.map(j=>{ const x=sc[j.k]; return `<td class="n">${x?esc(String(x.total)):'<span class="rs-miss">미입력</span>'}</td>`; }).join('')}
     <td class="n rs-avg">${v?`<b>${v.avg}</b>`:'<span class="muted">-</span>'}</td><td class="n"><span class="ivp ${J.length&&n>=J.length?'ok':n?'w':'g'}">${n}/${J.length}</span></td><td>${ivRsDec(a)}</td></tr>
     ${isO?`<tr class="rs-d" id="rs-d-${esc(a.id)}"><td colspan="${J.length+5}">${ivRsDetail(a,J,F)}</td></tr>`:''}`; };
    return `<div class="rs-wrap noenh"><table class="rs-t"${multi?` aria-label="${esc(ivRShort(z.r))} 회차 평가 결과"`:''}><thead><tr><th scope="col">시간</th><th scope="col">면접자</th>${J.map(j=>`<th scope="col" class="n">${esc(j.k)}</th>`).join('')}<th scope="col" class="n">평균 <span class="muted">/ ${max}</span></th><th scope="col" class="n">입력</th><th scope="col">결정</th></tr></thead>
    <tbody>${L.map(row).join('')}</tbody></table></div>`; };
  /* 고른 날 요약: 한 회차면 날짜 + 이름표 + 회차 제목 · 장소, 그 아래 인원 · 심사위원. 두 회차 이상이면 합계만 쓰고 회차마다 제목 줄과 표를 따로 */
  const sum=multi?`<div class="rs-sum"><b>${esc(ivDayLab(d))}</b><span>회차 ${G.length}개 · 면접자 ${L0.length}명 · 평가 받은 면접자 <b>${ivRsScN(L0)}</b>명</span></div>`
    :`<div class="rs-sum rsr-1"><div class="rsr-l"><b>${esc(ivDayLab(d))}</b>${ivRTag(G[0].r,'',G[0].nm)}<span class="rsr-ttl">${esc(ttl(G[0].r))}</span></div><div class="rsr-l">${cnt(L0)}${jsum(ivRsJudges(L0))}</div></div>`;
  return `${noLink?'':jlPanel()}<section class="panel rs" aria-labelledby="rs-h">
   <div class="rs-hd"><h2 id="rs-h">평가 결과</h2><span class="small muted">심사위원이 링크로 저장한 점수가 여기에 모입니다.</span><span class="jl2-sp"></span>
    <button class="btn sm" type="button" data-act="ivjre">새로 고침</button><button class="btn sm" type="button" data-act="ivrsxls" ${L0.some(a=>Object.keys(a.scores||{}).length)?'':'disabled'}>${ico('down')}엑셀 내려받기</button></div>
   <div class="rs-bar"><div class="ivdcs" role="group" aria-label="면접일">${Ds.map(day).join('')}</div>
    ${sum}
    <div class="seg2 rs-sort" role="group" aria-label="정렬">${[['time','시간순'],['avg','평균 높은 순']].map(([k,l])=>`<button type="button" class="${srt===k?'on':''}" data-act="ivrssort" data-v="${k}" aria-pressed="${srt===k}">${l}</button>`).join('')}</div></div>
   ${multi?G.map(z=>`<div class="rsr-blk"><div class="rsr-hd">${ivRTag(z.r,'',z.nm)}<h3>${esc(ttl(z.r))}</h3>${cnt(z.L)}${jsum(ivRsJudges(z.L))}</div>${tbl(z)}</div>`).join(''):tbl(G[0])}</section>`; }
/* 결정: 결정 전(면접 완료) · 합격 · 보류 · 불합격. 불참은 표시만. 저장하는 동안 그 줄은 「저장 중…」 */
const IV_DEC = [['done','결정 전'],['pass','합격'],['hold','보류'],['fail','불합격']];
function ivRsDec(a){ if(a.status==='noshow') return '<span class="ivp bad">불참</span>'; const U=S.ui, bz=U.ivDecBusy===a.id, cur=['pass','hold','fail'].includes(a.status)?a.status:'done';
  return `<div class="rs-dec" role="group" aria-label="${esc(a.name)} 결정">${IV_DEC.map(([k,l])=>`<button type="button" class="rs-dc ${k} ${cur===k?'on':''}" data-act="ivdec" data-v="${esc(a.id)}" data-s="${k}" aria-pressed="${cur===k}" ${bz?'disabled':''}>${l}</button>`).join('')}</div>${bz?'<span class="small muted rs-dbz" role="status"><span class="spin" aria-hidden="true"></span> 저장 중…</span>':''}`; }
function ivRsDetail(a,J,F){ const sc=a.scores||{}, ks=J.filter(j=>sc[j.k]);
  return `<div class="rs-dt">${ks.length?`<table class="rs-it"><thead><tr><th scope="col">문항</th>${ks.map(j=>`<th scope="col" class="n">${esc(j.k)}</th>`).join('')}</tr></thead><tbody>${(F.items||[]).map((it,i)=>`<tr><th scope="row">${esc(it.no||'')} ${esc(it.t||'')}</th>${ks.map(j=>`<td class="n">${esc(String((sc[j.k].items||[])[i]??''))}</td>`).join('')}</tr>`).join('')}<tr class="tot"><th scope="row">합계</th>${ks.map(j=>`<td class="n"><b>${esc(String(sc[j.k].total))}</b></td>`).join('')}</tr></tbody></table>`:'<div class="small muted">아직 이 면접자 점수를 넣은 심사위원이 없습니다.</div>'}
   <div class="rs-memo"><b class="small">심사의견</b>${ks.filter(j=>sc[j.k].memo).map(j=>`<div><b>${esc(j.k)}</b> ${esc(sc[j.k].memo)}</div>`).join('')||'<div class="small muted">심사의견 없음</div>'}</div>
   <div class="rs-proxy"><span class="small muted">종이로 채점했거나 점수를 고쳐야 할 때</span><button class="btn sm" type="button" data-act="ivrsproxy" data-v="${esc(a.id)}">점수 대신 입력…</button></div></div>`; }
/* 엑셀: 1) 면접자별 요약(심사위원 합계 · 평균) 2) 문항별 점수(심사위원 한 줄씩). 11.565: 「회차」 칸 추가, 줄 순서는 화면과 같게 회차 → 시간.
   문항 머리글은 그날 첫 회차의 심사표 양식(같은 날 회차마다 양식이 다르면 문항 점수는 순서대로 들어감) */
function ivRsXlsRows(){ const d=ivJDay(), G=ivRsGroups(ivJList().filter(a=>Object.keys(a.scores||{}).length)), L=G.flatMap(z=>z.L), rn=new Map(G.flatMap(z=>z.L.map(a=>[a.id,z.r.title||ivRShort(z.r)]))), F=ivFormOf(G[0]&&G[0].r)||{items:[]}, J=ivRsJudges(L);
  const A=[['면접일','회차','시간','면접자','구분',...J.map(j=>j.k),'평균','입력 심사위원 수']].concat(L.map(a=>{ const v=ivAppAvg(a); return [d,rn.get(a.id)||'',a.slot.slice(11),a.name,a.tid?'기존':'신규',...J.map(j=>((a.scores||{})[j.k]||{}).total??''),v?v.avg:'',Object.keys(a.scores||{}).length]; }));
  const B=[['면접일','회차','시간','면접자','심사위원','직위',...(F.items||[]).map(it=>`${it.no||''} ${it.t||''}`.trim()),'합계','심사의견']];
  L.forEach(a=>Object.values(a.scores||{}).forEach(x=>B.push([d,rn.get(a.id)||'',a.slot.slice(11),a.name,x.by||'',x.pos||'',...(F.items||[]).map((_,i)=>(x.items||[])[i]??''),x.total??'',x.memo||''])));
  return {d,n:L.length,A,B}; }
function ivRsXls(){ const {d,n,A,B}=ivRsXlsRows(); if(!n){ toast('저장된 점수가 없습니다'); return; }
  const wb=XLSX.utils.book_new(), w1=XLSX.utils.aoa_to_sheet(A), w2=XLSX.utils.aoa_to_sheet(B); w1['!cols']=A[0].map((_,i)=>({wch:i===1?26:i<5?12:10})); w2['!cols']=B[0].map((_,i)=>({wch:i===B[0].length-1?40:i===1?26:i<6?12:9}));
  XLSX.utils.book_append_sheet(wb,w1,'면접자별 요약'); XLSX.utils.book_append_sheet(wb,w2,'문항별 점수');
  saveXlsx(wb,`면접 평가 결과 ${d}.xlsx`,{set textContent(v){ toast(v); }}); }
/* 기존 점수 등록: 엑셀 양식 · 읽기 · 저장 */
function ivTplX(){ const F=ivForms()[0], H=['이름','휴대폰','면접일','기관','심사위원','직위',...(F.items||[]).map(it=>`${it.no} ${it.t} (${Math.max(0,...(it.lv||[]).map(l=>+l[0]||0))})`),'합계','의견'];
  const wb=XLSX.utils.book_new(), ws=XLSX.utils.aoa_to_sheet([H,['김하늘','010-1234-5678','2025-07-03',orgShort(ivMyOrg()),'홍길동','연구교수',...(F.items||[]).map(()=>''),'','(예시 줄은 지우고 입력)']]); ws['!cols']=H.map((h,i)=>({wch:i<6?14:i>=H.length-2?14:12}));
  XLSX.utils.book_append_sheet(wb,ws,'면접 점수'); saveXlsx(wb,`면접 점수 일괄 등록 양식 (${F.name}).xlsx`,{set textContent(v){ toast(v); }}); }
const ivDateOf = v => { if(v==null||v==='') return ''; if(typeof v==='number'&&typeof XLSX!=='undefined'){ const d=XLSX.SSF.parse_date_code(v); if(d) return `${d.y}-${String(d.m).padStart(2,'0')}-${String(d.d).padStart(2,'0')}`; }
  const m=String(v).match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); return m?`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`:''; };
function ivImpParse(buf,file){ const wb=XLSX.read(buf,{type:'array'}), aoa=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''});
  const hr=aoa.findIndex(r=>r.some(v=>String(v).replace(/\s/g,'')==='이름')); if(hr<0) throw new Error('「이름」 머리글을 찾지 못했습니다. 양식을 내려받아 써 주세요.');
  const H=aoa[hr].map(v=>String(v).replace(/\s/g,'')), col=re=>H.findIndex(h=>re.test(h)), F=ivForms()[0];
  const ci={name:col(/^이름$/),phone:col(/휴대폰|연락처|전화/),date:col(/면접일|일자|날짜/),org:col(/기관|대학/),judge:col(/심사위원|면접관/),pos:col(/직위|직급/),total:col(/^합계|총점/),memo:col(/의견|메모/)};
  const itc=(F.items||[]).map(it=>H.findIndex(h=>h.startsWith(String(it.no||'').replace(/\s/g,''))||h.includes(String(it.t||'').replace(/\s/g,''))));
  const T=S.instructors.filter(t=>!t.asstOnly), list=[];
  aoa.slice(hr+1).forEach((r,k)=>{ const nm=String(r[ci.name]||'').trim(); if(!nm||/예시/.test(String(r[ci.memo]||''))&&nm==='김하늘') return;
    const ph=ci.phone>=0?digits(r[ci.phone]):'', items=itc.map(c=>c>=0&&r[c]!==''?+r[c]||0:''), tt=ci.total>=0&&r[ci.total]!==''?+r[ci.total]||0:items.reduce((a,b)=>a+(+b||0),0);
    /* 이름과 휴대폰이 둘 다 맞아야 「일치」. 하나만 맞으면 「확인 필요」로 두고 처음엔 등록에서 뺌(직접 체크하면 등록) */
    const byP=ph?T.filter(x=>phonesOf(x.phone).includes(ph)):[], both=byP.find(x=>normName(x.name)===normName(nm)), byN=T.filter(x=>normName(x.name)===normName(nm));
    let t=null, warn='', mt='none';
    if(both){ t=both; mt='ok'; }
    else if(byP.length===1){ t=byP[0]; mt='phone'; warn=`휴대폰은 같지만 이름이 다름 (명단: ${t.name})`; }
    else if(byN.length===1){ t=byN[0]; mt='name'; warn=ph?`이름은 같지만 휴대폰이 다름 (명단: ${t.phone||'없음'})`:'엑셀에 휴대폰이 없어 이름으로만 찾음'; }
    else if(byN.length>1){ warn=`같은 이름 ${byN.length}명 · 휴대폰으로 구분 못 함`; }
    let org=ivOrgFix(ci.org>=0?r[ci.org]:'')||ivMyOrg(), err=''; if(S.adminOrg&&org!==S.adminOrg) err='다른 대학 점수';
    if(!t&&!warn&&!err&&/^01\d{8,9}$/.test(ph)) mt='new';
    list.push({k,name:nm,phone:ph,tid:t?t.id:'',tname:t?t.name:'',tphone:t?(t.phone||''):'',mt,on:(mt==='ok'||mt==='new')&&!err,warn,err,date:ivDateOf(r[ci.date]),org,judge:String(r[ci.judge]||'').trim(),pos:ci.pos>=0?String(r[ci.pos]||'').trim():'',items,total:tt,memo:String(r[ci.memo]||'').trim(),form:F.name}); });
  if(!list.length) throw new Error('읽을 줄이 없습니다.');
  return {file,list}; }
/* 면접 합격 기준(심사위원 점수 평균) */
const IV_PASS = 70;
function ivImpSave(L){ const P=L.map(x=>({tid:x.tid,name:x.tid?'':x.name,phone:x.tid?'':x.phone,src:x.src||'import',org:x.org,date:x.date,judge:x.judge,pos:x.pos||'',items:x.items,total:x.total,memo:x.memo,form:x.form,by:ivJudge(),id:x.id}));
  if(!kitOnGas()){ P.forEach(e=>{ const t=S.instructors.find(x=>x.id===e.tid); if(t){ t.ivScores=(t.ivScores||[]).concat([{...e,id:e.id||ivId('ivs'),at:now()}]); } }); try{ save(); }catch(_){} toast(`면접 점수 ${P.length}건을 등록했습니다`); return Promise.resolve(); }
  return run('adminIvScoreImport',ADMIN_KEY,P).then(d=>{ ivMergeInsts(d&&d.insts); toast(`면접 점수 ${(d&&d.n)||0}건을 등록했습니다${d&&d.nRep?` · 예전 엑셀 점수 ${d.nRep}건 교체`:''}${d&&d.nNew?` · 강사 명단 신규 ${d.nNew}명${d.nFail?`(면접 불합격 ${d.nFail}명)`:''}`:''}`); render(); }).catch(e=>toast('등록하지 못했습니다: '+ivErr(e))); }
/* ---------- 면접 결과 등록을 기다리는 강사 (다른 대학에서 면접을 봤다고 한 강사) ----------
   대학 계정: 우리 대학에서 봤다고 한 강사만 · 총괄: 모든 대학. 점수 입력 → 강사 명단 등록 + 점수, 기록 없음 → 강사에게 면접 신청 안내 */
function ivoRows(){ const AO=S.adminOrg, L=[]; ivDB().list.forEach(a=>{ const o=a.otherIv; if(a.kind!=='app'||!o||!o.has||a.status==='cancel') return; (o.orgs||[]).forEach(g=>{ if(AO&&g!==AO) return; L.push({a,org:g,res:(o.res||{})[g]||null}); }); }); return L; }
const ivoDone = x => !!x.res||((ivqInstOf(x.a)||{}).ivScores||[]).some(e=>e.org===x.org);
const ivoWaitN = () => { try{ return ivDB().loaded===false?0:ivoRows().filter(x=>!ivoDone(x)).length; }catch(e){ return 0; } };
const ivoResTxt = x => { const r=x.res||{}; return r.st==='none'?`<span class="ivp g">기록 없음</span> <span class="small muted">${esc(r.at||'')} ${esc(r.by||'')}</span> <button class="lnk small" data-act="ivoundo" data-v="${esc(x.a.id+'|'+x.org)}">되돌리기</button>`
  :`<span class="ivp ok">결과 등록</span> <span class="small muted">${esc(r.at||'')} ${esc(r.by||'')}</span>`; };
/* 등록 요청 칸(11.562: 「기존 점수 등록」 가운데). 요청이 하나도 없어도 빈 안내 한 줄로 자리를 지킴 */
function ivoSec(){ const U=S.ui, AO=S.adminOrg, R=ivoRows(), W=R.filter(x=>!ivoDone(x)), Dn=R.filter(ivoDone), cols=AO?5:6;
  const row=x=>{ const a=x.a, k=a.id+'|'+x.org, ed=U.ivoSc&&U.ivoSc.k===k, no=U.ivoNo===k, busy=U.ivoBusy===k;
    return `<tr><td class="nowrap"><b>${esc(a.name)}</b>${a.tid?' <span class="ivp g">기존</span>':' <span class="ivp p" title="강사 명단에 없는 사람 · 점수를 넣으면 명단에 올라갑니다">신규</span>'}</td><td class="mono small nowrap">${esc(a.phone||'')}</td>${AO?'':`<td class="nowrap">${esc(orgShort(x.org))}</td>`}<td class="nowrap">${esc((a.otherIv||{}).year||'')}년</td><td class="small nowrap">${esc((a.otherIv||{}).at||'')}</td>
     <td class="nowrap">${ivoDone(x)?ivoResTxt(x):busy&&!ed?'<span class="small muted">저장 중…</span>':no?`<span class="small">기록 없음으로 처리할까요? 강사에게 면접 신청 안내가 뜹니다.</span> <button class="btn sm pri" type="button" data-act="ivonook" data-v="${esc(k)}">기록 없음 확정</button> <button class="btn sm" type="button" data-act="ivox">취소</button>`:ed?'':`<button class="btn sm ivreg-go" type="button" data-act="ivoscore" data-v="${esc(k)}">점수 입력</button> <button class="btn sm" type="button" data-act="ivono" data-v="${esc(k)}">기록 없음</button>`}</td></tr>
     ${ed?`<tr class="ivoed"><td colspan="${cols+1}"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><label class="small">면접일 <input type="date" id="ivo-date" name="ivodate" autocomplete="off" value="${esc(U.ivoSc.date||'')}"></label><label class="small">점수 <input type="number" id="ivo-total" name="ivototal" autocomplete="off" inputmode="decimal" min="0" max="100" step="0.1" style="width:80px" value="${esc(U.ivoSc.total??'')}"></label><label class="small">심사위원 <input id="ivo-judge" name="ivojudge" autocomplete="off" style="width:120px" value="${esc(U.ivoSc.judge||'')}" placeholder="선택"></label><button class="btn sm pri" type="button" data-act="ivosave" data-v="${esc(k)}" ${busy?'disabled':''}>${busy?'저장 중…':'저장'}</button><button class="btn sm" type="button" data-act="ivox" ${busy?'disabled':''}>취소</button><span class="small muted">심사위원 평균 점수(100점 만점) · 저장하면 강사 명단에 오르고 면접 완료로 처리됩니다</span></div></td></tr>`:''}`; };
  const byOrg=AO?'':[...new Set(W.map(x=>x.org))].map(g=>`<span class="ivp w">${esc(orgShort(g))} ${W.filter(x=>x.org===g).length}</span>`).join(' ');
  const thead=`<thead><tr><th scope="col">이름</th><th scope="col">휴대폰</th>${AO?'':'<th scope="col">면접 본 대학</th>'}<th scope="col">면접 본 해</th><th scope="col">요청일</th><th scope="col">처리</th></tr></thead>`;
  return `<div class="ivreg-sec ivopanel" role="group" aria-labelledby="ivreg-req"><div class="ivreg-sh"><h3 class="ivreg-h3" id="ivreg-req">등록 요청 ${W.length}명</h3>${byOrg}</div>
   ${R.length?`<p class="ivreg-p">${AO?`${esc(orgShort(AO))}에서 면접을 본 것으로 응답한 지원자입니다. 점수를 등록하면(직접 입력 · 엑셀) 목록에서 빠집니다. 기록이 없으면 「기록 없음」을 눌러 주세요.`:'다른 대학에서 면접을 봤다고 응답한 지원자입니다. 해당 대학에 등록을 요청하거나 받은 점수를 넣어 주세요. 점수가 등록되면(직접 입력 · 엑셀) 목록에서 빠지고, 기록이 없으면 「기록 없음」으로 면접 신청을 안내합니다.'}</p>`:''}
   ${W.length?`<div class="tw ivreg-rq"><table class="noenh">${thead}<tbody>${W.map(row).join('')}</tbody></table></div>`:`<div class="ivreg-none">${R.length?'처리할 등록 요청이 없습니다.':'등록 요청이 없습니다. 다른 대학에서 면접을 봤다고 응답한 지원자가 생기면 여기에 나옵니다.'}</div>`}
   ${Dn.length?`<details class="ivreg-dn"><summary>처리 완료 ${Dn.length}명</summary><div class="tw"><table class="noenh">${thead}<tbody>${Dn.map(row).join('')}</tbody></table></div></details>`:''}</div>`; }
/* 줄 안에서 입력 칸 · 확인 단추가 열리고 닫힐 때 초점을 그 자리로(다시 그린 뒤) */
const ivoFocus = sel => setTimeout(()=>{ const f=document.querySelector(sel); if(f) f.focus({preventScroll:true}); },0);
function ivoRun(k,act,sc){ const U=S.ui, i=k.indexOf('|'), id=k.slice(0,i), org=k.slice(i+1); if(U.ivoBusy) return; U.ivoBusy=k; render();
  run('adminIvOther',ADMIN_KEY,id,act,{...(sc||{}),org}).then(d=>{ const D=ivDB(), j=D.list.findIndex(o=>o.id===id); if(j>=0&&d&&d.app) D.list[j]=d.app; if(d&&d.insts&&d.insts.length) ivMergeInsts(d.insts);
    U.ivoBusy=''; U.ivoSc=null; U.ivoNo=''; render(); toast(act==='score'?'면접 결과를 등록했습니다 · 강사 명단에 반영했습니다':act==='none'?'기록 없음으로 처리했습니다':'되돌렸습니다'); })
  .catch(e=>{ U.ivoBusy=''; render(); toast(typeof errMsg==='function'?errMsg(e):String(e&&e.message||e)); }); }
/* ---------- 기존 점수 등록 (11.562) ----------
   「타대학 점수 요청」(평가 · 결과)과 「기존 강사 점수」(면접 준비)를 한 화면으로 합침: 둘 다 이 시스템 밖에서 본 면접의 점수를 넣는 일.
   위 = 엑셀로 한꺼번에(등록 요청 대상 · 강사 명단 함께) · 가운데 = 등록 요청(처리할 일, ivoSec) · 아래 = 강사 명단 점수 */
/* 엑셀 미리 보기(등록 전 대조) */
function ivImpPv(){ const I=S.ui.ivImp; if(!I) return '';
    const can=x=>(x.tid||x.mt==='new')&&!x.err, on=I.list.filter(x=>can(x)&&x.on), nOk=I.list.filter(x=>x.mt==='ok'&&!x.err).length, nChk=I.list.filter(x=>can(x)&&x.tid&&x.mt!=='ok').length, nNo=I.list.filter(x=>!can(x)).length, allOn=I.list.filter(can).every(x=>x.on);
    const MT={ok:['일치','lv-ok'],phone:['확인 필요','lv-warn'],name:['확인 필요','lv-warn'],new:['신규 등록','lv-new'],none:['명단에 없음','lv-crit']};
    const pk=x=>normName(x.name)+'|'+(x.phone||x.tid)+'|'+x.date, G={}; I.list.forEach(x=>{ const g=G[pk(x)]||(G[pk(x)]={s:0,n:0}); g.s+=+x.total||0; g.n++; });
    const avgOf=x=>{ const g=G[pk(x)]; return g&&g.n?Math.round(g.s/g.n*10)/10:null; }, failOf=x=>{ const v=avgOf(x); return v!=null&&v<IV_PASS; };
    /* 같은 강사 · 면접일 · 기관의 예전 엑셀 점수가 있으면 새 파일 내용으로 교체(서버 2026.12.18-4) */
    const repOf=x=>{ const t=x.tid&&S.instructors.find(y=>y.id===x.tid); return !!t&&(t.ivScores||[]).some(e=>e.src==='import'&&e.date===x.date&&e.org===x.org); }, nRep=new Set(I.list.filter(x=>x.on&&repOf(x)).map(x=>x.tid)).size;
    const NP=[...new Set(I.list.filter(x=>x.mt==='new'&&!x.err).map(pk))], nNew=NP.length, nNewFail=NP.filter(k=>G[k].s/G[k].n<IV_PASS).length, onNew=new Set(on.filter(x=>x.mt==='new').map(pk)).size;
    /* 등록 요청 대상(이름 · 휴대폰이 같은 사람): 기관이 요청한 대학과 같으면 요청도 함께 빠지고, 다르면 요청이 남는다고 알림 */
    const W=ivoRows().filter(x=>!ivoDone(x)), rqOf=x=>x.phone?W.filter(w=>digits(w.a.phone||'')===x.phone&&normName(w.a.name)===normName(x.name)):[], nRq=new Set(I.list.filter(x=>can(x)&&rqOf(x).some(w=>w.org===x.org)).map(pk)).size;
    const rqTag=x=>{ const q=rqOf(x); return !q.length?'':q.some(w=>w.org===x.org)?'<div><span class="ivp w">등록 요청</span></div>':`<div class="small lv-warn">등록 요청은 ${esc(q.map(w=>orgShort(w.org)).join(' · '))} · 기관이 달라 요청은 남습니다</div>`; };
    return `<div class="ivimp stack"><div class="row between"><b>엑셀 미리 보기 · ${esc(I.file)}</b><button class="btn sm" data-act="ivimpx">닫기</button></div>
     <div class="small">${I.list.length}줄 · <span class="lv-ok">이름 · 휴대폰 일치 ${nOk}</span> · <span class="${nChk?'lv-warn':'muted'}">확인 필요 ${nChk}</span> · <span class="${nNew?'lv-new':'muted'}">신규 등록 ${nNew}명${nNewFail?` (불합격 ${nNewFail}명)`:''}</span> · <span class="${nNo?'lv-crit':'muted'}">제외 ${nNo}</span>${nRep?` · <span class="lv-warn">기존 엑셀 점수 교체 ${nRep}명</span>`:''}${nRq?` · <b>등록 요청 대상 ${nRq}명</b>`:''}</div>
     <div class="small muted">이름과 휴대폰이 둘 다 맞는 줄과 「신규 등록」 줄은 처음부터 체크됩니다. 「확인 필요」는 명단 강사가 맞는지 확인한 뒤 직접 체크하십시오. 체크를 풀면 등록되지 않습니다. 같은 강사 · 면접일 · 기관의 엑셀 점수가 이미 있으면 이 파일의 심사위원 · 직위 · 점수로 바뀝니다.</div>
     <div class="ivpass small"><b>합격 기준 ${IV_PASS}점</b> · 심사위원 점수의 평균으로 판정합니다. 신규 등록 강사 중 ${IV_PASS}점 미만은 면접 이력과 함께 강사 명단에 「면접 불합격」으로 등록됩니다.</div>
     <div class="tw" style="max-height:360px;overflow:auto"><table class="noenh"><thead><tr><th style="width:30px"><input type="checkbox" data-act="ivimpall" ${allOn?'checked':''} aria-label="등록할 줄 모두 선택 · 해제"></th><th>대조</th><th>엑셀 이름 · 휴대폰</th><th>명단 강사 이름 · 휴대폰</th><th>면접일</th><th>기관</th><th>심사위원</th><th>합계</th><th>평균 · 판정</th></tr></thead><tbody>${I.list.map(x=>{ const m=x.err?['제외','lv-crit']:MT[x.mt]||MT.none;
       return `<tr class="${can(x)&&x.on?'':'muted'}"><td><input type="checkbox" data-act="ivimpon" data-k="${x.k}" ${can(x)&&x.on?'checked':''} ${can(x)?'':'disabled'} aria-label="${esc(x.name)} 등록"></td><td class="nowrap"><span class="${m[1]}">${m[0]}</span>${repOf(x)?'<div class="small muted">기존 엑셀 점수 교체</div>':''}${rqTag(x)}</td><td>${esc(x.name)}<div class="mono small">${esc(x.phone||'휴대폰 없음')}</div></td>
        <td>${x.err?`<span class="lv-crit">${esc(x.err)}</span>`:x.tid?`<b class="${normName(x.tname)===normName(x.name)?'':'lv-warn'}">${esc(x.tname)}</b><div class="mono small ${x.phone&&phonesOf(x.tphone).includes(x.phone)?'':'lv-warn'}">${esc(x.tphone||'휴대폰 없음')}</div>${x.warn?`<div class="small lv-warn">${esc(x.warn)}</div>`:''}`:x.mt==='new'?`<span class="lv-new">명단에 새로 등록</span><div class="small muted">면접 점수와 함께 강사 명단에 추가</div>`:`<span class="lv-crit">명단에 없음</span>${x.warn?`<div class="small muted">${esc(x.warn)}</div>`:''}${x.phone?'':'<div class="small muted">휴대폰이 없어 새로 등록할 수 없음</div>'}`}</td>
        <td class="mono small">${esc(x.date)}</td><td class="small">${esc(orgShort(x.org))}</td><td>${esc(x.judge)}</td><td class="mono"><b>${esc(x.total)}</b></td><td class="nowrap">${(()=>{ const v=avgOf(x); return v==null?'-':`<span class="mono">${v}</span> ${failOf(x)?'<span class="ivp bad">불합격</span>':'<span class="ivp ok">합격</span>'}`; })()}</td></tr>`; }).join('')}</tbody></table></div>
     <div class="row" style="gap:6px"><button class="btn pri" data-act="ivimpgo" ${on.length?'':'disabled'}>체크한 ${on.length}건 점수 등록${onNew?` · 신규 ${onNew}명 명단 등록`:''}</button><span class="small muted">휴대폰이 없거나 같은 이름이 여러 명인 줄은 등록에서 제외됩니다.</span></div></div>`; }
/* 강사 명단 점수 칸: 점수 없음 · 있음 · 전체 + 찾기 + 한 명씩 직접 입력 */
function ivRosterSec(T){ const U=S.ui, has=t=>!!tIvScore(t), f=U.ivSF||'no', q=String(U.ivSQ||'').trim(), nY=T.filter(has).length, N={no:T.length-nY,yes:nY,all:T.length};
  const L=T.filter(t=>f==='all'||(f==='no'?!has(t):has(t))).filter(t=>!q||[t.name,t.phone,t.region].join(' ').includes(q)).sort((a,b)=>a.name.localeCompare(b.name,'ko'));
  return `<div class="ivreg-sec" role="group" aria-labelledby="ivreg-ros"><div class="ivreg-sh"><h3 class="ivreg-h3" id="ivreg-ros">강사 명단 점수</h3>
    <div class="ivbar" role="group" aria-label="점수 있음 · 없음 보기">${[['no','점수 없음'],['yes','점수 있음'],['all','전체']].map(([k,l])=>`<button type="button" class="ivp ${k===f?'on':''} ${k==='all'?'all':''}" data-act="ivsf" data-v="${k}" aria-pressed="${k===f}">${l} ${N[k]}</button>`).join('')}</div>
    <input id="ivs-q" class="ivreg-q" name="ivsq" autocomplete="off" value="${esc(U.ivSQ||'')}" placeholder="이름 · 휴대폰 · 지역 찾기…" aria-label="강사 명단에서 찾기"></div>
   <div class="tw" style="max-height:560px;overflow:auto"><table class="noenh"><thead><tr><th scope="col">강사</th><th scope="col">휴대폰</th><th scope="col">지역</th><th scope="col">면접 점수</th><th scope="col"><span class="sr-only">처리</span></th></tr></thead><tbody>
   ${L.slice(0,300).map(t=>{ const s=tIvScore(t); return `<tr><td class="nowrap"><b>${esc(t.name)}</b> ${tFailChip(t)}</td><td class="mono small nowrap">${esc(fmtPhone(t.phone)||t.phone||'')}</td><td class="small">${esc(t.region||'')}</td><td>${s?`<b>${s.avg}</b> <span class="small muted">${esc(s.date||'')} · ${esc(orgShort(s.org))} · 심사 ${s.n}명</span>`:'<span class="small muted">없음</span>'}</td><td class="nowrap"><button class="btn sm" type="button" data-act="ivsman" data-t="${esc(t.id)}">점수 입력</button></td></tr>`; }).join('')||'<tr><td colspan="5" class="muted small">조건에 맞는 강사가 없습니다.</td></tr>'}
   </tbody></table></div>${L.length>300?`<div class="small muted">앞의 300명만 보입니다. 찾기로 좁혀 주세요.</div>`:''}</div>`; }
function ivRegView(){ const T=S.instructors.filter(t=>!t.asstOnly), nNo=T.filter(t=>!tIvScore(t)).length, ow=ivoWaitN();
  return `<section class="panel ivreg" aria-labelledby="ivreg-h"><div class="ivreg-hd"><h2 class="ivh2" id="ivreg-h">기존 점수 등록</h2><span class="ivreg-sum">등록 요청 <b class="${ow?'lv-crit':''}">${ow}</b>명 · 강사 명단 ${T.length}명 중 점수 없음 <b class="${nNo?'lv-crit':''}">${nNo}</b>명</span></div>
   <div class="ivreg-up"><button class="btn pri" type="button" data-act="ivsup">엑셀 업로드</button><input id="ivs-file" type="file" accept=".xlsx,.xls,.csv" hidden tabindex="-1" aria-hidden="true"><button class="btn" type="button" data-act="ivtplx">일괄 등록 양식 다운로드</button>
    <div class="ivreg-upt"><b>엑셀 한 파일로 등록 요청과 강사 명단 점수를 함께 등록합니다</b><span class="small muted">열: 이름 · 휴대폰 · 면접일 · 기관 · 심사위원 · 직위 · 문항별 점수 · 합계 · 의견 (심사위원 한 명이 한 줄)</span></div></div>
   ${ivImpPv()}${ivoSec()}<hr class="ivreg-hr">${ivRosterSec(T)}</section>`; }
function ivSAct(a,el){ const U=S.ui, D=U.ivSc;
  switch(a){
    case 'ivoscore': U.ivoSc={k:el.dataset.v,date:'',total:'',judge:''}; U.ivoNo=''; ivoFocus('#ivo-date'); return true;
    case 'ivono': U.ivoNo=el.dataset.v; U.ivoSc=null; ivoFocus('[data-act="ivonook"]'); return true;
    case 'ivox': { if(U.ivoBusy) return; const k=(U.ivoSc&&U.ivoSc.k)||U.ivoNo, was=U.ivoSc?'ivoscore':'ivono'; U.ivoNo=''; U.ivoSc=null; if(k) ivoFocus(`[data-act="${was}"][data-v="${CSS.escape(k)}"]`); return true; }
    case 'ivosave': { const g=i=>(document.getElementById(i)||{}).value||'', sc={date:g('ivo-date'),total:g('ivo-total'),judge:g('ivo-judge').trim()}; if(U.ivoSc) Object.assign(U.ivoSc,sc);
      if(!sc.date){ toast('면접일을 넣어 주세요'); return; } if(sc.total===''||isNaN(+sc.total)){ toast('면접 점수를 숫자로 넣어 주세요'); return; } if(+sc.total<0||+sc.total>100){ toast('점수는 0~100 사이로 넣어 주세요'); return; }
      ivoRun(el.dataset.v,'score',{date:sc.date,total:+sc.total,judge:sc.judge}); return; }
    case 'ivonook': ivoRun(el.dataset.v,'none'); return;
    case 'ivoundo': { if(!confirm('「기록 없음」을 되돌릴까요? 다시 결과 등록을 기다리는 강사로 돌아갑니다.')) return; ivoRun(el.dataset.v,'undo'); return; }
    case 'ivsc': { const x=ivFind(el.dataset.v); if(x) ivScOpenApp(x); return true; }
    case 'ivrsopen': U.ivRsOpen=U.ivRsOpen===el.dataset.v?'':el.dataset.v; ivoFocus(`[data-act="ivrsopen"][data-v="${CSS.escape(el.dataset.v)}"]`); return true;
    case 'ivdec': { const x=ivFind(el.dataset.v), v=el.dataset.s; if(!x||U.ivDecBusy) return; const cur=['pass','hold','fail'].includes(x.status)?x.status:'done'; if(v===cur) return;
      const p=ivSetStatus(x,v==='done'&&!Object.keys(x.scores||{}).length&&!['pass','hold','fail'].includes(x.status)?x.status:v); if(!p) return; U.ivDecBusy=x.id;
      p.finally(()=>{ U.ivDecBusy=''; render(); const b=document.querySelector(`[data-act="ivdec"][data-v="${CSS.escape(x.id)}"][data-s="${v}"]`); if(b) b.focus(); }); return true; }
    case 'ivrssort': U.ivRsSort=el.dataset.v; ivoFocus(`[data-act="ivrssort"][data-v="${CSS.escape(el.dataset.v)}"]`); return true;
    case 'ivjre': ivLoad(true); toast('평가 결과를 새로 불러옵니다'); return true;
    case 'ivrsxls': ivRsXls(); return false;
    case 'ivrsproxy': { const x=ivFind(el.dataset.v); if(x) ivScOpenApp(x); return true; }
    case 'ivsman': { const t=S.instructors.find(x=>x.id===el.dataset.t); if(!t) return; ivScOpenManual(t); U.ivTab='judge'; U.ivJdSub='reg'; if(route()!=='iv') goView('iv'); return true; }
    case 'ivsup': { const f=document.getElementById('ivs-file'); if(f) f.click(); return false; }   /* 「엑셀 업로드」: 키보드로도 누를 수 있게 단추로 두고 숨은 파일 칸을 엶 */
    case 'ivscx': U.ivSc=null; return true;
    case 'ivscdel': { if(!D||D.mode!=='app') return; const x=ivFind(D.aid), k=el.dataset.v; if(!x||!(x.scores||{})[k]) return; if(!confirm(`${x.name} · 심사위원 「${k}」 점수(${x.scores[k].total}점)를 지울까요?\n평균은 남은 심사위원 점수로 다시 계산됩니다.`)) return;
      D.memo=(document.getElementById('ivsc-memo')||{}).value??D.memo; const sc={...x.scores}; delete sc[k]; const o={...x,scores:sc,scoreDel:[k]};
      ivPut(o,`심사위원 「${k}」 점수를 지웠습니다`).then(()=>{ const y=ivFind(x.id); if(y) delete y.scoreDel; ivLoad(true); });
      if(String(D.judge||'').trim()===k){ D.items=D.items.map(()=>''); D.memo=''; } return true; }
    case 'ivscre': if(D) D.memo=(document.getElementById('ivsc-memo')||{}).value??D.memo; ivLoad(true); toast('심사위원 점수를 새로 불러옵니다'); return true;
    case 'ivsctodo': { const t=document.querySelector('.sx-it.todo'); if(t){ t.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); const b=t.querySelector('.sx-c'); if(b) b.focus({preventScroll:true}); } return false; }
    case 'ivlv': { if(!D) return; const i=+el.dataset.i, p=+el.dataset.p; D.items[i]=String(D.items[i])===String(p)?'':p; D.memo=(document.getElementById('ivsc-memo')||{}).value??D.memo; return true; }
    case 'ivscsave': { if(!D) return; D.memo=((document.getElementById('ivsc-memo')||{}).value||'').trim(); const tot=D.items.reduce((n,v)=>n+(+v||0),0);
      if(!D.items.some(v=>v!==''&&v!=null)){ toast('문항 점수를 골라 주세요'); return; }
      if(D.mode==='app'){ const x=ivFind(D.aid); if(!x) return; const jd=String(D.judge||'').trim(), jp=String(D.pos||'').trim(); if(!jd){ toast('심사위원 이름을 적어 주세요'); return; } ivJudgeSet(jd,jp); const o={...x,scores:{...(x.scores||{}),[jd]:{by:jd,pos:jp,items:D.items.slice(),total:tot,memo:D.memo,at:now()}}}; if(['applied','sent','ok','chg'].includes(o.status)) o.status='done'; ivPut(o,`${x.name} 심사표를 저장했습니다 · ${jd} ${tot}점`).then(()=>ivLoad(true)); if(D.inline){ const L=ivJList(), i=L.findIndex(y=>y.id===x.id), nx=el.dataset.next?(L.slice(i+1).find(y=>!(y.scores||{})[jd])||L[i+1]):null; if(nx){ U.ivJA=nx.id; ivScOpenApp(nx); U.ivSc.inline=true; window.scrollTo({top:0,behavior:'smooth'}); } else { ivScOpenApp(o); U.ivSc.inline=true; if(el.dataset.next) toast('그날 마지막 면접자입니다'); } return true; } }
      else { if(!D.date){ toast('면접일을 넣어 주세요'); return; } if(!String(D.judge||'').trim()){ toast('심사위원 이름을 적어 주세요'); return; } const F=ivForms().find(f=>f.id===D.fid)||{}; ivJudgeSet(D.judge.trim(),String(D.pos||'').trim()); ivImpSave([{tid:D.tid,src:'manual',org:D.org,date:D.date,judge:D.judge.trim(),pos:String(D.pos||'').trim(),items:D.items.slice(),total:tot,memo:D.memo,form:F.name||''}]); }
      U.ivSc=null; return true; }
    case 'ivtplx': ivTplX(); return false;
    case 'ivimpx': U.ivImp=null; return true;
    case 'ivimpon': { const I=U.ivImp; if(!I) return; const x=I.list.find(y=>String(y.k)===el.dataset.k); if(x&&x.tid&&!x.err) x.on=el.checked; return true; }
    case 'ivimpall': { const I=U.ivImp; if(!I) return; I.list.forEach(x=>{ if(x.tid&&!x.err) x.on=el.checked; }); return true; }
    case 'ivimpgo': { const I=U.ivImp; if(!I) return; const L=I.list.filter(x=>x.tid&&!x.err&&x.on); if(!L.length) return; const nc=L.filter(x=>x.mt!=='ok').length;
      if(!confirm(`체크한 ${L.length}건의 면접 점수를 등록할까요?${nc?`\n이 중 ${nc}건은 이름이나 휴대폰이 명단과 다른 줄입니다. 맞는 강사인지 확인하셨나요?`:''}`)) return; el.disabled=true; el.textContent='점수 등록 중…'; ivImpSave(L).then(()=>{ U.ivImp=null; render(); }); return false; }
    case 'ivsf': U.ivSF=el.dataset.v; return true;
    case 'ivsdel': { const t=S.instructors.find(x=>x.id===el.dataset.t), e=t&&(t.ivScores||[]).find(z=>z.id===el.dataset.v); if(!e) return; if(!confirm(`${t.name} · ${e.date||''} ${e.judge||''} 면접 점수를 지울까요?`)) return;
      if(!kitOnGas()){ t.ivScores=t.ivScores.filter(z=>z.id!==e.id); try{ save(); }catch(_){} return true; }
      run('adminIvScoreDel',ADMIN_KEY,t.id,e.id).then(d=>{ ivMergeInsts(d&&d.insts); toast('면접 점수를 지웠습니다'); render(); }).catch(err=>toast(ivErr(err))); return false; }
  }
  return null; }
document.addEventListener('change',e=>{ const t=e.target, U=S&&S.ui; if(!t||!U||U.role!=='admin') return;
  if(t.dataset.ivsc&&U.ivSc){ const k=t.dataset.ivsc; U.ivSc[k]=t.value;
    if(k==='judge'&&U.ivSc.mode==='app'){ const a=ivFind(U.ivSc.aid)||{}, m=(a.scores||{})[t.value.trim()]; const F=ivForms().find(f=>f.id===U.ivSc.fid)||{}; U.ivSc.items=(F.items||[]).map((_,i)=>m?(m.items||[])[i]??'':''); U.ivSc.memo=m?m.memo||'':''; render(); return; } if(k==='fid'){ const F=ivForms().find(f=>f.id===t.value); if(F) U.ivSc.items=(F.items||[]).map(()=>''); render(); } return; }
  if(t.id==='ivs-q'){ U.ivSQ=t.value; render(); return; }
  if(t.id==='ivs-file'){ const f=t.files[0]; t.value=''; if(!f) return; f.arrayBuffer().then(b=>{ try{ U.ivImp=ivImpParse(b,f.name); }catch(err){ toast(err.message); } render(); }); return; }
});
function viewCons(){
  if(!S.consCfg&&!csMine()){ S.consCfg=CS_DEF(); }
  if(!S.ui.stLoaded&&!S.ui.stLoading&&typeof statsLoad==='function') setTimeout(statsLoad,0);
  const M=csMine()?CS_MENU_ORG:CS_MENU, all=M.flatMap(g=>g[1]); let cur=S.ui.csTab==='judge'?'dash':S.ui.csTab; if(!all.some(x=>x[0]===cur)) cur=all[0][0]; locNote(cur,(all.find(x=>x[0]===cur)||[])[1]);
  const BD=csMine()?{}:csMenuBadge();
  const bd=k=>BD[k]&&BD[k][0]?`<span class="lb ${BD[k][1]||''}" title="${esc(BD[k][2]||'')}">${BD[k][0]}</span>`:'';
  const N=subNav(M,cur,'cstab','운영 점검 메뉴',bd);
  const body={dash:csDash,sum:csDash,judge:csJudge,mile:csMile,rep:csRep,gong:csGongV,gtpl:csGTplV,mygong:csMyGong,rule:csRule,mw:csMw}[cur]()+csAskModal();
  const right=cur==='dash'?csQSeg('dash',S.ui.csQ||csQNow()):'';
  return `<div class="stack noenh">${pageHead(csMine()?orgShort(csMine()):'사업 연도 '+csYear(),'운영 점검',right,N.grp)}${N.nav}${['dash','rep'].includes(cur)?stSyncBar():''}${body}</div>`; }
const csQSeg = (k,q) => `<div class="seg2" role="tablist">${[1,2,3,4].map(i=>`<button class="${q===i?'on':''}" data-act="csq" data-k="${k}" data-v="${i}" role="tab" aria-selected="${q===i}">${CS_QN[i]}</button>`).join('')}</div>`;
/* 제출 전 확인 창: 제출하면 고칠 수 없음을 한 번 더 확인 */
function csAskModal(){ const A=S.ui.csAsk; if(!A) return ''; const lab=A.k==='mile'?`${+(S.ui.csYm||csYm()).slice(5)}월 마일스톤 점검표`:`${CS_QN[A.q]} 운영 보고`;
  return `<div class="cs-modal" role="dialog" aria-modal="true" aria-label="제출 확인"><div class="cs-mbox stack" style="gap:12px">
   <h3 style="margin:0">${esc(lab)}를 제출할까요?</h3>
   ${csMine()?'<div class="notice bad small" style="margin:0"><b>제출한 뒤에는 직접 수정할 수 없습니다.</b><br>호서대가 확인한 뒤 미비한 점이 있으면 보완 요청을 보내며, 그때만 다시 고칠 수 있습니다.</div>':'<div class="notice info small" style="margin:0"><b>주관 대학(호서대) 제출입니다.</b><br>제출하면 바로 「확인 완료」로 기록됩니다. 고칠 일이 생기면 「확인 취소」 후 고쳐서 다시 확인하면 됩니다.</div>'}
   <ul class="small" style="margin:0;padding-left:18px;line-height:1.7"><li>빠진 항목이나 잘못 적은 숫자가 없는지</li><li>실적마다 근거 자료(증빙)를 갖추었는지</li><li>${A.k==='mile'?'해당 분기 마일스톤을 모두 입력했는지':'운영·강사연수·프로그램 개발·예산 집행·기타를 모두 입력했는지'}</li></ul>
   <label class="row small" style="gap:6px"><input type="checkbox" id="cs-askok" onchange="document.getElementById('cs-askgo').disabled=!this.checked"> 위 내용을 모두 확인했고, 제출 후에는 수정할 수 없음을 알고 있습니다.</label>
   <div class="row" style="gap:8px;justify-content:flex-end"><button class="btn" data-act="csaskno">다시 확인하기</button><button class="btn pri" id="cs-askgo" data-act="csaskgo" disabled>제출하기</button></div></div></div>`; }
const csKp = (v,t,c) => `<div class="cs-kp"><b class="${c||''}">${v}</b><span>${t}</span></div>`;
const csBar = p => `<div class="cs-bar"><div style="width:${Math.max(0,Math.min(100,p||0))}%" class="${p==null?'':p>=90?'b-g':p>=70?'b-y':'b-r'}"></div></div>`;
/* 종합 현황: 대학별 판정·진행·제출 상태 한 표 + 할 일 + 운영 보고 통합 표·양식 다운로드 (예전 「대학별 현황」 + 「제출 자료 통합」) */
function csMenuBadge(){ const U=CS_UNIVS(), ym=csYm(), q=csQNow(), t=csToday(), B={};
  const mWo=U.filter(o=>{ const D=csOrgR(o); return (D.sub||{})[ym]&&!(D.subOk||{})[ym]; }); if(mWo.length) B.mile=[mWo.length,'r',`${+ym.slice(5)}월 점검표 확인 대기: ${mWo.map(csUS).join(', ')}`];
  const rWo=U.filter(o=>{ const R=((csOrgR(o).rep||{})[q])||{}; return R.subAt&&!R.ok; }); if(rWo.length) B.rep=[rWo.length,'r',`${CS_QN[q]} 운영 보고 확인 대기: ${rWo.map(csUS).join(', ')}`];
  const gL=csGong().filter(g=>g.reply&&g.due&&g.due<t).reduce((a,g)=>a+(g.rc||[]).filter(r=>!r.rep&&!r.ex).length,0); if(gL) B.gong=[gL,'r'];
  const D=mwDB(); if(D.loaded){ const n=mwAll().filter(x=>x.status!=='done').length; if(n) B.mw=[n,'']; }
  return B; }
/* 종합 현황 · 판정: 단계 탭(대학별 현황 / 점검표 미제출 / 보고 미제출 / 판정 전) */
function csDash(){ const q=S.ui.csQ||csQNow(), U=CS_UNIVS(), ym=csYm(), t=csToday(), due=csMileDueOf(ym);
  const noM=U.filter(o=>!(csOrgR(o).sub||{})[ym]), noR=U.filter(o=>!(((csOrgR(o).rep||{})[q])||{}).subAt), jd=((((S.consJudge||{})[q]||{})._meta)||{}).date;
  const D=[{k:'all',t:'대학별 현황',g:'보기',n:U.length,u:'개교'},
    {k:'mile',t:'점검표 미제출',g:`${+ym.slice(5)}월`,n:noM.length,u:'개교',st:noM.length?'now':'done'},
    {k:'rep',t:'보고 미제출',g:CS_QN[q],n:noR.length,u:'개교',st:noR.length?'now':'done'},
    {k:'judge',t:'판정 전',g:'운영위원회',n:jd?0:U.length,u:'개교',st:jd?'done':'now'}];
  const cur=(S.ui.stg||{}).cons_dash||'all', d=D.find(x=>x.k===cur)||D[0], [bd,tn]=stageBadge(d);
  const stM=o=>{ const R=csOrgR(o), sb=(R.sub||{})[ym]; return sb?((R.subOk||{})[ym]?'<span class="chip ok">확인 완료</span>':'<span class="chip info">확인 대기</span>'):(R.subFix||{})[ym]?'<span class="chip warn">보완 요청</span>':'<span class="chip">미제출</span>'; };
  const stR=o=>{ const R=((csOrgR(o).rep||{})[q])||{}; return R.subAt?(R.ok?'<span class="chip ok">확인 완료</span>':'<span class="chip info">확인 대기</span>'):R.fix?'<span class="chip warn">보완 요청</span>':'<span class="chip">미제출</span>'; };
  const tbl=(L,stf,tab,btn)=>`<div class="tw"><table><thead><tr><th>대학</th><th>상태</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>${L.map(o=>`<tr><td class="nowrap"><b>${esc(csUS(o))}대</b>${o===MY_ORG?' <span class="chip sm">주관</span>':''}</td><td>${stf(o)}</td><td style="text-align:right"><button class="btn sm" data-act="csgo" data-t="${tab}" data-v="${esc(o)}">${btn}</button></td></tr>`).join('')}</tbody></table></div>`;
  const ord=(L,no)=>no.concat(L.filter(o=>!no.includes(o)));
  let card;
  if(cur==='mile') card=stageCard({title:`${+ym.slice(5)}월 마일스톤 점검표`,badge:bd,tone:tn,desc:`마감 ${csFmtD(due)}${due<t?' · 지남':''} · 미제출 대학이 위에 보입니다`,body:noM.length?tbl(ord(U,noM),stM,'mile','점검표 열기'):stageDone('보고 미제출','cons_dash','rep')});
  else if(cur==='rep') card=stageCard({title:`${CS_QN[q]} 운영 보고`,badge:bd,tone:tn,desc:'미제출 대학이 위에 보입니다',body:noR.length?tbl(ord(U,noR),stR,'rep','운영 보고 열기'):stageDone('판정 전','cons_dash','judge')});
  else if(cur==='judge') card=stageCard({title:`${CS_QN[q]} 점검 · 판정`,badge:bd,tone:tn,desc:'위원회 날짜를 넣으면 이 단계가 완료로 바뀝니다',body:csJudge()});
  else card=stageCard({title:'대학별 현황',body:csDashAll()});
  return stageBar('cons_dash',D,cur)+card; }
function csDashAll(){ const q=S.ui.csQ||csQNow(), U=CS_UNIVS(), t=csToday(), ym=csYm(), pc=(a,b)=>b?Math.round(a/b*1000)/10+'%':'-';
  const st=U.map(o=>({o,a:csAuto(o,q),g:csGoal(o,q),p:csProg(o,q),b:csBud(o,q),fin:csFinal(o,q)}));
  const lateG=csGong().filter(g=>g.reply&&g.due&&g.due<t).reduce((a,g)=>a+(g.rc||[]).filter(r=>!r.rep&&!r.ex).length,0);
  const cnt=k=>st.filter(x=>x.fin===k).length;
  const stR=o=>{ const R=((csOrgR(o).rep||{})[q])||{}; return R.subAt?(R.ok?'<span class="chip ok">확인 완료</span>':'<span class="chip info">확인 대기</span>'):R.fix?'<span class="chip warn">보완 요청</span>':'<span class="chip">미제출</span>'; };
  const stM=o=>{ const D=csOrgR(o), sb=(D.sub||{})[ym]; return sb?((D.subOk||{})[ym]?'<span class="chip ok">확인 완료</span>':'<span class="chip info">확인 대기</span>'):(D.subFix||{})[ym]?'<span class="chip warn">보완 요청</span>':'<span class="chip">미제출</span>'; };
  const todo=[]; csGong().forEach(g=>{ if(!g.reply||!g.due) return; const left=(g.rc||[]).filter(r=>!r.rep&&!r.ex); if(left.length) todo.push({d:g.due,who:left.map(r=>shortSch(r.name).replace('대학교','대')).join(' · '),t:g.title,late:g.due<t,id:g.id,n:`회신 ${(g.rc||[]).length-left.length}/${(g.rc||[]).length}`}); });
  const nos=U.filter(o=>!(csOrgR(o).sub||{})[ym]);
  /* 검사할 제출 건: 대학이 제출했지만 호서대가 아직 「제출 완료 확인」 하지 않은 점검표 · 운영 보고 */
  const us=o=>csUS(o)+'대', grp={};
  U.forEach(o=>{ const D=csOrgR(o);
    Object.keys(D.sub||{}).filter(m=>/^\d{4}-\d{2}$/.test(m)).forEach(m=>{ const at=(D.sub||{})[m]; if(at&&!(D.subOk||{})[m]){ const k='m'+m; (grp[k]=grp[k]||{d:String(at).slice(0,10),who:[],t:`${+m.slice(5)}월 마일스톤 점검표 검토`,go:o,tab:'mile',ym:m}); grp[k].who.push(us(o)); if(String(at).slice(0,10)<grp[k].d) grp[k].d=String(at).slice(0,10); } });
    Object.keys(D.rep||{}).filter(qq=>/^[1-4]$/.test(qq)).forEach(qq=>{ const R=(D.rep||{})[qq]||{}; if(R.subAt&&!R.ok){ const k='r'+qq; (grp[k]=grp[k]||{d:String(R.subAt).slice(0,10),who:[],t:`${CS_QN[qq]} 운영 보고 검토`,go:o,tab:'rep',q:+qq}); grp[k].who.push(us(o)); if(String(R.subAt).slice(0,10)<grp[k].d) grp[k].d=String(R.subAt).slice(0,10); } }); });
  Object.values(grp).forEach(x=>todo.push({d:x.d,sub:1,who:x.who.join(' · '),t:x.t,go:x.go,tab:x.tab,ym:x.ym,q:x.q,n:`확인 대기 ${x.who.length}`}));
  todo.sort((a,b)=>a.d.localeCompare(b.d));
  const V={}; U.forEach(o=>{ V[o]=CS_OPROWS.map(([g,per])=>csOpVal(o,q,g,per)); });
  const rowT=i=>U.reduce((tt,o)=>({cls:tt.cls+V[o][i].cls,ses:tt.ses+V[o][i].ses,stu:tt.stu+V[o][i].stu}),{cls:0,ses:0,stu:0}), G=CS_OPROWS.map((_,i)=>rowT(i)).reduce((tt,x)=>({cls:tt.cls+x.cls,ses:tt.ses+x.ses,stu:tt.stu+x.stu}),{cls:0,ses:0,stu:0});
  const sumO=(o,k)=>V[o].reduce((a,x)=>a+x[k],0), rate=p=>`<div class="cs-rate1">${csBar(p)}<b class="${csRateC(p)}">${p==null?'-':p+'%'}</b></div>`;
  return `<div class="cs-kps">${csKp(U.length+'개교','참여대학')}${csKp(`${cnt('g')} · ${cnt('y')} · ${cnt('r')}`,'Green · Yellow · Red')}${csKp(CS_MILES.filter(d=>d[1]<=Math.min(q,csMileQ())&&csMCnt(d)).length+'개','누적 예정 마일스톤')}${csKp(lateG+'건','기한 지난 미회신 공문',lateG?'lv-crit':'')}</div>
   <div class="panel stack" style="gap:8px"><div class="row between" style="flex-wrap:wrap;gap:8px"><b>대학별 현황</b><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm pri" data-act="csxls-rep" data-q="${q}">운영 보고 다운로드 (한글)</button><button class="btn sm pri" data-act="csxls-mile" data-q="${q}">마일스톤 점검표 다운로드 (한글)</button><button class="btn sm" data-act="csxls-rep" data-q="${q}" data-f="x">운영 보고 엑셀</button>${qt(['운영 보고: 통합 1개 + 대학별 5개를 ZIP 하나로','마일스톤 점검표: 통합은 엑셀, 대학별은 한글','대학 이름을 누르면 그 대학 마일스톤 점검표로 이동'])}</div></div>
    ${!S.ui.stLoaded?'<div class="small muted">운영 통계 자료를 불러오는 중이라 목표 달성률이 잠시 비어 있을 수 있습니다.</div>':S.ui.stCached&&S.ui.stLoading?'<div class="small muted">지난번 받은 통계로 보여 주는 중 · 최신 자료 확인 중…</div>':''}
    <div class="tw"><table class="cs-ut"><thead><tr><th>대학</th><th>판정</th><th>목표 달성률</th><th>사업 진행률</th><th>예산 집행률</th><th>성실도</th><th>${+ym.slice(5)}월 점검표</th><th>운영 보고</th><th>대학별 양식</th></tr></thead><tbody>
     ${st.map(x=>`<tr><td class="nowrap"><button class="lnk" data-act="csgo" data-v="${esc(x.o)}"><b>${esc(csUS(x.o))}대</b></button>${x.o===MY_ORG?' <span class="chip sm">주관</span>':''}</td><td>${csSig(x.fin)}</td><td>${rate(x.g.p)}</td><td>${rate(x.p.p)}<div class="small muted">${x.p.done}/${x.p.need}</div></td><td>${rate(x.b.p)}</td><td><span class="chip ${x.a.P.score<csCfg().cut?'x':''}">${x.a.P.score}점</span></td><td>${stM(x.o)}</td><td>${stR(x.o)}</td><td class="nowrap small"><button class="lnk" data-act="csxls-rep" data-q="${q}" data-o="${esc(x.o)}">운영 보고</button> · <button class="lnk" data-act="csxls-mile" data-q="${q}" data-o="${esc(x.o)}">마일스톤</button></td></tr>`).join('')}</tbody></table></div></div>
   <div class="panel stack" style="gap:6px"><b>할 일 <span class="small muted" style="font-weight:400">공문 회신 · 제출 건 검토 · 날짜 순</span></b>
    ${todo.length?`<div class="tw"><table><thead><tr><th>기한 · 제출일</th><th>대상</th><th>내용</th><th>상태</th></tr></thead><tbody>${todo.map(x=>`<tr><td class="nowrap">${csFmtD(x.d)}${x.sub?' <span class="small muted">제출</span>':''}${x.late?' <span class="lv-crit small">지남</span>':''}</td><td class="small">${esc(x.who)}</td><td>${x.id?`<button class="lnk" data-act="csgopen" data-id="${x.id}">${esc(x.t)}</button>`:x.go?`<button class="lnk" data-act="csgo" data-v="${esc(x.go)}" data-t="${x.tab}"${x.ym?` data-ym="${x.ym}"`:''}${x.q?` data-q="${x.q}"`:''}>${esc(x.t)}</button>`:esc(x.t)}</td><td><span class="chip ${x.late?'x':''}">${esc(x.n)}</span></td></tr>`).join('')}</tbody></table></div>`:'<div class="small muted">회신을 기다리는 공문이나 검토할 제출 건이 없습니다.</div>'}</div>
   <div class="panel stack" style="gap:8px"><b>운영 보고 통합 · 1. 프로그램 운영</b>
    <div class="tw"><table class="small"><thead><tr><th rowspan="2" colspan="2">운영 시기</th><th colspan="${U.length}">학급수(개)</th><th colspan="${U.length}">차시(차시)</th><th colspan="${U.length}">인원(명)</th><th rowspan="2">비중(학급)</th><th rowspan="2">비중(차시)</th></tr><tr>${[0,1,2].map(()=>U.map(o=>`<th>${esc(csUS(o))}</th>`).join('')).join('')}</tr></thead><tbody>
     ${CS_OPROWS.map(([g,per],i)=>{ const tt=rowT(i); return `<tr>${i%4===0?`<td rowspan="4"><b>${g}</b></td>`:''}<td>${per}</td>${['cls','ses','stu'].map(k=>U.map(o=>`<td class="num">${V[o][i][k]||''}</td>`).join('')).join('')}<td class="num">${pc(tt.cls,G.cls)}</td><td class="num">${pc(tt.ses,G.ses)}</td></tr>`; }).join('')}
     <tr class="cs-qh"><td colspan="2">합계</td>${['cls','ses','stu'].map(k=>U.map(o=>`<td class="num">${sumO(o,k).toLocaleString()}</td>`).join('')).join('')}<td class="num">100%</td><td class="num">100%</td></tr></tbody></table></div></div>
   <div class="panel stack" style="gap:8px"><b>운영 보고 통합 · 2. 강사연수 · 4. 예산 집행</b>
    <div class="tw"><table class="small"><thead><tr><th>대학</th><th>내부 목표/참여</th><th>외부 목표/참여</th><th>연수 비율</th><th>예산액(원)</th><th>지출액(원)</th><th>집행률</th></tr></thead><tbody>${U.map(o=>{ const T=((((csOrgR(o).rep||{})[q])||{}).train)||{}, g=k=>+(T[k]||{}).goal||0, tg=k=>+(T[k]||{}).got||0, b=csBud(o,q), tp=csPct(tg('in')+tg('out'),g('in')+g('out')); return `<tr><td>${esc(csUS(o))}</td><td>${g('in')}/${tg('in')}</td><td>${g('out')}/${tg('out')}</td><td class="${csRateC(tp)}">${tp==null?'-':tp+'%'}</td><td class="num">${b.b.toLocaleString()}</td><td class="num">${b.s.toLocaleString()}</td><td class="${csRateC(b.p)}">${b.p==null?'-':b.p+'%'}</td></tr>`; }).join('')}</tbody></table></div></div>`; }

/* 심사표 점수 칸: 문항마다 하나만 고르는 묶음. 방향키로 옆 칸을 고르고, 다시 그린 뒤에도 그 칸에 초점 (11.408) */
document.addEventListener('keydown',e=>{ const b=e.target&&e.target.closest&&e.target.closest('.sx-c'); if(!b||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
  const L=[...b.parentNode.querySelectorAll('.sx-c')], k=L.indexOf(b), n=L[(k+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+L.length)%L.length]; e.preventDefault();
  const i=n.dataset.i, p=n.dataset.p, D=S.ui.ivSc; if(!D) return; D.memo=(document.getElementById('ivsc-memo')||{}).value??D.memo; D.items[+i]=+p; render();
  const f=document.querySelector(`.sx-c[data-i="${i}"][data-p="${CSS.escape(p)}"]`); if(f) f.focus(); });
document.addEventListener('change',e=>{ const t=e.target; if(t&&t.dataset&&t.dataset.ivqall){ const D=S.ui.ivSc; if(D) D.memo=(document.getElementById('ivsc-memo')||{}).value??D.memo; S.ui.ivQAll=t.checked; render(); } });
