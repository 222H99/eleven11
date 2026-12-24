#!/bin/bash
# 用法: ./release.sh v384r342
# 结构：站点只有一个入口 —— 根目录 index.html（完整应用）+ sw.js（正常 SW）+ assets/
set -e
V="$1"; [ -z "$V" ] && { echo "需要版本号，如 v384r342"; exit 1; }
cd "$(dirname "$0")"
python3 - "$V" <<'PY'
import re,sys,json
V=sys.argv[1]
p='index.html'; s=open(p,encoding='utf-8').read()
s2=re.sub(r'content="v\d+r\d+[a-z0-9]*"','content="'+V+'"',s,count=1)
assert s2!=s, 'index.html 里找不到 app-build'
open(p,'w',encoding='utf-8').write(s2)
w=open('sw.js',encoding='utf-8').read()
w2=re.sub(r'const E11_BUILD = "[^"]*"','const E11_BUILD = "2026-12-24'+V+'"',w,count=1)
assert w2!=w, 'sw.js 里找不到 E11_BUILD'
open('sw.js','w',encoding='utf-8').write(w2)
j=open('assets/js-009.js',encoding='utf-8').read()
j2=re.sub(r'window\.__E11_BUILD="[^"]*"','window.__E11_BUILD="'+V+'"',j,count=1)
assert j2!=j, 'js-009.js 里找不到 __E11_BUILD'
open('assets/js-009.js','w',encoding='utf-8').write(j2)
json.dump({"build":V},open('ver.json','w'))
print('版本 →',V,'（index.html / sw.js / js-009.js / ver.json 四处已同步）')
PY
