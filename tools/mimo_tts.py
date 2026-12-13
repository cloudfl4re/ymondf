#!/usr/bin/env python3
"""Batch text-to-speech through Xiaomi MiMo token-plan API.

Reads lines from a JSON job file, synthesises each line with
``mimo-v2.5-tts-voicedesign`` and writes OGG Vorbis next to the mod's sound
assets. Results are cached by content hash so re-runs only synthesise lines
that changed.

Usage (from the repository root):

    python tools/mimo_tts.py --job docs/tape_source/job_vol_01.json
    python tools/mimo_tts.py --job ... --limit 5 --dry-run

Job file:

    {
      "model": "mimo-v2.5-tts-voicedesign",
      "lang": "zh_cn",
      "out_dir": "ymondf-next/src/main/resources/assets/ymondf/sounds",
      "lines": [
        {"id": "tape_01_001", "voice": "老井守，六十多岁...", "text": "台词。"},
        ...
      ]
    }

The API key is read from ``%USERPROFILE%/.dsh/.credentials.yaml`` (entry
``XIAOMI_TOKEN_PLAN_CN_API_KEY``) unless ``MIMO_API_KEY`` is set.
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import io
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

API_BASE = "https://token-plan-cn.xiaomimimo.com/v1/chat/completions"
DEFAULT_MODEL = "mimo-v2.5-tts-voicedesign"
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CACHE_DIR = os.path.join(REPO, ".tmp", "tts_cache")
FFMPEG = os.path.join(os.path.dirname(REPO), "tools", "bin", "ffmpeg.exe")


def load_key() -> str:
    key = os.environ.get("MIMO_API_KEY", "").strip()
    if key:
        return key
    home = os.environ.get("USERPROFILE") or os.path.expanduser("~")
    path = os.path.join(home, ".dsh", ".credentials.yaml")
    if os.path.exists(path):
        with io.open(path, encoding="utf-8") as fh:
            for line in fh:
                s = line.strip()
                if s.startswith("XIAOMI_TOKEN_PLAN_CN_API_KEY:"):
                    return s.split(":", 1)[1].strip().strip('"').strip("'")
    raise SystemExit("MiMo API key not found (MIMO_API_KEY or credentials.yaml)")


def synth(key: str, model: str, voice: str, text: str, timeout: int = 180) -> bytes:
    payload = {
        "model": model,
        "messages": [
            {"role": "user", "content": voice},
            {"role": "assistant", "content": text},
        ],
        "audio": {"format": "wav", "optimize_text_preview": False},
        "stream": False,
    }
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        API_BASE,
        data=data,
        headers={"Content-Type": "application/json", "api-key": key},
    )
    last = None
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                body = json.loads(resp.read())
            audio = body["choices"][0]["message"].get("audio") or {}
            b64 = audio.get("data")
            if not b64:
                raise RuntimeError("empty audio payload: %s" % str(body)[:300])
            return base64.b64decode(b64)
        except (urllib.error.URLError, urllib.error.HTTPError, RuntimeError, KeyError) as exc:
            last = exc
            time.sleep(2.0 * (attempt + 1))
    raise RuntimeError("synthesis failed: %s" % last)


def to_ogg(wav_path: str, dest: str) -> None:
    cmd = [
        FFMPEG, "-y", "-loglevel", "error", "-i", wav_path,
        "-c:a", "libvorbis", "-q:a", "3", "-ar", "24000", "-ac", "1", dest,
    ]
    subprocess.run(cmd, check=True)


def cache_path(voice: str, text: str) -> str:
    digest = hashlib.sha256((voice + "\n" + text).encode("utf-8")).hexdigest()[:24]
    return os.path.join(CACHE_DIR, digest + ".wav")


def duration_seconds(path: str) -> float:
    ffprobe = os.path.join(os.path.dirname(FFMPEG), "ffprobe.exe")
    proc = subprocess.run(
        [ffprobe, "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", path],
        capture_output=True, text=True,
    )
    try:
        return round(float(proc.stdout.strip()), 3)
    except ValueError:
        return 0.0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--job", required=True)
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--workers", type=int, default=4)
    args = ap.parse_args()

    with io.open(os.path.join(REPO, args.job), encoding="utf-8") as fh:
        job = json.load(fh)
    model = job.get("model", DEFAULT_MODEL)
    lang = job.get("lang", "zh_cn")
    out_dir = os.path.join(REPO, job["out_dir"], "tape", lang)
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(CACHE_DIR, exist_ok=True)

    lines = job["lines"]
    if args.limit:
        lines = lines[: args.limit]
    if args.dry_run:
        for line in lines:
            print("dry-run", line["id"], len(line["text"]), line["voice"][:20])
        return 0

    key = load_key()
    manifest_path = os.path.join(REPO, ".tmp", "tts_manifest.json")
    manifest = {}
    if os.path.exists(manifest_path):
        with io.open(manifest_path, encoding="utf-8") as fh:
            manifest = json.load(fh)

    def work(line: dict) -> tuple[str, str, float]:
        ogg = os.path.join(out_dir, line["id"] + ".ogg")
        wav = cache_path(line["voice"], line["text"])
        if not os.path.exists(wav):
            raw = synth(key, model, line["voice"], line["text"])
            with open(wav, "wb") as fh:
                fh.write(raw)
        to_ogg(wav, ogg)
        return line["id"], ogg, duration_seconds(ogg)

    done = 0
    started = time.time()
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = [pool.submit(work, line) for line in lines]
        for fut in as_completed(futures):
            lid, path, dur = fut.result()
            done += 1
            manifest[lid] = {"voice": path, "duration": dur, "lang": lang}
            if done % 10 == 0 or done == len(lines):
                print("progress %d/%d (%.1fs)" % (done, len(lines), time.time() - started))
    with io.open(manifest_path, "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=2)
    print("done", len(lines), "lines ->", os.path.relpath(out_dir, REPO))
    return 0


if __name__ == "__main__":
    sys.exit(main())
