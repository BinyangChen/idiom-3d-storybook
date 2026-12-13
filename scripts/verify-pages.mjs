import { chromium, devices } from 'playwright';
const URL = 'http://127.0.0.1:8899/idiom-3d-storybook/';

const browser = await chromium.launch({ channel: 'chrome', headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const context = await browser.newContext({ ...devices['iPhone 13'] });
const page = await context.newPage();
const errors = [], audio404 = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('response', (r) => { if (r.url().includes('.mp3') && r.status() >= 400) audio404.push(r.url()); });

// 记录 audio 播放调用
await page.addInitScript(() => {
  window.__audioLoads = [];
  const OrigAudio = window.Audio;
  window.Audio = function(src) {
    const a = new OrigAudio();
    window.__audioLoads.push(src);
    return a;
  };
});

await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.locator('button:has-text("进入故事")').first().click();

const progress = () => page.evaluate(() => document.querySelector('[class*="shotNum"]')?.textContent || '?');
const narration = () => page.evaluate(() => document.querySelector('[class*="narration"]')?.textContent || '');

await page.waitForTimeout(2000);
console.log('2s 后:', await progress(), '| 字幕长度:', (await narration()).length);
await page.waitForTimeout(4000);
console.log('6s 后:', await progress(), '| 字幕长度:', (await narration()).length);
await page.waitForTimeout(4000);
console.log('10s 后:', await progress(), '| 字幕长度:', (await narration()).length);

const loads = await page.evaluate(() => window.__audioLoads.slice());
console.log('音频请求数:', loads.length, loads[0] || '(none)');
console.log('音频 404:', audio404.length ? audio404.join(', ') : 'none');
console.log('控制台错误:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
