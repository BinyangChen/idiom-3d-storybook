import { chromium } from 'playwright';
import fs from 'fs';

const URL = 'http://127.0.0.1:5173/';
const OUT = 'D:/work_tools/WorkBuddy_work/cygs/qa';
const browser = await chromium.launch({ channel: 'chrome', headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));

await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);

// 进入刻舟求剑（第4则），验证不同主题/道具
await page.locator('button:has-text("刻舟求剑")').click();
await page.waitForTimeout(2200);
await page.screenshot({ path: `${OUT}/kezhou-shot1.png` });

// 点击进入狐假虎威（第3则），测试点击互动
await page.locator('button:has-text("封面")').click();
await page.waitForTimeout(500);
await page.locator('button:has-text("狐假虎威")').click();
await page.waitForTimeout(2200);
await page.screenshot({ path: `${OUT}/hujia-shot1.png` });

// 尝试点击场景中心区域触发互动（遍历若出现气泡）
let bubbleFound = false;
for (let x = 420; x <= 860 && !bubbleFound; x += 55) {
  for (let y = 260; y <= 470 && !bubbleFound; y += 55) {
    await page.mouse.click(x, y);
    await page.waitForTimeout(120);
    const bubble = page.locator('div[class*="bubble"]');
    if (await bubble.count() > 0) {
      const text = await bubble.first().innerText();
      console.log(`互动气泡触发成功 @(${x},${y}): ${text}`);
      await page.screenshot({ path: `${OUT}/interaction-bubble.png` });
      bubbleFound = true;
    }
  }
}
if (!bubbleFound) console.log('未触发气泡（可能点击未命中交互物体，非报错）');

console.log('\nCONSOLE ERRORS:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
fs.writeFileSync(`${OUT}/errors2.txt`, errors.join('\n'));
