"""Offline WebKit regression. Synthetic patterns and an in-memory MIDI port only."""
import base64
from pathlib import Path
import re
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
BOOT = r"""
window.testStore = {};
Object.defineProperty(window, 'localStorage', {value: {
 getItem: k => testStore[k] ?? null,
 setItem: (k,v) => {testStore[k]=String(v)},
 removeItem: k => {delete testStore[k]}
}});
window.mock = {reads:[], writes:[], patterns:new Map(), allow:false};
mock.pattern = function(slot,saved=false){
 const p=new Uint8Array(99840),v=new DataView(p.buffer);
 v.setUint32(0,4);v.setUint32(89088,0xbeefbace);v.setUint32(89092,4);
 p[88816]=slot;p.fill(255,18996,68148);
 for(let q=68148;q<88788;q+=258)p[q]=p[q+1]=255;
 for(let i=0;i<16;i++){
  const o=89148+359*i;
  v.setUint32(o,0xbeefbace);v.setUint32(o+4,3);v.setUint32(o+355,0xbacef00c);
  p.set(new TextEncoder().encode((saved?'SOURCE ':'PRESET ')+(i+1)),o+12);
  p[o+244]=saved&&i===3?1:mock.toneOnly&&!saved?0:i%4;
  p[o+94]=32+p[o+244];
  v.setUint16(89088+28+i*2,80-i,true);p.set([0,129,0],99353+i*5);
  if(saved){p[o+80]=slot;p[o+70]=13+i;}
 }
 if(saved){
  p.set([2,1,19],99353+3*5);
  // Tempo, a remote trig and lock, and compressor settings must stay behind.
  v.setUint32(88804,201*120);p[5+3*1187]=1;p.set([3,0,95,100,14,0],18996);
  p.set([74,3,13,0],68148);p[89088+ForgeNative.SC.mix]=17;
 }
 return p;
};
mock.file=(slot,saved)=>{
 const bytes=ForgeNative.frame(80,slot,mock.pattern(slot,saved));
 let binary='';
 for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.slice(i,i+8192));
 return btoa(binary);
};
const fakeInput={id:'in',name:'Digitone II',state:'connected',open:async()=>{}};
const fakeOutput={id:'out',name:'Digitone II',state:'connected',open:async()=>{},clear:()=>{},
 send(raw){
  if(raw[0]!==240)return;
  const slot=raw[9];
  mock.writes.push(slot);
  if(!mock.allow||raw[6]!==80||slot<16||slot>21)throw Error('Unexpected mock SysEx send');
  mock.patterns.set(slot,ForgeNative.parse(raw,slot));
 }};
Object.defineProperty(navigator,'requestMIDIAccess',{value:async()=>({
 inputs:new Map([['in',fakeInput]]),outputs:new Map([['out',fakeOutput]])
})});
"""
DEVICE = """
ForgeNative.Device.prototype.identity=async()=>({version:'1.12',build:'0062'});
ForgeNative.Device.prototype.read=async function(slot){
 mock.reads.push(slot);
 const raw=ForgeNative.frame(80,slot,mock.patterns.get(slot)||mock.pattern(slot));
 return {raw,payload:ForgeNative.parse(raw,slot)};
};
"""


def inline(match):
    name = match[1].split('?')[0]
    code = (ROOT/name).read_text()
    if name == 'native.js':
        code += DEVICE  # Exercise the production Device.write and exact read-back check.
    return '<script>' + code.replace('</script>', '<\\/script>') + '</script>'


html = re.sub(r'<script src="([^"]+)"></script>', inline, (ROOT/'index.html').read_text())
with sync_playwright() as pw:
    browser = pw.webkit.launch()
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    dialogs = []
    page.on('dialog', lambda dialog: (dialogs.append(dialog.message), dialog.accept()))
    page.route('**/*', lambda route: route.abort())
    page.set_content('<script>'+BOOT+'</script>'+html, wait_until='load')
    loc = page.locator
    js = page.evaluate
    wait = page.wait_for_function
    wait("document.getElementById('nativeIdentity').textContent.includes('DNII 1.12') && !document.getElementById('generate').disabled")

    def import_pattern(kind, slot):
        encoded = js("([slot,saved])=>mock.file(slot,saved)", [slot, kind == 'kit'])
        loc('#'+kind+'File').set_input_files({
            'name': kind+'.syx', 'mimeType': 'application/octet-stream',
            'buffer': base64.b64decode(encoded)
        })
        wait("!document.getElementById('generate').disabled && !document.getElementById('"+kind+"File').files.length")

    def patch(i):
        return js('i=>JSON.stringify([song.tracks[i].presetBytes,song.tracks[i].voiceUnison])', i)

    def sequence(i):
        return js('i=>JSON.stringify(song.sections.map(s=>[s.tracks.includes(i),s.notes[i]]))', i)

    # A fresh cache and a plain FM Tone pattern are enough. No manual
    # initialization, import, Generate, confirmation or hardware write.
    assert js('!mock.reads.length && !mock.writes.length')
    assert loc('#soundSource').input_value() == 'designed'
    js('mock.toneOnly=true')
    initial = js('JSON.stringify([song.seed,song.sections.map(s=>s.notes)])')
    loc('#soundSource').select_option('scratch')
    wait("!document.getElementById('generate').disabled")
    assert js('mock.reads') == [127], (errors, loc('#sourceFeedback').inner_text())
    assert js("song.soundSource==='scratch' && song.tracks.every(t=>t.machine==='FM Tone' && t.presetBytes?.length===359 && t.soundOrigin.automatic)"), loc('#sourceFeedback').inner_text()
    assert js('JSON.stringify([song.seed,song.sections.map(s=>s.notes)])') == initial
    assert 'FM Tone alternatives' in loc('#initState').inner_text()
    assert not loc('#initDetails').evaluate('e=>e.open')
    assert not dialogs and not js('mock.writes.length')
    saved = js('JSON.stringify(song)')
    loc('#file').set_input_files({'name':'scratch.json','mimeType':'application/json','buffer':saved.encode()})
    wait("!document.getElementById('file').files.length")
    assert loc('#status').inner_text()=='Song loaded.',loc('#status').inner_text()
    assert js('JSON.stringify(song)') == saved
    loc('#generate').click()
    wait("!document.getElementById('generate').disabled")
    assert js('mock.reads') == [127] and js("song.tracks.every(t=>t.presetBytes?.length===359)")

    # Keep every bound FM Tone except T01. A changed name or seed isn't a new patch.
    loc('#keepAllSounds').click()
    loc('#keepSound0').uncheck()
    loc('#sourceDetails').evaluate('e=>e.open=true')
    loc('#keepSequence1').check()
    held = patch(1), sequence(1)
    js('mock.seed=0; crypto.getRandomValues=a=>{a[0]=++mock.seed;return a}; void 0')
    for action in ('applySource', 'generate', 'regenSound0', 'regenBoth0'):
        if action == 'regenBoth0':
            js('song.sections.find(s=>s.notes[0].length).notes[0][0].vel=2')
        prior = sequence(0)
        js('mock.before=structuredClone(song); void 0')
        loc('#'+action).click()
        wait("!document.getElementById('generate').disabled")
        assert js("song.tracks.every(t=>t.machine==='FM Tone' && t.presetBytes?.length===359)")
        assert js('ForgeSourceSwitch.differences(mock.before,song)') == [0], action
        assert js('ForgeSourceSwitch.timbreDifferences(mock.before,song)') == [0], action
        delta = js("""[mock.before,song].map(s=>ForgeSynth.describePreset(s.tracks[0])[46].value/256)""")
        assert abs(delta[1]-delta[0]) >= 8, action
        assert f'A level {delta[0]} → {delta[1]}' in loc('#paletteDetails > div').first.text_content(), action
        feedback = loc('#sourceFeedback').inner_text()
        assert '1 patch record changed (T01)' in feedback, (action, feedback)
        assert '15 kept' in loc('#keepSoundCount').inner_text()
        if action in ('applySource', 'generate'):
            assert '15 kept' in feedback, (action, feedback)
        assert 'Local sounds ready' in loc('#sourceState').inner_text()
        assert loc('#keepSound1').is_checked() and (patch(1), sequence(1)) == held
        if action != 'generate':
            assert (sequence(0) != prior) == (action == 'regenBoth0'), action
    js('delete crypto.getRandomValues; delete mock.before')
    loc('#keepSequence1').uncheck()
    loc('#regenSound1').click()
    assert 'Sound kept' in loc('#sourceFeedback').inner_text()
    assert (patch(1), sequence(1)) == held
    loc('#partSource0').select_option('current')
    assert '0 eligible' in loc('#keepSoundCount').inner_text()
    before = patch(0)
    if loc('#applySource').is_enabled():
        loc('#applySource').click()
        wait("!document.getElementById('generate').disabled")
    assert patch(0) == before
    loc('#partSource0').select_option('follow')
    loc('#initDetails').evaluate('e=>e.open=true')
    loc('#forgetInit').click()
    # A selective reroll without defaults must not discard a usable native patch.
    js("fakeOutput.state='disconnected'")
    saved = js('JSON.stringify(song)')
    for action in ('applySource', 'generate'):
        loc('#'+action).click()
        wait("!document.getElementById('generate').disabled")
        assert js('JSON.stringify(song)') == saved
        assert 'Previous song retained' in loc('#sourceFeedback').inner_text()
    assert js('mock.reads') == [127] and not js('mock.writes.length')
    js("fakeOutput.state='connected'")
    loc('#changeAllSounds').click()
    # Pending genres prepare sounds without overwriting the current song.
    js('mock.reads=[]')
    saved = js('JSON.stringify(song)')
    loc('#genre').select_option('Detroit' if js('song.genre') != 'Detroit' else 'Acid Techno')
    loc('#soundSource').select_option('scratch')
    wait("!document.getElementById('generate').disabled")
    assert js('mock.reads') == [127] and js('JSON.stringify(song)') == saved
    assert not dialogs and not js('mock.writes.length')
    loc('#initDetails').evaluate('e=>e.open=true')
    loc('#forgetInit').click()
    loc('#genre').select_option(js('song.genre'))
    js("mock.reads=[]; fakeOutput.state='disconnected'")
    loc('#soundSource').select_option('scratch')
    loc('#genre').select_option('Acid Techno')
    loc('#rootNote').select_option('F♯')
    loc('#musicalScale').select_option('Phrygian dominant')
    loc('#generate').click()
    assert js("song.soundSource==='scratch' && song.tracks.every(t=>t.recipe&&!t.presetBytes)")
    assert not js("window.ForgePersonalLibrary?.length||mock.reads.length||mock.writes.length")
    assert js("song.root==='F♯' && song.harmonyScale.name==='Phrygian dominant'")
    js("fakeOutput.state='connected'")
    loc('#quickUpload').click()
    assert 'blocked' in loc('#operationStatus').inner_text().lower()
    draft = js("JSON.stringify([song.seed,song.sections.map(s=>s.notes),song.tracks.map(t=>t.recipe)])")
    file = {'name':'draft.json','mimeType':'application/json','buffer':js('JSON.stringify(song)').encode()}
    # Reconnecting must complete the existing draft without composing again.
    notes = js('JSON.stringify([song.seed,song.sections.map(s=>s.notes),song.mixLevels])')
    loc('#connect').click()
    wait("!document.getElementById('generate').disabled")
    assert js('mock.reads') == [127] and not dialogs and not js('mock.writes.length')
    assert js("song.tracks.every(t=>t.presetBytes?.length===359 && t.machine==='FM Tone')")
    assert js('JSON.stringify([song.seed,song.sections.map(s=>s.notes),song.mixLevels])') == notes
    loc('#initDetails').evaluate('e=>e.open=true')
    loc('#forgetInit').click()
    js('mock.reads=[];mock.toneOnly=false')
    loc('#file').set_input_files(file)
    wait("!document.getElementById('file').files.length")
    assert loc('#status').inner_text()=='Song loaded.',loc('#status').inner_text()
    import_pattern('init', 0)  # A01 intentionally overlaps the default destination.
    loc('#initDetails').evaluate('e=>e.open=true')
    loc('#bindDraft').click()
    wait("song.tracks.every(t=>t.presetBytes?.length===359 && t.soundOrigin.initialized)")
    assert js("JSON.stringify([song.seed,song.sections.map(s=>s.notes),song.tracks.map(t=>t.recipe)])") == draft
    loc('#quickUpload').click()
    assert 'outside the source' in loc('#operationStatus').inner_text()
    assert js("mock.writes.length===0 && mock.reads.length===0")
    loc('#destinationBank').select_option('1')
    # Start with no cached defaults, no preset library and no manual Read.
    loc('#forgetInit').click()
    assert loc('#forgetInit').is_disabled()
    loc('#generate').click()
    wait("!document.getElementById('generate').disabled")
    assert js("mock.reads.length===1 && mock.reads[0]===127 && !mock.writes.length")
    assert js("song.tracks.every(t=>t.soundOrigin.automatic && t.soundOrigin.witnessTrack && t.presetBytes.length===359)")
    assert js("Initializer.missing(Initializer.create().get(3)).length===0")
    assert loc('#rootNote').input_value()=='F♯'
    assert loc('#musicalScale').input_value()=='Phrygian dominant'
    js('mock.reads=[]')
    kick, seed = patch(0), js('song.seed')
    loc('#keepSound0').check()
    loc('#generate').click()
    assert js('song.seed') != seed and patch(0) == kick
    assert loc('#keepSound0').is_checked()

    loc('#soundSource').select_option('hybrid')
    loc('#sourceDetails').evaluate('e=>e.open=true')
    # Preparing a single row must not apply it or touch the other sounds.
    loc('#initDetails').evaluate('e=>e.open=true')
    loc('#forgetInit').click()
    unchanged = js('JSON.stringify(song)')
    loc('#partSource7').select_option('scratch')
    wait("!document.getElementById('generate').disabled")
    assert js('mock.reads') == [127] and js('JSON.stringify(song)') == unchanged
    assert not js('mock.writes.length')
    js('mock.reads=[]')
    loc('#partSource7').select_option('pattern')
    import_pattern('kit', 126)
    loc('#partSlot7').fill('H15')
    loc('#partTrack7').select_option('4')
    prior = sequence(7)
    others = [patch(i) for i in range(16) if i != 7]
    loc('#regenSound7').click()
    assert js("""song.tracks[7].soundOrigin.slot==='H15' && song.tracks[7].soundOrigin.sourceTrack===4 &&
      song.tracks[7].presetBytes.every((x,i)=>x===mock.pattern(126,true)[89148+3*359+i])""")
    assert sequence(7) == prior and [patch(i) for i in range(16) if i != 7] == others
    bass = patch(7)
    loc('#partSlot7').fill('G02')
    untouched = js('JSON.stringify(song)')
    loc('#regenSound7').click()
    assert 'T08' in loc('#sourceFeedback').inner_text() and 'G02' in loc('#sourceFeedback').inner_text()
    assert js('JSON.stringify(song)') == untouched
    assert loc('#uploadPalette').is_disabled()
    loc('#partSlot7').fill('H15')
    for amount in ['subtle', 'redesign', 'preserve']:
        loc('#partAmount7').select_option(amount)
        loc('#regenSound7').click()
        assert sequence(7) == prior
        assert (patch(7) == bass) == (amount == 'preserve')
        assert js('song.tracks[7].soundOrigin.amount') == amount
        assert js('song.tracks[7].soundOrigin.originalBytes.every((x,i)=>x===mock.pattern(126,true)[89148+3*359+i])')
    loc('#keepSound7').check()
    loc('#keepSequence7').check()
    before = js('JSON.stringify(song)')
    loc('#regenBoth7').click()
    assert js('JSON.stringify(song)') == before
    loc('#keepSequence7').uncheck()
    # A distinct edited velocity prevents coincidental matches on a repeated seed.
    js('song.sections.find(s=>s.notes[7].length).notes[7][0].vel=2')
    prior = sequence(7)
    rest = [sequence(i) for i in range(16) if i != 7]
    loc('#regenSequence7').click()
    assert patch(7) == bass and sequence(7) != prior
    assert [sequence(i) for i in range(16) if i != 7] == rest
    loc('#partSource15').select_option('unused')
    loc('#regenBoth15').click()
    assert js("song.tracks[15].unused && song.sections.every(s=>!s.tracks.includes(15)&&!s.notes[15].length)")
    assert patch(7) == bass and patch(0) == kick
    assert js("!mock.writes.length && !mock.reads.length")

    loc('#fastVerify').check()
    snapshot = js('JSON.stringify(song)')
    js('mock.allow=true')
    loc('#quickUpload').click()
    wait("document.getElementById('operationStatus').textContent.includes('Verified 6/6')", timeout=30000)
    assert js('mock.writes') == list(range(16,22))
    assert js('mock.reads') == list(range(16,22))*2
    assert js('JSON.stringify(song)') == snapshot
    assert js("""[...mock.patterns.entries()].every(([slot,p])=>{
      const u=ForgeNative.readVoice(p,7), c=ForgeNative.readCompressor(p);
      return u.enabled && u.amount===2 && u.allocation===2 && u.spread===19 &&
       song.tracks[7].presetBytes.every((x,i)=>p[89148+7*359+i]===x) &&
       new DataView(p.buffer).getUint32(88804)===song.bpm*120 && c.mix!==17 && !c.levels[15] &&
       !ForgeNative.readVoice(p,15).enabled && !ForgeNative.readVoice(p,15).allocation &&
       Array.from({length:128},(_,j)=>j).every(j=>!(p[5+15*1187+j*2]&1)) &&
       ForgeNative.verify(p,ForgeNative.build(mock.pattern(slot),ForgeLibrary.makeKit(mock.pattern(slot),song),song,slot-16,slot));
    })""")
    # Reopen the exact local snapshot without depending on a hardware capture.
    js('mock.allow=false')
    loc('#file').set_input_files({'name': 'hybrid.json', 'mimeType': 'application/json', 'buffer': snapshot.encode()})
    wait("!document.getElementById('file').files.length")
    assert loc('#status').inner_text()=='Song loaded.',loc('#status').inner_text()
    assert loc('#soundSource').input_value()=='hybrid' and loc('#partSource7').input_value()=='pattern'
    assert loc('#partTrack7').input_value()=='4' and loc('#partSlot7').input_value()=='H15'
    assert loc('#partSource15').input_value()=='unused' and js('JSON.stringify(song)')==snapshot
    assert not loc('#keepSound7').is_checked()
    assert js('mock.writes.length')==6
    assert not errors, errors
    print('PASS automatic From Scratch selection, selective FM Tone rerolls, Preserve current, offline retention, reconnect, offline scratch draft and binding, protected source, hybrid T04 to T08, locks, unused T16 and six exact simulated uploads.')
    browser.close()
