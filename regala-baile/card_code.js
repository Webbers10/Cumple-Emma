window.renderAt = renderAt;

// =====================  TARJETA REGALO «VALE POR VUESTRO PRIMER BAILE»  =====================
// A5 apaisado (2100x1480 px ≈ 254 ppp). Parámetros opcionales en la URL: ?para=...&de=...&n=...
const GOLD = [186, 146, 76], RED = [172, 50, 52];
function grain(rgb, seed) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), img = g.createImageData(128, 128);
  for (let i = 0; i < 128 * 128; i++) {
    img.data[i * 4] = rgb[0]; img.data[i * 4 + 1] = rgb[1]; img.data[i * 4 + 2] = rgb[2];
    img.data[i * 4 + 3] = 255 * (0.35 + 0.65 * Math.pow(rnd(i, seed), 0.55));
  }
  g.putImageData(img, 0, 0); return ctx.createPattern(c, 'repeat');
}
const P_GOLD = grain(GOLD, 23), P_RED = grain(RED, 29);
function textAt(str, x, y, size, o = {}) {
  ctx.save(); ctx.fillStyle = o.pen || PENCIL; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  if (o.spacing) ctx.letterSpacing = o.spacing + 'px';
  const wt = o.weight || 700;
  ctx.font = `${wt} ${size}px ${CONFIG.font}`;
  const maxW = o.maxW || W * 0.9, tw = ctx.measureText(str).width;
  if (tw > maxW) ctx.font = `${wt} ${size * maxW / tw}px ${CONFIG.font}`;
  const a = o.a ?? 0.92;
  for (let p = 0; p < 2; p++) {
    ctx.globalAlpha = a * (p ? 0.36 : 1);
    ctx.fillText(str, x + jit(BOIL, size | 0, p, 1, str.length) * 1.6, y + jit(BOIL, size | 0, p, 2, str.length) * 1.6);
  }
  ctx.restore(); return Math.min(tw, maxW);
}
function roundRectPts(x, y, w, h, r) {
  const pts = [], seg = (cx, cy, a0) => { for (let i = 0; i <= 3; i++) { const a = a0 + i * Math.PI / 6; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  seg(x + w - r, y + r, -Math.PI / 2); seg(x + w - r, y + h - r, 0); seg(x + r, y + h - r, Math.PI / 2); seg(x + r, y + r, Math.PI);
  return pts;
}
function drawCheck(x, y, s = 1) {
  pencilCircle([x, y], 30 * s, { pen: P_GOLD, a: 0.95, w: 3.6 });
  pencil([[x - 14 * s, y + 1 * s], [x - 4 * s, y + 12 * s], [x + 16 * s, y - 12 * s]], { pen: P_GOLD, a: 1, w: 5.5, over: 2 });
}
function drawGarland(x0, x1, yTop, sag, n) {
  const step = (x1 - x0) / n, bulbs = [];
  for (let s = 0; s < n; s++) {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const f = i / 10, x = x0 + step * (s + f), y = yTop + sag * Math.sin(Math.PI * f); pts.push([x, y]); if (i % 2 === 1) bulbs.push([x, y]); }
    pencil(pts, { a: 0.55, w: 2.4, over: 0, jitter: 1 });
  }
  bulbs.forEach(([x, y], i) => {
    const pen = [P_GOLD, P_RED, PENCIL][i % 3];
    pencil([[x, y], [x, y + 12]], { a: 0.6, w: 2.4, over: 0, passes: 1 });
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y + 28, 10, 15, 0, 0, Math.PI * 2); ctx.fillStyle = pen; ctx.globalAlpha = 0.5; ctx.fill(); ctx.restore();
    pencilCircle([x, y + 28], 12, { pen, a: 0.85, w: 2.6, passes: 1 });
  });
}
function fieldLine(label, x, y, x1, value) {
  const lw = textAt(label, x, y, 66, { align: 'left', a: 0.9 });
  pencil([[x + lw + 18, y + 34], [x1, y + 32]], { a: 0.6, w: 2.6, over: 4 });
  if (value) textAt(value, x + lw + 40, y - 2, 74, { align: 'left', a: 0.95, pen: P_GOLD, maxW: x1 - x - lw - 60 });
}

const logoBodas = new Image(); logoBodas.src = 'logo-bodas.png';
const Q = new URLSearchParams(location.search);

function drawCard() {
  BOIL = 3; SID = 0;
  ctx.globalAlpha = 1; ctx.drawImage(paper, 0, 0);
  pencil(roundRectPts(46, 46, W - 92, H - 92, 28), { a: 0.75, w: 4, closed: true, straight: true, over: 0 });
  pencil(roundRectPts(72, 72, W - 144, H - 144, 20), { pen: P_GOLD, a: 0.9, w: 3, closed: true, straight: true, over: 0 });
  drawGarland(72, W - 72, 74, 44, 6);

  // logo y título
  const LW = 250, lh = LW * logoBodas.naturalHeight / logoBodas.naturalWidth;
  ctx.drawImage(logoBodas, 150, 190, LW, lh);
  textAt('VALE POR', 470, 250, 64, { align: 'left', pen: P_GOLD, spacing: 10, a: 0.95 });
  textAt('vuestro primer baile', 462, 370, 150, { align: 'left', maxW: 960 });
  pencil([[470, 452], [900, 446], [1330, 454]], { pen: P_GOLD, a: 0.9, w: 6, over: 6 });
  textAt('Bono de clases para vuestra coreografía de boda', 150, 560, 62, { align: 'left', a: 0.8, maxW: 1180 });

  // lo que incluye
  [['Coreografía a medida', 'para vuestra canción'], ['Edición de la música', 'a la medida de vuestro baile'], ['Clases para aprenderla', 'paso a paso y a vuestro ritmo']].forEach(([a, b], i) => {
    const y = 680 + i * 104;
    drawCheck(182, y);
    const w1 = textAt(a, 236, y, 62, { align: 'left' });
    textAt(b, 236 + w1 + 22, y + 4, 50, { align: 'left', a: 0.62, weight: 600 });
  });

  // campos para rellenar
  fieldLine('Para:', 150, 1040, 1290, Q.get('para'));
  fieldLine('De parte de:', 150, 1150, 1290, Q.get('de'));
  textAt('Nº de bono:', 150, 1250, 50, { align: 'left', a: 0.7 });
  pencil([[430, 1272], [640, 1270]], { a: 0.5, w: 2.2, over: 3 });
  if (Q.get('n')) textAt(Q.get('n'), 450, 1246, 56, { align: 'left', pen: P_GOLD });

  // novios a lápiz (levantada) a la derecha
  textAt('¡Feliz Navidad!', 1660, 230, 92, { pen: P_RED, a: 0.95 });
  ctx.save(); ctx.translate(1660 - CX, 1170 - G); renderAt(11.0); ctx.restore();
  drawHeart(1420, 560, 0.7, 1.2); drawHeart(1900, 680, 0.55, 1.0); drawHeart(1450, 820, 0.45, 0.85);
  for (const [x, y, r] of [[1880, 420, 14], [1400, 410, 11], [1930, 900, 10]]) for (let k = 0; k < 4; k++) {
    const an = k * Math.PI / 4, rr = r * (k % 2 ? 0.55 : 1);
    pencil([[x - Math.cos(an) * rr, y - Math.sin(an) * rr], [x + Math.cos(an) * rr, y + Math.sin(an) * rr]], { pen: P_GOLD, a: 0.9, w: 2.6, passes: 1, over: 0 });
  }

  // pie
  pencil([[150, 1318], [W - 150, 1314]], { a: 0.3, w: 2, over: 0 });
  textAt('Para empezar, escribidnos por WhatsApp al 636 131 784  ·  @sonsalserosbodas', CX, 1372, 52, { a: 0.82, maxW: W - 300 });
}

window.CARD_READY = Promise.all([
  (document.fonts ? document.fonts.load(`700 40px ${CONFIG.font}`) : Promise.resolve()).catch(() => {}),
  logoBodas.decode().catch(() => {}),
]).then(drawCard);
</script>
</body>
</html>
