from pathlib import Path
from pypdf import PdfReader
import pdfplumber
from PIL import Image, ImageOps, ImageDraw, ImageFont
from docx import Document
from zipfile import ZipFile
from lxml import etree
import json, subprocess

WORK=Path(__file__).parent
OUT=WORK.parent/'rapport_cloud'
PDF=OUT/'Rapport_ClinicOs_Infrastructure_Cloud.pdf'
DOCX=OUT/'Rapport_ClinicOs_Infrastructure_Cloud.docx'
RENDER=WORK/'rendered'
RENDER.mkdir(exist_ok=True)
r=PdfReader(PDF)
stats=json.loads((WORK/'word_stats.json').read_text(encoding='utf-8-sig'))
assert len(r.pages)==40, len(r.pages)
assert not r.pages[0].extract_text().strip(), repr(r.pages[0].extract_text())
assert not list(r.pages[0].images)
assert len(r.pages[1].get('/Annots',[]))>=38
assert stats['Images']==34 and stats['Footnotes']==20 and stats['TablesOfContents']==1
for idx,item in enumerate(stats['PageMap'],3):
    assert item['Page']==idx,(item,idx)
rows=[]
with pdfplumber.open(PDF) as pdf:
    for index,page in enumerate(pdf.pages):
        text=page.extract_text() or ''
        assert '\ufffd' not in text,(index+1,'replacement glyph')
        content=[c for c in page.chars if c.get('text','').strip()]
        outside=[c for c in content if c['x0']<25 or c['x1']>page.width-25 or c['top']<20 or c['bottom']>page.height-20]
        assert not outside,(index+1,'text outside margins')
        rows.append(dict(page=index+1,characters=len(text),images=len(page.images),links=len(page.annots or [])))
doc=Document(DOCX)
with ZipFile(DOCX) as archive:
    root=etree.fromstring(archive.read('word/document.xml'))
    ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
    anchors=root.xpath('//w:hyperlink/@w:anchor',namespaces=ns)
    refs=root.xpath('//w:footnoteReference/@w:id',namespaces=ns)
    assert len(refs)==20
    assert len(anchors)>=38,len(anchors)
    body_text=' '.join(root.xpath('//w:t/text()',namespaces=ns))
    assert '[@' not in body_text
poppler=Path(r'C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt\dependencies\native\poppler\Library\bin\pdftoppm.exe')
subprocess.run([str(poppler),'-r','110','-png',str(PDF),str(RENDER/'page')],check=True,capture_output=True)
rendered=sorted(RENDER.glob('page-*.png'))
assert len(rendered)==40,len(rendered)
font=ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf',22)
for start in range(0,40,4):
    sheet=Image.new('RGB',(1360,1840),'#d9d9d9'); draw=ImageDraw.Draw(sheet)
    for pos,path in enumerate(rendered[start:start+4]):
        im=Image.open(path).convert('RGB'); thumb=ImageOps.contain(im,(660,865))
        x=(pos%2)*680+(680-thumb.width)//2; y=(pos//2)*920+40
        sheet.paste(thumb,(x,y)); draw.text(((pos%2)*680+18,(pos//2)*920+10),f'Page {start+pos+1}',font=font,fill='black')
    sheet.save(WORK/f'review_{start//4+1:02d}.jpg',quality=90)
audit=dict(pages=40,first_page_blank=True,source_images=34,figures=31,footnotes=20,toc_links=len(anchors),word_words=stats['Words'],pages_detail=rows)
(WORK/'audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({k:v for k,v in audit.items() if k!='pages_detail'}))
print('Rendered pages:',str(RENDER))
