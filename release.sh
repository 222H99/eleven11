#!/bin/bash
# 用法: ./release.sh v384r340
set -e
V="$1"; [ -z "$V" ] && { echo "需要版本号，如 v384r340"; exit 1; }
cd "$(dirname "$0")"
python3 - "$V" <<'PY'
import re,sys,json
V=sys.argv[1]
s=open('index.html',encoding='utf-8').read()
s=re.sub(r'(name="app-build" content=")[^"]*(")', r'\g<1>'+V+r'\g<2>', s, count=1)
open('index.html','w',encoding='utf-8').write(s)
w=open('sw.js',encoding='utf-8').read()
w=re.sub(r'(const E11_BUILD = ")[^"]*(")', r'\g<1>'+V+r'\g<2>', w, count=1)
open('sw.js','w',encoding='utf-8').write(w)
j=open('ver.json').read()
d=json.loads(j); d['build']=V
open('ver.json','w').write(json.dumps(d,ensure_ascii=False))
print('根版本 →',V)
PY
rm -rf app && mkdir -p app
cp -r assets index.html sw.js ver.json manifest.json app/
cp icon-*.png app/ 2>/dev/null || true
cp splash-1179x2556.jpg app/ 2>/dev/null || true
echo "已同步到 app/"
