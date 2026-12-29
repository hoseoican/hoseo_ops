
/* ===== 강사 운영 공지 단톡방(오픈그룹톡방) 입장 안내 문자 (11.370) · 입장 확인 · 다시 안내 (11.560) =====
   검토 · 매칭 → 강사 안내 → 「단톡방 입장 안내」 칸. 이 대학(MY_ORG)이 배치 확정한 학급의 주강사 · 보조강사만.
   방 구성(slot.one): 방 하나(g = 'all', 학교 · 학교밖 강사를 한 명단으로) 또는 학교 / 학교밖 따로(g = 'sc' | 'out', 두 곳 모두 배치된 강사는 칸마다 따로 받음).
     따로 정하지 않았으면 두 칸의 방 주소가 같을 때 방 하나로 봄. 방 하나는 예전 두 칸의 기록을 합쳐 읽고(gjCfg), 새 기록은 slot.all 에 씀
   S.gjoin.slot[사업:시기:대학][g] = {url, code, log:{강사id:['12/14 10:20', …](보낸 때마다 한 줄 = 차수)}, sent:{강사id:'12/14 10:20'}(11.560 전 기록 · 읽기만), join · nick · chk(입장 확인 = 337)}
   문구 = S.gjoin.tpl[g](1차 입장 안내) · tpl2[g](2차부터 다시 안내: 보낸 적이 있고 입장이 확인되지 않은 강사에게)
   S.ops 에 두지 않음: ops 는 학교 · 공개 화면에도 내려가서 방 주소가 새어 나감. gjoin 은 관리자만 받는 설정 칸
   선택 · 걸러 보기 = S.ui.gjG(칸) · gjF(due 안내 전 · no 미입장 · in 입장) · gjR(주 · 보조) · gjSel · gjQ · gjEdK(고치는 문구 '' | 're') */
const GJ_G = [['sc','학교 수업 강사'],['out','학교밖 수업 강사']];
const GJ_TPL_OLD = '[충남 1권역 앵커늘봄] {강사명} 강사님, 안녕하세요.\n{시즌} {운영대학} 운영 {구분} 수업 강사 공지방(카카오톡 오픈채팅) 입장 안내드립니다.\n\n■ 입장 주소: {입장주소}\n■ 참여 코드: {참여코드}\n■ 프로필 이름: {프로필이름}\n\n출강 일정, 휴강 · 변경 공지, 서류 안내 등 운영 공지를 이 방에서 드립니다. 꼭 입장해 주세요.\n\n문의. {문의처}';
const GJ_TPL_DEF = '[충남 1권역 앵커늘봄] {강사명} 강사님, 안녕하세요.\n{시즌} {운영대학} 운영 {구분} 수업 강사 공지방(카카오톡 오픈채팅) 입장 안내드립니다.\n\n■ 입장 주소: {입장주소}\n■ 참여 코드: {참여코드}\n■ 프로필 이름: {프로필이름}\n※ 입장할 때 오픈채팅 프로필 이름을 꼭 본명(위 형식)으로 설정해 주세요. 별명으로 들어오면 강사 확인이 어렵습니다.\n\n출강 일정, 휴강 · 변경 공지, 서류 안내 등 운영 공지를 이 방에서 드립니다. 꼭 입장해 주세요.\n\n문의. {문의처}';
const GJ_TPL2_DEF = '[충남 1권역 앵커늘봄] {강사명} 강사님, 안녕하세요.\n{시즌} {운영대학} 운영 {구분} 수업 강사 공지방(카카오톡 오픈채팅) 입장이 아직 확인되지 않아 다시 안내드립니다. ({차수}차 안내)\n\n■ 입장 주소: {입장주소}\n■ 참여 코드: {참여코드}\n■ 프로필 이름: {프로필이름}\n※ 이미 입장하셨다면 오픈채팅 프로필 이름을 본명(위 형식)으로 바꿔 주세요. 별명으로는 입장 확인이 되지 않습니다.\n\n출강 일정, 휴강 · 변경 공지, 서류 안내 등 운영 공지를 이 방에서 드립니다. 꼭 입장해 주세요.\n\n문의. {문의처}';
const GJ_KEYS = ['강사명','시즌','운영대학','구분','입장주소','참여코드','프로필이름','문의처'];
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
const gjSlotV = () => (gjAll().slot||{})[gjSlot()]||{};
const gjOne = () => { const s=gjSlotV(); if(s.one!=null) return !!s.one; const a=(s.sc||{}).url, b=(s.out||{}).url; return !!(a&&a===b); };
const gjG = () => gjOne()?'all':(S.ui.gjG==='out'?'out':'sc');
const gjGW = g => g==='out'?'학교밖':g==='sc'?'학교':'';                 /* 칸 이름(방 하나면 빈 글자) */
const gjGL = g => (gjGW(g)?gjGW(g)+' 수업 ':'')+'강사';
const gjLogOf = (c,id) => { const L=(c.log||{})[id]; return L&&L.length?L:((c.sent||{})[id]?[(c.sent||{})[id]]:[]); };
/* 방 하나(all)로 읽기: 주소 · 참여 코드는 all 에 저장한 것(없으면 학교 → 학교밖 칸), 보낸 기록은 강사마다 all · 학교 · 학교밖 중 가장 긴 것
   (두 칸에서 한 번씩 받은 1차를 2번으로 세지 않음), 입장 기록 · 프로필 지정은 all 에 쓴 적이 있으면 그것만(취소한 것이 되살아나지 않게) */
let GJ_MEMO = null;
function gjCfg(g){ const s=gjSlotV(); if(g!=='all') return s[g]||{};
  if(GJ_MEMO&&GJ_MEMO.s===s) return GJ_MEMO.v;
  const a=s.all||{}, sc=s.sc||{}, out=s.out||{}, src=a.url!=null?a:(sc.url?sc:out), log={}, sent={};
  new Set([a,sc,out].flatMap(c=>[...Object.keys(c.sent||{}),...Object.keys(c.log||{})])).forEach(id=>{ const A=gjLogOf(a,id), B=gjLogOf(sc,id), C=gjLogOf(out,id), L=A.length?A:(B.length>=C.length?B:C); if(L.length){ log[id]=L; sent[id]=L[L.length-1]; } });
  const v={...a,url:src.url||'',code:src.code||'',sent,log,join:a.join||{...(out.join||{}),...(sc.join||{})},nick:a.nick||{...(out.nick||{}),...(sc.nick||{})}};
  GJ_MEMO={s,v}; return v; }
const gjTplOf = (k,g) => { const T=gjAll()[k]||{}; return T[g]||(g==='all'?T.sc:'')||''; };
const gjTpl = g => { const t=gjTplOf('tpl',g); return t&&t!==GJ_TPL_OLD?t:GJ_TPL_DEF; };
const gjTpl2 = g => gjTplOf('tpl2',g)||GJ_TPL2_DEF;
/* 이 대학 · 이 시기 · 배치 확정 학급의 강사 (주강사 · 확정된 보조강사). g = 'all' 이면 학교 · 학교밖 모두 */
function gjList(g){ const by=new Map(), O=g==='out';
  S.rows.filter(r=>mine(r)&&r.status==='final'&&(g==='all'||isOut(r)===O)&&rowSeason(r)===curSK()&&rowBiz(r)===curBiz()).forEach(r=>[[r.inst,'주강사'],[r.asstPend?'':r.asst,'보조강사']].forEach(([id,role])=>{
    if(!id) return; const t=S.instructors.find(x=>x.id===id); if(!t) return; if(!by.has(id)) by.set(id,{t,items:[],roles:new Set()}); const e=by.get(id); e.items.push({r,role}); e.roles.add(role); }));
  return [...by.values()].map(x=>({...x,role:x.roles.has('주강사')?'주강사':'보조강사',items:x.items.sort((a,b)=>String(a.r.start).localeCompare(String(b.r.start))||shortSch(a.r.school).localeCompare(shortSch(b.r.school),'ko'))}))
    .sort((a,b)=>a.t.name.localeCompare(b.t.name,'ko')); }
const gjLog = (g,tid) => gjLogOf(gjCfg(g),tid);
const gjSent = (g,tid) => { const L=gjLog(g,tid); return L.length?L[L.length-1]:''; };
const gjJoin = (g,tid) => (gjCfg(g).join||{})[tid]||null;
/* 강사 상태: pre 안내 전 · no 미입장(안내했는데 입장이 확인되지 않음) · left 나감 · in 입장 */
const gjSt = (g,x) => { const j=gjJoin(g,x.t.id); return j?(j.left?'left':'in'):(gjSent(g,x.t.id)?'no':'pre'); };
const gjStep = (g,x) => gjLog(g,x.t.id).length+1;                          /* 지금 보내면 몇 차 */
const gjRe = (g,x) => gjStep(g,x)>1&&gjSt(g,x)!=='in';                      /* 다시 안내 문구를 받을 강사 */
function gjStat(g){ const o={n:0,pre:0,no:0,left:0,in:0,sent:0}; gjList(g).forEach(x=>{ o.n++; o[gjSt(g,x)]++; if(gjSent(g,x.t.id)) o.sent++; }); o.chk=!!(gjCfg(g).chk||o.in||o.left); return o; }
const gjOn = (g,x) => { const v=(S.ui.gjSel||{})[g+':'+x.t.id]; return v!=null?v:gjSt(g,x)==='pre'; };
const gjKind = g => g!=='all'?gjGW(g):(GJ_G.filter(([k])=>gjList(k).length).map(([k])=>gjGW(k)).join(' · ')||'학교');
function gjText(x,g,tpl,step){ const c=gjCfg(g), n=step||gjStep(g,x), re=step?step>1:gjRe(g,x), v={강사명:x.t.name,시즌:season().name,운영대학:MY_ORG,구분:gjKind(g),입장주소:c.url||'(입장 주소)',참여코드:c.code||'',차수:String(n),
    프로필이름:`${x.t.name} · ${shortSch((x.items[0]||{}).r?x.items[0].r.school:'')}`,문의처:[smsWho(),smsTel()].filter(Boolean).join(' ')};
  let s=String(tpl||(re?gjTpl2(g):gjTpl(g))); if(!c.code) s=s.replace(/^[^\n]*\{참여코드\}[^\n]*\n?/m,'');
  return s.replace(/\{([^{}]+)\}/g,(m,k)=>k in v?v[k]:m).replace(/\n{3,}/g,'\n\n').trim(); }
const gjNow = () => { const t=new Date(); return `${t.getMonth()+1}/${t.getDate()} ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}`; };
/* 보낸 것으로 기록(문자 화면 전송 · 엑셀 받기). 시기마다 따로 남고, 보낼 때마다 log 에 한 줄씩 쌓여 차수가 됨(같은 시각 기록은 한 번만).
   sent(마지막 보낸 때)는 11.560 전 기록을 읽을 때만 쓰고 새로 쓰지 않음(같은 내용을 두 번 저장하지 않게). 보낸 강사는 선택에서 빠짐(같은 사람에게 거듭 보내지 않게) */
function gjMark(g,ids,at){ const st=at||gjNow(), c=gjCfg(g), log={...(c.log||{})}, M={...(S.ui.gjSel||{})};
  ids.forEach(id=>{ const L=gjLogOf(c,id); log[id]=L[L.length-1]===st?L:[...L,st]; M[g+':'+id]=false; }); S.ui.gjSel=M; gjPut(g,{log}); save(); }
function gjPut(g,patch){ const A=gjAll(), all={...(A.slot||{})}, slot={...(all[gjSlot()]||{})}; slot[g]={...(slot[g]||{}),...patch}; all[gjSlot()]=slot; gjSet({...A,slot:all}); }
const gjPutSlot = patch => { const A=gjAll(), all={...(A.slot||{})}; all[gjSlot()]={...(all[gjSlot()]||{}),...patch}; gjSet({...A,slot:all}); };
/* gjoin 은 설정 시트의 한 칸(5만 자 한도)에 모든 사업 · 시기 것이 함께 들어감. 4만 자를 넘으면 지금 보는 시기가 아닌 칸을 오래된 해부터 지워 3만 자 밑으로 줄임
   (지난 시기의 방 주소 · 보낸 기록 · 입장 기록. 저장이 통째로 실패하는 것을 막음) */
function gjSet(next){ const size=o=>JSON.stringify(o).length; let n=0;
  if(size(next)>40000){ const cur=gjSlot(), sk=curSK(), yr=k=>+((k.split(':')[1]||'').match(/\d{4}/)||[9999])[0], slot={...(next.slot||{})};
    Object.keys(slot).filter(k=>k!==cur&&k.split(':')[1]!==sk).sort((a,b)=>yr(a)-yr(b)||a.localeCompare(b)).some(k=>{ delete slot[k]; n++; return size({...next,slot})<30000; }); next={...next,slot}; }
  S.gjoin=next; if(n) toast(`지난 시기의 단톡방 안내 기록 ${n}칸을 정리했습니다 (저장 한도)`); }
/* 저장 단추: 「저장 중…」을 보이다가 서버 저장이 끝나면 「저장됨」 */
function gjSaving(key,msg,after){ S.ui.gjBusy=key; render(); save(); const t0=Date.now();
  const done=()=>{ S.ui.gjBusy=''; S.ui.gjDone=key; if(after) after(); render(); toast(msg); setTimeout(()=>{ if(S.ui.gjDone===key){ S.ui.gjDone=''; render(); } },2500); };
  const wait=()=>{ const busy=(typeof saving!=='undefined'&&saving)||(typeof dirtyPayload==='function'&&dirtyPayload()); if(busy&&Date.now()-t0<15000) setTimeout(wait,300); else done(); };
  setTimeout(wait,400); }
const gjBtnLab = (key,lab) => S.ui.gjBusy===key?'저장 중…':S.ui.gjDone===key?'저장됨':lab;
const gjUrlOk = v => /^https?:\/\/\S+$/i.test(String(v||'').trim());
function gjEditor(g){ const u=S.ui, re=u.gjEdK==='re', d=u.gjDraft!=null?u.gjDraft:(re?gjTpl2(g):gjTpl(g)), x=gjList(g)[0], st=re?Math.max(2,x?gjStep(g,x):2):1;
  return `<div class="stack" style="gap:10px"><div class="row" style="gap:8px;flex-wrap:wrap"><b>${gjGL(g)} 단톡방 ${re?'다시 안내':'입장 안내'} 문구</b>
    <span class="seg" role="group" aria-label="고칠 문구"><button class="${re?'':'on'}" data-act="gjedk" data-v="" aria-pressed="${!re}">입장 안내 (1차)</button><button class="${re?'on':''}" data-act="gjedk" data-v="re" aria-pressed="${re}">다시 안내 (2차부터)</button></span>
    <span style="flex:1"></span><button class="btn sm" data-act="gjwords">닫기</button></div>
   ${re?'<div class="small muted">안내를 받았는데 입장이 확인되지 않은 강사에게 2차부터 이 문구로 보냅니다.</div>':''}
   <div class="gjed">
    <div class="stack" style="gap:8px"><textarea id="gjbody" rows="13" style="width:100%;font-family:inherit" aria-label="문구">${esc(d)}</textarea>
     <div class="small">${(re?[...GJ_KEYS,'차수']:GJ_KEYS).map(k=>`<button class="chip" data-act="gjkey" data-k="${k}" title="커서 위치에 넣기">{${k}}</button>`).join(' ')}</div>
     <div class="small muted">참여 코드를 비워 두면 {참여코드}가 든 줄은 빠집니다.</div></div>
    <div class="stack" style="gap:6px"><div class="small"><b>미리 보기</b> ${x?`<span class="muted">${esc(x.t.name)} 강사${re?` · ${st}차 안내`:''}</span>`:'<span class="muted">배치 확정된 강사가 생기면 실제 내용으로 보입니다</span>'}</div>
     <pre id="gjpv" style="white-space:pre-wrap;overflow-wrap:anywhere;background:var(--sunk);border-radius:8px;padding:10px;margin:0;font-family:inherit;font-size:13px;min-height:200px">${esc(x?gjText(x,g,d,st):'')}</pre></div></div>
   <div class="row"><button class="btn pri" data-act="gjwsave" ${u.gjBusy?'disabled':''}>${gjBtnLab('w:'+g,'문구 저장')}</button><button class="btn" data-act="gjwdef">기본 문구로 되돌리기</button></div></div>`; }
function gjPvUpdate(){ const g=gjG(), re=S.ui.gjEdK==='re', ta=document.getElementById('gjbody'), pv=document.getElementById('gjpv'), x=gjList(g)[0]; if(!ta) return; S.ui.gjDraft=ta.value; if(pv&&x) pv.textContent=gjText(x,g,ta.value,re?Math.max(2,gjStep(g,x)):1); }
/* 걸러 보기: 상태(안내 전 · 미입장 · 입장) · 역할 · 찾기. 목록과 「보이는 강사 모두 선택」이 같이 씀 */
const gjFit = g => { const u=S.ui, f=u.gjF||'', rf=u.gjR||'', q=String(u.gjQ||'').replace(/\s/g,'');
  return x=>{ const s=gjSt(g,x); return (f==='due'?s==='pre':f==='no'?(s==='no'||s==='left'):f==='in'?s==='in':true)&&(!rf||x.roles.has(rf))&&(!q||[x.t.name,...x.items.map(i=>i.r.school)].join(' ').replace(/\s/g,'').includes(q)); }; };
/* 방 카드: 배치 강사 · 학급 수와 입장 현황(막대 = 입장 · 미입장, 나머지는 안내 전). 방 하나면 고를 것이 없어 단추가 아님 */
function gjCard(k,l,g,one){ const X=gjList(k), s=gjStat(k), rows=new Set(X.flatMap(x=>x.items.map(i=>i.r.id))).size, pct=v=>s.n?Math.round(v/s.n*1000)/10:0, no=s.no+s.left;
  const top=`${esc(orgShort(MY_ORG)||MY_ORG)} 배치 · 강사 ${s.n}명 · 학급 ${rows}${gjUrlOk(gjCfg(k).url)?'':' · 방 주소 없음'}`;
  const st=!s.n?'':`<span class="gjc-st">${(s.chk?[`입장 <b>${s.in}</b>`,`미입장 <b>${no}</b>`,s.pre?`안내 전 <b>${s.pre}</b>`:'']:[s.sent?`안내함 <b>${s.sent}</b>`:'',s.pre?`안내 전 <b>${s.pre}</b>`:'','입장 확인 전']).filter(Boolean).join(' · ')}</span>`;
  const bar=s.n&&s.chk?`<span class="gjc-bar" aria-hidden="true"><i class="in" style="width:${pct(s.in)}%"></i><i class="no" style="width:${pct(no)}%"></i></span>`:'';
  const inner=`<b>${l}</b><span>${top}</span>${bar}${st}`;
  return one?`<div class="gjc on one">${inner}</div>`:`<button class="gjc ${k===g?'on':''}" data-act="gjg" data-v="${k}" aria-pressed="${k===g}">${inner}</button>`; }
function gjBody(){ const u=S.ui, one=gjOne(), g=gjG(), L=gjList(g), c=gjCfg(g), f=['due','no','in'].includes(u.gjF)?u.gjF:'', rf=u.gjR||'';
  const other=g==='all'?new Set():new Set(gjList(g==='out'?'sc':'out').map(x=>x.t.id));
  const sh=L.filter(gjFit(g)), P=L.filter(x=>gjOn(g,x)), PP=P.filter(x=>mobileOf(x.t.phone)), pn=PP.length, ok=gjUrlOk(c.url), allOn=sh.length&&sh.every(x=>gjOn(g,x));
  const mode=`<div class="gjmode"><span class="small muted" id="gjmode-l">방 구성</span><span class="seg" role="group" aria-labelledby="gjmode-l"><button class="${one?'on':''}" data-act="gjroom" data-v="1" aria-pressed="${one}" ${u.gjBusy?'disabled':''}>방 하나</button><button class="${one?'':'on'}" data-act="gjroom" data-v="0" aria-pressed="${!one}" ${u.gjBusy?'disabled':''}>학교 · 학교밖 따로</button></span><span class="small muted">${u.gjBusy==='m'?'저장 중…':one?'학교 · 학교밖 수업 강사가 같은 방에 들어옵니다.':'학교 수업 강사와 학교밖 수업 강사의 방이 따로입니다.'}</span></div>`;
  const cards=one?gjCard('all','전체 강사 · 방 하나',g,true):GJ_G.map(([k,l])=>gjCard(k,l,g,false)).join('');
  const link=`<div class="gjlk"><label class="f">${gjGL(g)} 오픈그룹톡방 주소<input id="gj-url" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https:&#47;&#47;open.kakao.com/o/…" value="${esc(c.url||'')}"></label>
    <label class="f">참여 코드<input id="gj-code" autocomplete="off" spellcheck="false" placeholder="없으면 비워 두세요" value="${esc(c.code||'')}"></label>
    <button class="btn" data-act="gjsave" ${u.gjBusy?'disabled':''}>${gjBtnLab('l:'+g,'저장')}</button></div>
    ${ok?'':`<div class="notice warn small">방 주소를 넣고 저장해야 문자를 보낼 수 있습니다.</div>`}`;
  const dis=ok&&pn?'':'disabled';
  const more=`<details class="gjmore"><summary class="btn sm">다른 방법</summary><div class="gjmore-m" role="menu">
     <button role="menuitem" data-act="gjsend" ${dis} title="i-ONE 「메시지전송(문자)」 화면에 1명씩 채웁니다">1명씩 보내기</button>
     <button role="menuitem" data-act="gjindsheet" ${dis} title="i-ONE 「개별메시지/사진 문자발송」 업로드 양식">개별 문자 엑셀 받기</button>
     <button role="menuitem" data-act="gjsheet" ${ok&&P.length?'':'disabled'}>문자 엑셀 받기 · ${smsForm()?esc(myOrgS())+' 양식':'기본 양식'}</button>
     <hr><button role="menuitem" data-act="gjmark" ${P.length?'':'disabled'}>선택 ${P.length}명 보낸 것으로 기록</button></div></details>`;
  /* 보낼 문구가 사람마다 다름: 처음(1차)은 입장 안내, 보낸 적이 있고 입장이 확인되지 않았으면 다시 안내(2차 · 3차 …) */
  const steps={}; let nRe=0, nIn=0; PP.forEach(x=>{ const k=gjStep(g,x); if(gjRe(g,x)){ nRe++; steps[k]=(steps[k]||0)+1; } else if(k>1) nIn++; });
  const n1=pn-nRe-nIn, sendLab=!nRe?`선택 ${pn}명 개별 문자 보내기`:nRe===pn?`선택 ${pn}명 다시 안내 보내기`:`선택 ${pn}명 안내 보내기`;
  const sum=nRe||nIn?`<div class="gjsum small"><b>선택 ${pn}명</b> ${[n1?`1차 안내 ${n1}명`:'',...Object.keys(steps).sort((a,b)=>a-b).map(k=>`${k}차 안내 ${steps[k]}명`),nIn?`이미 입장한 강사 ${nIn}명`:''].filter(Boolean).join(' · ')}</div>`:'';
  const bar=ntBar('',ntEditBtn('gjwords',!!u.gjEd,'문구 수정'),more,`<button class="btn sm pri" data-act="gjind" ${dis} title="강사마다 다른 내용을 i-ONE 「개별메시지/사진 문자발송」으로 한 번에 보냅니다">${sendLab}</button>`,sum);
  const N={due:0,no:0,in:0,'주강사':0,'보조강사':0}; L.forEach(x=>{ const s=gjSt(g,x); N[s==='pre'?'due':s==='in'?'in':'no']++; x.roles.forEach(r=>{ N[r]++; }); });
  const chips=ntChip('gjf','data-v=""',!f,'전체',L.length)+ntChip('gjf','data-v="due"',f==='due','안내 전',N.due)+ntChip('gjf','data-v="no"',f==='no','미입장',N.no)+ntChip('gjf','data-v="in"',f==='in','입장',N.in)
    +'<span class="gjsep" aria-hidden="true"></span>'+ntChip('gjr','data-v="주강사"',rf==='주강사','주강사',N['주강사'])+ntChip('gjr','data-v="보조강사"',rf==='보조강사','보조강사',N['보조강사']);
  const sel=ntSel(P.length,'명',`<button class="lnk" data-act="gjsel" data-v="due">안내 전만</button><button class="lnk" data-act="gjsel" data-v="no" ${N.no?'':'disabled'}>미입장만</button><button class="lnk" data-act="gjsel" data-v="all">모두</button><button class="lnk" data-act="gjsel" data-v="none">해제</button>`);
  const row=x=>{ const o=gjOn(g,x), id=x.t.id, LG=gjLog(g,id), s=gjSt(g,x), j=gjJoin(g,id)||{}, ph=mobileOf(x.t.phone), nm=esc(x.t.name), tip=j.nick?` title="프로필 「${esc(j.nick)}」"`:'';
    const sent=LG.length?`<span class="gjn" title="${esc(LG.map((t,i)=>`${i+1}차 ${t}`).join(' · '))}"><b>${LG.length}차</b> ${esc(LG[LG.length-1])}</span>`:'<span class="gjs pre">안내 전</span>';
    const join=s==='in'?`<span class="gjs in"${tip}>입장${j.at?' '+esc(j.at):''}${j.by==='hand'?' · 직접 확인':''}</span>`:s==='left'?`<span class="gjs out"${tip}>나감${j.left&&j.left!=='?'?' '+esc(j.left):''}</span>`:s==='no'?'<span class="gjs no">미입장</span>':'<span class="muted gjw-only">-</span><span class="gjs pre gjn-only">안내 전</span>';
    const act=`<button class="lnk gja" data-act="${s==='in'?'gjinx':'gjin'}" data-v="${esc(id)}" aria-label="${nm} 강사 ${s==='in'?'입장 표시 취소':'입장 표시'}" ${u.gjBusy?'disabled':''}>${gjBtnLab('j:'+id,s==='in'?'취소':'입장 표시')}</button>`;
    return `<tr class="${o?'':'muted'}"><td><input type="checkbox" data-act="gjone" data-v="${esc(id)}" ${o?'checked':''} aria-label="${nm} 받는 사람"></td>
     <td class="nowrap gj-nm"><b>${nm}</b>${other.has(id)?` <span class="gjalso">${g==='out'?'학교':'학교밖'}도 배치</span>`:''}</td>
     <td class="nowrap">${[...x.roles].sort().reverse().map(r=>`<span class="gjr ${r==='주강사'?'m':'a'}">${r}</span>`).join(' ')}</td>
     <td class="mono small nowrap">${ph?esc(fmtPhone(ph)):'<span class="lv-crit">휴대폰 없음</span>'}</td>
     <td class="small gj-cls">${x.items.map(({r})=>`<div>${g==='all'&&isOut(r)?'<span class="gjalso">학교밖</span> ':''}${esc(shortSch(r.school))} ${esc(clsName(r))} · ${esc((prog(r.prog)||{}).name||'')}</div>`).join('')}</td>
     <td class="nowrap small gjc-sent">${sent}</td>
     <td class="nowrap small"><span class="gjjc">${join}${act}</span>${LG.length?`<span class="gjn gjn-in">${LG.length}차 · ${esc(LG[LG.length-1])}</span>`:''}</td></tr>`; };
  const x0=sh.find(x=>gjOn(g,x))||sh[0]||L[0], re0=!!x0&&gjRe(g,x0);
  return `<div class="gjw">
   ${mode}<div class="gjcs">${cards}</div>
   <div class="gjg"><div class="stack gjmain" style="gap:10px;min-width:0">
    ${link}${L.length?gjkPanel(g):''}${bar}${ntEd(u.gjEd?gjEditor(g):'')}${ntFl(chips,ntQ('gj-q',u.gjQ,'강사 · 학교 찾기…'),sel)}
    ${L.length?`<div class="tw" style="max-height:480px;overflow:auto"><table class="noenh gjt"><thead><tr><th style="width:30px"><input type="checkbox" data-act="gjshown" data-v="${allOn?'none':'all'}" ${allOn?'checked':''} aria-label="보이는 강사 모두 선택"></th><th>강사</th><th>역할</th><th>휴대폰</th><th>배치 학급 (${esc(orgShort(MY_ORG)||MY_ORG)})</th><th class="gjc-sent">안내</th><th><span class="gjn-only">안내 · </span>입장</th></tr></thead>
      <tbody>${sh.length?sh.map(row).join(''):'<tr><td colspan="7" class="muted">조건에 맞는 강사가 없습니다.</td></tr>'}</tbody></table></div>`
     :`<div class="panel muted">${gjGW(g)?gjGW(g)+' 수업에 ':''}배치 확정된 강사가 아직 없습니다.</div>`}
    <div class="small muted">${one?'학교 · 학교밖 수업 강사를 한 명단으로 봅니다.':'학교 · 학교밖에 모두 배치된 강사는 두 칸에 모두 나오고, 칸마다 그 방 주소로 따로 받습니다.'} 다른 대학이 배치한 학급은 넣지 않습니다.</div></div>
   <aside class="gjpv" aria-label="문자 미리 보기"><h3>미리 보기${x0?` · ${esc(x0.t.name)}`:''}${re0?` <span class="gjs no">${gjStep(g,x0)}차 안내</span>`:''}</h3><pre>${x0?esc(gjText(x0,g)):'배치 확정된 강사가 생기면 실제 내용으로 보입니다.'}</pre></aside></div></div>`; }
function gjPicked(g){ return gjList(g).filter(x=>gjOn(g,x)); }
const gjJobs = g => gjPicked(g).map(x=>({key:`gj:${g}:${x.t.id}`,name:String(x.t.name||'').replace(/\s+/g,''),phone:digits(mobileOf(x.t.phone)),title:'단톡방 입장 안내',body:gjText(x,g)})).filter(j=>/^01\d{8,9}$/.test(j.phone)&&j.body);
function gjIndSend(){ const g=gjG(), jobs=gjJobs(g); if(!jobs.length){ toast('휴대폰 번호가 있는 받는 사람이 없습니다'); return; } if(!smsIndOk(jobs)) return;
  if(!SMS_BR.on||!/^0\.([2-9]|\d{2,})\./.test(SMS_BR.ver||'')){ S.ui.smsBrDlg=true; render(); smsBrPing(); if(SMS_BR.on) toast('문자 보내기 스크립트를 0.2.0 이상으로 업데이트해 주세요'); return; }
  const b64=XLSX.write(smsIndBook(jobs),{bookType:'xlsx',type:'base64',bookSST:true});
  smsBrPost({type:'hs-sms-send',mode:'ind',req:'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),label:(gjGW(g)?gjGW(g)+' ':'')+'강사 단톡방 입장 안내',title:'단톡방 입장 안내',file:b64,fname:`개별문자_단톡방입장_${jobs.length}명.xlsx`,jobs:jobs.map(j=>({key:j.key,name:j.name,phone:j.phone,body:j.body}))});
  toast(`i-ONE 캠퍼스 개별 문자 화면을 엽니다 · ${jobs.length}명. 미리보기를 확인한 뒤 「전송」을 눌러 주세요`); }
function gjIndSheet(){ const g=gjG(), jobs=gjJobs(g); if(!jobs.length){ toast('휴대폰 번호가 있는 받는 사람이 없습니다'); return; } if(!smsIndOk(jobs)) return;
  const out=XLSX.write(smsIndBook(jobs),{bookType:'xlsx',type:'array',bookSST:true}), a=document.createElement('a'), d=kstNow().slice(0,10).replace(/-/g,'');
  a.href=URL.createObjectURL(new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})); a.download=`개별문자_단톡방입장_${gjGW(g)?gjGW(g)+'_':''}${jobs.length}명_${d}.xlsx`; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500);
  toast('i-ONE 「개별메시지/사진 문자발송」에 올린 뒤, 보냈으면 「보낸 것으로 기록」을 눌러 주세요'); }
async function gjSheet(){ const g=gjG(), P=gjPicked(g), ok=P.filter(x=>mobileOf(x.t.phone)), no=P.filter(x=>!mobileOf(x.t.phone)); if(!ok.length){ toast('휴대폰 번호가 있는 받는 사람이 없습니다'); return; }
  await orgNotesLoad(true); const msg={set textContent(v){ toast(v); }}, nm=`${season().name} ${gjGW(g)?gjGW(g)+' ':''}강사 단톡방 입장 안내 문자 (${ok.length}명)`;
  const mark=()=>{ gjMark(g,ok.map(x=>x.t.id)); render(); };
  if(smsForm()){ if(await sfDown(smsForm(),ok.map(x=>({phone:digits(mobileOf(x.t.phone)),name:x.t.name,body:gjText(x,g)})),nm+'_'+myOrgS()+' 양식',msg)===true) mark(); }
  else { const aoa=[['연락처','강사명','문자 내용','바이트','구분','배치 학급']].concat(ok.map(x=>{ const t=gjText(x,g), n=smsBytes(t); return [digits(mobileOf(x.t.phone)),x.t.name,t,n,smsKind(n),x.items.map(i=>shortSch(i.r.school)+' '+clsName(i.r)).join(', ')]; }));
    const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=[14,10,80,8,10,40].map(w=>({wch:w})); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'문자 발송');
    let bad=''; await saveXlsx(wb,nm+'.xlsx',{set textContent(v){ bad=v; toast(v); }}); if(!/못했|취소|쓸 수 없/.test(bad)) mark(); }
  if(no.length) toast(`휴대폰 번호가 없는 강사 ${no.length}명(${no.map(x=>x.t.name).join(', ')})은 빠졌습니다`); }
function gjAct(a,el){ const u=S.ui, g=gjG(), lab=(gjGW(g)?gjGW(g)+' ':'')+'강사 단톡방 입장 안내'; { const dd=el.closest&&el.closest('details.gjmore'); if(dd) dd.open=false; }
  if(a.startsWith('gjk')||a==='gjin'||a==='gjinx') return gjkAct(a,el,g);
  switch(a){
    case 'gjroom': { const v=el.dataset.v==='1'; if(v===gjOne()||u.gjBusy) return false;
      if(!confirm((v?'방 구성을 「방 하나」로 바꿀까요?\n학교 · 학교밖 수업 강사를 한 명단으로 보고, 지금까지 보낸 기록은 합쳐서 보입니다.':'방 구성을 「학교 · 학교밖 따로」로 바꿀까요?\n방 주소 · 보낸 기록 · 입장 기록을 칸마다 따로 봅니다. 「방 하나」에서 남긴 기록은 「방 하나」로 되돌리면 다시 보입니다.')+(GJK.P?'\n읽어 둔 대화 내용 결과는 닫힙니다.':''))) return false;
      gjkReset(); gjPutSlot({one:v}); u.gjSel={}; u.gjEd=false; u.gjDraft=null; u.gjEdK=''; u.gjF=''; gjSaving('m',`방 구성을 「${v?'방 하나':'학교 · 학교밖 따로'}」로 바꿨습니다`); return false; }
    case 'gjg': { const v=el.dataset.v==='out'?'out':'sc'; if(v===g) return false; if(!gjkLeave()) return false; u.gjG=v; u.gjSel={}; u.gjEd=false; u.gjDraft=null; u.gjEdK=''; return true; }
    case 'gjf': u.gjF=el.dataset.v||''; return true;
    case 'gjr': u.gjR=u.gjR===el.dataset.v?'':el.dataset.v; return true;
    case 'gjone': u.gjSel={...(u.gjSel||{}),[g+':'+el.dataset.v]:el.checked}; return true;
    case 'gjsel': { const M={...(u.gjSel||{})}, v=el.dataset.v; gjList(g).forEach(x=>{ const s=gjSt(g,x); M[g+':'+x.t.id]=v==='all'||(v==='due'&&s==='pre')||(v==='no'&&(s==='no'||s==='left')); }); u.gjSel=M; return true; }
    case 'gjshown': { const M={...(u.gjSel||{})}, on=el.dataset.v==='all'; gjList(g).filter(gjFit(g)).forEach(x=>{ M[g+':'+x.t.id]=on; }); u.gjSel=M; return true; }
    case 'gjsave': { const url=String((document.getElementById('gj-url')||{}).value||'').trim(), code=String((document.getElementById('gj-code')||{}).value||'').trim();
      if(url&&!gjUrlOk(url)){ toast('방 주소는 「https:」로 시작하는 카카오톡 오픈채팅 주소로 넣어 주세요'); return false; }
      const c=gjCfg(g); if(c.url&&c.url!==url&&Object.keys({...(c.sent||{}),...(c.log||{})}).length&&!confirm('이미 문자를 보낸 강사가 있습니다. 방 주소를 바꿀까요?\n바꾼 뒤에는 다시 보낼 사람을 골라 보내야 합니다.')) return false;
      gjPut(g,{url,code}); gjSaving('l:'+g,`${gjGL(g)} 단톡방 주소를 저장했습니다`); return false; }
    case 'gjwords': u.gjEd=!u.gjEd; u.gjDraft=null; u.gjEdK=u.gjEd&&gjPicked(g).some(x=>gjRe(g,x))?'re':''; return true;
    case 'gjedk': { const v=el.dataset.v==='re'?'re':''; if(v===(u.gjEdK||'')) return false; const cur=u.gjEdK==='re'?gjTpl2(g):gjTpl(g);
      if(u.gjDraft!=null&&u.gjDraft!==cur&&!confirm('고친 문구를 저장하지 않았습니다. 저장하지 않고 다른 문구로 넘어갈까요?')) return false; u.gjEdK=v; u.gjDraft=null; return true; }
    case 'gjwdef': if(!confirm('기본 문구로 되돌릴까요? 「문구 저장」을 눌러야 반영됩니다.')) return false; u.gjDraft=u.gjEdK==='re'?GJ_TPL2_DEF:GJ_TPL_DEF; return true;
    case 'gjwsave': { const re=u.gjEdK==='re', k=re?'tpl2':'tpl', d=String((document.getElementById('gjbody')||{}).value||'').trim(); if(!/\{입장주소\}/.test(d)){ toast('문구에 {입장주소}가 있어야 방 주소가 들어갑니다'); return false; }
      gjSet({...gjAll(),[k]:{...(gjAll()[k]||{}),[g]:d}}); u.gjDraft=null; gjSaving('w:'+g,`단톡방 ${re?'다시 안내':'입장 안내'} 문구를 저장했습니다`); return false; }
    case 'gjkey': { const ta=document.getElementById('gjbody'); if(!ta) return false; const k=`{${el.dataset.k}}`, s=ta.selectionStart??ta.value.length, e=ta.selectionEnd??s; ta.value=ta.value.slice(0,s)+k+ta.value.slice(e); gjPvUpdate(); ta.focus(); ta.selectionStart=ta.selectionEnd=s+k.length; return false; }
    case 'gjsend': { if(!gjUrlOk(gjCfg(g).url)){ toast('방 주소를 먼저 저장해 주세요'); return false; }
      smsBrSend(gjPicked(g).map(x=>({key:`gj:${g}:${x.t.id}`,name:x.t.name,phone:digits(mobileOf(x.t.phone)),title:'단톡방 입장 안내',body:gjText(x,g)})),lab); return false; }
    case 'gjsheet': gjSheet(); return false;
    case 'gjind': if(!gjUrlOk(gjCfg(g).url)){ toast('방 주소를 먼저 저장해 주세요'); return false; } gjIndSend(); return false;
    case 'gjindsheet': gjIndSheet(); return false;
    case 'gjmark': { const P=gjPicked(g); if(!P.length) return false; if(!confirm(`선택한 ${P.length}명을 「보냄」으로 기록할까요?\n문자를 실제로 보낸 경우에만 기록해 주세요.`)) return false; gjMark(g,P.map(x=>x.t.id)); toast(`${P.length}명을 보낸 것으로 기록했습니다`); return true; }
  } }
