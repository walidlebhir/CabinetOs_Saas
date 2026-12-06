from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
from PIL import Image, ImageChops
import json
work=Path(__file__).parent
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
for filename,number in [('build/content-export.pptx',2),('build/presentation-merged.pptx',8)]:
    with ZipFile(work/filename) as z:
        r=E.fromstring(z.read(f'ppt/slides/slide{number}.xml'))
        s=next(s for s in r.findall('.//p:sp',ns) if s.find('p:nvSpPr/p:cNvPr',ns).get('name')=='Body')
        print(filename, E.tostring(s,pretty_print=True).decode())
mapping=[1,2,3,4,5,6,12,21,22,23,24,25,26]
same=[]
for old,new in enumerate(mapping,1):
    a=Image.open(work/f'../presentation_complete/rendered-v2/slide-{old:02}.png').convert('RGB')
    b=Image.open(work/f'rendered-v1/slide-{new:02}.png').convert('RGB')
    same.append({'old':old,'new':new,'identical':ImageChops.difference(a,b).getbbox() is None})
print(json.dumps(same))
