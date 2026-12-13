#!/usr/bin/env python3
"""Turn tape source volumes into TTS jobs and runtime data.

Two modes:

    python tools/tape_job.py synth --volume 1          # TTS job for mimo_tts.py
    python tools/tape_job.py build                     # tapes.json + lang + sounds

Source files live in ``docs/tape_source/vol_XX.json``; voice prompts in
``docs/tape_source/voices.json``. Generated files are written into the mod
resource tree so the packing step picks them up.
"""

from __future__ import annotations

import argparse
import glob
import io
import json
import os
import sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.join(REPO, "docs", "tape_source")
RES = os.path.join(REPO, "ymondf-next", "src", "main", "resources")
LANGS = ["zh_cn", "zh_tw", "zh_hk", "en_us", "ja_jp", "ko_kr"]
LANG_DIR = "assets/ymondf/lang"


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


def synth_job(volume: int, lang: str) -> dict:
    voices = load("voices.json")
    src = load("vol_%02d.json" % volume)
    lines = []
    for line in src["lines"]:
        speaker = line["speaker"]
        if speaker not in voices:
            raise SystemExit("unknown speaker %s in %s" % (speaker, line["id"]))
        lines.append({
            "id": line["id"],
            "voice": voices[speaker]["prompt"],
            "text": line["text"],
        })
    return {
        "model": "mimo-v2.5-tts-voicedesign",
        "lang": lang,
        "out_dir": "ymondf-next/src/main/resources/assets/ymondf/sounds",
        "lines": lines,
    }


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

    for filename, vol in volumes():
        vid = int(vol["volume"])
        entries = []
        for line in vol["lines"]:
            lid = line["id"]
            key = "ymondf.tape.%02d.%03d" % (vid, int(lid.rsplit("_", 1)[1]))
            for code in LANGS:
                lang_files[code][key] = line["text"]
            sound = "tape/%s/%s" % (lang, lid)
            if sound not in sounds:
                sounds[sound] = {"subtitle": "subtitles.ymondf." + key, "sounds": [{"name": "ymondf:" + sound}]}
            entries.append({
                "id": lid,
                "speaker": line["speaker"],
                "text": key,
                "voice": "ymondf:" + sound,
                "fragment": line.get("fragment"),
            })
        runtime["volumes"].append({
            "id": "vol_%02d" % vid,
            "title": "ymondf.tape.volume.%02d" % vid,
            "lines": entries,
        })

    for code in LANGS:
        write_json(os.path.join(RES, LANG_DIR, code + ".json"), lang_files[code])
    write_json(os.path.join(RES, "data", "ymondf", "tapes", "tapes.json"), runtime)
    write_json(sounds_path, sounds)
    total = sum(len(v["lines"]) for v in runtime["volumes"])
    print("built tapes.json: %d volumes / %d lines" % (len(runtime["volumes"]), total))


def main() -> int:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p_synth = sub.add_parser("synth")
    p_synth.add_argument("--volume", type=int, required=True)
    p_synth.add_argument("--lang", default="zh_cn")
    p_build = sub.add_parser("build")
    p_build.add_argument("--lang", default="zh_cn")
    args = ap.parse_args()
    if args.cmd == "synth":
        job = synth_job(args.volume, args.lang)
        out = os.path.join(REPO, ".tmp", "job_vol_%02d.json" % args.volume)
        write_json(out, job)
        print(os.path.relpath(out, REPO), len(job["lines"]), "lines")
    else:
        build(args.lang)
    return 0


if __name__ == "__main__":
    sys.exit(main())
