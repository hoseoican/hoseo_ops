#!/usr/bin/env python3
"""화면 만들기: src/ 의 원본으로 저장소 맨 위 app.html(운영 관리 화면)과 index.html(메인 페이지)을 만든다.
   python3 src/build.py
 1) to_gas.py : parts/(화면 원본 조각, 번호 순서로 이어 붙임) + data.json → Lib.html(화면 코드) · Styles.html(디자인)
    같은 이름의 함수가 두 번 선언돼 있으면 여기서 멈춤
 2) App.html(껍데기)에 둘을 넣고, 앱스 스크립트 표시를 없애고, 서버 호출을 config.js 의 OPS_API 로 보내게 바꿈
"""
import os, re, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
tmp = tempfile.mkdtemp()
if subprocess.run([sys.executable, 'to_gas.py'], cwd=HERE, env=dict(os.environ, GAS_OUT=tmp), stdout=subprocess.DEVNULL).returncode: sys.exit('화면을 만들지 못했습니다 (위 안내 확인)')
lib = open(os.path.join(tmp, 'Lib.html'), encoding='utf-8').read()
if '//' in lib: sys.exit('Lib.html 에 // 가 남아 있습니다 (to_gas.py 확인)')
rd = lambda p: open(p, encoding='utf-8').read()
_lv = re.search(r"LIB_VER = '([\d.]+)'", lib); _av = re.search(r"const APP_VER = '([\d.]+)'", rd(os.path.join(HERE, 'App.html')))
if not _lv or not _av or _lv.group(1) != _av.group(1): sys.exit('버전이 다릅니다: Lib %s · App %s (parts/070 LIB_VER 와 App.html APP_VER 를 같이 올리세요)' % (_lv and _lv.group(1), _av and _av.group(1)))
SHIM = open(os.path.join(HERE, 'shim.html'), encoding='utf-8').read()
app = rd(os.path.join(HERE, 'App.html'))
app = app.replace("<?!= include('Styles') ?>", rd(os.path.join(tmp, 'Styles.html'))).replace("<?!= include('Lib') ?>", lib)
body = re.search(r'<body data-mode=.*?aname \?>">', app).group(0)
app = app.replace(body, '<body data-mode="teacher" data-token="" data-key="" data-link="" data-biz="" data-trole="" data-aname="">\n' + SHIM)
app = app.replace('<base target="_top">\n', '')
if '<?' in app: sys.exit('앱스 스크립트 표시(<? ?>)가 남아 있습니다')
open(os.path.join(ROOT, 'app.html'), 'w', encoding='utf-8').write(app)
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(rd(os.path.join(HERE, 'portal.html')))
# 새 버전 안내(11.389): 열려 있는 화면이 이 파일의 판 번호를 보고 「새 버전이 나왔습니다」를 띄움
open(os.path.join(ROOT, 'version.json'), 'w', encoding='utf-8').write('{"v":"%s"}\n' % _lv.group(1))
# 업데이트 이력(11.418): src/changes.json → 저장소 맨 위 changes.json. 지금 판의 이력이 없으면 만들지 않음(이력을 빠뜨리지 않게)
import json
_ch = json.loads(rd(os.path.join(HERE, 'changes.json')))
if not any(e.get('v') == _lv.group(1) and e.get('items') for e in _ch): sys.exit('changes.json 에 %s 판 업데이트 이력이 없습니다 (src/changes.json 맨 위에 적어 주세요)' % _lv.group(1))
for e in _ch:
    for x in e.get('items', []):
        if x.get('k') not in ('new', 'imp', 'fix') or not x.get('t') or not x.get('w'): sys.exit('changes.json %s 판 항목 모양이 맞지 않습니다: %s' % (e.get('v'), x))
open(os.path.join(ROOT, 'changes.json'), 'w', encoding='utf-8').write(json.dumps(_ch, ensure_ascii=False, separators=(',', ':')) + '\n')
print('app.html', len(app), '자 + index.html(메인)')
