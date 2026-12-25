"""Records the island friends' lines with the same Kokoro-82M voices the site already uses (AI voices, free, run on this machine).

  pip install onnxruntime misaki==0.9.4 spacy==3.8.7 num2words espeakng-loader phonemizer-fork click numpy
  pip install https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl
  get kokoro-v1.0.onnx and voices-v1.0.bin from github.com/thewh1teagle/kokoro-onnx (release model-files-v1.0)
  python scripts/generate-town-voices.py <folder with both files> [friend ...]

Files that exist are kept. To record a friend again, delete that friend's folder and raise REV for them.
Recordings made elsewhere can take a file's place under the same name; raise REV then too.
"""
import json, os, pathlib, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
ROOT = pathlib.Path(__file__).resolve().parent.parent
MODEL = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
OUT = ROOT / "assets/neural-audio/town"
REV = {}  # friend: number, 1 when missing
LOUDER = {"Harry": 3.6, "Annabeth": 4.2}  # decibels, so that nobody is quieter than the rest; the voice itself stays the same
# As in CAST_VOICE in js/human-audio.js; the test compares the two.
CAST = {"Draco": ("bm_george", .94), "Harry": ("bm_fable", 1.02), "Ron": ("bm_lewis,bm_fable", 1.04), "Hermione": ("bf_isabella", 1.01), "Eddie": ("bm_daniel", .95),
        "Freddy": ("bm_lewis", 1.08), "Susie": ("bf_alice", .97), "Percy": ("am_puck", 1.06), "Luke": ("am_michael", .94), "Annabeth": ("af_heart", 1.02)}
state = {}

def engine():
    import numpy as np, onnxruntime as ort
    from misaki import en, espeak
    from kokoro_onnx.config import DEFAULT_VOCAB
    o = ort.SessionOptions(); o.intra_op_num_threads = 1
    state.update(np=np, s=ort.InferenceSession(str(MODEL / "kokoro-v1.0.onnx"), o, providers=["CPUExecutionProvider"]), v=np.load(MODEL / "voices-v1.0.bin"), vocab=DEFAULT_VOCAB,
                 g={b: en.G2P(trf=False, british=b, fallback=espeak.EspeakFallback(british=b), unk="") for b in (True, False)})

def record(job):
    who, key, text = job
    path = OUT / who.lower() / (key + ".mp3")
    if path.exists() and path.stat().st_size > 1024: return 0
    if not state: engine()
    np, s = state["np"], state["s"]
    voice, speed = CAST[who]
    sounds, _ = state["g"][voice[0] == "b"](text)
    assert 0 < len(sounds) <= 510, text
    style = np.mean([state["v"][x] for x in voice.split(",")], axis=0)[len(sounds) - 1].astype(np.float32)
    ids = np.array([[0, *(state["vocab"][c] for c in sounds if c in state["vocab"]), 0]], dtype=np.int64)
    names = [i.name for i in s.get_inputs()]
    kind = np.int32 if s.get_inputs()[2].type == "tensor(int32)" else np.float32
    wave = s.run(None, {names[0]: ids, "style": style, "speed": np.array([speed], dtype=kind)})[0].reshape(-1)
    assert np.isfinite(wave).all() and np.abs(wave).max() > .01, "silent: " + text
    wave = wave * min(1, .89 / np.abs(wave).max())  # a few lines come out too loud and would crackle
    path.parent.mkdir(parents=True, exist_ok=True)
    part = path.with_suffix(".part")
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", "24000", "-ac", "1", "-i", "-", "-af", f"volume={LOUDER.get(who, 0)}dB,alimiter=limit=.89:level=0:latency=1", "-c:a", "libmp3lame", "-b:a", "48k", "-f", "mp3", str(part)], input=wave.astype("<f4").tobytes(), check=True)
    part.rename(path)
    return 1

if __name__ == "__main__":
    lines = json.loads(subprocess.check_output(["node", str(ROOT / "scripts/town-voice-lines.mjs"), "--json"]))
    only = sys.argv[2:]
    jobs = list({(n, k): (n, k, say) for n, _, say, k in lines if not only or n in only}.values())
    made = 0
    with ProcessPoolExecutor(int(os.environ.get("JOBS", "3"))) as pool:
        for i, x in enumerate(pool.map(record, jobs, chunksize=4)):
            made += x
            if i % 100 == 0: print(i, "of", len(jobs), flush=True)
    have = {n: sorted({k for m, _, _, k in lines if m == n and (OUT / n.lower() / (k + ".mp3")).exists()}) for n in CAST}
    body = ",\n".join(f"{n}:{{rev:{REV.get(n, 1)},keys:'{' '.join(k)}'}}" for n, k in have.items() if k)
    (ROOT / "town/js/voiced.js").write_text("// Made by scripts/generate-town-voices.py: which lines of each friend have a recording, by lineKey (js/voice-key.js).\nexport const VOICED={\n" + body + "};\n", encoding="utf-8")
    print("made", made, "of", len(jobs))
