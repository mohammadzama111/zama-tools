#!/usr/bin/env python3
"""CPU-only highlight scorer: audio energy + transients + motion + cuts. No GPU, no models, no API.
Usage: score.py IN.mp4 [--top 3] [--min 20] [--max 35] [--json out.json]
"""
import argparse, json, subprocess, sys
import numpy as np

HOP = 0.5  # seconds per analysis bin

def audio_bins(path, dur):
    p = subprocess.run(['ffmpeg','-v','error','-i',path,'-ac','1','-ar','16000','-f','s16le','-'],
                       capture_output=True)
    a = np.frombuffer(p.stdout, dtype=np.int16).astype(np.float32) / 32768.0
    if a.size == 0: return np.zeros(int(dur/HOP)), np.zeros(int(dur/HOP))
    win = int(16000*HOP)
    n = a.size // win
    rms = np.array([np.sqrt(np.mean(a[i*win:(i+1)*win]**2)+1e-12) for i in range(n)])
    # spectral flux per bin (frame 1024, hop 512) -> sum of positive diff
    fr, hop = 1024, 512
    frames = 1 + (a.size - fr)//hop
    flux = np.zeros(n)
    prev = None
    for k in range(frames):
        seg = a[k*hop:k*hop+fr] * np.hanning(fr)
        mag = np.abs(np.fft.rfft(seg))
        if prev is not None:
            d = mag - prev
            b = int((k*hop)/16000/HOP)
            if 0 <= b < n: flux[b] += np.sum(d[d > 0])
        prev = mag
    return rms, flux

def motion_bins(path, dur, fps=4, w=64, h=36):
    p = subprocess.run(['ffmpeg','-v','error','-i',path,'-vf',f'fps={fps},scale={w}:{h},format=gray',
                        '-f','rawvideo','-'], capture_output=True)
    raw = np.frombuffer(p.stdout, dtype=np.uint8)
    fs = w*h
    nf = raw.size // fs
    if nf < 2: return np.zeros(int(dur/HOP))
    fr = raw[:nf*fs].reshape(nf, fs).astype(np.float32)
    diff = np.abs(np.diff(fr, axis=0)).mean(axis=1)
    per_bin = int(round(fps*HOP))
    n = int(dur/HOP)
    out = np.zeros(n)
    for i in range(n):
        seg = diff[i*per_bin:(i+1)*per_bin]
        if seg.size: out[i] = seg.mean()
    return out

def z(x, base_window=240):
    """local z-score against a rolling median/MAD so a quiet video is judged on its own terms"""
    if x.size == 0: return x
    med = np.array([np.median(x[max(0,i-base_window//2):i+base_window//2]) for i in range(x.size)])
    mad = np.array([np.median(np.abs(x[max(0,i-base_window//2):i+base_window//2]-med[i]))+1e-6 for i in range(x.size)])
    return (x-med)/(1.4826*mad)

def smooth(x, k=4):
    if x.size < k: return x
    ker = np.ones(k)/k
    return np.convolve(x, ker, mode='same')

def pick(score, dur, top, min_len, max_len, min_gap):
    n = score.size
    order = np.argsort(score)[::-1]
    picks = []
    for c in order:
        start = max(0.0, c*HOP - min_len*0.4)
        end = min(dur, start + min_len)
        if any(not (end <= s or start >= e) for s, e, _, _ in picks): continue
        if any(abs(start - s) < min_gap for s, e, _, _ in picks): continue
        # grow while above the median
        thr = max(np.median(score), 0.0)
        e = end
        while e < min(dur, start + max_len) and score[min(n-1, int(e/HOP))] > thr*0.8: e += HOP
        picks.append((round(start,1), round(min(e, start+max_len),1), round(float(score[c]),1), int(c)))
        if len(picks) >= top: break
    return picks

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video'); ap.add_argument('--top', type=int, default=3)
    ap.add_argument('--min', type=float, default=20); ap.add_argument('--max', type=float, default=35)
    ap.add_argument('--gap', type=float, default=15); ap.add_argument('--json')
    ap.add_argument('--skip-tail', type=float, default=0.08, help='fraction of the end to ignore (outro/end card)')
    ap.add_argument('--skip-head', type=float, default=2.0, help='seconds at the start to ignore')
    a = ap.parse_args()
    dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',a.video],
                               capture_output=True, text=True).stdout.strip())
    rms, flux = audio_bins(a.video, dur)
    mot = motion_bins(a.video, dur)
    n = min(rms.size, mot.size)
    loud = smooth(z(rms[:n]), 4)
    trans = smooth(z(flux[:n]), 2)
    mo = smooth(z(mot[:n]), 4)
    score = 0.45*loud + 0.30*trans + 0.25*mo
    score = smooth(score, 4)
    # mask intro/outro so picks land on content, not the end card
    n = score.size
    lo = int(a.skip_head/HOP); hi = int(n*(1-a.skip_tail))
    score[:lo] = -1e9; score[hi:] = -1e9
    picks = pick(score, dur, a.top, a.min, a.max, a.gap)
    out = {'video': a.video, 'duration': round(dur,1), 'signals': ['loudness','transients','motion'],
           'clips': [{'start': s, 'end': e, 'len': round(e-s,1), 'score': sc,
                      'reason': f'loudness/transient/motion peak at bin {b}'} for s, e, sc, b in picks]}
    print(json.dumps(out, indent=1))
    if a.json: open(a.json,'w').write(json.dumps(out, indent=1))

main()
