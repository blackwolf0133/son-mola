"""Sahneli diyalog videosu (902+): python make_scene.py bolum.json cikti.mp4
Bölüm: sahne, lines [[kim, en, tr]], dil ('tr' ya da İngilizce), ses_klasoru (isteğe bağlı), aralar, son_bekle, son_soz, video_basligi"""
import sys, json, base64, subprocess, tempfile, urllib.request
from pathlib import Path
import numpy as np, soundfile as sf
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
cfg = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8')); out_path = sys.argv[2]
HAZIR, TR = cfg.get('ses_klasoru'), cfg.get('dil') == 'tr'
VOICES = {'adam': 'am_michael', 'kadin': 'af_heart', 'cocuk': 'af_sky', 'a1': 'am_puck', 'a2': 'bm_fable', 'azrail': 'bm_george'}
if not HAZIR:
    models = Path.home() / '.cache' / 'kokoro'; models.mkdir(parents=True, exist_ok=True)
    base = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
    for name in ('kokoro-v1.0.onnx', 'voices-v1.0.bin'):
        if not (models / name).exists():
            urllib.request.urlretrieve(base + name, models / (name + '.part')); (models / (name + '.part')).rename(models / name)
    from kokoro_onnx import Kokoro
    tts = Kokoro(str(models / 'kokoro-v1.0.onnx'), str(models / 'voices-v1.0.bin'))

with tempfile.TemporaryDirectory() as tmp:
    tmp = Path(tmp); t = .8; cues = []; parts = []
    for i, (who, en, tr) in enumerate(cfg['lines']):
        base_who = who.rstrip('2') if who.startswith(('adam', 'kadin')) else who
        t += cfg.get('aralar', {}).get(str(i), 0)
        if HAZIR:
            clip, sr = sf.read(Path(HAZIR) / f'L{i + 1:02d}.wav')
        else:
            clip, sr = tts.create(en, voice=VOICES[base_who], speed=.9 if who == 'azrail' else .97, lang='en-us')
        pitch = .82 if who == 'azrail' and not HAZIR else (1.1 if HAZIR else 1.18) if who == 'cocuk' else None
        if pitch:
            sf.write(tmp / 'a.wav', clip, sr)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(tmp / 'a.wav'), '-af', f'rubberband=pitch={pitch}', str(tmp / 'b.wav')], check=True)
            clip, sr = sf.read(tmp / 'b.wav')
        clip = clip * .85 / max(abs(clip).max(), 1e-9)
        parts.append((t, clip, sr, who)); cues.append((t, t + len(clip) / sr + .3, en if TR else tr, who)); t += len(clip) / sr + .55
    SR = parts[0][2]; t += cfg.get('son_bekle', 0)
    son = cfg.get('son_soz'); kart_bas = t + .5
    dur = round((kart_bas + 3.5 if son else t + 1.2) * 30) / 30; frames = round(dur * 30)
    audio = np.zeros(int(dur * SR)); mouth = {w: np.zeros(frames) for *_, w in parts}
    for start, clip, sr, who in parts:
        assert sr == SR
        i = int(start * sr); audio[i:i + len(clip)] += clip[:len(audio) - i]
        for n in range(int(len(clip) / sr * 30)):
            seg = clip[n * sr // 30:(n + 1) * sr // 30]; mouth[who][int(start * 30) + n] = min(1, np.sqrt(np.mean(seg ** 2)) * 5)
    x = np.arange(len(audio)) / SR
    notes = [(130.8, .4), (164.8, .3), (196, .25)] if cfg['sahne'] in ('baba', 'ev', 'bocek', 'tas') else [(55, .6), (82.4, .4), (130.8, .2)]
    pad = sum(np.sin(2 * np.pi * f * x) * a for f, a in notes) * (.7 + .3 * np.sin(2 * np.pi * x / 6))
    pad *= np.minimum(1, np.minimum(x / 1.2, (dur - x) / 1.2))
    sf.write(tmp / 'ses.wav', np.clip(audio + pad * .03, -.98, .98), SR)

    S = dict(sahne=cfg['sahne'], cues=cues, mouth={w: v.round(2).tolist() for w, v in mouth.items()}, dur=dur, tr=TR,
             title=cfg.get('video_basligi', 'FACTS'))
    page = '()=>{' + (here / 'kukla.js').read_text(encoding='utf-8') + 'const S=' + json.dumps(S) + ';' + (here / 'scene.js').read_text(encoding='utf-8') + '}'
    card = '''([S, T0]) => {
      const base = window.draw;
      window.draw = t => {
        const url = base(t); if (t < T0) return url;
        g.save(); g.globalAlpha = Math.min(1, (t - T0) / .5); g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = 'rgba(8,8,12,.9)'; g.fillRect(0, 0, 1080, 1920);
        g.fillStyle = '#f4efe4'; g.font = 'bold 68px Georgia, serif';
        S.satirlar.forEach((l, i) => g.fillText(l, 540, 720 + i * 100, 980));
        let son = 720 + S.satirlar.length * 100;
        if (S.en) { g.fillStyle = '#b9c4cc'; g.font = 'italic 48px Georgia, serif';
          S.en.forEach((l, i) => g.fillText(l, 540, son + 20 + i * 68, 980)); son += 20 + S.en.length * 68; }
        const y = son + 110;
        g.fillStyle = '#ffe27a'; g.beginPath(); g.roundRect(270, y - 66, 540, 132, 66); g.fill();
        g.fillStyle = '#14100e'; g.font = 'bold 62px "DejaVu Sans", sans-serif'; g.fillText(S.en ? 'TAKİP ET · FOLLOW' : 'TAKİP ET', 540, y + 3, 500);
        g.fillStyle = '#f4efe4'; g.font = '46px "DejaVu Sans", sans-serif'; g.fillText(S.hesap, 540, y + 150);
        g.restore(); return c.toDataURL('image/jpeg', .92);
      };
    }'''
    with sync_playwright() as p:
        browser = p.chromium.launch(); pg = browser.new_page(); errors = []
        pg.evaluate(page)
        if son:
            pg.evaluate(card, [son, kart_bas])
        stills = [float(v) for v in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
        if stills:
            for k, frac in enumerate(stills):
                Path(f'{out_path}_{k}.jpg').write_bytes(base64.b64decode(pg.evaluate('t=>draw(t)', frac * (kart_bas - .6)).split(',')[1]))
        else:
            enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-',
                '-i', str(tmp / 'ses.wav'), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
                '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out_path], stdin=subprocess.PIPE)
            for n in range(frames):
                enc.stdin.write(base64.b64decode(pg.evaluate('t=>draw(t)', n / 30).split(',')[1]))
            enc.stdin.close(); assert enc.wait() == 0
        browser.close()
print(out_path, dur)
