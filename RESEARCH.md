# V5.2 targeted research update

The eight melodic/support roles are redesigned using the Digitone II SYN-machine descriptions, FM ratio/sideband and operator-envelope principles, chord-stab voicing, and gradual arrangement changes. See the V5.2 README for the directly consulted sources. The generator treats FM Tone as FM, Wavetone as dual-oscillator waveshaping, and Swarmer as detuned oscillator layering; it does not treat all machines as interchangeable FM engines. The source records and existing community mapping anchor the implementation. No physical audio was heard, and no vendor-native SysEx documentation was available. The expanded library is a reading catalog, not proof that every source was read.

---

# V5.0 rumble research addendum

Conventional kick rumble combines a low kick-derived signal, reverberation, spectral shaping, saturation and rhythmic ducking. Attack Magazine's Dark Techno Rumble and Adding Reverb to a Techno Kick articles describe this approach; the Digitone II manual describes per-track sends and one shared reverb/FX bus. V5.0 uses the native filtered source and strong reverb send with delayed trigs, and enables shared FX ducking in rumble patterns only. This is not independent wet-only kick resampling. The reverb input filter and compressor FX mask are based on SYXGRID's public reverse-engineered kit map; this implementation has not been verified by audition or a new hardware capture. All proposed tonal targets remain hypotheses until heard on the instrument.

# V4.8 research and design notes

## Scope and access

The supplied Sources(1).csv lists 147 resources. The expanded catalog retains every row and adds 72 books, including techno and club-culture history, genre production, synthesis, composition and mixing. This release is based on a targeted reading of accessible articles and textbook chapters, examination of the user's native sound records, and comparison with the prior generator. It is not a completed reading of every source. Catalog-only books are explicitly marked as unread; entire commercial books, paid courses, video libraries, and inaccessible PDFs were not reviewed in full. URLs missing from new book rows are deliberately blank rather than invented. Some bibliographic leads still require edition verification. No commercial books are bundled.

## Directly relevant accessible material reviewed

- Attack Magazine, [Dark Techno Rumble](https://www.attackmagazine.com/technique/beat-dissected/dark-techno-rumble/), [Rumbling Techno Bass](https://www.attackmagazine.com/technique/synth-secrets/rumbling-techno-bass-ableton-operator/), [Warehouse-Style Rolling Techno Bass](https://www.attackmagazine.com/technique/tutorials/warehouse-rolling-techno-bass/): coordinate kick, low-end tail and bass; control overlap, timing and spectral weight. The app adapts these principles to an FM Drum body layer, not the original DAW resampling procedure.
- Attack Magazine, [Basic Channel Style Dub Techno](https://www.attackmagazine.com/technique/beat-dissected/basic-channel-style-dub-techno/), [Techno Synth Stabs](https://www.attackmagazine.com/technique/synth-secrets/techno-synth-stabs/): short source events and spacious repeats; keep bass dry. The app uses genre-specific sends and shared effect settings, not a separate feedback processor per voice.
- Attack Magazine, [Motor City Detroit Techno](https://www.attackmagazine.com/technique/beat-dissected/motor-city-detroit-techno/), [Industrial Techno](https://www.attackmagazine.com/technique/beat-dissected/industrial-techno/), [Sub-Zero Minimal Techno](https://www.attackmagazine.com/technique/beat-dissected/sub-zero-minimal-techno/), [Dark Cinematic Hypnotic Techno](https://www.attackmagazine.com/technique/beat-dissected/dark-cinematic-hypnotic-techno/), [Thumping Techno](https://www.attackmagazine.com/technique/beat-dissected/thumping-techno/), [Ethereal Techno](https://www.attackmagazine.com/technique/beat-dissected/ethereal-techno/): genre-dependent balance, drum articulation, texture and density. The profiles are original implementation choices rather than transcriptions of recordings.
- Andrew M. Olney, [Computational Thinking through Modular Sound Synthesis](https://olney.ai/ct-modular-book/), kick and acid synthesis examples: separate pitch and amplitude shaping and use coherent oscillator/filter/envelope relationships. Apply to kick-body design; retain native oscillator tuning rather than guess a new encoding.
- Miller Puckette, [The Theory and Technique of Electronic Music](https://msp.ucsd.edu/techniques.htm), FM, envelopes and delay material: spectral complexity depends on frequency ratios and modulation depth; delay repeats depend on feedback. Preserve native frequency-ratio/fractional words and use a bounded edit strategy. This is DSP theory, not device byte-map documentation.
- Sean Luke, Computational Music Synthesis: chapter outline/catalog consulted; full PDF not reviewed. Retained as a high-priority synthesis reading lead.
- Elektron [Digitone II support](https://www.elektron.se/support-downloads/digitone-ii) and community parameter documentation: distinguish machine-specific controls and shared AMP/filter/effect controls. Official user documentation describes panel behavior, not the undocumented native SysEx record format.

## Why the app changed

Earlier procedural generation wrote coarse codes into complex machine-specific parameters. Native records contain fractional tuning and modulation words; replacing those indiscriminately may damage a coherent sound. Existing library mode also had problems independent of patch construction: notes could be out of the useful register of octave-down presets, and sends/layer levels could accumulate. Neither byte-for-byte read-back nor named presets establish that a patch sounds good.

| Principle | Implementation in V4.8 | Limitation |
|---|---|---|
| Preserve a coherent oscillator network | Start from a compatible native seed; do not rebuild ratios, algorithms, tuning or modulation at random | Seed quality varies; names/tags are not audio analysis |
| Kick is the low-end reference | T01 dry and centered; derive T09 from the FM Drum kick when possible | The dry tail is not a true resampled reverb rumble; phase/decay need hardware audition |
| Keep bass distinct | Dry centered source, release cap, narrow register heuristic for specific octave-down Wavetone seeds | No measured pitch or calibrated cutoff mapping |
| Genre-dependent space | Dub stabs and higher delay sends; minimal dry; quiet background textures | Shared effects have limited independent routing |
| Preserve transients | Reference drum note, reduce simultaneous closed/open hat trigs, restrict excess wet tails | Exact preset pitch and amp time are not verified by audio |
| Protect hardware workflow | Keep prior firmware checks, strict byte verification, optional backups and recovery | Successful encoding is not audible validation |

## Reading catalog priorities

First: Attack's The Secrets of Techno Production (publisher description/contents only), the dub-techno production book by Archivio 3003 (listing only), Rick Snoman's Dance Music Manual and Sound Design and Synthesis for Electronic and Modern Music (catalog only), Olney, Puckette and Luke. Next: practical sound programming books by Fred Welsh, Simon Cann and Rob Papen; DSP texts by Curtis Roads and Julius O. Smith; Mike Senior and Roey Izhaki for mixing. For genre understanding, start with Dan Sicko, DeForrest Brown Jr., Felix Denk and Sven von Thülen, Laurent Garnier and Simon Reynolds. History books inform cultural and listening context, not direct oscillator settings.

## Hardware audition protocol

Use a disposable project. Generate four bars with the new default, upload and audition A02. Solo T01, then add T09, then T08, then drums, then T10–16. Compare at similar listening loudness. Listen for a clean kick onset, short tail overlap, distinct bass notes, and absence of excessive clipping or metallic sidebands. Disable sidechain temporarily on the instrument to compare the low-end relationship, then re-enable it. Compare the same genre in unchanged preset mode. The design pass has not been auditioned on the physical instrument; user feedback is essential for verifying the native control interpretations and seed choices.
