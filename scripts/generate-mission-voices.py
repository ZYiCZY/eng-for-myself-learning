#!/usr/bin/env python3
"""Voices for the Story Quests (Microsoft Edge neural voices, AI, free).

  pip install edge-tts
  python3 scripts/generate-mission-voices.py

Every person has one voice, set in js/missions.js. Only lines without a recording are made.
Files go to assets/neural-audio/lines/ and their keys into js/neural-lines-catalog.js.
Behind a proxy with its own certificate, add that certificate to certifi's bundle first.
"""
import asyncio, json, os, re, subprocess
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "js/neural-lines-catalog.js"
LIST = """
import {MISSIONS,missionLines} from './js/missions.js';import {lineKey} from './js/voice-key.js';
console.log(JSON.stringify(MISSIONS.flatMap(m=>missionLines(m).map(([t,v,r])=>({key:lineKey(t),code:r==='us'?'u':'g',text:t,voice:v})))));
"""


async def main():
    lines = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", LIST], cwd=ROOT))
    text = CATALOG.read_text(encoding="utf-8")
    found = re.search(r"NEURAL_LINES=(\{.*?\});", text, re.S)
    have = json.loads(found.group(1))
    gate, made = asyncio.Semaphore(8), []

    async def one(x):
        path = ROOT / "assets/neural-audio/lines" / ("us" if x["code"] == "u" else "gb") / (x["key"] + ".mp3")
        if x["code"] in have.get(x["key"], "") and path.exists():
            return
        name, rate, pitch = x["voice"]
        async with gate:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(x["text"], name, rate=rate, pitch=pitch, proxy=os.environ.get("HTTPS_PROXY")).save(str(path))
                    break
                except Exception:
                    if attempt == 3:
                        raise
                    await asyncio.sleep(2 * (attempt + 1))
        have[x["key"]] = "".join(sorted(set(have.get(x["key"], "") + x["code"])))
        made.append(x["key"])

    await asyncio.gather(*(one(x) for x in lines))
    body = json.dumps(dict(sorted(have.items())), ensure_ascii=False, separators=(",", ":"))
    CATALOG.write_text(text[: found.start(1)] + body + text[found.end(1):], encoding="utf-8")
    print(len(lines), "lines,", len(made), "new")


asyncio.run(main())
