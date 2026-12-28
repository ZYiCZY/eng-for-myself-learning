"""Narrator audio (Microsoft Edge neural voice, free) for the Night Bureau and the guild's listening questions.
Only fills in sentences the catalogue does not have yet; character recordings are never touched.
Usage: pip install edge-tts && python3 scripts/generate-guild-voices.py"""
import asyncio, json, os, pathlib, re, subprocess
import edge_tts
root = pathlib.Path(__file__).resolve().parents[1]
catalog = root / "js/neural-lines-catalog.js"
lines = json.loads(subprocess.check_output(["node", str(root / "scripts/guild-voice-lines.mjs")], text=True))

async def main():
    gate, made = asyncio.Semaphore(8), {}
    async def one(key, text):
        path = root / f"assets/neural-audio/lines/gb/{key}.mp3"
        async with gate:
            for attempt in range(4):
                try:
                    if not path.exists():
                        await asyncio.wait_for(edge_tts.Communicate(text, "en-GB-SoniaNeural", proxy=os.environ.get("HTTPS_PROXY")).save(str(path)), 25)
                    assert path.stat().st_size > 1500
                    made[key] = "g"
                    return
                except Exception as err:
                    path.unlink(missing_ok=True)
                    if attempt == 3:
                        print("FAILED", text, err)
                    await asyncio.sleep(2 ** attempt)
    await asyncio.gather(*(one(k, t) for k, t in lines.items()))
    src = catalog.read_text(encoding="utf-8")
    table = re.search(r"NEURAL_LINES=(\{.*?\});", src, re.S)
    data = json.loads(table[1])
    data.update({k: "gu" if "u" in data.get(k, "") else "g" for k in made})
    catalog.write_text(src.replace(table[1], json.dumps(dict(sorted(data.items())), separators=(",", ":"))), encoding="utf-8")
    print(len(made), "of", len(lines), "lines")
asyncio.run(main())
