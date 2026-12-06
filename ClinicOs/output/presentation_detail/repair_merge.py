from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from lxml import etree as E
import posixpath
import sys
work=Path(__file__).parent
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
def xml(r):return E.tostring(r,encoding='UTF-8',xml_declaration=True,standalone=True)
with ZipFile(work/'build'/ (sys.argv[1] if len(sys.argv)>1 else 'presentation-merged-v3.pptx')) as z: entries={n:z.read(n) for n in z.namelist()}
# Éviter les sous-ensembles de polices concurrents issus de deux imports.
root=E.fromstring(entries['ppt/presentation.xml'])
fonts=root.find('p:embeddedFontLst',ns)
if fonts is not None: root.remove(fonts)
entries['ppt/presentation.xml']=xml(root)
for n in list(range(7,12))+list(range(13,21)):
 part=f'ppt/slides/slide{n}.xml';r=E.fromstring(entries[part]);csld=r.find('p:cSld',ns)
 old=csld.find('p:bg',ns)
 if old is not None:csld.remove(old)
 bg=E.Element('{'+ns['p']+'}bg');pr=E.SubElement(bg,'{'+ns['p']+'}bgPr')
 f=E.SubElement(pr,'{'+ns['a']+'}solidFill');E.SubElement(f,'{'+ns['a']+'}srgbClr').set('val','F4F4F4')
 E.SubElement(pr,'{'+ns['a']+'}effectLst');csld.insert(0,bg)
 for font in r.findall('.//a:pPr/a:buFont',ns):font.set('typeface','Arial')
 entries[part]=xml(r)
 # PowerPoint conserve parfois la référence SVG avec une cible NULL.
 source_n=n-6 if n<12 else n-7
 rp=f'ppt/slides/_rels/slide{n}.xml.rels'
 rels=E.fromstring(entries[rp])
 with ZipFile(work/'build/presentation-complete.pptx') as original:
  source_rels={r.get('Id'):r for r in E.fromstring(original.read(f'ppt/slides/_rels/slide{source_n}.xml.rels'))}
  for rel in rels:
   if rel.get('Target')!='NULL':continue
   source_rel=source_rels[rel.get('Id')]
   target=source_rel.get('Target')
   asset=posixpath.normpath(posixpath.join('ppt/slides',target))
   restored='ppt/media/restored_'+posixpath.basename(asset)
   entries[restored]=original.read(asset)
   rel.set('Target','../media/'+posixpath.basename(restored))
  entries[rp]=xml(rels)
ct=E.fromstring(entries['[Content_Types].xml']);ctns='http://schemas.openxmlformats.org/package/2006/content-types'
if not any(n.get('Extension')=='svg' for n in ct):
 el=E.SubElement(ct,'{'+ctns+'}Default');el.set('Extension','svg');el.set('ContentType','image/svg+xml')
entries['[Content_Types].xml']=xml(ct)
with ZipFile(work/'build/presentation-ready.pptx','w',ZIP_DEFLATED) as z:
 for n,data in entries.items():z.writestr(n,data)
print('Presentation ready')
