# Techno Trainwreck 1.1.0 · Implementation report

15 December 2026 · Baseline fb060a1 · Local software release candidate

The upgrade covers the 21 existing selectors. 1.1.0 is a minor release because it changes generation and adds a new guide format. The package is **TechnoTrainWreck.zip** in the project root. The 21 song and full-guide pairs are separate in **StudySamples/index.html**. They use synthetic records and are intended for study. No hardware, listening result, public upload or Git publication is claimed.

## Audit and root causes

| Area | Baseline problem | Change and remaining boundary |
|---|---|---|
| Music | Good style-specific hooks already existed, but repeated upper accents and supporting bass tails could compete with them. Faster tempos had less space for fixed decay choices. | Fresh profile pass uses foreground onsets, cadence, gate trims and level limits. The contour adjustment is bounded by the existing editor. Loudness and timbre must still be heard. |
| Knowledge | Evidence was spread across previous reports, static text and implementation tables. Reading links were not tied consistently to teachable actions. | 45 public study records, 17 reusable technique records, 21 profiles and a mapped-control teaching layer load offline. Each profile links to source IDs, a practical failure condition and listening suggestions. |
| Authority | Several worksheets independently counted planned trigs and estimated kit settings. Old partial sidechain selections could not pass the encoder. | Read-only projection uses the current encoder, checks emitted events against the plan and distinguishes unknown and inherited settings. Incomplete historical selections generate a warning instead of an invented compressor. |
| Guide | A single long export mixed generic intentions with actual data, including raw identifiers. A silent assigned sound could be confused with an active sequence. | Three depths share current mutes, patched voices and slot projection. The full edition has 23 chapters. Inactive tracks have no playing instructions. Teaching tables omit unidentified words. |
| UI and deployment | There was no depth control, no profile validation panel and no allowlisted release builder for nested data assets. | Added an opt-in selector, a single listening review, mapped production cards, script-order validation and deterministic local packaging. The dev page retains diagnostic detail. |

The audit covered the HTML entry points, script graph, local launcher, Python server, browser tests, input and export flows, genre rules, harmony, routing, compatibility guards, native framing, transfer, regression history and Git exclusions. The baseline already supported the drums-first track layout and selective source swaps. Their roles and native upload code were preserved. Both the title and launcher were on 1.0.8. Historical assertions about that version and a browser harness limited to root-level files required adjustment. No musical assertions were relaxed.

## Research decisions

The private research inventory includes 345 sync records, 37 PDFs, three course transcripts, CSV catalogs and the previous genre audit. This work reused prior readings and targeted relevant sections. Some entries have never been retrieved. The working evidence and local file map live under the ignored References/Upgrade-1.1.0 directory. It includes a gap report, evidence.json, comparison script, numerical observations and test log. Public IDs and summaries are in Resources/sources.js. No source media, extracts, original private pages or personal presets were imported into the runtime.

- Allen Strange, *Electronic Music*, pp. 64–79 and 97–126, separates the function of gates, contours and modulation. [Sean Luke, chapter 8](https://people.cs.gmu.edu/~sean/book/synthesis/Synthesis.pdf) and [Puckette, sections 5.5 and 7.3–4](https://msp.ucsd.edu/techniques/v0.11/book.pdf) support the FM and feedback lessons. [Music and Computers §4.7](https://sites.music.columbia.edu/cmc/MusicAndComputers/chapter4/04_07.php) supplies contrasting FM examples.
- The [Witek et al. experiment](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0094446) motivates a testable balance between an identifiable pulse and displacement. [Mathew Jonson’s discussion of melodic accents](https://www.ableton.com/en/blog/mathew-jonson-rhythm-melody-and-chaos/) informs the listening exercise. Timing offsets, gate values and velocities are engineering choices.
- The [Never Tell You bass analysis](https://learningmusic.ableton.com/make-basslines/never-tell-you.html) and [El Choop chord walkthrough](https://www.ableton.com/en/blog/designing-dub-chords-in-ableton-live-with-el-chooppizza-hotline/) inform the separation of attacks, rests and returns. The prior style audit and production sources indexed R62–80, R98–105, R108, R117, R125 and R128 informed the style-specific rules. The DAW chains are not replicated.
- [Digitone II documentation](https://www.elektron.se/support-downloads/digitone-ii) and [release notes](https://www.elektron.se/release-notes/digitone-ii) were cross-checked against the local OS 1.12 control reference. The panel sections and appendices are named in R27. Documentation does not certify the community-derived binary protocol.

The expanded list of 40 names was evaluated as a taxonomy. Raw and Driving remain listening directions across Industrial, Hypnotic, Hard and Peak Time. Broken overlaps with Breakbeat. No new selectable names were added. More artist-led sources and distinct rhythmic and synthesis criteria would be needed to justify separate engines. No dates, timestamps, hardware labels or effects routes were filled in from guesswork.

## What changed in the music

- T03 uses a profile-specific accent pattern. Coincidences with the foreground are softened and a nearby answer may be emphasized. Build endings use controlled omissions, a slope or a pickup in a free position. Events recur on every repeat.
- In eligible styles, supporting T08 gates shorten near a foreground reply or phrase boundary. The Acid 303-style voice, overlapping gates and deliberate accent relationships remain. Detroit keeps its key and bass exchanges. Existing scales, coherent motifs, voicings, harmony protection and 0/25/50/75/100 modulation plans remain the musical foundation.
- The 19 profiles outside Acid and Detroit can shorten drum body, hat and bass decay targets above their respective default BPM. T03/T04 level changes avoid manual assignment, captured and retained levels. No new sound fields were introduced. Native T13 remains optional. T09 stays separate from T08 where the profile calls for a tail.
- Each profile has a distinct validation rule. Examples include linked and separated Acid attacks, Detroit call and response, Dub spacing, Hypnotic cycle, Tribal interlock, the Peak Time break and broken electro pulse. General checks include timing, density, variation, pitch, level, voicing, silent roles and continuity. Findings are advisory.

### Matched comparison

Seed 29, four bars, 75% complexity, the same public synthetic library and both default and highest profile tempo for all 21 genres. In 42 pairs the kick sequence and T13 input were identical. All 42 changed T03 articulation, 38 changed its mixer level and 30 changed the summed T08 gate length. Eight changed the hat count. Nineteen high-tempo pairs changed each of the kick, hat and bass sound records. The numbers are differences in programmed data.

| Default tempo example | First eight T03 velocities before → after | T03 level | T08 total gates across six patterns, in steps |
|---|---|---|---|
| Acid | 62 46 62 62 46 46 46 46 → 72 30 72 72 30 30 30 30 | 44 → 44 | 135.75 → 135.75 |
| Detroit | 79 51 51 79 51 51 51 51 → 87 47 47 66 47 47 59 47 | 44 → 44 | 61.875 → 59.375 |
| Dub | 79 51 51 51 51 47 79 51 → 67 47 47 39 47 54 75 39 | 41 → 37 | 48 → 46.75 |
| Hardgroove | 79 51 51 79 51 51 51 51 → 89 35 61 74 61 46 61 35 | 41 → 38 | 53.9375 → 44.9375 |

## Guide and visual verification

The projected record distinguishes draft, modified, unchanged, generated, captured, manually selected, kept, inactive and muted states. Chords, gates, microtiming, velocity, locks, mixer levels, shared effects, detector, routing, unison and native versus written T13 activity are represented separately. Per-pattern transfer confirmation can be withdrawn if the expected payload no longer matches. The pattern timeline is a performance plan.

The full guide includes track reconstruction, live practice, actual-value experiments and source links. Figures cover multibar drum grids, accented steps, pitch and duration rolls, voicings, low-end relationships, timing, lock maps, conceptual modulation/filter/FM diagrams, track activity, voice demand, density, transitions, mixer sends and compressor paths. No unsupported trig type is drawn as active. Complete note tables remain accessible without network access. The report has no external asset dependencies. Numerical values are native units unless otherwise identified.

Browser checks opened every sample, checked all local anchors and loaded all chapters. Desktop and mobile cover views and individual Acid, Detroit and Dub figures were visually reviewed. Print media styles were exercised. Physical print pagination, all possible long source names and every chart at every screen size remain unverified.

## Validation

| Run | Outcome |
|---|---|
| Baseline fb060a1 | 31 original JS entry points passed by default, six more passed with a synthetic library, five missing historical inputs. |
| Final JS | 37 original and four new suites passed, five historical fixture skips, zero known failures. |
| Acid and Detroit | 24 seeds × five levels each, 120 main songs each. Acid added 30 boundary songs and exercised 928 frames. Detroit added 48 boundary songs, 48 comparisons and exercised 1,357 frames. |
| Other 19 styles | 1,900 main cases, 158 boundaries, 380 comparisons and 14,837 frames. |
| New style tests | 2,100 main cases without profile warnings, 420 tempo / length boundary cases plus deliberate corruptions. The boundary run counted 38,232 hat adjustments, 8,099 shortened gates, 70 omissions, 18 pickups and 760 individual hat trims. |
| Projection and figures | 127 software frame round trips, 6,746 pitch records and 358 locks. Diagram tests covered 1,585 charts and 9,613 step positions. |
| Guide | 169 guide configurations including shorter study excerpts, 474 active labs and 7,124 linked citations checked. Another 420 renders gave 20 distinct analysis excerpts per style with the cover and seed excluded. The existing HTML test checked 84 configurations and 2,085 encoder lock values. |
| Browser | All six Playwright scripts passed. File and simulated HTTPS launch, source switch, sound locks, kit capture, simulated transfers, backups, error handling, opt-in behavior, real guide download, non-mutation, phone and desktop viewports, expand/collapse and offline links. MIDI denied or simulated. |
| Release | Five temporary packaging tests passed. 32 files inspected, archive CRCs and contents matched, launcher executable, no private directory or development assets. |

These are overlapping suites. The counts do not represent independent hardware measurements. The two initial export failures involved incomplete historical sidechain data and an unused T09 patch. Both were corrected and rerun. Chrome required an approved run outside the sandbox after its sandboxed process aborted. No device was opened.

**Skipped** · hardware-report-test.js, name-regression-test.js, padding-regression-test.js, legacy-palette-test.js and v45-library-smoke.js require the original report, mismatch or historical preset data. Substituting unrelated records would not prove those regressions.

### Reproduction

Run from a source checkout. The tested Node binary was v20.6.1 from the existing local installation. The private run log records absolute commands. The following equivalent commands use node on PATH. Set FIXTURE to a compatible synthetic ForgeSoundLibrary1 JSON and BROWSER_FIXTURE to the synthetic browser fixture. The Playwright runner used the existing Chrome installation, with its Python package on PYTHONPATH and executable in TRAINWRECK_CHROMIUM. Browser tests simulate or refuse MIDI.

```sh
for test_file in test.js project-reset-test.js name-regression-test.js detroit-test.js rumble-test.js arp-track-test.js composition-test.js genre-introduction-test.js mixer-default-test.js sidechain-test.js synth-test.js diagnostic-test.js layout-test.js source-patch-report-test.js; do echo "== $test_file"; node "$test_file"; echo "exit $?"; done
for test_file in auto-test.js hardware-report-test.js padding-regression-test.js acid-phase1-test.js patch-lab-test.js captured-kit-test.js genre-core-test.js genre-test.js native-test.js sound-keep-test.js timbre-variation-test.js readback-retry-test.js melodic-transition-test.js variation-test.js; do echo "== $test_file"; node "$test_file"; echo "exit $?"; done
for test_file in library-import-test.js legacy-palette-test.js v45-library-smoke.js acid-voice-test.js preset-mode-test.js clean-pattern-test.js genre-expansion-test.js harmony-test.js report-test.js source-switch-test.js unison-readback-test.js design-test.js rumble-native-test.js; do echo "== $test_file"; node "$test_file"; echo "exit $?"; done
node profiles-test.js
export TRAINWRECK_LIBRARY_JSON="$FIXTURE"; for test_file in design-test.js layout-test.js source-patch-report-test.js melodic-transition-test.js rumble-native-test.js variation-test.js; do echo "== $test_file"; node "$test_file"; echo "exit $?"; done
unset TRAINWRECK_LIBRARY_JSON
for test_file in course-test.js song-state-test.js score-figures-test.js style-rules-test.js; do node "$test_file" || exit 1; done
node study-samples.js
export TRAINWRECK_LIBRARY_JSON="$BROWSER_FIXTURE"
for test_file in sound-keep-browser-test.py launch-test.py captured-kit-browser-test.py source-switch-browser-test.py browser-workflow-test.py masterclass-browser-test.py; do python3 "$test_file" || exit 1; done
python3 -B release-test.py
python3 -B release.py
python3 -B release.py --check
git diff --check
```

## Files and follow-up

- Runtime changes cover both HTML entry points, Launch.command, app.js, library.js, techno-design.js, native-ui.js, recipe-ui.js, song-report.js, Resources/*.js, style-rules.js, song-state.js, course.js and score-figures.js.
- The test and tooling changes include launch-test.py, masterclass-browser-test.py, course-test.js, score-figures-test.js, song-state-test.js, style-rules-test.js, study-fixture.js, study-samples.js, release.py, release-test.py and .gitignore.
- README, CHANGELOG, PROGRESS and the [architecture](ARCHITECTURE-1.1.0.md) and [listening sheet](LISTENING-1.1.0.md) document the workflow. Private study records are separate. Sources-expanded.csv was already tracked at baseline and remains untouched. No files under References are tracked. No files were staged or published.

The next acceptance gate is the owner-led listening sheet on a disposable project with explicit write consent. Confirm transient balance, actual glide, low-frequency masking, monitor level, T13 output, voice stealing, delay tails and compressor recovery. Exact reconstruction of arbitrary source presets still needs the original data. Binary evidence is missing for new conditional or trigless events, probability, retrigs, independent track scale and length, additional LFO assignments, effect locks and Song Mode. Use written variations and mapped locks until isolated read-back fixtures establish those fields. Additional research is needed for some hybrid styles, source dates, label history and verified video timestamps. No automatic authenticity score or measured sonic success is asserted.
