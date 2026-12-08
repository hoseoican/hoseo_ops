/* ---------- 사전·사후 검사 짝짓기 ----------
   사전 · 사후 응답 엑셀(구글폼 내려받기 · 스캔 판독본)을 올리면 학생별로 짝을 짓고 변화 분석 엑셀을 만듭니다.
   자동 짝: 같은 분야 · 학교 · 프로그램 · 이름(앞 두 글자)이 사전과 사후에 한 명씩만 있을 때.
   확인 필요: 같은 이름이 여럿 · 한 글자 · 가린 이름 · 빈 이름 · 비슷한 이름. 사람이 고르고, 고르지 않은 응답은 학생별 분석에서 뺌(평균에는 넣음).
   저장: 고른 결과만 S.svPair[시기] = {사후 응답 표식: 사전 응답 표식 | '-'(짝 없음)}. 응답 자체는 저장하지 않으므로 엑셀을 다시 올리면 고른 결과가 그대로 이어짐. */
const SV_FIELDS=['창의과학','문화예술','체육','교과교육','기후환경','학교적응정서','인문사회'];
const SV_COMMON=['나는 여러 가지를 함께 배우면 재미있다.','나는 여러 가지 배운 것을 합쳐서 문제를 풀 수 있다.','나는 새롭고 특별한 생각을 할 수 있다.','나는 어려운 일을 끝까지 할 수 있다.','나는 친구와 이야기하며 생각을 나눌 수 있다.'];
const SV_ITEMS={
  '창의과학':['궁금한 게 있으면 알아내려고 노력한다.','활동을 시작 전에 무엇을 어떻게 할지 미리 생각할 수 있다.','새로운 내용을 배우는 것이 즐겁다.','과학이나 공학(컴퓨터, AI, 로봇 등)에 관심이 있다.','나는 배운 것을 생활에서 쓸 수 있다.'],
  '문화예술':['나는 공연이나 작품을 보는 것이 재미있다.','나는 새로운 문화와 예술 활동에 관심이 있다.','나는 친구와 함께 여러 활동을 하면 즐겁다.','나는 내 생각을 다양한 방법으로 표현할 수 있다.','나는 예술 작품을 만들 때 실수해도 다시 해본다.'],
  '체육':['나는 몸을 움직이는 것이 재미있다.','나는 친구들과 함께 공놀이, 줄넘기, 몸으로 표현하기 등을 하면 즐겁다.','나는 신체활동을 할 때 내가 할 수 있는 것보다 더 어려운 것에 도전한다.','나는 신체활동을 하고 나면 기분이 좋아진다.','나는 신체활동을 할 때 실수해도 다시 해본다.'],
  '교과교육':['공부할 목표를 스스로 정할 수 있다.','틀린 부분을 고쳐서 다시 해 볼 수 있다.','배운 것을 사용해 새로운 문제를 해결할 수 있다.','배운 것을 다양한 방법(말·글·그림·만들기)으로 표현할 수 있다.','활동에 재미를 느끼고, 열심히 참여할 수 있다.'],
  '기후환경(ESG)':['나는 에너지를 절약하는 방법을 알고 있다.','나는 환경을 지키기 위해 할 수 있는 일을 알고 있다.','환경을 지키는 방법을 글이나 그림으로 표현할 수 있다.','나는 환경을 지키는 일이 중요하다고 생각한다.','나는 환경 오염을 막고 싶다.'],
  '기후환경(동물과 식물)':['나는 식물이나 동물을 키우고 싶다.','나는 동물과 식물을 소중하게 여긴다.','나는 동물을 돌보는 방법을 알고 있다.','나는 식물을 키우는 방법을 알고 있다.','동물이나 식물을 키우면 기분이 좋다.'],
  '학교적응정서':['나는 내 기분을 잘 안다.','나는 장점이 많다.','학교에 있는 시간이 즐겁다.','학교에서 친구들과 사이좋게 지낸다.','학교에서 친구들과 함께 하는 활동이 재미있다.']};
/* 문항 양식: 기후환경은 ESG 환경탐험대 양식과 동물과 식물 양식 두 가지 */
const svForm = (field,progName) => field==='기후환경'?(/esg/i.test(String(progName||''))?'기후환경(ESG)':'기후환경(동물과 식물)'):field;
let SV_D={pre:null,post:null};
const svSea = () => (S.season||'')+'';
const svSaved = () => ((S.svPair||{})[svSea()])||{};
const svDec = () => ({...svSaved(),...(S.ui.svDraft||{})});
const svFieldRank = f => { const i=SV_FIELDS.indexOf(f); return i<0?99:i; };

/* 분야 찾기: 파일 이름 → 6번 문항 머리글 → 시스템 프로그램 분야 */
function svFieldByName(t){ t=String(t||'').replace(/\s/g,''); const L=[['창의과학','창의과학'],['문화예술','문화예술'],['체육','체육'],['교과','교과교육'],['기후환경','기후환경'],['학교적응','학교적응정서'],['정서','학교적응정서'],['인문사회','인문사회']]; const h=L.find(([k])=>t.includes(k)); return h?h[1]:''; }
function svFieldByItem(t){ t=String(t||'').replace(/[\s.\d]/g,''); if(t.length<4) return ''; for(const [f,L] of Object.entries(SV_ITEMS)){ if(L.some(x=>{ const y=x.replace(/[\s.]/g,''); return y.slice(0,8)===t.slice(0,8); })) return f.startsWith('기후환경')?'기후환경':f; } return ''; }
function svFieldByProg(name){ const p=typeof progLoose==='function'?progLoose(name):null; const f=String((p&&p.field)||'').replace(/\s/g,''); return SV_FIELDS.find(x=>f.startsWith(x.slice(0,4)))||''; }

/* 점수 칸: 1~5 정수만(「3.0」 「4점」 「2번」 허용). 확인불가 · 빈칸 · 소수는 무응답 */
function svVal(v){ if(typeof v==='number') return Number.isInteger(v)&&v>=1&&v<=5?v:null; const m=String(v??'').trim().match(/^([1-5])(\.0+)?\s*(점|번)?$/); return m?+m[1]:null; }
/* 이름: 앞 두 글자 기준. 가린 글자(* ○ ? ㅇ 같은 낱자) · 한 글자 · 빈칸은 따로 표시 */
const SV_MASK=/[*＊○●◯?？×_xX]|[ㄱ-ㅎㅏ-ㅣ]/;
function svNm(raw){ let t=String(raw??'').replace(/\s/g,''); if(/^(확인불가|판독불가|없음|none|null|-+)$/i.test(t)) t='';
  if(!t||SV_MASK.test(t[0])) return {k:'',f:'',kind:'none',show:t||'(빈칸)'};
  if(t.length===1) return {k:'',f:t,kind:'one',show:t};
  if(SV_MASK.test(t[1])) return {k:'',f:t[0],kind:'mask',show:t};
  return {k:t.slice(0,2),f:t[0],kind:'ok',show:t}; }
const svSch = s => String(s||'').replace(/\s/g,'').replace(/초등학교$/,'초').replace(/^(천안|아산)(?=.{2,}$)/,'');
const svPg = s => (typeof nkl==='function'?nkl(s):String(s||'').replace(/\s/g,'').toLowerCase())||String(s||'').replace(/\s/g,'');

function svParse(buf,fname,side){ const wb=XLSX.read(buf,{type:'array'});
  for(const sn of wb.SheetNames){ const A=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true,defval:''}); let hr=-1, ci=null;
    for(let i=0;i<Math.min(12,A.length);i++){ const h=(A[i]||[]).map(c=>String(c).replace(/\s/g,'')); const s=h.findIndex(c=>/학교명?$/.test(c)&&c.length<=8&&!/원본|파일/.test(c)), p=h.findIndex(c=>/프로그램/.test(c)), n=h.findIndex(c=>/이름|학생명/.test(c)); if(s>=0&&p>=0&&n>=0){ hr=i; ci={s,p,n}; break; } }
    if(hr<0) continue;
    const H=A[hr], f0=svFieldByName(fname)||svFieldByItem(H[ci.n+6]), rows=[]; let skip=0;
    for(let i=hr+1;i<A.length;i++){ const a=A[i]||[], sch=String(a[ci.s]??'').trim(), pg=String(a[ci.p]??'').trim();
      if(!sch&&!pg) continue;
      const q=Array.from({length:10},(_,j)=>svVal(a[ci.n+1+j]));
      if(!sch||!pg||/^none$/i.test(pg)||/평균|요약|구분|합계|^\d+건$/.test(sch)||q.every(v=>v==null)){ skip++; continue; }
      rows.push({sch,pg,raw:String(a[ci.n]??'').trim(),q,no:rows.length+1,field:f0||svFieldByProg(pg)||'기타'}); }
    if(!rows.length) continue;
    return {file:fname,sheet:sn,side,field:f0,rows,skip}; }
  throw new Error(`「${fname}」에서 학교명 · 프로그램명 · 이름 머리글을 찾지 못했습니다`); }

/* 응답 목록 만들기: 파일별 분야 고치기(S.ui.svFld[파일])를 반영하고 표식을 붙임 */
function svRows(side){ const F=SV_D[side]; if(!F) return []; const ov=S.ui.svFld||{}, out=[], seen={};
  F.forEach(x=>x.rows.forEach(r=>{ const field=ov[side+'|'+x.file]||r.field, nm=svNm(r.raw), base=[field,svSch(r.sch),svPg(r.pg),nm.show,r.q.map(v=>v||'0').join('')].join('|'); seen[base]=(seen[base]||0)+1;
    out.push({...r,field,nm,side,file:x.file,ck:field+'|'+svSch(r.sch)+'|'+svPg(r.pg),sig:base+'|'+seen[base]}); }));
  return out; }

function svMatch(){ if(!SV_D.pre||!SV_D.post) return null; const pre=svRows('pre'), post=svRows('post'), dec=svDec();
  /* 학급 맞추기: 프로그램 이름 표기가 달라 사후 학급이 사전에 없으면, 같은 분야 · 학교의 사전 학급이 하나뿐일 때 그 학급으로 봄 */
  const preCk=new Set(pre.map(r=>r.ck));
  post.forEach(r=>{ if(preCk.has(r.ck)) return; const head=r.ck.split('|').slice(0,2).join('|')+'|', c=[...preCk].filter(k=>k.startsWith(head)); if(c.length===1){ r.ck0=r.ck; r.ck=c[0]; } });
  const byCk=new Map(), G=k=>{ if(!byCk.has(k)) byCk.set(k,{pre:[],post:[]}); return byCk.get(k); };
  pre.forEach(r=>G(r.ck).pre.push(r)); post.forEach(r=>G(r.ck).post.push(r));
  const pairs=[], cases=[], postOnly=[], used=new Set();
  /* 1) 자동 짝 → 2) 남은 사후 응답마다 후보(같은 학급의 남은 사전 응답)를 모아 확인 필요로. 고른 결과(dec)는 확인 필요에만 적용 */
  byCk.forEach(g=>{ const cnt=(L,k)=>L.filter(x=>x.nm.kind==='ok'&&x.nm.k===k).length, rest=[];
    g.post.forEach(r=>{ if(r.nm.kind==='ok'&&cnt(g.pre,r.nm.k)===1&&cnt(g.post,r.nm.k)===1){ const p=g.pre.find(x=>x.nm.kind==='ok'&&x.nm.k===r.nm.k); used.add(p.sig); pairs.push({pre:p,post:r,how:'자동'}); } else rest.push(r); });
    const F=g.pre.filter(p=>!used.has(p.sig)), allPostK=new Set(g.post.filter(x=>x.nm.kind==='ok').map(x=>x.nm.k));
    rest.forEach(r=>{ const n=r.nm; let why='', C=[];
      if(n.kind==='ok'){ C=F.filter(p=>p.nm.kind==='ok'&&p.nm.k===n.k); if(C.length) why=`같은 이름 사전 ${C.length}명 · 사후 ${cnt(rest,n.k)}명`; else { C=F.filter(p=>((p.nm.kind==='one'||p.nm.kind==='mask')&&p.nm.f===n.f)||p.nm.kind==='none'||(p.nm.kind==='ok'&&p.nm.f===n.f&&!allPostK.has(p.nm.k))); why='이름이 똑같은 사전 응답 없음'; } }
      else if(n.kind==='none'){ C=F; why='사후 이름이 비어 있음'; }
      else { C=F.filter(p=>p.nm.f===n.f||p.nm.kind==='none'); why=n.kind==='one'?'사후 이름이 한 글자':'사후 이름 일부를 가림'; }
      if(C.length) cases.push({post:r,cand:C,why,pick:''}); else postOnly.push({r,why:'같은 학급에 맞는 사전 응답 없음'}); }); });
  /* 고른 결과 적용: 한 사전 응답은 한 번만. 이미 다른 칸에서 고른 사전 응답이면 무시 */
  cases.forEach(c=>{ const d=dec[c.post.sig]; if(!d) return; if(d==='-'){ c.pick='-'; return; } const p=c.cand.find(x=>x.sig===d); if(p&&!used.has(p.sig)){ used.add(p.sig); c.pick=d; pairs.push({pre:p,post:c.post,how:'직접'}); } });
  const preOnly=pre.filter(p=>!used.has(p.sig));
  return {pre,post,pairs,cases,postOnly,preOnly}; }

/* ---------- 화면 ---------- */
const svQs = q => q.map(v=>v||'·').join('');
function svCaseHtml(c,i,taken){ const r=c.post, ch=c.pick||'';
  return `<div class="sv-case${ch?' done':''}"><div class="sv-ch"><b>${esc(shortSch(r.sch))} · ${esc(r.pg)}</b><span class="small muted">${esc(r.field)}</span>${ch?'':`<span class="sv-why">${esc(c.why)}</span>`}</div>
   <div class="sv-row sv-post"><span class="sv-lb">사후 ${r.no}번</span><span>${esc(r.nm.show)} <span class="sv-qs">${svQs(r.q)}</span>${ch==='-'?' <span class="small muted">짝 없음으로 정함</span>':''}</span><button class="btn sm${ch==='-'?' pri':''}" data-act="svpick" data-i="${i}" data-q="${ch==='-'?'':'-'}">${ch==='-'?'되돌리기':'짝 없음'}</button></div>
   ${c.cand.map(p=>{ const on=ch===p.sig, busy=!on&&taken.has(p.sig); return `<div class="sv-row${on?' on':''}"><span class="sv-lb">사전 ${p.no}번</span><span>${esc(p.nm.show)} <span class="sv-qs">${svQs(p.q)}</span></span>${busy?'<span class="small muted">다른 학생과 짝</span>':`<button class="btn sm${on?' pri':''}" data-act="svpick" data-i="${i}" data-q="${on?'':esc(p.sig)}">${on?'짝 고름':'이 학생'}</button>`}</div>`; }).join('')}
</div>`; }

function svPanel(){ const U=S.ui, M=svMatch(), nf=side=>{ const F=SV_D[side]; return F?F.reduce((s,x)=>s+x.rows.length,0):0; };
  const up=(side,l)=>{ const F=SV_D[side]; return `<label class="sv-up${F?' has':''}"><input type="file" id="svf-${side}" accept=".xlsx,.xls" multiple hidden><span class="sv-upl">${l}</span>${F?`<span>엑셀 ${F.length}개 · ${nf(side).toLocaleString('ko-KR')}명</span><span class="lnk small">다시 올리기</span>`:'<span class="muted">응답 엑셀 올리기 (여러 개 가능)</span>'}</label>`; };
  const files=[...(SV_D.pre||[]),...(SV_D.post||[])], ov=U.svFld||{};
  const fileList=files.length?`<details class="sv-files"${U.svFiles?' open':''} data-uiopen="svFiles"><summary class="small">읽은 파일 ${files.length}개</summary><table class="noenh"><thead><tr><th>구분</th><th>파일</th><th>분야</th><th>응답</th><th>건너뛴 줄</th></tr></thead><tbody>${files.map(x=>{ const k=x.side+'|'+x.file, f=ov[k]||x.field||''; return `<tr><td>${x.side==='pre'?'사전':'사후'}</td><td class="small">${esc(x.file)}</td><td><select class="sv-fld" data-k="${esc(k)}"><option value="">${x.field?esc(x.field)+' (자동)':'프로그램별 자동'}</option>${SV_FIELDS.map(v=>`<option ${ov[k]===v?'selected':''}>${v}</option>`).join('')}</select></td><td class="mono">${x.rows.length}</td><td class="mono muted">${x.skip||''}</td></tr>`; }).join('')}</tbody></table></details>`:'';
  let body='';
  if(!M) body=`<div class="sempty" style="padding:28px 0"><div class="small muted">${SV_D.pre?'사후 응답 엑셀을 올리면 짝을 짓습니다.':SV_D.post?'사전 응답 엑셀을 올리면 짝을 짓습니다.':'사전 · 사후 응답 엑셀을 올려 주세요. 구글폼에서 내려받은 파일, 스캔 판독 파일 모두 읽습니다.'}</div></div>`;
  else { const decided=M.cases.filter(c=>c.pick), left=M.cases.length-decided.length, man=M.pairs.filter(p=>p.how==='직접').length, fv=U.svF||'', view=U.svV||'left';
    const fs=SV_FIELDS.filter(f=>M.cases.some(c=>c.post.field===f)), taken=new Set(M.cases.map(c=>c.pick).filter(v=>v&&v!=='-'));
    const L=M.cases.map((c,i)=>({c,i})).filter(({c})=>(!fv||c.post.field===fv)&&(view==='done'?!!c.pick:!c.pick)).sort((a,b)=>svFieldRank(a.c.post.field)-svFieldRank(b.c.post.field)||a.c.post.sch.localeCompare(b.c.post.sch,'ko'));
    const nDraft=Object.keys(U.svDraft||{}).length, sv=U.svSaving;
    body=`<div class="sv-kp"><div><span>짝 지음</span><b>${M.pairs.length.toLocaleString('ko-KR')}</b>${man?`<em>직접 고름 ${man}</em>`:''}</div><div><span>확인 필요</span><b class="${left?'lv-warn':''}">${left}</b>${decided.length?`<em>고름 ${decided.length}</em>`:''}</div><div><span>사전만 있음</span><b>${M.preOnly.length}</b></div><div><span>사후만 있음</span><b>${M.postOnly.length+M.cases.filter(c=>c.pick==='-').length}</b></div></div>
     <div class="row" style="gap:10px;flex-wrap:wrap;margin:12px 0 8px;align-items:center"><div class="fchips"><button class="fchip ${view==='left'?'on':''}" data-act="svv" data-v="left">확인 필요 <em>${left}</em></button><button class="fchip ${view==='done'?'on':''}" data-act="svv" data-v="done">고른 것 <em>${decided.length}</em></button></div>
      ${fs.length>1?`<div class="fchips"><button class="fchip ${!fv?'on':''}" data-act="svf" data-v="">전체 분야</button>${fs.map(f=>`<button class="fchip ${fv===f?'on':''}" data-act="svf" data-v="${f}">${f} <em>${M.cases.filter(c=>c.post.field===f&&!c.pick).length}</em></button>`).join('')}</div>`:''}</div>
     ${L.length?`<div class="sv-list">${L.map(({c,i})=>svCaseHtml(c,i,taken)).join('')}</div>`:`<div class="small muted" style="padding:14px 2px">${view==='done'?'아직 고른 것이 없습니다.':'확인할 응답이 없습니다.'}</div>`}
     <div class="row sv-act"><span class="small muted" style="margin-right:auto">${left?`확인 필요 ${left}건은 고르지 않으면 학생별 분석에서 빠지고 평균에는 들어갑니다.`:''}${nDraft?` 저장하지 않은 선택 ${nDraft}건`:''}</span>
      <button class="btn" data-act="svxls"><span>변화 분석 엑셀</span></button><button class="btn pri" data-act="svsave" ${sv==='busy'?'disabled':''}>${sv==='busy'?'저장 중…':sv==='ok'?'저장 완료':'짝 결과 저장'}</button></div>`; }
  return `<div class="sv-ups">${up('pre','사전')}${up('post','사후')}</div>${fileList}${body}`; }

/* ---------- 통계 ---------- */
const svAvg = L => { const v=L.filter(x=>x!=null); return v.length?v.reduce((s,x)=>s+x,0)/v.length:null; };
const svP = p => p==null||!isFinite(p)?'':p<0.001?'<0.001':Math.round(p*1000)/1000;
const svR = (x,n) => x==null||!isFinite(x)?'':Math.round(x*Math.pow(10,n||2))/Math.pow(10,n||2);
function svBetacf(a,b,x){ let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap; if(Math.abs(d)<1e-30) d=1e-30; d=1/d; let h=d;
  for(let m=1;m<=200;m++){ const m2=2*m; let aa=m*(b-m)*x/((qam+m2)*(a+m2)); d=1+aa*d; if(Math.abs(d)<1e-30) d=1e-30; c=1+aa/c; if(Math.abs(c)<1e-30) c=1e-30; d=1/d; h*=d*c;
    aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2)); d=1+aa*d; if(Math.abs(d)<1e-30) d=1e-30; c=1+aa/c; if(Math.abs(c)<1e-30) c=1e-30; d=1/d; const del=d*c; h*=del; if(Math.abs(del-1)<3e-12) break; }
  return h; }
function svLnGamma(z){ const g=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5]; let x=z,y=z,t=x+5.5; t-=(x+0.5)*Math.log(t); let s=1.000000000190015; for(const c of g) s+=c/++y; return -t+Math.log(2.5066282746310005*s/x); }
function svIbeta(a,b,x){ if(x<=0) return 0; if(x>=1) return 1; const bt=Math.exp(svLnGamma(a+b)-svLnGamma(a)-svLnGamma(b)+a*Math.log(x)+b*Math.log(1-x)); return x<(a+1)/(a+b+2)?bt*svBetacf(a,b,x)/a:1-bt*svBetacf(b,a,1-x)/b; }
/* 대응표본 t 검정: 차이(사후-사전) 목록 → {n, 평균 차, t, p(양측), 효과크기 d} */
function svT(D){ const n=D.length; if(n<2) return {n,md:n?D[0]:null,t:null,p:null,d:null}; const md=D.reduce((s,x)=>s+x,0)/n, sd=Math.sqrt(D.reduce((s,x)=>s+(x-md)*(x-md),0)/(n-1));
  if(!sd) return {n,md,t:null,p:md?0:1,d:null}; const t=md/(sd/Math.sqrt(n)), df=n-1; return {n,md,t,p:svIbeta(df/2,0.5,df/(df+t*t)),d:md/sd}; }

async function svXlsx(){ const M=svMatch(); if(!M){ toast('사전 · 사후 엑셀을 모두 올려 주세요'); return; }
  const P=M.pairs, part=(q,a,b)=>svAvg(q.slice(a,b));
  const stu=P.map(x=>({...x,a0:part(x.pre.q,0,10),a1:part(x.post.q,0,10),c0:part(x.pre.q,0,5),c1:part(x.post.q,0,5),f0:part(x.pre.q,5,10),f1:part(x.post.q,5,10)}));
  const dif=(L,a,b)=>L.filter(x=>x[a]!=null&&x[b]!=null).map(x=>x[b]-x[a]);
  const rowOf=(L,preAll,postAll)=>{ const T=svT(dif(L,'a0','a1')); return [L.length,svR(svAvg(L.map(x=>x.a0))),svR(svAvg(L.map(x=>x.a1))),svR(T.md),svR(svAvg(dif(L,'c0','c1'))),svR(svAvg(dif(L,'f0','f1'))),svR(T.t),svP(T.p),svR(T.d),preAll.length,postAll.length,svR(svAvg(preAll.map(r=>svAvg(r.q)))),svR(svAvg(postAll.map(r=>svAvg(r.q))))]; };
  const HD=['짝(명)','사전 평균','사후 평균','변화','공통 문항(1~5) 변화','분야 문항(6~10) 변화','t','p','효과크기 d','사전 응답(전체)','사후 응답(전체)','사전 평균(전체)','사후 평균(전체)'];
  const fields=[...new Set([...M.pre,...M.post].map(r=>r.field))].sort((a,b)=>svFieldRank(a)-svFieldRank(b)||a.localeCompare(b,'ko'));
  const s1=[['분야',...HD]]; fields.forEach(f=>s1.push([f,...rowOf(stu.filter(x=>x.post.field===f),M.pre.filter(r=>r.field===f),M.post.filter(r=>r.field===f))])); s1.push(['전체',...rowOf(stu,M.pre,M.post)]);
  const pk=r=>r.field+'|'+svPg(r.pg), pn={}; [...M.pre,...M.post].forEach(r=>{ if(!pn[pk(r)]) pn[pk(r)]=r; });
  const s2=[['분야','프로그램',...HD]]; Object.keys(pn).sort((a,b)=>svFieldRank(pn[a].field)-svFieldRank(pn[b].field)||pn[a].pg.localeCompare(pn[b].pg,'ko')).forEach(k=>s2.push([pn[k].field,pn[k].pg,...rowOf(stu.filter(x=>pk(x.pre)===k),M.pre.filter(r=>pk(r)===k),M.post.filter(r=>pk(r)===k))]));
  const cn={}; [...M.pre,...M.post].forEach(r=>{ if(!cn[r.ck]) cn[r.ck]=r; });
  const s3=[['분야','학교','프로그램','사전 응답','사후 응답','짝','사전 평균','사후 평균','변화']]; Object.keys(cn).sort((a,b)=>svFieldRank(cn[a].field)-svFieldRank(cn[b].field)||cn[a].sch.localeCompare(cn[b].sch,'ko')).forEach(k=>{ const L=stu.filter(x=>x.pre.ck===k), T=svT(dif(L,'a0','a1')); s3.push([cn[k].field,cn[k].sch,cn[k].pg,M.pre.filter(r=>r.ck===k).length,M.post.filter(r=>r.ck===k).length,L.length,svR(svAvg(L.map(x=>x.a0))),svR(svAvg(L.map(x=>x.a1))),svR(T.md)]); });
  const s4=[['분야(양식)','문항','내용','짝(명)','사전 평균','사후 평균','변화','p']], forms=[...new Set(stu.map(x=>svForm(x.post.field,x.post.pg)))].sort((a,b)=>svFieldRank(a.replace(/\(.*$/,''))-svFieldRank(b.replace(/\(.*$/,''))||a.localeCompare(b,'ko'));
  forms.forEach(fm=>{ const L=stu.filter(x=>svForm(x.post.field,x.post.pg)===fm), items=[...SV_COMMON,...(SV_ITEMS[fm]||Array(5).fill(''))];
    for(let j=0;j<10;j++){ const B=L.filter(x=>x.pre.q[j]!=null&&x.post.q[j]!=null), T=svT(B.map(x=>x.post.q[j]-x.pre.q[j])); s4.push([fm,j+1,items[j],B.length,svR(svAvg(B.map(x=>x.pre.q[j]))),svR(svAvg(B.map(x=>x.post.q[j]))),svR(T.md),svP(T.p)]); } });
  const QH=n=>Array.from({length:10},(_,j)=>`${n}${j+1}`);
  const s5=[['분야','학교','프로그램','사전 이름','사후 이름','짝 방식',...QH('사전 '),...QH('사후 '),'사전 평균','사후 평균','변화']];
  stu.slice().sort((a,b)=>svFieldRank(a.post.field)-svFieldRank(b.post.field)||a.post.sch.localeCompare(b.post.sch,'ko')||a.post.pg.localeCompare(b.post.pg,'ko')).forEach(x=>s5.push([x.post.field,x.post.sch,x.post.pg,x.pre.raw,x.post.raw,x.how,...x.pre.q.map(v=>v??''),...x.post.q.map(v=>v??''),svR(x.a0),svR(x.a1),x.a0!=null&&x.a1!=null?svR(x.a1-x.a0):'']));
  const s6=[['구분','사유','분야','학교','프로그램','이름',...QH('')]], add6=(k,why,r)=>s6.push([k,why,r.field,r.sch,r.pg,r.raw,...r.q.map(v=>v??'')]);
  M.cases.filter(c=>!c.pick).forEach(c=>add6('사후 (확인 안 함)',c.why,c.post)); M.cases.filter(c=>c.pick==='-').forEach(c=>add6('사후 (짝 없음으로 정함)',c.why,c.post)); M.postOnly.forEach(x=>add6('사후만',x.why,x.r)); M.preOnly.forEach(r=>add6('사전만','',r));
  const wb=XLSX.utils.book_new(), put=(nm,aoa,w)=>{ const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=w.map(x=>({wch:x})); XLSX.utils.book_append_sheet(wb,ws,nm); };
  const wHD=[6,9,9,7,12,12,7,7,9,11,11,11,11];
  put('분야별',s1,[12,...wHD]); put('프로그램별',s2,[12,28,...wHD]); put('학급별',s3,[12,18,28,9,9,6,9,9,7]); put('문항별',s4,[20,5,46,7,9,9,7,7]); put('학생별 변화',s5,[10,16,24,9,9,8,...Array(20).fill(5),9,9,7]); put('짝 없음',s6,[14,26,10,16,24,9,...Array(10).fill(4)]);
  await saveXlsx(wb,`${season().name||''} 사전 사후 변화 분석.xlsx`.trim(),{set textContent(v){ toast(v); }}); }

/* ---------- 동작 ---------- */
function svAct(a,el){ const U=S.ui;
  switch(a){
    case 'cdtab': U.cdTab=el.dataset.v; return true;
    case 'svv': U.svV=el.dataset.v; return true;
    case 'svf': U.svF=el.dataset.v; return true;
    case 'svpick': { const M=svMatch(); if(!M) return false; const c=M.cases[+el.dataset.i]; if(!c) return false; const q=el.dataset.q||'', sig=c.post.sig, D={...(U.svDraft||{})};
      if(q) D[sig]=q; else if(svSaved()[sig]) D[sig]=''; else delete D[sig]; U.svDraft=D; return true; }
    case 'svsave': { if(U.svSaving==='busy') return false; const all={...svSaved()}; Object.entries(U.svDraft||{}).forEach(([k,v])=>{ if(v) all[k]=v; else delete all[k]; });
      S.svPair={...(S.svPair||{}),[svSea()]:all}; U.svDraft={}; U.svSaving='busy'; save(); render();
      setTimeout(()=>{ U.svSaving='ok'; render(); setTimeout(()=>{ if(U.svSaving==='ok'){ U.svSaving=''; render(); } },1600); },900); return false; }
    case 'svxls': { if(Object.keys(U.svDraft||{}).length) toast('저장하지 않은 선택도 엑셀에 반영합니다'); svXlsx(); return false; }
  }
  return undefined; }
function svChange(t){ const U=S.ui;
  if(t.id==='svf-pre'||t.id==='svf-post'){ const side=t.id.slice(4), fs=[...t.files]; if(!fs.length) return true;
    Promise.all(fs.map(f=>f.arrayBuffer().then(b=>svParse(b,f.name,side)).catch(err=>{ toast(err.message||String(err)); return null; }))).then(L=>{ const ok=L.filter(Boolean); if(ok.length){ SV_D[side]=ok; toast(`${side==='pre'?'사전':'사후'} 엑셀 ${ok.length}개에서 ${ok.reduce((s,x)=>s+x.rows.length,0)}명을 읽었습니다`); } render(); });
    return true; }
  if(t.classList&&t.classList.contains('sv-fld')){ const ov={...(U.svFld||{})}; if(t.value) ov[t.dataset.k]=t.value; else delete ov[t.dataset.k]; U.svFld=ov; render(); return true; }
  return false; }
