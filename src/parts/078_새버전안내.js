/* ===== 새 버전 안내 (11.389 · 11.563) =====
   build.py 가 저장소 맨 위에 version.json {"v":"판 번호"} 를 함께 만듦. 열려 있는 화면이 10분마다 · 다른 창에서 돌아왔을 때 확인해
   지금 화면(LIB_VER)보다 새 판이면 화면 아래에 띠를 띄움. 「지금 새로 고침」은 입력 중인 내용이 있으면 한 번 더 묻고, 「나중에」는 30분 숨김.
   관리자 · 강사 · 보조강사 · 학교(기관) · 타대학 화면 모두(같은 app.html). 파일로 연 화면(시험)에서는 확인하지 않음.
   11.563
   ① 쓰던 내용을 새로 고침 뒤에도 이어 주는 화면(NVER_KEEP · 공모 작성 167)은 그렇게 알리고 묻지 않고 새로 고침. 저장 전 사진 · 파일이 있을 때만 한 번 더 물음
   ② 6시간(강사 로그인 유지 시간과 같음) 넘게 쓰지 않은 화면: 쓰던 내용이 없으면 묻지 않고 새 버전으로 바꾸고, 있으면 「나중에」 없이 띠를 계속 둠.
      자동으로 바꾸는 것은 판 번호를 방금 받아 온 직후에만(연결이 끊긴 채 새로 고쳐 빈 화면이 되지 않게), 같은 판으로는 한 번만(옛 화면이 캐시에서 다시 와도 되풀이하지 않게)
   ③ 띠 · 알림은 아래에 붙은 저장 줄(.bf-bar)과 휴대폰 아래 메뉴를 가리지 않게 자리를 잡음(nverLift · CSS) */
const NVER = {v:'', later:0, busy:false, on:false, act:Date.now(), old:false, go:false, h:'', css:{}};
const NVER_OLD = 6*60*60*1000, NVER_AUTO = 'anc_nvauto';
const NVER_DIRTY = [];   /* 화면이 넣는 확인 함수: 쓰던 내용이 있으면 true */
const NVER_KEEP = [];    /* 화면이 넣는 확인 함수: 쓰던 내용이 새로 고침 뒤에도 이어지면 {n 저장 전 사진·파일 수, lab, j 조사, cls 학급 고르기 여부, flush} */
const verParts = v => String(v||'').split('.').map(n=>parseInt(n,10)||0);
const verNewer = (a,b) => { const x=verParts(a), y=verParts(b); for(let i=0;i<Math.max(x.length,y.length);i++){ const p=x[i]||0, q=y[i]||0; if(p!==q) return p>q; } return false; };
function nverCheck(){ if(NVER.busy||!/^https?:$/.test(location.protocol)||typeof fetch!=='function') return; NVER.busy=true;
  fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{ NVER.busy=false; if(!(j&&j.v&&verNewer(j.v,LIB_VER))) return;
    NVER.v=String(j.v); if(nverAuto()) return; nverPaint(); if(typeof updLoad==='function') updLoad(true).then(nverPaint); }).catch(()=>{ NVER.busy=false; }); }
/* 입력 중인 내용: 화면에서 고친 입력 칸(찾기 칸 제외) · 이력서 작성 화면 · 열린 편집 창 · 화면이 알려 준 것(NVER_DIRTY) */
function nverDirty(){ const typed=[...document.querySelectorAll('#app input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=hidden]):not([type=search]), #app textarea')].some(e=>!/-q$/.test(e.id||'')&&!/찾기/.test(e.placeholder||'')&&e.value!==e.defaultValue);
  return typed||!!document.querySelector('#app .ivq, .ov .drawer')||NVER_DIRTY.some(f=>{ try{ return !!f(); }catch(e){ return false; } }); }
function nverKeep(){ for(const f of NVER_KEEP){ try{ const k=f(); if(k) return k; }catch(e){} } return null; }
function nverOldChk(){ if(!NVER.old&&Date.now()-NVER.act>=NVER_OLD) NVER.old=true; }
function nverReload(){ NVER.go=true; location.reload(); }
/* 오래 쓰지 않은 화면 · 쓰던 내용 없음: 묻지 않고 새 버전으로. 바꿨으면 true */
function nverAuto(){ if(!NVER.v||!NVER.old||nverDirty()) return false;
  try{ if(sessionStorage.getItem(NVER_AUTO)===NVER.v) return false; sessionStorage.setItem(NVER_AUTO,NVER.v); }catch(e){ return false; }
  nverReload(); return true; }
/* 화면 아래에 뜨는 것(띠 · 알림 · 도움이 단추)이 저장 줄(.bf-bar)을 가리지 않게, 기준선(화면 아래 · 휴대폰은 아래 메뉴 위)에서 올릴 높이를 정함.
   저장 줄이 놓일 자리에 걸쳐 있으면 그 위로 올리고, 화면 끝까지 내려 저장 줄이 양식 끝으로 올라가 그 아래에 자리가 나면 원래 자리에 둠.
   --nv-lift 띠 · --nv-tl 알림(띠가 있으면 띠 위) · --nv-fl 도움이 단추(좁은 화면에서 띠에 덮일 때만 더 올림) · --nv-pad 아래에서 가려지는 높이(초점 스크롤 여백).
   띠가 없어도 알림과 초점을 위해 늘 맞춤.
   부르는 때: 화면을 다시 그린 뒤 · 띠를 그린 뒤 · 창 크기가 바뀐 뒤 · 스크롤이 멈춘 뒤 */
const nverVar = (k,n) => { const v=n+'px'; if(NVER.css[k]!==v){ NVER.css[k]=v; document.documentElement.style.setProperty(k,v); } };   /* 값이 바뀔 때만(문서 전체 스타일을 다시 계산하므로) */
function nverLift(){ const d=document.getElementById('nver'), bar=document.querySelector('#app .bf-bar'), nav=document.querySelector('.tbot');
  const nr=nav?nav.getBoundingClientRect():null, floor=nr&&nr.height?nr.top:innerHeight, br=bar&&bar.offsetParent?bar.getBoundingClientRect():null;
  const lo=br?floor-br.bottom:0, hi=br?Math.round(floor-br.top):0;   /* 저장 줄이 기준선 위로 차지하는 구간(lo~hi) */
  const hit=(o,h)=>!!br&&hi>0&&o<hi+10&&o+h+24>lo;                   /* 높이 o 에 둔 h 짜리가 저장 줄에 걸리는가 */
  const bh=d?d.offsetHeight:0, a=hit(0,bh)?Math.max(0,Math.min(hi+10,floor-bh-28)):0;      /* 띠: 걸리면 저장 줄 위로(화면 위로 나가지는 않게) */
  const t0=d?a+bh+12:0, t=hit(t0,64)&&floor-hi-110>=120?Math.max(t0,hi+10):t0;             /* 알림: 걸리면 저장 줄 위로(머리 아래에 자리가 있을 때만) */
  const occ=Math.max(hit(0,0)?hi:0,d?a+bh+24:0);                                           /* 아래에 붙어 화면을 가리는 높이: 붙어 있는 저장 줄 · 띠 */
  nverVar('--nv-lift',a); nverVar('--nv-tl',t); nverVar('--nv-fl',d&&innerWidth<=900?Math.max(0,a+bh+12-(br?Math.round(br.height):0)):0); nverVar('--nv-pad',occ?Math.round(innerHeight-floor)+occ+8:0); }
function nverPaint(){ let d=document.getElementById('nver');
  if(!NVER.v||(!NVER.old&&Date.now()<NVER.later)){ if(d) d.remove(); NVER.h=''; nverLift(); return; }
  if(!d){ d=document.createElement('div'); d.id='nver'; d.className='nver'; d.setAttribute('role','status'); d.setAttribute('aria-live','polite'); document.body.appendChild(d); NVER.h='';
    d.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
      if(b.dataset.nv==='what'){ if(typeof updOpen==='function') updOpen(); return; }
      if(b.dataset.nv==='later'){ NVER.later=Date.now()+30*60*1000; nverPaint(); return; }
      if(b.dataset.nv==='go'){ const k=nverKeep();
        if(k){ if(k.n&&!confirm(`새로 올린 ${k.lab}${k.j} 저장 전이라 사라집니다.\n그래도 새로 고칠까요?`)) return; try{ k.flush(); }catch(_){} }
        else if(nverDirty()&&!confirm('입력 중인 내용이 있습니다. 새로 고치면 저장하지 않은 내용은 사라집니다.\n새로 고칠까요?')) return;
        b.disabled=true; b.textContent='새로 고치는 중…'; nverReload(); } }); }
  const k=nverKeep(), dirty=!k&&nverDirty(), ahead=typeof updAheadTxt==='function'?updAheadTxt():'';
  const sub=k?(k.n?`새로 올린 ${esc(k.lab)}${k.j} 저장 전입니다. 먼저 「임시 저장」을 눌러 주시기 바랍니다. 글은 그대로 이어집니다.`
      :NVER.old?'오래 열어 둔 화면입니다. 쓰던 글은 그대로 이어지니 새로 고침해 주시기 바랍니다.':`쓰던 ${k.cls?'글과 고른 학급은':'글은'} 새로 고침 뒤에도 그대로 이어집니다.`)
    :NVER.old&&dirty?'오래 열어 둔 화면입니다. 입력 중인 내용을 저장한 뒤 새로 고침해 주시기 바랍니다.':'';
  const h=`<div class="nver-t"><b>새 버전이 나왔습니다 (${esc(NVER.v)})</b>${sub?`<small>${sub}</small>`:ahead||`<small>새로 고침해야 고친 내용이 적용됩니다.${dirty?' 입력 중인 내용이 있으면 먼저 저장해 주세요.':''}</small>`}</div>${ahead?'<button type="button" class="nver-what" data-nv="what">무엇이 바뀌었나</button>':''}<button type="button" class="nver-go" data-nv="go">지금 새로 고침</button>${NVER.old?'':'<button type="button" class="nver-later" data-nv="later">나중에</button>'}`;
  if(h!==NVER.h){ NVER.h=h; d.innerHTML=h; }   /* 같은 내용이면 다시 그리지 않음(단추 초점 · 읽어 주기 유지) */
  nverLift(); }
/* 화면을 다시 그린 뒤(070 render): 쓰던 내용 · 저장 줄이 바뀌었을 수 있어 띠 문구와 높이를 맞춤 */
function nverSync(){ if(NVER.v) nverPaint(); else nverLift(); }
if(typeof document!=='undefined'&&!NVER.on){ NVER.on=true;
  const act=()=>{ if(!NVER.old) NVER.act=Date.now(); };
  document.addEventListener('pointerdown',act,{capture:true,passive:true}); document.addEventListener('keydown',act,{capture:true,passive:true});
  setTimeout(nverCheck,60*1000); setInterval(()=>{ if(document.visibilityState==='visible'){ nverOldChk(); nverCheck(); nverPaint(); } },10*60*1000);
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'){ nverOldChk(); nverCheck(); } });
  window.addEventListener('resize',nverLift);
  let st=0; document.addEventListener('scroll',()=>{ clearTimeout(st); st=setTimeout(nverLift,120); },{capture:true,passive:true}); }   /* 스크롤이 멈추면 다시 맞춤(저장 줄이 화면 끝에서 제자리로 올라가므로) */
