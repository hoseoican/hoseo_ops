/* ===== 교구재 예산 산정: 사업 · 시기 · 학교/학교밖마다 따로 저장 (S.kitBudget[사업|시기|대상])
 * 매칭 전(추정): 학급마다 반납 품목 세트까지 새로 사는 것으로 · 강사 배치 후(확정): 반납 세트는 프로그램별 강사 수, 소모품은 학급 수
 * 방식: 프로그램별 예산 직접 입력 / 전체 예산 + 배분 비율(프로그램별 또는 분야별, 비우면 똑같이) */
const KB_DEF = () => ({total:'',stu:20,std:'',when:'pre',mode:'total',basis:'prog',ratio:{},fratio:{},alloc:{},excl:{}});
const kbKey = () => `${curBiz()}|${curSK()}|${S.ui.kbOut?'out':'school'}`;
const kbCfg = () => ({...KB_DEF(),...(((S.kitBudget||{})[kbKey()])||{})});
function kbSet(patch){ const k=kbKey(), c={...kbCfg(),...patch}; S.kitBudget={...(S.kitBudget||{}),[k]:c}; try{ save(); }catch(_){} }
const kbN = v => { const n=+String(v??'').replace(/[^\d.]/g,''); return isFinite(n)?n:0; };
const kbW = n => Math.round(n).toLocaleString();
function kbProgs(stu){ const IT=kitItems(), by={}; IT.forEach(x=>{ (by[x.pk]=by[x.pk]||[]).push(x); });
  const out=S.ui.kbOut;
  return Object.keys(by).map(pk=>{ const p=progInSeason(pk); if(!p) return null; const L=by[pk].filter(x=>kitBuyOn(x,p)), one=x=>(+x.price||0)*Math.ceil(kitNeedOne(x,stu)/(+x.pack||1));
    const ret=L.filter(x=>x.ret).reduce((a,x)=>a+one(x),0), con=L.filter(x=>!x.ret).reduce((a,x)=>a+one(x),0);
    const sel=kitSel(p), ses=sel?sel.size:Math.max(0,...by[pk].map(x=>Math.max(0,...(kitSesNums(x.ses)||[0])))), rows=matchRows().filter(r=>r.prog===p.key&&r.status!=='cancel'&&isOut(r)===!!out);
    const asg=rows.filter(r=>r.inst), insts=new Set(asg.map(r=>r.inst));
    return {pk,p,name:p.name,field:p.field||'기타',ret,con,per:ret+con,ses,rows:rows.length,asg:asg.length,insts:insts.size,noPrice:by[pk].some(x=>kitBuyOn(x,p)&&(x.price===''||x.price==null))}; }).filter(Boolean).sort((a,b)=>fieldCmp(a.field,b.field)||a.name.localeCompare(b.name,'ko')); }
/* 전체 예산 배분: 프로그램별 비율 또는 분야별 비율(분야 안 프로그램은 똑같이). 비어 있으면 똑같이 */
function kbShares(P,c){ const sh={};
  if(c.basis==='field'){ const F=[...new Set(P.map(x=>x.field))].sort(fieldCmp), fr=F.map(f=>kbN(c.fratio[f])), fs=fr.reduce((a,b)=>a+b,0);
    F.forEach((f,i)=>{ const inF=P.filter(x=>x.field===f), w=fs?fr[i]/fs:1/F.length; inF.forEach(x=>sh[x.pk]=w/inF.length); }); return {sh,sum:fs,keys:F}; }
  const r=P.map(x=>kbN(c.ratio[x.pk])), s=r.reduce((a,b)=>a+b,0); P.forEach((x,i)=>sh[x.pk]=s?r[i]/s:1/P.length); return {sh,sum:s,keys:P.map(x=>x.pk)}; }
function kbRows(){ const c=kbCfg(), stu=Math.max(1,kbN(c.stu)||20), A=kbProgs(stu), ex=c.excl||{}, P=A.filter(x=>!ex[x.pk]), total=kbN(c.total), S0=P.length?kbShares(P,c):{sh:{},sum:0,keys:[]}, std=kbN(c.std);
  return {c,stu,P,A,total,std,S0,off:A.filter(x=>ex[x.pk]),L:P.map(x=>{ const alloc=c.mode==='prog'?kbN(c.alloc[x.pk]):total*S0.sh[x.pk], unit=x.per&&x.ses?x.per/stu/x.ses:0;
    const fix=x.ret*x.insts+x.con*x.asg, est=x.per*x.asg;
    return {...x,alloc,unit,can:x.per?Math.floor(alloc/x.per):0,fix,est,over:std&&unit>std}; })}; }
function kitBudgetPanel(){ const U=S.ui, R=kbRows(), {c,L,total,std}=R, pre=c.when!=='post', mode=c.mode, field=c.basis==='field';
  const seg=(k,v,l)=>`<button class="${c[k]===v?'on':''}" data-act="kbset" data-k="${k}" data-v="${v}">${l}</button>`;
  const sumAlloc=L.reduce((a,x)=>a+x.alloc,0), sumRows=L.reduce((a,x)=>a+x.rows,0), sumCan=L.reduce((a,x)=>a+x.can,0), sumFix=L.reduce((a,x)=>a+x.fix,0), sumEst=L.reduce((a,x)=>a+x.est,0), sumAsg=L.reduce((a,x)=>a+x.asg,0), sumIns=L.reduce((a,x)=>a+x.insts,0);
  const budget=mode==='prog'?sumAlloc:total, unitTd=x=>`<td class="${x.over?'lv-crit':''}">${x.unit?kbW(x.unit):'-'}</td>`;
  const inN=(attr,v,w)=>`<input ${attr} value="${esc(v===''||v==null?'':v)}" inputmode="numeric" style="width:${w||110}px;text-align:right">`;
  const fields=[...new Set(L.map(x=>x.field))];
  const head=`<div class="panel stack"><div class="row between" style="gap:8px;flex-wrap:wrap"><div><h3>교구재 예산 산정</h3><div class="small muted">${esc(bizName())} · ${esc(season().name)} · 사업과 시기는 맨 위에서 바꿉니다. 설정은 사업 · 시기 · 학교/학교밖마다 따로 저장됩니다.</div></div><button class="btn sm" data-act="kbxls">엑셀 내려받기</button></div>
    <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><span class="st-seg"><button class="${U.kbOut?'':'on'}" data-act="kbout" data-v="">학교</button><button class="${U.kbOut?'on':''}" data-act="kbout" data-v="1">학교밖</button></span>
     <label class="ftog">학급 인원 ${inN('data-kb="stu"',c.stu,56)}명</label><label class="ftog">1인 1차시 기준 단가 ${inN('data-kb="std"',c.std,80)}원</label></div>
    <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><span class="small muted">시점</span><span class="st-seg">${seg('when','pre','매칭 전 · 추정')}${seg('when','post','강사 배치 후 · 확정')}</span>
     <span class="small muted">예산 기준</span><span class="st-seg">${seg('mode','total','전체 예산')}${seg('mode','prog','프로그램별 예산')}</span>
     ${mode==='total'?`<label class="ftog">전체 예산 ${inN('data-kb="total"',c.total?kbW(kbN(c.total)):'',130)}원</label><span class="small muted">배분 기준</span><span class="st-seg">${seg('basis','prog','프로그램별 비율')}${seg('basis','field','분야별 비율')}</span>`:''}</div>
    ${mode==='total'&&field?`<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><span class="small muted">분야별 비율(%)</span>${fields.map(f=>`<label class="ftog">${esc(f)} ${inN(`data-kbf="${esc(f)}"`,c.fratio[f]??'',52)}</label>`).join('')}<span class="small ${R.S0.sum&&R.S0.sum!==100?'lv-warn':'muted'}">합계 ${R.S0.sum||'비움 = 똑같이'}${R.S0.sum&&R.S0.sum!==100?' · 100이 아니어도 비율대로 나눔':''}</span></div>`:''}
    <details class="kbpick" ${U.kbPick?'open':''}><summary data-act="kbpick"><b>산출할 프로그램</b> <span class="small muted">${R.P.length} / ${R.A.length}개 선택${R.off.length?` · 뺀 프로그램: ${R.off.map(x=>esc(x.name)).join(', ')}`:''}</span></summary>
     <div class="row small" style="gap:8px;margin:6px 0"><button class="lnk" data-act="kbex" data-v="all">모두 선택</button><button class="lnk" data-act="kbex" data-v="none">모두 해제</button>${[...new Set(R.A.map(x=>x.field))].map(f=>`<button class="lnk" data-act="kbex" data-v="f:${esc(f)}">${esc(f)}만</button>`).join('')}</div>
     <div class="kbpl">${R.A.map(x=>`<label><input type="checkbox" data-kbex="${esc(x.pk)}" ${(c.excl||{})[x.pk]?'':'checked'}> ${esc(x.name)} <span class="small muted">${esc(x.field)} · 운영 ${x.rows}학급</span></label>`).join('')}</div></details>
    <div class="small muted">${pre?'매칭 전: 강사를 모르니 학급마다 반납 품목 세트까지 새로 사는 것으로 계산합니다.':'강사 배치 후: 같은 강사가 맡은 학급은 반납 세트를 한 번만 셉니다(구매 견적과 같은 방식). 소모품은 학급 수만큼.'} 1인 1차시 = 학급당 교구재 ÷ 학급 인원 ÷ 운영 차시</div></div>`;
  if(!R.A.length) return head+`<div class="panel muted">이 사업 · 시기에 교구재 기준표가 있는 프로그램이 없습니다. 「교구재 기준표」에서 품목을 먼저 올려 주세요.</div>`;
  if(!L.length) return head+`<div class="panel muted">산출할 프로그램을 하나 이상 골라 주세요.</div>`;
  const kpi=pre?[['이번 시기 운영 학급',`${sumRows}학급`,'운영안 학급 수(취소 제외)'],['필요 교구재(추정)',`${kbW(L.reduce((a,x)=>a+x.per*x.rows,0))}원`,'학급당 × 운영 학급'],['예산',budget?`${kbW(budget)}원`:'-',mode==='prog'?'프로그램별 예산 합계':'전체 예산'],['예산으로 가능한 학급',`${sumCan}학급`,`운영 학급 대비 ${sumCan-sumRows>=0?'+':''}${sumCan-sumRows}`]]
    :[['배치된 학급 · 강사',`${sumAsg}학급 · ${sumIns}명`,'강사가 정해진 학급'],['확정 금액',`${kbW(sumFix)}원`,`매칭 전 추정 ${kbW(sumEst)}원`],['절감',`${kbW(sumEst-sumFix)}원`,'반납 세트를 강사별로 한 번만 산 효과'],['예산 대비',budget?`${budget-sumFix>=0?'':'−'}${kbW(Math.abs(budget-sumFix))}원 ${budget-sumFix>=0?'남음':'넘음'}`:'-',budget?`${Math.round(sumFix/budget*100)}% 사용`:'예산을 넣어 주세요']];
  const kpis=`<div class="kbk">${kpi.map(([a,b,d],i)=>`<div class="kbm ${!pre&&i===3&&budget&&budget<sumFix?'bad':''}"><span>${a}</span><b>${b}</b><i>${d}</i></div>`).join('')}</div>`;
  const tbl=pre?`<table class="noenh kbt"><thead><tr><th>프로그램</th><th>분야</th><th>운영 차시</th><th>학급당 교구재</th><th>1인 1차시</th><th>운영 학급</th>${mode==='total'&&!field?'<th>비율(%)</th>':''}<th>${mode==='prog'?'배정 예산(입력)':'배분 예산'}</th><th>가능 학급</th></tr></thead><tbody>
     ${L.map(x=>`<tr><td><b>${esc(x.name)}</b>${x.noPrice?' <span class="small lv-warn">단가 없는 품목</span>':''}</td><td class="small">${esc(x.field)}</td><td>${x.ses||'-'}</td><td>${kbW(x.per)}</td>${unitTd(x)}<td>${x.rows}</td>${mode==='total'&&!field?`<td>${inN(`data-kbr="${esc(x.pk)}"`,c.ratio[x.pk]??'',56)}</td>`:''}<td>${mode==='prog'?inN(`data-kba="${esc(x.pk)}"`,c.alloc[x.pk]?kbW(kbN(c.alloc[x.pk])):'',120):kbW(x.alloc)}</td><td class="${x.rows&&x.can<x.rows?'lv-crit':x.can>x.rows?'lv-ok':''}"><b>${x.can}</b>${x.rows?` <span class="small">(${x.can-x.rows>=0?'+':''}${x.can-x.rows})</span>`:''}</td></tr>`).join('')}
     <tr class="kbsum"><td><b>합계</b></td><td></td><td></td><td></td><td></td><td><b>${sumRows}</b></td>${mode==='total'&&!field?`<td class="small ${R.S0.sum&&R.S0.sum!==100?'lv-warn':'muted'}">${R.S0.sum||'똑같이'}</td>`:''}<td><b>${kbW(sumAlloc)}</b>${mode==='total'&&total?` <span class="small muted">/ ${kbW(total)}</span>`:''}</td><td><b>${sumCan}</b></td></tr></tbody></table>`
    :`<table class="noenh kbt"><thead><tr><th>프로그램</th><th>배치 학급</th><th>강사</th><th>반납 세트 (강사 수)</th><th>소모품 (학급 수)</th><th>확정 금액</th><th>매칭 전 추정</th><th>1인 1차시</th>${budget?'<th>배정 예산</th><th>예산 대비</th>':''}</tr></thead><tbody>
     ${L.filter(x=>x.asg||x.alloc).map(x=>{ const d=x.alloc-x.fix, cut=d<0&&x.con?Math.ceil(-d/x.con):0; return `<tr><td><b>${esc(x.name)}</b></td><td>${x.asg}</td><td>${x.insts}</td><td>${x.ret?`${x.insts} × ${kbW(x.ret)}`:'-'}</td><td>${x.asg} × ${kbW(x.con)}</td><td><b>${kbW(x.fix)}</b></td><td class="muted">${kbW(x.est)}</td><td>${x.asg&&x.ses?kbW(x.fix/x.asg/R.stu/x.ses):'-'}</td>${budget?`<td>${kbW(x.alloc)}</td><td class="${d<0?'lv-crit':'lv-ok'}">${d<0?`−${kbW(-d)}${cut?` <span class="small">(약 ${cut}학급 줄여야)</span>`:''}`:`${kbW(d)} 남음`}</td>`:''}</tr>`; }).join('')||`<tr><td colspan="10" class="muted small">아직 강사가 배치된 학급이 없습니다.</td></tr>`}
     <tr class="kbsum"><td><b>합계</b></td><td><b>${sumAsg}</b></td><td><b>${sumIns}</b></td><td></td><td></td><td><b>${kbW(sumFix)}</b></td><td class="muted">${kbW(sumEst)}</td><td></td>${budget?`<td><b>${kbW(budget)}</b></td><td class="${budget<sumFix?'lv-crit':'lv-ok'}"><b>${budget<sumFix?'−':''}${kbW(Math.abs(budget-sumFix))}</b></td>`:''}</tr></tbody></table>`;
  return head+kpis+`<div class="panel"><div class="tw">${tbl}</div><div class="small muted" style="margin-top:6px">${pre?'가능 학급 = 배분(배정) 예산 ÷ 학급당 교구재(소수점 버림) · 괄호는 운영 학급 대비 · 학급당 교구재는 교구재 기준표의 「이번 시기 구매」 품목과 운영 차시로 계산':'예산 대비가 모자라면 소모품 기준으로 줄여야 할 학급 수를 대략 보여 줍니다(강사가 빠지면 반납 세트만큼 더 줄어듦)'}</div></div>`; }
function kbXlsx(){ const R=kbRows(), pre=R.c.when!=='post', H=pre?['프로그램','분야','운영 차시','학급당 교구재','1인 1차시','운영 학급','배분 예산','가능 학급']:['프로그램','배치 학급','강사','반납 세트 단가','소모품 단가','확정 금액','매칭 전 추정','배정 예산','예산 대비'];
  const rows=R.L.map(x=>pre?[x.name,x.field,x.ses,Math.round(x.per),Math.round(x.unit),x.rows,Math.round(x.alloc),x.can]:[x.name,x.asg,x.insts,Math.round(x.ret),Math.round(x.con),Math.round(x.fix),Math.round(x.est),Math.round(x.alloc),Math.round(x.alloc-x.fix)]);
  const wb=XLSX.utils.book_new(), ws=XLSX.utils.aoa_to_sheet([[`${bizName()} · ${season().name} · ${S.ui.kbOut?'학교밖':'학교'} · ${pre?'매칭 전 추정':'강사 배치 후 확정'} · 학급 인원 ${R.stu}명`],H].concat(rows)); ws['!cols']=H.map((h,i)=>({wch:i?14:22}));
  XLSX.utils.book_append_sheet(wb,ws,'예산 산정'); saveXlsx(wb,`교구재 예산 산정_${bizName()}_${season().name}_${S.ui.kbOut?'학교밖':'학교'}.xlsx`,{set textContent(v){ toast(v); }}); }
function kbAct(a,el){ const U=S.ui;
  switch(a){
    case 'kbset': kbSet({[el.dataset.k]:el.dataset.v}); return true;
    case 'kbout': U.kbOut=!!el.dataset.v; return true;
    case 'kbpick': U.kbPick=!U.kbPick; return;
    case 'kbex': { const R=kbRows(), v=el.dataset.v, ex={}; if(v==='none') R.A.forEach(x=>ex[x.pk]=true); else if(v.startsWith('f:')) R.A.forEach(x=>{ if(x.field!==v.slice(2)) ex[x.pk]=true; }); kbSet({excl:ex}); U.kbPick=true; return true; }
    case 'kbxls': kbXlsx(); return false;
  }
  return null; }
document.addEventListener('change',e=>{ const t=e.target, U=S&&S.ui; if(!t||!U||U.role!=='admin') return;
  if(t.dataset.kb){ kbSet({[t.dataset.kb]:t.dataset.kb==='total'?String(kbN(t.value)||''):t.value.replace(/[^\d.]/g,'')}); render(); return; }
  if(t.dataset.kbex){ const c=kbCfg(), ex={...(c.excl||{})}; if(t.checked) delete ex[t.dataset.kbex]; else ex[t.dataset.kbex]=true; kbSet({excl:ex}); U.kbPick=true; render(); return; }
  if(t.dataset.kbr){ const c=kbCfg(); kbSet({ratio:{...c.ratio,[t.dataset.kbr]:t.value.replace(/[^\d.]/g,'')}}); render(); return; }
  if(t.dataset.kbf){ const c=kbCfg(); kbSet({fratio:{...c.fratio,[t.dataset.kbf]:t.value.replace(/[^\d.]/g,'')}}); render(); return; }
  if(t.dataset.kba){ const c=kbCfg(); kbSet({alloc:{...c.alloc,[t.dataset.kba]:String(kbN(t.value)||'')}}); render(); return; }
});
/* 브라우저 자동 입력은 로그인 칸([data-login] 안)에서만. 나머지 칸(검색·입력)에 저장된 아이디가 들어가면 바로 지움 */
(function(){ if(typeof document==='undefined'||window.__afGuard) return; window.__afGuard=1;
  const st=document.createElement('style'); st.textContent='@keyframes afOn{from{outline-color:transparent}to{outline-color:transparent}}input:-webkit-autofill{animation:afOn 1ms}';
  (document.head||document.documentElement).appendChild(st);
  const off=el=>{ if(!el||el.closest('[data-login]')) return; const ty=(el.type||'').toLowerCase(); if(ty==='password'){ if(el.getAttribute('autocomplete')!=='new-password') el.setAttribute('autocomplete','new-password'); return; } if(!el.hasAttribute('autocomplete')||el.getAttribute('autocomplete')==='on') el.setAttribute('autocomplete','off'); };
  let tlT=0; const tlChk=()=>{ tlT=0; const g=id=>document.getElementById(id), n=g('tl-name'), ph=g('tl-phone'), pw=g('tl-pin'); if(!n||!ph) return; const bad=/관리자|admin/i.test(n.value+' '+ph.value)||(ph.value&&String(ph.value).replace(/\D/g,'').length<9); if(!bad) return; [n,ph,pw].forEach(el=>{ if(el&&el.value){ el.value=''; el.dispatchEvent(new Event('input',{bubbles:true})); } }); };
  document.addEventListener('animationstart',e=>{ if(e.animationName!=='afOn') return; const el=e.target; if(el&&el.closest&&el.closest('.tlog')){ if(!tlT) tlT=setTimeout(tlChk,60); return; } if(!el||el.closest('[data-login]')) return; if(el.value){ el.value=''; el.dispatchEvent(new Event('input',{bubbles:true})); } },true);
  document.addEventListener('focusin',e=>{ const el=e.target; if(el&&el.tagName==='INPUT') off(el); },true);
  const sweep=()=>document.querySelectorAll('input:not([data-af])').forEach(el=>{ el.setAttribute('data-af',''); off(el); });
  try{ new MutationObserver(sweep).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
  sweep(); })();
