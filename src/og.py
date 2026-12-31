"""OG image + touch icon for The Player Piano: a gold decal on lacquer above a roll."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get("PLAYERPIANO_OUT", "/home/claude/playerpiano"); F = lambda n, s: ImageFont.truetype(f"{H}/ttf/{n}.ttf", int(s))
D = "grenze-gotisch-latin-700-normal"
im = Image.new("RGB", (2400, 1260), "#1a0d0b"); d = ImageDraw.Draw(im)
for y in range(760): k = 1 - y / 760; d.line((0, y, 2400, y), fill=(int(26 + 34 * k), int(13 + 9 * k), int(11 + 8 * k)))
d.text((1200, 330), "The Player Piano", font=F(D, 325), fill="#e7c163", anchor="mm"); d.rectangle((260, 560, 2140, 568), fill="#e7c163"); d.rectangle((260, 580, 2140, 584), fill="#e7c163")
d.rectangle((120, 660, 2280, 1090), fill="#e9dcbc")
R = [(3, 0, 2), (6, 1, 1), (9, 0, 1), (12, 2, 2), (15, 1, 3), (18, 0, 1), (18, 3, 1), (22, 1, 2), (25, 3, 1), (28, 0, 3), (31, 2, 1), (34, 0, 1), (37, 1, 2), (40, 0, 1), (42, 3, 1), (45, 1, 1), (3, 3, 1), (9, 3, 1), (31, 0, 1), (37, 4, 0), (22, 4, 0)]
for a, b, l in R:
    if l: d.rounded_rectangle((120 + a * 45, 690 + b * 72, 150 + a * 45, 690 + b * 72 + l * 66), 15, fill="#2a1410")
d.rectangle((60, 1010, 2340, 1062), fill="#b98a2f"); d.rectangle((60, 1010, 2340, 1020), fill="#e9c777")
for x in range(48): d.ellipse((124 + x * 45, 1026, 146 + x * 45, 1048), fill="#2a1410")
n = sys.argv[1] if len(sys.argv) > 1 else ""; d.text((120, 1150), "COLD.FYI DEEP DIVE NO. 49" + (f"  -  {n} SOURCES" if n else ""), font=F("ibm-plex-mono-latin-600-normal", 46), fill="#e7c163")
im.resize((1200, 630), Image.LANCZOS).save(f"{OUT}/og.png")
ic = Image.new("RGB", (720, 720), "#e9dcbc"); d = ImageDraw.Draw(ic)
for x, y, h in [(90, 60, 200), (230, 180, 120), (370, 40, 260), (510, 150, 170)]: d.rounded_rectangle((x, y, x + 90, y + h), 45, fill="#2a1410")
d.rectangle((0, 370, 720, 470), fill="#c79a3b"); d.rectangle((0, 470, 720, 720), fill="#1a0d0b")
for x in range(5): d.rectangle((8 + x * 144, 484, 136 + x * 144, 720), fill="#fbf6e8" if x != 2 else "#e7c163")
ic.resize((180, 180), Image.LANCZOS).save(f"{OUT}/apple-touch-icon.png"); print("og ok")
