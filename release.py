"""Build and inspect the public offline edition with Python 3, without scanning the tree."""
import argparse
import hashlib
from html.parser import HTMLParser
from pathlib import Path
import re
import stat
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ARCHIVE = "TechnoTrainWreck.zip"
FILES = ("index.html", "Launch.command", "server.py", ".nojekyll", "README.md", "CHANGELOG.md")
# Every addition requires explicit review. Script order matters for browser globals.
SCRIPTS = (
    "engine.js", "native.js", "library.js", "initializer.js", "techno-design.js", "genre-study.js",
    "Resources/sources.js", "Resources/techniques.js", "Resources/styles.js",
    "Resources/rhythms.js", "style-rules.js", "voicing.js", "mix-design.js", "patch-lab.js", "composition.js",
    "synth.js", "Resources/synthesis.js", "Resources/fm-alternatives.js", "scratch.js", "source-engine.js",
    "song-state.js", "Resources/controls.js", "recipe-ui.js", "app.js", "diagnostics.js",
    "score-figures.js", "course.js", "song-report.js",
    "project-reset.js", "source-switch.js", "source-controls.js", "native-ui.js", "sidechain-ui.js",
)


class Dependencies(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []
        self.version = None

    def handle_starttag(self, tag, attrs):
        if tag == "script":
            if len(attrs) != 1 or attrs[0][0] != "src":
                raise ValueError("Expected an ordered, local script")
            src = attrs[0][1] or ""
            match = re.fullmatch(r"([^?]+)\?v=(\d+\.\d+\.\d+)", src)
            if not match or self.version not in (None, match[2]):
                raise ValueError("Missing or inconsistent script version")
            self.scripts.append(match[1])
            self.version = match[2]
        elif tag in ("base", "link", "object", "iframe") or any(
            key in ("src", "srcset", "poster") for key, _ in attrs
        ):
            raise ValueError("Unexpected asset in production page")


def script_graph(index):
    page = Dependencies()
    html = index.decode("utf-8")
    page.feed(html)
    page.close()
    if re.search(r"@import\b|url\s*\(", html, re.I):
        raise ValueError("Unexpected CSS dependency")
    expected = list(SCRIPTS)
    if expected != page.scripts:
        raise ValueError("Offline dependencies differ from the reviewed script list")
    return tuple(expected)


def manifest(root):
    def read(name):
        path = root / name
        if path.is_symlink() or path.parent.is_symlink() or not path.is_file():
            raise ValueError("Missing or linked release file " + name)
        return path.read_bytes()

    files = {name: read(name) for name in FILES}
    for name in script_graph(files["index.html"]):
        files[name] = read(name)
    return files


def mode(name):
    return stat.S_IFREG | (0o755 if name == "Launch.command" else 0o644)


def inspect(archive, files):
    with ZipFile(archive) as bundle:
        if bundle.namelist() != list(files):
            raise ValueError("Missing, duplicate, reordered or unapproved file")
        for info in bundle.infolist():
            name = info.filename
            if info.external_attr >> 16 != mode(name) or info.file_size != len(files[name]):
                raise ValueError("Wrong mode or size for " + name)
            # Reading the complete entry checks its CRC too.
            if bundle.read(info) != files[name]:
                raise ValueError("Archive differs from source for " + name)
        script_graph(bundle.read("index.html"))


def build(root, check_only=False):
    root = Path(root).resolve()
    archive = root / ARCHIVE
    if archive.is_symlink():
        raise ValueError("Refusing a linked archive")
    files = manifest(root)
    if check_only:
        inspect(archive, files)
    else:
        # Fixed metadata makes identical inputs reproducible on one toolchain.
        # Keep any previous package intact until the new one has passed inspection.
        with TemporaryDirectory(dir=root) as work:
            tmp = Path(work) / ARCHIVE
            with ZipFile(tmp, "x") as bundle:
                for name, data in files.items():
                    info = ZipInfo(name)
                    info.create_system = 3
                    info.external_attr = mode(name) << 16
                    bundle.writestr(info, data, compress_type=ZIP_DEFLATED)
            inspect(tmp, files)
            tmp.replace(archive)
    return {name: hashlib.sha256(data).hexdigest() for name, data in files.items()}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Inspect existing ZIP without rebuilding it")
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    hashes = build(root, args.check)
    for name, digest in hashes.items():
        print(digest, name)
    print(f"Verified {len(hashes)} files in {root / ARCHIVE}")
