from html.parser import HTMLParser
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "index.html"
CONFIG = ROOT / "firebase-test-config.js"

class ModuleExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_module = False
        self.parts = []
        self.modules = []

    def handle_starttag(self, tag, attrs):
        if tag == "script" and dict(attrs).get("type") == "module":
            self.in_module = True
            self.parts = []

    def handle_data(self, data):
        if self.in_module:
            self.parts.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.in_module:
            self.modules.append("".join(self.parts))
            self.in_module = False

html = HTML.read_text(encoding="utf-8")
config = CONFIG.read_text(encoding="utf-8")
parser = ModuleExtractor()
parser.feed(html)

assert parser.modules, "Tidak ditemukan script module pada index.html"
assert "firebase-test-config.js" in html, "index.html belum menggunakan konfigurasi Firebase pengujian"
assert "uns-fleet-management-test" in html, "Namespace database pengujian tidak ditemukan"
assert 'databaseURL: "https://uns-fleet-service-default-rtdb' not in html, "Konfigurasi URL Firebase produksi terdeteksi di index.html"
assert "REPLACE_WITH_TEST_PROJECT_ID" in config, "Template konfigurasi harus tetap aman dan belum terisi kredensial"
assert 'projectId: "uns-fleet-service"' not in config, "Konfigurasi pengujian tidak boleh menunjuk ke project produksi"

with tempfile.NamedTemporaryFile("w", suffix=".mjs", encoding="utf-8", delete=False) as temp:
    temp.write(parser.modules[-1])
    module_path = temp.name

subprocess.run(["node", "--check", module_path], check=True)
print("Static validation passed: HTML module syntax and Firebase test isolation.")
