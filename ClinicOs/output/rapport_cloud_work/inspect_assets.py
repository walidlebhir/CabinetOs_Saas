from pathlib import Path
from PIL import Image, ImageOps, ImageDraw, ImageFont
import json

ROOT = Path(r'C:\Users\PC\Desktop\Rapport_projet_cloud\images_secren_short')
OUT = Path(__file__).parent
OUT.mkdir(parents=True, exist_ok=True)
files = sorted(ROOT.rglob('*.png'))
manifest, sheets = [], []
font = ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf', 18)
for i, path in enumerate(files):
    im = Image.open(path).convert('RGB')
    manifest.append(dict(id=i+1, path=str(path), name=path.name, group=path.parent.name, width=im.width, height=im.height))
    if i % 6 == 0:
        sheet = Image.new('RGB', (1800, 1500), '#eeeeee')
        draw = ImageDraw.Draw(sheet)
    x, y = (i % 2) * 900, ((i % 6) // 2) * 500
    thumb = ImageOps.contain(im, (876, 450))
    sheet.paste(thumb, (x+(900-thumb.width)//2, y+45))
    draw.text((x+12, y+10), f'{i+1}. {path.parent.name} / {path.name}', font=font, fill='black')
    if i % 6 == 5 or i == len(files)-1:
        dest = OUT / f'contact_{i//6+1}.jpg'
        sheet.save(dest, quality=90)
        sheets.append(str(dest))
(OUT/'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(dict(count=len(files), sheets=sheets)))
