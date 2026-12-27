# zama-video-tools

Do cheezein, dono CPU par, koi paid API nahi:

1. `clip/score.py` - auto highlight scorer. Lambi video se best moments dhoondhta hai.
2. `remotion/` - Remotion se programmatic video: 16:9 Python typography reel (PyReel) aur 9:16 text reel (Reel), Piper Hindi voice + auto scene durations + captions.

## 1. auto highlight - clip/score.py

```bash
python3 clip/score.py video.mp4 --top 3 --min 18 --max 34 --json picks.json
```

Kya karta hai: audio loudness jump (video ke apne baseline ke against), spectral flux (transients), motion (64x36 gray frame diff). Har signal ko local median/MAD se z-score karta hai, phir 0.45/0.30/0.25 weights se jodta hai, 2s smooth karta hai, greedy peaks uthata hai. Intro (2s) aur outro (aakhri 8%) mask hote hain taaki end card pick na ho.

Chahiye: python3 + numpy + ffmpeg/ffprobe. Bas.

Speed: 162.6s video -> 5.4s (ek CPU core, no GPU).

**Kya nahi karta (imaandari se):**
- Transcript use nahi karta. Ye intensity dhoondhta hai, meaning nahi. Lecture-type video me emphasis/loudness par chalta hai, is liye har pick par ek nazar daalni padti hai.
- Threshold-based hai, ML model nahi. Sirf ek video ("Kathir us Safar", 162.6s) par test hua hai.
- Do picks ka beat overlap ho sakta hai (doosre video me dekha gaya) - post karne se pehle check karo.
- Auto upload / scheduling nahi.

## 2. remotion - typography reels

```bash
cd remotion && npm install
./make-py.sh py1.json out/py1.mp4      # 16:9 Python typography reel (1920x1080)
./make-reel.sh script.sample.json out/reel.mp4   # 9:16 text reel (1080x1920)
```

Chain: script JSON -> Piper Hindi voice (hi_IN-pratham) -> har line ki asli audio duration se scene duration -> Remotion render -> loudnorm mux (-16 LUFS) -> srt/words.srt.

JSON (make-py.sh):
```json
{"topic":"PYTHON • DATA TYPES","sticker":"python",
 "lines":[{"say":"int matlab poora number","words":[{"t":"int","c":"red"},{"t":"=","c":"ink"},{"t":"pura","c":"ink"},{"t":"number","c":"green"}]}]}
```
- `say` = jo voice bolegi (Devanagari), `words` = screen par (Roman caps), `c` = red | green | ink.
- `voice_file` de do to wahi wav use hoti hai, Piper sirf fallback.
- Stickers apne SVG glyph hain (python/code/list/loop/bolt) - kisi aur ka art nahi.

**Kya nahi hai:** music/sfx nahi; Nastaliq font nahi (AHKAM-style Urdu ke liye Noto Nastaliq Urdu chahiye); per-beat hand-drawn art nahi - ye typography template hai.

## License / credit
Sab apna code. ffmpeg, Remotion (company licence terms dekh lo agar commercial), Piper voice model, DejaVu font - sab free.
