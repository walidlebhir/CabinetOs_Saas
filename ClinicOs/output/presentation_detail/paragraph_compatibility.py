from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
w=Path(__file__).parent
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
with ZipFile(w/'build/presentation-ready.pptx') as z:data={n:z.read(n) for n in z.namelist()}
for n in [7,8,9,10,11,13,14,15,16,17,18,19,20]:
 part=f'ppt/slides/slide{n}.xml';r=E.fromstring(data[part])
 for s in r.findall('.//p:sp',ns):
  if s.find('p:nvSpPr/p:cNvPr',ns).get('name')!='Body':continue
  for pp in s.findall('p:txBody/a:p/a:pPr',ns):
   pp.set('marL','0');pp.set('indent','0')
   for node in list(pp):
    if E.QName(node).localname.startswith('bu'):pp.remove(node)
   node=E.Element('{'+ns['a']+'}buNone');pp.insert(1,node)
 data[part]=E.tostring(r,encoding='UTF-8',xml_declaration=True,standalone=True)
with ZipFile(w/'build/presentation-ready.pptx','w',ZIP_DEFLATED) as z:
 for n,b in data.items():z.writestr(n,b)
