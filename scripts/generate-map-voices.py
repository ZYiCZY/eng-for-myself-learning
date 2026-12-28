"""Character lines for the world map, in each character's approved Kokoro voice (same model, blend and speed as before).
Characters whose chosen voice is a Gemini recording are left out: their lines need new recordings, not a stand-in.
Usage: pip install kokoro-onnx "misaki[en]" soundfile, download kokoro-v1.0.onnx and voices-v1.0.bin from the
kokoro-onnx releases, then: python3 scripts/generate-map-voices.py <folder with the two files>"""
import json, pathlib, subprocess, sys
import numpy as np
from kokoro_onnx import Kokoro
from misaki import en, espeak

root = pathlib.Path(__file__).resolve().parents[1]
models = pathlib.Path(sys.argv[1])
catalog_path = root / "js/character-voice-catalog.js"
rows = json.loads(subprocess.check_output(["node", str(root / "scripts/map-voice-lines.mjs")], text=True))
kokoro = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
g2p = {a: en.G2P(trf=False, british=a == "en-GB", fallback=espeak.EspeakFallback(british=a == "en-GB")) for a in ("en-GB", "en-US")}
head, body = catalog_path.read_text(encoding="utf-8").split("export const CHARACTER_AUDIO = ", 1)
catalog = {r["id"]: r for r in json.loads(body.strip().removesuffix(";"))}
for row in rows:
    names = row["voice"].split(",")
    style = np.mean([kokoro.get_voice_style(v) for v in names], axis=0).astype(np.float32)
    phonemes, _ = g2p[row["accent"]](row["text"])
    samples, rate = kokoro.create(phonemes, voice=style, speed=row["speed"], is_phonemes=True)
    assert rate == 24000 and np.isfinite(samples).all() and np.abs(samples).max() > 0.01, row["id"]
    path = root / f"assets/neural-audio/characters/{row['id']}.mp3"
    pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-", "-codec:a", "libmp3lame", "-b:a", "64k", str(path)], input=pcm, check=True)
    catalog["cast-" + row["id"]] = dict(id="cast-" + row["id"], character=row["character"], voice=row["voice"], speed=row["speed"], text=row["text"], accent=row["accent"], speaker="Kokoro-82M · " + row["character"] + " (" + row["voice"] + ")", credit="Kokoro-82M Open-Source Neural TTS（AI 神經語音 · 非真人）", license="Apache 2.0", url="./assets/neural-audio/characters/" + path.name, kind="sentence", human=False, neural=True, status="neural-tts")
catalog_path.write_text(head + "export const CHARACTER_AUDIO = " + json.dumps(list(catalog.values()), ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
print(len(rows), "lines")
