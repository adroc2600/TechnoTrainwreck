# Functional requirements and acceptance criteria

## R01 — Native DN2 generation
Generate musically useful techno starting points at selected genre/BPM/pattern length. Use supported machines (FM Tone, FM Drum, Wavetone, Swarmer) according to role. Native sequencer and sound records must match the app's visible sequence; retain supported pattern locks, modulation, FX, mixer, compressor, unison and arp where relevant. Validate supported limits and avoid mapping original Digitone controls to DN2 without evidence. Unused tracks are empty/inactive, not stale content. User can use all 16 when suitable, but do not force all roles into every song.

## R02 — Stable track roles
Historical V4.8 layout, with explicit current anchors:

| Track | Role | Status |
|---|---|---|
| T01 | Kick | Required |
| T02–T07 | Other drums/percussion | Grouping required; exact individual assignments verify locally |
| T08 | Bass | Historical stable anchor; verify current code |
| T09 | Rumble | Required |
| T10 | Chord/stab | Historical |
| T11 | Lead/acid as appropriate | Historical lead role; verify acid mapping |
| T12 | Atmosphere | Historical |
| T13 | Arpeggio | Required if native arp used |
| T14 | Drone | Historical |
| T15 | Rhythmic texture | Historical |
| T16 | Transition FX | Historical |

Do not import conflicting track layouts from standalone educational PDFs. Keep UI, guide, hardware names, roles and routing aligned. Assign actual machine by role and genre; do not treat the role as a machine.

## R03 — Preset modes and selective regeneration
- Native compatible seeds are the reliable default where current design supports them. Preserve existing-library mode unchanged sound bytes; distinguish captured-kit reuse vs native-seeded mutation; explain modes plainly.
- Scan and catalog with accurate counts: found, supported, converted, rejected and reason, deduplicated, usable. Do not present incompatible formats as native supported. Keep original preset bytes immutable. No unverified conversion promoted to production.
- Sound selection controls apply when changed as intended; no surprise locked kick or silent override. Track keep/change choices honored independently. Show what changed and why, actual names and roles.
- Regression example: owner selected only kick to change but saw 13 of 16 eligible patch records changed. Test one-track and multi-track selection against binary patch records, not merely UI. Retain locked records across subsequent generation, except separately authorized edits to sequence or globals. A no-op selection must not mutate sound bytes. Distinguish expected metadata-only changes and disclose them; do not hide actual patch changes behind normalization.
- Preserve seed identity, machine compatibility and bounded edits. Prevent role mismatches, extreme random settings and loss of voice headroom. Do not silently substitute random presets when generation fails.

## R04 — Arp, unison, and voice allocation
Native arp is a deliberate musical option. A genre/arrangement may omit it; when used, T13 must have arp enabled in final native data and actual playable source trigs/notes consistent with the mode and intended phrase. A single trig can be valid for a native arp if enabled and the programmed note/interval content produces a phrase; a lone repeated note with arp off is not proof of arp. Distinguish native arp from a manually programmed arpeggiated sequence. Do not label a manual sequence as native arp. Retained patches must report their actual arp settings, not intended settings. Check mode, rate, range, note offsets and other supported controls against firmware and validated fields before using them. Unison can be active independently; validate voice cost and spread. User previously confirmed unison was on but arp was not. Guide must accurately describe both.

## R05 — Low-end, rumble and sidechain
T01 kick supplies detector where native routing supports it. Kick should remain clear; duck bass and rumble as requested. Rumble T09 is a low-frequency kick-related tail or credible native equivalent, not merely a random bass preset called rumble. Shape onset, decay and spectral space to complement kick; avoid excessive low-end stacking. If the device cannot reproduce an intended technique, describe the approximation. Verify detector source, target routing, bypass, threshold/ratio/attack/release/mix, gain reduction on hardware and actual audible effect. Don't assume a correct-looking UI proves audible ducking. Preserve dry kick/low-end balance where appropriate.

## R06 — Arrangement and variation
Avoid abrupt pattern A1→A2 changes. Build coherent motifs, related kits, phrase-length evolution, and transitions. Add fills/mutes or controlled timbral/velocity/probability variation where native support verified. Maintain identity across patterns; avoid randomizing everything. Swing should be intentional, exposed/accurate if supported, and documented. Six-pattern development was reported historically; audit current behavior and support requested pattern length/count without silently truncating. Patterns are playable native patterns, not only visual mockups. Use one seed for reproducibility and permit deliberate variation.

## R07 — Upload workflow
Retain visual sequencer while sending all intended native settings. Consolidated upload section below Generate. Current-song upload sends current generated song immediately once setup/consent are satisfied; must not generate a new song or require a second generated button. Auto-upload opt-in, backup off by default, no repeat backup prompts. Keep explicit destructive initialization confirmation where appropriate; simplify UI without removing safeguards. Verify target bank/slots, stop playback and avoid writing an active destination where required. Historical default bank H then A; audit current behavior and preserve user selection. Do not infer physical project or currently selected pattern without evidence. Native read-back compares actual returned data and reports mismatch locations, errors and recovery clearly. Repeated upload after recoverable failure must work; no sticky failure state. Handle disconnected MIDI, timeout, unsupported firmware, short payload, wrong destination, partial upload and read-back mismatch honestly. No silent success.

## R08 — Educational HTML and UI
Guide begins with genre description and arrangement goals; includes per-track native recipes, actual preset/machine, actual changed/retained settings with musical reasons, sequence details, mixer levels, compression/routing, and pattern development. Show actual native arp/unison settings when relevant, including off/unused states. No raw hex/16-bit record tables in production guides. Save HTML guide on generation OFF by default; retain manual export. Remove duplicate preset-preserved inspector text and obsolete experimental native pattern sync panel from production; keep developer tools separated. Make buttons work, show clear states and actionable errors. Keep guide/visual/hardware consistent from a common resolved state. Explain any unverified or approximate techniques explicitly.

## R09 — Versioning and distribution
Display release version inside app, README and release notes. App ZIP exact `TechnoTrainWreck.zip`, no version in filename. Brand Techno Trainwreck; no misleading alternate firmware claims. Maintain Mac-friendly browser workflow and GitHub Pages edition where supported; do not require Xcode. Prefer existing runtime; Python is acceptable if needed, not an automatic dependency. Respect preset licenses, no private sound packs or API secrets in public distributions.
