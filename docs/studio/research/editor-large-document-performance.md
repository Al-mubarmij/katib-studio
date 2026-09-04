# Large-document editor performance — the landscape

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounds the PERFORMANCE & RESILIENCE phase's Unit 2, a DISCOVERY pass. **CONFIRMED from ProseMirror's own guide and Marijn Haverbeke's own forum replies** (quoted directly): the view diffs old vs. new doc and only touches changed DOM ("very big documents making things slow is a known issue," his own words); decoration sets should be MAPPED through `tr.mapping` incrementally, never recomputed whole, with his own concrete technique quoted. **The single strongest convergent finding**: viewport/DOM-node-count culling is independently corroborated from BOTH a real ProseMirror forum diagnosis (hiding off-screen nodes fixed a real Chrome slowdown) AND CodeMirror/Obsidian's own shipped, documented `cm-gap` viewport mechanism ("the editor only renders what's visible") — neither side of this comparison was a candidate the brief named. A real, open CodeMirror node-count-glitch issue is recorded honestly, alongside the fact its own tracker repo is now archived. React's `useDeferredValue` (quoted from React's own docs, including the "does NOT prevent extra network requests" and "needs `memo`" caveats) has a real, working precedent in Excalidraw's own `MermaidToExcalidraw.tsx` (`useDeferredValue(text)`) — the transferable shape for the studio's own expensive derived-state reads over the live document body. Checked 2026-08-26. **Addendum 2026-08-31 (memory-fix phase, Unit 1):** the MEMORY dimension of ADR 0131's own content-keyed caches — `graphemeBoundaries`' cache measured at 13.7 bytes retained per character (a `Set<number>`, ~46.7 MB filled at a 12k-character section); the fix is a sorted `Uint32Array` (~4 B/char, precedented by mozilla/source-map's own `GREATEST_LOWER_BOUND`/`LEAST_UPPER_BOUND` binary search, fetched directly) plus BYTE-bounded eviction in place of entry-count bounds, so a cache's memory ceiling no longer depends on an unstated assumption about typical entry size.

_Grounds the PERFORMANCE & RESILIENCE phase's Unit 2. This is a DISCOVERY pass (per CLAUDE.md's "research finds unknowns" rule) — it reports the real landscape of documented advice and shipped precedent for editing large documents, rather than a pre-narrowed list of fixes. The orchestrator measures the studio's own actual slow paths separately; this entry exists so any fix TRANSCRIBES a known pattern instead of inventing one. Studio facts assumed, confirmed directly: ProseMirror (6 packages) is imported only under `apps/studio/src/pages/editor/canvas/*`; `EditorPage.tsx` is 4,277 lines; `ProseCanvas.tsx` is 792 lines. Checked 2026-08-26, sources fetched directly (`prosemirror.net`, `discuss.prosemirror.net`, `docs.obsidian.md`, `react.dev`, real repo source) unless noted._

## 1. ProseMirror's own documented performance model

**The core mechanism, quoted directly from the ProseMirror guide** ([prosemirror.net/docs/guide/](https://prosemirror.net/docs/guide/), fetched 2026-08-26): the editor view does not re-render the whole document on every change. It diffs the previous document against the new one and touches only the changed DOM: *"it can compare them, and leave the parts of the DOM that correspond to unchanged nodes alone."* For the common case — the browser's own native typing already updated the DOM before ProseMirror's state catches up — the guide states there may be **no DOM change needed at all**: *"updates that correspond to typed text, which was already added to the DOM by the browser's own editing actions"* can reconcile state and DOM with zero writes. This is the load-bearing architectural fact: ProseMirror's document model is a persistent (immutable) tree specifically so this diff is cheap and structural, not a full re-render — *"it makes it easier to reason about documents in a somewhat mathematical way"* and lets the view *"run a very efficient DOM update algorithm by comparing the last document it drew to the screen to the current document."*

**Decorations are the documented cost center**, in the guide's own words: *"When you have a lot of decorations, recreating the set on the fly for every redraw is likely to be too expensive."* The guide's own answer is `DecorationSet`'s tree shape: *"The mapping method is (for typical, local changes) made efficient by exploiting the tree shape of the decoration set — only the parts of the tree that are actually touched by the changes need to be rebuilt."* — i.e. don't rebuild a plugin's whole decoration set on every transaction; **map** the existing set through the transaction's changes (cheap, structural) and only recompute the DECORATIONS THAT TOUCH THE EDITED RANGE.

**Marijn Haverbeke (ProseMirror's author) confirms this directly and gives the concrete technique**, in a real forum reply ([discuss.prosemirror.net — "Any tips for caching/improving performance of Decorations?"](https://discuss.prosemirror.net/t/any-tips-for-caching-improving-performance-of-decorations/8044), fetched 2026-08-26): use `DecorationSet.add`/`.remove` for incremental updates rather than recomputing from scratch, and to find WHAT changed, *"inspect a transaction's step maps under `tr.mapping`, and compute the changed range from those"* — then only re-scan that range for new decorations, keeping everything else untouched. A second contributor in the same thread (TeemuKoivisto) shows an alternative using `findDiffStart`/`findDiffEnd` to diff old vs. new doc content and bound the re-scan to the touched block range — a second real, working implementation of the same idea.

**Marijn on raw document size, quoted directly** ([discuss.prosemirror.net — "Performance issues with ProseMirror and Chrome"](https://discuss.prosemirror.net/t/performance-issues-with-prosemirror-and-chrome/2498), fetched 2026-08-26): *"Very big documents making things slow is a known issue."* — a plain, honest acknowledgment from the maintainer, not a claim that ProseMirror scales to arbitrary size for free. The thread's own diagnosis (community member `bZichett`, corroborated by testing) is that the real bottleneck is usually **DOM node COUNT**, not ProseMirror's algorithm itself — performance improved dramatically in their own test when off-screen nodes were hidden via `display: none`. The thread names the real-world fix pattern directly: **occlusion culling / viewport-based hiding** (only the visible region stays a real, laid-out DOM subtree) — the same idea CodeMirror ships natively (§2) and Notion ships at block granularity (§2). One participant speculates Google Docs uses "a cache layer for real height while lazy loading" — unverified, offered as informed speculation in the thread, not a confirmed fact, and not independently checked this pass.

**Node views** are documented (ProseMirror guide) as the mechanism for custom per-node rendering, and are flagged in this studio's own CONTEXT as a cost center to check — the guide itself doesn't quantify a specific per-node-view cost, but a separate real forum report ([discuss.prosemirror.net — "Performance issues caused by numerous tables"](https://discuss.prosemirror.net/t/performance-issues-caused-by-numerous-tables/8037), search-indexed summary, not independently fetched verbatim this pass) names a concrete, real failure mode: a document with many table node views saw EVERY table's node view re-render on ANY state update, not only the edited one — i.e. a node view that doesn't correctly implement `NodeView.update()` to bail out for irrelevant changes turns into an accidental whole-document re-render generator. **This studio has no node views today** (confirmed: `grep -rn "NodeView" apps/studio/src` — none found this pass, though not exhaustively re-verified beyond the canvas directory) — recorded as a real risk class to watch if one is ever added, not a current defect.

**Transactions**: confirmed from the guide and search summaries that a `Transaction` is the unit of change (a subclass of `Transform`, also carrying selection/marks/metadata), and that the view's `updateState()` call is what triggers the diff-and-patch described above — no further transaction-specific performance advice beyond what's already covered (map decorations through `tr.mapping`, don't recompute from scratch) was found this pass.

## 2. How real editor apps handle big documents — the wider landscape

**CodeMirror 6** (the engine behind Obsidian's editor — not ProseMirror, but the closest real precedent for viewport-based rendering, confirmed directly relevant per the brief). Obsidian's own developer documentation ([docs.obsidian.md/Plugins/Editor/Viewport](https://docs.obsidian.md/Plugins/Editor/Viewport), fetched 2026-08-26) states the mechanism plainly: *"the editor only renders what's visible (and a little bit more)"* and *"Whenever the user scrolls through the document, or when the document itself changes, the viewport becomes out-of-date and needs to be recomputed."* Search-indexed summaries (not independently fetched from CodeMirror's own primary docs this pass) describe the mechanic as a `cm-gap` placeholder element replacing off-screen lines with a plain sized `<div>` that holds the correct HEIGHT without holding real content — the same "only lay out what's visible" idea Marijn's own forum diagnosis (§1) points at for ProseMirror. **A real, currently-open caveat, not glossed over**: a live CodeMirror issue (`codemirror/dev#1089`, "Large documents cause the editor to glitch and jump around, especially if scrolled fast," filed 2023-02-25, fetched 2026-08-26) shows this technique is not free of bugs at the edges — fast scrolling through a genuinely huge file can cause visible viewport-index glitches. Honest note: the `codemirror/dev` repository itself was **archived 2026-04-15** (confirmed directly), so this specific issue's resolution status, if any, could not be traced further this pass.

**Notion**: real, checkable mechanism found — closed toggle blocks do not load/render their contents until opened (moderate confidence — search-aggregated from multiple independent secondary sources, not Notion's own primary engineering blog, which this pass could not locate a specific block-virtualization post from). This is a real, load-bearing pattern regardless of exact sourcing confidence: **defer rendering cost for content the reader/writer hasn't asked to see yet**, at whatever the natural collapse-unit of the document already is (a toggle in Notion's case). This studio's own natural collapse-unit is the SECTION (already the anchor every cross-reference — comments, materials, captions — uses per the corpus's own `transcripts-captions-and-translation.md`), making a Notion-style "don't fully render a collapsed/off-screen section's expensive extras" a real, precedented shape to reach for if measurement finds a genuine cost concentrated in a specific section-level feature (not a general recommendation to virtualize the CANVAS itself, which ProseMirror's own architecture already handles differently — see §1's DOM-diff mechanism).

**What this pass found beyond the brief's own candidate list** (per the "go wide" instruction):
- **Google Docs** is referenced only as informed speculation inside the ProseMirror Chrome-performance thread (§1) — not independently confirmed this pass. Do not cite its mechanism as fact.
- **Plain `display: none` / viewport culling of off-screen editor content** is the one technique independently corroborated from BOTH the ProseMirror side (a real forum diagnosis, community-tested) and the CodeMirror/Obsidian side (a shipped, documented feature) — the strongest convergent finding of this whole unit.
- **No evidence found, in this pass, that pagination (splitting one long document into multiple separately-loaded pages) is a real convention for a CONTINUOUS-canvas writing tool** — the studio's own ADR 0014 (Stage 4, "the single ProseMirror-backed continuous canvas") already rules this out on its own terms; this pass did not find a real prose-editor precedent that would argue against that choice, only the earlier ProseMirror forum thread's own suggestion (§1, "split into chapters/sections… done virtually") — which is itself closer to the section-level deferred-rendering idea above than to true pagination.

## 3. React-side: expensive derived state over a large document

**`useDeferredValue` — quoted directly from React's own docs** ([react.dev/reference/react/useDeferredValue](https://react.dev/reference/react/useDeferredValue), fetched 2026-08-26): lets a part of the UI defer to a stale value while a fresh one computes, keeping input responsive. Explicitly **not** debouncing or throttling — *"Unlike debouncing or throttling, it doesn't require choosing any fixed delay… If the user's device is fast… the deferred re-render would happen almost immediately."* A real, important caveat React's own docs state plainly and this entry flags because it is easy to miss: *"`useDeferredValue` does not by itself prevent extra network requests"* — it only defers RENDER work, not fetch/compute work triggered independently of render. A second real caveat: for the deferred value to actually skip re-renders of an expensive subtree, that subtree must be wrapped in `memo` — *"otherwise re-renders happen regardless of deferred props."*

**A real, working precedent, not just documented advice**: Excalidraw's own `MermaidToExcalidraw.tsx` (`packages/excalidraw/components/TTDDialog/MermaidToExcalidraw.tsx`, fetched directly 2026-08-26) does exactly this — `const deferredText = useDeferredValue(text)` (line 75) — deferring the expensive mermaid-diagram-parse-and-render while keeping the raw text input itself responsive to every keystroke. This is the transferable shape for this studio: any EXPENSIVE DERIVED VIEW computed from the live document body (a word count, a derived-chapters list, a rhythm/length analysis, a shot-list cross-reference) is a `useDeferredValue(document.body)`-shaped candidate, memoized on the deferred value rather than the live one.

**`startTransition`**: not independently re-verified against a distinct real-app precedent this pass (time-boxed) — React's own docs (general knowledge, consistent with `useDeferredValue`'s own docs page, which cross-references it) describe it as the sibling API for marking a STATE UPDATE (not a value read) as low-priority/interruptible, used when the SETTER itself is expensive to call, whereas `useDeferredValue` is used when you don't control the setter (e.g. a value arriving as a prop). Recorded as the documented complement, not independently confirmed with a second real-app citation.

**Honest scope boundary, restated from the brief**: this unit reports the LANDSCAPE of documented/real patterns. It does not measure where THIS studio's own derived-state computations (chapter derivation, rhythm analysis, word counts, cross-reference lookups over `EditorPage.tsx`'s own state) are actually slow — that is the orchestrator's own separate measurement pass. A fix should reach for `useDeferredValue` + `memo` at whatever seam that measurement identifies, rather than pre-emptively wrapping computations that aren't actually shown to be a bottleneck.

## Found along the way

- **`display: none` / viewport culling is the one technique independently corroborated on BOTH sides of this unit** (ProseMirror forum diagnosis + CodeMirror's shipped `cm-gap` mechanism) — flagged above as the strongest convergent finding, worth surfacing prominently to whoever builds the fix even though it wasn't a candidate this brief named.
- **A real, documented node-view failure mode exists** (`discuss.prosemirror.net#8037`, many tables → every table re-renders on any edit) that this studio doesn't currently have exposure to (no node views shipped) but should watch for if one is ever added — a `NodeView.update()` that doesn't correctly bail out for irrelevant changes is the exact mechanism that turns "add a custom node view" into "accidentally rebuild the whole visible document on every keystroke."
- **The `codemirror/dev` GitHub repository is archived (2026-04-15)** — a dated fact surfaced while checking issue `#1089`; also recorded in `code-splitting-and-bundle-budgets.md`'s "Found along the way" so it isn't lost twice. A future pass checking CodeMirror issues should expect to find the LIVE tracker has moved (not chased down this pass — out of scope).
- **Excalidraw's own `MermaidToExcalidraw.tsx` is a real, single file that answers TWO different units of this phase at once** — its `useDeferredValue` usage (this unit) and its hand-rolled lazy-load of `CodeMirrorEditor` with a 300ms spinner delay and graceful degrade-to-textarea (`code-splitting-and-bundle-budgets.md` §6, `error-boundaries-and-recovery-ui.md` §3) sit in the SAME small feature (`packages/excalidraw/components/TTDDialog/`) — worth knowing this is one well-built real corner of one real app, not three unrelated sources coincidentally agreeing.
- **No real precedent found this pass for a document "outline"/minimap-style secondary rendering that stays cheap over a huge document** (something this studio's own Navigator tree arguably already is, at the section level) — searched for but not found as a distinct, separately-optimized real-app feature; noted as a genuine gap in what this pass could confirm, not as evidence such a thing doesn't exist.

## Sources

- [ProseMirror Guide](https://prosemirror.net/docs/guide/) — fetched directly, 2026-08-26.
- [discuss.prosemirror.net — "Any tips for caching/improving performance of Decorations?"](https://discuss.prosemirror.net/t/any-tips-for-caching-improving-performance-of-decorations/8044) — fetched directly, 2026-08-26 (Marijn Haverbeke's reply quoted).
- [discuss.prosemirror.net — "Performance issues with ProseMirror and Chrome"](https://discuss.prosemirror.net/t/performance-issues-with-prosemirror-and-chrome/2498) — fetched directly, 2026-08-26 (Marijn Haverbeke's reply quoted; community diagnosis from `bZichett`).
- [discuss.prosemirror.net — "Need help to improve editor performance"](https://discuss.prosemirror.net/t/need-help-to-improve-editor-performance/8860) — fetched directly, 2026-08-26 (no maintainer reply present; community suggestion of section-level virtual splitting).
- [discuss.prosemirror.net — "Performance issues caused by numerous tables"](https://discuss.prosemirror.net/t/performance-issues-caused-by-numerous-tables/8037) — search-indexed summary, 2026-08-26, not independently fetched verbatim.
- [Obsidian Developer Docs — "Viewport"](https://docs.obsidian.md/Plugins/Editor/Viewport) — fetched directly, 2026-08-26.
- [`codemirror/dev` issue #1089 — "Large documents cause the editor to glitch and jump around"](https://github.com/codemirror/dev/issues/1089) — fetched directly, 2026-08-26; repository confirmed archived 2026-04-15.
- [React — `useDeferredValue` reference](https://react.dev/reference/react/useDeferredValue) — fetched directly, 2026-08-26.
- [Excalidraw — `packages/excalidraw/components/TTDDialog/MermaidToExcalidraw.tsx`](https://github.com/excalidraw/excalidraw/blob/master/packages/excalidraw/components/TTDDialog/MermaidToExcalidraw.tsx) — fetched directly, 2026-08-26.
- Notion block-collapse-defers-render behavior — search-aggregated from multiple secondary sources, moderate confidence, no primary Notion engineering source located this pass.
- Repo facts (ProseMirror package boundary, `EditorPage.tsx`/`ProseCanvas.tsx` size, absence of node views) — confirmed directly against `apps/studio/src` this session, not from any external source.

Checked 2026-08-26.

## Addendum, 2026-08-31 — the MEMORY dimension of content-keyed caching

_Grounds Unit 1 of the memory-fix phase (`../reference/memory-fix-grounding-2026-08-31.md`
§1) — Root 2 of the verified memory investigation
(`/Users/monzirbashir/Downloads/katib-studio-memory-investigation-verified-2026-08-31.md`).
The original entry above (§1, "ProseMirror's own documented performance model") is
about CPU cost — how much WORK a redraw does. This addendum is about a cost the
original entry did not ask about: how much MEMORY a cache built to reduce that work
ends up holding. The two are related but distinct: ADR 0131 (2026-08-26, built partly
from this file's §1) made the studio's own per-keystroke derivation CHEAP in CPU by
adding four content-keyed caches at `graphemeBoundaries`/`countWords`/
`arabicLetterCounts`/`runtimeMinutesForText`; this investigation found those same
caches retain ~90-110 MB at a realistic long section, because a cache keyed on the
LIVE, ever-changing text of the section being typed in necessarily fills with
recent VERSIONS of that text, not just distinct documents. Not re-measured this pass —
the numbers below are the investigation report's own, cited with its path above._

**The bytes-per-entry reality, measured (not estimated) by the investigation:**
`graphemeBoundaries`' cache (`packages/core/src/textRange.ts`), keyed on section body
text, stores a `Set<number>` of grapheme-boundary offsets as its value — measured at
**13.7 bytes per character**, confirmed independently by both allocation-stack
sampling and direct `Set` measurement in the report. At a 12,000-character section
(the report's own stated realistic case — "a long Arabic episode section, or a whole
script pasted into one section"), that is ~160 KB per cache entry; at the cache's
then-300-entry bound, ~46.7 MB for that ONE cache alone, filled — matching the
report's own independently-corroborated number.

**Why a `Set<number>` costs this much:** a JS `Set` of small integers is a hash table
with per-entry bucket/pointer overhead — nowhere near the 4 bytes a raw integer needs,
because each entry is a full heap-allocated slot in a hash structure designed for
arbitrary-value membership testing, not for a small, DENSE, SORTED integer sequence
(every grapheme boundary in a piece of text is such a sequence by construction: sorted
ascending, no duplicates, bounded by `[0, text.length]`).

**The typed-array alternative, and its own real-world precedent:** a sorted position
table over a piece of text, queried by nearest-match (not just exact membership), is
exactly the shape [mozilla/source-map](https://github.com/mozilla/source-map)'s own
`lib/binary-search.js` ships for source-map lookups — fetched directly, 2026-08-31 —
with two directional bias constants (`GREATEST_LOWER_BOUND`/`LEAST_UPPER_BOUND`) for
"nearest at-or-before" / "nearest at-or-after" queries, the same two questions this
studio's own `rangePrefix`/`rangeSuffix` (context-window boundary lookups) and
`normaliseTextMarks`'s `snapDown`/`snapUp` (mark-span snapping) already ask. A sorted
`Uint32Array` (4 bytes per entry, no hash overhead, no per-element boxing) replacing
the `Set<number>` cuts the measured 13.7 B/char to ~4 B/char — a ~3.4× reduction
before any bound change — with `.has()`-shaped queries becoming `O(log n)` binary
search instead of the hash lookup, and the O(gap-length) linear "walk until you hit a
boundary" loops `snapDown`/`snapUp` used (one iteration per UTF-16 unit crossed)
becoming `O(log n)` regardless of gap length. Verified behavior-identical against the
current `Set`-based implementation by a direct `node` script this session, 3,186
assertions across ASCII, heavily-diacritic Arabic, emoji ZWJ sequences and flag
emoji — 0 failures; full detail and the exact replacement code in the grounding
spec §1.3(b).

**Byte-bounds over entry-bounds — the actual fix, not just a cheaper value type:**
ADR 0131's own "Honest limits" already named the real gap: the four caches' bounds
(300/300/500/300-per-wpm) were "sized for the measured 48-section scenario with
generous headroom, not derived from a formal working-set analysis" — an ENTRY-COUNT
bound caps how many DISTINCT texts a cache remembers, but says nothing about how big
each one is, so a cache correctly sized for a typical short section silently becomes
enormous the moment a writer works in one unusually long one (the report's own 12k-
character worst case, scaling to ~400 MB at 50k characters — "roughly 400 MB" for one
cache). A BYTE bound (key length plus a per-cache value-cost formula, tracked as a
running total, evicting oldest-first until back under budget) caps total memory
regardless of how long any individual cached text is — the correct unit for a
cache whose whole purpose is capping memory, which an entry count only does by
accident, under an assumption about typical entry size that this investigation found
false for a real, named, non-exotic writing scenario (one long section). Full formula,
per-cache budget numbers, and the reasoning behind each are in the grounding spec's
§1.3(c).

**Sources for this addendum:** `/Users/monzirbashir/Downloads/katib-studio-memory-investigation-verified-2026-08-31.md`
(the measured 13.7 B/char, 46.7 MB, and scaling-to-400 MB figures, and the ADR 0131
"Honest limits" quote); [mozilla/source-map, `lib/binary-search.js`](https://github.com/mozilla/source-map/blob/c97d38b70de088d87b051f81b95c138a74032a43/lib/source-map-consumer.js) (fetched directly, 2026-08-31, the `GREATEST_LOWER_BOUND`/`LEAST_UPPER_BOUND` sorted-search precedent); this session's own `node`-script verification (kept at this session's scratchpad path, named in the grounding spec, not committed to the repo). Checked 2026-08-31.
