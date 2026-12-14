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
print('app.html', len(app), '자 + index.html(메인)')
