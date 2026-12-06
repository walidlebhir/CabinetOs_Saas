from pathlib import Path
from zipfile import ZipFile
from lxml import etree
import re, json

source=Path(r'C:\Users\PC\Desktop\Rapport_projet_cloud\Design sans titre.pptx')
out=Path(__file__).parent
ns={'a':'http://schemas.openxmlformats.org/drawingml/2006/main','p':'http://schemas.openxmlformats.org/presentationml/2006/main'}
slides=[]
with ZipFile(source) as z:
    p=etree.fromstring(z.read('ppt/presentation.xml'))
    print('size',p.find('p:sldSz',ns).attrib)
    for name in sorted([n for n in z.namelist() if re.fullmatch(r'ppt/slides/slide\d+.xml',n)],key=lambda x:int(re.search(r'slide(\d+)',x).group(1))):
        root=etree.fromstring(z.read(name))
        row={'part':name,'shapes':[]}
        for shape in root.findall('.//p:sp',ns):
            row['shapes'].append({'id':shape.find('p:nvSpPr/p:cNvPr',ns).get('id'),'name':shape.find('p:nvSpPr/p:cNvPr',ns).get('name'),'text':shape.xpath('.//a:t/text()',namespaces=ns),'geometry':[dict(x.attrib) for x in shape.findall('.//a:xfrm/*',ns)],'runs':[dict(x.attrib) for x in shape.findall('.//a:rPr',ns)]})
        slides.append(row)
print(json.dumps(slides,ensure_ascii=False,indent=2))
(out/'source_inventory.json').write_text(json.dumps(slides,ensure_ascii=False,indent=2),encoding='utf-8')
