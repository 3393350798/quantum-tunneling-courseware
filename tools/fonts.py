"""Embed the deck fonts as data-URL @font-face CSS.  python fonts.py <src_root> <out_css>

- Noto Serif SC VF 思源宋体 (display, OFL 1.1): pinned to Black (900), subset to the characters the sources use;
  text typed in after delivery falls back to the body font.
  Source: DECK_NOTO_SERIF or C:/Windows/Fonts/NotoSerifSC-VF.ttf.
- Noto Sans SC VF 思源黑体 (body, OFL 1.1): subset as above.
  Source: DECK_NOTO or C:/Windows/Fonts/NotoSansSC-VF.ttf.
- JetBrains Mono (code, OFL 1.1): latin 400/600 from @fontsource in the build env.
"""
import base64, io, os, sys, tempfile
from fontTools.ttLib import TTFont
from fontTools.subset import Options, Subsetter

NM = os.environ.get("DECK_NM") or os.path.join(tempfile.gettempdir(), "b", "node_modules")
NOTO = os.environ.get("DECK_NOTO") or r"C:\Windows\Fonts\NotoSansSC-VF.ttf"
NOTO_SERIF = os.environ.get("DECK_NOTO_SERIF") or r"C:\Windows\Fonts\NotoSerifSC-VF.ttf"
SRC, OUT = sys.argv[1], sys.argv[2]


def gb2312():
    s = set()
    for b1 in range(0xA1, 0xF8):
        for b2 in range(0xA1, 0xFF):
            try:
                s.add(ord(bytes([b1, b2]).decode("gb2312")))
            except UnicodeDecodeError:
                pass
    return s


def used_chars():
    s = set(range(0x20, 0x7F)) | {ord(c) for c in "，。、；：？！“”‘’（）《》【】…—·×±→←↑↓✓✗⇄○●　℃°"}
    for root, dirs, files in os.walk(SRC):
        dirs[:] = [d for d in dirs if d not in ("node_modules", ".git", "qa")]
        for f in files:
            if f.endswith((".js", ".css", ".html", ".json")) and f not in ("fonts.cache.css", "index.html", "package-lock.json"):
                s |= {ord(c) for c in open(os.path.join(root, f), encoding="utf-8").read()}
    return {c for c in s if c >= 0x20}


def subset_b64(path, wanted, wght=None):
    font = TTFont(path)
    opt = Options()
    opt.flavor = "woff2"
    opt.layout_features = ["*"]
    opt.notdef_outline = True
    opt.hinting = False
    sub = Subsetter(opt)
    sub.populate(unicodes=wanted & set(font.getBestCmap()))
    sub.subset(font)
    if wght is not None and "fvar" in font:  # pin a variable font to one static weight: far smaller
        from fontTools.varLib.instancer import instantiateVariableFont
        font = instantiateVariableFont(font, {"wght": wght})
    font.flavor = "woff2"
    buf = io.BytesIO()
    font.save(buf)
    return base64.b64encode(buf.getvalue()).decode()


def whole_b64(path):
    return base64.b64encode(open(path, "rb").read()).decode()


def face(family, data, weight):
    return (f"@font-face{{font-family:'{family}';font-style:normal;font-weight:{weight};font-display:block;"
            f"src:url(data:font/woff2;base64,{data}) format('woff2');}}\n")


def main():
    used = used_chars()
    want = used | gb2312()
    # Titles: Black only, and only the characters the sources use. Body: GB2312 too, so text edited later still renders.
    css = [face("NotoSerif", subset_b64(NOTO_SERIF, used, wght=900), "900")]
    css.append(face("NotoSC", subset_b64(NOTO, want), "100 900"))
    for wgt in (400, 600):
        css.append(face("JBM", whole_b64(f"{NM}/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-{wgt}-normal.woff2"), wgt))
    open(OUT, "w", encoding="utf-8").write("".join(css))
    print(f"fonts: {len(want)} chars wanted, {sum(len(c) for c in css) // 1024} KB css")


main()
