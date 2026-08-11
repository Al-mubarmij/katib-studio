# Salvage — the merged idea catalog

_**Reference, not authority.** Every useful idea from the ~147-doc history, merged and deduplicated into one place so nothing keeps getting lost. Pull from this **by ROI** when a roadmap phase needs it — it is **not** a build order (`../roadmap.md` is), and nothing here jumps the queue by being clever. Sources cite the archived originals (`../../_archive/2026-08-12/studio-vision/…`) or the kept Deewan/show corpus. Curated from the 2026-08-12 audit (`audit-2026-08-12.md`); the exhaustive 281-feature union with per-item verdicts lives in `…/studio-vision/feature-audit/`._

## 1. Studio — core / universal (walking skeleton + core domain)

| Idea | What it is | Source | Why it matters | Phase |
|---|---|---|---|---|
| Document CRUD | Create / open / rename / list / delete real documents | (gap the owner named) | "Actually add a file" — the missing basic | P1 |
| Continuous Page | Whole piece as one scrollable editable page; structure is a derived view | frontend-blueprint; sketches 01/02 | The fix for fragmentation (ADR 0003) | P1 |
| Non-modal shell + selection-driven Inspector | Panels always reachable; Inspector present in every layout | frontend-blueprint §4.8 ("single highest-value surface") | The ratified design the pivot dropped | P1 |
| Saveable layouts | Dock/float/resize/collapse; "defaults strong, not mandatory" | sketch 06 | Studio-feel, full control, reversible | P1–P2 |
| Real save model | Explicit-save (no autosave burying checkpoints) | `DEV-D-025` | Carry the reasoning forward, don't reinvent | P1 |
| Versioned save + 409 recovery | Optimistic concurrency, conflict recovery | deewan-cull-decision-sheet; `DEV-D` | Proven data-safety substrate | P1–P2 |
| Length/runtime engine | Format-driven word/time/units, honestly-labeled proxy | `tableread` runtime (keep) | Already built well; reuse | P2 |
| Bidi editor engine | Per-block `dir`, `<bdi>` isolation, grapheme-correct caret | drive-scriptstudio-findings §1 | EN+AR is the sharpest white-space | P1–P2 |
| Pack registry | Formats/packs as DATA resolved by a registry | EXTENSIBILITY-ARCHITECTURE | Core+packs without hardcoding | P2 |
| Rhythm Strip | Sentence-length/texture rhythm view | union U036 ("kept nearly verbatim; uniquely writing-native") | One of the few clear keeper instruments | P2 |

## 2. Studio — differentiators (by ROI)

| Idea | What it is | Source | Why it matters | ROI note |
|---|---|---|---|---|
| Research→script lineage + Coverage view | Draw the connector source-span→written-span; a coverage dot-plot | sketch 04; INV-E ("single best idea"); Katib F-01 | "The only capability no competitor ships" | **Highest** |
| Narrative-aware repurposing | One source → format-correct derivatives (structure/voice preserved) | RESEARCH-solutions-gaps ("doesn't exist anywhere") | The moat nobody has | High |
| Deterministic passes (moat) | number-check, said-before/concordance, coverage | union verdict ("exclusion was scoping accident, not doctrine") | Belong in Tier-1 *now*, not "later" | High, cheap |
| Deterministic passes (craft) | hook-strength, filler, echoes, clichés, filter-words | tableread; union | Cheap, on-demand, real | Medium |
| Recorded-read timing spine | Record a read → duration, stumble marks, pronunciation, captions | INV-E ("highest value-to-cost"); Katib F-10 | Replaces the fake wpm formula | High |
| Craft drawer (method/ideate/memory) | Pull-only, post-hoc lenses; one small ideation engine | reconciled-studio Layer 3 | The compounding moat; never leads | Medium |
| Cellar / oblique resurfacing | Idea incubation that resurfaces obliquely ("wake me when you've forgotten me") | studio-creative-vision-3-craft | Memory that isn't nagging reminders | Medium |
| Filler Gate | Noise-gate for crutch words — ducked, greyed, counted | studio-creative-vision | Vivid, deterministic, differentiated | Low–Med |
| Two Clocks | Felt screen-time vs page-time side by side | creative-vision-2-unmapped | Catches pacing dilation | Low |
| Context Basket | A declared, narrowable scope of what an AI pass may see | frontend-blueprint §6.3 | Trust pattern for *any* AI feature | With first AI feature |
| One "Audition" object | Writer/collaborator/AI alternatives share one record with `origin` | Katib §3.3 / `DEV-D-030 #3` | Unifies Takes; only real changes confirm | Medium |

### 2b. Craft methods & frameworks to encode (Phase-3 craft drawer) — all public-domain, IP-safe generic names, attributed in help text

| Method (generic name) | What the tool does | Attribute | Rank |
|---|---|---|---|
| Index-card / corkboard | Draggable synopsis cards; reorder to reorganize | Scrivener/FCP convention | #1 |
| Act-structure ruler | Swappable 2/3/4/5-act rulers with draggable break markers | public | #2 |
| 15-beat sheet | Beats at canonical % positions + pacing lens | after Snyder — **never use "Save the Cat!®"** | #3 |
| Story Circle | 8-sector template, recursive | after Harmon | #4 |
| Hero's-journey lens | 12-stage timeline + "map my draft" diagnostic | after Vogler; monomyth public | #5 |
| Scene intention/obstacle card | Who wants what, what blocks it, how it ends | public | #6 |
| Chekhov setup/payoff tracker | Lists "unfired guns" + unplanted payoffs (wire to Promise object) | public | #7 |
| Fixed-form poetry scaffolds | Sonnet/villanelle/ghazal/haiku layouts + soft validator | public | #8 |
| Arabic ʿarūḍ meter pack | Classical baḥr → tafāʿīl scaffold + RTL scansion lens | heritage/public | later |
| Object-writing timer | Prompt + timer + 7-sense checkboxes → scraps bin | after Pattison | #9 |
| Joke anatomy + rule-of-three + callback board | Premise/setup/punch card, triad break, drag-to-link callbacks | public | #10 |
| Song section blocks + hook tracker | Verse/Pre/Chorus/Bridge blocks + hook heatmap | public | #11 |
| POV / psychic-distance lens | Rate 1–5 intimate↔distant; flags head-hops | after Gardner | #12 |
| Hermit-crab essay forms | Borrowed shells (recipe/quiz/index) to fill with true content | after Miller & Paola | #13 |
| Comics page-grid | Panels, one beat/panel, panels-per-page rhythm lens | after McCloud | #14 |
| Draft mode + resume note | Distraction-free; one-line "where you're headed" pinned on close | generic (Lamott/Hemingway) | #15 |
| Awareness × sophistication selector | Dual 1–5 selector reframing which lenses foreground | after Schwartz | copy #1 |
| Voice guide as live constraint | Brand voice/word-list/tone become drift/banned-word checks every pack reads | — | copy (needs Client object) |
| Naming/Tagline studio | Candidates gallery, length meter, sound-device highlighter, shortlist board | — | copy #11 |
| Ad-variant matrix / microcopy grid | Slot-cap grid w/ char meters + platform preview; keyed-string table w/ state column | — | copy |
| Ideation engine (3 primitives) | random-draw · lens-over-selection · combinator — powers SCAMPER, oblique cards, morphological grid, seeded from own material | Eno/Schmidt, Eberle, Zwicky (public) | feature |
| Disney method modes | Dreamer/Realist/Critic as real mode switches (Dreamer hides critique UI) | public | feature |

## 3. Show-only (for the future `apps/show`, NOT the studio)

| Idea | What it is | Source |
|---|---|---|
| Claims/receipts ledger | Line→Claim→Source→Snapshot, ~3 clicks to the receipt | spec (archived corpus); INV-B |
| Arabic concordance / "said-before" | NFC-normalized search (انسان vs إنسان) | reconstruction-plan GAP-6 |
| Register-shift pass | fusha↔Sudanese dialect, learned from the show's scripts | HANDOFF-NEXT §4C |
| Audience/comment passes | Debate map, misunderstanding detector, mailbag | HANDOFF-NEXT §4C |
| Jokes/motifs registry | Cooldown rules + audience-quoted-back signal | spec §11 |
| Entity Canon + contradiction strip | Dossiers + cross-episode contradiction (RES-10) | `DEV-D-029 #6` |
| Production-sheet export | Asset list, quote cards, pronunciation guide, end-screen notes | INV-D #226 |
| 25 built AI passes + rigor rules | AI labeled/editable/dismissable; no-resurrect by content-hash | phase-evidence; `DEV-D-030` |
| Credential vault + provider registry | DeepSeek bulk vs Anthropic craft, spend caps, dormant-capable | HANDOFF-WORKBENCH-ERA §1 |
| Back-catalogue bootstrap | Import 40–45 real past episodes, per-row failure isolation | INV-D #2 |

## 4. Cross-cutting engineering truths (honor regardless of product)

| Truth | Why | Source |
|---|---|---|
| **Stable block/anchor IDs are a one-way door** | Decide the id model *before* Cuts/Takes/notes/structure-maps attach to blocks | deewan-cull-decision-sheet §5.1; `DEV-D-030` |
| No-resurrect suppression | Re-runs never revive what the owner fixed/deleted (content-hash keyed) | `DEV-D-030`; deewan-cull |
| Append-only journal / one write door | Replayable "portable brain"; data safety | phase-evidence (`test_weekly_loop`) |
| Split View must point at something real | Never the same document twice (the prototype's bug) | intent-journey §2.9 |
| Direct-manipulation default | No Accept/Reject on reversible moves | `DEV-D-031` (Katib DECISIONS — namespaced) |
| Keyboard shortcuts fire from a real listener | Not decorative `<kbd>` badges | intent-journey §2.11 |
| Exact-quote / canonical-equivalence protection | For formal quotations inside Arabic prose | INV-E; Katib charter |

## 5. Deliberately dropped — and why (so they aren't silently resurrected)

| Dropped | Why | Source |
|---|---|---|
| Trademarked frameworks (Save the Cat™, PASTOR…) | IP hazard + flattening; use generic attributed names | ADR 0004; REDTEAM |
| Fake/universal scores (Energy 4/5, pacing score, `beat.kind`/`energy`) | "The labels lie" — cosmetics dressed as analysis | ADR 0004; studio-feel-patterns §1 |
| "Leads-you" wizard / blank-canvas slot-filler | Flattens voice; craft must be pull-only | reconciled-studio §2 |
| Governance / gate-board / two-key ceremony | Ceremony theater for a one-person tool | AUDIT-augmentation §4 |
| Stats/analytics/audience dashboards **in the studio** | Belongs to the show tool, not the writing tool (ADR 0001) | CHARTER |
| Telegram-first control plane | Superseded by web-first | spec/01 |
| Truth-verification / evidence-state epistemology | "It's a YouTube show, not MIT research" | owner ruling (DEVIATIONS) |
| Third-party plugin SDK / marketplace / dynamic loading | No second author yet; first-party packs are the end state | EXTENSIBILITY §5 |

## 6. Deep-mining additions (2026-08-12, 5 corpus sweeps)

_Distinct items the full sweep surfaced that aren't already listed above. Full detail lives in the archived source docs (`../../_archive/2026-08-12/studio-vision/…`) and the kept Deewan/show corpus._

**Core / universal (studio):** persistent editing canvas (one component, never remounted per view) · structure/sections as a pure *derived* lens (recompute from text, never a stored outline) · reorder = reassemble text + save, two-layer undo (in-session + version history), no confirm modal · crash-backup to localStorage per keystroke (restore only if newer; never clear on conflict) · Arabic-correct duration estimate (calibrate on real readings, not English word-count) · session/scroll/caret restore on reopen · honest "not built yet" placeholders (never a fake 0) · materials/research as a first-class *linked* sibling of the draft (not a generic notes bin).

**Features (studio), by rough value:** source-passage → written-line **lineage connector** + a **coverage map** (which parts rest on nothing — presence, not a score) · **DOCX round-trip** with comments surviving on stable spans (the "adoption wedge" for Word-using collaborators) · **Skim lens** (show only what a tired eye lands on) · **stranger-voice read-aloud** + paperback/phone typeset previews · **rhythm strip** · **intent-vs-proxy tension curve** (labeled proxy, never a score) · **Promise** setup→payoff tracker + leak-check · **Takes** (stacked alternates) + **Cuts** tray (nothing deleted) · **Spark** (immutable founding note) · **Lock Draft** (named milestone + record card) · **Held Beats** (timed silence as runtime) · **menu bar** + **saveable panel layouts** (never a mode, never hide the manuscript) · **cross-panel drag-to-link** · quiet margin markers (info dots, never warnings) · **paste-with-provenance** (silently record source/URL/time) · **stale-output guard** (derived exports visibly go stale) · **warning register** (weak craft claims we refuse to encode) · the "silently lost" cheap ones to restore: **Spine Drift** (draft wandered from its thesis), **Worry Ledger** (park a mid-flow worry), widened **constraint/corset** family, **Obvious List** (name the clichés first).

**Engineering truths / substrate (build once, right):** the **anchor model** (frozen `seg_ref` for provenance + version-independent `anchor_ref` for "where it lives now") · the **re-anchoring matcher** (exact→similarity→mint on save) · **no-resurrect suppression** keyed by normalized-content hash (orthogonal to anchor id) · **versioned save + 409 recovery** ("load latest," no force-overwrite) · **op-log + snapshot history** (makes Versions/Cuts/Takes nearly free) · **one write door** (every change = a save / a decision / an action) · **pack registry**: envelope + 6 kinds, **fallback packs** (skim/prose/plaintext) so any doc always works, graceful degradation of half-built packs, two-tier packs (data vs one named slot), a fixed core surface palette · **Context Basket** (declared, inspectable scope for any AI pass) · **two AI rigor rules** at one enforcement point (label + never-resurrect) · **WCAG AA** as a build gate.

**Show-only (for `apps/show`, later):** the full named pass set (register-translate, cold-read sim, number-check, said-before/concordance, voice-consistency, research-gap, sensitivity, promise/commitment tracker) · claims ledger + receipts · entity index (+ reserved dossier/contradiction) · timeline explorer · jokes/bits registry w/ cooldown · comment-intelligence passes · packaging/production-sheet export · velocity + peer-radar analytics · back-catalogue bootstrap · credential vault + prompt registry + model routing · the two-document episode model + script-as-aired law.

**Also confirmed dropped (needs a new ADR to revive):** the Structure-Grid trademark labels, Reader-Drift simulator, Quantize/Voice-Patches gimmicks, Sacrificial Draft (breaks "nothing is lost"), the Gate Board / two-key ceremony, multi-user roles, Telegram control plane, "Impact Preview" confirm-modal, cost/model chips inside the writing canvas, stats-as-analytics in the studio.

## 7. ↩ Recovered by the completeness sweep (2026-08-12)

_Capability-adding features that had been dropped by omission — including ones missing from this catalog entirely — now folded back into `roadmap.md`. See ADR 0008._

- **Re-anchoring matcher + loud re-pin prompt** — the partner to stable anchor IDs (must ship together). *(P2)*
- **Comping** — build a best-of master line across a Takes stack (was gone from the catalog). *(P2)*
- **Cut restore** — search a cut and drag it back into the draft. *(P2)*
- **Versions graph / branch-from-any-node** ("the Loom") — the archive's "single highest-value feasible feature" (was missing here). *(P2/P3)*
- **Two Clocks** — felt time vs. page/screen time side by side. *(P2)*
- **Threads as lanes + solo-to-read** — filters as lanes; solo one to read/play just it (also enables reel preview). *(P2)*
- **Intent-vs-proxy tension curve**, **clichés + filter-words sweeps** — siblings dropped from the on-demand-checks list. *(P2)*
- **Widened constraint/corset family + the Obvious List** — same family as Spine Drift / Worry Ledger. *(P2)*
- **Reel preview/playback** — read/hear the marked reels in order (text/audio, not video render). *(P3)*
- **Paste-with-provenance** — the low-friction partner to the source→line lineage connector. *(P3)*
- **Typeset lenses** (paperback/phone) — the seeing-half of stranger-voice read-aloud. *(P3)*
- **Stale-output guard** — the partner to repurposing (a derived piece flags stale). *(P3)*
- **Selection-driven Inspector · menu bar · saveable layouts · cross-panel drag-to-link · Materials as a linked sibling** — the panel/linking mechanics everything else presents through. *(P1/P3)*

## 8. Production handoff — researched (2026-08-12)

_What production teams actually need from writers (web-researched, cited in the task record), now the **Production handoff** capability area in `roadmap.md` Phase 3. Reclaimed from "show-only" per ADR 0009 + newly researched artifacts._

**Artifacts production consumes from a writer** (by content type): script with inline B-roll/screen-cue notes · **shot list · B-roll list** · **chapters/timestamps** (in the description) · **quote/attribution cards** (image + exact quote + speaker) · **pronunciation guide** ("pronouncers") · **lower-thirds / on-screen text** · **captions/subtitles** (long-form ~20 cps; short-form 2–3 words/pop) · **teleprompter/autocue** formatting · **two-column A/V script** (news/corporate/doc) · **shooting script + breakdown sheet** (film/TV) · **run-of-show + ad-read/FTC** (podcast) · **music/SFX cue sheet** · **art/illustration brief** (editorial) · **dub/localization script** (the DAPT/TTML standard) · **style/brand voice guide**.

**The differentiator (from the landscape scan):** point tools exist for most of these, but they all **re-ingest a finished script** into a separate app and go stale — throwing away the structure the writer already built (what's a quote, a scene, the hook, who's speaking). Owning it **at the writing layer** is the open gap. Top untapped opportunities (ranked): (1) one-click Production Packet assembled from the script itself; (2) quote-attribution captured at write-time and traveling with the line; (3) a shot/asset list that stays **live** as the script changes; (4) spec-compliant captions from the authored text; (5) an editor/director **read-only** handoff view; (6) chapters/pronunciation/on-screen-text drafted from structure; (7) podcast run-of-show + FTC block; (8) a **bidi-native dub/localization** export (our real edge — nobody handles RTL).

**Boundary note:** the research found "fact/source packet" is a real editorial artifact. A **sources/description block is provenance (allowed — a list of what you cited, never a truth verdict)**; truth-*verification* stays out of Katib (CHARTER). So the editorial handoff is not thin — but revisit the fact-checking boundary only by ADR if ever wanted.

**Genuinely Deewan-only (stayed out, correctly):** claims/receipts ledger, entity-canon/contradiction, audience-comment intelligence, velocity/peer-radar, YouTube Analytics OAuth. (Credential vault / model routing = shared ops infra, neither product's capability.)

## How to use this
- It's an **inventory to pull from**, ranked loosely by ROI within each section.
- The **build order is `../roadmap.md`**; this catalog never overrides it.
- Section 3 items wait for `apps/show`; don't force them into the studio.
- Section 5 items are **closed** — reopening one needs a new ADR, not a quiet re-add.
- When a phase starts, scan the relevant section, score candidates value÷effort, and pull the top few.
