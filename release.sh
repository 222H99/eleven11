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
if not re.search(r'content="v\d+r\d+[a-z0-9]*"', s): raise SystemExit('index.html 里找不到 app-build')
s2=re.sub(r'content="v\d+r\d+[a-z0-9]*"','content="'+V+'"',s,count=1)
open(p,'w',encoding='utf-8').write(s2)
w=open('sw.js',encoding='utf-8').read()
if 'const E11_BUILD = "' not in w: raise SystemExit('sw.js 里找不到 E11_BUILD')
w2=re.sub(r'const E11_BUILD = "[^"]*"','const E11_BUILD = "2026-12-24'+V+'"',w,count=1)
open('sw.js','w',encoding='utf-8').write(w2)
j=open('assets/js-009.js',encoding='utf-8').read()
if 'window.__E11_BUILD="' not in j: raise SystemExit('js-009.js 里找不到 __E11_BUILD')
j2=re.sub(r'window\.__E11_BUILD="[^"]*"','window.__E11_BUILD="'+V+'"',j,count=1)
open('assets/js-009.js','w',encoding='utf-8').write(j2)
# r382：index.html 里所有 assets 引用都带上 ?v=<build>，
# 换版后新 HTML 引出的新 URL 必然缓存未命中，打开就是新版本，不看 SW 换版快不快
s3=open(p,encoding='utf-8').read()
def tag(m):
    url=m.group(1)
    base=url.split('?')[0]
    if not base.startswith('assets/'): return m.group(0)
    return '"'+base+'?v='+V+'"'
q=re.sub(r'"(assets/[A-Za-z0-9._-]+\.(?:js|css))(?:\?[^"]*)?"', lambda m: tag(m), s3)
open(p,'w',encoding='utf-8').write(q)
json.dump({"build":V},open('ver.json','w'))
print('版本 →',V,'（index.html / sw.js / js-009.js / ver.json + assets 版本号 已同步）')
PY
