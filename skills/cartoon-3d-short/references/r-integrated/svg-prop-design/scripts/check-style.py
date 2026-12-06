import json,re
from pathlib import Path
from xml.etree import ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
doc=(ROOT/'SKILL.md').read_text(encoding='utf8')
assert doc.startswith('---\nname: svg-prop-design\n')
for link in re.findall(r'\((references/[^)]+)\)',doc): assert (ROOT/link).is_file(), link
r=ROOT/'references'
preset=json.loads((r/'prop-style.json').read_text(encoding='utf8'))
assert set(preset['classes'])=={'soft','rigid','vessel','display'}
for a in preset['evidence']:
 assert (r/a['evidence_path']).is_file(), a
defs=list((ROOT/'assets').rglob('*.svg'))
for f in defs:
 parsed=ET.parse(f)
 assert parsed.getroot().tag.endswith('}svg')
print(f'有效 SVG 示例 {len(defs)}，可读原帧 {len(preset["evidence"])}')
