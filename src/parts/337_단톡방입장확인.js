
/* ===== 단톡방 입장 확인 (11.560) =====
   검토 · 매칭 → 강사 안내 → 「단톡방 입장 안내」의 「입장 확인」 칸. 카카오톡 「대화 내용 내보내기」 파일(.txt · .csv)을 이 컴퓨터에서만 읽어
   「들어왔습니다 · 나갔습니다」 줄과 말한 사람을 모으고(gjkParse), 배치 확정 강사 이름과 맞춘다(gjkMatch). 파일 · 대화 내용은 서버에 올리지 않고
   강사별 입장 여부만 S.gjoin.slot[사업:시기:대학][g] 에 남긴다:
     join = {강사id:{at:'12/15',nick:'프로필'(파일로 확인) | by:'hand'(직접 표시),left:'12/20'(나간 날 · 모르면 '?')}} · nick = {프로필:강사id | ''(강사 아님)} · chk = {at,n,till}
   입장 기록은 더하기만 한다(파일에 없다고 지우지 않음). 파일에 나간 줄이 있으면 「나감」, 목록의 「취소」로만 지움.
   읽은 결과는 「입장 확인 반영」을 누르기 전까지 GJK(이 창에만 있는 값)에만 있음 */
const GJK = {P:null,pick:{},touch:false,g:'',name:'',room:'',saved:'',busy:false,err:'',fresh:false,snap:null};
const gjkReset = () => { Object.assign(GJK,{P:null,pick:{},touch:false,g:'',name:'',room:'',saved:'',busy:false,err:'',fresh:false,snap:null}); };
const gjkLeave = () => { if(GJK.P&&GJK.touch&&!confirm('읽어 둔 대화 내용 결과와 고른 내용을 버릴까요?')) return false; gjkReset(); return true; };
const gjkNorm = s => String(s||'').normalize('NFC').replace(/[\s\u200b-\u200d\u2060\ufeff]/g,'');
const gjkName = s => String(s||'').normalize('NFC').replace(/[\u200b-\u200d\u2060\ufeff]/g,'').replace(/\s+/g,' ').trim();
function gjkStamp(s){ const m=String(s||'').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})\D+?(오전|오후)?\s*(\d{1,2}):(\d{2})/); if(!m) return ''; let h=+m[5]; if(m[4]==='오후'&&h<12) h+=12; if(m[4]==='오전'&&h===12) h=0; return `${+m[2]}/${+m[3]} ${String(h).padStart(2,'0')}:${m[6]}`; }
/* 줄 앞의 날짜 · 시각: 안드로이드 「2026년 12월 14일 오후 2:30, 」 · 아이폰 「2026. 12. 14. 오후 2:30, 」(알림 줄은 「: 」) */
const GJK_TS = [/^(\d{4})년 (\d{1,2})월 (\d{1,2})일 (?:오전|오후) \d{1,2}:\d{2}(?:,\s*|$)/, /^(\d{4})\. (\d{1,2})\. (\d{1,2})\.? (?:(?:오전|오후) )?\d{1,2}:\d{2}(?:[,:]\s*|$)/];
const GJK_SYS = {inv:/^(.+?)님이 (.+)님을 초대(?:했|하였)습니다\.?$/, in:/^(.+?)님이 들어왔습니다/, out:/^(.+?)님이 나갔습니다/, kick:/^(?:.*?(?:님이|관리자가|방장이|부방장이) )?(.+?)님을 내보냈습니다/};
/* 대화 내용 → 프로필마다 {in 지금 방에 있음, at 들어온 날, left 나간 날, say 말한 횟수}. PC(.txt) · 휴대폰(.txt) · 맥(.csv) 양식을 줄 단위로 읽음.
   알림 줄은 「이름님이 들어왔습니다」로 시작하면 봄(오픈채팅은 뒤에 사칭 주의 · 운영정책 안내가 길게 붙음). 대화 줄([이름] [시각] · 「이름 : 」) 속 글은 보지 않음.
   말한 사람은 방에 있는 것으로 봄(프로필 이름을 바꾼 경우) */
function gjkParse(text){ const L=String(text||'').replace(/^\ufeff/,'').split(/\r\n|\r|\n/), P=new Map(); let d='', room='', saved='', ev=0;
  const md=(m,x)=>(+m)+'/'+(+x);
  const of=n=>{ n=gjkName(n); if(!n||n.length>60) return null; let o=P.get(n); if(!o){ o={in:false,at:'',left:'',say:0}; P.set(n,o); } return o; };
  const join=n=>{ const o=of(n); if(o){ o.in=true; o.at=d; o.left=''; ev++; } };
  const out=n=>{ const o=of(n); if(o){ o.in=false; o.left=d; ev++; } };
  const say=n=>{ const o=of(n); if(o){ o.say++; if(!o.in){ o.in=true; o.left=''; } ev++; } };
  const sys=t=>{ let m; if((m=t.match(GJK_SYS.inv))){ say(m[1]); m[2].split(/님(?:,\s*|과\s+|와\s+)/).forEach(join); return true; }
    if((m=t.match(GJK_SYS.in))){ join(m[1]); return true; } if((m=t.match(GJK_SYS.out))){ out(m[1]); return true; } if((m=t.match(GJK_SYS.kick))){ out(m[1]); return true; } return false; };
  for(let i=0;i<L.length;i++){ const s=L[i].trim(); if(!s) continue; let m;
    if(i<6){ if((m=s.match(/^저장한 날짜\s*:\s*(.+)$/))){ saved=gjkStamp(m[1]); continue; } if((m=s.match(/^(.*?)( 님과)? 카카오톡 대화$/))){ room=m[2]?gjkName(m[1]):gjkName(m[1]).replace(/\s\d+$/,''); continue; } if(/^Date,User,Message$/i.test(s)) continue; }
    if((m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2}) \d{1,2}:\d{2}(?::\d{2})?,"((?:[^"]|"")*)","(.*)$/))){ d=md(m[2],m[3]); if(!sys(m[5].replace(/"\s*$/,'').replace(/""/g,'"').trim())) say(m[4].replace(/""/g,'"')); continue; }
    if((m=s.match(/^-+\s*(\d{4})년 (\d{1,2})월 (\d{1,2})일[^-]*-+$/))||(m=s.match(/^(\d{4})년 (\d{1,2})월 (\d{1,2})일(?: \S요일| (?:오전|오후) \d{1,2}:\d{2})?$/))){ d=md(m[2],m[3]); continue; }
    let rest=s, ts=false; for(const re of GJK_TS){ if((m=rest.match(re))){ d=md(m[2],m[3]); rest=rest.slice(m[0].length); ts=true; break; } }
    if((m=rest.match(/^\[(.+?)\] \[(?:오전|오후) \d{1,2}:\d{2}\](?: |$)/))){ say(m[1]); continue; }
    if(ts){ const c=rest.indexOf(' : '), k=rest.search(/님이 들어왔습니다|님이 나갔습니다|님을 내보냈습니다|님을 초대/); if(c>0&&(k<0||c<k)){ say(rest.slice(0,c)); continue; } }
    sys(rest); }
  return {ok:ev>0,room,saved,till:d,P}; }
/* 파일 글자 읽기: UTF-8(카카오톡 기본) → 안 맞으면 EUC-KR, 앞 표시가 있으면 UTF-16 */
async function gjkRead(file){ const b=new Uint8Array(await file.arrayBuffer()); if(b[0]===0xFF&&b[1]===0xFE) return new TextDecoder('utf-16le').decode(b); if(b[0]===0xFE&&b[1]===0xFF) return new TextDecoder('utf-16be').decode(b);
  try{ return new TextDecoder('utf-8',{fatal:true}).decode(b); }catch(e){ try{ return new TextDecoder('euc-kr').decode(b); }catch(_){ return new TextDecoder('utf-8').decode(b); } } }
/* 프로필 ↔ 강사 맞추기. 프로필에서 이름을 뺀 나머지가 배치 학교 이름 조각 · 흔한 꼬리말 · 숫자 · 기호뿐이어야 자동으로 맞춤
   (「홍길동 · 시험초」 「시험초 홍길동쌤」은 자동, 「홍길동 연구원」 「홍길동영」은 물어봄) */
const GJK_TAIL = ['지역아동센터','초등학교','주강사','보조강사','전문강사','강사님','선생님','teacher','방과후','티처','티쳐','강사','선생','보조','늘봄','초등','학교','센터','쌤','샘','초','님','T','t'];
function gjkFrags(x){ const o=new Set(); x.items.forEach(({r})=>{ const full=gjkNorm(r.school), sh=gjkNorm(shortSch(String(r.school||''))); [full,sh,sh.replace(/[초중고]$/,''),full.replace(/(지역아동센터|아동센터|센터|초등학교|학교)$/,'')].forEach(v=>{ if(v&&v.length>=2) o.add(v); }); }); return [...o].sort((a,b)=>b.length-a.length); }
function gjkRestOk(pn,name,x){ let r=pn.replace(name,''); gjkFrags(x).forEach(f=>{ r=r.split(f).join(''); }); GJK_TAIL.forEach(w=>{ r=r.split(w).join(''); }); return !r.replace(/[^A-Za-z가-힣]/g,''); }
const GJK_ORD = {same:0,none:1,part:2,more:3};
const GJK_WHY = {same:n=>`같은 이름 강사 ${n}명`,none:()=>'명단에 맞는 이름이 없음',part:()=>'이름 일부만 같음',more:()=>'이름은 같고 다른 글자가 있음'};
/* → hit(강사id → 맞은 프로필) · ask(물어볼 프로필: same 같은 이름 여럿 · none 없음 · part 이름이 다른 글자 속에 있음 · more 이름은 같고 다른 글자가 붙음) · skip(강사 아님으로 둔 수) */
function gjkMatch(P,L,nick){ nick=nick||{}; const byId=new Map(L.map(x=>[x.t.id,x])), names=L.map(x=>({x,n:gjkNorm(x.t.name)})).filter(o=>o.n.length>=2), hit=new Map(), ask=[]; let skip=0;
  const put=(x,p,o,how)=>{ const cur=hit.get(x.t.id); if(cur&&cur.in&&!o.in) return; hit.set(x.t.id,{p,in:o.in,at:o.at,left:o.left,how}); };
  P.forEach((o,p)=>{ const sv=nick[p]; if(sv===''){ skip++; return; } if(sv&&byId.has(sv)){ put(byId.get(sv),p,o,'nick'); return; }
    const pn=gjkNorm(p), tok=p.split(/[^0-9A-Za-z가-힣]+/).filter(Boolean);
    let C=names.filter(a=>pn===a.n||tok.includes(a.n)); const exact=C.length>0;
    if(!exact){ C=names.filter(a=>pn.includes(a.n)); C=C.filter(a=>!C.some(b=>b.n.length>a.n.length&&b.n.includes(a.n))); }
    if(C.length>1){ const S2=C.filter(a=>gjkFrags(a.x).some(f=>pn.includes(f))); if(S2.length===1) C=S2; }
    if(C.length===1&&gjkRestOk(pn,C[0].n,C[0].x)){ put(C[0].x,p,o,'name'); return; }
    if(!o.in) return;                                                    /* 이미 나간 프로필은 묻지 않음 */
    const why=C.length>1?'same':!C.length?'none':exact?'more':'part';
    ask.push({p,o,why,cand:C.map(a=>a.x.t.id),sug:why==='more'?C[0].x.t.id:''}); });
  ask.sort((a,b)=>GJK_ORD[a.why]-GJK_ORD[b.why]||a.p.localeCompare(b.p,'ko'));
  return {hit,ask,skip}; }
/* 반영하면 어떻게 되는지: F = 반영 뒤 join, n = 입장 · 새로 입장 · 미입장 · 나감 · 아직 안 고른 프로필 수 */
function gjkPlan(g){ const L=gjList(g), c=gjCfg(g), M=gjkMatch(GJK.P||new Map(),L,c.nick), F={...(c.join||{})}, byId=new Map(L.map(x=>[x.t.id,x]));
  const set=(tid,p,o)=>{ const cur=F[tid]||{}; F[tid]=o.in?{at:o.at||(cur.left?'':cur.at)||'',nick:p}:{at:cur.at||o.at||'',nick:p,left:o.left||'?'}; };
  M.hit.forEach((h,tid)=>set(tid,h.p,h)); M.ask.forEach(a=>{ const v=GJK.pick[a.p]; if(v&&byId.has(v)) set(v,a.p,a.o); });
  const n={in:0,no:0,left:0,pre:0,fresh:0,todo:M.ask.filter(a=>GJK.pick[a.p]===undefined).length};
  L.forEach(x=>{ const j=F[x.t.id], s=j?(j.left?'left':'in'):(gjSent(g,x.t.id)?'no':'pre'); n[s]++; if(s==='in'&&gjSt(g,x)!=='in') n.fresh++; });
  return {M,F,n,L,byId}; }
const GJK_ERR = {zip:['압축 파일은 읽을 수 없습니다','압축을 풀어 안에 있는 .txt 파일을 넣어 주세요.'],type:['읽을 수 없는 파일입니다','카카오톡 「대화 내용 내보내기」로 받은 .txt 파일을 넣어 주세요.'],big:['파일이 너무 큽니다 (40MB 넘음)','카카오톡에서 「텍스트만 보내기」로 다시 받아 넣어 주세요.'],
  nolog:['대화 내용에서 입장 기록을 찾지 못했습니다','이 단톡방에서 「대화 내용 내보내기」로 받은 .txt 파일인지 확인해 주세요.'],read:['파일을 읽지 못했습니다','파일을 다시 받아 넣어 주세요.']};
const GJK_HOW = ['PC 카카오톡: 단톡방 오른쪽 위 메뉴 › 대화 내용 › 대화 내보내기','휴대폰: 단톡방 메뉴 › 설정 › 대화 내용 내보내기 › 텍스트만 보내기','받은 .txt 파일을 그대로 넣습니다. 파일은 이 컴퓨터에서만 읽습니다'];
function gjkPanel(g){ const c=gjCfg(g), k=c.chk, saving=S.ui.gjBusy==='k:'+g, lock=saving||!!S.ui.gjBusy, nSkip=Object.values(c.nick||{}).filter(v=>v==='').length, on=!!GJK.P&&GJK.g===g;
  const head=`<div class="gjk-hd"><h3 id="gjk-h">입장 확인</h3>${qt(GJK_HOW)}<span class="small muted">${k?`마지막 확인 ${esc(k.at)} · 입장 ${+k.n||0}명`:'아직 입장 확인을 하지 않았습니다'}</span><span style="flex:1"></span>
     <button class="btn sm ${on?'':'gjk-go'}" id="gjk-pick" data-act="gjkpick" ${GJK.busy||lock?'disabled':''}>${GJK.busy?'읽는 중…':on?'다른 파일 넣기':'대화 내용 파일 넣기'}</button><input id="gjk-file" type="file" accept="text/*,.txt" hidden></div>`;
  const err=GJK.err&&GJK_ERR[GJK.err]?`<div class="gjk-err" role="alert"><b>${GJK_ERR[GJK.err][0]}</b><span>${GJK_ERR[GJK.err][1]}</span></div>`:'';
  if(!on) return `<section class="gjk" id="gjk" aria-labelledby="gjk-h">${head}${err}
    <p class="gjk-drop">카카오톡 「대화 내용 내보내기」 파일(.txt)을 여기에 끌어다 놓아도 됩니다. 파일은 이 컴퓨터에서만 읽고, 입장 여부만 저장합니다.</p>
    ${nSkip?`<div class="small muted">「강사 아님」으로 둔 프로필 ${nSkip}개 <button class="lnk gja" data-act="gjkre" ${lock?'disabled':''}>${gjBtnLab('r:'+g,'다시 확인')}</button></div>`:''}</section>`;
  const pl=gjkPlan(g), n=saving&&GJK.snap?GJK.snap:pl.n, A=pl.M.ask, free=pl.L.filter(x=>{ const j=pl.F[x.t.id]; return !j||!!j.left; });
  const opt=(x,v)=>`<option value="${esc(x.t.id)}" ${v===x.t.id?'selected':''}>${esc(x.t.name)} · ${esc(shortSch(String(((x.items[0]||{}).r||{}).school||'')))}</option>`;
  const tile=(cls,l,v,sub)=>`<div class="gjk-t ${cls}"><span>${l}</span><b>${v}</b><em>${sub}</em></div>`;
  const row=(a,i)=>{ const v=GJK.pick[a.p], no=v==='', C=a.cand.map(id=>pl.byId.get(id)).filter(Boolean), O=pl.L.filter(x=>!a.cand.includes(x.t.id)&&(x.t.id===v||free.includes(x)));
    return `<li class="gjk-ar ${v===undefined?'todo':''}"><div class="gjk-ap"><b>${esc(a.p)}</b><span class="small muted">${GJK_WHY[a.why](a.cand.length)}${a.o.at?` · ${esc(a.o.at)} 입장`:''}</span></div>
      <select id="gjk-s-${i}" name="gjk-s-${i}" class="gjk-sel" data-gjp="${esc(a.p)}" aria-label="프로필 ${esc(a.p)}에 맞는 강사" ${no||lock?'disabled':''}><option value="">강사 고르기…</option>${C.length?`<optgroup label="이름이 맞는 강사">${C.map(x=>opt(x,v)).join('')}</optgroup>`:''}${O.length?`<optgroup label="${C.length?'다른 강사':'입장이 확인되지 않은 강사'}">${O.map(x=>opt(x,v)).join('')}</optgroup>`:''}</select>
      <button class="btn sm" id="gjk-n-${i}" data-act="gjkno" data-gjp="${esc(a.p)}" aria-pressed="${no}" ${lock?'disabled':''}>강사 아님</button></li>`; };
  const none=!pl.M.hit.size&&!A.some(a=>GJK.pick[a.p]);
  return `<section class="gjk" id="gjk" aria-labelledby="gjk-h">${head}${err}
    <div class="gjk-res ${GJK.fresh?'fresh':''}" id="gjk-res" role="group" aria-labelledby="gjk-rt">
     <div class="gjk-rh"><b id="gjk-rt" tabindex="-1">읽은 결과</b><span class="small muted" title="${esc([GJK.room,GJK.name].filter(Boolean).join(' · '))}">${[GJK.saved?`${esc(GJK.saved)}까지의 대화`:'',GJK.room?`「${esc(GJK.room)}」`:'',esc(GJK.name)].filter(Boolean).join(' · ')}</span></div>
     <div class="gjk-ts">${tile('in','입장',n.in,n.fresh?`새로 ${n.fresh}명`:'새로 들어온 강사 없음')}${tile('no','미입장',n.no,'안내 받고 안 들어옴')}${tile('out','나감',n.left,'들어왔다 나감')}${tile('ask'+(n.todo?' todo':''),'확인 필요',n.todo,n.todo?'아래에서 강사 고르기':'고를 것 없음')}</div>
     ${none?'<div class="notice warn small">명단의 강사와 이름이 맞는 프로필이 없습니다. 다른 방의 파일이 아닌지 확인해 주세요.</div>':''}
     ${A.length?`<div class="gjk-ah"><b>프로필 확인 ${A.length}건</b><span style="flex:1"></span>${n.todo>1?`<button class="lnk gja" id="gjk-allno" data-act="gjkallno" ${lock?'disabled':''}>남은 ${n.todo}건 모두 강사 아님</button>`:''}<span class="small muted gjk-ad">맞는 강사를 고르거나 「강사 아님」을 누릅니다. 고른 내용은 기억해 다음 파일부터 묻지 않습니다.</span></div>
      <ul class="gjk-al">${A.map(row).join('')}</ul>`:''}
     <div class="gjk-ft"><span class="small muted gjk-fn">${n.todo?`고르지 않은 ${n.todo}건은 다음에 다시 묻습니다.`:'입장 기록은 더해지기만 하고, 파일에 없다고 지워지지 않습니다.'} </span>
      <button class="btn sm" id="gjk-x" data-act="gjkx" ${lock?'disabled':''}>취소</button><button class="btn sm pri" id="gjk-ok" data-act="gjkok" ${lock?'disabled':''}>${gjBtnLab('k:'+g,'입장 확인 반영')}</button></div></div></section>`; }
/* 파일 칸 accept 는 「text/*」로 둠: 「csv · xls」 글자가 들어가면 App.html 의 엑셀 기능 불러오기가 끼어듦(여기는 엑셀이 필요 없음). 고르는 칸의 속성은 data-gjp(data-p 는 프로그램 설정 칸이 씀)
   칸만 다시 그림(고르는 중에 목록 위치 · 포커스가 그대로 있게) */
function gjkPaint(fid){ const el=document.getElementById('gjk'); if(!el){ render(); return; } const id=fid||(document.activeElement&&document.activeElement.id)||'', top=(el.querySelector('.gjk-al')||{}).scrollTop||0;
  el.outerHTML=gjkPanel(gjG()); GJK.fresh=false; const al=document.querySelector('#gjk .gjk-al'); if(al) al.scrollTop=top; const f=id&&document.getElementById(id); if(f&&!f.disabled) f.focus({preventScroll:true}); }
async function gjkFile(file,drop){ if(!file||GJK.busy) return; if(S.ui.gjBusy){ toast('저장이 끝난 뒤에 다시 넣어 주세요'); return; } const g=gjG(), fail=k=>{ gjkReset(); GJK.err=k; gjkPaint('gjk-pick'); toast(GJK_ERR[k][0]); };
  if(GJK.P&&GJK.touch&&!confirm('고른 내용을 버리고 다른 파일을 읽을까요?')) return;
  if(/\.(zip|7z|egg|alz)$/i.test(file.name)) return fail('zip'); if(!/\.(txt|csv)$/i.test(file.name)&&!String(file.type||'').startsWith('text')) return fail('type'); if(file.size>40*1024*1024) return fail('big');
  gjkReset(); GJK.busy=true; gjkPaint('gjk-pick');
  let R=null; try{ R=gjkParse(await gjkRead(file)); }catch(e){ return fail('read'); }
  if(!R.ok||!R.P.size) return fail('nolog');
  Object.assign(GJK,{P:R.P,g,name:file.name,room:R.room,saved:R.saved||R.till,busy:false,err:'',pick:{},touch:false,fresh:true});
  gjkPlan(g).M.ask.forEach(a=>{ if(a.sug) GJK.pick[a.p]=a.sug; });
  const n=gjkPlan(g).n; gjkPaint(); const r=document.getElementById('gjk-rt'); if(r&&!drop) r.focus({preventScroll:true});   /* 단추로 넣었으면 결과 제목으로 포커스(키보드 · 화면 읽기), 끌어다 놓았으면 그대로 */
  toast(`대화 내용을 읽었습니다 · 입장 ${n.in}명 · 미입장 ${n.no+n.left}명${n.todo?` · 확인 필요 ${n.todo}건`:''}`); }
function gjkAct(a,el,g){ const u=S.ui, c=gjCfg(g);
  switch(a){
    case 'gjkpick': { const f=document.getElementById('gjk-file'); if(f) f.click(); return false; }
    case 'gjkno': { const p=el.dataset.gjp; GJK.pick[p]=GJK.pick[p]===''?undefined:''; GJK.touch=true; gjkPaint(el.id); return false; }
    case 'gjkallno': { const T=gjkPlan(g).M.ask.filter(x=>GJK.pick[x.p]===undefined); if(!T.length||!confirm(`고르지 않은 프로필 ${T.length}건을 모두 「강사 아님」으로 둘까요?`)) return false; T.forEach(x=>{ GJK.pick[x.p]=''; }); GJK.touch=true; gjkPaint('gjk-ok'); return false; }
    case 'gjkx': if(!gjkLeave()) return false; gjkPaint('gjk-pick'); return false;
    case 'gjkok': { if(!GJK.P||GJK.g!==g||u.gjBusy) return false; const pl=gjkPlan(g), nick={...(c.nick||{})}, no=pl.n.no+pl.n.left; Object.keys(GJK.pick).forEach(p=>{ if(GJK.pick[p]!==undefined) nick[p]=GJK.pick[p]; });
      GJK.snap=pl.n; gjPut(g,{join:pl.F,nick,chk:{at:gjNow(),n:pl.n.in,till:GJK.saved||''}});
      gjSaving('k:'+g,`입장 ${pl.n.in}명 · 미입장 ${no}명을 반영했습니다${no?' · 미입장 강사를 골라 두었습니다':''}`,()=>{ gjkReset(); const M={}; gjList(g).forEach(x=>{ const s=gjSt(g,x); M[g+':'+x.t.id]=s==='no'||s==='left'; }); u.gjSel=M; u.gjF=no?'no':''; }); return false; }
    case 'gjkre': { const n=Object.values(c.nick||{}).filter(v=>v==='').length; if(!n||u.gjBusy||!confirm(`「강사 아님」으로 둔 프로필 ${n}개를 다시 확인할까요?\n다음에 파일을 넣으면 「프로필 확인」에 다시 나옵니다.`)) return false;
      const nick={...(c.nick||{})}; Object.keys(nick).forEach(k=>{ if(nick[k]==='') delete nick[k]; }); gjPut(g,{nick}); gjSaving('r:'+g,'다음 파일부터 다시 확인합니다'); return false; }
    case 'gjin': { const id=el.dataset.v, x=gjList(g).find(y=>y.t.id===id); if(!x||u.gjBusy) return false; const t=new Date();
      if(!confirm(`${x.t.name} 강사를 「입장」으로 표시할까요?\n단톡방에 들어온 것을 직접 확인한 경우에만 표시해 주세요.`)) return false;
      gjPut(g,{join:{...(c.join||{}),[id]:{at:`${t.getMonth()+1}/${t.getDate()}`,by:'hand'}}}); gjSaving('j:'+id,`${x.t.name} 강사를 입장으로 표시했습니다`); return false; }
    case 'gjinx': { const id=el.dataset.v, x=gjList(g).find(y=>y.t.id===id), j=(c.join||{})[id]; if(!x||!j||u.gjBusy) return false; const fp=j.by!=='hand'&&j.nick;
      if(!confirm(`${x.t.name} 강사의 입장 표시를 취소할까요?`+(fp?`\n이 프로필(「${j.nick}」)은 다음 파일부터 이 강사로 맞추지 않습니다.`:''))) return false;
      const join={...(c.join||{})}, nick={...(c.nick||{})}; delete join[id]; if(fp) nick[j.nick]='';
      gjPut(g,{join,nick}); gjSaving('j:'+id,`${x.t.name} 강사의 입장 표시를 취소했습니다`); return false; }
  } }
document.addEventListener('change',e=>{ const t=e.target; if(!t) return;
  if(t.id==='gjk-file'){ const f=t.files&&t.files[0]; t.value=''; if(f) gjkFile(f); return; }
  if(t.classList&&t.classList.contains('gjk-sel')){ GJK.pick[t.dataset.gjp]=t.value||undefined; GJK.touch=true; gjkPaint(t.id); } });
/* 끌어다 놓기: 「입장 확인」 칸 위에서만 받음(단추로도 똑같이 넣을 수 있음) */
const gjkZone = e => { const t=e.target, z=t&&t.closest?t.closest('#gjk'):null; return z&&e.dataTransfer&&[...(e.dataTransfer.types||[])].includes('Files')?z:null; };
document.addEventListener('dragover',e=>{ const z=gjkZone(e); if(!z) return; e.preventDefault(); e.dataTransfer.dropEffect='copy'; z.classList.add('over'); });
document.addEventListener('dragleave',e=>{ const t=e.target, z=t&&t.closest?t.closest('#gjk'):null; if(z&&!z.contains(e.relatedTarget)) z.classList.remove('over'); });
document.addEventListener('drop',e=>{ const z=gjkZone(e); if(!z) return; e.preventDefault(); z.classList.remove('over'); const f=e.dataTransfer.files&&e.dataTransfer.files[0]; if(f) gjkFile(f,true); });
