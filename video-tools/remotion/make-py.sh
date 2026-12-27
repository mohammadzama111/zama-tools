#!/usr/bin/env bash
# make-py.sh <script.json> [out.mp4]  -- 16:9 typography reel: piper voice -> measured scene durations -> remotion -> mux
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SCRIPT="$(realpath "$1")"; OUT="${2:-$HERE/out/py.mp4}"
VOICE="${VOICE:-/workspace/vt/voices/hi.onnx}"
export PATH="$HOME/.local/bin:$PATH"
W="$HERE/out/pyw"; rm -rf "$W"; mkdir -p "$W"
cd "$HERE"

python3 - "$SCRIPT" "$W" <<'PY'
import json, sys, subprocess, os
script, w = json.load(open(sys.argv[1])), sys.argv[2]
voice = os.environ.get("VOICE", "/workspace/vt/voices/hi.onnx")
scenes, parts, t = [], [], 0.0
voice_file = script.get("voice_file")
for i, line in enumerate(script["lines"]):
    wav = f"{w}/l{i}.wav"
    if voice_file and os.path.exists(voice_file):
        subprocess.run(["ffmpeg","-v","error","-y","-i",voice_file,"-t",str(line.get("dur", 2.0)),wav], check=True)
    else:
        subprocess.run(["piper","-m",voice,"-c",voice+".json","--length_scale","1.05","-f",wav],
                       input=line["say"].encode(), check=True, capture_output=True)
    d = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",wav],
                             capture_output=True, text=True).stdout.strip())
    dur = round(d + 0.16, 2)
    scenes.append({"words": line["words"], "start": round(t,2), "dur": dur})
    parts.append(wav); t += dur
props = {"topic": script["topic"], "sticker": script.get("sticker","python"), "scenes": scenes, "total": round(t,2)}
json.dump(props, open(f"{w}/props.json","w"), ensure_ascii=False)
open(f"{w}/list.txt","w").write("".join(f"file '{p}'\n" for p in parts))
print(f"lines={len(scenes)} total={round(t,2)}s")
PY

npx remotion render src/index.ts PyReel "$W/video.mp4" --props="$W/props.json" \
  --browser-executable=/usr/bin/google-chrome --log=error >/dev/null

ffmpeg -y -v error -f concat -safe 0 -i "$W/list.txt" -c:a pcm_s16le "$W/voice.wav"
DUR=$(python3 -c "import json;print(json.load(open('$W/props.json'))['total'])")
ffmpeg -y -v error -i "$W/video.mp4" -i "$W/voice.wav" -filter_complex \
  "[1:a]aresample=44100,loudnorm=I=-16:TP=-1.5:LRA=11,apad[a]" -map 0:v -map "[a]" -t "$DUR" \
  -c:v libx264 -preset veryfast -crf 20 -c:a aac -b:a 160k "$OUT"
echo "out: $OUT"; ffprobe -v error -show_entries format=duration -of default=nw=1 "$OUT"
