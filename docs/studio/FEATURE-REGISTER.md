# Feature register — recovered capability continuity

**Authority:** This is the canonical identity and disposition ledger for capabilities recovered by the 2026-08-12 [281-row reconciliation](reference/feature-reconciliation-2026-08-12.md). It is not a second roadmap: `roadmap.md` owns build sequence, `NOW.md` owns active work and stop conditions, and ADRs own decisions. The reconciliation and [archived union](../_archive/2026-08-12/studio-vision/feature-audit/union.json) are provenance. Each `FR-U###` maps directly to the source union's `U###` row.

Every recovered capability below keeps its `FR-U###` identity permanently. A row is never deleted when shipped, deferred, or cut: update its disposition and evidence instead. `next` and `sequenced` must name a sequence; `shipped` must name acceptance evidence; `cut/out-of-scope` needs an ADR. Allowed dispositions: `shipped`, `next`, `sequenced`, `candidate`, `owner-decision`, `cut/out-of-scope`.

## Recovered priority, kept distinct

The original reconciliation's top-five rank was: `FR-U128` bounded import, `FR-U177` two-version comparison, `FR-U170` Arabic-correct matching, `FR-U184`/`FR-U185` names-and-terms, then `FR-U039` comments. That rank remains recorded; it is not silently replaced.

The later owner-accepted sequence is different and is the build sequence: the integrity gate, thin format Timeline, `FR-U170`, `FR-U128`/`FR-U261`, `FR-U177`, `FR-U039`, exact Material-passage linking, and the recipient-neutral Production Packet foundation are complete. Next: prove one deterministic Production Packet for one real recipient and one Format; then `FR-U184`/`FR-U185` only if capacity remains. This does not authorize a new craft-instrument expansion.

**Recorded 2026-08-16 (ADR 0023, the project environment).** That phase changed no recovered capability's disposition, so no `FR-U###` row moved — it is new work from the build-plan ledger, not a recovery. Two rows are nonetheless touched by it and are named here so the connection is not lost:

- **`FR-U011` Quick Capture into a Project inbox** — explicitly deferred by ADR 0023 (logged, not built). Still `candidate`; the project tree gives it an obvious future home under the project root, which is why it is worth keeping named.
- **`FR-U216` Bilingual chrome i18n seam** — still `owner-decision`, and deliberately not invented. The project tree, project bar and promise strip are LTR-English chrome built on logical properties with bidi-isolated content, so mirroring stays free if that decision is ever taken.

**Recorded 2026-08-16 (ADR 0024, Packaging).** Packaging is new work from the build-plan ledger, not a recovery, so no row moved *into* `shipped`. One row is decided by it, and one is named so the connection is not lost:

- **`FR-U142` Title-promise versus script-delivery check** — still `candidate`, and deliberately so. The phase that owns the title has now shipped and refuses to build it: Packaging states counts, the destination's own published limits, and clearly-labelled estimates, and it never claims a title does or does not "match" the script (ADR 0024, "Not included"; ADR 0004 forbids the fake measure such a check would need). Its disposition is left alone rather than moved to `cut/out-of-scope`, because a cut is an OWNER decision and moving it would also mean loosening this register's mechanical guard — neither belongs in a build phase. It is named here so the refusal is on the record and the row cannot drift into being built by assumption.
- **`FR-U059` Export preflight report** — untouched, still `sequenced`. Packaging's chapter findings are factual statements about a derived list against YouTube's published rules; they are not the Production Packet preflight and do not stand in for it.

**Recorded 2026-08-16 (ADR 0025, Deliverables).** Phase 3 is new work from the build-plan ledger, not a recovery, so **no row moved into `shipped`**. Four rows sit close enough to what was built that they are named here, so none of them can drift into being assumed done:

- **`FR-U184` names-and-terms index / `FR-U185` entity curation** — both still `sequenced`, and deliberately untouched. The new Pronunciation node is a plain writer-authored list of `{term, respelling, optional IPA}`. It has **no mention index, no canonical-spelling reconciliation, and no merge/split/redirect** — which is the whole substance of those two rows. A list of how to *say* a name is not an index of *where it appears* or a ruling on *which spelling wins*.
- **`FR-U246` deterministic spoken-form checks** — still `candidate`. Pronunciation records what the writer decided; it checks nothing, flags nothing, and never derives a pronunciation from spelling.
- **`FR-U166` retained copy of what a source said / `FR-U251` source rights and cautions travel with a quote** — both still `candidate`. A quote card carries the exact quote **from the script** plus the source the script already records (ADR 0020), and that is attribution only. It does **not** retain what the source said, and rights and cautions do **not** travel with it. The card's own text says as much, so the gap is visible rather than implied.
- **`FR-U059` export preflight report** — untouched, still `sequenced`. The deliverable exports are direct serializers; they are not the Production Packet and run none of its preflight.

**Recorded 2026-08-16 (ADR 0026, Phase 4 — Brief · targets · outline · sponsor · Materials).** Unlike the three phases before it, this one DOES move recovered rows: five of the capabilities it builds are recovered ones, in their own words. Five rows move to `shipped` — `FR-U015` (a document runtime goal and its word budget; session/project scope is not included), `FR-U143` and `FR-U179` (used-versus-unused research, as presence), `FR-U166` (a source's retained direct quotation) and `FR-U250` (a source's rights). Each row's evidence states its bound, so "shipped" can never be read wider than what was built. Four more rows are named here so none of them can drift into being assumed done:

- **`FR-U233` Section purpose and question answered** — still `candidate`, and its row now says why: a section's ROLE is settable and the outline shows it, which is the purpose half; the question a section answers is not a field and was not built.
- **`FR-U251` Source rights and cautions travel with a quote** — still `candidate`. A Material now records its rights, and that is where they stay: they do not travel onto a quote card, an on-screen note or an export. The gap is the whole substance of that row.
- **`FR-U011` Quick Capture into a Project inbox** — still `candidate` and still explicitly DEFERRED, as ADR 0023 deferred it. The Brief is a card of four fields, not an inbox; nothing here captures a stray idea.
- **`FR-U142` Title-promise versus script-delivery check** — still `candidate` and still refused, for the reason ADR 0024 gave. The Brief now holds the one idea the video promises, and nothing anywhere reads it back against the script to say whether the script keeps it.

**Recorded 2026-08-16 (ADR 0027, Phase 5 — File ▸ Hand off, the ledger's "Publish").** It is new work from the build-plan ledger, not a recovery, so **no row moved into `shipped`**. One row is decided by it and is named here so it cannot drift into being assumed done:

- **`FR-U059` Export preflight report** — still `sequenced`, and its phase note now changes meaning. ADR 0021's own sequence said "prove one real recipient / one Format" — that proof has now arrived: File ▸ Hand off is the first real recipient, the Video script Format declares the first real Deliverable Set, and the packs' set registry holds exactly one entry, derived from the publish recipe. What did **not** arrive is the row itself. `FR-U059` is a REPORT the writer reads *before* exporting — a list of what would go wrong, so they can fix it first. What shipped is the engine's **refusal**: when a packet cannot be assembled, Hand off writes nothing and states the reason. A refusal after the fact is not a report before it, and Hand off deliberately does not grow one. The row therefore stays `sequenced`, with its evidence updated to say the recipient exists and the report still does not.

**Recorded 2026-08-17 (adoption of the N1–N8 next build sequence).** The owner adopted a next build sequence into [`roadmap.md`](roadmap.md), and the stop boundary in [`NOW.md`](NOW.md) now names **N1 — A smooth page** as the next authorized item. **No `FR-U###` row moves at adoption. A row moves when its phase ships**, with acceptance evidence, in the same commit as its roadmap/NOW/ADR counterpart — adopting a sequence is not building a capability, and this register records what is built, not what is planned. The rows each phase will eventually touch are named here so the connection cannot be lost, and so none of them can drift into being assumed done or assumed unscheduled:

- **`FR-U008` Split editor / side-by-side view** — still `candidate`. N4 plans it, scoped narrowly: a second READ-ONLY pane beside the manuscript, which stays the only editable canvas. It moves only when N4 ships, and only to the width actually built.
- **`FR-U166` Retained copy of what a source said** — already `shipped` at the Material level (ADR 0026) and it stays exactly that. N4's D6 wires that recorded Direct quotation to a quote card's displayed text; the row's bound does not widen until it does.
- **`FR-U251` Source rights and cautions travel with a quote** — still `candidate`, and D6 deliberately keeps it out. Approving the quote card's TEXT is not approving travelling rights; the gap stays the substance of the row.
- **`FR-U066` Settings for reading tempo, appearance, shortcuts, and backups / `FR-U229` In-product help** — both now **`shipped`**, moved by N6 (ADR 0034) in the same commit as this file's roadmap and NOW counterparts. Each row's evidence carries its own bound, so neither can be read wider than what was built: Shortcuts SHOWS keys and does not rebind them, Backups states facts and offers no control, and Help documents only shipped behaviour.
- **`FR-U264` Delivery marks kept separate from prose / `FR-U267` As-recorded text object** — both still `candidate`. N7 plans both.

**Recorded 2026-08-17 (ADR 0034, N6 — Help and Preferences).** This phase DOES move rows: two, and they are the two the phase exists for. **`FR-U066` and `FR-U229` move to `shipped`**, each bounded by its evidence above. Four more rows are named here so none of them can drift into being assumed done:

- **`FR-U011` Quick Capture into a Project inbox** — still `candidate`, still deferred. The tutorial project seeds real content into a real project; it is not an inbox and captures nothing.
- **`FR-U216` Bilingual chrome i18n seam** — still `owner-decision`, and deliberately not taken. Both new windows are LTR-English chrome built on logical properties, with the writer's own words bidi-isolated wherever they appear and Help's search running through the studio's Arabic-correct matcher — so mirroring stays as free as it was.
- **`FR-U059` Export preflight report** — untouched, still `sequenced`, still N7's. Preferences ▸ Backups states what protects the work; it is not a report read before an export and does not stand in for one.
- **`FR-U272` Invisible-character inspector** — untouched, still in the later bucket. Preferences gained no character-normalising anything, and the deferred no-break-space finding is unchanged.
- **`FR-U059` Export preflight report** — untouched, still `sequenced`, with its ADR 0027 note unchanged: the recipient exists and the report does not. N7 is where the report itself is due.
- **`FR-U011` Quick Capture into a Project inbox / `FR-U184` names and terms / `FR-U185` entity curation / `FR-U272` invisible-character inspector / `FR-U192` dialect lexicon / `FR-U248` tashkeel overlay / `FR-U271` digit profiles** — dispositions unchanged. They sit in the roadmap's named-but-not-sequenced later bucket; being named there schedules nothing and moves nothing.
- **`FR-U142` Title-promise versus script-delivery check** — still `candidate` and still refused, for the reason ADR 0024 gave. Nothing in N1–N8 reads a title, a brief or an outline back against the script to say whether it keeps its promise.
- **`FR-U023` Block kinds, statistics, and highlights** — bucket D, still `owner-decision`, and it stays there. D3 approved the five formatting marks for N7 under their own ADR; that ADR decides the storage model for marks, and it does not silently answer this row's wider format-semantics question.

**Recorded 2026-08-18 (N7 — The read and the record; ADR 0035 and ADR 0036).** This phase moves **three** rows — `FR-U059`, `FR-U264` and `FR-U267` — each bounded by its evidence above, in the same commit as its roadmap, NOW and ADR counterparts. Six more rows are named here so none of them can drift into being assumed done or assumed unscheduled:

- **`FR-U023` Block kinds, statistics, and highlights** — bucket D, still `owner-decision`, and it stays there. ADR 0035 decides the storage model for five INLINE marks over a plain string and nothing else; a block-level format is this row's wider question about format semantics, and it is not silently answered by a phase that shipped bold.
- **`FR-U272` Invisible-character inspector** — untouched, still in the later bucket, and this phase is where it would have been tempting. `⇧⏎` writes one `\n` and nothing normalises it; the 2026-08-16 no-break-space finding is unchanged and pasted characters are still not tidied.
- **`FR-U010` Rough-draft stamp and export warning** — still `candidate`, and the preflight report does NOT stand in for it. `FR-U059` reports what would stop a folder being written; this row is a stamp ON the writing saying it is a draft, which nothing here produces.
- **`FR-U125` Punch-in paragraph re-recording** and **`FR-U246` Deterministic spoken-form checks** — both still `candidate`. The teleprompter lens READS; it records nothing, hears nothing, and checks no pronunciation.
- **`FR-U142` Title-promise versus script-delivery check** — still `candidate` and still refused, for the reason ADR 0024 gave. Nothing in N7 reads one text back against another to say whether it keeps its promise; the two transcripts are explicitly never compared with the script.
- **`FR-U216` Bilingual chrome i18n seam** — still `owner-decision`. The prompter, the transcripts view and the Delivery column are LTR-English chrome built on logical properties with the writer's own words bidi-isolated, so mirroring stays as free as it was.

**Recorded 2026-08-17 (N4 — The research dock; ADR 0031 and ADR 0032).** This phase moves **one** row, and names four more so none of them can drift into being assumed done or assumed unscheduled.

- **`FR-U008` Split editor / side-by-side view → `shipped`, BOUNDED.** What exists is exactly one read-only companion pane in the Centre holding one Material beside the manuscript, opened by an explicit command from three visible routes, session-scoped and closing with the document — plus that Material's own full reading surface, sized for a 10,000-word pasted document. The manuscript remains the only editable canvas. **NOT shipped, and the row's evidence says so:** a general split editor, two documents side by side, synchronous scrolling, a second caret, or more than one companion pane. ADR 0031 extends ADR 0013 §2's Centre definition deliberately to make room for exactly this and no more.
- **`FR-U166` Retained copy of what a source said — stays `shipped`, and its BOUND WIDENS.** It was shipped at the Material level by ADR 0026 (the Direct quotation field). ADR 0032 (D6) wires that recorded text to a quote card's displayed words, as one of three labelled, always-editable states the writer chooses per card. Nothing matches, compares or checks the two texts. The row's evidence line now states the wider bound, so "shipped" still cannot be read wider than what exists.
- **`FR-U251` Source rights and cautions travel with a quote — still `candidate`, and deliberately kept out.** A Material records its Rights (`FR-U250`) and that is still where they stay: they do not appear on a card, in a frame, in an export or in the Hand off archive, and nothing gates anything on them. Approving the card's TEXT is not approving travelling rights — ADR 0032 says so in its own words. The gap remains the whole substance of the row.
- **`FR-U173` Corpus memory panel beside the draft — still `candidate`, and here is the honest half-answer.** The gap analysis listed it as "item 7, alternate framing", and the PLACE it asked for now exists: a panel beside the draft holding recorded material, reachable while writing. What does not exist is the row itself — a *corpus* memory, meaning something that reaches across the writer's whole body of work rather than the open document's own materials. The pane shows one Material belonging to this document; there is no cross-document or cross-project retrieval anywhere in it. **Served: the beside-the-draft shape. Still open: the corpus.** The row does not move.
- **`FR-U094` Live transcluded snippets — still `candidate`, and still open in full.** It was listed as "item 7, adjacent — pulling a research excerpt inline without leaving the script". N4 deliberately does the opposite: the writer READS BESIDE the script, and nothing is pulled into it. ADR 0031 names live transclusion as not built and gives the reason ADR 0031's own §3c does — reading beside is not pulling in. **Nothing here serves this row**; it is named only so the adjacency cannot be mistaken for delivery.


**Recorded 2026-08-17 (ADR 0030 + ADR 0029, N3 — Shorts speak one language).** **No `FR-U###` row moves, and that is the correct outcome rather than an omission.** The register was checked against every item this phase built, and none of them is a named row: the gap analysis classified the per-short duration (item 12) and the Hand off filenames (item 17) as **unnamed gaps**, the Reel→Short rename (item 13) as a decision already on record and only partly executed, and the one-script question (item 14) as **the open decision itself** — which is now answered by ADR 0029 rather than by a row moving. The per-short title and cover line are new pack/document fields that no row had ever named. Three standing dispositions are restated because this phase sits next to them:

- **`FR-U059` Export preflight report** — untouched, still `sequenced`. N3 changed the NAMES inside the Hand off archive and nothing about what is checked before it is written; the report is still N7's.
- **`FR-U066` Settings for reading tempo, appearance, shortcuts, and backups** — still `candidate`, and N3 deliberately did not begin it. The research named a real gap (a writer's own speaking pace has nowhere to live unless they first set a minutes goal), and N3 read the existing override rather than building a home for it. That home is N6's.
- **`FR-U011` Quick Capture into a Project inbox** — unchanged. ADR 0029 decides that a project is one video's job; it does not build an inbox, and the row stays where it was.

Required bounds for that sequence:

- Comments are open/resolved, durable through lifecycle, current-comment facts live in Inspector, and open comments are reachable from Findings.
- Exact linking has pointer and keyboard paths and records attribution, not fact checking.
- A Production Packet proves one format and one real recipient first, with a small preflight and stale-output warnings.

## Canonical rows

<!-- REGISTER-ROWS-START -->
| ID | Bucket | Capability | Disposition | Phase / sequence | Evidence / decision |
| --- | --- | --- | --- | --- | --- |
| FR-U039 | B | Annotations, flags, margin notes, and global list | shipped | Shipped core; discoverability correction accepted (fresh-browser) | roadmap; NOW; ADR 0019; automated acceptance 2026-08-13; owner-observed discovery failure 2026-08-13; visible selection-driven "Add comment" entry + fresh-browser first-use acceptance (EN+AR) 2026-08-15 |
| FR-U066 | B | Settings for reading tempo, appearance, shortcuts, and backups | shipped | Completed — N6 (Help and Preferences) | roadmap; NOW; ADR 0034; automated acceptance 2026-08-17 + fresh-browser EN+AR ([`reference/help-and-preferences-walkthrough-2026-08-17.md`](reference/help-and-preferences-walkthrough-2026-08-17.md)). BOUNDED: a windowed, categorised Preferences surface holding General (the writer's own reading and speaking pace, absent by default, resolving above the Format's clock and below a document's own target), Editor (the writing width — the same state as View ▸ Editor width — and what right-click does in the writing), Appearance (the paper/ink/system theme the vendored tokens already carried), Shortcuts (a READ-ONLY list of every key, read from the one command registry — rebinding is NOT included) and Backups (the shipped crash-backup facts stated plainly, with NO control — no autosave, no backup folder, no frequency, per ADR 0011) |
| FR-U015 | B | Project/session word and runtime targets | shipped | Completed — Phase 4 (Brief · targets · outline · sponsor · Materials) | roadmap; NOW; ADR 0026; automated acceptance 2026-08-16 + fresh-browser EN+AR. BOUNDED: a DOCUMENT's runtime goal and its derived word budget, counted at the Format's speaking clock or the writer's own pace. Session targets, deadlines, per-day figures and project-scope targets are NOT included |
| FR-U011 | B | Quick Capture into a Project inbox | candidate | Future — unsequenced | reconciliation |
| FR-U008 | B | Split editor / side-by-side view | shipped | Completed — N4 (The research dock) | roadmap; NOW; ADR 0031; automated acceptance 2026-08-17 + fresh-browser EN+AR. BOUNDED: ONE read-only companion pane in the Centre holding ONE Material beside the manuscript (Scrivener split editor / Ulysses Second Editor shape), opened by an explicit command, session-scoped; plus that Material's own full reading surface holding a 10,000-word pasted document. The manuscript stays the only editable canvas. A general split editor, two documents side by side, synchronous scrolling, a second caret and a second pane are NOT included |
| FR-U059 | B | Export preflight report | shipped | Completed — N7 (The read and the record) | roadmap; NOW; ADR 0036 §5; automated acceptance 2026-08-18 + fresh-browser EN+AR ([`reference/read-and-record-walkthrough-2026-08-18.md`](reference/read-and-record-walkthrough-2026-08-18.md)). BOUNDED: a **Before you hand off** report at the head of the Hand off view, run over the current tick choice BEFORE the button, built on the packet engine's OWN preflight (`validateProductionPacketRegistry` + `preflightProductionInputs`) over the same registry the button would build — so the report and the engine's refusal are one verdict, not two opinions. Four kinds of finding, each one plain sentence: what would make the engine refuse (in its own words), that nothing is ticked, that a ticked item is empty so no file will be made for it, and which of the writer's own material is being held back. NO score, percentage, bar, badge or verdict of any kind (ADR 0004), and it NEVER gates the button — the engine's fail-closed refusal is still what actually stops a broken packet. It checks nothing the packet engine does not |
| FR-U010 | B | Rough-draft stamp and export warning | candidate | Future — unsequenced | reconciliation |
| FR-U055 | B | Story Bible entity pages and mention index | candidate | Future — unsequenced | reconciliation |
| FR-U061 | B | Private writing journal | candidate | Future — unsequenced | reconciliation |
| FR-U052 | B | End-of-read report | candidate | Future — unsequenced | reconciliation |
| FR-U050 | B | Playback grease-pencil flags and short voice notes | candidate | Future — unsequenced | reconciliation |
| FR-U018 | B | Chapter-break gap / Breath Marks | candidate | Future — unsequenced | reconciliation |
| FR-U026 | B | Told-versus-shown sweep | candidate | Future — unsequenced | reconciliation |
| FR-U044 | B | Sentence genealogy / mutation trail | candidate | Future — unsequenced | reconciliation |
| FR-U068 | B | Grounded guided AI questions about the text | candidate | Future — unsequenced | reconciliation |
| FR-U070 | B | Semantic echoes / idea-level repetition | candidate | Future — unsequenced | reconciliation |
| FR-U088 | B | Eye/Ear desync reading | candidate | Future — unsequenced | reconciliation |
| FR-U090 | B | Cut-ability marks | candidate | Future — unsequenced | reconciliation |
| FR-U094 | B | Live transcluded snippets | candidate | Future — unsequenced | reconciliation |
| FR-U235 | B | AI-introduced-fact gate | candidate | Future — unsequenced | reconciliation |
| FR-U239 | B | Coach mode with honest AI-contribution count | candidate | Future — unsequenced | reconciliation |
| FR-U241 | B | Derived AI-use disclosure statement | candidate | Future — unsequenced | reconciliation |
| FR-U245 | B | Prompt-injection defense for imported research | candidate | Future — unsequenced | reconciliation |
| FR-U142 | B | Title-promise versus script-delivery check | candidate | Future — unsequenced | reconciliation |
| FR-U143 | B | Research-to-draft gap audit | shipped | Completed — Phase 4 (Brief · targets · outline · sponsor · Materials) | roadmap; NOW; ADR 0026; automated acceptance 2026-08-16 + fresh-browser EN+AR. BOUNDED to the FACT: which sources have and have not reached the writing, derived from the existing links. It states presence and refuses the audit's verdict half — nothing scores a draft against its research (ADR 0004) |
| FR-U179 | B | Unused-research backlog | shipped | Completed — Phase 4 (Brief · targets · outline · sponsor · Materials) | roadmap; NOW; ADR 0026; automated acceptance 2026-08-16 + fresh-browser EN+AR. Final Cut's shape and word: an "Unused" filter, a per-row mark and a count, scoped to the open script. Not a to-do list and not a reminder |
| FR-U192 | B | Dialect lexicon and spelling-consistency ledger | candidate | Future — unsequenced | reconciliation |
| FR-U243 | B | Owner-corpus dialect-fidelity retrieval | candidate | Future — unsequenced | reconciliation |
| FR-U248 | B | Arabic reading-aid overlay (tashkeel without changing stored text) | candidate | Future — unsequenced | reconciliation |
| FR-U271 | B | Digit and date/calendar convention profiles | candidate | Future — unsequenced | reconciliation |
| FR-U272 | B | Invisible-character inspector and join-safe styling | candidate | Future — unsequenced | reconciliation |
| FR-U170 | B | Arabic-normalized concordance and Find | shipped | Completed — archive/revision loop | roadmap; NOW; automated acceptance 2026-08-13 |
| FR-U173 | B | Corpus memory panel beside the draft | candidate | Future — unsequenced | reconciliation |
| FR-U175 | B | Object search and typed omnisearch | candidate | Future — unsequenced | reconciliation |
| FR-U176 | B | Deterministic corpus Q&A with citations | candidate | Future — unsequenced | reconciliation |
| FR-U177 | B | Read-only two-version comparison | shipped | Completed — archive/revision loop | roadmap; NOW; automated acceptance 2026-08-13 |
| FR-U122 | B | Smart Select by description | candidate | Future — unsequenced | reconciliation |
| FR-U160 | B | Argument map for factual pieces | candidate | Future — unsequenced | reconciliation |
| FR-U246 | B | Deterministic spoken-form checks | candidate | Future — unsequenced | reconciliation |
| FR-U275 | B | Assistance-mode ladder | candidate | Future — unsequenced | reconciliation |
| FR-U184 | B | Names and terms index with canonical spelling and mention list | sequenced | Next 3 if capacity — names/terms | reconciliation; accepted sequence |
| FR-U185 | B | Entity curation, merge, split, redirect | sequenced | Next 3 if capacity — names/terms | reconciliation; accepted sequence |
| FR-U186 | B | Timeline explorer for dated events | candidate | Future — unsequenced | reconciliation |
| FR-U128 | B | Bounded back-catalogue import | shipped | Completed — archive/revision loop | roadmap; NOW; automated acceptance 2026-08-13 |
| FR-U229 | B | In-product help | shipped | Completed — N6 (Help and Preferences) | roadmap; NOW; ADR 0034; automated acceptance 2026-08-17 + fresh-browser EN+AR ([`reference/help-and-preferences-walkthrough-2026-08-17.md`](reference/help-and-preferences-walkthrough-2026-08-17.md)). BOUNDED: a reopenable, searchable Help home of 19 in-app pages reached from the Help menu and the palette — the project tree, the pipeline end to end, every deliverable, the craft instruments, saving/history/backups, menus and keys — with seven pages BUILT FROM THE PACKS so they cannot drift, and search running through the studio's own Arabic-correct matcher; plus Scrivener's pattern, an interactive tutorial PROJECT seeded as pack DATA that teaches by being an ordinary project. A first-run tour, coach marks, a checklist, external links, rebindable anything and help content for unbuilt features are NOT included |
| FR-U125 | B | Punch-in paragraph re-recording | candidate | Future — unsequenced | reconciliation |
| FR-U264 | B | Delivery marks kept separate from prose | shipped | Completed — N7 (The read and the record) | roadmap; NOW; ADR 0036 §2; automated acceptance 2026-08-18 + fresh-browser EN+AR ([`reference/read-and-record-walkthrough-2026-08-18.md`](reference/read-and-record-walkthrough-2026-08-18.md)). BOUNDED: ONE per-SECTION delivery mark from a pack-declared vocabulary (`DeliverablesProfile.deliveryMarks`), stored as a field on `ShotRow` — beside the prose, never inside it — and surfacing in exactly the two places R3 names: a `Delivery` column in the shot list and its CSV, and a quiet upright marker in the canvas heading's gutter that presses through to that row. Excluded BY CONSTRUCTION from the word count, both clocks, the captions, `toAutocue()` and the teleprompter read, each asserted by a test. Per-PARAGRAPH marks, a placement vocabulary (pre-roll / mid-roll), an ad-length field, and delivery text inside the prose in any typographic register are NOT included |
| FR-U267 | B | As-recorded text object | shipped | Completed — N7 (The read and the record) | roadmap; NOW; ADR 0036 §3; automated acceptance 2026-08-18 + fresh-browser EN+AR ([`reference/read-and-record-walkthrough-2026-08-18.md`](reference/read-and-record-walkthrough-2026-08-18.md)). BOUNDED: two document-owned plain texts (`StudioDocument.transcripts`) — the as-recorded transcript and a translated one with the writer's own name for its language — pasted BY HAND, in their own tree node and their own view, each clearly not the script. Excluded from the word count, both clocks, the captions, the autocue and the prompter, and exportable as their own `.txt` files and their own `05-transcripts/` folder in Hand off, offered UNTICKED. Transcription, recording, alignment, diffing a transcript against the script, any merge back into it, and any translation the studio itself produces are NOT included — the roadmap's translation lane stays its own later phase |
| FR-U189 | B | Joke-versus-claim marking | candidate | Future — unsequenced | reconciliation |
| FR-U191 | B | Voice fingerprint from owner corpus | candidate | Future — unsequenced | reconciliation |
| FR-U166 | B | Retained copy of what a source said | shipped | Completed — Phase 4 (recording it) + N4 (using it) | roadmap; NOW; ADR 0026 and ADR 0032; automated acceptance 2026-08-16 and 2026-08-17 + fresh-browser EN+AR. A Material's "Direct quotation" (Citavi's own field name): the source's words kept apart from the writer's notes, never tidied, never fact checked — AND, since ADR 0032 (D6), selectable as a quote card's displayed text, one of three labelled always-editable states the writer chooses per card, printed with a plain sentence naming the state and the Material. Nothing matches, compares or checks the two texts; `FR-U251`'s travelling rights stay out |
| FR-U250 | B | Usage rights recorded on a source | shipped | Completed — Phase 4 (Brief · targets · outline · sponsor · Materials) | roadmap; NOW; ADR 0026; automated acceptance 2026-08-16 + fresh-browser EN+AR. A Material's "Rights" free-text field (Zotero / Dublin Core / IPTC-XMP "rights usage terms"). Nothing reads it to permit or refuse anything, and no licence identifier is invented |
| FR-U251 | B | Source rights and cautions travel with a quote | candidate | Future — unsequenced | reconciliation |
| FR-U253 | B | Quiet provenance, contradiction, and source-drift aids | candidate | Future — unsequenced | reconciliation |
| FR-U257 | B | Source-link rot and revision detection | candidate | Future — unsequenced | reconciliation |
| FR-U258 | B | Close-to-source and prior-publication similarity note | candidate | Future — unsequenced | reconciliation |
| FR-U260 | B | Cross-piece source register — which pieces cite this source | candidate | Future — unsequenced | reconciliation |
| FR-U261 | B | Provenance-poor import marking | shipped | Completed — archive/revision loop | roadmap; NOW; automated acceptance 2026-08-13 |
| FR-U262 | B | Deadline mode with recoverable omissions | candidate | Future — unsequenced | reconciliation |
| FR-U233 | B | Section purpose and question answered | candidate | Future — unsequenced | reconciliation; ADR 0026 ships the PURPOSE half only — a section's role is settable and the outline says what each beat IS — while the question a section answers is not a field and is not built |
| FR-U020 | D | Scene split/merge at cursor | owner-decision | Decision gate — restructuring | reconciliation; ADR 0018 |
| FR-U023 | D | Block kinds, statistics, and highlights | owner-decision | Decision gate — format semantics | reconciliation |
| FR-U032 | D | Continuity sweep against entity canon | owner-decision | Decision gate — scope conflict | reconciliation |
| FR-U033 | D | Screenplay unfilmable and playable-verb sweeps | owner-decision | Decision gate — format support | reconciliation |
| FR-U034 | D | User-editable question passes | owner-decision | Decision gate — craft scope | reconciliation |
| FR-U035 | D | Texture statistics | owner-decision | Decision gate — honest-measure rule | reconciliation; ADR 0004 |
| FR-U060 | D | Partial/stems export | owner-decision | Decision gate — export demand | reconciliation |
| FR-U073 | D | Divergent-reader ambiguity map | owner-decision | Decision gate — reader-simulator boundary | reconciliation |
| FR-U077 | D | Subtext / playable-objective tool | owner-decision | Decision gate — score boundary | reconciliation; ADR 0004 |
| FR-U078 | D | Recast test with vocal archetypes | owner-decision | Decision gate — format support | reconciliation |
| FR-U079 | D | Token surprisal reading proxy | owner-decision | Decision gate — proxy validity | reconciliation; ADR 0015 |
| FR-U082 | D | Full character and audience knowledge matrix | owner-decision | Decision gate — fiction depth | reconciliation |
| FR-U086 | D | Effect-to-prose Blueprint Mirror | owner-decision | Decision gate — AI dependence | reconciliation |
| FR-U089 | D | Authored foreground/background/edge | owner-decision | Decision gate — craft scope | reconciliation |
| FR-U092 | D | Multi-viewpoint Angles | owner-decision | Decision gate — overlap | reconciliation |
| FR-U095 | D | Darkroom draft layers | owner-decision | Decision gate — overlap | reconciliation |
| FR-U097 | D | Prism/Rack of Forms | owner-decision | Decision gate — repurposing overlap | reconciliation |
| FR-U098 | D | Structure-matched analogies | owner-decision | Decision gate — craft scope | reconciliation |
| FR-U100 | D | Comedy structure as music | owner-decision | Decision gate — overlap | reconciliation |
| FR-U102 | D | Attention/deletion/flinch maps | owner-decision | Decision gate — metric boundary | reconciliation |
| FR-U138 | D | Owner-editable AI prompt registry | owner-decision | Decision gate — product split | reconciliation |
| FR-U236 | D | AI tracked-change diffs | owner-decision | Decision gate — AI review mechanism | reconciliation |
| FR-U244 | D | Local/offline open-weight model path | owner-decision | Decision gate — deployment | reconciliation |
| FR-U134 | D | Structural treatments | owner-decision | Decision gate — generation boundary | reconciliation |
| FR-U156 | D | Full pass catalogue | owner-decision | Decision gate — inventory scope | reconciliation |
| FR-U216 | D | Bilingual chrome i18n seam | owner-decision | Decision gate — product language | reconciliation |
| FR-U158 | D | Compare two whole pieces with separate real measures | owner-decision | Decision gate — composite-score boundary | reconciliation; ADR 0004 |
| FR-U174 | D | Find a passage with completely different words | owner-decision | Decision gate — AI dependency | reconciliation |
| FR-U180 | D | Saved library searches and recent documents | owner-decision | Decision gate — library scope | reconciliation |
| FR-U120 | D | Clause repair in surrounding voice | owner-decision | Decision gate — AI writing scope | reconciliation |
| FR-U121 | D | Deliberate echo / cadence stamping | owner-decision | Decision gate — motif overlap | reconciliation |
| FR-U273 | D | Craft advice with a source citation | owner-decision | Decision gate — research scope | reconciliation |
| FR-U181 | D | Cross-piece continuity guard | owner-decision | Decision gate — Charter/salvage conflict | reconciliation |
| FR-U205 | D | User-visible activity feed | owner-decision | Decision gate — signal/noise | reconciliation |
| FR-U226 | D | External corpus-query interface | owner-decision | Decision gate — external interface | reconciliation |
| FR-U228 | D | Desktop responsiveness and data-location program | owner-decision | Decision gate — NFR ownership | reconciliation |
| FR-U161 | D | Deterministic extraction of dates, numbers, and quotes in a draft | owner-decision | Decision gate — product split | reconciliation |
| FR-U234 | D | Unranked candidate-angle review | owner-decision | Decision gate — wizard boundary | reconciliation |
| FR-U252 | D | Interview/recording/embargo source shapes | owner-decision | Decision gate — source-schema timing | reconciliation |
| FR-U254 | D | Writer-invoked external research | owner-decision | Decision gate — research-platform boundary | reconciliation |
<!-- REGISTER-ROWS-END -->

## Maintenance rule

`pnpm run studio:feature-register` is the mechanical guard. Run it whenever this register, the roadmap, or a mandatory resume document changes. A capability is updated in this row and the owning roadmap/NOW/ADR record in the same commit; it is never moved into an archive as a substitute for a disposition.
