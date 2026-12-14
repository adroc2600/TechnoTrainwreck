# Testing and release validation

## Evidence levels
A: static code inspection. B: executable unit/integration or simulated MIDI test. C: native fixture round-trip using known hardware captures. D: live disposable-project hardware read-back. E: audible audition. Record highest achieved level per requirement; never equate simulated or byte tests with live sound quality.

## Software regression matrix
| ID | Scenario | Expected result |
|---|---|---|
| T01 | Same supported config and seed twice | Deterministic musical and native payload state, excluding explicitly documented volatile metadata |
| T02 | 138 BPM Detroit, 4 bars, 75% modulation, 16 tracks requested (if supported) | Correct config reflected in actual native lengths/tempo/track usage; no silent truncation or unsupported field assumptions |
| T03 | Acid/Detroit/dub/hard plus all current genre IDs | Valid, distinguishable role/arrangement decisions; all machine parameters in verified ranges |
| T04 | Only T01 sound change selected | T01 eligible change; other patch records unchanged; report matches actual diff |
| T05 | No sounds selected, arbitrary subset, all selected, retained kick | Exact keep/change contract; selection state reset/persist only as intended |
| T06 | Arp intentionally on for T13 | Native decoded enabled state, valid phrase/trigs/notes, guide and visual accurate; no other track assigned native arp by generator |
| T07 | No arp chosen; retained and empty T13 variants | No accidental arp; guide states actual on/off/unused; stale active data cleared for empty tracks; retained state accurately described |
| T08 | Unison on and off independently of arp | Final decoded settings and guide consistent; voice allocation limits checked where supported |
| T09 | Compatible seed, captured kit, unchanged-library, unsupported formats | Correct machine, valid data, no silent fallback, no mutations in preserve mode, truthful counts |
| T10 | Native sound/pattern encode-decode | Known captures round-trip; unknown bytes preserved or documented; checksum and length correct; explicit errors on malformed inputs |
| T11 | T01 detector + bass/rumble routing | Decoded detector/target/bypass settings match resolved config and guide; no claim of audible ducking |
| T12 | Pattern transitions, lengths, locks, empty tracks | Actual sequence matches visible pattern; coherent motif; no ghost trigs/stale sounds |
| T13 | Generate then upload current song | Exactly same song identity/payload; no regenerate; single upload action, no duplicate prompts; auto-upload opt-in |
| T14 | Disconnection, timeout, NAK/mismatch, retry | Honest failure, safe cancellation, recoverable state; subsequent upload allowed; no false success or unrelated write |
| T15 | Bank A/H and boundary slots, target selected changes | Correct addresses and no out-of-range writes; safe target validation and read-back of intended slot |
| T16 | Fresh production UI | Save HTML off, backup off, no experimental panel, functioning controls; manual HTML works |
| T17 | HTML guide vs final decode | Actual track/recipe/mix/arp/unison/sequence facts; no raw words; valid HTML, escaped preset names, no stale state |
| T18 | Browser/local launcher/GitHub Pages release where supported | Existing startup works; no private presets or keys in public build; version consistent, exact archive name |

Add tests to actual runner and report commands. If a fixture cannot model native behavior, mark it unsupported rather than fabricating expected bytes. Compare semantic decoded fields as well as raw bytes. Normalize only proven volatile/name-padding fields, and retain raw differences in developer logs.

## Live hardware acceptance (owner-approved only)
1. Record app version, device firmware and transport. Use a disposable project; protect valuable patterns. Stop playback; leave Song/Perform Kit modes where applicable. Historical README recommended parking outside destination slots (H15 for banks A–G; A15 for H); validate this against actual destination selection and current device workflow. The app may not know the physical project/pattern.
2. Generate a small known song, export guide, record selected target and read-back baseline. Confirm overwrite scope and chosen bank/slots. Keep auto-upload off until ready.
3. Upload once. Inspect hardware pattern, tempo, track roles/machines, note trigs and relevant locks, arp/unison, mixer, FX and routing. Compare app/guide vs hardware; save sanitized logs and decoded diffs.
4. Play and audition kick, bass and rumble separately and together. With safe listening levels, compare compressor active/bypassed or controlled threshold changes; verify kick triggers measurable/audible gain reduction on intended tracks, and recover baseline. If no difference, inspect source level, detector, routing, threshold, mix and timing. Check kick clarity and rumble tail.
5. For arp test, verify T13 arp page and relevant note content on device, then listen. Repeat with a song not using arp; verify off/empty or intentional retained state. Check unison independently.
6. Play multiple patterns across boundaries, listen to transitions, voice stealing, excessive tails, repetitive or random motifs. Repeat at least one acid and one contrasting genre. Capture short audio if the owner chooses.
7. Retry after safe simulated/recoverable failure, and perform repeated uploads only to authorized disposable targets. Compare unrelated slots if possible. Do not induce hardware disconnection mid-write merely to test failure without explicit approval.

## Release checklist
- [ ] Version discovered from actual source and updated consistently if releasing.
- [ ] Changed files and test outcomes documented; failing/skipped checks explicit.
- [ ] Regression matrix relevant rows pass; hardware/audio status reported separately.
- [ ] Guide matches final data; selected/retained tracks verified.
- [ ] No unintended changes to user files, private packs, settings, keys or fixtures.
- [ ] Release notes accurately describe changes and limitations.
- [ ] App archive `TechnoTrainWreck.zip` only when requested; inspect contents and integrity.
- [ ] No Git push/tag/publish without permission.
