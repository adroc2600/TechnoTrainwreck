from pathlib import Path
import re,json,sys,os,shutil
p=Path(__file__).resolve().parent
fixture_path=sys.argv[1] if len(sys.argv)>1 else os.environ.get('TRAINWRECK_LIBRARY_JSON')
if not fixture_path:
    print('SKIP: Supply a local exported library JSON path or TRAINWRECK_LIBRARY_JSON.'); sys.exit(0)
from playwright.sync_api import sync_playwright
lib=json.loads(Path(fixture_path).read_text())['presets']
fixture=[x for x in lib if x[7]==3]
html=p.joinpath('index.html').read_text()
for src in re.findall(r'<script src="([^"]+)"></script>',html):
    name=src.split('?')[0]
    code='' if name=='personal-library.js' and not p.joinpath(name).exists() else p.joinpath(name).read_text()
    if name=='native.js': code+='''
;window.mock={reads:0,writes:0,files:new Map(),patterns:new Map(),fail:false};
let out={id:'out',name:'Digitone II',state:'connected',open:async()=>{},send:()=>{},clear:()=>{}},inp={id:'in',name:'Digitone II',state:'connected',open:async()=>{}};
Object.defineProperty(navigator,'requestMIDIAccess',{value:async()=>({inputs:new Map([['in',inp]]),outputs:new Map([['out',out]])})});
Object.defineProperty(window,'showDirectoryPicker',{value:async()=>({name:'test backup',getFileHandle:async(name)=>({createWritable:async()=>({write:async b=>mock.files.set(name,new Uint8Array(b)),close:async()=>{}}),getFile:async()=>({arrayBuffer:async()=>mock.files.get(name).slice().buffer})})})});
ForgeNative.Device.prototype.identity=async()=>({version:'1.12',build:'0062'});
ForgeNative.Device.prototype.read=async function(slot){mock.reads++;let b=mock.patterns.get(slot);if(!b){b=new Uint8Array(99840);let v=new DataView(b.buffer);v.setUint32(0,4);v.setUint32(89088,0xbeefbace);v.setUint32(89092,4);b[88816]=slot;b.fill(255,18996,68148);for(let j=68148;j<88788;j+=258)b[j]=b[j+1]=255;if(window.fixture)for(let i=0;i<16;i++)b.set(fixture[(slot*16+i)%fixture.length],89148+i*359)}return {payload:b.slice(),raw:ForgeNative.frame(80,slot,b)}};
ForgeNative.Device.prototype.write=async function(slot,b){if(mock.fail)throw Error("Simulated read-back failure");mock.writes++;mock.patterns.set(slot,b.slice());return this.read(slot)};
'''
    html=html.replace(f'<script src="{src}"></script>', '<script>'+code.replace('</script>','<\\/script>')+'</script>')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('TRAINWRECK_CHROMIUM') or shutil.which('chromium') or None,args=['--no-sandbox'])
 for cached in [True,False]:
  page=b.new_page(accept_downloads=True);errors=[];dialogs=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
  data={'forge-library-v1':json.dumps(lib)} if cached else {}
  pre='<script>const storage='+json.dumps(data)+';Object.defineProperty(window,"localStorage",{value:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v}});window.fixture='+json.dumps(fixture)+';</script>'
  page.set_content(pre+html,wait_until='load',timeout=90000)
  if not cached:
   # Library reads are deferred until generation needs a missing sound.
   page.wait_for_function("document.querySelector('#autoScanState').textContent.includes('scan starts on Generate') && !document.querySelector('#generate').disabled")
   assert page.evaluate('mock.reads===0 && mock.writes===0')
   page.locator('#generate').click()
  page.wait_for_function("/Automatic scan complete|Compatible library ready/.test(document.querySelector('#autoScanState').textContent) && !document.querySelector('#generate').disabled",timeout=90000)
  print('cached',cached,page.locator('#autoScanState').inner_text(),page.locator('#libraryState').inner_text(),page.evaluate('mock.reads'),flush=True)
  assert page.locator('#legacyMigration').count()==0
  assert page.evaluate('song.tracks.map(t=>t.name)')==['Kick','Clap','Closed hat','Open hat','Percussion','Metallic','Extra percussion','Bass','Rumble','Chord stab','Lead','Atmosphere','Arpeggio','Drone','Rhythmic texture','Transition FX']
  assert page.evaluate('song.sidechain.tracks')==list(range(7,16))
  assert page.locator('#duckT8').is_checked() and not page.locator('#duckT1').is_checked()
  page.locator('#scLow').click(); assert page.evaluate('song.sidechain.tracks')==[7,8]
  page.locator('#scMusic').click(); assert page.evaluate('song.sidechain.tracks')==list(range(7,16))
  assert not dialogs
  assert page.locator('#nativepanel,#nativeSend,#repeatContinue,#repeatUpload,#detail').count()==0
  assert page.locator('#uploadQuick #nativeAuto,#uploadQuick #backupFolder').count()==2
  assert not page.locator('#autoGuide').is_checked()
  assert page.locator('#recipeList details').count()==16
  assert page.evaluate("!ForgeReport.make(song).includes('Parameter record index') && !ForgeReport.make(song).includes('Raw 16-bit word')")
  page.locator('#grid .name').first.click();assert page.locator('#recipeList details').first.evaluate('(el)=>el.open')
  if cached:
   assert page.evaluate('mock.reads')==0
   assert page.evaluate('song.tracks.every(t=>t.presetBytes && t.presetVersion===3)')
   assert page.locator('#nativeBeta,#nativeConsent').count()==0;assert not page.locator('#quickUpload').is_disabled();assert not page.locator('#autoGuide').is_checked();page.locator('#nativeAuto').check()
   page.locator('#generate').click();page.wait_for_function('mock.writes===6 && !document.querySelector("#generate").disabled',timeout=90000)
   seed=page.locator('#seed').inner_text();assert page.locator('#nativeAuto').is_checked()
   before=page.evaluate('mock.reads');page.locator('#soundSource').select_option('library');assert page.evaluate('mock.reads')==before
   page.wait_for_function("document.querySelector('#autoScanState').textContent.includes('cached; no scan')")
   page.locator('#generate').click();page.wait_for_function('mock.writes===12 && !document.querySelector("#generate").disabled',timeout=90000)
   assert page.locator('#seed').inner_text()!=seed;assert page.locator('#nativeAuto').is_checked();assert len(dialogs)==0
   assert page.evaluate("song.designMethod==='preserved-techno'")
   before=page.evaluate('mock.reads');page.locator('#soundSource').select_option('designed');assert page.evaluate('mock.reads')==before
   assert 'Ready to upload' in page.locator('#uploadReady').inner_text()
   assert page.evaluate('ForgeNative.readSidechain(mock.patterns.get(1)).tracks')==list(range(7,16))
   assert page.evaluate('song.tracks[8].presetSelection.role')=='rumble'
   page.locator('#nativeAuto').uncheck();page.locator('#generate').click();page.wait_for_function('!document.querySelector("#generate").disabled && document.querySelector("#uploadReady").textContent.includes("Ready to upload")',timeout=90000)
   manual_seed=page.evaluate('song.seed');page.locator('#quickUpload').click();page.wait_for_function('mock.writes===18 && !document.querySelector("#generate").disabled',timeout=90000)
   assert page.evaluate('song.seed')==manual_seed;assert page.evaluate('mock.files.size')==0;print('Two consecutive auto uploads + manual third without backups',flush=True)
   page.locator('#generate').click();assert page.evaluate('mock.writes')==18
   page.evaluate('mock.fail=true');page.locator('#quickUpload').click();page.wait_for_function('document.querySelector("#uploadReady").textContent.includes("previous write")');assert page.locator('#quickUpload').inner_text()=='Recover blocked upload (read only)';assert not page.locator('#recoverUpload').is_disabled()
   assert page.locator('#quickUpload').inner_text()=='Recover blocked upload (read only)';assert not page.locator('#nativeRecover').is_disabled();assert not page.locator('#quickMismatch').is_disabled();page.evaluate('mock.fail=false');page.locator('#quickUpload').click();page.wait_for_function('document.querySelector("#operationStatus").textContent.includes("Recovery checks passed")');assert not page.locator('#nativeAuto').is_checked();assert page.evaluate('mock.writes')==18
   page.locator('#quickUpload').click();page.wait_for_function('mock.writes===24 && !document.querySelector("#generate").disabled',timeout=90000)
   assert page.evaluate('mock.files.size')==0;print('Simulated failure latched; read-only recovery; fourth upload passed without backups',flush=True)
   page.locator('#backupFolder').click();page.locator('#generate').click();page.locator('#quickUpload').click();page.wait_for_function('mock.writes===30 && !document.querySelector("#generate").disabled',timeout=90000);assert page.evaluate('mock.files.size')==14;print('Optional verified backups: 14 files',flush=True)
  else: assert page.evaluate('mock.reads')==128
  assert not errors,errors
  page.close()
 b.close()
