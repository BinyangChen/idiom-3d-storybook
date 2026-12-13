#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
为每则成语生成「标题配音」：public/audio/<storyId>-title.mp3

为什么要单独生成标题音频：
  第一幕的正文 mp3 播放时会直接盖掉浏览器 TTS 的「先念标题」逻辑，
  因此必须让标题成为一段真实音频，第一幕先播标题、再播正文。

用法：
  python scripts/gen_title_edge.py
  python scripts/gen_title_edge.py --voice zh-CN-XiaoxiaoNeural --rate -15%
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
DEFAULT_RATE = '-15%'  # 标题念得再慢一点，像老师在报题目


def parse_titles():
    """提取 story id -> 标题，兼容单行与多行两种写法。"""
    titles = {}
    for ts in sorted(STORIES_DIR.glob('*.ts')):
        if ts.name.startswith('_') or ts.name == 'quick.ts':
            continue
        text = ts.read_text(encoding='utf-8')
        # 单行：id: 'x', title: 'y'   /   多行：id: 'x',\n  title: 'y'
        for m in re.finditer(r"id:\s*'([a-z0-9-]+)'\s*,\s*(?:\n\s*)?title:\s*'([^']+)'", text):
            titles[m.group(1)] = m.group(2)
    return titles


async def gen_one(text, out, voice, rate):
    communicate = edge_tts.Communicate(text, voice, rate=rate)
    await communicate.save(str(out))


async def main_async(args):
    titles = parse_titles()
    if not titles:
        print('未解析到任何标题，退出')
        sys.exit(1)
    print(f'共 {len(titles)} 则标题，音色={args.voice}，语速={args.rate}')

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    done = 0
    pending = [(sid, t) for sid, t in titles.items() if not (AUDIO_DIR / f'{sid}-title.mp3').exists()]
    print(f'待生成 {len(pending)} 段')
    for i, (sid, title) in enumerate(pending, 1):
        out = AUDIO_DIR / f'{sid}-title.mp3'
        try:
            # 标题后加句号，让 TTS 自然收尾，播放时听感更像「报完题目」
            await gen_one(f'{title}。', out, args.voice, args.rate)
            done += 1
            if i % 10 == 0:
                print(f'  已生成 {i}/{len(pending)}')
        except Exception as e:
            print(f'  [warn] {sid}-title 失败: {e}')

    files = list(AUDIO_DIR.glob('*-title.mp3'))
    print(f'\n完成：新生成 {done} 段，现有标题音频 {len(files)} 个')
    size = sum(p.stat().st_size for p in files) / 1024
    print(f'标题音频总大小: {size:.0f} KB')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--voice', default=DEFAULT_VOICE)
    ap.add_argument('--rate', default=DEFAULT_RATE)
    args = ap.parse_args()
    asyncio.run(main_async(args))


if __name__ == '__main__':
    main()
