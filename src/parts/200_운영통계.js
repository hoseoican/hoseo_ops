/* ---------- 운영 통계 (운영기관·연도별) ----------
   자료: 각 기관의 「운영 목록」 엑셀을 올려 학급 단위 기록으로 저장(S.stats.ds). 현재 시스템 학급도 선택해서 포함.
   KPI: S.kpi.targets[연도] = {all:{cls,stu,ses,sch}, orgs:{기관:{...}}}. 보고용 파일: 기본 통합 양식 또는 다른 양식(머리글 이름으로 채움). */
const ST_M=[['cls','학급 수','학급'],['stu','학생 수','명'],['ses','차시 수','차시'],['sch','학교 수','개교']];
const ST_F=[['year','연도'],['period','시기'],['org','운영기관'],['school','학교명'],['region','지역'],['size','지역규모'],['room','교실명'],['prog','프로그램명'],['field','분야'],['grade','학년'],['exp','예상 인원'],['stu','학생 수(확정)'],['per','일별차시'],['days','운영일수'],['ses','총차시'],['start','시작일'],['end','종료일'],['dow','요일'],['ts','시작시간'],['te','종료시간'],['mc','다문화 인원'],['mcv','다문화(교육청 확인)'],['welfare','교육복지우선지원'],['low','소외계층'],['inst','강사명'],['seq','순번']];
const ST_SYN={period:['시기','운영시기','학기','운영기간구분'],welfare:['교육복지','교육복지우선지원','교육복지우선지원대상','교육복지우선지원학교','교육복지대상'],year:['연도','년도','사업연도','회계연도'],org:['운영기관','운영대학','대학','기관','기관명','대학명'],school:['학교명','학교'],region:['지역','지역2','시군','시군구','교육지원청'],size:['지역규모','규모'],room:['교실명','교실명/위치','교실','장소'],prog:['프로그램명','프로그램','과정명','강좌명'],field:['분야','영역'],grade:['학년','대상학년','대상'],exp:['예상인원','신청인원'],stu:['확정인원','학생수','참여인원','참여학생수','인원','수강인원'],per:['일별차시','1일차시'],days:['운영일','운영일수','운영일(수식변경x)','수업일수','운영횟수'],ses:['총차시','총차시(수식변경x)','차시','운영차시','차시수'],start:['시작일','운영시작일','개강일'],end:['종료일','운영종료일','종강일'],dow:['요일','운영요일'],ts:['시작시간'],te:['종료시간'],mc:['다문화인원','다문화'],low:['소외계층','취약계층'],inst:['강사명','강사','주강사'],seq:['순번','번호','연번']};
/* 인원 칸 값: 숫자만. 날짜(2026-03-10 등)·전화번호처럼 보이면 인원으로 안 봄 */
const stPpl=v=>{ if(typeof v==='number') return isFinite(v)&&v>0&&v<1000?Math.round(v):0; const t=String(v??'').trim(); if(!t||/\d{4}\s*[-./년]|\d{2,3}-\d{3,4}-\d{4}/.test(t)) return 0; const n=stN(t); return n>0&&n<1000?Math.round(n):0; };
const stN=v=>{ if(typeof v==='number') return isFinite(v)?v:0; const m=String(v??'').replace(/,/g,'').match(/-?\d+(\.\d+)?/); return m?+m[0]:0; };
const stFmt=n=>Math.round(n||0).toLocaleString('ko-KR');
const stYearOf=(name,starts)=>{ const m=String(name||'').match(/20\d\d/); if(m) return +m[0]; const ys=starts.filter(Boolean).map(s=>+s.slice(0,4)).filter(Boolean); return ys.length?Math.min(...ys):new Date().getFullYear(); };
/* 말풍선: 마우스를 올리거나 키보드로 고르면 화면 안쪽에 맞춰 띄움 */
(function(){ if(typeof document==='undefined') return; document.documentElement.classList.add('jstip'); let tip=null, cur=null;
  const hide=()=>{ if(tip){ tip.remove(); tip=null; } cur=null; };
  const show=el=>{ const t=el.getAttribute('data-tip'); if(!t) return; if(cur===el&&tip) return; hide(); cur=el;
    tip=document.createElement('div'); tip.className='qtip-f'; tip.setAttribute('role','tooltip'); tip.textContent=t; document.documentElement.appendChild(tip);
    const r=el.getBoundingClientRect(), W=document.documentElement.clientWidth, H=document.documentElement.clientHeight, w=tip.offsetWidth, h=tip.offsetHeight, m=8;
    let x=r.left-10; if(x+w>W-m) x=W-m-w; if(x<m) x=m; let y=r.bottom+8; if(y+h>H-m&&r.top-8-h>=m) y=r.top-8-h;
    tip.style.left=x+'px'; tip.style.top=y+'px'; };
  const pick=e=>e.target&&e.target.closest?e.target.closest('.qt[data-tip],.hovtip[data-tip]'):null;
  document.addEventListener('mouseover',e=>{ const el=pick(e); if(el) show(el); else if(cur&&!cur.contains(e.target)) hide(); });
  document.addEventListener('focusin',e=>{ const el=pick(e); if(el) show(el); });
  document.addEventListener('focusout',e=>{ if(cur&&e.target===cur) hide(); });
  window.addEventListener('scroll',hide,true); document.addEventListener('keydown',e=>{ if(e.key==='Escape') hide(); });
})();
function qt(lines,side){ const t=(Array.isArray(lines)?lines:[lines]).map(l=>'· '+l).join('\n'); return `<span class="qt ${side||''}" tabindex="0" role="note" aria-label="${esc(t)}" data-tip="${esc(t).replace(/\n/g,'&#10;')}">?</span>`; }
function stTime(v){ const m=xMin(v); return m==null?'':`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`; }

/* 운영 목록 엑셀 → 학급 기록 */
/* 시트 고르기: 「학교명」 머리글이 있는 시트만 후보. 시트 이름이 대학 이름(호서대·상명대…)과 같은 시트가 있으면 그것만 기본 선택 */
const stOrgSheet=sn=>{ const t=String(sn||'').trim(); return ORGS.some(o=>[o,orgShort(o),o.replace(/학교$/,'')].includes(t)); };
function stSheetCand(src){ return src.map(({name,A})=>{ A=A||[]; let hr=-1; for(let i=0;i<Math.min(15,A.length);i++) if(A[i].some(c=>hKey(c)==="학교명")){ hr=i; break; } if(hr<0) return null; const ci=A[hr].findIndex(c=>hKey(c)==='학교명'); const n=A.slice(hr+1).filter(a=>{ const v=String(a[ci]??'').trim(); return v&&!/예시|합계|소계/.test(v); }).length; return {name,n}; }).filter(Boolean); }
/* 취소선(가로줄) 줄 찾기: 엑셀 서식은 ExcelJS로만 읽힘. 한 줄에서 값이 있는 칸의 절반 이상(2칸 이상)이 취소선이면 취소 */
async function stStrikeMap(buf){ const out={}; if(typeof ExcelJS==='undefined') return out;
  try{ const wb=new ExcelJS.Workbook(); await wb.xlsx.load(buf); wb.worksheets.forEach(ws=>{ const set=new Set(); ws.eachRow((row,rn)=>{ let n=0,k=0; row.eachCell(c=>{ if(c.value===null||c.value===''||c.value===undefined) return; n++; if(c.font&&c.font.strike) k++; }); if(k>=2&&k*2>=n) set.add(rn); }); if(set.size) out[ws.name]=set; }); }catch(e){}
  return out; }
async function stParse(buf,file){ const wb=XLSX.read(buf,{type:'array',cellDates:true}), sk=await stStrikeMap(buf), src=wb.SheetNames.map(sn=>{ const ws=wb.Sheets[sn], r0=ws['!ref']?XLSX.utils.decode_range(ws['!ref']).s.r:0; return {name:sn,r0,strike:sk[sn]||null,A:XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''})}; });
  const cand=stSheetCand(src); if(!cand.length) throw new Error(`${file}: 「학교명」 머리글이 있는 운영현황 시트를 찾지 못했습니다.`);
  const orgS=cand.filter(c=>stOrgSheet(c.name)), pick={}; cand.forEach(c=>pick[c.name]=orgS.length?stOrgSheet(c.name):true);
  return stParsePick(src,file,cand,pick); }
function stParsePick(src,file,cand,pick,keep){ const on=src.filter(x=>pick[x.name]); let p;
  try{ p=on.length?stParseA(on,file):null; }catch(e){ p=null; }
  p=p||{file,rows:[],cancel:0,cx:[],sheets:[],year:stYearOf(file,[]),period:stPerOf(file)};
  p._src=src; p.cand=cand; p.pick=pick; if(keep){ p.year=keep.year; p.period=keep.period; } return p; }
/* 구글 시트: 서버가 시트별 값(날짜는 yyyy-MM-dd, 시각은 HH:mm 글자)으로 보내 줌 */
function stParseA(src,file){
  const rows=[], cx=[], seen={}, all=[], heads=[], headSeen={}; let sheets=[];
  src.forEach(({name:sn,A,r0,strike})=>{ A=(A||[]).map(row=>row.map(c=>c==null?'':c)); let hr=-1;
    for(let i=0;i<Math.min(15,A.length);i++) if(A[i].some(c=>hKey(c)==="학교명")){ hr=i; break; }
    if(hr<0) return; const RH=A[hr].map(h=>String(h??'').replace(/\s+/g,' ').trim()), RK=RH.map(hKey); RK.forEach((k,ci)=>{ if(k&&!headSeen[k]){ headSeen[k]=1; heads.push({k,h:RH[ci]}); } }); const H=A[hr].map(hKey), col=(...ks)=>{ for(const k of ks){ const i=H.indexOf(hKey(k)); if(i>=0) return i; } return -1; };
    const C={seq:col('순번','연번','번호'),memo:col('통화메모','비고'),org:col('운영기관'),sch:col('학교명'),reg:col('지역2','지역'),room:col('교실명/위치','교실명'),prog:col('프로그램명'),field:col('분야'),per:col('일별차시'),days:col('운영일 (수식 변경X)','운영일'),ses:col('총차시 (수식 변경X)','총차시'),grade:col('학년'),exp:col('예상 인원','예상인원'),cnt:col('확정 인원','확정인원'),s:col('시작일'),e:col('종료일'),d:col('요일'),ts:col('시작시간'),te:col('종료시간'),mc:col('다문화 인원','다문화인원'),low:col('소외계층'),size:col('지역규모'),inst:col('강사명'),addr:col('학교주소','학교 주소','주소')};
    /* 방학집중형(실무자용 운영시트·재단 보고용 목록): 「사업구분」 칸이 있음 → 사업=방학집중형, 운영기관=호서대 */
    /* 학생 수: ① 확정 인원 칸 값 ② 없거나 비면 예상 인원 ③ 그다음 인원을 뜻하는 다른 칸(인원수·학생수·참여 인원 등) 순서로 */
    C.ppl=[C.exp,...H.map((h,i)=>/인원|학생수|^학생$|수강생|참여자|인원수/.test(h)&&!/확정|예상|다문화|소외|보조|강사|모니터|담당|학급수|교사|태블릿/.test(h)?i:-1).filter(i=>i>=0)].filter(i=>i>=0);
    const VAC=H.includes('사업구분'); if(VAC){ C.field=col('분야','프로그램분야'); C.ses=col('차시','총운영차시'); C.reg=col('시군구'); C.mok=col('매칭확정'); C.memo=col('메모','비고'); }
    const dayCols=H.map((h,i)=>/^수업일\d+$/.test(h)?i:-1).filter(i=>i>=0), sheetOrgF=orgByName(sn), sheetOrg=stOrgSheet(sn)?sheetOrgF:'';
    A.slice(hr+1).forEach((a,ri)=>{ const g=i=>i>=0?a[i]:'', sch=String(g(C.sch)).trim(), xrow=(r0||0)+hr+2+ri, pn=String(g(C.prog)).split('\n').filter(Boolean).pop()||'', what=`${sch} ${String(g(C.room)).trim()} · ${pn.replace(/->/g,'').trim()}`;
      if(!sch||/예시|합계|소계/.test(sch)||/예시/.test(String(g(C.seq)))) return;
      const nd=dayCols.filter(i=>a[i]!==''&&a[i]!=null).length, per=stN(g(C.per)), days=stN(g(C.days))||nd, ses=stN(g(C.ses))||per*days;
      const rawOrg=String(g(C.org)).trim().replace(/^#(REF!|N\/A|VALUE!|NAME\?|ERROR!|DIV\/0!).*$/i,'');   /* 수식 오류 칸은 빈 칸으로 보고 시트 대학으로 */
      const raw={}; RK.forEach((k,ci)=>{ if(k&&(raw[k]==null||raw[k]==='')) raw[k]=a[ci]; });
      const rec=({_raw:raw,...(VAC?{biz:'vac'}:{}),org:VAC?MY_ORG:(orgByName(rawOrg)||rawOrg||sheetOrgF||''),school:sch,region:String(g(C.reg)).trim(),size:String(g(C.size)).trim(),room:String(g(C.room)).trim(),
        prog:String(g(C.prog)).split('\n').filter(Boolean).pop()?.replace(/->/g,'').trim()||'',field:String(g(C.field)).trim(),grade:String(g(C.grade)).trim(),
        exp:stPpl(g(C.exp)),stu:stPpl(g(C.cnt))||C.ppl.map(i=>stPpl(g(i))).find(v=>v>0)||0,per,days,ses,start:xIso(g(C.s))||'',end:xIso(g(C.e))||'',dow:String(g(C.d)).trim(),ts:stTime(g(C.ts)),te:stTime(g(C.te)),mc:stN(g(C.mc)),low:stN(g(C.low)),inst:String(g(C.inst)).trim(),addr:String(g(C.addr)).replace(/\s+/g,' ').trim()});
      const memo=String(g(C.memo)), mm=memo.match(/운영\s*취소|폐강|수업\s*취소/), at=`${sn} ${xrow}행`;
      /* 연번·순번 칸에 「취소」를 적거나, 어떤 칸에 「취소」「운영 취소」「폐강」만 적어 둔 줄도 취소로 봄 */
      const sq=String(g(C.seq)).trim(), mark=/취소|폐강/.test(sq)?sq:(a.map(v=>String(v??'').trim()).find(v=>/^(운영\s*|수업\s*)?취소(됨)?$|^폐강$/.test(v))||'');
      if(VAC&&C.mok>=0&&/^(false|아니|미확정|x)$/i.test(String(g(C.mok)).trim())){ cx.push({...rec,_x:'「매칭 확정」 칸이 확정 아님(FALSE)',_at:at}); return; }
      if(mark){ cx.push({...rec,_x:`${/취소|폐강/.test(sq)?'연번':'칸'}에 「${mark}」 표시`,_at:at}); return; }
      if(strike&&strike.has(xrow)){ cx.push({...rec,_x:'취소선(가로줄) 표시',_at:at}); return; }
      if(mm){ const i=memo.indexOf(mm[0]); cx.push({...rec,_x:`통화메모에 「${mm[0]}」`+(memo?` “${memo.slice(Math.max(0,i-20),i+40).replace(/\s+/g,' ').trim()}”`:''),_at:at}); return; }
      /* 대학 이름 시트(유원대 등)에 다른 대학(운영기관 열)이 운영하는 수업이 섞여 있으면 「손님」 줄 */
      const guest=!!(sheetOrg&&rec.org&&orgByName(rec.org)&&orgByName(rec.org)!==sheetOrg);
      all.push({rec,sn,xrow,at,guest,dk:[sch,rec.room,rec.prog,rec.start,rec.ts,rec.grade].join('|'),lk:[schKey(sch),nk(rec.prog),rec.start||'',rec.ts||''].join('|'),sk:[schKey(sch),nk(rec.prog)].join('|')}); });
  });
  /* 본래 시트 줄을 먼저 넣고, 손님 줄은 나중에: 같은 학급이 그 대학 시트에 있으면 중복으로 뺌 */
  const cnt={}, own={}, ownS={}, ownP={}, gk=[], of=[];  /* 학교 이름은 「청수초」와 「천안청수초」처럼 앞에 지역이 붙어도 같은 학교로 봄 */
  all.filter(x=>!x.guest).concat(all.filter(x=>x.guest)).forEach(x=>{ const {rec,sn,xrow,at}=x;
    if(x.guest){ const go=orgByName(rec.org), a1=schKey(rec.school), m=[own[x.lk],ownS[x.sk]].find(o=>o&&o.org===go)||(ownP[nk(rec.prog)]||[]).find(o=>o.org===go&&(o.sk.endsWith(a1)||a1.endsWith(o.sk)));
      if(m){ cx.push({...rec,_x:`「${sn}」 시트에 적힌 ${orgShort(go)||rec.org} 수업 — 「${m.sheet}」 시트 ${m.row}행과 중복`,_at:at}); return; }
      /* 그 대학 시트에 없음: 프로그램도 그 대학 것이면 손님 수업으로 인정, 아니면 운영기관 칸을 잘못 적은 것으로 보고 시트 대학으로 셈 */
      const po=(progOf(rec.prog)||{}).org, so=orgByName(sn);
      if(po&&po===go) gk.push(`${orgShort(go)||rec.org} ${rec.school}`);
      else { of.push(`${at} ${rec.school} · ${rec.prog} (운영기관 칸: ${rec.org})`); rec.org=so; x.guest=false; } }
    if(seen[x.dk]&&seen[x.dk].sheet!==sn){ cx.push({...rec,_x:`「${seen[x.dk].sheet}」 시트 ${seen[x.dk].row}행과 같은 학급(중복 시트)`,_at:at}); return; }
    if(!seen[x.dk]) seen[x.dk]={sheet:sn,row:xrow};
    if(!x.guest){ const o={sheet:sn,row:xrow,org:orgByName(rec.org)||rec.org,sk:schKey(rec.school)}; own[x.lk]=own[x.lk]||o; ownS[x.sk]=ownS[x.sk]||o; (ownP[nk(rec.prog)]=ownP[nk(rec.prog)]||[]).push(o); }
    rows.push(rec); cnt[sn]=(cnt[sn]||0)+1; });
  sheets=Object.entries(cnt).map(([k,v])=>`${k} ${v}`);
  if(!rows.length&&!cx.length) throw new Error(`${file}: 「학교명」 머리글이 있는 운영현황 시트를 찾지 못했습니다.`);
  /* 방학집중형: 파일 이름에 연도가 없고 수업이 1·2월이면 그 앞 해 겨울방학으로 봄(2027년 1월 수업 = 2026 겨울방학) */
  const vacF=rows.concat(cx).some(r=>r.biz==='vac'), ms=rows.map(r=>r.start).filter(Boolean), winter=vacF&&ms.length&&ms.every(d=>/^\d{4}-0[12]/.test(d));
  const year0=stYearOf(file,rows.map(r=>r.start)), year=winter&&!/20\d\d/.test(file)?year0-1:year0;
  return {file,rows,heads,gk,of,cancel:cx.length,cx,sheets,year,period:stPerOf(file)||(winter?'겨울방학':'')};
}

/* 현재 시스템 학급(취소 제외) → 같은 형식 */
function stLiveRows(){
  const y=+String(S.season||'').slice(0,4)||new Date().getFullYear();
  return matchRows().filter(r=>r.status!=='cancel').map(r=>{ const p=prog(r.prog)||{}, sc=r.sc||{}, cd=classDays(r), per=+r.perDay||0, st=sc.count!==''&&sc.count!=null?Number(sc.count):+r.expected||0;
    return {year:y,org:orgOfRow(r),school:r.school,region:r.region||'',size:regionSize(S.addr[r.school]),room:sc.room||r.room||'',prog:p.name||'',field:p.field||'',grade:rowGrade(r)||'',exp:+r.expected||0,stu:st,per,days:cd.length,ses:per*cd.length,start:r.start||'',end:r.end||'',dow:daysTxt(r.days),ts:r.ts==null?'':hm(r.ts),te:r.te==null?'':hm(r.te),mc:+sc.multi||0,low:+sc.low||0,out:isOut(r),inst:r.status==='final'?instName(r.inst):''}; });
}
const stIsMc=d=>String(d.id).startsWith('mc_');
/* 운영 시기: 연도마다 5개 */
const ST_PER=['1학기','여름방학','2학기','겨울방학','학교밖'];
function stPerOf(name){ const n=String(name||'').replace(/\s/g,''); if(/학교밖/.test(n)) return '학교밖'; if(/동계|겨울/.test(n)) return '겨울방학'; if(/하계|여름/.test(n)) return '여름방학'; if(/2학기|-2\)|_2\)/.test(n)) return '2학기'; if(/1학기|-1\)|_1\)/.test(n)) return '1학기'; return ''; }
const stDsPer=d=>d.period||((d.rows||[]).find(r=>r.period)||{}).period||stPerOf(d.name)||'';
const schKey=v=>String(v||'').replace(/\s/g,'').replace(/(초|중|고)등?학교$/,'$1');
/* 지역규모: 도서벽지 / 읍지역 / 면지역 / 중소도시(동 이상)
   우선순위 ① 운영자가 직접 고른 값(S.kpi.sizeFix) ② 파일에 「도서벽지」로 적힌 값 ③ 학교 주소의 읍·면 ④ 파일 기재값 */
const ST_SIZES=['도서벽지','읍지역','면지역','중소도시'];
function stSizeCat(v){ v=String(v||'').replace(/\s/g,''); if(!v) return ''; if(/도서|벽지|섬/.test(v)) return '도서벽지'; if(/읍/.test(v)) return '읍지역'; if(/면/.test(v)) return '면지역'; if(/중소|도시|동|시$|대도시/.test(v)) return '중소도시'; return ''; }
let ST_ADDR_IX=null;
function stAddrOf(r){
  const fx=((S.kpi||{}).addrFix||{})[schKey(r.school)]; if(fx) return {a:fx,src:'직접 입력'};
  if(r.addr) return {a:r.addr,src:'파일'};
  if(!ST_ADDR_IX||ST_ADDR_IX.n!==Object.keys(S.addr||{}).length){ const ix={}; Object.entries(S.addr||{}).forEach(([k,v])=>{ ix[schKey(k)]=v; }); ST_ADDR_IX={ix,n:Object.keys(S.addr||{}).length}; }
  const k=schKey(r.school), a=ST_ADDR_IX.ix[k]; if(a) return {a,src:'시스템'};
  const g=((S.stats||{}).addrs||{})[k]; if(g) return {a:g,src:'주소 찾기'};
  return {a:'',src:''};
}
function stSizeOf(r){
  const fix=((S.kpi||{}).sizeFix||{})[schKey(r.school)], file=stSizeCat(r.sizeRaw!=null?r.sizeRaw:r.size), ad=stAddrOf(r), byAddr=ad.a?regionSize(ad.a):'';
  if(fix) return {cat:fix,how:'직접 지정',file,byAddr,addr:ad.a,asrc:ad.src};
  if(file==='도서벽지') return {cat:file,how:'파일 기재',file,byAddr,addr:ad.a,asrc:ad.src};
  if(byAddr) return {cat:byAddr,how:'주소로 판정',file,byAddr,addr:ad.a,asrc:ad.src};
  if(file) return {cat:file,how:'파일 기재',file,byAddr,addr:ad.a,asrc:ad.src};
  return {cat:'',how:'판정 불가',file,byAddr,addr:ad.a,asrc:ad.src};
}
const ST_BIZ = {anchor:'앵커늘봄',vac:'초등방과후(방학집중형)',rural:'초등방과후(소외지역형)'};
function stAll(){ const L=stAllRaw(), b=S.ui.stBiz||''; return b?L.filter(r=>(r.biz||'anchor')===b):L; }
/* 한 번 그릴 때 여러 곳(10번 탭 대학·항목·분기마다)에서 부르므로, 같은 화면 그리기 안에서는 한 번만 계산 */
let ST_MEMO=null;
function stAllRaw(){ const mk=[RENDER_EPOCH,S.stats,S.kpi,S.ui.role,S.rows&&S.rows.length,S.season,S.biz];
  if(ST_MEMO&&ST_MEMO.k.length===mk.length&&ST_MEMO.k.every((v,i)=>v===mk[i])){ stAllRaw.skip=ST_MEMO.skip; return ST_MEMO.v; }
  const v=stAllRaw0(); ST_MEMO={k:mk,v,skip:stAllRaw.skip}; return v; }
function stAllRaw0(){
  const out=[], VW=S.ui.role==='stats', live=(S.kpi||{}).live;
  /* 중복 막기: 같은 연도·시기·운영기관은 한 곳에서만 셈. 우선순위 ① 운영현황 시트 반영(gs_) ② 올린 자료 ③ 현재 시스템 학급(live) */
  const K=(y,p,o)=>y+'|'+p+'|'+o, DS=((S.stats||{}).ds||[]).filter(d=>!stIsMc(d)&&!(d.id==='live'&&!(VW&&live)));
  const rank=d=>String(d.id).startsWith('gs_')?0:d.id==='live'?2:1, cov={}, skip={};
  DS.slice().sort((a,b)=>rank(a)-rank(b)).forEach(d=>{ const per=stDsPer(d)||'(시기 미지정)', mine={};
    d.rows.forEach(r=>{ if(r._x) return; const k=K(d.year,per,r.org); if(cov[k]!=null&&cov[k]!==rank(d)){ skip[k]=(skip[k]||0)+1; return; } mine[k]=1; out.push({...r,year:d.year,period:per,_ds:d.id}); });
    Object.keys(mine).forEach(k=>{ if(cov[k]==null) cov[k]=rank(d); }); });
  if(live&&!VW){ const y=+String(S.season||'').slice(0,4)||new Date().getFullYear(), per=stPerOf(season().name)||'(시기 미지정)';
    stLiveRows().forEach(r=>{ const k=K(r.year||y,per,r.org); if(cov[k]!=null){ skip[k]=(skip[k]||0)+1; return; } out.push({...r,period:per,_ds:'live'}); }); }
  stAllRaw.skip=skip;
  const WF={}; Object.entries((S.kpi||{}).welfare||{}).forEach(([y,L])=>WF[y]=new Set((L||[]).map(schKey)));
  /* 분야·프로그램 이름은 띄어쓰기만 다르면 같은 것으로 묶음(「기후 환경」=「기후환경」). 표시는 프로그램 설정의 이름 → 가장 많이 쓴 표기 */
  ['field','prog'].forEach(f=>{ const cnt={}, known={}; (S.programs||[]).forEach(p=>{ const v=f==='field'?p.field:p.name; if(v) known[String(v).replace(/\s/g,'')]=v; });
    out.forEach(r=>{ const v=String(r[f]||'').trim(); if(!v) return; const k=v.replace(/\s/g,''); const o=cnt[k]=cnt[k]||{}; o[v]=(o[v]||0)+1; });
    const lab={}; Object.entries(cnt).forEach(([k,o])=>{ lab[k]=known[k]||Object.entries(o).sort((a,b)=>b[1]-a[1]||a[0].length-b[0].length)[0][0]; });
    out.forEach(r=>{ const v=String(r[f]||'').trim(); if(v) r[f]=lab[v.replace(/\s/g,'')]||v; }); });
  /* 같은 학교는 한 줄에만 주소·지역규모가 적혀 있어도 그 학교의 모든 학급에 함께 씀 */
  const SA={}, SF={}; out.forEach(r=>{ if(r.sizeRaw==null) r.sizeRaw=r.size||''; const k=schKey(r.school); if(r.addr&&!SA[k]) SA[k]=r.addr; const c=stSizeCat(r.sizeRaw); if(c){ const o=SF[k]=SF[k]||{}; o[c]=(o[c]||0)+1; } });
  out.forEach(r=>{ const k=schKey(r.school); if(!r.addr&&SA[k]) r.addr=SA[k]; if(!stSizeCat(r.sizeRaw)&&SF[k]) r.sizeRaw=Object.entries(SF[k]).sort((a,b)=>b[1]-a[1])[0][0]; });
  out.forEach(r=>{ r.size=stSizeOf(r).cat||'(판정 불가)'; r.welfare=!!(WF[r.year]&&WF[r.year].has(schKey(r.school))); r.wf=r.welfare?'교육복지 대상':'비대상'; });
  out.forEach(r=>{ r.bizName=ST_BIZ[r.biz||'anchor']||r.biz; });
  stMcApply(out);
  return out;
}
/* 다문화 확인 자료(교육청): 학교(+프로그램·학년·교실·기관이 있으면 더 좁혀) 학급을 찾아 인원을 나눠 넣음 → r.mcv */
function stMcMatch(cls,m){
  let C=cls.filter(r=>schKey(r.school)===schKey(m.school)); if(!C.length) return C;
  const narrow=f=>{ const C2=C.filter(f); if(C2.length) C=C2; };
  if(m.org){ const o=orgByName(m.org)||m.org; narrow(r=>r.org===o); }
  if(m.prog){ const pk=nk(m.prog); narrow(r=>{ const q=nk(r.prog); return q&&(q.includes(pk)||pk.includes(q)); }); }
  if(m.grade){ const g=String(m.grade).replace(/[^0-9~\-]/g,''); if(g) narrow(r=>String(r.grade).includes(g[0])); }
  if(m.room){ const rk=nk(m.room); narrow(r=>nk(r.room).includes(rk)||rk.includes(nk(r.room))); }
  return C;
}
function stMcApply(out,extra){
  const X=extra?(Array.isArray(extra)?extra:[extra]):[], repY=new Set(X.filter(x=>x.replace).map(x=>x.year));
  const byY={}; ((S.stats||{}).ds||[]).filter(stIsMc).forEach(d=>{ if(repY.has(d.year)) return; (byY[d.year]=byY[d.year]||[]).push(...d.rows); });
  X.forEach(x=>(byY[x.year]=byY[x.year]||[]).push(...x.rows));
  const rep={};
  Object.entries(byY).forEach(([y,L])=>{ y=+y; const cls=out.filter(r=>r.year===y&&!stOutRow(r)), R=rep[y]={n:0,applied:0,unmatched:[],bySch:{}};
    cls.forEach(r=>{ r.mcv=0; const k=schKey(r.school), b=R.bySch[k]=R.bySch[k]||{school:r.school,edu:0,list:0,cls:0}; b.list+=(+r.mc||0); b.cls++; });
    L.forEach(m=>{ const n=+m.n||0; R.n+=n; const C=stMcMatch(cls,m); if(!C.length){ R.unmatched.push(m); return; }
      const W=C.reduce((a,r)=>a+(+r.stu||1),0), sh=C.map(r=>n*(+r.stu||1)/W), fl=sh.map(Math.floor); let left=n-fl.reduce((a,b)=>a+b,0);
      sh.map((v,i)=>[v-fl[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{ if(left>0){ fl[i]++; left--; } });
      C.forEach((r,i)=>r.mcv+=fl[i]); R.applied+=n; const b=R.bySch[schKey(m.school)]; if(b) b.edu+=n; });
  });
  S.ui._mcRep=rep; return rep;
}
const stHasMc=y=>Array.isArray(y)?y.length>0&&y.every(v=>!!((S.ui._mcRep||{})[v])):!!((S.ui._mcRep||{})[y]);
/* 다문화 학생 수 = 교육청 확인 자료(학교 학급에 나눠 넣은 값) + 학교밖 학급 중 다문화로 표기된 학급. 학교 운영현황 기재값은 쓰지 않음 */
const stOutRow=r=>!!r.out||r.period==='학교밖';
const stMcOut=r=>stOutRow(r)&&/다문화/.test(r.school||'')?(+r.stu||0):0;  /* 학교밖: 기관명에 다문화가 들어간 학급의 학생 수 */
const stMcN1=(L,y)=>{ const h=stHasMc(y); return L.reduce((a,r)=>a+(stOutRow(r)?stMcOut(r):h?(+r.mcv||0):0),0); };
const stMcN=(L,y)=>Array.isArray(y)?y.reduce((a,v)=>a+stMcN1(L.filter(r=>r.year===v),v),0):stMcN1(L,y);
const stMcBase=()=>+((S.kpi||{}).mcBase)||3691;
const stMcBaseL=()=>((S.kpi||{}).mcBaseL)||'2024년 기준';
const stPct=(n,b)=>b>0?Math.round(n/b*1000)/10:0;
/* 교육청 다문화 확인 엑셀 읽기: 학교 열 + 다문화(인원) 열. 인원 열이 없으면 한 줄 = 학생 1명(명단 형식) */
function stMcParse(buf,file){
  const wb=XLSX.read(buf,{type:'array',cellDates:true}), rows=[]; let fmt='', used='';
  for(const sn of wb.SheetNames){ const A=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true,defval:''}); let hr=-1;
    for(let i=0;i<Math.min(12,A.length);i++) if(A[i].some(c=>/^학교(명)?$/.test(hKey(c)))){ hr=i; break; }
    if(hr<0) continue; const H=A[hr].map(hKey), find=re=>H.findIndex(h=>re.test(h));
    const C={sch:find(/^학교(명)?$/),n:find(/다문화.*(학생|인원|수)|^다문화$|^(참여)?인원(수)?$|^학생수$/),prog:find(/프로그램|강좌|과정/),grade:find(/^학년$|대상학년/),room:find(/교실|학급명|반$/),org:find(/운영기관|운영대학|^기관(명)?$/),flag:find(/다문화(여부|구분)?$/)};
    if(C.n>=0&&C.flag===C.n) C.flag=-1;
    A.slice(hr+1).forEach(a=>{ const g=i=>i>=0?String(a[i]??'').trim():'', sch=g(C.sch); if(!sch||/합계|소계|예시/.test(sch)) return;
      let n; if(C.n>=0){ n=stN(a[C.n]); if(!n) return; fmt='count'; } else { if(C.flag>=0&&!/^(y|yes|o|○|예|해당|다문화|1)$/i.test(g(C.flag))) return; n=1; fmt='list'; }
      rows.push({school:sch,prog:g(C.prog),grade:g(C.grade),room:g(C.room),org:g(C.org),n}); });
    if(rows.length){ used=sn; break; }
  }
  if(!rows.length) throw new Error(`${file}: 「학교명」 머리글과 다문화 인원(또는 학생 명단)을 찾지 못했습니다.`);
  const m=String(file).match(/20\d\d/);
  return {file,sheet:used,fmt,rows,year:m?+m[0]:(+S.ui.stYear||new Date().getFullYear())};
}
const stSum=L=>({cls:L.length,stu:L.reduce((a,r)=>a+(+r.stu||0),0),ses:L.reduce((a,r)=>a+(+r.ses||0),0),sch:new Set(L.map(r=>r.school)).size});
const stTarget1=(y,org)=>{ const t=(((S.kpi||{}).targets||{})[y])||{}; return org?((t.orgs||{})[org]||{}):(t.all||{}); };
/* 여러 연도(총괄): 학급·학생·차시·학교 목표는 연도별 목표의 합, 참여율 목표는 한 연도일 때만 */
const stTarget=(y,org)=>{ if(!Array.isArray(y)) return stTarget1(y,org); if(y.length===1) return stTarget1(y[0],org); const o={}; y.forEach(v=>{ const t=stTarget1(v,org); ['cls','stu','ses','sch'].forEach(k=>{ if(+t[k]) o[k]=(o[k]||0)+(+t[k]); }); }); return o; };
const stYL=y=>!Array.isArray(y)?`${y}년`:y.length===1?`${y[0]}년`:`${y.join('·')}년 총괄`;
const stYF=y=>!Array.isArray(y)?String(y):y.length===1?String(y[0]):`${y[0]}-${y[y.length-1]} 총괄`;
function stYearList(all){ return [...new Set([...all.map(r=>r.year),...Object.keys((S.kpi||{}).targets||{}).map(Number)])].filter(Boolean).sort((a,b)=>b-a); }
function stYearsSel(years){ const u=S.ui;
  if(u.stYm==='multi'){ let ys=(u.stYs||years).filter(y=>years.includes(y)); if(!ys.length) ys=years.slice(); return ys.slice().sort((a,b)=>a-b); }
  if(!years.includes(+u.stYear)) u.stYear=years[0]||new Date().getFullYear(); return [+u.stYear]; }
const stRate=(v,t)=>t>0?Math.round(v/t*1000)/10:null;
const stRateCls=p=>p==null?'':p>=100?'ok':p>=70?'mid':'low';

const ST_CSS=".st-head h2{font-size:20px}.st-filter{gap:6px;flex-wrap:wrap;align-items:center}.skcards{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}.skc-mc{border-color:color-mix(in srgb,var(--accent) 35%,var(--line))}.skc-l .chip.sm{font-size:12px;padding:1px 6px}.st-mcs{border-top:1px dashed var(--line);padding-top:12px;margin-top:4px}.st-mcb{gap:8px;align-items:center}.skc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:6px}.skc-l{font-size:13px;color:var(--muted);font-weight:600}.skc-v{font-size:30px;font-weight:800;letter-spacing:-.02em;line-height:1.1}.skc-v span{font-size:14px;font-weight:600;color:var(--muted);margin-left:3px}.skc-bar{height:7px;border-radius:99px;background:var(--sunk);overflow:hidden}.skc-bar i{display:block;height:100%;border-radius:99px;background:var(--accent)}.skc-bar.ok i{background:#2e8b57}.skc-bar.low i{background:#d08a1a}.skc-t{font-size:12.5px}.skc-t b.ok,.tsm.ok{color:#2e8b57}.skc-t b.mid,.tsm.mid{color:var(--accent)}.skc-t b.low,.tsm.low{color:#c07a10}.skc-d{font-size:12px;color:var(--muted)}.skc-d.up{color:#2e8b57}.skc-d.dn{color:#c0392b}.st-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.st-sec h3{margin:0;font-size:15px}table.st-t td.num,table.st-t th.num{text-align:right;white-space:nowrap}table.st-t tr.on td{background:color-mix(in srgb,var(--accent) 6%,var(--surface))}table.st-t tfoot td{border-top:2px solid var(--line);font-weight:700}.tsm{font-size:12px;font-weight:600}.sbar{height:4px;background:var(--sunk);border-radius:99px;margin-top:4px;max-width:160px}.sbar i{display:block;height:100%;background:color-mix(in srgb,var(--accent) 70%,transparent);border-radius:99px}.st-pn{border-color:var(--accent)}.st-kt input{width:100%;min-width:70px;text-align:right}.st-empty{text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center;padding:28px}@media (max-width:1100px){.skcards{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (max-width:820px){.skcards{grid-template-columns:repeat(2,minmax(0,1fr))}.st-grid{grid-template-columns:1fr}}.qt.r::after{left:auto;right:-12px}.qt.r::before{left:auto;right:2px}td.st-cx{background:var(--sunk);font-size:12.5px;line-height:1.7}.st-seg{display:inline-flex;border:1px solid var(--line);border-radius:99px;overflow:hidden}.st-seg button{border:0;background:var(--surface);padding:4px 12px;font-size:13px;cursor:pointer;color:var(--muted)}.st-seg button.on{background:var(--accent);color:#fff;font-weight:700}table.st-t tr.st-yh td{background:color-mix(in srgb,var(--accent) 7%,var(--surface));border-top:2px solid var(--line)}.st-multi{margin:-4px 0 0}.xfmt{display:flex;gap:8px;flex-wrap:wrap}.xfmt button{flex:1;min-width:220px;text-align:left;border:1.5px solid var(--line);background:var(--surface);border-radius:12px;padding:10px 14px;cursor:pointer;display:flex;flex-direction:column;gap:2px}.xfmt button b{font-size:15px}.xfmt button span{font-size:12px;color:var(--muted)}.xfmt button.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 6%,var(--surface))}.xfmt button.on b{color:var(--accent)}.edu .yn label{cursor:pointer}.st-shs{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.st-sh{border:1px solid var(--line);background:var(--surface);border-radius:99px;padding:1px 8px;font-size:12px;cursor:pointer;color:var(--muted)}.st-sh.on{border-color:var(--accent);color:var(--fg);background:color-mix(in srgb,var(--accent) 7%,var(--surface))}.st-sh span{color:var(--muted);font-size:12px}table.st-slots td.st-slot{text-align:center;vertical-align:top;min-width:96px}table.st-slots td.st-slot.on{background:color-mix(in srgb,#2e8b57 7%,var(--surface))}table.st-slots td.st-slot b{font-size:16px;margin-right:2px}select.st-need{border-color:#d08a1a}.st-gs{display:inline-flex;gap:6px;align-items:center}.st-gs input{width:260px;max-width:52vw}.st-wftag{font-size:12px;padding:1px 6px;background:color-mix(in srgb,#2e8b57 14%,var(--surface));color:#2e6b47;border-color:transparent}table.st-t tr.st-bad td{background:color-mix(in srgb,#d08a1a 8%,var(--surface))}.qt{display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;border-radius:50%;border:1.5px solid var(--muted);color:var(--muted);font-size:11px;font-weight:800;cursor:help;position:relative;flex:none;vertical-align:middle;line-height:1}.qt:hover,.qt:focus{border-color:var(--accent);color:var(--accent);outline:none}.qt::after{content:attr(data-tip);position:absolute;top:calc(100% + 9px);left:-12px;transform:none;white-space:pre-line;width:max-content;max-width:280px;background:#262626;color:#fff;padding:9px 12px;border-radius:9px;font-size:12.5px;font-weight:400;line-height:1.6;text-align:left;z-index:60;box-shadow:0 6px 20px rgba(0,0,0,.18);opacity:0;visibility:hidden;transition:opacity .12s;pointer-events:none}.qt::before{content:'';position:absolute;top:calc(100% + 3px);left:2px;transform:none;border:6px solid transparent;border-bottom-color:#262626;z-index:61;opacity:0;visibility:hidden;transition:opacity .12s}.qt:hover::after,.qt:focus::after,.qt:hover::before,.qt:focus::before{opacity:1;visibility:visible}";
/* Styles.html을 바꾸지 않았어도 통계 화면 모양이 깨지지 않게 화면에서 직접 넣음 */
function stCss(){ if(document.getElementById('st-css')) return; const el=document.createElement('style'); el.id='st-css'; el.textContent=ST_CSS; document.head.appendChild(el); }
/* 앵커늘봄 밖 사업(방학집중형·소외지역형 등): 이 사업의 시스템 학급(모든 시기, 취소 제외)으로 운영 통계 */
function bizStRows(){ return S.rows.filter(r=>rowBiz(r)===curBiz()&&r.status!=='cancel').map(r=>{ const p=prog(r.prog)||{}, sc=r.sc||{}, cd=classDays(r), per=+r.perDay||0, sk=rowSeason(r), sn=((S.seasons||[]).find(x=>x.k===sk)||{}).name||sk;
  const T=[r.status==='final'&&!r.schPend?r.inst:'', r.status==='final'&&!r.asstPend?r.asst:''].filter(Boolean);
  return {sk, season:sn, year:+String(sk).slice(0,4)||'', school:r.school, size:regionSize(S.addr[r.school])||'판정 불가', prog:p.name||'(프로그램 미지정)', field:p.field||'(분야 미지정)', grade:rowGrade(r)||'',
    stu:stuNow(r), ses:per*cd.length, inst:r.status==='final'&&!r.schPend?r.inst:'', asst:r.status==='final'&&!r.asstPend?r.asst:'', T, final:r.status==='final', room:sc.room||r.room||'', start:r.start||'', end:r.end||'', dow:daysTxt(r.days), time:r.ts==null?'':`${hm(r.ts)}~${hm(r.te)}`}; }); }
const bizSum = L => ({ cls:L.length, fin:L.filter(r=>r.final).length, stu:L.reduce((a,r)=>a+r.stu,0), ses:L.reduce((a,r)=>a+r.ses,0), sch:new Set(L.map(r=>r.school)).size, inst:new Set(L.flatMap(r=>r.T)).size });
function viewBizStats(){ const u=S.ui, all=bizStRows(), seas=[...new Set(all.map(r=>r.sk))].sort().reverse(), SS=(u.bstSea||[]).filter(k=>seas.includes(k)), L=SS.length?all.filter(r=>SS.includes(r.sk)):all, T=bizSum(L);
  const card=(lab,v,unit,sub)=>`<div class="skc"><div class="skc-l">${lab}</div><div class="skc-v">${stFmt(v)}<span>${unit}</span></div>${sub?`<div class="skc-t">${sub}</div>`:''}</div>`;
  const brk=(key,lab,lim)=>{ const m={}; L.forEach(r=>{ const k=r[key]||'(빈 칸)'; (m[k]=m[k]||[]).push(r); }); const R=Object.entries(m).map(([k,v])=>[k,bizSum(v)]).sort((a,b)=>b[1].cls-a[1].cls||String(a[0]).localeCompare(String(b[0]),'ko')), mx=Math.max(1,...R.map(x=>x[1].cls)), open=u.bstAll===key, V=lim&&!open?R.slice(0,lim):R;
    return `<div class="panel stack st-sec"><h3>${lab}별 <span class="small muted" style="font-weight:400">${R.length}</span></h3><div class="tw"><table class="st-t"><thead><tr><th>${lab}</th><th class="num">학급</th><th class="num">학생</th><th class="num">차시</th>${key==='school'?'':'<th class="num">학교</th>'}<th class="num">강사</th></tr></thead><tbody>
     ${V.map(([k,z])=>`<tr><td>${esc(k)}<div class="sbar"><i style="width:${z.cls/mx*100}%"></i></div></td><td class="num">${stFmt(z.cls)}</td><td class="num">${stFmt(z.stu)}</td><td class="num">${stFmt(z.ses)}</td>${key==='school'?'':`<td class="num">${stFmt(z.sch)}</td>`}<td class="num">${stFmt(z.inst)}</td></tr>`).join('')}</tbody></table></div>${lim&&R.length>lim?`<button class="lnk small" data-act="bstall" data-v="${key}">${open?'접기':`${R.length-lim}개 더 보기`}</button>`:''}</div>`; };
  const instR=(()=>{ const m={}; L.forEach(r=>{ [[r.inst,'주강사'],[r.asst,'보조강사']].forEach(([t,role])=>{ if(!t) return; const o=m[t]=m[t]||{t,main:0,asst:0,ses:0,sch:new Set()}; role==='주강사'?o.main++:o.asst++; o.ses+=r.ses; o.sch.add(r.school); }); }); return Object.values(m).sort((a,b)=>b.ses-a.ses); })();
  return `<div class="stack st-page">
   <div class="row between st-head"><div class="row" style="gap:8px;align-items:center"><h2 style="margin:0">운영 통계</h2><span class="chip">${esc(bizName())}</span>${qt(['이 사업에 등록된 학급(취소 제외)을 시기별로 모아 셉니다','학생 = 학교가 입력한 참여 인원(없으면 예상 인원)','차시 = 하루 차시 × 수업일 수','강사 = 배치 확정된 주강사·보조강사'])}</div>
    <div class="row" style="gap:6px">${(S.bizKpi||[]).length||S.ui.bkpiDraft?'':'<button class="btn sm pri" data-act="bkpiedit">KPI 설정</button>'}<button class="btn sm" data-act="bstxls" ${L.length?'':'disabled'}>통계 엑셀 다운로드</button></div></div>
   ${!all.length&&S.ui.bkpiDraft?bkpiEditor():''}${!all.length?`<div class="panel st-empty"><b>아직 이 사업에 등록된 학급이 없습니다.</b><div class="small muted">2번 운영현황에 학급을 올리면 여기서 통계를 볼 수 있습니다.</div></div>`:`
   <div class="row st-filter"><span class="small muted">시기</span><button class="fchip ${!SS.length?'on':''}" data-act="bstsea" data-v="">전체</button>${seas.map(k=>`<button class="fchip ${SS.includes(k)?'on':''}" data-act="bstsea" data-v="${esc(k)}">${esc(((S.seasons||[]).find(x=>x.k===k)||{}).name||k)}</button>`).join('')}</div>
   ${S.ui.bkpiDraft?bkpiEditor():''}
   ${(S.bizKpi||[]).length?`<div class="row between" style="align-items:center"><h3 style="margin:0">KPI 달성 <span class="small muted" style="font-weight:400">${SS.length?'고른 시기 기준':'전체 시기 기준'}</span></h3>${S.ui.bkpiDraft?'':'<button class="btn sm" data-act="bkpiedit">KPI 설정</button>'}</div>${bkpiCards(L)}<h3 style="margin:4px 0 0">운영 현황</h3>`:''}
   <div class="skcards">${card('학교',T.sch,'개교')}${card('학급',T.cls,'학급',`배치 확정 ${stFmt(T.fin)}학급`)}${card('학생',T.stu,'명')}${card('차시',T.ses,'차시')}${card('강사',T.inst,'명','배치 확정 기준')}</div>
   <div class="st-grid">
    ${seas.length>1&&!SS.length?brk('season','시기'):''}
    ${brk('school','학교',12)}
    ${brk('prog','프로그램',12)}
    ${brk('field','분야')}
    ${brk('size','지역규모')}
    <div class="panel stack st-sec"><h3>강사별 <span class="small muted" style="font-weight:400">${instR.length}명</span></h3><div class="tw"><table class="st-t"><thead><tr><th>강사</th><th class="num">주강사</th><th class="num">보조</th><th class="num">차시</th><th class="num">학교</th></tr></thead><tbody>
     ${(u.bstAll==='inst'?instR:instR.slice(0,12)).map(o=>`<tr><td>${esc(instName(o.t))}</td><td class="num">${o.main}</td><td class="num">${o.asst}</td><td class="num">${stFmt(o.ses)}</td><td class="num">${o.sch.size}</td></tr>`).join('')||'<tr><td colspan="5" class="muted small">배치 확정된 강사가 없습니다</td></tr>'}</tbody></table></div>${instR.length>12?`<button class="lnk small" data-act="bstall" data-v="inst">${u.bstAll==='inst'?'접기':`${instR.length-12}명 더 보기`}</button>`:''}</div>
   </div>`}</div>`; }
/* 사업별 KPI: 담당자가 항목을 정함. 자동 = 이 화면 통계(고른 시기 기준)로 셈, 직접 = 실적을 손으로 넣음. S.bizKpi(사업별 설정) */
const BKPI_AUTO=[['sch','학교 수','개교'],['cls','학급 수','학급'],['fin','배치 확정 학급','학급'],['stu','참여 학생 수','명'],['ses','총 차시','차시'],['inst','참여 강사 수','명'],['prog','운영 프로그램 수','개']];
function bkpiVal(k, L){ if(k==='prog') return new Set(L.map(r=>r.prog)).size; return bizSum(L)[k]||0; }
function bkpiCards(L){ const K=S.bizKpi||[]; if(!K.length) return ''; const F=v=>Number.isInteger(+v)?stFmt(+v):(Math.round(+v*100)/100).toLocaleString('ko-KR');
  return `<div class="skcards">${K.map(x=>{ const auto=x.m&&x.m!=='manual', v=auto?bkpiVal(x.m,L):(+x.v||0), t=+x.t||0, p=t?Math.round(v/t*1000)/10:null;
    return `<div class="skc"><div class="skc-l">${esc(x.n||'(이름 없음)')} ${auto?'<span class="chip sm">자동</span>':'<span class="chip sm warn">직접 입력</span>'}</div><div class="skc-v">${F(v)}<span>${esc(x.u||'')}</span></div>
     ${t?`<div class="skc-bar ${stRateCls(p)}"><i style="width:${Math.min(100,p)}%"></i></div><div class="skc-t"><b class="${stRateCls(p)}">${p}%</b> · 목표 ${F(t)}${esc(x.u||'')} · ${v>=t?'달성':`남은 ${F(Math.round((t-v)*100)/100)}${esc(x.u||'')}`}</div>`:'<div class="skc-t muted">목표 미설정</div>'}
     ${x.note?`<div class="skc-t muted">${esc(x.note)}</div>`:''}</div>`; }).join('')}</div>`; }
function bkpiEditor(){ const D=S.ui.bkpiDraft||[], opt=(v,cur)=>`<option value="${v[0]}" ${cur===v[0]?'selected':''}>${esc(v[1])}</option>`;
  return `<div class="panel stack"><div class="row between" style="flex-wrap:wrap;gap:8px"><h3>${esc(bizName())} KPI 설정</h3><div class="row" style="gap:6px"><button class="btn sm" data-act="bkpicancel">취소</button><button class="btn sm pri" data-act="bkpisave">저장</button></div></div>
   <div class="small muted">사업마다 달성 기준에 맞게 항목을 정하세요. 「자동」은 이 화면 통계(위에서 고른 시기)로 실적을 세고, 「직접 입력」은 실적을 손으로 넣습니다.</div>
   <div class="tw"><table class="noenh"><thead><tr><th>항목 이름</th><th>실적 계산</th><th>단위</th><th class="num">목표</th><th class="num">실적 (직접 입력)</th><th>비고</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>
   ${D.map((x,i)=>`<tr><td><input data-bk="${i}" data-f="n" value="${esc(x.n||'')}" placeholder="예: 참여 학생 수" style="width:100%;min-width:160px"></td>
     <td><select data-bk="${i}" data-f="m">${[['manual','직접 입력']].concat(BKPI_AUTO.map(a=>[a[0],'자동 · '+a[1]])).map(v=>opt(v,x.m||'manual')).join('')}</select></td>
     <td><input data-bk="${i}" data-f="u" value="${esc(x.u||'')}" placeholder="명" style="width:70px"></td>
     <td class="num"><input data-bk="${i}" data-f="t" type="number" min="0" step="any" value="${esc(x.t??'')}" style="width:100px"></td>
     <td class="num">${x.m&&x.m!=='manual'?'<span class="small muted">자동</span>':`<input data-bk="${i}" data-f="v" type="number" min="0" step="any" value="${esc(x.v??'')}" style="width:100px">`}</td>
     <td><input data-bk="${i}" data-f="note" value="${esc(x.note||'')}" placeholder="측정 기준 · 근거" style="width:100%;min-width:160px"></td>
     <td><button class="btn sm" data-act="bkpidel" data-i="${i}">삭제</button></td></tr>`).join('')||'<tr><td colspan="7" class="muted small">아직 KPI 항목이 없습니다. 「항목 추가」를 눌러 주세요.</td></tr>'}
   </tbody></table></div>
   <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-act="bkpiadd">항목 추가</button><span class="small muted">빠른 추가:</span>${BKPI_AUTO.map(a=>`<button class="btn sm" data-act="bkpiadd" data-m="${a[0]}">${esc(a[1])}</button>`).join('')}</div></div>`; }
async function bizStXlsx(){ const u=S.ui, all=bizStRows(), SS=u.bstSea||[], L=SS.length?all.filter(r=>SS.includes(r.sk)):all; if(!L.length) return;
  const wb=XLSX.utils.book_new(), add=(nm,aoa,w)=>{ const ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=w.map(x=>({wch:x})); XLSX.utils.book_append_sheet(wb,ws,nm); };
  const grp=key=>{ const m={}; L.forEach(r=>{ (m[r[key]]=m[r[key]]||[]).push(r); }); return Object.entries(m).map(([k,v])=>[k,bizSum(v)]).sort((a,b)=>b[1].cls-a[1].cls); };
  const T=bizSum(L); if((S.bizKpi||[]).length) add('KPI',[['항목','실적 계산','실적','목표','달성률','단위','비고']].concat(S.bizKpi.map(x=>{ const auto=x.m&&x.m!=='manual', v=auto?bkpiVal(x.m,L):(+x.v||0), t=+x.t||0; return [x.n,auto?'자동':'직접 입력',v,t||'',t?Math.round(v/t*1000)/10+'%':'',x.u||'',x.note||'']; })),[24,10,10,10,10,8,30]);
  add('요약',[['사업',bizName()],['시기',SS.length?SS.map(k=>((S.seasons||[]).find(x=>x.k===k)||{}).name||k).join(', '):'전체'],['학교',T.sch],['학급',T.cls],['배치 확정 학급',T.fin],['학생',T.stu],['차시',T.ses],['강사',T.inst]],[16,40]);
  [['시기','season'],['학교','school'],['프로그램','prog'],['분야','field'],['지역규모','size']].forEach(([nm,k])=>add(nm+'별',[[nm,'학급','학생','차시','학교','강사']].concat(grp(k).map(([x,z])=>[x,z.cls,z.stu,z.ses,z.sch,z.inst])),[28,8,8,8,8,8]));
  add('학급 목록',[['시기','학교','교실','프로그램','분야','학년','시작일','종료일','요일','시간','학생','차시','주강사','보조강사']].concat(L.map(r=>[r.season,r.school,r.room,r.prog,r.field,r.grade,r.start,r.end,r.dow,r.time,r.stu,r.ses,r.inst?instName(r.inst):'',r.asst?instName(r.asst):''])),[14,18,12,24,10,8,11,11,10,12,6,6,8,8]);
  await saveXlsx(wb,`${bizName()} 운영 통계${SS.length===1?' '+(((S.seasons||[]).find(x=>x.k===SS[0])||{}).name||''):''}.xlsx`,{set textContent(v){ toast(v); }}); }
function viewStats(){
  stCss();
  if(curBiz()!=='anchor') return viewBizStats();
  if(S.ui.role!=='stats'&&!S.stats) S.ui.stLoaded=false;  /* 운영 화면 새로고침으로 자료가 비면 서버에서 다시 읽음 */
  if(!S.ui.stLoaded){ statsLoad(); return `<div class="panel">통계 자료를 불러오는 중…</div>`; }
  if(S.stats.err) return `<div class="panel stack"><b>통계 자료를 불러오지 못했습니다.</b><div class="small muted">${esc(S.stats.err)}</div><div><button class="btn sm pri" data-act="st-reload">다시 불러오기</button></div></div>`;
  S.kpi=S.kpi||{targets:{}}; const u=S.ui, VW=u.role==='stats';
  if(!VW&&S.kpi.live&&!u.stLiveSynced){ u.stLiveSynced=true; setTimeout(stLiveSync,0); }
  const all=stAll();
  const years=stYearList(all), Y=stYearsSel(years), multi=Y.length>1, inY=all.filter(r=>Y.includes(r.year)), orgs=[...new Set(all.map(r=>r.org).filter(Boolean))].sort((a,b)=>(ORGS.indexOf(a)+1||99)-(ORGS.indexOf(b)+1||99)||a.localeCompare(b,'ko'));
  const PS=(u.stPers||[]).filter(x=>ST_PER.includes(x)||x==='(시기 미지정)'), inYP=PS.length?inY.filter(r=>PS.includes(r.period)):inY;
  const O=u.stOrg&&orgs.includes(u.stOrg)?u.stOrg:'', sel=O?inYP.filter(r=>r.org===O):inYP, cur=stSum(sel), tg=stTarget(Y,O);
  const prev=stSum((O?all.filter(r=>r.org===O):all).filter(r=>!multi&&r.year===Y[0]-1)), hasPrev=prev.cls>0;
  const card=([k,lab,unit])=>{ const t=+tg[k]||0, p=stRate(cur[k],t), d=hasPrev&&prev[k]?Math.round((cur[k]-prev[k])/prev[k]*100):null;
    return `<div class="skc"><div class="skc-l">${lab}</div><div class="skc-v">${stFmt(cur[k])}<span>${unit}</span></div>
     ${t?`<div class="skc-bar ${stRateCls(p)}"><i style="width:${Math.min(100,p)}%"></i></div><div class="skc-t"><b class="${stRateCls(p)}">${p}%</b> · 목표 ${stFmt(t)} · ${cur[k]>=t?'달성':`남은 ${stFmt(t-cur[k])}`}</div>`:`<div class="skc-t muted">목표 미설정</div>`}
     ${d!=null?`<div class="skc-d ${d>=0?'up':'dn'}">${Y[0]-1}년 대비 ${ico((d>=0)?'up':'dn')} ${Math.abs(d)}%</div>`:''}</div>`; };
  const mcOk=stHasMc(Y), mcN=stMcN(sel,Y), mcR=stPct(mcN,stMcBase()), mcT=multi?0:(+tg.mcr||0), mcP=mcT?Math.round(mcR/mcT*1000)/10:null;
  const mcCard=`<div class="skc skc-mc"><div class="skc-l">다문화 참여율 <span class="chip sm">자율지표</span> ${qt(['다문화 참여 학생 ÷ 기준 인원 × 100',`기준 인원: ${stMcBase().toLocaleString('ko-KR')}명(${stMcBaseL()})`,'교육청 확인 자료를 올리면 그 값으로 계산','자료가 없으면 운영현황 「다문화 인원」 기재값(확인 전)','기준·목표는 「KPI 목표」에서 수정'],'r')}</div>
     <div class="skc-v">${mcR}<span>%</span></div><div class="skc-t">다문화 ${stFmt(mcN)}명 / 기준 ${stFmt(stMcBase())}명</div>
     ${mcT?`<div class="skc-bar ${stRateCls(mcP)}"><i style="width:${Math.min(100,mcP)}%"></i></div><div class="skc-t"><b class="${stRateCls(mcP)}">${mcP}%</b> · 목표 ${mcT}% · ${mcR>=mcT?'달성':`남은 ${Math.round((mcT-mcR)*10)/10}%p`}</div>`:'<div class="skc-t muted">목표 미설정</div>'}
     <div class="skc-d ${mcOk?'up':'dn'}">${mcOk?'교육청 확인 자료 + 학교밖 다문화 학급':'교육청 자료 없음 · 학교밖 다문화 학급만'}</div></div>`;
  const orgRows=orgs.map(o=>{ const L=inY.filter(r=>r.org===o); return [o,stSum(L),stMcN(L,Y)]; }).filter(([,s])=>s.cls);
  const tot=stSum(inY);
  const cell=(v,t)=>{ const p=stRate(v,+t||0); return `<td class="num">${stFmt(v)}${p!=null?`<div class="tsm ${stRateCls(p)}">${p}% / ${stFmt(t)}</div>`:''}</td>`; };
  const trendBase=O?all.filter(r=>r.org===O):all, tYears=[...new Set(trendBase.map(r=>r.year))].sort(), tMax=Math.max(1,...tYears.map(y=>stSum(trendBase.filter(r=>r.year===y)).cls));
  const brk=(key,lab)=>{ const m={}; sel.forEach(r=>{ const k=r[key]||'(빈 칸)'; (m[k]=m[k]||[]).push(r); }); const L=Object.entries(m).map(([k,v])=>[k,stSum(v)]).sort((a,b)=>b[1].cls-a[1].cls), mx=Math.max(1,...L.map(x=>x[1].cls));
    return `<div class="panel stack st-sec"><div class="row" style="gap:6px;align-items:center"><h3>${lab}별</h3>${key==='size'?qt(['판정 불가 = 학교 주소를 못 찾았고 파일에도 지역규모가 없음','「(판정 불가) → 확인·입력」을 눌러 학교별로 주소 붙여 넣기 또는 지역규모 선택']):''}</div>${L.length?`<div class="tw"><table class="st-t"><thead><tr><th>${lab}</th><th class="num">학급</th><th class="num">학생</th><th class="num">차시</th></tr></thead><tbody>${L.map(([k,s])=>`<tr><td>${key==='size'&&k==='(판정 불가)'?`<button class="lnk lv-warn" data-act="st-sznone" title="눌러서 학교 확인·입력">${esc(k)} → 확인·입력</button>`:esc(k)}<div class="sbar"><i style="width:${s.cls/mx*100}%"></i></div></td><td class="num">${stFmt(s.cls)}</td><td class="num">${stFmt(s.stu)}</td><td class="num">${stFmt(s.ses)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="small muted">자료 없음</div>'}</div>`; };
  const dsList=((S.stats||{}).ds||[]).filter(d=>d.id!=='live'&&!stIsMc(d)), dup={}; dsList.forEach(d=>{ [...new Set(stIn(d).map(r=>r.org))].forEach(o=>{ const k=d.year+'|'+(stDsPer(d)||'시기 미지정')+'|'+o; dup[k]=(dup[k]||0)+1; }); });
  const dups=Object.entries(dup).filter(([,n])=>n>1).map(([k])=>k.split('|').join(' · '));
  return `<div class="stack st-page">
  <div class="row between st-head"><div class="row" style="gap:8px;align-items:center"><h2 style="margin:0">운영 통계</h2>${VW?`<span class="chip">보기 전용</span>${qt(['충남 1권역 앵커늘봄 운영기관별 통계','연도·운영기관을 눌러 보기','KPI 목표가 있으면 달성률 표시','학생 수 = 확정 인원(없으면 예상 인원)','차시 수 = 총차시(없으면 일별차시 × 운영일)'])}`:qt(['올린 운영현황 엑셀로 집계','연도·운영기관을 골라 보기','KPI 목표를 넣으면 달성률 표시','학급 수 = 엑셀의 학급(행) 수','학생 수 = 확정 인원(없으면 예상 인원)','차시 수 = 총차시(없으면 일별차시 × 운영일)'])}</div>
   ${VW?(S.stats.at?`<span class="small muted">${esc(S.stats.at)} 기준</span>`:''):`<div class="row" style="gap:6px;align-items:center">${S.adminOrg?'':`<span class="small muted">${stSyncInfo()}</span><button class="btn sm pri" data-act="st-sync" title="구글 운영현황 시트(대학별 탭)의 매칭 현황을 읽어 반영">운영현황 시트 반영</button>`}<button class="btn sm" data-act="st-panel" data-v="data">자료 관리 (${dsList.length})</button><button class="btn sm" data-act="st-panel" data-v="kpi">KPI 목표</button><button class="btn sm" data-act="st-panel" data-v="share">공유 링크${S.statsLink?' (사용 중)':''}</button><button class="btn sm pri" data-act="st-panel" data-v="rep">보고용 파일</button></div>`}</div>
  ${VW&&S.ui.stBack?`<div class="row"><button class="btn sm" data-act="st-back">${ico('back')} 관리자 화면으로 (체험판)</button></div>`:''}
  ${VW?'':u.stPanel==='data'?stDataPanel():u.stPanel==='kpi'?stKpiPanel(years,orgs):u.stPanel==='rep'?stRepPanel(sel,Y,O):u.stPanel==='share'?stSharePanel():''}
  ${!all.length?VW?`<div class="panel st-empty"><b>아직 공개된 통계가 없습니다.</b></div>`:`<div class="panel st-empty"><b>아직 통계 자료가 없습니다.</b><button class="btn pri sm" data-act="st-panel" data-v="data">자료 업로드</button></div>`:`
  ${stAllRaw().some(r=>r.biz&&r.biz!=='anchor')?`<div class="row st-filter"><span class="small muted">사업</span><span class="st-seg">${[['','전체'],...Object.entries(ST_BIZ).filter(([k])=>k==='anchor'||stAllRaw().some(r=>r.biz===k))].map(([v,l])=>`<button class="${(S.ui.stBiz||'')===v?'on':''}" data-act="st-biz" data-v="${v}">${esc(l)}</button>`).join('')}</span>${qt(['전체: 두 사업 실적을 합쳐 보기','사업을 고르면 그 사업만 보기','방학집중형 실적은 「자료 관리」에서 운영시트·재단 보고 파일을 올리면 합쳐짐'])}</div>`:''}
  <div class="row st-filter"><span class="small muted">연도</span><span class="st-seg"><button class="${u.stYm!=='multi'?'on':''}" data-act="st-ym" data-v="one">연도별</button><button class="${u.stYm==='multi'?'on':''}" data-act="st-ym" data-v="multi">총괄</button></span>${qt(['연도별: 한 해만 보기','총괄: 여러 해를 골라 합쳐 보기','총괄의 학교 수 = 겹치지 않는 학교 수','총괄 목표 = 고른 연도 목표의 합'])}
   ${years.map(y=>`<button class="fchip ${Y.includes(y)?'on':''}" data-act="st-year" data-v="${y}">${y}</button>`).join('')}${u.stYm==='multi'&&years.length>1?`<button class="lnk small" data-act="st-yall">${Y.length===years.length?'하나만':'모두 선택'}</button>`:''}
   <span class="small muted" style="margin-left:10px">시기</span><button class="fchip ${!PS.length?'on':''}" data-act="st-per" data-v="">전체</button>${ST_PER.map(x=>`<button class="fchip ${PS.includes(x)?'on':''}" data-act="st-per" data-v="${x}">${x.replace('방학','')}</button>`).join('')}
   <span class="small muted" style="margin-left:10px">운영기관</span><button class="fchip ${!O?'on':''}" data-act="st-org" data-v="">전체</button>${orgs.map(o=>`<button class="fchip ${o===O?'on':''}" data-act="st-org" data-v="${esc(o)}">${uDot(o)}${esc(orgShort(o)||o)}</button>`).join('')}</div>
  ${multi?`<div class="small muted st-multi">${esc(stYL(Y))} · ${Y.map(y=>{ const z=stSum(inY.filter(r=>r.year===y&&(!O||r.org===O))); return `${y}년 ${stFmt(z.cls)}학급`; }).join(' + ')}</div>`:''}
  <div class="skcards">${ST_M.map(card).join('')}${mcCard}</div>
  ${Object.keys(stAllRaw.skip||{}).length?`<div class="small muted">겹쳐서 한 번만 센 자료: ${esc(Object.entries(stAllRaw.skip).map(([k,n])=>k.split('|').map((x,i)=>i===2?orgShort(x)||x:x).join(' ')+' '+n+'학급').join(', '))} ${qt(['같은 연도·시기·운영기관 학급이 여러 자료에 있으면 한 곳만 셈','순서: 운영현황 시트 반영 → 올린 자료 → 현재 시스템 학급'])}</div>`:''}
  ${dups.length?`<div class="small lv-warn">같은 연도·시기·기관 자료가 2개 이상: ${esc(dups.join(', '))} ${qt(['같은 학급이 두 번 집계될 수 있음','「자료 관리」에서 겹치는 자료 삭제'])}</div>`:''}
  <div class="st-grid">
   <div class="panel stack st-sec"><div class="row" style="gap:6px;align-items:center"><h3>운영기관별 · ${stYL(Y)}</h3>${qt(['기관별 학급·학생·차시·학교 수','작은 글씨 = 기관 KPI 달성률 / 목표','비중(학급) = 전체 학급 중 그 기관 학급 비율, 비중(차시) = 전체 차시 중 그 기관 차시 비율','다문화 = 교육청 확인 자료 + 학교밖 기관명에 다문화가 들어간 학급 학생 수','기관 목표는 「KPI 목표」에서 입력'])}</div>
    <div class="tw"><table class="st-t"><thead><tr><th>운영기관</th><th class="num">학급</th><th class="num">학생</th><th class="num">차시</th><th class="num">학교</th><th class="num">다문화</th><th class="num">비중(학급)</th><th class="num">비중(차시)</th></tr></thead><tbody>
    ${orgRows.map(([o,s,mn])=>{ const t=stTarget(Y,o), r=stPct(mn,stMcBase()); return `<tr class="${o===O?'on':''}"><td><button class="lnk" data-act="st-org" data-v="${esc(o)}">${uDot(o)}${esc(o)}</button></td>${cell(s.cls,t.cls)}${cell(s.stu,t.stu)}${cell(s.ses,t.ses)}${cell(s.sch,t.sch)}<td class="num">${stFmt(mn)}<div class="tsm ${t.mcr?stRateCls(r/t.mcr*100):''}">${r}%${t.mcr?` / ${t.mcr}%`:''}</div></td><td class="num small">${tot.cls?Math.round(s.cls/tot.cls*1000)/10:0}%</td><td class="num small">${tot.ses?Math.round(s.ses/tot.ses*1000)/10:0}%</td></tr>`; }).join('')||'<tr><td colspan="8" class="muted">이 연도 자료 없음</td></tr>'}
    </tbody>${orgRows.length>1?`<tfoot><tr><td><b>합계</b></td>${cell(tot.cls,stTarget(Y).cls)}${cell(tot.stu,stTarget(Y).stu)}${cell(tot.ses,stTarget(Y).ses)}${cell(tot.sch,stTarget(Y).sch)}<td class="num">${stFmt(stMcN(inY,Y))}<div class="tsm">${stPct(stMcN(inY,Y),stMcBase())}%</div></td><td class="num small">100%</td><td class="num small">100%</td></tr></tfoot>`:''}</table></div></div>
   <div class="panel stack st-sec"><div class="row" style="gap:6px;align-items:center"><h3>연도별 추이${O?` · ${esc(orgShort(O)||O)}`:''}</h3>${qt(['연도별 합계 비교','막대 = 학급 수','위에서 고른 운영기관 기준'])}</div>
    <div class="tw"><table class="st-t"><thead><tr><th>연도</th><th class="num">학급</th><th class="num">학생</th><th class="num">차시</th><th class="num">학교</th></tr></thead><tbody>
    ${tYears.map(y=>{ const s=stSum(trendBase.filter(r=>r.year===y)); return `<tr class="${Y.includes(y)?'on':''}"><td><b>${y}</b><div class="sbar"><i style="width:${s.cls/tMax*100}%"></i></div></td><td class="num">${stFmt(s.cls)}</td><td class="num">${stFmt(s.stu)}</td><td class="num">${stFmt(s.ses)}</td><td class="num">${stFmt(s.sch)}</td></tr>`; }).join('')}
    </tbody></table></div></div>
   ${(()=>{ const m=ST_PER.map(x=>[x,stSum(sel.filter(r=>r.period===x))]), un=sel.filter(r=>!ST_PER.includes(r.period)), mx=Math.max(1,...m.map(z=>z[1].cls));
     return `<div class="panel stack st-sec"><div class="row" style="gap:6px;align-items:center"><h3>시기별 · ${esc(stYL(Y))}</h3>${qt(['1학기·여름방학·2학기·겨울방학·학교밖','칸을 누르면 그 시기만 보기'])}</div><div class="tw"><table class="st-t"><thead><tr><th>시기</th><th class="num">학급</th><th class="num">학생</th><th class="num">차시</th><th class="num">학교</th></tr></thead><tbody>${m.map(([x,z])=>`<tr class="${PS.includes(x)?'on':''}"><td><button class="lnk" data-act="st-per" data-v="${x}">${x}</button><div class="sbar"><i style="width:${z.cls/mx*100}%"></i></div></td><td class="num">${z.cls?stFmt(z.cls):'<span class="muted">-</span>'}</td><td class="num">${z.cls?stFmt(z.stu):''}</td><td class="num">${z.cls?stFmt(z.ses):''}</td><td class="num">${z.cls?stFmt(z.sch):''}</td></tr>`).join('')}${un.length?`<tr><td class="lv-warn">시기 미지정</td><td class="num">${stFmt(un.length)}</td><td colspan="3"></td></tr>`:''}</tbody></table></div></div>`; })()}
   ${brk('field','분야')}
   ${stAllRaw().some(r=>r.biz&&r.biz!=='anchor')&&!S.ui.stBiz?brk('bizName','사업'):''}
   ${brk('size','지역규모')}
   ${stWfPanel(sel,Y)}
  </div>`}
 </div>`;
}

/* 교육복지우선지원대상학교: 연도별 명단(S.kpi.welfare[연도]) 기준 */
function stWfPanel(sel,Y){
  const has=(Array.isArray(Y)?Y:[Y]).some(y=>(((S.kpi||{}).welfare||{})[y]||[]).length); if(!has) return '';
  const a=sel.filter(r=>r.welfare), b=sel.filter(r=>!r.welfare), A=stSum(a), B=stSum(b), T=stSum(sel);
  const row=(lab,z,cls)=>`<tr class="${cls||''}"><td>${lab}</td><td class="num">${stFmt(z.sch)}</td><td class="num">${stFmt(z.cls)}</td><td class="num">${stFmt(z.stu)}</td><td class="num">${stFmt(z.ses)}</td><td class="num small">${T.stu?Math.round(z.stu/T.stu*1000)/10:0}%</td></tr>`;
  return `<div class="panel stack st-sec"><div class="row" style="gap:6px;align-items:center"><h3>교육복지우선지원대상학교</h3>${qt(['「자료 관리」에 넣은 연도별 대상 학교 명단 기준','비중 = 학생 수 기준','학교 이름으로 맞춤(「초등학교」·「초」 같게 봄)'])}</div>
   <div class="tw"><table class="st-t"><thead><tr><th>구분</th><th class="num">학교</th><th class="num">학급</th><th class="num">학생</th><th class="num">차시</th><th class="num">비중</th></tr></thead><tbody>${row('<b>교육복지 대상</b>',A,'on')}${row('비대상',B)}</tbody></table></div></div>`;
}
function stSharePanel(){
  const L=S.statsLink||'', ask=S.ui.stLinkAsk||'';
  return `<div class="panel stack st-pn"><div class="row between"><div class="row" style="gap:6px;align-items:center"><h3>보기 전용 공유 링크</h3>${qt(['관계자에게 보여 줄 보기 전용 화면','숫자·표만 보임, 자료·KPI 수정 불가','파일 다운로드 없음','현재 시스템 학급 = 마지막으로 이 탭을 연 시점 기준','유출되면 「새 링크 생성」 → 이전 링크 즉시 막힘','「링크 끄기」 → 아무도 못 봄'])}</div><button class="btn sm" data-act="st-panel" data-v="">닫기</button></div>
   ${L?`<div class="row" style="gap:6px;flex-wrap:nowrap"><input readonly value="${esc(L)}" style="flex:1;min-width:0" onclick="this.select()"><button class="btn sm pri" data-act="copytext" data-t="${esc(L)}">링크 복사</button><button class="btn sm" data-act="st-linkopen">열어 보기</button></div>
    <div class="row" style="gap:6px">
     <button class="btn sm ${ask==='regen'?'danger':''}" data-act="st-link" data-m="regen">${ask==='regen'?'새 링크 확인 · 이전 링크 막힘':'새 링크 생성'}</button>
     <button class="btn sm ${ask==='off'?'danger':''}" data-act="st-link" data-m="off">${ask==='off'?'링크 끄기 확인':'링크 끄기'}</button>
     ${ask?'<span class="small lv-warn">한 번 더 누르면 실행됩니다. 지금 링크로는 더 이상 열 수 없습니다.</span>':''}</div>`
   :`<div class="row"><button class="btn pri sm" data-act="st-link" data-m="make">공유 링크 생성</button></div>`}
  </div>`;
}
/* 현재 시스템 학급 스냅숏: 공유 화면은 서버에 저장된 이 값을 씀(묶음ID 'live') */
function stLiveSync(){ if(S.ui.role!=='admin') return; if((S.kpi||{}).live) statsPut({id:'live',name:`현재 시스템 학급 (${season().name})`,year:+String(S.season||'').slice(0,4)||new Date().getFullYear(),at:now(),rows:stLiveRows()}).catch(()=>{}); else statsDel('live').catch(()=>{}); }
const stXName=c=>`${c.school} ${c.room||''} · ${c.prog||''}`;
function stCxList(list,act,key){ return `<td colspan="9" class="st-cx">${list.map((c,j)=>`<div class="row" style="gap:8px;flex-wrap:nowrap;align-items:flex-start"><button class="btn sm" data-act="${act}" data-k="${esc(key)}" data-j="${j}">포함</button><div><b>${esc(stXName(c))}</b> <span class="muted">(${esc(c._at||'')})</span> — ${esc(c._x)}</div></div>`).join('')}${list.length>1?`<div class="row" style="margin-top:6px"><button class="btn sm" data-act="${act}" data-k="${esc(key)}" data-j="all">모두 포함</button></div>`:''}</td>`; }
const stIn=d=>d.rows.filter(r=>!r._x), stOut=d=>d.rows.filter(r=>r._x);
const stDsList=()=>((S.stats||{}).ds||[]).filter(d=>d.id!=='live'&&!stIsMc(d));
/* 강사서류 화면(같은 주소)의 연동 설정을 읽어 그쪽에 등록된 운영현황 구글 시트 목록을 받는다 */
