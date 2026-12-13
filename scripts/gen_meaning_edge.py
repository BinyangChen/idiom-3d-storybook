#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
为每则成语生成「释义配音」：public/audio/<storyId>-meaning.mp3

需求：每个故事读完正文后，再读一遍成语释义。
释义文本来自故事配置里的 meaning 字段。

用法：
  python scripts/gen_meaning_edge.py
  python scripts/gen_meaning_edge.py --voice zh-CN-XiaoxiaoNeural --rate -12%
"""
import argparse
import asyncio
import re
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
STORIES_DIR = ROOT / 'src' / 'data' / 'stories'
AUDIO_DIR = ROOT / 'public' / 'audio'

DEFAULT_VOICE = 'zh-CN-XiaoxiaoNeural'
DEFAULT_RATE = '-12%'
# 释义前的引导语，让小朋友知道「故事讲完了，现在讲这个成语的意思」
LEAD_IN = '这个成语的意思是，'


def parse_meanings():
    """按 story 切块提取 id -> meaning，兼容多行与单行写法。"""
    found = {}
    for ts in sorted(STORIES_DIR.glob('*.ts')):
        if ts.name.startswith('_') or ts.name == 'quick.ts':
            continue
        text = ts.read_text(encoding='utf-8')
        # 每个 story 以「id: 'slug',」开头，切块后在本块内找 meaning
        marks = list(re.finditer(r"id:\s*'([a-z0-9-]+)'\s*,", text))
        for idx, m in enumerate(marks):
            start = m.end()
            end = marks[idx + 1].start() if idx + 1 < len(marks) else len(text)
            block = text[start:end]
            mm = re.search(r"meaning:\s*'([^']+)'", block)
            if mm:
                found[m.group(1)] = mm.group(1).strip()
    return found


async def gen_one(text, out, voice, rate):
    communicate = edge_tts.Communicate(text, voice, rate=rate)
    await communicate.save(str(out))


async def main_async(args):
    meanings = parse_meanings()
    if not meanings:
        print('未解析到任何释义，退出')
        sys.exit(1)
    print(f'共 {len(meanings)} 则释义，音色={args.voice}，语速={args.rate}')
    missing = [k for k, v in meanings.items() if len(v) < 4]
    if missing:
        print(f'[warn] 释义过短，可能解析有误：{missing}')

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    # 默认跳过已存在文件；--force 可全部重生成
    pending = [
        (sid, txt) for sid, txt in meanings.items()
        if args.force or not (AUDIO_DIR / f'{sid}-meaning.mp3').exists()
    ]
    print(f'待生成 {len(pending)} 段')
    done = 0
    for i, (sid, txt) in enumerate(pending, 1):
        out = AUDIO_DIR / f'{sid}-meaning.mp3'
        try:
            await gen_one(f'{LEAD_IN}{txt}', out, args.voice, args.rate)
            done += 1
            print(f'  [{i}/{len(pending)}] {sid} ({txt[:16]}…)')
        except Exception as e:
            print(f'  [warn] {sid}-meaning 失败: {e}')

    files = list(AUDIO_DIR.glob('*-meaning.mp3'))
    small = [p.name for p in files if p.stat().st_size < 2048]
    print(f'\n完成：新生成 {done} 段，现有释义音频 {len(files)} 个')
    if small:
        print(f'[warn] 体积异常小（可能失败）：{small}')
    size = sum(p.stat().st_size for p in files) / 1024
    print(f'释义音频总大小: {size:.0f} KB')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--voice', default=DEFAULT_VOICE)
    ap.add_argument('--rate', default=DEFAULT_RATE)
    ap.add_argument('--force', action='store_true', help='已存在也重新生成')
    args = ap.parse_args()
    asyncio.run(main_async(args))


if __name__ == '__main__':
    main()
