from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json
w=Path('output/presentation_detail')
r=json.loads((w/'build/validation-v3.json').read_text())
print(str(r)[:250])
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
with ZipFile(w/'final/Presentation_ClinicOs_IaC_Detaillee_v3.pptx') as z:
 for n in range(1,27):
  root=E.fromstring(z.read(f'ppt/notesSlides/notesSlide{n}.xml'))
  body=next(s for s in root.findall('.//p:sp',ns) if s.find('p:nvSpPr/p:nvPr/p:ph',ns) is not None and s.find('p:nvSpPr/p:nvPr/p:ph',ns).get('type')=='body')
  ps=body.findall('p:txBody/a:p',ns)
  txt=[''.join(p.itertext()) for p in ps]
  assert 'Notes' in txt and 'Sources' in txt,(n,txt)
 print('26 notes présentes, sections Notes et Sources conservées')
