/* ───────── 공모전 · 양식 파일로 만들기 (11.513) ─────────
   「설정 › 제출 양식」에서 다른 곳에서 만든 한글(hwpx) · 워드(docx) 양식을 올리면 표를 읽어 제출 항목 후보로 바꿈.
   1) 파일 → 표 모형: {rows:[[{t:'줄\n줄', cs:가로 합침, h:높이(mm)}]]} (ctImpHwpx · ctImpDocx, zip은 SheetJS CFB로 풂)
   2) 표 모형 → 항목 후보(ctImpItems): 구역 제목 줄 · 글자 수 줄 · 이름표/입력칸 짝 · 번호 줄 표 · 사진 칸 · □ 동의 줄을 알아봄
   3) 창에서 고친 뒤 「고른 항목 넣기」 → 설정 사본(U.ctDraft.form)에 붙이거나 바꿈. 원본 파일은 고르면 서버(adminCtFormFile)에 바로 저장.
   .hwp(옛 형식)는 읽지 않음 */
const CT_IMP_TY = ['short','long','choice','multi','table','date','photo','file','agree','info','field'];
const CT_IMP_AUTO = {'프로그램명':'prog','프로그램':'prog','운영학교':'school','학교명':'school','운영대상':'target','대상':'target','운영기간':'period','기간':'period'};
const CT_IMP_SELF = /^(강사명|성명|이름|연락처|전화|휴대폰|이메일|서명|제출자)$/;

/* ── 1. 파일 → 표 모형 ── */
async function ctImpRead(file){ const nm=file.name||'', ext=(nm.match(/\.(\w+)$/)||[])[1]||'';
  if(/^hwp$/i.test(ext)) throw new Error('옛 한글 형식(.hwp)은 읽을 수 없습니다. 한글에서 「다른 이름으로 저장 › HWPX」로 저장한 뒤 올려 주시기 바랍니다.');
  if(!/^(hwpx|docx)$/i.test(ext)) throw new Error('한글(hwpx) · 워드(docx) 파일만 읽을 수 있습니다.');
  if(file.size>15*1024*1024) throw new Error('15MB 이하 파일만 읽을 수 있습니다.');
  await loadXL(); const buf=new Uint8Array(await file.arrayBuffer()), z=XLSX.CFB.read(buf,{type:'array'});
  const part=re=>z.FullPaths.map((p,i)=>({p:p.replace(/^Root Entry[/]/,''),i})).filter(x=>re.test(x.p)).sort((a,b)=>a.p.localeCompare(b.p,undefined,{numeric:true})).map(x=>new TextDecoder('utf-8').decode(z.FileIndex[x.i].content));
  const BF={}; if(/^hwpx$/i.test(ext)){ const hd=part(/^Contents\/header\.xml$/)[0]; if(hd){ const d=new DOMParser().parseFromString(hd,'application/xml'); [...d.getElementsByTagNameNS('*','borderFill')].forEach(b=>{ const w=[...b.getElementsByTagNameNS('*','winBrush')][0], c=w&&w.getAttribute('faceColor'); if(c&&/^#[0-9a-f]{6}$/i.test(c)) BF[b.getAttribute('id')]=c; }); } }
  const parts=/^hwpx$/i.test(ext)?part(/^Contents\/section\d+\.xml$/).map(x=>ctImpHwpx([x],BF)):[ctImpDocx(part(/^word\/document\.xml$/))];
  return {parts:parts.filter(p=>p.tables.length), ext:ext.toLowerCase()}; }
const ctImpKids = (el,ln) => [...el.children].filter(c=>c.localName===ln);
function ctImpTxt(el,pLn,tLn,tblLn){ return [...el.getElementsByTagNameNS('*',pLn)].filter(p=>{ for(let a=p.parentElement;a&&a!==el;a=a.parentElement) if(a.localName===tblLn) return false; return true; })
  .map(p=>[...p.getElementsByTagNameNS('*',tLn)].map(t=>t.textContent).join('')).map(s=>s.replace(/\u00a0/g,' ')).filter(s=>s.trim()).join('\n'); }
/* 문서 한 부분(한글 구역 하나 · 워드 문서 하나): {title: 첫 줄 글, tables} */
const ctImpTitle = d => { const t=[...d.getElementsByTagNameNS('*','t')].map(x=>x.textContent.trim()).find(Boolean)||''; return ctImpSp(t).slice(0,60); };
function ctImpHwpx(xmls,BF){ const out=[]; let title=''; BF=BF||{};
  xmls.forEach(x=>{ const d=new DOMParser().parseFromString(x,'application/xml'); title=title||ctImpTitle(d);
    [...d.getElementsByTagNameNS('*','tbl')].forEach(tb=>{ const rows=ctImpKids(tb,'tr').map(tr=>ctImpKids(tr,'tc').map(tc=>{ const sp=ctImpKids(tc,'cellSpan')[0], sz=ctImpKids(tc,'cellSz')[0], sub=ctImpKids(tc,'subList')[0]||tc;
      return {t:ctImpTxt(sub,'p','t','tbl'), cs:+(sp&&sp.getAttribute('colSpan'))||1, h:Math.round((+(sz&&sz.getAttribute('height'))||0)/283.46), bg:BF[tc.getAttribute('borderFillIDRef')]||''}; }));
      out.push({rows, w:+tb.getAttribute('colCnt')||Math.max(1,...rows.map(r=>r.reduce((a,c)=>a+c.cs,0)))}); }); });
  return {title, tables:out}; }
function ctImpDocx(xmls){ const out=[]; let title='';
  xmls.forEach(x=>{ const d=new DOMParser().parseFromString(x,'application/xml'); title=title||ctImpTitle(d);
    [...d.getElementsByTagNameNS('*','tbl')].forEach(tb=>{ const rows=ctImpKids(tb,'tr').map(tr=>{ const pr=ctImpKids(tr,'trPr')[0], th=pr&&[...pr.children].find(c=>c.localName==='trHeight'), h=Math.round((+(th&&(th.getAttribute('w:val')||th.getAttribute('val')))||0)/56.69);
        return ctImpKids(tr,'tc').filter(tc=>{ const p=ctImpKids(tc,'tcPr')[0], vm=p&&[...p.children].find(c=>c.localName==='vMerge'); return !(vm&&!/restart/.test(vm.getAttribute('w:val')||vm.getAttribute('val')||'')); })
          .map(tc=>{ const p=ctImpKids(tc,'tcPr')[0], gs=p&&[...p.children].find(c=>c.localName==='gridSpan'), sh=p&&[...p.children].find(c=>c.localName==='shd'), f=sh&&(sh.getAttribute('w:fill')||sh.getAttribute('fill')); return {t:ctImpTxt(tc,'p','t','tbl'), cs:+(gs&&(gs.getAttribute('w:val')||gs.getAttribute('val')))||1, h, bg:f&&/^[0-9a-f]{6}$/i.test(f)?'#'+f:''}; }); });
      out.push({rows, w:Math.max(1,...rows.map(r=>r.reduce((a,c)=>a+c.cs,0)))}); }); });
  return {title, tables:out}; }

/* ── 2. 표 모형 → 항목 후보 ── */
const ctImpSp = s => String(s||'').replace(/\s+/g,' ').trim();
const ctImpLab = s => { s=ctImpSp(s).replace(/\(.*?\)/g,'').trim(); const w=s.split(' '); return w.length>1&&w.every(x=>[...x].length===1)?w.join(''):s; };
const ctImpKey = s => ctImpLab(s).replace(/\s/g,'');
/* 「제목 25자 · 요약 50자 이내」 → [{kw:'제목',n:25},{kw:'요약',n:50}] · 사진 「필수 2장 이상, 최대 3장」 */
function ctImpLim(s){ const L=[], o={}; String(s||'').split(/[·,]/).forEach(tk=>{ const m=tk.match(/(\d+)\s*자/); if(m){ L.push({kw:ctImpSp(tk.slice(0,m.index).replace(/각|칸|이내|최대/g,'')), n:+m[1]}); }
    const a=tk.match(/필수\s*(\d+)\s*장/); if(a) o.min=+a[1]; const b=tk.match(/최대\s*(\d+)\s*(장|가지|개)/); if(b) o.max=+b[1]; const c=tk.match(/^\s*(\d+)\s*(가지|개)/); if(c) o.cnt=+c[1]; });
  return {L,...o}; }
const ctImpLimFor = (lim,lab,used) => { const k=ctImpKey(lab), kw=x=>x.kw.replace(/\s/g,''); const hit=k&&lim.L.find(x=>x.kw&&!/설명/.test(x.kw)&&(k.includes(kw(x))||kw(x).includes(k))); if(hit) return hit.n; const g=lim.L.find(x=>!x.kw); return g&&!used?g.n:0; };
const ctImpIsHead = t => /^\s*([①-⑳]|\d{1,2}[.)]\s)|^(확인 및 동의|확인|동의|서약)/.test(t);
function ctImpItems(tables){ const out=[], SECS={}; let sec='', hint='', lim={L:[]}, genUsed=false;
  const push=(o)=>{ out.push({on:true,req:true,sec,hint:'',max:0,...o}); };
  const setHead=(t,bg)=>{ const lines=t.split('\n'), parts=lines[0].split(/\s{3,}/), sub=ctImpSp(parts.slice(1).concat(lines.slice(1)).join(' · ')); sec=ctImpSp(parts[0]); lim=ctImpLim(sub); hint=''; genUsed=false; SECS[sec]={c:ctPalNear(bg),sub:sub.slice(0,80),step:FLOW[sec[0]]||''}; };
  const isSkip=t=>/작성\s*안내|귀중|년\s+월\s+일|\(서명\)|^\s*▶|제출양식\s*$/.test(t);
  const FLOW={};
  tables.forEach(tb=>{ if(tb.rows.length!==1) return; const C=tb.rows[0].map(c=>ctImpSp(c.t)).filter(Boolean); const st=C.filter(t=>/^[①-⑳]+\s*\S/.test(t)); if(st.length>=3&&C.every(t=>/^[①-⑳]/.test(t)||/^[▶→>]+$/.test(t))){ st.forEach(t=>{ const m=t.match(/^([①-⑳]+)/); [...m[1]].forEach(ch=>{ FLOW[ch]=t.slice(0,16); }); }); tb._flow=1; } });
  tables.forEach(tb=>{ const W=tb.w; if(tb._flow) return;
    tb.rows.forEach((cells,ri)=>{ const ne=cells.filter(c=>c.t.trim());
      /* 한 칸짜리 줄(가로 전체): 구역 제목 · 설명 · 큰 입력칸 · □ 동의 */
      if(cells.length===1||(cells[0].cs>=W&&cells.length===1)){ const c=cells[0], t=c.t.trim();
        if(!t){ if(sec&&c.h>=12){ const n=ctImpLimFor(lim,sec,genUsed); genUsed=true; push({label:sec.replace(/^[①-⑳]\s*/,''),type:'long',hint,max:n||500,rows:Math.min(12,Math.max(3,Math.round(c.h/8)))}); hint=''; } return; }
        if(isSkip(t)&&!/□/.test(t)) return;
        const ag=t.split('\n').filter(l=>/^\s*□/.test(l)&&ctImpSp(l).length>12);
        if(ag.length){ const h=t.split('\n').find(l=>!/^\s*□/.test(l)&&l.trim()); if(h&&ctImpSp(h).length<=20) { sec=ctImpSp(h); lim={L:[]}; } ag.forEach(l=>push({label:ctImpSp(l.replace(/^\s*□\s*/,'')),type:'agree'})); return; }
        if(ctImpIsHead(t)&&(ri===0||/자|장|가지/.test(t))){ setHead(t,c.bg); return; }
        if(ri===0&&tb.rows.length===1){ if(ctImpSp(t).length<=40&&!/\./.test(t)) return; push({label:ctImpSp(t.split('\n')[0]).slice(0,60),type:'info',hint:t.split('\n').slice(1).join('\n'),req:false,on:false}); return; }
        if(sec){ push({label:ctImpSp(t).slice(0,200),type:'info',req:false}); return; }
        return; }
      if(!ne.length) return;
      if(isSkip(ne.map(c=>c.t).join(' '))) return;
      /* 사진 칸 줄: 「사진 1 (필수)」 「사진 2 (선택)」 */
      if(ne.length>=1&&ne.every(c=>/사진\s*\d/.test(c.t))){ const req=ne.filter(c=>/필수/.test(c.t)).length, capL=(lim.L.find(x=>/설명/.test(x.kw))||{}).n||0;
        push({label:sec.replace(/^[①-⑳]\s*/,'')||'사진',type:'photo',hint,min:lim.min??req,max:lim.max||ne.length,cap:capL,req:(lim.min??req)>0}); hint=''; return; }
      if(ne.every(c=>/^설명\s*[:：]?\s*$/.test(c.t.trim()))) return;
      /* 번호 줄 표: 머리 줄(첫 칸 비고 나머지 이름) + 아래 1 · 2 · 3 줄 */
      const nx=tb.rows.slice(ri+1), numRows=[]; for(const r of nx){ if(/^\s*\d+\s*$/.test((r[0]||{}).t||'')) numRows.push(r); else break; }
      if(!cells[0].t.trim()&&ne.length>=2&&numRows.length){ const n=ctImpLimFor(lim,'',false);
        push({label:sec.replace(/^[①-⑳]\s*/,'')||ctImpSp(ne.map(c=>c.t).join(' · ')),type:'table',hint,cols:ne.map(c=>ctImpSp(c.t).replace(/\s*\(.*\)$/,'')).slice(0,6),n:Math.max(numRows.length,lim.max||lim.cnt||0),max:n||60}); hint=''; tb._skip=new Set(numRows); return; }
      if(tb._skip&&tb._skip.has(cells)) return;
      /* 이름표 · 입력칸 짝 */
      for(let i=0;i<cells.length;i++){ const c=cells[i], v=cells[i+1], first=(c.t.split('\n')[0]||'').trim();
        if(!first||!v||[...ctImpSp(first)].length>16||/^예\)|^#/.test(first)||/^[▶→·\s]+$/.test(v.t)||/^[▶→·\s]+$/.test(first)||ctImpIsHead(first)&&/^[▶→·\s]*$/.test((cells[i+1]||{}).t||'')) continue;
        const lab=ctImpLab(first), key=lab.replace(/\s/g,''), sub=c.t.split('\n').slice(1).join(' '), opt=/선택/.test(c.t)&&!/개\s*선택/.test(c.t), vt=v.t.trim(), V=ctImpSp(vt);
        const o={label:lab,req:!opt,sec,hint:''};
        if(CT_IMP_SELF.test(key)){ o.on=false; o.type='short'; o.max=20; push(o); i++; continue; }
        const box=(vt.match(/□/g)||[]).length;
        if(/사진/.test(lab)&&!box){ push({...o,type:'photo',min:opt?0:1,max:1,cap:0,req:!opt,hint:ctImpSp(sub)}); i++; continue; }
        if(box>=2){ const opts=vt.split('□').map(ctImpSp).filter(Boolean); const isF=opts.filter(x=>CT_FIELDS.some(f=>ctImpKey(f)===ctImpKey(x)||ctImpKey(f).startsWith(ctImpKey(x)))).length>=3;
          push(isF?{...o,type:'field'}:{...o,type:/여러|모두|복수/.test(c.t)?'multi':'choice',opts}); i++; continue; }
        const hashes=(vt.match(/#/g)||[]).length;
        if(hashes>=2){ const m=vt.match(/각\s*(\d+)\s*자/); push({...o,type:'short',n:hashes,max:m?+m[1]:10,hint:''}); i++; continue; }
        if(/\d{4}\s*\.\s*\.\s*\.|20\d\d\s*\.\s+\./.test(vt)&&/기간/.test(lab)){ push({...o,type:'short',max:60,hint:V,auto:CT_IMP_AUTO[key]||''}); i++; continue; }
        const own=(vt.match(/(\d+)\s*자\s*이내/)||[])[1], n=+own||ctImpLimFor(lim,lab,genUsed), big=v.h>=20||n>=100;
        if(n&&!ctImpLimFor(lim,lab,true)) genUsed=true;
        const hv=/^예\)/.test(V)?'예: '+V.replace(/^예\)\s*/,''):/^[“"].*[”"]$/.test(V)?V.replace(/^[“"]|[”"]$/g,''):V;
        push({...o,type:big?'long':'short',max:n||(big?300:40),rows:big?Math.min(10,Math.max(3,Math.round(v.h/8))):0,hint:hv,auto:CT_IMP_AUTO[key]||''}); i++; }
    }); delete tb._skip; });
  /* 「TIP 1 · TIP 2 · TIP 3」처럼 번호만 다른 짧은 글은 한 항목(칸 여러 개)으로 */
  const M=[]; out.forEach(x=>{ const m=x.type==='short'&&!x.n&&x.label.match(/^(.+?)\s*(\d+)$/), p=M[M.length-1], pm=p&&p._base;
    if(m&&pm===m[1]&&p.sec===x.sec){ p.n=(p.n||1)+1; return; } if(m){ x._base=m[1]; x.label=m[1].trim(); x.n=1; } M.push(x); });
  M.forEach(x=>{ delete x._base; if(x.n===1) delete x.n; });
  const k=M.find(x=>x.type==='short'&&!x.title&&/제목/.test(x.label)); if(k) k.title=true;
  M.secs=SECS; return M; }

/* 양식다운 정도: 구역 아래 항목 · 예시 안내 · 글자 수 · 사진 · 동의가 많을수록 높음 → 가장 높은 부분을 처음에 고름 */
const ctImpScore = L => L.reduce((a,x)=>a+(x.sec?2:0)+(/^예:|OO|○○/.test(x.hint||'')?2:0)+(x.type==='photo'||x.type==='agree'||x.type==='table'?3:0)+(x.type==='long'?1:0),0);
/* ── 3. 창 ── */
const ctImpU = () => S.ui.ctImp||null;
function ctImpView(){ const I=ctImpU(); if(!I) return ''; const busy=I.busy, sp=l=>`<span class="spin" aria-hidden="true"></span> ${l}`, L=I.items||[], nOn=L.filter(x=>x.on).length, used=ctUsed();
  const sel=(x,i)=>`<label class="sr-only" for="cim-ty${i}">${esc(x.label)} 종류</label><select id="cim-ty${i}" data-cim="${i}.type">${CT_IMP_TY.map(t=>`<option value="${t}"${x.type===t?' selected':''}>${CT_TY[t]}</option>`).join('')}</select>`;
  const extra=x=>x.type==='table'?`${(x.cols||[]).length}열 · ${x.n}줄`:x.type==='photo'?`${x.min||0}~${x.max}장`:(x.type==='choice'||x.type==='multi')?`${(x.opts||[]).length}개 보기`:x.type==='short'&&x.n>1?`칸 ${x.n}개`:'';
  let lastSec=null;
  const rows=L.map((x,i)=>{ const h=x.sec!==lastSec?(lastSec=x.sec,`<tr class="cim-sec"><td></td><td colspan="5">${(p=>p?`<i class="ct-dot" style="background:${p.b}" aria-hidden="true"></i>`:'')(CT_PAL[((I.secs||{})[x.sec]||{}).c])}${x.sec?'구역 · '+esc(x.sec):'구역 없음'}${((I.secs||{})[x.sec]||{}).sub?` <span class="small">${esc(I.secs[x.sec].sub)}</span>`:''}</td></tr>`):'';
    return h+`<tr class="${x.on?'':'off'}"><td><input type="checkbox" data-cimb="${i}.on"${x.on?' checked':''} aria-label="${esc(x.label)} 넣기"></td>
     <td><label class="sr-only" for="cim-lb${i}">항목 이름</label><input id="cim-lb${i}" data-cim="${i}.label" value="${esc(x.label)}" maxlength="200" autocomplete="off"></td>
     <td>${sel(x,i)}${extra(x)?`<div class="small muted">${esc(extra(x))}</div>`:''}</td>
     <td><label class="sr-only" for="cim-ht${i}">안내 글</label><input id="cim-ht${i}" data-cim="${i}.hint" value="${esc(x.hint||'')}" maxlength="400" autocomplete="off"></td>
     <td>${['short','long','table'].includes(x.type)?`<label class="sr-only" for="cim-mx${i}">최대 글자 수</label><input id="cim-mx${i}" class="cim-n" type="number" min="1" max="5000" data-cimn="${i}.max" value="${+x.max||''}">`:'<span class="muted">-</span>'}</td>
     <td>${x.type==='info'?'<span class="muted">-</span>':`<input type="checkbox" data-cimb="${i}.req"${x.req?' checked':''} aria-label="${esc(x.label)} 필수">`}</td></tr>`; }).join('');
  const body=!L.length&&!busy?`<label class="cim-drop" for="cim-file"><b>한글(hwpx) · 워드(docx) 양식 파일 고르기</b><span class="small muted">파일 안의 표를 읽어 항목 후보를 만듭니다. 옛 한글 형식(.hwp)은 hwpx로 다시 저장해 올려 주시기 바랍니다.</span></label><input type="file" id="cim-file" accept=".hwpx,.docx" class="sr-only">`
    :busy==='read'?`<div class="notice">${sp('파일을 읽는 중…')}</div>`
    :`<div class="cim-f"><div><b>${esc(I.name)}</b><div class="small muted">표 ${I.nT}개 · 항목 후보 ${L.length}개 · 로그인 정보로 채워지는 칸(강사명 · 연락처 등)은 꺼 두었습니다</div>${(I.parts||[]).length>1?`<label class="cim-pt small">읽을 부분 <select id="cim-part">${I.parts.map((p,i)=>`<option value="${i}"${i===I.pi?' selected':''}>${esc(p.title||'부분 '+(i+1))} (표 ${p.n}개)</option>`).join('')}</select></label>`:''}</div><label class="btn sm" for="cim-file">다른 파일</label><input type="file" id="cim-file" accept=".hwpx,.docx" class="sr-only"></div>
     <div class="ba-tw cim-tw" tabindex="0" role="region" aria-label="항목 후보"><table class="ba-t noenh cim-t"><thead><tr><th scope="col"><input type="checkbox" id="cim-all"${L.length&&L.every(x=>x.on)?' checked':''} aria-label="모두 넣기"></th><th scope="col">항목 이름</th><th scope="col">종류</th><th scope="col">안내 글</th><th scope="col">글자 수</th><th scope="col">필수</th></tr></thead><tbody>${rows||'<tr><td colspan="6" class="muted">읽어 낸 항목이 없습니다. 표로 된 양식인지 확인해 주시기 바랍니다.</td></tr>'}</tbody></table></div>
     <div class="cim-opt"><div class="ct-rad" role="radiogroup" aria-label="넣는 방식"><label class="ct-o"><input type="radio" name="cim-mode" data-cimm="add"${I.mode!=='rep'?' checked':''}><span>지금 항목 뒤에 붙이기</span></label><label class="ct-o"><input type="radio" name="cim-mode" data-cimm="rep"${I.mode==='rep'?' checked':''}${used?' disabled':''}><span>지금 항목을 모두 바꾸기${used?' (제출이 있어 할 수 없음)':''}</span></label></div>
      <label class="ct-ck"><input type="checkbox" id="cim-keep"${I.keep!==false?' checked':''}><span>원본 파일 함께 저장 (강사 화면에 「양식 원본 보기」)</span></label></div>`;
  return `<div class="bp-big" role="dialog" aria-modal="true" aria-labelledby="cim-h"><div class="bp-bigb cim"><div class="bf-row cim-hd"><h2 id="cim-h">양식 파일로 만들기</h2><button type="button" class="btn sm" data-act="ctimpx">닫기</button></div>
   ${I.err?`<div class="notice bad" role="alert">${esc(I.err)}</div>`:''}${body}
   ${L.length?`<div class="bf-row cim-ft"><span class="small muted">넣은 뒤 설정 화면의 「저장」을 눌러야 반영됩니다</span><button type="button" class="btn" data-act="ctimpx" ${busy?'disabled':''}>취소</button><button type="button" class="btn pri" data-act="ctimpgo" ${busy||!nOn?'disabled':''}>${busy==='save'?sp('원본 저장 중…'):`고른 ${nOn}개 항목 넣기`}</button></div>`:''}</div></div>`; }
function ctImpToForm(x){ const b=ctNewItem(x.type), o={...b,label:x.label||b.label,hint:x.hint||'',req:x.type==='info'?false:!!x.req,sec:x.sec||'',jv:x.type!=='agree'};
  if(x.type==='short'){ o.max=+x.max||40; o.n=+x.n||1; if(x.auto) o.auto=x.auto; if(x.title) o.title=true; }
  if(x.type==='long'){ o.max=+x.max||300; o.rows=+x.rows||4; if(x.title) o.title=true; }
  if(x.type==='table'){ o.cols=(x.cols&&x.cols.length?x.cols:['내용']).slice(0,6); o.n=+x.n||3; o.max=+x.max||60; }
  if(x.type==='choice'||x.type==='multi'){ o.opts=(x.opts&&x.opts.length?x.opts:['보기 1','보기 2']).slice(0,20); }
  if(x.type==='photo'){ o.max=Math.min(10,+x.max||1); o.min=Math.min(o.max,+x.min||0); o.cap=+x.cap||0; o.req=o.min>0; }
  if(x.type==='file'){ o.max=1; o.min=x.req?1:0; }
  if(x.type==='field'){ o.label=x.label||'분야'; }
  return o; }
async function ctImpFile(file){ const U=S.ui, I=U.ctImp; I.busy='read'; I.err=''; render();
  try{ const r=await ctImpRead(file), P=r.parts.map(p=>({title:p.title,n:p.tables.length,items:ctImpItems(p.tables)})), best=P.reduce((b,p,i)=>ctImpScore(p.items)>ctImpScore(P[b].items)?i:b,0), items=P.length?P[best].items:[]; const d=await new Promise((ok,no)=>{ const fr=new FileReader(); fr.onload=()=>ok(String(fr.result)); fr.onerror=()=>no(new Error('파일을 읽지 못했습니다.')); fr.readAsDataURL(file); });
    const F=S.ui.ctDraft.form||[]; items.forEach(x=>{ if(x.type==='field'&&F.some(f=>f.type==='field')) x.on=false; });
    Object.assign(I,{busy:'',name:file.name,parts:P.map(p=>({title:p.title,n:p.n,items:JSON.stringify(p.items),secs:p.items.secs||{}})),secs:items.secs||{},pi:best,nT:P.length?P[best].n:0,items,data:d.replace(/^data:[^;]*;/,`data:${r.ext==='hwpx'?'application/hwp+zip':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};`)}); if(!items.length) I.err='표에서 항목을 찾지 못했습니다. 표로 된 양식인지 확인해 주시기 바랍니다.'; }
  catch(e){ I.busy=''; I.err=e.message||String(e); }
  render(); }
function ctImpAct(a,el){ const U=S.ui, I=U.ctImp, E=U.ctDraft;
  switch(a){
    case 'ctimp': U.ctImp={items:[],mode:'add',keep:true}; setTimeout(()=>{ const b=document.querySelector('.cim-drop'); if(b) b.focus(); },30); return true;
    case 'ctimpx': if(I&&I.items&&I.items.length&&!confirm('읽어 둔 항목 후보를 버리고 닫을까요?')) return false; U.ctImp=null; return true;
    case 'ctimpgo': { if(!I||I.busy) return false; const on=I.items.filter(x=>x.on); if(!on.length) return false;
      const rep=I.mode==='rep'&&!ctUsed(); if(rep&&!confirm(`지금 제출 양식 항목 ${E.form.length}개를 모두 지우고 새 항목 ${on.length}개로 바꿀까요?\n「저장」을 눌러야 반영됩니다.`)) return false;
      const add=on.map(ctImpToForm); if(add.filter(f=>f.type==='cls').length+(rep?0:E.form.filter(f=>f.type==='cls').length)>1) add.splice(add.findIndex(f=>f.type==='cls'),1);
      const done=()=>{ E.form=rep?add:E.form.concat(add); E.secs={...(rep?{}:E.secs||{}),...Object.fromEntries(Object.entries(I.secs||{}).filter(([k])=>add.some(f=>f.sec===k)))}; U.ctFi=rep?0:E.form.length-add.length; U.ctImp=null; render(); toast(`항목 ${add.length}개를 넣었습니다. 확인한 뒤 「저장」을 눌러 주시기 바랍니다`); };
      if(I.keep===false||!I.data){ done(); return false; }
      I.busy='save'; render(); run('adminCtFormFile',ADMIN_KEY,BP_A.c.id,{data:I.data,name:I.name}).then(d=>{ const c=d.c; BP_A.c.formFile=c.formFile; I.busy=''; done(); }).catch(e=>{ I.busy=''; I.err='원본 파일을 저장하지 못했습니다: '+errMsg(e); render(); }); return false; }
    case 'ctffdl': { if(!BP_A.c.formFile) return false; el.disabled=true; run('adminCtFormFileOut',ADMIN_KEY,BP_A.c.id).then(r=>fetch(r.data).then(z=>z.blob()).then(b=>raSave(b,r.name))).catch(e=>toast(errMsg(e))).finally(()=>{ el.disabled=false; }); return false; }
    case 'ctffdel': { if(!BP_A.c.formFile||!confirm(`양식 원본 「${BP_A.c.formFile.name}」을 지울까요?\n강사 화면의 「양식 원본 보기」도 사라지고 되돌릴 수 없습니다.`)) return false;
      U.ctSBusy='ff'; render(); run('adminCtFormFile',ADMIN_KEY,BP_A.c.id,null).then(d=>{ BP_A.c.formFile=d.c.formFile; U.ctSBusy=''; render(); toast('양식 원본을 지웠습니다'); }).catch(e=>{ U.ctSBusy=''; render(); toast(errMsg(e)); }); return false; }
  }
  return null; }
document.addEventListener('change',e=>{ const t=e.target, I=S&&S.ui&&S.ui.ctImp; if(!t||!I) return;
  if(t.id==='cim-file'&&t.files&&t.files[0]){ ctImpFile(t.files[0]); return; }
  if(t.id==='cim-part'){ const i=+t.value, p=I.parts[i]; if(!p) return; if(I.items.some(x=>x._ed)&&!confirm('고친 내용이 지워집니다. 다른 부분을 읽을까요?')){ t.value=I.pi; return; } I.pi=i; I.nT=p.n; I.items=JSON.parse(p.items); I.secs=p.secs||{}; I.err=I.items.length?'':'이 부분에서는 항목을 찾지 못했습니다.'; render(); return; }
  const D=t.dataset||{};
  if(D.cimb!=null){ const [i,k]=D.cimb.split('.'); I.items[+i][k]=t.checked; render(); return; }
  if(D.cim!=null&&t.tagName==='SELECT'){ const [i,k]=D.cim.split('.'); I.items[+i][k]=t.value; render(); return; }
  if(D.cimm!=null){ I.mode=D.cimm; return; }
  if(t.id==='cim-keep'){ I.keep=t.checked; return; }
  if(t.id==='cim-all'){ I.items.forEach(x=>{ x.on=t.checked; }); render(); } });
document.addEventListener('input',e=>{ const t=e.target, I=S&&S.ui&&S.ui.ctImp; if(!t||!I||!t.dataset) return; const D=t.dataset;
  if(D.cim!=null&&t.tagName!=='SELECT'){ const [i,k]=D.cim.split('.'); I.items[+i][k]=t.value; I.items[+i]._ed=1; }
  if(D.cimn!=null){ const [i,k]=D.cimn.split('.'); I.items[+i][k]=+t.value||0; } });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&S&&S.ui&&S.ui.ctImp&&!S.ui.ctImp.busy){ S.ui.ctImp=null; render(); } });
