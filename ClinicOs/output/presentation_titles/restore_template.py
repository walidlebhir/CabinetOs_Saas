"""Préserver les dessins natifs du modèle lorsque l'import altère les formes."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from copy import deepcopy
from lxml import etree
import json, re

work=Path(__file__).parent
source=Path(r'C:\Users\PC\Desktop\Rapport_projet_cloud\Design sans titre.pptx')
target=work/'build'/'template-preserved.pptx'
manifest=json.loads((work/'title_manifest.json').read_text(encoding='utf-8'))
ns={'a':'http://schemas.openxmlformats.org/drawingml/2006/main','p':'http://schemas.openxmlformats.org/presentationml/2006/main'}
def tag(prefix,local): return '{'+ns[prefix]+'}'+local
checks=[]
with ZipFile(source) as zin, ZipFile(target,'w',ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data=zin.read(item.filename)
        match=re.fullmatch(r'ppt/slides/slide(\d+)\.xml',item.filename)
        if match:
            index=int(match.group(1))
            root=etree.fromstring(data)
            tree=root.find('p:cSld/p:spTree',ns)
            shapes=tree.findall('p:sp',ns)
            text_shapes=[s for s in shapes if s.findall('.//a:t',ns)]
            def fontsize(shape): return max([int(x.get('sz','0')) for x in shape.findall('.//a:rPr',ns)]+[0])
            title=max(text_shapes,key=fontsize)
            corners=[]
            for shape in shapes:
                transform=shape.find('p:spPr/a:xfrm',ns)
                if transform is None: continue
                off=transform.find('a:off',ns); ext=transform.find('a:ext',ns)
                if off is None or ext is None: continue
                x,y,cx,cy=[int(v) for v in (off.get('x'),off.get('y'),ext.get('cx'),ext.get('cy'))]
                regular_corner=6_000_000<cx<6_500_000 and 4_000_000<cy<4_200_000
                closing_corner=index==13 and cx==9_225_459 and cy==6_105_576
                if (regular_corner or closing_corner) and (x<0 or y<0 or x+cx>18_288_000 or y+cy>10_287_000):
                    corners.append(shape)
            for child in list(tree):
                if child.tag in (tag('p','nvGrpSpPr'),tag('p','grpSpPr')): continue
                if child is title or child in corners: continue
                tree.remove(child)
            title.find('p:nvSpPr/p:cNvPr',ns).set('name','Title')
            transform=title.find('p:spPr/a:xfrm',ns)
            off=transform.find('a:off',ns); ext=transform.find('a:ext',ns)
            top=365 if index==1 else 420 if index==13 else 295
            height=330 if index==1 else 160 if index==13 else 140
            off.set('x',str(160*9525)); off.set('y',str(top*9525))
            ext.set('cx',str(1600*9525)); ext.set('cy',str(height*9525))
            body=title.find('p:txBody',ns)
            props=body.find('a:bodyPr',ns)
            props.set('wrap','square' if index==1 else 'none')
            props.set('anchor','ctr')
            for key in ('lIns','tIns','rIns','bIns'): props.set(key,'0')
            for auto in list(props):
                if auto.tag in (tag('a','spAutoFit'),tag('a','normAutofit'),tag('a','noAutofit')): props.remove(auto)
            etree.SubElement(props,tag('a','noAutofit'))
            first_properties=deepcopy(title.find('.//a:rPr',ns))
            first_properties.set('sz','6800' if index==1 else '6000')
            first_properties.set('lang','fr-FR')
            for p in body.findall('a:p',ns): body.remove(p)
            for line in manifest[index-1]['title'].split('\n'):
                p=etree.SubElement(body,tag('a','p'))
                ppr=etree.SubElement(p,tag('a','pPr')); ppr.set('algn','l')
                spacing=etree.SubElement(ppr,tag('a','lnSpc')); etree.SubElement(spacing,tag('a','spcPct')).set('val','105000')
                r=etree.SubElement(p,tag('a','r')); r.append(deepcopy(first_properties))
                etree.SubElement(r,tag('a','t')).text=line
            text='\n'.join(root.xpath('.//a:t/text()',namespaces=ns))
            assert text==manifest[index-1]['title'],(index,text)
            data=etree.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True)
            checks.append({'slide':index,'native_corners':len(corners),'text':text})
        zout.writestr(item,data)
(work/'native_template_checks.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'candidate':str(target),'slides':len(checks),'corners':[c['native_corners'] for c in checks]}))
