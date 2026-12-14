
/* ===== 강사 운영 공지 단톡방(오픈그룹톡방) 입장 안내 문자 (11.370) =====
   검토 · 매칭 → 강사 안내 → 「단톡방 입장 안내」 칸. 이 대학(MY_ORG)이 배치 확정한 학급의 주강사 · 보조강사만.
   학교 / 학교밖 방이 따로라 칸도 둘(g = 'sc' | 'out'). 학교 · 학교밖에 모두 배치된 강사는 두 칸에 모두 나오고 칸마다 따로 받음.
   방 주소 · 참여 코드 · 보낸 기록 = S.gjoin.slot[사업:시기:대학][g] = {url, code, sent:{강사id:'12/14 10:20'}} · 문구 = S.gjoin.tpl[g]
   S.ops 에 두지 않음: ops 는 학교 · 공개 화면에도 내려가서 방 주소가 새어 나감. gjoin 은 관리자만 받는 설정 칸
   선택 · 걸러 보기 = S.ui.gjG(칸) · gjF(안내 전 · 보냄) · gjR(주 · 보조) · gjSel · gjQ */
const GJ_G = [['sc','학교 수업 강사'],['out','학교밖 수업 강사']];
const GJ_TPL_OLD = '[충남 1권역 앵커늘봄] {강사명} 강사님, 안녕하세요.\n{시즌} {운영대학} 운영 {구분} 수업 강사 공지방(카카오톡 오픈채팅) 입장 안내드립니다.\n\n■ 입장 주소: {입장주소}\n■ 참여 코드: {참여코드}\n■ 프로필 이름: {프로필이름}\n\n출강 일정, 휴강 · 변경 공지, 서류 안내 등 운영 공지를 이 방에서 드립니다. 꼭 입장해 주세요.\n\n문의. {문의처}';
const GJ_TPL_DEF = '[충남 1권역 앵커늘봄] {강사명} 강사님, 안녕하세요.\n{시즌} {운영대학} 운영 {구분} 수업 강사 공지방(카카오톡 오픈채팅) 입장 안내드립니다.\n\n■ 입장 주소: {입장주소}\n■ 참여 코드: {참여코드}\n■ 프로필 이름: {프로필이름}\n※ 입장할 때 오픈채팅 프로필 이름을 꼭 본명(위 형식)으로 설정해 주세요. 별명으로 들어오면 강사 확인이 어렵습니다.\n\n출강 일정, 휴강 · 변경 공지, 서류 안내 등 운영 공지를 이 방에서 드립니다. 꼭 입장해 주세요.\n\n문의. {문의처}';
const GJ_KEYS = ['강사명','시즌','운영대학','구분','입장주소','참여코드','프로필이름','문의처'];
const gjG = () => S.ui.gjG==='out'?'out':'sc';
/* i-ONE 「개별메시지/사진 문자발송」(강사서류 「문자 보내기」와 같은 방식): 강사마다 다른 내용을 업로드 양식 하나로 한 번에.
   학번/교번 칸이 비면 수신자로 안 올라가 8자리 번호를 넣고, 쓰지 않는 개별메시지2~10 칸은 「-」, 문자에 못 쓰는 글자(EUC-KR 밖)는 바꾸거나 뺌 */
const IND_HEAD = ['학번/교번','이름','연락처','개별메시지1','개별메시지2','개별메시지3','개별메시지4','개별메시지5','개별메시지6','개별메시지7','개별메시지8','개별메시지9','개별메시지10'];
let KR_SET = null;
function krSet(){ if(KR_SET) return KR_SET; KR_SET={}; try{ const dec=new TextDecoder('euc-kr'); for(let a=0xA1;a<=0xFE;a++) for(let b=0xA1;b<=0xFE;b++){ const c=dec.decode(new Uint8Array([a,b])); if(c&&c!=='\ufffd') KR_SET[c]=1; } }catch(e){ KR_SET=null; } return KR_SET; }
function smsSafeKr(t){ const M={'\u2022':'·','\u2027':'·','\u30fb':'·','\u2013':'-','\u2014':'-','\u2212':'-','\u2018':"'",'\u2019':"'",'\u201c':'"','\u201d':'"','\u2026':'...','\u00a0':' ','\u200b':'','\u200c':'','\u200d':'','\ufeff':'','\t':' '}, K=krSet();
  return String(t||'').replace(/\r\n?/g,'\n').split('').map(c=>{ if(M[c]!=null) return M[c]; const n=c.charCodeAt(0); if(n<128||!K) return c; return K[c]?c:''; }).join(''); }
function smsIndBook(jobs){ const used={}, sid=()=>{ let v; do{ v=String(10000000+Math.floor(Math.random()*90000000)); }while(used[v]); used[v]=1; return v; };
  const aoa=[IND_HEAD].concat(jobs.map(j=>{ const r=[sid(),j.name,j.phone,smsSafeKr(j.body)]; while(r.length<IND_HEAD.length) r.push('-'); return r; })), ws=XLSX.utils.aoa_to_sheet(aoa);
  for(let i=0;i<aoa.length;i++) for(let c=0;c<IND_HEAD.length;c++){ const x=ws[XLSX.utils.encode_cell({r:i,c})]; if(x){ x.t='s'; x.z='@'; } }
  ws['!cols']=[{wch:10},{wch:10},{wch:14},{wch:60}]; const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Sheet'); return wb; }
const smsIndOk = jobs => { const big=jobs.filter(j=>smsBytes(j.body)>2000); if(big.length){ toast('2,000바이트를 넘는 문자가 있습니다: '+big.map(j=>j.name).join(', ')+' · 문구를 줄여 주세요'); return false; } return true; };
const gjSlot = () => curBiz()+':'+curSK()+':'+MY_ORG;
const gjAll = () => S.gjoin||{};
const gjCfg = g => ((gjAll().slot||{})[gjSlot()]||{})[g]||{};
const gjTpl = g => { const t=(gjAll().tpl||{})[g]; return t&&t!==GJ_TPL_OLD?t:GJ_TPL_DEF; };
/* 이 대학 · 이 시기 · 배치 확정 학급의 강사 (주강사 · 확정된 보조강사) */
function gjList(g){ const by=new Map(), O=g==='out';
  S.rows.filter(r=>mine(r)&&r.status==='final'&&isOut(r)===O&&rowSeason(r)===curSK()&&rowBiz(r)===curBiz()).forEach(r=>[[r.inst,'주강사'],[r.asstPend?'':r.asst,'보조강사']].forEach(([id,role])=>{
    if(!id) return; const t=S.instructors.find(x=>x.id===id); if(!t) return; if(!by.has(id)) by.set(id,{t,items:[],roles:new Set()}); const e=by.get(id); e.items.push({r,role}); e.roles.add(role); }));
  return [...by.values()].map(x=>({...x,role:x.roles.has('주강사')?'주강사':'보조강사',items:x.items.sort((a,b)=>String(a.r.start).localeCompare(String(b.r.start))||shortSch(a.r.school).localeCompare(shortSch(b.r.school),'ko'))}))
    .sort((a,b)=>a.t.name.localeCompare(b.t.name,'ko')); }
const gjSent = (g,tid) => (gjCfg(g).sent||{})[tid]||'';
const gjOn = (g,x) => { const v=(S.ui.gjSel||{})[g+':'+x.t.id]; return v!=null?v:!gjSent(g,x.t.id); };
function gjText(x,g,tpl){ const c=gjCfg(g), v={강사명:x.t.name,시즌:season().name,운영대학:MY_ORG,구분:g==='out'?'학교밖':'학교',입장주소:c.url||'(입장 주소)',참여코드:c.code||'',
    프로필이름:`${x.t.name} · ${shortSch((x.items[0]||{}).r?x.items[0].r.school:'')}`,문의처:[smsWho(),smsTel()].filter(Boolean).join(' ')};
  let s=String(tpl||gjTpl(g)); if(!c.code) s=s.replace(/^[^\n]*\{참여코드\}[^\n]*\n?/m,'');
  return s.replace(/\{([^{}]+)\}/g,(m,k)=>k in v?v[k]:m).replace(/\n{3,}/g,'\n\n').trim(); }
/* 보낸 것으로 기록(문자 화면 전송 · 엑셀 받기). 시기마다 따로 남음 */
function gjMark(g,ids,at){ const st=at||(()=>{ const t=new Date(); return `${t.getMonth()+1}/${t.getDate()} ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}`; })();
  const c=gjCfg(g); gjPut(g,{sent:{...(c.sent||{}),...Object.fromEntries(ids.map(id=>[id,st]))}}); save(); }
function gjPut(g,patch){ const A=gjAll(), all={...(A.slot||{})}, slot={...(all[gjSlot()]||{})}; slot[g]={...(slot[g]||{}),...patch}; all[gjSlot()]=slot; S.gjoin={...A,slot:all}; }
/* 저장 단추: 「저장 중…」을 보이다가 서버 저장이 끝나면 「저장됨」 */
function gjSaving(key,msg){ S.ui.gjBusy=key; render(); save(); const t0=Date.now();
  const done=()=>{ S.ui.gjBusy=''; S.ui.gjDone=key; render(); toast(msg); setTimeout(()=>{ if(S.ui.gjDone===key){ S.ui.gjDone=''; render(); } },2500); };
  const wait=()=>{ const busy=(typeof saving!=='undefined'&&saving)||(typeof dirtyPayload==='function'&&dirtyPayload()); if(busy&&Date.now()-t0<15000) setTimeout(wait,300); else done(); };
  setTimeout(wait,400); }
const gjBtnLab = (key,lab) => S.ui.gjBusy===key?'저장 중…':S.ui.gjDone===key?'저장됨':lab;
const gjUrlOk = v => /^https?:\/\/\S+$/i.test(String(v||'').trim());
function gjEditor(g){ const d=S.ui.gjDraft!=null?S.ui.gjDraft:gjTpl(g), x=gjList(g)[0];
  return `<div class="stack" style="gap:10px"><div class="row between"><b>${g==='out'?'학교밖':'학교'} 수업 강사 단톡방 입장 안내 문구</b><button class="btn sm" data-act="gjwords">닫기</button></div>
   <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px">
    <div class="stack" style="gap:8px"><textarea id="gjbody" rows="13" style="width:100%;font-family:inherit" aria-label="문구">${esc(d)}</textarea>
     <div class="small">${GJ_KEYS.map(k=>`<button class="chip" data-act="gjkey" data-k="${k}" title="커서 위치에 넣기">{${k}}</button>`).join(' ')}</div>
     <div class="small muted">참여 코드를 비워 두면 {참여코드}가 든 줄은 빠집니다.</div></div>
    <div class="stack" style="gap:6px"><div class="small"><b>미리 보기</b> ${x?`<span class="muted">${esc(x.t.name)} 강사</span>`:'<span class="muted">배치 확정된 강사가 생기면 실제 내용으로 보입니다</span>'}</div>
     <pre id="gjpv" style="white-space:pre-wrap;background:var(--sunk);border-radius:8px;padding:10px;margin:0;font-family:inherit;font-size:13px;min-height:200px">${esc(x?gjText(x,g,d):'')}</pre></div></div>
   <div class="row"><button class="btn pri" data-act="gjwsave" ${S.ui.gjBusy?'disabled':''}>${gjBtnLab('w:'+g,'문구 저장')}</button><button class="btn" data-act="gjwdef">기본 문구로 되돌리기</button></div></div>`; }
function gjPvUpdate(){ const g=gjG(), ta=document.getElementById('gjbody'), pv=document.getElementById('gjpv'), x=gjList(g)[0]; if(!ta) return; S.ui.gjDraft=ta.value; if(pv&&x) pv.textContent=gjText(x,g,ta.value); }
function gjBody(){ const u=S.ui, g=gjG(), L=gjList(g), c=gjCfg(g), f=u.gjF||'', rf=u.gjR||'', q=String(u.gjQ||'').replace(/\s/g,'');
  const other=new Set(gjList(g==='out'?'sc':'out').map(x=>x.t.id));
  const fit=x=>(!f||(f==='due'?!gjSent(g,x.t.id):!!gjSent(g,x.t.id)))&&(!rf||x.roles.has(rf))&&(!q||[x.t.name,...x.items.map(i=>i.r.school)].join(' ').replace(/\s/g,'').includes(q));
  const sh=L.filter(fit), P=L.filter(x=>gjOn(g,x)), pn=P.filter(x=>mobileOf(x.t.phone)).length, ok=gjUrlOk(c.url), allOn=sh.length&&sh.every(x=>gjOn(g,x));
  const card=([k,l])=>{ const X=gjList(k), due=X.filter(x=>!gjSent(k,x.t.id)).length, rows=new Set(X.flatMap(x=>x.items.map(i=>i.r.id))).size;
    return `<button class="gjc ${k===g?'on':''}" data-act="gjg" data-v="${k}" aria-pressed="${k===g}"><b>${l}</b><span>${esc(orgShort(MY_ORG)||MY_ORG)} 배치 · 강사 ${X.length}명 · 학급 ${rows}${X.length?` · ${due?`안내 전 ${due}명`:'모두 안내함'}`:''}${gjUrlOk(gjCfg(k).url)?'':' · 방 주소 없음'}</span></button>`; };
  const link=`<div class="gjlk"><label class="f">${g==='out'?'학교밖':'학교'} 수업 강사 오픈그룹톡방 주소<input id="gj-url" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https:&#47;&#47;open.kakao.com/o/…" value="${esc(c.url||'')}"></label>
    <label class="f">참여 코드<input id="gj-code" autocomplete="off" spellcheck="false" placeholder="없으면 비워 두세요" value="${esc(c.code||'')}"></label>
    <button class="btn" data-act="gjsave" ${u.gjBusy?'disabled':''}>${gjBtnLab('l:'+g,'저장')}</button></div>
    ${ok?'':`<div class="notice warn small">방 주소를 넣고 저장해야 문자를 보낼 수 있습니다.</div>`}`;
  const dis=ok&&pn?'':'disabled';
  const more=`<details class="gjmore"><summary class="btn sm">다른 방법</summary><div class="gjmore-m" role="menu">
     <button role="menuitem" data-act="gjsend" ${dis} title="i-ONE 「메시지전송(문자)」 화면에 1명씩 채웁니다">1명씩 보내기</button>
     <button role="menuitem" data-act="gjindsheet" ${dis} title="i-ONE 「개별메시지/사진 문자발송」 업로드 양식">개별 문자 엑셀 받기</button>
     <button role="menuitem" data-act="gjsheet" ${ok&&P.length?'':'disabled'}>문자 엑셀 받기 · ${smsForm()?esc(myOrgS())+' 양식':'기본 양식'}</button>
     <hr><button role="menuitem" data-act="gjmark" ${P.length?'':'disabled'}>선택 ${P.length}명 보낸 것으로 기록</button></div></details>`;
  const bar=ntBar('',ntEditBtn('gjwords',!!u.gjEd,'문구 수정'),more,`<button class="btn sm pri" data-act="gjind" ${dis} title="강사마다 다른 내용을 i-ONE 「개별메시지/사진 문자발송」으로 한 번에 보냅니다">선택 ${pn}명 개별 문자 보내기</button>`);
  const n=k=>L.filter(x=>k==='due'?!gjSent(g,x.t.id):k==='sent'?!!gjSent(g,x.t.id):x.roles.has(k)).length;
  const chips=ntChip('gjf','data-v=""',!f,'전체',L.length)+ntChip('gjf','data-v="due"',f==='due','안내 전',n('due'))+ntChip('gjf','data-v="sent"',f==='sent','보냄',n('sent'))
    +'<span class="gjsep" aria-hidden="true"></span>'+ntChip('gjr','data-v="주강사"',rf==='주강사','주강사',n('주강사'))+ntChip('gjr','data-v="보조강사"',rf==='보조강사','보조강사',n('보조강사'));
  const sel=ntSel(P.length,'명',`<button class="lnk" data-act="gjsel" data-v="due">안내 전만</button><button class="lnk" data-act="gjsel" data-v="all">모두</button><button class="lnk" data-act="gjsel" data-v="none">해제</button>`);
  const row=x=>{ const o=gjOn(g,x), s=gjSent(g,x.t.id), ph=mobileOf(x.t.phone);
    return `<tr class="${o?'':'muted'}"><td><input type="checkbox" data-act="gjone" data-v="${esc(x.t.id)}" ${o?'checked':''} aria-label="${esc(x.t.name)} 받는 사람"></td>
     <td class="nowrap"><b>${esc(x.t.name)}</b>${other.has(x.t.id)?` <span class="gjalso">${g==='out'?'학교':'학교밖'}도 배치</span>`:''}</td>
     <td class="nowrap">${[...x.roles].sort().reverse().map(r=>`<span class="gjr ${r==='주강사'?'m':'a'}">${r}</span>`).join(' ')}</td>
     <td class="mono small nowrap">${ph?esc(fmtPhone(ph)):'<span class="lv-crit">휴대폰 없음</span>'}</td>
     <td class="small">${x.items.map(({r})=>`<div>${esc(shortSch(r.school))} ${esc(clsName(r))} · ${esc((prog(r.prog)||{}).name||'')}</div>`).join('')}</td>
     <td class="nowrap small">${s?`<span class="lv-ok">${esc(s)} 보냄</span>`:'<span class="lv-crit">안내 전</span>'}</td></tr>`; };
  const x0=sh.find(x=>gjOn(g,x))||sh[0]||L[0];
  return `<div class="gjw">
   <div class="gjcs">${GJ_G.map(card).join('')}</div>
   <div class="gjg"><div class="stack" style="gap:10px;min-width:0">
    ${link}${bar}${ntEd(u.gjEd?gjEditor(g):'')}${ntFl(chips,ntQ('gj-q',u.gjQ,'강사 · 학교 찾기…'),sel)}
    ${L.length?`<div class="tw" style="max-height:480px;overflow:auto"><table class="noenh"><thead><tr><th style="width:30px"><input type="checkbox" data-act="gjshown" data-v="${allOn?'none':'all'}" ${allOn?'checked':''} aria-label="보이는 강사 모두 선택"></th><th>강사</th><th>역할</th><th>휴대폰</th><th>배치 학급 (${esc(orgShort(MY_ORG)||MY_ORG)})</th><th>안내</th></tr></thead>
      <tbody>${sh.length?sh.map(row).join(''):'<tr><td colspan="6" class="muted">조건에 맞는 강사가 없습니다.</td></tr>'}</tbody></table></div>`
     :`<div class="panel muted">${g==='out'?'학교밖':'학교'} 수업에 배치 확정된 강사가 아직 없습니다.</div>`}
    <div class="small muted">학교 · 학교밖에 모두 배치된 강사는 두 칸에 모두 나오고, 칸마다 그 방 주소로 따로 받습니다. 다른 대학이 배치한 학급은 넣지 않습니다.</div></div>
   <aside class="gjpv" aria-label="문자 미리 보기"><h3>미리 보기${x0?` · ${esc(x0.t.name)}`:''}</h3><pre>${x0?esc(gjText(x0,g)):'배치 확정된 강사가 생기면 실제 내용으로 보입니다.'}</pre></aside></div></div>`; }
function gjPicked(g){ return gjList(g).filter(x=>gjOn(g,x)); }
const gjJobs = g => gjPicked(g).map(x=>({key:`gj:${g}:${x.t.id}`,name:String(x.t.name||'').replace(/\s+/g,''),phone:digits(mobileOf(x.t.phone)),title:'단톡방 입장 안내',body:gjText(x,g)})).filter(j=>/^01\d{8,9}$/.test(j.phone)&&j.body);
function gjIndSend(){ const g=gjG(), jobs=gjJobs(g); if(!jobs.length){ toast('휴대폰 번호가 있는 받는 사람이 없습니다'); return; } if(!smsIndOk(jobs)) return;
  if(!SMS_BR.on||!/^0\.([2-9]|\d{2,})\./.test(SMS_BR.ver||'')){ S.ui.smsBrDlg=true; render(); smsBrPing(); if(SMS_BR.on) toast('문자 보내기 스크립트를 0.2.0 이상으로 업데이트해 주세요'); return; }
  const b64=XLSX.write(smsIndBook(jobs),{bookType:'xlsx',type:'base64',bookSST:true});
  smsBrPost({type:'hs-sms-send',mode:'ind',req:'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),label:`${g==='out'?'학교밖':'학교'} 강사 단톡방 입장 안내`,title:'단톡방 입장 안내',file:b64,fname:`개별문자_단톡방입장_${jobs.length}명.xlsx`,jobs:jobs.map(j=>({key:j.key,name:j.name,phone:j.phone,body:j.body}))});
  toast(`i-ONE 캠퍼스 개별 문자 화면을 엽니다 · ${jobs.length}명. 미리보기를 확인한 뒤 「전송」을 눌러 주세요`); }
function gjIndSheet(){ const g=gjG(), jobs=gjJobs(g); if(!jobs.length){ toast('휴대폰 번호가 있는 받는 사람이 없습니다'); return; } if(!smsIndOk(jobs)) return;
  const out=XLSX.write(smsIndBook(jobs),{bookType:'xlsx',type:'array',bookSST:true}), a=document.createElement('a'), d=kstNow().slice(0,10).replace(/-/g,'');
  a.href=URL.createObjectURL(new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})); a.download=`개별문자_단톡방입장_${g==='out'?'학교밖':'학교'}_${jobs.length}명_${d}.xlsx`; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500);
  toast('i-ONE 「개별메시지/사진 문자발송」에 올린 뒤, 보냈으면 「보낸 것으로 기록」을 눌러 주세요'); }
async function gjSheet(){ const g=gjG(), P=gjPicked(g), ok=P.filter(x=>mobileOf(x.t.phone)), no=P.filter(x=>!mobileOf(x.t.phone)); if(!ok.length){ toast('휴대폰 번호가 있는 받는 사람이 없습니다'); return; }
  await orgNotesLoad(true); const msg={set textContent(v){ toast(v); }}, nm=`${season().name} ${g==='out'?'학교밖':'학교'} 강사 단톡방 입장 안내 문자 (${ok.length}명)`;
  const mark=()=>{ gjMark(g,ok.map(x=>x.t.id)); render(); };
  if(smsForm()){ if(await sfDown(smsForm(),ok.map(x=>({phone:digits(mobileOf(x.t.phone)),name:x.t.name,body:gjText(x,g)})),nm+'_'+myOrgS()+' 양식',msg)===true) mark(); }
  else { const aoa=[['연락처','강사명','문자 내용','바이트','구분','배치 학급']].concat(ok.map(x=>{ const t=gjText(x,g), n=smsBytes(t); return [digits(mobileOf(x.t.phone)),x.t.name,t,n,smsKind(n),x.items.map(i=>shortSch(i.r.school)+' '+clsName(i.r)).join(', ')]; }));
    const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=[14,10,80,8,10,40].map(w=>({wch:w})); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'문자 발송');
    let bad=''; await saveXlsx(wb,nm+'.xlsx',{set textContent(v){ bad=v; toast(v); }}); if(!/못했|취소|쓸 수 없/.test(bad)) mark(); }
  if(no.length) toast(`휴대폰 번호가 없는 강사 ${no.length}명(${no.map(x=>x.t.name).join(', ')})은 빠졌습니다`); }
function gjAct(a,el){ const u=S.ui, g=gjG(); { const dd=el.closest&&el.closest('details.gjmore'); if(dd) dd.open=false; }
  switch(a){
    case 'gjg': u.gjG=el.dataset.v==='out'?'out':'sc'; u.gjSel={}; u.gjEd=false; u.gjDraft=null; return true;
    case 'gjf': u.gjF=el.dataset.v||''; return true;
    case 'gjr': u.gjR=u.gjR===el.dataset.v?'':el.dataset.v; return true;
    case 'gjone': u.gjSel={...(u.gjSel||{}),[g+':'+el.dataset.v]:el.checked}; return true;
    case 'gjsel': { const M={...(u.gjSel||{})}; gjList(g).forEach(x=>{ M[g+':'+x.t.id]=el.dataset.v==='all'||(el.dataset.v==='due'&&!gjSent(g,x.t.id)); }); u.gjSel=M; return true; }
    case 'gjshown': { const M={...(u.gjSel||{})}, on=el.dataset.v==='all', f=u.gjF||'', rf=u.gjR||'', q=String(u.gjQ||'').replace(/\s/g,'');
      gjList(g).filter(x=>(!f||(f==='due'?!gjSent(g,x.t.id):!!gjSent(g,x.t.id)))&&(!rf||x.roles.has(rf))&&(!q||[x.t.name,...x.items.map(i=>i.r.school)].join(' ').replace(/\s/g,'').includes(q))).forEach(x=>{ M[g+':'+x.t.id]=on; }); u.gjSel=M; return true; }
    case 'gjsave': { const url=String((document.getElementById('gj-url')||{}).value||'').trim(), code=String((document.getElementById('gj-code')||{}).value||'').trim();
      if(url&&!gjUrlOk(url)){ toast('방 주소는 「https:」로 시작하는 카카오톡 오픈채팅 주소로 넣어 주세요'); return false; }
      const c=gjCfg(g); if(c.url&&c.url!==url&&Object.keys(c.sent||{}).length&&!confirm('이미 문자를 보낸 강사가 있습니다. 방 주소를 바꿀까요?\n바꾼 뒤에는 다시 보낼 사람을 골라 보내야 합니다.')) return false;
      gjPut(g,{url,code}); gjSaving('l:'+g,`${g==='out'?'학교밖':'학교'} 수업 강사 단톡방 주소를 저장했습니다`); return false; }
    case 'gjwords': u.gjEd=!u.gjEd; u.gjDraft=null; return true;
    case 'gjwdef': if(!confirm('기본 문구로 되돌릴까요? 「문구 저장」을 눌러야 반영됩니다.')) return false; u.gjDraft=GJ_TPL_DEF; return true;
    case 'gjwsave': { const d=String((document.getElementById('gjbody')||{}).value||'').trim(); if(!/\{입장주소\}/.test(d)){ toast('문구에 {입장주소}가 있어야 방 주소가 들어갑니다'); return false; }
      S.gjoin={...gjAll(),tpl:{...(gjAll().tpl||{}),[g]:d}}; u.gjDraft=null; gjSaving('w:'+g,'단톡방 입장 안내 문구를 저장했습니다'); return false; }
    case 'gjkey': { const ta=document.getElementById('gjbody'); if(!ta) return false; const k=`{${el.dataset.k}}`, s=ta.selectionStart??ta.value.length, e=ta.selectionEnd??s; ta.value=ta.value.slice(0,s)+k+ta.value.slice(e); gjPvUpdate(); ta.focus(); ta.selectionStart=ta.selectionEnd=s+k.length; return false; }
    case 'gjsend': { if(!gjUrlOk(gjCfg(g).url)){ toast('방 주소를 먼저 저장해 주세요'); return false; }
      smsBrSend(gjPicked(g).map(x=>({key:`gj:${g}:${x.t.id}`,name:x.t.name,phone:digits(mobileOf(x.t.phone)),title:'단톡방 입장 안내',body:gjText(x,g)})),`${g==='out'?'학교밖':'학교'} 강사 단톡방 입장 안내`); return false; }
    case 'gjsheet': gjSheet(); return false;
    case 'gjind': if(!gjUrlOk(gjCfg(g).url)){ toast('방 주소를 먼저 저장해 주세요'); return false; } gjIndSend(); return false;
    case 'gjindsheet': gjIndSheet(); return false;
    case 'gjmark': { const P=gjPicked(g); if(!P.length) return false; if(!confirm(`선택한 ${P.length}명을 「보냄」으로 기록할까요?\n문자를 실제로 보낸 경우에만 기록해 주세요.`)) return false; gjMark(g,P.map(x=>x.t.id)); toast(`${P.length}명을 보낸 것으로 기록했습니다`); return true; }
  } }
