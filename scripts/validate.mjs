import { chromium } from 'playwright';
import fs from 'fs';

const URL = 'http://127.0.0.1:5173/';
const OUT = 'D:/work_tools/WorkBuddy_work/cygs/qa';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
});

const errors = [];
const logs = [];

async function run(viewport, tag) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${tag}] ${m.text()}`); else logs.push(`[${tag}] ${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${tag}] PAGEERROR: ${e.message}`));

  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/${tag}-cover.png` });

  // 进入第一则故事
  const cards = page.locator('button:has-text("进入故事")');
  const count = await cards.count();
  console.log(`[${tag}] 封面故事卡片数: ${count}`);
  await cards.first().click();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${OUT}/${tag}-shot1.png` });

  // 下一幕
  await page.locator('button:has-text("下一幕")').click();
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${OUT}/${tag}-shot2.png` });

  // 打开释义卡
  await page.locator('button:has-text("释义")').click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${tag}-info.png` });

  await ctx.close();
}

await run({ width: 1280, height: 720 }, 'desktop');
await run({ width: 390, height: 844 }, 'mobile');

await browser.close();

console.log('\n=== CONSOLE ERRORS ===');
console.log(errors.length ? errors.join('\n') : 'none');
console.log('\n=== SCREENSHOTS ===');
console.log(fs.readdirSync(OUT).join('\n'));
fs.writeFileSync(`${OUT}/errors.txt`, errors.join('\n'));
