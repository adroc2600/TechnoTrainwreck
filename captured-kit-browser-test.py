"""Inline WebKit UI regression, synthetic MIDI transport. No physical writes."""
from pathlib import Path
import re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
html=(root/'index.html').read_text()
mock='''
window.mock={reads:[],writes:0};
const inp={id:'in',name:'Digitone II',state:'connected',open:async()=>{}};
const out={id:'out',name:'Digitone II',state:'connected',open:async()=>{},send:()=>{},clear:()=>{}};
Object.defineProperty(navigator,'requestMIDIAccess',{value:async()=>({inputs:new Map([['in',inp]]),outputs:new Map([['out',out]])})});
ForgeNative.Device.prototype.identity=async()=>({version:'1.12',build:'0062'});
ForgeNative.Device.prototype.read=async function(slot){mock.reads.push(slot);let p=new Uint8Array(99840),v=new DataView(p.buffer);v.setUint32(0,4);v.setUint32(89088,0xbeefbace);v.setUint32(89092,4);p[88816]=slot;p.fill(255,18996,68148);for(let j=68148;j<88788;j+=258)p[j]=p[j+1]=255;for(let i=0;i<16;i++){let o=89148+i*359;v.setUint32(o,0xbeefbace);v.setUint32(o+4,3);p.set(new TextEncoder().encode(i===0?'TF 01 KICK':i===1?'INIT':'CUSTOM '+i),o+12);p[o+244]=i%4;v.setUint32(o+355,0xbacef00c);v.setUint16(89088+28+i*2,80-i,true)}return {payload:p,raw:ForgeNative.frame(80,slot,p)}};
ForgeNative.Device.prototype.write=async()=>{mock.writes++;throw Error('Unexpected write')};
'''
# Select captured mode prior to initial MIDI detection to test no automatic library scan.
def inline(m):
    name=m[1].split('?')[0];code=(root/name).read_text()
    if name=='native.js':code+=mock
    if name=='native-ui.js':code="document.getElementById('soundSource').value='captured';\n"+code
    return '<script>'+code.replace('</script>','<\\/script>')+'</script>'
html=re.sub(r'<script src="([^"]+)"></script>',inline,html)
pre='''<script>window.testStore={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>testStore[k]||null,setItem:(k,v)=>testStore[k]=v}});</script>'''
with sync_playwright() as pw:
    b=pw.webkit.launch()
    page=b.new_page(offline=True, service_workers='block'); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.set_content(pre+html,wait_until='load');page.wait_for_function("document.querySelector('#nativeIdentity').textContent.includes('DNII 1.12') && !document.querySelector('#applySource').disabled")
    assert page.evaluate('mock.reads.length')==0
    assert not page.locator('#nativeAuto').is_disabled()
    # Commit the input change before WebKit targets the newly enabled button.
    page.locator('#kitSlot').fill('B07');page.locator('#kitSlot').blur();page.locator('#generate').click()
    page.wait_for_function("document.querySelector('#operationStatus').textContent.includes('Captured B07') && !document.querySelector('#generate').disabled")
    assert page.evaluate('mock.reads')==[22]
    assert page.evaluate('mock.writes')==0
    assert page.evaluate("song.soundSource==='captured' && song.capturedSource.slot==='B07' && song.tracks[0].presetName==='TF 01 KICK' && song.tracks[1].presetName==='INIT'")
    assert not page.locator('#nativeAuto').is_disabled()
    before=page.evaluate('JSON.stringify(song.tracks.map(t=>t.presetBytes))');seed=page.evaluate('song.seed')
    page.locator('#generate').click();page.wait_for_function('song.seed!=='+str(seed))
    assert page.evaluate('JSON.stringify(song.tracks.map(t=>t.presetBytes))')==before
    assert page.evaluate('mock.reads')==[22]
    assert page.evaluate('mock.writes')==0
    genre=page.locator('#genre').input_value();newgenre=page.locator('#genre option').evaluate_all('(els)=>els.map(e=>e.value).find(v=>v!=='+repr(genre)+')')
    page.locator('#genre').select_option(newgenre);page.locator('#quickUpload').click()
    assert 'Choose a saved source pattern' in page.locator('#operationStatus').inner_text()
    page.locator('#genre').select_option(genre);assert page.evaluate("song.soundSource==='captured' && song.genre==="+repr(genre))
    assert page.evaluate('JSON.stringify(song.tracks.map(t=>t.presetBytes))')==before
    assert page.evaluate('mock.reads')==[22] and page.evaluate('mock.writes')==0
    page.locator('#kitSlot').fill('A01');page.locator('#kitSlot').blur();page.locator('#generate').click();page.wait_for_function("song.capturedSource?.slot==='A01'");page.locator('#quickUpload').click();assert 'outside the source' in page.locator('#operationStatus').inner_text();assert page.evaluate('mock.writes')==0
    page.locator('#kitSlot').fill('B08');page.locator('#kitSlot').blur();page.locator('#generate').click();page.wait_for_function("song.capturedSource?.slot==='B08'");assert page.evaluate('mock.reads')==[22,0,23]
    page.locator('#applySource').click();page.wait_for_function('mock.reads.length===4 && !document.querySelector("#generate").disabled');assert page.evaluate('mock.reads')==[22,0,23,23]
    page.locator('#scMakeup').evaluate("e=>{e.value=24;e.dispatchEvent(new Event('input'))}");assert page.evaluate('song.sidechain.makeup')==24
    assert not errors,errors
    print('PASS: no scan, automatic one-slot capture, local assignment, fixed sounds and new seed, missing genre blocks upload, saved kit restored, zero writes')
    b.close()
