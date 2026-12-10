#!/usr/bin/env python3
"""화면이 부르는 서버 함수가 서버의 웹 호출 허용 목록(RPC_FNS_)에 모두 들어 있는지 확인.

깃허브 페이지(app.html)는 서버를 doPost 로 부르고, doPost 는 RPC_FNS_ 에 적힌 함수만 실행한다.
서버에 함수를 새로 만들고 목록에 넣지 않으면 앱스 스크립트 안에서는 되는데 페이지에서는 「알 수 없는 요청입니다」가 된다
(2026.12.09-3 의 외부 연수 함수 5개가 그렇게 빠져 있었음).

쓰는 법:  python3 check_rpc.py <운영관리_Code.gs 경로>
  - 서버 파일은 깃에 올리지 않으므로 경로를 직접 넘긴다.
  - 화면 소스(parts/*.js, App.html, shim.html)에 따옴표로 적힌 이름 가운데 서버의 공개 함수(이름이 _ 로 끝나지 않는 최상위 함수) 이름과 같은 것을 「화면이 부르는 함수」로 본다.
"""
import glob, io, os, re, sys

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    here = os.path.dirname(os.path.abspath(__file__))
    srv = io.open(sys.argv[1], encoding='utf-8').read()
    m = re.search(r"var RPC_FNS_ = '([^']*)'", srv)
    if not m:
        sys.exit('서버 파일에서 RPC_FNS_ 를 찾지 못했습니다')
    rpc = set(m.group(1).split())
    # 편집기에서 직접 돌리는 함수 · 웹앱 진입 함수는 화면이 부르지 않음(화면의 탭 이름 'setup' 과 이름만 같음)
    editor_only = {'doGet', 'doPost', 'setup', 'checkSheets', 'fixOrgActors', 'makeAdminLink', 'resetAdminPassword', 'testDrive'}
    public = set(re.findall(r'^function ([A-Za-z][A-Za-z0-9]*)\(', srv, re.M)) - editor_only
    client = ''
    for f in sorted(glob.glob(os.path.join(here, 'parts', '*.js'))) + [os.path.join(here, 'App.html'), os.path.join(here, 'shim.html')]:
        client += io.open(f, encoding='utf-8').read() + '\n'
    quoted = set(re.findall(r"""['"]([A-Za-z][A-Za-z0-9]{3,})['"]""", client))
    called = quoted & public
    missing = sorted(called - rpc)
    ghost = sorted(n for n in rpc if n not in public)
    print('서버 공개 함수 %d개 · 허용 목록 %d개 · 화면이 부르는 함수 %d개' % (len(public), len(rpc), len(called)))
    if ghost:
        print('허용 목록에는 있는데 서버에 없는 함수: ' + ', '.join(ghost))
    if missing:
        print('화면이 부르는데 허용 목록(RPC_FNS_)에 없는 함수: ' + ', '.join(missing))
        sys.exit(1)
    print('빠진 함수 없음')

if __name__ == '__main__':
    main()
