"""Thumbnails for the overview and presenter view, from a qa.cjs run.  python make_thumbs.py <qa.json> <out.json>

Takes each slide's last-step screenshot, resizes it to 480x270 JPEG and writes { slideId: dataURL }.
"""
import base64, io, json, sys
from PIL import Image

rep = json.load(open(sys.argv[1], encoding="utf-8"))
last = {}
for pg in rep["pages"]:
    if isinstance(pg["step"], int):
        last[pg["id"]] = pg["shot"]
out = {}
for sid, shot in last.items():
    im = Image.open(shot).convert("RGB").resize((480, 270), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=72)
    out[sid] = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
json.dump(out, open(sys.argv[2], "w", encoding="utf-8"))
print("thumbs:", len(out), "slides,", sum(len(v) for v in out.values()) // 1024, "KB")
