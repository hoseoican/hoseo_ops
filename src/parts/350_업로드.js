/* ---------- 업로드 ---------- */
/* 늘봄허브 「My 프로그램 모집 현황」 내려받기: 프로그램 × 신청 × 계약(학급) 구조
   신청취소는 빼고, 매칭확정은 계약정보(학급별 일정·학년·인원), 신청완료는 신청 내용(학급수만큼)으로 학급을 만듦 */
function hubTime(s){ const L=String(s||'').split(/\/|\n/).map(x=>x.trim()).filter(Boolean).map(x=>{ const m=x.match(/([월화수목금토일])\s*:\s*(\d{1,2}:\d{2})\s*~\s*(\d{1,2}:\d{2})/); return m?{d:m[1],t:m[2]+'~'+m[3]}:null; }).filter(Boolean);
  const ds=[...new Set(L.map(x=>x.d))], ts=[...new Set(L.map(x=>x.t))]; return {days:ds.join(','),time:ts[0]||'',multi:ts.length>1?L.map(x=>`${x.d} ${x.t}`).join(', '):''}; }
function hubGrade(s){ const n=[...new Set((String(s||'').match(/\d/g)||[]).map(Number))].sort((a,b)=>a-b); if(!n.length) return String(s||'').trim(); const run=n.every((v,i)=>!i||v===n[i-1]+1); return n.length===1?`${n[0]}학년`:run?`${n[0]}~${n[n.length-1]}학년`:n.join('·')+'학년'; }
function hubPhones(s){ const t=String(s||''), a=(t.match(/(?<!휴대)전화번호\s*:\s*([\d\-]+)/)||[])[1]||'', b=(t.match(/휴대전화번호\s*:\s*([\d\-]+)/)||[])[1]||''; return {phone:a,mobile:b}; }
function parseHub(A,name){
  const hi=A.findIndex(r=>r.some(c=>hKey(c)==='신청번호')&&r.some(c=>hKey(c)==='프로그램번호')); if(hi<0) return null;
  const H=A[hi].map(hKey), H2=(A[hi+1]||[]).map(hKey), noI=H.indexOf('no'), after=(k,from)=>{ for(let i=from||0;i<H.length;i++) if(H[i]===k) return i; return -1; };
  const C={pno:after('프로그램번호'),center:after('상위기관'),cls:after('분류'),prog:after('프로그램명'),org:after('운영기관'),per:after('프로그램운영기간'),
    appNo:after('신청번호',noI),appAt:after('신청일시',noI),kind:after('구분',noI),sch:after('학교',noI),addr:after('주소',noI),tel:after('전화번호',noI),sido:after('시도교육청',noI),edu:after('교육지원청',noI),island:after('도서벽지여부',noI),
    type:after('운영유형',noI),reqN:after('신청인원',noI),reqStu:after('신청인원',noI)+1,reqSes:after('운영차시',noI),reqSch:after('세부일정',noI),room:after('장소',noI),contact:after('담당자연락처',noI),req:after('요청사항',noI),st:after('상태',noI+5)};
  const k0=H.indexOf('계약정보'); const sub=k=>{ for(let i=Math.max(0,k0);i<H2.length;i++) if(H2[i]===k) return i; return -1; };
  const K={type:sub('운영유형'),n:sub('운영학급'),grade:sub('대상학년'),stu:sub('학급당학생수'),s:sub('운영기간'),e:sub('운영기간')+1,tot:sub('총차시'),sch:sub('세부일정'),cost:sub('비용'),note:sub('비고')};
  const apps=[]; let cur=null, cancel=0;
  for(const r of A.slice(hi+2)){ const g=i=>i>=0?String(r[i]??'').trim():'';
    const hasK=K.s>=0&&g(K.s);
    if(g(C.appNo)){ cur={r,K:[]}; apps.push(cur); if(hasK) cur.K.push(r); }
    else if(cur&&hasK) cur.K.push(r); }
  /* 방학집중형 · 소외지역형은 늘봄허브 계정을 같이 씀: 프로그램명에 「[소외지역형]」이 붙으면 소외지역형, 없으면 방학집중형 신청 → 지금 사업 것만 올림(소외지역형은 이름의 꼬리표를 뗌) */
  const HUB_RURAL=/^\s*\[\s*소외지역형\s*\]\s*/, cb=curBiz(), bizCut=cb==='rural'?(n=>!HUB_RURAL.test(n)):cb==='vac'?(n=>HUB_RURAL.test(n)):null;
  const out=[], info={apps:0,matched:0,applied:0,cancel:0,classes:0,other:0,otherBiz:cb==='rural'?'방학집중형':cb==='vac'?'소외지역형':''};
  apps.forEach(a=>{ const r=a.r, g=i=>i>=0?String(r[i]??'').trim():'', st=g(C.st);
    if(bizCut&&bizCut(g(C.prog))){ info.other++; return; }
    if(/취소/.test(st)){ info.cancel++; return; }
    info.apps++; if(/매칭확정/.test(st)) info.matched++; else info.applied++;
    const pn=cb==='rural'?g(C.prog).replace(HUB_RURAL,''):g(C.prog);
    const ph=hubPhones(g(C.contact)), addr=g(C.addr), sgg=(addr.split(/\s+/)[1]||''), field=(g(C.cls).split('>')[0]||'').replace(/·/g,'/');
    const hub={appNo:g(C.appNo),progNo:g(C.pno),appAt:g(C.appAt),status:st,kind:g(C.kind),center:g(C.center),org:g(C.org),type:g(C.type),sido:g(C.sido),sigungu:sgg,edu:g(C.edu),island:/^y/i.test(g(C.island)),tel:g(C.tel),req:g(C.req),period:g(C.per)};
    const ex=c=>({hub:{...hub,...c},out:!!hub.kind&&hub.kind!=='학교',addr,field,contact:{phone:ph.phone||hub.tel,mobile:ph.mobile}});
    const region=hub.sido&&!/충청남도|충남/.test(hub.sido)?hub.sido.replace(/광역시|특별시|특별자치시|도$/,''):(hub.edu||sgg.replace(/[시군구]$/,''));
    if(a.K.length) a.K.forEach(k=>{ const gk=i=>i>=0?String(k[i]??'').trim():'', T=hubTime(gk(K.sch)); const n=Math.max(1,+gk(K.n)||1);
      for(let j=0;j<n;j++){ out.push([g(C.appNo),region,g(C.sch),pn,gk(K.s),gk(K.e),hubGrade(gk(K.grade)),T.time,T.days,+gk(K.tot)||0,+gk(K.stu)||0,g(C.room),[g(C.req),gk(K.note),T.multi?'요일별 시간: '+T.multi:''].filter(Boolean).join(' / '),ex({type:gk(K.type)||hub.type,cost:gk(K.cost),contract:true})]); info.classes++; } });
    else { const T=hubTime(g(C.reqSch)), n=Math.max(1,+g(C.reqN)||1);
      for(let j=0;j<n;j++){ out.push([g(C.appNo),region,g(C.sch),pn,'','','',T.time,T.days,+g(C.reqSes)||0,+g(C.reqStu)||0,g(C.room),[g(C.req),T.multi?'요일별 시간: '+T.multi:''].filter(Boolean).join(' / '),ex({contract:false})]); info.classes++; } } });
  if(!out.length) throw new Error(info.other&&!info.apps&&!info.cancel?`이 목록에는 ${bizOf(cb).name} 신청이 없습니다. (${info.otherBiz} 신청 ${info.other}건만 있음 · 프로그램명의 [소외지역형] 표시로 나눔)`:'늘봄허브 목록에서 학급을 만들 신청을 찾지 못했습니다(모두 신청취소이거나 신청이 없음).');
  return {file:name,rows:out,out:false,hub:true,mixed:true,info};
}
function parseUpload(buf,name,out){
  const wb=XLSX.read(buf,{type:'array'}), ws=wb.Sheets[wb.SheetNames[0]];
  const A=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''});
  if(curBiz()!=='anchor'){ const H=parseHub(A,name); if(H) return H; }
  /* 학교밖: 「신청기관명」「기관명」「시설명」「센터명」 등 (「운영기관」은 대학이라 제외) */
  const isSch=c=>{ const k=String(c).replace(/\s/g,''); return out?(/^(학교명|기관|기관명|시설명|센터명)$/.test(k)||/(신청|이용|참여)?기관명$|시설명$|센터명$/.test(k)):k==='학교명'; };
  const hi=A.findIndex(r=>r.some(isSch)); if(hi<0) throw new Error(out?'"기관명"(또는 시설명·센터명·학교명) 머리글을 찾지 못했습니다. 학교밖 운영현황 파일이 맞는지 확인해 주세요.':'"학교명" 머리글을 찾지 못했습니다. 교육청 목록 파일이 맞는지 확인해 주세요.');
  const h1=A[hi].map(c=>String(c).replace(/\s/g,'')), h2=(A[hi+1]||[]).map(c=>String(c).replace(/\s/g,''));
  /* 둘째 머리글 줄이 있을 때만 씀(학교밖 목록은 바로 다음 줄이 데이터인 경우가 많고, 「○○지역아동센터」가 「지역」 열로 잡히면 안 됨) */
  const h2ok=!out||((A[hi+1]||[]).some(c=>/강좌|프로그램|시작|마지막|종료|요일|시간|학년|차시|인원/.test(String(c)))&&!(A[hi+1]||[]).some(c=>typeof c==='number'||c instanceof Date));
  const col=(...keys)=>{ for(const k of keys){ let i=h2ok?h2.findIndex(c=>c.includes(k)):-1; if(i>=0) return i; i=h1.findIndex(c=>c.includes(k)); if(i>=0) return i; } return -1; }; /* 학교밖 목록은 머리글 한 줄(다음 줄은 기관 이름이라 「지역아동센터」가 「지역」으로 잡히던 문제) */
  const C={no:col('순'),reg:col('지역'),org:out?col('운영기관','운영대학'):-1,mgr:out?col('담당자'):-1,tel:out?col('연락처','전화'):-1,sch:out?col('신청기관명','기관명','시설명','센터명','학교명'):col('학교명'),prog:col('강좌명','프로그램'),s:col('시작일'),e:col('마지막일','종료일'),g:col('학년'),t:col('시간'),d:col('요일'),tot:col('총차시','차시'),exp:col('참여인원','인원'),room:col('운영장소','장소'),note:col('비고')};
  const miss=['sch','prog','s','e','t','d'].filter(k=>C[k]<0); if(miss.length) throw new Error('필요한 열을 찾지 못했습니다: '+miss.join(', '));
  const OUT=out, start=h2.some(c=>/강좌명|시작일|마지막일|종료일|학년|시간|요일|차시|인원|장소/.test(c))?hi+2:hi+1; out=[];
  for(const r of A.slice(start)){ if(!String(r[C.sch]).trim()||/예시/.test(String(r[C.sch])+String(r[C.no]??''))) continue;
    const note=C.note>=0? r.slice(C.note).map(x=>String(x).trim()).filter(Boolean).join(' / ') : '';
    const ex=OUT?{out:true,org:C.org>=0?(orgByName(String(r[C.org]).trim())||String(r[C.org]).trim()):'',contact:{name:C.mgr>=0?String(r[C.mgr]).trim():'',mobile:C.tel>=0?String(r[C.tel]).trim():''}}:undefined;
    out.push([r[C.no],r[C.reg],r[C.sch],r[C.prog],r[C.s],r[C.e],C.g>=0?r[C.g]:'',r[C.t],r[C.d],r[C.tot],r[C.exp],r[C.room],note,...(ex?[ex]:[])]); }
  return {file:name,rows:out,out:!!OUT};
}

/* ---------- 이벤트 ---------- */
let toastT; function toast(t){ let el=document.querySelector('.toast'); if(!el){el=document.createElement('div');el.className='toast';el.setAttribute('role','status');document.body.appendChild(el);} el.textContent=t; clearTimeout(toastT); toastT=setTimeout(()=>el.remove(),2800); }
const R = id => S.rows.find(x=>x.id===id);
const curProg = () => S.programs.find(p=>p.key===S.ui.condEdit);
function afterCondChange(p){ S.rows.filter(r=>r.prog===p.key).forEach(r=>{ const cs=condState(r);
  if(r.status==='blocked'&&cs.ok) r.status='confirmed';
  else if(['confirmed','proposed','change','fixed','recruit'].includes(r.status)&&cs.unmet) r.status='blocked'; }); }
