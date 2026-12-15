# Architecture · Techno Trainwreck 1.1.0

## Runtime

The production entry point is index.html. The classic scripts load in a fixed order on a file URL or static HTTPS origin. They expose globals and, for the data and generation modules, CommonJS exports for Node tests. There is no application server dependency. The optional Launch.command starts server.py on loopback with caching disabled. Development diagnostics remain in index_dev.html.

### Composition

1. engine.js supplies the 21 genre names, ranges, scale choice, seed and 16-track layout. synth.js plans voices with composition.js, mix-design.js, patch-lab.js and voicing.js. genre-study.js supplies the established identity and teaching material.
2. Resources/styles.js joins those existing profiles with independent foreground roles, accents, cadence rules, gate and mix limits, listening references and explicit stylistic failures. Resources/techniques.js, controls.js and sources.js contain authored lessons, parameter interpretations and bibliographic records. These are local scripts so opening the application from disk needs no fetch or PDF reader.
3. library.js chooses compatible sources, applies captured kits or invokes techno-design.js in the internal role order. style-rules.js supplies tempo-dependent contour changes before the existing editor checks each machine and target. The existing editor still controls native writes to the in-memory sound record. No protocol field is added.
4. The established harmony and performance stages run after physical layout resolution. For a fresh assignment, StyleRules.shape applies one bounded pass to upper percussion and supporting bass, then updates the working tracks. Its recorded change counts describe initial generation. Locks, T01 attacks, T13 input and Acid gate shapes are preserved. Captured levels remain untouched. source-switch.js bypasses this pass on sound swaps. The legacy procedural draft path remains separate.
5. The app stores the actual song. Mutes remain a separate export input. The grid, source controls and upload continue to use the current edited song. Recipe cards call the read-only validator, parameter and ARP helpers. Warnings are listening cues and never block a deliberate edit. No regeneration loop runs.

### Upload and export

- native-ui.js retains the consent, firmware, destination, backup, transfer and read-back path. For each of six slots it builds a kit with ForgeLibrary.makeKit and writes the song via ForgeNative.build to an in-memory template before transport. Native encoder, transport functions, source-switch code, compatibility checks and project reset logic were left intact.
- Export calls ForgeReport.make(song, context). Depth is quick, detailed or full. Bank, muted indices, current keep selection, last changed records and matching verification context accompany the song. Changing guide depth performs no musical operation.
- SongState.project uses the same kit builder, lock planner and binary encoder for materialized songs. Synthetic destination space only provides structure for decoding the owned fields. Known preset bytes are interpreted using the existing sound map. Each active trig is compared against the notes, velocity, quantized length and signed timing, with chord order and lock lanes checked independently. Effective levels, sends, shared FX, compressor membership and detector are projected separately. Unsupported or inconsistent state raises an error. Legacy incomplete compressor selections are explicitly excluded with a warning. The real uploader still requires complete valid values.
- A matching upload fingerprint and bank let the UI supply the expected payload for previously verified slots. A mismatch withdraws that verification. Stored settings can change later. Generating a guide does not poll the device. Procedural drafts remain projections until initialized. Synthetic examples do not establish hardware behavior.
- song-report.js adapts the existing genre, Acid, Detroit, harmony, source and lock worksheets to active events. course.js composes the chosen chapter set and uses score-figures.js for SVG. Final events provide notes and gate data. Original song metadata supplies context and labels. Chapter 22 shows qualitative checks and limitations. Voice counts are written-overlap estimates. No audio is synthesized, measured or streamed by this analysis.

## Extension and release checks

Keep source media, local paths and research notebooks in ignored References. Add a public identifier, title, source, section, rights and an original transferable finding to Resources/sources.js. Link lessons and profiles by ID. Supply mapped panel operations only with evidence and leave unknown values unresolved. Test profile identity, edge conditions, all depth renders, muted and retained states, byte round trips, browser launch and stored results. Separate listening from software acceptance.

release.py compares the asset graph against an ordered explicit list, rejects linked files and unexpected dependencies, writes a temporary archive, compares every entry and mode, then installs the checked local ZIP. python3 -B release.py --check inspects it independently. Scripts, samples, development reports and originals stay outside the release. No public deployment is performed.
