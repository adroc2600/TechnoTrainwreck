"""Inline WebKit UI regression, synthetic MIDI transport. No physical writes."""
from pathlib import Path
import re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
html=(root/'index.html').read_text()
mock='''
window.mock={reads:[],writes:0,patterns:new Map()};
const inp={id:'in',name:'Digitone II',state:'connected',open:async()=>{}};
const out={id:'out',name:'Digitone II',state:'connected',open:async()=>{},send:()=>{},clear:()=>{}};
Object.defineProperty(navigator,'requestMIDIAccess',{value:async()=>({inputs:new Map([['in',inp]]),outputs:new Map([['out',out]])})});
ForgeNative.Device.prototype.identity=async()=>({version:'1.12',build:'0062'});
ForgeNative.Device.prototype.read=async function(slot){mock.reads.push(slot);if(mock.patterns.has(slot)){const p=mock.patterns.get(slot).slice();return {payload:p,raw:ForgeNative.frame(80,slot,p)}}let p=new Uint8Array(99840),v=new DataView(p.buffer);v.setUint32(0,4);v.setUint32(89088,0xbeefbace);v.setUint32(89092,4);p[88816]=slot;p.fill(255,18996,68148);for(let j=68148;j<88788;j+=258)p[j]=p[j+1]=255;for(let i=0;i<16;i++){let o=89148+i*359;v.setUint32(o,0xbeefbace);v.setUint32(o+4,3);p.set(new TextEncoder().encode(i===0?'TF 01 KICK':i===1?'INIT':'CUSTOM '+i),o+12);p[o+244]=i%4;v.setUint32(o+355,0xbacef00c);v.setUint16(89088+28+i*2,80-i,true)}return {payload:p,raw:ForgeNative.frame(80,slot,p)}};
ForgeNative.Device.prototype.write=async function(slot,b){mock.writes++;mock.patterns.set(slot,b.slice());return this.read(slot)};
'''
# Select captured mode prior to initial MIDI detection to test no automatic library scan.
def inline(m):
    name=m[1].split('?')[0];code=(root/name).read_text()
    if name=='native.js':code+=mock
    if name=='native-ui.js':code="for (const name of ['BD SINE 2','RUMBLE','BASS','CLAP','CLOSED HAT','OPEN HAT','PERC','CHORD','LEAD','PAD','ARP','DRONE','METALLIC','TEXTURE','ATMOS','FX']) for(const m of [0,1,2,3]){const b=new Uint8Array(359),v=new DataView(b.buffer);v.setUint32(0,0xbeefbace);v.setUint32(4,3);b.set(new TextEncoder().encode(name),12);b[244]=m;v.setUint16(94,32*256);v.setUint32(355,0xbacef00c);(window.ForgePersonalLibrary ||= []).push([...b])}\n"+code
    return '<script>'+code.replace('</script>','<\\/script>')+'</script>'
html=re.sub(r'<script src="([^"]+)"></script>',inline,html)
pre='''<script>window.testStore={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>testStore[k]||null,setItem:(k,v)=>testStore[k]=v}});</script>'''
def comparison_page(browser):
    # Allow local file and blob reads when reloading downloaded comparisons.
    page = browser.new_page(service_workers='block')
    page.route('https://**/*', lambda route: route.abort())
    page.route('http://**/*', lambda route: route.abort())
    return page

def uploaded_json(page, name, data):
    page.locator('#file').set_input_files({'name': name, 'mimeType': 'application/json', 'buffer': data})
    page.wait_for_function("!document.getElementById('file').files.length")
    assert not page.locator('#status').evaluate("n => n.classList.contains('warn')"), page.locator('#status').text_content()

with sync_playwright() as pw:
    b=pw.webkit.launch()
    page=b.new_page(offline=True, service_workers='block');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(pre+html,wait_until='load');page.wait_for_function("document.querySelector('#nativeIdentity').textContent.includes('DNII 1.12') && !document.querySelector('#applySource').disabled")
    assert page.locator("#resetBeforeUpload").count()==0
    assert page.locator('#saveAcidComparison').is_hidden()
    assert page.evaluate("song.designMethod==='native-seeded'")
    page.locator('#overridesDetails summary').click()
    kick=page.locator('#roleOverrides select').nth(0)
    key=kick.locator('option').nth(1).get_attribute('value')
    kick.select_option(key)
    assert page.locator('#keepSound0').is_checked()
    assert page.evaluate("song.tracks[0].presetSelection.reason==='Manual role override'")
    beforeKick=page.evaluate('JSON.stringify(song.tracks[0].presetBytes.slice(28,355))')
    page.locator('#keepSound0').uncheck()
    assert kick.input_value()==''
    page.locator('#applySource').click()
    assert page.evaluate('JSON.stringify(song.tracks[0].presetBytes.slice(28,355))')!=beforeKick
    assert page.evaluate("song.tracks[0].presetSelection.reason!=='Manual role override'")
    # Test a saved override with no Keep checkbox (the reported upgrade case).
    kick.select_option(key)
    page.evaluate('window.forgeResetSoundKeeps()')
    beforeKick=page.evaluate('JSON.stringify(song.tracks[0].presetBytes.slice(28,355))')
    page.locator('#applySource').click()
    assert kick.input_value()==''
    assert page.evaluate('JSON.stringify(song.tracks[0].presetBytes.slice(28,355))')!=beforeKick
    assert 'locked by your manual role override' not in page.locator('#sourceFeedback').inner_text()
    assert 'different sound parameter data' in page.locator('#sourceFeedback').inner_text()
    kick.select_option(key)
    page.locator('#resetRoleOverrides').click()
    assert kick.input_value()=='' and page.locator('#keepSound0').is_checked()
    page.locator('#changeAllSounds').click()
    assert not page.locator('#keepSound0').is_checked()
    print('PASS: selecting preset checks Keep, unchecking releases override, saved stale override cleared on reroll, reset and Change all',flush=True)
    page.locator('#overridesDetails summary').click()
    page.locator('#keepSound0').check()
    page.locator('#keepSound7').check()
    locked=page.evaluate('JSON.stringify([song.tracks[0].presetBytes,song.tracks[7].presetBytes])')
    page.locator('#applySource').click()
    assert page.evaluate('JSON.stringify([song.tracks[0].presetBytes,song.tracks[7].presetBytes])')==locked
    assert page.locator('#keepSound0').is_checked()
    page.locator('#keepAllSounds').click()
    all_before=page.evaluate('JSON.stringify(song)')
    page.locator('#applySource').click()
    assert page.evaluate('JSON.stringify(song)')==all_before
    page.locator('#changeAllSounds').click()
    assert not page.locator('#keepSound0').is_checked()
    print('PASS: per-track lock, keep-all no-op, change-all unlock',flush=True)
    page.evaluate("song.sections[0].notes[0][0].vel=37;muted.add(5);render()")
    composition="JSON.stringify([song.seed,song.root,song.sections.map(s=>[s.loops,s.tracks,s.notes.map(ns=>ns.map(({cutoffLock,...n})=>n))]),[...muted]])"
    before=page.evaluate(composition)
    initial=page.evaluate('JSON.stringify(song.tracks.map(t=>t.presetBytes))')
    page.locator('#soundSource').select_option('library')
    assert page.evaluate("song.designMethod==='preserved-techno'")
    assert page.evaluate(composition)==before
    assert page.evaluate('JSON.stringify(song.tracks.map(t=>t.presetBytes))')!=initial
    assert page.evaluate('mock.reads.length===0 && mock.writes===0')
    assert page.locator('#applySource').inner_text()=='Load different existing presets'
    old=page.evaluate('JSON.stringify(song.tracks.map(t=>t.presetBytes))')
    page.locator('#applySource').click()
    assert page.evaluate('JSON.stringify(song.tracks.map(t=>t.presetBytes))')!=old
    assert page.evaluate(composition)==before
    assert 'patch records changed' in page.locator('#sourceFeedback').inner_text()
    assert page.locator('#paletteDetails div').count()==16
    page.locator('#soundSource').select_option('captured')
    assert 'Selected source not applied' in page.locator('#sourceState').inner_text()
    page.locator('#quickUpload').click()
    assert 'Upload blocked' in page.locator('#operationStatus').inner_text()
    # Commit the input change before WebKit targets the newly enabled button.
    page.locator('#kitSlot').fill('B07');page.locator('#kitSlot').blur();page.locator('#applySource').click()
    page.wait_for_function("song.capturedSource?.slot==='B07' && !document.querySelector('#applySource').disabled")
    assert page.evaluate(composition)==before
    assert page.evaluate('mock.reads')==[22]
    assert page.evaluate('mock.writes')==0
    page.locator('#soundSource').select_option('designed')
    assert page.evaluate("song.designMethod==='native-seeded'")
    assert page.evaluate(composition)==before
    assert page.evaluate('JSON.stringify(song.tracks.map(t=>t.presetBytes))')!=initial
    assert page.locator('#applySource').inner_text()=='Generate different patches'
    old=page.evaluate('JSON.stringify(song.tracks.map(t=>t.presetBytes))')
    page.locator('#applySource').click()
    assert page.evaluate('JSON.stringify(song.tracks.map(t=>t.presetBytes))')!=old
    assert page.evaluate(composition)==before
    page.locator('#soundSource').select_option('captured')
    assert page.evaluate("song.capturedSource?.slot==='B07'")
    assert page.evaluate(composition)==before
    assert page.evaluate('mock.reads')==[22]
    page.locator('#applySource').click();page.wait_for_function("mock.reads.length===2 && !document.querySelector('#applySource').disabled")
    assert page.evaluate(composition)==before
    assert page.evaluate('mock.writes')==0
    assert not errors,errors
    print('PASS: dropdown swaps, stale upload blocked, one-slot capture, cached return, refresh, composition and mutes retained, zero writes',flush=True)
    page.locator('#soundSource').select_option('library')
    assert page.evaluate('mock.writes')==0
    page.locator('#uploadPalette').click()
    page.wait_for_function("mock.writes===6 && document.querySelector('#sourceFeedback').textContent.includes('uploaded and verified')")
    assert page.evaluate("song.tracks.every((t,i)=>t.presetBytes.every((n,j)=>n===mock.patterns.get(0)[89148+i*359+j]))")
    assert page.evaluate("Array.from(mock.patterns.keys()).sort().join(',')==='0,1,2,3,4,5'")
    assert page.evaluate("[...mock.patterns].every(([slot,p])=>ForgeNative.readCompressor(p).levels.every((n,i)=>ForgeNative.activeTracks(song,slot,[...muted]).has(i)?n===song.mixLevels[i]:n===0))")
    assert page.evaluate("mock.reads.every(n=>n===22||(n>=0&&n<6))")
    first=page.evaluate('JSON.stringify(Array.from(mock.patterns.get(0).slice(89148,89148+16*359)))')
    page.locator('#autoPalette').check()
    page.locator('#applySource').click()
    page.wait_for_function("mock.writes===12 && !document.querySelector('#applySource').disabled")
    assert page.evaluate("song.tracks.every((t,i)=>t.presetBytes.every((n,j)=>n===mock.patterns.get(0)[89148+i*359+j]))")
    assert page.evaluate('JSON.stringify(Array.from(mock.patterns.get(0).slice(89148,89148+16*359)))')!=first
    assert page.evaluate(composition)==before
    page.locator('#soundSource').select_option('designed')
    page.wait_for_function("mock.writes===18 && !document.querySelector('#applySource').disabled")
    assert page.evaluate("song.tracks.every((t,i)=>t.presetBytes.every((n,j)=>n===mock.patterns.get(0)[89148+i*359+j]))")
    assert page.evaluate(composition)==before
    page.locator('#autoPalette').uncheck()
    page.locator('#applySource').click()
    assert page.evaluate('mock.writes')==18
    assert 'patch records changed' in page.locator('#sourceFeedback').inner_text()
    assert not errors,errors
    print('PASS: explicit six-pattern upload, opt-in preset reroll and mode-switch uploads, exact stored patch bytes, unchanged composition, no writes after opt-out',flush=True)
    # Start with no Keep selections and no enabled upload options.
    page=comparison_page(b)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(pre+html,wait_until='load')
    page.wait_for_function("document.querySelector('#nativeIdentity').textContent.includes('DNII 1.12') && !document.querySelector('#generate').disabled")
    page.locator('#genre').select_option('Acid Techno')
    page.locator('#generate').click()
    page.wait_for_function("song.genre==='Acid Techno' && song.designMethod==='native-seeded'")
    original_song=page.evaluate("JSON.stringify(song)")
    with page.expect_download() as exported:
        page.locator('#saveAcidComparison').click()
    assert page.evaluate("JSON.stringify(song)")==original_song
    assert exported.value.suggested_filename.endswith('-T08-comparison.json')
    uploaded_json(page, 'comparison.json', Path(exported.value.path()).read_bytes())
    page.wait_for_function("song.acidComparison?.kind==='groove'")
    assert page.locator('#saveAcidComparison').is_hidden()
    assert page.evaluate('song.sections.map(s=>s.name)')==['MOD 0','MOD 25','MOD 50','MOD 75','MOD 100','REF 0']
    assert page.evaluate("ForgeReport.make(song).includes('Groove comparison')")
    assert page.evaluate("mock.reads.length===0 && mock.writes===0")
    uploaded_json(page, 'original.json', original_song.encode())
    page.wait_for_function("!song.acidComparison")
    assert page.evaluate("JSON.stringify(song)")==original_song
    print('PASS: Acid comparison download, reload and return to original song with zero device activity',flush=True)
    page.locator('#overridesDetails summary').click()
    for track, name in [(0, 'PERC · FM Drum'), (8, 'BD SINE 2 · FM Drum'), (7, 'BASS · FM Tone')]:
        page.evaluate('window.beforeEdit=structuredClone(song)')
        page.locator('#roleOverrides select').nth(track).select_option(label=name)
        assert page.locator('#keepSound'+str(track)).is_checked()
        assert page.evaluate('ForgeSourceSwitch.differences(beforeEdit,song)')==[track]
        assert page.evaluate('JSON.stringify(song.mixLevels)===JSON.stringify(beforeEdit.mixLevels)')
        assert page.evaluate('JSON.stringify(song.sections.map(s=>s.tracks))===JSON.stringify(beforeEdit.sections.map(s=>s.tracks))')
    assert not page.locator('#keepSound1').is_checked()
    assert page.evaluate("!song.rumbleDesign && song.sections[5].notes[8].length>0")
    assert page.evaluate("ForgeReport.make(song).includes('Manual override · BD SINE 2 · FM Drum')")
    assert page.evaluate('mock.reads.length===0 && mock.writes===0')
    assert not errors,errors
    print('PASS: Acid manual kick, T09 and T08 selections preserve the other 15 patches and mixer with no device activity',flush=True)
    # Start with no Keep selections and no enabled upload options.
    page=comparison_page(b)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(pre+html,wait_until='load')
    page.wait_for_function("document.querySelector('#nativeIdentity').textContent.includes('DNII 1.12') && !document.querySelector('#generate').disabled")
    page.locator('#genre').select_option('Detroit')
    page.locator('#generate').click()
    page.wait_for_function("song.genre==='Detroit' && song.designMethod==='native-seeded'")
    original_song=page.evaluate("JSON.stringify(song)")
    with page.expect_download() as exported:
        page.locator('#saveDetroitComparison').click()
    assert page.evaluate("JSON.stringify(song)")==original_song
    assert exported.value.suggested_filename.endswith('-T10-comparison.json')
    uploaded_json(page, 'comparison.json', Path(exported.value.path()).read_bytes())
    page.wait_for_function("!!song.detroitComparison")
    assert page.locator('#saveDetroitComparison').is_hidden()
    assert page.evaluate('song.sections.map(s=>s.name)')==['MOD 0','MOD 25','MOD 50','MOD 75','MOD 100','REF 0']
    assert page.evaluate("ForgeReport.make(song).includes('Groove comparison')")
    assert page.evaluate("mock.reads.length===0 && mock.writes===0")
    uploaded_json(page, 'original.json', original_song.encode())
    page.wait_for_function("!song.detroitComparison")
    assert page.evaluate("JSON.stringify(song)")==original_song
    print('PASS: Detroit comparison download, reload and return to original song with zero device activity',flush=True)
    page.locator('#overridesDetails summary').click()
    for track, name in [(0, 'PERC · FM Drum'), (7, 'BASS · FM Tone'), (9, 'CHORD · FM Tone')]:
        page.evaluate('window.beforeEdit=structuredClone(song)')
        page.locator('#roleOverrides select').nth(track).select_option(label=name)
        assert page.locator('#keepSound'+str(track)).is_checked()
        assert page.evaluate('ForgeSourceSwitch.differences(beforeEdit,song)')==[track]
        assert page.evaluate('JSON.stringify(song.mixLevels)===JSON.stringify(beforeEdit.mixLevels)')
        assert page.evaluate('JSON.stringify(song.sections.map(s=>s.tracks))===JSON.stringify(beforeEdit.sections.map(s=>s.tracks))')
    assert not page.locator('#keepSound1').is_checked()
    assert page.locator('#saveDetroitComparison').is_hidden()
    assert page.evaluate("ForgeReport.make(song).includes('Manual override · CHORD · FM Tone')")
    assert page.evaluate("song.sections.every(sec=>sec.notes[9].every(n=>n.cutoffLock===undefined))")
    assert page.evaluate('mock.reads.length===0 && mock.writes===0')
    assert not errors,errors
    print('PASS: Detroit kick, bass and key overrides preserve the other records, routing and arrangement',flush=True)
    # Every other profile should offer a comparison for its actual foreground,
    # including percussion. Start on a clean page with automatic upload off.
    page=comparison_page(b)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(pre+html,wait_until='load')
    page.wait_for_function("document.querySelector('#nativeIdentity').textContent.includes('DNII 1.12') && !document.querySelector('#generate').disabled")
    page.evaluate("document.querySelector('#complexity').value='75'")
    genres=page.evaluate("Object.keys(Forge.genres).filter(g=>!['Detroit','Acid Techno'].includes(g))")
    assert len(genres)==19
    button=page.locator('#savePhraseComparison')
    assert button.is_hidden()

    def select_only(track,name):
        page.evaluate('window.beforeEdit=structuredClone(song)')
        page.locator('#roleOverrides select').nth(track).select_option(label=name)
        assert page.locator('#keepSound'+str(track)).is_checked()
        assert page.evaluate('ForgeSourceSwitch.differences(beforeEdit,song)')==[track]
        assert page.evaluate('JSON.stringify(song.mixLevels)===JSON.stringify(beforeEdit.mixLevels)')
        assert page.evaluate('JSON.stringify(song.sidechain)===JSON.stringify(beforeEdit.sidechain)')
        assert page.evaluate("""i=>song.sections.every((sec,k)=>
          JSON.stringify(sec.tracks)===JSON.stringify(beforeEdit.sections[k].tracks) &&
          sec.notes.every((ns,j)=>i===j||JSON.stringify(ns)===JSON.stringify(beforeEdit.sections[k].notes[j])))""",track)

    for genre in genres:
        page.locator('#genre').select_option(genre)
        page.locator('#generate').click()
        page.wait_for_function("g=>song.genre===g && song.designMethod==='native-seeded'",arg=genre)
        track=page.evaluate("song.genreCore.phrase.track")
        assert page.evaluate("song.genreCore.foreground===song.tracks[song.genreCore.phrase.track].name"),genre
        assert button.is_visible() and button.inner_text()==f'Save T{track+1:02d} comparison JSON',genre
        assert page.locator('#saveAcidComparison').is_hidden() and page.locator('#saveDetroitComparison').is_hidden()
        original=page.evaluate("JSON.stringify(song)")
        with page.expect_download() as exported:
            button.click()
        assert exported.value.suggested_filename.endswith(f'-T{track+1:02d}-comparison.json')
        assert page.evaluate("JSON.stringify(song)")==original
        uploaded_json(page, 'comparison.json', Path(exported.value.path()).read_bytes())
        page.wait_for_function("!!song.phraseComparison")
        assert button.is_hidden()
        assert page.evaluate('song.phraseComparison.track')==track
        assert page.evaluate('song.phraseComparison.levels')==[0,25,50,75,100,0]
        assert page.evaluate('song.sections.map(s=>s.name)')==['MOD 0','MOD 25','MOD 50','MOD 75','MOD 100','REF 0']
        assert page.evaluate('i=>song.sections[4].notes[i].some(n=>Number.isInteger(n.cutoffLock))',track)
        if genre in ['Hard Techno','Hardgroove','Industrial Techno']:
            if not page.locator('#overridesDetails').evaluate('d=>d.open'):
                page.locator('#overridesDetails summary').click()
            select_only(0,'PERC · FM Drum')
            assert page.evaluate('song.phraseComparison.track')==track
            if genre=='Hard Techno':
                assert page.evaluate('!!song.rumbleDesign && song.transitionDesign.sharedFX')
                select_only(8,'BD SINE 2 · FM Drum')
                assert page.evaluate('!song.rumbleDesign && !song.transitionDesign.sharedFX && song.sections[0].notes[8].length>0')
                assert page.evaluate('song.phraseComparison.track')==track
                # Reroll the other sounds without replacing the manual tail
                # or reintroducing the automatic rumble and its shared FX.
                page.locator('#keepSound'+str(track)).check()
                page.evaluate('window.beforeRoll=structuredClone(song)')
                page.locator('#applySource').click()
                page.wait_for_function('song.tracks[8].keptSound')
                assert page.evaluate("!song.rumbleDesign && !song.transitionDesign.sharedFX && song.genreCore.phrase.low==='retained'")
                assert page.evaluate('song.phraseComparison.track')==track
                assert page.evaluate('i=>[8,i].every(j=>JSON.stringify(beforeRoll.tracks[j].presetBytes)===JSON.stringify(song.tracks[j].presetBytes))',track)
                assert page.evaluate('i=>song.sections.every((sec,k)=>JSON.stringify(sec.notes[i])===JSON.stringify(beforeRoll.sections[k].notes[i]))',track)
            select_only(track,'CHORD · FM Tone')
            assert page.evaluate("!song.phraseComparison && song.sections.every(s=>s.notes[song.genreCore.phrase.track].every(n=>n.cutoffLock===undefined))")
            assert button.is_hidden()
        uploaded_json(page, 'original.json', original.encode())
        page.wait_for_function("!song.phraseComparison && song.sections[1].name==='Groove'")
        assert page.evaluate('JSON.stringify(song)')==original
        assert page.evaluate('mock.reads.length===0 && mock.writes===0')
    assert not errors,errors
    print('PASS: 19 foreground comparisons, download, reload, isolated overrides, T09 routing and restoration without device activity',flush=True)
    b.close()
