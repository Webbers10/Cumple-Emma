#!/usr/bin/env python3
"""Crea pro.html incrustando las fuentes (Cormorant Garamond + Montserrat) en pro_template.html."""
import sys, base64, pathlib

tpl = pathlib.Path(sys.argv[1]).read_text()
fonts_dir = pathlib.Path(sys.argv[2])
out = pathlib.Path(sys.argv[3])
faces = [
    ("Cormorant Garamond", "cormorant-garamond", 500, "italic"),
    ("Cormorant Garamond", "cormorant-garamond", 600, "italic"),
    ("Cormorant Garamond", "cormorant-garamond", 700, "normal"),
    ("Montserrat", "montserrat", 400, "normal"),
    ("Montserrat", "montserrat", 500, "normal"),
    ("Montserrat", "montserrat", 600, "normal"),
]
css = []
for fam, slug, wt, style in faces:
    f = next(fonts_dir.glob(f"fontsource-{slug}-*/package/files/{slug}-latin-{wt}-{style}.woff2"))
    b64 = base64.b64encode(f.read_bytes()).decode()
    css.append(f"@font-face{{font-family:'{fam}';font-weight:{wt};font-style:{style};src:url(data:font/woff2;base64,{b64}) format('woff2');}}")
assert tpl.count("/*FONTS*/") == 1
out.write_text(tpl.replace("/*FONTS*/", "".join(css)))
print("OK ->", out)
