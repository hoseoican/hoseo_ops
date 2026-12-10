#!/usr/bin/env python3
"""화면 조각(함수)이 그리기만 하는지 대강 살핌: 주어진 함수에서 불리는 함수들을 따라가며, 자료를 바꾸거나 서버를 부르는 흔적이 있는 함수를 보여 준다.
   python3 purity.py <함수 이름…>   (정규식 기반이라 후보만 추려 줌 → 사람이 확인)"""
import glob, re, sys
src={}
for f in sorted(glob.glob(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/parts/*.js')): src[f.split('/')[-1]]=open(f,encoding='utf-8').read()
defs={}
for fn,s in src.items():
    lines=s.split('\n')
    idx=[(i,m.group(1) or m.group(2)) for i,l in enumerate(lines) for m in [re.match(r'(?:async )?function\*? ([A-Za-z_$][\w$]*)|(?:const|let|var) ([A-Za-z_$][\w$]*)\s*=',l)] if m]
    for j,(i,name) in enumerate(idx):
        end=idx[j+1][0] if j+1<len(idx) else len(lines)
        defs[name]=(fn,i+1,'\n'.join(lines[i:end]))
BAD=[('서버 호출',r'\brun\('),('타이머',r'\bsetTimeout\(|\bsetInterval\('),('저장소 쓰기',r'localStorage\.setItem|sessionStorage\.setItem'),('S.* 대입',r'\bS\.[A-Za-z_$][\w$.\[\]\'"]*\s*(?:=(?!=)|\+=|-=|\|\|=)'),('U/u.* 대입',r'\b[Uu]\.[A-Za-z_$][\w$.]*\s*(?:=(?!=)|\+=|\|\|=)'),('delete',r'\bdelete [A-Za-z_$]'),('render()',r'\brender\(\)|bgRender\('),('toast',r'\btoast\(')]
def closure(roots):
    seen=[]; todo=list(roots)
    while todo:
        n=todo.pop()
        if n in seen or n not in defs: continue
        seen.append(n)
        body=defs[n][2]
        for m in set(re.findall(r'\b([A-Za-z_$][\w$]*)\s*\(',body)):
            if m in defs and m not in seen: todo.append(m)
        for m in set(re.findall(r'\b([A-Z][A-Z0-9_]{2,})\b',body)):
            if m in defs and m not in seen: todo.append(m)
    return seen
C=closure(sys.argv[1:]); print(len(C),'functions reachable')
for n in sorted(C):
    fn,ln,body=defs[n]; hits=[(k,re.findall(p,body)[:3]) for k,p in BAD if re.search(p,body)]
    if hits: print(f'  {n} ({fn[:3]}:{ln}) → '+'; '.join(f"{k} {[h[:40] for h in v]}" for k,v in hits))
