# Techno Trainwreck 1.2.0 · Native sound sources

16 December 2026 · Local software validation · Baseline cd2337d, version 1.1.0

This is a minor version change for new generation modes, serialized provenance and user controls. Preset Library with Genre redesign remains the startup choice. Hybrid defaults to scratch on rows that follow the global setting. The earlier ordered capture workflow remains available. No live hardware or audio evidence was acquired in this work.

## What changed and why

| Earlier behavior or defect | 1.2.0 behavior |
|---|---|
| The production designer needed compatible library voices. The older development generator depended on one initialized record. | From Scratch designs four native machines with machine-specific starting records. Without records it produces a study draft. Binding validates the stored recipe against its original design context and uses only matching initialized records. |
| Library selection assumed a full palette. | A single role can use a partial library. Global selection retains the established ranking, manual overrides, compatibility and seed rules. |
| Captured sounds were selected as one ordered kit. | Saved patterns can also be imported as a single native dump or read into a local slot cache. A source track can supply several destinations. Individual imports do not copy the source pattern, sound locks, trig locks, tempo, mixer levels, FX returns or compressor. |
| Sound modifications and regeneration were coupled to a whole palette. | The resolver works on a copy. Each row has its own source and imported edit amount. Sound, Sequence and Both operate independently. Keep Sound now protects Generate. Sequence locks retain the original events and require the same bar length. An unavailable source names the track and leaves the current song in place. |
| A new composition could change the key under a retained part. | Sequence rerolls and generation with retained sequences use the current tonic and scale. A newly written T13 chord intended for a native ARP becomes written chord tones if the chosen source has ARP off. Retained events stay intact. |
| A muted slot alone could still carry trigs or voice reservations. | Unused removes track and section events, section membership and locks, and enforces silent mixer and dynamic voice settings in the writer. The hardware format still requires a record, so an inactive slot uses an initialized or silent carrier. |
| Reusing a saved track could duplicate a voice reservation or expose a source slot to overwrite. | Cross-track capture includes mapped unison, spread and allocation. Invalid combinations fail. The upload guard considers source slots throughout the palette, including retained sounds. The existing normal upload, backup, comparison and verification path remains in use. |
| The old loader validated every recipe against a different machine set. | Draft and bound scratch tracks have their own validation. An altered recipe, mismatched initialized machine or changed mapped sound word is rejected. Library and historical songs use the previous compatibility path. |
| Guide text could lose the original name, manual override or base sound after a reroll. | Source labels, mapped original and final controls, sequence origin, voice settings and active routing come from resolved tracks and the native projection. Manual overrides retain their label. Name canonicalization is distinct from a synthesis change. |

## Sound design

Each of the 21 existing styles has an explicit combination of drum contour, bass family, chord or stab, foreground, bed, answer, room and drive. The implementation reuses the existing pitch, arrangement, sidechain, style and performance rules. New parameters use the existing mapped control and setup vocabulary.

- On Acid T08 a single Wavetone oscillator, resonant low-pass target, filter envelope, accents and overlapping gates support the existing legato and drive design. There are three bounded variants. This is an approximation of 303 phrasing.
- Detroit pairs a short FM bass attack with a more sustained key contour. Dub separates a filtered stab from its longer return. Hard styles give the kick a short pitch sweep and delay the darker T09 response.
- Other profiles vary pitched and noise components, percussive modulation, FM timbre, oscillator blend, detuned beds, envelope durations and return budgets. Modulation uses the existing envelope and lock vocabulary. The selected machine can also contribute movement, such as Swarmer animation.
- Source-preserving transfers copy the original compatible sound. Subtle edits approach role targets by small steps capped at four coarse units. The individual redesign path allows up to 24, with lower ceilings for amp volume and resonance. Unsupported words, discrete oscillator modes, modulation destinations and unknown bytes remain intact. The normal library redesign also retains its earlier full designer.
- Whole-kit recall can use the kit's existing mixer levels and mapped effects. Sound-only transfers use the destination mix. The resolver can trim editable low parts beside retained strong low parts and avoid a second generated unison stack. The voice estimate counts simultaneous starts. It cannot predict all release tails, voice stealing, frequency masking or perceived level.

The local evidence included the Elektron Digitone II OS 1.12 manual, especially Voice Setup, the track parameter chapters and Appendix A, Allen Strange on gates, envelopes and spectral movement, Miller Puckette on modulation and sidebands, Gordon Reid on snare synthesis, Attack on kick design and Andreas Roet on dub chords. Existing project mappings and sanitized regressions constrain the binary writer. Manual descriptions alone do not establish native bytes. Per-source notes, page references, limits and commands remain in the private knowledge base.

## How to use the controls

1. Choose From Scratch. A song and a full guide can be studied without a library. To produce native records, prepare an empty saved 16-audio-track pattern in a disposable project. Use one untouched initialization each for FM Tone, FM Drum, Wavetone and Swarmer. Retain default names, empty tags, default multimode filter, ARP off, no trigs, no locks and an independent kit.
2. Import the single pattern dump, or explicitly choose the read-only initialization action. Confirm only known untouched defaults. Use Bind current draft to keep the existing recipes. A partial initializer set can support a subset of scratch tracks. A name and checksum cannot prove the defaults were never edited.
3. For a saved source, capture or import the selected pattern. Choose Hybrid, set a destination row to Saved DN2 Pattern, then select the source slot and physical track. Press Sound. To preserve an existing sound during a fresh sequence, select Keep Sound and press Sequence or Generate. Both locks prevent a row replacement.
4. Check the changed track list and actual palette before upload. Keep temporary mutes, automatic upload and the destination selection in mind. Reopen exported song JSON only in a trusted context. Songs may contain original and final records. Loading clears session lock checkboxes.
5. Export Full Educational Masterclass. Compare the per-track original and final settings, actual active events, mixer, voice setup and routing. The experiments are suggested changes on a copy. The default export remains opt-in.

## Software validation

| Check | Result |
|---|---|
| JavaScript test entry points | 45 passed, five historical private-input checks skipped |
| Scratch matrix | 2,100 songs across 21 genres, 20 seeds and 0/25/50/75/100% complexity. Four bar lengths and both record layouts represented. 252 synthetic native frame round trips. |
| Hybrid matrix | 2,100 songs, 630 synthetic frame round trips, exact transfers and retained key checks |
| Capture and transfer | Both layouts, per-role selection, guards against missing sources, incompatible records, shared slots, cache corruption, over-allocation and silent-track leakage |
| New source guide checks | 28 guides with 255 active-track lessons. At least five experiments for each active scratch lesson. |
| Browser | Seven Python entry points passed, including file URLs, hosted subpaths, legacy workflows, current-song upload, guide rendering, scratch draft and hybrid JSON reload. The new test verified six simulated writes and six exact read-backs after blocking a source collision. |
| Release | Five tests passed. The 36-file allowlist and archive verification passed. No reference tree, native dumps, private presets, development page, tests or local examples in the ZIP. |

The five skipped entry points are name-regression-test.js, padding-regression-test.js, hardware-report-test.js, legacy-palette-test.js and v45-library-smoke.js. They require specific historical hardware dumps, scan examples or a particular exported library. A general single-kick fixture initially failed the multi-kick variation assertion. Using that test's built-in distinct kicks passed 336 rerolls. Its single-seed fallback also passed. No assertions were weakened.

### Reproduction

Use Node 20 and Python 3 from the source checkout. The browser tests use Playwright with MIDI mocked or deliberately unavailable. FIXTURE points to the compatible synthetic library for the six file-based JS tests. BROWSER_FIXTURE points to the separate synthetic browser library. The new source suites generate their own records. The full private run log retains the exact interpreter paths and invocation groups.

```sh
unset TRAINWRECK_LIBRARY_JSON
for test_file in *test.js v45-library-smoke.js; do
  case "$test_file" in
    design-test.js|layout-test.js|source-patch-report-test.js|melodic-transition-test.js|rumble-native-test.js|variation-test.js)
      TRAINWRECK_LIBRARY_JSON="$FIXTURE" node "$test_file" ;;
    *) node "$test_file" ;;
  esac || exit 1
done
export TRAINWRECK_LIBRARY_JSON="$BROWSER_FIXTURE"
for test_file in sound-keep-browser-test.py launch-test.py captured-kit-browser-test.py source-switch-browser-test.py browser-workflow-test.py source-engine-browser-test.py masterclass-browser-test.py; do
  python3 "$test_file" || exit 1
done
python3 -B release-test.py
python3 -B release.py
python3 -B release.py --check
unzip -Z1 TechnoTrainWreck.zip
git ls-files References
git diff --check
```

## Hardware listening and verification

The following checks require the owner's approval for live writes. Use low monitoring levels, a disposable project, backups and six expendable destinations outside every source slot. Keep automatic upload off.

1. Record the firmware and build. Check the source patterns and kit references on the device. Record the initialized machine pages before capture. Compare the imported defaults to those pages, including any MOD destinations.
2. Generate Acid Techno, four bars, 75% complexity. Bind the draft, save JSON and export the full guide. Record T01, T08, T09 and T13 settings. Confirm the actual target bank and source protection before any write.
3. After approval, stop playback, park outside the targets, upload the current song once and require six verified slots. Stop on a mismatch. Compare the guide with the hardware track, machine, note lengths, filters, voice pages, sends and compressor routing. Verify the saved source is unchanged.
4. Start with T01 alone and add T08. Compare kick body length and transient against the next bass attack, first at low monitoring volume. Add T09 in a section with written trigs. Compare sidechain bypass and enabled with matched levels. Check for masking and a second unwanted attack.
5. Listen to T08 short gates, accents and overlapping pairs. Verify the glide behavior, filter travel and distortion on the panel. Compare the five modulation settings at matched tempo and levels. A full regeneration can also change the musical material. Use a fixed saved passage for a controlled comparison.
6. Try a saved pattern transfer with Preserve, then Subtle and Redesign from the identical source. Match pitch, velocity, gate, return levels and unison. Compare against the original with source sound locks absent. Change only the sequence and verify the sound settings remain. Change only the sound and check the destination events.
7. Check a native T13 with held input and a written T13 with ARP off. Inspect the other 15 tracks. Check a deliberately unused T16 through all six sections, including a previously populated destination. Listen through section boundaries for cut tails and stolen voices.
8. Repeat with Detroit keys, a Dub chord return and a Hard kick and tail. Log the song seed, source slots and tracks, observed meter behavior, timing, audible issues and any differences from the guide.

## Limits and files

No owner initialization captures were present for independent bench validation. The app never ships a guessed factory default. It requires matching owner-confirmed initialized records for native binding. Unknown LFO destination codes, menu translations, unmeasured routing and unmapped fields require hardware comparison. Imported base sounds exclude source locks. The HTML cannot guarantee full manual reconstruction of every opaque inherited parameter. Native name case and padding, disabled unison amount and compatible older-library conversions retain the existing format rules. Cached slots cannot identify the currently loaded physical project. Refresh them after project changes.

- Source selection, initialization and native encoding use source-engine.js, source-controls.js, scratch.js, Resources/synthesis.js, library.js, native.js, native-ui.js, techno-design.js, engine.js and composition.js.
- UI, guide and visual projection use app.js, index.html, index_dev.html, Resources/controls.js, song-state.js, recipe-ui.js, course.js, score-figures.js and song-report.js.
- New regressions use capture-source-test.js, scratch-test.js, source-engine-test.js, source-guide-test.js and source-engine-browser-test.py. The launcher, launch check, study sample label, package allowlist, release tests, README, changelog and work log reflect 1.2.0.
