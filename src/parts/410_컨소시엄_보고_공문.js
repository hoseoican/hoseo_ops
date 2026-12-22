/* ---------- 제출 이력: 최초 제출 → 보완 요청 → 보완 제출(n차) → 확인. 마일스톤은 consOrg.대학.subLog.기준월, 운영 보고는 rep.분기.log ---------- */
const csTs = v => String(v||'').slice(5,16).replace('-','.');
function csLogAdd(path, ent){ const L=csGet(path); csSet(path,(Array.isArray(L)?L:[]).concat([{...ent,by:ent.by||(csMine()?orgShort(csMine()):(S.adminName||'호서대'))}])); }
function csLogFix(L, first){ L=Array.isArray(L)?L:[]; if(first&&!L.some(x=>x.k==='sub')) L=[{k:'sub',at:first}].concat(L); return L; }
function csTimeline(L){ L=Array.isArray(L)?L:[]; if(!L.length) return ''; let n=0;
  const lab=x=>x.k==='sub'?'<b>최초 제출</b>':x.k==='resub'?`<b>보완 ${++n}차 제출</b>`:x.k==='fix'?'<span class="lv-warn"><b>보완 요청</b></span>':x.k==='ok'?'<span class="lv-ok"><b>확인 완료</b></span>':x.k==='cancel'||x.k==='unsub'?'제출 취소':x.k==='okx'?'확인 취소':esc(x.k);
  return `<div class="cs-tl small"><span class="muted">진행</span>${L.map(x=>`<span class="cs-tli" title="${esc((x.why?x.why+' · ':'')+(x.by||''))}">${lab(x)} ${csTs(x.at)}${x.k==='fix'&&x.why?` <span class="muted">(${esc(String(x.why).slice(0,24))}${String(x.why).length>24?'…':''})</span>`:''}</span>`).join('<span class="cs-tla">→</span>')}</div>`; }
const csMileFirst = (D,ym) => (D.subFirst||{})[ym] || ((csLogFix((D.subLog||{})[ym]).find(x=>x.k==='sub')||{}).at) || '';
/* 확인 대기 줄: 대학이 제출했는데 호서대가 아직 「제출 완료 확인」을 누르지 않은 곳. 누르면 그 대학으로 바로 이동 */
function csPendStrip(kind,cur){ if(csMine()) return ''; const U=CS_UNIVS(), ym=S.ui.csYm||csYm(), q=S.ui.csRq||csQNow();
  const L=U.map(o=>{ if(kind==='mile'){ const D=csOrgR(o), sb=(D.sub||{})[ym]; return sb&&!(D.subOk||{})[ym]?{o,at:sb}:null; } const R=((csOrgR(o).rep||{})[q])||{}; return R.subAt&&!R.ok?{o,at:R.subAt}:null; }).filter(Boolean);
  if(!L.length) return '';
  return `<div class="notice stack" style="gap:6px"><div><b>확인 대기 ${L.length}곳</b> <span class="small muted">· ${kind==='mile'?`${+ym.slice(5)}월 점검표`:`${CS_QN[q]} 운영 보고`}를 제출했고 호서대 확인을 기다리는 대학입니다. 대학을 눌러 내용을 보고 「제출 완료 확인」 또는 「보완 요청」을 눌러 주세요.</span></div><div class="row" style="gap:6px;flex-wrap:wrap">${L.map(x=>`<button class="btn sm ${x.o===cur?'pri':''}" data-act="csorgpick" data-o="${esc(x.o)}">${esc(csUS(x.o))} <span class="muted small">${esc(csTs(x.at))} 제출</span></button>`).join('')}</div></div>`; }
/* ---------- 마일스톤 점검표 ---------- */
function csPickOrg(k){ if(csMine()) return csMine(); const U=CS_UNIVS(); let o=S.ui.csOrg; if(!U.includes(o)) o=U.includes(MY_ORG)?MY_ORG:U[0]; return o; }
const csOrgSel = o => csMine()?`<b>${esc(o)}</b>`:`<select id="cs-org" aria-label="대학">${CS_UNIVS().map(x=>`<option ${x===o?'selected':''}>${esc(x)}</option>`).join('')}</select>`;
function csMile(){ const o=csPickOrg(), D=csOrgR(o), M=D.mile||{}, OQ=csMileQ(), q=Math.min(csQNow(),OQ), ym=S.ui.csYm||csYm(), sub=(D.sub||{})[ym], due=csMileDueOf(ym), adm=!csMine(), fixAny=Object.entries(D.subFix||{}).some(([m,f])=>f&&!(D.sub||{})[m]), lockM=!adm&&!fixAny&&!!(sub||(D.sub||{})[csYm()]);
  const okd=(D.subOk||{})[ym], fx=(D.subFix||{})[ym], fixOpen=fx&&!sub, reSub=fx&&sub, mLog=csLogFix((D.subLog||{})[ym], sub&&!fx?sub:''), first=csMileFirst(D,ym)||(sub&&!fx?sub:''), nRe=mLog.filter(x=>x.k==='resub').length;
  const pr=csProg(o,q), todoN=CS_MILES.filter(d=>d[1]===q&&csMCnt(d)&&!csMileDone(M[d[0]],d,o)).length, fixN=CS_MILES.filter(d=>(M[d[0]]||{}).st==='fix').length;
  const months=[]; for(let i=0;i<12;i++){ const d=new Date(csYear(),2+i,1); months.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`); }
  const open=S.ui.csMq||{[q]:true};
  const row=d=>{ const it=M[d[0]]||{}, cp=`consOrg.${o}.mile.${d[0]}`, done=csMileDone(it,d,o), auto=csMAuto(o,d), dis=(lockM&&it.st!=='fix')||(!adm&&d[1]>OQ)?'disabled':'', ex=!csMCnt(d);
    const ev=csMV(it,d,o), autoOx=d[4]==='ox'&&(it.v==null||it.v==='')&&ev;
    const inp=d[4]==='ox'?`<span class="cs-ox">${['O','X'].map(v=>`<button type="button" ${dis} class="${ev===v?'on':''}" data-act="csox" data-o="${esc(o)}" data-n="${d[0]}" data-v="${v}">${v}</button>`).join('')}</span>${autoOx?'<div class="small muted">자동</div>':''}`
      :`<input type="number" min="0" ${dis} style="width:64px" data-cp="${cp}.v" data-cat="${cp}" value="${esc(it.v??'')}" ${d[4]==='cls'&&auto?`placeholder="${auto.length}"`:''} aria-label="${d[4]==='c'?'건수':d[4]==='cls'?'학급 수':'횟수'}"> <span class="small muted">${csMUnit(d)}</span>`;
    const stc=it.st==='ok'?'<span class="chip ok">확인 완료</span>':it.st==='fix'?`<span class="chip warn" title="${esc(it.fixWhy||'')}">보완 요청</span>`:done?'<span class="chip">확인 전</span>':'<span class="chip">입력 전</span>';
    return `<tr class="${ex?'muted':''}"><td class="mono muted">${CS_MNO[d[0]]}</td><td>${esc(d[2])}${ex?` <span class="chip sm" title="${d[6].ex}년에 새로 넣은 항목 · 진행률·감점에 넣지 않음">${d[6].ex}년 점수 미반영</span>`:''}${auto&&(auto.length||d[4]==='cls')?`<div class="small ${auto.length?'lv-ok':'muted'}">운영현황: ${d[5]==='학교밖'?`학교밖 ${CS_QN[d[1]].replace(/^\d분기 /,'')} 운영`:esc(d[5])} ${auto.length}학급${d[4]==='cls'&&(it.v==null||it.v==='')?' · 실적에 자동 반영':''}${d[4]==='ox'&&auto.length?(autoOx?' · 첫 수업 시작 → 자동 O':(it.v==null||it.v==='')?' · 첫 수업 전':''):''}</div>`:''}</td><td class="small muted">예: ${esc(d[3])}${d[4]==='c'?'<div>0건이면 해당 없음</div>':''}</td><td class="nowrap">${inp}</td>
     <td class="nowrap">${stc}${adm?`<div class="row" style="gap:2px;margin-top:3px;flex-wrap:nowrap"><button class="btn sm" data-act="csmst" data-o="${esc(o)}" data-n="${d[0]}" data-v="ok">확인</button><button class="btn sm" data-act="csmst" data-o="${esc(o)}" data-n="${d[0]}" data-v="fix">보완</button></div>`:''}${it.st==='fix'&&it.fixWhy?`<div class="small lv-warn">${esc(it.fixWhy)}</div>`:''}</td>
     <td><input ${dis} data-cp="${cp}.note" data-cat="${cp}" value="${esc(it.note||'')}" placeholder="비고" style="width:100%"></td></tr>`; };
  return `${csPendStrip('mile',o)}<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><span class="small muted">대학</span>${csOrgSel(o)}<span class="small muted">점검 기준월</span><select id="cs-ym">${months.map(m=>`<option value="${m}" ${m===ym?'selected':''}>${m.slice(0,4)}년 ${+m.slice(5)}월</option>`).join('')}</select><button class="btn sm" data-act="csxls-mile" data-q="${q}" data-o="${esc(o)}" title="마일스톤 점검표 양식(엑셀)으로 다운로드">양식 다운로드</button>
    ${first?`<span class="chip">최초 제출 ${esc(csTs(first))}</span>`:''}${sub?`<span class="chip ${okd?'ok':'info'}">${+ym.slice(5)}월 ${reSub?`보완 ${nRe||1}차 제출`:'제출'} ${esc(csTs(sub))}${okd?' · 확인 완료':' · 확인 대기'}</span>`:fixOpen?`<span class="chip warn">${+ym.slice(5)}월 보완 진행 중 · 다시 제출 전</span>`:`<span class="chip ${csToday()>due?'x':'warn'}">${+ym.slice(5)}월 제출 전 · 마감 ${csFmtD(due)}</span>`}
    <span style="flex:1"></span>${adm?(sub?(okd?`<span class="small muted">${esc(String(okd.at||'').slice(5,16).replace('-','.'))} 확인 완료</span> <button class="btn sm" data-act="csmok" data-o="${esc(o)}" data-v="">확인 취소</button>`:`<button class="btn sm pri" data-act="csmok" data-o="${esc(o)}" data-v="1">제출 완료 확인</button>`)+` <button class="btn sm" data-act="csmfix" data-o="${esc(o)}">보완 요청</button>`:(o===MY_ORG?`<button class="btn sm pri" data-act="csask" data-k="mile" data-o="${esc(o)}">${fixOpen?'보완 후 다시 제출하기':'제출하기'}</button>`:'')):sub?`<span class="small muted">제출 후에는 고칠 수 없습니다 · 수정이 필요하면 호서대에 요청</span>`:lockM?`<span class="small muted">${+csYm().slice(5)}월 점검표 제출 완료 · 보완 요청 항목만 고칠 수 있습니다</span>`:`<button class="btn sm pri" data-act="csask" data-k="mile" data-o="${esc(o)}">${fixOpen?'보완 후 다시 제출하기':'제출하기'}</button>`}</div>
   ${fixOpen?`<div class="notice bad stack" style="gap:4px"><b>호서대에서 ${+ym.slice(5)}월 점검표 보완을 요청했습니다</b><div class="small">${esc(fx.why||'')}</div><div class="small">${adm?'대학이 고친 뒤 다시 제출하면 「보완 n차 제출」로 표시됩니다.':'보완 기간에는 점검표 칸을 다시 고칠 수 있습니다. 내용을 고친 뒤 「보완 후 다시 제출하기」를 눌러 주세요.'} <span class="muted">(${esc(csTs(fx.at))} 요청${first?` · 최초 제출 ${esc(csTs(first))}`:''})</span></div></div>`:''}
   ${csTimeline(mLog)}
   ${lockM?`<div class="iss lv-info small">제출한 점검표는 고칠 수 없습니다. 호서대가 「보완」을 요청한 항목만 고칠 수 있고, 다른 수정이 필요하면 호서대에 요청해 주세요.</div>`:''}
   ${adm?`<div class="row small" style="gap:6px;flex-wrap:wrap;align-items:center"><b>대학 입력 열기</b>${[1,2,3,4].map(qq=>`<button class="fchip ${qq===OQ?'on':''}" data-act="csmopen" data-v="${qq}">${qq}분기까지</button>`).join('')}${qt(['고른 분기까지 대학이 입력·제출할 수 있음','열지 않은 분기는 대학 화면에서 닫혀 보이고 진행률·판정에서도 빠짐',`${csYear()}년 설정 · 해마다 따로 정함`])}</div>`:''}
   <div class="cs-kps">${csKp(`${pr.done} / ${pr.need}`,'누적 완료 / 누적 예정')}${csKp(pr.p==null?'-':pr.p+'%','사업 진행률',csRateC(pr.p))}${csKp(todoN+'개','이번 분기 미완료')}${csKp(fixN+'개','보완 요청',fixN?'lv-warn':'')}</div>
   <div class="tw"><table class="cs-mt"><thead><tr><th style="width:36px">연번</th><th>마일스톤</th><th>근거 예시 (증빙 자료)</th><th style="width:130px">실적</th><th style="width:150px">확인</th><th style="width:16%">비고</th></tr></thead><tbody>
   ${[1,2,3,4].map(qq=>qq>OQ&&!adm?`<tr class="cs-qh"><td colspan="6">${ico('chevr')} ${CS_QN[qq]} <span class="muted" style="font-weight:400">· 아직 열리지 않았습니다 (호서대가 입력을 열면 작성)</span></td></tr>`:`<tr class="cs-qh" data-act="csmq" data-v="${qq}"><td colspan="6">${ico((open[qq])?'chev':'chevr')} ${CS_QN[qq]}${qq===q?' · 이번 분기':''}${qq>OQ?' · <span class="lv-warn">대학 입력 닫힘</span>':''} <span class="muted" style="font-weight:400">· 완료 ${CS_MILES.filter(d=>d[1]===qq&&csMCnt(d)&&csMileDone(M[d[0]],d,o)).length}/${CS_MILES.filter(d=>d[1]===qq&&csMCnt(d)).length}</span></td></tr>${open[qq]?CS_MILES.filter(d=>d[1]===qq).map(row).join(''):''}`).join('')}
   </tbody></table></div>
   <div class="small muted">완료 기준: O 표시, 또는 횟수·학급 수 1 이상. 민원은 0건(해당 없음)도 완료. 학교밖 학급 수는 운영현황(그 분기에 시작한 학교밖 학급)으로 자동 채움, 「매칭·운영 개시」는 운영현황에 그 시기 학급이 있고 첫 수업일이 지나면 자동 O. 다르면 직접 고쳐 입력. 해당하지 않는 마일스톤은 사업관리위원회 승인 후 비고에 대체 과업을 적어 주세요. 매월 마감(기본 ${csCfg().mileDay}일)까지 「점검표 제출」을 눌러야 성실도 감점이 없습니다.</div>`; }
/* ---------- 한글(HWPX) 양식 채우기: cs_hwpx/*.json = 첨부 양식(hwpx)을 풀어 둔 파일. 표 칸(행·열 주소)에 값을 넣고 다시 묶음 ---------- */
const HX_TPL = {};
function hxTpl(k){ if(HX_TPL[k]) return Promise.resolve(HX_TPL[k]); return fetch('cs_hwpx/'+k+'.json?v='+LIB_VER).then(r=>{ if(!r.ok) throw new Error('한글 양식 파일을 불러오지 못했습니다'); return r.json(); }).then(j=>(HX_TPL[k]=j)); }
const HX_CRC = (()=>{ const t=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[n]=c>>>0; } return t; })();
function hxCrc(u){ let c=0xFFFFFFFF; for(let i=0;i<u.length;i++) c=HX_CRC[(c^u[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
function hxZip(entries,type){ const enc=new TextEncoder(), parts=[], cen=[]; let off=0;
  entries.forEach(e=>{ const nm=enc.encode(e.name), d=e.data, crc=hxCrc(d), h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true); h.setUint16(4,20,true); h.setUint16(6,0x0800,true); h.setUint16(12,0x21,true); h.setUint32(14,crc,true); h.setUint32(18,d.length,true); h.setUint32(22,d.length,true); h.setUint16(26,nm.length,true);
    parts.push(new Uint8Array(h.buffer),nm,d);
    const c=new DataView(new ArrayBuffer(46)); c.setUint32(0,0x02014b50,true); c.setUint16(4,20,true); c.setUint16(6,20,true); c.setUint16(8,0x0800,true); c.setUint16(14,0x21,true); c.setUint32(16,crc,true); c.setUint32(20,d.length,true); c.setUint32(24,d.length,true); c.setUint16(28,nm.length,true); c.setUint32(42,off,true);
    cen.push(new Uint8Array(c.buffer),nm); off+=30+nm.length+d.length; });
  const cs=cen.reduce((a,x)=>a+x.length,0), e=new DataView(new ArrayBuffer(22)); e.setUint32(0,0x06054b50,true); e.setUint16(8,entries.length,true); e.setUint16(10,entries.length,true); e.setUint32(12,cs,true); e.setUint32(16,off,true);
  return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:type||'application/zip'}); }
function hxPack(T,sec){ const enc=new TextEncoder(); return hxZip(T.files.map(f=>({name:f.n,data:f.n==='Contents/section0.xml'?enc.encode(sec):f.t!=null?enc.encode(f.t):Uint8Array.from(atob(f.b),ch=>ch.charCodeAt(0))})),'application/hwp+zip'); }
const hxEsc = t => String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function hxTables(x){ const out=[], st=[], re=/<hp:tbl\b|<\/hp:tbl>/g; let m; while((m=re.exec(x))){ if(m[0]==='</hp:tbl>'){ const a=st.pop(); if(!st.length) out.push([a,m.index+9]); } else st.push(m.index); } return out; }
function hxSetIn(seg,val){ const t=hxEsc(val).replace(/\n/g,'<hp:lineBreak/>'); seg=seg.replace(/<hp:linesegarray>[\s\S]*?<\/hp:linesegarray>/g,'');
  if(/<hp:t>/.test(seg)){ let first=true; return seg.replace(/<hp:t>[^<]*<\/hp:t>/g,()=>{ if(first){ first=false; return '<hp:t>'+t+'</hp:t>'; } return ''; }); }
  return seg.replace(/<hp:run charPrIDRef="(\d+)"(?:\/>|>\s*<\/hp:run>)/,(m,id)=>'<hp:run charPrIDRef="'+id+'"><hp:t>'+t+'</hp:t></hp:run>'); }
/* 표 ti의 칸들에 값 넣기: V = {'행,열': 값} */
function hxCells(x,ti,V){ const T=hxTables(x)[ti]; if(!T) return x; let tx=x.slice(T[0],T[1]);
  Object.entries(V).forEach(([k,v])=>{ if(v==null||v==='') return; if(v===false) v=''; const [r,c]=k.split(','), mk='<hp:cellAddr colAddr="'+c+'" rowAddr="'+r+'"/>', i=tx.indexOf(mk); if(i<0) return; const a=tx.lastIndexOf('<hp:tc ',i); tx=tx.slice(0,a)+hxSetIn(tx.slice(a,i),v)+tx.slice(i); });
  return x.slice(0,T[0])+tx+x.slice(T[1]); }
/* 표 ti 끝에 마지막 줄을 n번 복제(행 주소 이어서) */
function hxAddRows(x,ti,n){ if(n<=0) return x; const T=hxTables(x)[ti]; let tx=x.slice(T[0],T[1]); const rows=tx.match(/<hp:tr>[\s\S]*?<\/hp:tr>/g)||[]; if(!rows.length) return x;
  const last=rows[rows.length-1], r0=+((last.match(/rowAddr="(\d+)"/)||[])[1]||0); let add='';
  for(let k=1;k<=n;k++) add+=last.replace(/rowAddr="\d+"/g,'rowAddr="'+(r0+k)+'"').replace(/<hp:t>[^<]*<\/hp:t>/g,'');
  const at=tx.lastIndexOf(last)+last.length; tx=tx.slice(0,at)+add+tx.slice(at); tx=tx.replace(/(<hp:tbl\b[^>]*?rowCnt=")(\d+)"/,(m,a,b)=>a+(+b+n)+'"');
  return x.slice(0,T[0])+tx+x.slice(T[1]); }
/* 글자(예: 「나. 우수사례」)가 있는 문단 바로 다음 빈 문단에 글 넣기 */
function hxParaAfter(x,mark,val){ if(!val) return x; const i=x.indexOf(mark); if(i<0) return x; const e=x.indexOf('</hp:p>',i)+7, n=x.indexOf('</hp:p>',e)+7; return x.slice(0,e)+hxSetIn(x.slice(e,n),val)+x.slice(n); }
const hxP = (a,b) => b?(Math.round(a/b*1000)/10).toFixed(1):'';
const hxN = v => v?Number(v).toLocaleString():'';
const HX_U = ['호서','상명','유원','단국','연암'];
async function hxRepOne(q,o){ await kitEnsure(); const T=await hxTpl('rep_one'); let x=T.files.find(f=>f.n==='Contents/section0.xml').t; const R=((csOrgR(o).rep||{})[q])||{};
  x=hxCells(x,1,{'0,0':o});
  const V=CS_OPROWS.map(([g,per])=>csOpVal(o,q,g,per)), S2=V.reduce((t,v)=>({cls:t.cls+v.cls,ses:t.ses+v.ses,stu:t.stu+v.stu}),{cls:0,ses:0,stu:0}), c2={};
  V.forEach((v,i)=>{ const r=i+1; c2[r+',2']=hxN(v.cls); c2[r+',3']=hxN(v.ses); c2[r+',4']=hxN(v.stu); c2[r+',5']=v.cls?hxP(v.cls,S2.cls):''; c2[r+',6']=v.ses?hxP(v.ses,S2.ses):''; });
  Object.assign(c2,{'9,2':hxN(S2.cls)||'0','9,3':hxN(S2.ses)||'0','9,4':hxN(S2.stu)||'0','9,5':S2.cls?'100.0':'','9,6':S2.ses?'100.0':''}); x=hxCells(x,2,c2);
  const tr=R.train||{}, g=k=>+(tr[k]||{}).goal||0, t=k=>+(tr[k]||{}).got||0;
  x=hxCells(x,3,{'1,2':hxN(g('in')),'1,3':hxN(t('in')),'1,4':hxP(t('in'),g('in')),'2,2':hxN(g('out')),'2,3':hxN(t('out')),'2,4':hxP(t('out'),g('out')),'3,2':hxN(g('in')+g('out')),'3,3':hxN(t('in')+t('out')),'3,4':hxP(t('in')+t('out'),g('in')+g('out'))});
  const D=csDevOf(o,q).filter(d=>d.name); x=hxAddRows(x,4,D.length-5); const c4={}; D.forEach((d,i)=>{ const r=i+1; c4[r+',0']=String(r); c4[r+',1']=d.name; c4[r+',2']=d.kind; c4[r+',3']=d.plan; c4[r+',4']=d.lesson; c4[r+',5']=d.ppt; c4[r+',6']=d.note; }); for(let r=D.length+1;r<=5;r++) c4[r+',0']=false; x=hxCells(x,4,c4);
  const B=csBudW(R), c5={}; let tb=0,ts=0; CS_BUD.forEach((k,i)=>{ const v=B[k]||{}, b=+v.b||0, sp=+v.s||0; tb+=b; ts+=sp; const r=i+1; c5[r+',1']=hxN(b); c5[r+',2']=hxN(sp); c5[r+',3']=b?hxN(b-sp):''; c5[r+',4']=v.note; }); Object.assign(c5,{'9,1':hxN(tb),'9,2':hxN(ts),'9,3':tb?hxN(tb-ts):'','9,4':R.budAt?'기준일 '+R.budAt:''}); x=hxCells(x,5,c5);
  const E=(R.press||[]).filter(e=>e.t||e.d); x=hxAddRows(x,6,E.length-2); const c6={}; E.forEach((e,i)=>{ const r=i+1; c6[r+',0']=String(r); c6[r+',1']=e.d; c6[r+',2']=e.t; c6[r+',3']=e.by; c6[r+',4']=[e.note,e.url].filter(Boolean).join(' '); }); for(let r=E.length+1;r<=2;r++) c6[r+',0']=false; x=hxCells(x,6,c6);
  x=hxParaAfter(x,'나. 우수사례',R.best); x=hxParaAfter(x,'다. 건의사항',R.ask);
  return hxPack(T,x); }
async function hxRepAll(q,U){ await kitEnsure(); const T=await hxTpl('rep_all'); let x=T.files.find(f=>f.n==='Contents/section0.xml').t; const repOf=o=>((csOrgR(o).rep||{})[q])||{}, col=o=>HX_U.indexOf(csUS(o));
  const V={}; U.forEach(o=>{ V[o]=CS_OPROWS.map(([g,per])=>csOpVal(o,q,g,per)); }); const rt=i=>U.reduce((t,o)=>({cls:t.cls+V[o][i].cls,ses:t.ses+V[o][i].ses}),{cls:0,ses:0}), G=CS_OPROWS.map((_,i)=>rt(i)).reduce((t,v)=>({cls:t.cls+v.cls,ses:t.ses+v.ses}),{cls:0,ses:0}), c2={};
  U.forEach(o=>{ const j=col(o); if(j<0) return; let a={cls:0,ses:0,stu:0}; V[o].forEach((v,i)=>{ const r=i+2; c2[r+','+(2+j)]=hxN(v.cls); c2[r+','+(7+j)]=hxN(v.ses); c2[r+','+(12+j)]=hxN(v.stu); a.cls+=v.cls; a.ses+=v.ses; a.stu+=v.stu; }); c2['10,'+(2+j)]=hxN(a.cls)||'0'; c2['10,'+(7+j)]=hxN(a.ses)||'0'; c2['10,'+(12+j)]=hxN(a.stu)||'0'; });
  CS_OPROWS.forEach((_,i)=>{ const t=rt(i), r=i+2; c2[r+',17']=t.cls?hxP(t.cls,G.cls):''; c2[r+',18']=t.ses?hxP(t.ses,G.ses):''; }); c2['10,17']=G.cls?'100.0':''; c2['10,18']=G.ses?'100.0':''; x=hxCells(x,2,c2);
  const tv=(o,k,f)=>+(((repOf(o).train||{})[k])||{})[f]||0, c3={}; let sg={in:0,out:0}, st={in:0,out:0};
  U.forEach(o=>{ const j=col(o); if(j<0) return; [['in',2],['out',3]].forEach(([k,r])=>{ c3[r+','+(2+j)]=hxN(tv(o,k,'goal')); c3[r+','+(7+j)]=hxN(tv(o,k,'got')); sg[k]+=tv(o,k,'goal'); st[k]+=tv(o,k,'got'); }); c3['4,'+(2+j)]=hxN(tv(o,'in','goal')+tv(o,'out','goal')); c3['4,'+(7+j)]=hxN(tv(o,'in','got')+tv(o,'out','got')); });
  c3['2,12']=hxP(st.in,sg.in); c3['3,12']=hxP(st.out,sg.out); c3['4,12']=hxP(st.in+st.out,sg.in+sg.out); x=hxCells(x,3,c3);
  const D=[]; U.forEach(o=>csDevOf(o,q).filter(d=>d.name).forEach(d=>D.push({...d,name:'['+csUS(o)+'] '+d.name}))); x=hxAddRows(x,4,D.length-5); const c4={}; D.forEach((d,i)=>{ const r=i+1; c4[r+',0']=String(r); c4[r+',1']=d.name; c4[r+',2']=d.kind; c4[r+',3']=d.plan; c4[r+',4']=d.lesson; c4[r+',5']=d.ppt; c4[r+',6']=d.note; }); for(let r=D.length+1;r<=5;r++) c4[r+',0']=false; x=hxCells(x,4,c4);
  const c5={}; let tb=0,ts=0; CS_BUD.forEach((k,i)=>{ let b=0,sp=0; U.forEach(o=>{ const v=csBudW(repOf(o))[k]||{}; b+=+v.b||0; sp+=+v.s||0; }); tb+=b; ts+=sp; const r=i+1; c5[r+',1']=hxN(b); c5[r+',2']=hxN(sp); c5[r+',3']=b?hxN(b-sp):''; }); Object.assign(c5,{'9,1':hxN(tb),'9,2':hxN(ts),'9,3':tb?hxN(tb-ts):''}); x=hxCells(x,5,c5);
  const E=[]; U.forEach(o=>(repOf(o).press||[]).filter(e=>e.t||e.d).forEach(e=>E.push({...e,note:['['+csUS(o)+']',e.note].filter(Boolean).join(' ')}))); x=hxAddRows(x,6,E.length-2); const c6={}; E.forEach((e,i)=>{ const r=i+1; c6[r+',0']=String(r); c6[r+',1']=e.d; c6[r+',2']=e.t; c6[r+',3']=e.by; c6[r+',4']=[e.note,e.url].filter(Boolean).join(' '); }); for(let r=E.length+1;r<=2;r++) c6[r+',0']=false; x=hxCells(x,6,c6);
  const joinF=f=>U.map(o=>repOf(o)[f]?'['+csUS(o)+'] '+repOf(o)[f]:'').filter(Boolean).join('\n');
  x=hxParaAfter(x,'나. 우수사례',joinF('best')); x=hxParaAfter(x,'다. 건의사항',joinF('ask'));
  return hxPack(T,x); }
/* 마일스톤 점검표 한글 양식의 표(1번)를 지금 마일스톤 목록으로 다시 짬: 분기 첫 줄(구분 칸 세로 병합)은 그 분기 원래 줄을, 나머지는 보통 줄을 본뜸 */
function hxMileTbl(x){ const T=hxTables(x)[1]; if(!T) return x; let tx=x.slice(T[0],T[1]); const rows=tx.match(/<hp:tr>[\s\S]*?<\/hp:tr>/g)||[]; if(rows.length<3) return x;
  const head=rows[0], firsts=rows.slice(1).filter(r=>/colAddr="0" rowAddr="/.test(r)), normal=rows.slice(1).find(r=>!/colAddr="0" rowAddr="/.test(r)); if(firsts.length<4||!normal) return x;
  const H=+((normal.match(/<hp:cellSz width="\d+" height="(\d+)"/)||[])[1]||282);
  const setC=(row,c,v)=>{ const mk=row.match(new RegExp('<hp:cellAddr colAddr="'+c+'" rowAddr="\\d+"\\/>')); if(!mk) return row; const i=row.indexOf(mk[0]), a=row.lastIndexOf('<hp:tc ',i); return row.slice(0,a)+hxSetIn(row.slice(a,i),v)+row.slice(i); };
  let out=head, r=1;
  [1,2,3,4].forEach((qq,qi)=>{ const L=CS_MILES.filter(d=>d[1]===qq); L.forEach((d,j)=>{ let row=(j===0?firsts[qi]:normal).replace(/rowAddr="\d+"/g,'rowAddr="'+r+'"');
      if(j===0){ const a=row.indexOf('<hp:cellAddr colAddr="0"'), b=row.indexOf('</hp:tc>',a); row=row.slice(0,a)+row.slice(a,b).replace(/rowSpan="\d+"/,'rowSpan="'+L.length+'"').replace(/(<hp:cellSz width="\d+" height=")\d+"/,'$1'+(H*L.length)+'"')+row.slice(b); }
      row=setC(row,1,String(CS_MNO[d[0]])); row=setC(row,2,d[2]+(csMCnt(d)?'':' ('+d[6].ex+'년 점수 미반영)')); row=setC(row,3,d[3]); row=setC(row,4,d[4]==='ox'?'O / X':'(    )'+csMUnit(d)); row=setC(row,5,' ');
      out+=row; r++; }); });
  const a=tx.indexOf(head), z=tx.lastIndexOf(rows[rows.length-1])+rows[rows.length-1].length;
  tx=tx.slice(0,a)+out+tx.slice(z); tx=tx.replace(/(<hp:tbl\b[^>]*?rowCnt=")(\d+)"/,(m,p1)=>p1+r+'"');
  return x.slice(0,T[0])+tx+x.slice(T[1]); }
async function hxMileOne(q,o){ const T=await hxTpl('mile'); let x=T.files.find(f=>f.n==='Contents/section0.xml').t; const D=csOrgR(o), M=D.mile||{}, ym=csYm(), sb=(D.sub||{})[ym];
  x=hxCells(x,0,{'0,1':o,'0,3':ym.slice(0,4)+'년 ('+(+ym.slice(5))+')월','1,3':sb?String(sb).slice(0,10).replace(/-/g,'. ')+'.':''});
  x=hxMileTbl(x);
  const c1={}; CS_MILES.forEach(d=>{ const it=M[d[0]]||{}, v=csMV(it,d,o), rw=CS_MNO[d[0]]; if(v!=null&&v!=='') c1[rw+',4']=d[4]==='ox'?v:'( '+v+' )'+csMUnit(d); if(it.note) c1[rw+',5']=it.note; }); x=hxCells(x,1,c1);
  const c2={}; [1,2,3,4].forEach(qq=>{ if(qq>q) return; const p=csProg(o,qq); c2[qq+',3']=String(p.done); c2[qq+',4']=(p.p==null?'-':p.p)+'%'; c2[qq+',5']=CS_JL[csFinal(o,qq)]||''; }); x=hxCells(x,2,c2);
  return hxPack(T,x); }
async function csHwpRep(q,orgs){ const all=orgs.length>1, Y=csYear(), qn=CS_QN[q].replace(/ .*/,'');
  if(!all){ const b=await hxRepOne(q,orgs[0]); return saveBinaryBuf(await b.arrayBuffer(),`${Y} ${qn} 운영 보고 ${csUS(orgs[0])}.hwpx`,'운영 보고(한글)를 다운로드했습니다'); }
  const L=[{name:`${Y} ${qn} 운영 보고 통합.hwpx`,data:new Uint8Array(await (await hxRepAll(q,orgs)).arrayBuffer())}];
  for(const o of orgs) L.push({name:`${Y} ${qn} 운영 보고 ${csUS(o)}.hwpx`,data:new Uint8Array(await (await hxRepOne(q,o)).arrayBuffer())});
  return saveBinaryBuf(await hxZip(L).arrayBuffer(),`${Y} ${qn} 운영 보고 (통합·대학별).zip`,'운영 보고(한글) 통합·대학별 파일을 다운로드했습니다'); }
async function csHwpMile(q,orgs){ const all=orgs.length>1, Y=csYear(), m=+csYm().slice(5);
  if(!all){ const b=await hxMileOne(q,orgs[0]); return saveBinaryBuf(await b.arrayBuffer(),`${Y} 마일스톤 점검표 ${csUS(orgs[0])} (${m}월).hwpx`,'마일스톤 점검표(한글)를 다운로드했습니다'); }
  const L=[]; const xb=await csXlsMile(q,orgs,true); if(xb) L.push({name:`${Y} 마일스톤 점검표 통합 (${m}월).xlsx`,data:new Uint8Array(xb)});
  for(const o of orgs) L.push({name:`${Y} 마일스톤 점검표 ${csUS(o)} (${m}월).hwpx`,data:new Uint8Array(await (await hxMileOne(q,o)).arrayBuffer())});
  return saveBinaryBuf(await hxZip(L).arrayBuffer(),`${Y} 마일스톤 점검표 (통합·대학별, ${m}월).zip`,'마일스톤 점검표 통합·대학별 파일을 다운로드했습니다'); }
/* ---------- 양식 내려받기 (엑셀: 첨부 한글 양식과 같은 표 구성) ---------- */
function csXlsKit(){ const thin={style:'thin',color:{argb:'FF999999'}}, B={top:thin,left:thin,bottom:thin,right:thin};
  const put=(ws,r,c,v,o)=>{ const cell=ws.getCell(r,c); cell.value=v==null?'':v; cell.border=B; cell.alignment={vertical:'middle',horizontal:(o&&o.al)||'center',wrapText:true}; if(o&&o.h){ cell.font={bold:true}; cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF2EDEC'}}; } if(o&&o.b) cell.font={bold:true}; if(o&&o.fmt) cell.numFmt=o.fmt; return cell; };
  const box=(ws,r1,c1,r2,c2,v,o)=>{ for(let r=r1;r<=r2;r++) for(let c=c1;c<=c2;c++){ const cell=ws.getCell(r,c); cell.border=B; } if(r2>r1||c2>c1) ws.mergeCells(r1,c1,r2,c2); put(ws,r1,c1,v,o); };
  const title=(ws,r,t,n)=>{ ws.mergeCells(r,1,r,n); const c=ws.getCell(r,1); c.value=t; c.font={bold:true,size:14}; c.alignment={horizontal:'center'}; };
  const sec=(ws,r,t)=>{ const c=ws.getCell(r,1); c.value=t; c.font={bold:true,size:12}; };
  return {put,box,title,sec}; }
const csPctN = (a,b) => b?Math.round(a/b*1000)/1000:'';
async function csXlsRep(q,orgs){ if(typeof ExcelJS==='undefined') throw new Error('엑셀 도구를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'); await kitEnsure();
  const K=csXlsKit(), wb=new ExcelJS.Workbook(), P='0.0%', all=orgs.length>1, U=orgs;
  const repOf=o=>((csOrgR(o).rep||{})[q])||{};
  const devOf=o=>csDevOf(o,q);
  if(all){ /* 통합 양식 */
    const n=U.length, ws=wb.addWorksheet('통합'); ws.getColumn(1).width=9; ws.getColumn(2).width=11; for(let c=3;c<=4+n*3;c++) ws.getColumn(c).width=9;
    let r=1; K.title(ws,r,`${CS_QN[q]} 운영 보고 (충남 1권역)`,4+n*3); r+=2; K.sec(ws,r,'1. 프로그램 운영 현황표'); r++;
    K.box(ws,r,1,r+1,2,'운영 시기',{h:1}); K.box(ws,r,3,r,2+n,'학급수(개)',{h:1}); K.box(ws,r,3+n,r,2+2*n,'차시(차시)',{h:1}); K.box(ws,r,3+2*n,r,2+3*n,'인원(명)',{h:1}); K.box(ws,r,3+3*n,r+1,3+3*n,'비중(학급)\n%',{h:1}); K.box(ws,r,4+3*n,r+1,4+3*n,'비중(차시)\n%',{h:1});
    [0,1,2].forEach(b=>U.forEach((o,i)=>K.put(ws,r+1,3+b*n+i,csUS(o),{h:1}))); r+=2;
    const V={}; U.forEach(o=>{ V[o]=CS_OPROWS.map(([g,per])=>csOpVal(o,q,g,per)); }); const rt=i=>U.reduce((t,o)=>({cls:t.cls+V[o][i].cls,ses:t.ses+V[o][i].ses}),{cls:0,ses:0}); const G=CS_OPROWS.map((_,i)=>rt(i)).reduce((t,x)=>({cls:t.cls+x.cls,ses:t.ses+x.ses}),{cls:0,ses:0});
    CS_OPROWS.forEach(([g,per],i)=>{ if(i%4===0) K.box(ws,r,1,r+3,1,g,{b:1}); K.put(ws,r,2,per); ['cls','ses','stu'].forEach((k,b)=>U.forEach((o,j)=>K.put(ws,r,3+b*n+j,V[o][i][k]||''))); const t=rt(i); K.put(ws,r,3+3*n,csPctN(t.cls,G.cls),{fmt:P}); K.put(ws,r,4+3*n,csPctN(t.ses,G.ses),{fmt:P}); r++; });
    K.box(ws,r,1,r,2,'합계',{h:1}); ['cls','ses','stu'].forEach((k,b)=>U.forEach((o,j)=>K.put(ws,r,3+b*n+j,V[o].reduce((a,x)=>a+x[k],0),{b:1}))); K.put(ws,r,3+3*n,1,{fmt:P,b:1}); K.put(ws,r,4+3*n,1,{fmt:P,b:1}); r+=2;
    K.sec(ws,r,'2. 강사연수'); r++; K.box(ws,r,1,r+1,1,'순',{h:1}); K.box(ws,r,2,r+1,2,'구분',{h:1}); K.box(ws,r,3,r,2+n,'목표 인원(명)',{h:1}); K.box(ws,r,3+n,r,2+2*n,'참여 인원(명)',{h:1}); K.box(ws,r,3+2*n,r+1,3+2*n,'비율\n%',{h:1}); [0,1].forEach(b=>U.forEach((o,i)=>K.put(ws,r+1,3+b*n+i,csUS(o),{h:1}))); r+=2;
    const tv=(o,k,f)=>+(((repOf(o).train||{})[k])||{})[f]||0; let sg=0,st=0;
    [['in','내부'],['out','외부']].forEach(([k,l],i)=>{ K.put(ws,r,1,i+1); K.put(ws,r,2,l); let a=0,b=0; U.forEach((o,j)=>{ K.put(ws,r,3+j,tv(o,k,'goal')||''); K.put(ws,r,3+n+j,tv(o,k,'got')||''); a+=tv(o,k,'goal'); b+=tv(o,k,'got'); }); sg+=a; st+=b; K.put(ws,r,3+2*n,csPctN(b,a),{fmt:P}); r++; });
    K.box(ws,r,1,r,2,'합계',{h:1}); U.forEach((o,j)=>{ K.put(ws,r,3+j,tv(o,'in','goal')+tv(o,'out','goal'),{b:1}); K.put(ws,r,3+n+j,tv(o,'in','got')+tv(o,'out','got'),{b:1}); }); K.put(ws,r,3+2*n,csPctN(st,sg),{fmt:P,b:1}); r+=2;
    K.sec(ws,r,'3. 프로그램 개발'); r++; ['순','대학','프로그램','신규/고도화','기획/차시구성안','회차별 학습과정안','PPT/동영상','비고(완료 예정일)'].forEach((h,i)=>K.put(ws,r,1+i,h,{h:1})); r++;
    let no=0; U.forEach(o=>devOf(o).forEach(x=>{ no++; [no,csUS(o),x.name,x.kind,x.plan,x.lesson,x.ppt,x.note].forEach((v,i)=>K.put(ws,r,1+i,v||'',i===2?{al:'left'}:null)); r++; })); if(!no){ for(let k=0;k<3;k++){ for(let i=0;i<8;i++) K.put(ws,r,1+i,i===0?k+1:''); r++; } } r++;
    K.sec(ws,r,'4. 예산집행율'); r++; K.box(ws,r,1,r,3,'사업비 항목',{h:1}); ['예산액','지출액','잔액','집행률'].forEach((h,i)=>K.put(ws,r,4+i,h,{h:1})); r++;
    let TB=0,TS=0; CS_BUD.forEach(k=>{ let b=0,sp=0; U.forEach(o=>{ const x=csBudW(repOf(o))[k]||{}; b+=+x.b||0; sp+=+x.s||0; }); TB+=b; TS+=sp; K.box(ws,r,1,r,3,k,{al:'left'}); K.put(ws,r,4,b,{fmt:'#,##0'}); K.put(ws,r,5,sp,{fmt:'#,##0'}); K.put(ws,r,6,b-sp,{fmt:'#,##0'}); K.put(ws,r,7,csPctN(sp,b),{fmt:P}); r++; });
    K.box(ws,r,1,r,3,'합계',{h:1}); K.put(ws,r,4,TB,{fmt:'#,##0',b:1}); K.put(ws,r,5,TS,{fmt:'#,##0',b:1}); K.put(ws,r,6,TB-TS,{fmt:'#,##0',b:1}); K.put(ws,r,7,csPctN(TS,TB),{fmt:P,b:1}); r+=2;
    K.sec(ws,r,'5. 기타사항'); r++; ws.getCell(r,1).value='가. 보도자료'; r++; ['순','대학','일자','기사명','','','보도기관','비고'].forEach((h,i)=>K.put(ws,r,1+i,h,{h:1})); ws.mergeCells(r,4,r,6); r++;
    no=0; U.forEach(o=>(repOf(o).press||[]).forEach(x=>{ no++; K.put(ws,r,1,no); K.put(ws,r,2,csUS(o)); K.put(ws,r,3,x.d||''); K.box(ws,r,4,r,6,x.t||'',{al:'left'}); K.put(ws,r,7,x.by||''); K.put(ws,r,8,[x.note,x.url].filter(Boolean).join(' ')); r++; })); if(!no){ K.put(ws,r,1,1); K.box(ws,r,4,r,6,''); [2,3,7,8].forEach(c=>K.put(ws,r,c,'')); r++; } r++;
    [['나. 우수사례','best'],['다. 건의사항','ask']].forEach(([l,f])=>{ ws.getCell(r,1).value=l; r++; const txt=U.map(o=>repOf(o)[f]?`[${csUS(o)}] ${repOf(o)[f]}`:'').filter(Boolean).join('\n'); K.box(ws,r,1,r+3,4+n*3>8?8:4+n*3,txt,{al:'left'}); ws.getCell(r,1).alignment={vertical:'top',horizontal:'left',wrapText:true}; r+=5; });
  }
  U.forEach(o=>{ /* 대학별 양식 */
    const ws=wb.addWorksheet(csUS(o).slice(0,28)), R=repOf(o); [8,12,11,11,11,11,11,14].forEach((w,i)=>ws.getColumn(i+1).width=w);
    let r=1; K.title(ws,r,`${CS_QN[q]} 운영 보고 · ${o}`,8); r+=2; K.sec(ws,r,'1. 프로그램 운영 현황표'); r++;
    K.box(ws,r,1,r,2,'운영 시기',{h:1}); ['학급수(개)','차시(차시)','인원(명)','비중(학급) %','비중(차시) %'].forEach((h,i)=>K.put(ws,r,3+i,h,{h:1})); r++;
    const V=CS_OPROWS.map(([g,per])=>csOpVal(o,q,g,per)), T=V.reduce((t,x)=>({cls:t.cls+x.cls,ses:t.ses+x.ses,stu:t.stu+x.stu}),{cls:0,ses:0,stu:0});
    CS_OPROWS.forEach(([g,per],i)=>{ if(i%4===0) K.box(ws,r,1,r+3,1,g,{b:1}); K.put(ws,r,2,per); K.put(ws,r,3,V[i].cls||''); K.put(ws,r,4,V[i].ses||''); K.put(ws,r,5,V[i].stu||''); K.put(ws,r,6,csPctN(V[i].cls,T.cls),{fmt:P}); K.put(ws,r,7,csPctN(V[i].ses,T.ses),{fmt:P}); r++; });
    K.box(ws,r,1,r,2,'합계',{h:1}); K.put(ws,r,3,T.cls,{b:1}); K.put(ws,r,4,T.ses,{b:1}); K.put(ws,r,5,T.stu,{b:1}); K.put(ws,r,6,1,{fmt:P,b:1}); K.put(ws,r,7,1,{fmt:P,b:1}); r+=2;
    K.sec(ws,r,'2. 강사연수'); r++; ['순','구분','목표 인원(명)','참여 인원(명)','비율 %'].forEach((h,i)=>K.put(ws,r,1+i,h,{h:1})); r++;
    const T2=R.train||{}; let a2=0,b2=0; [['in','내부'],['out','외부']].forEach(([k,l],i)=>{ const x=T2[k]||{}; a2+=+x.goal||0; b2+=+x.got||0; K.put(ws,r,1,i+1); K.put(ws,r,2,l); K.put(ws,r,3,+x.goal||''); K.put(ws,r,4,+x.got||''); K.put(ws,r,5,csPctN(+x.got||0,+x.goal||0),{fmt:P}); r++; });
    K.box(ws,r,1,r,2,'합계',{h:1}); K.put(ws,r,3,a2,{b:1}); K.put(ws,r,4,b2,{b:1}); K.put(ws,r,5,csPctN(b2,a2),{fmt:P,b:1}); r+=2;
    K.sec(ws,r,'3. 프로그램 개발'); r++; ['순','프로그램','','신규/고도화','기획/차시구성안','회차별 학습과정안','PPT/동영상','비고(완료 예정일)'].forEach((h,i)=>K.put(ws,r,1+i,h,{h:1})); ws.mergeCells(r,2,r,3); r++;
    const D=devOf(o); for(let i=0;i<Math.max(5,D.length);i++){ const x=D[i]||{}; K.put(ws,r,1,i+1); K.box(ws,r,2,r,3,x.name||'',{al:'left'}); [x.kind,x.plan,x.lesson,x.ppt,x.note].forEach((v,j)=>K.put(ws,r,4+j,v||'')); r++; } r++;
    K.sec(ws,r,'4. 예산집행율'); r++; K.box(ws,r,1,r,3,'사업비 항목',{h:1}); ['예산액','지출액','잔액','비고'].forEach((h,i)=>K.put(ws,r,4+i,h,{h:1})); ws.mergeCells(r,7,r,8); r++;
    let TB=0,TS=0; CS_BUD.forEach(k=>{ const x=csBudW(R)[k]||{}, b=+x.b||0, sp=+x.s||0; TB+=b; TS+=sp; K.box(ws,r,1,r,3,k,{al:'left'}); K.put(ws,r,4,b||'',{fmt:'#,##0'}); K.put(ws,r,5,sp||'',{fmt:'#,##0'}); K.put(ws,r,6,b?b-sp:'',{fmt:'#,##0'}); K.box(ws,r,7,r,8,x.note||'',{al:'left'}); r++; });
    K.box(ws,r,1,r,3,'합계',{h:1}); K.put(ws,r,4,TB,{fmt:'#,##0',b:1}); K.put(ws,r,5,TS,{fmt:'#,##0',b:1}); K.put(ws,r,6,TB-TS,{fmt:'#,##0',b:1}); K.box(ws,r,7,r,8,R.budAt?`기준일 ${R.budAt}`:''); r+=2;
    K.sec(ws,r,'5. 기타사항'); r++; ws.getCell(r,1).value='가. 보도자료'; r++; ['순','일자','기사명','','','보도기관','비고',''].forEach((h,i)=>K.put(ws,r,1+i,h,{h:1})); ws.mergeCells(r,3,r,5); ws.mergeCells(r,7,r,8); r++;
    const E=R.press||[]; for(let i=0;i<Math.max(2,E.length);i++){ const x=E[i]||{}; K.put(ws,r,1,i+1); K.put(ws,r,2,x.d||''); K.box(ws,r,3,r,5,x.t||'',{al:'left'}); K.put(ws,r,6,x.by||''); K.box(ws,r,7,r,8,[x.note,x.url].filter(Boolean).join(' ')); r++; } r++;
    [['나. 우수사례','best'],['다. 건의사항','ask']].forEach(([l,f])=>{ ws.getCell(r,1).value=l; r++; K.box(ws,r,1,r+3,8,R[f]||'',{al:'left'}); ws.getCell(r,1).alignment={vertical:'top',horizontal:'left',wrapText:true}; r+=5; });
  });
  wb.worksheets.forEach(w=>{ w.pageSetup={paperSize:9,orientation:w.name==='통합'?'landscape':'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,margins:{left:.4,right:.4,top:.5,bottom:.5,header:.2,footer:.2}}; });
  const out=await wb.xlsx.writeBuffer(); await saveBinaryBuf(out,`${csYear()} ${CS_QN[q].replace(/ .*/,'')} 운영 보고 ${all?'통합':csUS(U[0])}.xlsx`,'운영 보고 양식을 다운로드했습니다'); }
async function csXlsMile(q,orgs,ret){ if(typeof ExcelJS==='undefined') throw new Error('엑셀 도구를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
  const K=csXlsKit(), wb=new ExcelJS.Workbook(), P='0.0%', all=orgs.length>1, U=orgs, ym=csYm();
  const val=(o,d)=>{ const it=(csOrgR(o).mile||{})[d[0]]||{}, v=csMV(it,d,o); if(v==null||v==='') return ''; return d[4]==='ox'?v:`${v}${csMUnit(d)}`; };
  const qcum=qq=>CS_MILES.filter(d=>d[1]<=qq&&csMCnt(d)).length;
  if(all){ const n=U.length, ws=wb.addWorksheet('통합'); [8,6,30,22].forEach((w,i)=>ws.getColumn(i+1).width=w); for(let c=5;c<5+n;c++) ws.getColumn(c).width=9;
    let r=1; K.title(ws,r,`${csYear()}년 늘봄학교 고도화 공통 마일스톤 점검표 (통합 · ${+ym.slice(5)}월 기준)`,4+n); r+=2;
    ['구분','연번','마일스톤','완료 기준(증빙)',...U.map(csUS)].forEach((h,i)=>K.put(ws,r,1+i,h,{h:1})); r++;
    [1,2,3,4].forEach(qq=>{ const L=CS_MILES.filter(d=>d[1]===qq); if(!L.length) return; K.box(ws,r,1,r+L.length-1,1,`${qq}분기`,{b:1}); L.forEach(d=>{ K.put(ws,r,2,CS_MNO[d[0]]); K.put(ws,r,3,d[2]+(csMCnt(d)?'':` (${d[6].ex}년 점수 미반영)`),{al:'left'}); K.put(ws,r,4,d[3],{al:'left'}); U.forEach((o,j)=>K.put(ws,r,5+j,val(o,d))); r++; }); });
    r++; K.sec(ws,r,'사업 진행률 · 판정'); r++; ['분기','누적 예정',...U.map(csUS)].forEach((h,i)=>K.put(ws,r,1+i,h,{h:1})); r++;
    [1,2,3,4].forEach(qq=>{ K.put(ws,r,1,`${qq}분기`); K.put(ws,r,2,qcum(qq)); U.forEach((o,j)=>{ const p=csProg(o,qq); K.put(ws,r,3+j,qq<=q?`${p.done}개 · ${p.p==null?'-':p.p+'%'} · ${(CS_JL[csFinal(o,qq)]||'-').replace(/\(.*\)/,'')}`:''); }); r++; });
  }
  U.forEach(o=>{ const ws=wb.addWorksheet(csUS(o).slice(0,28)); [8,6,32,24,10,22].forEach((w,i)=>ws.getColumn(i+1).width=w);
    let r=1; K.title(ws,r,`${csYear()}년 늘봄학교 고도화 공통 마일스톤 점검표`,6); r++; ws.mergeCells(r,1,r,6); ws.getCell(r,1).value='충청남도 지역성장 인재양성체계(앵커) 늘봄학교 고도화(1권역) 컨소시엄'; ws.getCell(r,1).alignment={horizontal:'center'}; r+=2;
    const D=csOrgR(o), sb=(D.sub||{})[ym]; K.put(ws,r,1,'대 학 명',{h:1}); K.box(ws,r,2,r,3,o); K.put(ws,r,4,'점검 기준월',{h:1}); K.box(ws,r,5,r,6,`${ym.slice(0,4)}년 ${+ym.slice(5)}월`); r++;
    K.put(ws,r,1,'작 성 자',{h:1}); K.box(ws,r,2,r,3,''); K.put(ws,r,4,'작 성 일',{h:1}); K.box(ws,r,5,r,6,sb?String(sb).slice(0,10).replace(/-/g,'.'):''); r+=2;
    ['구분','연번','마일스톤','완료 기준(증빙)','실적','비고'].forEach((h,i)=>K.put(ws,r,1+i,h,{h:1})); r++;
    [1,2,3,4].forEach(qq=>{ const L=CS_MILES.filter(d=>d[1]===qq); if(!L.length) return; K.box(ws,r,1,r+L.length-1,1,`${qq}분기`,{b:1}); L.forEach(d=>{ const it=(D.mile||{})[d[0]]||{}; K.put(ws,r,2,CS_MNO[d[0]]); K.put(ws,r,3,d[2]+(csMCnt(d)?'':` (${d[6].ex}년 점수 미반영)`),{al:'left'}); K.put(ws,r,4,d[3],{al:'left'}); K.put(ws,r,5,val(o,d)); K.put(ws,r,6,it.note||'',{al:'left'}); r++; }); });
    r++; K.sec(ws,r,'□ 사업 진행률 산출 및 판정'); r++; ['구분','분기 마일스톤','누적 예정','누적 완료','사업 진행률','판정'].forEach((h,i)=>K.put(ws,r,1+i,h,{h:1})); r++;
    [1,2,3,4].forEach(qq=>{ const p=csProg(o,qq), on=qq<=q; K.put(ws,r,1,`${qq}분기`); K.put(ws,r,2,CS_MILES.filter(d=>d[1]===qq&&csMCnt(d)).length); K.put(ws,r,3,qcum(qq)); K.put(ws,r,4,on?p.done:''); K.put(ws,r,5,on&&p.need?p.done/p.need:'',{fmt:P}); K.put(ws,r,6,on?CS_JL[csFinal(o,qq)]||'-':''); r++; });
  });
  wb.worksheets.forEach(w=>{ w.pageSetup={paperSize:9,orientation:'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,margins:{left:.4,right:.4,top:.5,bottom:.5,header:.2,footer:.2}}; });
  const out=await wb.xlsx.writeBuffer(); if(ret) return out; await saveBinaryBuf(out,`${csYear()} 마일스톤 점검표 ${all?'통합':csUS(U[0])} (${+ym.slice(5)}월).xlsx`,'마일스톤 점검표를 다운로드했습니다'); }
/* ---------- 운영 보고 ---------- */
function csRep(){ const o=csPickOrg(), q=S.ui.csRq||csQNow(), R=((csOrgR(o).rep||{})[q])||{}, cp=`consOrg.${o}.rep.${q}`, sec=S.ui.csRs||'op', adm=!csMine(), lk=!adm&&!!R.subAt, D_=lk?'disabled':'', rFix=R.fix&&!R.subAt;
  const inp=(path,v,w,ph,num)=>`<input ${D_} ${num===false?'':'type="number"'} data-cp="${cp}.${path}" data-cat="${cp}" value="${esc(v??'')}" style="width:${w||'80px'}" placeholder="${esc(ph||'')}">`;
  const segs=[['op','1. 프로그램 운영'],['train','2. 강사연수'],['dev','3. 프로그램 개발'],['bud','4. 예산 집행'],['etc','5. 기타']];
  let body='';
  if(sec==='op'){ const g=csGoal(o,q), V=CS_OPROWS.map(([gg,per])=>({gg,per,...csOpVal(o,q,gg,per),a:csOpAuto(o,gg,per)})), T=V.reduce((t,x)=>({cls:t.cls+x.cls,ses:t.ses+x.ses,stu:t.stu+x.stu}),{cls:0,ses:0,stu:0}), pc=(a,b)=>b?Math.round(a/b*1000)/10+'%':'-';
    body=`<div class="tw"><table><thead><tr><th colspan="2">운영 시기</th><th>학급수(개)</th><th>차시(차시)</th><th>인원(명)</th><th>비중(학급)</th><th>비중(차시)</th><th>출처</th></tr></thead><tbody>${V.map((x,i)=>`<tr>${i%4===0?`<td rowspan="4"><b>${x.gg}</b></td>`:''}<td>${esc(x.per)}</td>${['cls','ses','stu'].map(k=>`<td>${inp(`op2.${x.gg}|${x.per}.${k}`,(((R.op2||{})[x.gg+'|'+x.per])||{})[k],'90px',x.a?String(x.a[k]):'')}</td>`).join('')}<td class="small">${pc(x.cls,T.cls)}</td><td class="small">${pc(x.ses,T.ses)}</td><td class="small muted">${x.own?'대학 입력':x.a&&(x.a.cls||x.a.ses)?'운영현황 자동':'-'}</td></tr>`).join('')}
      <tr class="cs-qh"><td colspan="2">합계</td><td>${T.cls}</td><td>${T.ses.toLocaleString()}</td><td>${T.stu.toLocaleString()}</td><td>100%</td><td>100%</td><td></td></tr></tbody></table></div>
     <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><b>목표 달성률 (학급수)</b><span>연간 KPI <b>${g.kpi||'-'}</b>학급 · 운영 ${g.n??'-'}학급 → 자동 <b class="${csRateC(g.auto)}">${g.auto==null?'-':g.auto+'%'}</b></span><label class="row small" style="gap:4px">직접 입력 ${inp('goal',R.goal,'80px','%')} %</label>${qt(['자동: 운영 통계의 연간 학급수 KPI 대비 운영 학급 수','칸을 비우면 자동 값을 씀','연간 KPI는 6 운영 통계 「KPI 목표」에서 정함'])}</div>
     <div class="small muted">칸을 비우면 운영현황(운영 통계) 값을 씁니다(흐린 숫자). 숫자를 넣으면 그 값으로 바뀝니다. 학교밖은 수업 시작 월로 시기를 나눕니다.</div>`; }
  if(sec==='train'){ const T=R.train||{};
    const tg=['in','out'].reduce((a,k)=>a+(+(T[k]||{}).goal||0),0), tt=['in','out'].reduce((a,k)=>a+(+(T[k]||{}).got||0),0), tp=csPct(tt,tg);
    body=`<div class="tw"><table><thead><tr><th>순</th><th>구분</th><th>목표 인원(명)</th><th>참여 인원(명)</th><th>비율</th></tr></thead><tbody>${[['in','내부'],['out','외부']].map(([k,l],i)=>{ const x=T[k]||{}; const p=csPct(+x.got||0,+x.goal||0); return `<tr><td>${i+1}</td><td>${l}</td><td>${inp(`train.${k}.goal`,x.goal)}</td><td>${inp(`train.${k}.got`,x.got)}</td><td class="${csRateC(p)}">${p==null?'-':p+'%'}</td></tr>`; }).join('')}<tr class="cs-qh"><td colspan="2">합계</td><td>${tg}</td><td>${tt}</td><td>${tp==null?'-':tp+'%'}</td></tr></tbody></table></div>`; }
  if(sec==='dev'){ if(!kitDB().loaded) kitLoad();
    const L=kitDB().loaded?csDevOf(o,q):null, snap=csSnapOn(R), mine=orgShort(o)||o;
    body=`<div class="notice stack" style="gap:4px"><b>프로그램 개발 현황은 「7. 프로그램 개발」 탭에서 입력합니다.</b><div class="small">그 탭에서 ${esc(mine)} 프로그램마다 <b>유형(기존·고도화·신규) · 단계 · 자료(계획서·차시별 지도안·PPT)</b>를 먼저 입력해 주세요. 입력한 내용이 이 표에 자동으로 채워지며, 여기서는 고칠 수 없습니다.${snap?' 이 보고는 제출할 때의 내용으로 고정되어 있습니다.':' 보고를 제출하면 그때 내용으로 고정됩니다.'}</div><div><button class="btn sm pri" data-act="csgodev">7. 프로그램 개발 탭으로 가기</button></div></div>
     ${kitDB().err?`<div class="notice bad small">7번 탭 자료를 불러오지 못했습니다: ${esc(kitDB().err)} · 7번 탭이 공개되어 있는지 호서대에 확인해 주세요.</div>`:''}
     ${!L?'<div class="small muted">7번 탭 자료를 불러오는 중…</div>':!L.length?`<div class="notice small lv-warn">7번 탭에 ${esc(mine)} 프로그램이 아직 없습니다. 7번 탭에서 먼저 입력해 주세요.</div>`:
     `<div class="tw"><table><thead><tr><th>순</th><th>프로그램</th><th>기존/고도화/신규</th><th>기획/차시구성안</th><th>회차별 학습과정안</th><th>PPT/동영상</th><th>비고 (기간·메모)</th></tr></thead><tbody>${L.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.name)}</td><td>${esc(x.kind||'-')}</td><td>${esc(x.plan||'')}</td><td>${esc(x.lesson||'')}</td><td>${esc(x.ppt||'')}</td><td class="small">${esc(x.note||'')}</td></tr>`).join('')}</tbody></table></div>
      <div class="small muted">계획서·차시별 지도안·PPT가 7번 탭에 올라와 있으면 「완료」, 없으면 단계에 따라 「진행 중」(개발 중·개발 완료) 또는 「예정」(미착수)</div>
      ${(()=>{ const K=csDevOkState(o,q); return K.ok?`<div class="notice small" style="border-left-color:var(--ok)"><b class="lv-ok">검토 완료</b> · ${esc(String(K.k.at).slice(5,16).replace('-','.'))} ${esc(K.k.by||'')} 확인 ${snap||D_?'':`<button class="lnk small" data-act="csdevok" data-o="${esc(o)}" data-q="${q}" data-v="">검토 취소</button>`}</div>`
        :`<div class="notice ${K.changed?'bad':''} stack" style="gap:6px">${K.changed?'<b>검토한 뒤 7번 탭에 프로그램이 추가·삭제되었거나 이름·구분이 바뀌었습니다. 다시 확인해 주세요.</b>':'<b>위 현황을 검토해 주세요.</b>'}<div class="small">7번 탭 현황이 실제와 같은지 확인하고 「검토 완료」를 눌러 주세요. 다르면 7번 탭에서 고친 뒤 다시 확인합니다. 검토를 마쳐야 운영 보고를 제출할 수 있습니다.</div><div><button class="btn sm pri" ${D_} data-act="csdevok" data-o="${esc(o)}" data-q="${q}" data-v="1">이상 없음 · 검토 완료</button></div></div>`; })()}`}`; }
  if(sec==='bud'){ const B=csBudW(R), b=csBud(o,q), won=v=>v===''||v==null?'-':(+v||0).toLocaleString(), bi=(path,v)=>(lk||R.subAt)?`<span class="mono">${won(v)}</span>`:`${inp(path,v,'130px')}${v!==''&&v!=null&&+v?`<div class="small muted mono">${won(v)}원</div>`:''}`;
    body=`<div class="tw"><table><thead><tr><th>사업비 항목</th><th>예산액(원)</th><th>지출액(원)</th><th>잔액(원)</th><th>집행률</th><th>비고</th></tr></thead><tbody>${CS_BUD.map(k=>{ const x=B[k]||{}, p=csPct(+x.s||0,+x.b||0); return `<tr><td>${esc(k)}</td><td>${bi(`bud.${k}.b`,x.b)}</td><td>${bi(`bud.${k}.s`,x.s)}</td><td class="mono">${x.b?((+x.b||0)-(+x.s||0)).toLocaleString():'-'}</td><td class="${csRateC(p)}">${p==null?'-':p+'%'}</td><td>${inp(`bud.${k}.note`,x.note,'140px','',false)}</td></tr>`; }).join('')}
     <tr class="cs-qh"><td>합계</td><td>${b.b.toLocaleString()}</td><td>${b.s.toLocaleString()}</td><td>${(b.b-b.s).toLocaleString()}</td><td class="${csRateC(b.p)}">${b.p==null?'-':b.p+'%'}</td><td></td></tr></tbody></table></div>
     <div class="row small" style="gap:6px">기준일 ${inp('budAt',R.budAt,'130px','예: 2026.11.24',false)}</div>`; }
  if(sec==='etc'){ const E=R.press||[];
    body=`<b>가. 보도자료</b><div class="tw"><table><thead><tr><th>일자</th><th>기사명</th><th>보도기관</th><th>기사 링크</th><th>비고</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>${E.map((x,i)=>`<tr>${['d','t','by','url','note'].map(f=>`<td>${f==='url'?`<div class="row" style="gap:6px;flex-wrap:nowrap;margin:0">${inp(`press.${i}.url`,x.url,'240px','https:/'+'/',false)}${/^https?:[/][/]/.test(String(x.url||'').trim())?`<a class="btn sm" href="${esc(String(x.url).trim())}" target="_blank" rel="noopener">열기 ${ico('ext')}</a>`:''}</div>`:inp(`press.${i}.${f}`,x[f],f==='t'?'260px':'110px','',false)}</td>`).join('')}<td><button class="btn sm" ${D_} data-act="cspdel" data-o="${esc(o)}" data-q="${q}" data-i="${i}">삭제</button></td></tr>`).join('')||'<tr><td colspan="6" class="small muted">아직 없음</td></tr>'}</tbody></table></div>
     <div><button class="btn sm" ${D_} data-act="cspadd" data-o="${esc(o)}" data-q="${q}">보도자료 추가</button></div>
     <label class="stack" style="gap:4px"><b>나. 우수사례</b><textarea ${D_} data-cp="${cp}.best" data-cat="${cp}" rows="3">${esc(R.best||'')}</textarea></label>
     <label class="stack" style="gap:4px"><b>다. 건의사항</b><textarea ${D_} data-cp="${cp}.ask" data-cat="${cp}" rows="3">${esc(R.ask||'')}</textarea></label>`; }
  if(sec==='dev'&&!kitDB().loaded&&!S.ui.csKitAsk){ S.ui.csKitAsk=1; kitEnsure().then(()=>{ S.ui.csKitAsk=0; render(); }); }
  return `${csPendStrip('rep',o)}<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><span class="small muted">대학</span>${csOrgSel(o)}${csQSeg('rep',q)}<button class="btn sm" data-act="csxls-rep" data-q="${q}" data-o="${esc(o)}" title="운영 보고 양식(엑셀)으로 다운로드">양식 다운로드</button><span style="flex:1"></span>${(()=>{ const rL=csLogFix(R.log, R.subAt&&!R.fix?R.subAt:''), f=R.first||(rL.find(x=>x.k==='sub')||{}).at||(R.subAt&&!R.fix?R.subAt:''), nR=rL.filter(x=>x.k==='resub').length; return (f?`<span class="chip">최초 제출 ${esc(csTs(f))}</span>`:'')+(R.subAt?`<span class="chip ${R.ok?'ok':'info'}">${R.fix?`보완 ${nR||1}차 제출`:'제출'} ${esc(csTs(R.subAt))}${R.ok?' · 확인 완료':' · 확인 대기'}</span>`:rFix?'<span class="chip warn">보완 진행 중 · 다시 제출 전</span>':''); })()}${R.subAt?(adm?(R.ok?`<button class="btn sm" data-act="csrok" data-o="${esc(o)}" data-q="${q}" data-v="">확인 취소</button>`:`<button class="btn sm pri" data-act="csrok" data-o="${esc(o)}" data-q="${q}" data-v="1">제출 완료 확인</button>`)+` <button class="btn sm" data-act="csrfix" data-o="${esc(o)}" data-q="${q}">보완 요청</button>`:''):adm&&o!==MY_ORG?'<span class="small muted">대학 제출 전</span>':`<button class="btn sm pri" data-act="csask" data-k="rep" data-o="${esc(o)}" data-q="${q}">${rFix?'보완 후 다시 제출하기':'제출하기'}</button>`}</div>
   ${lk?'':`<div class="row cs-repbar" id="cs-repbar" style="gap:8px;align-items:center" ${csRepDirty(cp)?'':'hidden'}><span class="small lv-warn"><b>저장하지 않은 수정이 있습니다</b> · 「저장」을 눌러야 반영되고, 제출할 때도 함께 저장됩니다</span><span style="flex:1"></span><button class="btn sm" data-act="csrcancel" data-cp="${cp}">수정 취소</button><button class="btn sm pri" data-act="csrsave" data-cp="${cp}">저장</button></div>`}
   ${rFix?`<div class="notice bad stack" style="gap:4px"><b>호서대에서 ${CS_QN[q]} 운영 보고 보완을 요청했습니다</b><div class="small">${esc(R.fix.why||'')}</div><div class="small">${adm?'대학이 고친 뒤 다시 제출하면 「보완 n차 제출」로 표시됩니다.':'보완 기간에는 보고 칸을 다시 고칠 수 있습니다. 내용을 고친 뒤 「보완 후 다시 제출하기」를 눌러 주세요.'} <span class="muted">(${esc(csTs(R.fix.at))} 요청)</span></div></div>`:''}
   ${csTimeline(csLogFix(R.log, R.subAt&&!R.fix?R.subAt:''))}
   ${lk?`<div class="iss lv-info small">제출한 보고는 고칠 수 없습니다. 수정이 필요하면 호서대에 요청해 주세요.</div>`:''}
   <div class="seg2" role="tablist">${segs.map(([k,l])=>`<button class="${sec===k?'on':''}" data-act="csrs" data-v="${k}">${l}</button>`).join('')}</div>
   <div class="panel stack" style="gap:10px">${body}</div>`; }
/* ---------- 공문 ---------- */
function csGTpl(kind,tgt,def){ const T=((S.consCfg||{}).gtpl||{})[`${tgt}:${kind}`]; if(!def&&T&&(T.t!=null||T.b!=null)){ const D=csGTpl(kind,tgt,true); return [T.t!=null?T.t:D[0], T.b!=null?T.b:D[1]]; }
  const c=csCfg(), sn=season().name, A={
  meet:['{차수} 실무협의회 참석 요청','1. 귀 대학의 무궁한 발전을 기원합니다.\n\n2. 충남 앵커늘봄학교 고도화(1권역) 컨소시엄 실무협의회를 다음과 같이 개최하오니 사업 담당자가 참석할 수 있도록 협조하여 주시기 바랍니다.\n\n 가. 일    시: \n 나. 장    소: \n 다. 참석 대상: 대학별 사업 담당자\n 라. 회신 사항: 참석자 명단 ({기한}까지)\n 마. 문 의 처: {보내는곳} ({전화번호})\n\n붙임: 실무협의회 안건 1부. 끝.'],
  perf:['충남 앵커늘봄학교 고도화(1권역) 컨소시엄 운영 실적 입력 협조 요청','1. 귀 대학의 무궁한 발전을 기원합니다.\n\n2. 충남 앵커늘봄학교 고도화(1권역) 컨소시엄 사업의 운영 실적을 체계적으로 관리하고자 온라인 운영 점검 시스템을 운영하오니, 대학별 사업 담당자가 운영 실적을 입력할 수 있도록 협조하여 주시기 바랍니다.\n\n 가. 입력 내용\n  1) 마일스톤 점검표: 매월 입력·제출 (제출 후 수정 불가, 보완 요청 항목만 수정)\n  2) 분기 운영 보고: 분기별 운영 실적·예산 집행·우수 사례 입력·제출\n  3) 컨소시엄 공문 회신 확인\n 나. 최초 입력 기한: {기한}\n 다. 접속 방법: 대학별 접속 링크로 접속 → 처음 1회 담당자 등록(이름·연락처·비밀번호) → 이후 같은 링크에서 로그인\n 라. 대학별 접속 링크\n{접속링크}\n 마. 문 의 처: {보내는곳} ({전화번호}, {메일})\n\n※ 접속 링크는 대학별로 다르며, 외부에 공유하지 않도록 유의하여 주시기 바랍니다. 끝.'],
  work:['충남 앵커늘봄학교 고도화 사업 업무 협조 요청','1. 귀 대학의 무궁한 발전을 기원합니다.\n\n2. 충남 앵커늘봄학교 고도화(1권역) 컨소시엄 사업과 관련하여 다음과 같이 협조를 요청드립니다.\n\n 가. 협조 내용: \n 나. 기    한: {기한}\n 다. 문 의 처: {보내는곳} ({전화번호}). 끝.'],
  sub:['충남 앵커늘봄학교 고도화 자료 제출 요청','1. 귀 대학의 무궁한 발전을 기원합니다.\n\n2. 충남 앵커늘봄학교 고도화(1권역) 컨소시엄 대학별 자료를 취합하고자 하오니 다음과 같이 제출하여 주시기 바랍니다.\n\n 가. 제출자료: \n 나. 제출기한: {기한}\n 다. 제출방법: 운영 관리 시스템 등록 또는 e-mail 제출({메일})\n 라. 문 의 처: {보내는곳} (전화번호: {전화번호})\n\n붙임: 제출 양식 1부. 끝.'],
  op:['{차수} 초등방과후 프로그램 운영 협조 요청','1. 귀 학교의 무궁한 발전을 기원합니다.\n\n2. 충남 앵커늘봄학교 고도화 사업의 일환으로 {차수} 초등방과후 프로그램 운영이 확정되어 붙임과 같이 안내하오니, 원활한 운영을 위해 협조하여 주시기 바랍니다.\n\n 가. 운영 기간: {운영기간}\n 나. 운영 학교(기관): {대상수}곳\n 다. 협조 사항: 수업 장소 준비, 학생 안내, 강사 출입 협조\n 라. 문 의 처: {보내는곳} ({전화번호})\n\n붙임: {차수} 운영 확정 목록 1부. 끝.'],
  sat:['{차수} 초등방과후 프로그램 만족도 조사 협조 요청','1. 귀 학교의 무궁한 발전을 기원합니다.\n\n2. 충남 앵커늘봄학교 고도화 사업으로 운영한 {차수} 프로그램의 만족도 조사를 실시하오니, 학생·학부모·담당 교사가 참여할 수 있도록 협조하여 주시기 바랍니다.\n\n 가. 조사 기간: ~ {기한}\n 나. 참여 방법: \n 다. 문 의 처: {보내는곳} ({전화번호}). 끝.'],
  att:['{차수} 초등방과후 프로그램 출석부 제출 협조 요청','1. 귀 학교의 무궁한 발전을 기원합니다.\n\n2. 충남 앵커늘봄학교 고도화 사업으로 운영 중인 {차수} 프로그램의 운영 실적 확인을 위해 출석부 제출을 요청드리오니 협조하여 주시기 바랍니다.\n\n 가. 제출 자료: 프로그램 출석부(학급별)\n 나. 제출 기한: {기한}\n 다. 제출 방법: \n 라. 문 의 처: {보내는곳} ({전화번호}). 끝.'],
  etc:['',tgt==='univ'?'1. 귀 대학의 무궁한 발전을 기원합니다.\n\n2. \n\n끝.':'1. 귀 학교의 무궁한 발전을 기원합니다.\n\n2. \n\n끝.']};
  return A[kind]||A.etc; }
function csGFill(g,s,part){ const c=csCfg(), F=matchRows().filter(r=>r.status==='final'), st=F.map(r=>r.start).filter(Boolean).sort(), en=F.map(r=>r.end).filter(Boolean).sort();
  const dd=d=>{ if(!d) return '(  )'; const [y,m,x]=d.split('-'); return `${y}.${m}.${x}(${DOWS[dowOf(d)]})`; };
  return String(s||'').replace(/\{차수\}/g,`${csYear()}년 ${season().name.replace(/^\d{4}\s*/,'')}`).replace(/\{기한\}/g,m=>part?m:g.due?dd(g.due)+(g.dueT?' '+g.dueT:''):'(  )').replace(/\{보내는곳\}/g,'호서대학교 앵커늘봄총괄센터').replace(/\{전화번호\}/g,m=>part?m:(g.tel||'(  )')).replace(/\{메일\}/g,m=>part?m:(g.mail||'(  )'))
    .replace(/\{운영기간\}/g,st.length?`${dd(st[0])} ~ ${dd(en[en.length-1])}`:'(  )').replace(/\{대상수\}/g,String((g.rc||[]).length)).replace(/\{접속링크\}/g,m=>part?m:univJoinText().split('\n').map(x=>'  - '+x).join('\n')); }
const csRcName = (g,r) => g.tgt==='univ'?`${r.name}총장`:`${r.name.replace(/\s/g,'')}${/학교$/.test(r.name)?'장':''}`;
function csGTplV(){ const sel=S.ui.csTk||'univ:meet', [tg,k]=sel.split(':'), [t,b]=csGTpl(k,tg), cus=!!(((S.consCfg||{}).gtpl||{})[sel]), cp=`consCfg.gtpl.${sel}`;
  const item=(tgt,K,l)=>`<button type="button" class="${sel===tgt+':'+K?'on':''}" data-act="cstk" data-v="${tgt}:${K}">${esc(l)}${(((S.consCfg||{}).gtpl||{})[tgt+':'+K])?' <i class="cs-mod">수정됨</i>':''}</button>`;
  return `<div class="small muted">공문 종류별 기본 제목 · 본문입니다. 여기서 고치면 다음부터 「새 공문」을 만들 때 이 내용이 들어갑니다. 이미 만든 공문은 바뀌지 않습니다.</div>
   <div class="cs-tpl"><nav class="cs-tk">${['univ','school'].map(tgt=>`<div class="lg">${tgt==='univ'?'타대학':'학교 · 기관'}</div>${CS_GKINDS[tgt].map(([K,l])=>item(tgt,K,l)).join('')}`).join('')}</nav>
   <div class="panel stack" style="gap:10px;flex:1;min-width:0"><div class="row between"><b>${esc((CS_GKINDS[tg].find(x=>x[0]===k)||[0,''])[1])} <span class="muted small" style="font-weight:400">· ${tg==='univ'?'타대학':'학교 · 기관'}</span></b>${cus?`<button class="btn sm" data-act="cstkreset" data-v="${sel}">처음 문안으로 되돌리기</button>`:'<span class="small muted">처음 제공된 문안</span>'}</div>
    <label class="f">제목<input data-cp="${cp}.t" value="${esc(t)}"></label>
    <label class="f">본문<textarea data-cp="${cp}.b" rows="18" style="font-family:inherit;line-height:1.6">${esc(b)}</textarea></label>
    <div class="small muted">자리표시: {차수} {운영기간} {대상수} {보내는곳} 은 공문을 만들 때, {기한} {전화번호} {메일} {접속링크}(대학별 접속 링크 목록) 는 「본문 복사」·「기안문 파일 다운로드」 때 채워집니다.</div></div></div>`; }
function csGNew(kind,tgt){ const [t,b]=csGTpl(kind,tgt); let rc;
  if(tgt==='univ') rc=CS_UNIVS().filter(o=>o!=='호서대학교').map(name=>({name}));
  else { const F=matchRows().filter(r=>r.status==='final'&&r.status!=='cancel'); rc=[...new Set(F.map(r=>r.school))].sort((a,b)=>a.localeCompare(b,'ko')).map(name=>({name})); }
  const g={id:'g'+Date.now().toString(36),tgt,kind,title:'',body:b,reply:tgt==='univ'&&kind!=='work'?true:kind==='att',due:'',sent:'',no:'',rc,at:Date.now()}; const last=csGong().find(x=>x.tel||x.mail)||{}; g.tel=last.tel||''; g.mail=last.mail||''; g.title=csGFill(g,t,true); g.body=csGFill(g,b,true);
  S.gongmun=S.gongmun||{items:[]}; S.gongmun.items=[g,...(S.gongmun.items||[])]; S.ui.csGopen=g.id; return g; }
function csGSt(g){ const t=csToday(), rc=g.rc||[], left=rc.filter(r=>!r.rep&&!r.ex).length; if(!g.sent) return ['기안 준비','']; if(!g.reply) return ['발송 완료','ok']; if(!left) return ['회신 완료','ok']; if(g.due&&t>g.due) return ['기한 지남','x']; return ['회신 받는 중','info']; }
function csGongV(){ if(!S.adminOrg&&!S.univJoin&&!S.ui.ujLoading){ S.ui.ujLoading=1; univJoinCall('',false).then(x=>{ S.univJoin=x||{}; }).catch(()=>{ S.univJoin={}; }).finally(()=>{ S.ui.ujLoading=0; }); } const f=S.ui.csGf||'', L=csGong().filter(g=>!f||(f==='late'?csGSt(g)[0]==='기한 지남':g.tgt===f)), op=csGong().find(g=>g.id===S.ui.csGopen);
  const n=k=>csGong().filter(g=>!k||(k==='late'?csGSt(g)[0]==='기한 지남':g.tgt===k)).length;
  return `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><div class="seg2">${[['','전체'],['univ','타대학'],['school','학교 · 기관'],['late','기한 지남']].map(([k,l])=>`<button class="${f===k?'on':''}" data-act="csgf" data-v="${k}">${l} ${n(k)}</button>`).join('')}</div><span style="flex:1"></span>
    <select id="cs-gnew" aria-label="새 공문 종류"><option value="">새 공문…</option><optgroup label="타대학">${CS_GKINDS.univ.map(([k,l])=>`<option value="univ:${k}">${l}</option>`).join('')}</optgroup><optgroup label="학교 · 기관">${CS_GKINDS.school.map(([k,l])=>`<option value="school:${k}">${l}</option>`).join('')}</optgroup></select></div>
   <div class="tw"><table><thead><tr><th>대상</th><th>제목</th><th>문서번호</th><th>발송</th><th>회신 기한</th><th>회신</th><th>상태</th></tr></thead><tbody>
    ${L.map(g=>{ const [sl,sc]=csGSt(g), rc=g.rc||[]; return `<tr class="click ${op&&op.id===g.id?'on':''}" data-act="csgopen" data-id="${g.id}"><td><span class="chip">${g.tgt==='univ'?'타대학':'학교'}</span></td><td>${esc(g.title||'(제목 없음)')}</td><td class="small muted">${esc(g.no||'')}</td><td class="nowrap">${g.sent?csFmtD(g.sent):'-'}</td><td class="nowrap">${g.reply&&g.due?csFmtD(g.due):'-'}</td><td class="nowrap">${g.reply?(g.sent?`${rc.filter(r=>r.rep).length}/${rc.filter(r=>!r.ex).length}`:'-'):`${rc.length}곳`}</td><td><span class="chip ${sc}">${sl}</span></td></tr>`; }).join('')||'<tr><td colspan="7" class="small muted">공문이 없습니다. 오른쪽 위 「새 공문」에서 종류를 고르세요.</td></tr>'}</tbody></table></div>
   ${op?csGDetail(op):''}`; }
function csGDetail(g){ const i=csGong().indexOf(g), cp=`gongmun.items.${i}`, K=CS_GKINDS[g.tgt]||[], t=csToday(), c=csCfg(), rc=g.rc||[];
  const edit=!g.sent||S.ui.csGedit===g.id, [sl,sc]=csGSt(g);
  const head=`<div class="row between"><h3 style="margin:0">${esc(g.title||'새 공문')}</h3><div class="row" style="gap:6px"><span class="chip ${sc}">${sl}</span><button class="btn sm" data-act="csgclose">닫기</button></div></div>`;
  /* ---- 발송한 공문: 회신(제출) 관리 ---- */
  if(!edit){
    const done=rc.filter(r=>r.rep).length, need=rc.filter(r=>!r.ex).length, dl=g.due?Math.round((new Date(g.due)-new Date(t))/864e5):null;
    const rows=rc.map((r,j)=>{ const late=g.reply&&g.due&&!r.ex&&(r.rep?r.rep>g.due:t>g.due), rp=`${cp}.rc.${j}`;
      return `<tr class="${late?'crit':''}"><td class="nowrap"><b>${esc(r.name)}</b></td>
       ${g.reply?`<td><label class="row small" style="gap:4px"><input type="checkbox" data-act="csgrep" data-id="${g.id}" data-i="${j}" ${r.rep?'checked':''} ${r.ex?'disabled':''}> 제출함</label></td>
       <td>${r.rep?`<input type="date" data-cp="${rp}.rep" data-cat="${cp}" value="${esc(r.rep)}" aria-label="제출일">`:'<span class="muted small">-</span>'}</td>
       <td class="nowrap">${r.ex?'<span class="chip">회신 제외</span>':late?`<span class="chip x">기한 지남</span>${g.tgt==='univ'?` <b class="lv-crit">-${c.pen.gong}</b>`:''}`:r.rep?'<span class="chip ok">기한 내</span>':'<span class="chip">미제출</span>'}</td>
       <td class="nowrap"><label class="small" title="이 수신처는 회신을 받지 않음(해당 없음 · 기한 연장 등). 집계와 감점에서 빠짐"><input type="checkbox" data-cp="${rp}.ex" data-cat="${cp}" ${r.ex?'checked':''}> 회신 제외</label>${g.kind==='meet'?` <label class="small"><input type="checkbox" data-cp="${rp}.absent" data-cat="${cp}" ${r.absent?'checked':''}> 불참</label>`:''}</td>`:''}
       <td><input data-cp="${rp}.memo" data-cat="${cp}" value="${esc(r.memo||'')}" placeholder="메모" style="width:100%"></td></tr>`; }).join('');
    return `<div class="panel stack cs-gd" style="gap:10px">${head}
     <div class="row small" style="gap:14px;flex-wrap:wrap;color:var(--muted)"><span>문서번호 <b style="color:var(--ink)">${esc(g.no||'-')}</b></span><span>발송 <b style="color:var(--ink)">${csFmtD(g.sent)}</b></span>${g.reply?`<span>회신 기한 <b style="color:var(--ink)">${g.due?csFmtD(g.due)+(g.dueT?' '+esc(g.dueT):''):'-'}</b>${dl!=null&&done<need?` (${dl>0?'D-'+dl:dl===0?'오늘':'지남 '+(-dl)+'일'})`:''}</span>`:'<span>회신 받지 않음</span>'}<span style="flex:1"></span><button class="btn sm" data-act="csgedit" data-id="${g.id}">공문 내용 보기 · 수정</button></div>
     ${g.reply?`<div class="row" style="gap:10px;align-items:center"><b>회신(제출) 관리</b><span class="chip ${done>=need&&need?'ok':''}">제출 ${done}/${need}</span>${g.tgt==='univ'?`<span class="small muted">기한 지난 미제출은 성실도 -${c.pen.gong}점</span>`:''}</div>`:''}
     <div class="tw"><table><thead><tr><th>수신처</th>${g.reply?'<th>제출</th><th>제출일</th><th>상태</th><th><span class="sr-only">관리</span></th>':''}<th style="min-width:140px">메모</th></tr></thead><tbody>${rows||'<tr><td colspan="6" class="small muted">수신처 없음</td></tr>'}</tbody></table></div>
     ${g.reply?'<div class="small muted">회신 공문이나 제출 자료를 받으면 「제출함」을 체크하세요. 제출일은 오늘로 들어가며 바꿀 수 있습니다.</div>':''}</div>`; }
  /* ---- 작성 · 기안 ---- */
  const rcs=rc.map((r,j)=>`<li class="row" style="gap:6px;justify-content:space-between;padding:6px 10px;border-bottom:1px solid var(--line)"><span>${esc(r.name)}</span><button class="btn sm" data-act="csgrdel" data-id="${g.id}" data-i="${j}" aria-label="수신처 빼기">빼기</button></li>`).join('');
  return `<div class="panel stack cs-gd" style="gap:10px">${head}
   <div class="cs-g2"><div class="stack" style="gap:8px">
     <div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end"><label class="f">종류<select data-cp="${cp}.kind" data-cat="${cp}">${K.map(([k,l])=>`<option value="${k}" ${g.kind===k?'selected':''}>${l}</option>`).join('')}</select></label>
      <label class="row small" style="gap:4px"><input type="checkbox" data-cp="${cp}.reply" data-cat="${cp}" ${g.reply?'checked':''}> 회신(제출) 받음</label>${g.reply?`<label class="f">회신 기한<input type="date" data-cp="${cp}.due" data-cat="${cp}" value="${esc(g.due||'')}"></label><label class="f">시각<input data-cp="${cp}.dueT" data-cat="${cp}" value="${esc(g.dueT||'')}" placeholder="15:00" style="width:70px"></label>`:''}${g.kind==='meet'?`<label class="f">협의회 날짜<input type="date" data-cp="${cp}.meetDate" data-cat="${cp}" value="${esc(g.meetDate||'')}"></label>`:''}</div>
     <div class="row" style="gap:8px;flex-wrap:wrap"><label class="f">문의 전화<input data-cp="${cp}.tel" data-cat="${cp}" value="${esc(g.tel||'')}" placeholder="041-423-2420" style="width:150px"></label><label class="f">제출 · 문의 메일<input data-cp="${cp}.mail" data-cat="${cp}" value="${esc(g.mail||'')}" placeholder="담당자 메일" style="width:210px"></label></div>
     <label class="f">제목<input data-cp="${cp}.title" data-cat="${cp}" value="${esc(g.title||'')}"></label>
     <label class="f">본문<textarea data-cp="${cp}.body" data-cat="${cp}" rows="14" style="font-family:inherit;line-height:1.6">${esc(g.body||'')}</textarea></label>
     <div class="small muted">본문의 {기한} {전화번호} {메일} {접속링크}는 「본문 복사」·「기안문 파일 다운로드」 때 채워집니다. 비어 있으면 (  )로 들어갑니다.</div></div>
    <div class="stack" style="gap:8px"><b>수신처 ${rc.length}곳</b>
     <ul style="list-style:none;margin:0;padding:0;border:1px solid var(--line);border-radius:10px;max-height:360px;overflow:auto">${rcs||'<li class="small muted" style="padding:8px 10px">수신처 없음</li>'}</ul>
     <div class="row" style="gap:6px"><input id="cs-grc" placeholder="수신처 추가 (학교·기관·대학 이름)" style="flex:1"><button class="btn sm" data-act="csgradd" data-id="${g.id}">추가</button></div></div></div>
   <div class="row" style="gap:6px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:10px">
    <button class="btn sm pri" data-act="csghwx" data-id="${g.id}" title="제목 · 본문이 채워진 일반기안문(.hwx). 그룹웨어 결재 → 전체서식 → 「읽어오기」로 열기">기안문 파일 다운로드</button>
    <button class="btn sm" data-act="csgcopy" data-id="${g.id}" data-v="title">제목 복사</button><button class="btn sm" data-act="csgcopy" data-id="${g.id}" data-v="body">본문 복사</button><button class="btn sm" data-act="csgcopy" data-id="${g.id}" data-v="rc">수신자 복사</button>
    ${g.tgt==='school'?`<button class="btn sm" data-act="csgxlsx" data-id="${g.id}">붙임: 운영 확정 목록 엑셀</button>`:''}<button class="btn sm" data-act="csgretpl" data-id="${g.id}">양식대로 다시 채우기</button>
    <span style="flex:1"></span><button class="btn sm danger" data-act="csgdel" data-id="${g.id}">삭제</button></div>
   <div class="small muted">「기안문 파일 다운로드」 → 그룹웨어 결재 → 전체서식 → 「읽어오기」로 열면 제목 · 본문이 채워져 있습니다. 수신처는 기안기에서 지정(「수신자 복사」로 이름 확인).</div>
   <div class="notice stack" style="gap:8px"><b>${g.sent?'발송 정보':'그룹웨어로 발송했으면'}</b>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end"><label class="f">문서번호<input id="cs-gno" value="${esc(g.no||'')}" placeholder="그룹웨어에서 부여된 번호" style="width:200px"></label><label class="f">발송일<input type="date" id="cs-gsent" value="${esc(g.sent||t)}"></label>
     <button class="btn sm pri" data-act="csgsend" data-id="${g.id}">${g.sent?'저장하고 회신 관리로':'발송 처리'}</button>${g.sent?`<button class="btn sm" data-act="csgunsend" data-id="${g.id}" title="기안 준비 상태로 되돌림 (회신 기록은 그대로)">발송 취소</button>`:''}</div>
    <div class="small muted">발송 처리하면 이 공문은 「회신(제출) 관리」 화면으로 열립니다. 수신처별 제출 여부는 거기서 체크합니다.</div></div></div>`; }
function csMyGong(){ const o=csMine(), q=S.ui.csQ||csQNow(), P=csPen(o,q), t=csToday();
  const L=csGong().filter(g=>g.tgt==='univ'&&(g.rc||[]).some(r=>r.name===o));
  return `<div class="small muted">소속 대학이 받은 공문과 회신 기한입니다. 회신은 그룹웨어로 해 주세요.</div>
   <div class="tw"><table><thead><tr><th>제목</th><th>문서번호</th><th>발송</th><th>회신 기한</th><th>소속 대학 회신</th></tr></thead><tbody>${L.map(g=>{ const r=g.rc.find(x=>x.name===o), late=g.reply&&g.due&&!r.ex&&(r.rep?r.rep>g.due:t>g.due); return `<tr><td>${esc(g.title)}</td><td class="small muted">${esc(g.no||'')}</td><td>${g.sent?csFmtD(g.sent):'-'}</td><td>${g.reply&&g.due?csFmtD(g.due):'-'}</td><td>${!g.reply?'-':r.rep?`<span class="chip ${late?'x':'ok'}">${csFmtD(r.rep)} 회신</span>`:late?'<span class="chip x">기한 지남</span>':'<span class="chip">회신 전</span>'}</td></tr>`; }).join('')||'<tr><td colspan="5" class="small muted">받은 공문이 없습니다.</td></tr>'}</tbody></table></div>`; }
/* ---------- 분기 점검 · 판정 ---------- */
function csJudge(){ const q=S.ui.csQ||csQNow(), c=csCfg(), U=CS_UNIVS();
  return `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><span class="small muted">점검 운영위원회 날짜</span><input type="date" data-cp="consJudge.${q}._meta.date" data-cat="consJudge.${q}._meta" value="${esc((((S.consJudge||{})[q]||{})._meta||{}).date||'')}" aria-label="위원회 날짜"></div>
   <div class="tw"><table><thead><tr><th>대학</th><th>목표 달성률</th><th>사업 진행률</th><th>예산 집행률</th><th>지난 분기</th><th>성실도</th><th>자동 판정</th><th>판정 근거</th><th>위원회 판정</th></tr></thead><tbody>
   ${U.map(o=>{ const a=csAuto(o,q), g=csGoal(o,q), p=csProg(o,q), b=csBud(o,q), J=((S.consJudge||{})[q]||{})[o]||{}, jp=`consJudge.${q}.${o}`;
     return `<tr><td class="nowrap"><b>${esc(o)}</b></td>
      <td><b class="${csRateC(g.p)}">${g.p==null?'-':g.p+'%'}</b><div class="small muted">${esc(g.src)}</div><input type="number" data-cp="${jp}.goal" data-cat="${jp}" value="${esc(J.goal??'')}" placeholder="수정" style="width:64px"></td>
      <td><b class="${csRateC(p.p)}">${p.p==null?'-':p.p+'%'}</b><div class="small muted">${p.done}/${p.need}</div></td>
      <td><b class="${csRateC(b.p)}">${b.p==null?'-':b.p+'%'}</b></td>
      <td>${q>1?csSig(csFinal(o,q-1))+csWhyNone(o,q-1):'-'}</td>
      <td class="nowrap"><b class="${a.P.score<c.cut?'lv-crit':''}">${a.P.score}점</b><div class="small muted">감점 ${a.P.list.length}건</div><div class="row" style="gap:2px"><input type="number" step="0.5" data-cp="${jp}.adj" data-cat="${jp}" value="${esc(J.adj??'')}" placeholder="±조정" style="width:64px"><input data-cp="${jp}.adjWhy" data-cat="${jp}" value="${esc(J.adjWhy||'')}" placeholder="사유" style="width:90px"></div></td>
      <td>${csSig(a.k)}</td><td class="small">${esc(a.why.join(' · ')||'-')}</td>
      <td><select data-cp="${jp}.fin" data-cat="${jp}"><option value="">자동 판정 따름</option>${['g','y','r'].map(k=>`<option value="${k}" ${J.fin===k?'selected':''}>${CS_SIG[k][0]}</option>`).join('')}</select><input data-cp="${jp}.note" data-cat="${jp}" value="${esc(J.note||'')}" placeholder="조치 · 메모" style="width:100%;margin-top:3px"></td></tr>`; }).join('')}</tbody></table></div>
   <details class="panel"><summary><b>감점 내역 펼쳐 보기</b></summary>${U.map(o=>{ const P=csPen(o,q); return `<div style="margin-top:8px"><b>${esc(o)}</b> <span class="small muted">${P.score}점</span>${P.list.map(x=>`<div class="row between small"><span>${esc(x.t)}</span><b class="lv-crit">-${x.pts}</b></div>`).join('')||'<div class="small muted">감점 없음</div>'}</div>`; }).join('')}</details>
   <div class="cs-g2"><div class="panel stack" style="gap:6px"><b>판정 기준 (3률: 목표 달성률 · 사업 진행률 · 예산 집행률)</b><div class="small">${csSig('g')} 모두 90% 이상 · 자율 운영, 우수사례 공유</div><div class="small">${csSig('y')} 하나라도 70% 이상 ~ 90% 미만 · 2주 내 원인 분석서 · 개선계획, 실무 컨설팅 월 1회</div><div class="small">${csSig('r')} 하나라도 70% 미만, 또는 2분기 연속 Yellow · 지원팀 투입, 회복계획 의결</div></div>
    <div class="panel stack" style="gap:6px"><b>성실도</b><div class="small">${c.base}점에서 감점 · ${c.cut}점 미만이면 판정 한 단계 낮춤 · 기준은 「평가 기준」에서 바꿈</div></div></div>`; }
/* ---------- 평가 기준 ---------- */
function csRule(){ const c=csCfg(), f=(p,v,w,t)=>`<input ${t||'type="number"'} data-cp="consCfg.${p}" value="${esc(v??'')}" style="width:${w||'80px'}">`;
  const months=csQMonths(1).concat(csQMonths(2),csQMonths(3),csQMonths(4));
  return `<div class="panel stack" style="gap:8px"><b>성실도 점수</b>
    <div class="cs-rule"><span>기본 점수</span>${f('base',c.base)}<span>점</span><span>판정 한 단계 낮추는 기준</span>${f('cut',c.cut)}<span>점 미만</span>
     <span>공문 회신 기한 지남</span>${f('pen.gong',c.pen.gong)}<span>점 / 건</span><span>마일스톤 점검표 마감 지남</span>${f('pen.mile',c.pen.mile)}<span>점 / 월</span>
     <span>실무협의회 불참</span>${f('pen.meet',c.pen.meet)}<span>점 / 회</span></div>
    <div class="small muted">대학별 수기 조정(가점 · 감점)은 「종합 현황 · 판정 › 판정 전」의 성실도 칸에서 사유와 함께 넣습니다. 공문별 「면제」를 체크하면 그 건은 감점하지 않습니다.</div></div>
   <div class="panel stack" style="gap:8px"><b>마일스톤 점검표 마감</b>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><span>매월</span>${f('mileDay',c.mileDay,'60px')}<span>일까지 제출 (실무협의회 전)</span><span class="small muted">감점 시작 월</span><input type="month" data-cp="consCfg.mileFrom" value="${esc(c.mileFrom||'')}"></div>
    <details><summary class="small">월별로 마감일 따로 정하기</summary><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${months.map(m=>`<label class="f small">${+m.slice(5)}월<input type="date" data-cp="consCfg.mileDue.${m}" value="${esc(c.mileDue[m]||'')}"></label>`).join('')}</div></details></div>
   <div class="small muted">연간 학급수 KPI(목표 달성률 기준)는 「6 운영 통계 → KPI 목표」의 대학별 학급 수를 씁니다.</div></div>`; }
/* ---------- 저장: data-cp 경로에 값 넣기, data-cat 묶음에 수정 시각 기록(서버에서 대학별 병합) ---------- */
function csSet(path,val){ const ks=path.split('.'), root=ks.shift(); if(!S[root]) S[root]=root==='gongmun'?{items:[]}:{};
  let o=S[root]; for(let i=0;i<ks.length-1;i++){ const k=ks[i]; if(o[k]==null||typeof o[k]!=='object') o[k]=/^\d+$/.test(ks[i+1])&&['items','rc','dev','press'].includes(k)?[]:{}; o=o[k]; } o[ks[ks.length-1]]=val; }
function csGet(path){ const ks=path.split('.'); let o=S; for(const k of ks){ if(o==null) return undefined; o=o[k]; } return o; }
function csStamp(cat){ if(!cat) return; const o=csGet(cat); if(o&&typeof o==='object') o.at=Date.now(); else csSet(cat+'.at',Date.now()); }
/* 운영 보고: 칸을 고칠 때마다 서버에 저장하지 않고, 「저장」을 눌러야 저장.
   고친 칸(경로)마다 고치기 전 값(b)과 고친 값(c)을 기억: 저장 전에는 서버로 고치기 전 값을 보내고, 검토 완료 · 제출 같은 다른 변경은 그대로 보냄 */
const csRepCp = p => { const m=String(p||'').match(/^(consOrg\.[^.]+\.rep\.\d+)\./); return m?m[1]:''; };
const csRepDirty = cp => Object.keys(S.ui.repEdits||{}).some(p=>p.startsWith(cp+'.'));
function csHeld(v){ const E=S.ui&&S.ui.repEdits; if(!E||!Object.keys(E).length||!v) return v; const c=JSON.parse(JSON.stringify(v));
  Object.keys(E).forEach(p=>{ const ks=p.split('.').slice(1); let o=c; for(let i=0;i<ks.length-1;i++){ if(o[ks[i]]==null||typeof o[ks[i]]!=='object') o[ks[i]]={}; o=o[ks[i]]; } const b=E[p].b; if(b===undefined) delete o[ks[ks.length-1]]; else o[ks[ks.length-1]]=b; }); return c; }
function csReapply(){ const E=S.ui&&S.ui.repEdits; if(!E) return; Object.keys(E).forEach(p=>{ E[p].b=csGet(p); csSet(p,E[p].c); }); }
function csRepClear(cp){ const E=S.ui.repEdits; if(!E) return; Object.keys(E).forEach(p=>{ if(p.startsWith(cp+'.')) delete E[p]; }); }
function csInput(t,final){ const p=t.dataset.cp; if(!p) return false;
  const rcp=csRepCp(p);
  if(rcp&&/\.bud\.[^.]+\.(b|s)$/.test(p)&&!csGet(rcp+'.budWon')){ const W=csBudW(csGet(rcp)); CS_BUD.forEach(k=>['b','s'].forEach(f=>{ const v=(W[k]||{})[f]; if(v!==''&&v!=null) csSet(`${rcp}.bud.${k}.${f}`,v); })); csSet(rcp+'.budWon',true); }
  if(rcp){ S.ui.repEdits=S.ui.repEdits||{}; if(!S.ui.repEdits[p]) S.ui.repEdits[p]={b:csGet(p)}; } let v=t.type==='checkbox'?t.checked:t.value; if(t.type==='number') v=v===''?'':+v;
  if(csMine()&&!p.startsWith('consOrg.'+csMine()+'.')) return true;
  const dm=p.match(/^(consOrg\.([^.]+)\.rep\.\d)\.dev\./); if(dm&&!Array.isArray(csGet(dm[1]+'.dev'))) csSet(dm[1]+'.dev',(S.programs||[]).filter(x=>x.org===dm[2]).map(x=>({name:x.name})));
  csSet(p,v); csStamp(t.dataset.cat); if(rcp){ S.ui.repEdits[p].c=v; if(JSON.stringify(S.ui.repEdits[p].b??'')===JSON.stringify(v??'')) delete S.ui.repEdits[p]; } if(typeof save==='function') save();
  if(rcp&&!final){ const bar=document.getElementById('cs-repbar'); if(bar&&bar.hidden){ bar.hidden=false; } }
  if(final){ const soft=t.tagName==='TEXTAREA'||(t.tagName==='INPUT'&&!['checkbox','date','month','radio'].includes(t.type)); if(soft) csNeedR=true; else render(); } return true; }
/* 글자 · 숫자 칸은 바로 다시 그리지 않음(누른 버튼 · 다음 칸이 사라지지 않게). 입력 칸 밖으로 나가면 다시 그림 */
let csNeedR=false, csPD=false;
const csFlush = () => { if(csNeedR&&!csPD){ const a=document.activeElement; if(a&&a.dataset&&a.dataset.cp) return; csNeedR=false; render(); } };
document.addEventListener('pointerdown',()=>{ csPD=true; },true);
document.addEventListener('pointerup',()=>{ setTimeout(()=>{ csPD=false; csFlush(); },0); },true);
document.addEventListener('focusout',e=>{ if(e.target&&e.target.dataset&&e.target.dataset.cp) setTimeout(csFlush,0); },true);
document.addEventListener('input',e=>{ const t=e.target; if(t&&t.dataset&&t.dataset.cp&&t.type!=='checkbox'&&t.tagName!=='SELECT'&&t.type!=='date'&&t.type!=='month') csInput(t,false); },true);
document.addEventListener('change',e=>{ const t=e.target; if(!t||!t.dataset) return;
  if(t.dataset.cp){ csInput(t,true); return; }
  if(t.id==='cs-org'){ S.ui.csOrg=t.value; render(); } else if(t.id==='cs-ym'){ S.ui.csYm=t.value; render(); }
  else if(t.id==='cs-gnew'&&t.value){ const [tg,k]=t.value.split(':'); csGNew(k,tg); render(); } },true);
function csAct(a,el){ const o=el.dataset.o, U=S.ui;
  switch(a){
    case 'cstab': if(U.csTab!==el.dataset.v){ subNavPush({csTab:el.dataset.v}); } U.csTab=el.dataset.v; return true;
    case 'csq': { const k=el.dataset.k, v=+el.dataset.v; if(k==='rep') U.csRq=v; else if(k==='judge') U.csJq=v; else if(k==='sum') U.csSq=v; else U.csQ=v; return true; }
    case 'csxls-rep': (el.dataset.f==='x'?csXlsRep:csHwpRep)(+el.dataset.q||csQNow(),el.dataset.o?[el.dataset.o]:CS_UNIVS()).catch(e=>toast(e.message||String(e))); return false;
    case 'csxls-mile': (el.dataset.f==='x'?csXlsMile:csHwpMile)(+el.dataset.q||csQNow(),el.dataset.o?[el.dataset.o]:CS_UNIVS()).catch(e=>toast(e.message||String(e))); return false;
    case 'csgo': if(!csMine()){ U.csOrg=el.dataset.v; U.csTab=el.dataset.t||'mile'; if(U.csTab==='rep') U.csRq=el.dataset.q?+el.dataset.q:(U.csQ||csQNow()); if(el.dataset.ym) U.csYm=el.dataset.ym; window.scrollTo({top:0}); } return true;
    case 'csmopen': { if(csMine()) return false; csSet(`consCfg.mileQ.${csYear()}`,+el.dataset.v); toast(`마일스톤 대학 입력을 ${el.dataset.v}분기까지 열었습니다`); return true; }
    case 'csdevok': { if(el.disabled) return false; const p=`consOrg.${o}.rep.${el.dataset.q}`; csSet(p+'.devOk',el.dataset.v?{at:kstNow().replace('T',' '),by:S.adminName||orgShort(o),sig:csDevSig2(csDevAuto(o)),v:2}:''); csStamp(p); toast(el.dataset.v?'프로그램 개발 현황 검토를 완료했습니다':'검토 완료를 취소했습니다'); return true; }
    case 'csgodev': goView('dev'); window.scrollTo({top:0}); return true;
    case 'csmq': { const m=U.csMq||{[csQNow()]:true}; m[el.dataset.v]=!m[el.dataset.v]; U.csMq=m; return true; }
    case 'csox': { if(el.disabled) return false; const p=`consOrg.${o}.mile.${el.dataset.n}`, cur=csGet(p+'.v'); csSet(p+'.v',cur===el.dataset.v?'':el.dataset.v); csStamp(p); return true; }
    case 'csmst': { const p=`consOrg.${o}.mile.${el.dataset.n}`; if(el.dataset.v==='fix'){ const w=prompt('보완 요청 사유',csGet(p+'.fixWhy')||''); if(w===null) return false; csSet(p+'.fixWhy',w.trim()); csSet(p+'.st','fix'); } else { csSet(p+'.st',csGet(p+'.st')==='ok'?'':'ok'); } csStamp(p); return true; }
    case 'csmfin': { const ym=U.csYm||csYm(), p=`consOrg.${o}.sub.${ym}`; if(csMine()&&!el.dataset.v) return false; if(csMine()&&!confirm(`${+ym.slice(5)}월 점검표를 제출할까요?\n제출하면 고칠 수 없습니다(호서대가 보완을 요청한 항목만 수정 가능).`)) return false; const st0=kstNow().replace('T',' '), D0=csOrgR(o), was=csMileFirst(D0,ym)||(D0.sub||{})[ym]; if(el.dataset.v&&!(D0.subFirst||{})[ym]){ csSet(`consOrg.${o}.subFirst.${ym}`,was||st0); csStamp(`consOrg.${o}.subFirst`); } csLogAdd(`consOrg.${o}.subLog.${ym}`,{k:el.dataset.v?(was?'resub':'sub'):'cancel',at:st0}); csStamp(`consOrg.${o}.subLog`); csSet(p,el.dataset.v?st0:''); csStamp(`consOrg.${o}.sub`); toast(el.dataset.v?`${+ym.slice(5)}월 마일스톤 점검표를 제출했습니다`:'제출을 취소했습니다'); return true; }
    case 'csrs': U.csRs=el.dataset.v; return true;
    case 'csask': if(el.dataset.k==='rep'&&!csDevOkState(el.dataset.o,+el.dataset.q).ok){ toast('「3. 프로그램 개발」에서 7번 탭 현황을 검토하고 「검토 완료」를 눌러 주세요'); U.csRs='dev'; return true; } U.csAsk={k:el.dataset.k,o:el.dataset.o,q:el.dataset.q?+el.dataset.q:0}; return true;
    case 'csaskno': U.csAsk=null; return true;
    case 'csaskgo': { const A=U.csAsk; if(!A) return false; U.csAsk=null; const st=kstNow().replace('T',' ');
      if(A.k==='mile'){ const ym=U.csYm||csYm(), D0=csOrgR(A.o), was=csMileFirst(D0,ym)||(D0.sub||{})[ym]; if(!(D0.subFirst||{})[ym]){ csSet(`consOrg.${A.o}.subFirst.${ym}`,was||st); csStamp(`consOrg.${A.o}.subFirst`); } csLogAdd(`consOrg.${A.o}.subLog.${ym}`,{k:was?'resub':'sub',at:st}); csStamp(`consOrg.${A.o}.subLog`); csSet(`consOrg.${A.o}.sub.${ym}`,st); csStamp(`consOrg.${A.o}.sub`); if(!csMine()&&A.o===MY_ORG){ csLogAdd(`consOrg.${A.o}.subLog.${ym}`,{k:'ok',at:st}); csSet(`consOrg.${A.o}.subOk.${ym}`,{at:st,by:S.adminName||'호서대'}); csStamp(`consOrg.${A.o}.subOk`); } toast(`${+ym.slice(5)}월 마일스톤 점검표를 제출했습니다${!csMine()&&A.o===MY_ORG?' (주관 대학이라 바로 확인 완료)':''}`); }
      else { const p=`consOrg.${A.o}.rep.${A.q}`; csRepClear(p); const was=csGet(p+'.first')||csGet(p+'.subAt'); if(!csGet(p+'.first')) csSet(p+'.first',was||st); csLogAdd(p+'.log',{k:was?'resub':'sub',at:st}); { const ds=kitDB().loaded&&!kitDB().err?csDevAuto(A.o):[]; if(ds.length) csSet(p+'.devSnap',ds); } csSet(p+'.subAt',st); csSet(p+'.ok',!csMine()&&A.o===MY_ORG?st:''); if(!csMine()&&A.o===MY_ORG) csLogAdd(p+'.log',{k:'ok',at:st}); csStamp(p); toast(`분기 운영 보고를 제출했습니다${!csMine()&&A.o===MY_ORG?' (주관 대학이라 바로 확인 완료)':''}`); }
      return true; }
    case 'csmok': { if(csMine()) return false; const ym=U.csYm||csYm(); csLogAdd(`consOrg.${o}.subLog.${ym}`,{k:el.dataset.v?'ok':'okx',at:kstNow().replace('T',' ')}); csStamp(`consOrg.${o}.subLog`); csSet(`consOrg.${o}.subOk.${ym}`,el.dataset.v?{at:kstNow().replace('T',' '),by:S.adminName||'호서대'}:''); csStamp(`consOrg.${o}.subOk`); toast(el.dataset.v?'제출 완료로 확인했습니다':'확인을 취소했습니다'); return true; }
    case 'csmfix': { if(csMine()) return false; const ym=U.csYm||csYm(), why=prompt(`${orgShort(o)} ${+ym.slice(5)}월 점검표 보완 요청\n대학 화면에 보일 보완 사유를 적어 주세요.`,''); if(why===null) return false; if(!why.trim()){ toast('보완 사유를 적어 주세요'); return false; }
      const st=kstNow().replace('T',' '), D0=csOrgR(o), cur0=(D0.sub||{})[ym]; if(!(D0.subFirst||{})[ym]&&cur0&&!(D0.subFix||{})[ym]){ csSet(`consOrg.${o}.subFirst.${ym}`,cur0); csStamp(`consOrg.${o}.subFirst`); } if(cur0&&!csLogFix((D0.subLog||{})[ym]).length) csLogAdd(`consOrg.${o}.subLog.${ym}`,{k:'sub',at:cur0,by:orgShort(o)}); csLogAdd(`consOrg.${o}.subLog.${ym}`,{k:'fix',at:st,why:why.trim()}); csStamp(`consOrg.${o}.subLog`); csSet(`consOrg.${o}.subFix.${ym}`,{at:st,why:why.trim()}); csStamp(`consOrg.${o}.subFix`); csSet(`consOrg.${o}.sub.${ym}`,''); csStamp(`consOrg.${o}.sub`); csSet(`consOrg.${o}.subOk.${ym}`,''); csStamp(`consOrg.${o}.subOk`); toast('보완을 요청했습니다 · 대학이 고친 뒤 다시 제출합니다'); return true; }
    case 'csorgpick': U.csOrg=el.dataset.o; return true;
    case 'csrsave': { const c=el.dataset.cp; csRepClear(c); if(typeof adminPersist==='function') adminPersist(); toast('운영 보고 입력 내용을 저장했습니다'); return true; }
    case 'csrcancel': { const c=el.dataset.cp, E=S.ui.repEdits||{}; Object.keys(E).forEach(p=>{ if(!p.startsWith(c+'.')) return; const b=E[p].b; if(b===undefined){ const ks=p.split('.'), last=ks.pop(), par=csGet(ks.join('.')); if(par) delete par[last]; } else csSet(p,b); }); csRepClear(c); toast('저장하지 않은 수정을 취소했습니다'); return true; }
    case 'csrok': { if(csMine()) return false; const p=`consOrg.${o}.rep.${el.dataset.q}`; csLogAdd(p+'.log',{k:el.dataset.v?'ok':'okx',at:kstNow().replace('T',' ')}); csSet(p+'.ok',el.dataset.v?kstNow().replace('T',' '):''); csStamp(p); toast(el.dataset.v?'제출 완료로 확인했습니다':'확인을 취소했습니다'); return true; }
    case 'csrfix': { if(csMine()) return false; const p=`consOrg.${o}.rep.${el.dataset.q}`, why=prompt(`${orgShort(o)} ${CS_QN[+el.dataset.q]} 운영 보고 보완 요청\n대학 화면에 보일 보완 사유를 적어 주세요.`,''); if(why===null) return false; if(!why.trim()){ toast('보완 사유를 적어 주세요'); return false; }
      const cur0=csGet(p+'.subAt'); if(!csGet(p+'.first')&&cur0) csSet(p+'.first',cur0); if(cur0&&!(csGet(p+'.log')||[]).length) csLogAdd(p+'.log',{k:'sub',at:cur0,by:orgShort(o)}); csLogAdd(p+'.log',{k:'fix',at:kstNow().replace('T',' '),why:why.trim()}); csSet(p+'.fix',{at:kstNow().replace('T',' '),why:why.trim()}); csSet(p+'.subAt',''); csSet(p+'.ok',''); csStamp(p); toast('보완을 요청했습니다 · 대학이 고친 뒤 다시 제출합니다'); return true; }
    case 'csrre': { if(csMine()) return false; const p=`consOrg.${o}.rep.${el.dataset.q}`; csLogAdd(p+'.log',{k:'unsub',at:kstNow().replace('T',' ')}); csSet(p+'.subAt',''); csStamp(p); toast('제출을 취소했습니다 · 대학이 다시 고칠 수 있습니다'); return true; }
    case 'csrsub': { const p=`consOrg.${o}.rep.${el.dataset.q}`; csRepClear(p); if(csMine()&&!confirm('분기 운영 보고를 제출할까요?\n제출하면 고칠 수 없습니다.')) return false; { const st0=kstNow().replace('T',' '), was=csGet(p+'.first')||csGet(p+'.subAt'); if(!csGet(p+'.first')) csSet(p+'.first',was||st0); csLogAdd(p+'.log',{k:was?'resub':'sub',at:st0}); } csSet(p+'.subAt',kstNow().replace('T',' ')); csStamp(p); toast('분기 운영 보고를 제출했습니다'); return true; }
    case 'csdevadd': case 'csdevdel': { if(el.disabled) return false; const p=`consOrg.${o}.rep.${el.dataset.q}`; let L=csGet(p+'.dev'); if(!Array.isArray(L)||!L.length) L=(S.programs||[]).filter(x=>x.org===o).map(x=>({name:x.name})); L=L.slice(); if(a==='csdevadd') L.push({}); else L.splice(+el.dataset.i,1); csSet(p+'.dev',L); csStamp(p); return true; }
    case 'cspadd': case 'cspdel': { if(el.disabled) return false; const p=`consOrg.${o}.rep.${el.dataset.q}`; let L=(csGet(p+'.press')||[]).slice(); if(a==='cspadd') L.push({}); else L.splice(+el.dataset.i,1); csSet(p+'.press',L); csStamp(p); return true; }
    case 'csgf': U.csGf=el.dataset.v; return true;
    case 'cstk': U.csTk=el.dataset.v; return true;
    case 'cstkreset': { if(!confirm('이 종류의 제목 · 본문을 처음 문안으로 되돌릴까요?')) return false; const G=(S.consCfg=S.consCfg||CS_DEF()).gtpl||{}; delete G[el.dataset.v]; S.consCfg.gtpl={...G}; toast('처음 문안으로 되돌렸습니다'); return true; }
    case 'csgopen': U.csTab='gong'; U.csGopen=el.dataset.id; return true;
    case 'csgclose': S.ui.csGedit=''; U.csGopen=''; return true;
    case 'csgdel': { const g=csGong().find(x=>x.id===el.dataset.id); if(!g||!confirm(`「${g.title||'제목 없음'}」 공문 기록을 지울까요?`)) return false; S.gongmun.items=csGong().filter(x=>x!==g); U.csGopen=''; return true; }
    case 'csgrdel': { const g=csGong().find(x=>x.id===el.dataset.id); if(!g) return false; g.rc=(g.rc||[]).filter((_,j)=>j!==+el.dataset.i); g.at=Date.now(); return true; }
    case 'csgedit': S.ui.csGedit=el.dataset.id; return true;
    case 'csgsend': { const g=csGong().find(x=>x.id===el.dataset.id); if(!g) return false; const v=id=>((document.getElementById(id)||{}).value||'').trim(), sd=v('cs-gsent'); if(!sd){ toast('발송일을 넣어 주세요'); return false; }
      g.sent=sd; g.no=v('cs-gno'); g.at=Date.now(); S.ui.csGedit=''; toast('발송 처리했습니다. 수신처별 제출 여부를 체크하세요'); return true; }
    case 'csgunsend': { const g=csGong().find(x=>x.id===el.dataset.id); if(!g||!confirm('발송을 취소하고 기안 준비 상태로 되돌릴까요?')) return false; g.sent=''; g.at=Date.now(); S.ui.csGedit=''; return true; }
    case 'csgrep': { const g=csGong().find(x=>x.id===el.dataset.id), r=g&&(g.rc||[])[+el.dataset.i]; if(!r) return false; r.rep=r.rep?'':csToday(); g.at=Date.now(); return true; }
    case 'csgradd': { const g=csGong().find(x=>x.id===el.dataset.id), v=((document.getElementById('cs-grc')||{}).value||'').trim(); if(!g||!v) return false; if((g.rc||[]).some(r=>r.name===v)){ toast('이미 있는 수신처입니다'); return false; } g.rc=[...(g.rc||[]),{name:v}]; g.at=Date.now(); return true; }
    case 'csgretpl': { const g=csGong().find(x=>x.id===el.dataset.id); if(!g) return false; if(!confirm('제목과 본문을 이 종류의 기본 양식으로 다시 채울까요? 고친 내용은 사라집니다.')) return false; const [t,b]=csGTpl(g.kind,g.tgt); if(t) g.title=csGFill(g,t,true); g.body=csGFill(g,b,true); g.at=Date.now(); return true; }
    case 'csgcopy': { const g=csGong().find(x=>x.id===el.dataset.id); if(!g) return false; const v=el.dataset.v; copyStr(v==='title'?csGFill(g,g.title):v==='body'?csGFill(g,g.body):(g.rc||[]).map(r=>csRcName(g,r)).join(', ')); toast(v==='rc'?`수신자 ${(g.rc||[]).length}곳을 복사했습니다`:'복사했습니다'); return false; }
    case 'csghwx': { const g=csGong().find(x=>x.id===el.dataset.id); if(g) csGHwx(g); return false; }
    case 'csgxlsx': { const g=csGong().find(x=>x.id===el.dataset.id); if(!g) return false; csGXlsx(g); return false; }
  } return null; }
/* 그룹웨어 기안문(.hwx): 빈 일반기안문에 제목(결재제목 칸) · 본문(본문 칸)을 채워 내려받기 → 기안기 「읽어오기」로 엶 */
const csJs = src => new Promise((res,rej)=>{ if(document.querySelector(`script[data-cs="${src}"]`)) return res(); const sc=document.createElement('script'); sc.src=src; sc.dataset.cs=src; sc.onload=res; sc.onerror=()=>rej(new Error('기안문 기능을 불러오지 못했습니다')); document.head.appendChild(sc); });
async function csGHwx(g){
  try{
    toast('기안문 파일을 만드는 중입니다…');
    for(const f of ['docs/cfb.min.js','docs/pako.min.js','docs/hwpcore.js','docs/gwtpl.js']) await csJs(f);
    const raw=atob(window.GW_TPL['일반기안문']), hx=new Uint8Array(raw.length); for(let i=0;i<raw.length;i++) hx[i]=raw.charCodeAt(i);
    const off=hx[42]|(hx[43]<<8)|(hx[44]<<16)|(hx[45]<<24), doc=new HwpCore.Doc({CFB:window.CFB,pako:window.pako},hx.slice(off));
    const key=new Uint8Array([...'결재제목'].flatMap(c=>{ const v=c.charCodeAt(0); return [v&255,v>>8]; }));
    const has=(d,k)=>{ outer: for(let i=0;i<=d.length-k.length;i++){ for(let j=0;j<k.length;j++) if(d[i+j]!==k[j]) continue outer; return true; } return false; };
    const li=doc.recs.findIndex(r=>r.tag===72&&has(r.data,key)), tp=doc.paras.find(p=>p.i>li);
    const title=csGFill(g,g.title||''), body=csGFill(g,g.body||'').replace(/\*\*/g,'').replace(/\r/g,'');
    if(li<0||!tp) throw new Error('기안문 양식에서 제목 칸을 찾지 못했습니다');
    doc.setText(tp,title); doc.reindex();
    const bp=doc.paras.find(p=>p.text.indexOf('본문')>=0&&p.level===0); if(!bp) throw new Error('기안문 양식에서 본문 칸을 찾지 못했습니다');
    doc.replaceIn(bp,'본문',body);
    const out=doc.save(), head=hx.slice(0,off); new DataView(head.buffer).setUint32(38,out.length,true);
    const blob=new Blob([head,out]), fn=`${(title||'기안문').replace(/[\\/:*?"<>|]/g,'').slice(0,60)}.hwx`;
    const dl=window.claude?await window.claude.use('downloads'):null;
    if(dl){ await dl.save({filename:fn,data:blob}); }
    else { const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=fn; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); }
    toast('기안문 파일을 받았습니다. 그룹웨어 결재 → 「읽어오기」로 여세요');
  }catch(e){ toast(e&&e.code==='declined'?'저장을 취소했습니다':(e.message||'기안문 파일을 만들지 못했습니다')); }
}
function csGXlsx(g){ const names=new Set((g.rc||[]).map(r=>r.name)), F=matchRows().filter(r=>r.status==='final'&&names.has(r.school)).sort((a,b)=>a.school.localeCompare(b.school,'ko')||String(a.start).localeCompare(String(b.start)));
  const aoa=[['순','학교(기관)','학급','학년','프로그램','운영 대학','시작일','종료일','요일','시간','횟수','차시','주강사','보조강사']].concat(F.map((r,i)=>[i+1,r.school,clsName(r),rowGrade(r)||'',prog(r.prog).name,orgShort(orgOfRow(r)),r.start||'',r.end||'',daysTxt(r.days),`${hm(r.ts)}~${hm(r.te)}`,classDays(r).length,rowHrs(r),instName(r.inst)||'',instName(r.asst)||'']));
  const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=[{wch:4},{wch:18},{wch:12},{wch:8},{wch:22},{wch:10},{wch:11},{wch:11},{wch:8},{wch:12},{wch:6},{wch:6},{wch:8},{wch:8}];
  const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'운영 확정 목록'); saveXlsx(wb,`${season().name} 운영 확정 목록 (${names.size}곳).xlsx`,{set textContent(v){ toast(v); }}); }

