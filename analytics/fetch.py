"""Downloads the visit totals from the Google Sheet's web app into data/*.csv."""
import json, pathlib, re, urllib.request

root = pathlib.Path(__file__).resolve().parent.parent
link = re.search(r'^\s*analytics:\s*"([^"]*)"', (root / "tools.js").read_text(encoding="utf-8"), re.M).group(1)
if not link:
    raise SystemExit(print("Visit counting is not set up yet, see analytics/SETUP.md"))
files = json.load(urllib.request.urlopen(link, timeout=120))
for name in ("total.csv", "daily.csv", "tools.csv", "breakdown.csv"):
    (root / "data" / name).write_text(files[name], encoding="utf-8")
    print(name, files[name].count("\n") - 1, "rows")
