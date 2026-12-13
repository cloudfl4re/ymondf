#!/usr/bin/env python3
"""Validate and convert recorded tape lines, then rebuild the tape data.

    python tools/tape_record.py --convert --build

Actors drop 48 kHz mono WAVs into ``docs/tape_source/recordings/<lang>/`` named
``tape_XX_YYY.wav`` (matching the ids in ``data/ymondf/tapes/tapes.json``).  With
``--convert`` every WAV/FLAC is turned into a 24 kHz mono OGG under
``assets/ymondf/sounds/tape/<lang>/``; with ``--build`` the tape data and lang
keys are regenerated afterwards.
"""

from __future__ import annotations

import argparse
import io
import json
import os
import shutil
import struct
import subprocess
import sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SOURCE = os.path.join(REPO, "docs", "tape_source", "recordings")
RES = os.path.join(REPO, "ymondf-next", "src", "main", "resources")
OGG_DIR = os.path.join(RES, "assets", "ymondf", "sounds", "tape")
FFMPEG = os.path.join(REPO, "..", "tools", "bin", "ffmpeg.exe")
PYTHON = sys.executable


def expected_lines() -> dict[str, dict]:
    path = os.path.join(RES, "data", "ymondf", "tapes", "tapes.json")
    with io.open(path, encoding="utf-8") as fh:
        data = json.load(fh)
    lines = {}
    for volume in data.get("volumes", []):
        for line in volume.get("lines", []):
            lines[line["id"]] = line
    return lines


def wav_info(path: str):
    """Return (sample_rate, channels, peak) for a PCM WAV, or None."""
    with io.open(path, "rb") as fh:
        head = fh.read(44)
        if len(head) < 44 or head[:4] != b"RIFF":
            return None
        channels = struct.unpack("<H", head[22:24])[0]
        rate = struct.unpack("<I", head[24:28])[0]
        bits = struct.unpack("<H", head[34:36])[0]
        fh.seek(44)
        peak = 0.0
        if bits == 16:
            chunk = fh.read(2)
            while chunk and len(chunk) == 2:
                sample = abs(struct.unpack("<h", chunk)[0]) / 32768.0
                peak = max(peak, sample)
                chunk = fh.read(2)
        return rate, channels, peak


def ffmpeg() -> str:
    if os.path.exists(FFMPEG):
        return FFMPEG
    found = shutil.which("ffmpeg")
    if found is None:
        raise SystemExit("找不到 ffmpeg：请放到 workspace/tools/bin/ffmpeg.exe 或加入 PATH")
    return found


def convert(lang: str) -> int:
    source = os.path.join(SOURCE, lang)
    target = os.path.join(OGG_DIR, lang)
    if not os.path.isdir(source):
        print("没有录制目录：" + source)
        return 1
    os.makedirs(target, exist_ok=True)
    binary = ffmpeg()
    problems = 0
    made = 0
    for name in sorted(os.listdir(source)):
        stem, ext = os.path.splitext(name)
        if ext.lower() not in (".wav", ".flac"):
            continue
        src = os.path.join(source, name)
        info = wav_info(src) if ext.lower() == ".wav" else None
        if info is not None:
            rate, channels, peak = info
            if channels != 1:
                print(f"[坏] {name}: {channels} 声道，需要单声道")
                problems += 1
                continue
            if rate not in (44100, 48000):
                print(f"[坏] {name}: 采样率 {rate} Hz，需要 44.1k/48k")
                problems += 1
                continue
            if peak > 0.94:
                print(f"[警告] {name}: 峰值 {peak:.2f}，接近削波（保留，请演员重录）")
        out = os.path.join(target, stem + ".ogg")
        result = subprocess.run(
            [binary, "-y", "-i", src, "-ac", "1", "-ar", "24000", "-c:a", "libvorbis",
             "-b:a", "48k", "-af", "highpass=f=80,loudnorm=I=-18:TP=-1.5:LRA=11", out],
            capture_output=True)
        if result.returncode != 0:
            print(f"[失败] {name}: {result.stderr.decode('utf-8', 'replace')[-160:]}")
            problems += 1
        else:
            made += 1
    print(f"转换完成：{made} 行，问题 {problems} 条")
    return 0 if problems == 0 else 2


def report(lang: str) -> int:
    lines = expected_lines()
    source = os.path.join(SOURCE, lang)
    present = set()
    if os.path.isdir(source):
        for name in os.listdir(source):
            stem, ext = os.path.splitext(name)
            if ext.lower() in (".wav", ".flac"):
                present.add(stem)
    missing = [line_id for line_id in lines if line_id not in present]
    print(f"应有 {len(lines)} 行，已交 {len(present)} 行，缺 {len(missing)} 行")
    for line_id in missing[:40]:
        print("  缺：" + line_id)
    if len(missing) > 40:
        print(f"  ……其余 {len(missing) - 40} 行省略")
    return 0 if not missing else 1


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--lang", default="zh_cn")
    parser.add_argument("--convert", action="store_true")
    parser.add_argument("--build", action="store_true")
    args = parser.parse_args()
    code = report(args.lang)
    if args.convert:
        code = max(code, convert(args.lang))
    if args.build:
        subprocess.run([PYTHON, "-X", "utf8", os.path.join(REPO, "tools", "tape_job.py"), "build"],
                       cwd=REPO)
    sys.exit(code)


if __name__ == "__main__":
    main()
