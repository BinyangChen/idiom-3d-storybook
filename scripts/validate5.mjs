import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:5173/';

const browser = await chromium.launch({ channel: 'chrome', headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

// 拦截 speak，记录但不主动触发 onend —— 用真实 TTS 节奏（headless 无语音会走 onerror 快速跳过）
await page.addInitScript(() => {
  window.__utterances = [];
  if ('speechSynthesis' in window) {
    const orig = window.speechSynthesis.speak.bind(window.speechSynthesis);
    window.speechSynthesis.speak = (u) => { window.__utterances.push(u.text); return orig(u); };
  }
});

await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
await page.locator('button:has-text("守株待兔")').first().click();

const progress = () => page.evaluate(() => document.querySelector('[class*="shotNum"]')?.textContent || '?');
await page.waitForTimeout(1000);
console.log('1s 后进度:', await progress());
await page.waitForTimeout(2500);
console.log('3.5s 后进度:', await progress());
const texts = await page.evaluate(() => window.__utterances.slice());
console.log('已朗读段数:', texts.length, '首段:', texts[0] || '(none)');
console.log('Errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
