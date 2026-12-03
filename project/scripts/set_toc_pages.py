"""Write page numbers (from Word, as JSON {bookmark: page}) into the static Contents lines."""
import json
import sys

import docx
from docx.oxml.ns import qn

path, pages_json = sys.argv[1], sys.argv[2]
pages = json.load(open(pages_json, encoding="utf-8-sig"))
d = docx.Document(path)
n = 0
for p in d.paragraphs[:80]:
    hl = p._p.find(qn("w:hyperlink"))
    if hl is None or hl.get(qn("w:anchor")) not in pages:
        continue
    runs = [r for r in p._p.findall(qn("w:r")) if r.find(qn("w:tab")) is not None]
    if not runs:
        continue
    t = runs[-1].find(qn("w:t"))
    t.text = str(pages[hl.get(qn("w:anchor"))])
    n += 1
d.save(path)
print("Contents entries set:", n)
