from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
w=Path(__file__).parent
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
def xml(r):return E.tostring(r,encoding='UTF-8',xml_declaration=True,standalone=True)
with ZipFile(w/'build/presentation-ready.pptx') as z:data={n:z.read(n) for n in z.namelist()}
for i,n in enumerate([7,8,9,10,11,13,14,15,16,17,18,19,20],1):
 part=f'ppt/slides/slide{n}.xml';root=E.fromstring(data[part]);csld=root.find('p:cSld',ns);tree=csld.find('p:spTree',ns)
 for shape in tree.findall('p:sp',ns):
  if shape.find('p:nvSpPr/p:cNvPr',ns).get('name','').startswith('Template corner'):tree.remove(shape)
 old=csld.find('p:bg',ns)
 if old is not None:csld.remove(old)
 bg=E.Element('{'+ns['p']+'}bg');pr=E.SubElement(bg,'{'+ns['p']+'}bgPr');fill=E.SubElement(pr,'{'+ns['a']+'}blipFill')
 blip=E.SubElement(fill,'{'+ns['a']+'}blip');blip.set('{'+ns['r']+'}embed','rIdTaskBackground')
 stretch=E.SubElement(fill,'{'+ns['a']+'}stretch');E.SubElement(stretch,'{'+ns['a']+'}fillRect');E.SubElement(pr,'{'+ns['a']+'}effectLst');csld.insert(0,bg)
 data[part]=xml(root)
 rp=f'ppt/slides/_rels/slide{n}.xml.rels';rels=E.fromstring(data[rp]);rel=E.SubElement(rels,'{http://schemas.openxmlformats.org/package/2006/relationships}Relationship')
 rel.set('Id','rIdTaskBackground');rel.set('Type',ns['r']+'/image');rel.set('Target',f'../media/task-background-{i}.png')
 data[rp]=xml(rels);data[f'ppt/media/task-background-{i}.png']=(w/f'backgrounds/background-{i:02}.png').read_bytes()
with ZipFile(w/'build/presentation-ready.pptx','w',ZIP_DEFLATED) as z:
 for n,content in data.items():z.writestr(n,content)
print('13 backgrounds preserved as slide artwork')
