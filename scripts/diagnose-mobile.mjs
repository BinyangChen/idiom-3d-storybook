import { chromium, devices } from 'playwright';
import fs from 'fs';

const URL = 'https://binyangchen.github.io/idiom-3d-storybook/';
const OUT = 'D:/work_tools/WorkBuddy_work/cygs/qa';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });

// 用 iPhone 13 设备模拟（含移动 UA、触摸、DPR）
const context = await browser.newContext({ ...devices['iPhone 13'] });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));

await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
await page.screenshot({ path: `${OUT}/gh-cover-mobile.png` });

// 进入第一则
const cards = page.locator('button:has-text("进入故事")');
console.log('卡片数:', await cards.count());
await cards.first().click();
await page.waitForTimeout(1800);
await page.screenshot({ path: `${OUT}/gh-shot1-mobile.png` });

const progress = await page.evaluate(() => document.querySelector('[class*="shotNum"]')?.textContent || '?');
const narration = await page.evaluate(() => document.querySelector('[class*="narration"]')?.textContent || '?');
console.log('1.8s 后进度:', progress);
console.log('字幕内容:', narration.slice(0, 60));

await page.waitForTimeout(1500);
const progress2 = await page.evaluate(() => document.querySelector('[class*="shotNum"]')?.textContent || '?');
const narration2 = await page.evaluate(() => document.querySelector('[class*="narration"]')?.textContent || '?');
console.log('3.3s 后进度:', progress2);
console.log('字幕内容:', narration2.slice(0, 80));

console.log('\nERRORS:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
