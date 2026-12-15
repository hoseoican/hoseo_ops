/* ===== 새 버전 안내 (11.389) =====
   build.py 가 저장소 맨 위에 version.json {"v":"판 번호"} 를 함께 만듦. 열려 있는 화면이 10분마다 · 다른 창에서 돌아왔을 때 확인해
   지금 화면(LIB_VER)보다 새 판이면 화면 아래에 띠를 띄움. 「지금 새로 고침」은 입력 중인 내용이 있으면 한 번 더 묻고, 「나중에」는 30분 숨김.
   관리자 · 강사 · 보조강사 · 학교(기관) · 타대학 화면 모두(같은 app.html). 파일로 연 화면(시험)에서는 확인하지 않음 */
const NVER = {v:'', later:0, busy:false, on:false};
const verParts = v => String(v||'').split('.').map(n=>parseInt(n,10)||0);
const verNewer = (a,b) => { const x=verParts(a), y=verParts(b); for(let i=0;i<Math.max(x.length,y.length);i++){ const p=x[i]||0, q=y[i]||0; if(p!==q) return p>q; } return false; };
function nverCheck(){ if(NVER.busy||!/^https?:$/.test(location.protocol)||typeof fetch!=='function') return; NVER.busy=true;
  fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{ NVER.busy=false; if(j&&j.v&&verNewer(j.v,LIB_VER)){ NVER.v=String(j.v); nverPaint(); if(typeof updLoad==='function') updLoad(true).then(nverPaint); } }).catch(()=>{ NVER.busy=false; }); }
/* 입력 중인 내용: 화면에서 고친 입력 칸(찾기 칸 제외) · 이력서 작성 화면 · 열린 편집 창 */
function nverDirty(){ const typed=[...document.querySelectorAll('#app input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=hidden]):not([type=search]), #app textarea')].some(e=>!/-q$/.test(e.id||'')&&!/찾기/.test(e.placeholder||'')&&e.value!==e.defaultValue);
  return typed||!!document.querySelector('#app .ivq, .ov .drawer'); }
function nverPaint(){ let d=document.getElementById('nver');
  if(!NVER.v||Date.now()<NVER.later){ if(d) d.remove(); return; }
  if(!d){ d=document.createElement('div'); d.id='nver'; d.className='nver'; d.setAttribute('role','status'); d.setAttribute('aria-live','polite'); document.body.appendChild(d);
    d.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
      if(b.dataset.nv==='what'){ if(typeof updOpen==='function') updOpen(); return; }
      if(b.dataset.nv==='later'){ NVER.later=Date.now()+30*60*1000; nverPaint(); return; }
      if(b.dataset.nv==='go'){ if(nverDirty()&&!confirm('입력 중인 내용이 있습니다. 새로 고치면 저장하지 않은 내용은 사라집니다.\n새로 고칠까요?')) return; b.disabled=true; b.textContent='새로 고치는 중…'; location.reload(); } }); }
  d.innerHTML=`<div class="nver-t"><b>새 버전이 나왔습니다 (${esc(NVER.v)})</b>${typeof updAheadTxt==='function'&&updAheadTxt()?updAheadTxt():'<small>고친 내용을 쓰려면 새로 고침해 주세요. 입력 중인 내용이 있으면 먼저 저장해 주세요.</small>'}</div>${typeof updAheadTxt==='function'&&updAheadTxt()?'<button type="button" class="nver-what" data-nv="what">무엇이 바뀌었나</button>':''}<button type="button" class="nver-go" data-nv="go">지금 새로 고침</button><button type="button" class="nver-later" data-nv="later">나중에</button>`; }
if(typeof document!=='undefined'&&!NVER.on){ NVER.on=true;
  setTimeout(nverCheck,60*1000); setInterval(()=>{ if(document.visibilityState==='visible'){ nverCheck(); nverPaint(); } },10*60*1000);
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') nverCheck(); }); }
