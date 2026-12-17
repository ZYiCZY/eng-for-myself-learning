"""Technical audio audit, not subjective listening evaluation."""
import array, hashlib, json, math, pathlib, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
root=pathlib.Path(__file__).resolve().parent.parent
catalog=json.loads((root/"js/character-voice-catalog.js").read_text(encoding="utf-8").split("export const CHARACTER_AUDIO = ",1)[1].strip().removesuffix(";"))
requests=[r for p in sorted((root/"scripts").glob("character-voice-requests*.json")) for r in json.loads(p.read_text(encoding="utf-8"))]
expected={"cast-"+r["id"]:r for r in requests}
def audit(row):
    result={"id":row["id"],"character":row.get("character"),"errors":[],"warnings":[]}
    req=expected.get(row["id"])
    if not req: result["warnings"].append("not in manifests")
    elif any(row.get(k)!=req.get(k) for k in ("character","voice","accent","speed","text","expression")): result["errors"].append("catalog differs from manifest")
    p=(root/row.get("url","")).resolve()
    if not p.is_relative_to(root/"assets/neural-audio/characters") or not p.is_file():
        result["errors"].append("missing asset");return result
    try:
        raw=p.read_bytes()
        result.update(sha256=hashlib.sha256(raw).hexdigest(),bytes=len(raw))
        probe=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(p)],timeout=30))
        stream=next(s for s in probe["streams"] if s["codec_type"]=="audio")
        result.update(codec=stream["codec_name"],sample_rate=int(stream["sample_rate"]),duration=round(float(probe["format"]["duration"]),3))
        if result["codec"]!="mp3" or result["duration"]<=0 or len(raw)<1024: result["errors"].append("invalid format, duration or size")
        if result["sample_rate"]!=24000: result["warnings"].append("unexpected sample rate")
        pcm=subprocess.check_output(["ffmpeg","-v","error","-nostdin","-i",str(p),"-ac","1","-ar","24000","-f","s16le","-"],timeout=60)
        samples=array.array("h");samples.frombytes(pcm)
        if sys.byteorder!="little":samples.byteswap()
        if not samples:result["errors"].append("no decoded samples");return result
        peak=max(abs(v) for v in samples)/32768
        rms=math.sqrt(sum(v*v for v in samples)/len(samples))/32768
        clip=sum(abs(v)>=32760 for v in samples)/len(samples)
        result.update(peak_dbfs=round(20*math.log10(max(peak,1e-12)),2),rms_dbfs=round(20*math.log10(max(rms,1e-12)),2),clipped_fraction=round(clip,6))
        if peak<.001 or rms<.0003:result["errors"].append("silent or nearly silent")
        if clip>.001:result["warnings"].append("possible clipping")
        if result["rms_dbfs"]<-35:result["warnings"].append("low average level")
    except Exception as exc:result["errors"].append("decode/probe failed: "+str(exc)[:200])
    return result
with ThreadPoolExecutor(max_workers=4) as pool:results=list(pool.map(audit,catalog))
hashes={}
for r in results:
    if "sha256" in r:hashes.setdefault(r["sha256"],[]).append(r)
duplicates=[]
for digest,group in hashes.items():
    if len({x["character"] for x in group})>1:
        duplicates.append({"sha256":digest,"ids":[x["id"] for x in group]})
        for r in group:r["warnings"].append("identical bytes across characters")
ids=[r["id"] for r in catalog]
summary={"planned":len(expected),"catalog":len(catalog),"pending":len(set(expected)-set(ids)),"duplicate_ids":len(ids)-len(set(ids)),"errors":sum(bool(r["errors"]) for r in results),"warnings":sum(bool(r["warnings"]) for r in results),"cross_character_identical_files":len(duplicates),"scope":"Technical audit only"}
(root/"voice-audit-report.json").write_text(json.dumps({"summary":summary,"files":results,"identical_audio":duplicates},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print(json.dumps(summary,ensure_ascii=False,indent=2))
if summary["errors"] or summary["duplicate_ids"]:sys.exit(1)
