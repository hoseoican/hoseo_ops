/* ---------- 기준정보 ---------- */
/* 기준정보: 이 시스템을 쓰는 대학 */
function orgsPanel(){
  const on=activeOrgs(), cnt=o=>S.rows.filter(r=>orgOfRow(r)===o).length, sch=o=>new Set(S.rows.filter(r=>orgOfRow(r)===o).map(r=>r.school)).size;
  return `<div class="panel stack"><div class="row" style="gap:6px;align-items:center"><h3><span class="stepno">2</span>참여 대학</h3>${qt(['이 시스템을 쓰는 대학','학교 확인 화면·접속 신청 목록·강사 수업 신청에는 체크한 대학 학급만 나옴','체크하지 않은 대학 학급은 학교에 보이지 않음'])}</div>
   <div class="row" style="gap:8px;flex-wrap:wrap">${ORGS.filter(o=>o!=='미지정').map(o=>`<label class="row small orgchk ${on.includes(o)?'on':''}" style="gap:6px;border:1px solid var(--line);border-radius:8px;padding:6px 10px"><input type="checkbox" id="org-${esc(orgShort(o))}" data-org="${esc(o)}" ${on.includes(o)?'checked':''} ${o===MY_ORG?'disabled':''}>${uTag(o)} <span class="muted">${cnt(o)}학급 · ${sch(o)}개교</span>${o===MY_ORG?' <span class="muted">(운영기관 · 항상 포함)</span>':''}</label>`).join('')}</div>
   ${on.length>1?`<div class="notice">타대학 참여 중 ${qt(['학교 화면에는 그 대학 학급도 나옴','운영 화면의 검토 · 매칭·내보내기는 호서대 학급만'])}</div>`:''}
  </div>`;
}
/* 기준정보 강사 명단: 운영기관이 강사 정보 수정 · 삭제 (비밀번호는 그대로 유지) */
/* 인력 지역: 지역1(시 · 도) · 지역2(시 · 군 · 구). t.region은 예전처럼 짧은 이름(천안 · 아산 · 청주 · 대전 유성구 · 세종)으로도 함께 남김 */
const RG_SHORT = {'충청남도':'충남','충청북도':'충북','대전광역시':'대전','세종특별자치시':'세종'};
const rgOfT = t => { if(t&&t.rg1) return [t.rg1,t.rg2||'']; const v=String((t&&t.region)||'').trim(); if(!v) return ['',''];
  if(v==='천안·아산') return ['충청남도','천안·아산']; for(const [a,L] of Object.entries(IV_RG)){ if(v===a||v===RG_SHORT[a]) return [a,'']; const h=L.find(x=>x===v||x.replace(/[시군]$/,'')===v||`${RG_SHORT[a]} ${x}`===v); if(h) return [a,h]; } return ['','']; };
const rgShortOf = (a,b) => b==='천안·아산'?'천안·아산':b?(a==='대전광역시'?'대전 '+b:b.replace(/[시군]$/,'')):(RG_SHORT[a]||a||'');
const rg2Opts = (a,b) => `<option value="">${a&&!(IV_RG[a]||[]).length?'(전체)':'고르세요'}</option>${[...(IV_RG[a]||[]),...(a==='충청남도'?['천안·아산']:[])].map(x=>`<option ${x===b?'selected':''} value="${esc(x)}">${esc(x==='천안·아산'?'천안·아산 (둘 다)':x)}</option>`).join('')}`;
const rgPick = (p,t) => { const [a,b]=rgOfT(t); return `<label class="f">지역1 (시 · 도)<select id="${p}-rg1" data-rg2="${p}-rg2"><option value="">고르세요</option>${Object.keys(IV_RG).map(x=>`<option ${x===a?'selected':''}>${x}</option>`).join('')}</select></label><label class="f">지역2 (시 · 군 · 구)<select id="${p}-rg2">${rg2Opts(a,b)}</select></label>`; };
const rgRead = p => { const a=(document.getElementById(p+'-rg1')||{}).value||'', b=(document.getElementById(p+'-rg2')||{}).value||''; return {rg1:a,rg2:b,region:rgShortOf(a,b)}; };
/* 명단 대조 · 소속 붙이기: 올린 명단(이름 · 연락처)을 인력 명단과 맞춰 봄 → 연락처 일치는 바로, 이름만 일치는 체크한 사람만, 없는 사람은 새로 추가 또는 건너뜀 */
function vmBuild(L){ const T=S.instructors; return L.map((x,i)=>{ const byP=x.phone?T.filter(t=>digits(t.phone)===digits(x.phone)):[], byN=T.filter(t=>normName(t.name)===normName(x.name));
  if(byP.length) return {...x,i,m:'phone',tid:byP[0].id,ok:true}; if(byN.length===1) return {...x,i,m:'name',tid:byN[0].id,ok:false}; if(byN.length>1) return {...x,i,m:'multi',cands:byN.map(t=>t.id),tid:'',ok:false}; return {...x,i,m:'none',add:''}; }); }
function vmPanel(){ const V=S.ui.vm; if(!V) return ''; const T=id=>S.instructors.find(t=>t.id===id), n=k=>V.rows.filter(r=>r.m===k||(k==='name'&&r.m==='multi')).length;
  const tl=t=>t?`${esc(t.name)} <span class="muted">${esc(t.phone||'')}</span> · ${t.asstOnly?'보조강사':'주강사'}${t.vendor?` · <span class="small">지금 소속 ${esc(t.vendor)}</span>`:''}`:'';
  const go=V.rows.filter(r=>(r.m==='phone'||r.m==='name'||r.m==='multi')&&r.ok&&r.tid).length, add=V.rows.filter(r=>r.m==='none'&&r.add).length;
  return `<div class="panel stack vmp"><div class="row between"><b>명단 대조 · 소속 붙이기 <span class="small muted">${esc(V.file)} · ${V.rows.length}명</span></b><button class="btn sm" data-act="vmx">닫기</button></div>
   <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><label class="f" style="min-width:260px">붙일 소속 업체<input id="vm-val" value="${esc(V.val||'')}" placeholder="예: 모두다교육협동조합" list="vdlist2"></label><datalist id="vdlist2">${[...new Set(S.instructors.map(x=>x.vendor).filter(Boolean))].map(v=>`<option value="${esc(v)}">`).join('')}</datalist>${V.val?`<span class="small">칩 표시 ${vendorChip({vendor:V.val})}</span>`:''}</div>
   <div class="row small" style="gap:6px"><span class="ivp ok">연락처 일치 ${n('phone')}</span><span class="ivp w">이름만 일치 · 확인 ${n('name')}</span><span class="ivp">명단에 없음 ${n('none')}</span></div>
   <div class="tw"><table class="noenh"><thead><tr><th>올린 명단</th><th>연락처</th><th>인력 명단의 강사</th><th>처리</th></tr></thead><tbody>${V.rows.map(r=>`<tr><td><b>${esc(r.name)}</b></td><td class="mono small">${esc(r.phone||'-')}</td>
    <td>${r.m==='phone'?`<span class="ivp ok">일치</span> ${tl(T(r.tid))}`:r.m==='name'?`<span class="ivp w">이름만 일치</span> ${tl(T(r.tid))}`:r.m==='multi'?`<span class="ivp w">같은 이름 ${r.cands.length}명</span> <select data-vmpick="${r.i}"><option value="">누구인지 고르기</option>${r.cands.map(id=>{ const t=T(id); return `<option value="${id}" ${r.tid===id?'selected':''}>${esc(t.name)} ${esc(t.phone||'')} · ${t.asstOnly?'보조':'주'}</option>`; }).join('')}</select>`:'<span class="ivp">없음</span>'}</td>
    <td>${r.m==='phone'?'<span class="small">소속 붙이기</span>':r.m==='none'?`<select data-vmadd="${r.i}"><option value="" ${!r.add?'selected':''}>건너뛰기</option><option value="main" ${r.add==='main'?'selected':''}>새로 추가 · 주강사</option><option value="asst" ${r.add==='asst'?'selected':''}>새로 추가 · 보조강사</option></select>${r.add&&!r.phone?'<div class="small" style="color:#b91c1c">연락처가 없어 추가할 수 없음</div>':''}`:`<label class="ivradio" style="margin:0"><input type="checkbox" data-vmok="${r.i}" ${r.ok?'checked':''}><span>이 사람 맞음</span></label>`}</td></tr>`).join('')}</tbody></table></div>
   <div class="row" style="gap:6px;justify-content:flex-end"><button class="btn" data-act="vmx">취소</button><button class="btn pri" data-act="vmgo" ${go+add?'':'disabled'}>${go}명에게 소속 붙이기${add?` · ${add}명 추가`:''}</button></div></div>`; }
function instEditRow(t){ const regs=[...new Set(['천안','아산','천안·아산',...S.instructors.map(x=>x.region).filter(Boolean)])], mine=new Set(fieldsOf(t));
  const used=S.rows.filter(r=>r.status!=='cancel'&&(r.inst===t.id||r.asst===t.id)).length, apps=S.rows.filter(r=>r.apps.some(a=>a.tid===t.id)).length;
  return `<tr class="iedit"><td colspan="8"><div class="stack" style="gap:8px">
   <div class="fgrid"><label class="f">이름 *<input id="ie-name" value="${esc(t.name)}"></label><label class="f">연락처 *<input id="ie-phone" value="${esc(t.phone||'')}" inputmode="tel"></label><label class="f">이메일<input id="ie-email" type="email" value="${esc(t.email||'')}" inputmode="email"></label>
    ${rgPick('ie',t)}<label class="f">소속 업체<input id="ie-vendor" value="${esc(t.vendor||'')}" placeholder="없으면 비워 두기" list="vdlist"></label><datalist id="vdlist">${[...new Set(S.instructors.map(x=>x.vendor).filter(Boolean))].map(v=>`<option value="${esc(v)}">`).join('')}</datalist>
    <label class="f">강사 유형<select id="ie-kind"><option value="">미입력</option>${T_KINDS.map(k=>`<option ${tKind(t)===k?'selected':''}>${k}</option>`).join('')}</select></label>
    <label class="f">교육 경력(년)<input id="ie-years" type="number" min="0" max="60" step="1" value="${esc(t.years??'')}" style="width:90px"></label>
    <label class="f">차량 운용<select id="ie-car"><option value="">모름</option><option value="yes" ${t.car==='yes'?'selected':''}>가능</option><option value="no" ${t.car==='no'?'selected':''}>어려움</option></select></label></div>
   <div class="row small" style="gap:10px"><span class="muted">분야</span>${fieldChecks('data-ief',mine)}<label class="row" style="gap:4px;margin-left:8px"><input type="checkbox" id="ie-senior" ${t.senior?'checked':''}>경력 강사로 표시</label><label class="row" style="gap:4px;margin-left:8px" title="체크하지 않으면 면접 점수가 없을 때 면접 대상으로 봅니다(소속 업체와 상관없음)"><input type="checkbox" id="ie-ivskip" ${t.ivSkip?'checked':''}>면접 면제</label></div>
   <label class="f">비고 (특이사항 · 운영기관만 봅니다)<input id="ie-note" value="${esc(t.note||'')}"></label>
   <div class="small muted">이름·연락처를 바꾸면 강사는 바뀐 이름·연락처로 로그인합니다. 비밀번호는 그대로 유지됩니다.</div>
   ${S.ui.iDelAsk===t.id?`<div class="notice bad small stack" style="gap:6px"><b>${esc(t.name)} 강사를 명단에서 삭제할까요?</b>${used?`<div>이 강사는 <b>${used}개 학급에 배정</b>되어 있어 삭제할 수 없습니다. 먼저 「검토 · 매칭」에서 배정을 해제해 주세요.</div>`:`<div>삭제하면 이 강사는 로그인할 수 없고${apps?`, <b>${apps}개 학급의 신청</b>도 함께 지워집니다`:''}. 되돌릴 수 없습니다.</div><div class="row"><button class="btn sm danger" data-act="iedel" data-t="${t.id}">삭제 확정</button><button class="btn sm" data-act="iedelno">취소</button></div>`}</div>`:''}
   <div class="row"><button class="btn sm pri" data-act="iesave" data-t="${t.id}">저장</button><button class="btn sm" data-act="iecancel">취소</button><button class="btn sm danger" style="margin-left:auto" data-act="iedelask" data-t="${t.id}">명단에서 삭제…</button></div>
  </div></td></tr>`; }
/* 기준정보 강사 명단: 필터 · 정렬 */
const tHasPin = t => t.hasPin!=null?t.hasPin:!!t.pin;
const IFLAGS = [['chg','정보 바뀜',t=>!!t.infoChg],['trn','연수 미충족',t=>trainOn()&&!trainOk(t)],['iss','민원 있음',t=>tIssues(t).length>0],['gd','C·D 등급',t=>'CD'.includes(tScoreOf(t).grade)],['ban','배치 제한',t=>!!t.ban],['ivf','면접 불합격',t=>!!t.ivFail],['asst','보조강사',t=>!!t.asstOnly],['car','차량 가능',t=>t.car==='yes'],['phone','연락처 확인 필요',t=>phoneBad(t)],['fld','분야 확인 필요',t=>t.fieldsSelf&&!t.fieldsReviewed],['new','신규 검토 대기',t=>t.isNew&&!t.reviewed],['app','이번 차수 신청함',t=>S.rows.some(r=>r.apps.some(a=>a.tid===t.id))],['asg','배정됨',t=>S.rows.some(r=>r.status!=='cancel'&&(r.inst===t.id||r.asst===t.id))],['his','대체·취소 이력',t=>subCount(t.id)||cancelCount(t.id)],['noinfo','정보 미입력',t=>!String(t.email||'').trim()||!T_KINDS.includes(tKind(t))||t.years==null||t.years===''],['man','매뉴얼 미확인',t=>manualNeed(t)]];
function instView(){ const f=S.ui.if||{}, q=String(f.q||'').trim().toLowerCase();
  let L=S.instructors.filter(t=>(!q||[t.name,t.phone,digits(t.phone),t.email,t.note,t.region,t.vendor].join(' ').toLowerCase().includes(q))
    &&(!f.region||t.region===f.region)&&(!f.field||fieldsOf(t).includes(f.field))&&(!f.kind||(f.kind==='-'?!T_KINDS.includes(tKind(t)):tKind(t)===f.kind))
    &&(!f.role||(f.role==='asst'?!!t.asstOnly:!t.asstOnly))&&(!f.vendor||(f.vendor==='-'?!t.vendor:t.vendor===f.vendor))&&(!f.pin||(f.pin==='y'?tHasPin(t):!tHasPin(t)))&&(!f.flag||(IFLAGS.find(x=>x[0]===f.flag)||[0,0,()=>true])[2](t)));
  const k=S.ui.isort||'name', d=S.ui.idir==='desc'?-1:1, nm=(a,b)=>String(a.name).localeCompare(String(b.name),'ko');
  const K={name:t=>t.name,region:t=>t.region||'',field:t=>Math.min(99,...fieldsOf(t).map(fieldRank)),kind:t=>T_KINDS.indexOf(tKind(t))<0?9:T_KINDS.indexOf(tKind(t)),years:t=>t.years===''||t.years==null?-1:+t.years,pin:t=>tHasPin(t)?1:0,type:t=>t.isNew?(t.reviewed?1:2):0,apps:t=>S.rows.filter(r=>r.apps.some(a=>a.tid===t.id)).length,score:t=>tScoreOf(t).total}[k]||(t=>t.name);
  return L.sort((a,b)=>{ const x=K(a), y=K(b); const c=typeof x==='number'?x-y:String(x).localeCompare(String(y),'ko'); return c?c*d:nm(a,b); }); }
function loginFailsLoad(){ S.ui.lfails=[]; toast('서버에 연결된 실제 화면에서 확인할 수 있습니다'); render(); }
function loginFailsHtml(){ const L=S.ui.lfails; if(!L) return '';
  return `<div class="conds" style="margin-top:8px"><div class="conds-h"><span>최근 강사 확인 실패 ${L.length}건</span><button class="btn sm" data-act="lfclose">닫기</button></div><div style="padding:8px 12px" class="stack small">
   <div class="muted">강사가 로그인할 때 「신청 대상이 아닙니다」가 나온 기록입니다. 원인을 보고 명단을 고치면 강사가 다시 로그인할 수 있습니다.</div>
   ${L.length?`<div class="tw"><table><thead><tr><th>시각</th><th>입력한 이름</th><th>입력한 연락처</th><th>원인 추정</th><th>명단의 비슷한 강사</th></tr></thead><tbody>${L.map(x=>`<tr class="${x.solved?'muted':''}"><td class="nowrap">${esc(x.at)}</td><td>${esc(x.name)}</td><td class="mono">${esc(prettyPhone(String(x.phone||'').replace(/^(1\d{8,9})$/,'0$1')))}</td><td class="${x.solved?'lv-ok':'lv-warn'}">${esc(x.hint)}</td><td>${(x.cands||[]).map(c=>`<div>${esc(c.name)} <span class="mono">${esc(c.phone)}</span> <button class="btn sm" data-act="ieopen" data-t="${c.id}">수정</button></div>`).join('')||'<span class="muted">-</span>'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="muted">기록이 없습니다.</div>'}</div></div>`; }
/* 인력 명단 걸러 보기(11.398): 찾기 · 구분 · 분야 · 지역 한 줄, 상태 · 유형 · 비밀번호 · 소속은 「조건 더 보기」, 정렬은 기준+방향 한 칸 */
const ISORTS=[['name','asc','이름 가나다순'],['name','desc','이름 역순'],['score','desc','평가 점수 높은 순'],['score','asc','평가 점수 낮은 순'],['years','desc','교육 경력 많은 순'],['apps','desc','이번 차수 신청 많은 순'],['region','asc','지역순'],['field','asc','분야순'],['kind','asc','강사 유형순'],['type','asc','구분순'],['pin','asc','비밀번호 설정순']];
function instFilterBar(){ const f=S.ui.if||{}, T=S.instructors, regions=[...new Set(T.map(t=>t.region).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko')), fields=[...new Set(T.flatMap(fieldsOf))].sort(fieldCmp);
  const flags=IFLAGS.filter(x=>x[0]!=='man'||manualUrl()), nOf=fn=>T.filter(fn).length, V=[...new Set(T.map(t=>t.vendor).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko'));
  const lab={vendor:'소속',role:'구분',region:'지역',field:'분야',kind:'유형',pin:'비밀번호',flag:'상태'}, show=(k,v)=>k==='vendor'?(v==='-'?'소속 없음':v):k==='role'?(v==='asst'?'보조강사':'주강사'):k==='flag'?((flags.find(x=>x[0]===v)||[])[1]||v):k==='pin'?(v==='y'?'설정':'미설정'):k==='kind'&&v==='-'?'유형 미입력':v;
  const MK=['vendor','flag','kind','pin'], nm=MK.filter(k=>f[k]).length, more=!!S.ui.ifMore||nm>0;
  const sk=S.ui.isort||'name', sd=S.ui.idir==='desc'?'desc':'asc', SO=ISORTS.some(x=>x[0]===sk&&x[1]===sd)?ISORTS:ISORTS.concat([[sk,sd,'표 머리 정렬']]);
  const items=Object.keys(lab).filter(k=>f[k]).map(k=>[lab[k],show(k,f[k]),'ifclr',k]), shown=instView().length;
  return `<div class="il-bar"><input id="iq" class="fq il-q" placeholder="이름 · 연락처 · 비고 찾기…" value="${esc(f.q||'')}" aria-label="강사 찾기 (이름 · 연락처 · 이메일 · 비고)" title="이름 · 연락처 · 이메일 · 비고로 찾습니다">
    ${fSel('if-role','구분',f.role||'',[['main','주강사',nOf(t=>!t.asstOnly)],['asst','보조강사',nOf(t=>!!t.asstOnly)]])}${fSel('if-field','분야',f.field||'',fields.map(v=>[v,v,nOf(t=>fieldsOf(t).includes(v))]))}${fSel('if-region','지역',f.region||'',regions.map(v=>[v,v,nOf(t=>t.region===v)]))}
    <button type="button" class="btn il-more" data-act="ifmore" aria-expanded="${more}" aria-controls="il-bar2" title="상태 · 유형 · 비밀번호${V.length?' · 소속':''}">조건 더 보기${nm?` <b class="il-mn">${nm}</b>`:''}</button>
    <label class="fsel il-sort"><span>정렬</span><select id="if-sort2" aria-label="정렬">${SO.map(([k,d,l])=>`<option value="${k}|${d}" ${k===sk&&d===sd?'selected':''}>${l}</option>`).join('')}</select></label></div>
   ${more?`<div class="il-bar il-bar2" id="il-bar2">${fSel('fiflag','상태',f.flag||'',flags.map(([k,l,fn])=>[k,l,nOf(fn)]))}${fSel('if-kind','유형',f.kind||'',[...T_KINDS.map(v=>[v,v,nOf(t=>tKind(t)===v)]),['-','유형 미입력',nOf(t=>!T_KINDS.includes(tKind(t)))]])}${fSel('if-pin','비밀번호',f.pin||'',[['y','설정',null],['n','미설정',null]])}${V.length?fSel('if-vendor','소속',f.vendor||'',[...V.map(v=>[v,v,nOf(t=>t.vendor===v)]),['-','소속 없음',nOf(t=>!t.vendor)]]):''}</div>`:''}
   ${items.length||shown!==T.length?fActive(T.length,shown,items,'ifreset','명'):''}`; }
/* 인력 명단 한 줄: 이름을 누르면 평가 · 이력(instProfRow), 「수정」은 줄 끝 하나 */
function instRow(t){ const u=S.ui, on=u.iProf===t.id, ed=u.iEdit===t.id, pin=t.hasPin!=null?t.hasPin:!!t.pin, F=fieldsOf(t), chk=t.fieldsSelf&&!t.fieldsReviewed, sc=subCount(t.id), cc=cancelCount(t.id), nw=t.isNew&&!t.reviewed;
  const sub=[...new Set([t.asstOnly?'보조강사':'주강사',...String(tKindTxt(t)||'').split(' · '),t.vendor,t.ivSkip?'면접 면제':''].filter(Boolean))].map(esc).join(' · ');
  const tags=`${t.ban||t.ivFail?tBanChip(t):''}${sc?`<span class="chip warn sm">대체 강의 ${sc}회</span>`:''}${cc?`<span class="chip warn sm">배치 후 취소 ${cc}회</span>`:''}${t.infoChg?`<span class="chip warn sm" title="${esc(t.infoChg.at||'')} 강사가 고침">정보 바뀜 · ${esc((t.infoChg.keys||[]).join(' · '))}</span><button type="button" class="btn sm" data-act="tichk" data-t="${t.id}">확인</button>`:''}${nw?`<span class="chip warn sm">신규 · 검토 대기</span><button type="button" class="btn sm" data-act="treview" data-t="${t.id}">검토 완료</button>`:''}${t.profile?`<details class="il-pf"><summary>가입 때 적은 이력</summary><div>늘봄·방과후 경험: ${esc(t.profile.nb)}\n${esc(t.profile.history)}${t.profile.cert?'\n자격증: '+esc(t.profile.cert):''}\n등록 ${esc(t.profile.at)}</div></details>`:''}`;
  const pinC=pin?`<span class="lv-ok">설정됨</span> ${u.pinAsk===t.id?`<div class="notice bad stack" style="gap:6px;margin-top:6px;white-space:normal;min-width:200px"><b>${esc(t.name)} 강사 비밀번호를 초기화할까요?</b><span>강사가 다음 로그인 때 비밀번호를 새로 정해야 합니다. 신청·배정 내역은 그대로 남습니다.</span><span class="row" style="gap:6px"><button class="btn sm danger" data-act="tpinreset" data-t="${t.id}">초기화 확정</button><button class="btn sm" data-act="tpinask" data-t="">취소</button></span></div>`:`<button type="button" class="lnk small" data-act="tpinask" data-t="${t.id}">초기화…</button>`}`:'<span class="muted">첫 로그인 전</span>';
  return `<tr class="${on?'il-on':''}${ed?' on':''}"><td><div class="il-nm"><button type="button" class="il-name" data-act="iprof" data-t="${t.id}" aria-expanded="${on}">${esc(t.name)}</button>${tGradeChip(t)}${t.example?'<span class="ex">예시</span>':''}</div><div class="il-sub">${sub}</div>${tags?`<div class="il-tags">${tags}</div>`:''}</td>
   <td><div class="mono nowrap">${esc(t.phone||'-')}</div>${t.email?`<div class="il-sub">${esc(t.email)}</div>`:''}</td><td class="nowrap">${esc(t.region||'')}</td>
   <td>${F.map(esc).join(', ')||'<span class="lv-warn">없음</span>'}${chk?` <button type="button" class="il-chk" data-act="tfreview" data-t="${t.id}" title="강사가 직접 고른 분야입니다. 눌러서 확인 처리">확인 필요</button>`:''}</td>
   <td class="small">${(t.progs||[]).map(k=>esc((prog(k)||{}).name||k)).join(', ')||'<span class="muted">-</span>'}</td>
   <td class="small nowrap">${pinC}</td><td class="small il-note" title="${esc(t.note||'')}">${esc(t.note||'')}</td>
   <td class="il-act"><button type="button" class="btn sm" data-act="ieopen" data-t="${t.id}" aria-expanded="${ed}">${ed?'수정 중':'수정'}</button></td></tr>${ed?instEditRow(t):''}${on?instProfRow(t):''}`; }
const IL_PLUS='<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const IL_INFO='<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 7v4M8 4.6v.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
/* 인력 명단 화면(11.398): 위 = 명단(머리 · 직접 추가 · 걸러 보기 · 표), 아래 = 「명단 올리기 · 관리」 접힘(엑셀 · 대조 · 모집 링크 · 확인 실패 기록) */
function instSecHtml(){ const T=S.instructors, u=S.ui, P=u.idbPending, n=T.length, nMain=T.filter(t=>!t.asstOnly).length, nPin=T.filter(t=>t.hasPin!=null?t.hasPin:!!t.pin).length, nFld=T.filter(t=>t.fieldsSelf&&!t.fieldsReviewed).length, nNew=T.filter(t=>t.isNew&&!t.reviewed).length;
  const sk=(k,l)=>`<th><button class="thsort ${(u.isort||'name')===k?'on':''}" data-act="isortk" data-v="${k}">${l} <span class="thsort-i">${((u.isort||'name')===k)?ico((u.idir==='desc')?'dn':'up'):ico('sort')}</span></button></th>`;
  const add=u.niOpen?`<section class="niadd" id="niadd" aria-labelledby="niT"><div class="niadd-h"><div><b id="niT">명단에 없는 강사 직접 추가</b><span>엑셀 없이 한 명씩 넣습니다. <b class="fneed" aria-hidden="true">*</b> 표시는 꼭 넣어야 하는 칸입니다.</span><span class="niadd-i">${IL_INFO}이메일 · 강사 유형 · 교육 경력(보조강사는 차량 운용 여부도)은 비워 두면 강사가 처음 로그인할 때 직접 입력합니다.</span></div><button type="button" class="btn sm" data-act="niopen">닫기</button></div>
    <div class="fgrid"><label class="f">구분<select id="ni-role"><option value="main">주강사</option><option value="asst">보조강사</option></select></label><label class="f"><span>이름 <b class="fneed" aria-hidden="true">*</b></span><input id="ni-name" autocomplete="off" required aria-required="true"></label><label class="f"><span>연락처 <b class="fneed" aria-hidden="true">*</b></span><input id="ni-phone" inputmode="tel" autocomplete="off" placeholder="010-0000-0000" required aria-required="true"></label><label class="f">이메일<input id="ni-email" type="email" inputmode="email" autocomplete="off" spellcheck="false"></label>${rgPick('ni',null)}</div>
    <label class="f">비고 (특이사항 · 운영기관만 봅니다)<input id="ni-note" autocomplete="off"></label>
    <div class="row small" style="gap:10px"><span class="muted">분야 <b class="fneed" aria-hidden="true">*</b> <span class="small">(주강사는 하나 이상 · 보조강사는 비워 둬도 됨)</span></span>${fieldChecks('data-nf',new Set())}</div>
    <div class="row" style="gap:6px"><button type="button" class="btn pri" data-act="addinst">명단에 추가</button><button type="button" class="btn" data-act="niopen">취소</button></div></section>`:'';
  const mngOpen=!!(P||u.vm||u.lfails||u.instMng);
  return `<div class="panel stack ilist"><div class="il-head"><div class="il-t"><h2>인력 명단</h2><span class="il-n">${n.toLocaleString()}<small>명</small></span>${T.some(t=>t.example)?'<span class="ex">예시 포함</span>':''}${qt(['선발된 강사 명단','강사 로그인 때 이름·연락처를 이 명단과 맞춰 봄','명단에 없으면 신청 불가, 강사 모집 신청 링크 안내','처음 등록 · 엑셀 올리기는 아래 「명단 올리기 · 관리」'])}</div>
    <div class="il-st"><span class="il-c">주강사 <b>${nMain}</b></span><span class="il-c">보조강사 <b>${n-nMain}</b></span><span class="il-c">비밀번호 설정 <b>${nPin}</b></span>${nFld?`<button type="button" class="il-c warn" data-act="ifflag" data-v="fld" title="눌러서 이 강사들만 보기">분야 확인 필요 <b>${nFld}</b></button>`:''}${nNew?`<button type="button" class="il-c warn" data-act="ifflag" data-v="new" title="눌러서 이 강사들만 보기">신규 검토 대기 <b>${nNew}</b></button>`:''}</div>
    <button type="button" class="btn pri il-add" data-act="niopen" aria-expanded="${!!u.niOpen}" aria-controls="niadd">${IL_PLUS}강사 직접 추가</button></div>
   ${add}${instFilterBar()}
   ${n?`<div class="il-hint">${IL_INFO}강사 이름을 누르면 평가 점수 · 배치 이력 · 연수 · 민원 같은 상세 정보가 바로 아래에 열립니다.</div>`:''}
   <div class="tw noenh itw il-tw"><table class="il-tbl"><thead><tr>${sk('name','이름')}<th>연락처 · 이메일</th>${sk('region','지역')}${sk('field','분야')}<th>배치 가능 프로그램</th><th>로그인</th><th>비고</th><th><span class="sr-only">수정</span></th></tr></thead>
    <tbody>${instView().map(instRow).join('')||`<tr><td colspan="8" class="muted">${n?'조건에 맞는 강사가 없습니다.':'아직 강사 명단이 없습니다. 아래 「명단 올리기 · 관리」에서 엑셀로 올리거나 「강사 직접 추가」로 넣어 주세요.'}</td></tr>`}</tbody></table></div></div>
  <details class="panel imng" data-uiopen="instMng" ${mngOpen?'open':''}><summary><span class="imng-t"><b>명단 올리기 · 관리</b><span>엑셀로 한꺼번에 올리기 · 다른 명단과 맞추기 · 모집 신청 링크 · 확인 실패 기록</span></span><span class="imng-c" aria-hidden="true"></span></summary>
   <div class="stack imng-b">
    <div class="row"><label class="btn" for="idb">인력 명단 업로드 (.xlsx, .csv)</label><input id="idb" type="file" accept=".xlsx,.xls,.csv" hidden><button class="btn" data-act="idbtpl">명단 양식 다운로드</button><label class="btn" for="vmf" title="업체 등 다른 명단을 올려 지금 명단과 맞춰 보고 소속을 붙입니다">명단 대조 · 소속 붙이기</label><input id="vmf" type="file" accept=".xlsx,.xls,.csv" hidden><span class="small muted" id="idbmsg">양식 열: 이름, 연락처, 이메일, 지역, 분야, 비고(특이사항) · 이름과 연락처는 필수, 분야가 여러 개면 쉼표로 구분 · 비고는 운영기관만 봅니다</span></div>
    ${P?`<div class="notice"><b>${esc(P.file)}</b>에서 강사 ${P.list.length}명을 읽었습니다${P.skipped?` (이름이나 연락처가 빠진 ${P.skipped}행 제외)`:''}. 분야가 비었거나 맞는 프로그램이 없는 강사 ${P.list.filter(x=>!x.progs.length).length}명.${(P.unknown||[]).length?` <span class="lv-warn">알 수 없는 분야: ${P.unknown.map(esc).join(', ')}</span> (아래 분야 이름과 같게 적어 주세요)`:''}
     <div class="row" style="margin-top:8px;gap:8px;align-items:center;flex-wrap:wrap"><span class="small">주강사 <b>${P.list.filter(x=>x.role==='main').length}</b> · 보조강사 <b>${P.list.filter(x=>x.role==='asst').length}</b>${P.list.some(x=>!x.role)?` · 구분 없음 <b>${P.list.filter(x=>!x.role).length}</b>`:''}</span>${P.list.some(x=>!x.role)?`<label class="fsel"><span>구분 없는 사람은</span><select id="idb-def"><option value="main" ${u.idbDef!=='asst'?'selected':''}>주강사로</option><option value="asst" ${u.idbDef==='asst'?'selected':''}>보조강사로</option></select></label>`:''}</div>
     <div class="row" style="margin-top:8px"><button class="btn sm pri" data-act="idb-replace">이 명단으로 교체 (예시 강사 삭제)</button><button class="btn sm" data-act="idb-merge">기존 명단에 합치기</button><button class="btn sm" data-act="idb-no">취소</button></div></div>`:''}
    ${vmPanel()}
    <div class="small"><span class="muted">분야 → 배치 가능 프로그램:</span> ${[...myFieldMap()].map(([f,ps])=>`<span class="chip">${esc(f)}</span> ${ps.map(p=>esc(p.name)).join(', ')}`).join(' &nbsp;')}</div>
    <label class="f">명단에 없는 강사에게 안내할 강사 모집 신청 링크<input id="recruitLink" value="${esc(S.recruitLink)}" inputmode="url" spellcheck="false"></label>
    ${n?`<div class="row lfrow" style="gap:8px;align-items:center"><button class="btn sm" data-act="lfload">강사 확인 실패 기록 보기</button><span class="small muted">「신청 대상이 아닙니다」가 나온 강사와 원인을 볼 수 있습니다</span>${T.some(t=>phonesOf(t.phone).length===1&&digits(t.phone)!==phonesOf(t.phone)[0])?`<button class="btn sm" data-act="phfix">연락처 앞자리 0 빠진 번호 ${T.filter(t=>phonesOf(t.phone).length===1&&digits(t.phone)!==phonesOf(t.phone)[0]).length}건 수정</button>`:''}</div>${loginFailsHtml()}`:''}
   </div></details>`; }
function setupLinksPanel(){ return ''; }
/* 기준정보 가로 메뉴: 칸이 많아 한 번에 한 칸씩 (「전체 보기」로 예전처럼) */
const SET_TABS=[['cycle','차수 · 카톡방'],['univ','대학별 관리'],['prog','프로그램 · 운영 조건'],['plan','프로그램 계획안'],['hol','공휴일 · 미운영일'],['rule','사업별 운영 규칙'],['inst','인력 명단'],['eval','강사 평가 · 연수'],['ops','운영 담당자'],['form','학교·기관 입력 항목'],['acc','관리자 계정'],['ext','타대학 공동 운영 수업'],['links','웹앱 주소 · 링크'],['all','전체 보기']];
/* 묶음 순서(11.397, 사용자 지정): 강사 → 프로그램 → 담당자 · 계정 → 참여 대학 → 운영 설정. 처음 여는 탭 = 맨 앞 묶음의 첫 칸 */
const SET_GROUPS=[['강사',['inst','eval']],['프로그램',['prog','plan']],['담당자 · 계정',['ops','form','acc','links']],['참여 대학',['univ','ext']],['운영 설정',['cycle','hol','rule']]];
/* 대학별 접속 링크(운영자 링크 + &uj=토큰): 담당자가 처음 한 번 직접 등록 → 이후 로그인. 서버 adminUnivJoin */
let univJoinCall = (org,regen) => { const m=S.univJoin=S.univJoin||{}; if(org&&(regen||!m[org])) m[org]=Math.random().toString(36).slice(2,12); return Promise.resolve(m); };
const univJoinUrl = o => { const t=(S.univJoin||{})[o]; return t&&S.adminLinkUrl?`${S.adminLinkUrl}&uj=${t}`:''; };
function univJoinText(){ const U=ORGS.filter(o=>o!=='미지정'&&o!==MY_ORG); return U.map(o=>`${o}: ${univJoinUrl(o)||'(링크 없음)'}`).join('\n'); }
/* 대학별 기본 연락처: 관리자 계정의 내선번호·오픈채팅이 비어 있으면 이 값으로 채움(이미 넣은 값은 그대로). 새 관리자 칸에도 미리 넣음 */
const UNIV_CONTACT={'호서대학교':{phone:'041-423-2429',chat:'https:/'+'/open.kakao.com/o/sE2yXvfh'},'상명대학교':{phone:'041-623-0047',chat:'https:/'+'/open.kakao.com/o/sOjKDfEi'},'유원대학교':{phone:'041-536-5845',chat:'https:/'+'/open.kakao.com/o/gB1p3lGi'},'단국대학교':{phone:'010-3193-2839',chat:'https:/'+'/open.kakao.com/o/sBcPKxNi'},'연암대학교':{phone:'041-580-5624',chat:'https:/'+'/open.kakao.com/o/gFIXJfEi'}};
const accOrgOf = a => a.org || (a.biz==='anchor'?MY_ORG:'');
function accFillTodo(){ return (S.admins||[]).filter(a=>{ const d=UNIV_CONTACT[accOrgOf(a)]; return d&&((!a.phone&&d.phone)||(!a.chat&&d.chat)); }); }
function accFillDefaults(){ if(S.ui.accFilling||S.adminOrg||S.isMaster===false) return; const L=accFillTodo(); if(!L.length) return; S.ui.accFilling=1; let ch=Promise.resolve(), n=0;
  L.forEach(a=>{ const d=UNIV_CONTACT[accOrgOf(a)]; ch=ch.then(()=>adminAcc('info',{id:a.id,biz:a.biz,name:a.name,pos:a.pos||'',phone:a.phone||d.phone,chat:a.chat||d.chat,asOps:false})).then(()=>{ n++; }).catch(()=>{}); });
  ch.then(()=>{ S.ui.accFilling=0; S.ui.accFilled=1; if(n) toast(`관리자 계정 ${n}개에 대학 기본 연락처(비어 있던 내선번호·오픈채팅)를 넣었습니다`); render(); }); }
/* 참여 대학 › 대학별 관리 (11.438): 대학 고르기 카드 / 한 대학 = 링크 · 관리자 계정 · 공개 메뉴 세 칸(왼쪽 제목 · 설명, 오른쪽 내용).
   공개 메뉴는 왼쪽 메뉴 묶음(NAV_GROUPS)과 같은 순서 · 「기본 · 공개 · 비공개」 세 칸. 없어진 메뉴(MENU_GONE: 접속 승인)는 빼고 운영현황을 따름 */
const UA_TAB_NOTE = {board:'접속 승인 포함', docs:'그 대학 학급 강사만'};
const uaTabs = () => NAV_GROUPS.map(([g,ks])=>[g,ks.filter(k=>!MENU_GONE.includes(k)).map(k=>[k,((ROUTES.admin.find(x=>x[0]===k)||[])[1]||k).replace(/<[^>]+>/g,'').replace(/^\d+/,'').trim()])]);
const uaTabKeys = () => uaTabs().flatMap(g=>g[1].map(x=>x[0]));
const uaLink = (label,sub,url,btns) => `<div class="ua-lk"><div class="ua-lk-h"><b>${label}</b>${sub?`<span>${sub}</span>`:''}</div><div class="ua-lk-r"><span class="ua-url" title="${esc(url||'')}">${url?esc(url):'<span class="muted">아직 링크가 없습니다</span>'}</span><span class="ua-btns">${btns}</span></div></div>`;
function univAdminPanel(){ const U=ORGS.filter(o=>o!=='미지정'&&o!==MY_ORG), on=activeOrgs(), c=orgTabsCfg();
  let o=S.ui.uaOrg; if(!U.includes(o)) o=U[0]; if(!o) return '<div class="panel muted small">참여 대학이 없습니다.</div>';
  if(!S.ui.accFilled&&!S.ui.accFilling&&accFillTodo().length) setTimeout(accFillDefaults,0);
  if(!S.univJoin&&!S.ui.ujLoading){ S.ui.ujLoading=1; univJoinCall('',false).then(m=>{ S.univJoin=m||{}; }).catch(()=>{ S.univJoin={}; }).finally(()=>{ S.ui.ujLoading=0; render(); }); }
  const T=uaTabs(), K=uaTabKeys(), ju=univJoinUrl(o), allLinks=U.every(x=>univJoinUrl(x)), web=!!S.adminLinkUrl;
  const acc=x=>(S.admins||[]).filter(a=>a.org===x), tabsOn=x=>K.filter(k=>orgTabOk(k,x)), rows=x=>S.rows.filter(r=>orgOfRow(r)===x&&r.status!=='cancel').length, lk=((S.univLinks||[]).find(y=>y.org===o)||{}).link||'';
  const dv=k=>(c.def||{})[k]!=null?!!c.def[k]:!!ORG_TAB_DEF[k], st=k=>{ const v=((c.orgs||{})[o]||{})[k]; return v==null?'':v?'on':'off'; };
  const card=x=>`<button type="button" class="ua-card ${x===o?'on':''}" data-act="uaorg" data-v="${esc(x)}" aria-pressed="${x===o}"><b>${esc(orgShort(x))}</b><span class="chip ${on.includes(x)?'ok':''}">${on.includes(x)?'매칭 참여':'매칭 미참여'}</span><span class="small muted">관리자 ${acc(x).length}명 · 공개 메뉴 ${tabsOn(x).length}개${rows(x)?` · 학급 ${rows(x)}`:''}</span></button>`;
  const seg=([k,l])=>{ const v=st(k), eff=orgTabOk(k,o), nm=`ot-${o}-${k}`; return `<div class="ua-t ${eff?'on':''}"><div class="ua-tn"><span class="ua-dot" aria-hidden="true"></span><b>${esc(l)}</b>${UA_TAB_NOTE[k]?`<small>${UA_TAB_NOTE[k]}</small>`:''}<span class="sr-only">지금 ${eff?'공개':'비공개'}</span></div>
    <div class="ua-seg" role="radiogroup" aria-label="${esc(l)} 공개 설정">${[['','기본'],['on','공개'],['off','비공개']].map(([val,t])=>`<label class="${v===val?'on':''}"><input type="radio" name="${esc(nm)}" value="${val}" data-oto="${esc(o)}" data-otk="${k}" ${v===val?'checked':''}>${t}${val===''?` <small>${dv(k)?'공개':'비공개'}</small>`:''}</label>`).join('')}</div></div>`; };
  return `<div class="stack">
   <div class="ua-top"><div class="ua-cards">${U.map(card).join('')}</div>${web?`<button type="button" class="btn sm" data-act="ujall">${allLinks?'':'없는 링크 만들고 '}모든 대학 접속 링크 복사 (공문용)</button>`:''}</div>
   <div class="panel ua-main">
    <div class="ua-hd"><h2 class="ua-h">${esc(o)}</h2><label class="ua-match ${on.includes(o)?'on':''}"><input type="checkbox" data-org="${esc(o)}" ${on.includes(o)?'checked':''}> 매칭 참여</label><span class="small muted">학교 확인 · 강사 모집 · 배치를 이 시스템에서 함께 진행 · 통계 · 운영 점검은 체크와 상관없이 씀</span></div>
    <section class="ua-sec" aria-labelledby="ua-s1"><div class="ua-l"><h3 id="ua-s1">링크</h3><p>대학 담당자에게 보냅니다. 링크가 바깥에 퍼졌으면 「새 링크」로 바꾸세요. 예전 링크는 더 열리지 않습니다.</p></div>
     <div class="ua-r">${uaLink('대학 관리자 접속','담당자가 처음 한 번 등록하고, 이후 같은 링크로 로그인',ju,ju?`<button type="button" class="btn sm" data-act="copytext" data-t="${esc(ju)}" aria-label="대학 관리자 접속 링크 복사">복사</button><button type="button" class="btn sm ghost" data-act="ujmake" data-o="${esc(o)}" data-regen="1">새 링크…</button>`:`<button type="button" class="btn sm pri" data-act="ujmake" data-o="${esc(o)}" ${web?'':'disabled title="웹앱 주소가 있어야 만들 수 있습니다(실제 화면에서)"'}>링크 만들기</button>`)}
      ${uaLink('희망 강사 선택','매칭 미참여 대학이 공동 운영 학급의 희망 강사만 고름',lk,`${lk?`<button type="button" class="btn sm" data-act="copytext" data-t="${esc(lk)}" aria-label="희망 강사 선택 링크 복사">복사</button>`:''}<button type="button" class="btn sm" data-act="univview" data-o="${esc(o)}">화면 보기</button>${lk?`<button type="button" class="btn sm ghost" data-act="univlink" data-o="${esc(o)}" data-regen="1">새 링크…</button>`:`<button type="button" class="btn sm" data-act="univlink" data-o="${esc(o)}">링크 만들기</button>`}`)}</div></section>
    <section class="ua-sec" aria-labelledby="ua-s2"><div class="ua-l"><h3 id="ua-s2">관리자 계정 <span class="muted">${acc(o).length}명</span></h3><p>「${esc(orgShort(o))}만」 보고 관리합니다. 보통은 위 접속 링크로 담당자가 직접 등록합니다.</p></div>
     <div class="ua-r">${uaAccPanel(o)}</div></section>
    <section class="ua-sec" aria-labelledby="ua-s3"><div class="ua-l"><h3 id="ua-s3">공개 메뉴 <span class="muted">${tabsOn(o).length}개</span></h3><p>이 대학 관리자 화면 왼쪽 메뉴에 보일 것. 「기본」은 맨 아래 「모든 대학 기본값」을 따릅니다. 비공개 메뉴의 자료는 서버가 보내지 않습니다.</p></div>
     <div class="ua-r ua-grp">${T.map(([g,ks])=>`<fieldset class="ua-g"><legend>${esc(g)}</legend>${ks.map(seg).join('')}</fieldset>`).join('')}</div></section>
   </div>
   <details class="panel"><summary><b>모든 대학 기본값 · 한눈에 보기</b> <span class="small muted">메뉴별 기본 공개 여부와 대학별 적용 결과</span></summary><div style="margin-top:10px">${orgTabsPanel()}</div></details>
  </div>`; }
/* 대학 관리자 계정 표: 이름(+ 표시 · 만든 날) · 사업 · 직위 · 내선번호 · 오픈채팅 · 관리(링크 복사 · 수정 · 비밀번호 · 삭제). 직접 추가 칸은 누를 때만 */
function uaAccPanel(fo){ const L=(S.admins||[]).filter(a=>a.org===fo), B=bizListC(), u=S.ui, add=u.uaAdd===fo;
  const chatA=c=>c?`<a href="${esc(c)}" target="_blank" rel="noopener">열기 ${ico('ext')}</a>`:'<span class="muted">-</span>';
  const act=a=>u.accPw===a.id?`<span class="ua-pw"><label class="sr-only" for="acc-pw2">${esc(a.name)} 새 비밀번호</label><input type="password" id="acc-pw2" name="acc-pw2" autocomplete="new-password" placeholder="새 비밀번호 8자 이상…"><button type="button" class="btn sm pri" data-act="accpwok" data-id="${a.id}">바꾸기</button><button type="button" class="btn sm" data-act="accpwinit" data-id="${a.id}" title="최초 비밀번호(${ADM_INIT_PW})로 되돌리고, 다음 로그인 때 새 비밀번호로 바꾸게 함">최초 비밀번호로 초기화…</button><button type="button" class="lnk" data-act="accpw" data-id="">취소</button></span>`
    :u.accDel===a.id?`<span class="ua-pw"><span class="small">${esc(a.name)} 계정을 지울까요?</span><button type="button" class="btn sm danger" data-act="accdelok" data-id="${a.id}">삭제</button><button type="button" class="lnk" data-act="accdel" data-id="">취소</button></span>`
    :`${(()=>{ const l=accLink(a); return l?`<button type="button" class="btn sm" data-act="copytext" data-t="${esc(l)}" aria-label="${esc(a.name)} 접속 링크 복사">링크 복사</button>`:'<button type="button" class="btn sm" disabled title="웹앱에서만 만들 수 있습니다">링크 복사</button>'; })()}<button type="button" class="lnk" data-act="accinfo" data-id="${a.id}">수정</button><button type="button" class="lnk" data-act="accpw" data-id="${a.id}">비밀번호</button><button type="button" class="lnk dz" data-act="accdel" data-id="${a.id}">삭제…</button>`;
  const row=a=>u.accInfo===a.id?`<tr><th scope="row"><b>${esc(a.name)}</b></th><td>${esc(bizOf(a.biz).name)}</td><td><label class="sr-only" for="acc-epos">직위</label><input id="acc-epos" name="acc-epos" autocomplete="off" value="${esc(a.pos||'')}" placeholder="예: 팀장…" style="width:100px"><label class="sr-only" for="acc-ephone">내선번호</label><input id="acc-ephone" name="acc-ephone" autocomplete="off" inputmode="tel" value="${esc(a.phone||'')}" placeholder="041-000-0000…" style="width:130px;margin-top:4px"></td><td><label class="sr-only" for="acc-echat">오픈채팅 링크</label><input id="acc-echat" name="acc-echat" autocomplete="off" inputmode="url" value="${esc(a.chat||'')}" placeholder="open.kakao.com/o/…" style="width:100%"></td><td class="ua-act"><input type="checkbox" id="acc-eops" hidden><button type="button" class="btn sm pri" data-act="accinfook" data-id="${a.id}">저장</button><button type="button" class="lnk" data-act="accinfo" data-id="">취소</button></td></tr>`
    :`<tr><th scope="row"><b>${esc(a.name)}</b>${a.mustPw?' <span class="chip sm warn" title="처음 로그인하면 새 비밀번호로 바꾸게 됨">최초 비밀번호</span>':''}${a.via==='link'?' <span class="chip sm">링크로 등록</span>':''}${a.at?`<div class="small muted">${esc(a.at)} 만듦</div>`:''}</th><td>${esc(bizOf(a.biz).name)}</td><td>${esc(a.pos||'-')}<div class="small muted mono nowrap">${esc(a.phone||'')}</div></td><td>${chatA(a.chat)}</td><td class="ua-act">${act(a)}</td></tr>`;
  return `<div class="tw"><table class="ua-acc noenh"><thead><tr><th scope="col">이름</th><th scope="col">사업</th><th scope="col">직위 · 내선번호</th><th scope="col">오픈채팅</th><th scope="col"><span class="sr-only">관리</span></th></tr></thead><tbody>
    ${L.length?L.map(row).join(''):`<tr><td colspan="5" class="muted small">아직 관리자 계정이 없습니다. 위 접속 링크를 보내면 담당자가 직접 등록합니다.</td></tr>`}</tbody></table></div>
   ${add?`<div class="ua-add" id="ua-add"><div class="ua-add-h"><b>관리자 직접 추가</b><span class="small muted">${esc(orgShort(fo))} 담당자 정보 · * 는 꼭 넣어야 합니다</span></div>
    <div class="acc-new"><label class="f small"><span>사업 *</span><select id="acc-biz" name="acc-biz">${B.map(b=>`<option value="${esc(b.k)}">${esc(b.center||'')} · ${esc(b.name)}</option>`).join('')}</select></label><select id="acc-org" hidden><option value="${esc(fo)}" selected>${esc(fo)}</option></select>
     <label class="f small"><span>이름 * <span class="muted">로그인할 때 고르는 이름</span></span><input id="acc-name" placeholder="예: 홍길동…" autocomplete="off" name="ua-new-name"></label>
     <label class="f small"><span>비밀번호 <span class="muted">비우면 ${ADM_INIT_PW}</span></span><input id="acc-pw" type="password" placeholder="첫 로그인 때 본인이 바꿈…" autocomplete="new-password" name="ua-new-pw"></label>
     <label class="f small"><span>직위</span><input id="acc-pos" name="ua-new-pos" placeholder="예: 연구원…" autocomplete="off"></label>
     <label class="f small"><span>내선번호</span><input id="acc-phone" name="ua-new-phone" placeholder="예: 041-623-0000…" inputmode="tel" autocomplete="off"></label>
     <label class="f small" style="grid-column:span 2"><span>오픈채팅 링크 <span class="muted">강사 · 학교 문의용</span></span><input id="acc-chat" name="ua-new-chat" placeholder="open.kakao.com/o/…" inputmode="url" autocomplete="off" value="${esc((UNIV_CONTACT[fo]||{}).chat||'')}"></label></div>
    <div class="row" style="gap:6px;align-items:center"><input type="checkbox" id="acc-ops" hidden><button type="button" class="btn sm pri" data-act="accadd">계정 생성</button><button type="button" class="btn sm" data-act="uaaddx">닫기</button><span class="small muted">만든 뒤 「링크 복사」로 링크를 보내고, 비밀번호는 따로 알려 주세요.</span></div></div>`
    :`<div><button type="button" class="btn sm" data-act="uaadd" data-v="${esc(fo)}" aria-expanded="false">+ 관리자 직접 추가</button></div>`}`; }
function orgTabsPanel(){ const c=orgTabsCfg(), U=ORGS.filter(o=>o!=='미지정'&&o!=='호서대학교'), T=uaTabs().flatMap(g=>g[1]);
  const st=(k,o)=>{ const v=((c.orgs||{})[o]||{})[k]; return v==null?'':v?'on':'off'; };
  const dv=k=>(c.def||{})[k]!=null?!!c.def[k]:!!ORG_TAB_DEF[k];
  return `<div class="panel stack noenh" style="gap:8px"><div class="row" style="gap:6px;align-items:center"><h3>타대학 공개 메뉴</h3>${qt(['타대학 관리자 화면 왼쪽 메뉴에 보일 것','「모든 대학」이 기본값, 대학별로 따로 정하면 그 값이 우선','비공개 탭의 자료는 서버가 그 대학에 보내지 않음(서버 2026.11.24-4 이상)','「관리자 화면 미리보기」로 확인'])}</div>
   <div class="tw"><table class="va-m"><thead><tr><th>탭</th><th class="nowrap">모든 대학</th>${U.map(o=>`<th class="nowrap">${esc(orgShort(o))}</th>`).join('')}</tr></thead><tbody>
   ${T.map(([k,l])=>`<tr><td class="nowrap">${esc(l)}</td><td><label class="row small" style="gap:4px"><input type="checkbox" data-otd="${k}" ${dv(k)?'checked':''}> 공개</label></td>${U.map(o=>{ const v=st(k,o), eff=orgTabOk(k,o); return `<td><select data-oto="${esc(o)}" data-otk="${k}" class="${eff?'ot-on':'ot-off'}"><option value="" ${v===''?'selected':''}>기본 (${dv(k)?'공개':'비공개'})</option><option value="on" ${v==='on'?'selected':''}>공개</option><option value="off" ${v==='off'?'selected':''}>비공개</option></select></td>`; }).join('')}</tr>`).join('')}
   </tbody></table></div>
   <div class="small muted">운영현황: 그 안의 접속 승인도 함께 따릅니다. 강사서류: 대학 계정은 그 대학 학급에 배치된 강사를 기본으로 보고, 검토 · 학교 발송 기록에 대학 이름이 남습니다.</div></div>`; }
/* 보려는 기준정보 탭: 고른 탭 → 지난번 탭(이 브라우저) → 첫 탭 */
const setTabWant = () => S.ui.setTab||(()=>{ try{ return localStorage.getItem('anchorSetTab')||''; }catch(e){ return ''; } })()||SET_GROUPS[0][1][0];
/* 무거운 칸(인력 명단 · 링크)은 그 탭을 볼 때만 만듦. 안 볼 때는 「칸이 있다」는 표시만 남겨 메뉴에는 그대로 나옴 */
const SET_LATER = '<i hidden>이 탭을 열 때 만듦</i>';
function setupTabs(html){ const parts=html.split(/<!--§(\w+)-->/), head=parts[0], sec={}, order=[]; let tail='';
  for(let i=1;i<parts.length;i+=2){ const k=parts[i], v=parts[i+1]||''; if(k==='end'){ tail=v; continue; } sec[k]=v; order.push(k); }
  const has=k=>k==='all'||(sec[k]&&sec[k].replace(/<!--[\s\S]*?-->/g,'').trim());
  let cur=setTabWant(); if(!has(cur)) cur=SET_GROUPS.flatMap(g=>g[1]).find(k=>has(k))||'cycle';
  if(flowFix()) delete sec.form;   /* 확정 목록부터: 학교·기관 입력 항목 숨김 (11.549) */
  const lab=Object.fromEntries(SET_TABS); if(flowFix()) lab.prog='프로그램'; locNote(cur,lab[cur]);
  /* 메뉴로 나누며 칸 제목 앞 번호는 뺌 */
  Object.keys(sec).forEach(k=>{ sec[k]=sec[k].replace(/<span class="stepno">\d+<\/span>/g,''); });
  const grouped=new Set(SET_GROUPS.flatMap(g=>g[1]));
  const extra=SET_TABS.map(([k])=>k).filter(k=>k!=='all'&&!grouped.has(k)&&has(k));
  const TD=setTodo();
  const bd=k=>{ const t=TD[k]; return t&&has(k)?`<span class="sbd ${t.r?'r':'y'}" title="${esc(t.tip)}">${t.r?'빈 칸':t.n+'건'}<span class="sr-only"> · ${esc(t.tip)}</span></span>`:''; };
  const G=SET_GROUPS.map(([g,ks])=>[g,ks.filter(has).map(k=>[k,lab[k]||k])]).filter(g=>g[1].length).concat(extra.length?[['기타',extra.map(k=>[k,lab[k]||k])]]:[]);
  const N=cur==='all'?{grp:'',nav:''}:subNav(G,cur,'settab','기준정보 메뉴',bd);
  const body=cur==='all'?SET_TABS.map(([k])=>k).filter(k=>sec[k]).concat(order.filter(k=>!SET_TABS.some(([x])=>x===k))).map(k=>sec[k]).join(''):sec[cur];
  return `${head.replace('<!--setgrp-->',N.grp)}${N.nav}${setPrepBar(has)}${body}${tail}`; }
/* ===== 기준정보 할 일 · 새 시기 준비 (3단계 ③, 11.384) =====
   할 일 배지는 실제로 손댈 것이 있을 때만(없으면 아무것도 안 붙임). r = 꼭 넣어야 하는 칸이 빔(빈 칸), 그 밖 = 확인할 것 n건.
   색만으로 뜻을 전하지 않게 배지 글자(「n건」 · 「빈 칸」)와 설명(title · 화면 낭독용 글)을 함께 둠 */
function setTodo(){ const T={}, sc=season()||{}, me=S.adminOrg||MY_ORG;
  { const a=!kakaoSet(false,sc), b=!noScope()&&!kakaoSet(true,sc); if(a||b) T.cycle={n:(a?1:0)+(b?1:0),tip:`${sc.name||'이 시기'} ${a&&b?'학교 · 학교밖(기관)':a?'학교':'학교밖(기관)'} 단체 카톡방 주소가 비어 있습니다 (운영하지 않으면 「미개설」)`}; }
  const pl=new Set((S.plans||[]).map(x=>x.prog)), noPlan=(S.programs||[]).filter(p=>(p.org||MY_ORG)===me&&!pl.has(p.key)).length; if(noPlan) T.plan={n:noPlan,tip:`계획안이 없는 프로그램 ${noPlan}개`};
  if(!S.adminOrg){ const w=(S.trx||[]).filter(o=>o.status==='wait').length; if(w) T.eval={n:w,tip:`외부 연수 이수증 확인 대기 ${w}건`};
    const m=(S.admins||[]).filter(a=>a.mustPw).length; if(m) T.acc={n:m,tip:`최초 비밀번호를 아직 안 바꾼 관리자 ${m}명`};
    if(!(S.ops||{}).name||!(S.ops||{}).phone) T.ops={r:1,tip:'운영 담당자 이름 · 연락처가 비어 있습니다 (문자 · 학교 화면 문의처에 씀)'};
    if(!S.webAppUrl) T.links={r:1,tip:'웹앱 주소가 비어 있어 학교 · 강사 신청 링크를 만들 수 없습니다'}; }
  return T; }
/* 차수 · 카톡방 표(11.416): 현재 · 다음 차수만 펼치고 지난 차수는 접음. 칸마다 주소 + 「미개설」 단추 */
function kkCell(x,i,out){ const off=kakaoNone(out,x), nm=`${x.name} ${out?'학교밖':'학교'} 카톡방`;
  return `<div class="kg ${off?'off':''}"><input ${out?`data-season-out="${i}"`:`data-season="${i}"`} value="${off?'':esc((out?x.linkOut:x.link)||'')}" placeholder="${off?'카톡방 운영 안 함':'예: invite.kakao.com/tc/…'}" ${off?'disabled':''} aria-label="${esc(nm)} 주소" autocomplete="off" spellcheck="false"><button type="button" data-act="kkoff" data-i="${i}" ${out?'data-o="1"':''} aria-pressed="${off}" aria-label="${esc(nm)} 미개설">미개설</button></div>`; }
function kkTable(){ const L=S.seasons.map((x,i)=>[x,i]), ci=Math.max(0,S.seasons.findIndex(x=>x.k===S.season)), sk=(season()||{}).k;
  const live=L.filter(([x,i])=>i>=ci||x.k===sk).reverse(), past=L.filter(([x,i])=>!(i>=ci||x.k===sk)).reverse(), out=!noScope();
  const row=([x,i])=>`<tr><td class="nowrap kk-n">${esc(x.name)}${S.season===x.k?' <span class="chip">현재</span>':''}</td><td data-l="학교 단체 카톡방">${kkCell(x,i,false)}</td>${out?`<td data-l="학교밖(기관) 단체 카톡방">${kkCell(x,i,true)}</td>`:''}</tr>`;
  const tbl=R=>`<div class="tw noenh"><table class="va-m kk-t"><thead><tr><th>차수</th><th>학교 단체 카톡방</th>${out?'<th>학교밖(기관) 단체 카톡방</th>':''}</tr></thead><tbody>${R.map(row).join('')}</tbody></table></div>`;
  return `${tbl(live)}${past.length?`<details class="kk-past" data-uiopen="kkPastOpen" ${S.ui.kkPastOpen?'open':''}><summary>지난 차수 ${past.length}개 보기</summary>${tbl(past)}</details>`:''}`; }
/* 새 시기 준비 띠: 공개 전 시기를 볼 때만. 안 한 것을 누르면 그 칸으로 */
function setPrepBar(has){ const sc=season()||{}; if(!sc.k||sc.k===S.season||S.adminOrg) return '';
  const L=[['hol','공휴일',(S.holidays||[]).length>0],['ops','운영 담당자',!!((S.ops||{}).name&&(S.ops||{}).phone)],['prog','프로그램',(S.programs||[]).length>0],['cycle','학교 카톡방',kakaoSet(false,sc)]].concat(noScope()?[]:[['cycle','학교밖 카톡방',kakaoSet(true,sc)]]).concat([['links','신청 주소(웹앱)',!!S.webAppUrl]]).filter(x=>has(x[0]));
  const ok=L.filter(x=>x[2]).length;
  return `<div class="sprep" role="status"><b>${esc(sc.name||'')} 준비 중 · ${ok} / ${L.length}</b><div class="sprep-l">${L.map(([k,l,d])=>d?`<span class="sp-ok">${esc(l)} ${ico('check')}<span class="sr-only">완료</span></span>`:`<button type="button" class="sp-no" data-act="settab" data-v="${k}">${esc(l)} 넣기 <span aria-hidden="true">→</span></button>`).join('')}</div><span class="sprep-t">이 시기를 공개하면 사라집니다</span></div>`; }
/* 총괄관리자: 사업별 관리자 계정 */
/* 관리자별 접속 링크: 운영자 링크 + 센터(b) + 이름(n) → 로그인 화면에서 미리 골라짐 (비밀번호는 따로 알려 줌) */
const accLink = a => S.adminLinkUrl?`${S.adminLinkUrl}&b=${encodeURIComponent(a.biz)}&n=${encodeURIComponent(a.name)}`:'';
const accLinkBtn = a => { const L=accLink(a); return L?`<button class="btn sm pri" data-act="copytext" data-t="${esc(L)}" title="${esc(L)}">접속 링크 복사</button>`:'<button class="btn sm" disabled title="웹앱에서만 만들 수 있습니다">접속 링크 복사</button>'; };
function accountsPanel(fo){ const L=(S.admins||[]).filter(a=>fo?a.org===fo:!a.org), B=bizListC(), u=S.ui, nOrg=(S.admins||[]).filter(a=>a.org).length;
  const chatA=c=>c?`<a href="${esc(c)}" target="_blank" rel="noopener">오픈채팅 ${ico('ext')}</a>`:'<span class="muted">-</span>';
  const row=a=>u.accInfo===a.id?`<tr><td>${esc(bizOf(a.biz).name)}</td><td><b>${esc(a.name)}</b></td><td><input id="acc-epos" value="${esc(a.pos||'')}" placeholder="예: 팀장" style="width:90px"></td><td><input id="acc-ephone" value="${esc(a.phone||'')}" placeholder="041-000-0000" style="width:130px"></td><td><input id="acc-echat" value="${esc(a.chat||'')}" placeholder="open.kakao.com/o/..." style="width:100%"></td><td colspan="2" class="nowrap"><label class="small"><input type="checkbox" id="acc-eops"> 이 사업 운영 담당자 연락처로도</label> <button class="btn sm pri" data-act="accinfook" data-id="${a.id}">저장</button> <button class="btn sm" data-act="accinfo" data-id="">취소</button></td></tr>`
   :`<tr><td>${esc(bizOf(a.biz).name)} <span class="muted small">${esc(bizOf(a.biz).center||'')}</span>${a.org?` ${uTag(a.org,orgShort(a.org)+'만')}`:''}</td><td><b>${esc(a.name)}</b>${a.mustPw?' <span class="chip sm warn" title="최초 비밀번호 상태 · 처음 로그인하면 새 비밀번호로 바꾸게 됨">최초 비밀번호</span>':''}${S.ops&&S.ops.accId===a.id&&a.biz===curBiz()?' <span class="chip sm ok" title="기준정보 › 운영 담당자 연락처로 쓰는 계정">운영 담당자</span>':''}${a.via==='link'?' <span class="chip">링크로 등록</span>':''}${a.face?' <span class="chip sm ok" title="강사 · 기관 화면의 호서대학교 문의처에 이름 · 직위 · 내선번호가 보입니다">대표 담당자</span>':''}${a.email?`<div class="small muted">${esc(a.email)}</div>`:''}${a.biz==='anchor'&&!a.org?(u.accFace===a.id?`<div class="row small" style="gap:6px;margin-top:4px">${a.face?'대표 담당자에서 뺄까요?':'강사 · 기관 화면 호서대학교 문의처에 보이게 할까요?'} <button class="btn sm pri" data-act="accfaceok" data-id="${a.id}" data-on="${a.face?0:1}">${a.face?'빼기':'지정'}</button><button class="btn sm" data-act="accface" data-id="">취소</button></div>`:`<div style="margin-top:4px"><button class="lnk small" data-act="accface" data-id="${a.id}">${a.face?'대표 담당자 해제':'대표 담당자로 지정'}</button></div>`):''}</td><td class="small">${esc(a.pos||'-')}</td><td class="mono small">${esc(a.phone||'-')}</td><td class="small">${chatA(a.chat)}</td><td class="small muted">${esc(a.at||'')}</td><td class="nowrap">${u.accPw===a.id?`<input type="password" id="acc-pw2" placeholder="새 비밀번호 8자 이상" style="width:160px"> <button class="btn sm pri" data-act="accpwok" data-id="${a.id}">바꾸기</button> <button class="btn sm" data-act="accpwinit" data-id="${a.id}" title="최초 비밀번호(${ADM_INIT_PW})로 되돌리고, 다음 로그인 때 새 비밀번호로 바꾸게 함">최초 비밀번호로 초기화</button> <button class="btn sm" data-act="accpw" data-id="">취소</button>`:`${accLinkBtn(a)} <button class="btn sm" data-act="accinfo" data-id="${a.id}">정보 수정</button> <button class="btn sm" data-act="accpw" data-id="${a.id}">비밀번호</button> ${u.accDel===a.id?`<button class="btn sm danger" data-act="accdelok" data-id="${a.id}">삭제 확인</button>`:`<button class="btn sm" data-act="accdel" data-id="${a.id}">삭제</button>`}`}</td></tr>`;
  if(fo) return `<div class="stack" style="gap:8px"><div class="tw"><table><thead><tr><th>사업 · 센터</th><th>관리자 이름</th><th>직위</th><th>내선번호</th><th>오픈채팅</th><th>만든 날</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>
    ${L.length?L.map(row).join(''):`<tr><td colspan="7" class="muted small">${esc(orgShort(fo))} 관리자 계정이 아직 없습니다.</td></tr>`}</tbody></table></div>
   <div class="stack" style="gap:6px;border-top:1px dashed var(--line);padding-top:10px"><b class="small">새 관리자 추가 <span class="muted" style="font-weight:400">— ${esc(orgShort(fo))} 담당자 정보를 넣으세요. * 는 꼭 넣어야 합니다</span></b>
    <div class="acc-new"><label class="f small"><span>사업 *</span><select id="acc-biz">${B.map(b=>`<option value="${esc(b.k)}">${esc(b.center||'')} · ${esc(b.name)}</option>`).join('')}</select></label><select id="acc-org" hidden><option value="${esc(fo)}" selected>${esc(fo)}</option></select>
     <label class="f small"><span>이름 * <span class="muted">로그인할 때 고르는 이름</span></span><input id="acc-name" placeholder="예: 홍길동" autocomplete="off" name="ua-new-name"></label>
     <label class="f small"><span>비밀번호 <span class="muted">비우면 ${ADM_INIT_PW} · 처음 로그인 때 본인이 바꿈</span></span><input id="acc-pw" type="password" autocomplete="new-password" placeholder="비우면 최초 비밀번호 ${ADM_INIT_PW}" autocomplete="new-password" name="ua-new-pw"></label>
     <label class="f small"><span>직위</span><input id="acc-pos" placeholder="예: 연구원" autocomplete="off"></label>
     <label class="f small"><span>내선번호</span><input id="acc-phone" placeholder="예: 041-623-0000" inputmode="tel" autocomplete="off" value=""></label>
     <label class="f small" style="grid-column:span 2"><span>오픈채팅 링크 <span class="muted">강사·학교 문의용</span></span><input id="acc-chat" placeholder="open.kakao.com/o/…" inputmode="url" autocomplete="off" value="${esc((UNIV_CONTACT[fo]||{}).chat||'')}"></label></div>
    <div class="row"><input type="checkbox" id="acc-ops" hidden><button class="btn sm pri" data-act="accadd">계정 생성</button><span class="small muted">만든 뒤 「접속 링크 복사」로 링크를 보내고, 비밀번호는 따로 알려 주세요.</span></div></div></div>`;
  return `<div class="panel stack"><div class="row" style="gap:6px;align-items:center"><h3>관리자 계정</h3>${nOrg?`<span class="small muted">대학 관리자 ${nOrg}명은 「참여 대학 › 대학별 관리」에서 관리</span>`:''}${qt(['사업(센터)별 관리자는 자기 사업만 관리','로그인: 운영자 링크 → 접속 구분에서 센터 선택 → 이름 → 비밀번호','총괄관리자(지금 계정)는 모든 사업을 바꿔 가며 관리','비밀번호는 서버에만 보관, 화면에 보이지 않음','「운영 담당자 연락처로도」: 그 사업 강사·학교 화면의 문의처(이름·내선번호·오픈채팅)로 넣음','관리자마다 내선번호를 넣어 두면 그 관리자가 보내는 문자 · 메일의 「문의.」 줄에 그 사람 이름 · 직위 · 내선번호가 들어감'])}</div>
   ${S.adminLinkUrl?`<div class="row small" style="gap:8px;flex-wrap:wrap"><span class="muted">총괄관리자 접속 링크</span><button class="btn sm" data-act="copytext" data-t="${esc(S.adminLinkUrl)}">복사</button><span class="muted">· 관리자별 「접속 링크 복사」는 그 센터·이름이 미리 골라진 링크입니다. 비밀번호는 따로 알려 주세요.</span></div>`:''}
   <div class="tw"><table><thead><tr><th>사업 · 센터</th><th>관리자 이름</th><th>직위</th><th>내선번호</th><th>오픈채팅</th><th>만든 날</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>
    ${L.length?L.map(row).join(''):'<tr><td colspan="7" class="muted small">아직 계정이 없습니다.</td></tr>'}
   </tbody></table></div>
   <div class="stack" style="gap:6px;border-top:1px dashed var(--line);padding-top:10px"><b class="small">새 관리자</b>
    <div class="row" style="gap:6px;flex-wrap:wrap"><select id="acc-biz" aria-label="사업">${B.map(b=>`<option value="${esc(b.k)}">${esc(b.center||'')} · ${esc(b.name)}</option>`).join('')}</select><select id="acc-org" hidden><option value="" selected></option></select><input id="acc-name" placeholder="관리자 이름" style="width:130px" autocomplete="off" name="acc-new-name"><input id="acc-pw" type="password" placeholder="비우면 최초 ${ADM_INIT_PW}" style="width:170px" title="비워 두면 최초 비밀번호 ${ADM_INIT_PW}로 만들고, 처음 로그인 때 본인이 새 비밀번호로 바꿈" autocomplete="new-password" name="acc-new-pw"></div>
    <div class="row" style="gap:6px;flex-wrap:wrap"><input id="acc-pos" placeholder="직위 (예: 팀장)" style="width:130px"><input id="acc-phone" placeholder="내선번호 (예: 041-540-0000)" style="width:200px" inputmode="tel"><input id="acc-chat" placeholder="오픈채팅 링크 (open.kakao.com/o/...)" style="flex:1 1 260px" inputmode="url"></div>
    <div class="row" style="gap:10px;flex-wrap:wrap"><label class="small"><input type="checkbox" id="acc-ops" checked> 이 사업 운영 담당자 연락처로도 쓰기 <span class="muted">(대학 관리자는 제외)</span></label><button class="btn sm pri" data-act="accadd">계정 생성</button></div></div></div>`; }
/* 지금 보고 있는 사업이면 운영 담당자 칸도 바로 바꿈(서버는 adminAccounts에서 저장) */
function accOpsLocal(d){ if(d.biz!==curBiz()) return; if(S.ops.accId&&S.ops.accId===d.id) d={...d,asOps:true}; if(!d.asOps){ if(S.ops.name&&S.ops.name===d.name&&(S.ops.pos||'')!==(d.pos||'')){ S.ops={...S.ops,pos:d.pos||''}; if(typeof SAVED==='object'&&SAVED&&SAVED.set) SAVED.set.ops=JSON.stringify(S.ops); render(); } return; } S.ops={...S.ops,name:d.name,pos:d.pos||'',title:bizOf(d.biz).center||S.ops.title,phone:d.phone||'',chat:d.chat||''}; if(typeof SAVED==='object'&&SAVED&&SAVED.set) SAVED.set.ops=JSON.stringify(S.ops); render(); }
function viewSetup(){ return setupTabs(viewSetupAll(setTabWant())); }
/* only: 보려는 탭. 비우거나 'all'이면 모든 칸을 만듦 */
function viewSetupAll(only){
  const ed=S.programs.find(p=>p.key===S.ui.condEdit), want=k=>!only||only==='all'||only===k;
  return `<div class="stack">${pageHead('','기준정보',qt(['「프로그램 · 운영 조건」 설정대로 교육청 목록이 대학별로 나뉨','그래서 목록을 업로드 전에 맞춰 두기','다 마치면 「운영현황」에서 목록 업로드']),'<!--setgrp-->')}
  <!--§cycle-->
  <div class="panel stack"><div class="row" style="gap:6px;align-items:center"><h3><span class="stepno">1</span>차수 · 카톡방</h3>${qt(['차수별 학교 · 학교밖(기관) 담당자 단체 카톡방','학교 화면과 확인 요청 문구에 입장 안내로 나감','학교밖 기관 화면에는 학교밖 카톡방이 나감(비어 있으면 안내 없음)','공지 전용: 카톡방 설정에서 방장만 메시지 보내기'])}</div>
   <div class="row" style="align-items:flex-end"><label class="f"><span class="flab">학교·강사 공개 시기 ${qt(['학교 접속 신청 화면과 강사 신청 화면에 보이는 시기','운영 화면 위 「시기」에서 다른 시기도 관리 가능'])}</span><select id="curSeason" style="min-width:180px">${S.seasons.map(x=>`<option value="${x.k}" ${S.season===x.k?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
    <label class="f" style="flex:1 1 260px">담당자 개인정보 보유기간 (동의 문구에 표시)<input id="retention" value="${esc(S.retention)}"></label></div>
   ${kkTable()}
   <div class="small muted">보유기간은 대학 개인정보보호 담당 부서와 정한 기준으로 바꿔 주세요.</div></div>
  <!--§univ-->
  ${!S.adminOrg&&S.isMaster!==false?univAdminPanel():''}
  <!--§acc-->
  ${S.isMaster!==false?accountsPanel():''}
  <!--§ext-->
  ${extPanel()}
  <!--§prog-->
  <div class="panel"><h3><span class="stepno">3</span>${flowFix()?'프로그램':'프로그램 · 운영 조건'}</h3>${qt(['공급 대학 · 공급 학급수 · 운영 조건','「1권역 늘봄학교 프로그램 카드(2026-동계)」 기준','필수 조건을 학급마다 충족해야 강사 모집·배정이 열림'])}
   <div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap"><label class="btn pri sm" for="pcfile">프로그램 카드 업로드 (엑셀 · 한글)</label><input id="pcfile" type="file" accept=".xlsx,.xls,.csv,.hwp,.hwpx" hidden><button class="btn sm" data-act="pctpl">프로그램 카드 양식 다운로드</button><button class="btn sm" data-act="pcexport">지금 프로그램 목록 다운로드</button>${qt(['이 사업 · 이 시기의 프로그램 기준정보를 엑셀로 한 번에 셋팅','「1권역 늘봄학교 프로그램 카드」 한글 파일(hwp · hwpx)도 그대로 올릴 수 있음 (요청사항 → 운영 조건)','열: 프로그램명 · 분야 · 운영기관 · 공급 학급수 · 대상 학년 · 주요 활동 · 교구재 · 수업 공간 · 신규 · 필수 조건 · 선택 조건','주요 활동·조건은 한 칸에 줄바꿈(또는 ;)으로 여러 개','같은 이름 프로그램은 내용을 바꾸고, 없던 프로그램은 새로 추가','「지금 프로그램 목록 다운로드」로 받은 파일을 고쳐 다시 올려도 됨'],'r')}</div>
   ${S.ui.pcPend?pcPendHtml():''}
   <div class="tw"><table><thead><tr><th>프로그램</th><th>분야</th><th>담당 대학 ${qt(['프로그램을 개발한 담당 대학','실제 운영 대학은 학급마다 목록 파일 「운영기관」을 따름','목록 파일에 운영기관이 없으면 이 대학으로 봄'])}</th><th>운영 / 공급 학급</th>${flowFix()?'':'<th>운영 조건</th>'}<th>계획안</th></tr></thead><tbody>
   ${S.programs.map((p,i)=>{const n=S.rows.filter(r=>r.prog===p.key&&r.status!=='cancel').length, orig=S.rows.filter(r=>r.origProg===p.key).length, over=p.cap&&n>p.cap;const pc=progCard(p); return `<tr><td>${esc(p.name)}${newTag(p)}${p.renamedFrom?`<div class="small lv-warn">이전 이름: ${esc(p.renamedFrom)}</div>`:''}${p.aliases.length?`<div class="muted small">같은 이름: ${p.aliases.map(esc).join(', ')}</div>`:''}<div class="small ${pc&&(pc.acts||[]).length?'muted':'lv-warn'}" style="margin-top:4px">강사용 소개: ${pc&&(pc.acts||[]).length?`활동 ${pc.acts.length}개${pc.kit?' · 교구재':''}${p.card&&(p.card.acts||[]).length?' (수정함)':''}`:'없음'}</div><button class="btn sm" style="margin-top:4px" data-act="pcedit" data-k="${p.key}">${S.ui.pcEdit===p.key?'닫기':'소개 편집'}</button></td>
    <td><input id="pf-${i}" data-p="${i}" data-pf="field" value="${esc(p.field)}" style="width:110px" aria-label="분야"></td>
    <td class="nowrap">${uDot(p.org)}<select id="po-${i}" data-p="${i}" data-pf="org" aria-label="담당 대학">${ORGS.map(o=>`<option ${p.org===o?'selected':''}>${o}</option>`).join('')}</select></td>
    <td class="nowrap"><span class="mono ${over?'lv-crit':''}">${n} / </span><input id="pc-${i}" data-p="${i}" data-pf="cap" type="number" min="0" value="${esc(p.cap??'')}" style="width:58px" aria-label="공급 학급수"><div class="small muted">${curBiz()!=='anchor'?'늘봄허브 신청':'교육청 신청'} ${orig}</div>${over?`<div class="small lv-crit">${n-p.cap}학급 초과</div>`:''}</td>
    ${flowFix()?'':`<td><div class="small">${p.conds.map(c=>`· ${esc(c.text)} <span class="muted">(${COND_KINDS[c.kind]}${c.required?'':', 선택'}${c.verify?', 재확인':''})</span>`).join('<br>')||'<span class="muted">없음</span>'}</div><button class="btn sm" style="margin-top:4px" data-act="condedit" data-k="${p.key}">${S.ui.condEdit===p.key?'닫기':'조건 편집'}</button></td>`}<td style="min-width:180px">${planCellNew(p)}</td></tr>`}).join('')}</tbody></table></div>
   ${(()=>{ const q=S.ui.pcEdit&&prog(S.ui.pcEdit); if(!q) return ''; const c=progCard(q)||{acts:[],kit:'',place:''};
     return `<div class="panel stack" style="margin-top:12px"><h3>${esc(q.name)} · 강사용 프로그램 소개</h3>
      <label class="f">주요 활동 (한 줄에 하나, 3개 정도)<textarea id="pc-acts" rows="4">${esc((c.acts||[]).join('\n'))}</textarea></label>
      <label class="f">교구재<input id="pc-kit" value="${esc(c.kit||'')}" placeholder="예: 레고 브릭, 학생 태블릿(학교 제공)"></label>
      <label class="f">수업 공간<input id="pc-place" value="${esc(c.place||'')}" placeholder="예: 책상 있는 교실"></label>
      <label class="row small" style="gap:6px"><input type="checkbox" id="pc-new" ${c.isNew?'checked':''}> 신규 프로그램 (강사 화면에 「신규」 표시)</label>
      <div class="row"><button class="btn pri sm" data-act="pcsave">저장</button>${p_cardHas(q)?'<button class="btn sm" data-act="pcreset">프로그램 카드 기본값으로</button>':''}<button class="btn sm" data-act="pcedit" data-k="${q.key}">닫기</button></div></div>`; })()}
   ${ed&&!flowFix()?`<div class="panel" style="margin-top:12px"><h3>${esc(ed.name)} 운영 조건</h3>
     <dl class="kv small" style="margin:6px 0 4px"><dt>예/아니오</dt><dd>학교가 '예'를 골라야 충족</dd><dt>수량</dt><dd>학생 1명당 수(또는 고정 수량) 이상이어야 충족</dd><dt>안내 확인</dt><dd>학교가 읽고 '확인했습니다'를 체크</dd><dt>운영 규칙</dt><dd>학교가 지킬 수 있다고 답하고, 일정도 하루 연속 차시 기준을 넘어야 충족 (1차시 40분)</dd><dt>필수</dt><dd>끄면 미충족이어도 운영 가능 (안내만 표시)</dd><dt>재확인</dt><dd>학교 체크 뒤 운영기관이 한 번 더 확인해야 배정 가능</dd></dl>
     ${ed.conds.map(c=>`<div class="condedit"><span class="stack" style="gap:4px"><input id="ce-t-${c.id}" data-ce="${c.id}" data-cf="text" value="${esc(c.text)}" aria-label="조건 문구"><input id="ce-n-${c.id}" data-ce="${c.id}" data-cf="note" value="${esc(c.note||'')}" placeholder="세부 설명·예시 (선택)" class="small" aria-label="세부 설명"></span>
       <select id="ce-k-${c.id}" data-ce="${c.id}" data-cf="kind" aria-label="방식">${Object.entries(COND_KINDS).map(([k,v])=>`<option value="${k}" ${c.kind===k?'selected':''}>${v}</option>`).join('')}</select>
       ${c.kind==='qty'?`<span class="row" style="gap:4px"><input id="ce-p-${c.id}" data-ce="${c.id}" data-cf="per" value="${esc(c.per)}" placeholder="1인당" style="width:60px" aria-label="학생 1인당 수량"><input id="ce-m-${c.id}" data-ce="${c.id}" data-cf="min" value="${esc(c.min)}" placeholder="고정" style="width:60px" aria-label="고정 수량"></span>`
        :c.kind==='rule'?`<label class="row small" style="gap:4px">하루 최소<input id="ce-r-${c.id}" data-ce="${c.id}" data-cf="minPer" value="${esc(c.minPer)}" style="width:48px" aria-label="하루 최소 차시">차시</label>`:'<span></span>'}
       <span class="row small" style="gap:8px"><label class="row" style="gap:4px"><input type="checkbox" id="ce-q-${c.id}" data-ce="${c.id}" data-cf="required" ${c.required?'checked':''}>필수</label><label class="row" style="gap:4px"><input type="checkbox" id="ce-v-${c.id}" data-ce="${c.id}" data-cf="verify" ${c.verify?'checked':''}>재확인</label></span>
       <button class="btn sm danger" data-act="conddel" data-c="${c.id}">삭제</button></div>`).join('')}
     <div class="row" style="margin-top:10px"><input id="ce-new" placeholder="새 조건 (예: 학생용 개인 노트북 지참)" style="flex:1 1 260px" aria-label="새 조건"><select id="ce-newkind" aria-label="새 조건 방식">${Object.entries(COND_KINDS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><button class="btn" data-act="condadd">조건 추가</button></div>
     <div class="small muted" style="margin-top:8px">조건을 바꾸면 체크 결과를 다시 계산 ${qt('새 조건이 생기면 이미 확인한 학급도 「학교 체크 전」으로 표시')}</div></div>`:''}
  </div>
  <!--§plan-->
  ${planPanel()}
  <!--§hol-->
  <div class="panel"><h3><span class="stepno">4</span>공휴일 · 미운영일</h3>
   <div class="row">${S.holidays.slice().sort().map(d=>`<span class="chip mono">${ymd(d)} <button class="btn sm" style="padding:0 5px;border:0" data-act="delhol" data-d="${d}" aria-label="${d} 삭제">×</button></span>`).join('')}
    <input type="date" id="newhol" aria-label="추가할 날짜"><button class="btn sm" data-act="addhol">추가</button></div></div>
  <!--§inst-->${want('inst')?instSecHtml():SET_LATER}<!--§eval-->
  ${tsPanel()}
  <!--§rule-->
  ${rulesIndex()}${flowPanel()}${raModePanel()}
  <!--§form-->
  ${formCfgPanel()}
  <!--§ops-->
  ${opsPanel()}
  <!--§links-->${want('links')?setupLinksPanel():SET_LATER}<!--§end--></div>`;
}

const EXTRA_COLS=['협의 수정 이력','개인정보 수집 동의','강사 제공 동의','카톡방 입장','진행 상태','학교 확인 일시','신청 프로그램(원본)','프로그램 변경 사유','운영 조건 확인','요청사항','학교 미운영일','신청 강사','학교와 주고받은 내용'];
/* 링크 새로 만들기(대학 관리자 접속 · 희망 강사 선택): 예전 링크가 끊기므로 한 번 더 물음. App.html 의 처리보다 먼저(capture) */
document.addEventListener('click',e=>{ const b=e.target.closest('[data-regen][data-act="ujmake"],[data-regen][data-act="univlink"]'); if(!b) return;
  const what=b.dataset.act==='ujmake'?'대학 관리자 접속 링크':'희망 강사 선택 링크';
  if(!confirm(`${orgShort(b.dataset.o||'')} ${what}를 새로 만들까요?\n예전 링크는 더 이상 열리지 않습니다. 새 링크를 담당자에게 다시 보내야 합니다.`)){ e.stopImmediatePropagation(); e.preventDefault(); } },true);
