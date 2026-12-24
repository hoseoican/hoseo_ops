/* 강사 포털 「내 정보 › 정보 수정」 (11.546 · 서버 12.24-16 teacherInfoEdit)
   강사가 이메일 · 활동 지역 · 차량 운용 · 강사 유형 · 교육 경력 · 진행 가능 분야를 고침. 이름 · 연락처는 로그인 정보라 관리자만.
   바로 반영하고, 유형 · 경력 · 분야를 바꾸면 서버가 t.infoChg 를 남겨 인력 명단에 「정보 바뀜」 표시(관리자가 「확인」). 보조강사는 유형 · 분야 칸 없음 */
const TI_REG = ['천안','아산','천안·아산'];
const tiOn = () => !!S.ui.tiEd;
const tiEditBtn = () => tiOn()?'':'<button type="button" class="btn sm" data-act="tiedit">정보 수정</button>';
function tiForm(t){ const A=tRoleA(), E=S.ui.tiErr||{}, busy=!!S.ui.tiBusy, regs=[...new Set([...TI_REG,t.region].filter(Boolean))], mine=new Set((t.fields||[]).map(f=>String(f).replace(/\s/g,'')));
  const err=k=>`<span class="ti-err small" id="ti-e-${k}" aria-live="polite">${E[k]?esc(E[k]):''}</span>`, inv=k=>E[k]?' aria-invalid="true"':'';
  const radio=(nm,v,l,on)=>`<label class="ti-rd"><input type="radio" name="${nm}" value="${esc(v)}"${on?' checked':''}> ${esc(l)}</label>`;
  return `<form class="ti-form" novalidate aria-labelledby="ti-h1" onsubmit="return false">
   <p class="ti-ro small">이름 · 연락처는 로그인에 쓰는 정보라 운영 담당자에게 요청해 주세요. <b>${esc(t.name)} · ${esc(fmtPhone(t.phone||''))}</b></p>
   <label class="f" for="ti-email">이메일<input id="ti-email" type="email" inputmode="email" autocomplete="email" spellcheck="false" maxlength="120" value="${esc(t.email||'')}" placeholder="예: hong@example.com" aria-describedby="ti-e-email"${inv('email')}>${err('email')}</label>
   <fieldset class="ti-fs"${inv('region')}><legend>활동 지역</legend><div class="ti-rds">${regs.map(r=>radio('ti-region',r,r,t.region===r)).join('')}</div>${err('region')}</fieldset>
   <fieldset class="ti-fs"><legend>차량 운용</legend><div class="ti-rds">${radio('ti-car','yes','가능',t.car==='yes')}${radio('ti-car','no','어려움',t.car==='no')}</div>${err('car')}</fieldset>
   <div class="ti-2">${A?'':`<label class="f" for="ti-kind">강사 유형<select id="ti-kind">${T_KINDS.map(k=>`<option${tKind(t)===k?' selected':''}>${k}</option>`).join('')}</select></label>`}
    <label class="f" for="ti-years">교육 경력(년)<input id="ti-years" type="number" inputmode="numeric" min="0" max="60" step="1" value="${esc(t.years??'')}" aria-describedby="ti-e-years"${inv('years')}>${err('years')}</label></div>
   ${A?'':`<p class="ti-warn small">강사 유형 · 교육 경력 · 분야를 바꾸면 운영 담당자가 확인합니다. 평가와 배치에 쓰이는 정보라 사실대로 적어 주세요.</p>
   <fieldset class="ti-fs"${inv('fields')}><legend>진행 가능 분야</legend><div class="ti-cks">${INST_FIELDS.map(f=>`<label class="ti-ck"><input type="checkbox" data-tif="${f}"${mine.has(f)?' checked':''}> ${f}</label>`).join('')}</div>${err('fields')}<span class="small muted">새로 고른 분야는 운영 담당자가 확인한 뒤 담당 프로그램이 정해집니다.</span></fieldset>`}
   <div class="ti-ft"><button type="button" class="btn" data-act="ticancel"${busy?' disabled':''}>취소</button><button type="button" class="btn pri" data-act="tisave"${busy?' aria-busy="true" disabled':''}>${busy?'<span class="ra-spn" aria-hidden="true"></span>저장 중…':'저장'}</button></div></form>`; }
/* 화면 값 읽기: 바뀐 항목만 info 로 */
function tiRead(t){ const A=tRoleA(), q=s=>document.querySelector(s), v=s=>(q(s)||{}).value;
  const g={email:String(v('#ti-email')||'').trim(), region:v('[name=ti-region]:checked')||'', car:v('[name=ti-car]:checked')||'', years:String(v('#ti-years')??'').trim()};
  if(!A){ g.kind=v('#ti-kind')||''; g.fields=[...document.querySelectorAll('[data-tif]:checked')].map(x=>x.dataset.tif); }
  const E={}; if(!emailOk(g.email)) E.email='이메일 주소를 확인해 주세요'; if(!g.region) E.region='활동 지역을 골라 주세요'; if(!g.car) E.car='차량 운용 가능 여부를 골라 주세요';
  if(!/^\d{1,2}$/.test(g.years)||+g.years>60) E.years='0~60 사이 숫자로 적어 주세요'; if(!A&&!g.fields.length) E.fields='분야를 하나 이상 골라 주세요';
  const info={}, cur=(t.fields||[]).map(f=>String(f).replace(/\s/g,''));
  if(g.email!==(t.email||'')) info.email=g.email; if(g.region!==(t.region||'')) info.region=g.region; if(g.car!==(t.car||'')) info.car=g.car; if(+g.years!==Number(t.years)||t.years===''||t.years==null) info.years=+g.years;
  if(!A){ if(g.kind!==tKind(t)) info.kind=g.kind; if(INST_FIELDS.filter(f=>g.fields.includes(f)).join()!==INST_FIELDS.filter(f=>cur.includes(f)).join()) info.fields=g.fields; }
  return {E, info}; }
function tiAct(a,el){ if(!/^ti(edit|cancel|save)$/.test(a)) return null; const U=S.ui, t=tMe(); if(!t) return false;
  if(a==='tiedit'){ U.tiEd=true; U.tiErr={}; setTimeout(()=>{ const x=document.getElementById('ti-email'); if(x) x.focus(); },30); return true; }
  if(a==='ticancel'){ if(U.tiBusy) return false; const {info}=tiRead(t); if(Object.keys(info).length&&!confirm('고친 내용을 저장하지 않고 닫을까요?')) return false; U.tiEd=false; U.tiErr={}; setTimeout(()=>{ const b=document.querySelector('[data-act=tiedit]'); if(b) b.focus(); },30); return true; }
  if(U.tiBusy) return false; const {E,info}=tiRead(t); U.tiErr=E;
  if(Object.keys(E).length){ render(); const f=document.querySelector('.ti-form [aria-invalid=true] input, .ti-form input[aria-invalid=true]'); if(f) f.focus(); return false; }
  if(!Object.keys(info).length){ U.tiEd=false; toast('바뀐 내용이 없습니다'); return true; }
  U.tiBusy=true; render();
  const done=ok=>{ U.tiBusy=false; if(ok){ U.tiEd=false; U.tiErr={}; } render(); };
  if(typeof window.tInfoCall==='function') window.tInfoCall(info).then(done);
  else { Object.assign(t,info); if(info.kind||info.years!=null||info.fields) t.infoChg={at:kstNow().replace('T',' '),keys:[info.kind&&'강사 유형',info.years!=null&&'교육 경력',info.fields&&'분야'].filter(Boolean)}; setTimeout(()=>{ toast('내 정보를 저장했습니다'); done(true); },300); }   /* 시험(서버 없음) */
  return false; }
