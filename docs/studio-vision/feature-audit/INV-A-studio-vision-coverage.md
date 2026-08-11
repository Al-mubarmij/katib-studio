# INV-A — Studio Vision Coverage Map (TABLEREAD audit)

**Question under test:** Has TABLEREAD (the approved synthesis) quietly become a *reduction* — "just a text editor" — that dropped most of the ideas from the four creative visions?

**Method.** Read all four visions in full (LONGPLAY, LATENT, THE KILN, THE KILN BUILDABLE), then TABLEREAD's §5 data model, §6 instruments, §9 tiering, and §11 "combined/dropped/deferred" ledger. Every named instrument was mapped to a fate, and each fate was **verified against the source vision** rather than trusted from the ledger. Items that appear in a vision but are **absent from §11's ledger** are flagged as silently-lost / NOT-ADDRESSED.

**Neutrality note.** TABLEREAD is an unusually *honest* synthesis document — it ships its own audit trail (§11) and openly labels deferrals. This report neither assumes it is good nor bad; it counts.

**One correction to scope.** The "source inventory," "frontend-blueprint," and "intent-journey" docs describe the **existing ported prototype** (a 4-mode Write/Arrange/Reference/Audition editor with Cut Floor / Beat Inbox / Context Basket / Vision Layers) and an earlier "no-modes" blueprint — *not* the creative-vision idea corpus. TABLEREAD is meant to replace that prototype. The ~90 "instruments" live in the four `studio-creative-vision*.md` files, so those are the master corpus. The prototype's own concepts are mapped at the end of §1.

---

## 1. Master feature / idea inventory (deduplicated, with verified fate)

**Fate key.** `T1` = ships now (Tier-1 core, incl. "CORE-lite" = a deliberately shrunken residue). `T1.5` = fast-follow, still no AI. `T2` = deferred, needs AI. `T3` = parked (hardest/boldest/gimmick-prone). `DROP` = out. `NOT-ADDRESSED` = **appears in a vision but has no entry in TABLEREAD's §11 ledger at all** (the silently-lost set). Where §9 and §11 disagree, both are shown and flagged.

### 1a. From LONGPLAY (film / audio / photo metaphor system)

| # | Idea | One line | Fate in TABLEREAD | Notes |
|---|---|---|---|---|
| 1 | Runtime clock | Minutes-to-read as primary unit, tempo-adjustable | **T1** (humbled) | Rides *beside* word count, doesn't replace it |
| 2 | The Readline | Book as a horizontal reading-time timeline | **T1** (→ Timeline shelf) | Demoted from a "room" to a collapsible shelf |
| 3 | Intensity ribbon | Per-beat "groove" waveform baked from tension | **NOT-ADDRESSED** | The per-beat waveform look isn't in the ledger; only the Intent/proxy curve survives |
| 4 | The Reader (playback) | Prose auto-plays at reading speed, karaoke highlight | **T1 keystone** (→ Play mode) | The single biggest kept differentiator |
| 5 | Reader-Drift simulator | A modeled bored reader whose eyes skim/haze | **T3** | Called a "foot-gun"; core keeps honest self-attention instead |
| 6 | Braids (thread lanes) | Parallel story strands as lanes; solo/mute | **T1** (→ Threads) | Threads = saved tag filters; solo = filtered read |
| 7 | Passages / Beats | Movable prose units (clips) | **T1** (→ Scenes) | |
| 8 | Pre-roll / tail "in late/out early" | Grey paint on throat-clearing scene heads | **DROP** | Part of the NLE trim family that "dissolves" |
| 9 | The Caesura (razor) | Split prose at the playhead | **T1** (→ scene split/merge) | |
| 10 | Ripple | Trim + downstream slides up | **DROP** | Prose reflows natively |
| 11 | Roll / Seam | Drag boundary between two scenes | **DROP** | |
| 12 | Slip | Slide which "take" shows in a fixed window | **DROP** (survives as Takes) | |
| 13 | Slide | Move a beat, neighbors absorb | **DROP** | |
| 14 | Magnetic Throughline | Causality is magnetic; orphaned payoff glows | **T1** (→ Promises) | Orphaned-payoff flag is the kept residue |
| 15 | Chekhov Pins | Bind a setup to its payoff with a taut wire | **T1** (→ Promises) | Founding member of the Promise primitive |
| 16 | Segues | Authored transitions (dissolve/match/smash cut) | **DROP** | Generative drafting |
| 17 | Angles (multicam POV) | Same event, multiple POVs, cut live | **T3** | |
| 18 | Pace Ramp | Dilate/crush *narrative* time in a beat | **DROP** | |
| 19 | Flags (markers) | fix / fact-check / keep / kill? markers | **T1** (→ Annotations) | |
| 20 | Breath Marks | Chapter-exit markers; "no break for 84 min" | **T1** (→ chapter-gap readout) | Passive readout, not a nag |
| 21 | Roles | Dialogue/Action/Interiority tinting of the book | **T1** (→ block kinds) | Stats + highlights, no tint console |
| 22 | Keyword ranges + Favorites / Best-Of reel | Tag ranges; star to an auto-built best-of reel | **T1 (tags)** / **NOT-ADDRESSED (Best-Of reel)** | Tags = Threads; the auto-favorites reel isn't ledgered |
| 23 | Presence Faders | Thread prominence as a fader/target | **DROP** | Under "Whole Board metaphor DROP" |
| 24 | Distance Pan | Psychic distance (intimate↔god's-eye) | **T1-lite (residue)** / control **DROP** | Residue = filter-word sweep (saw/felt/realized) |
| 25 | Diction EQ | Lexical registers as a live spectrum vs. target | **DROP** | Residue = Inspector Texture stats only; the live spectrum is gone |
| 26 | Concision Compressor | Threshold/ratio taming of overwrought prose | **DROP** | |
| 27 | Filler Gate | Duck/grey/count crutch words | **T1** (→ Filler sweep) | |
| 28 | Spectral Echo Repair | Spectrogram of diction; heal overused words | **T1** (→ Echoes sweep) | List + highlights replace the spectrogram |
| 29 | Room Tone (reverb) | Atmospheric wet/dry saturation of a passage | **DROP** | |
| 30 | Theme Bus | Route scenes to a shared motif bus; thicken once | **T1** (→ Threads) | One-control motif-thickening is *lost*; only the filter survives |
| 31 | Tension Automation | Draw intended intensity vs. measured curve | **T1** (→ curves lane) | Intent author-set; measured curve labeled "proxy" |
| 32 | The Meters (VU/LUFS bridge) | Live Tension/Pace/Info-Density/Sensory/Novelty | **DROP** | Only the proxy curve residue survives |
| 33 | Rhythm Waveform | One bar per sentence, sized by length | **T1** | Kept nearly verbatim ("uniquely writing-native") |
| 34 | Takes | Write a line N ways; stacked take folder | **T1** | |
| 35 | Comp (comping) | Swipe across takes to build a master line | **T1** (→ editing while stack visible) | Simplified |
| 36 | Auditions (spotlight) | Cycle alternates in place without committing | **T1** (→ Takes) | |
| 37 | Loop | Replay an in/out selection | **T1** (→ replay selection) | |
| 38 | Metronome | Click track on stressed syllables | **DROP** | |
| 39 | Quantize | Snap sentence rhythm to a grid (satire tool) | **T3** | |
| 40 | Voice Patches | Full console presets = a "sound" (Hemingway/Noir) | **DROP** | "Preset for a console we dropped" |
| 41 | Draft Layers / Passes | Stacked semantic layers (Skeleton/Sensory/Subtext) | **T3** | Via §9 "Darkroom layers"; **not in §11 ledger** |
| 42 | Reveal Masks | Paint where a pass shows through | **T3** | Via §9; **not in §11 ledger** |
| 43 | Blend Modes | How a pass combines (Multiply/Overlay/Difference) | **T3** | Via §9; **not in §11 ledger** |
| 44 | Adjustment Layers | Preview whole book in present tense / 1st person | **T2** | Via §9 "whole-book adjustment previews"; **not in §11 ledger** |
| 45 | Tone Curve | Remap emotional/tonal range like a color curve | **NOT-ADDRESSED** | Nowhere in ledger or tier lists |
| 46 | Diction Histogram | Sentence/word-length, POS, sentiment distributions | **T1** (→ Inspector Texture tab) | |
| 47 | Levels | Clipping/muddy readouts | **NOT-ADDRESSED** | Minor; ~histogram |
| 48 | Dodge & Burn | Local emphasis brushes (weight up / recede) | **NOT-ADDRESSED** | Generative; nowhere in ledger |
| 49 | Healing Brush | Repair a clause by sampling surrounding voice | **NOT-ADDRESSED** | Generative; nowhere in ledger (would be T2) |
| 50 | Clone Stamp | Sample a cadence/phrase, stamp a deliberate echo | **NOT-ADDRESSED** | Motif-planting; nowhere in ledger (adjacent to Echoes) |
| 51 | Generative Expand / Fill | Fill a `[[gap]]` in surrounding voice | **T2** | Via §9 "gap-fill drafts (land as inactive takes)" |
| 52 | Smart Objects | Linked reusable text; edit source → update all | **T1 (indexed) / T3 (live transclusion)** | Entity mention-index CORE; live transclusion parked |
| 53 | Smart Select | Select by meaning ("all passive voice", "Devi's lines") | **NOT-ADDRESSED** | Select-by-meaning as an op target is nowhere |
| 54 | Structure Grid | Overlay Three-Act/Save-the-Cat guides; snapping | **T1.5** | |
| 55 | The Inspector | Context-sensitive readout per selection | **T1** | |
| 56 | Library / Morgue | Working material + archive of cut darlings | **T1** (→ Notes + Cuts) | |
| 57 | History Reel | Scrubbable jog-wheel of every state | **T1** (→ Versions) | |
| 58 | Snapshots | Named full-manuscript stills | **T1** (→ Versions / Lock Draft) | |
| 59 | Onion Skin | Ghost a prior snapshot under the current | **T1** | |
| 60 | The Booth (record read) | Waveform of your read-aloud under the text | **T1 (coarse) / T1.5 (word-level)** | Kept differentiator |
| 61 | Punch-in Revise | Re-record just one paragraph live | **NOT-ADDRESSED** | Sub-feature of Booth; not ledgered |
| 62 | The Rack (plugins) | Foreshadow/Continuity/Sensory/POV-Filter effects | **T1** (→ Passes) | Continuity = sweep; others = guided passes |
| 63 | Rooms / screensets | Recallable workspace layouts | **T1** (→ 3 modes) | |
| 64 | The Transport | J/K/L shuttle, tempo dial, position | **T1** (→ Play controls) | |
| 65 | Mastering / Bounce | Export + final consistency pass | **T1** (→ Compile + preflight) | |
| 66 | Stems export | Dialogue-only / one-POV / skeleton exports | **T1.5** | |
| 67 | Lock / Freeze | Immutable finished chapter | **T1** (→ Lock Draft) | |
| 68 | Loudness Spec | Per-format intensity normalization at export | **NOT-ADDRESSED** | Not ledgered |

### 1b. From LATENT (screen-craft, "authoring the audience's mind") — *fully ledgered, no silent losses*

| # | Idea | One line | Fate | Notes |
|---|---|---|---|---|
| 69 | The Knowing (irony engine) | Per-character + audience knowledge matrix; suspense/surprise/mystery from the gaps | **T3 (full) / T1 (reader-level subset)** | Called "the deepest idea in all four documents"; parked in full |
| 70 | Open-Loop Ledger | Every dramatic question tracked with age + heat | **T1** (→ Promises: Question type) | |
| 71 | Delivery Channels | Every fact tagged SHOWN / HEARD / TOLD; channel mix | **T1-lite** (→ told-vs-shown sweep) | Deterministic approximation only |
| 72 | The Withhold | What the frame deliberately refuses to show; leak-guarded | **T1** (→ Promises: Withhold type) | Same leak-scan machinery |
| 73 | The Two Clocks | Felt screen-time estimated beside page-time | **T1 (page+read) / T3 (felt screen-time)** | Honest about what's estimable |
| 74 | Variance Field | Directorial underdetermination ("how many films is this?") fog gauge | **T3** | Screen-deep |
| 75 | Unfilmable Detector | Flags un-photographable info (interiority/backstory) | **T1-lite** (screenplay sweep) | Lexicon/POS version |
| 76 | The Reads (divergence map) | N interpretations of an ambiguous scene; cluster vs. scatter | **T2** | Needs models |
| 77 | Eye/Ear Desync | Seen vs. heard as two streams; sync/counterpoint/redundant | **T3** | |
| 78 | The Frame (simultaneity) | Author foreground/background/edge; keep offscreen elements alive | **T3** | |
| 79 | Held Beats | Measured, dramatically-loaded silence as an object | **T1** (screenplay element) | Cheap; feeds runtime |
| 80 | The Underline | Text vs. "under" (playable objective); on-the-nose meter | **T2** | |
| 81 | The Playable Verb | Flags unplayable abstractions ("realizes futility") | **T1-lite** (screenplay sweep) | |
| 82 | The Recast Test | Run lines through vocal archetypes to expose star-dependence | **T2 (§11) / T3 (§9)** | **Ledger self-conflict** |
| 83 | The Geography Keeper | Infers 3D space; enforces 180°-line / eyelines | **DROP** | Only outright-dropped LATENT idea |
| 84 | Cut-Ability | Where an editor could naturally cut; "uncuttable" flag | **T3** | |
| 85 | The Rhyme Radar | Recurring visual/aural echoes as constellations | **T1-lite (→ Echoes) / T2 (semantic)** | |
| 86 | The House (audience sim) | A simulated *theater* with laugh/scare contagion physics | **T3** | The boldest; parked with respect |
| 87 | Production Entropy | Stress-test survivability against production disaster | **T3** | |
| 88 | The Blueprint Mirror | Specify the felt film, back-translate to prose choices | **T3** | "Wildest of all" |

### 1c. From THE KILN + BUILDABLE (ceramics process system + feasibility chassis)

| # | Idea | One line | Fate | Notes |
|---|---|---|---|---|
| 89 | Workpiece model | Idea-object: Spark / Spine / Flesh / Marginalia | **T1** (mapped to familiar containers) | |
| 90 | The Spark (immutable) | Founding disturbance, verbatim, un-editable | **T1** | Kept "because it costs nothing" |
| 91 | The Spine (Premise→Pressure→Turn→Residue) | A small structural *grammar* edited as bones | **T1 (as generic outline) / grammar DROPPED** | The 4-bone grammar itself is replaced by ordinary outline/synopsis |
| 92 | Spine Drift | Amber measure of Flesh wandering from Spine | **NOT-ADDRESSED** | The Intent/proxy curve is a different thing; drift measure not ledgered |
| 93 | Three rooms + room law | Yard/Bench/Booth; eval & generation never co-present | **T1** (→ Write/Edit/Play + Law 3) | The *law* is the backbone kept |
| 94 | Depth axis (semantic zoom) | Two-finger dive idea→Spine→paragraph→word | **DROP** | |
| 95 | The Murmur | Intimate plain-language command line | **T1 (→ ⌘K) / T2 (conversational)** | |
| 96 | The Flintbox | Frictionless capture with context-of-mind | **T1** (→ Quick Capture) | "Honest metadata only" |
| 97 | The Loom | Full idea lineage; branch from any node | **T1** (→ Versions graph) | BUILDABLE called it "the single highest-value feasible feature" |
| 98 | Tearing | Birth a new branch from any past node | **T1** (→ branch-from-any-node) | |
| 99 | The Mutation Trail | Per-sentence genealogy | **T1.5** | Span provenance already in op-log |
| 100 | The Collider | Force two concepts to mate at chosen depth | **T2 / T3** ("Workshop drawer") | |
| 101 | The Corset Rack | Enforceable constraints + prescribe the missing one | **T1-lite** (→ Constraints) | Reduced to "two cheapest corsets" |
| 102 | The Prism (Rack of Forms) | Refract one Spine across ad/poem/bit/eulogy forms | **T2 / T3** ("Workshop drawer") | Deterministic V1 scaffold version exists but was deferred |
| 103 | The Bone Scan | What survived every transposition = load-bearing | **T2 / T3** (with Prism) | |
| 104 | The Masks | A master's *questions* (not voice) as margin interrogation | **T1** (→ guided Passes) / **T2 (grounded)** | |
| 105 | The Wet Room | Critic architecturally locked out; rationed delete | **T1** (→ Focus Draft + rough stamp) | "Improved by restraint" |
| 106 | The Worry Ledger | Hotkey to park mid-flow anxieties without leaving draft | **NOT-ADDRESSED** | BUILDABLE's Wet Room improvement; not ledgered |
| 107 | Critic's folded slip | Read-or-burn the critic's notes on exit | **DROP** (implied) | Rough-stamp kept; the ritual not |
| 108 | The Round Table | Six "hats" as chairs that reconfigure the room | **DROP** | "Round Table furniture DROP" |
| 109 | The Cellar | Active incubation + oblique resurfacing + fermentation report | **T1-lite (→ Shelve) / T2 (semantic fermentation)** | Shelve keeps only snooze+pocket; the oblique-return magic deferred |
| 110 | The Pulse Line | Live tension cardiogram + premature-detonation scan | **T1** (→ curves + rhythm + leak scan) | |
| 111 | Premature-detonation scan | Scan text before a reveal for the secret's stems | **T1** (→ Leak check) | Deterministic; a real differentiator |
| 112 | The Mutation Deck | SCAMPER/Oblique cards operating on a selection | **T2 / T3** ("Workshop drawer") | |
| 113 | The Stranger Machine | Defamiliarize: stranger's cadence, paperback typeset | **T1** (→ Play lenses + stranger voice) | |
| 114 | The Skim | Render only what a tired eye lands on | **T1** ("at full strength") | Kept differentiator |
| 115 | The Glassworks | Metacognition mirror: attention/deletion/flinch maps | **T1-lite (→ Journal) / T3 (flinch+escrow)** | Journal keeps stats only; the mirror deferred |
| 116 | Deletion escrow / Flinch Log | Keep instantly-deleted "true" lines in escrow | **T3** (opt-in "if ever") | |
| 117 | The Cutting Garden | No trash; cuts compost and cross-pollinate | **T1 (→ Cuts) / T2 (semantic grafts)** | Basic Cuts CORE; the "graft/tailor" magic deferred |
| 118 | The Ferryman | Structure-matched analogy scaffolds | **T2 / T3** ("Workshop drawer") | |
| 119 | The Gauntlet | Scheduled adversarial reading of chosen joints | **T1 (→ guided Passes) / T2 (reasoned)** | |
| 120 | The Weathervane | Ambient studio "weather" driven by your process | **DROP** | |
| 121 | The Altitude Dial | Move a line up/down abstraction; elevation profile | **T1-lite (→ concreteness stat) / T2 (ladder worksheet)** | |
| 122 | Firing | Commit ritual: lock lineage + firing report | **T1** (→ Lock Draft) | |
| 123 | The Glaze Bench | The finishing/typography/export room | **T1** (→ Compile) | |
| 124 | The Sacrificial Draft | Ritually, irreversibly burn a draft | **DROP** | Violates "nothing is lost" (Law 2) |
| 125 | The Doppelgänger / Obvious List | A worse-you pins up the obvious version, marked TAKEN | **T2 (powered "Obvious Draft")** | V1 deterministic "Obvious List" self-ritual was **not** pulled into T1 |
| 126 | The Hypnagogic Port | Edison-nap capture at sleep onset | **DROP (§11) / T3 (§9)** | **Ledger self-conflict** |
| 127 | The Laugh Organ | Play a comedy set's *shape* as music to hear structure | **T3** | Deterministic and highly relevant to Deewan's comedy show |
| 128 | The Ouija Compile | A "letter from the finished piece" assembled from your logs | **T3** | |
| 129 | Op-log + snapshot DAG chassis | Append-only log + content-addressed snapshots | **T1 (wholesale)** | The system's spine; makes Versions/Cuts/Takes "nearly free" |
| 130 | V1/V2 split + control doctrine | Pull-only, labeled, quarantined AI | **ADOPTED** (→ Tier-1 vs Tier-2 + Law 3) | The tiering *is* the feasibility doc's structure |
| 131 | The Ghost Row (persona reads) | Persona reaction transcripts, "directional not predictive" | **T2** | Via §9 "directional persona read-throughs" |
| 132 | Surprisal channel (powered Pulse) | Token-level surprisal as a reader-processing proxy | **T2** | |

### 1d. From the existing PROTOTYPE (mapped for completeness, not part of the ~90 corpus)

| Prototype concept | Fate in TABLEREAD | Notes |
|---|---|---|
| Write / Arrange / Reference / Audition (4 modes) | Re-cast as Write / Edit / Play (3 modes) | Arrange→Timeline+Cards; Audition→Takes; Reference→Notes/Story-Bible |
| Vision Layers (Thesis/Visual/Humour/Delivery overlay) | ~ **Threads** (T1) | Analytic overlay becomes saved-filter lanes |
| Context Basket (pinned research) | ~ **Notes & Research / Inbox** (T1) | |
| Beat Inbox | ~ **Inbox** (T1) | |
| Cut Floor / Memory | ~ **Cuts tray** (T1) | |
| Rhythmic Spine (beat cards) | ~ **Cards / Outline + Timeline** (T1) | |

---

## 2. The distinctiveness list — the genuinely novel "only-a-writing-studio" ideas, and their fate

These are the ideas no generic editor has and that justify the whole project. Verdict per item: **KEPT** (Tier-1), **DEFERRED** (T2), or **PARKED** (T3).

| Distinctive idea | Fate | Kept / Deferred / Parked |
|---|---|---|
| Playable manuscript — prose plays back at reading tempo (the Reader / Play mode) | T1 keystone | **KEPT** |
| The Cold Read (unifying thesis: attend the stranger's one true read early) | T1 (whole product's spine) | **KEPT** |
| Promises / reader-knowledge ledger (Chekhov Pins + Open-Loop + Withhold, reader-level) | T1 | **KEPT** |
| Leak check — scan text before a reveal for the secret's stems | T1 | **KEPT** |
| The Skim lens — show only what a tired eye lands on | T1 | **KEPT** |
| Record-a-read (the Booth) — your read-aloud waveform under the text | T1 (coarse) | **KEPT** |
| Rhythm Waveform — per-sentence length bars | T1 | **KEPT** |
| Intent-vs-measured tension curve | T1 | **KEPT** |
| Writer-grade lineage (the Loom) — branch/tear from any node, sentence genealogy | T1 / T1.5 | **KEPT** |
| Threads-as-lanes with gap detection + solo-to-read a subplot | T1 | **KEPT** |
| Held Beats (writeable, runtime-bearing silence) | T1 | **KEPT** |
| Stranger-voice read-aloud (hear the words, not your intention) | T1 | **KEPT** |
| **The Knowing — full per-character knowledge matrix** (suspense/surprise/mystery engine) | T3 | **PARKED** (the self-described "deepest idea") |
| **The Doppelgänger / Obvious Draft** — the model's median take, pinned TAKEN | T2 | **DEFERRED** |
| **The Reads** — divergence map of how N minds decode an ambiguous scene | T2 | **DEFERRED** |
| **The Underline** — text vs. "under"; on-the-nose meter | T2 | **DEFERRED** |
| Felt screen-time (Two Clocks, the estimated part) | T3 | **PARKED** |
| **The House** — a simulated theater with laugh/scare contagion | T3 | **PARKED** |
| **Blueprint Mirror** — specify the felt film, get the prose | T3 | **PARKED** |
| Production Entropy — survivability under production disaster | T3 | **PARKED** |
| Eye/Ear counterpoint ledger | T3 | **PARKED** |
| Ideation drawer — Collider / Prism / Ferryman / Mutation Deck (bisociation, transposition, analogy) | T2 / T3 | **DEFERRED/PARKED** |
| The Cellar — oblique incubation + fermentation report | T1-lite (Shelve) / T2 | **MOSTLY DEFERRED** (only snooze kept) |
| The Glassworks — metacognition mirror (flinch log, deletion escrow) | T1-lite (Journal) / T3 | **MOSTLY PARKED** (only stats kept) |
| Semantic Cutting Garden — your 2-year-old cut line held up to today's gap | T2 | **DEFERRED** |
| The Laugh Organ — hear a comedy set's structure as music | T3 | **PARKED** (yet deterministic + on-topic for Deewan) |

**Scoreboard of differentiators:** ~12 KEPT in Tier-1, ~14 DEFERRED-or-PARKED. Roughly **half** the genuine "wow" ideas are in Tier-1; the other half — and notably the *loudest, most demo-able* ones (Doppelgänger, The Reads, The House, Blueprint Mirror, the full Knowing matrix, the whole ideation drawer, the metacognition mirror) — are not.

---

## 3. Tier-1 vs. a generic text editor

**Setup.** Strip away everything Scrivener / Ulysses already ship: binder tree, rich-text/Fountain editor, corkboard cards, outliner, snapshots, collections/labels, compile/export, project & session targets, full-screen composition mode, a scratchpad/quick-capture, a story-bible/keywords surface, notes. TABLEREAD Tier-1 contains **all of those** (binder, Text/Cards/Outline, Versions+snapshots, Compile, targets, Focus Draft, Quick Capture, Story Bible, Notes). That shell is, by design, "an app you already know how to use." So the owner is right that the *chassis* is a familiar editor.

**What is LEFT in Tier-1 that Scrivener/Ulysses do NOT have** (the true distinctive residue):

1. **Play mode** — the manuscript auto-scroll-plays at a reading tempo with karaoke highlight and stranger-voice TTS. No prose editor does this.
2. **Runtime clock** — minutes-to-read as a first-class, tempo-adjustable, per-block-weighted unit beside word count.
3. **Promises** — typed Setup→Payoff / Question→Answer / Reveal / Withhold links anchored to text, with states (open/paid/slack/orphaned/leaking).
4. **Leak check sweep** — deterministic scan of text *before* a reveal for the secret's stems. Genuinely novel.
5. **Threads as timeline lanes** — with visible gaps ("B-plot dark for 40 min") and **solo-to-read** a single subplot end-to-end.
6. **Intent-vs-proxy tension curve** on a reading-time timeline.
7. **Rhythm strip** — per-sentence length bars to see monotony as a picket fence.
8. **The Skim lens** — renders only first lines / bolded spans / the ending.
9. **Record-a-read** — waveform of your own read-aloud aligned under paragraphs (coarse).
10. **Passes panel** — on-demand-only sweeps (Filler, Echoes, Clichés, Filter-words, Leak, Continuity, Unfilmables) + editable guided question passes, under a strict "no ambient red ink" law.
11. **Takes** — inline alternative versions stacked per anchor, cycled in place.
12. **Rough-stamp provenance** + compile-time "this was drafted rough, include anyway?" warning.
13. **Lenses** — typeset preview as paperback / phone / magazine column.
14. **Grease-pencil flag-at-playhead** during a no-edit read.

That is **8–10 genuinely non-editor instruments** (items 1–9 especially). Tier-1 is therefore **not literally "just a text editor."** It is *a Scrivener-class editor plus a coherent, novel reading-time / reader-knowledge instrument cluster.*

**But note the texture of that residue.** A large share of the kept items are explicitly the **shrunken "CORE-lite" residues** of much bigger ideas: the whole mixing Board → "Texture stats + a Filler sweep"; the Cellar → "a snooze plus a pocket"; the Glassworks mirror → "a private stats Journal"; the Corset Rack → "the two cheapest corsets"; the Altitude Dial → "one concreteness number"; Delivery Channels → "a told-vs-shown sweep (lite)." So Tier-1's distinctiveness is real but **quiet** — it reads as tasteful restraint, not as spectacle.

**What is ONLY in Tier-2/Tier-3 (the distinctive stuff the owner would not see for a long time):**
- The full per-character **Knowing** matrix / irony engine (T3)
- The **Doppelgänger / Obvious Draft** (T2)
- **The Reads** divergence map (T2)
- **The Underline** subtext / on-the-nose meter (T2)
- The entire **ideation drawer**: Collider, Prism/Bone Scan, Ferryman, Mutation Deck (T2/T3)
- Semantic **Cutting Garden** grafts + semantic **Cellar** fermentation (T2)
- The **Glassworks** metacognition mirror, flinch log, deletion escrow (T3)
- **The House** audience simulator, **Production Entropy**, **Blueprint Mirror**, **Eye/Ear**, felt screen-time, **Cut-Ability**, **Variance Field**, **Angles**, **Quantize** (T3)
- Whole-book **Adjustment Layer** previews, powered Masks/Gauntlet, Ghost Row, surprisal (T2)

So the differentiators split almost exactly along the Tier-1 / Tier-2+ line: **the deterministic reading-time/reader-knowledge cluster ships; the AI-flavored ideation, audience-modeling, and metacognition clusters wait.**

---

## 4. Coverage verdict (neutral)

**Approximate distribution of the ~90–130 deduplicated instruments** (some split across tiers, so these overlap and are directional, not exact):

- **Present in Tier-1 in some form:** ~55–60% *have a residue* in Tier-1 — but if you count only items that arrive **meaningfully intact (not gutted to a lite residue)**, it drops to roughly **35–40%**.
- **Tier-1.5:** ~5%
- **Tier-2 (AI-deferred):** ~18–20%
- **Tier-3 (parked):** ~18–22%
- **Dropped outright:** ~18–20% (almost entirely the metaphor re-skins — the mixing Board, most of the Darkroom, the ceramics room-theater — plus the NLE trim family and a few generative brushes)
- **Silently lost / NOT-ADDRESSED (in a vision but absent from the §11 ledger):** ~10 items — Tone Curve, Levels, Dodge & Burn, Healing Brush, Clone Stamp, Smart Select, Best-Of reel, Loudness Spec, Punch-in Revise, Spine Drift measurement, the Worry Ledger, and the Premise→Pressure→Turn→Residue *grammar* (subsumed into a generic outline). Most are generative brushes or minor readouts; **Spine Drift, the Spine grammar, and the Worry Ledger are the most defensible "quiet losses"** of genuinely structural ideas.

**Is "it became just a text editor" factually supported?**

- **For the full vision: NO.** TABLEREAD is a faithful, unusually transparent synthesis. Nearly every one of the ~90 instruments has a stated fate; the deferrals are principled (buildability, honesty-of-measurement, AI-control doctrine), and the boldest ideas are parked *with reasons*, not silently binned. Calling the whole design a reduction is not supported by the ledger.

- **For the Tier-1 build specifically: PARTLY — but the phrase overstates it.** Tier-1 is genuinely Scrivener-shaped, and a real majority of instruments arrive either deferred, dropped, or as deliberately-shrunken "CORE-lite" residues. That is the kernel of truth in the owner's reaction. **However, "just a text editor" is factually inaccurate even for Tier-1**, because Tier-1 still ships ~8–10 things no text editor has — the playable manuscript, the runtime clock, the Promises+leak ledger, threads-as-lanes-with-solo, the intent/proxy curve, the rhythm strip, the Skim, and record-a-read. The accurate statement is: **"Tier-1 is a familiar editor plus a modest, deterministic, reader-facing instrument cluster; the ideas that would make it feel unmistakably new — the irony engine, the Doppelgänger, the divergence map, the audience simulator, the ideation drawer, the metacognition mirror — are almost all Tier-2/Tier-3, so the owner will not *see* the studio's signature for a long time."** The complaint is **emotionally valid and directionally right about *sequencing*, but overstated as a description of Tier-1's actual contents.**

The real issue is therefore not *reduction* but **front-loading of the familiar and back-loading of the distinctive** — most of the demo-able magic is gated behind the AI tier and the "parked" tier.

---

## 5. Strongest 5–8 dropped/deferred ideas to reconsider pulling into Tier-1

Chosen to be (a) **deterministic / buildable with no AI** (so they respect Tier-1's "zero generative AI" rule) and (b) distinctive enough to make the product feel unmistakably new *earlier*. AI-only differentiators (powered Doppelgänger, The Reads, powered Knowing) are deliberately *not* nominated — they cannot be Tier-1 — but their **deterministic cousins** can be:

1. **The "Obvious List" (deterministic Doppelgänger, from BUILDABLE V1).** A five-slot pre-writing ritual: the writer types the five most obvious takes and pins them "TAKEN." Zero AI, pure gradient-against-cliché, and a memorable onboarding beat. The single cheapest way to smuggle the Doppelgänger's *feeling* into Tier-1.

2. **The Rack of Forms / Prism, V1 scaffold version.** Transpose one Spine into ad / poem / stand-up-bit / cold-open scaffolds by hand, side by side, with a tag-based Bone Scan. Deterministic, and **directly on-target for Deewan's actual product** (a comedy/commentary show that needs bits, cold opens, and ad-style beats).

3. **The Cellar's oblique resurfacing (V1).** Tier-1 currently keeps only "Shelve = snooze + pocket" and drops the distinctive part: spaced resurfacing that slips a *fragment of the piece's own marginalia* back at the edge of view. Deterministic (spaced-repetition scheduler + fragment nudge), and it is what makes incubation feel alive rather than like a reminder.

4. **Deterministic Adjustment-Layer previews.** Non-destructive whole-book preview of the mechanical transforms that need no AI: British↔US spelling, straight↔curly quotes, and rule-based present↔past tense on regular verbs, shown as a live overlay you "bake" or discard. A beloved "wow" that is currently T2 only because the *hard* transforms (POV/register) need AI — but the easy 60% is pure string work.

5. **The Laugh Organ (deterministic).** Tag each beat's comedic shape from a fixed taxonomy → map shapes to MIDI motifs → *hear* your set's architecture. Currently T3, but it is fully deterministic and **uniquely suited to Deewan**, whose real content is an Arabic comedy/commentary show. Arguably the highest relevance-to-effort ratio in the whole corpus for *this* app.

6. **Spine Drift (deterministic).** Cheap amber "your draft has wandered from its Spine" signal via touchstone-term overlap decay. It is a THE-KILN core measurement that is currently **silently lost** (not in the ledger). Restoring it costs almost nothing and reinforces the "Spine" object Tier-1 already ships.

7. **Widen the Corset Rack.** Tier-1 keeps only "two cheapest corsets." The full deterministic constraint family (adjective/adverb POS-lockout, era-vocabulary corsets, "every sentence a question," reveal-comes-first) is trivially buildable and gives Write mode a distinctive, playful pressure that no editor offers.

8. **The Worry Ledger (deterministic).** A one-key "park this anxiety" hotkey during Focus Draft that logs mid-flow worries without leaving the draft; read-or-burn on exit. Currently silently lost; it is the humane, on-brand complement to the rough-stamp and costs one hotkey + a list.

**Honorable mention (context-fit, low cost):** the deterministic **Delivery Channels** could be promoted from "lite told-vs-shown sweep" to a first-class SHOWN/HEARD/TOLD channel-mix readout — cheap, and perfectly aligned with writing for a *screen* show rather than a page.

---

## Appendix — ledger integrity flags found during verification

- **§9 vs §11 conflict — Recast Test:** §11 files it under **T2** ("The Reads, Recast Test, Underline → T2"); §9's Tier-3 list also names "Recast Test." One of the two is wrong.
- **§9 vs §11 conflict — Hypnagogic Port:** §11 marks it **DROP**; §9's Tier-3 list names "Hypnagogic Port." Contradictory.
- **Ideas absent from the §11 ledger entirely (the silently-lost set):** Tone Curve, Levels, Dodge & Burn, Healing Brush, Clone Stamp, Smart Select, Best-Of reel, Loudness Spec, Punch-in Revise, Spine Drift, Worry Ledger, the Premise→Pressure→Turn→Residue *grammar*, and the per-beat Intensity ribbon. Several are legitimately subsumed (Clone Stamp ≈ Echoes; Best-Of reel ≈ favorites), but Spine Drift, the Spine grammar, and the Worry Ledger are structural ideas that vanished without a recorded decision.
- **Addressed-but-only-in-§9-tier-lists (not in the §11 ledger):** Draft Layers/Passes, Reveal Masks, Blend Modes (all T3), and Adjustment Layers (T2). Not "lost," but a reader trusting §11 alone would miss them.
