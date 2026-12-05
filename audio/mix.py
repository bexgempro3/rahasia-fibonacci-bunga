import json
import os
import sys
import numpy as np

sys.path.insert(0, os.path.abspath("scripts/cinecode"))
from dsp import (
    SR,
    add,
    bus,
    compress,
    duck,
    env_ar,
    env_exp,
    fade,
    hp,
    limit,
    load_wav,
    lp,
    make_rng,
    modal,
    norm,
    pink,
    plucked,
    room,
    save_wav,
    stereo_wide,
    swept_bp,
)

ev_data = json.load(open("audio/events.json"))
DUR, EV = float(ev_data["dur"]), ev_data["ev"]
rng = make_rng(7)
vo, fx, amb = bus(DUR), bus(DUR), bus(DUR)

# 1. Narration at +0.50s
narr = compress(load_wav("audio/narration.wav", mono=True), threshold=0.28, ratio=3.0)
add(vo, narr, at_sec=0.50, gain=0.95, pan=0.0)


def build_event_sound(e, rng):
    t_type = e["type"]
    pitch = rng.uniform(0.94, 1.06)

    if t_type == "petal_unfurl":
        dur = 1.6
        sw = swept_bp(pink(dur), np.linspace(450, 1200, int(dur * SR)), q=2.0)
        return fade(norm(sw) * env_ar(dur, 0.25, 0.9), 0.05, 0.2) * 0.45

    if t_type == "scene_90_start":
        exc = pink(0.02) * env_exp(0.02, 0.004)
        return norm(modal(exc, [(180 * pitch, 0.14, 1.0), (420 * pitch, 0.08, 0.6)])) * 0.7

    if t_type == "seed_90_pop":
        exc = pink(0.015) * env_exp(0.015, 0.003)
        return norm(modal(exc, [(290 * pitch, 0.09, 1.0), (580 * pitch, 0.05, 0.45)])) * 0.6

    if t_type == "seed_90_clack":
        exc = pink(0.025) * env_exp(0.025, 0.005)
        hit1 = modal(exc, [(210 * pitch, 0.10, 1.0), (335 * pitch, 0.06, 0.7)])
        return norm(hit1) * 0.72

    if t_type == "golden_angle_lock":
        exc = pink(0.012) * env_exp(0.012, 0.002)
        click = modal(exc, [(1450 * pitch, 0.04, 0.8), (2600, 0.02, 0.5)])
        chime = plucked(1.4, 523.25, decay=0.996, brightness=0.65)
        sig = np.zeros(len(chime))
        sig[: len(click)] += norm(click) * 0.45
        sig += norm(chime) * 0.75
        return fade(sig, 0.005, 0.25)

    if t_type == "seed_gold_pop":
        idx = int(e.get("idx", 0))
        # Pentatonic ascending wooden marimba scale
        scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66]
        freq = scale[idx % len(scale)]
        exc = pink(0.01) * env_exp(0.01, 0.0025)
        wood = modal(exc, [(freq, 0.16, 1.0), (freq * 2.98, 0.05, 0.35)])
        return fade(norm(wood), 0.002, 0.05) * 0.65

    if t_type in ("spiral_21_glow", "spiral_34_glow"):
        base = 392.0 if t_type == "spiral_21_glow" else 440.0
        c1 = norm(plucked(1.8, base, decay=0.997, brightness=0.55))
        c2 = norm(plucked(1.8, base * 1.25, decay=0.997, brightness=0.50))
        return fade(c1 * 0.6 + c2 * 0.5, 0.02, 0.4) * 0.75

    if t_type == "finale_pullback":
        dur = 2.2
        sw = swept_bp(pink(dur), np.linspace(300, 900, int(dur * SR)), q=1.8)
        return fade(norm(sw) * env_ar(dur, 0.4, 1.2), 0.05, 0.3) * 0.38

    if t_type == "nautilus_chime":
        c1 = norm(plucked(2.8, 329.63, decay=0.998, brightness=0.45))
        c2 = norm(plucked(2.8, 493.88, decay=0.998, brightness=0.45))
        c3 = norm(plucked(2.8, 659.25, decay=0.998, brightness=0.40))
        return fade((c1 + c2 + c3) * 0.45, 0.04, 0.6) * 0.75

    return None


# 2. Hybrid foley locked to EV
matched = 0
for e in EV:
    sig = build_event_sound(e, rng)
    if sig is not None:
        matched += 1
        add(fx, sig, at_sec=e["t"], gain=e.get("v", 1.0) * 0.60, pan=e.get("pan", 0.0))

fx = room(fx, size=0.38, mix=0.22, damp=0.55)

# 3. Living stereo ambience (CC0 birds + warm studio room air), ducked under voice
room_air = stereo_wide(lp(pink(DUR), 380) * 0.09, delay_ms=14.0)
amb_bed = room_air.copy()

birds_path = "assets/sfx/birds.wav"
if os.path.exists(birds_path):
    birds = hp(load_wav(birds_path, mono=False), 240)
    birds = fade(birds, 0.6, 0.8)
    # Place gently across film
    add(amb_bed, birds * 0.22, at_sec=0.0, gain=1.0, pan=-0.15)
    if DUR > 16.0:
        add(amb_bed, birds * 0.20, at_sec=16.0, gain=1.0, pan=0.15)

amb = duck(amb_bed * 0.32, vo, amount=0.50, threshold=0.02, hold=0.22, smooth=0.18)

mix = limit(vo + fx + amb, ceiling=0.94)
save_wav("audio/mix.wav", mix, SR)

db = lambda b: 20 * np.log10(np.sqrt(np.mean(b**2)) + 1e-9)
print(f"events {matched}/{len(EV)} | vo {db(vo):.1f}dB | fx {db(fx):.1f}dB | amb {db(amb):.1f}dB")
