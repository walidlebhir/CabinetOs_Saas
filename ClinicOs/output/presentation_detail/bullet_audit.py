from zipfile import ZipFile
from lxml import etree as E
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
z=ZipFile('output/presentation_detail/build/presentation-merged-v3.pptx')
print([s for s in z.namelist() if '/fonts/' in s])
for n in [8,19]:
 r=E.fromstring(z.read(f'ppt/slides/slide{n}.xml'))
 for s in r.findall('.//p:sp',ns):
  if s.find('p:nvSpPr/p:cNvPr',ns).get('name')=='Body':
   print(n,[E.tostring(x).decode()[:600] for x in s.findall('.//a:pPr',ns)])
