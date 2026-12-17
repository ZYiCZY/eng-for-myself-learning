"""Generate only missing character-matched Kokoro MP3s. Existing audio is never overwritten."""
import json
import pathlib
import subprocess
import tempfile
import numpy as np
import soundfile as sf
from kokoro import KPipeline

root = pathlib.Path(__file__).resolve().parent.parent
requests = json.loads((root / "scripts/character-voice-requests.json").read_text(encoding="utf-8"))
output = root / "assets/neural-audio/characters"
output.mkdir(parents=True, exist_ok=True)
pipelines = {}
catalog = []
for row in requests:
    voice = row["voice"]
    lang = voice[0]
    assert (lang, voice[1]) in {("a","m"),("a","f"),("b","m"),("b","f")}
    path = output / (row["id"] + ".mp3")
    if not path.exists() or path.stat().st_size < 1024:
        if lang not in pipelines:
            pipelines[lang] = KPipeline(lang_code=lang, repo_id="hexgrad/Kokoro-82M")
        chunks = []
        for _, _, audio in pipelines[lang](row["text"], voice=voice, speed=1.0):
            if audio is not None:
                chunks.append(np.asarray(audio, dtype=np.float32).reshape(-1))
        if not chunks:
            raise RuntimeError("No audio for " + row["id"])
        with tempfile.TemporaryDirectory() as tmp:
            wav = pathlib.Path(tmp) / "voice.wav"
            mp3 = pathlib.Path(tmp) / "voice.mp3"
            sf.write(wav, np.concatenate(chunks), 24000)
            subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(wav), "-codec:a", "libmp3lame", "-b:a", "96k", str(mp3)], check=True)
            if mp3.stat().st_size < 1024:
                raise RuntimeError("Empty MP3 for " + row["id"])
            path.write_bytes(mp3.read_bytes())
    duration = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(path)],text=True).strip())
    if duration <= 0:
        raise RuntimeError("Invalid duration: " + row["id"])
    catalog.append(dict(id="cast-"+row["id"],text=row["text"],accent=row["accent"],speaker="Kokoro-82M · "+row["preset"]+(" (UK)" if lang=="b" else " (US)"),credit="Kokoro-82M Open-Source Neural TTS（AI 神經語音 · 非真人）",license="Apache 2.0",url="./assets/neural-audio/characters/"+path.name,kind="sentence",human=False,neural=True,status="neural-tts"))
    print("OK", row["character"], row["id"], round(duration, 2), flush=True)
(root/"js/character-voice-catalog.js").write_text("// Generated only after every MP3 passes duration validation.\nexport const CHARACTER_AUDIO = "+json.dumps(catalog, ensure_ascii=False, indent=2)+";\n",encoding="utf-8")
print("Validated",len(catalog),"character MP3s")
