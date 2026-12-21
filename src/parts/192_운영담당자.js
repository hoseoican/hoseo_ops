/* 기준정보 › 운영 담당자 · 안내 (11.432)
   세 덩어리: 대표 운영 담당자(who) · 문의 안내 문구(bi-사업) · 매뉴얼 · 자료 링크(links). 덩어리마다 저장 단추.
   입력은 S.ui.opsD(고치는 중인 값)에만 담고, 저장을 눌러야 S.ops에 넣어 저장함(자동 저장 안 함).
   총괄 관리자는 모든 사업의 안내 문구를 보고 고침(서버 2026.12.17-4: adminBizIntroList · adminBizIntroSet) */
const OPS_F = {who:['accId','name','pos','title','phone','email','chat'], links:['manual','instManual','opsManual','kitSheet']};
const OPS_INTRO = ['bizDesc','bizSolo','bizHost'];
const OPS_URL_F = ['manual','instManual','opsManual','kitSheet'];
const OPS_LBL = {who:'대표 운영 담당자', links:'매뉴얼 · 자료 링크'};
const opsD = () => (S.ui.opsD = S.ui.opsD || {});
const opsSv = () => (S.ui.opsSv = S.ui.opsSv || {});
const opsIsBi = k => k.indexOf('bi-')===0;
const opsMasterAll = () => S.isMaster!==false && !S.adminOrg && (typeof google==='undefined' || (typeof srvAtLeast==='function' && srvAtLeast('2026.12.17-4')));
const opsBizRow = b => (S.ui.opsBiz||[]).find(x=>x.k===b) || null;
const opsCurV = k => !opsIsBi(k) || k.slice(3)===curBiz() ? (S.ops||{}) : ((opsBizRow(k.slice(3))||{}).ops||{});
const opsFields = k => opsIsBi(k) ? OPS_INTRO : OPS_F[k];
const opsStr = v => String(v==null?'':v);
const opsVal = (k,f) => { const d=opsD()[k]; return d&&(f in d) ? opsStr(d[f]) : opsStr(opsCurV(k)[f]); };
const opsDirtyK = k => { const d=opsD()[k]; return !!d && opsFields(k).some(f=>(f in d) && opsStr(d[f]).trim()!==opsStr(opsCurV(k)[f]).trim()); };
const opsDirty = () => Object.keys(opsD()).some(opsDirtyK);
const opsUrlOk = v => !v || /^https?:\S+$/i.test(v);
const opsStamp = () => { const d=new Date(), p=n=>String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
const opsAtShort = at => { const m=opsStr(at).match(/^\d{4}-(\d{2})-(\d{2}) (\d{2}:\d{2})/); return m?`${+m[1]}/${+m[2]} ${m[3]}`:opsStr(at); };
const opsHm = () => { const d=new Date(); return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; };
/* 계정 메뉴 「운영진 매뉴얼」 주소(저장된 값만) */
const opsManLink = () => { const u=opsStr((S&&S.ops||{}).opsManual).trim(); if(!/^https?:/i.test(u)) return ''; const L=manualLinks(u,''); return L?L.view:u; };
/* 데모(서버 없음): 화면 안에서만 바꿈. 실제 화면에서는 App.html이 서버 호출로 바꿔 씀 */
function opsIntroApi(fn,...a){
  if(fn==='adminBizIntroList') return Promise.resolve(Object.keys(BIZ_INTRO).map(k=>({k,name:ST_BIZ[k]||k,ops:k===curBiz()?{...S.ops}:{...(((S.bizInfo||[]).find(b=>b.k===k)||{}).ops||{})}})));
  if(fn==='adminBizIntroSet'){ const [b,v]=a, at=opsStamp(), x=opsBizRow(b); if(x) x.ops={...x.ops,...v,introBy:'총괄 관리자',introAt:at}; return new Promise(ok=>setTimeout(()=>ok({ok:true,by:'총괄 관리자',at}),400)); }
  return Promise.reject(new Error('알 수 없는 요청입니다'));
}
function opsBizLoad(){ if(S.ui.opsBizBusy||!opsMasterAll()) return; S.ui.opsBizBusy=1; S.ui.opsBizErr='';
  opsIntroApi('adminBizIntroList').then(L=>{ S.ui.opsBiz=L||[]; }).catch(e=>{ S.ui.opsBizErr=(typeof errMsg==='function'?errMsg(e):e.message)||'불러오지 못했습니다'; }).finally(()=>{ S.ui.opsBizBusy=0; render(); }); }

/* ── 저장 줄 ── */
function opsFoot(k,lbl){ const x=opsSv()[k]||{}, dirty=opsDirtyK(k), st=x.st==='busy'?'busy':x.st==='fail'?'fail':dirty?'chg':x.st==='saved'?'saved':'';
  const bt=st==='busy'?'저장 중…':st==='fail'?'다시 저장':'저장', on=st==='chg'||st==='fail';
  const msg=st==='chg'?'<span class="osv-msg chg"><span class="osv-dot" aria-hidden="true"></span>저장하지 않은 변경 있음</span>'
    :st==='fail'?`<span class="osv-msg bad">저장하지 못했습니다 · ${esc(x.err||'잠시 뒤 다시 눌러 주세요')}</span>`
    :st==='saved'?`<span class="osv-msg ok">${ico('check')}저장됨 ${esc(x.at||'')}</span>`:'';
  return `<div class="osv-bar" id="osv-${k}"><span class="osv-st" role="status" tabindex="-1">${msg}</span>
   <button type="button" class="btn sm pri osv-btn${st==='busy'?' busy':''}" data-opssv="${k}" ${st==='busy'?'aria-disabled="true" aria-busy="true"':on?'':'disabled'} aria-label="${bt} · ${esc(lbl||OPS_LBL[k]||'문의 안내 문구')}">${st==='busy'?'<span class="spin" aria-hidden="true"></span>':''}${bt}</button></div>`; }
/* 저장 줄만 그 자리에서 바꿈: 누른 단추에 포커스가 그대로 남게 */
function opsFootPaint(k){ const el=document.getElementById('osv-'+k); if(!el) return; const lb=el.querySelector('.osv-btn').getAttribute('aria-label').split(' · ').slice(1).join(' · ');
  const t=document.createElement('div'); t.innerHTML=opsFoot(k,lb); const n=t.firstElementChild;
  el.querySelector('.osv-st').innerHTML=n.querySelector('.osv-st').innerHTML;
  const b=el.querySelector('.osv-btn'), nb=n.querySelector('.osv-btn'); ['disabled','aria-disabled','aria-busy'].forEach(a=>{ if(nb.hasAttribute(a)) b.setAttribute(a,nb.getAttribute(a)); else b.removeAttribute(a); });
  b.className=nb.className; b.innerHTML=nb.innerHTML; b.setAttribute('aria-label',nb.getAttribute('aria-label')); }

/* ── 1. 대표 운영 담당자 ── */
function opsWhoSec(){ const AL=(S.admins||[]).filter(a=>!a.org&&a.biz===curBiz()), acc=opsVal('who','accId'), A=AL.find(a=>a.id===acc), m=sendMe();
  const f=(k,lab,extra)=>{ const lock=A&&['name','pos','phone','chat'].includes(k); return `<label class="f">${lab}<input id="ops-${k}" name="ops-${k}" data-opsd="who" data-f="${k}" autocomplete="off" value="${esc(opsVal('who',k))}" ${extra||''} ${lock?'readonly title="관리자 계정에서 고칩니다"':''}></label>`; };
  return `<section class="ops-sec" aria-labelledby="ops-h1"><div class="ops-l"><h4 id="ops-h1">대표 운영 담당자</h4><p>강사 · 기관 화면의 「문의 안내」에 보이는 사람입니다.</p></div>
   <div class="ops-r">
    ${AL.length?`<div class="ops-acc"><label class="fsel ${A?'on':''}"><span>관리자 계정에서 가져오기</span><select id="ops-acc" name="ops-acc" aria-label="운영 담당자 관리자 계정"><option value="">직접 입력</option>${AL.map(a=>`<option value="${esc(a.id)}" ${A&&A.id===a.id?'selected':''}>${esc(a.name)}${a.pos?' '+esc(a.pos):''}</option>`).join('')}</select></label>${A?'<span class="small muted">이름 · 직위 · 연락처 · 오픈채팅은 「관리자 계정」에서 고칩니다</span> <button type="button" class="lnk small" data-act="settab" data-v="acc">관리자 계정 열기</button>':''}</div>`:''}
    <div class="ops-g3">${f('name','이름')}${f('pos','직위','placeholder="예: 팀장, 연구원…"')}${f('title','소속')}${f('phone','연락처 (내선번호)','inputmode="tel" placeholder="041-000-0000…"')}${f('email','이메일','type="email" inputmode="email" spellcheck="false"')}${f('chat','문의용 오픈채팅 링크','type="url" inputmode="url" spellcheck="false"')}</div>
    <div class="ops-note">${ico('info')}<span>관리자가 보내는 문자 · 메일의 「문의.」 줄은 <b>보낸 관리자 계정</b>(이름 · 직위 · 내선번호)으로 나갑니다. 내선번호가 없는 계정이나 총괄 로그인은 이 대표 담당자로 나갑니다.<br>지금 로그인으로 보내면 <b>${esc(askTxt([askMeP()]))}</b>${m?'':' (대표 담당자)'}</span></div>
    ${opsFoot('who')}</div></section>`; }

/* ── 2. 문의 안내 문구 ── */
function opsPv(k,o){ const nm=k===curBiz()?bizName():(ST_BIZ[k]||(opsBizRow(k)||{}).name||k);
  const w=k===curBiz()?{name:opsVal('who','name'),pos:opsVal('who','pos'),title:opsVal('who','title'),phone:opsVal('who','phone')}:o;
  const I=bizIntro(k,{bizDesc:opsVal('bi-'+k,'bizDesc'),bizSolo:opsVal('bi-'+k,'bizSolo'),bizHost:opsVal('bi-'+k,'bizHost')}), ctr=bizCtr(bizOf(k).center);
  const pl=[I.solo,I.host?'주관 '+I.host:''].filter(Boolean).map(x=>`<span class="hpc-pl">${esc(x)}</span>`).join(' ');   /* 11.480 강사 · 기관 화면 문의 안내(050 tHelp)와 같은 모양 */
  return `<figure class="ops-pv" id="opv-${k}"><figcaption>강사 · 기관 화면 미리 보기</figcaption><section class="hpc ${bzCls(k)}"><div class="hpc-h"><div class="hpc-n"><b>${esc(bzShort(nm))}</b>${ctr?`<span class="hpc-c">${esc(ctr)}</span>`:''}</div>${I.desc||pl?`<p class="hpc-d">${I.desc?esc(I.desc)+' ':''}${pl}</p>`:''}</div>
   <div class="hpc-b"><p class="hpc-l">문의처</p><ul class="hpl">${w.name||w.phone?`<li><span class="hpu">${esc(orgShort(MY_ORG))}</span><span class="hpp"><b>${esc(w.name||'')}</b>${w.pos?`<i>${esc(w.pos)}</i>`:''}${w.phone?`<em>${esc(w.phone)}</em>`:''}</span><span></span></li>`:'<li><span class="muted">문의 담당자를 아직 넣지 않았습니다</span></li>'}</ul></div></section></figure>`; }
function opsIntroCard(k,master){ const o=opsCurV('bi-'+k), d=BIZ_INTRO[k]||{}, key='bi-'+k, nm=k===curBiz()?bizName():(ST_BIZ[k]||(opsBizRow(k)||{}).name||k);
  const fld=(f,lab,ph)=>`<label class="f">${lab}<input id="${key}-${f}" name="${key}-${f}" data-opsd="${key}" data-f="${f}" autocomplete="off" value="${esc(opsVal(key,f))}" placeholder="${esc(ph)}"></label>`;
  return `<div class="oi-card${master?' m':''}">${master?`<div class="oi-hd"><b>${esc(nm)}</b>${k===curBiz()?'<span class="oi-cur">지금 보는 사업</span>':''}<span class="oi-by">${o.introAt?`마지막 수정 ${esc(o.introBy||'')} · ${esc(opsAtShort(o.introAt))}`:'기본 문구'}</span></div>`:''}
   <div class="ops-r2"><div class="ops-fl">${fld('bizDesc','한 줄 소개',d.desc||'예: 충남 초등방과후 프로그램 운영 사업…')}
    <div class="ops-g2">${fld('bizSolo','운영 형태',d.solo||'예: 호서대 단독…')}${fld('bizHost','주관 기관',d.host||'예: 한국과학창의재단…')}</div></div>${opsPv(k,o)}</div>
   ${opsFoot(key,master?nm+' 안내 문구':'')}</div>`; }
function opsIntroSec(){ const all=opsMasterAll(), cb=curBiz();
  if(all&&!S.ui.opsBiz&&!S.ui.opsBizBusy&&!S.ui.opsBizErr) setTimeout(opsBizLoad,0);
  const ks=all&&S.ui.opsBiz?S.ui.opsBiz.map(b=>b.k):[cb]; if(!ks.includes(cb)) ks.unshift(cb);
  const old=S.isMaster!==false&&!S.adminOrg&&!all;
  return `<section class="ops-sec" aria-labelledby="ops-h2"><div class="ops-l"><h4 id="ops-h2">문의 안내 문구</h4><p>강사 · 기관 화면 「문의 안내」에서 사업 이름 아래에 보입니다. 비워 두면 흐린 글씨의 기본 문구를 씁니다.</p>${all?'<p class="ops-lm">총괄 관리자는 모든 사업의 문구를 여기서 고칠 수 있습니다. 각 사업 담당자도 자기 사업 문구를 직접 고칩니다.</p>':old?'<p class="ops-lm">다른 사업 문구는 서버를 새 판(2026.12.17-4)으로 배포한 뒤 여기서 함께 고칠 수 있습니다.</p>':''}</div>
   <div class="ops-r">${ks.map(k=>opsIntroCard(k,all)).join('')}
    ${all&&S.ui.opsBizBusy?'<div class="small muted" role="status"><span class="spin" aria-hidden="true"></span> 다른 사업 문구를 불러오는 중…</div>':''}
    ${all&&S.ui.opsBizErr?`<div class="row small" role="alert"><span class="lv-warn">다른 사업 문구를 불러오지 못했습니다 · ${esc(S.ui.opsBizErr)}</span><button type="button" class="btn sm" data-opsre="1">다시 불러오기</button></div>`:''}</div></section>`; }

/* ── 3. 매뉴얼 · 자료 링크 ── */
const OPS_LINKS = () => { const anc=curBiz()==='anchor';
  return [{k:'manual',t:'강사 사용 매뉴얼',h:'강사가 로그인할 때 매뉴얼 안내와 확인 문항이 나오고, 체크해야 수업을 신청할 수 있습니다.',ph:'구글 드라이브 공유 링크…',man:1},
   {k:'instManual',t:'기관 담당자 매뉴얼',opt:1,h:`학교 · 학교밖 담당자 화면 위쪽 「매뉴얼 보기」 단추. ${anc?'비우면 기본 매뉴얼.':'비우면 단추를 숨깁니다.'}`,ph:anc?INST_MAN_DEF:'구글 드라이브 공유 링크…',man:1,def:anc?INST_MAN_DEF:''},
   {k:'opsManual',t:'운영진 매뉴얼',opt:1,h:'관리자 화면 오른쪽 위 계정 메뉴의 「운영진 매뉴얼」로 열립니다. 이 사업 관리자 · 운영 대학 관리자만 봅니다.',ph:'구글 드라이브 공유 링크…',man:1},
   {k:'kitSheet',t:'교구재 목록 시트',opt:1,h:'강사 · 기관 화면 「교구재 목록 보기」 단추로 열립니다.',ph:'https 로 시작하는 구글 시트 주소…'}]; };
function opsLinkBtns(o){ const v=opsVal('links',o.k).trim(), u=v||o.def||'';
  if(!u||!opsUrlOk(v)) return '';
  if(!o.man) return `<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener">열어 보기 ${ico('ext')}</a>`;
  const L=manualLinks(u,''); if(!L) return '';
  return `<a class="btn sm" href="${esc(L.view)}" target="_blank" rel="noopener">${v?'미리보기':'기본 매뉴얼 보기'} ${ico('ext')}</a>${L.dl?`<a class="btn sm" href="${esc(L.dl)}" target="_blank" rel="noopener">다운로드 ${ico('down')}</a>`:''}`; }
function opsLinkErr(o){ const v=opsVal('links',o.k).trim(); return opsUrlOk(v)?'':`<div class="ol-err" id="ol-e-${o.k}">https 로 시작하는 주소를 넣어 주세요</div>`; }
function opsLinkRow(o){ const v=opsVal('links',o.k), bad=!opsUrlOk(v.trim());
  return `<div class="ol-row"><div class="ol-l"><label for="ol-${o.k}">${o.t}</label>${o.opt?'<span class="ol-opt">선택</span>':''}<p>${o.h}</p></div>
   <div class="ol-r"><div class="ol-in"><input id="ol-${o.k}" name="ops-${o.k}" data-opsd="links" data-f="${o.k}" type="url" inputmode="url" spellcheck="false" autocomplete="off" value="${esc(v)}" placeholder="${esc(o.ph)}"${bad?` aria-invalid="true" aria-describedby="ol-e-${o.k}"`:''}><span class="ol-btns" id="olb-${o.k}">${opsLinkBtns(o)}</span></div>
    <span id="ole-${o.k}">${opsLinkErr(o)}</span>
    ${o.k==='manual'&&manualUrl()?(()=>{ const n=S.instructors.length, ok=S.instructors.filter(t=>!manualNeed(t)).length, pc=n?Math.round(ok/n*100):0; return `<div class="ol-stat"><span class="ol-bar" aria-hidden="true"><span style="width:${pc}%"></span></span><span class="small">매뉴얼 확인 <b>${ok}</b> / ${n}명</span></div>`; })():''}</div></div>`; }
function opsLinksSec(){ return `<section class="ops-sec" aria-labelledby="ops-h3"><div class="ops-l"><h4 id="ops-h3">매뉴얼 · 자료 링크</h4><p>구글 드라이브 · 시트 공유 링크를 넣어 주세요. 「링크가 있는 모든 사용자」가 볼 수 있어야 합니다. 다운로드 주소는 링크에서 자동으로 만듭니다.</p></div>
   <div class="ops-r ol">${OPS_LINKS().map(opsLinkRow).join('')}${opsFoot('links')}</div></section>`; }

function opsPanel(){ return `<div class="panel ops3" id="ops-panel"><div class="ops-hd"><h3><span class="stepno">6</span>운영 담당자 · 안내</h3></div>${opsWhoSec()}${opsIntroSec()}${opsLinksSec()}</div>`; }

/* ── 저장 ── */
function opsSave(k){ const sv=opsSv(), x=sv[k]||{};
  if(x.st==='busy') return; if(!opsDirtyK(k)&&x.st!=='fail') return;
  const d=opsD()[k]||{}, v={}; opsFields(k).forEach(f=>{ if(f in d) v[f]=opsStr(d[f]).trim(); });
  if(k==='links'){ const bad=OPS_URL_F.find(f=>(f in v)&&!opsUrlOk(v[f])); if(bad){ sv[k]={st:'fail',err:'https 로 시작하는 주소로 고친 뒤 다시 눌러 주세요'}; opsFootPaint(k); const i=document.getElementById('ol-'+bad); if(i) i.focus(); return; } }
  sv[k]={st:'busy'}; opsFootPaint(k);
  const b=opsIsBi(k)?k.slice(3):'', other=b&&b!==curBiz();
  let p;
  if(other) p=opsIntroApi('adminBizIntroSet',b,v).then(res=>{ const r=opsBizRow(b); if(r) r.ops={...r.ops,...v,introBy:res.by,introAt:res.at}; });
  else { const add=b?{introBy:S.adminName||(S.isMaster?'총괄 관리자':''),introAt:opsStamp()}:{};
    S.ops={...S.ops,...v,...add};
    if(b){ const r=opsBizRow(b); if(r) r.ops={...r.ops,...v,...add}; }
    p=typeof saveNow==='function'?saveNow():(save(),Promise.resolve()); }
  p.then(()=>{ delete opsD()[k]; sv[k]={st:'saved',at:opsHm()}; })
   .catch(e=>{ sv[k]={st:'fail',err:(typeof errMsg==='function'?errMsg(e):e&&e.message)||'잠시 뒤 다시 눌러 주세요'}; })
   .finally(()=>{ render(); const s=document.querySelector(`#osv-${k} .osv-st`); if(s) s.focus({preventScroll:true}); });
}
/* 다른 메뉴 · 사업으로 나갈 때: 저장하지 않은 변경이 있으면 한 번 더 물음. 나가면 고치던 값은 버림 */
function opsLeaveOk(){ if(!opsDirty()) return true; if(!confirm('운영 담당자 · 안내에 저장하지 않은 변경이 있습니다. 저장하지 않고 나갈까요?')) return false; S.ui.opsD={}; return true; }

/* 입력: 고치는 중인 값에만 담고, 저장 줄 · 미리 보기 · 링크 단추만 그 자리에서 바꿈 */
document.addEventListener('input',e=>{ const t=e.target; if(!t||!t.dataset||!t.dataset.opsd) return; const k=t.dataset.opsd, f=t.dataset.f, D=opsD();
  D[k]={...(D[k]||{}),[f]:t.value}; const sv=opsSv(); if(sv[k]&&sv[k].st==='saved') delete sv[k];
  opsFootPaint(k);
  if(k==='who'&&['name','pos','title','phone'].includes(f)){ const pv=document.getElementById('opv-'+curBiz()); if(pv) pv.outerHTML=opsPv(curBiz(),opsCurV('bi-'+curBiz())); }
  if(opsIsBi(k)){ const b=k.slice(3), pv=document.getElementById('opv-'+b); if(pv) pv.outerHTML=opsPv(b,opsCurV(k)); }
  if(k==='links'){ const o=OPS_LINKS().find(x=>x.k===f); const bx=document.getElementById('olb-'+f); if(o&&bx) bx.innerHTML=opsLinkBtns(o);
    if(opsUrlOk(t.value.trim())){ t.removeAttribute('aria-invalid'); t.removeAttribute('aria-describedby'); const er=document.getElementById('ole-'+f); if(er) er.innerHTML=''; } }
});
/* 입력칸에서 나갈 때 주소 확인(입력 중에는 빨간 안내를 띄우지 않음).
   마우스를 누른 채 나가면(예: 바로 저장 단추를 누름) 안내 줄이 끼어 단추가 밀리지 않게, 손을 뗀 뒤에 표시 */
let opsPtr=false, opsErrQ=[];
const opsErrPaint = t => { const o=OPS_LINKS().find(x=>x.k===t.dataset.f); if(!o||!document.body.contains(t)) return;
  const er=document.getElementById('ole-'+o.k); if(er) er.innerHTML=opsLinkErr(o);
  if(!opsUrlOk(t.value.trim())){ t.setAttribute('aria-invalid','true'); t.setAttribute('aria-describedby','ol-e-'+o.k); } };
document.addEventListener('pointerdown',()=>{ opsPtr=true; },true);
document.addEventListener('pointerup',()=>{ setTimeout(()=>{ opsPtr=false; const q=opsErrQ; opsErrQ=[]; q.forEach(opsErrPaint); },0); },true);
document.addEventListener('change',e=>{ const t=e.target; if(!t||!t.dataset||t.dataset.opsd!=='links') return; if(opsPtr) opsErrQ.push(t); else opsErrPaint(t); });
document.addEventListener('click',e=>{ const b=e.target.closest('[data-opssv],[data-opsre]'); if(!b) return;
  if(b.dataset.opsre){ S.ui.opsBizErr=''; S.ui.opsBiz=null; render(); return; }
  if(b.disabled||b.getAttribute('aria-disabled')==='true') return; opsSave(b.dataset.opssv); });
window.addEventListener('beforeunload',e=>{ try{ if(S&&S.ui&&opsDirty()){ e.preventDefault(); e.returnValue=''; } }catch(err){} });
