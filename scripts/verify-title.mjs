// 验证「第一幕先念标题，再念正文」在 GitHub Pages 子路径结构下的真实表现
import { chromium, devices } from 'playwright';

const BASE = 'http://127.0.0.1:8899/idiom-3d-storybook/';

const run = async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
  });
  const ctx = await browser.newContext(devices['iPhone 13']);
  const page = await ctx.newPage();

  const bad = [];
  const audio = [];
  page.on('response', (r) => {
    if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`);
    if (r.url().includes('.mp3')) audio.push(`${r.status()} ${r.url().split('/').pop()}`);
  });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.locator('button:has-text("进入故事")').first().click();

  const snap = async (label) => {
    const info = await page.evaluate(() => {
      const narr = document.querySelector('[class*="narration"]');
      const titleCard = document.querySelector('[class*="titleCard"]');
      const shotNum = document.querySelector('[class*="shotNum"]');
      return {
        title: titleCard ? titleCard.textContent : null,
        narration: narr ? narr.textContent : null,
        shot: shotNum ? shotNum.textContent : null,
      };
    });
    console.log(`[${label}] 幕=${info.shot} 标题卡=${JSON.stringify(info.title)} 字幕=${JSON.stringify((info.narration || '').slice(0, 40))}`);
  };

  await page.waitForTimeout(1000); await snap('1.0s');
  await page.waitForTimeout(1500); await snap('2.5s');
  await page.waitForTimeout(2000); await snap('4.5s');
  await page.waitForTimeout(2500); await snap('7.0s');
  await page.waitForTimeout(3000); await snap('10s');
  await page.waitForTimeout(4000); await snap('14s');

  console.log('\n=== mp3 请求 ===');
  console.log(audio.length ? audio.join('\n') : '(无)');
  console.log('\n=== HTTP 失败 ===');
  console.log(bad.length ? bad.join('\n') : '无');
  console.log('\n=== 控制台错误 ===');
  console.log(errors.length ? errors.slice(0, 5).join('\n') : '无');

  await browser.close();
};

run().catch((e) => { console.error(e); process.exit(1); });
