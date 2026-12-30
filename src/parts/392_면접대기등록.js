/* ===== 면접 대기 등록 (신규 강사 · 열린 면접 회차가 없을 때) =====
 * 강사: 기본 정보 · 학력 · 경력 · 자격 · 분야 · 거주 지역 · 출강 가능 지역 · 이력서(사진 · 자기소개 · 경력기술)를 화면에서 입력 → 서버 ivPool
 *       강사 로그인(11.419, 예전 「신청 확인」)에서 비밀번호로 고치기(ivPoolAct update) · 열린 회차에 이 정보로 신청(apply) · 취소(ivAct cancel)
 * 관리자: 「5 강사 면접 › 신청자」 위 「면접 대기」 보기. 분야 · 지역 · 출강 가능 지역으로 걸러 면접 안내 문자, 이력서 보기 · 인쇄
 * 합격하면 서버가 cv(자기소개 · 경력기술 제외)를 강사 기록 t.cv로 옮김 → 강사서류 인적사항 · 이력서와 연동 */
const IVQ_DEG = ['고졸','전문학사','학사 재학','학사 졸업','석사 재학 · 수료','석사 졸업','박사 재학 · 수료','박사 졸업'];
const IVQ_CAR = ['보유','미보유 (운전 가능)','미보유 (운전 불가)'];
/* 소속 대학: 강사로 활동할(전담) 대학. 고른 대학 관리자에게 등록이 보임 */
const IVQ_UNIV = () => ORGS.filter(o=>o!=='미지정');
const ivqUnivLab = o => o==='호서대학교'?'호서대학교 (앵커늘봄, 방학집중형, 소외지역형)':o;
const IVQ_SUBJ = {
  '창의과학':['코딩','로봇','AI','3D펜','3D프린터','드론','메이커','수학','과학 · 실험'],
  '문화예술':['연극','뮤지컬','음악','합창','악기연주','미술','공예','전통놀이','애니메이션 · 만화','사진 · 영상'],
  '체육':['놀이체육','뉴스포츠','방송댄스','음악줄넘기','치어리딩','태권도','체조','스태킹','배드민턴'],
  '교과교육':['영어','독서 · 논술','한자','수학','역사','경제 · 금융'],
  '기후환경':['기후위기 · 환경위기','재활용 · 자원순환','친환경 에너지','스마트팜','생태 · 계절','식물 · 원예','반려동물'],
  '학교적응정서':['정서놀이','관계형성','동화 · 책놀이','보드게임','미술치료','음악치료','놀이치료','원예치료'],
  '인문사회':['진로','인성 · 시민교육','미디어 리터러시','역사','경제']};
const IVQ_ROWS = {edu:[['p','기간','2009.03. ~ 2013.02.'],['s','학교명','호서대학교'],['m','전공','컴퓨터공학과']],career:[['p','기간','2025.03. ~ 2025.12.'],['s','장소','천안초등학교'],['m','내용','에듀테크 방과후 강사']],cert:[['d','취득일','2021.03.01'],['n','자격 사항','컴퓨터활용능력 1급'],['o','시행처','대한상공회의소']]};
const IVQ_CAREER_TIP = ['가장 최근 이력','대표 이력','가장 첫 교육 관련 이력'];
/* 「해당 없음」으로 낼 수 있는 표: 표 이름 → [이력서 값(cv)의 표시 이름, 화면 이름] */
const IVQ_NO = {career:['noCareer','경력'],cert:['noCert','자격증']};
const ivqNoOn = (f,g) => !!(IVQ_NO[g]&&f[IVQ_NO[g][0]]);
/* 낼 때 「해당 없음」으로 보는지: 체크했거나, 체크하지 않고 표에 「없음」만 적은 경우 */
const ivqNoIs = (f,g) => ivqNoOn(f,g)||ivqNoneRows(f[g]);
const ivqF = () => { const P=ivpS(), C=(S.ivMine&&S.ivMine.cred)||{}; if(!P.pf&&ivqTM()) P.pf=ivqTPre(); if(!P.pf) P.pf={name:C.name||(P.f&&P.f.name)||'',phone:C.phone||(P.f&&P.f.phone)||'',role:[],add:[],subj:{},area:[],edu:[{},{},{}],career:[{},{},{}],cert:[{},{},{}],univ:typeof curBiz==='function'&&curBiz()!=='anchor'?'호서대학교':''}; return P.pf; };
/* 로그인한 기존 강사가 이력서를 쓰는 중(강사 화면 · 2026-12-14): 신청 확인(비밀번호) 대신 로그인으로 저장(teacherIvCv), 비밀번호 · 타대학 질문 없음 */
const ivqTM = () => typeof ivTOn==='function'&&ivTOn();
const ivqApps = () => ivqTM()?ivTApps():((S.ivMine&&S.ivMine.apps)||[]);
/* 기존 강사 이력서를 미리 채울 값: 강사 명단(이메일 · 분야 · 역할 · 교육 경력) + 강사서류에서 가져온 생년월일 · 학력 · 경력 · 자격증(S.iv.pre) */
function ivqTPre(){ const t=S.instructors.find(x=>x.id===S.ui.tAuth)||{}, pre=(S.iv&&S.iv.pre)||{}, pad=L=>[0,1,2].map(i=>({...((L||[])[i]||{})})), F=(typeof fieldsOf==='function'?fieldsOf(t):[]).filter(x=>IV_FIELDS.includes(x));
  const f={name:t.name||'',phone:t.phone||'',idLock:true,email:t.email||'',role:[t.asstOnly?'보조강사':'주강사'],main:F[0]||'',add:F.slice(1),subj:{},area:[],years:t.years!=null&&t.years!==''?String(t.years):'',birth:pre.birth||'',edu:pad(pre.edu),career:pad(pre.career),cert:pad(pre.cert),univ:''};
  f.rn={edu:Math.max(1,(pre.edu||[]).length),cert:Math.max(1,(pre.cert||[]).length)}; f._preN=['birth'].filter(k=>pre[k]).length+(pre.edu||[]).length+(pre.career||[]).length+(pre.cert||[]).length; return f; }
const IVQPIN = {a:'',b:''};
document.addEventListener('input',e=>{ const t=e.target; if(!t||!t.dataset) return;
  if(t.id==='ivq-pin') IVQPIN.a=t.value; else if(t.id==='ivq-pin2') IVQPIN.b=t.value;
  else if(t.dataset.ivq&&t.dataset.ivq!=='agree'){ const f=ivqF(), k=t.dataset.ivq; f[k]=k==='years'?t.value.replace(/\D/g,'').slice(0,2):t.value; if(k==='years'&&t.value!==f[k]) t.value=f[k];
    if(k==='intro'||k==='cdesc'){ const c=document.getElementById('ivq-n-'+k); if(c){ c.textContent=`${t.value.length}/500`; c.classList.toggle('lv-crit',t.value.length>500); } } }
  else if(t.dataset.ivqr){ const [g,i,k]=t.dataset.ivqr.split('|'), f=ivqF(); (f[g]=f[g]||[{},{},{}])[+i]={...(f[g][+i]||{}),[k]:t.value}; }
  if(t.id==='ivq-pin'||t.id==='ivq-pin2'||t.dataset.ivq||t.dataset.ivqr) ivqNavUpd(); });
document.addEventListener('change',e=>{ const t=e.target; if(!t||!t.dataset) return;
  if(t.dataset.ivqs){ const f=ivqF(), k=t.dataset.ivqs; f[k]=t.value; if(k==='rg1') f.rg2=''; if(f.addr){ const x=ivqAddrFix(f.rg1,f.rg2,f.addr); if(x.cut.length){ f.addr=x.v; IVQFIX.addr={t:`앞의 「${x.cut.join(' ')}」는 위에서 고른 지역과 같아 뺐습니다`}; } } render(); }
  else if(t.dataset.ivq==='agree'){ ivqF().agree=t.checked; ivqNavUpd(); }
  else if(t.dataset.ivqno){ const f=ivqF(), g=t.dataset.ivqno, [nk,lab]=IVQ_NO[g]; if(t.checked&&(f[g]||[]).some(ivqRowHas)&&!confirm(`적어 둔 ${lab}을 지우고 「해당 없음」으로 할까요?`)){ t.checked=false; return; }
    f[nk]=t.checked; if(t.checked){ f[g]=[{},{},{}]; f.rn={...(f.rn||{}),[g]:1}; if(g==='career') f.years='0'; } else if(g==='career'&&f.years==='0') f.years=''; render(); }
  else if(t.id==='ivq-photo'&&t.files&&t.files[0]) ivqPhoto(t.files[0]); });
/* 사진: 브라우저가 여는 형식이면 무엇이든 → 긴 변 600px JPEG, 300KB 넘으면 화질을 낮춰 맞춤 */
const IVQ_PH_MAX = 600, IVQ_PH_KB = 300;
function ivqPhoto(file){ if(file.type&&String(file.type).indexOf('image/')!==0){ toast('사진 파일을 골라 주세요'); return; }
  const url=URL.createObjectURL(file), im=new Image();
  im.onload=()=>{ URL.revokeObjectURL(url); const k=Math.min(1,IVQ_PH_MAX/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(im.width*k)); c.height=Math.max(1,Math.round(im.height*k)); const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(im,0,0,c.width,c.height);
    let q=0.88, d=c.toDataURL('image/jpeg',q); const kb=x=>Math.round((x.length-23)*3/4/1024); while(kb(d)>IVQ_PH_KB&&q>0.4){ q-=0.08; d=c.toDataURL('image/jpeg',q); }
    if(kb(d)>IVQ_PH_KB){ toast('사진을 줄이지 못했습니다. 다른 사진을 골라 주세요'); return; }
    ivqF().photo=d; render(); };
  im.onerror=()=>{ URL.revokeObjectURL(url); toast('이 사진 형식은 열 수 없습니다. jpg · png로 바꿔 올려 주세요'); };
  im.src=url; }
const ivqChip = (k,v,on,l) => `<button type="button" class="ivqc ${on?'on':''}" data-act="ivqchip" data-k="${k}" data-v="${esc(v)}" aria-pressed="${!!on}">${esc(l||v)}</button>`;
const ivqRowN = (g,f) => { if(g==='career') return 3; const L=f[g]||[], last=L.reduce((n,r,i)=>Object.values(r||{}).some(v=>String(v||'').trim())?i+1:n,0); return Math.min(3,Math.max(1,last,(f.rn||{})[g]||1)); };
function ivqRowsHtml(g,f){ const C=IVQ_ROWS[g], L=f[g]||[{},{},{}], n=ivqRowN(g,f), cr=g==='career', off=ivqNoOn(f,g);
  const del=!cr&&n>1;   /* 학력 · 자격증: 2줄 이상이면 줄마다 빼기(경력은 3칸 필수라 없음) */
  if(off) return `<table class="ivqt off"><thead><tr>${C.map(([k,l])=>`<th>${l}</th>`).join('')}</tr></thead><tbody><tr><td colspan="${C.length}" class="ivqna">해당 없음</td></tr></tbody></table>`;
  return `<table class="ivqt"><thead><tr>${cr?'<th class="ivqrl"><span class="tsr">구분</span></th>':''}${C.map(([k,l])=>`<th>${l}</th>`).join('')}${del?'<th class="ivqdelh"></th>':''}</tr></thead><tbody>${[0,1,2].slice(0,n).map(i=>`<tr>${cr?`<td class="ivqrl">${IVQ_CAREER_TIP[i].replace(' 이력','')}</td>`:''}${C.map(([k,l,ph])=>`<td><input class="${ivqRd(g).trim()}" data-ivqr="${g}|${i}|${k}" value="${esc((L[i]||{})[k]||'')}" placeholder="${i===0?esc(ph):' '}" aria-label="${cr?IVQ_CAREER_TIP[i]+' ':''}${l}${cr?'':' '+(i+1)}"></td>`).join('')}${del?`<td class="ivqdel"><button type="button" class="ivqdelb" data-act="ivqrowdel" data-g="${g}" data-i="${i}" title="이 줄 빼기" aria-label="${({edu:'학력',cert:'자격증'})[g]} ${i+1}번째 줄 빼기">×</button></td>`:''}</tr>`).join('')}</tbody></table>${n<3?`<button type="button" class="lnk small ivqadd" data-act="ivqrow" data-g="${g}">+ ${({edu:'학력',career:'경력',cert:'자격증'})[g]} 추가 (최대 3)</button>`:''}`; }
/* 채워야 하는 칸 목록 [{s 묶음 번호, k 화면 칸(data-need), l 이름}] — 왼쪽 목차 체크 · 빈 칸 빨간 표시 · 제출 막기에 같이 씀.
   모든 칸이 필수이고 없는 것은 「해당 없음」에 체크. 선택 칸은 「추가 분야」 · 「그 밖에 운영할 수 있는 과목」뿐 */
const IVQ_SECS = ['인적사항','희망 분야 · 출강','학력 · 자격','경력','자기소개','비밀번호 · 동의'];
const ivqRowHas = r => Object.values(r||{}).some(v=>String(v||'').trim());
const ivqRowOk = (f,g,i) => { const r=(f[g]||[])[i]||{}; return IVQ_ROWS[g].every(([k])=>String(r[k]||'').trim()); };
/* 표(학력 · 자격증): 첫 줄은 다 채우고, 쓰다 만 줄이 없어야 함. 아예 빈 줄은 낼 때 빠짐 */
const ivqRowsBad = (f,g) => !ivqRowOk(f,g,0)||[1,2].some(i=>ivqRowHas((f[g]||[])[i])&&!ivqRowOk(f,g,i));
/* 표에 「없음」만 적은 경우(이력서 파일에서 읽었을 때) → 「해당 없음」으로 봄 */
const ivqNoneRows = L => { const T=(L||[]).flatMap(r=>Object.values(r||{})).map(v=>String(v||'').replace(/\s/g,'')).filter(Boolean); return T.length>0&&T.every(v=>['해당없음','해당사항없음','없음','무','-','x','X'].includes(v)); };
function ivqMissL(f,edit){ const v=k=>String(f[k]||'').trim(), cur=edit?ivqApps().find(a=>a.id===edit):null, L=[], need=(s,k,l)=>L.push({s,k,l});
  if(!edit){ if(!v('name')) need(0,'name','이름'); if(!/^010\d{8}$/.test(digits(f.phone||''))) need(0,'phone',v('phone')?'휴대폰 (010으로 시작하는 번호)':'휴대폰'); }
  else if(ivqNameOpen()&&!IVQ_NAME_RE.test(v('name'))) need(0,'name','이름 (한글 또는 영문 2~20자)');
  if(!v('email')) need(0,'email','이메일'); if(!f.birth) need(0,'birth','생년월일'); if(!v('aff')) need(0,'aff','소속'); if(!v('job')) need(0,'job','직업');
  if(!f.photo&&!(cur&&cur.cv&&cur.cv.hasPhoto)) need(0,'photo','증명사진');
  if(!f.rg1) need(0,'rg1','거주 지역 (시 · 도)'); else if((IV_RG[f.rg1]||[]).length&&!f.rg2) need(0,'rg2','거주 지역 (시 · 군 · 구)');
  if(!v('addr')) need(0,'addr','상세 주소'); else if(ivqAddrFix(f.rg1,f.rg2,f.addr).clash) need(0,'addr','상세 주소 (위에서 고른 지역과 다름)');
  if(!f.univ) need(1,'univ','소속 대학'); if(!(f.role||[]).length) need(1,'role','강사 역할'); if(!f.main) need(1,'main','주 분야');
  [f.main,...(f.add||[])].filter(Boolean).forEach(fl=>{ if(!((f.subj||{})[fl]||[]).length) need(1,'subj:'+fl,fl+' 상세 과목'); });
  if(!(f.area||[]).length) need(1,'area','출강 가능 지역'); if(!f.car) need(1,'car','자차');
  if(!edit&&!ivqTM()){ if(!f.oiv) need(1,'oiv','다른 대학 면접 여부'); else if(f.oiv==='yes'){ if(!(f.oivOrgs||[]).length) need(1,'oiv','면접을 본 대학'); if(!f.oivYear) need(1,'oiv','면접을 본 해'); } }
  if(!f.degree) need(2,'degree','최종 학위'); if(ivqRowsBad(f,'edu')) need(2,'edu','학력');
  if(!ivqNoIs(f,'cert')&&ivqRowsBad(f,'cert')) need(2,'cert','자격증 (없으면 「해당 없음」 체크)');
  if(!ivqNoIs(f,'career')){ if(f.years===''||f.years==null) need(3,'years','교육 경력(년)'); if(![0,1,2].every(i=>ivqRowOk(f,'career',i))) need(3,'career','경력 3칸 (없으면 「해당 없음」 체크)'); }
  if(!v('intro')) need(4,'intro','자기소개서'); else if(String(f.intro).length>500) need(4,'intro','자기소개서 (500자 이내)');
  if(!v('cdesc')) need(4,'cdesc','경력기술서'); else if(String(f.cdesc).length>500) need(4,'cdesc','경력기술서 (500자 이내)');
  if(!edit){ if(ivqTM()){} else if(!/^\d{6,12}$/.test(IVQPIN.a)) need(5,'pin','비밀번호 (숫자 6~12자리)'); else if(IVQPIN.a!==IVQPIN.b) need(5,'pin','비밀번호 확인 (두 칸이 같아야 합니다)'); if(!f.sign) need(5,'sign','서명'); if(!f.agree) need(5,'agree','개인정보 동의'); }
  else if(!f.sign&&!(cur&&cur.cv&&cur.cv.hasSign)) need(4,'sign','서명');
  return L; }
/* 화면 칸 표시: data-need = 칸 이름. 제출을 한 번 눌러 본 뒤(qtry)에는 빈 칸에 data-miss(빨간 테두리) */
let IVQ_MISSK = new Set();
const ivqNd = k => ` data-need="${esc(k)}"${IVQ_MISSK.has(k)?' data-miss="1"':''}`;
/* 제출 버튼 위 안내: 남은 빈 칸 수와 이름(누르면 그 칸으로) */
function ivqNeedBox(L,edit){ const w=edit?'저장':'제출';
  if(!L.length) return `<b>모든 칸을 채웠습니다.</b><span class="small">내용을 한 번 더 확인하고 ${w}해 주세요.</span>`;
  return `<b>채우지 않은 칸 ${L.length}개</b><span class="small">모든 칸을 채워야 ${w}할 수 있습니다. 자격증 · 경력이 없으면 「해당 없음」에 체크해 주세요.</span><div class="ivqneed-l">${L.map(x=>`<button type="button" class="ivqneed-c" data-act="ivqneedgo" data-v="${esc(x.k)}">${esc(x.l)}</button>`).join('')}</div>`; }
/* 글자를 칠 때마다(화면을 다시 그리지 않고) 목차 체크 · 빈 칸 표시 · 안내를 지금 입력 상태로 맞춤 */
function ivqNavUpd(){ const box=document.querySelector('.ivq'); if(!box) return; const P=ivpS(), L=ivqMissL(ivqF(),P.qedit), K=new Set(L.map(x=>x.k)), M=[[],[],[],[],[],[]]; L.forEach(x=>M[x.s].push(x.l));
  box.querySelectorAll('.ivqnav [data-sec]').forEach(b=>b.classList.toggle('ok',!M[+b.dataset.sec].length));
  box.querySelectorAll('[data-need]').forEach(el=>{ if(P.qtry&&K.has(el.dataset.need)) el.setAttribute('data-miss','1'); else el.removeAttribute('data-miss'); });
  const nb=document.getElementById('ivq-needbox'); if(nb){ nb.classList.toggle('ok',!L.length); nb.innerHTML=ivqNeedBox(L,P.qedit); } }
/* 그 칸으로 화면을 옮기고, 입력칸이면 커서를 둠 */
function ivqNeedGo(k){ const el=[...document.querySelectorAll('.ivq [data-need]')].find(x=>x.dataset.need===k); if(!el) return;
  el.scrollIntoView({behavior:'smooth',block:'center'}); const Q='input:not([type=file]):not([type=checkbox]):not([disabled])', i=el.matches('input,select,textarea')?el:(el.querySelector(Q+':placeholder-shown')||el.querySelector(Q+',select,textarea'));   /* 표에서는 빈 칸부터 */
  if(i) setTimeout(()=>{ try{ i.focus({preventScroll:true}); }catch(e){} },350); }
/* 빈 칸이 하나라도 있으면 제출 · 저장을 막음: 빈 칸에 빨간 표시를 켜고 첫 빈 칸으로 옮김 */
function ivqBlocked(edit){ const L=ivqMissL(ivqF(),edit); if(!L.length) return false; ivpS().qtry=true; render();
  toast(`채우지 않은 칸이 ${L.length}개 있습니다. 빨간 표시가 있는 칸을 모두 채워야 ${edit?'저장':'제출'}할 수 있습니다`); setTimeout(()=>ivqNeedGo(L[0].k),80); return true; }
/* 서명: 강사가 화면에 직접 서명 → 선발 후 강사 서류(이력서 · 서약서 · 동의서)의 서명 이미지로 씀 */
function ivqSignBox(f,edit,cur){ const has=!!f.sign, old=!has&&!f.signRedo&&edit&&cur&&cur.cv&&cur.cv.hasSign;
  return `<div class="f ivqsignf"${ivqNd('sign')}><span>서명 <em class="muted">손가락이나 마우스로 이름을 또박또박 써 주세요</em></span>
   ${has||old?`<div class="ivqsignbox done">${has?`<img src="${f.sign}" alt="내 서명">`:'<span class="muted small">등록된 서명이 있습니다</span>'}</div><div class="row" style="gap:6px"><button type="button" class="btn sm" data-act="ivqsignclr">${has?'다시 서명':'서명 바꾸기'}</button>${has?'<span class="small lv-ok">서명했습니다</span>':''}</div>`
   :`<div class="ivqsignbox"><canvas id="ivq-sign" width="600" height="200" aria-label="서명 칸"></canvas><span class="ivqsignph">여기에 서명</span></div><div class="row" style="gap:6px"><button type="button" class="btn sm" data-act="ivqsignclr">지우기</button><span class="small muted">다 쓰면 그대로 두면 됩니다</span></div>`}
   <div class="ivqsignnote">이 서명은 선발되면 <b>강사 서류(이력서, 각종 서약서 · 동의서)의 서명란에 서명 이미지로 사용</b>됩니다. 서류마다 따로 서명하지 않아도 되도록 실제 서명과 같게 써 주세요.</div></div>`; }
let IVQ_SGD=null;
function ivqSignCrop(c){ const g=c.getContext('2d'), D=g.getImageData(0,0,c.width,c.height).data; let x0=c.width,y0=c.height,x1=-1,y1=-1;
  for(let y=0;y<c.height;y++) for(let x=0;x<c.width;x++) if(D[(y*c.width+x)*4+3]>20){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
  if(x1<0||(x1-x0)<20) return ''; const p=8, w=x1-x0+1+p*2, h=y1-y0+1+p*2, o=document.createElement('canvas'); o.width=w; o.height=h; o.getContext('2d').drawImage(c,x0-p,y0-p,w,h,0,0,w,h); return o.toDataURL('image/png'); }
document.addEventListener('change',e=>{ const t=e.target; if(!t||t.id!=='ivq-cvfile') return; const fl=t.files&&t.files[0]; t.value=''; if(fl) ivqCvFile(fl,ivpS().qedit); });
document.addEventListener('pointerdown',e=>{ const c=e.target; if(!c||c.id!=='ivq-sign') return; e.preventDefault(); try{ c.setPointerCapture(e.pointerId); }catch(x){}
  const R=c.getBoundingClientRect(), k=c.width/R.width, g=c.getContext('2d'); g.lineWidth=4.2; g.lineCap='round'; g.lineJoin='round'; g.strokeStyle='#111';
  const pt=v=>[(v.clientX-R.left)*k,(v.clientY-R.top)*k], [x,y]=pt(e); g.beginPath(); g.moveTo(x,y); g.lineTo(x+0.1,y+0.1); g.stroke(); IVQ_SGD={c,g,pt}; c.parentNode.classList.add('on'); });
document.addEventListener('pointermove',e=>{ if(!IVQ_SGD) return; e.preventDefault(); const [x,y]=IVQ_SGD.pt(e); IVQ_SGD.g.lineTo(x,y); IVQ_SGD.g.stroke(); },{passive:false});
['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,()=>{ if(!IVQ_SGD) return; const c=IVQ_SGD.c; IVQ_SGD=null; const d=ivqSignCrop(c); if(typeof ivpS==='function'&&ivpS().pf) ivqF().sign=d; ivqNavUpd(); }));
/* 이력서 파일(지정 양식 .hwp · .hwpx)로 칸 채우기: resume_read.js를 필요할 때 불러옴. 파일은 화면 안에서만 읽음 */
let IVQ_RR=null;
function ivqRR(){ if(IVQ_RR) return IVQ_RR; const local=/github\.io$/.test(location.hostname)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)||location.protocol==='file:';
  const src=(local?'':'https:'+'/'+'/hoseoican.github.io/hoseo_ops/')+'resume_read.js?v='+LIB_VER;
  IVQ_RR=new Promise((ok,no)=>{ const s=document.createElement('script'); s.src=src; s.onload=()=>window.ResumeRead?ok(window.ResumeRead):no(new Error('이력서 읽기 기능을 불러오지 못했습니다')); s.onerror=()=>{ IVQ_RR=null; no(new Error('이력서 읽기 기능을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요')); }; document.head.appendChild(s); });
  return IVQ_RR; }
const IVQ_FORM_URL = () => { const local=/github\.io$/.test(location.hostname)||location.protocol==='file:'; return (local?'':'https:'+'/'+'/hoseoican.github.io/hoseo_ops/')+'resume_form.hwp'; };
const ivqBirth = v => { const d=String(v||'').replace(/[^\d]/g,''); let y,m,dd; if(d.length===8){ y=d.slice(0,4); m=d.slice(4,6); dd=d.slice(6,8); } else if(d.length===6){ y=(+d.slice(0,2)>30?'19':'20')+d.slice(0,2); m=d.slice(2,4); dd=d.slice(4,6); } else { const p=String(v||'').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); if(!p) return ''; y=p[1]; m=p[2].padStart(2,'0'); dd=p[3].padStart(2,'0'); } return +m>=1&&+m<=12&&+dd>=1&&+dd<=31?`${y}-${m}-${dd}`:''; };
const ivqAddrRg = a => { a=String(a||''); const SH={'충청남도':/충남|충청남도/,'충청북도':/충북|충청북도/,'대전광역시':/대전/,'세종특별자치시':/세종/}; let r1=Object.keys(IV_RG).find(k=>SH[k]&&SH[k].test(a))||''; let r2='';
  for(const [k,L] of Object.entries(IV_RG)){ const h=L.find(x=>a.includes(x)||new RegExp('(^|\\s)'+x.replace(/[시군구]$/,'')+'(\\s|$)').test(a)); if(h&&(!r1||r1===k)){ r1=k; r2=h; break; } } return {rg1:r1,rg2:r2}; };
/* 11.392 이름 띄어쓰기 · 상세 주소 앞부분 겹침 정리 */
/* 한글 이름은 띄어쓰기를 뺌(양 향 숙 → 양향숙), 영문이 섞이면 띄어쓰기 하나로만 */
const ivqNm = s => { const v=String(s??'').replace(/\s+/g,' ').trim(); return /[가-힣]/.test(v)&&!/[A-Za-z]/.test(v)?v.replace(/\s/g,''):v; };
const IVQ_SIDO = [['서울특별시','서울시','서울'],['부산광역시','부산시','부산'],['대구광역시','대구시','대구'],['인천광역시','인천시','인천'],['광주광역시','광주시','광주'],['대전광역시','대전시','대전'],['울산광역시','울산시','울산'],['세종특별자치시','세종시','세종'],['경기도','경기'],['강원특별자치도','강원도','강원'],['충청북도','충북도','충북'],['충청남도','충남도','충남'],['전북특별자치도','전라북도','전북'],['전라남도','전남'],['경상북도','경북'],['경상남도','경남'],['제주특별자치도','제주도','제주']];
const ivqSidoOf = tok => IVQ_SIDO.find(g=>g.includes(tok));
const ivqRg2Al = x => { const v=String(x||''); return v.length>=3&&/[시군구]$/.test(v)?[v,v.slice(0,-1)]:[v]; };
/* 상세 주소 앞의 시 · 도 / 시 · 군 · 구가 위에서 고른 것과 같으면 뺌. 다른 지역이 적혀 있으면 clash 로 알림 */
function ivqAddrFix(rg1,rg2,addr){ let T=String(addr??'').replace(/\s+/g,' ').trim().split(' ').filter(Boolean); const cut=[], g1=ivqSidoOf(rg1)||[rg1];
  if(rg1&&T.length>1&&g1.includes(T[0])) cut.push(T.shift());
  if(rg2&&T.length>1&&ivqRg2Al(rg2).includes(T[0])) cut.push(T.shift());
  const t0=T[0]||'', sd=ivqSidoOf(t0), other=(IV_RG[rg1]||[]).filter(x=>x!==rg2).find(x=>ivqRg2Al(x).includes(t0));
  const clash=T.length>1&&rg1&&((sd&&!sd.includes(rg1))||(rg2&&other))?t0:'';
  return {v:T.join(' '),cut,clash}; }
const ivqAddrFull = c => { const c2=c||{}; return [c2.rg1,c2.rg2,ivqAddrFix(c2.rg1,c2.rg2,c2.addr).v].filter(Boolean).join(' '); };
/* 고쳐 준 내용 안내(칸 아래 한 줄): 칸을 벗어날 때 바로 그 자리에 씀 */
/* 받침에 맞는 「이 / 가」 */
const ivqIga = w => { const c=String(w||'').slice(-1).charCodeAt(0)-0xAC00; return c>=0&&c<11172&&c%28===0?'가':'이'; };
const IVQFIX = {};
const ivqFixClear = () => { delete IVQFIX.name; delete IVQFIX.addr; };
const ivqFixH = k => `<span class="ivqfix" id="ivq-fix-${k}" role="status">${esc((IVQFIX[k]&&IVQFIX[k].t)||'')}</span>`;
const ivqAddrPvH = f => { if(!String(f.addr??'').trim()) return ''; const x=ivqAddrFix(f.rg1,f.rg2,f.addr), full=[f.rg1,f.rg2,x.v].filter(Boolean).join(' '), cut=x.cut.length?`앞의 「${x.cut.join(' ')}」는 위에서 고른 지역과 같아 빼고 적습니다`:(IVQFIX.addr&&IVQFIX.addr.t)||'';
  return `<b>이력서에 적힐 주소</b>${esc(full)}${x.clash?`<span class="ivqpv-m bad">위에서 고른 지역(${esc([f.rg1,f.rg2].filter(Boolean).join(' '))})과 다른 「${esc(x.clash)}」${ivqIga(x.clash)} 적혀 있어 제출되지 않습니다. 위 지역을 다시 고르거나 상세 주소를 고쳐 주세요</span>`:cut?`<span class="ivqpv-m">${esc(cut)}</span>`:''}`; };
function ivqFixPaint(k){ if(k==='name'){ const el=document.getElementById('ivq-fix-name'); if(el) el.textContent=(IVQFIX.name&&IVQFIX.name.t)||''; return; }
  const pv=document.getElementById('ivq-addr-pv'), inp=document.querySelector('[data-ivq="addr"]'), f=ivqF(); if(pv){ pv.innerHTML=ivqAddrPvH(f); pv.hidden=!pv.innerHTML; } if(inp) inp.classList.toggle('ivqbad',!!ivqAddrFix(f.rg1,f.rg2,f.addr).clash); }
/* 이름 · 상세 주소 칸을 벗어날 때 정리 */
document.addEventListener('change',e=>{ const t=e.target; if(!t||!t.dataset||!['name','addr'].includes(t.dataset.ivq)) return; const f=ivqF(), k=t.dataset.ivq;
  if(k==='name'){ const v=ivqNm(t.value); IVQFIX.name=v!==String(t.value).trim()&&v.replace(/\s/g,'')===String(t.value).replace(/\s/g,'')?{t:`띄어쓰기를 뺐습니다 (${String(t.value).trim()} → ${v})`}:null; f.name=v; t.value=v; }
  else { const x=ivqAddrFix(f.rg1,f.rg2,t.value); if(x.cut.length) IVQFIX.addr={t:`앞의 「${x.cut.join(' ')}」는 위에서 고른 지역과 같아 뺐습니다`}; f.addr=x.v; t.value=x.v; }
  ivqFixPaint(k); ivqNavUpd(); });
/* 상세 주소는 적는 동안 미리 보기를 바로 고침(칸을 벗어날 때 화면이 밀리지 않게) */
document.addEventListener('input',e=>{ const t=e.target; if(t&&t.dataset&&t.dataset.ivq==='addr'){ if(IVQFIX.addr&&!String(t.value).trim()) IVQFIX.addr=null; ivqFixPaint('addr'); } });
async function ivqCvFile(file,edit){ const P=ivpS(); P.cvBusy=true; P.cvMsg=null; render();
  try{ const RR=await ivqRR(), r=await RR.read(file); P.cvBusy=false;
    if(!r.ok){ P.cvMsg={err:r.err}; render(); return; }
    const f=ivqF(), F=r.fields||{}, put={};
    if(!edit&&!ivqTM()){ if(F.name) put.name=ivqNm(F.name); if(F.phone) put.phone=F.phone; }   /* 로그인한 강사는 이름 · 휴대폰을 로그인 것 그대로 */
    if(F.email) put.email=F.email; const b=ivqBirth(F.birth); if(b) put.birth=b; if(F.addr){ const g=ivqAddrRg(F.addr); if(g.rg1){ put.rg1=g.rg1; if(g.rg2) put.rg2=g.rg2; } put.addr=ivqAddrFix(put.rg1||f.rg1,put.rg2||f.rg2,F.addr).v; }
    if(F.intro) put.intro=F.intro.slice(0,500); if(F.cdesc) put.cdesc=F.cdesc.slice(0,500);
    const none=[]; ['edu','career','cert'].forEach(k=>{ if(!(F[k]||[]).length) return; if(IVQ_NO[k]&&ivqNoneRows(F[k])){ none.push(k); return; } const L=F[k].slice(0,3); while(L.length<3) L.push({}); put[k]=L; });
    const filled=k=>{ const v=f[k]; return Array.isArray(v)?v.some(x=>Object.values(x||{}).some(y=>String(y||'').trim())):String(v??'').trim()!==''; };
    const clash=Object.keys(put).filter(k=>filled(k)&&JSON.stringify(f[k])!==JSON.stringify(put[k]));
    const over=!clash.length||confirm('이미 입력한 칸이 있습니다. 이력서 내용으로 바꿀까요?\n「취소」를 누르면 비어 있는 칸만 채웁니다.');
    const from=new Set(P.cvFrom||[]); Object.keys(put).forEach(k=>{ if(over||!filled(k)){ f[k]=put[k]; from.add(k); if(IVQ_NO[k]&&put[k].some(ivqRowHas)){ f[IVQ_NO[k][0]]=false; if(k==='career'&&f.years==='0') f.years=''; } } });
    none.forEach(k=>{ if(!filled(k)){ f[IVQ_NO[k][0]]=true; f[k]=[{},{},{}]; if(k==='career') f.years='0'; } });
    P.cvFrom=[...from]; if(r.photo){ ivqPhoto(r.photo); from.add('photo'); P.cvFrom=[...from]; }
    const lab={name:'이름',phone:'휴대폰',email:'이메일',birth:'생년월일',addr:'주소',intro:'자기소개서',cdesc:'경력기술서',edu:'학력',career:'경력',cert:'자격증'};
    P.cvMsg={n:r.got.length,got:r.got,miss:['소속 대학','강사 역할','분야','출강 가능 지역','자차','최종 학위','교육 경력(년)','소속 · 직업',...['성명','생년월일','연락처','주소','이메일','학력','경력','자기소개서','경력기술서'].filter(x=>!r.got.includes(x))],file:file.name};
    render(); ivqNavUpd(); }
  catch(e){ P.cvBusy=false; P.cvMsg={err:e.message||'이력서를 읽지 못했습니다'}; render(); } }
const ivqRd = k => (ivpS().cvFrom||[]).includes(k)?' ivqrd':'';
/* 지정 이력서 양식 미리보기: 양식과 같은 칸 배치(예시 줄 · 안내 문구 포함) */
function ivqFormPv(){ if(!ivpS().formPv) return '';
  const EX={name:'',phone:'',email:'',at:'',cv:{edu:[{p:'2025.01. ~ 2025.04.',s:'호서대학교',m:'컴퓨터공학과'}],career:[{p:'2025.01. ~ 2025.04.',s:'천안초등학교',m:'에듀테크 방과후 교사'}],cert:[{d:'2021.03.01',n:'컴퓨터활용능력 1급',o:'대한상공회의소'}],
    intro:'글자크기 11pt 고정 · 글자색 검정 · 양쪽정렬, 줄간격 160%로 고정 · 500자 이내로 작성해 주세요.',cdesc:'가장 최근 이력 1개, 대표 이력 1개, 가장 첫 교육 관련 이력 1개 이렇게 3개 써 주세요. (글자크기 11pt · 500자 이내)'}};
  const h=ivqCvHtml(EX,true,'','').replace(ivqAtDate(''),'20&nbsp;&nbsp;&nbsp;&nbsp;년&nbsp;&nbsp;&nbsp;&nbsp;월&nbsp;&nbsp;&nbsp;&nbsp;일').replace('<td rowspan="5" class="ivqcv-ph">사진</td>','<td rowspan="5" class="ivqcv-ph">사진<br><span style="font-size:12px">(3×4)<br>필수</span></td>');
  return `<div class="ov ivqov" data-act="ivqformpvx"><div class="ivqdm ivqpvm" role="dialog" aria-modal="true" aria-label="이력서 양식 미리보기"><div class="row between" style="gap:8px"><div><b>지정 이력서 양식 미리보기</b><div class="small muted">회색 글씨는 예시 · 안내입니다. 내려받은 한글 파일에 그대로 작성해 올려 주세요.</div></div><button class="btn sm" data-act="ivqformpvx">닫기</button></div>
   <div class="ivqpv-in">${h}</div>
   <div class="row" style="justify-content:flex-end;gap:6px"><button class="btn" data-act="ivqformpvx">닫기</button><a class="btn pri" href="${IVQ_FORM_URL()}" download="신규강사_이력서_양식.hwp" target="_blank" rel="noopener">양식 내려받기 (.hwp)</a></div></div></div>`; }
function ivqCvBox(edit){ const P=ivpS(), m=P.cvMsg;
  return `<div class="ivqcvup"><div class="ivqcvup-r"><span class="ivqcvup-i" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg></span>
   <div style="flex:1;min-width:200px"><b>아래 두 방법 중 하나만 하시면 됩니다</b><ol class="ivqcvway small"><li><b>아래 칸에 바로 입력</b> · 파일 없이 이 화면에서 입력합니다.</li><li><b>지정 양식 파일 올리기</b> · 지정 이력서 양식(한글 .hwp · .hwpx)에 미리 작성해 둔 파일이 있으면 올려 주세요. 아래 칸이 자동으로 채워집니다.</li></ol><div class="small muted">파일을 올린 경우에도 양식에 없는 항목(소속 대학 · 강사 역할 · 분야 · 출강 가능 지역 · 자차 · 최종 학위)은 아래에서 골라 주세요.</div></div>
   <label class="btn sm pri" for="ivq-cvfile">${P.cvBusy?'읽는 중…':'이력서 파일 올리기'}</label><input type="file" id="ivq-cvfile" accept=".hwp,.hwpx" hidden ${P.cvBusy?'disabled':''}></div>
   <div class="ivqcvnote"><span><b>지정 양식만 올릴 수 있습니다.</b> 다른 이력서 양식 · PDF · 워드 · 사진 파일은 올릴 수 없습니다. 파일이 없으면 양식을 내려받지 말고 아래 칸에 바로 입력해 주세요.</span><span class="row" style="gap:6px;flex-wrap:nowrap"><button type="button" class="btn sm" data-act="ivqformpv">양식 미리보기</button><a class="btn sm" href="${IVQ_FORM_URL()}" download="신규강사_이력서_양식.hwp" target="_blank" rel="noopener">양식 내려받기 (.hwp)</a></span></div>
   ${m&&m.err?`<div class="ivqcvmsg bad"><b>${esc(m.err)}</b></div>`:m?`<div class="ivqcvmsg"><b>이력서에서 ${m.n}개 항목을 채웠습니다.</b> 노란 칸이 파일에서 읽은 내용입니다. 맞는지 확인하고 고칠 곳은 고쳐 주세요.<div class="small" style="margin-top:2px">읽지 못한 항목 · ${esc(m.miss.join(', '))} → 아래에서 직접 입력해 주세요</div></div>`:''}</div>`; }
const ivqSec = (i,sub) => `<div class="ivqsec" id="ivq-s${i}"><span class="ivqno">${i+1}</span>${IVQ_SECS[i]}${sub?`<span class="ivqsub">${sub}</span>`:''}${ivqSupChip(i)}</div>`;
/* 기존 강사 이력서 작성 머리말: 면접 시간을 이미 골랐는지에 따라 안내 */
function ivqTHead(){ const f=ivqF(), b=ivTBooked(), when=b&&b.slot?ivSlotLab(b.slot):'';
  return `<h3 style="margin:0">강사 이력서 작성</h3><div class="ivqlock wait"><b>${b?`면접 전에 강사 이력서를 작성해 주세요.${when?` 신청하신 면접 시간(${esc(when)})은 그대로입니다.`:''}`:'면접을 신청하기 전에 강사 이력서를 먼저 작성해 주세요. 제출하면 바로 면접 시간을 고를 수 있습니다.'}</b><span>${f._preN?'강사서류에 등록한 생년월일 · 학력 · 경력 · 자격증과 강사 명단의 정보를 미리 채워 두었습니다. 맞는지 확인하고 빈 칸을 채워 주세요.':'강사 명단의 정보를 미리 채워 두었습니다. 빈 칸을 채워 주세요.'} 신규 강사와 같은 이력서로, 면접 때 이 내용을 보고 진행합니다.</span></div>`; }
/* 강사 화면에서 이력서를 써야 하는지: 면접 완료 · 면제가 아니고, 진행 중인 기록(면접 대기 · 회차 신청)에 이력서가 없음. 새 서버(iv.pre 칸을 보냄)일 때만 */
const ivqTNeed = () => { const I=S.iv; return !!(ivqTM()&&I&&!I.hasScore&&Object.prototype.hasOwnProperty.call(I,'pre')&&!ivTApps().some(a=>a.cv&&(a.status==='pool'||IV_LIVE.includes(a.status)))); };
function ivqTSave(info,edit){ const P=ivpS(); if(P.qbusy||typeof window.ivTCall!=='function') return; P.qbusy=true; render();
  window.ivTCall('teacherIvCv',info).then(ok=>{ P.qbusy=false; if(ok){ P.qedit=''; P.pf=null; ivqFixClear(); P.qtry=false; window.scrollTo({top:0,behavior:'smooth'}); } render(); },()=>{ P.qbusy=false; render(); }); }   /* 실패하면 적은 내용을 그대로 둠 */
/* 등록 화면 (edit: 고치기 · 신청 확인에서) */
function ivPoolForm(edit){ const f=ivqF(), flds=IV_FIELDS, picked=[f.main,...(f.add||[])].filter(Boolean), cur=edit?ivqApps().find(a=>a.id===edit):null;
  const LL=ivqMissL(f,edit), M=[[],[],[],[],[],[]]; LL.forEach(x=>M[x.s].push(x.l)); IVQ_MISSK=ivpS().qtry?new Set(LL.map(x=>x.k)):new Set();
  const nd=ivqNd, rg2L=IV_RG[f.rg1]||[], tx=(k,l,a)=>`<label class="f"${nd(k)}>${k==='name'?`<span class="ivqlab">${l}${ivqFixH(k)}</span>`:l}<input class="${ivqRd(k).trim()}${k==='addr'&&ivqAddrFix(f.rg1,f.rg2,f.addr).clash?' ivqbad':''}" data-ivq="${k}" value="${esc(f[k]??'')}" ${a||''}></label>`, secN=edit?5:6, w=edit?'저장':'제출';
  const noCk=g=>`<label class="ivqna-ck"><input type="checkbox" data-ivqno="${g}" ${ivqNoOn(f,g)?'checked':''}>해당 없음</label>`;
  const home=f.rg1?((IV_RG[f.rg1]||[]).length?(f.rg2?f.rg1+' '+f.rg2:''):f.rg1):'';
  return `<div class="panel ivform ivq ivqlay">
   <nav class="ivqnav" aria-label="입력 순서">${IVQ_SECS.slice(0,secN).map((t,i)=>i===5&&ivqTM()?'서명 · 동의':t).map((t,i)=>`<button type="button" class="${M[i].length?'':'ok'}${ivqSupChip(i)?' sup':''}" data-sec="${i}" data-act="ivqjump" data-v="${i}"><span class="ivqno">${i+1}</span>${t}</button>`).join('')}</nav>
   <div class="stack ivqmain">
   ${edit?`<div class="row between"><h3 style="margin:0">${ivqTM()?'강사 이력서':'신규 강사 등록'} ${ivqSupNow()?'보완':'고치기'}</h3><button class="btn sm" data-act="ivqeditx">닫기</button></div>${ivqSupNow()?ivqSupBanner(ivqSupNow(),false):'<div class="ivqlock"><b>담당자가 등록 확인을 하기 전까지만 고칠 수 있습니다.</b><span>등록 확인을 마친 뒤에는 고칠 수 없습니다.</span></div>'}`:ivqTM()?ivqTHead():`<h3 style="margin:0">강사 정보 입력</h3>`}
   ${ivqCvBox(edit)}
   <div class="ivqwarn"><b>모든 칸을 채워야 ${w}할 수 있습니다.</b><span>빈 칸이 하나라도 있으면 ${w}되지 않습니다. 자격증 · 경력이 없으면 그 칸의 「해당 없음」에 체크해 주세요.</span></div>
   ${ivqSec(0,'이력서 머리 부분')}
   <div class="ivqph"><label class="ivqpbox${ivqRd('photo')}"${nd('photo')}>${f.photo?`<img src="${f.photo}" alt="증명사진">`:edit&&cur&&cur.cv&&cur.cv.hasPhoto?'<span>등록된 사진 있음<br>바꾸려면 누르기</span>':'<span>증명사진<br>(3×4)<br><em>눌러서 올리기</em></span>'}<input type="file" id="ivq-photo" accept="image/*" hidden></label>
    <div class="ivgrid" style="flex:1">${edit?`${ivqNameOpen()?`<div class="ivqnm">${tx('name','이름','autocomplete="name" aria-describedby="ivq-name-h"')}<span class="small muted" id="ivq-name-h">보완 요청 중이라 고칠 수 있습니다. 바꾸면 다음부터 바뀐 이름으로 로그인합니다.</span></div>`:`<label class="f">이름<input value="${esc(cur?cur.name||'':'')}" disabled></label>`}<label class="f">휴대폰<input value="${esc((ivqTM()?ivqTPre().phone:((S.ivMine||{}).cred||{}).phone)||'')}" disabled></label>`:f.idLock?`<label class="f">이름<input value="${esc(f.name||'')}" disabled></label><label class="f">휴대폰<input value="${esc(f.phone||'')}" disabled></label>`:`${tx('name','이름','autocomplete="name"')}${tx('phone','휴대폰','inputmode="tel" placeholder="010-0000-0000" autocomplete="tel"')}`}
    ${tx('email','이메일','inputmode="email" autocomplete="email"')}<label class="f"${nd('birth')}>생년월일<input type="date" class="${ivqRd('birth').trim()}" data-ivq="birth" value="${esc(f.birth||'')}"></label>
    ${tx('aff','소속','placeholder="예: 프리랜서, ○○협동조합"')}${tx('job','직업','placeholder="예: 전문강사, 대학생"')}</div></div>
   <div class="ivgrid ivqhome"><label class="f"${nd('rg1')}>거주 지역 · 시 · 도<select class="${ivqRd('rg1').trim()}" data-ivqs="rg1"><option value="">고르세요</option>${Object.keys(IV_RG).map(x=>`<option ${x===f.rg1?'selected':''}>${x}</option>`).join('')}</select></label>
    ${rg2L.length?`<label class="f"${nd('rg2')}>시 · 군 · 구<select class="${ivqRd('rg2').trim()}" data-ivqs="rg2"><option value="">고르세요</option>${rg2L.map(x=>`<option ${x===f.rg2?'selected':''}>${x}</option>`).join('')}</select></label>`:''}
    ${tx('addr','상세 주소 (시 · 군 · 구 다음부터)','placeholder="예: 서북구 불당동" autocomplete="street-address" aria-describedby="ivq-addr-pv"')}<div class="ivqaddrpv" id="ivq-addr-pv" ${ivqAddrPvH(f)?'':'hidden'}>${ivqAddrPvH(f)}</div></div>
   ${ivqSec(1,'어떤 수업을 어디서')}
   <div class="f"${nd('univ')}><span>소속 대학</span><div class="ivqcs">${IVQ_UNIV().map(v=>ivqChip('univ',v,f.univ===v,ivqUnivLab(v))).join('')}</div><div class="small muted" style="margin-top:2px">등록 관리와 면접 안내를 담당할 대학을 정하는 것입니다. 고른 대학의 수업만 할 수 있는 것은 아니며, 선발되면 다른 대학 수업에도 신청할 수 있습니다.</div></div>
   ${edit||ivqTM()?'':`<div class="f"${nd('oiv')}><span>다른 대학에서 앵커늘봄 강사 면접을 본 적이 있나요?</span>${ivqOtherFields({has:f.oiv,orgs:f.oivOrgs,year:f.oivYear},(k,v,on,l)=>ivqChip({has:'oiv',orgs:'oivOrgs',year:'oivYear'}[k],v,on,l))}</div>`}
   <div class="f"${nd('role')}><span>강사 역할 (둘 다 가능하면 둘 다)</span><div class="ivqcs">${['주강사','보조강사'].map(v=>ivqChip('role',v,(f.role||[]).includes(v))).join('')}</div></div>
   ${(()=>{ /* 11.484 분야: ① 주 분야 → 그 바로 아래 상세 과목 / ② 추가 분야(7개 그대로, 주 분야는 흐리게) → 고른 분야마다 상세 과목 */
     const sub=(fl,main)=>{ const L=(f.subj||{})[fl]||[], n=L.length; return `<div class="ivqsj${n?'':' need'}" role="group" aria-labelledby="ivqs-${esc(fl)}"${nd('subj:'+fl)}><div class="ivqsj-h"><span class="ivqsj-t${main?' m':''}">${main?'주 분야':'추가 분야'}</span><b id="ivqs-${esc(fl)}">${esc(fl)} 상세 과목</b><span class="ivqsj-n${n?' ok':''}" aria-live="polite">${n} / 3${n?'':' · 1개 이상'}</span></div><div class="ivqcs">${(IVQ_SUBJ[fl]||[]).map(v=>`<button type="button" class="ivqc ${L.includes(v)?'on':''}" data-act="ivqsubj" data-f="${esc(fl)}" data-v="${esc(v)}" aria-pressed="${L.includes(v)}">${esc(v)}</button>`).join('')}</div></div>`; };
     return `<div class="f ivqfl"${nd('main')}><span class="ivqfl-q"><i aria-hidden="true">1</i>주 분야 <em class="muted">1개</em> <b class="ivqreq">필수</b></span><div class="ivqcs">${flds.map(v=>ivqChip('main',v,f.main===v)).join('')}</div>${f.main?sub(f.main,true):''}</div>
     <div class="f ivqfl ivqfl2"><span class="ivqfl-q"><i aria-hidden="true">2</i>추가 분야 <em class="muted">선택 · 여러 개</em></span><div class="ivqcs">${flds.map(v=>v===f.main?`<button type="button" class="ivqc ivqc-m" disabled title="주 분야로 골랐습니다">${esc(v)} · 주 분야</button>`:ivqChip('add',v,(f.add||[]).includes(v))).join('')}</div>${(f.add||[]).filter(v=>v!==f.main).map(fl=>sub(fl,false)).join('')}</div>`; })()}
   ${picked.length?tx('etc','그 밖에 운영할 수 있는 과목 (선택)','placeholder="예: 클레이아트, 마술"'):''}
   <div class="ivqbox"${nd('area')}><div class="ivqbox-h"><b>출강 가능 지역</b><span class="small muted">수업하러 갈 수 있는 곳 · 여러 개 선택</span>${home&&!(f.area||[]).includes(home)?`<button type="button" class="lnk small" data-act="ivqchip" data-k="area" data-v="${esc(home)}" style="margin-left:auto">+ 거주 지역(${esc(home.split(' ').pop())}) 넣기</button>`:''}</div>
    ${(f.area||[]).length?`<div class="small" style="margin-bottom:4px">고른 지역 <b>${(f.area||[]).length}곳</b> · ${esc((f.area||[]).map(x=>x.split(' ').pop()).join(', '))}</div>`:''}
    ${Object.entries(IV_RG).map(([a,L])=>`<div class="ivqrg"><b>${esc(a.replace(/특별자치시|광역시/,''))}</b><div class="ivqcs">${(L.length?L:[a]).map(v=>{ const key=L.length?a+' '+v:a; return ivqChip('area',key,(f.area||[]).includes(key),L.length?v:'전체'); }).join('')}</div></div>`).join('')}</div>
   <div class="f"${nd('car')}><span>자차</span><div class="ivqcs">${IVQ_CAR.map(v=>ivqChip('car',v,f.car===v)).join('')}</div></div>
   ${ivqSec(2)}
   <div class="ivgrid ivqone"><label class="f"${nd('degree')}>최종 학위<select data-ivqs="degree"><option value="">고르세요</option>${IVQ_DEG.map(x=>`<option ${x===f.degree?'selected':''}>${x}</option>`).join('')}</select></label></div>
   <div class="f"${nd('edu')}><span class="ivqlab">학력 <em class="muted">최근순 · 쓰는 줄은 세 칸 모두</em></span>${ivqRowsHtml('edu',f)}</div>
   <div class="f"${nd('cert')}><span class="ivqlab">자격증 <em class="muted">${f.noCert?'':'쓰는 줄은 세 칸 모두 · 없으면 「해당 없음」'}</em>${noCk('cert')}</span>${ivqRowsHtml('cert',f)}</div>
   ${ivqSec(3)}
   <div class="ivgrid ivqone">${f.noCareer?`<label class="f">교육 경력(년)<input value="0" disabled></label>`:tx('years','교육 경력(년)','inputmode="numeric" maxlength="2" placeholder="숫자만"')}</div>
   <div class="f"${nd('career')}><span class="ivqlab">경력 <em class="muted">${f.noCareer?'':'3칸 모두 채워 주세요 · 같은 경력을 두 칸에 써도 됩니다 · 교육 관련 경력이 없으면 「해당 없음」'}</em>${noCk('career')}</span>${ivqRowsHtml('career',f)}</div>
   ${ivqSec(4,'<span class="ivqtag">면접 참고용 · 학교로 보내는 이력서에는 들어가지 않습니다</span>')}
   <label class="f"${nd('intro')}>자기소개서 <span class="small muted" id="ivq-n-intro">${String(f.intro||'').length}/500</span><textarea class="${ivqRd('intro').trim()}" data-ivq="intro" rows="5" maxlength="520">${esc(f.intro||'')}</textarea></label>
   <label class="f"${nd('cdesc')}>경력기술서 <span class="small muted" id="ivq-n-cdesc">${String(f.cdesc||'').length}/500</span><textarea class="${ivqRd('cdesc').trim()}" data-ivq="cdesc" rows="5" maxlength="520" placeholder="가장 최근 · 대표 · 첫 교육 관련 경력을 중심으로">${esc(f.cdesc||'')}</textarea></label>
   ${edit?'':`${ivqTM()?`<div class="ivqsec" id="ivq-s5"><span class="ivqno">6</span>서명 · 동의</div>`:`${ivqSec(5,'강사 로그인에 씀')}
    <div class="ivgrid"${nd('pin')}><label class="f">비밀번호 (숫자 6~12자리)<input id="ivq-pin" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password" value="${esc(IVQPIN.a)}"></label><label class="f">비밀번호 확인<input id="ivq-pin2" type="password" inputmode="numeric" maxlength="12" autocomplete="new-password" value="${esc(IVQPIN.b)}"></label></div>
    <div class="small muted">선발되면 강사 포털 로그인에도 이 비밀번호를 그대로 씁니다. 잊지 않게 기억해 주세요.</div>
    <div class="ivqlock"><b>제출 뒤 고칠 내용이 있으면 강사 로그인에 이 비밀번호를 넣고 들어가 고칠 수 있습니다.</b><span>단, <u>담당자가 등록 확인을 마친 뒤에는 등록 내용을 고칠 수 없습니다.</u> 제출 전에 한 번 더 확인해 주세요.</span></div>`}
    ${ivqSignBox(f,false,null)}
    <details class="ivagree"><summary>개인정보 수집 · 이용 안내</summary><dl class="kv small"><dt>수집 목적</dt><dd>강사 면접 안내 · 진행, 선발 시 강사 명단 등록과 계약 서류(이력서) 작성</dd><dt>수집 항목</dt><dd>이름, 휴대폰, 이메일, 생년월일, 주소, 사진, 서명, 학력 · 경력 · 자격, 소속 · 직업, 운영 분야, 지역, 자차 여부, 자기소개 · 경력기술</dd><dt>보유 기간</dt><dd>등록 후 1년 (선발 시 강사 명단 등록 기간)</dd></dl></details>
    <label class="ivradio"${nd('agree')}><input type="checkbox" data-ivq="agree" ${f.agree?'checked':''}><span>개인정보 수집 · 이용에 동의합니다</span></label>`}
   ${edit?`<div class="ivqsec" style="border-top:1px solid var(--line);padding-top:12px">서명${ivqSupChip(-1)}</div>${ivqSignBox(f,true,cur)}`:''}
   <div class="ivqneedbox${LL.length?'':' ok'}" id="ivq-needbox" role="status">${ivqNeedBox(LL,edit)}</div>
   <div class="row" style="gap:6px"><button class="btn pri" data-act="${edit?'ivqsave':ivqTM()?'ivqtsend':'ivqsend'}" ${ivpS().qbusy?'disabled':''}>${ivpS().qbusy?(edit?'저장 중…':'제출하는 중…'):edit?(ivqSupNow()?'보완해서 저장':'고친 내용 저장'):'제출하기'}</button>${edit?'<button class="btn" data-act="ivqeditx">취소</button>':''}</div></div></div>${ivqFormPv()}`; }
/* 서버로 보낼 값. edit = 고치는 신청의 id(새 등록이면 false) */
function ivqInfo(edit){ const f=ivqF(), rows=g=>(f[g]||[]).map(r=>r||{}).filter(ivqRowHas), noCareer=ivqNoIs(f,'career'), noCert=ivqNoIs(f,'cert');
  if(!edit){ if(!String(f.name||'').trim()) return {err:'이름을 적어 주세요'}; if(!/^010\d{8}$/.test(digits(f.phone))) return {err:'휴대폰 번호(010)를 정확히 적어 주세요'}; }
  if(!f.univ) return {err:'소속 대학을 골라 주세요'};
  if(!(f.role||[]).length) return {err:'강사 역할(주강사 · 보조강사)을 골라 주세요'};
  if(!f.birth) return {err:'생년월일을 넣어 주세요'};
  if(!edit&&!f.photo) return {err:'증명사진을 올려 주세요'};
  if(!f.main) return {err:'주 분야를 골라 주세요'};
  if(!f.rg1||((IV_RG[f.rg1]||[]).length&&!f.rg2)) return {err:'거주 지역1 · 지역2를 골라 주세요'};
  const ax=ivqAddrFix(f.rg1,f.rg2,f.addr); if(ax.clash) return {err:`상세 주소에 위에서 고른 지역과 다른 「${ax.clash}」${ivqIga(ax.clash)} 적혀 있습니다. 지역을 다시 고르거나 상세 주소를 고쳐 주세요`};
  if(!(f.area||[]).length) return {err:'출강 가능 지역을 하나 이상 골라 주세요'};
  if(!noCareer&&![0,1,2].every(i=>ivqRowOk(f,'career',i))) return {err:'경력 3칸을 모두 채우거나 「해당 없음」에 체크해 주세요'};
  if(!noCert&&ivqRowsBad(f,'cert')) return {err:'자격증을 적거나 「해당 없음」에 체크해 주세요'};
  if(!String(f.intro||'').trim()||!String(f.cdesc||'').trim()) return {err:'자기소개서와 경력기술서를 적어 주세요'};
  if(String(f.intro).length>500||String(f.cdesc).length>500) return {err:'자기소개서 · 경력기술서는 500자 이내로 적어 주세요'};
  const cv={univ:f.univ,role:f.role,aff:f.aff||'',job:f.job||'',degree:f.degree||'',main:f.main,add:(f.add||[]).filter(x=>x!==f.main),subj:f.subj||{},etc:f.etc||'',rg1:f.rg1,rg2:f.rg2||'',addr:ax.v,area:f.area,car:f.car||'',birth:f.birth,edu:rows('edu'),career:noCareer?[]:rows('career'),noCareer,cert:noCert?[]:rows('cert'),noCert,intro:f.intro,cdesc:f.cdesc};
  if(!edit&&!f.sign) return {err:'서명 칸에 서명해 주세요'};
  if(edit&&!f.sign){ const cur=ivqApps().find(a=>a.id===edit); if(!(cur&&cur.cv&&cur.cv.hasSign)) return {err:'서명 칸에 서명해 주세요'}; }
  const info={cv,org:f.univ,sign:f.sign||'',email:f.email||'',years:noCareer?'0':(f.years||''),photo:f.photo||''};
  if(edit&&ivqNameOpen()){ const nm=ivqNm(f.name); if(!IVQ_NAME_RE.test(nm)) return {err:'이름을 확인해 주세요 (한글 또는 영문 2~20자)'}; if(nm.replace(/\s/g,'')!==String(ivqCurName()).replace(/\s/g,'')) info.name=nm; }
  if(!edit&&ivqTM()){ if(!f.agree) return {err:'개인정보 수집 · 이용에 동의해 주세요'}; info.agree=true; }
  else if(!edit){ if(!f.oiv) return {err:'다른 대학에서 면접을 본 적이 있는지 골라 주세요'}; if(f.oiv==='yes'&&!(f.oivOrgs||[]).length) return {err:'면접을 본 대학을 골라 주세요'}; if(f.oiv==='yes'&&!f.oivYear) return {err:'면접을 본 해를 골라 주세요'};
    info.otherIv=f.oiv==='yes'?{has:true,orgs:f.oivOrgs.filter(x=>ivqOUnivs().includes(x)),year:f.oivYear}:{has:false};
    if(!/^\d{6,12}$/.test(IVQPIN.a)) return {err:'비밀번호를 숫자 6~12자리로 정해 주세요'}; if(IVQPIN.a!==IVQPIN.b) return {err:'두 번 입력한 비밀번호가 다릅니다'}; if(!f.agree) return {err:'개인정보 수집 · 이용에 동의해 주세요'};
    Object.assign(info,{name:ivqNm(f.name),phone:f.phone,agree:true,pin:IVQPIN.a}); }
  return {info}; }
/* 지금 이 사람이 새로 신청할 수 있는 회차(신청 받는 중 + 아직 신청하지 않은 회차) */
const ivqOpenRounds = () => ivTSlotRounds();
/* 제출 뒤 팝업: 이후 절차 */
function ivqDoneModal(){ if(!ivpS().qdone) return ''; const has=ivqOpenRounds().length>0, booked=ivTApps().some(x=>x.rid&&IV_LIVE.includes(x.status));
  const st=[['접수 완료','제출한 이력서와 정보가 담당자에게 전달되었습니다.'],['면접 안내',has?'지금 열린 면접이 있습니다. 「이 정보로 면접 신청」을 눌러 시간을 고르세요.':booked?'이미 신청해 둔 면접 시간 그대로 진행됩니다.':ivTAllFull()?'추가 면접 일정이 열리면 문자로 안내해 드립니다.':'면접 일정이 열리면 문자로 안내해 드립니다.'],['면접 신청','안내를 받으면 강사 로그인에 이름 · 휴대폰 · 비밀번호를 넣고 들어와 면접 시간을 고릅니다. 등록 내용은 담당자가 등록 확인을 하기 전까지만 고칠 수 있습니다.'],['선발 · 강사 등록','면접에서 선발되면 강사 명단에 등록되어 수업 배치 신청을 할 수 있습니다.']];
  return `<div class="ov ivqov" data-act="ivqdonex"><div class="ivqdm" role="dialog" aria-modal="true" aria-label="제출 완료"><div class="ivqdm-h"><span class="ivnew-i" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><div><b>제출되었습니다</b><div class="small muted">앞으로 이렇게 진행됩니다</div></div></div>
   <ol class="ivqdm-s">${st.map(([t,d],i)=>`<li class="${i===0?'on':''}"><span>${i+1}</span><div><b>${t}</b><div class="small muted">${d}</div></div></li>`).join('')}</ol>
   <div class="small muted">등록 내용은 담당자가 등록 확인을 하기 전까지 강사 로그인 뒤 고칠 수 있습니다.</div>
   ${has?`<div class="ivstat open" style="margin:0"><b>지금 면접 신청을 받고 있습니다.</b><span>방금 입력한 정보로 바로 면접 시간을 고를 수 있습니다.</span></div>`:!booked&&ivTAllFull()?ivFullBox():''}
   <div class="row" style="justify-content:flex-end;gap:6px">${has?`<button class="btn" data-act="ivqdonex">나중에</button><button class="btn pri" data-act="ivqdonego">면접 시간 고르기 →</button>`:'<button class="btn pri" data-act="ivqdonex">확인</button>'}</div></div></div>`; }
/* ---------- 다른 대학 면접 여부: 등록 양식 · 신청 확인 · 로그인한 강사 공통 ---------- */
const IVQ_OYEARS = ['2025','2026'];
const ivqOUnivs = () => IVQ_UNIV().filter(o=>o!==MY_ORG);
const ivqOChip = (k,v,on,l) => `<button type="button" class="ivqc ${on?'on':''}" data-act="ivqochip" data-k="${k}" data-v="${esc(v)}" aria-pressed="${!!on}">${esc(l||v)}</button>`;
const ivqOtherFields = (o,chip) => `<div class="ivqcs">${[['no','없습니다'],['yes','있습니다']].map(([v,l])=>chip('has',v,o.has===v,l)).join('')}</div>
   ${o.has==='yes'?`<div class="ivqosub"><span class="small">면접을 본 대학 <em class="muted">여러 곳이면 모두</em></span><div class="ivqcs">${ivqOUnivs().map(v=>chip('orgs',v,(o.orgs||[]).includes(v),ivqUnivLab(v))).join('')}</div>
    <span class="small">면접을 본 해</span><div class="ivqcs">${IVQ_OYEARS.map(v=>chip('year',v,o.year===v,v+'년')).join('')}</div>
    <div class="ivqlock wait"><b>그 대학에서 면접 결과를 등록하면 면접을 다시 보지 않아도 됩니다.</b><span>등록을 마친 뒤 면접을 본 대학 담당자에게 면접 결과 등록을 요청해 주세요. 그 대학 화면에도 결과 등록을 기다리는 강사로 표시됩니다.</span></div></div>`:''}`;
/* 강사 화면: 대학마다 결과 대기 · 결과 등록 · 기록 없음 (강사에게는 「점수」라고 쓰지 않음) */
function ivqOtherBox(a){ const o=a&&a.other; if(!o||!o.has) return '';
  const ct=L=>(L||[]).filter(x=>x.phone).map(x=>[x.name,x.pos,x.phone].filter(Boolean).join(' ')).join(' / ');
  return `<div class="stack" style="gap:6px;margin-top:8px">${(o.orgs||[]).map(g=>g.st==='done'?`<div class="ivqlock ok"><b>${esc(g.org)} 면접 결과가 등록되었습니다.</b><span>면접 완료로 처리되어 면접을 다시 보지 않아도 됩니다.</span></div>`
    :g.st==='none'?`<div class="ivqlock"><b>${esc(g.org)}에서 면접 기록을 찾지 못했습니다.</b><span>면접 일정이 열리면 면접을 신청해 주세요.</span></div>`
    :`<div class="ivqlock wait"><b>${esc(g.org)} 면접 결과 등록을 기다리고 있습니다 (${esc(o.year)}년 면접).</b><span>${esc(g.org)} 담당자에게 면접 결과 등록을 요청해 주세요. 결과가 등록되면 면접을 다시 보지 않아도 됩니다.${ct(g.ct)?`<br>문의. ${esc(ct(g.ct))}`:''}</span></div>`).join('')}</div>`; }
const ivqOtherWaitT = a => !!(a&&a.other&&a.other.has&&(a.other.orgs||[]).some(g=>g.st==='wait'));
/* 질문 상자: id = 신규 등록 기록 ID 또는 't'(로그인한 강사) */
function ivqOtherAsk(id){ const U=S.ui, o=U.ivoF||(U.ivoF={has:'',orgs:[],year:''}), busy=id==='t'?U.ivoBusy:ivpS().qbusy;
  return `<div class="ivqoask"><b>다른 대학에서 앵커늘봄 강사 면접을 본 적이 있나요?</b>${ivqOtherFields(o,ivqOChip)}
   <div class="row" style="gap:6px;margin-top:8px"><button class="btn sm pri" data-act="ivqosave" data-v="${esc(id)}" ${busy?'disabled':''}>${busy?'저장 중…':'답 저장'}</button>${U.ivoEdit===id?'<button class="btn sm" data-act="ivqox">취소</button>':''}</div></div>`; }
/* 신청 확인에서 보이는 면접 대기 카드 */
/* 관리자 「일정 초기화」로 면접 대기가 된 기록: 이전 시간 안내. 이력서가 없는 기록(bare: 기존 강사 · 예전 신청)은 등록 내용 · 다른 대학 질문 없이 시간만 다시 고름 */
const ivqRsBox = (a,n) => a.reset?`<div class="ivqlock wait"><b>담당자가 면접 일정을 조정해 고르신 면접 시간이 취소되었습니다</b><span>이전 시간: ${esc([a.reset.title,ivSlotLab(a.reset.slot)].filter(Boolean).join(' '))}. ${n?'「이 정보로 면접 신청」을 눌러 면접 시간을 다시 골라 주세요.':'면접 일정이 열리면 다시 고를 수 있습니다.'}</span></div>`:'';
function ivPoolCard(a){ const tm=ivqTM(), U=S.ui, R=ivqOpenRounds(), booked=ivTApps().some(x=>x.rid&&IV_LIVE.includes(x.status)), ap=U.ivqApp===a.id, r=ap?(R.find(x=>x.id===U.ivqRid)||R[0]):null, cv=a.cv||{}, bare=!a.cv&&!a.hasCv;
  const supReq=!bare&&!a.chk&&a.sup&&!a.sup.doneAt, supDone=!bare&&!a.chk&&a.sup&&a.sup.doneAt, nm=tm?'이력서':'등록';
  const st=a.chk?`<span class="ivp ok">${nm} 확인 완료</span>`:supReq?'<span class="ivp sr">보완 요청</span>':supDone?'<span class="ivp sd">보완 제출 · 확인 대기</span>':bare?'<span class="ivp g">면접 대기</span>':`<span class="ivp w">${nm} 확인 전</span>`;
  const kv=bare?[]:[['소속 · 분야',`${cv.univ?`<b>${esc(orgShort(cv.univ))}</b> · `:''}${esc([cv.main,...(cv.add||[])].filter(Boolean).join(' · '))}`],['거주 · 출강',`${esc([cv.rg1,cv.rg2].filter(Boolean).join(' '))} <span class="muted">· 출강 가능 ${esc((cv.area||[]).map(x=>x.split(' ').pop()).join(', '))}</span>`]];
  if(a.reset) kv.push(['면접 일시',`<span class="ivc3-no">취소됨</span> <span class="muted">담당자가 일정을 조정해 ${esc([a.reset.title,ivSlotLab(a.reset.slot)].filter(Boolean).join(' '))} 시간이 취소되었습니다</span>`]);
  let todo='';
  if(ivTFailUntil()) todo=ivTFailNote();
  else if(ap&&r) todo=`<div class="ivc3-q">면접 날짜와 시간을 골라 주세요</div>${R.length>1?`<div class="ivrsel">${R.map(x=>`<button class="ivtc pick ${x.id===r.id?'on':''}" data-act="ivqrid" data-v="${esc(x.id)}"><b>${esc(x.title)}</b><span class="small muted">${esc(orgShort(x.org))} · ${esc(x.place||'')}</span></button>`).join('')}</div>`:`<div class="ivc3-m"><b>${esc(r.title)}</b> · ${esc(r.place||'')}</div>`}${ivSlotPick(r,U.ivqSlot||'','ivqslot')}
     <div class="ivc3-btns"><button class="btn pri" data-act="ivqgo" data-v="${esc(a.id)}" ${U.ivqSlot?'':'disabled'}>${U.ivqSlot?esc(ivSlotLab(U.ivqSlot))+' 면접 신청하기':'시간을 고르세요'}</button><button class="btn" data-act="ivqappx">돌아가기</button></div>`;
  else if(!bare&&!tm&&(a.other===null||U.ivoEdit===a.id)) todo=ivqOtherAsk(a.id);
  else if(supReq) todo=ivqSupBanner(a.sup,a.id);
  else if(R.length&&!tm) todo=`<div class="ivc3-q">면접 시간을 골라 신청해 주세요</div><div class="ivc3-btns"><button class="btn pri" data-act="ivqapp" data-v="${esc(a.id)}">면접 시간 고르기</button></div>`;
  else if(tm&&!R.length&&!booked&&ivTAllFull()) todo=ivFullBox();
  else if(tm) todo=`<div class="ivc3-m">${R.length?'아래 「면접 신청」에서 면접 시간을 고르세요. 이 이력서가 그 신청에 함께 들어갑니다.':'면접 일정이 열리면 이 화면에서 면접을 신청할 수 있습니다.'}</div>`;
  else if(!booked&&ivTAllFull()) todo=ivFullBox();
  else todo=`<div class="ivc3-m">${booked?'신청한 면접은 아래 카드에서 확인할 수 있습니다.':'할 일 없음 · 면접 일정이 열리면 문자로 안내해 드립니다.'}</div>`;
  const other=bare||tm||a.other===null||U.ivoEdit===a.id?'':ivqOtherBox(a);
  const canEdit=!bare&&!a.chk&&!supReq;
  const foot=ap?ivRuleBox():`${R.length?ivRuleBox():''}${ivFootLinks([canEdit?`<button class="lnk" data-act="ivqedit" data-v="${esc(a.id)}" title="담당자가 확인하기 전까지만 고칠 수 있습니다">${tm?'이력서 고치기':'등록 내용 고치기'}</button>`:'',ivqOtherWaitT(a)&&U.ivoEdit!==a.id?`<button class="lnk" data-act="ivqoedit" data-v="${esc(a.id)}">면접 본 대학 · 해 고치기</button>`:'',tm?'':`<button class="lnk dz" data-act="ivacancel" data-v="${esc(a.id)}">등록 취소</button>`])}`;
  return ivCard({pick:!!(ap&&r),title:bare?'면접 시간 다시 고르기':(tm?'강사 이력서':'신규 강사 등록'),sub:bare?'':`${esc(a.at||'')} 제출`,st,kv,todo:todo+other,foot}); }
function ivqPoolAct(id,act,data,msg){ const C=(S.ivMine||{}).cred, P=ivpS(); if(!C||P.qbusy) return; P.qbusy=true; render();
  ivCall('ivPoolAct',C.name,C.phone,C.pin,id,act,data).then(d=>{ P.qbusy=false; S.ivMine={...S.ivMine,apps:d.apps||[],rounds:d.rounds||[],cred:d&&d.name?{...C,name:d.name}:C}; ivDoneSync(); if(act==='update'){ P.qedit=''; P.pf=null; ivqFixClear(); P.qtry=false; } if(act==='apply'){ S.ui.ivqApp=''; S.ui.ivqSlot=''; } if(act==='other'){ S.ui.ivoF=null; S.ui.ivoEdit=''; } render(); toast(msg); window.scrollTo({top:0,behavior:'smooth'}); }).catch(e=>{ P.qbusy=false; render(); toast(ivErr(e)); }); }
function ivqAct(a,el){ const U=S.ui, P=ivpS(), f=()=>ivqF();
  switch(a){
    case 'ivqchip': { const F=f(), k=el.dataset.k, v=el.dataset.v;
      if(k==='main'){ F.main=F.main===v?'':v; F.add=(F.add||[]).filter(x=>x!==F.main); }
      else if(k==='car'){ F.car=F.car===v?'':v; }
      else if(k==='univ'){ F.univ=v; }
      else if(k==='oiv'||k==='oivYear'){ F[k]=F[k]===v?'':v; }
      else { const L=new Set(F[k]||[]); L.has(v)?L.delete(v):L.add(v); F[k]=[...L]; }
      const keep=[F.main,...(F.add||[])]; Object.keys(F.subj||{}).forEach(x=>{ if(!keep.includes(x)) delete F.subj[x]; }); return true; }
    case 'ivqsubj': { const F=f(), fl=el.dataset.f, v=el.dataset.v, L=new Set((F.subj||{})[fl]||[]); if(L.has(v)) L.delete(v); else { if(L.size>=3){ toast('상세 과목은 3개까지 고를 수 있습니다'); return; } L.add(v); } F.subj={...(F.subj||{}),[fl]:[...L]}; return true; }
    case 'ivqneedgo': ivqNeedGo(el.dataset.v); return false;
    case 'ivqochip': { const o=U.ivoF||(U.ivoF={has:'',orgs:[],year:''}), k=el.dataset.k, v=el.dataset.v;
      if(k==='orgs'){ const L=new Set(o.orgs||[]); L.has(v)?L.delete(v):L.add(v); o.orgs=[...L]; } else o[k]=o[k]===v?'':v; return true; }
    case 'ivqoedit': { const id=el.dataset.v, ap=id==='t'?ivTApps().find(x=>x.mode==='other'&&x.status!=='cancel'):ivTApps().find(x=>x.id===id), oo=ap&&ap.other;
      U.ivoEdit=id; U.ivoF=oo&&oo.has?{has:'yes',orgs:(oo.orgs||[]).map(g=>g.org),year:oo.year||''}:{has:'',orgs:[],year:''}; return true; }
    case 'ivqox': U.ivoEdit=''; U.ivoF=null; return true;
    case 'ivqosave': { const id=el.dataset.v, o=U.ivoF||{};
      if(!o.has){ toast('다른 대학에서 면접을 본 적이 있는지 골라 주세요'); return; }
      if(o.has==='yes'&&!(o.orgs||[]).length){ toast('면접을 본 대학을 골라 주세요'); return; }
      if(o.has==='yes'&&!o.year){ toast('면접을 본 해를 골라 주세요'); return; }
      const x=o.has==='yes'?{has:true,orgs:o.orgs,year:o.year}:{has:false};
      if(id==='t'){ if(typeof window.ivTCall!=='function'||U.ivoBusy) return; U.ivoBusy=true; render();
        window.ivTCall('teacherIvOther',x).then(()=>{ if(!x.has){ try{ localStorage.setItem('ivosaid:'+(S.ui.tAuth||''),'1'); }catch(e){} } U.ivoBusy=false; U.ivoEdit=''; U.ivoF=null; render(); }, ()=>{ U.ivoBusy=false; render(); }); return; }
      ivqPoolAct(id,'other',{otherIv:x},x.has?'답을 저장했습니다. 면접을 본 대학 담당자에게 면접 결과 등록을 요청해 주세요':'답을 저장했습니다'); return; }
    case 'ivqocancel': { if(!confirm('타대학 면접 결과 등록 요청을 취소할까요? 그 대학 화면에서도 빠집니다.')) return; if(typeof window.ivTCall!=='function') return; U.ivoBusy=true; render();
      window.ivTCall('teacherIvOther',{has:false}).then(()=>{ U.ivoBusy=false; render(); }, ()=>{ U.ivoBusy=false; render(); }); return; }
    case 'ivqsend': { if(P.qbusy) return; if(ivqBlocked(false)) return; const x=ivqInfo(false); if(x.err){ toast(x.err); return; } P.qbusy=true; render();
      ivCall('ivPool',x.info).then(d=>{ P.qbusy=false; P.done=d.app; S.ivMine={apps:[d.app,...ivqApps().filter(z=>z.id!==d.app.id)],rounds:d.rounds||[],cred:{name:x.info.name,phone:x.info.phone,pin:x.info.pin}}; P.pf=null; ivqFixClear(); P.qtry=false; P.qdone=true; IVQPIN.a=IVQPIN.b=''; render(); window.scrollTo({top:0,behavior:'smooth'}); }).catch(e=>{ P.qbusy=false; render(); toast(ivErr(e)); }); return; }
    case 'ivqedit': { const ap=ivqApps().find(x=>x.id===el.dataset.v); if(!ap) return; const c=JSON.parse(JSON.stringify(ap.cv||{})), pad=L=>[0,1,2].map(i=>(L||[])[i]||{});
      P.pf={...c,name:ap.name||((S.ivMine||{}).cred||{}).name||'',edu:pad(c.edu),career:pad(c.career),cert:pad(c.cert),email:ap.email||'',years:ap.years!=null?String(ap.years):''}; P.qedit=ap.id; P.qtry=false; return true; }
    case 'ivqeditx': { if(!confirm('고친 내용을 저장하지 않고 닫을까요?')) return; P.qedit=''; P.pf=null; ivqFixClear(); P.qtry=false; return true; }
    case 'ivqtsend': { if(P.qbusy||ivqBlocked(false)) return; const x=ivqInfo(false); if(x.err){ toast(x.err); return; } ivqTSave(x.info,false); return; }
    case 'ivqsave': { if(ivqBlocked(P.qedit)) return; const x=ivqInfo(P.qedit); if(x.err){ toast(x.err); return; } if(ivqTM()){ ivqTSave(x.info,true); return; } if(x.info.name&&!confirm(`이름을 「${ivqCurName()}」에서 「${x.info.name}」(으)로 바꿉니다.\n다음부터 강사 로그인은 바뀐 이름 · 휴대폰 · 비밀번호로 합니다. 저장할까요?`)) return; ivqPoolAct(P.qedit,'update',x.info,ivqSupNow()?'보완 내용을 저장했습니다. 담당자가 확인하면 등록 확인이 완료됩니다':'등록 내용을 저장했습니다'); return; }
    case 'ivqdonex': P.qdone=false; return true;
    case 'ivqformpv': P.formPv=true; return true;
    case 'ivqformpvx': P.formPv=false; return true;
    case 'ivqdonego': { P.qdone=false; const a0=ivqApps().find(x=>x.status==='pool'), R=ivqOpenRounds(); if(a0&&R.length){ U.ivqApp=a0.id; U.ivqRid=R[0].id; U.ivqSlot=''; } setTimeout(()=>{ const c=document.querySelector('.ivchg'); if(c) c.scrollIntoView({behavior:'smooth',block:'center'}); },60); return true; }
    case 'ivqsignclr': { const F=f(); if(F.sign&&!confirm('지금 서명을 지우고 다시 쓸까요?')) return false; F.sign=''; F.signRedo=true; return true; }
    case 'ivqrowdel': { const F=f(), g=el.dataset.g, i=+el.dataset.i, L=(F[g]||[{},{},{}]).map(x=>({...(x||{})})), has=Object.values(L[i]||{}).some(v=>String(v||'').trim());
      if(has&&!confirm(`이 ${({edu:'학력',cert:'자격증'})[g]||''} 줄을 뺄까요? 적어 둔 내용이 지워집니다.`)) return false;
      const n=ivqRowN(g,F); L.splice(i,1); while(L.length<3) L.push({}); F[g]=L; F.rn={...(F.rn||{}),[g]:Math.max(1,n-1)}; ivqNavUpd(); return true; }
    case 'ivqrow': { const F=f(), g=el.dataset.g; F.rn={...(F.rn||{}),[g]:Math.min(3,ivqRowN(g,F)+1)}; return true; }
    case 'ivqjump': { const sec=document.getElementById('ivq-s'+el.dataset.v); if(sec) sec.scrollIntoView({behavior:'smooth',block:'start'}); return false; }
    case 'ivqapp': U.ivqApp=el.dataset.v; U.ivqRid=''; U.ivqSlot=''; return true;
    case 'ivqappx': U.ivqApp=''; U.ivqSlot=''; return true;
    case 'ivqrid': U.ivqRid=el.dataset.v; U.ivqSlot=''; return true;
    case 'ivqslot': U.ivqSlot=U.ivqSlot===el.dataset.v?'':el.dataset.v; return true;
    case 'ivqgo': { const R=ivqOpenRounds(), r=R.find(x=>x.id===U.ivqRid)||R[0]; if(!r||!U.ivqSlot){ toast('면접 시간을 골라 주세요'); return; } ivqPoolAct(el.dataset.v,'apply',{rid:r.id,slot:U.ivqSlot},`${ivSlotLab(U.ivqSlot)} 면접을 신청했습니다`); return; }
  }
  return undefined; }

/* ===== 관리자: 면접 대기 목록 ===== */
const IV_POOL_SMS_DEF = '[{대학}] {이름}님, 강사 면접 일정이 열렸습니다.\n회차: {회차}\n신청 기간: {신청기간}\n\n아래 주소의 강사 로그인에 이름 · 휴대폰 · 등록 때 정한 비밀번호를 넣고 「이 정보로 면접 신청」을 눌러 시간을 골라 주세요.\n{접속주소}\n문의. {담당자} {직위} {연락처}';
/* ===== 신규 등록(이력서) 기록의 모양 — 아래 목록 · 단계 계산의 바탕 =====
   · 강사가 신규 등록을 내면 기록 하나가 생김: mode 'pool' · status 'pool' · rid 없음 · cv(이력서)
   · 「이 정보로 면접 신청」으로 시간을 고르면 서버가 그 같은 기록을 회차 신청으로 바꿈: rid · slot · mode 'slot' · status 'applied', cv · chk · sup 는 그대로, poolAt = 등록한 때
     → 이력서는 「면접 대기」 기록에도, 시간을 고른 회차 신청 기록에도 있음 (기록이 둘로 나뉘지 않음)
   · 예전 신청서로 시간만 고른 신청은 회차 신청 기록에 cv가 없음. 그 사람이 신규 등록을 따로 냈으면 같은 이름 + 휴대폰으로 짝지음 */
const ivqIsPool = a => a.mode==='pool'&&!a.rid;
/* 이력서 확인 · 보완이 아직 의미 있는 기록: 면접 대기 중이거나, 시간을 고른 뒤 면접이 끝나기 전 */
const ivqLive = a => !!a&&(ivqIsPool(a)?a.status==='pool':!!a.cv&&IV_LIVE.includes(a.status));
const ivRegAll = () => ivAll('app').filter(a=>ivqIsPool(a)||(!!a.rid&&!!a.cv));
/* 등록한 때(시간을 고른 뒤에는 at 이 신청한 때로 바뀌므로 poolAt) · 차례 매기는 값('12/8 18:42'처럼 연도 없는 날짜도 맞게) */
const ivqRegAt = a => a.poolAt||a.at||'';
const ivqAtKey = at => { const v=String(at||'').trim(), d=new Date(), p=n=>String(n).padStart(2,'0'); let m=/^(\d{4})\D(\d{1,2})\D(\d{1,2})(?:\D+(\d{1,2}):(\d{2}))?/.exec(v);
  if(m) return m[1]+p(m[2])+p(m[3])+p(m[4]||0)+(m[5]||'00'); m=/^(\d{1,2})\D(\d{1,2})(?:\D+(\d{1,2}):(\d{2}))?/.exec(v); if(!m) return '';
  return String(+m[1]>d.getMonth()+1?d.getFullYear()-1:d.getFullYear())+p(m[1])+p(m[2])+p(m[3]||0)+(m[4]||'00'); };
/* ===== 보완 요청: 담당자가 항목 · 사유를 골라 보내면(a.sup) 강사 화면에 보이고, 강사가 고쳐 저장하면 서버가 a.sup.doneAt(보완 제출)을 붙임. 등록 확인 때 supHist로 옮김 =====
   항목 [키, 이름, 등록 화면 칸 번호(-1 서명, -2 칸 없음)] */
const IVQ_SUP = [['photo','사진',0],['info','인적사항',0],['field','분야 · 과목',1],['area','출강 가능 지역',1],['edu','학력',2],['cert','자격증',2],['career','경력',3],['intro','자기소개서',4],['cdesc','경력기술서',4],['sign','서명',-1],['etc','기타',-2]];
const ivqSupLab = k => (IVQ_SUP.find(x=>x[0]===k)||[k,k])[1];
const ivqSupSt = a => !ivqLive(a)||a.chk||!a.sup?'':a.sup.doneAt?'done':'req';
/* 보완 요청 중에는 이름도 강사가 고칠 수 있음(휴대폰은 본인 확인 열쇠라 그대로). 서버 ivPoolAct 'update' 가 같은 기준으로 받음 */
const IVQ_NAME_RE = /^[가-힣A-Za-z][가-힣A-Za-z\s]{0,18}[가-힣A-Za-z]$/;
const ivqNameOpen = () => !ivqTM()&&!!ivqSupNow();
const ivqCurName = () => { const P=ivpS(), a=ivqApps().find(x=>x.id===P.qedit); return (a&&a.name)||((S.ivMine||{}).cred||{}).name||''; };
const ivqSupNow = () => { const P=ivpS(); if(!P.qedit) return null; const a=ivqApps().find(x=>x.id===P.qedit); return a&&!a.chk&&a.sup&&!a.sup.doneAt?a.sup:null; };
const ivqSupChip = i => { const s=ivqSupNow(); if(!s) return ''; const L=(s.items||[]).filter(k=>(IVQ_SUP.find(x=>x[0]===k)||[])[2]===i); return L.length?`<span class="ivqsupc">보완 · ${L.map(ivqSupLab).join(' · ')}</span>`:''; };
function ivqSupBanner(sup,id){ return `<div class="ivqsupb"><b>등록 내용 보완이 필요합니다</b><div class="ivqsupb-i">${(sup.items||[]).map(k=>`<span class="ivqsupc">${esc(ivqSupLab(k))}</span>`).join('')}</div>${sup.why?`<div class="ivqsupb-w">${esc(sup.why)}</div>`:''}
  ${id?`<div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span class="small muted">${esc(sup.at||'')} 요청 · 고쳐서 저장하면 담당자에게 전달됩니다</span><button class="btn pri" data-act="ivqedit" data-v="${esc(id)}">등록 내용 고치기</button></div>`:'<span class="small muted">노란 표시가 있는 칸을 고친 뒤 아래 「보완해서 저장」을 눌러 주세요.</span>'}</div>`; }
const IV_SUP_SMS_DEF = '[{대학}] {이름}님, 신규 강사 등록 내용에 보완이 필요합니다.\n보완 항목: {보완항목}\n{사유}\n\n아래 주소의 강사 로그인에 이름 · 휴대폰 · 등록 때 정한 비밀번호를 넣고 「등록 내용 고치기」로 보완해 주세요.\n{접속주소}\n문의. {담당자} {직위} {연락처}';
const IV_RS_SMS_DEF = '[{대학}] {이름}님, 앵커늘봄 강사 면접 일정이 조정되어 고르신 면접 시간({이전시간})이 취소되었습니다.\n\n아래 주소의 강사 로그인에 이름 · 휴대폰 · 등록 때 정한 비밀번호를 넣고 「이 정보로 면접 신청」을 눌러 면접 시간을 다시 골라 주세요. 강사 로그인을 하신 분은 강사 화면의 「강사 면접」에서 고르셔도 됩니다.\n{접속주소}\n문의. {담당자} {직위} {연락처}';
const IV_KEPT_SMS_DEF = '[{대학}] {이름}님, 강사 면접 기록({면접일} {면접기관} 면접)이 있어 면접 없이 앵커늘봄 신규 강사 등록을 마쳤습니다.\n고르신 면접 시간({고른시간})은 취소되었습니다.\n\n배치 안내는 강사 화면에서 확인해 주세요.\n{접속주소}\n문의. {담당자} {직위} {연락처}';
/* kept: 기존 점수로 등록 완료 안내(확인 창에서만 보냄, 줄마다 「문자」 메뉴에는 없음 · 393) */
/* 11.469: 면접 마감 안내(빈칸이 없을 때 · 다음 회차 대기) · 이력서 접수 안내(접수 확인 · 회차가 열리면 안내) — 서버 2026.12.21-1 부터 보낸 표시(fsent · rsent)가 남음 */
const IV_FULL_SMS_DEF = '[{대학}] {이름}님, 이번 강사 면접 일정이 모두 마감되었습니다.\n등록하신 이력서는 그대로 보관되며, 다음 면접 일정이 열리면 문자로 안내해 드립니다. 다시 등록하실 필요는 없습니다.\n문의. {담당자} {직위} {연락처}';
const IV_RECV_SMS_DEF = '[{대학}] {이름}님, 신규 강사 등록(이력서)이 정상적으로 접수되었습니다.\n면접 일정이 열리면 등록하신 휴대폰으로 안내해 드립니다. 다시 등록하실 필요는 없습니다.\n문의. {담당자} {직위} {연락처}';
const IVQ_SK = {iv:['면접 신청 안내','poolSms'],full:['면접 마감 안내','fullSms'],recv:['이력서 접수 안내','recvSms'],sup:['보완 요청 안내','supSms'],rs:['면접 시간 재선택 안내','rsSms'],kept:['기존 점수 등록 안내','keptSms']};
const IVQ_SK_DEF = {iv:IV_POOL_SMS_DEF,full:IV_FULL_SMS_DEF,recv:IV_RECV_SMS_DEF,sup:IV_SUP_SMS_DEF,rs:IV_RS_SMS_DEF,kept:IV_KEPT_SMS_DEF};
const IVQ_SK_TITLE = {full:'강사 면접 마감 안내',recv:'신규 강사 등록 접수 안내'};
/* 신청 받는 회차에 남은 빈칸이 하나도 없음(신청 받는 회차가 없을 때 포함) */
const ivqAllFull = () => ivRounds().filter(ivqOpenR).every(x=>!ivRFreeAdm(x));
function ivqSimpleText(a,k){ const url=S.webAppUrl?S.webAppUrl+'?r=teacher':'';
  return smsSafe(String(ivqTplK(k)).replace(/\{([^{}\s]+)\}/g,(all,x)=>({대학:orgShort(a.org||MY_ORG),이름:a.name,접속주소:url,담당자:smsWho(),담당자전화:smsTel()}[x]??all)).replace(/\n{3,}/g,'\n\n').trim()); }
const ivqSkNow = () => IVQ_SK[S.ui.ivqSk]?S.ui.ivqSk:'iv';
/* 관리자 「일정 초기화」로 면접 대기로 돌아온 사람(a.reset = {at, rid, slot}) */
const ivqIsReset = a => ivqIsPool(a)&&a.status==='pool'&&!!a.reset;
const ivqOldTxt = v => String(v).replace(/아래 주소에서 「이미 신청했어요 · 신청 확인」에/g,'아래 주소의 강사 로그인에');   /* 11.419 이전에 고쳐 저장한 문구 */
const ivqTplK = k => { const c=(ivDB().list||[]).find(o=>o.kind==='cfg'), v=c&&c[IVQ_SK[k][1]]; return v&&String(v).trim()?ivqOldTxt(v):(IVQ_SK_DEF[k]||IV_POOL_SMS_DEF); };
function ivqSupText(a){ const url=S.webAppUrl?S.webAppUrl+'?r=teacher':'', sp=a.sup||{};
  return smsSafe(String(ivqTplK('sup')).replace(/\{([^{}\s]+)\}/g,(all,k)=>({대학:orgShort(a.org||MY_ORG),이름:a.name,보완항목:(sp.items||[]).map(ivqSupLab).join(', '),사유:sp.why||'',접속주소:url,담당자:smsWho(),담당자전화:smsTel()}[k]??all)).replace(/\n{3,}/g,'\n\n').trim()); }
function ivqRsText(a){ const url=S.webAppUrl?S.webAppUrl+'?r=teacher':'', rs=a.reset||{};
  return smsSafe(String(ivqTplK('rs')).replace(/\{([^{}\s]+)\}/g,(all,k)=>({대학:orgShort(a.org||MY_ORG),이름:a.name,이전시간:ivSlotLab(rs.slot)||'',이전회차:rs.title||'',접속주소:url,담당자:smsWho(),담당자전화:smsTel()}[k]??all)).replace(/\n{3,}/g,'\n\n').trim()); }
const ivqCurR = () => { const R=ivRounds(), openR=R.filter(ivqOpenR), cur=ivCurRid(); return R.find(x=>x.id===S.ui.ivqRid)||openR.find(x=>x.id===cur)||openR[0]||R[0]||null; };   /* 안내할 회차: 따로 고르지 않았으면 위에서 고른 회차(11.564). 그 회차가 신청을 받지 않으면(닫힘 · 기간 밖) 예전처럼 신청 받는 첫 회차 */
/* 안내 문자 한 건: 받을 수 있는지(이유) · 내용 · 보낸 표시 */
function ivqSmsJob(a,k,r){ const ph=mobileOf(a.phone); if(!ivqLive(a)) return {why:'면접이 끝났거나 취소된 신청입니다'}; if(!ph) return {why:'휴대폰 번호가 없습니다'};
  if(k==='kept') return {why:'「기존 점수로 등록 완료」 창에서 보냅니다'};
  if(k==='rs'){ if(!ivqIsReset(a)) return {why:'일정을 초기화한 사람에게만 보냅니다'}; return {job:{key:'ivqrs:'+a.id+':'+(a.reset.at||''),name:a.name,phone:ph,title:'강사 면접 시간 다시 선택 안내',body:ivqRsText(a)}}; }
  if(k==='full'||k==='recv'){ if(!ivqIsPool(a)) return {why:'이미 면접 시간을 골랐습니다'}; if(ivqSupSt(a)==='req') return {why:'보완 요청 중입니다. 「보완 요청 안내」를 보내 주세요'};
    if(k==='full'&&!ivqAllFull()) return {why:'신청 받는 회차에 빈칸이 있습니다. 「면접 신청 안내」를 보내 주세요'};
    return {job:{key:'ivq'+k+':'+a.id,name:a.name,phone:ph,title:IVQ_SK_TITLE[k],body:ivqSimpleText(a,k)}}; }
  if(k==='sup'){ if(ivqSupSt(a)!=='req') return {why:'보완 요청 중인 사람에게만 보냅니다'}; return {job:{key:'ivqsup:'+a.id,name:a.name,phone:ph,title:'신규 강사 등록 보완 요청',body:ivqSupText(a)}}; }
  if(!ivqIsPool(a)) return {why:'이미 면접 시간을 골랐습니다'}; if(!r) return {why:'안내할 면접 회차를 먼저 열어 주세요'}; if(!ivRFreeAdm(r)) return {why:'안내할 회차에 남은 빈칸이 없습니다. 면접 일정을 먼저 추가해 주세요'}; return {job:{key:'ivqsms:'+a.id,name:a.name,phone:ph,title:'강사 면접 안내',body:ivqSmsText(a,r)}}; }
/* 아래 둘은 ivPatch 에 넘길 「고칠 칸」: 안내 문자 보낸 표시 · 보완 요청 닫기(등록 확인 · 요청 취소 때 지금 요청을 기록 supHist 로 옮김) */
const ivqSmsMarkSet = (a,k,r) => { const iso=new Date().toISOString(); if(k==='rs') return {reset:{...(a.reset||{}),sent:iso}}; if(k==='full') return {fsent:iso,fn:(+a.fn||0)+1}; if(k==='recv') return {rsent:iso,rn:(+a.rn||0)+1}; return k==='sup'?{ssent:iso,sn:(+a.sn||0)+1}:{psent:iso,pn:(+a.pn||0)+1,prid:(r&&r.id)||null}; };
const ivqSupCloseSet = (x,how) => x.sup?{sup:null,supHist:[...(x.supHist||[]),{...x.sup,end:how||'확인'}].slice(-5)}:{};
const ivqMd = v => String(v||'').slice(5,10).replace('-','/');
function ivqSupDlg(){ const D=S.ui.ivqSup; if(!D) return ''; const a=ivFind(D.id); if(!a) return ''; const mob=!!mobileOf(a.phone);
  return `<div class="ov ivqov" data-act="ivqsupx"><div class="ivqdm ivqsupm" role="dialog" aria-modal="true" aria-label="보완 요청"><div><b>${esc(a.name)} 님 등록 내용 보완 요청</b><div class="small muted">고른 항목과 사유가 강사 화면에 그대로 보입니다.</div></div>
   ${a.chk?'<div class="notice small">등록 확인을 마친 강사입니다. 보완 요청을 보내면 등록 확인이 풀리고 강사가 다시 고칠 수 있습니다.</div>':''}
   <div class="ivqsup-ck">${IVQ_SUP.map(([k,l])=>`<label><input type="checkbox" data-ivqsupk="${k}" ${D.items.includes(k)?'checked':''}>${l}</label>`).join('')}</div>
   <label class="f small">강사에게 보일 사유 *<textarea id="ivq-supwhy" rows="3" maxlength="300" placeholder="예: 사진이 흐립니다. 학력 기간과 경력기술서 내용을 채워 주세요.">${esc(D.why||'')}</textarea></label>
   <label class="row small" style="gap:6px;flex-wrap:nowrap"><input type="checkbox" data-ivqsupsms ${D.sms&&mob?'checked':''} ${mob?'':'disabled'}><span>보완 요청 안내 문자도 보내기${mob?'':' (휴대폰 번호 없음)'}</span></label>
   ${D.sms&&mob?`<details class="small"><summary>문자 내용 미리 보기</summary><div class="ivpv">${esc(ivqSupText({...a,sup:{items:D.items,why:D.why}}))}</div></details>`:''}
   <div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-act="ivqsupx">취소</button><button class="btn pri" data-act="ivqsupgo" ${D.busy?'disabled':''}>${D.busy?'보내는 중…':'보완 요청'}</button></div></div></div>`; }
document.addEventListener('change',e=>{ const t=e.target, D=S&&S.ui&&S.ui.ivqSup; if(!t||!t.dataset||!D) return;
  const w=document.getElementById('ivq-supwhy'); if(w) D.why=w.value;
  if(t.dataset.ivqsupk){ const L=new Set(D.items); t.checked?L.add(t.dataset.ivqsupk):L.delete(t.dataset.ivqsupk); D.items=IVQ_SUP.map(x=>x[0]).filter(k=>L.has(k)); render(); }
  else if(t.dataset.ivqsupsms!=null){ D.sms=t.checked; render(); } });
document.addEventListener('click',e=>{ const U=S&&S.ui; if(!U||!U.ivqMenu) return; if(e.target.closest&&e.target.closest('.ivqmw')) return; U.ivqMenu=''; render(); });
const ivqTpl = () => { const c=(ivDB().list||[]).find(o=>o.kind==='cfg'); return (c&&c.poolSms&&String(c.poolSms).trim())?ivqOldTxt(c.poolSms):IV_POOL_SMS_DEF; };
function ivqSmsText(a,r){ const url=S.webAppUrl?S.webAppUrl+'?r=teacher':'';
  return smsSafe(String(ivqTpl()).replace(/\{([^{}\s]+)\}/g,(all,k)=>({대학:orgShort((r&&r.org)||MY_ORG),이름:a.name,회차:(r&&r.title)||'',신청기간:r?`${r.from?md(r.from):''} ~ ${r.to?md(r.to):''}`:'',접속주소:url,담당자:smsWho(),담당자전화:smsTel()}[k]??all)).replace(/\n{3,}/g,'\n\n').trim()); }
const ivqArea = a => ((a.cv||{}).area||[]);
const ivqOpenR = r => { const t=grToday(); return !!r.open&&(!r.from||t>=r.from)&&(!r.to||t<=r.to); };
const ivqChkStamp = () => { const d=new Date(), p=n=>String(n).padStart(2,'0'); return {at:`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`,by:S.adminName||(S.isMaster?'총괄 관리자':'')}; };
/* 신규 등록자(이력서) 상태: 확인 전(보완 제출 포함) · 보완 요청(강사가 고치는 중) · 확인 완료 · 등록 취소 — 서로 겹치지 않음. 면접이 끝난 기록은 '' */
/* 면접 대상 가리기(서버 2026.12.11-1): 강사 명단에 면접 점수가 있는 사람 = 면접 완료 기록, 다른 대학에서 면접을 봤다고 하고 그 대학이 아직 처리하지 않은 사람 = 타대학 결과 대기.
   둘 다 ①~⑥ 단계 목록 · 「확인 전」 숫자에서 빠지고 따로 봄 */
const ivqInstOf = a => { const T=S.instructors||[], ph=digits(a.phone||''), nm=String(a.name||'').replace(/\s/g,''); return T.find(t=>a.tid&&t.id===a.tid)||(ph?T.find(t=>digits(t.phone||'').includes(ph)&&String(t.name||'').replace(/\s/g,'')===nm):null)||null; };
const ivqIvDone = a => { const t=ivqInstOf(a); return !!(t&&(t.ivScores||[]).length); };
const ivqOtherWait = a => { const o=a&&a.otherIv; return !!(o&&o.has&&(o.orgs||[]).some(g=>!(o.res||{})[g])); };
const ivqHold = a => ivqIvDone(a)?'ivdone':ivqOtherWait(a)?'other':'';
const ivqRsChip = a => ivqIsReset(a)?`<span class="ivp w" title="관리자가 ${esc(ivSlotLab(a.reset.slot)||'')} 면접 시간을 비웠습니다. 강사가 새 시간을 고르면 사라집니다">강사 재선택 대기</span>${a.reset.sent?`<div class="muted">재선택 안내 ${esc(ivqMd(a.reset.sent===true?a.reset.at:a.reset.sent))} 발송</div>`:'<div class="muted">재선택 안내 미발송</div>'}`:'';
const ivqOtherTxt = a => { const o=a&&a.otherIv; return o&&o.has?`<div class="small muted">${esc((o.orgs||[]).map(g=>orgShort(g)+((o.res||{})[g]?((o.res[g].st==='none')?' 기록 없음':' 결과 등록'):'')).join(' · '))} · ${esc(o.year)}년 면접</div>`:''; };
const ivqBucket = a => ivqIsPool(a)&&a.status==='cancel'?'cancel':a.status==='kept'?'kept':!ivqLive(a)?'':ivqHold(a)||(a.chk?'done':ivqSupSt(a)==='req'?'sup':'new');
const ivqNew = () => ivRegAll().filter(a=>ivqBucket(a)==='new').length;
const ivqBadge = n => n?` <span class="ivqbdg" title="등록 확인을 기다리는 신규 지원자">확인 대기 ${n}</span>`:'';
/* 같은 사람(휴대폰 + 이름) */
const ivqKey = a => digits(a.phone||'')+'|'+String(a.name||'').replace(/\s/g,'');
/* 이 신청의 이력서 기록: 자기 기록에 cv가 있으면 자기 자신, 없으면 같은 사람이 따로 낸 신규 등록. 없으면 null(기존 강사 · 이력서 미등록) */
const ivqCvRec = a => { if(a.cv) return a; const k=ivqKey(a), L=ivRegAll().filter(x=>x.id!==a.id&&x.cv&&ivqKey(x)===k); return L.find(ivqLive)||L[0]||null; };
const ivqRoundsOf = p => { const k=ivqKey(p); return ivAll('app').filter(x=>x.rid&&x.status!=='cancel'&&ivqKey(x)===k); };
/* ===== 등록자 명단의 회차 기준 (11.564) =====
   위 「면접 회차」에서 회차 하나를 고르면 등록자 명단(①② 단계 · 이력서 관련 칩 · 숫자)도 그 회차 사람만 봄. 전체 회차면 모두.
   등록자가 묶인 회차: 면접을 신청한 회차(취소 제외). 아직 시간을 고르지 않았으면 면접 안내 문자를 보낸 회차(prid)와
   일정 초기화로 시간이 비워진 회차(reset.rid, 그 회차에서 「다시 선택 안내」를 이어서 보냄).
   모두 없으면(회차 미정) 놓치지 않게 어느 회차에서나 보임. 지워진 회차를 가리키는 값은 없는 것으로 봄 */
function ivqRidMap(){ const ok=new Set(ivRounds().map(r=>r.id)), M=new Map();
  ivAll('app').forEach(x=>{ if(!x.rid||x.status==='cancel'||!ok.has(x.rid)) return; const k=ivqKey(x); if(!M.has(k)) M.set(k,new Set()); M.get(k).add(x.rid); }); return {ok,M}; }
const ivqRidsOf = (a,X) => { const s=X.M.get(ivqKey(a)); return s?[...s]:[...new Set([a.prid,a.reset&&a.reset.rid].filter(v=>v&&X.ok.has(v)))]; };
function ivRegIn(rid){ const L=ivRegAll(); if(!rid) return L; const X=ivqRidMap(); return L.filter(a=>{ const T=ivqRidsOf(a,X); return !T.length||T.includes(rid); }); }
/* 전체 회차일 때 ①② 칸 아래 회차별 숫자: 「온라인 8 · 상시-대면 5 · 회차 미정 2」 */
function ivqBrk(st){ const X=ivqRidMap(), L=ivRegAll().filter(a=>ivqStOk(a,st)).map(a=>ivqRidsOf(a,X)), none=L.filter(T=>!T.length).length;
  return ivRounds().map(r=>[ivRShort(r),L.filter(T=>T.includes(r.id)).length]).concat([['회차 미정',none]]); }
const ivqResChip = p => { const b=ivqBucket(p); return b==='kept'?'<span class="ivp ok" title="강사 명단의 면접 점수로 면접 없이 등록을 마쳤습니다">기존 점수로 등록 완료</span>':b==='ivdone'?'<span class="ivp ok" title="강사 명단에 면접 점수가 있어 면접을 다시 보지 않습니다">면접 완료 기록</span>':b==='other'?'<span class="ivp sd" title="타 대학에서 면접을 본 것으로 응답 · 점수가 등록되면 빠짐">타대학 점수 요청</span>':b==='done'||(!b&&p.chk)?'<span class="ivp ok">등록 확인 완료</span>':b==='sup'?'<span class="ivp sr">보완 요청 중</span>':b==='new'?(ivqSupSt(p)==='done'?'<span class="ivp sd">보완 제출 · 확인 대기</span>':'<span class="ivp w">등록 확인 대기</span>'):b==='cancel'?'<span class="ivp g">등록 취소</span>':''; };
/* 이력서가 있는 신청은 등록 확인을 마쳐야 「일정 확인」. 이력서가 없는 신청(기존 강사 · 예전 신청서)은 막지 않고 표시만 */
const ivqResOk = a => { if(ivqIsPool(a)) return true; const p=ivqCvRec(a); return !p||!ivqLive(p)||!!p.chk; };
/* 단계별 목록에 드는지: all 진행 중인 등록자 전체 · time 확인을 마쳤고 아직 시간을 안 고른 사람 · 그 밖은 상태(new · sup · cancel) */
/* pool 면접 대기: 이력서만 내고 면접 시간을 한 번도 고르지 않은 사람(등록 확인 전 · 확인 완료).
   빠지는 사람: 보완 요청 중(「보완 요청 중」에서 봄) · 다른 기록으로 회차 신청이 있는 사람 · 일정 초기화로 재선택 대기 · 다른 대학 결과 대기 · 면접 완료 기록 */
const ivqStOk = (a,k) => k==='pool'?ivqIsPool(a)&&ivqLive(a)&&!ivqHold(a)&&ivqBucket(a)!=='sup'&&!ivqIsReset(a)&&!ivqRoundsOf(a).length:k==='all'?(ivqLive(a)&&!ivqHold(a))||ivqBucket(a)==='kept':k==='time'?ivqIsPool(a)&&ivqBucket(a)==='done'&&!ivqRoundsOf(a).length:k==='done'?['done','kept'].includes(ivqBucket(a)):k==='ivdone'?['ivdone','kept'].includes(ivqBucket(a)):ivqBucket(a)===k;
/* 회차 신청자 줄의 이력서 상태 */
/* 신청자 목록 위 처리 줄: 아무도 안 고르면 안내만, 고르면 그 단계에서 할 일만(① 등록 확인 · 보완 요청 중 → 보완 요청 안내 문자 · ② 면접 신청 안내 문자) */
function ivqActBar(st,P,r,R){ const U=S.ui, n=P.length, PN=P.filter(a=>!a.chk), J=k=>P.filter(a=>ivqSmsJob(a,k,r).job).length;
  const tpl=`<button class="lnk small" data-act="ivqtpl">${U.ivqTplOn?'문구 설정 닫기':'문자 문구 설정'}</button>`;
  if(!n) return `<div class="ivqtip"><span>신청자를 선택하면 등록 확인 · 문자 발송 · 삭제를 한 번에 처리할 수 있습니다.</span>${tpl}</div>`;
  const sms=k=>{ const j=J(k), lab=IVQ_SK[k][0]; return `${smsBrBtn('ivqsms',j,`${lab} 문자${j!==n?` (${j}명)`:''}`,`data-k="${k}"`)}<button class="btn sm" data-act="ivqsmsx" data-k="${k}" ${j?'':'disabled'} title="${lab} 문자 엑셀">엑셀</button>`; };
  const chk=['new','sup','all','pool'].includes(st), sup=['sup','all','pool'].includes(st), iv=['time','all','pool'].includes(st);
  return `<div class="ivqselbar" role="toolbar" aria-label="고른 사람 처리"><b>${n}명 선택</b>
   ${chk?`<button class="btn sm pri" data-act="ivqchkall" ${PN.length?'':'disabled'}>등록 확인${PN.length!==n?` (${PN.length}명)`:''}</button>`:''}
   ${sup?`<span class="ivqselg">${sms('sup')}</span>`:''}
   ${iv?`<span class="ivqselg">${sms('iv')}<select id="ivq-rid" aria-label="안내할 면접 회차">${R.length?R.map(x=>`<option value="${esc(x.id)}" ${r&&x.id===r.id?'selected':''}>${esc(x.title||'(제목 없음)')} · ${esc(ivState(x)[0])} · 빈칸 ${ivRFreeAdm(x)}</option>`).join(''):'<option value="">회차가 없습니다</option>'}</select>${r&&!ivRFreeAdm(r)?'<span class="ivqselw" role="status">빈칸 없음</span>':''}</span>`:''}
   ${P.some(ivqIsReset)?`<span class="ivqselg">${sms('rs')}</span>`:''}
   ${iv||chk?`<span class="ivqselg">${J('recv')?sms('recv'):''}${J('full')?sms('full'):''}</span>`:''}
   <span class="ivqselsp"></span>${tpl}<button class="btn sm danger-o" data-act="ivqdelsel">선택 삭제 (${n}명)</button><button class="lnk small" data-act="ivqselx">선택 풀기</button></div>`; }
let IVQ_SHOWN = new Set();   /* 지금 화면에 보이는 등록자 id: 고른 사람 처리(등록 확인 · 문자 · 삭제)는 보이는 줄에만(11.564) */
const ivqSelL = () => { const sel=S.ui.ivqSel||{}; return ivRegAll().filter(x=>sel[x.id]&&IVQ_SHOWN.has(x.id)); };
function ivqView(stForce){ const U=S.ui, Q=U.ivqf||{}, q=String(U.ivqQ||'').trim(), rid=ivCurRid(), all=ivRegIn(rid), st=stForce||(['new','sup','done','all','cancel','other','ivdone','pool'].includes(Q.st)?Q.st:(all.some(a=>ivqBucket(a)==='new')?'new':'all'));
  const stOk=ivqStOk;
  /* 분야 · 역할 · 대학 · 거주 · 출강 지역은 머리글 거르기로(11.382, 예전 드롭다운 5개를 합침). 정렬 S.ui.ivqSo, 없으면 등록일 최근순 */
  const L0=all.filter(a=>stOk(a,st)).filter(a=>{ const c=a.cv||{}; return !q||[a.name,a.phone,a.region,a.field,c.aff,c.job].join(' ').includes(q); })
    .sort((a,b)=>ivqAtKey(ivqRegAt(b)).localeCompare(ivqAtKey(ivqRegAt(a)))), QC=ivqCols();
  CF_REG.ivq={rows:L0,cols:QC,sort:(k,d)=>{ U.ivqSo={k,d}; }}; const L=ivSortBy(cfApply('ivq',L0,QC),U.ivqSo,IVQ_SORT), th=(k,l,sk)=>ivTh('ivq',U.ivqSo,k,l,QC,sk);
  const sel=U.ivqSel||{}, P=L.filter(a=>sel[a.id]&&ivqLive(a)), R=ivRounds(), r=ivqCurR(), sk=ivqSkNow(), PJ=P.filter(a=>ivqSmsJob(a,sk,r).job);
  const n=k=>all.filter(a=>stOk(a,k)).length, PN=P.filter(a=>!a.chk), kp=st==='ivdone', cs=kp?9:10;
  IVQ_SHOWN=new Set(L.map(a=>a.id));
  /* 회차 하나를 볼 때: 회차 미정(면접 신청 · 안내 모두 없음)인 사람이 섞여 있으면 알림. 목록이 비면 전체 회차에 몇 명 있는지와 가는 길 */
  const X=rid?ivqRidMap():null, free=X?L0.filter(a=>!ivqRidsOf(a,X).length).length:0, gN=rid&&!L0.length&&!q?ivRegAll().filter(a=>stOk(a,st)).length:0;
  const none=!ivRegAll().length?'아직 신규 등록자가 없습니다. 열린 면접 회차가 없을 때 강사 신청 페이지 「면접」에서 등록을 받습니다.':gN?`이 회차에는 해당하는 등록자가 없습니다. 전체 회차에는 ${gN}명이 있습니다. <button type="button" class="btn sm" data-act="ivridall">전체 회차 보기</button>`:'이 조건에 맞는 등록자가 없습니다.';
  return `<div class="stack">
   ${stForce?'':`<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><div class="fchips" ${stForce?'style="display:none"':''}>${[['new','확인 전','보완 제출 포함 · 이력서를 보고 등록 확인할 사람'],['sup','보완 요청','강사가 고치는 중'],['done','확인 완료','기존 점수로 등록 완료한 사람 포함'],['all','모두','확인 전 + 보완 요청 + 확인 완료(기존 점수로 등록 완료 포함)'],['cancel','등록 취소',''],['other','타대학 점수 요청','타 대학에서 면접을 본 것으로 응답한 지원자 · 점수가 등록되면 빠짐'],['ivdone','면접 완료 기록','강사 명단에 면접 점수가 있는 사람']].filter(([k])=>!['other','ivdone'].includes(k)||n(k)).map(([k,l,t])=>`${k==='all'?'<span class="fsep" aria-hidden="true"></span>':''}<button class="fchip ${st===k?'on':''} ${k==='new'&&n('new')?'ivqfnew':''}" data-act="ivqfst" data-v="${k}"${t?` title="${t}"`:''}>${l} <em>${n(k)}</em></button>`).join('')}</div>
    ${stForce?'':`<input id="ivq-q" value="${esc(U.ivqQ||'')}" placeholder="이름 · 휴대폰 · 소속 찾기…" aria-label="신규 등록자 찾기" style="margin-left:auto;min-width:180px">`}</div>`}
   ${ivqActBar(st,P,r,R)}
   ${kp?ivqKeepCall(L,P):''}
   ${U.ivqTplOn?`<div class="ivtpl"><div class="row" style="gap:8px;align-items:center"><b class="small">문자 문구 설정</b><select id="ivq-tplk" aria-label="문구 종류">${Object.entries(IVQ_SK).map(([k,[l]])=>`<option value="${k}" ${sk===k?'selected':''}>${l}</option>`).join('')}</select></div><textarea id="ivq-sms" rows="7">${esc(ivqTplK(sk))}</textarea><div class="small muted">넣을 수 있는 말: ${sk==='kept'?`${IVQ_KEPT_VARS}<br>{고른시간}이 들어간 줄은 면접 시간을 고르지 않은 사람에게는 빠집니다.`:sk==='sup'?'{이름} {보완항목} {사유} {대학} {접속주소} {담당자} {담당자전화}':sk==='rs'?'{이름} {이전시간} {이전회차} {대학} {접속주소} {담당자} {담당자전화}':sk==='full'||sk==='recv'?'{이름} {대학} {접속주소} {담당자} {담당자전화}':'{이름} {회차} {신청기간} {대학} {접속주소} {담당자} {담당자전화}'}</div><div class="row" style="gap:6px"><button class="btn sm pri" data-act="ivqtplsave">문구 저장</button><button class="btn sm" data-act="ivqtpldef">기본 문구로</button></div><div class="ivpv">${esc(sk==='full'||sk==='recv'?ivqSimpleText(L[0]||{name:'김하늘'},sk):sk==='kept'?ivqKeptText({name:'김하늘',org:MY_ORG},null,{s:{avg:80,n:2,date:'2026-08-20',org:MY_ORG},slot:ivSlotLab('2026-12-22 10:00')}):sk==='rs'?ivqRsText(L.find(ivqIsReset)||{name:'김하늘',reset:{slot:'2027-01-16 10:00'}}):sk==='sup'?ivqSupText(L.find(a=>ivqSupSt(a)==='req')||{name:'김하늘',sup:{items:['photo','edu'],why:'사진이 흐립니다. 학력 기간을 채워 주세요.'}}):ivqSmsText(L[0]||{name:'김하늘'},r))}</div></div>`:''}
   ${L.length?`<div class="il-hint">${IL_INFO}신청자 행을 누르면 아래에 이력서와 등록 확인 · 보완 요청 메뉴가 표시됩니다.</div>`:''}
   ${free?`<div class="il-hint" role="note">${IL_INFO}아직 면접 시간을 고르지 않은 등록자 ${free}명이 함께 보입니다. 면접 안내 문자를 보내면 그 회차에만 보입니다.</div>`:''}
   ${ivCfBar('ivq',L0.length,L.length)}
   <div class="tw" style="max-height:600px;overflow:auto"><table class="noenh ivqlist"><thead><tr><th style="width:30px"><input type="checkbox" data-act="ivqselall" ${L.some(ivqLive)&&L.filter(ivqLive).every(a=>sel[a.id])?'checked':''} aria-label="모두 선택"></th>${th('name','신청자',1)}${th('field','분야 · 역할',1)}${ivqHc(th('area','지역',0))}${kp?`${th('chk','처리',0)}${th('iv','기존 면접 점수',0)}`:`${th('chk','등록 확인',1)}${th('iv','면접 신청',1)}${th('msg','문자 발송',0)}`}</tr></thead><tbody>
   ${L.length?L.map(a=>{ const c=a.cv||{}, op=U.ivqOpen===a.id, ar=ivqArea(a); return `<tr class="ivqrowc ${a.status==='cancel'?'muted':''} ${op?'on':''}" data-act="ivqopen" data-v="${esc(a.id)}" data-ivqrow="${esc(a.id)}"><td>${ivqLive(a)?`<input type="checkbox" data-act="ivqsel" data-v="${esc(a.id)}" ${sel[a.id]?'checked':''} aria-label="${esc(a.name)} 선택">`:''}</td>
     <td class="ivq-nmc"><b class="ivq-nm">${esc(a.name)}</b> ${a.tid?'<span class="ivp g" title="강사 명단에 이름 · 휴대폰이 같은 사람이 있음">기존 강사</span>':''}${S.adminOrg?'':` <span class="ivqorg">${esc(orgShort(a.org||'')||'-')}</span>`}<div class="ivq-sub mono">${esc(a.phone||'')} · ${esc(ivqRegMd(a))} 등록</div>${ivqOtherTxt(a)}</td><td class="small"><b>${esc(c.main||'')}</b>${(c.add||[]).length?`<span class="muted"> · ${esc(c.add.join(', '))}</span>`:''}<div class="ivq-sub">${esc((c.role||[]).join(' · '))}${a.years!=null&&a.years!==''?` · 경력 ${esc(a.years)}년`:''}</div><div class="ivq-rg2 ivq-sub">거주 ${esc(c.rg2||ivqRgTxt(c)||'-')} · 출강 ${esc(ivqAreaS(ar,2))}</div></td>
     <td class="small ivq-rgc ivq-hc"><span class="muted">거주</span> ${esc(c.rg2||ivqRgTxt(c)||'-')}<div class="ivq-sub"><span class="muted">출강</span> <span title="${esc(ar.map(x=>x.split(' ').pop()).join(', '))}">${esc(ivqAreaS(ar,2))}</span></div></td>
     <td class="nowrap">${ivqKept(a)?ivqKeptChip(a):kp&&ivqLive(a)?ivqKeepBtn(a):!ivqLive(a)?'<span class="muted small">-</span>':ivqSupSt(a)==='req'?`<span class="ivp sr" title="${esc((a.sup.at||'')+(a.sup.by?' · '+a.sup.by:'')+' · '+(a.sup.items||[]).map(ivqSupLab).join(', '))}">보완 요청 중</span><div class="muted small">${esc(ivqMd(a.sup.at))} 요청 · 강사 수정 대기</div>`:ivqSupSt(a)==='done'?`<span class="ivp sd" title="${esc('보완 제출 '+(a.sup.doneAt||''))}">보완 제출 · 확인 대기</span> <button class="btn sm" data-act="ivqchk" data-v="${esc(a.id)}">등록 확인</button>`:a.chk?`<span class="ivp ok" title="${esc((a.chk.at||'')+(a.chk.by?' · '+a.chk.by:''))}">확인 완료</span> <button class="lnk small" data-act="ivqunchk" data-v="${esc(a.id)}" aria-label="${esc(a.name)} 등록 확인 취소">확인 취소</button><div class="muted small">${esc(String(a.chk.at||'').slice(5,10).replace('-','/'))}${a.chk.by?' · '+esc(a.chk.by):''}</div>`:`<span class="ivp w">확인 대기</span> <button class="btn sm" data-act="ivqchk" data-v="${esc(a.id)}">등록 확인</button>`}</td>${kp?`<td class="small">${ivqKeepCell(a)}</td>`:`<td class="small ivq-ivc">${(()=>{ const RL=ivqRoundsOf(a); return ivqIsReset(a)?ivqRsChip(a):RL.length?RL.map(x=>{ const rr=ivRounds().find(y=>y.id===x.rid)||{}; return `<div title="${esc(rr.title||'')}">${esc(String(rr.title||'회차').replace(/^\d{4}\s*/,'').slice(0,10))} · <span class="nowrap">${x.mode==='local'?esc((x.lvenue||'지역')+' 대기'):esc(ivSlotLab(x.slot)||'-')}</span></div>`; }).join(''):'<span class="muted">미신청</span>'; })()}</td>`}${kp?'':`<td class="small nowrap"><div class="ivqmw"><span class="ivqsent">${a.psent?`<span title="면접 신청 안내 문자 ${a.pn||1}회 발송">면접 안내 ${ivqMd(a.psent)}</span>`:''}${a.ssent?`<span title="보완 요청 안내 문자 ${a.sn||1}회 발송">보완 안내 ${ivqMd(a.ssent)}</span>`:''}${a.rsent?`<span title="이력서 접수 안내 문자 ${a.rn||1}회 발송">접수 안내 ${ivqMd(a.rsent)}</span>`:''}${a.fsent?`<span title="면접 마감 안내 문자 ${a.fn||1}회 발송">마감 안내 ${ivqMd(a.fsent)}</span>`:''}${a.psent||a.ssent||a.rsent||a.fsent?'':'<span class="muted">발송 없음</span>'}</span>${ivqLive(a)?`<button class="btn sm" data-act="ivqmenu" data-v="${esc(a.id)}" aria-expanded="${U.ivqMenu===a.id}" aria-label="${esc(a.name)}에게 문자 보내기">문자 ${ico('chev')}</button>`:a.psent||a.ssent?'':'<span class="muted">-</span>'}
       ${U.ivqMenu===a.id?`<div class="ivqmenu" role="menu">${Object.entries(IVQ_SK).filter(([k])=>k!=='kept').map(([k,[l]])=>{ const x=ivqSmsJob(a,k,r); return `<button role="menuitem" data-act="ivqtxt1" data-v="${esc(a.id)}" data-k="${k}" ${x.job?'':'disabled'} title="${esc(x.why||'')}">${l}${x.why?`<span>${esc(x.why)}</span>`:''}</button>`; }).join('')}</div>`:''}</div></td>`}</tr>${op?`<tr class="cmprow"><td colspan="${cs}" style="padding:10px 12px;background:var(--sunk)">${ivqDetail(a)}</td></tr>`:''}`; }).join(''):`<tr><td colspan="${cs}" class="muted small">${none}</td></tr>`}
   </tbody></table></div></div>`; }
/* 신규 등록자 목록 머리글 거르기 · 정렬 */
/* 등록일 → 12/15 (서버 'yyyy-MM-dd HH:mm:ss' · 예전 'M/d HH:mm' 모두) */
const ivqRegMd = a => { const v=String(ivqRegAt(a)||''), m=v.match(/^\d{4}-(\d{2})-(\d{2})/)||v.match(/^(\d{1,2})\/(\d{1,2})/); return m?`${+m[1]}/${+m[2]}`:v.slice(0,10); };
/* 좁은 화면(1180 이하)에서는 거주 · 출강 지역 칸을 숨기고 역할 칸 아래 한 줄로(11.412) */
const ivqHc = h => h.replace('<th class="','<th class="ivq-hc ');
/* 출강 지역 줄임: 표 칸은 앞 n곳 + 「외 m곳」(전체는 마우스를 올리면 · 펼친 상세에) */
const ivqAreaS = (ar,n=4) => ar.slice(0,n).map(x=>x.split(' ').pop()).join(', ')+(ar.length>n?` 외 ${ar.length-n}곳`:'');
const ivqRgTxt = c => [c.rg1&&c.rg1.replace(/특별자치시|광역시|특별자치도/,''),c.rg2].filter(Boolean).join(' ');
const ivqCols = () => [{k:'name',l:'이름 · 대학',v:a=>[a.tid?'기존 강사':'신규 지원'].concat(S.adminOrg?[]:[orgShort(a.org||'')||'미지정']),ord:()=>['기존 강사','신규 지원',...IVQ_UNIV().map(orgShort)]},
  {k:'field',l:'분야',v:a=>{ const c=a.cv||{}; return [c.main,...(c.add||[])].filter(Boolean); },ord:()=>IV_FIELDS},
  {k:'role',l:'역할 · 학위',v:a=>{ const c=a.cv||{}; return [...(c.role||[]),c.degree].filter(Boolean); },ord:()=>['주강사','보조강사',...IVQ_DEG]},
  {k:'home',l:'거주',v:a=>ivqRgTxt(a.cv||{})},{k:'area',l:'출강 가능 지역',v:a=>ivqArea(a).map(x=>x.replace(/특별자치시|광역시|특별자치도/,''))},
  {k:'iv',l:'면접 신청',v:a=>ivqIsReset(a)?'강사 재선택 대기':ivqRoundsOf(a).length?'신청':'미신청'},
  {k:'msg',l:'문자 발송',v:a=>{ const L=[a.psent?'면접 안내 발송':'',a.ssent?'보완 안내 발송':'',a.rsent?'접수 안내 발송':'',a.fsent?'마감 안내 발송':''].filter(Boolean); return L.length?L:['발송 없음']; }}];
const IVQ_SORT = {name:a=>[a.name],reg:a=>[ivqAtKey(ivqRegAt(a))],field:a=>[(i=>i<0?99:i)(IV_FIELDS.indexOf((a.cv||{}).main)),a.name],role:a=>[-(+a.years||0),a.name],home:a=>[ivqRgTxt(a.cv||{})||'힣',a.name],
  iv:a=>[ivqRoundsOf(a).length?0:1,a.name],chk:a=>[['new','sup','done','kept','cancel',''].indexOf(ivqBucket(a)),a.name]};
const IVQ_PH = {};
const IVQ_SGI = {};
function ivqPhotoLoad(id){ if(IVQ_PH[id]!==undefined) return; IVQ_PH[id]=null; if(typeof run!=='function'){ IVQ_PH[id]=''; return; } run('adminIvPhoto',ADMIN_KEY,id).then(d=>{ IVQ_PH[id]=(d&&d.data)||''; IVQ_SGI[id]=(d&&d.sign)||''; render(); }).catch(()=>{ IVQ_PH[id]=''; }); }
/* 이력서 칸 html (intro: 자기소개 · 경력기술 포함 여부) */
/* 등록일 → 「2026년 12월 8일」 (서버 날짜가 '12/8 18:42'처럼 연도 없이 오는 경우도) */
function ivqAtDate(at){ const v=String(at||'').trim(), d=new Date(); let m=/^(\d{4})[-.\/](\d{1,2})[-.\/](\d{1,2})/.exec(v);
  if(m) return `${+m[1]}년 ${+m[2]}월 ${+m[3]}일`; m=/^(\d{1,2})[\/.-](\d{1,2})/.exec(v);
  if(m){ const mo=+m[1], y=mo>d.getMonth()+1?d.getFullYear()-1:d.getFullYear(); return `${y}년 ${mo}월 ${+m[2]}일`; }
  return `${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일`; }
function ivqCvHtml(a,intro,ph,sg){ const c=a.cv||{}, none=H=>`<table class="ivqcv-t"><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr><tr><td colspan="${H.length}" class="ivqcv-na">해당 없음</td></tr></table>`, rows=(L,ks,H)=>`<table class="ivqcv-t"><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr>${[0,1,2].map(i=>`<tr>${ks.map(k=>`<td>${esc(((L||[])[i]||{})[k]||'')}</td>`).join('')}</tr>`).join('')}</table>`;
  const addr=ivqAddrFull(c);
  return `<div class="ivqcv"><h2>이 력 서</h2><table class="ivqcv-t ivqcv-h"><tr><td rowspan="5" class="ivqcv-ph">${ph?`<img src="${ph}" alt="">`:'사진'}</td><th>성명</th><td>${esc(a.name||'')}</td></tr><tr><th>생년월일</th><td>${esc(String(c.birth||'').replace(/-/g,'. ').replace(/^(\d{4}\. \d{2}\. \d{2})$/,'$1.'))}</td></tr><tr><th>연락처</th><td>${esc(a.phone||'')}</td></tr><tr><th>주소</th><td>${esc(addr)}</td></tr><tr><th>이메일</th><td>${esc(a.email||'')}</td></tr></table>
   <h3 class="ivqcv-h">학력사항</h3>${rows(c.edu,['p','s','m'],['기간','학교명','전공'])}<h3 class="ivqcv-h">경력사항</h3>${c.noCareer?none(['기간','장소','비고']):rows(c.career,['p','s','m'],['기간','장소','비고'])}<h3 class="ivqcv-h">자격증</h3>${c.noCert?none(['취득일자','자격사항','시행처']):rows(c.cert,['d','n','o'],['취득일자','자격사항','시행처'])}
   <p class="ivqcv-ok">위에 기재한 사항은 사실과 동일함을 확인합니다.<br>${esc(ivqAtDate(ivqRegAt(a)))} &nbsp;&nbsp; 성명 : ${esc(a.name||'')} <span class="ivqcv-sg">${sg?`<img src="${sg}" alt="서명">`:''}(인)</span></p>
   ${intro?`<div class="ivqcv-pg"><h3 class="ivqcv-h">자기소개서</h3><div class="ivqcv-tx">${esc(c.intro||'')}</div><h3 class="ivqcv-h">경력기술서</h3><div class="ivqcv-tx">${esc(c.cdesc||'')}</div></div>`:''}</div>`; }
/* 보완 요청을 보낼 수 있는지: 시간을 고른 사람은 강사 화면에 보완 안내가 뜨는 서버(IV_SRV_PATCH 이상)여야 함 */
const ivqSupCan = a => ivqIsPool(a)||!kitOnGas()||ivPatchOn();
/* 신청자 행을 펼친 상세(11.446): 위 처리 줄 = 상태 · 다음 할 일(등록 확인 · 보완 요청) → 이력서 보기 · 인쇄 → (오른쪽) 등록 취소. 인적 사항 한 줄 · 보완 내역 · 이력서 */
function ivqDetail(a){ const c=a.cv||{}; ivqPhotoLoad(a.id); const ph=IVQ_PH[a.id], ss=ivqSupSt(a), lv=ivqLive(a);
  const subj=Object.entries(c.subj||{}).map(([k,L])=>`${k}: ${L.join(', ')}`).join(' / ');
  const stat=!lv?'':a.chk?`<span class="ivp ok">확인 완료</span><span class="small muted">${esc(String(a.chk.at||'').slice(5,16).replace('-','/'))}${a.chk.by?' · '+esc(a.chk.by):''}</span>`:ss==='req'?'<span class="ivp sr">보완 요청 중</span><span class="small muted">강사 수정 대기</span>':ss==='done'?'<span class="ivp sd">보완 제출 · 확인 대기</span>':'<span class="ivp w">확인 대기</span>';
  const acts=lv?`${a.chk?`<button class="btn sm" data-act="ivqunchk" data-v="${esc(a.id)}">확인 취소</button>`:`<button class="btn sm ${ss==='req'?'':'pri'}" data-act="ivqchk" data-v="${esc(a.id)}">등록 확인</button>`}<button class="btn sm" data-act="ivqsupo" data-v="${esc(a.id)}" ${ivqSupCan(a)?'':'disabled title="면접 시간을 고른 사람의 보완 요청은 운영관리 서버를 최신으로 배포한 뒤 쓸 수 있습니다"'}>${ss==='req'?'보완 요청 수정':'보완 요청'}</button>${ss==='req'?`<button class="btn sm" data-act="ivqsupcx" data-v="${esc(a.id)}">보완 요청 취소</button>`:''}`:ivqKept(a)?ivqKeptDet(a):ivqIsPool(a)?`<button class="btn sm" data-act="ivqre" data-v="${esc(a.id)}">면접 대기로 되돌리기</button>`:'';
  return `<div class="ivqdet"><div class="ivqdet-bar">${stat?`<span class="ivqdet-st">${stat}</span>`:''}${acts}<button class="btn sm" data-act="ivqprint" data-v="${esc(a.id)}">이력서 보기 · 인쇄</button>${lv&&ivqIsPool(a)?`<button class="btn sm danger-o ivqdet-x" data-act="ivqcx" data-v="${esc(a.id)}">등록 취소</button>`:''}</div>
   ${ss?`<div class="ivqsupd ${ss}"><b>보완 내역</b> <span class="small muted">요청 ${esc(a.sup.at||'')}${a.sup.by?` (${esc(a.sup.by)})`:''}${a.sup.doneAt?` · 강사 제출 ${esc(a.sup.doneAt)}`:' · 강사 미제출'}</span><div class="small">${(a.sup.items||[]).map(k=>`<span class="ivqsupc">${esc(ivqSupLab(k))}</span>`).join(' ')} ${esc(a.sup.why||'')}</div>${ss==='done'?'<div class="small muted">수정 내용을 검토한 뒤 「등록 확인」 또는 「보완 요청」을 진행해 주세요.</div>':''}</div>`:''}
   <dl class="ivqdet-i"><div><dt>소속</dt><dd>${esc(c.aff||'-')}</dd></div><div><dt>직업</dt><dd>${esc(c.job||'-')}</dd></div><div><dt>자차</dt><dd>${esc(c.car||'-')}</dd></div><div><dt>상세 과목</dt><dd>${esc(subj||'-')}${c.etc?` · 기타: ${esc(c.etc)}`:''}</dd></div><div><dt>출강 가능 지역</dt><dd>${esc(ivqArea(a).join(', ')||'-')}</dd></div></dl>
   ${ivqCvHtml(a,true,ph||'',IVQ_SGI[a.id]||'')}</div>`; }
function ivqPrint(a){ const ph=IVQ_PH[a.pid||a.id]||'', w=window.open('','_blank'); if(!w){ toast('팝업이 막혀 있습니다. 이 사이트의 팝업을 허용해 주세요'); return; }
  w.document.write(`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>이력서_${esc(a.name)}</title><style>body{font-family:'Malgun Gothic',sans-serif;margin:24px;color:#111;font-size:13px}.ivqcv h2{text-align:center;letter-spacing:12px;font-size:24px;margin:0 0 14px}.ivqcv h4,.ivqcv h3{margin:16px 0 6px;font-size:14px}.ivqcv-t{width:100%;border-collapse:collapse}.ivqcv-t th,.ivqcv-t td{border:1px solid #444;padding:6px 8px;height:22px}.ivqcv-t th{background:#f1f1f1;width:110px;font-weight:600}.ivqcv-ph{width:110px;text-align:center;vertical-align:middle;color:#888}.ivqcv-ph img{width:100px;height:130px;object-fit:cover}.ivqcv-ok{text-align:center;margin-top:18px;line-height:1.9}.ivqcv-sg{position:relative;display:inline-block;min-width:60px}.ivqcv-sg img{position:absolute;left:50%;top:50%;transform:translate(-50%,-55%);height:42px;max-width:130px;object-fit:contain}.ivqcv-na{text-align:center;color:#444}.ivqcv-pg{page-break-before:always}.ivqcv-tx{border:1px solid #444;padding:10px;min-height:220px;white-space:pre-wrap;line-height:1.6;text-align:justify}@media print{body{margin:10mm}}</style></head><body>${ivqCvHtml(a,true,ph,IVQ_SGI[a.pid||a.id]||'')}<script>setTimeout(function(){ window.print(); },400)<\/script></body></html>`); w.document.close(); }
function ivqAdmAct(a,el){ const U=S.ui;
  switch(a){
    case 'ivqfst': U.ivqf={...(U.ivqf||{}),st:el.dataset.v}; U.ivqSel={}; return true;
    case 'ivqsel': U.ivqSel={...(U.ivqSel||{}),[el.dataset.v]:el.checked}; return true;
    case 'ivqselall': { const on=el.checked, M={}; if(on) [...document.querySelectorAll('[data-act="ivqsel"]')].forEach(x=>{ M[x.dataset.v]=true; }); U.ivqSel=M; return true; }
    case 'ivqopen': U.ivqOpen=U.ivqOpen===el.dataset.v?'':el.dataset.v; return true;
    case 'ivqgo': { const x=ivFind(el.dataset.v); if(!x) return false; U.ivF=({new:'p1',sup:'psup',cancel:'pcancel',ivdone:'pdone',kept:'pdone',other:'pother'})[ivqBucket(x)]||(ivqStOk(x,'time')?'p2':ivqStOk(x,'pool')?'ppool':'pall'); U.ivqf={}; U.ivqQ=''; U.ivqSel={}; U.ivqOpen=x.id; if(ivCurRid()&&!ivRegIn(ivCurRid()).some(y=>y.id===x.id)) U.ivRid=IV_ALL;
      setTimeout(()=>{ const t=document.querySelector(`[data-ivqrow="${CSS.escape(x.id)}"]`); if(t) t.scrollIntoView({block:'center',behavior:'smooth'}); },60); return true; }
    case 'ivqprint': { const v=el.dataset.v, x=v.startsWith('inst:')?ivInstCvApp((S.instructors||[]).find(t=>'inst:'+t.id===v)):ivFind(v); if(!x) return; const pk=x.pid||x.id; if(IVQ_PH[pk]===null){ toast('사진을 불러오는 중입니다. 잠시 뒤 다시 눌러 주세요'); return; } ivqPrint(x); return false; }
    case 'ivqcx': case 'ivqre': { const x=ivFind(el.dataset.v), cx=a==='ivqcx'; if(!x) return; if(!confirm(cx?`${x.name}님의 신규 강사 등록을 취소할까요?`:`${x.name}님의 신규 강사 등록을 되살릴까요?`)) return false;
      /* 면접 대기 기록일 때만(그사이 강사가 시간을 골라 회차 신청이 됐으면 그만둠) */
      ivFreshFirst().then(()=>{ const y=ivFind(x.id); if(!y||!ivqIsPool(y)||y.status!==(cx?'pool':'cancel')){ toast('그사이 바뀐 신청입니다. 최신 자료로 다시 확인해 주세요'); render(); return; } ivPut([{...y,status:cx?'cancel':'pool'}],cx?'등록을 취소했습니다':'면접 대기로 되돌렸습니다'); render(); })
        .catch(e=>toast('저장하지 못했습니다: '+(typeof errMsg==='function'?errMsg(e):e))); return false; }
    case 'ivqchkall': { const L=ivqSelL().filter(x=>ivqLive(x)&&!x.chk); if(!L.length){ toast('확인할 사람을 골라 주세요'); return false; }
      if(!confirm(`${L.length}명(${L.slice(0,5).map(x=>x.name).join(', ')}${L.length>5?' 외':''})의 등록 내용을 확인 완료로 처리할까요?\n확인 뒤에는 강사가 등록 내용을 고칠 수 없습니다.`)) return false;
      const ck=ivqChkStamp(); ivPatch(L.map(x=>({id:x.id,set:{chk:ck,...ivqSupCloseSet(x)}})),`${L.length}명 등록 확인을 마쳤습니다`); U.ivqSel={}; return true; }
    case 'ivqchk': case 'ivqunchk': { const x=ivFind(el.dataset.v); if(!x) return;
      if(a==='ivqchk'){ if(!confirm(`${x.name}님의 등록 내용을 확인 완료로 처리할까요?\n확인 뒤에는 강사가 등록 내용을 고칠 수 없습니다.`)) return false; ivPatch([{id:x.id,set:{chk:ivqChkStamp(),...ivqSupCloseSet(x)}}],'등록 확인을 마쳤습니다'); return true; }
      if(!confirm(`${x.name}님의 등록 확인을 취소할까요?\n취소하면 강사가 다시 등록 내용을 고칠 수 있습니다.`)) return false; ivPatch([{id:x.id,set:{chk:null}}],'등록 확인을 취소했습니다'); return true; }
    case 'ivqtpl': U.ivqTplOn=!U.ivqTplOn; return true;
    case 'ivqtplsave': case 'ivqtpldef': { const sk=ivqSkNow(), D=ivDB(), c=(D.list||[]).find(o=>o.kind==='cfg')||{kind:'cfg',id:'ivcfg',org:MY_ORG}; const v=a==='ivqtpldef'?'':((document.getElementById('ivq-sms')||{}).value||'');
      if(a==='ivqtplsave'&&['rs','kept','full','recv'].includes(sk)&&v.length>400){ toast(`${IVQ_SK[sk][0]} 문구는 400자 이내로 줄여 주세요 (지금 ${v.length}자)`); return false; }
      if(a==='ivqtpldef'&&!confirm(`${IVQ_SK[sk][0]} 문구를 기본 문구로 되돌릴까요?`)) return false; if(a==='ivqtplsave') toast('문구를 저장하는 중…'); ivPut([{...c,[IVQ_SK[sk][1]]:v}],a==='ivqtpldef'?'기본 문구로 되돌렸습니다':'문구를 저장했습니다'); U.ivqTplOn=a!=='ivqtpldef'; return true; }
    case 'ivqsk': U.ivqSk=el.dataset.v; return true;
    case 'ivqmenu': U.ivqMenu=U.ivqMenu===el.dataset.v?'':el.dataset.v; setTimeout(ivqMenuPlace,0); return true;
    case 'ivqtxt1': { const x=ivFind(el.dataset.v), k=el.dataset.k, r=ivqCurR(); U.ivqMenu=''; if(!x) return true; const j=ivqSmsJob(x,k,r); if(!j.job){ toast(j.why); return true; }
      smsBrSend([j.job],`${IVQ_SK[k][0]} · ${x.name}`); ivPatch([{id:x.id,set:ivqSmsMarkSet(x,k,r)}]); return true; }
    case 'ivqsupo': { const x=ivFind(el.dataset.v); if(!x||!ivqSupCan(x)) return; const cur=ivqSupSt(x)==='req'?x.sup:null; U.ivqSup={id:x.id,items:cur?[...(cur.items||[])]:[],why:cur?cur.why||'':'',sms:!!mobileOf(x.phone)}; return true; }
    case 'ivqsupx': { const D=U.ivqSup; if(!D||D.busy) return false; const w=document.getElementById('ivq-supwhy'); if(w) D.why=w.value; if((D.items.length||String(D.why||'').trim())&&!confirm('적던 보완 요청을 닫을까요?')) return false; U.ivqSup=null; return true; }
    case 'ivqsupgo': { const D=U.ivqSup; if(!D||D.busy) return false; const w=document.getElementById('ivq-supwhy'); if(w) D.why=w.value.trim(); const x=ivFind(D.id); if(!x) return false;
      if(!D.items.length){ toast('보완할 항목을 하나 이상 골라 주세요'); return false; } if(!D.why){ toast('강사에게 보일 사유를 적어 주세요'); return false; }
      if(!confirm(`${x.name}님에게 보완 요청을 보낼까요?${x.chk?'\n등록 확인이 풀리고 강사가 다시 고칠 수 있게 됩니다.':''}${D.sms&&mobileOf(x.phone)?'\n보완 요청 안내 문자도 함께 보냅니다.':''}`)) return false;
      const st=ivqChkStamp(), sms=D.sms&&mobileOf(x.phone), set={sup:{items:D.items.slice(),why:D.why,at:st.at,by:st.by},supHist:x.sup&&x.sup.at?[...(x.supHist||[]),x.sup].slice(-5):(x.supHist||null),chk:null,...(sms?ivqSmsMarkSet(x,'sup',null):{})};
      D.busy=true; render(); Promise.resolve(ivPatch([{id:x.id,set}],'보완 요청을 보냈습니다')).then(()=>{ U.ivqSup=null; render(); });
      if(sms){ const j=ivqSmsJob({...x,...set},'sup',null); if(j.job) smsBrSend([j.job],`보완 요청 안내 · ${x.name}`); } return true; }
    case 'ivqsupcx': { const x=ivFind(el.dataset.v); if(!x||!x.sup) return false; if(!confirm(`${x.name}님에게 보낸 보완 요청을 취소할까요?\n강사 화면에서 보완 안내가 사라집니다.`)) return false; ivPatch([{id:x.id,set:ivqSupCloseSet(x,'취소')}],'보완 요청을 취소했습니다'); return true; }
    case 'ivqselx': U.ivqSel={}; return true;
    case 'ivqdelsel': { const L=ivqSelL(); if(!L.length) return false; if(!ivDelAsk(L)) return false; U.ivqSel={}; U.ivqOpen=''; ivDelRun(L); return true; }
    case 'ivqsmsx': case 'ivqsms': { const sk=el.dataset.k||ivqSkNow(), r=ivqCurR(); if(sk==='iv'&&!r){ toast('안내할 면접 회차를 먼저 열어 주세요'); return false; }
      const L=ivqSelL().filter(x=>ivqSmsJob(x,sk,r).job); if(!L.length){ toast(sk==='sup'?'보완 요청 중인 사람을 골라 주세요':sk==='rs'?'일정을 초기화한 사람을 골라 주세요':'안내할 사람을 골라 주세요'); return false; }
      const mark=()=>ivPatch(L.map(x=>({id:x.id,set:ivqSmsMarkSet(x,sk,r)})));
      if(a==='ivqsms'){ smsBrSend(L.map(x=>ivqSmsJob(x,sk,r).job),IVQ_SK_TITLE[sk]||(sk==='sup'?'신규 강사 등록 보완 요청':sk==='rs'?'강사 면접 시간 다시 선택 안내':'강사 면접 대기 안내')); mark(); return false; }
      (async()=>{ const J=L.map(x=>{ const j=ivqSmsJob(x,sk,r).job; return {phone:digits(j.phone),name:x.name,body:j.body}; }), base=IVQ_SK_TITLE[sk]?`${IVQ_SK_TITLE[sk]} 문자 (${J.length}명)`:sk==='sup'?`신규 강사 등록 보완 요청 문자 (${J.length}명)`:sk==='rs'?`강사 면접 시간 다시 선택 안내 문자 (${J.length}명)`:`${r.title||'강사 면접'} 면접 대기 안내 문자 (${J.length}명)`; let ok=true;
        ok=await ivqSmsBook(J,base);
        if(ok){ mark(); render(); } })(); return false; }
  }
  return ivqKeepAct(a,el); }
document.addEventListener('change',e=>{ const t=e.target; if(!t||!t.dataset) return;
  if(t.dataset.ivqf){ S.ui.ivqf={...(S.ui.ivqf||{}),[t.dataset.ivqf]:t.value}; render(); }
  else if(t.id==='ivq-rid'){ S.ui.ivqRid=t.value; render(); }
  else if(t.id==='ivq-tplk'){ S.ui.ivqSk=t.value; render(); } });

/* 안내 문자 엑셀(문자 양식이 있으면 그 양식, 없으면 기본 표). 받으면 true */
async function ivqSmsBook(J,base){ const msg={t:'',set textContent(v){ this.t=v; toast(v); },get textContent(){ return this.t; }};
  if(smsForm()) return await sfDown(smsForm(),J,base,msg)===true;
  const wb=XLSX.utils.book_new(), ws=XLSX.utils.aoa_to_sheet([['연락처','이름','문자 내용','바이트','구분']].concat(J.map(j=>{ const n=smsBytes(j.body); return [j.phone,j.name,j.body,n,smsKind(n)]; }))); ws['!cols']=[{wch:14},{wch:10},{wch:80},{wch:8},{wch:10}]; XLSX.utils.book_append_sheet(wb,ws,'문자 발송'); await saveXlsx(wb,base+'.xlsx',msg); return !/못했|취소|쓸 수 없/.test(msg.t||''); }
/* 줄마다 「문자」 메뉴: 표 상자(스크롤 · 높이 제한) 안에서 잘리지 않게 화면 기준(fixed)으로 단추 바로 아래, 아래 공간이 모자라면 위로 (11.411) */
function ivqMenuPlace(){ const m=document.querySelector('.ivqmenu'); if(!m) return; const b=m.parentNode&&m.parentNode.querySelector('[data-act="ivqmenu"]'); if(!b) return;
  const z=document.body.currentCSSZoom||parseFloat(getComputedStyle(document.body).zoom)||1, r=b.getBoundingClientRect(), vw=window.innerWidth/z, vh=window.innerHeight/z;
  m.style.position='fixed'; m.style.right=Math.max(8,vw-r.right/z)+'px'; m.style.left='auto'; const h=m.offsetHeight, below=r.bottom/z+4;
  m.style.top=(below+h<=vh-8?below:Math.max(8,r.top/z-4-h))+'px'; m.style.maxHeight=(vh-16)+'px'; m.style.overflowY='auto'; }
document.addEventListener('scroll',()=>{ if(document.querySelector('.ivqmenu')) ivqMenuPlace(); },true);
window.addEventListener('resize',()=>{ if(document.querySelector('.ivqmenu')) ivqMenuPlace(); });
