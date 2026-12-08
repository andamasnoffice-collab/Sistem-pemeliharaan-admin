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

checks = {
    "module_script": bool(parser.modules),
    "test_config_import": "firebase-test-config.js" in html,
    "test_namespace": "uns-fleet-management-test" in html,
    "no_production_database_url": 'databaseURL: "https://uns-fleet-service-default-rtdb' not in html,
    "emulator_enabled": "useFirebaseEmulators = true" in config,
    "demo_project": 'projectId: "demo-uns-fleet-test"' in config,
    "database_emulator": "connectDatabaseEmulator" in html,
    "auth_emulator": "connectAuthEmulator" in html,
}
for name, passed in checks.items():
    print(f"{name}: {'PASS' if passed else 'FAIL'}")
assert all(checks.values()), "Firebase emulator isolation check failed."

with tempfile.NamedTemporaryFile("w", suffix=".mjs", encoding="utf-8", delete=False) as temp:
    temp.write(parser.modules[-1])
    module_path = temp.name

result = subprocess.run(
    ["node", "--check", module_path],
    check=False,
    capture_output=True,
    text=True,
    timeout=45
)
if result.returncode:
    raise RuntimeError("JavaScript syntax check failed:\n" + result.stderr + result.stdout)
print("JavaScript syntax: PASS")
