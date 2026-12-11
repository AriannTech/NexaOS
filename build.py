#!/usr/bin/env python3
"""Gera nexa-os.html (arquivo único) a partir de index.html + styles.css + app.js."""
from pathlib import Path

base = Path(__file__).parent
html = (base / "index.html").read_text(encoding="utf-8")
css = (base / "styles.css").read_text(encoding="utf-8")
js = (base / "app.js").read_text(encoding="utf-8")

html = html.replace(
    '<link rel="stylesheet" href="styles.css">',
    "<style>\n" + css + "\n</style>",
)
html = html.replace(
    '<script src="app.js"></script>',
    "<script>\n" + js + "\n</script>",
)
out = base / "nexa-os.html"
out.write_text(html, encoding="utf-8")
print(f"Gerado: {out} ({out.stat().st_size} bytes)")
