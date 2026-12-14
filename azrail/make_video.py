"""Kullanım: python make_video.py diyalog.json cikti.mp4
Gerekenler: ffmpeg (rubberband filtreli), pip install kokoro-onnx soundfile numpy playwright, playwright install chromium"""
import sys, json, base64, subprocess, tempfile, urllib.request
from pathlib import Path
import numpy as np, soundfile as sf
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
cfg = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8')); out_path = sys.argv[2]
if 'sahne' in cfg:   # 902+ sahneli bölümler
    import runpy; runpy.run_path(str(Path(__file__).with_name('make_scene.py')), run_name='__main__'); sys.exit()
HAZIR = cfg.get('ses_klasoru')   # hazır satır sesleri (L01.wav ...), ör. Gemini TTS
TR = cfg.get('dil') == 'tr'   # Türkçe ses + İngilizce altyazı; yoksa İngilizce ses + Türkçe altyazı
cache = Path.home() / '.cache'
if HAZIR:
    pass
elif TR:
    import tarfile, sherpa_onnx
    voices = {}
    for who, name in (('m', 'fahrettin'), ('r', 'fettah')):   # ikisi de CC0 lisanslı Piper sesi
        d = cache / 'piper-tr' / f'vits-piper-tr_TR-{name}-medium'
        if not d.exists():
            d.parent.mkdir(parents=True, exist_ok=True); archive = d.parent / (name + '.tar.bz2')
            urllib.request.urlretrieve(f'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/{d.name}.tar.bz2', archive)
            tarfile.open(archive).extractall(d.parent, filter='data')
        voices[who] = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
            vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=str(d / f'tr_TR-{name}-medium.onnx'),
                tokens=str(d / 'tokens.txt'), data_dir=str(d / 'espeak-ng-data')), num_threads=2)))
else:
    models = cache / 'kokoro'; models.mkdir(parents=True, exist_ok=True)
    base = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
    for name in ('kokoro-v1.0.onnx', 'voices-v1.0.bin'):
        if not (models / name).exists():
            urllib.request.urlretrieve(base + name, models / (name + '.part')); (models / (name + '.part')).rename(models / name)
    from kokoro_onnx import Kokoro
    tts = Kokoro(str(models / 'kokoro-v1.0.onnx'), str(models / 'voices-v1.0.bin'))

def speak(who, text):
    if TR:
        a = voices[who].generate(text, speed=1.0 if who == 'm' else .9)
        return np.array(a.samples), a.sample_rate
    return tts.create(text, voice='am_michael' if who == 'm' else 'bm_george',
                      speed=1.0 if who == 'm' else .9, lang='en-us' if who == 'm' else 'en-gb')

with tempfile.TemporaryDirectory() as tmp:
    tmp = Path(tmp); t = .5; cues = []; parts = []
    for who, en, tr in cfg['lines']:          # 'm' = adam, 'r' = Azrail
        if HAZIR:
            clip, sr = sf.read(Path(HAZIR) / f'L{len(parts) + 1:02d}.wav')
        else:
            clip, sr = speak(who, tr if TR else en)
            if who == 'r':
                sf.write(tmp / 'a.wav', clip, sr)
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(tmp / 'a.wav'), '-af',
                                'rubberband=pitch=0.8,aecho=0.8:0.7:55:0.25', str(tmp / 'b.wav')], check=True)
                clip, _ = sf.read(tmp / 'b.wav')
        clip = clip * .85 / max(abs(clip).max(), 1e-9)
        parts.append((t, clip, who)); cues.append((t, t + len(clip) / sr + .3, en if TR else tr, who)); t += len(clip) / sr + .55
    son = cfg.get('son_soz')                 # videonun sonunda takip çağrısı kartı
    kart_bas = t + .5
    dur = round((kart_bas + 3.5 if son else t + 1.2) * 30) / 30; frames = round(dur * 30)
    audio = np.zeros(int(dur * sr)); mouth = {'m': np.zeros(frames), 'r': np.zeros(frames)}
    for start, clip, who in parts:
        i = int(start * sr); audio[i:i + len(clip)] += clip[:len(audio) - i]
        for n in range(int(len(clip) / sr * 30)):
            seg = clip[n * sr // 30:(n + 1) * sr // 30]; mouth[who][int(start * 30) + n] = min(1, np.sqrt(np.mean(seg ** 2)) * 5)
    x = np.arange(len(audio)) / sr
    pad = sum(np.sin(2 * np.pi * f * x) * a for f, a in [(55, .6), (82.4, .4), (110, .25), (130.8, .15)])
    pad *= (.7 + .3 * np.sin(2 * np.pi * x / 6)) * np.minimum(1, np.minimum(x / 1.2, (dur - x) / 1.2))
    sf.write(tmp / 'ses.wav', np.clip(audio + pad * .035, -.98, .98), sr)

    page = (here / 'page.js').read_text(encoding='utf-8')
    for key, val in [('__CUES__', cues), ('__MM__', mouth['m'].round(2).tolist()), ('__RM__', mouth['r'].round(2).tolist()),
                     ('__DUR__', dur), ('__TITLE__', cfg.get('video_basligi') or cfg.get('title', 'FACTS'))]:
        page = page.replace(key, json.dumps(val))
    with sync_playwright() as p:
        browser = p.chromium.launch(); pg = browser.new_page(); pg.evaluate(page)
        if son:
            pg.evaluate('''([S, T0]) => {
              const base = window.draw;
              window.draw = t => {
                const url = base(t); if (t < T0) return url;
                const k = Math.min(1, (t - T0) / .5);
                g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle';
                g.fillStyle = 'rgba(8,8,12,.9)'; g.fillRect(0, 0, 1080, 1920);
                g.fillStyle = '#f4efe4'; g.font = 'bold 68px Georgia, serif';
                S.satirlar.forEach((l, i) => g.fillText(l, 540, 720 + i * 100, 980));
                const y = 720 + S.satirlar.length * 100 + 110;
                g.fillStyle = '#ffe27a'; g.beginPath(); g.roundRect(310, y - 66, 460, 132, 66); g.fill();
                g.fillStyle = '#14100e'; g.font = 'bold 62px "DejaVu Sans", sans-serif'; g.fillText('TAKİP ET', 540, y + 3);
                g.fillStyle = '#f4efe4'; g.font = '46px "DejaVu Sans", sans-serif'; g.fillText(S.hesap, 540, y + 150);
                g.restore(); return c.toDataURL('image/jpeg', .92);
              };
            }''', [son, kart_bas])
        enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-',
            '-i', str(tmp / 'ses.wav'), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p',
            '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out_path], stdin=subprocess.PIPE)
        for n in range(frames):
            enc.stdin.write(base64.b64decode(pg.evaluate('t=>draw(t)', n / 30).split(',')[1]))
        enc.stdin.close(); assert enc.wait() == 0
        browser.close()
print(out_path, dur)
