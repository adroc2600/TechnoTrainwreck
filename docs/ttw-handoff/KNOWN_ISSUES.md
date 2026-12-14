# Known issues and priority queue

Status as of handoff: reconstructed from conversations, not confirmed on current local code. Reproduce before fixing; do not assume a historical bug remains.

| Priority | Issue | Evidence / status | Next check |
|---|---|---|---|
| P0 | Native upload safety and data integrity | Historical H01/A01 read-back mismatch, two padding-byte discrepancy and stale failed state; reportedly fixed in prior builds but reliability unverified | Verify actual targets, decoder, padding normalization, repeated transfers, failure recovery, unchanged unrelated slots; disposable project only |
| P1 | T13 native arp vs guide | User reported T13 unison was on, native arp off, sequencer showed one note; user explicitly wants optional arp only on Arpeggio track with accurate guide | Trace generation, final patch/track/pattern state, encoder and guide; test native arp present/absent/retained |
| P1 | Selective sound changes | User reported kick-only selection still showed 13/16 eligible patch records changed (T03/T04 etc.) | Compare prior/new raw track patch records and effective config; find mutation, fallback or reporting path; preserve locked records |
| P1 | Audible sidechain / rumble quality | User repeatedly reported sidechain not doing anything; later said displayed routing looked OK. Rumble sounded unlike a true rumble | Verify native detector, routing and actual gain reduction; audition controlled kick/bass/rumble solo and bypass comparisons |
| P2 | Genre credibility and non-drum sound quality | Drums previously sounded OK, other sounds poor, acid incorrect; 1.0.2 redesign reportedly improved structure but audition not confirmed | Compare genre profiles with same seed/BPM where useful; inspect native recipe choices and hear output |
| P2 | Pattern transitions and variation | Abrupt A1→A2 and insufficient variation reported; later six-pattern development redesign not verified | Ensure motif/kit continuity, phrase boundaries, fills, native serialization, swing |
| P2 | Documentation accuracy | Guide reported features not present on hardware; previous raw word tables and verbose preserved preset text unwanted | Derive guide from final decoded state; test no contradictory claims, no raw tables |
| P2 | UI and upload behavior | Past Generate/Load buttons failing, sound controls not applying, duplicate upload, kick lock ambiguity | Browser smoke tests; one action/one upload, immediate config changes, accurate lock state |
| P3 | Preset version support and privacy | Old v2 converter unverified, v0 catalog-only, changing library counts; historical local/bundled vs public distinction | Inventory format mapping, source provenance and counts; reject unsupported records safely |

## Previously reported fixes worth protecting
- Name padding normalization and read-back recovery (not blanket permission to ignore mismatches).
- Native-seeded mode, unchanged preset preservation, captured-kit mode, production/developer separation.
- Consolidated upload, optional backup off, Save HTML off, visual sequencer retained.
- Drum grouping, T09 rumble, native guide recipes, genre-first layout and fewer active tracks.
- Correct product name and archive naming.

## Bug report template
Version/commit; OS and device firmware; browser/launcher; MIDI transport; genre/BPM/seed/pattern length; changed/kept track selection; target bank and pattern; expected vs actual app state; expected vs actual hardware state; guide excerpt; reproducible steps; screenshot/log with secrets removed; audio clip if available. Do not send private presets or full device memory dumps to public services.
