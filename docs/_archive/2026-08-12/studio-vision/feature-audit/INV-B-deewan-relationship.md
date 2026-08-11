# INV-B — Deewan vs. TABLEREAD: what is being kept, discarded, and whether the redesign strips Deewan's differentiators

*Impartial, evidence-based investigation. All file paths absolute. Judgments are marked as such; everything else is sourced.*

---

## 0. A structural fact that reframes the whole question: there are TWO "studios"

Before answering, one discovery from the actual codebase (`app/src/routes/router.tsx`) that the owner's framing collapses but the evidence separates:

1. **`/studio` and `/episodes/$ep/studio`** — `app/src/features/studio/` (14 files: `WriteWorkspace`, `ArrangeWorkspace`, `ReferenceWorkspace`, `AuditionWorkspace`, `StudioLibraryPanel`, `useContextBasket.ts`, `StudioContext.tsx`…). This is the **earlier graft** — the "ported owner-preferred prototype UI, wired to the real backend" (commit `4de4ea2`). It is the subject of the cull decision sheet and **D-029**. By design it sits **on top of Deewan's differentiators**: Reference mode reads real research docs + the Arabic concordance + the claims ledger; a Context Basket over real claims/`library_items`; a Cut Floor bound to the real `floor_items` table; audience passes routed behind "Finish."

2. **`/tableread`** — `app/src/features/tableread/` (16 files: `TableReadApp`, `modes/{Write,Edit,Play}Mode`, `mock/novel.ts`, `model/types.ts`…). This is **TABLEREAD**, the newer, **owner-approved** redesign (`docs/studio-vision/studio-synthesis-system.md`; project-state doc `docs/studio-vision/00-PROJECT-STATE-AND-RESUME.md`). It is a **standalone full-screen document window that sits OUTSIDE the Deewan shell** (router.tsx lines 92–104: "no Deewan nav rail," "one document window per project"), running entirely on **mock novel data** (`mock/novel.ts` — "What the Tide Kept," Nadia's novel; `model/types.ts` header: "every TABLEREAD file is synchronous (mock data only)").

**This distinction is the crux of the owner's suspicion.** The project moved from grafting a studio that *preserved* Deewan's fact-grounded corpus (the `/studio` + D-029 plan) to building a *generic* novel/screenplay/short writing app (TABLEREAD) that is not wired to Deewan's data at all and whose entire feature ledger (`studio-synthesis-system.md` §11) traces to three creative-vision documents — not to a single Deewan differentiator.

---

## 1. What is Deewan, really?

**In plain terms:** Deewan is a **writing-room + show-intelligence operating system for one specific Sudanese-Arabic YouTube show, "Alsan wal Kon"** (Mustafa presenting; research-driven satire/explainer). It produces **episodes**, not manuscripts: briefs, scripts, gate-checked drafts, production packs, reels, titles/thumbnails, transcripts, and post-publish audience analysis — and it turns each finished episode into memory that improves the next one.

**Product thesis, verbatim** (`spec/01-product-thesis-and-corrected-direction.md` §1):

> "Deewan is the writing-room and show-intelligence operating system for **Alsan wal Kon**, a Sudanese-Arabic research-driven satire/explainer show… It turns the show's history — source packets, final scripts, transcripts, YouTube metadata, comments — into a living corpus with receipts, and runs a weekly production line over it… **Every factual claim traces to an archived source. Every AI output is checked by gates. Every human decision is captured as data. The corpus is the product; every episode makes the next one better.**"

The corrected (web-era) thesis (§3):

> "**Deewan is a glass workshop.** Everything the system knows is on a shelf you can walk to; everything the system does happens where you can watch it; everything it wants from you waits in one queue; and nothing it believes is more than two clicks from the evidence for believing it."

**For whom:** two named users — Monzir (operator) and Mustafa (presenter) — for one show, with room for a third collaborator later.

**The ONE unique differentiator vs. generic tools** — stated by Deewan itself (`spec/01` §5, approved landing copy; echoed in `/library/about`):

> "A chat with your files is a very good *reader*. Deewan is an *institution*… **ChatGPT reads your files and forgets; Deewan keeps the receipts, remembers the decisions, and gets more like your show every week.**"

Distilled: **grounded, receipted, entity-canonical, audience-aware institutional memory for a research show** — a claim you can click from a script line down to the archived snapshot of its source; a joke you can't accidentally repeat because the registry knows its cooldown; a corpus that answers "have we said this before?" in Arabic. That traceability + compounding memory is the differentiator. Not the act of writing prose.

---

## 2. Deewan's distinctive assets (candidate differentiators)

Enumerated, with the important caveat (developed in §3) that Deewan's **designed** machinery and its **built-and-live** machinery diverge sharply.

| Asset | What makes it unusual | Built/live status (per `deewan-feature-inventory.md`, cull sheet, DEVIATIONS) |
|---|---|---|
| **Claims ledger + provenance** (`/library/claims`, `spec/09`) | Every factual statement is a *record* carrying `ep`/`doc_id`/`doc_role`, filled by deterministic date/statistic regex passes (NLP-05/06). | **LIVE** — 177 real claims. All `unverified` by design. |
| **The receipt chain** (`spec/09` §3): Line → Claim → Source segment → Snapshot | "three interactions from any line to the archived receipt" — a script line traces to the archived capture of its source. | Provenance half **partly live** (claim→doc); snapshot/verification layer designed but **not written** (empty `snapshots`). |
| **The Why panel** (universal provenance drawer, `spec/09` §4) | Every computed value shows producer/inputs/evidence/history. | Real component; mandate "moot" now that scores were cut (cull sheet: REWORK → "provenance only"). |
| **The Gate Board** (12 stations FACT/SRC/HALL/NEUT/VOX/SENS/REP…, `spec/09` §5) | Editorial gates that *consume findings and render verdicts, never rewrite*; overrides named + logged. | **RULED DEAD / CUT** — "a fully-built cathedral with no congregation" (no pass writes findings). |
| **Entity Canon + dossier** (`spec/11` §1, RES-10) | Per-entity "what the show has said," with a **contradiction strip** ("Ep 12 called it a success; current draft calls it a failure"). | **Empty-shell** (real UI, no extraction writer) — but **RESERVED as a named high-value build** (D-029 #6, D-030). |
| **Timeline explorer** (`spec/11` §2) | All dated events across the whole show merged into one chronology, entity-linked; anachronism hook into the fact gate. | Empty-shell — **RESERVED** (D-029 #7). |
| **Jokes & Motifs Registry** (`spec/11` §3) | State machine (fresh/active/resting/retired/protected) + cooldown rules + **audience-signal sparkline** (quoted-back counts). | Superseded by the simpler live `/library/bits` (`library_items`, 6 kinds); registry page CUT. |
| **Arabic-normalized concordance** ("said-before") | Spelling-tolerant full-text search across every document — non-trivial for Arabic. | **LIVE**, load-bearing. |
| **Audience / YouTube feedback loop** | 375 real comments across 5 videos; velocity tracking; 5 comment-driven AI passes (themes/mailbag/debate-map/misunderstanding/audience-corner); peer radar with approve-before-harvest. | **LIVE**, genuinely Deewan-specific. |
| **Versioned document model** (`artifacts`, one row/version; D-025 no-autosave) | Any past version openable by number (`?v=`), a shareable link, diffable — "complete history, not a diff log." | **LIVE**, and per the cull sheet *ahead of* the prototype's restore. |
| **The 25-pass Arabic-craft AI framework** (`WB_PASSES`) | register-shift (fusha↔Sudanese), voice-consistency, cold-read, sensitivity-read — one enforcement point, two rigor rules (labeled+editable+dismissable; no-resurrect), spend-capped, never fabricates. | **LIVE**, tested end-to-end (~$0.72 lifetime spend). |
| **The compounding "institution" spine** | Append-only journal (231+ events), decision records, the whole "keeps the receipts, remembers the decisions" story. | **LIVE** at `/ops/journal`, `/activity`. |

**Honest read of the pattern:** Deewan's *most distinctive* designed assets (the full trust machinery: verification epistemology, gates, entity dossier, timeline, registry) were largely **ruled dead or left as empty shells** during the July "workbench-era" pivot — *before* any studio work. What is genuinely **built and unique today** is narrower: provenance-tagged claims, Arabic concordance/said-before, the audience loop, the versioned corpus, and the 25 Arabic-craft passes. The entity-canon/timeline machinery is explicitly **reserved** (not retired) as the next high-value build.

---

## 3. What TABLEREAD keeps vs. discards — and the D-029 question

### 3a. The mapping

TABLEREAD's own scope (`studio-synthesis-system.md`) is **novel / screenplay / short** (§2), with objects **Spark, Scene, Block, Take, Cut, Promise, Entity, Note, Annotation, Version, Thread** (`model/types.ts`). Mapped against Deewan's distinctive assets:

| Deewan distinctive asset | TABLEREAD's treatment | Verdict |
|---|---|---|
| Claims ledger + provenance | **Absent.** No claim object, no `doc_role`, no source segment. | **DISCARDED** |
| Receipt chain (Line→Claim→Source→Snapshot) | **Absent.** | **DISCARDED** |
| Why panel / computed-value provenance | **Absent** (deliberately — "nothing scores quality," Law 1). | **DISCARDED** |
| Gate Board / editorial gates | Replaced by on-demand **Passes** (filler/echoes/clichés/leak-check/continuity) — craft sweeps, not fact/source/sensitivity gates. | **DISCARDED / substituted** |
| Entity Canon + dossier + contradiction strip | Replaced by a fiction **Story Bible**: character/place/thing with canonical *fields (eye colour, spelling, layout)* + an auto mention index; a **Continuity** pass flags "entity mentions that contradict canon fields." | **PALE SHADOW** (see 3c) |
| Timeline explorer (dated corpus events) | Replaced by the **Timeline shelf** — a *manuscript playback ruler* (scenes/threads/promises/curves), not dated real-world events. | **DISCARDED / renamed** |
| Jokes & Motifs Registry (+ audience signal) | **Absent.** | **DISCARDED** |
| Arabic-normalized concordance / said-before | **Absent** — no corpus, mock data only. | **DISCARDED** |
| Audience / YouTube feedback loop | **Absent.** No comments, stats, mailbag, peer radar. | **DISCARDED** |
| Versioned document model | **Kept in spirit** — Versions graph, Lock Draft, branch, onion-skin. (But on mock data; not wired to `POST /api/artifacts`.) | **KEPT (generic form)** |
| 25 Arabic-craft passes (register-shift etc.) | **Absent.** Passes are English-lexicon craft sweeps (Brysbaert concreteness norms, cliché corpus). | **DISCARDED** |
| Append-only journal / decision records | Reconceived as an op-log **chassis** for undo/versions; no decision-audit surface. | **DISCARDED (as product surface)** |

**What TABLEREAD *keeps* from Deewan:** the versioning discipline (no-autosave, immutable milestones), the "AI never moves first / labeled / dismissable" doctrine (Law 3 ≈ the two rigor rules), the no-trash/Cut-Floor idea, and the general Mac-desktop restraint. These are **method and philosophy**, not Deewan's *differentiating machinery*.

**What TABLEREAD *adds*:** a playable manuscript (runtime/Play mode), the Promise primitive (setup/payoff/reveal/withhold with leak detection), Rhythm strip, Intent-vs-proxy curves, Skim lens. All are **generic long-form craft** tools — valuable, but domain-agnostic; none is specific to a grounded research show.

### 3b. The D-029 question — and a material discrepancy you should know about

The task framing (and the working rule in `CLAUDE.md`) states:

> "Studio scope **excludes** claims / fact-checking / verification / contradiction-detection (D-029)."

**As an impartial investigator I must flag: the actual D-029 text does not say that — and on contradiction-detection it says the opposite.** The real entry (`docs/DEVIATIONS.md`) is titled **"D-029 · Studio merge — the 10 owner-call decisions (2026-08-10)"** and its item 6, verbatim:

> "**Entity Canon: RESERVED as a named high-value build, not retired** (overrides §7.6's quieter 'park'). Pursue the already-designed but writerless RES-10 subsystem — `entity_dossier` (per-episode memory + contradiction strip via `contradicts_ep`)… Purpose: on new research, surface what the show already said about an entity, fill gaps, **catch contradictions**."

So D-029 **reserves** the entity-canon *and its contradiction-detection* as high-value; it does not exclude them. The genuine removal of fact-checking is a **separate, earlier** decision, and it should be quoted as what it is (cull sheet §C, `deewan-cull-decision-sheet.md`):

> "Verification-state epistemology (truth taxonomy, correction propagation, evidence ledger) | abandoned — schema columns permanently unrendered | **CUT** | Explicitly ruled dead; all claims are `unverified` by design."

That verification layer was ruled dead in the **workbench era (2026-07-30, `HANDOFF-NEXT §2`)** — *before* the studio existed. So "the studio removed Deewan's fact-checking" is not quite accurate: **the show's owner had already retired the fact-*verification* machinery** (keeping claims as provenance-tagged but `unverified` records). Deewan today is *provenance-first, not verification-first.*

### 3c. Does TABLEREAD throw away the core differentiator? Does its Story Bible preserve entity-canon value?

**On fact-grounding:** TABLEREAD carries **no claims, no provenance, no source snapshots, no corpus** at all. Whether or not one calls that "throwing away fact-checking," it unambiguously **discards Deewan's provenance/receipt spine** — the thing the product's own landing copy names as the difference between Deewan and ChatGPT. On mock novel data there is nothing to ground.

**On the entity canon — is the Story Bible a pale shadow?** Yes, decisively, and the gap is precise:

- **Deewan's Entity Canon** (spec 11 / D-029 #6) answers: *"On new research, what has the show already said about this real entity across the back catalogue, with per-episode line refs, and does the current draft contradict a prior on-air statement?"* It is corpus-wide, source-linked, machine-proposed/human-confirmed, and reserved as a **named high-value build**.
- **TABLEREAD's Story Bible** (`studio-synthesis-system.md` §5; `model/types.ts` `Entity`) answers: *"Did I spell this character's name / eye colour / room layout consistently within this one manuscript?"* It is name-matching + an FTS mention index over fictional canonical *fields*, with a Continuity sweep that flags field contradictions as a review list.

These are different instruments. The Story Bible is a **fiction-continuity checker**; the Entity Canon is a **grounded historical-memory dossier**. TABLEREAD preserves the *word* "canon/continuity" and the *mechanic* of mention-indexing, but **none** of the reserved value: no back-catalogue memory, no source refs, no cross-episode contradiction against real prior statements. It is a pale shadow — and notably, it does not implement the RES-10 subsystem D-029 explicitly told the team to pursue.

---

## 4. The relationship question: replacing all of Deewan, only its writing screen, or standalone-orthogonal?

**The evidence points to (b) in intent but (c) in current execution.**

- **Intent = (b), replace only the writing screen.** The whole cull sheet, the feature inventory §8 (the Episode Workspace precedent — "delete the old page, keep the record page separate"), and the project-state doc all frame this as replacing *the writing screen* while the rest of Deewan (Library/Claims/Audience/Ops/Episodes record pages) stays. `CLAUDE.md`: "replacing Deewan's writing screen." Deewan's differentiator surfaces are all **still routed and live** (`router.tsx`) — nothing was deleted.

- **Execution = (c), a standalone general writing app orthogonal to Deewan.** As actually built, TABLEREAD:
  - sits **outside the Deewan shell** with **no nav connecting it to episodes/claims/audience** (`router.tsx` lines 92–104);
  - operates on **novel/screenplay/short projects**, not **episodes** (`model/types.ts` `ProjectTemplate = 'novel' | 'screenplay' | 'short'`);
  - runs on **mock data with zero backend wiring** (`mock/novel.ts`; provider is synchronous mock);
  - shares **no object** with Deewan's corpus (its Entity/Version/Cut/Promise are its own types, not Deewan's claims/artifacts/floor_items).

  The *earlier* `/studio` graft (D-029) was the (b) done faithfully — it read real research, concordance, claims, and floor_items. **TABLEREAD replaced that faithful graft with a generic app that reads none of them.**

**The implication, stated plainly:** if TABLEREAD ships as-is and becomes "the writing screen," a writer sitting in it is in a **generic desktop writing studio** — Scrivener-with-a-play-button — that cannot see the show's research, cannot trace a line to a source, cannot check "have we said this before," cannot see what the audience misunderstood, and cannot surface what the show already said about an entity. **The unique value left inside the writing surface is: none of Deewan's differentiators — only generic craft.** Those differentiators would remain reachable *elsewhere* in Deewan (Library, Audience), but the D-029 plan's whole point was to bring them *to the writer's hands* (Reference mode, Context Basket, audience passes behind Finish). TABLEREAD, as built, does not.

---

## 5. The blunt question (JUDGMENT — clearly marked)

> **The following is my honest assessment, not a sourced fact.**

**Building TABLEREAD *as currently scoped and built* drifts away from Deewan's original mission rather than strengthening it.** The evidence for the drift is strong and specific:

1. **The feature ledger tells the story.** Every item in `studio-synthesis-system.md` §11 traces to LONGPLAY/LATENT/THE KILN (creative-writing visions). **Not one row** traces to Deewan's claims ledger, concordance, audience loop, or reserved entity canon. A redesign that inventoried Deewan's differentiators would show them being *carried*; this one shows them being *absent*.

2. **§13 "what the studio refuses" names generic craft as the differentiator.** Verbatim: *"the three things only a writing studio can have: a manuscript you can **play**, a ledger of **promises** to the reader, and a version history that remembers **everything**."* Those are excellent long-form-fiction features — and they are **exactly Scrivener/Ulysses/Final-Draft turf plus one clever play button**. None is "grounded, receipted, entity-canonical writing." Deewan's actual moat is nowhere in that sentence.

3. **It regressed from a faithful graft.** The `/studio` + D-029 work had *already solved* "keep the differentiators, move the clutter out of the canvas" (Reference mode on real research + concordance; audience passes behind Finish; Entity Canon reserved as a named build; Cut Floor on `floor_items`). TABLEREAD threw that binding away and started over on mock novel data. The owner's instinct that it "became a replacement for everything" and "adds nothing" is, on this evidence, **well-founded** — with the precise correction that it adds a *lot* of generic craft, but subtracts the domain-specific machinery that made Deewan not-a-generic-tool.

**The steelman (for fairness).** TABLEREAD is explicitly **Tier-1 front-end-first on mock data** by owner direction; nothing is deleted; the mission-critical surfaces still live at their routes; and its *doctrine* (versioning, no-autosave, pull-only labeled AI, no-trash) is genuinely Deewan-compatible. A charitable reading is that TABLEREAD is being built as a clean *writing shell* that will *later* be wired to Deewan's corpus (Reference mode over real research, Story Bible fed by the reserved Entity Canon, Passes joined by the 25 Arabic-craft passes). If that wiring happens, the drift reverses and TABLEREAD becomes the good writing-surface Deewan lacked. **The risk the owner is sensing is that the wiring is not in the design** — TABLEREAD's spec has no seam for claims/provenance/audience/entity-canon, its objects don't include them, and its "differentiator" section commits to generic craft. A shell with no socket for the corpus tends to stay a generic app.

**Bottom line:** TABLEREAD is a strong *generic* long-form writing studio and a weak *Deewan*. It keeps Deewan's **method** (versioning + AI restraint) and discards Deewan's **matter** (grounded claims, receipts, said-before, audience memory, entity canon). To strengthen the original mission rather than compete with Scrivener on its own turf, TABLEREAD needs, at minimum, a Reference surface that reads the real research + concordance + claims, a Story Bible fed by the reserved Entity Canon (RES-10) instead of eye-colour fields, and the Arabic-craft passes alongside the generic ones. Absent those, the one thing Deewan uniquely had — *grounded, receipted, entity-canonical writing* — is not in the room where the writing happens.

---

## Appendix — key sources

- `spec/01-product-thesis-and-corrected-direction.md` (thesis, "glass workshop," ChatGPT comparison)
- `architecture/deewan-system-description-2026-07-19.md` (the compounding-memory / traceability doctrine)
- `docs/DEVIATIONS.md` — D-025 (no-autosave), D-028 (English-first), **D-029** (10 owner calls; #6 reserves Entity Canon), D-030 (anchor model)
- `docs/studio-vision/deewan-cull-decision-sheet.md` (146-row keep/cut; verification epistemology CUT; §7 owner calls)
- `docs/studio-vision/deewan-feature-inventory.md` (what is actually built vs. empty-shell; overlap map §9)
- `docs/studio-vision/studio-synthesis-system.md` (TABLEREAD; §5 objects, §11 ledger, §13 refusals)
- `docs/studio-vision/00-PROJECT-STATE-AND-RESUME.md` (TABLEREAD approved; front-end-first, mock data, next step)
- `app/src/routes/router.tsx` (two studios: `/studio` in-shell vs `/tableread` outside-shell)
- `app/src/features/tableread/{TableReadApp.tsx, model/types.ts, mock/novel.ts}` (novel/screenplay/short; mock-only; fiction Story Bible)
- `app/src/features/studio/` (the earlier backend-wired graft: Reference/Context Basket/Cut Floor)
