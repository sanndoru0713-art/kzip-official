// 사용: npm install && node build.js
// 산출물: output/ 폴더 (최종 이미지 PNG 300dpi, 인쇄용 PDF 도련 3mm 포함, QR 슬롯 버전)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const MM = 96 / 25.4;
const icon = (n) => fs.readFileSync(path.join(__dirname, 'node_modules/simple-icons/icons', n + '.svg'), 'utf8');

(async () => {
  const out = path.join(__dirname, 'output');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  for (const variant of ['', 'with-qr']) {
    const page = await browser.newPage({
      viewport: { width: Math.ceil(216 * MM), height: Math.ceil(303 * MM) },
      deviceScaleFactor: 300 / 96, // 300dpi
    });
    await page.goto('file://' + path.join(__dirname, 'poster.html'));
    await page.evaluate(([icons, v]) => {
      if (v) document.body.classList.add(v);
      document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icons[el.dataset.icon]));
    }, [{ instagram: icon('instagram'), tiktok: icon('tiktok'), threads: icon('threads') }, variant]);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    await page.evaluate(() => document.fonts.ready);
    const sfx = variant ? '_QR' : '';
    // ① 최종 안내판 이미지 (재단 사이즈 210×297mm, 300dpi)
    await page.screenshot({
      path: path.join(out, `DIORE_SNS_LuckyDraw_A4_300dpi${sfx}.png`),
      clip: { x: 3 * MM, y: 3 * MM, width: 210 * MM, height: 297 * MM },
    });
    // ② 인쇄용 PDF (216×303mm = A4 + 도련 3mm, 벡터·폰트 임베드)
    await page.emulateMedia({ media: 'screen' });
    await page.pdf({
      path: path.join(out, `DIORE_SNS_LuckyDraw_PRINT_bleed3mm${sfx}.pdf`),
      width: '216mm', height: '303mm', printBackground: true, pageRanges: '1',
    });
    await page.close();
  }
  await browser.close();
})();
