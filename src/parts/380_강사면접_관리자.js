/* ===== 강사 면접: 회차(면접 일정표) · 심사표 양식 · 신청자 =====
 * 한 기록 = {kind, id, org, ...}. kind: round 회차 · form 심사표 양식 · app 면접 신청
 * round {title, place, from, to, open, fid, days:[{d:'2027-01-15', sp:'10:00-12:00, 13:00-17:00'}], off:{'2027-01-15 10:30':1}, sms}
 * form {name, items:[{no, t 구분, d 평가 내용, lv:[[10,'설명'],...], qs:['예시 질문']}]}
 * app {rid, slot '날짜 시각', name, phone, email, region, mode slot(시간 선택)·local(지역 연수 때 면접), field, years, tid 기존 강사, status, at, sent, re, n, ack, note}
 * 면접 10분 + 교대 · 점수 정리 5분 = 15분 칸, 한 칸에 1명. 호서대 계정은 모든 대학 기록, 대학 계정은 자기 대학 기록만 */
const IV_STEP = 15, IV_LEN = 10;
const IV_ST = [['applied','신청 접수','g'],['sent','참석 회신 대기','w'],['ok','참석 확정','ok'],['chg','강사 변경 요청','bad'],['wait','지역 면접 대기','g'],['pool','면접 대기','g'],['done','면접 완료','p'],['noshow','불참','bad'],['cancel','신청 취소','g'],['pass','합격','ok'],['hold','보류','w'],['fail','불합격','bad'],['kept','기존 점수로 등록 완료','ok']];
const ivSt = k => IV_ST.find(x=>x[0]===k)||IV_ST[0];
/* 11.436 신청자 탭 「상태」는 면접 전 상태만 고름. 면접 뒤(면접 완료 · 합격 · 보류 · 불합격)는 면접 평가 탭 평가 결과의 「결정」에서 */
const IV_ST_PRE = ['applied','sent','ok','chg','wait','pool','noshow','cancel'];
const IV_POST = {done:'면접 완료 · 결정 전',pass:'합격',hold:'보류',fail:'불합격',kept:'기존 점수로 등록 완료'};
/* 상태 바꾸기(한 번 더 묻기 포함). 묻는 창에서 취소하면 null */
function ivSetStatus(x,v){ if(!x||v===x.status) return null;
  const ask={cancel:'면접 신청을 취소할까요?',noshow:'불참으로 처리할까요?',fail:'불합격으로 처리할까요?'}[v]; if(ask&&!confirm(`${x.name} 님의 ${ask}`)) return null;
  if(v==='pass'&&!confirm(`${x.name} 님을 합격 처리할까요?\n${x.tid?'강사 명단의 기존 강사 기록에 면접 점수가 반영됩니다.':'강사 명단에 새로 등록되고 면접 점수가 반영됩니다.'}`)) return null;
  if(x.status==='pass'&&!confirm(`${x.name} 님의 합격을 「${v==='done'?'결정 전':ivSt(v)[1]}」(으)로 바꿀까요?\n이미 강사 명단에 등록된 기록은 지워지지 않습니다. 필요하면 강사 명단에서 정리해 주세요.`)) return null;
  const o={...x,status:v}; if(v==='ok'&&!o.ack) o.ack=now()+' (관리자)';
  return Promise.resolve(ivPut(o,`${x.name} · ${v==='done'?'결정 전':ivSt(v)[1]}`)); }
const IV_FORM_DEF = () => ({kind:'form',id:'ivf-anchor',name:'충남 앵커늘봄 강사 선발 심사표',items:[
  {no:'①',t:'기본 자격',d:'관련 전공 또는 자격 보유',lv:[[10,'전공 및 자격증 모두 보유'],[7,'전공 또는 자격증 중 하나 보유'],[5,'유관 분야 경력 있음'],[3,'관련성 낮은 전공/자격'],[1,'무관']],qs:['해당 분야와 관련된 전공이나 자격증을 보유하고 계신가요?','(주활동 분야가 전공과 다를 경우) 이를 보완하기 위해 어떻게 역량을 개발해오셨는지 말씀해 주시겠어요?']},
  {no:'②',t:'교육 경력',d:'관련 교육 경력',lv:[[10,'5년 이상'],[7,'3~4년'],[5,'1~2년'],[3,'1년 미만'],[1,'없음']],qs:['교육 현장에서의 경력은 어느 정도 있으신가요?','(교육 경력이 없으시다면) 앞으로 교육 역량을 키우기 위해 어떤 준비를 하실 계획이신가요?','다른 분야에서 교육 쪽으로 전환하게 된 계기와 준비 과정을 말씀해 주시겠어요?']},
  {no:'③',t:'사전 서류 완성도',d:'이력서 서류 충실도(제공 양식 사용 여부)',lv:[[10,'양식 사용, 내용 구성 우수'],[7,'양식 사용, 내용 전반 양호'],[5,'양식 사용, 내용 전반 미흡'],[3,'양식 미사용, 일부 내용 미기재'],[1,'이력서 파일 누락']],qs:['이력서에서 본인의 강점이나 주요 경험을 드러내기 위해 신경 쓴 부분이 있다면 무엇인가요?','작성 과정에서 어려웠던 점이나 보완하고 싶은 부분이 있다면 무엇인가요?']},
  {no:'④',t:'초등방과후 프로그램 이해도',d:'개념, 운영 구조, 교육 방향 이해',lv:[[10,'전반적 이해도 탁월'],[7,'이해도 높음'],[5,'기본 이해도'],[3,'부분적 이해'],[1,'이해 부족']],qs:['‘초등방과후 프로그램’의 운영 목적과 방향성에 대해 어떻게 이해하고 계신가요?','앵커늘봄 강사로서 자신의 역할은 무엇이라 생각하시나요?']},
  {no:'⑤',t:'아동 발달 이해',d:'학년군별 특성과 반응 예측 이해',lv:[[10,'이해도 높고 응답 유연'],[7,'질문 대응 적절'],[5,'평균 수준'],[3,'일부 이해 부족'],[1,'무관심']],qs:['초등 저학년(1~2학년)의 발달 특성은 어떤 점이 중요한가요? 수업 시 어떤 점을 유의해야 한다고 보시나요?','저학년 학생들이 수업에 몰입하지 못할 때, 어떻게 반응을 유도하거나 집중을 이끌어내시나요?']},
  {no:'⑥',t:'안전관리 점검 및 대응 역량',d:'안전 위험 요소 인식 및 비상상황, 귀가 지도 대응 계획',lv:[[10,'인식 명확, 비상·귀가지도 적극 대응'],[7,'기본 대응 가능, 귀가지도 협조 의지 있음'],[5,'인식 있음, 대응 방안 다소 부족'],[3,'대응 소극적, 설명 부족'],[1,'인식 부족, 협조 곤란']],qs:['학교에서 1학년 귀가 지도를 요청할 경우, 어떻게 대응하시겠습니까?','비상상황 발생 시 어떻게 대응하실 계획인가요?']},
  {no:'⑦',t:'소통 역량',d:'학생·교직원·보호자와 소통 태도',lv:[[10,'공감적이고 원활한 소통'],[7,'명확한 소통'],[5,'무난한 태도'],[3,'다소 단절적'],[1,'소통 곤란/거부']],qs:['연락(카카오톡, 전화 등)에 대해 평소 어떻게 대응하고 계신가요?','보호자나 교직원이 운영 방식에 대해 문의하거나 피드백을 줄 경우, 어떻게 응대하시겠습니까?']},
  {no:'⑧',t:'인성',d:'성실성, 책임감, 준비 태도',lv:[[10,'철저한 준비와 진정성'],[7,'성실하고 바른 태도'],[5,'기본 성실'],[3,'불안정하거나 미흡'],[1,'불성실']],qs:['본인의 수업 준비와 운영에서 가장 중요하게 여기는 점은 무엇인가요?','예상치 못한 상황에서 대응했던 사례가 있다면 말씀해 주세요.']},
  {no:'⑨',t:'문서 작성 협조도',d:'문서 작성 능력 정도, 협조 의지',lv:[[10,'문서 작성 능숙, 적극 협조 태도'],[7,'문서 작성 가능, 협조 의지 높음'],[5,'기본 작성 가능, 일부 보완 필요'],[3,'작성 소극적, 협조 태도 부족'],[1,'작성 미흡, 협조 곤란']],qs:['교육 활동 중 결과보고서나 수업일지 등을 직접 작성해본 경험이 있으신가요?','문서 제출 기한이나 양식 준수에 대해 어떻게 생각하시나요?','반복되거나 행정적인 서류 요청에도 협조가 가능하신가요?']},
  {no:'⑩',t:'교육의 중립성',d:'정치·종교·상업적 중립성 유지 의지',lv:[[10,'관련 인식이 높고 실천 경험 확실'],[7,'관련 인식이 명확, 실천 의지 있음'],[5,'기본적인 중립성 인식 보유'],[3,'관련 인식 부족 또는 편향 우려 있음'],[1,'중립성 결여 및 편향된 태도 있음']],qs:['교육에서 중립성을 유지하는 이유는 무엇이라고 생각하시나요?','중립성을 지키기 위해 수업에서 주의하는 점이 있다면?']}]});
const ivId = p => p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const ivMyOrg = () => S.adminOrg||MY_ORG;
const ivSee = o => !S.adminOrg||o.org===S.adminOrg;
function ivDB(){ return S.ivDB||(S.ivDB={list:[],loaded:false}); }
/* 서버에서 받은 면접 자료를 화면 자료로: sv = 기록마다 불러올 때의 판(upd) — 저장할 때 함께 보내 그 뒤에 강사가 바꿨는지 서버가 가림, at = 불러온 때 */
/* 예전에 띄어 쓴 이름(양 향 숙)은 화면 · 문자에서 붙여 씀(11.392). 신청 확인은 서버가 띄어쓰기를 무시하고 맞춰 봄 */
const ivTidy = o => { if(o&&o.kind==='app'&&o.name&&typeof ivqNm==='function') o.name=ivqNm(o.name); return o; };
const ivUse = d => { const L=((d&&d.list)||[]).map(ivTidy); S.ivDB={list:L,loaded:true,sv:Object.fromEntries(L.map(o=>[o.id,o.upd||''])),at:Date.now()}; };
/* 예전 서버(IV_SRV_PATCH 전)에서만: 저장 직전에 최신 자료를 다시 받아 옴. 예전 서버는 받은 기록으로 통째로 덮어쓰므로, 화면이 예전 자료면 강사가 그사이 고른 면접 시간이 지워짐
   → 최신 자료 위에 고칠 것만 얹어 보내 그 틈을 몇 초로 줄임. 새 서버는 서버가 가려 주므로 바로 진행 (모든 서버가 IV_SRV_PATCH 이상이 되면 이 함수는 지워도 됨) */
const ivFreshFirst = () => !kitOnGas()||ivPatchOn()?Promise.resolve():run('adminIvLoad',ADMIN_KEY).then(ivUse);
function ivLoad(fresh){ const D=ivDB(); if((D.loaded&&!fresh)||D.loading) return;
  if(!kitOnGas()){ if(!D.loaded){ S.ivDB={list:ivDemo(),loaded:true}; } return; }
  const t0=Date.now(); D.loading=true; D.t0=t0;
  setTimeout(()=>{ const X=ivDB(); if(X.loading&&X.t0===t0){ X.loading=false; if(!X.loaded){ X.loaded=true; X.list=X.list||[]; } X.err='서버가 30초 넘게 답하지 않습니다. 운영관리 Code.gs를 최신으로 배포했는지 확인하고 「다시 불러오기」를 눌러 주세요.'; render(); } },30000);
  run('adminIvLoad',ADMIN_KEY).then(d=>{ if(ivDB().t0!==t0&&ivDB().loaded&&!ivDB().loading) return; ivUse(d); bgRender(); })
    .catch(e=>{ const X=ivDB(); if(X.t0!==t0) return; X.loading=false; X.loaded=true; X.list=X.list||[]; X.err='면접 자료를 불러오지 못했습니다: '+(typeof errMsg==='function'?errMsg(e):String(e&&e.message||e)); render(); }); }
const ivAll = k => ivDB().list.filter(o=>o.kind===k&&ivSee(o));
const ivRounds = () => ivAll('round').sort((a,b)=>String(b.from||'').localeCompare(String(a.from||'')));
/* 저장해 둔 심사표의 예전 문항 이름(늘봄학교 이해도)을 초등방과후 프로그램 이해도로 */
const ivFormFix = f => { (f.items||[]).forEach(it=>{ if(it.t==='늘봄학교 이해도') it.t='초등방과후 프로그램 이해도'; it.qs=(it.qs||[]).map(q=>String(q).replace('‘늘봄학교’의 운영 목적','‘초등방과후 프로그램’의 운영 목적')); }); return f; };
const ivForms = () => { const L=ivAll('form'); L.forEach(ivFormFix); return L.length?L:[{...IV_FORM_DEF(),org:ivMyOrg()}]; };
const ivFind = id => ivDB().list.find(o=>o.id===id);
const ivFormOf = r => ivFind(r&&r.fid)||ivForms()[0];
const ivAppsOf = rid => ivAll('app').filter(a=>a.rid===rid);
/* 서버 버전이 v 이상인지 ('2026.12.10-1' 꼴: 연.월.일-차수). 서버 버전을 모르면 false */
const srvAtLeast = v => { const n=s=>String(s||'').split(/[.-]/).map(x=>+x||0), a=n(S.serverVer), b=n(v); if(a.length<3) return false; for(let i=0;i<Math.max(a.length,b.length);i++){ if((a[i]||0)!==(b[i]||0)) return (a[i]||0)>(b[i]||0); } return true; };
/* 이 버전부터 서버에 adminIvPatch(이력서 확인 쪽 칸만 고치기)가 있고, 시간을 고른 사람의 보완 요청이 강사 화면에 보임 */
const IV_SRV_PATCH = '2026.12.10-1';
const ivPatchOn = () => srvAtLeast(IV_SRV_PATCH);
/* 기록 전체 저장(회차 · 양식 · 상태 · 심사 점수 등). 이력서 확인 쪽 칸(등록 확인 · 보완 요청 · 안내 문자 표시)은 ivPatch 로 따로 고침
   → 새 서버에는 keepRes 를 알려, 이 저장이 그 칸을 화면의 예전 값으로 되돌리지 않게 함 */
function ivPut(recs,msg){ recs=[].concat(recs); const D=ivDB(), sv=D.sv||(D.sv={}), on=ivPatchOn();
  recs.forEach(o=>{ o.upd=now(); const i=D.list.findIndex(x=>x.id===o.id); if(i>=0) D.list[i]=o; else D.list.push(o); });
  if(!kitOnGas()){ if(msg) toast(msg); return Promise.resolve(true); }
  return run('adminIvPut',ADMIN_KEY,on?recs.map(o=>({...o,_base:sv[o.id]||''})):recs,{keepRes:on}).then(d=>{ if(d&&d.at){ const v=ivDB().sv||(ivDB().sv={}); recs.forEach(o=>{ v[o.id]=d.at; }); }
    if(d&&d.moved&&d.moved.length){ msg=''; toast('그사이 강사가 신청 내용을 바꿨습니다. 최신 자료로 다시 불러오니, 방금 한 처리를 확인해 주세요'); ivLoad(true); } if(d&&d.insts&&d.insts.length&&typeof ivMergeInsts==='function'){ ivMergeInsts(d.insts); toast(`강사 명단에 반영했습니다: ${d.insts.map(t=>t.name).join(', ')}`); } (d&&d.tids||[]).forEach(([id,tid])=>{ const o=ivFind(id); if(o&&tid) o.tid=tid; }); if(msg&&!(d&&d.insts&&d.insts.length)) toast(msg); bgRender(); return !(d&&d.moved&&d.moved.length); }).catch(e=>{ toast('저장하지 못했습니다: '+(typeof errMsg==='function'?errMsg(e):e)); ivLoad(true); return false; }); }
/* 이력서 확인 쪽 칸만 고침: list=[{id, set:{칸: 값 | null(지움)}}]. 기록 전체를 보내지 않으므로, 화면이 예전 자료여도
   강사가 그사이 고른 면접 시간 · 고친 이력서나 다른 담당자가 한 일을 덮어쓰지 않음. 서버가 고친 뒤의 기록을 돌려주어 화면도 최신이 됨.
   예전 서버(adminIvPatch 없음) · 미리보기에서는 기록 전체 저장(ivPut)으로 */
function ivPatch(list,msg){ list=[].concat(list); const put=(o,set)=>{ const y={...o}; Object.entries(set).forEach(([k,v])=>{ if(v==null) delete y[k]; else y[k]=v; }); return y; };
  const next=list.map(x=>{ const o=ivFind(x.id); return o?put(o,x.set):null; }).filter(Boolean);
  const swap=o=>{ const L=ivDB().list, i=L.findIndex(x=>x.id===o.id); if(i>=0) L[i]=ivTidy(o); };
  if(!kitOnGas()) return ivPut(next,msg);
  next.forEach(swap);
  if(!ivPatchOn()) return ivFreshFirst().then(()=>ivPut(list.map(x=>{ const o=ivFind(x.id); return o?put(o,x.set):null; }).filter(Boolean),msg)).catch(e=>{ toast('저장하지 못했습니다: '+(typeof errMsg==='function'?errMsg(e):e)); ivLoad(true); });
  return run('adminIvPatch',ADMIN_KEY,list).then(d=>{ ((d&&d.recs)||[]).forEach(o=>{ swap(o); (ivDB().sv||(ivDB().sv={}))[o.id]=o.upd||''; }); if(d&&d.miss&&d.miss.length){ toast('찾을 수 없는 신청이 있어 최신 자료로 다시 불러옵니다'); ivLoad(true); } else if(msg) toast(msg); bgRender(); })
    .catch(e=>{ toast('저장하지 못했습니다: '+(typeof errMsg==='function'?errMsg(e):e)); ivLoad(true); }); }
function ivDel(ids,msg){ const D=ivDB(); D.list=D.list.filter(o=>!ids.includes(o.id));
  if(!kitOnGas()){ if(msg) toast(msg); return Promise.resolve(); }
  return run('adminIvDel',ADMIN_KEY,ids).then(()=>{ if(msg) toast(msg); }).catch(e=>{ toast('지우지 못했습니다: '+(typeof errMsg==='function'?errMsg(e):e)); ivLoad(true); }); }
/* 시간 칸: 「10:00-12:00, 13:00-17:00」 → 15분 칸 */
const ivMin = s => { const m=String(s||'').match(/(\d{1,2}):?(\d{2})/); return m?(+m[1])*60+(+m[2]):null; };
const ivHm = m => String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function ivSpans(sp){ return String(sp||'').split(/[,\n/]+/).map(x=>x.split(/[-~–]/)).map(([a,b])=>[ivMin(a),ivMin(b)]).filter(([a,b])=>a!=null&&b!=null&&b>a); }
const IV_DOWS_DEF = [1,2,3,4,5];
function ivDays(r){ const m=new Map(), hol=new Set(r.hol||S.holidays||[]), R=r.range;
  if(R&&R.from&&R.to&&ivSpans(R.sp).length){ const dw=(R.dows&&R.dows.length)?R.dows:IV_DOWS_DEF, ex=new Set(R.ex||[]); for(let d=R.from,k=0; d<=R.to&&k<400; d=addDay(d,1),k++){ if(dw.includes(dowOf(d))&&!ex.has(d)&&!hol.has(d)) m.set(d,R.sp); } }
  (r.days||[]).filter(x=>x.d).forEach(x=>m.set(x.d,x.sp));
  return [...m.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([d,sp])=>({d,sp})); }
const ivNowKey = () => { const d=new Date(); return grToday()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); };
const ivRangeTxt = r => { const R=r.range; const a=R&&R.from&&R.to?`${md(R.from)} ~ ${md(R.to)} (${((R.dows&&R.dows.length)?R.dows:IV_DOWS_DEF).slice().sort().map(d=>DOWS[d]).join('·')})`:''; const b=(r.days||[]).filter(x=>x.d).map(x=>ivDayLab(x.d)).join(', '); return [a,b].filter(Boolean).join(' + ')||'-'; };
function ivSlots(r){ return ivDays(r).map(x=>{ const L=[]; ivSpans(x.sp).forEach(([a,b])=>{ for(let m=a;m+IV_STEP<=b;m+=IV_STEP) L.push({t:ivHm(m),key:x.d+' '+ivHm(m)}); }); return {d:x.d,list:L}; }); }
const ivDayLab = d => { const m=String(d||'').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m?`${+m[2]}/${+m[3]}(${DOWS[dowOf(d)]})`:String(d||''); };
const ivSlotLab = k => { const [d,t]=String(k||'').split(' '); return d?`${ivDayLab(d)} ${t||''}`:''; };
const ivHalf = t => ivMin(t)<12*60?'오전':'오후';
const ivState = r => { const t=grToday(); return !r.open?['닫힘','g']:r.from&&t<r.from?['신청 전','g']:r.to&&t>r.to?['신청 마감','w']:['신청 받는 중','ok']; };
function ivDemo(){ const d=new Date(); d.setDate(d.getDate()+14); const D=d.toISOString().slice(0,10), F={...IV_FORM_DEF(),org:MY_ORG};
  const R={kind:'round',id:'ivr-demo',org:MY_ORG,title:'2027 상반기 강사 면접',place:'호서대학교 KTX캠퍼스',from:grToday(),to:D,open:true,fid:F.id,days:[{d:D,sp:'10:00-12:00, 13:00-15:00'}],off:{[D+' 11:45']:1}};
  const A=(i,n,slot,st,x)=>({kind:'app',id:'iva-demo'+i,org:MY_ORG,rid:R.id,slot,name:n,phone:'010-2000-10'+String(10+i),region:'아산시',mode:'slot',field:'로봇 코딩',years:2,status:st,at:now(),...(x||{})});
  return [F,R,A(1,'이두리',D+' 10:00','ok',{sent:new Date(Date.now()-30*36e5).toISOString(),ack:now()}),A(2,'박세찌',D+' 10:15','sent',{sent:new Date(Date.now()-30*36e5).toISOString(),tid:'x'}),A(3,'김하늘',D+' 10:30','applied'),A(4,'최네찌','', 'wait',{mode:'local',region:'당진시'}),A(5,'정다섯',D+' 13:00','chg',{note:'오후로 바꾸고 싶어요',sent:new Date(Date.now()-5*36e5).toISOString()})]; }

/* ===== 예전 서버(2026.12.10-1 전)에서 지워진 면접 시간 점검 — 한 번만 =====
   그때는 담당자 화면의 예전 자료(면접 대기)가 통째로 저장되면 강사가 그사이 고른 면접 시간이 지워졌음.
   서버가 「시간을 골랐다는 로그는 있는데 기록은 다시 면접 대기」인 신청을 찾아 주면(adminIvLost) 신청자 화면 위에 띄워 되살리게 함.
   하나도 없거나 담당자가 확인을 마치면 설정(cfg.lostOk)에 적어 다시 묻지 않음 */
let IV_LOST=null, IV_LOST_ASKED=false;
const ivCfgRec = () => ivDB().list.find(o=>o.kind==='cfg')||{kind:'cfg',id:'ivcfg',org:MY_ORG};
function ivLostLoad(){ if(IV_LOST_ASKED||!kitOnGas()||!ivPatchOn()) return; IV_LOST_ASKED=true; if(ivCfgRec().lostOk) return;
  run('adminIvLost',ADMIN_KEY).then(d=>{ IV_LOST=(d&&d.list)||[]; if(!IV_LOST.length&&!(d&&d.err)&&!S.adminOrg) ivPut({...ivCfgRec(),lostOk:grToday()}); bgRender(); }).catch(()=>{}); }
const ivLostNow = () => (IV_LOST||[]).filter(x=>{ const a=ivFind(x.id); return a&&ivqIsPool(a)&&a.status==='pool'; });
function ivLostBox(){ const L=ivLostNow(); if(!L.length) return '';
  return `<div class="notice bad ivlost"><div class="row between" style="gap:8px;flex-wrap:wrap"><b>면접 시간이 지워진 신청 ${L.length}건</b>${S.adminOrg?'':'<button class="btn sm" data-act="ivlostok">확인했습니다 · 이 안내 닫기</button>'}</div>
   <div class="small">강사가 면접 시간을 골랐는데, 그 뒤 담당자 화면의 예전 자료가 저장되면서 시간이 지워진 신청입니다. 강사는 신청된 줄 알고 있으니 되살리거나 연락해 주세요. 서버 ${IV_SRV_PATCH}부터는 더 생기지 않습니다.</div>
   <div class="tw"><table class="noenh"><thead><tr><th>이름</th><th>휴대폰</th><th>골랐던 면접 시간</th><th>고른 때</th><th>처리</th></tr></thead><tbody>${L.map(x=>`<tr><td class="nowrap"><b>${esc(x.name)}</b></td><td class="mono small">${esc(x.phone||'')}</td><td>${esc(x.title||'')} · <b>${esc(ivSlotLab(x.slot))}</b></td><td class="small muted nowrap">${esc(x.at||'')}</td>
     <td>${x.past?'<span class="small muted">이미 지난 시간 · 강사에게 연락</span>':x.rid&&x.free?`<button class="btn sm pri" data-act="ivlostfix" data-v="${esc(x.id)}">이 시간으로 되살리기</button>`:'<span class="small lv-crit">그 시간에 다른 신청이 있음 · 강사에게 연락</span>'}</td></tr>`).join('')}</tbody></table></div></div>`; }
/* ===== 관리자 화면 ===== */
/* 지역은 시 · 군 · 구만(도 이름은 마우스를 올리면) */
const ivRgShort = v => String(v||'').replace(/^(충청남도|충청북도|충남|충북|대전광역시|세종특별자치시|경기도|서울특별시)\s+/,'');
/* 「기존 강사 점수」를 옮긴 안내(11.562): 면접 준비에 한 줄. 「기존 점수 등록」을 한 번 열면 이 브라우저에서는 다시 띄우지 않음 */
const IV_REG_MV = 'anc_ivregmv';
const ivRegSeen = () => { try{ localStorage.setItem(IV_REG_MV,'1'); }catch(e){} };
const ivRegMoved = () => { let seen=false; try{ seen=localStorage.getItem(IV_REG_MV)==='1'; }catch(e){} return seen?'':`<div class="ivreg-mv" role="note"><span>「기존 강사 점수」는 「평가 · 결과 › 기존 점수 등록」으로 옮겼습니다. 타대학 점수 요청과 한 화면에서 처리합니다.</span><button class="btn sm ivreg-go" type="button" data-act="ivreggo">기존 점수 등록으로 가기</button></div>`; };
function viewIv(){ ivLoad(); const D=ivDB(), U=S.ui;
  if(U.ivTab==='score'){ U.ivTab='judge'; U.ivJdSub='reg'; }   /* 11.562: 「기존 강사 점수」는 평가 · 결과 › 기존 점수 등록으로 옮김. 옛 주소 · 바로 가기도 그리로 */
  const tab=['apps','judge','round','form'].includes(U.ivTab)?U.ivTab:'apps', top=['round','form'].includes(tab)?'prep':tab, jdSub=U.ivJdSub==='other'?'reg':['res','link','reg'].includes(U.ivJdSub)?U.ivJdSub:'res';
  locNote(tab,{apps:'신청자',judge:'평가 · 결과',round:'면접 준비 › 회차 · 일정표',form:'면접 준비 › 심사표 양식'}[tab]); if(tab==='judge') locNote(jdSub,{res:'평가 결과',link:'심사위원 링크',reg:'기존 점수 등록'}[jdSub]);
  const head=pageHead(S.adminOrg?orgShort(S.adminOrg):'호서대학교 · 앵커늘봄 · 방학집중형 · 소외지역형','강사 면접');
  if(!D.loaded) return `<div class="stack">${head}<div class="panel row between" style="gap:8px"><span class="muted">면접 자료를 불러오는 중…</span><button class="btn sm" data-act="ivreload">다시 불러오기</button></div></div>`;
  ivLostLoad();
  const R=ivRounds(), nw=ivqNew(), ow=ivoWaitN();   /* 화면 안 메뉴 = 다른 화면과 같은 밑줄 탭(11.401). 11.445: 자주 보는 순서 신청자 · 평가 · 결과 · 면접 준비, 면접 준비 안에 회차 · 일정표 / 심사표 양식(마지막 칸 기억 U.ivPrep). 11.562: 기존 강사 점수는 평가 · 결과 › 기존 점수 등록으로 */
  const seg=subNav([['',[['apps','신청자'],['judge','평가 · 결과'],['prep','면접 준비']]]],top,'ivtab','강사 면접 메뉴',k=>k==='apps'&&nw?ivqBadge(nw):k==='judge'&&ow?`<span class="ivqbdg" title="타 대학 면접 점수 등록 요청 대상">점수 요청 ${ow}</span>`:'').nav;
  const prepSeg=`<div class="ivprep"><span class="seg" role="group" aria-label="면접 준비 메뉴">${[['round','회차 · 일정표',R.length],['form','심사표 양식',ivForms().length]].map(([k,l,n])=>`<button type="button" class="${tab===k?'on':''}" aria-pressed="${tab===k}" data-act="ivtab" data-v="${k}">${l}${n?` <em>${n}</em>`:''}</button>`).join('')}</span><span class="small muted">면접을 열기 전에 한 번씩 정해 두는 것</span></div>${ivRegMoved()}`;
  /* 평가 · 결과 안(11.447): 평가 결과 · 결정 / 심사위원 링크 / 기존 점수 등록(11.562: 타대학 점수 요청 + 기존 강사 점수) — 자주 보는 순서. 고른 칸은 U.ivJdSub */
  const decN=ivAll('app').filter(a=>['ok','done'].includes(a.status)&&Object.keys(a.scores||{}).length).length, lnN=R.filter(r=>r.jl&&r.jl.on).length;
  const jdSeg=`<div class="ivprep"><span class="seg" role="group" aria-label="평가 · 결과 메뉴">${[['res','평가 결과',decN?`결정 대기 ${decN}`:''],['link','심사위원 링크',lnN?`열림 ${lnN}`:''],['reg','기존 점수 등록',ow?`요청 ${ow}`:'']].map(([k,l,n])=>`<button type="button" class="${jdSub===k?'on':''}" aria-pressed="${jdSub===k}" data-act="ivjdsub" data-v="${k}">${l}${n?` <em>${n}</em>`:''}</button>`).join('')}</span><span class="small muted">${jdSub==='res'?'심사위원 점수를 확인하고 합격 · 보류 · 불합격을 결정합니다':jdSub==='link'?'회차별 심사위원 링크와 접속 코드를 발급 · 관리합니다':'다른 대학 · 지난 면접에서 받은 점수를 등록합니다'}</span></div>`;
  const err=D.err?`<div class="notice bad row between" style="gap:8px"><span>${esc(D.err)}</span><button class="btn sm" data-act="ivreload">다시 불러오기</button></div>`:'';
  return `<div class="stack">${head}${err}${seg}${top==='prep'?prepSeg:''}${tab==='judge'?jdSeg:''}${tab==='judge'?(jdSub==='link'?(jlPanel()||'<div class="panel muted">평가할 수 있는 면접 회차가 없습니다. 「면접 준비 › 회차 · 일정표」에서 회차를 열어 주세요.</div>'):jdSub==='reg'?ivRegView():ivJudgeView(true)):tab==='round'?ivRoundView():tab==='form'?ivFormView():ivAppView()}${ivScoreModal()}</div>`; }

/* 남은 빈칸(관리자): 지금 이후 · 신청 마감 전 날짜 · 막은 칸과 신청된 칸 제외. 강사 화면의 ivRFreeN과 같은 기준 */
const ivRFreeAdm = r => { const tk=new Set(ivAppsOf(r.id).filter(a=>a.status!=='cancel'&&a.mode!=='local'&&a.slot).map(a=>a.slot)), nk=ivNowKey(), off=r.off||{};
  return ivSlots(r).filter(x=>ivCutOpen(r,x.d)).reduce((n,x)=>n+x.list.filter(s=>s.key>nk&&!off[s.key]&&!tk.has(s.key)).length,0); };
/* 이력서만 제출 인원: 신청자 탭 「이력서만 제출」 단추와 같은 기준(ivqStOk 'pool') */
/* 회차 · 일정표 */
function ivRoundView(){ const U=S.ui, E=U.ivEdit, R=ivRounds();
  if(E) return ivRoundEdit(E);
  /* 11.410: 회차 카드가 먼저(신청 · 빈칸 막대), 자주 안 바꾸는 설정은 아래 「회차 공통 설정」으로 접음 */
  const card=r=>{ const st=ivState(r), sl=ivSlots(r).reduce((n,x)=>n+x.list.filter(s=>!(r.off||{})[s.key]).length,0), A=ivAppsOf(r.id).filter(a=>!['cancel'].includes(a.status)), used=A.filter(a=>a.mode!=='local'&&a.slot).length, lc=A.filter(a=>a.mode==='local').length, wn=ivState(r)[0]==='신청 받는 중'?ivRegIn(r.id).filter(a=>ivqStOk(a,'pool')).length:0, pc=sl?Math.min(100,Math.round(used/sl*100)):0;
    return `<article class="ivrc2" aria-labelledby="ivrc-${esc(r.id)}"><div class="ivrc2-h"><div class="ivrc2-t"><h3 id="ivrc-${esc(r.id)}">${esc(r.title||'(제목 없음)')}</h3><span class="ivp ${st[1]}">${st[0]}</span>${S.adminOrg?'':`<span class="small muted">${esc(orgShort(r.org))}</span>`}${r.jl&&r.jl.on?'<span class="ivp g" title="평가 · 결과 탭에서 만든 심사위원 링크가 열려 있습니다">심사위원 링크</span>':''}</div><div class="row" style="gap:6px"><button class="btn sm" data-act="ivopen" data-v="${esc(r.id)}">${r.open?'신청 닫기':'신청 열기'}</button><button class="btn sm" data-act="ivedit" data-v="${esc(r.id)}">수정</button></div></div>
      <div class="ivrc2-m"><span>신청 기간 <b>${esc(r.from?md(r.from):'-')} ~ ${esc(r.to?md(r.to):'-')}</b></span><span>면접 <b>${esc(ivRangeTxt(r))}</b></span>${r.place?`<span>${esc(r.place)}</span>`:''}</div>
      <div class="ivrc2-c"><div class="ivrc2-bar" role="img" aria-label="면접 칸 ${sl}칸 중 ${used}칸 찼음"><i style="width:${pc}%"></i></div><span>신청 <b>${A.length}</b>명 · 지금 신청 가능 <b>${ivRFreeAdm(r)}</b>칸 / 전체 ${sl}칸${st[0]==='신청 받는 중'&&!ivRFreeAdm(r)?' · <b class="lv-crit">고를 칸이 없어 강사 화면에 보이지 않음</b>':''}${lc?` · 지역 면접 대기 ${lc}명`:''}${wn?` · <button type="button" class="lnk" data-act="ivpoolgo" data-v="${esc(r.id)}" title="신청자 › 이력서만 제출에서 이 회차 기준으로 봅니다">이력서만 제출 ${wn}명</button>`:''}</span></div></article>`; };
  const cfgN=(()=>{ const c=ivDB().list.find(o=>o.kind==='cfg')||{}, V=ivVenues(null); return `강사 화면 안내 ${c.noScoreNotice?'켜짐':'꺼짐'} · 지역 연수 장소 ${['cn','cb','dj'].filter(k=>V[k]).length}곳`; })();
  return `<div class="panel stack"><div class="row between"><h2 class="ivh2">면접 회차</h2><button class="btn sm pri" data-act="ivnew">새 회차</button></div>
    <div class="small muted">회차마다 신청 기간과 면접 날짜 · 시간을 정하면 ${IV_STEP}분 칸(면접 ${IV_LEN}분 + 교대 ${IV_STEP-IV_LEN}분)이 만들어지고, 강사는 빈칸 하나를 골라 신청합니다.</div>
    ${R.length?`<div class="ivrc2-l">${R.map(card).join('')}</div>`:'<div class="muted">아직 연 회차가 없습니다. 「새 회차」를 눌러 주세요.</div>'}
    ${S.adminOrg?'':`<details class="ivcomm" data-uiopen="ivComm"><summary><b>회차 공통 설정</b><span class="small muted">${esc(cfgN)}</span></summary><div class="stack" style="gap:12px;margin-top:10px">`}
    ${S.adminOrg?'':(()=>{ const c=ivDB().list.find(o=>o.kind==='cfg')||{}; return `<label class="ivradio ivcfg"><input type="checkbox" data-act="ivcfg" ${c.noScoreNotice?'checked':''}><span><b>강사 화면에 「면접 완료 기록 없음」 안내 띄우기</b><span class="small muted">기존 강사 면접 점수를 다 등록한 뒤 켜 주세요. 점수가 없는 강사에게 면접 신청 또는 면접 본 기관에 결과 등록 요청을 안내합니다. 점수가 있는 강사에게는 이름 옆에 「면접 완료」가 보입니다. 강사 화면에는 점수가 나오지 않습니다.</span></span></label>`; })()}
    ${S.adminOrg?'':(()=>{ const V=ivVenues(null); return `<div class="ivsec"><div><b>지역 연수 면접 장소</b> <span class="small muted">호서대 면접에서 천안 · 아산 밖 지역을 고른 강사에게 보이는 연수 면접 장소입니다. 확정되면 바꿔 주세요.</span></div><div class="ivgrid">${[['cn','충남 (천안 · 아산 외)'],['cb','충북'],['dj','대전 · 세종']].map(([k,l])=>`<label class="f">${l}<input data-ivven="${k}" value="${esc(V[k])}"></label>`).join('')}</div></div>`; })()}
    ${S.adminOrg?'':'</div></details>'}</div>`; }
function ivRoundNew(){ const d=new Date(); d.setDate(d.getDate()+14); return {kind:'round',id:ivId('ivr'),org:ivMyOrg(),title:'',place:ivMyOrg()===MY_ORG?'호서대학교 KTX캠퍼스':'',from:grToday(),to:'',open:false,fid:(ivForms()[0]||{}).id||'',range:{from:d.toISOString().slice(0,10),to:addDay(d.toISOString().slice(0,10),30),dows:IV_DOWS_DEF.slice(),sp:'10:00-12:00, 13:00-17:00',ex:[]},days:[],off:{},_new:true}; }
/* 회차 · 일정표에서 시간을 닫거나(칸 · 반나절) 「하루 운영 시간」 · 기간을 바꿔 없어진 시간에 신청한 사람.
   저장할 때 이 사람들을 일정 초기화(② 면접 시간 선택)로 돌릴지 묻고, 저장 뒤 골라 두어 「면접 시간 재선택 안내」 문자를 바로 보내게 함 */
const IV_GONE_ST = ['applied','sent','ok','chg'];
function ivGoneApps(E){ if(!E||E._new) return []; const keys=new Set(ivSlots(E).flatMap(x=>x.list.map(s=>s.key))), off=E.off||{};
  return ivAppsOf(E.id).filter(a=>a.mode!=='local'&&a.slot&&IV_GONE_ST.includes(a.status)&&(!keys.has(a.slot)||off[a.slot])); }
function ivSaveAskDlg(E){ const ids=S.ui.ivSaveAsk; if(!ids) return ''; const L=ivGoneApps(E).filter(a=>ids.includes(a.id)), bz=!!S.ui.ivSaveBusy;
  return `<div class="ov ivqov" data-act="ivsaveno"><div class="ivqdm" role="dialog" aria-modal="true" aria-label="닫은 시간의 신청자"><div><b>닫은 시간에 신청한 사람이 ${L.length}명 있습니다</b></div>
   <div class="tw" style="max-height:260px;overflow:auto"><table class="noenh"><tbody>${L.map(a=>`<tr><td><b>${esc(a.name)}</b></td><td class="nowrap">${esc(ivSlotLab(a.slot))}</td><td class="small muted">${esc(ivSt(a.status)[1])}</td></tr>`).join('')}</tbody></table></div>
   <div class="small muted">이 사람들의 면접 시간을 비우고(일정 초기화) 「② 면접 시간 선택」으로 돌립니다. 저장 뒤 바로 「면접 시간 재선택 안내」 문자를 보낼 수 있게 이 ${L.length}명을 골라 둡니다.</div>
   <div class="row" style="gap:6px;justify-content:flex-end"><button class="btn" data-act="ivsaveno" ${bz?'disabled':''}>돌아가기</button><button class="btn pri" data-act="ivsavego" ${bz?'disabled':''}>${bz?'저장하는 중…':`${L.length}명 일정 초기화하고 저장`}</button></div></div></div>`; }
function ivRoundEdit(E){ const F=ivForms(), sl=ivSlots(E), A=ivAppsOf(E.id), taken={}; A.forEach(a=>{ if(a.slot&&a.status!=='cancel') taken[a.slot]=a; });
  const n=sl.reduce((k,x)=>k+x.list.filter(s=>!(E.off||{})[s.key]).length,0);
  return `<div class="panel stack"><div class="row between"><h2 class="ivh2">${E._new?'새 회차':'회차 수정'}</h2><button class="btn sm" data-act="ivedx">닫기</button></div>
   <div class="ivgrid">
    <label class="f" style="grid-column:span 2">회차 이름<input data-ivf="title" value="${esc(E.title||'')}" placeholder="2027 상반기 강사 면접"></label>
    <label class="f">운영 대학${S.adminOrg?`<input value="${esc(E.org)}" disabled>`:`<select data-ivf="org">${activeOrgs().map(o=>`<option ${o===E.org?'selected':''}>${esc(o)}</option>`).join('')}</select>`}</label>
    <label class="f">면접 장소<input data-ivf="place" value="${esc(E.place||'')}" placeholder="호서대학교 KTX캠퍼스"></label>
    <label class="f" style="grid-column:span 2">면접 장소 주소 (강사 화면 · 안내 문자에 나옴)<input data-ivf="addr" value="${esc(E.addr||'')}" placeholder="예: 충남 천안시 동남구 …, 3층 세미나실"></label>
    <label class="f">신청 시작<input type="date" data-ivf="from" value="${esc(E.from||'')}"></label>
    <label class="f">신청 마감<input type="date" data-ivf="to" value="${esc(E.to||'')}"></label>
    <label class="f">심사표 양식<select data-ivf="fid">${F.map(f=>`<option value="${esc(f.id)}" ${f.id===E.fid?'selected':''}>${esc(f.name)}</option>`).join('')}</select></label>
    <label class="f ivchk"><span>강사 화면 공개</span><span><input type="checkbox" data-ivf="open" ${E.open?'checked':''}> 신청 기간 동안 일정표를 공개</span></label>
   </div>
   ${(()=>{ const R=E.range||{}, dw=(R.dows&&R.dows.length)?R.dows:IV_DOWS_DEF; return `<div class="ivsec"><div><b>면접 진행 기간</b> <span class="small muted">이 기간 동안 상시로 신청을 받습니다. 기준정보 휴일은 자동으로 뺍니다.</span></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><input type="date" data-ivr="from" value="${esc(R.from||'')}" aria-label="면접 시작일"> ~ <input type="date" data-ivr="to" value="${esc(R.to||'')}" aria-label="면접 종료일"></div>
    <div class="row" style="gap:4px;flex-wrap:wrap;align-items:center"><span class="small muted" style="min-width:34px">요일</span>${[0,1,2,3,4,5,6].map(k=>`<button class="ivdw ${dw.includes(k)?'on':''}" data-act="ivdow" data-v="${k}" aria-pressed="${dw.includes(k)}">${DOWS[k]}</button>`).join('')}</div>
    <label class="f">하루 운영 시간<input data-ivr="sp" value="${esc(R.sp||'')}" placeholder="10:00-12:00, 13:00-17:00"></label>
    <div class="row" style="gap:4px;flex-wrap:wrap;align-items:center"><span class="small muted">빼는 날</span>${(R.ex||[]).slice().sort().map(d=>`<span class="ivexc">${esc(ivDayLab(d))}<button data-act="ivexx" data-v="${esc(d)}" aria-label="${esc(ivDayLab(d))} 다시 넣기">×</button></span>`).join('')}<input type="date" id="iv-ex-add" aria-label="빼는 날 추가"></div></div>`; })()}
   <div class="ivsec"><div class="row between"><div><b>따로 넣는 날</b> <span class="small muted">기간 밖의 날이나 시간이 다른 날 (기간과 겹치면 이 시간이 우선)</span></div><button class="btn sm" data-act="ivday">날짜 하나 추가</button></div>
    ${(E.days||[]).map((x,i)=>`<div class="row ivday"><input type="date" data-ivd="${i}" data-k="d" value="${esc(x.d||'')}"><input data-ivd="${i}" data-k="sp" value="${esc(x.sp||'')}" placeholder="10:00-12:00, 13:00-17:00" style="flex:1"><button class="btn sm" data-act="ivdayx" data-v="${i}" aria-label="이 날짜 지우기">지우기</button></div>`).join('')}</div>
   ${(()=>{ if(!sl.length) return '<div class="small muted">기간과 시간을 넣으면 일정표가 보입니다.</div>'; const U=S.ui, pv=sl.find(x=>x.d===U.ivPvD)||sl[0], openN=x=>x.list.filter(s=>!(E.off||{})[s.key]).length;
     return `<div class="ivsec"><div><b>일정표 미리보기</b> <span class="small muted">면접일 ${sl.length}일 · 열린 칸 ${n}개 · 날짜를 고르면 그날 칸이 보이고, 칸을 누르면 닫기/열기</span></div>
      <div class="ivdcs">${sl.map(x=>{ const k=x.list.filter(s=>taken[s.key]).length; return `<button class="ivdc ${x.d===pv.d?'on':''}" data-act="ivpvd" data-v="${esc(x.d)}"><b>${esc(ivDayLab(x.d).replace(/\(.\)/,''))}</b><i>${DOWS[dowOf(x.d)]} · ${openN(x)}${k?` · 신청 ${k}`:''}</i></button>`; }).join('')}</div>
      ${(()=>{ const off=E.off||{}, gone=ivGoneApps(E).filter(a=>a.slot.slice(0,10)===pv.d&&!pv.list.some(s=>s.key===a.slot));
        const cell=s=>{ const o=off[s.key], a=taken[s.key]; return `<button class="ivsl ${a&&o?'gone':a?'tk':o?'off':''}" data-act="ivoff" data-v="${esc(s.key)}" title="${a?esc(a.name)+(o?' · 닫힌 시간(저장할 때 일정 초기화)':' 신청 · 누르면 이 시간을 닫음'):o?'닫힘 · 누르면 다시 열림':'누르면 닫힘'}">${s.t}${a?`<i>${esc(a.name)}${o?' · 닫힘':''}</i>`:''}</button>`; };
        return ['오전','오후'].map(h=>{ const L=pv.list.filter(s=>ivHalf(s.t)===h); if(!L.length) return ''; const allOff=L.every(s=>off[s.key]);
          return `<div class="ivdayg"><button class="ivdl ivhl ${allOff?'x':''}" data-act="ivoffh" data-v="${esc(pv.d+'|'+h)}" title="누르면 ${esc(ivDayLab(pv.d))} ${h} 전체를 ${allOff?'다시 엽니다':'닫습니다'}" aria-pressed="${allOff}">${esc(ivDayLab(pv.d))} ${h}${allOff?' · 닫힘':''}</button><div>${L.map(cell).join('')}</div></div>`; }).join('')
          +(gone.length?`<div class="ivdayg"><div class="ivdl small">없어진 시간</div><div>${gone.map(a=>`<span class="ivsl gone" title="「하루 운영 시간」 · 기간을 바꿔 일정표에서 빠진 시간입니다. 저장할 때 일정 초기화">${esc(a.slot.slice(11))}<i>${esc(a.name)}</i></span>`).join('')}</div></div>`:'')
          +`<div class="small muted">칸이나 「오전 · 오후」 이름을 누르면 닫기 / 열기. 모든 날의 오전 · 오후는 위 「하루 운영 시간」(따로 넣는 날은 그 날 시간)을 고칩니다. 주황 = 닫혔거나 없어진 시간에 신청한 사람(저장할 때 일정 초기화)</div>`; })()}</div>`; })()}
   <div class="row" style="gap:6px"><button class="btn pri" data-act="ivsave">저장</button><button class="btn" data-act="ivedx">취소</button>${E._new?'':`<button class="btn danger" data-act="ivrdel" style="margin-left:auto">회차 지우기</button>`}</div>${ivSaveAskDlg(E)}</div>`; }

/* 심사표 양식 */
function ivFormView(){ const U=S.ui, E=U.ivFEdit, F=ivForms();
  if(E) return ivFormEdit(E);
  const max=f=>(f.items||[]).reduce((n,it)=>n+Math.max(0,...(it.lv||[]).map(l=>+l[0]||0)),0);
  return `<div class="panel stack"><div class="row between"><h2 class="ivh2">심사표 양식</h2><button class="btn sm" data-act="ivfnew">양식 추가</button></div>
    ${F.map(f=>`<article class="ivrc2" aria-labelledby="ivf-${esc(f.id)}"><div class="ivrc2-h"><div class="ivrc2-t"><h3 id="ivf-${esc(f.id)}">${esc(f.name)}</h3><span class="small muted">${(f.items||[]).length}문항 · ${max(f)}점 만점${S.adminOrg?'':' · '+esc(orgShort(f.org||MY_ORG))}</span></div><button class="btn sm" data-act="ivfedit" data-v="${esc(f.id)}">수정</button></div>
      <ul class="ivfit">${(f.items||[]).map(it=>`<li><span class="ivfit-n">${esc(it.no||'')}</span>${esc(it.t||'')}<b>${Math.max(0,...(it.lv||[]).map(l=>+l[0]||0))}</b></li>`).join('')}</ul></article>`).join('')}
    <div class="small muted">면접관 심사표 입력 화면에는 문항마다 배점 단계와 예시 질문이 함께 나옵니다.</div></div>`; }
const ivLvTxt = lv => (lv||[]).map(l=>`${l[0]} ${l[1]}`).join('\n');
const ivLvRead = s => String(s||'').split('\n').map(l=>l.trim().match(/^(\d+)\s*(?:점)?\s*[-–:·]?\s*(.*)$/)).filter(Boolean).map(m=>[+m[1],m[2].trim()]);
function ivFormEdit(E){ const max=(E.items||[]).reduce((n,it)=>n+Math.max(0,...(it.lv||[]).map(l=>+l[0]||0)),0);
  return `<div class="panel stack"><div class="row between"><h2 class="ivh2">심사표 양식 수정</h2><button class="btn sm" data-act="ivfx">닫기</button></div>
   <label class="f">양식 이름<input data-ivff="name" value="${esc(E.name||'')}"></label>
   <div class="small muted">배점은 한 줄에 하나씩 「10 설명」처럼, 예시 질문도 한 줄에 하나씩 적습니다. 합계 ${max}점</div>
   ${(E.items||[]).map((it,i)=>`<div class="ivfi"><div class="row" style="gap:6px"><input data-ivfi="${i}" data-k="no" value="${esc(it.no||'')}" style="width:52px" aria-label="번호"><input data-ivfi="${i}" data-k="t" value="${esc(it.t||'')}" placeholder="구분" style="flex:1"><input data-ivfi="${i}" data-k="d" value="${esc(it.d||'')}" placeholder="평가 내용" style="flex:2"><button class="btn sm" data-act="ivfiup" data-v="${i}" ${i?'':'disabled'} aria-label="위로">위로</button><button class="btn sm" data-act="ivfix" data-v="${i}">빼기</button></div>
     <div class="ivfi2"><label class="f">배점 단계<textarea rows="5" data-ivfi="${i}" data-k="lv">${esc(ivLvTxt(it.lv))}</textarea></label><label class="f">예시 질문<textarea rows="5" data-ivfi="${i}" data-k="qs">${esc((it.qs||[]).join('\n'))}</textarea></label></div></div>`).join('')}
   <div class="row" style="gap:6px"><button class="btn sm" data-act="ivfiadd">문항 추가</button></div>
   <div class="row" style="gap:6px"><button class="btn pri" data-act="ivfsave">저장</button><button class="btn" data-act="ivfx">취소</button>${E._new?'':`<button class="btn danger" data-act="ivfdel" style="margin-left:auto">양식 지우기</button>`}</div></div>`; }

/* 신청자 · 안내 문자 */
const IV_SMS_DEF = '[{대학}] {이름}님, 강사 면접 일정을 안내드립니다.\n일시: {일시}\n장소: {장소}\n주소: {주소}\n\n강사 페이지에 접속해 「참석합니다」를 눌러 확정해 주세요. 일정이 어려우면 「일정 변경 요청」을 눌러 주세요.\n{접속주소}\n문의. {담당자} {직위} {연락처}';
const ivSmsTpl = r => (r&&r.sms&&String(r.sms).trim())?r.sms:IV_SMS_DEF;
function ivSmsText(a,r){ const url=S.webAppUrl?S.webAppUrl+'?r=teacher':'';
  return smsSafe(String(ivSmsTpl(r)).replace(/\{([^{}\s]+)\}/g,(all,k)=>({대학:orgShort(r.org||MY_ORG),이름:a.name,일시:ivSlotLab(a.slot),장소:r.place||'',주소:r.addr||'',접속주소:url,담당자:smsWho(),담당자전화:smsTel(),회차:r.title||''}[k]??all)).replace(/\n{3,}/g,'\n\n').trim()); }
/* 다른 회차 중복: 같은 사람(이름 · 휴대폰)이 다른 회차에도 진행 중인 신청을 가진 경우. 면접은 한 회차만 —
   서버 2026.12.11-2부터 새 중복은 서버가 막고, 이미 생긴 중복은 신청자 줄의 「이력서 보기」를 열어 하나를 취소함(강사에게 문자는 안 감) */
/* 관리자 면접 시간 변경: 회차 신청자 줄에서 한 칸을 골라 바꿈(서버 adminIvSlot · 2026.12.11-3). 일정 확인 · 참석 확정 · 변경 요청이었으면
   서버가 「일정 확인 · 강사 응답 대기」로 돌려 강사 화면에 새 시간으로 참석 여부를 다시 물음. 바꾼 줄은 선택해 두어 바로 안내 문자를 보낼 수 있게 */
const IV_SLOT_ST = ['applied','sent','ok','chg'];
const ivSlotChgOk = a => a.mode!=='local'&&(!!a.slot||a.status==='chg')&&IV_SLOT_ST.includes(a.status);   /* 변경 요청으로 시간을 비운 사람(prevSlot)도 */
const ivPrevTxt = a => !a.slot&&a.prevSlot?`이전 ${ivSlotLab(a.prevSlot)}`:'';
function ivSlotEdBox(a,r0){ const U=S.ui, R=ivRounds(), r=R.find(x=>x.id===U.ivSlotRid)||r0, mv=r.id!==a.rid, nw=U.ivSlotNew||'', bz=!!U.ivSlotBusy;
  const tk=ivAppsOf(r.id).filter(x=>x.id!==a.id&&x.slot&&x.mode!=='local'&&x.status!=='cancel').map(x=>x.slot).concat(mv||!a.slot?[]:[a.slot]);
  const same=mv&&ivAppsOf(r.id).some(x=>x.id!==a.id&&IV_DUP_ST.includes(x.status)&&ivqKey(x)===ivqKey(a));
  return `<div class="ivslotbox"><div><b>${esc(a.name)} 님 면접 시간 · 회차 변경</b> <span class="small muted">· 지금 ${esc(r0.title||'')} ${a.slot?esc(ivSlotLab(a.slot))+(mv?'':' (빨간 칸)'):'시간 비움'+(a.prevSlot?' · '+esc(ivPrevTxt(a)):'')+' (변경 요청)'}</span></div>
   ${R.length>1?`<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="small muted">회차</span>${R.map(x=>`<button class="ivp ${x.id===r.id?'on':''}" data-act="ivslotrd" data-v="${esc(x.id)}" aria-pressed="${x.id===r.id}">${esc(x.title||'(제목 없음)')}${x.id===a.rid?' · 지금':''}</button>`).join('')}</div>`:''}
   ${same?`<div class="ivqlock wait"><b>이 회차에 같은 사람의 신청이 이미 있습니다</b><span>옮기지 말고 「이력서 보기」에서 남기지 않을 신청을 취소해 주세요.</span></div>`:`<div class="small muted">${mv?`「${esc(r.title||'')}」 회차로 옮깁니다. 새 회차의 시간을 한 칸 고르세요.`:'새 시간을 한 칸 고르세요.'} 다른 사람이 고른 시간 · 닫은 칸은 고를 수 없습니다.</div>
   ${ivSlotPick({...r,taken:tk},nw,'ivslotpk','',mv?'':a.slot||'',true)}
   <div class="small muted">${a.status==='applied'?'바꾼 뒤 「일정 확인」을 누르면 강사에게 참석 여부를 묻습니다.':'바꾸면 강사 화면에 새 시간으로 참석 여부를 다시 묻습니다.'} 바꾼 줄은 선택된 채로 남아, 「안내 문자 보내기」로 새 시간 안내를 바로 보낼 수 있습니다.${mv?' 옮긴 뒤에는 새 회차 목록에 나옵니다.':''}</div>`}
   <div class="row" style="gap:6px"><button class="btn pri" data-act="ivslotgo" data-v="${esc(a.id)}" ${nw&&!bz&&!same?'':'disabled'}>${bz?'바꾸는 중…':nw?(mv?esc(r.title||'')+' · ':'')+esc(ivSlotLab(nw))+(mv?'(으)로 옮기기':'으로 변경'):'새 시간을 고르세요'}</button><button class="btn" data-act="ivslotx" ${bz?'disabled':''}>닫기</button></div></div>`; }
function ivSlotSave(x,nw,rid){ const U=S.ui, mv=!!rid&&rid!==x.rid; U.ivSlotBusy=true; render();
  const done=o=>{ U.ivSlotBusy=false; U.ivSlotEd=''; U.ivSlotNew=''; U.ivSlotRid=''; U.ivSel={...(U.ivSel||{}),[o.id]:true}; toast(mv?`${o.name} 님을 「${ivRTitle(o.rid)}」 ${ivSlotLab(o.slot)}(으)로 옮겼습니다. 그 회차를 고르면 보이고, 선택된 줄로 「안내 문자 보내기」를 할 수 있습니다`:`${o.name} 님 면접 시간을 ${ivSlotLab(o.slot)}(으)로 바꿨습니다. 선택된 줄로 「안내 문자 보내기」를 할 수 있습니다`); render(); };
  if(!kitOnGas()){ const r2=mv?ivRounds().find(y=>y.id===rid):null, o={...x,prevSlot:undefined,slot:nw,mode:'slot',...(r2?{rid:r2.id,org:r2.org}:{}),note:'관리자 '+(mv?'회차 이동':'시간 변경')+' (이전 '+(mv?ivRTitle(x.rid)+' ':'')+ivSlotLab(x.slot)+')'}; if(o.status!=='applied'){ o.status='sent'; o.sent=new Date().toISOString(); o.ack=''; o.n=0; delete o.re; } ivPut(o); done(o); return; }
  run('adminIvSlot',ADMIN_KEY,x.id,nw,mv?rid:'').then(d=>{ const D=ivDB(), o=d&&d.rec; if(!o){ U.ivSlotBusy=false; render(); return; } const i=D.list.findIndex(y=>y.id===o.id); if(i>=0) D.list[i]=o; (D.sv||(D.sv={}))[o.id]=o.upd||''; done(o); })
   .catch(e=>{ U.ivSlotBusy=false; toast('바꾸지 못했습니다: '+(typeof errMsg==='function'?errMsg(e):e)); ivLoad(true); render(); }); }
/* 일정 초기화: 회차 신청(접수 · 일정 확인 · 참석 확정 · 변경 요청)의 시간을 지우고 면접 대기(② 면접 시간 선택)로 돌림 — 서버 adminIvReset(2026.12.11-6).
   이력서가 이 기록에 없어도 같은 사람이 따로 낸 신규 등록이 있으면 그 등록을 대기로 씀(서버 ivResetSrc_). 이력서가 어디에도 없으면(기존 강사 · 예전 신청) 이력서 없이 대기로 —
   기존 강사는 등록 확인을 붙여 ② 로. 그 사람이 다시 신청하면 서버가 그 대기 기록을 이어 씀(ivResetLeft_).
   끝나면 ② 단계를 열고 대기로 돌아간 기록들을 골라 「면접 시간 재선택 안내」 문자를 바로 보낼 수 있게 */
const ivResetOk = a => !!a.rid&&a.mode!=='local'&&IV_SLOT_ST.includes(a.status);
function ivResetRun(L){ const U=S.ui, ids=L.map(x=>x.id); toast('일정을 초기화하는 중…');
  const done=recs=>{ const D=ivDB(); recs.forEach(o=>{ const i=D.list.findIndex(y=>y.id===o.id); if(i>=0) D.list[i]=o; (D.sv||(D.sv={}))[o.id]=o.upd||''; });
    const P=recs.filter(o=>o.status==='pool'); U.ivSel={}; U.ivF='p2'; U.ivqSk='rs'; U.ivqSel=Object.fromEntries(P.map(o=>[o.id,true])); toast(`${P.length}명 일정을 초기화했습니다. 「면접 시간 재선택 안내」 문자를 보내 주세요`); render(); };
  if(!kitOnGas()){ const at=ivqChkStamp().at, R=[]; L.forEach(x=>{ const rs={at,rid:x.rid,slot:x.slot||x.prevSlot||'',title:ivRTitle(x.rid)}, c=ivqCvRec(x), p=!x.cv&&c&&ivqIsPool(c)&&c.status==='pool'?c:null;
    if(p){ R.push({...x,status:'cancel',reset:rs,note:'관리자 일정 초기화'},{...p,reset:rs}); return; }
    const o={...x,...(x.cv||!c?{}:{cv:c.cv,chk:x.chk||c.chk}),...(!x.cv&&!c&&x.tid&&!x.chk?{chk:{at,by:'기존 강사 · 일정 초기화'}}:{}),reset:rs,rid:'',slot:'',mode:'pool',status:'pool',at:x.poolAt||x.at,note:'관리자 일정 초기화'}; ['sent','ack','n','re','poolAt'].forEach(k=>delete o[k]); delete o.prevSlot; R.push(o); }); ivPut(R); done(R); return; }
  run('adminIvReset',ADMIN_KEY,ids).then(d=>done((d&&d.recs)||[])).catch(e=>{ toast('초기화하지 못했습니다: '+(typeof errMsg==='function'?errMsg(e):e)); ivLoad(true); render(); }); }
/* 삭제(되돌릴 수 없음): 확인 두 번. 신청 기록과 그 안의 이력서가 함께 지워짐 */
function ivDelAsk(L){ const nm=L.slice(0,5).map(x=>x.name).join(', ')+(L.length>5?` 외 ${L.length-5}명`:''), cv=L.filter(x=>x.cv).length;
  if(!confirm(`${L.length}명의 기록을 삭제할까요?\n${nm}\n${cv?`이력서 ${cv}건도 함께 지워져, 강사가 처음부터 다시 등록해야 합니다.\n`:''}시간만 다시 고르게 하려면 삭제 대신 「일정 초기화」를 쓰세요.`)) return false;
  return confirm(`정말 ${L.length}명을 삭제할까요? 삭제하면 되돌릴 수 없습니다.`); }
function ivDelRun(L){ toast('삭제하는 중…'); ivDel(L.map(x=>x.id),`${L.length}명을 삭제했습니다`); }
const IV_DUP_ST = ['applied','sent','ok','chg','wait','done'];
const ivDupOf = a => a&&a.rid&&IV_DUP_ST.includes(a.status)?ivAll('app').filter(x=>x.id!==a.id&&x.rid&&x.rid!==a.rid&&IV_DUP_ST.includes(x.status)&&ivqKey(x)===ivqKey(a)):[];
const ivRTitle = id => (ivRounds().find(r=>r.id===id)||{}).title||'다른 회차';
function ivDupBox(a){ const D=ivDupOf(a); if(!D.length) return ''; const A=[a,...D];
  const it=x=>`${esc(ivRTitle(x.rid))} ${x.mode==='local'?esc(x.lvenue||'지역')+' 대기':esc(ivSlotLab(x.slot)||'-')} (${esc(ivSt(x.status)[1])})`;
  return `<div class="ivqlock wait ivdup"><b>다른 회차에도 면접을 신청했습니다</b><span>${A.map(it).join(' · ')}</span><span>면접은 한 회차만 보면 됩니다. 남기지 않을 신청을 취소해 주세요. 취소해도 강사에게 문자는 가지 않습니다.</span>
   <div class="row" style="gap:6px;margin-top:6px">${A.map(x=>`<button class="btn sm" data-act="ivdupx" data-v="${esc(x.id)}">${x.id===a.id?'이 회차':esc(ivRTitle(x.rid))} 신청 취소</button>`).join('')}</div></div>`; }
const IV_OUT = ['cancel','noshow'];   /* 취소 · 불참: 「전체」 목록에서 빼고 「취소 · 불참」 칩에서만 봄 */
const IV_F = [['','전체',a=>!IV_OUT.includes(a.status)],['s1','신청',a=>a.mode!=='local'&&a.status!=='cancel'],['need','일정 확인 차례',a=>a.mode!=='local'&&['applied','chg'].includes(a.status)&&ivqResOk(a)],['sent','강사 응답 대기',a=>a.status==='sent'],['ok','참석 확정 · 면접 전',a=>a.status==='ok'],['done','면접 완료 · 결과 전',a=>a.status==='done'],['res','결과',a=>['pass','hold','fail'].includes(a.status)],['pool','면접 대기',a=>a.status==='pool'],['wait','지역 면접 대기',a=>(a.mode==='local'||a.status==='wait')&&a.status!=='cancel'],['cancel','취소 · 불참',a=>['cancel','noshow'].includes(a.status)],['dup','다른 회차 중복',a=>ivDupOf(a).length>0]];
/* 신청자 화면 맨 위 한 줄 절차: 강사 · 관리자가 번갈아 확인. 숫자를 누르면 그 단계만 */
/* 신청자 화면 맨 위 한 줄 절차(업무 순서): 1 · 2단계 신규 등록자 → 3~6단계 면접 신청. 11.564: 1 · 2단계와 이력서 관련 칩도 위에서 고른 회차 기준(392 ivRegIn). 「할 일 n」 = 관리자 차례 (11.388 공통 단계 막대). 숫자를 누르면 그 단계만 */
/* 신청자 목록의 바탕: 회차 하나(U.ivRid = 회차 id) 또는 전체 회차(U.ivRid = IV_ALL). 열린 회차가 둘 이상이면 처음에 전체 회차로 열림. 등록자 명단(①② 단계)도 같은 회차 기준.
   전체 회차 = 열린 회차 + 닫혔어도 진행 중인 신청이 있는 회차(「닫힌 회차도 함께 보기」면 모든 회차). 목록 · 선택 · 모두 선택 · 문자는 모두 ivListL 하나로 고름 */
const IV_ALL = '*all';
const ivRShort = r => { const t=String((r&&r.title)||''); return (t.match(/\(([^)]+)\)\s*$/)||[])[1]||t||'회차'; };
/* 긴 회차 이름 줄이기(11.565): 12자를 넘으면 앞 5자 + … + 뒤 6자. 함께 보이는 이름끼리 줄인 결과가 같으면 서로 달라질 때까지 앞부분을 한 글자씩 늘림(끝까지 같으면 전체 이름).
   N=이름 목록 → 같은 순서의 보일 이름 목록. 회차별 숫자 줄 · 평가 결과의 회차 이름표가 함께 씀 */
function ivBrkNames(N){ const cut=(t,h)=>t.length>h+7?t.slice(0,h).trim()+'…'+t.slice(-6).trim():t, H=N.map(()=>5), out=N.map(t=>cut(t,5));
  for(let g=0;g<60;g++){ const dup=out.map((c,i)=>out[i]!==N[i]&&out.indexOf(c)!==out.lastIndexOf(c)); if(!dup.some(Boolean)) break; dup.forEach((d,i)=>{ if(d) out[i]=cut(N[i],++H[i]); }); }
  return out; }
/* 회차별 숫자 한 줄(「온라인 8 · 상시-대면 5」, 11.564). Z=[[이름, 인원]…], 0명은 뺌.
   괄호 이름이 없는 긴 회차 이름은 가운데를 줄여 씀(ivBrkNames). 전체 이름은 title 과 화면 읽기 프로그램용 글자로 남김 */
function ivBrkHtml(Z){ const L=Z.filter(z=>z[1]).map(z=>[String(z[0]),z[1]]); if(!L.length) return ''; const C=ivBrkNames(L.map(z=>z[0]));
  const full=L.map(z=>z[0]+' '+z[1]).join(' · '), cut=L.map((z,i)=>C[i]+' '+z[1]).join(' · '), tip=cut!==full||full.length>36?` title="${esc(full)}"`:'';   /* 줄였거나 세 줄을 넘을 수 있으면(카드 한 줄 약 16자) 전체를 title 로 */
  return cut===full?`<span class="ivd ivbrk"${tip}>${esc(full)}</span>`:`<span class="ivd ivbrk"${tip}><span aria-hidden="true">${esc(cut)}</span><span class="sr-only">${esc(full)}</span></span>`; }
const ivSortF = (a,b) => IV_OUT.includes(a.status)-IV_OUT.includes(b.status)||(a.mode==='local')-(b.mode==='local')||String(a.slot||'').localeCompare(String(b.slot||''));
function ivAllRounds(){ const R=ivRounds(); return S.ui.ivAllClosed?R:R.filter(r=>r.open||ivAppsOf(r.id).some(a=>IV_DUP_ST.includes(a.status))); }
/* 지금 고른 회차 id. 전체 회차이거나 회차가 없으면 ''. 회차 신청자 목록(ivListBase)과 등록자 명단(392 ivRegIn)이 같은 값을 씀(11.564) */
function ivCurRid(){ const U=S.ui, R=ivRounds();
  if(U.ivRid===undefined&&ivAllRounds().length>1) U.ivRid=IV_ALL;
  return !R.length||U.ivRid===IV_ALL?'':(R.find(x=>x.id===U.ivRid)||R[0]).id; }
function ivListBase(){ const R=ivRounds(), rid=ivCurRid();
  if(!rid&&R.length){ const RR=ivAllRounds(), ids=new Set(RR.map(x=>x.id)); return {r:null,all:ivAll('app').filter(a=>ids.has(a.rid)).sort(ivSortF),rounds:RR,on:true}; }
  const r=R.find(x=>x.id===rid)||null; return {r,all:r?ivAppsOf(r.id).sort(ivSortF):[],rounds:r?[r]:[],on:false}; }
function ivListL(B){ const U=S.ui, f=IV_F.find(x=>x[0]===(U.ivF||''))||IV_F[0], q=String(U.ivQ||'').trim(), rr='';   /* 11.468: 회차별 단추(공통연수 · 상시 등)는 위 「면접 회차」 선택과 겹쳐 없앰 */
  const L0=B.all.filter(f[2]).filter(a=>!rr||a.rid===rr).filter(a=>!q||[a.name,a.phone,a.region,a.field].join(' ').includes(q)), C=ivrCols(L0);
  CF_REG.ivr={rows:L0,cols:C,sort:(k,d)=>{ U.ivSo={k,d}; }};   /* 머리글 거르기 · 정렬: 선택 · 문자 · 초기화도 이 목록을 씀(보이는 줄 = 처리할 줄) */
  return ivSortBy(cfApply('ivr',L0,C),U.ivSo,IVR_SORT); }
/* ===== 신청자 목록 머리글 정렬 · 거르기 (11.382) =====
   회차 · 상태 칸은 위 회차 칩 · 단계 칸(①~⑥)과 같은 일이라 정렬만. 조건은 S.ui.cf.ivr, 정렬은 S.ui.ivSo {k,d}(없으면 면접 일시순 그대로) */
const ivCvLab = a => { if(ivqIvDone(a)) return '면접 완료 기록'; const p=ivqCvRec(a); return p?(p.chk?'이력서 확인 완료':ivqSupSt(p)==='req'?'보완 요청 중':'이력서 확인 전'):a.tid?'이력서 미작성':'이력서 없음'; };
const IV_CV_ORD = ['기존','신규','이력서 확인 전','보완 요청 중','이력서 확인 완료','이력서 미작성','이력서 없음','면접 완료 기록'];
const ivSlotCf = a => a.mode==='local'?'지역 면접 대기':a.slot?ivDayLab(String(a.slot).slice(0,10)):'시간 없음';
const ivFldL = v => String(v||'').split(/\s*,\s*/).filter(Boolean);
const ivrCols = L0 => [{k:'slot',l:'면접 일시',v:ivSlotCf,ord:()=>[...new Set(L0.slice().sort((x,y)=>String(x.slot||'~').localeCompare(String(y.slot||'~'))).map(ivSlotCf))]},
  {k:'name',l:'이름 · 이력서',v:a=>[a.tid?'기존':'신규',ivCvLab(a)],ord:()=>IV_CV_ORD},{k:'region',l:'지역',v:a=>a.region||''},
  {k:'field',l:'희망 분야',v:a=>ivFldL(a.field),ord:()=>IV_FIELDS},{k:'ack',l:'안내 문자',v:a=>a.re?'다시 안내함':a.sent?'안내 문자 보냄':'안내 전',ord:()=>['안내 전','안내 문자 보냄','다시 안내함']}];
const IVR_SORT = {rid:a=>[ivRounds().findIndex(x=>x.id===a.rid),a.slot||''],slot:a=>[a.mode==='local'?'~':a.slot||'~'],name:a=>[a.name],region:a=>[a.region||'힣',a.name],field:a=>[(i=>i<0?99:i)(IV_FIELDS.indexOf(ivFldL(a.field)[0])),-(+a.years||0)],
  score:a=>[(ivAppAvg(a)||{avg:-1}).avg],status:a=>[IV_ST.findIndex(x=>x[0]===a.status),a.slot||'']};
/* 정렬 공용(두 목록): 첫 값만 오름 · 내림, 나머지는 같은 값끼리의 순서. 정렬 안 고르면 원래 순서 */
function ivSortBy(L,so,K){ const f=so&&K[so.k]; if(!f) return L; const sg=so.d==='desc'?-1:1;
  return L.map((a,i)=>[a,i]).sort(([a,i],[b,j])=>{ const x=f(a), y=f(b); for(let n=0;n<x.length;n++){ const c=typeof x[n]==='number'&&typeof y[n]==='number'?x[n]-y[n]:String(x[n]).localeCompare(String(y[n]),'ko',{numeric:true}); if(c) return n===0?c*sg:c; } return i-j; }).map(z=>z[0]); }
/* 머리글 칸 하나: 글자 = 정렬(sk 있을 때), 깔때기 = 거르기(cols 에 그 칸이 있을 때) */
function ivTh(t,so,k,l,cols,sk,extra){ const c=cols.find(x=>x.k===k), on=so&&so.k===k;
  return `<th class="${c&&cfOn(t,k)?'cfth-on':''}"${extra||''}${sk?` aria-sort="${on?(so.d==='desc'?'descending':'ascending'):'none'}"`:''}>${sk?`<button class="thsort ${on?'on':''}" data-act="ivsortk" data-t="${t}" data-v="${k}">${l} <span class="thsort-i">${(on)?ico((so.d==='desc')?'dn':'up'):ico('sort')}</span></button>`:l}${c?cfBtn(t,c):''}</th>`; }
const ivCfBar = (t,total,shown) => { const R=CF_REG[t], it=R?cfItems(t,R.cols):[]; return it.length?fActive(total,shown,it,t==='ivr'?'ivrcfx':'ivqcfx','명'):''; };
const ivSendOk = a => a.mode!=='local'&&!!a.slot&&!!mobileOf(a.phone)&&ivqResOk(a)&&!['cancel','done','noshow','pass','hold','fail'].includes(a.status);
/* 회차 이름표: 색 = 회차 순서(c0~c5), 글자 = 괄호 속 짧은 이름. suf 뒤에 붙일 글자(인원 등) · cut 긴 이름을 줄일지(true) 또는 이미 줄여 둔 이름(글자). 줄이면 전체 이름은 읽기용 글자로(11.565 평가 결과) */
const ivRTip = x => [x.title,x.place,x.from?md(x.from)+' ~ '+(x.to?md(x.to):''):''].filter(Boolean).join(' · ');
function ivRTag(x,suf,cut){ const i=x?ivRounds().findIndex(y=>y.id===x.id):-1; if(i<0) return ''; const full=ivRShort(x), sh=typeof cut==='string'?cut:cut?ivBrkNames([full])[0]:full;
  return `<span class="ivrc c${i%6}" title="${esc(ivRTip(x))}">${sh===full?esc(full):`<span aria-hidden="true">${esc(sh)}</span><span class="sr-only">${esc(full)}</span>`}${esc(suf||'')}</span>`; }
const ivRChip = a => ivRTag(ivFind(a.rid));
/* 회차 제목에서 끝의 괄호 이름을 뺀 것(이름표와 나란히 쓸 때 같은 말이 겹치지 않게): 「2026 강사면접(대면)」 → 「2026 강사면접」 */
const ivRLong = r => { const t=String((r&&r.title)||''); return t.replace(/\s*\([^)]+\)\s*$/,'').trim()||t||'회차'; };
const IV_PF = {p1:'new',p2:'time',ppool:'pool',psup:'sup',pall:'all',pcancel:'cancel',pother:'other',pdone:'ivdone'};
/* 단계 = [목록 키, 처리하는 사람(adm 관리자 · tch 강사 · jdg 심사위원), 이름, 설명, 사람이 있을 때 상태 문구]. 카드마다 처리하는 사람을 같은 자리에 표시(11.446) */
const IV_FLOW = [['p1','adm','① 등록 확인','이력서를 검토해 등록 확인 또는 보완 요청','처리 필요'],['p2','tch','② 면접 시간 선택','면접 안내 문자를 받은 강사가 시간 선택','선택 대기'],['need','adm','③ 일정 확정','신청 시간을 확인하고 일정 안내 문자 발송','처리 필요'],['sent','tch','④ 참석 회신','강사의 참석 회신 대기 · 24시간 뒤 다시 안내','회신 대기'],['ok','jdg','⑤ 면접 평가','심사위원 링크로 평가','평가 대기'],['done','adm','⑥ 결과 결정','평가 · 결과 탭에서 합격 · 보류 · 불합격 결정','처리 필요']];
const IV_WHO = {adm:'관리자',tch:'강사',jdg:'심사위원'};
const ivFlowN = (k,all) => IV_PF[k]?ivRegIn(ivCurRid()).filter(a=>ivqStOk(a,IV_PF[k])).length:all.filter((IV_F.find(x=>x[0]===k)||IV_F[0])[2]).length;
function ivFlowBar(all,cur,extra,hasR,B){ const n=k=>ivFlowN(k,all), on=!!(B&&B.on), U=S.ui;
  const brk=k=>{ if(!on) return ''; if(IV_PF[k]) return ivBrkHtml(ivqBrk(IV_PF[k]));
    const fn=(IV_F.find(x=>x[0]===k)||IV_F[0])[2]; return ivBrkHtml(B.rounds.map(x=>[ivRShort(x),all.filter(a=>a.rid===x.id&&fn(a)).length])); };
  /* 11.470 단추 이름: 회차 명단(면접 신청 기록) · 이력서만 제출(이력서를 냈고 면접 시간을 고르지 않음). 신규 등록자 전체(pall)는 단추를 없애고 기본 보기로만 씀 */
  const tip={ppool:'이력서를 냈고 면접 시간은 아직 고르지 않은 사람입니다. 보완 요청 중 · 재선택 대기 · 다른 대학 면접은 따로 봅니다',pdone:'강사 명단에 면접 점수가 있거나, 기존 점수로 등록을 마친 사람',psup:'이력서 보완을 요청해 강사가 고치는 중인 사람'};
  const side=[['ppool','이력서만 제출'],['psup','보완 요청 중'],['dup','다른 회차 중복'],['pdone','면접 완료 기록'],['pother','타대학 점수 요청'],['wait','지역 면접 대기'],['res','결과 나옴'],['cancel','취소 · 불참'],['pcancel','등록 취소']].map(([k,l])=>n(k)?`<button class="ivp ${cur===k?'on':''}" data-act="ivf" data-v="${k}" aria-pressed="${cur===k}"${tip[k]?` title="${tip[k]}"`:''}>${l} ${n(k)}</button>`:'').join('');
  /* 3단계 ④(11.388): 공통 단계 막대(.stg) 모양. 관리자 차례이고 사람이 있으면 「할 일 n」, 강사 차례면 「강사 차례」. 같은 단계를 다시 누르면 전체 */
  const G=[['등록',2],['일정 조율',2],['면접 · 결과',2]];
  const btn=IV_FLOW.map(([k,who,t,d,st],i)=>{ const c=n(k), off=!IV_PF[k]&&!hasR, now=who==='adm'&&c&&!off, [sl,sc]=off?['회차 없음','']:c?[st,now?'now':who==='jdg'?'jdg':'']:['대상 없음','none'];
    return `<button class="stg-b ${cur===k?'on':''} ${now?'now':''}" ${k==='done'?'data-act="ivtab" data-v="judge"':`data-act="ivf" data-v="${cur===k?'':k}" aria-pressed="${cur===k}"`} ${off?'disabled':''} title="${esc(d+(off?' · 면접 회차를 열면 보입니다':''))}"><span class="stg-who w-${who}">${IV_WHO[who]} 처리</span><span class="stg-t"><span class="stg-d" aria-hidden="true">${i+1}</span><span class="stg-tt">${esc(t.replace(/^\S+\s/,''))}</span></span><span class="stg-n">${off?'-':c}<small>명</small></span><span class="stg-s ${sc}">${esc(sl)}</span>${brk(k)}</button>`; });
  let at=0; const bar=stgWrap(G.map(([l,k])=>({l,items:btn.slice(at,at+=k)})),'role="group" aria-label="면접 진행 단계"').replace('class="stg"','class="stg ivstg"');
  return `${bar}
   <div class="btool ivtool">${hasR?`<button class="ivp all ${cur===''?'on':''}" data-act="ivf" data-v="" aria-pressed="${cur===''}" title="위에서 고른 회차에 면접을 신청한 사람 전체(취소 · 불참 제외)">${on?'전체 회차 명단':'회차 명단'} ${n('')}</button>`:''}${side}${extra||''}${hasR?`<span class="small muted ivtool-n">①~⑥ 단계 모두 ${on?'전체 회차 합계':'고른 회차 기준'}</span>`:''}</div>`; }
/* 11.435 신청자 표: 이름 칸은 이름 · 신규/기존 / 휴대폰 · 주의 사항 두 줄. 이력서 상태는 「안내 · 확인」 칸에서 다음 할 일과 함께 */
const ivResChipOf = a => { if(ivqIsPool(a)) return ''; const p=ivqCvRec(a); if(!p) return a.tid||a.status==='cancel'?'':'<span class="ivp bad" title="신규 강사 등록(이력서) 없이 면접 시간만 신청했습니다">이력서 미제출</span>'; const b=ivqBucket(p); return b==='done'||(!b&&p.chk)?'':ivqResChip(p); };
const ivRowWarns = a => { const W=[], D=ivDupOf(a); if(!['pass','hold','fail','cancel'].includes(a.status)&&ivqIvDone(a)&&!/면접 완료 기록/.test(ivResChipOf(a))) W.push(['면접 완료 기록','강사 명단에 면접 점수가 이미 있습니다. 면접을 다시 보지 않아도 되는지 확인해 주세요']);
  if(D.length) W.push([`${D.map(x=>ivRTitle(x.rid)).join(' · ')}에도 신청`,'같은 이름 · 휴대폰으로 다른 회차에도 신청했습니다. 이름을 눌러 남기지 않을 신청을 취소해 주세요']);
  if(ivCvOn()&&ivCvNeed(a)) W.push(a.csent?[`작성 요청함 ${ivqMd(a.csent)}`,`이력서 작성 요청 문자 ${+a.cn||1}회`]:['이력서 미작성','기존 강사지만 강사 이력서를 아직 내지 않았습니다']);
  return W; };
function ivAckCell(a){ const rc=ivResChipOf(a), ak=ivAckCell0(a); return rc&&ak!==rc?`<div class="ivr-ack">${rc}${ak&&ak!=='<span class="small muted">-</span>'?ak:''}</div>`:ak; }
function ivAckCell0(a){ if(a.status==='ok') return `<span class="ivp ok">참석 확정</span> <span class="small muted">${esc(String(a.ack||'').replace(' (관리자)',' · 관리자 처리'))}</span>`;
  if(a.status==='chg') return `<span class="ivp bad">강사 변경 요청</span>${a.note?`<div class="small lv-crit">${esc(a.note)}</div>`:''}`;
  if(['applied','chg'].includes(a.status)&&a.mode!=='local'&&!ivqResOk(a)) return ivResChipOf(a)||'<span class="ivp w" title="등록 확인을 마쳐야 일정을 확정할 수 있습니다">등록 확인 후 일정 확정</span>';
  if(a.status==='applied'&&a.mode!=='local'&&a.slot) return `<button class="btn sm pri" data-act="ivconf" data-v="${esc(a.id)}">일정 확정</button>`;
  if(a.status!=='sent') return a.mode==='local'?'<span class="small muted">개별 안내 대상</span>':'<span class="small muted">-</span>';
  const h=ackHrs(a.sent), re=a.n?` · 재안내 ${a.n}회`:'';
  return h>=ACK_H.call?`<span class="ivp bad">유선 확인 필요</span> <span class="small muted">안내 후 ${h}시간${re}</span>`:h>=ACK_H.re?`<span class="ivp w">재안내 필요</span> <span class="small muted">안내 후 ${h}시간${re}</span>`:`<span class="ivp g">회신 대기</span> <span class="small muted">안내 후 ${h}시간${re}</span>`; }
function ivAppView(){ const U=S.ui, R=ivRounds(), pool=ivRegAll(), B=ivListBase(), r=B.r, all=B.all, hasR=!!r||B.on;
  if(!R.length&&!pool.length) return `<div class="panel muted">아직 신청자가 없습니다. 「회차 · 일정표」에서 면접 회차를 열면 강사가 신청할 수 있습니다.</div>`;
  if(U.ivF===undefined) U.ivF=['p1','need','ok','done'].find(k=>(IV_PF[k]||hasR)&&ivFlowN(k,all))||(hasR?'':'ppool');
  if(!hasR&&!IV_PF[U.ivF]) U.ivF='ppool';
  const fk=U.ivF||'', pf=IV_PF[fk];
  const D=ivDB(), hm=D.at?(d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'))(new Date(D.at)):'';
  const fresh=`<span class="ivfresh">${hm?`<span class="small muted">${hm} 기준</span>`:''}<button class="btn sm" data-act="ivreload" title="강사가 그사이 한 등록 · 면접 신청 · 변경을 다시 불러옵니다">새로 고침</button></span>`;
  const AR=ivAllRounds(), live=x=>ivAppsOf(x.id).filter(a=>a.status!=='cancel').length, arN=AR.reduce((n,x)=>n+live(x),0);
  const opt=x=>`<option value="${esc(x.id)}" ${!B.on&&r&&x.id===r.id?'selected':''}>${esc(x.title||'(제목 없음)')}${S.adminOrg?'':' · '+esc(orgShort(x.org))} · ${live(x)}명</option>`, oR=R.filter(x=>x.open), cR=R.filter(x=>!x.open);
  const sel=`<label class="f" style="min-width:min(300px,100%)">면접 회차<select id="iv-rid">${R.length>1?`<option value="${IV_ALL}" ${B.on?'selected':''}>전체 회차 (${AR.length}개 · 신청자 ${arN}명)</option>`:''}${oR.length?`<optgroup label="열린 회차">${oR.map(opt).join('')}</optgroup>`:''}${cR.length?`<optgroup label="닫힌 회차">${cR.map(opt).join('')}</optgroup>`:''}</select></label>`;
  const info=B.on?`<div class="small muted ivallinfo"><span><b>전체 회차</b> · ${AR.length}개 회차를 함께 봅니다. 일정 확인 · 안내 문자 · 시간 변경은 줄마다 그 사람 회차로 처리됩니다.</span><label class="row" style="gap:6px;flex-wrap:nowrap"><input type="checkbox" data-act="ivallclosed" ${U.ivAllClosed?'checked':''}>닫힌 회차도 함께 보기</label></div>`
    :r?`<div class="small muted">${esc(r.place||'')} · 신청 ${esc(r.from?md(r.from):'-')} ~ ${esc(r.to?md(r.to):'-')} · <span class="ivp ${ivState(r)[1]}">${ivState(r)[0]}</span></div>`:'';
  const top=hasR?`<div class="row between" style="gap:8px;flex-wrap:wrap">${sel}${info}${fresh}</div>`:`<div class="row between" style="gap:8px;flex-wrap:wrap"><div class="small muted">열린 면접 회차가 없습니다. 3~6단계는 「회차 · 일정표」에서 회차를 열면 보입니다.</div>${fresh}</div>`;
  const flow=ivFlowBar(all,fk,pf?`<input id="ivq-q" value="${esc(U.ivqQ||'')}" placeholder="이름 · 휴대폰 · 소속 찾기…" aria-label="신규 등록자 찾기" style="margin-left:auto;min-width:200px">`:`<input id="iv-q" value="${esc(U.ivQ||'')}" placeholder="이름 · 휴대폰 · 지역 찾기…" aria-label="신청자 찾기" style="margin-left:auto;min-width:200px">`,hasR,B);
  return `<div class="panel stack">${top}${ivLostBox()}${flow}${pf?ivqView(pf):ivRoundList(B)}${ivqSupDlg()}${ivqKeepDlg()}</div>`; }   /* 보완 요청 창은 두 목록(등록자 · 회차 신청자) 어디서 눌러도 뜨게 여기서 한 번 */
/* 회차 신청자 줄을 펼치면: 이력서가 있으면(자기 기록 · 같은 사람의 신규 등록) 이력서 · 등록 확인 · 보완 요청, 기존 강사는 강사 명단 정보, 둘 다 아니면 이력서 미등록 안내 */
function ivRDetail(a){ return ivDupBox(a)+ivRDetail0(a); }
function ivRDetail0(a){ const p=ivqCvRec(a); if(p) return ivqDetail(p);
  const t=a.tid&&(S.instructors||[]).find(x=>x.id===a.tid);
  if(!t) return `<div class="ivqlock"><b>이력서 미등록</b><span>신규 강사 등록(이력서) 없이 면접 시간만 신청한 분입니다. 신청 때 적은 정보: ${esc([a.region,a.field,a.years!=null&&a.years!==''?a.years+'년':''].filter(Boolean).join(' · ')||'-')}</span><span>강사 신청 페이지 「면접」의 「이미 신청했어요 · 신청 확인」으로 들어와 강사 정보를 입력하도록 안내해 주세요. 같은 이름 · 휴대폰으로 내면 이 신청에 이력서가 연결됩니다.</span></div>`;
  const kv=(k,v)=>v?`<div><span class="muted">${k}</span> ${esc(v)}</div>`:'';
  return `<div class="ivrinst"><div class="small"><b>기존 강사</b> <span class="muted">강사 명단에 있는 분입니다</span></div>
   ${ivCvNeedBox(a,t)}<div class="ivrinst-g small">${kv('소속',t.org||t.univ||'')}${kv('구분',t.kind||'')}${kv('분야',[].concat(t.fields||t.field||[]).join(', '))}${kv('경력',t.years!=null&&t.years!==''?t.years+'년':'')}${kv('지역',t.region||a.region||'')}${kv('연락처',a.phone||t.phone||'')}</div>${ivInstCvBox(t)}</div>`; }
/* 기존 강사 이력서: ① 강사 명단에 옮겨 둔 이력서(t.cv, 면접 합격 때 서버가 옮김) → 같은 이력서 모양 · 인쇄 ② 없으면 강사서류에 등록한 학력 · 경력(호서대 계정, docsCall profiles) ③ 둘 다 없으면 없음 안내 */
const ivInstCvApp = t => t&&t.cv&&Object.keys(t.cv).length?{id:'inst:'+t.id,pid:t.id,name:t.name,phone:t.phone||'',email:t.email||'',cv:t.cv}:null;
function ivInstCvBox(t){ const x=ivInstCvApp(t);
  if(x){ ivqPhotoLoad(t.id); const ph=IVQ_PH[t.id]; return `<div class="ivrcv"><div class="row" style="gap:6px;align-items:center;margin:8px 0"><b class="small">등록된 이력서</b><span class="small muted">강사 명단에 저장된 이력서</span><button class="btn sm pri" data-act="ivqprint" data-v="${esc(x.id)}">이력서 보기 · 인쇄</button></div>${ivqCvHtml(x,false,ph||'',IVQ_SGI[t.id]||'')}</div>`; }
  if(!pfOn()) return `<div class="small muted" style="margin-top:6px">강사 명단에 저장된 이력서가 없습니다.</div>`;
  docProfLoad([t.id]); const P=pfOf(t), head='<b class="small">강사서류 이력</b> <span class="small muted">강사서류에 등록한 학력 · 경력</span>';
  if(P===undefined||(P===null&&DOC_PF.busy)) return `<div class="ivrcv small" style="margin-top:8px">${head}<div class="muted">불러오는 중…</div></div>`;
  if(P===null) return `<div class="ivrcv small" style="margin-top:8px">${head}<div class="muted">강사서류에서 불러오지 못했습니다. ${esc(DOC_PF.err||'')}</div></div>`;
  if(!P) return `<div class="small muted" style="margin-top:8px">강사 명단 · 강사서류 모두 등록된 이력서가 없습니다.</div>`;
  const txt=o=>o&&typeof o==='object'?Object.values(o).filter(v=>typeof v==='string'||typeof v==='number').map(String).filter(Boolean).join(' · '):String(o||''),
    tb=(lab,L)=>`<tr><th>${lab}</th><td>${(L||[]).length?(L||[]).map(o=>`<div>${esc(txt(o))}</div>`).join(''):'<span class="muted">-</span>'}</td></tr>`;
  return `<div class="ivrcv small" style="margin-top:8px">${head}<table class="ivqcv-t" style="margin-top:4px">${P.birth?`<tr><th>생년월일</th><td>${esc(P.birth)}</td></tr>`:''}${tb('학력',P.edu)}${tb('경력',P.career)}${P.cert||P.certs||P.lic?tb('자격증',P.cert||P.certs||P.lic):''}</table></div>`; }
/* ===== 기존 강사 이력서 (2026-12-14) =====
   기존 강사도 신규 강사와 같은 이력서를 강사 화면 「면접」에서 냄(서버 teacherIvCv, 2026.12.14-6). 낸 이력서는 ivqCvRec 로 찾아 신규 강사와 똑같이 보기 · 확인 · 보완.
   아직 안 낸 사람: 줄에 「이력서 미작성」 · 「작성 요청함」, 펼치면 요청 문자 단추. 요청 문자 보낸 표시는 csent · cn(ivPatch).
   미리 채울 값: 강사서류에 등록한 생년월일 · 학력 · 경력 · 자격증을 이 화면이 가져와 강사 기록 t.cvPre 에 둠 → 서버가 강사 화면에 iv.pre 로 보냄 */
const ivCvOn = () => !S.adminOrg&&typeof srvAtLeast==='function'&&srvAtLeast('2026.12.14-6');
const ivCvNeed = a => !!(a&&a.tid&&IV_LIVE.includes(a.status)&&!ivqCvRec(a)&&!ivqIvDone(a));
const IV_CV_SMS = '[{대학}] {이름}님, 강사 면접 전에 강사 이력서 작성이 필요합니다.\n강사 포털에 로그인한 뒤 「면접」 메뉴에서 이력서를 작성해 제출해 주세요. 강사서류에 등록한 학력 · 경력은 미리 채워 두었습니다.{면접안내}\n{접속주소}\n문의. {담당자} {담당자전화}';
function ivCvReqText(a){ const url=S.webAppUrl?S.webAppUrl+'?r=teacher&v=iv':'', when=a.slot?ivSlotLab(a.slot):'';
  return smsSafe(IV_CV_SMS.replace(/\{([^{}\s]+)\}/g,(all,k)=>({대학:orgShort(a.org||MY_ORG),이름:a.name,면접안내:when?`\n신청하신 면접 시간(${when})은 그대로입니다.`:'',접속주소:url,담당자:smsWho(),담당자전화:smsTel()}[k]??all)).replace(/\n{3,}/g,'\n\n').trim()); }
function ivCvReqSend(L){ L=L.filter(x=>mobileOf(x.phone)); if(!L.length){ toast('이력서 작성 요청을 보낼 사람이 없습니다 (기존 강사 · 이력서 미작성 · 휴대폰 있음)'); return; }
  if(!confirm(`${L.length}명에게 강사 이력서 작성 요청 문자를 보낼까요?\n${L.slice(0,5).map(x=>x.name).join(', ')}${L.length>5?` 외 ${L.length-5}명`:''}`)) return;
  smsBrSend(L.map(x=>({key:'ivcv:'+x.id,name:x.name,phone:mobileOf(x.phone),title:'강사 이력서 작성 요청',body:ivCvReqText(x)})),'강사 이력서 작성 요청');
  const iso=new Date().toISOString(); ivPatch(L.map(x=>({id:x.id,set:{csent:iso,cn:(+x.cn||0)+1}}))); }
function ivCvNeedBox(a,t){ if(!ivCvOn()||!ivCvNeed(a)) return '';
  const pre=t.cvPre, n=pre?['birth'].filter(k=>pre[k]).length+(pre.edu||[]).length+(pre.career||[]).length+(pre.cert||[]).length:0;
  return `<div class="ivqlock wait" style="margin:6px 0"><b>강사 이력서를 아직 내지 않았습니다.</b><span>강사 화면 「면접」 메뉴에서 신규 강사와 같은 이력서를 작성합니다. 면접 시간은 그대로입니다. ${n?'강사서류의 학력 · 경력을 미리 채워 두었습니다.':pfOn()?'강사서류에서 미리 채울 학력 · 경력을 가져오는 중이거나 등록된 것이 없습니다.':''}${a.csent?` 요청 문자 ${+a.cn||1}회 · 마지막 ${esc(ivqMd(a.csent))}`:''}</span><span><button class="btn sm" data-act="ivcvreq1" data-v="${esc(a.id)}" ${mobileOf(a.phone)?'':'disabled title="휴대폰 번호가 없습니다"'}>${a.csent?'이력서 작성 요청 문자 다시 보내기':'이력서 작성 요청 문자 보내기'}</button></span></div>`; }
/* 강사서류 → t.cvPre: 강사서류 행 하나(칸 이름은 강사서류 것)를 이력서 칸으로. 이름을 아는 칸은 그 자리에, 나머지는 남은 자리에 차례로(하나 남으면 「~」로 이어 붙임) */
function ivPreRows(L,map,ks){ return (Array.isArray(L)?L:[]).slice(0,3).map(o=>{ if(!o||typeof o!=='object') return null;
    const E=Object.entries(o).filter(([,v])=>(typeof v==='string'||typeof v==='number')&&String(v).trim()).map(([k,v])=>[k,String(v).trim().slice(0,60)]), r={}, used=new Set();
    Object.entries(map).forEach(([d,src])=>{ const h=E.find(([k])=>src.includes(k)); if(h){ r[d]=h[1]; used.add(h[0]); } });
    const rest=E.filter(([k])=>!used.has(k)).map(([,v])=>v), left=ks.filter(k=>!r[k]);
    if(left.length===1) r[left[0]]=rest.join(' ~ '); else left.forEach(k=>{ if(rest.length) r[k]=rest.shift(); });
    return r; }).filter(r=>r&&Object.values(r).some(Boolean)); }
const ivPreOf = P => ({at:kstNow().slice(0,10),birth:/^\d{4}-\d{2}-\d{2}$/.test(String(P.birth||''))?P.birth:'',edu:ivPreRows(P.edu,{s:['school','name'],m:['major','dept']},['p','s','m']),career:ivPreRows(P.career,{s:['place','org'],m:['note','role','job']},['p','s','m']),cert:ivPreRows(P.cert||P.certs||P.lic,{n:['name','title'],o:['org','issuer','by']},['d','n','o'])});
/* 면접 대상이 될 수 있는 기존 강사(점수 · 면제 없음) 중 아직 안 가져온 사람만, 60명씩. 강사서류에 없던 사람은 7일 뒤 다시 봄 */
const IV_PRE={on:false};
function ivPreSync(){ if(IV_PRE.on||!ivCvOn()||!pfOn()||typeof docsCall!=='function') return; IV_PRE.on=true;
  const day=kstNow().slice(0,10), old=d=>!d||(new Date(day)-new Date(d))/864e5>=7, need=(S.instructors||[]).filter(t=>!t.example&&!t.ivSkip&&!(t.ivScores||[]).length&&(!t.cvPre||(!t.cvPre.birth&&!(t.cvPre.edu||[]).length&&old(t.cvPre.at))));
  if(!need.length) return; let ch=Promise.resolve(), n=0;
  for(let i=0;i<need.length;i+=60){ const part=need.slice(i,i+60);
    ch=ch.then(()=>docsCall('profiles',{who:part.map(t=>({id:t.id,name:String(t.name||'').replace(/\s/g,''),tel4:digits(t.phone).slice(-4)}))})).then(j=>{ const P=j.profiles||{}; part.forEach(t=>{ const p=P[t.id]; t.cvPre=p&&typeof p==='object'?ivPreOf(p):{at:day}; if(p&&typeof p==='object'){ DOC_PF.map[t.id]=p; n++; } }); }); }
  ch.then(()=>{ if(n) toast(`강사서류 학력 · 경력 ${n}명을 이력서 미리 채우기에 넣었습니다 · 저장 중…`); save(); }).catch(e=>{ console.warn('강사서류 이력 가져오기',e); }); }
/* 선택 작업 줄(3단계 ④): 선택 n명 · 문자 묶음 · 일정 묶음 · (구분선 뒤) 위험 묶음. 단추는 꺼 두지 않고, 누를 때 대상이 없으면 이유를 알림(ivNoSel).
   문자 보내기 스크립트가 없으면 단추마다 「설치 필요」를 붙이지 않고 줄 아래 안내 한 줄로 */
function ivActBar(P,sendable,on){ const U=S.ui, cv=ivCvOn()?P.filter(ivCvNeed).length:0, rs=P.filter(ivResetOk).length, k=x=>x?` (${x})`:'', br=!S.adminOrg;
  return `<div class="ivactbar" role="toolbar" aria-label="고른 신청자 작업"><span class="ivsel">선택 <b>${P.length}</b>명</span>
   <span class="ivgrp"><span class="ivgl">문자</span>${br?`<button class="btn sm ${sendable.length?'pri':''}" data-act="ivsms" title="${SMS_BR.on?'i-ONE 캠퍼스 문자 화면에 수신자 · 내용을 채웁니다':'문자 보내기 스크립트가 아직 연결되지 않았습니다 · 누르면 설치 안내'}">안내 문자 보내기${k(sendable.length)}</button>`:''}<button class="btn sm" data-act="ivsmsx" title="i-ONE 대학 양식 엑셀(안내 문자)">엑셀 받기${k(sendable.length)}</button>${ivCvOn()&&br?`<button class="btn sm" data-act="ivcvreq">이력서 작성 요청${k(cv)}</button>`:''}<button class="btn sm tx" data-act="ivtpl" ${on?'disabled title="안내 문자 문구는 회차마다 따로 있습니다. 회차를 하나 고르면 고칠 수 있습니다"':''}>${U.ivTpl&&!on?'문구 닫기':'문구 수정'}</button></span>
   <span class="ivgrp"><span class="ivgl">일정</span><button class="btn sm" data-act="ivsent">일정 확정 처리${k(sendable.length)}</button></span>
   <span class="ivgrp ivdanger"><button class="btn sm danger-o" data-act="ivreset" title="고른 면접 시간을 지우고 강사가 다시 고르게 합니다">일정 초기화${k(rs)}</button><button class="btn sm danger-o" data-act="ivdelsel">선택 삭제${k(P.length)}</button></span></div>
   <div class="small muted ivactnote">안내 문자 발송과 일정 확정은 면접 시간을 선택한 신청자에게만 적용됩니다.${br&&!SMS_BR.on?' <span class="lv-warn">문자 발송 스크립트 미연결.</span> 「안내 문자 보내기」에서 설치 안내를 확인하거나, 「엑셀 받기」로 발송하십시오.':''}</div>`; }
const ivNoSel = (what,cond) => toast(`${what} 대상이 없습니다. 표 왼쪽 칸에서 ${cond} 먼저 골라 주세요.`);
function ivRoundList(B){ if(ivCvOn()) setTimeout(ivPreSync,0); const U=S.ui, r=B.r, all=B.all, on=B.on, cs=on?8:7, rOf=a=>ivFind(a.rid)||r;
  const L=ivListL(B), sel=U.ivSel||{}, P=L.filter(a=>sel[a.id]), sendable=P.filter(ivSendOk), RC=CF_REG.ivr, th=(k,l,sk)=>ivTh('ivr',U.ivSo,k,l,RC.cols,sk);
  const stSel=a=>IV_POST[a.status]?`<span class="ivr-post"><span class="ivp ${ivSt(a.status)[2]}">${IV_POST[a.status]}</span>${a.status==='kept'?'':`<button type="button" class="lnk small" data-act="ivrsgo" data-v="${esc(a.id)}">결과에서 ${a.status==='done'?'결정':'바꾸기'}</button>`}</span>`
    :`<select class="ivr-st" data-ivst="${esc(a.id)}" aria-label="${esc(a.name)} 상태">${IV_ST.filter(s=>IV_ST_PRE.includes(s[0])||s[0]===a.status).map(s=>`<option value="${s[0]}" ${s[0]===a.status?'selected':''}>${s[1]}</option>`).join('')}</select>`;
  return `<div class="stack">
   ${ivActBar(P,sendable,on)}
   ${U.ivTpl&&!on?`<div class="ivtpl"><textarea id="iv-sms" rows="7">${esc(ivSmsTpl(r))}</textarea><div class="small muted">넣을 수 있는 말: {이름} {일시} {장소} {주소} {회차} {대학} {접속주소} {담당자} {담당자전화}</div><div class="row" style="gap:6px"><button class="btn sm pri" data-act="ivtplsave">문구 저장</button><button class="btn sm" data-act="ivtpldef">기본 문구로</button></div><div class="ivpv">${esc(L[0]?ivSmsText(L[0],r):ivSmsText({name:'김하늘',slot:''},r))}</div></div>`:''}
   ${ivCfBar('ivr',RC.rows.length,L.length)}
   ${L.length?`<div class="il-hint">${IL_INFO}신청자 이름을 누르면 이력서와 등록 확인 · 보완 요청 메뉴가 아래에 표시됩니다.</div>`:''}
   <div class="tw" style="max-height:560px;overflow:auto"><table class="noenh ivrt"><thead><tr><th style="width:30px"><input type="checkbox" data-act="ivselall" ${L.length&&P.length===L.length?'checked':''} aria-label="모두 선택"></th>${on?th('rid','회차',1):''}${th('slot','면접 일시',1)}${th('name','이름 · 휴대폰',1)}${th('region','지역',1).replace('<th','<th class="ivc-rg"')}${th('field','분야 · 경력',1)}${th('status','진행 상태',1)}${th('ack','다음 처리',0)}</tr></thead><tbody>
   ${L.length?L.map(a=>`<tr class="${a.status==='cancel'?'muted':''}${U.ivROpen===a.id?' il-on':''}"><td><input type="checkbox" data-act="ivsel" data-v="${esc(a.id)}" ${sel[a.id]?'checked':''} aria-label="${esc(a.name)} 선택"></td>${on?`<td>${ivRChip(a)}</td>`:''}
     <td class="nowrap">${a.mode==='local'?`<span class="ivp g">${esc(a.lvenue||'지역')} 대기</span>`:!a.slot&&a.status==='chg'?`<span class="ivp bad" title="강사가 변경 요청을 보내 고른 시간을 비웠습니다. 강사가 새 시간을 고르거나 「시간 · 회차 변경」으로 정해 주세요">시간 재선택 대기</span>${ivPrevTxt(a)?`<div class="small muted">${esc(ivPrevTxt(a))}</div>`:''}`:esc(ivSlotLab(a.slot)||'-')}${ivSlotChgOk(a)?` · <button type="button" class="lnk ivr-chg ${U.ivSlotEd===a.id?'on':''}" data-act="ivslotx" data-v="${esc(a.id)}" aria-expanded="${U.ivSlotEd===a.id}" title="면접 시간 · 회차 변경">변경</button>`:''}</td><td class="ivrname"><div class="ivr-l1"><button type="button" class="ivr-nm" data-act="ivropen" data-v="${esc(a.id)}" aria-expanded="${U.ivROpen===a.id}">${esc(a.name)}</button>${a.tid?'<span class="ivp g" title="강사 명단에 있는 사람(이름 · 휴대폰 같음)">기존</span>':'<span class="ivp p">신규</span>'}</div><div class="ivr-l2"><span class="mono">${esc(a.phone||'')}</span><span class="ivr-rg2">${esc(ivRgShort(a.region))}</span>${ivRowWarns(a).map(w=>`<span class="ivr-w" title="${esc(w[1])}">${esc(w[0])}</span>`).join('')}</div></td>
     <td class="small nowrap ivc-rg" title="${esc(a.region||'')}">${esc(ivRgShort(a.region))}</td><td class="small">${esc(a.field||'')}${a.years!=null&&a.years!==''?`<div class="muted">경력 ${esc(a.years)}년</div>`:''}</td><td>${stSel(a)}</td><td class="small">${ivAckCell(a)}</td></tr>${U.ivSlotEd===a.id?`<tr class="cmprow"><td colspan="${cs}" style="padding:12px 14px;background:var(--sunk)">${ivSlotEdBox(a,rOf(a))}</td></tr>`:''}${U.ivROpen===a.id?`<tr class="cmprow"><td colspan="${cs}" style="padding:10px 12px;background:var(--sunk)">${ivRDetail(a)}</td></tr>`:''}`).join(''):`<tr><td colspan="${cs}" class="muted small">${RC.rows.length&&!L.length?'머리글 거르기 조건에 맞는 신청자가 없습니다. 위 조건 칩의 ×로 풀 수 있습니다.':all.length?'이 조건에 맞는 신청자가 없습니다.':'아직 신청자가 없습니다. 강사 신청 페이지에서 면접 신청을 받으면 여기에 쌓입니다.'}</td></tr>`}
   </tbody></table></div>
   ${all.some(a=>a.mode==='local')?`<div class="small muted">지역 면접 대기: 천안·아산 밖 시군에서 「지역 연수 때 면접」을 고른 분입니다. 지역 면접 일정이 정해지면 직접 안내해 주세요. (${[...new Set(all.filter(a=>a.mode==='local').map(a=>a.lvenue||'지역'))].map(v=>`${esc(v)} ${all.filter(a=>a.mode==='local'&&(a.lvenue||'지역')===v).length}명`).join(' · ')})</div>`:''}</div>`; }
function ivSendMark(ids,re){ const iso=new Date().toISOString(), L=[];
  ids.forEach(id=>{ const a=ivFind(id); if(!a) return; const o={...a}; if(o.status==='applied'||(o.status==='chg'&&!re)) o.status='sent'; if(re||o.sent){ o.re=iso; o.n=(+o.n||0)+(o.sent?1:0); } if(!o.sent) o.sent=iso; L.push(o); });
  if(L.length) ivPut(L); }
async function ivSmsXlsx(L,r){ await orgNotesLoad(true); const J=L.map(a=>({phone:digits(mobileOf(a.phone)),name:a.name,body:ivSmsText(a,ivFind(a.rid)||r)})).filter(j=>/^01\d{8,9}$/.test(j.phone)), msg={t:'',set textContent(v){ this.t=v; toast(v); },get textContent(){ return this.t; }};
  if(!J.length){ toast('휴대폰 번호가 있는 신청자가 없습니다'); return false; }
  const base=`${(r&&r.title)||'강사 면접'} 안내 문자 (${J.length}명)`; let ok=true;
  if(smsForm()) ok=await sfDown(smsForm(),J,base,msg)===true;
  else { const wb=XLSX.utils.book_new(), ws=XLSX.utils.aoa_to_sheet([['연락처','이름','문자 내용','바이트','구분','면접 일시']].concat(J.map((j,i)=>{ const n=smsBytes(j.body); return [j.phone,j.name,j.body,n,smsKind(n),ivSlotLab(L[i]&&L[i].slot)]; }))); ws['!cols']=[{wch:14},{wch:10},{wch:80},{wch:8},{wch:10},{wch:16}]; XLSX.utils.book_append_sheet(wb,ws,'문자 발송'); await saveXlsx(wb,base+'.xlsx',msg); ok=!/못했|취소|쓸 수 없/.test(msg.t||''); }
  return ok; }
/* 지금 회차 · 필터에서 고른 신청 전부(취소 · 휴대폰 없음 포함) — 초기화 · 삭제용 */
function ivSelL(){ const sel=S.ui.ivSel||{}; return ivListL(ivListBase()).filter(a=>sel[a.id]); }
function ivPick(){ const B=ivListBase(), sel=S.ui.ivSel||{}; return {r:B.r,L:ivListL(B).filter(a=>sel[a.id]&&ivSendOk(a))}; }
function ivAct(a,el){ const U=S.ui;
  switch(a){
    case 'ivcfg': { const c=ivDB().list.find(o=>o.kind==='cfg')||{kind:'cfg',id:'ivcfg',org:MY_ORG}; ivPut({...c,noScoreNotice:el.checked},el.checked?'강사 화면에 면접 완료 기록 없음 안내를 띄웁니다':'면접 완료 기록 없음 안내를 껐습니다'); return true; }
    case 'ivreload': S.ivDB={list:(S.ivDB&&S.ivDB.list)||[],loaded:false}; ivLoad(true); return true;
    case 'ivlostfix': { const x=ivLostNow().find(y=>y.id===el.dataset.v); if(!x) return false;
      if(!confirm(`${x.name}님을 ${x.title||'면접'} ${ivSlotLab(x.slot)} 면접 신청으로 되살릴까요?\n되살린 뒤 「③ 일정 확인」에서 평소처럼 일정 확인 · 안내 문자를 보내 주세요.`)) return false;
      el.disabled=true; el.textContent='되살리는 중…';
      run('adminIvRestore',ADMIN_KEY,x.id,x.rid,x.slot).then(d=>{ if(d&&d.rec){ const L=ivDB().list, i=L.findIndex(o=>o.id===d.rec.id); if(i>=0) L[i]=d.rec; (ivDB().sv||(ivDB().sv={}))[d.rec.id]=d.rec.upd||''; } toast(`${x.name}님의 면접 시간을 되살렸습니다`); bgRender(); })
        .catch(e=>{ toast('되살리지 못했습니다: '+(typeof errMsg==='function'?errMsg(e):e)); ivLoad(true); }); return false; }
    case 'ivlostok': { if(!confirm('지워진 면접 시간 안내를 닫을까요?\n되살리지 않은 신청은 강사에게 따로 연락해 주세요. 닫으면 다시 보이지 않습니다.')) return false; IV_LOST=[]; ivPut({...ivCfgRec(),lostOk:grToday()},'안내를 닫았습니다'); return true; }
    case 'ivreggo': U.ivTab='judge'; U.ivJdSub='reg'; ivRegSeen(); U.ivEdit=null; U.ivFEdit=null; window.scrollTo({top:0}); setTimeout(()=>{ const b=document.querySelector('[data-act=ivjdsub][data-v="reg"]'); if(b) b.focus({preventScroll:true}); },0); return true;
    case 'ivjdsub': U.ivJdSub=el.dataset.v; if(el.dataset.v==='reg') ivRegSeen(); if(el.dataset.v==='res'){ const pd=ivJPendDay(); if(pd) U.ivJD=pd; } setTimeout(()=>{ const b=document.querySelector('[data-act=ivjdsub][data-v="'+el.dataset.v+'"]'); if(b&&document.activeElement===document.body) b.focus({preventScroll:true}); },0); return true;
    case 'ivtab': { const v=el.dataset.v; if(['round','form'].includes(v)) U.ivPrep=v; U.ivTab=v==='prep'?(['round','form'].includes(U.ivPrep)?U.ivPrep:'round'):v; } { const kb=el.closest('.ivprep')?'.ivprep':'.stn', vv=el.dataset.v; setTimeout(()=>{ const b=document.querySelector(kb+' [data-act=ivtab][data-v="'+vv+'"]'); if(b&&document.activeElement===document.body) b.focus({preventScroll:true}); },0); }  U.ivEdit=null; U.ivFEdit=null; if(U.ivSc&&U.ivSc.inline) U.ivSc=null; if(el.dataset.v==='judge'){ U.ivJdSub='res'; const pd=ivJPendDay(); if(pd) U.ivJD=pd; U.ivRsOpen=''; ivLoad(true); } return true;
    case 'ivjd': U.ivJD=el.dataset.v; U.ivRsOpen=''; ivoFocus(`[data-act="ivjd"][data-v="${CSS.escape(el.dataset.v)}"]`); return true;   /* 다시 그리면 단추가 새로 만들어지므로 누른 면접일 칸으로 포커스를 되돌림(11.565) */
    case 'ivrsgo': { const x=ivFind(el.dataset.v); if(!x) return; U.ivTab='judge'; if(x.slot) U.ivJD=x.slot.slice(0,10); U.ivRsOpen=x.id; ivLoad(true); setTimeout(()=>{ const r=document.querySelector(`[data-act="ivrsopen"][data-v="${CSS.escape(x.id)}"]`); if(r){ r.scrollIntoView({block:'center'}); r.focus({preventScroll:true}); } },0); return true; }
    case 'ivnew': U.ivEdit=ivRoundNew(); return true;
    case 'ivedit': { const r=ivFind(el.dataset.v); if(r) U.ivEdit=JSON.parse(JSON.stringify(r)); return true; }
    case 'ivedx': U.ivEdit=null; return true;
    case 'ivopen': { const r=ivFind(el.dataset.v); if(!r) return; ivPut({...r,open:!r.open},r.open?'신청을 닫았습니다':'신청을 열었습니다 · 신청 기간 동안 강사 화면에 일정표가 보입니다'); return true; }
    case 'ivday': { const E=U.ivEdit; if(!E) return; const last=(E.days||[]).slice(-1)[0]; let d=''; if(last&&last.d){ const x=new Date(last.d); x.setDate(x.getDate()+1); d=x.toISOString().slice(0,10); } (E.days=E.days||[]).push({d,sp:last?last.sp:((E.range||{}).sp||'10:00-12:00, 13:00-17:00')}); return true; }
    case 'ivdayx': { const E=U.ivEdit; if(!E) return; E.days.splice(+el.dataset.v,1); return true; }
    case 'ivdow': { const E=U.ivEdit; if(!E) return; const R=E.range=E.range||{}, k=+el.dataset.v, dw=((R.dows&&R.dows.length)?R.dows:IV_DOWS_DEF).slice(); const i=dw.indexOf(k); if(i>=0) dw.splice(i,1); else dw.push(k); if(!dw.length){ toast('요일을 하나 이상 골라 주세요'); return; } R.dows=dw.sort(); return true; }
    case 'ivexx': { const E=U.ivEdit; if(!E||!E.range) return; E.range.ex=(E.range.ex||[]).filter(d=>d!==el.dataset.v); return true; }
    case 'ivpvd': U.ivPvD=el.dataset.v; return true;
    case 'ivoff': { const E=U.ivEdit; if(!E) return; const k=el.dataset.v, o={...(E.off||{})}; if(o[k]) delete o[k]; else o[k]=1; E.off=o; return true; }
    case 'ivoffh': { const E=U.ivEdit; if(!E) return; const [d,h]=String(el.dataset.v).split('|'), day=ivSlots(E).find(x=>x.d===d); if(!day) return; const L=day.list.filter(s=>ivHalf(s.t)===h), o={...(E.off||{})}, all=L.every(s=>o[s.key]);
      L.forEach(s=>{ if(all) delete o[s.key]; else o[s.key]=1; }); E.off=o; return true; }
    case 'ivsaveno': if(U.ivSaveBusy) return; U.ivSaveAsk=null; return true;
    case 'ivsavego': { const E=U.ivEdit, ids=U.ivSaveAsk; if(!E||!ids||U.ivSaveBusy) return; const L=ivGoneApps(E).filter(a=>ids.includes(a.id));
      const o=JSON.parse(JSON.stringify(E)); delete o._new; ivPut(o,'회차를 저장했습니다'); U.ivSaveAsk=null; U.ivEdit=null; U.ivTab='apps'; if(L.length) ivResetRun(L); return true; }
    case 'ivsave': { const E=U.ivEdit; if(!E) return; if(!String(E.title||'').trim()){ toast('회차 이름을 적어 주세요'); return; } if(!ivDays(E).length){ toast('면접 진행 기간(또는 날짜)과 시간을 넣어 주세요'); return; } if(E.range&&E.range.from&&E.range.to&&E.range.to<E.range.from){ toast('면접 종료일이 시작일보다 빠릅니다'); return; } if(E.from&&E.to&&E.to<E.from){ toast('신청 마감이 시작보다 빠릅니다'); return; }
      const G=ivGoneApps(E); if(G.length){ U.ivSaveAsk=G.map(a=>a.id); return true; }
      const o=JSON.parse(JSON.stringify(E)); delete o._new; ivPut(o,'회차를 저장했습니다'); U.ivEdit=null; return true; }
    case 'ivrdel': { const E=U.ivEdit; if(!E) return; const A=ivAppsOf(E.id);
      if(!A.length){ if(!confirm(`「${E.title||'이 회차'}」를 지울까요?`)) return; ivDel([E.id],'회차를 지웠습니다'); U.ivEdit=null; return true; }
      if(!confirm(`「${E.title||'이 회차'}」 회차와 신청자 ${A.length}명을 모두 삭제할까요?\n신청자의 이력서도 함께 지워집니다. 신청자를 다른 회차로 옮기려면 「시간 · 회차 변경」을 먼저 쓰세요.`)||!confirm(`정말 회차와 신청자 ${A.length}명을 삭제할까요? 삭제하면 되돌릴 수 없습니다.`)) return;
      toast('삭제하는 중…'); ivDel([E.id,...A.map(x=>x.id)],`회차와 신청자 ${A.length}명을 삭제했습니다`); U.ivEdit=null; U.ivRid=''; return true; }
    case 'ivfnew': U.ivFEdit={...IV_FORM_DEF(),id:ivId('ivf'),org:ivMyOrg(),name:'새 심사표 양식',_new:true}; return true;
    case 'ivfedit': { const f=ivForms().find(x=>x.id===el.dataset.v); if(f) U.ivFEdit=JSON.parse(JSON.stringify(f)); return true; }
    case 'ivfx': U.ivFEdit=null; return true;
    case 'ivfiadd': { const E=U.ivFEdit; if(!E) return; (E.items=E.items||[]).push({no:'',t:'',d:'',lv:[[10,''],[7,''],[5,''],[3,''],[1,'']],qs:[]}); return true; }
    case 'ivfix': { const E=U.ivFEdit; if(!E) return; E.items.splice(+el.dataset.v,1); return true; }
    case 'ivfiup': { const E=U.ivFEdit, i=+el.dataset.v; if(!E||!i) return; const t=E.items[i]; E.items[i]=E.items[i-1]; E.items[i-1]=t; return true; }
    case 'ivfsave': { const E=U.ivFEdit; if(!E) return; if(!String(E.name||'').trim()){ toast('양식 이름을 적어 주세요'); return; } if(!(E.items||[]).length){ toast('문항을 하나 이상 넣어 주세요'); return; }
      const o=JSON.parse(JSON.stringify(E)); delete o._new; o.org=o.org||ivMyOrg(); ivPut(o,'심사표 양식을 저장했습니다'); U.ivFEdit=null; return true; }
    case 'ivfdel': { const E=U.ivFEdit; if(!E) return; if(ivRounds().some(r=>r.fid===E.id)){ toast('이 양식을 쓰는 회차가 있어 지울 수 없습니다'); return; } if(!confirm(`「${E.name}」 양식을 지울까요?`)) return; ivDel([E.id],'양식을 지웠습니다'); U.ivFEdit=null; return true; }
    case 'ivropen': U.ivROpen=U.ivROpen===el.dataset.v?'':el.dataset.v; return true;
    case 'ivpoolgo': U.ivTab='apps'; U.ivF='ppool'; U.ivqSk='iv'; U.ivSel={}; U.ivqSel={}; U.ivqOpen=''; if(el.dataset.v){ U.ivRid=el.dataset.v; delete U.ivqRid; } window.scrollTo({top:0}); return true;   /* 회차 카드에서 온 경우 그 회차 기준으로(숫자와 목록이 같게) */
    case 'ivf': U.ivF=el.dataset.v||''; U.ivROpen=''; U.ivSlotEd=''; U.ivSlotNew=''; U.ivSel={}; U.ivqSel={}; U.ivqOpen=''; if(IV_PF[U.ivF]) U.ivqSk=U.ivF==='psup'?'sup':U.ivF==='p2'&&ivRegIn(ivCurRid()).some(ivqIsReset)?'rs':'iv'; return true;
    case 'ivsel': U.ivSel={...(U.ivSel||{}),[el.dataset.v]:el.checked}; return true;
    case 'ivselall': { const L=ivListL(ivListBase()), on=el.checked, M={}; if(on) L.forEach(x=>M[x.id]=true); U.ivSel=M; return true; }
    case 'ivtpl': U.ivTpl=!U.ivTpl; return true;
    case 'ivtplsave': case 'ivtpldef': { if(ivListBase().on) return; const {r}=ivPick(), R=ivRounds(), rr=r||R.find(x=>x.id===U.ivRid)||R[0]; if(!rr) return; const v=a==='ivtpldef'?'':((document.getElementById('iv-sms')||{}).value||''); ivPut({...rr,sms:v},a==='ivtpldef'?'기본 문구로 돌렸습니다':'문구를 저장했습니다'); return true; }
    case 'ivreset': { const L=ivSelL(), R=L.filter(ivResetOk), X=L.filter(x=>!ivResetOk(x)); if(!R.length){ if(!L.length) ivNoSel('일정 초기화','면접 시간을 고른 신청자를'); else toast('고른 사람 중 일정을 초기화할 수 있는 사람이 없습니다 (면접 시간을 고른 사람만 됩니다)'); return; }
      if(!confirm(`${R.length}명의 면접 시간을 지울까요?\n${R.slice(0,6).map(x=>x.name+' '+ivSlotLab(x.slot)).join(' · ')}${R.length>6?` 외 ${R.length-6}명`:''}\n이력서와 등록 확인은 그대로 두고 고른 시간만 지웁니다. 「② 면접 시간 선택」으로 돌아가 강사가 「신청 확인」에서 시간을 다시 고르고, 비운 시간은 다른 사람이 고를 수 있습니다.${X.length?`\n\n${X.length}명은 빠집니다(면접이 끝났거나 취소된 신청 · 지역 면접 대기).`:''}`)) return;
      ivResetRun(R); return; }
    case 'ivdelsel': { const L=ivSelL(); if(!L.length){ ivNoSel('삭제','지울 신청자를'); return; } if(!ivDelAsk(L)) return; U.ivSel={}; U.ivROpen=''; U.ivSlotEd=''; ivDelRun(L); return true; }
    case 'ivslotx': if(U.ivSlotBusy) return; U.ivSlotEd=el.dataset.v&&U.ivSlotEd!==el.dataset.v?el.dataset.v:''; U.ivSlotNew=''; U.ivSlotRid=''; return true;
    case 'ivslotrd': if(U.ivSlotBusy) return; U.ivSlotRid=el.dataset.v; U.ivSlotNew=''; return true;
    case 'ivslotpk': U.ivSlotNew=U.ivSlotNew===el.dataset.v?'':el.dataset.v; return true;
    case 'ivslotgo': { const x=ivFind(el.dataset.v), nw=U.ivSlotNew, rid=U.ivSlotRid&&U.ivSlotRid!==(x&&x.rid)?U.ivSlotRid:''; if(!x||!nw||U.ivSlotBusy) return;
      if(!confirm(`${x.name} 님의 면접 ${rid?'회차와 시간':'시간'}을 바꿀까요?\n${rid?ivRTitle(x.rid)+' ':''}${ivSlotLab(x.slot)} → ${rid?ivRTitle(rid)+' ':''}${ivSlotLab(nw)}\n${x.status==='applied'?'바꾼 뒤 「일정 확인」을 누르면 강사에게 참석 여부를 묻습니다.':'상태는 「일정 확인 · 강사 응답 대기」가 되고, 강사 화면에 새 시간으로 참석 여부를 묻습니다.'}`)) return;
      ivSlotSave(x,nw,rid); return; }
    case 'ivdupx': { const x=ivFind(el.dataset.v); if(!x) return; const keep=ivDupOf(x);
      if(!confirm(`${x.name} 님의 「${ivRTitle(x.rid)}」 면접 신청을 취소할까요?${keep.length?`\n「${keep.map(y=>ivRTitle(y.rid)).join('」 · 「')}」 신청은 그대로 남습니다.`:''}`)) return;
      ivPut({...x,status:'cancel',note:'다른 회차 중복 신청 정리'},`${x.name} · ${ivRTitle(x.rid)} 신청 취소`); render(); return; }
    case 'ivconf': { const x=ivFind(el.dataset.v); if(!x) return; ivSendMark([x.id]); toast(`${x.name} 일정 확정 · 강사 화면에 참석 회신 요청이 표시됩니다. 안내 문자도 발송하십시오`); return true; }
    case 'ivsent': { const {L}=ivPick(); if(!L.length){ ivNoSel('일정 확정','면접 시간을 선택한 신청자를'); return; } ivSendMark(L.map(x=>x.id)); toast(`${L.length}명 일정 확정 · 강사 화면에 참석 회신 요청이 표시됩니다`); return true; }
    case 'ivsortk': { const t=el.dataset.t, sk=t==='ivq'?'ivqSo':'ivSo', k=el.dataset.v, cur=S.ui[sk]; S.ui[sk]=cur&&cur.k===k?(cur.d==='asc'?{k,d:'desc'}:null):{k,d:['score','reg'].includes(k)?'desc':'asc'}; return true; }   /* 같은 칸을 세 번 누르면 원래 순서 */
    case 'ivrcfx': case 'ivqcfx': { const C=S.ui.cf||(S.ui.cf={}); C[a==='ivrcfx'?'ivr':'ivq']={}; return true; }
    case 'ivsmsx': { const {r,L}=ivPick(); if(!L.length){ ivNoSel('안내 문자','면접 시간을 고른 신청자를'); return; } ivSmsXlsx(L,r).then(ok=>{ if(ok){ ivSendMark(L.map(x=>x.id)); render(); } }); return false; }
    case 'ivcvreq': case 'ivcvreq1': { const L=a==='ivcvreq1'?[ivFind(el.dataset.v)].filter(Boolean):ivSelL(); ivCvReqSend(L.filter(ivCvNeed)); return true; }
    case 'ivsms': { const {L}=ivPick(); if(!L.length){ ivNoSel('안내 문자','면접 시간을 고른 신청자를'); return; } smsBrSend(L.map(x=>({key:'ivsms:'+x.id,name:x.name,phone:mobileOf(x.phone),title:'강사 면접 안내',body:ivSmsText(x,ivFind(x.rid))})),'강사 면접 안내'); return false; }
    case 'ivallclosed': U.ivAllClosed=!U.ivAllClosed; U.ivSel={}; return true;
    case 'ivridall': U.ivRid=IV_ALL; U.ivSel={}; U.ivSlotEd=''; U.ivROpen=''; U.ivqSel={}; U.ivqOpen=''; U.ivqMenu=''; delete U.ivqRid;   /* 빈 목록의 「전체 회차 보기」 */
      if(el&&el.matches&&el.matches(':focus-visible')) setTimeout(()=>{ const s=document.getElementById('iv-rid'); if(s) s.focus(); },0);   /* 자판으로 눌렀으면: 단추가 사라지므로 포커스를 바뀐 회차 선택 칸으로 */
      return true;
  }
  return null; }
document.addEventListener('change',e=>{ const t=e.target, U=S&&S.ui; if(!t||!U||U.role!=='admin') return;
  if(t.dataset.ivf&&U.ivEdit){ U.ivEdit[t.dataset.ivf]=t.type==='checkbox'?t.checked:t.value; if(t.type==='checkbox'||t.tagName==='SELECT') render(); return; }
  if(t.dataset.ivr&&U.ivEdit){ const R=U.ivEdit.range=U.ivEdit.range||{}; R[t.dataset.ivr]=t.value; render(); return; }
  if(t.id==='iv-ex-add'&&U.ivEdit&&t.value){ const R=U.ivEdit.range=U.ivEdit.range||{}; R.ex=[...new Set([...(R.ex||[]),t.value])]; render(); return; }
  if(t.dataset.ivd!=null&&U.ivEdit){ const x=U.ivEdit.days[+t.dataset.ivd]; if(x){ x[t.dataset.k]=t.value; render(); } return; }
  if(t.dataset.ivff&&U.ivFEdit){ U.ivFEdit[t.dataset.ivff]=t.value; return; }
  if(t.dataset.ivfi!=null&&U.ivFEdit){ const it=U.ivFEdit.items[+t.dataset.ivfi], k=t.dataset.k; if(!it) return; it[k]=k==='lv'?ivLvRead(t.value):k==='qs'?t.value.split('\n').map(s=>s.trim()).filter(Boolean):t.value; if(k==='lv') render(); return; }
  if(t.dataset.ivven){ const c=ivDB().list.find(o=>o.kind==='cfg')||{kind:'cfg',id:'ivcfg',org:MY_ORG}; const v=t.value.trim()||IV_VENUE_DEF[t.dataset.ivven]; ivPut({...c,venues:{...(c.venues||{}),[t.dataset.ivven]:v}},`지역 연수 면접 장소를 「${v}」로 바꿨습니다`); render(); return; }
  if(t.id==='iv-rid'){ U.ivRid=t.value; U.ivSel={}; U.ivSlotEd=''; U.ivROpen=''; U.ivqSel={}; U.ivqOpen=''; U.ivqMenu=''; delete U.ivqRid; render(); return; }   /* 등록자 명단도 그 회차 기준으로: 고른 줄 · 펼친 줄을 풀고, 안내할 회차는 고른 회차를 따름 */
  if(t.id==='iv-q'){ U.ivQ=t.value; render(); return; }
  if(t.dataset.ivst){ const x=ivFind(t.dataset.ivst); if(!x) return; if(!ivSetStatus(x,t.value)){ t.value=x.status; return; } render(); return; }
});
