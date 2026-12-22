"""Jana lagu latar permainan (gubahan asal bergaya lagu rakyat & raya Melayu).

Perlu: fluidsynth + fluid-soundfont-gm (lesen MIT), ffmpeg, pip install mido numpy scipy
Guna : python3 tools/lagu.py            -> assets/lagu-*.mp3
Setiap fail = PRE saat ekor + satu pusingan penuh + PRE saat, supaya gelung dalam game tidak putus.
"""
import subprocess, sys, tempfile, os
from concurrent.futures import ThreadPoolExecutor
import numpy as np, mido
from scipy.signal import fftconvolve
from scipy.io import wavfile

SR, PRE, SF = 32000, 0.25, '/usr/share/sounds/sf2/FluidR3_GM.sf2'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
STEP = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(n): return STEP[n[0]] + (n[1] == '#') - (n[1] == 'b') + 12 * (int(n[-1]) + 1)
def chord(c):
    root = STEP[c[0]] + ('#' in c); minor = 'm' in c
    return root, [0, 3 if minor else 4, 7] + ([10] if '7' in c else [])
def parse(txt):                      # satu baris = satu bar, 8 unit (1 unit = not lapan)
    bars = []
    for ln in txt.strip().splitlines():
        ch, rest = ln.split(':'); t = rest.split(); notes = [(t[i], float(t[i + 1])) for i in range(0, len(t), 2)]
        assert abs(sum(n[1] for n in notes) - 8) < 1e-6, ln
        bars.append((ch.strip(), notes))
    return bars

# ---- Kampung Ketupat: "Jalan ke Rumah Opah", G major, riang, mudah dinyanyikan ----
KA = """G : D4 1 D4 1 G4 2 G4 1 A4 1 B4 2
D7: B4 1 A4 1 G4 1 B4 1 A4 4
D7: D4 1 D4 1 A4 2 A4 1 B4 1 C5 2
G : C5 1 B4 1 A4 1 C5 1 B4 4
C : E5 2 E5 1 D5 1 C5 1 D5 1 E5 2
G : D5 2 B4 1 G4 1 B4 4
D7: C5 1 B4 1 A4 1 B4 1 C5 1 A4 1 F#4 2
G : G4 5 - 3"""
KB = """Em: G5 2 F#5 1 E5 1 B4 2 E5 2
Bm: F#5 2 E5 1 D5 1 B4 4
C : E5 2 D5 1 C5 1 G4 2 C5 2
G : D5 2 C5 1 B4 1 D5 4
Am: C5 1 D5 1 E5 2 C5 1 B4 1 A4 2
G : B4 1 C5 1 D5 2 B4 1 A4 1 G4 2
A7: A4 1 B4 1 C#5 2 E5 1 D5 1 C#5 2
D7: D5 4 - 1 D5 1 E5 1 F#5 1"""
# ---- Kampung Lemang: "Kompang Bukit Buluh", A minor -> C major, kompang memimpin ----
LA = """Am: A4 1 B4 1 C5 1 B4 1 A4 2 E5 2
Am: E5 1 D5 1 C5 1 D5 1 E5 4
Dm: F5 2 E5 1 D5 1 A4 2 D5 2
Am: E5 1 D5 1 C5 1 B4 1 C5 4
Dm: D5 1 E5 1 F5 2 E5 1 D5 1 C5 2
Am: C5 1 D5 1 E5 2 D5 1 C5 1 A4 2
E7: B4 1 C5 1 D5 1 C5 1 B4 1 G#4 1 B4 2
Am: A4 5 - 3"""
LB = """C : G5 2 E5 1 G5 1 E5 2 C5 2
C : E5 1 F5 1 E5 1 D5 1 C5 4
G : D5 2 B4 1 D5 1 G5 2 F5 2
C : E5 1 D5 1 C5 1 D5 1 E5 4
F : F5 2 A5 1 G5 1 F5 2 C5 2
C : E5 2 G5 1 F5 1 E5 2 C5 2
E7: D5 1 C5 1 B4 1 C5 1 D5 1 B4 1 G#4 2
Am: A4 4 - 1 E4 1 G#4 1 B4 1"""
SONGS = {
    'ketupat': dict(form=[KA, KA, KB, KA], bpm=122, lead=(40, 21), scale=[7, 9, 11, 0, 2, 4, 6]),
    'lemang': dict(form=[LA, LA, LB, LA], bpm=126, lead=(73, 21), scale=[9, 11, 0, 2, 4, 5, 7]),
}
VIOLIN, ACC, FLUTE, GTR, BASS, STR, CHOIR, PIZZ, DRUM = 0, 1, 2, 3, 4, 5, 6, 7, 9
PROG = {VIOLIN: 40, ACC: 21, FLUTE: 73, GTR: 25, BASS: 32, STR: 48, CHOIR: 52, PIZZ: 45}
MIX = {VIOLIN: 102, ACC: 116, FLUTE: 92, GTR: 72, BASS: 82, STR: 66, CHOIR: 86, PIZZ: 90, DRUM: 104}

def third(m, scale, up=False):       # harmoni ketiga dalam skala
    k = scale.index(m % 12) if m % 12 in scale else None
    if k is None: return m + (4 if up else -4)
    t = scale[(k + (2 if up else -2)) % 7]; d = (t - m) % 12
    return m + d if up else m - ((m - t) % 12)

def compose(name, tense):
    S = SONGS[name]; bpm = S['bpm'] * (1.12 if tense else 1); u = 60 / bpm / 2; bars = [b for part in S['form'] for b in parse(part)]
    rng = np.random.default_rng(7); ev, kom = [], []            # ev: (masa, saluran, not, tempoh, kuat)
    def add(ch, m, t, d, v): ev.append((t * u + rng.normal(0, 0.004), ch, int(m), d * u, int(np.clip(v + rng.normal(0, 4), 1, 127))))
    sw = lambda x: x + (0.12 if x % 2 == 1 else 0)               # ayunan ringan
    nb = len(bars)
    for i, (cname, notes) in enumerate(bars):
        T = i * 8; sec = i // 8; root, iv = chord(cname); nroot = chord(bars[(i + 1) % nb][0])[0]; last = i % 8 == 7
        lead, second = (VIOLIN, ACC) if name == 'ketupat' else (FLUTE, ACC)
        if sec == 1: lead, second = ACC, VIOLIN
        x = 0
        for n, d in notes:
            if n != '-':
                m = midi(n); t = T + sw(x); v = 100 if x % 4 == 0 else 88
                if d >= 2 and x % 4 == 0 and (i + int(x)) % 3 != 2:                                  # lenggok: not hias pendek
                    k = S['scale']; g = third(m, k, True); g = m + 2 if (m + 2) % 12 in k else m + 1
                    add(lead, m, t, 0.16, v - 10); add(lead, g, t + 0.17, 0.16, v - 14); add(lead, m, t + 0.34, d * 0.95 - 0.34, v)
                else: add(lead, m, t, d * 0.93, v)
                if sec >= 1: add(second, third(m, S['scale']), t, d * 0.9, 62)
                if sec == 3: add(FLUTE if name == 'ketupat' else VIOLIN, m + 12 if m < 78 else m, t, d * 0.9, 70); add(CHOIR, m, t, d * 0.98, 84)
                if tense and d >= 1: add(STR, m - 12, t, d, 88)
            x += d
        # sahutan akordion di hujung frasa
        if i % 4 == 1 and sec in (0, 2):
            for k, q in enumerate((0, 1, 2, 1)): add(ACC if lead != ACC else VIOLIN, 72 + (root + iv[q % len(iv)]) % 12, T + sw(4 + k), 0.8, 74)
        if last:
            fill = [root + 12, root + iv[1] + 12, root + iv[2] + 12] if i + 1 < nb or True else []
            for k, r in enumerate(fill): add(PIZZ, 60 + r % 12 + (12 if k == 2 else 0), T + 5 + k, 0.8, 90)
        b = 36 + root if root < 8 else 24 + root                                                    # bass: 1 . . 5 1 . 5 (6)
        for x, m, d, v in ((0, b, 2.6, 104), (3, b + 7, 0.9, 84), (4, b + (0 if i % 2 else 12), 1.8, 96), (6, b + 7, 1.1, 88)): add(BASS, m, T + x, d, v)
        near = 36 + nroot if nroot < 8 else 24 + nroot; add(BASS, near + (2 if (nroot + 2) % 12 in S['scale'] else 1), T + 7, 0.8, 78)
        tones = sorted(55 + (root + q - 55) % 12 for q in iv[:3])
        for x, v in ((1, 66), (2, 82), (3, 58), (5, 66), (6, 84), (7, 60)):
            for k, m in enumerate(tones + [tones[0] + 12]): add(GTR, m, T + sw(x) + k * 0.03, 0.7, v)
        for m in tones: add(STR, m, T, 7.8, 70 if sec >= 2 else 56)
        if sec >= 2:
            for x in (2, 6):
                for m in tones: add(ACC, m + 12, T + x, 0.6, 50)
        # tamborin, marakas, tepuk tangan
        for x in range(8): add(DRUM, 70, T + sw(x), 0.3, 58 if x % 2 else 40)
        for x in (2, 6): add(DRUM, 54, T + x, 0.3, 74)
        if sec == 3 or last:
            for x in (2, 6): add(DRUM, 39, T + x, 0.3, 76)
        if i % 16 == 0: add(DRUM, 49, T, 3, 60)
        # kompang: ibu, anak & peningkah; D = dung (terbuka), P = pak (tepi)
        loud = {'ketupat': 0.62, 'lemang': 1.0}[name]
        ibu = 'D..PD.P.' if not last else 'D.PPDPPP'; anak = '.PP..PPD' if not last else 'P.PDP.DP'
        for x in range(8):
            for pat, g in ((ibu, 1.0), (anak, 0.55)):
                if pat[x] != '.': kom.append(((T + sw(x)) * u, pat[x], g * loud * (1.15 if x in (0, 4) else 0.9)))
            if (sec == 3 or name == 'lemang') and x in (2, 5): kom.append(((T + sw(x) + 0.5) * u, 'P', 0.3 * loud))
        if last:
            for k in range(4): kom.append(((T + 6 + k * 0.5) * u, 'P', (0.5 + k * 0.17) * loud))
        if tense:
            for x in (0, 1, 4, 5): kom.append(((T + x) * u, 'B', 1.0 if x % 4 == 0 else 0.7))
            for k in range(16): add(STR, tones[k % 3] + 12, T + k / 2, 0.42, 74)
        if i % 8 == 0: kom.append((T * u, 'G', 0.9 if i % 16 == 0 else 0.6))
    return ev, kom, nb * 8 * u

def hit(kind, rng):
    n = int(SR * {'D': 0.42, 'P': 0.16, 'G': 4.0, 'B': 0.5}[kind]); t = np.arange(n) / SR; z = rng.normal(0, 1, n)
    if kind == 'G':
        return sum(a * np.sin(2 * np.pi * f * t + p) * np.exp(-t / d) for f, a, d, p in ((72, 1, 1.5, 0), (72.7, .8, 1.5, 1), (145, .35, .8, 0), (211, .18, .5, 2), (298, .1, .35, 1))) * np.minimum(t / 0.02, 1) * 0.55
    if kind == 'B': return np.sin(2 * np.pi * (52 * t + 1.6 * (1 - np.exp(-t / 0.03)))) * np.exp(-t / 0.13) * 1.1
    f = 178 * rng.uniform(0.97, 1.03); lp = np.convolve(z, np.ones(5) / 5, 'same'); hp = z - np.convolve(z, np.ones(9) / 9, 'same')
    if kind == 'D':
        s = sum(a * np.sin(2 * np.pi * f * r * t + 0.7 * (1 - np.exp(-t / 0.015))) * np.exp(-t / d) for r, a, d in ((1, 1, .11), (1.59, .5, .07), (2.14, .32, .05), (2.65, .2, .035)))
        return s * 0.75 + lp * np.exp(-t / 0.012) * 0.5
    s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, a, d in ((2.14, .35, .03), (3.6, .4, .022), (5.1, .3, .015)))
    return s + hp * np.exp(-t / 0.018) * 0.75

def render(job):
    name, tense = job; ev, kom, L = compose(name, tense); tmp = tempfile.mkdtemp()
    mf = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); mf.tracks.append(tr); tps = 960      # 120 bpm: 960 tick/saat
    msgs = [(0, 0, mido.Message('program_change', channel=c, program=p)) for c, p in PROG.items()]
    for c, v in MIX.items(): msgs += [(0, 1, mido.Message('control_change', channel=c, control=7, value=v)), (0, 1, mido.Message('control_change', channel=c, control=91, value=58 if c != BASS else 14))]
    for k in range(3):
        for t, c, m, d, v in ev:
            a = max(0, t + k * L); msgs += [(a, 3, mido.Message('note_on', channel=c, note=m, velocity=v)), (a + max(d, 0.04), 2, mido.Message('note_off', channel=c, note=m))]
    msgs.sort(key=lambda q: (round(q[0] * tps), q[1])); last = 0
    for t, _, msg in msgs: k = round(t * tps); msg.time = k - last; last = k; tr.append(msg)
    mf.save(tmp + '/a.mid')
    subprocess.run(['fluidsynth', '-niq', '-F', tmp + '/a.wav', '-r', str(SR), '-g', '0.5', '-R', '1', '-C', '1', SF, tmp + '/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    _, a = wavfile.read(tmp + '/a.wav'); a = a.astype(float).mean(axis=1) / 32768
    i0, i1 = int((L - PRE) * SR), int((2 * L + PRE) * SR); a = a[i0:i1]
    rng = np.random.default_rng(3); dry = np.zeros(int(3 * L * SR) + SR * 5)
    for k in range(3):
        for t, kind, g in kom:
            for _ in range(1 if kind in 'GB' else 3):                                                   # tiga pemain, sedikit tak serentak
                h = hit(kind, rng); p = max(0, int((t + k * L + (0 if kind in 'GB' else rng.normal(0.004, 0.006))) * SR)); dry[p:p + len(h)] += h * g * (1 if kind in 'GB' else rng.uniform(0.3, 0.45))
    n = int(SR * 0.7); ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR / 0.16); ir = np.convolve(ir, np.ones(4) / 4, 'same'); ir /= np.sqrt((ir ** 2).sum())
    k = (dry + 0.22 * fftconvolve(dry, ir)[:len(dry)])[i0:i1]
    rms = lambda q: np.sqrt((q ** 2).mean())
    mix = a / rms(a) + k / rms(k) * {'ketupat': 0.5, 'lemang': 0.72}[name] * (1.15 if tense else 1)
    mix = np.tanh(mix / rms(mix) * 0.17 * 1.25) / 1.25 * 1.3; mix *= 0.92 / np.abs(mix).max()
    # jadikan berkala tepat: pudar-silang hujung pusingan ke bunyi sebelum mula, kemudian ulang ekornya
    p, n = int(PRE * SR), int(round(L * SR)); y = mix[p:p + n].copy(); w = np.linspace(0, 1, p); y[-p:] = y[-p:] * (1 - w) + mix[:p] * w
    mix = np.concatenate([y[-p:], y, y[:p]])
    wavfile.write(tmp + '/m.wav', SR, (mix * 32767).astype(np.int16)); f = f'{OUT}/lagu-{name}{"-tegang" if tense else ""}.mp3'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp + '/m.wav', '-b:a', '72k', f], check=True)
    return f'{os.path.basename(f)} gelung={L:.6f}s puncak={np.abs(mix).max():.2f} rms={20 * np.log10(rms(mix)):.1f}dB alat={rms(a):.3f}'

if __name__ == '__main__':
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(render, [(n, t) for n in SONGS for t in (False, True)]): print(r)
