import re, sys, json
src=open(__import__('os').environ.get('OPS_SERVER','운영관리_Code.gs'),encoding='utf-8').read()
lines=src.split('\n')
# top-level function ranges
starts=[(i,re.match(r'function ([A-Za-z_$][\w$]*)\(',l).group(1)) for i,l in enumerate(lines) if re.match(r'function ([A-Za-z_$][\w$]*)\(',l)]
funcs={}
for idx,(i,name) in enumerate(starts):
    j=starts[idx+1][0] if idx+1<len(starts) else len(lines)
    funcs[name]='\n'.join(lines[i:j])
PAT={'prop':r'PropertiesService','cache':r'CacheService','open':r'SpreadsheetApp\.open|SpreadsheetApp\.getActive','byName':r'\.getSheetByName\(','getValues':r'\.getValues\(|\.getValue\(|\.getDisplayValues\(','setValues':r'\.setValues\(|\.setValue\(|\.appendRow\(|\.deleteRow|\.insertSheet|\.clearContent|\.setFontWeight|\.setFrozenRows|\.hideColumns|\.insertColumn','lastRow':r'\.getLastRow\(|\.getLastColumn\(|\.getMaxColumns\(|\.getMaxRows\(','drive':r'DriveApp\.|\.getParents\(|\.getFiles|\.getFolders','lock':r'LockService','script':r'ScriptApp\.','mail':r'MailApp|GmailApp','fetch':r'UrlFetchApp','sheets':r'\.getSheets\('}
direct={n:{k:len(re.findall(p,b)) for k,p in PAT.items() if re.findall(p,b)} for n,b in funcs.items()}
calls={n:set(m for m in re.findall(r'\b([A-Za-z_$][\w$]*)\(',b) if m in funcs and m!=n) for n,b in funcs.items()}
json.dump({'direct':direct,'calls':{k:sorted(v) for k,v in calls.items()}},open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/svcmap.json','w'),ensure_ascii=False)
def show(name,depth=0,seen=None,maxd=3):
    seen=seen if seen is not None else set()
    d=direct.get(name,{})
    print('  '*depth+name+(' '+json.dumps(d) if d else '')+(' (…)' if name in seen else ''))
    if name in seen or depth>=maxd: return
    seen.add(name)
    for c in sorted(calls.get(name,[])):
        if direct.get(c) or any(direct.get(x) for x in calls.get(c,[])): show(c,depth+1,seen,maxd)
for n in sys.argv[1:]: show(n); print()
