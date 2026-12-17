"""Free CPU-only pilot, isolated from all production character voices."""
import json, os, sys, subprocess, tempfile, random, hashlib
from pathlib import Path
import numpy as np
import soundfile as sf
import torch
root=Path(__file__).resolve().parents[1]
engine=sys.argv[1]
assert engine in ('omni','qwen')
data=json.loads((root/'assets/voice-casting/requests.json').read_text())
out=root/'assets/voice-casting'/engine
out.mkdir(parents=True,exist_ok=True)
torch.set_num_threads(min(4,os.cpu_count() or 2))
if engine=='omni':
    from omnivoice import OmniVoice
    model_id='k2-fsa/OmniVoice'
    model=OmniVoice.from_pretrained(model_id,device_map='cpu',dtype=torch.float32)
else:
    from qwen_tts import Qwen3TTSModel
    model_id='Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign'
    model=Qwen3TTSModel.from_pretrained(model_id,device_map='cpu',dtype=torch.float32,attn_implementation='sdpa')
rows=[]
for q in data['candidates']:
    if q['engine']!=engine: continue
    torch.manual_seed(q['seed']);np.random.seed(q['seed']);random.seed(q['seed'])
    if engine=='omni':
        wav=model.generate(text=data['text'],instruct=q['instruct'],num_step=24)[0]
        sr=24000
    else:
        wavs,sr=model.generate_voice_design(text=data['text'],language='English',instruct=q['instruct'])
        wav=wavs[0]
    wav=np.asarray(wav,dtype=np.float32).reshape(-1)
    assert np.isfinite(wav).all() and 1<len(wav)/sr<60 and np.sqrt(np.mean(wav**2))>0.0005,'Invalid or silent audio'
    with tempfile.TemporaryDirectory() as td:
        src=Path(td)/'sample.wav';sf.write(src,wav,sr)
        dest=out/(q['id']+'.mp3')
        subprocess.run(['ffmpeg','-v','error','-y','-i',str(src),'-codec:a','libmp3lame','-q:a','3',str(dest)],check=True)
        subprocess.run(['ffmpeg','-v','error','-i',str(dest),'-f','null','-'],check=True)
    rows.append(dict(q,model=model_id,text=data['text'],duration=round(len(wav)/sr,2),sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),url='./assets/voice-casting/'+engine+'/'+dest.name))
    print('Validated',q['id'],flush=True)
(out/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
