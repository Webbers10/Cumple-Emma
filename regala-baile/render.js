// Uso:
//   node render.js shots <dir_salida> t1 t2 ...          → capturas PNG de comprobación
//   node render.js video <salida.mp4> [audio] [inicio_s]  → MP4 1080x1920 a 30 fps (con música opcional)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const PAGE = process.env.PAGE || 'regala.html';
const ROOT = __dirname, PORT = 8765 + Math.floor(Math.random() * 200);

(async () => {
  const [mode, out, ...rest] = process.argv.slice(2);
  const server = spawn('python3', ['-I', '-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', ROOT], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    const errs = [];
    page.on('pageerror', e => errs.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await page.goto(`http://127.0.0.1:${PORT}/${PAGE}?capture=1`);
    await page.evaluate('window.REEL_READY');
    if (process.env.SFX_OUT) fs.writeFileSync(process.env.SFX_OUT, JSON.stringify(await page.evaluate('window.sfxEvents ? window.sfxEvents() : []')));
    await page.waitForTimeout(500);
    const grab = (t, type) => page.evaluate(async ([t, type]) => {
      await renderReel(t); return document.getElementById('c').toDataURL(type, 0.9);
    }, [t, type]);
    if (mode === 'shots') {
      fs.mkdirSync(out, { recursive: true });
      for (const t of rest) {
        const d = await grab(parseFloat(t), 'image/png');
        fs.writeFileSync(path.join(out, `t${t}.png`), Buffer.from(d.split(',')[1], 'base64'));
      }
    } else {
      const [fps, dur] = await page.evaluate('[REEL_FPS, REEL_DURATION]');
      const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || ROOT, 'frames-'));
      const n = Math.round(fps * dur);
      for (let i = 0; i < n; i++) {
        const d = await grab(i / fps, 'image/jpeg');
        fs.writeFileSync(path.join(tmp, `f${String(i).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
        if (i % 150 === 0) console.log(`fotograma ${i}/${n}`);
      }
      const [audio, start] = rest;
      const args = ['-loglevel', 'error', '-y', '-framerate', String(fps), '-i', path.join(tmp, 'f%05d.jpg')];
      if (audio) args.push('-ss', String(start || 0), '-t', String(dur), '-i', audio);
      args.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p');
      if (audio) args.push('-c:a', 'aac', '-b:a', '192k', '-af', `afade=t=in:d=0.3,afade=t=out:st=${dur - 1.5}:d=1.5`, '-shortest');
      args.push('-movflags', '+faststart', out);
      execFileSync('ffmpeg', args);
      fs.rmSync(tmp, { recursive: true, force: true });
      console.log('MP4:', out);
    }
    if (errs.length) console.log('ERRORES:\n' + errs.join('\n'));
  } finally {
    await browser.close(); server.kill();
  }
})();
