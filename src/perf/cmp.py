#!/usr/bin/env python3
"""두 결과 폴더(snap.py)를 비교: 다르면 어디가 다른지 앞뒤 글자와 함께 보여 준다."""
import json, os, sys
A, B = sys.argv[1], sys.argv[2]
a = json.load(open(A + '/index.json')); b = json.load(open(B + '/index.json'))
keys = sorted(set(a) | set(b)); bad = [k for k in keys if a.get(k) != b.get(k)]
print(f'비교 {len(keys)}건 · 다름 {len(bad)}건')
for k in bad[:int(sys.argv[3]) if len(sys.argv) > 3 else 12]:
    fa, fb = f'{A}/{k}.html', f'{B}/{k}.html'
    if os.path.exists(fa) and os.path.exists(fb):
        x, y = open(fa, encoding='utf-8').read(), open(fb, encoding='utf-8').read(); i = 0; n = min(len(x), len(y))
        while i < n and x[i] == y[i]: i += 1
        print(f'  ✗ {k}: 길이 {len(x)} → {len(y)}, 첫 차이 위치 {i}\n     전: …{x[max(0,i-90):i+110]!r}\n     후: …{y[max(0,i-90):i+110]!r}')
    else: print(f'  ✗ {k}: {str(a.get(k))[:70]} → {str(b.get(k))[:70]}')
sys.exit(1 if bad else 0)
