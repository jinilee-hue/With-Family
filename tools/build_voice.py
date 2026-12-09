"""Voice clips for Phonics Path -> assets/voice/*.mp3 + js/voice.js (ES module: export const VOICE)
- WORDS, the letter sound /m/ and the chant sentence: the lesson pack's audio (phonics-kit lessonpack; a sentence the
  pack lacks is the kit's TTS fill — rule 3A).
- TUTOR LINES (EN + KO): the one tutor voice of the phonics games (phonics-kit tts_voice.tutor; Korean = SunHi HD),
  every take read back with whisper and retaken until heard right (phonics-kit tutor_takes.best).
  Korean tone (user 2026-12-02): "~해 볼까?" / "~해 봐!" / "~해도 돼!" — no "~하자!" and no bare commands.
Every clip is trimmed and levelled; {key: [file, start s, gain, dur s]} is applied at playback.
uv run --with numpy python tools/build_voice.py
"""
import json, pathlib, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.path.insert(0, str(pathlib.Path.home() / 'Documents/Jini/2026/Phonics/phonics-kit/tools'))
import lessonpack  # noqa: E402
import papi  # noqa: E402
import tts_voice  # noqa: E402
import tutor_takes  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'voice'
TB = 'FP.K.U1L1'
TB3 = 'FP.K.U1L3'   # Lesson 3 words, /s/, its sentences; /a/ comes from the Lesson 2 pack (blending a + m)
WORDS3 = 'sun sock seal sink soap saw see sip soup spoon seven mitten ant apple fish ball bone bowl can am sam'.split()
SENTENCES3 = {'sip': 'Sip soup with a spoon.', 'iamsam': 'I am Sam.', 'iseesam': 'I see Sam.', 'icanseesam': 'I can see Sam.',
              'iseeaman': 'I see a man.', 'icansee': 'I can see.', 'icanseeaball': 'I can see a ball.', 'icanseeabone': 'I can see a bone.',
              'icanseeabowl': 'I can see a bowl.'}
# the POLY in context pages (their sentences are only in the pictures) and the HFW / sentence words without pack audio: kit TTS fill
EXTRA3 = {'amisam': 'Am I Sam?', 'samcanrun': 'Sam can run.', 'cansamrun': 'Can Sam run?', 'samcansit': 'Sam can sit.', 'samcanhop': 'Sam can hop.'}
EXTRA_WORDS3 = {'i': 'I', 'a': 'a', 'run': 'run', 'sit': 'sit', 'hop': 'hop'}
# Lesson 2 (short a), opened 2026-12-09 — same lists as tools/build_voice_l2.py (which added them without a full rebuild)
WORDS2 = ('ant cat bag log pin fan apple bite that cap goat van pot hat ax milk moon bat cab jam pan bed nose wave mop '
          'sit hop run swing slide happy like dance can am i to').split()
SENTENCES2 = {'bite': 'Bite that apple.', 'icanrun': 'I can run.', 'canirun': 'Can I run?', 'iliketodance': 'I like to dance.',
              'icansit': 'I can sit.', 'icanhop': 'I can hop.', 'icanswing': 'I can swing.', 'icanslide': 'I can slide.', 'iamhappy': 'I am happy.'}
SR = 24000
FR = int(SR * .01)
LEAD, TAIL = .10, .25
WORDS = ('mat meat mushroom lid egg mirror milk mug mop man doll heart moon mitt map mouse gate monkey fox '
         'mail mask match mice mouth gift kite ten').split()
SENTENCES = {'pour': 'Pour the milk in the mug.'}

LINES = {
    'hello': "Hi! Let's play with sounds today!",
    'tapstart': 'Tap here to start!',
    'locked': "Let's finish the one before first!",
    'meet': 'This is M! Tap it and listen!',
    'listen': 'Listen and tap the picture!',
    'letter': 'Which letter makes this sound?',
    'sort': 'Does it start with this sound?',
    'findall': 'Find all the pictures that start with this sound!',
    'chant': 'Listen to the chant!',
    'chanttap': 'Now tap the pictures!',
    'trace': 'Trace the letter with your finger!',
    'sayit': 'Your turn! Say it!',
    'again': 'One more time!',
    'jump': 'Too tricky? Tap the jump button!',
    'goodtry': "That's okay! You'll get it next time!",
    'good1': 'Great!',
    'good2': "That's it!",
    'oops': 'Hmm, listen again!',
    'notthis': 'Hmm, that one starts with a different sound. Listen!',
    'review': "Let's try the tricky ones again!",
    'done': 'Great job! Shall we do the next one?',
    'done2': "You did it! Let's try the next one together!",
    'done3': 'Well done! Shall we go on to the next one?',
    'chest': "Let's open the treasure chest!",
    'micask': 'Turn on the microphone so I can hear you!',
    'meet_s': 'This is S! Tap it and listen!',
    'blend': 'Tap each sound, then put them together!',
    'read': 'Which word is it?',
    'sounds': 'Tap each letter and listen to its sound!',
    'words': 'Tap each picture and listen!',
    'readpage': "Let's read together! Tap a word to hear it.",
    'lines': 'Tap each sentence and read along!',
    'spell': 'Tap the letters in order!',
    'first': 'Which letter does it start with?',
    'baskets': 'Which sound does it start with? Tap the basket!',
    'match': 'Listen and tap the matching picture!',
    'next': 'Good job! Tap Next!',
    'meet_a': 'This is A! Tap it and listen!',
    'hear': 'Listen. Do you hear this sound?',
    'findall_in': 'Find all the pictures with this sound!',
    'notthis_in': "Hmm, that one doesn't have this sound. Listen!",
}
LINES_KO = {
    'hello': '안녕! 오늘도 소리 놀이 해 볼까?',
    'tapstart': '여기를 눌러서 시작해 볼까?',
    'locked': '앞에 있는 것부터 끝내 볼까?',
    'meet': '이건 엠이야! 눌러서 소리를 들어 볼까?',
    'listen': '잘 듣고 그림을 눌러 볼까?',
    'letter': '이 소리를 내는 글자는 뭘까?',
    'sort': '이 소리로 시작하는 낱말일까?',
    'findall': '이 소리로 시작하는 그림을 모두 찾아 볼까?',
    'chant': '챈트를 들어 볼까?',
    'chanttap': '이제 그림을 눌러 볼까?',
    'trace': '손가락으로 글자를 따라 써 볼까?',
    'sayit': '이제 네가 말해 볼까?',
    'again': '한 번 더 말해 볼까?',
    'jump': '어려우면 점프 버튼을 눌러서 넘어가도 돼!',
    'goodtry': '괜찮아, 다음엔 잘할 수 있어!',
    'good1': '좋아!',
    'good2': '바로 그거야!',
    'oops': '음, 다시 들어 볼까?',
    'notthis': '음, 그건 다른 소리로 시작해. 잘 들어 볼까?',
    'review': '아까 어려웠던 걸 다시 해 볼까?',
    'done': '잘했어! 우리 다음 학습 해 볼까?',
    'done2': '끝까지 잘 해냈어! 다음 것도 같이 해 볼까?',
    'done3': '오늘도 잘했어! 이제 다음으로 가 볼까?',
    'chest': '보물 상자를 열어 볼까?',
    'micask': '네 목소리를 들을 수 있게 마이크를 켜 줘!',
    'meet_s': '이건 에스야! 눌러서 소리를 들어 볼까?',
    'blend': '소리를 하나씩 누르고, 합쳐서 말해 볼까?',
    'read': '어떤 낱말일까?',
    'sounds': '글자를 하나씩 눌러서 소리를 들어 볼까?',
    'words': '그림을 하나씩 눌러서 들어 볼까?',
    'readpage': '같이 읽어 볼까? 낱말을 누르면 소리가 나와.',
    'lines': '문장을 하나씩 누르고 따라 읽어 볼까?',
    'spell': '글자를 순서대로 눌러 볼까?',
    'first': '어떤 글자로 시작할까?',
    'baskets': '어떤 소리로 시작할까? 바구니를 눌러 볼까?',
    'match': '잘 듣고 맞는 그림을 눌러 볼까?',
    'next': '잘했어! 다음 버튼을 눌러 볼까?',
    'meet_a': '이건 에이야! 눌러서 소리를 들어 볼까?',
    'hear': '이 소리가 들리는지 잘 들어 볼까?',
    'findall_in': '이 소리가 나는 그림을 모두 찾아 볼까?',
    'notthis_in': '음, 그건 이 소리가 안 나. 잘 들어 볼까?',
}
assert set(LINES) == set(LINES_KO), set(LINES) ^ set(LINES_KO)

_tts = papi.tts


def _patient_tts(text, voice=None, base=None, **kw):
    for attempt in range(12):
        try:
            return _tts(text, voice, base, **kw)
        except Exception as e:
            msg = str(e)
            if any(f'tts {c}' in msg for c in ('400', '401', '403', '404', '422')) or attempt == 11:
                raise
            time.sleep(min(5 + 5 * attempt, 30))


papi.tts = _patient_tts


def decode(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def speech(x, floor_db):
    n = len(x) // FR
    rms = np.sqrt((x[:n * FR].reshape(n, FR) ** 2).mean(1) + 1e-12)
    return rms, np.nonzero(rms > rms.max() * 10 ** (floor_db / 20))[0]


def trim(raw, dst, target_db=-18, floor_db=-40):
    _, act = speech(decode(raw), floor_db)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-t', f'{(act[-1] + 1) * FR / SR + TAIL:.3f}',
                    '-ac', '1', '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', str(dst)], check=True)
    y = decode(dst)
    rms, act = speech(y, floor_db)
    voiced = rms[act[0]:act[-1] + 1]
    loud = np.sqrt((voiced[voiced > voiced.max() * .1] ** 2).mean())
    g = min(10 ** (target_db / 20) / loud, 10 ** (-1 / 20) / np.abs(y).max())
    start = max(0., act[0] * FR / SR - LEAD)
    return [round(start, 3), round(float(g), 3), round(len(y) / SR - start, 3)]


OUT.mkdir(parents=True, exist_ok=True)
for f in OUT.glob('*.mp3'):
    f.unlink()
pk = lessonpack.fill(lessonpack.load(lessonpack.pack_dir(TB)), log=lambda *a: None)
clips = {}
for w in WORDS:
    src = pk['words'][w]['audio']
    dst = OUT / f'w_{w}.mp3'
    clips[f'w:{w}'] = [dst.name, *trim(src, dst)]
snd = pk['sound']
dst = OUT / f"s_{snd['text']}.mp3"
clips['s:' + snd['text']] = [dst.name, *trim(snd['audio'], dst)]
for key, text in SENTENCES.items():
    s = next(x for x in pk['sentences'] if x['text'] == text)
    dst = OUT / f'x_{key}.mp3'
    clips[f'x:{key}'] = [dst.name, *trim(s['audio'], dst, floor_db=-45)]
pk3 = lessonpack.fill(lessonpack.load(lessonpack.pack_dir(TB3)), log=lambda *a: None)
for w in WORDS3:
    src = pk3['words'][w]['audio']
    dst = OUT / f'w_{w}.mp3'
    clips[f'w:{w}'] = [dst.name, *trim(src, dst)]
s3 = pk3['sound']; dst = OUT / 's_s.mp3'; clips['s:s'] = [dst.name, *trim(s3['audio'], dst)]
pk2 = lessonpack.fill(lessonpack.load(lessonpack.pack_dir('FP.K.U1L2')), log=lambda *a: None)
dst = OUT / 's_a.mp3'; clips['s:a'] = [dst.name, *trim(pk2['sound']['audio'], dst)]
for key, text in SENTENCES3.items():
    s = next(x for x in pk3['sentences'] if x['text'] == text)
    dst = OUT / f'x_{key}.mp3'
    clips[f'x:{key}'] = [dst.name, *trim(s['audio'], dst, floor_db=-45)]
for key, text in EXTRA3.items():
    dst = OUT / f'x_{key}.mp3'
    clips[f'x:{key}'] = [dst.name, *trim(lessonpack._tts(pk3, text), dst, floor_db=-45)]
for key, text in EXTRA_WORDS3.items():
    dst = OUT / f'w_{key}.mp3'
    clips[f'w:{key}'] = [dst.name, *trim(lessonpack._tts(pk3, text), dst)]
for w in WORDS2:
    if f'w:{w}' in clips:
        continue
    e = pk2['words'].get(w); audio = e and e.get('audio')
    dst = OUT / f'w_{w}.mp3'
    clips[f'w:{w}'] = [dst.name, *trim(audio or lessonpack._tts(pk2, 'I' if w == 'i' else w), dst)]
for key, text in SENTENCES2.items():
    dst = OUT / f'x_{key}.mp3'
    clips[f'x:{key}'] = [dst.name, *trim(lessonpack._tts(pk2, text), dst, floor_db=-45)]
print('pack clips', len(clips))

jobs = [(f't:{k}', t, 'en') for k, t in LINES.items()] + [(f'k:{k}', t, 'ko') for k, t in LINES_KO.items()]
with ThreadPoolExecutor(2) as ex:
    list(ex.map(lambda j: tts_voice.tutor(tutor_takes.variants(*j)[0], j[2]), jobs))
got, never = tutor_takes.best(jobs)
if never:
    print('never heard right (kept take 1 — check by ear):', never)
for pre, table in (('t', LINES), ('k', LINES_KO)):
    for k in table:
        dst = OUT / f'{pre}_{k}.mp3'
        clips[f'{pre}:{k}'] = [dst.name, *trim(got[f'{pre}:{k}'], dst, target_db=-17, floor_db=-50)]

jd = lambda x: json.dumps(x, ensure_ascii=False)
table = lambda d: ',\n'.join(f'    {jd(k)}: {jd(v)}' for k, v in d.items())
(ROOT / 'js/voice.js').write_text(
    '/* generated by tools/build_voice.py — do not edit */\n'
    '// clips: key -> [file in assets/voice/, start s, gain, dur s]; w:<word> pack word, s:m letter sound,\n'
    '// x:<key> chant sentence, t:<key> / k:<key> tutor line EN / KO\n'
    'export const VOICE = {\n'
    f'  clips: {{\n{table(clips)}\n  }},\n  lines: {{\n{table(LINES)}\n  }},\n  lines_ko: {{\n{table(LINES_KO)}\n  }},\n}};\n',
    encoding='utf-8')
print('voice.js', len(clips), 'clips')
