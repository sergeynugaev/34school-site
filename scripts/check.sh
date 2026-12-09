#!/bin/bash
# Проверки лендинга перед выкладкой. Код выхода 0 — всё чисто.
cd "$(dirname "$0")/.." || exit 1
f=${1:-index.html}
python3 - "$f" <<'PY'
import re, sys, os, html
path = sys.argv[1]
src = open(path, encoding='utf-8').read()
fails = []
body = re.sub(r'<(script|style)\b.*?</\1>', '', src, flags=re.S | re.I)
text = html.unescape(re.sub(r'<[^>]+>', ' ', body))
attrs = ' '.join(re.findall(r'(?:alt|title|placeholder|aria-label|content)="([^"]*)"', body))
visible = text + ' ' + attrs
for pat, why in [
    (r'ребён|ребен|\bдет(и|ей|ям|ьми|ях)\b', 'слово «ребёнок/дети»'),
    (r'\[', 'квадратная скобка (внутренняя пометка?)'),
    (r'\bT-\d', 'номер задачи'),
]:
    for m in re.finditer(pat, visible, re.I):
        fails.append(f'{why}: …{visible[max(0,m.start()-40):m.end()+40].strip()}…')
for pat, why in [(r'_blob/', 'ссылка /_blob/'), (r'fonts\.googleapis|fonts\.gstatic', 'внешние шрифты')]:
    if re.search(pat, src): fails.append(why)
base = os.path.dirname(os.path.abspath(path))
for ref in re.findall(r'(?:src|href)="([^"#:?]+)"', src):
    if ref.startswith(('/', 'mailto', 'tel')) or not ref: continue
    if not os.path.exists(os.path.join(base, ref)): fails.append(f'нет файла: {ref}')
for css in re.findall(r'href="([^"]+\.css)"', src):
    p = os.path.join(base, css)
    if os.path.exists(p):
        for ref in re.findall(r'url\(([^)]+)\)', open(p).read()):
            ref = ref.strip('\'"')
            if not ref.startswith(('data:', 'http', '#')) and not os.path.exists(os.path.join(os.path.dirname(p), ref)):
                fails.append(f'нет файла из CSS: {ref}')
for m in re.finditer(r'<form\b[^>]*>', src):
    if 'method="post"' not in m.group(0): fails.append('форма без method="post" (без JS данные уйдут в URL)')
if re.search(r'name="website"', src): fails.append('ловушка для ботов называется website (браузер может её автозаполнить)')
if fails:
    print('FAIL'); [print(' -', x) for x in fails]; sys.exit(1)
print('PASS')
PY
