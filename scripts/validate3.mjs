import { chromium } from 'playwright';
import fs from 'fs';

const URL = 'http://127.0.0.1:5173/';
const OUT = 'D:/work_tools/WorkBuddy_work/cygs/qa';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));

// 拦截 speechSynthesis.speak 与 Howler，验证声音确实被触发
await page.addInitScript(() => {
  window.__speakCalls = [];
  if ('speechSynthesis' in window) {
    const orig = window.speechSynthesis.speak.bind(window.speechSynthesis);
    window.speechSynthesis.speak = (u) => { window.__speakCalls.push(u.text); return orig(u); };
  }
  window.__audioCtxCreated = false;
  const AC = window.AudioContext;
  window.AudioContext = class extends AC { constructor(...a) { super(...a); window.__audioCtxCreated = true; } };
});

await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
const cards = await page.locator('button:has-text("进入故事")').count();
console.log('封面故事卡片数:', cards);
await page.screenshot({ path: `${OUT}/v3-cover.png`, fullPage: true });

async function openAndShot(title, shotFile) {
  await page.locator(`button:has-text("封面")`).click().catch(() => {});
  await page.waitForTimeout(400);
  await page.locator(`button:has-text("${title}")`).first().click();
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `${OUT}/${shotFile}.png` });
  const speaks = await page.evaluate(() => window.__speakCalls.slice());
  console.log(`${title}: 累计TTS ${speaks.length} 次, 最新="${(speaks[speaks.length - 1] || '').slice(0, 34)}..."`);
}

await openAndShot('画蛇添足', 'v3-huashe');
await openAndShot('鹏程万里', 'v3-pengcheng');
await openAndShot('雪中送炭', 'v3-xuezhong');

// 点击互动是否也触发朗读
const before = await page.evaluate(() => window.__speakCalls.length);
let clicked = false;
for (let x = 400; x <= 880 && !clicked; x += 60) {
  for (let y = 240; y <= 460 && !clicked; y += 60) {
    await page.mouse.click(x, y);
    await page.waitForTimeout(90);
    const after = await page.evaluate(() => window.__speakCalls.length);
    if (after > before + 1) { console.log(`点击互动朗读触发 @(${x},${y})`); clicked = true; }
  }
}
if (!clicked) console.log('点击互动未触发新增朗读（可能未命中交互物体）');

const audioCtx = await page.evaluate(() => window.__audioCtxCreated);
console.log('AudioContext 已创建:', audioCtx);
console.log('\nCONSOLE ERRORS:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
fs.writeFileSync(`${OUT}/errors3.txt`, errors.join('\n'));
