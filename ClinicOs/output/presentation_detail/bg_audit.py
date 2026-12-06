from zipfile import ZipFile
from lxml import etree as E
from PIL import Image
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
for f in ['presentation-complete.pptx','presentation-merged-v3.pptx']:
 z=ZipFile('output/presentation_detail/build/'+f)
 n=2 if f.startswith('presentation-complete') else 8
 r=E.fromstring(z.read(f'ppt/slides/slide{n}.xml'))
 print(f, 'timing',len(r.findall('p:timing',ns)),E.tostring(r.find('p:cSld/p:bg',ns)))
for v in ['v2','v3']:
 im=Image.open(f'output/presentation_detail/rendered-{v}/slide-08.png');print(v,im.getpixel((500,50)))
