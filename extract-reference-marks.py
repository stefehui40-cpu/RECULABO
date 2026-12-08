from pathlib import Path
import pymupdf

source=pymupdf.open(r'C:\Users\stefe\Downloads\v2.sgch (2).pdf')
page=source[0]
for name,clip in [
    ('header-mark.pdf',pymupdf.Rect(28.5,28.5,169,75)),
    ('cut-mark.pdf',pymupdf.Rect(28.5,507.5,563,524)),
]:
    output=pymupdf.open()
    target=output.new_page(width=clip.width,height=clip.height)
    target.show_pdf_page(target.rect,source,0,clip=clip)
    output.save(str(Path(__file__).with_name(name)),garbage=4,deflate=True)
