#!/usr/bin/env python3
"""Gera nexa-os.html (arquivo único) a partir de index.html + styles.css + app.js."""
import re
from pathlib import Path

base = Path(__file__).parent
html = (base / "index.html").read_text(encoding="utf-8")
css = (base / "styles.css").read_text(encoding="utf-8")
js = (base / "app.js").read_text(encoding="utf-8")

html = re.sub(r'<link rel="stylesheet" href="styles\.css(?:\?v=[^"]*)?">',
              lambda m: "<style>\n" + css + "\n</style>", html)
html = re.sub(r'<script src="app\.js(?:\?v=[^"]*)?"></script>',
              lambda m: "<script>\n" + js + "\n</script>", html)
out = base / "nexa-os.html"
out.write_text(html, encoding="utf-8")
print(f"Gerado: {out} ({out.stat().st_size} bytes)")
