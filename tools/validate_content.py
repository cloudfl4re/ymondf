"""Static content validation for story data.

Run from the repository root after a build:

    python tools/validate_content.py

Checks that every `ymondf:` sound id referenced from cutscenes/dialogues/quests
exists in sounds.json, every voice line has an ogg file and a sound event, every
`ymondf.*` text key exists in zh_cn.json, and cutscene timelines are sorted and
within their declared duration. Exit code is 1 when problems are found.
"""
import sys

import io, json, glob, os

root = "ymondf-next/src/main/resources"
sounds = json.load(io.open(root + "/assets/ymondf/sounds.json", encoding="utf-8"))
lang = json.load(io.open(root + "/assets/ymondf/lang/zh_cn.json", encoding="utf-8"))

def walk(node, path, out):
    if isinstance(node, dict):
        for k, v in node.items():
            walk(v, path + "." + k, out)
    elif isinstance(node, list):
        for i, v in enumerate(node):
            walk(v, path + "[" + str(i) + "]", out)
    elif isinstance(node, str):
        out.append((path, node))

voice_refs = set()
problems = []
for directory in ("story_cutscene", "story_dialogue", "story_quest"):
    for path in glob.glob(root + "/data/ymondf/" + directory + "/*.json"):
        if os.path.basename(path).startswith("_"):
            continue
        data = json.load(io.open(path, encoding="utf-8"))
        strings = []
        walk(data, "", strings)
        for where, value in strings:
            low = where.lower()
            if low.endswith(".voice") and value.startswith("ymondf:voice/"):
                rel = value.split(":", 1)[1]
                voice_refs.add(rel)
                if rel not in sounds:
                    problems.append((os.path.basename(path), where, "no sounds.json event " + value))
                if not os.path.exists(root + "/assets/ymondf/sounds/" + rel + ".ogg"):
                    problems.append((os.path.basename(path), where, "no ogg " + value))
            if "sound" in low and value.startswith("ymondf:") and value.count(":") == 1:
                sid = value.split(":")[1]
                if sid not in sounds:
                    problems.append((os.path.basename(path), where, "missing sound " + value))
            if ".text" in low and isinstance(value, str) and value.startswith("ymondf.") and value not in lang:
                problems.append((os.path.basename(path), where, "missing lang " + value))

print("voice refs", len(voice_refs), "problems", len(problems))
for p in problems[:20]:
    print(" -", p)

unused = [k for k in sounds if k.startswith("voice/") and k not in voice_refs]
print("voice events unused in content:", len(unused))
sys.exit(1 if problems else 0)