"""Offline WebKit regression for the editable gate display. No MIDI or network."""
from pathlib import Path
import re
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
BOOT = """<script>
Object.defineProperty(navigator,'requestMIDIAccess',{value:async()=>{
 throw Error('Simulated MIDI permission denied')
}});
</script>"""

def inline(match):
    script = (ROOT / match[1].split('?')[0]).read_text()
    return '<script>' + script.replace('</script>', '<\\/script>') + '</script>'

def check_grid(page):
    page.wait_for_function("document.querySelector('#autoScanState').textContent.includes('Simulated MIDI permission denied')")
    page.evaluate("""() => {
      song=SourceEngine.resolve(null,{config:{mode:'scratch'},newSong:{
        genre:'Detroit',seed:24,bars:4,bpm:132,swing:0,complexity:75}});
      selectedSection=1;
      const sec=song.sections[1],note=(step,len,pitches=[60])=>({step,len,vel:90,micro:0,pitches});
      sec.tracks=[7,9,10];
      sec.notes=Array.from({length:16},()=>[]);
      sec.notes[7]=[note(0,.5),note(2,1),note(4,4),note(6,1),note(9,.65),note(14,6)];
      sec.notes[9]=[note(0,2,[60,64,67]),note(14,2)];
      sec.notes[10]=[note(0,2)];
      sec.clocks=Array(16).fill(null);
      sec.clocks[9]={steps:16,speed:2};
      sec.clocks[10]={steps:32,speed:.5};
      render(true);
    }""")
    def cell(track, step):
        return page.locator(f'#grid .step[data-track="{track}"][data-step="{step}"]')

    def measure(track, step, cells):
        # Measure real layout, including the CSS gap, after each view change.
        pitch, width, pointer = cell(track, step).evaluate("""button => {
          const gate=button.querySelector('.gate');
          return [button.getBoundingClientRect().width+parseFloat(getComputedStyle(button.parentElement).columnGap),
                  gate.getBoundingClientRect().width,getComputedStyle(gate).pointerEvents];
        }""")
        assert abs(width - pitch * cells) <= 1, (track, step, cells, pitch, width)
        assert pointer == 'none'

    assert page.locator('#gateLegend').is_visible()
    for step, label, length in [(0, '1/32', .5), (2, '1/16', 1), (9, '0.625 × 1/16', .625)]:
        button = cell(7, step)
        assert 'LEN ' + label in button.get_attribute('title')
        assert button.get_attribute('aria-label') == button.get_attribute('title')
        assert float(button.get_attribute('data-gate')) == length
        measure(7, step, length)
    measure(7, 4, 4)
    assert cell(7, 6).locator('.gate.lower').count() == 1
    measure(7, 14, 6)
    measure(9, 0, 4)
    measure(10, 0, 1)
    assert cell(9, 0).locator('.gate.poly').count() == 1
    assert cell(9, 14).locator('.gate.clipped').get_attribute('data-cells') == '2'
    assert cell(9, 16).is_disabled()
    page.locator('#view').select_option('0')
    assert cell(7, 14).locator('.gate.clipped').get_attribute('data-cells') == '2'
    # A sustained bar reaches across step 16 without consuming its click.
    for expected in (1, 0):
        cell(7, 15).click(position={'x': 3, 'y': 16})
        assert cell(7, 15).locator('.gate').count() == expected
        assert cell(7, 14).locator('.gate').count() == 1
    page.locator('#view').select_option('1')
    assert cell(7, 16).locator('.gate.carry').count() == 1
    assert 'held from step 15' in cell(7, 16).get_attribute('title')
    measure(7, 16, 4)
    mute = page.locator('#grid .track').nth(7).locator('button').first
    mute.click()
    assert not cell(7, 16).locator('.gate').count()
    mute.click()
    measure(7, 16, 4)

with sync_playwright() as pw:
    browser = pw.webkit.launch()
    for entry, width in [('index.html', 1320), ('index_dev.html', 480)]:
        page = browser.new_page(viewport={'width': width, 'height': 850})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/*', lambda route: route.abort())
        html = re.sub(r'<script src="([^"]+)"></script>', inline, (ROOT / entry).read_text())
        page.set_content(BOOT + html, wait_until='load')
        check_grid(page)
        assert not errors, errors
        page.close()
    browser.close()
    print('PASS gate widths, note labels, overlap, speed, clipping, held notes, edits and mutes')
