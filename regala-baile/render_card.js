// node render_card.js <salida.png> <salida.pdf> [query]  → PNG (WhatsApp) + PDF A4 con 2 tarjetas A5 para recortar
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
const ROOT = __dirname, PORT = 9065 + Math.floor(Math.random() * 200);
(async () => {
  const [png, pdf, query] = process.argv.slice(2);
  const server = spawn('python3', ['-I', '-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', ROOT], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errs = []; page.on('pageerror', e => errs.push(String(e)));
    await page.goto(`http://127.0.0.1:${PORT}/card.html${query ? '?' + query : ''}`);
    await page.evaluate('window.CARD_READY');
    const d = await page.evaluate(() => document.getElementById('c').toDataURL('image/png'));
    fs.writeFileSync(png, Buffer.from(d.split(',')[1], 'base64'));
    if (pdf) {
      const html = `<!DOCTYPE html><html><head><style>
        @page { size: A4; margin: 0 } html, body { margin: 0 }
        .card { width: 210mm; height: 148mm; display: block; }
        .cut { height: 1mm; border-top: 0.3mm dashed #bbb; box-sizing: border-box; }
      </style></head><body>
        <img class="card" src="${d}"><div class="cut"></div><img class="card" src="${d}">
      </body></html>`;
      const p2 = await browser.newPage();
      await p2.setContent(html, { waitUntil: 'load' });
      await p2.pdf({ path: pdf, format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    }
    if (errs.length) console.log('ERRORES:\n' + errs.join('\n'));
    console.log('OK', png, pdf || '');
  } finally { await browser.close(); server.kill(); }
})();
