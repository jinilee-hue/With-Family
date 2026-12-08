"""index.html thumbnails from the QA shots (tools/shots.py): home (mid) + two steps per concept -> assets/img/concepts/"""
import pathlib
from PIL import Image
S = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/shots'
O = pathlib.Path(__file__).resolve().parent.parent / 'assets/img/concepts'
O.mkdir(parents=True, exist_ok=True)
for c in 'abc':
    for name in ('home-mid', 'step-listen', 'step-say', 'step-trace', 'result'):
        im = Image.open(S / f'{c}_1280x720_{name}.png').convert('RGB')
        im.thumbnail((960, 540)); im.save(O / f'{c}-{name}.webp', quality=82, method=6)
print(sorted(p.name for p in O.iterdir()))
