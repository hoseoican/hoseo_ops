/* ===== 기관 문자 보내기 전 받는 번호 확인 (11.415) =====
   기관(학교 · 학교밖) 담당자에게 문자를 보내거나 문자 엑셀을 받기 직전에, 받는 휴대폰이 「다른 기관」 담당자 번호와 같은지 봄.
   같으면 확인 창: 기관마다 빼고 보내기(기본) / 그대로 보내기, 「담당자 정보 고치기」, 「같은 담당자 맞음」(S.ops.dupOk = ['기관A|기관B'] → 다음부터 묻지 않음).
   겹치는 곳이 없으면 바로 진행. jobs = [{school, key, name, phone, title, body}] */
const dupPair = (a,b) => [a,b].sort((x,y)=>x.localeCompare(y,'ko')).join('|');
const dupOkSet = () => new Set(((S.ops||{}).dupOk)||[]);
/* 같은 휴대폰을 담당자로 둔 다른 기관(이미 「같은 담당자 맞음」한 짝은 뺌) */
function dupOthers(school,phone){ const d=digits(phone||''); if(!/^01\d{8,9}$/.test(d)) return []; const ok=dupOkSet();
  return Object.entries(S.contacts||{}).filter(([k,c])=>k!==school&&c&&digits(pdMobile(c))===d&&!ok.has(dupPair(school,k))).map(([k,c])=>({school:k,name:c.name||''})); }
let DUPG_R=null;
/* 확인을 거친 jobs 를 돌려줌(취소하면 null) */
function smsInstGate(jobs,label){ const L=(jobs||[]).map((j,i)=>({i,j,o:j.school?dupOthers(j.school,j.phone):[]})).filter(x=>x.o.length);
  if(!L.length) return Promise.resolve(jobs);
  if(DUPG_R) DUPG_R(null);
  return new Promise(res=>{ DUPG_R=res; S.ui.dupG={label:label||'',n:jobs.length,jobs,items:L.map(x=>({i:x.i,school:x.j.school,name:x.j.name,phone:x.j.phone,title:x.j.title||'',o:x.o})),pick:{}}; render(); setTimeout(()=>{ const d=document.querySelector('.dg-dm'); if(d) d.focus(); },60); }); }
const smsInstStrip = J => J.map(({school,...j})=>j);
function smsInstSend(jobs,label){ return smsInstGate(jobs,label).then(J=>{ if(J&&J.length) smsBrSend(smsInstStrip(J),label); else if(J) toast('보낼 곳이 없습니다'); return J; }); }
function dupGDone(v){ const r=DUPG_R; DUPG_R=null; S.ui.dupG=null; render(); if(r) r(v); }
function dupGDlg(){ const D=S.ui.dupG; if(!D) return ''; const skip=D.items.filter(x=>(D.pick[x.i]||'skip')==='skip').length, go=D.n-skip;
  return `<div class="ov ivqov" data-act="dupgx"><div class="ivqdm dg-dm" role="dialog" aria-modal="true" aria-labelledby="dg-h" tabindex="-1">
   <h2 id="dg-h">받는 번호를 확인해 주세요 · ${D.items.length}곳</h2>
   <p class="small muted">보내려는 번호가 다른 기관 담당자 번호와 같습니다. 담당자가 잘못 들어갔을 수 있습니다.</p>
   <div class="dg-list">${D.items.map(x=>{ const p=D.pick[x.i]||'skip'; return `<div class="dg-it"><div class="dg-top"><b>${esc(x.school)}</b><span class="dg-ph">${esc(fmtPhone(x.phone))}</span><span class="small muted">${esc([x.name,x.title].filter(Boolean).join(' · '))}</span><span></span>
     <div class="dg-same">이 번호는 ${x.o.map(o=>`<b>${esc(o.school)}</b> 담당자${o.name?`(${esc(o.name)})`:''}`).join(', ')} 번호이기도 합니다</div></div>
    <div class="dg-act"><span class="dg-seg" role="group" aria-label="${esc(x.school)} 문자"><button type="button" data-act="dupgp" data-i="${x.i}" data-v="skip" aria-pressed="${p==='skip'}">빼고 보내기</button><button type="button" data-act="dupgp" data-i="${x.i}" data-v="send" aria-pressed="${p==='send'}">그대로 보내기</button></span><span class="dg-sp"></span><button class="lnk small" data-act="dupgfix" data-s="${esc(x.school)}">담당자 정보 고치기</button><button class="lnk small" data-act="dupgok" data-i="${x.i}">같은 담당자 맞음</button></div></div>`; }).join('')}</div>
   <p class="small muted" style="margin:0">「같은 담당자 맞음」을 누르면 이 기관 짝은 다음부터 묻지 않습니다.${D.n-D.items.length?` 나머지 ${D.n-D.items.length}곳은 그대로 진행합니다.`:''}</p>
   <div class="ivqk-ft"><button class="btn" data-act="dupgx">취소</button><button class="btn pri" data-act="dupggo" ${go?'':'disabled'}>${go}곳 ${/엑셀/.test(D.label)?'엑셀에 넣기':'보내기'}${skip?` · ${skip}곳 뺌`:''}</button></div></div></div>`; }
function dupGAct(a,el){ const D=S.ui.dupG; if(!D) return undefined;
  switch(a){
    case 'dupgx': dupGDone(null); return false;
    case 'dupgp': D.pick[+el.dataset.i]=el.dataset.v; return true;
    case 'dupgok': { const x=D.items.find(y=>y.i===+el.dataset.i); if(!x) return false;
      if(!confirm(`${x.school} 담당자와 ${x.o.map(o=>o.school).join(', ')} 담당자가 같은 사람이 맞나요?\n맞다고 하면 이 기관 짝은 다음부터 묻지 않고 그대로 보냅니다.`)) return false;
      const ok=dupOkSet(); x.o.forEach(o=>ok.add(dupPair(x.school,o.school))); S.ops={...(S.ops||{}),dupOk:[...ok]}; save(); D.items=D.items.filter(y=>y!==x); toast('같은 담당자로 표시했습니다. 저장하는 중…');
      if(!D.items.length){ dupGDone(D.jobs); return false; } return true; }
    case 'dupgfix': { const s=el.dataset.s; dupGDone(null); spEditGo(s); return false; }
    case 'dupggo': { const drop=new Set(D.items.filter(x=>(D.pick[x.i]||'skip')==='skip').map(x=>x.i)); dupGDone(D.jobs.filter((j,i)=>!drop.has(i))); return false; }
  }
  return undefined; }
/* 「담당자 정보 고치기」: 접속 승인 목록의 그 기관 「정보 수정」 칸을 엶 */
function spEditGo(s){ const U=S.ui; U.spEdit=s; U.jq=s; U.st='join'; try{ goView('board'); }catch(e){} render(); setTimeout(()=>{ const i=document.getElementById('spe-name'); if(i){ i.scrollIntoView({block:'center'}); i.focus(); } },120); }
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S&&S.ui&&S.ui.dupG){ e.stopPropagation(); dupGDone(null); } },true);
