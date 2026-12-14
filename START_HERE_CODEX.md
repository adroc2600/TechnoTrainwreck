# Techno Trainwreck — Codex migration
Prepared 2026-12-14 • private development handoff • not an application release

## Installation on macOS
1. Make a backup or Git checkpoint of your newest working local Techno Trainwreck folder. Do not replace it with an older archive.
2. Unzip this migration archive separately. Copy `AGENTS.md` and `START_HERE_CODEX.md` into the application root (the folder containing the existing README and application entry point). Copy the `docs/ttw-handoff` directory into the application's `docs` directory. If a file already exists, review and merge rather than overwrite. Keep the existing README, changelog, and application files intact. Copy the `References/` folder into the application root. **Merge the included `.gitignore` rule into your existing root `.gitignore` before staging anything; do not overwrite existing ignore rules.** See the Git setup below.
3. Open the application root with VS Code → File → Open Folder. Open Codex, sign in using ChatGPT, and start a new session in this folder. Use restricted workspace access and review requests for network, hardware, or destructive operations.
4. Copy the initial prompt below. Do not ask Codex to regenerate the app from scratch.
5. Save the resulting audit as `docs/ttw-handoff/LOCAL_AUDIT.md` and review it. Then give Codex one concrete bug or feature at a time.

## Git setup: keep references local
In VS Code, open the terminal at the repository root. Run the following macOS-compatible commands to add the rule without replacing your current `.gitignore`:

```sh
touch .gitignore
grep -Fxq '/References/' .gitignore || printf '\n# Private local reference materials\n/References/\n' >> .gitignore
git check-ignore -v References/README.md
git ls-files -- References/
```

The check-ignore command should identify `/References/`. The last command should print nothing; if it lists files, those files are already tracked and must be addressed separately. Do not delete your local files or rewrite Git history. If you explicitly decide to stop tracking already tracked references, review `git rm -r --cached -- References/` before committing; this keeps files on disk but removes them from the index. Previously published content may still exist in history. Commit the merged `.gitignore`, not the references. When sharing the application ZIP, explicitly exclude `References/` (Git ignore alone does not affect arbitrary ZIP scripts).

## Initial prompt (copy into Codex)
> You are continuing development of Techno Trainwreck for the Elektron Digitone II. Read AGENTS.md and every Markdown file in docs/ttw-handoff, then inspect References/README.md and consult the relevant local reference materials. Keep References/ ignored by Git and verify no private reference files are tracked. Inspect the actual local source, existing README, changelog, tests, build/version files and any local captures. Determine the current version, application architecture, track-role schema, preset formats, hardware serialization, MIDI upload/read-back, generation, and documentation pathways. Compare current behavior against the handoff; do not blindly restore older implementation values. Produce a read-only audit with file paths, code symbols, tests, confirmed behavior, discrepancies, and recommended next actions. You may write only docs/ttw-handoff/LOCAL_AUDIT.md; do not change application behavior, install dependencies, or send MIDI/SysEx. Pay special attention to T13 arpeggiator versus actual sequence data, selective regeneration and accurate guide output. Preserve existing working behavior. Distinguish tests you actually ran from proposed tests and hardware checks. Stop after the audit for my review.

## First implementation prompt after audit
> Fix the highest-priority confirmed arpeggiator/documentation inconsistency identified in the audit. Songs do not all need arpeggios. Whenever a generated song uses a native arp, it must be on T13, the Arpeggio track, with actual enabled native arp data and musically meaningful triggers/notes. Do not turn every song into an arp song. The generated guide must describe the actual serialized and retained state, including whether native arp is on/off and the real unison setting. Add regression tests for arp-enabled, arp-disabled, retained, and unused tracks, including final decoded native data where supported. Inspect and preserve unrelated track records. Show the diff, test results and any checks requiring my physical Digitone II. Do not upload without my permission.

## Continuing the workflow
- Start new tasks with a clean Git status if possible. If changes are already present, inspect and preserve them. Do not reset or discard uncommitted work.
- Report the problem with a screenshot, genre, seed if available, BPM, pattern length, selected changes, version, native bank/pattern, and audible or visual symptoms. Use a disposable device project for validation.
- Review diffs and run the app using the existing launcher or documented command. Commit only after reviewing the changes; hardware verification is separate from software tests.
- Local references: six recovered masterclass PDFs and a curated source map are included. Add the remaining Studio materials to the matching private `References/` categories. Do not publish them without permission. Never put API keys in project files.

This archive contains guidance only, not your current source code or a complete Studio export. The exact current implementation and version must be checked locally. Prior conversation context is reconstructed, not a verbatim transcript.

## Expanded private research library
The archive includes Allen Strange and six masterclasses, categorized folders, a reference index and a starter knowledge base. Run `bash References/download-free-books.sh` optionally to attempt additional public PDF downloads. Online research may require Codex network approval; never assume a link can be accessed. Ask Codex to update the private knowledge base with source-backed genre improvements and verified native parameter mappings. Merge `.gitignore` rather than overwrite existing rules; run `git ls-files References` to detect previously tracked files, and inspect release ZIPs for accidental reference inclusion.

## Sync the private reference corpus
From the repo root run `bash References/Sync_References.command`. See `References/SYNC_README.md` for optional Poppler setup, category filters, dry run, re-sync, and Git checks. `References/GENRE_RESEARCH_MAP.md` maps the styles to synthesis and production research. `References/SOURCE_CATALOG.md` lists starting resources; `References/SYNCED_INDEX.md` is generated by the sync and tells Codex which resources were actually retrieved. Do not distribute the migration archive or the References directory publicly.
