"""Compare exact base/head shell evidence, fail newly introduced severe axe issues.
Screenshots are a visual-review aid, not automatic aesthetic approval."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageChops

base, head = map(Path, sys.argv[1:3])
b, h = [json.loads((p / "results.json").read_text()) for p in (base, head)]
widths = [390, 768, 1440]
def index(r):
    result = {}
    for v in r["accessibility"]:
        result[v["width"]] = {x["id"]: x["nodes"] for x in v["violations"] if x["impact"] in {"serious", "critical"}}
    if sorted(result) != widths or sorted(v["width"] for v in r["viewports"] if v["status"] == "PASS") != widths:
        raise ValueError("Incomplete viewport evidence")
    return result
bi, hi = index(b), index(h)
regressions, comparisons = [], []
for width in widths:
    for rule, count in hi[width].items():
        if count > bi[width].get(rule,0):
            regressions.append({"width":width,"rule":rule,"base":bi[width].get(rule,0),"head":count})
    with Image.open(base / f"operator-{width}.png") as a, Image.open(head / f"operator-{width}.png") as c:
        a,c = a.convert("RGB"),c.convert("RGB")
        if a.size != c.size:
            comparisons.append({"width":width,"status":"TO_REVIEW","base_size":a.size,"head_size":c.size})
            continue
        diff = ImageChops.difference(a,c)
        count = sum(1 for pixel in diff.getdata() if pixel != (0,0,0))
        diff.save(head / f"diff-{width}.png")
        comparisons.append({"width":width,"changed_pixels":count,"percent":round(count/(a.width*a.height)*100,5),"status":"TO_REVIEW" if count else "MATCH"})
out={"scope":"synthetic shell only","visual":comparisons,"new_serious_critical_axe":regressions,"existing_axe_debt":hi}
(head / "comparison.json").write_text(json.dumps(out,indent=2))
print(json.dumps(out,indent=2))
sys.exit(bool(regressions))
