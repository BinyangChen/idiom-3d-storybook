#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
用 edge-tts（免费、免密钥的微软神经网络语音）为 30 则成语 × 4 分镜生成旁白 mp3。
输出到 public/audio/<storyId>-<shotId>.mp3，与 registry.ts 注入的 narrationAudio 路径一致。

用法：
  python scripts/gen_narration_edge.py                      # 默认温柔女声 Xiaoxiao
  python scripts/gen_narration_edge.py --voice zh-CN-YunjianNeural   # 换男声
  python scripts/gen_narration_edge.py --rate -10%          # 放慢语速
"""
import argparse
import asyncio
import json
import re
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
STORIES_DIR = ROOT / 'src' / 'data' / 'stories'
AUDIO_DIR = ROOT / 'public' / 'audio'
MANIFEST = ROOT / 'src' / 'data' / 'narration-manifest.json'

DEFAULT_VOICE = 'zh-CN-XiaoxiaoNeural'  # 温柔亲切的绘本姐姐
DEFAULT_RATE = '-12%'                   # 放慢，适合小朋友跟读


def parse_stories():
    """解析两种配置格式，输出 [(story_id, [(shot_id, narration), ...]), ...]"""
    result = []
    for ts in sorted(STORIES_DIR.glob('*.ts')):
        if ts.name.startswith('_') or ts.name in ('quick.ts',):
            continue
        text = ts.read_text(encoding='utf-8')
        blocks = list(re.finditer(r"makeStory\(\{[\s\S]*?\n  \}\)", text))
        if blocks:
            for block in blocks:
                seg = block.group(0)
                idm = re.search(r"id:\s*'([a-z0-9-]+)'", seg)
                if not idm:
                    continue
                narrations = re.findall(r"narration:\s*'([^']*)'", seg)
                if narrations:
                    result.append((idm.group(1), [(f's{i+1}', n) for i, n in enumerate(narrations)]))
            continue
        m = re.search(r"id:\s*'([a-z0-9-]+)',\s*\n\s*title:\s*'[^']+'", text)
        if not m:
            continue
        shots = [(sm.group(1), sm.group(2)) for sm in re.finditer(r"shot\('(s\d+)',\s*'([^']*)'", text)]
        if shots:
            result.append((m.group(1), shots))
    return result


def build_manifest(stories, title_map):
    """生成前端可直接读取的旁白清单，含标题（第一镜前置）。"""
    data = {}
    for sid, shots in stories:
        title = title_map.get(sid, '')
        arr = []
        for i, (shid, narration) in enumerate(shots):
            text = f'{title}。{narration}' if i == 0 else narration
            arr.append({'shot': shid, 'text': text, 'audio': f'/audio/{sid}-{shid}.mp3'})
        data[sid] = arr
    MANIFEST.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'已生成清单: {MANIFEST}')


def parse_titles():
    """提取 story id -> 标题。"""
    titles = {}
    for ts in sorted(STORIES_DIR.glob('*.ts')):
        if ts.name.startswith('_') or ts.name == 'quick.ts':
            continue
        text = ts.read_text(encoding='utf-8')
        for m in re.finditer(r"id:\s*'([a-z0-9-]+)',\s*\n\s*title:\s*'([^']+)'", text):
            titles[m.group(1)] = m.group(2)
    return titles


async def gen_one(text, out, voice, rate, volume):
    communicate = edge_tts.Communicate(text, voice, rate=rate, volume=volume)
    await communicate.save(str(out))


async def main_async(args):
    stories = parse_stories()
    if not stories:
        print('未解析到任何故事，退出')
        sys.exit(1)
    total = sum(len(s) for _, s in stories)
    print(f'共 {len(stories)} 则 / {total} 段旁白，音色={args.voice}，语速={args.rate}')

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    build_manifest(stories, parse_titles())

    done = 0
    for retry in range(2):
        pending = [(sid, shid, text) for sid, shots in stories for shid, text in shots
                   if not (AUDIO_DIR / f'{sid}-{shid}.mp3').exists()]
        if not pending:
            break
        print(f'\n第 {retry+1} 轮，待生成 {len(pending)} 段...')
        for i, (sid, shid, text) in enumerate(pending, 1):
            out = AUDIO_DIR / f'{sid}-{shid}.mp3'
            try:
                await gen_one(text, out, args.voice, args.rate, args.volume)
                done += 1
                if i % 10 == 0:
                    print(f'  已生成 {i}/{len(pending)}')
            except Exception as e:
                print(f'  [warn] {sid}-{shid} 失败: {e}')
    print(f'\n完成：新生成 {done} 段，共 {len(list(AUDIO_DIR.glob("*.mp3")))} 个 mp3 文件')
    size = sum(p.stat().st_size for p in AUDIO_DIR.glob('*.mp3')) / 1024 / 1024
    print(f'音频总大小: {size:.1f} MB')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--voice', default=DEFAULT_VOICE)
    ap.add_argument('--rate', default=DEFAULT_RATE)
    ap.add_argument('--volume', default='+0%')
    args = ap.parse_args()
    asyncio.run(main_async(args))


if __name__ == '__main__':
    main()
