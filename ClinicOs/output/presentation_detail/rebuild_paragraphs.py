from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
import json
w=Path(__file__).parent
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
def el(parent,tag,**attrs):return E.SubElement(parent,'{'+ns[tag[0]]+'}'+tag[2:],{k:str(v) for k,v in attrs.items()})
with ZipFile(w/'build/presentation-ready.pptx') as z:data={n:z.read(n) for n in z.namelist()}
outline=json.loads((w/'detail-outline.json').read_text(encoding='utf-8'))
for idx,n in enumerate([7,8,9,10,11,13,14,15,16,17,18,19,20]):
 part=f'ppt/slides/slide{n}.xml';r=E.fromstring(data[part]);tree=r.find('p:cSld/p:spTree',ns)
 for s in tree.findall('p:sp',ns):
  name=s.find('p:nvSpPr/p:cNvPr',ns).get('name')
  if name=='Body' or name.startswith('Explanation '):tree.remove(s)
 for j,content in enumerate(outline[idx]['items']):
  if content.startswith('Deux '): content='2 '+content[5:]
  s=el(tree,'p:sp');nv=el(s,'p:nvSpPr');el(nv,'p:cNvPr',id=300+j,name=f'Explanation {j+1}');el(nv,'p:cNvSpPr',txBox='1');el(nv,'p:nvPr')
  pr=el(s,'p:spPr');xf=el(pr,'a:xfrm');el(xf,'a:off',x=1524000,y=int((320+155*j)*9525));el(xf,'a:ext',cx=6191250,cy=1333500)
  g=el(pr,'a:prstGeom',prst='rect');el(g,'a:avLst');el(pr,'a:noFill');ln=el(pr,'a:ln',w='0');el(ln,'a:noFill')
  tx=el(s,'p:txBody');bp=el(tx,'a:bodyPr',wrap='square',lIns=381000,rIns=0,tIns=0,bIns=0,anchor='t');el(bp,'a:noAutofit');el(tx,'a:lstStyle')
  p=el(tx,'a:p');pp=el(p,'a:pPr',marL=0,indent=0);el(pp,'a:buNone');run=el(p,'a:r');rp=el(run,'a:rPr',sz=2500)
  f=el(rp,'a:solidFill');el(f,'a:srgbClr',val='17242D');el(rp,'a:latin',typeface='Poppins');el(run,'a:t').text=content
 data[part]=E.tostring(r,encoding='UTF-8',xml_declaration=True,standalone=True)
with ZipFile(w/'build/presentation-ready.pptx','w',ZIP_DEFLATED) as z:
 for n,b in data.items():z.writestr(n,b)
