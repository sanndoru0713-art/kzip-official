// 사용법: npm install && node build.mjs
// poster.html → output/ 에 인쇄용 PDF(도련 포함)·최종 PNG(재단 사이즈 300dpi)·미리보기 PNG 생성
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // 전역 설치본 사용 시 NODE_PATH=$(npm root -g)
import * as icons from 'simple-icons';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(dir, 'output');
fs.mkdirSync(out, { recursive: true });

const html = fs.readFileSync(path.join(dir, 'poster.html'), 'utf8')
  .replace(/\{\{ICON:(\w+)\}\}/g, (_, k) => icons[k].path);
const built = path.join(dir, '.poster.built.html');
fs.writeFileSync(built, html);

const MM = 96 / 25.4;
const browser = await chromium.launch();
const shot = async (scale, file, bleed) => {
  const page = await browser.newPage({
    viewport: { width: Math.ceil(216 * MM), height: Math.ceil(303 * MM) },
    deviceScaleFactor: scale,
  });
  await page.goto(pathToFileURL(built).href);
  await page.evaluate(() => document.fonts.ready);
  const b = bleed ? 0 : 3;
  await page.screenshot({
    path: path.join(out, file),
    clip: { x: b * MM, y: b * MM, width: (216 - 2 * b) * MM, height: (303 - 2 * b) * MM },
  });
  return page;
};
await shot(1, 'preview.png', false);
const page = await shot(300 / 96, 'diore_sns_lucky_draw_A4_300dpi.png', false);
await page.pdf({
  path: path.join(out, 'diore_sns_lucky_draw_A4_print_bleed3mm.pdf'),
  width: '216mm', height: '303mm', printBackground: true, preferCSSPageSize: true,
});
// 넘침 검사: 줄바꿈 금지 요소가 카드 밖으로 나가면 경고
const overflow = await page.evaluate(() => [...document.querySelectorAll('.step,.pz,.tag,.trim')]
  .filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)
  .map(e => e.className + ' :: ' + e.textContent.trim().slice(0, 30)));
console.log(overflow.length ? 'OVERFLOW:\n' + overflow.join('\n') : 'no overflow');
await browser.close();
fs.rmSync(built);
