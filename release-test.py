"""Offline packaging regressions. All archives and private-file stand-ins live in a temporary tree."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile

import release


class ReleaseTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.archive = self.root / release.ARCHIVE
        self.index = self.root / "index.html"
        self.assets = list(release.SCRIPTS)
        private = ("References/catalog.csv", "References/Manuals/source.pdf",
                   "References/NativeCaptures/song.syx", "personal-library.js",
                   "Resources/unreviewed.js", ".env", "index_dev.html", "test.js")
        for name in (*private, *release.FILES, *self.assets):
            path = self.root / name
            path.parent.mkdir(exist_ok=True, parents=True)
            path.write_text(name)
        self.page = "".join(f'<script src="{name}?v=1.2.0"></script>' for name in self.assets)
        self.index.write_text(self.page)

    def test_public_manifest(self):
        hashes = release.build(self.root)
        self.assertEqual(hashes, release.build(self.root, check_only=True))
        self.assertEqual(set(hashes), set(release.FILES) | set(self.assets))
        self.assertEqual(self.archive.name, "TechnoTrainWreck.zip")
        with ZipFile(self.archive) as bundle:
            self.assertEqual(bundle.namelist(), list(hashes))
            self.assertEqual(bundle.getinfo("Launch.command").external_attr >> 16 & 0o777, 0o755)
            self.assertIsNone(bundle.testzip())
        original = self.archive.read_bytes()
        release.build(self.root)
        self.assertEqual(self.archive.read_bytes(), original)

    def test_unreviewed_asset_and_broken_order(self):
        release.build(self.root)
        original = self.archive.read_bytes()
        for src in ("References/private.js", "../secret.js", "https://example.org/app.js",
                    "personal-library.js", "Resources/unreviewed.js", "native.js"):
            with self.subTest(src=src):
                self.index.write_text(self.page.replace("engine.js", src, 1))
                with self.assertRaises(ValueError):
                    release.build(self.root)
        self.assertEqual(self.archive.read_bytes(), original)

    def test_missing_or_linked_file(self):
        app = self.root / "app.js"
        app.rename(self.root / "unreviewed.js")
        with self.assertRaises(ValueError):
            release.build(self.root)
        app.symlink_to(self.root / "personal-library.js")
        with self.assertRaises(ValueError):
            release.build(self.root)
        self.assertFalse(self.archive.exists())

    def test_version_mismatch_and_remote_dependencies(self):
        for html in (self.page.replace("1.2.0", "1.0.8", 1),
                     self.page + '<link rel="stylesheet" href="//example.org">',
                     self.page + "<style>body{background:url(private.png)}</style>"):
            self.index.write_text(html)
            with self.assertRaises(ValueError):
                release.build(self.root)

    def test_changed_archive_or_checkout(self):
        release.build(self.root)
        path = self.root / "server.py"
        path.write_text("server.JS")
        with self.assertRaises(ValueError):
            release.build(self.root, check_only=True)
        path.write_text(path.name)
        with ZipFile(self.archive, "a") as bundle:
            bundle.writestr("References/surprise.syx", b"private")
        with self.assertRaises(ValueError):
            release.build(self.root, check_only=True)


if __name__ == "__main__":
    unittest.main()
