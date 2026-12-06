from zipfile import ZipFile
from lxml import etree as E
z=ZipFile('output/presentation_detail/build/presentation-ready.pptx')
r=E.fromstring(z.read('ppt/slides/_rels/slide8.xml.rels'))
print(E.tostring(r).decode())
