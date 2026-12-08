"""concepts.html thumbnails of the current version from the QA shots (tools/shots3d.py, tools/moments.py) -> assets/img/concepts/now-*.webp
uv run --with pillow python tools/thumbs.py"""
import pathlib
from PIL import Image
S = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/v2'
O = pathlib.Path(__file__).resolve().parent.parent / 'assets/img/concepts'
V3 = S.parent / 'v3'
for src, name in (('1280x720_home-mid', 'home'), ('v3:1280x720_chant', 'listen'), ('v3:1280x720_song', 'right'), ('v3:1280x720_shelf', 'trace'), ('v3:1280x720_learn-quiz', 'result')):
    im = Image.open((V3 / f'{src[3:]}.png') if src.startswith('v3:') else (S / f'{src}.png')).convert('RGB'); im.thumbnail((960, 540)); im.save(O / f'now-{name}.webp', quality=82, method=6)
print(sorted(p.name for p in O.glob('now-*')))
