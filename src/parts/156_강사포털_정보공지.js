/* ───────── 강사 포털 내 정보 · 서류 / 공지사항 (11.476) ─────────
   내 정보 · 서류: 머리 한 줄(이름 · 강사 유형) → [내 정보 | 서류 · 면접 · 연수] 두 칸 → 연수 이수 → 제출 서류 · 비용 안내(tDocsNotice, 접힘) → 문의 한 줄
   공지사항: 머리 한 줄(n건 · 새 공지 n) → 공지 목록(펼침, 새 공지 · 중요는 펼친 채) → 자료(매뉴얼 · 프로그램 소개) → 문의 한 줄 */
const tAsk = () => tHelp(false);   /* 문의 안내는 050 tHelp 하나로 (강사 포털 · 로그인 · 기관 담당자 공통, 11.480) */

function viewTInfo(){ const g=tGuard(); if(g) return g; const t=tMe(), A=tRoleA();
  const fl=(t.fields||[]).slice().sort(fieldCmp).join(', '), pn=(t.progs||[]).map(k=>(prog(k)||{}).name).filter(Boolean).join(', ');
  const kv=(k,v)=>`<div><dt>${k}</dt><dd>${v||'<span class="muted">-</span>'}</dd></div>`;
  const info=`<section class="panel tm-p" aria-labelledby="ti-h1"><div class="th-sh"><h2 id="ti-h1">${tiOn()?'정보 수정':'내 정보'}</h2>${tiEditBtn()}</div>${tiOn()?tiForm(t):`<dl class="ti-dl">
    ${kv('이름',esc(t.name))}${kv('연락처',esc(fmtPhone(t.phone||'')))}${kv('이메일',esc(t.email||''))}${kv('지역',esc(t.region||''))}
    ${kv('차량 운용',t.car==='yes'?'가능':t.car==='no'?'어려움':'')}${A?'':kv('강사 유형',esc(tKind(t)))+kv('분야',esc(fl))+(pn?kv('담당 프로그램',esc(pn)):'')}
    ${kv('교육 경력',t.years!=null&&t.years!==''?esc(t.years)+'년':'')}</dl><p class="small muted ti-note">이름 · 연락처가 바뀌면 운영 담당자에게 알려 주세요.</p>`}</section>`;
  const R=tStatusRows(t);
  const st=`<section class="panel tm-p" aria-labelledby="ti-h2"><div class="th-sh"><h2 id="ti-h2">서류 · 면접 · 연수</h2></div>${R.length?`<ul class="ti-st">${R.map(([k,v,bt])=>`<li><span class="ti-k">${k}</span><span class="ti-v">${v}</span>${bt}</li>`).join('')}</ul>`:'<div class="th-emp"><b>확인할 상태가 없습니다</b></div>'}</section>`;
  const trx=tTrainBanner(t)+tTrxBox(t);
  return `<div class="stack tm">${pageHead(`${esc(t.name)} · ${A?'보조강사':esc(tKind(t)||'주강사')}`,'내 정보 · 서류')}
   <div class="ti-g">${info}${st}</div>
   ${trx?`<section class="stack" aria-label="연수 이수">${trx}</section>`:''}
   ${tDocsNotice(A)}
   ${tAsk()}</div>`; }

function viewTNotice(){ const g=tGuard(); if(g) return g; const t=tMe(), L=tNoticeItems(t), nw=new Set(tNtNew(t).map(x=>x.id));
  /* 처음 연 그림에서는 새 공지에 점을 보이고, 다음부터는 읽은 것으로 */
  if(nw.size){ S.ui.tNtNow=[...nw]; tNtMark([...nw]); } const dot=new Set(S.ui.tNtNow||[]);
  const res=L.filter(x=>x.act), ntc=L.filter(x=>!x.act);
  const fo=S.ui.tnFocus; S.ui.tnFocus='';   /* 홈에서 누른 공지(11.486): 펼치고 그 자리로 */
  if(fo) setTimeout(()=>{ const e=document.getElementById('tn-'+fo); if(e){ e.scrollIntoView({block:'center'}); const sm=e.querySelector('summary'); if(sm) sm.focus({preventScroll:true}); e.classList.add('tn-hi'); } },0);
  const item=x=>{ const open=dot.has(x.id)||x.c==='crit'||fo===x.id; return `<li><details class="tn-i" id="tn-${esc(x.id)}"${open?' open':''}><summary><span class="ttag ${x.c}">${x.tag}</span><span class="tn-t">${esc(x.title)}</span>${dot.has(x.id)?'<span class="th-new" aria-hidden="true"></span><span class="sr-only">새 공지</span>':''}<span class="tn-x" aria-hidden="true">${ico('chev')}</span></summary><p class="tn-b">${x.body}</p></details></li>`; };
  const rs=res.map(x=>`<li class="tn-r"><span class="tn-rm"><b>${esc(x.title)}</b><span class="small muted">${x.body}</span></span><span class="tn-ra">${x.act}</span></li>`).join('');
  return `<div class="stack tm">${pageHead(`${ntc.length}건${dot.size?` · 새 공지 ${dot.size}`:''}`,'공지사항')}
   <section class="panel tm-p" aria-labelledby="tn-h1"><h2 id="tn-h1" class="sr-only">공지 목록</h2>${ntc.length?`<ul class="tn-l">${ntc.map(item).join('')}</ul>`:'<div class="th-emp"><b>공지사항이 없습니다</b></div>'}</section>
   ${rs?`<section class="panel tm-p" aria-labelledby="tn-h2"><div class="th-sh"><h2 id="tn-h2">자료</h2></div><ul class="tn-l">${rs}</ul></section>`:''}
   ${tAsk()}</div>`; }
