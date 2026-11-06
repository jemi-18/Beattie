# Procedurally generates calm, loopable tracks for BEATTIE (original audio, no samples).
import numpy as np, subprocess, sys, os
from scipy.signal import butter, sosfilt, fftconvolve
SR = 22050
OUT = sys.argv[1]
rng = np.random.default_rng(7)

def lowpass(x, hz, order=4):
    return sosfilt(butter(order, hz, 'low', fs=SR, output='sos'), x)
def bandpass(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)
def normalize(x, peak=0.6):
    return x / (np.max(np.abs(x)) + 1e-9) * peak
def loopable(x, fade_s=3.0):
    # crossfade the tail into the head so the track loops without a click
    n = int(fade_s * SR)
    head, body, tail = x[:n], x[n:-n] if n else x, x[-n:]
    ramp = np.linspace(0, 1, n)
    mixed = tail * (1 - ramp) + head * ramp
    return np.concatenate([mixed, x[n:-n]])
def reverb(x, seconds=2.5, mix=0.35):
    t = np.arange(int(seconds * SR)) / SR
    ir = rng.standard_normal(len(t)) * np.exp(-t * 3.0)
    ir = lowpass(ir, 4000)
    wet = fftconvolve(x, ir)[: len(x)]
    return x * (1 - mix) + normalize(wet, np.max(np.abs(x))) * mix

def piano(seconds=48):
    n = int(seconds * SR); out = np.zeros(n)
    def add_wrapped(sig, start):
        idx = (np.arange(len(sig)) + start) % n
        np.add.at(out, idx, sig)
    def note(freq, start, dur=3.5, vel=0.25):
        t = np.arange(int(dur * SR)) / SR
        env = np.exp(-t * 1.6) * (1 - np.exp(-t * 200))
        tone = sum((0.6 ** k) * np.sin(2 * np.pi * freq * (k + 1) * t * (1 + 0.0004 * k)) for k in range(5))
        add_wrapped(tone * env * vel, int(start * SR))
    midi = lambda m: 440 * 2 ** ((m - 69) / 12)
    chords = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 62]]  # Cmaj7 Am7 Fmaj7 G
    beat = 1.0; t = 0.0
    for _ in range(2):  # 2 x 4 chords x 6 beats = 48 s, loops exactly
        for ch in chords:
            pattern = [ch[0], ch[2], ch[1] + 12, ch[3], ch[2] + 12, ch[3]]
            for i, m in enumerate(pattern):
                note(midi(m), t + i * beat, vel=0.22 if i else 0.3)
            note(midi(ch[0] - 12), t, dur=6, vel=0.18)
            t += len(pattern) * beat
    # circular reverb
    tt = np.arange(int(3.0 * SR)) / SR
    ir = lowpass(rng.standard_normal(len(tt)) * np.exp(-tt * 3.0), 4000)
    wet = np.real(np.fft.ifft(np.fft.fft(out) * np.fft.fft(ir, n)))
    out = out * 0.6 + normalize(wet, np.max(np.abs(out))) * 0.4
    return normalize(lowpass(out, 4500), 0.55)

def rain(seconds=60):
    n = int(seconds * SR)
    white = rng.standard_normal(n)
    # pink-ish noise: sum of a few low-passed layers, kept soft above ~3 kHz
    soft = lowpass(white, 300) * 2.0 + lowpass(white, 1200) * 0.8 + bandpass(white, 1200, 3200) * 0.25
    drops = np.zeros(n)
    for _ in range(int(seconds * 14)):
        s0 = rng.integers(0, n - 800); L = rng.integers(200, 700)
        t = np.arange(L) / SR
        drops[s0:s0 + L] += rng.uniform(0.05, 0.25) * np.exp(-t * 70) * np.sin(2 * np.pi * rng.uniform(900, 2500) * t)
    swell = 0.85 + 0.15 * np.sin(2 * np.pi * np.arange(n) / SR / 20)
    x = (soft + drops) * swell
    return loopable(normalize(lowpass(x, 3500), 0.5))

def ocean(seconds=64):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    noise = lowpass(rng.standard_normal(n), 900)
    period = 8.0
    phase = (t % period) / period
    env = np.where(phase < 0.45, np.sin(phase / 0.45 * np.pi / 2) ** 2, np.exp(-(phase - 0.45) * 3.5))
    wash = bandpass(rng.standard_normal(n), 600, 2200) * np.clip(env - 0.5, 0, None) * 0.8
    x = noise * (0.3 + env) + wash
    return loopable(normalize(lowpass(x, 2500), 0.5), 2.0)

def hum(seconds=64):
    n = int(seconds * SR); t = np.arange(n) / SR
    freqs = [110.0, 164.81, 220.0, 277.18]  # A2 E3 A3 C#4: warm A major
    x = np.zeros(n)
    for i, f in enumerate(freqs):
        lfo = 0.6 + 0.4 * np.sin(2 * np.pi * t / (16 + i * 4) + i)  # loops cleanly over 64 s? close enough with crossfade
        x += np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.11 * t)) * lfo / (i + 1)
    breath = 0.75 + 0.25 * np.sin(2 * np.pi * t / 8.0 - np.pi / 2)  # 4 s in, 4 s out
    x = lowpass(x * breath, 1500)
    return loopable(normalize(reverb(x, 2.0, 0.3), 0.5), 3.0)

os.makedirs(OUT, exist_ok=True)
for name, fn in [('soft-piano', piano), ('gentle-rain', rain), ('ocean-waves', ocean), ('warm-hum', hum)]:
    x = fn()
    fade = int(0.01 * SR); x[:fade] *= np.linspace(0, 1, fade)
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
    dst = os.path.join(OUT, f'{name}.m4a')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-c:a', 'aac', '-b:a', '64k', dst], input=pcm, check=True)
    print(name, round(len(x) / SR, 1), 's', os.path.getsize(dst) // 1024, 'KB')
