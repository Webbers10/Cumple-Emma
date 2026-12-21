#!/usr/bin/env python3
"""Mezcla la canción con los efectos de sonido (whoosh) de los carteles.
Uso: python mix_audio.py cancion.mp3 inicio_s duracion_s eventos.json salida_con_musica.wav salida_solo_efectos.wav
Los eventos salen de la página (window.sfxEvents): [{"t": segundos, "kind": "in|cta|soft|reveal"}]
"""
import sys, json, subprocess, numpy as np, librosa, soundfile as sf

song, start, dur, events, out_mix, out_sfx = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5], sys.argv[6]
SR = 44100
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', str(start), '-t', str(dur), '-i', song, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
music = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()
n = int(round(dur * SR)); music = np.pad(music, ((0, max(0, n - len(music))), (0, 0)))[:n]
fi, fo = int(0.06 * SR), int(1.0 * SR)
music[:fi] *= np.linspace(0, 1, fi)[:, None]; music[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5

def swept_noise(d, f0, f1, peak, seed):
    m = int(d * SR); x = np.random.default_rng(seed).standard_normal(m)
    S = librosa.stft(x, n_fft=1024, hop_length=256)
    fr = librosa.fft_frequencies(sr=SR, n_fft=1024); tt = librosa.frames_to_time(np.arange(S.shape[1]), sr=SR, hop_length=256)
    for j, t in enumerate(tt):
        p = t / peak if t < peak else max(0.0, 1 - (t - peak) / max(1e-3, d - peak))
        fc = f0 + (f1 - f0) * p
        S[:, j] *= np.exp(-0.5 * ((fr - fc) / (0.8 * fc)) ** 2)
    y = librosa.istft(S, hop_length=256, length=m)
    t = np.arange(m) / SR
    env = np.where(t < peak, (t / peak) ** 2, np.exp(-(t - peak) / (0.28 * (d - peak))))
    y = y * env; return y / (np.abs(y).max() + 1e-9)

def chimes(d, seed):
    m = int(d * SR); t = np.arange(m) / SR; y = np.zeros(m); rng = np.random.default_rng(seed)
    for k, f in enumerate([2093.0, 2637.0, 3136.0, 4186.0]):
        on = int((0.05 + 0.07 * k + rng.random() * 0.02) * SR)
        tt = t[: m - on]; y[on:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.35) * (0.9 - 0.15 * k)
    return y / (np.abs(y).max() + 1e-9)

def place(buf, y, t0, gain, pan0, pan1):
    i0 = int(round(t0 * SR)); y = y * gain
    if i0 < 0: y = y[-i0:]; i0 = 0
    m = min(len(y), len(buf) - i0)
    if m <= 0: return
    pan = np.linspace(pan0, pan1, m)
    buf[i0:i0 + m, 0] += y[:m] * np.sqrt((1 - pan) / 2); buf[i0:i0 + m, 1] += y[:m] * np.sqrt((1 + pan) / 2)

sfx = np.zeros_like(music)
for k, e in enumerate(json.load(open(events))):
    t, kind = e['t'], e['kind']
    if kind == 'in':      place(sfx, swept_noise(0.5, 350, 3200, 0.17, k), t - 0.05, 1.10, 0.8, -0.8)
    elif kind == 'cta':   place(sfx, swept_noise(0.7, 250, 2600, 0.28, k), t - 0.12, 1.10, 0.0, 0.0)
    elif kind == 'soft':  place(sfx, swept_noise(0.8, 180, 1400, 0.45, k), t - 0.1, 0.60, -0.2, 0.2)
    elif kind == 'reveal':
        place(sfx, swept_noise(0.6, 600, 5000, 0.3, k), t - 0.2, 0.80, 0.0, 0.0)
        place(sfx, chimes(1.2, k), t + 0.05, 0.30, -0.3, 0.3)

mix = music + sfx
mix /= max(1.0, np.abs(mix).max() / 0.98)
sf.write(out_mix, mix, SR, subtype='FLOAT')
sf.write(out_sfx, np.clip(sfx, -0.98, 0.98), SR, subtype='FLOAT')
r = lambda a: 20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-12)
print(f'música {r(music):.1f} dB RMS · efectos {r(sfx):.1f} dB RMS · pico mezcla {np.abs(mix).max():.2f}')
