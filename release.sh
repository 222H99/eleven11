#!/bin/bash
# 用法: ./release.sh v384r342
# 结构：根 = 跳板(index.html) + 自注销(sw.js)；app/ = 真正的应用（完整页 + 正常 SW + assets）
set -e
V="$1"; [ -z "$V" ] && { echo "需要版本号"; exit 1; }
cd "$(dirname "$0")"
python3 - "$V" <<'PY'
import re,sys,json
V=sys.argv[1]
# app/index.html 的 meta
p='app/index.html'; s=open(p,encoding='utf-8').read()
s2=re.sub(r'content="v\d+r\d+[a-z0-9]*"','content="'+V+'"',s,count=1)
open(p,'w',encoding='utf-8').write(s2)
# app/sw.js 的 E11_BUILD（长格式）
w=open('app/sw.js',encoding='utf-8').read()
w2=re.sub(r'const E11_BUILD = "[^"]*"','const E11_BUILD = "2026-12-24'+V+'"',w,count=1)
open('app/sw.js','w',encoding='utf-8').write(w2)
# js-009.js 的页面版本常量（历史上这里写死过 v384r318，是"永远有新版本"的根源）
j=open('assets/js-009.js',encoding='utf-8').read()
j2=re.sub(r'window\.__E11_BUILD="[^"]*"','window.__E11_BUILD="'+V+'"',j,count=1)
open('assets/js-009.js','w',encoding='utf-8').write(j2)
json.dump({"build":V},open('app/ver.json','w'))
json.dump({"build":V},open('ver.json','w'))
print('app 版本 →',V)
PY
rsync -a --delete assets/ app/assets/ 2>/dev/null || { rm -rf app/assets && cp -r assets app/assets; }
[ -f manifest.json ] && cp manifest.json app/manifest.json
cp icon-*.png app/ 2>/dev/null || true
echo "assets 已同步"
