document.addEventListener('click',async e=>{
  const el=e.target.closest('[data-act]'); if(!el) return; const a=el.dataset.act, r=R(el.dataset.id);
  /* 창 바깥(어두운 배경)을 눌렀을 때만 닫음: 창 안의 드롭다운 · 칸을 눌러도 닫히지 않게(모든 창 공통) */
  if(el.classList.contains('ov')&&e.target!==el) return;
  { const bk=el.closest('.scv-bulk'); if(bk&&el.tagName!=='SUMMARY') bk.open=false; }
  if(S.ui.role==='school'){ const q=inqAct(a,el); if(q===false) return; if(q===true){ render(); return; } }
  if(S.ui.role==='school'||S.ui.preview){ const q=ocAct(a); if(q===false) return; if(q===true){ render(); return; } }
  if(S.ui.role==='admin'&&(a==='sbnav'||(a==='settab'&&el.dataset.v!==S.ui.setTab))&&!opsLeaveOk()) return;
  if(S.ui.role==='admin'){ const q=inqAdminAct(a,el); if(q===false) return; if(q===true){ render(); return; } }
  if(S.ui.role==='admin'){ const rq=rqAct(a,el); if(rq===false) return; if(rq===true){ render(); return; } }
  if(S.ui.role==='admin'&&/^(fl(set|no|ok)|rlgo)$/.test(a)){ const fl=flowAct(a,el); if(fl===false) return; if(fl===true){ render(); return; } }   /* 운영 방식(096) */
  if(S.ui.role==='admin'&&/^rk/.test(a)){ const rk=rkAct(a,el); if(rk===false) return; if(rk===true){ render(); return; } }   /* 결과표 키워드(164) */
  if(S.ui.role==='admin'&&/^dmh/.test(a)){ const dh=dmhAct(a,el); if(dh===false) return; if(dh===true){ render(); return; } }
  if(S.ui.role==='admin'){ const ap=apAct(a,el); if(ap===false) return; if(ap===true){ render(); return; } }
  if(S.ui.role==='admin'){ const rc=recAct(a,el); if(rc===false) return; if(rc===true){ render(); return; } }
  if(S.ui.role==='admin'){ const cc=cntAct(a,el); if(cc===false) return; if(cc===true){ render(); return; } }
  if(S.ui.role==='admin'){ const jl=jlAct(a,el); if(jl===false) return; if(jl===true){ render(); return; } }
  if(S.ui.role==='admin'){ const sv=svAct(a,el); if(sv===false) return; if(sv===true){ render(); return; } }
  { const ca=csAct(a,el); if(ca===false) return; if(ca===true){ csNeedR=false; render(); return; } }
  { const ma=mwAct(a,el); if(ma===false) return; if(ma===true){ render(); return; } }
  { const ia=ivAct(a,el); if(ia===false) return; if(ia===true){ render(); return; } }
  { const tx=trxAct(a,el); if(tx===false) return; if(tx===true){ render(); return; } }
  if(S.ui.role==='teacher'&&/^ti(edit|cancel|save)$/.test(a)){ const ti=tiAct(a,el); if(ti===false) return; if(ti===true){ render(); return; } }   /* 내 정보 수정(158) */
  if(S.ui.role==='teacher'||a==='ramode'||/^rats(add|del)$/.test(a)){ const ra=raAct(a,el); if(ra===false) return; if(ra===true){ render(); return; } }
  if(/^(bp|ct)/.test(a)){ const bp=S.ui.role==='teacher'?bpTAct(a,el):S.ui.role==='admin'?bpAAct(a,el):null; if(bp===false) return; if(bp===true){ render(); return; } }
  { const it=ivTAct(a,el); if(it===false) return; if(it===true){ render(); return; } }
  { const iq=ivqAct(a,el); if(iq===false) return; if(iq===true){ render(); return; } }
  if(S.ui.role==='admin'){ const iqa=ivqAdmAct(a,el); if(iqa===false) return; if(iqa===true){ render(); return; } }
  { const is=ivSAct(a,el); if(is===false) return; if(is===true){ render(); return; } }
  { const kb=kbAct(a,el); if(kb===false) return; if(kb===true){ render(); return; } }
  { const ba=baAct(a,el); if(ba===false) return; if(ba===true){ render(); return; } }
  { const na=nsAct(a,el); if(na===false) return; if(na===true){ render(); return; } }
  { const pa=pdAct(a,el); if(pa===false) return; if(pa===true){ render(); return; } }
  { const ga=gjAct(a,el); if(ga===false) return; if(ga===true){ render(); return; } }
  if(S.ui.role==='admin'){ const da=dAct(a,el); if(da===false) return; if(da===true){ renderLayer(); return; } }
  if(S.ui.role==='admin'){ const ck=chkAct(a,el); if(ck===false) return; if(ck===true){ render(); return; } }
  if(S.ui.role==='admin'){ const dg=dupGAct(a,el); if(dg===false) return; if(dg===true){ render(); return; } }
  { const ma=msAct(a,el); if(ma===false) return; if(ma===true){ render(); return; } }
  { const fa2=finAct(a,el); if(fa2===false) return; if(fa2===true){ render(); return; } }
  { const pl=planAct(a,el); if(pl===false) return; if(pl===true){ render(); return; } }
  { const pq=pcAct(a,el); if(pq===false) return; if(pq===true){ render(); return; } }
  { const pb=pubAct(a,el); if(pb===false) return; if(pb===true){ render(); return; } }
  { const fa=frameAct(a,el); if(fa===false) return; if(fa===true){ render(); return; } }
  switch(a){
    case 'role': S.ui.role=el.dataset.v; S.ui.drawer=''; location.hash=homeView(S.ui.role); break;
    case 'qn-school-go': { const sch=S.ui.qnSchool||[...new Set(myRows().map(r=>r.school))].sort((a,b)=>a.localeCompare(b,'ko'))[0]; if(!sch) return; S.ui.role='school'; S.ui.school=sch; S.ui.drawer=''; goView('school'); break; }
    case 'fst': S.ui.st=S.ui.st===el.dataset.v?'':el.dataset.v; break;
    case 'copytext': copyStr(el.dataset.t||''); return;
    case 'jsubmit': { const x=joinRead(); if(x.err){ toast(x.err); return; } if(joinApprovedOf(x.info.school)){ toast('이 학교는 이미 담당자 승인이 끝났습니다. 담당자가 바뀌었다면 운영기관에 문의해 주세요'); return; } const q={id:'jq'+Date.now().toString(36),...x.info,status:'pending',at:Date.now(),atStr:new Date().toISOString().slice(0,16).replace('T',' ')}; joinReqs().push(q); S.ui.joinMineId=q.id; S.ui.jf=null; toast('접속 신청을 보냈습니다'); break; }
    case 'jtype': S.ui.jType=el.dataset.v==='out'?'out':''; S.ui.jPicked=true; if(S.ui.jf) S.ui.jf.school=''; break;
    case 'jtypereset': S.ui.jPicked=false; if(S.ui.jf) S.ui.jf.school=''; break;
    case 'jpick': { S.ui.jType=el.dataset.t==='out'?'out':''; S.ui.jPicked=true; const f=S.ui.jf||(S.ui.jf={school:'',name:'',phone:'',mobile:'',email:'',consent:''}); f.school=el.dataset.s; break; }
    case 'jrefresh': toast('승인 여부를 다시 확인했습니다'); break;
    case 'jnew': S.ui.joinMineId=''; S.joinMine=null; S.ui.jf=null; break;
    case 'schprev': { const v=(document.getElementById('qn-school')||{}).value; if(!v) return; S.ui.spSch=v; S.ui.role='school'; S.ui.school=v; S.ui.preview=true; goView('school'); break; }
    case 'jreenter': { const sch=(S.ui.jf||{}).school, nm=((document.getElementById('jr-name')||{}).value||'').replace(/\s/g,''), k=((document.getElementById('jr-key')||{}).value||'').trim().toLowerCase(), kd=k.replace(/\D/g,'');
      const q=joinReqs().find(x=>x.school===sch&&x.status==='approved'&&String(x.name).replace(/\s/g,'')===nm&&(String(x.email||'').toLowerCase()===k||(kd.length>=10&&String(x.mobile||'').replace(/\D/g,'')===kd)));
      if(!q){ toast('승인된 담당자 정보와 맞지 않습니다. 신청 때 입력한 이름과 메일 주소(또는 휴대폰번호)를 확인해 주세요'); return; }
      S.ui.joinMineId=q.id; S.ui.role='school'; S.ui.school=q.school; goView('school'); break; }
    case 'jopen': { const m=joinMine(); if(m){ S.ui.role='school'; S.ui.school=m.school; goView('school'); } break; }
    case 'joksel': { const L=joinPicked(); if(!L.length||!joinOkAsk(L)) return; L.forEach(q=>joinDecideLocal(q.id,true)); S.ui.jPick={}; toast(`${L.length}곳을 승인했습니다`); break; }
    case 'jok': { const q0=joinReqs().find(x=>x.id===el.dataset.id); if(!q0||!joinOkAsk([q0])) return; joinDecideLocal(el.dataset.id,true); const q=joinReqs().find(x=>x.id===el.dataset.id); if(q&&q.status==='approved'&&joinAutoMail()){ q.mailedAt=new Date().toISOString().slice(0,16).replace('T',' '); q.mailCount=(q.mailCount||0)+1; toast(`${q.school} 승인 · (시연) 담당자에게 메일을 보낸 것으로 표시했습니다`); } break; }
    case 'mbguide': S.ui.mbGuide=!S.ui.mbGuide; break;
    case 'brupdhide': try{ sessionStorage.setItem('brUpdHide',el.dataset.k); }catch(e){} break;
    case 'jsend': { const q=joinReqs().find(x=>x.id===el.dataset.id); if(!q) return; q.mailedAt=new Date().toISOString().slice(0,16).replace('T',' '); q.mailCount=(q.mailCount||0)+1; toast(`(시연) ${q.school} 담당자에게 메일을 보낸 것으로 표시했습니다`); break; }
    case 'jno': S.ui.jRej=el.dataset.id; render(); setTimeout(()=>{ const x=document.getElementById('jrej-why'); if(x) x.focus(); },30); return;
    case 'jnox': S.ui.jRej=''; break;
    case 'jrevoke': S.ui.jRev=el.dataset.id; break;
    case 'jrevokex': S.ui.jRev=''; break;
    case 'jrevoke2': joinRevokeLocal(el.dataset.id,!!(document.getElementById('jrev-clear')||{}).checked); S.ui.jRev=''; break;
    case 'jno2': { const why=((document.getElementById('jrej-why')||{}).value||'').trim(); if(!why){ toast('반려 사유를 적어 주세요'); return; } joinDecideLocal(el.dataset.id,false,why); S.ui.jRej=''; break; }
    case 'jmail': S.ui.jLayer={kind:'mail',id:el.dataset.id}; break;
    case 'jtpl': S.ui.jLayer={kind:'tpl'}; break;
    case 'jtpl-reset': if(!confirm('접속 안내 메일 · 문자를 모두 기본 문구로 되돌릴까요?\n고쳐 둔 문구는 사라집니다.')) return; S.joinMail={...JOIN_MAIL_DEFAULT}; S.joinSms=JOIN_SMS_DEFAULT; break;
    case 'jins': { const f=document.getElementById(S.ui.jFocus==='subject'?'jm-subject':S.ui.jFocus==='sms'?'jm-sms':'jm-body'); if(!f) return; const a0=f.selectionStart??f.value.length, b0=f.selectionEnd??a0, tag=el.dataset.t; f.value=f.value.slice(0,a0)+tag+f.value.slice(b0); f.focus(); f.setSelectionRange(a0+tag.length,a0+tag.length); f.dispatchEvent(new Event('input',{bubbles:true})); return; }
    case 'jxls': joinXlsx(); return;
    case 'instsms': instSmsXlsx(); return;
    case 'isone': { const k=el.dataset.k; S.ui.isSel={...(S.ui.isSel||{}),[k+':'+el.dataset.v]:el.checked}; break; }
    case 'isf': { const k=el.dataset.k; S.ui.isF={...(S.ui.isF||{}),[k]:el.dataset.v||''}; S.ui.isSel={}; S.ui.smsTpl=false; S.ui.ackReEd=''; break; }
    case 'isshown': { const k=el.dataset.k, kk=k==='asst'?'asst':undefined, f=((S.ui.isF||{})[k])||'', q=String(S.ui.isQ||'').replace(/\s/g,''), v=el.dataset.v==='all', M={...(S.ui.isSel||{})};
      const st=x=>{ if(!isDone(kk,x)) return 'due'; const a=ackX(x).k; return a==='ok'?'ok':a==='no'?'no':'wait'; };
      instSmsList(kk).filter(x=>(!f||(f==='call'?ackX(x).k==='call':st(x)===f))&&(!q||x.t.name.replace(/\s/g,'').includes(q)||(S.ui.isV==='s'&&x.items.some(({r})=>String(r.school||'').replace(/\s/g,'').includes(q))))).forEach(x=>{ M[k+':'+x.t.id]=v; }); S.ui.isSel=M; break; }
    case 'isv': S.ui.isV=el.dataset.v==='s'?'s':''; break;
    case 'isgrp': { const k=el.dataset.k, kk=k==='asst'?'asst':undefined, M={...(S.ui.isSel||{})}; instSmsList(kk).filter(x=>x.items.some(({r})=>r.school===el.dataset.v)).forEach(x=>{ M[k+':'+x.t.id]=el.checked; }); S.ui.isSel=M; break; }
    case 'ackrexlsel': case 'ackresmssel': { const k=el.dataset.k==='asst'?'asst':'', kk=k?'asst':undefined, kd=k||'main', L=instSmsList(kk).filter(x=>isDone(kk,x)&&!['ok','no'].includes(ackX(x).k)&&(((S.ui.isSel||{})[kd+':'+x.t.id])!==false));
      if(!L.length){ toast('재안내할 강사가 없습니다'); return; } if(a==='ackrexlsel'){ ackReXlsx(k,L); return; } if(!confirm(`확인하지 않은 ${L.length}명에게 재안내 문자를 보낼까요?`)) return; smsBrSend(ackReJobs(k,L),'배치 확인 재안내'); return; }
    case 'issel': { const k=el.dataset.k, kk=k==='asst'?'asst':undefined, v=el.dataset.v, f=((S.ui.isF||{})[k])||'', re=f==='wait'||f==='call', M={...(S.ui.isSel||{})}; instSmsList(kk).forEach(x=>{ const w=isDone(kk,x)&&!['ok','no'].includes(ackX(x).k); M[k+':'+x.t.id]=v==='all'?true:v==='none'?false:re?w:!isDone(kk,x); }); S.ui.isSel=M; break; }
    case 'smsjoin': { const q=joinCur(joinReqs().find(x=>x.id===el.dataset.id)); if(q) smsInstSend([{school:q.school,...joinSmsJob(q)}],'접속 승인'); return; }
    case 'smsjoinsel': smsInstSend(joinLatest(true).filter(q=>smsTo(q)).map(q=>({school:q.school,...joinSmsJob(q)})),'접속 승인'); return;
    case 'ackre1': case 'ackpre': { const k=el.dataset.k==='asst'?'asst':'', x=instSmsList(k||undefined).find(y=>y.t.id===el.dataset.v); if(!x) return;
      if(a==='ackpre'){ ackMark(x.t.id,x.items.map(i=>i.r)); toast(`${x.t.name} 강사를 배치 안내함으로 표시했습니다`); break; }
      if(SMS_BR.on&&!S.adminOrg){ smsBrSend(ackReJobs(k,[x]),'배치 확인 재안내'); return; } ackReXlsx(k,[x]); return; }
    case 'ackf': { const k=el.dataset.k, v=el.dataset.v||''; S.ui.ackF={...(S.ui.ackF||{}),[k]:ackF(k)===v?'':v}; break; }
    case 'ackreed': { const k=el.dataset.k==='asst'?'asst':'main'; if(S.ui.ackReEd===k){ S.ui.ackReEd=''; S.ui.ackReDraft=null; } else { S.ui.ackReEd=k; S.ui.ackReDraft=ackReTpl(); } break; }
    case 'ackreins': { const f=document.querySelector('.ackretpl'); if(!f) return; const a0=f.selectionStart??f.value.length, b0=f.selectionEnd??a0, tg=el.dataset.t; f.value=f.value.slice(0,a0)+tg+f.value.slice(b0); S.ui.ackReDraft=f.value; break; }
    case 'ackredef': S.ui.ackReDraft=ACKRE_DEF; toast('기본 문구를 불러왔습니다. 「저장」을 눌러야 반영됩니다'); break;
    case 'ackresave': { const v=String(S.ui.ackReDraft??ackReTpl()); if(!v.trim()){ toast('문구를 입력해 주세요'); return; } if(!/\{수업목록\}/.test(v)){ toast('{수업목록}을 넣어 주세요. 확인하지 않은 수업이 들어갑니다'); return; } S.ops={...S.ops,ackRe:v===ACKRE_DEF?'':v,ackReAt:now()}; S.ui.ackReEd=''; S.ui.ackReDraft=null; save(); toast('미확인 재안내 문구를 저장했습니다'); break; }
    case 'ackrexl': { const k=el.dataset.k==='asst'?'asst':''; ackReXlsx(k,ackNeed(k)); return; }
    case 'ackresms': { const k=el.dataset.k==='asst'?'asst':''; smsBrSend(ackReJobs(k,ackNeed(k)),'배치 확인 재안내'); return; }
    case 'smsinst': { const k=el.dataset.k==='asst'?'asst':''; docRosterLoad().then(()=>smsBrSend(instSmsJobs(k),k?'보조강사 배치':'강사 배치')); return; }
    case 'docro': docRosterLoad(true).then(()=>render()); render(); return;
    case 'smsbrx': S.ui.smsBrDlg=false; break;
    case 'adjopen': { const r0=S.rows.find(x=>x.id===el.dataset.id); if(r0) adjOpen(r0); break; }
    case 'adjx': S.ui.adj=null; break;
    case 'adjadd': { const A=S.ui.adj; if(A){ A.extra=[...(A.extra||[]),el.dataset.t]; A.q=''; } break; }
    case 'adjsave': adjSave(); break;
    case 'alst': S.ui.alSt=el.dataset.v; break;
    case 'aledit': S.ui.alEdit=!S.ui.alEdit; break;
    case 'altpldef': S.ops={...S.ops,alarmTpl:{}}; toast(`${bizName()} 알람 문구를 처음 문구로 바꿨습니다`); break;
    case 'alsms': { const L=alShown(alList()).filter(alSelOn).filter(x=>[0,2,3].includes(x.st)&&x.mobile); smsInstSend(L.map(x=>({school:x.school,key:`alarm:${x.st}:${x.school}`,name:x.name||x.school,phone:x.mobile,title:`${AL_ST[x.st][0]} 안내`,body:alText(x)})),'담당자 알람'); return; }
    case 'almark': { const L=alShown(alList()).filter(alSelOn); L.forEach(x=>alMark(x.school,x.st,'직접 표시')); toast(`${L.length}곳을 알람 보냄으로 표시했습니다`); break; }
    case 'alcopy': { const L=alShown(alList()); copyStr([['기관','지역','진행 단계','제출','담당자','휴대폰','전화','이메일','마지막 알람'].join('\t'),...L.map(x=>[x.school,x.region||'',AL_ST[x.st][0],`${x.sub}/${x.rows.length}`,x.name||'',fmtPhone(x.mobile||''),fmtPhone((S.contacts[x.school]||{}).phone||''),x.email||'',x.last?x.last.at:''].join('\t'))].join('\n')); return; }
    case 'almails': { const L=alShown(alList()).filter(alSelOn).map(x=>x.email).filter(Boolean); copyStr([...new Set(L)].join('; ')); toast(`메일 주소 ${new Set(L).size}개를 복사했습니다 · 수신자(숨은 참조)에 붙여 넣으세요`); return; }
    case 'bview': S.ui.bview=['school','rec'].includes(el.dataset.v)?el.dataset.v:''; S.ui.q=''; break;
    case 'spst': S.ui.spSt=el.dataset.v; break;
    case 'spcopy': spCopy(el.dataset.v); return;
    case 'extok': { const res=extApply(S.ui.extPending); S.ui.extPending=null; toast(`타대학 학급 반영: 기존 연결 ${res.up} · 새로 추가 ${res.add}${res.wish?` · 희망 강사 ${res.wish}`:''}`); break; }
    case 'extno': S.ui.extPending=null; break;
    case 'univview': S.ui.univOrg=el.dataset.o; S.univ=null; S.ui.role='univ'; goView('univ'); break;
    case 'orgprev': if(window.orgPreview) window.orgPreview(el.dataset.o); else toast('운영 화면에서만 미리볼 수 있습니다'); return;
    case 'univlink': { const o=el.dataset.o, L=(S.univLinks=S.univLinks||[]); const i=L.findIndex(x=>x.org===o); const v={org:o,link:'(시연) https://script.google.com/macros/s/(웹앱 주소)/exec?u='+Math.random().toString(36).slice(2,10)}; if(i>=0) L[i]=v; else L.push(v); toast(`${orgShort(o)} 희망 강사 선택 링크를 만들었습니다`); break; }
    case 'extres': extResXlsx(el.dataset.o); return;
    case 'ures': univResXlsx(); return;
    case 'uwish': univWishLocal(el.dataset.id,el.dataset.t||''); return;
    case 'uf': S.ui.uf=el.dataset.v; break;
    case 'uexp': S.ui.uExp=S.ui.uExp===el.dataset.id?'':el.dataset.id; break;
    case 'exnedit': S.ui.exnEdit=r.id; break;
    case 'exncancel': S.ui.exnEdit=''; break;
    case 'exnsave': { const ta=document.getElementById('exn-'+r.id); if(!ta) return; if(!exnSet(r,ta.value.split(/\n/))) return; S.ui.exnEdit=''; toast('강사에게 보이는 메모를 저장했습니다'); break; }
    case 'exnpub': { const i=+el.dataset.i, x=(r.extPriv||[])[i]; if(!x||(x.names||[]).length) return; const cur=String(r.extNote||'').split(/\s*\/\s*(?!\d)/).filter(Boolean); if(!exnSet(r,[...cur,x.text])) return; r.extPriv.splice(i,1); toast('강사에게도 보이게 옮겼습니다'); break; }
    case 'bunopen': S.ui.bunEdit=r.id; S.ui.bunMode=el.dataset.v==='kit'?'kit':'school'; break;
    case 'bunx': S.ui.bunX=!S.ui.bunX; return render();
    case 'buncancel': S.ui.bunEdit=''; break;
    case 'bunsave': { const ids=[r.id,...[...document.querySelectorAll('[data-bunpick]')].filter(x=>x.checked&&!x.disabled).map(x=>x.dataset.bunpick)], rs=ids.map(id=>S.rows.find(x=>x.id===id)).filter(Boolean);
      if(rs.length<2){ toast('함께 묶을 학급을 1개 이상 골라 주세요'); return; }
      const ov=bunOverlap(rs); if(ov.length){ toast(`${clsName(ov[0][0])}과 ${clsName(ov[0][1])}이 ${md(ov[0][2][0])} 등 같은 시간에 겹쳐 한 강사가 맡을 수 없습니다`); return; }
      const kit=S.ui.bunMode==='kit', cross=new Set(rs.map(orgOfRow)).size>1;
      if(cross&&!hsPubOk()){ toast('다른 대학 학급과 묶는 것은 총괄 관리자만 할 수 있습니다'); return; }
      const b={id:'b'+Date.now().toString(36),name:(document.getElementById('bun-name').value||'').replace(/^\s*(묶음|교구 공유)\s*/,'').trim()||(kit?bunNextKit():bunNext(r.school)),why:(document.getElementById('bun-why').value||'').trim()||(kit?'교구 수량 부족: 한 강사가 교구를 같이 씀':'학교 요청: 한 강사가 모두 진행'),at:now()};
      if(kit) b.kind='kit'; if(cross) b.cross=true;
      const open=rs.some(x=>x.status==='recruit');
      rs.forEach(x=>{ x.bundle={...b}; if(cross&&!mine(x)&&!x.hsPub){ x.hsPub=true; x.hsPubBy='bundle'; (x.thread=x.thread||[]).push({who:'운영기관',at:now(),text:`교구 공유 묶음 ${b.name}에 들어가 총괄(호서대)이 강사 화면 공개와 배정을 맡습니다`}); } if(open&&x.status==='fixed'){ x.status='recruit'; x.openedAt=now(); } }); S.ui.bunEdit=''; S.ui.bunMode='';
      const insts=new Set(rs.map(x=>x.inst||'')); toast(`${rs.length}학급을 묶음 ${b.name}(으)로 묶었습니다${insts.size>1?'. 주강사가 서로 달라 한 강사로 맞춰 주세요':''}`); break; }
    case 'bunrm': { if(!bunEditOk(r)){ toast('다른 대학 학급이 섞인 묶음은 총괄 관리자만 바꿀 수 있습니다'); return; } if(!confirm(`${clsName(r)}을(를) 묶음에서 뺄까요?\n묶음 모집 공개도 함께 내려갑니다.`)) return; const g=bunRows(r); bunUnpub(r); delete r.bundle; if(g.length===2) g.forEach(x=>{ bunUnpub(x); delete x.bundle; }); toast(g.length===2?'묶음을 풀었습니다':`${clsName(r)}을 묶음에서 뺐습니다`); break; }
    case 'bundis': { if(!bunEditOk(r)){ toast('다른 대학 학급이 섞인 묶음은 총괄 관리자만 풀 수 있습니다'); return; } bunRows(r).forEach(x=>{ bunUnpub(x); delete x.bundle; }); toast('묶음을 풀었습니다'); break; }
    case 'wishassign': { if(!r.wish) return; if(!canAssign(r)){ toast(gateReason(r)||'강사를 배치할 수 없는 상태입니다'); return; } const prev=r.inst; r.inst=r.wish.tid; if(prev&&prev!==r.inst) reopenFinal(r); bunSync(r); toast(`${instName(r.inst)} 강사를 가배치했습니다`); break; }
    case 'wishall': { const rs=matchRows().filter(x=>x.wish&&x.inst!==x.wish.tid&&x.status!=='final'&&canAssign(x)), ov=rs.filter(x=>x.inst).length; if(ov&&!confirm(`대학 희망대로 ${rs.length}학급을 가배치합니다.\n이 중 ${ov}학급은 이미 다른 강사가 가배치되어 있어 희망 강사로 바뀝니다.\n\n계속할까요?`)) return; rs.forEach(x=>{ x.inst=x.wish.tid; }); toast(`대학 희망대로 ${rs.length}학급을 가배치했습니다. 「배치 확정」 전까지 학교·강사에게 보이지 않습니다`); break; }
    case 'offseen': { const x=(r.offLog||[]).find(y=>y.d===el.dataset.d); if(x){ x.aSeen=now(); toast(`${offLab(x.d)} 휴강을 처리 완료로 표시했습니다`); } break; }
    case 'toffseen': { const x=(r.offLog||[]).find(y=>y.d===el.dataset.d); if(x){ x.tSeen=now(); toast('휴강 알림을 확인했습니다'); } break; }
    case 'jqclear': S.ui.jq=''; break;
    case 'subadd': { const d=(document.getElementById('sub-d-'+r.id)||{}).value, w=((document.getElementById('sub-w-'+r.id)||{}).value||'').trim(); if(!d){ toast('날짜를 골라 주세요'); return; } (r.subLog=r.subLog||[]).push({d,why:w,tid:r.inst,at:now()}); S.ui.subOpen=true; toast(`${instName(r.inst)} 강사 대체 강의 기록을 남겼습니다`); break; }
    case 'subdel': { const k=+el.dataset.k, x=(r.subLog||[])[k]; if(x&&!confirm(`${md(x.d)} 대체 강의 기록을 지울까요?`)) return; if(r.subLog) r.subLog.splice(k,1); toast('대체 강의 기록을 지웠습니다'); break; }
    case 'spedit': S.ui.spEdit=S.ui.spEdit===el.dataset.s?'':el.dataset.s; break;
    case 'spex': S.ui.spEdit=''; break;
    case 'spesave': { const sch=el.dataset.s, g=id=>((document.getElementById(id)||{}).value||'').trim(), v={name:g('spe-name'),phone:g('spe-phone'),mobile:g('spe-mobile'),email:g('spe-email')}, d=x=>x.replace(/\D/g,''); if(needArea()&&document.getElementById('spe-area1')){ Object.assign(v,areaRead('spe')); if(v.area&&!areaOk(v)){ toast('지역2(시·군·구)를 골라 주세요'); return; } }
      if(v.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)){ toast('이메일 주소를 확인해 주세요'); return; }
      if(v.mobile&&(d(v.mobile).length<10||d(v.mobile).length>11)){ toast('휴대폰번호를 확인해 주세요'); return; }
      if(!v.name&&!v.phone&&!v.email){ toast('이름, 내선번호, 이메일 중 하나 이상 입력해 주세요'); return; }
      const c=contactOf(sch); Object.assign(c,v); c.editedBy='운영기관'; c.editedAt=now(); delete c.example; S.ui.spEdit=''; toast(`${shortSch(sch)} 담당자 정보를 고쳤습니다`); break; }
    case 'condproxy': S.ui.condProxy=S.ui.condProxy===r.id?'':r.id; break;
    case 'waiveok': { const cs0=condState(r); if(cs0.unanswered){ toast('답하지 않은 필수 조건이 있습니다'); return; }
      const bad=cs0.list.filter(x=>x.c.required&&x.met===false), why=((document.getElementById('waive-why-'+r.id)||{}).value||'').trim();
      if(!bad.length){ toast('예외 승인할 조건이 없습니다'); return; } if(!why){ toast('예외 사유를 적어 주세요'); return; }
      if(!confirm(`${shortSch(r.school)} ${clsName(r)}의 운영 조건을 예외 승인할까요?\n${bad.map(x=>'· '+x.c.text).join('\n')}\n사유: ${why}\n\n학교 화면에도 「운영기관 예외 승인」으로 보입니다.`)) return;
      r.condWaive={ids:[...new Set([...((r.condWaive||{}).ids||[]),...bad.map(x=>x.c.id)])],texts:[...new Set([...((r.condWaive||{}).texts||[]),...bad.map(x=>x.c.text)])],why,at:now(),by:(typeof ADMIN_WHO!=='undefined'&&ADMIN_WHO)||'운영기관'};
      const cs=condState(r); cs.list.forEach(x=>{ if(x.c.verify&&x.met) r.verified[x.c.id]=true; });
      const keep=CHK_AFTER.includes(r.status)&&!r.reopen; if(keep) r.condWaive.keep=true;   /* 11.421: 운영 확정 뒤 학급은 상태 · 강사 그대로(취소해도) */
      if(!keep){ r.status='fixed'; r.reviewedAt=now(); r.reopen=null; if(!r.sc.at) r.sc.at=now(); r.sc.altWish=''; } r.condBy='운영기관'; S.ui.condProxy=''; S.ui.chkOpen='';
      r.thread.push({who:actWho(r),text:`운영 조건 예외 승인: ${bad.map(x=>x.c.text).join(', ')} (${why}).${keep?'':' 운영을 확정했습니다.'}`,at:now()});
      toast(keep?'예외 승인했습니다. 상태 · 강사 배치는 그대로입니다':'예외 승인하고 운영 확정으로 바꿨습니다. 「검토 · 매칭」에서 강사 화면에 공개하세요'); break; }
    case 'waiveoff': { if(!confirm('운영 조건 예외 승인을 취소할까요? 충족하지 못한 조건이 다시 확인할 점에 나옵니다.')) return; const w0=r.condWaive||{}; delete r.condWaive; r.thread.push({who:actWho(r),text:'운영 조건 예외 승인을 취소했습니다.',at:now()}); if(r.status==='fixed'&&!condState(r).ok&&!w0.keep){ r.status='blocked'; r.reviewedAt=''; } toast('예외 승인을 취소했습니다'); break; }
    case 'admfix': { const cs=condState(r); if(!cs.ok){ toast('필수 운영 조건을 먼저 모두 충족해 주세요'); return; }
      cs.list.forEach(x=>{ if(x.c.verify&&x.met) r.verified[x.c.id]=true; });
      r.status='fixed'; r.reviewedAt=now(); r.condBy='운영기관'; r.reopen=null; if(!r.sc.at) r.sc.at=now(); r.sc.altWish=''; S.ui.condProxy='';
      r.thread.push({who:actWho(r),text:'학교와 확인한 내용으로 운영 조건을 체크하고 운영을 확정했습니다.',at:now()});
      toast('운영 확정으로 바꿨습니다. 「검토 · 매칭」에서 강사 화면에 공개하세요'); break; }
    case 'kakaoset': { const sch=el.dataset.s, c=contactOf(sch), on=el.dataset.v==='1'; c.kakao=on; c.kakaoAt=on?now():''; if(on) c.kakaoBy='운영기관'; else delete c.kakaoBy; delete c.example; toast(on?`${shortSch(sch)} 카톡방 입장으로 바꿨습니다`:`${shortSch(sch)} 카톡방 입장을 취소했습니다`); break; }
    case 'bfclr': { const k=el.dataset.k; if(k==='org') S.ui.orgs=[]; else if(k==='prog') S.ui.bprog=''; else if(k==='region') S.ui.region=''; else if(k==='prob') S.ui.probOnly=false; else if(k==='st') S.ui.st=''; break; }
    case 'bfclrall': S.ui.q=''; (S.ui.cf||{}).board={}; S.ui.cfOrgBT=true; break;
    case 'cfopen': cfPop(el.dataset.t,el.dataset.k,el); return;
    case 'cfclr': { const [t,k]=String(el.dataset.k).split('|'); delete cfGet(t)[k]; if(k==='org'){ if(t==='match') S.ui.cfOrgMT=true; if(t==='board') S.ui.cfOrgBT=true; if(t==='as') S.ui.cfOrgAS=true; } break; }
    case 'cfquick': cfQuick(el.dataset.v); break;
    case 'mshowwait': { const R=CF_REG.match; if(R){ const c=R.cols.find(x=>x.k==='status'); cfGet('match').status=[...new Set(cfApply('match',R.rows,R.cols,'status').map(mStat))]; } break; }
    case 'borg': { const v=el.dataset.v; if(v==='*') S.ui.orgs=[]; else { const a=Array.isArray(S.ui.orgs)?S.ui.orgs.slice():[MY_ORG], i=a.indexOf(v); if(i>=0) a.splice(i,1); else a.push(v); S.ui.orgs=a; } S.ui.bprog=''; break; }
    case 'bsortk': { const k=el.dataset.v; if(S.ui.bsort===k) S.ui.bdir=S.ui.bdir==='desc'?'asc':'desc'; else { S.ui.bsort=k; S.ui.bdir=BSORT_DESC0.includes(k)?'desc':'asc'; } break; }
    case 'bdir': S.ui.bdir=S.ui.bdir==='desc'?'asc':'desc'; break;
    case 'spgo': S.ui.bview=''; S.ui.q=el.dataset.s; S.ui.st=''; S.ui.orgs=[]; break;
    case 'rmopen': S.ui.rmOpen=!S.ui.rmOpen; break;
    case 'rmprev': S.ui.drawer=''; S.ui.rLayer={kind:'prev',school:el.dataset.s}; break;
    case 'rmtpl': S.ui.drawer=''; S.ui.rLayer={kind:'tpl'}; break;
    case 'rmtpl-reset': if(!confirm('배치 완료 메일을 기본 문구로 되돌릴까요?\n고쳐 둔 문구는 사라집니다.')) return; S.resultMail={...RESULT_MAIL_DEFAULT}; break;
    case 'rmxls': resultXlsxDownload(el.dataset.s); return;
    case 'rmsend': { el.disabled=true; el.textContent='보내는 중…'; resultSend(el.dataset.s).then(()=>{ el.disabled=false; }); return; }
    case 'rmsendsel': { const list=resultSchools().ready.filter(x=>rmSelected(x.school)&&(S.contacts[x.school]||{}).email).map(x=>x.school); if(!list.length) return;
      el.disabled=true; (async()=>{ let ok=0, q=0; for(let k=0;k<list.length;k++){ const r=await resultSend(list[k]); if(r==='q') q++; else if(r) ok++; else break; } render(); toast(q?`${q}곳 배치 완료 메일을 호서 웹메일 쓰기 창으로 하나씩 엽니다. 한 통을 보내면 다음 학교가 열립니다`:`${ok}곳에 배치 완료 메일을 보냈습니다${ok<list.length?` · ${list.length-ok}곳은 보내지 못했습니다`:''}`); })(); return; }
    case 'rmins': { const f=document.getElementById(S.ui.rFocus==='subject'?'rm-subject':'rm-body'); if(!f) return; const a0=f.selectionStart??f.value.length, b0=f.selectionEnd??a0, tag=el.dataset.t; f.value=f.value.slice(0,a0)+tag+f.value.slice(b0); f.focus(); f.setSelectionRange(a0+tag.length,a0+tag.length); f.dispatchEvent(new Event('input',{bubbles:true})); return; }
    case 'planlinkopen': S.ui.planLink=S.ui.planLink===+el.dataset.p?null:+el.dataset.p; break;
    case 'planlink': { const v=((document.getElementById('planurl-'+el.dataset.p)||{}).value||'').trim(); if(!v){ toast('드라이브 파일 링크를 붙여 넣어 주세요'); return; } planLink(+el.dataset.p,v); return; }
    case 'plandel': { const pp=S.programs[+el.dataset.p]; if(pp&&!confirm(`${pp.name} 계획안 연결을 뺄까요?\n드라이브의 파일은 지우지 않습니다.`)) return; if(pp){ pp.plan=null; toast(`${pp.name} 계획안 연결을 뺐습니다. 드라이브의 파일은 지우지 않습니다`); } break; }
    case 'gojoin': S.ui.drawer=''; S.ui.st='join'; goView('board'); break;
    case 'sbnav': { const v=el.dataset.v; S.ui.drawer=''; sbSet(false,true); if(route()!==v) subNavPush({view:v}); goView(v); window.scrollTo({top:0}); break; }
    case 'open': S.ui.dOpener=el.dataset.id||''; S.ui.dMore=''; S.ui.chkOpen=''; S.ui.drawer=el.dataset.id; S.ui.cancelAsk=''; S.ui.delAsk=''; S.ui.edit=null; S.ui.reopenAsk=''; S.ui.nEdit=''; break;
    case 'close': if(S.ui.drawer&&!S.ui.mDrawer&&dDirty()&&!confirm('고치던 내용이 저장되지 않았습니다. 창을 닫을까요?')) return; if(S.ui.drawer&&!S.ui.mDrawer){ const o=S.ui.dOpener; S.ui.dMore=''; setTimeout(()=>{ const x=o&&document.querySelector(`[data-act=open][data-id="${o}"]`); if(x) x.focus(); },60); } if(S.ui.drawer&&S.ui.mDrawer){ S.ui.drawer=''; document.getElementById('layer').innerHTML=''; break; } S.ui.mDrawer=''; S.ui.tcxOpen=''; S.ui.unapAsk=''; S.ui.drawer=''; S.ui.jLayer=null; S.ui.rLayer=null; S.ui.tDetail=''; S.ui.tCompare=false; document.getElementById('layer').innerHTML=''; break;
    case 'remind': render(); document.getElementById('layer').innerHTML=remindHtml(); return;
    case 'copy': { const t=document.getElementById('rm-text'); try{ await navigator.clipboard.writeText(t.value); toast('문구를 복사했습니다'); }catch(_){ t.select(); toast('문구를 선택했습니다. 복사해서 쓰세요'); } return; }
    case 'cedit': S.ui.cEdit=true; break;
    case 'dcopy': { const r=S.rows.find(x=>x.id===el.dataset.id); if(r) copyStr(clsInfoText(r),`${r.school} 학급 정보를 복사했습니다`); return; }   /* 학급 정보 복사 (11.547) */
    case 'copylink': { const v=kakaoOf(S.ui.role==='school'?schIsOut():scopeOut()); try{ await navigator.clipboard.writeText(v); toast('링크를 복사했습니다'); }catch(_){ toast('링크를 길게 눌러 복사해 주세요'); } return; }
    case 'clean': freshState(); toast('처음 상태로 돌렸습니다'); break;
    case 'up-ok': { const p=S.ui.pending, O=!!p.out, reset=(document.getElementById('up-reset')||{}).checked!==false, other=S.rows.filter(r=>rowSeason(r)!==curSK()||rowBiz(r)!==curBiz()||(!p.mixed&&(O?!isOut(r):isOut(r))));
      const nw=buildRows(p.rows,{out:O}); if(flowFix()||(document.getElementById('up-fixed')||{}).checked) nw.forEach(r=>{ r.status='fixed'; r.reviewedAt=now(); r.preFixed=true; }); S.rows=O?other.concat(nw):nw.concat(other); if(O) S.fileOut=p.file; else S.file=p.file;
      S.ui.pending=null;
      if(O){ /* 학교밖만 바꿈: 바뀐 학급만 저장(학교 운영 건은 건드리지 않음) */
        const oldN=[...new Set(S.rows.filter(r=>isOut(r)&&rowSeason(r)===curSK()).map(r=>r.school))]; if(reset){ S.ui.resetNames=[...new Set([...(S.ui.resetNames||[]),...oldN,...nw.map(r=>r.school)])]; S.ui.resetNames.forEach(n=>{ delete S.contacts[n]; }); } }
      else { S.ui.replaceRows=true; S.ui.resetContacts=reset; S.ui.resetSkip=[...new Set(other.map(r=>r.school))];
        if(reset){ const kc={}; S.ui.resetSkip.forEach(n=>{ if(S.contacts[n]) kc[n]=S.contacts[n]; }); S.contacts=kc; } }
      /* 늘봄허브 목록: 담당자 연락처를 학교 담당자 정보에 미리 넣음(이름·동의는 학교가 확인 때 입력) */
      if(p.hub||p.out) p.rows.forEach(x=>{ const ex=x[13]; if(!ex||!ex.contact) return; const n=String(x[2]).trim(), c=S.contacts[n]; if(c&&(c.name||c.consent)) return; S.contacts[n]={...(c||{}),...(ex.contact.name&&!(c&&c.name)?{name:ex.contact.name}:{}),phone:(c&&c.phone)||ex.contact.phone||'',mobile:(c&&c.mobile)||ex.contact.mobile||'',...(ex.hub?{area:(c&&c.area)||hubArea(ex.hub)}:{}),pre:true}; });
      S.ui.st=''; S.ui.q=''; toast(`${O?'학교밖 ':''}${nw.length}건을 불러왔습니다`); break; }
    case 'sa-v': { const d=S.ui.sAdd; d.v=el.dataset.v; break; }
    case 'sa-sem': { S.ui.sAdd.sem=!!el.dataset.v; break; }
    case 'sa-ok': { const d=S.ui.sAdd, k=`${d.y}-${d.v}`; if((S.seasons||[]).some(x=>x.k===k)){ toast('이미 있는 시기입니다'); return; } const sem=d.sem?(d.v==='w'?'1학기':'2학기'):'', n={k,name:semName(d.y,d.v,sem),link:'',sem};
      S.seasons=[...(S.seasons||[]),n].sort((a,b)=>{ const o=x=>{ const m=/^(\d{4})-(\w)$/.exec(x.k)||[0,0,'']; return +m[1]*10+({'1':1,'s':2,'2':3,'w':4}[m[2]]||0); }; return o(a)-o(b); }); S.ui.sAddOpen=false; S.ui.sAdd=null; toast(`${n.name}을(를) 만들었습니다. 「시기」에서 골라 들어가세요`); break; }
    case 'seasonsem': { const x=(S.seasons||[]).find(z=>z.k===curSK()); if(!x) return; const m=/^(\d{4})-(\w)$/.exec(x.k); if(!m) return; x.sem=x.sem?'':(m[2]==='w'?'1학기':'2학기'); x.name=semName(+m[1],m[2],x.sem); S.seasons=[...S.seasons]; toast(x.sem?`${x.name}: 학기 운영을 함께 관리합니다`:`${x.name}: 방학만 운영합니다`); break; }
    case 'seasonadd': if(noScope()&&bizSM()==='vac'){ S.ui.sAddOpen=!S.ui.sAddOpen; if(S.ui.sAddOpen) S.ui.sAdd=null; break; } { const n=nextSeason(); if((S.seasons||[]).some(x=>x.k===n.k)) return; S.seasons=[...(S.seasons||[]),n]; toast(`${n.name}을(를) 만들었습니다. 「시기」에서 골라 들어가세요`); break; }
    case 'seasondel': S.ui.sdelAsk=!S.ui.sdelAsk; break;
    case 'dops-edit': S.ui.dopsOpen=!S.ui.dopsOpen; break;
    case 'dops-save': { const v=((document.getElementById('dops-url')||{}).value||'').trim(); if(!v){ toast('구글 시트 링크를 넣어 주세요'); return; } dopsSave(v); return; }
    case 'dops-del': dopsSave(''); return;
    case 'seasondel2': { const k=curSK(), nm=season().name; if(k===S.season||S.rows.some(r=>rowSeason(r)===k)){ toast('학급이 있거나 공개 중인 시기는 지울 수 없습니다'); return; } S.ui.sdelAsk=false; seasonGo(S.season,()=>{ S.seasons=(S.seasons||[]).filter(x=>x.k!==k); toast(`${nm}을(를) 삭제했습니다`); render(); }); return; }
    case 'seasonpub': S.ui.spubAsk=!S.ui.spubAsk; break;
    case 'seasonback': seasonGo(el.dataset.k); return;
    case 'loccopy': locCopy(); return;
    case 'qnopen': S.ui.qnOpen=!S.ui.qnOpen; if(S.ui.qnOpen){ S.ui.ctxOpen=false; S.ui.popFocus='.qnm'; } break;
    case 'ctxopen': S.ui.ctxOpen=!S.ui.ctxOpen; if(S.ui.ctxOpen){ S.ui.qnOpen=false; S.ui.popFocus='.actx-w>.actx-m'; } break;
    case 'seasonpub2': S.season=curSK(); S.ui.spubAsk=false; toast(`${season().name}을(를) 학교·강사 공개 시기로 바꿨습니다`); break;
    case 'scope': S.ui.scope=el.dataset.v==='out'?'out':''; S.ui.st=''; S.ui.q=''; S.ui.sel=''; S.ui.mDrawer=''; S.ui.drawer=''; S.ui.asOpen=false; S.ui.afAsk=false; S.ui.spAsk=false; break;
    case 'up-no': S.ui.pending=null; S.ui.mgOpen=''; break;
    case 'man-open': S.ui.manual={open:true,out:el.dataset.out==='1'}; break;
    case 'man-close': S.ui.manual=null; break;
    case 'sch-rename-no': { if(!confirm(`${el.dataset.s}의 이름 수정 요청을 반려할까요?`)) return; const c=(S.contacts||{})[el.dataset.s]; if(c){ c.nameFix=''; save(); } toast('이름 수정 요청을 반려했습니다'); break; }
    case 'man-add': manualAdd(); break;
    case 'mgmode': S.ui.pending.mode=el.dataset.v; break;
    case 'mgopen': S.ui.mgOpen=el.dataset.v; break;
    case 'up-merge': mgApply(); break;
    case 'srcapply': { const T=r.srcChg&&r.srcChg.toRow; if(!T) return; ['start','end','days','ts','te','total','expected','room','grade','perDay'].forEach(f=>{ r[f]=T[f]; }); if(T.daysList) r.daysList=T.daysList; else delete r.daysList; r.src=r.srcChg.to||r.src; r.thread.push({who:actWho(r),text:`원본 변경 반영: ${(r.srcChg.diff||[]).map(x=>`${x.l} ${x.from} → ${x.to}`).join(', ')}`,at:now()}); delete r.srcChg; toast('원본대로 고쳤습니다'); break; }
    case 'srckeep': { r.thread.push({who:actWho(r),text:`원본 변경 확인 · 지금 값 유지 (${(r.srcChg&&r.srcChg.fields||[]).join(', ')})`,at:now()}); delete r.srcChg; toast('지금 값을 유지합니다'); break; }
    case 'srcgonecx': { if(!confirm(`${shortSch(r.school)} ${clsName(r)}을(를) 운영 취소로 바꿀까요?`)) return; r.status='cancel'; delete r.srcGone; r.thread.push({who:actWho(r),text:'목록에서 빠져 운영 취소',at:now()}); toast('운영 취소로 바꿨습니다'); break; }
    case 'srcgonekeep': { delete r.srcGone; r.thread.push({who:actWho(r),text:'목록에서 빠졌지만 계속 운영',at:now()}); toast('계속 운영합니다'); break; }
    case 'msel': case 'mopen': S.ui.sel=el.dataset.id; S.ui.mDrawer=el.dataset.id; S.ui.drawer=''; S.ui.bunEdit=''; S.ui.acx=''; break;
    case 'mview': S.ui.mview=el.dataset.v; break;
    case 'mrnd': S.ui.mRnd=el.dataset.v; break;
    case 'asview': S.ui.asView=el.dataset.v; break;
    case 'asrnd': S.ui.asRnd=el.dataset.v; break;
    case 'mtf': S.ui.mtf=el.dataset.v; break;
    case 'qasg': { const tid=el.dataset.t; if(r.status==='final'){ toast('배치 확정된 학급은 학급을 눌러 서랍에서 바꿔 주세요'); return; } if(!canAssign(r)){ toast(gateReason(r)||'아직 강사를 배치할 수 없는 학급입니다'); return; }
      if(r.inst===tid){ r.inst=''; const bn=bunSync(r); toast(`${instName(tid)} 가배치를 해제했습니다${bn?` (묶음 ${bn+1}학급)`:''}`); break; }
      if(asgIndex().clash(r,tid)==='fin'){ toast('같은 시간에 배치 확정된 다른 수업이 있어 배치할 수 없습니다'); return; }
      const prev=r.inst; r.inst=tid; if(r.asst===tid) r.asst=''; const bn=bunSync(r); toast(`${shortSch(r.school)} ${clsName(r)}: ${instName(tid)} 가배치${prev?` (${instName(prev)} → 변경)`:''}${bn?` · 묶음 ${bn+1}학급`:''}`); break; }
    case 'mfclr': { if(el.dataset.k==='org') S.ui.morgs=[]; else S.ui.mst=''; break; }
    case 'mfclrall': S.ui.mq=''; (S.ui.cf||{}).match={}; S.ui.cfOrgMT=true; break;
    case 'morg': { const v=el.dataset.v; if(v==='*') S.ui.morgs=[]; else { const a=(S.ui.morgs||[]).slice(), i=a.indexOf(v); if(i>=0) a.splice(i,1); else a.push(v); S.ui.morgs=a; } break; }
    case 'mst': S.ui.mst=el.dataset.v; break;
    case 'msortk': { const k=el.dataset.v; if(S.ui.msort===k) S.ui.mdir=S.ui.mdir==='desc'?'asc':'desc'; else { S.ui.msort=k; S.ui.mdir=['hrs','apps'].includes(k)?'desc':'asc'; } break; }
    case 'auto': autoAssign(); break;
    case 'hpone': S.ui.hpSel={...(S.ui.hpSel||{}),[el.dataset.id]:el.checked}; break;
    case 'hpsel': { const M={...(S.ui.hpSel||{})}; otherFixRows().filter(r=>orgOfRow(r)===el.dataset.o).forEach(r=>{ M[r.id]=el.dataset.v==='1'; }); S.ui.hpSel=M; break; }
    case 'hspub': { const sel=S.ui.hpSel||{}, rs=otherFixRows().filter(r=>sel[r.id]!==false); if(!rs.length) return; if(!confirm(`타대학 ${rs.length}학급을 강사 화면에 공개합니다.\n공개한 학급은 이 「검토 · 매칭」에서 신청 강사를 배치합니다. 계속할까요?`)) return;
      rs.forEach(r=>{ r.hsPub=true; r.status='recruit'; r.openedAt=now(); r.thread=r.thread||[]; r.thread.push({who:actWho(r),text:'강사 화면에 공개했습니다 (호서대)',at:now()}); }); S.ui.hpSel={}; toast(`타대학 ${rs.length}학급을 강사 화면에 공개했습니다`); break; }
    case 'opone': { const O={...(S.ui.opOff||{})}; if(el.checked) delete O[el.dataset.id]; else O[el.dataset.id]=true; S.ui.opOff=O; break; }
    case 'opsel': { const O={...(S.ui.opOff||{})}; matchRows().filter(toOpen).filter(r=>rgMatch(r,S.ui.oprg)).forEach(r=>{ if(el.dataset.v==='all') delete O[r.id]; else O[r.id]=true; }); S.ui.opOff=O; break; }
    case 'recruit': { const rs=matchRows().filter(toOpen).filter(opOn); if(!rs.length){ toast('공개할 학급을 골라 주세요'); return; } rs.forEach(r=>{ r.status='recruit'; r.openedAt=now(); bunRows(r).forEach(x=>{ if(x.status==='fixed'&&!x.inst){ x.status='recruit'; x.openedAt=now(); } }); }); toast(`${rs.length}학급을 강사 화면에 공개했습니다`); break; }
    case 'recone': if(r.status==='fixed'&&gate(r)){ const g=bunRows(r).filter(x=>x.status==='fixed'&&!x.inst); g.forEach(x=>{ x.status='recruit'; x.openedAt=now(); }); if(!g.includes(r)){ r.status='recruit'; r.openedAt=now(); } toast(g.length>1?`묶음 ${g.length}학급을 함께 강사 화면에 공개했습니다`:'이 학급을 강사 화면에 공개했습니다'); } break;
    case 'recclose': if(r.status==='recruit'){ if(!confirm(`${clsName(r)}을(를) 강사 화면에서 내릴까요?\n이미 받은 신청은 그대로 남습니다.`)) return; bunRows(r).forEach(x=>{ if(x.status==='recruit') x.status='fixed'; }); r.status='fixed'; toast('강사 화면에서 내렸습니다. 이미 받은 신청은 그대로 남습니다'); } break;
    case 'publish': { const rs=myRows().filter(r=>r.status==='confirmed'&&gate(r)); rs.forEach(r=>{ r.status='proposed'; r.thread.push({who:actWho(r),text:'운영안을 보냈습니다. 확인해 주세요.',at:now()}); }); toast(`${new Set(rs.map(r=>r.school)).size}개 학교(${rs.length}학급)에 운영안을 보냈습니다`); break; }
    case 'review-ok': { if(!reviewOk(r)){ toast('검토 항목 중 해결되지 않은 것이 있습니다'); return; }
      r.status='fixed'; r.reviewedAt=now(); r.thread.push({who:actWho(r),text:'제출 내용 검토를 마쳤습니다. 운영을 확정합니다. 강사 배치가 끝나면 다시 안내드립니다.',at:now()});
      toast('검토 완료 · 운영 확정. 아직 강사 화면에는 보이지 않습니다. 「강사 화면에 공개」를 눌러 모집을 여세요'); break; }
    case 'review-all': { const rs=matchRows().filter(x=>toReview(x)&&reviewOk(x)); rs.forEach(x=>{ x.status='fixed'; x.reviewedAt=now(); x.thread.push({who:actWho(x),text:'제출 내용 검토를 마쳤습니다. 운영을 확정합니다. 강사 배치가 끝나면 다시 안내드립니다.',at:now()}); });
      toast(`${rs.length}학급 검토 완료 · 운영 확정. 「강사 화면에 공개」를 누르면 모집이 열립니다`); break; }
    case 'pubone': r.status='proposed'; r.thread.push({who:actWho(r),text:'운영안을 보냈습니다. 확인해 주세요.',at:now()}); toast('운영안을 보냈습니다'); break;
    case 'asopen': S.ui.asOpen=!S.ui.asOpen; break;
    case 'asf': S.ui.asF=el.dataset.v; break;
    case 'asselclr': S.ui.asSel={}; break;
    case 'aswedit': S.ui.aswEdit=!S.ui.aswEdit; S.ui.aswDraft=null; break;
    case 'aswnew': S.ui.aswEdit=true; S.ui.aswDraft={from:'',to:''}; break;
    case 'aswsave': { const g=id=>(document.getElementById(id)||{}).value||'', from=g('asw-from'), to=g('asw-to'); if(!from&&!to){ toast('시작이나 마감 중 하나는 정해 주세요'); return; } if(from&&to&&from>=to){ toast('마감 시각이 시작 시각보다 늦어야 합니다'); return; } S.asstWin={from,to}; S.ui.aswEdit=false; S.ui.aswDraft=null; const st=asstState().st; toast(st==='open'?'보조강사 신청 기간을 저장했습니다. 지금 신청을 받고 있습니다':st==='before'?`저장했습니다. ${awTxt(from)}부터 보조강사 신청을 받습니다`:'저장했습니다. 마감 시각이 지나 신청이 막혀 있습니다'); break; }
    case 'aswclose': { const w=S.asstWin||{}, n=kstNow(); S.asstWin={from:w.from&&w.from<n?w.from:'',to:n}; if(!S.asstWin.from) S.asstWin.from=n; toast('보조강사 신청을 지금 마감했습니다'); break; }
    case 'asdays': S.ui.asDay=S.ui.asDay===el.dataset.id?'':el.dataset.id; break;
    case 'asdall': if(r){ delete r.aDays; toast('보조 참여일을 수업일 전체로 되돌렸습니다'); } break;
    case 'asdtog': { if(!r) return; const d=el.dataset.d, cur=new Set(aDaysOf(r)); if(cur.has(d)){ if(cur.size<=1){ toast('참여일은 하루 이상이어야 합니다'); return; } cur.delete(d); } else cur.add(d); const c=classDays(r); if(c.every(x=>cur.has(x))) delete r.aDays; else r.aDays=c.filter(x=>cur.has(x)); break; }
    case 'asstsms': instSmsXlsx('asst'); return;
    case 'asrec1': { if(!r||r.asst||r.aOpen) return; r.aOpen={at:now()}; r.aApps=r.aApps||[]; toast(`${shortSch(r.school)} ${clsName(r)}: 보조강사 모집을 강사 화면에 공개했습니다`); break; }
    case 'aspickcls': S.ui.asView='class'; toast('모집할 학급 왼쪽 칸을 체크한 뒤 「선택 학급 보조강사 모집 공개」를 누르세요'); break;
    case 'asrec': { const rs=asRows().filter(x=>(S.ui.asSel||{})[x.id]), go=rs.filter(x=>!x.aOpen&&asState(x)!=='fin'); go.forEach(x=>{ x.aOpen={at:now()}; x.aApps=x.aApps||[]; }); S.ui.asSel={}; const sk=rs.length-go.length; toast(`${go.length}학급 보조강사 모집을 강사 화면에 공개했습니다${sk?` · 이미 모집 중이거나 확정된 ${sk}학급은 건너뜀`:''}`); break; }
    case 'asno': { const rs=asRows().filter(x=>(S.ui.asSel||{})[x.id]), fin=rs.filter(x=>asState(x)==='fin'), go=rs.filter(x=>asState(x)!=='fin'); if(!go.length){ toast('보조강사가 확정된 학급은 먼저 확정을 해제해 주세요'); return; }
      if(!confirm(`${go.length}학급을 보조강사 배치 대상에서 뺍니다.\n모집 중이면 모집을 닫고, 가배치는 해제합니다. 받은 신청 기록은 남습니다.${fin.length?`\n(보조강사가 확정된 ${fin.length}학급은 빼지 않습니다)`:''}`)) return;
      go.forEach(x=>{ x.asNo={at:now(),by:S.adminName||''}; delete x.aOpen; if(x.asstPend){ x.asst=''; delete x.asstPend; } }); S.ui.asSel={}; toast(`${go.length}학급을 보조강사 배치 안 함으로 옮겼습니다 · 「배치 안 함 보기」에서 되돌릴 수 있습니다`); break; }
    case 'mcmp': S.ui.mCmp=S.ui.mCmp===el.dataset.id?'':el.dataset.id; break;
    case 'mapps': { const o={...(S.ui.mApps||{})}; if(o[el.dataset.id]) delete o[el.dataset.id]; else o[el.dataset.id]=1; S.ui.mApps=o; break; }
    case 'msch': S.ui.mSch=S.ui.mSch===el.dataset.id?'':el.dataset.id; break;
    case 'cmpdet': S.ui.cmpDet={r:el.dataset.id,t:el.dataset.t}; break;
    case 'cmpdetx': if(el.dataset.self&&e.target!==el) return; S.ui.cmpDet=null; break;
    case 'mtpick': { const k={t:el.dataset.t,r:el.dataset.id}, o=S.ui.mtPick||{}; S.ui.mtPick=o.t===k.t&&o.r===k.r?null:k; break; }
    case 'mtpick0': S.ui.mtPick=null; break;
    case 'cdf': S.ui.cdF=el.dataset.v; break;
    case 'cdtog': { const x=S.rows.find(y=>y.id===el.dataset.id); if(!x) return; x.cdocs={...(x.cdocs||{})}; if(el.checked) x.cdocs[el.dataset.k]=String(kstNow()).slice(0,10); else delete x.cdocs[el.dataset.k]; break; }
    case 'cdrre': cdrLoad(true); render(); return;
    case 'cdall': { const x=S.rows.find(y=>y.id===el.dataset.id); if(!x) return; x.cdocs={...(x.cdocs||{})}; cdNeed(x).forEach(k=>{ if(!x.cdocs[k]) x.cdocs[k]=String(kstNow()).slice(0,10); }); toast(`${shortSch(x.school)} ${clsName(x)} 서류를 모두 제출로 체크했습니다`); break; }
    case 'ihload': { const tid=el.dataset.t, f=(document.getElementById('ih-from')||{}).value||'', to=(document.getElementById('ih-to')||{}).value||''; if(f&&to&&f>to){ toast('기간 시작일이 끝나는 날보다 늦습니다'); return; }
      S.ui.ihFrom=f; S.ui.ihTo=to; S.ui.ihBusy=true; render();
      run('adminInstHistory',ADMIN_KEY,tid,f,to).then(r=>{ S.ui.ihBusy=false; S.ui.ihRes={...(S.ui.ihRes||{}),[tid]:r||{list:[]}}; render(); }).catch(e=>{ S.ui.ihBusy=false; S.ui.ihRes={...(S.ui.ihRes||{}),[tid]:{err0:(e&&e.message)||String(e)}}; render(); }); return; }
    case 'ascmp': S.ui.asCmp=S.ui.asCmp===el.dataset.id?'':el.dataset.id; break;
    case 'asnolist': S.ui.asNoOpen=!S.ui.asNoOpen; break;
    case 'asnoback': { if(!r) return; delete r.asNo; toast(`${shortSch(r.school)} ${clsName(r)}을 다시 보조강사 배치 대상으로 옮겼습니다`); break; }
    case 'asclose': { const rs=asRows().filter(x=>(S.ui.asSel||{})[x.id]&&x.aOpen); rs.forEach(x=>{ delete x.aOpen; }); S.ui.asSel={}; toast(`${rs.length}학급 보조강사 모집을 닫았습니다. 받은 신청은 그대로 남습니다`); break; }
    case 'aspick': { const tid=el.dataset.t; if(!r) return; if(asCx(r,tid)&&!confirm(`${instName(tid)} 강사는 이 학급 배치를 취소한 적이 있습니다 (${asCxTip(asCx(r,tid))}).\n다시 가배치할까요?`)) return; if(!asOk(r)){ toast('운영 확정 뒤에 보조강사를 배치할 수 있습니다'); return; } if(r.inst===tid){ toast('이 학급의 주강사입니다'); return; } if(conflictsFor(tid,r,true).some(x=>x.hard)){ toast('같은 시간에 배정된 다른 수업이 있어 배치할 수 없습니다'); return; } const prev=r.asst; r.asst=tid; r.asstPend=true; toast(`${shortSch(r.school)} ${clsName(r)}: ${instName(tid)} 보조강사 가배치${prev&&prev!==tid?` (${instName(prev)} → 변경)`:''}`); break; }
    case 'asunpick': { if(!r) return; const prev=r.asst, fin=!r.asstPend;
      if(fin){ const why=prompt(`${instName(prev)} 보조강사의 확정된 배치를 취소합니다.\n취소 사유를 적어 주세요 (신청 목록에 「배치 취소함」으로 남습니다).`,'개인 사정'); if(why===null) return; (r.aCancels=r.aCancels||[]).push({tid:prev,name:instName(prev),at:now(),why:why.trim(),by:'운영기관',wasFinal:true}); }
      r.asst=''; delete r.asstPend; toast(`${instName(prev)} 보조강사 배치를 ${fin?'취소':'해제'}했습니다`); break; }
    case 'ascxmark': { const tid=el.dataset.t; if(!r||!tid) return; const why=prompt(`${instName(tid)} 강사를 이 학급(${clsName(r)})에 배치됐다가 취소한 강사로 표시합니다.\n사유를 적어 주세요.`,'개인 사정'); if(why===null) return; (r.aCancels=r.aCancels||[]).push({tid,name:instName(tid),at:now(),why:why.trim(),by:'운영기관',wasFinal:true,manual:true}); toast(`${instName(tid)}: 배치 취소함으로 표시했습니다`); break; }
    case 'asfin': { const rs=asRows().filter(x=>asState(x)==='pend'); rs.forEach(x=>{ delete x.asstPend; x.asstAt=now(); delete x.aOpen; if(!x.schPend) x.thread.push({who:actWho(x),text:`보조강사 배치: ${instName(x.asst)} 강사`,at:now()}); }); const nf=rs.filter(x=>x.status!=='final').length; toast(`${rs.length}학급 보조강사를 확정했습니다. `+(nf?`강사 화면에 공개되었습니다 (주강사 확정 전인 ${nf}학급은 주강사 확정 후 공개)`:'강사 화면에 공개되었습니다')); break; }
    case 'afask': S.ui.afAsk=!S.ui.afAsk; S.ui.afSel={}; break;
    case 'assignfinal': { const rs=afReady().filter(afOn); S.ui.afAsk=false; S.ui.afSel={}; rs.forEach(r=>{ r.status='final'; r.schPend=true; r.finalAt=now(); }); toast(`${rs.length}학급 배치를 확정했습니다. 강사 화면에 공개되었고, 학교에는 「5. 학교 공개」 후 보입니다`); break; }
    case 'smstpl': { const k=el.dataset.k==='asst'?'asst':'main'; S.ui.smsTpl=S.ui.smsTpl&&smsK()===k?false:k; S.ui.smsDraft=null; break; }
    case 'smssave': { const k=smsK(), d=S.ui.smsDraft||smsTpl(k); if(!/\{수업목록\}/.test(d.body)){ toast('전체 문구에 {수업목록}이 있어야 수업 내용이 들어갑니다'); return; } { const v=id=>String((document.getElementById(id)||{}).value||'').trim(), dg={main:v('dg-main'),asst:v('dg-asst'),text:String((document.getElementById('dg-text')||{}).value||'').trim()};
      if(S.adminOrg){ const g={...(orgNote('g:')||{}),[k==='asst'?'smsTplA':'smsTpl']:{body:d.body,item:d.item},at:now(),by:smsWho()}; if(dg.text) g.docGuide=dg; orgNotePut('g:',g).then(()=>toast(`${myOrgS()} 안내 문자 문구를 저장했습니다`),e=>toast('저장하지 못했습니다: '+(e&&e.message||e))); S.ui.smsTpl=false; S.ui.smsDraft=null; break; }
      S.ops=k==='asst'?{...S.ops,smsTplA:{body:d.body,item:d.item},smsTplAAt:now()}:{...S.ops,smsTpl:{body:d.body,item:d.item},smsTplAt:now()}; if(dg.text) S.ops={...S.ops,docGuide:dg}; } S.ui.smsTpl=false; S.ui.smsDraft=null; toast(`${k==='asst'?'보조강사':'강사'} 안내 문자 문구를 저장했습니다`); break; }
    case 'smsdef': S.ui.smsDraft={...(smsK()==='asst'?SMS_TPL_DEF_A:SMS_TPL_DEF)}; toast('기본 문구를 불러왔습니다. 「저장」을 눌러야 반영됩니다'); break;
    case 'smskey': { const ta=document.getElementById(el.dataset.f); if(!ta) return; const k=`{${el.dataset.k}}`, a=ta.selectionStart??ta.value.length, b=ta.selectionEnd??a; ta.value=ta.value.slice(0,a)+k+ta.value.slice(b); const d=S.ui.smsDraft||(S.ui.smsDraft={...smsTpl(smsK())}); d[el.dataset.f==='smsbody'?'body':'item']=ta.value; smsPvUpdate(); ta.focus(); ta.selectionStart=ta.selectionEnd=a+k.length; return; }
    case 'spask': S.ui.spAsk=!S.ui.spAsk; S.ui.spSel={}; break;
    case 'schpub': { const rs=spReady().filter(spOn); S.ui.spAsk=false; S.ui.spSel={}; rs.forEach(r=>{ delete r.schPend; r.schPubAt=now(); r.thread.push({who:actWho(r),text:`강사 배치: ${instName(r.inst)} 강사${r.asst?`, 보조 ${instName(r.asst)}`:''}`,at:now()}); }); toast(`${rs.length}학급 배치 결과를 학교 화면에 공개했습니다`); break; }
    case 'republish': r.status='proposed'; r.thread.push({who:actWho(r),text:'요청하신 내용을 반영한 운영안을 다시 보냈습니다. 확인해 주세요.',at:now()}); break;
    case 'assign': if(!canAssign(r)){ toast(gateReason(r)||'운영 확정 뒤에 강사를 배치할 수 있습니다'); return; } { const prev=r.inst; r.inst=el.dataset.t; if(r.asst===r.inst) r.asst=''; if(prev&&prev!==r.inst){ reopenFinal(r); toast(`주강사를 ${instName(prev)}에서 ${instName(r.inst)}(으)로 바꿨습니다`); } const bn=bunSync(r); if(bn) toast(`한 강사 묶음이라 ${bn+1}학급 모두 ${instName(r.inst)} 강사로 배정했습니다`); else if(S.ui.mtPick&&S.ui.mtPick.r===r.id) toast(`${shortSch(r.school)} ${clsName(r)}에 ${instName(r.inst)} 강사를 가배치했습니다`); if(S.ui.mtPick&&S.ui.mtPick.r===r.id) S.ui.mtPick=null; } break;
    case 'uninst': { if(r.status==='final'&&!confirm(`${shortSch(r.school)} ${clsName(r)}\n확정된 주강사 ${instName(r.inst)} 배치를 해제할까요?\n\n배치 확정이 풀리고, 학교·강사 화면에서도 빠집니다.`)) return; const prev=r.inst; r.inst=''; reopenFinal(r); const bn=bunSync(r); toast(bn?`한 강사 묶음 ${bn+1}학급 모두 ${instName(prev)} 주강사를 해제했습니다`:`${instName(prev)} 주강사 선택을 해제했습니다. 다른 강사를 골라 주세요`); break; }
    case 'unasst': { if(!confirm(`${instName(r.asst)} 보조강사의 ${clsName(r)} 배정을 해제할까요?`)) return; const prev=r.asst; r.asst=''; delete r.asstPend; toast(`${instName(prev)} 보조강사 선택을 해제했습니다`); break; }
    case 'assist': if(!canAssign(r)){ toast(gateReason(r)||'운영 확정 뒤에 강사를 배치할 수 있습니다'); return; } { const prev=r.asst; r.asst=el.dataset.t; if(r.status==='final'){ if(prev!==r.asst){ r.asstPend=true; toast('보조강사 가배치. 「7. 보조강사 배치」에서 확정하면 강사 화면에 보입니다'); } } else if(prev&&prev!==r.asst) reopenFinal(r); } break;
    case 'unassign': r.inst=''; r.asst=''; reopenFinal(r); break;
    case 'offask': S.ui.offAsk={id:r.id,d:el.dataset.d}; break;
    case 'offno': S.ui.offAsk=null; break;
    case 'offok': { const d=S.ui.offAsk.d, i=r.sc.off.indexOf(d), why=((document.getElementById('offwhy')||{}).value||'').trim(), lab=`${md(d)}(${DOWS[dowOf(d)]})`;
      r.offLog=r.offLog||[];
      if(i<0){ r.sc.off.push(d); r.offLog.push({d,at:now(),why,late:['fixed','recruit','final'].includes(r.status),tid:r.inst||''}); r.thread.push({who:'학교',text:`휴강 알림: ${lab}${why?' · 사유: '+why:''}`,at:now()}); toast(`${lab} 휴강을 알렸습니다${r.inst?'. 배정 강사에게도 표시됩니다':''}`); }
      else { r.sc.off.splice(i,1); r.offLog=r.offLog.filter(x=>x.d!==d); r.thread.push({who:'학교',text:`휴강 취소: ${lab} 수업 진행`,at:now()}); toast(`${lab} 휴강을 취소했습니다`); }
      S.ui.offAsk=null; break; }
    case 'toff': { const d=el.dataset.d, i=r.sc.off.indexOf(d); i<0?r.sc.off.push(d):r.sc.off.splice(i,1); break; }
    case 'grsave': { const id=el.dataset.id, x=R(id); if(!x) return; const cur={...(x.sc.gr||{}),...((S.ui.grDraft||{})[id]||{})}, gr={}, OUT=isOut(x); if(OUT) gr.t=String(+(cur.t??(x.sc.cntAt?x.sc.count:''))||0); else for(let i=1;i<=6;i++) gr[i]=String(+cur[i]||0); const st=grStat(gr), g0=bizRule().grade, g=g0||{max:50};
      if(!st.all){ toast(OUT?'확정 인원을 입력해 주세요':'학년별 인원을 입력해 주세요'); return; }
      const why=String((document.getElementById('grwhy-'+id)||{}).value||'').trim(); if(st.all>CAP25&&!why){ toast('확정 인원이 25명을 넘으면 사유를 적어 주세요'); const w=document.getElementById('grwhy-'+id); if(w) w.focus(); return; }
      if(g0&&st.bad&&!confirm(`1~2학년이 ${st.lo}명 / 전체 ${st.all}명(${st.pct}%)으로 ${g.max}% 이상입니다.\n\n이 사업은 1~2학년이 ${g.max}% 이상이면 운영할 수 없고, 운영하면 환수 대상입니다. 학생 구성을 조정할 수 없으면 운영이 불가합니다.\n\n그래도 이대로 제출할까요? 제출하면 운영 기관 담당자에게 알림이 갑니다.`)) return;
      if((S.ui.grBusy||{})[id]) return;
      if(cntDone(x)&&grNorm(gr)===grNorm(grSaved(x))&&(st.all<=CAP25||why===String(x.sc.cntWhy||''))){ if(S.ui.grDraft) delete S.ui.grDraft[id]; render(); toast('이미 저장된 인원과 같습니다'); return; }
      if(cntDone(x)&&!confirm(`${clsName(x)} 확정 인원을 ${x.sc.count}명에서 ${st.all}명으로 바꿀까요?`)) return;
      if(!cntDone(x)&&S.ui.role==='school'&&!confirm(`${clsTitle(x)} 확정 인원을 ${st.all}명으로 저장할까요?\n\n저장한 뒤에는 이 화면에서 바로 고칠 수 없습니다. 인원이 바뀌면 문의 · 요청의 「인원 변경」으로 요청해 주시기 바랍니다.`)) return;
      S.ui.grBusy={...(S.ui.grBusy||{}),[id]:1}; render(); schoolRatioCall([OUT?{id,total:st.all,why}:{id,gr,why}]).then(()=>{ if(x.sc.countSub==null) x.sc.countSub=String(x.sc.count??''); if(st.all>CAP25) x.sc.cntWhy=why; else delete x.sc.cntWhy; x.sc.gr=gr; x.sc.grAt=now(); x.sc.cntAt=x.sc.grAt; x.sc.count=String(st.all); x.thread=x.thread||[]; x.thread.push({who:'학교',text:g0?`확정 인원 입력: 전체 ${st.all}명 · 1~2학년 ${st.lo}명 (${st.pct}%)${st.bad?' · 운영 불가 기준':''}`:`확정 인원 입력: 전체 ${st.all}명`,at:now()}); if(S.ui.grDraft) delete S.ui.grDraft[id]; toast(g0&&st.bad?'제출했습니다. 운영 기관 담당자가 확인 후 연락드립니다':'확정 인원을 저장했습니다'); }).catch(e=>toast(e&&e.message||String(e))).finally(()=>{ if(S.ui.grBusy) delete S.ui.grBusy[id]; render(); const ok=document.getElementById('grs-'+id)||document.getElementById('grh-'+id); if(ok){ if(!ok.hasAttribute('tabindex')) ok.setAttribute('tabindex','-1'); ok.focus({preventScroll:true}); } }); return; }
    case 'gfill': { const rsF=liveRows().filter(x=>x.school===S.ui.school), L=fillRows(rsF), F=S.ui.fill=S.ui.fill||{};
      /* 화면에 보이는 값을 그대로 씀(중간에 자료를 다시 받아 기억한 값이 비었어도) */
      document.querySelectorAll('#fillbox [data-gf][data-r]').forEach(i=>{ const d=F[i.dataset.r]=F[i.dataset.r]||{}; d[i.dataset.gf]=i.dataset.gf==='gk'?i.value:String(i.value).replace(/[^1-6]/g,'').slice(-1); });
      if(fillAddrNeed(rsF)){ const d=S.ui.fillAddr||{}; if(!addrOk(d)){ toast(!d.addrDo?'기관 주소의 시·도를 골라 주세요':!d.addrSi?'기관 주소의 시·군·구를 골라 주세요':'기관 주소의 나머지 주소를 입력해 주세요'); return; }
        const c=contactOf(S.ui.school); c.addrDo=d.addrDo; c.addrSi=d.addrSi; c.addrRest=String(d.addrRest).trim(); c.addr=addrJoin(c); delete c.example; S.ui.fillAddr=null; save(); if(!L.length){ toast('기관 주소를 저장했습니다'); break; } }
      const bad=L.filter(x=>gradeMiss(F[x.id]||{})); if(bad.length){ toast(`${bad.map(clsName).join(', ')}: 학년을 골라 주세요${bad.some(x=>(F[x.id]||{}).gk==='mix')?' (혼합학년은 앞 학년 < 뒤 학년)':''}`); return; }
      const list=L.map(x=>({id:x.id,sc:{gk:F[x.id].gk,ga:F[x.id].gk==='mix'?F[x.id].ga:'',gb:F[x.id].gk==='mix'?F[x.id].gb:''}}));
      el.disabled=true; schoolFillCall(list).then(()=>{ list.forEach(d=>{ const x=R(d.id); if(!x) return; Object.assign(x.sc,d.sc); gradeApply(x); delete F[d.id]; }); save(); toast(`${list.length}개 학년 정보를 저장했습니다`); }).catch(e=>toast(e&&e.message||String(e))).finally(()=>render()); return; }
    case 'submit': { const c=contactOf(S.ui.school);
      if(!costOk(c)){ toast('「운영 조건 · 비용 · 계약 안내」의 확인 항목에 모두 체크해 주세요'); const b=document.querySelector('[data-cack]'); if(b) b.scrollIntoView({behavior:'smooth',block:'center'}); return; }
      if(needArea()&&!areaOk(c)){ toast(String(c.area||'').trim()?'지역2(시·군·구)를 골라 주세요':'지역 구분을 골라 주세요'); return; }
      if(!c.consent){ toast('개인정보 수집·이용 동의 여부를 골라 주세요'); return; }
      const okMail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((c.email||'').trim());
      if(c.consent==='yes'&&(!c.name.trim()||!c.phone.trim()||!String(c.mobile||'').trim()||!c.email.trim())){ toast('담당자 이름, 내선번호, 휴대폰번호, 이메일을 모두 입력해 주세요'); return; }
      if(c.consent==='no'&&(!c.phone.trim()||!c.email.trim())){ toast('학교 대표번호와 학교 대표 이메일을 입력해 주세요'); return; }
      if(!okMail){ toast('이메일 주소 형식을 확인해 주세요 (예: name@school.kr)'); return; }
      const rs=liveRows().filter(x=>x.school===S.ui.school&&(x.status==='wait'||x.reopen));
      if(rs.some(isOut)&&!addrOk(c)){ toast(!c.addrDo?'기관 주소의 시·도를 골라 주세요':!c.addrSi?'기관 주소의 시·군·구를 골라 주세요':'기관 주소의 나머지 주소를 입력해 주세요'); return; }
      const miss=rs.filter(x=>condState(x).unanswered); if(miss.length){ toast(`${miss.map(clsName).join(', ')}: 운영 조건에 모두 답해 주세요`); return; }
      const grm=rs.filter(x=>{ const GF=fcOf(x).fields.grade; return GF&&GF.on&&GF.req&&!(ruleRow(x)&&outCx(x))&&gradeMiss(x.sc); }); if(grm.length){ toast(`${grm.map(clsName).join(', ')}: 학년을 골라 주세요${grm.some(x=>x.sc.gk==='mix')?' (혼합학년은 몇 학년~몇 학년을 숫자로)':''}`); return; }
      const spm=rs.filter(x=>{ const SF=fcOf(x).fields.sp; return SF.on&&SF.req&&spMiss(x.sc); }); if(spm.length){ toast(`${spm.map(clsName).join(', ')}: 특수학생 여부${spm.some(x=>x.sc.spYn==='yes')?'와 인원':''}를 입력해 주세요`); return; }
      const noQty=rs.filter(x=>condState(x).list.some(y=>y.c.required&&qtyEmpty(y))); if(noQty.length){ toast(`${noQty.map(clsName).join(', ')}: 「예」를 고른 조건의 제공 수량을 입력해 주세요`); return; }
      { const oe=outSubmitErr(); if(oe){ toast(oe); return; } }
      const noAlt=rs.filter(x=>!(ruleRow(x)&&outRules(x).on)&&needAlt(x)&&!x.sc.altWish); if(noAlt.length){ toast(`${noAlt.map(clsName).join(', ')}: 운영 조건을 충족하지 못한 학급은 대체 프로그램을 골라 주세요`); return; }
      let bl=0; rs.forEach(x=>{ if(x.reopen){ x.thread.push({who:'학교',text:'수정 요청을 반영해 다시 제출했습니다.',at:now()}); x.reopen=null; } if(ruleRow(x)&&outCx(x)){ x.status='cancel'; x.sc.at=now(); x.thread.push({who:'학교',text:`운영 조건을 맞출 수 없어 운영 취소로 제출했습니다. 사유: ${x.sc.outCancel.why}`,at:now()}); return; } const ok=condState(x).ok, keep=['fixed','recruit','final'].includes(x.status); if(keep){ x.sc.at=now(); if(!ok) x.thread.push({who:'시스템',text:'다시 제출한 운영 조건 중 충족하지 못한 필수 조건이 있습니다. 상태 · 강사 배치는 그대로 두었습니다. 학급 상세 「확인할 점 처리」에서 확인해 주세요.',at:now()}); if(x.sc.changeReq) x.thread.push({who:'학교',text:'변경 요청: '+x.sc.changeReq,at:now()}); return; }   /* 11.421: 운영 확정 뒤 수정 요청을 다시 낸 학급은 단계를 되돌리지 않음 */
      x.status=ok?'confirmed':'blocked'; x.sc.at=now(); if(ok) x.sc.altWish=''; if(!ok){ bl++; x.thread.push({who:'시스템',text:`운영 조건 미충족으로 진행이 멈췄습니다. 학교가 고른 대체 프로그램: ${(prog(x.sc.altWish)||{}).name||'-'}`,at:now()}); } if(x.sc.changeReq) x.thread.push({who:'학교',text:'변경 요청: '+x.sc.changeReq,at:now()}); });
      S.ui.justSubmitted=S.ui.school; try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(_){}
      toast(bl?`제출했습니다. ${bl}학급은 고르신 대체 프로그램으로 호서대가 확인 후 바꿔 드립니다`:'제출했습니다'); break; }

    case 'ed-start': S.ui.edit={id:r.id,room:r.sc.room||r.room,count:r.sc.count,multi:r.sc.multi,low:r.sc.low,spYn:r.sc.spYn||'',sp:r.sc.sp??'',start:r.start,end:r.end,ts:r.ts==null?'':hm(r.ts),te:r.te==null?'':hm(r.te),days:[...r.days],req:{...r.sc.req},reqEtc:r.sc.reqEtc,why:'',cdate:new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),cwho:(S.contacts[r.school]||{}).name||'',cway:'전화',cours:S.ui.lastOurs||''}; S.ui.reopenAsk=''; S.ui.edCx=false; break;
    case 'ed-cancel': { const e=S.ui.edit; if(e&&!el.dataset.force&&r&&edDiff(r,e).length){ S.ui.edCx=true; break; } S.ui.edit=null; S.ui.edCx=false; break; }
    case 'ed-cxno': S.ui.edCx=false; break;
    case 'oredit': S.ui.orEdit=!S.ui.orEdit; break;
    case 'ororg': S.ui.orOrg=S.ui.orOrg!=null?null:''; break;
    case 'ororgclose': S.ui.orOrg=null; break;
    case 'ororgpick': S.ui.orOrg=el.dataset.v||''; break;
    case 'ororgsave': { const g=i=>document.getElementById(i), nm=S.ui.orOrg; if(!nm){ toast('기관을 골라 주세요'); return; }
      const n=id=>{ const t=String(g(id).value||'').trim(); return t===''?undefined:Math.max(0,parseInt(t,10)||0); };
      const x={}; if(g('oo-off').checked) x.on=false;
      const mn=n('oo-min'), mx=n('oo-max'), wk=n('oo-week'), ss=n('oo-ses'); if(mn!=null) x.minMin=mn; if(mx!=null) x.maxMin=mx; if(wk!=null) x.perWeek=Math.min(5,wk); if(ss!=null) x.maxSes=ss;
      const B=outRules(); if((x.minMin??B.minMin)&&(x.maxMin??B.maxMin)&&(x.minMin??B.minMin)>(x.maxMin??B.maxMin)){ toast('최소 시간이 최대 시간보다 클 수 없습니다'); return; }
      if(g('oo-dowson').checked){ const dw=dowRead('oo-dow-'); if(!dw.length){ toast('운영 가능 요일을 하나 이상 골라 주세요'); return; } x.dows=dw; }
      if(g('oo-itemson').checked) x.items=g('oo-items').value.split('\n').map(t=>t.trim()).filter(Boolean).slice(0,10);
      const orgs={...outOrgs()}; if(Object.keys(x).length) orgs[nm]=x; else delete orgs[nm];
      S.outRules={...(S.outRules||{}),orgs}; toast(Object.keys(x).length?`${nm} 운영 조건 예외를 저장했습니다`:`${nm}은(는) 기본 조건을 따릅니다`); break; }
    case 'ororgdel': { if(!confirm(`${S.ui.orOrg} 예외를 지우고 기본 조건으로 되돌릴까요?`)) return; const nm=S.ui.orOrg, orgs={...outOrgs()}; delete orgs[nm]; S.outRules={...(S.outRules||{}),orgs}; toast(`${nm} 예외를 삭제했습니다`); break; }
    case 'fckind': S.ui.fcKind=el.dataset.v; break;
    case 'fcedit': { const k=S.ui.fcKind==='out'?'out':'school'; S.ui.fcDraft={kind:k,cfg:JSON.parse(JSON.stringify(formCfg(k)))}; break; }
    case 'fccancel': S.ui.fcDraft=null; break;
    case 'fcdef': { const k=S.ui.fcDraft.kind; S.ui.fcDraft.cfg=(()=>{ const o=S.formCfg; S.formCfg={}; const c=JSON.parse(JSON.stringify(formCfg(k))); S.formCfg=o; return c; })(); toast('처음 값으로 바꿨습니다. 「저장」을 눌러야 반영됩니다'); break; }
    case 'fcroadd': { const v=(document.getElementById('fc-ro-new')||{}).value||''; if(!v.trim()){ toast('선택지 이름을 적어 주세요'); return; } S.ui.fcDraft.cfg.reqOpts=[...S.ui.fcDraft.cfg.reqOpts,{k:'c'+Date.now().toString(36),l:v.trim().slice(0,30),on:true}]; break; }
    case 'fcrodel': S.ui.fcDraft.cfg.reqOpts=S.ui.fcDraft.cfg.reqOpts.filter((o,i)=>i!==+el.dataset.i); break;
    case 'fccuadd': { const v=(document.getElementById('fc-cu-new')||{}).value||''; if(!v.trim()){ toast('질문을 적어 주세요'); return; } S.ui.fcDraft.cfg.custom=[...S.ui.fcDraft.cfg.custom,{id:'q'+Date.now().toString(36),l:v.trim().slice(0,40),type:'text',req:false,help:''}]; break; }
    case 'fccudel': S.ui.fcDraft.cfg.custom=S.ui.fcDraft.cfg.custom.filter((o,i)=>i!==+el.dataset.i); break;
    case 'fcsave': { const D=S.ui.fcDraft; if(D.cfg.reqOpts.some(o=>!String(o.l).trim())||D.cfg.custom.some(c=>!String(c.l).trim())){ toast('비어 있는 선택지·질문 이름이 있습니다'); return; } S.formCfg={...(S.formCfg||{}),[D.kind]:D.cfg}; S.ui.fcDraft=null; toast(`${D.kind==='out'?'학교밖 기관':'학교'} 입력 항목을 저장했습니다`); break; }
    case 'ordef': S.outRules={...OUT_RULES_DEF,orgs:outOrgs()}; S.ui.orEdit=false; toast('처음 값으로 되돌렸습니다'); break;
    case 'orsave': { const g=i=>document.getElementById(i), n=v=>Math.max(0,parseInt(v,10)||0); const mn=n(g('or-min').value), mx=n(g('or-max').value); if(mn&&mx&&mn>mx){ toast('최소 시간이 최대 시간보다 클 수 없습니다'); return; }
      const dw=dowRead('or-dow-'); if(!dw.length){ toast('운영 가능 요일을 하나 이상 골라 주세요'); return; }
      S.outRules={on:g('or-on').checked,dows:dw,minMin:mn,maxMin:mx,perWeek:Math.min(5,n(g('or-week').value)),maxSes:n(g('or-ses').value),items:g('or-items').value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,10),note:g('or-note').value.trim().slice(0,200),orgs:outOrgs()}; S.ui.orEdit=false; toast('학교밖 운영 조건을 저장했습니다'); break; }
    case 'ocxask': S.ui.ocxAsk=el.dataset.id; break;
    case 'ocxno': S.ui.ocxAsk=''; break;
    case 'ocxok': { const id=el.dataset.id, w=(document.getElementById('ocxwhy-'+id)||{}).value||'', ck=(document.getElementById('ocxchk-'+id)||{}).checked; if(!w.trim()){ toast('취소 사유를 적어 주세요'); return; } if(!ck){ toast('확인 문항을 체크해 주세요'); return; } const x=R(id); x.sc.outCancel={why:w.trim().slice(0,200),at:now()}; S.ui.ocxAsk=''; toast('이 수업은 운영 취소로 제출됩니다. 다른 수업까지 마치고 「확인 완료 제출」을 눌러 주세요'); break; }
    case 'ocxundo': { const x=R(el.dataset.id); delete x.sc.outCancel; break; }
    case 'ed-save': { const e=S.ui.edit; if(!e.cdate){ toast('협의 일자를 입력해 주세요'); return; } if(!e.cwho.trim()){ toast('통화한 사람(학교 측)을 입력해 주세요'); return; } if(!e.why.trim()){ toast('학교와 협의한 내용을 적어 주세요'); return; }
      const ch=[], set=(lab,a,b,apply)=>{ if(String(a??'')!==String(b??'')){ ch.push(`${lab} ${a===''||a==null?'-':a} → ${b===''||b==null?'-':b}`); apply(); } };
      const gOf=()=>({start:r.start,end:r.end,days:[...r.days],ts:r.ts,te:r.te,count:r.sc.count,room:r.sc.room||r.room}), g0=gOf();   /* 협의 전 값: 서버가 기관 화면의 이전 내용 저장을 막는 데 씀 */
      set('교실',r.sc.room||r.room,e.room,()=>r.sc.room=e.room);
      set('확정 인원',r.sc.count,e.count,()=>r.sc.count=e.count);
      set('다문화',r.sc.multi,e.multi,()=>r.sc.multi=e.multi); set('소외계층',r.sc.low,e.low,()=>r.sc.low=e.low); set('특수학생',spTxt(r.sc),spTxt(e),()=>{ r.sc.spYn=e.spYn; r.sc.sp=e.spYn==='yes'?e.sp:''; });
      set('시작일',ymd(r.start),ymd(e.start),()=>{r.start=e.start;r.edited.date=true;}); set('종료일',ymd(r.end),ymd(e.end),()=>{r.end=e.end;r.edited.date=true;});
      set('시간',`${hm(r.ts)}~${hm(r.te)}`,`${e.ts}~${e.te}`,()=>{ r.ts=toMin(e.ts); r.te=toMin(e.te); r.edited.time=true; });
      const nd=[...e.days].sort(); set('요일',daysTxt(r.days),daysTxt(nd),()=>{r.days=nd;r.edited.days=true;});
      if(ch.some(x=>/^(시작일|종료일|요일) /.test(x))){
        /* 11.452: 예전 기간 밖이던 휴강일은 새 기간에서 수업일을 지우지 않게 정리(예: 종료일 연장한 날이 예전 휴강 목록에 남아 있던 경우) */
        const off=(r.sc.off||[]), keep=off.filter(d=>d>=g0.start&&d<=g0.end), gone=off.filter(d=>!keep.includes(d)&&d>=r.start&&d<=r.end);
        if(gone.length){ r.sc.off=off.filter(d=>!gone.includes(d)); if(r.offLog) r.offLog=r.offLog.filter(x=>!gone.includes(x.d)); ch.push(`휴강일 정리 ${gone.map(d=>md(d)).join(', ')}`); }
        rowRedays(r); }
      [['exp','경력 강사'],['assist','보조강사'],['same','같은 강사']].forEach(([k,t])=>set(t+' 요청',r.sc.req[k]?'예':'아니오',e.req[k]?'예':'아니오',()=>r.sc.req[k]=e.req[k]));
      set('그 밖의 요청',r.sc.reqEtc,e.reqEtc,()=>r.sc.reqEtc=e.reqEtc);
      if(!ch.length){ toast('바뀐 내용이 없습니다'); return; }
      const cinfo=`${md(e.cdate)} ${e.cway} · 학교 ${e.cwho.trim()}${e.cours.trim()?` · ${myOrgS()} ${e.cours.trim()}`:''}`; S.ui.lastOurs=e.cours.trim();
      const g1=gOf(), g={}; Object.keys(g0).forEach(k=>{ if(JSON.stringify(g0[k]??'')!==JSON.stringify(g1[k]??'')) g[k]=[g0[k]??'',g1[k]??'']; });
      r.adminEdits=(r.adminEdits||[]).concat({at:now(),org:myOrgS(),by:actWho(r),changes:ch,g,why:e.why.trim(),cdate:e.cdate,cwho:e.cwho.trim(),cway:e.cway,cours:e.cours.trim(),seen:false});
      r.thread.push({who:actWho(r),text:`협의 후 수정: ${ch.join(', ')} (${cinfo} · ${e.why.trim()})`,at:now()});
      S.ui.edit=null; toast('수정했습니다. 학교 화면에 수정 내역이 표시됩니다'); break; }
    case 'reopen-ask': S.ui.reopenAsk=r.id; break;
    case 'reopen-no': S.ui.reopenAsk=''; break;
    case 'reopen-ok': { const v=document.getElementById('reopen-why').value.trim(); if(!v){ toast('수정 요청 내용을 적어 주세요'); return; }
      r.reopen={why:v,at:now(),prev:r.status}; r.status='change'; r.thread.push({who:actWho(r),text:`수정 요청: ${v}`,at:now()}); S.ui.reopenAsk=''; toast('학교에 수정 요청을 보냈습니다. 학교가 다시 제출하면 알 수 있습니다'); break; }
    case 'reopen-cancel': { if(!confirm('보낸 수정 요청을 철회할까요?')) return; r.status=r.reopen.prev||'confirmed'; r.thread.push({who:actWho(r),text:'수정 요청을 철회했습니다.',at:now()}); r.reopen=null; break; }
    case 'ne-start': S.ui.nEdit=r.id; break;
    case 'ne-done': { const ed=r?noteEd(r):null; S.ui.nEdit=''; if(ed) ed.added=ed.added.filter(a=>a.text.trim()); toast('강사 화면에 반영했습니다'); break; }
    case 'ne-hide': { const o=decodeURIComponent(el.dataset.o), ed=noteEd(r); if(!ed.hidden.includes(o)) ed.hidden.push(o); break; }
    case 'ne-show': { const o=decodeURIComponent(el.dataset.o), ed=noteEd(r); ed.hidden=ed.hidden.filter(x=>x!==o); break; }
    case 'ne-reset': { const o=decodeURIComponent(el.dataset.o); delete noteEd(r).replace[o]; break; }
    case 'na-add': { const v=document.getElementById('na-new-'+r.id).value.trim(); if(!v){ toast('추가할 내용을 적어 주세요'); return; } noteEd(r).added.push({cat:document.getElementById('na-cat-'+r.id).value,text:v}); break; }
    case 'na-del': noteEd(r).added.splice(+el.dataset.k,1); break;
    case 'edseen': r.adminEdits.forEach(a=>a.seen=true); r.thread.push({who:'학교',text:'호서대 수정 내용을 확인했습니다.',at:now()}); toast('확인했습니다'); break;
    case 'accept': r.status='fixed'; r.thread.push({who:'학교',text:'운영안을 수락했습니다 (운영 확정).',at:now()}); toast('수락했습니다. 운영이 확정되었습니다'); break;
    case 'askchg': S.ui.ask=S.ui.ask===r.id?'':r.id; break;
    case 'sendchg': { const v=document.getElementById('ask-'+r.id).value.trim(); if(!v){ toast('바꾸고 싶은 내용을 적어 주세요'); return; } r.status='change'; r.thread.push({who:'학교',text:v,at:now()}); S.ui.ask=''; toast('조정 요청을 보냈습니다'); break; }
    case 'dmsg': { const v=document.getElementById('d-msg').value.trim(); if(!v) return; r.thread.push({who:actWho(r),text:v,at:now()}); break; }
    case 'chprog': { const k=document.getElementById('d-newprog').value, why=document.getElementById('d-newreason').value.trim(); if(!k){ toast('바꿀 프로그램을 골라 주세요'); return; } changeProgram(r,k,why); S.ui.chOpen=false; toast(prog(k).conds.length?'프로그램을 바꿨습니다. 학교가 새 운영 조건을 체크하고 다시 제출해야 합니다':'프로그램을 바꿨습니다. 검토 단계로 들어갑니다'); break; }
    case 'cancelask': S.ui.cancelAsk=r.id; S.ui.dMore=''; break;
    case 'cancelno': S.ui.cancelAsk=''; break;
    case 'cancelrow': { if(!(document.getElementById('cancel-ok-'+r.id)||{}).checked){ toast('확인 문항에 체크해야 운영을 취소할 수 있습니다'); return; }
      const why=r.status==='blocked'?'운영 조건 미충족으로 이 학급 운영을 취소했습니다.':'이 학급 운영을 취소했습니다.';
      r.status='cancel'; r.inst=''; r.asst=''; r.thread.push({who:actWho(r),text:why,at:now()}); S.ui.cancelAsk=''; toast(`${clsName(r)} 학급 운영을 취소했습니다`); break; }
    case 'split': { const i=S.rows.indexOf(r), copy=JSON.parse(JSON.stringify(r)); copy.id='r'+Date.now().toString(36); copy.inst=''; copy.asst=''; copy.apps=[]; copy.thread=[]; copy.splitFrom=r.id; copy.autoLabel=false; copy.srcIdx=srcIdx(r)+0.5;
      copy.label='';
      if(copy.status!=='wait') copy.status = gate(copy)?'confirmed':copy.status; const last=Math.max(...S.rows.map((x,j)=>x.school===r.school&&x.origProg===r.origProg?j:-1)); S.rows.splice(Math.max(i,last)+1,0,copy); S.ui.drawer=copy.id; S.ui.delAsk=''; S.ui.undo=copy.id;
      toast(`${clsName(copy)} 학급을 따로 만들었습니다`); break; }
    case 'delsplit': S.ui.delAsk=r.id; S.ui.dMore=''; break;
    case 'delsplit-no': S.ui.delAsk=''; break;
    case 'delsplit-ok': { const orig=R(r.splitFrom); S.rows=S.rows.filter(x=>x!==r); S.rows.forEach(x=>{ if(x.splitFrom===r.id) x.splitFrom=r.splitFrom; });
      if(orig&&orig.autoLabel&&!S.rows.some(x=>x!==orig&&x.school===orig.school&&x.origProg===orig.origProg)){ orig.label=''; orig.autoLabel=false; }
      S.ui.delAsk=''; S.ui.undo=''; S.ui.drawer=orig?orig.id:''; toast(`${clsName(r)} 학급을 지웠습니다`); break; }
    case 'tf': { const f=tF(), k=el.dataset.k, v=k==='dows'?+el.dataset.v:el.dataset.v; f[k]=f[k].includes(v)?f[k].filter(x=>x!==v):[...f[k],v]; break; }
    case 'tfrm': { const f=tF(), k=el.dataset.k, v=el.dataset.v; if(k==='dows') f.dows=[]; else if(Array.isArray(f[k])) f[k]=f[k].filter(x=>x!==v); else if(typeof f[k]==='boolean') f[k]=false; else f[k]=''; break; }
    case 'tfreset': Object.assign(tF(),{q:'',fields:[],progs:[],regions:[],dows:[],bands:[],from:'',to:'',starOnly:false,mine:'',need:''}); break;
    case 'tfmine': tF().mine=el.dataset.v; break;
    case 'tfneed': tF().need=el.dataset.v; break;
    case 'tflag': { const f=tF(); f[el.dataset.k]=!f[el.dataset.k]; break; }
    case 'tfopen': { const f=tF(), shp=document.querySelector('.ta-sh');   /* 11.475 휴대폰 조건 창: 닫을 때 0.2초 내려간 뒤 그리고, 포커스는 「조건」 단추로 */
      if(f.open&&shp){ const done=()=>{ f.open=false; render(); const b=document.querySelector('.ta-more'); if(b) b.focus(); }; if(matchMedia('(prefers-reduced-motion:reduce)').matches) done(); else { shp.classList.add('out'); setTimeout(done,200); } return; }
      f.open=!f.open; if(f.open) S.ui.taShIn=true; if(f.open) setTimeout(()=>{ const x=document.querySelector('.ta-shx'); if(x) x.focus(); },0); break; }
    case 'tapgall': S.ui.taPgAll=!S.ui.taPgAll; break;
    case 'talmore': { const n0=S.ui.taN||TA_STEP; S.ui.taN=n0+TA_STEP; setTimeout(()=>{ const r=document.querySelectorAll('.ta-l > .ta-r')[n0]; const b=r&&r.querySelector('[data-act=tdetail]'); if(b) b.focus({preventScroll:true}); },0); break; }
    case 'tview': tF().view=el.dataset.v; break;
    case 'tstar': tStarToggle(el.dataset.id); break;
    case 'tstarclear': if(!confirm('관심 수업을 모두 비울까요?')) return; tStars().splice(0); try{ localStorage.setItem('anc_star_'+S.ui.teacher,'[]'); }catch(_){} S.ui.tCompare=false; break;
    case 'ttip': toast(`${el.dataset.who} · ${el.dataset.tip}`); return;
    case 'ieopen': S.ui.iEdit=S.ui.iEdit===el.dataset.t?'':el.dataset.t; S.ui.iDelAsk=''; break;
    case 'iecancel': S.ui.iEdit=''; S.ui.iDelAsk=''; break;
    case 'iesave': { const t=S.instructors.find(x=>x.id===el.dataset.t); if(!t) return; const g=id=>document.getElementById(id);
      const name=g('ie-name').value.trim(), phone=g('ie-phone').value.trim(), email=g('ie-email').value.trim(), yrs=g('ie-years').value.trim();
      if(!name){ toast('이름을 입력해 주세요'); return; } if(digits(phone).length<9){ toast('연락처를 확인해 주세요'); return; }
      if(email&&!emailOk(email)){ toast('이메일 주소를 확인해 주세요'); return; }
      if(yrs!==''&&!/^\d{1,2}$/.test(yrs)){ toast('교육 경력은 숫자로 입력해 주세요'); return; }
      const dup=S.instructors.find(x=>x!==t&&digits(x.phone)===digits(phone)&&nname(x.name)===nname(name)); if(dup){ toast('같은 이름·연락처의 강사가 이미 있습니다'); return; }
      const sk=!!(g('ie-ivskip')||{}).checked; if(sk!==!!t.ivSkip&&!confirm(sk?`${name} 강사를 면접 면제로 지정할까요?\n면접 점수가 없어도 강사 화면에 면접 신청이 뜨지 않습니다.`:`${name} 강사의 면접 면제를 풀까요?\n면접 점수가 없으면 강사 화면에 면접 대상으로 보입니다.`)) return;
      const fs=[...document.querySelectorAll('[data-ief]:checked')].map(x=>x.dataset.ief), keep=(t.progs||[]).filter(k=>prog(k)&&prog(k).org!==MY_ORG);
      t.name=name; t.phone=phone; t.email=email; Object.assign(t,rgRead('ie')); { const vv=((g('ie-vendor')||{}).value||'').trim(); if(vv) t.vendor=vv; else delete t.vendor; } t.kind=g('ie-kind').value; t.years=yrs===''?'':+yrs; { const cv=(g('ie-car')||{}).value||''; if(cv) t.car=cv; else delete t.car; } t.note=g('ie-note').value.trim(); t.senior=g('ie-senior').checked; if(sk) t.ivSkip=true; else delete t.ivSkip;
      t.fields=fs; t.progs=[...new Set([...keep,...fs.flatMap(f=>progsOfField(f).map(p=>p.key))])]; if(t.fieldsSelf) t.fieldsReviewed=true; delete t.example;
      S.ui.iEdit=''; toast(`${name} 강사 정보를 저장했습니다`); break; }
    case 'iedelask': S.ui.iDelAsk=el.dataset.t; break;
    case 'iedelno': S.ui.iDelAsk=''; break;
    case 'iedel': { const t=S.instructors.find(x=>x.id===el.dataset.t); if(!t) return; if(S.rows.some(r=>r.status!=='cancel'&&(r.inst===t.id||r.asst===t.id))){ toast('배정된 학급이 있어 삭제할 수 없습니다'); return; }
      S.rows.forEach(r=>{ if(r.apps.some(a=>a.tid===t.id)) r.apps=r.apps.filter(a=>a.tid!==t.id); }); S.instructors=S.instructors.filter(x=>x!==t); S.ui.iEdit=''; S.ui.iDelAsk=''; toast(`${t.name} 강사를 명단에서 삭제했습니다`); break; }
    case 'lfload': loginFailsLoad(); return;
    case 'lfclose': S.ui.lfails=null; break;
    case 'phfix': { let n=0; S.instructors.forEach(t=>{ const ps=phonesOf(t.phone); if(ps.length===1&&digits(t.phone)!==ps[0]){ t.phone=prettyPhone(ps[0]); n++; } }); toast(`연락처 ${n}건의 앞자리 0을 붙였습니다`); break; }
    case 'ifclr': S.ui.if={...(S.ui.if||{}),[el.dataset.k]:''}; break;
    case 'iflag': S.ui.if={...(S.ui.if||{}),flag:el.dataset.v}; break;
    case 'ifreset': S.ui.if={}; break;
    case 'idir': S.ui.idir=S.ui.idir==='desc'?'asc':'desc'; break;
    case 'niopen': S.ui.niOpen=!S.ui.niOpen; if(S.ui.niOpen) requestAnimationFrame(()=>{ const f=document.getElementById('ni-name'); if(f) f.focus(); }); break;   /* 인력 명단 「강사 직접 추가」 상자 (11.398) */
    case 'ifmore': S.ui.ifMore=!S.ui.ifMore; break;
    case 'ifflag': S.ui.if={...(S.ui.if||{}),flag:el.dataset.v}; S.ui.ifMore=true; break;
    case 'pctpl': case 'pcexport': { const rows=a==='pctpl'?[['(예시) AI 코딩 놀이','창의과학',MY_ORG,10,'3~6학년','블록 코딩으로 게임 만들기\n로봇 움직이기\n발표하기','학생 태블릿(학교 제공), 코딩 로봇','책상 있는 교실','O','책상 및 의자 제공\n학생 1인 1태블릿','프로젝터 사용 가능']]:pcRowsOut(S.programs);
      const ws=XLSX.utils.aoa_to_sheet([PC_H,...rows]); ws['!cols']=[24,12,14,10,10,40,28,18,6,32,24].map(w=>({wch:w})); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'프로그램 카드'); saveXlsx(wb,a==='pctpl'?`프로그램 카드 양식.xlsx`:`${season().name} ${bizName()} 프로그램 목록.xlsx`); return; }
    case 'pcapply': { const x=pcApply(); toast(`프로그램 ${x.add}개 추가 · ${x.up}개 바꿈${x.del?` · ${x.del}개 지움`:''}`); break; }
    case 'pcno': S.ui.pcPend=null; S.ui.pcDrop=false; break;
    case 'uaorg': S.ui.uaOrg=el.dataset.v; break;
    case 'uaadd': S.ui.uaAdd=el.dataset.v; render(); { const f=document.getElementById('acc-name'); if(f) f.focus(); } return;
    case 'uaaddx': S.ui.uaAdd=''; break;
    case 'ujmake': univJoinCall(el.dataset.o,!!el.dataset.regen).then(m=>{ S.univJoin=m||{}; toast(el.dataset.regen?'새 링크를 만들었습니다. 이전 링크는 열리지 않습니다':'접속 링크를 만들었습니다'); render(); }).catch(e=>toast(e&&e.message||String(e))); return;
    case 'ujall': { const U=ORGS.filter(o=>o!=='미지정'&&o!==MY_ORG); let ch=Promise.resolve(); U.forEach(o=>{ if(!univJoinUrl(o)) ch=ch.then(()=>univJoinCall(o,false)).then(m=>{ S.univJoin=m||{}; }); });
      ch.then(()=>{ const t=univJoinText(); const done=()=>toast('대학별 접속 링크를 복사했습니다'); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(done).catch(()=>{ prompt('복사해 주세요',t); }); render(); }).catch(e=>toast(e&&e.message||String(e))); return; }
    case 'kkoff': { const x=S.seasons[+el.dataset.i]; if(!x) return; const k=el.dataset.o?'noLinkOut':'noLink', W=el.dataset.o?'학교밖(기관)':'학교'; if(x[k]) delete x[k]; else x[k]=true; save(); toast(`${x.name} ${W} 카톡방을 ${x[k]?'미개설로 바꿨습니다':'다시 쓰기로 했습니다'}. 저장하는 중…`); break; }
    case 'settab': if(S.ui.setTab!==el.dataset.v) subNavPush({setTab:el.dataset.v}); S.ui.setTab=el.dataset.v; try{ localStorage.setItem('anchorSetTab',el.dataset.v); }catch(e){} window.scrollTo({top:0}); break;
    case 'iprof': S.ui.iProf=S.ui.iProf===el.dataset.t?'':el.dataset.t; S.ui.iEdit=''; break;
    case 'iproftab': S.ui.iProfTab=el.dataset.v; break;
    case 'tradd': case 'isadd': case 'evadd': case 'pladd': { const t=S.instructors.find(x=>x.id===el.dataset.t); if(!t) return; const g=id=>((document.getElementById(id)||{}).value||'').trim(), nid=p0=>p0+Date.now().toString(36);
      if(a==='tradd'){ const d=g('tr-date'), n=g('tr-name'), h=+g('tr-hours'); if(!d||!n||!(h>0)){ toast('이수일, 연수명, 차시를 입력해 주세요'); return; } (t.trainings=t.trainings||[]).push({id:nid('tr'),date:d,name:n,course:g('tr-course')||'공통',hours:h,src:'개별',at:now()}); toast('연수 이력을 추가했습니다'); }
      if(a==='isadd'){ const d=g('is-date'), desc=g('is-desc'); if(!d||!desc){ toast('일자와 내용을 입력해 주세요'); return; } (t.issues=t.issues||[]).push({id:nid('i'),date:d,kind:g('is-kind'),level:g('is-level'),school:g('is-school'),desc,action:g('is-action'),by:S.adminName||'운영기관',at:now()}); toast('민원 기록을 추가했습니다'); }
      if(a==='evadd'){ const sc=+g('ev-score'); (t.evals=t.evals||[]).push({id:nid('e'),season:season().name,biz:curBiz(),score:sc,comment:g('ev-comment'),by:S.adminName||'운영기관',at:now()}); toast('운영 평가를 추가했습니다'); }
      if(a==='pladd'){ const sn=g('pl-season'), sch=g('pl-school'); if(!sn||!sch){ toast('시기와 학교·기관을 입력해 주세요'); return; } (t.places=t.places||[]).push({k:nid('m'),season:sn,school:sch,prog:g('pl-prog'),role:g('pl-role'),manual:true,at:now()}); toast('이전 배치 실적을 추가했습니다'); }
      break; }
    case 'trdel': case 'isdel': case 'evdel': case 'isnopen': { const t=S.instructors.find(x=>x.id===el.dataset.t); if(!t) return; const v=el.dataset.v; if(a!=='isnopen'&&!confirm(`${t.name} 강사의 ${a==='trdel'?'연수 기록':a==='evdel'?'평가 기록':'확인 사항'}을 지울까요?`)) return;
      if(a==='trdel') t.trainings=(t.trainings||[]).filter(x=>x.id!==v);
      if(a==='evdel') t.evals=(t.evals||[]).filter(x=>x.id!==v);
      if(a==='isdel'){ const x=(t.issues||[]).find(z=>z.id===v); if(x){ if(x.auto) x.del=true; else t.issues=t.issues.filter(z=>z.id!==v); } }
      if(a==='isnopen'){ const x=(t.issues||[]).find(z=>z.id===v); if(x) x.noPen=!x.noPen; }
      break; }
    case 'trdcancel': S.ui.trDraft=null; toast('연수 요건 수정을 취소했습니다'); break;
    case 'trdsave': { const D=S.ui.trDraft||{}, Z=tsSet(), T={...Z.train,...D};
      if(T.from&&T.to&&T.from>T.to){ toast('인정 기간 시작일이 끝나는 날보다 늦습니다'); return; }
      if(!(+T.need>0)){ toast('필요 차시를 입력해 주세요'); return; }
      Z.train=T; S.tScore=Z; S.ui.trDraft=null; save(); toast(`연수 요건을 저장했습니다 · ${T.from?ymd(T.from):''} ~ ${T.to?ymd(T.to):''} · ${T.course||'전체'} 과정 ${T.need}차시`); break; }
    case 'tsmode': S.tScore={...tsSet(),train:{...tsSet().train,mode:el.dataset.v}}; break;
    case 'tsreset': S.tScore={...tsSet(),w:{...TS_DEF.w},pen:{...TS_DEF.pen},grade:{...TS_DEF.grade}}; toast('배점·감점·등급을 기본값으로 바꿨습니다'); break;
    case 'trtpl': { const ws=XLSX.utils.aoa_to_sheet([['이름','연락처','연수명','이수일','차시','과정'],['홍길동','010-0000-0000','2026 앵커늘봄 강사 공통과정 1차','2026-07-15',5,'공통']]); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'연수 이수'); saveXlsx(wb,'강사 연수 이수 명단 양식.xlsx'); return; }
    case 'trapply': { const P=S.ui.trPend; if(!P) return; let n=0, u=0; P.list.forEach(x=>{ if(!x.tid) return; const t=S.instructors.find(z=>z.id===x.tid); if(!t) return; const course=trCourseOf(P,x), L=t.trainings=t.trainings||[], z=L.find(z=>z.name===x.tname&&z.date===x.date);
        if(z){ if((+z.hours||0)!==x.hours||(z.course||'')!==course){ z.hours=x.hours; z.course=course; z.src='엑셀 '+P.file; z.at=now(); u++; } return; }
        L.push({id:'tr'+Date.now().toString(36)+n,date:x.date,name:x.tname,course,type:x.type||'',hours:x.hours,src:'엑셀 '+P.file,at:now()}); n++; }); P.list.forEach(x=>{ if(!x.tid||!x.sum) return; const t=S.instructors.find(z=>z.id===x.tid); t.trainSum={...x.sum,file:P.file,at:now()}; }); S.ui.trPend=null; toast(`연수 이력 ${n}건을 새로 넣고 ${u}건을 고쳤습니다`); break; }
    case 'trno': S.ui.trPend=null; break;
    case 'cmpclear': S.ui.cmpSel={}; break;
    case 'cmpapps': { S.ui.cmpSel={}; r.apps.forEach(a=>S.ui.cmpSel[a.tid]=true); if(r.inst) S.ui.cmpSel[r.inst]=true; break; }
    case 'isortk': { const k=el.dataset.v; if((S.ui.isort||'name')===k) S.ui.idir=S.ui.idir==='desc'?'asc':'desc'; else { S.ui.isort=k; S.ui.idir='asc'; } break; }
    case 'tinfo-save': { const x=tInfoRead(); if(x.err){ render(); const f=document.querySelector('.tgf [aria-invalid="true"]'); if(f) f.focus(); return; }
      S.ui.tInfoBusy=true; render();
      setTimeout(()=>{ if(x.nd.manual){ x.t.manualAt=now(); x.t.manualRev=(S.ops||{}).manualRev||''; } if(x.nd.kind) x.t.kind=x.info.kind; if(x.nd.years) x.t.years=x.info.years; if(x.nd.car) x.t.car=x.info.car;
        if(x.nd.email) x.t.email=x.info.email; if(x.nd.fields){ x.t.fields=x.info.fields.slice(); x.t.progs=[...new Set(x.info.fields.flatMap(f=>progsOfField(f).map(p=>p.key)))]; x.t.fieldsSelf=true; x.t.fieldsReviewed=false; }
        x.t.infoAt=now(); S.ui.tInfo=null; S.ui.tInfoBusy=false; render(); toast('강사 명단에 저장했습니다'); },350);
      return; }
    case 'tinfo-reset': { const x=S.instructors.find(t=>t.id==='t-info'); if(x){ x.email=''; x.progs=[]; delete x.fieldsSelf; delete x.fieldsReviewed; S.rows.forEach(r=>{ r.apps=r.apps.filter(a=>a.tid!=='t-info'); }); } toast('예시 강사 정보를 비웠습니다'); break; }
    case 'tichk': { const t=S.instructors.find(x=>x.id===el.dataset.t); if(t){ delete t.infoChg; if(t.fieldsSelf) t.fieldsReviewed=true; toast(t.name+' 강사가 바꾼 정보를 확인했습니다'); } break; }   /* 강사 포털에서 바꾼 유형 · 경력 · 분야 확인 (11.546) */
    case 'tfreview': { const t=S.instructors.find(x=>x.id===el.dataset.t); if(t){ t.fieldsReviewed=true; toast(t.name+' 강사 분야를 확인했습니다'); } break; }
    case 'taask': S.ui.taAsk=el.dataset.id||''; break;
    case 'aapply': { const tid=S.ui.teacher; if(!canAsstNow()){ toast('지금은 보조강사 신청 기간이 아닙니다'); render(); return; } if(!r||!asOk(r)||!r.aOpen){ toast('지금은 신청할 수 없는 수업입니다'); render(); return; } const c=document.getElementById('asc-'+r.id); if(!c||!c.checked){ toast('수업일 참여 확인에 체크해 주세요'); return; } const cx=document.getElementById('asx-'+r.id); if(cx&&!cx.checked){ toast('배치 취소 안내 확인에 체크해 주세요'); return; } if(fi(r)===tid){ toast('이 수업의 주강사입니다'); return; } const cl=teacherClash(tid,r,true); if(cl.length){ toast(`${shortSch(cl[0].x.school)} ${clsName(cl[0].x)} 수업과 시간이 겹쳐 신청할 수 없습니다`); return; } if(tTravelAsk(el,r.id,true)) return; if(!tDocAt()){ tDocAsk(el); return; } r.aApps=r.aApps||[]; if(!r.aApps.some(a=>a.tid===tid)) r.aApps.push({tid,at:now(),dc:tDocAt(),note:((document.getElementById('asn-'+r.id)||{}).value||'').trim().slice(0,200)}); S.ui.taAsk=''; toast('보조강사로 신청했습니다'); break; }
    case 'aunapply': { const tid=S.ui.teacher; if(!r) return; if(!confirm(`${clsName(r)} 보조강사 신청을 취소할까요?`)) return; if(!canAsstNow()){ toast('보조강사 신청 기간이 아니라 신청을 취소할 수 없습니다'); render(); return; } if(fa(r)===tid){ toast('이미 배정된 수업입니다. 해당 수업의 운영 대학 담당자에게 문의해 주세요'); return; } r.aApps=(r.aApps||[]).filter(a=>a.tid!==tid); if(r.asst===tid){ r.asst=''; delete r.asstPend; } toast('보조강사 신청을 취소했습니다'); break; }
    case 'accadd': { const g=id=>(document.getElementById(id)||{}).value||'', d={biz:g('acc-biz'),org:g('acc-biz')==='anchor'?g('acc-org'):'',name:g('acc-name').trim(),pw:g('acc-pw'),pos:g('acc-pos').trim(),phone:g('acc-phone').trim(),chat:g('acc-chat').trim(),asOps:!!(document.getElementById('acc-ops')||{}).checked}; if(!d.name){ toast('관리자 이름을 적어 주세요'); return; } if(!d.pw) d.init=true; else if(d.pw.length<8){ toast('비밀번호는 8자 이상으로 정해 주세요 (비워 두면 최초 비밀번호 '+ADM_INIT_PW+')'); return; } if(d.chat&&!/^https?:[/][/]/.test(d.chat)){ toast('오픈채팅 링크는 https 주소로 넣어 주세요'); return; } adminAcc('add',d).then(()=>{ accOpsLocal(d); toast(`${bizOf(d.biz).name} 관리자 「${d.name}」 계정을 만들었습니다${d.init?` · 최초 비밀번호 ${ADM_INIT_PW}`:''}${d.asOps?' · 운영 담당자 연락처에도 넣었습니다':''}`); }).catch(()=>{}); return; }
    case 'accinfo': S.ui.accInfo=el.dataset.id||''; break;
    case 'accinfook': { const a=(S.admins||[]).find(x=>x.id===el.dataset.id)||{}, d={id:el.dataset.id,biz:a.biz,name:a.name,pos:((document.getElementById('acc-epos')||{}).value||'').trim(),phone:((document.getElementById('acc-ephone')||{}).value||'').trim(),chat:((document.getElementById('acc-echat')||{}).value||'').trim(),asOps:!!(document.getElementById('acc-eops')||{}).checked}; if(d.chat&&!/^https?:[/][/]/.test(d.chat)){ toast('오픈채팅 링크는 https 주소로 넣어 주세요'); return; } S.ui.accInfo=''; adminAcc('info',d).then(()=>{ accOpsLocal(d); toast(`연락처를 저장했습니다${d.asOps?' · 운영 담당자 연락처에도 넣었습니다':''}`); }).catch(()=>{}); return; }
    case 'accpw': S.ui.accPw=el.dataset.id||''; break;
    case 'accpwinit': { if(!confirm('이 계정 비밀번호를 최초 비밀번호로 초기화할까요?\n다음 로그인 때 새 비밀번호를 정하게 됩니다.')) return; S.ui.accPw=''; adminAcc('pw',{id:el.dataset.id,init:true}).then(()=>toast(`최초 비밀번호(${ADM_INIT_PW})로 초기화했습니다 · 다음 로그인 때 새 비밀번호로 바꾸게 됩니다`)).catch(()=>{}); return; }
    case 'accpwok': { const pw=(document.getElementById('acc-pw2')||{}).value||''; if(pw.length<8){ toast('비밀번호는 8자 이상으로 정해 주세요'); return; } S.ui.accPw=''; adminAcc('pw',{id:el.dataset.id,pw}).then(()=>toast('비밀번호를 바꿨습니다')).catch(()=>{}); return; }
    case 'accdel': S.ui.accDel=el.dataset.id; break;
    case 'accface': S.ui.accFace=el.dataset.id||''; break;
    case 'accfaceok': { const on=el.dataset.on==='1'; el.disabled=true; el.textContent='저장 중…'; adminAcc('face',{id:el.dataset.id,on}).then(()=>{ S.ui.accFace=''; render(); toast(on?'앵커늘봄 대표 담당자로 지정했습니다 · 강사 · 기관 화면 호서대학교 문의처에 보입니다':'대표 담당자에서 뺐습니다'); }).catch(()=>{ S.ui.accFace=''; render(); }); return; }
    case 'accdelok': S.ui.accDel=''; adminAcc('del',{id:el.dataset.id}).then(()=>toast('계정을 지웠습니다')).catch(()=>{}); return;
    case 'tbiz': S.ui.tBiz=el.dataset.v; S.ui.tDetail=''; break;
    case 'tdocopen': S.ui.tdocOpen=true; break;
    case 'tdocclose': S.ui.tdocOpen=false; break;
    case 'tdetail': if(S.ui.tDetail!==el.dataset.id){ S.ui.tcxOpen=''; S.ui.unapAsk=''; } S.ui.tDetail=el.dataset.id; S.ui.tCompare=false; break;
    case 'tcompare': S.ui.tCompare=true; S.ui.tDetail=''; break;
    case 'tgo': S.ui.tDetail=''; S.ui.tCompare=false; goView(el.dataset.sub==='info'?'tinfo':el.dataset.v); window.scrollTo({top:0}); break;
    case 'thall': S.ui.thAll=!S.ui.thAll; break;
    case 'tmcls': S.ui.tmCls=el.dataset.v||''; break;
    case 'tmpast': S.ui.tmPast=!S.ui.tmPast; break;
    case 'tmtodoall': S.ui.tmTodoAll=!S.ui.tmTodoAll; break;
    case 'tmchipall': S.ui.tmChipAll=!S.ui.tmChipAll; break;
    case 'ivpreed': S.ui.ivPreEd=!S.ui.ivPreEd; break;
    case 'tntgo': S.ui.tnFocus=el.dataset.v||''; goView('tnotice'); break;   /* 홈 공지 제목 → 공지사항에서 그 공지 펼침 */
    case 'trefresh': toast('최신 내용입니다'); break;
    case 'apply': { if(!canApplyNow(r)){ toast('지금은 강사 신청 기간이 아닙니다'); render(); return; } if(![...document.querySelectorAll('.aachk')].every(x=>x.checked)){ toast('신청 확인 문항에 모두 체크해 주세요'); return; } const bI=new Set(bunRows(r).map(x=>x.id)), cl=bunRows(r).flatMap(x=>teacherClash(S.ui.teacher,x).filter(o=>!bI.has(o.x.id))); if(cl.length){ toast(`${shortSch(cl[0].x.school)} ${clsName(cl[0].x)} 수업과 ${md(cl[0].days[0])} 등 ${cl[0].days.length}일 시간이 겹쳐 신청할 수 없습니다`); render(); return; }
      if(r.apps.some(a=>a.tid===S.ui.teacher)) return; if(tTravelAsk(el,r.id,false)) return; if(!tDocAt()){ tDocAsk(el); return; } const note=(document.getElementById('an-'+r.id)||{}).value||''; const bg=bunRows(r); bg.forEach(x=>{ if(!x.apps.some(a=>a.tid===S.ui.teacher)) x.apps.push({tid:S.ui.teacher,at:now(),dc:tDocAt(),note:note.trim(),allDays:true,round:(S.applyWin||{}).round||'',bundle:bg.length>1?r.bundle.id:''}); }); toast(bg.length>1?`묶음 ${bg.length}개 수업을 함께 신청했습니다`:'수업을 신청했습니다'); break; }
    case 'awedit': S.ui.awEdit=true; S.ui.awDraft=null; if(el.dataset.v) S.ui.awKind=el.dataset.v; break;
    case 'awcancel': S.ui.awEdit=false; S.ui.awDraft=null; break;
    case 'awnext-old': { const w=awObj(), m=/^(\d+)차$/.exec(w.round||''); S.ui.awEdit=true; S.ui.awDraft={round:m?`${+m[1]+1}차`:'2차',from:'',to:'',onlyOpen:true}; break; }
    case 'awsave': { const g=id=>document.getElementById(id), kind=S.adminOrg?'main':(S.ui.awKind||'main'), round=g('aw-round').value.trim(), from=g('aw-from').value, to=g('aw-to').value;
      if(from&&to&&from>=to){ toast('마감 시각이 시작 시각보다 늦어야 합니다'); return; }
      if(kind==='asst'){ if(!from&&!to){ toast('시작이나 마감 중 하나는 정해 주세요'); return; } S.asstWin={round,from,to}; S.ui.awEdit=false; S.ui.awDraft=null; const st=asstState().st; toast(st==='open'?'보조강사 신청 기간을 저장했습니다. 지금 신청을 받고 있습니다':st==='before'?`저장했습니다. ${awTxt(from)}부터 보조강사 신청을 받습니다`:'저장했습니다. 마감 시각이 지나 신청이 막혀 있습니다'); break; }
      const only=!!(g('aw-only')||{}).checked, w=awObj(), hist=(w.hist||[]).slice();
      if((w.from||w.to)&&(w.round||'')!==round) hist.unshift({round:w.round||'',from:w.from||'',to:w.to||'',at:now()});
      awPut({round,from,to,onlyOpen:only,hist}); S.ui.awEdit=false; S.ui.awDraft=null;
      const st=applyState().st; toast(st==='open'?`주강사 ${round} 신청 기간을 저장했습니다. 지금 신청을 받고 있습니다`:st==='before'?`주강사 ${round} 신청 기간을 저장했습니다. ${awTxt(from)}부터 신청을 받습니다`:st==='closed'?'저장했습니다. 마감 시각이 지나 신청이 막혀 있습니다':'저장했습니다'); break; }
    case 'awclose': { if(!confirm(`${!S.adminOrg&&S.ui.awKind==='asst'?'보조강사':'주강사'} 신청을 지금 마감할까요?\n마감하면 강사 화면에서 신청 · 신청 취소가 바로 막힙니다.`)) return; if(!S.adminOrg&&S.ui.awKind==='asst'){ const w=S.asstWin||{}, n=kstNow(); S.asstWin={round:w.round||'',from:w.from&&w.from<n?w.from:n,to:n}; S.ui.awEdit=false; toast('보조강사 신청을 지금 마감했습니다'); break; }
      const w=awObj(), nw={...w,to:kstNow()}; if(nw.from&&nw.from>nw.to) nw.from=nw.to; awPut(nw); S.ui.awEdit=false; toast(`주강사 ${w.round||''} 신청을 지금 마감했습니다`); break; }
    case 'awclear': { if(!confirm(!S.adminOrg&&S.ui.awKind==='asst'?'보조강사 신청 기간을 없앨까요?\n없애면 보조강사 신청을 받지 않습니다.':'주강사 신청 기간을 없앨까요?\n없애면 기간 없이 항상 신청할 수 있습니다.')) return; if(!S.adminOrg&&S.ui.awKind==='asst'){ S.asstWin={}; S.ui.awEdit=false; S.ui.awDraft=null; toast('보조강사 신청 기간을 없앴습니다. 보조강사 신청을 받지 않습니다'); break; }
      const w=awObj(), hist=(w.hist||[]).slice(); if(w.from||w.to) hist.unshift({round:w.round||'',from:w.from||'',to:w.to||'',at:now()}); awPut({hist}); S.ui.awEdit=false; S.ui.awDraft=null; toast('주강사 신청 기간을 없앴습니다. 강사가 언제든 신청할 수 있습니다'); break; }
    case 'tcxopen': S.ui.tcxOpen=r.id; if(el.dataset.open) S.ui.tDetail=r.id; break;
    case 'tcxclose': S.ui.tcxOpen=''; break;
    case 'unapask': S.ui.unapAsk=r.id; if(el.dataset.open) S.ui.tDetail=r.id; break;
    case 'unapno': S.ui.unapAsk=''; break;
    case 'unapply': if(!canApplyNow(r)&&!(r&&(fi(r)||r.status!=='recruit'))){ toast('신청 기간이 끝나 신청을 취소할 수 없습니다'); S.ui.unapAsk=''; break; } S.ui.unapAsk=''; bunRows(r).forEach(g=>{ if(fi(g)!==S.ui.teacher) g.apps=g.apps.filter(x=>x.tid!==S.ui.teacher); }); toast('신청을 취소했습니다'); break;
    case 'tack1': S.ui.tAckAsk={id:el.dataset.id,v:el.dataset.v==='no'?'no':'ok'}; break;
    case 'tackx': S.ui.tAckAsk=null; break;
    case 'tackdet': S.ui.tAckDet=!S.ui.tAckDet; break;
    case 'tacksend': { const a=S.ui.tAckAsk, tid=S.ui.tAuth||S.ui.teacher; if(!a) return; const note=((document.getElementById('tack-note')||{}).value||'').trim(); if(a.v==='no'&&!note){ toast('어떤 일정이 어려운지 적어 주세요'); return; }
      const x=S.rows.find(y=>y.id===a.id); if(!x||ackOf(x,tid).v) { S.ui.tAckAsk=null; break; } const iso=new Date().toISOString(); x.ack={...(x.ack||{}),[tid]:{...ackOf(x,tid),v:a.v,ts:iso,at:ackLab(iso),note:a.v==='no'?note:''}};
      S.ui.tAckAsk=null; toast(a.v==='ok'?'배치 확정 처리가 완료되었습니다.':'운영 대학에 알렸습니다. 곧 연락드리겠습니다.'); break; }
    case 'tcancel': { const why=((document.getElementById('tcx-why-'+r.id)||{}).value||'').trim(), ok=(document.getElementById('tcx-ok-'+r.id)||{}).checked; if(!why){ toast('취소 사유를 적어 주세요'); return; } if(!ok){ toast('확인 문항에 체크해 주세요'); return; }
      bunRows(r).filter(x=>x===r||(fi(x)===S.ui.teacher&&x.status==='final')).forEach(x=>instCancel(x,S.ui.teacher,why,'강사')); S.ui.tDetail=''; toast('배정을 취소했습니다. 운영기관에 알림이 남았습니다'); break; }
    case 'cxundo': { const L=r.instCancels||[], x=L[L.length-1]; if(!x||x.by!=='운영기관'||r.inst) return;
      const cl=teacherClash(x.tid,r), msg=`${x.name} 강사의 배치 취소를 되돌릴까요?\n취소 전 상태(${x.wasFinal?'배치 확정':'가배치'})로 돌아가고 취소 기록은 지워집니다.`+(cl.length?`\n\n주의: 그 사이 이 강사가 겹치는 수업 ${cl.length}개에 신청·배치되어 있습니다.`:'');
      if(!confirm(msg)) return; r.inst=x.tid; r.status=x.prev||(x.wasFinal?'final':'recruit'); r.instCancels=L.slice(0,-1); r.thread.push({who:actWho(r),text:'배치 취소를 되돌렸습니다.',at:now()}); toast(`${x.name} 강사 배치를 되돌렸습니다`); break; }
    case 'admcxl': { const why=((document.getElementById('acx-why-'+r.id)||{}).value||'').trim(); if(!why){ toast('배치 취소 사유를 적어 주세요'); return; } instCancel(r,r.inst,why,'운영기관'); r.status='recruit'; r.openedAt=now(); S.ui.acx=''; toast('배치를 취소하고 강사 모집을 다시 열었습니다'); break; }
    case 'acxopen': S.ui.acx=S.ui.acx===r.id?'':r.id; break;
    case 'cxlseen': (r.instCancels||[]).forEach(x=>x.seen=true); toast('처리 완료로 표시했습니다'); break;
    case 'msel2': S.ui.sel=r.id; S.ui.mDrawer=r.id; S.ui.drawer=''; goView('match'); break;
    case 'reopenrec': if(r.status==='fixed'&&!r.inst){ r.status='recruit'; r.openedAt=now(); toast('강사 화면에 다시 공개했습니다'); } break;
    case 'pcedit': S.ui.pcEdit=S.ui.pcEdit===el.dataset.k?'':el.dataset.k; break;
    case 'pcsave': { const q=prog(S.ui.pcEdit); if(!q) return; const g=id=>document.getElementById(id);
      q.card={acts:g('pc-acts').value.split(/\n/).map(x=>x.trim()).filter(Boolean),kit:g('pc-kit').value.trim(),place:g('pc-place').value.trim(),isNew:g('pc-new').checked,at:now()};
      toast(`${q.name} 소개를 저장했습니다. 강사 화면에 바로 반영됩니다`); break; }
    case 'pcreset': { const q=prog(S.ui.pcEdit); if(!q) return; const nw=!!(q.card&&q.card.isNew); q.card=nw?{isNew:true}:undefined; if(!nw) delete q.card; toast('프로그램 카드 기본값으로 되돌렸습니다'); break; }
    case 'condedit': S.ui.condEdit=S.ui.condEdit===el.dataset.k?'':el.dataset.k; break;
    case 'condadd': { const v=document.getElementById('ce-new').value.trim(); if(!v){ toast('조건 문구를 적어 주세요'); return; } const p=curProg(); p.conds.push(newCond(v,document.getElementById('ce-newkind').value)); afterCondChange(p); break; }
    case 'conddel': { const p=curProg(), dc=(p.conds||[]).find(c=>c.id===el.dataset.c); if(!confirm(`운영 조건 「${(dc&&dc.text)||'이 조건'}」을(를) 지울까요?\n이 프로그램 학급의 검토 항목에서도 빠집니다.`)) return; p.conds=p.conds.filter(c=>c.id!==el.dataset.c); afterCondChange(p); break; }
    case 'addhol': { const v=document.getElementById('newhol').value; if(v&&!S.holidays.includes(v)) S.holidays.push(v); break; }
    case 'delhol': if(!confirm(`${el.dataset.d} 공휴일 · 미운영일을 지울까요?`)) return; S.holidays=S.holidays.filter(d=>d!==el.dataset.d); break;
    case 'tfill': S.ui.tlName=el.dataset.n; S.ui.tlPhone=el.dataset.p; S.ui.tlPin=el.dataset.pin||''; break;
    case 'tpinback': S.ui.tPinSetup=null; break;
    case 'tpinset': { const ps=S.ui.tPinSetup, v=((document.getElementById('tl-pin2')||{}).value||'').trim(); if(!ps) break;
      if(v!==ps.pin){ toast('두 번 입력한 비밀번호가 다릅니다'); return; }
      const t=S.instructors.find(x=>x.id===ps.id); if(!t) break; t.pin=ps.pin; delete t.hasPin; S.ui.tPinSetup=null; S.ui.tlPin=''; S.ui.tAuth=t.id; S.ui.teacher=t.id; toast('비밀번호를 정했습니다. 다음부터 이 번호로 로그인하세요'); break; }
    case 'tpinask': S.ui.pinAsk=el.dataset.t||''; break;
    case 'tpinreset': { S.ui.pinAsk=''; const t=S.instructors.find(x=>x.id===el.dataset.t); if(t){ delete t.pin; t.hasPin=false; toast(t.name+' 강사 비밀번호를 초기화했습니다. 다음 로그인 때 새로 정합니다'); } break; }
    case 'tsignup': { const v=id=>((document.getElementById(id)||{}).value||'').trim(); S.ui.tSignup={name:v('tl-name'),phone:v('tl-phone'),jobFields:[]}; break; }
    case 'tsignup-back': S.ui.tSignup=null; break;
    case 'tdeniedback': S.ui.tDenied=null; break;
    case 'tsignup-ok': { const x=asstSignupRead(); if(x.err){ toast(x.err); render(); return; } const i=x.info;
      if(S.instructors.some(t=>digits(t.phone)===digits(i.phone))){ toast('이미 등록된 휴대폰번호입니다. 로그인해 주세요'); return; }
      const n={id:'t'+Date.now().toString(36),name:i.name,phone:i.phone.replace(/\D/g,'').replace(/^(\d{3})(\d{4})(\d{4})$/,'$1-$2-$3'),email:i.email,region:i.region,years:i.years,car:i.car,job:i.job,jobSchool:i.jobSchool,jobMajor:i.jobMajor,jobFields:i.jobFields,jobEtc:i.jobEtc,progs:[],asstOnly:true,src:'보조강사 가입',joinedAt:now(),pin:i.pin,kind:({'대학생':'학부생 강사','대학원생':'대학원생 강사','전문강사':'전문강사'})[i.job]||''};
      S.instructors.push(n); S.ui.tSignup=null; S.ui.tAuth=n.id; S.ui.teacher=n.id; toast(`${n.name} 님, 보조강사로 가입되었습니다`); break; }
    case 'pinreqfold': S.ui.pinReqOpen=S.ui.pinReqOpen===false; break;
    case 'pinreqok': case 'pinreqno': { const id=el.dataset.t, t=S.instructors.find(x=>x.id===id); S.pinReqs=(S.pinReqs||[]).filter(q=>q.id!==id); if(a==='pinreqok'&&t){ delete t.pin; t.hasPin=false; } toast(a==='pinreqok'?`${t?t.name:''} 강사 비밀번호를 초기화했습니다`:'초기화 요청을 반려했습니다'); break; }
    case 'tpinreq': tPinAskOpen(); return;
    case 'tpinreqx': S.ui.tPinAsk=null; setTimeout(()=>{ const b=document.querySelector('[data-act=tpinreq]'); if(b) b.focus(); },0); break;
    case 'tpinreqgo': { const k=S.ui.tPinAsk; if(!k||k.busy) return; k.busy=true; render(); setTimeout(()=>{ S.ui.tPinAsk=null; S.ui.tPinReqOk={already:false}; render(); toast('비밀번호 초기화 요청을 접수했습니다'); },600); return; }
    case 'tlogin': { const g=tLoginRead(); if(g.err){ toast(g.err); return; }
      const hit=S.instructors.find(t=>digits(t.phone)===digits(g.phone));
      if(hit&&nname(hit.name)!==nname(g.name)){ toast('연락처는 명단에 있지만 이름이 다릅니다. 다시 확인해 주세요'); return; }
      if(!hit){ if(tRoleA()){ S.ui.tSignup={name:g.name,phone:g.phone,jobFields:[]}; toast('명단에 없어 보조강사 가입 화면으로 넘어갑니다'); break; } tRegTry(g.name,g.phone,g.pin).then(ok=>{ if(ok) return; S.ui.tDenied={name:g.name,phone:g.phone}; render(); }); return; }
      if(hit.asstOnly&&!tRoleA()){ S.ui.tDenied={name:g.name,phone:g.phone,asstOnly:true}; break; }
      if(!hit.pin){ S.ui.tPinSetup={name:g.name,phone:g.phone,pin:g.pin,tname:hit.name,id:hit.id}; break; }
      if(hit.pin!==g.pin){ toast('비밀번호가 맞지 않습니다'); return; }
      S.ui.tAuth=hit.id; S.ui.teacher=hit.id; S.ui.tlPin=''; toast(`${hit.name} 강사님, 확인되었습니다`); break; }
    case 'tden-back': S.ui.tDenied=null; break;
    case 'copyrec': { try{ await navigator.clipboard.writeText(S.recruitLink); toast('링크를 복사했습니다'); }catch(_){ toast('링크를 길게 눌러 복사해 주세요'); } return; }
    case 'tlogout': S.ui.tAuth=''; S.ui.tlName=''; S.ui.tlPhone=''; S.ui.tlPin=''; S.ui.tPinSetup=null; break;
    case 'treg-cancel': S.ui.tReg=null; break;
    case 'treg-submit': { const g=S.ui.tReg, miss=[];
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g.email.trim())) miss.push('이메일'); if(!g.region) miss.push('활동 지역'); if(!g.progs.length) miss.push('맡을 수 있는 프로그램');
      if(!g.career) miss.push('강의 경력'); if(!g.nb) miss.push('늘봄·방과후 경험'); if(g.history.trim().length<5) miss.push('주요 경력·이력');
      if(miss.length){ toast(miss.join(', ')+'을(를) 입력해 주세요'); return; }
      if(!g.a1||!g.a2){ toast('개인정보 동의 두 항목에 모두 동의해야 등록할 수 있습니다'); return; }
      const t={id:'t'+Date.now().toString(36),name:g.name,phone:g.phone,email:g.email.trim(),region:g.region,progs:g.progs,senior:['3~5년','5년 이상'].includes(g.career),isNew:true,reviewed:false,
        profile:{career:g.career,nb:g.nb,history:g.history.trim(),cert:g.cert.trim(),at:now(),consent:{collect:true,school:true}}};
      S.instructors.push(t); S.ui.tAuth=t.id; S.ui.teacher=t.id; S.ui.tReg=null; toast('등록했습니다. 이제 수업을 신청할 수 있습니다'); break; }
    case 'treview': { const t=instOf(el.dataset.t); if(t){ t.reviewed=true; toast(`${t.name} 강사 이력 검토를 마쳤습니다`); } break; }
    case 'idbtpl': { const FM=[...myFieldMap()], ex=FM.slice(0,2).map(x=>x[0]).join(', ');
      const ws=XLSX.utils.aoa_to_sheet([['구분','이름','연락처','이메일','지역','분야','비고(특이사항)'],['주강사','홍길동','010-0000-0000','hong@example.com','천안',ex,'예: 화·목 오전만 가능'],['보조강사','김보조','010-1111-1111','','아산','','예: 행사 인력 가능']]);
      ws['!cols']=[{wch:10},{wch:10},{wch:16},{wch:26},{wch:12},{wch:30},{wch:40}];
      const ws2=XLSX.utils.aoa_to_sheet([['분야','배치 가능 프로그램'],...FM.map(([f,ps])=>[f,ps.map(p=>p.name).join(', ')]),[],['※ 분야는 왼쪽 이름과 똑같이 적고, 여러 개면 쉼표로 구분합니다.'],['※ 지역은 천안, 아산, 천안·아산 중 하나로 적습니다.'],['※ 비고(특이사항)는 운영기관 화면에만 보이고 강사·학교에는 보이지 않습니다.'],['※ 구분은 주강사 또는 보조강사로 적습니다. 비워 두면 올릴 때 고른 구분으로 들어갑니다. 보조강사는 분야를 비워 둬도 됩니다.'],['※ 예시 두 줄(홍길동 · 김보조)은 지우고 쓰세요.']]);
      ws2['!cols']=[{wch:16},{wch:40}];
      const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'강사 명단'); XLSX.utils.book_append_sheet(wb,ws2,'분야 안내'); await saveXlsx(wb,'앵커늘봄 강사 DB 양식.xlsx',document.getElementById('idbmsg')); return; }
    case 'idb-no': S.ui.idbPending=null; break;
    case 'idb-replace': case 'idb-merge': { const P=S.ui.idbPending; if(a==='idb-replace'){ const gone=new Set(S.instructors.filter(t=>t.example).map(t=>t.id));
        S.rows.forEach(r=>{ if(gone.has(r.inst)){ r.inst=''; if(r.status==='final') r.status='fixed'; } if(gone.has(r.asst)) r.asst=''; r.apps=r.apps.filter(x=>!gone.has(x.tid)); });
        S.instructors=S.instructors.filter(t=>!gone.has(t.id)); if(gone.has(S.ui.tAuth)) S.ui.tAuth=''; }
      /* 구분: 엑셀 「구분」 열(주강사 · 보조강사), 없으면 고른 기본값. 이미 주강사인 사람은 보조강사로 내리지 않고, 보조강사가 주강사 명단에 있으면 주강사로 올림 */
      let add=0, upd=0, keep=0; const def=S.ui.idbDef==='asst'?'asst':'main';
      P.list.forEach(x0=>{ const role=x0.role||def, x={...x0}; delete x.role; const ex=S.instructors.find(t=>digits(t.phone)===digits(x.phone));
        if(ex){ Object.assign(ex,{name:x.name,email:x.email||ex.email,region:x.region||ex.region,progs:x.progs.length?x.progs:ex.progs,fields:(x.fields||[]).length?x.fields:(ex.fields||[]),senior:x.senior||ex.senior,note:x.note||ex.note||''}); if(role==='main'&&ex.asstOnly) delete ex.asstOnly; else if(role==='asst'&&!ex.asstOnly) keep++; upd++; }
        else { S.instructors.push({id:'t'+Date.now().toString(36)+add,...x,...(role==='asst'?{asstOnly:true,src:'관리자 일괄 등록',joinedAt:now()}:{})}); add++; } });
      S.ui.idbPending=null; S.ui.idbDef=''; toast(`인력 ${add}명 추가${upd?`, ${upd}명 갱신`:''}${keep?` · 이미 주강사인 ${keep}명은 주강사로 둠`:''}`); break; }
    case 'vmx': if(!confirm('명단 대조를 닫을까요? 고른 내용은 저장되지 않습니다.')) return; S.ui.vm=null; break;
    case 'vmgo': { const V=S.ui.vm; if(!V) return; V.val=((document.getElementById('vm-val')||{}).value||'').trim(); if(!V.val){ toast('붙일 소속 업체 이름을 적어 주세요'); render(); return; }
      const L=V.rows.filter(r=>r.m!=='none'&&r.ok&&r.tid), A=V.rows.filter(r=>r.m==='none'&&r.add&&digits(r.phone).length>=9), ch=L.filter(r=>{ const t=S.instructors.find(x=>x.id===r.tid); return t&&t.vendor&&t.vendor!==V.val; }).length;
      if(!confirm(`${L.length}명에게 소속 「${V.val}」을(를) 붙이고${A.length?` ${A.length}명을 새로 추가하고`:''} 저장할까요?${ch?`\n이 중 ${ch}명은 다른 소속이 있어 새 소속으로 바뀝니다.`:''}`)) return;
      L.forEach(r=>{ const t=S.instructors.find(x=>x.id===r.tid); if(t) t.vendor=V.val; });
      A.forEach((r,k)=>S.instructors.push({id:'t'+Date.now().toString(36)+k,name:r.name,phone:r.phone,email:'',region:'',fields:[],progs:[],senior:false,note:'',vendor:V.val,...(r.add==='asst'?{asstOnly:true,src:'명단 대조로 추가',joinedAt:now()}:{src:'명단 대조로 추가'})}));
      S.ui.vm=null; S.ui.if={...(S.ui.if||{}),vendor:V.val}; toast(`${L.length}명 소속 「${vendorShort(V.val)}」${A.length?` · ${A.length}명 추가`:''} · 저장 중…`); break; }
    case 'addinst': { const name=document.getElementById('ni-name').value.trim(), fields=[...document.querySelectorAll('[data-nf]:checked')].map(x=>x.dataset.nf), progs=[...new Set(fields.flatMap(f=>progsOfField(f).map(p=>p.key)))], asst=(document.getElementById('ni-role')||{}).value==='asst';
      if(!name){ toast('이름을 적어 주세요'); return; } if(!asst&&!fields.length){ toast('주강사는 분야를 하나 이상 골라 주세요'); return; }
      const phone=document.getElementById('ni-phone').value.trim(); if(digits(phone).length<9){ toast('연락처를 입력해 주세요'); return; } if(S.instructors.some(x=>digits(x.phone)===digits(phone))){ toast('같은 연락처의 강사가 이미 있습니다'); return; }
      S.instructors.push({id:'t'+Date.now().toString(36),name,phone,email:document.getElementById('ni-email').value.trim(),...rgRead('ni'),fields,progs,senior:false,note:document.getElementById('ni-note').value.trim(),...(asst?{asstOnly:true,src:'관리자 등록',joinedAt:now()}:{})}); toast(name+(asst?' 보조강사를':' 강사를')+' 추가했습니다'); S.ui.niOpen=false; break; }
    case 'export': doExport(); return;
    case 'xrng': S.ui.xrng=el.dataset.v; break;
    case 'export-allbiz': doAllBizExport(el); return;
    case 'xab-open': { const X=S.ui.xab=S.ui.xab||{open:false,biz:{},seas:{},orgs:[],mode:'all'}; X.open=!X.open; if(X.open) xabMetaLoad(); break; }
    case 'xab-sea': { const X=S.ui.xab, b=el.dataset.b, k=el.dataset.k, L=X.seas[b]=X.seas[b]||[]; X.seas[b]=L.includes(k)?L.filter(x=>x!==k):[...L,k]; break; }
    case 'xab-seaall': { const X=S.ui.xab, b=el.dataset.b, m=((S.ui.xabMeta||{}).list||[]).find(x=>x.biz===b); if(!m) break; X.seas[b]=(X.seas[b]||[]).length===m.seasons.length?(m.pub?[m.pub]:[]):m.seasons.map(x=>x.k); break; }
    case 'xab-org': { const X=S.ui.xab, v=el.dataset.v; X.orgs=!v?[]:X.orgs.includes(v)?X.orgs.filter(x=>x!==v):[...X.orgs,v]; break; }
    case 'x-fmt': { S.ui.xfmt=el.dataset.v; const E=S.ui.edu=S.ui.edu||{}; if(el.dataset.v==='edu'&&!E.tpl&&!E.tried){ E.tried=true; const o=eduTplRecall(); if(o) eduReadTpl(o.buf,o.file).then(T=>{ E.tpl=T; render(); }).catch(()=>{}); } E.sys=null; break; }
    case 'edu-tclear': { if(!confirm('올려 둔 보고 양식을 지울까요?')) return; const E=S.ui.edu||{}; E.tpl=null; E.map={}; try{ localStorage.removeItem('eduTpl'); }catch(e){} break; }
    case 'edu-sh': { const E=S.ui.edu||{}, f=E.file; if(!f||!f.stat) return; const p=f.stat, pick={...p.pick,[el.dataset.s]:!p.pick[el.dataset.s]}; E.file=eduFromStat(stParsePick(p._src,p.file,p.cand,pick,p)); break; }
    case 'edu-x': S.ui.eduX=!S.ui.eduX; break;
    case 'edu-dl': eduDownload().catch(e=>toast('다운로드하지 못했습니다: '+(e&&e.message||e))); return;
    case 'st-panel': S.ui.stPanel=(S.ui.stPanel===el.dataset.v?'':el.dataset.v); S.ui.stDel=''; S.ui.stLinkAsk=''; S.ui.stBulk=''; break;
    case 'st-year': { const y=+el.dataset.v; if(S.ui.stYm==='multi'){ const ys=new Set(S.ui.stYs||stYearList(stAll())); ys.has(y)?ys.delete(y):ys.add(y); S.ui.stYs=[...ys]; } else S.ui.stYear=y; break; }
    case 'st-ym': S.ui.stYm=el.dataset.v; if(el.dataset.v==='multi'&&!S.ui.stYs) S.ui.stYs=stYearList(stAll()); break;
    case 'st-yall': { const ys=stYearList(stAll()); S.ui.stYs=(S.ui.stYs||[]).length===ys.length?[ys[0]]:ys; break; }
    case 'st-biz': S.ui.stBiz=el.dataset.v||''; break;
    case 'bstsea': { const v=el.dataset.v; if(!v) S.ui.bstSea=[]; else { const L=new Set(S.ui.bstSea||[]); L.has(v)?L.delete(v):L.add(v); S.ui.bstSea=[...L]; } break; }
    case 'bstall': S.ui.bstAll=S.ui.bstAll===el.dataset.v?'':el.dataset.v; break;
    case 'bstxls': bizStXlsx(); return;
    case 'bkpiedit': S.ui.bkpiDraft=JSON.parse(JSON.stringify(S.bizKpi||[])); break;
    case 'bkpicancel': S.ui.bkpiDraft=null; break;
    case 'bkpiadd': { const m=el.dataset.m, a=BKPI_AUTO.find(x=>x[0]===m); (S.ui.bkpiDraft=S.ui.bkpiDraft||[]).push(a?{n:a[1],m,u:a[2],t:''}:{n:'',m:'manual',u:'',t:'',v:''}); break; }
    case 'bkpidel': S.ui.bkpiDraft.splice(+el.dataset.i,1); break;
    case 'bkpisave': { const D=(S.ui.bkpiDraft||[]).map(x=>({...x,n:String(x.n||'').trim()})).filter(x=>x.n); if((S.ui.bkpiDraft||[]).some(x=>!String(x.n||'').trim()&&(x.t||x.v))){ toast('이름이 없는 항목이 있습니다'); return; } S.bizKpi=D; S.ui.bkpiDraft=null; save(); toast(`${bizName()} KPI ${D.length}개를 저장했습니다`); break; }
    case 'st-org': S.ui.stOrg=(S.ui.stOrg===el.dataset.v?'':el.dataset.v); break;
    case 'st-ky': S.ui.stKy=+el.dataset.v; break;
    case 'st-ksave': { const y=el.dataset.v, T={all:{},orgs:{}}; document.querySelectorAll('.st-kin').forEach(x=>{ const v=x.value.trim(); if(v==='') return; const n=Math.max(0,Number(v)); if(!isFinite(n)) return; if(x.dataset.scope) (T.orgs[x.dataset.scope]=T.orgs[x.dataset.scope]||{})[x.dataset.k]=n; else T.all[x.dataset.k]=n; }); const mb=+((document.getElementById('st-mcbase')||{}).value)||3691, ml=String((document.getElementById('st-mcbasel')||{}).value||'').trim()||'2024년 기준'; S.kpi={...S.kpi,targets:{...(S.kpi.targets||{}),[y]:T},mcBase:mb,mcBaseL:ml,at:now()}; S.ui.stYear=+y; toast(`${y}년 KPI 목표를 저장했습니다`); break; }
    case 'st-add': { const P=S.ui.stPend||[]; S.stats=S.stats||{ds:[]}; if(P.some(p=>!p.rows.length&&!p.cx.length)){ toast('고른 시트가 없는 파일이 있습니다. 시트를 하나 이상 골라 주세요'); return; } if(P.some(p=>!p.period)){ toast('시기를 골라 주세요(1학기·여름방학·2학기·겨울방학·학교밖)'); return; } const add=P.map((p,i)=>({id:'d'+Date.now().toString(36)+i,name:p.file,year:+p.year,period:p.period,at:now(),rows:[...p.rows,...p.cx].map(r=>{ const o={...r,period:p.period}; delete o._raw; return o; })}));
      if(S.ui.stPrep!==false){ const old=stDsList().filter(d=>add.some(a=>a.year===d.year&&a.period===stDsPer(d))); if(old.length){ S.stats.ds=S.stats.ds.filter(d=>!old.includes(d)); statsDel(old.map(d=>d.id)).catch(()=>{}); } } add.forEach(d=>S.stats.ds.push(d)); S.ui.stPend=null; S.ui.stYear=add.length?add[0].year:S.ui.stYear;
      Promise.all(add.map(statsPut)).then(()=>toast(`${add.reduce((a,d)=>a+stIn(d).length,0)}학급을 통계 자료로 저장했습니다`)).catch(e=>toast('저장하지 못했습니다: '+(e&&e.message||e))); break; }
    case 'st-pclear': S.ui.stPend=null; break;
    case 'st-sh': { const i=+el.dataset.i, p=(S.ui.stPend||[])[i]; if(!p||!p._src) return; const pick={...p.pick,[el.dataset.s]:!p.pick[el.dataset.s]}; S.ui.stPend[i]=stParsePick(p._src,p.file,p.cand,pick,p); if(S.ui.stCx===i) S.ui.stCx=null; break; }
    case 'st-pyear': { const y=+((document.getElementById('st-pyear')||{}).value)||0; if(y<2000||y>2100){ toast('연도를 확인해 주세요'); return; } (S.ui.stPend||[]).forEach(p=>p.year=y); break; }
    case 'st-gotoy': S.ui.stYm='one'; S.ui.stYear=+el.dataset.v; S.ui.stPanel=''; break;
    case 'st-mcadd': { const P=S.ui.stMcPend; if(!P) return; S.stats=S.stats||{ds:[]}; const t0=Date.now().toString(36);
      const add=P.files.map((f,fi)=>({id:'mc_'+t0+fi,name:f.file,year:+f.year,at:now(),rows:P.rows.filter(r=>r._f===fi).map(r=>{ const x={...r}; delete x._f; return x; })})).filter(d=>d.rows.length);
      if(!add.length){ toast('저장할 줄이 없습니다'); return; }
      if(P.replace!==false){ const ys=new Set(add.map(d=>d.year)), old=S.stats.ds.filter(x=>stIsMc(x)&&ys.has(x.year)); S.stats.ds=S.stats.ds.filter(x=>!old.includes(x)); if(old.length) statsDel(old.map(x=>x.id)).catch(()=>{}); }
      add.forEach(d=>S.stats.ds.push(d)); S.ui.stMcPend=null; S.ui.stYear=add[0].year;
      add.reduce((pr,d)=>pr.then(()=>statsPut(d)),Promise.resolve()).then(()=>toast(`다문화 확인 자료 ${add.length}개 파일(${add.reduce((a,d)=>a+d.rows.reduce((b,m)=>b+m.n,0),0)}명)을 반영했습니다`)).catch(e=>toast('저장하지 못했습니다: '+(e&&e.message||e))); break; }
    case 'st-mcclear': S.ui.stMcPend=null; break;
    case 'st-mccmp': S.ui.stMcCmp=!S.ui.stMcCmp; break;
    case 'st-pin': { const p=(S.ui.stPend||[])[+String(el.dataset.k).slice(1)]; if(!p) return; const take=el.dataset.j==='all'?p.cx.splice(0):p.cx.splice(+el.dataset.j,1); take.forEach(c=>{ const r={...c}; delete r._x; delete r._at; p.rows.push(r); }); p.cancel=p.cx.length; toast(`${take.length}학급을 다시 포함했습니다`); break; }
    case 'st-dcx': S.ui.stDcx=S.ui.stDcx===el.dataset.id?'':el.dataset.id; break;
    case 'st-din': { const d=((S.stats||{}).ds||[]).find(x=>x.id===el.dataset.k); if(!d) return; const xo=stOut(d), pick=el.dataset.j==='all'?xo:[xo[+el.dataset.j]]; pick.forEach(r=>{ delete r._x; delete r._at; }); statsPut(d).then(()=>toast(`${pick.length}학급을 통계에 다시 포함했습니다`)).catch(e=>toast('저장하지 못했습니다: '+(e&&e.message||e))); break; }
    case 'st-bulk': { const m=el.dataset.m, g=el.dataset.g||'ds', key=g+':'+m; if(S.ui.stBulk!==key){ S.ui.stBulk=key; break; } S.ui.stBulk='';
      const all=((S.stats||{}).ds||[]).filter(d=>d.id!=='live'&&(g==='mc'?stIsMc(d):!stIsMc(d))), ids=(m==='all'?all:all.filter(d=>(S.ui.stSel||{})[d.id])).map(d=>d.id); if(!ids.length) break;
      S.stats.ds=S.stats.ds.filter(d=>!ids.includes(d.id)); ids.forEach(id=>{ if(S.ui.stSel) delete S.ui.stSel[id]; }); statsDel(ids).then(()=>toast(`${g==='mc'?'다문화 확인 자료':'운영현황 자료'} ${ids.length}개를 삭제했습니다`)).catch(e=>toast('삭제하지 못했습니다: '+(e&&e.message||e))); break; } S.ui.stBulk=''; const all=((S.stats||{}).ds||[]).filter(d=>d.id!=='live'), ids=(m==='all'?all:all.filter(d=>(S.ui.stSel||{})[d.id])).map(d=>d.id); if(!ids.length) break;
    case 'st-reload': S.stats=null; S.ui.stLoaded=false; break;
    case 'st-mrx': S.ui.stMrx=S.ui.stMrx===el.dataset.k?'':el.dataset.k; S.ui.stMcAsk=''; break;
    case 'st-mrdel': { const k=el.dataset.k, sel=(S.ui.stMcSel||{})[k]||{}; if(S.ui.stMcAsk!==k){ S.ui.stMcAsk=k; break; } S.ui.stMcAsk='';
      const keep=r=>(r,j)=>!sel[j]; let n=0;
      if(k==='p'){ const P=S.ui.stMcPend; if(!P) break; const before=P.rows.length; P.rows=P.rows.filter((r,j)=>!sel[j]); n=before-P.rows.length; }
      else { const d=((S.stats||{}).ds||[]).find(x=>x.id===k); if(!d) break; const before=d.rows.length; d.rows=d.rows.filter((r,j)=>!sel[j]); n=before-d.rows.length;
        if(!d.rows.length){ S.stats.ds=S.stats.ds.filter(x=>x!==d); statsDel(d.id).catch(()=>{}); } else statsPut(d).catch(e=>toast('저장하지 못했습니다: '+(e&&e.message||e))); }
      S.ui.stMcSel={...(S.ui.stMcSel||{}),[k]:{}}; toast(`${n}줄을 삭제했습니다`); break; }
    case 'st-wy': S.ui.stWy=+el.dataset.v; break;
    case 'st-wfsave': { const y=el.dataset.v, L=[...new Set(String((document.getElementById('st-wf')||{}).value||'').split(/[\n,;]+/).map(x=>x.replace(/^\s*\d+[.)]\s*/,'').trim()).filter(Boolean))]; S.kpi={...(S.kpi||{}),welfare:{...((S.kpi||{}).welfare||{}),[y]:L}}; save(); toast(`${y}년 교육복지우선지원대상학교 ${L.length}곳을 저장했습니다`); break; }
    case 'st-wfprev': { const ta=document.getElementById('st-wf'); if(ta) ta.value=(((S.kpi||{}).welfare||{})[el.dataset.v]||[]).join('\n'); toast('이전 연도 명단을 불러왔습니다. 「저장」을 눌러야 반영됩니다'); return; }
    case 'st-sync': stSheetSync(el); return;
    case 'shpeek': sheetPeekLoad(scopeOut(),true); render(); return;
    case 'shorg': S.ui.shOrg=el.dataset.v; break;
    case 'st-docs': {
      el.disabled=true; el.textContent='불러오는 중…';
      docsOpsList().then(L=>{ if(!L.length) throw new Error('강사서류 「운영현황」에 등록된 구글 시트가 없습니다');
        const out=[], bad=[]; let ch=Promise.resolve();
        L.forEach(o=>{ ch=ch.then(()=>run('adminSheetRead',ADMIN_KEY,'https:/'+'/docs.google.com/spreadsheets/d/'+o.id).then(d=>{ try{ const p=stParseA(d.sheets.map(x=>({name:x.name,A:x.values})),((o.label||'')+' '+d.name).trim()); p.src=o.id; out.push(p); }catch(err){ bad.push((o.label||o.id)+': '+err.message); } }).catch(e=>{ bad.push((o.label||o.id)+': '+(e&&e.message||String(e))); })); });
        return ch.then(()=>{ S.ui.stPend=[...(S.ui.stPend||[]),...out]; toast(out.length?`운영현황 시트 ${out.length}개를 읽었습니다${bad.length?` (읽지 못함 ${bad.length}개)`:''}. 연도·시기를 확인하고 「통계 자료로 저장」을 눌러 주세요`:'읽지 못했습니다. '+(bad[0]||'')); if(bad.length) console.warn(bad.join('\n')); render(); });
      }).catch(e=>{ toast(e&&e.message||String(e)); render(); }); return; }
    case 'st-gs': { const url=String((document.getElementById('st-gsurl')||{}).value||'').trim(); if(!/docs\.google\.com\/spreadsheets/.test(url)){ toast('구글 스프레드시트 링크를 붙여 넣어 주세요'); return; }
      el.disabled=true; el.textContent='불러오는 중…'; run('adminSheetRead',ADMIN_KEY,url).then(d=>{ try{ const p=stParseA(d.sheets.map(x=>({name:x.name,A:x.values})),d.name); p.src=url; S.ui.stPend=[...(S.ui.stPend||[]),p]; toast(`「${d.name}」에서 ${p.rows.length}학급을 읽었습니다`); }catch(err){ toast(err.message); } render(); }).catch(e=>{ toast(e&&e.message||String(e)); render(); }); return; }
    case 'st-gsre': { const d=((S.stats||{}).ds||[]).find(x=>x.id===el.dataset.id), url=((S.kpi||{}).srcs||{})[el.dataset.id]; if(!d||!url) return;
      el.disabled=true; el.textContent='읽는 중…'; run('adminSheetRead',ADMIN_KEY,url).then(x=>{ const p=stParseA(x.sheets.map(z=>({name:z.name,A:z.values})),x.name), before=stIn(d).length; d.rows=[...p.rows,...p.cx]; d.name=x.name; d.at=now(); return statsPut(d).then(()=>toast(`「${x.name}」 다시 읽음: ${before}학급 → ${p.rows.length}학급`)); }).catch(e=>{ toast(e&&e.message||String(e)); render(); }); return; }
    case 'st-per': { const v=el.dataset.v; if(!v){ S.ui.stPers=[]; break; } const s2=new Set(S.ui.stPers||[]); s2.has(v)?s2.delete(v):s2.add(v); S.ui.stPers=[...s2]; break; }
    case 'st-szall': S.ui.stSzAll=!S.ui.stSzAll; S.ui.stSzF=''; break;
    case 'st-szf': S.ui.stSzF=el.dataset.v; break;
    case 'st-sznone': S.ui.stPanel='data'; S.ui.stSzF='none'; setTimeout(()=>{ const e=document.getElementById('st-szsec'); if(e) e.scrollIntoView({behavior:'smooth',block:'start'}); },60); break;
    case 'st-geo': { const all=stAll(), seen={}, need=[]; all.forEach(r=>{ const k=schKey(r.school); if(seen[k]) return; seen[k]=1; if(!stAddrOf(r).a) need.push({k,school:r.school,region:r.region||''}); }); if(!need.length) return;
      el.disabled=true; el.textContent='주소 찾는 중…'; run('adminSchoolAddr',ADMIN_KEY,need.slice(0,80)).then(d=>{ S.stats.addrs={...((S.stats||{}).addrs||{}),...(d.addrs||{})}; S.stats.geoRej={...((S.stats||{}).geoRej||{}),...(d.rej||{})}; toast(`${d.found||0}곳 주소를 찾았습니다${d.miss?` · 못 찾은 ${d.miss}곳은 목록 칸에 주소를 붙여 넣거나 지역규모를 직접 골라 주세요`:''}${need.length>80?' · 남은 학교는 한 번 더 눌러 주세요':''}`); render(); }).catch(e=>{ toast('주소를 찾지 못했습니다: '+(e&&e.message||e)); render(); }); return; }
    case 'st-cx': { const i=+el.dataset.i; S.ui.stCx=S.ui.stCx===i?null:i; break; }
    case 'st-del': { const id=el.dataset.id; if(S.ui.stDel!==id){ S.ui.stDel=id; el.textContent='삭제 확인'; el.classList.add('danger'); return; } S.stats.ds=S.stats.ds.filter(d=>d.id!==id); S.ui.stDel=''; if(((S.kpi||{}).srcs||{})[id]){ const sr={...S.kpi.srcs}; delete sr[id]; S.kpi={...S.kpi,srcs:sr}; } statsDel(id).then(()=>toast('자료를 삭제했습니다')).catch(e=>toast('삭제하지 못했습니다: '+(e&&e.message||e))); break; }
    case 'st-xbase': { const c=stCtx(); stXBase(c.sel,c.Y,c.O).catch(e=>toast(e.message||String(e))); return; }
    case 'st-xtpl': { const c=stCtx(), T=S.ui.stTpl; if(!T) return; const mem={...((S.kpi||{}).repMap||{})}; T.cols.forEach(x=>mem[hKey(x.h)]=x.f); S.kpi={...S.kpi,repMap:mem}; save(); stXTpl(c.sel,c.Y,c.O).catch(e=>toast(e.message||String(e))); return; }
    case 'st-tclear': S.ui.stTpl=null; break;
    case 'st-link': { const m=el.dataset.m; if((m==='regen'||m==='off')&&S.ui.stLinkAsk!==m){ S.ui.stLinkAsk=m; break; } S.ui.stLinkAsk=''; S.statsLink=m==='off'?'':'(체험판) 웹앱 주소?st='+Math.random().toString(36).slice(2,12); toast(m==='off'?'공유 링크를 껐습니다':m==='regen'?'새 링크를 만들었습니다. 이전 링크는 더 이상 열리지 않습니다':'공유 링크를 만들었습니다'); break; }
    case 'st-linkopen': S.ui.role='stats'; S.ui.stBack=true; goView('stats'); break;
    case 'st-back': S.ui.role='admin'; S.ui.stBack=false; goView('stats'); break;
    case 'export-tpl': doTplExport(null); return;
    case 'opsx': opsSheetExport(null); return;
    case 'foundx': foundExport(null); return;
    case 'sexport': doSchoolExport(); return;
    case 'sopsx1': { const x=R(el.dataset.id); if(!x||!schFin(x)) return; doTplExport(null,{rows:[x],school:true,tpl:SCH_TPL_B64,msgId:'smsg',filename:`${shortSch(x.school)} ${clsTitle(x)} 운영현황.xlsx`.replace(/[\\/:*?"<>|]/g,'_')}); return; }
    case 'sopsx': { const sch=S.ui.school, fin=liveRows().filter(r=>r.school===sch&&schFin(r)); doTplExport(null,{rows:fin,school:true,tpl:SCH_TPL_B64,msgId:'smsg',filename:`${shortSch(sch)} ${season().name} 앵커늘봄 운영현황.xlsx`}); return; }
    case 'xschool-go': S.ui.xscope='school'; S.ui.xschool=el.dataset.s; S.ui.drawer=''; location.hash='export'; break;
    default: { const kr=typeof kitClick==='function'?kitClick(a,el):null; if(kr===true) break; return; }
  }
  render();
});
/* 혼합학년 칸: 누르면 글자가 선택돼서 새 숫자를 치면 바로 바뀜 */
document.addEventListener('focusin',e=>{ const t=e.target; if(t&&t.dataset&&(t.dataset.g==='ga'||t.dataset.g==='gb'||t.dataset.gf==='ga'||t.dataset.gf==='gb')&&t.select) setTimeout(()=>{ try{ t.select(); }catch(_){} },0); });
document.addEventListener('input',e=>{
  if(e.target&&e.target.id==='jf-find'){ const q=e.target.value.replace(/\s/g,''), box=document.getElementById('jf-found'); if(!box) return;
    if(q.length<1){ box.innerHTML=''; return; }
    const L=joinSchools().filter(x=>x.school.replace(/\s/g,'').includes(q)).slice(0,8);
    box.innerHTML=L.length?L.map(x=>`<button class="jfr ${x.out?'jt-o':'jt-s'}" data-act="jpick" data-t="${x.out?'out':''}" data-s="${esc(x.school)}" ><span class="jfb">${x.out?'학교밖 기관':'초등학교'}</span>${esc(x.school)}${x.region&&x.region!==x.school?` <span class="muted small">${esc(x.region)}</span>`:''}${x.approved?' <span class="muted small">(승인 완료 · 들어가기)</span>':''}</button>`).join(''):'<div class="small muted">찾는 기관이 없습니다. 이름을 줄여서 찾아보거나 운영기관에 문의해 주세요.</div>';
    return; }
  const t=e.target;
  if(S.ui.role==='admin'&&typeof kitInput==='function'&&kitInput(t)) return;
  if(t.id==='smsbody'||t.id==='smsitem'){ const d=S.ui.smsDraft||(S.ui.smsDraft={...smsTpl(smsK())}); d[t.id==='smsbody'?'body':'item']=t.value; smsPvUpdate(); return; }
  /* 검색칸: 값은 바로 저장하고, 화면 다시 그리기는 입력이 멈춘 뒤에만(한글 조합이 끊기지 않게) */
  if(t.id==='nsbody'){ nsPvUpdate(); return; }
  if(t.classList&&t.classList.contains('pdtpl')){ S.ui.pdDraft={...(S.ui.pdDraft||{}),[t.dataset.k]:t.value}; return; }
  if(t.classList&&t.classList.contains('msretpl')){ S.ui.msReDraft={...(S.ui.msReDraft||{}),[t.dataset.k]:t.value}; return; }
  if(t.classList&&t.classList.contains('mstpl')){ S.ui.msDraft={...(S.ui.msDraft||{}),[t.dataset.k]:t.value}; return; }
  if(t.classList&&t.classList.contains('ackretpl')){ S.ui.ackReDraft=t.value; const k=S.ui.ackReEd==='asst'?'asst':'', L=ackNeed(k), x0=L[0]||instSmsList(k||undefined)[0], pre=t.closest('.panel')&&t.closest('.panel').querySelector('pre'); if(pre&&x0) pre.textContent=ackReText(x0,k,t.value); return; }
  if(t.id==='gcbody'){ S.ui.gcDraft={...(S.ui.gcDraft||{}),[t.dataset.k]:t.value}; return; }
  if(t.dataset&&t.dataset.inqcnt!=null){ const v=String(t.value).replace(/\D/g,'').slice(0,3); if(t.value!==v) t.value=v; inqKeep(); const f=S.ui.inqNew, r=f&&S.rows.find(x=>x.id===f.rows[0]), h=document.getElementById('iq-cntsum'); if(h&&r) h.textContent=`바꾼 뒤 전체 ${inqCntSum(f.cnt||{},r)}명 · 운영 대학이 확인한 뒤 반영합니다`; return; }
  if(t.dataset&&t.dataset.grr){ const v=String(t.value).replace(/\D/g,'').slice(0,3); if(t.value!==v) t.value=v; const D=S.ui.grDraft=S.ui.grDraft||{}, x=R(t.dataset.grr); D[t.dataset.grr]={...((x&&x.sc.gr)||{}),...(D[t.dataset.grr]||{}),[t.dataset.gi]:v}; grUpd(t.dataset.grr); return; }
  if(t.id==='adj-why'&&S.ui.adj){ S.ui.adj.why=t.value; return; }
  if(t.id==='adj-q'&&S.ui.adj){ S.ui.adj.q=t.value; clearTimeout(window.__adjT); window.__adjT=setTimeout(()=>{ renderLayer(); const i=document.getElementById('adj-q'); if(i){ i.focus(); i.setSelectionRange(i.value.length,i.value.length); } },400); return; }
  if(t.id==='gjbody'){ gjPvUpdate(); return; }
  if(t.id==='mwf-find'){ const box=document.getElementById('mwf-found'); if(box) box.innerHTML=mwFindHtml(t.value); return; }
  const SQ={tq:v=>{ tF().q=v; },'jq-done':v=>{ S.ui.jq=v; },'as-q':v=>{ S.ui.asQ=v; },'mw-q':v=>{ S.ui.mwQ=v; },iq:v=>{ S.ui.if={...(S.ui.if||{}),q:v}; },uq:v=>{ S.ui.uq=v; },mq:v=>{ S.ui.mq=v; },'ap-q':v=>{ S.ui.apS=v; },'ms-q':v=>{ S.ui.msQ=v; },'is-q':v=>{ S.ui.isQ=v; },'gj-q':v=>{ S.ui.gjQ=v; },'ns-q':v=>{ S.ui.nsQ=v; },'cand-q':v=>{ S.ui.candQ=v; },'ivq-q':v=>{ S.ui.ivqQ=v; },q:v=>{ S.ui.q=v.trim(); }};
  if(SQ[t.id]){ SQ[t.id](t.value); liveSearch(t.id); return; }
  if(e.isComposing) return;
  if(t.dataset.c&&/^addr(Do|Si|Rest)$/.test(t.dataset.c)){ const c=contactOf(S.ui.school), k=t.dataset.c; c[k]=t.value; if(k==='addrDo') c.addrSi=t.value==='세종특별자치시'?'세종시':''; c.addr=addrJoin(c); delete c.addrFrom; delete c.example; if(needArea()){ const sh=DO_SHORT[c.addrDo]; if(sh&&(AREA_MAP[sh]||[]).includes(c.addrSi)){ c.area=sh+' '+c.addrSi; delete c.areaEtc; } } save(); if(t.tagName==='SELECT') render(); else if(S.ui.gateK&&schGate(S.ui.school)!==S.ui.gateK){ const id=t.id, pos=t.selectionStart; render(); const el2=id&&document.getElementById(id); if(el2){ el2.focus(); try{ el2.setSelectionRange(pos,pos); }catch(_){} } } return; }
  if(t.dataset.fa){ const k=t.dataset.fa, d=S.ui.fillAddr=S.ui.fillAddr||{}; d[k]=t.value; if(k==='addrDo') d.addrSi=t.value==='세종특별자치시'?'세종시':''; if(t.tagName==='SELECT') render(); return; }
  if(t.dataset.c&&t.type!=='radio'&&t.type!=='checkbox'){ const c=contactOf(S.ui.school); c[t.dataset.c]=t.value; if(t.dataset.c==='nameFix'){ const v=t.value.replace(/\s+/g,' ').trim(); c.nameFix=v&&v!==S.ui.school?v:''; } delete c.example; save(); if(S.ui.gateK&&schGate(S.ui.school)!==S.ui.gateK){ const id=t.id, pos=t.selectionStart; render(); const el2=id&&document.getElementById(id); if(el2){ el2.focus(); try{ el2.setSelectionRange(pos,pos); }catch(_){} } } return; }
  if(t.dataset.gf&&t.tagName!=='SELECT'){ const v=String(t.value).replace(/[^1-6]/g,'').slice(-1); if(t.value!==v) t.value=v; ((S.ui.fill=S.ui.fill||{})[t.dataset.r]=S.ui.fill[t.dataset.r]||{})[t.dataset.gf]=v; return; }
  if(t.dataset.r&&t.dataset.g&&t.tagName!=='SELECT'){ const x=R(t.dataset.r), v=String(t.value).replace(/[^1-6]/g,'').slice(-1); if(t.value!==v) t.value=v; x.sc[t.dataset.g]=v; gradeApply(x); save(); return; }
  if(t.dataset.r&&t.dataset.f&&t.tagName!=='SELECT'){ R(t.dataset.r).sc[t.dataset.f]=t.value; if(t.dataset.f==='count'){ const w=document.getElementById('cw-'+t.dataset.r); if(w) w.style.display=+t.value>CAP25?'':'none'; } save(); return; }
  if(t.dataset.treg&&S.ui.tReg){ S.ui.tReg[t.dataset.treg]=t.value; return; }
  if(t.dataset.jf&&t.type!=='radio'&&t.type!=='checkbox'){ (S.ui.jf=S.ui.jf||{})[t.dataset.jf]=t.value; return; }
  if(t.dataset.rm){ const m=resultMailTpl(); m[t.dataset.rm]=t.value; S.resultMail=m; const sch=(resultSchools().ready[0]||{}).school||(myRows()[0]||{}).school; if(sch){ const pv=resultMailOf(sch), a=document.getElementById('rm-pv-s'), b=document.getElementById('rm-pv-b'); if(a) a.textContent=pv.subject; if(b) b.textContent=pv.body; } save(); return; }
  if(t.dataset.jm){ if(t.dataset.jm==='sms') S.joinSms=t.value; else { const m=joinMailTpl(); m[t.dataset.jm]=t.value; S.joinMail=m; } const d=joinReqs().find(q=>q.status==='approved')||{school:'천안○○초등학교',name:'홍길동',email:'name@example.com',phone:'',link:(S.webAppUrl||'https://script.google.com/macros/s/(웹앱 주소)/exec')+'?s=(학교별 링크)'}, pv=joinMailOf(d), a=document.getElementById('jm-pv-s'), b=document.getElementById('jm-pv-b'); if(a) a.textContent=pv.subject; if(b) b.textContent=pv.body; const sm=joinSmsOf(d), c2=document.getElementById('jm-pv-m'), c3=document.getElementById('jm-sms-n'); if(c2) c2.textContent=sm; if(c3) c3.textContent=`${smsBytes(sm)}바이트 · ${smsKind(smsBytes(sm))}`; save(); return; }
  if(t.id==='tl-name'){ S.ui.tlName=t.value; return; } if(t.id==='tl-phone'){ S.ui.tlPhone=t.value; return; }
  if(t.dataset.ed&&S.ui.edit){ S.ui.edit[t.dataset.ed]=t.value; edSumUpd(); return; }
  if(t.dataset.r&&t.dataset.top){ R(t.dataset.r).label=t.value; save(); return; }
});
document.addEventListener('focusin',e=>{ const t=e.target; if(t&&t.dataset&&t.dataset.jm) S.ui.jFocus=t.dataset.jm; if(t&&t.dataset&&t.dataset.rm) S.ui.rFocus=t.dataset.rm; });
document.addEventListener('toggle',e=>{ const d=e.target; if(d&&d.dataset&&d.dataset.uiopen){ S.ui[d.dataset.uiopen]=d.open; } },true);
/* 한글 입력: 글자를 조합하는 동안에는 화면을 다시 그리지 않고, 조합이 끝나면 한 번 반영 */
document.addEventListener('compositionend',e=>{ const t0=e.target; if(t0&&t0.isConnected&&t0.id!=='tq') t0.dispatchEvent(new Event('input',{bubbles:true})); });
let SQ_T=null, IME_ON=false;
document.addEventListener('compositionstart',()=>{ IME_ON=true; },true);
document.addEventListener('compositionend',()=>{ IME_ON=false; },true);
/* 한글 조합 중이면 잠시 기다렸다가(최대 약 1.5초) 다시 그림 */
function liveSearch(id,waited){ clearTimeout(SQ_T); SQ_T=setTimeout(()=>{ const t=document.getElementById(id); if(!t||document.activeElement!==t){ render(); return; }
  if(IME_ON&&(waited||0)<1500){ liveSearch(id,(waited||0)+300); return; }
  const pos=t.selectionStart; render(); const n=document.getElementById(id); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(err){} } },waited?300:450); }
document.addEventListener('change',e=>{
  const t=e.target, u=S.ui, r=t.dataset.r?R(t.dataset.r):null;
  if(u.role==='admin'&&typeof kitChange==='function'&&kitChange(t)) return;
  if(u.role==='admin'&&svChange(t)) return;
  /* 운영 담당자 · 안내(192): 입력은 저장 단추로만 저장. 관리자 계정 고르기도 고치는 중인 값으로 */
  if(t.dataset&&t.dataset.opsd) return;
  if(t.id==='ops-acc'){ const A=(S.admins||[]).find(a=>a.id===t.value), D=opsD(); D.who={...(D.who||{}),...(A?{accId:A.id,name:A.name,pos:A.pos||'',phone:A.phone||'',chat:A.chat||''}:{accId:''})}; render(); const f=document.getElementById('ops-acc'); if(f) f.focus(); return; }
  if(t.id==='cd-q'){ S.ui.cdQ=t.value; render(); return; }
  if(t.id==='mtprog'){ S.ui.mtProg=t.value; S.ui.mtPick=null; render(); return; }
  if(t.id&&/^mw-(k|s|l|o|sea)$/.test(t.id)){ const k=t.id.slice(3); u['mw'+(k==='sea'?'Sea':k.toUpperCase())]=t.value; render(); return; }
  if(t.id==='mwf-target'||t.id==='mwf-row'){ mwFormRead(); if(t.id==='mwf-target'&&u.mwForm){ u.mwForm.rowId=''; const RW=mwRowsFor(u.mwForm.kind,u.mwForm.target); if(RW.length===1) u.mwForm.rowId=RW[0].id; } render(); return; }
  if(t.dataset.fc&&u.fcDraft){ fcSet(u.fcDraft,t.dataset.fc,t.type==='checkbox'?t.checked:t.value); if(t.type==='checkbox') render(); return; }
  if(t.id==='edutpl'){ const f=t.files[0]; if(!f) return; f.arrayBuffer().then(b=>eduReadTpl(b,f.name)).then(T=>{ const E=u.edu=u.edu||{}; E.tpl=T; E.map={}; eduTplRemember(T); render(); }).catch(err=>toast(err.message||String(err))); return; }
  if(t.dataset.edusrc){ const E=u.edu=u.edu||{}; E.srcKind=t.dataset.edusrc; E.map={}; render(); return; }
  if(t.id==='edusrcf'){ const f=t.files[0]; if(!f) return; f.arrayBuffer().then(b=>eduSrcFile(b,f.name)).then(F=>{ const E=u.edu=u.edu||{}; E.file=F; E.srcKind='file'; E.map={}; render(); }).catch(err=>toast(err.message||String(err))); return; }
  if(t.classList.contains('edu-map')){ const E=u.edu=u.edu||{}; E.map={...(E.map||{}),[t.dataset.k]:t.value==='#const'?'#const:':t.value}; render(); return; }
  if(t.classList.contains('edu-const')){ const E=u.edu=u.edu||{}; E.map={...(E.map||{}),[t.dataset.k]:'#const:'+t.value.trim()}; render(); return; }
  if(t.id==='eduper'){ const E=u.edu||{}, f=E.file; if(f&&f.stat){ f.stat.period=t.value; E.file=eduFromStat(f.stat); render(); } return; }
  if(t.id==='stfile'){ const fs=[...t.files]; if(!fs.length) return; Promise.all(fs.map(f=>f.arrayBuffer().then(b=>stParse(b,f.name)).catch(err=>{ toast(err.message||String(err)); return null; }))).then(L=>{ u.stPend=L.filter(Boolean); render(); }); return; }
  if(t.id==='stmc'){ const fs=[...t.files]; if(!fs.length) return; Promise.all(fs.map(f=>f.arrayBuffer().then(b=>{ try{ return stMcParse(b,f.name); }catch(err){ toast(err.message); return null; } }))).then(L=>{ L=L.filter(Boolean); if(!L.length){ render(); return; }
      const P={files:[],rows:[],replace:true}; L.forEach((x,fi)=>{ P.files.push({file:x.file,sheet:x.sheet,fmt:x.fmt,year:x.year}); x.rows.forEach(r=>P.rows.push({...r,_f:fi})); });
      u.stMcPend=P; u.stMcSel={...(u.stMcSel||{}),p:{}}; u.stMrx=''; render(); }); return; }
  if(t.id==='st-wffile'){ const f=t.files[0]; if(!f) return; f.arrayBuffer().then(b=>{ try{ const wb=XLSX.read(b,{type:'array'}), A=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''}); let hr=-1, ci=0;
      for(let i=0;i<Math.min(12,A.length);i++){ const j=A[i].findIndex(c=>/^학교(명)?$/.test(hKey(c))); if(j>=0){ hr=i; ci=j; break; } }
      const L=[...new Set(A.slice(hr+1).map(a=>String(a[ci]||'').trim()).filter(x=>x&&/학교$|초$|중$|고$/.test(x)))]; const ta=document.getElementById('st-wf'); if(ta) ta.value=L.join('\n'); toast(`${L.length}곳을 불러왔습니다. 확인 후 「저장」을 눌러 주세요`); }catch(err){ toast('엑셀을 읽지 못했습니다: '+err.message); } }); return; }
  if(t.classList.contains('st-pin2')){ const p=(u.stPend||[])[+t.dataset.i]; if(p){ p.period=t.value; render(); } return; }
  if(t.id==='st-prep'){ u.stPrep=t.checked; return; }
  if(t.classList.contains('st-dper')){ const d=((S.stats||{}).ds||[]).find(x=>x.id===t.dataset.id); if(!d) return; d.period=t.value; d.rows.forEach(r=>r.period=t.value); statsPut(d).then(()=>toast('시기를 바꿨습니다')).catch(e=>toast('저장하지 못했습니다: '+(e&&e.message||e))); render(); return; }
  if(t.id==='st-addy'){ const y=+t.value; if(y>=2000&&y<=2100){ u.stExtraY=[...new Set([...(u.stExtraY||[]),y])]; render(); } return; }
  if(t.classList.contains('st-slotf')){ const f=t.files[0]; if(!f) return; const y=+t.dataset.y, pr=t.dataset.p; f.arrayBuffer().then(b=>stParse(b,f.name)).then(x=>{ try{ x.year=y; x.period=pr; u.stPend=[...(u.stPend||[]),x]; u.stPrep=true; }catch(err){ toast(err.message); } render(); }).catch(err=>{ toast(err.message||String(err)); render(); }); return; }
  if(t.classList.contains('st-addrin')){ const f={...((S.kpi||{}).addrFix||{})}, v=t.value.replace(/\s+/g,' ').trim(); if(v) f[t.dataset.k]=v; else delete f[t.dataset.k]; S.kpi={...(S.kpi||{}),addrFix:f}; save(); render(); return; }
  if(t.classList.contains('st-szfix')){ const f={...((S.kpi||{}).sizeFix||{})}; if(t.value) f[t.dataset.k]=t.value; else delete f[t.dataset.k]; S.kpi={...(S.kpi||{}),sizeFix:f}; save(); render(); return; }
  if(t.classList.contains('st-sel')){ (u.stSel=u.stSel||{})[t.dataset.id]=t.checked; u.stBulk=''; render(); return; }
  if(t.classList.contains('st-selyr')){ u.stSel=u.stSel||{}; ((S.stats||{}).ds||[]).filter(d=>d.id!=='live'&&!stIsMc(d)&&d.year===+t.dataset.y).forEach(d=>u.stSel[d.id]=t.checked); u.stBulk=''; render(); return; }
  if(t.classList.contains('st-selall')){ u.stSel=u.stSel||{}; ((S.stats||{}).ds||[]).filter(d=>d.id!=='live'&&(t.dataset.g==='mc'?stIsMc(d):!stIsMc(d))).forEach(d=>u.stSel[d.id]=t.checked); u.stBulk=''; render(); return; }
  if(t.classList.contains('st-mr')){ const k=t.dataset.k; u.stMcSel=u.stMcSel||{}; (u.stMcSel[k]=u.stMcSel[k]||{})[t.dataset.j]=t.checked; u.stMcAsk=''; render(); return; }
  if(t.classList.contains('st-mrall')){ const k=t.dataset.k, rows=k==='p'?((u.stMcPend||{}).rows||[]):((((S.stats||{}).ds||[]).find(x=>x.id===k)||{}).rows||[]); u.stMcSel=u.stMcSel||{}; u.stMcSel[k]={}; if(t.checked) rows.forEach((_,j)=>u.stMcSel[k][j]=true); u.stMcAsk=''; render(); return; }
  if(t.id==='stmcrep'){ if(u.stMcPend){ u.stMcPend.replace=t.checked; render(); } return; }
  if(t.classList.contains('st-myin')){ const f=u.stMcPend&&u.stMcPend.files[+t.dataset.f]; if(f){ f.year=+t.value; render(); } return; }
  if(t.id==='stlive'){ S.kpi={...(S.kpi||{}),live:t.checked}; save(); render(); stLiveSync(); return; }
  if(t.classList.contains('st-yin')){ const p=(u.stPend||[])[+t.dataset.i]; if(p) p.year=+t.value; return; }
  if(t.classList.contains('st-map')){ const c=u.stTpl&&u.stTpl.cols[+t.dataset.i]; if(c) c.f=t.value; return; }
  if(t.id==='sttpl'){ const f=t.files[0]; if(!f) return; f.arrayBuffer().then(b=>stTplRead(b,f.name)).then(T=>{ u.stTpl=T; render(); }).catch(err=>toast(err.message||String(err))); return; }
  if(t.id==='qn-school'||t.id==='qn-univ'){ u[{'qn-school':'qnSchool','qn-univ':'qnUniv'}[t.id]]=t.value; render(); return; }
  if(t.dataset.mset){ const v=t.value.trim(); if(t.dataset.mset==='mailReplyTo'&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){ toast('답장 받을 주소를 확인해 주세요'); return; } S[t.dataset.mset]=v; save(); render(); toast('메일 설정을 저장했습니다'); return; }
  if(t.dataset&&t.dataset.bk!=null&&S.ui.bkpiDraft){ const x=S.ui.bkpiDraft[+t.dataset.bk]; if(x){ const f=t.dataset.f; x[f]=(f==='t'||f==='v')?(t.value===''?'':+t.value):t.value; if(f==='m'){ const a=BKPI_AUTO.find(z=>z[0]===t.value); if(a&&!x.u) x.u=a[2]; render(); } } return; }
  if(t.id==='jmbauto'){ S.joinMbAuto=t.checked; save(); render(); toast(t.checked?'웹메일 창이 다 채워지면 자동으로 보냅니다':'웹메일 창에서 직접 「보내기」를 누릅니다'); return; }
  if(t.id==='jautomail'){ S.joinAutoMail=t.checked; save(); render(); toast(t.checked?'승인하면 메일을 자동으로 보냅니다':'자동 발송을 껐습니다. 「메일 보내기」로 하나씩 보내 주세요'); return; }
  if(t.dataset.jsel){ (u.jSel=u.jSel||{})[t.dataset.jsel]=t.checked; render(); return; }
  if(t.dataset.mg&&u.pending&&u.pending.mg){ u.pending.mg[t.dataset.mg][+t.dataset.i]=t.checked; render(); return; }
  if(t.id==='mg-fixed'&&u.pending){ u.pending.mgFixed=t.checked; return; }
  if(t.dataset.alsel!=null){ (u.alSel=u.alSel||{})[t.dataset.alsel]=t.checked; render(); return; }
  if(t.id==='al-all'){ u.alSel=u.alSel||{}; alShown(alList()).forEach(x=>u.alSel[x.school]=t.checked); render(); return; }
  if(t.id==='al-gap'){ u.alGap=+t.value; render(); return; }
  if(t.id==='al-q'){ u.alQ=t.value; render(); return; }
  if(t.dataset.altpl!=null){ S.ops={...S.ops,alarmTpl:{...((S.ops||{}).alarmTpl||{}),[t.dataset.altpl]:t.value}}; save(); toast(`${bizName()} 알람 문구를 저장했습니다`); return; }
  if(t.id==='jpick-all'){ u.jPick=u.jPick||{}; joinReqs().filter(q=>q.status==='pending'&&nameInScope(q.school)).forEach(q=>u.jPick[q.id]=t.checked); render(); return; }
  if(t.dataset&&t.dataset.jpick){ u.jPick=u.jPick||{}; u.jPick[t.dataset.jpick]=t.checked; render(); return; }
  if(t.id==='jsel-all'){ u.jSel=u.jSel||{}; joinReqs().filter(q=>q.status==='approved').forEach(q=>u.jSel[q.id]=t.checked); render(); return; }
  if(t.dataset.org){ const o=t.dataset.org, a=activeOrgs().filter(x=>x!==o); if(t.checked) a.push(o); S.activeOrgs=ORGS.filter(x=>a.includes(x)); save(); render(); toast(t.checked?`${orgShort(o)}를 참여 대학에 넣었습니다`:`${orgShort(o)}를 참여 대학에서 뺐습니다`); return; }
  if(t.dataset.trd){ const k=t.dataset.trd; S.ui.trDraft={...(S.ui.trDraft||{}),[k]:k==='need'?(t.value===''?'':+t.value):t.value.trim()}; render(); return; }
  if(t.dataset.ts){ const id=t.dataset.ts, Z=tsSet(), v=t.type==='number'?(t.value===''?'':+t.value):t.value.trim();
    if(id.startsWith('ts-')) Z.train[{'ts-from':'from','ts-to':'to','ts-course':'course','ts-need':'need'}[id]]=v; else { const [g0,k]=id.split('-'); ({w:Z.w,p:Z.pen,g:Z.grade})[g0][k]=v; }
    S.tScore=Z; render(); return; }
  if(t.dataset.cmp){ (S.ui.cmpSel=S.ui.cmpSel||{})[t.dataset.cmp]=t.checked; render(); return; }
  if(t.id==='candByScore'){ S.ui.candByScore=t.checked; render(); return; }
  if(t.id==='pcfile'){ const f=t.files[0]; t.value=''; if(f) f.arrayBuffer().then(b=>{ try{ S.ui.pcPend=/\.hwpx?$/i.test(f.name)?hwpPcParse(b,f.name):pcParse(b,f.name); S.ui.pcDrop=false; }catch(err){ toast(err.message); } render(); }); return; }
  if(t.id==='pc-drop'){ S.ui.pcDrop=t.checked; return; }
  if(t.id==='trfile'||t.id==='trfile2'){ const f=t.files[0]; t.value=''; if(f) f.arrayBuffer().then(b=>{ try{ S.ui.trPend=trParse(b,f.name); }catch(err){ toast(err.message); } render(); }); return; }
  if(t.dataset.sujob){ asstSignupRead(); S.ui.tSignup.job=t.value; render(); return; }
  if(t.id==='sa-y'){ (S.ui.sAdd=S.ui.sAdd||{...vacNext(),sem:false}).y=+t.value; render(); return; }
  if(t.dataset.area1||t.dataset.area2){ const k=t.dataset.area1||t.dataset.area2, inp=document.getElementById(k+'-area'), s2=document.getElementById(k+'-area2');
    if(t.dataset.area1){ const v=t.value, etc=v==='__etc'; if(inp){ inp.hidden=!etc; if(etc) inp.focus(); } if(s2){ s2.hidden=etc; s2.innerHTML=area2Opts(etc?'':v,''); } }
    const o=k==='c'?contactOf(S.ui.school):k==='jf'?(S.ui.jf=S.ui.jf||{}):null; if(o){ const a=areaRead(k); o.area=a.area; o.areaEtc=a.areaEtc; delete o.example; if(k==='c') save(); } return; }
  if(t.dataset.jf&&(t.type==='radio'||t.type==='checkbox')){ (u.jf=u.jf||{})[t.dataset.jf]=t.type==='checkbox'?t.checked:t.value; render(); return; }
  if(t.dataset.jf==='school'){ (u.jf=u.jf||{}).school=t.value; render(); return; }
  if(t.dataset.jf||t.dataset.jm||t.dataset.rm) return;
  if(t.dataset.rmsel!=null){ (u.rmSel=u.rmSel||{})[t.dataset.rmsel]=t.checked; render(); return; }
  if(t.dataset.rmall!=null){ u.rmSel=u.rmSel||{}; resultSchools().ready.forEach(x=>u.rmSel[x.school]=t.checked); render(); return; }
  if(t.id==='plan-file'){ const f=t.files[0]; t.value=''; if(f) planRead(f); return; }
  if(t.dataset.pctitle!=null){ const x=pcCtx(); if(x&&planCan(x.o)) pcTitleSet(x.c,t); return; }
  if(t.id==='plan-prog'){ S.ui.pcCls=''; S.ui.pcAsk=null; S.ui.pcResetAsk=false; S.ui.planP=t.value; S.ui.planO=''; S.ui.planPend=null; S.ui.planAsk=null; S.ui.planView=false; S.ui.planOwnPick=''; render(); return; }
  if(t.dataset.planup!=null){ const f=t.files[0]; t.value=''; if(f) planUpload(+t.dataset.planup,f); return; }
  if(t.id&&t.id.startsWith('cancel-ok-')){ const b=document.querySelector(`[data-act=cancelrow][data-id="${t.id.slice(10)}"]`); if(b) b.disabled=!t.checked; return; }
  if(t.classList&&t.classList.contains('aachk')){ const id=t.id.slice(3), ok=[...document.querySelectorAll('.aachk')].every(x=>x.checked); const b=document.querySelector(`[data-act=apply][data-id="${id}"]`); if(b) b.disabled=!ok; const h=document.getElementById('aa-hint'); if(h) h.style.visibility=ok?'hidden':'visible'; return; }
  if(t.id==='tf-sort'||t.id==='tf-from'||t.id==='tf-to'||t.dataset.tflag){ const f=tF(); if(t.dataset.tflag) f[t.dataset.tflag]=t.checked; else f[{'tf-sort':'sort','tf-from':'from','tf-to':'to'}[t.id]]=t.value; render(); return; }
  if(t.id==='tplfile'){ const f=t.files[0]; t.value=''; if(f) doTplExport(f); return; }
  if(t.id==='opstpl'){ const f=t.files[0]; t.value=''; if(f) opsSheetExport(f); return; }
  if(t.id==='foundtpl'){ const f=t.files[0]; t.value=''; if(f) foundExport(f); return; }
  if(t.id==='opsall'){ S.ui.opsAll=t.checked; render(); return; }
  if(t.id==='seasonSel'){ S.ui.ctxOpen=false; seasonGo(t.value); return; }
  if(t.id==='bizSel'){ if(!opsLeaveOk()){ t.value=curBiz(); return; } S.ui.ctxOpen=false; S.ui.opsBiz=null; bizGo(t.value); return; }
  if(t.id==='oo-org'){ S.ui.orOrg=t.value; render(); return; }
  if(t.id==='up'){ const f=t.files[0]; t.value=''; if(!f) return; f.arrayBuffer().then(b=>{ try{ u.pending=parseUpload(b,f.name,scopeOut()); if(noScope()&&u.pending) u.pending.mixed=true; }catch(err){ toast(err.message); } render(); }); return; }
  if(t.dataset.assel!=null){ (u.asSel=u.asSel||{})[t.dataset.assel]=t.checked; render(); return; }
  if(t.dataset.asall!=null){ const m={...(u.asSel||{})}; asList().forEach(r=>{ if(t.checked) m[r.id]=true; else delete m[r.id]; }); u.asSel=m; render(); return; }
  if(t.dataset.afsel!=null){ (u.afSel=u.afSel||{})[t.dataset.afsel]=t.checked; render(); return; }
  if(t.dataset.spsel!=null){ (u.spSel=u.spSel||{})[t.dataset.spsel]=t.checked; render(); return; }
  if(t.dataset.spall!=null){ u.spSel={}; spReady().forEach(r=>u.spSel[r.id]=t.checked); render(); return; }
  if(t.dataset.afall!=null){ u.afSel={}; afReady().forEach(r=>u.afSel[r.id]=t.checked); render(); return; }
  if(t.id==='extup'){ const f=t.files[0]; t.value=''; if(f) f.arrayBuffer().then(b=>{ try{ u.extPending=extParse(b,f.name); if(!u.extPending.rows.length) toast('타대학 학급을 찾지 못했습니다. 운영현황 양식(학교명·프로그램명 머리글)인지 확인해 주세요'); }catch(err){ toast('파일을 읽지 못했습니다: '+err.message); } render(); }); return; }
  if(t.id==='uopen'){ u.uOpen=t.checked; render(); return; }
  if(t.id==='morg'){ u.morg=t.value; render(); return; }
  if(t.id==='spname'){ u.spNameOnly=t.checked; return; }
  if(t.id==='spnokakao'){ u.spNoKakao=t.checked; render(); return; }
  if((t.id&&t.id.startsWith('ie-'))||t.dataset.ief!=null) return; /* 강사 수정 칸: 저장 버튼을 누를 때 읽음 */
  if(t.id==='idb-def'){ S.ui.idbDef=t.value; return; }
  if(t.id==='vm-val'&&S.ui.vm){ S.ui.vm.val=t.value.trim(); return; }
  if(S.ui.vm&&(t.dataset.vmpick!=null||t.dataset.vmadd!=null||t.dataset.vmok!=null)){ const r=S.ui.vm.rows[+(t.dataset.vmpick??t.dataset.vmadd??t.dataset.vmok)]; if(r){ if(t.dataset.vmpick!=null){ r.tid=t.value; r.ok=!!t.value; } else if(t.dataset.vmadd!=null) r.add=t.value; else r.ok=t.checked; } render(); return; }
  if(t.dataset.rg2){ const s2=document.getElementById(t.dataset.rg2); if(s2) s2.innerHTML=rg2Opts(t.value,''); return; }
  if(['if-vendor','if-role','if-region','if-field','if-kind','if-pin'].includes(t.id)){ S.ui.if={...(S.ui.if||{}),[t.id.slice(3)]:t.value}; render(); return; }
  if(t.id==='mts'){ S.ui.mts=t.value; render(); return; }
  if(t.dataset&&t.dataset.cack){ const c=contactOf(S.ui.school), b=curBiz(), A={...(c.costAck||{})}; A[b]={...(A[b]||{}),[t.dataset.cack]:t.checked,at:now()}; c.costAck=A; save(); render(); const f=t.id&&document.getElementById(t.id); if(f) f.focus({preventScroll:true}); return; }
  if(t.dataset&&t.dataset.trc!=null&&S.ui.trPend){ const P=S.ui.trPend; P.cmap={...(P.cmap||{}),[t.dataset.trc]:t.value}; return; }   /* 다시 그리지 않음: 목록 스크롤 · 순서를 그대로 두고 값만 기억(반영할 때 씀) */
  if(t.dataset&&t.dataset.adj&&S.ui.adj){ const d=S.ui.adj.d[t.dataset.adj]=S.ui.adj.d[t.dataset.adj]||{}; d[t.dataset.k]=t.value; renderLayer(); return; }
  if(t.id==='adj-why'&&S.ui.adj){ S.ui.adj.why=t.value; return; }
  if(t.id==='aw-kind'){ S.ui.awKind=t.value; S.ui.awDraft=null; render(); return; }
  if(t.dataset&&(t.dataset.otd||t.dataset.oto)){ const c=JSON.parse(JSON.stringify(orgTabsCfg())); c.def=c.def||{}; c.orgs=c.orgs||{};
    /* 접속 승인(joinadm)은 운영현황 안으로 들어가 메뉴가 없어짐: 운영현황(board) 설정을 그대로 따라감(서버도 joinadm 값으로 접속 승인 자료를 보내므로 함께 저장) */
    const mir=(m,k,v)=>{ if(k!=='board') return; if(v===undefined) delete m.joinadm; else m.joinadm=v; };
    if(t.dataset.otd){ c.def[t.dataset.otd]=t.checked; mir(c.def,t.dataset.otd,t.checked); } else { const o=t.dataset.oto, k=t.dataset.otk; c.orgs[o]=c.orgs[o]||{}; if(t.value===''){ delete c.orgs[o][k]; mir(c.orgs[o],k,undefined); } else { c.orgs[o][k]=t.value==='on'; mir(c.orgs[o],k,t.value==='on'); } }
    S.orgTabs=c; toast('타대학 공개 메뉴를 바꿨습니다 · 저장 중…'); render(); return; }
  if(t.id==='as-ts'){ S.ui.asTs=t.value; render(); return; }
  if(t.id==='if-sort2'){ const [k,d]=t.value.split('|'); S.ui.isort=k; S.ui.idir=d==='desc'?'desc':'asc'; render(); return; }
  if(t.id==='fborg'){ u.orgs=t.value?[t.value]:[]; u.bprog=''; } else if(t.id==='fbprob') u.probOnly=!!t.value; else if(t.id==='fmorg') u.morgs=t.value?[t.value]:[]; else if(t.id==='fmrg') u.mrg=t.value; else if(t.id==='foprg') u.oprg=t.value; else if(t.id==='fbrg') u.brg=t.value; else if(t.id==='fmst') u.mst=t.value; else if(t.id==='fiflag') u.if={...(u.if||{}),flag:t.value}; else if(t.id==='fkitflag') u.kitF={...(u.kitF||{}),flag:t.value}; else if(t.id==='fbprog') u.bprog=t.value; else if(t.id==='fsort'){ u.bsort=t.value; u.bdir=BSORT_DESC0.includes(t.value)?'desc':'asc'; } else if(t.id==='fregion') u.region=t.value; else if(t.id==='fprob') u.probOnly=t.checked; else if(t.id==='showWait') u.showWait=t.checked; else if(t.id==='onlyApps') u.onlyApps=t.checked; else if(t.id==='allCands') u.allCands=t.checked;
  else if(t.dataset.c&&(t.type==='radio'||t.type==='checkbox')){ const c=contactOf(u.school), k=t.dataset.c;
    if(k==='kakao'){ c.kakao=t.checked; c.kakaoAt=t.checked?now():''; delete c.kakaoBy; }
    else if(k==='orAgree'){ c.orAgree=t.checked?now():''; }
    else { c[k]=t.value; if(k==='consent'){ c.consentAt=now(); if(t.value==='no'){ c.name=''; c.mobile=''; c.email=''; c.share=''; } } }
    delete c.example; }
  else if(t.dataset.season!=null){ S.seasons[+t.dataset.season].link=t.value.trim(); }
  else if(t.dataset.seasonOut!=null){ S.seasons[+t.dataset.seasonOut].linkOut=t.value.trim(); }
  else if(t.id==='curSeason') S.season=t.value;
  else if(t.id==='retention') S.retention=t.value;
  else if(t.id==='recruitLink') S.recruitLink=t.value.trim()||RECRUIT_LINK;
  else if(t.dataset.treg&&S.ui.tReg){ S.ui.tReg[t.dataset.treg]=t.value; return; }
  else if(t.dataset.tregp&&S.ui.tReg){ const k=t.dataset.tregp, g=S.ui.tReg; g.progs=t.checked?[...new Set([...g.progs,k])]:g.progs.filter(x=>x!==k); return; }
  else if(t.dataset.tregc&&S.ui.tReg){ S.ui.tReg[t.dataset.tregc]=t.checked; return; }
  else if(t.id==='vmf'){ const f=t.files[0]; if(!f) return; f.arrayBuffer().then(b=>{ try{ u.vm={file:f.name,val:'',rows:vmBuild(parseNameList(b))}; }catch(err){ toast(err.message); } render(); }); t.value=''; return; }
  else if(t.id==='idb'){ const f=t.files[0]; if(!f) return; f.arrayBuffer().then(b=>{ try{ const r=parseInstDb(b); u.idbPending={file:f.name,...r}; }catch(err){ toast(err.message); } render(); }); return; }
  else if(t.dataset.ne!=null){ const x=R(u.drawer), o=decodeURIComponent(t.dataset.ne), v=t.value.trim(), ed=noteEd(x);
    if(!v){ if(!ed.hidden.includes(o)) ed.hidden.push(o); delete ed.replace[o]; } else if(v===o) delete ed.replace[o]; else ed.replace[o]=v; }
  else if(t.dataset.na!=null){ const x=R(u.drawer), ed=noteEd(x); if(ed.added[+t.dataset.na]) ed.added[+t.dataset.na].text=t.value; return; }
  else if(t.dataset.ed&&S.ui.edit){ S.ui.edit[t.dataset.ed]=t.value; edSumUpd(); return; }
  else if(t.dataset.edday&&S.ui.edit){ const d=+t.dataset.edday, e=S.ui.edit; e.days=t.checked?[...new Set([...e.days,d])]:e.days.filter(x=>x!==d); edSumUpd(); return; }
  else if(t.dataset.edreq&&S.ui.edit){ S.ui.edit.req[t.dataset.edreq]=t.checked; edSumUpd(); return; }
  else if(t.id==='pickSchool'){ u.school=t.value; u.ask=''; u.justSubmitted=''; u.offAsk=null; }
  else if(t.id==='pickTeacher') u.teacher=t.value;
  else if(t.id==='xextra') u.extra=t.checked;
  else if(t.dataset.xabBiz!=null){ const X=S.ui.xab; X.biz[t.dataset.xabBiz]=t.checked; }
  else if(t.dataset.xabMode){ S.ui.xab.mode=t.dataset.xabMode; }
  else if(t.dataset.xscope){ u.xscope=t.dataset.xscope; if(u.xscope==='school'&&!u.xschool) u.xschool=[...new Set(myRows().map(r=>r.school))].sort((a,b)=>a.localeCompare(b,'ko'))[0]; }
  else if(t.id==='xschool') u.xschool=t.value;
  else if(r&&t.dataset.cx!=null){ r.sc.cx={...(r.sc.cx||{}),[t.dataset.cx]:t.value}; }
  else if(r&&t.dataset.orc!=null){ r.sc.orc={...(r.sc.orc||{}),[t.dataset.orc]:t.value}; }
  else if(r&&t.dataset.cond){ r.cond[t.dataset.cond]={...(r.cond[t.dataset.cond]||{}),ans:t.value}; if(t.value==='no') r.cond[t.dataset.cond].qty=''; }
  else if(r&&t.dataset.ack){ r.cond[t.dataset.ack]={ans:t.checked?'yes':''}; }
  else if(r&&t.dataset.condq){ r.cond[t.dataset.condq]={...(r.cond[t.dataset.condq]||{}),qty:t.value}; }
  else if(r&&t.dataset.ver){ r.verified[t.dataset.ver]=t.checked; }
  else if(r&&t.dataset.sch){ const k=t.dataset.sch; if(k==='start'||k==='end'){ r[k]=t.value; r.edited.date=true; rowRedays(r); } else { const m=toMin(t.value); if(m!=null){ r[k]=m; r.edited.time=true; } } }
  else if(r&&t.dataset.dow){ const d=+t.dataset.dow; r.days=t.type==='radio'?[d]:t.checked?[...new Set([...r.days,d])].sort():r.days.filter(x=>x!==d); r.edited.days=true; rowRedays(r); }
  else if(t.dataset.gf&&t.dataset.gf!=='gk'){ return; }   /* 혼합학년 숫자 칸: 입력 때 이미 저장. 여기서 다시 그리면 옆 칸을 누른 것이 사라짐 */
  else if(r&&t.dataset.g&&t.dataset.g!=='gk'){ save(); return; }
  else if(t.dataset.gf){ const d=((S.ui.fill=S.ui.fill||{})[t.dataset.r]=S.ui.fill[t.dataset.r]||{}), k=t.dataset.gf; d[k]=k==='gk'?t.value:String(t.value).replace(/[^1-6]/g,'').slice(-1); if(k==='gk'&&t.value!=='mix'){ d.ga=''; d.gb=''; } }
  else if(r&&t.dataset.g){ const k=t.dataset.g; r.sc[k]=k==='gk'?t.value:String(t.value).replace(/[^1-6]/g,'').slice(-1); if(k==='gk'&&t.value!=='mix'){ r.sc.ga=''; r.sc.gb=''; } gradeApply(r); }
  else if(r&&t.dataset.f){ r.sc[t.dataset.f]=t.value; }
  else if(r&&t.dataset.q){ r.sc.req[t.dataset.q]=t.checked; }
  else if(t.dataset.p){ const p=S.programs[+t.dataset.p]; p[t.dataset.pf]=t.dataset.pf==='cap'?(t.value===''?'':+t.value):t.value; }
  else if(t.dataset.ce){ const p=curProg(), c=p&&p.conds.find(x=>x.id===t.dataset.ce); if(!c) return; c[t.dataset.cf]=t.type==='checkbox'?t.checked:t.value; afterCondChange(p); }
  else if(t.id&&t.id.startsWith('d-')&&!['d-newprog','d-newreason','d-msg'].includes(t.id)){ const x=R(u.drawer); if(!x) return;
    if(t.id==='d-status'){ if(t.value!=='cancel'&&t.value!==x.status&&!confirm(`상태를 「${ST[x.status][0]}」에서 「${ST[t.value][0]}」(으)로 직접 바꿀까요?\n단계 순서를 건너뛰어 바뀝니다.`)){ t.value=x.status; return; } S.ui.dMore=''; if(t.value==='cancel'&&x.status!=='cancel'){ S.ui.cancelAsk=x.id; toast('아래 확인 문항을 체크하고 「운영 취소 확정」을 눌러 주세요'); } else x.status=t.value; } else if(t.id==='d-perday') x.perDay=Math.max(1,+t.value||1);
    else if(t.id==='d-org'){ x.org=t.value; toast(`운영 대학을 ${orgShort(t.value)}(으)로 바꿨습니다`); } else if(t.id==='d-memo') x.memo=t.value; }
  else return;
  render();
});
window.addEventListener('hashchange',render);
/* 왼쪽 메뉴(11.395)와 화면 안 메뉴(운영 점검 · 기준정보)로 옮겨 다닌 것도 브라우저 뒤로가기로 돌아가게: 주소는 그대로 두고 기록만 쌓음 */
const curHash=()=>{ try{ return window.location['hash']||'#'; }catch(e){ return '#'; } };
function subNavPush(next){ if(locOn()) return;   /* 관리자 화면(깃허브 페이지)은 화면 주소(073)가 주소와 함께 기록을 쌓음 */
  try{ const h=curHash(), cur={csTab:S.ui.csTab||'',setTab:S.ui.setTab||'',view:route()}; const st=history.state||{}; if(!st.sub) history.replaceState({...st,sub:1,h,...cur},'',h); history.pushState({sub:1,h,...cur,...next},'',h); }catch(e){} }
window.addEventListener('popstate',e=>{ const st=e.state; if(!st||!st.sub||st.h!==curHash()) return; if(st.view&&st.view!==route()) goView(st.view); if(st.csTab!=null) S.ui.csTab=st.csTab||S.ui.csTab; if(st.setTab) S.ui.setTab=st.setTab; render(); window.scrollTo({top:0}); });
/* 강사 로그인 비밀번호 오류 안내(11.419): 다시 입력하기 시작하면 지움 */
document.addEventListener('input',e=>{ if(!S.ui.tlErr||!e.target||!/^tl-(name|phone|pin)$/.test(e.target.id)) return; S.ui.tlErr=null; const x=document.getElementById('tl-err'); if(x) x.remove(); const p=document.getElementById('tl-pin'); if(p){ p.removeAttribute('aria-invalid'); p.removeAttribute('aria-describedby'); } });
document.addEventListener('keydown',e=>{ const tsh=document.querySelector('.ta-sh .ta-shp');   /* 11.475 휴대폰 조건 창: Esc로 닫기 · Tab은 창 안에서만 */
  if(tsh&&e.key==='Escape'){ e.preventDefault(); const x=tsh.querySelector('.ta-shx'); if(x) x.click(); return; }
  if(tsh&&e.key==='Tab'){ const L=[...tsh.querySelectorAll('button:not([disabled]),input')].filter(x=>x.offsetParent); if(L.length){ const a=L[0], z=L[L.length-1]; if(!tsh.contains(document.activeElement)){ e.preventDefault(); a.focus(); } else if(e.shiftKey&&document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } } }
  if(e.target&&e.target.classList&&e.target.classList.contains('tbz-t')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){ const L=[...document.querySelectorAll('.tbz-t')], i=L.indexOf(e.target), k=e.key, n=k==='Home'?0:k==='End'?L.length-1:(i+(k==='ArrowRight'?1:-1)+L.length)%L.length; e.preventDefault(); const v=L[n].dataset.v; L[n].click(); setTimeout(()=>{ const b=document.querySelector(`.tbz-t[data-v="${v}"]`); if(b) b.focus(); },0); return; }
  if(e.key==='Enter'&&e.target&&/^tl-(name|phone|pin|pin2)$/.test(e.target.id)&&!e.isComposing){ e.preventDefault(); const b=document.querySelector(e.target.id==='tl-pin2'?'[data-act=tpinset]':'[data-act=tlogin]'); if(b) b.click(); return; }
  if(e.key==='Escape'&&document.querySelector('.ov')){ if(S.ui.drawer&&dDirty()&&!confirm('고치던 내용이 저장되지 않았습니다. 창을 닫을까요?')) return; S.ui.dMore=''; S.ui.rLayer=null; S.ui.jLayer=null; S.ui.drawer=''; S.ui.tDetail=''; S.ui.tCompare=false; document.getElementById('layer').innerHTML=''; save(); } });

if(!load()){ freshState(); demoSeed(); }
S.ui.pending=null; S.ui.drawer=''; S.ui.delAsk='';
if(!S.ops) S.ops={...DEFAULT_OPS}; if(S.ops.chat==null) S.ops.chat=DEFAULT_OPS.chat;
if(!S.recruitLink) S.recruitLink=RECRUIT_LINK; S.ui.tReg=null;
S.programs.forEach(p=>p.conds.forEach(c=>{ if(c.kind==='rule'&&c.note==null) c.note=RULE2_NOTE; }));
/* 시연: 명단에 이메일·분야가 빠진 예시 강사 */
S.instructors.forEach(t=>{ if(t.example&&t.id!=='t-info'&&t.pin==null&&t.hasPin==null) t.pin='123456'; });
if(S.instructors.some(t=>t.example)&&!S.instructors.some(t=>t.id==='t-info')) S.instructors.push({id:'t-info',name:'한소망',phone:'010-2000-0099',email:'',region:'아산',progs:[],senior:false,example:true});
if(S.seasons){ const w=S.seasons.find(x=>x.k==='2026-w'); if(w&&!w.link) w.link=WINTER_LINK; }
/* 이전 버전에서 나눈 학급 표시 복구 */
S.rows.forEach(x=>{ if(!x.splitFrom&&!/^r\d+$/.test(x.id)){ const o=S.rows.find(y=>/^r\d+$/.test(y.id)&&y.school===x.school&&y.origProg===x.origProg); if(o) x.splitFrom=o.id; } });
render();
