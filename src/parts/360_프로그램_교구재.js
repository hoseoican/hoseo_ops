/* ===== 7 프로그램 · 교구재: 개발 현황(자료 업로드 구분) · 교구재 기준표 =====
 * 저장: 실제 웹앱은 서버 「프로그램현황」 · 「교구재」 탭(사업별, 시기 공통). 체험판은 화면 상태(S.kitDB)에 함께 저장 */
const KIT_CATS=['교구','도서','소모품','기기','활동지','기타'];
const KIT_BASIS=[['stu','1인당'],['grp','모둠당'],['cls','학급당'],['tch','강사당'],['fix','고정']];
const KIT_BL=Object.fromEntries(KIT_BASIS);
const DEV_STAGES=['미착수','개발 중','개발 완료','삭제'];
const DEV_DOCS=[['plan','계획서'],['lesson','차시별 지도안'],['ppt','PPT'],['sheet','활동지'],['final','완료본']];
const KIT_UNITS='개|세트|set|권|장|대|봉지|봉|매|팩|통|묶음|박스|box|롤|켤레|쌍|부|자루|병|ea|kit|키트|판|포|m';
const KIT_TABS=[['kits','교구재 기준표'],['quote','구매 견적 · 규격서'],['budget','예산 산정']];
const kitTabs = () => KIT_TABS.filter(([k])=>!(k==='budget'&&S.adminOrg));
/* 프로그램 이름 비교용 키: 띄어쓰기·문장부호·「고도화」를 빼고 비교 (시트 이름과 프로그램 이름이 조금 달라도 이어 줌) */
const progLK = s => String(s??'').normalize('NFC').replace(/\[[^\]]*\]/g,'').replace(/고도화/g,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const kitOnGas = () => stOnGas();
function kitDB(){ return S.kitDB||(S.kitDB={items:[],dev:[],loaded:false}); }
/* 7·8번 탭 자료: 지난번 받은 자료(localStorage)를 먼저 보여 주고, 최신 자료를 뒤에서 받아 바꿈.
   캐시를 보는 동안 고친 항목(KIT_SEEN)은 최신 자료가 와도 화면 값(고친 값)을 그대로 둠 */
const kitCacheKey = () => 'anc_kit_'+(S.adminOrg||'hq');
const KIT_SEEN={kit:new Set(),dev:new Set()};
function kitCachePut(){ const D=S.kitDB; if(!D||!D.loaded||D.cached||D.err) return; try{ localStorage.setItem(kitCacheKey(),JSON.stringify({items:D.items,dev:D.dev,at:now()})); }catch(e){ try{ localStorage.removeItem(kitCacheKey()); }catch(_){} } }
function kitMerge(fresh,local,kind,kf){ const T=KIT_SEEN[kind]; if(!T.size) return fresh; const id=x=>(x.biz||'')+'\u0001'+kf(x);
  return fresh.filter(x=>!T.has(id(x))).concat(local.filter(x=>T.has(id(x)))); }
function kitLoad(fresh){ const D=kitDB(); if((D.loaded&&!D.cached)||D.loading) return;
  if(kitOnGas()){
    if(!fresh&&!D.loaded){ try{ const c=JSON.parse(localStorage.getItem(kitCacheKey())||'null'); if(c&&Array.isArray(c.items)&&Array.isArray(c.dev)){ S.kitDB={items:c.items,dev:c.dev,loaded:true,cached:true,cacheAt:c.at||'',loading:true}; KIT_SEEN.kit.clear(); KIT_SEEN.dev.clear(); setTimeout(render,0); } }catch(e){} }
    const C=S.kitDB||D; C.loading=true;
    run('adminKitLoad',ADMIN_KEY).then(d=>{ const L=S.kitDB||{items:[],dev:[]}, wasC=!!L.cached;
      const items=(d&&d.items)||[], dev=(d&&d.dev)||[];
      S.kitDB={items:wasC?kitMerge(items,L.items||[],'kit',x=>x.pk):items,dev:wasC?kitMerge(dev,L.dev||[],'dev',x=>x.key):dev,loaded:true};
      KIT_SEEN.kit.clear(); KIT_SEEN.dev.clear(); kitCachePut(); bgRender(); })
    .catch(e=>{ const X=S.kitDB||D; X.loading=false; if(X.cached){ X.stale=true; bgRender(); return; } X.loaded=true; X.err=typeof errMsg==='function'?errMsg(e):String(e&&e.message||e); render(); }); return; }
  D.loaded=true; setTimeout(render,0); }
/* 캐시로 보여 주는 중 안내(7·8번 탭 위) */
function kitCacheNote(){ const D=kitDB(); if(!D.cached) return ''; return `<div class="small muted" style="margin:0 0 8px">${D.stale?`최신 자료를 받지 못해 지난번 받은 자료(${esc(D.cacheAt||'')})로 보여 주는 중 <button class="lnk" data-act="kitreload">다시 불러오기</button>`:`지난번 받은 자료(${esc(D.cacheAt||'')})로 먼저 보여 주는 중 · 최신 자료 확인 중…`}</div>`; }
const kitItems = () => kitDB().items.filter(x=>x.biz===curBiz());
/* 타 대학 계정: 7번 탭에서 우리 대학 프로그램만 보고 고침(대학 칸 고정) */
const devMine = () => S.adminOrg?(orgShort(S.adminOrg)||S.adminOrg):'';
const devRecs = () => kitDB().dev.filter(x=>x.biz===curBiz()&&!x.gone&&(!devMine()||x.univ===devMine()));
const devGone = () => kitDB().dev.filter(x=>x.biz===curBiz()&&x.gone&&(!devMine()||x.univ===devMine()));
/* 이름을 바꾸거나 합친 프로그램: 예전 이름(aliasKeys)으로 올라온 엑셀 줄도 이 프로그램으로 */
function devKeyMap(){ const M=new Map(); devRecs().forEach(d=>{ M.set(d.key,d); (d.aliasKeys||[]).forEach(k=>{ if(!M.has(k)) M.set(k,d); }); }); return M; }
const devProg = r => progInSeason(r.key)||(r.aliasKeys||[]).map(k=>progInSeason(k)).find(Boolean)||null;
const DEV_RANK={'미착수':0,'개발 중':1,'개발 완료':2};
/* 저장: 고친 프로그램만 모아 0.8초 뒤 서버로 (사업을 함께 넘겨 사업을 바꾸는 중에도 섞이지 않게) */
const KIT_DIRTY={kit:new Map(),dev:new Map()}; let KIT_T=null;
function kitTouch(kind,key){ KIT_DIRTY[kind].set(curBiz()+'\u0001'+key,1); if(kitDB().cached) KIT_SEEN[kind].add(curBiz()+'\u0001'+key); clearTimeout(KIT_T); KIT_T=setTimeout(kitFlush,800); }
function kitFlush(){ clearTimeout(KIT_T);
  if(!kitOnGas()){ KIT_DIRTY.kit.clear(); KIT_DIRTY.dev.clear(); save(); return; }
  const D=kitDB(), jobs=[], back=[];
  const group=m=>{ const g={}; [...m.keys()].forEach(k=>{ const [b,key]=k.split('\u0001'); (g[b]=g[b]||[]).push(key); }); m.clear(); return g; };
  const gk=group(KIT_DIRTY.kit), gd=group(KIT_DIRTY.dev);
  Object.entries(gk).forEach(([b,ks])=>{ back.push(()=>ks.forEach(k=>KIT_DIRTY.kit.set(b+'\u0001'+k,1))); jobs.push(run('adminKitPut',ADMIN_KEY,ks,D.items.filter(x=>x.biz===b&&ks.includes(x.pk)),b)); });
  Object.entries(gd).forEach(([b,ks])=>{ back.push(()=>ks.forEach(k=>KIT_DIRTY.dev.set(b+'\u0001'+k,1))); jobs.push(run('adminDevPut',ADMIN_KEY,ks,D.dev.filter(x=>x.biz===b&&ks.includes(x.key)),b)); });
  if(!jobs.length) return;
  kitSaveMsg('저장 중…');
  Promise.all(jobs).then(()=>{ kitSaveMsg('저장됨 · '+now()); kitCachePut(); }).catch(e=>{ back.forEach(f=>f()); kitSaveMsg('저장 실패 · 잠시 뒤 다시 저장합니다',true); toast('교구재·현황을 저장하지 못했습니다: '+String(e&&e.message||e).replace(/^Exception:\s*/,'')); KIT_T=setTimeout(kitFlush,8000); }); }
function kitSaveMsg(t,bad){ if(typeof setSave==='function') setSave(t,bad); }
const kitNum = v => { const n=parseFloat(String(v??'').replace(/[^\d.\-]/g,'')); return isFinite(n)?n:''; };
const kitId = () => 'k'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ----- 「구성」 문장 읽기: 1인 1개 · 4인 1세트 · 학급당 2세트 · 강사당 1개 · 1인 1개+교사용 1개 · 100개 1봉지 ----- */
function kitParseComp(text){
  const raw=String(text??'').trim(), s=raw.replace(/\s+/g,'').replace(/[，]/g,',');
  const o={basis:'cls',per:1,grp:'',tadd:0,unit:'개',pack:1,punit:'',chk:false,retHint:/재활용|회수|반납|다회용/.test(raw)};
  if(!s){ o.chk=true; return o; }
  if(/교구없음|^없음$|^-+$/.test(s)) return {...o,skip:true};
  const U=`(${KIT_UNITS})`, uOf=x=>x?(x.toLowerCase()==='set'?'세트':x):'';
  let t=s; const ta=t.match(/[+＋](교사|강사)용?(\d+)?/); if(ta){ o.tadd=+(ta[2]||1); t=t.replace(ta[0],''); }
  const pk=t.match(new RegExp(`(\\d+)${U}(?:씩)?1(세트|set|봉지|봉|팩|박스|box|묶음|통|판)`,'i'));
  if(pk){ o.pack=+pk[1]; o.unit=uOf(pk[2]); o.punit=uOf(pk[3]); }
  /* 문장에서 가장 앞에 나온 기준을 씀 (예: 「학급당 2세트(1인당 2개 기준)」 → 학급당 2세트) */
  const C=[], add=(re,f)=>{ const m=t.match(re); if(m) C.push({i:m.index+(m[0].length-m[0].replace(/^[^\d가-힣]/,'').length),m,f}); };
  add(new RegExp(`팀당\\(?(\\d+)인\\)?(\\d+)${U}?`,'i'),m=>{ o.basis='grp'; o.grp=+m[1]; o.per=+m[2]; if(m[3]) o.unit=uOf(m[3]); });
  add(new RegExp(`(?:^|[^\\d])(\\d+)(?:인|명)(?:당|에)?(\\d+)${U}?`,'i'),m=>{ const n=+m[1]; if(n<=1) o.basis='stu'; else { o.basis='grp'; o.grp=n; } o.per=+m[2]; if(m[3]) o.unit=uOf(m[3]); });
  add(new RegExp(`(?:^|[^\\d])(?:인|명)당(\\d+)?${U}?`,'i'),m=>{ o.basis='stu'; o.per=+(m[1]||1); if(m[2]) o.unit=uOf(m[2]); });
  add(new RegExp(`(학급|반|교실)(?:당|별|마다)(\\d+)?${U}?`,'i'),m=>{ o.basis='cls'; o.per=+(m[2]||1); if(m[3]) o.unit=uOf(m[3]); });
  add(new RegExp(`모둠(?:당|별)(\\d+)?${U}?`,'i'),m=>{ o.basis='grp'; o.grp=4; o.per=+(m[1]||1); if(m[2]) o.unit=uOf(m[2]); o.chk=true; });
  add(new RegExp(`(강사|교사)(?:당|용|별)(\\d+)?${U}?`,'i'),m=>{ o.basis='tch'; o.per=+(m[2]||1); if(m[3]) o.unit=uOf(m[3]); });
  if(C.length){ C.sort((a,b)=>a.i-b.i); C[0].f(C[0].m); }
  else if(/^(강사|교사)용?$/.test(t)){ o.basis='tch'; o.per=1; }
  else if(pk){ o.basis='cls'; o.per=o.pack; o.chk=true; }
  else if(/^\d+(\.\d+)?$/.test(s)){ o.basis='fix'; o.per=+s; o.chk=true; }
  else o.chk=true;
  if(/분의|많이|이상|정도|내외|\?/.test(s)) o.chk=true;
  if(pk&&C.length&&o.unit===uOf(pk[3])){ o.pack=1; o.punit=''; } /* 「학급당 4세트(4개 1세트)」: 세트 단위로 셈 */
  if(!o.punit||o.pack<=1){ o.pack=1; o.punit=''; }
  if(!(o.per>0)){ o.per=1; o.chk=true; }
  return o; }
/* 한 학급(학생 n명)에 필요한 수량 · 구매 단위로 바꾼 수량 */
function kitNeedOne(it,stu){ const per=+it.per||0, ta=+it.tadd||0, g=Math.max(1,+it.grp||1);
  const n=it.basis==='stu'?stu*per+ta:it.basis==='grp'?Math.ceil(stu/g)*per+ta:it.basis==='cls'?per+ta:per;
  return Math.round(n*100)/100; }
function kitBuyTxt(it,n){ const pack=+it.pack||1, u=it.unit||'개'; return pack>1?`${n}${u} → ${Math.ceil(n/pack)}${it.punit||'묶음'}`:`${n}${u}`; }
function kitBasisTxt(it){ const u=it.unit||'개', p=+it.per||0; const b=it.basis==='grp'?`${it.grp||'?'}인당 ${p}${u}`:it.basis==='stu'?`1인당 ${p}${u}`:it.basis==='cls'?`학급당 ${p}${u}`:it.basis==='tch'?`강사당 ${p}${u}`:`고정 ${p}${u}`;
  return b+(+it.tadd?` + 교사용 ${it.tadd}`:'')+(+it.pack>1?` (${it.pack}${u} 1${it.punit||'묶음'})`:''); }
/* 도서 판단: 품명(그림책·동화·교재…) · 규격/비고(서적·출판사·저자) · 구매처(서점) · 단위 「권」 */
const KIT_BOOK_RE=/그림책|동화|도서|교재|서적|전집|단행본|시집|사전|책\s*$|책\s*[\(\[]|\d+\s*권|〈|《|『/;
const kitIsBook = (name,more,link,unit) => !/책상|책꽂이|책장|책받침|북엔드|북스탠드|책갈피/.test(name)&&(KIT_BOOK_RE.test(name)||/서적|출판|저자|지은이|글[·\s]?그림|ISBN/i.test(more||'')||/yes24|kyobobook|aladin|ypbooks|bandinlunis|book\.interpark|yundu|books?\./i.test(link||'')||String(unit||'')==='권');
/* 사용차시 → 차시 번호. 공용·빈칸·숫자 없음은 null(어느 시기든 사용) */
function kitSesRanges(ses){ const s=String(ses??'').trim(); if(!s||/공용|공통|전체/.test(s)||!/\d/.test(s)) return []; const out=[];
  s.replace(/(\d+)\s*(?:차시)?\s*(?:[-~∼]\s*(\d+))?/g,(m,a,b)=>{ a=+a; b=b?+b:a; if(b<a||b-a>60) b=a; if(a>0&&a<200) out.push([a,b]); return m; }); return out; }
function kitSesNums(ses){ const R=kitSesRanges(ses); if(!R.length) return null; const o=[]; R.forEach(([a,b])=>{ for(let i=a;i<=b;i++) o.push(i); }); return o; }
const kitSel = p => p&&Array.isArray(p.kitSes)&&p.kitSes.length?new Set(p.kitSes):null;
const kitUsed = (it,sel) => { if(!sel) return true; const n=kitSesNums(it.ses); return !n||n.some(i=>sel.has(i)); };
/* 이번 시기 구매: 운영 차시에 쓰는 품목 중에서, 시기별 선택(p.kitBuy[품목])이 있으면 그것, 없으면 품목 기본값(보유 물품 noBuy면 구매 안 함) */
const kitBuyOn = (it,p) => { if(!kitUsed(it,kitSel(p))) return false; const o=p&&p.kitBuy&&p.kitBuy[it.id]; return o!=null?!!o:!it.noBuy; };
function kitBlocks(L){ const m=new Map(); L.forEach(it=>kitSesRanges(it.ses).forEach(([a,b])=>m.set(a+'-'+b,[a,b]))); return [...m.values()].sort((x,y)=>x[0]-y[0]||x[1]-y[1]); }
const kitCatOf = (name,more,link,unit) => /활동지|도안|학습지|워크시트|워크북/.test(name)?'활동지':kitIsBook(name,more,link,unit)?'도서':/태블릿|노트북|키트|로봇|블록|레고|큐브|드론|센서|스피커|케이블|모니터|빔/.test(name)?'교구':'소모품';
const kitSes = v => { if(v instanceof Date) return `${v.getMonth()+1}-${v.getDate()}`; const s=String(v??'').trim(); return s.replace(/~/g,'-').replace(/\s*[\/\n]\s*/g,', ').replace(/\s+/g,' '); };

/* ----- 교구재 엑셀 읽기: ① 표준 양식(한 시트, 프로그램명 열) ② 프로그램별 시트 묶음(기존 「교구재 목록」) ----- */
const KIT_STD_H=['프로그램명','품명','규격','품목','반납','사용차시','산정 기준','기준당 수량','모둠 인원','교사용 추가','단위','포장 수량','구매 단위','단가','구매처','비고','원래 구성'];
function kitParseBook(buf,file){ const wb=XLSX.read(buf,{type:'array',cellDates:true}), sheets=[], skipped=[];
  wb.SheetNames.forEach(sn=>{ const ws=wb.Sheets[sn]; if(!ws||!ws['!ref']) { skipped.push(sn); return; } const A=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:true,blankrows:true});
    const R0=XLSX.utils.decode_range(ws['!ref']).s, url=(i,j)=>{ if(j<0) return ''; const c=ws[XLSX.utils.encode_cell({r:R0.r+i,c:R0.c+j})]; if(!c) return ''; const t=c.l&&c.l.Target; if(t&&/^https?:/i.test(t)) return t.trim(); const m=String(c.v??'').match(/https?:[/][/][^\s]+/i); return m?m[0]:''; };
    const hrS=A.slice(0,8).findIndex(r=>r.some(c=>hKey(c)==='품명')&&r.some(c=>hKey(c)==='프로그램명'));
    if(hrS>=0){ kitParseStd(A,hrS).forEach(g=>sheets.push({sn,...g})); return; }
    const hr=A.slice(0,8).findIndex(r=>r.some(c=>/구성/.test(String(c))));
    if(hr<0){ skipped.push(sn); return; }
    const g=kitParseLegacy(A,hr,sn,url); if(g&&g.items.length) sheets.push({sn,...g}); else skipped.push(sn); });
  if(!sheets.length) throw new Error('교구재 표를 찾지 못했습니다. 「구성」 열이 있는 시트나 「교구재 표준 양식」을 올려 주세요.');
  const cands=kitProgCands();
  sheets.forEach(s=>{ const m=kitMatch(s.title,cands); s.pname=m?m.name:s.title; s.matched=!!m; s.include=!/사본|양식|예시|^시트\d*$|강사용|단가 미지|단기 미지/.test(s.sn)||s.std; });
  const seen={}; sheets.forEach(s=>{ const k=progLK(s.pname); if(s.include&&seen[k]&&!s.std){ s.include=false; s.dupOf=seen[k]; } else if(s.include) seen[k]=s.sn; });
  return {file,sheets,skipped}; }
function kitParseStd(A,hr){ const H=A[hr].map(hKey), col=n=>H.indexOf(hKey(n)), g={};
  A.slice(hr+1).forEach(a=>{ const v=n=>{ const i=col(n); return i>=0?a[i]:''; }; const pn=String(v('프로그램명')).trim(), name=String(v('품명')).trim(); if(!pn||!name||/^\(예시\)/.test(pn)) return;
    const bl=String(v('산정 기준')).trim(), basis=(KIT_BASIS.find(([k,l])=>l===bl||l.replace('당','')===bl||k===bl)||[])[0];
    const comp=String(v('원래 구성')).trim(), auto=kitParseComp(comp);
    const it={id:kitId(),name,spec:String(v('규격')).trim(),cat:KIT_CATS.includes(String(v('품목')).trim())?String(v('품목')).trim():kitCatOf(name,String(v('규격')),String(v('구매처')),String(v('단위'))),ret:/^(o|y|예|반납|○|1|true)$/i.test(String(v('반납')).trim()),ses:kitSes(v('사용차시'))||'공용',
      basis:basis||auto.basis,per:kitNum(v('기준당 수량'))||(basis?1:auto.per),grp:kitNum(v('모둠 인원'))||(basis==='grp'?4:auto.grp),tadd:kitNum(v('교사용 추가'))||0,unit:String(v('단위')).trim()||auto.unit,pack:kitNum(v('포장 수량'))||1,punit:String(v('구매 단위')).trim(),
      price:kitNum(v('단가')),link:String(v('구매처')).trim(),note:String(v('비고')).trim(),comp,chk:!basis&&auto.chk};
    (g[pn]=g[pn]||[]).push(it); });
  return Object.entries(g).map(([title,items])=>({title,items,std:true})); }
function kitParseLegacy(A,hr,sn,url){ url=url||(()=>''); const H=A[hr].map(c=>String(c??'').replace(/\s+/g,' ').trim()), hk=H.map(hKey);
  const fi=re=>hk.findIndex(h=>re.test(h));
  const cComp=fi(/구성/), cSes=fi(/차시/), cName0=hk.findIndex(h=>/^(교구명|물품명|품명)$/.test(h)), cPrice=hk.findIndex(h=>/^단가/.test(h))>=0?hk.findIndex(h=>/^단가/.test(h)):fi(/단가/), cLink=fi(/링크|업체/), cNote=fi(/^비고/), cOwn=fi(/^보유분/);
  const cProg=H.findIndex((h,i)=>h&&i!==cSes&&i!==cComp&&i!==cName0&&!/^(연번|순번|번호)$/.test(h));
  const cName=cName0>=0?cName0:cProg;
  if(cName<0||cComp<0) return null;
  let title=String(H[cProg]||'').replace(/\[[^\]]*\]/g,'').trim();
  if(!title||/프로그램명|^교구명$|^물품명$/.test(title)) title=sn;
  const items=[]; let blank=0, stop=false;
  let tEnd=Math.max(cComp,cSes,cName); while(tEnd+1<H.length&&H[tEnd+1]) tEnd++; tEnd=Math.max(tEnd,cLink,cNote,cPrice);
  A.slice(hr+1).forEach((a,ii)=>{ const ri=hr+1+ii; if(stop) return; const cells=a.map(c=>String(c??'').trim());
    if(cells.every(c=>!c)){ if(items.length&&++blank>=3) stop=true; return; } blank=0;
    if(cells.some(c=>/^(학교명|순|순번|연번|목차번호|세부내역|프로그램명)$/.test(c)||/^구성/.test(c))){ if(items.length) stop=true; return; }
    const name=String(a[cName]??'').replace(/\s+/g,' ').trim(), comp=String(a[cComp]??'').trim(), ses=kitSes(a[cSes]), price=kitNum(a[cPrice]);
    if(!name){ return; } if(/^(최대|합계|총|소계)/.test(name)||(!comp&&price===''&&!ses)) return;
    const p=kitParseComp(comp); if(p.skip) return;
    const extra=cName0>=0&&cProg>=0?String(a[cProg]??'').trim():'';
    /* 구매 링크: 링크 칸 → 품명 칸 하이퍼링크 → 표 안 다른 칸 순서로 찾음 (글자에 링크가 걸린 경우 포함) */
    let link=url(ri,cLink)||url(ri,cName); for(let j=0;!link&&j<=tEnd;j++) link=url(ri,j);
    const lcell=cLink>=0?String(a[cLink]??'').trim():'', lcHasUrl=cLink>=0&&!!url(ri,cLink);
    const vendor=lcell&&!/^https?:/i.test(lcell)&&!lcHasUrl?lcell:'';
    const spec=cNote>=0?String(a[cNote]??'').replace(/https?:[/][/][^\s]+/gi,' ').replace(/\s+/g,' ').replace(/^[\s,/|-]+|[\s,/|-]+$/g,'').trim():'';
    const ret0=p.retHint||/다회용|재활용/.test(extra), unit0=p.unit, c0=kitCatOf(name,spec,link,unit0), cat=ret0&&c0==='소모품'?'교구':c0;
    const it={id:kitId(),name,spec,cat,ret:ret0,retAuto:ret0,ses:ses||'공용',basis:cat==='활동지'&&!comp?'stu':p.basis,per:p.per,grp:p.grp,tadd:p.tadd,unit:cat==='도서'&&unit0==='개'?'권':cat==='활동지'&&!comp?'장':unit0,pack:p.pack,punit:p.punit,
      price,own:cOwn>=0&&kitNum(a[cOwn])!==''?kitNum(a[cOwn]):'',link,note:vendor,comp,chk:cat==='활동지'&&!comp?false:p.chk};
    items.push(it); });
  return {title,items}; }
/* 프로그램 후보: 개발 현황 + 이번 시기 프로그램 */
function kitProgCands(){ const m=new Map(); devRecs().forEach(d=>m.set(progLK(d.name),{name:d.name})); (S.programs||[]).forEach(p=>{ const k=progLK(p.name); if(!m.has(k)) m.set(k,{name:p.name}); }); kitItems().forEach(x=>{ if(!m.has(x.pk)) m.set(x.pk,{name:x.pname}); }); return [...m.entries()].map(([k,v])=>({k,name:v.name})).sort((a,b)=>a.name.localeCompare(b.name,'ko')); }
function kitMatch(title,cands){ const k=progLK(title); if(!k) return null; const ex=cands.find(c=>c.k===k); if(ex) return ex;
  const part=cands.filter(c=>c.k.length>=3&&(c.k.startsWith(k)||k.startsWith(c.k)||c.k.includes(k)||k.includes(c.k))).sort((a,b)=>Math.abs(a.k.length-k.length)-Math.abs(b.k.length-k.length));
  return part[0]||null; }
function kitApplyPend(){ const P=S.ui.kitPend, D=kitDB(), b=curBiz(); let n=0, pn=0; const done=new Set();
  P.sheets.filter(s=>s.include).forEach(s=>{ const pname=String(s.pname||s.title).trim(), pk=progLK(pname); if(!pk) return;
    if(!done.has(pk)){ D.items=D.items.filter(x=>!(x.biz===b&&x.pk===pk)); done.add(pk); pn++; }
    s.items.forEach(it=>{ D.items.push({...it,biz:b,pk,pname}); n++; }); kitTouch('kit',pk); });
  S.ui.kitPend=null; return {n,pn}; }

/* ----- 프로그램 현황 엑셀 읽기: 통합 목록 · 검토(자문) 목록 · 개발 진행 목록을 프로그램 이름으로 합침 ----- */
const DEV_H={name:['프로그램명','프로그램'],univ:['대학명','대학'],field:['분야','영역'],grade:['추천학년','대상학년','학년','구분'],year:['개발년도','개발연도'],type:['유형','기준'],done:['완료','25년기준','개발상태'],del:['프로그램삭제여부','삭제여부'],dev:['개발자','개발자2','개발자3'],liaison:['소통담당자'],term:['진행학기1','진행학기2','진행학기3','진행학기'],
  plan:['계획서','계획서제출'],lesson:['차시별지도안','지도안'],ppt:['ppt'],sheet:['활동지'],final:['완료본제출','완료본'],rvState:['검토여부'],rvWho:['검토자'],rvScore:['검토점수'],rvGrade:['등급'],rvPass:['통과여부'],note:['비고']};
const devBool = v => v===true||/^(true|o|y|예|○|완료|제출|있음|1)$/i.test(String(v??'').trim());
function devParse(buf,file){ const wb=XLSX.read(buf,{type:'array'}), sheets=[];
  wb.SheetNames.forEach(sn=>{ const A=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:'',raw:true});
    const hr=A.slice(0,6).findIndex(r=>r.some(c=>['프로그램명','프로그램'].includes(hKey(c)))); if(hr<0) return;
    const H=A[hr].map(c=>hKey(String(c).replace(/\n/g,'')).toLowerCase()), cols={};
    Object.entries(DEV_H).forEach(([f,names])=>{ cols[f]=H.map((h,i)=>[h,i]).filter(([h])=>names.includes(h)).map(([,i])=>i); });
    if(cols.grade.length>1) cols.grade=cols.grade.slice(0,1);
    const kinds=[cols.rvState.length||cols.rvScore.length?'검토(자문)':'',cols.plan.length||cols.lesson.length||cols.ppt.length?'자료 업로드':'',cols.del.length||cols.done.length?'개발 상태':''].filter(Boolean);
    const recs=[];
    A.slice(hr+1).forEach(a=>{ const g=f=>cols[f].map(i=>a[i]).filter(v=>v!==''&&v!=null), one=f=>{ const x=g(f)[0]; return x==null?'':String(x).trim(); };
      const name=one('name').replace(/\s+/g,' ').trim(), univ=one('univ');
      if(!name||/^\d+$/.test(name)||/^프로그램명?$/.test(name)||!/[가-힣a-z]/i.test(name)) return;
      if(univ&&!/대|연합/.test(univ)) return; if(!univ&&!one('field')) return;
      const r={key:progLK(name),name,docs:{}}; if(!r.key) return;
      r.univ=univ.replace(/학교$/,'').replace(/^대학 ?연합$/,'대학연합'); r.field=one('field'); r.grade=one('grade').replace(/~/g,'-'); r.year=one('year'); r.liaison=one('liaison');
      const ty=one('type'); r.type=/신규/.test(ty)?'신규':/고도화/.test(ty)||/고도화/.test(name)?'고도화':/기존/.test(ty)?'기존':'';
      r.dev=g('dev').map(String).join(', ').trim(); r.term=g('term').map(String).filter(x=>!/^-+$/.test(x)).join(', ');
      r.done=g('done').some(v=>/완료/.test(String(v))||v===true); r.del=g('del').some(v=>/삭제/.test(String(v)));
      DEV_DOCS.forEach(([d])=>{ const v=g(d); if(v.length) r.docs[d]=v.some(devBool); });
      if(one('rvState')||one('rvScore')) r.review={state:one('rvState'),who:one('rvWho'),score:one('rvScore'),grade:one('rvScore')?one('rvGrade'):'',pass:one('rvScore')?one('rvPass'):''};
      r.note=one('note'); recs.push(r); });
    if(recs.length) sheets.push({sn,n:recs.length,kinds,recs,include:true}); });
  if(!sheets.length) throw new Error('「프로그램명」 머리글이 있는 시트를 찾지 못했습니다.');
  return {file,sheets}; }
/* 고른 시트만 프로그램 이름으로 합침: 앞 시트 값을 먼저 쓰고 빈 칸만 뒤 시트로 채움, 자료는 하나라도 있으면 있음 */
function devMerge(P){ const recs=new Map(), only={};
  P.sheets.filter(x=>x.include).forEach(sh=>sh.recs.forEach(x=>{ const r=recs.get(x.key)||{key:x.key,name:x.name,docs:{},review:{},srcs:[]};
    ['univ','field','grade','year','liaison','type','dev','term','note'].forEach(f=>{ if(x[f]&&!r[f]) r[f]=x[f]; });
    if(x.done) r.done=true; if(x.del) r.del=true;
    Object.entries(x.docs).forEach(([d,v])=>{ r.docs[d]=!!(r.docs[d]||v); });
    if(x.review&&!(r.review||{}).state&&!(r.review||{}).score) r.review=x.review;
    if(!r.srcs.includes(sh.sn)) r.srcs.push(sh.sn); recs.set(x.key,r); }));
  const KM=devKeyMap(), old={has:k=>KM.has(k)};
  const list=[...recs.values()].map(r=>{ r.stage=r.del?'삭제':r.done?'개발 완료':DEV_DOCS.some(([d])=>r.docs[d])?'개발 중':'미착수'; r.exist=old.has(r.key); if(r.srcs.length===1) only[r.srcs[0]]=(only[r.srcs[0]]||0)+1; return r; });
  return {list,only}; }
function devApplyPend(){ const P=S.ui.devPend, D=kitDB(), b=curBiz(), M=devKeyMap(), goneK=new Set(devGone().filter(x=>!M.has(x.key)).map(x=>x.key)), done=new Map(); let add=0, up=0, skip=0;
  devMerge(P).list.forEach(r0=>{ if(goneK.has(r0.key)){ skip++; return; } const r={...r0}; delete r.exist; delete r.done; delete r.del; const o=M.get(r.key);
    if(o){ r.key=o.key; r.name=o.name; if(o.aliasKeys) r.aliasKeys=o.aliasKeys; if(o.infoEdit){ (o.infoKeys||['univ','field']).forEach(f=>r[f]=o[f]); r.infoEdit=true; r.infoKeys=o.infoKeys; } if(o.nameEdit) r.nameEdit=true;
      /* 화면에서 직접 고친 단계·자료·비고는 그대로 둠 */
      if(o.stageEdit){ r.stage=o.stage; r.stageEdit=true; }
      if(o.docEdit){ r.docs={...r.docs,...o.docEdit}; r.docEdit=o.docEdit; }
      if(o.memo) r.memo=o.memo; }
    const prev=done.get(r.key);
    if(prev){ /* 파일의 여러 줄(예전 이름 · 새 이름)이 한 프로그램으로 모이면 합침 */
      DEV_DOCS.forEach(([d])=>{ if(!(prev.docEdit&&d in prev.docEdit)) prev.docs[d]=!!(prev.docs[d]||(r.docs||{})[d]); });
      ['univ','field','grade','year','liaison','type','dev','term','note'].forEach(f=>{ if(!prev[f]&&r[f]) prev[f]=r[f]; });
      if(!prev.stageEdit&&(DEV_RANK[r.stage]||0)>(DEV_RANK[prev.stage]||0)) prev.stage=r.stage; return; }
    if(o) up++; else add++;
    D.dev=D.dev.filter(x=>!(x.biz===b&&x.key===r.key)); const nr={...r,biz:b}; D.dev.push(nr); done.set(r.key,nr); kitTouch('dev',r.key); });
  S.ui.devPend=null; return {add,up,skip}; }

/* ----- 화면 ----- */
/* 이미 올린 품목 중 도서로 보이는 것을 도서로 (관리자가 품목을 직접 바꾼 것은 그대로) */
function kitAutoFix(){ const b=curBiz(), F=S.ui.kitFixed||(S.ui.kitFixed={}); if(F[b]) return; F[b]=1;
  kitItems().forEach(x=>{ if(x.catEdit||x.cat==='도서'||x.cat==='활동지') return; if(kitIsBook(x.name,[x.spec,x.note,x.comp].join(' '),x.link,x.unit)){ x.cat='도서'; if(!x.unit||x.unit==='개') x.unit='권'; kitTouch('kit',x.pk); } }); }
