/* 강사 포털 할 일 › 활동 결과표 알림 (11.535)
   마감(마지막 수업일 수업 끝나는 시간) 7일 전부터 나옴. 필수: 3일 이내 붉게 · 선택: 감점이 없어 끝까지 주황.
   주강사 · 보조강사 누구든 내려받으면 그 학급 알림은 사라짐(서버 teacherResSum: 작성 인원 · 내려받음 여부만).
   홈 「할 일」은 마감이 가까운 3학급까지 + 「외 n학급」 한 줄, 수업 신청 「지금 할 일」은 가장 급한 학급 하나 + 「외 n학급」 */
const RAT = {busy:false, at:0, key:''}, RAT_MAX = 3;
function raTodoApi(ids){ return tRunQ('teacherResSum',ids); }   /* 뒤에서 받는 요약: 만료돼도 창을 띄우지 않음(11.563) */
/* 알림 대상: 결과표를 쓰는 사업 · 작성 기간 중 · 마감 7일 이내 (시험 학급 제외), 마감 빠른 순 */
function raTodoAll(M){ return ((M&&M.mine)||[]).filter(r=>!r.test).map(r=>{ const mode=raMode(r); if(mode==='off') return null;
  const W=raWin(r); return W&&W.st==='open'&&W.left<=7?{r,W,mode}:null; }).filter(Boolean).sort((a,b)=>a.W.close.localeCompare(b.W.close)); }
function raTodoLoad(L){ const ids=L.map(x=>x.r.id), key=ids.join(',');
  if(RAT.busy||(key===RAT.key&&Date.now()-RAT.at<120e3)) return;
  RAT.busy=true;
  Promise.resolve().then(()=>raTodoApi(ids)).then(d=>{ S.raTS=(d&&d.m)||{}; }).catch(()=>{ S.raTS=null; })   /* 못 받으면 모두 보여 줌(알림을 놓치는 것보다 나음) */
    .finally(()=>{ RAT.busy=false; RAT.key=key; RAT.at=Date.now(); render(); }); }
/* 내려받지 않은 학급만: [{r, W, mode, m(작성 인원 · 모르면 null), crit}] — 처음 받기 전에는 빈 목록(내려받은 학급이 잠깐 보였다 사라지지 않게) */
function raTodo(M){ const L=raTodoAll(M); if(!L.length) return []; raTodoLoad(L);
  if(RAT.key!==L.map(x=>x.r.id).join(',')) return [];
  const T=S.raTS||null;
  return L.filter(x=>!(T&&T[x.r.id]&&T[x.r.id].dl)).map(x=>({...x, m:T?T[x.r.id]||{n:0,done:0}:null, crit:x.mode==='req'&&x.W.left<=3}))
    .sort((a,b)=>(b.crit-a.crit)||a.W.close.localeCompare(b.W.close)); }   /* 붉은(필수 · 3일 이내) 학급 먼저: 3학급 넘게 묶여도 급한 학급은 보이게 */
const raTodoTag = x => x.crit?'! 활동 결과표':'활동 결과표';
/* 마감 글: 홈은 [날짜, 남은 날] 따로(줄바꿈 단위), 문장 안(inl)은 「…까지(n일 남음)」 한 덩어리. 필수 · 3일 이내는 붉게 */
function raTodoWhen(x,inl){ const W=x.W, tm=W.close.slice(11), nw=v=>`<span class="nowrap">${v}</span>`, d=`${nw(`${md(W.last)}(${DOWS[dowOf(W.last)]})`)} ${nw(`${tm}까지`)}`,
    P=W.left<=0?[nw(`오늘 ${tm}까지`)]:inl?[`${d}(${W.left}일 남음)`]:[d,nw(`${W.left}일 남음`)];
  return P.map(v=>x.crit?`<span class="ra-red">${v}</span>`:v); }
const raTodoCnt = x => x.m?(x.m.n?`${x.m.done}/${x.m.n}명 작성`:'작성 전'):'';
/* 홈 할 일 줄: [색, 꼬리표, 무엇, 언제 · 설명, 갈 곳(ra:학급 → 그 학급 결과표), 단추 글자] */
function raTodoHome(M){ const L=raTodo(M), R=L.slice(0,RAT_MAX).map(x=>[x.crit?'crit':'warn',raTodoTag(x),M.nm(x.r),[...raTodoWhen(x),x.mode==='req'?'필수':'선택',raTodoCnt(x)].filter(Boolean).map(v=>/^<span/.test(v)?v:`<span class="nowrap">${v}</span>`).join(' · '),'ra:'+x.r.id,x.m&&x.m.n?'이어서 만들기':'만들기']);
  if(L.length>RAT_MAX) R.push(['warn','활동 결과표',`외 ${L.length-RAT_MAX}학급`,'마감이 다가오는 학급이 더 있습니다','tmine','내 수업에서 보기']);
  return R; }
/* 수업 신청 「지금 할 일」 한 줄: [꼬리표, 색, 글, 단추] */
function raTodoTop(t){ const L=raTodo(tMineData(t)); if(!L.length) return null; const x=L[0], M=tMineData(t);
  return [raTodoTag(x),x.crit?'crit':'warn',`마지막 수업 때 나눠 줄 활동 결과표를 ${raTodoWhen(x,1)[0]} 내려받아 주세요. ${M.nm(x.r)}${L.length>1?` 외 ${L.length-1}학급`:''}`,
    `<button type="button" class="btn sm${x.crit?' pri':''}" data-act="ratodo" data-id="${esc(x.r.id)}">만들러 가기</button>`]; }
