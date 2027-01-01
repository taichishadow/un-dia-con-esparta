"""Make the Spanish voice clips of the game: voice/n (normal), voice/s (slow), voice/all.bin (all in one) and voice/index.json.

Runs on GitHub's machines from .github/workflows/esparta-voice.yml. It reads lines.json beside this file
and writes only to the voice folder of the game.
"""
import hashlib, json, subprocess, sys, tempfile, time, urllib.request, wave
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
OUT = TOOLS.parent / "voice"
SPEAKER = "M"  # "M" is the male speaker, "F" the female one
PACE = {"n": 1.08, "s": 1.6}  # how long the sounds last: 1.0 is the voice's own pace
RATE = 22050

# One fixed revision of the voice, checked before use
REVISION = "0ca208afc2a2ee102b1e961e72e0a7e4907be3d0"
MODEL = "es_ES-sharvard-medium.onnx"
BASE = f"https://huggingface.co/rhasspy/piper-voices/resolve/{REVISION}/es/es_ES/sharvard/medium/"
MODEL_SHA256 = "234dc4cf0fdb53ccb76b9b2c4d7ef1330364762674c1b78c1b62d8608c528a54"

CREDITS = """The voice in this folder is synthetic speech, made with Piper (https://github.com/OHF-Voice/piper1-gpl)
and the voice es_ES-sharvard-medium (https://huggingface.co/rhasspy/piper-voices).

The voice was trained on:
- Sharvard Corpus, University of Edinburgh, CC BY 3.0
  https://datashare.ed.ac.uk/handle/10283/574  https://creativecommons.org/licenses/by/3.0/
- Base model: Hi-Fi Multi-Speaker English TTS Dataset (reader 92), NVIDIA, CC BY 4.0
  https://www.openslr.org/109/  https://creativecommons.org/licenses/by/4.0/
"""


def download(name, folder):
    path = folder / name
    for attempt in range(4):
        try:
            with urllib.request.urlopen(BASE + name, timeout=120) as r, open(path, "wb") as f:
                while block := r.read(1 << 20):
                    f.write(block)
            return path
        except OSError as e:
            print(f"download of {name} failed ({e}), trying again", flush=True)
            time.sleep(5 * (attempt + 1))
    sys.exit(f"could not download {name}")


def trimmed(samples, np):
    """Cut the silence at both ends, keep a short lead-in and a soft tail, and even out the loudness."""
    x = samples.astype(np.float32) / 32768
    win = RATE // 100
    level = np.sqrt(np.convolve(x * x, np.ones(win) / win, "same"))
    loud = np.flatnonzero(level > 0.012)
    if not len(loud):
        return None
    x = x[max(0, loud[0] - RATE // 20): loud[-1] + RATE // 7].copy()
    fade = min(len(x), RATE // 25)
    x[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
    speech = x[np.abs(x) > 0.02]
    gain = min(0.11 / float(np.sqrt(np.mean(speech * speech))), 0.89 / float(np.abs(x).max()))
    return (x * gain * 32767).astype(np.int16)


def problem(text, clip):
    """A rough check that nothing is empty, cut off or running on."""
    if clip is None:
        return "silent"
    letters, seconds = sum(c.isalpha() for c in text), len(clip) / RATE
    if seconds < 0.12 + letters * 0.02:
        return f"too short ({seconds:.2f} s)"
    if seconds > 1.6 + letters * 0.19:
        return f"too long ({seconds:.2f} s)"
    return None


def main():
    import numpy as np
    from piper import PiperVoice, SynthesisConfig

    lines = json.loads((TOOLS / "lines.json").read_text("utf8"))
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        model = download(MODEL, tmp)
        digest = hashlib.sha256(model.read_bytes()).hexdigest()
        if digest != MODEL_SHA256:
            sys.exit(f"the voice file is not the expected one: {digest}")
        download(MODEL + ".json", tmp)
        voice = PiperVoice.load(model)
        speaker = voice.config.speaker_id_map[SPEAKER]
        clips, bad = {}, []
        for n, (name, text) in enumerate(lines.items(), 1):
            say = text if text[-1] in ".!?…" else text + "."
            for folder, pace in PACE.items():
                for attempt in range(6):  # the voice varies a little each time: try again if a take looks wrong
                    wav = tmp / "take.wav"
                    with wave.open(str(wav), "wb") as w:
                        voice.synthesize_wav(say, w, SynthesisConfig(speaker_id=speaker, length_scale=pace))
                    with wave.open(str(wav), "rb") as w:
                        if w.getframerate() != RATE:
                            sys.exit(f"unexpected sample rate {w.getframerate()}")
                        clip = trimmed(np.frombuffer(w.readframes(w.getnframes()), np.int16), np)
                    why = problem(text, clip)
                    if not why:
                        break
                if why:
                    bad.append(f"{folder}/{name} ({text}): {why}")
                    continue
                mp3 = subprocess.run(
                    ["ffmpeg", "-v", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-",
                     "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "48k", "-f", "mp3", "-"],
                    input=clip.tobytes(), stdout=subprocess.PIPE, check=True).stdout
                clips[f"{folder}/{name}"] = mp3
            print(f"{n}/{len(lines)}  {text}", flush=True)
    if bad:
        print("\nThese clips look wrong and were left out (the game uses the phone's voice for them):\n" + "\n".join(bad))
    if len(bad) > 8:
        sys.exit("too many clips look wrong, so nothing was saved")

    pack, files = bytearray(), {}
    for key, mp3 in clips.items():
        files[key] = [len(pack), len(mp3)]
        pack += mp3
    for folder in PACE:
        (OUT / folder).mkdir(parents=True, exist_ok=True)
        for old in (OUT / folder).glob("*.mp3"):
            old.unlink()
    for key, mp3 in clips.items():
        (OUT / f"{key}.mp3").write_bytes(mp3)
    (OUT / "all.bin").write_bytes(pack)
    (OUT / "CREDITS.txt").write_text(CREDITS, "utf8")
    index = {"v": hashlib.sha256(pack).hexdigest()[:12], "bytes": len(pack), "files": files}
    (OUT / "index.json").write_text(json.dumps(index, separators=(",", ":")), "utf8")
    print(f"Saved {len(clips)} clips, {len(pack) / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
