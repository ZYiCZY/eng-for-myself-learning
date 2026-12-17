"""Generate one batch of character-specific Kokoro recordings, preserving validated prior batches."""
import json, pathlib, subprocess, tempfile, sys, re
import numpy as np
import soundfile as sf
import torch
from kokoro import KPipeline

root = pathlib.Path(__file__).resolve().parent.parent
batch = sys.argv[1]
requests = json.loads((root / "scripts/character-voice-requests-phase4.json").read_text(encoding="utf-8"))
requests = [r for r in requests if r["batch"] == batch]
assert requests, f"No requests for {batch}"
output = root / "assets/neural-audio/characters"
output.mkdir(parents=True, exist_ok=True)
catalog_path = root / "js/character-voice-catalog.js"
existing = catalog_path.read_text(encoding="utf-8").split("export const CHARACTER_AUDIO = ",1)[1].strip().removesuffix(";")
catalog = {r["id"]: r for r in json.loads(existing)}
torch.set_num_threads(2)
pipelines = {}
for row in requests:
    voice = row["voice"]
    lang = "b" if row["accent"] == "en-GB" else "a"
    assert all(re.fullmatch(lang + row["gender"] + r"_[a-z]+", v) for v in voice.split(","))
    assert re.fullmatch(r"[a-z0-9-]+", row["id"])
    path = output / (row["id"] + ".mp3")
    if not path.exists() or path.stat().st_size < 1024:
        if lang not in pipelines:
            pipelines[lang] = KPipeline(lang_code=lang, repo_id="hexgrad/Kokoro-82M", trf=False)
        pipeline = pipelines[lang]
        chunks = []
        for i, segment in enumerate(row["segments"]):
            if i and chunks:
                chunks.append(np.zeros(round(24000 * row["pauseMs"] / 1000), dtype=np.float32))
            for _, _, audio in pipeline(segment, voice=voice, speed=row["synthSpeed"]):
                if audio is not None:
                    samples = np.asarray(audio, dtype=np.float32).reshape(-1)
                    if samples.size:
                        chunks.append(samples)
        if not chunks:
            raise RuntimeError("No audio for " + row["id"])
        samples = np.concatenate(chunks)
        if not np.isfinite(samples).all() or np.max(np.abs(samples)) < 0.001:
            raise RuntimeError("Silent or invalid synthesis for " + row["id"])
        with tempfile.TemporaryDirectory() as tmp:
            wav = pathlib.Path(tmp) / "voice.wav"
            mp3 = pathlib.Path(tmp) / "voice.mp3"
            sf.write(wav, samples, 24000)
            subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-y","-i",str(wav),"-codec:a","libmp3lame","-b:a","96k",str(mp3)],check=True)
            if mp3.stat().st_size < 1024:
                raise RuntimeError("Empty MP3 for " + row["id"])
            path.write_bytes(mp3.read_bytes())
    duration = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(path)],text=True).strip())
    if duration <= 0:
        raise RuntimeError("Invalid duration: " + row["id"])
    r = dict(id="cast-"+row["id"],character=row["character"],voice=voice,speed=row["speed"],text=row["text"],accent=row["accent"],speaker="Kokoro-82M · "+row["character"]+" ("+voice+")",credit="Kokoro-82M Open-Source Neural TTS（AI 神經語音 · 非真人）",license="Apache 2.0",url="./assets/neural-audio/characters/"+path.name,kind="sentence",human=False,neural=True,status="neural-tts")
    r.update(expression=row["expression"], synthSpeed=row["synthSpeed"], pauseMs=row["pauseMs"], duration=round(duration, 3))
    catalog[r["id"]] = r
    print("OK", row["character"], row["id"], round(duration, 2), flush=True)
catalog_path.write_text("// Validated character recordings.\nexport const CHARACTER_AUDIO = "+json.dumps(list(catalog.values()),ensure_ascii=False,indent=2)+";\n",encoding="utf-8")
print("Validated batch",batch,len(requests),flush=True)
