"""Run after changing tools.js or a file in assets/, so visitors get the new files at once: python3 stamp.py"""
import hashlib, pathlib, re

root = pathlib.Path(__file__).resolve().parent
for page in root.glob("*.html"):
    text = page.read_text(encoding="utf-8")
    def mark(m):
        return f'{m[1]}{m[2]}?h={hashlib.sha256((root / m[2]).read_bytes()).hexdigest()[:8]}"'
    page.write_text(re.sub(r'((?:src|href)=")(tools\.js|assets/[\w.-]+\.(?:js|css))(?:\?h=\w+)?"', mark, text), encoding="utf-8")
