import json, subprocess, wave, os, sys
R = os.path.dirname(os.path.abspath(__file__))
VOICE = "/home/claude/alemdofato-videos/assets/piper/pt_BR-faber-medium.onnx"
rep = json.load(open(f"{R}/report.json"))
FPS = 30
for i, s in enumerate(rep["scenes"]):
    wav = f"{R}/public/s{i}.wav"
    subprocess.run(["python3", "-m", "piper", "-m", VOICE, "-f", wav], input=s["narration"].encode(), check=True, capture_output=True)
    with wave.open(wav) as w:
        d = w.getnframes() / w.getframerate()
    s["audio"] = f"s{i}.wav"
    s["frames"] = int((d + 0.6) * FPS)
    print(f"cena {i} {s['type']}: {d:.1f}s")
json.dump(rep, open(f"{R}/public/props.json", "w"), ensure_ascii=False)
tot = sum(s["frames"] for s in rep["scenes"]) / FPS
print(f"total {tot:.1f}s")
if "--ouvido" in sys.argv:
    from faster_whisper import WhisperModel
    m = WhisperModel("small", device="cpu", compute_type="int8")
    for i, s in enumerate(rep["scenes"]):
        import numpy as np, subprocess as sp
        raw = sp.run(["ffmpeg","-v","quiet","-i",f"{R}/public/s{i}.wav","-ar","16000","-ac","1","-f","f32le","-"],capture_output=True).stdout
        segs, _ = m.transcribe(np.frombuffer(raw, np.float32), language="pt")
        print(f"ouvido {i}:", " ".join(x.text.strip() for x in segs))
