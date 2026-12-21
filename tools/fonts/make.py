"""Cuts the game's three typefaces out of open fonts (SIL OFL 1.1):

  Unlit Code   Recursive, mono and casual, weights 400 to 900
  Unlit Voice  Mirza 500 and 700, what people say
  Unlit Sign   Rakkas, painted signs and titles

Canvas text can't set font axes, so the mono and casual axes are fixed here.
Usage: python3 tools/fonts/make.py <folder with the npm font packages>
"""
import sys
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

src = Path(sys.argv[1])
out = Path(__file__).resolve().parents[2] / "src/ui/fonts"


def rename(font, family):
    for rec in list(font["name"].names):
        if rec.nameID in (1, 3, 4, 6, 16, 25):
            text = family.replace(" ", "") if rec.nameID in (6, 25) else family
            font["name"].setName(text, rec.nameID, rec.platformID, rec.platEncID, rec.langID)


f = TTFont(src / "@fontsource-variable/recursive/files/recursive-latin-full-normal.woff2")
f = instancer.instantiateVariableFont(f, {"MONO": 1, "CASL": 1, "slnt": 0, "CRSV": 0.5, "wght": (400, 900)})
rename(f, "Unlit Code")
f.flavor = "woff2"
f.save(out / "code.woff2")

for name, path in {
    "voice-500": "@fontsource/mirza/files/mirza-latin-500-normal.woff2",
    "voice-700": "@fontsource/mirza/files/mirza-latin-700-normal.woff2",
    "sign": "@fontsource/rakkas/files/rakkas-latin-400-normal.woff2",
}.items():
    f = TTFont(src / path)
    rename(f, "Unlit Sign" if name == "sign" else "Unlit Voice")
    f.flavor = "woff2"
    f.save(out / f"{name}.woff2")

for p in sorted(out.glob("*.woff2")):
    cmap = TTFont(p).getBestCmap()
    missing = [chr(c) for c in range(32, 127) if c not in cmap]
    print(p.name, p.stat().st_size, "missing:", "".join(missing) or "none")
