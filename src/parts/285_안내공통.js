/* ===== 안내 화면 공통 틀: 기관 안내 · 강사 배치 안내 · 미배치 안내가 같은 자리에 같은 버튼 =====
   A줄: 보낼 방법 · (오른쪽) 문구 수정 → 엑셀 → 선택 n 보내기
   문구 창: A줄 바로 밑에 붙어서 열림(버튼은 위 꺾쇠 · 테두리 색)
   B줄: 거르기 칩(전체 · 안내 전 · 확인 대기 · 확인함) · 찾기 · 선택 n · 안내할 곳만 / 모두 / 해제
   「확인 대기」를 고르면 A줄이 재안내용(재안내 문구 수정 · 재안내 엑셀 · 선택 n 재안내 보내기)으로 바뀜 */
const ntBar = (how,edit,xls,send,lead) => `<div class="ntbar">${lead||''}${how?`<span class="small muted">보낼 방법</span>${how}`:''}<span style="flex:1"></span>${edit||''}${xls||''}${send||''}</div>`;   /* lead: 왼쪽 끝에 둘 것(선택 요약 등) */
const ntEditBtn = (act,on,label,extra) => `<button class="btn sm ntedit ${on?'on':''}" data-act="${act}" ${extra||''} aria-expanded="${on}">${label} ${ico('chev',(on)?'up':'')}</button>`;
const ntEd = html => html?`<div class="nted">${html}</div>`:'';
const ntFl = (chips,q,sel) => `<div class="ntfl">${chips}<span style="flex:1"></span>${q||''}${sel||''}</div>`;
const ntQ = (id,v,ph) => `<input id="${id}" class="fq" style="max-width:170px;height:30px" placeholder="${esc(ph)}" value="${esc(v||'')}" aria-label="${esc(ph)}">`;
const ntChip = (act,attrs,on,lab,n,cls) => `<button class="fchip ${on?'on':''} ${cls||''}" data-act="${act}" ${attrs}>${lab} <em>${n}</em></button>`;
const ntSel = (n,unit,links) => `<span class="small">선택 <b>${n}</b>${unit}</span>${links}`;
const ntPri = html => String(html||'').replace('class="btn sm"','class="btn sm pri"');
const ntHow = (opts,cur,act) => `<span class="seg">${opts.map(([v,l])=>`<button class="${cur===v?'on':''}" ${act?`data-act="${act}" data-v="${v}"`:'disabled'}>${l}</button>`).join('')}</span>`;
