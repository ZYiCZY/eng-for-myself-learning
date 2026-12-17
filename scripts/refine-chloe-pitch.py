"""Produce subtle pitch derivatives of the approved A sample, without re-synthesis."""
import json, hashlib, subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
base=root/'assets/voice-casting'
data=json.loads((base/'requests.json').read_text())
original=base/'omni/chloe-omni-a.mp3'
source_hash=hashlib.sha256(original.read_bytes()).hexdigest()
source_meta=next(x for x in json.loads((base/'omni/manifest.json').read_text()) if x['id']=='chloe-omni-a')
assert source_hash==source_meta['sha256'],'A source hash mismatch'
out=base/'pitch'
out.mkdir(exist_ok=True)
def duration(path):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(path)],text=True))
rows=[]
for q in data['candidates']:
    if q['engine']!='pitch': continue
    assert q['source']=='chloe-omni-a' and 0<q['semitones']<=2
    factor=2**(q['semitones']/12)
    dest=out/(q['id']+'.mp3')
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(original),'-af',f'rubberband=pitch={factor:.9f}:tempo=1:formant=preserved:pitchq=quality','-ar','24000','-codec:a','libmp3lame','-q:a','2',str(dest)],check=True)
    subprocess.run(['ffmpeg','-v','error','-i',str(dest),'-f','null','-'],check=True)
    sec=duration(dest)
    assert abs(sec-duration(original))<0.2,('Unexpected duration shift',sec)
    rows.append(dict(q,model='OmniVoice A + Rubber Band pitch processing',text=data['text'],duration=round(sec,2),pitchFactor=round(factor,6),sourceSha256=source_hash,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),url='./assets/voice-casting/pitch/'+dest.name))
    print(q['id'],sec,factor,flush=True)
assert len(rows)==3
(out/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
assert hashlib.sha256(original.read_bytes()).hexdigest()==source_hash
