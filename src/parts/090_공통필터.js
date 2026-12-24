/* ===== 공통 필터 막대: 검색 + 「이름 | 값」 드롭다운(개수 표시) + 적용 조건 칩. 모든 목록 화면이 같은 모양 =====
   opts: [[값, 표시, 개수]] (개수 null이면 표시 안 함). 값 ''는 전체 */
function fSel(id,label,cur,opts,allLab){ cur=cur==null?'':String(cur); return `<label class="fsel ${cur?'on':''}"><span>${esc(label)}</span><select id="${id}" aria-label="${esc(label)}"><option value="">${esc(allLab||'전체')}</option>${opts.map(([v,l,n])=>`<option value="${esc(v)}" ${cur===String(v)?'selected':''} ${n===0&&cur!==String(v)?'disabled':''}>${esc(l)}${n!=null?` (${n})`:''}</option>`).join('')}</select></label>`; }
/* 적용 조건 줄: items = [[이름, 값 표시, 지우기 data-act, data-k]] */
function fActive(total,shown,items,resetAct,unit){ unit=unit||'개'; return `<div class="factive">${shown===total?`<span class="muted">전체 ${total.toLocaleString()}${unit}</span>`:`<span><b>${shown.toLocaleString()}</b> / ${total.toLocaleString()}${unit}</span>`}${items.map(([l,v,a,k])=>`<span class="chip sm fchipx">${esc(l)}: ${esc(v)} <button class="lnk" data-act="${a}" data-k="${esc(k||'')}" aria-label="${esc(l)} 조건 지우기">×</button></span>`).join('')}${items.length&&resetAct?`<button class="lnk small" data-act="${resetAct}" title="보는 조건(필터)만 지웁니다. 매칭·배치 자료는 바뀌지 않습니다">필터 해제</button>`:''}</div>`; }
function viewBoard(){
  const SR=S.rows.filter(inScope), rows=myRows(), others=SR.length-rows.length, u=S.ui, O=scopeOut();
  const cnt=Object.fromEntries(ST_ORDER.map(s=>[s,rows.filter(r=>r.status===s).length]));
  const schools=[...new Set(rows.map(r=>r.school))];
  const pend=schools.filter(s=>rows.some(r=>r.school===s&&r.status==='wait'));
  const probs=rows.filter(r=>['crit','warn'].includes(worst(issues(r)))).length;
  const condRows=rows.filter(r=>condState(r).has&&r.status!=='cancel'), condUnchecked=condRows.filter(r=>condState(r).unanswered).length;
  const fixed=rows.filter(r=>r.fix.some(f=>f.lv==='info')).length;
  if(!u.cfOrgBT&&!S.adminOrg&&cfGet('board').org===undefined&&SR.some(r=>orgOfRow(r)!==MY_ORG)) cfGet('board').org=[orgShort(MY_ORG)]; if(u.bsort==='hrsD'){ u.bsort='hrs'; u.bdir='desc'; } else if(u.bsort==='hrsA'){ u.bsort='hrs'; u.bdir='asc'; }
  const bsort=BSORT.some(x=>x[0]===u.bsort)?u.bsort:'no', bdir=u.bdir==='desc'?-1:1;
  const BC=boardCols(), list0=SR.filter(r=>(!u.st||r.status===u.st)&&(!u.q||(r.school+prog(r.prog).name+instName(r.inst)+orgOfRow(r)).includes(u.q)));
  CF_REG.board={rows:list0,cols:BC,sort:(k,d)=>{ u.bsort=k; u.bdir=d; }}; const list=cfApply('board',list0,BC);
  const sIdx=new Map(SR.map((r,i)=>[r.id,i])), cmpK=(a,b)=>a<b?-1:a>b?1:0;
  const LV={crit:3,warn:2,info:1}, issK=r=>{ const is=issues(r); return [LV[worst(is)]||0, is.length]; };
  const keyOf={no:r=>[srcIdx(r),rowNoN(r)],rg1:r=>[regionParts(r)[0],regionParts(r)[1]||'힣',r.school],rg2:r=>[regionParts(r)[1]||'힣',r.school],school:r=>[r.school],cls:r=>[String(r.sc.room||r.room||''),r.label||'',r.school],org:r=>[tOrgIdx(orgOfRow(r)),r.school],prog:r=>[prog(r.prog).name,r.school],hrs:r=>[rowHrs(r),r.school],start:r=>[r.start||'',r.end||'',r.ts==null?9999:r.ts,r.school],time:r=>[(r.days||[]).map(d=>(d+6)%7).join(''),r.ts==null?9999:r.ts,r.school],inst:r=>[r.inst?instName(r.inst):'',r.apps.length,r.school],status:r=>[ST_ORDER.indexOf(r.status),r.school],iss:r=>[...issK(r),r.school]}[bsort]||(r=>[r.school]);
  /* 첫 기준만 오름/내림 방향을 바꾸고, 같은 값끼리는 학교명 가나다순 */
  /* 운영 취소 학급은 어떤 정렬이든 맨 아래(접은 목록 위쪽에 먼저 보이지 않게) */
  const cxL=r=>r.status==='cancel'?1:0;
  list.sort((a,b)=>{ if(cxL(a)!==cxL(b)) return cxL(a)-cxL(b); const x=keyOf(a),y=keyOf(b);for(let i=0;i<x.length;i++){let c=typeof x[i]==='number'?x[i]-y[i]:String(x[i]).localeCompare(String(y[i]),'ko');if(c)return i===0?c*bdir:c;}return sIdx.get(a.id)-sIdx.get(b.id);});
  /* 순번: 지금 보이는 학급을 처음 올린 목록 순서로 1부터 매김(정렬을 바꿔도 번호는 그대로) */
  const NO=new Map([...list].sort((a,b)=>cxL(a)-cxL(b)||srcIdx(a)-srcIdx(b)||rowNoN(a)-rowNoN(b)).map((r,i)=>[r.id,i+1]));
  const flat=bsort!=='school'&&bsort!=='org';
  const groups={}; list.forEach(r=>(groups[r.school]=groups[r.school]||[]).push(r));
  const rgTxt=r=>{ const p=regionParts(r); return p[1]?esc(p[0]+' '+p[1]):'<span class="lv-warn small" title="학교 · 기관 주소를 찾지 못했습니다. 기관 담당자가 로그인하면 주소를 받습니다">주소 확인</span>'; };
  /* 노트북 폭(왼쪽 메뉴 + 1440px 미만, 11.395): 지역은 학급 칸 아래, 요일 · 시간은 기간 칸 아래로 합쳐 보임(bt-w 칸 숨김 · bt-x 보임) */
  const rgCell=r=>`<td class="nowrap bt-w" data-l="지역">${rgTxt(r)}</td>`;
  const orgF=SR.some(r=>orgOfRow(r)!==MY_ORG)?BC.find(c=>c.k==='org'):null;
  const hrsCell=r=>{ const n=classDays(r).length, h=n*r.perDay, diff=r.total&&h!==r.total; return `<td class="nowrap c-hrs" data-l="차시"><b class="hrs">${h}차시</b><div class="mono muted small">${n}회 × ${r.perDay}차시</div>${r.total?`<div class="small ${diff?'lv-warn':'muted'}">${'원본'} ${r.total}차시${diff?' · 다름':''}</div>`:''}</td>`; };
  const hrsSum=list.reduce((a,r)=>a+rowHrs(r),0);
  const pct=s=>rows.length?cnt[s]/rows.length*100:0;
  return `<div class="stack">
  ${S.demo?`<div class="notice">교육청 목록은 실제 파일입니다. 학교 확인 내용, 담당자, 강사 명단과 강사 신청은 화면 시연용 <span class="ex">예시</span> 입니다. <button class="btn sm" data-act="clean">예시 지우고 처음 상태로</button></div>`:''}
  ${S.ui.manual&&S.ui.manual.open&&!!S.ui.manual.out===!!O?manualPanel(O):''}${nameFixNotice(O)}
  ${u.pending&&mgHasOld(u.pending)?mergePanel():u.pending&&u.pending.hub?`<div class="notice"><b>${esc(u.pending.file)}</b> · 늘봄허브 신청 목록 ${qt(['신청취소는 뺌','매칭확정: 계약정보(학급별 일정·학년·인원)로 학급을 만듦','신청완료: 신청 내용으로 학급을 만들고 학교 확인 때 정함','학교가 아닌 신청 기관(거점형 늘봄센터 등)은 「학교밖」으로 들어감','담당자 연락처(전화·휴대폰)는 학교 담당자 정보에 미리 넣음','방학집중형 · 소외지역형은 같은 계정 목록을 나눠 올림: 프로그램명에 [소외지역형]이 붙은 신청은 소외지역형, 없는 신청은 방학집중형'])}
     <div class="small" style="margin-top:4px">신청 ${u.pending.info.apps}건 (매칭확정 ${u.pending.info.matched} · 신청완료 ${u.pending.info.applied}) → <b>${u.pending.info.classes}학급</b> · 학교·기관 ${new Set(u.pending.rows.map(r=>r[2])).size}곳 · <span class="muted">신청취소 ${u.pending.info.cancel}건 제외</span>${u.pending.info.other?` · <span class="muted" title="프로그램명에 [소외지역형]이 붙으면 소외지역형, 없으면 방학집중형 신청">${esc(u.pending.info.otherBiz)} 신청 ${u.pending.info.other}건 제외</span>`:''}</div>
     <div class="small" style="margin-top:4px">${esc(season().name)} 학급을 이 목록으로 새로 시작합니다. 학교 운영 건과 학교밖 운영 건을 함께 바꿉니다.</div>
     ${flowUpBox(`<label class="row small" style="margin-top:6px"><input type="checkbox" id="up-fixed"> 이미 확정된 운영현황입니다 · 학교 확인 단계 없이 바로 「운영 확정」으로 </label>`)}
     <label class="row small" style="margin-top:6px"><input type="checkbox" id="up-reset" checked> 학교 담당자 정보(연락처·동의·카톡방 입장)도 비우기 (새 차수라면 권장)</label>
     <div class="row" style="margin-top:8px"><button class="btn pri sm" data-act="up-ok">학급 생성</button><button class="btn sm" data-act="up-no">취소</button></div></div>`:u.pending?`<div class="notice"><b>${esc(u.pending.file)}</b>에서 ${u.pending.rows.length}건(${u.pending.out?'기관':'학교'} ${new Set(u.pending.rows.map(r=>r[2])).size}곳)을 읽었습니다. ${u.pending.out?'지금 학교밖 운영 건을 이 목록으로 바꿀까요? <b>&#54617;교 운영 건은 그대로</b> 둡니다.':'지금 학교 운영 건의 진행 상황을 지우고 이 목록으로 새로 시작할까요? <b>학교밖 운영 건은 그대로</b> 둡니다.'}
     ${flowUpBox(`<label class="row small" style="margin-top:6px"><input type="checkbox" id="up-fixed" ${curBiz()!=='anchor'?'checked':''}> <b>이미 확정된 운영현황</b>입니다 · 학교 확인 단계 없이 바로 「운영 확정」(강사 배치 단계)으로 ${qt(['학교 확인·제출·검토를 건너뜀','검토 · 매칭에서 바로 강사 화면에 공개할 수 있음','학교 링크·접속 승인은 나중에도 쓸 수 있음'])}</label>`)}
     <label class="row small" style="margin-top:6px"><input type="checkbox" id="up-reset" ${u.pending.resetContacts!==false?'checked':''}> ${u.pending.out?'기관':'학교'} 담당자 정보(연락처·동의·카톡방 입장)도 비우기 (새 차수라면 권장)</label>
     <div class="row" style="margin-top:8px"><button class="btn pri sm" data-act="up-ok">${u.pending.out?'학교밖 목록 바꾸기':'새로 시작'}</button><button class="btn sm" data-act="up-no">취소</button></div></div>`:''}
  ${pageHead(`${O?'학교밖 · ':''}호서대 운영 ${rows.length}학급 · 학교 ${schools.length}곳${others?` · 타대학 배분 ${others}건`:''}${(O?S.fileOut:S.file)?` · 원본 ${O?S.fileOut:S.file}`:''}`,'운영현황',`<button class="btn" data-act="finopen" ${u.finOpen?'aria-pressed="true"':''}>최종 인원</button>`+(S.adminOrg&&!O?'':`<button class="btn" data-act="man-open" data-out="${O?1:0}">학급 직접 추가</button><label class="btn pri" for="up" tabindex="0">${O?'학교밖 운영현황 업로드':curBiz()==='anchor'?'교육청 목록 업로드':'운영현황 업로드'}</label><input id="up" type="file" accept=".xlsx,.xls" hidden>`)+qt([(O?'학교밖 운영현황':curBiz()==='anchor'?'교육청 목록':'운영현황')+' 업로드 → 접속 승인 · 링크 전달 → 학교 확인 · 제출 → 검토 · 매칭','링크 전달: 「접속 승인」 또는 「학교 확인 대기」 단계의 확인 요청','학교가 제출하면 「검토 · 매칭」에서 검토']))}
  ${u.finOpen?finPanel(O):''}
  ${O||noScope()?outRulesPanel():''}
  ${!SR.length?sheetPeekPanel(O):''}
  ${(()=>{ const later=i=>ST_ORDER.slice(i+1).some(x=>x!=='cancel'&&cnt[x]);
    const G={wait:'학교',blocked:'학교',confirmed:'검토',proposed:'검토',change:'검토',fixed:'배치',recruit:'배치',final:'배치',cancel:'기타'};
    const jN=joinPendN(true), jOn=!S.adminOrg&&!flowFix(), J=jOn?[{k:'join',t:'접속 승인',g:'학교',n:jN,u:'곳',st:jN?'now':joinReqs().some(q=>q.status==='approved'&&nameInScope(q.school))?'done':''}]:[];
    const D=[{k:'all',t:'전체',n:rows.length,u:'학급',st:''}].concat(J,ST_ORDER.filter(x=>flowFix()?!FLOW_PRE.includes(x):(!['proposed','change'].includes(x)||cnt[x]||u.st===x)).map(x=>{ const i=ST_ORDER.indexOf(x), act=['wait','blocked','confirmed','proposed','change'].includes(x);
      return {k:x,t:({confirmed:'검토 대기',final:'배치 완료',blocked:'조건 미충족'})[x]||ST[x][0],g:G[x],n:cnt[x],u:'학급',st:act?(cnt[x]?'now':later(i)?'done':''):''}; }));
    const cur=u.st&&D.some(d=>d.k===u.st)?u.st:'all', d=D.find(x=>x.k===cur), [bt,bc]=stageBadge(d);
    const DESC={join:'학교 · 기관 담당자가 공문 대표 주소로 보낸 접속 신청입니다. 승인하면 학교별 확인 링크가 만들어지고 안내 메일 · 문자가 갑니다.',all:'올린 목록과 직접 추가한 학급 전체입니다. 단계를 고르면 그 단계의 학급만 남습니다.',wait:'학교가 아직 운영안을 확인하지 않은 학급입니다. 확인 요청을 보내 재촉합니다.',blocked:'운영 조건이 맞지 않는 학급입니다. 조건을 다시 확인하거나 프로그램을 바꿉니다.',confirmed:'학교가 제출한 학급입니다. 검토는 「검토 · 매칭」에서 합니다.',proposed:'운영안을 다시 보낸 학급입니다.',change:'학교가 조정을 요청한 학급입니다.',fixed:'검토를 마친 학급입니다. 강사 공개는 「검토 · 매칭」에서 합니다.',recruit:'강사 화면에 공개되어 신청을 받는 학급입니다.',final:'강사 배치까지 끝난 학급입니다.',cancel:'취소된 학급입니다.'};
    const ACT={join:`<button class="btn" data-act="copytext" data-t="${esc(joinUrl())}">대표 주소 복사</button><button class="btn" data-act="jtpl">메일 · 문자 문구</button>`,wait:`<button class="btn pri" data-act="remind" ${pend.length?'':'disabled'}>확인 요청 보내기 (${pend.length}곳)</button>`,confirmed:'<a class="btn pri" href="#match">4 검토 · 매칭에서 검토 →</a>',fixed:'<a class="btn" href="#match">4 검토 · 매칭으로 →</a>'};
    const VS=`<div class="seg" role="tablist" aria-label="보기 방식"><button role="tab" aria-selected="${!(u.bview==='school'||u.bview==='rec')}" class="${u.bview==='school'||u.bview==='rec'?'':'on'}" data-act="bview" data-v="class">학급별 보기</button><button role="tab" aria-selected="${u.bview==='school'}" class="${u.bview==='school'?'on':''}" data-act="bview" data-v="school">학교별 진행 현황</button><button role="tab" aria-selected="${u.bview==='rec'}" class="${u.bview==='rec'?'on':''}" data-act="bview" data-v="rec">운영 시트 대조${(n=>n?` <em class="badge-n">${n}</em>`:'')(recOwnN())}</button></div>`;
    return stageBar('board',D,cur)+`<section class="scard"><div class="scard-h"><div style="min-width:0;flex:1"><h2>${esc(cur==='all'?'전체 학급':cur==='join'?'접속 승인 대기':d.t)}<span class="sbadge ${bc}">${esc(bt)}</span></h2><div class="scard-d" tabindex="0">${DESC[cur]||''}</div></div><div class="scard-a">${ACT[cur]||''}${cur==='join'?'':VS}</div></div><div class="scard-b">`; })()}
  ${u.st==='join'&&!S.adminOrg?'':`<div class="bchips"><button class="bchip ${probs?'wa':'z'}" data-act="cfquick" data-v="prob" ${probs?'':'disabled'} title="눌러서 이 학급만 보기">확인이 필요한 학급 <b>${probs}</b></button>${flowFix()?'':`<button class="bchip ${condUnchecked?'cr':'z'}" data-act="cfquick" data-v="cond" ${condUnchecked?'':'disabled'} title="운영 조건이 있는 학급 ${condRows.length} · 눌러서 학교 체크 전 학급만 보기">운영 조건 · 학교 체크 전 <b>${condUnchecked}</b></button>`}<span class="bchip z" title="날짜를 자동으로 고친 학급">날짜 자동 보정 <b>${fixed}</b></span><span class="bchip inf">카톡방 입장 <b>${schools.filter(x=>(S.contacts[x]||{}).kakao).length} / ${schools.length}</b>개교</span><span class="bchips-h">칩을 누르면 그 학급만 보입니다</span></div>`}
  ${cxPanel()}
  ${offPanel()}
  ${kakaoSet(scopeOut())?'':`<div class="notice">${esc(season().name)} ${scopeOut()?'학교밖(기관)':'학교'} 단체 카톡방 링크가 없습니다. ${qt('학교 화면과 확인 요청 문구에 입장 안내로 들어감')} <a href="#setup">기준정보로 가기</a></div>`}
  ${overCap().length?`<div class="notice bad">공급 학급수를 넘은 프로그램: ${overCap().map(x=>`${esc(x.p.name)} ${x.n}/${x.p.cap}`).join(', ')}. 기준정보에서 공급 학급수를 조정하거나 일부 학급의 프로그램을 바꿔 주세요.</div>`:''}
  ${recNotice()}
  ${u.st==='join'&&!S.adminOrg?joinApproveHtml():u.bview==='rec'?recPanel():u.bview==='school'?schoolProgressHtml():`
  <div class="btool"><input id="q" class="fq" placeholder="학교 · 프로그램 · 강사 찾기…" value="${esc(u.q)}" aria-label="학교 · 프로그램 · 강사 찾기">${orgF?`<span class="btool-o">운영 대학 ${cfBtn('board',orgF)}</span>`:''}${fActive(list0.length,list.length,cfItems('board',BC),'bfclrall','학급')}<span class="btool-sum"><b>${list.length.toLocaleString()}</b>학급 · 합계 <b>${hrsSum.toLocaleString()}</b>차시</span></div>
  <div class="tw mcards"><table class="btbl">
   <thead><tr>${[['no','순','순번'],['school','학급','학교명'],['status','상태'],['rg1','지역','지역',0,'rg2'],['prog','프로그램'],['hrs','차시','차시',1],['start','기간'],['time','요일 · 시간'],['inst','강사'],['iss','확인할 점']].map(([k,l,tl,num,fk])=>`<th class="${cfOn('board',fk||k)?'cfth-on':''}${num?' num':''}${k==='rg1'||k==='time'?' bt-w':''}" aria-sort="${bsort===k?(bdir<0?'descending':'ascending'):'none'}"><button class="thsort ${bsort===k?'on':''}" data-act="bsortk" data-v="${k}" title="눌러서 ${tl||l} 순으로 정렬 (다시 누르면 반대 방향)">${l}${k==='school'?'<span class="bt-x"> · 지역</span>':k==='start'?'<span class="bt-x"> · 요일 · 시간</span>':''} <span class="thsort-i">${(bsort===k)?ico((bdir<0)?'dn':'up'):ico('sort')}</span></button>${(c=>c?cfBtn('board',c):'')(BC.find(c=>c.k===(fk||k)))}${k==='school'?(c=>c?`<span class="bt-x">${cfBtn('board',c)}</span>`:'')(BC.find(c=>c.k==='rg2')):''}</th>`).join('')}</tr></thead>
   <tbody>${(flat?[['',list]]:Object.entries(groups)).map(([sch,rs])=>(flat?'':`<tr class="sch"><td colspan="10">${esc(sch)} <span class="muted small" style="font-weight:400">${esc((needArea()&&(S.contacts[sch]||{}).area)||rs[0].region)} · ${rs.length}학급 ${S.contacts[sch]?'· 담당 '+esc(S.contacts[sch].name||'대표번호')+((S.contacts[sch]).kakao?' · 카톡방 입장':''):''}</span>${rs.some(r=>r.sc.at)?` <button class="btn sm" style="margin-left:6px" data-act="xschool-go" data-s="${esc(sch)}">이 학교 엑셀</button>`:''}${(()=>{ const f=rs.find(r=>r.status==='final'&&canAssign(r)); return f?` <button class="btn sm" style="margin-left:4px" data-act="adjopen" data-id="${f.id}">배치 조정</button>`:''; })()}</td></tr>`)+rs.map(r=>{
      const p=prog(r.prog), n=classDays(r).length, is=issues(r);
      return `<tr class="click" data-act="open" data-id="${r.id}"><td class="mono muted nowrap c-no" data-l="순">${NO.get(r.id)||''}</td><td>${flat?`<div class="c-sch">${esc(r.school)}${mine(r)?'':' '+tOrgTag(r)}${r.ext?' <span class="muted small">타대학 업로드</span>':''}</div>`:mine(r)?'':tOrgTag(r)+' '}${esc(r.sc.room||r.room)} ${r.label?`<span class="cls">${esc(r.label)}</span>`:''}${r.splitFrom?' <span class="chip">나눈 학급</span>':''}${+(r.sc&&r.sc.count)>CAP25?` <span class="chip warn" title="${esc(String(r.sc.cntWhy||r.sc.countWhy||''))}">25명 초과</span>`:''}${r.addedAt?` <span class="chip mg-add" title="${esc(r.addedAt)} 목록 다시 업로드로 추가">추가</span>`:''}${r.srcChg?' <span class="chip mg-chg">원본 변경</span>':''}${r.srcGone&&r.status!=='cancel'?' <span class="chip mg-gone">목록에서 빠짐</span>':''}${r.bundle?` <span class="chip bun">묶음 ${esc(r.bundle.name||'')}</span>`:''}<div class="muted small">${esc(rowGrade(r))} · ${esc(r.sc.count||r.expected)}명${cntNote(r)}</div><div class="bt-x small muted">${rgTxt(r)}</div></td><td class="c-st" data-l="상태">${stPill(r.status)}${grChip(r)?`<div>${grChip(r)}</div>`:''}</td>${rgCell(r)}
       <td class="c-prog">${esc(p.name)}${r.prog!==r.origProg?`<div class="small lv-info">변경: ${esc(prog(r.origProg).name)}에서</div>`:''}${p.conds.length?`<div class="small muted">운영 조건 ${p.conds.length}개</div>`:''}</td>
       ${hrsCell(r)}<td class="mono" data-l="기간" style="min-width:92px">${md(r.start)} ~ <span class="nowrap">${md(r.end)}</span><div class="bt-x small nowrap">${daysTxt(r.days)} <span class="muted">${hm(r.ts)}~${hm(r.te)}</span></div></td><td class="nowrap bt-w" data-l="요일·시간">${daysTxt(r.days)}${r.edited.days||r.edited.time||r.edited.date?' <span class="chip">학교 수정</span>':''}<div class="mono muted">${hm(r.ts)}~${hm(r.te)}</div></td>
       <td class="nowrap" data-l="강사">${r.inst?esc(instName(r.inst)):r.apps.length?`<span class="chip app">신청 ${r.apps.length}명</span>`:'<span class="muted">-</span>'}${asstCell(r)}</td>
       <td class="c-iss" style="min-width:150px">${issList(is,3)}${is.length>3?`<div class="muted small">외 ${is.length-3}건</div>`:''}</td></tr>`;}).join('')).join('')||`<tr><td colspan="10" class="muted">조건에 맞는 학급이 없습니다.</td></tr>`}</tbody></table></div>`}
  </div></section>
  </div>`;
}

/* 학교 공개: 배치 확정된 학급의 강사 정보를 학교 화면에 보이게 함 */
const spReady = () => S.rows.filter(inScope).filter(r=>r.status==='final'&&r.schPend).sort((a,b)=>a.school.localeCompare(b.school,'ko')||clsName(a).localeCompare(clsName(b),'ko'));
const spOn = r => !(S.ui.spSel&&S.ui.spSel[r.id]===false);
function spPanel(){
  const list=spReady(); if(!list.length) return '';
  const sel=list.filter(spOn);
  return `<div class="panel stack" style="gap:10px;border-color:var(--accent)"><div class="row between"><h3>학교 담당자에게 공개</h3><button class="btn sm" data-act="spask">닫기</button></div>
   <div class="small">공개하면 학교 화면에 배치 강사 이름·연락처가 보입니다. ${qt(['학교 화면이 「강사 배치 완료」로 바뀜','공개 뒤 강사를 바꾸면 다시 배치 확정 → 학교 공개','메일·문자는 자동으로 나가지 않음'])}</div>
   <div class="tw" style="max-height:360px;overflow:auto"><table><thead><tr><th style="width:32px"><input type="checkbox" data-spall ${list.every(spOn)?'checked':''} aria-label="모두 선택"></th><th>순</th><th>운영 대학</th><th>학교 · 학급</th><th>프로그램</th><th>요일 · 시간</th><th>배치 강사</th><th>배치 확정</th></tr></thead><tbody>
    ${list.map((r,i)=>`<tr><td><input type="checkbox" data-spsel="${r.id}" ${spOn(r)?'checked':''} aria-label="선택"></td><td class="mono muted">${i+1}</td><td class="nowrap">${tOrgTag(r)}</td><td class="nowrap"><b>${esc(shortSch(r.school))}</b> · ${esc(clsName(r))}</td><td class="small">${esc(prog(r.prog).name)}</td><td class="small nowrap">${daysTxt(r.days)} ${hm(r.ts)}~${hm(r.te)}</td><td class="nowrap">${esc(instName(r.inst))}${r.asst?` <span class="muted small">· 보조 ${esc(instName(r.asst))}</span>`:''}</td><td class="small muted nowrap">${esc(r.finalAt||'')}</td></tr>`).join('')}
   </tbody></table></div>
   <div class="row"><button class="btn pri" data-act="schpub" ${sel.length?'':'disabled'}>선택한 ${sel.length}학급 학교에 공개</button><button class="btn" data-act="spask">취소</button><span class="small muted">학교 ${new Set(sel.map(r=>r.school)).size}곳</span></div></div>`;
}
/* 보조강사 배치: 배치 확정 학급 중 고른 학급만 모집 공개 → 강사가 신청 → 운영기관 가배치(asstPend) → 확정하면 강사 화면에 공개 */
const asApps = r => r.aApps||[];
/* 11.511 신청 시기: 지금 보조강사 신청 기간 시작(asstWin.from) 이후 신청 = 이번 모집, 그 전 = 이전 모집.
   신청 시각 a.at은 'M/d HH:mm'(연도 없음) → 올해로 놓고 오늘보다 뒤면 작년으로 봄. 시각이 없으면 이전 모집.
   화면 표시(배치 표 · 강사별 현황 · 비교)만 거르고, 겹침 검사 · 건수 집계는 asApps 전체를 씀 */
const asAtKey = at => { const m=String(at||'').match(/^(\d{1,2})\/(\d{1,2})\s+(\d{1,2}:\d{2})/); if(!m) return ''; const n=kstNow(), p=v=>String(v).padStart(2,'0'), k=y=>`${y}-${p(m[1])}-${p(m[2])}T${p(m[3].split(':')[0])}:${m[3].split(':')[1]}`, y=+n.slice(0,4); return k(y)>n.slice(0,10)+'T23:59'?k(y-1):k(y); };
const asRndFrom = () => String((S.asstWin||{}).from||'');
const asOld = a => { const f=asRndFrom(); if(!f) return false; const k=asAtKey(a.at); return !k||k<f; };
const asRnd = () => asRndFrom()?(['cur','old','all'].includes(S.ui.asRnd)?S.ui.asRnd:'cur'):'all';
const asVis = a => { const k=asRnd(); return k==='all'||(k==='old')===asOld(a); };
const asAppsV = r => asApps(r).filter(a=>a.tid===r.asst||asVis(a));
const asAtMd = at => { const m=String(at||'').match(/^(\d{1,2})\/(\d{1,2})/); return m?`${+m[1]}. ${+m[2]}.`:''; };
/* 신청 시기 단추(보조 · 주강사 같이 씀): k 지금 값, act 동작 이름, from 기간 시작, T {cur,old,all} 강사 수 */
const rndBarH = (k,act,lab,T) => `<div class="seg2 asrnd" role="group" aria-label="신청 시기">${[['cur',`이번 모집${lab?` <span class="n">${esc(lab)}</span>`:''}`],['old','이전 모집'],['all','전체']].map(([v,l])=>`<button type="button" class="${k===v?'on':''}" data-act="${act}" data-v="${v}" aria-pressed="${k===v}">${l} <b>${T[v].size}</b></button>`).join('')}</div>`;
const fromLab = f => String(f||'').replace(/^\d{4}-(\d{2})-(\d{2}).*/,(x,a,b)=>`${+a}. ${+b}.~`);
function asRndBar(list){ if(!asRndFrom()) return ''; const k=asRnd(), T={cur:new Set(),old:new Set(),all:new Set()};
  list.forEach(r=>asApps(r).forEach(a=>{ T.all.add(a.tid); T[asOld(a)?'old':'cur'].add(a.tid); }));
  return rndBarH(k,'asrnd',fromLab(asRndFrom()),T); }
/* 보조강사 배치 후 취소 기록(r.aCancels): 신청 목록에서 「배치 취소함」으로 구분 */
const asCx = (r,tid) => (r.aCancels||[]).filter(x=>x.tid===tid).slice(-1)[0]||null;
const asCxTip = x => x?`${String(x.at||'').slice(0,16)} 배치 취소${x.why?' · '+x.why:''}`:'';
/* 보조강사 분반 배치: 같은 학교 · 같은 날 같은 시간(프로그램 상관없음) 학급의 보조강사 신청자도 이 학급에 배치 가능 */
function asSibs(r){ if(!r||r.ts==null) return []; const d=new Set(aDaysOf(r)); return S.rows.filter(x=>x.id!==r.id&&x.status!=='cancel'&&x.school===r.school&&rowSeason(x)===rowSeason(r)&&x.ts!=null&&x.ts<r.te&&r.ts<x.te&&aDaysOf(x).some(y=>d.has(y))); }
const asSibApps = r => { const own=new Set(asAppsV(r).map(a=>a.tid)), m=new Map(); asSibs(r).forEach(x=>asAppsV(x).forEach(a=>{ if(!own.has(a.tid)&&!m.has(a.tid)) m.set(a.tid,{...a,from:x}); })); return [...m.values()]; };
const asState = r => r.asst&&!r.asstPend?'fin':r.asst?'pend':r.aOpen?'open':'none';
const AS_ST = {none:['모집 전','muted'],open:['모집 중','lv-info'],pend:['가배치','lv-warn'],fin:['확정','lv-ok']};
/* r.asNo: 보조강사를 두지 않기로 한 학급(배치 대상에서 뺌). 「배치 안 함」 목록에서 되돌릴 수 있음 */
/* 보조강사 신청자 비교 대상: 이 학급 신청자(배치 취소한 사람 제외) + 같은 시간 다른 학급 신청자 + 지금 보조강사 */
function asCmpIds(r){ const ids=[]; asAppsV(r).forEach(a=>{ if(!asCx(r,a.tid)&&!ids.includes(a.tid)) ids.push(a.tid); }); (r.status==='final'?asSibApps(r):[]).forEach(a=>{ if(!ids.includes(a.tid)) ids.push(a.tid); }); if(r.asst&&!ids.includes(r.asst)) ids.push(r.asst); return ids.filter(id=>id!==r.inst); }
function asNoRows(){ return matchRows().filter(r=>asOk(r)&&r.asNo).sort((a,b)=>a.school.localeCompare(b.school,'ko')||clsName(a).localeCompare(clsName(b),'ko')); }
function asRows(){ return matchRows().filter(r=>asOk(r)&&!r.asNo).sort((a,b)=>a.school.localeCompare(b.school,'ko')||clsName(a).localeCompare(clsName(b),'ko')); }
function asList(){ const u=S.ui, f=u.asF||'', q=String(u.asQ||'').trim().toLowerCase();
  const ok={'':()=>true,req:r=>r.sc.req.assist,none:r=>asState(r)==='none',open:r=>!!r.aOpen,app:r=>asAppsV(r).some(a=>!asCx(r,a.tid))&&!r.asst,pend:r=>asState(r)==='pend',fin:r=>asState(r)==='fin'}[f]||(()=>true);
  return asRows().filter(r=>ok(r)&&(!q||[r.school,clsName(r),prog(r.prog).name,instName(r.inst),instName(r.asst)].join(' ').toLowerCase().includes(q))); }
function asDayRow(r){ const c=classDays(r), on=new Set(aDaysOf(r));
  return `<tr class="asday"><td></td><td colspan="9"><div class="stack" style="gap:6px"><div class="small"><b>보조강사 참여일</b> </div>
   <div class="row" style="gap:4px;flex-wrap:wrap">${c.map((d,i)=>`<button class="fchip ${on.has(d)?'on':''}" data-act="asdtog" data-id="${r.id}" data-d="${d}" title="${i+1}회차">${md(d)}(${DOWS[dowOf(d)]})</button>`).join('')}</div>
   <div class="row" style="gap:6px"><button class="btn sm" data-act="asdall" data-id="${r.id}">수업일 전체로</button><button class="btn sm pri" data-act="asdays" data-id="${r.id}">완료</button><span class="small">${on.size}/${c.length}회${r.asst&&!r.asstPend?' · <span class="lv-warn">이미 확정된 보조강사에게도 바로 바뀐 날짜가 보입니다. 필요하면 안내 문자를 다시 보내 주세요</span>':''}</span></div></div></td></tr>`; }
/* 보조강사 신청자 목록: 주강사 「강사별 신청 현황」처럼 강사마다 신청한 학급을 모아 보고 바로 가배치 */
function asByTeacher(list){ const u=S.ui, q=String(u.asQ||'').trim();
  const T=new Map(); list.forEach(r=>asAppsV(r).forEach(a=>{ if(!T.has(a.tid)) T.set(a.tid,{tid:a.tid,apps:[],asg:[]}); T.get(a.tid).apps.push({r,a}); }));
  list.forEach(r=>{ if(r.asst){ if(!T.has(r.asst)) T.set(r.asst,{tid:r.asst,apps:[],asg:[]}); T.get(r.asst).asg.push(r); } });
  const ks=u.asTs||'apps', L=[...T.values()].filter(x=>!q||instName(x.tid).includes(q)||x.apps.some(({r})=>[r.school,clsName(r),prog(r.prog).name].join(' ').includes(q)));
  L.sort((a,b)=>ks==='name'?instName(a.tid).localeCompare(instName(b.tid),'ko'):ks==='asg'?(a.asg.length-b.asg.length)||(b.apps.length-a.apps.length):(b.apps.length-a.apps.length)||instName(a.tid).localeCompare(instName(b.tid),'ko'));
  const chipL=r=>`${esc(shortSch(r.school))} ${esc(clsName(r))} · ${daysTxt(r.days)} ${hm(r.ts)}`;
  const chip=(r,tid,a,extra)=>{ const on=r.asst===tid, pend=on&&r.asstPend, other=!on&&r.asst, hard=!on&&(tid===r.inst||conflictsFor(tid,r,true).some(x=>x.hard)), cx=!on&&asCx(r,tid);
    const tip=[prog(r.prog).name,`${md(r.start)}~${md(r.end)}`,a&&a.at?'신청 '+a.at:'',a&&a.note?'메모: '+a.note:'',on?(pend?'가배치됨 · 누르면 해제':'보조강사 확정됨 · 누르면 해제'):other?`${instName(r.asst)} 대신 이 강사로 가배치`:'',hard?(tid===r.inst?'이 학급의 주강사':'같은 시간 다른 수업 배정'):'',asCxTip(cx)].filter(Boolean).join(' · ');
    return `<span class="row" style="gap:2px;display:inline-flex"><button class="aschip ${on?'on':''} ${hard?'bad':''} ${cx?'cxd':''}" data-act="${on?'asunpick':'aspick'}" data-id="${r.id}" data-t="${tid}" title="${esc(tip)}">${on?ico('check')+' ':''}${chipL(r)}${extra||''}${cx?' · 배치 취소함':''}${other?' · 다른 강사 배치됨':''}${hard?' · 겹침':''}</button>${!on&&!cx&&a?`<button class="ascx" data-act="ascxmark" data-id="${r.id}" data-t="${tid}" title="이 학급에 배치됐다가 취소한 강사로 표시">×</button>`:''}</span>`; };
  return `<div class="row" style="gap:8px"><span class="small muted">신청 강사 ${L.length}명 · 신청 ${L.reduce((n,x)=>n+x.apps.length,0)}건</span><label class="row small" style="margin-left:auto">정렬 <select id="as-ts"><option value="apps" ${ks==='apps'?'selected':''}>신청 많은 순</option><option value="asg" ${ks==='asg'?'selected':''}>배정 적은 순</option><option value="name" ${ks==='name'?'selected':''}>이름순</option></select></label></div>
   <div class="tw" style="max-height:480px;overflow:auto"><table class="mt mtt"><thead><tr><th>강사</th><th class="nowrap">신청 · 배정</th><th>신청한 학급</th></tr></thead><tbody>
   ${L.length?L.map(x=>{ const t=instOf(x.tid)||{}; return `<tr><td class="nowrap"><b>${esc(instName(x.tid)||'(명단에 없음)')}</b>${t.id?tKindChip(t):''}<div class="small muted">${esc([t.region,t.phone].filter(Boolean).join(' · '))}</div></td>
     <td class="nowrap"><b>${x.apps.filter(({r})=>!asCx(r,x.tid)).length}</b> 신청 · <b class="${x.asg.length?'lv-ok':''}">${x.asg.length}</b> 배정${x.apps.some(({r})=>asCx(r,x.tid))?`<div class="small lv-crit">배치 취소 ${x.apps.filter(({r})=>asCx(r,x.tid)).length}</div>`:''}${x.asg.some(r=>r.asstPend)?`<div class="small lv-warn">가배치 ${x.asg.filter(r=>r.asstPend).length}</div>`:''}</td>
     <td><div class="row" style="gap:4px;flex-wrap:wrap">${x.apps.slice().sort((a,b)=>String(a.r.start).localeCompare(String(b.r.start))||(a.r.ts-b.r.ts)).map(({r,a})=>chip(r,x.tid,a)).join('')}${x.asg.filter(r=>!x.apps.some(y=>y.r.id===r.id)).map(r=>chip(r,x.tid,null,' (미신청)')).join('')}</div></td></tr>`; }).join(''):`<tr><td colspan="3" class="muted small">${list.some(r=>r.aOpen)?'아직 신청한 강사가 없습니다.':'모집 공개한 학급이 없습니다. 「학급별 신청 · 배치」에서 학급을 골라 모집을 공개해 주세요.'}</td></tr>`}
   </tbody></table></div>`; }
/* 11.485 보조강사 표 머리글 필터 칸(주강사 표 matchCols와 같은 방식) */
const asCols = () => [cfOrgCol(),{k:'school',l:'학급',v:r=>r.school},{k:'apps',l:'신청 강사',v:r=>{ const n=asAppsV(r).filter(a=>!asCx(r,a.tid)).length; return n?n+'명':'신청 없음'; },num:true},{k:'inst',l:'주강사 · 보조',v:r=>[r.inst?instName(r.inst):'미정'].concat(r.asst?[instName(r.asst)]:['보조 없음'])},{k:'status',l:'상태',v:r=>(r.sc.req.assist&&asState(r)==='none'?['학교 요청']:[]).concat([AS_ST[asState(r)][0]]),ord:()=>['학교 요청',...Object.values(AS_ST).map(x=>x[0])]},{k:'prog',l:'프로그램',v:r=>(prog(r.prog)||{}).name},{k:'time',l:'요일 · 시간',v:cfTime}];
/* 고른 학급으로 하는 일(모집 공개 · 배치 안 함 · 확정): 표 위 한 줄 (주강사 화면처럼 단추를 위에) */
function asActBar(o,view,sel,pend){ return `<div class="row" style="gap:6px;flex-wrap:wrap"><span class="small">선택 <b>${sel.length}</b>학급</span>${sel.length?'<button class="btn sm pri" data-act="asrec">선택 학급 보조강사 모집 공개</button><button class="btn sm" data-act="asno" title="보조강사를 두지 않기로 한 학급을 이 목록에서 뺍니다">선택 학급 보조 배치 안 함</button>':`<button class="btn sm pri" data-act="aspickcls">모집 공개할 학급 고르기</button><span class="small muted">${view==='teacher'?'「학급별 모집 · 배치」에서 학급 왼쪽 칸을 체크한 뒤 공개합니다':'아래 표에서 학급 왼쪽 칸을 체크하세요'}</span>`}<button class="btn sm" data-act="asclose" ${sel.some(r=>r.aOpen)?'':'disabled'}>선택 학급 모집 닫기</button>${sel.length?'<button class="btn sm" data-act="asselclr">선택 해제</button>':''}
    <span style="flex:1"></span>${asNoRows().length?`<button class="lnk small" data-act="asnolist">배치 안 함 ${asNoRows().length}학급 ${S.ui.asNoOpen?'접기':'보기'}</button>`:''}${o.embed?'':`<button class="btn sm pri" data-act="asfin" ${pend.length?'':'disabled'}>보조강사 확정 (강사 공개) ${pend.length}학급</button>`}</div>`; }
function asPanel(o){
  o=o||{}; const u=S.ui, all=asRows(), f=o.f!=null?o.f:(u.asF||''), sl=u.asSel||{}, view=o.view||u.asView||'class';
  const asF0=u.asF; if(o.f!=null) u.asF=o.f; const L0=asList(); u.asF=asF0;
  /* 11.485 주강사 표와 같은 머리글 필터(표 이름 'as'). 처음 열 때는 호서대 수업만(다른 대학 수업도 있을 때) · 「운영 대학」 머리글에서 풀기 */
  const AC=asCols(); if(!u.cfOrgAS&&!S.adminOrg&&cfGet('as').org===undefined&&L0.some(r=>orgOfRow(r)!==MY_ORG)) cfGet('as').org=[orgShort(MY_ORG)];
  CF_REG.as={rows:L0,cols:AC}; const L=cfApply('as',L0,AC);
  const sel=all.filter(r=>sl[r.id]), pend=all.filter(r=>asState(r)==='pend');
  const appsH=r=>{ const A=asAppsV(r), B=r.status==='final'?asSibApps(r):[]; if(!A.length&&!B.length) return r.aOpen?'<span class="small muted">아직 신청 없음</span>':'';
    const sibH=B.map(a=>{ const on=r.asst===a.tid, hard=!on&&(a.tid===r.inst||conflictsFor(a.tid,r,true).some(x=>x.hard));
      return `<button class="aschip sib ${on?'on':''} ${hard?'bad':''}" data-act="${on?'asunpick':'aspick'}" data-id="${r.id}" data-t="${a.tid}" title="${esc(['같은 시간 '+clsName(a.from)+' ('+prog(a.from.prog).name+') 신청자',hard?'같은 시간 다른 수업 배정':''].filter(Boolean).join(' · '))}">${esc(instName(a.tid)||'(명단에 없음)')} <span class="sibf">${esc(clsName(a.from))} 신청</span>${hard?' · 겹침':''}${on?' '+ico('check'):''}</button>`; }).join('');
    const nc=asCmpIds(r).length;
    return (nc>=1?`<div class="cmpl">신청 ${A.filter(a=>!asCx(r,a.tid)).length||nc}명 · <button class="lnk ${S.ui.asCmp===r.id?'on':''}" data-act="ascmp" data-id="${r.id}">${S.ui.asCmp===r.id?'닫기':nc===1?'정보 보기':'비교'}</button></div>`:'')+(A.length?'':`<span class="small muted">이 학급 신청 없음 · </span>`)+A.map(a=>{ const t=instOf(a.tid), on=r.asst===a.tid, hard=a.tid===r.inst||conflictsFor(a.tid,r,true).some(x=>x.hard), cx=!on&&asCx(r,a.tid);
      return `<button class="aschip ${on?'on':''} ${hard?'bad':''} ${cx?'cxd':''}" data-act="${on?'asunpick':'aspick'}" data-id="${r.id}" data-t="${a.tid}" title="${esc([t&&t.region,t&&t.phone,a.at,a.note?'메모: '+a.note:'',hard?'같은 시간 다른 수업 배정':'',asCxTip(cx)].filter(Boolean).join(' · '))}">${esc(instName(a.tid)||'(명단에 없음)')}${asRnd()==='all'&&asOld(a)?' <span class="asold">이전</span>':''}${cx?' · 배치 취소함':''}${hard?' · 겹침':''}${on?' '+ico('check'):''}</button>`; }).join('')+(B.length?`<div class="small muted" style="margin-top:4px">같은 시간 다른 학급 신청자 ${qt(['같은 학교 · 같은 날 같은 시간 학급의 보조강사 신청자','눌러서 이 학급에 가배치 (같은 시간 다른 학급에 이미 배치됐으면 「겹침」)'])}</div>${sibH}`:''); };
  return `<div class="${o.embed?'stack inner':'panel stack'}" style="gap:10px;${o.embed?'':'border-color:var(--accent)'}">
   ${o.embed?'':'<div class="row between"><h3>보조강사 배치</h3><button class="btn sm" data-act="asopen">닫기</button></div>'}
   <div class="small" ${o.embed?'hidden':''}>학급 선택 → 모집 공개 → 신청 강사 이름 눌러 가배치 → 보조강사 확정 ${qt(['배치 확정 학급만 모집할 수 있음','가배치는 운영기관만 보임','확정하면 강사 화면에 공개','학교 화면에는 학교 공개를 마친 학급에만 보임','참여일을 줄이면 강사 화면·문자에 그 날짜만 나감'])}</div>
   ${asActBar(o,view,sel,pend)}
   <div class="row" style="gap:8px;flex-wrap:wrap"><div class="seg2" role="tablist">${[['class','학급별 모집 · 배치'],['teacher','강사별 신청 현황']].map(([k,l])=>`<button class="${view===k?'on':''}" data-act="asview" data-v="${k}" role="tab" aria-selected="${view===k}">${l}</button>`).join('')}</div>${view==='teacher'?'<span class="small muted">학급 이름을 누르면 보조강사로 가배치 · 다시 누르면 해제</span>':'<span class="asleg"><span class="aschip on">'+ico('check')+' 가배치 · 확정</span><span class="small muted">신청 강사 이름을 누르면 가배치</span></span>'}</div>
   <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><input id="as-q" class="fq" type="search" placeholder="학교 · 학급 · 프로그램 · 강사 찾기…" value="${esc(u.asQ||'')}" style="flex:0 1 380px" aria-label="보조강사 학급 찾기">${asRndBar(L0)}${view==='teacher'?'':`${cfItems('as',AC).map(([l,v,a2,k])=>`<button type="button" class="ascf" data-act="${a2}" data-k="${esc(k)}" aria-label="${esc(l)}: ${esc(v)} 조건 빼기">${esc(l)}: ${esc(v)} <span aria-hidden="true">✕</span></button>`).join('')}<span class="small" style="margin-left:auto"><b>${L.length}</b>학급${L.length!==L0.length?` <span class="muted">· 전체 ${L0.length}</span>`:''}</span>`}</div>
   ${view==='teacher'?asByTeacher(L):`<div class="tw" style="max-height:480px;overflow:auto"><table class="astbl"><thead><tr><th style="width:32px"><input type="checkbox" data-asall ${L.length&&L.every(r=>sl[r.id])?'checked':''} aria-label="보이는 학급 모두 선택"></th><th>순</th>${['school','apps','inst','status','prog','time'].map(k=>{ const c=AC.find(x=>x.k===k); return `<th class="${cfOn('as',k)?'cfth-on':''}">${k==='apps'?'신청 강사 <span class="muted small" style="font-weight:400">눌러서 가배치</span>':esc(c.l)}${cfBtn('as',c)}</th>`; }).join('')}<th>보조 참여일</th><th class="${cfOn('as','org')?'cfth-on':''}">운영 대학${cfBtn('as',AC.find(x=>x.k==='org'))}</th></tr></thead><tbody>
    ${L.length?L.map((r,i)=>{ const [stl,stc]=AS_ST[asState(r)]; return `<tr><td><input type="checkbox" data-assel="${r.id}" ${sl[r.id]?'checked':''} aria-label="선택"></td><td class="mono muted">${i+1}</td><td><b>${esc(shortSch(r.school))}</b> · ${esc(clsName(r))}${r.sc.req.assist?' <span class="chip warn">학교 요청</span>':''}</td><td><div class="row" style="gap:4px;flex-wrap:wrap">${appsH(r)}</div><button type="button" class="lnk small asnm" data-act="mopen" data-id="${r.id}" title="신청하지 않은 강사도 강사 명단 전체에서 찾아 보조강사로 넣습니다">명단에서 지정</button></td><td class="small nowrap">${esc(instName(r.inst)||'미정')}<div class="muted">${r.asst?esc(instName(r.asst))+(r.asstPend?' (가배치)':''):'보조 없음'}</div></td><td class="small nowrap ${stc}"><b>${stl}</b>${r.aOpen&&asAppsV(r).length?`<div class="muted">신청 ${asAppsV(r).length}명</div>`:''}</td><td class="small">${esc(prog(r.prog).name)}</td><td class="small nowrap">${daysTxt(r.days)} <span class="mono">${hm(r.ts)}~${hm(r.te)}</span><div class="muted">${md(r.start)}~${md(r.end)} · ${classDays(r).length}회</div></td><td class="small nowrap"><button class="lnk small ${aDaysPart(r)?'lv-warn':''}" data-act="asdays" data-id="${r.id}" style="font-weight:${aDaysPart(r)?700:400}">보조 참여일 ${aDaysOf(r).length}/${classDays(r).length}회 ${ico('chev',(u.asDay===r.id)?'up':'')}</button></td><td class="nowrap">${tOrgTag(r)}</td></tr>${u.asDay===r.id?asDayRow(r):''}${S.ui.asCmp===r.id?(()=>{ const h=tCompareHtml2(r, asCmpIds(r), 'asst'); return h?`<tr class="cmprow"><td colspan="10" style="padding:6px 8px 12px;background:var(--sunk)">${h}</td></tr>`:''; })():''}`; }).join(''):`<tr><td colspan="10" class="muted small">조건에 맞는 학급이 없습니다.${L0.length?' 위 조건을 지우면 다시 보입니다.':''}</td></tr>`}
   </tbody></table></div>`}
   ${view==='teacher'?(()=>{ const cr=S.ui.asCmp&&all.find(x=>x.id===S.ui.asCmp); return cr?tCompareHtml2(cr, asCmpIds(cr), 'asst'):''; })():''}

   ${S.ui.asNoOpen&&asNoRows().length?`<div class="tw"><table class="small"><thead><tr><th>배치 안 함 학급</th><th>프로그램</th><th>요일 · 시간</th><th>뺀 날</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>${asNoRows().map(r=>`<tr><td class="nowrap"><b>${esc(shortSch(r.school))}</b> · ${esc(clsName(r))}${r.sc.req.assist?' <span class="chip warn sm">학교 요청</span>':''}</td><td>${esc(prog(r.prog).name)}</td><td class="nowrap">${daysTxt(r.days)} ${hm(r.ts)}~${hm(r.te)}</td><td class="nowrap muted">${esc(String(r.asNo.at||'').split(' ')[0])}</td><td style="text-align:right"><button class="btn sm" data-act="asnoback" data-id="${r.id}">다시 배치 대상으로</button></td></tr>`).join('')}</tbody></table></div>`:''}
   ${o.embed?'<div hidden>':'<div class="row" style="gap:6px;flex-wrap:wrap">'}${nsBtn('asst')}${(()=>{ const n=instSmsList('asst').length; return `<button class="btn sm" data-act="asstsms" ${n?'':'disabled'} title="확정된 보조강사에게 보낼 문자 내용을 강사별로 정리한 엑셀">보조강사 안내 문자 엑셀 (${n}명)</button>${smsBrBtn('smsinst',n,`보조강사 문자 보내기 (${n}명)`,'data-k="asst"')}<button class="btn sm" data-act="smstpl" data-k="asst">보조강사 문자 문구 수정</button>`; })()}${qt(['확정된 보조강사만 들어감','메일·문자는 자동으로 나가지 않음'])}</div>
  </div>`;
}
/* 배치 확정 전 확인: 확정할 학급을 고르고 무엇이 바뀌는지 보여 준 뒤 실행 */
const afReady = () => matchRows().filter(r=>['fixed','recruit'].includes(r.status)&&r.inst&&canAssign(r)).sort((a,b)=>a.school.localeCompare(b.school,'ko')||clsName(a).localeCompare(clsName(b),'ko'));
const afOn = r => !(S.ui.afSel&&S.ui.afSel[r.id]===false);
function afPanel(){
  const list=afReady(); if(!list.length) return '';
  const sel=list.filter(afOn), cl=r=>conflictsFor(r.inst,r).some(x=>x.hard);
  return `<div class="panel stack" style="gap:10px;border-color:var(--accent)"><div class="row between"><h3>배치 확정 전 확인</h3><button class="btn sm" data-act="afask">닫기</button></div>
   <div class="small">확정하면 <b>강사 화면</b>에 공개됩니다. 학교 화면은 「5. 학교 공개」 때 바뀝니다. ${qt(['강사 화면: 「배치 확정」 표시, 학교가 동의했으면 담당자 연락처 보임','학교 화면: 아직 그대로','확정 뒤 강사를 바꾸면 다시 확정 필요','메일·문자는 자동으로 나가지 않음'])}
    </div>
   <div class="tw" style="max-height:360px;overflow:auto"><table><thead><tr><th style="width:32px"><input type="checkbox" data-afall ${list.every(afOn)?'checked':''} aria-label="모두 선택"></th><th>순</th><th>운영 대학</th><th>학교 · 학급</th><th>프로그램</th><th>요일 · 시간</th><th>배치 강사</th><th>확인할 점</th></tr></thead><tbody>
    ${list.map((r,i)=>`<tr><td><input type="checkbox" data-afsel="${r.id}" ${afOn(r)?'checked':''} aria-label="선택"></td><td class="mono muted">${i+1}</td><td class="nowrap">${tOrgTag(r)}</td><td class="nowrap"><b>${esc(shortSch(r.school))}</b> · ${esc(clsName(r))}${r.bundle?` <span class="chip bun ${bunBad(r)?'bad':''}">묶음 ${esc(r.bundle.name||'')}${bunBad(r)?' · 강사 다름':''}</span>`:''}</td><td class="small">${esc(prog(r.prog).name)}</td><td class="small nowrap">${daysTxt(r.days)} ${hm(r.ts)}~${hm(r.te)}</td><td class="nowrap">${esc(instName(r.inst))}${r.asst?` <span class="muted small">· 보조 ${esc(instName(r.asst))}</span>`:''}</td><td class="small">${cl(r)?'<span class="lv-crit">일정 겹침</span>':unmetReq(r).length?`<span class="lv-warn">요청 미반영: ${esc(unmetReq(r).join(', '))}</span>`:''}</td></tr>`).join('')}
   </tbody></table></div>
   <div class="row"><button class="btn pri" data-act="assignfinal" ${sel.length?'':'disabled'}>선택한 ${sel.length}학급 배치 확정</button><button class="btn" data-act="afask">취소</button><span class="small muted">강사 ${new Set(sel.map(r=>r.inst)).size}명 · 학교 ${new Set(sel.map(r=>r.school)).size}곳</span></div></div>`;
}
