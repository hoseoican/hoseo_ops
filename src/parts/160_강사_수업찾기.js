/* ---------- 강사 화면: 수업 찾기 (학급이 많아도 고르기 쉽게: 조건 찾기 · 목록 비교 · 수업일 달력 · 관심 수업 비교) ---------- */
const TBANDS=[['early','9시 전',0,540],['am','9~12시',540,720],['pm','12~15시',720,900],['late','15시 이후',900,1440]];
const TSORTS=[['start','시작일 빠른 순'],['few','미신청 · 보통 수업 먼저'],['school','학교 이름 순 (학교별로 묶기)'],['time','시작 시각 빠른 순'],['many','수업 횟수 많은 순']];
const dnum = d => Math.round(Date.parse(d)/864e5);
const nextMonth = m => { const [y,mo]=m.split('-').map(Number); return mo===12?`${y+1}-01`:`${y}-${String(mo+1).padStart(2,'0')}`; };
function tF(){ const f=S.ui.tf=S.ui.tf||{}; const d={q:'',orgs:[],fields:[],progs:[],regions:[],dows:[],bands:[],from:'',to:'',hideClash:true,starOnly:false,mine:'',need:'',sort:'start',view:'list',open:false};
  Object.keys(d).forEach(k=>{ if(f[k]==null) f[k]=d[k]; }); return f; }
function tStars(){ const id=S.ui.teacher||''; if(S.ui.tStarFor!==id){ let a=[]; try{ a=JSON.parse(localStorage.getItem('anc_star_'+id)||'[]'); }catch(_){} S.ui.tStar=Array.isArray(a)?a:[]; S.ui.tStarFor=id; } return S.ui.tStar; }
function tStarToggle(id){ const a=tStars(), i=a.indexOf(id); if(i>=0) a.splice(i,1); else a.push(id); try{ localStorage.setItem('anc_star_'+S.ui.teacher,JSON.stringify(a)); }catch(_){} }
/* 학급별 신청 현황(인원만, 이름은 안 보임): 마감 때 신청자 없는 학급이 남지 않도록 강사에게 공개 */
/* 신청 정도(인원은 감춤): 0 미신청 · 1 보통(1~5명) · 2 과밀(6명 이상). 서버가 강사에게는 appLv만 보냄 */
const APP_LV = [['미신청','lv0','아직 신청한 강사가 없습니다'],['보통','lv1','신청이 보통 수준입니다'],['과밀','lv2','신청이 많이 몰린 수업입니다']];
const appLvOf = r => r.appLv!=null?r.appLv:(n=>n===0?0:n<=5?1:2)((r.apps||[]).length);
const appBadge = lv => `<span class="appn ${APP_LV[lv][1]}" title="${APP_LV[lv][2]}"><i></i>${APP_LV[lv][0]}</span>`;
function tJob(r,t){ const d=classDays(r);
  return {r,d,n:d.length,cl:teacherClash(t.id,r),ap:r.apps.find(a=>a.tid===t.id),apps:appLvOf(r),req:reqList(r),
    notes:teacherNotes(r).filter(g=>g.cat!=='강사 배치 요청').reduce((n,g)=>n+g.items.length,0),
    band:(TBANDS.find(b=>r.ts>=b[2]&&r.ts<b[3])||TBANDS[1])[0]}; }
/* 강사 화면 사업 탭: 고른 사업의 신청 기간·안내를 적용 */
const tMulti = () => (S.bizInfo||[]).length>1;
const tInBiz = r => !tMulti()||rowBiz(r)===curBiz();
function tBizApply(){ const L=S.bizInfo||[]; if(!L.length) return; if(!L.some(x=>x.k===S.ui.tBiz)) S.ui.tBiz=L[0].k; const I=L.find(x=>x.k===S.ui.tBiz); S.applyWin=I.applyWin||{}; S.applyWinOrg=I.applyWinOrg||{}; S.asstWin=I.asstWin||{}; S.ops={...S.ops,...(I.ops||{})}; if(I.recruitLink) S.recruitLink=I.recruitLink; S.ctxSeason=I.season; }
const bzShort = s => String(s||'').replace(/^초등방과후\s*[(（](.+)[)）]$/,'$1');
/* 사업 탭(11.474): 밑줄 탭 + 사업 색 점 + 모집 수. 수업 신청 · 보조강사 모집 화면에만 나옴. 왼쪽 · 오른쪽 화살표로 옮김(450 keydown) */
function tBizTabs(t){ const L=S.bizInfo||[]; if(L.length<2) return ''; const cur=curBiz();
  const n=k=>tLive().filter(r=>rowBiz(r)===k&&(tRoleA()?(asOk(r)&&r.aOpen&&fi(r)!==t.id):r.status==='recruit')).length;
  return `<div class="tbz" role="tablist" aria-label="사업">${L.map(x=>{ const on=x.k===cur, c=n(x.k); return `<button type="button" role="tab" aria-selected="${on}" tabindex="${on?0:-1}" class="tbz-t ${bzCls(x.k)}${on?' on':''}" data-act="tbiz" data-v="${esc(x.k)}" title="${esc(x.name)}${x.seasonName?' · '+esc(x.seasonName):''}"><i class="tbz-d" aria-hidden="true"></i><span class="tbz-n">${esc(bzShort(x.name))}</span><span class="tbz-c">${c}<span class="sr-only">개 모집 중</span></span></button>`; }).join('')}</div>`; }
/* 사업별 색: 앵커늘봄 버건디, 그 밖의 사업은 목록 순서대로 파랑·초록·갈색 (강사 화면 탭·칩·목록 줄·문의 안내 공통) */
const bzIdx = k => { if(!k||k==='anchor') return 0; const L=(S.bizInfo&&S.bizInfo.length?S.bizInfo:bizListC()).map(b=>b.k).filter(x=>x!=='anchor'); const i=L.indexOf(k); return Math.min((i<0?0:i)+1,3); };
const bzCls = k => 'bz'+bzIdx(k);
const tBizChip = r => tMulti()?`<span class="chip bzchip ${bzCls(rowBiz(r))}">${esc(bzShort(r.bizName||bizOf(rowBiz(r)).name))}</span> `:'';
/* 사업 색 점(11.479): 사업이 둘 이상인 강사만. 화면 읽기에는 사업 이름 */
const tBizDot = r => tMulti()?`<i class="tbz-d ${bzCls(rowBiz(r))}" aria-hidden="true"></i><span class="sr-only">${esc(bzShort(r.bizName||bizOf(rowBiz(r)).name))} </span>`:'';
function tJobs(t,anyBiz){ return tLive().filter(r=>(anyBiz||tInBiz(r))&&r.status==='recruit'&&!(applyState(r).w.onlyOpen&&r.inst&&!r.apps.some(a=>a.tid===t.id))).map(r=>tJob(r,t)); }
function tMatch(j,f){ const r=j.r;
  if(f.orgs.length&&!f.orgs.includes(orgOfRow(r))) return false;
  if(f.q){ const s=[r.school,prog(r.prog).name,r.region,clsName(r),r.grade,orgOfRow(r),orgShort(orgOfRow(r))].join(' ').toLowerCase(); if(!f.q.toLowerCase().split(/\s+/).filter(Boolean).every(w=>s.includes(w))) return false; }
  if(f.fields.length&&!f.fields.includes(prog(r.prog).field||'기타')) return false;
  if(f.progs.length&&!f.progs.includes(r.prog)) return false;
  if(f.regions.length&&!f.regions.includes(rgKey(r)||'__none')) return false;
  if(f.dows.length&&!r.days.every(x=>f.dows.includes(x))) return false;
  if(f.bands.length&&!f.bands.includes(j.band)) return false;
  if(f.from&&r.start<f.from) return false;
  if(f.to&&r.end>f.to) return false;
  if(f.hideClash&&j.cl.length&&!j.ap) return false;
  if(f.starOnly&&!tStars().includes(r.id)) return false;
  if(f.need!==''&&f.need!=null&&String(j.apps)!==String(f.need)) return false;
  return true; }
function tSort(js,k){ const sc=(a,b)=>a.r.school.localeCompare(b.r.school,'ko')||clsName(a.r).localeCompare(clsName(b.r),'ko');
  const by={start:(a,b)=>a.r.start.localeCompare(b.r.start)||a.r.ts-b.r.ts||sc(a,b), school:(a,b)=>sc(a,b)||a.r.start.localeCompare(b.r.start),
    time:(a,b)=>a.r.ts-b.r.ts||a.r.start.localeCompare(b.r.start)||sc(a,b), few:(a,b)=>a.apps-b.apps||a.r.start.localeCompare(b.r.start)||sc(a,b) /* apps = 신청 정도(0~2) */, many:(a,b)=>b.n-a.n||sc(a,b)};
  return js.sort(by[k]||by.start); }
function tRange(rs){ let lo='',hi=''; rs.forEach(r=>{ if(r.start&&(!lo||r.start<lo)) lo=r.start; if(r.end&&(!hi||r.end>hi)) hi=r.end; }); return lo&&hi?{lo,hi,n:dnum(hi)-dnum(lo)+1}:null; }
const dowDots = days => `<span class="dows" role="img" aria-label="${daysTxt(days)}">${[1,2,3,4,5].map(d=>`<i class="${days.includes(d)?'on':''}">${DOWS[d]}</i>`).join('')}</span>`;
const clashTxt = cl => `이미 ${cl.map(o=>`${o.mine?'배정된':'신청한'} ${esc(shortSch(o.x.school))} ${esc(clsName(o.x))} 수업(${o.days.slice(0,3).map(md).join(', ')}${o.days.length>3?` 외 ${o.days.length-3}일`:''})`).join(', ')}과 시간이 겹칩니다.`;
function tActive(f){ const out=[], P=k=>prog(k)?.name||k;
  if(f.q) out.push(['q','',`검색: ${f.q}`]);
  f.orgs.forEach(v=>out.push(['orgs',v,`운영 대학: ${orgShort(v)}`]));
  f.fields.forEach(v=>out.push(['fields',v,`분야: ${v}`]));
  f.progs.forEach(v=>out.push(['progs',v,P(v)])); f.regions.forEach(v=>out.push(['regions',v,v==='__none'?'지역 미상':v]));
  if(f.dows.length) out.push(['dows','*',`${f.dows.slice().sort().map(d=>DOWS[d]).join('·')}요일에만 수업`]);
  f.bands.forEach(v=>out.push(['bands',v,`시작 ${TBANDS.find(b=>b[0]===v)[1]}`]));
  if(f.from) out.push(['from','',`${md(f.from)}부터`]); if(f.to) out.push(['to','',`${md(f.to)}까지`]);
  if(f.starOnly) out.push(['starOnly','','관심 수업만']);
  if(f.need!==''&&f.need!=null) out.push(['need','',`신청 현황: ${APP_LV[+f.need][0]}`]);
  return out; }
const T_KINDS=['학부생 강사','대학원생 강사','전문강사'];
const T_KIND_DESC={'학부생 강사':'대학(학부) 재학 중, 강사 활동은 학업과 병행','대학원생 강사':'대학원 재학 중','전문강사':'교육·강의 활동을 주로 함 (늦게 대학에 진학해 재학 중이어도 해당)'};
const T_KIND_OLD={'대학생':'학부생 강사','대학원생':'대학원생 강사'};
const tKind = t => T_KIND_OLD[t.kind]||t.kind||'';
/* 신규 학생 강사: 학부생 강사이면서 교육 경력 1년 이하 → 배치 때 참고 표시 */
const T_NEW_YEARS=1;
const tNewStudent = t => tKind(t)==='학부생 강사'&&t.years!=null&&t.years!==''&&+t.years<=T_NEW_YEARS;
const tKindTxt = t => [tKind(t), t.years!=null&&t.years!==''?`경력 ${t.years}년`:''].filter(Boolean).join(' · ');
/* 경력 강사로 볼지: 강사 명단의 경력 표시 또는 교육 경력 3년 이상 */
const T_EXP_YEARS=3;
const tExp = t => !!t.senior || (t.years!=null&&t.years!==''&&+t.years>=T_EXP_YEARS);
/* 대체 강의 기록: 학급 상세에서 운영자가 남긴 기록을 강사별로 셈 (강사 화면에는 보내지 않음) */
/* 배치 후 강사가 직접 취소한 횟수 (운영기관이 취소한 것은 빼고 셈) */
const cancelCount = tid => S.rows.reduce((n,r)=>n+(r.instCancels||[]).filter(x=>x.tid===tid&&x.by!=='운영기관').length,0);
const subCount = tid => S.rows.reduce((n,r)=>n+(r.subLog||[]).filter(x=>x.tid===tid).length,0);
/* 소속 업체 칩: 5글자 이상이면 흔한 꼬리말(교육협동조합 · 주식회사 등)을 떼고 앞 3~4글자로. 전체 이름은 마우스를 올리면 */
const vendorShort = v => { v=String(v||'').replace(/\(주\)|㈜|주식회사|\s/g,'').trim(); if(v.length<5) return v; const c=v.replace(/(사회적)?(교육)?(협동조합|연구소|센터|아카데미|컴퍼니)$/,''); return c.length>=2&&c.length<=4?c:v.slice(0,4); };
const vendorIdx = v => { let h=0; for(const ch of String(v||'')) h=(h*31+ch.charCodeAt(0))%997; return h%6; };
const vendorChip = t => t&&t.vendor?`<span class="vdchip vd${vendorIdx(t.vendor)}" title="소속 업체 · ${esc(t.vendor)}">${esc(vendorShort(t.vendor))}</span> `:'';
/* 면접 불합격(면접 점수 평균 70점 미만으로 명단에 등록 · 강사 로그인 불가): 관리자 화면에만 */
const tFailChip = t => t&&t.ivFail&&S.ui.role==='admin'?`<span class="chip bad" title="${esc(['면접 평균 '+t.ivFail.avg+'점',t.ivFail.org?orgShort(t.ivFail.org):'',t.ivFail.date||''].filter(Boolean).join(' · '))} · 강사 로그인 불가">면접 불합격</span> `:'';
const tBanChip = t => tFailChip(t)+(t&&t.ban&&S.ui.role==='admin'?`<span class="chip bad" title="민원 관리 대장 · ${esc([t.ban.why,t.ban.org?orgShort(t.ban.org):'',String(t.ban.at||'').slice(0,10)].filter(Boolean).join(' · '))} · 관리자에게만 보임">배치 제한</span> `:'');
/* 타기관 강사(11.483): 소속 기관(업체)이 있으면 「타기관 강사」 대신 소속 기관명을 보임 (업체 칩과 겹치지 않게 하나로) */
const tVdKind = t => !!(t&&t.vendor&&tKind(t)==='타기관 강사');
const tKindTxtV = t => tVdKind(t)?[String(t.vendor).trim(),t.years!=null&&t.years!==''?`경력 ${t.years}년`:''].filter(Boolean).join(' · '):tKindTxt(t);
const tKindChip = t => `${tBanChip(t)}${tVdKind(t)?'':vendorChip(t)}${t.asstOnly?`<span class="chip info" title="${esc(t.src||'보조강사 가입')} · ${esc(t.joinedAt||'')}">보조강사</span> `:''}${t.asstOnly&&t.job?`<span class="chip" title="${esc(asstJobTxt(t))}">${esc(asstJobTxt(t))}</span> `:''}${carTxt(t)?`<span class="chip ${t.car==='yes'?'ok':''}">${carTxt(t)}</span> `:''}${tKindTxtV(t)&&!(t.asstOnly&&t.job)?`<span class="${tVdKind(t)?`vdchip vd${vendorIdx(t.vendor)}`:'chip'}"${tVdKind(t)?` title="소속 기관 · ${esc(t.vendor)}"`:''}>${esc(tKindTxtV(t))}</span>`:''}${tNewStudent(t)?' <span class="chip warn" title="학부생 강사이면서 교육 경력 '+T_NEW_YEARS+'년 이하">신규 학생 강사</span>':''}`;
/* 강사 사용 매뉴얼: 운영 담당자 설정(S.ops.manual 링크)이 있으면 강사가 처음 한 번(또는 「다시 확인 받기」 뒤 다시) 확인해야 신청 가능 */
const manualUrl = () => { const u=String((S.ops||{}).manual||'').trim(); return /^https?:/i.test(u)?u:''; };
/* 매뉴얼 링크에서 미리보기 · 다운로드 주소를 만듦 (구글 드라이브 파일 / 구글 문서·슬라이드). 다운로드 주소는 링크에서 자동으로 만듦(11.432부터 따로 넣는 칸 없음) */
/* 기관 담당자 사용 매뉴얼: 기준정보 「기관 담당자 매뉴얼 링크」, 비우면 앵커늘봄 기본 매뉴얼 */
const INST_MAN_DEF = 'https://drive.google.com/file/d/1Z_2yWSjVT8InhPlkZKNXw_pyPC1DL89S/view';
const instManualUrl = () => { const u=String((S.ops||{}).instManual||'').trim(); return /^https?:/i.test(u)?u:(curBiz()==='anchor'?INST_MAN_DEF:''); };
const instManBox = () => { const u=instManualUrl(); if(!u) return ''; const L=manualLinks(u,'');
  return `<div class="manbar"><div><b>기관 담당자 사용 매뉴얼</b></div><div class="row" style="gap:6px"><a class="btn sm pri" href="${esc(L.view)}" target="_blank" rel="noopener">매뉴얼 보기 ${ico('ext')}</a>${L.dl?`<a class="btn sm" href="${esc(L.dl)}" target="_blank" rel="noopener" download>다운로드 ${ico('down')}</a>`:''}</div></div>`; };
function manualLinks(u0,dl0){ const u=u0||manualUrl(); if(!u) return null; const dlx=String(dl0||'').trim(), own=/^https?:/i.test(dlx)?dlx:'';
  let m=/drive\.google\.com/.test(u)&&(u.match(/\/file\/d\/([\w-]+)/)||u.match(/[?&]id=([\w-]+)/));
  if(m) return {view:`https://drive.google.com/file/d/${m[1]}/view`, dl:own||`https://drive.google.com/uc?export=download&id=${m[1]}`};
  m=u.match(/docs\.google\.com\/(document|presentation|spreadsheets)\/d\/([\w-]+)/);
  if(m) return {view:`https://docs.google.com/${m[1]}/d/${m[2]}/preview`, dl:own||`https://docs.google.com/${m[1]}/d/${m[2]}/export?format=${m[1]==='spreadsheets'?'xlsx':'pdf'}`};
  return {view:u, dl:own}; }
const manualNeed = t => !!manualUrl() && (!t.manualAt || (!!(S.ops||{}).manualRev && t.manualRev!==S.ops.manualRev));
const tNeed = t => { const A=tRoleA(); return {manual:manualNeed(t),email:!String(t.email||'').trim(), fields:!A&&!(t.progs||[]).length&&!(t.fields||[]).length, kind:!A&&!T_KINDS.includes(tKind(t)), years:t.years==null||t.years==='', car:A&&t.car!=='yes'&&t.car!=='no'}; };
/* 보조강사 가입 규칙 (서버 asstSignup과 같음) */
const ASST_JOBS=['대학생','대학원생','전문강사','일반인'], ASST_FIELDS=['창의과학','문화예술','체육','학교적응정서','기후환경','인문사회','교과교육'], ASST_REGIONS=['천안','아산','당진','홍성','공주','예산','대전','세종','기타'];
const mobileOk = v => /^010\d{8}$/.test(digits(v));
const mailOk = v => /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(String(v||'').trim());
const asstJobTxt = t => !t||!t.job?'':t.job+((t.job==='대학생'||t.job==='대학원생')&&t.jobSchool?` · ${t.jobSchool} ${t.jobMajor||''}`:t.job==='전문강사'&&(t.jobFields||[]).length?` · ${t.jobFields.join(', ')}`:t.job==='일반인'&&t.jobEtc?` · ${t.jobEtc}`:'');
const carTxt = t => t&&t.car==='yes'?'차량 가능':t&&t.car==='no'?'차량 없음':'';
