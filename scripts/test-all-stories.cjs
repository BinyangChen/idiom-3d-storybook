/**
 * 全量自测：逐一进入 30 则成语，逐幕检查
 *  - 该幕 mp3 是否 200/206
 *  - 播报器是否真的在走（currentTime 增长）
 *  - 是否出现 mp3 与 TTS 同时发声（叠音）
 *  - 字幕是否在逐字出现
 *  - 最后一幕是否进入释义阶段（抽查）
 *
 * 用法：node scripts/test-all-stories.cjs [--limit N] [--no-meaning]
 */
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8897/';
const args = process.argv.slice(2);
const limitArg = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : 0;
const checkMeaning = !args.includes('--no-meaning');
const OUT = path.join(process.cwd(), 'qa', 'audio-test-report.json');

const SHOT_SAMPLE_MS = 3600;   // 每幕采样时长（覆盖标题→正文切换）
const FIRST_SAMPLE_MS = 4600;  // 第一幕多等一会，要跨过标题

(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: [
      '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist',
      '--autoplay-policy=no-user-gesture-required', '--mute-audio',
    ],
  });
  const ctx = await browser.newContext(
    process.env.MOBILE
      ? { ...devices['iPhone 13'], browserName: undefined }
      : { viewport: { width: 1280, height: 900 } },
  );
  const page = await ctx.newPage();

  const mediaLog = [];
  page.on('response', (r) => {
    const u = r.url();
    if (u.includes('/audio/') && u.endsWith('.mp3')) {
      mediaLog.push({ file: decodeURIComponent(u.split('/').pop()), status: r.status() });
    }
  });
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => consoleErrors.push('PAGEERROR: ' + e.message));

  await page.goto(BASE, { waitUntil: 'networkidle' });
  const cards = page.locator('button:has-text("进入故事")');
  const total = await cards.count();
  const runCount = limitArg > 0 ? Math.min(limitArg, total) : total;
  console.log(`[cover] 共 ${total} 则，本次测试 ${runCount} 则`);

  const hasDebug = await page.evaluate(() => typeof window.__narrationState === 'function');
  if (!hasDebug) { console.error('!! 播放器调试接口缺失，构建版本不对'); process.exit(2); }

  const readState = () => page.evaluate(() => (window.__narrationState ? window.__narrationState() : null));
  const readSub = () => page.evaluate(() => {
    const el = document.querySelector('[class*="narration"]');
    return el ? el.innerText.replace('▍', '').trim() : '';
  });

  const results = [];
  const failures = [];

  for (let s = 0; s < runCount; s++) {
    const card = cards.nth(s);
    const cardTitle = (await card.locator('[class*="cardTitle"]').innerText()).trim();
    await card.click();
    await page.waitForTimeout(450);

    const storyTitle = await page.locator('[class*="storyTitle"]').first().innerText();
    const shotNumText = await page.locator('[class*="shotNum"]').first().innerText();
    const totalShots = Number(shotNumText.split('/')[1].trim());
    console.log(`\n=== [${s + 1}/${runCount}] ${cardTitle} (${storyTitle}) · ${totalShots} 幕 ===`);

    const storyMediaStart = mediaLog.length;

    for (let k = 0; k < totalShots; k++) {
      const isLast = k === totalShots - 1;
      const mediaStart = mediaLog.length;
      const sampleMs = (s === 0 && k === 0) || k === 0 ? FIRST_SAMPLE_MS : SHOT_SAMPLE_MS;

      const samples = [];
      const started = Date.now();
      while (Date.now() - started < sampleMs) {
        const st = await readState();
        const sub = await readSub();
        samples.push({ ...(st || {}), sub });
        await page.waitForTimeout(380);
      }

      const maxTime = Math.max(...samples.map((x) => x.currentTime || 0));
      const played = samples.some((x) => x.playing) || maxTime > 0.3;
      const stacked = samples.some((x) => x.ttsActive && x.playing);
      const maxSubLen = Math.max(...samples.map((x) => (x.sub || '').length));
      const lastSub = samples[samples.length - 1].sub || '';
      // 注意：该幕的 mp3 请求可能在本轮采样开始前（点击「下一幕」的瞬间）就已发出，
      // 所以按「本次故事开始后 + 文件名含 -sN」过滤，而不是按本轮起始索引切片。
      const mp3 = mediaLog.slice(storyMediaStart).filter((m) => m.file.includes(`-s${k + 1}.mp3`));
      const mp3Ok = mp3.some((m) => m.status === 200 || m.status === 206);

      const ok = played && !stacked && mp3Ok && maxSubLen > 4;
      const line = `  第${k + 1}幕 | mp3:${mp3.length ? mp3.map((m) => m.status).join(',') : '无请求'} | 播放:${played ? '有' : '无'}(${maxTime.toFixed(1)}s) | 叠音:${stacked ? '是' : '否'} | 字幕:${maxSubLen}字`;
      console.log((ok ? '  ✓' : '  ✗') + line);

      results.push({ story: cardTitle, shot: k + 1, mp3: mp3.map((m) => m.status), played, maxTime, stacked, maxSubLen, ok, lastSub });
      if (!ok) {
        failures.push(`${cardTitle} 第${k + 1}幕: played=${played} mp3=${JSON.stringify(mp3.map((m) => m.status))} stacked=${stacked} subLen=${maxSubLen}`);
      }

      // 最后一幕：等待进入释义阶段
      if (isLast && checkMeaning) {
        const mStart = mediaLog.length;
        let meaningShown = false;
        const deadline = Date.now() + 26000;
        while (Date.now() < deadline) {
          const shown = await page.evaluate(() => !!document.querySelector('[class*="meaningWrap"]'));
          if (shown) { meaningShown = true; break; }
          await page.waitForTimeout(500);
        }
        // 释义是逐字显示的，找到卡片后再等文本打出来（最多 8s）
        let meaningText = '';
        if (meaningShown) {
          const textDeadline = Date.now() + 8000;
          while (Date.now() < textDeadline) {
            meaningText = await page.evaluate(() => {
              const el = document.querySelector('[class*="meaningText"]');
              return el ? el.innerText.replace('▍', '').trim() : '';
            });
            if (meaningText.length > 10) break;
            await page.waitForTimeout(300);
          }
        }
        const mMedia = mediaLog.slice(mStart).filter((m) => m.file.includes('-meaning.mp3'));
        const mOk = meaningShown && mMedia.some((m) => m.status === 200 || m.status === 206) && meaningText.length > 10;
        console.log(`  ${mOk ? '✓' : '✗'} 释义 | 画面:${meaningShown ? '有' : '无'} | mp3:${mMedia.length ? mMedia.map((m) => m.status).join(',') : '无'} | 文本:${meaningText.slice(0, 18)}…`);
        results.push({ story: cardTitle, shot: 'meaning', meaningShown, mMedia: mMedia.map((m) => m.status), meaningText: meaningText.slice(0, 30), ok: mOk });
        if (!mOk) failures.push(`${cardTitle} 释义: shown=${meaningShown} mp3=${JSON.stringify(mMedia.map((m) => m.status))} textLen=${meaningText.length}`);
      }

      // 推进到下一幕（最后一幕用返回封面）
      if (!isLast) {
        const nextBtn = page.locator('button:has-text("下一幕")').first();
        await nextBtn.click();
        await page.waitForTimeout(350);
      }
    }

    await page.locator('button:has-text("封面")').first().click();
    await page.waitForTimeout(450);
  }

  const uniqueErrors = [...new Set(consoleErrors)].slice(0, 8);
  console.log(`\n=== 汇总 ===`);
  console.log(`测试 ${runCount} 则故事，${results.filter((r) => r.shot !== 'meaning').length} 幕，失败 ${failures.length} 项`);
  if (failures.length) console.log('失败明细:\n' + failures.join('\n'));
  console.log(`控制台错误 ${consoleErrors.length} 条${uniqueErrors.length ? ': ' + uniqueErrors.join(' | ') : ''}`);

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify({ when: new Date().toISOString(), runCount, results, failures, consoleErrors }, null, 2));
  console.log(`报告: ${OUT}`);

  await browser.close();
  process.exit(failures.length ? 1 : 0);
})();
