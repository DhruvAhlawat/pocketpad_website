"""One-off: line breaks in the two hook variants; captions never rise above the 14% safe line."""
from pathlib import Path
D = Path(__file__).resolve().parent
p = D / 'reels.py'
s = p.read_text(encoding='utf8')
s = s.replace("wheel?\nUse", "wheel?\\nUse").replace("Racing games\nwithout", "Racing games\\nwithout")
p.write_text(s, encoding='utf8', newline='\n')
p = D / 'kit.py'
s = p.read_text(encoding='utf8')
a = "        spr = pill(txt, px, fg, bg)\n"
assert a in s
s = s.replace(a, a + "        y = max(y, 272 + spr[0].shape[0] / 2)  # inside Instagram's top safe zone\n")
p.write_text(s, encoding='utf8', newline='\n')
