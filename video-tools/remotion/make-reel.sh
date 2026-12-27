#!/usr/bin/env bash
# make-reel.sh <script.json> [out.mp4]
# script.json: {kicker, lines:[{say (Devanagari, voice ke liye), show (screen par text)}]}
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SCRIPT="$(realpath "$1")"; OUT="${2:-$HERE/out/reel.mp4}"
VOICE="${VOICE:-/workspace/vt/voices/hi.onnx}"
export PATH="$HOME/.local/bin:$PATH"
W="$HERE/out/work"; rm -rf "$W"; mkdir -p "$W"
cd "$HERE"

python3 - "$SCRIPT" "$W" <<'PY'
import json, sys, subprocess, os
script, w = json.load(open(sys.argv[1])), sys.argv[2]
voice = os.environ.get("VOICE", "/workspace/vt/voices/hi.onnx")
scenes, parts, t = [], [], 0.0
for i, line in enumerate(script["lines"]):
    wav = f"{w}/l{i}.wav"
    subprocess.run(["piper", "-m", voice, "-c", voice + ".json", "--length_scale", "1.08", "-f", wav],
                   input=line["say"].encode(), check=True, capture_output=True)
    d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",wav],
                             capture_output=True, text=True).stdout.strip())
    dur = round(d + 0.18, 2)
    scenes.append({"text": line["show"], "start": round(t, 2), "dur": dur})
    parts.append(wav)
    open(f"{w}/d{i}.txt","w").write(str(d))
    t += dur
props = {"kicker": script.get("kicker", ""), "scenes": scenes, "total": round(t, 2)}
json.dump(props, open(f"{w}/props.json", "w"), ensure_ascii=False)
open(f"{w}/list.txt", "w").write("".join(f"file '{p}'\n" for p in parts))
print(f"lines={len(scenes)} total={round(t,2)}s")
PY

npx remotion render src/index.ts Reel "$W/video.mp4" --props="$W/props.json" \
  --browser-executable=/usr/bin/google-chrome --log=error >/dev/null

ffmpeg -y -v error -f concat -safe 0 -i "$W/list.txt" -c:a pcm_s16le "$W/voice.wav"
DUR=$(python3 -c "import json;print(json.load(open('$W/props.json'))['total'])")
ffmpeg -y -v error -i "$W/video.mp4" -i "$W/voice.wav" -filter_complex \
  "[1:a]aresample=44100,loudnorm=I=-16:TP=-1.5:LRA=11,apad[a]" -map 0:v -map "[a]" -t "$DUR" \
  -c:v libx264 -preset veryfast -crf 20 -c:a aac -b:a 160k "$OUT"

# captions: whisper (small, hi) sirf timing ke liye; text script se (exact)
PY="$HOME/.local/share/uv/tools/autoclip-mcp/bin/python"
"$PY" - "$W" "$SCRIPT" "${OUT%.mp4}" <<'PY2'
import sys, json, glob, os
from faster_whisper import WhisperModel
w, script, base = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
m = WhisperModel("small", device="cpu", compute_type="int8")
def ts(t):
    h=int(t//3600); mn=int((t%3600)//60); s=t%60
    return f"{h:02d}:{mn:02d}:{s:06.3f}".replace('.', ',')
props = json.load(open(f"{w}/props.json"))
line_srt, word_srt = [], []
for i, sc in enumerate(props["scenes"]):
    f = f"{w}/l{i}.wav"
    segs = list(m.transcribe(f, language="hi", word_timestamps=True)[0])
    wd = [x for s in segs for x in s.words]
    dur = float(open(f"{w}/d{i}.txt").read().strip())
    text = sc["text"]
    words = text.split()
    line_srt.append(f"{i+1}\n{ts(sc['start'])} --> {ts(sc['start']+dur)}\n{text}\n")
    if wd and len(wd) == len(words):
        spans = [(x.start, x.end) for x in wd]
    else:
        step = dur/len(words); spans = [(k*step, (k+1)*step) for k in range(len(words))]
    for k, (a, b) in enumerate(spans):
        word_srt.append(f"{len(word_srt)+1}\n{ts(sc['start']+a)} --> {ts(sc['start']+b)}\n{words[k]}\n")
open(base+".srt","w",encoding="utf-8").write("\n".join(line_srt))
open(base+".words.srt","w",encoding="utf-8").write("\n".join(word_srt))
print(f"captions: lines={len(line_srt)} words={len(word_srt)}")
PY2

echo "out: $OUT"
ffprobe -v error -show_entries format=duration -of default=nw=1 "$OUT"
