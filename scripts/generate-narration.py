"""Records the narrator (Microsoft Edge neural voices: AI, free) for every fixed text that has no recording yet.

  pip install edge-tts && python3 scripts/generate-narration.py [--limit SECONDS]

The B2 to C2 textbooks are kept in the voice-books branch, because the published site has a size limit:
  git worktree add ../voice-books voice-books && python3 scripts/generate-narration.py --books ../voice-books
Then commit and push that folder as well as js/book-lines-catalog.js.

scripts/narration-lines.mjs decides what is needed. Finished files are kept, so it can be stopped and started again.
"""
import asyncio, json, os, pathlib, re, subprocess, sys, time
import edge_tts
ROOT = pathlib.Path(__file__).resolve().parents[1]
VOICE = {"g": "en-GB-HollieNeural", "u": "en-US-AvaNeural"}
OUT = ROOT / "assets/neural-audio/lines"
CATALOG = ROOT / "js/neural-lines-catalog.js"
BOOKS = pathlib.Path(sys.argv[sys.argv.index("--books") + 1]) if "--books" in sys.argv else None
STOP = time.time() + float(sys.argv[sys.argv.index("--limit") + 1] if "--limit" in sys.argv else 1e9)

def said(text):
    return re.sub(r"_{2,}", " blank ", text.replace("\\n", "\n")).replace(" | ", ", ")

def write_books():
    keys = sorted(p.stem for p in (BOOKS / "gb").glob("*.mp3"))
    (ROOT / "js/book-lines-catalog.js").write_text("// Written by scripts/generate-narration.py --books. The recordings are in the voice-books branch of this repository.\nexport const BOOK_LINE_BASE='https://raw.githubusercontent.com/ZYiCZY/eng-for-myself-learning/voice-books/gb';\nexport const BOOK_LINES=new Set('" + " ".join(keys) + "'.split(' '));\n", encoding="utf-8")

async def record(x, path):
    raw = b"".join([c["data"] async for c in edge_tts.Communicate(said(x["text"]), VOICE[x["code"]], proxy=os.environ.get("HTTPS_PROXY")).stream() if c["type"] == "audio"])
    # Drop the silence the service adds, keep a short tail, and store speech at a size a phone can load quickly.
    p = await asyncio.create_subprocess_exec("ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "mp3", "-i", "-", "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.15,areverse",
        "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "32k", "-f", "mp3", str(path) + ".part", stdin=subprocess.PIPE)
    await p.communicate(raw)
    assert p.returncode == 0 and os.path.getsize(str(path) + ".part") > 1000, "empty recording"
    os.replace(str(path) + ".part", path)

async def main():
    todo = json.loads(subprocess.check_output(["node", str(ROOT / "scripts/narration-lines.mjs"), "--missing", *(["--books=B2,C1,C2"] if BOOKS else [])]))
    if BOOKS:
        todo = [x for x in todo if x["code"] == "g"]
        (BOOKS / "gb").mkdir(exist_ok=True)
    gate, made, failed = asyncio.Semaphore(10), {}, []
    async def one(x):
        path = (BOOKS / "gb" if BOOKS else OUT / ("us" if x["code"] == "u" else "gb")) / (x["key"] + ".mp3")
        async with gate:
            for wait in (1, 3, 8, 0):
                if path.exists() or time.time() > STOP: break
                try: await asyncio.wait_for(record(x, path), 120)
                except Exception as err:
                    if not wait: failed.append((x["text"][:60], repr(err)[:100]))
                    await asyncio.sleep(wait)
            if path.exists(): made.setdefault(x["key"], set()).add(x["code"])
    await asyncio.gather(*(one(x) for x in todo))
    for part in (BOOKS or OUT).glob("*/*.part"): part.unlink()
    if BOOKS:
        write_books()
        print(len(made), "of", len(todo), "recorded;", len(failed), "failed", failed[:3])
        return
    src = CATALOG.read_text(encoding="utf-8")
    table = re.search(r"NEURAL_LINES=(\{.*?\});", src, re.S)
    have = json.loads(table[1])
    for k, codes in made.items(): have[k] = "".join(sorted(set(have.get(k, "")) | codes))
    CATALOG.write_text(src.replace(table[1], json.dumps(dict(sorted(have.items())), separators=(",", ":"))), encoding="utf-8")
    print(sum(map(len, made.values())), "of", len(todo), "recorded;", len(failed), "failed", failed[:3])

asyncio.run(main())
