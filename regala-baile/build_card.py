#!/usr/bin/env python3
"""Crea card.html (tarjeta regalo) a partir de boda.html (motor de los novios) + card_code.js."""
import sys, re, pathlib

s = pathlib.Path(sys.argv[1]).read_text()
code = pathlib.Path(sys.argv[2]).read_text()
out = pathlib.Path(sys.argv[3])

def rep(old, new):
    global s
    n = s.count(old)
    if n != 1:
        raise SystemExit(f"Esperaba 1 coincidencia y hay {n}: {old[:80]}")
    s = s.replace(old, new)

rep("<title>Coreografías de boda · Son Salseros</title>", "<title>Tarjeta regalo · Son Salseros Bodas</title>")
rep("width: 1080, height: 1920,", "width: 2100, height: 1480,")
rep("figureScale: 1.3,", "figureScale: 0.92,")
rep("ground: 1390,", "ground: 1000,")
rep("  logo: true, ", "  logo: false,")
rep("  notes: true, ", "  notes: false,")
rep("footer: '@sonsalserosbodas',", "footer: '',")
s, n = re.subn(r"captions: \[.*?\n  \],", "captions: null,", s, count=1, flags=re.S)
assert n == 1
rep("ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = PENCIL;",
    "ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = o.pen || PENCIL;")
rep("""  ctx.globalAlpha = 1; ctx.drawImage(paper, 0, 0);
  drawGround();""", """  ctx.globalAlpha = 1;
  if (!CONFIG.noBackground) { ctx.drawImage(paper, 0, 0); drawGround(); }""")
rep("const CONFIG = {", "const CONFIG = {\n  noBackground: true,               // solo los novios (la tarjeta pone su propio papel)")
cut = s.index("window.renderAt = renderAt;")
s = s[:cut] + code
out.write_text(s)
print("OK ->", out, len(s), "bytes")
