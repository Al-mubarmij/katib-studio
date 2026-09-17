# Spike: prosemirror-collab against the real studio canvas

Model: Sonnet 5 (claude-sonnet-5).
Worktree: /Users/monzirbashir/Downloads/deewan-local/.claude/worktrees/agent-ade8ba0fb90ae3d70
Test file (throwaway, not committed): apps/studio/src/pages/editor/canvas/collabSpike.spike.test.ts
Run: `npx vitest run src/pages/editor/canvas/collabSpike.spike.test.ts` from apps/studio — 17/17 passing.
Added to apps/studio/package.json (spike-only, not committed): `prosemirror-collab@^1.3.1`, `prosemirror-transform@^1.12.1` (the latter only to get real types for `Step`/`Step.fromJSON` in the test; `prosemirror-transform` is already a transitive dependency of prosemirror-model/state, just not hoisted under pnpm's strict layout).

## Setup done first

- Read ADR 0234 (`docs/studio/decisions/0234-working-together-a-staged-path.md`) in full, in particular §4's T1 line.
- Read `docs/studio/research/live-shared-editing-in-a-browser-editor.md` (the OT-vs-CRDT research pass) and `docs/studio/reference/where-the-studio-stands-for-sharing-2026-09-17.md` in full.
- Read the real canvas modules end to end: `schema.ts`, `sync.ts`, `keymap.ts`, `patch.ts`, `useProseCanvas.ts`, and `features/session/undoRoute.ts`.
- Read the existing canvas test idiom (`patch.test.ts`, `canvas.dom.test.ts`) — real `EditorView`s mounted in jsdom, a `stubLayoutGeometry()` helper for layout-measuring calls jsdom doesn't implement. My harness copies that idiom.
- Read `prosemirror-collab`'s own source (`node_modules/.../prosemirror-collab/src/collab.ts`, 184 lines) directly rather than trusting memory, since several answers below depend on exactly what its `apply()`/`receiveTransaction()` do with transaction metadata.
- Read `prosemirror-history`'s source for `addToHistory`/`isHistoryTransaction`/`historyPreserveItems` handling, same reason.

## The harness

A tiny in-memory "central authority" (`MiniAuthority`) that is genuinely content-blind: it stores `{clientID, json}` pairs and a version counter (`log.length`), and never imports `prosemirror-model` or touches a `Schema`. Two real `EditorView`s per test, built from `docToProse(...)` (the real schema-based document builder), `canvasPlugins()` (the real plugin list: the "@" menu plugin, `history()`, the real keymap, the base keymap, the placeholder plugin), plus `collab({version, clientID})`. `pushSteps`/`pullSteps`/`syncAll` wrap `sendableSteps`/`receiveTransaction`/`getVersion` from the real `prosemirror-collab` package. Every assertion reads the document back through the real `snapshotProse` (never a hand-rolled comparison of the ProseMirror tree).

---

## Q1 — type in A, see it in B, through the real `snapshotProse`

**Works.** One document round-tripped: a section with a `role` ("hook"), a computed `marker` ("HOOK"), an `rtl`→`ltr` paragraph-direction change, a `hardBreak` carrying a `bold` mark across it, a valued `highlight` (`yellow`) and a valued `color` (`teal`) added mid-session. After `syncAll`, `snapshotProse(a.doc)` deep-equals `snapshotProse(b.doc)` and `canvasSignature` matches on both sides. This is because `id`, `role`, `marker`, `sep`, `dir` are all ordinary ProseMirror node **attributes** on the real schema, and `prosemirror-collab`'s OT steps carry attribute changes (`setNodeMarkup`/`AttrStep`) exactly like text changes — nothing studio-specific needed inventing here, unlike the "attribution mode requires schema hardening" finding for Yjs in the research corpus. Ids, role, marker, dir, hardBreak-with-marks, and both valued marks all survived verbatim on B.

## Q2 — seeding a joiner

**Works with changes; one real gap.** A joiner built from the **same original `PatchSource`** (what a share link would carry) at `version: 0`, then fed `authority.stepsSince(0)` through `Step.fromJSON` + `receiveTransaction`, converges exactly with the host — confirmed for 40 steps and for **5000 steps** in one batch. Timings (jsdom, this machine): the host's 5000 individual dispatch+push+pull round trips took 2681 ms; the **joiner's own replay of all 5000 steps in one `receiveTransaction` call took 234 ms**. So batched replay itself is cheap; the cost that scales badly is round-tripping one step at a time, which no real deployment would do for a joiner.

The real gap: **the authority holds no checkpoint, by construction** — this is not a shortcut I chose for the test, it's what `prosemirror-collab` actually gives you (confirmed by reading `collab.ts`: the authority-side object in the ProseMirror guide's own reference implementation is exactly "a version number + a step array," nothing else). So after 5000 steps, a joiner **must** be seeded from the document's original state (or some app-maintained checkpoint outside `prosemirror-collab` entirely) and replay every step since. There is no library-provided "give me the current document" call.

Seeded from the **wrong** original doc (same section ids, different body text — e.g. a stale local copy), replaying the host's positional steps **threw**, verified with the actual error text:
```
TransformError: Invalid content for node paragraph
```
The joiner's `getVersion` stayed at 0 — the whole batch aborted atomically rather than leaving a half-applied, silently-wrong document. This is a good failure mode (fails closed), but it is also a hard requirement the app must guarantee: **the joiner's starting document and the authority's version must be from the exact same moment**, or the join can fail outright with no automatic recovery path in the library.

## Q3 — provider-driven `patch.ts` changes over collab

**Works, with one important, verified interaction.** Reorder, remove-then-restore-with-the-same-id (what `cutsStore`'s restore does), a full body replace (a take swap), and a title change — all built via the **real** `planCanvasPatch` + `buildCanvasPatch` and dispatched on A — arrive correctly on B and match `snapshotProse` at every step.

Read directly from `prosemirror-collab`'s source: the `collab` plugin's `apply()` only checks `tr.docChanged` — it does **not** look at `addToHistory` or any custom meta key. So a `patch.ts` transaction (which sets `addToHistory:false` and `SYNC_META:true` specifically so the **canvas's own** echo guard and undo history leave it alone) is queued and sent by collab exactly like ordinary typing. Verified directly: `sendableSteps` is null before the patch, non-null after.

The important interaction, verified by literally building the transaction B's `dispatchTransaction` handler would receive: `receiveTransaction(...)`'s returned transaction carries `addToHistory:false` and a `collab` meta key, but **never `SYNC_META`**, and `isHistoryTransaction()` is false for it (confirmed from `prosemirror-history`'s own source: it only checks its own `historyKey` meta). That means **`useProseCanvas.ts`'s echo guard (`tr.getMeta(SYNC_META) !== true`) cannot tell a remote collab step apart from the writer's own fresh typing** — every remote edit, whether it started as someone else's keystroke or as their patch.ts-driven Take swap, arrives at B's canvas looking exactly like local input.

Traced one level further, into `ProseCanvas.tsx`'s real `onChange` callback (lines 414-450): this is **not a hypothetical** — this callback runs on every remote step and calls `renameActive`/the section-patch path with `record: false` (the same flag ordinary local typing uses, specifically so the canvas's own history isn't double-booked in the provider's stack). So: **a remote peer's typing marks B's document dirty, feeds `settleTakes`, and (per the reference report's own save-path trace) queues B's crash-backup debounce — for content B never typed.** This is very likely *desired* (B does need to know the doc changed and needs saving), but it is a real, previously-undocumented cost: every keystroke from every peer re-triggers B's local crash-backup write path. Good news found in the same trace: because `record:false` is used and canvas-side `addToHistory:false` is set, **no phantom entry lands in either of B's own undo ledgers** for a remote edit — nobody can accidentally undo someone else's typing through the provider path (see Q6).

## Q4 — concurrency

Four scenarios, all run for real, all verified against `doc.check()` (throws on schema violation) and `snapshotProse` equality between peers:

1. **Both type into the same paragraph before confirming.** Result converges: `"[A][B]Second section body."` — both insertions survive, deterministic order (whoever's push lands at the authority first ends up first), doc stays valid on both sides.
2. **A deletes a whole section while B types inside it.** **B's typing is silently dropped, with no error.** Verified: no exception; final section list on both peers is `['sec-a', 'sec-c']` — `sec-b` and B's `"B WAS HERE"` are both gone. This is exactly the failure mode ProseMirror's own author names in the research corpus ("might silently throw away a lot of work... your changes vanish") — reproduced live, not just quoted.
3. **Both delete "the only paragraph" down toward zero** (a two-paragraph section, A deletes paragraph 1, B concurrently deletes paragraph 2). The schema's `paragraph+` was never violated (`doc.check()` passed both sides); the two peers converged to a section with exactly one paragraph left ("second paragraph", 2 children under the section = heading + 1 paragraph). One of the two deletions was silently dropped during rebase (its mapped step failed to apply once the doc no longer had two paragraphs, so `rebaseSteps` discarded it) — the schema's invariant protected the document, at the cost of one writer's edit vanishing with no notice.
4. **Attempted repro of Marijn's reordering-bug thread** (discuss.prosemirror.net/t/reordering-bug-with-collaborative-editing-in-prosemirror/9078): a 4-character body, A deletes the middle two characters while B inserts one character on each side of that range. Both peers converged to `"ayud"` — consistent, no crash, and no obviously-reversed character order (Marijn's own report shows a "uyyd"-style transposition). **Inconclusive, not a clean pass**: I do not have Marijn's literal repro script, only the prose description in the research corpus, so a scenario built from that description converging cleanly does not prove the defect class is absent — only that this specific shape of concurrent edit didn't trigger it here.

## Q5 — stable ids

**Works for ordinary typing** (ids ride as node attributes and are covered by Q1's assertion). For "who mints a new section's id": traced through the code — `sync.ts`'s `mintId` fallback (`section.id || mint()`) only ever fires when a section already has **no** id; every real "insert" op in `patch.ts` is called with an id the CALLER supplied, and that caller is application code outside the canvas (e.g. whatever handles the "+" button), always using `crypto.randomUUID()` client-side with zero server coordination. Verified live: two peers, each independently minting a `crypto.randomUUID()` and pressing patch-based "insert" at the same spot before syncing, **never collide** (128-bit random) but **both land** — the converged document has **two** new sections where the two writers each meant to add **one**. Not a literal id collision, but a real, product-visible duplication risk from two people acting on the same gap at once.

## Q6 — undo

**Works, and one of the two hardest unknowns in the research corpus now has a concrete, verified answer.**

1. A types "AAA", syncs; B types "BBB" right after it, syncs. A calls the studio's **real** `createCanvasHistoryHandle(...).undo()`, routed through the **real** `routeUndo(canvasState, providerTopDepth)` from `undoRoute.ts` (confirmed it returns `'canvas'`, as expected with no provider-side step recorded). Result: `"AAABBBSecond section body."` → `"BBBSecond section body."` — **A's own edit is undone, B's is untouched.** This works because `receiveTransaction` always sets `addToHistory:false` on incoming remote steps, so remote work is never added to A's local `prosemirror-history` stack in the first place — there is nothing to "protect," A's stack genuinely only ever held A's own step.
2. The harder case the research corpus flagged as **"what could not be determined this pass"**: undo an edit someone else has since built on. A types "hello", syncs; B appends " world" directly onto it, syncs; A undoes. **Verified result: `" world"`** — A's "hello" is cleanly removed and B's " world" survives intact and correctly positioned (not "orld" or any corrupted fragment). `prosemirror-history`'s own position-mapping (kept intact deliberately by the `collab` plugin's `historyPreserveItems: true`, confirmed in its source) rebases A's inverted step through B's insertion correctly. **This is a genuinely new, verified answer**, not previously documented anywhere the earlier research pass could find.

## Q7 — presence

**Works as a small sketch; real cost is a second channel, not code size.** Built the smallest honest version: a `PluginKey`-scoped state field (`Map<clientID, {from,to}>`), `apply()` maps every stored position through `tr.mapping` on every transaction, `props.decorations()` renders a widget (collapsed) or an inline decoration (a range) per remote peer. ~35 lines. Verified live: a remote selection at `{from:59,to:62}` correctly became `{from:63,to:66}` after 4 characters were typed earlier in the same section and synced in. **Cost that matters is not this plugin** — it's that `prosemirror-collab` carries **zero** presence/awareness protocol; a real implementation needs its own out-of-band selection broadcast (a second message type over whatever transport carries steps), unlike Yjs which ships `y-protocols/awareness` for exactly this (per the research corpus).

## Q8 — reconnect

**Works for the "B was offline, comes back" case; "authority lost its log" is a dead end by design.**

1. B is cut off (no push/pull); B keeps typing locally; A keeps editing and syncing with the (still-live) authority. B reconnects: pull-then-push converges both peers exactly, B's offline edit and all of A's edits both present on both sides.
2. **Authority restarts and loses its step log** while A and B still hold documents at version 3+: A's next `push` is rejected forever (`accepted: false`, `client version 3 vs authority version 0`) — verified directly. **There is no protocol-level recovery.** The only real fix is to stop treating it as the same collab session: throw away the shared `collab` plugin instance on every client, and re-seed a **brand-new** session (version 0) from whichever client's current document is chosen as the new source of truth — which silently discards anything the other client had that never made it into the lost log. This must be designed as an explicit "session ended, rejoin" UX, not something the library resolves.

## Q9 — cost, and the package's health

Bundled with esbuild (minified, ESM, browser platform), from `apps/studio` so real node_modules resolution applies:

- `prosemirror-collab` bundled **alone with its own copies of its peer deps** (prosemirror-state, prosemirror-transform get pulled in because `collab.ts` imports from them): **42.7 kB minified, 12,974 bytes gzip.**
- `prosemirror-collab` bundled with `prosemirror-state`/`prosemirror-transform`/`prosemirror-model` marked **external** (i.e., the realistic marginal cost, since the studio's entry chunk already ships all three for the existing single-user editor): **1,988 bytes minified, 981 bytes gzip.**

Either number fits easily inside the 195 kB gzip entry-chunk ceiling (`.size-limit.json`, confirmed by reading it directly), and the realistic ~1 kB marginal cost is trivial — collab's actual code is tiny; the "42 kB" figure is almost entirely prosemirror-state/transform code the app already pays for elsewhere. (I did not run `pnpm --filter @katib/studio run size` in the worktree — this was an isolated esbuild bundle of the package in question, per the brief; it does not measure the app's actual current headroom.)

Health, confirmed by reading the package's own repo page (already in `research/live-shared-editing-in-a-browser-editor.md` §10, not re-fetched here per ADR 0221/ADR 0159 — research already on file): `prosemirror-collab`'s GitHub repo was archived April 1, 2026, with development said to continue at `code.haverbeke.berlin/prosemirror/prosemirror-collab`. This spike did not re-verify how active that forge is (the research corpus already flags this as unconfirmed).

## Q10 — the production integration list, unfiltered

Files that would have to change to ship T1 for real, and what's risky in each:

- **`apps/studio/src/pages/editor/canvas/useProseCanvas.ts`** — mount `collab({version, clientID})` alongside `canvasPlugins()`; wire `sendableSteps`/`receiveTransaction` to a real transport. **Risky spot, verified in this spike**: the `SYNC_META` echo guard (line ~706, `tr.getMeta(SYNC_META) !== true`) cannot distinguish "the writer typed this" from "a remote peer's step just arrived" — both call `onChange` identically. If the product ever needs to treat remote-origin changes differently (skip crash-backup, mark provenance, suppress a local "@" menu trigger mid-remote-edit), a new, explicit meta flag has to be added and threaded through `dispatchTransaction`, `canvasChangeMeta`, and `ProseCanvas.tsx`'s `onChange`.
- **`apps/studio/src/pages/editor/canvas/ProseCanvas.tsx`** (`onChange`, lines ~414-450) — confirmed this is where a remote step's content lands in the provider exactly like local typing, `record:false` and all. No code change is strictly required for correctness (verified: no phantom undo entry results), but every remote keystroke now drives `renameActive`/section-patch/dirty/crash-backup — a cost that scales with peer count and was never designed for.
- **`apps/studio/src/features/session/undoRoute.ts`** — no change needed for the two-ledger routing logic itself (verified: `routeUndo`/the canvas history handle already produce the right, single-user-scoped undo with zero modification, because `addToHistory:false` on remote steps does the real work). Worth a comment update once this ships, since the file's own header currently describes a single-writer world.
- **`apps/studio/src/pages/editor/canvas/patch.ts`** — no change needed; verified its transactions travel over collab correctly as-is (Q3). Risk: `planCanvasPatch`'s "rebuild vs patch" churn threshold (`churnAllowance`) was tuned for a single writer's own provider-driven changes, never tested against "how much does patching-in a remote burst of steps cost" at scale — not measured this spike.
- **`apps/studio/src/pages/editor/canvas/schema.ts`** — no change needed for text/attribute sync (Q1). Genuine open question this spike did **not** answer: `packages/core/src/textRange.ts`'s comment/citation anchors (quote + prefix/suffix reanchoring) have no relationship to collab step positions at all; a comment anchored while a remote edit is landing was out of this spike's scope (the brief's own question list didn't include it, and ADR 0234 §4 lists it as T1 grounding still to do — "which records beside the text a guest sees ... none dropped by silence").
- **A new transport module** (not present anywhere in the repo today, confirmed by the reference report's own grep) — WebSocket or similar to the Cloudflare relay ADR 0234 names, carrying `{version, steps, clientID}` JSON. **Verified content-blindness is real and achievable**: `MiniAuthority` in this spike never imports `prosemirror-model`, only reads `version`/`clientID`/opaque JSON, confirming ADR 0234's "the relay should not be able to read the writing" is structurally possible with this engine — with the caveat that the step JSON itself (positions + inserted text/marks) is plain, readable JSON unless something encrypts it, and encrypting per-step content while keeping positions/lengths interpretable for OT rebasing was not attempted or verified here.
- **A new presence channel** (Q7) — collab carries none; needs its own message type and a small decoration plugin (sketched, ~35 lines, in the spike file).
- **A checkpoint store outside `prosemirror-collab`** (Q2, Q8) — the library gives you steps and a version number, nothing else; seeding a joiner past a large step count, or recovering from a lost/restarted relay, both need the app itself to persist and serve a document snapshot, which nothing in `prosemirror-collab` does for you.
- **`apps/studio/package.json`** — add `prosemirror-collab` (confirmed installs cleanly, no peer-dep conflicts, works against the exact pinned `prosemirror-state`/`prosemirror-model`/`prosemirror-history`/`prosemirror-view` versions this app already uses).
- **Noticed, not asked**: `prosemirror-collab`'s `receiveTransaction` throws (`TransformError`) rather than returning a result object when a step batch cannot apply cleanly (Q2's wrong-seed test) — any real wiring needs a try/catch around every `receiveTransaction` call, with a defined recovery path (most likely: drop the connection and re-seed), or one bad/out-of-order batch could crash the dispatch loop.

---

## Final summary (see the "Final message" section of my reply for the short version)
