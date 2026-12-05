/* ===== 계획안 4단계: 공개 (지금 운영 시기 · 학교 / 학교밖 따로) =====
   공개 = 학급 r.planPub = {d 계획안 내용, at, by}. 자동 저장으로 서버에 남고, 기관 화면 · 강사 화면(배치된 수업) · 배치 완료 메일 첨부에 쓰임
   공개 후 구성 · 차시표를 고치면 「수정됨」 → 「다시 공개」로 반영 (학교가 보는 내용이 모르게 바뀌지 않게) */
const pubSc = r => isOut(r)?'out':'in';
function pubComp(p,o,sc){ const s0=pcSaved(p,o,sc)||{}, c={...pcDef(),...JSON.parse(JSON.stringify(s0))}; ['grp','titles','cls'].forEach(k=>{ c[k]=c[k]||{}; }); return c; }
function pubD(r){ const p=prog(r.prog); if(!p||!p.key) return null; const o=orgOfRow(r); if(!o||o==='미지정') return null; const rec=planSrc(p,o).rec; if(!rec) return null;
  const c=pubComp(p,o,pubSc(r)); if(!pcOk(c,rec,r)) return null; return pcD(p,o,r,rec,c); }
const pubRows = sc => S.rows.filter(r=>r.status!=='cancel'&&pubSc(r)===sc);
function pubStat(sc){ const R=pubRows(sc), st={all:R.length,pub:0,ready:0,chg:0};
  R.forEach(r=>{ const d=pubD(r); if(d) st.ready++; if(r.planPub){ st.pub++; if(!d||JSON.stringify(d)!==JSON.stringify(r.planPub.d)) st.chg++; } }); return st; }
function pubBar(){ const U=S.ui; if(!pcCourse()){ planEngine().then(()=>render()).catch(()=>{}); return ''; }
  const can=!S.adminOrg, ask=U.pubAsk;
  const card=(sc,t)=>{ const s=pubStat(sc), on=s.pub>0;
    return `<div style="flex:1 1 280px;border:1px solid var(--line);border-radius:12px;padding:10px 12px"><div class="row between" style="align-items:center"><b>${t} 계획안</b>
      ${can?`<button type="button" data-act="pubask" data-v="${sc}" data-on="${on?0:1}" style="all:unset;cursor:pointer;display:flex;gap:6px;align-items:center"><span style="display:inline-block;width:38px;height:22px;border-radius:11px;background:${on?'#2e8b57':'var(--line)'};position:relative"><i style="position:absolute;top:3px;left:${on?'19px':'3px'};width:16px;height:16px;border-radius:50%;background:#fff"></i></span><span class="small">${on?'공개':'비공개'}</span></button>`:`<span class="small ${on?'lv-ok':'muted'}">${on?'공개':'비공개'}</span>`}</div>
      <div class="small muted" style="margin-top:4px">${on?`공개 ${s.pub}학급 · `:''}준비 ${s.ready} / 전체 ${s.all}학급${s.ready<s.all?' · 차시가 맞지 않거나 차시표가 없는 학급은 공개되지 않음':''}</div>
      ${on&&s.chg?`<div class="row between" style="align-items:center;margin-top:6px"><span class="small lv-warn">수정됨 ${s.chg}학급 · 다시 공개해야 반영됩니다</span>${can?`<button class="btn sm" data-act="pubask" data-v="${sc}" data-on="2">다시 공개</button>`:''}</div>`:''}
      ${ask&&ask.sc===sc?`<div class="notice small stack" style="gap:6px;margin:8px 0 0"><b>${ask.on===0?`${t} 계획안을 비공개로 바꿀까요?`:ask.on===2?`${t} 계획안을 지금 구성으로 다시 공개할까요?`:`${t} 계획안 ${s.ready}학급을 공개할까요?`}</b><span>${ask.on===0?'기관 · 강사 화면에서 계획안이 사라집니다. 이미 받은 파일은 그대로 남습니다.':'기관 화면과 배치된 강사 화면에서 바로 보이고, 배치 완료 메일에 첨부됩니다.'}</span><span class="row" style="gap:6px"><button class="btn sm ${ask.on===0?'danger':'pri'}" data-act="pubok" ${U.pubBusy?'disabled':''}>${U.pubBusy?'처리 중…':ask.on===0?'비공개로 변경':ask.on===2?'다시 공개':'공개'}</button><button class="btn sm" data-act="pubno">취소</button></span></div>`:''}</div>`; };
  return `<div class="stack" style="gap:6px"><div class="row" style="gap:6px;align-items:center"><b>${esc(season().name)} 계획안 공개</b>${qt(['학교 · 학교밖을 따로 공개','공개하면 기관 화면 · 배치된 강사 화면에서 받을 수 있고, 배치 완료 메일에 학급별 계획안이 첨부됨','공개 후 고친 내용은 「다시 공개」를 눌러야 반영','공개 · 비공개는 호서대(총괄)만 바꿀 수 있음'])}</div><div class="row" style="gap:10px;align-items:stretch">${card('in','학교')}${card('out','학교밖')}</div></div>`; }
function pubAct(a,el){ const U=S.ui;
  switch(a){
    case 'pubask': if(S.adminOrg) return false; U.pubAsk={sc:el.dataset.v,on:+el.dataset.on}; return true;
    case 'pubno': U.pubAsk=null; return true;
    case 'pubok': { const x=U.pubAsk; if(!x||S.adminOrg) return false; U.pubBusy=true; render();
      planEngine().then(()=>{ const R=pubRows(x.sc), at=new Date(Date.now()+324e5).toISOString().replace('T',' ').slice(0,19), by=S.adminName||'운영자'; let n=0, skip=0;
        R.forEach(r=>{ if(x.on===0){ if(r.planPub){ delete r.planPub; n++; } return; } const d=pubD(r); if(d){ r.planPub={d,at,by}; n++; } else { if(r.planPub) delete r.planPub; skip++; } });
        U.pubBusy=false; U.pubAsk=null; save(); render();
        toast(x.on===0?`${x.sc==='out'?'학교밖':'학교'} 계획안을 비공개로 바꿨습니다 (${n}학급)`:`${x.sc==='out'?'학교밖':'학교'} 계획안 ${n}학급을 공개했습니다${skip?` · 준비 안 된 ${skip}학급 제외`:''}`); })
       .catch(e=>{ U.pubBusy=false; render(); toast(e.message||String(e)); }); return false; }
    case 'plpubdl': { const r=S.rows.find(y=>y.id===el.dataset.id); if(!r||!r.planPub) return false; const nm=`${shortSch(r.school)}_${clsName(r)}_${(prog(r.prog)||{}).name||''}_계획안.hwp`.replace(/[\\/:*?"<>|]/g,'_');
      el.disabled=true; const t0=el.textContent; el.textContent='만드는 중…';
      planEngine().then(E=>E.build(r.planPub.d)).then(u=>saveBinaryBuf(u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength),nm,'계획안을 다운로드했습니다')).then(()=>{ try{ localStorage.setItem('plSeen:'+r.school,String(r.planPub.at)); }catch(_){} })
       .catch(e=>toast(e.message||String(e))).finally(()=>{ el.disabled=false; el.textContent=t0; if(S.ui.role==='school') render(); }); return false; }
  }
}
/* 기관 화면: 수업 계획안 */
function plSchNew(sch,rs){ const at=rs.filter(r=>r.planPub).map(r=>String(r.planPub.at)).sort().pop(); if(!at) return false; let s0=''; try{ s0=localStorage.getItem('plSeen:'+sch)||''; }catch(_){} return at>s0; }
function plSchPanel(sch,rs){ const L=rs.filter(r=>r.planPub&&r.status!=='cancel'); if(!L.length) return '';
  return `<div class="panel stack" id="plpanel" style="gap:8px"><div class="row between" style="align-items:center"><h3>수업 계획안 ${plSchNew(sch,rs)?'<span class="chip warn" style="font-size:12px">새 계획안</span>':''}</h3><span class="small muted">${L.length}개</span></div>
   ${L.map(r=>`<div class="row between" style="align-items:center;border-top:1px solid var(--line);padding-top:8px"><span><b>${esc((prog(r.prog)||{}).name||'')}</b> <span class="small muted">${esc(clsName(r))} · ${esc(String((r.planPub.d||{}).sessions||'').replace(/\s*\(.*$/,''))}</span></span><button class="btn sm" data-act="plpubdl" data-id="${r.id}">계획안 받기</button></div>`).join('')}</div>`; }
