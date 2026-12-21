#!/usr/bin/env python3
"""Crea regala.html a partir de boda.html (motor de los novios) + reel_code.js."""
import sys, re, pathlib

boda = pathlib.Path(sys.argv[1]).read_text()
code = pathlib.Path(sys.argv[2]).read_text()
out = pathlib.Path(sys.argv[3])
s = boda

def rep(old, new):
    global s
    n = s.count(old)
    if n != 1:
        raise SystemExit(f"Esperaba 1 coincidencia y hay {n}: {old[:80]}")
    s = s.replace(old, new)

rep("<title>Coreografías de boda · Son Salseros</title>", "<title>Regala baile · Son Salseros Bodas</title>")
rep("figureScale: 1.3,", "figureScale: 0.95,")
rep("ground: 1390,", "ground: 1250,")
rep("  logo: true, ", "  logo: false,")
rep("footer: '@sonsalserosbodas',", "footer: '',")
s, n = re.subn(r"captions: \[.*?\n  \],", "captions: null,", s, count=1, flags=re.S)
assert n == 1, "captions"
rep("ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = PENCIL;",
    "ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = o.pen || PENCIL;")
cut = s.index("window.renderAt = renderAt;")
s = s[:cut] + code
out.write_text(s)
print("OK ->", out, len(s), "bytes")
