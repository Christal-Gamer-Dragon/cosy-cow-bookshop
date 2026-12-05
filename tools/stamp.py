#!/usr/bin/env python3
"""Stamp every local import and asset link with a version, so phones never mix old and new files.

Run before each commit:  python3 tools/stamp.py
"""
import pathlib, re, subprocess, time

root = pathlib.Path(__file__).resolve().parent.parent
ver = time.strftime('%Y%m%d%H%M')
pat = re.compile(r"""((?:from\s+|import\s*\(\s*)['"](?:\.\.?/)[^'"?]+\.js)(?:\?v=\w+)?(['"])""")
for f in list((root / 'js').glob('*.js')):
    s = f.read_text()
    n = pat.sub(lambda m: f"{m.group(1)}?v={ver}{m.group(2)}", s)
    if n != s:
        f.write_text(n)
html = root / 'index.html'
s = html.read_text()
s = re.sub(r'((?:src|href)="(?:js|css)/[^"?]+\.(?:js|css))(?:\?v=\w+)?"', lambda m: f'{m.group(1)}?v={ver}"', s)
html.write_text(s)
print('stamped', ver)
