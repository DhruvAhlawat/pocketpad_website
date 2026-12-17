"""Original music for the PocketPad reels, made with the local ACE-Step 1.5 model (MIT).

  cd D:/SongStudio/ACE-Step-1.5 && uv run python <project>/tools/reels/music_gen.py [--takes 2] [job ...]

Takes land in out/reels/music/<job>/takeNN.wav (out is on D:).
"""
import argparse, json, os, shutil, time
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / 'out' / 'reels' / 'music'
ACE = Path(os.environ.get('ACE_STEP', 'D:/SongStudio/ACE-Step-1.5'))
JOBS = {
    'phonk': ('drift phonk, catchy cowbell melody, distorted sliding 808 bass, hard kick and clap, night street racing, immediate start with full drums, instrumental', 130, 'F minor'),
    'garage': ('uk garage, 2 step shuffled drums, warm organ bass, bright chopped piano stabs, clean and confident, modern tech ad, immediate start with full drums, instrumental', 132, 'A minor'),
    'boombap': ('laid back boom bap hip hop, dusty drums, warm rhodes loop, round upright bass, head nodding, relaxed and confident, immediate start with drums, instrumental', 92, 'D minor'),
    'funk': ('modern funk, slap bass riff, tight live drums, clavinet, short brass stabs, playful and catchy, immediate start with full band, instrumental', 112, 'E minor'),
    'jersey': ('jersey club, bouncy triplet kick pattern, chopped bright synth hook, deep sub bass, fun and energetic, immediate start, instrumental', 140, 'B minor'),
    'chip': ('electro house with chiptune arpeggio lead, punchy sidechained kick, rising tension building to a big drop, video game party, instrumental', 128, 'G minor'),
    'dnb': ('liquid drum and bass, fast crisp breakbeat, rolling reese bass, airy pads, adrenaline but smooth, immediate start with full drums, instrumental', 172, 'F minor'),
    'epic': ('cinematic fantasy trap, low strings, hang drum melody, deep 808, sparse then huge drums, adventurous open world game, instrumental', 140, 'D minor'),
    'sneaky': ('quirky comedic suspense, pizzicato strings, bass clarinet, tiptoe percussion, then a funky big beat drop with loud drums and brass, instrumental', 120, 'C minor'),
    'darktrap': ('dark hard trap, ominous bell melody, distorted 808 slides, crisp rapid hi hats, tense then aggressive, immediate start with drums, instrumental', 145, 'C minor'),
    'baile': ('brazilian funk, baile funk tamborzao drum pattern, punchy kick, chopped horn stab hook, playful and loud, immediate start with drums, instrumental', 130, 'G minor'),
    'tekk': ('hardtekk, fast hard kick, bouncy offbeat bass, catchy silly synth lead, chaotic energy, immediate start, instrumental', 160, 'A minor'),
    'afro': ('afrobeats, log drum bass, shakers and congas, bright marimba hook, warm and catchy, summer vibe, immediate start with drums, instrumental', 108, 'F major'),
    'bossa': ('bossa nova elevator music, soft nylon guitar, brushed drums, gentle flute melody, calm and relaxing lounge, instrumental', 120, 'D major'),
    'bigbeat': ('big beat, surf rock guitar riff, chopped breakbeat drums, fat bass, retro action chase, immediate start with full band, instrumental', 128, 'E minor'),
    'drill': ('uk drill, sliding 808 bass, skippy hi hats, dark choir and piano melody, cold and confident, immediate start with drums, instrumental', 142, 'F sharp minor'),
    'house': ('minimal groovy tech house, rolling bassline, crisp hi hats, dry punchy kick, short vocal-free synth stab hook, cool and understated, immediate start, instrumental', 124, 'A minor'),
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('jobs', nargs='*')
    ap.add_argument('--takes', type=int, default=2)
    a = ap.parse_args()
    os.chdir(ACE)
    from acestep.handler import AceStepHandler
    from acestep.llm_inference import LLMHandler
    from acestep.inference import GenerationParams, GenerationConfig, generate_music
    dit = AceStepHandler()
    msg, ok = dit.initialize_service(project_root=str(ACE), config_path='acestep-v15-turbo', device='cuda', offload_to_cpu=True)
    if not ok:
        raise SystemExit(msg)
    llm = LLMHandler()
    msg, ok = llm.initialize(checkpoint_dir=str(ACE / 'checkpoints'), lm_model_path='acestep-5Hz-lm-1.7B', backend='pt', device='cuda', offload_to_cpu=True)
    if not ok:
        raise SystemExit(msg)
    for name in a.jobs or JOBS:
        cap, bpm, key = JOBS[name]
        out = OUT / name
        out.mkdir(parents=True, exist_ok=True)
        params = GenerationParams(caption=cap, lyrics='[Instrumental]', instrumental=True, vocal_language='unknown', bpm=bpm, keyscale=key, timesignature='4', duration=40, shift=3.0, thinking=True)
        for k in range(a.takes):
            t0 = time.time()
            r = generate_music(dit, llm, params, GenerationConfig(batch_size=1, audio_format='wav'), save_dir=str(out / '_raw'))
            if not r.success:
                print('ERROR', name, r.error, flush=True)
                break
            n = len(list(out.glob('take*.wav'))) + 1
            shutil.move(r.audios[0]['path'], out / f'take{n:02d}.wav')
            (out / f'take{n:02d}.json').write_text(json.dumps({'caption': cap, 'bpm': bpm, 'key': key, 'seed': str(r.audios[0].get('params', {}).get('seed'))}))
            print(f'SAVED {name}/take{n:02d} {time.time() - t0:.0f}s', flush=True)
    print('ALLDONE', flush=True)


if __name__ == '__main__':
    main()
