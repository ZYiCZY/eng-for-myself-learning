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
def inspect_mp3(path):
    with tempfile.TemporaryDirectory() as td:
        decoded=Path(td)/'decoded.wav'
        subprocess.run(['ffmpeg','-v','error','-y','-i',str(path),'-ac','1','-ar','24000',str(decoded)],check=True)
        samples,sr=sf.read(decoded,dtype='float32')
    rms=float(np.sqrt(np.mean(samples**2)))
    peak=float(np.max(np.abs(samples)))
    windows=[samples[i:i+2400] for i in range(0,len(samples),2400)]
    active=sum(float(np.sqrt(np.mean(x**2)))>=0.005 for x in windows if len(x))
    return dict(duration=round(len(samples)/sr,2),rmsDb=round(20*np.log10(max(rms,1e-10)),2),peakDb=round(20*np.log10(max(peak,1e-10)),2),activeFraction=round(active/max(1,len(windows)),3))
if engine=='omni':
    old=out/'chloe-omni-b.mp3'
    if old.exists():
        try:
            diagnostic=inspect_mp3(old)
            diagnostic['source']='chloe-omni-b.mp3'
            diagnostic['sha256']=hashlib.sha256(old.read_bytes()).hexdigest()
            diagnostic['note']='Signal level and decode only; does not prove intelligibility or device playback.'
        except Exception as e:
            diagnostic={'source':'chloe-omni-b.mp3','error':str(e)}
        (out/'b-diagnostics.json').write_text(json.dumps(diagnostic,indent=2)+'\n')
        print('Original B diagnostics:',diagnostic,flush=True)
manifest=out/'manifest.json'
rows=json.loads(manifest.read_text()) if manifest.exists() else []
known={x['id']:x for x in rows}
for q in data['candidates']:
    if q['engine']!=engine: continue
    old=known.get(q['id'])
    dest=out/(q['id']+'.mp3')
    if old and dest.exists() and hashlib.sha256(dest.read_bytes()).hexdigest()==old['sha256']:
        print('Preserving existing candidate',q['id'],flush=True)
        continue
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
        subprocess.run(['ffmpeg','-v','error','-y','-i',str(src),'-af','loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-codec:a','libmp3lame','-q:a','3',str(dest)],check=True)
        subprocess.run(['ffmpeg','-v','error','-i',str(dest),'-f','null','-'],check=True)
    metrics=inspect_mp3(dest)
    assert metrics['rmsDb']>=-40 and metrics['peakDb']>=-20 and metrics['activeFraction']>=0.15,('Audio too quiet',q['id'],metrics)
    rows=[x for x in rows if x['id']!=q['id']]
    rows.append(dict(q,model=model_id,text=data['text'],duration=metrics['duration'],audioMetrics=metrics,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),url='./assets/voice-casting/'+engine+'/'+dest.name))
    print('Validated',q['id'],flush=True)
(out/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
