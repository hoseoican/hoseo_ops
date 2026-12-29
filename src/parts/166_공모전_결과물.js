/* ───────── 공모전 · 결과물 (11.502 우수사례 포스터 → 11.510 공모전 공통) ─────────
   결과물(공모 설정 out): poster = 우수사례 포스터(항목 id가 아래 D 키와 같아야 함) · sheet = 요약표(항목을 표로 정리, A4 여러 장) · none = 없음
   포스터:
   제출양식 ①~⑦ 내용을 붙임 3 작성예시(포스터) 모양의 A4 한 장으로 그림. 강사 미리보기 · PDF와 운영 담당자 보기가 같은 함수를 씀.
   D = { field, title, sum, kw[3], name, prog, school, target, period, prob, imp[[개선 전, 개선 후] x3], chg, quote, sch, wish, tips[3], cap[3] }
   순서(11.537): 머리 → 제목 · 강사 → ②③④ → ⑤⑥ → 수업 사진 → 로고.
   img = { ph: [사진 주소 x3], tph: 강사 사진 주소 }. guide=true 이면 빈 칸에 회색 안내 글을 넣음(미리보기 전용) */
const BP_FC = {'창의과학':'#5f4a9c','문화예술':'#b0446e','체육':'#3c8044','기후환경':'#2f7d6d','학교적응·정서':'#ad6520','교과교육(인문사회 포함)':'#3a6db3'};
const BP_FIELDS = ['창의과학','문화예술','체육','교과교육(인문사회 포함)','기후환경','학교적응·정서'];
const BP_PERSON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="4.2" fill="#8fa3c6"/><path d="M3.5 22c.8-5 4.3-7.6 8.5-7.6s7.7 2.6 8.5 7.6z" fill="#8fa3c6"/></svg>';
const bpCssUrl = u => String(u||'').replace(/["\\\n\r]/g,'');
function bpPoster(D,img,guide){ D=D||{}; img=img||{}; const g=(v,t)=>String(v||'').trim()?esc(String(v).trim()):(guide?`<span class="bp-g0">${t}</span>`:'');
  const ml=v=>esc(String(v||'').trim()).replace(/\n+/g,'<br>');
  const kw=(D.kw||[]).map(k=>String(k||'').trim()).filter(Boolean), imp=(D.imp||[]).filter(x=>x&&(String(x[0]||'').trim()||String(x[1]||'').trim()));
  const ph=[0,1,2].map(i=>[(img.ph||[])[i]||'',(D.cap||[])[i]||'']).filter(x=>x[0]), tips=(D.tips||[]).map(t=>String(t||'').trim()).filter(Boolean);
  const fc=BP_FC[D.field]||'#5a6478';
  const ir=imp.length?imp.map((x,i)=>`<div class="bp-ir"><b>${i+1}</b><span class="b"><span>${esc(x[0]||'')}</span></span><em aria-hidden="true">▶</em><span class="a"><span>${esc(x[1]||'')}</span></span></div>`).join(''):(guide?'<span class="bp-g0">개선 전 · 개선 후를 적으면 여기에 보입니다</span>':'');
  const phs=ph.length?`<div class="bp-photos n${ph.length}">${ph.map(([u,c])=>`<figure><div class="im" style="background-image:url('${bpCssUrl(u)}')"></div><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>`:(guide?'<div class="bp-photos n0"><span class="bp-g0">수업 사진을 올리면 여기에 보입니다</span></div>':'');
  return `<div class="bp"><div class="bp-hd"><img src="rlogo/anchor_c.png" alt="충남 ANCHOR 늘봄학교"><div class="bp-pill">${esc(D.ptitle||'2026 앵커늘봄학교 강사 현장 우수사례')}</div><div class="bp-biz">2026 앵커늘봄학교<br>고도화(1권역)</div></div>
<div class="bp-top"><div>${D.field?`<span class="bp-fd" style="background:${fc}">${esc(D.field)}</span>`:''}<h1 class="bp-t">${g(D.title,'사례 제목')}</h1><div class="bp-sum">${g(D.sum,'한 줄 요약')}</div>${kw.length?`<div class="bp-kws">${kw.map(k=>`<span>#${esc(k)}</span>`).join('')}</div>`:''}</div>
<div class="bp-me"><div class="bp-ph"${img.tph?` style="background-image:url('${bpCssUrl(img.tph)}')"`:''}>${img.tph?'':BP_PERSON}</div><b>${esc(D.name||'')} 강사</b><span>${esc(D.prog||'')}</span><span>${[D.school,D.target].filter(Boolean).map(esc).join(' · ')}</span><span>${esc(D.period||'')}</span></div></div>
<div class="bp-3"><section class="bp-c p"><div class="bp-ch"><i>2</i><span>이런 문제가 있었어요</span></div><div class="bp-cb">${String(D.prob||'').trim()?ml(D.prob):g('','마주친 문제 상황')}</div></section>
<section class="bp-c i"><div class="bp-ch"><i>3</i><span>이렇게 바꿨어요</span></div><div class="bp-cb">${imp.length?'<div class="bp-ih"><span></span><span>개선 전</span><span></span><span>개선 후</span></div>':''}${ir}</div></section>
<section class="bp-c v"><div class="bp-ch"><i>4</i><span>이런 변화가 생겼어요</span></div><div class="bp-cb">${String(D.chg||'').trim()?ml(D.chg):g('','학생 변화')}${String(D.quote||'').trim()?`<div class="bp-q"><small>학생의 한마디</small><b>“${esc(String(D.quote).trim().replace(/^["“”'‘’]+|["“”'‘’]+$/g,''))}”</b></div>`:''}${String(D.sch||'').trim()?`<div class="bp-sr"><b>학교 반응</b><span>${esc(String(D.sch).trim())}</span></div>`:''}</div></section></div>
<div class="bp-2"><section class="bp-c w"><div class="bp-ch"><i>5</i><span>앞으로 바라는 점</span></div><div class="bp-cb">${String(D.wish||'').trim()?ml(D.wish):g('','바라는 지원이나 개선')}</div></section><section class="bp-c t"><div class="bp-ch"><i>6</i><span>다른 선생님께 드리는 TIP</span></div><div class="bp-cb">${tips.length?`<ul class="bp-tip">${tips.map((t,i)=>`<li><i>${i+1}</i><span>${esc(t)}</span></li>`).join('')}</ul>`:g('','TIP 3가지')}</div></section></div>
${phs}
<div class="bp-ft"><div class="bp-lg"><em>주최</em><img src="rlogo/cn_c.png" alt="충청남도"><img src="rlogo/ac_c.png" alt="충남앵커센터"><img src="rlogo/ed_c.png" alt="충청남도교육청"><i></i><em>주관</em><span class="hs"><img src="rlogo/hs_c.png" alt="">호서대학교</span><img class="acn" src="rlogo/acenter_c.png" alt="ANCHOR 늘봄총괄센터"></div></div></div>`; }
/* 글자를 감싼 칸이 flex면 html2canvas가 줄바꿈 위치를 잘못 그려 글자가 겹침 → 글은 늘 <span> 하나로 감쌈 (11.540) */
/* 내용이 길어 아래 로고 줄이 넘치면 사진 비율 · 글자 크기를 차례로 줄임. [줄인 단계 수, 그래도 넘치는지] */
const BP_FIT = [['.bp-photos .im','aspect-ratio','2/1'],['.bp-cb','font-size','9pt'],['.bp-cb','line-height','1.48'],['.bp-ir>span','font-size','8.6pt'],['.bp-t','font-size','19pt'],['.bp-photos .im','aspect-ratio','5/2'],['.bp-cb','font-size','8.6pt'],['.bp-ir>span','padding','1.2mm 2mm'],['.bp-ph','width','24mm'],['.bp-ph','height','24mm'],['.bp-sum','font-size','11pt'],['.bp-cb','padding','2.6mm 3.6mm'],['.bp-photos .im','aspect-ratio','3/1'],['.bp-t','margin','1.6mm 0 1.6mm'],['.bp','gap','2mm']];
function bpFit(pg){ if(!pg) return [0,false]; const f=pg.querySelector('.bp-ft'); if(!f) return [0,false];
  const k=(pg.getBoundingClientRect().height/pg.offsetHeight)||1, over=()=>f.getBoundingClientRect().bottom>pg.getBoundingClientRect().bottom+0.5*k;
  let n=0; for(const [s,p,v] of BP_FIT){ if(!over()) break; (s==='.bp'?[pg]:pg.querySelectorAll(s)).forEach(e=>e.style.setProperty(p,v)); n++; } return [n,over()]; }
/* A4 PDF 한 장(html2canvas · jsPDF는 수업 결과 안내와 같은 raLib로 불러옴) */
/* 포스터를 그림(canvas)으로: scale 2.5 ≈ A4 인쇄, 6 ≈ A1 인쇄(약 200dpi). 한꺼번에 받기(11.518)도 같이 씀 */
async function bpCanvas(D,img,scale){ await raLib(); const box=document.createElement('div'); box.className='bp-print'; box.setAttribute('aria-hidden','true'); document.body.appendChild(box);
  { const z=document.body.currentCSSZoom||parseFloat(getComputedStyle(document.body).zoom)||1; if(z!==1) box.style.zoom=String(1/z); }
  try{ box.innerHTML=bpPoster(D,img,false); const pg=box.firstElementChild;
    await Promise.all([...pg.querySelectorAll('img')].map(im=>im.complete?0:new Promise(ok=>{ im.onload=im.onerror=ok; })));
    await Promise.all([...(img.ph||[]),img.tph].filter(Boolean).map(u=>new Promise(ok=>{ const i=new Image(); i.onload=i.onerror=ok; i.src=u; })));
    if(document.fonts&&document.fonts.load){ const tx=pg.textContent.replace(/\s+/g,''); await Promise.all(['400','700','800','900'].map(w=>document.fonts.load(`${w} 16px "Pretendard Variable"`,tx).catch(()=>0))); }
    bpFit(pg); return await window.html2canvas(pg,{scale:scale||2.5,backgroundColor:'#ffffff',logging:false,useCORS:true}); }
  finally{ box.remove(); } }
/* A4 PDF 한 장(html2canvas · jsPDF는 수업 결과 안내와 같은 raLib로 불러옴) */
async function bpPdf(D,img){ const cv=await bpCanvas(D,img,2.5); const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true}); pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',0,0,210,297); cv.width=cv.height=0; return pdf.output('blob'); }
const bpPdfName = (D,no) => `우수사례 포스터_${no?no+'_':''}${String(D.name||'').replace(/[\\/:*?"<>|]/g,'')}.pdf`;
/* 미리보기 상자 크기에 맞춰 A4를 줄여 보여 줌(가로폭 기준) */
function bpPvScale(){ document.querySelectorAll('.bp-pvw').forEach(w=>{ const pg=w.querySelector('.bp'); if(!pg) return; const k=Math.min(1,(w.clientWidth||1)/pg.offsetWidth); w.style.setProperty('--k',k); w.style.height=Math.ceil(pg.offsetHeight*k)+'px'; bpFit(pg); }); }
window.addEventListener('resize',()=>{ if(document.querySelector('.bp-pvw')) bpPvScale(); });

/* ── 공모전 공통 (11.510) ── */
const CT_FIELDS = BP_FIELDS;
/* 11.514 구역 색: 양식 단계 색을 채도 낮춰 씀. b 머리 띠(흰 글씨 4.5:1 이상) · t 옅은 바탕 · f 옅은 바탕 위 글씨 */
const CT_PAL = {navy:{n:'남색',b:'#2b3f6c',t:'#ebeff7',f:'#253760'},rose:{n:'빨강',b:'#b8473e',t:'#fbecea',f:'#943830'},blue:{n:'파랑',b:'#3a6db3',t:'#eaf1fb',f:'#2d5791'},
  sage:{n:'초록',b:'#3c8044',t:'#ebf5ea',f:'#2f6636'},ochre:{n:'주황',b:'#ad6520',t:'#fcf0e1',f:'#874e18'},plum:{n:'보라',b:'#5f4a9c',t:'#f1edf8',f:'#4b3a7d'}};
const ctSec = (c,sec) => { const x=((c&&c.secs)||{})[sec]||{}; return {p:CT_PAL[x.c]||null, sub:x.sub||'', step:x.step||''}; };
const ctPalVars = p => p?`--cb:${p.b};--ct:${p.t};--cf:${p.f}`:'';
/* 한글 칸 색(#RRGGBB) → 가장 가까운 구역 색 */
function ctPalNear(hex){ const m=String(hex||'').match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i); if(!m) return ''; const [r,g,b]=m.slice(1).map(x=>parseInt(x,16)/255), mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2, d=mx-mn;
  if(d<.12) return ''; let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4; h=(h*60+360)%360;
  return h<15||h>=330?'rose':h<55?'ochre':h<170?'sage':h<235?(l<.32?'navy':'blue'):'plum'; }
/* 포스터 칸 ↔ 양식 항목 (11.538): 항목 id가 포스터 이름(title · sum …)이면 그대로, 아니면 항목 이름 · 종류로 찾음.
   「양식 파일로 다시 만들기」로 만든 항목은 id가 무작위(f…)라 이름으로 찾아야 포스터에 내용이 들어감. 한 항목은 한 칸에만 씀 */
const CT_PSLOT = [   /* [칸, 맞는 종류, 이름 규칙] — 위에서부터 차례로 찾음 */
  ['tph',['photo'],/강사|프로필|본인|증명/],['ph',['photo'],/./],
  ['title',['short','long'],/사례제목|^제목$|제목/],['sum',['short','long'],/요약/],['kw',['short','multi'],/키워드|해시|태그/],
  ['quote',['short','long'],/한마디|소감|목소리/],['sch',['short','long'],/학교.*반응|반응|학교의/],
  ['imp',['table','long'],/개선|바꿨|바꾼|전후|전.*후/],['prob',['long','short'],/문제|어려움|고민/],['chg',['long','short'],/변화|성과|달라/],
  ['wish',['long','short','table'],/바라|건의|제안|지원/],['tips',['table','short','long'],/tip|팁|노하우|조언/i],
  ['prog',['short'],/프로그램/],['school',['short'],/학교/],['target',['short'],/대상/],['period',['short'],/기간/]];
const CT_PMAP_M = new WeakMap();
function ctPMap(c){ const F=(c&&c.form)||[]; if(CT_PMAP_M.has(F)) return CT_PMAP_M.get(F);
  const M={}, used=new Set(), nm=f=>String(f.label||'').replace(/\s+/g,'');
  CT_PSLOT.forEach(([k])=>{ const f=F.find(x=>x.id===k); if(f){ M[k]=f.id; used.add(f.id); } });                 /* 우수사례 기본 양식 */
  F.forEach(f=>{ const a=f.auto; if(a&&['prog','school','target','period'].includes(a)&&!M[a]&&!used.has(f.id)){ M[a]=f.id; used.add(f.id); } });
  if(!M.title){ const f=F.find(x=>x.title&&!used.has(x.id)); if(f){ M.title=f.id; used.add(f.id); } }
  CT_PSLOT.forEach(([k,ty,re])=>{ if(M[k]) return; const f=F.find(x=>!used.has(x.id)&&ty.includes(x.type)&&re.test(nm(x))); if(f){ M[k]=f.id; used.add(f.id); } });
  CT_PMAP_M.set(F,M); return M; }
/* 칸별 값 모양 맞추기: kw · tips 는 글 목록, imp 는 [개선 전, 개선 후] 목록 */
const ctPList = v => Array.isArray(v)?v.map(x=>Array.isArray(x)?x.filter(Boolean).join(' '):String(x||'')).map(x=>x.trim()).filter(Boolean)
  :String(v||'').split(/\n+|,|#/).map(x=>x.replace(/^\s*[-·•\d.)]+\s*/,'').trim()).filter(Boolean);
const ctPText = v => Array.isArray(v)?v.map(x=>Array.isArray(x)?x.filter(Boolean).join(' · '):String(x||'')).filter(x=>x.trim()).join('\n'):String(v==null?'':v);
function ctPosterD(c,d,name,field){ d=d||{}; const M=ctPMap(c), g=k=>M[k]?d[M[k]]:undefined;
  const imp=g('imp'), impL=Array.isArray(imp)?imp.map(r=>Array.isArray(r)?[r[0]||'',r.slice(1).filter(Boolean).join(' ')]:[String(r||''),'']):String(imp||'').split(/\n+/).filter(x=>x.trim()).map(x=>{ const p=x.split(/\s*(?:→|->|▶|=>)\s*/); return [p[0]||'',p.slice(1).join(' ')]; });
  return {title:ctPText(g('title')),sum:ctPText(g('sum')),kw:ctPList(g('kw')).slice(0,3),prob:ctPText(g('prob')),imp:impL.slice(0,3),chg:ctPText(g('chg')),quote:ctPText(g('quote')),sch:ctPText(g('sch')),wish:ctPText(g('wish')),tips:ctPList(g('tips')).slice(0,3),
    cap:((M.ph&&d[M.ph])||{}).cap||[],prog:ctPText(g('prog')),school:ctPText(g('school')),target:ctPText(g('target')),period:ctPText(g('period')),field:field||g('field')||'',name:name||'',ptitle:(c&&c.name)||''}; }
/* 사진: img는 항목 id별 주소 목록 */
const ctPosterImg = (img,c) => { const M=ctPMap(c), I=img||{}; return {ph:I[M.ph||'ph']||[], tph:(I[M.tph||'tph']||[])[0]||''}; };
const ctVal = v => Array.isArray(v)?v.filter(x=>String(x||'').trim()).join(' · '):v===true?'예':String(v==null?'':v);
/* 요약표: 항목 이름 | 내용. 사진은 작은 그림, 파일은 이름 */
function ctSheetHtml(c,o,img,opt){ opt=opt||{}; const d=o.d||{}, rows=[]; let sec='';
  (c.form||[]).forEach(f=>{ if(f.type==='info'||f.type==='cls'||(opt.blind&&(f.auto==='school'||f.id==='tph'))) return; const v=d[f.id];
    if(f.sec&&f.sec!==sec){ sec=f.sec; const S=ctSec(c,sec); rows.push(`<tr><th colspan="2" class="ct-ss"${S.p?` style="background:${S.p.b}"`:''}>${esc(sec)}${S.sub?` <span class="ct-ssub">${esc(S.sub)}</span>`:''}</th></tr>`); }
    let h='';
    if(f.type==='table') h=`<table class="ct-it"><tr>${(f.cols||[]).map(x=>`<th>${esc(x)}</th>`).join('')}</tr>${(v||[]).filter(r=>r&&r.some(x=>String(x||'').trim())).map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table>`;
    else if(f.type==='photo'){ const L=((img||{})[f.id]||[]).map((u,i)=>u?`<figure><img src="${esc(u)}" alt=""><figcaption>${esc(((v||{}).cap||[])[i]||'')}</figcaption></figure>`:'').join(''); h=L?`<div class="ct-ph">${L}</div>`:''; }
    else if(f.type==='file') h=((v||{}).f||[]).map((x,i)=>x?esc(((v||{}).nm||[])[i]||'파일'):'').filter(Boolean).join('<br>');
    else if(f.type==='agree') h=v?'동의함':'동의 안 함';
    else if(f.type==='long') h=esc(String(v||'')).replace(/\n/g,'<br>');
    else h=esc(ctVal(v));
    rows.push(`<tr><th>${esc(f.label)}</th><td>${h||'<span class="ct-no">-</span>'}</td></tr>`); });
  return `<div class="ctx"><div class="bpx-h"><h1>${esc(c.name||'')}</h1><span>${opt.blind?'':esc(o.name||'')+' · '}${esc(o.no||'접수번호 없음')}${o.field?' · '+esc(bpFShortC(o.field)):''}</span></div><table class="ct-st">${rows.join('')}</table></div>`; }
const bpFShortC = f => String(f||'').replace(/\(.*\)$/,'');
/* 긴 내용을 A4 여러 장으로: 한 번 그린 뒤 297mm 높이로 잘라 붙임 */
async function ctSheetCanvas(html){ await raLib(); const box=document.createElement('div'); box.className='bp-print'; box.setAttribute('aria-hidden','true'); document.body.appendChild(box);
  { const z=document.body.currentCSSZoom||parseFloat(getComputedStyle(document.body).zoom)||1; if(z!==1) box.style.zoom=String(1/z); }
  try{ box.innerHTML=html; const pg=box.firstElementChild; await Promise.all([...pg.querySelectorAll('img')].map(im=>im.complete?0:new Promise(ok=>{ im.onload=im.onerror=ok; })));
    if(document.fonts&&document.fonts.ready) await document.fonts.ready;
    return await window.html2canvas(pg,{scale:2,backgroundColor:'#ffffff',logging:false}); }
  finally{ box.remove(); } }
/* 긴 그림을 A4 높이로 잘라 pdf에 붙임(첫 장이면 addPage 안 함) */
function ctPdfAddLong(pdf,cv,first){ const pxPerMm=cv.width/210, ph=Math.floor(297*pxPerMm); let y=0, i=0;
  while(y<cv.height){ const h=Math.min(ph,cv.height-y), part=document.createElement('canvas'); part.width=cv.width; part.height=ph; const x=part.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,part.width,part.height); x.drawImage(cv,0,y,cv.width,h,0,0,cv.width,h);
    if(i||!first) pdf.addPage(); pdf.addImage(part.toDataURL('image/jpeg',0.9),'JPEG',0,0,210,297); y+=ph; i++; part.width=part.height=0; } }
/* 긴 내용을 A4 여러 장으로: 한 번 그린 뒤 297mm 높이로 잘라 붙임 */
async function ctPdfLong(html){ const cv=await ctSheetCanvas(html), pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true}); ctPdfAddLong(pdf,cv,true); cv.width=cv.height=0; return pdf.output('blob'); }
/* 결과물 PDF 한 건: 포스터 또는 요약표 */
async function ctOutPdf(c,o,img,name){ if(c.out==='poster') return bpPdf(ctPosterD(c,o.d,name,o.field),ctPosterImg(img,c)); return ctPdfLong(ctSheetHtml(c,{...o,name},img)); }
const ctOutName = (c,o,name) => `${c.out==='poster'?'포스터':'요약표'}_${o.no?o.no+'_':''}${String(name||'').replace(/[\\/:*?"<>|]/g,'')}.pdf`;
