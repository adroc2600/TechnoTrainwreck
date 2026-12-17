# Techno Trainwreck changelog

## 1.3.4 · 17 December 2026

- Extended bass, chord and lead gates according to genre, phrase position and space before the next attack. Kept the Acid slide chains and left room for T13 arpeggio entrances.
- Adjusted sustain and release for newly synthesized lyrical chords and leads, plus Detroit keys. Older scratch recipes and saved Acid comparisons retain their original settings.
- Added gate bars, overlap and page continuations to the sequencer. Hover labels and guide examples use the encoded LEN.
- Corrected MIDI preview and diagram scaling for track speed. The native track default remains untouched. Nonstandard speeds need a hardware listening check.
- Added gate, envelope, saved-song, guide and WebKit regressions.

## 1.3.3 · 17 December 2026

- Fixed unchanged From Scratch sounds on unchecked tracks during Generate and Both. These actions and sound-only rerolls now compare a synthesis control against the previous sound, including FM Tone alternatives.
- Saved drafts retain their variation through later binding. Selective rerolls keep the previous song if compatible records are missing.
- The palette shows a changed control with before and after values. The eligible count accounts for Preserve current.
- Added deterministic patch, lock, saved-song and simulated WebKit regressions. Listening on hardware is pending.

## 1.3.2 · 16 December 2026

- Fixed native uploads leaving Keyboard Setup at C5 CHRO when the song uses a different key. All six slots now use the resolved root and a measured scale code for Major, Dorian, Phrygian, Mixolydian, Natural minor and Chromatic.
- Other scales keep the destination SCALE with a manual input hint. Each destination keeps its ROOT and SCALE scope, mode and octave. The keyboard update leaves pitches, clocks, presets and chord memory intact.
- The UI distinguishes the current key from pending choices. Read-back, bank inspection and the guide identify keyboard settings and inherited values.
- Added independent scope, key, guide and simulated WebKit upload regressions. Physical confirmation is pending.

## 1.3.1 · 16 December 2026

- Selecting From Scratch now checks compatible records immediately and leaves advanced tools closed. Reconnection can finish an offline scratch draft without regenerating the music.
- One ordinary blank pattern with matching FM Tone records can supply all parts. The app uses the preferred machines wherever available and identifies FM Tone alternatives in the panel and song guide.
- Added automatic selection, cache reuse, reconnect, hybrid row, reroll, lock and native round-trip regressions. The new timbres still need a hardware listening check.

## 1.3.0 · 16 December 2026

- All 21 styles now shape attack placement and gate length independently. Phrases take account of tempo, the patch envelope, competing parts and the section. Selected parts can use a half-speed pad, double-speed percussion or a 15-step percussion cycle against the master pattern.
- Added Root note and Musical scale controls with seeded, genre-weighted choices. Generated pitched parts share the selected scale. A kept sequence anchors the key. The app writes the notes and leaves the device's Keyboard Setup unchanged because the native root, scale and scope fields remain unconfirmed.
- T13 can feed held chords to the native arpeggiator when the phrase has room. Its label follows the actual input, patch and mute state. The guide distinguishes a melodic reply, held chord or unused part from a playable arpeggio.
- From Scratch checks the browser cache first and can read compatible patterns automatically. No separate Read action or preset library is required. Discovery skips upload destinations and checks matching machine records on distinct tracks. Matching records cannot prove that a kit was never edited. Missing machine data leaves a draft and blocks upload.
- The guide now shows local track timing, scale degrees, chord spacing, ARP settings and source notes. It distinguishes proposed values, serialized settings and illustrative playback. Automatic guide saving remains off by default.
- Added offline regressions for rhythms, keys, track clocks, T13, source discovery and guide consistency. Browser tests use WebKit and simulated MIDI. Physical upload, read-back and listening checks remain pending.

## 1.2.0 · 16 December 2026

- Added From Scratch, Preset Library, Saved DN2 Pattern and Hybrid modes. The native-seeded designer remains the default library choice.
- Added initialized-machine capture and import, library-free drafts and binding to matching initialized records. Added original designs for all 21 styles.
- Added independent sound and note actions, sequence locks, unused tracks, per-track pattern transfers and three edit amounts. Keep Sound takes priority on Generate.
- Protected source slots and validated saved voice reservations. Kept the existing whole-kit path and the opt-in upload workflow.
- Added source history, mapped before-and-after settings, practical experiments and diagrams to the HTML guide. Draft and hybrid JSON can be reopened without the source library.
- Tested the new paths with synthetic records and simulated MIDI. Owner hardware read-back and listening checks remain open.

## 1.1.0 · 15 December 2026

- Added a production profile for each of the 21 existing styles. Fresh compositions shape closed hats around the foreground, vary selected build endings and give supporting bass phrases more space. The faster end of 19 styles uses shorter mapped decay targets. The Acid and Detroit lead voices keep their dedicated designs.
- Added track and style listening checks, including warnings about missing foreground attacks, excess overlap, pitch, voice use and competition between low parts.
- Added Quick Reference, Detailed Production Guide and Full Educational Masterclass. Export reads the current song and mutes. The full guide has 23 chapters, pattern differences, track labs, listening comparisons, diagrams and linked study notes. Automatic saving remains optional and initially off.
- Added read-only projection through the pattern encoder. Notes, gates, microtiming, locks, active levels, FX and compressor paths are checked or labeled as draft / unknown. Old incomplete compressor settings generate an explicit warning. Active kit sounds and unused tracks are distinguished.
- Production patch cards show mapped controls. The development page retains diagnostic details.
- Updated launch and packaging checks. Keep the Resources directory with the scripts. Original reference materials, personal presets, sample exports, tests and the development page are excluded from the public application package.

Hardware listening and owner-approved read-back remain pending. No new firmware layout or SysEx field was enabled.

## 1.0.8 and earlier

The README retains the listening-build history, compatibility notes and prior fixes.
