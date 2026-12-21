window.renderAt = renderAt; window.LOOP_SECONDS = LOOP_SECONDS; window.DRAW_FPS = CONFIG.drawFps;

// =====================  REEL «REGALA BAILE»  =====================
// Escena 1 (0 – END_AT): polaroids con vídeos reales de bodas + carteles con lo que incluye el bono.
// Escena 2 (END_AT – DURATION): los novios a lápiz bailando, logo de Son Salseros Bodas y llamada a WhatsApp.
const FPS = 30, DURATION = 30, END_AT = 20.4, FADE = 0.5;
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
const eBack = x => { x = clamp(x, 0, 1); const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const eOut = x => 1 - (1 - clamp(x, 0, 1)) ** 3;
const eIn = x => clamp(x, 0, 1) ** 3;

// ---- textos de la escena 1 ----
const HOOKS = [
  { t0: 0.0, t1: 1.4, text: '¿Se casa tu hermana?' },
  { t0: 1.4, t1: 2.6, text: '¿Tu mejor amigo?' },
  { t0: 2.6, t1: 3.6, text: '¿Tu prima?' },
];
const TITLE_AT = 3.6;
const CARDS = [   // carteles que entran y salen: lo que incluye el bono
  { t0: 4.0, t1: 7.1, title: 'Coreografía a medida', sub: 'creada para ellos y para su canción' },
  { t0: 7.1, t1: 10.2, title: 'Editamos su música', sub: 'su canción, montada a su medida' },
  { t0: 10.2, t1: 13.3, title: 'Clases para aprenderla', sub: 'paso a paso y a su ritmo' },
  { t0: 13.3, t1: 16.4, title: 'Aunque no hayan bailado nunca', sub: 'empezamos desde cero' },
  { t0: 16.4, t1: 19.6, title: 'Todo en un bono regalo', sub: 'coreografía + música + clases' },
];
// polaroids con los vídeos (clips/shotN = fotogramas a 30 fps)
const SHOTS = [
  { clip: 'shot1', t0: 0.0, t1: 7.5, rot: -0.045, side: -1 },
  { clip: 'shot2', t0: 7.1, t1: 13.7, rot: 0.035, side: 1 },
  { clip: 'shot3', t0: 13.3, t1: 17.6, rot: -0.03, side: -1 },
  { clip: 'shot4', t0: 17.2, t1: 20.7, rot: 0.04, side: 1 },
];
const POLA_Y = 900, CARD_Y = 1430, PSCALE = 1.06;

let MANIFEST = {};
const IMGS = new Map();
function clipFrame(name, i) {
  const key = name + ':' + i;
  if (!IMGS.has(key)) {
    const im = new Image();
    im.src = `clips/${name}/f${String(i + 1).padStart(5, '0')}.jpg`;
    IMGS.set(key, im.decode().then(() => im).catch(() => null));
  }
  return IMGS.get(key);
}
function forgetFramesExcept(keep) { for (const k of [...IMGS.keys()]) if (!keep.has(k)) IMGS.delete(k); }

const logoBodas = new Image(); logoBodas.src = 'logo-bodas.png';

// ---- utilidades de dibujo ----
function textAt(str, x, y, size, o = {}) {
  ctx.save(); ctx.fillStyle = o.pen || PENCIL; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  const wt = o.weight || 700;
  ctx.font = `${wt} ${size}px ${CONFIG.font}`;
  const maxW = o.maxW || W * 0.82, tw = ctx.measureText(str).width;
  if (tw > maxW) ctx.font = `${wt} ${size * maxW / tw}px ${CONFIG.font}`;
  const a = o.a ?? 0.92;
  for (let p = 0; p < 2; p++) {
    ctx.globalAlpha = a * (p ? 0.38 : 1);
    ctx.fillText(str, x + jit(BOIL, size | 0, p, 1, str.length) * 1.4, y + jit(BOIL, size | 0, p, 2, str.length) * 1.4);
  }
  ctx.restore(); return Math.min(tw, maxW);
}
function roundRectPts(x, y, w, h, r) {
  const pts = [], seg = (cx, cy, a0) => { for (let i = 0; i <= 3; i++) { const a = a0 + i * Math.PI / 6; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  seg(x + w - r, y + r, -Math.PI / 2); seg(x + w - r, y + h - r, 0); seg(x + r, y + h - r, Math.PI / 2); seg(x + r, y + r, Math.PI);
  return pts;
}
function cardBase(cw, ch) {   // tarjeta de papel con sombra y borde a lápiz (coordenadas locales centradas)
  ctx.save();
  ctx.shadowColor = 'rgba(70,50,25,0.30)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#fffdf7'; ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 20); ctx.fill();
  ctx.restore();
  pencil(roundRectPts(-cw / 2 + 10, -ch / 2 + 10, cw - 20, ch - 20, 14), { a: 0.75, w: 2.6, closed: true, straight: true, over: 0, jitter: 0.8 });
}
function drawCheck(x, y) {
  pencilCircle([x, y], 46, { pen: P_GOLD, a: 0.95, w: 4 });
  pencil([[x - 21, y + 1], [x - 6, y + 17], [x + 23, y - 18]], { pen: P_GOLD, a: 1, w: 7, over: 2, passes: 2 });
}
function drawTape(x, y, rot, w = 130, h = 40) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(232,220,192,0.78)'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = 'rgba(150,130,90,0.25)'; ctx.lineWidth = 1.5; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}
function drawPolaroid(img, info, cx, cy, rot, sc) {
  const pw = info.w * PSCALE, ph = info.h * PSCALE, m = 26, mb = 100, fw = pw + 2 * m, fh = ph + m + mb;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.save(); ctx.shadowColor = 'rgba(70,50,25,0.34)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#fbf9f3'; ctx.fillRect(-fw / 2, -fh / 2, fw, fh); ctx.restore();
  if (img) { ctx.save(); ctx.filter = 'sepia(0.12) saturate(0.95) contrast(1.05)'; ctx.drawImage(img, -fw / 2 + m, -fh / 2 + m, pw, ph); ctx.restore(); }
  ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 2; ctx.strokeRect(-fw / 2 + m, -fh / 2 + m, pw, ph);
  textAt('@sonsalserosbodas', 0, fh / 2 - mb / 2 + 2, 48, { a: 0.72 });
  drawTape(-fw / 2 + 40, -fh / 2 + 6, -0.6); drawTape(fw / 2 - 40, -fh / 2 + 6, 0.6);
  ctx.restore();
}
function drawGift(cx, by, s, open = 0, a = 0.92) {   // regalo a lápiz con lazo rojo; open 0→1 levanta la tapa
  const w = 124 * s, h = 96 * s, lh = 28 * s, x0 = cx - w / 2, y0 = by - h, rb = 10 * s;
  const body = [[x0, y0], [x0 + w, y0], [x0 + w, by], [x0, by]];
  paperFill(body); pencil(body, { a, closed: true, straight: true, w: 3.2, over: 0 });
  ctx.save(); ctx.beginPath(); ctx.rect(cx - rb, y0, 2 * rb, h); ctx.clip();
  for (let yy = y0 - 10; yy < by + 10; yy += 6) pencil([[cx - rb - 4, yy + 8], [cx + rb + 4, yy - 8]], { pen: P_RED, a: a * 0.7, w: 2, passes: 1, over: 0 });
  ctx.restore();
  pencil([[cx - rb, y0], [cx - rb, by]], { pen: P_RED, a, w: 2.6, over: 0 }); pencil([[cx + rb, y0], [cx + rb, by]], { pen: P_RED, a, w: 2.6, over: 0 });
  const hx = x0 - 8 * s, ang = -open * 0.95, lift = open * 22 * s;
  ctx.save(); ctx.translate(hx, y0 - lift); ctx.rotate(ang); ctx.translate(-hx, -y0);
  const lid = [[x0 - 8 * s, y0 - lh], [x0 + w + 8 * s, y0 - lh], [x0 + w + 8 * s, y0], [x0 - 8 * s, y0]];
  paperFill(lid); pencil(lid, { a, closed: true, straight: true, w: 3.2, over: 0 });
  pencil([[cx - rb, y0 - lh], [cx - rb, y0]], { pen: P_RED, a, w: 2.6, over: 0 }); pencil([[cx + rb, y0 - lh], [cx + rb, y0]], { pen: P_RED, a, w: 2.6, over: 0 });
  const bt = y0 - lh;
  for (const sg of [-1, 1]) {
    pencil([[cx, bt], [cx + sg * 22 * s, bt - 30 * s], [cx + sg * 46 * s, bt - 22 * s], [cx + sg * 40 * s, bt - 4 * s], [cx, bt]], { pen: P_RED, a, w: 3.4, over: 0 });
    pencil([[cx, bt], [cx + sg * 20 * s, bt + 26 * s]], { pen: P_RED, a, w: 3, over: 2 });
  }
  pencilCircle([cx, bt - 2 * s], 7 * s, { pen: P_RED, a, w: 3, passes: 1 });
  ctx.restore();
}
function drawStar(x, y, r, a, pen = P_GOLD) {
  for (let k = 0; k < 4; k++) { const an = k * Math.PI / 4; pencil([[x - Math.cos(an) * r * (k % 2 ? 0.55 : 1), y - Math.sin(an) * r * (k % 2 ? 0.55 : 1)], [x + Math.cos(an) * r * (k % 2 ? 0.55 : 1), y + Math.sin(an) * r * (k % 2 ? 0.55 : 1)]], { pen, a, w: 2.6, passes: 1, over: 0, jitter: 0.6 }); }
}
function drawGarland(t) {   // guirnalda de luces arriba
  const hooks = [-40, 380, 760, 1120], yTop = 118, sag = 58, bulbs = [];
  for (let s = 0; s < hooks.length - 1; s++) {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const f = i / 10, x = lerp(hooks[s], hooks[s + 1], f), y = yTop + sag * Math.sin(Math.PI * f); pts.push([x, y]); if (i % 2 === 1) bulbs.push([x, y]); }
    pencil(pts, { a: 0.55, w: 2.2, over: 0, jitter: 1 });
  }
  bulbs.forEach(([x, y], i) => {
    const pen = [P_GOLD, P_RED, PENCIL][i % 3], tw = 0.55 + 0.4 * (0.5 + 0.5 * Math.sin(t * 3.2 + i * 1.7));
    pencil([[x, y], [x, y + 10]], { a: 0.6, w: 2.4, over: 0, passes: 1 });
    const c = [x, y + 24];
    ctx.save(); ctx.beginPath(); ctx.ellipse(c[0], c[1], 9, 13, 0, 0, Math.PI * 2); ctx.fillStyle = pen; ctx.globalAlpha = tw * 0.55; ctx.fill(); ctx.restore();
    pencilCircle(c, 11, { pen, a: 0.85, w: 2.4, passes: 1 });
  });
}
function drawSnow(t, a) {
  for (let i = 0; i < 16; i++) {
    const sp = 38 + rnd(i, 502) * 46, y = ((rnd(i, 503) * (H + 120) + t * sp) % (H + 120)) - 60;
    const x = rnd(i, 501) * W + Math.sin(t * 0.7 + i) * 22, r = 8 + rnd(i, 504) * 9, rot = t * 0.6 + i;
    for (let k = 0; k < 3; k++) { const an = rot + k * Math.PI / 3; pencil([[x - Math.cos(an) * r, y - Math.sin(an) * r], [x + Math.cos(an) * r, y + Math.sin(an) * r]], { a: a * (0.5 + 0.5 * rnd(i, 505)), w: 1.8, passes: 1, over: 0, jitter: 0.5 }); }
  }
}
function pop(t, t0, d = 0.25) { const p = (t - t0) / d; return { s: 0.78 + 0.22 * eBack(p), a: clamp(p * 1.6, 0, 1) }; }

// ---- escena 1 ----
function shotState(sh, t) {
  const pin = (t - sh.t0) / 0.6, pout = (t - (sh.t1 - 0.5)) / 0.5, info = MANIFEST[sh.clip];
  const isFirst = sh.t0 === 0;
  let x = CX, y = POLA_Y, rot = sh.rot, sc = 1;
  if (!isFirst && pin < 1) { const e = eBack(pin); y = lerp(POLA_Y - 1100, POLA_Y, e); rot = lerp(sh.rot + 0.28 * sh.side, sh.rot, e); sc = lerp(1.1, 1, e); }
  if (pout > 0) { const e = eIn(pout); x = lerp(CX, CX + sh.side * 1150, e); rot = lerp(sh.rot, sh.rot + 0.35 * sh.side, e); }
  const idx = Math.min(info.frames - 1, Math.max(0, Math.floor((t - sh.t0) * FPS)));
  return { x, y, rot, sc, idx, info };
}
async function drawScene1(t) {
  BOIL = Math.floor(t * 12); SID = 0;
  const active = SHOTS.filter(sh => t >= sh.t0 && t < sh.t1).map(sh => ({ sh, st: shotState(sh, t) }));
  const keep = new Set(active.map(({ sh, st }) => sh.clip + ':' + st.idx));
  const imgs = await Promise.all(active.map(({ sh, st }) => clipFrame(sh.clip, st.idx)));
  forgetFramesExcept(keep);
  ctx.globalAlpha = 1; ctx.drawImage(paper, 0, 0);
  drawSnow(t, 0.35);
  drawGarland(t);
  active.forEach(({ st }, i) => drawPolaroid(imgs[i], st.info, st.x, st.y, st.rot, st.sc));

  // titular: preguntas rápidas y luego «Esta Navidad, ¡regala baile!»
  const hk = HOOKS.find(h => t >= h.t0 && t < h.t1);
  if (hk) {
    const p = pop(t, hk.t0 === 0 ? -1 : hk.t0, 0.22);   // la primera pregunta ya está en el fotograma 0 (portada)
    ctx.save(); ctx.translate(CX, 360); ctx.scale(p.s, p.s); textAt(hk.text, 0, 0, 112, { a: 0.95 * p.a }); ctx.restore();
  } else if (t >= TITLE_AT) {
    const p1 = pop(t, TITLE_AT, 0.22), p2 = pop(t, TITLE_AT + 0.18, 0.28);
    ctx.save(); ctx.translate(CX, 282); ctx.scale(p1.s, p1.s); textAt('Esta Navidad,', 0, 0, 68, { a: 0.8 * p1.a }); ctx.restore();
    ctx.save(); ctx.translate(CX - 40, 392); ctx.scale(p2.s, p2.s);
    const tw = textAt('¡regala baile!', 0, 0, 134, { a: 0.95 * p2.a });
    const u = clamp((t - TITLE_AT - 0.45) / 0.45, 0, 1);
    if (u > 0) { const pts = []; for (let i = 0; i <= 10 * u; i++) { const f = i / 10; pts.push([-tw / 2 + tw * f, 74 + Math.sin(f * Math.PI) * 6 - f * 8]); } if (pts.length > 1) pencil(pts, { pen: P_GOLD, a: 0.95, w: 6, over: 4 }); }
    ctx.restore();
    const pg = pop(t, TITLE_AT + 0.7, 0.3);
    if (t > TITLE_AT + 0.7) { ctx.save(); ctx.translate(CX + 340, 440); ctx.scale(pg.s, pg.s); ctx.globalAlpha = pg.a; drawGift(0, 0, 0.62, 0); ctx.restore(); }
  }

  // carteles: entran por la derecha, salen por la izquierda
  for (const cd of CARDS) {
    const tin = cd.t0 - 0.15;
    if (t < tin || t >= cd.t1) continue;
    const pin = (t - tin) / 0.5, pout = (t - (cd.t1 - 0.4)) / 0.4;
    let x = lerp(W + 520, CX, eBack(pin)), rot = lerp(0.16, -0.015, eBack(pin));
    if (pout > 0) { x = lerp(CX, -560, eIn(pout)); rot = lerp(-0.015, -0.14, eIn(pout)); }
    ctx.save(); ctx.translate(x, CARD_Y); ctx.rotate(rot);
    cardBase(840, 200);
    drawCheck(-420 + 96, 0);
    textAt(cd.title, -420 + 172, -34, 64, { align: 'left', maxW: 840 - 205 });
    textAt(cd.sub, -420 + 172, 44, 46, { align: 'left', maxW: 840 - 205, a: 0.66, weight: 600 });
    ctx.restore();
  }
}

// ---- escena 2: novios a lápiz + logo + WhatsApp ----
const LOGO_W = 250;
function drawEnd(t) {
  const lt = t - END_AT;
  renderAt(lt + 3.0);             // motor de los novios: vuelta, básico y levantada (≈28.4 s)
  drawGarland(t);
  const pl = pop(t, END_AT + 0.25, 0.35);
  if (logoBodas.complete && logoBodas.naturalWidth) {
    const lh = LOGO_W * logoBodas.naturalHeight / logoBodas.naturalWidth;
    ctx.save(); ctx.translate(CX, 222 + lh / 2); ctx.scale(pl.s, pl.s); ctx.globalAlpha = pl.a * 0.97; ctx.drawImage(logoBodas, -LOGO_W / 2, -lh / 2, LOGO_W, lh); ctx.restore();
  }
  const pa = pop(t, END_AT + 0.55, 0.3);
  ctx.save(); ctx.translate(CX, 520); ctx.scale(pa.s, pa.s); textAt('@sonsalserosbodas', 0, 0, 52, { a: 0.8 * pa.a }); ctx.restore();
  const ph = pop(t, END_AT + 0.8, 0.3);
  ctx.save(); ctx.translate(CX, 600); ctx.scale(ph.s, ph.s); textAt('¡Regala baile esta Navidad!', 0, 0, 82, { a: 0.95 * ph.a }); ctx.restore();

  // regalo que se abre junto a los novios, con estrellitas
  const open = eBack((t - END_AT - 1.2) / 0.5);
  drawGift(150, G + 4, 0.95, clamp(open, 0, 1.15));
  if (t > END_AT + 1.3) for (let i = 0; i < 5; i++) {
    const p = ((t - END_AT - 1.3) * 0.55 + i * 0.2) % 1, ang = -Math.PI / 2 + (i - 2) * 0.32;
    const d = 40 + p * 190; drawStar(150 + Math.cos(ang) * d, G - 150 + Math.sin(ang) * d, 12 + 6 * (i % 2), (1 - p) * 0.9);
  }

  // tarjeta de WhatsApp
  const pin = (t - END_AT - 1.6) / 0.55;
  if (pin > 0) {
    const x = lerp(W + 540, CX, eBack(pin)), rot = lerp(0.16, 0.012, eBack(pin));
    ctx.save(); ctx.translate(x, 1418); ctx.rotate(rot);
    cardBase(880, 236);
    textAt('Escríbenos por WhatsApp', 0, -72, 58, { a: 0.85 });
    textAt('636 131 784', 0, 4, 100, { a: 0.97 });
    textAt('y te contamos todas las opciones', 0, 78, 46, { a: 0.68, weight: 600 });
    drawStar(-330, 4, 16, 0.9); drawStar(330, 4, 16, 0.9);
    ctx.restore();
  }
}

const sceneBuf = document.createElement('canvas'); sceneBuf.width = W; sceneBuf.height = H;
async function renderReel(t) {
  t = clamp(t, 0, DURATION - 1e-6);
  if (t < END_AT) { await drawScene1(t); return; }
  if (t < END_AT + FADE) {
    await drawScene1(t);
    sceneBuf.getContext('2d').drawImage(cv, 0, 0);
    drawEnd(t);
    ctx.save(); ctx.globalAlpha = 1 - smooth((t - END_AT) / FADE); ctx.drawImage(sceneBuf, 0, 0); ctx.restore();
    return;
  }
  drawEnd(t);
}
window.renderReel = renderReel; window.REEL_FPS = FPS; window.REEL_DURATION = DURATION;
window.REEL_READY = Promise.all([
  (document.fonts ? document.fonts.load(`700 40px ${CONFIG.font}`) : Promise.resolve()).catch(() => {}),
  fetch('clips/manifest.json').then(r => r.json()).then(m => { MANIFEST = m; }),
  logoBodas.decode().catch(() => {}),
]);

// ---- reproducción en el navegador (toca para pausar). ?capture=1 = modo exportación ----
if (!/capture/.test(location.search)) {
  let paused = false, acc = 0, last = performance.now(), busy = false;
  cv.addEventListener('click', () => { paused = !paused; });
  window.REEL_READY.then(() => {
    (function loop(now) {
      if (!paused) acc += (now - last) / 1000; last = now;
      if (!busy) { busy = true; renderReel(acc % DURATION).finally(() => { busy = false; }); }
      requestAnimationFrame(loop);
    })(performance.now());
  });
} else window.REEL_READY.then(() => renderReel(0));
</script>
</body>
</html>
