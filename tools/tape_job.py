#!/usr/bin/env python3
"""Turn tape source volumes and recorded lines into runtime data.

    python tools/tape_job.py build

Source files live in ``docs/tape_source/vol_XX.json``; casting briefs in
``docs/tape_source/voices.json``. Recorded lines are read from
``ymondf-next/src/main/resources/assets/ymondf/sounds/tape/zh_cn/<id>.ogg``;
a missing line is reported and keeps ``seconds`` at 0 instead of failing the
whole build.
"""

from __future__ import annotations

import argparse
import glob
import io
import json
import os
import subprocess
import sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.join(REPO, "docs", "tape_source")
RES = os.path.join(REPO, "ymondf-next", "src", "main", "resources")
LANGS = ["zh_cn", "zh_tw", "zh_hk", "en_us", "ja_jp", "ko_kr"]
LANG_DIR = "assets/ymondf/lang"
FFPROBE = os.path.join(REPO, "..", "tools", "bin", "ffprobe.exe")


def load(name: str):
    with io.open(os.path.join(SRC, name), encoding="utf-8") as fh:
        return json.load(fh)


def volumes():
    out = []
    for path in sorted(glob.glob(os.path.join(SRC, "vol_*.json"))):
        with io.open(path, encoding="utf-8") as fh:
            vol = json.load(fh)
        out.append((os.path.basename(path), vol))
    return out


def write_json(path: str, data) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with io.open(path, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=2)
        fh.write("\n")


def duration(ogg_path: str) -> float:
    if not os.path.exists(ogg_path):
        return 0.0
    try:
        out = subprocess.run(
            [FFPROBE, "-v", "error", "-show_entries", "format=duration",
             "-of", "default=noprint_wrappers=1:nokey=1", ogg_path],
            capture_output=True, text=True, timeout=30)
        return round(float(out.stdout.strip()), 2)
    except Exception:
        return 0.0


def build(lang: str) -> None:
    voices = load("voices.json")
    runtime = {"volumes": []}
    sounds = {}
    sounds_path = os.path.join(RES, "assets", "ymondf", "sounds.json")
    if os.path.exists(sounds_path):
        with io.open(sounds_path, encoding="utf-8") as fh:
            sounds = json.load(fh)

    lang_files = {}
    for code in LANGS:
        path = os.path.join(RES, LANG_DIR, code + ".json")
        with io.open(path, encoding="utf-8") as fh:
            lang_files[code] = json.load(fh)

    speakers = set()
    ids = []
    missing = []
    for filename, vol in volumes():
        vid = int(vol["volume"])
        title_key = "ymondf.tape.volume.%02d" % vid
        for code in LANGS:
            lang_files[code][title_key] = vol["title_zh"]
        entries = []
        for line in vol["lines"]:
            lid = line["id"]
            speaker = line["speaker"]
            speakers.add(speaker)
            key = "ymondf.tape.%02d.%03d" % (vid, int(lid.rsplit("_", 1)[1]))
            for code in LANGS:
                lang_files[code][key] = line["text"]
            sound = "tape/%s/%s" % (lang, lid)
            ids.append(sound)
            if sound not in sounds:
                sounds[sound] = {"sounds": [{"name": "ymondf:" + sound}]}
            ogg = os.path.join(RES, "assets", "ymondf", "sounds", "tape", lang, lid + ".ogg")
            seconds = duration(ogg)
            if seconds == 0.0:
                missing.append("%s:%s" % (filename, lid))
            entries.append({
                "id": lid,
                "speaker": speaker,
                "text": key,
                "voice": "ymondf:" + sound,
                "fragment": line.get("fragment"),
                "seconds": seconds,
            })
        runtime["volumes"].append({
            "id": "vol_%02d" % vid,
            "title": title_key,
            "lines": entries,
        })

    for speaker in sorted(speakers):
        key = "ymondf.tape.speaker." + speaker
        name = voices.get(speaker, {}).get("name_zh", speaker)
        for code in LANGS:
            lang_files[code][key] = name

    for code in LANGS:
        write_json(os.path.join(RES, LANG_DIR, code + ".json"), lang_files[code])
    write_json(os.path.join(RES, "data", "ymondf", "tapes", "tapes.json"), runtime)
    write_json(sounds_path, sounds)

    ids_path = os.path.join(RES, "assets", "ymondf", "sounds", "tape_ids.txt")
    os.makedirs(os.path.dirname(ids_path), exist_ok=True)
    with io.open(ids_path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(sorted(ids)))
        fh.write("\n")

    total = sum(len(v["lines"]) for v in runtime["volumes"])
    print("built tapes.json: %d volumes / %d lines / %d sounds, %d missing recordings"
          % (len(runtime["volumes"]), total, len(ids), len(missing)))
    for item in missing[:20]:
        print("  missing:", item)


def main() -> int:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p_build = sub.add_parser("build")
    p_build.add_argument("--lang", default="zh_cn")
    args = ap.parse_args()
    build(args.lang)
    return 0


if __name__ == "__main__":
    sys.exit(main())
