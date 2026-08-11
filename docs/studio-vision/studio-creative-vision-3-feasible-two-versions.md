# THE KILN, BUILDABLE
### Two feasible renderings of the creative-writing studio — no magic, present-day technology only
*Companion to `studio-creative-vision-3-craft.md` (the free-imagination vision, left intact). This document takes every invented instrument and asks: can it actually be built? Then it builds the studio twice — once with zero generative AI, once with an AI layer under strict human control.*

---

## 0. The feasibility rule, and what it costs

The rule for this document: **every feature must be implementable today** with ordinary desktop-app engineering — local-first storage, an operation log, deterministic algorithms, published lexicons and corpora, OS-level APIs, standard visualization, and (in Version 2 only) commodity LLM/embedding APIs. No speculative sensors, no mind-reading, no hand-waving.

Surprisingly little of the original vision dies. The Kiln's radical ideas were mostly **interaction design and data-model ideas**, not AI ideas: the Workpiece object, the immutable Spark, the Spine layer, room separation, the depth axis, lineage-as-first-class-citizen, the no-trash-can policy, ritualized commits. All of that is just software. What changes between the two versions is who supplies *language and judgment*: in Version 1, always the human; in Version 2, optionally the machine — labeled, on-demand, and dismissable.

**The shared chassis (both versions, all buildable now):**

- **Local-first desktop app** (native or Electron-class), all data on the user's machine.
- **Operation log + snapshot DAG** under every Workpiece — every keystroke, cut, fork, and commit is an event. This single engineering decision (append-only op-log, git-style content-addressed snapshots) is what makes the Loom, the Glassworks, the Cutting Garden, and Firing nearly free to build. It is the same technology as version control and CRDT editors; it is boring, proven, and it is the studio's spine.
- **The Workpiece model**: immutable Spark blob → editable Spine (a small typed structure: Premise / Pressure / Turn / Residue, each a text bone with optional "touchstone terms") → multiple draft branches (Flesh) → append-only Marginalia.
- **Three rooms + depth axis**: the Yard / Bench / Booth are view-modes with different tool availability (a feature-flag matrix per room — trivially enforceable). The semantic zoom (idea → Spine → paragraph → sentence → word) is progressive disclosure plus focus/blur rendering — demanding UI work, zero exotic tech.
- **The one architectural law survives fully in both versions:** evaluation tools and generation tools are never available simultaneously. That's a mode system, not magic.

What definitively **dies or gets demoted** under the feasibility rule:

- *Studio-wide ambient mind-reading* (detecting "mood," "courage," "what you're avoiding" directly) — replaced everywhere by **behavioral proxies** (deletion patterns, dwell time, pause-then-delete sequences) and **self-report gestures** (one-tap mood glyphs, a "park a worry" hotkey). Honest telemetry, not telepathy.
- *The Ouija Compile* as an autonomous séance — V1 kills it entirely (it required generated prose); V2 revives it as an explicitly labeled parlor trick.
- *Hypnagogic threshold detection* gets demoted from "sensors know the exact moment" to "timer + optional wearable heart-rate/motion heuristics" — which is genuinely how the real MIT Media Lab *Dormio* research device works, so a consumer-grade approximation (timed audio + accelerometer stillness + a hand-relax detection via holding the phone) is defensible, just fuzzier.
- *Ghost audiences as reliable predictors* — demoted in both versions. V1 replaces prediction with **deterministic rendering of how a piece will be consumed** (the Skim). V2 allows persona simulation but labels it *directional, not predictive* — because that is the truth about present-day LLM audience simulation.

---

# VERSION 1 — THE HAND-TOOL KILN
### Augmentation only. The app never performs the creative act.

**The boundary, stated precisely:** Version 1 contains **no generative AI of any kind**. No model writes a word, proposes an idea, transforms a sentence, or renders a judgment of quality. Permitted: deterministic logic; randomness from curated human-authored decks and corpora; classical computational linguistics that *measures* rather than *creates* (word counts, syllable counts, part-of-speech tagging, readability formulas, published lexicons such as the Brysbaert concreteness norms, string/n-gram matching against phrase corpora); OS text-to-speech as a *playback* device; visualization; and interaction design. The tool structures, stages, times, enforces, measures, and reflects. Every word and every idea is yours.

This is not the consolation-prize version. Several instruments are *better* here, because forcing the human to perform the operation is the operation.

## V1 instruments (name → what it does → how it's built)

**1. The Flintbox** — frictionless capture with context-of-mind.
*Built with:* global hotkey + mobile share-sheet companion; each spark stored with timestamp, optional one-tap mood glyph, the last three sparks (from the log), and — with OS permission — the frontmost app/URL/now-playing metadata. "Re-create the weather" = replay that stored context. Card aging = rendering keyed to `created_at`. Entirely deterministic; ships in week one.

**2. The Loom** — full idea lineage; branch back from any node; per-sentence genealogy.
*Built with:* the op-log + snapshot DAG. The vine is a graph visualization; growth-ring thickness = edit volume per period; scars = large deletions. "Tearing" = branch-from-snapshot. Sentence genealogy = span-provenance tracking through the op-log (each text span carries origin pointers through edits — the same bookkeeping as `git blame`, at phrase granularity). Demanding but conventional engineering. **Survives at full strength.** Arguably the single highest-value feasible feature in the studio: nobody has shipped writer-grade lineage as a first-class creative surface.

**3. The Collision Bench** *(the Collider, hand-cranked)* — stages a bisociation ritual between two concepts; the human does the colliding.
*Built with:* drag two cards into chambers; the energy dial selects a **prompt template set** (human-authored, hundreds per level): surface level deals wordplay drills ("list 5 shared words / sounds"); metaphor level deals property-transfer frames ("Three things B needs to survive. Give each to A. Write the sentence."); structural level deals logic-transplant frames ("State B's central rule in one line. Now enforce it on A for 50 words."). Each frame is a timed micro-canvas; outputs become mongrel cards stamped with parentage. Plus a **random stimulus drawer**: curated word/image decks (public-domain image corpora, frequency-stratified noun lists) for classic random-entry provocation. *What's lost vs. the dream:* the machine never proposes the mongrel. *What's gained:* every mongrel is genuinely yours, and the ritual builds the bisociation muscle instead of outsourcing it.

**4. The Corset Rack** — enforceable constraints + statistical prescription.
*Built with:* constraint enforcement is deterministic: hard word caps, banned-word lists, sentence-length ceilings, "every sentence ends in a question mark," adjective/adverb lockout via a POS tagger, era-vocabulary corsets via dated frequency lexicons. The **tightness dial** maps to UI enforcement level (glow → warn → refuse keystroke). "Lace me" (prescription) runs a diagnostic panel of measurable pathologies — adjective density, abstraction score (mean lexical concreteness from published norms), sentence-length variance, cliché-corpus hit rate, hedging-word frequency — and maps each pathology to a human-authored corset via a fixed rule table. Not intelligence; a well-made lookup. **Survives at ~90% strength.**

**5. The Rack of Forms** *(the Prism, human-refracted)* — transpose one Spine across forms, side by side.
*Built with:* form scaffolds — structured canvases encoding each form's skeleton (print ad: promise/proof/push slots with character budgets; stand-up bit: assumption/escalation/break/tag slots; poem: image/complication/volta/echo with breath-unit meter). The human performs the Spine into each scaffold; the rack shows all performances in parallel strips. **Bone Scan, deterministic version:** the user tags core elements (a phrase, an image, a name) once; the rack string/stem-matches tags across strips and highlights which elements survived every form. *Lost:* automatic refraction. *Gained:* transposing by hand is the single best-known exercise for finding an idea's true form — the scaffold rack makes the exercise frictionless and comparative.

**6. The Masks** — a master's *questions* as position-aware margin interrogation.
*Built with:* curated, licensed/original question-sets per mask, keyed to document position and simple triggers: the Ogilvy mask fires "where's the fact?" on any paragraph with zero numerals/proper nouns; the Nabokov mask underlines nouns below a concreteness threshold (lexicon lookup) and asks for the exact one; the Dickinson mask runs a strike-a-word drill (pick any word, the mask hides it, you judge the corpse). The **Composite Mask** = the questions you most frequently skip (skip-tracking is a counter), re-dealt at higher frequency. All deterministic. **Survives at full strength** — masks were always interrogators, never generators.

**7. The Wet Room** — permission-to-be-bad drafting, critic architecturally locked out.
*Built with:* pure interaction design: homely typeface, all linting/spellcheck disabled, monotonic word count, **delete throttle** (deletion budget = fraction of characters typed since last deletion — a counter), frosted-glass critic animation. One V1 improvement over the dream: the critic's slip is now the **Worry Ledger** — a hotkey that logs your *own* mid-flow anxieties as one-liners without leaving the draft ("this is derivative," "mom will read this"); on exit, read them or burn them (animated, logged). **Survives at full strength — arguably improved.**

**8. The Cellar** — active incubation with oblique resurfacing.
*Built with:* parking + a spaced-resurfacing scheduler (spaced-repetition-style intervals; "wake me when I've forgotten" = resurface after N× your median re-visit decay, computed from the log). Oblique resurfacing without semantics: the nudge shown is a **fragment of the piece's own marginalia** (an attached image, one cut line, a single Spine touchstone word) presented unattributed at the Yard's edge — recognition without announcement. "Absorption" is lexical in V1: new sparks and clips that share touchstone terms or user tags with a cellared piece (TF-IDF-style overlap — deterministic) get auto-attached to its Marginalia. *Lost:* matching by meaning rather than by word. *Kept:* the full ritual, the fermentation report, the sideways return.

**9. The Pulse Line (Structure Oscilloscope)** — the measurable tension cardiogram.
*Built with:* honest deterministic signals: sentence/paragraph length rhythm; syllabic breath-units; punctuation cadence; repetition and callback detection (n-gram matching — draws actual callback arcs across a set); dialogue/narration ratio; and the killer deterministic feature — **premature-detonation scan**: the user marks the reveal span; the tool scans everything before it for the reveal's stems and synonyms-by-shared-stem and flags leaks. Plus **user beat-tagging**: tag your own setup/escalation/turn beats and the Line renders the contour against the form template, flagging structural gaps (no turn in the back half; three identical shapes opening — feeding the Laugh Organ, below). *Lost:* modeled reader surprise. *Kept:* a real oscilloscope over everything a machine can honestly measure — which is more than any editor currently shows anyone.

**10. The Mutation Deck** — SCAMPER/Oblique provocations applied to a selection, by hand.
*Built with:* static human-authored decks (hundreds of cards, filtered by selection type — line/stanza/character/whole). A dealt card opens a **ghost-overlay canvas** above the original where *you* write the mutation, then keep/dismiss (both logged). Acceptance-by-family counters bias future deals 80/20 toward accepted/refused families (your ruts get poked deliberately). Face-down card = commitment flow (apply-before-reveal). Fully deterministic; fully survives.

**11. The Stranger Machine** — defamiliarization suite.
*Built with:* re-typesetting templates (paperback page with fake facing text from public-domain fiction, magazine column, message-thread mockup); OS text-to-speech with randomized voice/rate/emphasis (playback, not generation); reversed-order reading mode; scheduled 7 AM self-notification; and **the Skim** — a deterministic renderer showing only first lines, bolded spans, and the ending, exactly as scanning eyes travel. **Survives at ~95% strength.** The Skim alone justifies the Booth.

**12. The Glassworks** — the metacognition mirror.
*Built with:* the op-log, again: attention maps (per-paragraph dwell, reopen counts), deletion heat (speed and size of deletions; **flinch heuristic** = typed → paused ≥ N sec → deleted whole span within M sec, without intermediate edits — a deterministic pattern match; escrow keeps the span), rhythm strip (room-mode hours per day), and the Weekly Portrait rendered by **template composition over statistics** (mail-merge prose, not generated prose: "You have not opened the Green Chair in 11 days" is a string template over a counter). **Survives at full strength.** This instrument was never magic; it was measurement plus candor.

**13. The Cutting Garden** — no trash can; cuts compost and resurface.
*Built with:* cut = transplant (op-log event + destination bed); Common Garden promotion by pre-cut dwell time (you hovered, you hesitated — the log knows). V1 grafting is **serendipity, not semantics**: volunteer seedlings are weighted-random resurfacings of old cuts (weight = hesitation + recency decay + shared tags/touchstone terms with the active Workpiece). The tailor-holding-fabric moment becomes probabilistic rather than clairvoyant — which still works, the way a shuffled spark file works. *Lost:* shape-matched grafts.

**14. The Round Table** — six chairs as enforceable editor modes.
*Built with:* per-chair affordance flags: Green disables deletion; Black permits only line-anchored objection annotations (schema-enforced: every objection must reference a span); Yellow permits only span-anchored "works-because" notes; White strips styling and gives a claims worksheet the user fills by highlighting (extraction is the human's job in V1); Red = 30-second auto-scroll + voice-memo-only input; Blue hides the text entirely and shows Loom + Glassworks. Sit-order logging + the raised eyebrow (a rule: Black before any Green visit → animation). Fully buildable; fully survives.

**15. Firing + the Glaze Bench** — the commit ritual and the finishing room.
*Built with:* immutable snapshot + a firing report composed of every V1 metric (pulse signals, skim path, altitude profile, drift score); export pipelines (Fountain/screenplay format, ad-spec text, print stylesheets). **Spine Drift, V1:** lexical overlap decay between Flesh and Spine touchstone terms — crude, amber, honest.

**16. The Altitude Dial** — abstraction measured; movement by hand.
*Built with:* per-word concreteness from published norms → per-sentence altitude score → the piece's **elevation profile** (the rung-four plateau becomes visible as a literal plateau). Turning the dial opens a **ladder worksheet**: the selected line at center, empty rungs above and below that *you* fill; the meter scores each attempt live so you can watch yourself descend from "healing" to "flour to the wrist." Measurement is the machine's; the climbing is yours.

**V1 wild cards that survive:**
- **The Sacrificial Draft** — fully buildable (cryptographic shredding is trivial; the ritual is UI). Improved by feasibility: before burning, *you* must hand-write the three motifs worth saving — the tool tills only what you wrote. Commitment device, fully honest.
- **The Obvious List** *(the Doppelgänger, human-powered)* — on creating a Workpiece, the studio offers a five-slot pre-writing ritual: write the five most obvious takes yourself, pin them marked **TAKEN**. The gradient effect survives; the eerie rival does not (he returns in V2).
- **The Laugh Organ** — user tags each bit's shape from a fixed taxonomy; deterministic mapping of shapes → MIDI motifs; play your set's architecture as music. Real, cheap, delightful.
- **The Hypnagogic Port (consumer-grade)** — timed fading audio of your Spine + hold-the-phone stillness/grip heuristics (accelerometer) + optional wearable heart-rate, chime, voice memo. Precedent: MIT's Dormio showed targeted incubation at sleep onset is a real, working paradigm. V1 stores audio; you transcribe your own 3 AM prophecies.
- **Dropped from V1 entirely:** the Ouija Compile (requires generated prose), machine-authored mongrels/refractions, semantic grafts, ghost-audience simulation, automated earned-ness/logic critique.

## V1 journey delta
Mara's journey survives nearly whole — with her hands on every operation. The Collider deals her frames and a timer instead of mongrels; she writes *"side effects of unprocessed loss"* herself inside a property-transfer frame. The Prism becomes an evening of performing her Spine into three scaffolds — slower, and the transposition teaches her the idea's bones *because she carried them across herself*. The Cellar's oblique return shows her one of her own cut lines instead of a found image. The Gauntlet is a Booth checklist pass with the cliché corpus and her grease pencil. Everything else — Wet Room, Firing, the tear at Monday's ring, the Skim revelation, the Sunday mirror — is identical. **V1's honest tagline: a musical instrument, not a musician.**

---

# VERSION 2 — THE POWERED KILN
### The same studio, plus an AI layer that assists on demand — and never moves first.

**The control doctrine (non-negotiable, enforced in architecture):**
1. **On-demand only.** No AI output ever appears unsolicited. Every AI act is a pull, never a push. (The Weathervane's one daily sentence remains template-based, about process, never content.)
2. **Labeled and lineaged.** Every AI-touched span and node carries provenance; in the Loom, AI-parented nodes render as a visibly different ring (cool grey against the vine's green). You can filter the vine to "human-only" at any time and see exactly what the machine touched.
3. **Editable, dismissable, quarantined.** AI output lands in ghost-overlays and side panels — never directly in the Flesh. It enters the draft only by your explicit drag, and remains sterile (excluded from Bone Scans, firing reports mark its lineage) until you've edited it.
4. **The room law still rules.** Generative AI is available only in generative rooms/modes; critical AI only in the Booth, only post-firing. The machine obeys the same divergence/convergence hygiene as you.
5. **Local-first dignity.** Telemetry (Glassworks) never leaves the machine; only explicitly submitted text reaches any API; a local-model option exists for all of it.

*Built with:* commodity LLM APIs (or local models), embedding models + a local vector index over all sparks/cuts/marginalia, standard ASR for voice capture, modern TTS. Nothing below requires research breakthroughs.

## V2 instruments — what each gains, and how

**1. The Collider (powered)** — now actually cranks. Same chambers and energy dial; the crank calls an LLM with the two concepts and a level-specific prompt to emit 6–10 rough mongrels, each stamped AI-parented. The sterile-until-touched rule does real work here: a mongrel you never edit can never enter a draft. The hand-cranked frames from V1 remain one dial-click away, and the studio's Glassworks tracks your hand-crank/machine-crank ratio — visible to you, judged by no one. **AI's addition: volume and distance.** The machine reaches conceptual neighborhoods you wouldn't, at a cost per crank of effectively zero.

**2. The Prism (powered)** — true refraction returns: the Spine is transposed by the model into each form's scaffold (into the *same* scaffolds V1 uses — the scaffold constrains the model exactly as it constrained you). The **Bone Scan goes semantic**: embedding similarity finds elements that survived every form even when paraphrased — no hand-tagging needed. Refractions are explicitly disposable studies, like a painter's thumbnail sketches: most users burn them after reading, keeping only the bones.

**3. The Masks (powered)** — from checklists to interrogators. The mask now *reads the draft* and asks its master's questions **about your actual text**: Ogilvy's mask doesn't fire "where's the fact?" on a numeral-less paragraph; it says "you claim it calms the room — what does it measurably do, and by when?" Chappelle's mask names the specific line where the bit turns and walks away from its own danger. Masks remain constitutionally forbidden from writing prose — an output filter enforces question-mark-terminal responses. **AI's addition: questions grounded in your specifics** — the difference between a checklist and an editor.

**4. The Cellar (powered)** — true absorption. Embedding similarity attaches meaning-related (not just word-matching) clips and sparks to cellared pieces; oblique nudges are now *selected for resonance* — the black-bordered envelope, chosen because mourning-stationery imagery sits near the piece's Spine in vector space, without sharing a single word with it. Overnight low-energy collisions run for real (rate-limited, results quarantined in the fermentation report, never pushed).

**5. The Pulse Line (powered)** — gains a genuine surprise channel: **token-level surprisal** from a language model, a measure with real psycholinguistic standing as a proxy for reader processing and expectation violation. Now the Line shows where the text is *predictable* (surprisal flatline = the reader is ahead of you; in comedy, death) and where the break actually breaks. Premature-detonation goes semantic: it catches the punchline's *concept* leaking into the setup, not just its stems. Plus a modeled **skim-attention overlay** on the Stranger Machine's Skim. All rendered as instrumentation, never as advice.

**6. The Gauntlet (powered)** — full adversarial reading returns: logic (does the turn follow?), earned-ness (does the ending cash the beginning's check?), semantic cliché (the idea-level cliché no string-corpus can catch — "we flagged this because the ad's final move is the fifth most common final move in this category"), fat, danger. Report delivered as grease-pencil marks on a proof, each mark carrying its *reason*; still never rewrites; still summonable only post-firing. **AI's addition: judgment with articulated reasons about meaning** — V1 could measure the text; V2 can argue with it.

**7. The Ferryman (powered)** — structural analogy retrieval for real: your problem stated in shape language ("seems like generosity, is actually control") is embedded and matched against a large corpus of structure-annotated narratives and mechanisms; scaffold panels arrive with joints labeled by the model. The dissolve rule holds: scaffolds are watermarked non-copyable — their words physically cannot enter the Flesh.

**8. The Doppelgänger Desk (powered — the perfect LLM feature)** — the eerie rival returns, and here is the joke made rigorous: *an LLM's most probable completion is, by definition, the statistical center of what everyone would write.* Sampled at low temperature, the model is a machine for producing exactly the obvious version. The Doppelgänger writes the median take, pins it up marked **TAKEN**, and never improves. This is the one instrument where the model's central tendency — its greatest weakness as a creator — is the entire feature. **AI's addition: a live map of the cliché-space you must exit**, generated per-premise, instantly.

**9. The Ghost Row (powered, demoted honestly)** — persona-conditioned readings in the Booth: the tired commuter, the rival comic, the client's lawyer each produce a *reaction transcript* (where they'd stop reading, what they'd misread, the objection they'd raise). Rendered under a permanent banner: **DIRECTIONAL, NOT PREDICTIVE** — present-day persona simulation surfaces plausible failure modes; it does not forecast audiences, and the studio says so in the interface itself. Post-firing only.

**10. The Cutting Garden (powered)** — the tailor's moment, for real: embeddings over every cut you've ever made; when a gap in the active draft (a marked hole, or a Black Chair objection) sits near an old cut in vector space, the graft is held up silently in the margin — your own two-year-old line, resurfaced by meaning. **AI's addition: your past self becomes searchable by shape, not just by word.**

**11. The Murmur (powered)** — the mutter-line becomes fully conversational: "what am I avoiding?" now composes an answer from the flinch log and escrow (still your words, quoted back — the model organizes, the log supplies); "make this meaner" deals mutation-ghosts against the selection. Every response is an overlay, never an edit.

**12. The Ouija Compile (revived)** — the letter from your finished piece, assembled by the model from your Spine, flinch log, and escrowed deletions, signed honestly: *"I am a parlor trick built from your own notes."* Available only past a measured stuckness threshold. Works anyway.

**Also powered, briefly:** Spine Drift goes semantic (embedding distance between Flesh and Spine — the amber glow gets truthful); the Corset Rack adds *example-free* diagnosis in natural language ("this draft is armoring with jokes — no-jokes corset?") while enforcement stays deterministic; the Composite Mask is distilled from your Glassworks skip-patterns and flinch clusters into questions written for your specific evasions; the Hypnagogic Port gains ASR so the 3 AM mumbles arrive transcribed and tagged; the Stranger Machine gains natural read-aloud voices with deliberately *wrong-but-plausible* emphasis.

## V2 journey delta
Same fourteen beats as the original vision — with the machine as bench assistant. The Collider hands Mara ten mongrels; nine are noise; the tenth she edits and owns. The Prism refracts overnight and she reads five studies over coffee, burning four. The Ogilvy mask argues with her actual claim. The Gauntlet tells her *why* line three clunks. And on the Loom, every grey ring is visible forever: when the piece is done, she can see exactly which 4% the machine parented — and so can she, which is the point.

---

## The divergence, exactly

| Instrument | V1 (hand-tool) | V2 (powered) |
|---|---|---|
| Collider | Prompt-frames + random decks; human writes mongrels | Model emits mongrels; sterile until edited |
| Prism | Human performs Spine into form scaffolds; tag-based Bone Scan | Model refracts into same scaffolds; semantic Bone Scan |
| Masks | Position/lexicon-triggered static questions | Questions grounded in the draft's actual claims; questions only, enforced |
| Cellar | Lexical absorption; nudges from the piece's own fragments | Semantic absorption; resonance-selected oblique stimuli; real overnight collisions |
| Pulse Line | Rhythm, breath, callbacks, stem-level leak scan | + surprisal channel, semantic leak scan, modeled skim attention |
| Gauntlet | Cliché corpus, fat lists, structured self-review protocol | Reasoned critique of logic, earned-ness, idea-level cliché |
| Ferryman | Curated, faceted analogy library | Structure-matched retrieval by embedding |
| Doppelgänger | "Obvious List" self-ritual | Model writes the median take, marked TAKEN |
| Ghost Row | Cut (only the deterministic Skim) | Persona reaction transcripts, labeled directional |
| Cutting Garden | Weighted serendipity resurfacing | Meaning-matched grafts against marked gaps |
| Spine Drift | Touchstone-term overlap decay | Embedding distance |
| Ouija Compile | Cut (or: you write the letter, scaffolded) | Model-assembled from your own logs, self-labeled trick |
| Loom, Wet Room, Glassworks, Round Table, Corset enforcement, Stranger Machine, Firing, Sacrificial Draft, Altitude meter, Laugh Organ, Flintbox | **Identical in both versions** | **Identical in both versions** |

## What AI adds that Version 1 cannot have — the crisp list

1. **Semantics** — matching by meaning instead of by word: real grafts, real absorption, truthful drift, structure-matched analogies, tag-free Bone Scans.
2. **Raw material on demand** — mongrels, refractions, and median drafts at near-zero marginal cost; the machine supplies clay, never sculpture.
3. **Grounded interrogation** — masks and murmurs that question *your specific text*, not your position in a checklist.
4. **Judgment with reasons** — critique of logic, earned-ness, and idea-level cliché, articulated; V1 can only measure surfaces.
5. **Reader modeling** — surprisal as a tension instrument, modeled skim attention, directional persona reactions; V1 can render how a piece will be *displayed*, V2 can estimate how it will be *processed*.
6. **The mirror of the obvious** — the Doppelgänger: only a statistical model of everyone's writing can show you, per premise, precisely what everyone would write — so you can leave.

And the inverse, kept on the record: **what V1 has that V2 must fight to keep** — the certainty that every strengthened muscle is the user's own. The Powered Kiln's whole doctrine (pull-only, quarantine, grey rings, hand-crank always one click away, the Glassworks ratio) exists to let a writer use the machine without becoming its stenographer. The Loom keeps everyone honest: the vine remembers exactly who grew what.
