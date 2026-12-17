# Techno Trainwreck 1.3.4

**Every disaster is a learning opportunity.**

Extract **TechnoTrainWreck.zip** with its complete folder structure. Keep the **Resources** folder beside the scripts. Open **index.html** in desktop Chrome or Edge. You can generate and study a draft offline. Leave automatic upload off while exploring. Native sounds need a compatible source and device operations require your consent. See [the hardware warning](#important-hardware-warning) before connecting.

## New in 1.3.4

**Read the length of each note in the sequencer.** The block marks the attack. The stripe below shows how long the gate stays open. Blue marks chords, a second stripe shows overlap, and a white edge means the gate crosses the visible boundary. Hover over the attack for the encoded LEN. The HTML guide shows the same values. The bars follow the grid, with swing and microtiming shown separately.

**On the Digitone II**, enter Grid Recording, press a placed **TRIG + NOTE EDIT**, select a note and read **LEN**. The track default can still read 1/16. Play the pattern to hear the durations. The NOTE EDIT preview with FUNC + YES ignores LEN and TIME. With a fixed AHD hold, the amplifier ignores note-off, so a short percussion gate can still produce a long tail.

To hear the new phrasing, use **Generate new song** or **Sequence** on an unlocked row. Loading a saved song or changing only a sound keeps the written lengths. Fresh From Scratch chord and lead sounds in selected styles also use revised sustain and release settings. Kept sounds stay intact.

- In **Acid Techno**, compare the detached accents that have room to ring with the linked T08 pitches. In **Detroit**, listen for T10 chords holding longer in the break and leaving gaps before T08 returns.
- In **Melodic** and **Progressive Techno**, listen for single pitches briefly overlapping on T11 in an answering bar. A long release, fixed AHD hold or T13 arpeggio entrance can prevent the overlap.
- In **Dub Techno**, the bass can hold toward the next kick while the short chord leaves room for the delay.

The preview and diagrams use pattern time for LEN. A quarter note spans four steps at 1×, two at ½× and eight at 2×. This follows the [SYXGRID H147 emulator observations](https://github.com/xrcstrecords/syxgrid-digitone-ii/blob/52b018fdf9fbc54a457ea7017241a96af6b6ea30/sysex-visualiser.html#L14156-L14161). Physical confirmation at other track speeds is pending. The [community length map](https://github.com/xrcstrecords/syxgrid-digitone-ii/blob/52b018fdf9fbc54a457ea7017241a96af6b6ea30/sysexmap/mappings.json#L268-L276) reports independent timing measurements for six divisions from 1/128 through 1/4. Other displayed durations use the existing table.

## New in 1.3.3

**From Scratch changes the unlocked sounds.** To audition a new bass on the same phrase, select **Keep all**, uncheck **T08**, then choose **Apply unlocked sounds**. The other 15 sound records stay intact. If the row says **Preserve current**, switch it to **Follow global**. The row buttons **Sound** and **Both** affect just that row. **Generate new song** also rewrites unlocked sequences.

Expand **Current sound palette / changed tracks** to see which tracks changed. When rerolling a native scratch sound on the same machine, the palette shows a changed control and its previous and new values in coarse steps. A + or − after the track number in a patch name marks a higher or lower setting of a synthesis control relative to that recipe's starting point. The sign says nothing about loudness. Leave automatic upload off to review changes locally. A physical listening check requires a separate upload.

## New in 1.3.2

**Keyboard Setup follows the current song on native upload.** For example, choose F♯ and Natural minor, then generate. The six patterns will use ROOT F♯ and SCALE Aeolian (Minor). If the keyboard octave is 5, look for F♯5. The original octave, mode, chord memory and independent per-track or per-pattern choices in CONFIG stay intact. An existing pattern on the instrument only changes when you upload to it. A saved song with the resolved key can be uploaded again without regenerating.

| Song scale | Native upload |
| --- | --- |
| Natural minor, Major | Set ROOT and SCALE to the song key. The device names the scales Aeolian (Minor) and Ionian (Major). |
| Dorian, Phrygian, Mixolydian, Chromatic | Set ROOT and the matching SCALE. |
| Remaining app scales | Set ROOT and retain the destination SCALE. The scale is written into the notes, but the native scale code lacks independent measurements. |

For live input, press **FUNC + KEYBOARD**. Use encoder F for ROOT and G for SCALE. Hold FUNC for CONFIG to check which settings apply per track. The app displays the panel name for scales that need manual selection. For Minor sixth pentatonic, use Chromatic and follow the written pitches. Keyboard Setup affects note entry. Changing a dropdown alone leaves the current composition intact, and keeping a sequence preserves its key.

**Inspect selected bank** reads the stored keyboard settings for each pattern. The HTML guide distinguishes local encoding from a matched upload snapshot. The app leaves both settings intact for older songs without a usable key. Hardware listening and verification on your unit remain pending.

## New in 1.3.1

Selecting **From Scratch** starts sound preparation immediately. One ordinary blank pattern with matching FM Tone records is enough to build all 16 voices. You can skip manual machine setup. The sound panel and guide identify which parts use FM Tone alternatives.

## New in 1.3.0

Choose **Root note** and **Musical scale**, then click **Generate new song**. Auto picks a seeded root and weights scales by genre. The 15 choices include Chromatic, Phrygian dominant, whole-half Diminished and Minor sixth pentatonic. Generated bass, chords, lead, atmosphere, T13 and drone share the pitch collection. Drums keep their own tuning. Keeping a sequence also keeps the existing key so new parts fit around it.

### Listen for the rhythm

The 21 styles now shape when a trig lands and how long its gate stays open separately. Listen for short hat runs, delayed pickups, rests before a return and sustained notes across the beat. A fixed drum envelope can still ring after a short gate. Triplet and fast hat turns use timed trigs. No new retrig or conditional-trig fields are programmed.

| Try this in a fresh song | Compare in the guide |
|---|---|
| Dub Techno, Groove | The longer T08 note after a kick and the space left around T10 delay repeats |
| Hypnotic Techno, Peak | When the phrase fits, T05 repeats a 15-step cell against the kick before the master reset |
| Hard Techno, Schranz or Industrial, Peak at 75% or higher | A sparse T07 part can run at 2× speed while the main groove stays at 1× |
| Ambient or Ethereal | A suitable T12 or T14 phrase uses half as many steps at ½× speed, keeping its entrances aligned |

Track speed changes the duration of each local step. The musical scale determines which pitches to use. The guide shows local track lengths, speeds and repeats against the master. A full-length 1× track remains appropriate for many parts. Per-track patterns use CHANGE off and reset at the section boundary. The [public timing captures](https://github.com/emnyeca/digitone-syx-toolkit/blob/main/docs/hardware-validation/per-track-scale-mode-native-sysex-validation-2026-05.md) cover pattern layout 3. Check non-default speeds and resets on the instrument, especially on layout 4 (OS 1.12).

**T13** can play a native arpeggio from held chords when the phrase, available gate time, surrounding attacks and estimated voice demand leave room. Generated settings use UP, DOWN or CYCL, an eighth- or sixteenth-note rate, one octave and 16 active steps with zero offsets. The source pitches provide the movement. T13 can also give a written melodic reply, play chords or sit out. Check the guide for the effective role and programmed settings. Where the order can be derived, the guide illustrates a cycle. MIDI preview plays the input notes. Neither preview nor the diagram confirms the audible result.

## Sound generation

**Preset Library** remains the default. Choose Preserve original sound, Subtle genre edits or Genre redesign under **Imported sounds**. Redesign in the standard library workflow uses the existing native-seeded designer. Specific saved sounds always keep their synthesis machine. The sound-only buttons leave the current notes in place, except when explicitly clearing an unused track.

**From Scratch** works without an installed preset library. Select it to change unlocked sounds while keeping the current notes. If you also changed the genre, select **Generate new song** to compose in that genre. Hybrid rows prepare available sounds on selection and wait for **Sound**, **Both** or **Generate** before changing the song.

1. The app checks its browser cache for matching sound records. If needed, it reads patterns on a supported Digitone II, starting at H16 and skipping the six upload destinations. Discovery never writes or resets the device. Keep automatic uploads off for a read-only session.
2. Each sound starts from a separate copy of a compatible record. The app prefers the requested machine when available. It stops searching as soon as it has the required records or a usable FM Tone baseline. If FM Drum, Wavetone or Swarmer is missing, a separate FM Tone design handles that part. Expect a different timbre, especially on kicks, hats and Acid T08. The per-track recipe identifies the preferred and actual machine.
3. Without usable records the song stays a draft and upload is blocked. Reconnecting can complete a pending scratch draft while retaining its notes and mixer. A selective change, including Generate with some sounds kept, leaves the previous song in place if a ready sound would lose its native record. A locked sound cannot switch machines automatically.
4. **Advanced · sound cache and import** is optional. Use it to supply an existing known initialization dump, bind a draft or forget cached records. Bound songs keep their own sound data.

Automatic discovery checks for unnamed, empty patterns with independent kits, 16 audio tracks, numbered default names and matching shared controls. Each accepted machine needs at least two tracks with identical records apart from the name. These checks can reject inconsistent edits, but an edited kit copied with matching names and settings can still look initialized. They cannot certify factory provenance. Use **Forget defaults** if the source is in doubt. Read-back and listening on physical hardware remain unverified for 1.3.1.

**Saved DN2 Pattern** can recall the existing ordered genre kit with its levels and mapped returns. This option starts checked for whole-kit recall. Turn it off for sound-only imports. Use **Read source only** or **Import pattern .syx** for individual transfers. Recapture after changing device projects, even if the slot name is the same. Presets, song JSON, dumps, backups and reports may contain private material.

**Hybrid** starts with scratch as the default. Choose another default or change any row under **Track sources and sequence locks**. Read or import each saved source before selecting its slot and physical track. For example, select Saved DN2 Pattern on T08, enter H15, choose From T04 and press Sound. This applies the base sound and mapped voice setup to the T08 sequence. Pattern locks, sound locks, tempo, master processing and the original source sequence stay out of the transfer.

| Goal | Action |
|---|---|
| Keep the patch and rewrite notes | Press Sequence on its row. Keep Sound also protects it on Generate. |
| Keep the notes and change tone | Press Sound. Keep sequence also protects those events on Generate. |
| Replace both parts | Press Both with both locks clear. |
| Keep both parts | Check Keep Sound and Keep sequence. Keep the current bar length. |
| Remove a part | Release locks, choose Unused and press Both. The track receives zero level, no notes, no lock lanes and no voice reservation. |

Track numbers are physical, with T01 kick, T08 bass, T09 rumble and optional native ARP on T13. A fixed-size native kit still needs a sound record in silent slots. The app uses an inert carrier there. Re-enable a part with a source and Both. Opening a saved song clears the session checkboxes. Source selections and the actual patches travel in the song.

Export the **Full Educational Masterclass** to compare starting and final mapped settings, identify preserved controls, see the actual written trigs and try listening exercises. Values in study drafts are proposed. The app can compare serialized data with read-back only after an authorized upload. Unknown panel choices and the sound of the result still need checking on the instrument.

## New in 1.1.0

Fresh compositions use 21 style profiles. Listen for quieter hat strikes against the foreground and stronger answers in the gaps. Some styles change the build ending, shorten supporting bass notes and trim upper percussion. At high tempos, selected native designs also shorten their drum and bass decays. Existing songs keep their written events. The app retains the established six-pattern, 16-track layout.

Open **Listening checks** above the track recipes to see how the current arrangement lines up with the selected style. An intentional edit or mute can trigger a prompt. These checks cannot judge the sound of a preset or the playback volume.

### Choose a guide

Select **Guide depth** and click **Export illustrated HTML guide**. This reads the current song and track mutes without generating a new song or initiating hardware activity. **Save HTML guide on generation** starts off. The full guide is the default depth when you request a guide.

| Depth | Use |
|---|---|
| Quick Reference | Take a track list, important controls, six slots and effective mixer and effects values to the device. |
| Detailed Production Guide | Compare rhythms, voicings, patch choices, arrangement, modulation, transitions and selected exercises. |
| Full Educational Masterclass | Work through all 23 chapters with event-by-event notation, theory, diagrams, live practice and patch labs. |

For Acid, start in chapter 7 and compare a short attack with a linked pair. Follow its cutoff values in chapters 12 and 14. For Detroit, follow T08 against T10. For Dub, trace the T10 send and the shared return separately. Open the technical details you need or choose **Expand all** before printing. A full guide can be long. The source links are optional reading. No online assets are needed to read the guide.

The guide distinguishes the current composition, retained controls, a software-checked serialization and a verified upload snapshot. Unmapped settings require the original sound. Keep your matching JSON and backup private. Later hardware edits cannot be detected by a saved guide. The timeline is a manual performance plan. Upload still targets individual patterns.

See [CHANGELOG.md](CHANGELOG.md) for this edition. Earlier release notes follow for context.

## 1.0.8 — Listening build for all 21 styles

Generate a **new composition** to hear the changes. Loading a saved song preserves its notes, and replacing a sound keeps its rhythm. In the HTML guide, compare the Groove table with the pattern grid and the active mixer levels.

For the 19 styles updated after Detroit, start with the kick, the low part and the foreground listed below. T13 is reserved for a written arpeggio or a held input to the native arpeggiator. Many arrangements leave it empty.

| Foreground | Styles | What to listen for |
|---|---|---|
| T05 percussion | Hardgroove, Schranz, Tribal | Contrast between the main hit and T07 replies |
| T06 metallic | Industrial | Short strikes and a gap at the end of the phrase |
| T10 chord stab | Hard, Dub, Breakbeat, Peak Time | Different spacing, chord lengths and returns |
| T11 lead | Classic, Hypnotic, Minimal, Melodic, Bleep, Deep, Electro, Dark, Progressive | A written riff whose register and rhythm survive chord processing |
| T12 atmosphere | Ambient, Ethereal | Attack, sustain and the upper note through the pattern change |

Hard, Industrial, Schranz and Dark favor T09. Peak Time can instead use pitched bass. If an automatic tail lacks a suitable source, the new arrangement switches to T08. Personal kit sounds and manual choices retain their source records. Check the guide for actual levels, sends and active parts.

**To compare modulation**, save the song JSON, then use the numbered comparison button for an eligible generated foreground sound. Load that download to hear six copies of Groove at 0%, 25%, 50%, 75%, 100% and 0%. At zero the underlying accents remain. Compare 01 with 05 at the same monitoring level, then check the intermediate steps and 06. Reload your original JSON to restore the arrangement. Comparison files contain preset data, omit temporary mutes and stay local. The comparison button does not upload anything.

## 1.0.8 — Detroit Techno listening build

Generate a fresh **Detroit** composition to hear the new parts. Try four bars at 138 BPM. In Groove, listen for T05 rim hits in the gaps between the pitched T08 bass and the T10 key stabs. The second bar moves the reply. Breakdown drops the kick and bass, Build changes the accents, and Peak brings the full phrase back. T09 stays idle. Some songs feature T13 in Build and Peak. The guide distinguishes native ARP input from written notes.

**Compare the same Groove at five modulation settings**

1. Use generated native sounds and an editable T10 cutoff. Save the original song JSON.
2. Choose **Save T10 comparison JSON**, then open the download with **Load song JSON**. Saving leaves the current song alone and sends nothing to the device. Both JSON files contain preset data. Keep them private.
3. Compare 01 and 05, then 02 through 04. T10 velocity and cutoff locks vary while the kit, rhythm and other parts stay fixed. The six slots use 0%, 25%, 50%, 75%, 100% and a repeat of 0%. Use 06 to check the starting sound again. Reload the original JSON to return to the arrangement.

The export excludes temporary mutes. Manual, kept, converted and protected key sounds can limit the comparison. The HTML guide lists active notes, chord intervals, routing and lock counts. Actual levels and timing still need a hardware listening check.

## 1.0.8 — Acid Techno listening build

The latest generated arrangement uses a shorter, quieter kick and more drive on the supporting parts. Listen for T15 metal strikes between the bass notes, T10 fifth stabs, T11 answers and a filtered rise into Peak. A new composition is required to hear the new arrangement. Existing song files keep their written notes.

**Compare modulation on one Groove**

1. Generate Acid Techno from native sound templates with an unedited T08 Wavetone. Save the original song JSON first so you can return to it.
2. Click **Save T08 comparison JSON**. The download leaves your song unchanged and sends nothing to the device. Keep the file private because it includes preset data.
3. Open the download with **Load song JSON**. The six patterns repeat Groove at 0%, 25%, 50%, 75%, 100% and 0%. Compare patterns 01 and 05 first. Use 06 to check the return to the starting depth.

Each slot uses the same patch and filter envelope. T08 velocity and cutoff locks change. The comparison uses the base kit effects because it omits the Outro. Normal generation also changes filter envelope amount and decay. Temporary mutes are excluded from saved songs.

Generate a new **Acid Techno** song in generated sound mode. A compatible Wavetone source gives T08 a resonant bass phrase with alternating replies, linked gates and a changing filter contour. At 0% modulation, velocity and two brightness levels still articulate the rhythm. Increase complexity for a wider sweep and shorter, stronger filter envelope. Mono legato and legato-only glide are programmed on this generated voice. Their audible behavior still needs a Digitone II check.

Listen for the kick-following **T09 rumble in the Outro**. T08 rests there. The automatic tail needs a suitable low FM Drum source. Muting T09 or deleting its last trig removes the automatic tail effect settings. T13 may play a native arpeggio from held chord inputs at 50% complexity or above. The guide lists the actual inputs, preset modes, mixer levels and routing for the current song.

Loading a saved song or changing sounds keeps the written arrangement. Choose a single preset to replace just its track. Manual and captured sounds retain their own settings, so the generated glide or tail may be absent. Run `node acid-phase1-test.js` for the offline synthetic regression matrix.

## 1.0.8 — T13 arpeggio consistency

New compositions use T13 for optional arpeggios, with either held diatonic chords feeding the native arpeggiator or explicit chord-tone sequences. Genres that do not need arpeggios may leave T13 empty. Automatically programmed native ARP is restricted to T13; auto-selected existing presets prefer ARP-off outside T13 if available. Existing/captured records and kept or manually selected sounds are not forcibly rewritten. Rerolls preserve the composition, so replacing a native-ARP patch with an ARP-off sound can produce held chords until a new composition is generated. The guide now displays per-pattern T13 activity, actual preset ARP mode, unison, and written pitches/trig order, and explicitly distinguishes single-pitch pulses from arpeggios. It describes encoded intent, not independently observed hardware panel values. No new native mappings or upload verification changes. Generate a new song for the new arrangement behavior.

## 1.0.7 — Sound-change controls and variation

During a user-requested reroll or automatic-source switch, saved role overrides on unchecked tracks are released for the current genre and firmware. Keep Sound is the authoritative lock. Selecting a specific preset applies it and checks Keep Sound; unchecking it releases its override. Change all releases all current-genre overrides. Reset all overrides to Auto clears saved choices without changing Keep Sound checkboxes. Captured kit mode remains a read of the selected saved sounds, not random selection.

Library selection now searches a wider set of role-appropriate candidates, prefers different synthesis data and favors FM Drum kick seeds in generated mode. Generated melodic voices use more distinct filter, envelope, modulation and drive settings. A bounded reroll search favors changing more actual parameter records. The status distinguishes changed records from changed sound-control data and identifies unchanged tracks. Limited libraries and deliberately constrained voices can still limit differences. Parameter differences are not an audio measurement. Native layout and upload verification are unchanged.

## 1.0.6 — Unison read-back hotfix

21 playable style profiles: the original eight plus Acid Techno, Ambient Techno, Bleep Techno, Breakbeat Techno, Deep Techno, Electro-Techno, Hardgroove, Schranz, Tribal Techno, Dark Techno, Peak Time Techno, Progressive Techno, Ethereal Techno. These profiles share reliable native synthesis mappings but differ in composition, groove, tone targets and educational context. Dark, Peak Time, Progressive and Ethereal are stylistic labels rather than strictly bounded genres; Berlin is a scene. Acid includes a dedicated foreground sequence and native-seeded resonance/envelope/filter-lock treatment; check the selected sound’s mono legato and portamento settings for glides. No hardware audition or TB-303 circuit emulation is claimed. See `GENRE-RESEARCH.md`.

## About Techno Trainwreck

**Every disaster is a learning opportunity.**

An unofficial, experimental techno generator and educational sound-design lab for the Elektron Digitone II (DT2).

**Current version:** 1.3.4 · **Platform:** desktop Chromium-based browser (optional macOS launcher) · **Status:** experimental, AI-assisted development

> Bad techno is not necessarily a bad lesson. The goal is to learn how to make techno, not to have an algorithm make good techno for you.

## 1.0.8 — Unison read-back hotfix

A real OS 1.12 build 0062 A01 failure report showed exactly 16 mismatches against the intended payload: the device changed the disabled-unison amount byte from 0x80 to 0x81 on every track. Unison remains off, but its stored amount must be at least two. The writer now encodes that minimum before sending; the strict full-payload comparison and recovery lock are unchanged. Enabled two-voice unison retains its prior encoding (0x01). The enabled case still requires hardware validation. The diagnostic download button is visible in the production upload section.

If an earlier upload is blocked, stop playback, park outside the destination bank, review backups and run the read-only recovery in the same browser context before explicitly uploading a new song. Do not clear browser storage to bypass recovery.

Run `node unison-readback-test.js` for the sanitized regression and optionally pass a path to a private mismatch JSON to replay its actual frames locally. No user dump is bundled.

## 1.0.5 — Startup packaging hotfix

The harmony implementation is now bundled into `engine.js`, eliminating a separate browser script dependency. All other 1.0.4 features are retained. If updating through GitHub, commit all changed and new files and hard-refresh after deployment.

## 1.0.4 — Harmony & native performance

- New compositions choose a seeded, genre-compatible scale (natural minor, Dorian, Phrygian, Locrian, harmonic minor or Mixolydian). All pitched tracks share the selected scale; the dedicated acid bass retains its root, fifth, octave and slide logic. The app displays the key and scale. As of 1.3.2 the app also sets supported Keyboard Setup fields. Chord Memory remains unchanged.
- Chord events vary between diatonic triads, sevenths, suspended, fifth/open and add9 voicings, with inversions where appropriate. The HTML guide identifies the actual notes, chord families, reasons, and relevant scale degrees, and includes practical ARP/unison exercises.
- In generated mode, selected active T13 Arpeggio tracks receive native ARP settings with held chord trigs, a randomized UP/DOWN/CYCL direction and 1/8 or 1/16 rate. Other tracks retain their normal rhythms. Single-note lead/pluck/drone tracks may receive two-voice unison with modest spread; at most one newly selected track per song to limit voice stealing. Bass, rumble, drums and the acid voice do not receive generated unison. ARP and unison are not forced into every genre or seed.
- Existing presets are not rewritten. Normal preset-mode uploads use dynamic allocation and unison off unless retained via a sound lock. Newly captured kits retain mapped allocation/unison/spread; older captures can inherit destination voice settings. Sound rerolls preserve the written key, chords, trigs and arrangement, with kept ARP/unison settings preserved. On an arp-input track, switching to a preset without ARP may make the same input sound as a held chord. Browser MIDI preview/export represents input trigs rather than the hardware ARP output.
- Generate a new song to hear the new composition-level variations. Native ARP and voice setup use the community-measured maps in GENRE-RESEARCH.md; audio and physical device behavior remain unverified. No changes to transport, readback or upload safeguards.

## 1.0.3 — Keep individual sounds

In Sound generation & automatic machines, check **Keep sounds on these tracks** for any patch you want to retain. Keep all / Change all select or clear the 16 locks. Switching native sound sources or pressing the reroll/reload button preserves the selected native patch bytes, machine, per-track level and existing sound-specific cutoff locks. Unchecked tracks may change; manual role overrides still apply. Shared effects follow the newly selected source, so even a retained patch may sound different in the mix. Since 1.2.0 the locks also protect a newly generated song. Load song resets the checkboxes. All-kept rerolls do nothing; native firmware mismatches are rejected. The legacy developer procedural mode does not support native patch locks. Upload behavior and verification are unchanged.

## 1.0.2 — Genre-first design

- All 20 non-acid styles now use dedicated rhythmic cells, foreground voices, chord/interval vocabulary and low-end strategy. The dedicated Acid Techno recipe remains separate.
- Native-seeded patches explicitly configure mapped oscillator, filter, envelope, modulation and voice controls by role; preserve compatible source topology where needed. Existing and captured modes retain their source sound records.
- Detroit, Dub and other pitched-bass styles no longer force rumble into Groove. Heavy styles prioritize rumble. Sparse styles deliberately leave tracks unused. Each arrangement develops a shared phrase through six sections.
- HTML guides document the actual foreground notes, groove, active instruments and low-end strategy. Generate a new song to use the revised arrangements; rerolling sounds alone preserves existing notes.
- Native values and hardware behavior remain unverified by audio audition. Software tests are not a guarantee of genre authenticity. The legacy procedural developer path is not the focus of this release.

## 1.0.1 — Acid Techno correction

In the native-seeded library designer, Acid Techno requires a compatible Wavetone sound template for T08 unless manually overridden. From Scratch in 1.3.1 also supports a labeled FM Tone alternative when Wavetone is unavailable. The engine explicitly programs a single primary saw or square target, LP4, centered pitch/offset, no secondary oscillator/noise/interaction, short filter envelope, mono legato and legato-only portamento, with accent cutoff locks and short/overlapping notes. No inherited arp or performance modulation. Existing and captured sound modes remain unmodified. Missing Wavetone coverage is reported instead of pretending a generic FM patch is a 303. Raw values are community-derived device codes, not calibrated times or an authentic 303 circuit model. Hardware audition and live USB verification are still required. See GENRE-RESEARCH.md.

## What is Techno Trainwreck?

Techno Trainwreck is a personal project built through vibe coding, AI-assisted research, experimentation and a considerable amount of trial and error. It generates a techno arrangement for the Digitone II and an illustrated educational guide explaining how that arrangement was constructed.

Some results may be useful. Others may fully justify the name. The generated music is intended as a **starting point for experimentation**, not as a finished track or a replacement for musical judgment.

The real value is in taking the generated patterns apart, understanding the synthesis and sequencing choices, changing the parameters on the instrument, and eventually building your own sounds and arrangements from scratch.

**Generate. Audition. Cringe. Learn. Repeat.**

## 1.0 — Release validation

Synthetic test fixtures: 63 genre introductions, 1,512 expansion encodes (126 distinct TTW pattern/kit titles, 216 exact acid cutoff locks), 756 dirty destination encodes, 756 captured-kit encodes, 4,032 sidechain encodes, 126 source swaps, 168 sound rerolls, 84 HTML report configurations and 2,087 encoder lock comparisons passed. Hardware audition, live upload and full browser regression were not performed. Private-fixture tests were not run. New hardware names use TTW; existing saved user sound names are intentionally retained.

## 0.99.2 — Clean destination patterns

Normal uploads only replace the six destination pattern/kit slots. Project-wide pattern initialization is removed from `index.html` and remains available only in `index_dev.html` with its existing destructive-operation confirmations. All normal destination protection, optional backups and read-back verification remain. Each destination is rebuilt with the current song’s 16 sound records, with old sequencer trig flags, note records and parameter-lock lanes cleared before adding new events. Tracks with no notes in a section, and explicitly muted tracks, are written with mixer level 0; active tracks use the new song’s selected or captured levels. Current-song sound records stay assigned so later sections can use the same patches. Unknown destination fields and shared FX tails are not fully reset. If capturing sounds from an earlier generated pattern, check the mixer levels of any silent tracks before capture. The HTML report shows base and effective per-pattern levels separately.

## 0.99.1 — Genre primer in every HTML guide

All 21 genre profiles have an opening educational chapter, covering context, defining rhythmic and tonal features, differences from related styles, listening references, a practical Digitone II exercise and common pitfalls. It distinguishes app-specific tempo ranges and intended sound design from historical genre conventions and actual measured sound. The existing song-specific design and mixer chapters remain. Documentation-only update; generator, native encoder and upload logic are unchanged.

## 0.99 — Kick and timbral variation

Kick selection no longer uses a zero-width shortlist. Explicit kick candidates are deduplicated by name and machine; the previous seed is avoided when another eligible candidate exists. Automatic native-seeded generation now varies kick transient, body decay, pitch-sweep time and drive using four bounded FM Drum profiles (FM Tone fallback uses common envelope and drive controls). Melodic roles use four distinct timbral profiles for FM Tone, Wavetone and Swarmer; curated sources supplement rather than replace the broader library selection. Manual role overrides and captured sounds remain untouched. A single eligible existing preset cannot be randomized without editing it. The palette inspector names the timbral profile, and the reroll status explains if T01 is unchanged or locked. These are parameter-level variations, not measured or auditioned audio. Composition and upload safeguards are unchanged.

## 0.98 — Visible sound rerolls and optional verified upload

The sound-source panel now reports the exact number of changed patch records and their track numbers, with a per-track patch fingerprint in the expandable palette view. Generated preset names may stay the same even when their bytes change. Click **Upload current sounds to Digitone II** to send the current arrangement and new patches through the existing protected six-pattern upload. For repeated comparisons, optionally enable **Automatically upload each sound change** (off by default); this requires a connected supported device and a safe scratch destination. Stop playback and park outside the destination before enabling it. It never initializes a project. No change means no automatic upload. Pending scans/detection and errors are reported directly beside the reroll button. Versioned script URLs reduce stale GitHub Pages caching. Notes and arrangement remain unchanged.

## 0.97 — Reroll sounds independently of the composition

Select **Generate new patches from native sound templates** or **Use existing presets without modification** to immediately choose a fresh role-compatible palette for the current song. The action button changes to **Generate different patches** or **Load different existing presets** and can be clicked repeatedly without regenerating the music. An independent random sound seed (recorded in the exported song and HTML guide) varies the palette while retaining the original composition seed, notes, arrangement, timing and mutes. Manual overrides remain fixed; roles with few compatible matches may repeat. If all compatible assignments repeat, the app reports that limitation. Cached libraries are reused; if coverage is missing, acquisition may be needed. **Use my Digitone II sounds** loads the cached kit if available; **Reload sounds from saved pattern** reads the specified pattern again rather than randomizing it. No sound-source action writes to the instrument. Use **Upload current song** to audition the new palette. Full write safeguards are unchanged.

## 0.96 — Swap sounds without regenerating the song

Switch the sound-source dropdown to apply a compatible cached library or saved kit to the current composition. The seed, notes, pitches, velocities, timing, lengths, arrangement and mutes are retained; sound-specific cutoff locks are rebuilt for matching trigs and removed for unchanged or captured presets. Mixer/FX follow the new source. The compressor settings remain as configured. Click **Apply sounds to current song** to read a missing source pattern or acquire missing library sounds without composing again. **Refresh sounds from source** reads the specified saved pattern and swaps the sounds without regenerating. A source change never writes to the DN2; use **Upload current song** explicitly. If the selected source is unavailable, the previous song remains visible and uploads of mismatched modes are blocked. When changing genres, generate a new song for that genre or return to the current song's genre before swapping sounds. Audition after swapping: unchanged notes may not fit the new sound's register, chord tuning, envelope or rumble timing. All native write safeguards remain enabled.

## 0.95 — Mixer defaults, faster verification option, and simpler source-pattern workflow

- Generated songs use a consistent 100 starting value for the three shared delay, reverb and chorus mix volumes. This is a workflow choice, not a universal mixing rule or a claim of unity gain for the returns. Individual track sends and genre-specific effect timing, feedback and filtering still set the balance. Lower returns on the instrument if the mix becomes too wet. Captured kits retain their own mapped return levels, including chorus on new captures.
- Newly designed transition FX use a neutral base/width filter (0/127) rather than an arbitrary extra high-pass setting. Existing unchanged presets and captured sounds retain their original filters.
- Compressor makeup gain is adjustable (raw native 0–127 control, default zero), with the selected value included in the generated guide. Use modest increases and compare loudness; it is not a calibrated dB scale.
- **Use my Digitone II sounds (from a saved pattern)**: select this source mode, enter the saved source slot and press Generate (or enable automatic upload and press Generate). The first generation reads the one source pattern automatically; subsequent generations reuse the captured sounds. Refresh sounds from source after changing the hardware sound design. No separate confirmation/capture step, and no library scan in this mode. Capture does not write. Choose a destination outside the source slot; full project initialization is blocked in this mode. Preserve the original project with a separate hardware backup. Browser-cached kits are not project identifiers; refresh when changing projects.
- Library scans are deferred until needed for library-based generation; manual refresh remains available. Faster read-back is experimental and off by default. It reduces the initial post-write settle delay from 1.8 seconds to 0.6 seconds, retains byte comparison and read-only retries, and is not used for project initialization. It cannot increase USB transfer speed. Destination reads, verification and failure recovery remain mandatory.
- FX volume and makeup mappings are based on the community SYXGRID map, not an official native format specification. Physical sound, timing and displayed values need hardware verification.

### Historical release notes

## 0.94 — Captured genre kit repair

Capture an explicitly saved pattern slot (A01–H16) from the current project, with sounds in the displayed physical track order. Save the pattern/project on the Digitone II before capture. The app reads the specified slot, not the current unsaved edit buffer. Valid native sound records are accepted even if they are custom, initialized or generated by Trainwreck. Check placeholders and zero track levels in the confirmation. No sound-library scan is required once captured mode is selected. Capture saves a genre/firmware-specific kit in browser storage and generates a new local song; it does not upload automatically. Selecting a matching saved kit or changing to a genre with a saved kit also generates locally. Subsequent Generate actions vary the notes while keeping sound records and track levels fixed. A missing kit blocks stale-song upload while captured mode is selected.

The captured kit retains all previously mapped shared FX plus reverb pre-delay and HP/LP filter values. Recapture old kits to include these three fields. The app still generates sequencing and uses its configured kick-sidechain routing; unknown kit fields are inherited from the destination. Native upload still requires known firmware, safe scratch-project destinations and strict read-back verification. Names are canonicalized for hardware compatibility as in earlier releases. Browser cache is origin-specific.

## 0.93 — No-install browser launch

Open `index.html` directly in desktop Chrome or Edge. A static HTTPS deployment (including GitHub Pages) is also supported by the app structure; no backend, build step, Python or account is required for the normal browser workflow. MIDI/SysEx permission, local storage and backup folder access depend on the browser and launch context. The optional macOS launcher remains available as a fallback. No private sound file is requested automatically: import a saved JSON library or a legacy `personal-library.js` explicitly (parsed as data, never executed). The 0.92 sound generation, arrangement and native write safeguards are unchanged.

## 0.92 — More variation, less scanning

Each generation uses a fresh seed and selects a musical direction within the selected techno genre: syncopated pressure, deep pocket, rolling motion or evolving machine funk. Rhythm masks, pitch motifs, harmonic roots, chord shapes, articulation, percussion accents, repeat counts and supporting layers vary together. Both native-template and unchanged-preset generation use linked scenes; manual preset overrides remain fixed and unchanged-preset mode never edits preset records or adds synthesis locks. Native-template mode varies curated source choices and bounded melodic tone shaping, while the kick/rumble design and compressor safeguards remain intact. The generated HTML explains the selected direction and actual musical choices. Results remain experimental, not auditioned audio.

A complete compatible cached library is reused at startup, on generation, and when switching sound modes. Missing roles may require an automatic read-only scan; use **Scan again** to explicitly refresh the device library. The optional private library is still excluded from public releases. Uploads still read and verify destination patterns for safety; these are not sound-library scans.

## What you can learn

- How to navigate and program the Digitone II's four synthesis machines: FM Tone, FM Drum, Wavetone and Swarmer.
- How FM ratios, modulation envelopes, oscillator interactions, detuning, filters, amplifier envelopes and LFOs shape a sound.
- How kicks, percussion, bass, rumble, chord stabs, leads, arpeggios, drones and textures work together.
- How note length, velocity, swing, microtiming, parameter locks and chord voicing influence a groove.
- How to balance track levels, effects sends, shared delay and reverb, overdrive and kick-triggered compression.
- How techno subgenres differ in rhythmic density, harmonic content, timbre, space and arrangement.
- How to introduce, develop and remove musical elements across pattern boundaries.

The project is most useful when you treat the Digitone II as the actual instrument and the generated material as a collection of practical learning exercises.

## Features

- **21 techno style profiles:** Detroit, Hard, Dub, Classic, Hypnotic, Industrial, Minimal, Melodic, Acid, Ambient, Bleep, Breakbeat, Deep, Electro-Techno, Hardgroove, Schranz, Tribal, Dark, Peak Time, Progressive and Ethereal. See `GENRE-RESEARCH.md` for distinctions and sources.
- **16-track arrangements:** seven drum/percussion roles, bass, rumble and seven melodic, atmospheric or transition roles.
- **Six linked patterns:** Intro, Groove, Breakdown, Build, Peak and Outro. Choose 1, 2, 4 or 8 bars per pattern.
- **Machine-specific sound design:** native-seeded edits to compatible Digitone II presets, including role-specific oscillator, envelope, filter and effects shaping.
- **Four sound-source modes** include From Scratch, Preset Library, Saved DN2 Pattern and Hybrid. Hybrid lets you combine sources track by track.
- **Sequencer controls** include root, musical scale, tempo, complexity, seed, timing, editable trigs, track mutes and pattern previews.
- **Low-end design:** dedicated kick, pitched bass and FM Drum-based rumble, with filtered delay, reverb and configurable compressor routing.
- **Hardware integration:** experimental native pattern/kit upload over USB MIDI/SysEx, destination checks, byte-level read-back verification, optional backups and read-only recovery tools.
- **Exports:** standalone illustrated HTML guides, song JSON, MIDI and native pattern files (where compatible source data is available).

The instrument produces the actual audio. This is not a software synthesizer or a finished audio renderer. Native parameter programming and legacy live MIDI playback are separate workflows.

## The educational HTML guide

The full guide opens with the chosen style’s history, defining musical traits, listening references and production exercises. The Acid Techno guide also includes a dedicated accent, filter and glide laboratory.

The guide is arguably the most useful part of the project. Export it using **Export illustrated HTML guide** after generating a song. Automatic guide export is off by default.

The full report covers the following topics.

- Sound-design intent and listening targets for all 16 tracks.
- Individual patch labs covering the selected synthesis machines and the actual generated or inherited settings.
- Illustrations of waveforms, envelopes, modulation and signal flow.
- Sequencer grids, attack spacing, gate lengths, local track clocks, parameter locks and arrangement timelines.
- The selected pitch collection, chord voicings, pitches outside the scale and the actual role of T13.
- Track levels, AMP volumes, pan, drive, chorus/delay/reverb sends and compressor routing.
- Shared effects and compressor settings, including pattern-specific values.
- Kick, bass and rumble mixing exercises.
- Linked-transition analysis showing continuing, entering and leaving musical layers.
- Listening exercises, explanations and suggestions for modifying the generated sounds.

The graphics are teaching illustrations, not measurements of the hardware's audio. Where native settings cannot be mapped reliably to the front-panel display, they are identified as inherited or raw device values rather than presented as calibrated Hz, dB or milliseconds.

## Requirements

- Desktop Chrome or Edge on a computer with USB MIDI access. The optional launcher targets macOS.
- Python 3 only if using the optional local server/launcher.
- Google Chrome or Microsoft Edge with Web MIDI and SysEx access. Safari is not supported for this MIDI workflow.
- Elektron Digitone II and a USB data connection for hardware audition, preset scanning and native uploads.
- Native upload needs compatible sound records for the chosen source. From Scratch uses machine-specific initialization records. The public release ships without private presets.

The application recognizes two firmware builds for native writes.

| Digitone II firmware | Native write support |
| --- | --- |
| OS 1.12, build 0062 | Recognized pattern layout |
| OS 1.10D, build 0049 | Recognized pattern layout |
| Other versions/builds | Not supported for native writes |

These are the firmware identities recognized by the current code, not a guarantee of safe operation. Do not downgrade your instrument for this project. Check the version on your hardware before uploading.

## Installation / launch

### Option A — Open directly (recommended first)

1. Download and extract the ZIP, or clone the repository. Keep `index.html` and the accompanying JavaScript files together.
2. Close older Trainwreck tabs and any running server.
3. Open `index.html` in desktop Chrome or Edge (right-click → Open With if needed).
4. Connect your Digitone II and grant MIDI/SysEx access when prompted. If the automatic detection fails, use **Connect / Scan again**.

No Python, Terminal or build step is needed. If local-file MIDI permissions, storage or backup-folder access fail, use Option B or a trusted HTTPS deployment. Browsers may treat each file path as a separate storage context; moving or updating the folder can lose access to cached data. Save your library as JSON before switching.

### Option B — Optional localhost fallback (macOS)

Double-click `Launch.command` (requires Python 3), or run this in the app folder:

```bash
bash Launch.command
```

The launcher opens <http://localhost:8781/?v=1.3.4>. Leave Terminal open and press Control-C to stop it. Alternatively run `python3 server.py 8781` and open <http://localhost:8781/>. The server binds only to the loopback interface.

### Option C — GitHub Pages (no installation for visitors)

1. Commit the extracted project contents, including `.nojekyll` and `.gitignore`, at the repository root. Do **not** commit private presets, backups, captures or private ZIPs.
2. On GitHub, open **Settings → Pages**, select **Deploy from a branch**, choose your published branch (usually `main`) and `/ (root)`, then save.
3. When GitHub publishes the site, open the HTTPS URL shown in Pages settings in Chrome or Edge. Use the project site directly, not an embedded preview or iframe.
4. Grant MIDI/SysEx permission for that site. Users scan or import their own sounds; their data is not bundled with the site. No server code or credentials are needed. The app has no cloud upload service for presets or songs.

All application assets use relative paths so the project can be served from a repository subdirectory. Review any hosted version before granting hardware access; never grant MIDI permissions to an untrusted copy. Physical hardware communication on GitHub Pages has not been verified.

The developer interface is `index_dev.html` alongside the production page in any launch mode. Close the production tab first to avoid competing MIDI connections.

**Storage and safety:** File URLs, localhost and HTTPS have different browser permissions and storage. GitHub Pages project paths on the same host share an origin; they are not isolated storage namespaces. Export/import your sound library when switching. Captured kits, role overrides and upload-recovery state do not automatically migrate. Resolve any interrupted upload in its original browser context before switching launch methods; back up your project first. Use only a disposable hardware project.

## First connection: your sound library

No private presets are included. On a fresh browser profile, connect the Digitone II over USB and allow MIDI/SysEx access. The default native-seeded mode automatically scans the current project's 128 pattern kits (read only), then checks +Drive sound banks if any roles remain uncovered. Save your project and stop playback before connecting. If coverage is insufficient, load a factory/demo project if available or import compatible sounds, then use **Scan again**. Return to a disposable scratch project before uploading.

- Scans cache preset records locally in browser storage (`forge-library-v1`). They do not write `personal-library.js` or upload records to a cloud service.
- **Save sound library** downloads `trainwreck-sound-library.json`; **Import presets / library** restores a compatible JSON export. Keep your backup private. The cache belongs to the browser profile and launch origin/path; clearing site data removes it.
- `library.js` is application code and must stay in the repository. `personal-library.js` is a legacy optional local preset bundle, not a scan output. Select it through **Import presets / library** if you have one. Only the literal `window.ForgePersonalLibrary` JSON array is accepted; no JavaScript is executed. It is never automatically requested or required, even on localhost.
- `.gitignore` excludes private preset bundles, library JSON, exports, hardware backups, and release ZIPs. It does not remove files already committed to Git history. Review diagnostics and generated files before publishing.

## Important hardware warning

**Use only a disposable, backed-up project on your Digitone II.** Native uploads modify stored pattern and kit data using community-reverse-engineered SysEx formats. This is not an officially supported Elektron programming interface.

Before uploading:

1. Save a complete backup of your important projects using your normal Elektron backup workflow.
2. Create or load a disposable scratch project, stop hardware playback, and exit Song/Perform Kit mode.
3. Enable USB MIDI on the instrument, close Transfer and Overbridge, and grant the browser MIDI/SysEx permission.
4. Choose an empty destination bank or one whose first six slots contain only expendable app-generated material. Normal upload targets slots 01–06 of the selected bank.
5. Park the hardware on a pattern outside the destination slots (H15 for banks A–G, A15 for bank H). The app cannot confirm which physical project or pattern is selected.
6. Enable the optional backup folder in the app before writing. Backups are off by default; without backups, overwritten data may not be recoverable.
7. Turn down the monitoring volume before auditioning unfamiliar patches.

Keep automatic upload disabled until you understand the workflow. Project-wide initialization is available only in the developer interface and is a separate, potentially destructive operation affecting patterns/kits across the current project. Do not use it on any project containing work you want to keep.

If a transfer fails, stop and inspect the read-only recovery report and original backups. A partially completed upload can leave modified slots behind. Successful read-back verification proves that the expected bytes were returned, not that the sound is good or that every interpretation of the native format is correct.

## Quick start: your first learning session

1. Choose **Dub Techno** or another genre and start with four-bar patterns at moderate complexity.
2. Leave **Root note** and **Musical scale** on Auto. Choose **Preset Library** if you have compatible sounds, or **From Scratch** to start without a library.
3. Click **Generate new song**, inspect the patterns and export the HTML guide.
4. If all native records are ready and you intend to write the song, complete the hardware precautions above and click **Upload current song to Digitone II**. Wait for the slot-by-slot verification result before playing the patterns.
5. Audition the Groove pattern (slot 02 of the selected bank). Solo T01 and T09 to study the kick and rumble relationship.
6. Solo the chord stab and lead in their active patterns. Check T13's role before listening. Compare the guide's SYN, FLTR, AMP and any ARP settings with the hardware.
7. Play the six patterns in order, switching at pattern boundaries. Notice what stays the same and which layers enter or leave.
8. Change one parameter at a time. Compare before and after, save the settings you like, and replace the sounds you don't.

The generated arrangement contains suggested repeats. Enter those repeat counts manually if using the Digitone II's native Song Mode; the app does not write Song Mode entries.

### Arrangement overview

| Slot | Section | Learning focus |
| --- | --- | --- |
| 01 | Intro | Establish a pulse and signature motif |
| 02 | Groove | Layer percussion and study kick/rumble balance |
| 03 | Breakdown | Reduce energy while retaining musical identity |
| 04 | Build | Reintroduce rhythmic and harmonic elements |
| 05 | Peak | Develop the existing groove and manage density |
| 06 | Outro | Remove layers and resolve the arrangement |

In native-template and unchanged-preset modes, neighboring patterns share musical events, introduce pickups and use related sound-design choices. Pickups repeat on each loop rather than only on the final repeat. Actual hardware effect-tail continuity has not been verified.

## Development, research and limitations

This project was **vibe coded with AI assistance**. Research and iterative testing informed the implementation, but the application is not professionally engineered, independently audited or comprehensively hardware-tested. Generated sound design and educational explanations may contain errors. Treat them as hypotheses to explore on the instrument, and consult the official manual whenever in doubt.

- The native sound engine depends on compatible source records; it does not construct every possible patch from first principles.
- Sound quality is not measured by the automated tests. A technically valid patch can sound terrible.
- Shared delay/reverb and the Digitone II's shared 16-voice pool limit independent routing and simultaneous voices. The rumble is an approximation of a conventional processed techno rumble, not a separately resampled wet-only audio track.
- Newer or unrecognized firmware is not supported for native writes. Community-derived parameter mappings can be incomplete or incorrect.
- The latest release has not undergone a complete live hardware upload or audio audition. Five historical tests still require specific private fixtures. See the implementation report in the development repository for test coverage.
- New pattern and kit names use the TTW prefix (e.g. TTW ACID GROOVE), within the 16-character device limit. Older app-generated patterns remain eligible for protected overwrites; legacy storage keys and import identifiers are retained internally for compatibility. Existing user preset names are preserved, and hardware Song Mode entries are not written.

### Research and acknowledgments

The following resources informed parts of the design; this is not a claim that every linked resource or book has been read in full.

- [Elektron Digitone II support and manuals](https://www.elektron.se/support-downloads/digitone-ii)
- [Miller Puckette — The Theory and Technique of Electronic Music](https://msp.ucsd.edu/techniques.htm)
- [Andrew M. Olney — Computational Thinking through Modular Sound Synthesis](https://olney.ai/ct-modular-book/)
- [Attack Magazine — Dark Techno Rumble](https://www.attackmagazine.com/technique/beat-dissected/dark-techno-rumble/)
- [Attack Magazine — The Theory of Techno Parallel Chord Stabs](https://www.attackmagazine.com/technique/tutorials/the-theory-of-techno-parallel-chord-stabs/)
- [DNX hardware measurements, Keyboard Setup §3.6](https://github.com/NoiseAndMatter/DNX/blob/main/docs/dn2-pattern-format.md#36-per-track-keyboard-setup--decoded-on-hardware-2026-09-06)
- [SYXGRID Keyboard Setup measurements, MAP1 and H37](https://github.com/xrcstrecords/syxgrid-digitone-ii/blob/52b018fdf9fbc54a457ea7017241a96af6b6ea30/sysex-visualiser.html#L6983-L7001) and [CONFIG scope experiments H43 and H45](https://github.com/xrcstrecords/syxgrid-digitone-ii/blob/52b018fdf9fbc54a457ea7017241a96af6b6ea30/sysex-visualiser.html#L7182-L7194)
- [SYXGRID Digitone II community mapping](https://github.com/xrcstrecords/syxgrid-digitone-ii/blob/main/sysexmap/SYSEXMAP.md)
- [Digitone SysEx Toolkit per-track timing validation](https://github.com/emnyeca/digitone-syx-toolkit/blob/main/docs/hardware-validation/per-track-scale-mode-native-sysex-validation-2026-05.md)

See `RESEARCH.md` for implementation context and research limitations, and `Sources-expanded.csv` for the broader reading catalog. References are not endorsements or evidence of official Elektron affiliation.

### Developer notes

The app is built with HTML, CSS and JavaScript and runs directly from files or a static HTTPS site. Python 3 is only for the optional localhost server. Browser MIDI is used for hardware communication. The main areas are:

| File | Purpose |
| --- | --- |
| `index.html`, `app.js` | Main interface and application behavior |
| `engine.js`, `composition.js`, `voicing.js` | Pattern generation, musical arrangement and voicing |
| `techno-design.js`, `synth.js`, `library.js` | Sound design and compatible preset assignment |
| `initializer.js`, `scratch.js`, `Resources/fm-alternatives.js`, `source-engine.js` | Read-only discovery, machine-specific recipes and independent track sources |
| `mix-design.js`, `sidechain-ui.js` | Mixer and compression controls |
| `native.js`, `native-ui.js` | Experimental native encoding, scanning and transfers |
| `Resources/`, `style-rules.js` | Offline study records, production profiles, generation and validation |
| `song-state.js` | Read-only encoder projection and comparison |
| `song-report.js`, `course.js`, `score-figures.js` | Educational chapters, labs, source links and diagrams |
| `server.py`, `Launch.command` | Local server and macOS launcher |

Developers can use Node.js to run the regression tests in a source checkout. These commands exercise generation and documentation without a device.

```bash
node rhythm-test.js
node gate-test.js
node key-clock-test.js
node keyboard-test.js
node initializer-test.js
node automatic-scratch-test.js --matrix
node scratch-reroll-test.js
node sequencing-guide-test.js
node arp-track-test.js
node report-test.js
node course-test.js
node song-state-test.js
node style-rules-test.js
node score-figures-test.js
node sidechain-test.js
node project-reset-test.js
```

The native-seeded design and library-dependent tests require compatible preset fixtures. Without one, these tests print an explicit SKIP rather than fail or claim to pass. To run them using your own exported JSON:

```bash
export TRAINWRECK_LIBRARY_JSON=/path/to/trainwreck-sound-library.json
node design-test.js
node rumble-native-test.js
node melodic-transition-test.js
node source-patch-report-test.js
```

The browser workflow tests use Python Playwright with WebKit and simulated MIDI. The tests that need a library accept the same environment variable. Hardware-report and mismatch tests require their specific capture JSON as a command-line argument. Keep these fixtures private.

Run `python3 launch-test.py` from the source checkout for the direct-file and simulated static HTTPS smoke tests. Run `python3 source-engine-browser-test.py` for the sound-source controls. If navigation is blocked in your test environment, `python3 launch-test.py --inline` exercises script order, offline generation and library import/export without testing URL-origin behavior. Simulated MIDI cannot verify physical playback or device read-back.

## Feedback

Constructive criticism is welcome, especially from Digitone II users who understand FM synthesis, techno production or Elektron sequencing.

Useful feedback includes the app version, hardware firmware, genre, seed, sound-source mode, affected track and pattern, expected behavior, actual behavior, and a short audio example where appropriate. Suggestions for better synthesis recipes, clearer explanations and smoother arrangements are especially valuable.

Please review any exported diagnostics before sharing them; they may include your own preset or pattern data. Do not post private or commercially licensed sound records.

## License and affiliation

Techno Trainwreck is an independent, unofficial project. It is not affiliated with, endorsed by or supported by Elektron. Digitone II and Elektron are names of their respective owners.

This public release does not assign a software license. Consult the repository's license, if one is provided. Third-party code, presets and other materials may have separate terms; the availability of this project does not imply permission to redistribute those materials.

---

**Techno Trainwreck — Every disaster is a learning opportunity.**
