# Project context and architecture

## Evidence labels
- **Requirement:** explicit owner preference or reported expectation.
- **Historical:** earlier implementation or assistant-reported result; may have changed.
- **Unverified:** needs current local code inspection, fixtures or live hardware.
- **Proposal:** recommended engineering approach, not claimed existing feature.

## Product history
TTW originated as Techno Forge, a USB-connected Digitone II techno generator. Desired controls include genre, BPM, pattern length, modulation complexity, automatic machine selection, selective sound changes, and native uploads. Early examples requested 138 BPM Detroit techno, 4 bars, 75% modulation and all 16 tracks. This is a test scenario, not a requirement that every song use 16 tracks.

- Historical V3.x–4.x: native preset scanning, generation, compression/routing, browser visual sequencer, native pattern serialization, verification, HTML guide. Format v1 migration was reportedly derived from 34 real v1/v3 pairs; v2 migration was synthetic/unverified; v0 catalog-only. Validate before relying on any conversion. Older counts included 713 usable destination-format records and 516 native-cache records; these are snapshots, not assertions about current library.
- Historical V4.4: one upload comparison differed in two bytes (99,838/99,840); trimming unused preset-name padding reportedly fixed this comparison. A subsequent failed upload could block later attempts via stale failure state; recovery allowed another upload. Repeated real-device reliability was not established.
- Historical V4.8: native-seeded sound design, reportedly 939 bundled preset records, local Mac `Launch.command` using localhost:8781/?v=4.8. Production and developer modes separated; native-seeded generation, unchanged-library, captured-kit modes; experimental from-scratch synthesis developer-only; 16 recipe panels. Verify that launch path and counts still apply, and do not restore an older architecture automatically.
- Historical 0.93: browser/GitHub Pages edition opened index.html; private presets were not bundled; optional local launcher. Check current release structure before editing.
- Latest recovered assistant report 1.0.2 (Dec 11): genre-first redesign with 21 genres, foreground and low-end strategies, machine-specific recipes, fewer active tracks, six-pattern development, TTW hardware names, retained acid engine; software tests reportedly passed, live hardware and audition not verified. Later exchanges addressed selective patch regeneration and arp discrepancies. Current version and complete commit history unavailable in this handoff.

## Conceptual data flow (audit against code)
1. UI options → validated generation config + seed + requested track changes.
2. Genre profile → musical plan (roles, active tracks, rhythmic/harmonic motif, pattern development, low-end/foreground strategy).
3. Preset library + native format compatibility → select role-appropriate seed records; preserve locked sounds.
4. Machine-specific bounded parameter edits → final sound records; sequence generation → notes, trigs, locks, lengths, conditions, microtiming, arp state where supported.
5. Mix/FX/compressor state + arrangement + tracks → canonical resolved song representation (proposal if current code lacks one).
6. Visual sequencer and guide derive from resolved song; hardware encoder generates native pattern/patch data. Upload targets correct bank/pattern, verifies read-back, displays truthful success/failure state.
7. Export and release packaging preserve actual version and privacy constraints.

## Local audit checklist
Identify entry points, file layout, languages, dependencies, browser constraints, release scripts, UI state handlers, generator, genre profiles, RNG, machine maps, track maps, preset cache and scans, MIDI/SysEx encoder/decoder, upload state machine, read-back diff, guide rendering and tests. Map each conceptual component to actual path and symbol. Inspect any existing AGENTS.md or nested agent guidance. Identify where generation mutates data and where guide values come from. Document supported firmware versions from local references, not assumptions.

## Historical routing detail (verify before changing)
V4.8 README was reported to use T01 compressor detector, targets T02/T03/T08–T12/T14–T15, threshold raw 24, attack raw 0, release raw 40, ratio index 5 (reported 8:1), mix 127. Kick/shared FX returns/inputs bypass. These are historical raw/index values, not universal units or a mandate to restore them. Determine what current OS actually supports. The user reported compressor UI/routing looked correct but audible ducking was lacking. T09 rumble historically derived from FM Drum kick copy where possible. Verify both audible and encoded behavior.

## Project assets not included
Latest local application, native device captures, commercial or personal sound packs, full Studio chat archive, user manuals, and full source CSV are not bundled. Use private local copies and licenses. No exact latest source file paths or native byte offsets have been inferred.
