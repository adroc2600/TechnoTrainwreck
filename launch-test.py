"""Smoke-test real file URLs and a simulated GitHub Pages subdirectory.
No hardware needed: MIDI requests reject intentionally; assets are read normally
from file URLs or served by Playwright at a synthetic HTTPS origin.
"""
from pathlib import Path
import os, shutil, sys, mimetypes, re, json
from urllib.parse import urlparse, unquote
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
SITE = 'https://trainwreck-test.invalid/TechnoTrainwreck/'

def serve(route):
    url = route.request.url
    if not url.startswith(SITE):
        route.abort()
        return
    name = unquote(urlparse(url).path.split('/TechnoTrainwreck/', 1)[1]) or 'index.html'
    asset = ROOT / name
    if asset.parent not in (ROOT, ROOT / "Resources") or not asset.is_file():
        route.fulfill(status=404, body='Not found')
        return
    route.fulfill(status=200, body=asset.read_bytes(), content_type=mimetypes.guess_type(name)[0] or 'application/octet-stream')

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('TRAINWRECK_CHROMIUM') or shutil.which('chromium') or None, args=['--no-sandbox'])
    inline = "--inline" in sys.argv
    # --inline exercises script order and UI when browser navigation is unavailable;
    # it is not a file-origin or HTTPS integration test.
    for hosted in ((False,) if inline else (True,) if "--hosted-only" in sys.argv else (False, True)):
        for entry in ('index.html', 'index_dev.html'):
            ctx = b.new_context(accept_downloads=True)
            if not inline: ctx.add_init_script('''Object.defineProperty(navigator,'requestMIDIAccess',{value:async()=>{throw Error('Simulated MIDI permission denied')}});''')
            if hosted:
                ctx.route('**/*', serve)
            page = ctx.new_page(); errors=[]; bad=[]; requests=[]
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('request', lambda r: requests.append(r.url))
            page.on('requestfailed', lambda r: bad.append(r.url))
            page.on('response', lambda r: bad.append(r.url) if r.status>=400 else None)
            if inline:
                html = (ROOT/entry).read_text()
                html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>'+ (ROOT/m[1].split('?')[0]).read_text().replace('</script>', '<\\/script>')+'</script>', html)
                page.set_content('<script>Object.defineProperty(navigator,"requestMIDIAccess",{value:async()=>{throw Error("Simulated MIDI permission denied")}});</script>'+html, wait_until='load')
            else:
                page.goto(SITE+entry if hosted else (ROOT/entry).as_uri(), wait_until='load')
            page.wait_for_function("document.querySelector('#autoScanState').textContent.includes('Simulated MIDI permission denied') && !document.querySelector('#generate').disabled")
            assert '1.1.0' in page.title()
            assert page.evaluate('song.tracks.length') == 16
            assert page.evaluate('song.sections.length') == 6
            assert not page.locator('#nativeAuto').is_enabled()
            seed = page.evaluate('song.seed')
            page.locator('#generate').click()
            assert page.evaluate('song.seed') != seed
            assert page.evaluate("ForgeLibrary.parseLegacyBundle('/* local */ window.ForgePersonalLibrary=[];').presets.length") == 0
            assert page.evaluate("""(()=>{try{ForgeLibrary.parseLegacyBundle('window.ForgePersonalLibrary=[]; alert(1)');return false}catch(e){return true}})()""")
            assert page.evaluate("!document.querySelector('script[src=\"personal-library.js\"]')")
            # Import one synthetic valid-format record through the real file input.
            raw = bytearray(359)
            raw[:4] = bytes.fromhex('beefbace')
            raw[7] = 3
            raw[12:21] = b'TEST SEED'
            raw[355:] = bytes.fromhex('bacef00c')
            literal = '/* Local test fixture */ window.ForgePersonalLibrary=' + json.dumps([list(raw)]) + ';'
            page.locator('#libraryFiles').set_input_files({'name':'personal-library.js','mimeType':'application/javascript','buffer':literal.encode()})
            page.wait_for_function("document.querySelector('#operationStatus').textContent.includes('Imported 1 valid records') && !document.querySelector('#saveLibrary').disabled")
            page.locator('#libraryDetails').evaluate('(el) => el.open = true')
            with page.expect_download() as exported:
                page.locator('#saveLibrary').click()
            assert json.loads(Path(exported.value.path()).read_text())['presets'] == [list(raw)]
            assert not any('personal-library.js' in x for x in requests)
            assert not bad, bad
            assert not errors, errors
            print(('inline fallback' if inline else 'HTTPS subpath' if hosted else 'file URL'), entry, 'PASS: scripts, generation, safe offline state, legacy import/export', flush=True)
            ctx.close()
    b.close()
