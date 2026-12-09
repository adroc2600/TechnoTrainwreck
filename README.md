# TECHNO TRAINWRECK

**Every disaster is a learning opportunity.**

An unofficial, experimental techno generator and educational sound-design lab for the Elektron Digitone II (DT2).

**Current version:** 0.92 · **Platform:** macOS / Chromium-based browser · **Status:** experimental, AI-assisted development

> Bad techno is not necessarily a bad lesson. The goal is to learn how to make techno, not to have an algorithm make good techno for you.

## What is Techno Trainwreck?

Techno Trainwreck (formerly Techno Forge) is a personal project built through vibe coding, AI-assisted research, experimentation and a considerable amount of trial and error. It generates a techno arrangement for the Digitone II and an illustrated educational guide explaining how that arrangement was constructed.

Some results may be useful. Others may fully justify the name. The generated music is intended as a **starting point for experimentation**, not as a finished track or a replacement for musical judgment.

The real value is in taking the generated patterns apart, understanding the synthesis and sequencing choices, changing the parameters on the instrument, and eventually building your own sounds and arrangements from scratch.

**Generate. Audition. Cringe. Learn. Repeat.**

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

- **Eight techno styles:** Detroit, Hard, Dub, Classic, Hypnotic, Industrial, Minimal and Melodic Techno.
- **16-track arrangements:** seven drum/percussion roles, bass, rumble and seven melodic, atmospheric or transition roles.
- **Six linked patterns:** Intro, Groove, Breakdown, Build, Peak and Outro. Choose 1, 2, 4 or 8 bars per pattern.
- **Machine-specific sound design:** native-seeded edits to compatible Digitone II presets, including role-specific oscillator, envelope, filter and effects shaping.
- **Three sound-source modes:** generated native-seeded patches, compatible unchanged library presets and captured hardware kits.
- **Sequencer controls:** tempo, complexity, seed, timing, editable trigs, track mutes and pattern previews.
- **Low-end design:** dedicated kick, pitched bass and FM Drum-based rumble, with filtered delay, reverb and configurable compressor routing.
- **Hardware integration:** experimental native pattern/kit upload over USB MIDI/SysEx, destination checks, byte-level read-back verification, optional backups and read-only recovery tools.
- **Exports:** standalone illustrated HTML guides, song JSON, MIDI and native pattern files (where compatible source data is available).

The instrument produces the actual audio. This is not a software synthesizer or a finished audio renderer. Native parameter programming and legacy live MIDI playback are separate workflows.

## The educational HTML guide

The guide is arguably the most useful part of the project. Export it using **Export illustrated HTML guide** after generating a song. Automatic guide export is off by default.

The standalone report includes:

- Sound-design intent and listening targets for all 16 tracks.
- Individual patch labs covering the selected synthesis machines and the actual generated or inherited settings.
- Illustrations of waveforms, envelopes, modulation and signal flow.
- Sequencer grids, notes, chords, parameter locks and arrangement timelines.
- Track levels, AMP volumes, pan, drive, chorus/delay/reverb sends and compressor routing.
- Shared effects and compressor settings, including pattern-specific values.
- Kick, bass and rumble mixing exercises.
- Linked-transition analysis showing continuing, entering and leaving musical layers.
- Listening exercises, explanations and suggestions for modifying the generated sounds.

The graphics are teaching illustrations, not measurements of the hardware's audio. Where native settings cannot be mapped reliably to the front-panel display, they are identified as inherited or raw device values rather than presented as calibrated Hz, dB or milliseconds.

## Requirements

- macOS (the supplied launcher targets macOS).
- Python 3 for the local HTTP server.
- Google Chrome or Microsoft Edge with Web MIDI and SysEx access. Safari is not supported for this MIDI workflow.
- Elektron Digitone II and a USB data connection for hardware audition, preset scanning and native uploads.
- Compatible preset records or an auditioned hardware kit for native sound assignment. The public release ships without private presets.

Native write support is deliberately restricted in 0.92:

| Digitone II firmware | Native write support |
| --- | --- |
| OS 1.12, build 0062 | Recognized pattern layout |
| OS 1.10D, build 0049 | Recognized pattern layout |
| Other versions/builds | Not supported for native writes |

These are the firmware identities recognized by the current code, not a guarantee of safe operation. Do not downgrade your instrument for this project. Check the version on your hardware before uploading.

## Installation

1. Download the project files or extract a release ZIP to a local folder.
2. Close any previous Trainwreck/Forge server and browser tabs.
3. Open `Launch.command` from the extracted folder. If Finder blocks the launcher or it is not executable, use Terminal in that folder:

   ```bash
   bash Launch.command
   ```

4. The launcher starts a local server and opens Chrome or Edge at <http://localhost:8781/?v=0.92>.
5. Leave the Terminal window open while using the app. Press `Control-C` there to stop the server.

Alternatively, from the application directory:

```bash
python3 server.py 8781
```

Then open <http://localhost:8781/> in Chrome or Edge. The server binds to the local loopback interface. No build step is required to launch the app.

The developer interface is available at <http://localhost:8781/index_dev.html>. Close the production tab before opening it to avoid competing MIDI connections.

## First connection: your sound library

No private presets are included. On a fresh browser profile, connect the Digitone II over USB and allow MIDI/SysEx access. The default native-seeded mode automatically scans the current project's 128 pattern kits (read only), then checks +Drive sound banks if any roles remain uncovered. Save your project and stop playback before connecting. If coverage is insufficient, load a factory/demo project if available or import compatible sounds, then use **Scan again**. Return to a disposable scratch project before uploading.

- Scans cache preset records locally in browser storage (`forge-library-v1`). They do not write `personal-library.js` or upload records to a cloud service.
- **Save sound library** downloads `forge-sound-library.json`; **Import presets / library** restores a compatible JSON export. Keep your backup private. The cache belongs to the browser profile and local origin (port 8781); clearing site data removes it.
- `library.js` is application code and must stay in the repository. `personal-library.js` is an optional manually supplied local preset bundle, not a scan output. The included local server returns an empty JavaScript response when it is absent, so a clean install has no missing-script error.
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

Keep automatic upload and project-wide initialization disabled until you understand the workflow. Initialization is a separate, potentially destructive operation affecting patterns/kits across the current project. Do not use it on any project containing work you want to keep.

If a transfer fails, stop and inspect the read-only recovery report and original backups. A partially completed upload can leave modified slots behind. Successful read-back verification proves that the expected bytes were returned, not that the sound is good or that every interpretation of the native format is correct.

## Quick start: your first learning session

1. Choose **Dub Techno** or another genre and start with four-bar patterns at moderate complexity.
2. Select **Generate new patches from native sound templates**. Import or scan compatible sounds if the application lacks suitable native seeds; alternatively, capture a kit you have already auditioned on the hardware.
3. Click **Generate new song**, inspect the patterns and export the HTML guide.
4. If using the instrument, complete the hardware precautions above and click **Upload current song to Digitone II**. Wait for the slot-by-slot verification result before playing the patterns.
5. Audition the Groove pattern (slot 02 of the selected bank). Solo T01 and T09 to study the kick and rumble relationship.
6. Solo the chord stab, lead and arpeggio in their active patterns. Compare the guide's SYN, FLTR and AMP settings with the hardware.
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
- The latest release has not undergone a complete live hardware upload or audio audition. Some legacy tests require private fixtures; others have outstanding failures.
- The current app preserves some internal `Forge` names, storage keys and `TF` hardware markers for backward compatibility.

### Research and acknowledgments

The following resources informed parts of the design; this is not a claim that every linked resource or book has been read in full.

- [Elektron Digitone II support and manuals](https://www.elektron.se/support-downloads/digitone-ii)
- [Miller Puckette — The Theory and Technique of Electronic Music](https://msp.ucsd.edu/techniques.htm)
- [Andrew M. Olney — Computational Thinking through Modular Sound Synthesis](https://olney.ai/ct-modular-book/)
- [Attack Magazine — Dark Techno Rumble](https://www.attackmagazine.com/technique/beat-dissected/dark-techno-rumble/)
- [Attack Magazine — The Theory of Techno Parallel Chord Stabs](https://www.attackmagazine.com/technique/tutorials/the-theory-of-techno-parallel-chord-stabs/)
- [SYXGRID Digitone II community mapping](https://github.com/xrcstrecords/syxgrid-digitone-ii)

See `RESEARCH.md` for implementation context and research limitations, and `Sources-expanded.csv` for the broader reading catalog. References are not endorsements or evidence of official Elektron affiliation.

### Developer notes

The app is built with HTML, CSS and JavaScript, served locally by Python 3. Browser MIDI is used for hardware communication. The main areas are:

| File | Purpose |
| --- | --- |
| `index.html`, `app.js` | Main interface and application behavior |
| `engine.js`, `composition.js`, `voicing.js` | Pattern generation, musical arrangement and voicing |
| `techno-design.js`, `synth.js`, `library.js` | Sound design and compatible preset assignment |
| `mix-design.js`, `sidechain-ui.js` | Mixer and compression controls |
| `native.js`, `native-ui.js` | Experimental native encoding, scanning and transfers |
| `song-report.js`, `patch-lab.js`, `masterclass.js` | Educational report and patch exercises |
| `server.py`, `Launch.command` | Local server and macOS launcher |

Node.js is required for JavaScript regression tests, not for ordinary app use. For example:

```bash
node report-test.js
node sidechain-test.js
node project-reset-test.js
```

The native-seeded design and library-dependent tests require compatible preset fixtures. Without one, these tests print an explicit SKIP rather than fail or claim to pass. To run them using your own exported JSON:

```bash
export TRAINWRECK_LIBRARY_JSON=/path/to/forge-sound-library.json
node design-test.js
node rumble-native-test.js
node melodic-transition-test.js
node source-patch-report-test.js
```

The browser workflow test also accepts this environment variable (requires Python Playwright and Chromium); hardware-report and mismatch tests require their specific capture JSON as a command-line argument. Do not commit any of those fixtures.

 The full private test environment is not necessarily reproducible from a public distribution. The 0.92 release changes musical generation and cache reuse while retaining native transfer safeguards; software regression checks do not substitute for safe hardware audition.

## Feedback

Constructive criticism is welcome, especially from Digitone II users who understand FM synthesis, techno production or Elektron sequencing.

Useful feedback includes the app version, hardware firmware, genre, seed, sound-source mode, affected track and pattern, expected behavior, actual behavior, and a short audio example where appropriate. Suggestions for better synthesis recipes, clearer explanations and smoother arrangements are especially valuable.

Please review any exported diagnostics before sharing them; they may include your own preset or pattern data. Do not post private or commercially licensed sound records.

## License and affiliation

Techno Trainwreck is an independent, unofficial project. It is not affiliated with, endorsed by or supported by Elektron. Digitone II and Elektron are names of their respective owners.

This public release does not assign a software license. Consult the repository's license, if one is provided. Third-party code, presets and other materials may have separate terms; the availability of this project does not imply permission to redistribute those materials.

---

**Techno Trainwreck — Every disaster is a learning opportunity.**
