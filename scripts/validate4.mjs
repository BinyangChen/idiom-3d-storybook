import { chromium } from 'playwright';
import fs from 'fs';

const URL = 'http://127.0.0.1:5173/';
const OUT = 'D:/work_tools/WorkBuddy_work/cygs/qa';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));

// 拦截 speechSynthesis.speak，记录每次朗读的文本、语速；并模拟 onend 完成事件
await page.addInitScript(() => {
  window.__utterances = [];
  if ('speechSynthesis' in window) {
    const orig = window.speechSynthesis.speak.bind(window.speechSynthesis);
    window.speechSynthesis.speak = (u) => {
      window.__utterances.push({ text: u.text, rate: u.rate, pitch: u.pitch });
      // 立刻触发完成，加速测试（真实环境按真实语速）
      setTimeout(() => { try { u.onend && u.onend(); } catch (e) {} }, 20);
      return orig(u);
    };
  }
});

await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.locator('button:has-text("守株待兔")').first().click();
await page.waitForTimeout(3500);

const data = await page.evaluate(() => ({
  utterances: window.__utterances.slice(),
  progress: document.querySelector('[class*="shotNum"]')?.textContent || '',
}));
console.log('=== 朗读分段（前 12 段）===');
data.utterances.slice(0, 12).forEach((u, i) => console.log(`${i}: rate=${u.rate} pitch=${u.pitch} | ${u.text}`));
console.log('\n第一段是否含标题两次:', (data.utterances[0]?.text.match(/守株待兔/g) || []).length >= 2);
console.log('总朗读段数:', data.utterances.length);
console.log('语速统一为 0.72:', data.utterances.every((u) => Math.abs(u.rate - 0.72) < 0.001));
console.log('当前分镜进度:', data.progress);

// 观察是否「读完才翻页」：重置计数，进入下一镜后统计该镜朗读段数
await page.evaluate(() => { window.__utterances = []; });
await page.locator('button:has-text("下一幕")').click();
await page.waitForTimeout(2000);
const shot2 = await page.evaluate(() => window.__utterances.slice());
console.log('\n第二镜朗读段数:', shot2.length, '(应为多段，说明分句朗读生效)');
console.log('第二镜首段:', shot2[0]?.text || '(无)');
console.log('\nCONSOLE ERRORS:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
fs.writeFileSync(`${OUT}/errors4.txt`, errors.join('\n'));
