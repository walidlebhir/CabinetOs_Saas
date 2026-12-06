from zipfile import ZipFile
from lxml import etree as E
z=ZipFile('output/presentation_detail/build/presentation-merged.pptx')
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
for n in [7,8,9,18]:
 r=E.fromstring(z.read(f'ppt/slides/slide{n}.xml'))
 print(n)
 for s in r.find('p:cSld/p:spTree',ns):
  print(E.QName(s).localname,[(x.get('name'),x.get('id')) for x in s.findall('.//p:cNvPr',ns)],[(x.get('x'),x.get('y')) for x in s.findall('.//a:off',ns)])
