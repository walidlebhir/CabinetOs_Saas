from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import posixpath, re, json

work=Path(__file__).parent
source=Path(r'C:\Users\PC\Desktop\Rapport_projet_cloud\Presentation_ClinicOs_IaC_Titres.pptx')
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
REL='http://schemas.openxmlformats.org/package/2006/relationships'
CT='http://schemas.openxmlformats.org/package/2006/content-types'
def xml(root): return E.tostring(root,encoding='UTF-8',xml_declaration=True,standalone=True)

with ZipFile(work/'build/content-export.pptx') as z:
    entries={name:z.read(name) for name in z.namelist()}
media_count=0
with ZipFile(source) as original:
    for index in range(1,14):
        part=f'ppt/slides/slide{index}.xml'
        relpart=f'ppt/slides/_rels/slide{index}.xml.rels'
        original_slide=E.fromstring(original.read(part))
        slide=E.fromstring(entries[part])
        # Les animations du modèle ciblent les anciens identifiants de texte.
        for tag in ('p:timing','p:transition'):
            for node in slide.findall(tag,ns): slide.remove(node)
        tree=slide.find('p:cSld/p:spTree',ns)
        relationships=E.fromstring(entries[relpart])
        original_rels={r.get('Id'):r for r in E.fromstring(original.read(relpart))}
        maximum=max(int(x.get('id')) for x in tree.findall('.//p:cNvPr',ns))
        corner_index=0
        for shape in original_slide.findall('p:cSld/p:spTree/p:sp',ns):
            if shape.findall('.//a:t',ns): continue
            corner=deepcopy(shape); maximum+=1
            corner.find('p:nvSpPr/p:cNvPr',ns).set('id',str(maximum))
            corner.find('p:nvSpPr/p:cNvPr',ns).set('name',f'Template corner {corner_index+1}')
            mappings={}
            for node in corner.iter():
                for attr,value in list(node.attrib.items()):
                    if not attr.startswith('{'+ns['r']+'}') or value not in original_rels: continue
                    if value not in mappings:
                        relation=original_rels[value]
                        old_path=posixpath.normpath(posixpath.join('ppt/slides',relation.get('Target')))
                        basename='template_'+posixpath.basename(old_path)
                        new_path='ppt/media/'+basename
                        if new_path not in entries:
                            entries[new_path]=original.read(old_path); media_count+=1
                        new_id=f'rIdTemplate{index}_{len(mappings)+1}_{corner_index}'
                        rel=E.SubElement(relationships,'{'+REL+'}Relationship')
                        rel.set('Id',new_id); rel.set('Type',relation.get('Type')); rel.set('Target','../media/'+basename)
                        mappings[value]=new_id
                    node.set(attr,mappings[value])
            tree.insert(2+corner_index,corner)
            corner_index+=1
        # Fond neutre du modèle et propriétés explicites des puces.
        csld=slide.find('p:cSld',ns)
        bg=csld.find('p:bg',ns)
        if bg is not None: csld.remove(bg)
        bg=E.Element('{'+ns['p']+'}bg')
        bgpr=E.SubElement(bg,'{'+ns['p']+'}bgPr')
        fill=E.SubElement(bgpr,'{'+ns['a']+'}solidFill')
        E.SubElement(fill,'{'+ns['a']+'}srgbClr').set('val','F4F4F4')
        E.SubElement(bgpr,'{'+ns['a']+'}effectLst')
        csld.insert(0,bg)
        for shape in tree.findall('p:sp',ns):
            if shape.find('p:nvSpPr/p:cNvPr',ns).get('name')!='Body': continue
            for pp in shape.findall('p:txBody/a:p/a:pPr',ns):
                for old in pp.findall('a:buClr',ns)+pp.findall('a:buFont',ns): pp.remove(old)
                clr=E.Element('{'+ns['a']+'}buClr')
                E.SubElement(clr,'{'+ns['a']+'}srgbClr').set('val','17242D')
                font=E.Element('{'+ns['a']+'}buFont');font.set('typeface','Poppins')
                # Ordre DrawingML : couleur, taille, police puis caractère.
                size=pp.find('a:buSzPct',ns); pp.insert(list(pp).index(size),clr)
                char=pp.find('a:buChar',ns); pp.insert(list(pp).index(char),font)
        entries[part]=xml(slide)
        entries[relpart]=xml(relationships)
    content=E.fromstring(entries['[Content_Types].xml'])
    existing={e.get('Extension') for e in content.findall('{'+CT+'}Default')}
    for node in E.fromstring(original.read('[Content_Types].xml')).findall('{'+CT+'}Default'):
        if node.get('Extension') in ('svg','png') and node.get('Extension') not in existing:
            content.append(deepcopy(node));existing.add(node.get('Extension'))
    entries['[Content_Types].xml']=xml(content)

# Assurer la cohérence des notes et préserver les vrais paragraphes et puces.
for part in list(entries):
    if re.fullmatch(r'ppt/notesSlides/notesSlide\d+\.xml',part):
        root=E.fromstring(entries[part])
        for properties in root.findall('.//a:rPr',ns):
            latin=properties.find('a:latin',ns)
            if latin is None: latin=E.SubElement(properties,'{'+ns['a']+'}latin')
            latin.set('typeface','Poppins')
        entries[part]=xml(root)

target=work/'build/presentation-complete.pptx'
with ZipFile(target,'w',ZIP_DEFLATED) as z:
    for name,data in entries.items():z.writestr(name,data)
print(json.dumps({'candidate':str(target),'native_corner_assets':media_count}))
