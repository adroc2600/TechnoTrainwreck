# Techno Trainwreck · 1.2.0 work log

## 16 December 2026 · Native sound sources

- Resumed from cd2337d. Preserved whole-kit recall, the default library designer and the existing transfer path. Added a separate initialized-machine designer, individual sound transfers, source-aware guidance, locks for sound and sequence and independent row actions.
- Fixed a stale key during sequence rerolls, original names on T09, missing manual override labels, unsupported held T13 input with ARP off and validation of saved scratch or mixed songs. Retained the verified drums-first layout.
- Validation completed with 45 JavaScript passes, five specific private-fixture skips, seven browser passes and five packaging tests. Both new generation matrices cover 21 styles, 20 seeds and five complexity levels. The 36-file offline ZIP was checked independently. No live device access, no publication.
- See [the implementation report and listening checklist](docs/IMPLEMENTATION-1.2.0.md). Remaining gates include owner-confirmed machine defaults, live read-back on a disposable project with permission, panel checks for unmapped controls and listening.

# Techno Trainwreck · 1.1.0 work log

## 15 December 2026 · baseline and plan

1. Audit complete at fb060a1 (1.0.8). The browser app uses plain scripts. Python serves files on localhost and drives five browser tests. engine → synth → library + techno-design → composition + harmony builds six sections on drums-first-v46. Captured kits and swaps take distinct paths. native.build writes the selected sections to patterns, native-ui handles consent, template checks, USB MIDI, checksums and read-back. Preserve those boundaries. Preset bytes, lane limits and gate quantization take precedence over the design plan. The report mixes snapshots and intentions, repeats calculations and does not offer depth selection. No runtime Resources directory or standalone changelog existed. No private captures available to reconfirm binary fields. Existing Sources-expanded.csv is already tracked. No files under References are tracked.
2. Build an offline citation index, reusable production lessons and individual profiles. Keep raw evidence local. Use stable source IDs and explain confidence.
3. On fresh compositions only, apply bounded phrase and mix choices from profiles. Leave source swaps, locked sounds, upload and firmware checks intact.
4. Project the final song via the existing native serializer for read-only analysis. Distinguish inherited data, software checks and matching device verification.
5. Compose the three guide depths with the same data, embedded figures, reconstruction steps and experiments. Keep saving opt-in.
6. Validate musical behavior, serialization, guide fidelity, preservation, browser flows, sample rendering and offline behavior. Separate fixture skips from passes.
7. Document remaining limitations, publish no files externally, inspect a local allowlisted ZIP and provide a listening plan.

Baseline run on an isolated git archive of fb060a1 with Node 20.6.1. All 42 JavaScript entry points exited zero. 31 ran directly, 11 reported missing fixture skips and 6 of those passed on a separate synthetic library. The multi-style suite covered 1,900 songs, 158 boundary cases, 380 comparisons and 14,837 frames. No hardware tests or device requests.

## End of 1.1.0 software pass

- Knowledge and generation integrated. Four Resources modules serve 21 profiles, 45 study records, 17 techniques and mapped controls. Fresh designs use the new phrase pass. The encoder and SysEx workflow are unchanged.
- Final projection, three depths, 23 chapters and offline diagrams integrated. Export uses current sections and mutes. The profile validation and guide controls are available in the production page.
- Completed the JS, browser and release checks. 41 JS suites passed, five unavailable historical fixtures skipped, six browser scripts passed, five packaging checks passed. The local StudySamples index contains 21 synthetic examples. The 32-entry TechnoTrainWreck.zip was built and inspected.
- No hardware session, no publication, no staging. Next gate is owner listening. Preserve the source bank and the guide with any observations. Obtain separate consent before any device write. Remaining risks and reproduction steps are in [the report](docs/IMPLEMENTATION-1.1.0.md).
