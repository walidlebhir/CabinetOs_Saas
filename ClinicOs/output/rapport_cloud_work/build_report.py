from pathlib import Path
from copy import deepcopy
import json, re
from PIL import Image
from lxml import etree
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.part import XmlPart
from docx.opc.packuri import PackURI
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from report_content import PAGES, SOURCES

WORK = Path(__file__).parent
OUT = WORK.parent / 'rapport_cloud'
OUT.mkdir(parents=True, exist_ok=True)
manifest = json.loads((WORK/'manifest.json').read_text(encoding='utf-8'))
assets = {m['id']:m for m in manifest}
doc = Document()
section = doc.sections[0]
section.page_width, section.page_height = Inches(8.5), Inches(11)
section.top_margin = section.bottom_margin = Inches(1)
section.left_margin = section.right_margin = Inches(1)
section.header_distance = section.footer_distance = Inches(.45)
section.different_first_page_header_footer = True

def font_style(style, size, bold=False):
    style.font.name = 'Times New Roman'
    style.font.size = Pt(size)
    style.font.bold = bold
    style.font.color.rgb = RGBColor(0,0,0)
    rpr = style.element.get_or_add_rPr()
    fonts = rpr.find(qn('w:rFonts'))
    if fonts is not None:
        for k in list(fonts.attrib):
            if 'Theme' in k: del fonts.attrib[k]
        for k in ('ascii','hAnsi','eastAsia','cs'): fonts.set(qn('w:'+k),'Times New Roman')

normal = doc.styles['Normal']
font_style(normal,12)
normal.paragraph_format.line_spacing = 1.1
normal.paragraph_format.space_after = Pt(6)
normal.paragraph_format.widow_control = True
for name,size in [('Title',18),('Heading 1',15),('Heading 2',14)]:
    st=doc.styles[name]; font_style(st,size,True)
    st.paragraph_format.space_before=Pt(0)
    st.paragraph_format.space_after=Pt(10)
    st.paragraph_format.keep_with_next=True
    st.paragraph_format.keep_together=True
for b in doc.styles['Title'].element.xpath('./w:pPr/w:pBdr/w:bottom'): b.set(qn('w:val'),'nil')
for name,size in [('Caption',10),('Header',9),('Footer',10)]:
    font_style(doc.styles[name],size)
doc.styles['Caption'].font.italic=True
doc.styles['Caption'].paragraph_format.space_after=Pt(7)
doc.styles['Caption'].paragraph_format.line_spacing=1
for name,size in [('TOC 1',10.5),('TOC 2',10.5),('TOC Heading',16),('Footnote Text',9),('Footnote Reference',9),('Code',10),('Bibliography Entry',10)]:
    if name not in doc.styles:
        doc.styles.add_style(name,WD_STYLE_TYPE.CHARACTER if name=='Footnote Reference' else WD_STYLE_TYPE.PARAGRAPH)
    font_style(doc.styles[name],size,name=='TOC Heading')
    if name!='Footnote Reference':
        doc.styles[name].paragraph_format.line_spacing=1
        doc.styles[name].paragraph_format.space_before=Pt(0)
        doc.styles[name].paragraph_format.space_after=Pt(3 if name.startswith('TOC ') else 5)
for name in ('TOC 1','TOC 2'):
    doc.styles[name].paragraph_format.keep_with_next=False
    doc.styles[name].paragraph_format.keep_together=True
doc.styles['TOC 2'].paragraph_format.left_indent=Inches(.16)
doc.styles['Code'].paragraph_format.space_after=Pt(8)

def field(paragraph, instruction, cached=''):
    r=OxmlElement('w:r'); begin=OxmlElement('w:fldChar'); begin.set(qn('w:fldCharType'),'begin'); r.append(begin); paragraph._p.append(r)
    r=OxmlElement('w:r'); ins=OxmlElement('w:instrText'); ins.set(qn('xml:space'),'preserve'); ins.text=' '+instruction+' '; r.append(ins); paragraph._p.append(r)
    r=OxmlElement('w:r'); sep=OxmlElement('w:fldChar'); sep.set(qn('w:fldCharType'),'separate'); r.append(sep); paragraph._p.append(r)
    paragraph.add_run(cached)
    r=OxmlElement('w:r'); end=OxmlElement('w:fldChar'); end.set(qn('w:fldCharType'),'end'); r.append(end); paragraph._p.append(r)

head=section.header.paragraphs[0]
head.alignment=WD_ALIGN_PARAGRAPH.RIGHT
head.add_run('ClinicOs, infrastructure AWS et SaaS')
foot=section.footer.paragraphs[0]; foot.alignment=WD_ALIGN_PARAGRAPH.CENTER
field(foot,'PAGE','2'); foot.add_run(' / '); field(foot,'NUMPAGES','40')
# La première page ne reçoit ni en-tête, ni pied de page, ni texte.
section.first_page_header.paragraphs[0].text=''
section.first_page_footer.paragraphs[0].text=''

fnroot=OxmlElement('w:footnotes')
for noteid,typ,tag in [(-1,'separator','separator'),(0,'continuationSeparator','continuationSeparator')]:
    node=OxmlElement('w:footnote'); node.set(qn('w:id'),str(noteid)); node.set(qn('w:type'),typ)
    pp=OxmlElement('w:p'); rr=OxmlElement('w:r'); rr.append(OxmlElement('w:'+tag)); pp.append(rr); node.append(pp); fnroot.append(node)
fnpart=XmlPart(PackURI('/word/footnotes.xml'),'application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml',fnroot,doc.part.package)
doc.part.relate_to(fnpart,RT.FOOTNOTES)
notes=[]

def append_hyperlink_xml(parent, label, url, part, *, size=18):
    link=OxmlElement('w:hyperlink'); link.set(qn('r:id'),part.relate_to(url,RT.HYPERLINK,is_external=True))
    rr=OxmlElement('w:r'); prop=OxmlElement('w:rPr')
    rf=OxmlElement('w:rFonts'); rf.set(qn('w:ascii'),'Times New Roman'); rf.set(qn('w:hAnsi'),'Times New Roman'); prop.append(rf)
    sz=OxmlElement('w:sz'); sz.set(qn('w:val'),str(size)); prop.append(sz)
    color=OxmlElement('w:color'); color.set(qn('w:val'),'174B79'); prop.append(color)
    u=OxmlElement('w:u'); u.set(qn('w:val'),'single'); prop.append(u); rr.append(prop)
    tx=OxmlElement('w:t'); tx.text=label; rr.append(tx); link.append(rr); parent.append(link)

def note(paragraph,key):
    index=len(notes)+1; notes.append(key)
    rr=OxmlElement('w:r'); rpr=OxmlElement('w:rPr'); sty=OxmlElement('w:rStyle'); sty.set(qn('w:val'),'FootnoteReference'); rpr.append(sty)
    va=OxmlElement('w:vertAlign'); va.set(qn('w:val'),'superscript'); rpr.append(va); rr.append(rpr)
    ref=OxmlElement('w:footnoteReference'); ref.set(qn('w:id'),str(index)); rr.append(ref); paragraph._p.append(rr)
    fn=OxmlElement('w:footnote'); fn.set(qn('w:id'),str(index)); pp=OxmlElement('w:p'); prop=OxmlElement('w:pPr'); ps=OxmlElement('w:pStyle'); ps.set(qn('w:val'),'FootnoteText'); prop.append(ps); pp.append(prop)
    rr=OxmlElement('w:r'); pr=OxmlElement('w:rPr'); va=OxmlElement('w:vertAlign'); va.set(qn('w:val'),'superscript'); pr.append(va); rr.append(pr); rr.append(OxmlElement('w:footnoteRef')); pp.append(rr)
    rr=OxmlElement('w:r'); tx=OxmlElement('w:t'); tx.set(qn('xml:space'),'preserve'); tx.text=' '+SOURCES[key][0]+', « '; rr.append(tx); pp.append(rr)
    append_hyperlink_xml(pp,SOURCES[key][1],SOURCES[key][2],fnpart)
    rr=OxmlElement('w:r'); tx=OxmlElement('w:t'); tx.text=' », consulté le 5 décembre 2026.'; rr.append(tx); pp.append(rr)
    fn.append(pp); fnroot.append(fn)

def para(text,style=None):
    p=doc.add_paragraph(style=style)
    p.alignment=WD_ALIGN_PARAGRAPH.JUSTIFY
    for piece in re.split(r'(\[@[a-z0-9_]+\])',text):
        if piece.startswith('[@'):
            note(p,piece[2:-1])
        elif piece:
            p.add_run(piece)
    return p

def bookmark(p,name,idx):
    begin=OxmlElement('w:bookmarkStart'); begin.set(qn('w:id'),str(idx)); begin.set(qn('w:name'),name)
    end=OxmlElement('w:bookmarkEnd'); end.set(qn('w:id'),str(idx)); p._p.insert(0,begin); p._p.append(end)

fig_count=0
fig_index=[]
def add_picture(p,asset_id,maxheight,width=6.5):
    a=assets[asset_id]
    w,h=a['width'],a['height']; scale=min(width/w,maxheight/h)
    shape=p.add_run().add_picture(a['path'],width=Inches(w*scale),height=Inches(h*scale))
    props=shape._inline.docPr
    props.set('descr',f"Capture source {a['group']}/{a['name']}")
    p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after=Pt(3)
    p.paragraph_format.line_spacing=1
    p.paragraph_format.keep_with_next=True
    return shape

def figure(ids,caption,maxheight,page_number):
    global fig_count
    fig_count+=1
    if isinstance(ids,list):
        table=doc.add_table(rows=1,cols=len(ids)); table.autofit=False
        for cell,aid in zip(table.rows[0].cells,ids):
            cell.width=Inches(6.5/len(ids))
            tcpr=cell._tc.get_or_add_tcPr(); margins=OxmlElement('w:tcMar')
            for edge in ('top','left','bottom','right'):
                e=OxmlElement('w:'+edge); e.set(qn('w:w'),'0'); e.set(qn('w:type'),'dxa'); margins.append(e)
            tcpr.append(margins)
            add_picture(cell.paragraphs[0],aid,maxheight,width=6.2/len(ids))
        trpr=table.rows[0]._tr.get_or_add_trPr(); trpr.append(OxmlElement('w:cantSplit'))
    else:
        add_picture(doc.add_paragraph(),ids,maxheight)
    p=doc.add_paragraph(style='Caption'); p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    p.add_run('Figure '); field(p,'SEQ Figure \\* ARABIC',str(fig_count)); p.add_run(' — '+caption)
    p.paragraph_format.keep_together=True
    source_ids=ids if isinstance(ids,list) else [ids]
    fig_index.append(dict(number=fig_count,page=page_number,ids=source_ids,caption=caption))

def data_table(headers,rows):
    table=doc.add_table(rows=1,cols=len(headers)); table.autofit=False
    widths=([1.45,2.65,2.4] if len(headers)==3 else [1.8,4.7])
    for i,cell in enumerate(table.rows[0].cells):
        cell.width=Inches(widths[i]); cell.text=headers[i]
        sh=OxmlElement('w:shd'); sh.set(qn('w:fill'),'E7EDF2'); cell._tc.get_or_add_tcPr().append(sh)
    repeat=OxmlElement('w:tblHeader'); table.rows[0]._tr.get_or_add_trPr().append(repeat)
    for idx,values in enumerate(rows):
        cells=table.add_row().cells
        for j,value in enumerate(values):
            cells[j].width=Inches(widths[j]); cells[j].text=str(value)
            if idx%2:
                sh=OxmlElement('w:shd'); sh.set(qn('w:fill'),'F5F7F9'); cells[j]._tc.get_or_add_tcPr().append(sh)
    for ri,row in enumerate(table.rows):
        row._tr.get_or_add_trPr().append(OxmlElement('w:cantSplit'))
        for cell in row.cells:
            tcpr=cell._tc.get_or_add_tcPr(); borders=OxmlElement('w:tcBorders')
            for side in ('top','left','bottom','right'):
                border=OxmlElement('w:'+side); border.set(qn('w:val'),'single'); border.set(qn('w:sz'),'4'); border.set(qn('w:color'),'D9D9D9'); borders.append(border)
            tcpr.append(borders)
            for p in cell.paragraphs:
                p.paragraph_format.space_after=Pt(4); p.paragraph_format.space_before=Pt(3); p.paragraph_format.line_spacing=1.03
                p.paragraph_format.keep_with_next=(ri==0)
                for run in p.runs: run.font.name='Times New Roman'; run.font.size=Pt(10.5); run.bold=(ri==0)
    doc.add_paragraph().paragraph_format.space_after=Pt(0)

doc.add_page_break()
p=doc.add_paragraph('Table des matières',style='TOC Heading')
p.paragraph_format.space_after=Pt(12)
p=doc.add_paragraph()
field(p,'TOC \\o "1-2" \\h \\z \\u','La table des matières est actualisée lors de la finalisation du document.')
for item in PAGES:
    heading=doc.add_paragraph(item['title'],style='Heading 1' if item['chapter'] else 'Heading 2')
    heading.paragraph_format.page_break_before=True
    bookmark(heading,f'part_{item["number"]:02d}',item['number'])
    for text in item['paragraphs']: para(text)
    for ids,caption,maxheight in item['figures']: figure(ids,caption,maxheight,item['number'])
    if item['table']: data_table(*item['table'])
    if item['code']:
        p=para(item['code'],style='Code'); p.alignment=WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.keep_together=True
        sh=OxmlElement('w:shd'); sh.set(qn('w:fill'),'F2F2F2'); p._p.get_or_add_pPr().append(sh)
    for title,text in item['subheads']:
        p=doc.add_paragraph(); p.add_run(title).bold=True; p.paragraph_format.keep_with_next=True
        para(text)
    if item['number']==39:
        for idx,(key,(author,title,url)) in enumerate(SOURCES.items(),1):
            p=doc.add_paragraph(style='Bibliography Entry')
            p.paragraph_format.keep_together=True
            p.add_run(f'[{idx}] {author}. ')
            append_hyperlink_xml(p._p,title,url,doc.part,size=20)
            p.add_run('. Septembre 2011.' if key=='nist' else '. Documentation en ligne.')

doc.core_properties.title='Infrastructure as Code pour un SaaS médical : conception et évaluation du socle AWS de ClinicOs'
doc.core_properties.subject='Rapport scientifique de projet cloud, Terraform et SaaS'
doc.core_properties.author=''
doc.core_properties.keywords='Terraform, AWS, SaaS, ClinicOs, ECS Fargate, infrastructure cloud'
doc.core_properties.comments='Première page volontairement vide. Corpus : 34 captures fournies et code local.'
settings=doc.settings.element
up=OxmlElement('w:updateFields'); up.set(qn('w:val'),'true'); settings.append(up)
output=OUT/'Rapport_ClinicOs_Infrastructure_Cloud.docx'
doc.save(output)
(WORK/'figure_index.json').write_text(json.dumps(fig_index,ensure_ascii=False,indent=2),encoding='utf-8')
used=sorted({aid for fig in fig_index for aid in fig['ids']})
assert used==list(range(1,35)),used
assert len(notes)==len(SOURCES),(notes,SOURCES.keys())
print(json.dumps(dict(docx=str(output.resolve()),figures=fig_count,images=len(used),footnotes=len(notes),planned_pages=40)))
