# Musical design guidance

These are design recommendations and listening criteria, not verified native parameter maps or universal genre rules. Current supported genre IDs and exact options must be inventoried from the local code. A prior redesign reportedly offered 21 genres; do not invent the missing names or remove them.

## Genre-first recipes
| Style | Groove and low end | Foreground and space | Development |
|---|---|---|---|
| Acid | Driving kick, restrained complementary sub; acid line occupies its own register | Resonant filter sweeps, accents, slides/legato where supported, short notes, controlled distortion | Repeat recognizable motif; variations in accents, cutoff, resonance, phrase endings; don't use random FM squeals as acid |
| Detroit | Syncopated percussion and melodic bass; kick anchors pulse | Expressive FM tones, soulful/minor/extended harmony where appropriate, stabs and restrained pads | Motif variations, call/response, purposeful swing, gradual layer changes |
| Dub | Spacious kick and minimal competing low end; sparse percussion | Dark filtered chord stabs, timed delay/reverb sends, modulation and feedback within safe ranges | Subtle changes in chord voicing, echoes, filter and dropouts; space is intentional |
| Hard | Strong kick/body, controlled rumble or complementary offbeat bass, sparse competing sub | Aggressive percussion, selected distorted lead or industrial textures, avoid blanket harshness | Energy changes, short fills and controlled builds; preserve kick clarity |
| Hypnotic/minimal | Repetitive pulse, rolling syncopation, economical layers | One evolving focal motif and subtle modulation | Small coherent changes over phrases, not unrelated regenerated loops |
| Industrial/raw | Kick-body focus and metallic rhythms, intentional abrasive textures | Limited competing elements; dark resonance or noise controlled in context | Tension/release and percussive variations |
| Hardgroove/rolling | Interlocking percussion, syncopation, purposeful swing | Repeated rhythmic stabs or motifs, modest sustained material | Groove-preserving fills and rhythmic variation |

Acid is especially important. Do not make every genre share the same generic sound palette. Do not hardcode BPM/key examples as the only correct values. Historical examples include Detroit 132 or 138 BPM, hard 154 BPM, dub 124 BPM; user-selected BPM takes priority.

## Machine strategy (confirm manual for exact controls)
- FM Drum: kick, percussion and possible kick-related rumble; shape transient/body and decay separately where supported. Avoid assigning FM Drum merely because every role needs a preset.
- FM Tone: bass, metallic percussion, bells, stabs or evolving tonal motifs; choose algorithm/ratios/envelopes with a musical purpose and verified native mapping. Preserve intelligibility.
- Wavetone: subtractive-style bass and acid-compatible timbres, stabs, leads, pads where appropriate; use filter and envelope motion, restrained oscillator spread for low end.
- Swarmer: wider textures, drones or sustained roles where appropriate; watch density, low-frequency buildup and voice allocation. Avoid gratuitous wide sub.

Use machine-compatible native seed records. Bound parameter edits by tested legal ranges and musical ranges; randomize within role constraints. Prefer repeatable named recipes and record the actual deltas. Distinguish patch edits from per-step locks and global settings.

## Arrangement and mix heuristics
1. Pick a central rhythmic/melodic identity. Build kick, bass and groove before filling upper layers.
2. Decide whether low end is kick + bass, kick + rumble, or all three with complementary frequency/time roles; avoid all three at full level by default.
3. Choose a small number of foreground voices; give other tracks support roles. Unused tracks stay empty. Do not add arp, pads or leads simply to fill slots.
4. Progress through related patterns: establish core, introduce layer, vary motif, add controlled tension, make a transition, resolve/return. Treat six-pattern shape as a historical starting point, not a fixed contract.
5. Check voice allocation under sustained chords, unison and overlaps. Actual allocation behavior needs device confirmation. Reduce polyphony or spread where needed rather than masking voice stealing.
6. Evaluate dry first; use delay/reverb and compressor strategically. Rumble must not drown kick, hat density must not mask foreground, and a mix should remain useful without maximum levels.

## Listening review prompts
- Does acid sound like an intentional resonant line with accents/motion rather than arbitrary bright noise?
- Is the bass rhythm complementary to the kick? Is T09 actually a rumble? Is ducking audible with a controlled comparison?
- Is Detroit recognizably distinct from hard/dub at comparable BPM? Does dub leave space for stabs and echoes?
- Do patterns feel like one track? Are transitions musical instead of abrupt patch swaps?
- Do inactive tracks stay silent, and do active tracks earn their place?
- Is the guide helpful for a person learning synthesis on the hardware, with accurate actual settings and why they were chosen?

No listening quality claim is complete without real audition or appropriately captured audio evidence. Software tests establish consistency and bounds, not taste.
