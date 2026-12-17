"""Free CPU pilot: reference the original synthetic A voice, then create paired pitch derivatives."""
import json,hashlib,subprocess,os,tempfile
from pathlib import Path
import torch,numpy as np,soundfile as sf
from omnivoice import OmniVoice
root=Path(__file__).resolve().parents[1]
base=root/'assets/voice-casting'
data=json.loads((base/'chloe-scenes.json').read_text())
source=base/'omni/chloe-omni-a.mp3'
meta=next(x for x in json.loads((base/'omni/manifest.json').read_text()) if x['id']==data['source'])
source_hash=hashlib.sha256(source.read_bytes()).hexdigest()
assert source_hash==meta['sha256']
out=base/'scenes'
out.mkdir(exist_ok=True)
torch.set_num_threads(min(4,os.cpu_count() or 2))
model=OmniVoice.from_pretrained('k2-fsa/OmniVoice',device_map='cpu',dtype=torch.float32)
rows=[]
with tempfile.TemporaryDirectory() as td:
    ref=Path(td)/'reference.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(source),'-ac','1','-ar','24000',str(ref)],check=True)
    for i,scene in enumerate(data['scenarios']):
        torch.manual_seed(187+i)
        audio=model.generate(text=scene['text'],ref_audio=str(ref),ref_text=meta['text'],num_step=32)[0]
        wav=np.asarray(audio,dtype=np.float32).reshape(-1)
        assert np.isfinite(wav).all() and 1<len(wav)/24000<60 and np.sqrt(np.mean(wav**2))>0.005,'Invalid source speech'
        raw=out/(scene['id']+'-base.wav')
        sf.write(raw,wav,24000)
        for v in data['pitch']:
            factor=2**(v['semitones']/12)
            dest=out/(scene['id']+'-'+v['id']+'.mp3')
            subprocess.run(['ffmpeg','-v','error','-y','-i',str(raw),'-af',f'rubberband=pitch={factor:.9f}:tempo=1:formant=preserved:pitchq=quality,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-codec:a','libmp3lame','-q:a','2',str(dest)],check=True)
            decoded=Path(td)/'decoded.wav'
            subprocess.run(['ffmpeg','-v','error','-y','-i',str(dest),'-ac','1','-ar','24000',str(decoded)],check=True)
            y,sr=sf.read(decoded,dtype='float32')
            rms=float(np.sqrt(np.mean(y**2)))
            assert np.isfinite(y).all() and rms>0.01 and abs(len(y)/sr-len(wav)/24000)<0.3,'Invalid derived audio'
            rows.append(dict(id=scene['id']+'-'+v['id'],scene=scene['id'],label=scene['label'],variant=v['id'],text=scene['text'],semitones=v['semitones'],sourceSha256=source_hash,baseSha256=hashlib.sha256(raw.read_bytes()).hexdigest(),duration=round(len(y)/sr,2),rmsDb=round(20*np.log10(rms),2),sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),url='./assets/voice-casting/scenes/'+dest.name))
        raw.unlink()
        print('Validated paired scene',scene['id'],flush=True)
assert len(rows)==8
(out/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
