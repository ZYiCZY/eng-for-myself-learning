#!/usr/bin/env python3
"""Mirror only reviewed Commons recordings; never synthesize audio."""
import re, pathlib, urllib.parse, urllib.request, hashlib, subprocess, json, tempfile, time
root=pathlib.Path(__file__).resolve().parents[1]
catalog=(root/'js/human-audio-catalog.js').read_text()
entries=re.findall(r"commons\('([^']+)','[^']*','(?:en-GB|en-US)','([^']+)'",catalog)
assert len(entries)==15, f'Expected 15 reviewed files, got {len(entries)}'
out=root/'assets/human-audio';out.mkdir(parents=True,exist_ok=True)
manifest={}
for id,name in entries:
    hash=hashlib.md5(name.encode()).hexdigest()
    source=f'https://upload.wikimedia.org/wikipedia/commons/{hash[0]}/{hash[:2]}/{urllib.parse.quote(name,safe="")}'
    dest=out/(id+'.mp3')
    with tempfile.TemporaryDirectory() as tmp:
        original=pathlib.Path(tmp)/'source.ogg'
        for attempt in range(3):
            try:
                req=urllib.request.Request(source,headers={'User-Agent':'EnglishCinematicUniverse/1.0 (https://github.com/ZYiCZY/eng-for-myself-learning; educational audio mirror)'})
                with urllib.request.urlopen(req,timeout=40) as res:
                    data=res.read(15*1024*1024+1)
                if not data.startswith(b'OggS') or len(data)>15*1024*1024: raise ValueError('Not valid bounded Ogg audio')
                original.write_bytes(data);break
            except Exception:
                if attempt==2: raise
                time.sleep(5*(attempt+1))
        candidate=pathlib.Path(tmp)/'converted.mp3'
        subprocess.run(['ffmpeg','-v','error','-y','-i',str(original),'-map','0:a:0','-vn','-c:a','libmp3lame','-q:a','4',str(candidate)],check=True)
        subprocess.run(['ffmpeg','-v','error','-i',str(candidate),'-f','null','-'],check=True)
        duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(candidate)]))
        if duration<=0 or candidate.stat().st_size<100: raise ValueError('Empty recording')
        dest.write_bytes(candidate.read_bytes())
        manifest[id]={'file':dest.name,'bytes':dest.stat().st_size,'seconds':round(duration,3),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'source':source,'conversion':'Original Ogg transcoded to MP3; no speech generation or other edits.'}
    time.sleep(1)
(out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
(out/'README.md').write_text('# Human audio mirror\n\nOnly the reviewed human recordings listed in [the catalog](../../js/human-audio-catalog.js). Each recording retains its respective source license, attribution and source link; the MP3 is a format conversion of the original Ogg. See manifest.json for exact original file, duration and checksum. No synthesized voice. Personal recordings are not included.\n')
print('Verified and decoded',len(manifest),'MP3 files')
