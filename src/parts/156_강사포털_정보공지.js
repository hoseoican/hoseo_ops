/* ───────── 강사 포털 내 정보 · 서류 / 공지사항 (11.476) ─────────
   내 정보 · 서류: 머리 한 줄(이름 · 강사 유형) → [내 정보 | 서류 · 면접 · 연수] 두 칸 → 연수 이수 → 제출 서류 · 비용 안내(tDocsNotice, 접힘) → 문의 한 줄
   공지사항: 머리 한 줄(n건 · 새 공지 n) → 공지 목록(펼침, 새 공지 · 중요는 펼친 채) → 자료(매뉴얼 · 프로그램 소개) → 문의 한 줄 */
/* 문의 안내(11.479): 사업 머리(이름 · 주관 · 단독 칩 + 사업 설명) | 문의처(기준 + 담당자 줄: 대학 · 이름 직위 · 전화 · 오픈채팅).
   앵커늘봄은 운영 대학 전체(한 사람에게 문의가 몰리지 않게), 그 밖의 사업은 사업 담당자. 홈 · 공지사항 · 내 정보 · 서류가 같이 씀 */
function tAsk(){ const L=(S.bizInfo||[]).length?S.bizInfo:[{k:curBiz(),name:bizOf(curBiz()).name||'앵커늘봄',ops:S.ops}], many=L.length>1;
  const ln=(u,pp,ph,chat)=>`<li><span class="hpu">${esc(u)}</span><span class="hpp">${pp||`<span class="muted">대표</span> `}${ph?`<em>${esc(ph)}</em>`:''}</span>${chat?`<a href="${esc(chat)}" target="_blank" rel="noopener">오픈채팅</a>`:'<span></span>'}</li>`;
  const who=a=>`<b>${esc(a.name||'')}</b>${a.pos?`<i>${esc(a.pos)}</i>`:''}`;
  const card=b=>{ const I=bizIntro(b.k,b.ops), anc=b.k==='anchor';
    const rows=anc?Object.entries(ORG_CONTACTS).map(([o,c])=>{ const P=orgPeople(o); return P.length?P.map(a=>ln(orgShort(o),who(a),a.phone,c.chat)).join(''):ln(orgShort(o),'',c.phone,c.chat); }).join('')
      :b.ops&&(b.ops.name||b.ops.phone)?ln(orgShort(MY_ORG),b.ops.name?who(b.ops):'',b.ops.phone,b.ops.chat):`<li><span class="muted">담당자 정보 준비 중</span></li>`;
    return `<section class="hpc ${bzCls(b.k)}" aria-labelledby="hpc-${esc(b.k)}"><div class="hpc-h"><div class="hpc-n"><b id="hpc-${esc(b.k)}">${esc(bzShort(b.name))}</b>${I.solo?`<span class="hpc-pl">${esc(I.solo)}</span>`:''}${I.host?`<span class="hpc-pl">주관 ${esc(I.host)}</span>`:''}</div>${I.desc?`<p class="hpc-d">${esc(I.desc)}</p>`:''}</div>
     <div class="hpc-b"><p class="hpc-l">문의처<span>${anc?'수업을 운영하는 대학 담당자 · 강사 선발 · 등록은 면접을 본 대학':'운영 · 매칭 · 수업'}</span></p><ul class="hpl">${rows}</ul></div></section>`; };
  const A=L.find(b=>b.k==='anchor'), O=L.filter(b=>b!==A);
  return `<section class="hp" aria-labelledby="hp-h"><div class="hp-hd"><h2 id="hp-h">문의 안내</h2><p>${many?'사업마다 문의처가 다릅니다. 수업이 속한 사업은 수업 신청의 사업 탭이나 내 수업의 사업 표시에서 확인하실 수 있습니다.':'수업을 운영하는 대학 담당자에게 문의해 주시기 바랍니다.'}</p></div>
   <div class="hp-g${A&&O.length?'':' one'}">${A?card(A):''}${O.length?`<div class="hp-r">${O.map(card).join('')}</div>`:''}</div></section>`; }

function viewTInfo(){ const g=tGuard(); if(g) return g; const t=tMe(), A=tRoleA();
  const fl=(t.fields||[]).slice().sort(fieldCmp).join(', '), pn=(t.progs||[]).map(k=>(prog(k)||{}).name).filter(Boolean).join(', ');
  const kv=(k,v)=>`<div><dt>${k}</dt><dd>${v||'<span class="muted">-</span>'}</dd></div>`;
  const info=`<section class="panel tm-p" aria-labelledby="ti-h1"><div class="th-sh"><h2 id="ti-h1">내 정보</h2></div><dl class="ti-dl">
    ${kv('이름',esc(t.name))}${kv('연락처',esc(fmtPhone(t.phone||'')))}${kv('이메일',esc(t.email||''))}${kv('지역',esc(t.region||''))}
    ${A?kv('차량 운용',t.car==='yes'?'가능':t.car==='no'?'어려움':''):kv('강사 유형',esc(tKind(t)))+kv('분야',esc(fl))+(pn?kv('담당 프로그램',esc(pn)):'')}
    ${kv('교육 경력',t.years!=null&&t.years!==''?esc(t.years)+'년':'')}</dl><p class="small muted ti-note">바뀐 내용이 있으면 운영 담당자에게 알려 주세요.</p></section>`;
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
  const item=x=>{ const open=dot.has(x.id)||x.c==='crit'; return `<li><details class="tn-i"${open?' open':''}><summary><span class="ttag ${x.c}">${x.tag}</span><span class="tn-t">${esc(x.title)}</span>${dot.has(x.id)?'<span class="th-new" aria-hidden="true"></span><span class="sr-only">새 공지</span>':''}<span class="tn-x" aria-hidden="true">${ico('chev')}</span></summary><p class="tn-b">${x.body}</p></details></li>`; };
  const rs=res.map(x=>`<li class="tn-r"><span class="tn-rm"><b>${esc(x.title)}</b><span class="small muted">${x.body}</span></span><span class="tn-ra">${x.act}</span></li>`).join('');
  return `<div class="stack tm">${pageHead(`${ntc.length}건${dot.size?` · 새 공지 ${dot.size}`:''}`,'공지사항')}
   <section class="panel tm-p" aria-labelledby="tn-h1"><h2 id="tn-h1" class="sr-only">공지 목록</h2>${ntc.length?`<ul class="tn-l">${ntc.map(item).join('')}</ul>`:'<div class="th-emp"><b>공지사항이 없습니다</b></div>'}</section>
   ${rs?`<section class="panel tm-p" aria-labelledby="tn-h2"><div class="th-sh"><h2 id="tn-h2">자료</h2></div><ul class="tn-l">${rs}</ul></section>`:''}
   ${tAsk()}</div>`; }
