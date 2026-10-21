#!/usr/bin/env python3
"""Create a non-destructive, caption-backed SVG/Remotion project."""
from __future__ import annotations

import argparse
import json
import math
import re
import shutil
from datetime import datetime, timezone
from pathlib import Path

AUDIO_EXTENSIONS = {'.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac', '.mp4'}
TIME = r'(\d+):(\d{2}):(\d{2})[,.](\d{1,3})'
TIMING = re.compile(r'^\s*' + TIME + r'\s*-->\s*' + TIME + r'(?:\s+.*)?$')


def read_text(path: Path) -> tuple[str, str]:
    data = path.read_bytes()
    candidates = ['utf-16'] if data.startswith((b'\xff\xfe', b'\xfe\xff')) else ['utf-8-sig', 'gb18030']
    for encoding in candidates:
        try:
            return data.decode(encoding).replace('\r\n', '\n').replace('\r', '\n'), encoding
        except UnicodeDecodeError:
            pass
    raise ValueError('Cannot decode subtitles as UTF-8, UTF-16 BOM or GB18030.')


def time_ms(groups: tuple[str, ...]) -> int:
    h, m, s, fraction = groups
    if int(m) > 59 or int(s) > 59:
        raise ValueError('Minute and second values must be below 60.')
    return ((int(h) * 60 + int(m)) * 60 + int(s)) * 1000 + int(fraction.ljust(3, '0'))


def parse_srt(text: str) -> tuple[list[dict], list[str]]:
    cues, warnings = [], []
    for block in re.split(r'\n[ \t]*\n+', text.strip()):
        lines = block.strip().splitlines()
        if not lines:
            continue
        timing_index = 1 if lines[0].strip().isdigit() else 0
        if timing_index >= len(lines) or not (match := TIMING.match(lines[timing_index])):
            raise ValueError(f'Invalid subtitle timing near: {lines[0][:80]}')
        start, end = time_ms(match.groups()[:4]), time_ms(match.groups()[4:])
        if end <= start:
            raise ValueError(f'Cue ending before its start: {lines[0]}')
        caption_lines = [re.sub(r'</?(?:i|b|u|font)(?:\s[^>]*)?>', '', s.strip(), flags=re.I)
                         for s in lines[timing_index + 1:] if s.strip()]
        if not caption_lines:
            raise ValueError(f'Empty subtitle cue: {lines[0]}')
        cues.append({'id': len(cues) + 1, 'sourceId': lines[0] if timing_index else None,
                     'startMs': start, 'endMs': end, 'lines': caption_lines,
                     'text': '\n'.join(caption_lines)})
    if not cues:
        raise ValueError('No subtitle cues found.')
    cues.sort(key=lambda c: (c['startMs'], c['endMs']))
    for previous, current in zip(cues, cues[1:]):
        if current['startMs'] < previous['endMs']:
            warnings.append(f'Overlapping cues {previous["id"]} and {current["id"]}; resolve display before delivery.')
    return cues, warnings


def initialize(args: argparse.Namespace) -> dict:
    source = args.srt.expanduser().resolve(strict=True)
    target = args.output.expanduser().resolve()
    if target.exists():
        raise ValueError(f'Output directory already exists; choose a new directory: {target}')
    if args.start < 0 or (args.duration is not None and args.duration <= 0):
        raise ValueError('Start must be non-negative and duration must be positive.')
    if args.width < 320 or args.height < 240 or args.fps < 1:
        raise ValueError('Invalid dimensions or frame rate.')
    text, encoding = read_text(source)
    all_cues, warnings = parse_srt(text)
    start_ms = round(args.start * 1000)
    source_end = max(c['endMs'] for c in all_cues)
    if start_ms >= source_end:
        raise ValueError('Requested start is outside the subtitle duration.')
    requested_end = start_ms + round(args.duration * 1000) if args.duration is not None else source_end
    clip_end = min(requested_end, source_end)
    selected = []
    for cue in all_cues:
        if cue['endMs'] <= start_ms or cue['startMs'] >= clip_end:
            continue
        if args.complete_cues and (cue['startMs'] < start_ms or cue['endMs'] > clip_end):
            continue
        adjusted = dict(cue)
        adjusted['sourceStartMs'], adjusted['sourceEndMs'] = cue['startMs'], cue['endMs']
        adjusted['startMs'] = max(cue['startMs'], start_ms) - start_ms
        adjusted['endMs'] = min(cue['endMs'], clip_end) - start_ms
        adjusted['partial'] = cue['startMs'] < start_ms or cue['endMs'] > clip_end
        if adjusted['partial']:
            warnings.append(f'Cue {cue["id"]} crosses the requested range; confirm the cut or use --complete-cues.')
        selected.append(adjusted)
    if not selected:
        raise ValueError('No cues in this range. Expand the range or omit --complete-cues.')
    duration = (clip_end - start_ms) / 1000
    frames = math.ceil(duration * args.fps)
    duration = frames / args.fps
    content_end = max(c['endMs'] for c in selected) / 1000
    candidates = sorted(p for p in source.parent.iterdir()
                        if p.is_file() and p.stem.casefold() == source.stem.casefold()
                        and p.suffix.lower() in AUDIO_EXTENSIONS)
    audio = args.audio.expanduser().resolve(strict=True) if args.audio else (candidates[0] if len(candidates) == 1 else None)
    if audio and (not audio.is_file() or audio.suffix.lower() not in AUDIO_EXTENSIONS):
        raise ValueError(f'Unsupported audio file: {audio}')
    if len(candidates) > 1 and not args.audio:
        warnings.append('Multiple matching audio files found; ask the user to select one before a voiced sample.')
    if not audio:
        warnings.append('No narration selected. Continue with keyframes; confirm the audio plan before the animation sample.')
    for cue in selected:
        if len(''.join(cue['lines'])) > 68:
            warnings.append(f'Cue {cue["id"]} may need subtitle reflow for distant viewing.')
    template = Path(__file__).resolve().parents[1] / 'assets' / 'project-template'
    shutil.copytree(template, target)
    (target / 'public').mkdir(exist_ok=True)
    (target / 'src').mkdir(exist_ok=True)
    shutil.copy2(source, target / 'public' / 'source.srt')
    audio_filename = None
    if audio:
        audio_filename = 'narration' + audio.suffix.lower()
        shutil.copy2(audio, target / 'public' / audio_filename)
    title = args.title or source.stem
    project = {'title': title, 'titleLines': [title[:12], title[12:24]], 'cityName': '',
               'width': args.width, 'height': args.height, 'fps': args.fps,
               'durationInFrames': frames, 'durationSeconds': duration,
               'contentEndSeconds': content_end, 'sourceStartSeconds': args.start,
               'audioFile': audio_filename, 'audioDecision': 'matched' if audio else 'pending',
               'subtitleFontSize': 46, 'subtitleCharsPerLine': 34}
    split = min(selected[0]['endMs'] / 1000, duration)
    scenes = [{'id': 'opening', 'kind': 'community', 'start': 0, 'end': split,
               'titleLines': project['titleLines'], 'purpose': '待按新稿件设计',
               'camera': {'from': {'x': 0, 'y': 0, 'scale': 1}, 'to': {'x': -12, 'y': -8, 'scale': 1.025}}}]
    if split < duration:
        scenes.append({'id': 'content', 'kind': 'document', 'start': split, 'end': duration,
                       'titleLines': ['材料与生活'], 'documentLabel': '办事材料', 'cityName': '',
                       'purpose': '素材样板，必须改成新稿件的内容镜头',
                       'camera': {'from': {'x': 0, 'y': 0, 'scale': 1}, 'to': {'x': -20, 'y': -5, 'scale': 1.035}}})
    now = datetime.now(timezone.utc).isoformat()
    write_json = lambda name, data: (target / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    write_json('project.json', project)
    write_json('src/captions.json', selected)
    write_json('storyboard.json', {'status': 'draft', 'style': 'city-life-picturebook', 'scenes': scenes})
    write_json('review-state.json', {'phase': 'keyframes', 'visual': {'status': 'pending', 'evidence': None},
                                    'sample': {'status': 'pending', 'evidence': None, 'fingerprint': None},
                                    'final': {'status': 'pending', 'evidence': None}})
    info = {'sourceSrt': str(source), 'encoding': encoding, 'sourceAudio': str(audio) if audio else None,
            'audioCandidates': [str(p) for p in candidates], 'sourceRangeMs': [start_ms, clip_end],
            'sourceDurationMs': source_end, 'contentEndSeconds': content_end,
            'tailHoldSeconds': max(0, duration - content_end), 'warnings': warnings,
            'sourceCues': all_cues, 'createdAt': now}
    write_json('source-info.json', info)
    return {'project': str(target), 'cueCount': len(selected), 'durationSeconds': duration,
            'contentEndSeconds': content_end, 'audio': audio_filename, 'warnings': warnings}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('srt', type=Path)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--audio', type=Path)
    parser.add_argument('--title')
    parser.add_argument('--start', type=float, default=0)
    parser.add_argument('--duration', type=float)
    parser.add_argument('--complete-cues', action='store_true')
    parser.add_argument('--width', type=int, default=1920)
    parser.add_argument('--height', type=int, default=1080)
    parser.add_argument('--fps', type=int, default=30)
    try:
        result = initialize(parser.parse_args())
    except (ValueError, OSError) as error:
        parser.exit(2, f'Error: {error}\n')
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
