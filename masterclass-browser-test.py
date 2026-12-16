"""Offline guide smoke test. Set TRAINWRECK_SCREENSHOTS to a temporary directory for previews."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
PREVIEWS = os.environ.get('TRAINWRECK_SCREENSHOTS')
DEPTHS = ['quick', 'detailed', 'full']

with sync_playwright() as pw:
    browser = pw.webkit.launch()
    # WebKit treats file navigation as offline traffic. Block HTTP(S)
    # from the start and enable network emulation once local files load.
    context = browser.new_context(service_workers='block')
    context.add_init_script("""Object.defineProperty(navigator, 'requestMIDIAccess', {
        value: async () => { throw Error('Simulated MIDI permission denied') }
    })""")
    context.route('https://**/*', lambda route: route.abort())
    context.route('http://**/*', lambda route: route.abort())
    errors, requests = [], []
    app = context.new_page()
    app.on('pageerror', lambda error: errors.append(str(error)))
    app.goto((ROOT / 'index.html').as_uri())
    context.set_offline(True)
    depth = app.locator('#guideDepth')
    assert depth.input_value() == 'full' and not app.locator('#autoGuide').is_checked()
    assert depth.locator('option').evaluate_all('opts => opts.map(o => o.value)') == DEPTHS
    app.evaluate("""window.study = ForgeSynth.plan(Forge.generate({
        genre:'Acid Techno', seed:29, bars:4, complexity:75, bpm:140
    }))""")
    app.wait_for_function("document.querySelector('#autoScanState').textContent.includes('Simulated MIDI permission denied')")
    app.evaluate("song = study; render(true)")
    assert app.locator('#listeningChecks').count() == 1
    assert 'Native word' not in app.locator('#recipeList').text_content()
    before = app.evaluate('JSON.stringify(study)')
    sizes = []
    for mode in DEPTHS:
        depth.select_option(mode)
        with app.expect_download(timeout=10000) as export:
            app.locator('#saveGuide').click()
        html = Path(export.value.path()).read_text()
        assert app.evaluate('JSON.stringify(song)') == before
        assert app.evaluate('JSON.stringify(study)') == before
        sizes.append(len(html))
        guide = context.new_page()
        guide.on('pageerror', lambda error: errors.append(str(error)))
        guide.on('request', lambda request: requests.append(request.url))
        guide.set_content(html)
        broken = guide.evaluate("""[...document.querySelectorAll('a[href^="#"]')]
            .map(a => a.hash.slice(1)).filter(id => !document.getElementById(decodeURIComponent(id)))""")
        assert not broken, (mode, broken)
        if mode == 'full':
            for i in range(1, 24):
                assert guide.locator(f'#chapter-{i}').count() == 1, i
            total = guide.locator('details').count()
            assert total
            for action, count in [('collapse', 0), ('expand', total)]:
                guide.locator(f'#{action}-all').click()
                assert guide.locator('details[open]').count() == count, action
        for width in (1366, 390):
            guide.set_viewport_size({'width': width, 'height': 900})
            overflow = guide.evaluate('document.documentElement.scrollWidth - innerWidth')
            assert overflow <= 1, (mode, width, overflow)
            if PREVIEWS and mode == 'full':
                guide.evaluate("window.scrollTo({top:0,behavior:'instant'})")
                guide.screenshot(path=Path(PREVIEWS) / f'masterclass-{width}.png')
        if mode == 'full':
            guide.emulate_media(media='print')
            assert guide.evaluate("""[...document.styleSheets].some(sheet => [...sheet.cssRules]
                .some(rule => rule.media?.mediaText.includes('print')))""")
            assert guide.locator('.sf svg').first.evaluate("svg => getComputedStyle(svg).minWidth === '0px'")
        guide.close()
    assert sizes[0] < sizes[1] < sizes[2], sizes
    assert not requests and not errors, (requests, errors)
    samples = (ROOT / 'StudySamples')
    if samples.is_dir():
        files = [f for f in samples.glob('*.html') if f.name != 'index.html']
        assert len(files) == 21
        for path in files:
            page = context.new_page()
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('request', lambda request: requests.append(request.url))
            page.set_content(path.read_text())
            assert page.locator('section.chapter').count() == 23
            assert page.locator('#chapter-14 article').count() == 6
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert page.evaluate('''[...document.querySelectorAll("a[href^='#']")].every(a => document.getElementById(a.hash.slice(1)))''')
            if PREVIEWS and path.stem in ('acid-techno', 'detroit-techno', 'dub-techno'):
                for chapter in (5, 7, 15, 18):
                    page.locator(f'#chapter-{chapter}').evaluate('n=>n.scrollIntoView()')
                    page.screenshot(path=Path(PREVIEWS) / f'{path.stem}-{chapter}.png')
            page.close()
        assert not errors and not requests, (requests,errors)
        print('Checked 21 generated study files offline.')
    browser.close()
    print('Offline guide passed at 3 depths and 2 widths, with 23 chapters, links, expansion and print CSS.')
