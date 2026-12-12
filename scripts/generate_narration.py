#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Fish Audio 情感旁白一键生成脚本。
用法：
  1) 在项目根目录 .env 写入 FISH_API_KEY=你的密钥（或 export FISH_API_KEY）
  2) python scripts/generate_narration.py
脚本会读取 src/data/stories/*.ts，解析每则故事的旁白，逐镜合成 mp3 到 public/audio/，
文件名与 registry.ts 注入的 narrationAudio 路径一一对应：<故事id>-<分镜id>.mp3。
可用 --reference-id 指定克隆音色，默认使用儿童故事推荐的温柔音色。
"""
import os
import re
import sys
import json
import time
import urllib.request
import urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STORIES_DIR = ROOT / 'src' / 'data' / 'stories'
AUDIO_DIR = ROOT / 'public' / 'audio'

DEFAULT_REFERENCE_ID = '974cff79957e4b96b13256d90df4ff11'  # 温柔故事音色
FISH_TTS_URL = 'https://api.fish.audio/v1/tts'


def load_env_key() -> str:
    key = os.environ.get('FISH_API_KEY', '')
    if key:
        return key
    env_file = ROOT / '.env'
    if env_file.exists():
        for line in env_file.read_text(encoding='utf-8').splitlines():
            line = line.strip()
            if line.startswith('FISH_API_KEY='):
                return line.split('=', 1)[1].strip().strip('"').strip("'")
    return ''


def parse_stories():
    """从 TS 配置解析 (story_id, [(shot_id, narration), ...])。

    支持两种配置写法：
    1) 老格式：shot('s1', '旁白', ...) —— 单故事单文件
    2) makeStory 工厂格式：id: 'xxx' + scenes 中 narration: '旁白' —— 批量故事文件
    """
    result = []
    for ts in sorted(STORIES_DIR.glob('*.ts')):
        if ts.name.startswith('_') or ts.name in ('quick.ts', '_kit.ts'):
            continue
        text = ts.read_text(encoding='utf-8')

        # 格式 2：makeStory({ id: 'xxx', ... narration: '...' })
        story_blocks = list(re.finditer(r"makeStory\(\{[\s\S]*?\n  \}\)", text))
        if story_blocks:
            for block in story_blocks:
                seg = block.group(0)
                idm = re.search(r"id:\s*'([a-z0-9-]+)'", seg)
                if not idm:
                    continue
                story_id = idm.group(1)
                narrations = re.findall(r"narration:\s*'([^']*)'", seg)
                shots = [(f's{i + 1}', n) for i, n in enumerate(narrations)]
                if shots:
                    result.append((story_id, shots))
            continue

        # 格式 1：shot('sN', '旁白' ...)
        # 故事 id 必须与 title 相邻出现，避免误取 mark/ring 等道具 id
        m = re.search(r"id:\s*'([a-z0-9-]+)',\s*\n\s*title:\s*'[^']+'", text)
        if not m:
            continue
        story_id = m.group(1)
        shots = []
        for sm in re.finditer(r"shot\('(s\d+)',\s*'([^']*)'", text):
            shots.append((sm.group(1), sm.group(2)))
        if shots:
            result.append((story_id, shots))
    return result


def synthesize(text: str, key: str, reference_id: str, out: Path) -> bool:
    payload = json.dumps({
        'text': text,
        'reference_id': reference_id,
        'format': 'mp3',
        'latency': 'normal',
    }).encode('utf-8')
    req = urllib.request.Request(
        FISH_TTS_URL,
        data=payload,
        headers={
            'Authorization': f'Bearer {key}',
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0',
        },
        method='POST',
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = resp.read()
        if len(data) < 1000:
            print(f'    [warn] 返回数据过小({len(data)}B)，可能是错误响应，跳过')
            return False
        out.write_bytes(data)
        return True
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8', 'ignore')[:500]
        print(f'    [error] HTTP {e.code}: {body}')
        return False
    except Exception as e:
        print(f'    [error] {e}')
        return False


def main():
    if '--list' in sys.argv:
        stories = parse_stories()
        total = sum(len(shots) for _, shots in stories)
        for sid, shots in stories:
            print(f'{sid}: {len(shots)} 镜')
        print(f'共 {len(stories)} 则 / {total} 段旁白')
        return

    key = load_env_key()
    if not key:
        print('未检测到 FISH_API_KEY。请在项目根目录 .env 写入 FISH_API_KEY=你的密钥，或 export FISH_API_KEY。')
        sys.exit(1)
    ref = sys.argv[sys.argv.index('--reference-id') + 1] if '--reference-id' in sys.argv else DEFAULT_REFERENCE_ID
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    stories = parse_stories()
    total = sum(len(shots) for _, shots in stories)
    print(f'检测到 {len(stories)} 则故事 / {total} 段旁白，音色 reference_id={ref}')

    done = 0
    failed = 0
    for story_id, shots in stories:
        print(f'\n[{story_id}]')
        for shot_id, narration in shots:
            out = AUDIO_DIR / f'{story_id}-{shot_id}.mp3'
            if out.exists() and out.stat().st_size > 1000:
                print(f'  {shot_id}: 已存在，跳过')
                done += 1
                continue
            print(f'  {shot_id}: 合成中 -> {out.name}')
            ok = synthesize(narration, key, ref, out)
            if ok:
                print(f'    ok ({out.stat().st_size} bytes)')
                done += 1
            else:
                failed += 1
            time.sleep(0.4)  # 轻微限速，避免触发风控

    print(f'\n完成：成功 {done} / 失败 {failed} / 共 {total}')
    print(f'音频目录：{AUDIO_DIR}')


if __name__ == '__main__':
    main()
